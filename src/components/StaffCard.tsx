
import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Star, DollarSign, User } from 'lucide-react';
import { toast } from 'sonner';

interface StaffMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  photo_url: string;
  tip_enabled: boolean;
}

interface StaffCardProps {
  staff: StaffMember;
  onReviewSubmitted?: () => void;
}

const StaffCard = ({ staff, onReviewSubmitted }: StaffCardProps) => {
  const { user } = useAuth();
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [showTipForm, setShowTipForm] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [tipAmount, setTipAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const submitReview = async () => {
    if (!user) {
      toast.error('Please sign in to leave a review');
      return;
    }

    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('staff_reviews')
        .insert({
          staff_id: staff.id,
          user_id: user.id,
          rating,
          comment: comment.trim() || null
        });

      if (error) throw error;

      toast.success('Review submitted successfully!');
      setShowReviewForm(false);
      setRating(0);
      setComment('');
      if (onReviewSubmitted) onReviewSubmitted();
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const submitTip = async () => {
    if (!user) {
      toast.error('Please sign in to leave a tip');
      return;
    }

    const amount = parseFloat(tipAmount);
    if (!amount || amount <= 0) {
      toast.error('Please enter a valid tip amount');
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('tips')
        .insert({
          staff_id: staff.id,
          user_id: user.id,
          amount,
          status: 'pending'
        });

      if (error) throw error;

      toast.success('Tip submitted successfully! Payment processing will be handled separately.');
      setShowTipForm(false);
      setTipAmount('');
    } catch (error) {
      console.error('Error submitting tip:', error);
      toast.error('Failed to submit tip');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <CardHeader className="text-center">
        <div className="w-20 h-20 mx-auto mb-4">
          {staff.photo_url ? (
            <img 
              src={staff.photo_url} 
              alt={staff.name}
              className="w-full h-full rounded-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gray-200 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-gray-400" />
            </div>
          )}
        </div>
        <CardTitle className="text-lg">{staff.name}</CardTitle>
        <p className="text-sm text-gray-600">{staff.role}</p>
        {staff.bio && (
          <p className="text-sm text-gray-500 mt-2">{staff.bio}</p>
        )}
      </CardHeader>
      <CardContent className="space-y-3">
        {!showReviewForm && !showTipForm && (
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              size="sm" 
              className="flex-1"
              onClick={() => setShowReviewForm(true)}
            >
              <Star className="h-4 w-4 mr-1" />
              Review
            </Button>
            {staff.tip_enabled && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1"
                onClick={() => setShowTipForm(true)}
              >
                <DollarSign className="h-4 w-4 mr-1" />
                Tip
              </Button>
            )}
          </div>
        )}

        {showReviewForm && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating
              </label>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setRating(star)}
                    className={`p-1 ${
                      star <= rating ? 'text-yellow-400' : 'text-gray-300'
                    }`}
                  >
                    <Star className="h-5 w-5 fill-current" />
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Comment (Optional)
              </label>
              <Textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this staff member..."
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button 
                size="sm" 
                onClick={submitReview}
                disabled={submitting || rating === 0}
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setShowReviewForm(false);
                  setRating(0);
                  setComment('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {showTipForm && (
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tip Amount (R)
              </label>
              <Input
                type="number"
                step="0.01"
                value={tipAmount}
                onChange={(e) => setTipAmount(e.target.value)}
                placeholder="Enter tip amount"
              />
            </div>

            <div className="flex gap-2">
              <Button 
                size="sm" 
                onClick={submitTip}
                disabled={submitting || !tipAmount}
              >
                {submitting ? 'Processing...' : 'Send Tip'}
              </Button>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={() => {
                  setShowTipForm(false);
                  setTipAmount('');
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default StaffCard;
