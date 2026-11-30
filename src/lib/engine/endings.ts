import type { Campaign, ChoiceOption, CondOp, Ending, Flag } from "@/lib/data/types";

export type Picks = Record<string, string>; // decisionId -> optionId

function cmp(a: number, op: CondOp, b: number): boolean {
  switch (op) {
    case ">=": return a >= b;
    case "<=": return a <= b;
    case "=": return a === b;
    case ">": return a > b;
    case "<": return a < b;
  }
}

export function clamp(v: number, f: Flag): number {
  return Math.min(f.max, Math.max(f.min, v));
}

/** Estado inicial das flags a partir dos defaults da campanha. */
export function initialFlags(flags: Flag[]): Record<string, number> {
  const state: Record<string, number> = {};
  for (const f of flags) state[f.key] = f.kind === "boolean" ? (f.def ? 1 : 0) : f.def;
  return state;
}

/** Aplica as escolhas (em qualquer ordem) sobre as flags. Boolean: delta 1 = true, 0 = false. */
export function applyPicks(campaign: Campaign, picks: Picks): Record<string, number> {
  const flagByKey = new Map(campaign.flags.map((f) => [f.key, f]));
  const optionById = new Map(campaign.options.map((o) => [o.id, o]));
  const state = initialFlags(campaign.flags);
  for (const optionId of Object.values(picks)) {
    const opt: ChoiceOption | undefined = optionById.get(optionId);
    if (!opt) continue;
    for (const eff of opt.effects) {
      const flag = flagByKey.get(eff.flagKey);
      if (!flag) continue;
      if (flag.kind === "boolean") state[eff.flagKey] = eff.delta ? 1 : 0;
      else state[eff.flagKey] = clamp((state[eff.flagKey] ?? flag.def) + eff.delta, flag);
    }
  }
  return state;
}

export interface EndingMatch {
  ending: Ending;
  met: boolean;
  /** quantas condições foram satisfeitas (para explicar o "quase") */
  satisfied: number;
  total: number;
}

/** Avalia todos os finais contra o estado das flags. */
export function evaluateEndings(endings: Ending[], flags: Record<string, number>): EndingMatch[] {
  return endings.map((ending) => {
    const total = ending.conditions.length;
    const satisfied = ending.conditions.filter((c) => cmp(flags[c.flagKey] ?? 0, c.op, c.value)).length;
    return { ending, met: total > 0 && satisfied === total, satisfied, total };
  });
}

/**
 * Prevê o final: entre os finais com todas as condições satisfeitas vence o de maior
 * prioridade. Se nenhum fechar, retorna o "mais próximo" (maior fração de condições
 * satisfeitas, desempate por prioridade) marcado como parcial.
 */
export function predictEnding(
  campaign: Campaign,
  picks: Picks
): { flags: Record<string, number>; result: EndingMatch; exact: boolean } {
  const flags = applyPicks(campaign, picks);
  const matches = evaluateEndings(campaign.endings, flags);
  const exact = matches.filter((m) => m.met).sort((a, b) => b.ending.priority - a.ending.priority)[0];
  if (exact) return { flags, result: exact, exact: true };
  const nearest = [...matches].sort((a, b) => {
    const fa = a.total ? a.satisfied / a.total : 0;
    const fb = b.total ? b.satisfied / b.total : 0;
    if (fb !== fa) return fb - fa;
    return b.ending.priority - a.ending.priority;
  })[0];
  return { flags, result: nearest, exact: false };
}

/** Missões desbloqueadas/bloqueadas pelas escolhas feitas. */
export function missionLocks(campaign: Campaign, picks: Picks): Record<string, "unlocks" | "locks" | "alters"> {
  const out: Record<string, "unlocks" | "locks" | "alters"> = {};
  const optionById = new Map(campaign.options.map((o) => [o.id, o]));
  for (const optionId of Object.values(picks)) {
    const opt = optionById.get(optionId);
    if (!opt) continue;
    for (const u of opt.unlocks) out[u.missionId] = u.effect;
  }
  return out;
}

/** Progresso da campanha em %: decisões respondidas / decisões totais. */
export function campaignProgress(campaign: Campaign, picks: Picks): number {
  const total = campaign.decisions.length;
  if (!total) return 0;
  const answered = campaign.decisions.filter((d) => picks[d.id]).length;
  return Math.round((answered / total) * 100);
}
