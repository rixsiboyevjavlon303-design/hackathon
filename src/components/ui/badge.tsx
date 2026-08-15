import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type BadgeProps = {
  className?: string;
  children?: ReactNode;
  dot?: boolean;
};

export function Badge({ className, children, dot = false }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        className
      )}
    >
      {dot && <Dot className="size-1.5" />}
      {children}
    </span>
  );
}

function Dot({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-1.5 shrink-0 rounded-full bg-current opacity-70", className)}
    />
  );
}

export type QueueStatus =
  | "PENDING"
  | "CONFIRMED"
  | "WAITING"
  | "CALLED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED"
  | "SKIPPED";

export const statusTone: Record<
  QueueStatus,
  { badge: string; dot: string; solid: string; soft: string }
> = {
  PENDING: {
    badge: "bg-amber-50 text-amber-800 ring-amber-600/20",
    dot: "bg-amber-500",
    solid: "bg-amber-500 text-white",
    soft: "bg-amber-50 text-amber-800",
  },
  CONFIRMED: {
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dot: "bg-emerald-500",
    solid: "bg-emerald-500 text-white",
    soft: "bg-emerald-50 text-emerald-700",
  },
  WAITING: {
    badge: "bg-blue-50 text-blue-700 ring-blue-600/20",
    dot: "bg-blue-500",
    solid: "bg-blue-500 text-white",
    soft: "bg-blue-50 text-blue-700",
  },
  CALLED: {
    badge: "bg-sky-50 text-sky-700 ring-sky-600/20",
    dot: "bg-sky-500",
    solid: "bg-sky-500 text-white",
    soft: "bg-sky-50 text-sky-700",
  },
  IN_PROGRESS: {
    badge: "bg-teal-50 text-teal-700 ring-teal-600/20",
    dot: "bg-teal-500",
    solid: "bg-teal-500 text-white",
    soft: "bg-teal-50 text-teal-700",
  },
  COMPLETED: {
    badge: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dot: "bg-emerald-500",
    solid: "bg-emerald-500 text-white",
    soft: "bg-emerald-50 text-emerald-700",
  },
  CANCELLED: {
    badge: "bg-red-50 text-red-700 ring-red-600/20",
    dot: "bg-red-500",
    solid: "bg-red-500 text-white",
    soft: "bg-red-50 text-red-700",
  },
  SKIPPED: {
    badge: "bg-slate-100 text-slate-600 ring-slate-500/20",
    dot: "bg-slate-400",
    solid: "bg-slate-400 text-white",
    soft: "bg-slate-100 text-slate-600",
  },
};

export function StatusBadge({
  status,
  label,
  className,
}: {
  status: QueueStatus | string;
  label: string;
  className?: string;
}) {
  const tone = statusTone[status as QueueStatus] ?? statusTone.SKIPPED;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset",
        tone.badge,
        className
      )}
    >
      <span
        aria-hidden
        className={cn("inline-block size-1.5 shrink-0 rounded-full", tone.dot)}
      />
      {label}
    </span>
  );
}
