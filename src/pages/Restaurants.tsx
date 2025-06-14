
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Search, MapPin, Star, Phone, Globe, Filter } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '@/components/Header';
import RestaurantCard from '@/components/RestaurantCard';
import SocialFeed from '@/components/SocialFeed';
import AdvancedFilters from '@/components/AdvancedFilters';
import SavedSearches from '@/components/SavedSearches';
import { useAuth } from '@/contexts/AuthContext';

type RestaurantType = 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  restaurant_type: RestaurantType;
  cuisine_type: string;
  price_range: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  phone: string;
  website: string;
}

interface AdvancedFiltersType {
  priceRange?: [number, number];
  isHalaalCertified?: boolean;
  isVerified?: boolean;
  hasDelivery?: boolean;
  openNow?: boolean;
  minRating?: number;
  maxDistance?: number;
  amenities?: string[];
}

const Restaurants = () => {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [selectedCity, setSelectedCity] = useState(searchParams.get('city') || 'all');
  const [selectedCuisine, setSelectedCuisine] = useState(searchParams.get('cuisine') || 'all');
  const [selectedType, setSelectedType] = useState<RestaurantType | 'all'>(
    (searchParams.get('type') as RestaurantType) || 'all'
  );
  const [showFilters, setShowFilters] = useState(false);
  const [advancedFilters, setAdvancedFilters] = useState<AdvancedFiltersType>({
    priceRange: [1, 4],
    isHalaalCertified: false,
    isVerified: false,
    hasDelivery: false,
    openNow: false,
    minRating: 0,
    maxDistance: 50,
    amenities: []
  });
  const [sortBy, setSortBy] = useState('rating');

  // Track current search criteria for saving
  const currentSearchCriteria = {
    searchTerm,
    city: selectedCity,
    cuisine: selectedCuisine,
    type: selectedType,
    ...advancedFilters
  };

  useEffect(() => {
    fetchRestaurants();
    trackSearch();
  }, [searchTerm, selectedCity, selectedCuisine, selectedType, advancedFilters, sortBy]);

  const fetchRestaurants = async () => {
    setLoading(true);
    let query = supabase
      .from('restaurants')
      .select('*')
      .eq('is_active', true);

    // Apply basic filters
    if (searchTerm) {
      query = query.or(`name.ilike.%${searchTerm}%,cuisine_type.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`);
    }

    if (selectedCity && selectedCity !== 'all') {
      query = query.eq('city', selectedCity);
    }

    if (selectedCuisine && selectedCuisine !== 'all') {
      query = query.eq('cuisine_type', selectedCuisine);
    }

    if (selectedType && selectedType !== 'all') {
      query = query.eq('restaurant_type', selectedType);
    }

    // Apply advanced filters
    if (advancedFilters.isHalaalCertified) {
      query = query.eq('is_halaal_certified', true);
    }

    if (advancedFilters.isVerified) {
      query = query.eq('is_verified', true);
    }

    if (advancedFilters.minRating && advancedFilters.minRating > 0) {
      query = query.gte('average_rating', advancedFilters.minRating);
    }

    // Apply sorting
    switch (sortBy) {
      case 'rating':
        query = query.order('average_rating', { ascending: false });
        break;
      case 'reviews':
        query = query.order('total_reviews', { ascending: false });
        break;
      case 'name':
        query = query.order('name', { ascending: true });
        break;
      case 'newest':
        query = query.order('created_at', { ascending: false });
        break;
      default:
        query = query.order('average_rating', { ascending: false });
    }

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching restaurants:', error);
    } else {
      setRestaurants(data || []);
    }
    setLoading(false);
  };

  const trackSearch = async () => {
    if (user && (searchTerm || selectedCity !== 'all' || selectedCuisine !== 'all' || selectedType !== 'all')) {
      try {
        await supabase
          .from('search_analytics')
          .insert({
            search_term: searchTerm || 'browse',
            filters_used: {
              city: selectedCity,
              cuisine: selectedCuisine,
              type: selectedType,
              ...advancedFilters
            },
            results_count: restaurants.length,
            user_id: user.id
          });
      } catch (error) {
        console.error('Error tracking search:', error);
      }
    }
  };

  const cities = [...new Set(restaurants.map(r => r.city))];
  const cuisines = [...new Set(restaurants.map(r => r.cuisine_type).filter(Boolean))];
  
  const restaurantTypes = [
    { value: 'casual_dining' as const, label: 'Casual Dining' },
    { value: 'fast_food' as const, label: 'Fast Food' },
    { value: 'fine_dining' as const, label: 'Fine Dining' },
    { value: 'takeaway' as const, label: 'Takeaway' },
    { value: 'cafe' as const, label: 'Cafe' },
    { value: 'bakery' as const, label: 'Bakery' },
    { value: 'food_truck' as const, label: 'Food Truck' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-green-600 to-green-700 text-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <h1 className="text-4xl font-bold mb-4">Discover Halaal Restaurants</h1>
            <p className="text-xl text-green-100 mb-8">Find verified Halaal dining experiences across South Africa</p>
            
            {/* Enhanced Search Bar */}
            <div className="max-w-3xl">
              <div className="flex items-center bg-white rounded-lg shadow-lg">
                <div className="flex items-center px-4 py-3 flex-1">
                  <Search className="h-5 w-5 text-gray-400 mr-3" />
                  <Input
                    placeholder="Search restaurants, cuisine, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="border-0 focus:ring-0 text-gray-900 placeholder-gray-500"
                  />
                </div>
                <div className="flex items-center gap-2 mr-2">
                  <AdvancedFilters
                    onFiltersChange={setAdvancedFilters}
                    currentFilters={advancedFilters}
                  />
                  <Button 
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    <Filter className="h-4 w-4 mr-2" />
                    Filters
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Basic Filters */}
        {showFilters && (
          <div className="bg-white border-b shadow-sm">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
              <div className="flex flex-col lg:flex-row gap-4">
                <Select value={selectedCity} onValueChange={setSelectedCity}>
                  <SelectTrigger className="w-full lg:w-48">
                    <SelectValue placeholder="City" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cities</SelectItem>
                    {cities.map(city => (
                      <SelectItem key={city} value={city}>{city}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedCuisine} onValueChange={setSelectedCuisine}>
                  <SelectTrigger className="w-full lg:w-48">
                    <SelectValue placeholder="Cuisine" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cuisines</SelectItem>
                    {cuisines.map(cuisine => (
                      <SelectItem key={cuisine} value={cuisine}>{cuisine}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={selectedType} onValueChange={(value: RestaurantType | 'all') => setSelectedType(value)}>
                  <SelectTrigger className="w-full lg:w-48">
                    <SelectValue placeholder="Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    {restaurantTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-full lg:w-48">
                    <SelectValue placeholder="Sort by" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="rating">Highest Rated</SelectItem>
                    <SelectItem value="reviews">Most Reviews</SelectItem>
                    <SelectItem value="name">Name (A-Z)</SelectItem>
                    <SelectItem value="newest">Newest</SelectItem>
                  </SelectContent>
                </Select>

                <Button 
                  variant="outline" 
                  onClick={() => {
                    setSearchTerm('');
                    setSelectedCity('all');
                    setSelectedCuisine('all');
                    setSelectedType('all');
                    setAdvancedFilters({
                      priceRange: [1, 4],
                      isHalaalCertified: false,
                      isVerified: false,
                      hasDelivery: false,
                      openNow: false,
                      minRating: 0,
                      maxDistance: 50,
                      amenities: []
                    });
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mt-8">
          {/* Saved Searches Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <SavedSearches currentSearchCriteria={currentSearchCriteria} />
          </div>

          {/* Restaurants List */}
          <div className="lg:col-span-2">
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200"></div>
                    <CardHeader>
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 rounded"></div>
                        <div className="h-3 bg-gray-200 rounded w-2/3"></div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <>
                <div className="flex justify-between items-center mb-6">
                  <p className="text-gray-600">Found {restaurants.length} restaurants</p>
                  <div className="flex gap-2">
                    <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                      {restaurants.filter(r => r.is_halaal_certified).length} Halaal Certified
                    </Badge>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                      {restaurants.filter(r => r.is_verified).length} Verified
                    </Badge>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {restaurants.map((restaurant) => (
                    <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                  ))}
                </div>
                
                {restaurants.length === 0 && !loading && (
                  <div className="text-center py-12">
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants found</h3>
                    <p className="text-gray-600 mb-4">Try adjusting your search criteria or add a new restaurant.</p>
                    <Link to="/add-restaurant">
                      <Button className="bg-green-600 hover:bg-green-700 text-white">
                        Add Restaurant
                      </Button>
                    </Link>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Social Feed Sidebar */}
          <div className="lg:col-span-1">
            <SocialFeed />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Restaurants;
