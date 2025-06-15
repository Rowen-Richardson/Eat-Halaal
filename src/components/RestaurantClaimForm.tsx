
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import FileUpload from '@/components/ui/file-upload';
import { CalendarIcon, Plus, Search, Shield } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';

const RestaurantClaimForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    halaal_certificate_url: '',
    proof_of_ownership_url: '',
    certification_body: 'SANHA',
    certificate_expiry_date: null as Date | null
  });

  const [files, setFiles] = useState({
    halaalCertificate: null as File | null,
    proofOfOwnership: null as File | null
  });

  const [previews, setPreviews] = useState({
    halaalCertificate: '',
    proofOfOwnership: ''
  });

  const certificationBodies = [
    'SANHA',
    'MJC',
    'NIHT',
    'ICSA',
    'NHIF',
    'Other'
  ];

  const handleAddRestaurant = () => {
    navigate('/add-restaurant');
  };

  const handleSearchAndClaim = () => {
    navigate('/claim-restaurant-search');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Welcome Section */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center mb-4">
          <Shield className="h-12 w-12 text-green-600 mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Restaurant Owner Dashboard</h1>
        </div>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Welcome! To access your restaurant dashboard, you'll need to either add a new restaurant or claim ownership of an existing one.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="border-green-200 hover:border-green-300 transition-colors cursor-pointer" onClick={handleAddRestaurant}>
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Plus className="h-8 w-8 text-green-600" />
            </div>
            <CardTitle className="text-green-700">Add New Restaurant</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-center">
              Add a new restaurant to our platform and claim ownership during the process.
            </p>
            <Button 
              className="w-full mt-4 bg-green-600 hover:bg-green-700"
              onClick={handleAddRestaurant}
            >
              Add Restaurant
            </Button>
          </CardContent>
        </Card>

        <Card className="border-blue-200 hover:border-blue-300 transition-colors cursor-pointer" onClick={handleSearchAndClaim}>
          <CardHeader className="text-center">
            <div className="flex items-center justify-center mb-2">
              <Search className="h-8 w-8 text-blue-600" />
            </div>
            <CardTitle className="text-blue-700">Search & Claim</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-center">
              Find your existing restaurant on our platform and claim ownership.
            </p>
            <Button 
              className="w-full mt-4 bg-blue-600 hover:bg-blue-700"
              onClick={handleSearchAndClaim}
            >
              Search & Claim
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Claim Requirements Info */}
      <Card className="bg-gradient-to-br from-blue-50 to-green-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-900">
            <Shield className="h-5 w-5" />
            Restaurant Claiming Requirements
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <h3 className="font-semibold text-blue-900 mb-3">To claim a restaurant, you'll need:</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-blue-800 mb-2">Required Documents:</h4>
                <div className="space-y-2 text-sm text-blue-700">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong>Halaal Certificate:</strong> Valid certification from a recognized body (SANHA, MJC, etc.)</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong>Proof of Ownership:</strong> Business registration, lease agreement, or other ownership documentation</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong>Business Contact:</strong> Valid business email address</p>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-blue-800 mb-2">Process Timeline:</h4>
                <div className="space-y-2 text-sm text-blue-700">
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong>Step 1:</strong> Submit claim with required documents</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong>Step 2:</strong> Admin review (2-3 business days)</p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                    <p><strong>Step 3:</strong> Access granted to restaurant dashboard</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> All restaurants on our platform must be Halaal certified. 
                Your certificate will be verified during the claim process and displayed to customers.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sample Claim Form Preview */}
      <Card className="border-gray-200">
        <CardHeader>
          <CardTitle className="text-gray-700">Preview: Claim Form Requirements</CardTitle>
          <p className="text-sm text-gray-600">Here's what you'll need to fill out when claiming a restaurant:</p>
        </CardHeader>
        <CardContent className="space-y-6 opacity-60 pointer-events-none">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Business Contact Email *</Label>
              <Input placeholder="business@restaurant.com" disabled />
            </div>
            
            <div>
              <Label>Business Phone Number</Label>
              <Input placeholder="+27 11 123 4567" disabled />
            </div>
          </div>

          <div>
            <Label>Halaal Certification *</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <div className="text-gray-400 text-sm">Upload Certificate (Image or PDF)</div>
              <div className="text-xs text-gray-400 mt-1">PNG, JPG, PDF up to 10MB</div>
            </div>
          </div>

          <div>
            <Label>Proof of Ownership (Optional)</Label>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <div className="text-gray-400 text-sm">Upload proof of ownership</div>
              <div className="text-xs text-gray-400 mt-1">Business registration, lease agreement, etc.</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label>Certification Body *</Label>
              <Select disabled>
                <SelectTrigger>
                  <SelectValue placeholder="Select certification body" />
                </SelectTrigger>
                <SelectContent>
                  {certificationBodies.map(body => (
                    <SelectItem key={body} value={body.toLowerCase()}>
                      {body}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Certificate Expiry Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal text-gray-400"
                    disabled
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    Pick expiration date
                  </Button>
                </PopoverTrigger>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantClaimForm;
