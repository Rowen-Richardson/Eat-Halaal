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
import GooglePlacesSearch from '@/components/GooglePlacesSearch';
import MultiSelectDropdown from '@/components/MultiSelectDropdown';

type RestaurantType = 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck' | 'buffet' | 'food_court' | 'catering';

const AddRestaurant = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [duplicateRestaurant, setDuplicateRestaurant] = useState<any>(null);
  const [pendingSubmission, setPendingSubmission] = useState(false);
  const [showManualForm, setShowManualForm] = useState(false);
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
    restaurant_type: [] as string[],
    cuisine_type: [] as string[],
    price_range: '',
    instagram: '',
    facebook: '',
    tiktok: ''
  });

  const restaurantTypes = [
    { value: 'casual_dining', label: 'Casual Dining' },
    { value: 'fast_food', label: 'Fast Food' },
    { value: 'fine_dining', label: 'Fine Dining' },
    { value: 'takeaway', label: 'Takeaway' },
    { value: 'cafe', label: 'Cafe' },
    { value: 'bakery', label: 'Bakery' },
    { value: 'food_truck', label: 'Food Truck' },
    { value: 'buffet', label: 'Buffet' },
    { value: 'food_court', label: 'Food Court' },
    { value: 'catering', label: 'Catering' }
  ];

  const cuisineTypes = [
    { value: 'south_african', label: 'South African' },
    { value: 'indian', label: 'Indian' },
    { value: 'pakistani', label: 'Pakistani' },
    { value: 'middle_eastern', label: 'Middle Eastern' },
    { value: 'mediterranean', label: 'Mediterranean' },
    { value: 'turkish', label: 'Turkish' },
    { value: 'lebanese', label: 'Lebanese' },
    { value: 'moroccan', label: 'Moroccan' },
    { value: 'ethiopian', label: 'Ethiopian' },
    { value: 'malaysian', label: 'Malaysian' },
    { value: 'thai', label: 'Thai' },
    { value: 'chinese', label: 'Chinese' },
    { value: 'italian', label: 'Italian' },
    { value: 'mexican', label: 'Mexican' },
    { value: 'american', label: 'American' },
    { value: 'fusion', label: 'Fusion' },
    { value: 'seafood', label: 'Seafood' },
    { value: 'steakhouse', label: 'Steakhouse' },
    { value: 'vegetarian', label: 'Vegetarian' },
    { value: 'vegan', label: 'Vegan' },
    { value: 'halaal', label: 'Halaal' },
    { value: 'kosher', label: 'Kosher' },
    { value: 'other', label: 'Other' }
  ];

  const provinces = [
    'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 
    'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape'
  ];

  const priceRanges = ['R', 'RR', 'RRR', 'RRRR'];

  const handlePlaceSelect = (place: any) => {
    console.log('Selected place:', place);
    
    // Auto-populate form with Google Places data
    const addressParts = place.formatted_address.split(', ');
    const city = addressParts[addressParts.length - 3] || '';
    const province = addressParts[addressParts.length - 2] || '';
    
    setFormData(prev => ({
      ...prev,
      name: place.name,
      address: addressParts.slice(0, -2).join(', '),
      city: city,
      province: provinces.find(p => province.includes(p)) || '',
      phone: place.formatted_phone_number || '',
      website: place.website || '',
      // You could also auto-detect restaurant type and cuisine from place.types
    }));
    
    setShowManualForm(true);
    toast.success('Restaurant details auto-populated from Google!');
  };

  const handleManualEntry = () => {
    setShowManualForm(true);
  };

  const submitRestaurant = async () => {
    try {
      console.log('Submitting restaurant:', formData);
      
      const { error } = await supabase
        .from('restaurants')
        .insert({
          ...formData,
          restaurant_type: formData.restaurant_type[0] as RestaurantType, // For now, use first selection
          cuisine_type: formData.cuisine_type.join(', '), // Join multiple cuisines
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

    if (!formData.name || !formData.address || !formData.city || !formData.province || formData.restaurant_type.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      console.log('Starting duplicate check...');
      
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

  const handleInputChange = (field: string, value: any) => {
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
        {!showManualForm ? (
          <Card>
            <CardContent className="p-8">
              <GooglePlacesSearch
                onPlaceSelect={handlePlaceSelect}
                onManualEntry={handleManualEntry}
              />
            </CardContent>
          </Card>
        ) : (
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

                <div className="md:col-span-2">
                  <Label htmlFor="restaurant_type">Restaurant Type * (can select multiple)</Label>
                  <MultiSelectDropdown
                    options={restaurantTypes}
                    selectedValues={formData.restaurant_type}
                    onSelectionChange={(values) => handleInputChange('restaurant_type', values)}
                    placeholder="Select restaurant types..."
                    searchPlaceholder="Search restaurant types..."
                  />
                </div>

                <div className="md:col-span-2">
                  <Label htmlFor="cuisine_type">Cuisine Type (can select multiple)</Label>
                  <MultiSelectDropdown
                    options={cuisineTypes}
                    selectedValues={formData.cuisine_type}
                    onSelectionChange={(values) => handleInputChange('cuisine_type', values)}
                    placeholder="Select cuisine types..."
                    searchPlaceholder="Search cuisine types..."
                  />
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
                onClick={() => {
                  setShowManualForm(false);
                  setFormData({
                    name: '',
                    description: '',
                    address: '',
                    city: '',
                    province: '',
                    postal_code: '',
                    phone: '',
                    email: '',
                    website: '',
                    restaurant_type: [],
                    cuisine_type: [],
                    price_range: '',
                    instagram: '',
                    facebook: '',
                    tiktok: ''
                  });
                }}
                className="flex-1"
              >
                Back to Search
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              >
                {loading ? 'Adding Restaurant...' : 'Add Restaurant'}
              </Button>
            </div>
          </form>
        )}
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
