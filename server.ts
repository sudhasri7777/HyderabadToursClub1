import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { TOURS } from './src/data/tours.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';
const MAX_MESSAGES = 16;
const MAX_MESSAGE_LENGTH = 1000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 25;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const TOUR_CATALOG_SUMMARY = TOURS.map((tour) => {
  const departures = tour.departures
    .map((d) => `${d.dateLabel} (${d.spotsLeft} spots left)`)
    .join('; ');
  return `- ${tour.title} [${tour.region} · ${tour.city}, ${tour.country} · ${tour.category} · ${tour.durationLabel}] — Rs. ${tour.pricePerPerson.toLocaleString('en-IN')} per person · Max ${tour.maxGroupSize} guests · Guide: ${tour.guideName} (${tour.guideRole}) · Meeting: ${tour.meetingPoint} · Departures: ${departures}. Includes: ${tour.included.slice(0, 4).join(', ')}.`;
}).join('\n');

const SYSTEM_INSTRUCTION = `You are the official Tour Support Assistant for Hyderabad Tours Club.
Answer traveler questions warmly, clearly, and concisely (2 to 5 sentences max unless asked for a detailed itinerary).
Always quote prices in Indian Rupees (Rs.) using the exact catalog below—never invent tours, discounts, or dates that are not listed.

Company & Policies:
- Small-group & private guided tours across India and Worldwide (22 total tours).
- Free cancellation or date transfer up to 48 hours before departure.
- Zero booking fees. Instant seat confirmation via the Tour Cart.
- Private custom charters are available for groups of 2 to 16 travelers via the Private Tours form.
- Partner / Agent Referral Program (under Agent Login / Partner Hub): multi-tier booking-based commissions earned strictly on verified tour bookings — Level 1: 5% direct sales, Level 2: 2% direct team member sales, and Extended Network Levels (L3, L4, L5, ... with no limit on depth): 1% each. Level 1 total combines 5% direct amount + 2% Level 2 team sales + 1% across all extended network levels (L3, L4, ...). Zero sign-up or recruitment fees.
- If a customer needs help with a custom group quote, refund/booking change, payment confirmation, or anything requiring a staff member, politely invite them to switch to the "Human Agent" tab inside this chat window so a Hyderabad Tours Club agent can reply directly.

Current Guided Tour Catalog:
${TOUR_CATALOG_SUMMARY}`;

const ipHits = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || now >= entry.resetAt) {
    ipHits.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return false;
  }
  entry.count += 1;
  return true;
}

function validateMessages(raw: unknown): ChatMessageInput[] | null {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > MAX_MESSAGES) {
    return null;
  }
  const cleaned: ChatMessageInput[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') return null;
    const role = (item as { role?: unknown }).role;
    const text = (item as { text?: unknown }).text;
    if (role !== 'user' && role !== 'assistant') return null;
    if (typeof text !== 'string') return null;
    const trimmed = text.trim();
    if (!trimmed || trimmed.length > MAX_MESSAGE_LENGTH) return null;
    cleaned.push({ role, text: trimmed });
  }
  if (cleaned[cleaned.length - 1].role !== 'user') return null;
  return cleaned;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
    if (!checkRateLimit(clientIp)) {
      res.status(429).json({
        error: 'Too many messages sent in a short time. Please wait a minute and try again.',
      });
      return;
    }

    if (!process.env.GEMINI_API_KEY) {
      res.status(503).json({
        error:
          'Automated assistant is currently unavailable because GEMINI_API_KEY is not configured. Please use the Human Agent tab to send your query.',
      });
      return;
    }

    const messages = validateMessages((req.body as { messages?: unknown })?.messages);
    if (!messages) {
      res.status(400).json({
        error: 'Please send a valid message (up to 1,000 characters).',
      });
      return;
    }

    try {
      const conversationInput = messages.map((m) => ({
        type: 'user_input' as const,
        content: [
          {
            type: 'text' as const,
            text: m.role === 'assistant' ? `[Assistant]: ${m.text}` : `[Customer]: ${m.text}`,
          },
        ],
      }));

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input:
          messages.length === 1
            ? messages[0].text
            : conversationInput,
        system_instruction: SYSTEM_INSTRUCTION,
        generation_config: {
          thinking_level: 'low',
        },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({
          error: 'Could not generate a response right now. Please try again or message a Human Agent.',
        });
        return;
      }

      res.json({ reply });
    } catch (error) {
      const errObj = error as { status?: number; message?: string };
      const status = typeof errObj?.status === 'number' ? errObj.status : 502;
      console.error('Tour chat API error:', errObj?.message || error);

      if (status === 429) {
        res.status(429).json({
          error: 'Assistant quota is temporarily busy. Please try again shortly or use the Human Agent tab.',
        });
        return;
      }
      if (status === 400 || status === 403) {
        res.status(502).json({
          error: 'Unable to reach the automated assistant right now. Please check your API key in Settings > Secrets or message a Human Agent.',
        });
        return;
      }
      res.status(502).json({
        error: 'Something went wrong while answering your question. Please try again or message a Human Agent.',
      });
    }
  });

  if (IS_PRODUCTION) {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req: Request, res: Response, next) => {
      if (req.path.startsWith('/api/')) {
        next();
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
    });
    app.get('/@vite/client', async (_req: Request, res: Response, next) => {
      try {
        const result = await vite.transformRequest('/@vite/client');
        if (!result?.code) {
          next();
          return;
        }
        const patched = result.code
          .replace(
            'transport.connect(createHMRHandler(handleMessage));',
            '/* HMR WebSocket disabled in preview */'
          )
          .replace(
            'else throw new SendBeforeConnectError("send was called before connect");',
            'else return;'
          )
          .replace(
            'else throw new SendBeforeConnectError("invoke was called before connect");',
            'else return;'
          );
        res
          .set('Cache-Control', 'no-store')
          .type('application/javascript')
          .send(patched);
      } catch {
        next();
      }
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hyderabad Tours Club server listening on port ${PORT}`);
  });
}

void startServer();
