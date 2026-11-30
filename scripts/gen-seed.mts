import { writeFileSync } from "node:fs";
import { campaign } from "../src/lib/data/seed";

const esc = (v: unknown) => v == null ? "null" : `'${String(v).replace(/'/g, "''")}'`;
const lines: string[] = ["-- Dados-semente gerados de src/lib/data/seed.ts (npm run gen:seed)", "begin;"];

for (const c of campaign.chapters)
  lines.push(`insert into chapters (id, number, slug, title_pt, title_en, summary_pt, summary_en) values (${c.id}, ${c.number}, ${esc(c.slug)}, ${esc(c.titlePt)}, ${esc(c.titleEn)}, ${esc(c.summaryPt)}, ${esc(c.summaryEn)}) on conflict (id) do nothing;`);

for (const f of campaign.flags)
  lines.push(`insert into flags (key, label_pt, label_en, kind, min_value, max_value, default_value) values (${esc(f.key)}, ${esc(f.labelPt)}, ${esc(f.labelEn)}, ${esc(f.kind)}, ${f.min}, ${f.max}, ${f.def}) on conflict (key) do nothing;`);

for (const m of campaign.missions)
  lines.push(`insert into missions (id, chapter_id, order_index, slug, title_pt, title_en, summary_pt, summary_en, character, giver, location, is_optional, status, confidence) values (${esc(m.id)}, ${m.chapterId}, ${m.orderIndex}, ${esc(m.slug)}, ${esc(m.titlePt)}, ${esc(m.titleEn)}, ${esc(m.summaryPt)}, ${esc(m.summaryEn)}, ${esc(m.character)}, ${esc(m.giver)}, ${esc(m.location)}, ${m.isOptional}, 'approved', ${esc(m.confidence)}) on conflict (id) do nothing;`);

for (const d of campaign.decisions)
  lines.push(`insert into decisions (id, mission_id, order_index, prompt_pt, prompt_en, kind, impact, status, confidence) values (${esc(d.id)}, ${esc(d.missionId)}, ${d.orderIndex}, ${esc(d.promptPt)}, ${esc(d.promptEn)}, ${esc(d.kind)}, ${d.impact}, 'approved', ${esc(d.confidence)}) on conflict (id) do nothing;`);

for (const o of campaign.options)
  lines.push(`insert into options (id, decision_id, label_pt, label_en, consequence_pt, consequence_en, long_term_pt, long_term_en, status, confidence) values (${esc(o.id)}, ${esc(o.decisionId)}, ${esc(o.labelPt)}, ${esc(o.labelEn)}, ${esc(o.consequencePt)}, ${esc(o.consequenceEn)}, ${esc(o.longTermPt)}, ${esc(o.longTermEn)}, 'approved', ${esc(o.confidence)}) on conflict (id) do nothing;`);

for (const o of campaign.options)
  for (const e of o.effects)
    lines.push(`insert into option_effects (option_id, flag_key, delta) values (${esc(o.id)}, ${esc(e.flagKey)}, ${e.delta}) on conflict do nothing;`);

for (const o of campaign.options)
  for (const u of o.unlocks)
    lines.push(`insert into option_unlocks (option_id, mission_id, effect, note_pt, note_en) values (${esc(o.id)}, ${esc(u.missionId)}, ${esc(u.effect)}, ${esc(u.notePt)}, ${esc(u.noteEn)}) on conflict do nothing;`);

for (const e of campaign.endings)
  lines.push(`insert into endings (id, slug, title_pt, title_en, description_pt, description_en, priority, is_canon, rarity, status, confidence) values (${esc(e.id)}, ${esc(e.slug)}, ${esc(e.titlePt)}, ${esc(e.titleEn)}, ${esc(e.descriptionPt)}, ${esc(e.descriptionEn)}, ${e.priority}, ${e.isCanon}, ${e.rarity ?? 0}, 'approved', ${esc(e.confidence)}) on conflict (id) do nothing;`);

for (const e of campaign.endings)
  for (const c of e.conditions)
    lines.push(`insert into ending_conditions (ending_id, flag_key, op, value) values (${esc(e.id)}, ${esc(c.flagKey)}, ${esc(c.op)}, ${c.value});`);

const achievements = [
  ["first_pick", "Primeira escolha", "First pick", "Marcou a primeira escolha no simulador", "Marked your first simulator pick", 50, "🌴"],
  ["half_campaign", "Meio caminho", "Halfway", "Respondeu metade das decisões", "Answered half of the decisions", 100, "⭐"],
  ["full_campaign", "Campanha completa", "Full campaign", "Respondeu todas as decisões", "Answered every decision", 200, "🏆"],
  ["first_submission", "Contribuidor", "Contributor", "Enviou a primeira ramificação", "Submitted your first branch", 100, "📮"],
  ["canon_ending", "Dois anos depois", "Two years later", "Previu o final canônico", "Predicted the canon ending", 150, "🌇"]
] as const;
for (const [key, pt, en, dpt, den, xp, icon] of achievements)
  lines.push(`insert into achievements (key, title_pt, title_en, description_pt, description_en, xp, icon) values (${esc(key)}, ${esc(pt)}, ${esc(en)}, ${esc(dpt)}, ${esc(den)}, ${xp}, ${esc(icon)}) on conflict (key) do nothing;`);

lines.push("commit;");
writeFileSync("supabase/seed.sql", lines.join("\n") + "\n");
console.log(`seed.sql: ${lines.length - 2} statements`);
