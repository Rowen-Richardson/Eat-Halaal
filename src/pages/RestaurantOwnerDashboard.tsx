
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import RestaurantOverview from '@/components/dashboard/RestaurantOverview';
import MenuManagementDashboard from '@/pages/MenuManagementDashboard';
import RestaurantClaimForm from '@/components/RestaurantClaimForm';
import { useLocation } from 'react-router-dom';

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
  const [hasAccess, setHasAccess] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (user) {
      checkAccessAndFetchRestaurants();
    }
  }, [user]);

  const checkAccessAndFetchRestaurants = async () => {
    setLoading(true);
    try {
      // Check for approved restaurant claims
      const { data: approvedClaims, error: claimsError } = await supabase
        .from('restaurant_claims')
        .select('restaurants(*)')
        .eq('user_id', user?.id)
        .eq('status', 'approved');

      if (claimsError) throw claimsError;

      // Check for owned restaurants
      const { data: ownedRestaurants, error: ownedError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id);

      if (ownedError) throw ownedError;

      const allRestaurants = [
        ...(ownedRestaurants || []),
        ...(approvedClaims?.map(claim => claim.restaurants).filter(Boolean) || [])
      ];

      // Remove duplicates based on ID
      const uniqueRestaurants = allRestaurants.filter((restaurant, index, self) => 
        index === self.findIndex(r => r.id === restaurant.id)
      );

      if (uniqueRestaurants.length > 0) {
        setHasAccess(true);
        setRestaurants(uniqueRestaurants as Restaurant[]);
      } else {
        setHasAccess(false);
      }
    } catch (error) {
      console.error('Error checking access:', error);
      setHasAccess(false);
    } finally {
      setLoading(false);
    }
  };

  // Show loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  // Show claim form if no access
  if (!hasAccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <RestaurantClaimForm />
        </div>
      </div>
    );
  }

  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === '/restaurant-dashboard' || path === '/restaurant-dashboard/') {
      return 'overview';
    } else if (path.includes('/restaurant')) {
      return 'restaurant';
    } else if (path.includes('/menu')) {
      return 'menu';
    } else if (path.includes('/orders')) {
      return 'orders';
    } else if (path.includes('/promotions')) {
      return 'promotions';
    } else if (path.includes('/reviews')) {
      return 'reviews';
    } else if (path.includes('/staff')) {
      return 'staff';
    } else if (path.includes('/analytics')) {
      return 'analytics';
    } else if (path.includes('/payments')) {
      return 'payments';
    } else if (path.includes('/settings')) {
      return 'settings';
    }
    return 'overview';
  };

  const renderCurrentPage = () => {
    const currentPage = getCurrentPage();
    
    switch (currentPage) {
      case 'overview':
        return <RestaurantOverview />;
      case 'menu':
        return <MenuManagementDashboard />;
      case 'restaurant':
        return <RestaurantManagementPage restaurants={restaurants} />;
      case 'orders':
        return <OrdersPage />;
      case 'promotions':
        return <PromotionsPage />;
      case 'reviews':
        return <ReviewsPage restaurants={restaurants} />;
      case 'staff':
        return <StaffPage restaurants={restaurants} />;
      case 'analytics':
        return <AnalyticsPage restaurants={restaurants} />;
      case 'payments':
        return <PaymentsPage />;
      case 'settings':
        return <SettingsPage restaurants={restaurants} />;
      default:
        return <RestaurantOverview />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <DashboardSidebar 
          userType="restaurant" 
          collapsed={sidebarCollapsed}
        />
        
        <main className="flex-1 p-6">
          {renderCurrentPage()}
        </main>
      </div>
    </div>
  );
};

// Placeholder components for different pages
const RestaurantManagementPage = ({ restaurants }: { restaurants: Restaurant[] }) => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">My Restaurant</h1>
    <div className="text-gray-600">Restaurant management functionality - Coming Soon</div>
  </div>
);

const OrdersPage = () => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">Orders</h1>
    <div className="text-gray-600">Orders management - Coming Soon (Pro Feature)</div>
  </div>
);

const PromotionsPage = () => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">Promotions</h1>
    <div className="text-gray-600">Promotions management - Coming Soon</div>
  </div>
);

const ReviewsPage = ({ restaurants }: { restaurants: Restaurant[] }) => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">Reviews</h1>
    <div className="text-gray-600">Reviews management - Coming Soon</div>
  </div>
);

const StaffPage = ({ restaurants }: { restaurants: Restaurant[] }) => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">Staff & Tipping</h1>
    <div className="text-gray-600">Staff management and tipping - Coming Soon</div>
  </div>
);

const AnalyticsPage = ({ restaurants }: { restaurants: Restaurant[] }) => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">Analytics</h1>
    <div className="text-gray-600">Analytics dashboard - Coming Soon</div>
  </div>
);

const PaymentsPage = () => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">Payments</h1>
    <div className="text-gray-600">Payments and subscriptions - Coming Soon</div>
  </div>
);

const SettingsPage = ({ restaurants }: { restaurants: Restaurant[] }) => (
  <div className="space-y-6">
    <h1 className="text-2xl font-bold">Settings</h1>
    <div className="text-gray-600">Restaurant settings - Coming Soon</div>
  </div>
);

export default RestaurantOwnerDashboard;
