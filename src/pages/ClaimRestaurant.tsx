
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import Header from '@/components/Header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Upload, Shield, CheckCircle } from 'lucide-react';

const ClaimRestaurant = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [claimData, setClaimData] = useState({
    contact_email: '',
    phone: '',
    proof_of_ownership: '',
    halaal_certificate: '',
    additional_notes: ''
  });

  useEffect(() => {
    if (id) {
      fetchRestaurant();
    }
  }, [id]);

  const fetchRestaurant = async () => {
    try {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setRestaurant(data);
    } catch (error) {
      console.error('Error fetching restaurant:', error);
      toast.error('Restaurant not found');
      navigate('/restaurants');
    } finally {
      setLoading(false);
    }
  };

  const handleClaim = async () => {
    if (!user) {
      toast.error('Please sign in to claim this restaurant');
      return;
    }

    setClaiming(true);
    try {
      // Update restaurant with owner information
      const { error: updateError } = await supabase
        .from('restaurants')
        .update({
          owner_id: user.id,
          verification_status: 'pending',
          verification_notes: claimData.additional_notes,
          email: claimData.contact_email,
          phone: claimData.phone
        })
        .eq('id', id);

      if (updateError) throw updateError;

      // Add user role as restaurant owner
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: user.id,
          role: 'restaurant_owner',
          restaurant_id: id
        });

      if (roleError && roleError.code !== '23505') { // Ignore duplicate key error
        throw roleError;
      }

      toast.success('Restaurant claim submitted for verification!');
      navigate('/restaurant-dashboard');
    } catch (error) {
      console.error('Error claiming restaurant:', error);
      toast.error('Failed to claim restaurant');
    } finally {
      setClaiming(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant not found</h2>
            <Button onClick={() => navigate('/restaurants')}>
              Back to Restaurants
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Claim Your Restaurant</h1>
          <p className="text-gray-600">
            Verify your ownership of {restaurant.name} to unlock restaurant management features
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Restaurant Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-600" />
                Restaurant Information
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                  <p className="text-gray-600">{restaurant.address}, {restaurant.city}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Cuisine Type</p>
                  <p className="font-medium">{restaurant.cuisine_type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Restaurant Type</p>
                  <p className="font-medium">{restaurant.restaurant_type}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Claim Form */}
          <Card>
            <CardHeader>
              <CardTitle>Verification Requirements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="contact_email">Business Contact Email</Label>
                <Input
                  id="contact_email"
                  type="email"
                  value={claimData.contact_email}
                  onChange={(e) => setClaimData(prev => ({ ...prev, contact_email: e.target.value }))}
                  placeholder="business@restaurant.com"
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone">Business Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={claimData.phone}
                  onChange={(e) => setClaimData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="+27 11 123 4567"
                  required
                />
              </div>

              <div>
                <Label htmlFor="proof_of_ownership">Proof of Ownership (Photo URL)</Label>
                <Input
                  id="proof_of_ownership"
                  type="url"
                  value={claimData.proof_of_ownership}
                  onChange={(e) => setClaimData(prev => ({ ...prev, proof_of_ownership: e.target.value }))}
                  placeholder="Upload a photo of your restaurant storefront"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload a clear photo showing your restaurant's exterior or interior
                </p>
              </div>

              <div>
                <Label htmlFor="halaal_certificate">Halaal Certificate (Photo URL)</Label>
                <Input
                  id="halaal_certificate"
                  type="url"
                  value={claimData.halaal_certificate}
                  onChange={(e) => setClaimData(prev => ({ ...prev, halaal_certificate: e.target.value }))}
                  placeholder="Upload your Halaal certification"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Required: Valid Halaal certification from a recognized body
                </p>
              </div>

              <div>
                <Label htmlFor="additional_notes">Additional Notes</Label>
                <Textarea
                  id="additional_notes"
                  value={claimData.additional_notes}
                  onChange={(e) => setClaimData(prev => ({ ...prev, additional_notes: e.target.value }))}
                  placeholder="Any additional information to help verify your claim..."
                  rows={3}
                />
              </div>

              <Button 
                onClick={handleClaim}
                disabled={claiming || !claimData.contact_email || !claimData.halaal_certificate}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {claiming ? 'Submitting...' : 'Submit Claim for Verification'}
              </Button>

              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-medium text-blue-900 mb-1">What happens next?</p>
                    <ul className="text-blue-700 space-y-1">
                      <li>• Our team will review your submission within 2-3 business days</li>
                      <li>• You'll receive an email confirmation once verified</li>
                      <li>• Access to restaurant dashboard and management tools</li>
                      <li>• Ability to manage menus, view analytics, and more</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default ClaimRestaurant;
