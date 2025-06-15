
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import Header from '@/components/Header';
import GooglePlacesSearch from '@/components/GooglePlacesSearch';
import { Upload, MapPin, Phone, Globe, Camera, FileText, Shield } from 'lucide-react';

interface FormData {
  name: string;
  description: string;
  address: string;
  city: string;
  province: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  restaurant_type: string;
  cuisine_type: string[];
  certification_body: string;
  cert_expiry_date: string;
  is_owner: boolean;
  owner_name: string;
  owner_id: string;
  terms_accepted: boolean;
}

const AddRestaurant = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    address: '',
    city: '',
    province: '',
    phone: '',
    whatsapp: '',
    email: '',
    website: '',
    instagram: '',
    tiktok: '',
    facebook: '',
    restaurant_type: '',
    cuisine_type: [],
    certification_body: '',
    cert_expiry_date: '',
    is_owner: false,
    owner_name: '',
    owner_id: '',
    terms_accepted: false,
  });
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const restaurantTypes = [
    { value: 'fast_food', label: 'Fast Food' },
    { value: 'casual_dining', label: 'Sit-In' },
    { value: 'takeaway', label: 'Takeaway' },
    { value: 'fine_dining', label: 'Fine Dining' },
    { value: 'food_truck', label: 'Food Truck' },
    { value: 'bakery', label: 'Bakery' }
  ];

  const cuisineTypes = [
    'Middle Eastern', 'Indian', 'American', 'Chinese', 'Turkish', 'Italian', 
    'Mexican', 'Thai', 'Mediterranean', 'Pakistani', 'Lebanese', 'Other'
  ];

  const certificationBodies = [
    'SANHA', 'Halaal Foundation', 'MJC', 'NIHT', 'Other'
  ];

  const handlePlaceSelect = (place: any) => {
    setFormData(prev => ({
      ...prev,
      name: place.name,
      address: place.address,
      city: place.city,
      province: place.province,
      phone: place.phone || '',
      website: place.website || '',
    }));
    setShowManualEntry(false);
    setCurrentStep(2);
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleMultiSelect = (field: 'cuisine_type', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(value)
        ? prev[field].filter(item => item !== value)
        : [...prev[field], value]
    }));
  };

  const handleFileUpload = (files: FileList | null, type: 'images' | 'certificate') => {
    if (!files) return;

    if (type === 'images') {
      const validFiles = Array.from(files).filter(file => 
        file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024
      ).slice(0, 5);
      setSelectedImages(prev => [...prev, ...validFiles].slice(0, 5));
    } else if (type === 'certificate') {
      setCertificateFile(files[0]);
    }
  };

  const submitRestaurant = async () => {
    if (!user || !formData.terms_accepted) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    setLoading(true);
    try {
      // Upload files first
      let imageUrls: string[] = [];
      let certificateUrl = '';

      // Upload images
      for (const file of selectedImages) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}-${Math.random()}.${fileExt}`;
        
        const { data, error } = await supabase.storage
          .from('restaurant-images')
          .upload(fileName, file);

        if (!error) {
          const { data: { publicUrl } } = supabase.storage
            .from('restaurant-images')
            .getPublicUrl(fileName);
          imageUrls.push(publicUrl);
        }
      }

      // Upload certificate
      if (certificateFile) {
        const fileExt = certificateFile.name.split('.').pop();
        const fileName = `certificates/${user.id}/${Date.now()}.${fileExt}`;
        
        const { data, error } = await supabase.storage
          .from('restaurant-documents')
          .upload(fileName, certificateFile);

        if (!error) {
          const { data: { publicUrl } } = supabase.storage
            .from('restaurant-documents')
            .getPublicUrl(fileName);
          certificateUrl = publicUrl;
        }
      }

      // Create restaurant entry
      const restaurantData = {
        owner_id: formData.is_owner ? user.id : null,
        claim_status: formData.is_owner ? 'pending' : 'unclaimed',
        verification_status: 'pending',
        name: formData.name,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        province: formData.province,
        phone: formData.phone,
        email: formData.email,
        website: formData.website,
        instagram: formData.instagram,
        facebook: formData.facebook,
        tiktok: formData.tiktok,
        restaurant_type: formData.restaurant_type as any,
        cuisine_type: formData.cuisine_type.join(',').toLowerCase(),
        price_range: '',
        is_halaal_certified: !!certificateFile,
        halaal_certificate_url: certificateUrl,
        halaal_certificate_expiry_date: formData.cert_expiry_date || null,
      };

      const { data: restaurant, error } = await supabase
        .from('restaurants')
        .insert(restaurantData)
        .select()
        .single();

      if (error) throw error;

      // Save images to media gallery
      if (imageUrls.length > 0 && restaurant) {
        const mediaEntries = imageUrls.map((url, index) => ({
          restaurant_id: restaurant.id,
          image_url: url,
          source_type: 'restaurant_upload',
          display_order: index,
          uploaded_by: user.id,
        }));

        await supabase.from('restaurant_media').insert(mediaEntries);
      }

      toast.success('Thank you for helping grow the Eat Halaal community! We\'ll review your submission and publish it soon.');
      navigate('/restaurants');
    } catch (error) {
      console.error('Error adding restaurant:', error);
      toast.error('Error adding restaurant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Find Your Restaurant
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!showManualEntry ? (
                <GooglePlacesSearch
                  onPlaceSelect={handlePlaceSelect}
                  onManualEntry={() => setShowManualEntry(true)}
                />
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="name">Restaurant Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="Enter restaurant name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Brief description of the restaurant"
                    />
                  </div>
                  <div>
                    <Label htmlFor="address">Street Address</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      placeholder="Enter street address"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="city">City</Label>
                      <Input
                        id="city"
                        value={formData.city}
                        onChange={(e) => handleInputChange('city', e.target.value)}
                        placeholder="Enter city"
                      />
                    </div>
                    <div>
                      <Label htmlFor="province">Province</Label>
                      <Input
                        id="province"
                        value={formData.province}
                        onChange={(e) => handleInputChange('province', e.target.value)}
                        placeholder="Enter province"
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={() => setCurrentStep(2)} 
                    disabled={!formData.name || !formData.address || !formData.city}
                    className="w-full"
                  >
                    Continue to Details
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case 2:
        return (
          <Card className="w-full max-w-2xl mx-auto">
            <CardHeader>
              <CardTitle>Restaurant Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Contact Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  Contact Information
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={formData.phone}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="Enter phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="whatsapp">WhatsApp (Optional)</Label>
                    <Input
                      id="whatsapp"
                      value={formData.whatsapp}
                      onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                      placeholder="Enter WhatsApp number"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    placeholder="Enter email address"
                  />
                </div>
                <div>
                  <Label htmlFor="website">Website (Optional)</Label>
                  <Input
                    id="website"
                    value={formData.website}
                    onChange={(e) => handleInputChange('website', e.target.value)}
                    placeholder="Enter website URL"
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="instagram">Instagram</Label>
                    <Input
                      id="instagram"
                      value={formData.instagram}
                      onChange={(e) => handleInputChange('instagram', e.target.value)}
                      placeholder="@username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="tiktok">TikTok</Label>
                    <Input
                      id="tiktok"
                      value={formData.tiktok}
                      onChange={(e) => handleInputChange('tiktok', e.target.value)}
                      placeholder="@username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="facebook">Facebook</Label>
                    <Input
                      id="facebook"
                      value={formData.facebook}
                      onChange={(e) => handleInputChange('facebook', e.target.value)}
                      placeholder="Page name"
                    />
                  </div>
                </div>
              </div>

              {/* Restaurant Type & Cuisine */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Restaurant Type & Cuisine</h3>
                <div>
                  <Label htmlFor="restaurant_type">Restaurant Type</Label>
                  <Select value={formData.restaurant_type} onValueChange={(value) => handleInputChange('restaurant_type', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select restaurant type" />
                    </SelectTrigger>
                    <SelectContent>
                      {restaurantTypes.map(type => (
                        <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Cuisine Type (Select all that apply)</Label>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {cuisineTypes.map(cuisine => (
                      <div key={cuisine} className="flex items-center space-x-2">
                        <Checkbox
                          id={cuisine}
                          checked={formData.cuisine_type.includes(cuisine)}
                          onCheckedChange={() => handleMultiSelect('cuisine_type', cuisine)}
                        />
                        <Label htmlFor={cuisine} className="text-sm">{cuisine}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Halaal Certification */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Halaal Certification
                </h3>
                <div>
                  <Label htmlFor="certificate">Upload Certificate (Image or PDF)</Label>
                  <input
                    id="certificate"
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => handleFileUpload(e.target.files, 'certificate')}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  />
                  {certificateFile && (
                    <p className="text-sm text-green-600 mt-1">✓ {certificateFile.name}</p>
                  )}
                </div>
                <div>
                  <Label htmlFor="certification_body">Certification Body</Label>
                  <Select value={formData.certification_body} onValueChange={(value) => handleInputChange('certification_body', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select certification body" />
                    </SelectTrigger>
                    <SelectContent>
                      {certificationBodies.map(body => (
                        <SelectItem key={body} value={body}>{body}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="cert_expiry">Certificate Expiry Date</Label>
                  <Input
                    id="cert_expiry"
                    type="date"
                    value={formData.cert_expiry_date}
                    onChange={(e) => handleInputChange('cert_expiry_date', e.target.value)}
                  />
                </div>
              </div>

              {/* Photos */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Camera className="h-5 w-5" />
                  Photos (Optional but Encouraged)
                </h3>
                <div>
                  <Label htmlFor="photos">Upload Restaurant Photos</Label>
                  <input
                    id="photos"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={(e) => handleFileUpload(e.target.files, 'images')}
                    className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-xs text-gray-500 mt-1">Max 5 images, up to 5MB each</p>
                  {selectedImages.length > 0 && (
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {selectedImages.map((file, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Preview ${index + 1}`}
                            className="w-full h-20 object-cover rounded border"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Ownership Status */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">Ownership Status</h3>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_owner"
                    checked={formData.is_owner}
                    onCheckedChange={(checked) => handleInputChange('is_owner', checked)}
                  />
                  <Label htmlFor="is_owner">Are you the owner of this restaurant?</Label>
                </div>
                
                {formData.is_owner && (
                  <div className="space-y-4 p-4 bg-green-50 rounded-lg">
                    <div>
                      <Label htmlFor="owner_name">Your Full Name</Label>
                      <Input
                        id="owner_name"
                        value={formData.owner_name}
                        onChange={(e) => handleInputChange('owner_name', e.target.value)}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="owner_id">ID Number (for verification)</Label>
                      <Input
                        id="owner_id"
                        value={formData.owner_id}
                        onChange={(e) => handleInputChange('owner_id', e.target.value)}
                        placeholder="Enter your ID number"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Terms & Submit */}
              <div className="space-y-4">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="terms"
                    checked={formData.terms_accepted}
                    onCheckedChange={(checked) => handleInputChange('terms_accepted', checked)}
                  />
                  <div>
                    <Label htmlFor="terms" className="text-sm">
                      I confirm this is a real Halaal restaurant and understand Eat Halaal may contact the restaurant to verify.
                    </Label>
                    <p className="text-xs text-gray-500 mt-1">
                      User-submitted images or videos may appear on Eat Halaal platforms
                    </p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setCurrentStep(1)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button 
                    onClick={submitRestaurant} 
                    disabled={!formData.terms_accepted || loading}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    {loading ? 'Submitting...' : 'Submit Restaurant for Review'}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Add a Restaurant</h1>
          <p className="text-gray-600">Can't find your favourite Halaal spot? Help others by listing it here!</p>
        </div>

        {/* Progress Steps */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center space-x-2">
            {[1, 2].map((step) => (
              <React.Fragment key={step}>
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step <= currentStep 
                    ? 'bg-green-600 text-white' 
                    : 'bg-gray-200 text-gray-500'
                }`}>
                  {step}
                </div>
                {step < 2 && (
                  <div className={`w-8 h-0.5 ${
                    step < currentStep ? 'bg-green-600' : 'bg-gray-200'
                  }`} />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Current Step */}
        {renderStep()}
      </div>
    </div>
  );
};

export default AddRestaurant;
