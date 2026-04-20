import { AlertTriangle } from "lucide-react";

interface SeverityBadgeProps {
  severity: "low" | "medium" | "high";
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
}

export function SeverityBadge({
  severity,
  size = "md",
  showIcon = true,
}: SeverityBadgeProps) {
  const styles = {
    low: {
      bg: "bg-amber-500 bg-opacity-10",
      border: "border-amber-500",
      text: "text-amber-400",
      dot: "bg-amber-500",
    },
    medium: {
      bg: "bg-orange-500 bg-opacity-10",
      border: "border-orange-500",
      text: "text-orange-400",
      dot: "bg-orange-500",
    },
    high: {
      bg: "bg-red-500 bg-opacity-10",
      border: "border-red-500",
      text: "text-red-400",
      dot: "bg-red-500",
    },
  };

  const sizeClasses = {
    sm: "px-2 py-1 text-xs",
    md: "px-3 py-1 text-sm",
    lg: "px-4 py-2 text-base",
  };

  const style = styles[severity];
  const label = severity.charAt(0).toUpperCase() + severity.slice(1);

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${style.bg} ${style.border} ${style.text} ${sizeClasses[size]}`}
    >
      {showIcon && <div className={`w-2 h-2 rounded-full ${style.dot}`}></div>}
      {label}
    </span>
  );
}
