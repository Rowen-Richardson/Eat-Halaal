import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { MapPin, Phone, Mail, Globe } from 'lucide-react';
import GooglePlacesSearch from '@/components/GooglePlacesSearch';
import MultiSelectDropdown from '@/components/MultiSelectDropdown';

type RestaurantType = 'casual_dining' | 'fast_food' | 'fine_dining' | 'takeaway' | 'cafe' | 'bakery' | 'food_truck';

interface RestaurantData {
  name: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  phone: string;
  email: string;
  website: string;
  description: string;
  restaurant_type: RestaurantType;
  cuisine_type: string;
  price_range: string;
}

const restaurantTypeOptions = [
  { value: 'casual_dining', label: 'Casual Dining' },
  { value: 'fast_food', label: 'Fast Food' },
  { value: 'fine_dining', label: 'Fine Dining' },
  { value: 'takeaway', label: 'Takeaway' },
  { value: 'cafe', label: 'Café' },
  { value: 'bakery', label: 'Bakery' },
  { value: 'food_truck', label: 'Food Truck' }
];

const cuisineTypeOptions = [
  { value: 'south_african', label: 'South African' },
  { value: 'indian', label: 'Indian' },
  { value: 'pakistani', label: 'Pakistani' },
  { value: 'turkish', label: 'Turkish' },
  { value: 'lebanese', label: 'Lebanese' },
  { value: 'moroccan', label: 'Moroccan' },
  { value: 'mediterranean', label: 'Mediterranean' },
  { value: 'middle_eastern', label: 'Middle Eastern' },
  { value: 'malaysian', label: 'Malaysian' },
  { value: 'indonesian', label: 'Indonesian' },
  { value: 'thai', label: 'Thai' },
  { value: 'chinese', label: 'Chinese' },
  { value: 'japanese', label: 'Japanese' },
  { value: 'korean', label: 'Korean' },
  { value: 'italian', label: 'Italian' },
  { value: 'french', label: 'French' },
  { value: 'american', label: 'American' },
  { value: 'mexican', label: 'Mexican' },
  { value: 'african', label: 'African' },
  { value: 'fusion', label: 'Fusion' }
];

const AddRestaurant = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedCuisineTypes, setSelectedCuisineTypes] = useState<string[]>([]);
  const [selectedRestaurantTypes, setSelectedRestaurantTypes] = useState<string[]>([]);
  const [showManualForm, setShowManualForm] = useState(false);
  const [formData, setFormData] = useState<RestaurantData>({
    name: '',
    address: '',
    city: '',
    province: 'Western Cape',
    postal_code: '',
    phone: '',
    email: '',
    website: '',
    description: '',
    restaurant_type: 'casual_dining',
    cuisine_type: '',
    price_range: 'R'
  });

  const handlePlaceSelect = (place: any) => {
    setFormData(prev => ({
      ...prev,
      name: place.name || prev.name,
      address: place.address || prev.address,
      city: place.city || prev.city,
      province: place.province || prev.province,
      postal_code: place.postal_code || prev.postal_code,
      phone: place.phone || prev.phone,
      website: place.website || prev.website
    }));
    setShowManualForm(true);
  };

  const handleManualEntry = () => {
    setShowManualForm(true);
  };

  const handleInputChange = (field: keyof RestaurantData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('You must be logged in to add a restaurant');
      return;
    }

    setLoading(true);

    try {
      // Prepare the data for insertion
      const restaurantData = {
        ...formData,
        restaurant_type: selectedRestaurantTypes[0] as RestaurantType || formData.restaurant_type,
        cuisine_type: selectedCuisineTypes.join(',') || formData.cuisine_type,
        owner_id: user.id
      };

      const { data, error } = await supabase
        .from('restaurants')
        .insert([restaurantData])
        .select()
        .single();

      if (error) throw error;

      toast.success('Restaurant added successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error adding restaurant:', error);
      toast.error('Failed to add restaurant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Add New Restaurant</h1>
          <p className="text-gray-600 mt-2">Search for your restaurant on Google or add details manually</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Restaurant Information</CardTitle>
          </CardHeader>
          <CardContent>
            {!showManualForm ? (
              <div className="space-y-6">
                {/* Google Places Search */}
                <div>
                  <Label>Search for Restaurant</Label>
                  <GooglePlacesSearch 
                    onPlaceSelect={handlePlaceSelect} 
                    onManualEntry={handleManualEntry}
                  />
                  <p className="text-sm text-gray-500 mt-1">
                    Search for your restaurant to auto-fill details, or add manually
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name">Restaurant Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      required
                    />
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>

                {/* Restaurant & Cuisine Types */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label>Restaurant Type *</Label>
                    <MultiSelectDropdown
                      options={restaurantTypeOptions}
                      selectedValues={selectedRestaurantTypes}
                      onSelectionChange={setSelectedRestaurantTypes}
                      placeholder="Select restaurant types..."
                      searchPlaceholder="Search restaurant types..."
                    />
                  </div>

                  <div>
                    <Label>Cuisine Type</Label>
                    <MultiSelectDropdown
                      options={cuisineTypeOptions}
                      selectedValues={selectedCuisineTypes}
                      onSelectionChange={setSelectedCuisineTypes}
                      placeholder="Select cuisine types..."
                      searchPlaceholder="Search cuisine types..."
                    />
                  </div>
                </div>

                {/* Location Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Location Details
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="md:col-span-2">
                      <Label htmlFor="address">Street Address *</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => handleInputChange('address', e.target.value)}
                        required
                      />
                    </div>

                    <div>
                      <Label htmlFor="city">City *</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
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
                          <SelectItem value="Western Cape">Western Cape</SelectItem>
                          <SelectItem value="Eastern Cape">Eastern Cape</SelectItem>
                          <SelectItem value="Northern Cape">Northern Cape</SelectItem>
                          <SelectItem value="Free State">Free State</SelectItem>
                          <SelectItem value="KwaZulu-Natal">KwaZulu-Natal</SelectItem>
                          <SelectItem value="North West">North West</SelectItem>
                          <SelectItem value="Gauteng">Gauteng</SelectItem>
                          <SelectItem value="Mpumalanga">Mpumalanga</SelectItem>
                          <SelectItem value="Limpopo">Limpopo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="postal_code">Postal Code</Label>
                      <Input
                        id="postal_code"
                        value={formData.postal_code}
                        onChange={(e) => handleInputChange('postal_code', e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="price_range">Price Range</Label>
                      <Select value={formData.price_range} onValueChange={(value) => handleInputChange('price_range', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select price range" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="R">Budget Friendly (R)</SelectItem>
                          <SelectItem value="RR">Moderate (RR)</SelectItem>
                          <SelectItem value="RRR">Expensive (RRR)</SelectItem>
                          <SelectItem value="RRRR">Very Expensive (RRRR)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold">Contact Information</h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleInputChange('phone', e.target.value)}
                          className="pl-10"
                          placeholder="+27 XX XXX XXXX"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="email">Email</Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleInputChange('email', e.target.value)}
                          className="pl-10"
                          placeholder="restaurant@example.com"
                        />
                      </div>
                    </div>

                    <div className="md:col-span-2">
                      <Label htmlFor="website">Website</Label>
                      <div className="relative">
                        <Globe className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                        <Input
                          id="website"
                          type="url"
                          value={formData.website}
                          onChange={(e) => handleInputChange('website', e.target.value)}
                          className="pl-10"
                          placeholder="https://www.restaurant.com"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/dashboard')}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={loading}
                    className="flex-1 gradient-halaal text-white"
                  >
                    {loading ? 'Adding Restaurant...' : 'Add Restaurant'}
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AddRestaurant;
