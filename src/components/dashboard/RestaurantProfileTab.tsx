import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { 
  Upload, 
  Camera, 
  MapPin, 
  Clock, 
  Phone, 
  Mail, 
  Globe, 
  Instagram, 
  Facebook,
  CheckCircle,
  AlertCircle,
  Truck,
  Store
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface RestaurantProfileTabProps {
  restaurant: any;
}

const RestaurantProfileTab = ({ restaurant }: RestaurantProfileTabProps) => {
  const [loading, setLoading] = useState(false);
  const [profileData, setProfileData] = useState({
    name: restaurant?.name || '',
    description: restaurant?.description || '',
    address: restaurant?.address || '',
    city: restaurant?.city || '',
    province: restaurant?.province || '',
    postal_code: restaurant?.postal_code || '',
    phone: restaurant?.phone || '',
    email: restaurant?.email || '',
    website: restaurant?.website || '',
    instagram: restaurant?.instagram || '',
    facebook: restaurant?.facebook || '',
    tiktok: restaurant?.tiktok || '',
    cuisine_type: restaurant?.cuisine_type || '',
    price_range: restaurant?.price_range || '$',
    restaurant_type: restaurant?.restaurant_type || 'casual_dining'
  });

  const [operatingHours, setOperatingHours] = useState(
    restaurant?.opening_hours || {
      monday: { open: '09:00', close: '22:00', closed: false },
      tuesday: { open: '09:00', close: '22:00', closed: false },
      wednesday: { open: '09:00', close: '22:00', closed: false },
      thursday: { open: '09:00', close: '22:00', closed: false },
      friday: { open: '09:00', close: '22:00', closed: false },
      saturday: { open: '09:00', close: '22:00', closed: false },
      sunday: { open: '09:00', close: '22:00', closed: false }
    }
  );

  const [deliveryOptions, setDeliveryOptions] = useState(
    restaurant?.delivery_services || []
  );

  const [logoUrl, setLogoUrl] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [certificateUrl, setCertificateUrl] = useState(restaurant?.halaal_certificate_url || '');

  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const deliveryServices = ['Mr D Food', 'Uber Eats', 'Bolt Food', 'Pickup Only'];
  const restaurantTypes = [
    { value: 'fast_food', label: 'Fast Food' },
    { value: 'casual_dining', label: 'Casual Dining' },
    { value: 'fine_dining', label: 'Fine Dining' },
    { value: 'cafe', label: 'Café' },
    { value: 'bakery', label: 'Bakery' },
    { value: 'food_truck', label: 'Food Truck' }
  ];

  const priceRanges = [
    { value: 'R', label: 'R - Budget (Under R100)' },
    { value: 'RR', label: 'RR - Moderate (R100-R200)' },
    { value: 'RRR', label: 'RRR - Expensive (R200-R400)' },
    { value: 'RRRR', label: 'RRRR - Very Expensive (R400+)' }
  ];

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const updateData = {
        ...profileData,
        opening_hours: operatingHours,
        delivery_services: deliveryOptions,
        halaal_certificate_url: certificateUrl
      };

      const { error } = await supabase
        .from('restaurants')
        .update(updateData)
        .eq('id', restaurant.id);

      if (error) throw error;
      toast.success('Restaurant profile updated successfully');
      
      // Refresh the page to reflect changes
      window.location.reload();
    } catch (error) {
      console.error('Error updating restaurant:', error);
      toast.error('Failed to update restaurant profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File, type: 'logo' | 'cover' | 'certificate') => {
    try {
      // Create a simple file URL for demo purposes
      const fileUrl = URL.createObjectURL(file);
      
      if (type === 'logo') {
        setLogoUrl(fileUrl);
        // Update restaurant logo in database
        await supabase
          .from('restaurants')
          .update({ logo_url: fileUrl })
          .eq('id', restaurant.id);
      }
      if (type === 'cover') {
        setCoverImageUrl(fileUrl);
        // Update restaurant cover image in database
        await supabase
          .from('restaurants')
          .update({ cover_image_url: fileUrl })
          .eq('id', restaurant.id);
      }
      if (type === 'certificate') {
        setCertificateUrl(fileUrl);
        // Update halaal certificate and set certified status
        await supabase
          .from('restaurants')
          .update({ 
            halaal_certificate_url: fileUrl,
            is_halaal_certified: true,
            halaal_certificate_expiry_date: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0] // 1 year from now
          })
          .eq('id', restaurant.id);
      }
      
      toast.success(`${type} uploaded successfully`);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error(`Failed to upload ${type}`);
    }
  };

  const handleHoursChange = (day: string, field: string, value: string | boolean) => {
    setOperatingHours(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value
      }
    }));
  };

  const toggleDeliveryService = (service: string) => {
    setDeliveryOptions(prev => 
      prev.includes(service) 
        ? prev.filter(s => s !== service)
        : [...prev, service]
    );
  };

  useEffect(() => {
    if (restaurant?.halaal_certificate_expiry_date) {
      const expiryDate = new Date(restaurant.halaal_certificate_expiry_date);
      const today = new Date();
      
      if (expiryDate < today && restaurant.is_halaal_certified) {
        // Certificate expired, update database
        supabase
          .from('restaurants')
          .update({ is_halaal_certified: false })
          .eq('id', restaurant.id)
          .then(() => {
            toast.warning('Halaal certificate has expired. Please upload a new certificate.');
          });
      }
    }
  }, [restaurant]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">{restaurant?.name} Profile</h2>
        <p className="text-gray-600">Update your restaurant information and settings</p>
      </div>

      {/* Verification Status */}
      <Card className={restaurant?.is_verified ? 'border-green-200 bg-green-50' : 'border-orange-200 bg-orange-50'}>
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            {restaurant?.is_verified ? (
              <>
                <CheckCircle className="h-5 w-5 text-green-600" />
                <div>
                  <p className="font-medium text-green-900">✅ Verified via Halaal Foundation</p>
                  <p className="text-sm text-green-700">Your restaurant is verified and Halaal certified</p>
                </div>
              </>
            ) : (
              <>
                <AlertCircle className="h-5 w-5 text-orange-600" />
                <div>
                  <p className="font-medium text-orange-900">Verification Pending</p>
                  <p className="text-sm text-orange-700">Upload your Halaal certificate to get verified</p>
                </div>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle>Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="name">Restaurant Name</Label>
              <Input
                id="name"
                value={profileData.name}
                onChange={(e) => setProfileData({...profileData, name: e.target.value})}
              />
            </div>
            
            <div>
              <Label htmlFor="cuisine_type">Cuisine Type</Label>
              <Input
                id="cuisine_type"
                value={profileData.cuisine_type}
                onChange={(e) => setProfileData({...profileData, cuisine_type: e.target.value})}
                placeholder="e.g., Indian, Italian, Chinese"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Restaurant Description</Label>
            <Textarea
              id="description"
              value={profileData.description}
              onChange={(e) => setProfileData({...profileData, description: e.target.value})}
              placeholder="Describe your restaurant, ambiance, and specialties..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="restaurant_type">Restaurant Type</Label>
              <Select value={profileData.restaurant_type} onValueChange={(value) => setProfileData({...profileData, restaurant_type: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {restaurantTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="price_range">Price Range</Label>
              <Select value={profileData.price_range} onValueChange={(value) => setProfileData({...profileData, price_range: value})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {priceRanges.map((range) => (
                    <SelectItem key={range.value} value={range.value}>
                      {range.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle>Restaurant Images</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Logo</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo" className="w-20 h-20 mx-auto rounded object-cover" />
                ) : (
                  <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                )}
                <p className="text-sm text-gray-600 mb-2">Upload your restaurant logo</p>
                <Button variant="outline" size="sm" onClick={() => document.getElementById('logo-upload')?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Choose File
                </Button>
                <input
                  id="logo-upload"
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'logo')}
                />
              </div>
            </div>
            
            <div>
              <Label>Cover Image</Label>
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                {coverImageUrl ? (
                  <img src={coverImageUrl} alt="Cover" className="w-full h-20 mx-auto rounded object-cover" />
                ) : (
                  <Camera className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                )}
                <p className="text-sm text-gray-600 mb-2">Upload a cover image</p>
                <Button variant="outline" size="sm" onClick={() => document.getElementById('cover-upload')?.click()}>
                  <Upload className="h-4 w-4 mr-2" />
                  Choose File
                </Button>
                <input
                  id="cover-upload"
                  type="file"
                  hidden
                  accept="image/*"
                  onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'cover')}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card>
        <CardHeader>
          <CardTitle>Contact Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                value={profileData.phone}
                onChange={(e) => setProfileData({...profileData, phone: e.target.value})}
                placeholder="+27 11 123 4567"
              />
            </div>
            
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={profileData.email}
                onChange={(e) => setProfileData({...profileData, email: e.target.value})}
                placeholder="info@restaurant.com"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="address">Street Address</Label>
            <Input
              id="address"
              value={profileData.address}
              onChange={(e) => setProfileData({...profileData, address: e.target.value})}
              placeholder="123 Main Street"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={profileData.city}
                onChange={(e) => setProfileData({...profileData, city: e.target.value})}
                placeholder="Johannesburg"
              />
            </div>
            
            <div>
              <Label htmlFor="province">Province</Label>
              <Input
                id="province"
                value={profileData.province}
                onChange={(e) => setProfileData({...profileData, province: e.target.value})}
                placeholder="Gauteng"
              />
            </div>
            
            <div>
              <Label htmlFor="postal_code">Postal Code</Label>
              <Input
                id="postal_code"
                value={profileData.postal_code}
                onChange={(e) => setProfileData({...profileData, postal_code: e.target.value})}
                placeholder="2000"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Operating Hours */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5" />
            Operating Hours
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {daysOfWeek.map((day) => (
              <div key={day} className="flex items-center space-x-4">
                <div className="w-24">
                  <Label className="capitalize">{day}</Label>
                </div>
                
                <Switch
                  checked={!operatingHours[day]?.closed}
                  onCheckedChange={(checked) => handleHoursChange(day, 'closed', !checked)}
                />
                
                {!operatingHours[day]?.closed && (
                  <>
                    <Input
                      type="time"
                      value={operatingHours[day]?.open || '09:00'}
                      onChange={(e) => handleHoursChange(day, 'open', e.target.value)}
                      className="w-32"
                    />
                    <span>to</span>
                    <Input
                      type="time"
                      value={operatingHours[day]?.close || '22:00'}
                      onChange={(e) => handleHoursChange(day, 'close', e.target.value)}
                      className="w-32"
                    />
                  </>
                )}
                
                {operatingHours[day]?.closed && (
                  <span className="text-gray-500">Closed</span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Delivery Options */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Truck className="h-5 w-5" />
            Delivery Options
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {deliveryServices.map((service) => (
              <div key={service} className="flex items-center space-x-2">
                <Switch
                  checked={deliveryOptions.includes(service)}
                  onCheckedChange={() => toggleDeliveryService(service)}
                />
                <Label>{service}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Social Media Links */}
      <Card>
        <CardHeader>
          <CardTitle>Social Media & Website</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              value={profileData.website}
              onChange={(e) => setProfileData({...profileData, website: e.target.value})}
              placeholder="https://www.yourrestaurant.com"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="instagram">Instagram</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  <Instagram className="h-4 w-4" />
                </span>
                <Input
                  id="instagram"
                  className="rounded-l-none"
                  value={profileData.instagram}
                  onChange={(e) => setProfileData({...profileData, instagram: e.target.value})}
                  placeholder="@yourrestaurant"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="facebook">Facebook</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  <Facebook className="h-4 w-4" />
                </span>
                <Input
                  id="facebook"
                  className="rounded-l-none"
                  value={profileData.facebook}
                  onChange={(e) => setProfileData({...profileData, facebook: e.target.value})}
                  placeholder="facebook.com/yourrestaurant"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="tiktok">TikTok</Label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  📱
                </span>
                <Input
                  id="tiktok"
                  className="rounded-l-none"
                  value={profileData.tiktok}
                  onChange={(e) => setProfileData({...profileData, tiktok: e.target.value})}
                  placeholder="@yourrestaurant"
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Halaal Certificate */}
      <Card>
        <CardHeader>
          <CardTitle>📤 Halaal Certificate</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {restaurant?.halaal_certificate_expiry_date && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  Certificate expires: {new Date(restaurant.halaal_certificate_expiry_date).toLocaleDateString()}
                  {new Date(restaurant.halaal_certificate_expiry_date) < new Date() && (
                    <span className="text-red-600 font-semibold"> - EXPIRED</span>
                  )}
                </p>
              </div>
            )}
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              {certificateUrl ? (
                <div>
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-2" />
                  <p className="text-sm text-green-600 mb-2">Certificate uploaded</p>
                  <Button variant="outline" size="sm" onClick={() => document.getElementById('cert-upload')?.click()}>
                    Update Certificate
                  </Button>
                </div>
              ) : (
                <div>
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-2">Upload your Halaal certificate</p>
                  <Button variant="outline" size="sm" onClick={() => document.getElementById('cert-upload')?.click()}>
                    Choose File
                  </Button>
                </div>
              )}
              <input
                id="cert-upload"
                type="file"
                hidden
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'certificate')}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button onClick={handleSaveProfile} disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default RestaurantProfileTab;
