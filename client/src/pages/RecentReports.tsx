import { useState, useMemo } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { AlertTriangle, MapPin, Calendar, ChevronDown, Plus, SlidersHorizontal } from "lucide-react";
import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface Pothole {
  id: number;
  latitude: string;
  longitude: string;
  severity: "low" | "medium" | "high";
  description?: string;
  photoUrl?: string;
  createdAt: Date;
}

type SortOption = "newest" | "oldest" | "severity";
type SeverityFilter = "all" | "low" | "medium" | "high";

const SEVERITY_CONFIG = {
  low: { label: "Low", color: "text-amber-400", bg: "bg-amber-500/10 border-amber-500/25", dot: "bg-amber-400" },
  medium: { label: "Medium", color: "text-orange-400", bg: "bg-orange-500/10 border-orange-500/25", dot: "bg-orange-400" },
  high: { label: "High", color: "text-red-400", bg: "bg-red-500/10 border-red-500/25", dot: "bg-red-400" },
};

export default function RecentReports() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const { data: potholes = [], isLoading } = trpc.potholes.list.useQuery();

  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>("all");
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (!loading && !isAuthenticated) navigate("/login");
  }, [loading, isAuthenticated, navigate]);

  const filteredAndSorted = useMemo(() => {
    let result = [...(potholes as Pothole[])];
    if (severityFilter !== "all") result = result.filter((p) => p.severity === severityFilter);
    result.sort((a, b) => {
      if (sortBy === "newest") return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === "oldest") return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      const ord = { high: 0, medium: 1, low: 2 };
      return ord[a.severity] - ord[b.severity];
    });
    return result;
  }, [potholes, sortBy, severityFilter]);

  const formatDate = (date: Date | string) =>
    new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

  if (loading || !isAuthenticated) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Background */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="blob absolute top-[-20%] right-[-10%] w-[50%] h-[50%] bg-amber-500 opacity-[0.06]" />
        <div className="blob blob-2 absolute bottom-[-20%] left-[-10%] w-[45%] h-[45%] bg-orange-500 opacity-[0.06]" />
      </div>

      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-border/40 bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate("/")}
              className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-accent transition-all"
            >
              ←
            </button>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/15 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              </div>
              <h1 className="text-lg font-bold">Recent Reports</h1>
            </div>
          </div>
          <Button
            size="sm"
            onClick={() => navigate("/report")}
            className="gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-lg shadow-orange-500/20 hover:opacity-90"
          >
            <Plus className="w-4 h-4" /> New Report
          </Button>
        </div>
      </header>

      <main className="container mx-auto py-8 max-w-4xl relative z-10">
        {/* Filters */}
        <motion.div
          className="mb-6 rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm overflow-hidden"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="w-full flex items-center justify-between px-6 py-4 hover:bg-accent/40 transition-colors"
          >
            <span className="flex items-center gap-2 font-semibold text-sm">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
              Filters & Sorting
              {(severityFilter !== "all" || sortBy !== "newest") && (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              )}
            </span>
            <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${showFilters ? "rotate-180" : ""}`} />
          </button>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden"
              >
                <div className="px-6 pb-5 pt-1 border-t border-border/40 space-y-5">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Sort By</p>
                    <div className="flex gap-2 flex-wrap">
                      {(["newest", "oldest", "severity"] as const).map((opt) => (
                        <button
                          key={opt}
                          onClick={() => setSortBy(opt)}
                          className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                            sortBy === opt
                              ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                              : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                        >
                          {opt === "newest" ? "Newest First" : opt === "oldest" ? "Oldest First" : "By Severity"}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Severity</p>
                    <div className="flex gap-2 flex-wrap">
                      {(["all", "low", "medium", "high"] as const).map((level) => (
                        <button
                          key={level}
                          onClick={() => setSeverityFilter(level)}
                          className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all capitalize ${
                            severityFilter === level
                              ? level === "all"
                                ? "bg-foreground/10 text-foreground border border-border"
                                : `${SEVERITY_CONFIG[level as keyof typeof SEVERITY_CONFIG]?.bg} ${SEVERITY_CONFIG[level as keyof typeof SEVERITY_CONFIG]?.color} border`
                              : "bg-muted/50 text-muted-foreground hover:text-foreground hover:bg-muted"
                          }`}
                        >
                          {level === "all" ? "All" : level}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Results count */}
        {filteredAndSorted.length > 0 && (
          <p className="text-sm text-muted-foreground mb-4 px-1">
            Showing <span className="text-foreground font-semibold">{filteredAndSorted.length}</span> of{" "}
            <span className="text-foreground font-semibold">{potholes.length}</span> reports
          </p>
        )}

        {/* Cards */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-36 rounded-2xl shimmer" />
            ))}
          </div>
        ) : filteredAndSorted.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm p-16 text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-5">
              <AlertTriangle className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold mb-2">No Reports Found</h3>
            <p className="text-muted-foreground mb-6 text-sm">
              {potholes.length === 0
                ? "Be the first to report a pothole in your area."
                : "Try adjusting your filters."}
            </p>
            <Button
              onClick={() => navigate("/report")}
              className="bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-lg shadow-orange-500/20 hover:opacity-90"
            >
              Report a Pothole
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            {filteredAndSorted.map((pothole, i) => {
              const cfg = SEVERITY_CONFIG[pothole.severity];
              return (
                <motion.div
                  key={pothole.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: i * 0.05 }}
                  whileHover={{ y: -2 }}
                  className="group rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm overflow-hidden hover:border-border hover:bg-card/70 transition-all cursor-default"
                >
                  <div className="flex">
                    {/* Severity stripe */}
                    <div className={`w-1.5 flex-shrink-0 ${
                      pothole.severity === "high" ? "bg-red-500" :
                      pothole.severity === "medium" ? "bg-orange-500" : "bg-amber-500"
                    }`} />

                    <div className="flex-1 p-6">
                      <div className="flex items-start gap-4">
                        {pothole.photoUrl && (
                          <img
                            src={pothole.photoUrl}
                            alt="Pothole"
                            className="w-24 h-20 object-cover rounded-xl border border-border/50 flex-shrink-0"
                          />
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-3 mb-2">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${cfg.bg} ${cfg.color}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
                              {cfg.label} Severity
                            </span>
                          </div>
                          {pothole.description && (
                            <p className="text-sm text-foreground/90 leading-relaxed line-clamp-2 mb-3">
                              {pothole.description}
                            </p>
                          )}
                          <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5" />
                              {parseFloat(pothole.latitude).toFixed(4)}, {parseFloat(pothole.longitude).toFixed(4)}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Calendar className="w-3.5 h-3.5" />
                              {formatDate(pothole.createdAt)}
                            </span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => navigate("/map")}
                          className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                        >
                          Map ↗
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-10 p-8 rounded-2xl bg-gradient-to-r from-amber-500/8 to-orange-500/8 border border-amber-500/15 text-center"
        >
          <h3 className="font-bold mb-2">Spotted another hazard?</h3>
          <p className="text-sm text-muted-foreground mb-4">Help keep the roads safe for everyone.</p>
          <Button
            onClick={() => navigate("/report")}
            className="gap-2 bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-lg shadow-orange-500/20 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" /> Report a Pothole
          </Button>
        </motion.div>
      </main>
    </div>
  );
}
