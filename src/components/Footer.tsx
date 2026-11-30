import { useTranslations } from "next-intl";
import { Link } from "@/i18n/routing";
import Logo from "./Logo";

export default function Footer() {
  const t = useTranslations("common");
  const tf = useTranslations("footer");
  return (
    <footer className="border-t border-surface-2 bg-surface/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 text-center">
        <Logo size={26} />
        <p className="max-w-2xl text-xs leading-relaxed text-text-muted">{t("fanDisclaimer")}</p>
        <nav className="flex gap-6 text-sm text-text-muted" aria-label="rodapé">
          <Link href="/termos" className="hover:text-neon-cyan">{tf("terms")}</Link>
          <Link href="/privacidade" className="hover:text-neon-cyan">{tf("privacy")}</Link>
        </nav>
        <p className="text-xs text-text-muted">{tf("madeBy")}</p>
      </div>
    </footer>
  );
}
