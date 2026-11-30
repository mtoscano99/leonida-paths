"use server";
import { z } from "zod";
import { revalidateTag } from "next/cache";
import { getSupabaseServer } from "@/lib/supabase/server";

const submissionSchema = z.object({
  type: z.enum(["new_mission", "new_decision", "new_option", "correction", "new_ending"]),
  title: z.string().min(3).max(120),
  body: z.string().min(10).max(4000),
  evidenceUrl: z.string().url(),
  license: z.literal(true)
});

export async function createSubmission(input: unknown): Promise<{ ok: boolean; error?: string }> {
  const parsed = submissionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  const sb = await getSupabaseServer();
  if (!sb) return { ok: false, error: "not_configured" };
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { ok: false, error: "auth" };
  const { error } = await sb.from("submissions").insert({
    user_id: user.id,
    type: parsed.data.type,
    payload: { title: parsed.data.title, body: parsed.data.body },
    evidence_url: parsed.data.evidenceUrl
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function voteSubmission(submissionId: string, value: 1 | -1): Promise<{ ok: boolean; error?: string }> {
  const sb = await getSupabaseServer();
  if (!sb) return { ok: false, error: "not_configured" };
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { ok: false, error: "auth" };
  const { error } = await sb.from("votes").upsert({ user_id: user.id, submission_id: submissionId, value });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

export async function moderateSubmission(submissionId: string, status: "approved" | "rejected", note?: string) {
  const sb = await getSupabaseServer();
  if (!sb) return { ok: false, error: "not_configured" };
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { ok: false, error: "auth" };
  const { error } = await sb.from("submissions").update({ status, review_note: note ?? null, reviewer_id: user.id }).eq("id", submissionId);
  if (error) return { ok: false, error: error.message };
  revalidateTag("campaign");
  return { ok: true };
}
