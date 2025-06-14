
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
  place_id?: string;
}

interface GooglePlacesSearchProps {
  onPlaceSelect: (place: PlaceResult) => void;
  onManualEntry?: () => void;
}

const GOOGLE_PLACES_API_KEY = 'AIzaSyCYNNq9CKNQeg5MlWAsmebqFiEfT1RjYmc';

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
      // First, search for places using Text Search API
      const searchResponse = await fetch(
        `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query + ' restaurant South Africa')}&key=${GOOGLE_PLACES_API_KEY}`,
        {
          method: 'GET',
        }
      );

      if (!searchResponse.ok) {
        throw new Error('Failed to search places');
      }

      const searchData = await searchResponse.json();
      
      if (searchData.status !== 'OK' && searchData.status !== 'ZERO_RESULTS') {
        throw new Error(`Places API error: ${searchData.status}`);
      }

      const places = searchData.results || [];
      const placeResults: PlaceResult[] = [];

      // Get detailed information for each place
      for (const place of places.slice(0, 5)) { // Limit to 5 results
        try {
          const detailsResponse = await fetch(
            `https://maps.googleapis.com/maps/api/place/details/json?place_id=${place.place_id}&fields=name,formatted_address,formatted_phone_number,website,rating,opening_hours,address_components&key=${GOOGLE_PLACES_API_KEY}`
          );

          if (detailsResponse.ok) {
            const detailsData = await detailsResponse.json();
            const details = detailsData.result;

            if (details) {
              // Parse address components
              const addressComponents = details.address_components || [];
              let city = '';
              let province = '';
              let postal_code = '';

              addressComponents.forEach((component: any) => {
                if (component.types.includes('locality')) {
                  city = component.long_name;
                } else if (component.types.includes('administrative_area_level_1')) {
                  province = component.long_name;
                } else if (component.types.includes('postal_code')) {
                  postal_code = component.long_name;
                }
              });

              // If no city found, try sublocality
              if (!city) {
                addressComponents.forEach((component: any) => {
                  if (component.types.includes('sublocality')) {
                    city = component.long_name;
                  }
                });
              }

              const placeResult: PlaceResult = {
                name: details.name || place.name,
                address: details.formatted_address || place.formatted_address || '',
                city: city || 'Unknown',
                province: province || 'Unknown',
                postal_code: postal_code || '',
                phone: details.formatted_phone_number,
                website: details.website,
                rating: details.rating,
                opening_hours: details.opening_hours?.weekday_text,
                place_id: place.place_id
              };

              placeResults.push(placeResult);
            }
          }
        } catch (error) {
          console.error('Error fetching place details:', error);
          // Add basic info even if details fail
          placeResults.push({
            name: place.name,
            address: place.formatted_address || '',
            city: 'Unknown',
            province: 'Unknown',
            postal_code: '',
            rating: place.rating,
            place_id: place.place_id
          });
        }
      }

      setResults(placeResults);
      setShowResults(true);
    } catch (error) {
      console.error('Error searching places:', error);
      // Fallback to mock data if API fails
      const mockResults: PlaceResult[] = [
        {
          name: "Search results unavailable",
          address: "Please try manual entry",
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
