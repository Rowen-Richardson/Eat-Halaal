import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import RestaurantOverview from '@/components/dashboard/RestaurantOverview';
import MenuVisibilitySettings from '@/components/MenuVisibilitySettings';
import StaffManagement from '@/components/StaffManagement';
import { Card, CardContent } from '@/components/ui/card';
import { Shield, Clock, AlertCircle, Menu, Store } from 'lucide-react';
import { useSubscription } from '@/hooks/useSubscription';
import { useAnalytics } from '@/hooks/useAnalytics';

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
  claim_status?: string;
}

const RestaurantDashboard = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [userClaim, setUserClaim] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [hasAccess, setHasAccess] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [receipts, setReceipts] = useState<any[]>([]);
  
  // Use subscription and analytics hooks
  const { hasFeature } = useSubscription();
  const { data: analyticsData } = useAnalytics(restaurant?.id || '', 30);
  
  useEffect(() => {
    if (user?.id) {
      fetchRestaurantData();
      fetchUserRoles();
    }
  }, [user]);

  useEffect(() => {
    if (restaurant?.id) {
      fetchReceipts();
      checkDashboardAccess();
    }
  }, [restaurant, user]);

  const fetchUserRoles = async () => {
    if (!user?.id) return;

    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id);

      const roles = data?.map(r => r.role) || [];
      setUserRoles(roles);
    } catch (error) {
      console.error('Error fetching user roles:', error);
    }
  };

  const fetchRestaurantData = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      // First check if user has any restaurant claims
      const { data: claimData } = await supabase
        .from('restaurant_claims')
        .select('*, restaurants(*)')
        .eq('user_id', user.id)
        .eq('status', 'approved')
        .maybeSingle();

      if (claimData) {
        setRestaurant(claimData.restaurants);
        setUserClaim(claimData);
        return;
      }

      // Otherwise check if they own a restaurant directly
      const { data: restaurantData, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (error) {
        console.error('Error fetching restaurant data:', error);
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

  const checkDashboardAccess = async () => {
    if (!user?.id || !restaurant?.id) return;

    try {
      const { data, error } = await supabase
        .rpc('can_access_restaurant_dashboard', {
          _user_id: user.id,
          _restaurant_id: restaurant.id
        });

      if (error) {
        console.error('Error checking dashboard access:', error);
        return;
      }

      setHasAccess(data);
    } catch (error) {
      console.error('Error checking dashboard access:', error);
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

  const hasFeatureBoolean = (feature: string): boolean => {
    return Boolean(hasFeature(feature as any));
  };

  const isAdmin = userRoles.includes('admin');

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
            <p className="text-gray-600 mb-6">You need to have a restaurant registered and verified to access the dashboard.</p>
            <div className="space-y-4">
              <Link to="/add-restaurant">
                <Button className="w-full">Add Your Restaurant</Button>
              </Link>
              <Link to="/claim-restaurant-search">
                <Button variant="outline" className="w-full">
                  <Store className="h-4 w-4 mr-2" />
                  Claim Existing Restaurant
                </Button>
              </Link>
              <p className="text-sm text-gray-500">
                After adding or claiming, you'll need to verify ownership to access the dashboard.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Check if user has verified access to this restaurant
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card className="border-orange-200 bg-orange-50">
            <CardContent className="p-8 text-center">
              <Shield className="h-16 w-16 text-orange-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Verification Required</h2>
              <p className="text-gray-600 mb-6">
                To access the restaurant dashboard for <strong>{restaurant.name}</strong>, 
                you need to verify your ownership by going through our claim process.
              </p>
              
              {restaurant.claim_status === 'pending' ? (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-center gap-2 text-yellow-800">
                    <Clock className="h-5 w-5" />
                    <span className="font-medium">Claim Under Review</span>
                  </div>
                  <p className="text-sm text-yellow-700 mt-1">
                    Your ownership claim is currently being reviewed by our team. We'll notify you once approved.
                  </p>
                </div>
              ) : restaurant.claim_status === 'rejected' ? (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                  <div className="flex items-center justify-center gap-2 text-red-800">
                    <AlertCircle className="h-5 w-5" />
                    <span className="font-medium">Claim Rejected</span>
                  </div>
                  <p className="text-sm text-red-700 mt-1">
                    Your previous claim was rejected. You can resubmit with updated information.
                  </p>
                </div>
              ) : null}

              <div className="space-y-3">
                <Link to={`/claim-restaurant/${restaurant.id}`}>
                  <Button className="bg-green-600 hover:bg-green-700 w-full">
                    {restaurant.claim_status === 'rejected' ? 'Resubmit Claim' : 'Claim Restaurant'}
                  </Button>
                </Link>
                <Link to="/claim-restaurant-search">
                  <Button variant="outline" className="w-full">
                    <Store className="h-4 w-4 mr-2" />
                    Search for Different Restaurant
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        {/* Sidebar */}
        <DashboardSidebar 
          userType="restaurant" 
          collapsed={sidebarCollapsed}
        />
        
        {/* Main Content */}
        <div className="flex-1 overflow-hidden">
          {/* Mobile Header */}
          <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">Restaurant Dashboard</h1>
            <div></div>
          </div>

          <div className="p-6 space-y-8">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                {restaurant.name} Dashboard 🏪
              </h1>
              <p className="text-gray-600">
                Manage your restaurant, track performance, and engage with customers.
              </p>
            </div>

            {/* Overview Section */}
            <RestaurantOverview />

            {/* Additional Dashboard Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <StaffManagement restaurantId={restaurant.id} />
              <MenuVisibilitySettings restaurantId={restaurant.id} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
