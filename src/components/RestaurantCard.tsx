
import React from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, Star, Shield, Clock, CheckCircle } from 'lucide-react';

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
  is_verified: boolean;
  claim_status?: string;
}

interface RestaurantCardProps {
  restaurant: Restaurant;
}

const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  const getClaimStatusBadge = () => {
    switch (restaurant.claim_status) {
      case 'verified':
      case 'approved':
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Verified
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            Claim Pending
          </Badge>
        );
      case 'unclaimed':
      default:
        return (
          <Badge variant="outline" className="text-blue-600 border-blue-200">
            Available to Claim
          </Badge>
        );
    }
  };

  const formatRestaurantType = (type: string) => {
    return type.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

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

  return (
    <Card className="hover:shadow-lg transition-shadow border-green-100">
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
          {getClaimStatusBadge()}
        </div>
      </div>
      
      <CardHeader className="pb-3">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <Link to={`/restaurants/${restaurant.id}`}>
              <h3 className="text-lg font-semibold text-gray-900 hover:text-green-600 transition-colors">
                {restaurant.name}
              </h3>
            </Link>
            <div className="flex items-center gap-2 mt-1">
              <MapPin className="h-4 w-4 text-gray-500" />
              <span className="text-sm text-gray-600">{restaurant.city}, {restaurant.province}</span>
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-0">
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{restaurant.description}</p>
        
        <div className="flex flex-wrap gap-2 mb-3">
          <Badge variant="secondary" className="bg-green-100 text-green-800">{restaurant.cuisine_type}</Badge>
          <Badge variant="outline" className="border-green-200 text-green-700">{formatRestaurantType(restaurant.restaurant_type)}</Badge>
          {restaurant.price_range && (
            <Badge variant="outline" className="border-amber-200 text-amber-700">{restaurant.price_range}</Badge>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 text-yellow-500 fill-current" />
            <span className="text-sm font-medium">{restaurant.average_rating.toFixed(1)}</span>
            <span className="text-sm text-gray-500">({restaurant.total_reviews} reviews)</span>
          </div>
          
          <div className="flex gap-2">
            <Link to={`/restaurants/${restaurant.id}`}>
              <Button variant="outline" size="sm" className="border-green-300 text-green-700 hover:bg-green-50">
                View Details
              </Button>
            </Link>
            {restaurant.claim_status === 'unclaimed' && (
              <Link to={`/claim-restaurant/${restaurant.id}`}>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  Claim Restaurant
                </Button>
              </Link>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default RestaurantCard;
