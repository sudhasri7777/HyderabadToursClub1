import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { DomesticTripType } from './AllToursView';

export type AppTab = 'home' | 'domestic-tours' | 'international-tours' | 'about-us' | 'gallery' | 'agent-login';

const DOMESTIC_MENU_ITEMS: { id: DomesticTripType; label: string }[] = [
  { id: 'Pilgrim Tours', label: 'Pilgrim Tours' },
  { id: 'Educational Tours', label: 'Educational Tours' },
  { id: 'Adventurous Tours', label: 'Adventurous Tours' },
  { id: 'Holiday Packages', label: 'Holiday Packages' },
  { id: 'Honeymoon Trips', label: 'Honeymoon Trips' },
  { id: 'Business Trips', label: 'Business Trips' },
];

interface NavbarProps {
  activeTab: AppTab;
  activeDomesticType: DomesticTripType;
  bookingCount: number;
  isAgentSignedIn: boolean;
  onSelectTab: (tab: AppTab, sectionId?: string) => void;
  onSelectDomesticType: (type: DomesticTripType) => void;
  onOpenBookings: () => void;
}

export function Navbar({
  activeTab,
  activeDomesticType,
  bookingCount,
  isAgentSignedIn,
  onSelectTab,
  onSelectDomesticType,
  onOpenBookings,
}: NavbarProps) {
  const [domesticMenuOpen, setDomesticMenuOpen] = useState(false);
  const [mobileDomesticOpen, setMobileDomesticOpen] = useState(false);
  const desktopDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (desktopDropdownRef.current && !desktopDropdownRef.current.contains(event.target as Node)) {
        setDomesticMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDomesticMenuOpen(false);
        setMobileDomesticOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const linkClass = (isActive: boolean) =>
    `text-black hover:text-black hover:underline underline-offset-8 decoration-black transition-colors whitespace-nowrap shrink-0 py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-black ${
      isActive ? 'text-black font-semibold underline decoration-black' : ''
    }`;

  const agentLabel = isAgentSignedIn ? 'Partner Hub' : 'Agent Login';

  const handleChooseDomestic = (type: DomesticTripType) => {
    setDomesticMenuOpen(false);
    setMobileDomesticOpen(false);
    onSelectDomesticType(type);
  };

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-b from-white via-white to-[#F1F5F9] border-b-2 border-[#CBD5E1] shadow-[0_8px_22px_-6px_rgba(0,15,70,0.35),0_1px_0_0_#ffffff_inset]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 h-[80px] sm:h-[92px] flex items-center justify-between gap-6 lg:gap-8">
        {/* Zone 1: Logo + 3D Vertical Gradient VISHWADARSHINI wordmark */}
        <button
          type="button"
          onClick={() => {
            setDomesticMenuOpen(false);
            setMobileDomesticOpen(false);
            onSelectTab('home', 'top');
          }}
          aria-label="Vishwadarshini home"
          className="inline-flex items-center gap-2.5 sm:gap-3 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D97706]"
        >
          <img
            src="/assets/aistudio/LOGO_02007772.png"
            alt="Vishwa Darshini Travel Agency"
            className="h-[58px] sm:h-[72px] w-auto object-contain shrink-0"
          />
          <span className="relative inline-block font-display text-[19px] sm:text-[22px] lg:text-[25px] font-bold tracking-[0.02em] whitespace-nowrap">
            <span
              aria-hidden="true"
              className="block text-[#00155A] [text-shadow:1px_1px_0_#0A21B0,2px_2px_0_#012390,3px_3px_0_#00155A,4px_4px_7px_rgba(0,15,70,0.34)] select-none"
            >
              VISHWADARSHINI
            </span>
            <span className="absolute inset-0 block bg-gradient-to-r from-[#0F2BD6] from-5% via-[#2563EB] via-52% to-[#FBB019] bg-clip-text text-transparent">
              VISHWADARSHINI
            </span>
          </span>
        </button>

        {/* Zone 2: Single-line tour nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-5 xl:gap-7 text-[13.5px] font-medium"
        >
          <button
            type="button"
            onClick={() => onSelectTab('about-us')}
            className={linkClass(activeTab === 'about-us')}
          >
            About Us
          </button>

          {/* Domestic Tours Dropdown */}
          <div
            ref={desktopDropdownRef}
            className="relative"
            onMouseEnter={() => setDomesticMenuOpen(true)}
            onMouseLeave={() => setDomesticMenuOpen(false)}
          >
            <button
              type="button"
              aria-expanded={domesticMenuOpen}
              aria-haspopup="menu"
              onClick={() => setDomesticMenuOpen((open) => !open)}
              className={`${linkClass(activeTab === 'domestic-tours')} inline-flex items-center gap-1`}
            >
              <span>Domestic Tours</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${
                  domesticMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {domesticMenuOpen && (
              <div
                role="menu"
                aria-label="Domestic tour categories"
                className="absolute left-0 top-full pt-2.5 z-50 w-56"
              >
                <div className="bg-white border border-[#CBD5E1] rounded-[14px] shadow-[0_14px_30px_-8px_rgba(0,15,70,0.25)] py-2">
                  {DOMESTIC_MENU_ITEMS.map((item) => {
                    const isSelected = activeTab === 'domestic-tours' && activeDomesticType === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleChooseDomestic(item.id)}
                        className={`w-full text-left px-4 py-2.5 text-[13.5px] transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#FBB019] text-[#0E131F] font-semibold'
                            : 'text-black hover:bg-[#FEF3C7]/70 font-medium'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                  <div className="my-1.5 border-t border-[#E2E5EB]" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => handleChooseDomestic('All Domestic')}
                    className={`w-full text-left px-4 py-2 text-[13px] transition-colors cursor-pointer ${
                      activeTab === 'domestic-tours' && activeDomesticType === 'All Domestic'
                        ? 'text-[#92400E] font-semibold bg-[#FEF3C7]'
                        : 'text-[#334155] hover:text-black hover:bg-[#FEF3C7]/70 font-medium'
                    }`}
                  >
                    All Domestic Tours
                  </button>
                </div>
              </div>
            )}
          </div>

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
            onClick={() => onSelectTab('gallery')}
            className={linkClass(activeTab === 'gallery')}
          >
            Gallery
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
            className="px-5 py-2.5 text-[13px] font-semibold text-[#0E131F] bg-[#FBB019] hover:bg-[#E59D0A] rounded-[12px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] tabular-nums"
          >
            {bookingCount > 0 ? `Tour Cart (${bookingCount})` : 'Tour Cart'}
          </button>
        </div>
      </div>

      {/* Mobile & tablet scrollable tab strip */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden border-t border-[#E2E5EB] px-5 py-2.5 flex items-center gap-6 overflow-x-auto text-[13px] font-medium"
      >
        <button
          type="button"
          onClick={() => {
            setMobileDomesticOpen(false);
            onSelectTab('about-us');
          }}
          className={linkClass(activeTab === 'about-us')}
        >
          About Us
        </button>
        <button
          type="button"
          aria-expanded={mobileDomesticOpen}
          onClick={() => setMobileDomesticOpen((open) => !open)}
          className={`${linkClass(activeTab === 'domestic-tours')} inline-flex items-center gap-1`}
        >
          <span>Domestic Tours</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform duration-150 ${
              mobileDomesticOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileDomesticOpen(false);
            onSelectTab('international-tours');
          }}
          className={linkClass(activeTab === 'international-tours')}
        >
          International Tours
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileDomesticOpen(false);
            onSelectTab('home', 'group-inquiry');
          }}
          className={linkClass(false)}
        >
          Private Tours
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileDomesticOpen(false);
            onSelectTab('gallery');
          }}
          className={linkClass(activeTab === 'gallery')}
        >
          Gallery
        </button>
        <button
          type="button"
          onClick={() => {
            setMobileDomesticOpen(false);
            onSelectTab('agent-login');
          }}
          className={linkClass(activeTab === 'agent-login')}
        >
          {agentLabel}
        </button>
      </nav>

      {/* Mobile Domestic Tours Sub-Menu */}
      {mobileDomesticOpen && (
        <div className="lg:hidden border-t border-[#E2E5EB] bg-white px-5 py-3 grid grid-cols-2 gap-2">
          {DOMESTIC_MENU_ITEMS.map((item) => {
            const isSelected = activeTab === 'domestic-tours' && activeDomesticType === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleChooseDomestic(item.id)}
                className={`text-left px-3 py-2 rounded-[10px] text-[13px] transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#FBB019] text-[#0E131F] font-semibold'
                    : 'bg-[#F4F5F7] text-black hover:bg-[#FEF3C7] font-medium'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => handleChooseDomestic('All Domestic')}
            className="col-span-2 text-center px-3 py-2 rounded-[10px] border border-[#CBD5E1] text-[13px] font-semibold text-black hover:bg-[#F4F5F7] cursor-pointer"
          >
            All Domestic Tours
          </button>
        </div>
      )}
    </header>
  );
}
