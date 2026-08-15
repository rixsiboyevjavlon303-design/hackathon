"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Alert } from "@/components/ui/alert";
import { IconCheckCircle } from "@/components/icons";
import { SkeletonCard } from "@/components/ui/skeleton";

type Profile = {
  phone: string;
  firstName: string;
  lastName: string;
  birthDate: string | null;
  language: string;
};

export function ProfileForm() {
  const t = useTranslations();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/patient/profile")
      .then((r) => r.json())
      .then((j) => {
        if (j.success) setProfile(j.data.profile);
      })
      .finally(() => setLoading(false));
  }, []);

  async function save() {
    if (!profile) return;
    setSaving(true);
    setSaved(false);
    setError("");
    try {
      const res = await fetch("/api/patient/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: profile.firstName,
          lastName: profile.lastName,
          birthDate: profile.birthDate ?? "",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.message ?? "errors.server");
        return;
      }
      setProfile(json.data.profile);
      setSaved(true);
    } catch {
      setError("errors.network");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <SkeletonCard className="h-96" />;
  }

  if (!profile) {
    return (
      <Alert variant="error">
        <p>{t("errors.server")}</p>
      </Alert>
    );
  }

  const birthDateInput =
    profile.birthDate && !Number.isNaN(new Date(profile.birthDate).getTime())
      ? new Date(profile.birthDate).toISOString().slice(0, 10)
      : "";

  return (
    <Card>
      <CardContent>
        <div className="space-y-4">
          <Input label={t("profile.phone")} value={profile.phone} disabled />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t("common.firstName")}
              value={profile.firstName}
              onChange={(e) => setProfile({ ...profile, firstName: e.target.value })}
            />
            <Input
              label={t("common.lastName")}
              value={profile.lastName}
              onChange={(e) => setProfile({ ...profile, lastName: e.target.value })}
            />
          </div>
          <Input
            label={t("profile.birthDate")}
            type="date"
            value={birthDateInput}
            onChange={(e) =>
              setProfile({
                ...profile,
                birthDate: e.target.value || null,
              })
            }
          />
          {error && <Alert variant="error">{t(error)}</Alert>}
          {saved && (
            <Alert variant="success" className="items-center">
              <span className="inline-flex items-center gap-2">
                <IconCheckCircle className="size-4" />
                {t("profile.saved")}
              </span>
            </Alert>
          )}
          <Button className="w-full" loading={saving} onClick={save}>
            {t("profile.save")}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
