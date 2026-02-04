import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: LucideIcon;
  variant?: "primary" | "success" | "warning" | "danger";
}

export function StatCard({
  title,
  value,
  change,
  changeType = "neutral",
  icon: Icon,
  variant = "primary",
}: StatCardProps) {
  const variantClasses = {
    primary: "stat-card-primary",
    success: "stat-card-success",
    warning: "stat-card-warning",
    danger: "stat-card-danger",
  };

  return (
    <div
      className={cn(
        "rounded-xl p-6 text-white shadow-soft animate-fade-in",
        variantClasses[variant]
      )}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium opacity-90">{title}</p>
          <p className="text-3xl font-bold mt-2 animate-count-up">{value}</p>
          {change && (
            <p
              className={cn(
                "text-sm mt-2 flex items-center gap-1 opacity-90",
                changeType === "positive" && "opacity-100",
                changeType === "negative" && "opacity-100",
                changeType === "neutral" && "opacity-80"
              )}
            >
              {change}
            </p>
          )}
        </div>
        <div className="h-12 w-12 rounded-lg bg-white/20 flex items-center justify-center">
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </div>
  );
}
