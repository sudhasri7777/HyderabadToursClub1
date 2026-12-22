import { ArrowUpRight, Check, Plus } from 'lucide-react';
import { Tour } from '../data/tours';
import { ResilientImage } from './ResilientImage';

interface TourCardProps {
  tour: Tour;
  isInCart: boolean;
  onSelect: (tour: Tour) => void;
  onQuickBook: (tour: Tour) => void;
}

export function TourCard({ tour, isInCart, onSelect, onQuickBook }: TourCardProps) {
  const nextDeparture = tour.departures[0];

  return (
    <article className="group bg-[#0A3590] border border-white/15 rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5">
      {/* Image Carrier */}
      <button
        type="button"
        onClick={() => onSelect(tour)}
        className="relative block w-full aspect-[4/3] overflow-hidden bg-[#052059] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      >
        <ResilientImage
          src={tour.image}
          alt={tour.imageAlt}
          title={tour.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </button>

      {/* Card Body */}
      <div className="p-6 flex flex-col justify-between flex-1">
        <div>
          {/* Clean Unboxed Metadata Line (Zero Pills) */}
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-blue-200 mb-3">
            <span>{tour.format === 'Day Tours' ? 'Day Tour' : 'Multi-Day Tour'}</span>
            <span aria-hidden="true">·</span>
            <span>{tour.city}, {tour.country}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{tour.durationLabel}</span>
          </div>

          <h3 className="font-display text-[24px] font-medium text-white leading-[1.2] tracking-tight mb-2.5 text-balance">
            <button
              type="button"
              onClick={() => onSelect(tour)}
              className="text-left hover:text-blue-200 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              {tour.title}
            </button>
          </h3>

          <p className="text-[14px] leading-[1.6] text-blue-100 mb-5">
            {tour.subtitle}
          </p>
        </div>

        <div>
          {/* Guide & Live Availability Line */}
          <div className="py-3.5 border-t border-white/15 text-[12.5px] text-blue-100 space-y-1">
            <p>
              Guide: <span className="font-medium text-white">{tour.guideName}</span> ({tour.difficulty})
            </p>
            {nextDeparture && (
              <p className="tabular-nums text-blue-200">
                Next: {nextDeparture.dateLabel} ·{' '}
                <span className="font-semibold text-white">
                  {nextDeparture.spotsLeft} spots left
                </span>
              </p>
            )}
          </div>

          {/* Pricing + Action Baseline */}
          <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-blue-200">Per Traveler</p>
              <p className="text-[17px] font-semibold text-white tabular-nums">
                Rs. {tour.pricePerPerson.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onQuickBook(tour)}
                className={`h-10 px-3.5 rounded-lg border text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  isInCart
                    ? 'bg-white/15 border-white/40 text-white'
                    : 'bg-[#052059] border-white/25 text-white hover:bg-[#1D4ED8]'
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
                className="h-10 px-4 rounded-lg bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
