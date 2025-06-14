
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import RestaurantCard from '@/components/RestaurantCard';
import AdvancedSearch from '@/components/AdvancedSearch';
import RouletteGame from '@/components/RouletteGame';
import { Button } from '@/components/ui/button';
import { Shuffle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  restaurant_type: 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck';
  price_range: string;
  average_rating: number;
  total_reviews: number;
  is_halaal_certified: boolean;
  is_verified: boolean;
}

interface SearchFilters {
  searchTerm: string;
  city: string;
  cuisineType: string;
  restaurantType: string;
  priceRange: string;
  isHalaalCertified: boolean;
  isVerified: boolean;
  minRating: number;
}

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<SearchFilters>({
    searchTerm: '',
    city: '',
    cuisineType: '',
    restaurantType: '',
    priceRange: '',
    isHalaalCertified: false,
    isVerified: false,
    minRating: 0
  });

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const fetchRestaurants = async (searchFilters?: SearchFilters) => {
    setLoading(true);
    try {
      let query = supabase
        .from('restaurants')
        .select('*')
        .eq('is_active', true);

      const activeFilters = searchFilters || filters;

      // Apply filters
      if (activeFilters.searchTerm) {
        query = query.or(`name.ilike.%${activeFilters.searchTerm}%,description.ilike.%${activeFilters.searchTerm}%,cuisine_type.ilike.%${activeFilters.searchTerm}%`);
      }

      if (activeFilters.city) {
        query = query.eq('city', activeFilters.city);
      }

      if (activeFilters.cuisineType) {
        query = query.eq('cuisine_type', activeFilters.cuisineType);
      }

      if (activeFilters.restaurantType) {
        query = query.eq('restaurant_type', activeFilters.restaurantType as Restaurant['restaurant_type']);
      }

      if (activeFilters.priceRange) {
        query = query.eq('price_range', activeFilters.priceRange);
      }

      if (activeFilters.isHalaalCertified) {
        query = query.eq('is_halaal_certified', true);
      }

      if (activeFilters.isVerified) {
        query = query.eq('is_verified', true);
      }

      if (activeFilters.minRating > 0) {
        query = query.gte('average_rating', activeFilters.minRating);
      }

      const { data, error } = await query.order('average_rating', { ascending: false });

      if (error) throw error;
      setRestaurants(data || []);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (newFilters: SearchFilters) => {
    setFilters(newFilters);
    fetchRestaurants(newFilters);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-1/3 space-y-6">
            <AdvancedSearch onSearch={handleSearch} initialFilters={filters} />
            
            {/* Roulette Game */}
            <div className="lg:hidden">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full">
                    <Shuffle className="h-4 w-4 mr-2" />
                    Feeling Lucky? Try Roulette!
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Restaurant Roulette</DialogTitle>
                  </DialogHeader>
                  <RouletteGame />
                </DialogContent>
              </Dialog>
            </div>
            
            <div className="hidden lg:block">
              <RouletteGame />
            </div>
          </div>

          {/* Restaurant Grid */}
          <div className="lg:w-2/3">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Discover Halaal Restaurants
              </h1>
              <p className="text-gray-600">
                Found {restaurants.length} restaurants
                {filters.searchTerm && ` for "${filters.searchTerm}"`}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 rounded-lg h-48"></div>
                  </div>
                ))}
              </div>
            ) : restaurants.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg">No restaurants found matching your criteria.</p>
                <Button 
                  onClick={() => handleSearch({
                    searchTerm: '',
                    city: '',
                    cuisineType: '',
                    restaurantType: '',
                    priceRange: '',
                    isHalaalCertified: false,
                    isVerified: false,
                    minRating: 0
                  })}
                  className="mt-4"
                >
                  Clear Filters
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {restaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Restaurants;
