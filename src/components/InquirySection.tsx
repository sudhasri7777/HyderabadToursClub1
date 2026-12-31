import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TOURS } from '../data/tours';
import { OvalTourCard } from './OvalTourCard';

const PRIVATE_TOUR_CARDS: { id: string; shortTitle: string }[] = [
  { id: 'kerala-backwaters-5n6d-tour', shortTitle: 'Kerala Backwaters' },
  { id: 'rajasthan-royal-8n9d-tour', shortTitle: 'Rajasthan Royal' },
  { id: 'kashmir-srinagar-gulmarg-5n6d-tour', shortTitle: 'Kashmir Valley' },
  { id: 'goa-beaches-heritage-3n4d-tour', shortTitle: 'Goa Beaches' },
  { id: 'bali-ubud-5n6d-tour', shortTitle: 'Bali & Ubud' },
  { id: 'srilanka-scenic-8n9d-tour', shortTitle: 'Sri Lanka' },
];

export function InquirySection() {
  const [selectedTourId, setSelectedTourId] = useState(TOURS[0].id);
  const [preferredDate, setPreferredDate] = useState('2027-06-15');
  const [groupSize, setGroupSize] = useState(4);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const selectedTour = TOURS.find((t) => t.id === selectedTourId) ?? TOURS[0];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setErrorMsg('Please enter a valid email address so our tour coordinator can reply.');
      return;
    }

    const code = Math.floor(100 + Math.random() * 899);
    setSubmittedRef(`PVT-2027-${code}`);
  };

  return (
    <section id="group-inquiry" className="py-12 lg:py-16 pb-20">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        {/* Matching Oval Private Tour Cards */}
        <div className="mb-8">
          <div className="mb-6 bg-white/95 border border-white/80 rounded-[20px] px-6 py-4 inline-block shadow-[0_8px_24px_-10px_rgba(0,21,90,0.28)]">
            <h2 className="font-display text-[28px] lg:text-[34px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.08]">
              Private Tours
            </h2>
            <p className="text-[14.5px] text-[#475569] mt-1 font-medium">
              Select a route below to customize dates, pace, and stops privately for your group.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 justify-items-center">
            {PRIVATE_TOUR_CARDS.map((card) => {
              const tour = TOURS.find((t) => t.id === card.id);
              if (!tour) return null;
              return (
                <OvalTourCard
                  key={tour.id}
                  image={tour.image}
                  imageAlt={tour.imageAlt}
                  title={card.shortTitle}
                  meta={tour.durationLabel.replace(' Nights / ', 'N / ').replace(' Days', 'D')}
                  isSelected={selectedTourId === tour.id}
                  onClick={() => {
                    setSelectedTourId(tour.id);
                    setSubmittedRef(null);
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Left Stacked Context Column */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-[#0E131F] text-white rounded-[24px] p-7 sm:p-9 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-[12.5px] font-semibold text-[#FCD34D] mb-2">
                  Private &amp; Family Tours
                </p>
                <h2 className="font-display text-[30px] lg:text-[38px] font-bold tracking-[-0.025em] leading-[1.08] text-balance mb-4">
                  Need a custom date or private guide?
                </h2>
                <p className="text-[14.5px] leading-[1.65] text-white/80 mb-6">
                  Any domestic or international tour can be arranged privately for your family, friends, or company team with flexible pickup and pacing.
                </p>

                <ol className="space-y-3 text-[13.5px] text-white/85 pt-5 border-t border-white/15">
                  <li className="flex gap-3">
                    <span className="font-mono text-[#FCD34D] font-semibold shrink-0">1.</span>
                    <span>Send your preferred tour, dates, and group size.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-[#FCD34D] font-semibold shrink-0">2.</span>
                    <span>We check guide &amp; hotel availability within 24 hours.</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="font-mono text-[#FCD34D] font-semibold shrink-0">3.</span>
                    <span>Review your clear Rs. quote and adjust stops before booking.</span>
                  </li>
                </ol>
              </div>
            </div>

            <div className="bg-white border border-[#E2E5EB] rounded-[22px] p-6 space-y-3.5 text-[13.5px]">
              <div className="flex justify-between gap-4 pb-3 border-b border-[#E2E5EB]">
                <span className="text-[#64748B]">Group Size</span>
                <span className="font-semibold text-[#0E131F] tabular-nums">2 to 16 travelers</span>
              </div>
              <div className="flex justify-between gap-4 pb-3 border-b border-[#E2E5EB]">
                <span className="text-[#64748B]">Pickups</span>
                <span className="font-semibold text-[#0E131F]">Airport, hotel, or rail station</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[#64748B]">Quote Reply</span>
                <span className="font-semibold text-[#B45309]">Within 24 hours</span>
              </div>
            </div>
          </div>

          {/* Right Form Bento Tile */}
          <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[26px] p-7 sm:p-9 lg:p-10">
            {submittedRef ? (
              <div className="py-6">
                <div className="flex items-center gap-3 text-[#B45309] mb-4">
                  <CheckCircle2 className="w-6 h-6 shrink-0" />
                  <span className="font-mono text-[13px] font-semibold tabular-nums">
                    Private Tour Request Logged · #{submittedRef}
                  </span>
                </div>
                <h3 className="font-display text-[30px] font-bold text-[#0E131F] mb-3">
                  We received your request, {fullName.trim()}.
                </h3>
                <p className="text-[15px] leading-[1.65] text-[#475569] mb-6">
                  We are confirming <span className="font-semibold text-[#0E131F]">{selectedTour.guideName}</span>’s availability for <span className="font-semibold text-[#0E131F]">{selectedTour.title}</span> on <span className="font-mono text-[#0E131F] tabular-nums">{preferredDate}</span> for <span className="font-semibold text-[#0E131F] tabular-nums">{groupSize} guests</span>, and sent confirmation to <span className="font-semibold text-[#0E131F]">{email}</span>.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedRef(null);
                    setNotes('');
                  }}
                  className="px-5 py-2.5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
                >
                  Submit Another Request
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div>
                  <label
                    htmlFor="private-tour-select"
                    className="block text-[12.5px] font-semibold text-[#334155] mb-2"
                  >
                    Select Tour to Charter Privately
                  </label>
                  <select
                    id="private-tour-select"
                    value={selectedTourId}
                    onChange={(e) => setSelectedTourId(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[14px] font-medium text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                  >
                    {TOURS.map((tour) => (
                      <option key={tour.id} value={tour.id} className="bg-white text-[#0E131F]">
                        {tour.title} ({tour.city} · {tour.durationLabel})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="private-date"
                      className="block text-[12.5px] font-semibold text-[#334155] mb-2"
                    >
                      Preferred Date
                    </label>
                    <input
                      id="private-date"
                      type="date"
                      value={preferredDate}
                      onChange={(e) => setPreferredDate(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[14px] text-[#0E131F] focus:outline-none focus:border-[#D97706] tabular-nums"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="private-size"
                      className="block text-[12.5px] font-semibold text-[#334155] mb-2"
                    >
                      Group Size
                    </label>
                    <select
                      id="private-size"
                      value={groupSize}
                      onChange={(e) => setGroupSize(Number(e.target.value))}
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[14px] text-[#0E131F] focus:outline-none focus:border-[#D97706]"
                    >
                      {[2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => (
                        <option key={n} value={n} className="bg-white text-[#0E131F]">
                          {n} Travelers
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="private-name"
                      className="block text-[12.5px] font-semibold text-[#334155] mb-2"
                    >
                      Full Name
                    </label>
                    <input
                      id="private-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Elena Rostova"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="private-email"
                      className="block text-[12.5px] font-semibold text-[#334155] mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="private-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="elena@studio.example"
                      className="w-full h-11 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="private-notes"
                    className="block text-[12.5px] font-semibold text-[#334155] mb-2"
                  >
                    Custom Stops or Accessibility Notes (Optional)
                  </label>
                  <textarea
                    id="private-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred start time, hotel pickup address, dietary needs..."
                    className="w-full px-3.5 py-2.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[14px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-[12px] px-3.5 py-2.5">
                    {errorMsg}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <p className="text-[12px] text-[#64748B]">
                    Private charter quotes include dedicated guide and local transit.
                  </p>
                  <button
                    type="submit"
                    className="h-11 px-6 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[14px] font-semibold rounded-[12px] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Request Private Quote
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
