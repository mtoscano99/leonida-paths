"use client";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

const KEY = "leonida-paths:cookies";

export default function CookieConsent() {
  const t = useTranslations("cookies");
  const [show, setShow] = useState(false);
  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setShow(true); } catch { /* noop */ }
  }, []);
  if (!show) return null;
  const answer = (value: "all" | "essential") => {
    try { localStorage.setItem(KEY, value); } catch { /* noop */ }
    setShow(false);
  };
  return (
    <div role="dialog" aria-live="polite" className="fixed bottom-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-xl border border-surface-2 bg-surface p-4 shadow-2xl">
      <p className="text-sm text-text-muted">{t("body")}</p>
      <div className="mt-3 flex gap-2">
        <button onClick={() => answer("all")} className="btn-neon min-h-11 flex-1 rounded-lg px-3 py-2 text-sm text-neon-pink">{t("accept")}</button>
        <button onClick={() => answer("essential")} className="min-h-11 flex-1 rounded-lg border border-surface-2 px-3 py-2 text-sm text-text-muted hover:text-text">{t("reject")}</button>
      </div>
    </div>
  );
}
