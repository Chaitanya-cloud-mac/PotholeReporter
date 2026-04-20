import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import { MapPin, AlertTriangle, Bell, Camera, ArrowRight, Shield, Zap } from "lucide-react";
import { type TargetAndTransition, type Transition, motion } from "framer-motion";

interface FadeUpProps {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
}

const fadeUp = (delay = 0): FadeUpProps => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.55,
    ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    delay,
  },
});

const FEATURES = [
  {
    icon: AlertTriangle,
    color: "amber",
    title: "Report Instantly",
    desc: "Snap a photo, pin the GPS location, and submit a report in under 60 seconds.",
  },
  {
    icon: MapPin,
    color: "orange",
    title: "Live Hazard Map",
    desc: "See all reported potholes on an interactive map with real-time severity indicators.",
  },
  {
    icon: Bell,
    color: "red",
    title: "Proximity Alerts",
    desc: "Get warned the moment you approach a reported pothole — before you hit it.",
  },
];

const STATS = [
  { value: "< 60s", label: "To report a hazard" },
  { value: "500m", label: "Alert radius" },
  { value: "100%", label: "Local & private" },
];

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">

      {/* Animated background blobs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="blob absolute top-[-15%] left-[-10%] w-[55%] h-[55%] bg-amber-500" />
        <div className="blob blob-2 absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-orange-500" />
        <div className="blob blob-3 absolute top-[40%] left-[35%] w-[35%] h-[35%] bg-red-500" />
      </div>

      {/* ── NAV ── */}
      <header className="relative z-20 border-b border-border/40 bg-background/70 backdrop-blur-xl sticky top-0">
        <div className="container mx-auto flex items-center justify-between h-16">
          <motion.div {...fadeUp(0)} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/30">
              <AlertTriangle className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-black tracking-tight">Pothole Reporter</span>
          </motion.div>

          <motion.div {...fadeUp(0.1)} className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <span className="hidden sm:block text-sm text-muted-foreground font-medium">
                  👋 {user?.name}
                </span>
                <Button size="sm" variant="outline" onClick={() => navigate("/reports")} className="gap-1.5">
                  <Bell className="w-3.5 h-3.5" /> Reports
                </Button>
                <Button size="sm" onClick={() => navigate("/report")} className="gap-1.5 bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 hover:opacity-90 transition-all">
                  <Camera className="w-3.5 h-3.5" /> Report Now
                </Button>
              </>
            ) : (
              <Button size="sm" asChild className="bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-lg shadow-orange-500/25 hover:opacity-90">
                <a href={getLoginUrl()}>Sign In</a>
              </Button>
            )}
          </motion.div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="relative z-10 pt-24 pb-20 md:pt-36 md:pb-28">
        <div className="container mx-auto text-center">
          <motion.div {...fadeUp(0.1)} className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-sm font-semibold mb-8">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
            Community Road Safety Network
          </motion.div>

          <motion.h1 {...fadeUp(0.2)} className="text-5xl md:text-7xl font-black tracking-tight leading-none mb-6">
            Roads That{" "}
            <span className="bg-gradient-to-r from-amber-400 via-orange-500 to-red-500 bg-clip-text text-transparent">
              Actually Get Fixed
            </span>
          </motion.h1>

          <motion.p {...fadeUp(0.3)} className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Report potholes in seconds. Help your community stay safe and hold authorities accountable.
          </motion.p>

          <motion.div {...fadeUp(0.4)} className="flex flex-col sm:flex-row gap-4 justify-center">
            {isAuthenticated ? (
              <>
                <Button
                  size="lg"
                  onClick={() => navigate("/report")}
                  className="gap-2.5 h-14 px-8 text-lg font-bold bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-2xl shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <Camera className="w-5 h-5" /> Report a Pothole
                  <ArrowRight className="w-4 h-4" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  onClick={() => navigate("/map")}
                  className="gap-2.5 h-14 px-8 text-lg font-bold border-border/60 bg-background/50 backdrop-blur hover:bg-accent hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  <MapPin className="w-5 h-5" /> View Live Map
                </Button>
              </>
            ) : (
              <Button
                size="lg"
                asChild
                className="gap-2.5 h-14 px-10 text-lg font-bold bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-2xl shadow-orange-500/30 hover:shadow-orange-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all"
              >
                <a href={getLoginUrl()}>
                  Get Started Free <ArrowRight className="w-4 h-4" />
                </a>
              </Button>
            )}
          </motion.div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="relative z-10 py-12">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="grid grid-cols-3 gap-4 max-w-2xl mx-auto"
          >
            {STATS.map((s, i) => (
              <div key={i} className="text-center p-6 rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm">
                <div className="text-3xl font-black bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
                  {s.value}
                </div>
                <div className="text-xs text-muted-foreground mt-1 font-medium">{s.label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="relative z-10 py-24">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-black mb-4">Built for your commute</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Every feature designed to make reporting effortless and keep you safe on the road.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {FEATURES.map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                whileHover={{ y: -6, transition: { duration: 0.2 } }}
                className="group p-8 rounded-2xl bg-card/50 border border-border/50 backdrop-blur-sm hover:border-border hover:bg-card/80 transition-all cursor-default"
              >
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-all group-hover:scale-110 ${
                  f.color === "amber" ? "bg-amber-500/15 group-hover:bg-amber-500/25" :
                  f.color === "orange" ? "bg-orange-500/15 group-hover:bg-orange-500/25" :
                  "bg-red-500/15 group-hover:bg-red-500/25"
                }`}>
                  <f.icon className={`w-7 h-7 ${
                    f.color === "amber" ? "text-amber-400" :
                    f.color === "orange" ? "text-orange-400" : "text-red-400"
                  }`} />
                </div>
                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA (unauthenticated) ── */}
      {!isAuthenticated && (
        <section className="relative z-10 py-24">
          <div className="container mx-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-3xl p-12 md:p-16 text-center bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-red-500/10 border border-amber-500/20"
            >
              <div className="blob absolute top-[-30%] left-[-10%] w-[50%] h-[80%] bg-amber-500 opacity-20" />
              <div className="blob blob-2 absolute bottom-[-30%] right-[-10%] w-[50%] h-[80%] bg-orange-600 opacity-20" />
              <div className="relative z-10">
                <Shield className="w-12 h-12 text-amber-400 mx-auto mb-6 animate-float" />
                <h2 className="text-3xl md:text-4xl font-black mb-4">Ready to make roads safer?</h2>
                <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
                  Join the community — no app download required, no email needed.
                </p>
                <Button size="lg" asChild className="gap-2 h-14 px-10 text-lg font-bold bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-2xl shadow-orange-500/30 hover:opacity-90 hover:scale-[1.02] transition-all">
                  <a href={getLoginUrl()}>Start Reporting <Zap className="w-4 h-4" /></a>
                </Button>
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* ── FOOTER ── */}
      <footer className="relative z-10 border-t border-border/40 py-8">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="w-5 h-5 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center">
              <AlertTriangle className="w-3 h-3 text-white" />
            </div>
            Pothole Reporter
          </div>
          <p className="text-sm text-muted-foreground">© 2026 · Built for safer roads</p>
          {isAuthenticated && (
            <div className="flex items-center gap-4 text-sm">
              <button onClick={() => navigate("/reports")} className="text-muted-foreground hover:text-foreground transition-colors">Reports</button>
              <button onClick={() => navigate("/map")} className="text-muted-foreground hover:text-foreground transition-colors">Map</button>
              <button onClick={() => navigate("/report")} className="text-muted-foreground hover:text-foreground transition-colors">Report</button>
            </div>
          )}
        </div>
      </footer>
    </div>
  );
}
