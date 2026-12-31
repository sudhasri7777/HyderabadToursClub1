import { AppTab } from './Navbar';

interface FooterProps {
  onSelectTab: (tab: AppTab, sectionId?: string) => void;
}

export function Footer({ onSelectTab }: FooterProps) {
  return (
    <footer className="border-t-2 border-[#D97706]/30 bg-[#FEF3C7] py-14 text-[#0E131F]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-[#D97706]/25">
          {/* Brand & Offices */}
          <div className="md:col-span-5">
            <button
              type="button"
              onClick={() => onSelectTab('home', 'top')}
              className="inline-flex items-center gap-3 font-display text-[22px] font-bold tracking-[-0.02em] text-[#0E131F] cursor-pointer"
            >
              <img
                src="/assets/aistudio/LOGO_02007772.png"
                alt="Vishwadarshini logo"
                className="h-16 sm:h-[72px] w-auto object-contain rounded-[10px] bg-white p-1 shrink-0"
              />
              <span>Vishwadarshini</span>
            </button>
            <p className="text-[13.5px] leading-[1.6] text-[#334155] mt-3 max-w-sm">
              Small-group and private guided tours across India and worldwide, coordinated from our desks in Hyderabad, Kochi, and Colombo.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3">
            <p className="text-[12.5px] font-bold text-[#92400E] mb-3.5">
              Quick Links
            </p>
            <nav aria-label="Footer navigation" className="grid grid-cols-1 gap-2.5 text-[13.5px] font-medium text-[#0E131F]">
              <button type="button" onClick={() => onSelectTab('about-us')} className="text-left hover:text-[#B45309] transition-colors cursor-pointer">
                About Us
              </button>
              <button type="button" onClick={() => onSelectTab('domestic-tours')} className="text-left hover:text-[#B45309] transition-colors cursor-pointer">
                Domestic Tours (14)
              </button>
              <button type="button" onClick={() => onSelectTab('international-tours')} className="text-left hover:text-[#B45309] transition-colors cursor-pointer">
                International Tours (12)
              </button>
              <button type="button" onClick={() => onSelectTab('home', 'group-inquiry')} className="text-left hover:text-[#B45309] transition-colors cursor-pointer">
                Private Tour Request
              </button>
              <button type="button" onClick={() => onSelectTab('gallery')} className="text-left hover:text-[#B45309] transition-colors cursor-pointer">
                Photo Gallery
              </button>
              <button type="button" onClick={() => onSelectTab('agent-login')} className="text-left hover:text-[#B45309] transition-colors cursor-pointer">
                Agent Login / Partner Hub
              </button>
            </nav>
          </div>

          {/* Key Traveler Info */}
          <div className="md:col-span-4">
            <p className="text-[12.5px] font-bold text-[#92400E] mb-3.5">
              Good to Know
            </p>
            <ul className="space-y-2.5 text-[13.5px] text-[#334155]">
              <li>Small groups capped at 10 guests per guide</li>
              <li>Free date rescheduling up to 48 hours before departure</li>
              <li>Transparent INR (Rs.) per-person pricing on every tour</li>
              <li>Custom private itineraries replied to within 24 hours</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[12px] text-[#475569]">
          <p>© 2027 Vishwadarshini. All rights reserved.</p>
          <p>Hyderabad · Kochi · Colombo</p>
        </div>
      </div>
    </footer>
  );
}
