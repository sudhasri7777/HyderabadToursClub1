import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import { TOURS } from '../data/tours';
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
      const tour = TOURS.find((t) => t.id === item.tourId);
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
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Tour Booking Cart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="bg-white w-full max-w-[460px] h-full flex flex-col border-l border-slate-200 shadow-2xl">
        <div className="px-6 py-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="font-display text-[26px] font-medium text-slate-900 leading-tight">
              Tour Cart
            </h2>
            <p className="text-[13px] text-slate-500 tabular-nums">
              {totalSeats} {totalSeats === 1 ? 'seat' : 'seats'} selected
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tour cart"
            className="h-9 w-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {voucherCode && confirmedSummary ? (
            <div className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-[#0F766E]">
                <CheckCircle2 className="w-6 h-6 shrink-0" />
                <span className="font-mono text-[13px] font-semibold tabular-nums">
                  Booking Confirmed · Voucher #{voucherCode}
                </span>
              </div>
              <h3 className="font-display text-[26px] font-medium text-slate-900 leading-snug">
                Your seats are reserved, {confirmedSummary.name}.
              </h3>
              <p className="text-[14px] leading-[1.6] text-slate-600">
                We sent meeting point coordinates, guide contact details, and boarding instructions for <span className="font-semibold text-slate-900 tabular-nums">{confirmedSummary.seatCount} {confirmedSummary.seatCount === 1 ? 'seat' : 'seats'}</span> (Total: <span className="font-mono font-semibold text-slate-900 tabular-nums">Rs. {confirmedSummary.total.toLocaleString('en-IN')}</span>) to <span className="font-medium text-slate-900">{confirmedSummary.email}</span>.
              </p>
              <button
                type="button"
                onClick={resetVoucherView}
                className="w-full h-11 bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Return to Tours
              </button>
            </div>
          ) : resolvedItems.length === 0 ? (
            <div className="py-12 text-center">
              <p className="font-display text-[24px] text-slate-900 mb-2">
                No tours reserved yet
              </p>
              <p className="text-[14px] text-slate-500 max-w-xs mx-auto mb-6">
                Select a day tour or multi-day guided trek to reserve your departure date and seats.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 bg-slate-900 text-white text-[13px] font-semibold rounded-lg cursor-pointer"
              >
                Explore Guided Tours
              </button>
            </div>
          ) : (
            <>
              <div className="space-y-3.5">
                {resolvedItems.map((entry) => (
                  <div
                    key={`${entry.tourId}-${entry.departureId}`}
                    className="border border-slate-200 rounded-xl p-3.5 bg-[#F8FAFC] space-y-3"
                  >
                    <div className="flex gap-3 items-start">
                      <div className="w-20 h-16 rounded-lg overflow-hidden bg-slate-200 shrink-0">
                        <ResilientImage
                          src={entry.tour.image}
                          alt={entry.tour.imageAlt}
                          title={entry.tour.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[11px] font-medium text-slate-500">
                          {entry.tour.city}, {entry.tour.country}
                        </p>
                        <h3 className="font-display text-[18px] font-medium text-slate-900 leading-snug line-clamp-2">
                          {entry.tour.title}
                        </h3>
                        <p className="text-[12px] text-[#0F766E] font-medium mt-0.5 tabular-nums">
                          {entry.departure.dateLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(entry.tourId, entry.departureId)}
                        aria-label={`Remove ${entry.tour.title}`}
                        className="p-1.5 text-slate-400 hover:text-rose-600 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateSeats(entry.tourId, entry.departureId, -1)}
                          aria-label="Decrease seats"
                          className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-[13px] font-semibold text-slate-900 tabular-nums px-1">
                          {entry.seats} {entry.seats === 1 ? 'seat' : 'seats'}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateSeats(entry.tourId, entry.departureId, 1)}
                          aria-label="Increase seats"
                          className="w-7 h-7 inline-flex items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-mono text-[14px] font-semibold text-slate-900 tabular-nums">
                        Rs. {entry.lineTotal.toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Traveler Checkout Form */}
              <form id="tour-checkout-form" onSubmit={handleCheckout} noValidate className="pt-4 border-t border-slate-200 space-y-3.5">
                <h3 className="text-[14px] font-semibold text-slate-900">
                  Traveler Details for Voucher
                </h3>
                <div>
                  <label htmlFor="cart-name" className="block text-[12px] font-medium text-slate-600 mb-1">
                    Primary Traveler Full Name
                  </label>
                  <input
                    id="cart-name"
                    type="text"
                    required
                    value={leadName}
                    onChange={(e) => setLeadName(e.target.value)}
                    placeholder="Marcus Vance"
                    className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13.5px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="cart-email" className="block text-[12px] font-medium text-slate-600 mb-1">
                      Email
                    </label>
                    <input
                      id="cart-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="marcus@example.com"
                      className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13.5px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                    />
                  </div>
                  <div>
                    <label htmlFor="cart-phone" className="block text-[12px] font-medium text-slate-600 mb-1">
                      Mobile Phone
                    </label>
                    <input
                      id="cart-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+1 415 555 0194"
                      className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13.5px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="cart-note" className="block text-[12px] font-medium text-slate-600 mb-1">
                    Dietary or Pickup Notes (Optional)
                  </label>
                  <input
                    id="cart-note"
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Vegetarian lunch, hotel pickup..."
                    className="w-full h-10 px-3 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[13.5px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-[12.5px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                    {errorMsg}
                  </p>
                )}
              </form>
            </>
          )}
        </div>

        {resolvedItems.length > 0 && !voucherCode && (
          <div className="p-6 border-t border-slate-200 bg-white space-y-3">
            <div className="flex items-center justify-between text-[14px]">
              <span className="text-slate-600">Total (Zero Booking Fees)</span>
              <span className="font-mono text-[20px] font-semibold text-slate-900 tabular-nums">
                Rs. {totalAmount.toLocaleString('en-IN')}
              </span>
            </div>
            <button
              type="submit"
              form="tour-checkout-form"
              className="w-full h-11 px-5 bg-[#0F766E] hover:bg-[#0D625B] text-white text-[14px] font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Confirm Tour Reservation
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
