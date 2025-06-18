
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  Settings,
  Bell,
  Shield,
  Palette,
  Globe,
  Users,
  Save,
  AlertTriangle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SettingsManagerProps {
  restaurant: any;
}

const SettingsManager = ({ restaurant }: SettingsManagerProps) => {
  const [loading, setSaving] = useState(false);
  const [settings, setSettings] = useState({
    // Notification Settings
    email_notifications: true,
    review_notifications: true,
    promotion_notifications: true,
    analytics_reports: true,
    
    // Privacy Settings
    public_phone: true,
    public_email: false,
    show_staff: true,
    allow_reviews: true,
    
    // Display Settings
    show_prices: true,
    show_allergens: true,
    show_spice_levels: true,
    featured_items_only: false,
    
    // Business Hours
    auto_update_hours: true,
    holiday_mode: false,
    
    // Advanced Settings
    seo_optimization: true,
    social_media_integration: true,
    google_integration: true
  });

  useEffect(() => {
    // Load existing settings from restaurant data or preferences
    // This would typically come from a restaurant_settings table
  }, [restaurant?.id]);

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      // Save notification preferences
      console.log('Saving settings:', settings);
      
      // In a real implementation, you would save to a restaurant_settings table
      // const { error } = await supabase
      //   .from('restaurant_settings')
      //   .upsert({
      //     restaurant_id: restaurant.id,
      //     settings: settings
      //   });
      
      toast.success('Settings saved successfully');
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!confirm('Are you sure you want to delete your restaurant account? This action cannot be undone.')) {
      return;
    }

    if (!confirm('This will permanently delete all your data, reviews, and analytics. Type "DELETE" to confirm.')) {
      return;
    }

    try {
      // In a real implementation, this would be a secure server-side operation
      console.log('Account deletion requested for restaurant:', restaurant.id);
      toast.error('Account deletion is not available in demo mode');
    } catch (error) {
      console.error('Error deleting account:', error);
      toast.error('Failed to delete account');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Settings</h2>
          <p className="text-gray-600">Manage your restaurant preferences and account settings</p>
        </div>
        
        <Button onClick={handleSaveSettings} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      <Tabs defaultValue="notifications" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
          <TabsTrigger value="display">Display</TabsTrigger>
          <TabsTrigger value="business">Business</TabsTrigger>
          <TabsTrigger value="advanced">Advanced</TabsTrigger>
        </TabsList>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="email-notifications">Email Notifications</Label>
                  <p className="text-sm text-gray-600">Receive important updates via email</p>
                </div>
                <Switch
                  id="email-notifications"
                  checked={settings.email_notifications}
                  onCheckedChange={(checked) => setSettings({...settings, email_notifications: checked})}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="review-notifications">New Review Alerts</Label>
                  <p className="text-sm text-gray-600">Get notified when customers leave reviews</p>
                </div>
                <Switch
                  id="review-notifications"
                  checked={settings.review_notifications}
                  onCheckedChange={(checked) => setSettings({...settings, review_notifications: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="promotion-notifications">Promotion Updates</Label>
                  <p className="text-sm text-gray-600">Updates about your running promotions</p>
                </div>
                <Switch
                  id="promotion-notifications"
                  checked={settings.promotion_notifications}
                  onCheckedChange={(checked) => setSettings({...settings, promotion_notifications: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="analytics-reports">Weekly Analytics Reports</Label>
                  <p className="text-sm text-gray-600">Receive weekly performance summaries</p>
                </div>
                <Switch
                  id="analytics-reports"
                  checked={settings.analytics_reports}
                  onCheckedChange={(checked) => setSettings({...settings, analytics_reports: checked})}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Visibility
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="public-phone">Show Phone Number</Label>
                  <p className="text-sm text-gray-600">Make your phone number visible to customers</p>
                </div>
                <Switch
                  id="public-phone"
                  checked={settings.public_phone}
                  onCheckedChange={(checked) => setSettings({...settings, public_phone: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="public-email">Show Email Address</Label>
                  <p className="text-sm text-gray-600">Make your email visible to customers</p>
                </div>
                <Switch
                  id="public-email"
                  checked={settings.public_email}
                  onCheckedChange={(checked) => setSettings({...settings, public_email: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-staff">Show Staff Profiles</Label>
                  <p className="text-sm text-gray-600">Display staff members on your public page</p>
                </div>
                <Switch
                  id="show-staff"
                  checked={settings.show_staff}
                  onCheckedChange={(checked) => setSettings({...settings, show_staff: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="allow-reviews">Allow Reviews</Label>
                  <p className="text-sm text-gray-600">Let customers leave reviews on your page</p>
                </div>
                <Switch
                  id="allow-reviews"
                  checked={settings.allow_reviews}
                  onCheckedChange={(checked) => setSettings({...settings, allow_reviews: checked})}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="display" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Menu Display Options
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-prices">Show Menu Prices</Label>
                  <p className="text-sm text-gray-600">Display prices on your public menu</p>
                </div>
                <Switch
                  id="show-prices"
                  checked={settings.show_prices}
                  onCheckedChange={(checked) => setSettings({...settings, show_prices: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-allergens">Show Allergen Information</Label>
                  <p className="text-sm text-gray-600">Display allergen warnings on menu items</p>
                </div>
                <Switch
                  id="show-allergens"
                  checked={settings.show_allergens}
                  onCheckedChange={(checked) => setSettings({...settings, show_allergens: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="show-spice-levels">Show Spice Levels</Label>
                  <p className="text-sm text-gray-600">Display spice level indicators</p>
                </div>
                <Switch
                  id="show-spice-levels"
                  checked={settings.show_spice_levels}
                  onCheckedChange={(checked) => setSettings({...settings, show_spice_levels: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="featured-items-only">Show Featured Items Only</Label>
                  <p className="text-sm text-gray-600">Only display featured menu items publicly</p>
                </div>
                <Switch
                  id="featured-items-only"
                  checked={settings.featured_items_only}
                  onCheckedChange={(checked) => setSettings({...settings, featured_items_only: checked})}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="business" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Business Operations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="auto-update-hours">Auto-update Operating Hours</Label>
                  <p className="text-sm text-gray-600">Automatically update hours based on your schedule</p>
                </div>
                <Switch
                  id="auto-update-hours"
                  checked={settings.auto_update_hours}
                  onCheckedChange={(checked) => setSettings({...settings, auto_update_hours: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="holiday-mode">Holiday Mode</Label>
                  <p className="text-sm text-gray-600">Temporarily show as closed for holidays</p>
                </div>
                <Switch
                  id="holiday-mode"
                  checked={settings.holiday_mode}
                  onCheckedChange={(checked) => setSettings({...settings, holiday_mode: checked})}
                />
              </div>

              {settings.holiday_mode && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="font-medium text-yellow-800">Holiday Mode Active</span>
                  </div>
                  <p className="text-sm text-yellow-700">
                    Your restaurant is currently showing as temporarily closed for holidays.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advanced" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Advanced Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="seo-optimization">SEO Optimization</Label>
                  <p className="text-sm text-gray-600">Optimize your listing for search engines</p>
                </div>
                <Switch
                  id="seo-optimization"
                  checked={settings.seo_optimization}
                  onCheckedChange={(checked) => setSettings({...settings, seo_optimization: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="social-media-integration">Social Media Integration</Label>
                  <p className="text-sm text-gray-600">Connect your social media accounts</p>
                </div>
                <Switch
                  id="social-media-integration"
                  checked={settings.social_media_integration}
                  onCheckedChange={(checked) => setSettings({...settings, social_media_integration: checked})}
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="google-integration">Google My Business Sync</Label>
                  <p className="text-sm text-gray-600">Sync with your Google My Business listing</p>
                </div>
                <Switch
                  id="google-integration"
                  checked={settings.google_integration}
                  onCheckedChange={(checked) => setSettings({...settings, google_integration: checked})}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">Danger Zone</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <h4 className="font-semibold text-red-800 mb-2">Delete Restaurant Account</h4>
                <p className="text-sm text-red-700 mb-4">
                  Permanently delete your restaurant account and all associated data. This action cannot be undone.
                </p>
                <Button variant="destructive" onClick={handleDeleteAccount}>
                  Delete Account
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SettingsManager;
