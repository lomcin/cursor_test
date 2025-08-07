import { MainLayout } from '@/components/layout/main-layout';
import { HeroSection } from '@/components/landing/hero-section';
import { FeaturedCourses } from '@/components/landing/featured-courses';
import { MostWatchedCourses } from '@/components/landing/most-watched';
import { FAQSection } from '@/components/landing/faq-section';
import { ContactSection } from '@/components/landing/contact-section';

export default function HomePage() {
  return (
    <MainLayout>
      <HeroSection />
      <FeaturedCourses />
      <MostWatchedCourses />
      <FAQSection />
      <ContactSection />
    </MainLayout>
  );
}