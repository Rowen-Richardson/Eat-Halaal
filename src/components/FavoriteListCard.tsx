
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin, Share, Edit, Check, X } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FavoriteRestaurant {
  id: string;
  list_id: string;
  visited: boolean;
  restaurants: {
    id: string;
    name: string;
    city: string;
    cuisine_type: string;
    average_rating: number;
    total_reviews: number;
    description: string;
    price_range: string;
  };
}

interface FavoriteListCardProps {
  restaurants: FavoriteRestaurant[];
  onToggleVisited: (restaurantId: string) => void;
  onShare: () => void;
  onEdit: () => void;
}

const FavoriteListCard = ({ restaurants, onToggleVisited, onShare, onEdit }: FavoriteListCardProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {restaurants.map((favorite) => (
        <Card key={favorite.id} className={`hover:shadow-lg transition-all duration-200 animate-fade-in ${favorite.visited ? 'bg-green-50 border-green-200' : 'bg-white'}`}>
          <CardContent className="p-4">
            <div className="flex items-start justify-between mb-3">
              <div className="flex-1">
                <Link 
                  to={`/restaurants/${favorite.restaurants.id}`}
                  className="font-semibold text-gray-900 hover:text-green-600 line-clamp-1"
                >
                  {favorite.restaurants.name}
                </Link>
                <div className="flex items-center gap-2 mt-1">
                  <Badge variant="outline" className="text-xs">
                    {favorite.restaurants.cuisine_type}
                  </Badge>
                  {favorite.restaurants.price_range && (
                    <Badge variant="outline" className="text-xs">
                      {favorite.restaurants.price_range}
                    </Badge>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onToggleVisited(favorite.id)}
                className={`${favorite.visited ? 'text-green-600 hover:text-green-700' : 'text-gray-400 hover:text-gray-600'} transition-colors`}
                title={favorite.visited ? 'Mark as Want to Go' : 'Mark as Visited'}
              >
                {favorite.visited ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
              </Button>
            </div>
            
            <div className="flex items-center gap-2 mb-2">
              <div className="flex items-center gap-1">
                <Star className="h-4 w-4 text-yellow-400 fill-current" />
                <span className="text-sm font-medium">
                  {favorite.restaurants.average_rating.toFixed(1)}
                </span>
              </div>
              <span className="text-sm text-gray-500">
                ({favorite.restaurants.total_reviews} reviews)
              </span>
            </div>
            
            <div className="flex items-center gap-1 mb-3">
              <MapPin className="h-4 w-4 text-gray-400" />
              <span className="text-sm text-gray-600">{favorite.restaurants.city}</span>
            </div>
            
            <div className="flex items-center justify-between">
              <Badge variant={favorite.visited ? "default" : "secondary"} className="animate-pulse">
                {favorite.visited ? "✅ Visited" : "📍 Want to Go"}
              </Badge>
              <Link to={`/restaurants/${favorite.restaurants.id}`}>
                <Button size="sm" className="bg-green-600 hover:bg-green-700">
                  View Details
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default FavoriteListCard;
