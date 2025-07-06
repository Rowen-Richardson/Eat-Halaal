
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Utensils, Coffee, ShoppingBag, Star, Clock, MapPin } from 'lucide-react';

const QuickFilters = () => {
  const navigate = useNavigate();

  const filters = [
    { label: 'Fast Food', icon: Utensils, filter: 'fast_food' },
    { label: 'Sit-In', icon: Coffee, filter: 'casual_dining' },
    { label: 'Takeaway', icon: ShoppingBag, filter: 'takeaway' },
    { label: 'Top Rated', icon: Star, filter: 'top_rated' },
    { label: 'Newest', icon: Clock, filter: 'newest' },
    { label: 'Near Me', icon: MapPin, filter: 'near_me' },
  ];

  const handleFilterClick = (filter: string) => {
    if (filter === 'top_rated') {
      navigate('/restaurants?sort=rating');
    } else if (filter === 'newest') {
      navigate('/restaurants?sort=newest');
    } else if (filter === 'near_me') {
      navigate('/restaurants?location=nearby');
    } else {
      navigate(`/restaurants?type=${filter}`);
    }
  };

  return (
    <section className="py-8 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap justify-center gap-4">
          {filters.map((filter) => (
            <Button
              key={filter.label}
              variant="outline"
              onClick={() => handleFilterClick(filter.filter)}
              className="flex items-center gap-2 px-6 py-3 rounded-full border-2 border-green-300 text-green-700 hover:bg-green-50 hover:text-green-800 hover:border-green-400 transition-all"
            >
              <filter.icon className="h-4 w-4" />
              {filter.label}
            </Button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default QuickFilters;
