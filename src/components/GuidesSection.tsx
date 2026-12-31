import { useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { TOUR_REVIEWS } from '../data/tours';

const BOOKING_STEPS = [
  {
    number: '01',
    title: 'Choose a route & date',
    detail: 'Pick from 14 domestic India or 8 international circuits and open any card to check upcoming departure dates and open seats.',
  },
  {
    number: '02',
    title: 'Review the full itinerary',
    detail: 'Every tour lists its day-by-day schedule, meeting point, guide name, pacing level, included meals, and what to pack.',
  },
  {
    number: '03',
    title: 'Reserve with flexibility',
    detail: 'Add seats to your Tour Cart or request a private charter for your group. Reschedule free of charge up to 48 hours before departure.',
  },
];

const STANDARD_INCLUSIONS = [
  'Handpicked hotel, heritage estate, lodge, or houseboat stays',
  'Private AC car/SUV or local boat transfers between all stops',
  'Daily breakfast plus select local dinners or onboard meals',
  'Certified local guide, scheduled excursions, and listed entry permits',
];

const FAQ_ITEMS = [
  {
    question: 'What is included in the listed Rs. price?',
    answer:
      'Each tour price covers accommodation, private local transfers from the listed meeting point, daily breakfast (plus select dinners or boat meals noted on the itinerary), guided sightseeing, and scheduled entry permits. International airfare and personal expenses are excluded unless specifically listed on that tour.',
  },
  {
    question: 'How big are the tour groups?',
    answer:
      'Scheduled small-group departures are capped at 10 guests per guide so transfers stay comfortable and guides have time for questions. Private group charters can be arranged for 2 to 16 travelers on your preferred dates.',
  },
  {
    question: 'Can I reschedule or change my departure date?',
    answer:
      'Yes. All scheduled departures include free rescheduling up to 48 hours before the trip starts. Reach out through the live support chat or Private Tours form with your booking reference.',
  },
  {
    question: 'Do you customize itineraries for families or senior travelers?',
    answer:
      'Yes. Use the Private Tours form below to choose any route, adjust daily walking pace, pick your hotel pickup location, and note dietary or accessibility needs before you pay.',
  },
  {
    question: 'Where do your tours depart from?',
    answer:
      'Domestic tours start from regional hubs such as Kochi, Srinagar, Jaipur, Bagdogra, Ahmedabad, Goa, or Varanasi. International tours begin at local arrival hubs like Denpasar, Colombo, Kyoto, or Bergen—exact meeting points and times appear inside every tour’s Details view.',
  },
];

export function GuidesSection() {
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  return (
    <section id="how-it-works" className="py-10 lg:py-14">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-6">
        {/* How Booking Works & Standard Inclusions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[24px] p-7 sm:p-9">
            <p className="text-[12.5px] font-semibold text-[#B45309] mb-1.5">
              How It Works
            </p>
            <h2 className="font-display text-[28px] lg:text-[34px] font-bold text-[#0E131F] tracking-[-0.02em] leading-[1.1] mb-7">
              Plan and book in three simple steps
            </h2>

            <div className="space-y-5">
              {BOOKING_STEPS.map((step, idx) => (
                <div
                  key={step.number}
                  className={`flex gap-4 ${idx < BOOKING_STEPS.length - 1 ? 'pb-5 border-b border-[#E2E5EB]' : ''}`}
                >
                  <span className="font-mono text-[13px] font-semibold text-[#B45309] tabular-nums pt-0.5 shrink-0">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-[19px] font-bold text-[#0E131F] leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-[14px] leading-[1.6] text-[#475569] mt-1">
                      {step.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-[#FEF3C7] border border-[#D97706]/30 text-[#0E131F] rounded-[24px] p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-[12.5px] font-bold text-[#92400E] mb-1.5">
                Standard Inclusions
              </p>
              <h2 className="font-display text-[26px] lg:text-[30px] font-bold tracking-[-0.02em] leading-[1.12] mb-6">
                What’s typically covered on every tour
              </h2>

              <ul className="space-y-3.5">
                {STANDARD_INCLUSIONS.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[14px] leading-[1.55] text-[#1E293B]">
                    <Check className="w-4 h-4 text-[#B45309] shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="text-[12.5px] text-[#475569] pt-6 mt-6 border-t border-[#D97706]/25">
              Exact inclusions, exclusions, and packing tips are listed inside every individual tour’s Details popup.
            </p>
          </div>
        </div>

        {/* Traveler Reviews & Common Questions */}
        <div id="reviews" className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-4 items-start">
          {/* Reviews Column */}
          <div className="lg:col-span-5 space-y-4">
            {TOUR_REVIEWS.map((review, index) => (
              <blockquote
                key={review.traveler}
                className={`rounded-[22px] border p-6 sm:p-7 ${
                  index % 2 === 1
                    ? 'bg-[#FEF3C7] border-[#D97706]/30 text-[#0E131F]'
                    : 'bg-[#0E131F] border-white/10 text-white'
                }`}
              >
                <p className={`text-[12px] font-bold mb-3 ${index % 2 === 1 ? 'text-[#92400E]' : 'text-[#FCD34D]'}`}>
                  Traveler Review
                </p>
                <p className={`font-display text-[19px] sm:text-[21px] font-medium leading-[1.35] mb-5 ${index % 2 === 1 ? 'text-[#0E131F]' : 'text-white'}`}>
                  “{review.quote}”
                </p>
                <footer className={`pt-4 border-t ${index % 2 === 1 ? 'border-[#D97706]/25' : 'border-white/15'}`}>
                  <p className={`text-[13.5px] font-semibold ${index % 2 === 1 ? 'text-[#0E131F]' : 'text-white'}`}>
                    {review.traveler} · <span className={`font-normal ${index % 2 === 1 ? 'text-[#475569]' : 'text-white/75'}`}>{review.origin}</span>
                  </p>
                  <p className={`text-[12.5px] mt-0.5 font-medium ${index % 2 === 1 ? 'text-[#B45309]' : 'text-[#FCD34D]'}`}>
                    {review.tourTitle}
                  </p>
                  <p className={`text-[12px] mt-1 tabular-nums ${index % 2 === 1 ? 'text-[#475569]' : 'text-white/65'}`}>
                    {review.verifiedDetail}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Expandable FAQ Column */}
          <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[24px] p-6 sm:p-8">
            <p className="text-[12.5px] font-semibold text-[#B45309] mb-1.5">
              Common Questions
            </p>
            <h2 className="font-display text-[26px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em] leading-[1.1] mb-5">
              Helpful details before you book
            </h2>

            <div className="divide-y divide-[#E2E5EB]">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = openFaqIndex === idx;
                return (
                  <div key={item.question} className="py-3.5 first:pt-0 last:pb-0">
                    <button
                      type="button"
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full flex items-center justify-between gap-4 text-left py-1 cursor-pointer group"
                    >
                      <span className="text-[15px] font-semibold text-[#0E131F] group-hover:text-[#B45309] transition-colors">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-[#B45309]' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <p className="text-[14px] leading-[1.62] text-[#475569] mt-2 pr-6">
                        {item.answer}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
