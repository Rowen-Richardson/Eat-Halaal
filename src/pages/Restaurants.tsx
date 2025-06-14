
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, MapPin, Star, Phone, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';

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

const Restaurants = () => {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCity, setSelectedCity] = useState('all');
  const [selectedCuisine, setSelectedCuisine] = useState('all');
  const [selectedType, setSelectedType] = useState<RestaurantType | 'all'>('all');

  useEffect(() => {
    fetchRestaurants();
  }, [searchTerm, selectedCity, selectedCuisine, selectedType]);

  const fetchRestaurants = async () => {
    setLoading(true);
    let query = supabase
      .from('restaurants')
      .select('*')
      .eq('is_active', true)
      .order('average_rating', { ascending: false });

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

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching restaurants:', error);
    } else {
      setRestaurants(data || []);
    }
    setLoading(false);
  };

  const cities = [...new Set(restaurants.map(r => r.city))];
  const cuisines = [...new Set(restaurants.map(r => r.cuisine_type).filter(Boolean))];
  
  // Define restaurant types that match our enum
  const restaurantTypes = [
    { value: 'casual_dining' as const, label: 'Casual Dining' },
    { value: 'fast_food' as const, label: 'Fast Food' },
    { value: 'fine_dining' as const, label: 'Fine Dining' },
    { value: 'takeaway' as const, label: 'Takeaway' },
    { value: 'cafe' as const, label: 'Cafe' },
    { value: 'bakery' as const, label: 'Bakery' },
    { value: 'food_truck' as const, label: 'Food Truck' }
  ];

  const formatRestaurantType = (type: RestaurantType) => {
    const typeMap: Record<RestaurantType, string> = {
      'casual_dining': 'Casual Dining',
      'fast_food': 'Fast Food',
      'fine_dining': 'Fine Dining',
      'takeaway': 'Takeaway',
      'cafe': 'Cafe',
      'bakery': 'Bakery',
      'food_truck': 'Food Truck'
    };
    return typeMap[type] || type;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Discover Halaal Restaurants</h1>
          
          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Search restaurants, cuisine, or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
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

            <Button 
              variant="outline" 
              onClick={() => {
                setSearchTerm('');
                setSelectedCity('all');
                setSelectedCuisine('all');
                setSelectedType('all');
              }}
            >
              Clear Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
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
            <div className="mb-6">
              <p className="text-gray-600">Found {restaurants.length} restaurants</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {restaurants.map((restaurant) => (
                <Link key={restaurant.id} to={`/restaurant/${restaurant.id}`}>
                  <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{restaurant.name}</CardTitle>
                        <div className="flex gap-1">
                          {restaurant.is_halaal_certified && (
                            <Badge className="bg-green-100 text-green-800">Halaal Certified</Badge>
                          )}
                          {restaurant.is_verified && (
                            <Badge className="bg-blue-100 text-blue-800">Verified</Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span>{restaurant.average_rating.toFixed(1)}</span>
                        <span>({restaurant.total_reviews} reviews)</span>
                      </div>
                    </CardHeader>
                    
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex items-center text-sm text-gray-600">
                          <MapPin className="h-4 w-4 mr-2" />
                          {restaurant.address}, {restaurant.city}
                        </div>
                        
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="outline">{restaurant.cuisine_type}</Badge>
                          <Badge variant="outline">
                            {formatRestaurantType(restaurant.restaurant_type)}
                          </Badge>
                          {restaurant.price_range && (
                            <Badge variant="outline">{restaurant.price_range}</Badge>
                          )}
                        </div>
                        
                        {restaurant.description && (
                          <p className="text-sm text-gray-600 line-clamp-2">{restaurant.description}</p>
                        )}
                        
                        <div className="flex items-center gap-4 pt-2">
                          {restaurant.phone && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Phone className="h-4 w-4 mr-1" />
                              <span>Call</span>
                            </div>
                          )}
                          {restaurant.website && (
                            <div className="flex items-center text-sm text-gray-500">
                              <Globe className="h-4 w-4 mr-1" />
                              <span>Website</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
            
            {restaurants.length === 0 && !loading && (
              <div className="text-center py-12">
                <h3 className="text-lg font-medium text-gray-900 mb-2">No restaurants found</h3>
                <p className="text-gray-600">Try adjusting your search criteria or add a new restaurant.</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Restaurants;
