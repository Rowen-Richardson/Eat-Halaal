
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Zap } from 'lucide-react';

interface RecentActivity {
  id: string;
  action: string;
  points: number;
  timestamp: string;
  icon: any;
}

interface RecentActivityCardProps {
  activities: RecentActivity[];
}

const RecentActivityCard = ({ activities }: RecentActivityCardProps) => {
  return (
    <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200 animate-fade-in">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-green-800">
          <Clock className="h-5 w-5" />
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3 max-h-64 overflow-y-auto">
          {activities.length === 0 ? (
            <div className="text-center py-4 text-green-600">
              <p className="text-sm">No recent activity</p>
              <p className="text-xs mt-1">Start reviewing to earn XP! 🍴</p>
            </div>
          ) : (
            activities.map((activity) => {
              const IconComponent = activity.icon;
              return (
                <div key={activity.id} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-green-100 hover:shadow-sm transition-shadow animate-slide-in-right">
                  <div className="flex-shrink-0">
                    <IconComponent className="h-4 w-4 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 line-clamp-1">
                      {activity.action}
                    </p>
                    <p className="text-xs text-gray-500">{activity.timestamp}</p>
                  </div>
                  <Badge variant="outline" className="text-xs text-green-600 border-green-200 flex items-center gap-1">
                    <Zap className="h-3 w-3" />
                    +{activity.points}
                  </Badge>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default RecentActivityCard;
