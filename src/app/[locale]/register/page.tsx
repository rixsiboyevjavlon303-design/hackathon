import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth-shell";
import { PatientRegisterForm } from "@/components/forms/patient-register-form";
import { Link } from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export default async function RegisterPage({ params }: PageProps<"/[locale]/register">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <AuthShell
      title={t("auth.patientRegisterTitle")}
      subtitle={t("auth.subtitlePatient")}
      footer={
        <>
          {t("auth.haveAccount")}{" "}
          <Link href="/login" className="font-medium text-teal-600 hover:underline">
            {t("nav.login")}
          </Link>
        </>
      }
    >
      <PatientRegisterForm />
    </AuthShell>
  );
}
