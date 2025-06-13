
import React, { useState } from 'react';
import { Search, MapPin, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const HeroSection = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('');

  return (
    <section className="relative bg-gradient-to-br from-green-50 to-yellow-50 py-20 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6">
          Discover Authentic
          <span className="text-gradient block">Halaal Cuisine</span>
        </h1>
        <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto">
          Find verified Halaal restaurants across South Africa. From local gems to franchise favorites, 
          discover your next meal with confidence.
        </p>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl p-6 shadow-xl max-w-3xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
              <Input
                placeholder="Restaurant or cuisine..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12 border-0 bg-gray-50 focus:bg-white"
              />
            </div>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-5 w-5" />
              <Input
                placeholder="Cape Town, Johannesburg..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="pl-10 h-12 border-0 bg-gray-50 focus:bg-white"
              />
            </div>
            <Button className="h-12 gradient-halaal text-white font-semibold">
              Search Restaurants
            </Button>
          </div>
        </div>

        {/* Quick Filters */}
        <div className="flex flex-wrap justify-center gap-3 mt-8">
          {['South African', 'Indian', 'Mediterranean', 'Fast Food', 'Fine Dining'].map((cuisine) => (
            <Button
              key={cuisine}
              variant="outline"
              className="rounded-full hover:bg-primary hover:text-white transition-colors"
            >
              {cuisine}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
