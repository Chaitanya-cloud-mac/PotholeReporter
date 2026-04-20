import { useState, useEffect, useCallback } from "react";

export interface Location {
  lat: number;
  lng: number;
  accuracy?: number;
}

export interface LocationTrackingOptions {
  enableHighAccuracy?: boolean;
  timeout?: number;
  maximumAge?: number;
  onLocationChange?: (location: Location) => void;
  onError?: (error: string) => void;
}

/**
 * Custom hook for continuous location tracking using the Geolocation API.
 * Handles permission requests, error states, and provides clean cleanup.
 */
export function useLocationTracking(options: LocationTrackingOptions = {}) {
  const {
    enableHighAccuracy = true,
    timeout = 5000,
    maximumAge = 0,
    onLocationChange,
    onError,
  } = options;

  const [location, setLocation] = useState<Location | null>(null);
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string>("");
  const [watchId, setWatchId] = useState<number | null>(null);

  const startTracking = useCallback(() => {
    if (!navigator.geolocation) {
      const message = "Geolocation is not supported by your browser";
      setError(message);
      onError?.(message);
      return;
    }

    setIsTracking(true);
    setError("");

    const id = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude, accuracy } = position.coords;
        const newLocation = { lat: latitude, lng: longitude, accuracy };
        setLocation(newLocation);
        setError("");
        onLocationChange?.(newLocation);
      },
      (error) => {
        let message = "Failed to get location";

        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = "Location permission denied. Please enable it in your browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            message = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            message = "Location request timed out.";
            break;
        }

        setError(message);
        onError?.(message);
        setIsTracking(false);
      },
      {
        enableHighAccuracy,
        timeout,
        maximumAge,
      }
    );

    setWatchId(id);
  }, [enableHighAccuracy, timeout, maximumAge, onLocationChange, onError]);

  const stopTracking = useCallback(() => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
    setIsTracking(false);
  }, [watchId]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
      }
    };
  }, [watchId]);

  return {
    location,
    isTracking,
    error,
    startTracking,
    stopTracking,
  };
}
