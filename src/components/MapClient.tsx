"use client";
import dynamic from "next/dynamic";
import type { Campaign } from "@/lib/data/types";
import { useSimulator } from "@/lib/store/simulator";

const BranchMap = dynamic(() => import("./BranchMap"), { ssr: false, loading: () => <div className="flex h-[70vh] items-center justify-center text-text-muted">…</div> });

export default function MapClient({ campaign }: { campaign: Campaign }) {
  const picks = useSimulator((s) => s.picks);
  const setPick = useSimulator((s) => s.setPick);
  return <BranchMap campaign={campaign} picks={picks} onPick={setPick} height={Math.round(typeof window !== "undefined" ? window.innerHeight * 0.72 : 640)} />;
}
