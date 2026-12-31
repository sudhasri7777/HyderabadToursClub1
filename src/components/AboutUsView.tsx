import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { TOURS, TOUR_GUIDES, Tour } from '../data/tours';

interface AboutUsViewProps {
  onBackToHome: () => void;
  onOpenDomesticTours: () => void;
  onOpenInternationalTours: () => void;
  onGoToPrivateInquiry: () => void;
  onSelectTour: (tour: Tour) => void;
}

const INDIA_COUNT = TOURS.filter((tour) => tour.region === 'India').length;
const WORLDWIDE_COUNT = TOURS.filter((tour) => tour.region === 'Worldwide').length;

const MISSION_POINTS = [
  '🌍 Explore beautiful destinations around the world.',
  '🏛️ Showcase historical monuments and heritage sites.',
  '🛕 Discover spiritual and cultural destinations.',
  "🌿 Highlight nature's wonders and hidden gems.",
  '🎥 Share engaging travel stories and informative videos.',
];

export function AboutUsView({
  onBackToHome,
  onOpenDomesticTours,
  onOpenInternationalTours,
  onGoToPrivateInquiry,
  onSelectTour,
}: AboutUsViewProps) {
  return (
    <section className="py-10 lg:py-14">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-6">
        {/* Main About Hero Card */}
        <div className="bg-white border border-[#E2E5EB] rounded-[26px] p-7 sm:p-10 lg:p-12">
          <button
            type="button"
            onClick={onBackToHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] hover:text-[#B45309] mb-5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-8">
              <p className="text-[13px] font-semibold text-[#B45309] mb-2">
                About Vishwadarshini
              </p>
              <h1 className="font-display text-[32px] sm:text-[42px] lg:text-[48px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.08] text-balance">
                Welcome to Vishwadarshini: Your Window to the World!
              </h1>
              <div className="space-y-3.5 text-[15.5px] leading-[1.7] text-[#475569] mt-4 max-w-2xl">
                <p>
                  At Vishwadarshini, we believe every destination has a story, every journey creates memories, and every experience opens the door to new discoveries.
                </p>
                <p>
                  Our mission is to bring the beauty of the world closer to you by showcasing breathtaking destinations, historical landmarks, cultural heritage, spiritual places, and hidden travel gems.
                </p>
                <p>
                  From magnificent monuments and ancient temples to natural wonders and vibrant cities, Vishwadarshini takes you on a journey of exploration, knowledge, and inspiration.
                </p>
                <p className="font-display text-[18px] font-bold text-[#92400E] pt-1">
                  Vishwadarshini: Explore the World Through Our Eyes!
                </p>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenDomesticTours}
                  className="px-5 py-3 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13.5px] font-semibold rounded-[12px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore Domestic Tours
                </button>
                <button
                  type="button"
                  onClick={onOpenInternationalTours}
                  className="px-5 py-3 bg-[#F4F5F7] hover:bg-[#E7EAF0] text-[#0E131F] text-[13.5px] font-semibold rounded-[12px] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Explore International Tours
                </button>
              </div>
            </div>

            <div className="lg:col-span-4 flex justify-center lg:justify-end">
              <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6 flex items-center justify-center max-w-[280px] w-full">
                <img
                  src="/assets/aistudio/LOGO_02007772.png"
                  alt="Vishwa Darshini Travel Agency"
                  className="w-full h-auto max-h-[210px] object-contain"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Key Facts Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#FEF3C7] border border-[#D97706]/30 text-[#0E131F] rounded-[22px] p-6">
            <p className="font-display text-[34px] font-bold leading-none text-[#92400E] tabular-nums">
              {INDIA_COUNT}
            </p>
            <p className="text-[13.5px] text-[#334155] mt-2">
              Domestic India Circuits
            </p>
          </div>
          <div className="bg-[#FEF3C7] border border-[#D97706]/30 text-[#0E131F] rounded-[22px] p-6">
            <p className="font-display text-[34px] font-bold leading-none text-[#92400E] tabular-nums">
              {WORLDWIDE_COUNT}
            </p>
            <p className="text-[13.5px] text-[#334155] mt-2">
              International Destinations
            </p>
          </div>
          <div className="bg-white border border-[#E2E5EB] text-[#0E131F] rounded-[22px] p-6">
            <p className="font-display text-[34px] font-bold leading-none tabular-nums">
              Max 10
            </p>
            <p className="text-[13.5px] text-[#475569] mt-2">
              Guests per Local Guide
            </p>
          </div>
          <div className="bg-white border border-[#E2E5EB] text-[#0E131F] rounded-[22px] p-6">
            <p className="font-display text-[34px] font-bold leading-none text-[#B45309] tabular-nums">
              48 hrs
            </p>
            <p className="text-[13.5px] text-[#475569] mt-2">
              Free Rescheduling Window
            </p>
          </div>
        </div>

        {/* Our Vision & Our Mission */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 bg-white border border-[#E2E5EB] rounded-[24px] p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-[12.5px] font-semibold text-[#B45309] mb-1.5">
                Our Vision
              </p>
              <h2 className="font-display text-[28px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em] leading-[1.12] mb-4">
                Inspiring people to discover the world
              </h2>
              <p className="text-[15.5px] leading-[1.7] text-[#475569]">
                To inspire people to discover the world, appreciate diverse cultures, and experience the beauty of travel.
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-[#E2E5EB]">
              <p className="font-display text-[17px] font-bold text-[#92400E]">
                Vishwadarshini: Explore the World Through Our Eyes!
              </p>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#FEF3C7] border border-[#D97706]/30 text-[#0E131F] rounded-[24px] p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-[12.5px] font-bold text-[#92400E] mb-1.5">
                Our Mission
              </p>
              <h2 className="font-display text-[26px] lg:text-[30px] font-bold tracking-[-0.02em] leading-[1.12] mb-6">
                What guides every journey we share
              </h2>
              <ul className="space-y-3.5">
                {MISSION_POINTS.map((item) => (
                  <li key={item} className="text-[15px] leading-[1.55] text-[#1E293B]">
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-6 mt-6 border-t border-[#D97706]/25 flex flex-wrap items-center justify-between gap-4">
              <p className="text-[13px] text-[#334155]">
                Planning a custom family, student, or corporate trip?
              </p>
              <button
                type="button"
                onClick={onGoToPrivateInquiry}
                className="px-5 py-2.5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13px] font-semibold rounded-[11px] transition-colors cursor-pointer"
              >
                Request a Custom Quote
              </button>
            </div>
          </div>
        </div>

        {/* Regional Guides */}
        <div className="space-y-4 pt-2">
          <div className="bg-white/95 border border-white/80 rounded-[20px] px-6 py-4 inline-block shadow-[0_8px_24px_-10px_rgba(0,21,90,0.28)]">
            <h2 className="font-display text-[26px] lg:text-[30px] font-bold text-[#0E131F] tracking-[-0.02em]">
              Our Regional Guides
            </h2>
            <p className="text-[14px] text-[#475569] mt-0.5 font-medium">
              Experienced local specialists who lead departures directly across India and Sri Lanka.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TOUR_GUIDES.map((guide) => {
              const linkedTour = TOURS.find((t) => t.id === guide.featuredTourId);
              return (
                <article
                  key={guide.name}
                  className="bg-white border border-[#E2E5EB] rounded-[22px] p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[12px] font-medium text-[#64748B] mb-3">
                      <span>{guide.region}</span>
                      <span className="font-mono font-semibold text-[#B45309] tabular-nums">
                        {guide.yearsGuiding} yrs exp
                      </span>
                    </div>
                    <h3 className="font-display text-[22px] font-bold text-[#0E131F]">
                      {guide.name}
                    </h3>
                    <p className="text-[13px] font-semibold text-[#B45309] mt-0.5 mb-3">
                      {guide.specialty}
                    </p>
                    <p className="text-[14px] leading-[1.6] text-[#475569]">
                      {guide.bio}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-[#E2E5EB] flex items-center justify-between gap-3">
                    <span className="text-[12px] text-[#64748B]">{guide.languages}</span>
                    {linkedTour && (
                      <button
                        type="button"
                        onClick={() => onSelectTour(linkedTour)}
                        className="text-[12.5px] font-semibold text-[#0E131F] hover:text-[#B45309] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <span>View Tour</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
