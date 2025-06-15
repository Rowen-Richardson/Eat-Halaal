
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { BarChart } from 'lucide-react';

interface AnalyticsTabProps {
  restaurantId: string;
}

const AnalyticsTab = ({ restaurantId }: AnalyticsTabProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Analytics</CardTitle>
      </CardHeader>
      <CardContent className="text-center py-8">
        <BarChart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 mb-4">Analytics dashboard coming soon</p>
        <Button variant="outline" disabled>
          View Analytics
        </Button>
      </CardContent>
    </Card>
  );
};

export default AnalyticsTab;
