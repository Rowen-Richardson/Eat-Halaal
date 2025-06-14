
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart3, Download } from 'lucide-react';
import AnalyticsChart from '@/components/AnalyticsChart';
import PostManager from '@/components/PostManager';
import SubscriptionManager from '@/components/SubscriptionManager';

interface TabsSectionProps {
  hasFeature: (feature: string) => boolean;
  analyticsRange: string;
  setAnalyticsRange: (value: string) => void;
  analyticsData: any[];
  receipts: any[];
}

const TabsSection = ({ 
  hasFeature, 
  analyticsRange, 
  setAnalyticsRange, 
  analyticsData, 
  receipts 
}: TabsSectionProps) => {
  return (
    <Tabs defaultValue="overview" className="space-y-6">
      <TabsList className="grid w-full grid-cols-7">
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="analytics">Analytics</TabsTrigger>
        <TabsTrigger value="menu">Menu</TabsTrigger>
        <TabsTrigger value="reviews">Reviews</TabsTrigger>
        <TabsTrigger value="posts">Posts</TabsTrigger>
        <TabsTrigger value="receipts">Receipts</TabsTrigger>
        <TabsTrigger value="subscription">Subscription</TabsTrigger>
      </TabsList>

      <TabsContent value="overview" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Restaurant Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <p>Welcome to your restaurant dashboard! Here you can manage your restaurant's profile, menu, reviews, and social media presence.</p>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="analytics" className="space-y-6">
        {!hasFeature('hasAdvancedAnalytics') ? (
          <Card>
            <CardContent className="p-6 text-center">
              <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Advanced Analytics</h3>
              <p className="text-gray-600 mb-4">Upgrade to Sizzlin' or Super Hot to access detailed analytics and insights.</p>
              <Link to="#subscription">
                <Button>Upgrade Now</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
              <Select value={analyticsRange} onValueChange={setAnalyticsRange}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7">Last 7 days</SelectItem>
                  <SelectItem value="30">Last 30 days</SelectItem>
                  <SelectItem value="90">Last 90 days</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <AnalyticsChart
                data={analyticsData}
                type="line"
                title="Daily Views"
                dataKey="views"
                color="#22c55e"
              />
              <AnalyticsChart
                data={analyticsData}
                type="bar"
                title="Profile Visits"
                dataKey="profile_visits"
                color="#3b82f6"
              />
              <AnalyticsChart
                data={analyticsData}
                type="line"
                title="Menu Views"
                dataKey="menu_views"
                color="#f59e0b"
              />
              <AnalyticsChart
                data={analyticsData}
                type="bar"
                title="Contact Clicks"
                dataKey="contact_clicks"
                color="#ef4444"
              />
            </div>
          </>
        )}
      </TabsContent>

      <TabsContent value="menu" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Menu Management</CardTitle>
          </CardHeader>
          <CardContent>
            {!hasFeature('hasMenuUpload') ? (
              <div className="text-center">
                <p className="text-gray-600 mb-4">Upgrade to Sizzlin' or Super Hot to upload and manage your full menu.</p>
                <Link to="#subscription">
                  <Button>Upgrade Now</Button>
                </Link>
              </div>
            ) : (
              <div>
                <p>Manage your restaurant's menu items here. Add, edit, or remove items to keep your menu up-to-date.</p>
                <Link to="/menu/edit">
                  <Button className="mt-4">Edit Menu</Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="reviews">
        <Card>
          <CardHeader>
            <CardTitle>Customer Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            <p>View and respond to customer reviews. Engage with your customers and address any concerns they may have.</p>
            <Link to="/reviews/manage">
              <Button>Manage Reviews</Button>
            </Link>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="posts">
        <Card>
          <CardHeader>
            <CardTitle>Social Media Posts</CardTitle>
            <p className="text-gray-600">Manage your restaurant's social media presence and engage with customers.</p>
          </CardHeader>
          <CardContent>
            <PostManager />
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="receipts" className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Payment Receipts
              <Button variant="outline" size="sm">
                <Download className="h-4 w-4 mr-2" />
                Download All
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {receipts.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No payment receipts available</p>
              </div>
            ) : (
              <div className="space-y-4">
                {receipts.map((receipt: any) => (
                  <div key={receipt.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                    <div>
                      <h4 className="font-medium">{receipt.description}</h4>
                      <p className="text-sm text-gray-600">
                        {new Date(receipt.created_at).toLocaleDateString()}
                      </p>
                      <p className="text-sm text-gray-500">
                        Ref: {receipt.payment_reference}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">R{receipt.amount}</p>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="subscription">
        <SubscriptionManager />
      </TabsContent>
    </Tabs>
  );
};

export default TabsSection;
