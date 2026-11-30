"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SimulatorState {
  picks: Record<string, string>; // decisionId -> optionId
  setPick: (decisionId: string, optionId: string) => void;
  removePick: (decisionId: string) => void;
  reset: () => void;
  importPicks: (picks: Record<string, string>) => void;
}

export const useSimulator = create<SimulatorState>()(
  persist(
    (set) => ({
      picks: {},
      setPick: (decisionId, optionId) => set((s) => ({ picks: { ...s.picks, [decisionId]: optionId } })),
      removePick: (decisionId) =>
        set((s) => {
          const next = { ...s.picks };
          delete next[decisionId];
          return { picks: next };
        }),
      reset: () => set({ picks: {} }),
      importPicks: (picks) => set({ picks })
    }),
    { name: "leonida-paths:simulator" }
  )
);
