import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconAlert, IconCheckCircle, IconInfo } from "@/components/icons";

type Variant = "info" | "success" | "error" | "warning";

const styles: Record<Variant, string> = {
  info: "border-sky-200 bg-sky-50 text-sky-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  error: "border-red-200 bg-red-50 text-red-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
};

const icons: Record<Variant, ReactNode> = {
  info: <IconInfo className="size-4.5" />,
  success: <IconCheckCircle className="size-4.5" />,
  error: <IconAlert className="size-4.5" />,
  warning: <IconAlert className="size-4.5" />,
};

export function Alert({
  variant = "info",
  children,
  className,
}: {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      role={variant === "error" ? "alert" : "status"}
      className={cn("flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm", styles[variant], className)}
    >
      <span className="mt-0.5 shrink-0">{icons[variant]}</span>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
