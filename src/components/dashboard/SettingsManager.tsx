
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { 
  Settings, 
  Link as LinkIcon, 
  Bell, 
  Mail, 
  Phone, 
  Smartphone,
  Trash2,
  AlertTriangle,
  Globe,
  Instagram,
  Facebook
} from 'lucide-react';
import { toast } from 'sonner';

interface SettingsManagerProps {
  restaurant: any;
}

const SettingsManager = ({ restaurant }: SettingsManagerProps) => {
  const [businessDetails, setBusinessDetails] = useState({
    business_email: restaurant?.email || '',
    personal_email: '',
    registration_number: '',
    tax_number: ''
  });

  const [integrations, setIntegrations] = useState({
    mr_d_url: '',
    uber_eats_url: '',
    instagram_handle: restaurant?.instagram || '',
    facebook_url: restaurant?.facebook || '',
    tiktok_handle: restaurant?.tiktok || ''
  });

  const [notifications, setNotifications] = useState({
    sms_enabled: true,
    email_enabled: true,
    app_enabled: true,
    review_notifications: true,
    order_notifications: true,
    promotion_notifications: false
  });

  const handleSaveBusinessDetails = () => {
    // Save business details logic
    toast.success('Business details updated successfully');
  };

  const handleSaveIntegrations = () => {
    // Save integrations logic
    toast.success('Integrations updated successfully');
  };

  const handleSaveNotifications = () => {
    // Save notification preferences logic
    toast.success('Notification preferences updated successfully');
  };

  const handleRequestDeletion = () => {
    if (confirm('Are you sure you want to request account deletion? This action cannot be undone and all your data will be permanently removed after 30 days.')) {
      // Request deletion logic
      toast.success('Deletion request submitted. You will receive a confirmation email.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
        <p className="text-gray-600">Manage your restaurant's business details and preferences</p>
      </div>

      {/* Business Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Business Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="business_email">Business Email</Label>
              <Input
                id="business_email"
                type="email"
                value={businessDetails.business_email}
                onChange={(e) => setBusinessDetails({...businessDetails, business_email: e.target.value})}
                placeholder="business@restaurant.com"
              />
            </div>
            
            <div>
              <Label htmlFor="personal_email">Personal Email (Backup)</Label>
              <Input
                id="personal_email"
                type="email"
                value={businessDetails.personal_email}
                onChange={(e) => setBusinessDetails({...businessDetails, personal_email: e.target.value})}
                placeholder="owner@gmail.com"
              />
            </div>
            
            <div>
              <Label htmlFor="registration_number">Business Registration Number</Label>
              <Input
                id="registration_number"
                value={businessDetails.registration_number}
                onChange={(e) => setBusinessDetails({...businessDetails, registration_number: e.target.value})}
                placeholder="2023/123456/07"
              />
            </div>
            
            <div>
              <Label htmlFor="tax_number">Tax Number (VAT)</Label>
              <Input
                id="tax_number"
                value={businessDetails.tax_number}
                onChange={(e) => setBusinessDetails({...businessDetails, tax_number: e.target.value})}
                placeholder="4123456789"
              />
            </div>
          </div>
          
          <Button onClick={handleSaveBusinessDetails}>
            Save Business Details
          </Button>
        </CardContent>
      </Card>

      {/* Platform Integrations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LinkIcon className="h-5 w-5" />
            Platform Integrations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Delivery Platforms */}
          <div>
            <h3 className="font-medium mb-4">Delivery Platforms</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="mr_d_url">Mr D Food Profile URL</Label>
                <Input
                  id="mr_d_url"
                  value={integrations.mr_d_url}
                  onChange={(e) => setIntegrations({...integrations, mr_d_url: e.target.value})}
                  placeholder="https://mrd.co.za/restaurant/your-restaurant"
                />
              </div>
              
              <div>
                <Label htmlFor="uber_eats_url">Uber Eats Profile URL</Label>
                <Input
                  id="uber_eats_url"
                  value={integrations.uber_eats_url}
                  onChange={(e) => setIntegrations({...integrations, uber_eats_url: e.target.value})}
                  placeholder="https://ubereats.com/za/store/your-restaurant"
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Social Media */}
          <div>
            <h3 className="font-medium mb-4">Social Media</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="instagram_handle">Instagram Handle</Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                    <Instagram className="h-4 w-4" />
                  </span>
                  <Input
                    id="instagram_handle"
                    className="rounded-l-none"
                    value={integrations.instagram_handle}
                    onChange={(e) => setIntegrations({...integrations, instagram_handle: e.target.value})}
                    placeholder="@yourrestaurant"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="facebook_url">Facebook URL</Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                    <Facebook className="h-4 w-4" />
                  </span>
                  <Input
                    id="facebook_url"
                    className="rounded-l-none"
                    value={integrations.facebook_url}
                    onChange={(e) => setIntegrations({...integrations, facebook_url: e.target.value})}
                    placeholder="facebook.com/yourrestaurant"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="tiktok_handle">TikTok Handle</Label>
                <div className="flex">
                  <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                    📱
                  </span>
                  <Input
                    id="tiktok_handle"
                    className="rounded-l-none"
                    value={integrations.tiktok_handle}
                    onChange={(e) => setIntegrations({...integrations, tiktok_handle: e.target.value})}
                    placeholder="@yourrestaurant"
                  />
                </div>
              </div>
            </div>
          </div>
          
          <Button onClick={handleSaveIntegrations}>
            Save Integrations
          </Button>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            Notification Preferences
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="font-medium mb-4">Notification Methods</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Smartphone className="h-5 w-5 text-blue-600" />
                  <div>
                    <Label>SMS Notifications</Label>
                    <p className="text-sm text-gray-600">Receive notifications via SMS</p>
                  </div>
                </div>
                <Switch
                  checked={notifications.sms_enabled}
                  onCheckedChange={(checked) => setNotifications({...notifications, sms_enabled: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-green-600" />
                  <div>
                    <Label>Email Notifications</Label>
                    <p className="text-sm text-gray-600">Receive notifications via email</p>
                  </div>
                </div>
                <Switch
                  checked={notifications.email_enabled}
                  onCheckedChange={(checked) => setNotifications({...notifications, email_enabled: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-purple-600" />
                  <div>
                    <Label>App Notifications</Label>
                    <p className="text-sm text-gray-600">Receive in-app notifications</p>
                  </div>
                </div>
                <Switch
                  checked={notifications.app_enabled}
                  onCheckedChange={(checked) => setNotifications({...notifications, app_enabled: checked})}
                />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="font-medium mb-4">Notification Types</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label>Review Notifications</Label>
                  <p className="text-sm text-gray-600">New reviews and ratings</p>
                </div>
                <Switch
                  checked={notifications.review_notifications}
                  onCheckedChange={(checked) => setNotifications({...notifications, review_notifications: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Order Notifications</Label>
                  <p className="text-sm text-gray-600">New orders and inquiries</p>
                </div>
                <Switch
                  checked={notifications.order_notifications}
                  onCheckedChange={(checked) => setNotifications({...notifications, order_notifications: checked})}
                />
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <Label>Promotion Notifications</Label>
                  <p className="text-sm text-gray-600">Marketing tips and offers</p>
                </div>
                <Switch
                  checked={notifications.promotion_notifications}
                  onCheckedChange={(checked) => setNotifications({...notifications, promotion_notifications: checked})}
                />
              </div>
            </div>
          </div>
          
          <Button onClick={handleSaveNotifications}>
            Save Notification Preferences
          </Button>
        </CardContent>
      </Card>

      {/* Account Management */}
      <Card className="border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-red-800">
            <AlertTriangle className="h-5 w-5" />
            Account Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-red-50 rounded-lg">
            <h3 className="font-medium text-red-900 mb-2">Request Account Deletion</h3>
            <p className="text-sm text-red-700 mb-4">
              Requesting deletion will permanently remove all your restaurant data, reviews, and analytics. 
              This action cannot be undone. Your data will be retained for 30 days before permanent deletion.
            </p>
            
            <div className="space-y-2 text-sm text-red-600 mb-4">
              <p>• All restaurant information will be deleted</p>
              <p>• Menu items and photos will be removed</p>
              <p>• Customer reviews will be anonymized</p>
              <p>• Analytics data will be permanently deleted</p>
              <p>• Active subscriptions will be cancelled</p>
            </div>
            
            <Button 
              variant="destructive" 
              onClick={handleRequestDeletion}
              className="bg-red-600 hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Request Account Deletion
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsManager;
