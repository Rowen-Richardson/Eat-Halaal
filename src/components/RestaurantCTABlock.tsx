
import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Store, Plus } from 'lucide-react';

const RestaurantCTABlock = () => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-8">
          {/* Own a Restaurant */}
          <Card className="border-2 border-blue-200 hover:border-blue-300 transition-colors">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Store className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Own a Restaurant?</h3>
              <p className="text-gray-600 mb-6">
                Take control of your listing, manage reviews, and unlock premium features to grow your business.
              </p>
              <Link to="/claim-restaurant-search">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3">
                  Claim It
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Add a Restaurant */}
          <Card className="border-2 border-green-200 hover:border-green-300 transition-colors">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Plus className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">Don't see your favourite place?</h3>
              <p className="text-gray-600 mb-6">
                Help grow our community by adding restaurants you love. It takes just a few minutes.
              </p>
              <Link to="/add-restaurant">
                <Button className="bg-green-600 hover:bg-green-700 text-white px-8 py-3">
                  Add It Yourself
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default RestaurantCTABlock;
