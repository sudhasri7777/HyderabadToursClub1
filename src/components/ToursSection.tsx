import { RotateCcw } from 'lucide-react';
import { TOURS, Tour, TourCategory, TourRegion } from '../data/tours';
import { TourCard } from './TourCard';

export type TourSortOrder = 'featured' | 'price-asc' | 'price-desc';

interface ToursSectionProps {
  tours: Tour[];
  totalCount: number;
  selectedCategory: TourCategory;
  selectedRegion: TourRegion;
  selectedGuests: number;
  sortOrder: TourSortOrder;
  cartTourIds: string[];
  onCategoryChange: (category: TourCategory) => void;
  onRegionChange: (region: TourRegion) => void;
  onGuestsChange: (guests: number) => void;
  onSortChange: (order: TourSortOrder) => void;
  onResetFilters: () => void;
  onSelectTour: (tour: Tour) => void;
  onQuickBook: (tour: Tour) => void;
}

const REGION_TABS: { id: TourRegion; label: string }[] = [
  { id: 'All Regions', label: 'All Tours' },
  { id: 'India', label: 'Domestic' },
  { id: 'Worldwide', label: 'International' },
];

const CATEGORY_OPTIONS: TourCategory[] = [
  'All Tours',
  'Cultural & Heritage',
  'Fjord & Coastal',
  'Mountain & Alpine',
  'Desert & Astronomy',
];

const INDIA_COUNT = TOURS.filter((t) => t.region === 'India').length;
const WORLDWIDE_COUNT = TOURS.filter((t) => t.region === 'Worldwide').length;

export function ToursSection({
  tours,
  totalCount,
  selectedCategory,
  selectedRegion,
  selectedGuests,
  sortOrder,
  cartTourIds,
  onCategoryChange,
  onRegionChange,
  onGuestsChange,
  onSortChange,
  onResetFilters,
  onSelectTour,
  onQuickBook,
}: ToursSectionProps) {
  const hasFilters =
    selectedCategory !== 'All Tours' ||
    selectedRegion !== 'All Regions' ||
    selectedGuests > 1 ||
    sortOrder !== 'featured';

  return (
    <section id="tours" className="py-8 lg:py-12">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        {/* Clean, Simple Filter Toolbar */}
        <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-6 sm:p-7 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 border-b border-[#E2E5EB]">
            <div>
              <h2 className="font-display text-[30px] lg:text-[36px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.08]">
                Browse Tours
              </h2>
              <p className="text-[14.5px] text-[#475569] mt-1.5">
                Compare dates, pace, and per-person prices. Click any tour for its full day-by-day schedule.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Filter tours by region"
              className="flex flex-wrap items-center gap-1 p-1 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] self-start lg:self-auto"
            >
              {REGION_TABS.map((tab) => {
                const active = selectedRegion === tab.id;
                const count =
                  tab.id === 'All Regions'
                    ? totalCount
                    : tab.id === 'India'
                      ? INDIA_COUNT
                      : WORLDWIDE_COUNT;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => onRegionChange(tab.id)}
                    className={`px-3.5 py-2 text-[13px] font-semibold rounded-[9px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                      active
                        ? 'bg-[#0F2BD6] text-white'
                        : 'text-[#475569] hover:text-[#0E131F]'
                    }`}
                  >
                    {tab.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1 max-w-3xl">
              <div>
                <label htmlFor="home-category" className="sr-only">
                  Category
                </label>
                <select
                  id="home-category"
                  value={selectedCategory}
                  onChange={(e) => onCategoryChange(e.target.value as TourCategory)}
                  className="w-full h-10 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13px] font-medium text-[#0E131F] focus:outline-none focus:border-[#0F2BD6]"
                >
                  {CATEGORY_OPTIONS.map((category) => (
                    <option key={category} value={category}>
                      {category === 'All Tours' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="home-guests" className="sr-only">
                  Travelers
                </label>
                <select
                  id="home-guests"
                  value={selectedGuests}
                  onChange={(e) => onGuestsChange(Number(e.target.value))}
                  className="w-full h-10 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13px] font-medium text-[#0E131F] focus:outline-none focus:border-[#0F2BD6]"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Traveler (any seats)' : 'Travelers minimum'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="sort-tours" className="sr-only">
                  Sort tours
                </label>
                <select
                  id="sort-tours"
                  value={sortOrder}
                  onChange={(e) => onSortChange(e.target.value as TourSortOrder)}
                  className="w-full h-10 px-3.5 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13px] font-medium text-[#0E131F] focus:outline-none focus:border-[#0F2BD6]"
                >
                  <option value="featured">Sort: Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <p className="text-[13px] font-medium text-[#475569] tabular-nums whitespace-nowrap">
                Showing <span className="font-semibold text-[#0E131F]">{tours.length}</span> of {totalCount} tours
              </p>
              {hasFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] bg-[#F4F5F7] hover:bg-[#E7EAF0] text-[12.5px] font-semibold text-[#0E131F] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Empty State or Clean Uniform 3-Column Tour Grid */}
        {tours.length === 0 ? (
          <div className="bg-white border border-[#E2E5EB] rounded-[24px] p-12 text-center">
            <h3 className="font-display text-[24px] font-bold text-[#0E131F] mb-2">
              No tours match those filters
            </h3>
            <p className="text-[14.5px] text-[#475569] max-w-md mx-auto mb-6">
              Reset your filters to see all {totalCount} departures, or ask for a private group tour tailored to your exact group size.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onResetFilters}
                className="px-5 py-2.5 bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[13px] font-semibold rounded-[11px] transition-colors cursor-pointer"
              >
                Show All {totalCount} Tours
              </button>
              <a
                href="#group-inquiry"
                className="px-5 py-2.5 bg-[#F4F5F7] border border-[#E2E5EB] hover:border-[#0E131F] text-[#0E131F] text-[13px] font-semibold rounded-[11px] transition-colors"
              >
                Request Private Tour
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tours.map((tour) => (
              <TourCard
                key={tour.id}
                tour={tour}
                isInCart={cartTourIds.includes(tour.id)}
                onSelect={onSelectTour}
                onQuickBook={onQuickBook}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
