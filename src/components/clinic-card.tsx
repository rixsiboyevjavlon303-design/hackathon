import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  IconClock,
  IconStar,
  IconMapPin,
  IconArrowRight,
  IconStethoscope,
} from "@/components/icons";

type ClinicCardProps = {
  clinic: {
    id: string;
    name: string;
    type: string;
    district: string;
    address: string;
    phone: string;
    workingHours: string;
    rating: number;
    _count?: { doctors?: number; services?: number };
  };
};

const typeStyles: Record<string, string> = {
  HOSPITAL: "bg-red-50 text-red-700 ring-red-600/20",
  POLYCLINIC: "bg-teal-50 text-teal-700 ring-teal-600/20",
  PRIVATE_CLINIC: "bg-sky-50 text-sky-700 ring-sky-600/20",
};

export async function ClinicCard({ clinic }: ClinicCardProps) {
  const t = await getTranslations();

  const typeLabel =
    clinic.type === "HOSPITAL"
      ? t("clinics.hospital")
      : clinic.type === "PRIVATE_CLINIC"
      ? t("clinics.privateClinic")
      : t("clinics.polyclinic");

  return (
    <Card className="group flex flex-col p-5 transition-all hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg font-semibold tracking-tight text-slate-900">{clinic.name}</h3>
        <Badge className={typeStyles[clinic.type] ?? typeStyles.POLYCLINIC}>
          {typeLabel}
        </Badge>
      </div>

      <p className="mt-2 flex items-start gap-1.5 text-sm text-slate-600">
        <IconMapPin className="mt-0.5 size-4 shrink-0 text-slate-400" />
        {clinic.address}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <IconClock className="size-4 text-slate-400" />
          {clinic.workingHours}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <IconStar className="size-4 text-amber-400" />
          <span className="font-medium text-slate-700">{clinic.rating}</span>
        </span>
        {clinic._count && clinic._count.doctors ? (
          <span className="inline-flex items-center gap-1.5">
            <IconStethoscope className="size-4 text-slate-400" />
            {clinic._count.doctors} {t("clinicDetail.doctors").toLowerCase()}
          </span>
        ) : null}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
        <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {clinic.district}
        </span>
        <Link
          href={`/clinics/${clinic.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 transition-all hover:bg-teal-600 hover:text-white"
        >
          {t("clinics.view")}
          <IconArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </Card>
  );
}
