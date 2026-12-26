export type AppTab = 'home' | 'domestic-tours' | 'international-tours' | 'all-tours' | 'gallery' | 'agent-login';

interface NavbarProps {
  activeTab: AppTab;
  bookingCount: number;
  isAgentSignedIn: boolean;
  onSelectTab: (tab: AppTab, sectionId?: string) => void;
  onOpenBookings: () => void;
}

export function Navbar({
  activeTab,
  bookingCount,
  isAgentSignedIn,
  onSelectTab,
  onOpenBookings,
}: NavbarProps) {
  const linkClass = (isActive: boolean) =>
    `text-[#1E3A2F] hover:text-[#0B6B46] hover:underline underline-offset-8 decoration-[#0B6B46] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6B46] ${
      isActive ? 'text-[#0E131F] font-semibold underline decoration-[#0B6B46]' : ''
    }`;

  const agentLabel = isAgentSignedIn ? 'Partner Hub' : 'Agent Login';

  return (
    <header className="sticky top-0 z-40 bg-[#E6F4EC]/92 backdrop-blur-xl border-b border-[#C5DFD1]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 h-[82px] sm:h-[92px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Emblem logo + single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home', 'top')}
          className="inline-flex items-center gap-3.5 font-display text-[20px] sm:text-[23px] lg:text-[25px] font-bold tracking-[-0.02em] text-[#0E131F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0B6B46]"
        >
          <img
            src="/assets/aistudio/Hyderabad_Charminar_Travel_Emblem_f40dbe93.png"
            alt="Hyderabad Tours Club emblem"
            className="w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-full object-cover ring-2 ring-[#BDDAC9] shrink-0"
          />
          <span>Hyderabad Tours Club</span>
        </button>

        {/* Zone 2: Single-line tour nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7 text-[13.5px] font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectTab('domestic-tours')}
            className={linkClass(activeTab === 'domestic-tours')}
          >
            Domestic Tours
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('all-tours')}
            className={linkClass(activeTab === 'all-tours')}
          >
            All Tours
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('gallery')}
            className={linkClass(activeTab === 'gallery')}
          >
            Gallery
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('international-tours')}
            className={linkClass(activeTab === 'international-tours')}
          >
            International Tours
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('home', 'group-inquiry')}
            className={linkClass(false)}
          >
            Private Tours
          </button>
          <button
            type="button"
            onClick={() => onSelectTab('agent-login')}
            className={linkClass(activeTab === 'agent-login')}
          >
            {agentLabel}
          </button>
        </nav>

        {/* Zone 3: 1 primary booking action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBookings}
            className="px-5 py-2.5 text-[13px] font-semibold text-white bg-[#0B6B46] hover:bg-[#085437] rounded-[12px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B6B46] tabular-nums"
          >
            {bookingCount > 0 ? `Tour Cart (${bookingCount})` : 'Tour Cart'}
          </button>
        </div>
      </div>

      {/* Mobile & tablet scrollable tab strip */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-[#C5DFD1] px-5 py-2.5 flex items-center gap-6 overflow-x-auto text-[13px] font-medium"
      >
        <button
          type="button"
          onClick={() => onSelectTab('domestic-tours')}
          className={linkClass(activeTab === 'domestic-tours')}
        >
          Domestic Tours
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('all-tours')}
          className={linkClass(activeTab === 'all-tours')}
        >
          All Tours
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('gallery')}
          className={linkClass(activeTab === 'gallery')}
        >
          Gallery
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('international-tours')}
          className={linkClass(activeTab === 'international-tours')}
        >
          International Tours
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('home', 'group-inquiry')}
          className={linkClass(false)}
        >
          Private Tours
        </button>
        <button
          type="button"
          onClick={() => onSelectTab('agent-login')}
          className={linkClass(activeTab === 'agent-login')}
        >
          {agentLabel}
        </button>
      </nav>
    </header>
  );
}
