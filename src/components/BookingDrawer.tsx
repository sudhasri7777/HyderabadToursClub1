import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { TOURS } from '../data/tours';
import { ALL_PILGRIM_TOURS } from '../data/pilgrimTours';
import { INTERNATIONAL_TOURS } from '../data/internationalTours';
import { HOLIDAY_PACKAGES } from '../data/holidayPackages';
import { ResilientImage } from './ResilientImage';

export interface CartBookingItem {
  tourId: string;
  departureId: string;
  seats: number;
}

interface BookingDrawerProps {
  isOpen: boolean;
  items: CartBookingItem[];
  onClose: () => void;
  onUpdateSeats: (tourId: string, departureId: string, delta: number) => void;
  onRemoveItem: (tourId: string, departureId: string) => void;
  onClearCart: () => void;
}

export function BookingDrawer({
  isOpen,
  items,
  onClose,
  onUpdateSeats,
  onRemoveItem,
  onClearCart,
}: BookingDrawerProps) {
  const [leadName, setLeadName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [voucherCode, setVoucherCode] = useState<string | null>(null);
  const [confirmedSummary, setConfirmedSummary] = useState<{
    name: string;
    email: string;
    total: number;
    seatCount: number;
  } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolvedItems = items
    .map((item) => {
      const tour = [...TOURS, ...ALL_PILGRIM_TOURS, ...INTERNATIONAL_TOURS, ...HOLIDAY_PACKAGES].find((t) => t.id === item.tourId);
      if (!tour) return null;
      const departure =
        tour.departures.find((d) => d.id === item.departureId) ?? tour.departures[0];
      return {
        ...item,
        tour,
        departure,
        lineTotal: tour.pricePerPerson * item.seats,
      };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const totalAmount = resolvedItems.reduce((sum, x) => sum + x.lineTotal, 0);
  const totalSeats = resolvedItems.reduce((sum, x) => sum + x.seats, 0);

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!leadName.trim() || leadName.trim().length < 2) {
      setErrorMsg('Please enter the primary traveler name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address for your tour vouchers.');
      return;
    }

    if (!phone.trim() || phone.trim().length < 7) {
      setErrorMsg('Please enter a contact phone number for guide coordination.');
      return;
    }

    const code = `MT-${Math.floor(1000 + Math.random() * 8999)}`;
    setConfirmedSummary({
      name: leadName.trim(),
      email: email.trim(),
      total: totalAmount,
      seatCount: totalSeats,
    });
    setVoucherCode(code);
    onClearCart();
  };

  const resetVoucherView = () => {
    setVoucherCode(null);
    setConfirmedSummary(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0E131F]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Tour Booking Cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="bg-white text-[#0E131F] w-full max-w-[460px] h-full flex flex-col border-l border-[#E2E5EB] shadow-2xl">
        <div className="px-6 py-5 border-b border-[#E2E5EB] flex items-center justify-between">
          <div>
            <h2 className="font-display text-[26px] font-bold text-[#0E131F] leading-tight">
              Tour Cart
            </h2>
            <p className="text-[13px] text-[#64748B] tabular-nums">
              {totalSeats} {totalSeats === 1 ? 'seat' : 'seats'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour cart"
            className="h-9 w-9 inline-flex items-center justify-center rounded-[10px] border border-[#E2E5EB] text-[#475569] hover:text-[#0E131F] hover:border-[#0E131F] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {voucherCode && confirmedSummary ? (
            <div className="bg-[#F4F5F7] border border-[#E2E5EB] rounded-[20px] p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#B45309]">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <span className="font-mono text-[13px] font-semibold tabular-nums">
                  Booking Confirmed · Voucher #{voucherCode}
                </span>
              </div>
              <h3 className="font-display text-[26px] font-bold text-[#0E131F] leading-snug">
                Your seats are reserved, {confirmedSummary.name}.
              </h3>
              <p className="text-[14px] leading-[1.6] text-[#475569]">
                We sent meeting point coordinates, guide contact details, and boarding instructions for <span className="font-semibold text-[#0E131F] tabular-nums">{confirmedSummary.seatCount} {confirmedSummary.seatCount === 1 ? 'seat' : 'seats'}</span> (Total: <span className="font-mono font-semibold text-[#0E131F] tabular-nums">Rs. {confirmedSummary.total.toLocaleString('en-IN')}</span>) to <span className="font-semibold text-[#0E131F]">{confirmedSummary.email}</span>.
              </p>
              <button
                type="button"
                onClick={resetVoucherView}
                className="w-full h-11 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
              >
                Return to Tours
              </button>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-[24px] font-bold text-[#0E131F] mb-2">
                No tours reserved yet
              </p>
              <p className="text-[14px] text-[#475569] max-w-xs mx-auto mb-6">
                Select a day tour or multi-day guided trek to reserve your departure date and seats.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13px] font-semibold rounded-[12px] cursor-pointer"
              >
                Explore Tours
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3.5">
                {resolvedItems.map((entry) => (
                  <div
                    key={`${entry.tourId}-${entry.departureId}`}
                    className="border border-[#E2E5EB] rounded-[16px] p-3.5 bg-[#F4F5F7] space-y-3"
                  >
                    <div className="flex gap-3 items-start">
                      <div className="w-20 h-16 rounded-[10px] overflow-hidden bg-[#E2E5EB] shrink-0">
                        <ResilientImage
                          src={entry.tour.image}
                          alt={entry.tour.imageAlt}
                          title={entry.tour.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-[#64748B]">
                          {entry.tour.city}, {entry.tour.country}
                        </p>
                        <h3 className="font-display text-[17px] font-bold text-[#0E131F] leading-snug line-clamp-2">
                          {entry.tour.title}
                        </h3>
                        <p className="text-[12px] text-[#B45309] font-semibold mt-0.5 tabular-nums">
                          {entry.departure.dateLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(entry.tourId, entry.departureId)}
                        aria-label={`Remove ${entry.tour.title}`}
                        className="p-1.5 text-[#64748B] hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#E2E5EB]">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateSeats(entry.tourId, entry.departureId, -1)}
                          aria-label="Decrease seats"
                          className="w-7 h-7 inline-flex items-center justify-center rounded-md border border-[#E2E5EB] bg-white text-[#0E131F] hover:border-[#0E131F] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[13px] font-semibold text-[#0E131F] tabular-nums px-1">
                          {entry.seats} {entry.seats === 1 ? 'seat' : 'seats'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateSeats(entry.tourId, entry.departureId, 1)}
                          aria-label="Increase seats"
                          className="w-7 h-7 inline-flex items-center justify-center rounded-md border border-[#E2E5EB] bg-white text-[#0E131F] hover:border-[#0E131F] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-[14px] font-bold text-[#0E131F] tabular-nums">
                        Rs. {entry.lineTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Traveler Checkout Form */}
              <form id="tour-checkout-form" onSubmit={handleCheckout} noValidate className="pt-4 border-t border-[#E2E5EB] space-y-3.5">
                <h3 className="text-[14px] font-bold text-[#0E131F]">
                  Traveler Details for Voucher
                </h3>
                <div>
                  <label htmlFor="cart-name" className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Primary Traveler Full Name
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Marcus Vance"
                    className="w-full h-10 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13.5px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cart-email" className="block text-[12px] font-semibold text-[#334155] mb-1">
                      Email
                    </label>
                    <input
                      id="cart-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="marcus@example.com"
                      className="w-full h-10 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13.5px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cart-phone" className="block text-[12px] font-semibold text-[#334155] mb-1">
                      Mobile Phone
                    </label>
                    <input
                      id="cart-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 415 555 0194"
                      className="w-full h-10 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13.5px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="cart-note" className="block text-[12px] font-semibold text-[#334155] mb-1">
                    Dietary or Pickup Notes (Optional)
                  </label>
                  <input
                    id="cart-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Vegetarian lunch, hotel pickup..."
                    className="w-full h-10 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13.5px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-[12.5px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-[10px] px-3 py-2">
                    {errorMsg}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {resolvedItems.length > 0 && !voucherCode && (
          <div className="p-6 border-t border-[#E2E5EB] bg-[#F4F5F7] space-y-3">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-[#475569]">Total (Zero Booking Fees)</span>
              <span className="font-mono text-[20px] font-bold text-[#0E131F] tabular-nums">
                Rs. {totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="submit"
              form="tour-checkout-form"
              className="w-full h-11 px-5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[14px] font-semibold rounded-[12px] transition-colors cursor-pointer"
            >
              Confirm Tour Reservation
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
