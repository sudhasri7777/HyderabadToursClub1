import { ArrowUpRight } from 'lucide-react';
import { TOUR_GUIDES, TOUR_REVIEWS, TOURS, Tour } from '../data/tours';

interface GuidesSectionProps {
  onSelectTour: (tour: Tour) => void;
}

export function GuidesSection({ onSelectTour }: GuidesSectionProps) {
  return (
    <section id="guides" className="py-12 lg:py-16">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10 space-y-4">
        {/* Header Bento Row */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-white border border-[#E2E5EB] rounded-[26px] p-7 sm:p-10">
            <p className="text-[12.5px] font-semibold text-[#0F2BD6] mb-2">
              Specialist Guide Roster
            </p>
            <h2 className="font-display text-[32px] lg:text-[42px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.06] text-balance">
              Led in person by resident scholars and certified guides
            </h2>
          </div>
          <div className="lg:col-span-5 bg-[#0E131F] text-white rounded-[26px] p-7 sm:p-10 flex items-end">
            <p className="text-[15.5px] leading-[1.65] text-white/85">
              Every departure is guided directly by a specialist who lives in the region—never handed off to rotating third-party operators.
            </p>
          </div>
        </div>

        {/* 3 Guide Bento Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TOUR_GUIDES.map((guide, index) => {
            const linkedTour = TOURS.find((t) => t.id === guide.featuredTourId);
            return (
              <article
                key={guide.name}
                className="bg-white border border-[#E2E5EB] rounded-[24px] p-7 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[12px] font-semibold mb-6">
                    <span className="font-mono text-[#0F2BD6] tabular-nums">
                      0{index + 1} · {guide.region}
                    </span>
                    <span className="font-mono tabular-nums text-[#64748B]">
                      {guide.yearsGuiding} yrs
                    </span>
                  </div>
                  <h3 className="font-display text-[26px] font-bold text-[#0E131F] tracking-[-0.02em] leading-tight mb-1.5">
                    {guide.name}
                  </h3>
                  <p className="text-[13px] font-semibold text-[#0F2BD6] mb-4">
                    {guide.specialty}
                  </p>
                  <p className="text-[14.5px] leading-[1.62] text-[#475569] mb-6">
                    {guide.bio}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2E5EB] flex items-center justify-between gap-3">
                  <span className="text-[12px] text-[#64748B]">{guide.languages}</span>
                  {linkedTour && (
                    <button
                      type="button"
                      onClick={() => onSelectTour(linkedTour)}
                      className="text-[13px] font-semibold text-[#0E131F] hover:text-[#0F2BD6] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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

        {/* Contrast Review Bento Row */}
        <div id="reviews" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {TOUR_REVIEWS.map((review, index) => {
            const isCobalt = index % 2 === 1;
            return (
              <blockquote
                key={review.traveler}
                className={`rounded-[26px] border border-[#0E131F]/10 p-8 lg:p-10 flex flex-col justify-between ${
                  isCobalt
                    ? 'bg-[#0F3D2E] text-white'
                    : 'bg-[#0E131F] text-white'
                }`}
              >
                <div>
                  <p className="text-[12px] font-semibold text-[#FCD34D] mb-4">
                    Verified Traveler Review
                  </p>
                  <p className="font-display text-[23px] lg:text-[27px] font-medium leading-[1.3] tracking-[-0.015em] text-white mb-7">
                    “{review.quote}”
                  </p>
                </div>
                <footer className="pt-5 border-t border-white/15">
                  <p className="text-[14px] font-semibold text-white">
                    {review.traveler} · <span className="font-normal text-white/75">{review.origin}</span>
                  </p>
                  <p className="text-[13px] text-[#FCD34D] mt-0.5">
                    {review.tourTitle}
                  </p>
                  <p className="text-[12px] font-medium text-white/65 mt-1.5 tabular-nums">
                    {review.verifiedDetail}
                  </p>
                </footer>
              </blockquote>
            );
          })}
        </div>
      </div>
    </section>
  );
}
