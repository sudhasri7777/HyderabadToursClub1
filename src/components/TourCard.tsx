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
    <article className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 ease-out hover:-translate-y-0.5">
      {/* Image Carrier */}
      <button
        type="button"
        onClick={() => onSelect(tour)}
        className="relative block w-full aspect-[4/3] overflow-hidden bg-slate-100 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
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
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-slate-500 mb-3">
            <span>{tour.format === 'Day Tours' ? 'Day Tour' : 'Multi-Day Tour'}</span>
            <span aria-hidden="true">·</span>
            <span>{tour.city}, {tour.country}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{tour.durationLabel}</span>
          </div>

          <h3 className="font-display text-[24px] font-medium text-slate-900 leading-[1.2] tracking-tight mb-2.5 text-balance">
            <button
              type="button"
              onClick={() => onSelect(tour)}
              className="text-left hover:text-[#0F766E] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              {tour.title}
            </button>
          </h3>

          <p className="text-[14px] leading-[1.6] text-slate-600 mb-5">
            {tour.subtitle}
          </p>
        </div>

        <div>
          {/* Guide & Live Availability Line */}
          <div className="py-3.5 border-t border-slate-100 text-[12.5px] text-slate-600 space-y-1">
            <p>
              Guide: <span className="font-medium text-slate-900">{tour.guideName}</span> ({tour.difficulty})
            </p>
            {nextDeparture && (
              <p className="tabular-nums text-slate-500">
                Next: {nextDeparture.dateLabel} ·{' '}
                <span className="font-medium text-[#0F766E]">
                  {nextDeparture.spotsLeft} spots left
                </span>
              </p>
            )}
          </div>

          {/* Pricing + Action Baseline */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium text-slate-500">Per Traveler</p>
              <p className="text-[17px] font-semibold text-slate-900 tabular-nums">
                Rs. {tour.pricePerPerson.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onQuickBook(tour)}
                className={`h-10 px-3.5 rounded-lg border text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                  isInCart
                    ? 'bg-[#0F766E]/10 border-[#0F766E]/30 text-[#0F766E]'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:text-slate-900'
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
                className="h-10 px-4 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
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
