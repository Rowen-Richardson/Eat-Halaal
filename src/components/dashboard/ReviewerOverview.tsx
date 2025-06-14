
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import QuickStatsCard from './QuickStatsCard';
import { Star, Camera, MapPin, Award } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

interface ReviewerStats {
  reviewCount: number;
  photosShared: number;
  restaurantsAdded: number;
  currentLevel: string;
  levelProgress: number;
  nextLevel: string;
  pointsToNext: number;
}

const ReviewerOverview = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<ReviewerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchReviewerStats();
    }
  }, [user]);

  const fetchReviewerStats = async () => {
    try {
      // This is a placeholder - you'll need to implement actual stats
      const mockStats: ReviewerStats = {
        reviewCount: 8,
        photosShared: 24,
        restaurantsAdded: 3,
        currentLevel: "Food Explorer",
        levelProgress: 60,
        nextLevel: "Food Enthusiast",
        pointsToNext: 7
      };
      
      setStats(mockStats);
    } catch (error) {
      console.error('Error fetching reviewer stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const getLevelBadge = (level: string) => {
    const badges = {
      'basic foodie': { color: 'bg-gray-100 text-gray-800', icon: '🍽️' },
      'food explorer': { color: 'bg-blue-100 text-blue-800', icon: '🧭' },
      'food enthusiast': { color: 'bg-green-100 text-green-800', icon: '🌟' },
      'food critic': { color: 'bg-purple-100 text-purple-800', icon: '👨‍🍳' }
    };
    
    const badge = badges[level.toLowerCase() as keyof typeof badges] || badges['basic foodie'];
    return (
      <Badge className={badge.color}>
        {badge.icon} {level}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <QuickStatsCard
          title="Reviews Submitted"
          value={stats?.reviewCount || 0}
          icon={Star}
          iconColor="text-yellow-600"
          loading={loading}
        />
        
        <QuickStatsCard
          title="Photos Shared"
          value={stats?.photosShared || 0}
          icon={Camera}
          iconColor="text-blue-600"
          loading={loading}
        />
        
        <QuickStatsCard
          title="Restaurants Added"
          value={stats?.restaurantsAdded || 0}
          icon={MapPin}
          iconColor="text-green-600"
          loading={loading}
        />
      </div>

      {/* Level Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5 text-purple-600" />
            Foodie Level Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-lg font-medium">Current Level</p>
                {stats && getLevelBadge(stats.currentLevel)}
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">Next Level</p>
                <p className="font-medium">{stats?.nextLevel}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress to {stats?.nextLevel}</span>
                <span>{stats?.pointsToNext} reviews to go</span>
              </div>
              <Progress value={stats?.levelProgress || 0} className="h-2" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ReviewerOverview;
