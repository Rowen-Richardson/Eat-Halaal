
import React from 'react';
import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import QuickFilters from '@/components/QuickFilters';
import PromotedSection from '@/components/PromotedSection';
import TrendingCarousel from '@/components/TrendingCarousel';
import RecentReviews from '@/components/RecentReviews';
import MissionSection from '@/components/MissionSection';
import FeaturedReviewers from '@/components/FeaturedReviewers';
import RestaurantCTABlock from '@/components/RestaurantCTABlock';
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
      <RecentReviews />
      <RestaurantBadges />
      <MissionSection />
      <FeaturedReviewers />
      <RestaurantCTABlock />
      <NewsletterSignup />
      <Footer />
    </div>
  );
};

export default Index;
