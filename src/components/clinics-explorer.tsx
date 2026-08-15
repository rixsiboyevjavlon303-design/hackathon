"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Badge } from "@/components/ui/badge";
import { SkeletonCard } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/ui/empty-state";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useLocaleSafe } from "@/hooks/use-locale-safe";
import {
  IconClock,
  IconStar,
  IconMapPin,
  IconArrowRight,
  IconSearch,
  IconBuilding,
  IconStethoscope,
  IconFilter,
} from "@/components/icons";

type Clinic = {
  id: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
  type: string;
  district: string;
  address: string;
  phone: string;
  workingHours: string;
  rating: number;
  _count?: { doctors?: number; services?: number };
};

type Department = {
  id: string;
  clinicId: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
};

const typeStyles: Record<string, string> = {
  HOSPITAL: "bg-red-50 text-red-700 ring-red-600/20",
  POLYCLINIC: "bg-teal-50 text-teal-700 ring-teal-600/20",
  PRIVATE_CLINIC: "bg-sky-50 text-sky-700 ring-sky-600/20",
};

const inputClass =
  "h-10 w-full rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 shadow-sm transition-colors placeholder:text-slate-400 focus:border-teal-500 focus:outline-none focus:ring-4 focus:ring-teal-500/10";

export function ClinicsExplorer() {
  const t = useTranslations();
  const locale = useLocaleSafe();

  const [clinics, setClinics] = useState<Clinic[]>([]);
  const [districts, setDistricts] = useState<string[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [search, setSearch] = useState("");
  const [district, setDistrict] = useState("");
  const [type, setType] = useState("");
  const [department, setDepartment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/clinics/districts").then((r) => r.json()),
      fetch("/api/departments").then((r) => r.json()),
    ])
      .then(([d, deps]) => {
        if (d.success) setDistricts(d.data.districts);
        if (deps.success) setDepartments(deps.data.departments);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (district) params.set("district", district);
    if (type) params.set("type", type);
    if (department) params.set("department", department);

    fetch(`/api/clinics?${params.toString()}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setClinics(j.data.clinics);
      })
      .finally(() => setLoading(false));
  }, [search, district, type, department]);

  const nameOf = (c: Clinic) =>
    locale === "ru" ? c.nameRu : locale === "en" ? c.nameEn : c.nameUz;

  const depName = (d: Department) =>
    locale === "ru" ? d.nameRu : locale === "en" ? d.nameEn : d.nameUz;

  const typeLabel = (c: Clinic) =>
    c.type === "HOSPITAL"
      ? t("clinics.hospital")
      : c.type === "PRIVATE_CLINIC"
      ? t("clinics.privateClinic")
      : t("clinics.polyclinic");

  const filterCard = "rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card";

  return (
    <div className="grid gap-8 lg:grid-cols-[280px_1fr]">
      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <div className={filterCard}>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <IconFilter className="size-4 text-slate-400" />
            <label htmlFor="clinic-search">{t("clinics.searchPlaceholder")}</label>
          </div>
          <div className="relative mt-2.5">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
            <input
              id="clinic-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t("clinics.searchPlaceholder")}
              className={cn(inputClass, "pl-9")}
            />
          </div>
        </div>

        <div className={filterCard}>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <IconMapPin className="size-4 text-slate-400" />
            <label htmlFor="clinic-district">{t("clinics.district")}</label>
          </div>
          <select
            id="clinic-district"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className={cn(inputClass, "mt-2.5")}
          >
            <option value="">{t("clinics.allDistricts")}</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        <div className={filterCard}>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <IconStethoscope className="size-4 text-slate-400" />
            <label htmlFor="clinic-department">{t("clinics.department")}</label>
          </div>
          <select
            id="clinic-department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className={cn(inputClass, "mt-2.5")}
          >
            <option value="">{t("clinics.allDepartments")}</option>
            {departments.map((d) => (
              <option key={d.id} value={d.id}>{depName(d)}</option>
            ))}
          </select>
        </div>

        <div className={filterCard}>
          <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
            <IconBuilding className="size-4 text-slate-400" />
            <label htmlFor="clinic-type">{t("clinics.type")}</label>
          </div>
          <select
            id="clinic-type"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className={cn(inputClass, "mt-2.5")}
          >
            <option value="">{t("clinics.allTypes")}</option>
            <option value="HOSPITAL">{t("clinics.hospital")}</option>
            <option value="POLYCLINIC">{t("clinics.polyclinic")}</option>
            <option value="PRIVATE_CLINIC">{t("clinics.privateClinic")}</option>
          </select>
        </div>
      </aside>

      <div>
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : clinics.length === 0 ? (
          <EmptyState
            icon={<IconBuilding className="size-6" />}
            title={t("clinics.emptyTitle")}
            description={t("clinics.empty")}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2">
            {clinics.map((c) => (
              <Card
                key={c.id}
                className="group flex flex-col p-5 transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
              >
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold tracking-tight text-slate-900">{nameOf(c)}</h3>
                  <Badge className={typeStyles[c.type] ?? typeStyles.POLYCLINIC}>
                    {typeLabel(c)}
                  </Badge>
                </div>
                <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
                  <IconMapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
                  {c.address}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <IconClock className="size-4 text-slate-400" />
                    {c.workingHours}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <IconStar className="size-4 text-amber-400" />
                    <span className="font-medium text-slate-700">{c.rating}</span>
                  </span>
                  {c._count && c._count.doctors ? (
                    <span className="inline-flex items-center gap-1.5">
                      <IconStethoscope className="size-4 text-slate-400" />
                      {c._count.doctors} {t("clinicDetail.doctors").toLowerCase()}
                    </span>
                  ) : null}
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                    {c.district}
                  </span>
                  <Link
                    href={`/clinics/${c.id}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition-all hover:bg-teal-600 hover:text-white"
                  >
                    {t("clinics.view")}
                    <IconArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
