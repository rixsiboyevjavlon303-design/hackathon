import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import {
  IconHeart,
  IconPhone,
  IconMail,
  IconMapPin,
  IconChevronRight,
} from "@/components/icons";

export async function Footer() {
  const t = await getTranslations();

  const contactItems = [
    { icon: IconPhone, text: t("footer.phone") },
    { icon: IconMail, text: t("footer.email") },
    { icon: IconMapPin, text: t("footer.address") },
  ];

  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 text-white shadow-sm shadow-teal-600/30">
              <IconHeart className="size-4" />
            </span>
            <span className="font-bold tracking-tight text-slate-900">{t("brand.name")}</span>
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-slate-500">
            {t("footer.about")}
          </p>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">{t("footer.quickLinks")}</h4>
          <ul className="mt-3 space-y-1">
            {[
              { href: "/", label: t("nav.home") },
              { href: "/clinics", label: t("nav.clinics") },
              { href: "/register", label: t("nav.register") },
              { href: "/clinic/register", label: t("landing.clinicCtaButton") },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="group inline-flex items-center gap-1 text-sm text-slate-500 transition-colors hover:text-teal-600"
                >
                  <IconChevronRight className="size-3.5 text-slate-400 transition-transform group-hover:translate-x-0.5" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-slate-900">{t("footer.contact")}</h4>
          <ul className="mt-3 space-y-2.5">
            {contactItems.map(({ icon: Icon, text }, i) => (
              <li key={i} className="flex items-center gap-2.5 text-sm text-slate-500">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                  <Icon className="size-3.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} MedQueue Tashkent — {t("footer.rights")}
      </div>
    </footer>
  );
}
