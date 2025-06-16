
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Shield, Star, Award, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Restaurant {
  id: string;
  name: string;
  city: string;
  is_halaal_certified: boolean;
  is_verified: boolean;
  average_rating: number;
  total_reviews: number;
}

const RestaurantBadges = () => {
  const [featuredRestaurants, setFeaturedRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedRestaurants();
  }, []);

  const fetchFeaturedRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('id, name, city, is_halaal_certified, is_verified, average_rating, total_reviews')
        .eq('is_active', true)
        .order('average_rating', { ascending: false })
        .limit(6);

      if (error) throw error;
      setFeaturedRestaurants(data || []);
    } catch (error) {
      console.error('Error fetching featured restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Restaurants</h2>
            <div className="animate-pulse">Loading restaurants...</div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Restaurants</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover top-rated halaal restaurants in your area with verified certifications and authentic reviews.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRestaurants.map((restaurant) => (
            <Link key={restaurant.id} to={`/restaurant/${restaurant.id}`}>
              <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer">
                <CardContent className="p-6">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{restaurant.name}</h3>
                      <div className="flex items-center gap-1 text-gray-600 mt-1">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm">{restaurant.city}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{restaurant.average_rating.toFixed(1)}</span>
                        <span className="text-sm text-gray-500">({restaurant.total_reviews})</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {restaurant.is_verified && (
                        <Badge variant="default" className="bg-blue-100 text-blue-800">
                          <Shield className="h-3 w-3 mr-1" />
                          Verified
                        </Badge>
                      )}
                      {restaurant.is_halaal_certified && (
                        <Badge variant="default" className="bg-green-100 text-green-800">
                          <Award className="h-3 w-3 mr-1" />
                          Halaal Certified
                        </Badge>
                      )}
                      {restaurant.average_rating >= 4.5 && (
                        <Badge variant="outline" className="text-yellow-700 border-yellow-300">
                          <Star className="h-3 w-3 mr-1 fill-current" />
                          Top Rated
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="text-center mt-8">
          <Link 
            to="/restaurants" 
            className="inline-flex items-center px-6 py-3 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
          >
            View All Restaurants
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RestaurantBadges;
