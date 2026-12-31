import { useEffect, useMemo, useState } from 'react';
import { TOURS, Tour } from './data/tours';
import { ALL_PILGRIM_TOURS } from './data/pilgrimTours';
import { INTERNATIONAL_TOURS } from './data/internationalTours';
import { HOLIDAY_PACKAGES } from './data/holidayPackages';
import { Navbar, AppTab } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ToursSection } from './components/ToursSection';
import { AllToursView, DomesticTripType } from './components/AllToursView';
import { AboutUsView } from './components/AboutUsView';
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
  const [selectedDomesticType, setSelectedDomesticType] = useState<DomesticTripType>('All Domestic');
  const [selectedGuests] = useState<number>(1);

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
    const tour = [...TOURS, ...ALL_PILGRIM_TOURS, ...INTERNATIONAL_TOURS, ...HOLIDAY_PACKAGES].find((t) => t.id === tourId);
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


  const handleSelectTab = (tab: AppTab, sectionId?: string) => {
    setActiveTab(tab);
    if (
      tab === 'domestic-tours' ||
      tab === 'international-tours' ||
      tab === 'about-us' ||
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

  const handleSelectDomesticType = (type: DomesticTripType) => {
    setSelectedDomesticType(type);
    setActiveTab('domestic-tours');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#0E131F]">
      <Navbar
        activeTab={activeTab}
        activeDomesticType={selectedDomesticType}
        bookingCount={totalSeatsInCart}
        isAgentSignedIn={Boolean(user)}
        onSelectTab={handleSelectTab}
        onSelectDomesticType={handleSelectDomesticType}
        onOpenBookings={() => setIsCartOpen(true)}
      />

      <main className="flex-1">
        {activeTab === 'domestic-tours' ? (
          <AllToursView
            key={`domestic-tours-${selectedDomesticType}`}
            regionMode="domestic"
            initialDomesticType={selectedDomesticType}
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
        ) : activeTab === 'about-us' ? (
          <AboutUsView
            onBackToHome={() => handleSelectTab('home', 'top')}
            onOpenDomesticTours={() => handleSelectDomesticType('All Domestic')}
            onOpenInternationalTours={() => handleSelectTab('international-tours')}
            onGoToPrivateInquiry={() => handleSelectTab('home', 'group-inquiry')}
            onSelectTour={setActiveTour}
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
            <HeroSection onSelectTour={setActiveTour} />

            <ToursSection onSelectDomesticType={handleSelectDomesticType} />

            <GuidesSection />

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
