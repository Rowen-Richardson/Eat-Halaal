
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Star, Shield, Shuffle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import RouletteGame from './RouletteGame';

const HeroSection = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showRoulette, setShowRoulette] = useState(false);
  const [stats, setStats] = useState({
    totalRestaurants: 0,
    halalCertified: 0,
    totalReviews: 0
  });
  const navigate = useNavigate();

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Get total restaurants
      const { count: totalRestaurants } = await supabase
        .from('restaurants')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true);

      // Get halal certified restaurants
      const { count: halalCertified } = await supabase
        .from('restaurants')
        .select('*', { count: 'exact', head: true })
        .eq('is_active', true)
        .eq('is_halaal_certified', true);

      // Get total reviews
      const { count: totalReviews } = await supabase
        .from('reviews')
        .select('*', { count: 'exact', head: true });

      setStats({
        totalRestaurants: totalRestaurants || 0,
        halalCertified: halalCertified || 0,
        totalReviews: totalReviews || 0
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchTerm.trim())}`);
    } else {
      navigate('/restaurants');
    }
  };

  return (
    <section className="relative min-h-[80vh] flex items-center justify-center bg-gradient-to-br from-green-50 via-white to-amber-50">
      <div className="absolute inset-0 bg-gradient-to-br from-green-600/5 to-amber-600/5"></div>
      
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="flex justify-center mb-6">
          <div className="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full text-sm font-medium">
            <Shield className="h-4 w-4" />
            Verified Halaal Restaurants
          </div>
        </div>

        <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
          Discover Authentic
          <span className="text-gradient block">Halaal Restaurants</span>
        </h1>
        
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto leading-relaxed">
          From local gems to franchise favorites, find verified Halaal dining experiences across South Africa with confidence and community reviews.
        </p>
        
        {!showRoulette ? (
          <>
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto mb-8">
              <div className="relative flex items-center bg-white rounded-full shadow-lg border border-gray-200 overflow-hidden">
                <div className="flex items-center px-6 py-4 flex-1">
                  <Search className="h-5 w-5 text-gray-400 mr-3" />
                  <input
                    type="text"
                    placeholder="Search restaurants, cuisine, or location..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 outline-none text-gray-700 placeholder-gray-400"
                  />
                </div>
                <Button 
                  type="submit"
                  className="gradient-halaal text-white m-2 px-8 py-3 rounded-full hover:shadow-lg transition-all"
                >
                  Search
                </Button>
              </div>
            </form>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 hover:bg-green-50 transition-colors"
                onClick={() => navigate('/restaurants')}
              >
                <MapPin className="mr-2 h-5 w-5" />
                Browse All Restaurants
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 hover:bg-orange-50 transition-colors"
                onClick={() => setShowRoulette(true)}
              >
                <Shuffle className="mr-2 h-5 w-5" />
                Messy Foodie Roulette
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="border-2 hover:bg-amber-50 transition-colors"
                onClick={() => navigate('/add-restaurant')}
              >
                Add Your Restaurant
              </Button>
            </div>
          </>
        ) : (
          <div className="mb-8">
            <RouletteGame />
            <Button 
              variant="outline" 
              onClick={() => setShowRoulette(false)}
              className="mt-4"
            >
              Back to Search
            </Button>
          </div>
        )}

        {/* Stats */}
        <div className="flex flex-col sm:flex-row gap-8 justify-center items-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.totalRestaurants.toLocaleString()}+</div>
            <div className="text-sm text-gray-600">Restaurants</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.halalCertified.toLocaleString()}+</div>
            <div className="text-sm text-gray-600">Halaal Certified</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{stats.totalReviews.toLocaleString()}+</div>
            <div className="text-sm text-gray-600">Reviews</div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
