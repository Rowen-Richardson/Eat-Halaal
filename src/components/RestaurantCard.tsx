
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Phone, Clock } from 'lucide-react';
import { formatLabel, formatCurrency } from '@/utils/formatUtils';

interface RestaurantCardProps {
  restaurant: {
    id: string;
    name: string;
    cuisine_type?: string;
    price_range?: string;
    address: string;
    phone?: string;
    average_rating?: number;
    total_reviews?: number;
    is_halaal_certified?: boolean;
    is_verified?: boolean;
    restaurant_type?: string;
    opening_hours?: any;
  };
  showDistance?: boolean;
  distance?: number;
}

const RestaurantCard = ({ restaurant, showDistance, distance }: RestaurantCardProps) => {
  const getPriceDisplay = (priceRange?: string) => {
    if (!priceRange) return null;
    
    const priceMap: { [key: string]: string } = {
      'budget': 'R - R50 per person',
      'mid_range': 'RR - R51-R150 per person', 
      'upscale': 'RRR - R151-R300 per person',
      'fine_dining': 'RRRR - R300+ per person'
    };
    
    return priceMap[priceRange] || formatLabel(priceRange);
  };

  const getStatusColor = () => {
    // This would typically check opening hours against current time
    return 'text-green-600'; // Simplified for now
  };

  return (
    <Link to={`/restaurants/${restaurant.id}`}>
      <Card className="h-full hover:shadow-lg transition-shadow duration-200 cursor-pointer">
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Header */}
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
                  {restaurant.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  {restaurant.cuisine_type && (
                    <span className="text-sm text-gray-600">
                      {formatLabel(restaurant.cuisine_type)}
                    </span>
                  )}
                  {restaurant.restaurant_type && (
                    <Badge variant="secondary" className="text-xs">
                      {formatLabel(restaurant.restaurant_type)}
                    </Badge>
                  )}
                </div>
              </div>
              
              <div className="flex flex-col items-end gap-1">
                {restaurant.is_halaal_certified && (
                  <Badge className="bg-green-100 text-green-800 border-green-200">
                    Halaal Certified
                  </Badge>
                )}
                {restaurant.is_verified && (
                  <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                    Verified
                  </Badge>
                )}
              </div>
            </div>

            {/* Rating and Reviews */}
            {restaurant.average_rating && (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="font-medium">{restaurant.average_rating.toFixed(1)}</span>
                </div>
                <span className="text-sm text-gray-600">
                  ({restaurant.total_reviews || 0} reviews)
                </span>
              </div>
            )}

            {/* Address */}
            <div className="flex items-start gap-2">
              <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-600 line-clamp-2">
                {restaurant.address}
              </span>
            </div>

            {/* Price Range */}
            {restaurant.price_range && (
              <div className="text-sm text-gray-600">
                {getPriceDisplay(restaurant.price_range)}
              </div>
            )}

            {/* Contact and Distance */}
            <div className="flex items-center justify-between text-sm text-gray-500">
              <div className="flex items-center gap-4">
                {restaurant.phone && (
                  <div className="flex items-center gap-1">
                    <Phone className="h-3 w-3" />
                    <span>{restaurant.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  <span className={getStatusColor()}>Open</span>
                </div>
              </div>
              
              {showDistance && distance && (
                <span className="text-gray-500">
                  {distance.toFixed(1)} km away
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
};

export default RestaurantCard;
