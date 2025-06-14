
import React from 'react';
import { Star, MapPin, Clock, Phone, Globe, Shield } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface RestaurantCardProps {
  restaurant: {
    id: string;
    name: string;
    cuisine_type?: string;
    restaurant_type?: string;
    image?: string;
    average_rating: number;
    total_reviews: number;
    city: string;
    address: string;
    is_verified: boolean;
    is_halaal_certified: boolean;
    price_range?: string;
    description?: string;
    phone?: string;
    website?: string;
  };
}

const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  const formatRestaurantType = (type: string) => {
    const typeMap: Record<string, string> = {
      'casual_dining': 'Casual Dining',
      'fast_food': 'Fast Food',
      'fine_dining': 'Fine Dining',
      'takeaway': 'Takeaway',
      'cafe': 'Cafe',
      'bakery': 'Bakery',
      'food_truck': 'Food Truck'
    };
    return typeMap[type] || type;
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 cursor-pointer border-0 shadow-sm">
      <Link to={`/restaurant/${restaurant.id}`}>
        <div className="relative">
          <img
            src={restaurant.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&h=300&fit=crop'}
            alt={restaurant.name}
            className="w-full h-48 object-cover"
          />
          <div className="absolute top-3 left-3 flex gap-2">
            {restaurant.is_halaal_certified && (
              <Badge className="bg-green-600 text-white flex items-center gap-1">
                <Shield className="h-3 w-3" />
                Halaal Certified
              </Badge>
            )}
            {restaurant.is_verified && (
              <Badge className="bg-blue-600 text-white">
                Verified
              </Badge>
            )}
          </div>
          <div className="absolute top-3 right-3">
            <div className="bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full text-xs flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              Open Now
            </div>
          </div>
        </div>
        
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
              {restaurant.name}
            </h3>
            <div className="flex items-center gap-1 ml-2">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="text-sm font-medium">{restaurant.average_rating.toFixed(1)}</span>
              <span className="text-sm text-gray-500">({restaurant.total_reviews})</span>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-3">
            {restaurant.cuisine_type && (
              <Badge variant="outline" className="text-xs">{restaurant.cuisine_type}</Badge>
            )}
            {restaurant.restaurant_type && (
              <Badge variant="outline" className="text-xs">
                {formatRestaurantType(restaurant.restaurant_type)}
              </Badge>
            )}
            {restaurant.price_range && (
              <Badge variant="outline" className="text-xs">{restaurant.price_range}</Badge>
            )}
          </div>
          
          {restaurant.description && (
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{restaurant.description}</p>
          )}
          
          <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
            <div className="flex items-center gap-1">
              <MapPin className="h-4 w-4" />
              <span className="line-clamp-1">{restaurant.address}, {restaurant.city}</span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {restaurant.phone && (
                <div className="flex items-center text-xs text-gray-500">
                  <Phone className="h-3 w-3 mr-1" />
                  <span>Call</span>
                </div>
              )}
              {restaurant.website && (
                <div className="flex items-center text-xs text-gray-500">
                  <Globe className="h-3 w-3 mr-1" />
                  <span>Website</span>
                </div>
              )}
            </div>
            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white">
              View Details
            </Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
};

export default RestaurantCard;
