import { ArrowUpRight } from 'lucide-react';
import { TOUR_GUIDES, TOUR_REVIEWS, TOURS, Tour } from '../data/tours';

interface GuidesSectionProps {
  onSelectTour: (tour: Tour) => void;
}

export function GuidesSection({ onSelectTour }: GuidesSectionProps) {
  return (
    <section id="guides" className="py-16 lg:py-24 bg-white border-y border-slate-200/80">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Lead Tour Guides */}
        <div className="mb-16">
          <div className="max-w-xl mb-10">
            <p className="text-[13px] font-medium text-[#0F766E] mb-2">
              Specialist Guide Roster
            </p>
            <h2 className="font-display text-[32px] lg:text-[42px] font-medium text-slate-900 tracking-tight leading-[1.12] text-balance mb-3">
              Led in person by resident scholars and certified guides
            </h2>
            <p className="text-[15px] leading-[1.65] text-slate-600">
              Every departure is guided directly by a specialist who lives in the region—never handed off to rotating third-party operators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {TOUR_GUIDES.map((guide) => {
              const linkedTour = TOURS.find((t) => t.id === guide.featuredTourId);
              return (
                <article
                  key={guide.name}
                  className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-6 lg:p-7 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between text-[12px] font-medium text-slate-500 mb-3">
                      <span>{guide.region}</span>
                      <span className="font-mono tabular-nums text-slate-700">
                        {guide.yearsGuiding} yrs
                      </span>
                    </div>
                    <h3 className="font-display text-[26px] font-medium text-slate-900 leading-tight mb-1">
                      {guide.name}
                    </h3>
                    <p className="text-[13px] font-semibold text-[#0F766E] mb-3">
                      {guide.specialty}
                    </p>
                    <p className="text-[14px] leading-[1.6] text-slate-600 mb-5">
                      {guide.bio}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 flex items-center justify-between gap-3">
                    <span className="text-[12px] text-slate-500">{guide.languages}</span>
                    {linkedTour && (
                      <button
                        type="button"
                        onClick={() => onSelectTour(linkedTour)}
                        className="text-[13px] font-semibold text-slate-900 hover:text-[#0F766E] inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap shrink-0"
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

        {/* Verified Guest Reviews */}
        <div id="reviews">
          <p className="text-[13px] font-medium text-slate-500 mb-6">
            Verified Traveler Reviews
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
            {TOUR_REVIEWS.map((review) => (
              <blockquote
                key={review.traveler}
                className="bg-[#F8FAFC] border border-slate-200 rounded-2xl p-7 lg:p-8 flex flex-col justify-between"
              >
                <p className="font-display text-[22px] lg:text-[24px] leading-[1.35] text-slate-900 mb-6">
                  “{review.quote}”
                </p>
                <footer className="pt-5 border-t border-slate-200/80">
                  <p className="text-[14px] font-semibold text-slate-900">
                    {review.traveler} · <span className="font-normal text-slate-600">{review.origin}</span>
                  </p>
                  <p className="text-[13px] text-slate-600 mt-0.5">
                    {review.tourTitle}
                  </p>
                  <p className="text-[12px] font-medium text-[#0F766E] mt-2 tabular-nums">
                    {review.verifiedDetail}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
