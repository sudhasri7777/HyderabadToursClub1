export type AppTab = 'home' | 'all-tours' | 'drive';

interface NavbarProps {
  activeTab: AppTab;
  bookingCount: number;
  onSelectTab: (tab: AppTab, sectionId?: string) => void;
  onOpenBookings: () => void;
}

export function Navbar({
  activeTab,
  bookingCount,
  onSelectTab,
  onOpenBookings,
}: NavbarProps) {
  const linkClass = (isActive: boolean) =>
    `hover:text-slate-900 hover:underline underline-offset-4 decoration-[#0F766E] transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E] ${
      isActive ? 'text-[#0F766E] font-semibold underline' : ''
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#F8FAFC]/95 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectTab('home', 'top')}
          className="font-display text-[22px] sm:text-[26px] font-semibold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
        >
          Hyderabad Tours Club
        </button>

        {/* Zone 2: Single-line tour nav tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-[14px] font-medium text-slate-600"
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
            onClick={() => onSelectTab('drive')}
            className={linkClass(activeTab === 'drive')}
          >
            Google Drive
          </button>
        </nav>

        {/* Zone 3: 1 primary booking action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBookings}
            className="px-4 py-2.5 text-[13px] font-semibold text-white bg-[#0F766E] hover:bg-[#0D625B] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] tabular-nums"
          >
            {bookingCount > 0 ? `Tour Cart (${bookingCount})` : 'Tour Cart'}
          </button>
        </div>
      </div>

      {/* Mobile scrollable tab strip */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-slate-200/70 px-6 py-2.5 flex items-center gap-6 overflow-x-auto text-[13px] font-medium text-slate-600"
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
          onClick={() => onSelectTab('drive')}
          className={linkClass(activeTab === 'drive')}
        >
          Google Drive
        </button>
      </nav>
    </header>
  );
}
