
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Star, Camera, Video } from 'lucide-react';
import { Link } from 'react-router-dom';

const QuickAddReview = () => {
  return (
    <Card className="border-green-200 bg-green-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-800">
          <Plus className="h-5 w-5" />
          Quick Add Review
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-green-700 mb-4">
          Share your latest dining experience and earn XP points!
        </div>
        
        <Link to="/restaurants">
          <Button className="w-full bg-green-600 hover:bg-green-700">
            <Star className="h-4 w-4 mr-2" />
            Start New Review
          </Button>
        </Link>

        <div className="grid grid-cols-2 gap-2">
          <div className="text-center p-3 bg-white rounded-lg border border-green-200">
            <Camera className="h-6 w-6 text-green-600 mx-auto mb-1" />
            <div className="text-xs text-green-700">Upload Photos</div>
            <div className="text-xs text-gray-500">+5 XP each</div>
          </div>
          <div className="text-center p-3 bg-white rounded-lg border border-green-200">
            <Video className="h-6 w-6 text-green-600 mx-auto mb-1" />
            <div className="text-xs text-green-700">Add TikTok</div>
            <div className="text-xs text-gray-500">+15 XP</div>
          </div>
        </div>

        <div className="text-xs text-center text-gray-600">
          💡 Tip: Detailed reviews with photos get more likes!
        </div>
      </CardContent>
    </Card>
  );
};

export default QuickAddReview;
