import { AlertTriangle, X } from "lucide-react";
import { SeverityBadge } from "./SeverityBadge";

interface ProximityAlertBannerProps {
  severity: "low" | "medium" | "high";
  distance: number;
  description?: string;
  onDismiss?: () => void;
}

export function ProximityAlertBanner({
  severity,
  distance,
  description,
  onDismiss,
}: ProximityAlertBannerProps) {
  const bgColor =
    severity === "high"
      ? "bg-red-500 bg-opacity-10 border-red-500"
      : severity === "medium"
        ? "bg-orange-500 bg-opacity-10 border-orange-500"
        : "bg-amber-500 bg-opacity-10 border-amber-500";

  const textColor =
    severity === "high"
      ? "text-red-400"
      : severity === "medium"
        ? "text-orange-400"
        : "text-amber-400";

  return (
    <div className={`${bgColor} border-b-2 border-l-4`}>
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className={`w-6 h-6 ${textColor} flex-shrink-0 mt-0.5`} />
          <div className="flex-1">
            <h3 className={`font-bold ${textColor} mb-1`}>Proximity Alert!</h3>
            <p className={`${textColor} text-sm mb-2 opacity-90`}>
              You are within 500 meters of a reported pothole.
            </p>
            <div className={`text-sm ${textColor} opacity-80 space-y-1`}>
              <div className="flex items-center gap-2">
                <SeverityBadge severity={severity} size="sm" />
                <span>{Math.round(distance)} meters away</span>
              </div>
              {description && (
                <p className="mt-2">
                  <strong>Description:</strong> {description}
                </p>
              )}
            </div>
          </div>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className={`flex-shrink-0 ${textColor} hover:opacity-70 transition-opacity`}
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
