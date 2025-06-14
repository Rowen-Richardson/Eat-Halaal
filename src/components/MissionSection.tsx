
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Heart } from 'lucide-react';

const MissionSection = () => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Card className="border-0 shadow-lg">
          <CardContent className="p-8 md:p-12 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <Heart className="h-8 w-8 text-green-600" />
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Why Eat Halaal?</h2>
            
            <p className="text-lg text-gray-700 leading-relaxed mb-8">
              Eat Halaal was built out of the struggle to find authentic, verified Halaal food for my partner in South Africa. 
              This platform brings transparency, convenience, and visibility to the Halaal food space. We believe every Muslim 
              should have confidence in their dining choices and easy access to quality Halaal cuisine.
            </p>
            
            <div className="flex items-center justify-center gap-4">
              <div className="w-12 h-12 bg-gray-200 rounded-full"></div>
              <div className="text-left">
                <p className="font-medium text-gray-900">Built with love</p>
                <p className="text-sm text-gray-600">Founder & Team</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default MissionSection;
