
import React, { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Crown, Star, Zap } from 'lucide-react';
import { toast } from 'sonner';
import SubscriptionTierCard from './SubscriptionTierCard';

interface SubscriptionData {
  id: string;
  subscription_tier: string;
  subscription_end: string | null;
  subscribed: boolean;
}

const SubscriptionManager = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchSubscription();
    }
  }, [user]);

  const fetchSubscription = async () => {
    try {
      const { data, error } = await supabase
        .from('subscribers')
        .select('*')
        .eq('user_id', user?.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setSubscription(data);
      } else {
        // Create basic subscription record if none exists
        const { data: newSub, error: insertError } = await supabase
          .from('subscribers')
          .insert({
            user_id: user?.id,
            email: user?.email || '',
            subscription_tier: 'basic',
            subscribed: false
          })
          .select()
          .single();

        if (insertError) throw insertError;
        setSubscription(newSub);
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
      toast.error('Failed to load subscription data');
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = (tier: string) => {
    toast.info('Payment integration will be available soon!');
    console.log(`Upgrading to ${tier} tier`);
  };

  const tiers = [
    {
      id: 'basic',
      title: 'Basic',
      price: 'Free',
      description: 'Perfect for getting started',
      features: [
        'Basic restaurant profile',
        'Up to 5 photos',
        'Community reviews',
        'Basic listing in directory'
      ]
    },
    {
      id: 'sizzlin',
      title: "Sizzlin'",
      price: 'R250',
      description: 'Great for growing restaurants',
      features: [
        'Everything in Basic',
        'Unlimited menu uploads',
        'Advanced analytics dashboard',
        'Customer messaging',
        'Priority customer support',
        'Enhanced restaurant profile'
      ],
      isPopular: true
    },
    {
      id: 'super_hot',
      title: 'Super Hot',
      price: 'R500',
      description: 'For established restaurant chains',
      features: [
        'Everything in Sizzlin\'',
        'API access for integrations',
        'White-label branding options',
        'Regional promotion campaigns',
        'Dedicated account manager',
        'Custom analytics reports'
      ]
    }
  ];

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
            <div className="h-8 bg-gray-200 rounded w-1/2"></div>
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const currentTier = subscription?.subscription_tier || 'basic';
  const isSubscribed = subscription?.subscribed || false;
  const subscriptionEnd = subscription?.subscription_end;

  return (
    <div className="space-y-6">
      {/* Current Subscription Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Current Subscription
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant={currentTier === 'basic' ? 'secondary' : 'default'}>
                  {currentTier === 'basic' ? 'Basic' : currentTier === 'sizzlin' ? "Sizzlin'" : 'Super Hot'}
                </Badge>
                {currentTier !== 'basic' && (
                  <Badge variant={isSubscribed ? 'default' : 'destructive'}>
                    {isSubscribed ? 'Active' : 'Inactive'}
                  </Badge>
                )}
              </div>
              {subscriptionEnd && (
                <p className="text-sm text-gray-600 flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  {isSubscribed ? 'Renews' : 'Expired'} on {new Date(subscriptionEnd).toLocaleDateString()}
                </p>
              )}
            </div>
            {currentTier !== 'basic' && (
              <Button variant="outline" onClick={() => toast.info('Customer portal coming soon!')}>
                Manage Subscription
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Subscription Tiers */}
      <div>
        <h3 className="text-xl font-semibold mb-4">Choose Your Plan</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {tiers.map((tier) => (
            <SubscriptionTierCard
              key={tier.id}
              title={tier.title}
              price={tier.price}
              description={tier.description}
              features={tier.features}
              isCurrentTier={currentTier === tier.id}
              isPopular={tier.isPopular}
              onSelect={() => handleUpgrade(tier.id)}
              disabled={tier.id !== 'basic' && tier.price !== 'Free'}
            />
          ))}
        </div>
      </div>

      {/* Feature Comparison */}
      <Card>
        <CardHeader>
          <CardTitle>Why Upgrade?</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div className="p-4">
              <Star className="h-8 w-8 text-yellow-500 mx-auto mb-2" />
              <h4 className="font-semibold">Advanced Analytics</h4>
              <p className="text-sm text-gray-600">Track customer engagement and optimize your restaurant's performance</p>
            </div>
            <div className="p-4">
              <Zap className="h-8 w-8 text-blue-500 mx-auto mb-2" />
              <h4 className="font-semibold">Priority Support</h4>
              <p className="text-sm text-gray-600">Get faster response times and dedicated customer success</p>
            </div>
            <div className="p-4">
              <Crown className="h-8 w-8 text-purple-500 mx-auto mb-2" />
              <h4 className="font-semibold">Premium Features</h4>
              <p className="text-sm text-gray-600">Access exclusive tools to grow your restaurant business</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default SubscriptionManager;
