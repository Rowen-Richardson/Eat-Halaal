import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Star, Heart, Bell, User, TrendingUp, Eye, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import Header from '@/components/Header';
import RestaurantCard from '@/components/RestaurantCard';
import UserFeed from '@/components/UserFeed';
import NotificationCenter from '@/components/NotificationCenter';

interface UserProfile {
  id: string;
  full_name: string;
  reviewer_level: string;
  review_score: number;
  bio: string;
  location: string;
  avatar_url: string;
}

interface UserReview {
  id: string;
  title: string;
  content: string;
  rating: number;
  created_at: string;
  restaurant: {
    id: string;
    name: string;
    city: string;
  };
}

interface FavoriteRestaurant {
  id: string;
  restaurant: {
    id: string;
    name: string;
    cuisine_type: string;
    city: string;
    address: string;
    average_rating: number;
    total_reviews: number;
    is_verified: boolean;
    is_halaal_certified: boolean;
  };
}

const Dashboard = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [reviews, setReviews] = useState<UserReview[]>([]);
  const [favorites, setFavorites] = useState<FavoriteRestaurant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserData();
    }
  }, [user]);

  const fetchUserData = async () => {
    try {
      // Fetch user profile
      const { data: profileData } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (profileData) {
        setProfile(profileData);
      }

      // Fetch user reviews
      const { data: reviewsData } = await supabase
        .from('reviews')
        .select(`
          id,
          title,
          content,
          rating,
          created_at,
          restaurant:restaurants(id, name, city)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (reviewsData) {
        setReviews(reviewsData);
      }

      // Fetch favorite restaurants
      const { data: favoritesData } = await supabase
        .from('user_favorites')
        .select(`
          id,
          restaurant:restaurants(
            id,
            name,
            cuisine_type,
            city,
            address,
            average_rating,
            total_reviews,
            is_verified,
            is_halaal_certified
          )
        `)
        .eq('user_id', user?.id);

      if (favoritesData) {
        setFavorites(favoritesData);
      }
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getReviewerLevelColor = (level: string) => {
    switch (level) {
      case 'foodie': return 'bg-green-100 text-green-800';
      case 'critic': return 'bg-blue-100 text-blue-800';
      case 'expert': return 'bg-purple-100 text-purple-800';
      case 'master': return 'bg-gold-100 text-gold-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your dashboard</h2>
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
        {/* Profile Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-green-600" />
            </div>
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {profile?.full_name || user.email}
              </h1>
              <div className="flex items-center gap-3 mt-1">
                <Badge className={getReviewerLevelColor(profile?.reviewer_level || 'foodie')}>
                  {profile?.reviewer_level || 'Foodie'}
                </Badge>
                <div className="flex items-center gap-1 text-gray-600">
                  <Star className="h-4 w-4" />
                  <span>{profile?.review_score || 0} Review Points</span>
                </div>
              </div>
              {profile?.location && (
                <p className="text-gray-600 mt-1">{profile.location}</p>
              )}
            </div>
            <Link to="/profile/edit">
              <Button variant="outline">Edit Profile</Button>
            </Link>
          </div>
          {profile?.bio && (
            <p className="text-gray-700 mt-4">{profile.bio}</p>
          )}
        </div>

        {/* Dashboard Tabs */}
        <Tabs defaultValue="feed" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="feed">Feed</TabsTrigger>
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="reviews">My Reviews</TabsTrigger>
            <TabsTrigger value="favorites">Favorites</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="feed" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <UserFeed />
              </div>
              <div className="space-y-6">
                <NotificationCenter />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                      <p className="text-2xl font-bold text-gray-900">{reviews.length}</p>
                    </div>
                    <MessageSquare className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Favorite Restaurants</p>
                      <p className="text-2xl font-bold text-gray-900">{favorites.length}</p>
                    </div>
                    <Heart className="h-8 w-8 text-red-500" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Review Score</p>
                      <p className="text-2xl font-bold text-gray-900">{profile?.review_score || 0}</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length > 0 ? (
                  <div className="space-y-4">
                    {reviews.slice(0, 3).map((review) => (
                      <div key={review.id} className="border-b border-gray-200 pb-4 last:border-b-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <Link 
                              to={`/restaurant/${review.restaurant.id}`}
                              className="font-medium text-gray-900 hover:text-green-600"
                            >
                              {review.restaurant.name}
                            </Link>
                            <div className="flex items-center gap-1 mt-1">
                              {[...Array(5)].map((_, i) => (
                                <Star
                                  key={i}
                                  className={`h-4 w-4 ${
                                    i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            {review.title && (
                              <h4 className="font-medium text-gray-900 mt-2">{review.title}</h4>
                            )}
                            {review.content && (
                              <p className="text-gray-600 mt-1 line-clamp-2">{review.content}</p>
                            )}
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                    <p className="text-gray-600 mb-4">Start exploring restaurants and share your experiences!</p>
                    <Link to="/restaurants">
                      <Button>Discover Restaurants</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews">
            <Card>
              <CardHeader>
                <CardTitle>All My Reviews ({reviews.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {reviews.length > 0 ? (
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <Link 
                              to={`/restaurant/${review.restaurant.id}`}
                              className="text-lg font-medium text-gray-900 hover:text-green-600"
                            >
                              {review.restaurant.name}
                            </Link>
                            <p className="text-gray-600">{review.restaurant.city}</p>
                          </div>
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
                        {review.title && (
                          <h4 className="font-medium text-gray-900 mb-2">{review.title}</h4>
                        )}
                        {review.content && (
                          <p className="text-gray-700 mb-3">{review.content}</p>
                        )}
                        <div className="flex items-center justify-between text-sm text-gray-500">
                          <span>{new Date(review.created_at).toLocaleDateString()}</span>
                          <Button variant="ghost" size="sm">Edit Review</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No reviews yet</h3>
                    <p className="text-gray-600 mb-4">Start exploring restaurants and share your experiences!</p>
                    <Link to="/restaurants">
                      <Button>Discover Restaurants</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="favorites">
            <Card>
              <CardHeader>
                <CardTitle>Favorite Restaurants ({favorites.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {favorites.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((favorite) => (
                      <RestaurantCard key={favorite.id} restaurant={favorite.restaurant} />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
                    <p className="text-gray-600 mb-4">Add restaurants to your favorites to see them here!</p>
                    <Link to="/restaurants">
                      <Button>Discover Restaurants</Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <NotificationCenter />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;
