import { ArrowRight, RotateCcw } from 'lucide-react';
import { TOURS, TourCategory, TourFormat } from '../data/tours';
import { ResilientImage } from './ResilientImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroSectionProps {
  selectedCategory: TourCategory;
  selectedFormat: TourFormat;
  selectedGuests: number;
  onCategoryChange: (category: TourCategory) => void;
  onFormatChange: (format: TourFormat) => void;
  onGuestsChange: (guests: number) => void;
  onResetFilters: () => void;
  onOpenAllTours: () => void;
  matchingCount: number;
}

const CATEGORIES: TourCategory[] = [
  'All Tours',
  'Cultural & Heritage',
  'Fjord & Coastal',
  'Mountain & Alpine',
  'Desert & Astronomy',
];

const FORMATS: TourFormat[] = ['All Durations', 'Day Tours', 'Multi-Day Tours'];

export function HeroSection({
  selectedCategory,
  selectedFormat,
  selectedGuests,
  onCategoryChange,
  onFormatChange,
  onGuestsChange,
  onResetFilters,
  onOpenAllTours,
  matchingCount,
}: HeroSectionProps) {
  const hasActiveFilter =
    selectedCategory !== 'All Tours' || selectedFormat !== 'All Durations' || selectedGuests > 1;

  const scrollToTours = () => {
    document.getElementById('tours')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="pt-10 pb-14 lg:pt-14 lg:pb-20 border-b border-white/15">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Full-Width Train-Window Scrolling Image Marquee */}
        <div className="relative rounded-[28px] bg-[#041A47] border-2 border-amber-300/65 shadow-[0_18px_48px_rgba(2,12,38,0.65),inset_0_2px_0_rgba(255,255,255,0.22),inset_0_-2px_0_rgba(255,255,255,0.12)] p-3 sm:p-4 lg:p-5 overflow-hidden">
          {/* Top & Bottom Carriage Trim Stripes */}
          <div className="h-[3px] w-full rounded-full bg-gradient-to-r from-amber-300/30 via-amber-300/80 to-amber-300/30 mb-3 sm:mb-4 pointer-events-none" />

          <div className="relative h-[300px] sm:h-[380px] lg:h-[420px] overflow-hidden rounded-[22px]">
            <div className="flex h-full w-max animate-hero-marquee">
              {[...TOURS, ...TOURS].map((tour, idx) => (
                <div
                  key={`${tour.id}-${idx}`}
                  aria-hidden={idx >= TOURS.length}
                  className="relative h-full w-[290px] sm:w-[370px] lg:w-[430px] shrink-0 pr-4 sm:pr-5"
                >
                  {/* Outer Metallic Train Window Bezel */}
                  <div className="relative w-full h-full rounded-[30px] sm:rounded-[34px] p-[5px] sm:p-[6px] bg-gradient-to-b from-slate-200/85 via-blue-100/55 to-slate-300/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.7),0_8px_22px_rgba(2,12,38,0.6)]">
                    {/* Inner Dark Rubber Window Gasket */}
                    <div className="relative w-full h-full rounded-[25px] sm:rounded-[28px] overflow-hidden bg-[#031233] border-[6px] sm:border-[8px] border-[#071530] shadow-[inset_0_6px_18px_rgba(0,0,0,0.65)]">
                      <ResilientImage
                        src={tour.image}
                        alt={tour.imageAlt}
                        title={tour.title}
                        className="w-full h-full object-cover"
                      />

                      {/* Classic Upper Vent / Transom Divider Line */}
                      <div className="absolute inset-x-0 top-[15%] h-[5px] bg-gradient-to-b from-[#071530]/85 via-slate-300/55 to-[#071530]/85 border-y border-black/40 pointer-events-none" />

                      {/* Subtle Train Glass Reflection Sheen */}
                      <div className="absolute inset-0 bg-gradient-to-br from-white/16 via-transparent to-black/15 pointer-events-none" />
                      <div className="absolute -inset-y-6 left-6 w-16 rotate-12 bg-gradient-to-r from-transparent via-white/12 to-transparent pointer-events-none" />

                      {/* Bottom Caption Gradient & Text */}
                      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />
                      <div className="absolute bottom-4 left-5 right-5 sm:bottom-5 sm:left-6 sm:right-6">
                        <p className="text-[12px] font-medium text-white/90 mb-0.5">
                          {tour.city}, {tour.country}
                        </p>
                        <p className="font-display text-[20px] font-medium text-white leading-snug line-clamp-1">
                          {tour.title}
                        </p>
                      </div>

                      {/* Inner Window Shadow Frame */}
                      <div className="absolute inset-0 rounded-[19px] sm:rounded-[20px] shadow-[inset_0_0_24px_rgba(0,0,0,0.45)] pointer-events-none" />
                    </div>

                    {/* Subtle Corner Rivets on Window Frame */}
                    <span aria-hidden="true" className="absolute top-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-slate-900/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] pointer-events-none" />
                    <span aria-hidden="true" className="absolute top-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-slate-900/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] pointer-events-none" />
                    <span aria-hidden="true" className="absolute bottom-2.5 left-2.5 w-1.5 h-1.5 rounded-full bg-slate-900/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] pointer-events-none" />
                    <span aria-hidden="true" className="absolute bottom-2.5 right-2.5 w-1.5 h-1.5 rounded-full bg-slate-900/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.6)] pointer-events-none" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="h-[3px] w-full rounded-full bg-gradient-to-r from-amber-300/30 via-amber-300/80 to-amber-300/30 mt-3 sm:mt-4 pointer-events-none" />
        </div>

        {/* Action Row Directly Below Scrolling Images */}
        <div className="mt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onOpenAllTours}
              className="inline-flex items-center gap-2.5 px-6 py-3 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 text-white text-[14px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <span>Browse All Tours</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <a
              href="#group-inquiry"
              className="text-[14px] font-semibold text-white hover:text-blue-200 underline underline-offset-4 decoration-white/60 hover:decoration-white transition-colors whitespace-nowrap shrink-0 py-2"
            >
              Book a Private Group
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-4 text-[13px] text-blue-100">
              <span>Multi-Day Tours from Rs. 21,500</span>
              <span aria-hidden="true">·</span>
              <span>Instant Seat Confirmation</span>
            </div>
            <PWAInstallButton />
          </div>
        </div>

        {/* Full-Width Tour Finder Strip */}
        <div className="mt-8 bg-[#0A3590] border border-white/15 rounded-xl p-5 lg:p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 items-end">
            <div>
              <label htmlFor="tour-category" className="block text-[12px] font-semibold text-blue-100 mb-2">
                Tour Category
              </label>
              <select
                id="tour-category"
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value as TourCategory)}
                className="w-full h-11 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[14px] font-medium text-white focus:outline-none focus:border-white"
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category} className="bg-[#052059] text-white">
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tour-duration" className="block text-[12px] font-semibold text-blue-100 mb-2">
                Tour Duration
              </label>
              <select
                id="tour-duration"
                value={selectedFormat}
                onChange={(e) => onFormatChange(e.target.value as TourFormat)}
                className="w-full h-11 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[14px] font-medium text-white focus:outline-none focus:border-white"
              >
                {FORMATS.map((format) => (
                  <option key={format} value={format} className="bg-[#052059] text-white">
                    {format}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tour-guests" className="block text-[12px] font-semibold text-blue-100 mb-2">
                Seats Needed
              </label>
              <select
                id="tour-guests"
                value={selectedGuests}
                onChange={(e) => onGuestsChange(Number(e.target.value))}
                className="w-full h-11 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[14px] font-medium text-white focus:outline-none focus:border-white"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                  <option key={n} value={n} className="bg-[#052059] text-white">
                    {n} {n === 1 ? 'Traveler' : 'Travelers'}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={scrollToTours}
                className="flex-1 h-11 px-5 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 text-white text-[14px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white tabular-nums"
              >
                Find {matchingCount} {matchingCount === 1 ? 'Tour' : 'Tours'}
              </button>
              {hasActiveFilter && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  aria-label="Reset tour filters"
                  className="h-11 px-3.5 bg-[#052059] border border-white/20 hover:border-white/40 text-blue-100 hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Clean Tabular Tour Operator Metrics */}
          <div className="mt-5 pt-5 border-t border-white/15 grid grid-cols-2 lg:grid-cols-4 gap-4 text-[13px]">
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-medium text-white tabular-nums">{TOURS.length}</span>
              <span className="text-blue-100">India &amp; Worldwide Tours</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-medium text-white tabular-nums">Max 10</span>
              <span className="text-blue-100">Guests per Guide</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-medium text-white tabular-nums">48 Hours</span>
              <span className="text-blue-100">Free Rescheduling</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-mono font-medium text-white tabular-nums">100%</span>
              <span className="text-blue-100">Vetted Local Specialists</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
