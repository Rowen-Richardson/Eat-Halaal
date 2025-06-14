
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { BookmarkPlus, Search, Bell, Trash2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface SavedSearch {
  id: string;
  name: string;
  search_criteria: any;
  is_alert_enabled: boolean;
  created_at: string;
}

interface SavedSearchesProps {
  currentSearchCriteria?: any;
}

const SavedSearches = ({ currentSearchCriteria }: SavedSearchesProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState('');
  const [alertEnabled, setAlertEnabled] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  useEffect(() => {
    if (user) {
      fetchSavedSearches();
    }
  }, [user]);

  const fetchSavedSearches = async () => {
    try {
      const { data, error } = await supabase
        .from('saved_searches')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSavedSearches(data || []);
    } catch (error) {
      console.error('Error fetching saved searches:', error);
    } finally {
      setLoading(false);
    }
  };

  const saveCurrentSearch = async () => {
    if (!user || !searchName.trim() || !currentSearchCriteria) return;

    try {
      const { error } = await supabase
        .from('saved_searches')
        .insert({
          user_id: user.id,
          name: searchName.trim(),
          search_criteria: currentSearchCriteria,
          is_alert_enabled: alertEnabled
        });

      if (error) throw error;

      setSearchName('');
      setAlertEnabled(false);
      setIsDialogOpen(false);
      fetchSavedSearches();
    } catch (error) {
      console.error('Error saving search:', error);
    }
  };

  const applySearch = (search: SavedSearch) => {
    const criteria = search.search_criteria;
    const params = new URLSearchParams();
    
    if (criteria.searchTerm) params.set('search', criteria.searchTerm);
    if (criteria.city && criteria.city !== 'all') params.set('city', criteria.city);
    if (criteria.cuisine && criteria.cuisine !== 'all') params.set('cuisine', criteria.cuisine);
    if (criteria.type && criteria.type !== 'all') params.set('type', criteria.type);
    
    navigate(`/restaurants?${params.toString()}`);
  };

  const deleteSavedSearch = async (id: string) => {
    try {
      const { error } = await supabase
        .from('saved_searches')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchSavedSearches();
    } catch (error) {
      console.error('Error deleting saved search:', error);
    }
  };

  if (!user) return null;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <BookmarkPlus className="h-5 w-5" />
            Saved Searches
          </CardTitle>
          {currentSearchCriteria && (
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">Save Current Search</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Save Search</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="search-name">Search Name</Label>
                    <Input
                      id="search-name"
                      value={searchName}
                      onChange={(e) => setSearchName(e.target.value)}
                      placeholder="e.g., Pizza places in Cape Town"
                    />
                  </div>
                  <div className="flex items-center space-x-2">
                    <Switch
                      id="alert-enabled"
                      checked={alertEnabled}
                      onCheckedChange={setAlertEnabled}
                    />
                    <Label htmlFor="alert-enabled">
                      Get alerts for new restaurants matching this search
                    </Label>
                  </div>
                  <Button onClick={saveCurrentSearch} className="w-full">
                    Save Search
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="space-y-2">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-12 bg-gray-200 rounded animate-pulse"></div>
            ))}
          </div>
        ) : savedSearches.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            No saved searches yet. Save your current search to quickly access it later.
          </p>
        ) : (
          <div className="space-y-3">
            {savedSearches.map((search) => (
              <div key={search.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{search.name}</h4>
                    {search.is_alert_enabled && (
                      <Badge variant="secondary" className="text-xs">
                        <Bell className="h-3 w-3 mr-1" />
                        Alerts
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    Saved {new Date(search.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => applySearch(search)}
                  >
                    <Search className="h-4 w-4 mr-1" />
                    Apply
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteSavedSearch(search.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default SavedSearches;
