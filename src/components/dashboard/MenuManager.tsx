
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Upload, 
  Eye,
  Flame,
  FlameKindling,
  Zap
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  spice_level: string;
  is_available: boolean;
  view_count: number;
  image_url: string;
}

interface MenuManagerProps {
  restaurant: any;
}

const MenuManager = ({ restaurant }: MenuManagerProps) => {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    spice_level: 'mild',
    is_available: true,
    image_url: ''
  });

  const categories = ['Starters', 'Mains', 'Desserts', 'Beverages', 'Sides'];
  const spiceLevels = [
    { value: 'mild', label: 'Mild', icon: '' },
    { value: 'spicy', label: 'Spicy', icon: '🌶️' },
    { value: 'very_hot', label: 'Very Hot', icon: '🔥' }
  ];

  // Basic plan: 10 items per category limit
  const maxItemsPerCategory = restaurant?.subscription_tier === 'basic' ? 10 : 999;

  useEffect(() => {
    fetchMenuItems();
  }, [restaurant?.id]);

  const fetchMenuItems = async () => {
    try {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .eq('restaurant_id', restaurant.id)
        .order('category', { ascending: true });

      if (error) throw error;
      setMenuItems(data || []);
    } catch (error) {
      console.error('Error fetching menu items:', error);
      toast.error('Failed to load menu items');
    } finally {
      setLoading(false);
    }
  };

  const getItemsInCategory = (category: string) => {
    return menuItems.filter(item => item.category === category).length;
  };

  const canAddToCategory = (category: string) => {
    return getItemsInCategory(category) < maxItemsPerCategory;
  };

  const handleSaveItem = async () => {
    if (!formData.name || !formData.price || !formData.category) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (!editingItem && !canAddToCategory(formData.category)) {
      toast.error(`Maximum ${maxItemsPerCategory} items allowed per category on your current plan`);
      return;
    }

    try {
      const itemData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        spice_level: formData.spice_level,
        is_available: formData.is_available,
        image_url: formData.image_url,
        restaurant_id: restaurant.id
      };

      if (editingItem) {
        const { error } = await supabase
          .from('menu_items')
          .update(itemData)
          .eq('id', editingItem.id);
        
        if (error) throw error;
        toast.success('Menu item updated successfully');
      } else {
        const { error } = await supabase
          .from('menu_items')
          .insert(itemData);
        
        if (error) throw error;
        toast.success('Menu item added successfully');
      }

      setDialogOpen(false);
      setEditingItem(null);
      resetForm();
      fetchMenuItems();
    } catch (error) {
      console.error('Error saving menu item:', error);
      toast.error('Failed to save menu item');
    }
  };

  const handleEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setFormData({
      name: item.name,
      description: item.description,
      price: item.price.toString(),
      category: item.category,
      spice_level: item.spice_level,
      is_available: item.is_available,
      image_url: item.image_url || ''
    });
    setDialogOpen(true);
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    try {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      toast.success('Menu item deleted successfully');
      fetchMenuItems();
    } catch (error) {
      console.error('Error deleting menu item:', error);
      toast.error('Failed to delete menu item');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      spice_level: 'mild',
      is_available: true,
      image_url: ''
    });
  };

  const getSpiceIcon = (level: string) => {
    switch (level) {
      case 'mild': return <FlameKindling className="h-4 w-4 text-gray-400" />;
      case 'spicy': return <Flame className="h-4 w-4 text-orange-500" />;
      case 'very_hot': return <Zap className="h-4 w-4 text-red-500" />;
      default: return null;
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading menu items...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Menu Manager</h2>
          <p className="text-gray-600">
            Manage your restaurant's menu items
            {restaurant?.subscription_tier === 'basic' && 
              ` (${maxItemsPerCategory} items per category limit)`
            }
          </p>
        </div>
        
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => { resetForm(); setEditingItem(null); }}>
              <Plus className="h-4 w-4 mr-2" />
              Add Menu Item
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>
                {editingItem ? 'Edit Menu Item' : 'Add New Menu Item'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="name">Dish Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  placeholder="Enter dish name"
                />
              </div>

              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  placeholder="Describe the dish..."
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="price">Price (R) *</Label>
                  <Input
                    id="price"
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00"
                    step="0.01"
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select value={formData.category} onValueChange={(value) => setFormData({...formData, category: value})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(category => (
                        <SelectItem 
                          key={category} 
                          value={category}
                          disabled={!editingItem && !canAddToCategory(category)}
                        >
                          {category} ({getItemsInCategory(category)}/{maxItemsPerCategory})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="spice_level">Spice Level</Label>
                <Select value={formData.spice_level} onValueChange={(value) => setFormData({...formData, spice_level: value})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {spiceLevels.map(level => (
                      <SelectItem key={level.value} value={level.value}>
                        {level.icon} {level.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="image_url">Image URL</Label>
                <Input
                  id="image_url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({...formData, image_url: e.target.value})}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="availability">Available</Label>
                  <p className="text-sm text-gray-600">Item is in stock</p>
                </div>
                <Switch
                  id="availability"
                  checked={formData.is_available}
                  onCheckedChange={(checked) => setFormData({...formData, is_available: checked})}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleSaveItem} className="flex-1">
                  {editingItem ? 'Update Item' : 'Add Item'}
                </Button>
                <Button variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Category Summary */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {categories.map(category => (
          <Card key={category}>
            <CardContent className="p-4 text-center">
              <h3 className="font-medium">{category}</h3>
              <p className="text-2xl font-bold text-green-600">
                {getItemsInCategory(category)}
              </p>
              <p className="text-sm text-gray-600">
                / {maxItemsPerCategory} items
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Menu Items Table */}
      <Card>
        <CardHeader>
          <CardTitle>Menu Items</CardTitle>
        </CardHeader>
        <CardContent>
          {menuItems.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <p>No menu items added yet</p>
              <p className="text-sm">Add your first menu item to get started</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Dish Name</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Spice Level</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {menuItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.name}</TableCell>
                    <TableCell>R{item.price.toFixed(2)}</TableCell>
                    <TableCell>{item.category}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getSpiceIcon(item.spice_level)}
                        <span className="capitalize">{item.spice_level}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Eye className="h-4 w-4 text-gray-400" />
                        {item.view_count || 0}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={item.is_available ? "default" : "secondary"}>
                        {item.is_available ? 'Available' : 'Out of Stock'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditItem(item)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteItem(item.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Custom Menu Builder CTA */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-6 text-center">
          <h3 className="text-lg font-semibold text-blue-900 mb-2">
            Want a professionally designed interactive menu?
          </h3>
          <p className="text-blue-700 mb-4">
            Book a team member to build a custom menu for your restaurant
          </p>
          <Button className="bg-blue-600 hover:bg-blue-700">
            Book Menu Design Service
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};

export default MenuManager;
