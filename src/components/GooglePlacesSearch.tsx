
import React, { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MapPin, Star, Clock, Phone, Globe } from 'lucide-react';
import { toast } from 'sonner';

interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  user_ratings_total?: number;
  formatted_phone_number?: string;
  website?: string;
  opening_hours?: {
    weekday_text: string[];
  };
  types: string[];
  photos?: Array<{
    photo_reference: string;
  }>;
}

interface GooglePlacesSearchProps {
  onPlaceSelect: (place: PlaceResult) => void;
  onManualEntry: () => void;
}

const GooglePlacesSearch: React.FC<GooglePlacesSearchProps> = ({ onPlaceSelect, onManualEntry }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PlaceResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Note: In a real implementation, you would need to:
  // 1. Add Google Places API key to your environment
  // 2. Load the Google Places JavaScript API
  // 3. Handle the actual API calls
  
  const searchPlaces = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    setLoading(true);
    try {
      // Mock implementation - replace with actual Google Places API call
      // This would typically use Google Places Text Search API
      const mockResults: PlaceResult[] = [
        {
          place_id: 'mock_1',
          name: query,
          formatted_address: '123 Main Street, City, Province, South Africa',
          geometry: {
            location: { lat: -26.2041, lng: 28.0473 }
          },
          rating: 4.2,
          user_ratings_total: 156,
          formatted_phone_number: '+27 11 123 4567',
          website: 'https://example.com',
          types: ['restaurant', 'food', 'establishment'],
          opening_hours: {
            weekday_text: [
              'Monday: 9:00 AM – 10:00 PM',
              'Tuesday: 9:00 AM – 10:00 PM',
              'Wednesday: 9:00 AM – 10:00 PM',
              'Thursday: 9:00 AM – 10:00 PM',
              'Friday: 9:00 AM – 11:00 PM',
              'Saturday: 9:00 AM – 11:00 PM',
              'Sunday: 10:00 AM – 9:00 PM'
            ]
          }
        }
      ];
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      setSearchResults(mockResults);
      setShowResults(true);
    } catch (error) {
      console.error('Error searching places:', error);
      toast.error('Failed to search places. Please try manual entry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      searchPlaces(searchQuery);
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold mb-2">Search for your restaurant</h3>
        <p className="text-gray-600 mb-4">
          Start typing your restaurant name to find it on Google and auto-populate details
        </p>
        <Input
          placeholder="Search for restaurant (e.g., 'Tashas Rosebank')"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="mb-2"
        />
        {loading && (
          <p className="text-sm text-gray-500">Searching...</p>
        )}
      </div>

      {showResults && searchResults.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-medium">Found restaurants:</h4>
          {searchResults.map((place) => (
            <Card key={place.place_id} className="cursor-pointer hover:bg-gray-50" onClick={() => onPlaceSelect(place)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h5 className="font-semibold">{place.name}</h5>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mt-1">
                      <MapPin className="h-4 w-4" />
                      <span>{place.formatted_address}</span>
                    </div>
                    
                    <div className="flex items-center gap-4 mt-2 text-sm">
                      {place.rating && (
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500" />
                          <span>{place.rating} ({place.user_ratings_total} reviews)</span>
                        </div>
                      )}
                      {place.formatted_phone_number && (
                        <div className="flex items-center gap-1">
                          <Phone className="h-4 w-4" />
                          <span>{place.formatted_phone_number}</span>
                        </div>
                      )}
                      {place.website && (
                        <div className="flex items-center gap-1">
                          <Globe className="h-4 w-4" />
                          <span>Website</span>
                        </div>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Select
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {showResults && searchResults.length === 0 && searchQuery.trim() && !loading && (
        <div className="text-center py-8">
          <p className="text-gray-600 mb-4">Restaurant not found on Google</p>
          <Button onClick={onManualEntry} variant="outline">
            Add Restaurant Manually
          </Button>
        </div>
      )}

      {!showResults && (
        <div className="text-center py-4">
          <Button onClick={onManualEntry} variant="outline">
            Skip Search - Add Manually
          </Button>
        </div>
      )}
    </div>
  );
};

export default GooglePlacesSearch;
