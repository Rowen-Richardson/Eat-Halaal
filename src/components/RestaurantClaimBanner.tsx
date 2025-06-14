
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, CheckCircle } from 'lucide-react';

interface RestaurantClaimBannerProps {
  restaurantId: string;
  restaurantName: string;
  isOwnerVerified?: boolean;
}

const RestaurantClaimBanner = ({ 
  restaurantId, 
  restaurantName, 
  isOwnerVerified = false 
}: RestaurantClaimBannerProps) => {
  if (isOwnerVerified) {
    return (
      <Card className="bg-green-50 border-green-200">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="font-medium text-green-900">Verified Restaurant</p>
              <p className="text-sm text-green-700">This restaurant has been verified by the owner</p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-blue-50 border-blue-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-blue-600" />
            <div>
              <p className="font-medium text-blue-900">Are you the owner of {restaurantName}?</p>
              <p className="text-sm text-blue-700">Claim your restaurant to manage your listing and unlock premium features</p>
            </div>
          </div>
          <Link to={`/claim-restaurant/${restaurantId}`}>
            <Button variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-100">
              Claim Restaurant
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default RestaurantClaimBanner;
