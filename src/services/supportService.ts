import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type SupportTicketStatus = 'open' | 'answered' | 'resolved';
export type SupportContactChannel = 'email' | 'phone';

export interface SupportTicket {
  ticketId: string;
  customerName: string;
  contactChannel: SupportContactChannel;
  contactValue: string;
  tourInterest: string;
  question: string;
  status: SupportTicketStatus;
  replyText: string;
  repliedByUid: string;
  repliedByName: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface SupportReplyView {
  ticketId: string;
  status: SupportTicketStatus;
  replyText: string;
  repliedByName: string;
  updatedAt?: Timestamp;
}

export interface LocalSavedTicket {
  ticketId: string;
  tourInterest: string;
  question: string;
  createdAtIso: string;
}

export const SUPPORT_LIMITS = {
  nameMin: 2,
  nameMax: 80,
  contactMin: 5,
  contactMax: 120,
  tourInterestMax: 120,
  questionMin: 5,
  questionMax: 1000,
  replyMax: 1500,
} as const;

export function generateTicketId(): string {
  const randomBytes = new Uint8Array(12);
  crypto.getRandomValues(randomBytes);
  const hex = Array.from(randomBytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `tkt_${hex}`;
}

export async function submitCustomerSupportTicket(params: {
  customerName: string;
  contactChannel: SupportContactChannel;
  contactValue: string;
  tourInterest: string;
  question: string;
}): Promise<LocalSavedTicket> {
  const customerName = params.customerName.trim().slice(0, SUPPORT_LIMITS.nameMax);
  const contactValue = params.contactValue.trim().slice(0, SUPPORT_LIMITS.contactMax);
  const tourInterest = (params.tourInterest.trim() || 'General Tour Inquiry').slice(
    0,
    SUPPORT_LIMITS.tourInterestMax
  );
  const question = params.question.trim().slice(0, SUPPORT_LIMITS.questionMax);

  if (customerName.length < SUPPORT_LIMITS.nameMin) {
    throw new Error('Please enter your name.');
  }
  if (contactValue.length < SUPPORT_LIMITS.contactMin) {
    throw new Error(
      params.contactChannel === 'email'
        ? 'Please enter a valid email address.'
        : 'Please enter a valid phone number.'
    );
  }
  if (params.contactChannel === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue)) {
    throw new Error('Please enter a valid email address.');
  }
  if (question.length < SUPPORT_LIMITS.questionMin) {
    throw new Error('Please write at least a short question.');
  }

  const ticketId = generateTicketId();
  const now = serverTimestamp();

  const batch = writeBatch(db);
  batch.set(doc(db, 'supportTickets', ticketId), {
    ticketId,
    customerName,
    contactChannel: params.contactChannel,
    contactValue,
    tourInterest,
    question,
    status: 'open',
    replyText: '',
    repliedByUid: '',
    repliedByName: '',
    createdAt: now,
    updatedAt: now,
  });
  batch.set(doc(db, 'supportReplies', ticketId), {
    ticketId,
    status: 'open',
    replyText: '',
    repliedByName: '',
    updatedAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `supportTickets/${ticketId}`);
  }

  return {
    ticketId,
    tourInterest,
    question,
    createdAtIso: new Date().toISOString(),
  };
}

export async function fetchSupportReply(ticketId: string): Promise<SupportReplyView | null> {
  const path = `supportReplies/${ticketId}`;
  try {
    const snap = await getDoc(doc(db, 'supportReplies', ticketId));
    return snap.exists() ? (snap.data() as SupportReplyView) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchSupportTickets(): Promise<SupportTicket[]> {
  const path = 'supportTickets';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => d.data() as SupportTicket)
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function replyToSupportTicket(params: {
  ticketId: string;
  replyText: string;
  repliedByUid: string;
  repliedByName: string;
  status: SupportTicketStatus;
}): Promise<void> {
  const replyText = params.replyText.trim().slice(0, SUPPORT_LIMITS.replyMax);
  const repliedByName = params.repliedByName.trim().slice(0, 80);

  if (params.status === 'answered' && replyText.length < 2) {
    throw new Error('Please write a response before sending.');
  }

  const now = serverTimestamp();
  const batch = writeBatch(db);
  batch.update(doc(db, 'supportTickets', params.ticketId), {
    replyText,
    repliedByUid: params.repliedByUid,
    repliedByName,
    status: params.status,
    updatedAt: now,
  });
  batch.update(doc(db, 'supportReplies', params.ticketId), {
    replyText,
    repliedByName,
    status: params.status,
    updatedAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `supportTickets/${params.ticketId}`);
  }
}
