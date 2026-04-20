import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { AlertTriangle, Loader2, MapPin, Camera, Video, Trash2, CheckCircle2, ChevronLeft } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { MapView } from "@/components/Map";

export default function ReportPothole() {
  const { user, isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const createMutation = trpc.potholes.create.useMutation();

  // Form state
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [severity, setSeverity] = useState<"low" | "medium" | "high">("medium");
  const [description, setDescription] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>("");
  const [mediaType, setMediaType] = useState<"image" | "video" | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Geolocation state
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState<string>("");

  // Redirect if not authenticated (only after auth check completes)
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      navigate("/login");
    }
  }, [loading, isAuthenticated, navigate]);

  // Request geolocation
  const handleGetLocation = () => {
    setGeoLoading(true);
    setGeoError("");

    if (!navigator.geolocation) {
      const error = "Geolocation is not supported by your browser";
      setGeoError(error);
      setGeoLoading(false);
      toast.error(error);
      return;
    }

    // Two-stage approach: Try to get a quick location first, then refine
    // Stage 1: Quick location (low accuracy, cached)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lon } = pos.coords;
        if (!coords) {
          setCoords({ lat, lng: lon });
          toast.success("Location captured (approximate)");
        }
      },
      null,
      { enableHighAccuracy: false, timeout: 3000, maximumAge: 60000 }
    );

    // Stage 2: High accuracy refinement
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude: lat, longitude: lon } = position.coords;
        setCoords({ lat, lng: lon });
        setGeoLoading(false);
        toast.success("Location refined (high accuracy)");
      },
      (error) => {
        let message = "Failed to refine location";
        if (error.code === error.PERMISSION_DENIED) {
          message = "Location permission denied.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          message = "Location information is unavailable.";
        } else if (error.code === error.TIMEOUT) {
          message = "Location request timed out.";
        }
        
        // If we already have approximate coords, don't show error as a failure
        if (coords) {
          console.warn("High accuracy refinement failed:", message);
          setGeoLoading(false);
        } else {
          setGeoError(message);
          setGeoLoading(false);
          toast.error(`${message} Please tap the map to set location manually.`);
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      setCoords({ lat, lng });
      toast.info("Location updated from map");
    }
  };

  // Handle media selection
  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 50 * 1024 * 1024) {
        toast.error("File size exceeds 50MB limit");
        return;
      }

      setMediaFile(file);
      const isVideo = file.type.startsWith("video/");
      setMediaType(isVideo ? "video" : "image");

      const reader = new FileReader();
      reader.onloadend = () => {
        setMediaPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!coords) {
      toast.error("Please capture your location first");
      return;
    }

    if (!description.trim()) {
      toast.error("Please provide a description");
      return;
    }

    try {
      let photoUrl: string | undefined;

      if (mediaFile) {
        const formData = new FormData();
        formData.append("file", mediaFile);

        const uploadResponse = await fetch("/api/upload", {
          method: "POST",
          body: formData,
        });

        if (uploadResponse.ok) {
          const data = await uploadResponse.json();
          photoUrl = data.url;
        } else {
          toast.warning("Media upload failed, but report will be created");
        }
      }

      await createMutation.mutateAsync({
        latitude: coords.lat.toString(),
        longitude: coords.lng.toString(),
        severity,
        description,
        photoUrl,
      });

      setIsSubmitted(true);
      toast.success("Pothole reported successfully!");
      setTimeout(() => navigate("/map"), 1500);
    } catch (error) {
      console.error("Error submitting report:", error);
      toast.error("Failed to submit report. Please try again.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background text-foreground pb-12">
      {/* Premium Background Decoration */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden pointer-events-none opacity-[0.05] z-0">
        <div className="absolute top-[-20%] right-[-10%] w-[60%] h-[60%] bg-amber-500 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[60%] h-[60%] bg-orange-600 rounded-full blur-[150px]" />
      </div>

      <header className="sticky top-0 z-20 backdrop-blur-lg border-b border-border/50 bg-background/80">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={() => navigate("/")} className="gap-2">
            <ChevronLeft className="w-4 h-4" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-500" />
            <span className="font-bold text-lg tracking-tight">Report Hazard</span>
          </div>
          <div className="w-20" />
        </div>
      </header>

      <main className="container mx-auto px-4 pt-8 max-w-2xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Location */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-md shadow-xl">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/20 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-orange-500" />
                  </div>
                  Location
                </CardTitle>
                <CardDescription>
                  Capture the exact coordinates of the hazard.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <AnimatePresence>
                  {(coords || geoError) && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="rounded-xl overflow-hidden border border-border/50 h-48 mb-4 relative"
                    >
                      <MapView 
                        key={coords ? `${coords.lat}-${coords.lng}` : 'fallback-map'}
                        initialCenter={coords || { lat: 40.7128, lng: -74.0060 }}
                        initialZoom={coords ? 16 : 4}
                        className="h-full w-full"
                        onMapReady={(map) => {
                          if (coords) {
                            new window.google.maps.marker.AdvancedMarkerElement({
                              map,
                              position: coords,
                              title: "Pothole Location"
                            });
                          }
                          
                          map.addListener("click", handleMapClick);
                        }}
                      />
                      <div className="absolute bottom-2 left-2 bg-background/90 backdrop-blur px-3 py-1.5 rounded-lg text-[10px] font-medium border border-border/50 shadow-lg text-muted-foreground">
                        Tip: Tap map to {coords ? "refine" : "set"} location
                      </div>
                      {coords && (
                        <div className="absolute bottom-2 right-2 bg-background/90 backdrop-blur px-3 py-1.5 rounded-lg text-xs font-mono border border-border/50 shadow-lg">
                          {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <Button
                  type="button"
                  onClick={handleGetLocation}
                  disabled={geoLoading}
                  className="w-full h-12 bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/20 transition-all hover:scale-[1.01] active:scale-[0.99]"
                >
                  {geoLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Capturing GPS...
                    </>
                  ) : (
                    <>
                      <MapPin className="w-5 h-5 mr-2" />
                      {coords ? "Update Location" : "Capture My Location"}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Step 2: Media */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-md shadow-xl">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
                    <Camera className="w-5 h-5 text-blue-500" />
                  </div>
                  Evidence
                </CardTitle>
                <CardDescription>
                  Upload a photo or video (Max 50MB).
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <AnimatePresence mode="wait">
                    {mediaPreview ? (
                      <motion.div 
                        key="preview"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="relative group rounded-xl overflow-hidden border border-border/50 aspect-video bg-black/40 shadow-inner"
                      >
                        {mediaType === "video" ? (
                          <video src={mediaPreview} controls className="w-full h-full object-contain" />
                        ) : (
                          <img src={mediaPreview} alt="Preview" className="w-full h-full object-cover" />
                        )}
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          onClick={() => {
                            setMediaFile(null);
                            setMediaPreview("");
                            setMediaType(null);
                          }}
                          className="absolute top-4 right-4 shadow-xl active:scale-95"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="uploader"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <input
                          type="file"
                          id="media-upload"
                          accept="image/*,video/*"
                          onChange={handleMediaChange}
                          className="hidden"
                        />
                        <label 
                          htmlFor="media-upload"
                          className="flex flex-col items-center justify-center gap-4 w-full h-56 border-2 border-dashed border-border/50 rounded-2xl hover:bg-muted/30 hover:border-primary/50 transition-all cursor-pointer group"
                        >
                          <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-sm">
                            <Video className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
                          </div>
                          <div className="text-center">
                            <p className="font-semibold text-lg">Select Media</p>
                            <p className="text-sm text-muted-foreground mt-1 px-8">Tap to upload a photo or video evidence (up to 50MB)</p>
                          </div>
                        </label>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Details */}
            <Card className="border-border/50 bg-card/50 backdrop-blur-md shadow-xl">
              <CardHeader className="pb-4">
                <CardTitle className="text-xl flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  </div>
                  Details
                </CardTitle>
                <CardDescription>
                  Assess severity and describe the hazard.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <Label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Severity Level</Label>
                  <RadioGroup value={severity} onValueChange={(v) => setSeverity(v as any)} className="grid grid-cols-3 gap-3">
                    {(["low", "medium", "high"] as const).map((level) => {
                      const colors = {
                        low: { border: "peer-data-[state=checked]:border-amber-500", bg: "peer-data-[state=checked]:bg-amber-500/10", dot: "bg-amber-500" },
                        medium: { border: "peer-data-[state=checked]:border-orange-500", bg: "peer-data-[state=checked]:bg-orange-500/10", dot: "bg-orange-500" },
                        high: { border: "peer-data-[state=checked]:border-red-500", bg: "peer-data-[state=checked]:bg-red-500/10", dot: "bg-red-500" },
                      }[level];

                      return (
                        <div key={level} className="relative">
                          <RadioGroupItem value={level} id={level} className="peer sr-only" />
                          <Label
                            htmlFor={level}
                            className={`flex flex-col items-center justify-center rounded-xl border-2 border-muted bg-popover/50 p-4 hover:bg-accent transition-all cursor-pointer ${colors.border} ${colors.bg} shadow-sm`}
                          >
                            <div className={`w-3 h-3 rounded-full ${colors.dot} mb-2 shadow-sm`} />
                            <span className="text-sm font-bold capitalize">{level}</span>
                          </Label>
                        </div>
                      );
                    })}
                  </RadioGroup>
                </div>

                <div className="space-y-3">
                  <Label htmlFor="description" className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">General Description</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the pothole, damage type, and any other relevant details..."
                    className="min-h-[140px] bg-background/50 border-border/50 rounded-xl resize-none focus:ring-2 focus:ring-amber-500/20 transition-all text-lg"
                  />
                </div>
              </CardContent>
              <CardFooter className="pt-2 pb-8 px-6">
                <Button
                  type="submit"
                  disabled={createMutation.isPending || !coords || isSubmitted}
                  className="w-full h-16 text-xl font-black bg-primary shadow-2xl shadow-primary/30 hover:shadow-primary/40 transition-all hover:scale-[1.02] active:scale-[0.98] rounded-2xl"
                >
                  {createMutation.isPending ? (
                    <>
                      <Loader2 className="w-6 h-6 mr-3 animate-spin" />
                      SUBMITTING...
                    </>
                  ) : isSubmitted ? (
                    <>
                      <CheckCircle2 className="w-6 h-6 mr-3" />
                      SUBMITTED
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-6 h-6 mr-3" />
                      SUBMIT REPORT
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          </form>
        </motion.div>
      </main>
    </div>
  );
}
