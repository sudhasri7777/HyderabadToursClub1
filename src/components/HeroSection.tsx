import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, RotateCcw } from 'lucide-react';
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

const SPOTLIGHT_TOURS = TOURS.slice(0, 4);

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
  const [activeIndex, setActiveIndex] = useState(0);
  const featured = SPOTLIGHT_TOURS[activeIndex] ?? TOURS[0];

  const hasActiveFilter =
    selectedCategory !== 'All Tours' || selectedFormat !== 'All Durations' || selectedGuests > 1;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SPOTLIGHT_TOURS.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  const scrollToTours = () => {
    document.getElementById('tours')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="top" className="pt-6 pb-10 lg:pt-8 lg:pb-14">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-4">
        {/* Top Row: Asymmetric Hero Bento Mosaic */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Primary Typographic Statement Tile */}
          <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[26px] p-7 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[380px] lg:min-h-[460px]">
            <div>
              <p className="text-[13px] font-medium text-[#0F2BD6] mb-5">
                Hyderabad · Kochi · Colombo · Worldwide Departures
              </p>
              <h1 className="font-display text-[40px] sm:text-[52px] lg:text-[62px] font-bold text-[#0E131F] tracking-[-0.03em] leading-[1.02] text-balance max-w-2xl">
                Small-group journeys built for curious travelers
              </h1>
              <p className="text-[15.5px] sm:text-[16.5px] leading-[1.65] text-[#475569] max-w-xl mt-5">
                Explore {TOURS.length} handcrafted itineraries led by resident scholars and certified local specialists—never more than 10 guests per guide, with 48-hour free rescheduling.
              </p>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenAllTours}
                className="inline-flex items-center gap-2.5 px-7 py-3.5 bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[14px] font-semibold rounded-[14px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6]"
              >
                <span>Browse All Tours</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#group-inquiry"
                className="inline-flex items-center px-5 py-3.5 bg-[#F4F5F7] hover:bg-[#E7EAF0] text-[#0E131F] text-[14px] font-semibold rounded-[14px] transition-colors whitespace-nowrap shrink-0"
              >
                Request Private Tour
              </a>
              <PWAInstallButton />
            </div>
          </div>

          {/* Interactive Spotlight Photo Bento Tile */}
          <div className="lg:col-span-5 relative rounded-[26px] overflow-hidden border border-[#E2E5EB] bg-[#0E131F] min-h-[360px] lg:min-h-[460px] flex flex-col justify-between group">
            <ResilientImage
              key={featured.id}
              src={featured.image}
              alt={featured.imageAlt}
              title={featured.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0E131F]/92 via-[#0E131F]/35 to-[#0E131F]/30"
            />

            {/* Top Overlay Label */}
            <div className="relative z-10 p-6 sm:p-7 flex items-center justify-between gap-4">
              <span className="text-[12.5px] font-medium text-white/90">
                Spotlight · 0{activeIndex + 1} / 0{SPOTLIGHT_TOURS.length}
              </span>
              <span className="font-mono text-[12.5px] font-semibold text-[#FCD34D] tabular-nums">
                Rs. {featured.pricePerPerson.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Bottom Caption + Quick Switcher */}
            <div className="relative z-10 p-6 sm:p-7 space-y-5">
              <div>
                <p className="text-[12.5px] font-medium text-white/80 mb-1.5">
                  {featured.city}, {featured.country} · {featured.durationLabel}
                </p>
                <h2 className="font-display text-[28px] sm:text-[32px] font-semibold text-white leading-[1.08] tracking-[-0.02em] text-balance">
                  {featured.title}
                </h2>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/20">
                <div className="flex items-center gap-1.5" role="group" aria-label="Spotlight departures">
                  {SPOTLIGHT_TOURS.map((tour, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={tour.id}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`Preview ${tour.title}`}
                        className={`h-8 px-2.5 rounded-[10px] font-mono text-[12px] font-semibold transition-colors cursor-pointer tabular-nums ${
                          isActive
                            ? 'bg-white text-[#0E131F]'
                            : 'bg-white/15 text-white/85 hover:bg-white/25'
                        }`}
                      >
                        0{idx + 1}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={scrollToTours}
                  className="inline-flex items-center gap-1 text-[13px] font-semibold text-white hover:text-[#FCD34D] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Explore</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Middle Row: Bold Cobalt Key Metrics Tile + Interactive Finder Bento Tile */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Bold Electric Cobalt Metrics Tile */}
          <div className="lg:col-span-4 bg-[#0F2BD6] text-white rounded-[26px] p-6 sm:p-7 grid grid-cols-2 gap-x-5 gap-y-6">
            <div>
              <p className="font-display text-[32px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                {TOURS.length}
              </p>
              <p className="text-[12.5px] text-white/80 mt-1.5">
                India &amp; Worldwide Tours
              </p>
            </div>
            <div>
              <p className="font-display text-[32px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                Max 10
              </p>
              <p className="text-[12.5px] text-white/80 mt-1.5">
                Guests per Guide
              </p>
            </div>
            <div>
              <p className="font-display text-[26px] font-bold leading-none tracking-[-0.03em] tabular-nums">
                48 hrs
              </p>
              <p className="text-[12.5px] text-white/80 mt-1.5">
                Free Rescheduling
              </p>
            </div>
            <div>
              <p className="font-display text-[26px] font-bold leading-none tracking-[-0.03em] text-[#FCD34D] tabular-nums">
                21.5k+
              </p>
              <p className="text-[12.5px] text-white/80 mt-1.5">
                Starting Rate (Rs.)
              </p>
            </div>
          </div>

          {/* Crisp White Finder Bento Tile */}
          <div className="lg:col-span-8 bg-white border border-[#E2E5EB] rounded-[26px] p-6 sm:p-7 flex flex-col justify-center">
            <p className="text-[12.5px] font-semibold text-[#0E131F] mb-4">
              Quick Departure Finder
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-end">
              <div>
                <label htmlFor="tour-category" className="block text-[12px] font-medium text-[#475569] mb-1.5">
                  Tour Category
                </label>
                <select
                  id="tour-category"
                  value={selectedCategory}
                  onChange={(e) => onCategoryChange(e.target.value as TourCategory)}
                  className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[13.5px] font-medium text-[#0E131F] focus:outline-none focus:border-[#0F2BD6]"
                >
                  {CATEGORIES.map((category) => (
                    <option key={category} value={category} className="bg-white text-[#0E131F]">
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tour-duration" className="block text-[12px] font-medium text-[#475569] mb-1.5">
                  Tour Duration
                </label>
                <select
                  id="tour-duration"
                  value={selectedFormat}
                  onChange={(e) => onFormatChange(e.target.value as TourFormat)}
                  className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[13.5px] font-medium text-[#0E131F] focus:outline-none focus:border-[#0F2BD6]"
                >
                  {FORMATS.map((format) => (
                    <option key={format} value={format} className="bg-white text-[#0E131F]">
                      {format}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tour-guests" className="block text-[12px] font-medium text-[#475569] mb-1.5">
                  Seats Needed
                </label>
                <select
                  id="tour-guests"
                  value={selectedGuests}
                  onChange={(e) => onGuestsChange(Number(e.target.value))}
                  className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[13.5px] font-medium text-[#0E131F] focus:outline-none focus:border-[#0F2BD6]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n} className="bg-white text-[#0E131F]">
                      {n} {n === 1 ? 'Traveler' : 'Travelers'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={scrollToTours}
                  className="flex-1 h-11 px-4 bg-[#0E131F] hover:bg-[#0F2BD6] text-white text-[13.5px] font-semibold rounded-[12px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6] tabular-nums"
                >
                  Find {matchingCount} {matchingCount === 1 ? 'Tour' : 'Tours'}
                </button>
                {hasActiveFilter && (
                  <button
                    type="button"
                    onClick={onResetFilters}
                    aria-label="Reset tour filters"
                    className="h-11 px-3 bg-[#F4F5F7] border border-[#E2E5EB] hover:border-[#0E131F] text-[#334155] hover:text-[#0E131F] rounded-[12px] transition-colors cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Strip: 4 Compact Bento Destination Quick-Select Tiles */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {SPOTLIGHT_TOURS.map((tour, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={tour.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                className={`group text-left rounded-[20px] p-3 border transition-colors flex items-center gap-3.5 cursor-pointer ${
                  isActive
                    ? 'bg-[#0E131F] border-[#0E131F] text-white'
                    : 'bg-white border-[#E2E5EB] hover:border-[#0F2BD6]/45 text-[#0E131F]'
                }`}
              >
                <div className="w-14 h-14 rounded-[12px] overflow-hidden shrink-0 bg-[#E2E5EB]">
                  <ResilientImage
                    src={tour.image}
                    alt={tour.imageAlt}
                    title={tour.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className={`text-[11.5px] font-medium truncate ${isActive ? 'text-[#FCD34D]' : 'text-[#64748B]'}`}>
                    {tour.city} · {tour.durationLabel}
                  </p>
                  <p className="font-display text-[15.5px] font-semibold leading-tight truncate mt-0.5">
                    {tour.title}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
