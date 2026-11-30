"use client";
import { useEffect, useMemo, useState } from "react";
import { ReactFlow, Background, Controls, MiniMap, type Edge, type Node } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import ELK from "elkjs/lib/elk.bundled.js";
import type { Campaign } from "@/lib/data/types";
import { useLocale } from "next-intl";

const elk = new ELK();

interface Props {
  campaign: Campaign;
  chapterId?: number;
  picks?: Record<string, string>;
  onPick?: (decisionId: string, optionId: string) => void;
  height?: number;
}

/** Mapa interativo: capítulos → missões → decisões → opções → finais. */
export default function BranchMap({ campaign, chapterId, picks = {}, onPick, height = 560 }: Props) {
  const locale = useLocale();
  const pt = locale === "pt";
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);

  const { rawNodes, rawEdges } = useMemo(() => {
    const rn: Node[] = [];
    const re: Edge[] = [];
    const missions = campaign.missions
      .filter((m) => (chapterId ? m.chapterId === chapterId : true))
      .sort((a, b) => a.chapterId - b.chapterId || a.orderIndex - b.orderIndex);
    let prevMission: string | null = null;
    for (const m of missions) {
      const nid = m.id;
      rn.push({
        id: nid,
        data: { label: `${pt ? m.titlePt : m.titleEn}${m.isOptional ? " ◇" : ""}` },
        position: { x: 0, y: 0 },
        style: {
          background: "#160D24", color: "#F5EEFF", border: "1px solid #FF8A3D",
          borderRadius: 10, fontSize: 11, width: 170, padding: 6
        }
      });
      if (prevMission && !chapterId) {
        re.push({ id: `seq-${prevMission}-${nid}`, source: prevMission, target: nid, style: { stroke: "#A99BC4", opacity: 0.25 } });
      }
      prevMission = nid;
      const decisions = campaign.decisions.filter((d) => d.missionId === m.id);
      for (const d of decisions) {
        rn.push({
          id: d.id,
          data: { label: `⚡ ${pt ? d.promptPt : d.promptEn}` },
          position: { x: 0, y: 0 },
          style: {
            background: "#22143A", color: "#F5EEFF", border: "2px solid #22E4FF",
            borderRadius: 10, fontSize: 10, width: 190, padding: 6
          }
        });
        re.push({ id: `e-${m.id}-${d.id}`, source: m.id, target: d.id, style: { stroke: "#22E4FF" } });
        const opts = campaign.options.filter((o) => o.decisionId === d.id);
        for (const o of opts) {
          const picked = picks[d.id] === o.id;
          rn.push({
            id: o.id,
            data: { label: `${picked ? "✔ " : ""}${pt ? o.labelPt : o.labelEn}` },
            position: { x: 0, y: 0 },
            style: {
              background: picked ? "#2EE59D22" : "#160D24",
              color: picked ? "#2EE59D" : "#A99BC4",
              border: `2px solid ${picked ? "#2EE59D" : "#FF2E88"}`,
              borderRadius: 10, fontSize: 10, width: 160, padding: 6, cursor: onPick ? "pointer" : "default"
            }
          });
          re.push({
            id: `e-${d.id}-${o.id}`,
            source: d.id, target: o.id,
            animated: picked,
            style: {
              stroke: picked ? "#2EE59D" : "#FF2E88",
              strokeWidth: picked ? 3 : 1.5,
              transition: "stroke-dashoffset 600ms"
            }
          });
        }
      }
    }
    return { rawNodes: rn, rawEdges: re };
  }, [campaign, chapterId, picks, pt, onPick]);

  useEffect(() => {
    let alive = true;
    const graph = {
      id: "root",
      layoutOptions: {
        "elk.algorithm": "layered",
        "elk.direction": "RIGHT",
        "elk.spacing.nodeNode": "28",
        "elk.layered.spacing.nodeNodeBetweenLayers": "60"
      },
      children: rawNodes.map((n) => ({ id: n.id, width: 200, height: 64 })),
      edges: rawEdges.map((e) => ({ id: e.id, sources: [e.source], targets: [e.target] }))
    };
    elk.layout(graph).then((res: any) => {
      if (!alive) return;
      const pos = new Map<string, { x: number; y: number }>((res.children ?? []).map((c: any) => [c.id, { x: c.x ?? 0, y: c.y ?? 0 }]));
      setNodes(rawNodes.map((n) => ({ ...n, position: pos.get(n.id) ?? { x: 0, y: 0 } })));
      setEdges(rawEdges);
    }).catch(() => {
      if (!alive) return;
      setNodes(rawNodes.map((n, i) => ({ ...n, position: { x: (i % 4) * 240, y: Math.floor(i / 4) * 110 } })));
      setEdges(rawEdges);
    });
    return () => { alive = false; };
  }, [rawNodes, rawEdges]);

  return (
    <div style={{ height }} className="overflow-hidden rounded-xl border border-surface-2 bg-bg" role="application" aria-label="mapa de ramificações">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        minZoom={0.1}
        nodesFocusable
        edgesFocusable={false}
        nodesConnectable={false}
        nodesDraggable={false}
        colorMode="dark"
        onNodeClick={(_, node) => {
          if (!onPick) return;
          const opt = campaign.options.find((o) => o.id === node.id);
          if (opt) onPick(opt.decisionId, opt.id);
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#22143A" gap={24} />
        <MiniMap pannable zoomable nodeColor="#22143A" maskColor="#0B0614cc" />
        <Controls showInteractive={false} />
      </ReactFlow>
    </div>
  );
}
