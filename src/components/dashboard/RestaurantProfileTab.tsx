import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Upload, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

interface RestaurantProfileTabProps {
  restaurant: any;
}

const RestaurantProfileTab = ({ restaurant }: RestaurantProfileTabProps) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: restaurant?.name || '',
    description: restaurant?.description || '',
    address: restaurant?.address || '',
    city: restaurant?.city || '',
    province: restaurant?.province || '',
    phone: restaurant?.phone || '',
    email: restaurant?.email || '',
    website: restaurant?.website || '',
    cuisine_type: restaurant?.cuisine_type || '',
    price_range: restaurant?.price_range || '',
    restaurant_type: restaurant?.restaurant_type || '',
    opening_hours: restaurant?.opening_hours || {}
  });

  const [certificateExpiry, setCertificateExpiry] = useState<Date | undefined>(
    restaurant?.halaal_certificate_expiry_date ? new Date(restaurant.halaal_certificate_expiry_date) : undefined
  );
  const [loading, setLoading] = useState(false);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  // Check if certificate is expired
  const isCertificateExpired = certificateExpiry && certificateExpiry < new Date();

  // Auto-update halaal certification status based on expiry date
  useEffect(() => {
    if (certificateExpiry) {
      const isExpired = certificateExpiry < new Date();
      if (restaurant?.is_halaal_certified && isExpired) {
        // Auto-disable certification if expired
        updateHalaalStatus(false);
      } else if (!restaurant?.is_halaal_certified && !isExpired) {
        // Auto-enable certification if not expired and has certificate
        updateHalaalStatus(true);
      }
    }
  }, [certificateExpiry, restaurant?.is_halaal_certified]);

  const updateHalaalStatus = async (status: boolean) => {
    try {
      const { error } = await supabase
        .from('restaurants')
        .update({ is_halaal_certified: status })
        .eq('id', restaurant.id);

      if (error) throw error;
      
      toast.success(`Halaal certification ${status ? 'enabled' : 'disabled'} automatically`);
    } catch (error) {
      console.error('Error updating halaal status:', error);
    }
  };

  const handleSaveProfile = async () => {
    setLoading(true);
    try {
      const updates = {
        ...formData,
        halaal_certificate_expiry_date: certificateExpiry?.toISOString().split('T')[0],
        is_halaal_certified: certificateExpiry && !isCertificateExpired
      };

      const { error } = await supabase
        .from('restaurants')
        .update(updates)
        .eq('id', restaurant.id);

      if (error) throw error;

      toast.success('Restaurant profile updated successfully');
      
      // Navigate to public restaurant page to see changes
      setTimeout(() => {
        window.open(`/restaurant/${restaurant.id}`, '_blank');
      }, 1000);
    } catch (error) {
      console.error('Error updating restaurant:', error);
      toast.error('Failed to update restaurant profile');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (file: File, type: 'logo' | 'cover') => {
    try {
      console.log(`Uploading ${type}:`, file.name);
      
      // Simulate file upload process
      const imageUrl = URL.createObjectURL(file);
      
      // Store file for later processing
      if (type === 'logo') {
        setLogoFile(file);
      } else {
        setCoverFile(file);
      }
      
      toast.success(`${type === 'logo' ? 'Logo' : 'Cover image'} selected successfully`);
      
      // In a real implementation, you would upload to Supabase Storage here
      // const { data, error } = await supabase.storage
      //   .from('restaurant-images')
      //   .upload(`${restaurant.id}/${type}/${file.name}`, file);
      
    } catch (error) {
      console.error('Error handling file:', error);
      toast.error('Failed to process image');
    }
  };

  const updateOpeningHours = (day: string, field: 'open' | 'close' | 'closed', value: string | boolean) => {
    const updatedHours = {
      ...formData.opening_hours,
      [day]: {
        ...formData.opening_hours[day],
        [field]: value
      }
    };
    
    setFormData(prev => ({
      ...prev,
      opening_hours: updatedHours
    }));
    
    // Auto-save opening hours to database
    saveOpeningHours(updatedHours);
  };

  const saveOpeningHours = async (hours: any) => {
    try {
      const { error } = await supabase
        .from('restaurants')
        .update({ opening_hours: hours })
        .eq('id', restaurant.id);

      if (error) throw error;
      console.log('Opening hours updated successfully');
    } catch (error) {
      console.error('Error updating opening hours:', error);
    }
  };

  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  return (
    <div className="space-y-6">
      {/* Restaurant Images */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Restaurant Images
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="logo">Logo</Label>
              <p className="text-sm text-gray-600 mb-2">Upload your restaurant logo</p>
              <Input
                id="logo"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, 'logo');
                }}
              />
              {logoFile && (
                <p className="text-sm text-green-600 mt-1">✓ {logoFile.name}</p>
              )}
            </div>
            <div>
              <Label htmlFor="cover">Cover Image</Label>
              <p className="text-sm text-gray-600 mb-2">Upload a cover image</p>
              <Input
                id="cover"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file, 'cover');
                }}
              />
              {coverFile && (
                <p className="text-sm text-green-600 mt-1">✓ {coverFile.name}</p>
              )}
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => window.open(`/restaurant/${restaurant.id}`, '_blank')}
            className="flex items-center gap-2"
          >
            <ExternalLink className="h-4 w-4" />
            View Public Page
          </Button>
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
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="cuisine">Cuisine Type</Label>
              <Input
                id="cuisine"
                value={formData.cuisine_type}
                onChange={(e) => setFormData({...formData, cuisine_type: e.target.value})}
                placeholder="e.g., Italian, Indian, Fast Food"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="price-range">Price Range</Label>
              <Select value={formData.price_range} onValueChange={(value) => setFormData({...formData, price_range: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select price range" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="budget">R - Budget (Under R100)</SelectItem>
                  <SelectItem value="moderate">RR - Moderate (R100-R300)</SelectItem>
                  <SelectItem value="expensive">RRR - Expensive (R300-R500)</SelectItem>
                  <SelectItem value="fine-dining">RRRR - Fine Dining (R500+)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="restaurant-type">Restaurant Type</Label>
              <Select value={formData.restaurant_type} onValueChange={(value) => setFormData({...formData, restaurant_type: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="restaurant">Restaurant</SelectItem>
                  <SelectItem value="cafe">Cafe</SelectItem>
                  <SelectItem value="fast_food">Fast Food</SelectItem>
                  <SelectItem value="fine_dining">Fine Dining</SelectItem>
                  <SelectItem value="food_truck">Food Truck</SelectItem>
                </SelectContent>
              </Select>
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
          <div>
            <Label htmlFor="address">Address</Label>
            <Input
              id="address"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">City</Label>
              <Input
                id="city"
                value={formData.city}
                onChange={(e) => setFormData({...formData, city: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="province">Province</Label>
              <Select value={formData.province} onValueChange={(value) => setFormData({...formData, province: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select province" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="western-cape">Western Cape</SelectItem>
                  <SelectItem value="gauteng">Gauteng</SelectItem>
                  <SelectItem value="kwazulu-natal">KwaZulu-Natal</SelectItem>
                  <SelectItem value="eastern-cape">Eastern Cape</SelectItem>
                  <SelectItem value="limpopo">Limpopo</SelectItem>
                  <SelectItem value="mpumalanga">Mpumalanga</SelectItem>
                  <SelectItem value="north-west">North West</SelectItem>
                  <SelectItem value="northern-cape">Northern Cape</SelectItem>
                  <SelectItem value="free-state">Free State</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                value={formData.phone}
                onChange={(e) => setFormData({...formData, phone: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
            <div>
              <Label htmlFor="website">Website</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => setFormData({...formData, website: e.target.value})}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Operating Hours */}
      <Card>
        <CardHeader>
          <CardTitle>Operating Hours</CardTitle>
          <p className="text-sm text-gray-600">Changes are automatically saved and will update your public page</p>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {daysOfWeek.map((day) => (
              <div key={day} className="flex items-center gap-4">
                <div className="w-24">
                  <Label className="capitalize">{day}</Label>
                </div>
                <Switch
                  checked={!formData.opening_hours[day]?.closed}
                  onCheckedChange={(checked) => updateOpeningHours(day, 'closed', !checked)}
                />
                {!formData.opening_hours[day]?.closed && (
                  <div className="flex items-center gap-2">
                    <Input
                      type="time"
                      value={formData.opening_hours[day]?.open || '09:00'}
                      onChange={(e) => updateOpeningHours(day, 'open', e.target.value)}
                      className="w-32"
                    />
                    <span>to</span>
                    <Input
                      type="time"
                      value={formData.opening_hours[day]?.close || '17:00'}
                      onChange={(e) => updateOpeningHours(day, 'close', e.target.value)}
                      className="w-32"
                    />
                  </div>
                )}
                {formData.opening_hours[day]?.closed && (
                  <span className="text-gray-500">Closed</span>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Halaal Certificate */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            Halaal Certificate
            {isCertificateExpired ? (
              <Badge variant="destructive">Expired</Badge>
            ) : certificateExpiry ? (
              <Badge variant="default">Valid</Badge>
            ) : (
              <Badge variant="secondary">Not Set</Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Certificate Expiry Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant={"outline"}
                  className={`w-full justify-start text-left font-normal ${!certificateExpiry && "text-muted-foreground"}`}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {certificateExpiry ? format(certificateExpiry, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0">
                <Calendar
                  mode="single"
                  selected={certificateExpiry}
                  onSelect={setCertificateExpiry}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          
          <div>
            <Label htmlFor="certificate">Upload New Certificate</Label>
            <Input
              id="certificate"
              type="file"
              accept="image/*,.pdf"
            />
          </div>

          {isCertificateExpired && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-800">
                ⚠️ Your Halaal certificate has expired. Please upload a new certificate to maintain your Halaal certification status.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSaveProfile} disabled={loading}>
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>
    </div>
  );
};

export default RestaurantProfileTab;
