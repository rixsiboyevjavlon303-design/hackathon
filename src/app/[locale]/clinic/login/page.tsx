import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth-shell";
import { ClinicLoginForm } from "@/components/forms/clinic-login-form";
import { Link } from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export default async function ClinicLoginPage({ params }: PageProps<"/[locale]/clinic/login">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <AuthShell
      title={t("auth.clinicLoginTitle")}
      subtitle={t("auth.clinicLoginSubtitle")}
      footer={
        <>
          {t("auth.noClinicAccount")}{" "}
          <Link href="/clinic/register" className="font-medium text-teal-600 hover:underline">
            {t("auth.registerNow")}
          </Link>
          <span className="mx-2 text-slate-300">|</span>
          <Link href="/login" className="font-medium text-slate-500 hover:underline">
            {t("nav.patientLogin")}
          </Link>
        </>
      }
    >
      <ClinicLoginForm />
    </AuthShell>
  );
}
