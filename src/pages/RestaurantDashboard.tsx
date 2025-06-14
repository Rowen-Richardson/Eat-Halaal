
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import { useAnalytics } from '@/hooks/useAnalytics';
import { useSubscription } from '@/hooks/useSubscription';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import StatsSection from '@/components/dashboard/StatsSection';
import KeyFeaturesSection from '@/components/dashboard/KeyFeaturesSection';
import TabsSection from '@/components/dashboard/TabsSection';
import MenuVisibilitySettings from '@/components/MenuVisibilitySettings';
import StaffManagement from '@/components/StaffManagement';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  cuisine_type: string;
  average_rating: number;
  total_reviews: number;
  is_verified: boolean;
  is_halaal_certified: boolean;
  is_active: boolean;
  opening_hours: any;
  description: string;
  subscription_tier: string;
  subscription_end: string;
  verification_status?: string;
  halaal_certificate_image_url?: string;
}

const RestaurantDashboard = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyticsRange, setAnalyticsRange] = useState('30');
  const [receipts, setReceipts] = useState([]);
  
  const { subscription, hasFeature } = useSubscription();
  const { data: analyticsData, loading: analyticsLoading } = useAnalytics(
    restaurant?.id || '', 
    parseInt(analyticsRange)
  );

  useEffect(() => {
    if (user?.id) {
      fetchRestaurantData();
    }
  }, [user]);

  useEffect(() => {
    if (restaurant?.id) {
      fetchReceipts();
    }
  }, [restaurant]);

  const fetchRestaurantData = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data: restaurantData, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching restaurant data:', error);
        setLoading(false);
        return;
      }

      if (restaurantData) {
        setRestaurant(restaurantData);
      }
    } catch (error) {
      console.error('Error fetching restaurant data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchReceipts = async () => {
    if (!restaurant?.id) return;

    try {
      const { data, error } = await supabase
        .from('payment_receipts')
        .select('*')
        .eq('restaurant_id', restaurant.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching receipts:', error);
        return;
      }

      setReceipts(data || []);
    } catch (error) {
      console.error('Error fetching receipts:', error);
    }
  };

  const getTotalViews = () => {
    if (!analyticsData || analyticsData.length === 0) return 0;
    return analyticsData.reduce((sum, day) => sum + day.views, 0);
  };

  const getTotalEngagement = () => {
    if (!analyticsData || analyticsData.length === 0) return 0;
    return analyticsData.reduce((sum, day) => 
      sum + day.profile_visits + day.menu_views + day.contact_clicks + 
      day.website_clicks + day.phone_clicks + day.direction_clicks, 0
    );
  };

  // Create a properly typed hasFeature function for TabsSection
  const hasFeatureBoolean = (feature: string): boolean => {
    return Boolean(hasFeature(feature as any));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your restaurant dashboard</h2>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No restaurant found</h2>
            <p className="text-gray-600 mb-4">You need to have a restaurant registered to access the dashboard.</p>
            <Link to="/add-restaurant">
              <Button>Add Your Restaurant</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="space-y-8">
          {/* Restaurant Header */}
          <DashboardHeader restaurant={restaurant} subscription={subscription} />

          {/* Stats Section */}
          <StatsSection
            analyticsLoading={analyticsLoading}
            getTotalViews={getTotalViews}
            getTotalEngagement={getTotalEngagement}
            restaurant={restaurant}
          />

          {/* Dashboard Tabs */}
          <TabsSection
            hasFeature={hasFeatureBoolean}
            analyticsRange={analyticsRange}
            setAnalyticsRange={setAnalyticsRange}
            analyticsData={analyticsData || []}
            receipts={receipts}
          />

          {/* Staff Management Section */}
          <StaffManagement restaurantId={restaurant.id} />

          {/* Menu Visibility Settings */}
          <MenuVisibilitySettings restaurantId={restaurant.id} />

          {/* Key Features Section */}
          <KeyFeaturesSection
            restaurantId={restaurant.id}
            verificationStatus={restaurant.verification_status}
            certificateUrl={restaurant.halaal_certificate_image_url}
            onStatusUpdate={fetchRestaurantData}
          />
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
