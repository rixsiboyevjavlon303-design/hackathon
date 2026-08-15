"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { StatCard } from "@/components/ui/stat-card";
import { StatusBadge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useLocaleSafe } from "@/hooks/use-locale-safe";
import { nextDays } from "@/lib/slot-times";
import {
  IconRefresh,
  IconUsers,
  IconBuilding,
  IconQueue,
  IconCalendarDays,
  IconUser,
} from "@/components/icons";

const DAY_KEYS = nextDays(7);

function dayLabel(key: string, t: (k: string) => string) {
  const [y, m, d] = key.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const today = new Date();
  const isToday =
    date.getFullYear() === today.getFullYear() &&
    date.getMonth() === today.getMonth() &&
    date.getDate() === today.getDate();
  const name = date.toLocaleDateString(undefined, { weekday: "short" });
  return isToday
    ? t("clinicDetail.today")
    : `${name} ${String(d).padStart(2, "0")}.${String(m).padStart(2, "0")}`;
}

type QueueItem = {
  id: string;
  number: number;
  status: string;
  timeSlot: string | null;
  patient: { firstName: string; lastName: string; phone: string };
  doctor: { user: { firstName: string; lastName: string } } | null;
  service: { nameUz: string; nameRu: string; nameEn: string } | null;
};

type PatientVisit = {
  id: string;
  number: number;
  status: string;
  date: string;
  timeSlot: string | null;
  doctor: string;
  service: string;
};

type PatientGroup = {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  totalVisits: number;
  visits: PatientVisit[];
};

type Stats = {
  today: number;
  week: number;
  doctors: number;
  pending: number;
  waiting: number;
  called: number;
  inProgress: number;
  completed: number;
};

const statusKey: Record<string, string> = {
  PENDING: "clinic.pending",
  CONFIRMED: "clinic.confirmed",
  WAITING: "clinic.waiting",
  CALLED: "clinic.called",
  IN_PROGRESS: "clinic.inProgress",
  COMPLETED: "clinic.completed",
  CANCELLED: "patient.cancelled",
  SKIPPED: "patient.skipped",
};

export function ClinicDashboard({ clinicId }: { clinicId: string }) {
  const t = useTranslations();
  const locale = useLocaleSafe();
  const [queues, setQueues] = useState<QueueItem[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [doctors, setDoctors] = useState<{ id: string; name: string }[]>([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState(DAY_KEYS[0]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<"queues" | "patients">("queues");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (doctorId) params.set("doctorId", doctorId);
      params.set("date", date);
      const [queueRes, statsRes, doctorRes] = await Promise.all([
        fetch(`/api/queues/clinic?${params.toString()}`),
        fetch("/api/clinic/stats"),
        fetch("/api/clinic/doctors"),
      ]);
      const [queueJson, statsJson, doctorJson] = await Promise.all([
        queueRes.json(),
        statsRes.json(),
        doctorRes.json(),
      ]);
      if (queueJson.success) setQueues(queueJson.data.queues);
      if (statsJson.success) setStats(statsJson.data.stats);
      if (doctorJson.success) setDoctors(doctorJson.data.doctors);
    } finally {
      setLoading(false);
    }
  }, [doctorId, date]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  async function updateStatus(queueId: string, status: string) {
    const res = await fetch(`/api/queues/${queueId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) load();
  }

  const nextWaiting = useMemo(
    () =>
      queues.find(
        (q) => q.status === "CONFIRMED" || q.status === "WAITING"
      ),
    [queues]
  );

  const queueStats = useMemo(
    () => ({
      pending: queues.filter((q) => q.status === "PENDING").length,
      waiting: queues.filter(
        (q) => q.status === "CONFIRMED" || q.status === "WAITING"
      ).length,
      called: queues.filter((q) => q.status === "CALLED").length,
      inProgress: queues.filter((q) => q.status === "IN_PROGRESS").length,
      completed: queues.filter((q) => q.status === "COMPLETED").length,
      total: queues.length,
    }),
    [queues]
  );

  const dateCards = [
    { label: t("clinic.pending"), value: queueStats.pending },
    { label: t("clinic.waiting"), value: queueStats.waiting },
    { label: t("clinic.called"), value: queueStats.called },
    { label: t("clinic.inProgress"), value: queueStats.inProgress },
    { label: t("clinic.completed"), value: queueStats.completed },
    { label: t("clinic.total"), value: queueStats.total },
  ];

  const serviceName = (sv: QueueItem["service"]) =>
    sv ? (locale === "ru" ? sv.nameRu : locale === "en" ? sv.nameEn : sv.nameUz) : "";

  const formatSlot = (ts: string | null) => (ts ? new Date(ts).toLocaleString() : "");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/board/${clinicId}`}
            target="_blank"
            className={buttonVariants({ variant: "secondary", size: "md" })}
          >
            <IconBuilding className="size-4" />
            {t("clinic.queueBoard")}
          </Link>
          <Button variant="outline" onClick={load}>
            <IconRefresh className="size-4" />
            {t("patient.refresh")}
          </Button>
        </div>
        <div className="w-56">
          <Select value={doctorId} onChange={(e) => setDoctorId(e.target.value)}>
            <option value="">{t("clinic.noDoctor")}</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {DAY_KEYS.map((key) => (
          <button
            key={key}
            onClick={() => setDate(key)}
            className={cn(
              "h-9 rounded-xl px-3 text-sm font-semibold transition-all",
              date === key
                ? "bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            {dayLabel(key, t)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label={t("clinic.statsToday")} value={stats?.today ?? 0} accent="brand" icon={<IconQueue className="size-4.5" />} />
        <StatCard label={t("clinic.statsWeek")} value={stats?.week ?? 0} accent="blue" icon={<IconCalendarDays className="size-4.5" />} />
        <StatCard label={t("clinic.doctors")} value={stats?.doctors ?? 0} accent="amber" icon={<IconUser className="size-4.5" />} />
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {dateCards.map((c) => (
          <div key={c.label} className="rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-card">
            <div className="text-2xl font-bold tabular-nums text-slate-900">{c.value}</div>
            <div className="mt-1 text-xs text-slate-500">{c.label}</div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-white shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex gap-1.5">
            <button
              onClick={() => setView("queues")}
              className={cn(
                "h-9 rounded-lg px-3 text-sm font-semibold transition-all",
                view === "queues"
                  ? "bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {t("clinic.queues")}
            </button>
            <button
              onClick={() => setView("patients")}
              className={cn(
                "h-9 rounded-lg px-3 text-sm font-semibold transition-all",
                view === "patients"
                  ? "bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              <span className="inline-flex items-center gap-1.5">
                <IconUsers className="size-4" />
                {t("clinic.patients")}
              </span>
            </button>
          </div>
          {view === "queues" && date === DAY_KEYS[0] && nextWaiting && (
            <Button size="sm" onClick={() => updateStatus(nextWaiting.id, "CALLED")}>
              {t("clinic.callNext")} #{nextWaiting.number}
            </Button>
          )}
        </div>

        {view === "queues" && (
          <>
            {loading ? (
              <div className="grid gap-3 p-5 sm:grid-cols-2">
                <SkeletonCard />
                <SkeletonCard />
              </div>
            ) : queues.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  icon={<IconQueue className="size-6" />}
                  title={t("clinic.emptyQueue")}
                />
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {queues.map((q) => (
                  <li key={q.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-lg font-bold tabular-nums text-teal-700">
                      {q.number}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {q.patient.lastName} {q.patient.firstName}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {q.doctor
                          ? `${q.doctor.user.firstName} ${q.doctor.user.lastName}`
                          : t("clinic.noDoctor")}
                        {q.service ? ` · ${serviceName(q.service)}` : ""}
                      </p>
                      {q.timeSlot && (
                        <p className="text-xs font-medium text-slate-600">{formatSlot(q.timeSlot)}</p>
                      )}
                    </div>
                    <StatusBadge
                      status={q.status}
                      label={t(statusKey[q.status] ?? "clinic.waiting")}
                    />
                    <div className="flex gap-1.5">
                      {q.status === "PENDING" && (
                        <>
                          <Button size="sm" onClick={() => updateStatus(q.id, "CONFIRMED")}>
                            {t("clinic.confirm")}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => updateStatus(q.id, "CANCELLED")}>
                            {t("clinic.cancel")}
                          </Button>
                        </>
                      )}
                      {q.status === "WAITING" && (
                        <Button size="sm" variant="outline" onClick={() => updateStatus(q.id, "CALLED")}>
                          {t("clinic.call")}
                        </Button>
                      )}
                      {(q.status === "CONFIRMED" || q.status === "WAITING") && (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => updateStatus(q.id, "CANCELLED")}>
                            {t("clinic.cancel")}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => updateStatus(q.id, "SKIPPED")}>
                            {t("clinic.skip")}
                          </Button>
                        </>
                      )}
                      {q.status === "CALLED" && (
                        <>
                          <Button size="sm" onClick={() => updateStatus(q.id, "IN_PROGRESS")}>
                            {t("clinic.start")}
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => updateStatus(q.id, "SKIPPED")}>
                            {t("clinic.noShow")}
                          </Button>
                        </>
                      )}
                      {q.status === "IN_PROGRESS" && (
                        <Button size="sm" onClick={() => updateStatus(q.id, "COMPLETED")}>
                          {t("clinic.complete")}
                        </Button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}

        {view === "patients" && <PatientsPanel />}
      </div>
    </div>
  );
}

function PatientsPanel() {
  const t = useTranslations();
  const [patients, setPatients] = useState<PatientGroup[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);
    fetch("/api/clinic/patients")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setPatients(j.data.patients);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-5">
        <SkeletonCard />
      </div>
    );
  }

  if (patients.length === 0) {
    return (
      <div className="p-5">
        <EmptyState icon={<IconUsers className="size-6" />} title={t("clinic.noPatients")} />
      </div>
    );
  }

  return (
    <div className="divide-y divide-slate-100">
      {patients.map((p) => (
        <div key={p.id} className="px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <Avatar name={`${p.firstName} ${p.lastName}`} size="sm" />
              <p className="text-sm font-semibold text-slate-800">
                {p.lastName} {p.firstName}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              {p.phone && <span>{p.phone}</span>}
              <span className="rounded-full bg-teal-50 px-2.5 py-0.5 font-medium text-teal-700">
                {t("clinic.visits")}: {p.totalVisits}
              </span>
            </div>
          </div>
          {p.visits.length > 0 && (
            <ul className="mt-2 space-y-1">
              {p.visits.slice(0, 5).map((v) => (
                <li key={v.id} className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                  <span className="font-medium text-slate-700">
                    {new Date(v.date).toLocaleDateString()}
                  </span>
                  {v.timeSlot && <span className="text-slate-500">{new Date(v.timeSlot).toLocaleTimeString()}</span>}
                  <span className="rounded bg-slate-100 px-1.5 py-0.5 font-medium text-slate-600">#{v.number}</span>
                  {v.doctor && <span>{v.doctor}</span>}
                  {v.service && <span>· {v.service}</span>}
                </li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
