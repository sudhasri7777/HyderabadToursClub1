import { useMemo, useState } from 'react';
import { ArrowLeft, Search, X } from 'lucide-react';
import { TOURS, Tour, TourCategory, TourRegion } from '../data/tours';
import {
  ALL_PILGRIM_TOURS,
  NORTH_INDIA_PILGRIM_TOURS,
  SOUTH_INDIA_PILGRIM_TOURS,
  PilgrimTour,
} from '../data/pilgrimTours';
import {
  INTERNATIONAL_TOURS,
  InternationalTour,
} from '../data/internationalTours';
import {
  HOLIDAY_PACKAGES,
  HolidayPackage,
} from '../data/holidayPackages';
import { OvalTourCard } from './OvalTourCard';

export type TourRegionMode = 'all' | 'domestic' | 'international';

interface AllToursViewProps {
  regionMode?: TourRegionMode;
  initialDomesticType?: DomesticTripType;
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

export type DomesticTripType =
  | 'All Domestic'
  | 'Pilgrim Tours'
  | 'Educational Tours'
  | 'Adventurous Tours'
  | 'Holiday Packages'
  | 'Honeymoon Trips'
  | 'Business Trips';

export const DOMESTIC_TRIP_TYPES: { id: DomesticTripType; label: string; description: string; tourIds: string[] }[] = [
  {
    id: 'All Domestic',
    label: 'All Domestic',
    description:
      'Explore all 14 scheduled domestic India circuits across Pilgrim, Educational, Adventurous, Holiday, Honeymoon, and Business categories.',
    tourIds: [],
  },
  {
    id: 'Pilgrim Tours',
    label: 'Pilgrim Tours',
    description: 'South India and North India sacred temple yatras, Jyotirlinga circuits, Chardham, and Kailash pilgrimages.',
    tourIds: ALL_PILGRIM_TOURS.map((t) => t.id),
  },
  {
    id: 'Educational Tours',
    label: 'Educational Tours',
    description: 'UNESCO monuments, royal history, heritage architecture, and wildlife ecology tours across India.',
    tourIds: [
      'madhya-pradesh-heritage-wildlife-5n6d-tour',
      'karnataka-hampi-coorg-5n6d-tour',
      'west-bengal-kolkata-sundarbans-4n5d-tour',
    ],
  },
  {
    id: 'Adventurous Tours',
    label: 'Adventurous Tours',
    description: 'Himalayan mountain routes, wildlife safaris, Brahmaputra ferries, and coastal cliff trails.',
    tourIds: [
      'kullu-manali-4n5d-tour',
      'assam-kaziranga-majuli-4n5d-tour',
      'konkan-gokarna-coastal-4n5d-tour',
    ],
  },
  {
    id: 'Holiday Packages',
    label: 'Holiday Packages',
    description:
      'Goa, Royal Rajasthan, Shimla-Manali, East India, Daman & Diu, Dadra & Nagar Haveli, Kolkata-Darjeeling, Nainital, Mahabaleshwar-Lonavala-Khandala, Lakshadweep & Jammu-Kashmir.',
    tourIds: HOLIDAY_PACKAGES.map((t) => t.id),
  },
  {
    id: 'Honeymoon Trips',
    label: 'Honeymoon Trips',
    description: 'Private houseboats, Dal Lake shikaras, misty tea hills, and scenic retreats tailored for couples.',
    tourIds: [
      'kerala-backwaters-5n6d-tour',
      'kashmir-srinagar-gulmarg-5n6d-tour',
    ],
  },
  {
    id: 'Business Trips',
    label: 'Business Trips',
    description: 'Executive retreats, corporate offsites, and incentive travel packages in India.',
    tourIds: [
      'goa-beaches-heritage-3n4d-tour',
    ],
  },
];

export const DOMESTIC_TRIP_MAP = Object.fromEntries(
  DOMESTIC_TRIP_TYPES.map((item) => [item.id, item])
) as Record<DomesticTripType, (typeof DOMESTIC_TRIP_TYPES)[number]>;

const INTERNATIONAL_CATEGORY_FILTERS: { id: TourCategory; label: string }[] = [
  { id: 'All Tours', label: 'All International' },
  { id: 'Cultural & Heritage', label: 'Cultural & Heritage' },
  { id: 'Fjord & Coastal', label: 'Fjord & Coastal' },
  { id: 'Mountain & Alpine', label: 'Mountain & Alpine' },
  { id: 'Desert & Astronomy', label: 'Desert & Astronomy' },
];

const SHORT_TOUR_TITLES: Record<string, string> = {
  'kerala-backwaters-5n6d-tour': 'Kerala Backwaters',
  'kullu-manali-4n5d-tour': 'Kullu & Manali',
  'darjeeling-3n4d-tour': 'Darjeeling Tea Hills',
  'rajasthan-royal-8n9d-tour': 'Royal Rajasthan',
  'gujarat-rann-gir-5n6d-tour': 'Gujarat Rann & Gir',
  'madhya-pradesh-heritage-wildlife-5n6d-tour': 'Madhya Pradesh Heritage',
  'goa-beaches-heritage-3n4d-tour': 'Goa Beaches & Heritage',
  'varanasi-ganga-sarnath-3n4d-tour': 'Varanasi & Sarnath',
  'konkan-gokarna-coastal-4n5d-tour': 'Konkan & Gokarna',
  'tamilnadu-temples-coast-5n6d-tour': 'Tamil Nadu Temples',
  'karnataka-hampi-coorg-5n6d-tour': 'Karnataka Hampi & Coorg',
  'assam-kaziranga-majuli-4n5d-tour': 'Assam Kaziranga & Majuli',
  'west-bengal-kolkata-sundarbans-4n5d-tour': 'Kolkata & Sundarbans',
  'kashmir-srinagar-gulmarg-5n6d-tour': 'Kashmir Valley',
  'bali-ubud-5n6d-tour': 'Bali & Ubud',
  'srilanka-scenic-8n9d-tour': 'Sri Lanka',
  'kyoto-ryokan-5n6d-tour': 'Kyoto, Japan',
  'dolomites-alpine-5n6d-tour': 'Italian Dolomites',
  'hardangerfjord-norway-4n5d-tour': 'Norway Fjords',
  'lofoten-arctic-5n6d-tour': 'Lofoten Arctic',
  'paros-cyclades-4n5d-tour': 'Paros, Greece',
  'atacama-desert-4n5d-tour': 'Atacama, Chile',
};

export function AllToursView({
  regionMode = 'all',
  initialDomesticType = 'All Domestic',
  onSelectTour,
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
  const [selectedDomesticType, setSelectedDomesticType] = useState<DomesticTripType>(initialDomesticType);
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
      if (isDomesticOnly && selectedDomesticType !== 'All Domestic') {
        const allowedIds = DOMESTIC_TRIP_MAP[selectedDomesticType]?.tourIds ?? [];
        if (!allowedIds.includes(tour.id)) {
          return false;
        }
      }
      if (isInternationalOnly && selectedCategory !== 'All Tours' && tour.category !== selectedCategory) {
        return false;
      }
      if (!normalizedQuery) {
        return true;
      }
      const searchable = `${tour.title} ${tour.subtitle} ${tour.city} ${tour.country} ${tour.region} ${tour.category}`.toLowerCase();
      return searchable.includes(normalizedQuery);
    });
  }, [effectiveRegion, isDomesticOnly, isInternationalOnly, selectedDomesticType, selectedCategory, normalizedQuery]);

  const sortTours = (list: Tour[]) => {
    if (sortOrder === 'price-asc') return [...list].sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    if (sortOrder === 'price-desc') return [...list].sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    return list;
  };

  const indiaTours = useMemo(
    () => (isInternationalOnly ? [] : sortTours(matchingTours.filter((tour) => tour.region === 'India'))),
    [isInternationalOnly, matchingTours, sortOrder]
  );

  const internationalTours = useMemo(() => {
    if (isDomesticOnly) return [];
    if (isInternationalOnly) {
      const filtered = INTERNATIONAL_TOURS.filter((tour) => {
        if (selectedCategory !== 'All Tours' && tour.category !== selectedCategory) {
          return false;
        }
        if (!normalizedQuery) return true;
        const searchable = `${tour.shortTitle} ${tour.title} ${tour.subtitle} ${tour.city} ${tour.country} ${tour.region} ${tour.category}`.toLowerCase();
        return searchable.includes(normalizedQuery);
      });
      return sortTours(filtered);
    }
    return sortTours(matchingTours.filter((tour) => tour.region === 'Worldwide'));
  }, [isDomesticOnly, isInternationalOnly, selectedCategory, normalizedQuery, matchingTours, sortOrder]);

  const isPilgrimView = isDomesticOnly && selectedDomesticType === 'Pilgrim Tours';
  const isHolidayView = isDomesticOnly && selectedDomesticType === 'Holiday Packages';

  const filterAndSortPilgrims = (list: PilgrimTour[]) => {
    const filtered = normalizedQuery
      ? list.filter((tour) => {
          const searchable = `${tour.title} ${tour.shortTitle} ${tour.subtitle} ${tour.city} ${tour.country} ${tour.pilgrimRegion}`.toLowerCase();
          return searchable.includes(normalizedQuery);
        })
      : list;
    return sortTours(filtered) as PilgrimTour[];
  };

  const filteredSouthPilgrims = useMemo(
    () => (isPilgrimView ? filterAndSortPilgrims(SOUTH_INDIA_PILGRIM_TOURS) : []),
    [isPilgrimView, normalizedQuery, sortOrder]
  );

  const filteredNorthPilgrims = useMemo(
    () => (isPilgrimView ? filterAndSortPilgrims(NORTH_INDIA_PILGRIM_TOURS) : []),
    [isPilgrimView, normalizedQuery, sortOrder]
  );

  const filteredHolidayPackages = useMemo(() => {
    if (!isHolidayView) return [];
    const filtered = normalizedQuery
      ? HOLIDAY_PACKAGES.filter((tour) => {
          const searchable = `${tour.title} ${tour.shortTitle} ${tour.subtitle} ${tour.city} ${tour.country} ${tour.category}`.toLowerCase();
          return searchable.includes(normalizedQuery);
        })
      : HOLIDAY_PACKAGES;
    return sortTours(filtered) as HolidayPackage[];
  }, [isHolidayView, normalizedQuery, sortOrder]);

  const displayMatchCount = isPilgrimView
    ? filteredSouthPilgrims.length + filteredNorthPilgrims.length
    : isHolidayView
      ? filteredHolidayPackages.length
      : isInternationalOnly
        ? internationalTours.length
        : matchingTours.length;

  const totalIndiaCount = useMemo(
    () => TOURS.filter((tour) => tour.region === 'India').length,
    []
  );
  const totalInternationalCount = useMemo(
    () => (isInternationalOnly ? INTERNATIONAL_TOURS.length : TOURS.filter((tour) => tour.region === 'Worldwide').length),
    [isInternationalOnly]
  );

  const domesticTypeCounts = useMemo(() => {
    const counts: Record<DomesticTripType, number> = {
      'All Domestic': totalIndiaCount,
      'Pilgrim Tours': ALL_PILGRIM_TOURS.length,
      'Educational Tours': DOMESTIC_TRIP_MAP['Educational Tours'].tourIds.length,
      'Adventurous Tours': DOMESTIC_TRIP_MAP['Adventurous Tours'].tourIds.length,
      'Holiday Packages': HOLIDAY_PACKAGES.length,
      'Honeymoon Trips': DOMESTIC_TRIP_MAP['Honeymoon Trips'].tourIds.length,
      'Business Trips': DOMESTIC_TRIP_MAP['Business Trips'].tourIds.length,
    };
    return counts;
  }, [totalIndiaCount]);

  const categoryCounts = useMemo(() => {
    const scope = isInternationalOnly ? INTERNATIONAL_TOURS : TOURS;
    const counts: Record<string, number> = { 'All Tours': scope.length };
    for (const tour of scope) {
      counts[tour.category] = (counts[tour.category] || 0) + 1;
    }
    return counts;
  }, [isInternationalOnly]);

  const activeCategoryFilters = INTERNATIONAL_CATEGORY_FILTERS;

  const isSpecificDomesticType = isDomesticOnly && selectedDomesticType !== 'All Domestic';

  const kickerText = isSpecificDomesticType
    ? `Domestic Tours · ${domesticTypeCounts[selectedDomesticType]} ${domesticTypeCounts[selectedDomesticType] === 1 ? 'Tour' : 'Tours'}`
    : isDomesticOnly
      ? `All India Circuits · ${totalIndiaCount} Domestic Tours`
      : isInternationalOnly
        ? `Global Small-Group Circuits · ${totalInternationalCount} International Tours`
        : `Complete Domestic & International Directory · ${TOURS.length} Tours`;

  const headingText = isSpecificDomesticType
    ? selectedDomesticType
    : isDomesticOnly
      ? 'Domestic Tours'
      : isInternationalOnly
        ? 'International Tours'
        : 'All Available Tours';

  const subtitleText = isSpecificDomesticType
    ? DOMESTIC_TRIP_MAP[selectedDomesticType].description
    : isDomesticOnly
      ? 'Choose a category to view only Pilgrim Tours, Educational Tours, Adventurous Tours, Holiday Packages, Honeymoon Trips, or Business Trips.'
      : isInternationalOnly
        ? 'Explore all 12 international tours across Sri Lanka, Nepal, Bhutan, Tibet, Myanmar, Indonesia, Vietnam, Dubai, Way to Heaven Thailand, Singapore-Malaysia, Maldives, and Cambodia.'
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
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#475569] hover:text-[#B45309] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <p className="text-[13px] font-semibold text-[#B45309] mb-2">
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
                className="w-full h-11 pl-9 pr-8 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[13.5px] text-[#0E131F] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#D97706]"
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
          {isDomesticOnly ? (
            <div
              role="tablist"
              aria-label="Filter domestic tours by trip type"
              className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-[#E2E5EB] rounded-[16px] w-fit"
            >
              {(selectedDomesticType === 'All Domestic'
                ? DOMESTIC_TRIP_TYPES
                : DOMESTIC_TRIP_TYPES.filter((item) => item.id === selectedDomesticType)
              ).map((item) => {
                const active = selectedDomesticType === item.id;
                const count = domesticTypeCounts[item.id];

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedDomesticType(item.id)}
                    className={`px-3.5 py-2 text-[13px] font-semibold rounded-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                      active
                        ? 'bg-[#FBB019] text-[#0E131F]'
                        : 'text-[#475569] hover:text-[#0E131F]'
                    }`}
                  >
                    {item.label} ({count})
                  </button>
                );
              })}
            </div>
          ) : isInternationalOnly ? (
            <div
              role="tablist"
              aria-label="Filter international tours by category"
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
                      className={`px-4 py-2 text-[13px] font-semibold rounded-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                        active
                          ? 'bg-[#FBB019] text-[#0E131F]'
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
                    className={`px-4 py-2 text-[13px] font-semibold rounded-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                      active
                        ? 'bg-[#FBB019] text-[#0E131F]'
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
              className="h-10 px-3.5 bg-white border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] focus:outline-none focus:border-[#D97706]"
            >
              <option value="featured">Sort: Recommended</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
            <p className="h-10 px-4 inline-flex items-center bg-white/95 border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] tabular-nums whitespace-nowrap">
              Showing {displayMatchCount} {displayMatchCount === 1 ? 'tour' : 'tours'}
            </p>
          </div>
        </div>

        {/* Empty Search State */}
        {displayMatchCount === 0 ? (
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
                  setSelectedDomesticType('All Domestic');
                  setSearchQuery('');
                }}
                className="px-5 py-2.5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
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
        ) : isPilgrimView ? (
          <div className="space-y-8">
            {/* 1. South India Pilgrim Tours Card */}
            {filteredSouthPilgrims.length > 0 && (
              <div className="bg-white/95 border border-white/80 rounded-[26px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(0,21,90,0.3)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[#E2E5EB]">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#B45309] mb-1">
                      1. South India Pilgrim Tours
                    </p>
                    <h2 className="font-display text-[26px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em]">
                      South India Pilgrim Tours
                    </h2>
                    <p className="text-[14px] text-[#475569] mt-0.5">
                      Karnataka Spl Yatra, Tamilnadu Darshan &amp; God&apos;s Own Country Kerala Spl
                    </p>
                  </div>
                  <span className="text-[13px] font-bold text-[#B45309] tabular-nums shrink-0">
                    {filteredSouthPilgrims.length} {filteredSouthPilgrims.length === 1 ? 'Yatra' : 'Yatras'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 sm:gap-6 justify-items-center max-w-[760px] mx-auto">
                  {filteredSouthPilgrims.map((tour) => (
                    <OvalTourCard
                      key={tour.id}
                      image={tour.image}
                      imageAlt={tour.imageAlt}
                      title={tour.shortTitle}
                      meta={tour.durationLabel.replace(' Nights / ', 'N / ').replace(' Days', 'D')}
                      onClick={() => onSelectTour(tour)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 2. North India Pilgrim Tours Card */}
            {filteredNorthPilgrims.length > 0 && (
              <div className="bg-white/95 border border-white/80 rounded-[26px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(0,21,90,0.3)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[#E2E5EB]">
                  <div>
                    <p className="text-[12.5px] font-bold text-[#B45309] mb-1">
                      2. North India Pilgrim Tours
                    </p>
                    <h2 className="font-display text-[26px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em]">
                      North India Pilgrim Tours
                    </h2>
                    <p className="text-[14px] text-[#475569] mt-0.5">
                      Kashi, Panch Dwarka, Jyotirlinga, Puri Jagannath, Maharashtra, Vaishnodevi, Chardham, Amarnath, Manasarovar &amp; Kailash Yatras
                    </p>
                  </div>
                  <span className="text-[13px] font-bold text-[#B45309] tabular-nums shrink-0">
                    {filteredNorthPilgrims.length} {filteredNorthPilgrims.length === 1 ? 'Yatra' : 'Yatras'}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5 justify-items-center">
                  {filteredNorthPilgrims.map((tour) => (
                    <OvalTourCard
                      key={tour.id}
                      image={tour.image}
                      imageAlt={tour.imageAlt}
                      title={tour.shortTitle}
                      meta={tour.durationLabel.replace(' Nights / ', 'N / ').replace(' Days', 'D')}
                      onClick={() => onSelectTour(tour)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : isHolidayView ? (
          <div className="bg-white/95 border border-white/80 rounded-[26px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(0,21,90,0.3)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[#E2E5EB]">
              <div>
                <p className="text-[12.5px] font-bold text-[#B45309] mb-1">
                  Domestic Holiday Packages
                </p>
                <h2 className="font-display text-[26px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em]">
                  Holiday Packages
                </h2>
                <p className="text-[14px] text-[#475569] mt-0.5">
                  Goa, Rajasthan, Shimla-Manali, East India, Daman &amp; Diu, Dadra &amp; Nagar Haveli, Kolkata-Darjeeling, Nainital, Mahabaleshwar-Lonavala-Khandala, Lakshadweep &amp; Jammu-Kashmir
                </p>
              </div>
              <span className="text-[13px] font-bold text-[#B45309] tabular-nums shrink-0">
                {filteredHolidayPackages.length} {filteredHolidayPackages.length === 1 ? 'Package' : 'Packages'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5 justify-items-center">
              {filteredHolidayPackages.map((tour) => (
                <OvalTourCard
                  key={tour.id}
                  image={tour.image}
                  imageAlt={tour.imageAlt}
                  title={tour.shortTitle}
                  meta={tour.durationLabel.replace(' Nights / ', 'N / ').replace(' Days', 'D')}
                  onClick={() => onSelectTour(tour)}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Domestic (India) Tours Section */}
            {indiaTours.length > 0 && (
              <div className="bg-white/95 border border-white/80 rounded-[26px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(0,21,90,0.3)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[#E2E5EB]">
                  <div>
                    <h2 className="font-display text-[26px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em]">
                      {isDomesticOnly && selectedDomesticType !== 'All Domestic'
                        ? selectedDomesticType
                        : 'Domestic Tours'}
                    </h2>
                    <p className="text-[14px] text-[#475569] mt-0.5 font-medium">
                      {isDomesticOnly
                        ? DOMESTIC_TRIP_MAP[selectedDomesticType].description
                        : 'Kerala, Kashmir, Gujarat, Rajasthan, Goa, Karnataka, Tamil Nadu, Varanasi, Madhya Pradesh, Assam, West Bengal & Coastal India'}
                    </p>
                  </div>
                  <span className="text-[13px] font-bold text-[#B45309] tabular-nums shrink-0">
                    {indiaTours.length} {indiaTours.length === 1 ? 'Itinerary' : 'Itineraries'}
                  </span>
                </div>

                <div
                  className={
                    indiaTours.length <= 3
                      ? 'flex flex-wrap justify-center gap-5 sm:gap-6'
                      : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5 justify-items-center'
                  }
                >
                  {indiaTours.map((tour) => (
                    <OvalTourCard
                      key={tour.id}
                      image={tour.image}
                      imageAlt={tour.imageAlt}
                      title={SHORT_TOUR_TITLES[tour.id] ?? tour.city}
                      meta={tour.durationLabel.replace(' Nights / ', 'N / ').replace(' Days', 'D')}
                      onClick={() => onSelectTour(tour)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* International Tours Section */}
            {internationalTours.length > 0 && (
              <div className="bg-white/95 border border-white/80 rounded-[26px] p-6 sm:p-8 shadow-[0_12px_32px_-12px_rgba(0,21,90,0.3)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6 pb-4 border-b border-[#E2E5EB]">
                  <div>
                    <h2 className="font-display text-[26px] lg:text-[32px] font-bold text-[#0E131F] tracking-[-0.02em]">
                      International Tours
                    </h2>
                    <p className="text-[14px] text-[#475569] mt-0.5 font-medium">
                      {isInternationalOnly
                        ? 'Sri Lanka, Nepal, Bhutan, Tibet, Myanmar, Indonesia, Vietnam, Dubai, Way to Heaven Thailand, Singapore-Malaysia, Maldives & Cambodia'
                        : 'Bali, Sri Lanka, Kyoto, Italian Dolomites, Norway Fjords & Lofoten, Greece & Atacama Desert'}
                    </p>
                  </div>
                  <span className="text-[13px] font-bold text-[#B45309] tabular-nums shrink-0">
                    {internationalTours.length} {internationalTours.length === 1 ? 'Itinerary' : 'Itineraries'}
                  </span>
                </div>

                <div
                  className={
                    internationalTours.length <= 3
                      ? 'flex flex-wrap justify-center gap-5 sm:gap-6'
                      : 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4 sm:gap-5 justify-items-center'
                  }
                >
                  {internationalTours.map((tour) => (
                    <OvalTourCard
                      key={tour.id}
                      image={tour.image}
                      imageAlt={tour.imageAlt}
                      title={
                        'shortTitle' in tour
                          ? (tour as InternationalTour).shortTitle
                          : SHORT_TOUR_TITLES[tour.id] ?? tour.city
                      }
                      meta={tour.durationLabel.replace(' Nights / ', 'N / ').replace(' Days', 'D')}
                      onClick={() => onSelectTour(tour)}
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
