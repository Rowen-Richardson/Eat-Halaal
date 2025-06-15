
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import RestaurantOverview from '@/components/dashboard/RestaurantOverview';
import { Outlet, useLocation } from 'react-router-dom';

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

const RestaurantOwnerDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (user) {
      fetchOwnedRestaurants();
    }
  }, [user]);

  const fetchOwnedRestaurants = async () => {
    setLoading(true);
    try {
      // Fetch restaurants owned by the user or claimed by them
      const { data: ownedRestaurants, error: ownedError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id);

      const { data: claimedRestaurants, error: claimedError } = await supabase
        .from('restaurant_claims')
        .select('restaurants(*)')
        .eq('user_id', user?.id)
        .eq('status', 'approved');

      if (ownedError) throw ownedError;
      if (claimedError) throw claimedError;

      const allRestaurants = [
        ...(ownedRestaurants || []),
        ...(claimedRestaurants?.map(claim => claim.restaurants).filter(Boolean) || [])
      ];

      // Remove duplicates based on ID
      const uniqueRestaurants = allRestaurants.filter((restaurant, index, self) => 
        index === self.findIndex(r => r.id === restaurant.id)
      );

      setRestaurants(uniqueRestaurants as Restaurant[]);
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const isOverviewRoute = location.pathname === '/restaurant-dashboard' || location.pathname === '/restaurant-dashboard/';

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <DashboardSidebar 
          userType="restaurant" 
          collapsed={sidebarCollapsed}
        />
        
        <main className="flex-1 p-6">
          {loading ? (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
            </div>
          ) : restaurants.length === 0 ? (
            <div className="text-center py-12">
              <h2 className="text-2xl font-bold text-gray-900 mb-2">No Restaurants Found</h2>
              <p className="text-gray-600 mb-4">You don't have any claimed or owned restaurants yet.</p>
              <a href="/add-restaurant" className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
                Add Your First Restaurant
              </a>
            </div>
          ) : (
            <>
              {isOverviewRoute ? (
                <RestaurantOverview />
              ) : (
                <Outlet />
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default RestaurantOwnerDashboard;
