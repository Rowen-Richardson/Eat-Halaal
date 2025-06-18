
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  TrendingUp, 
  Users, 
  Eye, 
  Phone, 
  Globe, 
  Navigation,
  CalendarIcon,
  Download,
  Filter
} from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth } from 'date-fns';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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

interface EnhancedAnalyticsManagerProps {
  restaurant: any;
}

const EnhancedAnalyticsManager = ({ restaurant }: EnhancedAnalyticsManagerProps) => {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('30');
  const [startDate, setStartDate] = useState<Date>(subDays(new Date(), 30));
  const [endDate, setEndDate] = useState<Date>(new Date());

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  useEffect(() => {
    fetchAnalyticsData();
  }, [restaurant?.id, dateRange, startDate, endDate]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('restaurant_analytics')
        .select('*')
        .eq('restaurant_id', restaurant.id)
        .gte('date', format(startDate, 'yyyy-MM-dd'))
        .lte('date', format(endDate, 'yyyy-MM-dd'))
        .order('date', { ascending: true });

      if (error) throw error;
      setAnalyticsData(data || []);
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      toast.error('Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleDateRangeChange = (range: string) => {
    setDateRange(range);
    const now = new Date();
    
    switch (range) {
      case '7':
        setStartDate(subDays(now, 7));
        setEndDate(now);
        break;
      case '30':
        setStartDate(subDays(now, 30));
        setEndDate(now);
        break;
      case '90':
        setStartDate(subDays(now, 90));
        setEndDate(now);
        break;
      case 'month':
        setStartDate(startOfMonth(now));
        setEndDate(endOfMonth(now));
        break;
    }
  };

  const exportData = () => {
    const csvContent = [
      ['Date', 'Views', 'Profile Visits', 'Menu Views', 'Contact Clicks', 'Website Clicks', 'Phone Clicks', 'Direction Clicks'].join(','),
      ...analyticsData.map(row => [
        row.date,
        row.views,
        row.profile_visits,
        row.menu_views,
        row.contact_clicks,
        row.website_clicks,
        row.phone_clicks,
        row.direction_clicks
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', `analytics-${restaurant.name}-${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    toast.success('Analytics data exported successfully');
  };

  const totalViews = analyticsData.reduce((sum, item) => sum + (item.views || 0), 0);
  const totalProfileVisits = analyticsData.reduce((sum, item) => sum + (item.profile_visits || 0), 0);
  const totalMenuViews = analyticsData.reduce((sum, item) => sum + (item.menu_views || 0), 0);
  const totalContactClicks = analyticsData.reduce((sum, item) => sum + (item.contact_clicks || 0), 0);
  const totalWebsiteClicks = analyticsData.reduce((sum, item) => sum + (item.website_clicks || 0), 0);
  const totalPhoneClicks = analyticsData.reduce((sum, item) => sum + (item.phone_clicks || 0), 0);
  const totalDirectionClicks = analyticsData.reduce((sum, item) => sum + (item.direction_clicks || 0), 0);

  const engagementData = [
    { name: 'Profile Visits', value: totalProfileVisits },
    { name: 'Menu Views', value: totalMenuViews },
    { name: 'Website Clicks', value: totalWebsiteClicks },
    { name: 'Phone Clicks', value: totalPhoneClicks },
    { name: 'Direction Clicks', value: totalDirectionClicks }
  ];

  const chartData = analyticsData.map(item => ({
    date: format(new Date(item.date), 'MMM dd'),
    views: item.views || 0,
    profileVisits: item.profile_visits || 0,
    menuViews: item.menu_views || 0,
    contactClicks: item.contact_clicks || 0
  }));

  if (loading) {
    return <div className="flex justify-center p-8">Loading analytics data...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h2>
          <p className="text-gray-600">Track your restaurant's performance and engagement</p>
        </div>
        
        <div className="flex gap-3">
          <Select value={dateRange} onValueChange={handleDateRangeChange}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Select range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="month">This month</SelectItem>
              <SelectItem value="custom">Custom range</SelectItem>
            </SelectContent>
          </Select>

          {dateRange === 'custom' && (
            <div className="flex gap-2">
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(startDate, "MMM dd")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={startDate}
                    onSelect={(date) => date && setStartDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>

              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(endDate, "MMM dd")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => date && setEndDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          )}

          <Button onClick={exportData} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-600">{totalViews}</p>
            <p className="text-sm text-gray-600">Total Views</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-600">{totalProfileVisits}</p>
            <p className="text-sm text-gray-600">Profile Visits</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Phone className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-purple-600">{totalPhoneClicks}</p>
            <p className="text-sm text-gray-600">Phone Clicks</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Navigation className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-orange-600">{totalDirectionClicks}</p>
            <p className="text-sm text-gray-600">Direction Clicks</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="engagement">Engagement</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Views Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="views" stroke="#8884d8" name="Total Views" />
                  <Line type="monotone" dataKey="profileVisits" stroke="#82ca9d" name="Profile Visits" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="engagement" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Engagement Breakdown</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={engagementData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {engagementData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Action Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="menuViews" fill="#8884d8" name="Menu Views" />
                    <Bar dataKey="contactClicks" fill="#82ca9d" name="Contact Clicks" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Daily Engagement Trends</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="views" stroke="#8884d8" name="Views" />
                  <Line type="monotone" dataKey="profileVisits" stroke="#82ca9d" name="Profile Visits" />
                  <Line type="monotone" dataKey="menuViews" stroke="#ffc658" name="Menu Views" />
                  <Line type="monotone" dataKey="contactClicks" stroke="#ff7300" name="Contact Clicks" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Insights */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Insights</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2">Most Popular Action</h4>
              <p className="text-blue-700">
                {totalMenuViews > totalPhoneClicks && totalMenuViews > totalDirectionClicks 
                  ? 'Menu Views' 
                  : totalPhoneClicks > totalDirectionClicks 
                    ? 'Phone Calls' 
                    : 'Getting Directions'
                }
              </p>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-900 mb-2">Engagement Rate</h4>
              <p className="text-green-700">
                {totalViews > 0 ? ((totalContactClicks / totalViews) * 100).toFixed(1) : 0}%
              </p>
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-900 mb-2">Best Performing Day</h4>
              <p className="text-purple-700">
                {analyticsData.length > 0 
                  ? format(new Date(analyticsData.reduce((max, item) => 
                      (item.views || 0) > (max.views || 0) ? item : max
                    ).date), 'MMM dd')
                  : 'N/A'
                }
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedAnalyticsManager;
