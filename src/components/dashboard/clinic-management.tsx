"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { Avatar } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import {
  IconUser,
  IconStethoscope,
  IconCalendarDays,
  IconBuilding,
  IconPlus,
} from "@/components/icons";

type Doctor = {
  id: string;
  specialtyUz: string;
  specialtyRu: string;
  specialtyEn: string;
  experience: number;
  room: string | null;
  department: { id: string; nameUz: string } | null;
  user: { firstName: string; lastName: string; email: string };
  schedules: { id: string; dayOfWeek: number; startTime: string; endTime: string }[];
};

type Service = {
  id: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
  duration: number;
  price: number | null;
  doctor: { user: { firstName: string; lastName: string } } | null;
};

type Schedule = {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  doctor: { user: { firstName: string; lastName: string } };
};

type Department = {
  id: string;
  nameUz: string;
  nameRu: string;
  nameEn: string;
};

type Tab = "doctors" | "services" | "schedules" | "departments";

const tabIcons: Record<Tab, React.ReactNode> = {
  doctors: <IconUser className="size-4" />,
  services: <IconStethoscope className="size-4" />,
  schedules: <IconCalendarDays className="size-4" />,
  departments: <IconBuilding className="size-4" />,
};

export function ClinicManagement() {
  const t = useTranslations();
  const [tab, setTab] = useState<Tab>("doctors");
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadAll = useCallback(async () => {
    const [d, s, sc, dep] = await Promise.all([
      fetch("/api/clinic/doctors").then((r) => r.json()),
      fetch("/api/clinic/services").then((r) => r.json()),
      fetch("/api/clinic/schedules").then((r) => r.json()),
      fetch("/api/clinic/departments").then((r) => r.json()),
    ]);
    if (d.success) setDoctors(d.data.doctors);
    if (s.success) setServices(s.data.services);
    if (sc.success) setSchedules(sc.data.schedules);
    if (dep.success) setDepartments(dep.data.departments);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll();
  }, [loadAll]);

  async function post(path: string, body: Record<string, unknown>) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const msg = json.message as string;
        setError(msg === "auth.emailExists" ? "auth.emailExists" : "errors.server");
        return false;
      }
      setNotice("clinic.added");
      await loadAll();
      return true;
    } catch {
      setError("errors.network");
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-1.5">
        {(["doctors", "services", "schedules", "departments"] as Tab[]).map((key) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cn(
              "inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-sm font-semibold transition-all",
              tab === key
                ? "bg-teal-600 text-white shadow-sm shadow-teal-600/30"
                : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            )}
          >
            {tabIcons[key]}
            {t(`clinic.${key}`)}
          </button>
        ))}
      </div>

      {notice && (
        <Alert variant="success">
          <p>{t(notice)}</p>
        </Alert>
      )}
      {error && (
        <Alert variant="error">
          <p>{t(error)}</p>
        </Alert>
      )}

      {tab === "doctors" && (
        <DoctorPanel
          doctors={doctors}
          departments={departments}
          busy={busy}
          onAdd={(d) => post("/api/clinic/doctors", d)}
        />
      )}
      {tab === "services" && (
        <ServicePanel
          services={services}
          doctors={doctors}
          busy={busy}
          onAdd={(d) => post("/api/clinic/services", d)}
        />
      )}
      {tab === "schedules" && (
        <SchedulePanel
          schedules={schedules}
          doctors={doctors}
          busy={busy}
          onAdd={(d) => post("/api/clinic/schedules", d)}
        />
      )}
      {tab === "departments" && (
        <DepartmentPanel departments={departments} busy={busy} onAdd={(d) => post("/api/clinic/departments", d)} />
      )}
    </div>
  );
}

function DoctorPanel({
  doctors,
  departments,
  busy,
  onAdd,
}: {
  doctors: Doctor[];
  departments: Department[];
  busy: boolean;
  onAdd: (d: Record<string, unknown>) => Promise<boolean>;
}) {
  const t = useTranslations();
  const [f, setF] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    specialtyUz: "",
    specialtyRu: "",
    specialtyEn: "",
    experience: "0",
    room: "",
    departmentId: "",
  });

  async function submit() {
    const ok = await onAdd({ ...f, experience: Number(f.experience) || 0 });
    if (ok) {
      setF({
        firstName: "",
        lastName: "",
        email: "",
        password: "",
        specialtyUz: "",
        specialtyRu: "",
        specialtyEn: "",
        experience: "0",
        room: "",
        departmentId: "",
      });
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("clinic.addDoctor")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={t("common.firstName")} value={f.firstName} onChange={(e) => setF({ ...f, firstName: e.target.value })} />
              <Input label={t("common.lastName")} value={f.lastName} onChange={(e) => setF({ ...f, lastName: e.target.value })} />
            </div>
            <Input label={t("common.email")} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
            <Input label={t("common.password")} type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-3">
              <Input label={t("clinic.specialty")} placeholder={t("clinic.langUz")} value={f.specialtyUz} onChange={(e) => setF({ ...f, specialtyUz: e.target.value })} />
              <Input label={t("clinic.specialty")} placeholder={t("clinic.langRu")} value={f.specialtyRu} onChange={(e) => setF({ ...f, specialtyRu: e.target.value })} />
              <Input label={t("clinic.specialty")} placeholder={t("clinic.langEn")} value={f.specialtyEn} onChange={(e) => setF({ ...f, specialtyEn: e.target.value })} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={t("clinic.experience")} type="number" value={f.experience} onChange={(e) => setF({ ...f, experience: e.target.value })} />
              <Input label={t("clinic.room")} value={f.room} onChange={(e) => setF({ ...f, room: e.target.value })} />
            </div>
            <Select label={t("clinic.departments")} value={f.departmentId} onChange={(e) => setF({ ...f, departmentId: e.target.value })}>
              <option value="">{t("clinic.noDepartment")}</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.nameUz}
                </option>
              ))}
            </Select>
            <Button className="w-full" loading={busy} onClick={submit}>
              <IconPlus className="size-4" />
              {t("clinic.addDoctor")}
            </Button>
          </div>
        </CardContent>
      </Card>
      <ul className="space-y-3">
        {doctors.map((d) => (
          <li key={d.id} className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-card">
            <Avatar name={`${d.user.lastName} ${d.user.firstName}`} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-slate-800">
                {d.user.lastName} {d.user.firstName}
              </p>
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {d.user.email}
                {d.room ? ` · ${t("clinicDetail.room")}: ${d.room}` : ""} · {d.experience}{" "}
                {t("clinicDetail.experience")}
                {d.department ? ` · ${d.department.nameUz}` : ""}
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
              {d.specialtyUz}
            </span>
          </li>
        ))}
        {doctors.length === 0 && <li className="text-sm text-slate-500">{t("clinicDetail.noDoctors")}</li>}
      </ul>
    </div>
  );
}

function ServicePanel({
  services,
  doctors,
  busy,
  onAdd,
}: {
  services: Service[];
  doctors: Doctor[];
  busy: boolean;
  onAdd: (d: Record<string, unknown>) => Promise<boolean>;
}) {
  const t = useTranslations();
  const [f, setF] = useState({ nameUz: "", nameRu: "", nameEn: "", duration: "15", price: "", doctorId: "" });

  async function submit() {
    const ok = await onAdd({
      ...f,
      duration: Number(f.duration) || 15,
      price: f.price ? Number(f.price) : undefined,
    });
    if (ok) setF({ nameUz: "", nameRu: "", nameEn: "", duration: "15", price: "", doctorId: "" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("clinic.addService")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Input label={t("clinic.serviceName")} placeholder={t("clinic.langUz")} value={f.nameUz} onChange={(e) => setF({ ...f, nameUz: e.target.value })} />
            <Input label={t("clinic.serviceName")} placeholder={t("clinic.langRu")} value={f.nameRu} onChange={(e) => setF({ ...f, nameRu: e.target.value })} />
            <Input label={t("clinic.serviceName")} placeholder={t("clinic.langEn")} value={f.nameEn} onChange={(e) => setF({ ...f, nameEn: e.target.value })} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input label={t("clinic.duration")} type="number" value={f.duration} onChange={(e) => setF({ ...f, duration: e.target.value })} />
              <Input label={t("clinic.price")} type="number" value={f.price} onChange={(e) => setF({ ...f, price: e.target.value })} />
            </div>
            <Select label={t("clinic.doctors")} value={f.doctorId} onChange={(e) => setF({ ...f, doctorId: e.target.value })}>
              <option value="">{t("clinic.noDoctor")}</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.user.lastName} {d.user.firstName}
                </option>
              ))}
            </Select>
            <Button className="w-full" loading={busy} onClick={submit}>
              <IconPlus className="size-4" />
              {t("clinic.addService")}
            </Button>
          </div>
        </CardContent>
      </Card>
      <ul className="space-y-3">
        {services.map((s) => (
          <li key={s.id} className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-card">
            <div className="flex items-center justify-between gap-3">
              <p className="font-semibold text-slate-800">{s.nameUz}</p>
              {s.price != null && (
                <span className="shrink-0 text-sm font-semibold text-teal-700">{s.price.toLocaleString()} {t("common.sum")}</span>
              )}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {t("clinicDetail.duration")}: {s.duration} {t("common.minutes")}
              {s.doctor ? ` · ${s.doctor.user.lastName} ${s.doctor.user.firstName}` : ""}
            </p>
          </li>
        ))}
        {services.length === 0 && <li className="text-sm text-slate-500">{t("clinic.emptyQueue")}</li>}
      </ul>
    </div>
  );
}

function SchedulePanel({
  schedules,
  doctors,
  busy,
  onAdd,
}: {
  schedules: Schedule[];
  doctors: Doctor[];
  busy: boolean;
  onAdd: (d: Record<string, unknown>) => Promise<boolean>;
}) {
  const t = useTranslations();
  const [f, setF] = useState({
    doctorId: "",
    dayOfWeek: "1",
    startTime: "09:00",
    endTime: "18:00",
    slotDurationMinutes: "20",
  });

  async function submit() {
    const ok = await onAdd({
      ...f,
      dayOfWeek: Number(f.dayOfWeek),
      slotDurationMinutes: Number(f.slotDurationMinutes) || 20,
    });
    if (ok) setF({ ...f, startTime: "09:00", endTime: "18:00" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("clinic.addSchedule")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Select label={t("clinic.doctors")} value={f.doctorId} onChange={(e) => setF({ ...f, doctorId: e.target.value })}>
              <option value="">{t("clinic.doctorName")}</option>
              {doctors.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.user.lastName} {d.user.firstName}
                </option>
              ))}
            </Select>
            <Select label={t("clinic.dayOfWeek")} value={f.dayOfWeek} onChange={(e) => setF({ ...f, dayOfWeek: e.target.value })}>
              {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                <option key={d} value={d}>
                  {t(`clinic.days.${d}`)}
                </option>
              ))}
            </Select>
            <div className="grid grid-cols-2 gap-3">
              <Input label={t("clinic.startTime")} type="time" value={f.startTime} onChange={(e) => setF({ ...f, startTime: e.target.value })} />
              <Input label={t("clinic.endTime")} type="time" value={f.endTime} onChange={(e) => setF({ ...f, endTime: e.target.value })} />
            </div>
            <Input label={t("clinic.slotDuration")} type="number" value={f.slotDurationMinutes} onChange={(e) => setF({ ...f, slotDurationMinutes: e.target.value })} />
            <Button className="w-full" loading={busy} onClick={submit}>
              <IconPlus className="size-4" />
              {t("clinic.addSchedule")}
            </Button>
          </div>
        </CardContent>
      </Card>
      <ul className="space-y-3">
        {schedules.map((s) => (
          <li key={s.id} className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-card">
            <div className="min-w-0">
              <p className="truncate font-semibold text-slate-800">
                {s.doctor.user.lastName} {s.doctor.user.firstName}
              </p>
              <p className="text-xs text-slate-500">{t(`clinic.days.${s.dayOfWeek}`)}</p>
            </div>
            <span className="shrink-0 rounded-lg bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
              {s.startTime} – {s.endTime} · {s.slotDurationMinutes} {t("common.minutes")}
            </span>
          </li>
        ))}
        {schedules.length === 0 && <li className="text-sm text-slate-500">{t("clinic.noSchedule")}</li>}
      </ul>
    </div>
  );
}

function DepartmentPanel({
  departments,
  busy,
  onAdd,
}: {
  departments: Department[];
  busy: boolean;
  onAdd: (d: Record<string, unknown>) => Promise<boolean>;
}) {
  const t = useTranslations();
  const [f, setF] = useState({ nameUz: "", nameRu: "", nameEn: "" });

  async function submit() {
    const ok = await onAdd(f);
    if (ok) setF({ nameUz: "", nameRu: "", nameEn: "" });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("clinic.addDepartment")}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <Input label={t("clinic.departments")} placeholder={t("clinic.langUz")} value={f.nameUz} onChange={(e) => setF({ ...f, nameUz: e.target.value })} />
            <Input label={t("clinic.departments")} placeholder={t("clinic.langRu")} value={f.nameRu} onChange={(e) => setF({ ...f, nameRu: e.target.value })} />
            <Input label={t("clinic.departments")} placeholder={t("clinic.langEn")} value={f.nameEn} onChange={(e) => setF({ ...f, nameEn: e.target.value })} />
            <Button className="w-full" loading={busy} onClick={submit}>
              <IconPlus className="size-4" />
              {t("clinic.addDepartment")}
            </Button>
          </div>
        </CardContent>
      </Card>
      <ul className="space-y-3">
        {departments.map((d) => (
          <li key={d.id} className="rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-card">
            <p className="font-semibold text-slate-800">{d.nameUz}</p>
            <p className="mt-1 text-xs text-slate-500">
              {d.nameRu} · {d.nameEn}
            </p>
          </li>
        ))}
        {departments.length === 0 && (
          <li className="text-sm text-slate-500">{t("clinic.noDepartments")}</li>
        )}
      </ul>
    </div>
  );
}
