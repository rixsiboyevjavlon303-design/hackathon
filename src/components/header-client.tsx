"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "./language-switcher";
import { LogoutButton } from "./logout-button";
import { buttonVariants } from "@/components/ui/button";
import {
  IconHeart,
  IconHome,
  IconBuilding,
  IconMenu,
  IconX,
  IconLayoutDashboard,
} from "@/components/icons";
import type { SessionUser } from "@/lib/session";

export function HeaderClient({ user }: { user: SessionUser | null }) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);

  const isClinic = user?.role === "CLINIC_ADMIN" || user?.role === "DOCTOR";

  const navLink = cn(
    "inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-600",
    "transition-colors hover:bg-slate-100 hover:text-slate-900",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
  );

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
        >
          <span className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-sm shadow-teal-600/30">
            <IconHeart className="size-5" />
          </span>
          <span className="text-base font-bold tracking-tight text-slate-900">
            {t("brand.name")}
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          <Link href="/" className={navLink}>
            <IconHome className="size-4" />
            {t("nav.home")}
          </Link>
          <Link href="/clinics" className={navLink}>
            <IconBuilding className="size-4" />
            {t("nav.clinics")}
          </Link>
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <LanguageSwitcher />
          {user ? (
            <>
              <Link
                href={isClinic ? "/clinic/dashboard" : "/dashboard"}
                className={cn(navLink, "font-semibold text-teal-700 hover:bg-teal-50")}
              >
                <IconLayoutDashboard className="size-4" />
                {t("nav.dashboard")}
              </Link>
              <LogoutButton>{t("nav.logout")}</LogoutButton>
            </>
          ) : (
            <>
              <Link href="/clinic/login" className={navLink}>
                {t("nav.clinicLogin")}
              </Link>
              <Link href="/login" className={navLink}>
                {t("nav.login")}
              </Link>
              <Link href="/register" className={buttonVariants({ size: "sm" })}>
                {t("nav.register")}
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-xl text-slate-600 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? t("common.closeMenu") : t("common.openMenu")}
        >
          {open ? <IconX className="size-5" /> : <IconMenu className="size-5" />}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="animate-slide-down border-t border-slate-200/80 bg-white px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              <IconHome className="size-4 text-slate-400" />
              {t("nav.home")}
            </Link>
            <Link
              href="/clinics"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 hover:bg-slate-100"
            >
              <IconBuilding className="size-4 text-slate-400" />
              {t("nav.clinics")}
            </Link>
            <div className="my-2 flex justify-center">
              <LanguageSwitcher />
            </div>
            {user ? (
              <>
                <Link
                  href={isClinic ? "/clinic/dashboard" : "/dashboard"}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-teal-600 px-3 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-700"
                >
                  <IconLayoutDashboard className="size-4" />
                  {t("nav.dashboard")}
                </Link>
                <div className="flex justify-center pt-1">
                  <LogoutButton>{t("nav.logout")}</LogoutButton>
                </div>
              </>
            ) : (
              <div className="flex flex-col gap-2 pt-1">
                <Link
                  href="/clinic/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-center text-sm text-slate-700 hover:bg-slate-100"
                >
                  {t("nav.clinicLogin")}
                </Link>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-center text-sm text-slate-700 hover:bg-slate-100"
                >
                  {t("nav.login")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className={buttonVariants({ size: "md", className: "w-full" })}
                >
                  {t("nav.register")}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
