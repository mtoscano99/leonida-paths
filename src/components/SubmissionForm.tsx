"use client";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { createSubmission } from "@/app/actions";
import { supabaseConfigured } from "@/lib/supabase/config";

const schema = z.object({
  type: z.enum(["new_mission", "new_decision", "new_option", "correction", "new_ending"]),
  title: z.string().min(3).max(120),
  body: z.string().min(10).max(4000),
  evidenceUrl: z.string().url(),
  license: z.literal(true)
});
type FormData = z.infer<typeof schema>;

export default function SubmissionForm() {
  const t = useTranslations("submit");
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({ resolver: zodResolver(schema) });

  if (!supabaseConfigured) {
    return (
      <div className="rounded-xl border border-surface-2 bg-surface p-6 text-center">
        <h1 className="font-title text-2xl">{t("title")}</h1>
        <p className="mt-4 rounded-lg border border-sunset-yellow/50 p-3 text-sm text-sunset-yellow">{t("configNeeded")}</p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="rounded-xl border border-palm-green/60 bg-surface p-6 text-center">
        <p className="font-hud text-2xl text-palm-green">{t("sent")}</p>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    const res = await createSubmission(data);
    if (res.ok) setDone(true);
    else setServerError(res.error ?? "erro");
  };

  const types = ["new_mission", "new_decision", "new_option", "correction", "new_ending"] as const;
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 rounded-xl border border-surface-2 bg-surface p-6">
      <h1 className="font-title text-2xl">{t("title")}</h1>
      <div>
        <label className="text-sm text-text-muted" htmlFor="f-type">{t("type")}</label>
        <select id="f-type" {...register("type")} className="mt-1 min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 text-text">
          {types.map((ty) => <option key={ty} value={ty}>{t(`types.${ty}`)}</option>)}
        </select>
      </div>
      <div>
        <label className="text-sm text-text-muted" htmlFor="f-title">{t("titleField")}</label>
        <input id="f-title" {...register("title")} className="mt-1 min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 text-text" />
        {errors.title ? <p className="mt-1 text-xs text-danger">{errors.title.message}</p> : null}
      </div>
      <div>
        <label className="text-sm text-text-muted" htmlFor="f-body">{t("body")}</label>
        <textarea id="f-body" rows={5} {...register("body")} className="mt-1 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 py-2 text-text" />
        {errors.body ? <p className="mt-1 text-xs text-danger">{errors.body.message}</p> : null}
      </div>
      <div>
        <label className="text-sm text-text-muted" htmlFor="f-evidence">{t("evidence")}</label>
        <input id="f-evidence" type="url" {...register("evidenceUrl")} className="mt-1 min-h-11 w-full rounded-lg border border-surface-2 bg-surface-2 px-3 text-text" />
        <p className="mt-1 text-xs text-text-muted">{t("evidenceHint")}</p>
        {errors.evidenceUrl ? <p className="mt-1 text-xs text-danger">{errors.evidenceUrl.message}</p> : null}
      </div>
      <label className="flex items-start gap-2 text-sm text-text-muted">
        <input type="checkbox" {...register("license")} className="mt-1 size-4 accent-[#FF2E88]" />
        {t("license")}
      </label>
      {errors.license ? <p className="text-xs text-danger">{t("license")}</p> : null}
      {serverError ? <p className="text-sm text-danger">{serverError}</p> : null}
      <button type="submit" disabled={isSubmitting} className="btn-neon min-h-11 w-full rounded-xl px-4 py-3 text-neon-pink disabled:opacity-50">{t("send")}</button>
    </form>
  );
}
