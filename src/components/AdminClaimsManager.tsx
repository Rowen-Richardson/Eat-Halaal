
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Calendar, User, Phone, Mail, FileText, Shield, CheckCircle, X, ExternalLink } from 'lucide-react';

interface RestaurantClaim {
  id: string;
  restaurant_id: string;
  user_id: string;
  business_email: string;
  business_phone: string;
  status: string;
  created_at: string;
  halaal_certificate_url: string;
  proof_of_ownership_url?: string;
  halaal_certificate_expiry_date?: string;
  additional_notes?: string;
  rejection_reason?: string;
  restaurant?: {
    name: string;
    address: string;
    city: string;
    province: string;
  };
  profile?: {
    full_name: string;
    email?: string;
  };
}

const AdminClaimsManager = () => {
  const [claims, setClaims] = useState<RestaurantClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [selectedClaimId, setSelectedClaimId] = useState<string | null>(null);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    try {
      setLoading(true);
      
      // Fetch claims
      const { data: claimsData, error: claimsError } = await supabase
        .from('restaurant_claims')
        .select('*')
        .order('created_at', { ascending: false });

      if (claimsError) {
        console.error('Error fetching claims:', claimsError);
        toast.error('Failed to fetch claims');
        return;
      }

      // Fetch restaurant and profile data separately
      const claimsWithDetails = await Promise.all(
        (claimsData || []).map(async (claim) => {
          try {
            // Fetch restaurant data
            const { data: restaurantData } = await supabase
              .from('restaurants')
              .select('name, address, city, province')
              .eq('id', claim.restaurant_id)
              .single();

            // Fetch profile data
            const { data: profileData } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', claim.user_id)
              .single();

            return {
              ...claim,
              restaurant: restaurantData,
              profile: profileData
            };
          } catch (error) {
            console.error(`Error fetching details for claim ${claim.id}:`, error);
            return claim;
          }
        })
      );

      setClaims(claimsWithDetails);
    } catch (error) {
      console.error('Error in fetchClaims:', error);
      toast.error('Failed to load claims');
    } finally {
      setLoading(false);
    }
  };

  const approveClaim = async (claimId: string) => {
    setProcessingId(claimId);
    try {
      const claim = claims.find(c => c.id === claimId);
      if (!claim) {
        toast.error('Claim not found');
        return;
      }

      // Update claim status
      const { error: claimError } = await supabase
        .from('restaurant_claims')
        .update({ 
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', claimId);

      if (claimError) {
        console.error('Error updating claim:', claimError);
        toast.error('Failed to approve claim');
        return;
      }

      // Update restaurant verification status and halaal certification
      const updateData: any = {
        is_verified: true,
        is_halaal_certified: true,
        claim_status: 'verified',
        owner_id: claim.user_id
      };

      // Add halaal certificate expiry date if provided
      if (claim.halaal_certificate_expiry_date) {
        updateData.halaal_certificate_expiry_date = claim.halaal_certificate_expiry_date;
      }

      const { error: restaurantError } = await supabase
        .from('restaurants')
        .update(updateData)
        .eq('id', claim.restaurant_id);

      if (restaurantError) {
        console.error('Error updating restaurant:', restaurantError);
        toast.error('Failed to update restaurant status');
        return;
      }

      // Add user role for restaurant owner access
      const { error: roleError } = await supabase
        .from('user_roles')
        .upsert({
          user_id: claim.user_id,
          role: 'restaurant_owner',
          restaurant_id: claim.restaurant_id
        });

      if (roleError) {
        console.error('Error adding user role:', roleError);
        // Don't return here as the main approval was successful
      }

      toast.success('Claim approved successfully');
      fetchClaims(); // Refresh the list
    } catch (error) {
      console.error('Error approving claim:', error);
      toast.error('Failed to approve claim');
    } finally {
      setProcessingId(null);
    }
  };

  const rejectClaim = async (claimId: string) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setProcessingId(claimId);
    try {
      const { error } = await supabase
        .from('restaurant_claims')
        .update({ 
          status: 'rejected',
          rejection_reason: rejectionReason,
          reviewed_at: new Date().toISOString(),
          reviewed_by: (await supabase.auth.getUser()).data.user?.id
        })
        .eq('id', claimId);

      if (error) {
        console.error('Error rejecting claim:', error);
        toast.error('Failed to reject claim');
        return;
      }

      toast.success('Claim rejected');
      setRejectionReason('');
      setSelectedClaimId(null);
      fetchClaims();
    } catch (error) {
      console.error('Error rejecting claim:', error);
      toast.error('Failed to reject claim');
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="border-yellow-300 text-yellow-700">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge variant="destructive">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Restaurant Claims</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Restaurant Claims Management</CardTitle>
        <p className="text-sm text-gray-600">
          Review and manage restaurant ownership claims
        </p>
      </CardHeader>
      <CardContent>
        {claims.length === 0 ? (
          <div className="text-center py-8">
            <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No claims to review</p>
          </div>
        ) : (
          <div className="space-y-6">
            {claims.map((claim) => (
              <div key={claim.id} className="border rounded-lg p-6 space-y-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-lg">
                        {claim.restaurant?.name || 'Unknown Restaurant'}
                      </h3>
                      {getStatusBadge(claim.status)}
                    </div>
                    <p className="text-gray-600">
                      {claim.restaurant?.address}, {claim.restaurant?.city}, {claim.restaurant?.province}
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    <Calendar className="h-4 w-4 inline mr-1" />
                    {new Date(claim.created_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Claimant:</span>
                      <span>{claim.profile?.full_name || 'Unknown User'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Business Email:</span>
                      <span>{claim.business_email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Business Phone:</span>
                      <span>{claim.business_phone}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Halaal Certificate:</span>
                      <Button size="sm" variant="outline" asChild>
                        <a href={claim.halaal_certificate_url} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-3 w-3 mr-1" />
                          View
                        </a>
                      </Button>
                    </div>
                    {claim.proof_of_ownership_url && (
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">Proof of Ownership:</span>
                        <Button size="sm" variant="outline" asChild>
                          <a href={claim.proof_of_ownership_url} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3 w-3 mr-1" />
                            View
                          </a>
                        </Button>
                      </div>
                    )}
                    {claim.halaal_certificate_expiry_date && (
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">Certificate Expiry:</span>
                        <span>{new Date(claim.halaal_certificate_expiry_date).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>

                {claim.additional_notes && (
                  <div>
                    <span className="font-medium">Additional Notes:</span>
                    <p className="text-gray-700 mt-1">{claim.additional_notes}</p>
                  </div>
                )}

                {claim.status === 'rejected' && claim.rejection_reason && (
                  <div className="bg-red-50 border border-red-200 rounded p-3">
                    <span className="font-medium text-red-800">Rejection Reason:</span>
                    <p className="text-red-700 mt-1">{claim.rejection_reason}</p>
                  </div>
                )}

                {claim.status === 'pending' && (
                  <div className="flex gap-3 pt-4 border-t">
                    <Button
                      onClick={() => approveClaim(claim.id)}
                      disabled={processingId === claim.id}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      {processingId === claim.id ? 'Approving...' : 'Approve'}
                    </Button>
                    
                    <div className="flex gap-2 flex-1">
                      {selectedClaimId === claim.id ? (
                        <>
                          <Textarea
                            placeholder="Enter rejection reason..."
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            className="flex-1"
                            rows={2}
                          />
                          <div className="flex flex-col gap-2">
                            <Button
                              onClick={() => rejectClaim(claim.id)}
                              disabled={processingId === claim.id || !rejectionReason.trim()}
                              variant="destructive"
                              size="sm"
                            >
                              {processingId === claim.id ? 'Rejecting...' : 'Reject'}
                            </Button>
                            <Button
                              onClick={() => {
                                setSelectedClaimId(null);
                                setRejectionReason('');
                              }}
                              variant="outline"
                              size="sm"
                            >
                              Cancel
                            </Button>
                          </div>
                        </>
                      ) : (
                        <Button
                          onClick={() => setSelectedClaimId(claim.id)}
                          variant="outline"
                          className="border-red-300 text-red-700 hover:bg-red-50"
                        >
                          <X className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AdminClaimsManager;
