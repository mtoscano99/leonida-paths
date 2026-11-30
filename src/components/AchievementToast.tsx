"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";

export default function AchievementToast({ show, text }: { show: boolean; text?: string }) {
  const t = useTranslations("achievements");
  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: -30, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.25 }}
          className="fixed left-1/2 top-24 z-50 -translate-x-1/2 rounded-xl border-2 border-sunset-yellow bg-surface px-8 py-4 text-center shadow-[0_0_40px_rgba(255,210,63,.4)]"
          role="status"
        >
          <p className="font-hud text-2xl tracking-widest text-sunset-yellow">{t("unlocked")}</p>
          {text ? <p className="mt-1 text-sm text-text">{text}</p> : null}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
