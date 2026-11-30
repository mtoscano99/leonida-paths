"use client";
import { Link, usePathname } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { useSimulator } from "@/lib/store/simulator";
import { campaign } from "@/lib/data/seed";
import { campaignProgress } from "@/lib/engine/endings";
import Logo from "./Logo";

const navItems = [
  { href: "/capitulos", key: "chapters" },
  { href: "/mapa", key: "map" },
  { href: "/finais", key: "endings" },
  { href: "/simulador", key: "simulator" },
  { href: "/comparador", key: "compare" },
  { href: "/comunidade", key: "community" }
] as const;

export default function Header() {
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const pathname = usePathname();
  const locale = useLocale();
  const picks = useSimulator((s) => s.picks);
  const progress = campaignProgress(campaign, picks);

  return (
    <header className="sticky top-0 z-40 border-b border-surface-2 bg-bg/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <Link href="/" aria-label={tc("siteName")}><Logo /></Link>
        <nav className="order-3 flex w-full flex-wrap gap-x-4 gap-y-1 text-sm md:order-2 md:w-auto" aria-label="principal">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className={`min-h-11 py-2 md:min-h-0 md:py-0 ${pathname.startsWith(item.href) ? "text-neon-cyan neon-text-cyan" : "text-text-muted hover:text-text"}`}
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>
        <div className="order-2 ml-auto flex items-center gap-3 md:order-3">
          <Link href="/busca" className="text-text-muted hover:text-neon-cyan" aria-label={tc("search")}>🔍</Link>
          <Link href={locale === "pt" ? "/en" + (pathname === "/" ? "" : pathname) : "/pt" + (pathname === "/" ? "" : pathname)} locale={locale === "pt" ? "en" : "pt"}
            className="rounded border border-surface-2 px-2 py-1 text-xs text-text-muted hover:text-text">
            {locale === "pt" ? "EN" : "PT"}
          </Link>
          <Link href="/entrar" className="btn-neon-cyan rounded-lg px-3 py-1.5 text-sm text-neon-cyan">{t("signIn")}</Link>
        </div>
      </div>
      {/* barra de HUD: progresso da campanha */}
      <div className="h-1 w-full bg-surface-2" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
        <div className="h-full gradient-sunset transition-all" style={{ width: `${progress}%` }} />
      </div>
    </header>
  );
}
