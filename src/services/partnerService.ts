import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export const ADMIN_EMAIL = 'sudhasri7777@gmail.com';

export const COMMISSION_RATES = {
  level1: 8,
  level2: 4,
  level3: 2,
} as const;

// Verbatim blueprint constraints synchronized with firebase-blueprint.json & firestore.rules
export const BLUEPRINT_LIMITS = {
  displayNameMin: 2,
  displayNameMax: 80,
  cityMin: 2,
  cityMax: 60,
  phoneMin: 7,
  phoneMax: 24,
  phonePattern: /^[0-9+()\-\s]+$/,
  codeMin: 6,
  codeMax: 16,
  codePattern: /^[A-Z0-9]+$/,
  sponsorCodePattern: /^([A-Z0-9]{6,16})?$/,
  bookingRefMin: 4,
  bookingRefMax: 32,
  bookingRefPattern: /^[A-Z0-9\-]+$/,
  customerLabelMin: 2,
  customerLabelMax: 80,
  destinationLabelMin: 4,
  destinationLabelMax: 80,
  seatsMin: 1,
  seatsMax: 20,
  amountMin: 500,
  amountMax: 5000000,
  payoutMin: 500,
  payoutMax: 2000000,
} as const;

export type AgentTier = 'Partner' | 'Senior Partner' | 'Regional Lead';
export type AgentStatus = 'active' | 'suspended';
export type ReferralBookingStatus = 'pending' | 'verified' | 'cancelled';
export type PayoutMethod = 'upi' | 'bank_transfer';
export type PayoutStatus = 'requested' | 'approved' | 'paid' | 'rejected';

export interface AgentProfile {
  ownerId: string;
  displayName: string;
  email: string;
  phone: string;
  city: string;
  referralCode: string;
  sponsorCode: string;
  level1ParentId: string;
  level2ParentId: string;
  tier: AgentTier;
  status: AgentStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface AgentDirectoryEntry {
  agentId: string;
  displayName: string;
  city: string;
  referralCode: string;
  level1ParentId: string;
  level2ParentId: string;
  level3ParentId: string;
  tier: AgentTier;
  createdAt?: Timestamp;
}

export interface ReferralCodeMap {
  code: string;
  agentId: string;
  displayName: string;
  level1ParentId: string;
  level2ParentId: string;
}

export interface ReferralBooking {
  bookingId: string;
  agentId: string;
  agentName: string;
  level1AgentId: string;
  level2AgentId: string;
  level3AgentId: string;
  tourId: string;
  tourTitle: string;
  customerLabel: string;
  bookingRef: string;
  seats: number;
  amountInr: number;
  level1CommissionInr: number;
  level2CommissionInr: number;
  level3CommissionInr: number;
  status: ReferralBookingStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PayoutRequest {
  payoutId: string;
  agentId: string;
  agentName: string;
  amountInr: number;
  method: PayoutMethod;
  destinationLabel: string;
  status: PayoutStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export function calculateCommission(amountInr: number, pct: number): number {
  return Math.round((Math.round(amountInr) * pct) / 100);
}

export function generateReferralCode(uid: string): string {
  const cleanUid = uid.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 4).padEnd(4, 'X');
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `HTC${cleanUid}${randomDigits}`.slice(0, 11);
}

export function generateDocId(prefix: string): string {
  const stamp = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${stamp}_${rand}`;
}

export function formatReadableDate(ts?: Timestamp): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

export async function getAgentProfile(uid: string): Promise<AgentProfile | null> {
  const path = `agents/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'agents', uid));
    return snap.exists() ? (snap.data() as AgentProfile) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (email === ADMIN_EMAIL && emailVerified) return true;
  const path = `admins/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function lookupReferralCode(rawCode: string): Promise<ReferralCodeMap | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code || !BLUEPRINT_LIMITS.codePattern.test(code) || code.length < BLUEPRINT_LIMITS.codeMin || code.length > BLUEPRINT_LIMITS.codeMax) {
    return null;
  }
  const path = `referralCodes/${code}`;
  try {
    const snap = await getDoc(doc(db, 'referralCodes', code));
    return snap.exists() ? (snap.data() as ReferralCodeMap) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function registerPartnerAgent(params: {
  uid: string;
  email: string;
  displayName: string;
  phone: string;
  city: string;
  sponsorCode: string;
}): Promise<AgentProfile> {
  const displayName = params.displayName.trim().slice(0, BLUEPRINT_LIMITS.displayNameMax);
  const phone = params.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax);
  const city = params.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax);
  const sponsorCode = params.sponsorCode.trim().toUpperCase();

  if (displayName.length < BLUEPRINT_LIMITS.displayNameMin) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (phone.length < BLUEPRINT_LIMITS.phoneMin || !BLUEPRINT_LIMITS.phonePattern.test(phone)) {
    throw new Error('Please enter a valid contact phone number.');
  }
  if (city.length < BLUEPRINT_LIMITS.cityMin) {
    throw new Error('Please enter your city.');
  }
  if (!BLUEPRINT_LIMITS.sponsorCodePattern.test(sponsorCode)) {
    throw new Error('Sponsor code must be 6–16 uppercase letters and numbers.');
  }

  let level1ParentId = '';
  let level2ParentId = '';
  let level3ParentId = '';

  if (sponsorCode) {
    const sponsor = await lookupReferralCode(sponsorCode);
    if (!sponsor) {
      throw new Error('Sponsor referral code was not found. Check the code or leave it blank.');
    }
    if (sponsor.agentId === params.uid) {
      throw new Error('You cannot use your own referral code as sponsor.');
    }
    level1ParentId = sponsor.agentId;
    level2ParentId = sponsor.level1ParentId || '';

    if (level2ParentId) {
      try {
        const gpSnap = await getDoc(doc(db, 'agentDirectory', level2ParentId));
        if (gpSnap.exists()) {
          level3ParentId = (gpSnap.data() as AgentDirectoryEntry).level1ParentId || '';
        }
      } catch {
        // Leave level3ParentId empty if grandparent lookup fails
        level3ParentId = '';
      }
    }
  }

  const referralCode = generateReferralCode(params.uid);
  const now = serverTimestamp();

  const agentData: AgentProfile = {
    ownerId: params.uid,
    displayName,
    email: params.email.trim().slice(0, 120),
    phone,
    city,
    referralCode,
    sponsorCode,
    level1ParentId,
    level2ParentId,
    tier: 'Partner',
    status: 'active',
  };

  const directoryData: AgentDirectoryEntry = {
    agentId: params.uid,
    displayName,
    city,
    referralCode,
    level1ParentId,
    level2ParentId,
    level3ParentId,
    tier: 'Partner',
  };

  const codeData: ReferralCodeMap = {
    code: referralCode,
    agentId: params.uid,
    displayName,
    level1ParentId,
    level2ParentId,
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'agents', params.uid), {
    ...agentData,
    createdAt: now,
    updatedAt: now,
  });
  batch.set(doc(db, 'agentDirectory', params.uid), {
    ...directoryData,
    createdAt: now,
  });
  batch.set(doc(db, 'referralCodes', referralCode), {
    ...codeData,
    createdAt: now,
  });

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `agents/${params.uid}`);
  }

  return agentData;
}

export async function fetchDownlineNetwork(
  uid: string,
  isAdmin: boolean
): Promise<{
  level1: AgentDirectoryEntry[];
  level2: AgentDirectoryEntry[];
  level3: AgentDirectoryEntry[];
  allAgents: AgentDirectoryEntry[];
}> {
  const path = 'agentDirectory';
  try {
    if (isAdmin) {
      const snap = await getDocs(query(collection(db, path), limit(100)));
      const allAgents = snap.docs.map((d) => d.data() as AgentDirectoryEntry);
      return {
        level1: allAgents.filter((a) => a.level1ParentId === uid),
        level2: allAgents.filter((a) => a.level2ParentId === uid),
        level3: allAgents.filter((a) => a.level3ParentId === uid),
        allAgents,
      };
    }

    const [l1Snap, l2Snap, l3Snap] = await Promise.all([
      getDocs(query(collection(db, path), where('level1ParentId', '==', uid), limit(50))),
      getDocs(query(collection(db, path), where('level2ParentId', '==', uid), limit(50))),
      getDocs(query(collection(db, path), where('level3ParentId', '==', uid), limit(50))),
    ]);

    const level1 = l1Snap.docs.map((d) => d.data() as AgentDirectoryEntry);
    const level2 = l2Snap.docs.map((d) => d.data() as AgentDirectoryEntry);
    const level3 = l3Snap.docs.map((d) => d.data() as AgentDirectoryEntry);
    return {
      level1,
      level2,
      level3,
      allAgents: [...level1, ...level2, ...level3],
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchReferralBookings(
  uid: string,
  isAdmin: boolean
): Promise<ReferralBooking[]> {
  const path = 'referralBookings';
  try {
    if (isAdmin) {
      const snap = await getDocs(query(collection(db, path), limit(100)));
      return snap.docs
        .map((d) => d.data() as ReferralBooking)
        .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
    }

    const [l1Snap, l2Snap, l3Snap] = await Promise.all([
      getDocs(query(collection(db, path), where('agentId', '==', uid), limit(50))),
      getDocs(query(collection(db, path), where('level2AgentId', '==', uid), limit(50))),
      getDocs(query(collection(db, path), where('level3AgentId', '==', uid), limit(50))),
    ]);

    const merged = new Map<string, ReferralBooking>();
    for (const snap of [l1Snap, l2Snap, l3Snap]) {
      for (const docSnap of snap.docs) {
        merged.set(docSnap.id, docSnap.data() as ReferralBooking);
      }
    }
    return Array.from(merged.values()).sort(
      (a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createReferralBooking(params: {
  agent: AgentProfile;
  tourId: string;
  tourTitle: string;
  customerLabel: string;
  bookingRef: string;
  seats: number;
  amountInr: number;
}): Promise<ReferralBooking> {
  const customerLabel = params.customerLabel.trim().slice(0, BLUEPRINT_LIMITS.customerLabelMax);
  const bookingRef = params.bookingRef.trim().toUpperCase().slice(0, BLUEPRINT_LIMITS.bookingRefMax);
  const seats = Math.round(params.seats);
  const amountInr = Math.round(params.amountInr);

  if (customerLabel.length < BLUEPRINT_LIMITS.customerLabelMin) {
    throw new Error('Please enter a traveler name or booking label.');
  }
  if (
    bookingRef.length < BLUEPRINT_LIMITS.bookingRefMin ||
    !BLUEPRINT_LIMITS.bookingRefPattern.test(bookingRef)
  ) {
    throw new Error('Booking reference must use letters, numbers, or hyphens only (4–32 chars).');
  }
  if (seats < BLUEPRINT_LIMITS.seatsMin || seats > BLUEPRINT_LIMITS.seatsMax) {
    throw new Error('Seats must be between 1 and 20.');
  }
  if (amountInr < BLUEPRINT_LIMITS.amountMin || amountInr > BLUEPRINT_LIMITS.amountMax) {
    throw new Error('Booking amount must be between Rs. 500 and Rs. 50,00,000.');
  }

  const bookingId = generateDocId('bkg');
  const level2AgentId = params.agent.level1ParentId || '';
  const level3AgentId = params.agent.level2ParentId || '';
  const level1CommissionInr = calculateCommission(amountInr, COMMISSION_RATES.level1);
  const level2CommissionInr = level2AgentId
    ? calculateCommission(amountInr, COMMISSION_RATES.level2)
    : 0;
  const level3CommissionInr = level3AgentId
    ? calculateCommission(amountInr, COMMISSION_RATES.level3)
    : 0;

  const booking: ReferralBooking = {
    bookingId,
    agentId: params.agent.ownerId,
    agentName: params.agent.displayName,
    level1AgentId: params.agent.ownerId,
    level2AgentId,
    level3AgentId,
    tourId: params.tourId.slice(0, 80),
    tourTitle: params.tourTitle.slice(0, 120),
    customerLabel,
    bookingRef,
    seats,
    amountInr,
    level1CommissionInr,
    level2CommissionInr,
    level3CommissionInr,
    status: 'pending',
  };

  const path = `referralBookings/${bookingId}`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    batch.set(doc(db, 'referralBookings', bookingId), {
      ...booking,
      createdAt: now,
      updatedAt: now,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return booking;
}

export async function updateReferralBookingStatus(
  bookingId: string,
  status: ReferralBookingStatus
): Promise<void> {
  const path = `referralBookings/${bookingId}`;
  try {
    await updateDoc(doc(db, 'referralBookings', bookingId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchPayoutRequests(
  uid: string,
  isAdmin: boolean
): Promise<PayoutRequest[]> {
  const path = 'payoutRequests';
  try {
    const q = isAdmin
      ? query(collection(db, path), limit(100))
      : query(collection(db, path), where('agentId', '==', uid), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as PayoutRequest)
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createPayoutRequest(params: {
  agent: AgentProfile;
  amountInr: number;
  method: PayoutMethod;
  destinationLabel: string;
}): Promise<PayoutRequest> {
  const amountInr = Math.round(params.amountInr);
  const destinationLabel = params.destinationLabel.trim().slice(0, BLUEPRINT_LIMITS.destinationLabelMax);

  if (amountInr < BLUEPRINT_LIMITS.payoutMin || amountInr > BLUEPRINT_LIMITS.payoutMax) {
    throw new Error('Payout request must be at least Rs. 500.');
  }
  if (destinationLabel.length < BLUEPRINT_LIMITS.destinationLabelMin) {
    throw new Error('Please enter a valid UPI ID or bank reference (last 4 digits / IFSC).');
  }

  const payoutId = generateDocId('pay');
  const payload: PayoutRequest = {
    payoutId,
    agentId: params.agent.ownerId,
    agentName: params.agent.displayName,
    amountInr,
    method: params.method,
    destinationLabel,
    status: 'requested',
  };

  const path = `payoutRequests/${payoutId}`;
  try {
    const batch = writeBatch(db);
    const now = serverTimestamp();
    batch.set(doc(db, 'payoutRequests', payoutId), {
      ...payload,
      createdAt: now,
      updatedAt: now,
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }

  return payload;
}

export async function updatePayoutStatus(
  payoutId: string,
  status: PayoutStatus
): Promise<void> {
  const path = `payoutRequests/${payoutId}`;
  try {
    await updateDoc(doc(db, 'payoutRequests', payoutId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
