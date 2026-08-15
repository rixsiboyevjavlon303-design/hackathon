import type { ReactNode } from "react";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { IconHeart } from "@/components/icons";

export async function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = await getTranslations();

  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-gradient-to-br from-teal-50 via-white to-sky-50 px-4 py-12">
      <div className="absolute inset-0 bg-grid opacity-70" aria-hidden />
      <div className="relative w-full max-w-md animate-fade-in-up">
        <div className="mb-6 flex justify-center">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-md shadow-teal-600/30">
              <IconHeart className="size-5" />
            </span>
            <span className="text-lg font-bold tracking-tight text-slate-900">{t("brand.name")}</span>
          </Link>
        </div>
        <div className="rounded-3xl border border-slate-200/80 bg-white p-8 shadow-card">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
        {footer && (
          <div className="mt-4 text-center text-sm text-slate-500">{footer}</div>
        )}
      </div>
    </div>
  );
}
