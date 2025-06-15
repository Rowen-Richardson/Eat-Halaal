
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users } from 'lucide-react';

interface StaffTabProps {
  restaurantId: string;
}

const StaffTab = ({ restaurantId }: StaffTabProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Staff Management</CardTitle>
      </CardHeader>
      <CardContent className="text-center py-8">
        <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 mb-4">Staff management coming soon</p>
        <Button variant="outline" disabled>
          Manage Staff
        </Button>
      </CardContent>
    </Card>
  );
};

export default StaffTab;
