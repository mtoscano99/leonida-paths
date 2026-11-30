"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  useReactFlow,
  type Edge,
  type Node,
  type NodeProps
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import ELK from "elkjs/lib/elk.bundled.js";
import type { Campaign, Confidence } from "@/lib/data/types";
import { useLocale } from "next-intl";
import { Zap, Check, Lock, Unlock, Shuffle, Star, X } from "lucide-react";

const elk = new ELK();

const CONF_COLOR: Record<Confidence, string> = {
  confirmed: "#2EE59D",
  community: "#FF8A3D",
  unverified: "#A99BC4"
};

type MissionNodeData = {
  kind: "mission";
  title: string;
  chapter: number;
  character: string;
  choiceCount: number;
  focused: boolean;
};
type DecisionNodeData = {
  kind: "decision";
  prompt: string;
  impact: number;
};
type OptionNodeData = {
  kind: "option";
  label: string;
  confidence: Confidence;
  picked: boolean;
  hasInfo: boolean;
};
type FlowNode = Node<MissionNodeData | DecisionNodeData | OptionNodeData>;

function MissionNode({ data }: NodeProps) {
  const d = data as MissionNodeData;
  return (
    <div
      className={`w-[200px] rounded-xl border-2 bg-[#160D24] p-2.5 shadow-lg transition-all ${
        d.focused ? "border-sunset-orange shadow-[0_0_18px_#FF8A3D55]" : "border-sunset-orange/50"
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-sunset-orange/60" />
      <p className="text-[9px] uppercase tracking-widest text-sunset-orange">Cap. {d.chapter} · {d.character}</p>
      <p className="mt-0.5 text-[12px] font-semibold leading-tight text-[#F5EEFF]">{d.title}</p>
      {d.choiceCount > 0 ? (
        <p className="mt-1 inline-block rounded-full bg-neon-cyan/15 px-2 py-0.5 text-[9px] font-bold text-neon-cyan">
          <Zap size={9} className="mr-0.5 inline" aria-hidden />{d.choiceCount} {d.choiceCount === 1 ? "escolha" : "escolhas"}
        </p>
      ) : (
        <p className="mt-1 text-[9px] text-[#A99BC4]">sem escolha registrada</p>
      )}
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-0 !bg-sunset-orange/60" />
    </div>
  );
}

function DecisionNode({ data }: NodeProps) {
  const d = data as DecisionNodeData;
  return (
    <div className="w-[210px] rounded-xl border-2 border-neon-cyan bg-[#22143A] p-2.5 shadow-[0_0_14px_#22E4FF33]">
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-neon-cyan/60" />
      <p className="flex items-start gap-1 text-[11px] font-medium leading-tight text-[#F5EEFF]"><Zap size={12} className="mt-0.5 shrink-0 text-neon-cyan" aria-hidden />{d.prompt}</p>
      <p className="mt-1 flex gap-0.5" aria-label={`impacto ${d.impact}/5`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={10} aria-hidden className={i <= d.impact ? "fill-sunset-yellow text-sunset-yellow" : "text-[#A99BC4]"} />
        ))}
      </p>
      <Handle type="source" position={Position.Right} className="!h-2 !w-2 !border-0 !bg-neon-cyan/60" />
    </div>
  );
}

function OptionNode({ data }: NodeProps) {
  const d = data as OptionNodeData;
  return (
    <div
      className={`w-[190px] cursor-pointer rounded-xl border-2 p-2.5 transition-all ${
        d.picked
          ? "border-palm-green bg-palm-green/15 shadow-[0_0_14px_#2EE59D44]"
          : "border-neon-pink/70 bg-[#160D24] hover:border-neon-pink hover:shadow-[0_0_12px_#FF2E8844]"
      }`}
    >
      <Handle type="target" position={Position.Left} className="!h-2 !w-2 !border-0 !bg-neon-pink/60" />
      <div className="flex items-start gap-1.5">
        <span
          className="mt-1 inline-block h-2 w-2 shrink-0 rounded-full"
          style={{ background: CONF_COLOR[d.confidence] }}
          title={d.confidence}
        />
        <p className={`text-[11px] leading-tight ${d.picked ? "font-semibold text-palm-green" : "text-[#F5EEFF]"}`}>
          {d.picked ? <Check size={12} className="mr-1 inline" aria-hidden /> : null}{d.label}
        </p>
      </div>
      <p className="mt-1 text-right text-[9px] text-[#A99BC4]">{d.hasInfo ? "o que acontece →" : "sem detalhe nas fontes"}</p>
    </div>
  );
}

const nodeTypes = { mission: MissionNode, decision: DecisionNode, option: OptionNode };

interface Props {
  campaign: Campaign;
  chapterId?: number;
  picks?: Record<string, string>;
  onPick?: (decisionId: string, optionId: string) => void;
  className?: string;
}

function MapInner({ campaign, chapterId, picks = {}, onPick, className }: Props) {
  const locale = useLocale();
  const pt = locale === "pt";
  const { fitView, setCenter, getNode } = useReactFlow();
  const [nodes, setNodes] = useState<FlowNode[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [chapterFilter, setChapterFilter] = useState<number | null>(chapterId ?? null);
  const fitAfterLayout = useRef(true);
  const [focusMission, setFocusMission] = useState<string | null>(null);
  const [selected, setSelected] = useState<{ decisionId: string; optionId: string } | null>(null);

  const effectiveChapter = chapterId ?? chapterFilter;

  const { rawNodes, rawEdges } = useMemo(() => {
    const rn: FlowNode[] = [];
    const re: Edge[] = [];
    const missions = campaign.missions
      .filter((m) => (effectiveChapter ? m.chapterId === effectiveChapter : true))
      .sort((a, b) => a.chapterId - b.chapterId || a.orderIndex - b.orderIndex);
    let prevMission: string | null = null;
    for (const m of missions) {
      const decisions = campaign.decisions.filter((d) => d.missionId === m.id);
      rn.push({
        id: m.id,
        type: "mission",
        data: {
          kind: "mission",
          title: pt ? m.titlePt : m.titleEn,
          chapter: m.chapterId,
          character: m.character,
          choiceCount: decisions.length,
          focused: focusMission === m.id
        },
        position: { x: 0, y: 0 }
      });
      if (prevMission && !effectiveChapter) {
        re.push({ id: `seq-${prevMission}-${m.id}`, source: prevMission, target: m.id, style: { stroke: "#A99BC4", opacity: 0.22 } });
      }
      prevMission = m.id;
      for (const d of decisions) {
        rn.push({
          id: d.id,
          type: "decision",
          data: { kind: "decision", prompt: pt ? d.promptPt : d.promptEn, impact: d.impact },
          position: { x: 0, y: 0 }
        });
        re.push({ id: `e-${m.id}-${d.id}`, source: m.id, target: d.id, style: { stroke: "#22E4FF", opacity: 0.7 } });
        const opts = campaign.options.filter((o) => o.decisionId === d.id);
        for (const o of opts) {
          const picked = picks[d.id] === o.id;
          rn.push({
            id: o.id,
            type: "option",
            data: {
              kind: "option",
              label: pt ? o.labelPt : o.labelEn,
              confidence: o.confidence,
              picked,
              hasInfo: Boolean(o.consequencePt || o.consequenceEn || o.longTermPt || o.longTermEn || o.unlocks.length)
            },
            position: { x: 0, y: 0 }
          });
          re.push({
            id: `e-${d.id}-${o.id}`,
            source: d.id,
            target: o.id,
            animated: picked,
            style: { stroke: picked ? "#2EE59D" : "#FF2E88", strokeWidth: picked ? 3 : 1.5, opacity: picked ? 1 : 0.55 }
          });
        }
      }
    }
    return { rawNodes: rn, rawEdges: re };
  }, [campaign, effectiveChapter, picks, pt, focusMission]);

  useEffect(() => {
    let alive = true;
    const graph = {
      id: "root",
      layoutOptions: {
        "elk.algorithm": "layered",
        "elk.direction": "RIGHT",
        "elk.spacing.nodeNode": "26",
        "elk.layered.spacing.nodeNodeBetweenLayers": "70"
      },
      children: rawNodes.map((n) => ({ id: n.id, width: 220, height: 78 })),
      edges: rawEdges.map((e) => ({ id: e.id, sources: [e.source], targets: [e.target] }))
    };
    elk
      .layout(graph)
      .then((res: { children?: { id: string; x?: number; y?: number }[] }) => {
        if (!alive) return;
        const pos = new Map((res.children ?? []).map((c) => [c.id, { x: c.x ?? 0, y: c.y ?? 0 }]));
        setNodes(rawNodes.map((n) => ({ ...n, position: pos.get(n.id) ?? { x: 0, y: 0 } })));
        setEdges(rawEdges);
        if (fitAfterLayout.current) {
          fitAfterLayout.current = false;
          setTimeout(() => fitView({ duration: 500, padding: 0.15 }), 60);
        }
      })
      .catch(() => {
        if (!alive) return;
        setNodes(rawNodes.map((n, i) => ({ ...n, position: { x: (i % 4) * 260, y: Math.floor(i / 4) * 120 } })));
        setEdges(rawEdges);
      });
    return () => {
      alive = false;
    };
  }, [rawNodes, rawEdges]);

  // Re-fit after the chapter filter changes: elk layout is async, so the fit
  // runs in the layout resolution above (fitAfterLayout) once positions land.
  useEffect(() => {
    fitAfterLayout.current = true;
  }, [effectiveChapter]);

  function focusOnMission(missionId: string) {
    const node = getNode(missionId);
    if (!node) return;
    setFocusMission(missionId);
    setCenter(node.position.x + 110, node.position.y + 40, { zoom: 1.1, duration: 500 });
  }

  const selectedInfo = useMemo(() => {
    if (!selected) return null;
    const decision = campaign.decisions.find((d) => d.id === selected.decisionId);
    const option = campaign.options.find((o) => o.id === selected.optionId);
    const mission = decision ? campaign.missions.find((m) => m.id === decision.missionId) : null;
    if (!decision || !option || !mission) return null;
    return { decision, option, mission };
  }, [selected, campaign]);

  const flagLabel = (key: string) => {
    const f = campaign.flags.find((x) => x.key === key);
    return f ? (pt ? f.labelPt : f.labelEn) : key;
  };

  const confLabel: Record<Confidence, string> = pt
    ? { confirmed: "confirmado por guia", community: "reportado pela comunidade", unverified: "não verificado" }
    : { confirmed: "guide-confirmed", community: "community-reported", unverified: "unverified" };

  return (
    <div className={className ?? "flex h-[76vh] flex-col"}>
      {!chapterId && (
        <div className="mb-2 flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setChapterFilter(null)}
            className={`rounded-full border px-3 py-1 text-xs transition-colors ${chapterFilter === null ? "border-neon-cyan bg-neon-cyan/15 text-neon-cyan" : "border-surface-2 text-text-muted hover:border-neon-cyan/60"}`}
          >
            {pt ? "Todos" : "All"}
          </button>
          {campaign.chapters.map((c) => (
            <button
              key={c.id}
              onClick={() => setChapterFilter(c.number)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${chapterFilter === c.number ? "border-neon-cyan bg-neon-cyan/15 text-neon-cyan" : "border-surface-2 text-text-muted hover:border-neon-cyan/60"}`}
            >
              Cap. {c.number}
            </button>
          ))}
          <span className="ml-auto hidden text-[11px] text-text-muted md:inline">
            {pt ? "Clique numa missão para focar · clique numa escolha para ver o que acontece" : "Click a mission to focus · click a choice to see what happens"}
          </span>
        </div>
      )}
      <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl border border-surface-2 bg-bg" role="application" aria-label="mapa de ramificações">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          minZoom={0.05}
          maxZoom={2}
          panOnDrag
          zoomOnScroll
          zoomOnPinch
          nodesFocusable
          edgesFocusable={false}
          nodesConnectable={false}
          nodesDraggable={false}
          colorMode="dark"
          onPaneClick={() => {
            setFocusMission(null);
            setSelected(null);
          }}
          onNodeClick={(_, node) => {
            const data = node.data as MissionNodeData | DecisionNodeData | OptionNodeData;
            if (data.kind === "mission") {
              focusOnMission(node.id);
              return;
            }
            if (data.kind === "option") {
              const opt = campaign.options.find((o) => o.id === node.id);
              if (!opt) return;
              onPick?.(opt.decisionId, opt.id);
              setSelected({ decisionId: opt.decisionId, optionId: opt.id });
              return;
            }
            if (data.kind === "decision") {
              const dec = campaign.decisions.find((d) => d.id === node.id);
              if (dec) focusOnMission(dec.missionId);
            }
          }}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#22143A" gap={24} />
          <MiniMap pannable zoomable nodeColor="#22143A" maskColor="#0B0614cc" />
          <Controls showInteractive={false} />
        </ReactFlow>

        <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex flex-wrap gap-3 rounded-lg bg-[#0B0614cc] px-3 py-1.5 text-[10px] text-text-muted backdrop-blur">
          {(Object.keys(CONF_COLOR) as Confidence[]).map((c) => (
            <span key={c} className="flex items-center gap-1">
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: CONF_COLOR[c] }} />
              {confLabel[c]}
            </span>
          ))}
        </div>

        {selectedInfo && (
          <aside className="absolute right-2 top-2 z-20 flex max-h-[calc(100%-1rem)] w-[300px] flex-col overflow-y-auto rounded-xl border border-surface-2 bg-[#160D24f2] p-4 shadow-2xl backdrop-blur">
            <button
              onClick={() => setSelected(null)}
              aria-label={pt ? "Fechar" : "Close"}
              className="absolute right-2 top-2 rounded-md px-2 py-0.5 text-text-muted hover:bg-surface-2 hover:text-text"
            >
              <X size={14} aria-hidden />
            </button>
            <p className="text-[10px] uppercase tracking-widest text-sunset-orange">
              {pt ? selectedInfo.mission.titlePt : selectedInfo.mission.titleEn}
            </p>
            <h3 className="mt-1 text-sm font-semibold text-neon-cyan">
              <Zap size={13} className="mr-1 inline" aria-hidden />{pt ? selectedInfo.decision.promptPt : selectedInfo.decision.promptEn}
            </h3>
            <p className="mt-2 text-base font-medium text-text">
              {pt ? selectedInfo.option.labelPt : selectedInfo.option.labelEn}
            </p>
            <span
              className="mt-1 inline-block w-fit rounded-full px-2 py-0.5 text-[10px] font-bold"
              style={{ background: `${CONF_COLOR[selectedInfo.option.confidence]}22`, color: CONF_COLOR[selectedInfo.option.confidence] }}
            >
              {confLabel[selectedInfo.option.confidence]}
            </span>

            <div className="mt-3 space-y-2 text-sm">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-sunset-orange">{pt ? "Na hora" : "Right away"}</p>
                <p className="mt-0.5 text-text-muted">
                  {(pt ? selectedInfo.option.consequencePt : selectedInfo.option.consequenceEn) ??
                    (pt ? "As fontes não registram consequência imediata." : "No immediate consequence recorded in the sources.")}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-sunset-yellow">{pt ? "Adiante" : "Down the line"}</p>
                <p className="mt-0.5 text-text-muted">
                  {(pt ? selectedInfo.option.longTermPt : selectedInfo.option.longTermEn) ??
                    (pt ? "Nada registrado mais adiante nas fontes." : "Nothing recorded further on in the sources.")}
                </p>
              </div>
              {selectedInfo.option.unlocks.length > 0 && (
                <ul className="space-y-1 text-xs text-neon-cyan">
                  {selectedInfo.option.unlocks.map((u, i) => {
                    const target = campaign.missions.find((m) => m.id === u.missionId);
                    return (
                      <li key={i}>
                        {u.effect === "unlocks" ? <Unlock size={12} className="mr-1 inline" aria-hidden /> : u.effect === "locks" ? <Lock size={12} className="mr-1 inline" aria-hidden /> : <Shuffle size={12} className="mr-1 inline" aria-hidden />}{" "}
                        {target ? (pt ? target.titlePt : target.titleEn) : u.missionId}
                        {(pt ? u.notePt : u.noteEn) ? ` — ${pt ? u.notePt : u.noteEn}` : ""}
                      </li>
                    );
                  })}
                </ul>
              )}
              {selectedInfo.option.effects.length > 0 && (
                <p className="text-[11px] uppercase tracking-wider text-text-muted">
                  {selectedInfo.option.effects.map((e) => `${flagLabel(e.flagKey)} ${e.delta > 0 ? "+" : ""}${e.delta}`).join(" · ")}
                </p>
              )}
              {selectedInfo.option.sources?.length ? (
                <p className="text-[11px] text-text-muted">
                  {pt ? "Fonte: " : "Source: "}
                  {selectedInfo.option.sources.map((s, i) => (
                    <span key={i}>
                      {i > 0 && ", "}
                      <a href={s} target="_blank" rel="noopener noreferrer" className="text-neon-cyan hover:underline">
                        {new URL(s).hostname.replace("www.", "")}
                      </a>
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

/** Mapa interativo: capítulos → missões → decisões → opções, com foco e detalhe por escolha. */
export default function BranchMap(props: Props) {
  return (
    <ReactFlowProvider>
      <MapInner {...props} />
    </ReactFlowProvider>
  );
}
