import { Tour, TourCategory, TourFormat } from '../data/tours';
import { TourCard } from './TourCard';

export type TourSortOrder = 'featured' | 'price-asc' | 'price-desc';

interface ToursSectionProps {
  tours: Tour[];
  selectedCategory: TourCategory;
  selectedFormat: TourFormat;
  sortOrder: TourSortOrder;
  cartTourIds: string[];
  onCategoryChange: (category: TourCategory) => void;
  onFormatChange: (format: TourFormat) => void;
  onSortChange: (order: TourSortOrder) => void;
  onResetFilters: () => void;
  onSelectTour: (tour: Tour) => void;
  onQuickBook: (tour: Tour) => void;
}

const CATEGORY_TABS: TourCategory[] = [
  'All Tours',
  'Cultural & Heritage',
  'Fjord & Coastal',
  'Mountain & Alpine',
  'Desert & Astronomy',
];

const FORMAT_TABS: TourFormat[] = ['All Durations', 'Day Tours', 'Multi-Day Tours'];

export function ToursSection({
  tours,
  selectedCategory,
  selectedFormat,
  sortOrder,
  cartTourIds,
  onCategoryChange,
  onFormatChange,
  onSortChange,
  onResetFilters,
  onSelectTour,
  onQuickBook,
}: ToursSectionProps) {
  return (
    <section id="tours" className="py-12 lg:py-16">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        {/* Bento Header Toolbar Tile */}
        <div className="bg-white border border-[#E2E5EB] rounded-[26px] p-6 sm:p-8 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b border-[#E2E5EB]">
            <div>
              <p className="text-[12.5px] font-semibold text-[#0F2BD6] mb-2">
                2027 Guided Tour Schedule
              </p>
              <h2 className="font-display text-[32px] lg:text-[42px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.06] text-balance">
                Small-group day tours and multi-day treks
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              {/* Format Segmented Control */}
              <div
                role="group"
                aria-label="Filter by tour duration"
                className="flex items-center gap-1 p-1 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px]"
              >
                {FORMAT_TABS.map((format) => {
                  const active = selectedFormat === format;
                  return (
                    <button
                      key={format}
                      type="button"
                      onClick={() => onFormatChange(format)}
                      className={`px-3 py-1.5 text-[12.5px] font-semibold rounded-[9px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#0E131F] text-white'
                          : 'text-[#475569] hover:text-[#0E131F]'
                      }`}
                    >
                      {format}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="sort-tours" className="text-[13px] font-medium text-[#475569] whitespace-nowrap">
                  Sort
                </label>
                <select
                  id="sort-tours"
                  value={sortOrder}
                  onChange={(e) => onSortChange(e.target.value as TourSortOrder)}
                  className="h-9.5 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[12px] text-[13px] font-semibold text-[#0E131F] focus:outline-none focus:border-[#0F2BD6]"
                >
                  <option value="featured">Recommended</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>

          {/* Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Filter tours by category"
            className="flex flex-wrap items-center gap-2 pt-5"
          >
            {CATEGORY_TABS.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(category)}
                  className={`px-4 py-2 text-[13px] font-semibold rounded-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2BD6] ${
                    active
                      ? 'bg-[#0F2BD6] text-white'
                      : 'bg-[#F4F5F7] text-[#334155] hover:bg-[#E7EAF0] hover:text-[#0E131F]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Empty State or Bold Asymmetric Bento Tour Grid */}
        {tours.length === 0 ? (
          <div className="bg-white border border-[#E2E5EB] rounded-[26px] p-12 text-center">
            <h3 className="font-display text-[26px] font-bold text-[#0E131F] mb-2">
              No scheduled tours match your seat or category filters
            </h3>
            <p className="text-[15px] text-[#475569] max-w-md mx-auto mb-6">
              Reset filters to browse all available departures, or request a private guided tour for your exact party size.
            </p>
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={onResetFilters}
                className="px-5 py-2.5 bg-[#0F2BD6] hover:bg-[#0A21B0] text-white text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
              >
                Show All Tours
              </button>
              <a
                href="#group-inquiry"
                className="px-5 py-2.5 bg-[#F4F5F7] border border-[#E2E5EB] hover:border-[#0E131F] text-[#0E131F] text-[13px] font-semibold rounded-[12px] transition-colors"
              >
                Request Private Tour
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {tours.map((tour, index) => (
              <TourCard
                key={tour.id}
                tour={tour}
                featured={index === 0 && tours.length >= 4}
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
