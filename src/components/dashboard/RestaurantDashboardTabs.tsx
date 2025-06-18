
import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import RestaurantHomeTab from './RestaurantHomeTab';
import RestaurantProfileTab from './RestaurantProfileTab';
import MenuManager from './MenuManager';
import PromotionsManager from './PromotionsManager';
import ReviewsManager from './ReviewsManager';
import EnhancedAnalyticsManager from './EnhancedAnalyticsManager';
import StaffManager from './StaffManager';
import PaymentsManager from './PaymentsManager';
import SettingsManager from './SettingsManager';

interface RestaurantDashboardTabsProps {
  restaurant: any;
}

const RestaurantDashboardTabs = ({ restaurant }: RestaurantDashboardTabsProps) => {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <TabsList className="grid w-full grid-cols-9">
        <TabsTrigger value="home">Home</TabsTrigger>
        <TabsTrigger value="restaurant">Restaurant</TabsTrigger>
        <TabsTrigger value="menu">Menu</TabsTrigger>
        <TabsTrigger value="promotions">Promotions</TabsTrigger>
        <TabsTrigger value="reviews">Reviews</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="staff">Staff</TabsTrigger>
        <TabsTrigger value="payments">Payments</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>

      <TabsContent value="home" className="space-y-6">
        <RestaurantHomeTab restaurant={restaurant} />
      </TabsContent>

      <TabsContent value="restaurant" className="space-y-6">
        <RestaurantProfileTab restaurant={restaurant} />
      </TabsContent>

      <TabsContent value="menu" className="space-y-6">
        <MenuManager restaurantId={restaurant.id} />
      </TabsContent>

      <TabsContent value="promotions" className="space-y-6">
        <PromotionsManager restaurant={restaurant} />
      </TabsContent>

      <TabsContent value="reviews" className="space-y-6">
        <ReviewsManager restaurantId={restaurant.id} />
      </TabsContent>

      <TabsContent value="analytics" className="space-y-6">
        <EnhancedAnalyticsManager restaurantId={restaurant.id} />
      </TabsContent>

      <TabsContent value="staff" className="space-y-6">
        <StaffManager restaurantId={restaurant.id} />
      </TabsContent>

      <TabsContent value="payments" className="space-y-6">
        <PaymentsManager restaurant={restaurant} />
      </TabsContent>

      <TabsContent value="settings" className="space-y-6">
        <SettingsManager restaurant={restaurant} />
      </TabsContent>
    </Tabs>
  );
};

export default RestaurantDashboardTabs;
