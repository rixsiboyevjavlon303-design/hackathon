"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

const labels: Record<string, string> = {
  uz: "O'zbekcha",
  ru: "Русский",
  en: "English",
};

const short: Record<string, string> = {
  uz: "O'z",
  ru: "Ру",
  en: "En",
};

export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="relative inline-flex rounded-lg border border-slate-200 bg-white text-xs font-medium">
      {routing.locales.map((l, i) => (
        <button
          key={l}
          type="button"
          onClick={() => router.replace(pathname, { locale: l })}
          title={labels[l]}
          className={`h-8 px-2.5 transition-colors ${
            locale === l
              ? "bg-teal-600 text-white"
              : "text-slate-600 hover:bg-slate-100"
          } ${i === 0 ? "rounded-l-lg" : ""} ${
            i === routing.locales.length - 1 ? "rounded-r-lg" : ""
          } ${compact ? "px-2" : ""}`}
        >
          {compact ? short[l] : labels[l]}
        </button>
      ))}
    </div>
  );
}
