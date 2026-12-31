import { useEffect, useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { Tour } from '../data/tours';
import { ResilientImage } from './ResilientImage';

interface TourDetailModalProps {
  tour: Tour | null;
  initialGuests: number;
  onClose: () => void;
  onAddToBooking: (tour: Tour, departureId: string, guests: number, openCart: boolean) => void;
}

export function TourDetailModal({
  tour,
  initialGuests,
  onClose,
  onAddToBooking,
}: TourDetailModalProps) {
  const [selectedDepartureId, setSelectedDepartureId] = useState('');
  const [guests, setGuests] = useState(2);

  useEffect(() => {
    if (tour) {
      const firstAvailable = tour.departures[0]?.id ?? '';
      setSelectedDepartureId(firstAvailable);
      setGuests(Math.min(Math.max(1, initialGuests), tour.maxGroupSize));
    }
  }, [tour, initialGuests]);

  useEffect(() => {
    if (!tour) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [tour, onClose]);

  if (!tour) return null;

  const selectedDeparture =
    tour.departures.find((d) => d.id === selectedDepartureId) ?? tour.departures[0];
  const maxBookable = Math.min(tour.maxGroupSize, selectedDeparture?.spotsLeft ?? tour.maxGroupSize);
  const clampedGuests = Math.min(guests, maxBookable);
  const subtotal = tour.pricePerPerson * clampedGuests;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0E131F]/65 backdrop-blur-xs p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#E2E5EB] rounded-[24px] w-full max-w-[1040px] max-h-[90vh] overflow-y-auto shadow-2xl text-[#0E131F]">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-[#E2E5EB] px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#64748B]">
            <span className="text-[#B45309] font-semibold">{tour.category}</span>
            <span aria-hidden="true">·</span>
            <span>{tour.city}, {tour.country}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{tour.durationLabel}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour schedule modal"
            className="h-9 w-9 inline-flex items-center justify-center rounded-[10px] border border-[#E2E5EB] text-[#475569] hover:text-[#0E131F] hover:border-[#0E131F] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column: Photo + Logistics + Stop-by-Stop Schedule */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-[18px] overflow-hidden aspect-[16/10] bg-[#E2E5EB]">
              <ResilientImage
                src={tour.image}
                alt={tour.imageAlt}
                title={tour.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div>
              <h2
                id="tour-modal-title"
                className="font-display text-[32px] lg:text-[36px] font-bold text-[#0E131F] tracking-[-0.02em] leading-[1.1] mb-3 text-balance"
              >
                {tour.title}
              </h2>
              <p className="text-[15px] leading-[1.65] text-[#475569] mb-6">
                {tour.overview}
              </p>

              {/* Tour Logistics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-[#E2E5EB] text-[13px]">
                <div>
                  <p className="text-[#64748B] mb-0.5">Meeting Point</p>
                  <p className="font-semibold text-[#0E131F]">{tour.meetingPoint}</p>
                </div>
                <div>
                  <p className="text-[#64748B] mb-0.5">Lead Guide</p>
                  <p className="font-semibold text-[#0E131F]">
                    {tour.guideName} · {tour.guideRole}
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B] mb-0.5">Activity Level &amp; Group Cap</p>
                  <p className="font-semibold text-[#0E131F] tabular-nums">
                    {tour.difficulty} · Max {tour.maxGroupSize} guests
                  </p>
                </div>
                <div>
                  <p className="text-[#64748B] mb-0.5">Spoken Languages</p>
                  <p className="font-semibold text-[#0E131F]">{tour.languages}</p>
                </div>
              </div>
            </div>

            {/* Tour Schedule Timeline */}
            <div>
              <h3 className="text-[14px] font-bold text-[#0E131F] mb-3">
                Guided Tour Schedule
              </h3>
              <div className="divide-y divide-[#E2E5EB] border border-[#E2E5EB] rounded-[16px] overflow-hidden bg-[#F4F5F7]">
                {tour.schedule.map((stop) => (
                  <div key={stop.marker} className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                    <div className="sm:col-span-3">
                      <span className="font-mono text-[12px] font-semibold text-[#B45309] tabular-nums">
                        {stop.marker}
                      </span>
                      <p className="text-[12px] text-[#64748B] mt-0.5">{stop.location}</p>
                    </div>
                    <div className="sm:col-span-9">
                      <h4 className="text-[14px] font-semibold text-[#0E131F] mb-1">
                        {stop.title}
                      </h4>
                      <p className="text-[13.5px] leading-[1.55] text-[#475569]">{stop.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Included vs What to Bring */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="text-[14px] font-bold text-[#0E131F] mb-3">
                  What Is Included
                </h3>
                <ul className="space-y-2">
                  {tour.included.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13.5px] text-[#334155]">
                      <Check className="w-4 h-4 text-[#B45309] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[14px] font-bold text-[#0E131F] mb-3">
                  What to Bring
                </h3>
                <ul className="space-y-2">
                  {tour.toBring.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13.5px] text-[#334155]">
                      <span className="text-[#B45309] font-bold shrink-0">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Booking Module */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[84px] bg-[#F4F5F7] border border-[#E2E5EB] rounded-[20px] p-6 space-y-5">
              <div className="pb-4 border-b border-[#E2E5EB]">
                <p className="text-[12px] font-medium text-[#64748B] mb-1">
                  Per-Person Tour Ticket
                </p>
                <div className="flex items-baseline justify-between">
                  <p className="text-[30px] font-bold text-[#0E131F] tabular-nums">
                    Rs. {tour.pricePerPerson.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[13px] font-medium text-[#64748B] tabular-nums">
                    {tour.durationLabel}
                  </p>
                </div>
              </div>

              {/* Departure Date Selector */}
              <div>
                <span className="block text-[12px] font-semibold text-[#334155] mb-2">
                  Available Departures
                </span>
                <div className="space-y-2">
                  {tour.departures.map((dep) => {
                    const active = dep.id === selectedDepartureId;
                    return (
                      <button
                        key={dep.id}
                        type="button"
                        onClick={() => setSelectedDepartureId(dep.id)}
                        className={`w-full px-3.5 py-2.5 rounded-[12px] border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[#FBB019] border-[#D97706] text-[#0E131F]'
                            : 'bg-white border-[#E2E5EB] text-[#0E131F] hover:border-[#D97706]/60'
                        }`}
                      >
                        <span className="text-[13px] font-semibold tabular-nums">
                          {dep.dateLabel}
                        </span>
                        <span className={`text-[12px] font-medium tabular-nums shrink-0 ${active ? 'text-white/85' : 'text-[#64748B]'}`}>
                          {dep.spotsLeft} spots left
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Guest Stepper */}
              <div>
                <span className="block text-[12px] font-semibold text-[#334155] mb-2">
                  Number of Seats
                </span>
                <div className="flex items-center justify-between h-11 px-3 bg-white border border-[#E2E5EB] rounded-[12px]">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    aria-label="Decrease seats"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#0E131F] hover:bg-[#F4F5F7] cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-[14px] font-semibold text-[#0E131F] tabular-nums">
                    {clampedGuests} {clampedGuests === 1 ? 'Seat' : 'Seats'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(maxBookable, g + 1))}
                    aria-label="Increase seats"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-md text-[#0E131F] hover:bg-[#F4F5F7] cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="pt-2 pb-3 border-b border-[#E2E5EB] flex items-center justify-between text-[14px]">
                <span className="text-[#475569]">Subtotal (All Taxes Included)</span>
                <span className="font-mono text-[19px] font-bold text-[#0E131F] tabular-nums">
                  Rs. {subtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onAddToBooking(tour, selectedDeparture.id, clampedGuests, true)
                  }
                  className="w-full h-11 px-5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[14px] font-semibold rounded-[12px] transition-colors cursor-pointer"
                >
                  Book Now &amp; Checkout
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddToBooking(tour, selectedDeparture.id, clampedGuests, false)
                  }
                  className="w-full h-11 px-5 bg-white border border-[#E2E5EB] hover:border-[#0E131F] text-[#0E131F] text-[14px] font-semibold rounded-[12px] transition-colors cursor-pointer"
                >
                  Add to Tour Cart
                </button>
              </div>

              <p className="text-[12px] leading-[1.5] text-[#64748B]">
                Free cancellation or date transfer up to 48 hours before departure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
