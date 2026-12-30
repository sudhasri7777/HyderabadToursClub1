import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { TOURS, Tour } from '../data/tours';
import { ResilientImage } from './ResilientImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeroSectionProps {
  onOpenDomesticTours: () => void;
  onOpenInternationalTours: () => void;
  onSelectTour: (tour: Tour) => void;
}

const SPOTLIGHT_TOURS = TOURS.slice(0, 4);

const INDIA_COUNT = TOURS.filter((tour) => tour.region === 'India').length;
const WORLDWIDE_COUNT = TOURS.filter((tour) => tour.region === 'Worldwide').length;
const MIN_PRICE = Math.min(...TOURS.map((tour) => tour.pricePerPerson));
const MAX_PRICE = Math.max(...TOURS.map((tour) => tour.pricePerPerson));

export function HeroSection({
  onOpenDomesticTours,
  onOpenInternationalTours,
  onSelectTour,
}: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const featured = SPOTLIGHT_TOURS[activeIndex] ?? TOURS[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + SPOTLIGHT_TOURS.length) % SPOTLIGHT_TOURS.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % SPOTLIGHT_TOURS.length);
  };

  return (
    <section id="top" className="pt-6 pb-8 lg:pt-8 lg:pb-12">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-4">
        {/* Primary 2-Column Hero */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left: Clear Headline, Summary & Direct Choices */}
          <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[26px] p-7 sm:p-10 lg:p-12 flex flex-col justify-between">
            <div>
              <p className="text-[13px] font-semibold text-[#0F2BD6] mb-4">
                Hyderabad · Kochi · Colombo · Guided Group Travel
              </p>
              <h1 className="font-display text-[38px] sm:text-[50px] lg:text-[58px] font-bold text-[#0E131F] tracking-[-0.03em] leading-[1.04] text-balance max-w-2xl">
                Simple, guided tours across India and worldwide
              </h1>
              <p className="text-[16px] leading-[1.65] text-[#475569] max-w-xl mt-5">
                Choose from {INDIA_COUNT} domestic India circuits and {WORLDWIDE_COUNT} international departures. Every trip includes stays, private local transport, guided sightseeing, and clear Rs. per-person pricing.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenDomesticTours}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[14px] font-semibold rounded-[12px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6] tabular-nums"
                >
                  <span>Domestic Tours ({INDIA_COUNT})</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenInternationalTours}
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#F4F5F7] hover:bg-[#E7EAF0] text-[#0E131F] text-[14px] font-semibold rounded-[12px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
                >
                  <span>International Tours ({WORLDWIDE_COUNT})</span>
                </button>
                <PWAInstallButton />
              </div>
            </div>

            {/* Quiet Key Facts Divider Row */}
            <div className="mt-10 pt-6 border-t border-[#E2E5EB] grid grid-cols-3 gap-4">
              <div>
                <p className="font-display text-[20px] sm:text-[22px] font-bold text-[#0E131F] tabular-nums">
                  Max 10
                </p>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Guests per guide
                </p>
              </div>
              <div>
                <p className="font-display text-[20px] sm:text-[22px] font-bold text-[#0E131F] tabular-nums">
                  48 hrs
                </p>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Free rescheduling
                </p>
              </div>
              <div>
                <p className="font-display text-[20px] sm:text-[22px] font-bold text-[#0E131F] tabular-nums">
                  Rs. {(MIN_PRICE / 1000).toFixed(1)}k+
                </p>
                <p className="text-[12.5px] text-[#64748B] mt-0.5">
                  Up to Rs. {(MAX_PRICE / 1000).toFixed(0)}k
                </p>
              </div>
            </div>
          </div>

          {/* Right: Single Featured Tour Card */}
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

            <div className="relative z-10 p-6 sm:p-7 flex items-center justify-between gap-4">
              <span className="text-[12.5px] font-medium text-white/90 tabular-nums">
                Featured · {activeIndex + 1} of {SPOTLIGHT_TOURS.length}
              </span>
              <span className="font-mono text-[13px] font-semibold text-[#FCD34D] tabular-nums">
                Rs. {featured.pricePerPerson.toLocaleString('en-IN')} / person
              </span>
            </div>

            <div className="relative z-10 p-6 sm:p-7 space-y-4">
              <div>
                <p className="text-[12.5px] font-medium text-white/80 mb-1.5">
                  {featured.city}, {featured.country} · {featured.durationLabel}
                </p>
                <h2 className="font-display text-[26px] sm:text-[30px] font-semibold text-white leading-[1.1] tracking-[-0.02em] text-balance">
                  {featured.title}
                </h2>
              </div>

              <div className="flex items-center justify-between gap-3 pt-4 border-t border-white/20">
                <div className="flex items-center gap-1.5" role="group" aria-label="Browse featured tours">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous featured tour"
                    className="w-9 h-9 rounded-[10px] bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next featured tour"
                    className="w-9 h-9 rounded-[10px] bg-white/15 hover:bg-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTour(featured)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-white text-[#0E131F] hover:bg-[#FCD34D] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>View Itinerary</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Clean 4-Item Overview Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={onOpenDomesticTours}
            className="text-left bg-[#00155A] hover:bg-[#001b70] border border-white/10 rounded-[20px] p-5 text-white transition-colors cursor-pointer"
          >
            <p className="text-[12px] font-semibold text-[#FCD34D] tabular-nums">
              {INDIA_COUNT} Circuits
            </p>
            <p className="font-display text-[20px] font-bold mt-1">
              Domestic Tours
            </p>
            <p className="text-[13px] text-white/75 mt-1">
              Kerala, Kashmir, Rajasthan, Goa, Darjeeling &amp; more
            </p>
          </button>

          <button
            type="button"
            onClick={onOpenInternationalTours}
            className="text-left bg-[#00155A] hover:bg-[#001b70] border border-white/10 rounded-[20px] p-5 text-white transition-colors cursor-pointer"
          >
            <p className="text-[12px] font-semibold text-[#FCD34D] tabular-nums">
              {WORLDWIDE_COUNT} Circuits
            </p>
            <p className="font-display text-[20px] font-bold mt-1">
              International Tours
            </p>
            <p className="text-[13px] text-white/75 mt-1">
              Bali, Sri Lanka, Kyoto, Norway, Italy, Greece &amp; Chile
            </p>
          </button>

          <a
            href="#how-it-works"
            className="text-left bg-white hover:border-[#FCD34D] border border-[#E2E5EB] rounded-[20px] p-5 text-[#0E131F] transition-colors"
          >
            <p className="text-[12px] font-semibold text-[#0F2BD6]">
              Clear Pricing
            </p>
            <p className="font-display text-[20px] font-bold mt-1">
              What’s Included
            </p>
            <p className="text-[13px] text-[#475569] mt-1">
              Stays, private transfers, breakfast &amp; local guides
            </p>
          </a>

          <a
            href="#group-inquiry"
            className="text-left bg-white hover:border-[#FCD34D] border border-[#E2E5EB] rounded-[20px] p-5 text-[#0E131F] transition-colors"
          >
            <p className="text-[12px] font-semibold text-[#0F2BD6]">
              Custom Dates
            </p>
            <p className="font-display text-[20px] font-bold mt-1">
              Private Groups
            </p>
            <p className="text-[13px] text-[#475569] mt-1">
              Tailored trips for 2 to 16 family or team travelers
            </p>
          </a>
        </div>
      </div>
    </section>
  );
}
