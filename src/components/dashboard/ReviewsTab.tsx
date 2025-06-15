
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Star } from 'lucide-react';

interface ReviewsTabProps {
  restaurantId: string;
}

const ReviewsTab = ({ restaurantId }: ReviewsTabProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Reviews Management</CardTitle>
      </CardHeader>
      <CardContent className="text-center py-8">
        <Star className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 mb-4">Review management coming soon</p>
        <Button variant="outline" disabled>
          Manage Reviews
        </Button>
      </CardContent>
    </Card>
  );
};

export default ReviewsTab;
