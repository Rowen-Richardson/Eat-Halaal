
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import RestaurantCard from './RestaurantCard';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  restaurant_type: string;
  cuisine_type: string;
  price_range: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  phone: string;
  email: string;
  website: string;
  certification_body?: string;
  halaal_certificate_url?: string;
  image_url?: string;
}

const FeaturedSection = () => {
  const [featuredRestaurants, setFeaturedRestaurants] = useState<Restaurant[]>([]);
  const [recentRestaurants, setRecentRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async () => {
    try {
      // Fetch featured restaurants (those with active promotions or manually featured)
      const { data: featuredData, error: featuredError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('is_active', true)
        .eq('is_verified', true)
        .gte('average_rating', 4.5)
        .order('total_reviews', { ascending: false })
        .limit(4);

      if (featuredError) {
        console.error('Error fetching featured restaurants:', featuredError);
      } else {
        setFeaturedRestaurants(featuredData || []);
      }

      // Fetch recently added restaurants
      const { data: recentData, error: recentError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(8);

      if (recentError) {
        console.error('Error fetching recent restaurants:', recentError);
      } else {
        setRecentRestaurants(recentData || []);
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 px-4 bg-background">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
              Featured Halaal Restaurants
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover top-rated, verified Halaal restaurants loved by our community
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-t-lg"></div>
                <div className="bg-white p-6 rounded-b-lg">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              Recently Added Restaurants
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-t-lg"></div>
                <div className="bg-white p-6 rounded-b-lg">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Featured Restaurants Section */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Featured Halaal Restaurants
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover top-rated, verified Halaal restaurants loved by our community
          </p>
        </div>

        {featuredRestaurants.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {featuredRestaurants.map((restaurant) => (
              <RestaurantCard key={restaurant.id} restaurant={restaurant} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 mb-16">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No featured restaurants yet</h3>
            <p className="text-gray-600 mb-4">Be the first to add a restaurant and get featured!</p>
            <Link to="/add-restaurant">
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                Add Restaurant
              </Button>
            </Link>
          </div>
        )}

        {/* Recently Added Restaurants Section */}
        <div className="text-center mb-12">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            Recently Added Restaurants
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Fresh additions to our Halaal restaurant directory
          </p>
        </div>

        {recentRestaurants.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {recentRestaurants.map((restaurant) => (
                <RestaurantCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
            
            <div className="text-center">
              <Link to="/restaurants">
                <Button size="lg" className="bg-green-600 hover:bg-green-700 text-white">
                  View All Restaurants
                </Button>
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants yet</h3>
            <p className="text-gray-600 mb-4">Be the first to add a restaurant!</p>
            <Link to="/add-restaurant">
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                Add Restaurant
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default FeaturedSection;
