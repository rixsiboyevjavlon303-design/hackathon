"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { patientRegisterSchema } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useAuthStore } from "@/store/auth";

const registerSchema = patientRegisterSchema
  .extend({
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "common.passwordMismatch",
  });

type FormData = z.infer<typeof registerSchema>;

export function PatientRegisterForm() {
  const t = useTranslations();
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(data: FormData) {
    setLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/auth/patient/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: data.phone,
          firstName: data.firstName,
          lastName: data.lastName,
          password: data.password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const msg = json.message as string;
        setServerError(
          msg === "auth.phoneExists" ? "auth.phoneExists" : "errors.server"
        );
        return;
      }
      setUser(json.data.user);
      router.push("/dashboard");
      router.refresh();
    } catch {
      setServerError("errors.network");
    } finally {
      setLoading(false);
    }
  }

  const err = (key?: string) =>
    key ? t(key) : undefined;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label={t("common.firstName")}
          {...register("firstName")}
          error={err(errors.firstName?.message)}
        />
        <Input
          label={t("common.lastName")}
          {...register("lastName")}
          error={err(errors.lastName?.message)}
        />
      </div>
      <Input
        label={t("common.phone")}
        placeholder="+998901234567"
        {...register("phone")}
        error={err(errors.phone?.message)}
      />
      <Input
        label={t("common.password")}
        type="password"
        {...register("password")}
        error={err(errors.password?.message)}
      />
      <Input
        label={t("common.confirmPassword")}
        type="password"
        {...register("confirmPassword")}
        error={err(errors.confirmPassword?.message)}
      />
      {serverError && <Alert variant="error">{t(serverError)}</Alert>}
      <Button type="submit" className="w-full" size="lg" loading={loading}>
        {t("auth.registerNow")}
      </Button>
    </form>
  );
}
