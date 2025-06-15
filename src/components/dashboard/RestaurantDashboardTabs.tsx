
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Home, 
  Building, 
  UtensilsCrossed, 
  Megaphone, 
  MessageSquare, 
  BarChart3, 
  Users, 
  CreditCard, 
  Settings,
  TrendingUp,
  Eye,
  Star,
  Clock
} from 'lucide-react';
import RestaurantProfileEditor from './RestaurantProfileEditor';
import MenuManager from './MenuManager';
import PromotionsManager from './PromotionsManager';
import ReviewsManager from './ReviewsManager';
import AnalyticsManager from './AnalyticsManager';
import StaffManager from './StaffManager';
import PaymentsManager from './PaymentsManager';
import SettingsManager from './SettingsManager';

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

interface RestaurantDashboardTabsProps {
  restaurant: Restaurant;
  subscription: any;
  hasFeature: (feature: string) => boolean;
  analyticsData: any[];
}

const RestaurantDashboardTabs = ({ 
  restaurant, 
  subscription, 
  hasFeature, 
  analyticsData 
}: RestaurantDashboardTabsProps) => {
  const [activeTab, setActiveTab] = useState('home');

  // Calculate summary metrics for home tab
  const totalViews = analyticsData?.reduce((sum, day) => sum + (day.views || 0), 0) || 0;
  const avgRating = restaurant.average_rating || 0;
  const totalReviews = restaurant.total_reviews || 0;

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full grid-cols-9 bg-white rounded-lg p-1">
        <TabsTrigger value="home" className="flex items-center gap-2">
          <Home className="h-4 w-4" />
          <span className="hidden sm:inline">Home</span>
        </TabsTrigger>
        <TabsTrigger value="restaurant" className="flex items-center gap-2">
          <Building className="h-4 w-4" />
          <span className="hidden sm:inline">My Restaurant</span>
        </TabsTrigger>
        <TabsTrigger value="menu" className="flex items-center gap-2">
          <UtensilsCrossed className="h-4 w-4" />
          <span className="hidden sm:inline">Menu</span>
        </TabsTrigger>
        <TabsTrigger value="promotions" className="flex items-center gap-2">
          <Megaphone className="h-4 w-4" />
          <span className="hidden sm:inline">Promotions</span>
        </TabsTrigger>
        <TabsTrigger value="reviews" className="flex items-center gap-2">
          <MessageSquare className="h-4 w-4" />
          <span className="hidden sm:inline">Reviews</span>
        </TabsTrigger>
        <TabsTrigger value="analytics" className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          <span className="hidden sm:inline">Analytics</span>
        </TabsTrigger>
        <TabsTrigger value="staff" className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          <span className="hidden sm:inline">Staff</span>
        </TabsTrigger>
        <TabsTrigger value="payments" className="flex items-center gap-2">
          <CreditCard className="h-4 w-4" />
          <span className="hidden sm:inline">Payments</span>
        </TabsTrigger>
        <TabsTrigger value="settings" className="flex items-center gap-2">
          <Settings className="h-4 w-4" />
          <span className="hidden sm:inline">Settings</span>
        </TabsTrigger>
      </TabsList>

      {/* Home Tab - Summary Overview */}
      <TabsContent value="home" className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Eye className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Views This Month</p>
                  <p className="text-2xl font-bold">{totalViews}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Star className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Rating</p>
                  <p className="text-2xl font-bold">{avgRating.toFixed(1)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <UtensilsCrossed className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Most Viewed Dish</p>
                  <p className="text-lg font-semibold">Chicken Curry</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                  <p className="text-2xl font-bold">{totalReviews}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={() => setActiveTab('restaurant')}
                className="w-full justify-start"
                variant="outline"
              >
                Edit Restaurant Profile
              </Button>
              <Button 
                onClick={() => setActiveTab('payments')}
                className="w-full justify-start"
                variant="outline"
              >
                Upgrade Plan
              </Button>
              <Button 
                className="w-full justify-start"
                variant="outline"
              >
                View Your Public Page
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Subscription Status</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Current Plan:</span>
                  <Badge variant="secondary" className="capitalize">
                    {restaurant.subscription_tier}
                  </Badge>
                </div>
                <div className="text-sm text-gray-600">
                  {restaurant.subscription_tier === 'basic' && 
                    'Includes menu management for up to 10 items per category'
                  }
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </TabsContent>

      {/* Restaurant Profile Tab */}
      <TabsContent value="restaurant">
        <RestaurantProfileEditor restaurant={restaurant} />
      </TabsContent>

      {/* Menu Manager Tab */}
      <TabsContent value="menu">
        <MenuManager 
          restaurant={restaurant} 
          subscriptionTier={restaurant.subscription_tier}
        />
      </TabsContent>

      {/* Promotions Tab */}
      <TabsContent value="promotions">
        <PromotionsManager restaurant={restaurant} />
      </TabsContent>

      {/* Reviews Tab */}
      <TabsContent value="reviews">
        <ReviewsManager restaurant={restaurant} />
      </TabsContent>

      {/* Analytics Tab */}
      <TabsContent value="analytics">
        <AnalyticsManager 
          restaurant={restaurant} 
          analyticsData={analyticsData}
          hasFeature={hasFeature}
        />
      </TabsContent>

      {/* Staff & Tipping Tab */}
      <TabsContent value="staff">
        <StaffManager restaurant={restaurant} />
      </TabsContent>

      {/* Payments & Subscriptions Tab */}
      <TabsContent value="payments">
        <PaymentsManager 
          restaurant={restaurant} 
          subscription={subscription}
        />
      </TabsContent>

      {/* Settings Tab */}
      <TabsContent value="settings">
        <SettingsManager restaurant={restaurant} />
      </TabsContent>
    </Tabs>
  );
};

export default RestaurantDashboardTabs;
