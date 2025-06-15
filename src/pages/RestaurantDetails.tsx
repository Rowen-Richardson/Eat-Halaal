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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Drawer, DrawerContent, DrawerTrigger } from '@/components/ui/drawer';
import { Star, MapPin, Phone, Globe, Clock, Heart, Share2, ArrowLeft, Mail, Upload, X, Shield, CheckCircle, ExternalLink, Camera, Video, MessageCircle, Navigation, Save, Eye, Flame, ChefHat, User, Menu } from 'lucide-react';
import { toast } from 'sonner';
import Header from '@/components/Header';
import TikTokEmbed from '@/components/TikTokEmbed';
import StaffTipping from '@/components/StaffTipping';
import ReviewLikeButton from '@/components/ReviewLikeButton';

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
  delivery_services: any;
  halaal_certificate_expiry_date?: string;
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
    id?: string;
    full_name: string;
    reviewer_level?: string;
    avatar_url?: string;
  };
}

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  spice_level?: string;
  view_count: number;
  is_available: boolean;
}

const RestaurantDetails = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [staffMembers, setStaffMembers] = useState([]);
  const [mediaGallery, setMediaGallery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMenuCategory, setSelectedMenuCategory] = useState('all');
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
      fetchMenuItems();
      fetchStaffMembers();
      fetchMediaGallery();
      checkFavoriteStatus();
      trackActivity('views');
    }
  }, [id, user]);

  const trackActivity = async (activityType: string) => {
    if (!id) return;
    try {
      await supabase.rpc('track_restaurant_view', { 
        restaurant_uuid: id,
        activity_type: activityType
      });
    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  };

  const handlePhoneClick = () => {
    trackActivity('phone_clicks');
  };

  const handleWebsiteClick = () => {
    trackActivity('website_clicks');
  };

  const handleDirectionsClick = () => {
    trackActivity('direction_clicks');
  };

  const handleMenuView = () => {
    trackActivity('menu_views');
    setActiveTab('menu');
  };

  const handleShareRestaurant = async () => {
    if (navigator.share && restaurant) {
      try {
        await navigator.share({
          title: restaurant.name,
          text: `Check out ${restaurant.name} on Halaal Food Reviews!`,
          url: window.location.href
        });
      } catch (error) {
        console.error('Error sharing:', error);
        // Fallback to copying URL
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(window.location.href).then(() => {
      toast.success('Restaurant link copied to clipboard!');
    }).catch(() => {
      toast.error('Failed to copy link');
    });
  };

  const fetchRestaurantDetails = async () => {
    const { data, error } = await supabase
      .from('restaurants')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      console.error('Error fetching restaurant:', error);
    } else {
      setRestaurant({
        ...data,
        delivery_services: Array.isArray(data.delivery_services) ? data.delivery_services : []
      } as Restaurant);
    }
    setLoading(false);
  };

  const fetchMenuItems = async () => {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*')
      .eq('restaurant_id', id)
      .eq('is_available', true)
      .order('category', { ascending: true });

    if (error) {
      console.error('Error fetching menu:', error);
    } else {
      setMenuItems(data || []);
    }
  };

  const fetchReviews = async () => {
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        profiles (
          id,
          full_name,
          reviewer_level,
          avatar_url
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

  const fetchMediaGallery = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurant_media')
        .select('*')
        .eq('restaurant_id', id)
        .order('display_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching media gallery:', error);
      } else {
        setMediaGallery(data || []);
      }
    } catch (error) {
      console.error('Error fetching media gallery:', error);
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
        toast.error('Error submitting review');
        console.error('Error submitting review:', error);
      } else {
        toast.success('Review submitted successfully!');
        setShowReviewForm(false);
        setReviewData({ rating: 5, title: '', content: '', tiktok_url: '' });
        setSelectedImages([]);
        fetchReviews();
        fetchRestaurantDetails();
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
      const isValidSize = file.size <= 5 * 1024 * 1024;
      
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
    
    setSelectedImages(prev => [...prev, ...validFiles].slice(0, 5));
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const getPlaceholderImage = (restaurantId: string) => {
    const imageOptions = [
      'photo-1555396273-367ea4eb4db5',
      'photo-1517248135467-4c7edcad34c4',
      'photo-1414235077428-338989a2e8c0',
      'photo-1424847651672-bf20a4b0982b',
      'photo-1559339352-11d035aa65de',
      'photo-1565299624946-b28f40a0ca4b',
      'photo-1504674900247-0877df9cc836',
      'photo-1606787366850-de6330128bfc'
    ];
    
    const hash = restaurantId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    const imageIndex = Math.abs(hash) % imageOptions.length;
    return `https://images.unsplash.com/${imageOptions[imageIndex]}?w=800&h=400&fit=crop`;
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

  const getSpiceLevel = (level?: string) => {
    const levels = {
      'mild': '🌶️',
      'medium': '🌶️🌶️',
      'hot': '🌶️🌶️🌶️',
      'very_hot': '🌶️🌶️🌶️🌶️'
    };
    return levels[level as keyof typeof levels] || '';
  };

  const isRestaurantOpen = () => {
    if (!restaurant?.opening_hours) return false;
    const now = new Date();
    const currentDay = now.toLocaleDateString('en-US', { weekday: 'long' }).toLowerCase();
    const currentTime = now.getHours() * 100 + now.getMinutes();
    return true;
  };

  const menuCategories = Array.from(new Set(menuItems.map(item => item.category)));
  const filteredMenuItems = selectedMenuCategory === 'all' 
    ? menuItems 
    : menuItems.filter(item => item.category === selectedMenuCategory);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-amber-50">
      <Header />
      
      {/* Hero Header */}
      <div className="relative h-96 overflow-hidden">
        <img 
          src={getPlaceholderImage(restaurant.id)}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black bg-opacity-40"></div>
        <div className="absolute inset-0 flex items-end">
          <div className="w-full bg-gradient-to-t from-black/60 to-transparent p-8">
            <div className="max-w-7xl mx-auto">
              <Link to="/restaurants" className="inline-flex items-center text-white mb-4 hover:text-green-300">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Restaurants
              </Link>
              
              <div className="flex flex-wrap gap-2 mb-4">
                {restaurant.is_halaal_certified && (
                  <Badge className="bg-green-500 text-white">
                    <Shield className="h-3 w-3 mr-1" />
                    Halaal Certified
                  </Badge>
                )}
                {restaurant.is_verified && (
                  <Badge className="bg-blue-500 text-white">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </Badge>
                )}
                <Badge variant="secondary">{restaurant.cuisine_type}</Badge>
                <Badge variant="outline" className="border-white text-white">
                  {formatRestaurantType(restaurant.restaurant_type)}
                </Badge>
                {isRestaurantOpen() && (
                  <Badge className="bg-green-500 text-white">Open Now</Badge>
                )}
              </div>

              <h1 className="text-4xl font-bold text-white mb-2">{restaurant.name}</h1>
              
              <div className="flex items-center gap-4 mb-4 text-white">
                <div className="flex items-center gap-2">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-lg font-medium">{restaurant.average_rating.toFixed(1)}</span>
                  <span>({restaurant.total_reviews} reviews)</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  <span>{restaurant.city}, {restaurant.province}</span>
                </div>
                {restaurant.price_range && (
                  <Badge variant="outline" className="border-white text-white">
                    {restaurant.price_range}
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap gap-3">
                {restaurant.phone && (
                  <Button variant="secondary" asChild>
                    <a href={`tel:${restaurant.phone}`} onClick={handlePhoneClick}>
                      <Phone className="h-4 w-4 mr-2" />
                      Call Now
                    </a>
                  </Button>
                )}
                {restaurant.phone && (
                  <Button variant="secondary" asChild>
                    <a href={`https://wa.me/${restaurant.phone.replace(/\D/g, '')}`} target="_blank" onClick={handlePhoneClick}>
                      <MessageCircle className="h-4 w-4 mr-2" />
                      WhatsApp
                    </a>
                  </Button>
                )}
                <Button variant="secondary" onClick={handleMenuView}>
                  <ChefHat className="h-4 w-4 mr-2" />
                  View Menu
                </Button>
                <Button variant="secondary" asChild>
                  <a href={`https://maps.google.com/?q=${encodeURIComponent(restaurant.address + ', ' + restaurant.city)}`} target="_blank" onClick={handleDirectionsClick}>
                    <Navigation className="h-4 w-4 mr-2" />
                    Directions
                  </a>
                </Button>
                <Button
                  variant="secondary"
                  onClick={toggleFavorite}
                  className={isFavorited ? 'bg-red-500 hover:bg-red-600' : ''}
                >
                  <Heart className={`h-4 w-4 mr-2 ${isFavorited ? 'fill-current' : ''}`} />
                  {isFavorited ? 'Saved' : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Unclaimed Restaurant Banner */}
      {restaurant.claim_status === 'unclaimed' && (
        <div className="bg-gradient-to-r from-amber-400 to-orange-500 text-white py-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Are you the owner of this restaurant?</h3>
              <p className="text-sm opacity-90">Claim your profile to manage your listing and connect with customers</p>
            </div>
            <Link to={`/claim-restaurant/${restaurant.id}`}>
              <Button variant="secondary" className="bg-white text-orange-600 hover:bg-gray-100">
                Claim This Profile
              </Button>
            </Link>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-5 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
            <TabsTrigger value="about">About</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Restaurant Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Address</h4>
                      <p className="text-gray-700">{restaurant.address}</p>
                      <p className="text-gray-700">{restaurant.city}, {restaurant.province}</p>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Business Hours</h4>
                      <div className="text-gray-700">
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>Monday - Sunday: 11:00 AM - 10:00 PM</span>
                          {isRestaurantOpen() && (
                            <Badge className="bg-green-100 text-green-800 ml-2">Open Now</Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    {restaurant.is_halaal_certified && (
                      <>
                        <Separator />
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Halaal Certification</h4>
                          <div className="flex items-center gap-2 mb-2">
                            <Shield className="h-5 w-5 text-green-600" />
                            <span className="text-green-700 font-medium">Verified by SANHA</span>
                          </div>
                          {restaurant.halaal_certificate_expiry_date && (
                            <p className="text-sm text-gray-600">
                              Certificate valid until: {new Date(restaurant.halaal_certificate_expiry_date).toLocaleDateString()}
                            </p>
                          )}
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle>Recent Reviews</CardTitle>
                    <Button variant="outline" onClick={() => setActiveTab('reviews')}>
                      View All ({reviews.length})
                    </Button>
                  </CardHeader>
                  <CardContent>
                    {reviews.slice(0, 3).map((review) => (
                      <div key={review.id} className="border-b border-gray-100 pb-4 mb-4 last:border-b-0 last:mb-0">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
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
                              <span className="font-medium">{review.profiles?.full_name || 'Anonymous'}</span>
                              {review.profiles?.reviewer_level && (
                                <Badge variant="secondary" className="text-xs">
                                  {review.profiles.reviewer_level}
                                </Badge>
                              )}
                            </div>
                            {review.title && (
                              <h5 className="font-medium text-gray-900 mb-1">{review.title}</h5>
                            )}
                            <p className="text-gray-700 text-sm line-clamp-2">{review.content}</p>
                          </div>
                          <ReviewLikeButton reviewId={review.id} className="ml-4" />
                        </div>
                      </div>
                    ))}
                    {reviews.length === 0 && (
                      <p className="text-gray-500 text-center py-4">No reviews yet. Be the first to review!</p>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {restaurant.phone && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Phone className="h-4 w-4 text-gray-600" />
                          <span className="font-medium">Phone</span>
                        </div>
                        <a 
                          href={`tel:${restaurant.phone}`} 
                          className="text-green-600 hover:text-green-700"
                        >
                          {restaurant.phone}
                        </a>
                      </div>
                    )}

                    {restaurant.email && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Mail className="h-4 w-4 text-gray-600" />
                          <span className="font-medium">Email</span>
                        </div>
                        <a 
                          href={`mailto:${restaurant.email}`} 
                          className="text-green-600 hover:text-green-700"
                        >
                          {restaurant.email}
                        </a>
                      </div>
                    )}

                    {restaurant.website && (
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Globe className="h-4 w-4 text-gray-600" />
                          <span className="font-medium">Website</span>
                        </div>
                        <a
                          href={restaurant.website}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-green-600 hover:text-green-700"
                        >
                          Visit Website
                        </a>
                      </div>
                    )}
                  </CardContent>
                </Card>

                <StaffTipping 
                  staffMembers={staffMembers} 
                  restaurantName={restaurant?.name || ''} 
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="menu" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Menu</CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant={selectedMenuCategory === 'all' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setSelectedMenuCategory('all')}
                  >
                    All Items
                  </Button>
                  {menuCategories.map((category) => (
                    <Button
                      key={category}
                      variant={selectedMenuCategory === category ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setSelectedMenuCategory(category)}
                    >
                      {category}
                    </Button>
                  ))}
                </div>
              </CardHeader>
              <CardContent>
                {filteredMenuItems.length > 0 ? (
                  <div className="grid gap-4">
                    {filteredMenuItems.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-semibold text-gray-900">{item.name}</h4>
                              {item.spice_level && (
                                <span className="text-sm">{getSpiceLevel(item.spice_level)}</span>
                              )}
                              {item.view_count > 50 && (
                                <Badge variant="secondary" className="text-xs">
                                  <Flame className="h-3 w-3 mr-1" />
                                  Trending
                                </Badge>
                              )}
                            </div>
                            <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                            <div className="flex items-center gap-2 text-xs text-gray-500">
                              <Eye className="h-3 w-3" />
                              <span>{item.view_count} views</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="font-semibold text-lg text-green-600">
                              R{item.price.toFixed(2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Menu coming soon</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="media" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Media Gallery</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="photos" className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="photos">
                      <Camera className="h-4 w-4 mr-2" />
                      Photos ({mediaGallery.length})
                    </TabsTrigger>
                    <TabsTrigger value="videos">
                      <Video className="h-4 w-4 mr-2" />
                      Videos
                    </TabsTrigger>
                    <TabsTrigger value="tiktoks">
                      TikToks
                    </TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="photos" className="mt-6">
                    {mediaGallery.length > 0 ? (
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                        {mediaGallery.map((media, index) => (
                          <div key={media.id} className="relative group">
                            <img
                              src={media.image_url}
                              alt={media.title || `${restaurant?.name} photo ${index + 1}`}
                              className="aspect-square object-cover rounded-lg hover:opacity-80 cursor-pointer transition-opacity"
                            />
                            {media.title && (
                              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white p-2 rounded-b-lg opacity-0 group-hover:opacity-100 transition-opacity">
                                <p className="text-sm truncate">{media.title}</p>
                              </div>
                            )}
                            {media.is_featured && (
                              <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
                                Featured
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No photos available yet</p>
                        <p className="text-sm text-gray-400 mt-2">Photos uploaded during restaurant creation and approved review photos will appear here</p>
                      </div>
                    )}
                  </TabsContent>
                  
                  <TabsContent value="videos" className="mt-6">
                    <div className="text-center py-8">
                      <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No videos available yet</p>
                    </div>
                  </TabsContent>
                  
                  <TabsContent value="tiktoks" className="mt-6">
                    <div className="text-center py-8">
                      <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">No TikTok videos available yet</p>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="space-y-6">
            <Card>
              <CardHeader>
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
                                  className="w-full h-20 object-cover rounded-lg border"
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

                <div className="max-h-[600px] overflow-y-auto">
                  <div className="space-y-6">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b border-gray-100 pb-6 last:border-b-0">
                        {review.tiktok_url || (review.photos && review.photos.length > 0) ? (
                          <div className="flex gap-6 overflow-hidden">
                            {review.tiktok_url && (
                              <div className="flex-shrink-0 w-80">
                                <TikTokEmbed url={review.tiktok_url} />
                              </div>
                            )}
                            
                            <div className="flex-1 min-w-0 overflow-hidden">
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
                                      <Link 
                                        to={`/user/${review.profiles?.id || ''}`}
                                        className="font-medium text-gray-900 hover:text-green-600 truncate"
                                      >
                                        {review.profiles?.full_name || 'Anonymous'}
                                      </Link>
                                      {review.profiles?.reviewer_level && (
                                        <Badge variant="secondary" className="text-xs">
                                          {review.profiles.reviewer_level}
                                        </Badge>
                                      )}
                                    </div>
                                    {review.title && (
                                      <h4 className="font-semibold text-gray-900 mb-2 text-lg">{review.title}</h4>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-2 flex-shrink-0 ml-4">
                                    <span className="text-sm text-gray-500">
                                      {new Date(review.created_at).toLocaleDateString()}
                                    </span>
                                    <ReviewLikeButton reviewId={review.id} />
                                  </div>
                                </div>
                                
                                {review.content && (
                                  <p className="text-gray-700 leading-relaxed mb-4">{review.content}</p>
                                )}
                              </div>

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
                          <div>
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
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
                                  <Link 
                                    to={`/user/${review.profiles?.id || ''}`}
                                    className="font-medium text-gray-900 hover:text-green-600"
                                  >
                                    {review.profiles?.full_name || 'Anonymous'}
                                  </Link>
                                  {review.profiles?.reviewer_level && (
                                    <Badge variant="secondary" className="text-xs">
                                      {review.profiles.reviewer_level}
                                    </Badge>
                                  )}
                                </div>
                                {review.title && (
                                  <h4 className="font-medium text-gray-900 mb-1">{review.title}</h4>
                                )}
                                {review.content && (
                                  <p className="text-gray-700 mb-3">{review.content}</p>
                                )}
                              </div>
                              <div className="flex items-start gap-2 ml-4">
                                <span className="text-sm text-gray-500">
                                  {new Date(review.created_at).toLocaleDateString()}
                                </span>
                                <ReviewLikeButton reviewId={review.id} />
                              </div>
                            </div>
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
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="about" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>About {restaurant.name}</CardTitle>
              </CardHeader>
              <CardContent>
                {restaurant.description ? (
                  <p className="text-gray-700 leading-relaxed">{restaurant.description}</p>
                ) : (
                  <div className="text-center py-8">
                    <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">Restaurant story coming soon</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Circular Burger Menu */}
        <div className="fixed bottom-6 right-6 z-50">
          <Drawer>
            <DrawerTrigger asChild>
              <Button 
                size="icon"
                className="w-14 h-14 rounded-full shadow-lg bg-green-600/80 hover:bg-green-700/80 backdrop-blur-sm"
              >
                <Menu className="h-6 w-6" />
              </Button>
            </DrawerTrigger>
            <DrawerContent className="h-auto max-h-[50vh] max-w-xs ml-auto mr-6 bg-white/90 backdrop-blur-sm">
              <div className="p-6 space-y-3">
                <Button 
                  className="w-full justify-start" 
                  onClick={() => setShowReviewForm(true)}
                >
                  <Star className="h-4 w-4 mr-2" />
                  Leave a Review
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start" 
                  onClick={handleShareRestaurant}
                >
                  <Share2 className="h-4 w-4 mr-2" />
                  Share Restaurant
                </Button>
                {restaurant?.website && (
                  <Button 
                    variant="outline" 
                    className="w-full justify-start" 
                    asChild
                  >
                    <a href={restaurant.website} target="_blank" onClick={handleWebsiteClick}>
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Visit Website
                    </a>
                  </Button>
                )}
              </div>
            </DrawerContent>
          </Drawer>
        </div>
      </div>
    </div>
  );
};

export default RestaurantDetails;
