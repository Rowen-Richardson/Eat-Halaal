
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ChefHat } from 'lucide-react';

interface MenuTabProps {
  restaurantId: string;
}

const MenuTab = ({ restaurantId }: MenuTabProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Menu Management</CardTitle>
      </CardHeader>
      <CardContent className="text-center py-8">
        <ChefHat className="h-12 w-12 text-gray-400 mx-auto mb-4" />
        <p className="text-gray-500 mb-4">Menu management coming soon</p>
        <Button variant="outline" disabled>
          Manage Menu
        </Button>
      </CardContent>
    </Card>
  );
};

export default MenuTab;
