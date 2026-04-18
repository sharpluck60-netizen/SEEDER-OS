import { useEffect, useMemo, useState } from "react";
import { Check, Clapperboard, Copy, Film, Plus, Save, Trash2 } from "lucide-react";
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

const STAGES: Array<{ key: ProductionStage; label: string; helper: string }> = [
  { key: "idea", label: "Scene Idea", helper: "Raw concept or unfinished scene" },
  { key: "director", label: "Director Ready", helper: "Story, emotion, blocking, sound" },
  { key: "dop", label: "DOP Ready", helper: "Shot list, lens, lighting, continuity" },
  { key: "prompts", label: "Prompts Ready", helper: "Model prompts copied or saved" },
  { key: "generated", label: "Generated", helper: "Clip or image exists" },
  { key: "approved", label: "Approved", helper: "Final scene locked" },
];

const emptyScene = {
  title: "",
  project: "",
  description: "",
};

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

export function MovieProductionBoard() {
  const { toast } = useToast();
  const [scenes, setScenes] = useState<ProductionScene[]>([]);
  const [newScene, setNewScene] = useState(emptyScene);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const loaded = safeLoadScenes();
    setScenes(loaded);
    setSelectedId(loaded[0]?.id ?? null);
  }, []);

  const selectedScene = useMemo(
    () => scenes.find((scene) => scene.id === selectedId) ?? scenes[0] ?? null,
    [scenes, selectedId],
  );

  const boardStats = useMemo(() => {
    const total = scenes.length;
    const approved = scenes.filter((scene) => scene.stage === "approved").length;
    const generated = scenes.filter((scene) => scene.stage === "generated" || scene.stage === "approved").length;
    const needsDop = scenes.filter((scene) => scene.stage === "director").length;
    return { total, approved, generated, needsDop };
  }, [scenes]);

  function persist(next: ProductionScene[]) {
    setScenes(next);
    saveScenes(next);
  }

  function addScene() {
    const title = newScene.title.trim();
    if (!title) {
      toast({ title: "Scene title required", description: "Name the scene before adding it.", variant: "destructive" });
      return;
    }
    const now = new Date().toISOString();
    const scene: ProductionScene = {
      id: `scene-${Date.now()}`,
      title,
      project: newScene.project.trim(),
      stage: "idea",
      description: newScene.description.trim(),
      directorHandoff: "",
      dopName: "",
      shotList: "",
      promptNotes: "",
      assetUrl: "",
      notes: "",
      createdAt: now,
      updatedAt: now,
    };
    const next = [scene, ...scenes];
    persist(next);
    setSelectedId(scene.id);
    setNewScene(emptyScene);
    toast({ title: "Scene added", description: "It is now on the production board." });
  }

  function updateScene(id: string, patch: Partial<ProductionScene>) {
    persist(scenes.map((scene) => scene.id === id ? { ...scene, ...patch, updatedAt: new Date().toISOString() } : scene));
  }

  function deleteScene(id: string) {
    const next = scenes.filter((scene) => scene.id !== id);
    persist(next);
    if (selectedId === id) setSelectedId(next[0]?.id ?? null);
    toast({ title: "Scene removed", description: "The production board was updated." });
  }

  async function copyScene(scene: ProductionScene) {
    await navigator.clipboard.writeText(formatSceneExport(scene));
    setCopiedId(scene.id);
    setTimeout(() => setCopiedId(null), 1800);
    toast({ title: "Scene copied", description: "Production package copied to clipboard." });
  }

  async function copyBoard() {
    const text = scenes.map(formatSceneExport).join("\n\n════════════════════════════════\n\n");
    await navigator.clipboard.writeText(text || "No scenes on the board yet.");
    toast({ title: "Board copied", description: "All production scenes copied." });
  }

  return (
    <div className="min-h-screen bg-[#050a0f] text-[#00ffcc] font-mono p-4 md:p-6 space-y-5">
      <div className="theme-glow-box p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] text-[#00ffcc]/50 tracking-[0.3em]">MOVIE PIPELINE</p>
          <h1 className="text-2xl md:text-3xl font-bold tracking-wider">
            <span className="text-white">PRODUCTION</span>{" "}
            <span className="text-[#ff00ff] glitch-text">BOARD</span>
          </h1>
          <p className="text-[#00ffcc]/60 text-xs mt-2 max-w-3xl">
            Track every movie scene from idea to Director Lab, DOP Studio, prompt generation, generated clip, and final approval.
          </p>
        </div>
        <button onClick={copyBoard} className="flex items-center justify-center gap-2 px-4 py-2 border border-[#ff00ff]/50 bg-[#ff00ff]/10 hover:bg-[#ff00ff]/20 text-[#ff00ff] text-xs font-bold tracking-wider transition-all">
          <Copy className="w-3.5 h-3.5" /> COPY FULL BOARD
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          ["TOTAL SCENES", boardStats.total],
          ["NEEDS DOP", boardStats.needsDop],
          ["GENERATED", boardStats.generated],
          ["APPROVED", boardStats.approved],
        ].map(([label, value]) => (
          <div key={label} className="theme-glow-box p-3">
            <p className="text-[9px] text-[#00ffcc]/40 tracking-wider">{label}</p>
            <p className="text-2xl text-white font-bold mt-1">{value}</p>
          </div>
        ))}
      </div>

      <div className="theme-glow-box p-4">
        <div className="flex items-center gap-2 mb-3">
          <Plus className="w-3 h-3 text-[#ff00ff]" />
          <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">ADD SCENE</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <input value={newScene.title} onChange={(e) => setNewScene({ ...newScene, title: e.target.value })} placeholder="Scene title" className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60 placeholder:text-[#00ffcc]/20" />
          <input value={newScene.project} onChange={(e) => setNewScene({ ...newScene, project: e.target.value })} placeholder="Movie / episode" className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60 placeholder:text-[#00ffcc]/20" />
          <input value={newScene.description} onChange={(e) => setNewScene({ ...newScene, description: e.target.value })} placeholder="Short scene description" className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60 placeholder:text-[#00ffcc]/20" />
          <button onClick={addScene} className="border border-[#00ffcc]/40 bg-[#00ffcc]/10 hover:bg-[#00ffcc]/20 text-[#00ffcc] text-xs font-bold tracking-wider transition-all px-3 py-2">ADD TO BOARD</button>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        <div className="xl:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {STAGES.map((stage) => {
              const stageScenes = scenes.filter((scene) => scene.stage === stage.key);
              return (
                <div key={stage.key} className="theme-glow-box p-3 min-h-[220px]">
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <p className="text-[10px] text-[#ff00ff] font-bold tracking-wider">{stage.label}</p>
                      <p className="text-[8px] text-[#00ffcc]/35 leading-relaxed">{stage.helper}</p>
                    </div>
                    <span className="text-[10px] text-white font-bold">{stageScenes.length}</span>
                  </div>
                  <div className="space-y-2">
                    {stageScenes.length === 0 && <p className="text-[9px] text-[#00ffcc]/20 border border-[#00ffcc]/10 bg-black/20 p-3 text-center">No scenes</p>}
                    {stageScenes.map((scene) => (
                      <button
                        key={scene.id}
                        onClick={() => setSelectedId(scene.id)}
                        className={cn(
                          "w-full text-left border p-3 transition-all bg-black/30",
                          selectedScene?.id === scene.id ? "border-[#ff00ff] bg-[#ff00ff]/10" : "border-[#00ffcc]/15 hover:border-[#00ffcc]/45",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <p className="text-[10px] text-white font-bold leading-tight">{scene.title}</p>
                          {scene.stage === "approved" && <Check className="w-3 h-3 text-[#ff00ff] shrink-0" />}
                        </div>
                        <p className="text-[8px] text-[#00ffcc]/40 truncate">{scene.project || "Untitled movie"}</p>
                        <p className="text-[8px] text-[#00ffcc]/30 mt-1 line-clamp-2">{scene.description || scene.notes || "No notes yet."}</p>
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-4">
          {selectedScene ? (
            <div className="theme-glow-box p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">SCENE DETAILS</p>
                  <h2 className="text-lg text-white font-bold mt-1">{selectedScene.title}</h2>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => copyScene(selectedScene)} className="p-1.5 border border-[#00ffcc]/25 hover:border-[#ff00ff] text-[#00ffcc]/60 hover:text-[#ff00ff] transition-all">
                    {copiedId === selectedScene.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  </button>
                  <button onClick={() => deleteScene(selectedScene.id)} className="p-1.5 border border-red-500/20 hover:border-red-500 text-red-400/60 hover:text-red-400 transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div>
                <p className="text-[9px] text-[#00ffcc]/40 mb-1">STATUS</p>
                <select value={selectedScene.stage} onChange={(e) => updateScene(selectedScene.id, { stage: e.target.value as ProductionStage })} className="w-full bg-black/60 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-2 outline-none focus:border-[#ff00ff]/60">
                  {STAGES.map((stage) => <option key={stage.key} value={stage.key}>{stage.label}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input value={selectedScene.title} onChange={(e) => updateScene(selectedScene.id, { title: e.target.value })} className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60" />
                <input value={selectedScene.project} onChange={(e) => updateScene(selectedScene.id, { project: e.target.value })} placeholder="Movie / episode" className="bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60 placeholder:text-[#00ffcc]/20" />
              </div>

              {[
                ["DESCRIPTION", "description", 3],
                ["DIRECTOR LAB HANDOFF", "directorHandoff", 5],
                ["DOP NAME", "dopName", 1],
                ["DOP SHOT LIST", "shotList", 5],
                ["PROMPT / GENERATION NOTES", "promptNotes", 4],
                ["GENERATED ASSET URL / FILE NOTE", "assetUrl", 2],
                ["PRODUCTION NOTES", "notes", 4],
              ].map(([label, key, rows]) => (
                <div key={key as string}>
                  <p className="text-[9px] text-[#00ffcc]/40 mb-1">{label}</p>
                  {rows === 1 ? (
                    <input value={String(selectedScene[key as keyof ProductionScene] || "")} onChange={(e) => updateScene(selectedScene.id, { [key as string]: e.target.value })} className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60" />
                  ) : (
                    <textarea value={String(selectedScene[key as keyof ProductionScene] || "")} onChange={(e) => updateScene(selectedScene.id, { [key as string]: e.target.value })} rows={rows as number} className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60 resize-none" />
                  )}
                </div>
              ))}

              <button onClick={() => copyScene(selectedScene)} className="w-full flex items-center justify-center gap-2 py-2 border border-[#ff00ff]/50 bg-[#ff00ff]/10 hover:bg-[#ff00ff]/20 text-[#ff00ff] text-xs font-bold tracking-wider transition-all">
                <Save className="w-3.5 h-3.5" /> COPY PRODUCTION PACKAGE
              </button>
            </div>
          ) : (
            <div className="theme-glow-box p-8 text-center">
              <Clapperboard className="w-8 h-8 text-[#00ffcc]/20 mx-auto mb-3" />
              <p className="text-xs text-[#00ffcc]/35">Add a scene to start tracking your movie production.</p>
            </div>
          )}

          <div className="theme-glow-box p-4">
            <div className="flex items-center gap-2 mb-2">
              <Film className="w-3 h-3 text-[#ff00ff]" />
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">PRODUCTION FLOW</span>
            </div>
            <p className="text-[9px] text-[#00ffcc]/45 leading-relaxed">
              Use Director Lab to create story direction, send or paste that into DOP Studio for the shot list, then store final prompts, generated clips, and approval status here so each movie scene has one source of truth.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
