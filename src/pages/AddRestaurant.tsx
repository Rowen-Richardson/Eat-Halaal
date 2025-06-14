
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
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { MapPin, Phone, Mail, Globe, Upload, Camera } from 'lucide-react';
import GooglePlacesSearch from '@/components/GooglePlacesSearch';
import MultiSelectDropdown from '@/components/MultiSelectDropdown';
import { checkForDuplicateRestaurant } from '@/utils/duplicateDetection';
import DuplicateRestaurantDialog from '@/components/DuplicateRestaurantDialog';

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
  instagram: string;
  facebook: string;
  tiktok: string;
  description: string;
  restaurant_type: RestaurantType;
  cuisine_type: string;
  price_range: string;
  halaal_certificate_expiry_date: string;
  is_owner: boolean;
  owner_name: string;
}

const restaurantTypeOptions = [
  { value: 'fast_food', label: 'Fast Food' },
  { value: 'casual_dining', label: 'Sit-In' },
  { value: 'takeaway', label: 'Takeaway' },
  { value: 'fine_dining', label: 'Fine Dining' },
  { value: 'food_truck', label: 'Food Truck' },
  { value: 'bakery', label: 'Bakery' }
];

const cuisineTypeOptions = [
  { value: 'middle_eastern', label: 'Middle Eastern' },
  { value: 'indian', label: 'Indian' },
  { value: 'pakistani', label: 'Pakistani' },
  { value: 'turkish', label: 'Turkish' },
  { value: 'lebanese', label: 'Lebanese' },
  { value: 'moroccan', label: 'Moroccan' },
  { value: 'american', label: 'American' },
  { value: 'chinese', label: 'Chinese' },
  { value: 'italian', label: 'Italian' },
  { value: 'african', label: 'African' },
  { value: 'fusion', label: 'Fusion' }
];

const certificationBodies = [
  'SANHA',
  'Halaal Foundation',
  'MJC Halaal Trust',
  'ICSA',
  'Other'
];

const AddRestaurant = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [selectedCuisineTypes, setSelectedCuisineTypes] = useState<string[]>([]);
  const [selectedRestaurantTypes, setSelectedRestaurantTypes] = useState<string[]>([]);
  const [showManualForm, setShowManualForm] = useState(true);
  const [showDuplicateDialog, setShowDuplicateDialog] = useState(false);
  const [duplicateRestaurant, setDuplicateRestaurant] = useState<any>(null);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [restaurantImages, setRestaurantImages] = useState<File[]>([]);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [selectedCertificationBody, setSelectedCertificationBody] = useState('');

  const [formData, setFormData] = useState<RestaurantData>({
    name: '',
    address: '',
    city: '',
    province: 'Western Cape',
    postal_code: '',
    phone: '',
    email: '',
    website: '',
    instagram: '',
    facebook: '',
    tiktok: '',
    description: '',
    restaurant_type: 'casual_dining',
    cuisine_type: '',
    price_range: 'R',
    halaal_certificate_expiry_date: '',
    is_owner: false,
    owner_name: ''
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

  const handleInputChange = (field: keyof RestaurantData, value: string | boolean) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files) {
      const newFiles = Array.from(files).slice(0, 5 - restaurantImages.length);
      setRestaurantImages(prev => [...prev, ...newFiles]);
    }
  };

  const removeImage = (index: number) => {
    setRestaurantImages(prev => prev.filter((_, i) => i !== index));
  };

  const checkForDuplicates = async () => {
    // Only check for duplicates if we have basic info
    if (!formData.name || !formData.address || !formData.city) {
      return false;
    }

    try {
      const duplicateCheck = await checkForDuplicateRestaurant(
        formData.name,
        formData.address,
        formData.city,
        formData.province
      );

      if (duplicateCheck.isDuplicate && duplicateCheck.existingRestaurant) {
        setDuplicateRestaurant(duplicateCheck.existingRestaurant);
        setShowDuplicateDialog(true);
        return true;
      }
    } catch (error) {
      console.error('Error checking for duplicates:', error);
      // Don't block submission if duplicate check fails
    }

    return false;
  };

  const submitRestaurant = async () => {
    setLoading(true);

    try {
      // Prepare restaurant data for database insertion
      const restaurantData = {
        name: formData.name || 'Restaurant',
        address: formData.address || 'Address not provided',
        city: formData.city || 'City not provided',
        province: formData.province,
        postal_code: formData.postal_code || null,
        phone: formData.phone || null,
        email: formData.email || null,
        website: formData.website || null,
        instagram: formData.instagram || null,
        facebook: formData.facebook || null,
        tiktok: formData.tiktok || null,
        description: formData.description || null,
        restaurant_type: selectedRestaurantTypes.length > 0 ? selectedRestaurantTypes[0] as RestaurantType : 'casual_dining',
        cuisine_type: selectedCuisineTypes.length > 0 ? selectedCuisineTypes.join(',') : null,
        price_range: formData.price_range || 'R',
        halaal_certificate_expiry_date: formData.halaal_certificate_expiry_date || null,
        owner_id: user?.id || null,
        is_verified: false,
        is_active: true,
        // Use 'pending' instead of 'approved' - this should match the database constraint
        verification_status: 'pending',
        // Set claim status based on whether user claims ownership
        claim_status: formData.is_owner ? 'pending' : 'unclaimed'
      };

      console.log('Submitting restaurant data:', restaurantData);

      const { data, error } = await supabase
        .from('restaurants')
        .insert([restaurantData])
        .select()
        .single();

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      console.log('Restaurant added successfully:', data);
      
      // If user claims ownership, create a restaurant claim
      if (formData.is_owner && data?.id) {
        const claimData = {
          restaurant_id: data.id,
          user_id: user?.id,
          business_email: formData.email || '',
          business_phone: formData.phone || '',
          halaal_certificate_expiry_date: formData.halaal_certificate_expiry_date || null,
          status: 'pending'
        };

        const { error: claimError } = await supabase
          .from('restaurant_claims')
          .insert([claimData]);

        if (claimError) {
          console.error('Error creating restaurant claim:', claimError);
          // Don't fail the whole submission for claim errors
        } else {
          console.log('Restaurant claim created successfully');
        }
      }

      toast.success('Restaurant added successfully! It\'s now live on Eat Halaal.');
      navigate('/restaurants');
    } catch (error) {
      console.error('Error adding restaurant:', error);
      toast.error('Failed to add restaurant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!termsAccepted) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    // Additional validation for owner claims
    if (formData.is_owner && !formData.owner_name.trim()) {
      toast.error('Please enter the owner name');
      return;
    }

    // Check for duplicates but don't block submission
    const hasDuplicate = await checkForDuplicates();
    if (hasDuplicate) {
      return; // Show duplicate dialog
    }

    await submitRestaurant();
  };

  const handleContinueWithDuplicate = async () => {
    setShowDuplicateDialog(false);
    await submitRestaurant();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-amber-50 to-orange-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-amber-600 bg-clip-text text-transparent">
            Add a Restaurant
          </h1>
          <p className="text-gray-600 mt-2 text-lg">
            Help grow our Halaal food directory! Your listing goes live immediately.
          </p>
        </div>

        <Card className="shadow-lg border-0 bg-white/80 backdrop-blur-sm">
          <CardHeader className="bg-gradient-to-r from-green-500 to-amber-500 text-white rounded-t-lg">
            <CardTitle className="text-xl">Restaurant Information</CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Basic Information */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Basic Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="name" className="text-sm font-medium text-gray-700">Restaurant Name</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      className="mt-1"
                      placeholder="Enter restaurant name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="description" className="text-sm font-medium text-gray-700">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      rows={3}
                      className="mt-1"
                      placeholder="Tell us about this restaurant..."
                    />
                  </div>
                </div>
              </div>

              {/* Location Details */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-green-600" />
                  Location Details
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <Label htmlFor="address" className="text-sm font-medium text-gray-700">Street Address</Label>
                    <Input
                      id="address"
                      value={formData.address}
                      onChange={(e) => handleInputChange('address', e.target.value)}
                      className="mt-1"
                      placeholder="Enter street address"
                    />
                  </div>

                  <div>
                    <Label htmlFor="city" className="text-sm font-medium text-gray-700">City</Label>
                    <Input
                      id="city"
                      value={formData.city}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      className="mt-1"
                      placeholder="Enter city"
                    />
                  </div>

                  <div>
                    <Label htmlFor="province" className="text-sm font-medium text-gray-700">Province</Label>
                    <Select value={formData.province} onValueChange={(value) => handleInputChange('province', value)}>
                      <SelectTrigger className="mt-1">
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
                    <Label htmlFor="postal_code" className="text-sm font-medium text-gray-700">Postal Code</Label>
                    <Input
                      id="postal_code"
                      value={formData.postal_code}
                      onChange={(e) => handleInputChange('postal_code', e.target.value)}
                      className="mt-1"
                      placeholder="Enter postal code"
                    />
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Contact Information</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="phone" className="text-sm font-medium text-gray-700">Phone Number</Label>
                    <div className="relative mt-1">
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
                    <Label htmlFor="email" className="text-sm font-medium text-gray-700">Email</Label>
                    <div className="relative mt-1">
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

                  <div>
                    <Label htmlFor="website" className="text-sm font-medium text-gray-700">Website</Label>
                    <div className="relative mt-1">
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

                  <div>
                    <Label htmlFor="instagram" className="text-sm font-medium text-gray-700">Instagram</Label>
                    <Input
                      id="instagram"
                      value={formData.instagram}
                      onChange={(e) => handleInputChange('instagram', e.target.value)}
                      className="mt-1"
                      placeholder="@restaurant_name"
                    />
                  </div>
                </div>
              </div>

              {/* Restaurant Type & Cuisine */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Restaurant Type</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-medium text-gray-700">Restaurant Type ({selectedRestaurantTypes.length} selected)</Label>
                    <div className="mt-1">
                      <MultiSelectDropdown
                        options={restaurantTypeOptions}
                        selectedValues={selectedRestaurantTypes}
                        onSelectionChange={setSelectedRestaurantTypes}
                        placeholder="Select restaurant types..."
                        searchPlaceholder="Search restaurant types..."
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-sm font-medium text-gray-700">Cuisine Type ({selectedCuisineTypes.length} selected)</Label>
                    <div className="mt-1">
                      <MultiSelectDropdown
                        options={cuisineTypeOptions}
                        selectedValues={selectedCuisineTypes}
                        onSelectionChange={setSelectedCuisineTypes}
                        placeholder="Select cuisine types..."
                        searchPlaceholder="Search cuisine types..."
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="price_range" className="text-sm font-medium text-gray-700">Price Range</Label>
                    <Select value={formData.price_range} onValueChange={(value) => handleInputChange('price_range', value)}>
                      <SelectTrigger className="mt-1">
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

              {/* Photos Upload */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                  <Camera className="h-5 w-5 text-green-600" />
                  Restaurant Photos (Optional)
                </h3>
                
                <div>
                  <Label htmlFor="photos" className="text-sm font-medium text-gray-700">Upload Photos</Label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-green-400 transition-colors">
                    <div className="space-y-1 text-center">
                      <Camera className="mx-auto h-12 w-12 text-gray-400" />
                      <div className="flex text-sm text-gray-600">
                        <label htmlFor="photos-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500">
                          <span>Upload photos</span>
                          <input
                            id="photos-upload"
                            type="file"
                            multiple
                            className="sr-only"
                            accept=".jpg,.jpeg,.png"
                            onChange={handleImageUpload}
                          />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">PNG, JPG up to 5MB each (max 5 photos)</p>
                    </div>
                  </div>
                  
                  {restaurantImages.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4">
                      {restaurantImages.map((file, index) => (
                        <div key={index} className="relative">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={`Restaurant ${index + 1}`}
                            className="h-20 w-20 object-cover rounded border"
                          />
                          <button
                            type="button"
                            onClick={() => removeImage(index)}
                            className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Ownership Status */}
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2">Ownership Status</h3>
                
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="is_owner"
                    checked={formData.is_owner}
                    onCheckedChange={(checked) => handleInputChange('is_owner', checked === true)}
                  />
                  <Label htmlFor="is_owner" className="text-sm font-medium text-gray-700">
                    I am the owner of this restaurant
                  </Label>
                </div>

                {formData.is_owner && (
                  <div className="space-y-6 p-4 bg-green-50 rounded-lg border border-green-200">
                    <div>
                      <Label htmlFor="owner_name" className="text-sm font-medium text-gray-700">
                        Owner Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="owner_name"
                        value={formData.owner_name}
                        onChange={(e) => handleInputChange('owner_name', e.target.value)}
                        className="mt-1"
                        placeholder="Full name as on ID"
                        required={formData.is_owner}
                      />
                    </div>

                    {/* Halaal Certification - Now inside ownership section */}
                    <div className="space-y-6">
                      <h4 className="text-md font-semibold text-gray-800 border-b pb-2">Halaal Certification (Optional)</h4>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <Label htmlFor="certification_body" className="text-sm font-medium text-gray-700">Certification Body</Label>
                          <Select 
                            value={selectedCertificationBody} 
                            onValueChange={setSelectedCertificationBody}
                          >
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select certification body" />
                            </SelectTrigger>
                            <SelectContent>
                              {certificationBodies.map((body) => (
                                <SelectItem key={body} value={body}>{body}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div>
                          <Label htmlFor="cert_expiry" className="text-sm font-medium text-gray-700">Certificate Expiry Date</Label>
                          <Input
                            id="cert_expiry"
                            type="date"
                            value={formData.halaal_certificate_expiry_date}
                            onChange={(e) => handleInputChange('halaal_certificate_expiry_date', e.target.value)}
                            className="mt-1"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <Label htmlFor="certificate" className="text-sm font-medium text-gray-700">Upload Certificate</Label>
                          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:border-green-400 transition-colors">
                            <div className="space-y-1 text-center">
                              <Upload className="mx-auto h-12 w-12 text-gray-400" />
                              <div className="flex text-sm text-gray-600">
                                <label htmlFor="certificate-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500">
                                  <span>Upload a file</span>
                                  <input
                                    id="certificate-upload"
                                    type="file"
                                    className="sr-only"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                                  />
                                </label>
                                <p className="pl-1">or drag and drop</p>
                              </div>
                              <p className="text-xs text-gray-500">PDF, PNG, JPG up to 10MB</p>
                            </div>
                          </div>
                          {certificateFile && (
                            <p className="mt-2 text-sm text-green-600">Selected: {certificateFile.name}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Terms & Conditions */}
              <div className="space-y-4">
                <div className="flex items-start space-x-2">
                  <Checkbox
                    id="terms"
                    checked={termsAccepted}
                    onCheckedChange={(checked) => setTermsAccepted(checked === true)}
                    className="mt-1"
                  />
                  <Label htmlFor="terms" className="text-sm text-gray-700 leading-5">
                    I confirm this is a real Halaal restaurant and understand that false information may result in removal. 
                    I agree that user-submitted images or videos may appear on Eat Halaal platforms.
                  </Label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex gap-4 pt-6">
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
                  disabled={loading || !termsAccepted}
                  className="flex-1 bg-gradient-to-r from-green-500 to-amber-500 hover:from-green-600 hover:to-amber-600 text-white border-0"
                >
                  {loading ? 'Adding Restaurant...' : 'Add Restaurant'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* Duplicate Restaurant Dialog */}
      <DuplicateRestaurantDialog
        isOpen={showDuplicateDialog}
        onClose={() => setShowDuplicateDialog(false)}
        onContinue={handleContinueWithDuplicate}
        existingRestaurant={duplicateRestaurant}
        newRestaurantName={formData.name}
      />
    </div>
  );
};

export default AddRestaurant;
