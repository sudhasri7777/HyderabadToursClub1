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
  const regionLabel = tour.region === 'India' ? 'Domestic' : 'International';

  return (
    <article className="group bg-white border border-[#E2E5EB] hover:border-[#D97706] rounded-[22px] p-3.5 flex flex-col transition-all duration-200 ease-out hover:-translate-y-0.5">
      {/* Photo */}
      <button
        type="button"
        onClick={() => onSelect(tour)}
        className="relative block w-full aspect-[4/3] overflow-hidden rounded-[14px] bg-[#E2E5EB] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
      >
        <ResilientImage
          src={tour.image}
          alt={tour.imageAlt}
          title={tour.title}
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </button>

      {/* Body */}
      <div className="flex flex-col justify-between flex-1 pt-4 px-1.5 pb-1.5">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] font-medium text-[#64748B] mb-2">
            <span className="text-[#B45309] font-semibold">{regionLabel}</span>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <span>{tour.city}</span>
            <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
            <span className="tabular-nums">{tour.durationLabel}</span>
          </div>

          <h3 className="font-display text-[20px] font-bold text-[#0E131F] leading-[1.18] tracking-[-0.015em] mb-2 text-balance">
            <button
              type="button"
              onClick={() => onSelect(tour)}
              className="text-left hover:text-[#B45309] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
            >
              {tour.title}
            </button>
          </h3>

          <p className="text-[13.5px] leading-[1.55] text-[#475569] line-clamp-2 mb-4">
            {tour.subtitle}
          </p>
        </div>

        <div>
          {/* Easy-to-scan 2-column facts */}
          <div className="grid grid-cols-2 gap-3 py-3 border-t border-[#E2E5EB] text-[12px]">
            <div className="min-w-0">
              <p className="text-[#64748B]">Next Departure</p>
              <p className="font-semibold text-[#0E131F] truncate tabular-nums mt-0.5">
                {nextDeparture ? nextDeparture.dateLabel.split(' (')[0] : 'On request'}
              </p>
            </div>
            <div className="min-w-0">
              <p className="text-[#64748B]">Pace &amp; Spots</p>
              <p className="font-semibold text-[#0E131F] truncate tabular-nums mt-0.5">
                {tour.difficulty}
                {nextDeparture ? ` · ${nextDeparture.spotsLeft} left` : ''}
              </p>
            </div>
          </div>

          {/* Price + Actions */}
          <div className="pt-3.5 border-t border-[#E2E5EB] flex items-center justify-between gap-2.5">
            <div>
              <p className="text-[11px] font-medium text-[#64748B]">Per person</p>
              <p className="text-[16.5px] font-bold font-mono text-[#0E131F] tabular-nums">
                Rs. {tour.pricePerPerson.toLocaleString('en-IN')}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onQuickBook(tour)}
                className={`h-9.5 px-3 rounded-[10px] border text-[12.5px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                  isInCart
                    ? 'bg-[#FEF3C7] border-[#D97706]/50 text-[#92400E]'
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
                    <span>Add</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelect(tour)}
                className="h-9.5 px-3.5 rounded-[10px] bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[12.5px] font-semibold inline-flex items-center gap-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706]"
              >
                <span>Details</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
