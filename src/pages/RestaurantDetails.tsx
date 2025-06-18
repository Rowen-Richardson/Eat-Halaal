
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, MapPin, Phone, Globe, Clock, Heart, Share2, Utensils, ChefHat } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import ReviewsTab from '@/components/dashboard/ReviewsTab';
import MenuTab from '@/components/dashboard/MenuTab';
import RestaurantClaimBanner from '@/components/RestaurantClaimBanner';
import { toast } from 'sonner';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  email: string;
  website: string;
  restaurant_type: string;
  cuisine_type: string;
  price_range: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  opening_hours: any;
  claim_status: string;
  owner_id: string;
}

const RestaurantDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);

  useEffect(() => {
    if (id) {
      fetchRestaurantDetails();
      trackRestaurantView();
      if (user) {
        checkIfFavorited();
      }
    }
  }, [id, user]);

  const fetchRestaurantDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setRestaurant(data);
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Failed to load restaurant details');
    } finally {
      setLoading(false);
    }
  };

  const trackRestaurantView = async () => {
    try {
      await supabase.rpc('track_restaurant_view', { 
        restaurant_uuid: id 
      });
    } catch (error) {
      console.error('Error tracking view:', error);
    }
  };

  const checkIfFavorited = async () => {
    try {
      const { data } = await supabase
        .from('user_favorites')
        .select('id')
        .eq('user_id', user?.id)
        .eq('restaurant_id', id)
        .single();
      
      setIsFavorited(!!data);
    } catch (error) {
      // Not favorited
    }
  };

  const toggleFavorite = async () => {
    if (!user) {
      toast.error('Please sign in to favorite restaurants');
      return;
    }

    try {
      if (isFavorited) {
        await supabase
          .from('user_favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('restaurant_id', id);
        
        setIsFavorited(false);
        toast.success('Removed from favorites');
      } else {
        await supabase
          .from('user_favorites')
          .insert({ user_id: user.id, restaurant_id: id });
        
        setIsFavorited(true);
        toast.success('Added to favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Failed to update favorites');
    }
  };

  const formatOpeningHours = (hours: any) => {
    if (!hours) return 'Hours not available';
    
    const daysOrder = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayNames = {
      monday: 'Monday',
      tuesday: 'Tuesday', 
      wednesday: 'Wednesday',
      thursday: 'Thursday',
      friday: 'Friday',
      saturday: 'Saturday',
      sunday: 'Sunday'
    };

    return daysOrder.map(day => {
      const dayHours = hours[day];
      if (!dayHours || dayHours.closed) {
        return `${dayNames[day as keyof typeof dayNames]}: Closed`;
      }
      return `${dayNames[day as keyof typeof dayNames]}: ${dayHours.open} - ${dayHours.close}`;
    }).join('\n');
  };

  const getCurrentDayStatus = (hours: any) => {
    if (!hours) return 'Status unknown';
    
    const now = new Date();
    const currentDay = now.toLocaleLowerCase().substring(0, 3); // Get first 3 letters
    const dayMapping: { [key: string]: string } = {
      'sun': 'sunday',
      'mon': 'monday', 
      'tue': 'tuesday',
      'wed': 'wednesday',
      'thu': 'thursday',
      'fri': 'friday',
      'sat': 'saturday'
    };
    
    const fullDayName = dayMapping[currentDay];
    const todayHours = hours[fullDayName];
    
    if (!todayHours || todayHours.closed) {
      return 'Closed today';
    }
    
    const currentTime = now.getHours() * 100 + now.getMinutes();
    const openTime = parseInt(todayHours.open.replace(':', ''));
    const closeTime = parseInt(todayHours.close.replace(':', ''));
    
    if (currentTime >= openTime && currentTime <= closeTime) {
      return `Open until ${todayHours.close}`;
    } else if (currentTime < openTime) {
      return `Opens at ${todayHours.open}`;
    } else {
      return 'Closed';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex justify-center items-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant not found</h2>
            <p className="text-gray-600">The restaurant you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {restaurant.claim_status === 'unclaimed' && (
          <RestaurantClaimBanner restaurantId={restaurant.id} />
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Restaurant Header */}
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900">{restaurant.name}</h1>
                    <p className="text-gray-600">{restaurant.cuisine_type}</p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={toggleFavorite}
                      className={isFavorited ? 'text-red-600 hover:text-red-700' : ''}
                    >
                      <Heart className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
                    </Button>
                    <Button variant="outline" size="icon">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center">
                    <Star className="h-5 w-5 text-yellow-400 fill-current" />
                    <span className="ml-1 font-medium">{restaurant.average_rating.toFixed(1)}</span>
                    <span className="text-gray-500 ml-1">({restaurant.total_reviews} reviews)</span>
                  </div>
                  
                  <div className="flex gap-2">
                    {restaurant.is_verified && (
                      <Badge className="bg-blue-100 text-blue-800">Verified</Badge>
                    )}
                    {restaurant.is_halaal_certified && (
                      <Badge className="bg-green-100 text-green-800">Halaal Certified</Badge>
                    )}
                  </div>
                </div>

                <p className="text-gray-700 mb-4">{restaurant.description}</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center text-gray-600">
                    <MapPin className="h-4 w-4 mr-2" />
                    <span>{restaurant.address}, {restaurant.city}</span>
                  </div>
                  
                  <div className="flex items-center text-gray-600">
                    <Phone className="h-4 w-4 mr-2" />
                    <span>{restaurant.phone}</span>
                  </div>
                  
                  {restaurant.website && (
                    <div className="flex items-center text-gray-600">
                      <Globe className="h-4 w-4 mr-2" />
                      <a href={restaurant.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                        Visit Website
                      </a>
                    </div>
                  )}
                  
                  <div className="flex items-center text-gray-600">
                    <Utensils className="h-4 w-4 mr-2" />
                    <span className="capitalize">{restaurant.restaurant_type}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs for Menu and Reviews */}
            <Tabs defaultValue="menu" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="menu">Menu</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
              </TabsList>
              
              <TabsContent value="menu">
                <MenuTab restaurantId={restaurant.id} />
              </TabsContent>
              
              <TabsContent value="reviews">
                <ReviewsTab restaurantId={restaurant.id} />
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Operating Hours */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Hours
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="font-medium text-green-600">
                    {getCurrentDayStatus(restaurant.opening_hours)}
                  </div>
                  <Separator />
                  <div className="text-sm text-gray-600 whitespace-pre-line">
                    {formatOpeningHours(restaurant.opening_hours)}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Info */}
            <Card>
              <CardHeader>
                <CardTitle>Restaurant Info</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Price Range</span>
                  <span className="font-medium capitalize">{restaurant.price_range}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Cuisine</span>
                  <span className="font-medium">{restaurant.cuisine_type}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Type</span>
                  <span className="font-medium capitalize">{restaurant.restaurant_type}</span>
                </div>

                {restaurant.owner_id === user?.id && (
                  <div className="pt-3 border-t">
                    <Link to={`/restaurant-dashboard/${restaurant.id}`}>
                      <Button className="w-full" variant="outline">
                        <ChefHat className="h-4 w-4 mr-2" />
                        Manage Restaurant
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
