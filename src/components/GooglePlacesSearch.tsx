
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Phone, Globe, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface PlaceResult {
  name: string;
  address: string;
  city: string;
  province: string;
  postal_code: string;
  phone?: string;
  website?: string;
  rating?: number;
  opening_hours?: string[];
  place_id?: string;
  photo_url?: string;
}

interface GooglePlacesSearchProps {
  onPlaceSelect: (place: PlaceResult) => void;
  onManualEntry?: () => void;
}

const GooglePlacesSearch: React.FC<GooglePlacesSearchProps> = ({ 
  onPlaceSelect, 
  onManualEntry 
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const searchPlaces = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    
    try {
      console.log('Searching for:', query);
      
      const { data, error } = await supabase.functions.invoke('google-places-search', {
        body: { query }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }

      console.log('Search results:', data);
      
      const placeResults = data?.results || [];
      setResults(placeResults);
      setShowResults(true);
      
    } catch (error) {
      console.error('Error searching places:', error);
      // Fallback to mock data if API fails
      const mockResults: PlaceResult[] = [
        {
          name: "Search results unavailable",
          address: "Google Places API error - please try manual entry",
          city: "Cape Town",
          province: "Western Cape",
          postal_code: "8001"
        }
      ];
      setResults(mockResults);
      setShowResults(true);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSearch = () => {
    searchPlaces(searchTerm);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const handlePlaceSelect = (place: PlaceResult) => {
    onPlaceSelect(place);
    setShowResults(false);
    setSearchTerm(place.name);
  };

  const handleManualEntry = () => {
    console.log('Manual entry clicked');
    if (onManualEntry) {
      onManualEntry();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="Search for your restaurant on Google..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          className="flex-1"
        />
        <Button 
          onClick={handleSearch}
          disabled={isSearching}
          variant="outline"
        >
          {isSearching ? 'Searching...' : 'Search'}
        </Button>
      </div>

      <div className="text-center">
        <Button 
          variant="link" 
          onClick={handleManualEntry}
          className="text-sm text-gray-600 hover:text-green-600"
        >
          Can't find your restaurant? Add manually
        </Button>
      </div>

      {showResults && (
        <div className="space-y-2 max-h-96 overflow-y-auto">
          {results.length === 0 ? (
            <Card>
              <CardContent className="p-4 text-center text-gray-500">
                No restaurants found. Try a different search term or add manually.
              </CardContent>
            </Card>
          ) : (
            results.map((place, index) => (
              <Card key={index} className="cursor-pointer hover:bg-gray-50 transition-colors">
                <CardContent className="p-4" onClick={() => handlePlaceSelect(place)}>
                  <div className="flex items-start gap-4">
                    {/* Restaurant Image */}
                    {place.photo_url && (
                      <div className="flex-shrink-0">
                        <img
                          src={place.photo_url}
                          alt={place.name}
                          className="w-20 h-16 object-cover rounded border"
                        />
                      </div>
                    )}
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg">{place.name}</h3>
                          <div className="flex items-center gap-2 text-gray-600 mt-1">
                            <MapPin className="h-4 w-4" />
                            <span className="text-sm">{place.address}</span>
                          </div>
                          
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                            {place.phone && (
                              <div className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                <span>{place.phone}</span>
                              </div>
                            )}
                            {place.website && (
                              <div className="flex items-center gap-1">
                                <Globe className="h-3 w-3" />
                                <span>Website</span>
                              </div>
                            )}
                            {place.rating && (
                              <div className="flex items-center gap-1">
                                <span>⭐ {place.rating}</span>
                              </div>
                            )}
                          </div>

                          {place.opening_hours && place.opening_hours.length > 0 && (
                            <div className="flex items-center gap-1 mt-1 text-xs text-gray-500">
                              <Clock className="h-3 w-3" />
                              <span>{place.opening_hours[0]}</span>
                            </div>
                          )}
                        </div>
                        
                        <Button variant="outline" size="sm">
                          Select
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
};

export default GooglePlacesSearch;
