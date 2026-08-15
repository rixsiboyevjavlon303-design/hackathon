import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth-shell";
import { ClinicRegisterForm } from "@/components/forms/clinic-register-form";
import { Link } from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export default async function ClinicRegisterPage({ params }: PageProps<"/[locale]/clinic/register">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <AuthShell
      title={t("auth.clinicRegisterTitle")}
      subtitle={t("auth.clinicRegisterSubtitle")}
      footer={
        <>
          {t("auth.hasClinicAccount")}{" "}
          <Link href="/clinic/login" className="font-medium text-teal-600 hover:underline">
            {t("nav.login")}
          </Link>
        </>
      }
    >
      <ClinicRegisterForm />
    </AuthShell>
  );
}
