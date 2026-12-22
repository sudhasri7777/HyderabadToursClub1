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
        {/* Full-Width Scrolling Image Marquee */}
        <div className="relative h-[320px] sm:h-[400px] lg:h-[440px] rounded-2xl overflow-hidden">
          <div className="flex h-full w-max animate-hero-marquee">
            {[...TOURS, ...TOURS].map((tour, idx) => (
              <div
                key={`${tour.id}-${idx}`}
                aria-hidden={idx >= TOURS.length}
                className="relative h-full w-[280px] sm:w-[360px] lg:w-[420px] shrink-0 pr-3"
              >
                <div className="relative w-full h-full overflow-hidden rounded-2xl bg-[#052059] border border-white/20">
                  <ResilientImage
                    src={tour.image}
                    alt={tour.imageAlt}
                    title={tour.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-5 left-5 right-5">
                    <p className="text-[12px] font-medium text-white/85 mb-0.5">
                      {tour.city}, {tour.country}
                    </p>
                    <p className="font-display text-[20px] font-medium text-white leading-snug line-clamp-1">
                      {tour.title}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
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
