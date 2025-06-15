import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Phone, Globe, Mail, Instagram, Facebook, Clock, Star, Users, TrendingUp, Settings, CreditCard, UserCheck, BarChart3, Megaphone } from 'lucide-react';

// Dashboard component imports
import RestaurantProfileEditor from './RestaurantProfileEditor';
import MenuManager from './MenuManager';
import ReviewsManager from './ReviewsManager';
import AnalyticsManager from './AnalyticsManager';
import StaffManager from './StaffManager';
import PromotionsManager from './PromotionsManager';
import PaymentsManager from './PaymentsManager';
import SettingsManager from './SettingsManager';

interface RestaurantDashboardTabsProps {
  restaurant: any;
}

const RestaurantDashboardTabs = ({ restaurant }: RestaurantDashboardTabsProps) => {
  const [activeTab, setActiveTab] = useState('overview');

  const hasFeature = (feature: string): boolean => {
    if (!restaurant?.subscription_tier) return false;
    
    const basicFeatures = ['overview', 'profile', 'menu', 'reviews'];
    const premiumFeatures = ['analytics', 'staff', 'promotions'];
    const enterpriseFeatures = ['payments', 'settings'];

    if (basicFeatures.includes(feature)) return true;
    if (restaurant.subscription_tier === 'premium' && premiumFeatures.includes(feature)) return true;
    if (restaurant.subscription_tier === 'enterprise' && enterpriseFeatures.includes(feature)) return true;
    
    return false;
  };

  const getTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewTab restaurant={restaurant} />;
      case 'profile':
        return <RestaurantProfileEditor restaurant={restaurant} />;
      case 'menu':
        return <MenuManager restaurant={restaurant} />;
      case 'reviews':
        return <ReviewsManager restaurant={restaurant} />;
      case 'analytics':
        return hasFeature('analytics') ? <AnalyticsManager restaurant={restaurant} analyticsData={[]} hasFeature={hasFeature} /> : <UpgradePrompt feature="Analytics" />;
      case 'staff':
        return hasFeature('staff') ? <StaffManager restaurant={restaurant} /> : <UpgradePrompt feature="Staff Management" />;
      case 'promotions':
        return hasFeature('promotions') ? <PromotionsManager restaurant={restaurant} /> : <UpgradePrompt feature="Promotions" />;
      case 'payments':
        return hasFeature('payments') ? <PaymentsManager restaurant={restaurant} subscription={null} /> : <UpgradePrompt feature="Payment Management" />;
      case 'settings':
        return hasFeature('settings') ? <SettingsManager restaurant={restaurant} /> : <UpgradePrompt feature="Advanced Settings" />;
      default:
        return <OverviewTab restaurant={restaurant} />;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-9 mb-6">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="profile" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Profile
          </TabsTrigger>
          <TabsTrigger value="menu" className="flex items-center gap-2">
            <Star className="h-4 w-4" />
            Menu
          </TabsTrigger>
          <TabsTrigger value="reviews" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Reviews
          </TabsTrigger>
          <TabsTrigger 
            value="analytics" 
            className="flex items-center gap-2"
            disabled={!hasFeature('analytics')}
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
            {!hasFeature('analytics') && <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>}
          </TabsTrigger>
          <TabsTrigger 
            value="staff" 
            className="flex items-center gap-2"
            disabled={!hasFeature('staff')}
          >
            <UserCheck className="h-4 w-4" />
            Staff
            {!hasFeature('staff') && <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>}
          </TabsTrigger>
          <TabsTrigger 
            value="promotions" 
            className="flex items-center gap-2"
            disabled={!hasFeature('promotions')}
          >
            <Megaphone className="h-4 w-4" />
            Promotions
            {!hasFeature('promotions') && <Badge variant="secondary" className="ml-1 text-xs">Pro</Badge>}
          </TabsTrigger>
          <TabsTrigger 
            value="payments" 
            className="flex items-center gap-2"
            disabled={!hasFeature('payments')}
          >
            <CreditCard className="h-4 w-4" />
            Payments
            {!hasFeature('payments') && <Badge variant="secondary" className="ml-1 text-xs">Ent</Badge>}
          </TabsTrigger>
          <TabsTrigger 
            value="settings" 
            className="flex items-center gap-2"
            disabled={!hasFeature('settings')}
          >
            <Settings className="h-4 w-4" />
            Settings
            {!hasFeature('settings') && <Badge variant="secondary" className="ml-1 text-xs">Ent</Badge>}
          </TabsTrigger>
        </TabsList>

        <div className="mt-6">
          {getTabContent()}
        </div>
      </Tabs>
    </div>
  );
};

// Overview Tab Component
const OverviewTab = ({ restaurant }: { restaurant: any }) => {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Reviews</p>
                <p className="text-2xl font-bold">{restaurant?.total_reviews || 0}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Average Rating</p>
                <p className="text-2xl font-bold">{restaurant?.average_rating?.toFixed(1) || '0.0'}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Subscription</p>
                <p className="text-2xl font-bold capitalize">{restaurant?.subscription_tier || 'Basic'}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Restaurant Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-gray-500" />
            <span>{restaurant?.address}, {restaurant?.city}, {restaurant?.province}</span>
          </div>
          {restaurant?.phone && (
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-gray-500" />
              <span>{restaurant.phone}</span>
            </div>
          )}
          {restaurant?.email && (
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-gray-500" />
              <span>{restaurant.email}</span>
            </div>
          )}
          {restaurant?.website && (
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-gray-500" />
              <a href={restaurant.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                {restaurant.website}
              </a>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

// Upgrade Prompt Component
const UpgradePrompt = ({ feature }: { feature: string }) => {
  return (
    <Card>
      <CardContent className="text-center py-12">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{feature} - Premium Feature</h3>
        <p className="text-gray-600 mb-6">
          Upgrade your subscription to access {feature.toLowerCase()} and unlock more powerful tools for your restaurant.
        </p>
        <Button className="bg-green-600 hover:bg-green-700">
          Upgrade Subscription
        </Button>
      </CardContent>
    </Card>
  );
};

export default RestaurantDashboardTabs;
