import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getSession } from "@/lib/session";
import { ClinicDashboard } from "@/components/dashboard/clinic-dashboard";
import { ClinicManagement } from "@/components/dashboard/clinic-management";

export const dynamic = "force-dynamic";

export default async function ClinicDashboardPage({ params }: PageProps<"/[locale]/clinic/dashboard">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const user = await getSession();
  if (!user) {
    redirect({ href: "/clinic/login", locale });
    return;
  }
  if (!["CLINIC_ADMIN", "DOCTOR", "SUPER_ADMIN"].includes(user.role)) {
    redirect({ href: "/dashboard", locale });
    return;
  }
  if (!user.clinicId) {
    redirect({ href: "/clinic/login", locale });
    return;
  }

  const isAdmin = user.role === "CLINIC_ADMIN" || user.role === "SUPER_ADMIN";
  const clinicId: string = user.clinicId;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">{user.clinic?.nameUz}</h1>
          <p className="mt-1 text-slate-600">{t("clinic.dashboard")}</p>
        </div>
      </div>
      <ClinicDashboard clinicId={clinicId} />
      {isAdmin && (
        <div className="mt-12">
          <ClinicManagement />
        </div>
      )}
    </div>
  );
}
