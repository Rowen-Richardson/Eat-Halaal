
import React from 'react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import QuickFilters from '@/components/QuickFilters';
import PromotedSection from '@/components/PromotedSection';
import TrendingCarousel from '@/components/TrendingCarousel';
import MissionSection from '@/components/MissionSection';
import FeaturedReviewers from '@/components/FeaturedReviewers';
import RestaurantCTABlock from '@/components/RestaurantCTABlock';
import PricingPreview from '@/components/PricingPreview';
import NewsletterSignup from '@/components/NewsletterSignup';
import Footer from '@/components/Footer';
import RestaurantBadges from '@/components/RestaurantBadges';

const Index = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <HeroSection />
      <QuickFilters />
      <PromotedSection />
      <TrendingCarousel />
      <RestaurantBadges />
      <MissionSection />
      <FeaturedReviewers />
      <RestaurantCTABlock />
      <PricingPreview />
      <NewsletterSignup />
      <Footer />
    </div>
  );
};

export default Index;
