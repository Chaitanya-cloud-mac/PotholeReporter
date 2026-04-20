import { useState, useEffect, useCallback } from "react";

export interface ProximityAlertConfig {
  radiusMeters?: number;
  onAlertTriggered?: (data: ProximityAlertData) => void;
  onAlertCleared?: () => void;
}

export interface ProximityAlertData {
  id: number;
  distance: number;
  severity: "low" | "medium" | "high";
  description?: string;
  latitude: string;
  longitude: string;
}

/**
 * Custom hook for detecting proximity alerts.
 * Monitors user location against a list of hazards and triggers alerts.
 */
export function useProximityAlert(
  userLat: number | null,
  userLng: number | null,
  potholes: any[],
  config: ProximityAlertConfig = {}
) {
  const {
    radiusMeters = 500,
    onAlertTriggered,
    onAlertCleared,
  } = config;

  const [activeAlert, setActiveAlert] = useState<ProximityAlertData | null>(null);
  const [hasAlerted, setHasAlerted] = useState(false);

  // Haversine distance calculation
  const calculateDistance = useCallback(
    (lat1: number, lon1: number, lat2: number, lon2: number): number => {
      const R = 6371000; // Earth's radius in meters
      const φ1 = (lat1 * Math.PI) / 180;
      const φ2 = (lat2 * Math.PI) / 180;
      const Δφ = ((lat2 - lat1) * Math.PI) / 180;
      const Δλ = ((lon2 - lon1) * Math.PI) / 180;

      const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      const d = R * c;

      return d;
    },
    []
  );

  // Check for proximity alerts
  useEffect(() => {
    if (!userLat || !userLng || !potholes || potholes.length === 0) {
      if (activeAlert) {
        setActiveAlert(null);
        setHasAlerted(false);
        onAlertCleared?.();
      }
      return;
    }

    // Find nearest pothole within radius
    let nearest: ProximityAlertData | null = null;
    let minDistance = radiusMeters;

    potholes.forEach((pothole: any) => {
      const distance = calculateDistance(
        userLat,
        userLng,
        parseFloat(pothole.latitude),
        parseFloat(pothole.longitude)
      );

      if (distance < minDistance) {
        minDistance = distance;
        nearest = {
          id: pothole.id,
          distance,
          severity: pothole.severity,
          description: pothole.description,
          latitude: pothole.latitude,
          longitude: pothole.longitude,
        };
      }
    });

    // Handle alert state changes
    if (nearest && !hasAlerted) {
      setActiveAlert(nearest);
      setHasAlerted(true);
      onAlertTriggered?.(nearest);
    } else if (!nearest && hasAlerted) {
      setActiveAlert(null);
      setHasAlerted(false);
      onAlertCleared?.();
    } else if (nearest && hasAlerted) {
      // Update distance for existing alert
      setActiveAlert(nearest);
    }
  }, [userLat, userLng, potholes, radiusMeters, calculateDistance, hasAlerted, activeAlert, onAlertTriggered, onAlertCleared]);

  return {
    activeAlert,
    hasAlerted,
  };
}
