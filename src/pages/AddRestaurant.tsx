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
import MultiSelectDropdown from '@/components/MultiSelectDropdown';
import DuplicateRestaurantDialog from '@/components/DuplicateRestaurantDialog';
import { Upload, Phone, Globe, Camera, FileText, Shield } from 'lucide-react';
import { checkForDuplicateRestaurant } from '@/utils/duplicateDetection';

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
  restaurant_type: string[];
  cuisine_type: string[];
  certification_body: string;
  cert_expiry_date: string;
  is_owner: boolean;
  owner_name: string;
  business_email: string;
  business_phone: string;
  terms_accepted: boolean;
}

const AddRestaurant = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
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
    restaurant_type: [],
    cuisine_type: [],
    certification_body: '',
    cert_expiry_date: '',
    is_owner: false,
    owner_name: '',
    business_email: '',
    business_phone: '',
    terms_accepted: false,
  });
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [certificateFile, setCertificateFile] = useState<File | null>(null);
  const [proofOfOwnershipFile, setProofOfOwnershipFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [duplicateDialog, setDuplicateDialog] = useState<{
    isOpen: boolean;
    existingRestaurant?: any;
  }>({ isOpen: false });

  const provinces = [
    'Eastern Cape',
    'Free State',
    'Gauteng',
    'KwaZulu-Natal',
    'Limpopo',
    'Mpumalanga',
    'Northern Cape',
    'North West',
    'Western Cape'
  ];

  const restaurantTypes = [
    { value: 'fast_food', label: 'Fast Food' },
    { value: 'sit_in', label: 'Sit-In' },
    { value: 'takeaway', label: 'Takeaway' },
    { value: 'fine_dining', label: 'Fine Dining' },
    { value: 'food_truck', label: 'Food Truck' },
    { value: 'bakery', label: 'Bakery' },
    { value: 'casual_dining', label: 'Casual Dining' },
    { value: 'cafe', label: 'Cafe' }
  ];

  const cuisineTypes = [
    { value: 'middle_eastern', label: 'Middle Eastern' },
    { value: 'indian', label: 'Indian' },
    { value: 'american', label: 'American' },
    { value: 'chinese', label: 'Chinese' },
    { value: 'turkish', label: 'Turkish' },
    { value: 'italian', label: 'Italian' },
    { value: 'mexican', label: 'Mexican' },
    { value: 'thai', label: 'Thai' },
    { value: 'mediterranean', label: 'Mediterranean' },
    { value: 'pakistani', label: 'Pakistani' },
    { value: 'lebanese', label: 'Lebanese' },
    { value: 'other', label: 'Other' }
  ];

  const certificationBodies = [
    'SANHA', 'Halaal Foundation', 'MJC', 'NIHT', 'Other'
  ];

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleFileUpload = (files: FileList | null, type: 'images' | 'certificate' | 'proof_of_ownership') => {
    if (!files) return;

    if (type === 'images') {
      const validFiles = Array.from(files).filter(file => 
        file.type.startsWith('image/') && file.size <= 5 * 1024 * 1024
      ).slice(0, 5);
      setSelectedImages(prev => [...prev, ...validFiles].slice(0, 5));
    } else if (type === 'certificate') {
      setCertificateFile(files[0]);
    } else if (type === 'proof_of_ownership') {
      setProofOfOwnershipFile(files[0]);
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const submitRestaurant = async (bypassDuplicateCheck = false) => {
    if (!user || !formData.terms_accepted) {
      toast.error('Please accept the terms and conditions');
      return;
    }

    if (!formData.name || !formData.address || !formData.city || !formData.province) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Owner-specific validation
    if (formData.is_owner) {
      if (!formData.owner_name || !formData.business_email || !formData.business_phone) {
        toast.error('Please fill in all required owner information');
        return;
      }
      if (!certificateFile) {
        toast.error('Please upload your Halaal certificate');
        return;
      }
    }

    // Check for duplicates unless bypassed
    if (!bypassDuplicateCheck) {
      console.log('Checking for duplicate restaurant...');
      try {
        const duplicateResult = await checkForDuplicateRestaurant(
          formData.name,
          formData.address,
          formData.city,
          formData.province
        );

        if (duplicateResult.isDuplicate && duplicateResult.existingRestaurant) {
          setDuplicateDialog({
            isOpen: true,
            existingRestaurant: duplicateResult.existingRestaurant
          });
          return;
        }
      } catch (error) {
        console.error('Error checking for duplicates:', error);
        // Continue with submission if duplicate check fails
      }
    }

    setLoading(true);
    try {
      // Upload files first
      let imageUrls: string[] = [];
      let certificateUrl = '';
      let proofOfOwnershipUrl = '';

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

      // Upload certificate if provided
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

      // Upload proof of ownership if provided
      if (proofOfOwnershipFile) {
        const fileExt = proofOfOwnershipFile.name.split('.').pop();
        const fileName = `proof_of_ownership/${user.id}/${Date.now()}.${fileExt}`;
        
        const { data, error } = await supabase.storage
          .from('restaurant-documents')
          .upload(fileName, proofOfOwnershipFile);

        if (!error) {
          const { data: { publicUrl } } = supabase.storage
            .from('restaurant-documents')
            .getPublicUrl(fileName);
          proofOfOwnershipUrl = publicUrl;
        }
      }

      // Create restaurant entry with proper type handling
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
        restaurant_type: (formData.restaurant_type[0] || 'casual_dining') as 'fast_food' | 'takeaway' | 'fine_dining' | 'food_truck' | 'bakery' | 'casual_dining' | 'cafe',
        cuisine_type: formData.cuisine_type[0]?.toLowerCase() || 'other',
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

      // If user is claiming ownership, create a claim request
      if (formData.is_owner && restaurant) {
        const claimData = {
          restaurant_id: restaurant.id,
          user_id: user.id,
          business_email: formData.business_email,
          business_phone: formData.business_phone,
          halaal_certificate_url: certificateUrl,
          halaal_certificate_expiry_date: formData.cert_expiry_date || null,
          proof_of_ownership_url: proofOfOwnershipUrl,
          additional_notes: `Owner claimed during restaurant submission. Owner name: ${formData.owner_name}`,
          status: 'pending'
        };

        const { error: claimError } = await supabase
          .from('restaurant_claims')
          .insert(claimData);

        if (claimError) {
          console.error('Error creating claim:', claimError);
          // Don't fail the whole process if claim creation fails
        }

        toast.success('Restaurant submitted successfully! Your ownership claim is being reviewed.');
      } else {
        toast.success('Thank you for helping grow the Eat Halaal community! We\'ll review your submission and publish it soon.');
      }

      navigate('/restaurants');
    } catch (error) {
      console.error('Error adding restaurant:', error);
      toast.error('Error adding restaurant. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDuplicateDialogAction = (action: 'submit' | 'cancel') => {
    setDuplicateDialog({ isOpen: false });
    if (action === 'submit') {
      submitRestaurant(true); // Bypass duplicate check
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-green-100">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent mb-2">
            Add a Restaurant
          </h1>
          <p className="text-green-700 text-lg">Can't find your favourite Halaal spot? Help others by listing it here!</p>
        </div>

        <Card className="shadow-2xl border-green-200 bg-gradient-to-br from-white to-green-50/30">
          <CardHeader className="bg-gradient-to-r from-green-600 to-emerald-600 text-white">
            <CardTitle className="text-2xl">Restaurant Details</CardTitle>
          </CardHeader>
          <CardContent className="p-8 space-y-6">
            
            {/* Restaurant Name & Description */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="name" className="text-green-700 font-medium">Restaurant Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  placeholder="Enter restaurant name"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="phone" className="text-green-700 font-medium">Phone Number</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="Enter phone number"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="description" className="text-green-700 font-medium">Description (Optional)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                placeholder="Brief description of the restaurant"
                className="border-green-300 focus:border-green-500 bg-white/80"
              />
            </div>

            {/* Address & Location */}
            <div>
              <Label htmlFor="address" className="text-green-700 font-medium">Street Address *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                placeholder="Enter street address"
                className="border-green-300 focus:border-green-500 bg-white/80"
                required
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="city" className="text-green-700 font-medium">City *</Label>
                <Input
                  id="city"
                  value={formData.city}
                  onChange={(e) => handleInputChange('city', e.target.value)}
                  placeholder="Enter city"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                  required
                />
              </div>
              
              <div>
                <Label htmlFor="province" className="text-green-700 font-medium">Province *</Label>
                <Select value={formData.province} onValueChange={(value) => handleInputChange('province', value)}>
                  <SelectTrigger className="border-green-300 focus:border-green-500 bg-white/80">
                    <SelectValue placeholder="Select province" />
                  </SelectTrigger>
                  <SelectContent className="bg-white border-green-200">
                    {provinces.map(province => (
                      <SelectItem key={province} value={province}>{province}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Contact Information */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label htmlFor="whatsapp" className="text-green-700 font-medium">WhatsApp (Optional)</Label>
                <Input
                  id="whatsapp"
                  value={formData.whatsapp}
                  onChange={(e) => handleInputChange('whatsapp', e.target.value)}
                  placeholder="Enter WhatsApp number"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                />
              </div>
              
              <div>
                <Label htmlFor="email" className="text-green-700 font-medium">Email (Optional)</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  placeholder="Enter email address"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="website" className="text-green-700 font-medium">Website (Optional)</Label>
              <Input
                id="website"
                value={formData.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
                placeholder="Enter website URL"
                className="border-green-300 focus:border-green-500 bg-white/80"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <Label htmlFor="instagram" className="text-green-700 font-medium">Instagram</Label>
                <Input
                  id="instagram"
                  value={formData.instagram}
                  onChange={(e) => handleInputChange('instagram', e.target.value)}
                  placeholder="@username"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                />
              </div>
              <div>
                <Label htmlFor="tiktok" className="text-green-700 font-medium">TikTok</Label>
                <Input
                  id="tiktok"
                  value={formData.tiktok}
                  onChange={(e) => handleInputChange('tiktok', e.target.value)}
                  placeholder="@username"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                />
              </div>
              <div>
                <Label htmlFor="facebook" className="text-green-700 font-medium">Facebook</Label>
                <Input
                  id="facebook"
                  value={formData.facebook}
                  onChange={(e) => handleInputChange('facebook', e.target.value)}
                  placeholder="Page name"
                  className="border-green-300 focus:border-green-500 bg-white/80"
                />
              </div>
            </div>

            {/* Restaurant Type & Cuisine with MultiSelect */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <Label className="text-green-700 font-medium">Restaurant Type</Label>
                <MultiSelectDropdown
                  options={restaurantTypes}
                  selectedValues={formData.restaurant_type}
                  onSelectionChange={(values) => handleInputChange('restaurant_type', values)}
                  placeholder="Select restaurant type(s)"
                  searchPlaceholder="Search restaurant types..."
                />
              </div>
              
              <div>
                <Label className="text-green-700 font-medium">Cuisine Type</Label>
                <MultiSelectDropdown
                  options={cuisineTypes}
                  selectedValues={formData.cuisine_type}
                  onSelectionChange={(values) => handleInputChange('cuisine_type', values)}
                  placeholder="Select cuisine type(s)"
                  searchPlaceholder="Search cuisine types..."
                />
              </div>
            </div>

            {/* Photos Upload Box */}
            <div>
              <Label htmlFor="photos" className="text-green-700 font-medium">Restaurant Photos (Optional but Encouraged)</Label>
              <div 
                className="mt-2 border-2 border-dashed border-green-300 rounded-lg p-6 bg-gradient-to-br from-white to-green-50/50 hover:border-green-400 transition-colors cursor-pointer"
                onClick={() => document.getElementById('photos')?.click()}
              >
                <div className="text-center">
                  <Camera className="mx-auto h-12 w-12 text-green-400 mb-3" />
                  <div className="flex text-sm text-green-600 justify-center">
                    <span className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500">
                      Upload photos
                    </span>
                    <p className="pl-1">or drag and drop</p>
                  </div>
                  <p className="text-xs text-green-500">PNG, JPG, GIF up to 5MB each (max 5 images)</p>
                </div>
                <input
                  id="photos"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => handleFileUpload(e.target.files, 'images')}
                  className="sr-only"
                />
              </div>
              {selectedImages.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {selectedImages.map((file, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-20 object-cover rounded border border-green-200"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Ownership & Halaal Certification */}
            <div className="flex items-center space-x-2">
              <Checkbox
                id="is_owner"
                checked={formData.is_owner}
                onCheckedChange={(checked) => handleInputChange('is_owner', checked)}
                className="border-green-300"
              />
              <Label htmlFor="is_owner" className="text-green-700 font-medium">Are you the owner of this restaurant?</Label>
            </div>
            
            {formData.is_owner && (
              <div className="space-y-6 p-6 bg-gradient-to-br from-green-50 to-emerald-50/50 rounded-lg border border-green-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="owner_name" className="text-green-700 font-medium">Your Full Name *</Label>
                    <Input
                      id="owner_name"
                      value={formData.owner_name}
                      onChange={(e) => handleInputChange('owner_name', e.target.value)}
                      placeholder="Enter your full name"
                      className="border-green-300 focus:border-green-500 bg-white/80"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="business_email" className="text-green-700 font-medium">Business Email *</Label>
                    <Input
                      id="business_email"
                      type="email"
                      value={formData.business_email}
                      onChange={(e) => handleInputChange('business_email', e.target.value)}
                      placeholder="Enter business email"
                      className="border-green-300 focus:border-green-500 bg-white/80"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="business_phone" className="text-green-700 font-medium">Business Phone *</Label>
                  <Input
                    id="business_phone"
                    value={formData.business_phone}
                    onChange={(e) => handleInputChange('business_phone', e.target.value)}
                    placeholder="Enter business phone number"
                    className="border-green-300 focus:border-green-500 bg-white/80"
                    required
                  />
                </div>

                {/* Halaal Certification Section */}
                <div className="space-y-4 pt-4 border-t border-green-200">
                  <h4 className="text-lg font-semibold text-green-800 flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Halaal Certification *
                  </h4>
                  
                  {/* Certificate Upload Box */}
                  <div>
                    <Label htmlFor="certificate" className="text-green-700 font-medium">Upload Certificate (Image or PDF) *</Label>
                    <div 
                      className="mt-2 border-2 border-dashed border-green-300 rounded-lg p-6 bg-gradient-to-br from-white to-green-50/50 hover:border-green-400 transition-colors cursor-pointer"
                      onClick={() => document.getElementById('certificate')?.click()}
                    >
                      <div className="text-center">
                        <FileText className="mx-auto h-12 w-12 text-green-400 mb-3" />
                        <div className="flex text-sm text-green-600 justify-center">
                          <span className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-green-500">
                            Upload certificate
                          </span>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-green-500">PNG, JPG, PDF up to 10MB</p>
                        {certificateFile && (
                          <p className="text-sm text-green-600 mt-2 font-medium">✓ {certificateFile.name}</p>
                        )}
                      </div>
                      <input
                        id="certificate"
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => handleFileUpload(e.target.files, 'certificate')}
                        className="sr-only"
                      />
                    </div>
                  </div>

                  {/* Proof of Ownership Upload */}
                  <div>
                    <Label htmlFor="proof_of_ownership" className="text-green-700 font-medium">Proof of Ownership (Optional)</Label>
                    <div 
                      className="mt-2 border-2 border-dashed border-green-300 rounded-lg p-6 bg-gradient-to-br from-white to-green-50/50 hover:border-green-400 transition-colors cursor-pointer"
                      onClick={() => document.getElementById('proof_of_ownership')?.click()}
                    >
                      <div className="text-center">
                        <FileText className="mx-auto h-12 w-12 text-green-400 mb-3" />
                        <div className="flex text-sm text-green-600 justify-center">
                          <span className="relative cursor-pointer bg-white rounded-md font-medium text-green-600 hover:text-green-500">
                            Upload proof of ownership
                          </span>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-green-500">Business license, lease agreement, etc.</p>
                        {proofOfOwnershipFile && (
                          <p className="text-sm text-green-600 mt-2 font-medium">✓ {proofOfOwnershipFile.name}</p>
                        )}
                      </div>
                      <input
                        id="proof_of_ownership"
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => handleFileUpload(e.target.files, 'proof_of_ownership')}
                        className="sr-only"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="certification_body" className="text-green-700 font-medium">Certification Body</Label>
                      <Select value={formData.certification_body} onValueChange={(value) => handleInputChange('certification_body', value)}>
                        <SelectTrigger className="border-green-300 focus:border-green-500 bg-white/80">
                          <SelectValue placeholder="Select certification body" />
                        </SelectTrigger>
                        <SelectContent className="bg-white border-green-200">
                          {certificationBodies.map(body => (
                            <SelectItem key={body} value={body}>{body}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label htmlFor="cert_expiry" className="text-green-700 font-medium">Certificate Expiry Date</Label>
                      <Input
                        id="cert_expiry"
                        type="date"
                        value={formData.cert_expiry_date}
                        onChange={(e) => handleInputChange('cert_expiry_date', e.target.value)}
                        className="border-green-300 focus:border-green-500 bg-white/80"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Terms & Submit */}
            <div className="space-y-6 pt-6 border-t border-green-200">
              <div className="flex items-start space-x-2">
                <Checkbox
                  id="terms"
                  checked={formData.terms_accepted}
                  onCheckedChange={(checked) => handleInputChange('terms_accepted', checked)}
                  className="border-green-300 mt-1"
                />
                <div>
                  <Label htmlFor="terms" className="text-green-700 font-medium">
                    I confirm this is a real Halaal restaurant and understand Eat Halaal may contact the restaurant to verify.
                  </Label>
                  <p className="text-xs text-green-600 mt-1">
                    User-submitted images or videos may appear on Eat Halaal platforms
                  </p>
                </div>
              </div>
              
              <Button 
                onClick={() => submitRestaurant(false)} 
                disabled={!formData.terms_accepted || loading}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white font-semibold py-3 text-lg shadow-lg"
              >
                {loading ? 'Submitting...' : 'Submit Restaurant for Review'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <DuplicateRestaurantDialog
        isOpen={duplicateDialog.isOpen}
        existingRestaurant={duplicateDialog.existingRestaurant}
        onConfirm={() => handleDuplicateDialogAction('submit')}
        onCancel={() => handleDuplicateDialogAction('cancel')}
      />
    </div>
  );
};

export default AddRestaurant;
