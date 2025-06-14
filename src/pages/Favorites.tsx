
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Heart, Star, MapPin, ExternalLink, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

interface FavoriteRestaurant {
  id: string;
  created_at: string;
  restaurants: {
    id: string;
    name: string;
    city: string;
    cuisine_type: string;
    average_rating: number;
    total_reviews: number;
    description: string;
    price_range: string;
  };
}

const Favorites = () => {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteRestaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  const fetchFavorites = async () => {
    try {
      const { data, error } = await supabase
        .from('user_favorites')
        .select(`
          id,
          created_at,
          restaurants (
            id, 
            name, 
            city, 
            cuisine_type, 
            average_rating, 
            total_reviews,
            description,
            price_range
          )
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setFavorites(data || []);
    } catch (error) {
      console.error('Error fetching favorites:', error);
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (favoriteId: string) => {
    try {
      const { error } = await supabase
        .from('user_favorites')
        .delete()
        .eq('id', favoriteId);

      if (error) throw error;
      
      setFavorites(prev => prev.filter(fav => fav.id !== favoriteId));
    } catch (error) {
      console.error('Error removing favorite:', error);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your favorites</h2>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <DashboardSidebar 
          userType="reviewer" 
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
            <h1 className="text-lg font-semibold">Favorites</h1>
            <div></div>
          </div>

          <div className="p-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5 text-red-600" />
                  My Favorite Restaurants ({favorites.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="h-48 bg-gray-200 rounded animate-pulse"></div>
                    ))}
                  </div>
                ) : favorites.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No favorites yet</h3>
                    <p className="text-gray-600 mb-6">
                      Heart restaurants you love to keep track of them here!
                    </p>
                    <Link to="/restaurants">
                      <Button className="bg-green-600 hover:bg-green-700">
                        Browse Restaurants
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {favorites.map((favorite) => (
                      <Card key={favorite.id} className="hover:shadow-lg transition-shadow">
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex-1">
                              <Link 
                                to={`/restaurants/${favorite.restaurants.id}`}
                                className="font-semibold text-lg text-gray-900 hover:text-green-600 line-clamp-1"
                              >
                                {favorite.restaurants.name}
                              </Link>
                              <div className="flex items-center gap-2 mt-2">
                                <Badge variant="outline" className="text-xs">
                                  {favorite.restaurants.cuisine_type}
                                </Badge>
                                {favorite.restaurants.price_range && (
                                  <Badge variant="outline" className="text-xs">
                                    {favorite.restaurants.price_range}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => removeFavorite(favorite.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Heart className="h-4 w-4 fill-current" />
                            </Button>
                          </div>
                          
                          <div className="flex items-center gap-2 mb-3">
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 text-yellow-400 fill-current" />
                              <span className="text-sm font-medium">
                                {favorite.restaurants.average_rating.toFixed(1)}
                              </span>
                            </div>
                            <span className="text-sm text-gray-500">
                              ({favorite.restaurants.total_reviews} reviews)
                            </span>
                          </div>
                          
                          <div className="flex items-center gap-1 mb-4">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{favorite.restaurants.city}</span>
                          </div>
                          
                          {favorite.restaurants.description && (
                            <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                              {favorite.restaurants.description}
                            </p>
                          )}
                          
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">
                              Added {new Date(favorite.created_at).toLocaleDateString()}
                            </span>
                            <Link to={`/restaurants/${favorite.restaurants.id}`}>
                              <Button size="sm" className="bg-green-600 hover:bg-green-700">
                                <ExternalLink className="h-3 w-3 mr-1" />
                                View
                              </Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Favorites;
