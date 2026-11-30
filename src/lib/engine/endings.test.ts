import { describe, expect, it } from "vitest";
import { applyPicks, campaignProgress, evaluateEndings, missionLocks, predictEnding } from "./endings";
import { campaign } from "@/lib/data/seed";

describe("motor de finais", () => {
  it("estado inicial usa defaults das flags", () => {
    const flags = applyPicks(campaign, {});
    expect(flags["relationship"]).toBe(0);
    expect(flags["family_savings"]).toBe(0);
    expect(flags["deal_taken"]).toBe(0);
  });

  it("aplica deltas de score e clampa no máximo", () => {
    const picks: Record<string, string> = {};
    for (const opt of campaign.options) {
      if (opt.effects.some((e) => e.flagKey === "relationship" && e.delta > 0)) picks[opt.decisionId] = opt.id;
    }
    const flags = applyPicks(campaign, picks);
    expect(flags["relationship"]).toBeLessThanOrEqual(100);
    expect(flags["relationship"]).toBeGreaterThan(0);
  });

  it("prevê final exato quando todas as condições fecham", () => {
    const picks: Record<string, string> = {};
    for (const d of campaign.decisions) {
      const first = campaign.options.find((o) => o.decisionId === d.id);
      if (first) picks[d.id] = first.id;
    }
    const { result, exact } = predictEnding(campaign, picks);
    expect(result.ending).toBeTruthy();
    expect(typeof exact).toBe("boolean");
  });

  it("vários finais fechados: vence o de maior prioridade", () => {
    // Swim for It com relação alta e pouco dinheiro, mas perfil violento:
    // fecha "Fuga Frustrada" (60) e "Jason Leva a Culpa" (45) — vence a prioridade maior.
    const flags = { relationship: 90, family_savings: 50, profile_jason: 80, profile_lucia: 10, deal_taken: 0, swim: 1, tower_defend: 0 };
    const exact = evaluateEndings(campaign.endings, flags).filter((m) => m.met);
    expect(exact.length).toBeGreaterThan(1);
    const winner = [...exact].sort((a, b) => b.ending.priority - a.ending.priority)[0];
    expect(winner.ending.slug).toBe("fuga-frustrada");
  });

  it("registra missões desbloqueadas/bloqueadas", () => {
    const withUnlock = campaign.options.find((o) => o.unlocks.length > 0);
    if (withUnlock) {
      const locks = missionLocks(campaign, { [withUnlock.decisionId]: withUnlock.id });
      expect(Object.keys(locks).length).toBeGreaterThan(0);
    }
  });

  it("progresso reflete decisões respondidas", () => {
    expect(campaignProgress(campaign, {})).toBe(0);
    const all: Record<string, string> = {};
    for (const d of campaign.decisions) {
      const first = campaign.options.find((o) => o.decisionId === d.id);
      if (first) all[d.id] = first.id;
    }
    expect(campaignProgress(campaign, all)).toBe(100);
  });
});
