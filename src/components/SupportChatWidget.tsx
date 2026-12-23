import { FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Headphones,
  Loader2,
  MessageCircle,
  RefreshCw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { TOURS } from '../data/tours';
import {
  LocalSavedTicket,
  SUPPORT_LIMITS,
  SupportContactChannel,
  SupportReplyView,
  fetchSupportReply,
  submitCustomerSupportTicket,
} from '../services/supportService';

type WidgetTab = 'assistant' | 'agent';
type AgentSubView = 'form' | 'tickets';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

const SAVED_TICKETS_STORAGE_KEY = 'htc_support_tickets_v1';
const MAX_CHAT_HISTORY = 16;

const STARTER_PROMPTS = [
  'Best India tours under Rs. 30,000?',
  'Kerala 5N/6D details?',
  'How does the agent referral program work?',
];

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to Hyderabad Tours Club! Ask me about our 22 guided tours, INR pricing, departure dates, cancellation rules, or our Partner Program. Need a custom quote or staff help? Switch to Human Agent anytime.',
};

function loadSavedTickets(): LocalSavedTicket[] {
  try {
    const raw = localStorage.getItem(SAVED_TICKETS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is LocalSavedTicket =>
        Boolean(item) &&
        typeof item.ticketId === 'string' &&
        typeof item.question === 'string' &&
        typeof item.tourInterest === 'string' &&
        typeof item.createdAtIso === 'string'
    );
  } catch {
    return [];
  }
}

function saveTicketsToStorage(tickets: LocalSavedTicket[]) {
  try {
    localStorage.setItem(SAVED_TICKETS_STORAGE_KEY, JSON.stringify(tickets.slice(0, 20)));
  } catch {
    // Ignore storage quota errors in restricted sandboxes
  }
}

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function SupportChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<WidgetTab>('assistant');

  // Automated Assistant state
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isSendingChat, setIsSendingChat] = useState(false);
  const [chatError, setChatError] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Human Agent form state
  const [agentSubView, setAgentSubView] = useState<AgentSubView>('form');
  const [customerName, setCustomerName] = useState('');
  const [contactChannel, setContactChannel] = useState<SupportContactChannel>('email');
  const [contactValue, setContactValue] = useState('');
  const [tourInterest, setTourInterest] = useState('General Tour Inquiry');
  const [question, setQuestion] = useState('');
  const [isSubmittingTicket, setIsSubmittingTicket] = useState(false);
  const [ticketError, setTicketError] = useState('');
  const [ticketSuccessId, setTicketSuccessId] = useState('');

  // Saved visitor tickets & live reply lookup
  const [savedTickets, setSavedTickets] = useState<LocalSavedTicket[]>(() => loadSavedTickets());
  const [repliesById, setRepliesById] = useState<Record<string, SupportReplyView | null>>({});
  const [checkingReplyId, setCheckingReplyId] = useState<string | null>(null);
  const [replyLookupError, setReplyLookupError] = useState('');

  useEffect(() => {
    if (isOpen && activeTab === 'assistant') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isSendingChat, isOpen, activeTab]);

  useEffect(() => {
    saveTicketsToStorage(savedTickets);
  }, [savedTickets]);

  const sendAssistantMessage = async (rawText: string) => {
    const trimmed = rawText.trim().slice(0, 1000);
    if (!trimmed || isSendingChat) return;

    const userMessage: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInputText('');
    setChatError('');
    setIsSendingChat(true);

    try {
      const apiMessages = nextMessages
        .filter((m) => m.id !== 'welcome')
        .slice(-MAX_CHAT_HISTORY)
        .map((m) => ({ role: m.role, text: m.text }));

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: apiMessages }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };

      if (!response.ok || !payload.reply) {
        setChatError(
          payload.error ||
            'Could not reach the instant assistant right now. Please try again or switch to Human Agent.'
        );
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: payload.reply as string,
        },
      ]);
    } catch {
      setChatError(
        'Network error while connecting to the assistant. Please check your connection or switch to Human Agent.'
      );
    } finally {
      setIsSendingChat(false);
    }
  };

  const handleChatSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendAssistantMessage(inputText);
  };

  const handleEscalateToHuman = () => {
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMsg && !question.trim()) {
      setQuestion(lastUserMsg.text.slice(0, SUPPORT_LIMITS.questionMax));
    }
    setActiveTab('agent');
    setAgentSubView('form');
    setTicketError('');
  };

  const handleTicketSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setTicketError('');
    setTicketSuccessId('');
    setIsSubmittingTicket(true);

    try {
      const saved = await submitCustomerSupportTicket({
        customerName,
        contactChannel,
        contactValue,
        tourInterest,
        question,
      });

      setSavedTickets((prev) => [saved, ...prev.filter((t) => t.ticketId !== saved.ticketId)]);
      setRepliesById((prev) => ({
        ...prev,
        [saved.ticketId]: {
          ticketId: saved.ticketId,
          status: 'open',
          replyText: '',
          repliedByName: '',
        },
      }));
      setTicketSuccessId(saved.ticketId);
      setQuestion('');
      setAgentSubView('tickets');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to send your query right now. Please try again.';
      setTicketError(msg);
    } finally {
      setIsSubmittingTicket(false);
    }
  };

  const checkReply = async (ticketId: string) => {
    setReplyLookupError('');
    setCheckingReplyId(ticketId);
    try {
      const reply = await fetchSupportReply(ticketId);
      setRepliesById((prev) => ({ ...prev, [ticketId]: reply }));
    } catch {
      setReplyLookupError('Could not fetch the latest reply right now. Please try again.');
    } finally {
      setCheckingReplyId(null);
    }
  };

  const refreshAllReplies = async () => {
    if (savedTickets.length === 0) return;
    setReplyLookupError('');
    setCheckingReplyId('ALL');
    try {
      const entries = await Promise.all(
        savedTickets.map(async (t) => [t.ticketId, await fetchSupportReply(t.ticketId)] as const)
      );
      setRepliesById((prev) => {
        const next = { ...prev };
        for (const [id, data] of entries) {
          next[id] = data;
        }
        return next;
      });
    } catch {
      setReplyLookupError('Could not refresh replies right now. Please try again.');
    } finally {
      setCheckingReplyId(null);
    }
  };

  const hasUserMessages = messages.some((m) => m.role === 'user');

  return (
    <>
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Tour Support Chat"
          className="fixed bottom-5 right-5 z-40 h-12 px-4 rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] text-white border border-white/30 shadow-xl inline-flex items-center gap-2.5 text-[13.5px] font-semibold transition-all cursor-pointer"
        >
          <MessageCircle className="w-5 h-5 shrink-0" />
          <span>Chat &amp; Support</span>
          {savedTickets.length > 0 && (
            <span className="ml-0.5 px-1.5 py-0.5 text-[11px] font-mono bg-[#001B73] border border-white/25 rounded-md tabular-nums">
              {savedTickets.length}
            </span>
          )}
        </button>
      )}

      {isOpen && (
        <aside
          role="dialog"
          aria-label="Hyderabad Tours Club Support Chat"
          className="fixed bottom-4 right-4 z-50 w-[calc(100vw-2rem)] max-w-[390px] h-[min(590px,calc(100dvh-2rem))] bg-[#012390] border border-white/25 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-white"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#001B73] border-b border-white/15 flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-[17px] font-semibold text-white leading-tight">
                Tour Support
              </h2>
              <p className="text-[12px] text-blue-200 truncate">
                Instant answers or direct agent replies
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close support chat"
              className="w-8 h-8 rounded-lg bg-[#052FAE] hover:bg-white/15 border border-white/20 flex items-center justify-center text-white transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Mode Tabs */}
          <div
            role="tablist"
            aria-label="Support channel"
            className="grid grid-cols-2 gap-1.5 p-2 bg-[#001B73] border-b border-white/15 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'assistant'}
              onClick={() => setActiveTab('assistant')}
              className={`h-9 px-3 rounded-lg text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'assistant'
                  ? 'bg-[#1D4ED8] text-white border border-white/20'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              <span>Instant Assistant</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'agent'}
              onClick={() => setActiveTab('agent')}
              className={`h-9 px-3 rounded-lg text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'agent'
                  ? 'bg-[#1D4ED8] text-white border border-white/20'
                  : 'text-blue-100 hover:bg-white/10'
              }`}
            >
              <Headphones className="w-3.5 h-3.5 shrink-0" />
              <span>Human Agent</span>
            </button>
          </div>

          {/* INSTANT ASSISTANT TAB */}
          {activeTab === 'assistant' && (
            <div className="flex-1 flex flex-col min-h-0">
              <div className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                          isUser
                            ? 'bg-[#1D4ED8] text-white rounded-br-sm'
                            : 'bg-[#052FAE] border border-white/15 text-blue-50 rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  );
                })}

                {!hasUserMessages && (
                  <div className="pt-1 space-y-1.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-blue-200 px-0.5">
                      Quick Questions
                    </p>
                    {STARTER_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => void sendAssistantMessage(prompt)}
                        className="w-full text-left px-3 py-2 rounded-lg bg-[#001B73] hover:bg-[#052FAE] border border-white/20 text-[12.5px] text-blue-100 hover:text-white transition-colors cursor-pointer"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                )}

                {isSendingChat && (
                  <div className="flex justify-start">
                    <div className="bg-[#052FAE] border border-white/15 rounded-2xl rounded-bl-sm px-3.5 py-2.5 inline-flex items-center gap-2 text-[12.5px] text-blue-100">
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                      <span>Checking tour catalog...</span>
                    </div>
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-500/20 border border-rose-300/40 px-3 py-2.5 text-[12.5px] text-rose-100 space-y-2"
                  >
                    <p>{chatError}</p>
                    <button
                      type="button"
                      onClick={handleEscalateToHuman}
                      className="inline-flex items-center gap-1 text-[12px] font-semibold text-white underline underline-offset-2 cursor-pointer"
                    >
                      <span>Ask a Human Agent instead</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Escalation Link + Composer */}
              <div className="border-t border-white/15 bg-[#001B73] px-3 py-2.5 space-y-2 shrink-0">
                {hasUserMessages && (
                  <button
                    type="button"
                    onClick={handleEscalateToHuman}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-[#052FAE] hover:bg-white/15 border border-white/15 text-[12px] font-medium text-blue-100 hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>Send to Human Agent</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}

                <form onSubmit={handleChatSubmit} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    maxLength={1000}
                    disabled={isSendingChat}
                    placeholder="Ask about tours, prices, or dates..."
                    aria-label="Message the tour assistant"
                    className="flex-1 h-10 px-3 rounded-lg bg-[#012390] border border-white/25 text-[13px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={isSendingChat || !inputText.trim()}
                    aria-label="Send message"
                    className="w-10 h-10 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-50 border border-white/25 flex items-center justify-center text-white shrink-0 transition-colors cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* HUMAN AGENT TAB */}
          {activeTab === 'agent' && (
            <div className="flex-1 flex flex-col min-h-0">
              {savedTickets.length > 0 && (
                <div className="px-3 pt-2.5 flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAgentSubView('form')}
                    className={`flex-1 h-8 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
                      agentSubView === 'form'
                        ? 'bg-[#052FAE] border-white/30 text-white'
                        : 'bg-[#001B73] border-white/15 text-blue-200 hover:text-white'
                    }`}
                  >
                    New Query
                  </button>
                  <button
                    type="button"
                    onClick={() => setAgentSubView('tickets')}
                    className={`flex-1 h-8 rounded-lg text-[12px] font-semibold border transition-colors cursor-pointer ${
                      agentSubView === 'tickets'
                        ? 'bg-[#052FAE] border-white/30 text-white'
                        : 'bg-[#001B73] border-white/15 text-blue-200 hover:text-white'
                    }`}
                  >
                    My Queries ({savedTickets.length})
                  </button>
                </div>
              )}

              {agentSubView === 'form' ? (
                <form
                  onSubmit={(e) => void handleTicketSubmit(e)}
                  className="flex-1 overflow-y-auto px-3.5 py-3.5 space-y-3"
                >
                  <p className="text-[12.5px] text-blue-100 leading-relaxed">
                    Send your question to our travel team. You can check their reply right here under{' '}
                    <span className="font-semibold text-white">My Queries</span>.
                  </p>

                  <div>
                    <label
                      htmlFor="support-name"
                      className="block text-[11.5px] font-semibold text-blue-200 mb-1"
                    >
                      Your Name
                    </label>
                    <input
                      id="support-name"
                      type="text"
                      required
                      minLength={SUPPORT_LIMITS.nameMin}
                      maxLength={SUPPORT_LIMITS.nameMax}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g., Arjun Reddy"
                      className="w-full h-9 px-3 rounded-lg bg-[#001B73] border border-white/20 text-[13px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label
                        htmlFor="support-contact"
                        className="text-[11.5px] font-semibold text-blue-200"
                      >
                        Preferred Contact
                      </label>
                      <div className="inline-flex rounded-md overflow-hidden border border-white/20">
                        <button
                          type="button"
                          onClick={() => {
                            setContactChannel('email');
                            setContactValue('');
                          }}
                          className={`px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                            contactChannel === 'email'
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-[#001B73] text-blue-200'
                          }`}
                        >
                          Email
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setContactChannel('phone');
                            setContactValue('');
                          }}
                          className={`px-2.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                            contactChannel === 'phone'
                              ? 'bg-[#1D4ED8] text-white'
                              : 'bg-[#001B73] text-blue-200'
                          }`}
                        >
                          Phone
                        </button>
                      </div>
                    </div>
                    <input
                      id="support-contact"
                      type={contactChannel === 'email' ? 'email' : 'tel'}
                      required
                      minLength={SUPPORT_LIMITS.contactMin}
                      maxLength={SUPPORT_LIMITS.contactMax}
                      value={contactValue}
                      onChange={(e) => setContactValue(e.target.value)}
                      placeholder={
                        contactChannel === 'email' ? 'you@example.com' : '+91 98765 43210'
                      }
                      className="w-full h-9 px-3 rounded-lg bg-[#001B73] border border-white/20 text-[13px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="support-tour"
                      className="block text-[11.5px] font-semibold text-blue-200 mb-1"
                    >
                      Tour Interest (Optional)
                    </label>
                    <select
                      id="support-tour"
                      value={tourInterest}
                      onChange={(e) => setTourInterest(e.target.value)}
                      className="w-full h-9 px-2.5 rounded-lg bg-[#001B73] border border-white/20 text-[13px] text-white focus:outline-none focus:border-white"
                    >
                      <option value="General Tour Inquiry">General Tour Inquiry</option>
                      <option value="Private Custom Group">Private Custom Group</option>
                      <option value="Partner / Agent Program">Partner / Agent Program</option>
                      {TOURS.map((tour) => (
                        <option key={tour.id} value={tour.title}>
                          {tour.title}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="support-question"
                      className="block text-[11.5px] font-semibold text-blue-200 mb-1"
                    >
                      Your Question
                    </label>
                    <textarea
                      id="support-question"
                      required
                      rows={4}
                      minLength={SUPPORT_LIMITS.questionMin}
                      maxLength={SUPPORT_LIMITS.questionMax}
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder="Tell us your preferred dates, group size, or question..."
                      className="w-full px-3 py-2 rounded-lg bg-[#001B73] border border-white/20 text-[13px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white resize-none"
                    />
                    <p className="text-[11px] text-blue-200/80 text-right mt-0.5 tabular-nums">
                      {question.length}/{SUPPORT_LIMITS.questionMax}
                    </p>
                  </div>

                  {ticketError && (
                    <p
                      role="alert"
                      className="rounded-lg bg-rose-500/20 border border-rose-300/40 px-3 py-2 text-[12.5px] text-rose-100"
                    >
                      {ticketError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isSubmittingTicket}
                    className="w-full h-10 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 border border-white/25 text-[13px] font-semibold text-white inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {isSubmittingTicket ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Sending Query...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        <span>Send Query to Agent</span>
                      </>
                    )}
                  </button>
                </form>
              ) : (
                <div className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3">
                  {ticketSuccessId && (
                    <div
                      role="status"
                      className="rounded-xl bg-emerald-500/20 border border-emerald-300/40 px-3 py-2.5 text-[12.5px] text-emerald-100 flex items-start gap-2"
                    >
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold text-white">Query sent to our team!</p>
                        <p className="text-[11.5px] mt-0.5 font-mono">
                          Ref: {ticketSuccessId}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[12px] font-semibold text-blue-200">
                      Saved on this device
                    </p>
                    <button
                      type="button"
                      onClick={() => void refreshAllReplies()}
                      disabled={checkingReplyId === 'ALL'}
                      className="h-7 px-2.5 rounded-md bg-[#052FAE] hover:bg-white/15 border border-white/20 text-[11.5px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-3 h-3 ${checkingReplyId === 'ALL' ? 'animate-spin' : ''}`}
                      />
                      <span>Refresh Replies</span>
                    </button>
                  </div>

                  {replyLookupError && (
                    <p
                      role="alert"
                      className="rounded-lg bg-rose-500/20 border border-rose-300/40 px-3 py-2 text-[12px] text-rose-100"
                    >
                      {replyLookupError}
                    </p>
                  )}

                  <div className="space-y-2.5">
                    {savedTickets.map((ticket) => {
                      const replyState = repliesById[ticket.ticketId];
                      const status = replyState?.status ?? 'open';
                      const isChecking =
                        checkingReplyId === ticket.ticketId || checkingReplyId === 'ALL';

                      return (
                        <div
                          key={ticket.ticketId}
                          className="rounded-xl bg-[#052FAE] border border-white/15 p-3 space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-[12px] font-semibold text-white leading-snug line-clamp-1">
                              {ticket.tourInterest}
                            </p>
                            <span
                              className={`shrink-0 px-2 py-0.5 rounded-md text-[10.5px] font-semibold uppercase tracking-wide border ${
                                status === 'resolved'
                                  ? 'bg-emerald-500/20 border-emerald-300/40 text-emerald-100'
                                  : status === 'answered'
                                    ? 'bg-[#1D4ED8] border-white/30 text-white'
                                    : 'bg-[#001B73] border-white/20 text-blue-200'
                              }`}
                            >
                              {status}
                            </span>
                          </div>

                          <p className="text-[12.5px] text-blue-100 whitespace-pre-wrap break-words">
                            {ticket.question}
                          </p>

                          <div className="flex items-center justify-between gap-2 text-[11px] text-blue-200/80">
                            <span className="font-mono">{ticket.ticketId.slice(0, 14)}...</span>
                            <span>{formatShortDate(ticket.createdAtIso)}</span>
                          </div>

                          {replyState?.replyText ? (
                            <div className="rounded-lg bg-[#001B73] border border-white/20 p-2.5 space-y-1">
                              <p className="text-[11px] font-semibold text-blue-200">
                                Reply from {replyState.repliedByName || 'Tours Club Agent'}
                              </p>
                              <p className="text-[12.5px] text-white whitespace-pre-wrap break-words">
                                {replyState.replyText}
                              </p>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => void checkReply(ticket.ticketId)}
                              disabled={isChecking}
                              className="w-full h-8 rounded-lg bg-[#001B73] hover:bg-[#1D4ED8] border border-white/20 text-[12px] font-semibold text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
                            >
                              <RefreshCw
                                className={`w-3 h-3 ${isChecking ? 'animate-spin' : ''}`}
                              />
                              <span>Check for Agent Reply</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </aside>
      )}
    </>
  );
}
