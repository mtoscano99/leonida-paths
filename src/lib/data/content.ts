import { cache } from "react";
import { campaign as seed } from "./seed";
import type { Campaign } from "./types";
import { supabaseConfigured } from "@/lib/supabase/config";

/**
 * Fonte de conteúdo da campanha. Sem Supabase configurado (dev/deploy inicial),
 * usa os dados-semente embutidos. Com Supabase, lê o banco (ISR + revalidateTag
 * quando a moderação aprovar conteúdo).
 */
export const getCampaign = cache(async (): Promise<Campaign> => {
  if (!supabaseConfigured) return seed;
  try {
    const { createClient } = await import("@supabase/supabase-js");
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    const [chapters, missions, flags, decisions, options, effects, unlocks, endings, conditions] = await Promise.all([
      sb.from("chapters").select("*").order("number"), // chapters não tem coluna status
      sb.from("missions").select("*").eq("status", "approved").order("order_index"),
      sb.from("flags").select("*"),
      sb.from("decisions").select("*").eq("status", "approved").order("order_index"),
      sb.from("options").select("*").eq("status", "approved"),
      sb.from("option_effects").select("*"),
      sb.from("option_unlocks").select("*"),
      sb.from("endings").select("*").eq("status", "approved"),
      sb.from("ending_conditions").select("*")
    ]);
    if (chapters.error || !chapters.data?.length) return seed;
    const fx = effects.data ?? [];
    const ul = unlocks.data ?? [];
    const conds = conditions.data ?? [];
    return {
      chapters: chapters.data.map((c) => ({ id: c.id, number: c.number, slug: c.slug, titlePt: c.title_pt, titleEn: c.title_en, summaryPt: c.summary_pt, summaryEn: c.summary_en })),
      missions: (missions.data ?? []).map((m) => ({ id: m.id, chapterId: m.chapter_id, orderIndex: m.order_index, slug: m.slug, titlePt: m.title_pt, titleEn: m.title_en, summaryPt: m.summary_pt, summaryEn: m.summary_en, character: m.character, giver: m.giver, location: m.location, isOptional: m.is_optional, confidence: m.confidence })),
      flags: (flags.data ?? []).map((f) => ({ key: f.key, labelPt: f.label_pt, labelEn: f.label_en, kind: f.kind, min: f.min_value, max: f.max_value, def: f.default_value })),
      decisions: (decisions.data ?? []).map((d) => ({ id: d.id, missionId: d.mission_id, orderIndex: d.order_index, promptPt: d.prompt_pt, promptEn: d.prompt_en, kind: d.kind, impact: d.impact, confidence: d.confidence })),
      options: (options.data ?? []).map((o) => ({
        id: o.id, decisionId: o.decision_id, labelPt: o.label_pt, labelEn: o.label_en,
        consequencePt: o.consequence_pt, consequenceEn: o.consequence_en,
        longTermPt: o.long_term_pt, longTermEn: o.long_term_en,
        videoUrl: o.video_url, pickRate: o.pick_rate, confidence: o.confidence,
        effects: fx.filter((e) => e.option_id === o.id).map((e) => ({ flagKey: e.flag_key, delta: e.delta })),
        unlocks: ul.filter((u) => u.option_id === o.id).map((u) => ({ missionId: u.mission_id, effect: u.effect, notePt: u.note_pt, noteEn: u.note_en }))
      })),
      endings: (endings.data ?? []).map((e) => ({
        id: e.id, slug: e.slug, titlePt: e.title_pt, titleEn: e.title_en,
        descriptionPt: e.description_pt, descriptionEn: e.description_en,
        priority: e.priority, isCanon: e.is_canon, rarity: e.rarity, confidence: e.confidence,
        conditions: conds.filter((c) => c.ending_id === e.id).map((c) => ({ flagKey: c.flag_key, op: c.op, value: c.value }))
      }))
    };
  } catch {
    return seed;
  }
});
