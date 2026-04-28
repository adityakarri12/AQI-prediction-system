import { useState, useEffect, useCallback } from 'react';
import { getApiUrl } from './apiBase';

export interface LocationData {
  city: string;
  region: string;
  country: string;
}

export interface Coordinates {
  lat: number;
  lon: number;
  accuracy: number;
}

export const useGeolocation = () => {
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [locationData, setLocationData] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLocationFromIp = useCallback(async () => {
    try {
      const response = await fetch(getApiUrl('/location-from-ip'));
      const data = await response.json();
      if (data.lat && data.lon) {
        setCoordinates({ lat: data.lat, lon: data.lon, accuracy: 1000 });
        setLocationData({ city: data.city, region: data.region, country: data.country });
        console.log(`🌐 Fallback IP Location captured: Lat ${data.lat}, Lon ${data.lon} (${data.city || 'Unknown City'})`);
      } else {
        setError('Could not determine location from IP.');
      }
    } catch (err) {
      setError('Failed to fetch location from IP.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser, falling back to IP-based location.');
      fetchLocationFromIp();
      return;
    }

    const successCallback = async (position: GeolocationPosition) => {
      const { latitude, longitude, accuracy } = position.coords;
      setCoordinates({ lat: latitude, lon: longitude, accuracy });
      console.log(`📍 Precise GPS Location captured: Lat ${latitude}, Lon ${longitude} (Accuracy: ±${accuracy}m)`);

      try {
        const response = await fetch(getApiUrl(`/reverse-geocode?lat=${latitude}&lon=${longitude}`));
        
        if (!response.ok) {
            throw new Error('Failed to fetch location name');
        }

        const data = await response.json();

        if (data.address) {
          const city = data.address.city || data.address.town || data.address.village || data.address.hamlet || data.address.suburb || 'Unknown';
          const region = data.address.state || data.address.county || '';
          const country = data.address.country || '';
          
          setLocationData({ city, region, country });
        } else {
          setLocationData({ city: 'Unknown Location', region: '', country: '' });
        }
      } catch (err) {
        console.error('Error fetching location name:', err);
        setLocationData({ city: 'Unknown', region: '', country: '' });
      } finally {
        setLoading(false);
      }
    };

    const errorCallback = (error: GeolocationPositionError) => {
      console.error("Geolocation error:", error);
      setError(`Geolocation error: ${error.message}. Falling back to IP-based location.`);
      fetchLocationFromIp();
    };

    navigator.geolocation.getCurrentPosition(successCallback, errorCallback, {
        enableHighAccuracy: true,
        timeout: 30000, // Increased to 30 seconds to prevent premature fallback to IP location
        maximumAge: 0
    });
  }, [fetchLocationFromIp]);

  return { coordinates, locationData, loading, error, setCoordinates, setLocationData };
};

export const useTheme = () => {
  const [theme, setTheme] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || 
        (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    }
    return 'light';
  });

  useEffect(() => {
    const root = window.document.documentElement;
    const body = window.document.body;
    
    if (theme === 'dark') {
      root.classList.add('dark');
      body.classList.add('dark-mode');
    } else {
      root.classList.remove('dark');
      body.classList.remove('dark-mode');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return { theme, toggleTheme };
};