import { TOURS } from '../data/tours';
import { ALL_PILGRIM_TOURS } from '../data/pilgrimTours';
import { HOLIDAY_PACKAGES } from '../data/holidayPackages';
import { DOMESTIC_TRIP_TYPES, DomesticTripType } from './AllToursView';
import { OvalTourCard } from './OvalTourCard';

export type TourSortOrder = 'featured' | 'price-asc' | 'price-desc';

interface ToursSectionProps {
  onSelectDomesticType: (type: DomesticTripType) => void;
}

const CATEGORY_CARDS = DOMESTIC_TRIP_TYPES.filter((item) => item.id !== 'All Domestic');

export function ToursSection({ onSelectDomesticType }: ToursSectionProps) {
  return (
    <section id="tours" className="py-8 lg:py-12">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        <div className="mb-6 bg-white/95 border border-white/80 rounded-[20px] px-6 py-4 inline-block shadow-[0_8px_24px_-10px_rgba(0,21,90,0.28)]">
          <h2 className="font-display text-[28px] lg:text-[34px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.08]">
            Domestic Tours
          </h2>
          <p className="text-[14.5px] text-[#475569] mt-1 font-medium">
            Choose a tour category to explore its itineraries and tours.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-5 justify-items-center">
          {CATEGORY_CARDS.map((category) => {
            const matchingTours =
              category.id === 'Pilgrim Tours'
                ? ALL_PILGRIM_TOURS
                : category.id === 'Holiday Packages'
                  ? HOLIDAY_PACKAGES
                  : TOURS.filter((tour) => category.tourIds.includes(tour.id));
            const coverTour =
              category.id === 'Pilgrim Tours'
                ? ALL_PILGRIM_TOURS.find((t) => t.id === 'kashi-yatra') ?? ALL_PILGRIM_TOURS[0]
                : category.id === 'Holiday Packages'
                  ? HOLIDAY_PACKAGES.find((t) => t.id === 'hol-royal-rajasthan') ?? HOLIDAY_PACKAGES[0]
                  : matchingTours[0];

            return (
              <OvalTourCard
                key={category.id}
                image={coverTour?.image ?? ''}
                imageAlt={`${category.label}${coverTour ? ` — ${coverTour.city}` : ''}`}
                title={category.label}
                meta={`${matchingTours.length} ${matchingTours.length === 1 ? 'Tour' : 'Tours'}`}
                onClick={() => onSelectDomesticType(category.id)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
