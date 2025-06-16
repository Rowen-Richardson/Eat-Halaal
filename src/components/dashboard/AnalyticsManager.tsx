
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Eye, 
  Clock,
  Download,
  Calendar,
  MousePointer
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

interface AnalyticsData {
  date: string;
  views: number;
  profile_visits: number;
  menu_views: number;
  contact_clicks: number;
  website_clicks: number;
  phone_clicks: number;
  direction_clicks: number;
}

interface MenuItem {
  id: string;
  name: string;
  view_count: number;
  category: string;
}

interface AnalyticsManagerProps {
  restaurant: any;
  analyticsData: AnalyticsData[];
  hasFeature: (feature: string) => boolean;
}

const AnalyticsManager = ({ restaurant, hasFeature }: AnalyticsManagerProps) => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([]);
  const [topMenuItems, setTopMenuItems] = useState<MenuItem[]>([]);
  const [timeRange, setTimeRange] = useState('30');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (restaurant?.id) {
      fetchAnalyticsData();
      fetchTopMenuItems();
    }
  }, [restaurant?.id, timeRange]);

  const fetchAnalyticsData = async () => {
    try {
      const daysAgo = parseInt(timeRange);
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - daysAgo);

      const { data, error } = await supabase
        .from('restaurant_analytics')
        .select('*')
        .eq('restaurant_id', restaurant.id)
        .gte('date', startDate.toISOString())
        .order('date', { ascending: true });

      if (error) throw error;
      setAnalyticsData(data || []);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const fetchTopMenuItems = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('id, name, view_count, category')
        .eq('restaurant_id', restaurant.id)
        .order('view_count', { ascending: false })
        .limit(10);

      if (error) throw error;
      setTopMenuItems(data || []);
    } catch (error) {
      console.error('Error fetching top menu items:', error);
    }
  };

  const getTotalMetric = (metric: keyof AnalyticsData) => {
    return analyticsData.reduce((sum, day) => sum + (day[metric] as number || 0), 0);
  };

  const getAverageMetric = (metric: keyof AnalyticsData) => {
    if (analyticsData.length === 0) return 0;
    return Math.round(getTotalMetric(metric) / analyticsData.length);
  };

  const getBusiestHours = () => {
    // Mock data for busiest hours - in real implementation, you'd track hourly data
    return [
      { hour: '12:00', visits: 45 },
      { hour: '13:00', visits: 52 },
      { hour: '19:00', visits: 38 },
      { hour: '20:00', visits: 41 },
    ];
  };

  const getBusiestDays = () => {
    // Mock data for busiest days - in real implementation, you'd analyze weekly patterns
    return [
      { day: 'Friday', visits: 156 },
      { day: 'Saturday', visits: 142 },
      { day: 'Sunday', visits: 98 },
      { day: 'Thursday', visits: 87 },
    ];
  };

  const handleExportData = (format: 'pdf' | 'csv') => {
    // Mock export functionality
    toast.success(`Analytics exported as ${format.toUpperCase()}`);
  };

  const formatChartData = () => {
    return analyticsData.map(day => ({
      date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      views: day.views || 0,
      profile_visits: day.profile_visits || 0,
      menu_views: day.menu_views || 0,
      contact_clicks: day.contact_clicks || 0
    }));
  };

  if (!hasFeature('analytics')) {
    return (
      <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
        <BarChart3 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Analytics - Premium Feature</h3>
        <p className="text-gray-600 mb-6">
          Upgrade to Premium to access detailed analytics and insights.
        </p>
        <Button className="bg-green-600 hover:bg-green-700">
          Upgrade to Premium
        </Button>
      </div>
    );
  }

  if (loading) {
    return <div className="flex justify-center p-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
          <p className="text-gray-600">Track your restaurant's performance and customer engagement</p>
        </div>
        
        <div className="flex gap-4 items-center">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
          
          <Select onValueChange={(value) => handleExportData(value as 'pdf' | 'csv')}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Export" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pdf">Export PDF</SelectItem>
              <SelectItem value="csv">Export CSV</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Visitors</p>
                <p className="text-2xl font-bold text-blue-600">{getTotalMetric('views')}</p>
                <p className="text-xs text-gray-500">Avg: {getAverageMetric('views')}/day</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Profile Visits</p>
                <p className="text-2xl font-bold text-green-600">{getTotalMetric('profile_visits')}</p>
                <p className="text-xs text-gray-500">Avg: {getAverageMetric('profile_visits')}/day</p>
              </div>
              <Eye className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Menu Views</p>
                <p className="text-2xl font-bold text-purple-600">{getTotalMetric('menu_views')}</p>
                <p className="text-xs text-gray-500">Avg: {getAverageMetric('menu_views')}/day</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Contact Clicks</p>
                <p className="text-2xl font-bold text-orange-600">{getTotalMetric('contact_clicks')}</p>
                <p className="text-xs text-gray-500">Avg: {getAverageMetric('contact_clicks')}/day</p>
              </div>
              <MousePointer className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Weekly Visitor Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={formatChartData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={2} />
                <Line type="monotone" dataKey="profile_visits" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Engagement Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={formatChartData()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="menu_views" fill="#8b5cf6" />
                <Bar dataKey="contact_clicks" fill="#f59e0b" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Top Menu Items & Busiest Times */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top 3 Menu Items</CardTitle>
          </CardHeader>
          <CardContent>
            {topMenuItems.length === 0 ? (
              <p className="text-center text-gray-500 py-4">No menu items found</p>
            ) : (
              <div className="space-y-4">
                {topMenuItems.slice(0, 3).map((item, index) => (
                  <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-xs">
                        #{index + 1}
                      </Badge>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-gray-600">{item.category}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-green-600">{item.view_count || 0}</p>
                      <p className="text-xs text-gray-500">views</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Busiest Times</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Peak Hours
                </h4>
                <div className="space-y-2">
                  {getBusiestHours().map((hour, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{hour.hour}</span>
                      <Badge variant="outline">{hour.visits} visits</Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-2 flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Busiest Days
                </h4>
                <div className="space-y-2">
                  {getBusiestDays().map((day, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-sm">{day.day}</span>
                      <Badge variant="outline">{day.visits} visits</Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Table */}
      <Card>
        <CardHeader>
          <CardTitle>Daily Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Views</TableHead>
                <TableHead>Profile Visits</TableHead>
                <TableHead>Menu Views</TableHead>
                <TableHead>Contact Clicks</TableHead>
                <TableHead>Website Clicks</TableHead>
                <TableHead>Phone Clicks</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {analyticsData.slice(-10).map((day) => (
                <TableRow key={day.date}>
                  <TableCell>{new Date(day.date).toLocaleDateString()}</TableCell>
                  <TableCell>{day.views || 0}</TableCell>
                  <TableCell>{day.profile_visits || 0}</TableCell>
                  <TableCell>{day.menu_views || 0}</TableCell>
                  <TableCell>{day.contact_clicks || 0}</TableCell>
                  <TableCell>{day.website_clicks || 0}</TableCell>
                  <TableCell>{day.phone_clicks || 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsManager;
