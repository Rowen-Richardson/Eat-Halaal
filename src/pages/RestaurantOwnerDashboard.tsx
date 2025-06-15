
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import RestaurantOverview from '@/components/dashboard/RestaurantOverview';
import { useSubscription } from '@/hooks/useSubscription';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';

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
  subscription_tier: string;
}

interface RestaurantClaim {
  id: string;
  restaurant_id: string;
  status: string;
  created_at: string;
  restaurants?: {
    id: string;
    name: string;
    address: string;
    city: string;
  };
}

const RestaurantOwnerDashboard = () => {
  const { user } = useAuth();
  const [ownedRestaurants, setOwnedRestaurants] = useState<Restaurant[]>([]);
  const [pendingClaims, setPendingClaims] = useState<RestaurantClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { subscription } = useSubscription();

  useEffect(() => {
    if (user) {
      fetchRestaurantsAndClaims();
    }
  }, [user]);

  const fetchRestaurantsAndClaims = async () => {
    try {
      // Fetch owned restaurants (approved claims)
      const { data: restaurants, error: restaurantsError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id)
        .eq('claim_status', 'verified');

      if (restaurantsError) {
        console.error('Error fetching restaurants:', restaurantsError);
      } else {
        setOwnedRestaurants(restaurants || []);
      }

      // Fetch pending claims
      const { data: claims, error: claimsError } = await supabase
        .from('restaurant_claims')
        .select(`
          *,
          restaurants:restaurant_id (
            id,
            name,
            address,
            city
          )
        `)
        .eq('user_id', user?.id)
        .eq('status', 'pending');

      if (claimsError) {
        console.error('Error fetching claims:', claimsError);
      } else {
        setPendingClaims(claims || []);
      }
    } catch (error) {
      console.error('Error in fetchRestaurantsAndClaims:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your restaurant dashboard</h2>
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <DashboardSidebar 
          userType="restaurant" 
          collapsed={sidebarCollapsed}
        />
        
        <div className="flex-1 overflow-hidden">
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

          <div className="p-6">
            <RestaurantOverview 
              pendingClaims={pendingClaims}
              ownedRestaurants={ownedRestaurants}
              subscription={subscription}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantOwnerDashboard;
