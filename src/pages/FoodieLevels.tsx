
import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import Header from '@/components/Header';
import DashboardSidebar from '@/components/dashboard/DashboardSidebar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Trophy, Award, Star, Target, Menu, Gift } from 'lucide-react';
import { Link } from 'react-router-dom';

interface Profile {
  full_name: string;
  avatar_url: string;
  current_level: string;
  level_points: number;
  review_count: number;
}

const FoodieLevels = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const levels = [
    { name: 'Foodie', icon: '🍽️', pointsRequired: 0, color: 'bg-gray-100 text-gray-800', benefits: ['Basic review features', 'Community access'] },
    { name: 'Food Explorer', icon: '🔍', pointsRequired: 50, color: 'bg-blue-100 text-blue-800', benefits: ['Photo uploads in reviews', 'Enhanced profile'] },
    { name: 'Food Critic', icon: '📝', pointsRequired: 100, color: 'bg-green-100 text-green-800', benefits: ['TikTok links in reviews', 'Priority support'] },
    { name: 'Elite Critic', icon: '⭐', pointsRequired: 200, color: 'bg-purple-100 text-purple-800', benefits: ['Featured review priority', 'Exclusive events'] },
    { name: 'Master Foodie', icon: '👑', pointsRequired: 500, color: 'bg-yellow-100 text-yellow-800', benefits: ['Early access to features', 'VIP status', 'Special rewards'] }
  ];

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user?.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentLevelIndex = () => {
    if (!profile) return 0;
    return levels.findIndex(level => level.name === profile.current_level);
  };

  const getNextLevel = () => {
    const currentIndex = getCurrentLevelIndex();
    return currentIndex < levels.length - 1 ? levels[currentIndex + 1] : null;
  };

  const getProgressToNextLevel = () => {
    if (!profile) return 0;
    const currentIndex = getCurrentLevelIndex();
    const nextLevel = getNextLevel();
    
    if (!nextLevel) return 100;
    
    const currentLevelPoints = levels[currentIndex].pointsRequired;
    const nextLevelPoints = nextLevel.pointsRequired;
    const progress = ((profile.level_points - currentLevelPoints) / (nextLevelPoints - currentLevelPoints)) * 100;
    
    return Math.min(Math.max(progress, 0), 100);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to view your foodie level</h2>
            <Link to="/auth">
              <Button>Sign In</Button>
            </Link>
          </div>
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
            <h1 className="text-lg font-semibold">Foodie Levels</h1>
            <div></div>
          </div>

          <div className="p-6 space-y-6">
            {/* Current Level Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                  Your Current Level
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <div className="animate-pulse space-y-4">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-2 bg-gray-200 rounded"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ) : profile ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <Badge className={levels[getCurrentLevelIndex()]?.color || 'bg-gray-100'}>
                          {levels[getCurrentLevelIndex()]?.icon} {profile.current_level}
                        </Badge>
                        <p className="text-sm text-gray-600 mt-1">{profile.level_points} XP total</p>
                      </div>
                      {getNextLevel() && (
                        <div className="text-right">
                          <p className="text-sm font-medium">Next: {getNextLevel()?.name}</p>
                          <p className="text-xs text-gray-600">
                            {(getNextLevel()?.pointsRequired || 0) - profile.level_points} XP to go
                          </p>
                        </div>
                      )}
                    </div>
                    
                    {getNextLevel() && (
                      <div className="space-y-2">
                        <Progress value={getProgressToNextLevel()} className="h-3" />
                        <p className="text-sm text-center text-gray-600">
                          {Math.ceil(((getNextLevel()?.pointsRequired || 0) - profile.level_points) / 10)} more reviews to level up!
                        </p>
                      </div>
                    )}
                  </div>
                ) : null}
              </CardContent>
            </Card>

            {/* All Levels */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Award className="h-5 w-5 text-blue-500" />
                  All Foodie Levels
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {levels.map((level, index) => {
                    const isUnlocked = profile && profile.level_points >= level.pointsRequired;
                    const isCurrent = profile?.current_level === level.name;
                    
                    return (
                      <div 
                        key={level.name}
                        className={`border rounded-lg p-4 ${
                          isCurrent ? 'border-green-500 bg-green-50' : 
                          isUnlocked ? 'border-gray-300' : 'border-gray-200 opacity-75'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="text-2xl">
                              {isUnlocked ? level.icon : '🔒'}
                            </div>
                            <div>
                              <h3 className={`font-medium ${isCurrent ? 'text-green-900' : 'text-gray-900'}`}>
                                {level.name}
                                {isCurrent && <Badge className="ml-2 bg-green-600">Current</Badge>}
                              </h3>
                              <p className="text-sm text-gray-600">
                                {level.pointsRequired} XP required
                              </p>
                            </div>
                          </div>
                          <Badge className={level.color}>
                            Level {index + 1}
                          </Badge>
                        </div>
                        
                        <div className="mt-3">
                          <h4 className="font-medium text-sm mb-2 flex items-center gap-1">
                            <Gift className="h-3 w-3" />
                            Benefits:
                          </h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            {level.benefits.map((benefit, idx) => (
                              <li key={idx} className="flex items-center gap-2">
                                <Star className="h-3 w-3 text-yellow-500" />
                                {benefit}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* How to Earn XP */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-green-500" />
                  How to Earn XP
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <Star className="h-6 w-6 text-blue-600" />
                    <div>
                      <p className="font-medium">Write a Review</p>
                      <p className="text-sm text-gray-600">+10 XP per review</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                    <Target className="h-6 w-6 text-purple-600" />
                    <div>
                      <p className="font-medium">Upload Photos</p>
                      <p className="text-sm text-gray-600">+5 XP per photo</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                    <Award className="h-6 w-6 text-orange-600" />
                    <div>
                      <p className="font-medium">Add TikTok Video</p>
                      <p className="text-sm text-gray-600">+15 XP per video</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                    <Trophy className="h-6 w-6 text-green-600" />
                    <div>
                      <p className="font-medium">Get Review Likes</p>
                      <p className="text-sm text-gray-600">+3 XP per like</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FoodieLevels;
