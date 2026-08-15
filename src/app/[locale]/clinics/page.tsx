import { getTranslations, setRequestLocale } from "next-intl/server";
import { ClinicsExplorer } from "@/components/clinics-explorer";
import { IconBuilding } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function ClinicsPage({ params }: PageProps<"/[locale]/clinics">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="relative mb-8 overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-teal-50 via-white to-sky-50 p-6 sm:p-8">
        <div className="absolute inset-0 bg-grid opacity-60" aria-hidden />
        <div className="relative flex items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-md shadow-teal-600/30">
            <IconBuilding className="size-6" />
          </span>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {t("clinics.title")}
            </h1>
            <p className="mt-1 text-slate-600">{t("clinics.subtitle")}</p>
          </div>
        </div>
      </div>
      <ClinicsExplorer />
    </div>
  );
}
