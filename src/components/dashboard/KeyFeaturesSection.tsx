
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
    <div className="space-y-8">
      {/* Top Row - Halaal Verification and Most Viewed Dishes side by side */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <HalaalVerification 
          restaurantId={restaurantId} 
          currentStatus={verificationStatus} 
          currentCertificateUrl={certificateUrl} 
          onStatusUpdate={onStatusUpdate} 
        />
        <MostViewedDishes restaurantId={restaurantId} />
      </div>

      {/* Bottom Row - Subscription Manager and Menu Visibility Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <SubscriptionManager />
        </div>
        <div>
          <MenuVisibilitySettings restaurantId={restaurantId} />
        </div>
      </div>
    </div>
  );
};

export default KeyFeaturesSection;
