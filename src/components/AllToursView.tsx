import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { TOURS, Tour, TourCategory, TourRegion } from '../data/tours';
import { TourCard } from './TourCard';

export type TourRegionMode = 'all' | 'domestic' | 'international';

interface AllToursViewProps {
  regionMode?: TourRegionMode;
  cartTourIds: string[];
  onSelectTour: (tour: Tour) => void;
  onQuickBook: (tour: Tour) => void;
  onBackToHome: () => void;
  onGoToPrivateInquiry: () => void;
}

const REGION_FILTERS: { id: TourRegion; label: string }[] = [
  { id: 'All Regions', label: 'All Tours' },
  { id: 'India', label: 'Domestic Tours' },
  { id: 'Worldwide', label: 'International Tours' },
];

const DOMESTIC_CATEGORY_FILTERS: { id: TourCategory; label: string }[] = [
  { id: 'All Tours', label: 'All Domestic' },
  { id: 'Cultural & Heritage', label: 'Cultural & Heritage' },
  { id: 'Fjord & Coastal', label: 'Coastal' },
  { id: 'Mountain & Alpine', label: 'Mountain & Hill' },
  { id: 'Desert & Astronomy', label: 'Desert' },
];

const INTERNATIONAL_CATEGORY_FILTERS: { id: TourCategory; label: string }[] = [
  { id: 'All Tours', label: 'All International' },
  { id: 'Cultural & Heritage', label: 'Cultural & Heritage' },
  { id: 'Fjord & Coastal', label: 'Fjord & Coastal' },
  { id: 'Mountain & Alpine', label: 'Mountain & Alpine' },
  { id: 'Desert & Astronomy', label: 'Desert & Astronomy' },
];

export function AllToursView({
  regionMode = 'all',
  cartTourIds,
  onSelectTour,
  onQuickBook,
  onBackToHome,
  onGoToPrivateInquiry,
}: AllToursViewProps) {
  const isDomesticOnly = regionMode === 'domestic';
  const isInternationalOnly = regionMode === 'international';
  const isLockedRegion = isDomesticOnly || isInternationalOnly;

  const [selectedRegion, setSelectedRegion] = useState<TourRegion>(
    isDomesticOnly ? 'India' : isInternationalOnly ? 'Worldwide' : 'All Regions'
  );
  const [selectedCategory, setSelectedCategory] = useState<TourCategory>('All Tours');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const effectiveRegion: TourRegion = isDomesticOnly
    ? 'India'
    : isInternationalOnly
      ? 'Worldwide'
      : selectedRegion;

  const matchingTours = useMemo(() => {
    return TOURS.filter((tour) => {
      if (effectiveRegion !== 'All Regions' && tour.region !== effectiveRegion) {
        return false;
      }
      if (isLockedRegion && selectedCategory !== 'All Tours' && tour.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const searchable = `${tour.title} ${tour.subtitle} ${tour.city} ${tour.country} ${tour.region} ${tour.category}`.toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [effectiveRegion, isLockedRegion, selectedCategory, normalizedQuery]);

  const sortTours = (list: Tour[]) => {
    if (sortOrder === 'price-asc') return [...list].sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    if (sortOrder === 'price-desc') return [...list].sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    return list;
  };

  const indiaTours = useMemo(
    () => (isInternationalOnly ? [] : sortTours(matchingTours.filter((tour) => tour.region === 'India'))),
    [isInternationalOnly, matchingTours, sortOrder]
  );

  const internationalTours = useMemo(
    () => (isDomesticOnly ? [] : sortTours(matchingTours.filter((tour) => tour.region === 'Worldwide'))),
    [isDomesticOnly, matchingTours, sortOrder]
  );

  const totalIndiaCount = useMemo(
    () => TOURS.filter((tour) => tour.region === 'India').length,
    []
  );
  const totalInternationalCount = useMemo(
    () => TOURS.filter((tour) => tour.region === 'Worldwide').length,
    []
  );

  const categoryCounts = useMemo(() => {
    const scope = isDomesticOnly
      ? TOURS.filter((tour) => tour.region === 'India')
      : isInternationalOnly
        ? TOURS.filter((tour) => tour.region === 'Worldwide')
        : TOURS;
    const counts: Record<string, number> = { 'All Tours': scope.length };
    for (const tour of scope) {
      counts[tour.category] = (counts[tour.category] || 0) + 1;
    }
    return counts;
  }, [isDomesticOnly, isInternationalOnly]);

  const activeCategoryFilters = isDomesticOnly
    ? DOMESTIC_CATEGORY_FILTERS
    : INTERNATIONAL_CATEGORY_FILTERS;

  const kickerText = isDomesticOnly
    ? `All India Circuits · ${totalIndiaCount} Domestic Tours`
    : isInternationalOnly
      ? `Global Small-Group Circuits · ${totalInternationalCount} International Tours`
      : `Complete Domestic & International Directory · ${TOURS.length} Tours`;

  const headingText = isDomesticOnly
    ? 'Domestic Tours'
    : isInternationalOnly
      ? 'International Tours'
      : 'All Available Tours';

  const subtitleText = isDomesticOnly
    ? 'Explore all scheduled India domestic small-group and private departures with destination photography, day-by-day itineraries, and transparent Rs. per-person rates.'
    : isInternationalOnly
      ? 'Explore all scheduled international small-group and private departures across Bali, Sri Lanka, Japan, Italy, Norway, Greece, and Chile with transparent Rs. per-person rates.'
      : 'Browse every scheduled domestic India circuit and international small-group departure with destination photography, day-by-day itineraries, and transparent Rs. per-person rates.';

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
              {kickerText}
            </p>
            <h1 className="font-display text-[36px] lg:text-[48px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.06] text-balance">
              {headingText}
            </h1>
            <p className="text-[15px] leading-[1.6] text-[#475569] mt-3">
              {subtitleText}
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
                placeholder={
                  isDomesticOnly
                    ? 'Search state, city, tour...'
                    : isInternationalOnly
                      ? 'Search country, city, tour...'
                      : 'Search country, city, tour...'
                }
                aria-label={
                  isDomesticOnly
                    ? 'Search domestic India tours'
                    : isInternationalOnly
                      ? 'Search international tours'
                      : 'Search domestic and international tours'
                }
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

        {/* Filter Tabs */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          {isLockedRegion ? (
            <div
              role="tablist"
              aria-label={
                isDomesticOnly
                  ? 'Filter domestic tours by category'
                  : 'Filter international tours by category'
              }
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-[#E2E5EB] rounded-[16px] w-fit"
            >
              {activeCategoryFilters
                .filter((item) => (categoryCounts[item.id] ?? 0) > 0)
                .map((item) => {
                  const active = selectedCategory === item.id;
                  const count = categoryCounts[item.id] ?? 0;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setSelectedCategory(item.id)}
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
          ) : (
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
                      : totalInternationalCount;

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
          )}

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Sort tours by price"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as 'featured' | 'price-asc' | 'price-desc')}
              className="h-10 px-3.5 bg-white border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] focus:outline-none focus:border-[#FCD34D]"
            >
              <option value="featured">Sort: Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <p className="text-[13px] font-medium text-white/80 tabular-nums whitespace-nowrap">
              Showing {matchingTours.length} {matchingTours.length === 1 ? 'tour' : 'tours'}
            </p>
          </div>
        </div>

        {/* Empty Search State */}
        {matchingTours.length === 0 ? (
          <div className="bg-white border border-[#E2E5EB] rounded-[26px] p-12 text-center">
            <h2 className="font-display text-[26px] font-bold text-[#0E131F] mb-2">
              {isDomesticOnly
                ? 'No matching domestic tours found'
                : isInternationalOnly
                  ? 'No matching international tours found'
                  : 'No matching domestic or international tours found'}
            </h2>
            <p className="text-[15px] text-[#475569] max-w-md mx-auto mb-6">
              {isDomesticOnly
                ? `Clear your search or category filter to view all ${totalIndiaCount} domestic India departures, or request a custom private group itinerary.`
                : isInternationalOnly
                  ? `Clear your search or category filter to view all ${totalInternationalCount} international departures, or request a custom private group itinerary.`
                  : `Clear your search filter to view all ${TOURS.length} scheduled departures, or request a custom private group itinerary.`}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (!isLockedRegion) setSelectedRegion('All Regions');
                  setSelectedCategory('All Tours');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
              >
                {isDomesticOnly
                  ? `Show All ${totalIndiaCount} Domestic Tours`
                  : isInternationalOnly
                    ? `Show All ${totalInternationalCount} International Tours`
                    : `Show All ${TOURS.length} Tours`}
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
            {/* Domestic (India) Tours Section */}
            {indiaTours.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5 pb-3 border-b border-white/20">
                  <div>
                    <h2 className="font-display text-[28px] lg:text-[32px] font-bold text-white tracking-[-0.02em]">
                      Domestic Tours
                    </h2>
                    <p className="text-[14px] text-white/75 mt-0.5">
                      Kerala, Kashmir, Gujarat, Rajasthan, Goa, Karnataka, Tamil Nadu, Varanasi, Madhya Pradesh, Assam, West Bengal &amp; Coastal India
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#FCD34D] tabular-nums shrink-0">
                    {indiaTours.length} {indiaTours.length === 1 ? 'Itinerary' : 'Itineraries'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {indiaTours.map((tour) => (
                    <TourCard
                      key={tour.id}
                      tour={tour}
                      isInCart={cartTourIds.includes(tour.id)}
                      onSelect={onSelectTour}
                      onQuickBook={onQuickBook}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* International Tours Section */}
            {internationalTours.length > 0 && (
              <div>
                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-5 pb-3 border-b border-white/20">
                  <div>
                    <h2 className="font-display text-[28px] lg:text-[32px] font-bold text-white tracking-[-0.02em]">
                      International Tours
                    </h2>
                    <p className="text-[14px] text-white/75 mt-0.5">
                      Bali, Sri Lanka, Kyoto, Italian Dolomites, Norway Fjords &amp; Lofoten, Greece &amp; Atacama Desert
                    </p>
                  </div>
                  <span className="text-[13px] font-semibold text-[#FCD34D] tabular-nums shrink-0">
                    {internationalTours.length} {internationalTours.length === 1 ? 'Itinerary' : 'Itineraries'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {internationalTours.map((tour) => (
                    <TourCard
                      key={tour.id}
                      tour={tour}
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
