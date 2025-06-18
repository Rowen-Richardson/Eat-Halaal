
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { 
  Plus, 
  Edit, 
  Trash2, 
  TrendingUp,
  Eye,
  MousePointer,
  CalendarIcon,
  DollarSign
} from 'lucide-react';
import { format } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Promotion {
  id: string;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  budget: number;
  status: string;
  view_count: number;
  click_count: number;
  image_url: string;
  target_region: string;
}

interface PromotionsManagerProps {
  restaurant: any;
}

const PromotionsManager = ({ restaurant }: PromotionsManagerProps) => {
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
  const [startDate, setStartDate] = useState<Date>();
  const [endDate, setEndDate] = useState<Date>();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    budget: '',
    target_region: '',
    status: 'draft'
  });

  const regions = ['Western Cape', 'Gauteng', 'KwaZulu-Natal', 'Eastern Cape', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'Free State', 'National'];
  const statuses = ['draft', 'active', 'paused', 'completed'];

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

  const handleSavePromotion = async () => {
    if (!formData.title || !startDate || !endDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const promotionData = {
        title: formData.title,
        description: formData.description,
        start_date: startDate.toISOString(),
        end_date: endDate.toISOString(),
        budget: formData.budget ? parseFloat(formData.budget) : null,
        target_region: formData.target_region,
        status: formData.status,
        restaurant_id: restaurant.id
      };

      if (editingPromotion) {
        const { error } = await supabase
          .from('promotions')
          .update(promotionData)
          .eq('id', editingPromotion.id);

        if (error) throw error;
        toast.success('Promotion updated successfully');
      } else {
        const { error } = await supabase
          .from('promotions')
          .insert(promotionData);

        if (error) throw error;
        toast.success('Promotion created successfully');
      }

      setDialogOpen(false);
      resetForm();
      fetchPromotions();
    } catch (error) {
      console.error('Error saving promotion:', error);
      toast.error('Failed to save promotion');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      budget: '',
      target_region: '',
      status: 'draft'
    });
    setEditingPromotion(null);
    setStartDate(undefined);
    setEndDate(undefined);
  };

  const handleEdit = (promotion: Promotion) => {
    setEditingPromotion(promotion);
    setFormData({
      title: promotion.title,
      description: promotion.description || '',
      budget: promotion.budget?.toString() || '',
      target_region: promotion.target_region || '',
      status: promotion.status
    });
    setStartDate(new Date(promotion.start_date));
    setEndDate(new Date(promotion.end_date));
    setDialogOpen(true);
  };

  const handleDelete = async (promotionId: string) => {
    if (!confirm('Are you sure you want to delete this promotion?')) return;

    try {
      const { error } = await supabase
        .from('promotions')
        .delete()
        .eq('id', promotionId);

      if (error) throw error;
      toast.success('Promotion deleted successfully');
      fetchPromotions();
    } catch (error) {
      console.error('Error deleting promotion:', error);
      toast.error('Failed to delete promotion');
    }
  };

  const updateStatus = async (promotionId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('promotions')
        .update({ status: newStatus })
        .eq('id', promotionId);

      if (error) throw error;
      toast.success(`Promotion ${newStatus} successfully`);
      fetchPromotions();
    } catch (error) {
      console.error('Error updating promotion status:', error);
      toast.error('Failed to update promotion status');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading promotions...</div>;
  }

  const totalBudget = promotions.reduce((sum, p) => sum + (p.budget || 0), 0);
  const activePromotions = promotions.filter(p => p.status === 'active').length;
  const totalViews = promotions.reduce((sum, p) => sum + (p.view_count || 0), 0);
  const totalClicks = promotions.reduce((sum, p) => sum + (p.click_count || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Promotions Manager</h2>
          <p className="text-gray-600">Create and manage promotional campaigns</p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={resetForm}>
              <Plus className="h-4 w-4 mr-2" />
              Create Promotion
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>
                {editingPromotion ? 'Edit Promotion' : 'Create New Promotion'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <div>
                <Label htmlFor="title">Promotion Title *</Label>
                <Input
                  id="title"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  placeholder="e.g., 20% Off Weekend Special"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe your promotion..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label>Start Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {startDate ? format(startDate, "PPP") : <span>Pick start date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={startDate}
                        onSelect={setStartDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>

                <div>
                  <Label>End Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="w-full justify-start text-left font-normal"
                      >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {endDate ? format(endDate, "PPP") : <span>Pick end date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0">
                      <Calendar
                        mode="single"
                        selected={endDate}
                        onSelect={setEndDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="budget">Budget (R)</Label>
                  <Input
                    id="budget"
                    type="number"
                    step="0.01"
                    value={formData.budget}
                    onChange={(e) => setFormData({...formData, budget: e.target.value})}
                    placeholder="e.g., 500.00"
                  />
                </div>

                <div>
                  <Label htmlFor="target-region">Target Region</Label>
                  <Select value={formData.target_region} onValueChange={(value) => setFormData({...formData, target_region: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select region" />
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
              </div>

              <div>
                <Label htmlFor="status">Status</Label>
                <Select value={formData.status} onValueChange={(value) => setFormData({...formData, status: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    {statuses.map(status => (
                      <SelectItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSavePromotion} className="flex-1">
                  {editingPromotion ? 'Update Promotion' : 'Create Promotion'}
                </Button>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Promotions Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-600">{activePromotions}</p>
            <p className="text-sm text-gray-600">Active Campaigns</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <DollarSign className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-600">R{totalBudget.toFixed(0)}</p>
            <p className="text-sm text-gray-600">Total Budget</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Eye className="h-8 w-8 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-purple-600">{totalViews}</p>
            <p className="text-sm text-gray-600">Total Views</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <MousePointer className="h-8 w-8 text-orange-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-orange-600">{totalClicks}</p>
            <p className="text-sm text-gray-600">Total Clicks</p>
          </CardContent>
        </Card>
      </div>

      {/* Promotions List */}
      <div className="space-y-4">
        {promotions.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <TrendingUp className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Promotions Yet</h3>
              <p className="text-gray-600 mb-6">
                Start promoting your restaurant by creating your first campaign
              </p>
              <Button onClick={() => setDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Promotion
              </Button>
            </CardContent>
          </Card>
        ) : (
          promotions.map((promotion) => (
            <Card key={promotion.id}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="font-semibold text-lg">{promotion.title}</h3>
                      <Badge className={getStatusColor(promotion.status)}>
                        {promotion.status}
                      </Badge>
                    </div>
                    <p className="text-gray-600 mb-3">{promotion.description}</p>
                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <span>
                        {format(new Date(promotion.start_date), "MMM dd")} - {format(new Date(promotion.end_date), "MMM dd, yyyy")}
                      </span>
                      {promotion.budget && <span>Budget: R{promotion.budget}</span>}
                      {promotion.target_region && <span>Region: {promotion.target_region}</span>}
                    </div>
                    <div className="flex items-center gap-4 mt-3 text-sm">
                      <span className="flex items-center gap-1">
                        <Eye className="h-4 w-4" />
                        {promotion.view_count || 0} views
                      </span>
                      <span className="flex items-center gap-1">
                        <MousePointer className="h-4 w-4" />
                        {promotion.click_count || 0} clicks
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    {promotion.status === 'draft' && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(promotion.id, 'active')}
                      >
                        Launch
                      </Button>
                    )}
                    {promotion.status === 'active' && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateStatus(promotion.id, 'paused')}
                      >
                        Pause
                      </Button>
                    )}
                    {promotion.status === 'paused' && (
                      <Button
                        size="sm"
                        onClick={() => updateStatus(promotion.id, 'active')}
                      >
                        Resume
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(promotion)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(promotion.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};

export default PromotionsManager;
