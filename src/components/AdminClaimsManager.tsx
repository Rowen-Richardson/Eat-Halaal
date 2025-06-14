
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
import { Eye, CheckCircle, XCircle, Clock, ExternalLink, Mail, Phone, FileImage, AlertCircle, Calendar } from 'lucide-react';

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
  const [debugInfo, setDebugInfo] = useState<any>(null);

  useEffect(() => {
    fetchClaims();
  }, []);

  const fetchClaims = async () => {
    console.log('Fetching restaurant claims...');
    setError(null);
    
    try {
      // First, let's check current user and their roles
      const { data: { user } } = await supabase.auth.getUser();
      console.log('Current user:', user?.id);
      
      if (user) {
        const { data: userRoles } = await supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id);
        console.log('User roles:', userRoles);
        setDebugInfo({ userId: user.id, roles: userRoles });
      }

      // Try to fetch claims with detailed logging
      const { data, error, count } = await supabase
        .from('restaurant_claims')
        .select(`
          *,
          restaurants (
            name,
            address,
            city,
            province
          ),
          profiles (
            full_name
          )
        `, { count: 'exact' })
        .order('created_at', { ascending: false });

      console.log('Claims query result:', { data, error, count });

      if (error) {
        console.error('Error fetching claims:', error);
        setError(`Database error: ${error.message}`);
        throw error;
      }
      
      // Transform the data to match our interface with proper null handling
      const transformedData: RestaurantClaim[] = (data || []).map(item => ({
        ...item,
        profiles: item.profiles && typeof item.profiles === 'object' && item.profiles !== null && 'full_name' in (item.profiles as any)
          ? { full_name: (item.profiles as any).full_name }
          : null
      }));
      
      console.log('Transformed claims data:', transformedData);
      setClaims(transformedData);
      
      if (transformedData.length === 0) {
        setError('No restaurant claims found in the database. This could mean:\n1. No claims have been submitted yet\n2. There might be RLS policy issues\n3. Claims exist but aren\'t visible to your user role');
      }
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

      if (claimError) throw claimError;

      // Update restaurant with verification and ownership
      const { error: restaurantError } = await supabase
        .from('restaurants')
        .update({
          owner_id: userId,
          claim_status: 'verified',
          is_verified: true,
          verification_status: 'verified',
          halaal_certificate_expiry_date: expiryDate
        })
        .eq('id', restaurantId);

      if (restaurantError) throw restaurantError;

      // Add restaurant owner role
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({
          user_id: userId,
          role: 'restaurant_owner',
          restaurant_id: restaurantId
        });

      if (roleError && roleError.code !== '23505') { // Ignore duplicate key error
        throw roleError;
      }

      toast.success('Claim approved successfully! User now has full restaurant dashboard access.');
      setExpiryDate('');
      setSelectedClaim(null);
      fetchClaims();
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

      if (claimError) throw claimError;

      // Update restaurant
      const { error: restaurantError } = await supabase
        .from('restaurants')
        .update({
          claim_status: 'rejected',
          verification_status: 'rejected'
        })
        .eq('id', restaurantId);

      if (restaurantError) throw restaurantError;

      toast.success('Claim rejected');
      setRejectionReason('');
      setSelectedClaim(null);
      fetchClaims();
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
        return <Badge variant="outline" className="text-yellow-600 border-yellow-600"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'approved':
        return <Badge variant="outline" className="text-green-600 border-green-600"><CheckCircle className="h-3 w-3 mr-1" />Approved</Badge>;
      case 'rejected':
        return <Badge variant="outline" className="text-red-600 border-red-600"><XCircle className="h-3 w-3 mr-1" />Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const formatExpiryDate = (date: string | null) => {
    if (!date) return 'Not set';
    return new Date(date).toLocaleDateString();
  };

  const isExpiryNear = (date: string | null) => {
    if (!date) return false;
    const expiryDate = new Date(date);
    const today = new Date();
    const diffTime = expiryDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= 30; // Expiry within 30 days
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
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Claims Management</h2>
        <p className="text-gray-600">Review and approve restaurant ownership claims to give users full dashboard access</p>
      </div>

      {/* Debug Information */}
      {debugInfo && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <h3 className="font-medium text-blue-900 mb-2">Debug Information</h3>
            <div className="text-sm text-blue-800">
              <p><strong>User ID:</strong> {debugInfo.userId}</p>
              <p><strong>User Roles:</strong> {debugInfo.roles?.map((r: any) => r.role).join(', ') || 'No roles found'}</p>
              <p><strong>Claims Found:</strong> {claims.length}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Error Display */}
      {error && (
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
              <div>
                <h3 className="font-medium text-red-900 mb-2">Issue Detected</h3>
                <pre className="text-sm text-red-800 whitespace-pre-wrap">{error}</pre>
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
                'No restaurant claims found. Make sure users have submitted claims and you have admin permissions.' :
                `No ${filter} restaurant claims found`
              }
            </CardContent>
          </Card>
        ) : (
          filteredClaims.map((claim) => (
            <Card key={claim.id} className="border">
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{claim.restaurants?.name || 'Unknown Restaurant'}</h3>
                      {getStatusBadge(claim.status)}
                      {claim.status === 'approved' && claim.halaal_certificate_expiry_date && (
                        <Badge 
                          variant="outline" 
                          className={`${isExpiryNear(claim.halaal_certificate_expiry_date) ? 'text-orange-600 border-orange-600' : 'text-blue-600 border-blue-600'}`}
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          Expires: {formatExpiryDate(claim.halaal_certificate_expiry_date)}
                        </Badge>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-500">Restaurant Location</p>
                        <p className="font-medium">
                          {claim.restaurants ? 
                            `${claim.restaurants.address}, ${claim.restaurants.city}` : 
                            'Location not available'
                          }
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Claimant</p>
                        <p className="font-medium">{claim.profiles?.full_name || 'No name provided'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Business Email</p>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-gray-400" />
                          <a href={`mailto:${claim.business_email}`} className="text-blue-600 hover:underline">
                            {claim.business_email}
                          </a>
                        </div>
                      </div>
                      {claim.business_phone && (
                        <div>
                          <p className="text-sm text-gray-500">Business Phone</p>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4 text-gray-400" />
                            <a href={`tel:${claim.business_phone}`} className="text-blue-600 hover:underline">
                              {claim.business_phone}
                            </a>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 mb-4">
                      {claim.halaal_certificate_url && (
                        <a
                          href={claim.halaal_certificate_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline bg-blue-50 px-3 py-2 rounded-md"
                        >
                          <FileImage className="h-4 w-4" />
                          View Halaal Certificate
                        </a>
                      )}
                      {claim.proof_of_ownership_url && (
                        <a
                          href={claim.proof_of_ownership_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sm text-blue-600 hover:underline bg-blue-50 px-3 py-2 rounded-md"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Proof of Ownership
                        </a>
                      )}
                    </div>

                    {claim.additional_notes && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-500 mb-1">Additional Notes</p>
                        <p className="text-sm bg-gray-50 p-2 rounded">{claim.additional_notes}</p>
                      </div>
                    )}

                    <p className="text-xs text-gray-500">
                      Submitted: {new Date(claim.created_at).toLocaleDateString()}
                    </p>
                  </div>

                  {claim.status === 'pending' && (
                    <div className="flex gap-2 ml-4">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button
                            className="bg-green-600 hover:bg-green-700"
                            size="sm"
                            onClick={() => setSelectedClaim(claim)}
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
                            <p>Approve the claim for {claim.restaurants?.name || 'this restaurant'}?</p>
                            <div className="bg-green-50 p-3 rounded-md">
                              <p className="text-sm text-green-800">
                                <strong>This will:</strong>
                              </p>
                              <ul className="text-sm text-green-700 mt-1 space-y-1">
                                <li>• Grant restaurant ownership to the claimant</li>
                                <li>• Verify the restaurant as legitimate</li>
                                <li>• Give the user full restaurant dashboard access</li>
                                <li>• Set the halal certificate expiry date</li>
                              </ul>
                            </div>
                            <div>
                              <Label htmlFor="expiry_date">Halal Certificate Expiry Date *</Label>
                              <Input
                                id="expiry_date"
                                type="date"
                                value={expiryDate}
                                onChange={(e) => setExpiryDate(e.target.value)}
                                required
                              />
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
                                Approve & Verify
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
                            <p>Are you sure you want to reject the claim for {claim.restaurants?.name || 'this restaurant'}?</p>
                            <div>
                              <Label htmlFor="rejection_reason">Rejection Reason *</Label>
                              <Textarea
                                id="rejection_reason"
                                value={rejectionReason}
                                onChange={(e) => setRejectionReason(e.target.value)}
                                placeholder="Please provide a reason for rejection..."
                                rows={3}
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
                                Reject Claim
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
    </div>
  );
};

export default AdminClaimsManager;
