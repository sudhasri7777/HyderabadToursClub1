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
    <section className="py-10 lg:py-14">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-6 lg:px-10">
        {/* Bento Header */}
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
            <p className="text-[13px] font-semibold text-[#B45309] mb-2 tabular-nums">
              Destination Gallery · {TOURS.length} Tours Across India &amp; Worldwide
            </p>
            <h1 className="font-display text-[36px] lg:text-[48px] font-bold text-[#0E131F] tracking-[-0.025em] leading-[1.06] text-balance">
              Tour Photo Gallery
            </h1>
            <p className="text-[15px] leading-[1.6] text-[#475569] mt-3">
              Explore every destination we guide across India and around the world. Click any photograph to view full size or jump directly to its day-by-day itinerary.
            </p>
          </div>
        </div>

        {/* Region Tabs + Category Filter */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter gallery photos by region"
            className="flex flex-wrap items-center gap-1.5 p-1.5 bg-white border border-[#E2E5EB] rounded-[16px] w-fit"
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
                  className={`px-4 py-2 text-[13px] font-semibold rounded-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                    active
                      ? 'bg-[#FBB019] text-[#0E131F]'
                      : 'text-[#475569] hover:text-[#0E131F]'
                  }`}
                >
                  {tab.label} ({count})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-3 bg-white/95 border border-[#E2E5EB] rounded-[14px] px-3.5 py-1.5 shadow-sm">
            <label
              htmlFor="gallery-category"
              className="text-[13px] font-semibold text-[#0E131F] whitespace-nowrap"
            >
              Theme
            </label>
            <select
              id="gallery-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as TourCategory)}
              className="h-9 px-3 bg-[#F4F5F7] border border-[#E2E5EB] rounded-[10px] text-[13px] font-semibold text-[#0E131F] focus:outline-none focus:border-[#D97706]"
            >
              {CATEGORY_OPTIONS.map((category) => (
                <option key={category} value={category} className="bg-white text-[#0E131F]">
                  {category}
                </option>
              ))}
            </select>
            <span className="text-[13px] font-semibold text-[#475569] tabular-nums whitespace-nowrap hidden md:inline">
              {visibleTours.length} {visibleTours.length === 1 ? 'photo' : 'photos'}
            </span>
          </div>
        </div>

        {/* Empty Filter State */}
        {visibleTours.length === 0 ? (
          <div className="bg-white border border-[#E2E5EB] rounded-[26px] p-12 text-center">
            <h2 className="font-display text-[26px] font-bold text-[#0E131F] mb-2">
              No gallery photos match these filters
            </h2>
            <p className="text-[15px] text-[#475569] max-w-md mx-auto mb-6">
              Reset the region or theme filter to browse all {TOURS.length} tour photographs.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedRegion('All Regions');
                setSelectedCategory('All Tours');
              }}
              className="px-5 py-2.5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13px] font-semibold rounded-[12px] transition-colors cursor-pointer"
            >
              Show All {TOURS.length} Photos
            </button>
          </div>
        ) : (
          /* Asymmetric Bento Photo Mosaic */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {visibleTours.map((tour, index) => {
              const isWide = index % 7 === 0 && visibleTours.length >= 5;
              return (
                <figure
                  key={tour.id}
                  className={`group relative rounded-[24px] overflow-hidden bg-[#0E131F] border border-[#E2E5EB] flex flex-col ${
                    isWide ? 'sm:col-span-2 lg:col-span-2' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setLightboxIndex(index)}
                    aria-label={`Open full view of ${tour.title}`}
                    className={`relative block w-full overflow-hidden text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] ${
                      isWide ? 'aspect-[16/9] lg:aspect-[2/1]' : 'aspect-[4/3]'
                    }`}
                  >
                    <ResilientImage
                      src={tour.image}
                      alt={tour.imageAlt}
                      title={tour.title}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                    />

                    <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/85 via-black/40 to-transparent pointer-events-none" />

                    <div className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-black/50 backdrop-blur-xs text-white flex items-center justify-center opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 pointer-events-none">
                      <Expand className="w-4 h-4" />
                    </div>

                    <figcaption className="absolute bottom-4 left-5 right-5 text-white">
                      <p className="text-[12px] font-medium text-white/85 mb-0.5 tabular-nums">
                        {tour.city}, {tour.country} · {tour.durationLabel}
                      </p>
                      <p className={`font-display font-bold leading-[1.15] line-clamp-2 ${isWide ? 'text-[24px] lg:text-[28px]' : 'text-[20px]'}`}>
                        {tour.title}
                      </p>
                    </figcaption>
                  </button>
                </figure>
              );
            })}
          </div>
        )}
      </div>

      {/* Lightbox Modal */}
      {activePhotoTour && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="gallery-lightbox-title"
          className="fixed inset-0 z-50 bg-[#0E131F]/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative bg-white border border-[#E2E5EB] text-[#0E131F] w-full max-w-4xl rounded-[24px] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Bar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E2E5EB] bg-white">
              <p className="text-[13px] font-semibold text-[#475569] tabular-nums">
                {lightboxIndex + 1} / {visibleTours.length} · {activePhotoTour.region}
              </p>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close photo viewer"
                className="w-9 h-9 rounded-full border border-[#E2E5EB] hover:bg-[#F4F5F7] inline-flex items-center justify-center text-[#0E131F] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Image Viewer with Prev / Next */}
            <div className="relative bg-[#0E131F] aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden">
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
            <div className="p-5 sm:p-6 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[12.5px] font-medium text-[#64748B] tabular-nums mb-1">
                  {activePhotoTour.city}, {activePhotoTour.country} · {activePhotoTour.durationLabel} · Rs.{' '}
                  {activePhotoTour.pricePerPerson.toLocaleString('en-IN')}
                </p>
                <h2
                  id="gallery-lightbox-title"
                  className="font-display text-[24px] sm:text-[26px] font-bold text-[#0E131F] leading-snug"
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
                className="h-11 px-5 bg-[#FBB019] hover:bg-[#E59D0A] text-[#0E131F] text-[13.5px] font-semibold rounded-[12px] inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
