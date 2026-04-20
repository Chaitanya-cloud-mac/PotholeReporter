import { describe, expect, it, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useProximityAlert } from "./useProximityAlert";

describe("useProximityAlert", () => {
  it("returns null alert when no user location", () => {
    const potholes = [
      {
        id: 1,
        latitude: "40.7128",
        longitude: "-74.006",
        severity: "high",
        description: "Large pothole",
      },
    ];

    const { result } = renderHook(() =>
      useProximityAlert(null, null, potholes)
    );

    expect(result.current.activeAlert).toBeNull();
    expect(result.current.hasAlerted).toBe(false);
  });

  it("triggers alert when user is within radius", () => {
    const onAlertTriggered = vi.fn();
    const potholes = [
      {
        id: 1,
        latitude: "40.7128",
        longitude: "-74.006",
        severity: "high",
        description: "Large pothole",
      },
    ];

    // User location very close to pothole
    const { result } = renderHook(() =>
      useProximityAlert(40.7128, -74.006, potholes, {
        radiusMeters: 500,
        onAlertTriggered,
      })
    );

    expect(result.current.activeAlert).not.toBeNull();
    expect(result.current.hasAlerted).toBe(true);
    expect(result.current.activeAlert?.distance).toBeLessThan(10);
  });

  it("does not trigger alert when user is outside radius", () => {
    const onAlertTriggered = vi.fn();
    const potholes = [
      {
        id: 1,
        latitude: "40.7128",
        longitude: "-74.006",
        severity: "high",
        description: "Large pothole",
      },
    ];

    // User location far from pothole
    const { result } = renderHook(() =>
      useProximityAlert(34.0522, -118.2437, potholes, {
        radiusMeters: 500,
        onAlertTriggered,
      })
    );

    expect(result.current.activeAlert).toBeNull();
    expect(result.current.hasAlerted).toBe(false);
    expect(onAlertTriggered).not.toHaveBeenCalled();
  });

  it("finds nearest pothole when multiple are in range", () => {
    const potholes = [
      {
        id: 1,
        latitude: "40.7128",
        longitude: "-74.006",
        severity: "low",
        description: "Pothole 1",
      },
      {
        id: 2,
        latitude: "40.7130",
        longitude: "-74.006",
        severity: "high",
        description: "Pothole 2 - Nearest",
      },
      {
        id: 3,
        latitude: "40.7150",
        longitude: "-74.006",
        severity: "medium",
        description: "Pothole 3",
      },
    ];

    const { result } = renderHook(() =>
      useProximityAlert(40.7128, -74.006, potholes, { radiusMeters: 500 })
    );

    expect(result.current.activeAlert).not.toBeNull();
    expect(result.current.activeAlert?.id).toBe(1); // Closest one
  });

  it("clears alert when user moves out of range", () => {
    const onAlertCleared = vi.fn();
    const potholes = [
      {
        id: 1,
        latitude: "40.7128",
        longitude: "-74.006",
        severity: "high",
        description: "Large pothole",
      },
    ];

    // Start with user in range
    const { result, rerender } = renderHook(
      ({ lat, lng }) => useProximityAlert(lat, lng, potholes, { onAlertCleared }),
      {
        initialProps: { lat: 40.7128, lng: -74.006 },
      }
    );

    expect(result.current.hasAlerted).toBe(true);

    // Move user out of range
    rerender({ lat: 34.0522, lng: -118.2437 });

    expect(result.current.activeAlert).toBeNull();
    expect(result.current.hasAlerted).toBe(false);
  });
});
