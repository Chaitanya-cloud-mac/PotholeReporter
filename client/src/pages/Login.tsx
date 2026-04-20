import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertTriangle, User, ArrowRight, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";

export default function Login() {
  const [username, setUsername] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const { login, loading } = useAuth();
  const [, setLocation] = useLocation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    try {
      await login(username);
      toast.success("Welcome! Taking you to the report page…");
      window.location.assign("/report");
    } catch (error) {
      console.error("Login failed:", error);
      toast.error("Login failed. Please try again.");
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">

      {/* Animated background */}
      <div className="absolute inset-0 pointer-events-none" aria-hidden>
        <div className="blob absolute top-[-20%] left-[-15%] w-[60%] h-[60%] bg-amber-500" />
        <div className="blob blob-2 absolute bottom-[-20%] right-[-10%] w-[55%] h-[55%] bg-orange-600" />
      </div>

      {/* Grid overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(oklch(0.94 0.003 260) 1px, transparent 1px),
                            linear-gradient(90deg, oklch(0.94 0.003 260) 1px, transparent 1px)`,
          backgroundSize: "40px 40px",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 32, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <motion.div
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shadow-2xl shadow-orange-500/40 mb-5"
          >
            <AlertTriangle className="w-8 h-8 text-white" strokeWidth={2.5} />
          </motion.div>
          <h1 className="text-3xl font-black tracking-tight">Pothole Reporter</h1>
          <p className="text-muted-foreground text-sm mt-2">Community road safety, powered by you</p>
        </div>

        {/* Card */}
        <div className="relative rounded-3xl bg-card/60 border border-border/50 backdrop-blur-2xl shadow-2xl overflow-hidden p-8">
          {/* Subtle top gradient line */}
          <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-500/60 to-transparent" />

          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-1">Welcome back</h2>
            <p className="text-muted-foreground text-sm">Enter your username to continue. A new account is created automatically.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username field with floating label effect */}
            <div className="relative group">
              <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-all duration-200 ${isFocused || username ? "opacity-100" : "opacity-50"}`}>
                <User className="w-4 h-4 text-muted-foreground" />
              </div>
              <Input
                id="username"
                placeholder="Your username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                className={`h-14 pl-11 pr-4 text-base rounded-2xl bg-background/60 border-border/60 transition-all duration-300 ${
                  isFocused
                    ? "border-amber-500/60 ring-4 ring-amber-500/10 shadow-lg shadow-amber-500/5"
                    : "hover:border-border"
                }`}
                required
                autoFocus
              />
            </div>

            <Button
              type="submit"
              disabled={loading || !username.trim()}
              className="w-full h-14 text-base font-bold rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 border-0 text-white shadow-xl shadow-orange-500/25 hover:shadow-orange-500/40 hover:opacity-95 hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 disabled:opacity-50 disabled:scale-100"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" /> Signing in…
                </span>
              ) : (
                <span className="flex items-center gap-2">
                  Continue <ArrowRight className="w-4 h-4" />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-6 pt-6 border-t border-border/40">
            <p className="text-xs text-muted-foreground text-center leading-relaxed">
              No email or password required. Your data stays on this device.
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
