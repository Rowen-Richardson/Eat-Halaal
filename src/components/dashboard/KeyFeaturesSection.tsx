
import React from 'react';
import HalaalVerification from '@/components/HalaalVerification';
import MostViewedDishes from '@/components/MostViewedDishes';
import SubscriptionManager from '@/components/SubscriptionManager';
import MenuVisibilitySettings from '@/components/MenuVisibilitySettings';

interface KeyFeaturesSectionProps {
  restaurantId: string;
  verificationStatus?: string;
  certificateUrl?: string;
  onStatusUpdate: () => void;
}

const KeyFeaturesSection = ({ 
  restaurantId, 
  verificationStatus, 
  certificateUrl, 
  onStatusUpdate 
}: KeyFeaturesSectionProps) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column - Key Features */}
      <div className="lg:col-span-2 space-y-6">
        {/* Halaal Verification */}
        <HalaalVerification
          restaurantId={restaurantId}
          currentStatus={verificationStatus}
          currentCertificateUrl={certificateUrl}
          onStatusUpdate={onStatusUpdate}
        />

        {/* Most Viewed Dishes */}
        <MostViewedDishes restaurantId={restaurantId} />
      </div>

      {/* Right Column - Subscription & Settings */}
      <div className="space-y-6">
        {/* Subscription Card */}
        <SubscriptionManager />

        {/* Menu Visibility Settings */}
        <MenuVisibilitySettings restaurantId={restaurantId} />
      </div>
    </div>
  );
};

export default KeyFeaturesSection;
