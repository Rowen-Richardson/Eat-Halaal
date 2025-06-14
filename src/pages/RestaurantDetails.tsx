import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Star, MapPin, Phone, Globe, Clock, Heart, Share2, ArrowLeft, Mail, Upload, X } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header';
import TikTokEmbed from '@/components/TikTokEmbed';
import StaffTipping from '@/components/StaffTipping';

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
}

interface Review {
  id: string;
  rating: number;
  title: string;
  content: string;
  created_at: string;
  tiktok_url?: string;
  photos?: string[];
  profiles: {
    full_name: string;
  };
}

const RestaurantDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({
    rating: 5,
    title: '',
    content: '',
    tiktok_url: ''
  });
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchRestaurantDetails();
      fetchReviews();
      fetchStaffMembers();
      checkFavoriteStatus();
    }
  }, [id, user]);

  const fetchRestaurantDetails = async () => {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching restaurant:', error);
    } else {
      setRestaurant(data);
    }
    setLoading(false);
  };

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        profiles (
          full_name
        )
      `)
      .eq('restaurant_id', id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching reviews:', error);
    } else {
      setReviews(data || []);
    }
  };

  const fetchStaffMembers = async () => {
    const { data, error } = await supabase
      .from('restaurant_staff')
      .select('*')
      .eq('restaurant_id', id);

    if (error) {
      console.error('Error fetching staff:', error);
    } else {
      setStaffMembers(data || []);
    }
  };

  const checkFavoriteStatus = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_favorites')
      .select('id')
      .eq('user_id', user.id)
      .eq('restaurant_id', id)
      .single();

    setIsFavorited(!!data);
  };

  const toggleFavorite = async () => {
    if (!user) {
      toast.error('Please sign in to add favorites');
      return;
    }

    if (isFavorited) {
      const { error } = await supabase
        .from('user_favorites')
        .delete()
        .eq('user_id', user.id)
        .eq('restaurant_id', id);

      if (!error) {
        setIsFavorited(false);
        toast.success('Removed from favorites');
      }
    } else {
      const { error } = await supabase
        .from('user_favorites')
        .insert({
          user_id: user.id,
          restaurant_id: id
        });

      if (!error) {
        setIsFavorited(true);
        toast.success('Added to favorites');
      }
    }
  };

  const uploadImages = async (files: File[]): Promise<string[]> => {
    const uploadedUrls: string[] = [];
    
    for (const file of files) {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user!.id}/${Date.now()}-${Math.random()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('review-images')
        .upload(fileName, file);

      if (error) {
        console.error('Error uploading image:', error);
        toast.error('Failed to upload image');
        continue;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('review-images')
        .getPublicUrl(fileName);
      
      uploadedUrls.push(publicUrl);
    }
    
    return uploadedUrls;
  };

  const submitReview = async () => {
    if (!user) {
      toast.error('Please sign in to write a review');
      return;
    }

    setUploading(true);
    
    try {
      let imageUrls: string[] = [];
      
      if (selectedImages.length > 0) {
        imageUrls = await uploadImages(selectedImages);
      }

      const { error } = await supabase
        .from('reviews')
        .insert({
          user_id: user.id,
          restaurant_id: id,
          rating: reviewData.rating,
          title: reviewData.title,
          content: reviewData.content,
          tiktok_url: reviewData.tiktok_url || null,
          photos: imageUrls
        });

      if (error) {
        if (error.code === '23505') {
          toast.error('You have already reviewed this restaurant');
        } else {
          toast.error('Error submitting review');
        }
      } else {
        toast.success('Review submitted successfully!');
        setShowReviewForm(false);
        setReviewData({ rating: 5, title: '', content: '', tiktok_url: '' });
        setSelectedImages([]);
        fetchReviews();
        fetchRestaurantDetails(); // Refresh to update rating
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Error submitting review');
    } finally {
      setUploading(false);
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const validFiles = files.filter(file => {
      const isValidType = file.type.startsWith('image/');
      const isValidSize = file.size <= 5 * 1024 * 1024; // 5MB limit
      
      if (!isValidType) {
        toast.error(`${file.name} is not a valid image file`);
        return false;
      }
      if (!isValidSize) {
        toast.error(`${file.name} is too large. Maximum size is 5MB`);
        return false;
      }
      return true;
    });
    
    setSelectedImages(prev => [...prev, ...validFiles].slice(0, 5)); // Max 5 images
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const formatRestaurantType = (type: string) => {
    const typeMap: Record<string, string> = {
      'casual_dining': 'Casual Dining',
      'fast_food': 'Fast Food',
      'fine_dining': 'Fine Dining',
      'takeaway': 'Takeaway',
      'cafe': 'Cafe',
      'bakery': 'Bakery',
      'food_truck': 'Food Truck'
    };
    return typeMap[type] || type;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant not found</h2>
            <Link to="/restaurants">
              <Button>Back to Restaurants</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center gap-4 mb-6">
            <Link to="/restaurants">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Restaurants
              </Button>
            </Link>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex flex-wrap gap-2 mb-4">
                {restaurant.is_halaal_certified && (
                  <Badge className="bg-green-100 text-green-800">Halaal Certified</Badge>
                )}
                {restaurant.is_verified && (
                  <Badge className="bg-blue-100 text-blue-800">Verified</Badge>
                )}
                <Badge variant="outline">{restaurant.cuisine_type}</Badge>
                <Badge variant="outline">
                  {formatRestaurantType(restaurant.restaurant_type)}
                </Badge>
              </div>

              <h1 className="text-3xl font-bold text-gray-900 mb-2">{restaurant.name}</h1>
              
              <div className="flex items-center gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-lg font-medium">{restaurant.average_rating.toFixed(1)}</span>
                  <span className="text-gray-600">({restaurant.total_reviews} reviews)</span>
                </div>
                {restaurant.price_range && (
                  <Badge variant="outline">{restaurant.price_range}</Badge>
                )}
              </div>

              <div className="flex items-center gap-2 text-gray-600 mb-4">
                <MapPin className="h-5 w-5" />
                <span>{restaurant.address}, {restaurant.city}, {restaurant.province}</span>
              </div>

              {restaurant.description && (
                <p className="text-gray-700 mb-6">{restaurant.description}</p>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={toggleFavorite}
                className={isFavorited ? 'bg-red-50 border-red-200 text-red-700' : ''}
              >
                <Heart className={`h-4 w-4 mr-2 ${isFavorited ? 'fill-current' : ''}`} />
                {isFavorited ? 'Favorited' : 'Add to Favorites'}
              </Button>
              
              <Button variant="outline">
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl font-bold text-gray-900">Contact Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Phone Numbers */}
                {restaurant.phone && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Phone className="h-5 w-5 text-gray-600" />
                      <h3 className="font-semibold text-gray-900">Phone Number</h3>
                    </div>
                    <div className="ml-7">
                      <a 
                        href={`tel:${restaurant.phone}`} 
                        className="text-green-600 hover:text-green-700 hover:underline transition-colors"
                      >
                        {restaurant.phone}
                      </a>
                    </div>
                  </div>
                )}

                {/* Email */}
                {restaurant.email && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Mail className="h-5 w-5 text-gray-600" />
                      <h3 className="font-semibold text-gray-900">E-mail Address</h3>
                    </div>
                    <div className="ml-7">
                      <a 
                        href={`mailto:${restaurant.email}`} 
                        className="text-green-600 hover:text-green-700 hover:underline transition-colors"
                      >
                        {restaurant.email}
                      </a>
                    </div>
                  </div>
                )}

                {/* Address */}
                <div>
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="h-5 w-5 text-gray-600" />
                    <h3 className="font-semibold text-gray-900">Address</h3>
                  </div>
                  <div className="ml-7 text-gray-700">
                    <p>{restaurant.address}</p>
                    <p>{restaurant.city}, {restaurant.province}</p>
                  </div>
                </div>

                {/* Website */}
                {restaurant.website && (
                  <div>
                    <div className="flex items-center gap-2 mb-3">
                      <Globe className="h-5 w-5 text-gray-600" />
                      <h3 className="font-semibold text-gray-900">Website</h3>
                    </div>
                    <div className="ml-7">
                      <a
                        href={restaurant.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-green-600 hover:text-green-700 hover:underline transition-colors"
                      >
                        Visit Website
                      </a>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Staff Tipping Component */}
            <StaffTipping 
              staffMembers={staffMembers} 
              restaurantName={restaurant?.name || ''} 
            />
          </div>

          {/* Reviews */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Reviews ({reviews.length})</CardTitle>
                {user && (
                  <Button onClick={() => setShowReviewForm(true)}>
                    Write Review
                  </Button>
                )}
              </CardHeader>
              
              <CardContent>
                {showReviewForm && (
                  <div className="mb-6 p-4 border rounded-lg bg-gray-50">
                    <h3 className="font-medium mb-4">Write Your Review</h3>
                    
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="rating">Rating</Label>
                        <Select value={reviewData.rating.toString()} onValueChange={(value) => setReviewData(prev => ({ ...prev, rating: parseInt(value) }))}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {[5, 4, 3, 2, 1].map(rating => (
                              <SelectItem key={rating} value={rating.toString()}>
                                <div className="flex items-center gap-1">
                                  {rating} <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="title">Title</Label>
                        <Input
                          id="title"
                          value={reviewData.title}
                          onChange={(e) => setReviewData(prev => ({ ...prev, title: e.target.value }))}
                          placeholder="Give your review a title..."
                        />
                      </div>

                      <div>
                        <Label htmlFor="content">Review</Label>
                        <Textarea
                          id="content"
                          value={reviewData.content}
                          onChange={(e) => setReviewData(prev => ({ ...prev, content: e.target.value }))}
                          placeholder="Share your experience..."
                          rows={4}
                        />
                      </div>

                      <div>
                        <Label htmlFor="images">Add Photos (Optional)</Label>
                        <div className="mt-2">
                          <label htmlFor="image-upload" className="cursor-pointer">
                            <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors">
                              <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                              <p className="text-sm text-gray-600">Click to upload images (Max 5, up to 5MB each)</p>
                            </div>
                          </label>
                          <input
                            id="image-upload"
                            type="file"
                            accept="image/*"
                            multiple
                            onChange={handleImageSelect}
                            className="hidden"
                          />
                        </div>
                        
                        {selectedImages.length > 0 && (
                          <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {selectedImages.map((file, index) => (
                              <div key={index} className="relative">
                                <img
                                  src={URL.createObjectURL(file)}
                                  alt={`Preview ${index + 1}`}
                                  className="w-full h-20 object-cover rounded border"
                                />
                                <button
                                  onClick={() => removeImage(index)}
                                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="tiktok">TikTok Video URL (Optional)</Label>
                        <Input
                          id="tiktok"
                          value={reviewData.tiktok_url}
                          onChange={(e) => setReviewData(prev => ({ ...prev, tiktok_url: e.target.value }))}
                          placeholder="https://www.tiktok.com/@user/video/..."
                        />
                        <p className="text-sm text-gray-500 mt-1">
                          Share a TikTok video of your experience at this restaurant
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button onClick={submitReview} disabled={uploading}>
                          {uploading ? 'Submitting...' : 'Submit Review'}
                        </Button>
                        <Button variant="outline" onClick={() => setShowReviewForm(false)}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </div>
                )}

                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b border-gray-100 pb-6 last:border-b-0">
                        {review.tiktok_url || (review.photos && review.photos.length > 0) ? (
                          // Social media layout: TikTok on left, images and content on right
                          <div className="flex gap-6 overflow-hidden">
                            {/* TikTok Video - Left Side */}
                            {review.tiktok_url && (
                              <div className="flex-shrink-0 w-80">
                                <TikTokEmbed url={review.tiktok_url} />
                              </div>
                            )}
                            
                            {/* Content and Images - Right Side */}
                            <div className="flex-1 min-w-0 overflow-hidden">
                              {/* Review Content */}
                              <div className="mb-4">
                                <div className="flex items-start justify-between mb-3">
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-2">
                                      <div className="flex items-center">
                                        {[...Array(5)].map((_, i) => (
                                          <Star
                                            key={i}
                                            className={`h-4 w-4 ${
                                              i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                            }`}
                                          />
                                        ))}
                                      </div>
                                      <span className="font-medium text-gray-900 truncate">{review.profiles?.full_name || 'Anonymous'}</span>
                                    </div>
                                    {review.title && (
                                      <h4 className="font-semibold text-gray-900 mb-2 text-lg">{review.title}</h4>
                                    )}
                                  </div>
                                  <span className="text-sm text-gray-500 flex-shrink-0 ml-4">
                                    {new Date(review.created_at).toLocaleDateString()}
                                  </span>
                                </div>
                                
                                {review.content && (
                                  <p className="text-gray-700 leading-relaxed mb-4">{review.content}</p>
                                )}
                              </div>

                              {/* Images */}
                              {review.photos && review.photos.length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                  {review.photos.map((photo, index) => (
                                    <img
                                      key={index}
                                      src={photo}
                                      alt={`Review photo ${index + 1}`}
                                      className="w-full h-48 object-cover rounded-lg border"
                                    />
                                  ))}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          // Traditional layout for reviews without media
                          <div>
                            <div className="flex items-start justify-between mb-2">
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  <div className="flex items-center">
                                    {[...Array(5)].map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`h-4 w-4 ${
                                          i < review.rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                  <span className="font-medium">{review.profiles?.full_name || 'Anonymous'}</span>
                                </div>
                                {review.title && (
                                  <h4 className="font-medium text-gray-900 mb-1">{review.title}</h4>
                                )}
                              </div>
                              <span className="text-sm text-gray-500">
                                {new Date(review.created_at).toLocaleDateString()}
                              </span>
                            </div>
                            
                            {review.content && (
                              <p className="text-gray-700">{review.content}</p>
                            )}
                          </div>
                        )}
                      </div>
                    ))}

                    {reviews.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <p>No reviews yet. Be the first to review this restaurant!</p>
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
