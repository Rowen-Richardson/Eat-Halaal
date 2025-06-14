
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Shield, CheckCircle, AlertCircle } from 'lucide-react';

const AdminSetup = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const checkAdminStatus = async () => {
    if (!user?.id) return;

    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user.id)
        .eq('role', 'admin')
        .maybeSingle();

      if (error) {
        console.error('Error checking admin status:', error);
        return;
      }

      setIsAdmin(!!data);
    } catch (error) {
      console.error('Error checking admin status:', error);
    }
  };

  const makeAdmin = async () => {
    if (!user?.id) {
      toast.error('No user logged in');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('user_roles')
        .insert({
          user_id: user.id,
          role: 'admin'
        });

      if (error) {
        console.error('Error making admin:', error);
        toast.error('Failed to assign admin role: ' + error.message);
        return;
      }

      toast.success('Admin role assigned successfully!');
      setIsAdmin(true);
    } catch (error) {
      console.error('Error making admin:', error);
      toast.error('Failed to assign admin role');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (user?.id) {
      checkAdminStatus();
    }
  }, [user]);

  if (!user) {
    return (
      <Card className="max-w-md mx-auto">
        <CardContent className="p-6 text-center">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <p>Please log in to set up admin access</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          Admin Setup
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-gray-600">
          <p><strong>Current User:</strong> {user.email}</p>
          <p><strong>User ID:</strong> {user.id}</p>
        </div>

        {isAdmin === null ? (
          <div className="text-center">
            <p>Checking admin status...</p>
          </div>
        ) : isAdmin ? (
          <div className="text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-2" />
            <p className="text-green-700 font-medium">You already have admin access!</p>
            <p className="text-sm text-gray-600 mt-2">
              You can now access the Claims tab in the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-center text-gray-600">
              Click the button below to assign yourself admin privileges:
            </p>
            <Button
              onClick={makeAdmin}
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700"
            >
              {loading ? 'Setting up...' : 'Make Me Admin'}
            </Button>
          </div>
        )}

        <div className="text-xs text-gray-500 text-center">
          After becoming an admin, refresh the page and navigate to the Admin Dashboard to view claims.
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminSetup;
