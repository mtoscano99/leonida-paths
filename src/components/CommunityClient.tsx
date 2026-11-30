"use client";
import { useTranslations } from "next-intl";
import { voteSubmission } from "@/app/actions";
import { useState } from "react";

interface Submission {
  id: string;
  type: string;
  payload: { title?: string; body?: string };
  evidence_url: string;
  status: string;
  score: number;
}

export default function CommunityClient({ submissions, signedIn }: { submissions: Submission[]; signedIn: boolean }) {
  const t = useTranslations("community");
  const ts = useTranslations("submit");
  const [err, setErr] = useState("");

  const vote = async (id: string, value: 1 | -1) => {
    const res = await voteSubmission(id, value);
    if (!res.ok) setErr(res.error ?? "erro");
  };

  return (
    <div className="mt-6">
      {!signedIn ? <p className="rounded-lg border border-surface-2 bg-surface p-3 text-sm text-text-muted">{t("needAccount")}</p> : null}
      {err ? <p className="mt-2 text-sm text-danger">{err}</p> : null}
      {submissions.length === 0 ? (
        <p className="mt-6 rounded-xl border border-surface-2 bg-surface p-6 text-center text-text-muted">{t("empty")}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {submissions.map((s) => (
            <li key={s.id} className="rounded-xl border border-surface-2 bg-surface p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="rounded bg-surface-2 px-2 py-0.5 text-[10px] font-hud uppercase tracking-wider text-neon-cyan">{ts(`types.${s.type}`)}</span>
                  <h3 className="mt-1 font-medium">{s.payload?.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button disabled={!signedIn} onClick={() => vote(s.id, 1)} aria-label="+1" className="min-h-11 min-w-11 rounded-lg border border-surface-2 text-palm-green hover:border-palm-green disabled:opacity-40">▲</button>
                  <span className="font-hud text-xl text-sunset-yellow">{s.score}</span>
                  <button disabled={!signedIn} onClick={() => vote(s.id, -1)} aria-label="-1" className="min-h-11 min-w-11 rounded-lg border border-surface-2 text-danger hover:border-danger disabled:opacity-40">▼</button>
                </div>
              </div>
              <p className="mt-2 text-sm text-text-muted">{s.payload?.body}</p>
              <a href={s.evidence_url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-neon-cyan hover:underline">{t("evidence")} ↗</a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
