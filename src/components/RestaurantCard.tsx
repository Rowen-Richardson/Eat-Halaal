
import React from 'react';
import { Star, MapPin, Clock } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface RestaurantCardProps {
  restaurant: {
    id: string;
    name: string;
    cuisine: string;
    image: string;
    rating: number;
    reviewCount: number;
    location: string;
    isVerified: boolean;
    openNow: boolean;
    distance?: string;
  };
}

const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
  return (
    <Card className="overflow-hidden hover-lift cursor-pointer border-0 shadow-sm hover:shadow-lg transition-all duration-200">
      <div className="relative">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-48 object-cover"
        />
        {restaurant.isVerified && (
          <Badge className="absolute top-3 left-3 bg-primary text-white">
            Halaal Verified
          </Badge>
        )}
        {restaurant.openNow && (
          <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded-full text-xs flex items-center gap-1">
            <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
            Open Now
          </div>
        )}
      </div>
      
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-semibold text-lg text-foreground line-clamp-1">
            {restaurant.name}
          </h3>
          <div className="flex items-center gap-1 ml-2">
            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm font-medium">{restaurant.rating}</span>
            <span className="text-sm text-muted-foreground">({restaurant.reviewCount})</span>
          </div>
        </div>
        
        <p className="text-muted-foreground text-sm mb-3">{restaurant.cuisine}</p>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span>{restaurant.location}</span>
          </div>
          {restaurant.distance && (
            <span className="text-primary font-medium">{restaurant.distance}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RestaurantCard;
