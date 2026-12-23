export type AppTab = 'home' | 'all-tours' | 'gallery' | 'agent-login';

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
    `text-white/90 hover:text-white hover:underline underline-offset-4 decoration-white transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${
      isActive ? 'text-white font-semibold underline' : ''
    }`;

  const agentLabel = isAgentSignedIn ? 'Partner Hub' : 'Agent Login';

  return (
    <header className="sticky top-0 z-40 bg-[#012390]/95 backdrop-blur-md border-b border-white/15">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-[84px] sm:h-[94px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Emblem logo + single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home', 'top')}
          className="inline-flex items-center gap-3 font-display text-[20px] sm:text-[24px] lg:text-[26px] font-semibold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <img
            src="/assets/aistudio/Hyderabad_Charminar_Travel_Emblem_f40dbe93.png"
            alt="Hyderabad Tours Club emblem"
            className="w-14 h-14 sm:w-[72px] sm:h-[72px] rounded-full object-cover shrink-0"
          />
          <span>Hyderabad Tours Club</span>
        </button>

        {/* Zone 2: Single-line tour nav tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-6 text-[14px] font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectTab('home', 'tours')}
            className={linkClass(activeTab === 'home')}
          >
            Guided Tours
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
            onClick={() => onSelectTab('home', 'guides')}
            className={linkClass(false)}
          >
            Our Guides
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
            className="px-4 py-2.5 text-[13px] font-semibold text-white bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white tabular-nums"
          >
            {bookingCount > 0 ? `Tour Cart (${bookingCount})` : 'Tour Cart'}
          </button>
        </div>
      </div>

      {/* Mobile & tablet scrollable tab strip */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-white/15 px-6 py-2.5 flex items-center gap-6 overflow-x-auto text-[13px] font-medium"
      >
        <button
          type="button"
          onClick={() => onSelectTab('home', 'tours')}
          className={linkClass(activeTab === 'home')}
        >
          Guided Tours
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
          onClick={() => onSelectTab('home', 'guides')}
          className={linkClass(false)}
        >
          Our Guides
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
