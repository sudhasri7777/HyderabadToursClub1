import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from 'lucide-react';
import { TOURS, Tour, TourCategory, TourRegion } from '../data/tours';
import { ResilientImage } from './ResilientImage';

interface GalleryViewProps {
  onSelectTour: (tour: Tour) => void;
  onBackToHome: () => void;
}

const REGION_TABS: { id: TourRegion; label: string }[] = [
  { id: 'All Regions', label: 'All Photos' },
  { id: 'India', label: 'India' },
  { id: 'Worldwide', label: 'Worldwide' },
];

const CATEGORY_OPTIONS: TourCategory[] = [
  'All Tours',
  'Cultural & Heritage',
  'Fjord & Coastal',
  'Mountain & Alpine',
  'Desert & Astronomy',
];

export function GalleryView({ onSelectTour, onBackToHome }: GalleryViewProps) {
  const [selectedRegion, setSelectedRegion] = useState<TourRegion>('All Regions');
  const [selectedCategory, setSelectedCategory] = useState<TourCategory>('All Tours');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const visibleTours = useMemo(() => {
    return TOURS.filter((tour) => {
      if (selectedRegion !== 'All Regions' && tour.region !== selectedRegion) {
        return false;
      }
      if (selectedCategory !== 'All Tours' && tour.category !== selectedCategory) {
        return false;
      }
      return true;
    });
  }, [selectedRegion, selectedCategory]);

  const indiaCount = useMemo(
    () => TOURS.filter((t) => t.region === 'India').length,
    []
  );
  const worldwideCount = useMemo(
    () => TOURS.filter((t) => t.region === 'Worldwide').length,
    []
  );

  const activePhotoTour =
    lightboxIndex !== null && visibleTours[lightboxIndex]
      ? visibleTours[lightboxIndex]
      : null;

  const showPrev = () => {
    if (lightboxIndex === null || visibleTours.length === 0) return;
    setLightboxIndex((lightboxIndex - 1 + visibleTours.length) % visibleTours.length);
  };

  const showNext = () => {
    if (lightboxIndex === null || visibleTours.length === 0) return;
    setLightboxIndex((lightboxIndex + 1) % visibleTours.length);
  };

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + visibleTours.length) % visibleTours.length
        );
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visibleTours.length
        );
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, visibleTours.length]);

  useEffect(() => {
    setLightboxIndex(null);
  }, [selectedRegion, selectedCategory]);

  return (
    <section className="py-12 lg:py-16">
      <div className="max-w-[1280px] mx-auto px-6 lg:px-10">
        {/* Header */}
        <div className="pb-8 border-b border-white/15 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <button
              type="button"
              onClick={onBackToHome}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-blue-200 hover:text-white mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Overview</span>
            </button>
            <p className="text-[13px] font-medium text-blue-200 mb-2 tabular-nums">
              Destination Gallery · {TOURS.length} Tours Across India &amp; Worldwide
            </p>
            <h1 className="font-display text-[36px] lg:text-[48px] font-medium text-white tracking-tight leading-[1.08] text-balance">
              Tour Photo Gallery
            </h1>
            <p className="text-[15px] leading-[1.6] text-blue-100 mt-3">
              Explore every destination we guide across India and around the world. Click any photograph to view full size or jump directly to its day-by-day itinerary.
            </p>
          </div>
        </div>

        {/* Region Tabs + Category Filter */}
        <div className="mt-8 mb-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter gallery photos by region"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#052059] border border-white/15 rounded-xl w-fit"
          >
            {REGION_TABS.map((tab) => {
              const active = selectedRegion === tab.id;
              const count =
                tab.id === 'All Regions'
                  ? TOURS.length
                  : tab.id === 'India'
                    ? indiaCount
                    : worldwideCount;

              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedRegion(tab.id)}
                  className={`px-4 py-2 text-[13px] font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                    active
                      ? 'bg-[#1D4ED8] text-white shadow-xs'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="gallery-category"
              className="text-[13px] font-medium text-blue-200 whitespace-nowrap"
            >
              Theme
            </label>
            <select
              id="gallery-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as TourCategory)}
              className="h-10 px-3.5 bg-[#052059] border border-white/20 rounded-lg text-[13px] font-medium text-white focus:outline-none focus:border-white/60"
            >
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category} className="bg-[#052059] text-white">
                  {category}
                </option>
              ))}
            </select>
            <span className="text-[13px] text-blue-200 tabular-nums whitespace-nowrap hidden md:inline">
              {visibleTours.length} {visibleTours.length === 1 ? 'photo' : 'photos'}
            </span>
          </div>
        </div>

        {/* Empty Filter State */}
        {visibleTours.length === 0 ? (
          <div className="bg-[#0A3590] border border-white/15 rounded-2xl p-12 text-center">
            <h2 className="font-display text-[26px] font-medium text-white mb-2">
              No gallery photos match these filters
            </h2>
            <p className="text-[15px] text-blue-100 max-w-md mx-auto mb-6">
              Reset the region or theme filter to browse all {TOURS.length} tour photographs.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedRegion('All Regions');
                setSelectedCategory('All Tours');
              }}
              className="px-5 py-2.5 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 text-white text-[13px] font-semibold rounded-lg transition-colors cursor-pointer"
            >
              Show All {TOURS.length} Photos
            </button>
          </div>
        ) : (
          /* Clean 3-Column Photo Grid */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleTours.map((tour, index) => (
              <figure
                key={tour.id}
                className="group relative rounded-2xl overflow-hidden bg-[#0A3590] border border-white/20 flex flex-col"
              >
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Open full view of ${tour.title}`}
                  className="relative block w-full aspect-[4/3] overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <ResilientImage
                    src={tour.image}
                    alt={tour.imageAlt}
                    title={tour.title}
                    className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />

                  <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

                  <div className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/45 backdrop-blur-xs text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 pointer-events-none">
                    <Expand className="w-4 h-4" />
                  </div>

                  <figcaption className="absolute bottom-4 left-4 right-4 text-white">
                    <p className="text-[12px] font-medium text-white/85 mb-0.5 tabular-nums">
                      {tour.city}, {tour.country} · {tour.durationLabel}
                    </p>
                    <p className="font-display text-[21px] font-medium leading-[1.2] line-clamp-2">
                      {tour.title}
                    </p>
                  </figcaption>
                </button>
              </figure>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhotoTour && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative bg-[#0A3590] border border-white/15 text-white w-full max-w-4xl rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/15 bg-[#0A3590]">
              <p className="text-[13px] font-medium text-blue-100 tabular-nums">
                {lightboxIndex + 1} / {visibleTours.length} · {activePhotoTour.region}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo viewer"
                className="w-9 h-9 rounded-full border border-white/20 hover:bg-white/10 inline-flex items-center justify-center text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Image Viewer with Prev / Next */}
            <div className="relative bg-[#052059] aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden">
              <ResilientImage
                src={activePhotoTour.image}
                alt={activePhotoTour.imageAlt}
                title={activePhotoTour.title}
                className="w-full h-full object-cover"
              />

              {visibleTours.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={showPrev}
                    aria-label="Previous tour photo"
                    className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    aria-label="Next tour photo"
                    className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/55 hover:bg-black/75 text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Caption & Tour Action */}
            <div className="p-5 sm:p-6 bg-[#0A3590] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-blue-200 tabular-nums mb-1">
                  {activePhotoTour.city}, {activePhotoTour.country} · {activePhotoTour.durationLabel} · Rs.{' '}
                  {activePhotoTour.pricePerPerson.toLocaleString('en-IN')}
                </p>
                <h2
                  id="gallery-lightbox-title"
                  className="font-display text-[24px] sm:text-[26px] font-medium text-white leading-snug"
                >
                  {activePhotoTour.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => {
                  setLightboxIndex(null);
                  onSelectTour(activePhotoTour);
                }}
                className="h-11 px-5 bg-[#1D4ED8] hover:bg-[#2563EB] border border-white/25 text-white text-[13.5px] font-semibold rounded-lg inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>View Itinerary</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
