import { BonusAndReviewSection } from './components/BonusAndReviewSection';
import { CoursesSection } from './components/CoursesSection';
import { CurriculumSection } from './components/CurriculumSection';
import { FaqSection } from './components/FaqSection';
import { FloatingAssistantAndWhatsApp } from './components/FloatingAssistantAndWhatsApp';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LocationAndFooter } from './components/LocationAndFooter';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { VideoPresentationSection } from './components/VideoPresentationSection';
import { useBusinessStatus } from './hooks/useBusinessStatus';
import { useScrollReveal } from './hooks/useScrollReveal';

export default function App() {
  const businessStatus = useBusinessStatus(30_000);
  useScrollReveal();

  return (
    <div className="min-h-[100dvh] bg-[#12100E] text-[#F5EFE6]">
      <ScrollProgressBar />
      <Header status={businessStatus} />

      <main>
        <HeroSection status={businessStatus} />
        <VideoPresentationSection />
        <CoursesSection />
        <CurriculumSection />
        <BonusAndReviewSection />
        <FaqSection />
        <LocationAndFooter status={businessStatus} />
      </main>

      <FloatingAssistantAndWhatsApp status={businessStatus} />
    </div>
  );
}
