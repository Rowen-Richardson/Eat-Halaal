
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import ReviewerOverview from '@/components/dashboard/ReviewerOverview';
import ActivityFeed from '@/components/dashboard/ActivityFeed';
import MyReviews from '@/components/dashboard/MyReviews';
import DiscoveryTools from '@/components/dashboard/DiscoveryTools';
import SavedRestaurants from '@/components/dashboard/SavedRestaurants';
import QuickAddReview from '@/components/dashboard/QuickAddReview';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Menu } from 'lucide-react';

interface Profile {
  first_name: string;
  surname: string;
}

const Dashboard = () => {
  const { user } = useAuth();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    if (user) {
      fetchUserRoles();
      fetchProfile();
    }
  }, [user]);

  const fetchUserRoles = async () => {
    try {
      const { data } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', user?.id);

      const roles = data?.map(r => r.role) || [];
      setUserRoles(roles);
    } catch (error) {
      console.error('Error fetching user roles:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('first_name, surname, full_name')
        .eq('id', user?.id)
        .single();

      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching profile:', error);
        return;
      }
      
      if (data) {
        // Handle both old full_name format and new first_name/surname format
        if (data.first_name && data.surname) {
          setProfile({
            first_name: data.first_name,
            surname: data.surname
          });
        } else if (data.full_name) {
          const nameParts = data.full_name.split(' ');
          setProfile({
            first_name: nameParts[0] || '',
            surname: nameParts.slice(1).join(' ') || ''
          });
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const isProfileIncomplete = !profile?.first_name || !profile?.surname;
  const isAdmin = userRoles.includes('admin');

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your dashboard</h2>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="flex">
        <DashboardSidebar 
          userType="reviewer" 
          collapsed={sidebarCollapsed}
        />
        
        <div className="flex-1 overflow-hidden">
          <div className="lg:hidden flex items-center justify-between p-4 bg-white border-b">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h1 className="text-lg font-semibold">Dashboard</h1>
            <div></div>
          </div>

          <div className="p-6 space-y-8">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-xl p-6 border border-green-200">
              {isProfileIncomplete ? (
                <>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Welcome back! 👋
                  </h1>
                  <p className="text-gray-600">
                    Please Update your Profile on the left!!!
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-gray-900 mb-2">
                    Welcome back, {profile.first_name} {profile.surname}! 👋
                  </h1>
                  <p className="text-gray-600">
                    Ready to discover amazing halaal restaurants and share your experiences?
                  </p>
                </>
              )}
            </div>

            {/* Overview Section */}
            <ReviewerOverview />

            {/* Main Dashboard Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left Column - Main Content */}
              <div className="lg:col-span-2 space-y-8">
                <ActivityFeed />
                <MyReviews />
              </div>

              {/* Right Column - Sidebar */}
              <div className="space-y-8">
                <QuickAddReview />
                <DiscoveryTools />
                <SavedRestaurants />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
