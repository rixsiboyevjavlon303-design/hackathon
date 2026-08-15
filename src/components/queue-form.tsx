"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { Select } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { IconCheckCircle, IconArrowRight } from "@/components/icons";
import { useAuthStore } from "@/store/auth";
import { nextDays } from "@/lib/slot-times";

type QueueFormProps = {
  clinic: { id: string; name: string };
  doctors: { id: string; name: string; specialty: string; room?: string | null }[];
  services: { id: string; name: string; doctorId?: string | null }[];
};

type Status = "idle" | "submitting" | "done" | "error";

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

export function QueueForm({ clinic, doctors, services }: QueueFormProps) {
  const t = useTranslations();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  const [doctorId, setDoctorId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [date, setDate] = useState(DAY_KEYS[0]);
  const [slots, setSlots] = useState<string[]>([]);
  const [time, setTime] = useState("");
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<{
    number: number;
    timeSlot: string | null;
    window?: string | null;
  } | null>(null);
  const [error, setError] = useState("");

  const filteredServices = useMemo(
    () => services.filter((sv) => !doctorId || sv.doctorId === doctorId || sv.doctorId === null),
    [services, doctorId]
  );

  useEffect(() => {
    if (!doctorId) return;
    fetch(`/api/doctors/${doctorId}/slots?date=${date}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setSlots(j.data.slots);
      })
      .catch(() => setSlots([]))
      .finally(() => setSlotsLoading(false));
  }, [doctorId, date]);

  function onDoctorChange(value: string) {
    setDoctorId(value);
    setServiceId("");
    setDate(DAY_KEYS[0]);
    setSlots([]);
    setTime("");
    setSlotsLoading(true);
  }

  async function submit() {
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/queues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clinicId: clinic.id,
          doctorId: doctorId || "",
          serviceId: serviceId || "",
          timeSlot: time ? `${date}T${time}:00` : "",
        }),
      });
      const json = await res.json();

      if (res.status === 401) {
        router.push("/login");
        return;
      }

      if (!res.ok || !json.success) {
        const msg = json.message as string;
        const map: Record<string, string> = {
          "You already have an active queue": "queue.alreadyActive",
          "Clinic not found": "queue.clinicNotFound",
          "Doctor not found": "queue.doctorNotFound",
          "Slots: time slot required": "queue.slotRequired",
          "Slots: slot not available": "queue.slotNotAvailable",
          "Slots: invalid time": "queue.slotInvalid",
        };
        setError(map[msg] ?? "errors.server");
        setStatus("error");
        return;
      }

      setResult({
        number: json.data.queue.number,
        timeSlot: json.data.queue.timeSlot,
        window: json.data.queue.window,
      });
      setStatus("done");
    } catch {
      setError("errors.network");
      setStatus("error");
    }
  }

  if (status === "done" && result) {
    return (
      <div className="animate-fade-in-up rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50 to-teal-50 p-8 text-center shadow-card">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <IconCheckCircle className="size-7" />
        </span>
        <div className="mt-4 text-sm font-semibold text-emerald-700">{t("clinicDetail.yourNumber")}</div>
        <div className="mt-1 text-7xl font-black tabular-nums tracking-tight text-teal-700">
          {result.number}
        </div>
        {result.timeSlot && (
          <div className="mt-3 text-sm font-medium text-slate-700">
            {new Date(result.timeSlot).toLocaleString()}
          </div>
        )}
        {result.window && (
          <div className="mt-1 text-sm text-slate-600">
            {t("patient.window")}: {result.window}
          </div>
        )}
        <div className="mt-6">
          <Link href="/dashboard" className={buttonVariants({ size: "lg", className: "w-full" })}>
            {t("nav.dashboard")}
            <IconArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <Card className="lg:sticky lg:top-24">
      <CardHeader>
        <CardTitle>{t("clinicDetail.onlineQueue")}</CardTitle>
        <CardDescription>{t("clinicDetail.onlineQueueDesc")}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <Select
            label={t("clinicDetail.selectDoctor")}
            value={doctorId}
            onChange={(e) => onDoctorChange(e.target.value)}
          >
            <option value="">{t("clinic.noDoctor")}</option>
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} — {d.specialty}
              </option>
            ))}
          </Select>

          {doctorId && (
            <>
              <div>
                <label className="text-sm font-medium text-slate-700">{t("clinicDetail.selectDate")}</label>
                <div className="mt-2 flex flex-wrap gap-2">
                  {DAY_KEYS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setDate(key);
                        setSlotsLoading(true);
                      }}
                      className={cn(
                        "h-10 rounded-xl border px-3 text-xs font-semibold transition-all",
                        date === key
                          ? "border-teal-600 bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                          : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
                      )}
                    >
                      {dayLabel(key, t)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700">{t("clinicDetail.selectTime")}</label>
                {slotsLoading ? (
                  <div className="mt-2 h-20 animate-pulse rounded-xl bg-slate-100" />
                ) : slots.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">{t("clinicDetail.noSlots")}</p>
                ) : (
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {slots.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setTime(s)}
                        className={cn(
                          "h-10 rounded-xl border text-sm font-semibold transition-all",
                          time === s
                            ? "border-teal-600 bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                            : "border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-50"
                        )}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {services.length > 0 && (
            <Select
              label={t("clinicDetail.selectService")}
              value={serviceId}
              onChange={(e) => setServiceId(e.target.value)}
            >
              <option value="">—</option>
              {filteredServices.map((sv) => (
                <option key={sv.id} value={sv.id}>
                  {sv.name}
                </option>
              ))}
            </Select>
          )}

          {error && <Alert variant="error">{t(error)}</Alert>}

          {user ? (
            <Button
              className="w-full"
              size="lg"
              loading={status === "submitting"}
              disabled={!!doctorId && !time}
              onClick={submit}
            >
              {t("clinicDetail.takeQueue")}
            </Button>
          ) : (
            <div className="flex flex-col gap-2">
              <Link href="/login" className={buttonVariants({ size: "lg", className: "w-full" })}>
                {t("nav.login")}
              </Link>
              <Link
                href="/register"
                className={buttonVariants({ variant: "outline", size: "lg", className: "w-full" })}
              >
                {t("nav.register")}
              </Link>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
