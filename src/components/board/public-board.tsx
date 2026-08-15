"use client";

import { useEffect, useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import { IconHeart, IconStethoscope } from "@/components/icons";

type BoardQueue = {
  id: string;
  number: number;
  status: string;
  doctor: { user: { firstName: string; lastName: string } } | null;
};

type Data = {
  clinic: { id: string; nameUz: string };
  nowServing: BoardQueue[];
  waiting: BoardQueue[];
};

export function PublicBoard({ clinicId }: { clinicId: string }) {
  const t = useTranslations();
  const [data, setData] = useState<Data | null>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch(`/api/public/board/${clinicId}`);
      const json = await res.json();
      if (res.ok && json.success) setData(json.data as Data);
    } catch {
      /* ignore polling errors */
    }
  }, [clinicId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const id = setInterval(load, 10000);
    return () => clearInterval(id);
  }, [load]);

  const nowServing = data?.nowServing ?? [];
  const waiting = data?.waiting ?? [];

  return (
    <div className="min-h-screen bg-slate-950 p-6 text-white">
      <header className="mb-10 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-lg shadow-teal-500/20">
          <IconHeart className="size-6" />
        </span>
        <h1 className="mt-4 text-2xl font-black tracking-tight sm:text-4xl">
          {data?.clinic.nameUz ?? t("board.title")}
        </h1>
        <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-teal-400">
          <span className="size-1.5 animate-pulse rounded-full bg-teal-400" />
          {t("board.queue")}
        </p>
      </header>

      <section className="mb-10">
        <h2 className="mb-5 text-center text-sm font-bold uppercase tracking-widest text-teal-400">
          {t("board.nowServing")}
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {nowServing.length === 0 && (
            <div className="col-span-full rounded-3xl border border-slate-800 bg-slate-900/60 py-16 text-center text-5xl font-black text-slate-700">
              —
            </div>
          )}
          {nowServing.map((q) => {
            const live = q.status === "IN_PROGRESS";
            return (
              <div
                key={q.id}
                className={cn(
                  "relative overflow-hidden rounded-3xl border p-8 text-center",
                  live
                    ? "border-teal-500/60 bg-gradient-to-br from-teal-500/15 to-transparent shadow-[0_0_60px_-15px_rgba(20,184,166,0.5)]"
                    : "border-blue-500/40 bg-gradient-to-br from-blue-500/10 to-transparent"
                )}
              >
                {live && (
                  <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-teal-400 to-transparent" />
                )}
                <div className={cn("text-7xl font-black tabular-nums tracking-tight", live && "animate-pulse-soft")}>
                  {q.number}
                </div>
                {q.doctor && (
                  <div className="mt-3 inline-flex items-center gap-1.5 text-sm text-slate-300">
                    <IconStethoscope className="size-4 text-slate-500" />
                    {q.doctor.user.firstName} {q.doctor.user.lastName}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-5 text-center text-sm font-bold uppercase tracking-widest text-slate-400">
          {t("board.waiting")}
        </h2>
        {waiting.length === 0 ? (
          <p className="text-center text-slate-500">{t("clinic.emptyQueue")}</p>
        ) : (
          <ul className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {waiting.map((q) => (
              <li
                key={q.id}
                className="flex items-center justify-between rounded-2xl border border-slate-800 bg-slate-900/80 px-5 py-4 transition-colors hover:border-slate-700"
              >
                <span className="text-3xl font-bold tabular-nums text-slate-200">{q.number}</span>
                <span className="truncate text-xs text-slate-400">
                  {q.doctor ? q.doctor.user.lastName : ""}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="mt-12 border-t border-slate-900 pt-6 text-center text-xs uppercase tracking-widest text-slate-600">
        MedQueue Tashkent
      </footer>
    </div>
  );
}
