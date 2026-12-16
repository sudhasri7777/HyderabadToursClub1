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
    <section id="tours" className="py-16 lg:py-24">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Section Header + Sort */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-[13px] font-medium text-[#0F766E] mb-2">
              2027 Guided Tour Schedule
            </p>
            <h2 className="font-display text-[32px] lg:text-[42px] font-medium text-slate-900 tracking-tight leading-[1.1] text-balance">
              Small-group day tours and multi-day treks
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4 self-start lg:self-auto">
            {/* Format Segmented Control */}
            <div
              role="group"
              aria-label="Filter by tour duration"
              className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
            >
              {FORMAT_TABS.map((format) => {
                const active = selectedFormat === format;
                return (
                  <button
                    key={format}
                    type="button"
                    onClick={() => onFormatChange(format)}
                    className={`px-3 py-1.5 text-[12.5px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {format}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <label htmlFor="sort-tours" className="text-[13px] font-medium text-slate-500 whitespace-nowrap">
                Sort
              </label>
              <select
                id="sort-tours"
                value={sortOrder}
                onChange={(e) => onSortChange(e.target.value as TourSortOrder)}
                className="h-9 px-3 bg-white border border-slate-200 rounded-lg text-[13px] font-medium text-slate-800 focus:outline-none focus:border-[#0F766E]"
              >
                <option value="featured">Recommended</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Filter tours by category"
          className="flex flex-wrap items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl w-fit mb-10"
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
                className={`px-4 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Empty State or 3-Column Uniform Tour Grid */}
        {tours.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <h3 className="font-display text-[26px] font-medium text-slate-900 mb-2">
              No scheduled tours match your seat or category filters
            </h3>
            <p className="text-[15px] text-slate-600 max-w-md mx-auto mb-6">
              Reset filters to browse all available departures, or request a private guided tour for your exact party size.
            </p>
            <div className="flex items-center justify-center gap-4">
              <button
                type="button"
                onClick={onResetFilters}
                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-[13px] font-semibold rounded-lg transition-colors cursor-pointer"
              >
                Show All Tours
              </button>
              <a
                href="#group-inquiry"
                className="px-5 py-2.5 border border-slate-200 hover:border-slate-300 text-slate-800 text-[13px] font-semibold rounded-lg transition-colors"
              >
                Request Private Tour
              </a>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
