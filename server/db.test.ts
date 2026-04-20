import { describe, expect, it } from "vitest";
import { haversineDistance } from "./db";

describe("Spatial Query Functions", () => {
  describe("haversineDistance", () => {
    it("calculates distance between two identical points as zero", () => {
      const distance = haversineDistance(40.7128, -74.006, 40.7128, -74.006);
      expect(distance).toBeLessThan(1); // Should be essentially 0
    });

    it("calculates distance between New York and Los Angeles", () => {
      // NYC: 40.7128°N, 74.0060°W
      // LA: 34.0522°N, 118.2437°W
      const distance = haversineDistance(40.7128, -74.006, 34.0522, -118.2437);
      // Expected distance is approximately 3,944 km = 3,944,000 meters
      expect(distance).toBeGreaterThan(3900000);
      expect(distance).toBeLessThan(3980000);
    });

    it("calculates distance between two nearby points (500m test)", () => {
      // Two points approximately 500m apart
      // 1 degree latitude ≈ 111.32 km, so 0.0045 degrees ≈ 500m
      const lat1 = 40.7128;
      const lon1 = -74.006;
      const lat2 = 40.7173; // ~500m north
      const lon2 = -74.006;

      const distance = haversineDistance(lat1, lon1, lat2, lon2);
      // Should be approximately 500 meters
      expect(distance).toBeGreaterThan(450);
      expect(distance).toBeLessThan(550);
    });

    it("returns consistent results regardless of point order", () => {
      const distance1 = haversineDistance(40.7128, -74.006, 34.0522, -118.2437);
      const distance2 = haversineDistance(34.0522, -118.2437, 40.7128, -74.006);
      expect(distance1).toBeCloseTo(distance2, 0);
    });

    it("handles negative coordinates correctly", () => {
      // Test with negative coordinates (Southern/Western hemispheres)
      const distance = haversineDistance(-33.8688, 151.2093, -37.8136, 144.9631);
      // Sydney to Melbourne distance is approximately 714 km
      expect(distance).toBeGreaterThan(700000);
      expect(distance).toBeLessThan(730000);
    });

    it("calculates distance at equator", () => {
      // Two points on the equator, 1 degree apart
      // 1 degree at equator ≈ 111.32 km
      const distance = haversineDistance(0, 0, 0, 1);
      expect(distance).toBeGreaterThan(111000);
      expect(distance).toBeLessThan(112000);
    });

    it("calculates distance at poles", () => {
      // Two points at different latitudes, same longitude
      // 1 degree latitude ≈ 111.32 km everywhere
      const distance = haversineDistance(0, 0, 1, 0);
      expect(distance).toBeGreaterThan(111000);
      expect(distance).toBeLessThan(112000);
    });
  });

  describe("Proximity Alert Logic", () => {
    it("identifies potholes within 500m radius", () => {
      const userLat = 40.7128;
      const userLon = -74.006;
      const radiusMeters = 500;

      // Nearby pothole (within 500m)
      const nearbyDistance = haversineDistance(userLat, userLon, 40.71614, -74.006);
      expect(nearbyDistance).toBeLessThanOrEqual(radiusMeters);

      // Distant pothole (beyond 500m)
      const distantDistance = haversineDistance(userLat, userLon, 40.7580, -73.9855);
      expect(distantDistance).toBeGreaterThan(radiusMeters);
    });

    it("correctly filters multiple potholes by proximity", () => {
      const userLat = 40.7128;
      const userLon = -74.006;
      const radiusMeters = 500;

      const potholes = [
        { lat: 40.71614, lon: -74.006, id: 1 },    // ~500m away
        { lat: 40.7580, lon: -73.9855, id: 2 },    // ~5km away
        { lat: 40.7128, lon: -74.006, id: 3 },     // Same location
        { lat: 40.7100, lon: -74.0050, id: 4 },    // ~300m away
      ];

      const nearby = potholes.filter((p) => {
        const distance = haversineDistance(userLat, userLon, p.lat, p.lon);
        return distance <= radiusMeters;
      });

      expect(nearby).toHaveLength(3); // IDs 1, 3, 4
      expect(nearby.map((p) => p.id)).toEqual([1, 3, 4]);
    });
  });
});
