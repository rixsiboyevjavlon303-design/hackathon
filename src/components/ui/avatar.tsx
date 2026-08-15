import { cn } from "@/lib/utils";

const palettes = [
  "bg-teal-100 text-teal-800",
  "bg-sky-100 text-sky-800",
  "bg-violet-100 text-violet-800",
  "bg-rose-100 text-rose-800",
  "bg-amber-100 text-amber-800",
  "bg-emerald-100 text-emerald-800",
  "bg-indigo-100 text-indigo-800",
  "bg-cyan-100 text-cyan-800",
];

export function initialsOf(first: string, last?: string | null) {
  return `${(first?.[0] ?? "").toUpperCase()}${(last?.[0] ?? "").toUpperCase()}` || "·";
}

export function Avatar({
  name,
  sub,
  size = "md",
  className,
}: {
  name: string;
  sub?: string;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const parts = name.trim().split(/\s+/);
  const first = parts[0] ?? "";
  const last = parts.length > 1 ? parts[parts.length - 1] : "";
  const initials = initialsOf(first, last);

  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  const palette = palettes[hash % palettes.length];

  const sizes = {
    sm: "size-8 text-xs",
    md: "size-10 text-sm",
    lg: "size-12 text-base",
    xl: "size-16 text-xl",
  };

  return (
    <span
      className={cn(
        "inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold",
        sizes[size],
        palette,
        className
      )}
      aria-hidden
    >
      {initials}
      {sub ? <span className="sr-only">{sub}</span> : null}
    </span>
  );
}
