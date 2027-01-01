import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  LogOut,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import { TOURS } from '../data/tours';
import { useAuth } from '../contexts/AuthContext';
import { NetworkHierarchyTree } from './NetworkHierarchyTree';
import { SupportInboxPanel } from './SupportInboxPanel';
import {
  ADMIN_EMAIL,
  AgentDirectoryEntry,
  AgentProfile,
  AgentStatus,
  AgentTier,
  BLUEPRINT_LIMITS,
  COMMISSION_RATES,
  PayoutMethod,
  PayoutRequest,
  ReferralBooking,
  calculateCommission,
  calculatePartnerNetworkCommissionFromTree,
  calculateRootPartnerCommission,
  createPartnerByAdmin,
  createPayoutRequest,
  createReferralBooking,
  fetchAllAgentProfiles,
  fetchDownlineNetwork,
  fetchPayoutRequests,
  fetchReferralBookings,
  formatReadableDate,
  getAgentProfile,
  lookupReferralCode,
  registerPartnerAgent,
  updateAgentAmount,
  updateAgentProfileByAdmin,
  updateOwnAgentProfile,
  updatePayoutStatus,
  updateReferralBookingStatus,
  deletePartnerAccount,
  deleteReferralCodeOnly,
} from '../services/partnerService';

interface AgentPortalViewProps {
  onBackToHome: () => void;
}

type PortalTab = 'network' | 'bookings' | 'payouts' | 'inbox' | 'admin';

export function AgentPortalView({ onBackToHome }: AgentPortalViewProps) {
  const {
    user,
    authReady,
    isAdmin,
    authError,
    signInWithGoogle,
    signInWithCodeAndPassword,
    signOutUser,
    clearAuthError,
  } = useAuth();

  const [portalTab, setPortalTab] = useState<PortalTab>('network');
  const [openSupportCount, setOpenSupportCount] = useState(0);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');

  const [agent, setAgent] = useState<AgentProfile | null>(null);
  const [level1Team, setLevel1Team] = useState<AgentDirectoryEntry[]>([]);
  const [level2Team, setLevel2Team] = useState<AgentDirectoryEntry[]>([]);
  const [level3Team, setLevel3Team] = useState<AgentDirectoryEntry[]>([]);
  const [allDirectory, setAllDirectory] = useState<AgentDirectoryEntry[]>([]);
  const [bookings, setBookings] = useState<ReferralBooking[]>([]);
  const [payouts, setPayouts] = useState<PayoutRequest[]>([]);

  // Agent Referral Code / Password sign-in state
  const [loginCode, setLoginCode] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signingInWithCode, setSigningInWithCode] = useState(false);

  // Registration state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('Hyderabad');
  const [regReferralCode, setRegReferralCode] = useState('');
  const [regSponsorCode, setRegSponsorCode] = useState('');
  const [regAmount, setRegAmount] = useState('');
  const [sponsorVerifiedName, setSponsorVerifiedName] = useState<string | null>(null);
  const [regSubmitting, setRegSubmitting] = useState(false);

  // Partner profile amount state
  const [profileAmountInput, setProfileAmountInput] = useState('0');
  const [savingProfileAmount, setSavingProfileAmount] = useState(false);
  const [allProfiles, setAllProfiles] = useState<AgentProfile[]>([]);
  const [adminAmountDrafts, setAdminAmountDrafts] = useState<Record<string, string>>({});
  const [savingAdminAmountId, setSavingAdminAmountId] = useState<string | null>(null);

  // Edit partner profile modal state (used by Admin for any partner, or Partner for self)
  const [editingProfile, setEditingProfile] = useState<{
    profile: AgentProfile;
    mode: 'admin' | 'self';
  } | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editReferralCode, setEditReferralCode] = useState('');
  const [editTier, setEditTier] = useState<AgentTier>('Partner');
  const [editStatus, setEditStatus] = useState<AgentStatus>('active');
  const [editAmount, setEditAmount] = useState('0');
  const [editError, setEditError] = useState('');
  const [savingEditProfile, setSavingEditProfile] = useState(false);

  // Booking form state
  const [bookingTourId, setBookingTourId] = useState(TOURS[0].id);
  const [bookingSeats, setBookingSeats] = useState(2);
  const [bookingCustomerLabel, setBookingCustomerLabel] = useState('');
  const [bookingRef, setBookingRef] = useState('');
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  // Payout form state
  const [payoutAmount, setPayoutAmount] = useState('');
  const [payoutMethod, setPayoutMethod] = useState<PayoutMethod>('upi');
  const [payoutDestination, setPayoutDestination] = useState('');
  const [payoutSubmitting, setPayoutSubmitting] = useState(false);
  const [manualDeleteUid, setManualDeleteUid] = useState('');
  const [confirmManualDelete, setConfirmManualDelete] = useState(false);
  const [deletingManualId, setDeletingManualId] = useState(false);
  const [confirmDeleteRowId, setConfirmDeleteRowId] = useState<string | null>(null);
  const [deletingRowId, setDeletingRowId] = useState<string | null>(null);

  // Admin Create Agent (no email required) state
  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentPhone, setNewAgentPhone] = useState('');
  const [newAgentCity, setNewAgentCity] = useState('Hyderabad');
  const [newAgentCode, setNewAgentCode] = useState('');
  const [newAgentSponsorCode, setNewAgentSponsorCode] = useState('');
  const [newAgentSponsorName, setNewAgentSponsorName] = useState<string | null>(null);
  const [newAgentTier, setNewAgentTier] = useState<AgentTier>('Partner');
  const [newAgentAmount, setNewAgentAmount] = useState('');
  const [newAgentPassword, setNewAgentPassword] = useState('');
  const [creatingAgent, setCreatingAgent] = useState(false);

  const [copiedKey, setCopiedKey] = useState<'code' | 'link' | 'regMessage' | null>(null);
  const [registrationConfirmation, setRegistrationConfirmation] = useState<{
    partnerId: string;
    phone: string;
    displayName: string;
    commission: number;
  } | null>(null);

  // Pre-fill sponsor code from ?ref= query parameter if present
  useEffect(() => {
    try {
      const refParam = new URLSearchParams(window.location.search).get('ref');
      if (refParam) {
        setRegSponsorCode(refParam.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 16));
      }
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  const loadDashboardData = useCallback(
    async (uid: string, adminFlag: boolean) => {
      setLoadingData(true);
      setActionError('');
      try {
        const [network, fetchedBookings, fetchedPayouts, fetchedProfiles] = await Promise.all([
          fetchDownlineNetwork(uid, adminFlag),
          fetchReferralBookings(uid, adminFlag),
          fetchPayoutRequests(uid, adminFlag),
          adminFlag ? fetchAllAgentProfiles() : Promise.resolve<AgentProfile[]>([]),
        ]);
        setLevel1Team(network.level1);
        setLevel2Team(network.level2);
        setLevel3Team(network.level3);
        setAllDirectory(network.allAgents);
        setBookings(fetchedBookings);
        setPayouts(fetchedPayouts);
        setAllProfiles(fetchedProfiles);
        if (adminFlag) {
          const drafts: Record<string, string> = {};
          for (const p of fetchedProfiles) {
            drafts[p.ownerId] = String(p.amount ?? 0);
          }
          setAdminAmountDrafts(drafts);
        }
      } catch (err) {
        console.error(err);
        setActionError('Unable to load partner network records. Please refresh.');
      } finally {
        setLoadingData(false);
      }
    },
    []
  );

  // Load agent profile once authenticated
  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setAgent(null);
      setLevel1Team([]);
      setLevel2Team([]);
      setLevel3Team([]);
      setAllDirectory([]);
      setBookings([]);
      setPayouts([]);
      setAllProfiles([]);
      setAdminAmountDrafts({});
      setProfileAmountInput('0');
      setActionError('');
      setActionSuccess('');
      return;
    }

    setRegName(user.displayName ?? '');
    setRegReferralCode(
      user.email?.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'VDHYD00001' : ''
    );
    let cancelled = false;
    setLoadingProfile(true);
    setActionError('');

    getAgentProfile(user.uid)
      .then((profile) => {
        if (cancelled) return;
        setAgent(profile);
        setProfileAmountInput(String(profile?.amount ?? 0));
        if (profile) {
          void loadDashboardData(user.uid, isAdmin);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          console.error(err);
          setActionError('Unable to load your agent profile. Please try again.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingProfile(false);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, user, isAdmin, loadDashboardData]);

  const selectedTour = useMemo(
    () => TOURS.find((t) => t.id === bookingTourId) ?? TOURS[0],
    [bookingTourId]
  );

  const previewBookingAmount = selectedTour.pricePerPerson * bookingSeats;
  const previewL1 = calculateCommission(previewBookingAmount, COMMISSION_RATES.level1);
  const previewL2 = agent?.level1ParentId
    ? calculateCommission(previewBookingAmount, COMMISSION_RATES.level2)
    : 0;
  const previewL3 = agent?.level2ParentId
    ? calculateCommission(previewBookingAmount, COMMISSION_RATES.level3)
    : 0;

  const totalTeamCount = level1Team.length + level2Team.length + level3Team.length;

  const networkCommission = useMemo(
    () =>
      agent
        ? calculatePartnerNetworkCommissionFromTree({
            rootUid: agent.ownerId,
            ownAmount: agent.amount,
            directoryEntries: allDirectory,
          })
        : calculatePartnerNetworkCommissionFromTree({
            rootUid: '',
            ownAmount: 0,
            directoryEntries: [],
          }),
    [agent, allDirectory]
  );

  // Compute commission & payout KPIs combining verified bookings + Level 1 total network commission
  const earningsStats = useMemo(() => {
    if (!user) {
      return {
        verifiedBookingsTotal: 0,
        verifiedTotal: 0,
        pendingTotal: 0,
        reservedPayouts: 0,
        availableBalance: 0,
        ownBookingsCount: 0,
      };
    }

    let verifiedBookingsTotal = 0;
    let pendingTotal = 0;
    let ownBookingsCount = 0;

    for (const b of bookings) {
      if (b.agentId === user.uid) ownBookingsCount += 1;
      if (b.status === 'cancelled') continue;

      let myCut = 0;
      if (b.level1AgentId === user.uid) myCut += b.level1CommissionInr;
      if (b.level2AgentId === user.uid) myCut += b.level2CommissionInr;
      if (b.level3AgentId === user.uid) myCut += b.level3CommissionInr;

      if (b.status === 'verified') verifiedBookingsTotal += myCut;
      if (b.status === 'pending') pendingTotal += myCut;
    }

    const verifiedTotal =
      Math.round((verifiedBookingsTotal + networkCommission.totalLevel1Commission) * 100) / 100;

    const reservedPayouts = payouts
      .filter((p) => p.agentId === user.uid && p.status !== 'rejected')
      .reduce((sum, p) => sum + p.amountInr, 0);

    return {
      verifiedBookingsTotal,
      verifiedTotal,
      pendingTotal,
      reservedPayouts,
      availableBalance: Math.max(0, Math.round((verifiedTotal - reservedPayouts) * 100) / 100),
      ownBookingsCount,
    };
  }, [user, bookings, payouts, networkCommission.totalLevel1Commission]);

  const adminAmountOverrideByUid = useMemo(() => {
    const map: Record<string, number | undefined> = {};
    for (const [uid, draft] of Object.entries(adminAmountDrafts)) {
      const trimmed = draft.trim();
      map[uid] = trimmed === '' ? 0 : Number(trimmed);
    }
    return map;
  }, [adminAmountDrafts]);

  const referralShareLink = useMemo(() => {
    if (!agent) return '';
    try {
      const url = new URL(window.location.origin);
      url.searchParams.set('ref', agent.referralCode);
      return url.toString();
    } catch {
      return `?ref=${agent.referralCode}`;
    }
  }, [agent]);

  const handleCopy = async (text: string, key: 'code' | 'link' | 'regMessage') => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      setActionError('Could not copy automatically. Please copy the text manually.');
    }
  };

  const handleVerifySponsor = async () => {
    setActionError('');
    setSponsorVerifiedName(null);
    const cleaned = regSponsorCode.trim().toUpperCase();
    if (!cleaned) {
      setActionError('Enter a sponsor referral code to verify.');
      return;
    }
    try {
      const match = await lookupReferralCode(cleaned);
      if (!match) {
        setActionError('No partner found with that referral code.');
        return;
      }
      if (user && match.agentId === user.uid) {
        setActionError('You cannot sponsor your own account.');
        return;
      }
      setSponsorVerifiedName(match.displayName);
    } catch {
      setActionError('Unable to verify code right now. Please try again.');
    }
  };

  const handleRegisterAgent = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setActionError('');
    setActionSuccess('');
    setRegSubmitting(true);
    try {
      const parsedAmount = regAmount.trim() === '' ? 0 : Number(regAmount);
      if (!Number.isFinite(parsedAmount) || parsedAmount < BLUEPRINT_LIMITS.profileAmountMin || parsedAmount > BLUEPRINT_LIMITS.profileAmountMax) {
        setActionError('Amount must be a valid number between 0 and 10,00,00,000.');
        setRegSubmitting(false);
        return;
      }
      const cleanedManualCode = regReferralCode.trim().toUpperCase();
      if (
        cleanedManualCode &&
        (cleanedManualCode.length < BLUEPRINT_LIMITS.codeMin ||
          cleanedManualCode.length > BLUEPRINT_LIMITS.codeMax ||
          !BLUEPRINT_LIMITS.codePattern.test(cleanedManualCode))
      ) {
        setActionError('Agent code must be 6–16 uppercase letters and numbers (or leave blank to auto-generate).');
        setRegSubmitting(false);
        return;
      }
      const profile = await registerPartnerAgent({
        uid: user.uid,
        email: user.email ?? '',
        displayName: regName,
        phone: regPhone,
        city: regCity,
        sponsorCode: regSponsorCode,
        referralCode: cleanedManualCode || undefined,
        amount: parsedAmount,
      });
      setAgent(profile);
      setProfileAmountInput(String(profile.amount ?? 0));
      const rootComm = calculateRootPartnerCommission(profile.amount);
      setRegistrationConfirmation({
        partnerId: profile.referralCode,
        phone: profile.phone,
        displayName: profile.displayName,
        commission: rootComm,
      });
      setActionSuccess(
        `Registration done successfully · Partner ID: ${profile.referralCode} · Mobile: ${profile.phone} · Level 1 Direct Commission (${COMMISSION_RATES.level1}%): Rs. ${rootComm.toLocaleString('en-IN', { maximumFractionDigits: 2 })}.`
      );
      await loadDashboardData(user.uid, isAdmin);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Registration failed. Please check your details.');
    } finally {
      setRegSubmitting(false);
    }
  };

  const handleVerifyNewAgentSponsor = async () => {
    setActionError('');
    setNewAgentSponsorName(null);
    const cleaned = newAgentSponsorCode.trim().toUpperCase();
    if (!cleaned) {
      setActionError('Enter a sponsor referral code to verify.');
      return;
    }
    try {
      const match = await lookupReferralCode(cleaned);
      if (!match) {
        setActionError('No partner found with that sponsor referral code.');
        return;
      }
      setNewAgentSponsorName(match.displayName);
    } catch {
      setActionError('Unable to verify sponsor code right now. Please try again.');
    }
  };

  const handleAdminCreateAgent = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setActionError('');
    setActionSuccess('');
    const parsedAmount = newAgentAmount.trim() === '' ? 0 : Number(newAgentAmount);
    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount < BLUEPRINT_LIMITS.profileAmountMin ||
      parsedAmount > BLUEPRINT_LIMITS.profileAmountMax
    ) {
      setActionError('Amount must be a valid number between 0 and 10,00,00,000.');
      return;
    }
    const cleanedCode = newAgentCode.trim().toUpperCase();
    if (
      cleanedCode &&
      (cleanedCode.length < BLUEPRINT_LIMITS.codeMin ||
        cleanedCode.length > BLUEPRINT_LIMITS.codeMax ||
        !BLUEPRINT_LIMITS.codePattern.test(cleanedCode))
    ) {
      setActionError('Agent code must be 6–16 uppercase letters and numbers (or leave blank to auto-generate).');
      return;
    }
    if (newAgentPassword && (newAgentPassword.length < 6 || newAgentPassword.length > 128)) {
      setActionError('Login password must be 6 to 128 characters (or leave blank).');
      return;
    }
    setCreatingAgent(true);
    try {
      const hasPassword = Boolean(newAgentPassword);
      const { agent: createdAgent, directory: createdDirectory } = await createPartnerByAdmin({
        displayName: newAgentName,
        phone: newAgentPhone,
        city: newAgentCity,
        sponsorCode: newAgentSponsorCode,
        referralCode: cleanedCode || undefined,
        password: newAgentPassword || undefined,
        tier: newAgentTier,
        amount: parsedAmount,
      });
      setAllProfiles((prev) => [createdAgent, ...prev]);
      setAllDirectory((prev) => [createdDirectory, ...prev]);
      setAdminAmountDrafts((prev) => ({
        ...prev,
        [createdAgent.ownerId]: String(createdAgent.amount ?? 0),
      }));
      setNewAgentName('');
      setNewAgentPhone('');
      setNewAgentCity('Hyderabad');
      setNewAgentCode('');
      setNewAgentSponsorCode('');
      setNewAgentSponsorName(null);
      setNewAgentTier('Partner');
      setNewAgentAmount('');
      setNewAgentPassword('');
      setActionSuccess(
        hasPassword
          ? `Agent created: ${createdAgent.displayName} · Code: ${createdAgent.referralCode} (Password login enabled).`
          : `Agent created: ${createdAgent.displayName} · Code: ${createdAgent.referralCode}.`
      );
      await loadDashboardData(user.uid, isAdmin);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not create agent.');
    } finally {
      setCreatingAgent(false);
    }
  };

  const handleCodePasswordLogin = async (e: FormEvent) => {
    e.preventDefault();
    clearAuthError();
    setSigningInWithCode(true);
    try {
      await signInWithCodeAndPassword(loginCode, loginPassword);
      setLoginPassword('');
    } finally {
      setSigningInWithCode(false);
    }
  };

  const handleSaveOwnAmount = async (e: FormEvent) => {
    e.preventDefault();
    if (!agent) return;
    setActionError('');
    setActionSuccess('');
    const parsed = profileAmountInput.trim() === '' ? 0 : Number(profileAmountInput);
    if (!Number.isFinite(parsed) || parsed < BLUEPRINT_LIMITS.profileAmountMin || parsed > BLUEPRINT_LIMITS.profileAmountMax) {
      setActionError('Please enter a valid number between 0 and 10,00,00,000.');
      return;
    }
    setSavingProfileAmount(true);
    try {
      const saved = await updateAgentAmount(agent.ownerId, parsed);
      setAgent((prev) => (prev ? { ...prev, amount: saved } : prev));
      setProfileAmountInput(String(saved));
      setAllProfiles((prev) =>
        prev.map((p) => (p.ownerId === agent.ownerId ? { ...p, amount: saved } : p))
      );
      setAllDirectory((prev) =>
        prev.map((d) => (d.agentId === agent.ownerId ? { ...d, amount: saved } : d))
      );
      setAdminAmountDrafts((prev) => ({ ...prev, [agent.ownerId]: String(saved) }));
      setActionSuccess(`Partner profile amount updated to Rs. ${saved.toLocaleString('en-IN')}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update profile amount.');
    } finally {
      setSavingProfileAmount(false);
    }
  };

  const handleAdminSaveAmount = async (profile: AgentProfile) => {
    setActionError('');
    setActionSuccess('');
    const raw = (adminAmountDrafts[profile.ownerId] ?? '').trim();
    const parsed = raw === '' ? 0 : Number(raw);
    if (!Number.isFinite(parsed) || parsed < BLUEPRINT_LIMITS.profileAmountMin || parsed > BLUEPRINT_LIMITS.profileAmountMax) {
      setActionError(`Amount for ${profile.displayName} must be a number between 0 and 10,00,00,000.`);
      return;
    }
    setSavingAdminAmountId(profile.ownerId);
    try {
      const saved = await updateAgentAmount(profile.ownerId, parsed);
      setAllProfiles((prev) =>
        prev.map((p) => (p.ownerId === profile.ownerId ? { ...p, amount: saved } : p))
      );
      setAllDirectory((prev) =>
        prev.map((d) => (d.agentId === profile.ownerId ? { ...d, amount: saved } : d))
      );
      setLevel1Team((prev) =>
        prev.map((d) => (d.agentId === profile.ownerId ? { ...d, amount: saved } : d))
      );
      setLevel2Team((prev) =>
        prev.map((d) => (d.agentId === profile.ownerId ? { ...d, amount: saved } : d))
      );
      setLevel3Team((prev) =>
        prev.map((d) => (d.agentId === profile.ownerId ? { ...d, amount: saved } : d))
      );
      setAdminAmountDrafts((prev) => ({ ...prev, [profile.ownerId]: String(saved) }));
      if (agent?.ownerId === profile.ownerId) {
        setAgent((prev) => (prev ? { ...prev, amount: saved } : prev));
        setProfileAmountInput(String(saved));
      }
      setActionSuccess(`Updated amount for ${profile.displayName} to Rs. ${saved.toLocaleString('en-IN')}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not update partner amount.');
    } finally {
      setSavingAdminAmountId(null);
    }
  };

  const handleManualDeleteProfile = async (e: FormEvent) => {
    e.preventDefault();
    const rawTokens = manualDeleteUid
      .split(/[\s,;]+/)
      .map((t) => t.trim())
      .filter(Boolean);

    if (rawTokens.length === 0) {
      setActionError('Please enter one or more referral codes (e.g. VDHYD00002, VDHYD00003) or partner UIDs to delete.');
      return;
    }

    if (!confirmManualDelete) {
      setActionError('');
      setConfirmManualDelete(true);
      return;
    }

    setActionError('');
    setActionSuccess('');
    setDeletingManualId(true);
    try {
      const deletedUids = new Set<string>();
      const deletedLabels: string[] = [];
      const notFoundTokens: string[] = [];

      for (const token of rawTokens) {
        const upperToken = token.toUpperCase();
        const targetProf = allProfiles.find(
          (p) => p.ownerId === token || p.referralCode.toUpperCase() === upperToken
        );

        if (targetProf) {
          if (targetProf.ownerId === user?.uid) {
            throw new Error('You cannot delete your own root admin account.');
          }
          await deletePartnerAccount(targetProf.ownerId, targetProf.referralCode);
          deletedUids.add(targetProf.ownerId);
          deletedLabels.push(`${targetProf.displayName} (${targetProf.referralCode})`);
          continue;
        }

        const codeMatch = await lookupReferralCode(upperToken);
        if (codeMatch) {
          if (codeMatch.agentId === user?.uid) {
            throw new Error('You cannot delete your own root admin account.');
          }
          await deletePartnerAccount(codeMatch.agentId, codeMatch.code);
          deletedUids.add(codeMatch.agentId);
          deletedLabels.push(`${codeMatch.displayName} (${codeMatch.code})`);
          continue;
        }

        if (BLUEPRINT_LIMITS.codePattern.test(upperToken)) {
          await deleteReferralCodeOnly(upperToken);
          notFoundTokens.push(upperToken);
        } else {
          if (token === user?.uid) {
            throw new Error('You cannot delete your own root admin account.');
          }
          await deletePartnerAccount(token);
          deletedUids.add(token);
          deletedLabels.push(token);
        }
      }

      if (deletedUids.size > 0) {
        setAllProfiles((prev) => prev.filter((p) => !deletedUids.has(p.ownerId)));
        setAllDirectory((prev) => prev.filter((d) => !deletedUids.has(d.agentId)));
        setLevel1Team((prev) => prev.filter((d) => !deletedUids.has(d.agentId)));
        setLevel2Team((prev) => prev.filter((d) => !deletedUids.has(d.agentId)));
        setLevel3Team((prev) => prev.filter((d) => !deletedUids.has(d.agentId)));
      }

      setManualDeleteUid('');
      setConfirmManualDelete(false);
      if (deletedLabels.length > 0) {
        setActionSuccess(
          `Deleted partner account(s): ${deletedLabels.join(', ')}.${
            notFoundTokens.length > 0 ? ` Cleaned up code(s): ${notFoundTokens.join(', ')}.` : ''
          }`
        );
      } else if (notFoundTokens.length > 0) {
        setActionSuccess(`Deleted referral code(s): ${notFoundTokens.join(', ')}.`);
      }
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete partner account.');
    } finally {
      setDeletingManualId(false);
      setConfirmManualDelete(false);
    }
  };

  const handleRowDelete = async (profile: AgentProfile) => {
    if (profile.ownerId === user?.uid) {
      setActionError('You cannot delete your own root admin account.');
      return;
    }
    setActionError('');
    setActionSuccess('');
    setDeletingRowId(profile.ownerId);
    try {
      await deletePartnerAccount(profile.ownerId, profile.referralCode);
      setAllProfiles((prev) => prev.filter((p) => p.ownerId !== profile.ownerId));
      setAllDirectory((prev) => prev.filter((d) => d.agentId !== profile.ownerId));
      setLevel1Team((prev) => prev.filter((d) => d.agentId !== profile.ownerId));
      setLevel2Team((prev) => prev.filter((d) => d.agentId !== profile.ownerId));
      setLevel3Team((prev) => prev.filter((d) => d.agentId !== profile.ownerId));
      setConfirmDeleteRowId(null);
      setActionSuccess(`Partner account ${profile.displayName} (${profile.referralCode}) deleted successfully.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not delete partner account.');
    } finally {
      setDeletingRowId(null);
    }
  };

  const openEditModal = (profile: AgentProfile, mode: 'admin' | 'self') => {
    setEditError('');
    setEditName(profile.displayName);
    setEditPhone(profile.phone);
    setEditCity(profile.city);
    setEditReferralCode(profile.referralCode);
    setEditTier(profile.tier);
    setEditStatus(profile.status);
    setEditAmount(String(adminAmountDrafts[profile.ownerId] ?? profile.amount ?? 0));
    setEditingProfile({ profile, mode });
  };

  const closeEditModal = () => {
    if (savingEditProfile) return;
    setEditingProfile(null);
    setEditError('');
  };

  const handleSaveEditedProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingProfile) return;
    setEditError('');
    setActionError('');
    setActionSuccess('');

    const parsedAmount = editAmount.trim() === '' ? 0 : Number(editAmount);
    if (
      !Number.isFinite(parsedAmount) ||
      parsedAmount < BLUEPRINT_LIMITS.profileAmountMin ||
      parsedAmount > BLUEPRINT_LIMITS.profileAmountMax
    ) {
      setEditError('Amount must be a valid number between 0 and 10,00,00,000.');
      return;
    }

    const cleanedCode = editReferralCode.trim().toUpperCase();
    if (
      editingProfile.mode === 'admin' &&
      (cleanedCode.length < BLUEPRINT_LIMITS.codeMin ||
        cleanedCode.length > BLUEPRINT_LIMITS.codeMax ||
        !BLUEPRINT_LIMITS.codePattern.test(cleanedCode))
    ) {
      setEditError('Agent code must be 6–16 uppercase letters and numbers.');
      return;
    }

    setSavingEditProfile(true);
    try {
      const target = editingProfile.profile;
      const updated =
        editingProfile.mode === 'admin'
          ? await updateAgentProfileByAdmin({
              agentId: target.ownerId,
              referralCode: target.referralCode,
              newReferralCode: cleanedCode,
              displayName: editName,
              phone: editPhone,
              city: editCity,
              tier: editTier,
              status: editStatus,
              amount: parsedAmount,
            })
          : {
              ...(await updateOwnAgentProfile({
                agentId: target.ownerId,
                displayName: editName,
                phone: editPhone,
                city: editCity,
                amount: parsedAmount,
              })),
              referralCode: target.referralCode,
              tier: target.tier,
              status: target.status,
            };

      setAllProfiles((prev) =>
        prev.map((p) => (p.ownerId === target.ownerId ? { ...p, ...updated } : p))
      );
      setAllDirectory((prev) =>
        prev.map((d) =>
          d.agentId === target.ownerId
            ? {
                ...d,
                referralCode: updated.referralCode,
                displayName: updated.displayName,
                city: updated.city,
                tier: updated.tier,
                amount: updated.amount,
              }
            : d
        )
      );
      setLevel1Team((prev) =>
        prev.map((d) =>
          d.agentId === target.ownerId
            ? {
                ...d,
                referralCode: updated.referralCode,
                displayName: updated.displayName,
                city: updated.city,
                tier: updated.tier,
                amount: updated.amount,
              }
            : d
        )
      );
      setLevel2Team((prev) =>
        prev.map((d) =>
          d.agentId === target.ownerId
            ? {
                ...d,
                referralCode: updated.referralCode,
                displayName: updated.displayName,
                city: updated.city,
                tier: updated.tier,
                amount: updated.amount,
              }
            : d
        )
      );
      setLevel3Team((prev) =>
        prev.map((d) =>
          d.agentId === target.ownerId
            ? {
                ...d,
                referralCode: updated.referralCode,
                displayName: updated.displayName,
                city: updated.city,
                tier: updated.tier,
                amount: updated.amount,
              }
            : d
        )
      );
      setAdminAmountDrafts((prev) => ({
        ...prev,
        [target.ownerId]: String(updated.amount),
      }));
      if (agent?.ownerId === target.ownerId) {
        setAgent((prev) => (prev ? { ...prev, ...updated } : prev));
        setProfileAmountInput(String(updated.amount));
      }
      setEditingProfile(null);
      setActionSuccess(`Saved updates for ${updated.displayName}.`);
    } catch (err) {
      setEditError(err instanceof Error ? err.message : 'Could not save partner changes.');
    } finally {
      setSavingEditProfile(false);
    }
  };

  const handleLogBooking = async (e: FormEvent) => {
    e.preventDefault();
    if (!agent || !user) return;
    setActionError('');
    setActionSuccess('');
    setBookingSubmitting(true);
    try {
      await createReferralBooking({
        agent,
        tourId: selectedTour.id,
        tourTitle: selectedTour.title,
        customerLabel: bookingCustomerLabel,
        bookingRef: bookingRef || `HTC-${Math.floor(10000 + Math.random() * 89999)}`,
        seats: bookingSeats,
        amountInr: previewBookingAmount,
      });
      setBookingCustomerLabel('');
      setBookingRef('');
      setActionSuccess('Tour booking logged for commission verification.');
      await loadDashboardData(user.uid, isAdmin);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not log tour booking.');
    } finally {
      setBookingSubmitting(false);
    }
  };

  const handleCancelBooking = async (bookingId: string) => {
    if (!user) return;
    setActionError('');
    setActionSuccess('');
    try {
      await updateReferralBookingStatus(bookingId, 'cancelled');
      setActionSuccess('Booking cancelled.');
      await loadDashboardData(user.uid, isAdmin);
    } catch {
      setActionError('Unable to cancel this booking.');
    }
  };

  const handleRequestPayout = async (e: FormEvent) => {
    e.preventDefault();
    if (!agent || !user) return;
    setActionError('');
    setActionSuccess('');
    const numericAmount = Number(payoutAmount);
    if (!Number.isFinite(numericAmount) || numericAmount < 500) {
      setActionError('Minimum payout request is Rs. 500.');
      return;
    }
    if (numericAmount > earningsStats.availableBalance) {
      setActionError(
        `Requested amount exceeds your available verified balance (Rs. ${earningsStats.availableBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}).`
      );
      return;
    }
    setPayoutSubmitting(true);
    try {
      await createPayoutRequest({
        agent,
        amountInr: numericAmount,
        method: payoutMethod,
        destinationLabel: payoutDestination,
      });
      setPayoutAmount('');
      setPayoutDestination('');
      setActionSuccess('Payout request submitted for admin approval.');
      await loadDashboardData(user.uid, isAdmin);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not submit payout request.');
    } finally {
      setPayoutSubmitting(false);
    }
  };

  const handleAdminBookingAction = async (bookingId: string, status: 'verified' | 'cancelled') => {
    if (!user || !isAdmin) return;
    setActionError('');
    setActionSuccess('');
    try {
      await updateReferralBookingStatus(bookingId, status);
      setActionSuccess(`Booking marked as ${status}.`);
      await loadDashboardData(user.uid, isAdmin);
    } catch {
      setActionError('Unable to update booking status.');
    }
  };

  const handleAdminPayoutAction = async (payoutId: string, status: 'approved' | 'paid' | 'rejected') => {
    if (!user || !isAdmin) return;
    setActionError('');
    setActionSuccess('');
    try {
      await updatePayoutStatus(payoutId, status);
      setActionSuccess(`Payout request marked as ${status}.`);
      await loadDashboardData(user.uid, isAdmin);
    } catch {
      setActionError('Unable to update payout status.');
    }
  };

  const myPayouts = useMemo(
    () => (user ? payouts.filter((p) => p.agentId === user.uid) : []),
    [payouts, user]
  );

  // Loading auth state
  if (!authReady || (user && loadingProfile)) {
    return (
      <section className="py-20">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10 text-center">
          <p className="inline-block bg-white/95 border border-[#E2E5EB] rounded-[14px] px-5 py-3 text-[15px] font-semibold text-[#0E131F]">
            Loading partner portal...
          </p>
        </div>
      </section>
    );
  }

  // ---- STATE A: SIGNED OUT (Agent Login Screen) ----
  if (!user) {
    return (
      <section className="py-12 lg:py-20">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/95 border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] hover:text-[#92400E] mb-6 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Overview</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 bg-white/95 border border-white/80 rounded-[26px] p-7 sm:p-9 shadow-[0_12px_32px_-12px_rgba(0,21,90,0.3)]">
              <p className="text-[13px] font-bold text-[#B45309] mb-2">
                Vishwadarshini Partner Program
              </p>
              <h1 className="font-display text-[36px] lg:text-[46px] font-bold text-[#0E131F] tracking-tight leading-[1.08] text-balance mb-4">
                Agent Login &amp; Multi-Tier Referral Network
              </h1>
              <p className="text-[15px] leading-[1.65] text-[#475569] max-w-xl mb-7">
                Sign in with your Agent Referral Code and Password, or your verified Google account, to unlock your personal referral link, downline team tree, booking commission tracker, and payout dashboard.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                <div className="bg-[#FEF3C7] border border-[#D97706]/30 rounded-[18px] p-4">
                  <p className="font-mono text-[24px] font-semibold text-[#0E131F] tabular-nums">{COMMISSION_RATES.level1}%</p>
                  <p className="text-[13px] text-[#334155] mt-1">Level 1 · Direct tour bookings</p>
                </div>
                <div className="bg-[#FEF3C7] border border-[#D97706]/30 rounded-[18px] p-4">
                  <p className="font-mono text-[24px] font-semibold text-[#0E131F] tabular-nums">{COMMISSION_RATES.level2}%</p>
                  <p className="text-[13px] text-[#334155] mt-1">Level 2 · Team member sales</p>
                </div>
                <div className="bg-[#FEF3C7] border border-[#D97706]/30 rounded-[18px] p-4">
                  <p className="font-mono text-[24px] font-semibold text-[#0E131F] tabular-nums">{COMMISSION_RATES.level3}%</p>
                  <p className="text-[13px] text-[#334155] mt-1">Level 3, L4, ... · Extended network (no limit)</p>
                </div>
              </div>

              <p className="text-[12.5px] font-medium text-[#64748B] mt-5 max-w-xl">
                All commissions are earned strictly from verified, completed tour bookings—there are zero sign-up or recruitment fees.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-7 sm:p-9 shadow-xl">
                <div className="flex items-center gap-3.5 mb-5">
                  <img
                    src="/assets/aistudio/LOGO_02007772.png"
                    alt="Vishwa Darshini Travel Agency logo"
                    className="h-[76px] w-auto object-contain shrink-0"
                  />
                  <div>
                    <h2 className="font-display text-[26px] font-medium text-[#0E131F] leading-tight">
                      Agent Sign In
                    </h2>
                    <p className="text-[13px] text-[#64748B]">
                      Access your MLM partner dashboard
                    </p>
                  </div>
                </div>

                <p className="text-[14px] leading-[1.6] text-[#475569] mb-5">
                  Sign in with your Agent Referral Code and Password, or continue with Google for Admin and Google-enrolled accounts.
                </p>

                {authError && (
                  <p
                    role="alert"
                    className="mb-4 text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5"
                  >
                    {authError}
                  </p>
                )}

                <form onSubmit={(e) => void handleCodePasswordLogin(e)} className="space-y-3.5 mb-5">
                  <div>
                    <label htmlFor="login-referral-code" className="block text-[12.5px] font-semibold text-[#475569] mb-1">
                      Referral Code
                    </label>
                    <input
                      id="login-referral-code"
                      type="text"
                      required
                      autoComplete="username"
                      maxLength={BLUEPRINT_LIMITS.codeMax}
                      value={loginCode}
                      onChange={(e) => {
                        clearAuthError();
                        setLoginCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                      }}
                      placeholder="e.g. VDHYD00002"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                  <div>
                    <label htmlFor="login-password" className="block text-[12.5px] font-semibold text-[#475569] mb-1">
                      Password
                    </label>
                    <input
                      id="login-password"
                      type="password"
                      required
                      autoComplete="current-password"
                      minLength={6}
                      maxLength={128}
                      value={loginPassword}
                      onChange={(e) => {
                        clearAuthError();
                        setLoginPassword(e.target.value);
                      }}
                      placeholder="Enter your password"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={signingInWithCode}
                    className="w-full h-11 px-5 bg-[#0E131F] hover:bg-[#1E293B] disabled:opacity-60 text-white text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {signingInWithCode ? 'Signing in...' : 'Sign In with Referral Code'}
                  </button>
                </form>

                <div className="relative flex items-center justify-center mb-5">
                  <div className="w-full border-t border-[#E2E5EB]" />
                  <span className="px-3 bg-white text-[12px] font-medium uppercase tracking-wider text-[#64748B]">
                    or
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    void signInWithGoogle();
                  }}
                  className="w-full h-11 px-5 bg-[#FBB019] hover:bg-[#E59D0A] border border-[#D97706] text-[#0E131F] text-[14px] font-semibold rounded-lg transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Continue with Google</span>
                </button>

                <p className="text-[12px] text-[#64748B] text-center mt-4">
                  New agents can enroll with Google or receive a Referral Code &amp; Password from Admin.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ---- STATE B: SIGNED IN, NOT YET ENROLLED AS AGENT ----
  if (!agent) {
    return (
      <section className="py-12 lg:py-16">
        <div className="max-w-[720px] mx-auto px-6 lg:px-10">
          <div className="flex items-center justify-between gap-4 mb-6">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/95 border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] hover:text-[#92400E] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/95 border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] hover:text-[#92400E] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6 sm:p-9">
            <p className="text-[13px] font-medium text-[#64748B] mb-1.5">
              One-Time Agent Onboarding
            </p>
            <h1 className="font-display text-[32px] lg:text-[38px] font-medium text-[#0E131F] leading-tight mb-3">
              Complete your Partner Profile
            </h1>
            <p className="text-[14.5px] leading-[1.6] text-[#475569] mb-7">
              Activate your unique referral code to start earning multi-tier commissions on verified Vishwadarshini bookings.
            </p>

            <form onSubmit={handleRegisterAgent} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="agent-name" className="block text-[13px] font-semibold text-[#475569] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="agent-name"
                    type="text"
                    required
                    maxLength={80}
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Ravi Kumar"
                    className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label htmlFor="agent-phone" className="block text-[13px] font-semibold text-[#475569] mb-1.5">
                    Mobile Phone
                  </label>
                  <input
                    id="agent-phone"
                    type="tel"
                    required
                    maxLength={24}
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="agent-city" className="block text-[13px] font-semibold text-[#475569] mb-1.5">
                    City
                  </label>
                  <input
                    id="agent-city"
                    type="text"
                    required
                    maxLength={60}
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    placeholder="Hyderabad"
                    className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div>
                  <label htmlFor="agent-sponsor" className="block text-[13px] font-semibold text-[#475569] mb-1.5">
                    Sponsor Referral Code (Optional)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="agent-sponsor"
                      type="text"
                      maxLength={16}
                      value={regSponsorCode}
                      onChange={(e) => {
                        setRegSponsorCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                        setSponsorVerifiedName(null);
                      }}
                      placeholder="HTCXXXX1234"
                      className="flex-1 min-w-0 h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                    <button
                      type="button"
                      onClick={() => void handleVerifySponsor()}
                      className="h-11 px-3.5 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[13px] font-semibold text-[#0E131F] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Verify
                    </button>
                  </div>
                  {sponsorVerifiedName && (
                    <p className="text-[12px] text-emerald-700 mt-1.5 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Sponsor verified: {sponsorVerifiedName}</span>
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="agent-referral-code" className="block text-[13px] font-semibold text-[#475569] mb-1.5">
                  Agent Referral Code (Manual or Auto)
                </label>
                <input
                  id="agent-referral-code"
                  type="text"
                  maxLength={BLUEPRINT_LIMITS.codeMax}
                  value={regReferralCode}
                  onChange={(e) =>
                    setRegReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                  }
                  placeholder="e.g. VDHYD00002 (leave blank to auto-generate)"
                  className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                />
                <p className="mt-1.5 text-[12px] text-[#64748B]">
                  Enter a unique 6–16 character code (A–Z, 0–9) for this agent, or leave blank to auto-generate.
                </p>
              </div>

              <div>
                <label htmlFor="agent-amount" className="block text-[13px] font-semibold text-[#475569] mb-1.5">
                  Amount (Number)
                </label>
                <input
                  id="agent-amount"
                  type="number"
                  inputMode="decimal"
                  min={BLUEPRINT_LIMITS.profileAmountMin}
                  max={BLUEPRINT_LIMITS.profileAmountMax}
                  step="any"
                  value={regAmount}
                  onChange={(e) => setRegAmount(e.target.value)}
                  placeholder="0"
                  className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono tabular-nums text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                />
                <p className="mt-2 text-[12.5px] text-[#64748B] flex items-center justify-between gap-2 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg px-3 py-2">
                  <span>Root Partner Commission ({COMMISSION_RATES.level1}% of amount)</span>
                  <span className="font-mono font-semibold text-[#0E131F] tabular-nums">
                    Rs.{' '}
                    {calculateRootPartnerCommission(
                      regAmount.trim() === '' ? 0 : Number(regAmount)
                    ).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                  </span>
                </p>
              </div>

              {actionError && (
                <p
                  role="alert"
                  className="text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5"
                >
                  {actionError}
                </p>
              )}

              <button
                type="submit"
                disabled={regSubmitting}
                className="w-full h-11 px-6 bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 border border-[#D97706] text-[#0E131F] text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                {regSubmitting ? 'Activating Account...' : 'Activate Partner Account'}
              </button>
            </form>
          </div>
        </div>
      </section>
    );
  }

  // ---- STATE C: AUTHENTICATED AGENT MLM / REFERRAL DASHBOARD ----
  const portalTabs: { id: PortalTab; label: string }[] = [
    { id: 'network', label: 'Network Tree' },
    { id: 'bookings', label: 'Tour Bookings' },
    { id: 'payouts', label: 'Payouts' },
    {
      id: 'inbox',
      label: openSupportCount > 0 ? `Support Inbox (${openSupportCount})` : 'Support Inbox',
    },
    ...(isAdmin ? [{ id: 'admin' as PortalTab, label: 'Admin Review' }] : []),
  ];

  return (
    <section className="py-10 lg:py-12">
      <div className="max-w-[1360px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-[252px_minmax(0,1fr)] gap-7 lg:gap-9 items-start">
          {/* Focused Royal Night Concierge Sidebar Rail */}
          <aside className="lg:sticky lg:top-[116px] bg-white border border-[#E2E5EB] rounded-[18px] p-5 space-y-5">
            <div>
              <button
                type="button"
                onClick={onBackToHome}
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#64748B] hover:text-[#B45309] mb-4 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Overview</span>
              </button>
              <p className="text-[11.5px] font-mono uppercase tracking-[0.08em] text-[#B45309]">
                {agent.tier}
                {isAdmin ? ' · Admin' : ''}
              </p>
              <h2 className="font-display text-[25px] font-medium text-[#0E131F] leading-tight mt-1 truncate">
                {agent.displayName}
              </h2>
              <p className="text-[12px] font-mono text-[#64748B] mt-1 truncate">
                {agent.referralCode} · {agent.city}
              </p>
              {(agent.email || (user.email && !user.email.endsWith('@agent.vishwadarshini.in')) || agent.phone) && (
                <p
                  className="text-[11.5px] text-[#64748B] mt-0.5 truncate"
                  title={
                    agent.email ||
                    (user.email && !user.email.endsWith('@agent.vishwadarshini.in') ? user.email : agent.phone)
                  }
                >
                  {agent.email ||
                    (user.email && !user.email.endsWith('@agent.vishwadarshini.in') ? user.email : agent.phone)}
                </p>
              )}
            </div>

            <nav
              role="tablist"
              aria-label="Partner portal sections"
              className="flex flex-wrap lg:flex-col gap-1.5 border-y border-[#E2E5EB] py-3.5"
            >
              {portalTabs.map((tab) => {
                const active = portalTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setPortalTab(tab.id)}
                    className={`w-auto lg:w-full text-left px-3.5 py-2.5 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer ${
                      active
                        ? 'bg-[#FBB019] text-[#0E131F] font-semibold'
                        : 'text-[#475569] hover:text-[#0E131F] hover:bg-[#F4F5F7]'
                    }`}
                  >
                    {tab.id === 'admin' && <ShieldCheck className="w-3.5 h-3.5 shrink-0" />}
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="flex lg:flex-col gap-2">
              <button
                type="button"
                onClick={() => openEditModal(agent, 'self')}
                className="flex-1 lg:w-full h-9.5 px-3.5 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] text-[#0E131F] text-[12.5px] font-medium rounded-lg inline-flex items-center justify-center lg:justify-start gap-2 transition-colors cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>
              <button
                type="button"
                onClick={() => void loadDashboardData(user.uid, isAdmin)}
                disabled={loadingData}
                className="flex-1 lg:w-full h-9.5 px-3.5 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] text-[#0E131F] text-[12.5px] font-medium rounded-lg inline-flex items-center justify-center lg:justify-start gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="flex-1 lg:w-full h-9.5 px-3.5 bg-transparent hover:bg-[#F4F5F7] border border-[#E2E5EB] text-[#475569] hover:text-[#0E131F] text-[12.5px] font-medium rounded-lg inline-flex items-center justify-center lg:justify-start gap-2 transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>

          {/* Main Dashboard Workspace */}
          <div className="min-w-0">
            <div className="bg-white/95 border border-white/80 rounded-[22px] px-6 py-5 flex flex-col sm:flex-row sm:items-end justify-between gap-4 shadow-[0_8px_24px_-10px_rgba(0,21,90,0.28)]">
              <div>
                <p className="text-[12.5px] font-bold tracking-[0.06em] text-[#B45309] mb-1">
                  Partner Hub Console
                </p>
                <h1 className="font-display text-[32px] lg:text-[40px] font-bold text-[#0E131F] tracking-tight leading-[1.08]">
                  Welcome, {agent.displayName}
                </h1>
              </div>
              <div className="flex items-center gap-2 text-[12.5px] text-[#475569] font-mono font-medium">
                <span>Code:</span>
                <span className="text-[#92400E] font-bold">{agent.referralCode}</span>
              </div>
            </div>

        {/* Shareable Referral Strip */}
        <div className="mt-6 bg-white border border-[#E2E5EB] rounded-[18px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-[#64748B] mb-1">
              Your Unique Referral Code &amp; Invite Link
            </p>
            <p className="text-[14px] text-[#475569] truncate font-mono">
              {referralShareLink}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopy(agent.referralCode, 'code')}
              className="h-10 px-4 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[13px] font-mono font-semibold text-[#0E131F] inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedKey === 'code' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'code' ? 'Copied Code' : agent.referralCode}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy(referralShareLink, 'link')}
              className="h-10 px-4 bg-[#FBB019] hover:bg-[#E59D0A] border border-[#D97706] rounded-lg text-[13px] font-semibold text-[#0E131F] inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedKey === 'link' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'link' ? 'Link Copied' : 'Copy Invite Link'}</span>
            </button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-5">
            <p className="text-[12.5px] font-medium text-[#64748B] mb-1">Verified Commissions</p>
            <p className="font-mono text-[26px] font-semibold text-[#0E131F] tabular-nums">
              Rs. {earningsStats.verifiedTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
            <p className="text-[11.5px] text-[#64748B] tabular-nums mt-1">
              L1 Total (Rs.{' '}
              {networkCommission.totalLevel1Commission.toLocaleString('en-IN', {
                maximumFractionDigits: 2,
              })}
              ) + Bookings (Rs.{' '}
              {earningsStats.verifiedBookingsTotal.toLocaleString('en-IN', {
                maximumFractionDigits: 2,
              })}
              )
            </p>
          </div>
          <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-5">
            <p className="text-[12.5px] font-medium text-[#64748B] mb-1">Pending Verification</p>
            <p className="font-mono text-[26px] font-semibold text-[#0E131F] tabular-nums">
              Rs. {earningsStats.pendingTotal.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-5">
            <p className="text-[12.5px] font-medium text-[#64748B] mb-1">Available Balance</p>
            <p className="font-mono text-[26px] font-semibold text-[#0E131F] tabular-nums">
              Rs. {earningsStats.availableBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-5">
            <p className="text-[12.5px] font-medium text-[#64748B] mb-1">
              Network Team{' '}
              {networkCommission.maxDisplayLevel > 3
                ? `(L1–L${networkCommission.maxDisplayLevel})`
                : '(L2 / L3+)'}
            </p>
            <p className="font-mono text-[26px] font-semibold text-[#0E131F] tabular-nums">
              {totalTeamCount}{' '}
              <span className="text-[13px] font-normal text-[#64748B]">
                (L2: {networkCommission.level2MemberCount} · L3+: {networkCommission.extendedMemberCount})
              </span>
            </p>
          </div>
        </div>

        {/* Partner Profile Amount Strip */}
        <form
          onSubmit={(e) => void handleSaveOwnAmount(e)}
          className="mt-4 bg-white border border-[#E2E5EB] rounded-[24px] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="flex flex-wrap items-center gap-8 sm:gap-10">
            <div>
              <p className="text-[12.5px] font-medium text-[#64748B]">
                Partner Profile Amount
              </p>
              <p className="font-mono text-[22px] font-semibold text-[#0E131F] tabular-nums mt-0.5">
                Rs. {(agent.amount ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="pl-0 sm:pl-8 sm:border-l sm:border-[#E2E5EB]">
              <p className="text-[12.5px] font-medium text-[#B45309]">
                Level 1 Total Commission ({COMMISSION_RATES.level1}% + {COMMISSION_RATES.level2}% + {COMMISSION_RATES.level3}% per L3+ level)
              </p>
              <p className="font-mono text-[22px] font-semibold text-[#0E131F] tabular-nums mt-0.5">
                Rs.{' '}
                {networkCommission.totalLevel1Commission.toLocaleString('en-IN', {
                  maximumFractionDigits: 2,
                })}
              </p>
              <p className="text-[12px] text-[#64748B] tabular-nums mt-1">
                {COMMISSION_RATES.level1}% Direct (Rs.{' '}
                {networkCommission.directCommission.toLocaleString('en-IN', {
                  maximumFractionDigits: 2,
                })}
                ) + {COMMISSION_RATES.level2}% L2 Team (Rs.{' '}
                {networkCommission.level2Commission.toLocaleString('en-IN', {
                  maximumFractionDigits: 2,
                })}
                ) + {COMMISSION_RATES.level3}% L3+ Network (Rs.{' '}
                {networkCommission.level3Commission.toLocaleString('en-IN', {
                  maximumFractionDigits: 2,
                })}
                )
                {networkCommission.maxDisplayLevel > 3
                  ? ` · Max L${networkCommission.maxDisplayLevel}`
                  : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <input
              id="profile-amount-edit"
              type="number"
              inputMode="decimal"
              min={BLUEPRINT_LIMITS.profileAmountMin}
              max={BLUEPRINT_LIMITS.profileAmountMax}
              step="any"
              aria-label="Partner profile amount"
              value={profileAmountInput}
              onChange={(e) => setProfileAmountInput(e.target.value)}
              className="w-40 sm:w-48 h-10 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono tabular-nums text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
            />
            <button
              type="submit"
              disabled={savingProfileAmount}
              className="h-10 px-4 bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 border border-[#D97706] rounded-lg text-[13px] font-semibold text-[#0E131F] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {savingProfileAmount ? 'Saving...' : 'Save Amount'}
            </button>
          </div>
        </form>

        {/* Feedback Banners */}
        {actionError && (
          <p
            role="alert"
            className="mt-5 text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-4 py-2.5"
          >
            {actionError}
          </p>
        )}
        {actionSuccess && (
          <p
            role="status"
            className="mt-5 text-[13px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-4 py-2.5"
          >
            {actionSuccess}
          </p>
        )}

        <div className="mt-7">

        {/* ---- TAB: NETWORK TREE ---- */}
        {portalTab === 'network' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#F4F5F7] border border-[#D97706]/35 rounded-[18px] p-5">
                <p className="text-[12px] font-semibold text-[#B45309] uppercase tracking-wide mb-1">
                  Level 1 · Direct Sales
                </p>
                <p className="font-mono text-[22px] font-semibold text-[#0E131F] tabular-nums mb-1">
                  Rs.{' '}
                  {networkCommission.totalLevel1Commission.toLocaleString('en-IN', {
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-[12.5px] text-[#475569] tabular-nums space-y-0.5">
                  <span className="block">
                    {COMMISSION_RATES.level1}% direct tour bookings: Rs.{' '}
                    {networkCommission.directCommission.toLocaleString('en-IN', {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span className="block">
                    + {COMMISSION_RATES.level2}% Level 2 team sales: Rs.{' '}
                    {networkCommission.level2Commission.toLocaleString('en-IN', {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                  <span className="block">
                    + {COMMISSION_RATES.level3}% L3, L4, ... extended network: Rs.{' '}
                    {networkCommission.level3Commission.toLocaleString('en-IN', {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </p>
              </div>
              <div className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-5">
                <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wide mb-1">
                  Level 2 · Team Member Sales
                </p>
                <p className="font-mono text-[22px] font-semibold text-[#0E131F] tabular-nums mb-1">
                  {COMMISSION_RATES.level2}% · Rs.{' '}
                  {networkCommission.level2Commission.toLocaleString('en-IN', {
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-[13px] text-[#475569]">
                  From {networkCommission.level2MemberCount}{' '}
                  {networkCommission.level2MemberCount === 1 ? 'direct team member' : 'direct team members'} (Rs.{' '}
                  {networkCommission.level2AmountSum.toLocaleString('en-IN', {
                    maximumFractionDigits: 2,
                  })}
                  ).
                </p>
              </div>
              <div className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-5">
                <p className="text-[12px] font-semibold text-[#64748B] uppercase tracking-wide mb-1">
                  Level 3+ · Extended Network Sales
                </p>
                <p className="font-mono text-[22px] font-semibold text-[#0E131F] tabular-nums mb-1">
                  {COMMISSION_RATES.level3}% each · Rs.{' '}
                  {networkCommission.level3Commission.toLocaleString('en-IN', {
                    maximumFractionDigits: 2,
                  })}
                </p>
                <p className="text-[13px] text-[#475569]">
                  From {networkCommission.extendedMemberCount}{' '}
                  {networkCommission.extendedMemberCount === 1 ? 'extended member' : 'extended members'}{' '}
                  {networkCommission.extendedLevels.length > 0
                    ? `across L3–L${networkCommission.maxDisplayLevel} `
                    : '(L3, L4, ... unlimited) '}
                  (Rs.{' '}
                  {networkCommission.level3AmountSum.toLocaleString('en-IN', {
                    maximumFractionDigits: 2,
                  })}
                  ).
                </p>
                {networkCommission.extendedLevels.length > 0 && (
                  <div className="mt-2.5 pt-2.5 border-t border-[#E2E5EB] space-y-1 max-h-40 overflow-y-auto pr-1">
                    {networkCommission.extendedLevels.map((lvl) => (
                      <div
                        key={lvl.displayLevel}
                        className="flex items-center justify-between gap-2 text-[12px] text-[#475569] tabular-nums"
                      >
                        <span>
                          L{lvl.displayLevel} ({lvl.rate}%) · {lvl.memberCount}{' '}
                          {lvl.memberCount === 1 ? 'member' : 'members'}
                        </span>
                        <span className="font-mono text-[#0E131F]">
                          Rs.{' '}
                          {lvl.commission.toLocaleString('en-IN', {
                            maximumFractionDigits: 2,
                          })}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <NetworkHierarchyTree
              rootAgent={agent}
              level1Team={level1Team}
              level2Team={level2Team}
              level3Team={level3Team}
              allDirectory={allDirectory}
              isAdmin={isAdmin}
              rootTotalCommission={networkCommission.totalLevel1Commission}
            />
          </div>
        )}

        {/* ---- TAB: TOUR BOOKINGS & COMMISSION LEDGER ---- */}
        {portalTab === 'bookings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <h2 className="font-display text-[24px] font-medium text-[#0E131F] mb-1.5">
                Log a Referred Booking
              </h2>
              <p className="text-[13.5px] text-[#475569] mb-5">
                Record a customer&apos;s tour reservation to queue your multi-tier commission for admin verification.
              </p>

              <form onSubmit={handleLogBooking} className="space-y-4">
                <div>
                  <label htmlFor="mlm-tour" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                    Tour Package
                  </label>
                  <select
                    id="mlm-tour"
                    value={bookingTourId}
                    onChange={(e) => setBookingTourId(e.target.value)}
                    className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[13.5px] text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                  >
                    {TOURS.map((t) => (
                      <option key={t.id} value={t.id} className="bg-[#F4F5F7] text-[#0E131F]">
                        {t.title} (Rs. {t.pricePerPerson.toLocaleString('en-IN')}/seat)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="mlm-seats" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Seats
                    </label>
                    <input
                      id="mlm-seats"
                      type="number"
                      min={1}
                      max={20}
                      value={bookingSeats}
                      onChange={(e) => setBookingSeats(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                      className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] tabular-nums focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                  <div>
                    <label htmlFor="mlm-ref" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Booking Ref
                    </label>
                    <input
                      id="mlm-ref"
                      type="text"
                      maxLength={32}
                      value={bookingRef}
                      onChange={(e) => setBookingRef(e.target.value.toUpperCase().replace(/[^A-Z0-9\-]/g, ''))}
                      placeholder="MT-4821"
                      className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mlm-customer" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                    Traveler Name / Group Label
                  </label>
                  <input
                    id="mlm-customer"
                    type="text"
                    required
                    maxLength={80}
                    value={bookingCustomerLabel}
                    onChange={(e) => setBookingCustomerLabel(e.target.value)}
                    placeholder="Srinivas Family (no phone/email)"
                    className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-4 space-y-1.5 text-[13px] tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Booking Value</span>
                    <span className="font-mono font-semibold text-[#0E131F]">
                      Rs. {previewBookingAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#64748B]">Your L1 Commission ({COMMISSION_RATES.level1}%)</span>
                    <span className="font-mono font-semibold text-[#0E131F]">
                      Rs. {previewL1.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {previewL2 > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Upline L2 Commission ({COMMISSION_RATES.level2}%)</span>
                      <span className="font-mono text-[#475569]">
                        Rs. {previewL2.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {previewL3 > 0 && (
                    <div className="flex justify-between">
                      <span className="text-[#64748B]">Upline L3 Commission ({COMMISSION_RATES.level3}%)</span>
                      <span className="font-mono text-[#475569]">
                        Rs. {previewL3.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="w-full h-11 px-5 bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 border border-[#D97706] text-[#0E131F] text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {bookingSubmitting ? 'Saving Booking...' : 'Submit Booking for Commission'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#E2E5EB]">
                <h2 className="font-display text-[24px] font-medium text-[#0E131F]">
                  Commission Ledger
                </h2>
                <span className="text-[13px] font-mono text-[#64748B] tabular-nums">
                  {bookings.length} {bookings.length === 1 ? 'record' : 'records'}
                </span>
              </div>

              {bookings.length === 0 ? (
                <p className="text-[14px] text-[#475569] py-6">
                  No referred tour bookings logged yet. Submit your first tour booking using the form.
                </p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => {
                    const isL1 = b.level1AgentId === user.uid;
                    const isL2 = b.level2AgentId === user.uid;
                    const tierLabel = isL1
                      ? `L1 (${COMMISSION_RATES.level1}%)`
                      : isL2
                        ? `L2 (${COMMISSION_RATES.level2}%)`
                        : `L3 (${COMMISSION_RATES.level3}%)`;
                    const earned = isL1
                      ? b.level1CommissionInr
                      : isL2
                        ? b.level2CommissionInr
                        : b.level3CommissionInr;

                    return (
                      <div
                        key={b.bookingId}
                        className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[12px] font-mono text-[#64748B] tabular-nums">
                            {b.bookingRef} · {tierLabel} · {formatReadableDate(b.createdAt)}
                          </p>
                          <h3 className="text-[15px] font-semibold text-[#0E131F] truncate">
                            {b.tourTitle}
                          </h3>
                          <p className="text-[13px] text-[#475569] tabular-nums">
                            {b.customerLabel} · {b.seats} {b.seats === 1 ? 'seat' : 'seats'} · Rs.{' '}
                            {b.amountInr.toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <p className="font-mono text-[16px] font-semibold text-[#0E131F] tabular-nums">
                            +Rs. {earned.toLocaleString('en-IN')}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                              {b.status}
                            </span>
                            {isL1 && b.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => void handleCancelBooking(b.bookingId)}
                                className="text-[12px] text-rose-700 hover:text-[#B45309] underline cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---- TAB: PAYOUTS ---- */}
        {portalTab === 'payouts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <div className="flex items-center gap-2 mb-1.5">
                <Wallet className="w-5 h-5 text-[#64748B]" />
                <h2 className="font-display text-[24px] font-medium text-[#0E131F]">
                  Request Payout
                </h2>
              </div>
              <p className="text-[13.5px] text-[#475569] mb-5 tabular-nums">
                Available verified balance:{' '}
                <strong className="text-[#0E131F] font-mono">
                  Rs. {earningsStats.availableBalance.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                </strong>
              </p>

              <form onSubmit={handleRequestPayout} className="space-y-4">
                <div>
                  <label htmlFor="pay-amount" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                    Amount (Rs.)
                  </label>
                  <input
                    id="pay-amount"
                    type="number"
                    min={500}
                    step={100}
                    required
                    value={payoutAmount}
                    onChange={(e) => setPayoutAmount(e.target.value)}
                    placeholder="500"
                    className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] tabular-nums focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <div>
                  <label htmlFor="pay-method" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                    Transfer Method
                  </label>
                  <select
                    id="pay-method"
                    value={payoutMethod}
                    onChange={(e) => setPayoutMethod(e.target.value as PayoutMethod)}
                    className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                  >
                    <option value="upi" className="bg-[#F4F5F7] text-[#0E131F]">UPI</option>
                    <option value="bank_transfer" className="bg-[#F4F5F7] text-[#0E131F]">Bank Transfer (IMPS / NEFT)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pay-dest" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                    {payoutMethod === 'upi' ? 'UPI ID' : 'Bank Account Last 4 & IFSC'}
                  </label>
                  <input
                    id="pay-dest"
                    type="text"
                    required
                    maxLength={80}
                    value={payoutDestination}
                    onChange={(e) => setPayoutDestination(e.target.value)}
                    placeholder={payoutMethod === 'upi' ? 'name@upi' : 'Acct 4321 · HDFC0001234'}
                    className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={payoutSubmitting}
                  className="w-full h-11 px-5 bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 border border-[#D97706] text-[#0E131F] text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {payoutSubmitting ? 'Submitting...' : 'Submit Payout Request'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#E2E5EB]">
                <h2 className="font-display text-[24px] font-medium text-[#0E131F]">
                  Payout History
                </h2>
                <span className="text-[13px] font-mono text-[#64748B] tabular-nums">
                  {myPayouts.length} {myPayouts.length === 1 ? 'request' : 'requests'}
                </span>
              </div>

              {myPayouts.length === 0 ? (
                <p className="text-[14px] text-[#475569] py-6">
                  No payout requests yet. Once your tour bookings are verified, you can request withdrawals here.
                </p>
              ) : (
                <div className="space-y-3">
                  {myPayouts.map((p) => (
                    <div
                      key={p.payoutId}
                      className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-[12px] font-mono text-[#64748B]">
                          {p.method === 'upi' ? 'UPI' : 'Bank Transfer'} · {formatReadableDate(p.createdAt)}
                        </p>
                        <p className="text-[14px] font-medium text-[#0E131F] mt-0.5">
                          {p.destinationLabel}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-[16px] font-semibold text-[#0E131F] tabular-nums">
                          Rs. {p.amountInr.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                          {p.status}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---- TAB: ADMIN REVIEW (Strictly Admin Only) ---- */}
        {portalTab === 'admin' && isAdmin && (
          <div className="space-y-6">
            <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-[#E2E5EB]">
                <div>
                  <h2 className="font-display text-[24px] font-medium text-[#0E131F]">
                    Create New Agent
                  </h2>
                  <p className="text-[13px] text-[#64748B]">
                    Add a partner directly with a custom or auto-generated code—no email address required.
                  </p>
                </div>
              </div>

              <form onSubmit={(e) => void handleAdminCreateAgent(e)} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="admin-create-name" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="admin-create-name"
                      type="text"
                      required
                      minLength={BLUEPRINT_LIMITS.displayNameMin}
                      maxLength={BLUEPRINT_LIMITS.displayNameMax}
                      value={newAgentName}
                      onChange={(e) => setNewAgentName(e.target.value)}
                      placeholder="Ravi Kumar"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-create-phone" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Mobile Phone
                    </label>
                    <input
                      id="admin-create-phone"
                      type="tel"
                      required
                      minLength={BLUEPRINT_LIMITS.phoneMin}
                      maxLength={BLUEPRINT_LIMITS.phoneMax}
                      value={newAgentPhone}
                      onChange={(e) => setNewAgentPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-create-city" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      City
                    </label>
                    <input
                      id="admin-create-city"
                      type="text"
                      required
                      minLength={BLUEPRINT_LIMITS.cityMin}
                      maxLength={BLUEPRINT_LIMITS.cityMax}
                      value={newAgentCity}
                      onChange={(e) => setNewAgentCity(e.target.value)}
                      placeholder="Hyderabad"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="admin-create-code" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Agent Referral Code
                    </label>
                    <input
                      id="admin-create-code"
                      type="text"
                      maxLength={BLUEPRINT_LIMITS.codeMax}
                      value={newAgentCode}
                      onChange={(e) =>
                        setNewAgentCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                      }
                      placeholder="e.g. VDHYD00002"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                  <div>
                    <label htmlFor="admin-create-sponsor" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Sponsor Code (Optional)
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="admin-create-sponsor"
                        type="text"
                        maxLength={BLUEPRINT_LIMITS.codeMax}
                        value={newAgentSponsorCode}
                        onChange={(e) => {
                          setNewAgentSponsorCode(
                            e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')
                          );
                          setNewAgentSponsorName(null);
                        }}
                        placeholder="VDHYD00001"
                        className="flex-1 min-w-0 h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                      />
                      <button
                        type="button"
                        onClick={() => void handleVerifyNewAgentSponsor()}
                        className="h-11 px-3 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[12.5px] font-semibold text-[#0E131F] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Verify
                      </button>
                    </div>
                    {newAgentSponsorName && (
                      <p className="text-[11.5px] text-emerald-700 mt-1 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{newAgentSponsorName}</span>
                      </p>
                    )}
                  </div>
                  <div>
                    <label htmlFor="admin-create-password" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Login Password (Optional, 6+ chars)
                    </label>
                    <input
                      id="admin-create-password"
                      type="password"
                      autoComplete="new-password"
                      minLength={6}
                      maxLength={128}
                      value={newAgentPassword}
                      onChange={(e) => setNewAgentPassword(e.target.value)}
                      placeholder="Min 6 chars for agent login"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                    <p className="text-[11.5px] text-[#64748B] mt-1">
                      Set a password so this agent can sign in using their Referral Code &amp; Password.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="admin-create-tier" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Partner Tier
                    </label>
                    <select
                      id="admin-create-tier"
                      value={newAgentTier}
                      onChange={(e) => setNewAgentTier(e.target.value as AgentTier)}
                      className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                    >
                      <option value="Partner" className="bg-[#F4F5F7] text-[#0E131F]">Partner</option>
                      <option value="Senior Partner" className="bg-[#F4F5F7] text-[#0E131F]">Senior Partner</option>
                      <option value="Regional Lead" className="bg-[#F4F5F7] text-[#0E131F]">Regional Lead</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="admin-create-amount" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Amount (Number)
                    </label>
                    <input
                      id="admin-create-amount"
                      type="number"
                      inputMode="decimal"
                      min={BLUEPRINT_LIMITS.profileAmountMin}
                      max={BLUEPRINT_LIMITS.profileAmountMax}
                      step="any"
                      value={newAgentAmount}
                      onChange={(e) => setNewAgentAmount(e.target.value)}
                      placeholder="0"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono tabular-nums text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={creatingAgent}
                    className="h-10 px-5 bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 border border-[#D97706] rounded-lg text-[13px] font-semibold text-[#0E131F] cursor-pointer"
                  >
                    {creatingAgent ? 'Creating Agent...' : 'Create Agent'}
                  </button>
                </div>
              </form>
            </div>

            <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4 pb-3 border-b border-[#E2E5EB]">
                <h2 className="font-display text-[24px] font-medium text-[#0E131F]">
                  Partner Profiles
                </h2>
                <div className="flex flex-wrap items-center gap-3">
                  <form onSubmit={handleManualDeleteProfile} className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={manualDeleteUid}
                      onChange={(e) => {
                        setManualDeleteUid(e.target.value);
                        setConfirmManualDelete(false);
                      }}
                      placeholder="Codes/IDs (e.g. VDHYD00002, VDHYD00003)"
                      aria-label="Enter partner referral codes or IDs to delete"
                      className="h-9 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[13px] font-mono text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706] w-56 sm:w-72"
                    />
                    <button
                      type="submit"
                      disabled={deletingManualId || !manualDeleteUid.trim()}
                      className="h-9 px-3.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-[12.5px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {deletingManualId
                        ? 'Deleting...'
                        : confirmManualDelete
                          ? 'Confirm Delete'
                          : 'Delete'}
                    </button>
                    {confirmManualDelete && !deletingManualId && (
                      <button
                        type="button"
                        onClick={() => setConfirmManualDelete(false)}
                        className="h-9 px-3 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] text-[#0E131F] text-[12.5px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Cancel
                      </button>
                    )}
                  </form>
                  <span className="text-[13px] font-mono text-[#64748B] tabular-nums shrink-0">
                    {allProfiles.length} profiles
                  </span>
                </div>
              </div>

              {allProfiles.length === 0 ? (
                <p className="text-[14px] text-[#475569]">No partner profiles found yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[#E2E5EB] text-[12px] font-semibold uppercase tracking-wide text-[#64748B]">
                        <th className="py-2.5 pr-4">Partner</th>
                        <th className="py-2.5 px-4">City</th>
                        <th className="py-2.5 px-4">Referral Code</th>
                        <th className="py-2.5 px-4">Tier</th>
                        <th className="py-2.5 px-4">Status</th>
                        <th className="py-2.5 px-4 text-right">Amount</th>
                        <th className="py-2.5 px-4 text-right">Level 1 Total (5%+2%+1% L3+)</th>
                        <th className="py-2.5 pl-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E2E5EB] text-[13.5px]">
                      {allProfiles.map((p) => {
                        const draftVal = adminAmountDrafts[p.ownerId] ?? String(p.amount ?? 0);
                        const numericVal = draftVal.trim() === '' ? 0 : Number(draftVal);
                        const pBreakdown = calculatePartnerNetworkCommissionFromTree({
                          rootUid: p.ownerId,
                          ownAmount: numericVal,
                          directoryEntries: allDirectory,
                          amountOverrideByUid: adminAmountOverrideByUid,
                        });
                        return (
                        <tr key={p.ownerId}>
                          <td className="py-3 pr-4">
                            <p className="font-semibold text-[#0E131F]">{p.displayName}</p>
                            {p.email && <p className="text-[12px] text-[#64748B]">{p.email}</p>}
                          </td>
                          <td className="py-3 px-4 text-[#475569]">{p.city}</td>
                          <td className="py-3 px-4 font-mono text-[#0E131F]">{p.referralCode}</td>
                          <td className="py-3 px-4 text-[#475569]">{p.tier}</td>
                          <td className="py-3 px-4">
                            <span
                              className={`text-[12px] font-semibold uppercase tracking-wide ${
                                p.status === 'suspended' ? 'text-rose-700' : 'text-emerald-700'
                              }`}
                            >
                              {p.status}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center justify-end gap-2">
                              <input
                                type="number"
                                inputMode="decimal"
                                min={BLUEPRINT_LIMITS.profileAmountMin}
                                max={BLUEPRINT_LIMITS.profileAmountMax}
                                step="any"
                                aria-label={`Amount for ${p.displayName}`}
                                value={draftVal}
                                onChange={(e) =>
                                  setAdminAmountDrafts((prev) => ({
                                    ...prev,
                                    [p.ownerId]: e.target.value,
                                  }))
                                }
                                className="w-32 h-9 px-2.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[13px] font-mono tabular-nums text-[#0E131F] text-right focus:outline-none focus:border-[#D97706]"
                              />
                              <button
                                type="button"
                                disabled={savingAdminAmountId === p.ownerId}
                                onClick={() => void handleAdminSaveAmount(p)}
                                className="h-9 px-3 bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 border border-[#D97706] rounded-lg text-[12px] font-semibold text-[#0E131F] whitespace-nowrap cursor-pointer"
                              >
                                {savingAdminAmountId === p.ownerId ? 'Saving...' : 'Save'}
                              </button>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <p className="font-mono font-semibold text-[#B45309] tabular-nums">
                              Rs.{' '}
                              {pBreakdown.totalLevel1Commission.toLocaleString('en-IN', {
                                maximumFractionDigits: 2,
                              })}
                            </p>
                            <p className="text-[11px] text-[#64748B] tabular-nums">
                              {pBreakdown.directCommission.toLocaleString('en-IN', { maximumFractionDigits: 2 })} +{' '}
                              {pBreakdown.level2Commission.toLocaleString('en-IN', { maximumFractionDigits: 2 })} +{' '}
                              {pBreakdown.level3Commission.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                              {pBreakdown.maxDisplayLevel > 3 ? ` (L3–L${pBreakdown.maxDisplayLevel})` : ''}
                            </p>
                          </td>
                          <td className="py-3 pl-4 text-right whitespace-nowrap space-x-2">
                            <button
                              type="button"
                              onClick={() => openEditModal(p, 'admin')}
                              className="h-9 px-3 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[12px] font-semibold text-[#0E131F] inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>Edit</span>
                            </button>
                            {p.ownerId !== user?.uid && (
                              confirmDeleteRowId === p.ownerId ? (
                                <span className="inline-flex items-center gap-1.5">
                                  <button
                                    type="button"
                                    disabled={deletingRowId === p.ownerId}
                                    onClick={() => void handleRowDelete(p)}
                                    className="h-9 px-3 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 rounded-lg text-[12px] font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
                                  >
                                    <span>{deletingRowId === p.ownerId ? 'Deleting...' : 'Confirm'}</span>
                                  </button>
                                  <button
                                    type="button"
                                    disabled={deletingRowId === p.ownerId}
                                    onClick={() => setConfirmDeleteRowId(null)}
                                    className="h-9 px-2.5 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[12px] font-semibold text-[#0E131F] cursor-pointer"
                                  >
                                    Cancel
                                  </button>
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteRowId(p.ownerId)}
                                  className="h-9 px-3 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg text-[12px] font-semibold text-rose-700 inline-flex items-center gap-1.5 cursor-pointer"
                                >
                                  <span>Delete</span>
                                </button>
                              )
                            )}
                          </td>
                        </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-[#E2E5EB]">
                <h2 className="font-display text-[24px] font-medium text-[#0E131F]">
                  Admin Booking Verification Queue
                </h2>
                <span className="text-[13px] font-mono text-[#64748B] tabular-nums">
                  {allDirectory.length} total agents · {bookings.length} bookings
                </span>
              </div>

              {bookings.length === 0 ? (
                <p className="text-[14px] text-[#475569]">No referral bookings recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div
                      key={b.bookingId}
                      className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-[12px] font-mono text-[#64748B] tabular-nums">
                          {b.bookingRef} · Agent: {b.agentName} · Status: {b.status.toUpperCase()}
                        </p>
                        <p className="text-[15px] font-semibold text-[#0E131F]">
                          {b.tourTitle} ({b.seats} seats · Rs. {b.amountInr.toLocaleString('en-IN')})
                        </p>
                        <p className="text-[12.5px] text-[#475569] tabular-nums">
                          L1: Rs. {b.level1CommissionInr.toLocaleString('en-IN')} · L2: Rs.{' '}
                          {b.level2CommissionInr.toLocaleString('en-IN')} · L3: Rs.{' '}
                          {b.level3CommissionInr.toLocaleString('en-IN')}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {b.status !== 'verified' && (
                          <button
                            type="button"
                            onClick={() => void handleAdminBookingAction(b.bookingId, 'verified')}
                            className="h-9 px-3.5 bg-[#FBB019] hover:bg-[#E59D0A] border border-[#D97706] rounded-lg text-[12.5px] font-semibold text-[#0E131F] cursor-pointer"
                          >
                            Verify
                          </button>
                        )}
                        {b.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => void handleAdminBookingAction(b.bookingId, 'cancelled')}
                            className="h-9 px-3.5 bg-transparent hover:bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[12.5px] font-semibold text-[#475569] cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6">
              <h2 className="font-display text-[24px] font-medium text-[#0E131F] mb-4 pb-3 border-b border-[#E2E5EB]">
                Admin Payout Approvals
              </h2>

              {payouts.length === 0 ? (
                <p className="text-[14px] text-[#475569]">No payout requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {payouts.map((p) => (
                    <div
                      key={p.payoutId}
                      className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-[12px] font-mono text-[#64748B]">
                          {p.agentName} · {p.method === 'upi' ? 'UPI' : 'Bank'} · {p.status.toUpperCase()}
                        </p>
                        <p className="text-[15px] font-semibold text-[#0E131F] tabular-nums">
                          Rs. {p.amountInr.toLocaleString('en-IN')} → {p.destinationLabel}
                        </p>
                      </div>

                      {p.status !== 'paid' && p.status !== 'rejected' && (
                        <div className="flex items-center gap-2 shrink-0">
                          {p.status === 'requested' && (
                            <button
                              type="button"
                              onClick={() => void handleAdminPayoutAction(p.payoutId, 'approved')}
                              className="h-9 px-3.5 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[12.5px] font-semibold text-[#0E131F] cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleAdminPayoutAction(p.payoutId, 'paid')}
                            className="h-9 px-3.5 bg-[#FBB019] hover:bg-[#E59D0A] border border-[#D97706] rounded-lg text-[12.5px] font-semibold text-[#0E131F] cursor-pointer"
                          >
                            Mark Paid
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleAdminPayoutAction(p.payoutId, 'rejected')}
                            className="h-9 px-3.5 bg-transparent hover:bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[12.5px] font-semibold text-[#475569] cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ---- TAB: SUPPORT INBOX ---- */}
        {portalTab === 'inbox' && (
          <SupportInboxPanel
            agentUid={agent.ownerId}
            agentName={agent.displayName}
            isAdmin={isAdmin}
            onOpenCountChange={setOpenSupportCount}
          />
        )}
            </div>
          </div>
        </div>
      </div>

      {/* Edit Partner Profile Modal */}
      {editingProfile && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-partner-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 py-6"
          onClick={closeEditModal}
        >
          <div
            className="w-full max-w-lg bg-white border border-[#E2E5EB] rounded-[24px] p-6 sm:p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E2E5EB]">
              <div>
                <h2 id="edit-partner-title" className="font-display text-[24px] font-medium text-[#0E131F] leading-tight">
                  {editingProfile.mode === 'admin' ? 'Edit Partner Profile' : 'Edit My Profile'}
                </h2>
                <p className="text-[12.5px] font-mono text-[#64748B] mt-1">
                  {editingProfile.profile.email ? `${editingProfile.profile.email} · ` : ''}
                  {editingProfile.profile.referralCode}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close edit dialog"
                onClick={closeEditModal}
                className="w-9 h-9 rounded-lg bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] text-[#0E131F] inline-flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={(e) => void handleSaveEditedProfile(e)} className="mt-5 space-y-4">
              <div>
                <label htmlFor="edit-partner-name" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                  Full Name
                </label>
                <input
                  id="edit-partner-name"
                  type="text"
                  required
                  minLength={BLUEPRINT_LIMITS.displayNameMin}
                  maxLength={BLUEPRINT_LIMITS.displayNameMax}
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="edit-partner-phone" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="edit-partner-phone"
                    type="tel"
                    required
                    minLength={BLUEPRINT_LIMITS.phoneMin}
                    maxLength={BLUEPRINT_LIMITS.phoneMax}
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div>
                  <label htmlFor="edit-partner-city" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                    City
                  </label>
                  <input
                    id="edit-partner-city"
                    type="text"
                    required
                    minLength={BLUEPRINT_LIMITS.cityMin}
                    maxLength={BLUEPRINT_LIMITS.cityMax}
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
              </div>

              {editingProfile.mode === 'admin' && (
                <>
                  <div>
                    <label htmlFor="edit-partner-referral-code" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                      Agent Referral Code
                    </label>
                    <input
                      id="edit-partner-referral-code"
                      type="text"
                      required
                      minLength={BLUEPRINT_LIMITS.codeMin}
                      maxLength={BLUEPRINT_LIMITS.codeMax}
                      value={editReferralCode}
                      onChange={(e) =>
                        setEditReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                      }
                      placeholder="e.g. VDHYD00002"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                    />
                    <p className="mt-1 text-[11.5px] text-[#64748B]">
                      6–16 uppercase letters/numbers. Must be unique across all partners.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="edit-partner-tier" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                        Partner Tier
                      </label>
                      <select
                        id="edit-partner-tier"
                        value={editTier}
                        onChange={(e) => setEditTier(e.target.value as AgentTier)}
                        className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                      >
                        <option value="Partner" className="bg-[#F4F5F7] text-[#0E131F]">Partner</option>
                        <option value="Senior Partner" className="bg-[#F4F5F7] text-[#0E131F]">Senior Partner</option>
                        <option value="Regional Lead" className="bg-[#F4F5F7] text-[#0E131F]">Regional Lead</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="edit-partner-status" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                        Account Status
                      </label>
                      <select
                        id="edit-partner-status"
                        value={editStatus}
                        onChange={(e) => setEditStatus(e.target.value as AgentStatus)}
                        className="w-full h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                      >
                        <option value="active" className="bg-[#F4F5F7] text-[#0E131F]">Active</option>
                        <option value="suspended" className="bg-[#F4F5F7] text-[#0E131F]">Suspended</option>
                      </select>
                    </div>
                  </div>
                </>
              )}

              <div>
                <label htmlFor="edit-partner-amount" className="block text-[12.5px] font-semibold text-[#475569] mb-1.5">
                  Profile Amount (Number)
                </label>
                <input
                  id="edit-partner-amount"
                  type="number"
                  inputMode="decimal"
                  min={BLUEPRINT_LIMITS.profileAmountMin}
                  max={BLUEPRINT_LIMITS.profileAmountMax}
                  step="any"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[14px] font-mono tabular-nums text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                />
              </div>

              {editError && (
                <p
                  role="alert"
                  className="text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5"
                >
                  {editError}
                </p>
              )}

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  disabled={savingEditProfile}
                  onClick={closeEditModal}
                  className="h-10 px-4 bg-[#F4F5F7] hover:bg-[#F4F5F7] border border-[#E2E5EB] rounded-lg text-[13px] font-semibold text-[#0E131F] cursor-pointer disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEditProfile}
                  className="h-10 px-5 bg-[#FBB019] hover:bg-[#E59D0A] disabled:opacity-60 border border-[#D97706] rounded-lg text-[13px] font-semibold text-[#0E131F] cursor-pointer"
                >
                  {savingEditProfile ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Registration Confirmation Modal */}
      {registrationConfirmation && (() => {
        const sanitizedPhone = registrationConfirmation.phone.replace(/[^0-9+]/g, '');
        const confirmationText = `Registration done successfully. Partner ID: ${registrationConfirmation.partnerId}. Registered Mobile: ${registrationConfirmation.phone}.`;
        const smsHref = `sms:${sanitizedPhone}?body=${encodeURIComponent(confirmationText)}`;
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reg-success-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 px-4 py-6"
            onClick={() => setRegistrationConfirmation(null)}
          >
            <div
              className="w-full max-w-md bg-white border border-emerald-300/45 rounded-[24px] p-6 sm:p-7 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-8 h-8 text-emerald-700 shrink-0" />
                  <div>
                    <h2 id="reg-success-title" className="font-display text-[22px] font-medium text-[#0E131F] leading-tight">
                      Registration done successfully
                    </h2>
                    <p className="text-[13px] text-[#475569] mt-0.5">
                      Welcome, {registrationConfirmation.displayName}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label="Close confirmation dialog"
                  onClick={() => setRegistrationConfirmation(null)}
                  className="w-8 h-8 rounded-lg bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] text-[#0E131F] inline-flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[18px] p-4 space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[12.5px] text-[#64748B]">Partner ID</span>
                  <span className="font-mono text-[15px] font-semibold text-[#B45309]">
                    {registrationConfirmation.partnerId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#E2E5EB]">
                  <span className="text-[12.5px] text-[#64748B]">Mobile Number</span>
                  <span className="font-mono text-[14px] text-[#0E131F]">
                    {registrationConfirmation.phone}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#E2E5EB]">
                  <span className="text-[12.5px] text-[#64748B]">
                    Level 1 Direct Commission ({COMMISSION_RATES.level1}%)
                  </span>
                  <span className="font-mono text-[14px] font-semibold text-[#0E131F] tabular-nums">
                    Rs.{' '}
                    {registrationConfirmation.commission.toLocaleString('en-IN', {
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              </div>

              <p className="mt-3.5 text-[12px] leading-relaxed text-[#64748B]">
                Save your Partner ID above. Automatic SMS delivery to mobile numbers requires connecting an SMS gateway (such as Twilio or MSG91) on the server.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleCopy(confirmationText, 'regMessage')}
                  className="flex-1 h-10 px-4 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[13px] font-semibold text-[#0E131F] inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  {copiedKey === 'regMessage' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copiedKey === 'regMessage' ? 'Copied' : 'Copy Details'}</span>
                </button>
                {sanitizedPhone && (
                  <a
                    href={smsHref}
                    className="flex-1 h-10 px-4 bg-[#F4F5F7] hover:bg-[#E7EAF0] border border-[#E2E5EB] rounded-lg text-[13px] font-semibold text-[#0E131F] inline-flex items-center justify-center whitespace-nowrap"
                  >
                    Open SMS App
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={() => setRegistrationConfirmation(null)}
                className="mt-3 w-full h-10 px-5 bg-[#FBB019] hover:bg-[#E59D0A] border border-[#D97706] rounded-lg text-[13.5px] font-semibold text-[#0E131F] cursor-pointer"
              >
                Go to Dashboard
              </button>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
