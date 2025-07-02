
import { geolocationService } from './geolocation';

const GOOGLE_API_KEY = 'AIzaSyA9RRwN4MJp5HBI1iCgmVrs-xSSiDbwwrs';

interface ParsedPlace {
  name: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  phone: string;
  website: string;
}

class GooglePlacesService {
  private isLoaded = false;
  private loadingPromise: Promise<void> | null = null;

  async loadGoogleMaps(): Promise<void> {
    if (this.isLoaded) return;
    if (this.loadingPromise) return this.loadingPromise;

    this.loadingPromise = new Promise((resolve, reject) => {
      if (window.google && window.google.maps) {
        this.isLoaded = true;
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_API_KEY}&libraries=places`;
      script.async = true;
      script.defer = true;
      
      script.onload = () => {
        this.isLoaded = true;
        resolve();
      };
      
      script.onerror = () => {
        reject(new Error('Failed to load Google Maps API'));
      };

      document.head.appendChild(script);
    });

    return this.loadingPromise;
  }

  async createAutocomplete(input: HTMLInputElement, onPlaceSelected?: (place: ParsedPlace) => void): Promise<google.maps.places.Autocomplete | null> {
    try {
      await this.loadGoogleMaps();
      
      const autocomplete = new window.google.maps.places.Autocomplete(input, {
        types: ['establishment'],
        fields: ['name', 'formatted_address', 'address_components', 'formatted_phone_number', 'website', 'geometry']
      });

      // Bias to user location if available
      const bias = geolocationService.getBias();
      if (bias) {
        autocomplete.setBounds(new window.google.maps.LatLngBounds(
          new window.google.maps.LatLng(bias.lat() - 0.01, bias.lng() - 0.01),
          new window.google.maps.LatLng(bias.lat() + 0.01, bias.lng() + 0.01)
        ));
      }

      if (onPlaceSelected) {
        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          if (place && place.address_components) {
            const parsed = this.parsePlace(place);
            onPlaceSelected(parsed);
          }
        });
      }

      return autocomplete;
    } catch (error) {
      console.error('Failed to create autocomplete:', error);
      return null;
    }
  }

  private parsePlace(place: google.maps.places.PlaceResult): ParsedPlace {
    const components = place.address_components || [];
    
    let streetNumber = '';
    let route = '';
    let city = '';
    let province = '';
    let postalCode = '';

    components.forEach(component => {
      const types = component.types;
      
      if (types.includes('street_number')) {
        streetNumber = component.long_name;
      } else if (types.includes('route')) {
        route = component.long_name;
      } else if (types.includes('locality') || types.includes('sublocality')) {
        city = component.long_name;
      } else if (types.includes('administrative_area_level_1')) {
        province = component.long_name;
      } else if (types.includes('postal_code')) {
        postalCode = component.long_name;
      }
    });

    const address = [streetNumber, route].filter(Boolean).join(' ');

    return {
      name: place.name || '',
      address: address || place.formatted_address || '',
      city,
      province,
      postalCode,
      phone: place.formatted_phone_number || '',
      website: place.website || ''
    };
  }
}

export const googlePlacesService = new GooglePlacesService();
