import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { QueueForm } from "@/components/queue-form";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import {
  IconStar,
  IconClock,
  IconMapPin,
  IconPhone,
  IconBriefcase,
  IconDoor,
} from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function ClinicDetailPage({
  params,
}: PageProps<"/[locale]/clinics/[id]">) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const clinic = await prisma.clinic.findUnique({
    where: { id },
    include: {
      doctors: {
        include: {
          user: { select: { firstName: true, lastName: true } },
          schedules: { where: { active: true } },
          department: true,
        },
        orderBy: { createdAt: "asc" },
      },
      services: { where: { active: true }, orderBy: { createdAt: "asc" } },
      schedules: {
        include: {
          doctor: {
            include: { user: { select: { firstName: true, lastName: true } } },
          },
        },
        orderBy: [{ dayOfWeek: "asc" }, { startTime: "asc" }],
      },
      departments: { where: { active: true }, orderBy: { nameUz: "asc" } },
    },
  });

  if (!clinic) notFound();

  const s = (uz: string, ru: string, en: string) =>
    locale === "ru" ? ru : locale === "en" ? en : uz;

  const typeBadge =
    clinic.type === "HOSPITAL"
      ? "bg-red-50 text-red-700 ring-red-600/20"
      : clinic.type === "PRIVATE_CLINIC"
      ? "bg-sky-50 text-sky-700 ring-sky-600/20"
      : "bg-teal-50 text-teal-700 ring-teal-600/20";

  const typeLabel =
    clinic.type === "HOSPITAL"
      ? t("clinics.hospital")
      : clinic.type === "PRIVATE_CLINIC"
      ? t("clinics.privateClinic")
      : t("clinics.polyclinic");

  const doctorName = (d: (typeof clinic.doctors)[number]) =>
    `${d.user.lastName} ${d.user.firstName}`;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {s(clinic.nameUz, clinic.nameRu, clinic.nameEn)}
              </h1>
              <Badge className={typeBadge}>{typeLabel}</Badge>
            </div>
            <p className="mt-2 flex items-center gap-1.5 text-slate-600">
              <IconMapPin className="size-4 shrink-0 text-slate-400" />
              {clinic.address}
            </p>
          </div>
          <div className="flex items-center gap-5 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <IconStar className="size-5 text-amber-400" />
              <span className="font-semibold text-slate-700">{clinic.rating}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <IconClock className="size-5 text-teal-600" />
              {clinic.workingHours}
            </span>
          </div>
        </div>

        {clinic.descriptionUz && (
          <p className="mt-5 max-w-3xl leading-relaxed text-slate-600">
            {s(clinic.descriptionUz, clinic.descriptionRu ?? "", clinic.descriptionEn ?? "")}
          </p>
        )}

        <div className="mt-6 grid gap-3 border-t border-slate-100 pt-6 sm:grid-cols-3">
          {[
            { label: t("clinicDetail.address"), value: clinic.address, icon: IconMapPin },
            { label: t("clinicDetail.workingHours"), value: clinic.workingHours, icon: IconClock },
            { label: t("clinicDetail.phone"), value: clinic.phone, icon: IconPhone },
          ].map((info) => (
            <div key={info.label} className="flex items-start gap-3 rounded-xl bg-slate-50 p-4 text-sm">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-teal-600 shadow-sm">
                <info.icon className="size-4" />
              </span>
              <div className="min-w-0">
                <div className="font-medium text-slate-900">{info.label}</div>
                <div className="mt-0.5 truncate text-slate-600">{info.value}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-8">
          {clinic.departments.length > 0 && (
            <section>
              <h2 className="text-xl font-bold text-slate-900">{t("clinicDetail.departments")}</h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {clinic.departments.map((dep) => (
                  <span
                    key={dep.id}
                    className="rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-sm font-medium text-teal-800"
                  >
                    {s(dep.nameUz, dep.nameRu, dep.nameEn)}
                  </span>
                ))}
              </div>
            </section>
          )}

          <section>
            <h2 className="text-xl font-bold text-slate-900">{t("clinicDetail.doctors")}</h2>
            {clinic.doctors.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">{t("clinicDetail.noDoctors")}</p>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {clinic.doctors.map((d) => (
                  <div
                    key={d.id}
                    className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
                  >
                    <div className="flex items-start gap-3">
                      <Avatar name={doctorName(d)} size="lg" />
                      <div className="min-w-0">
                        <div className="font-semibold tracking-tight text-slate-900">{doctorName(d)}</div>
                        <div className="mt-0.5 text-sm font-medium text-teal-700">
                          {s(d.specialtyUz, d.specialtyRu, d.specialtyEn)}
                        </div>
                        {d.department && (
                          <div className="mt-0.5 text-xs text-slate-500">
                            {s(d.department.nameUz, d.department.nameRu, d.department.nameEn)}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1.5">
                        <IconBriefcase className="size-4 text-slate-400" />
                        {d.experience} {t("clinicDetail.experience")}
                      </span>
                      {d.room && (
                        <span className="inline-flex items-center gap-1.5">
                          <IconDoor className="size-4 text-slate-400" />
                          {t("clinicDetail.room")}: {d.room}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">{t("clinicDetail.services")}</h2>
            {clinic.services.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">{t("clinics.empty")}</p>
            ) : (
              <div className="mt-4 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white shadow-sm">
                {clinic.services.map((sv) => (
                  <div key={sv.id} className="flex items-center justify-between gap-4 p-4">
                    <div>
                      <div className="font-medium text-slate-900">
                        {s(sv.nameUz, sv.nameRu, sv.nameEn)}
                      </div>
                      {sv.doctorId && (
                        <div className="mt-0.5 text-xs text-slate-500">
                          {clinic.doctors.find((d) => d.id === sv.doctorId)
                            ? doctorName(clinic.doctors.find((d) => d.id === sv.doctorId)!)
                            : ""}
                        </div>
                      )}
                    </div>
                    <div className="text-right text-sm">
                      <div className="text-slate-700">
                        {sv.duration} {t("common.minutes")}
                      </div>
                      {sv.price ? (
                        <div className="text-teal-700">{sv.price.toLocaleString()} {t("common.sum")}</div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="text-xl font-bold text-slate-900">{t("clinicDetail.schedule")}</h2>
            {clinic.schedules.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">{t("clinic.noSchedule")}</p>
            ) : (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100 bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
                      <th className="px-4 py-3 font-medium">{t("clinic.days.1")}–{t("clinic.days.6")}</th>
                      <th className="px-4 py-3 font-medium">{t("clinicDetail.doctors")}</th>
                      <th className="px-4 py-3 font-medium">{t("clinic.schedules")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {clinic.schedules.map((sc) => (
                      <tr key={sc.id}>
                        <td className="px-4 py-3 text-slate-700">
                          {t(`clinic.days.${sc.dayOfWeek}`)}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {sc.doctor
                            ? `${sc.doctor.user.lastName} ${sc.doctor.user.firstName}`
                            : ""}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {sc.startTime} – {sc.endTime}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <aside>
          <QueueForm
            clinic={{
              id: clinic.id,
              name: s(clinic.nameUz, clinic.nameRu, clinic.nameEn),
            }}
            doctors={clinic.doctors.map((d) => ({
              id: d.id,
              name: doctorName(d),
              specialty: s(d.specialtyUz, d.specialtyRu, d.specialtyEn),
              room: d.room,
            }))}
            services={clinic.services.map((sv) => ({
              id: sv.id,
              name: s(sv.nameUz, sv.nameRu, sv.nameEn),
              doctorId: sv.doctorId,
            }))}
          />
        </aside>
      </div>
    </div>
  );
}
