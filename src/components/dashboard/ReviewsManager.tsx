
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { 
  Star, 
  MessageSquare, 
  Flag, 
  Calendar,
  Filter,
  Reply,
  AlertTriangle
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface Review {
  id: string;
  rating: number;
  title: string;
  content: string;
  created_at: string;
  is_flagged: boolean;
  photos: string[];
  profiles: {
    full_name: string;
    avatar_url: string;
  };
}

interface ReviewsManagerProps {
  restaurant: any;
}

const ReviewsManager = ({ restaurant }: ReviewsManagerProps) => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyDialogOpen, setReplyDialogOpen] = useState(false);
  const [selectedReview, setSelectedReview] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState('');
  const [filterRating, setFilterRating] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    fetchReviews();
  }, [restaurant?.id, filterRating, sortBy]);

  const fetchReviews = async () => {
    try {
      let query = supabase
        .from('reviews')
        .select(`
          id,
          rating,
          title,
          content,
          created_at,
          is_flagged,
          photos,
          profiles (
            full_name,
            avatar_url
          )
        `)
        .eq('restaurant_id', restaurant.id);

      // Apply rating filter
      if (filterRating !== 'all') {
        query = query.eq('rating', parseInt(filterRating));
      }

      // Apply sorting
      const ascending = sortBy === 'oldest';
      query = query.order('created_at', { ascending });

      const { data, error } = await query;

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error fetching reviews:', error);
      toast.error('Failed to load reviews');
    } finally {
      setLoading(false);
    }
  };

  const handleReplyToReview = async () => {
    if (!replyText.trim() || !selectedReview) {
      toast.error('Please enter a reply message');
      return;
    }

    try {
      // Here you would typically save the reply to a review_replies table
      // For now, we'll just show success and close the dialog
      toast.success('Reply sent successfully');
      setReplyDialogOpen(false);
      setReplyText('');
      setSelectedReview(null);
    } catch (error) {
      console.error('Error sending reply:', error);
      toast.error('Failed to send reply');
    }
  };

  const handleFlagReview = async (reviewId: string, shouldFlag: boolean) => {
    try {
      const { error } = await supabase
        .from('reviews')
        .update({ is_flagged: shouldFlag })
        .eq('id', reviewId);

      if (error) throw error;
      
      toast.success(shouldFlag ? 'Review flagged for moderation' : 'Flag removed from review');
      fetchReviews();
    } catch (error) {
      console.error('Error updating review flag:', error);
      toast.error('Failed to update review');
    }
  };

  const getStarRating = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < rating ? 'text-yellow-500 fill-current' : 'text-gray-300'
        }`}
      />
    ));
  };

  const getRatingColor = (rating: number) => {
    if (rating >= 4) return 'text-green-600';
    if (rating >= 3) return 'text-yellow-600';
    return 'text-red-600';
  };

  const averageRating = reviews.length > 0 
    ? (reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  if (loading) {
    return <div className="flex justify-center p-8">Loading reviews...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Reviews Manager</h2>
          <p className="text-gray-600">View and respond to customer reviews</p>
        </div>
      </div>

      {/* Review Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
            <p className="text-2xl font-bold text-yellow-600">{averageRating}</p>
            <p className="text-sm text-gray-600">Average Rating</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <MessageSquare className="h-8 w-8 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-blue-600">{reviews.length}</p>
            <p className="text-sm text-gray-600">Total Reviews</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Flag className="h-8 w-8 text-red-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-red-600">
              {reviews.filter(r => r.is_flagged).length}
            </p>
            <p className="text-sm text-gray-600">Flagged Reviews</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <Calendar className="h-8 w-8 text-green-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-green-600">
              {reviews.filter(r => {
                const reviewDate = new Date(r.created_at);
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                return reviewDate >= thirtyDaysAgo;
              }).length}
            </p>
            <p className="text-sm text-gray-600">This Month</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            
            <Select value={filterRating} onValueChange={setFilterRating}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by rating" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Ratings</SelectItem>
                <SelectItem value="5">5 Stars</SelectItem>
                <SelectItem value="4">4 Stars</SelectItem>
                <SelectItem value="3">3 Stars</SelectItem>
                <SelectItem value="2">2 Stars</SelectItem>
                <SelectItem value="1">1 Star</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="newest">Newest First</SelectItem>
                <SelectItem value="oldest">Oldest First</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Reviews Table */}
      <Card>
        <CardHeader>
          <CardTitle>Customer Reviews</CardTitle>
        </CardHeader>
        <CardContent>
          {reviews.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <MessageSquare className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p>No reviews found</p>
              <p className="text-sm">Your reviews will appear here when customers leave feedback</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Review</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center">
                          {review.profiles?.avatar_url ? (
                            <img 
                              src={review.profiles.avatar_url} 
                              alt="" 
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <span className="text-sm font-medium">
                              {review.profiles?.full_name?.charAt(0) || 'U'}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{review.profiles?.full_name || 'Anonymous'}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {getStarRating(review.rating)}
                        </div>
                        <span className={`font-medium ${getRatingColor(review.rating)}`}>
                          {review.rating}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-xs">
                      <div>
                        {review.title && (
                          <p className="font-medium mb-1">{review.title}</p>
                        )}
                        <p className="text-sm text-gray-600 line-clamp-2">{review.content}</p>
                        {review.photos && review.photos.length > 0 && (
                          <p className="text-xs text-blue-600 mt-1">
                            📷 {review.photos.length} photo(s)
                          </p>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-gray-600">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </TableCell>
                    <TableCell>
                      {review.is_flagged ? (
                        <Badge variant="destructive" className="flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          Flagged
                        </Badge>
                      ) : (
                        <Badge variant="default">Active</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Dialog open={replyDialogOpen && selectedReview?.id === review.id} onOpenChange={setReplyDialogOpen}>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedReview(review)}
                            >
                              <Reply className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Reply to Review</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="p-4 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                  <div className="flex">
                                    {getStarRating(review.rating)}
                                  </div>
                                  <span className="font-medium">{review.profiles?.full_name}</span>
                                </div>
                                {review.title && <p className="font-medium mb-1">{review.title}</p>}
                                <p className="text-sm text-gray-600">{review.content}</p>
                              </div>
                              
                              <div>
                                <label className="block text-sm font-medium mb-2">Your Reply</label>
                                <Textarea
                                  value={replyText}
                                  onChange={(e) => setReplyText(e.target.value)}
                                  placeholder="Thank you for your feedback..."
                                  rows={4}
                                />
                              </div>
                              
                              <div className="flex gap-2">
                                <Button onClick={handleReplyToReview} className="flex-1">
                                  Send Reply
                                </Button>
                                <Button variant="outline" onClick={() => setReplyDialogOpen(false)}>
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleFlagReview(review.id, !review.is_flagged)}
                          className={review.is_flagged ? "text-green-600" : "text-red-600"}
                        >
                          <Flag className="h-4 w-4" />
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
    </div>
  );
};

export default ReviewsManager;
