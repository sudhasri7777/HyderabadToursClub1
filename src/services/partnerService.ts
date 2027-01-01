import {
  collection,
  deleteDoc,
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
import {
  createAgentAuthUserWithPassword,
  db,
  finalizeSecondaryAuthSignOut,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export const ADMIN_EMAIL = 'vishwadarshini.official@gmail.com';
export const ADMIN_EMAILS = ['vishwadarshini.official@gmail.com'] as const;

export function isAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((adminEmail) => adminEmail === normalized);
}

export const COMMISSION_RATES = {
  level1: 5,
  level2: 2,
  level3: 1,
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
  profileAmountMin: 0,
  profileAmountMax: 100000000,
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
  email?: string;
  phone: string;
  city: string;
  referralCode: string;
  sponsorCode: string;
  level1ParentId: string;
  level2ParentId: string;
  tier: AgentTier;
  status: AgentStatus;
  amount?: number;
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
  ancestorIds?: string[];
  tier: AgentTier;
  amount?: number;
  createdAt?: Timestamp;
}

export interface ReferralCodeMap {
  code: string;
  agentId: string;
  displayName: string;
  level1ParentId: string;
  level2ParentId: string;
  ancestorIds?: string[];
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

export function calculateRootPartnerCommission(amount?: number): number {
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return 0;
  }
  return Math.round(amount * COMMISSION_RATES.level1) / 100;
}

export interface LevelCommissionSummary {
  displayLevel: number; // 2 = direct team (L2), 3 = L3, 4 = L4, ...
  rate: number;
  memberCount: number;
  amountSum: number;
  commission: number;
}

export interface NetworkCommissionBreakdown {
  directAmount: number;
  directCommission: number;
  level2AmountSum: number;
  level2Commission: number;
  level2MemberCount: number;
  level3AmountSum: number; // Total across ALL extended levels (L3, L4, L5, ...)
  level3Commission: number; // Total 1% across ALL extended levels (L3, L4, L5, ...)
  extendedMemberCount: number;
  extendedLevels: LevelCommissionSummary[]; // Individual rows for L3, L4, L5, ...
  maxDisplayLevel: number; // 1 = only self, 2 = L2, 3 = L3, 4 = L4, ...
  totalLevel1Commission: number;
}

export interface DownlineDepthGroup {
  depth: number; // 1 = direct recruits (display L2), 2 = L3, 3 = L4, ...
  entries: AgentDirectoryEntry[];
}

export function computeUnlimitedDownlineLevels(
  rootUid: string,
  entries: AgentDirectoryEntry[]
): DownlineDepthGroup[] {
  const byParent = new Map<string, AgentDirectoryEntry[]>();
  for (const entry of entries) {
    if (!entry.agentId || entry.agentId === rootUid) continue;
    const parentKey = entry.level1ParentId || '';
    if (!parentKey) continue;
    const bucket = byParent.get(parentKey);
    if (bucket) {
      bucket.push(entry);
    } else {
      byParent.set(parentKey, [entry]);
    }
  }

  const visited = new Set<string>([rootUid]);
  const groups: DownlineDepthGroup[] = [];
  let currentLevel = (byParent.get(rootUid) ?? []).filter((e) => {
    if (visited.has(e.agentId)) return false;
    visited.add(e.agentId);
    return true;
  });

  let depth = 1;
  while (currentLevel.length > 0) {
    groups.push({ depth, entries: currentLevel });
    const nextLevel: AgentDirectoryEntry[] = [];
    for (const parent of currentLevel) {
      const children = byParent.get(parent.agentId) ?? [];
      for (const child of children) {
        if (!visited.has(child.agentId)) {
          visited.add(child.agentId);
          nextLevel.push(child);
        }
      }
    }
    currentLevel = nextLevel;
    depth += 1;
  }

  return groups;
}

function sumFinitePositive(values: Array<number | undefined>): number {
  let sum = 0;
  for (const val of values) {
    if (typeof val === 'number' && Number.isFinite(val) && val > 0) {
      sum += val;
    }
  }
  return Math.round(sum * 100) / 100;
}

export function calculatePartnerNetworkCommissionFromTree(params: {
  rootUid: string;
  ownAmount?: number;
  directoryEntries: AgentDirectoryEntry[];
  amountOverrideByUid?: Record<string, number | undefined>;
}): NetworkCommissionBreakdown {
  const directAmount =
    typeof params.ownAmount === 'number' && Number.isFinite(params.ownAmount) && params.ownAmount > 0
      ? Math.round(params.ownAmount * 100) / 100
      : 0;
  const directCommission = Math.round(directAmount * COMMISSION_RATES.level1) / 100;

  const groups = computeUnlimitedDownlineLevels(params.rootUid, params.directoryEntries);

  let level2AmountSum = 0;
  let level2MemberCount = 0;
  let level3AmountSum = 0;
  let level3Commission = 0;
  let extendedMemberCount = 0;
  const extendedLevels: LevelCommissionSummary[] = [];

  for (const group of groups) {
    const amounts = group.entries.map((entry) => {
      const override = params.amountOverrideByUid?.[entry.agentId];
      return override !== undefined ? override : entry.amount;
    });
    const groupSum = sumFinitePositive(amounts);

    if (group.depth === 1) {
      level2AmountSum = groupSum;
      level2MemberCount = group.entries.length;
    } else {
      const displayLevel = group.depth + 1; // depth 2 -> L3, depth 3 -> L4, depth 4 -> L5, ...
      const groupComm = Math.round(groupSum * COMMISSION_RATES.level3) / 100;
      extendedLevels.push({
        displayLevel,
        rate: COMMISSION_RATES.level3,
        memberCount: group.entries.length,
        amountSum: groupSum,
        commission: groupComm,
      });
      level3AmountSum = Math.round((level3AmountSum + groupSum) * 100) / 100;
      level3Commission = Math.round((level3Commission + groupComm) * 100) / 100;
      extendedMemberCount += group.entries.length;
    }
  }

  const level2Commission = Math.round(level2AmountSum * COMMISSION_RATES.level2) / 100;
  const maxDisplayLevel = groups.length > 0 ? groups[groups.length - 1].depth + 1 : 1;
  const totalLevel1Commission =
    Math.round((directCommission + level2Commission + level3Commission) * 100) / 100;

  return {
    directAmount,
    directCommission,
    level2AmountSum,
    level2Commission,
    level2MemberCount,
    level3AmountSum,
    level3Commission,
    extendedMemberCount,
    extendedLevels,
    maxDisplayLevel,
    totalLevel1Commission,
  };
}

export function calculatePartnerNetworkCommission(params: {
  ownAmount?: number;
  level2TeamAmounts: Array<number | undefined>;
  level3TeamAmounts: Array<number | undefined>;
}): NetworkCommissionBreakdown {
  const directAmount =
    typeof params.ownAmount === 'number' && Number.isFinite(params.ownAmount) && params.ownAmount > 0
      ? Math.round(params.ownAmount * 100) / 100
      : 0;
  const level2AmountSum = sumFinitePositive(params.level2TeamAmounts);
  const level3AmountSum = sumFinitePositive(params.level3TeamAmounts);

  const directCommission = Math.round(directAmount * COMMISSION_RATES.level1) / 100;
  const level2Commission = Math.round(level2AmountSum * COMMISSION_RATES.level2) / 100;
  const level3Commission = Math.round(level3AmountSum * COMMISSION_RATES.level3) / 100;
  const totalLevel1Commission =
    Math.round((directCommission + level2Commission + level3Commission) * 100) / 100;

  return {
    directAmount,
    directCommission,
    level2AmountSum,
    level2Commission,
    level2MemberCount: params.level2TeamAmounts.length,
    level3AmountSum,
    level3Commission,
    extendedMemberCount: params.level3TeamAmounts.length,
    extendedLevels:
      params.level3TeamAmounts.length > 0
        ? [
            {
              displayLevel: 3,
              rate: COMMISSION_RATES.level3,
              memberCount: params.level3TeamAmounts.length,
              amountSum: level3AmountSum,
              commission: level3Commission,
            },
          ]
        : [],
    maxDisplayLevel:
      params.level3TeamAmounts.length > 0 ? 3 : params.level2TeamAmounts.length > 0 ? 2 : 1,
    totalLevel1Commission,
  };
}

export function generateReferralCode(uid: string, email?: string | null): string {
  if (email?.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
    return 'VDHYD00001';
  }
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

export async function fetchAllAgentProfiles(): Promise<AgentProfile[]> {
  const path = 'agents';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => d.data() as AgentProfile)
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateAgentAmount(agentId: string, rawAmount: number): Promise<number> {
  if (!Number.isFinite(rawAmount)) {
    throw new Error('Please enter a valid number for amount.');
  }
  const amount = Math.round(rawAmount * 100) / 100;
  if (amount < BLUEPRINT_LIMITS.profileAmountMin || amount > BLUEPRINT_LIMITS.profileAmountMax) {
    throw new Error('Amount must be between 0 and 10,00,00,000.');
  }
  const path = `agents/${agentId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'agents', agentId), {
      amount,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'agentDirectory', agentId), {
      amount,
    });
    await batch.commit();
    return amount;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateAgentProfileByAdmin(params: {
  agentId: string;
  referralCode: string;
  newReferralCode?: string;
  displayName: string;
  phone: string;
  city: string;
  tier: AgentTier;
  status: AgentStatus;
  amount: number;
}): Promise<{
  referralCode: string;
  displayName: string;
  phone: string;
  city: string;
  tier: AgentTier;
  status: AgentStatus;
  amount: number;
}> {
  const displayName = params.displayName.trim().slice(0, BLUEPRINT_LIMITS.displayNameMax);
  const phone = params.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax);
  const city = params.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax);
  const oldCode = params.referralCode.trim().toUpperCase();
  const nextCode = (params.newReferralCode ?? params.referralCode).trim().toUpperCase();
  const rawAmount = params.amount;
  if (!Number.isFinite(rawAmount)) {
    throw new Error('Please enter a valid number for amount.');
  }
  const amount = Math.round(rawAmount * 100) / 100;

  if (displayName.length < BLUEPRINT_LIMITS.displayNameMin) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (phone.length < BLUEPRINT_LIMITS.phoneMin || !BLUEPRINT_LIMITS.phonePattern.test(phone)) {
    throw new Error('Please enter a valid contact phone number.');
  }
  if (city.length < BLUEPRINT_LIMITS.cityMin) {
    throw new Error('City must be at least 2 characters.');
  }
  if (
    nextCode.length < BLUEPRINT_LIMITS.codeMin ||
    nextCode.length > BLUEPRINT_LIMITS.codeMax ||
    !BLUEPRINT_LIMITS.codePattern.test(nextCode)
  ) {
    throw new Error('Agent code must be 6–16 uppercase letters and numbers.');
  }
  if (amount < BLUEPRINT_LIMITS.profileAmountMin || amount > BLUEPRINT_LIMITS.profileAmountMax) {
    throw new Error('Amount must be between 0 and 10,00,00,000.');
  }

  const isCodeChanged = nextCode !== oldCode;
  const path = `agents/${params.agentId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'agents', params.agentId), {
      displayName,
      phone,
      city,
      referralCode: nextCode,
      tier: params.tier,
      status: params.status,
      amount,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'agentDirectory', params.agentId), {
      displayName,
      city,
      referralCode: nextCode,
      tier: params.tier,
      amount,
    });

    if (isCodeChanged) {
      const nextCodeRef = doc(db, 'referralCodes', nextCode);
      const nextCodeSnap = await getDoc(nextCodeRef);
      if (nextCodeSnap.exists() && (nextCodeSnap.data() as ReferralCodeMap).agentId !== params.agentId) {
        throw new Error(`Agent code ${nextCode} is already assigned to another partner.`);
      }

      const dirSnap = await getDoc(doc(db, 'agentDirectory', params.agentId));
      const dirData = dirSnap.exists() ? (dirSnap.data() as AgentDirectoryEntry) : null;

      if (oldCode && BLUEPRINT_LIMITS.codePattern.test(oldCode)) {
        const oldCodeRef = doc(db, 'referralCodes', oldCode);
        const oldCodeSnap = await getDoc(oldCodeRef);
        if (oldCodeSnap.exists()) {
          batch.delete(oldCodeRef);
        }
      }

      const newCodePayload: Record<string, unknown> = {
        code: nextCode,
        agentId: params.agentId,
        displayName,
        level1ParentId: dirData?.level1ParentId ?? '',
        level2ParentId: dirData?.level2ParentId ?? '',
        createdAt: serverTimestamp(),
      };
      if (Array.isArray(dirData?.ancestorIds)) {
        newCodePayload.ancestorIds = dirData.ancestorIds;
      }
      batch.set(nextCodeRef, newCodePayload);
    } else if (oldCode && BLUEPRINT_LIMITS.codePattern.test(oldCode)) {
      const codeRef = doc(db, 'referralCodes', oldCode);
      const codeSnap = await getDoc(codeRef);
      if (codeSnap.exists()) {
        batch.update(codeRef, { displayName });
      }
    }

    await batch.commit();
    return {
      referralCode: nextCode,
      displayName,
      phone,
      city,
      tier: params.tier,
      status: params.status,
      amount,
    };
  } catch (error) {
    if (error instanceof Error && error.message.includes('already assigned')) {
      throw error;
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateOwnAgentProfile(params: {
  agentId: string;
  displayName: string;
  phone: string;
  city: string;
  amount: number;
}): Promise<{
  displayName: string;
  phone: string;
  city: string;
  amount: number;
}> {
  const displayName = params.displayName.trim().slice(0, BLUEPRINT_LIMITS.displayNameMax);
  const phone = params.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax);
  const city = params.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax);
  const rawAmount = params.amount;
  if (!Number.isFinite(rawAmount)) {
    throw new Error('Please enter a valid number for amount.');
  }
  const amount = Math.round(rawAmount * 100) / 100;

  if (displayName.length < BLUEPRINT_LIMITS.displayNameMin) {
    throw new Error('Full name must be at least 2 characters.');
  }
  if (phone.length < BLUEPRINT_LIMITS.phoneMin || !BLUEPRINT_LIMITS.phonePattern.test(phone)) {
    throw new Error('Please enter a valid contact phone number.');
  }
  if (city.length < BLUEPRINT_LIMITS.cityMin) {
    throw new Error('City must be at least 2 characters.');
  }
  if (amount < BLUEPRINT_LIMITS.profileAmountMin || amount > BLUEPRINT_LIMITS.profileAmountMax) {
    throw new Error('Amount must be between 0 and 10,00,00,000.');
  }

  const path = `agents/${params.agentId}`;
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'agents', params.agentId), {
      displayName,
      phone,
      city,
      amount,
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'agentDirectory', params.agentId), {
      displayName,
      city,
      amount,
    });
    await batch.commit();
    return { displayName, phone, city, amount };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function checkIsAdminUser(uid: string, email?: string | null, emailVerified?: boolean): Promise<boolean> {
  if (isAdminEmail(email) && emailVerified) return true;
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
  email?: string;
  displayName: string;
  phone: string;
  city: string;
  sponsorCode: string;
  referralCode?: string;
  amount?: number;
}): Promise<AgentProfile> {
  const displayName = params.displayName.trim().slice(0, BLUEPRINT_LIMITS.displayNameMax);
  const phone = params.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax);
  const city = params.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax);
  const sponsorCode = params.sponsorCode.trim().toUpperCase();
  const manualCode = (params.referralCode ?? '').trim().toUpperCase();
  const rawAmount = params.amount === undefined ? 0 : params.amount;
  const amount = Math.round(rawAmount * 100) / 100;

  if (displayName.length < BLUEPRINT_LIMITS.displayNameMin) {
    throw new Error('Please enter your full name (at least 2 characters).');
  }
  if (phone.length < BLUEPRINT_LIMITS.phoneMin || !BLUEPRINT_LIMITS.phonePattern.test(phone)) {
    throw new Error('Please enter a valid contact phone number.');
  }
  if (city.length < BLUEPRINT_LIMITS.cityMin) {
    throw new Error('Please enter your city.');
  }
  if (manualCode) {
    if (
      manualCode.length < BLUEPRINT_LIMITS.codeMin ||
      manualCode.length > BLUEPRINT_LIMITS.codeMax ||
      !BLUEPRINT_LIMITS.codePattern.test(manualCode)
    ) {
      throw new Error('Agent code must be 6–16 uppercase letters and numbers.');
    }
    if (sponsorCode && manualCode === sponsorCode) {
      throw new Error('Your agent code cannot be the same as your sponsor code.');
    }
  }
  if (!BLUEPRINT_LIMITS.sponsorCodePattern.test(sponsorCode)) {
    throw new Error('Sponsor code must be 6–16 uppercase letters and numbers.');
  }
  if (!Number.isFinite(amount) || amount < BLUEPRINT_LIMITS.profileAmountMin || amount > BLUEPRINT_LIMITS.profileAmountMax) {
    throw new Error('Amount must be a number between 0 and 10,00,00,000.');
  }

  let level1ParentId = '';
  let level2ParentId = '';
  let level3ParentId = '';
  let ancestorIds: string[] = [];

  if (sponsorCode) {
    const sponsor = await lookupReferralCode(sponsorCode);
    if (!sponsor) {
      throw new Error('Sponsor referral code was not found. Check the code or leave it blank.');
    }
    if (sponsor.agentId === params.uid) {
      throw new Error('You cannot use your own referral code as sponsor.');
    }
    const sponsorAncestors = Array.isArray(sponsor.ancestorIds)
      ? sponsor.ancestorIds
      : [sponsor.level1ParentId, sponsor.level2ParentId].filter((id): id is string => Boolean(id));

    ancestorIds = [
      sponsor.agentId,
      ...sponsorAncestors.filter((id) => Boolean(id) && id !== sponsor.agentId && id !== params.uid),
    ].slice(0, 200);

    level1ParentId = ancestorIds[0] ?? '';
    level2ParentId = ancestorIds[1] ?? '';
    level3ParentId = ancestorIds[2] ?? '';

    // Legacy fallback if sponsor's referralCodes doc predated ancestorIds
    if (level2ParentId && !level3ParentId) {
      try {
        const gpSnap = await getDoc(doc(db, 'agentDirectory', level2ParentId));
        if (gpSnap.exists()) {
          const gpParent = (gpSnap.data() as AgentDirectoryEntry).level1ParentId || '';
          if (gpParent) {
            level3ParentId = gpParent;
            if (!ancestorIds.includes(gpParent) && gpParent !== params.uid) {
              ancestorIds = [...ancestorIds, gpParent].slice(0, 200);
            }
          }
        }
      } catch {
        // Leave level3ParentId empty if grandparent lookup fails
        level3ParentId = '';
      }
    }
  }

  let referralCode = manualCode;
  if (referralCode) {
    const existing = await lookupReferralCode(referralCode);
    if (existing && existing.agentId !== params.uid) {
      throw new Error(`Agent code ${referralCode} is already taken. Please enter a different code.`);
    }
  } else {
    referralCode = generateReferralCode(params.uid, params.email);
    const existingGenerated = await lookupReferralCode(referralCode);
    if (existingGenerated && existingGenerated.agentId !== params.uid) {
      referralCode = generateReferralCode(params.uid);
    }
  }
  const now = serverTimestamp();

  const agentData: AgentProfile = {
    ownerId: params.uid,
    displayName,
    email: (params.email ?? '').trim().slice(0, 120),
    phone,
    city,
    referralCode,
    sponsorCode,
    level1ParentId,
    level2ParentId,
    tier: 'Partner',
    status: 'active',
    amount,
  };

  const directoryData: AgentDirectoryEntry = {
    agentId: params.uid,
    displayName,
    city,
    referralCode,
    level1ParentId,
    level2ParentId,
    level3ParentId,
    ancestorIds,
    tier: 'Partner',
    amount,
  };

  const codeData: ReferralCodeMap = {
    code: referralCode,
    agentId: params.uid,
    displayName,
    level1ParentId,
    level2ParentId,
    ancestorIds,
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

export async function createPartnerByAdmin(params: {
  displayName: string;
  phone: string;
  city: string;
  sponsorCode: string;
  referralCode?: string;
  password?: string;
  tier?: AgentTier;
  amount?: number;
}): Promise<{ agent: AgentProfile; directory: AgentDirectoryEntry }> {
  const displayName = params.displayName.trim().slice(0, BLUEPRINT_LIMITS.displayNameMax);
  const phone = params.phone.trim().slice(0, BLUEPRINT_LIMITS.phoneMax);
  const city = params.city.trim().slice(0, BLUEPRINT_LIMITS.cityMax);
  const sponsorCode = params.sponsorCode.trim().toUpperCase();
  const manualCode = (params.referralCode ?? '').trim().toUpperCase();
  const password = params.password ?? '';
  const tier: AgentTier = params.tier ?? 'Partner';
  const rawAmount = params.amount === undefined ? 0 : params.amount;
  const amount = Math.round(rawAmount * 100) / 100;

  if (displayName.length < BLUEPRINT_LIMITS.displayNameMin) {
    throw new Error('Please enter full name (at least 2 characters).');
  }
  if (phone.length < BLUEPRINT_LIMITS.phoneMin || !BLUEPRINT_LIMITS.phonePattern.test(phone)) {
    throw new Error('Please enter a valid contact phone number.');
  }
  if (city.length < BLUEPRINT_LIMITS.cityMin) {
    throw new Error('Please enter a city.');
  }
  if (manualCode) {
    if (
      manualCode.length < BLUEPRINT_LIMITS.codeMin ||
      manualCode.length > BLUEPRINT_LIMITS.codeMax ||
      !BLUEPRINT_LIMITS.codePattern.test(manualCode)
    ) {
      throw new Error('Agent code must be 6–16 uppercase letters and numbers.');
    }
    if (sponsorCode && manualCode === sponsorCode) {
      throw new Error('Agent code cannot be the same as the sponsor code.');
    }
  }
  if (password && (password.length < 6 || password.length > 128)) {
    throw new Error('Login password must be 6 to 128 characters.');
  }
  if (!BLUEPRINT_LIMITS.sponsorCodePattern.test(sponsorCode)) {
    throw new Error('Sponsor code must be 6–16 uppercase letters and numbers.');
  }
  if (!Number.isFinite(amount) || amount < BLUEPRINT_LIMITS.profileAmountMin || amount > BLUEPRINT_LIMITS.profileAmountMax) {
    throw new Error('Amount must be a number between 0 and 10,00,00,000.');
  }

  let agentId = generateDocId('agent');
  let level1ParentId = '';
  let level2ParentId = '';
  let level3ParentId = '';
  let ancestorIds: string[] = [];

  if (sponsorCode) {
    const sponsor = await lookupReferralCode(sponsorCode);
    if (!sponsor) {
      throw new Error('Sponsor referral code was not found. Check the code or leave it blank.');
    }
    const sponsorAncestors = Array.isArray(sponsor.ancestorIds)
      ? sponsor.ancestorIds
      : [sponsor.level1ParentId, sponsor.level2ParentId].filter((id): id is string => Boolean(id));

    ancestorIds = [
      sponsor.agentId,
      ...sponsorAncestors.filter((id) => Boolean(id) && id !== sponsor.agentId && id !== agentId),
    ].slice(0, 200);

    level1ParentId = ancestorIds[0] ?? '';
    level2ParentId = ancestorIds[1] ?? '';
    level3ParentId = ancestorIds[2] ?? '';

    if (level2ParentId && !level3ParentId) {
      try {
        const gpSnap = await getDoc(doc(db, 'agentDirectory', level2ParentId));
        if (gpSnap.exists()) {
          const gpParent = (gpSnap.data() as AgentDirectoryEntry).level1ParentId || '';
          if (gpParent) {
            level3ParentId = gpParent;
            if (!ancestorIds.includes(gpParent) && gpParent !== agentId) {
              ancestorIds = [...ancestorIds, gpParent].slice(0, 200);
            }
          }
        }
      } catch {
        level3ParentId = '';
      }
    }
  }

  let referralCode = manualCode;
  if (referralCode) {
    const existing = await lookupReferralCode(referralCode);
    if (existing) {
      throw new Error(`Agent code ${referralCode} is already taken. Please enter a different code.`);
    }
  } else {
    referralCode = generateReferralCode(agentId);
    const existingGenerated = await lookupReferralCode(referralCode);
    if (existingGenerated) {
      referralCode = generateReferralCode(`${agentId}${Math.floor(10 + Math.random() * 89)}`);
    }
  }

  let authCreated: { uid: string; rollback: () => Promise<void> } | null = null;
  if (password) {
    authCreated = await createAgentAuthUserWithPassword(referralCode, password);
    agentId = authCreated.uid;
  }

  const now = serverTimestamp();

  const agentData: AgentProfile = {
    ownerId: agentId,
    displayName,
    email: '',
    phone,
    city,
    referralCode,
    sponsorCode,
    level1ParentId,
    level2ParentId,
    tier,
    status: 'active',
    amount,
  };

  const directoryData: AgentDirectoryEntry = {
    agentId,
    displayName,
    city,
    referralCode,
    level1ParentId,
    level2ParentId,
    level3ParentId,
    ancestorIds,
    tier,
    amount,
  };

  const codeData: ReferralCodeMap = {
    code: referralCode,
    agentId,
    displayName,
    level1ParentId,
    level2ParentId,
    ancestorIds,
  };

  const batch = writeBatch(db);
  batch.set(doc(db, 'agents', agentId), {
    ...agentData,
    createdAt: now,
    updatedAt: now,
  });
  batch.set(doc(db, 'agentDirectory', agentId), {
    ...directoryData,
    createdAt: now,
  });
  batch.set(doc(db, 'referralCodes', referralCode), {
    ...codeData,
    createdAt: now,
  });

  try {
    await batch.commit();
    if (authCreated) {
      await finalizeSecondaryAuthSignOut();
    }
  } catch (error) {
    if (authCreated) {
      await authCreated.rollback();
    }
    handleFirestoreError(error, OperationType.WRITE, `agents/${agentId}`);
  }

  return { agent: agentData, directory: directoryData };
}

export async function deletePartnerAccount(uid: string, referralCode?: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'agents', uid));
  batch.delete(doc(db, 'agentDirectory', uid));
  if (referralCode) {
    batch.delete(doc(db, 'referralCodes', referralCode.toUpperCase().trim()));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `agents/${uid}`);
  }
}

export async function deleteReferralCodeOnly(referralCode: string): Promise<void> {
  const normalized = referralCode.toUpperCase().trim();
  if (!normalized) return;
  const path = `referralCodes/${normalized}`;
  try {
    await deleteDoc(doc(db, 'referralCodes', normalized));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deleteBookingRecord(bookingId: string): Promise<void> {
  const path = `referralBookings/${bookingId}`;
  try {
    await deleteDoc(doc(db, 'referralBookings', bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function deletePayoutRecord(payoutId: string): Promise<void> {
  const path = `payoutRequests/${payoutId}`;
  try {
    await deleteDoc(doc(db, 'payoutRequests', payoutId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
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
      const snap = await getDocs(query(collection(db, path), limit(250)));
      const allAgents = snap.docs.map((d) => d.data() as AgentDirectoryEntry);
      const groups = computeUnlimitedDownlineLevels(uid, allAgents);
      const depth1 = groups.find((g) => g.depth === 1)?.entries ?? [];
      const depth2 = groups.find((g) => g.depth === 2)?.entries ?? [];
      const depth3Plus = groups.filter((g) => g.depth >= 3).flatMap((g) => g.entries);
      return {
        level1: depth1,
        level2: depth2,
        level3: depth3Plus,
        allAgents,
      };
    }

    const [ancSnap, l1Snap, l2Snap, l3Snap] = await Promise.all([
      getDocs(query(collection(db, path), where('ancestorIds', 'array-contains', uid), limit(250))),
      getDocs(query(collection(db, path), where('level1ParentId', '==', uid), limit(50))),
      getDocs(query(collection(db, path), where('level2ParentId', '==', uid), limit(50))),
      getDocs(query(collection(db, path), where('level3ParentId', '==', uid), limit(50))),
    ]);

    const merged = new Map<string, AgentDirectoryEntry>();
    for (const snap of [ancSnap, l1Snap, l2Snap, l3Snap]) {
      for (const docSnap of snap.docs) {
        const entry = docSnap.data() as AgentDirectoryEntry;
        merged.set(entry.agentId, entry);
      }
    }

    const allAgents = Array.from(merged.values());
    const groups = computeUnlimitedDownlineLevels(uid, allAgents);
    const depth1 = groups.find((g) => g.depth === 1)?.entries ?? [];
    const depth2 = groups.find((g) => g.depth === 2)?.entries ?? [];
    const depth3Plus = groups.filter((g) => g.depth >= 3).flatMap((g) => g.entries);

    return {
      level1: depth1,
      level2: depth2,
      level3: depth3Plus,
      allAgents,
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
