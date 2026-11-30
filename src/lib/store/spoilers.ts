"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SpoilerState {
  chapter: number; // até qual capítulo o usuário liberou (0 = nada)
  setChapter: (n: number) => void;
}

export const useSpoilers = create<SpoilerState>()(
  persist((set) => ({ chapter: 1, setChapter: (chapter) => set({ chapter }) }), {
    name: "leonida-paths:spoilers"
  })
);
