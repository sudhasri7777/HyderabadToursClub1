import { AppTab } from './Navbar';

interface FooterProps {
  onSelectTab: (tab: AppTab, sectionId?: string) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="border-t border-slate-200 bg-white py-12">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab('home', 'top')}
            className="font-display text-[24px] font-semibold tracking-tight text-slate-900 cursor-pointer"
          >
            Hyderabad Tours Club
          </button>
          <p className="text-[13px] text-slate-500 mt-1">
            Hyderabad · Kochi · Colombo — Guided Small-Group &amp; Private Tours
          </p>
        </div>

        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-6 text-[13px] font-medium text-slate-600">
          <button type="button" onClick={() => onSelectTab('home', 'tours')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Guided Tours
          </button>
          <button type="button" onClick={() => onSelectTab('all-tours')} className="hover:text-slate-900 transition-colors cursor-pointer">
            All Tours
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'guides')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Our Guides
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'reviews')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Reviews
          </button>
          <button type="button" onClick={() => onSelectTab('home', 'group-inquiry')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Private Tours
          </button>
          <button type="button" onClick={() => onSelectTab('drive')} className="hover:text-slate-900 transition-colors cursor-pointer">
            Google Drive
          </button>
        </nav>

        <p className="text-[12px] text-slate-500">
          © 2027 Hyderabad Tours Club. Free 48-hour rescheduling on all departures.
        </p>
      </div>
    </footer>
  );
}
