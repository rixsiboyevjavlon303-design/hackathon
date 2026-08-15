import { getTranslations, setRequestLocale } from "next-intl/server";
import { redirect } from "@/i18n/navigation";
import { getSession } from "@/lib/session";
import { ProfileForm } from "@/components/profile-form";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ params }: PageProps<"/[locale]/profile">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const user = await getSession();
  if (!user) {
    redirect({ href: "/login", locale });
    return;
  }
  if (user.role !== "PATIENT") {
    redirect({ href: "/clinic/dashboard", locale });
    return;
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{t("profile.title")}</h1>
        <p className="mt-1 text-slate-600">{t("profile.subtitle")}</p>
      </div>
      <ProfileForm />
    </div>
  );
}
