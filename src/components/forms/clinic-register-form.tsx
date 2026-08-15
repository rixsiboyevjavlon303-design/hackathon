"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { clinicRegisterSchema } from "@/lib/validations";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";
import { IconCheckCircle } from "@/components/icons";
import { useAuthStore } from "@/store/auth";

const registerSchema = clinicRegisterSchema
  .extend({
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "common.passwordMismatch",
  });

type FormData = z.infer<typeof registerSchema>;

type Result = { joinCode: string; clinicName: string } | null;

export function ClinicRegisterForm() {
  const t = useTranslations();
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [mode, setMode] = useState<"create" | "join">("create");
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(data: FormData) {
    setLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/auth/clinic/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
          firstName: data.firstName,
          lastName: data.lastName,
          clinicCode: mode === "join" ? data.clinicCode ?? "" : "",
          clinicName: mode === "create" ? data.clinicName ?? "" : "",
          clinicType: mode === "create" ? (data.clinicType ?? "POLYCLINIC") : "",
          clinicDistrict: mode === "create" ? data.clinicDistrict ?? "" : "",
          clinicAddress: mode === "create" ? data.clinicAddress ?? "" : "",
          clinicPhone: mode === "create" ? data.clinicPhone ?? "" : "",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const msg = json.message as string;
        setServerError(
          msg === "auth.codeInvalid"
            ? "auth.codeInvalid"
            : msg === "auth.emailExists"
            ? "auth.emailExists"
            : "errors.server"
        );
        return;
      }
      setUser(json.data.user);
      if (json.data.clinic) {
        setResult({
          joinCode: json.data.clinic.joinCode,
          clinicName: json.data.clinic.name,
        });
      } else {
        router.push("/clinic/dashboard");
        router.refresh();
      }
    } catch {
      setServerError("errors.network");
    } finally {
      setLoading(false);
    }
  }

  if (result) {
    return (
      <div className="space-y-5">
        <Alert variant="success" className="flex-col items-center text-center">
          <div className="flex flex-col items-center">
            <IconCheckCircle className="size-6 text-emerald-600" />
            <p className="mt-2 font-semibold text-emerald-900">{t("auth.registerSuccess")}</p>
            <p className="mt-1 text-sm text-emerald-800/90">
              {t("auth.clinicCodeHint")}
            </p>
            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(result.joinCode)}
              className="mt-3 inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-4 py-2 font-mono text-base font-bold tracking-widest text-emerald-800 transition-colors hover:bg-emerald-100/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600"
            >
              {result.joinCode}
              <span className="text-xs font-medium uppercase tracking-normal text-emerald-600">
                {t("common.copy")}
              </span>
            </button>
          </div>
        </Alert>
        <p className="text-center text-sm text-slate-500">{result.clinicName}</p>
        <Button className="w-full" size="lg" onClick={() => { router.push("/clinic/dashboard"); router.refresh(); }}>
          {t("nav.dashboard")}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1.5">
        {(["create", "join"] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={cn(
              "h-9 rounded-lg text-sm font-semibold transition-all",
              mode === m
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-700"
            )}
          >
            {m === "create" ? t("auth.registerNow") : t("auth.clinicCode")}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input label={t("common.firstName")} {...register("firstName")} error={errors.firstName ? t("common.required") : undefined} />
        <Input label={t("common.lastName")} {...register("lastName")} error={errors.lastName ? t("common.required") : undefined} />
      </div>

      {mode === "create" && (
        <div className="space-y-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
          <Input label={t("auth.clinicName")} {...register("clinicName")} error={errors.clinicName ? t("common.required") : undefined} />
          <Select label={t("auth.clinicType")} {...register("clinicType")}>
            <option value="POLYCLINIC">{t("clinics.polyclinic")}</option>
            <option value="PRIVATE_CLINIC">{t("clinics.privateClinic")}</option>
            <option value="HOSPITAL">{t("clinics.hospital")}</option>
          </Select>
          <Input label={t("auth.clinicDistrict")} {...register("clinicDistrict")} error={errors.clinicDistrict ? t("common.required") : undefined} />
          <Input label={t("auth.clinicAddress")} {...register("clinicAddress")} error={errors.clinicAddress ? t("common.required") : undefined} />
          <Input label={t("auth.clinicPhone")} {...register("clinicPhone")} error={errors.clinicPhone ? t("common.required") : undefined} />
        </div>
      )}

      {mode === "join" && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <Input label={t("auth.clinicCode")} placeholder="MQ-XXXXXX" {...register("clinicCode")} hint={t("auth.clinicCodeHint")} error={errors.clinicCode ? t("common.required") : undefined} />
        </div>
      )}

      <Input label={t("common.email")} type="email" placeholder="admin@klinika.uz" {...register("email")} error={errors.email ? t("common.invalidEmail") : undefined} />
      <Input label={t("common.password")} type="password" {...register("password")} error={errors.password ? t("common.passwordMin") : undefined} />
      <Input label={t("common.confirmPassword")} type="password" {...register("confirmPassword")} error={errors.confirmPassword ? t("common.passwordMismatch") : undefined} />

      {serverError && <Alert variant="error">{t(serverError)}</Alert>}

      <Button type="submit" className="w-full" size="lg" loading={loading}>
        {t("auth.registerNow")}
      </Button>
    </form>
  );
}
