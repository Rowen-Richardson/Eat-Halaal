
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
import { Shield, CheckCircle, AlertCircle, Clock } from 'lucide-react';

const ClaimRestaurant = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [existingClaim, setExistingClaim] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [claimData, setClaimData] = useState({
    business_email: '',
    business_phone: '',
    proof_of_ownership_url: '',
    halaal_certificate_url: '',
    additional_notes: ''
  });

  useEffect(() => {
    if (id && user) {
      fetchRestaurantAndClaim();
    }
  }, [id, user]);

  const fetchRestaurantAndClaim = async () => {
    try {
      // Fetch restaurant
      const { data: restaurantData, error: restaurantError } = await supabase
        .from('restaurants')
        .select('*')
        .eq('id', id)
        .single();

      if (restaurantError) throw restaurantError;
      setRestaurant(restaurantData);

      // Check for existing claim
      const { data: claimData, error: claimError } = await supabase
        .from('restaurant_claims')
        .select('*')
        .eq('restaurant_id', id)
        .eq('user_id', user?.id)
        .maybeSingle();

      if (claimError && claimError.code !== 'PGRST116') throw claimError;
      setExistingClaim(claimData);

      if (claimData) {
        setClaimData({
          business_email: claimData.business_email || '',
          business_phone: claimData.business_phone || '',
          proof_of_ownership_url: claimData.proof_of_ownership_url || '',
          halaal_certificate_url: claimData.halaal_certificate_url || '',
          additional_notes: claimData.additional_notes || ''
        });
      }
    } catch (error) {
      console.error('Error fetching restaurant and claim:', error);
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

    if (!claimData.business_email || !claimData.halaal_certificate_url) {
      toast.error('Please fill in all required fields');
      return;
    }

    setClaiming(true);
    try {
      if (existingClaim) {
        // Update existing claim
        const { error } = await supabase
          .from('restaurant_claims')
          .update({
            ...claimData,
            status: 'pending',
            updated_at: new Date().toISOString()
          })
          .eq('id', existingClaim.id);

        if (error) throw error;
        toast.success('Claim updated and resubmitted for review!');
      } else {
        // Create new claim
        const { error } = await supabase
          .from('restaurant_claims')
          .insert({
            restaurant_id: id,
            user_id: user.id,
            ...claimData
          });

        if (error) throw error;
        toast.success('Restaurant claim submitted for verification!');
      }

      // Update restaurant claim status
      await supabase
        .from('restaurants')
        .update({ claim_status: 'pending' })
        .eq('id', id);

      navigate('/dashboard');
    } catch (error) {
      console.error('Error submitting claim:', error);
      toast.error('Failed to submit claim');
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

  // Show claim status if claim exists
  if (existingClaim && existingClaim.status !== 'rejected') {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="p-8 text-center">
              {existingClaim.status === 'pending' && (
                <>
                  <Clock className="h-16 w-16 text-yellow-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Claim Under Review</h2>
                  <p className="text-gray-600 mb-6">
                    Your claim for {restaurant.name} is currently being reviewed by our team. 
                    We'll notify you once a decision has been made.
                  </p>
                </>
              )}
              {existingClaim.status === 'approved' && (
                <>
                  <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">Claim Approved!</h2>
                  <p className="text-gray-600 mb-6">
                    Your claim for {restaurant.name} has been approved. You can now access the restaurant dashboard.
                  </p>
                  <Button 
                    onClick={() => navigate('/restaurant-dashboard')}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    Go to Restaurant Dashboard
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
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

        {existingClaim?.status === 'rejected' && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 text-red-600" />
                <div>
                  <p className="font-medium text-red-900">Previous Claim Rejected</p>
                  <p className="text-sm text-red-700">
                    {existingClaim.rejection_reason || 'Please review your information and resubmit.'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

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
              <CardTitle>
                {existingClaim?.status === 'rejected' ? 'Resubmit Claim' : 'Verification Requirements'}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <Label htmlFor="business_email">Business Contact Email *</Label>
                <Input
                  id="business_email"
                  type="email"
                  value={claimData.business_email}
                  onChange={(e) => setClaimData(prev => ({ ...prev, business_email: e.target.value }))}
                  placeholder="business@restaurant.com"
                  required
                />
              </div>

              <div>
                <Label htmlFor="business_phone">Business Phone Number</Label>
                <Input
                  id="business_phone"
                  type="tel"
                  value={claimData.business_phone}
                  onChange={(e) => setClaimData(prev => ({ ...prev, business_phone: e.target.value }))}
                  placeholder="+27 11 123 4567"
                />
              </div>

              <div>
                <Label htmlFor="proof_of_ownership_url">Proof of Ownership (Photo URL)</Label>
                <Input
                  id="proof_of_ownership_url"
                  type="url"
                  value={claimData.proof_of_ownership_url}
                  onChange={(e) => setClaimData(prev => ({ ...prev, proof_of_ownership_url: e.target.value }))}
                  placeholder="Upload a photo of your restaurant storefront"
                />
                <p className="text-xs text-gray-500 mt-1">
                  Upload a clear photo showing your restaurant's exterior or interior
                </p>
              </div>

              <div>
                <Label htmlFor="halaal_certificate_url">Halaal Certificate (Photo URL) *</Label>
                <Input
                  id="halaal_certificate_url"
                  type="url"
                  value={claimData.halaal_certificate_url}
                  onChange={(e) => setClaimData(prev => ({ ...prev, halaal_certificate_url: e.target.value }))}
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
                disabled={claiming || !claimData.business_email || !claimData.halaal_certificate_url}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {claiming ? 'Submitting...' : existingClaim?.status === 'rejected' ? 'Resubmit Claim' : 'Submit Claim for Verification'}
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
