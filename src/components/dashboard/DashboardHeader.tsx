
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ChefHat, Crown } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  description: string;
}

interface Subscription {
  tier: 'basic' | 'sizzlin' | 'super_hot';
}

interface DashboardHeaderProps {
  restaurant: Restaurant | null;
  subscription: Subscription | null;
}

const DashboardHeader = ({ restaurant, subscription }: DashboardHeaderProps) => {
  const getSubscriptionBadge = () => {
    if (!subscription) return null;
    
    const colors = {
      basic: 'bg-gray-100 text-gray-800',
      sizzlin: 'bg-orange-100 text-orange-800',
      super_hot: 'bg-red-100 text-red-800'
    };

    const labels = {
      basic: 'Basic',
      sizzlin: "Sizzlin'",
      super_hot: 'Super Hot'
    };

    return (
      <Badge className={colors[subscription.tier]}>
        <Crown className="h-3 w-3 mr-1" />
        {labels[subscription.tier]}
      </Badge>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <div className="flex items-center gap-4">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
          <ChefHat className="h-8 w-8 text-green-600" />
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-900">
            {restaurant?.name || 'Your Restaurant'}
          </h1>
          <div className="flex items-center gap-3 mt-1">
            <Badge className="bg-green-100 text-green-800">
              {restaurant?.cuisine_type || 'Cuisine Type'}
            </Badge>
            {restaurant?.is_verified && (
              <Badge className="bg-blue-100 text-blue-800">Verified</Badge>
            )}
            {restaurant?.is_halaal_certified && (
              <Badge className="bg-yellow-100 text-yellow-800">Halaal Certified</Badge>
            )}
            {getSubscriptionBadge()}
          </div>
          <p className="text-gray-600 mt-1">
            {restaurant?.address}, {restaurant?.city}, {restaurant?.province}
          </p>
        </div>
        <Link to="/restaurant/edit">
          <Button variant="outline">Edit Restaurant</Button>
        </Link>
      </div>
      <p className="text-gray-700 mt-4">{restaurant?.description}</p>
    </div>
  );
};

export default DashboardHeader;
