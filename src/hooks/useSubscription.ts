
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface SubscriptionStatus {
  tier: 'basic' | 'sizzlin' | 'super_hot';
  isActive: boolean;
  endDate: string | null;
  features: {
    maxPhotos: number;
    hasMenuUpload: boolean;
    hasAdvancedAnalytics: boolean;
    hasCustomerMessaging: boolean;
    hasApiAccess: boolean;
    hasWhiteLabel: boolean;
    hasRegionalPromotions: boolean;
  };
}

export const useSubscription = () => {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      fetchSubscription();
    } else {
      // Set default subscription for non-authenticated users
      setSubscription({
        tier: 'basic',
        isActive: false,
        endDate: null,
        features: getFeaturesByTier('basic')
      });
      setLoading(false);
    }
  }, [user]);

  const fetchSubscription = async () => {
    if (!user?.id) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('subscribers')
        .select('subscription_tier, subscribed, subscription_end')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') {
        console.error('Subscription fetch error:', error);
        throw error;
      }

      const tier = data?.subscription_tier || 'basic';
      const isActive = data?.subscribed || false;
      const endDate = data?.subscription_end || null;

      // Define features based on tier
      const features = getFeaturesByTier(tier);

      setSubscription({
        tier: tier as 'basic' | 'sizzlin' | 'super_hot',
        isActive,
        endDate,
        features
      });
    } catch (error) {
      console.error('Error fetching subscription:', error);
      // Default to basic if error
      setSubscription({
        tier: 'basic',
        isActive: false,
        endDate: null,
        features: getFeaturesByTier('basic')
      });
    } finally {
      setLoading(false);
    }
  };

  const getFeaturesByTier = (tier: string) => {
    switch (tier) {
      case 'sizzlin':
        return {
          maxPhotos: -1, // unlimited
          hasMenuUpload: true,
          hasAdvancedAnalytics: true,
          hasCustomerMessaging: true,
          hasApiAccess: false,
          hasWhiteLabel: false,
          hasRegionalPromotions: false
        };
      case 'super_hot':
        return {
          maxPhotos: -1, // unlimited
          hasMenuUpload: true,
          hasAdvancedAnalytics: true,
          hasCustomerMessaging: true,
          hasApiAccess: true,
          hasWhiteLabel: true,
          hasRegionalPromotions: true
        };
      default: // basic
        return {
          maxPhotos: 5,
          hasMenuUpload: false,
          hasAdvancedAnalytics: false,
          hasCustomerMessaging: false,
          hasApiAccess: false,
          hasWhiteLabel: false,
          hasRegionalPromotions: false
        };
    }
  };

  const hasFeature = (feature: keyof SubscriptionStatus['features']) => {
    return subscription?.features[feature] || false;
  };

  const canUploadPhotos = (currentCount: number) => {
    if (!subscription) return false;
    return subscription.features.maxPhotos === -1 || currentCount < subscription.features.maxPhotos;
  };

  return {
    subscription,
    loading,
    hasFeature,
    canUploadPhotos,
    refresh: fetchSubscription
  };
};
