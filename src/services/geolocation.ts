
interface UserLocation {
  latitude: number;
  longitude: number;
}

class GeolocationService {
  private userLocation: UserLocation | null = null;
  private locationRequested = false;

  async requestLocation(): Promise<UserLocation | null> {
    if (this.userLocation) {
      return this.userLocation;
    }

    if (this.locationRequested) {
      return null;
    }

    this.locationRequested = true;

    if (!navigator.geolocation) {
      console.warn('Geolocation is not supported by this browser');
      return null;
    }

    return new Promise((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.userLocation = {
            latitude: position.coords.latitude,
            longitude: position.coords.longitude
          };
          localStorage.setItem('userLocation', JSON.stringify(this.userLocation));
          resolve(this.userLocation);
        },
        (error) => {
          console.warn('Geolocation permission denied or failed:', error);
          resolve(null);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000 // 5 minutes
        }
      );
    });
  }

  getUserLocation(): UserLocation | null {
    if (this.userLocation) {
      return this.userLocation;
    }

    // Try to load from localStorage
    const stored = localStorage.getItem('userLocation');
    if (stored) {
      try {
        this.userLocation = JSON.parse(stored);
        return this.userLocation;
      } catch (e) {
        localStorage.removeItem('userLocation');
      }
    }

    return null;
  }

  getBias(): google.maps.LatLng | null {
    const location = this.getUserLocation();
    return location ? new window.google.maps.LatLng(location.latitude, location.longitude) : null;
  }
}

export const geolocationService = new GeolocationService();

// Request location on app load
if (typeof window !== 'undefined') {
  geolocationService.requestLocation().catch(console.error);
}
