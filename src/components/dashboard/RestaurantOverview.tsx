
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import QuickStatsCard from './QuickStatsCard';
import { Eye, MessageSquare, TrendingUp, Calendar, Crown } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface RestaurantStats {
  totalViews: number;
  newReviews: number;
  topMenuItem: string;
  subscriptionTier: string;
  viewsChange: string;
  reviewsChange: string;
}

const RestaurantOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<RestaurantStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchRestaurantStats();
    }
  }, [user]);

  const fetchRestaurantStats = async () => {
    try {
      // This is a placeholder - you'll need to implement actual analytics
      const mockStats: RestaurantStats = {
        totalViews: 1247,
        newReviews: 12,
        topMenuItem: "Chicken Biryani",
        subscriptionTier: "Sizzlin",
        viewsChange: "+23%",
        reviewsChange: "+5"
      };
      
      setStats(mockStats);
    } catch (error) {
      console.error('Error fetching restaurant stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getSubscriptionBadge = (tier: string) => {
    const badges = {
      'basic': { color: 'bg-gray-100 text-gray-800', icon: '🥉' },
      'sizzlin': { color: 'bg-orange-100 text-orange-800', icon: '🥈' },
      'super_hot': { color: 'bg-red-100 text-red-800', icon: '🥇' }
    };
    
    const badge = badges[tier.toLowerCase() as keyof typeof badges] || badges.basic;
    return (
      <Badge className={badge.color}>
        {badge.icon} {tier}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <QuickStatsCard
          title="Views This Month"
          value={stats?.totalViews || 0}
          change={stats?.viewsChange}
          changeType="positive"
          icon={Eye}
          iconColor="text-blue-600"
          loading={loading}
        />
        
        <QuickStatsCard
          title="New Reviews"
          value={stats?.newReviews || 0}
          change={stats?.reviewsChange}
          changeType="positive"
          icon={MessageSquare}
          iconColor="text-green-600"
          loading={loading}
        />
        
        <QuickStatsCard
          title="Top Menu Item"
          value={stats?.topMenuItem || "---"}
          icon={TrendingUp}
          iconColor="text-purple-600"
          loading={loading}
        />
        
        <QuickStatsCard
          title="Most Viewed Day"
          value="Saturday"
          icon={Calendar}
          iconColor="text-orange-600"
          loading={loading}
        />
      </div>

      {/* Subscription Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-600" />
            Subscription Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-medium">Current Plan</p>
              {stats && getSubscriptionBadge(stats.subscriptionTier)}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Next billing</p>
              <p className="font-medium">Jan 15, 2025</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default RestaurantOverview;
