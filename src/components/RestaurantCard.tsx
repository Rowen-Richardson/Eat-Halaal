
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Phone } from 'lucide-react';
import { formatCuisineTypes, formatPriceRange, formatRestaurantType, getHalaalStatus } from '@/utils/formatters';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  website: string;
  restaurant_type: string;
  cuisine_type: string;
  price_range: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  certification_body?: string;
  halaal_certificate_url?: string;
}

interface RestaurantCardProps {
  restaurant: Restaurant;
  onFavoriteClick?: (restaurantId: string) => void;
  isFavorite?: boolean;
}

const RestaurantCard = ({ restaurant, onFavoriteClick, isFavorite }: RestaurantCardProps) => {
  const getPlaceholderImage = (restaurantId: string) => {
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5',
      'photo-1517248135467-4c7edcad34c4',
      'photo-1414235077428-338989a2e8c0',
      'photo-1424847651672-bf20a4b0982b',
      'photo-1559339352-11d035aa65de',
      'photo-1565299624946-b28f40a0ca4b'
    ];
    
    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=400&h=300&fit=crop`;
  };

  const halaalStatus = getHalaalStatus(restaurant);

  return (
    <Card className="overflow-hidden hover-lift cursor-pointer">
      <Link to={`/restaurant/${restaurant.id}`}>
        <div className="relative">
          <img
            src={getPlaceholderImage(restaurant.id)}
            alt={restaurant.name}
            className="w-full h-48 object-cover"
          />
          
          {/* Halaal Badge */}
          {halaalStatus.isHalaal && (
            <div className="absolute top-3 left-3">
              <Badge className={`${halaalStatus.badgeClass} border`}>
                {halaalStatus.badgeText}
              </Badge>
            </div>
          )}
          
          {/* Verified Badge */}
          {restaurant.is_verified && (
            <div className="absolute top-3 right-3">
              <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                ✓ Verified
              </Badge>
            </div>
          )}
        </div>
        
        <CardContent className="p-4">
          <div className="space-y-3">
            <div>
              <h3 className="font-semibold text-lg line-clamp-1 text-gradient">
                {restaurant.name}
              </h3>
              
              <div className="flex items-center gap-2 mt-1">
                <div className="flex items-center">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`h-4 w-4 ${
                        i < Math.floor(restaurant.average_rating || 0)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-sm text-gray-600">
                  ({restaurant.total_reviews || 0})
                </span>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4" />
                <span className="line-clamp-1">{restaurant.address}, {restaurant.city}</span>
              </div>
              
              {restaurant.phone && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4" />
                  <span>{restaurant.phone}</span>
                </div>
              )}
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline" className="text-xs">
                {formatRestaurantType(restaurant.restaurant_type)}
              </Badge>
              
              {restaurant.cuisine_type && (
                <Badge variant="outline" className="text-xs">
                  {formatCuisineTypes(restaurant.cuisine_type)}
                </Badge>
              )}
              
              {restaurant.price_range && (
                <Badge variant="outline" className="text-xs">
                  {formatPriceRange(restaurant.price_range)}
                </Badge>
              )}
            </div>
            
            {restaurant.description && (
              <p className="text-sm text-gray-600 line-clamp-2">
                {restaurant.description}
              </p>
            )}
          </div>
        </CardContent>
      </Link>
    </Card>
  );
};

export default RestaurantCard;
