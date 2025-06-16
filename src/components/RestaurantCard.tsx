
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Shield, CheckCircle } from 'lucide-react';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  restaurant_type: string;
  price_range: string;
  average_rating: number;
  total_reviews: number;
  is_halaal_certified: boolean;
  is_verified?: boolean;
  phone?: string;
  website?: string;
}

interface RestaurantCardProps {
  restaurant: Restaurant;
}

const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isClaimPage = location.pathname === '/claim-restaurant-search';

  const getPlaceholderImage = (restaurantId: string) => {
    // Food and restaurant related placeholder images
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5', // restaurant interior
      'photo-1517248135467-4c7edcad34c4', // restaurant dining
      'photo-1414235077428-338989a2e8c0', // restaurant food
      'photo-1424847651672-bf20a4b0982b', // food plating
      'photo-1559339352-11d035aa65de', // restaurant kitchen
      'photo-1565299624946-b28f40a0ca4b', // food dishes
      'photo-1504674900247-0877df9cc836', // food photography
      'photo-1606787366850-de6330128bfc' // halal food
    ];
    
    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=400&h=300&fit=crop`;
  };

  const handleViewDetails = () => {
    if (isClaimPage) {
      // On claim page, clicking the card should go to claim form
      navigate(`/claim-restaurant/${restaurant.id}`);
    } else {
      // On other pages, go to restaurant details
      navigate(`/restaurant/${restaurant.id}`);
    }
  };

  const handleClaimClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigate(`/claim-restaurant/${restaurant.id}`);
  };

  return (
    <Card className="hover:shadow-lg transition-shadow h-full border-green-100 cursor-pointer" onClick={handleViewDetails}>
      <div className="relative">
        <img 
          src={getPlaceholderImage(restaurant.id)}
          alt={restaurant.name}
          className="aspect-video w-full object-cover rounded-t-lg"
        />
        <div className="absolute top-3 right-3 flex flex-col gap-1">
          {restaurant.is_halaal_certified && (
            <Badge className="bg-green-100 text-green-800">
              <Shield className="h-3 w-3 mr-1" />
              Halaal
            </Badge>
          )}
          {restaurant.is_verified && (
            <Badge className="bg-blue-100 text-blue-800">
              <CheckCircle className="h-3 w-3 mr-1" />
              Verified
            </Badge>
          )}
        </div>
      </div>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-lg text-gray-900 line-clamp-1">
            {restaurant.name}
          </h3>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
            <span className="text-sm font-medium">{restaurant.average_rating.toFixed(1)}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1 mb-3">
          <MapPin className="h-4 w-4 text-gray-500" />
          <span className="text-sm text-gray-600">{restaurant.city}, {restaurant.province}</span>
        </div>
        
        <Badge variant="secondary" className="mb-3 bg-green-100 text-green-800">
          {restaurant.cuisine_type}
        </Badge>
        
        <p className="text-sm text-gray-600 line-clamp-2">
          {restaurant.description}
        </p>
        
        <div className="mt-3 text-xs text-gray-500">
          {restaurant.total_reviews} reviews
        </div>

        {isClaimPage && (
          <div className="border-t pt-4 mt-4">
            <Button 
              onClick={handleClaimClick}
              className="w-full bg-green-600 hover:bg-green-700 text-white"
            >
              <Shield className="h-4 w-4 mr-2" />
              Claim This Restaurant
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RestaurantCard;
