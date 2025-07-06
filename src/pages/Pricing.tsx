
import React from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SubscriptionTierCard from '@/components/SubscriptionTierCard';
import { Button } from '@/components/ui/button';
import { Check, X } from 'lucide-react';

const Pricing = () => {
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

  const comparisonFeatures = [
    {
      feature: 'Restaurant Listing',
      basic: true,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Customer Reviews',
      basic: true,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Basic Analytics',
      basic: true,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Email Support',
      basic: true,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Photo Gallery Management',
      basic: false,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Menu Management',
      basic: false,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Social Media Integration',
      basic: false,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Priority Support',
      basic: false,
      sizzlin: true,
      superHot: true
    },
    {
      feature: 'Advanced Analytics',
      basic: false,
      sizzlin: false,
      superHot: true
    },
    {
      feature: 'Custom Promotions',
      basic: false,
      sizzlin: false,
      superHot: true
    },
    {
      feature: 'Staff Management',
      basic: false,
      sizzlin: false,
      superHot: true
    },
    {
      feature: 'API Access',
      basic: false,
      sizzlin: false,
      superHot: true
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-amber-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Choose Your <span className="text-gradient">Perfect Plan</span>
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Start free and upgrade as your restaurant grows. All plans include our core features 
            to help you connect with customers and manage your halaal restaurant effectively.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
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

        {/* Feature Comparison Table */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-16">
          <div className="px-6 py-4 bg-gray-50 border-b">
            <h2 className="text-2xl font-bold text-gray-900">Feature Comparison</h2>
            <p className="text-gray-600 mt-2">Compare what's included in each plan</p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-medium text-gray-900">Features</th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Basic</th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Sizzlin'</th>
                  <th className="px-6 py-4 text-center text-sm font-medium text-gray-900">Super Hot</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {comparisonFeatures.map((item, index) => (
                  <tr key={index} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-sm text-gray-900">{item.feature}</td>
                    <td className="px-6 py-4 text-center">
                      {item.basic ? (
                        <Check className="h-5 w-5 text-green-500 mx-auto" />
                      ) : (
                        <X className="h-5 w-5 text-gray-300 mx-auto" />
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.sizzlin ? (
                        <Check className="h-5 w-5 text-green-500 mx-auto" />
                      ) : (
                        <X className="h-5 w-5 text-gray-300 mx-auto" />
                      )}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {item.superHot ? (
                        <Check className="h-5 w-5 text-green-500 mx-auto" />
                      ) : (
                        <X className="h-5 w-5 text-gray-300 mx-auto" />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Frequently Asked Questions</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Can I change plans anytime?</h3>
              <p className="text-gray-600 text-sm">Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Is there a setup fee?</h3>
              <p className="text-gray-600 text-sm">No, there are no setup fees. You only pay the monthly subscription for your chosen plan.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">What payment methods do you accept?</h3>
              <p className="text-gray-600 text-sm">We accept all major credit cards and EFT payments for South African businesses.</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Do you offer discounts for annual payments?</h3>
              <p className="text-gray-600 text-sm">Yes, save 2 months when you pay annually. Contact our support team for details.</p>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center bg-gradient-to-r from-green-600 to-amber-600 rounded-lg p-12 text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of halaal restaurants already using our platform to connect with customers.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" variant="secondary" className="bg-white text-green-600 hover:bg-gray-100">
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-green-600">
              Contact Sales
            </Button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default Pricing;
