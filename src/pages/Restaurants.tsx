import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import RestaurantCard from '@/components/RestaurantCard';
import AdvancedSearch from '@/components/AdvancedSearch';
import RouletteGame from '@/components/RouletteGame';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shuffle, Info } from 'lucide-react';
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
  claim_status: string;
  owner_id?: string;
  phone: string;
  email: string;
  website: string;
  certification_body?: string;
  halaal_certificate_url?: string;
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
  showClaimableOnly?: boolean;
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
    minRating: 0,
    showClaimableOnly: false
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

      console.log('Active filters:', activeFilters);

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
      
      console.log('Fetched restaurants:', data);
      
      let filteredRestaurants = data || [];
      
      // Apply claimable filter on client side for better control
      if (activeFilters.showClaimableOnly) {
        console.log('Applying claimable filter client-side');
        filteredRestaurants = filteredRestaurants.filter(restaurant => 
          restaurant.claim_status === 'unclaimed' || 
          restaurant.claim_status === 'rejected' ||
          (!restaurant.owner_id && !['verified', 'approved', 'pending'].includes(restaurant.claim_status))
        );
        console.log('Filtered claimable restaurants:', filteredRestaurants);
      }
      
      console.log('Restaurants with rejected claim status:', filteredRestaurants.filter(r => r.claim_status === 'rejected'));
      
      setRestaurants(filteredRestaurants);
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

  // Count unclaimed restaurants more accurately
  const unclaimedCount = restaurants.filter(r => 
    r.claim_status === 'unclaimed' || 
    r.claim_status === 'rejected' ||
    (!r.owner_id && !['verified', 'approved', 'pending'].includes(r.claim_status))
  ).length;

  console.log('Unclaimed count:', unclaimedCount);
  console.log('All restaurants:', restaurants.map(r => ({ name: r.name, claim_status: r.claim_status, owner_id: r.owner_id })));

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-1/3 space-y-6">
            <AdvancedSearch onSearch={handleSearch} initialFilters={filters} />
            
            {/* Claim Info Card */}
            <Card className="bg-gradient-to-br from-blue-50 to-green-50 border-blue-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-900">
                  <Info className="h-5 w-5" />
                  Restaurant Claims
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <p className="text-sm text-blue-800">
                    <span className="font-medium">{unclaimedCount}</span> restaurants available to claim
                  </p>
                  <p className="text-xs text-blue-700">
                    Own a restaurant? Claim it to manage your listing and unlock premium features.
                  </p>
                  <Link to="/claim-restaurant-search">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full mt-2 border-blue-300 text-blue-700 hover:bg-blue-100"
                    >
                      Search & Claim Restaurants
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
            
            {/* Roulette Game */}
            <div className="lg:hidden">
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="outline" className="w-full border-green-300 text-green-700 hover:bg-green-50">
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
              <h1 className="text-2xl font-bold text-gradient mb-2">
                {filters.showClaimableOnly ? 'Claimable Restaurants' : 'Discover Halaal Restaurants'}
              </h1>
              <p className="text-gray-600">
                Found {restaurants.length} restaurants
                {filters.searchTerm && ` for "${filters.searchTerm}"`}
                {filters.showClaimableOnly ? ' available to claim' : unclaimedCount > 0 && (
                  <span className="text-blue-600 ml-2">
                    • {unclaimedCount} available to claim
                  </span>
                )}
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
                <p className="text-gray-500 text-lg">
                  {filters.showClaimableOnly 
                    ? 'No claimable restaurants found matching your criteria.'
                    : 'No restaurants found matching your criteria.'
                  }
                </p>
                <Button 
                  onClick={() => handleSearch({
                    searchTerm: '',
                    city: '',
                    cuisineType: '',
                    restaurantType: '',
                    priceRange: '',
                    isHalaalCertified: false,
                    isVerified: false,
                    minRating: 0,
                    showClaimableOnly: false
                  })}
                  className="mt-4 bg-green-600 hover:bg-green-700"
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
