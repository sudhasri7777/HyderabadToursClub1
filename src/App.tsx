import { useEffect, useMemo, useState } from 'react';
import { TOURS, Tour, TourCategory, TourFormat } from './data/tours';
import { Navbar, AppTab } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ToursSection, TourSortOrder } from './components/ToursSection';
import { AllToursView } from './components/AllToursView';
import { GalleryView } from './components/GalleryView';
import { AgentPortalView } from './components/AgentPortalView';
import { GuidesSection } from './components/GuidesSection';
import { InquirySection } from './components/InquirySection';
import { Footer } from './components/Footer';
import { TourDetailModal } from './components/TourDetailModal';
import { BookingDrawer, CartBookingItem } from './components/BookingDrawer';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SupportChatWidget } from './components/SupportChatWidget';
import { useAuth } from './contexts/AuthContext';

const CART_STORAGE_KEY = 'htc_tour_cart_v1';

export default function App() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<AppTab>(() => {
    try {
      const hasRef = new URLSearchParams(window.location.search).has('ref');
      return hasRef ? 'agent-login' : 'home';
    } catch {
      return 'home';
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<TourCategory>('All Tours');
  const [selectedFormat, setSelectedFormat] = useState<TourFormat>('All Durations');
  const [selectedGuests, setSelectedGuests] = useState<number>(2);
  const [sortOrder, setSortOrder] = useState<TourSortOrder>('featured');

  const [cartItems, setCartItems] = useState<CartBookingItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [activeTour, setActiveTour] = useState<Tour | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [cartItems]);

  const filteredTours = useMemo(() => {
    const filtered = TOURS.filter((tour) => {
      if (selectedCategory !== 'All Tours' && tour.category !== selectedCategory) {
        return false;
      }
      if (selectedFormat !== 'All Durations' && tour.format !== selectedFormat) {
        return false;
      }
      const hasEnoughSpots = tour.departures.some((d) => d.spotsLeft >= selectedGuests);
      if (!hasEnoughSpots) {
        return false;
      }
      return true;
    });

    if (sortOrder === 'price-asc') {
      return [...filtered].sort((a, b) => a.pricePerPerson - b.pricePerPerson);
    }
    if (sortOrder === 'price-desc') {
      return [...filtered].sort((a, b) => b.pricePerPerson - a.pricePerPerson);
    }
    return filtered;
  }, [selectedCategory, selectedFormat, selectedGuests, sortOrder]);

  const totalSeatsInCart = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.seats, 0),
    [cartItems]
  );

  const cartTourIds = useMemo(
    () => cartItems.map((item) => item.tourId),
    [cartItems]
  );

  const addBookingToCart = (
    tour: Tour,
    departureId: string,
    seats: number,
    openCartAfter: boolean
  ) => {
    const dep = tour.departures.find((d) => d.id === departureId) ?? tour.departures[0];
    if (!dep) return;

    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.tourId === tour.id && item.departureId === dep.id
      );
      if (existingIndex >= 0) {
        const updated = [...prev];
        const nextSeats = Math.min(dep.spotsLeft, updated[existingIndex].seats + seats);
        updated[existingIndex] = { ...updated[existingIndex], seats: nextSeats };
        return updated;
      }
      return [...prev, { tourId: tour.id, departureId: dep.id, seats: Math.min(dep.spotsLeft, seats) }];
    });

    setActiveTour(null);
    if (openCartAfter) {
      setIsCartOpen(true);
    }
  };

  const handleQuickBook = (tour: Tour) => {
    const firstDep = tour.departures[0];
    if (!firstDep) return;

    const alreadyInCart = cartItems.some((item) => item.tourId === tour.id);
    if (alreadyInCart) {
      setIsCartOpen(true);
      return;
    }

    const seatsToAdd = Math.min(selectedGuests, firstDep.spotsLeft);
    addBookingToCart(tour, firstDep.id, seatsToAdd, false);
  };

  const handleUpdateSeats = (tourId: string, departureId: string, delta: number) => {
    const tour = TOURS.find((t) => t.id === tourId);
    const dep = tour?.departures.find((d) => d.id === departureId);
    const maxSpots = dep?.spotsLeft ?? 10;

    setCartItems((prev) =>
      prev
        .map((item) => {
          if (item.tourId === tourId && item.departureId === departureId) {
            const nextSeats = Math.min(maxSpots, item.seats + delta);
            return nextSeats > 0 ? { ...item, seats: nextSeats } : null;
          }
          return item;
        })
        .filter((item): item is CartBookingItem => item !== null)
    );
  };

  const handleRemoveCartItem = (tourId: string, departureId: string) => {
    setCartItems((prev) =>
      prev.filter((item) => !(item.tourId === tourId && item.departureId === departureId))
    );
  };

  const resetFilters = () => {
    setSelectedCategory('All Tours');
    setSelectedFormat('All Durations');
    setSelectedGuests(1);
    setSortOrder('featured');
  };

  const handleSelectTab = (tab: AppTab, sectionId?: string) => {
    setActiveTab(tab);
    if (
      tab === 'domestic-tours' ||
      tab === 'international-tours' ||
      tab === 'all-tours' ||
      tab === 'gallery' ||
      tab === 'agent-login'
    ) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (sectionId) {
      requestAnimationFrame(() => {
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
        }
      });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#0E131F]">
      <Navbar
        activeTab={activeTab}
        bookingCount={totalSeatsInCart}
        isAgentSignedIn={Boolean(user)}
        onSelectTab={handleSelectTab}
        onOpenBookings={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'domestic-tours' ? (
          <AllToursView
            key="domestic-tours"
            regionMode="domestic"
            cartTourIds={cartTourIds}
            onSelectTour={setActiveTour}
            onQuickBook={handleQuickBook}
            onBackToHome={() => handleSelectTab('home', 'top')}
            onGoToPrivateInquiry={() => handleSelectTab('home', 'group-inquiry')}
          />
        ) : activeTab === 'international-tours' ? (
          <AllToursView
            key="international-tours"
            regionMode="international"
            cartTourIds={cartTourIds}
            onSelectTour={setActiveTour}
            onQuickBook={handleQuickBook}
            onBackToHome={() => handleSelectTab('home', 'top')}
            onGoToPrivateInquiry={() => handleSelectTab('home', 'group-inquiry')}
          />
        ) : activeTab === 'all-tours' ? (
          <AllToursView
            key="all-tours"
            regionMode="all"
            cartTourIds={cartTourIds}
            onSelectTour={setActiveTour}
            onQuickBook={handleQuickBook}
            onBackToHome={() => handleSelectTab('home', 'top')}
            onGoToPrivateInquiry={() => handleSelectTab('home', 'group-inquiry')}
          />
        ) : activeTab === 'gallery' ? (
          <GalleryView
            onSelectTour={setActiveTour}
            onBackToHome={() => handleSelectTab('home', 'top')}
          />
        ) : activeTab === 'agent-login' ? (
          <AgentPortalView onBackToHome={() => handleSelectTab('home', 'top')} />
        ) : (
          <>
            <HeroSection
              selectedCategory={selectedCategory}
              selectedFormat={selectedFormat}
              selectedGuests={selectedGuests}
              onCategoryChange={setSelectedCategory}
              onFormatChange={setSelectedFormat}
              onGuestsChange={setSelectedGuests}
              onResetFilters={resetFilters}
              onOpenAllTours={() => handleSelectTab('all-tours')}
              matchingCount={filteredTours.length}
            />

            <ToursSection
              tours={filteredTours}
              selectedCategory={selectedCategory}
              selectedFormat={selectedFormat}
              sortOrder={sortOrder}
              cartTourIds={cartTourIds}
              onCategoryChange={setSelectedCategory}
              onFormatChange={setSelectedFormat}
              onSortChange={setSortOrder}
              onResetFilters={resetFilters}
              onSelectTour={setActiveTour}
              onQuickBook={handleQuickBook}
            />

            <GuidesSection onSelectTour={setActiveTour} />

            <InquirySection />
          </>
        )}
      </main>

      <Footer onSelectTab={handleSelectTab} />

      <TourDetailModal
        tour={activeTour}
        initialGuests={selectedGuests}
        onClose={() => setActiveTour(null)}
        onAddToBooking={addBookingToCart}
      />

      <BookingDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateSeats={handleUpdateSeats}
        onRemoveItem={handleRemoveCartItem}
        onClearCart={() => setCartItems([])}
      />

      <SupportChatWidget />
      <OfflineIndicator />
    </div>
  );
}
