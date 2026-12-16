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
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tour-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-[1040px] max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Top Modal Header */}
        <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm border-b border-slate-200 px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-slate-500">
            <span>{tour.category}</span>
            <span aria-hidden="true">·</span>
            <span>{tour.city}, {tour.country}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{tour.durationLabel}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour schedule modal"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Left Column: Photo + Logistics + Stop-by-Stop Schedule */}
          <div className="lg:col-span-7 space-y-8">
            <div className="rounded-xl overflow-hidden aspect-[16/10] bg-slate-100 border border-slate-200/80">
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
                className="font-display text-[32px] lg:text-[36px] font-medium text-slate-900 tracking-tight leading-[1.12] mb-3 text-balance"
              >
                {tour.title}
              </h2>
              <p className="text-[15px] leading-[1.65] text-slate-600 mb-6">
                {tour.overview}
              </p>

              {/* Tour Logistics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200 text-[13px]">
                <div>
                  <p className="text-slate-500 mb-0.5">Meeting Point</p>
                  <p className="font-medium text-slate-900">{tour.meetingPoint}</p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Lead Guide</p>
                  <p className="font-medium text-slate-900">
                    {tour.guideName} · {tour.guideRole}
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Activity Level &amp; Group Cap</p>
                  <p className="font-medium text-slate-900 tabular-nums">
                    {tour.difficulty} · Max {tour.maxGroupSize} guests
                  </p>
                </div>
                <div>
                  <p className="text-slate-500 mb-0.5">Spoken Languages</p>
                  <p className="font-medium text-slate-900">{tour.languages}</p>
                </div>
              </div>
            </div>

            {/* Tour Schedule Timeline */}
            <div>
              <h3 className="text-[14px] font-semibold text-slate-900 mb-3">
                Guided Tour Schedule
              </h3>
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden bg-white">
                {tour.schedule.map((stop) => (
                  <div key={stop.marker} className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-4">
                    <div className="sm:col-span-3">
                      <span className="font-mono text-[12px] font-semibold text-[#0F766E] tabular-nums">
                        {stop.marker}
                      </span>
                      <p className="text-[12px] text-slate-500 mt-0.5">{stop.location}</p>
                    </div>
                    <div className="sm:col-span-9">
                      <h4 className="text-[14px] font-semibold text-slate-900 mb-1">
                        {stop.title}
                      </h4>
                      <p className="text-[13.5px] leading-[1.55] text-slate-600">{stop.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Included vs What to Bring */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-2">
              <div>
                <h3 className="text-[14px] font-semibold text-slate-900 mb-3">
                  What Is Included
                </h3>
                <ul className="space-y-2">
                  {tour.included.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13.5px] text-slate-600">
                      <Check className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[14px] font-semibold text-slate-900 mb-3">
                  What to Bring
                </h3>
                <ul className="space-y-2">
                  {tour.toBring.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-[13.5px] text-slate-600">
                      <span className="text-slate-400 font-semibold shrink-0">·</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Booking Module */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-[84px] bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 space-y-5">
              <div className="pb-4 border-b border-slate-200">
                <p className="text-[12px] font-medium text-slate-500 mb-1">
                  Per-Person Tour Ticket
                </p>
                <div className="flex items-baseline justify-between">
                  <p className="text-[30px] font-semibold text-slate-900 tabular-nums">
                    Rs. {tour.pricePerPerson.toLocaleString('en-IN')}
                  </p>
                  <p className="text-[13px] text-slate-500 tabular-nums">
                    {tour.durationLabel}
                  </p>
                </div>
              </div>

              {/* Departure Date Selector */}
              <div>
                <span className="block text-[12px] font-semibold text-slate-700 mb-2">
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
                        className={`w-full px-3.5 py-2.5 rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-white border-[#0F766E] text-slate-900 ring-1 ring-[#0F766E]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <span className="text-[13px] font-medium tabular-nums">
                          {dep.dateLabel}
                        </span>
                        <span className="text-[12px] font-medium text-[#0F766E] tabular-nums shrink-0">
                          {dep.spotsLeft} spots left
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Guest Stepper */}
              <div>
                <span className="block text-[12px] font-semibold text-slate-700 mb-2">
                  Number of Seats
                </span>
                <div className="flex items-center justify-between h-11 px-3 bg-white border border-slate-200 rounded-lg">
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.max(1, g - 1))}
                    aria-label="Decrease seats"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="text-[14px] font-semibold text-slate-900 tabular-nums">
                    {clampedGuests} {clampedGuests === 1 ? 'Seat' : 'Seats'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuests((g) => Math.min(maxBookable, g + 1))}
                    aria-label="Increase seats"
                    className="w-8 h-8 inline-flex items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="pt-2 pb-3 border-b border-slate-200 flex items-center justify-between text-[14px]">
                <span className="text-slate-600">Subtotal (All Taxes Included)</span>
                <span className="font-mono text-[19px] font-semibold text-slate-900 tabular-nums">
                  Rs. {subtotal.toLocaleString('en-IN')}
                </span>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onAddToBooking(tour, selectedDeparture.id, clampedGuests, true)
                  }
                  className="w-full h-11 px-5 bg-[#0F766E] hover:bg-[#0D625B] text-white text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
                >
                  Book Now &amp; Checkout
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onAddToBooking(tour, selectedDeparture.id, clampedGuests, false)
                  }
                  className="w-full h-11 px-5 bg-white border border-slate-200 hover:border-slate-300 text-slate-800 text-[14px] font-medium rounded-lg transition-colors cursor-pointer"
                >
                  Add to Tour Cart
                </button>
              </div>

              <p className="text-[12px] leading-[1.5] text-slate-500">
                Free cancellation or date transfer up to 48 hours before departure.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
