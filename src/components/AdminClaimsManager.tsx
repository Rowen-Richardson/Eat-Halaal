import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Eye, CheckCircle, XCircle, Clock, ExternalLink, Mail, Phone, FileImage, AlertCircle, Calendar, User } from 'lucide-react';

interface RestaurantClaim {
  id: string;
  restaurant_id: string;
  user_id: string;
  business_email: string;
  business_phone: string;
  proof_of_ownership_url: string | null;
  halaal_certificate_url: string;
  halaal_certificate_expiry_date: string | null;
  additional_notes: string | null;
  status: string;
  created_at: string;
  restaurants: {
    name: string;
    address: string;
    city: string;
    province: string;
  } | null;
  profiles: {
    full_name: string | null;
    email?: string | null;
  } | null;
}

interface AdminClaimsManagerProps {
  onClaimsUpdate?: () => void;
}

const AdminClaimsManager = ({ onClaimsUpdate }: AdminClaimsManagerProps) => {
  const [claims, setClaims] = useState<RestaurantClaim[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClaim, setSelectedClaim] = useState<RestaurantClaim | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [processingClaim, setProcessingClaim] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [error, setError] = useState<string | null>(null);
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    console.log('Fetching restaurant claims...');
    setError(null);
    
    try {
      // First fetch the claims with restaurants data
      const { data: claimsData, error: claimsError } = await supabase
        .from('restaurant_claims')
        .select(`
          *,
          restaurants (
            name,
            address,
            city,
            province
          )
        `)
        .order('created_at', { ascending: false });

      console.log('Claims query result:', { data: claimsData, error: claimsError });

      if (claimsError) {
        console.error('Error fetching claims:', claimsError);
        setError(`Database error: ${claimsError.message}`);
        throw claimsError;
      }

      if (!claimsData || claimsData.length === 0) {
        console.log('No claims found');
        setClaims([]);
        setError('No restaurant claims found in the database.');
        return;
      }

      // Get unique user IDs from claims
      const userIds = [...new Set(claimsData.map(claim => claim.user_id))];
      
      // Fetch profiles for these users separately
      const { data: profilesData, error: profilesError } = await supabase
        .from('profiles')
        .select('id, full_name')
        .in('id', userIds);

      if (profilesError) {
        console.error('Error fetching profiles:', profilesError);
        // Continue without profile data rather than failing completely
      }

      // Combine claims with profile data
      const transformedData: RestaurantClaim[] = claimsData.map(claim => {
        const profile = profilesData?.find(p => p.id === claim.user_id);
        return {
          ...claim,
          profiles: profile ? { full_name: profile.full_name } : null
        };
      });
      
      console.log('Transformed claims data:', transformedData);
      setClaims(transformedData);
      
    } catch (error) {
      console.error('Error fetching claims:', error);
      setError(`Failed to fetch claims: ${error}`);
      toast.error('Failed to fetch claims');
    } finally {
      setLoading(false);
    }
  };

  const handleApproveClaim = async (claimId: string, restaurantId: string, userId: string) => {
    if (!expiryDate) {
      toast.error('Please set the halal certificate expiry date');
      return;
    }

    setProcessingClaim(claimId);
    console.log('Approving claim:', { claimId, restaurantId, userId, expiryDate });
    
    try {
      // Update claim status with expiry date
      const { error: claimError } = await supabase
        .from('restaurant_claims')
        .update({
          status: 'approved',
          reviewed_at: new Date().toISOString(),
          halaal_certificate_expiry_date: expiryDate
        })
        .eq('id', claimId);

      if (claimError) {
        console.error('Error updating claim:', claimError);
        throw claimError;
      }

      // Update restaurant with verification and ownership
      const { error: restaurantError } = await supabase
        .from('restaurants')
        .update({
          owner_id: userId,
          claim_status: 'verified',
          is_verified: true,
          verification_status: 'verified',
          is_halaal_certified: true,
          halaal_certificate_expiry_date: expiryDate
        })
        .eq('id', restaurantId);

      if (restaurantError) {
        console.error('Error updating restaurant:', restaurantError);
        throw restaurantError;
      }

      // Add restaurant owner role
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: 'restaurant_owner',
          restaurant_id: restaurantId
        });

      if (roleError && roleError.code !== '23505') { // Ignore duplicate key error
        console.error('Error adding user role:', roleError);
        throw roleError;
      }

      console.log('Claim approved successfully');
      toast.success('Claim approved and restaurant verified! User now has full restaurant dashboard access.');
      setExpiryDate('');
      setSelectedClaim(null);
      
      // Refresh the claims list
      await fetchClaims();
      onClaimsUpdate?.();
    } catch (error) {
      console.error('Error approving claim:', error);
      toast.error('Failed to approve claim');
    } finally {
      setProcessingClaim(null);
    }
  };

  const handleRejectClaim = async (claimId: string, restaurantId: string) => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setProcessingClaim(claimId);
    console.log('Rejecting claim:', { claimId, restaurantId, rejectionReason });
    
    try {
      // Update claim status
      const { error: claimError } = await supabase
        .from('restaurant_claims')
        .update({
          status: 'rejected',
          reviewed_at: new Date().toISOString(),
          rejection_reason: rejectionReason
        })
        .eq('id', claimId);

      if (claimError) {
        console.error('Error updating claim:', claimError);
        throw claimError;
      }

      // Update restaurant
      const { error: restaurantError } = await supabase
        .from('restaurants')
        .update({
          claim_status: 'rejected',
          verification_status: 'rejected',
          is_verified: false,
          is_halaal_certified: false
        })
        .eq('id', restaurantId);

      if (restaurantError) {
        console.error('Error updating restaurant:', restaurantError);
        throw restaurantError;
      }

      console.log('Claim rejected successfully');
      toast.success('Claim rejected. User can resubmit with corrected information.');
      setRejectionReason('');
      setSelectedClaim(null);
      
      // Refresh the claims list
      await fetchClaims();
      onClaimsUpdate?.();
    } catch (error) {
      console.error('Error rejecting claim:', error);
      toast.error('Failed to reject claim');
    } finally {
      setProcessingClaim(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600"><Clock className="h-3 w-3 mr-1" />Pending Review</Badge>;
      case 'approved':
        return <Badge variant="outline" className="text-green-600 border-green-600"><CheckCircle className="h-3 w-3 mr-1" />Approved & Verified</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatDate = (date: string | null) => {
    if (!date) return 'Not provided';
    return new Date(date).toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isExpiryNear = (date: string | null) => {
    if (!date) return false;
    const expiryDate = new Date(date);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30; // Expiry within 30 days
  };

  const isExpired = (date: string | null) => {
    if (!date) return false;
    const expiryDate = new Date(date);
    const today = new Date();
    return expiryDate < today;
  };

  const filteredClaims = claims.filter(claim => {
    if (filter === 'all') return true;
    return claim.status === filter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Claims Verification</h2>
        <p className="text-gray-600">Review ownership claims and verify halaal certificates</p>
      </div>

      {/* Error Display */}
      {error && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-red-900 mb-2">Issue Detected</h3>
                <p className="text-sm text-red-800">{error}</p>
                <Button 
                  onClick={fetchClaims} 
                  variant="outline" 
                  size="sm" 
                  className="mt-3 border-red-300 text-red-700 hover:bg-red-100"
                >
                  Retry Fetch Claims
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Filter Tabs */}
      <div className="flex gap-2 mb-6">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
          <Button
            key={status}
            variant={filter === status ? 'default' : 'outline'}
            onClick={() => setFilter(status)}
            className="capitalize"
          >
            {status} ({claims.filter(c => status === 'all' ? true : c.status === status).length})
          </Button>
        ))}
      </div>

      <div className="grid gap-4">
        {filteredClaims.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-gray-500">
              {filter === 'all' ? 
                'No restaurant claims found.' :
                `No ${filter} restaurant claims found`
              }
            </CardContent>
          </Card>
        ) : (
          filteredClaims.map((claim) => (
            <Card key={claim.id} className="border">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-3">
                      <h3 className="font-semibold text-lg">{claim.restaurants?.name || 'Unknown Restaurant'}</h3>
                      {getStatusBadge(claim.status)}
                      {claim.status === 'approved' && claim.halaal_certificate_expiry_date && (
                        <Badge 
                          variant="outline" 
                          className={`${
                            isExpired(claim.halaal_certificate_expiry_date) ? 'text-red-600 border-red-600' :
                            isExpiryNear(claim.halaal_certificate_expiry_date) ? 'text-orange-600 border-orange-600' : 
                            'text-blue-600 border-blue-600'
                          }`}
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          {isExpired(claim.halaal_certificate_expiry_date) ? 'EXPIRED' : 'Expires'}: {formatDate(claim.halaal_certificate_expiry_date)}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Restaurant Details</p>
                        <p className="font-medium text-sm">
                          {claim.restaurants ? 
                            `${claim.restaurants.address}, ${claim.restaurants.city}, ${claim.restaurants.province}` : 
                            'Location not available'
                          }
                        </p>
                      </div>
                      
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Claimant Information</p>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <User className="h-3 w-3 text-gray-400" />
                            <span className="text-sm font-medium">{claim.profiles?.full_name || 'No name provided'}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Mail className="h-3 w-3 text-gray-400" />
                            <a href={`mailto:${claim.business_email}`} className="text-sm text-blue-600 hover:underline">
                              {claim.business_email}
                            </a>
                          </div>
                          {claim.business_phone && (
                            <div className="flex items-center gap-2">
                              <Phone className="h-3 w-3 text-gray-400" />
                              <a href={`tel:${claim.business_phone}`} className="text-sm text-blue-600 hover:underline">
                                {claim.business_phone}
                              </a>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500 mb-1">Certificate Details</p>
                        <div className="space-y-1">
                          {claim.halaal_certificate_expiry_date && (
                            <div className="flex items-center gap-2">
                              <Calendar className="h-3 w-3 text-gray-400" />
                              <span className="text-sm">Expires: {formatDate(claim.halaal_certificate_expiry_date)}</span>
                            </div>
                          )}
                          <p className="text-xs text-gray-500">
                            Submitted: {formatDate(claim.created_at)}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 mb-4">
                      {claim.halaal_certificate_url && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingImage(claim.halaal_certificate_url)}
                          className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                        >
                          <FileImage className="h-4 w-4 mr-1" />
                          View Halaal Certificate
                        </Button>
                      )}
                      {claim.proof_of_ownership_url && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setViewingImage(claim.proof_of_ownership_url)}
                          className="bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View Proof of Ownership
                        </Button>
                      )}
                    </div>

                    {claim.additional_notes && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-500 mb-1">Additional Notes from Claimant</p>
                        <p className="text-sm bg-gray-50 p-3 rounded border-l-4 border-blue-200">{claim.additional_notes}</p>
                      </div>
                    )}
                  </div>

                  {claim.status === 'pending' && (
                    <div className="flex gap-2 ml-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            className="bg-green-600 hover:bg-green-700"
                            size="sm"
                            onClick={() => {
                              setSelectedClaim(claim);
                              setExpiryDate(claim.halaal_certificate_expiry_date || '');
                            }}
                          >
                            <CheckCircle className="h-4 w-4 mr-1" />
                            Approve & Verify
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Approve Claim & Verify Restaurant</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="bg-green-50 p-4 rounded-md">
                              <p className="text-sm text-green-800 font-medium mb-2">
                                Approving this claim will:
                              </p>
                              <ul className="text-sm text-green-700 space-y-1">
                                <li>• Grant restaurant ownership to {claim.profiles?.full_name}</li>
                                <li>• Mark restaurant as verified and halaal certified</li>
                                <li>• Give user full restaurant dashboard access</li>
                                <li>• Set automatic expiry tracking for halaal certificate</li>
                              </ul>
                            </div>
                            <div>
                              <Label htmlFor="expiry_date">Halaal Certificate Expiry Date *</Label>
                              <Input
                                id="expiry_date"
                                type="date"
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                                min={new Date().toISOString().split('T')[0]}
                                required
                              />
                              <p className="text-xs text-gray-500 mt-1">
                                System will automatically track expiry and notify when renewal is needed
                              </p>
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button variant="outline" onClick={() => {
                                setExpiryDate('');
                                setSelectedClaim(null);
                              }}>
                                Cancel
                              </Button>
                              <Button
                                onClick={() => handleApproveClaim(claim.id, claim.restaurant_id, claim.user_id)}
                                disabled={processingClaim === claim.id || !expiryDate}
                                className="bg-green-600 hover:bg-green-700"
                              >
                                {processingClaim === claim.id ? 'Processing...' : 'Approve & Verify'}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                      
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="sm"
                            className="border-red-300 text-red-700 hover:bg-red-50"
                            onClick={() => setSelectedClaim(claim)}
                          >
                            <XCircle className="h-4 w-4 mr-1" />
                            Reject
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Reject Claim</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="bg-yellow-50 p-4 rounded-md">
                              <p className="text-sm text-yellow-800">
                                Rejecting this claim will allow the user to resubmit with corrected information.
                              </p>
                            </div>
                            <div>
                              <Label htmlFor="rejection_reason">Rejection Reason *</Label>
                              <Textarea
                                id="rejection_reason"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Please provide a detailed reason for rejection so the user can correct their submission..."
                                rows={4}
                              />
                            </div>
                            <div className="flex gap-2 justify-end">
                              <Button variant="outline" onClick={() => {
                                setRejectionReason('');
                                setSelectedClaim(null);
                              }}>
                                Cancel
                              </Button>
                              <Button
                                onClick={() => handleRejectClaim(claim.id, claim.restaurant_id)}
                                disabled={processingClaim === claim.id || !rejectionReason.trim()}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                {processingClaim === claim.id ? 'Processing...' : 'Reject Claim'}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Image Viewer Dialog */}
      {viewingImage && (
        <Dialog open={true} onOpenChange={() => setViewingImage(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Document Viewer</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center">
              <img 
                src={viewingImage} 
                alt="Uploaded document" 
                className="max-w-full max-h-[70vh] object-contain rounded border"
                onError={(e) => {
                  console.error('Image failed to load:', viewingImage);
                  toast.error('Failed to load image. Please check if the file exists.');
                }}
              />
            </div>
            <div className="flex justify-end">
              <Button 
                variant="outline" 
                onClick={() => window.open(viewingImage, '_blank')}
                className="mr-2"
              >
                <ExternalLink className="h-4 w-4 mr-1" />
                Open in New Tab
              </Button>
              <Button onClick={() => setViewingImage(null)}>
                Close
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AdminClaimsManager;
