
import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import RestaurantActions from '@/components/RestaurantActions';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Star, MapPin, Phone, Globe, Clock, Award } from 'lucide-react';
import { formatLabel, formatCurrency } from '@/utils/formatUtils';
import { toast } from 'sonner';

const RestaurantDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (id) {
      fetchRestaurantDetails();
      fetchReviews();
    }
  }, [id]);

  const fetchRestaurantDetails = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setRestaurant(data);
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Failed to load restaurant details');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('reviews')
        .select(`
          *,
          profiles:user_id (
            first_name,
            surname,
            avatar_url
          )
        `)
        .eq('restaurant_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to leave a review');
      return;
    }

    if (!reviewText.trim()) {
      toast.error('Please write a review');
      return;
    }

    setSubmittingReview(true);
    
    try {
      const { error } = await supabase
        .from('reviews')
        .insert({
          restaurant_id: id,
          user_id: user.id,
          rating,
          content: reviewText.trim(),
          title: `${rating} star review`
        });

      if (error) throw error;

      toast.success('Review submitted successfully!');
      setReviewText('');
      setRating(5);
      fetchReviews();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  const formatOpeningHours = (hours: any) => {
    if (!hours || typeof hours !== 'object') return 'Hours not available';
    
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    return days.map((day, index) => {
      const dayHours = hours[day];
      if (!dayHours) return `${dayNames[index]}: Closed`;
      
      if (typeof dayHours === 'string') {
        return `${dayNames[index]}: ${dayHours}`;
      }
      
      if (dayHours.open && dayHours.close) {
        return `${dayNames[index]}: ${dayHours.open} - ${dayHours.close}`;
      }
      
      return `${dayNames[index]}: Closed`;
    }).join('\n');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 py-12 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Restaurant Not Found</h1>
          <p className="text-gray-600">The restaurant you're looking for doesn't exist.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Restaurant Header */}
            <Card>
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{restaurant.name}</h1>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      {restaurant.cuisine_type && (
                        <span>{formatLabel(restaurant.cuisine_type)}</span>
                      )}
                      {restaurant.restaurant_type && (
                        <span>• {formatLabel(restaurant.restaurant_type)}</span>
                      )}
                      {restaurant.price_range && (
                        <span>• {formatLabel(restaurant.price_range)}</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    {restaurant.is_halaal_certified && (
                      <Badge className="bg-green-100 text-green-800 border-green-200">
                        <Award className="h-3 w-3 mr-1" />
                        Halaal Certified
                      </Badge>
                    )}
                    {restaurant.is_verified && (
                      <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                        Verified
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Rating */}
                {restaurant.average_rating > 0 && (
                  <div className="flex items-center gap-2 mb-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-semibold text-lg">{restaurant.average_rating.toFixed(1)}</span>
                    </div>
                    <span className="text-gray-600">({restaurant.total_reviews} reviews)</span>
                  </div>
                )}

                {/* Description */}
                {restaurant.description && (
                  <p className="text-gray-700 mb-4">{restaurant.description}</p>
                )}

                {/* Contact Info */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                    <span className="text-gray-700">{restaurant.address}, {restaurant.city}, {restaurant.province}</span>
                  </div>
                  
                  {restaurant.phone && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-400" />
                      <span className="text-gray-700">{restaurant.phone}</span>
                    </div>
                  )}
                  
                  {restaurant.website && (
                    <div className="flex items-center gap-2">
                      <Globe className="h-4 w-4 text-gray-400" />
                      <a 
                        href={restaurant.website.startsWith('http') ? restaurant.website : `https://${restaurant.website}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-600 hover:text-green-700"
                      >
                        {restaurant.website}
                      </a>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Opening Hours */}
            {restaurant.opening_hours && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Opening Hours
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <pre className="text-sm text-gray-700 whitespace-pre-line">
                    {formatOpeningHours(restaurant.opening_hours)}
                  </pre>
                </CardContent>
              </Card>
            )}

            {/* Reviews Section */}
            <Card>
              <CardHeader>
                <CardTitle>Customer Reviews</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Add Review Form */}
                {user ? (
                  <form onSubmit={handleReviewSubmit} className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <h3 className="font-semibold">Write a Review</h3>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm">Rating:</span>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRating(star)}
                            className="focus:outline-none"
                          >
                            <Star 
                              className={`h-5 w-5 ${
                                star <= rating 
                                  ? 'fill-yellow-400 text-yellow-400' 
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <Textarea
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      placeholder="Share your experience..."
                      rows={4}
                    />
                    
                    <Button 
                      type="submit" 
                      disabled={submittingReview}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {submittingReview ? 'Submitting...' : 'Post Review'}
                    </Button>
                  </form>
                ) : (
                  <div className="text-center py-4 text-gray-600">
                    <p>Please sign in to leave a review</p>
                  </div>
                )}

                {/* Reviews List */}
                <div className="space-y-4">
                  {reviews.length > 0 ? (
                    reviews.map((review) => (
                      <div key={review.id} className="border-b border-gray-200 pb-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <Star
                                  key={star}
                                  className={`h-4 w-4 ${
                                    star <= review.rating
                                      ? 'fill-yellow-400 text-yellow-400'
                                      : 'text-gray-300'
                                  }`}
                                />
                              ))}
                            </div>
                            <span className="font-medium">
                              {review.profiles?.first_name} {review.profiles?.surname}
                            </span>
                          </div>
                          <span className="text-sm text-gray-500">
                            {new Date(review.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-gray-700">{review.content}</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-600 text-center py-8">No reviews yet. Be the first to review!</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Action Buttons */}
            <RestaurantActions restaurant={restaurant} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
