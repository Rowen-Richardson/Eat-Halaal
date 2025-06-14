
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Eye, Star, Users, TrendingUp, DollarSign, Clock, Edit, ChefHat, MessageSquare, BarChart3, Activity } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import PostManager from '@/components/PostManager';
import AnalyticsChart from '@/components/AnalyticsChart';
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
}

const RestaurantDashboard = () => {
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyticsRange, setAnalyticsRange] = useState('30');
  
  const { data: analyticsData, loading: analyticsLoading } = useAnalytics(
    restaurant?.id || '', 
    parseInt(analyticsRange)
  );

  useEffect(() => {
    if (user) {
      fetchRestaurantData();
    }
  }, [user]);

  const fetchRestaurantData = async () => {
    try {
      const { data: restaurantData } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id)
        .single();

      if (restaurantData) {
        setRestaurant(restaurantData);
      }
    } catch (error) {
      console.error('Error fetching restaurant data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTotalViews = () => {
    return analyticsData.reduce((sum, day) => sum + day.views, 0);
  };

  const getTotalEngagement = () => {
    return analyticsData.reduce((sum, day) => 
      sum + day.profile_visits + day.menu_views + day.contact_clicks + 
      day.website_clicks + day.phone_clicks + day.direction_clicks, 0
    );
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Restaurant Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <ChefHat className="h-8 w-8 text-green-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {restaurant?.name || 'Your Restaurant'}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <Badge className="bg-green-100 text-green-800">
                  {restaurant?.cuisine_type || 'Cuisine Type'}
                </Badge>
                {restaurant?.is_verified && (
                  <Badge className="bg-blue-100 text-blue-800">Verified</Badge>
                )}
                {restaurant?.is_halaal_certified && (
                  <Badge className="bg-yellow-100 text-yellow-800">Halaal Certified</Badge>
                )}
              </div>
              <p className="text-gray-600 mt-1">
                {restaurant?.address}, {restaurant?.city}, {restaurant?.province}
              </p>
            </div>
            <Link to="/restaurant/edit">
              <Button variant="outline">Edit Restaurant</Button>
            </Link>
          </div>
          <p className="text-gray-700 mt-4">{restaurant?.description}</p>
        </div>

        {/* Enhanced Stats Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {analyticsLoading ? '...' : getTotalViews().toLocaleString()}
                  </p>
                </div>
                <Eye className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Average Rating</p>
                  <p className="text-2xl font-bold text-gray-900">{restaurant?.average_rating || 0}</p>
                </div>
                <Star className="h-8 w-8 text-yellow-400" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                  <p className="text-2xl font-bold text-gray-900">{restaurant?.total_reviews || 0}</p>
                </div>
                <MessageSquare className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Engagement</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {analyticsLoading ? '...' : getTotalEngagement().toLocaleString()}
                  </p>
                </div>
                <Activity className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dashboard Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="posts">Posts</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Restaurant Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Welcome to your restaurant dashboard! Here you can manage your restaurant's profile, menu, reviews, and social media presence.</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
              <Select value={analyticsRange} onValueChange={setAnalyticsRange}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AnalyticsChart
                data={analyticsData}
                type="line"
                title="Daily Views"
                dataKey="views"
                color="#22c55e"
              />
              <AnalyticsChart
                data={analyticsData}
                type="bar"
                title="Profile Visits"
                dataKey="profile_visits"
                color="#3b82f6"
              />
              <AnalyticsChart
                data={analyticsData}
                type="line"
                title="Menu Views"
                dataKey="menu_views"
                color="#f59e0b"
              />
              <AnalyticsChart
                data={analyticsData}
                type="bar"
                title="Contact Clicks"
                dataKey="contact_clicks"
                color="#ef4444"
              />
            </div>
          </TabsContent>

          <TabsContent value="menu">
            <Card>
              <CardHeader>
                <CardTitle>Menu Management</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Manage your restaurant's menu items here. Add, edit, or remove items to keep your menu up-to-date.</p>
                <Link to="/menu/edit">
                  <Button>Edit Menu</Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews">
            <Card>
              <CardHeader>
                <CardTitle>Customer Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <p>View and respond to customer reviews. Engage with your customers and address any concerns they may have.</p>
                <Link to="/reviews/manage">
                  <Button>Manage Reviews</Button>
                </Link>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="posts">
            <Card>
              <CardHeader>
                <CardTitle>Social Media Posts</CardTitle>
                <p className="text-gray-600">Manage your restaurant's social media presence and engage with customers.</p>
              </CardHeader>
              <CardContent>
                <PostManager />
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscription">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Details</CardTitle>
              </CardHeader>
              <CardContent>
                <p>Manage your restaurant's subscription plan. Upgrade or downgrade your plan to access additional features and benefits.</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
