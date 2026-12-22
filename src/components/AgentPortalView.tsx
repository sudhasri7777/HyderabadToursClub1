import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
  Wallet,
} from 'lucide-react';
import { TOURS } from '../data/tours';
import { useAuth } from '../contexts/AuthContext';
import {
  AgentDirectoryEntry,
  AgentProfile,
  COMMISSION_RATES,
  PayoutMethod,
  PayoutRequest,
  ReferralBooking,
  calculateCommission,
  createPayoutRequest,
  createReferralBooking,
  fetchDownlineNetwork,
  fetchPayoutRequests,
  fetchReferralBookings,
  formatReadableDate,
  getAgentProfile,
  lookupReferralCode,
  registerPartnerAgent,
  updatePayoutStatus,
  updateReferralBookingStatus,
} from '../services/partnerService';

interface AgentPortalViewProps {
  onBackToHome: () => void;
}

type PortalTab = 'network' | 'bookings' | 'payouts' | 'admin';

export function AgentPortalView({ onBackToHome }: AgentPortalViewProps) {
  const { user, authReady, isAdmin, authError, signInWithGoogle, signOutUser, clearAuthError } =
    useAuth();

  const [portalTab, setPortalTab] = useState<PortalTab>('network');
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

  // Registration state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('Hyderabad');
  const [regSponsorCode, setRegSponsorCode] = useState('');
  const [sponsorVerifiedName, setSponsorVerifiedName] = useState<string | null>(null);
  const [regSubmitting, setRegSubmitting] = useState(false);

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

  const [copiedKey, setCopiedKey] = useState<'code' | 'link' | null>(null);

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
        const [network, fetchedBookings, fetchedPayouts] = await Promise.all([
          fetchDownlineNetwork(uid, adminFlag),
          fetchReferralBookings(uid, adminFlag),
          fetchPayoutRequests(uid, adminFlag),
        ]);
        setLevel1Team(network.level1);
        setLevel2Team(network.level2);
        setLevel3Team(network.level3);
        setAllDirectory(network.allAgents);
        setBookings(fetchedBookings);
        setPayouts(fetchedPayouts);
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
      setActionError('');
      setActionSuccess('');
      return;
    }

    setRegName(user.displayName ?? '');
    let cancelled = false;
    setLoadingProfile(true);
    setActionError('');

    getAgentProfile(user.uid)
      .then((profile) => {
        if (cancelled) return;
        setAgent(profile);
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

  // Compute commission & payout KPIs strictly from bookings belonging to current agent's chain
  const earningsStats = useMemo(() => {
    if (!user) {
      return {
        verifiedTotal: 0,
        pendingTotal: 0,
        reservedPayouts: 0,
        availableBalance: 0,
        ownBookingsCount: 0,
      };
    }

    let verifiedTotal = 0;
    let pendingTotal = 0;
    let ownBookingsCount = 0;

    for (const b of bookings) {
      if (b.agentId === user.uid) ownBookingsCount += 1;
      if (b.status === 'cancelled') continue;

      let myCut = 0;
      if (b.level1AgentId === user.uid) myCut += b.level1CommissionInr;
      if (b.level2AgentId === user.uid) myCut += b.level2CommissionInr;
      if (b.level3AgentId === user.uid) myCut += b.level3CommissionInr;

      if (b.status === 'verified') verifiedTotal += myCut;
      if (b.status === 'pending') pendingTotal += myCut;
    }

    const reservedPayouts = payouts
      .filter((p) => p.agentId === user.uid && p.status !== 'rejected')
      .reduce((sum, p) => sum + p.amountInr, 0);

    return {
      verifiedTotal,
      pendingTotal,
      reservedPayouts,
      availableBalance: Math.max(0, verifiedTotal - reservedPayouts),
      ownBookingsCount,
    };
  }, [user, bookings, payouts]);

  const totalTeamCount = level1Team.length + level2Team.length + level3Team.length;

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

  const handleCopy = async (text: string, key: 'code' | 'link') => {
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
    if (!user || !user.email) return;
    setActionError('');
    setActionSuccess('');
    setRegSubmitting(true);
    try {
      const profile = await registerPartnerAgent({
        uid: user.uid,
        email: user.email,
        displayName: regName,
        phone: regPhone,
        city: regCity,
        sponsorCode: regSponsorCode,
      });
      setAgent(profile);
      setActionSuccess(`Partner account activated. Your referral code is ${profile.referralCode}.`);
      await loadDashboardData(user.uid, isAdmin);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Registration failed. Please check your details.');
    } finally {
      setRegSubmitting(false);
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
        `Requested amount exceeds your available verified balance (Rs. ${earningsStats.availableBalance.toLocaleString('en-IN')}).`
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
          <p className="text-[15px] text-blue-100">Loading partner portal...</p>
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
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-200 hover:text-white mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Overview</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-7">
              <p className="text-[13px] font-medium text-blue-200 mb-2">
                Hyderabad Tours Club Partner Program
              </p>
              <h1 className="font-display text-[38px] lg:text-[50px] font-medium text-white tracking-tight leading-[1.08] text-balance mb-5">
                Agent Login &amp; Multi-Tier Referral Network
              </h1>
              <p className="text-[15.5px] leading-[1.65] text-blue-100 max-w-xl mb-8">
                Sign in with your verified Google account to unlock your personal referral link, downline team tree, booking commission tracker, and payout dashboard.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-2xl">
                <div className="bg-[#0A3590] border border-white/15 rounded-xl p-4">
                  <p className="font-mono text-[24px] font-semibold text-white tabular-nums">8%</p>
                  <p className="text-[13px] text-blue-100 mt-1">Level 1 · Direct tour bookings</p>
                </div>
                <div className="bg-[#0A3590] border border-white/15 rounded-xl p-4">
                  <p className="font-mono text-[24px] font-semibold text-white tabular-nums">4%</p>
                  <p className="text-[13px] text-blue-100 mt-1">Level 2 · Team member sales</p>
                </div>
                <div className="bg-[#0A3590] border border-white/15 rounded-xl p-4">
                  <p className="font-mono text-[24px] font-semibold text-white tabular-nums">2%</p>
                  <p className="text-[13px] text-blue-100 mt-1">Level 3 · Extended network sales</p>
                </div>
              </div>

              <p className="text-[12.5px] text-blue-200 mt-5 max-w-xl">
                All commissions are earned strictly from verified, completed tour bookings—there are zero sign-up or recruitment fees.
              </p>
            </div>

            <div className="lg:col-span-5">
              <div className="bg-[#0A3590] border border-white/20 rounded-2xl p-7 sm:p-9 shadow-xl">
                <div className="flex items-center gap-3 mb-5">
                  <img
                    src="/assets/aistudio/Hyderabad_Charminar_Travel_Emblem_f40dbe93.png"
                    alt="Hyderabad Tours Club emblem"
                    className="w-14 h-14 rounded-full object-cover shrink-0"
                  />
                  <div>
                    <h2 className="font-display text-[26px] font-medium text-white leading-tight">
                      Agent Sign In
                    </h2>
                    <p className="text-[13px] text-blue-200">
                      Access your MLM partner dashboard
                    </p>
                  </div>
                </div>

                <p className="text-[14px] leading-[1.6] text-blue-100 mb-6">
                  After signing in, the full partner referral network, tour commission log, and payout workspace will unlock automatically.
                </p>

                {authError && (
                  <p
                    role="alert"
                    className="mb-4 text-[13px] font-medium text-rose-100 bg-rose-500/20 border border-rose-300/40 rounded-lg px-3.5 py-2.5"
                  >
                    {authError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    clearAuthError();
                    void signInWithGoogle();
                  }}
                  className="w-full h-12 px-5 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/30 text-white text-[14px] font-semibold rounded-lg transition-colors flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Continue with Google</span>
                </button>

                <p className="text-[12px] text-blue-200 text-center mt-4">
                  New agents can enter a sponsor referral code right after signing in.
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
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-200 hover:text-white cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-200 hover:text-white cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-6 sm:p-9">
            <p className="text-[13px] font-medium text-blue-200 mb-1.5">
              One-Time Agent Onboarding · {user.email}
            </p>
            <h1 className="font-display text-[32px] lg:text-[38px] font-medium text-white leading-tight mb-3">
              Complete your Partner Profile
            </h1>
            <p className="text-[14.5px] leading-[1.6] text-blue-100 mb-7">
              Activate your unique referral code to start earning multi-tier commissions on verified Hyderabad Tours Club bookings.
            </p>

            <form onSubmit={handleRegisterAgent} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="agent-name" className="block text-[13px] font-semibold text-blue-100 mb-1.5">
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
                    className="w-full h-11 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                  />
                </div>
                <div>
                  <label htmlFor="agent-phone" className="block text-[13px] font-semibold text-blue-100 mb-1.5">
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
                    className="w-full h-11 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="agent-city" className="block text-[13px] font-semibold text-blue-100 mb-1.5">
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
                    className="w-full h-11 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                  />
                </div>

                <div>
                  <label htmlFor="agent-sponsor" className="block text-[13px] font-semibold text-blue-100 mb-1.5">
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
                      className="flex-1 min-w-0 h-11 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[14px] font-mono text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                    />
                    <button
                      type="button"
                      onClick={() => void handleVerifySponsor()}
                      className="h-11 px-3.5 bg-[#052059] hover:bg-[#1D4ED8] border border-white/25 rounded-lg text-[13px] font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Verify
                    </button>
                  </div>
                  {sponsorVerifiedName && (
                    <p className="text-[12px] text-emerald-200 mt-1.5 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Sponsor verified: {sponsorVerifiedName}</span>
                    </p>
                  )}
                </div>
              </div>

              {actionError && (
                <p
                  role="alert"
                  className="text-[13px] font-medium text-rose-100 bg-rose-500/20 border border-rose-300/40 rounded-lg px-3.5 py-2.5"
                >
                  {actionError}
                </p>
              )}

              <button
                type="submit"
                disabled={regSubmitting}
                className="w-full h-11 px-6 bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 border border-white/25 text-white text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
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
  return (
    <section className="py-10 lg:py-14">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Top Partner Header */}
        <div className="pb-7 border-b border-white/15 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
          <div>
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-200 hover:text-white mb-3 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <p className="text-[13px] font-medium text-blue-200 mb-1">
              {agent.tier} · {agent.city} · Code {agent.referralCode}
              {isAdmin ? ' · Admin' : ''}
            </p>
            <h1 className="font-display text-[34px] lg:text-[44px] font-medium text-white tracking-tight leading-[1.08]">
              Welcome, {agent.displayName}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void loadDashboardData(user.uid, isAdmin)}
              disabled={loadingData}
              className="h-10 px-4 bg-[#052059] hover:bg-[#1D4ED8] border border-white/25 text-white text-[13px] font-semibold rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="h-10 px-4 bg-[#052059] hover:bg-white/15 border border-white/25 text-white text-[13px] font-semibold rounded-lg inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Shareable Referral Strip */}
        <div className="mt-6 bg-[#0A3590] border border-white/15 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[12px] font-medium text-blue-200 mb-1">
              Your Unique Referral Code &amp; Invite Link
            </p>
            <p className="text-[14px] text-blue-100 truncate font-mono">
              {referralShareLink}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void handleCopy(agent.referralCode, 'code')}
              className="h-10 px-4 bg-[#052059] hover:bg-[#1D4ED8] border border-white/25 rounded-lg text-[13px] font-mono font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedKey === 'code' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'code' ? 'Copied Code' : agent.referralCode}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleCopy(referralShareLink, 'link')}
              className="h-10 px-4 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 rounded-lg text-[13px] font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
            >
              {copiedKey === 'link' ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copiedKey === 'link' ? 'Link Copied' : 'Copy Invite Link'}</span>
            </button>
          </div>
        </div>

        {/* KPI Row */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-5">
            <p className="text-[12.5px] font-medium text-blue-200 mb-1">Verified Commissions</p>
            <p className="font-mono text-[26px] font-semibold text-white tabular-nums">
              Rs. {earningsStats.verifiedTotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-5">
            <p className="text-[12.5px] font-medium text-blue-200 mb-1">Pending Verification</p>
            <p className="font-mono text-[26px] font-semibold text-white tabular-nums">
              Rs. {earningsStats.pendingTotal.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-5">
            <p className="text-[12.5px] font-medium text-blue-200 mb-1">Available Balance</p>
            <p className="font-mono text-[26px] font-semibold text-white tabular-nums">
              Rs. {earningsStats.availableBalance.toLocaleString('en-IN')}
            </p>
          </div>
          <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-5">
            <p className="text-[12.5px] font-medium text-blue-200 mb-1">Network Team (L1 / L2 / L3)</p>
            <p className="font-mono text-[26px] font-semibold text-white tabular-nums">
              {totalTeamCount}{' '}
              <span className="text-[13px] font-normal text-blue-200">
                ({level1Team.length}/{level2Team.length}/{level3Team.length})
              </span>
            </p>
          </div>
        </div>

        {/* Feedback Banners */}
        {actionError && (
          <p
            role="alert"
            className="mt-5 text-[13px] font-medium text-rose-100 bg-rose-500/20 border border-rose-300/40 rounded-lg px-4 py-2.5"
          >
            {actionError}
          </p>
        )}
        {actionSuccess && (
          <p
            role="status"
            className="mt-5 text-[13px] font-medium text-emerald-100 bg-emerald-500/20 border border-emerald-300/40 rounded-lg px-4 py-2.5"
          >
            {actionSuccess}
          </p>
        )}

        {/* Portal Sub-Tabs */}
        <div
          role="tablist"
          aria-label="Partner portal sections"
          className="mt-7 mb-7 flex flex-wrap items-center gap-1.5 p-1.5 bg-[#052059] border border-white/15 rounded-xl w-fit"
        >
          {(
            [
              { id: 'network', label: 'Network Tree' },
              { id: 'bookings', label: 'Tour Bookings' },
              { id: 'payouts', label: 'Payouts' },
              ...(isAdmin ? [{ id: 'admin' as PortalTab, label: 'Admin Review' }] : []),
            ] as { id: PortalTab; label: string }[]
          ).map((tab) => {
            const active = portalTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPortalTab(tab.id)}
                className={`px-4 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#1D4ED8] text-white shadow-xs' : 'text-blue-100 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ---- TAB: NETWORK TREE ---- */}
        {portalTab === 'network' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-[#052059] border border-white/15 rounded-xl p-5">
                <p className="text-[12px] font-semibold text-blue-200 uppercase tracking-wide mb-1">
                  Level 1 · Direct Sales
                </p>
                <p className="font-mono text-[22px] font-semibold text-white tabular-nums mb-1">
                  {COMMISSION_RATES.level1}% Commission
                </p>
                <p className="text-[13px] text-blue-100">
                  Earned on verified tour bookings you refer directly.
                </p>
              </div>
              <div className="bg-[#052059] border border-white/15 rounded-xl p-5">
                <p className="text-[12px] font-semibold text-blue-200 uppercase tracking-wide mb-1">
                  Level 2 · Direct Team
                </p>
                <p className="font-mono text-[22px] font-semibold text-white tabular-nums mb-1">
                  {COMMISSION_RATES.level2}% Commission
                </p>
                <p className="text-[13px] text-blue-100">
                  Earned on verified bookings made by partners you sponsored.
                </p>
              </div>
              <div className="bg-[#052059] border border-white/15 rounded-xl p-5">
                <p className="text-[12px] font-semibold text-blue-200 uppercase tracking-wide mb-1">
                  Level 3 · Extended Team
                </p>
                <p className="font-mono text-[22px] font-semibold text-white tabular-nums mb-1">
                  {COMMISSION_RATES.level3}% Commission
                </p>
                <p className="text-[13px] text-blue-100">
                  Earned on verified bookings across your second-generation partners.
                </p>
              </div>
            </div>

            {[
              { label: 'Level 1 — Direct Sponsored Partners', members: level1Team },
              { label: 'Level 2 — Team Partners', members: level2Team },
              { label: 'Level 3 — Extended Network Partners', members: level3Team },
            ].map((tierGroup) => (
              <div
                key={tierGroup.label}
                className="bg-[#0A3590] border border-white/15 rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/15">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-200" />
                    <h2 className="font-display text-[22px] font-medium text-white">
                      {tierGroup.label}
                    </h2>
                  </div>
                  <span className="text-[13px] font-mono text-blue-200 tabular-nums">
                    {tierGroup.members.length} {tierGroup.members.length === 1 ? 'member' : 'members'}
                  </span>
                </div>

                {tierGroup.members.length === 0 ? (
                  <p className="text-[14px] text-blue-100">
                    No partners in this level yet. Share your referral link ({agent.referralCode}) to grow your booking team.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {tierGroup.members.map((member) => (
                      <div
                        key={member.agentId}
                        className="bg-[#052059] border border-white/15 rounded-xl p-4"
                      >
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                          <h3 className="text-[15px] font-semibold text-white truncate">
                            {member.displayName}
                          </h3>
                          <span className="text-[12px] font-mono text-blue-200 shrink-0">
                            {member.tier}
                          </span>
                        </div>
                        <p className="text-[13px] text-blue-100">{member.city}</p>
                        <p className="text-[12px] font-mono text-blue-200 mt-2">
                          {member.referralCode} · Joined {formatReadableDate(member.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* ---- TAB: TOUR BOOKINGS & COMMISSION LEDGER ---- */}
        {portalTab === 'bookings' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-[#0A3590] border border-white/15 rounded-2xl p-6">
              <h2 className="font-display text-[24px] font-medium text-white mb-1.5">
                Log a Referred Booking
              </h2>
              <p className="text-[13.5px] text-blue-100 mb-5">
                Record a customer&apos;s tour reservation to queue your multi-tier commission for admin verification.
              </p>

              <form onSubmit={handleLogBooking} className="space-y-4">
                <div>
                  <label htmlFor="mlm-tour" className="block text-[12.5px] font-semibold text-blue-100 mb-1.5">
                    Tour Package
                  </label>
                  <select
                    id="mlm-tour"
                    value={bookingTourId}
                    onChange={(e) => setBookingTourId(e.target.value)}
                    className="w-full h-11 px-3 bg-[#052059] border border-white/20 rounded-lg text-[13.5px] text-white focus:outline-none focus:border-white"
                  >
                    {TOURS.map((t) => (
                      <option key={t.id} value={t.id} className="bg-[#052059] text-white">
                        {t.title} (Rs. {t.pricePerPerson.toLocaleString('en-IN')}/seat)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="mlm-seats" className="block text-[12.5px] font-semibold text-blue-100 mb-1.5">
                      Seats
                    </label>
                    <input
                      id="mlm-seats"
                      type="number"
                      min={1}
                      max={20}
                      value={bookingSeats}
                      onChange={(e) => setBookingSeats(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                      className="w-full h-11 px-3 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white tabular-nums focus:outline-none focus:border-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="mlm-ref" className="block text-[12.5px] font-semibold text-blue-100 mb-1.5">
                      Booking Ref
                    </label>
                    <input
                      id="mlm-ref"
                      type="text"
                      maxLength={32}
                      value={bookingRef}
                      onChange={(e) => setBookingRef(e.target.value.toUpperCase().replace(/[^A-Z0-9\-]/g, ''))}
                      placeholder="MT-4821"
                      className="w-full h-11 px-3 bg-[#052059] border border-white/20 rounded-lg text-[14px] font-mono text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="mlm-customer" className="block text-[12.5px] font-semibold text-blue-100 mb-1.5">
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
                    className="w-full h-11 px-3 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                  />
                </div>

                <div className="bg-[#052059] border border-white/15 rounded-xl p-4 space-y-1.5 text-[13px] tabular-nums">
                  <div className="flex justify-between">
                    <span className="text-blue-200">Booking Value</span>
                    <span className="font-mono font-semibold text-white">
                      Rs. {previewBookingAmount.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-blue-200">Your L1 Commission (8%)</span>
                    <span className="font-mono font-semibold text-white">
                      Rs. {previewL1.toLocaleString('en-IN')}
                    </span>
                  </div>
                  {previewL2 > 0 && (
                    <div className="flex justify-between">
                      <span className="text-blue-200">Upline L2 Commission (4%)</span>
                      <span className="font-mono text-blue-100">
                        Rs. {previewL2.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                  {previewL3 > 0 && (
                    <div className="flex justify-between">
                      <span className="text-blue-200">Upline L3 Commission (2%)</span>
                      <span className="font-mono text-blue-100">
                        Rs. {previewL3.toLocaleString('en-IN')}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="w-full h-11 px-5 bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 border border-white/25 text-white text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {bookingSubmitting ? 'Saving Booking...' : 'Submit Booking for Commission'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-[#0A3590] border border-white/15 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/15">
                <h2 className="font-display text-[24px] font-medium text-white">
                  Commission Ledger
                </h2>
                <span className="text-[13px] font-mono text-blue-200 tabular-nums">
                  {bookings.length} {bookings.length === 1 ? 'record' : 'records'}
                </span>
              </div>

              {bookings.length === 0 ? (
                <p className="text-[14px] text-blue-100 py-6">
                  No referred tour bookings logged yet. Submit your first tour booking using the form.
                </p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => {
                    const isL1 = b.level1AgentId === user.uid;
                    const isL2 = b.level2AgentId === user.uid;
                    const tierLabel = isL1 ? 'L1 (8%)' : isL2 ? 'L2 (4%)' : 'L3 (2%)';
                    const earned = isL1
                      ? b.level1CommissionInr
                      : isL2
                        ? b.level2CommissionInr
                        : b.level3CommissionInr;

                    return (
                      <div
                        key={b.bookingId}
                        className="bg-[#052059] border border-white/15 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[12px] font-mono text-blue-200 tabular-nums">
                            {b.bookingRef} · {tierLabel} · {formatReadableDate(b.createdAt)}
                          </p>
                          <h3 className="text-[15px] font-semibold text-white truncate">
                            {b.tourTitle}
                          </h3>
                          <p className="text-[13px] text-blue-100 tabular-nums">
                            {b.customerLabel} · {b.seats} {b.seats === 1 ? 'seat' : 'seats'} · Rs.{' '}
                            {b.amountInr.toLocaleString('en-IN')}
                          </p>
                        </div>

                        <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                          <p className="font-mono text-[16px] font-semibold text-white tabular-nums">
                            +Rs. {earned.toLocaleString('en-IN')}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="text-[12px] font-semibold uppercase tracking-wide text-blue-200">
                              {b.status}
                            </span>
                            {isL1 && b.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => void handleCancelBooking(b.bookingId)}
                                className="text-[12px] text-rose-200 hover:text-white underline cursor-pointer"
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
            <div className="lg:col-span-5 bg-[#0A3590] border border-white/15 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-1.5">
                <Wallet className="w-5 h-5 text-blue-200" />
                <h2 className="font-display text-[24px] font-medium text-white">
                  Request Payout
                </h2>
              </div>
              <p className="text-[13.5px] text-blue-100 mb-5 tabular-nums">
                Available verified balance:{' '}
                <strong className="text-white font-mono">
                  Rs. {earningsStats.availableBalance.toLocaleString('en-IN')}
                </strong>
              </p>

              <form onSubmit={handleRequestPayout} className="space-y-4">
                <div>
                  <label htmlFor="pay-amount" className="block text-[12.5px] font-semibold text-blue-100 mb-1.5">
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
                    className="w-full h-11 px-3 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white placeholder:text-blue-200/70 tabular-nums focus:outline-none focus:border-white"
                  />
                </div>

                <div>
                  <label htmlFor="pay-method" className="block text-[12.5px] font-semibold text-blue-100 mb-1.5">
                    Transfer Method
                  </label>
                  <select
                    id="pay-method"
                    value={payoutMethod}
                    onChange={(e) => setPayoutMethod(e.target.value as PayoutMethod)}
                    className="w-full h-11 px-3 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white focus:outline-none focus:border-white"
                  >
                    <option value="upi" className="bg-[#052059] text-white">UPI</option>
                    <option value="bank_transfer" className="bg-[#052059] text-white">Bank Transfer (IMPS / NEFT)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="pay-dest" className="block text-[12.5px] font-semibold text-blue-100 mb-1.5">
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
                    className="w-full h-11 px-3 bg-[#052059] border border-white/20 rounded-lg text-[14px] text-white placeholder:text-blue-200/70 focus:outline-none focus:border-white"
                  />
                </div>

                <button
                  type="submit"
                  disabled={payoutSubmitting}
                  className="w-full h-11 px-5 bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 border border-white/25 text-white text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  {payoutSubmitting ? 'Submitting...' : 'Submit Payout Request'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-[#0A3590] border border-white/15 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/15">
                <h2 className="font-display text-[24px] font-medium text-white">
                  Payout History
                </h2>
                <span className="text-[13px] font-mono text-blue-200 tabular-nums">
                  {myPayouts.length} {myPayouts.length === 1 ? 'request' : 'requests'}
                </span>
              </div>

              {myPayouts.length === 0 ? (
                <p className="text-[14px] text-blue-100 py-6">
                  No payout requests yet. Once your tour bookings are verified, you can request withdrawals here.
                </p>
              ) : (
                <div className="space-y-3">
                  {myPayouts.map((p) => (
                    <div
                      key={p.payoutId}
                      className="bg-[#052059] border border-white/15 rounded-xl p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-[12px] font-mono text-blue-200">
                          {p.method === 'upi' ? 'UPI' : 'Bank Transfer'} · {formatReadableDate(p.createdAt)}
                        </p>
                        <p className="text-[14px] font-medium text-white mt-0.5">
                          {p.destinationLabel}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-mono text-[16px] font-semibold text-white tabular-nums">
                          Rs. {p.amountInr.toLocaleString('en-IN')}
                        </p>
                        <p className="text-[12px] font-semibold uppercase tracking-wide text-blue-200">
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
            <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-6">
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-white/15">
                <h2 className="font-display text-[24px] font-medium text-white">
                  Admin Booking Verification Queue
                </h2>
                <span className="text-[13px] font-mono text-blue-200 tabular-nums">
                  {allDirectory.length} total agents · {bookings.length} bookings
                </span>
              </div>

              {bookings.length === 0 ? (
                <p className="text-[14px] text-blue-100">No referral bookings recorded yet.</p>
              ) : (
                <div className="space-y-3">
                  {bookings.map((b) => (
                    <div
                      key={b.bookingId}
                      className="bg-[#052059] border border-white/15 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-[12px] font-mono text-blue-200 tabular-nums">
                          {b.bookingRef} · Agent: {b.agentName} · Status: {b.status.toUpperCase()}
                        </p>
                        <p className="text-[15px] font-semibold text-white">
                          {b.tourTitle} ({b.seats} seats · Rs. {b.amountInr.toLocaleString('en-IN')})
                        </p>
                        <p className="text-[12.5px] text-blue-100 tabular-nums">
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
                            className="h-9 px-3.5 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 rounded-lg text-[12.5px] font-semibold text-white cursor-pointer"
                          >
                            Verify
                          </button>
                        )}
                        {b.status !== 'cancelled' && (
                          <button
                            type="button"
                            onClick={() => void handleAdminBookingAction(b.bookingId, 'cancelled')}
                            className="h-9 px-3.5 bg-transparent hover:bg-white/10 border border-white/25 rounded-lg text-[12.5px] font-semibold text-blue-100 cursor-pointer"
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

            <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-6">
              <h2 className="font-display text-[24px] font-medium text-white mb-4 pb-3 border-b border-white/15">
                Admin Payout Approvals
              </h2>

              {payouts.length === 0 ? (
                <p className="text-[14px] text-blue-100">No payout requests yet.</p>
              ) : (
                <div className="space-y-3">
                  {payouts.map((p) => (
                    <div
                      key={p.payoutId}
                      className="bg-[#052059] border border-white/15 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div>
                        <p className="text-[12px] font-mono text-blue-200">
                          {p.agentName} · {p.method === 'upi' ? 'UPI' : 'Bank'} · {p.status.toUpperCase()}
                        </p>
                        <p className="text-[15px] font-semibold text-white tabular-nums">
                          Rs. {p.amountInr.toLocaleString('en-IN')} → {p.destinationLabel}
                        </p>
                      </div>

                      {p.status !== 'paid' && p.status !== 'rejected' && (
                        <div className="flex items-center gap-2 shrink-0">
                          {p.status === 'requested' && (
                            <button
                              type="button"
                              onClick={() => void handleAdminPayoutAction(p.payoutId, 'approved')}
                              className="h-9 px-3.5 bg-[#0A3590] hover:bg-[#1D4ED8] border border-white/25 rounded-lg text-[12.5px] font-semibold text-white cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => void handleAdminPayoutAction(p.payoutId, 'paid')}
                            className="h-9 px-3.5 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 rounded-lg text-[12.5px] font-semibold text-white cursor-pointer"
                          >
                            Mark Paid
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleAdminPayoutAction(p.payoutId, 'rejected')}
                            className="h-9 px-3.5 bg-transparent hover:bg-white/10 border border-white/25 rounded-lg text-[12.5px] font-semibold text-blue-100 cursor-pointer"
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
      </div>
    </section>
  );
}
