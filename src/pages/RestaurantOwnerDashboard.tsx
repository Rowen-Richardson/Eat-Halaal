
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import RestaurantOverview from '@/components/dashboard/RestaurantOverview';
import MenuManagementDashboard from '@/pages/MenuManagementDashboard';
import RestaurantClaimForm from '@/components/RestaurantClaimForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle, AlertCircle } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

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

interface RestaurantClaim {
  id: string;
  restaurant_id: string;
  user_id: string;
  status: string;
  created_at: string;
  restaurants?: Restaurant;
}

const RestaurantOwnerDashboard = () => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [pendingClaims, setPendingClaims] = useState<RestaurantClaim[]>([]);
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
      // Check for all restaurant claims (pending, approved, rejected)
      const { data: allClaims, error: claimsError } = await supabase
        .from('restaurant_claims')
        .select(`
          *,
          restaurants (*)
        `)
        .eq('user_id', user?.id);

      if (claimsError) throw claimsError;

      // Separate pending and approved claims
      const pending = allClaims?.filter(claim => claim.status === 'pending') || [];
      const approved = allClaims?.filter(claim => claim.status === 'approved') || [];
      
      setPendingClaims(pending);

      // Check for owned restaurants
      const { data: ownedRestaurants, error: ownedError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id);

      if (ownedError) throw ownedError;

      const allRestaurants = [
        ...(ownedRestaurants || []),
        ...(approved?.map(claim => claim.restaurants).filter(Boolean) || [])
      ];

      // Remove duplicates based on ID
      const uniqueRestaurants = allRestaurants.filter((restaurant, index, self) => 
        index === self.findIndex(r => r.id === restaurant.id)
      );

      if (uniqueRestaurants.length > 0 || pending.length > 0) {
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

  // Show pending claims status if user has pending claims but no approved restaurants
  if (pendingClaims.length > 0 && restaurants.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-2xl mx-auto space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 text-center mb-8">Restaurant Dashboard</h1>
            
            {pendingClaims.map((claim) => (
              <Card key={claim.id} className="border-yellow-200 bg-yellow-50">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Clock className="h-6 w-6 text-yellow-600" />
                    Claim Under Review
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {claim.restaurants && (
                      <div>
                        <h3 className="font-semibold text-lg">{claim.restaurants.name}</h3>
                        <p className="text-gray-600">{claim.restaurants.address}, {claim.restaurants.city}</p>
                      </div>
                    )}
                    <p className="text-yellow-800">
                      Your restaurant claim is currently being reviewed by our team. 
                      We'll notify you once a decision has been made.
                    </p>
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">What happens next?</h4>
                      <ul className="text-sm text-blue-700 space-y-1">
                        <li>• Our team will review your submission within 2-3 business days</li>
                        <li>• You'll receive an email confirmation once verified</li>
                        <li>• Access to restaurant dashboard and management tools</li>
                      </ul>
                    </div>
                    <p className="text-sm text-gray-500">
                      Submitted on {new Date(claim.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardContent className="p-6 text-center">
                <h3 className="text-lg font-semibold mb-4">Need to claim another restaurant?</h3>
                <div className="space-y-3">
                  <Button 
                    onClick={() => navigate('/add-restaurant')}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    Add New Restaurant
                  </Button>
                  <Button 
                    onClick={() => navigate('/claim-restaurant-search')}
                    variant="outline"
                    className="w-full"
                  >
                    Search & Claim Existing Restaurant
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  // Show claim form if no access and no pending claims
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
        return <RestaurantOverview pendingClaims={pendingClaims} />;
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
        return <RestaurantOverview pendingClaims={pendingClaims} />;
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
