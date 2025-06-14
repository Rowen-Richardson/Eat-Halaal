
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardHeader from '@/components/dashboard/DashboardHeader';
import ReviewSummaryPanel from '@/components/dashboard/ReviewSummaryPanel';
import ActivityFeed from '@/components/dashboard/ActivityFeed';
import MyReviews from '@/components/dashboard/MyReviews';
import DiscoveryTools from '@/components/dashboard/DiscoveryTools';
import SavedRestaurants from '@/components/dashboard/SavedRestaurants';
import AchievementsPanel from '@/components/dashboard/AchievementsPanel';
import QuickAddReview from '@/components/dashboard/QuickAddReview';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';

const Dashboard = () => {
  const { user } = useAuth();
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchUserRoles();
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
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Dashboard Header with Welcome Message */}
        <DashboardHeader user={user} isAdmin={isAdmin} />

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-8">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Review Summary Panel */}
            <ReviewSummaryPanel />
            
            {/* Activity Feed */}
            <ActivityFeed />
            
            {/* My Reviews */}
            <MyReviews />
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-8">
            {/* Quick Add Review */}
            <QuickAddReview />
            
            {/* Discovery Tools */}
            <DiscoveryTools />
            
            {/* Saved Restaurants */}
            <SavedRestaurants />
            
            {/* Achievements & Gamification */}
            <AchievementsPanel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
