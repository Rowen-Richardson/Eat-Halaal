
import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Phone, Globe, Clock } from 'lucide-react';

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

  // Mock search function - replace with actual Google Places API integration
  const searchPlaces = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    // Mock results - replace with actual Google Places API call
    const mockResults: PlaceResult[] = [
      {
        name: "Mama's Kitchen",
        address: "123 Long Street",
        city: "Cape Town",
        province: "Western Cape",
        postal_code: "8001",
        phone: "+27 21 123 4567",
        website: "https://mamaskitchen.co.za",
        rating: 4.5,
        opening_hours: ["Mon-Fri: 8:00-22:00", "Sat-Sun: 9:00-23:00"]
      },
      {
        name: "Spice Route Restaurant",
        address: "456 Kloof Street",
        city: "Cape Town",
        province: "Western Cape", 
        postal_code: "8001",
        phone: "+27 21 456 7890",
        rating: 4.2
      },
      {
        name: "The Halaal Corner",
        address: "789 Main Road",
        city: "Cape Town",
        province: "Western Cape",
        postal_code: "7925",
        website: "https://halaalcorner.co.za",
        rating: 4.8
      }
    ].filter(place => 
      place.name.toLowerCase().includes(query.toLowerCase()) ||
      place.address.toLowerCase().includes(query.toLowerCase())
    );

    setResults(mockResults);
    setShowResults(true);
    setIsSearching(false);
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

      {onManualEntry && (
        <div className="text-center">
          <Button 
            variant="link" 
            onClick={onManualEntry}
            className="text-sm text-gray-600"
          >
            Can't find your restaurant? Add manually
          </Button>
        </div>
      )}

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
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{place.name}</h3>
                      <div className="flex items-center gap-2 text-gray-600 mt-1">
                        <MapPin className="h-4 w-4" />
                        <span className="text-sm">{place.address}, {place.city}</span>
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

                      {place.opening_hours && (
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
