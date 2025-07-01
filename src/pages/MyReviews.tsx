import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import EditReviewDialog from '@/components/dashboard/EditReviewDialog';
import DeleteReviewDialog from '@/components/dashboard/DeleteReviewDialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Image, Video, Edit, Trash2, Eye, Menu, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Review {
  id: string;
  title: string;
  content: string;
  rating: number;
  photos: string[];
  tiktok_url: string;
  created_at: string;
  restaurants: {
    id: string;
    name: string;
  };
  likes_count: number;
}

const MyReviews = () => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [deletingReview, setDeletingReview] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    if (user) {
      fetchReviews();
    }
  }, [user]);

  const fetchReviews = async () => {
    try {
      const { data: reviewsData, error } = await supabase
        .from('reviews')
        .select(`
          id,
          title,
          content,
          rating,
          photos,
          tiktok_url,
          created_at,
          restaurants (id, name)
        `)
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const reviewsWithLikes = await Promise.all(
        (reviewsData || []).map(async (review) => {
          const { data: likes } = await supabase
            .from('review_likes')
            .select('id')
            .eq('review_id', review.id);

          return {
            ...review,
            likes_count: likes?.length || 0
          };
        })
      );

      setReviews(reviewsWithLikes);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEditClick = (review: Review) => {
    setEditingReview(review);
  };

  const handleDeleteClick = (review: Review) => {
    setDeletingReview({ id: review.id, name: review.restaurants.name });
  };

  const getPlaceholderImage = (restaurantId: string) => {
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5',
      'photo-1517248135467-4c7edcad34c4',
      'photo-1414235077428-338989a2e8c0',
      'photo-1424847651672-bf20a4b0982b',
      'photo-1559339352-11d035aa65de',
      'photo-1565299624946-b28f40a0ca4b'
    ];
    
    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=300&h=200&fit=crop`;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your reviews</h2>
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
      
      <div className="flex min-h-screen">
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
            <h1 className="text-lg font-semibold">My Reviews</h1>
            <div></div>
          </div>

          <div className="p-4 lg:p-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-green-600" />
                  My Reviews ({reviews.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex gap-4 p-4 border rounded-lg">
                        <div className="w-24 h-16 bg-gray-200 rounded animate-pulse"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4 animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                          <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : reviews.length === 0 ? (
                  <div className="text-center py-12">
                    <Star className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-xl font-medium text-gray-900 mb-2">No reviews yet</h3>
                    <p className="text-gray-600 mb-6">Share your dining experiences with the community!</p>
                    <Link to="/restaurants">
                      <Button className="bg-green-600 hover:bg-green-700">
                        Discover Restaurants
                      </Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {reviews.map((review) => (
                      <div key={review.id} className="flex gap-4 p-4 border rounded-lg hover:shadow-md transition-shadow bg-white">
                        {/* Restaurant Cover Image */}
                        <div className="flex-shrink-0">
                          <img
                            src={getPlaceholderImage(review.restaurants.id)}
                            alt={review.restaurants.name}
                            className="w-24 h-16 object-cover rounded-lg"
                          />
                        </div>

                        {/* Review Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <Link 
                                to={`/restaurants/${review.restaurants.id}`}
                                className="font-semibold text-gray-900 hover:text-green-600 line-clamp-1"
                              >
                                {review.restaurants.name}
                              </Link>
                              <div className="flex items-center gap-2 mt-1">
                                <div className="flex">
                                  {[...Array(5)].map((_, i) => (
                                    <Star
                                      key={i}
                                      className={`h-4 w-4 ${
                                        i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                </div>
                                <span className="text-sm text-gray-500">
                                  {new Date(review.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-1 ml-2">
                              <Button 
                                variant="ghost" 
                                size="sm"
                                onClick={() => setEditingReview(review)}
                                className="h-8 w-8 p-0"
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-red-600 hover:text-red-700 h-8 w-8 p-0"
                                onClick={() => setDeletingReview({ id: review.id, name: review.restaurants.name })}
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>

                          {review.title && (
                            <h4 className="font-medium mb-1 line-clamp-1">{review.title}</h4>
                          )}

                          {review.content && (
                            <p className="text-gray-700 text-sm mb-2 line-clamp-2">
                              {review.content}
                            </p>
                          )}

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {review.photos?.length > 0 && (
                                <Badge variant="outline" className="text-xs">
                                  <Image className="h-3 w-3 mr-1" />
                                  {review.photos.length}
                                </Badge>
                              )}
                              {review.tiktok_url && (
                                <Badge variant="outline" className="text-xs">
                                  <Video className="h-3 w-3 mr-1" />
                                  TikTok
                                </Badge>
                              )}
                              <span className="flex items-center gap-1 text-xs text-gray-500">
                                <Eye className="h-3 w-3" />
                                {review.likes_count} likes
                              </span>
                            </div>
                            <Link to={`/reviews/${review.id}`}>
                              <Button size="sm" variant="outline" className="text-xs">
                                <ExternalLink className="h-3 w-3 mr-1" />
                                View Full
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <EditReviewDialog
        review={editingReview}
        open={!!editingReview}
        onOpenChange={(open) => !open && setEditingReview(null)}
        onReviewUpdated={() => {}} // Keep existing function
      />

      <DeleteReviewDialog
        reviewId={deletingReview?.id || null}
        restaurantName={deletingReview?.name || ''}
        open={!!deletingReview}
        onOpenChange={(open) => !open && setDeletingReview(null)}
        onReviewDeleted={() => {}} // Keep existing function
      />
    </div>
  );
};

export default MyReviews;
