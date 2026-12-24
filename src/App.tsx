import { useEffect, useRef, useState } from 'react';
import { BarberAdminPanel } from './components/BarberAdminPanel';
import { BarberLoginModal } from './components/BarberLoginModal';
import { BonusAndReviewSection } from './components/BonusAndReviewSection';
import { BookingModal } from './components/BookingModal';
import { CoursesSection } from './components/CoursesSection';
import { CurriculumSection } from './components/CurriculumSection';
import { FaqSection } from './components/FaqSection';
import { FloatingAssistantAndWhatsApp } from './components/FloatingAssistantAndWhatsApp';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LocationAndFooter } from './components/LocationAndFooter';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { VideoPresentationSection } from './components/VideoPresentationSection';
import { useBarberPwaInstall } from './hooks/useBarberPwaInstall';
import { useBusinessStatus } from './hooks/useBusinessStatus';
import { useScrollReveal } from './hooks/useScrollReveal';
import { subscribeBarberAuth } from './services/bookingService';
import type { BarberUser } from './types/booking';
import { shouldAutoOpenBarberArea } from './utils/pwaUtils';

export default function App() {
  const businessStatus = useBusinessStatus(30_000);
  const barberPwa = useBarberPwaInstall();
  useScrollReveal();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [barberUser, setBarberUser] = useState<BarberUser | null>(null);
  const handledDeepLinkRef = useRef(false);

  useEffect(() => {
    return subscribeBarberAuth((user, ready) => {
      setBarberUser(user);
      if (!user) {
        setAdminOpen(false);
      }

      if (ready && !handledDeepLinkRef.current) {
        handledDeepLinkRef.current = true;
        if (shouldAutoOpenBarberArea(window.location.search)) {
          if (user) {
            setAdminOpen(true);
            setLoginOpen(false);
          } else {
            setLoginOpen(true);
            setAdminOpen(false);
          }
        }
      }
    });
  }, []);

  const handleOpenBarberArea = () => {
    if (barberUser) {
      setAdminOpen(true);
    } else {
      setLoginOpen(true);
    }
  };

  const isAdminPanelVisible = adminOpen && Boolean(barberUser);

  return (
    <div className="relative z-0 min-h-[100dvh] bg-[#120F0C] text-[#F8F5EF]">
      <div
        className={isAdminPanelVisible ? 'hidden' : undefined}
        aria-hidden={isAdminPanelVisible || undefined}
      >
        <ScrollProgressBar />
        <Header status={businessStatus} onOpenBooking={() => setBookingOpen(true)} />

        <main className="relative z-0">
          <HeroSection status={businessStatus} onOpenBooking={() => setBookingOpen(true)} />
          <VideoPresentationSection />
          <CoursesSection />
          <CurriculumSection />
          <BonusAndReviewSection />
          <FaqSection />
          <LocationAndFooter
            status={businessStatus}
            onOpenBarberArea={handleOpenBarberArea}
          />
        </main>

        <FloatingAssistantAndWhatsApp status={businessStatus} />
      </div>

      <BookingModal isOpen={bookingOpen} onClose={() => setBookingOpen(false)} />

      <BarberLoginModal
        isOpen={loginOpen}
        pwa={barberPwa}
        onClose={() => setLoginOpen(false)}
        onAuthenticated={(user) => {
          setBarberUser(user);
          setLoginOpen(false);
          setAdminOpen(true);
        }}
      />

      <BarberAdminPanel
        isOpen={adminOpen}
        user={barberUser}
        pwa={barberPwa}
        onClosePanel={() => setAdminOpen(false)}
      />
    </div>
  );
}
