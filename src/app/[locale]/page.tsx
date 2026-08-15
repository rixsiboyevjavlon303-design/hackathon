import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";
import { todayStart } from "@/lib/queue";
import { ClinicCard } from "@/components/clinic-card";
import { buttonVariants } from "@/components/ui/button";
import {
  IconClock,
  IconBuilding,
  IconCheckCircle,
  IconBell,
  IconSparkles,
  IconArrowRight,
  IconStethoscope,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const nameKey = `name${locale === "uz" ? "Uz" : locale === "ru" ? "Ru" : "En"}` as
    | "nameUz"
    | "nameRu"
    | "nameEn";

  const [featured, clinicCount, patientCount, todayQueues] = await Promise.all([
    prisma.clinic.findMany({
      where: { active: true },
      take: 6,
      orderBy: { createdAt: "desc" },
      include: { _count: { select: { doctors: true } } },
    }),
    prisma.clinic.count({ where: { active: true } }),
    prisma.user.count({ where: { role: "PATIENT" } }),
    prisma.queue.count({ where: { date: todayStart() } }),
  ]);

  const stats = [
    { value: clinicCount, label: t("landing.heroStatClinics"), icon: <IconBuilding className="size-5" /> },
    { value: patientCount, label: t("landing.heroStatPatients"), icon: <IconStethoscope className="size-5" /> },
    { value: todayQueues, label: t("landing.heroStatQueues"), icon: <IconClock className="size-5" /> },
  ];

  const features = [
    {
      title: t("landing.liveQueueTitle"),
      desc: t("landing.liveQueueDesc"),
      icon: <IconClock className="size-6" />,
    },
    {
      title: t("landing.findClinicTitle"),
      desc: t("landing.findClinicDesc"),
      icon: <IconBuilding className="size-6" />,
    },
    {
      title: t("landing.trackTitle"),
      desc: t("landing.trackDesc"),
      icon: <IconCheckCircle className="size-6" />,
    },
    {
      title: t("landing.notifyTitle"),
      desc: t("landing.notifyDesc"),
      icon: <IconBell className="size-6" />,
    },
  ];

  const steps = [
    {
      title: t("landing.step1Title"),
      desc: t("landing.step1Desc"),
      num: "1",
    },
    {
      title: t("landing.step2Title"),
      desc: t("landing.step2Desc"),
      num: "2",
    },
    {
      title: t("landing.step3Title"),
      desc: t("landing.step3Desc"),
      num: "3",
    },
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-gradient-to-br from-teal-50 via-white to-sky-50">
        <div className="absolute inset-0 bg-grid opacity-70" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
          <div className="mx-auto max-w-3xl animate-fade-in-up text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/80 px-3 py-1 text-xs font-medium text-teal-700">
              <IconSparkles className="size-3.5" />
              {t("brand.tagline")}
            </span>
            <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              {t("landing.heroTitle")}
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
              {t("landing.heroSubtitle")}
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/clinics" className={buttonVariants({ size: "lg", className: "w-full sm:w-auto" })}>
                {t("landing.ctaFindClinic")}
              </Link>
              <Link
                href="/register"
                className={buttonVariants({
                  variant: "outline",
                  size: "lg",
                  className: "w-full sm:w-auto",
                })}
              >
                {t("landing.ctaForPatient")}
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-14 grid max-w-2xl animate-fade-in-up grid-cols-3 gap-4" style={{ animationDelay: "120ms" }}>
            {stats.map((s) => (
              <div
                key={s.label}
                className="rounded-2xl border border-slate-200/80 bg-white/80 p-4 text-center shadow-card backdrop-blur-sm"
              >
                <span className="mx-auto flex size-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
                  {s.icon}
                </span>
                <div className="mt-2 text-2xl font-bold tabular-nums text-slate-900 sm:text-3xl">
                  {s.value}
                </div>
                <div className="mt-1 text-xs text-slate-500 sm:text-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">{t("landing.featuresTitle")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">{t("landing.featuresSubtitle")}</p>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="flex size-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                {f.icon}
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="border-y border-slate-200/60 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900">{t("landing.howTitle")}</h2>
            <p className="mt-2 text-slate-600">{t("landing.howSubtitle")}</p>
          </div>
          <div className="relative mt-12 grid gap-10 sm:grid-cols-3">
            <div className="absolute left-[16.66%] right-[16.66%] top-6 hidden border-t-2 border-dashed border-teal-200 sm:block" aria-hidden />
            {steps.map((s) => (
              <div key={s.num} className="relative rounded-2xl border border-slate-200/80 bg-white p-6 text-center shadow-card">
                <div className="relative mx-auto flex size-12 items-center justify-center rounded-full bg-gradient-to-br from-teal-500 to-teal-700 text-lg font-bold text-white shadow-sm shadow-teal-600/30">
                  {s.num}
                </div>
                <h3 className="mt-4 font-semibold text-slate-900">{s.title}</h3>
                <p className="mt-2 text-sm text-slate-600">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {featured.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">{t("landing.clinicsTitle")}</h2>
              <p className="mt-2 text-slate-600">{t("landing.clinicsSubtitle")}</p>
            </div>
            <Link
              href="/clinics"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "hidden shrink-0 sm:inline-flex",
              })}
            >
              {t("landing.clinicsViewAll")}
              <IconArrowRight className="size-3.5" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((clinic) => (
              <ClinicCard key={clinic.id} clinic={{ ...clinic, name: clinic[nameKey] }} />
            ))}
          </div>
          <div className="mt-6 text-center sm:hidden">
            <Link href="/clinics" className={buttonVariants({ variant: "outline", size: "md" })}>
              {t("landing.clinicsViewAll")}
              <IconArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      )}

      <section className="relative overflow-hidden bg-gradient-to-br from-teal-600 to-teal-800">
        <div className="absolute inset-0 bg-grid-white" aria-hidden />
        <div className="relative mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight text-white">{t("landing.clinicCtaTitle")}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-teal-100">{t("landing.clinicCtaSubtitle")}</p>
          <Link
            href="/clinic/register"
            className={buttonVariants({
              variant: "primary",
              size: "lg",
              className: "mt-8 bg-white !text-teal-700 shadow-lg shadow-teal-900/20 hover:bg-teal-50",
            })}
          >
            {t("landing.clinicCtaButton")}
            <IconArrowRight className="size-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
