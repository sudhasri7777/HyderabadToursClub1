import { FormEvent, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { TOURS } from '../data/tours';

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
    <section id="group-inquiry" className="py-16 lg:py-24">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-5">
            <p className="text-[13px] font-medium text-[#0F766E] mb-2">
              Private Group &amp; Custom Tours
            </p>
            <h2 className="font-display text-[34px] lg:text-[42px] font-medium text-slate-900 tracking-tight leading-[1.1] text-balance mb-5">
              Reserve a private guide for your group
            </h2>
            <p className="text-[15px] leading-[1.65] text-slate-600 mb-8">
              Traveling with family, colleagues, or a photography club? Any day tour or multi-day trek can be booked privately on your preferred date with custom pickup and pacing.
            </p>

            <div className="space-y-4 pt-6 border-t border-slate-200 text-[13.5px] text-slate-600">
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Private Group Size</span>
                <span className="font-medium text-slate-900 tabular-nums">2 to 16 travelers</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Custom Pickups</span>
                <span className="font-medium text-slate-900">Hotel, rail station, or harbor</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-slate-500">Proposal Turnaround</span>
                <span className="font-medium text-slate-900">Under 24 hours</span>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 lg:p-10">
              {submittedRef ? (
                <div className="py-6">
                  <div className="flex items-center gap-3 text-[#0F766E] mb-4">
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <span className="font-mono text-[13px] font-medium tabular-nums">
                      Private Tour Request Logged · #{submittedRef}
                    </span>
                  </div>
                  <h3 className="font-display text-[30px] font-medium text-slate-900 mb-3">
                    We received your request, {fullName.trim()}.
                  </h3>
                  <p className="text-[15px] leading-[1.65] text-slate-600 mb-6">
                    We are confirming <span className="font-semibold text-slate-900">{selectedTour.guideName}</span>’s availability for <span className="font-semibold text-slate-900">{selectedTour.title}</span> on <span className="font-mono text-slate-900 tabular-nums">{preferredDate}</span> for <span className="font-semibold text-slate-900 tabular-nums">{groupSize} guests</span>, and sent confirmation to <span className="font-medium text-slate-900">{email}</span>.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedRef(null);
                      setNotes('');
                    }}
                    className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    Submit Another Request
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div>
                    <label
                      htmlFor="private-tour-select"
                      className="block text-[13px] font-semibold text-slate-800 mb-2"
                    >
                      Select Tour to Charter Privately
                    </label>
                    <select
                      id="private-tour-select"
                      value={selectedTourId}
                      onChange={(e) => setSelectedTourId(e.target.value)}
                      className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[14px] font-medium text-slate-900 focus:outline-none focus:border-[#0F766E]"
                    >
                      {TOURS.map((tour) => (
                        <option key={tour.id} value={tour.id}>
                          {tour.title} ({tour.city} · {tour.durationLabel})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="private-date"
                        className="block text-[13px] font-semibold text-slate-800 mb-2"
                      >
                        Preferred Date
                      </label>
                      <input
                        id="private-date"
                        type="date"
                        value={preferredDate}
                        onChange={(e) => setPreferredDate(e.target.value)}
                        className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[14px] text-slate-900 focus:outline-none focus:border-[#0F766E] tabular-nums"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="private-size"
                        className="block text-[13px] font-semibold text-slate-800 mb-2"
                      >
                        Group Size
                      </label>
                      <select
                        id="private-size"
                        value={groupSize}
                        onChange={(e) => setGroupSize(Number(e.target.value))}
                        className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[14px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                      >
                        {[2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => (
                          <option key={n} value={n}>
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
                        className="block text-[13px] font-semibold text-slate-800 mb-2"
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
                        className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[14px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="private-email"
                        className="block text-[13px] font-semibold text-slate-800 mb-2"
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
                        className="w-full h-11 px-3.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[14px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="private-notes"
                      className="block text-[13px] font-semibold text-slate-800 mb-2"
                    >
                      Custom Stops or Accessibility Notes (Optional)
                    </label>
                    <textarea
                      id="private-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Preferred start time, hotel pickup address, dietary needs..."
                      className="w-full px-3.5 py-2.5 bg-[#F8FAFC] border border-slate-200 rounded-lg text-[14px] text-slate-900 focus:outline-none focus:border-[#0F766E]"
                    />
                  </div>

                  {errorMsg && (
                    <p role="alert" className="text-[13px] font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3.5 py-2.5">
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                    <p className="text-[12px] text-slate-500">
                      Private charter quotes include dedicated guide and local transit.
                    </p>
                    <button
                      type="submit"
                      className="h-11 px-6 bg-[#0F766E] hover:bg-[#0D625B] text-white text-[14px] font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Request Private Quote
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
