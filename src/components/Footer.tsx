import { AppTab } from './Navbar';

interface FooterProps {
  onSelectTab: (tab: AppTab, sectionId?: string) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="border-t border-white/15 bg-[#001B73] py-12">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab('home', 'top')}
            className="inline-flex items-center gap-2.5 font-display text-[24px] font-semibold tracking-tight text-white cursor-pointer"
          >
            <img
              src="/assets/aistudio/Hyderabad_Charminar_Travel_Emblem_f40dbe93.png"
              alt="Hyderabad Tours Club emblem"
              className="w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-full object-cover shrink-0"
            />
            <span>Hyderabad Tours Club</span>
          </button>
          <p className="text-[13px] text-blue-100 mt-1">
            Hyderabad · Kochi · Colombo — Guided Small-Group &amp; Private Tours
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-[13px] font-medium text-blue-100">
          <button type="button" onClick={() => onSelectTab('home', 'tours')} className="hover:text-white transition-colors cursor-pointer">
            Guided Tours
          </button>
          <button type="button" onClick={() => onSelectTab('all-tours')} className="hover:text-white transition-colors cursor-pointer">
            All Tours
          </button>
          <button type="button" onClick={() => onSelectTab('gallery')} className="hover:text-white transition-colors cursor-pointer">
            Gallery
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'guides')} className="hover:text-white transition-colors cursor-pointer">
            Our Guides
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'reviews')} className="hover:text-white transition-colors cursor-pointer">
            Reviews
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'group-inquiry')} className="hover:text-white transition-colors cursor-pointer">
            Private Tours
          </button>
          <button type="button" onClick={() => onSelectTab('agent-login')} className="hover:text-white transition-colors cursor-pointer">
            Agent Login
          </button>
        </nav>

        <p className="text-[12px] text-blue-100/80">
          © 2027 Hyderabad Tours Club. Free 48-hour rescheduling on all departures.
        </p>
      </div>
    </footer>
  );
}
