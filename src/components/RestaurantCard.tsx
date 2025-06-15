
import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Phone, Globe, Shield } from 'lucide-react';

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
    <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={handleViewDetails}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">{restaurant.name}</h3>
            <p className="text-gray-600 text-sm mb-3 line-clamp-2">{restaurant.description}</p>
          </div>
        </div>

        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-gray-600">
            <MapPin className="h-4 w-4" />
            <span className="text-sm">{restaurant.address}, {restaurant.city}</span>
          </div>
          
          {restaurant.phone && (
            <div className="flex items-center gap-2 text-gray-600">
              <Phone className="h-4 w-4" />
              <span className="text-sm">{restaurant.phone}</span>
            </div>
          )}

          {restaurant.website && (
            <div className="flex items-center gap-2 text-gray-600">
              <Globe className="h-4 w-4" />
              <span className="text-sm">Website</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-4">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
            <span className="text-sm font-medium">{restaurant.average_rating.toFixed(1)}</span>
            <span className="text-sm text-gray-500">({restaurant.total_reviews} reviews)</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <Badge variant="secondary" className="text-xs">
            {restaurant.cuisine_type}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {restaurant.restaurant_type}
          </Badge>
          {restaurant.price_range && (
            <Badge variant="outline" className="text-xs">
              {restaurant.price_range}
            </Badge>
          )}
          {restaurant.is_halaal_certified && (
            <Badge variant="default" className="text-xs bg-green-100 text-green-800">
              Halaal Certified
            </Badge>
          )}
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
