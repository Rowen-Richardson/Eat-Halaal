
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Trophy, Zap } from 'lucide-react';

interface LevelProgressCardProps {
  currentLevel: string;
  levelPoints: number;
  nextLevel?: {
    name: string;
    pointsRequired: number;
  };
  progress: number;
  pointsToNext: number;
}

const LevelProgressCard = ({ 
  currentLevel, 
  levelPoints, 
  nextLevel, 
  progress, 
  pointsToNext 
}: LevelProgressCardProps) => {
  const levelEmojis: { [key: string]: string } = {
    'Foodie': '🍽️',
    'Food Explorer': '🔍',
    'Food Critic': '📝',
    'Elite Critic': '⭐',
    'Master Foodie': '👑'
  };

  const levelColors: { [key: string]: string } = {
    'Foodie': 'bg-gray-100 text-gray-800',
    'Food Explorer': 'bg-blue-100 text-blue-800',
    'Food Critic': 'bg-green-100 text-green-800',
    'Elite Critic': 'bg-purple-100 text-purple-800',
    'Master Foodie': 'bg-yellow-100 text-yellow-800'
  };

  return (
    <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200 animate-scale-in">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-yellow-800">
          <Trophy className="h-5 w-5" />
          Your Foodie Level
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center">
          <div className="text-4xl mb-2 animate-bounce">
            {levelEmojis[currentLevel] || '🍽️'}
          </div>
          <Badge className={`text-lg px-4 py-2 ${levelColors[currentLevel] || 'bg-gray-100'}`}>
            {currentLevel}
          </Badge>
          <div className="flex items-center justify-center gap-2 mt-2">
            <Zap className="h-4 w-4 text-yellow-600" />
            <p className="text-sm text-yellow-700 font-medium">{levelPoints} XP total</p>
          </div>
        </div>
        
        {nextLevel && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-yellow-700">Next: {nextLevel.name}</span>
              <span className="text-yellow-600 font-medium">{pointsToNext} XP to go</span>
            </div>
            
            <div className="space-y-2">
              <Progress value={progress} className="h-3 bg-yellow-100" />
              <p className="text-sm text-center text-yellow-700">
                {Math.ceil(pointsToNext / 10)} more reviews to level up! 🚀
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LevelProgressCard;
