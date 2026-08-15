import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  icon,
  accent = "brand",
  className,
}: {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
  accent?: "brand" | "blue" | "amber" | "emerald" | "red" | "slate";
  className?: string;
}) {
  const accents: Record<string, string> = {
    brand: "bg-teal-50 text-teal-700",
    blue: "bg-sky-50 text-sky-700",
    amber: "bg-amber-50 text-amber-700",
    emerald: "bg-emerald-50 text-emerald-700",
    red: "bg-red-50 text-red-700",
    slate: "bg-slate-100 text-slate-700",
  };

  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover",
        className
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">{value}</p>
        </div>
        {icon && (
          <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl", accents[accent])}>
            {icon}
          </span>
        )}
      </div>
    </div>
  );
}
