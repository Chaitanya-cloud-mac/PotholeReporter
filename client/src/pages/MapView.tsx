import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { AlertTriangle, MapPin, Loader2, Plus, Navigation, Radio } from "lucide-react";
import { toast } from "sonner";
import { MapView } from "@/components/Map";
import { motion, AnimatePresence } from "framer-motion";

interface PotholeMarker {
  id: number;
  latitude: string;
  longitude: string;
  severity: "low" | "medium" | "high";
  description?: string;
  photoUrl?: string;
  distance?: number;
}

const SEVERITY_DOT: Record<string, string> = {
  low: "#f59e0b",
  medium: "#f97316",
  high: "#ef4444",
};

export default function MapViewPage() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const mapRef = useRef<google.maps.Map | null>(null);

  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [showProximityAlert, setShowProximityAlert] = useState(false);
  const [nearestPothole, setNearestPothole] = useState<PotholeMarker | null>(null);

  const { data: allPotholes = [] } = trpc.potholes.list.useQuery();
  const { data: nearbyPotholes = [] } = trpc.potholes.getNearby.useQuery(
    userLocation
      ? { latitude: userLocation.lat, longitude: userLocation.lng, radiusMeters: 500 }
      : { latitude: 0, longitude: 0, radiusMeters: 500 },
    { enabled: !!userLocation }
  );

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate("/login");
  }, [loading, isAuthenticated, navigate]);

  useEffect(() => {
    if (!navigator.geolocation) { toast.error("Geolocation not supported"); return; }
    const id = navigator.geolocation.watchPosition(
      (pos) => setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) => console.error("Location error:", err),
      { 
        enableHighAccuracy: true, 
        maximumAge: 10000, // Use a position up to 10s old
        timeout: 10000     // Wait up to 10s for a fix
      }
    );
    return () => navigator.geolocation.clearWatch(id);
  }, []);

  useEffect(() => {
    if (nearbyPotholes.length > 0) {
      const nearest = nearbyPotholes[0] as PotholeMarker;
      setNearestPothole(nearest);
      setShowProximityAlert(!!(nearest.distance && nearest.distance <= 500));
    } else {
      setShowProximityAlert(false);
      setNearestPothole(null);
    }
  }, [nearbyPotholes]);

  const getSeverityLabel = (s: string) =>
    s === "low" ? "Low" : s === "medium" ? "Medium" : "High";

  if (loading || !isAuthenticated) return null;

  const highCount = (allPotholes as PotholeMarker[]).filter((p) => p.severity === "high").length;
  const medCount = (allPotholes as PotholeMarker[]).filter((p) => p.severity === "medium").length;
  const lowCount = (allPotholes as PotholeMarker[]).filter((p) => p.severity === "low").length;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="blob absolute top-[-15%] left-[-10%] w-[45%] h-[45%] bg-orange-500 opacity-[0.07]" />
        <div className="blob blob-2 absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500 opacity-[0.07]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/")} className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all">
              ←
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-orange-500/15 flex items-center justify-center">
                <MapPin className="w-4 h-4 text-orange-400" />
              </div>
              <h1 className="text-lg font-bold">Live Hazard Map</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="outline" onClick={() => navigate("/reports")} className="gap-1.5 text-xs">
              All Reports
            </Button>
            <Button
              size="sm"
              onClick={() => navigate("/report")}
              className="gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-lg shadow-orange-500/20 hover:opacity-90"
            >
              <Plus className="w-4 h-4" /> Report
            </Button>
          </div>
        </div>
      </header>

      {/* Proximity Alert */}
      <AnimatePresence>
        {showProximityAlert && nearestPothole && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden bg-red-500/10 border-b border-red-500/30 relative z-10"
          >
            <div className="container mx-auto px-4 py-3">
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 rounded-full bg-red-500 animate-pulse-ring" />
                  <div className="w-8 h-8 rounded-full bg-red-500/20 border border-red-500/40 flex items-center justify-center">
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                  </div>
                </div>
                <div>
                  <span className="font-bold text-red-400 text-sm">⚠ Pothole ahead! </span>
                  <span className="text-red-300/80 text-sm">
                    {getSeverityLabel(nearestPothole.severity)} severity — {Math.round(nearestPothole.distance || 0)}m away
                    {nearestPothole.description && ` · ${nearestPothole.description}`}
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main */}
      <main className="flex-1 container mx-auto py-6 relative z-10">
        <div className="grid lg:grid-cols-3 gap-6 h-full">
          {/* Map */}
          <div className="lg:col-span-2">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-2xl overflow-hidden border border-border/50 shadow-2xl"
              style={{ height: "520px" }}
            >
              <MapView
                onMapReady={(map) => {
                  mapRef.current = map;
                  if (userLocation) {
                    new window.google.maps.Marker({
                      position: userLocation,
                      map,
                      title: "You",
                      icon: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
                    });
                    map.setCenter(userLocation);
                  }
                  (allPotholes as PotholeMarker[]).forEach((p) => {
                    const lat = parseFloat(p.latitude);
                    const lng = parseFloat(p.longitude);
                    const marker = new window.google.maps.Marker({
                      position: { lat, lng },
                      map,
                      title: `${p.severity.toUpperCase()}`,
                      icon: `http://maps.google.com/mapfiles/ms/icons/${
                        p.severity === "high" ? "red" : p.severity === "medium" ? "orange" : "yellow"
                      }-dot.png`,
                    });
                    const iw = new window.google.maps.InfoWindow({
                      content: `<div style="font-family:sans-serif;padding:4px;max-width:180px">
                        <b style="color:${SEVERITY_DOT[p.severity]}">${getSeverityLabel(p.severity)} Severity</b>
                        <p style="margin:4px 0 0;font-size:12px;color:#666">${p.description || "No description"}</p>
                        ${p.photoUrl ? `<img src="${p.photoUrl}" style="width:100%;height:80px;object-fit:cover;border-radius:6px;margin-top:6px" />` : ""}
                      </div>`,
                    });
                    marker.addListener("click", () => iw.open(map, marker));
                  });
                }}
                className="w-full h-full"
              />
            </motion.div>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Location card */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
              className="rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm p-5"
            >
              <h3 className="font-bold text-sm flex items-center gap-2 mb-3">
                <Navigation className="w-4 h-4 text-blue-400" />
                Your Location
              </h3>
              {userLocation ? (
                <div className="space-y-1 text-xs font-mono text-muted-foreground">
                  <p>{userLocation.lat.toFixed(6)}</p>
                  <p>{userLocation.lng.toFixed(6)}</p>
                  <div className="flex items-center gap-1.5 mt-2 text-emerald-400 font-sans font-medium">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Live tracking
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Acquiring GPS…
                </div>
              )}
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 }}
              className="rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm p-5"
            >
              <h3 className="font-bold text-sm mb-4 flex items-center gap-2">
                <Radio className="w-4 h-4 text-muted-foreground" />
                Area Statistics
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total reports</span>
                  <span className="text-lg font-black">{allPotholes.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Within 500m</span>
                  <span className="text-lg font-black text-orange-400">{nearbyPotholes.length}</span>
                </div>
                <div className="pt-2 border-t border-border/40 space-y-2">
                  {[
                    { label: "High", count: highCount, color: "bg-red-500", text: "text-red-400" },
                    { label: "Medium", count: medCount, color: "bg-orange-500", text: "text-orange-400" },
                    { label: "Low", count: lowCount, color: "bg-amber-500", text: "text-amber-400" },
                  ].map((s) => (
                    <div key={s.label} className="flex items-center gap-2 text-xs">
                      <div className={`w-2.5 h-2.5 rounded-full ${s.color}`} />
                      <span className="text-muted-foreground flex-1">{s.label}</span>
                      <span className={`font-bold ${s.text}`}>{s.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Nearby */}
            {(nearbyPotholes as PotholeMarker[]).length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm p-5"
              >
                <h3 className="font-bold text-sm mb-3">Nearby Hazards</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
                  {(nearbyPotholes as PotholeMarker[]).map((p) => (
                    <div key={p.id} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-muted/30 border border-border/30">
                      <div
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0 mt-1"
                        style={{ backgroundColor: SEVERITY_DOT[p.severity] }}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold">{getSeverityLabel(p.severity)}</p>
                        <p className="text-xs text-muted-foreground truncate">{p.description || "No description"}</p>
                        {p.distance && (
                          <p className="text-xs text-orange-400 font-medium mt-0.5">{Math.round(p.distance)}m away</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
