"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { clinicLoginSchema } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Alert } from "@/components/ui/alert";
import { useAuthStore } from "@/store/auth";

type FormData = { email: string; password: string };

export function ClinicLoginForm() {
  const t = useTranslations();
  const router = useRouter();
  const setUser = useAuthStore((s) => s.setUser);
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(clinicLoginSchema) });

  async function onSubmit(data: FormData) {
    setLoading(true);
    setServerError("");
    try {
      const res = await fetch("/api/auth/clinic/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const msg = json.message as string;
        setServerError(
          msg === "auth.invalidCredentials" ? "auth.invalidCredentials" : "errors.server"
        );
        return;
      }
      setUser(json.data.user);
      router.push("/clinic/dashboard");
      router.refresh();
    } catch {
      setServerError("errors.network");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label={t("common.email")}
        type="email"
        placeholder="admin@klinika.uz"
        {...register("email")}
        error={errors.email ? t(errors.email.message ?? "common.invalidEmail") : undefined}
      />
      <Input
        label={t("common.password")}
        type="password"
        {...register("password")}
        error={errors.password ? t(errors.password.message ?? "common.required") : undefined}
      />
      {serverError && <Alert variant="error">{t(serverError)}</Alert>}
      <Button type="submit" className="w-full" size="lg" loading={loading}>
        {t("nav.login")}
      </Button>
    </form>
  );
}
