
import React from 'react';
import RestaurantCard from './RestaurantCard';

const FeaturedSection = () => {
  // Mock data for featured restaurants
  const featuredRestaurants = [
    {
      id: '1',
      name: 'Bismillah Braai & Grill',
      cuisine: 'South African BBQ',
      image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&h=300&fit=crop',
      rating: 4.8,
      reviewCount: 127,
      location: 'Cape Town',
      isVerified: true,
      openNow: true,
      distance: '2.3 km'
    },
    {
      id: '2',
      name: 'Karachi Durban Delights',
      cuisine: 'Pakistani & Indian',
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=500&h=300&fit=crop',
      rating: 4.6,
      reviewCount: 89,
      location: 'Johannesburg',
      isVerified: true,
      openNow: false,
      distance: '1.8 km'
    },
    {
      id: '3',
      name: 'Mediterranean Oasis',
      cuisine: 'Mediterranean',
      image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&h=300&fit=crop',
      rating: 4.7,
      reviewCount: 156,
      location: 'Durban',
      isVerified: true,
      openNow: true,
      distance: '3.1 km'
    },
    {
      id: '4',
      name: 'Al-Firdous Family Restaurant',
      cuisine: 'Middle Eastern',
      image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&h=300&fit=crop',
      rating: 4.9,
      reviewCount: 203,
      location: 'Cape Town',
      isVerified: true,
      openNow: true,
      distance: '4.2 km'
    }
  ];

  return (
    <section className="py-16 px-4 bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">
            Featured Halaal Restaurants
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Discover top-rated, verified Halaal restaurants loved by our community
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredRestaurants.map((restaurant) => (
            <RestaurantCard key={restaurant.id} restaurant={restaurant} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default FeaturedSection;
