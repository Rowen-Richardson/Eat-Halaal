
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Shuffle, Search, TrendingUp, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import RouletteGame from '@/components/RouletteGame';

const DiscoveryTools = () => {
  const cuisineTypes = [
    { name: 'Asian', emoji: '🍜', count: 45 },
    { name: 'Middle Eastern', emoji: '🥙', count: 32 },
    { name: 'African', emoji: '🍛', count: 28 },
    { name: 'American', emoji: '🍔', count: 56 },
    { name: 'Indian', emoji: '🍛', count: 38 }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5 text-green-600" />
          Discovery Tools
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Foodie Roulette */}
        <div>
          <h4 className="font-medium mb-3 flex items-center gap-2">
            <Shuffle className="h-4 w-4 text-orange-500" />
            Foodie Roulette
          </h4>
          <RouletteGame />
        </div>

        {/* Cuisine Selector */}
        <div>
          <h4 className="font-medium mb-3">Cuisine Types</h4>
          <div className="space-y-2">
            {cuisineTypes.map((cuisine) => (
              <Link
                key={cuisine.name}
                to={`/restaurants?cuisine=${cuisine.name.toLowerCase()}`}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{cuisine.emoji}</span>
                  <span className="text-sm font-medium">{cuisine.name}</span>
                </div>
                <Badge variant="outline" className="text-xs">
                  {cuisine.count}
                </Badge>
              </Link>
            ))}
          </div>
        </div>

        {/* Trending & Nearby */}
        <div className="space-y-2">
          <Link to="/restaurants?sort=trending">
            <Button variant="outline" className="w-full justify-start">
              <TrendingUp className="h-4 w-4 mr-2" />
              Trending Near You
            </Button>
          </Link>
          <Link to="/restaurants?sort=distance">
            <Button variant="outline" className="w-full justify-start">
              <MapPin className="h-4 w-4 mr-2" />
              Closest Restaurants
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default DiscoveryTools;
