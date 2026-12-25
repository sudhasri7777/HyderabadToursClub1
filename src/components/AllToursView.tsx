import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { TOURS, Tour, TourRegion } from '../data/tours';
import { TourCard } from './TourCard';

interface AllToursViewProps {
  cartTourIds: string[];
  onSelectTour: (tour: Tour) => void;
  onQuickBook: (tour: Tour) => void;
  onBackToHome: () => void;
  onGoToPrivateInquiry: () => void;
}

const REGION_FILTERS: { id: TourRegion; label: string }[] = [
  { id: 'All Regions', label: 'All Tours' },
  { id: 'India', label: 'India Tours' },
  { id: 'Worldwide', label: 'Worldwide Tours' },
];

export function AllToursView({
  cartTourIds,
  onSelectTour,
  onQuickBook,
  onBackToHome,
  onGoToPrivateInquiry,
}: AllToursViewProps) {
  const [selectedRegion, setSelectedRegion] = useState<TourRegion>('All Regions');
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchingTours = useMemo(() => {
    return TOURS.filter((tour) => {
      if (selectedRegion !== 'All Regions' && tour.region !== selectedRegion) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const searchable = `${tour.title} ${tour.subtitle} ${tour.city} ${tour.country} ${tour.region} ${tour.category}`.toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [selectedRegion, normalizedQuery]);

  const indiaTours = useMemo(
    () => matchingTours.filter((tour) => tour.region === 'India'),
    [matchingTours]
  );

  const worldwideTours = useMemo(
    () => matchingTours.filter((tour) => tour.region === 'Worldwide'),
    [matchingTours]
  );

  const totalIndiaCount = useMemo(
    () => TOURS.filter((tour) => tour.region === 'India').length,
    []
  );
  const totalWorldwideCount = useMemo(
    () => TOURS.filter((tour) => tour.region === 'Worldwide').length,
    []
  );

  return (
    <section className="py-10 lg:py-14">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        {/* Bento Header Card */}
        <div className="bg-white border border-[#E2E5EB] rounded-[26px] p-6 sm:p-8 lg:p-10 mb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] hover:text-[#0F2BD6] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <p className="text-[13px] font-semibold text-[#0F2BD6] mb-2">
              Complete India &amp; Worldwide Directory · {TOURS.length} Guided Tours
            </p>
            <h1 className="font-display text-[36px] lg:text-[48px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.06] text-balance">
              All Available Tours
            </h1>
            <p className="text-[15px] leading-[1.6] text-[#475569] mt-3">
              Browse every scheduled India circuit and worldwide small-group departure with destination photography, day-by-day itineraries, and transparent Rs. per-person rates.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-3 self-start lg:self-end w-full lg:w-auto">
            {/* Search Box */}
            <div className="relative flex-1 sm:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search country, city, tour..."
                aria-label="Search India and worldwide tours"
                className="w-full h-11 pl-9 pr-8 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[13.5px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F2BD6]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear tour search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#0E131F] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Region Filter Tabs */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter tours by region"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-[#E2E5EB] rounded-[16px] w-fit"
          >
            {REGION_FILTERS.map((item) => {
              const active = selectedRegion === item.id;
              const count =
                item.id === 'All Regions'
                  ? TOURS.length
                  : item.id === 'India'
                    ? totalIndiaCount
                    : totalWorldwideCount;

              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedRegion(item.id)}
                  className={`px-4 py-2 text-[13px] font-semibold rounded-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6] ${
                    active
                      ? 'bg-[#0F2BD6] text-white'
                      : 'text-[#475569] hover:text-[#0E131F]'
                  }`}
                >
                  {item.label} ({count})
                </button>
              );
            })}
          </div>

          <p className="text-[13px] font-medium text-[#475569] tabular-nums">
            Showing {matchingTours.length} {matchingTours.length === 1 ? 'tour' : 'tours'}
          </p>
        </div>

        {/* Empty Search State */}
        {matchingTours.length === 0 ? (
          <div className="bg-white border border-[#E2E5EB] rounded-[26px] p-12 text-center">
            <h2 className="font-display text-[26px] font-bold text-[#0E131F] mb-2">
              No matching India or worldwide tours found
            </h2>
            <p className="text-[15px] text-[#475569] max-w-md mx-auto mb-6">
              Clear your search filter to view all {TOURS.length} scheduled departures, or request a custom private group itinerary.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedRegion('All Regions');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
              >
                Show All {TOURS.length} Tours
              </button>
              <button
                type="button"
                onClick={onGoToPrivateInquiry}
                className="px-5 py-2.5 bg-[#F4F5F7] border border-[#E2E5EB] hover:border-[#0E131F] text-[#0E131F] text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
              >
                Request Private Tour
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-14">
            {/* India Tours Section */}
            {indiaTours.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5 pb-3 border-b border-[#E2E5EB]">
                  <div>
                    <h2 className="font-display text-[28px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em]">
                      India Tours
                    </h2>
                    <p className="text-[14px] text-[#475569] mt-0.5">
                      Kerala, Kashmir, Gujarat, Rajasthan, Goa, Karnataka, Tamil Nadu, Varanasi, Madhya Pradesh, Assam, West Bengal &amp; Coastal India
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#0F2BD6] tabular-nums shrink-0">
                    {indiaTours.length} {indiaTours.length === 1 ? 'Itinerary' : 'Itineraries'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {indiaTours.map((tour, index) => (
                    <TourCard
                      key={tour.id}
                      tour={tour}
                      featured={index === 0 && indiaTours.length >= 4 && !normalizedQuery}
                      isInCart={cartTourIds.includes(tour.id)}
                      onSelect={onSelectTour}
                      onQuickBook={onQuickBook}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Worldwide Tours Section */}
            {worldwideTours.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5 pb-3 border-b border-[#E2E5EB]">
                  <div>
                    <h2 className="font-display text-[28px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em]">
                      Worldwide Tours
                    </h2>
                    <p className="text-[14px] text-[#475569] mt-0.5">
                      Bali, Sri Lanka, Kyoto, Italian Dolomites, Norway Fjords &amp; Lofoten, Greece &amp; Atacama Desert
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#0F2BD6] tabular-nums shrink-0">
                    {worldwideTours.length} {worldwideTours.length === 1 ? 'Itinerary' : 'Itineraries'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {worldwideTours.map((tour, index) => (
                    <TourCard
                      key={tour.id}
                      tour={tour}
                      featured={index === 0 && worldwideTours.length >= 4 && !normalizedQuery}
                      isInCart={cartTourIds.includes(tour.id)}
                      onSelect={onSelectTour}
                      onQuickBook={onQuickBook}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
