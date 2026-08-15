import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuthShell } from "@/components/auth-shell";
import { PatientLoginForm } from "@/components/forms/patient-login-form";
import { Link } from "@/i18n/navigation";

export const dynamic = "force-dynamic";

export default async function LoginPage({ params }: PageProps<"/[locale]/login">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <AuthShell
      title={t("auth.patientLoginTitle")}
      subtitle={t("auth.subtitlePatient")}
      footer={
        <>
          {t("auth.noAccount")}{" "}
          <Link href="/register" className="font-medium text-teal-600 hover:underline">
            {t("auth.registerNow")}
          </Link>
        </>
      }
    >
      <PatientLoginForm />
    </AuthShell>
  );
}
