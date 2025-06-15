import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Upload, MapPin, Phone, Mail, Globe, X, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import Header from '@/components/Header';

interface Restaurant {
  id: string;
  name: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  restaurant_type: string;
  cuisine_type: string;
  price_range: string;
  is_halaal_certified: boolean;
  halaal_certificate_image_url: string | null;
  instagram: string | null;
  facebook: string | null;
  tiktok: string | null;
  opening_hours: any;
  delivery_services: string[];
  claim_status?: string;
  verification_status?: string;
}

interface DuplicateRestaurantDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  restaurant: Restaurant | null;
  onAction: (action: 'submit' | 'cancel' | 'claim') => void;
}

interface OpeningHours {
  monday: { open: string; close: string };
  tuesday: { open: string; close: string };
  wednesday: { open: string; close: string };
  thursday: { open: string; close: string };
  friday: { open: string; close: string };
  saturday: { open: string; close: string };
  sunday: { open: string; close: string };
}

const AddRestaurant = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [duplicateRestaurant, setDuplicateRestaurant] = useState<Restaurant | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    phone: '',
    email: '',
    website: '',
    restaurantType: '',
    cuisineType: '',
    priceRange: '',
    isHalaalCertified: false,
    halaaCertificateUrl: '',
    halaaCertificateExpiryDate: '',
    proofOfOwnershipUrl: '',
    additionalNotes: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    openingHours: {} as OpeningHours,
    deliveryServices: [] as string[]
  });

  const restaurantTypes = ['Casual Dining', 'Fine Dining', 'Fast Food', 'Cafe', 'Bistro'];
  const cuisineTypes = ['Italian', 'Mexican', 'Indian', 'Chinese', 'American', 'Other'];
  const priceRanges = ['$', '$$', '$$$', '$$$$'];
  const provinces = ['Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Free State', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape'];
  const deliveryServicesOptions = ['Uber Eats', 'Mr D Food', 'Bolt Food', 'In-house Delivery'];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      toast.error('Please sign in to add a restaurant');
      return;
    }

    setLoading(true);
    
    try {
      // Check for duplicates
      const { data: existingRestaurants, error: searchError } = await supabase
        .from('restaurants')
        .select('*')
        .ilike('name', `%${formData.name}%`)
        .ilike('address', `%${formData.address}%`);

      if (searchError) throw searchError;

      if (existingRestaurants && existingRestaurants.length > 0) {
        const potentialDuplicate = existingRestaurants.find(restaurant => 
          restaurant.name.toLowerCase().includes(formData.name.toLowerCase()) &&
          restaurant.address.toLowerCase().includes(formData.address.toLowerCase())
        );

        if (potentialDuplicate) {
          setDuplicateRestaurant(potentialDuplicate);
          setShowDuplicateDialog(true);
          setLoading(false);
          return;
        }
      }

      await submitRestaurant();
    } catch (error) {
      console.error('Error checking for duplicates:', error);
      toast.error('Failed to check for duplicates');
      setLoading(false);
    }
  };

  const submitRestaurant = async () => {
    try {
      const restaurantData = {
        name: formData.name,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        postal_code: formData.postalCode,
        phone: formData.phone,
        email: formData.email,
        website: formData.website,
        restaurant_type: formData.restaurantType as any,
        cuisine_type: formData.cuisineType,
        price_range: formData.priceRange,
        is_halaal_certified: formData.isHalaalCertified,
        halaal_certificate_image_url: formData.halaaCertificateUrl,
        instagram: formData.instagram,
        facebook: formData.facebook,
        tiktok: formData.tiktok,
        opening_hours: formData.openingHours,
        delivery_services: formData.deliveryServices,
        claim_status: 'unclaimed',
        verification_status: 'pending'
      };

      const { data: restaurant, error } = await supabase
        .from('restaurants')
        .insert([restaurantData])
        .select()
        .single();

      if (error) throw error;

      toast.success('Restaurant added successfully!');
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        address: '',
        city: '',
        province: '',
        postalCode: '',
        phone: '',
        email: '',
        website: '',
        restaurantType: '',
        cuisineType: '',
        priceRange: '',
        isHalaalCertified: false,
        halaaCertificateUrl: '',
        halaaCertificateExpiryDate: '',
        proofOfOwnershipUrl: '',
        additionalNotes: '',
        instagram: '',
        facebook: '',
        tiktok: '',
        openingHours: {} as OpeningHours,
        deliveryServices: [] as string[]
      });
      
    } catch (error) {
      console.error('Error adding restaurant:', error);
      toast.error('Failed to add restaurant');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimRestaurant = async () => {
    if (!duplicateRestaurant) return;
    
    try {
      // Update restaurant status to claimed
      const { error: updateError } = await supabase
        .from('restaurants')
        .update({ 
          claim_status: 'pending',
          owner_id: user?.id 
        })
        .eq('id', duplicateRestaurant.id);

      if (updateError) throw updateError;

      // Create claim request
      const claimData = {
        restaurant_id: duplicateRestaurant.id,
        user_id: user?.id,
        business_email: formData.email || duplicateRestaurant.email,
        business_phone: formData.phone || duplicateRestaurant.phone,
        halaal_certificate_url: formData.halaaCertificateUrl,
        halaal_certificate_expiry_date: formData.halaaCertificateExpiryDate,
        proof_of_ownership_url: formData.proofOfOwnershipUrl,
        additional_notes: formData.additionalNotes,
        status: 'pending'
      };

      const { error: claimError } = await supabase
        .from('restaurant_claims')
        .insert([claimData]);

      if (claimError) throw claimError;

      toast.success('Restaurant claim submitted successfully! You will be notified once approved.');
      setShowDuplicateDialog(false);
      setDuplicateRestaurant(null);
      
    } catch (error) {
      console.error('Error claiming restaurant:', error);
      toast.error('Failed to submit claim request');
    }
  };

  const handleDuplicateAction = (action: 'submit' | 'cancel' | 'claim') => {
    if (action === 'submit') {
      submitRestaurant();
    } else if (action === 'claim') {
      handleClaimRestaurant();
    }
    setShowDuplicateDialog(false);
  };

  const renderOpeningHours = () => {
    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {days.map(day => (
          <div key={day} className="space-y-2">
            <Label>{day.charAt(0).toUpperCase() + day.slice(1)}</Label>
            <div className="flex gap-2">
              <Input
                type="time"
                value={formData.openingHours[day]?.open || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  openingHours: {
                    ...formData.openingHours,
                    [day]: { ...formData.openingHours[day], open: e.target.value }
                  }
                })}
              />
              <Input
                type="time"
                value={formData.openingHours[day]?.close || ''}
                onChange={(e) => setFormData({
                  ...formData,
                  openingHours: {
                    ...formData.openingHours,
                    [day]: { ...formData.openingHours[day], close: e.target.value }
                  }
                })}
              />
            </div>
          </div>
        ))}
      </div>
    );
  };

  const renderDeliveryServices = () => {
    return (
      <div className="space-y-2">
        <Label>Delivery Services</Label>
        <div className="flex flex-wrap gap-3">
          {deliveryServicesOptions.map(service => (
            <div key={service} className="flex items-center space-x-2">
              <Checkbox
                id={service}
                checked={formData.deliveryServices.includes(service)}
                onCheckedChange={(checked) => {
                  if (checked) {
                    setFormData({
                      ...formData,
                      deliveryServices: [...formData.deliveryServices, service]
                    });
                  } else {
                    setFormData({
                      ...formData,
                      deliveryServices: formData.deliveryServices.filter(s => s !== service)
                    });
                  }
                }}
              />
              <Label htmlFor={service} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                {service}
              </Label>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Card>
          <CardHeader>
            <CardTitle>Add Your Restaurant</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="name">Restaurant Name</Label>
                <Input
                  type="text"
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., The Spice Route"
                  required
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Tell us about your restaurant"
                />
              </div>

              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  type="text"
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="e.g., 123 Main Street"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    type="text"
                    id="city"
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g., Cape Town"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="province">Province</Label>
                  <Select value={formData.province} onValueChange={(value) => setFormData({ ...formData, province: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a province" />
                    </SelectTrigger>
                    <SelectContent>
                      {provinces.map(province => (
                        <SelectItem key={province} value={province}>{province}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="postalCode">Postal Code</Label>
                  <Input
                    type="text"
                    id="postalCode"
                    value={formData.postalCode}
                    onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                    placeholder="e.g., 8000"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    type="tel"
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="e.g., +27 21 123 4567"
                  />
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="e.g., info@example.com"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="website">Website</Label>
                <Input
                  type="url"
                  id="website"
                  value={formData.website}
                  onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                  placeholder="e.g., https://www.example.com"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="restaurantType">Restaurant Type</Label>
                  <Select value={formData.restaurantType} onValueChange={(value) => setFormData({ ...formData, restaurantType: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a type" />
                    </SelectTrigger>
                    <SelectContent>
                      {restaurantTypes.map(type => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="cuisineType">Cuisine Type</Label>
                  <Select value={formData.cuisineType} onValueChange={(value) => setFormData({ ...formData, cuisineType: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a cuisine" />
                    </SelectTrigger>
                    <SelectContent>
                      {cuisineTypes.map(cuisine => (
                        <SelectItem key={cuisine} value={cuisine}>{cuisine}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="priceRange">Price Range</Label>
                <Select value={formData.priceRange} onValueChange={(value) => setFormData({ ...formData, priceRange: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select price range" />
                  </SelectTrigger>
                  <SelectContent>
                    {priceRanges.map(range => (
                      <SelectItem key={range} value={range}>{range}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isHalaalCertified"
                  checked={formData.isHalaalCertified}
                  onCheckedChange={(checked) => setFormData({ ...formData, isHalaalCertified: checked })}
                />
                <Label htmlFor="isHalaalCertified">Halaal Certified</Label>
              </div>

              {formData.isHalaalCertified && (
                <>
                  <div>
                    <Label htmlFor="halaaCertificateUrl">Halaal Certificate URL</Label>
                    <Input
                      type="url"
                      id="halaaCertificateUrl"
                      value={formData.halaaCertificateUrl}
                      onChange={(e) => setFormData({ ...formData, halaaCertificateUrl: e.target.value })}
                      placeholder="Enter URL of Halaal certificate"
                    />
                  </div>
                  <div>
                    <Label htmlFor="halaaCertificateExpiryDate">Halaal Certificate Expiry Date</Label>
                    <Input
                      type="date"
                      id="halaaCertificateExpiryDate"
                      value={formData.halaaCertificateExpiryDate}
                      onChange={(e) => setFormData({ ...formData, halaaCertificateExpiryDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="proofOfOwnershipUrl">Proof of Ownership URL</Label>
                    <Input
                      type="url"
                      id="proofOfOwnershipUrl"
                      value={formData.proofOfOwnershipUrl}
                      onChange={(e) => setFormData({ ...formData, proofOfOwnershipUrl: e.target.value })}
                      placeholder="Enter URL of proof of ownership document"
                    />
                  </div>
                  <div>
                    <Label htmlFor="additionalNotes">Additional Notes</Label>
                    <Textarea
                      id="additionalNotes"
                      value={formData.additionalNotes}
                      onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                      placeholder="Any additional information"
                    />
                  </div>
                </>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="instagram">Instagram</Label>
                  <Input
                    type="url"
                    id="instagram"
                    value={formData.instagram}
                    onChange={(e) => setFormData({ ...formData, instagram: e.target.value })}
                    placeholder="Instagram URL"
                  />
                </div>

                <div>
                  <Label htmlFor="facebook">Facebook</Label>
                  <Input
                    type="url"
                    id="facebook"
                    value={formData.facebook}
                    onChange={(e) => setFormData({ ...formData, facebook: e.target.value })}
                    placeholder="Facebook URL"
                  />
                </div>

                <div>
                  <Label htmlFor="tiktok">TikTok</Label>
                  <Input
                    type="url"
                    id="tiktok"
                    value={formData.tiktok}
                    onChange={(e) => setFormData({ ...formData, tiktok: e.target.value })}
                    placeholder="TikTok URL"
                  />
                </div>
              </div>

              {renderOpeningHours()}
              {renderDeliveryServices()}

              <Button disabled={loading} type="submit">
                {loading ? (
                  <>
                    Adding Restaurant...
                  </>
                ) : (
                  'Add Restaurant'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Duplicate Restaurant Dialog */}
      <Dialog open={showDuplicateDialog} onOpenChange={setShowDuplicateDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Restaurant May Already Exist
            </DialogTitle>
            <DialogDescription>
              We found a restaurant that might be similar to the one you're trying to add.
            </DialogDescription>
          </DialogHeader>
          
          {duplicateRestaurant && (
            <div className="space-y-4">
              <Card>
                <CardContent className="p-4">
                  <h3 className="font-semibold text-lg">{duplicateRestaurant.name}</h3>
                  <p className="text-gray-600">{duplicateRestaurant.address}</p>
                  <p className="text-sm text-gray-500">{duplicateRestaurant.city}, {duplicateRestaurant.province}</p>
                </CardContent>
              </Card>
              
              <div className="space-y-3">
                <p className="text-sm text-gray-700">What would you like to do?</p>
                
                <div className="flex flex-col gap-3">
                  <Button 
                    onClick={() => handleDuplicateAction('claim')}
                    className="w-full justify-start"
                  >
                    I'm the owner - Claim this restaurant
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    onClick={() => handleDuplicateAction('submit')}
                    className="w-full justify-start"
                  >
                    This is different - Add my restaurant anyway
                  </Button>
                  
                  <Button 
                    variant="ghost" 
                    onClick={() => handleDuplicateAction('cancel')}
                    className="w-full justify-start"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AddRestaurant;
