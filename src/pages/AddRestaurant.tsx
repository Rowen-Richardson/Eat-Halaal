import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import Header from '@/components/Header';
import DuplicateRestaurantDialog from '@/components/DuplicateRestaurantDialog';
import { checkForDuplicateRestaurant } from '@/utils/duplicateDetection';
import { MapPin, Phone, Globe, Clock, Upload } from 'lucide-react';

type RestaurantType = 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck';

const AddRestaurant = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [duplicateRestaurant, setDuplicateRestaurant] = useState<any>(null);
  const [pendingSubmission, setPendingSubmission] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    province: '',
    postal_code: '',
    phone: '',
    email: '',
    website: '',
    restaurant_type: '' as RestaurantType | '',
    cuisine_type: '',
    price_range: '',
    instagram: '',
    facebook: '',
    tiktok: ''
  });

  const restaurantTypes = [
    { value: 'casual_dining' as const, label: 'Casual Dining' },
    { value: 'fast_food' as const, label: 'Fast Food' },
    { value: 'fine_dining' as const, label: 'Fine Dining' },
    { value: 'takeaway' as const, label: 'Takeaway' },
    { value: 'cafe' as const, label: 'Cafe' },
    { value: 'bakery' as const, label: 'Bakery' },
    { value: 'food_truck' as const, label: 'Food Truck' }
  ];

  const provinces = [
    'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 
    'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape'
  ];

  const priceRanges = ['R', 'RR', 'RRR', 'RRRR'];

  const cuisineTypes = [
    'South African', 'Indian', 'Pakistani', 'Middle Eastern', 'Mediterranean',
    'Turkish', 'Lebanese', 'Moroccan', 'Ethiopian', 'Malaysian', 'Thai',
    'Chinese', 'Italian', 'Mexican', 'American', 'Fusion', 'Other'
  ];

  const submitRestaurant = async () => {
    try {
      console.log('Submitting restaurant:', formData);
      
      const { error } = await supabase
        .from('restaurants')
        .insert({
          ...formData,
          restaurant_type: formData.restaurant_type as RestaurantType,
          owner_id: user.id
        });

      if (error) {
        console.error('Error adding restaurant:', error);
        toast.error('Failed to add restaurant. Please try again.');
      } else {
        toast.success('Restaurant added successfully! It will be reviewed before going live.');
        navigate('/restaurants');
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
      setPendingSubmission(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to add a restaurant');
      navigate('/auth');
      return;
    }

    if (!formData.name || !formData.address || !formData.city || !formData.province || !formData.restaurant_type) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      console.log('Starting duplicate check...');
      
      // Check for duplicates first (unless user already chose to continue)
      if (!pendingSubmission) {
        const duplicateCheck = await checkForDuplicateRestaurant(
          formData.name,
          formData.address,
          formData.city,
          formData.province
        );

        console.log('Duplicate check result:', duplicateCheck);

        if (duplicateCheck.isDuplicate) {
          setDuplicateRestaurant(duplicateCheck.existingRestaurant);
          setDuplicateDialogOpen(true);
          setLoading(false);
          return;
        }
      }

      // If no duplicates or user chose to continue anyway, submit the restaurant
      await submitRestaurant();

    } catch (error) {
      console.error('Error during submission:', error);
      toast.error('An unexpected error occurred');
      setLoading(false);
    }
  };

  const handleContinueWithDuplicate = () => {
    console.log('User chose to continue with potential duplicate');
    setDuplicateDialogOpen(false);
    setPendingSubmission(true);
    submitRestaurant();
  };

  const handleCloseDuplicateDialog = () => {
    console.log('User cancelled duplicate submission');
    setDuplicateDialogOpen(false);
    setDuplicateRestaurant(null);
    setLoading(false);
    setPendingSubmission(false);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle className="text-center">Sign In Required</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <p className="text-gray-600 mb-4">You need to sign in to add a restaurant.</p>
              <Button onClick={() => navigate('/auth')} className="w-full">
                Sign In
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      {/* Header */}
      <div className="bg-gradient-to-br from-green-600 to-green-700 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold mb-4">Add Your Restaurant</h1>
          <p className="text-xl text-green-100">Join the Eat Halaal community and reach more customers</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="name">Restaurant Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter restaurant name"
                  required
                />
              </div>
              
              <div className="md:col-span-2">
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="Describe your restaurant..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="restaurant_type">Restaurant Type *</Label>
                <Select value={formData.restaurant_type} onValueChange={(value: RestaurantType) => handleInputChange('restaurant_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {restaurantTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="cuisine_type">Cuisine Type</Label>
                <Select value={formData.cuisine_type} onValueChange={(value) => handleInputChange('cuisine_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select cuisine" />
                  </SelectTrigger>
                  <SelectContent>
                    {cuisineTypes.map(cuisine => (
                      <SelectItem key={cuisine} value={cuisine}>
                        {cuisine}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="price_range">Price Range</Label>
                <Select value={formData.price_range} onValueChange={(value) => handleInputChange('price_range', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select price range" />
                  </SelectTrigger>
                  <SelectContent>
                    {priceRanges.map(range => (
                      <SelectItem key={range} value={range}>
                        {range} - {range === 'R' ? 'Budget' : range === 'RR' ? 'Moderate' : range === 'RRR' ? 'Expensive' : 'Very Expensive'}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Location
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <Label htmlFor="address">Address *</Label>
                <Input
                  id="address"
                  value={formData.address}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                  placeholder="Enter street address"
                  required
                />
              </div>

              <div>
                <Label htmlFor="city">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder="Enter city"
                  required
                />
              </div>

              <div>
                <Label htmlFor="province">Province *</Label>
                <Select value={formData.province} onValueChange={(value) => handleInputChange('province', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent>
                    {provinces.map(province => (
                      <SelectItem key={province} value={province}>
                        {province}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="postal_code">Postal Code</Label>
                <Input
                  id="postal_code"
                  value={formData.postal_code}
                  onChange={(e) => handleInputChange('postal_code', e.target.value)}
                  placeholder="Enter postal code"
                />
              </div>
            </CardContent>
          </Card>

          {/* Contact Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Phone className="h-5 w-5" />
                Contact Information
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="+27 xx xxx xxxx"
                />
              </div>

              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="restaurant@example.com"
                />
              </div>

              <div className="md:col-span-2">
                <Label htmlFor="website">Website</Label>
                <Input
                  id="website"
                  value={formData.website}
                  onChange={(e) => handleInputChange('website', e.target.value)}
                  placeholder="https://yourrestaurant.com"
                />
              </div>
            </CardContent>
          </Card>

          {/* Social Media */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Social Media
              </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="instagram">Instagram</Label>
                <Input
                  id="instagram"
                  value={formData.instagram}
                  onChange={(e) => handleInputChange('instagram', e.target.value)}
                  placeholder="@yourrestaurant"
                />
              </div>

              <div>
                <Label htmlFor="facebook">Facebook</Label>
                <Input
                  id="facebook"
                  value={formData.facebook}
                  onChange={(e) => handleInputChange('facebook', e.target.value)}
                  placeholder="facebook.com/yourrestaurant"
                />
              </div>

              <div>
                <Label htmlFor="tiktok">TikTok</Label>
                <Input
                  id="tiktok"
                  value={formData.tiktok}
                  onChange={(e) => handleInputChange('tiktok', e.target.value)}
                  placeholder="@yourrestaurant"
                />
              </div>
            </CardContent>
          </Card>

          {/* Submit */}
          <div className="flex gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/restaurants')}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
            >
              {loading ? 'Checking for duplicates...' : 'Add Restaurant'}
            </Button>
          </div>
        </form>
      </div>

      <DuplicateRestaurantDialog
        isOpen={duplicateDialogOpen}
        onClose={handleCloseDuplicateDialog}
        onContinue={handleContinueWithDuplicate}
        existingRestaurant={duplicateRestaurant}
      />
    </div>
  );
};

export default AddRestaurant;
