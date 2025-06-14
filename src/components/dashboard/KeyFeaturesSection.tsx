
import React from 'react';
import HalaalVerification from '@/components/HalaalVerification';
import MostViewedDishes from '@/components/MostViewedDishes';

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
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <HalaalVerification 
        restaurantId={restaurantId} 
        currentStatus={verificationStatus} 
        currentCertificateUrl={certificateUrl} 
        onStatusUpdate={onStatusUpdate} 
      />
      <MostViewedDishes restaurantId={restaurantId} />
    </div>
  );
};

export default KeyFeaturesSection;
