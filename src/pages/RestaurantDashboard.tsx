import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Header from '@/components/Header';
import OverviewTab from '@/components/dashboard/OverviewTab';
import MenuTab from '@/components/dashboard/MenuTab';
import ReviewsTab from '@/components/dashboard/ReviewsTab';
import AnalyticsTab from '@/components/dashboard/AnalyticsTab';
import StaffTab from '@/components/dashboard/StaffTab';
import ReviewPhotoManager from '@/components/ReviewPhotoManager';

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
  claim_status?: string;
  owner_id?: string;
}

const RestaurantDashboard = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (id) {
      fetchRestaurantDetails();
    }
  }, [id, user]);

  const fetchRestaurantDetails = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .eq('owner_id', user?.id)
        .single();

      if (error) {
        console.error('Error fetching restaurant:', error);
      }

      setRestaurant(data as Restaurant);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        ) : !restaurant ? (
          <div className="text-center py-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant not found</h2>
            <p className="text-gray-600">You don't have access to this restaurant or it doesn't exist.</p>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{restaurant.name} Dashboard</h1>
                <p className="text-gray-600">Manage your restaurant information and reviews</p>
              </div>
              <Button onClick={() => console.log('Edit Restaurant')}>Edit Restaurant</Button>
            </div>

            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="menu">Menu</TabsTrigger>
                <TabsTrigger value="reviews">Reviews</TabsTrigger>
                <TabsTrigger value="media">Media</TabsTrigger>
                <TabsTrigger value="analytics">Analytics</TabsTrigger>
                <TabsTrigger value="staff">Staff</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <OverviewTab restaurant={restaurant} />
              </TabsContent>

              <TabsContent value="menu" className="space-y-6">
                <MenuTab restaurantId={restaurant.id} />
              </TabsContent>

              <TabsContent value="reviews" className="space-y-6">
                <ReviewsTab restaurantId={restaurant.id} />
              </TabsContent>

              <TabsContent value="media" className="space-y-6">
                <ReviewPhotoManager restaurantId={restaurant.id} />
              </TabsContent>

              <TabsContent value="analytics" className="space-y-6">
                <AnalyticsTab restaurantId={restaurant.id} />
              </TabsContent>

              <TabsContent value="staff" className="space-y-6">
                <StaffTab restaurantId={restaurant.id} />
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantDashboard;
