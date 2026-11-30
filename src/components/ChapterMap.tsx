"use client";
import dynamic from "next/dynamic";
import type { Campaign } from "@/lib/data/types";

const BranchMap = dynamic(() => import("./BranchMap"), { ssr: false, loading: () => <div className="flex h-[70vh] items-center justify-center text-text-muted">…</div> });

export default function ChapterMap({ campaign, chapterId }: { campaign: Campaign; chapterId?: number }) {
  return <BranchMap campaign={campaign} chapterId={chapterId} className="flex h-[70vh] flex-col" />;
}
