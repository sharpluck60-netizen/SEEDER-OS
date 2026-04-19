import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import {
  Check, Clapperboard, Copy, Film, Plus, Save, Trash2,
  ArrowRight, ChevronDown, ChevronUp, ExternalLink, Circle,
  Clock, Sparkles, Camera, LayoutGrid, List,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type ProductionStage = "idea" | "director" | "dop" | "prompts" | "generated" | "approved";

type ProductionScene = {
  id: string;
  title: string;
  project: string;
  stage: ProductionStage;
  description: string;
  directorHandoff: string;
  dopName: string;
  shotList: string;
  promptNotes: string;
  assetUrl: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

const boardStorageKey = "movie-production-board-scenes";
const DOP_HANDOFF_KEY = "director-lab-dop-handoff";

const STAGES: Array<{ key: ProductionStage; label: string; helper: string; color: string; accent: string }> = [
  { key: "idea", label: "Scene Idea", helper: "Raw concept or unfinished scene", color: "border-[#00ffcc]/20", accent: "text-[#00ffcc]/50" },
  { key: "director", label: "Director Ready", helper: "Story, emotion, blocking, sound", color: "border-blue-500/20", accent: "text-blue-400/60" },
  { key: "dop", label: "DOP Ready", helper: "Shot list, lens, lighting, continuity", color: "border-violet-500/20", accent: "text-violet-400/60" },
  { key: "prompts", label: "Prompts Ready", helper: "Model prompts copied or saved", color: "border-amber-500/20", accent: "text-amber-400/60" },
  { key: "generated", label: "Generated", helper: "Clip or image exists", color: "border-orange-500/20", accent: "text-orange-400/60" },
  { key: "approved", label: "Approved", helper: "Final scene locked", color: "border-[#ff00ff]/25", accent: "text-[#ff00ff]/60" },
];

const STAGE_ORDER: ProductionStage[] = ["idea", "director", "dop", "prompts", "generated", "approved"];

function safeLoadScenes(): ProductionScene[] {
  try {
    const raw = localStorage.getItem(boardStorageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveScenes(scenes: ProductionScene[]) {
  localStorage.setItem(boardStorageKey, JSON.stringify(scenes));
}

function formatSceneExport(scene: ProductionScene): string {
  return `[MOVIE PRODUCTION SCENE]\n` +
    `Title: ${scene.title}\n` +
    `Project: ${scene.project || "Untitled movie"}\n` +
    `Status: ${STAGES.find((s) => s.key === scene.stage)?.label || scene.stage}\n` +
    `Description: ${scene.description || "—"}\n\n` +
    `Director Lab Handoff:\n${scene.directorHandoff || "—"}\n\n` +
    `DOP: ${scene.dopName || "—"}\n` +
    `Shot List:\n${scene.shotList || "—"}\n\n` +
    `Prompt Notes:\n${scene.promptNotes || "—"}\n\n` +
    `Generated Asset:\n${scene.assetUrl || "—"}\n\n` +
    `Production Notes:\n${scene.notes || "—"}`;
}

function timeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

function SceneCard({
  scene, isSelected, onClick, onDelete, onCopy, copiedId,
}: {
  scene: ProductionScene; isSelected: boolean;
  onClick: () => void; onDelete: () => void;
  onCopy: () => void; copiedId: string | null;
}) {
  const stage = STAGES.find(s => s.key === scene.stage)!;
  const fromDirector = scene.directorHandoff?.includes("DIRECTOR LAB");
  return (
    <div
      className={cn(
        "border bg-black/30 transition-all cursor-pointer group",
        isSelected ? "border-[#ff00ff]/50 bg-[#ff00ff]/5" : `${stage.color} hover:border-[#00ffcc]/30`,
      )}
      onClick={onClick}
    >
      <div className="p-3">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              {fromDirector && (
                <span className="text-[7px] text-[#00ffcc]/50 border border-[#00ffcc]/20 px-1 py-0.5 tracking-widest shrink-0">LAB</span>
              )}
              <p className="text-[10px] text-white font-bold leading-tight truncate">{scene.title}</p>
            </div>
            <p className="text-[8px] text-[#00ffcc]/30 truncate">{scene.project || "Untitled project"}</p>
          </div>
          <div className="flex items-center gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={(e) => { e.stopPropagation(); onCopy(); }} className="p-1 hover:text-[#00ffcc]">
              {copiedId === scene.id ? <Check className="w-3 h-3 text-[#ff00ff]" /> : <Copy className="w-3 h-3 text-[#00ffcc]/40" />}
            </button>
            <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 hover:text-red-400">
              <Trash2 className="w-3 h-3 text-[#00ffcc]/20" />
            </button>
          </div>
        </div>
        {scene.description && (
          <p className="text-[8px] text-[#00ffcc]/25 line-clamp-2 leading-relaxed mb-2">{scene.description}</p>
        )}
        <div className="flex items-center justify-between">
          <span className={cn("text-[7px] tracking-widest", stage.accent)}>{stage.label.toUpperCase()}</span>
          <span className="text-[7px] text-[#00ffcc]/20">{timeAgo(scene.updatedAt)}</span>
        </div>
      </div>

      {/* Quick actions — visible when selected */}
      {isSelected && (
        <div className="border-t border-[#ff00ff]/10 grid grid-cols-2 divide-x divide-[#ff00ff]/10">
          <Link href="/director-lab" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-center gap-1 py-2 text-[8px] text-[#00ffcc]/40 hover:text-[#00ffcc]/80 hover:bg-[#00ffcc]/5 transition-all">
              <Clapperboard className="w-2.5 h-2.5" /> DIRECTOR LAB
            </div>
          </Link>
          <Link href="/cinematographer-studio" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-center gap-1 py-2 text-[8px] text-[#00ffcc]/40 hover:text-[#00ffcc]/80 hover:bg-[#00ffcc]/5 transition-all">
              <Camera className="w-2.5 h-2.5" /> DOP STUDIO
            </div>
          </Link>
        </div>
      )}
    </div>
  );
}

export function MovieProductionBoard() {
  const { toast } = useToast();
  const [scenes, setScenes] = useState<ProductionScene[]>([]);
  const [newScene, setNewScene] = useState({ title: "", project: "", description: "" });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [view, setView] = useState<"kanban" | "list">("kanban");
  const [pendingHandoff, setPendingHandoff] = useState<string | null>(null);
  const [handoffExpanded, setHandoffExpanded] = useState(false);
  const [detailExpanded, setDetailExpanded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const loaded = safeLoadScenes();
    setScenes(loaded);
    setSelectedId(loaded[0]?.id ?? null);
    const handoff = localStorage.getItem(DOP_HANDOFF_KEY);
    if (handoff) setPendingHandoff(handoff);
  }, []);

  const selectedScene = useMemo(
    () => scenes.find((s) => s.id === selectedId) ?? scenes[0] ?? null,
    [scenes, selectedId]
  );

  const boardStats = useMemo(() => ({
    total: scenes.length,
    approved: scenes.filter(s => s.stage === "approved").length,
    generated: scenes.filter(s => s.stage === "generated" || s.stage === "approved").length,
    needsDop: scenes.filter(s => s.stage === "director").length,
    inProgress: scenes.filter(s => !["idea", "approved"].includes(s.stage)).length,
  }), [scenes]);

  function persist(next: ProductionScene[]) { setScenes(next); saveScenes(next); }

  function addScene() {
    const title = newScene.title.trim();
    if (!title) {
      toast({ title: "Scene title required", variant: "destructive" });
      return;
    }
    const now = new Date().toISOString();
    const scene: ProductionScene = {
      id: `scene-${Date.now()}`, title,
      project: newScene.project.trim(), stage: "idea",
      description: newScene.description.trim(),
      directorHandoff: "", dopName: "", shotList: "",
      promptNotes: "", assetUrl: "", notes: "",
      createdAt: now, updatedAt: now,
    };
    const next = [scene, ...scenes];
    persist(next);
    setSelectedId(scene.id);
    setNewScene({ title: "", project: "", description: "" });
    toast({ title: "Scene added to board" });
  }

  function updateScene(id: string, patch: Partial<ProductionScene>) {
    persist(scenes.map(s => s.id === id ? { ...s, ...patch, updatedAt: new Date().toISOString() } : s));
  }

  function advanceStage(scene: ProductionScene) {
    const idx = STAGE_ORDER.indexOf(scene.stage);
    if (idx < STAGE_ORDER.length - 1) updateScene(scene.id, { stage: STAGE_ORDER[idx + 1] });
  }

  function deleteScene(id: string) {
    const next = scenes.filter(s => s.id !== id);
    persist(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
    toast({ title: "Scene removed" });
  }

  async function copyScene(scene: ProductionScene) {
    await navigator.clipboard.writeText(formatSceneExport(scene));
    setCopiedId(scene.id);
    setTimeout(() => setCopiedId(null), 1800);
    toast({ title: "Scene copied" });
  }

  async function copyBoard() {
    const text = scenes.map(formatSceneExport).join("\n\n════════════════════════════════\n\n");
    await navigator.clipboard.writeText(text || "No scenes on the board yet.");
    toast({ title: "Full board copied" });
  }

  function importHandoff() {
    if (!pendingHandoff) return;
    const titleMatch = pendingHandoff.match(/TITLE:\s*(.+)/);
    const sceneMatch = pendingHandoff.match(/SCENE:\s*(.+)/);
    const projectMatch = pendingHandoff.match(/TITLE:\s*(.+)/);
    const title = sceneMatch?.[1]?.trim() || titleMatch?.[1]?.trim() || "Imported Scene";
    const project = projectMatch?.[1]?.trim() || "Imported Project";
    const now = new Date().toISOString();
    const scene: ProductionScene = {
      id: `director-import-${Date.now()}`, title,
      project, stage: "director",
      description: "Imported from Director Lab",
      directorHandoff: pendingHandoff,
      dopName: "", shotList: "",
      promptNotes: "", assetUrl: "", notes: "",
      createdAt: now, updatedAt: now,
    };
    const next = [scene, ...scenes];
    persist(next);
    setSelectedId(scene.id);
    localStorage.removeItem(DOP_HANDOFF_KEY);
    setPendingHandoff(null);
    toast({ title: "Director Lab brief imported", description: "Scene is now at Director Ready stage." });
  }

  const toggleDetail = (key: string) => setDetailExpanded(p => ({ ...p, [key]: !p[key] }));

  return (
    <div className="min-h-screen bg-[#050a0f] text-[#00ffcc] font-mono p-4 md:p-6 space-y-5">

      {/* Header */}
      <div className="theme-glow-box p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[9px] text-[#00ffcc]/40 tracking-[0.3em] mb-1">MOVIE PIPELINE</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-wider">
            <span className="text-white">PRODUCTION</span>{" "}
            <span className="text-[#ff00ff] glitch-text">BOARD</span>
          </h1>
          <p className="text-[#00ffcc]/50 text-xs mt-1 max-w-2xl">
            Track every scene from idea to Director Lab, DOP Studio, prompt generation, and final approval.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setView(v => v === "kanban" ? "list" : "kanban")}
            className="flex items-center gap-1.5 px-3 py-1.5 border border-[#00ffcc]/20 text-[#00ffcc]/40 hover:text-[#00ffcc]/80 text-[10px] tracking-widest transition-all"
          >
            {view === "kanban" ? <><List className="w-3 h-3" /> LIST</> : <><LayoutGrid className="w-3 h-3" /> KANBAN</>}
          </button>
          <button
            onClick={copyBoard}
            className="flex items-center gap-2 px-4 py-2 border border-[#ff00ff]/40 bg-[#ff00ff]/8 hover:bg-[#ff00ff]/15 text-[#ff00ff] text-[10px] font-bold tracking-wider transition-all"
          >
            <Copy className="w-3 h-3" /> COPY FULL BOARD
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        {[
          { label: "TOTAL", val: boardStats.total, color: "text-white" },
          { label: "IN PROGRESS", val: boardStats.inProgress, color: "text-blue-400" },
          { label: "NEEDS DOP", val: boardStats.needsDop, color: "text-violet-400" },
          { label: "GENERATED", val: boardStats.generated, color: "text-amber-400" },
          { label: "APPROVED", val: boardStats.approved, color: "text-[#ff00ff]" },
        ].map(({ label, val, color }) => (
          <div key={label} className="theme-glow-box p-3">
            <p className="text-[8px] text-[#00ffcc]/35 tracking-wider">{label}</p>
            <p className={cn("text-2xl font-bold mt-0.5", color)}>{val}</p>
          </div>
        ))}
      </div>

      {/* Pending Director Lab Handoff */}
      {pendingHandoff && (
        <div className="border border-[#00ffcc]/30 bg-[#00ffcc]/5">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#00ffcc] animate-pulse" />
              <span className="text-[10px] tracking-[0.2em] text-[#00ffcc]/80 font-bold">DIRECTOR LAB BRIEF WAITING</span>
              <span className="text-[9px] text-[#00ffcc]/40 border border-[#00ffcc]/20 px-1.5 py-0.5">READY TO IMPORT</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setHandoffExpanded(v => !v)}
                className="text-[9px] text-[#00ffcc]/40 hover:text-[#00ffcc]/70 flex items-center gap-1"
              >
                {handoffExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                PREVIEW
              </button>
              <button
                onClick={importHandoff}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#00ffcc]/15 border border-[#00ffcc]/40 text-[#00ffcc] text-[9px] font-bold tracking-widest hover:bg-[#00ffcc]/25 transition-all"
              >
                <Plus className="w-2.5 h-2.5" /> IMPORT TO BOARD
              </button>
              <button
                onClick={() => { localStorage.removeItem(DOP_HANDOFF_KEY); setPendingHandoff(null); }}
                className="text-[9px] text-[#00ffcc]/25 hover:text-red-400 transition-colors px-2"
              >
                DISMISS
              </button>
            </div>
          </div>
          {handoffExpanded && (
            <div className="px-4 pb-3">
              <pre className="text-[9px] text-[#00ffcc]/40 bg-black/40 border border-[#00ffcc]/10 p-3 max-h-48 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                {pendingHandoff.slice(0, 800)}{pendingHandoff.length > 800 ? "\n\n… [truncated — import to see full brief]" : ""}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Add Scene */}
      <div className="theme-glow-box p-4">
        <div className="flex items-center gap-2 mb-3">
          <Plus className="w-3 h-3 text-[#ff00ff]" />
          <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/60">ADD SCENE</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <input
            value={newScene.title}
            onChange={e => setNewScene(p => ({ ...p, title: e.target.value }))}
            onKeyDown={e => e.key === "Enter" && addScene()}
            placeholder="Scene title *"
            className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/50 placeholder:text-[#00ffcc]/18 transition-all"
          />
          <input
            value={newScene.project}
            onChange={e => setNewScene(p => ({ ...p, project: e.target.value }))}
            placeholder="Movie / episode"
            className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/50 placeholder:text-[#00ffcc]/18 transition-all"
          />
          <input
            value={newScene.description}
            onChange={e => setNewScene(p => ({ ...p, description: e.target.value }))}
            placeholder="Short scene description"
            className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/50 placeholder:text-[#00ffcc]/18 transition-all"
          />
          <button
            onClick={addScene}
            className="border border-[#00ffcc]/30 bg-[#00ffcc]/8 hover:bg-[#00ffcc]/18 text-[#00ffcc] text-xs font-bold tracking-wider transition-all px-3 py-2"
          >
            ADD TO BOARD
          </button>
        </div>
      </div>

      {/* Pipeline flow legend */}
      <div className="flex items-center gap-0 overflow-x-auto pb-1">
        {STAGES.map((s, i) => (
          <div key={s.key} className="flex items-center shrink-0">
            <div className={cn("flex items-center gap-1.5 px-2 py-1 border text-[8px] tracking-wider", s.color, s.accent)}>
              <span className="w-1 h-1 rounded-full bg-current" />
              {s.label.toUpperCase()}
              <span className="opacity-40">({scenes.filter(sc => sc.stage === s.key).length})</span>
            </div>
            {i < STAGES.length - 1 && <ArrowRight className="w-3 h-3 text-[#00ffcc]/15 shrink-0" />}
          </div>
        ))}
      </div>

      {/* Board / List */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2">
          {view === "kanban" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {STAGES.map((stage) => {
                const stageScenes = scenes.filter(s => s.stage === stage.key);
                return (
                  <div key={stage.key} className={cn("border bg-black/20 p-3 min-h-[200px]", stage.color)}>
                    <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-[#00ffcc]/8">
                      <div>
                        <p className={cn("text-[10px] font-bold tracking-wider", stage.accent)}>{stage.label}</p>
                        <p className="text-[8px] text-[#00ffcc]/25">{stage.helper}</p>
                      </div>
                      <span className="text-[10px] text-white/60 font-bold">{stageScenes.length}</span>
                    </div>
                    <div className="space-y-2">
                      {stageScenes.length === 0 && (
                        <div className="border border-dashed border-[#00ffcc]/10 p-3 text-center text-[8px] text-[#00ffcc]/18">
                          No scenes
                        </div>
                      )}
                      {stageScenes.map(scene => (
                        <SceneCard
                          key={scene.id} scene={scene}
                          isSelected={selectedScene?.id === scene.id}
                          onClick={() => setSelectedId(scene.id)}
                          onDelete={() => deleteScene(scene.id)}
                          onCopy={() => copyScene(scene)}
                          copiedId={copiedId}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="border border-[#00ffcc]/15 bg-black/20">
              <div className="grid grid-cols-[auto_1fr_auto_auto_auto] gap-0 px-3 py-2 border-b border-[#00ffcc]/10 text-[8px] text-[#00ffcc]/30 tracking-wider">
                <span className="w-6" />
                <span>SCENE</span>
                <span className="px-3 text-center">STAGE</span>
                <span className="px-3 text-center">PROJECT</span>
                <span className="w-20 text-right">UPDATED</span>
              </div>
              {scenes.length === 0 && (
                <div className="p-8 text-center text-[10px] text-[#00ffcc]/20">No scenes on the board yet.</div>
              )}
              {scenes.map(scene => {
                const stage = STAGES.find(s => s.key === scene.stage)!;
                return (
                  <div
                    key={scene.id}
                    onClick={() => setSelectedId(scene.id)}
                    className={cn(
                      "grid grid-cols-[auto_1fr_auto_auto_auto] gap-0 px-3 py-2.5 border-b border-[#00ffcc]/6 cursor-pointer items-center transition-colors hover:bg-[#00ffcc]/5",
                      selectedScene?.id === scene.id && "bg-[#ff00ff]/5 border-l-2 border-l-[#ff00ff]/40"
                    )}
                  >
                    <span className={cn("w-1.5 h-1.5 rounded-full mr-2", stage.key === "approved" ? "bg-[#ff00ff]" : "bg-[#00ffcc]/30")} />
                    <span className="text-[10px] text-white/70 truncate">{scene.title}</span>
                    <span className={cn("text-[8px] px-3 tracking-wider", stage.accent)}>{stage.label}</span>
                    <span className="text-[8px] text-[#00ffcc]/30 px-3 truncate max-w-[120px]">{scene.project || "—"}</span>
                    <span className="text-[7px] text-[#00ffcc]/20 w-20 text-right">{timeAgo(scene.updatedAt)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <div className="space-y-3">
          {selectedScene ? (
            <div className="theme-glow-box p-4 space-y-4">
              {/* Header */}
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[9px] text-[#00ffcc]/40 tracking-widest">SCENE DETAILS</p>
                  <h2 className="text-base text-white font-bold mt-0.5">{selectedScene.title}</h2>
                  {selectedScene.project && (
                    <p className="text-[9px] text-[#00ffcc]/35 mt-0.5">{selectedScene.project}</p>
                  )}
                </div>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => advanceStage(selectedScene)}
                    title="Advance stage"
                    className="p-1.5 border border-[#00ffcc]/20 hover:border-[#00ffcc]/60 text-[#00ffcc]/40 hover:text-[#00ffcc] transition-all text-[8px] tracking-widest"
                  >
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button onClick={() => copyScene(selectedScene)} className="p-1.5 border border-[#00ffcc]/20 hover:border-[#ff00ff] text-[#00ffcc]/40 hover:text-[#ff00ff] transition-all">
                    {copiedId === selectedScene.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                  <button onClick={() => deleteScene(selectedScene.id)} className="p-1.5 border border-red-500/15 hover:border-red-500 text-red-400/40 hover:text-red-400 transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* Stage progress bar */}
              <div>
                <div className="flex gap-0.5 mb-1.5">
                  {STAGE_ORDER.map(s => {
                    const idx = STAGE_ORDER.indexOf(selectedScene.stage);
                    const thisIdx = STAGE_ORDER.indexOf(s);
                    return (
                      <button
                        key={s}
                        onClick={() => updateScene(selectedScene.id, { stage: s })}
                        className={cn(
                          "flex-1 h-1.5 transition-all",
                          thisIdx < idx ? "bg-[#00ffcc]/40" :
                          thisIdx === idx ? "bg-[#ff00ff]" : "bg-[#00ffcc]/10"
                        )}
                        title={STAGES.find(st => st.key === s)?.label}
                      />
                    );
                  })}
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[8px] text-[#00ffcc]/30">
                    Stage {STAGE_ORDER.indexOf(selectedScene.stage) + 1} of {STAGE_ORDER.length}
                  </span>
                  <span className="text-[8px] text-[#ff00ff]/60 font-bold">
                    {STAGES.find(s => s.key === selectedScene.stage)?.label.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Pipeline navigation */}
              <div className="grid grid-cols-2 gap-2">
                <Link href="/director-lab">
                  <div className="flex items-center gap-2 border border-[#00ffcc]/15 hover:border-[#00ffcc]/40 bg-black/30 hover:bg-[#00ffcc]/5 px-3 py-2 transition-all cursor-pointer">
                    <Clapperboard className="w-3 h-3 text-[#00ffcc]/40" />
                    <span className="text-[9px] text-[#00ffcc]/50 tracking-widest">DIRECTOR LAB</span>
                    <ExternalLink className="w-2.5 h-2.5 text-[#00ffcc]/20 ml-auto" />
                  </div>
                </Link>
                <Link href="/cinematographer-studio">
                  <div className="flex items-center gap-2 border border-[#00ffcc]/15 hover:border-[#00ffcc]/40 bg-black/30 hover:bg-[#00ffcc]/5 px-3 py-2 transition-all cursor-pointer">
                    <Camera className="w-3 h-3 text-[#00ffcc]/40" />
                    <span className="text-[9px] text-[#00ffcc]/50 tracking-widest">DOP STUDIO</span>
                    <ExternalLink className="w-2.5 h-2.5 text-[#00ffcc]/20 ml-auto" />
                  </div>
                </Link>
              </div>

              {/* Editable fields — collapsible sections */}
              {[
                { label: "DESCRIPTION", key: "description", rows: 2 },
                { label: "DIRECTOR LAB HANDOFF", key: "directorHandoff", rows: 5 },
                { label: "DOP NAME", key: "dopName", rows: 1 },
                { label: "DOP SHOT LIST", key: "shotList", rows: 4 },
                { label: "PROMPT / GENERATION NOTES", key: "promptNotes", rows: 3 },
                { label: "GENERATED ASSET URL", key: "assetUrl", rows: 1 },
                { label: "PRODUCTION NOTES", key: "notes", rows: 3 },
              ].map(({ label, key, rows }) => {
                const val = String(selectedScene[key as keyof ProductionScene] || "");
                const isOpen = detailExpanded[key] ?? (key === "description");
                return (
                  <div key={key}>
                    <button
                      onClick={() => toggleDetail(key)}
                      className="w-full flex items-center justify-between mb-1.5 group"
                    >
                      <p className="text-[8px] text-[#00ffcc]/35 tracking-widest group-hover:text-[#00ffcc]/60 transition-colors">{label}</p>
                      <div className="flex items-center gap-1">
                        {val && <span className="w-1 h-1 rounded-full bg-[#ff00ff]/50" />}
                        {isOpen ? <ChevronUp className="w-2.5 h-2.5 text-[#00ffcc]/20" /> : <ChevronDown className="w-2.5 h-2.5 text-[#00ffcc]/20" />}
                      </div>
                    </button>
                    {isOpen && (
                      rows === 1 ? (
                        <input
                          value={val}
                          onChange={e => updateScene(selectedScene.id, { [key]: e.target.value })}
                          className="w-full bg-black/40 border border-[#00ffcc]/15 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/50 transition-all"
                        />
                      ) : (
                        <textarea
                          value={val}
                          onChange={e => updateScene(selectedScene.id, { [key]: e.target.value })}
                          rows={rows}
                          className="w-full bg-black/40 border border-[#00ffcc]/15 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/50 resize-none transition-all"
                        />
                      )
                    )}
                  </div>
                );
              })}

              <button
                onClick={() => copyScene(selectedScene)}
                className="w-full flex items-center justify-center gap-2 py-2.5 border border-[#ff00ff]/40 bg-[#ff00ff]/8 hover:bg-[#ff00ff]/18 text-[#ff00ff] text-[10px] font-bold tracking-wider transition-all"
              >
                <Save className="w-3 h-3" /> COPY PRODUCTION PACKAGE
              </button>
            </div>
          ) : (
            <div className="theme-glow-box p-8 text-center space-y-3">
              <Clapperboard className="w-7 h-7 text-[#00ffcc]/15 mx-auto" />
              <p className="text-[10px] text-[#00ffcc]/25">Add a scene to start tracking your movie production.</p>
            </div>
          )}

          {/* Production Flow guide */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center gap-2 mb-3">
              <Film className="w-3 h-3 text-[#ff00ff]" />
              <span className="text-[10px] tracking-[0.2em] text-[#00ffcc]/60">PRODUCTION FLOW</span>
            </div>
            <div className="space-y-2">
              {[
                { icon: Sparkles, label: "Director Lab", desc: "Write or paste your story → AI builds shot plan and audio direction" },
                { icon: Camera, label: "DOP Studio", desc: "Select cinematographer → lock lenses, lighting, and prompt outputs" },
                { icon: Circle, label: "Prompts Ready", desc: "Copy generation prompts into Veo 3, Runway, Grok, or Kling" },
                { icon: Check, label: "Approved", desc: "Mark the scene locked when the clip is final" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="flex gap-2">
                  <Icon className="w-3 h-3 text-[#00ffcc]/30 mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[9px] text-[#00ffcc]/60 font-bold">{label}</p>
                    <p className="text-[8px] text-[#00ffcc]/25 leading-relaxed">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick links */}
          <div className="theme-glow-box p-3">
            <p className="text-[9px] text-[#00ffcc]/30 tracking-widest mb-2">PIPELINE MODULES</p>
            {[
              { label: "Director Lab", href: "/director-lab", icon: Clapperboard },
              { label: "DOP Studio", href: "/cinematographer-studio", icon: Camera },
              { label: "Story Bible", href: "/story-bible", icon: Film },
              { label: "Drama Engine", href: "/drama-engine", icon: Sparkles },
            ].map(({ label, href, icon: Icon }) => (
              <Link key={href} href={href}>
                <div className="flex items-center justify-between py-2 border-b border-[#00ffcc]/6 last:border-0 text-[10px] text-[#00ffcc]/35 hover:text-[#00ffcc]/70 transition-colors group cursor-pointer">
                  <div className="flex items-center gap-2">
                    <Icon className="w-3 h-3" />
                    {label}
                  </div>
                  <ArrowRight className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
