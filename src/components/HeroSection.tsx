import { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { TOURS, Tour } from '../data/tours';
import { ResilientImage } from './ResilientImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroSectionProps {
  onSelectTour: (tour: Tour) => void;
}

// Curated mix of domestic and international scenes for the static hero carousel
const SHOWCASE_TOURS = [
  ...TOURS.filter((t) => t.region === 'India').slice(0, 6),
  ...TOURS.filter((t) => t.region === 'Worldwide').slice(0, 4),
];

export function HeroSection({ onSelectTour }: HeroSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const totalSlides = SHOWCASE_TOURS.length;
  const activeTour = SHOWCASE_TOURS[currentIndex];

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  return (
    <section
      id="top"
      className="pt-6 pb-4 lg:pt-8 lg:pb-6"
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') handlePrev();
        if (e.key === 'ArrowRight') handleNext();
      }}
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        {/* Static Tour Image Showcase with Left / Right Arrows */}
        <div className="relative w-full">
          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous image"
            className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-[#FBB019] text-[#0E131F] border border-[#0E131F]/15 shadow-[0_8px_22px_-6px_rgba(0,15,70,0.48)] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next image"
            className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-10 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/95 hover:bg-[#FBB019] text-[#0E131F] border border-[#0E131F]/15 shadow-[0_8px_22px_-6px_rgba(0,15,70,0.48)] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
          >
            <ChevronRight className="w-6 h-6" />
          </button>

          <button
            type="button"
            onClick={() => onSelectTour(activeTour)}
            className="group relative block w-full h-[300px] sm:h-[380px] lg:h-[440px] rounded-[24px] overflow-hidden border border-[#0E131F]/20 bg-[#0E131F] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] shadow-[0_14px_32px_-12px_rgba(0,21,90,0.48)]"
          >
            <ResilientImage
              key={activeTour.id}
              src={activeTour.image}
              alt={activeTour.imageAlt}
              title={activeTour.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#0E131F]/90 via-[#0E131F]/25 to-transparent"
            />

            <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2 text-[12.5px] font-semibold">
              <span className="text-white/95">
                {activeTour.region === 'India' ? 'Domestic' : 'International'} · {currentIndex + 1} / {totalSlides}
              </span>
              <span className="font-mono text-[#FCD34D] tabular-nums">
                Rs. {activeTour.pricePerPerson.toLocaleString('en-IN')}
              </span>
            </div>

            <div className="absolute bottom-5 left-5 right-5 sm:bottom-6 sm:left-7 sm:right-7">
              <p className="text-[13px] font-medium text-white/85 mb-1">
                {activeTour.city}, {activeTour.country} · {activeTour.durationLabel}
              </p>
              <div className="flex items-end justify-between gap-3">
                <h2 className="font-display text-[22px] sm:text-[28px] lg:text-[32px] font-bold text-white leading-[1.12] tracking-[-0.02em] line-clamp-2">
                  {activeTour.title}
                </h2>
                <span className="w-10 h-10 rounded-[12px] bg-white/15 group-hover:bg-[#FCD34D] text-white group-hover:text-[#0E131F] flex items-center justify-center shrink-0 transition-colors">
                  <ArrowUpRight className="w-5 h-5" />
                </span>
              </div>
            </div>
          </button>
        </div>

        {/* Slide Indicator Dots & Install Button */}
        <div className="mt-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose featured picture">
            {SHOWCASE_TOURS.map((tour, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={tour.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`View ${tour.title}`}
                  onClick={() => setCurrentIndex(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    isActive
                      ? 'w-7 bg-[#FBB019]'
                      : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                />
              );
            })}
          </div>

          <div className="flex justify-end empty:hidden">
            <PWAInstallButton />
          </div>
        </div>
      </div>
    </section>
  );
}
