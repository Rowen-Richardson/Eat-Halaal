
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Star, Quote } from 'lucide-react';

interface FeaturedReviewer {
  id: string;
  full_name: string;
  avatar_url?: string;
  review_count: number;
  average_rating: number;
  latest_review: string;
}

const FeaturedReviewers = () => {
  const [reviewers, setReviewers] = useState<FeaturedReviewer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedReviewers();
  }, []);

  const fetchFeaturedReviewers = async () => {
    try {
      // This is a simplified query - you might want to create a more complex one
      // that actually calculates reviewer stats
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name, avatar_url')
        .limit(3);

      if (error) throw error;
      
      // Mock data for demonstration
      const mockReviewers = [
        {
          id: '1',
          full_name: 'Fatima Ahmed',
          review_count: 47,
          average_rating: 4.8,
          latest_review: 'Amazing biryani and excellent service! The halaal certification is clearly displayed.'
        },
        {
          id: '2', 
          full_name: 'Ahmed Khan',
          review_count: 32,
          average_rating: 4.6,
          latest_review: 'Great selection of halaal options. Staff are knowledgeable about ingredients.'
        },
        {
          id: '3',
          full_name: 'Mariam Hassan',
          review_count: 28,
          average_rating: 4.9,
          latest_review: 'Finally found authentic Cape Malay cuisine! Highly recommended.'
        }
      ];
      
      setReviewers(mockReviewers);
    } catch (error) {
      console.error('Error fetching featured reviewers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">Featured Reviewers</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-gray-200 rounded-lg h-48 animate-pulse"></div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Reviewers</h2>
          <p className="text-lg text-gray-600">Our community's most trusted voices</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {reviewers.map((reviewer) => (
            <Card key={reviewer.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="font-semibold text-green-700">
                      {reviewer.full_name.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{reviewer.full_name}</h3>
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-sm font-medium">{reviewer.average_rating}</span>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {reviewer.review_count} reviews
                      </Badge>
                    </div>
                  </div>
                </div>
                
                <div className="relative">
                  <Quote className="h-6 w-6 text-gray-400 mb-2" />
                  <p className="text-gray-700 italic line-clamp-3">
                    {reviewer.latest_review}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedReviewers;
