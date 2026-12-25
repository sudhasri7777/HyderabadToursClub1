import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { Tour } from '../data/tours';
import { ResilientImage } from './ResilientImage';

interface TourCardProps {
  tour: Tour;
  isInCart: boolean;
  featured?: boolean;
  onSelect: (tour: Tour) => void;
  onQuickBook: (tour: Tour) => void;
}

export function TourCard({ tour, isInCart, featured = false, onSelect, onQuickBook }: TourCardProps) {
  const nextDeparture = tour.departures[0];

  return (
    <article
      className={`group bg-white border border-[#E2E5EB] hover:border-[#0F2BD6]/45 rounded-[22px] p-3.5 flex flex-col transition-all duration-200 ease-out hover:-translate-y-0.5 ${
        featured ? 'lg:col-span-2 lg:grid lg:grid-cols-12 lg:gap-6 lg:items-stretch' : ''
      }`}
    >
      {/* Inset Photo Carrier */}
      <button
        type="button"
        onClick={() => onSelect(tour)}
        className={`relative block w-full overflow-hidden rounded-[14px] bg-[#E2E5EB] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6] ${
          featured ? 'aspect-[4/3] lg:aspect-auto lg:col-span-6 lg:h-full lg:min-h-[300px]' : 'aspect-[4/3]'
        }`}
      >
        <ResilientImage
          src={tour.image}
          alt={tour.imageAlt}
          title={tour.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </button>

      {/* Card Body */}
      <div
        className={`flex flex-col justify-between flex-1 ${
          featured ? 'p-3 lg:py-4 lg:pr-4 lg:pl-0 lg:col-span-6' : 'pt-5 px-2 pb-2'
        }`}
      >
        <div>
          {/* Clean Unboxed Metadata Line (Zero Pills) */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#64748B] mb-2.5">
            <span className="text-[#0F2BD6] font-semibold">
              {tour.format === 'Day Tours' ? 'Day Tour' : 'Multi-Day Tour'}
            </span>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <span>{tour.city}, {tour.country}</span>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <span className="tabular-nums">{tour.durationLabel}</span>
          </div>

          <h3
            className={`font-display font-bold text-[#0E131F] leading-[1.12] tracking-[-0.02em] mb-2.5 text-balance ${
              featured ? 'text-[26px] lg:text-[32px]' : 'text-[22px]'
            }`}
          >
            <button
              type="button"
              onClick={() => onSelect(tour)}
              className="text-left hover:text-[#0F2BD6] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6]"
            >
              {tour.title}
            </button>
          </h3>

          <p className="text-[14px] leading-[1.6] text-[#475569] mb-5">
            {tour.subtitle}
          </p>
        </div>

        <div>
          {/* Guide & Live Availability Line */}
          <div className="py-3.5 border-t border-[#E2E5EB] text-[12.5px] text-[#475569] space-y-1">
            <p>
              Guide: <span className="font-semibold text-[#0E131F]">{tour.guideName}</span> ({tour.difficulty})
            </p>
            {nextDeparture && (
              <p className="tabular-nums text-[#64748B]">
                Next: {nextDeparture.dateLabel} ·{' '}
                <span className="font-semibold text-[#0F2BD6]">
                  {nextDeparture.spotsLeft} spots left
                </span>
              </p>
            )}
          </div>

          {/* Pricing + Action Baseline */}
          <div className="pt-4 border-t border-[#E2E5EB] flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Per Traveler</p>
              <p className="text-[17px] font-bold font-mono text-[#0E131F] tabular-nums">
                Rs. {tour.pricePerPerson.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onQuickBook(tour)}
                className={`h-10 px-3.5 rounded-[11px] border text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6] ${
                  isInCart
                    ? 'bg-[#0F2BD6]/10 border-[#0F2BD6]/40 text-[#0F2BD6]'
                    : 'bg-[#F4F5F7] border-[#E2E5EB] text-[#0E131F] hover:border-[#0E131F]'
                }`}
              >
                {isInCart ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>In Cart</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Quick Book</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelect(tour)}
                className="h-10 px-4 rounded-[11px] bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6]"
              >
                <span>Schedule</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
