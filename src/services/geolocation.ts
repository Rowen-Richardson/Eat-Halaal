
interface GeolocationPosition {
  coords: {
    latitude: number;
    longitude: number;
  };
}

class GeolocationService {
  private userLocation: { lat: number; lng: number } | null = null;
  private locationPromise: Promise<{ lat: number; lng: number }> | null = null;

  async getCurrentLocation(): Promise<{ lat: number; lng: number }> {
    if (this.userLocation) {
      return this.userLocation;
    }

    if (this.locationPromise) {
      return this.locationPromise;
    }

    this.locationPromise = new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by this browser.'));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position: GeolocationPosition) => {
          const location = {
            lat: position.coords.latitude,
            lng: position.coords.longitude
          };
          this.userLocation = location;
          localStorage.setItem('userLocation', JSON.stringify(location));
          resolve(location);
        },
        (error) => {
          console.error('Error getting location:', error);
          reject(error);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });

    return this.locationPromise;
  }

  getBias(): google.maps.LatLng | null {
    try {
      const stored = localStorage.getItem('userLocation');
      if (stored && window.google?.maps) {
        const location = JSON.parse(stored);
        return new window.google.maps.LatLng(location.lat, location.lng);
      }
    } catch (error) {
      console.error('Error getting location bias:', error);
    }
    return null;
  }

  async getLocationForRadius(): Promise<{ lat: number; lng: number }> {
    try {
      const stored = localStorage.getItem('userLocation');
      if (stored) {
        return JSON.parse(stored);
      }
      return await this.getCurrentLocation();
    } catch (error) {
      console.error('Error getting location for radius:', error);
      throw error;
    }
  }

  clearLocation(): void {
    this.userLocation = null;
    this.locationPromise = null;
    localStorage.removeItem('userLocation');
  }
}

export const geolocationService = new GeolocationService();
