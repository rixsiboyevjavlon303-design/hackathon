"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { EmptyState } from "@/components/ui/empty-state";
import { SkeletonCard } from "@/components/ui/skeleton";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { useLocaleSafe } from "@/hooks/use-locale-safe";
import { nextDays } from "@/lib/slot-times";
import {
  IconBuilding,
  IconStethoscope,
  IconRefresh,
  IconCalendarDays,
  IconX,
  IconUser,
  IconQueue,
} from "@/components/icons";

type QueueItem = {
  id: string;
  number: number;
  status: string;
  date: string;
  timeSlot: string | null;
  window: string | null;
  doctorId: string | null;
  createdAt: string;
  clinic: { id: string; nameUz: string; nameRu: string; nameEn: string; slug: string };
  doctor: { user: { firstName: string; lastName: string } } | null;
  service: { id: string; nameUz: string; nameRu: string; nameEn: string } | null;
  peopleAhead?: number;
};

type Data = { activeQueue: QueueItem | null; queues: QueueItem[] };

const statusKey: Record<string, string> = {
  PENDING: "patient.pending",
  CONFIRMED: "patient.confirmed",
  WAITING: "patient.waiting",
  CALLED: "patient.called",
  IN_PROGRESS: "patient.inProgress",
  COMPLETED: "patient.completed",
  CANCELLED: "patient.cancelled",
  SKIPPED: "patient.skipped",
};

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

export function PatientDashboard() {
  const t = useTranslations();
  const locale = useLocaleSafe();
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const [reschedule, setReschedule] = useState(false);
  const [date, setDate] = useState(DAY_KEYS[0]);
  const [slots, setSlots] = useState<string[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [rescheduleError, setRescheduleError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/queues/mine");
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(true);
        return;
      }
      setData(json.data as Data);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, [load]);

  const active = data?.activeQueue ?? null;

  useEffect(() => {
    if (!reschedule || !active?.doctorId) return;
    fetch(`/api/doctors/${active.doctorId}/slots?date=${date}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setSlots(j.data.slots);
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [reschedule, active?.doctorId, date]);

  async function cancelQueue(id: string) {
    if (!confirm(t("patient.cancelConfirm"))) return;
    const res = await fetch(`/api/queues/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });
    if (res.ok) {
      setReschedule(false);
      load();
    }
  }

  async function rescheduleQueue(time: string) {
    if (!active) return;
    setSaving(true);
    setRescheduleError("");
    const res = await fetch(`/api/queues/${active.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ timeSlot: `${date}T${time}:00` }),
    });
    const json = await res.json();
    setSaving(false);
    if (res.ok && json.success) {
      setReschedule(false);
      load();
    } else {
      setRescheduleError(t("queue.slotNotAvailable"));
    }
  }

  if (loading) {
    return (
      <div className="space-y-8">
        <div className="flex justify-end">
          <SkeletonCard className="w-28 p-0" />
        </div>
        <SkeletonCard className="h-56" />
        <div className="grid gap-3 sm:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <Alert variant="error">{t("errors.server")}</Alert>
        <Button onClick={load} variant="outline">
          <IconRefresh className="size-4" />
          {t("common.tryAgain")}
        </Button>
      </div>
    );
  }

  const history = data?.queues ?? [];

  const clinicName = (c: QueueItem["clinic"]) =>
    locale === "ru" ? c.nameRu : locale === "en" ? c.nameEn : c.nameUz;

  const serviceName = (s: QueueItem["service"]) =>
    s ? (locale === "ru" ? s.nameRu : locale === "en" ? s.nameEn : s.nameUz) : "";

  const formatSlot = (ts: string | null) =>
    ts ? new Date(ts).toLocaleString() : "";

  return (
    <div className="space-y-8">
      <div className="flex justify-end">
        <Link
          href="/profile"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:bg-slate-50"
        >
          <IconUser className="size-4 text-slate-400" />
          {t("profile.title")}
        </Link>
      </div>

      {active ? (
        <div className="relative overflow-hidden rounded-3xl border border-teal-200/80 bg-gradient-to-br from-teal-50 via-white to-emerald-50 p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-slate-500">{t("patient.activeQueue")}</p>
              <div className="mt-1 text-6xl font-black tabular-nums tracking-tight text-teal-700 sm:text-7xl">
                {active.number}
              </div>
              {active.timeSlot && (
                <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                  <IconCalendarDays className="size-4 text-slate-400" />
                  {formatSlot(active.timeSlot)}
                  {active.window ? ` (${t("patient.window")}: ${active.window})` : ""}
                </p>
              )}
              {typeof active.peopleAhead === "number" && active.status !== "PENDING" && (
                <p className="mt-2 text-sm text-slate-600">
                  {t("patient.peopleBefore")}: <b className="text-slate-900">{active.peopleAhead}</b>
                </p>
              )}
            </div>
            <StatusBadge
              status={active.status}
              label={t(statusKey[active.status] ?? "patient.waiting")}
            />
          </div>
          <div className="mt-5 space-y-1.5 text-sm text-slate-600">
            <p className="flex items-center gap-2">
              <IconBuilding className="size-4 shrink-0 text-slate-400" />
              <b>{t("patient.clinic")}:</b> {clinicName(active.clinic)}
            </p>
            {active.doctor && (
              <p className="flex items-center gap-2">
                <IconStethoscope className="size-4 shrink-0 text-slate-400" />
                <b>{t("patient.doctor")}:</b> {active.doctor.user.firstName} {active.doctor.user.lastName}
              </p>
            )}
            {active.service && (
              <p className="flex items-center gap-2">
                <IconQueue className="size-4 shrink-0 text-slate-400" />
                <b>{t("patient.service")}:</b> {serviceName(active.service)}
              </p>
            )}
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => load()}>
              <IconRefresh className="size-4" />
              {t("patient.refresh")}
            </Button>
            {active.doctorId && active.status !== "CALLED" && active.status !== "IN_PROGRESS" && (
              <Button
                variant="outline"
                onClick={() => {
                  setReschedule((v) => !v);
                  setSlotsLoading(true);
                  setSlots([]);
                }}
              >
                <IconCalendarDays className="size-4" />
                {t("patient.reschedule")}
              </Button>
            )}
            <Button variant="danger" onClick={() => cancelQueue(active.id)}>
              <IconX className="size-4" />
              {t("patient.cancelQueue")}
            </Button>
          </div>

          {reschedule && (
            <div className="mt-6 animate-fade-in-up rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
              <p className="text-sm font-semibold text-slate-700">{t("patient.selectNewTime")}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {DAY_KEYS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setDate(key);
                      setSlotsLoading(true);
                      setSlots([]);
                    }}
                    className={cn(
                      "h-9 rounded-xl border px-3 text-xs font-semibold transition-all",
                      date === key
                        ? "border-teal-600 bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                        : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
                    )}
                  >
                    {dayLabel(key, t)}
                  </button>
                ))}
              </div>
              <div className="mt-3">
                {slotsLoading ? (
                  <div className="h-16 animate-pulse rounded-xl bg-slate-100" />
                ) : slots.length === 0 ? (
                  <p className="text-sm text-slate-500">{t("clinicDetail.noSlots")}</p>
                ) : (
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {slots.map((s) => (
                      <button
                        key={s}
                        type="button"
                        disabled={saving}
                        onClick={() => rescheduleQueue(s)}
                        className="h-10 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 transition-colors hover:border-teal-500 hover:bg-teal-50 disabled:opacity-60"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
                {rescheduleError && <p className="mt-2 text-sm text-red-600">{rescheduleError}</p>}
              </div>
            </div>
          )}
        </div>
      ) : (
        <EmptyState
          icon={<IconQueue className="size-6" />}
          title={t("patient.noActiveQueue")}
          description={t("patient.noActiveQueueDesc")}
          action={
            <Link href="/clinics" className="inline-flex h-10 items-center gap-2 rounded-xl bg-teal-600 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-teal-700">
              {t("patient.findClinic")}
            </Link>
          }
        />
      )}

      <div>
        <h2 className="text-lg font-bold tracking-tight text-slate-900">{t("patient.myQueues")}</h2>
        {history.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">{t("patient.noQueues")}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {history.map((q) => (
              <li
                key={q.id}
                className="flex flex-wrap items-center gap-4 rounded-2xl border border-slate-200/80 bg-white px-4 py-3.5 shadow-card transition-all hover:shadow-card-hover"
              >
                <div className="w-12 text-center">
                  <div className="text-2xl font-bold tabular-nums text-slate-800">{q.number}</div>
                </div>
                <Avatar name={clinicName(q.clinic)} size="md" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-800">{clinicName(q.clinic)}</p>
                  <p className="text-xs text-slate-500">
                    {q.doctor ? `${q.doctor.user.firstName} ${q.doctor.user.lastName}` : t("clinic.noDoctor")}
                    {q.service ? ` · ${serviceName(q.service)}` : ""}
                  </p>
                  {q.timeSlot && (
                    <p className="text-xs font-medium text-slate-600">{formatSlot(q.timeSlot)}</p>
                  )}
                </div>
                <StatusBadge
                  status={q.status}
                  label={t(statusKey[q.status] ?? "patient.waiting")}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
