
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, MapPin } from 'lucide-react';

interface TrendingRestaurant {
  id: string;
  name: string;
  city: string;
  province: string;
  cuisine_type: string;
  average_rating: number;
  total_reviews: number;
  description: string;
}

const TrendingCarousel = () => {
  const [restaurants, setRestaurants] = useState<TrendingRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrendingRestaurants();
  }, []);

  const fetchTrendingRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('id, name, city, province, cuisine_type, average_rating, total_reviews, description')
        .eq('is_active', true)
        .order('average_rating', { ascending: false })
        .limit(8);

      if (error) throw error;
      setRestaurants(data || []);
    } catch (error) {
      console.error('Error fetching trending restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Trending Now</h2>
          <div className="flex gap-4 overflow-hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="min-w-80 h-64 bg-gray-200 rounded-lg animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold text-center mb-12">Trending Now</h2>
        
        <Carousel className="w-full">
          <CarouselContent className="-ml-4">
            {restaurants.map((restaurant) => (
              <CarouselItem key={restaurant.id} className="pl-4 md:basis-1/2 lg:basis-1/3">
                <Link to={`/restaurants/${restaurant.id}`}>
                  <Card className="hover:shadow-lg transition-shadow h-full">
                    <div className="aspect-video bg-gradient-to-br from-green-100 to-amber-100 rounded-t-lg"></div>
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
                      
                      <Badge variant="secondary" className="mb-3">
                        {restaurant.cuisine_type}
                      </Badge>
                      
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {restaurant.description}
                      </p>
                      
                      <div className="mt-3 text-xs text-gray-500">
                        {restaurant.total_reviews} reviews
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious />
          <CarouselNext />
        </Carousel>
      </div>
    </section>
  );
};

export default TrendingCarousel;
