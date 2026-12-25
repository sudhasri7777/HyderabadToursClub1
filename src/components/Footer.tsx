import { AppTab } from './Navbar';

interface FooterProps {
  onSelectTab: (tab: AppTab, sectionId?: string) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="border-t border-[#E2E5EB] bg-white py-14">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab('home', 'top')}
            className="inline-flex items-center gap-3 font-display text-[22px] font-bold tracking-[-0.02em] text-[#0E131F] cursor-pointer"
          >
            <img
              src="/assets/aistudio/Hyderabad_Charminar_Travel_Emblem_f40dbe93.png"
              alt="Hyderabad Tours Club emblem"
              className="w-16 h-16 sm:w-[68px] sm:h-[68px] rounded-full object-cover ring-2 ring-[#E2E5EB] shrink-0"
            />
            <span>Hyderabad Tours Club</span>
          </button>
          <p className="text-[13px] text-[#475569] mt-2">
            Hyderabad · Kochi · Colombo — Small-Group &amp; Private Guided Tours
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-[13px] font-medium text-[#334155]">
          <button type="button" onClick={() => onSelectTab('home', 'tours')} className="hover:text-[#0F2BD6] transition-colors cursor-pointer">
            Guided Tours
          </button>
          <button type="button" onClick={() => onSelectTab('all-tours')} className="hover:text-[#0F2BD6] transition-colors cursor-pointer">
            All Tours
          </button>
          <button type="button" onClick={() => onSelectTab('gallery')} className="hover:text-[#0F2BD6] transition-colors cursor-pointer">
            Gallery
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'guides')} className="hover:text-[#0F2BD6] transition-colors cursor-pointer">
            Our Guides
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'reviews')} className="hover:text-[#0F2BD6] transition-colors cursor-pointer">
            Reviews
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'group-inquiry')} className="hover:text-[#0F2BD6] transition-colors cursor-pointer">
            Private Tours
          </button>
          <button type="button" onClick={() => onSelectTab('agent-login')} className="hover:text-[#0F2BD6] transition-colors cursor-pointer">
            Agent Login
          </button>
        </nav>

        <p className="text-[12px] text-[#64748B]">
          © 2027 Hyderabad Tours Club. Free 48-hour rescheduling on all departures.
        </p>
      </div>
    </footer>
  );
}
