
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Slider } from '@/components/ui/slider';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Megaphone, 
  Plus, 
  Eye, 
  MousePointer, 
  TrendingUp,
  Calendar,
  MapPin,
  DollarSign
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Promotion {
  id: string;
  title: string;
  description: string;
  target_region: string;
  budget: number;
  start_date: string;
  end_date: string;
  status: string;
  view_count: number;
  click_count: number;
  image_url: string;
}

interface PromotionsManagerProps {
  restaurant: any;
}

const PromotionsManager = ({ restaurant }: PromotionsManagerProps) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    target_region: '',
    budget: [100], // Slider value array
    duration: '7',
    image_url: ''
  });

  const regions = [
    'Local (5km radius)',
    'City Wide',
    'Provincial',
    'National'
  ];

  const durations = [
    { value: '7', label: '7 days' },
    { value: '14', label: '14 days' },
    { value: '30', label: '30 days' },
    { value: '40', label: '40 days' }
  ];

  const templateBanners = [
    'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=800&h=400&fit=crop', // Food banner
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=400&fit=crop', // Restaurant banner
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&h=400&fit=crop', // Discount banner
  ];

  useEffect(() => {
    fetchPromotions();
  }, [restaurant?.id]);

  const fetchPromotions = async () => {
    try {
      const { data, error } = await supabase
        .from('promotions')
        .select('*')
        .eq('restaurant_id', restaurant.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPromotions(data || []);
    } catch (error) {
      console.error('Error fetching promotions:', error);
      toast.error('Failed to load promotions');
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePromotion = async () => {
    if (!formData.title || !formData.description || !formData.target_region) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(startDate.getDate() + parseInt(formData.duration));

      const promotionData = {
        title: formData.title,
        description: formData.description,
        target_region: formData.target_region,
        budget: formData.budget[0],
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        status: 'active',
        image_url: formData.image_url,
        restaurant_id: restaurant.id
      };

      const { error } = await supabase
        .from('promotions')
        .insert(promotionData);

      if (error) throw error;

      toast.success('Promotion created successfully');
      setDialogOpen(false);
      resetForm();
      fetchPromotions();
    } catch (error) {
      console.error('Error creating promotion:', error);
      toast.error('Failed to create promotion');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      target_region: '',
      budget: [100],
      duration: '7',
      image_url: ''
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'expired': return 'bg-gray-100 text-gray-800';
      case 'draft': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateCTR = (views: number, clicks: number) => {
    if (views === 0) return '0.0%';
    return ((clicks / views) * 100).toFixed(1) + '%';
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading promotions...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Promotions Manager</h2>
          <p className="text-gray-600">Create and manage promotional campaigns for your restaurant</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Create Promotion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Promotion</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div>
                <Label htmlFor="title">Promotion Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g., 50% off Lunch Special"
                />
              </div>

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe your promotion..."
                  rows={3}
                />
              </div>

              <div>
                <Label htmlFor="region">Target Region *</Label>
                <Select value={formData.target_region} onValueChange={(value) => setFormData({...formData, target_region: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose region" />
                  </SelectTrigger>
                  <SelectContent>
                    {regions.map(region => (
                      <SelectItem key={region} value={region}>
                        {region}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Budget: R{formData.budget[0]}</Label>
                <Slider
                  value={formData.budget}
                  onValueChange={(value) => setFormData({...formData, budget: value})}
                  max={1000}
                  min={5}
                  step={5}
                  className="mt-2"
                />
                <div className="flex justify-between text-sm text-gray-500 mt-1">
                  <span>R5</span>
                  <span>R1000</span>
                </div>
              </div>

              <div>
                <Label htmlFor="duration">Duration</Label>
                <Select value={formData.duration} onValueChange={(value) => setFormData({...formData, duration: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {durations.map(duration => (
                      <SelectItem key={duration.value} value={duration.value}>
                        {duration.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Banner Templates</Label>
                <div className="grid grid-cols-3 gap-2 mt-2">
                  {templateBanners.map((template, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => setFormData({...formData, image_url: template})}
                      className={`border-2 rounded-lg overflow-hidden ${
                        formData.image_url === template ? 'border-blue-500' : 'border-gray-200'
                      }`}
                    >
                      <img 
                        src={template} 
                        alt={`Template ${index + 1}`}
                        className="w-full h-16 object-cover"
                      />
                    </button>
                  ))}
                </div>
                <Input
                  className="mt-2"
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  placeholder="Or enter custom image URL"
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleCreatePromotion} className="flex-1">
                  Create Promotion
                </Button>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Campaign Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Megaphone className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-orange-600">{promotions.filter(p => p.status === 'active').length}</p>
            <p className="text-sm text-gray-600">Active Campaigns</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-600">
              {promotions.reduce((sum, p) => sum + (p.view_count || 0), 0)}
            </p>
            <p className="text-sm text-gray-600">Total Impressions</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <MousePointer className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-600">
              {promotions.reduce((sum, p) => sum + (p.click_count || 0), 0)}
            </p>
            <p className="text-sm text-gray-600">Total Clicks</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-purple-600">
              {calculateCTR(
                promotions.reduce((sum, p) => sum + (p.view_count || 0), 0),
                promotions.reduce((sum, p) => sum + (p.click_count || 0), 0)
              )}
            </p>
            <p className="text-sm text-gray-600">Average CTR</p>
          </CardContent>
        </Card>
      </div>

      {/* Live Campaigns */}
      <Card>
        <CardHeader>
          <CardTitle>Your Campaigns</CardTitle>
        </CardHeader>
        <CardContent>
          {promotions.length === 0 ? (
            <div className="text-center py-12">
              <Megaphone className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Create Your First Promotion</h3>
              <p className="text-gray-600 mb-6">
                Boost your restaurant's visibility with targeted promotions
              </p>
              <Button onClick={() => setDialogOpen(true)} className="bg-orange-600 hover:bg-orange-700">
                <Plus className="h-4 w-4 mr-2" />
                Create Promotion
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Campaign</TableHead>
                  <TableHead>Region</TableHead>
                  <TableHead>Budget</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Impressions</TableHead>
                  <TableHead>Clicks</TableHead>
                  <TableHead>CTR</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {promotions.map((promotion) => (
                  <TableRow key={promotion.id}>
                    <TableCell>
                      <div>
                        <p className="font-medium">{promotion.title}</p>
                        <p className="text-sm text-gray-600 truncate max-w-48">{promotion.description}</p>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">{promotion.target_region}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <DollarSign className="h-4 w-4 text-gray-400" />
                        <span>R{promotion.budget}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm">
                          {Math.ceil((new Date(promotion.end_date).getTime() - new Date(promotion.start_date).getTime()) / (1000 * 60 * 60 * 24))} days
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{promotion.view_count || 0}</TableCell>
                    <TableCell>{promotion.click_count || 0}</TableCell>
                    <TableCell>{calculateCTR(promotion.view_count || 0, promotion.click_count || 0)}</TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(promotion.status)}>
                        {promotion.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="outline" size="sm">
                        Boost
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default PromotionsManager;
