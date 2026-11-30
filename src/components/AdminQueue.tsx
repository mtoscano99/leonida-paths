"use client";
import { useTranslations } from "next-intl";
import { moderateSubmission } from "@/app/actions";
import { useRouter } from "@/i18n/routing";
import { useState } from "react";

interface QueueItem { id: string; type: string; payload: { title?: string; body?: string }; evidence_url: string; created_at: string; profiles?: { username?: string } }
interface ReportItem { id: string; target_type: string; reason: string }

export default function AdminQueue({ queue, reports }: { queue: QueueItem[]; reports: ReportItem[] }) {
  const t = useTranslations("admin");
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  const act = async (id: string, status: "approved" | "rejected") => {
    setBusy(id);
    await moderateSubmission(id, status);
    setBusy(null);
    router.refresh();
  };

  return (
    <div className="mt-6 grid gap-8 lg:grid-cols-2">
      <section>
        <h2 className="font-hud text-xl text-neon-cyan">{t("submissions")} ({queue.length})</h2>
        <ul className="mt-3 space-y-3">
          {queue.map((s) => (
            <li key={s.id} className="rounded-xl border border-surface-2 bg-surface p-4">
              <p className="text-xs uppercase tracking-wider text-neon-cyan">{s.type} · {s.profiles?.username ?? "?"}</p>
              <h3 className="mt-1 font-medium">{s.payload?.title}</h3>
              <p className="mt-1 text-sm text-text-muted">{s.payload?.body}</p>
              <a href={s.evidence_url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-neon-cyan hover:underline">evidência ↗</a>
              <div className="mt-3 flex gap-2">
                <button disabled={busy === s.id} onClick={() => act(s.id, "approved")} className="min-h-11 flex-1 rounded-lg border border-palm-green px-3 py-2 text-sm text-palm-green hover:bg-palm-green/10 disabled:opacity-50">{t("approve")}</button>
                <button disabled={busy === s.id} onClick={() => act(s.id, "rejected")} className="min-h-11 flex-1 rounded-lg border border-danger px-3 py-2 text-sm text-danger hover:bg-danger/10 disabled:opacity-50">{t("reject")}</button>
              </div>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="font-hud text-xl text-danger">{t("reports")} ({reports.length})</h2>
        <ul className="mt-3 space-y-2">
          {reports.map((r) => (
            <li key={r.id} className="rounded-lg border border-surface-2 bg-surface px-4 py-2 text-sm">
              <span className="text-sunset-orange">{r.target_type}</span> — {r.reason}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
