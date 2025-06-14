
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import SubscriptionTierCard from '@/components/SubscriptionTierCard';

const PricingPreview = () => {
  const tiers = [
    {
      title: 'Basic',
      price: 'Free',
      description: 'Perfect for getting started',
      features: [
        'Basic restaurant listing',
        'Customer reviews',
        'Basic analytics',
        'Email support'
      ]
    },
    {
      title: "Sizzlin'",
      price: 'R250',
      description: 'Most popular for growing restaurants',
      features: [
        'Everything in Basic',
        'Photo gallery management',
        'Menu management',
        'Social media integration',
        'Priority support'
      ],
      isPopular: true
    },
    {
      title: 'Super Hot',
      price: 'R500',
      description: 'Advanced features for established restaurants',
      features: [
        'Everything in Sizzlin\'',
        'Advanced analytics',
        'Custom promotions',
        'Staff management',
        'API access'
      ]
    }
  ];

  return (
    <section className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Start Free or Go Pro</h2>
          <p className="text-lg text-gray-600">Choose the plan that works for your restaurant</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {tiers.map((tier) => (
            <SubscriptionTierCard
              key={tier.title}
              title={tier.title}
              price={tier.price}
              description={tier.description}
              features={tier.features}
              isPopular={tier.isPopular}
              onSelect={() => {}}
              disabled={true}
            />
          ))}
        </div>
        
        <div className="text-center">
          <Link to="/restaurant-dashboard">
            <Button variant="outline" size="lg" className="px-8 py-3">
              View Full Pricing →
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PricingPreview;
