
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { 
  Eye, 
  Star, 
  MessageSquare, 
  TrendingUp, 
  Users, 
  Calendar,
  Plus,
  Settings,
  Menu as MenuIcon,
  Receipt,
  BarChart3
} from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';

interface Restaurant {
  id: string;
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  cuisine_type: string;
  restaurant_type: string;
  is_verified: boolean;
  is_halaal_certified: boolean;
  average_rating: number;
  total_reviews: number;
  is_active: boolean;
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  is_available: boolean;
  view_count: number;
}

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  created_at: string;
  user: {
    full_name: string;
  };
}

const RestaurantDashboard = () => {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchOwnerRestaurants();
    }
  }, [user]);

  useEffect(() => {
    if (selectedRestaurant) {
      fetchRestaurantData();
    }
  }, [selectedRestaurant]);

  const fetchOwnerRestaurants = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('owner_id', user?.id);

      if (error) throw error;

      if (data && data.length > 0) {
        setRestaurants(data);
        setSelectedRestaurant(data[0]);
      }
    } catch (error) {
      console.error('Error fetching restaurants:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRestaurantData = async () => {
    if (!selectedRestaurant) return;

    try {
      // Fetch menu items
      const { data: menuData } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', selectedRestaurant.id)
        .order('view_count', { ascending: false });

      if (menuData) {
        setMenuItems(menuData);
      }

      // Fetch reviews
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select(`
          id,
          title,
          content,
          rating,
          created_at,
          user:profiles(full_name)
        `)
        .eq('restaurant_id', selectedRestaurant.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (reviewsData) {
        setReviews(reviewsData);
      }
    } catch (error) {
      console.error('Error fetching restaurant data:', error);
    }
  };

  const toggleMenuItemAvailability = async (itemId: string, isAvailable: boolean) => {
    try {
      const { error } = await supabase
        .from('menu_items')
        .update({ is_available: isAvailable })
        .eq('id', itemId);

      if (error) throw error;

      setMenuItems(items =>
        items.map(item =>
          item.id === itemId ? { ...item, is_available: isAvailable } : item
        )
      );
    } catch (error) {
      console.error('Error updating menu item:', error);
    }
  };

  const toggleRestaurantStatus = async (isActive: boolean) => {
    if (!selectedRestaurant) return;

    try {
      const { error } = await supabase
        .from('restaurants')
        .update({ is_active: isActive })
        .eq('id', selectedRestaurant.id);

      if (error) throw error;

      setSelectedRestaurant(prev => prev ? { ...prev, is_active: isActive } : null);
      setRestaurants(prev =>
        prev.map(restaurant =>
          restaurant.id === selectedRestaurant.id 
            ? { ...restaurant, is_active: isActive }
            : restaurant
        )
      );
    } catch (error) {
      console.error('Error updating restaurant status:', error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to access your restaurant dashboard</h2>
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

  if (restaurants.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">No restaurants found</h2>
            <p className="text-gray-600 mb-4">You don't have any restaurants registered yet.</p>
            <Link to="/add-restaurant">
              <Button>Add Your First Restaurant</Button>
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
        {/* Restaurant Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-gray-900">
                    {selectedRestaurant?.name}
                  </h1>
                  <div className="flex items-center gap-2">
                    {selectedRestaurant?.is_verified && (
                      <Badge className="bg-blue-100 text-blue-800">Verified</Badge>
                    )}
                    {selectedRestaurant?.is_halaal_certified && (
                      <Badge className="bg-green-100 text-green-800">Halaal Certified</Badge>
                    )}
                    <Badge className={selectedRestaurant?.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                      {selectedRestaurant?.is_active ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                </div>
                <p className="text-gray-600">{selectedRestaurant?.address}, {selectedRestaurant?.city}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Restaurant Status:</span>
                <Switch
                  checked={selectedRestaurant?.is_active || false}
                  onCheckedChange={toggleRestaurantStatus}
                />
              </div>
              <Link to={`/restaurant/${selectedRestaurant?.id}`}>
                <Button variant="outline">View Public Page</Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Section - Horizontal Scroll */}
        <div className="mb-8">
          <div className="flex gap-6 overflow-x-auto pb-4">
            <Card className="min-w-[200px]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Views</p>
                    <p className="text-2xl font-bold text-gray-900">1,234</p>
                    <p className="text-xs text-green-600">+12% this month</p>
                  </div>
                  <Eye className="h-8 w-8 text-green-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="min-w-[200px]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                    <p className="text-2xl font-bold text-gray-900">{selectedRestaurant?.total_reviews || 0}</p>
                    <p className="text-xs text-green-600">+{reviews.length} this month</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="min-w-[200px]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Rating</p>
                    <p className="text-2xl font-bold text-gray-900">{selectedRestaurant?.average_rating.toFixed(1) || '0.0'}</p>
                    <div className="flex items-center gap-1">
                      <Star className="h-3 w-3 text-yellow-400 fill-current" />
                      <span className="text-xs text-gray-600">out of 5</span>
                    </div>
                  </div>
                  <Star className="h-8 w-8 text-yellow-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="min-w-[200px]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Menu Items</p>
                    <p className="text-2xl font-bold text-gray-900">{menuItems.length}</p>
                    <p className="text-xs text-gray-600">{menuItems.filter(item => item.is_available).length} available</p>
                  </div>
                  <MenuIcon className="h-8 w-8 text-purple-600" />
                </div>
              </CardContent>
            </Card>

            <Card className="min-w-[200px]">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Monthly Visits</p>
                    <p className="text-2xl font-bold text-gray-900">567</p>
                    <p className="text-xs text-green-600">+8% from last month</p>
                  </div>
                  <Users className="h-8 w-8 text-indigo-600" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <Tabs defaultValue="menu" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="payments">Payments</TabsTrigger>
          </TabsList>

          <TabsContent value="menu" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Menu Management</h2>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Menu Item
              </Button>
            </div>

            {menuItems.length > 0 && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Most Viewed Dishes</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {menuItems.slice(0, 5).map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900">{item.name}</h4>
                          <p className="text-gray-600 text-sm">{item.description}</p>
                          <div className="flex items-center gap-4 mt-2">
                            <span className="text-lg font-semibold text-green-600">R{item.price}</span>
                            <Badge variant="outline">{item.category}</Badge>
                            <div className="flex items-center gap-1 text-sm text-gray-500">
                              <Eye className="h-4 w-4" />
                              {item.view_count} views
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">Available:</span>
                            <Switch
                              checked={item.is_available}
                              onCheckedChange={(checked) => toggleMenuItemAvailability(item.id, checked)}
                            />
                          </div>
                          <Button variant="ghost" size="sm">
                            <Settings className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {menuItems.length === 0 && (
              <Card>
                <CardContent className="p-8 text-center">
                  <MenuIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No menu items yet</h3>
                  <p className="text-gray-600 mb-4">Start building your menu to attract more customers!</p>
                  <Button>Add Your First Menu Item</Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="reviews">
            <Card>
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length > 0 ? (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-gray-900">{review.user?.full_name || 'Anonymous'}</span>
                              <div className="flex items-center gap-1">
                                {[...Array(5)].map((_, i) => (
                                  <Star
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                    }`}
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(review.created_at).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        {review.title && (
                          <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                        )}
                        {review.content && (
                          <p className="text-gray-700">{review.content}</p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                    <p className="text-gray-600">Reviews from customers will appear here.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader>
                <CardTitle>Basic Analytics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Coming Soon</h3>
                  <p className="text-gray-600">Upgrade to Sizzlin' or Super Hot tier for detailed analytics.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="subscription">
            <Card>
              <CardHeader>
                <CardTitle>Subscription & Features</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-2">Basic</h3>
                    <p className="text-2xl font-bold text-green-600 mb-4">Free</p>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Basic profile</li>
                      <li>• 5 photos</li>
                      <li>• Community reviews</li>
                    </ul>
                    <Button variant="outline" className="w-full mt-4" disabled>
                      Current Plan
                    </Button>
                  </div>

                  <div className="border border-green-500 rounded-lg p-6 relative">
                    <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-green-600">
                      Recommended
                    </Badge>
                    <h3 className="text-lg font-semibold mb-2">Sizzlin'</h3>
                    <p className="text-2xl font-bold text-green-600 mb-4">R250/month</p>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Menu uploads</li>
                      <li>• Advanced analytics</li>
                      <li>• Customer messaging</li>
                    </ul>
                    <Button className="w-full mt-4">
                      Upgrade Now
                    </Button>
                  </div>

                  <div className="border border-gray-200 rounded-lg p-6">
                    <h3 className="text-lg font-semibold mb-2">Super Hot</h3>
                    <p className="text-2xl font-bold text-green-600 mb-4">R500/month</p>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Everything in Sizzlin'</li>
                      <li>• API access</li>
                      <li>• White-label branding</li>
                      <li>• Regional promotions</li>
                    </ul>
                    <Button className="w-full mt-4">
                      Upgrade Now
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payments">
            <Card>
              <CardHeader>
                <CardTitle>Payment History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Receipt className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No payments yet</h3>
                  <p className="text-gray-600">Payment receipts and promotion history will appear here.</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default RestaurantDashboard;
