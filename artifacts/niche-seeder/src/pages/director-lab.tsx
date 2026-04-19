import { useState, useEffect } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Clapperboard,
  Loader2,
  Play,
  Camera,
  Film,
  AlertCircle,
  Copy,
  Save,
  MessageSquare,
  Sparkles,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Car,
  Gauge,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

type CreativeRescueOption = string | { title: string; method: string; howItWorks: string };

type Shot = {
  shotNumber: number;
  source: string;
  title: string;
  description: string;
  cameraAngle: string;
  cameraMovement: string;
  lighting: string;
  sfx: string;
  vfx: string;
  ambience: string;
  music: string;
  action: string;
  dialogue: string;
  transition: string;
  imagePrompt: string;
};

type AnalysisResult = {
  _fallback?: boolean;
  _rateLimited?: boolean;
  _fallbackReason?: string;
  movieIdea: { title: string; genre: string; logline: string; emotionalHook: string; coreConflict: string };
  anchorImages: Array<{ imageNumber: number; whatIsVisible: string; cinematicRole: string; storyMeaning: string; continuityNotes: string }>;
  continuity: { status: string; reading: string; contradictions: string[]; creativeRescueOptions: CreativeRescueOption[] };
  scene: { sceneTitle: string; scenePurpose: string; shots: Shot[] };
  directorNotes: string;
  nextImages: Array<{ title: string; purpose: string; prompt: string }>;
  episodeDirection: { episodeTitle: string; actPath: string; cliffhanger: string; episodeTwoSeed: string };
  styleRegenerationIdeas: string[];
  drivingSequence?: {
    mode: string; vehicleSetup: string; continuityRules: string[];
    cabinCoverage: Array<{ angle: string; purpose: string; prompt: string }>;
    motionBeats: Array<{ beat: number; title: string; driverAction: string; camera: string; roadAction: string; sound: string; prompt: string }>;
    safetyNote: string;
  };
};

// ─── Safe string coercion ────────────────────────────────────────────────────
// AI responses occasionally return objects where strings are expected.
// This helper prevents "Objects are not valid as a React child" errors.
function str(val: unknown): string {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val;
  if (typeof val === "object") {
    const o = val as Record<string, unknown>;
    if (typeof o.title === "string" && typeof o.description === "string")
      return `${o.title} — ${o.description}`;
    if (typeof o.title === "string" && typeof o.howItWorks === "string")
      return `${o.title} — ${o.howItWorks}`;
    if (typeof o.title === "string") return o.title;
    return JSON.stringify(val);
  }
  return String(val);
}

// ─── Constants ───────────────────────────────────────────────────────────────

const TONES = ["Dark & Gritty", "Uplifting & Bright", "Mysterious & Tense", "Surreal & Dreamy", "Action-Packed", "Melancholic"];
const PACES = ["Slow Burn", "Steady", "Fast & Kinetic", "Frenetic"];
const STYLES = ["Cinematic Realism", "Anime / Cel Shaded", "Cyberpunk", "Vintage 35mm", "Neon Noir", "Ethereal Fantasy"];
const ACTION_MODES = ["Auto Detect", "Driving Scene", "Dialogue Scene", "Chase / Escape", "Interior Tension", "World Reveal"];
const DIALOGUE_MODES = ["None", "Minimal", "Heavy", "Voiceover Only"];

const DOP_HANDOFF_KEY = "director-lab-dop-handoff";
const BOARD_KEY = "movie-production-board-scenes";

// ─── Handoff Builder ─────────────────────────────────────────────────────────

function buildHandoff(result: AnalysisResult, controls: Record<string, string>): string {
  const shots = result.scene.shots.map(s =>
    `SHOT ${String(s.shotNumber).padStart(2, "0")} · ${s.title.toUpperCase()}\n` +
    `  Source: ${s.source}\n` +
    `  Description: ${s.description}\n` +
    `  Camera: ${s.cameraAngle} — ${s.cameraMovement}\n` +
    `  Lighting intention: ${s.lighting}\n` +
    `  Action: ${s.action}\n` +
    `  VFX: ${s.vfx}\n` +
    `  Sound: ${s.sfx} / ${s.ambience} / ${s.music}\n` +
    `  Transition: ${s.transition}\n` +
    `  Director brief → DOP: ${s.imagePrompt}`
  ).join("\n\n");

  const needed = result.nextImages.length > 0
    ? "\n\n── SHOTS STILL NEEDED ──\n" +
      result.nextImages.map((n, i) =>
        `${i + 1}. ${n.title} — ${n.purpose}\n   Brief: ${n.prompt}`
      ).join("\n\n")
    : "";

  return [
    "╔══════════════════════════════════════════════════╗",
    "║  DIRECTOR LAB → DOP STUDIO  ·  PRODUCTION BRIEF ║",
    "╚══════════════════════════════════════════════════╝",
    "",
    `TITLE:    ${result.movieIdea.title}`,
    `GENRE:    ${result.movieIdea.genre}`,
    `LOGLINE:  ${result.movieIdea.logline}`,
    "",
    `EMOTIONAL HOOK:  ${result.movieIdea.emotionalHook}`,
    `CORE CONFLICT:   ${result.movieIdea.coreConflict}`,
    "",
    "── CREATIVE CONTROLS ──",
    `Tone: ${controls.tone}  ·  Pace: ${controls.pace}  ·  Style: ${controls.style}`,
    `Dialogue: ${controls.dialogueMode}  ·  Action Mode: ${controls.actionMode}`,
    "",
    "── CONTINUITY READING ──",
    `Status: ${result.continuity.status}`,
    result.continuity.reading,
    result.continuity.contradictions.length
      ? `Contradictions: ${result.continuity.contradictions.join(" | ")}`
      : "",
    "",
    `── SCENE: ${result.scene.sceneTitle.toUpperCase()} ──`,
    `Purpose: ${result.scene.scenePurpose}`,
    "",
    shots,
    needed,
    "",
    "── DIRECTOR'S NOTES ──",
    result.directorNotes,
    "",
    "── DOP TASK ──",
    "Translate this direction into a practical cinematography plan:",
    "lens package, shot coverage, lighting motivation, camera movement,",
    "focus behaviour, continuity rules, and model-ready prompts.",
    "Replace every 'Director brief → DOP' line with a DOP-grade production prompt.",
  ].filter(l => l !== undefined).join("\n");
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function SectionHeader({ label, icon: Icon, sub }: { label: string; icon?: React.ComponentType<{ className?: string }>; sub?: string }) {
  return (
    <div className="flex items-baseline gap-3 border-b border-white/10 pb-3 mb-5">
      {Icon && <Icon className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />}
      <div>
        <span className="text-xs font-black uppercase tracking-[0.2em] text-white/90">{label}</span>
        {sub && <span className="ml-3 text-[10px] font-mono text-white/30 uppercase tracking-widest">{sub}</span>}
      </div>
    </div>
  );
}

function ShotRow({ shot, onCopy }: { shot: Shot; onCopy: (t: string, l: string) => void }) {
  const [open, setOpen] = useState(false);
  const isAnchor = shot.source === "Story beat";

  return (
    <div className={cn("border-b border-white/5 last:border-0", open && "bg-white/[0.02]")}>
      <button
        onClick={() => setOpen(v => !v)}
        className="w-full flex items-center gap-4 py-3 px-1 text-left hover:bg-white/[0.03] transition-colors group"
      >
        <span className="w-8 text-center font-black text-lg font-mono text-white/20 group-hover:text-white/40 shrink-0">
          {String(shot.shotNumber).padStart(2, "0")}
        </span>
        <span className={cn(
          "w-2 h-2 rounded-full shrink-0",
          isAnchor ? "bg-red-500" : "bg-white/20"
        )} title={shot.source} />
        <div className="flex-1 min-w-0">
          <span className="text-xs font-bold uppercase tracking-wider text-white/80 group-hover:text-white">{str(shot.title)}</span>
          <span className="text-[10px] font-mono text-white/30 ml-3">{str(shot.cameraAngle)}</span>
        </div>
        <span className="text-[10px] font-mono text-white/25 truncate max-w-[200px] hidden md:block">{str(shot.description).slice(0, 60)}…</span>
        {open ? <ChevronUp className="w-3.5 h-3.5 text-white/30 shrink-0" /> : <ChevronDown className="w-3.5 h-3.5 text-white/20 shrink-0" />}
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-4 border-t border-white/5">
          <p className="text-sm text-white/70 font-serif leading-relaxed pt-4">{str(shot.description)}</p>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Camera", value: `${str(shot.cameraAngle)}\n${str(shot.cameraMovement)}` },
              { label: "Lighting", value: str(shot.lighting) },
              { label: "Sound", value: `${str(shot.sfx)}\n${str(shot.music)}` },
              { label: "Transition", value: str(shot.transition) },
            ].map(({ label, value }) => (
              <div key={label}>
                <p className="text-[9px] uppercase tracking-widest text-white/25 mb-1">{label}</p>
                <p className="text-[11px] font-mono text-white/60 whitespace-pre-line leading-relaxed">{value}</p>
              </div>
            ))}
          </div>

          {shot.action && (
            <div>
              <p className="text-[9px] uppercase tracking-widest text-white/25 mb-1">Action</p>
              <p className="text-xs font-mono text-white/60">{str(shot.action)}</p>
            </div>
          )}
          {shot.dialogue && shot.dialogue !== "None" && (
            <div className="border-l-2 border-red-500/40 pl-3">
              <p className="text-[9px] uppercase tracking-widest text-red-500/60 mb-1">Dialogue</p>
              <p className="text-sm font-serif italic text-white/70">"{str(shot.dialogue)}"</p>
            </div>
          )}

          <div className="bg-white/[0.02] border border-white/8 p-3 flex gap-3 items-start">
            <div className="flex-1">
              <p className="text-[9px] uppercase tracking-widest text-white/40 mb-1">Director's Brief → DOP</p>
              <p className="text-[11px] font-mono text-white/50 leading-relaxed">{str(shot.imagePrompt)}</p>
              <p className="text-[9px] font-mono text-white/20 mt-1.5">DOP Studio upgrades this to a production-ready prompt</p>
            </div>
            <button
              onClick={() => onCopy(str(shot.imagePrompt), "Director's Brief")}
              className="shrink-0 text-white/25 hover:text-white/60 transition-colors"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Label({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-[9px] uppercase tracking-[0.18em] text-white/30 mb-1.5", className)}>
      {children}
    </p>
  );
}

function StepIndicator({ steps, current }: { steps: string[]; current: number }) {
  return (
    <div className="flex items-center gap-2">
      {steps.map((step, i) => (
        <div key={step} className="flex items-center gap-2">
          <div className={cn(
            "flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-widest",
            i < current ? "text-white/50" : i === current ? "text-white/80" : "text-white/20"
          )}>
            {i < current
              ? <CheckCircle2 className="w-3.5 h-3.5 text-red-500/70" />
              : <Circle className="w-3.5 h-3.5" />
            }
            {step}
          </div>
          {i < steps.length - 1 && <ArrowRight className="w-3 h-3 text-white/15" />}
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function DirectorLab() {
  const [story, setStory] = useState("");
  const [controls, setControls] = useState({
    dialogueMode: "Minimal", tone: "Dark & Gritty",
    pace: "Steady", style: "Cinematic Realism", actionMode: "Auto Detect",
  });
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sentToBoard, setSentToBoard] = useState(false);
  const [boardSceneCount, setBoardSceneCount] = useState(0);
  const [prefilled, setPrefilled] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    const prefill = localStorage.getItem("director-lab-prefill");
    if (prefill) {
      setStory(prefill);
      localStorage.removeItem("director-lab-prefill");
      setPrefilled(true);
      setTimeout(() => setPrefilled(false), 4000);
    }
  }, []);

  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    toast({ title: "Copied", description: `${label} copied to clipboard.` });
  };

  const reset = () => { setResult(null); setError(null); setSentToBoard(false); };

  const handleAnalyze = async () => {
    if (story.trim().length < 20) {
      toast({ title: "Story too short", description: "Add at least a sentence or two.", variant: "destructive" });
      return;
    }
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    setSentToBoard(false);
    try {
      const base = import.meta.env.BASE_URL.replace(/\/$/, "");
      const res = await fetch(`${base}/api/director-lab/analyze`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ story: story.trim(), controls }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || "Analysis failed");
      }
      const data = await res.json();
      setResult(data);
      setTimeout(() => document.getElementById("dl-result")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Something went wrong";
      setError(msg);
      toast({ title: "Failed", description: msg, variant: "destructive" });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const sendToDOP = (r: AnalysisResult) => {
    const handoff = buildHandoff(r, controls);
    localStorage.setItem(DOP_HANDOFF_KEY, handoff);

    let existing: unknown[] = [];
    try {
      const raw = localStorage.getItem(BOARD_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      existing = Array.isArray(parsed) ? parsed : [];
    } catch { existing = []; }

    const now = new Date().toISOString();
    const updated = [{
      id: `director-${Date.now()}`,
      title: r.scene.sceneTitle || r.movieIdea.title,
      project: r.movieIdea.title,
      stage: "director",
      description: r.scene.scenePurpose,
      directorHandoff: handoff,
      dopName: "", shotList: "",
      promptNotes: r.scene.shots.map(s => `Shot ${s.shotNumber}: ${s.imagePrompt}`).join("\n\n"),
      assetUrl: "", notes: r.directorNotes, createdAt: now, updatedAt: now,
    }, ...existing];
    localStorage.setItem(BOARD_KEY, JSON.stringify(updated));
    setSentToBoard(true);
    setBoardSceneCount(updated.length);
    toast({ title: "Brief saved to Production Board", description: `${updated.length} scene${updated.length !== 1 ? "s" : ""} on the board. Ready for DOP Studio.` });
  };

  const ready = story.trim().length >= 20;

  return (
    <div className="min-h-screen bg-[#050a0f] text-white">

      {/* ── Header ────────────────────────────────────────────────── */}
      <div className="border-b border-white/8 px-6 py-5">
        <div className="max-w-5xl mx-auto flex items-start justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <Clapperboard className="w-5 h-5 text-red-500" />
              <h1 className="text-xl font-black uppercase tracking-[0.25em] text-white">
                Director Lab
              </h1>
              <span className="text-[10px] font-mono uppercase tracking-widest text-white/30 border border-white/10 px-2 py-0.5">
                Cinematic Co-Director
              </span>
            </div>
            <p className="text-xs font-mono text-white/35 max-w-lg leading-relaxed">
              Paste your story. Director Lab reads it like a director reads a script — extracting the concept, building a shot sequence, and producing a brief for DOP Studio.
            </p>
          </div>
          {result && (
            <button
              onClick={reset}
              className="text-[10px] font-mono uppercase tracking-widest text-white/25 hover:text-white/60 border border-white/10 px-3 py-1.5 hover:border-white/25 transition-all"
            >
              ← New Story
            </button>
          )}
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">

        {/* ── Step Indicator ─────────────────────────────────────── */}
        <StepIndicator
          steps={["Write Story", "Director Reads", "Send to DOP"]}
          current={result ? 2 : isAnalyzing ? 1 : 0}
        />

        {/* ── Input Phase ────────────────────────────────────────── */}
        {!result && (
          <div className="space-y-6">

            {/* Prefill notice */}
            {prefilled && (
              <div className="flex items-center gap-2 border border-red-500/30 bg-red-500/5 px-4 py-2.5 text-xs font-mono text-red-400/80">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                Script loaded from Inject Content — review your controls below, then click Direct This Story.
              </div>
            )}

            {/* Story textarea */}
            <div>
              <Label>Your Story / Scene Description</Label>
              <Textarea
                value={story}
                onChange={e => setStory(e.target.value)}
                placeholder={
                  "Paste your story, script excerpt, or scene description.\n\n" +
                  "Examples:\n" +
                  "· A woman finds a glowing object in a ruined city. Behind her, a shadow moves between buildings.\n" +
                  "· Two strangers share a car across a dark highway. The driver knows something the passenger doesn't.\n" +
                  "· A soldier returns home — everything is the same, except for one door that was never there before."
                }
                rows={10}
                className="w-full bg-white/[0.03] border border-white/10 rounded-none text-sm font-mono text-white/80 placeholder:text-white/20 focus:border-red-500/50 focus:ring-0 focus:outline-none resize-none p-4 leading-relaxed"
              />
              <div className="flex items-center justify-between mt-2">
                <span className="text-[10px] font-mono text-white/20">
                  {story.trim().length} characters
                  {story.trim().length > 0 && story.trim().length < 20 && " · need a little more"}
                  {story.trim().length >= 20 && " · ready"}
                </span>
                {story.trim().length > 0 && (
                  <button onClick={() => setStory("")} className="text-[10px] font-mono text-white/20 hover:text-white/50 transition-colors">
                    clear
                  </button>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="border border-white/8 bg-white/[0.015] divide-y divide-white/6">
              {[
                { label: "Tone", key: "tone", options: TONES },
                { label: "Pace", key: "pace", options: PACES },
                { label: "Style", key: "style", options: STYLES },
                { label: "Action Mode", key: "actionMode", options: ACTION_MODES },
                { label: "Dialogue", key: "dialogueMode", options: DIALOGUE_MODES },
              ].map(({ label, key, options }) => (
                <div key={key} className="flex items-start gap-0 px-4 py-3">
                  <p className="text-[9px] uppercase tracking-[0.18em] text-white/25 pt-1 w-24 shrink-0">{label}</p>
                  <div className="flex flex-wrap gap-1.5">
                    {options.map(o => (
                      <button
                        key={o}
                        onClick={() => setControls(c => ({ ...c, [key]: o }))}
                        className={cn(
                          "text-[10px] font-mono tracking-wide px-2.5 py-1 border transition-all",
                          controls[key as keyof typeof controls] === o
                            ? "border-red-500/50 bg-red-500/10 text-white/90"
                            : "border-white/8 text-white/30 hover:border-white/20 hover:text-white/60"
                        )}
                      >
                        {o}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {error && (
              <div className="flex items-start gap-2 border border-red-500/30 bg-red-500/5 p-3 text-xs text-red-400 font-mono">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || !ready}
              className={cn(
                "w-full h-14 font-black uppercase tracking-[0.3em] text-sm transition-all flex items-center justify-center gap-3",
                ready && !isAnalyzing
                  ? "bg-red-600 hover:bg-red-500 text-white shadow-[0_0_30px_rgba(220,38,38,0.3)] hover:shadow-[0_0_40px_rgba(220,38,38,0.5)]"
                  : "bg-white/5 text-white/20 cursor-not-allowed"
              )}
            >
              {isAnalyzing
                ? <><Loader2 className="w-5 h-5 animate-spin" /> Reading Your Story…</>
                : <><Play className="w-5 h-5 fill-current" /> Direct This Story</>
              }
            </button>

            {isAnalyzing && (
              <div className="border border-red-500/15 bg-red-500/5 p-5 space-y-3">
                <p className="text-xs font-mono text-red-400/80 uppercase tracking-widest">Director AI Processing</p>
                <div className="space-y-1.5 text-[11px] font-mono text-white/30">
                  {["Extracting cinematic beats from story", "Determining shot order and camera grammar", "Building sound design and dialogue layer", "Composing DOP production brief"].map((s, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Loader2 className="w-3 h-3 animate-spin text-red-500/50" style={{ animationDelay: `${i * 0.15}s` }} />
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Result Phase ───────────────────────────────────────── */}
        {result && (
          <div id="dl-result" className="space-y-10">

            {/* ── Fallback notice ────────────────────────────────── */}
            {result._fallback && (
              <div className="flex items-start gap-3 border border-amber-500/30 bg-amber-500/5 px-4 py-3">
                <AlertTriangle className="w-4 h-4 text-amber-400/80 shrink-0 mt-0.5" />
                <div>
                  <p className="text-[11px] font-mono font-bold uppercase tracking-widest text-amber-400/80 mb-0.5">
                    {result._rateLimited ? "Token limit reached — offline mode active" : "Template mode — AI unavailable"}
                  </p>
                  <p className="text-[11px] font-mono text-white/30 leading-relaxed">
                    {result._fallbackReason ??
                      "Director Lab could not reach the AI engine. The result below is a structural template, not a live read of your story. Check that the API key is configured and try again."}
                  </p>
                </div>
              </div>
            )}

            {/* ── 01 · Movie Concept ─────────────────────────────── */}
            <section>
              <SectionHeader label="01 · Movie Concept" icon={Film} sub={result.movieIdea.genre} />
              <div className="space-y-4">
                <div>
                  <h2 className="text-3xl font-black uppercase tracking-tight text-white leading-none mb-3">
                    {result.movieIdea.title}
                  </h2>
                  <p className="text-base font-serif italic text-white/50 border-l-2 border-red-500 pl-4 leading-relaxed">
                    "{result.movieIdea.logline}"
                  </p>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  <div className="border border-white/8 bg-white/[0.02] p-4">
                    <Label>Emotional Hook</Label>
                    <p className="text-xs font-mono text-white/60 leading-relaxed">{result.movieIdea.emotionalHook}</p>
                  </div>
                  <div className="border border-white/8 bg-white/[0.02] p-4">
                    <Label>Core Conflict</Label>
                    <p className="text-xs font-mono text-white/60 leading-relaxed">{result.movieIdea.coreConflict}</p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── 02 · Story Beats ───────────────────────────────── */}
            {result.anchorImages.length > 0 && (
              <section>
                <SectionHeader label="02 · Key Story Beats" icon={Sparkles} sub={`${result.anchorImages.length} beats extracted`} />
                <div className={cn("grid gap-4",
                  result.anchorImages.length === 1 ? "grid-cols-1" :
                    result.anchorImages.length === 2 ? "grid-cols-1 md:grid-cols-2" :
                      "grid-cols-1 md:grid-cols-3"
                )}>
                  {result.anchorImages.map((b, i) => (
                    <div key={i} className="border border-white/8 bg-white/[0.02] p-4 relative overflow-hidden">
                      <span className="absolute top-2 right-3 text-[60px] font-black text-white/4 leading-none select-none">
                        {b.imageNumber}
                      </span>
                      <div className="relative">
                        <div className="flex items-center gap-2 mb-3">
                          <span className="text-[9px] font-mono bg-red-500/15 text-red-400 border border-red-500/25 px-2 py-0.5 uppercase tracking-widest">
                            Beat {b.imageNumber}
                          </span>
                          <span className="text-[9px] font-mono text-white/30 uppercase">{b.cinematicRole}</span>
                        </div>
                        <p className="text-xs font-mono text-white/60 mb-3 leading-relaxed">{b.whatIsVisible}</p>
                        <div className="border-t border-white/6 pt-3">
                          <Label>Story Meaning</Label>
                          <p className="text-xs font-mono text-white/45 leading-relaxed">{b.storyMeaning}</p>
                        </div>
                        {b.continuityNotes && (
                          <div className="border-t border-white/6 pt-3 mt-3">
                            <Label className="text-amber-500/50">DOP Continuity Note</Label>
                            <p className="text-xs font-mono text-white/35 leading-relaxed">{b.continuityNotes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ── 03 · Continuity & Notes ────────────────────────── */}
            <section>
              <SectionHeader label="03 · Director's Reading" icon={MessageSquare} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-white/8 bg-white/[0.02] p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="mb-0">Continuity Status</Label>
                    <span className={cn(
                      "text-[9px] font-mono uppercase tracking-wider px-2 py-0.5 border",
                      result.continuity.status.toLowerCase().includes("warn")
                        ? "border-amber-500/30 text-amber-400/70"
                        : "border-green-500/30 text-green-400/70"
                    )}>
                      {result.continuity.status}
                    </span>
                  </div>
                  <p className="text-xs font-mono text-white/50 leading-relaxed">{result.continuity.reading}</p>
                  {result.continuity.contradictions.length > 0 && (
                    <div className="border border-red-500/20 bg-red-500/5 p-3">
                      <p className="text-[9px] uppercase tracking-widest text-red-400/60 mb-2 flex items-center gap-1.5">
                        <AlertTriangle className="w-3 h-3" /> Contradictions
                      </p>
                      {result.continuity.contradictions.map((c, i) => (
                        <p key={i} className="text-[11px] font-mono text-white/50 flex gap-2 mb-1">
                          <span className="text-red-500/50">·</span> {str(c)}
                        </p>
                      ))}
                    </div>
                  )}
                  {result.continuity.creativeRescueOptions.length > 0 && (
                    <div className="border border-amber-500/15 bg-amber-500/5 p-3">
                      <p className="text-[9px] uppercase tracking-widest text-amber-500/60 mb-2 flex items-center gap-1.5">
                        <Sparkles className="w-3 h-3" /> Creative Rescue
                      </p>
                      {result.continuity.creativeRescueOptions.map((r, i) => {
                        if (typeof r === "string") return (
                          <div key={i} className="text-[11px] font-mono text-white/45 mb-2 flex gap-2">
                            <span className="text-amber-500/40 shrink-0">↳</span>
                            {r}
                          </div>
                        );
                        const ro = r as Record<string, unknown>;
                        const title = str(ro.title);
                        const body = str(ro.howItWorks ?? ro.description ?? ro.method ?? "");
                        return (
                          <div key={i} className="text-[11px] font-mono text-white/45 mb-2 flex gap-2">
                            <span className="text-amber-500/40 shrink-0">↳</span>
                            <span>
                              {title && <span className="text-amber-400/70 font-bold">{title}</span>}
                              {body && <span className="block text-white/30 mt-0.5">{body}</span>}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
                <div className="border border-white/8 bg-white/[0.02] p-4">
                  <Label>Director's Notes</Label>
                  <p className="text-xs font-mono text-white/50 leading-relaxed whitespace-pre-wrap">{str(result.directorNotes)}</p>
                </div>
              </div>
            </section>

            {/* ── Driving Sequence (conditional) ─────────────────── */}
            {result.drivingSequence && (
              <section>
                <SectionHeader label="Driving Sequence" icon={Car} sub={result.drivingSequence.mode} />
                <div className="border border-red-500/15 bg-red-500/[0.03] p-4 space-y-5">
                  <div>
                    <Label>Vehicle Setup</Label>
                    <p className="text-xs font-mono text-white/50 leading-relaxed">{result.drivingSequence.vehicleSetup}</p>
                  </div>
                  {result.drivingSequence.continuityRules.length > 0 && (
                    <div>
                      <Label>Continuity Rules</Label>
                      {result.drivingSequence.continuityRules.map((r, i) => (
                        <p key={i} className="text-[11px] font-mono text-white/45 flex gap-2 mb-1">
                          <span className="text-red-400/40">—</span> {r}
                        </p>
                      ))}
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.drivingSequence.cabinCoverage.map((c, i) => (
                      <div key={i} className="border border-white/8 bg-white/[0.02] p-3">
                        <div className="flex justify-between gap-2 mb-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-white/70">{c.angle}</span>
                          <button onClick={() => copy(c.prompt, "Cabin prompt")} className="text-white/20 hover:text-white/60">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <p className="text-[11px] font-mono text-white/40 mb-1">{c.purpose}</p>
                        <p className="text-[10px] font-mono text-white/25 bg-white/3 p-1.5 line-clamp-2">{c.prompt}</p>
                      </div>
                    ))}
                  </div>
                  <div>
                    <Label className="flex items-center gap-1.5"><Gauge className="w-3 h-3" /> Motion Beats</Label>
                    <div className="space-y-2">
                      {result.drivingSequence.motionBeats.map((b, i) => (
                        <div key={i} className="border border-white/6 bg-white/[0.02] p-3 grid grid-cols-[auto_1fr_auto] gap-3 items-start">
                          <span className="text-2xl font-black text-white/10 leading-none">{b.beat}</span>
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-white/60 mb-1">{b.title}</p>
                            <div className="text-[10px] font-mono text-white/35 space-y-0.5">
                              <p><span className="text-white/20">Action</span> {b.driverAction}</p>
                              <p><span className="text-white/20">Camera</span> {b.camera}</p>
                              <p><span className="text-white/20">Sound</span> {b.sound}</p>
                            </div>
                          </div>
                          <button onClick={() => copy(b.prompt, `Beat ${b.beat}`)} className="text-white/20 hover:text-white/60">
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                  {result.drivingSequence.safetyNote && (
                    <div className="border border-amber-500/15 bg-amber-500/5 p-3 flex gap-2">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500/50 shrink-0 mt-0.5" />
                      <p className="text-[11px] font-mono text-white/35">{result.drivingSequence.safetyNote}</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* ── 04 · Scene ─────────────────────────────────────── */}
            <section>
              <SectionHeader
                label={`04 · Scene — ${result.scene.sceneTitle}`}
                icon={Camera}
                sub={`${result.scene.shots.length} shots`}
              />
              <p className="text-xs font-mono text-white/35 italic mb-4">{result.scene.scenePurpose}</p>

              <div className="border border-white/8">
                {/* Legend */}
                <div className="flex items-center gap-4 px-5 py-2.5 border-b border-white/6 bg-white/[0.015]">
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-white/25">
                    <span className="w-2 h-2 rounded-full bg-red-500 inline-block" /> Story beat
                  </div>
                  <div className="flex items-center gap-1.5 text-[9px] font-mono text-white/25">
                    <span className="w-2 h-2 rounded-full bg-white/20 inline-block" /> Generated connective shot
                  </div>
                  <span className="text-[9px] font-mono text-white/15 ml-auto">Click any shot to expand</span>
                </div>
                {result.scene.shots.map(shot => (
                  <ShotRow key={shot.shotNumber} shot={shot} onCopy={copy} />
                ))}
              </div>
            </section>

            {/* ── 05 · Episode Direction ─────────────────────────── */}
            <section>
              <SectionHeader label="05 · Episode Direction" sub={result.episodeDirection.episodeTitle} />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { label: "Act Path", value: result.episodeDirection.actPath },
                  { label: "Cliffhanger", value: result.episodeDirection.cliffhanger },
                  { label: "Episode 2 Seed", value: result.episodeDirection.episodeTwoSeed },
                ].map(({ label, value }) => (
                  <div key={label} className="border border-white/8 bg-white/[0.02] p-4">
                    <Label>{label}</Label>
                    <p className="text-xs font-mono text-white/55 leading-relaxed">{value}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* ── 06 · AI Prompt Briefs ──────────────────────────── */}
            {result.nextImages.length > 0 && (
              <section>
                <SectionHeader label="06 · AI Prompt Briefs" sub="Ready for AI image / video generation" />
                <p className="text-[11px] font-mono text-white/25 mb-4">These are AI-ready prompts generated by the Director — no uploads needed. Copy any prompt directly into your AI image or video tool, or send them all to DOP Studio for production-grade upgrades.</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {result.nextImages.map((n, i) => (
                    <div key={i} className="border border-white/8 bg-white/[0.02] p-4">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider text-white/70">{n.title}</p>
                          <p className="text-[10px] font-mono text-white/30 mt-0.5">{n.purpose}</p>
                        </div>
                        <button onClick={() => copy(n.prompt, n.title)} className="text-white/20 hover:text-white/60 shrink-0">
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-[10px] font-mono text-white/35 bg-white/3 p-2 leading-relaxed">{n.prompt}</p>
                      <p className="text-[9px] font-mono text-white/20 mt-2">AI-generated prompt · included in DOP handoff</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* ── 07 · Style Regeneration ────────────────────────── */}
            {result.styleRegenerationIdeas.length > 0 && (
              <section>
                <SectionHeader label="Try a Different Direction" />
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {result.styleRegenerationIdeas.map((idea, i) => {
                    const ideaStr = str(idea);
                    return (
                      <button
                        key={i}
                        onClick={() => { setStory(s => s ? `${s}\n\n[DIRECTION: ${ideaStr}]` : ideaStr); reset(); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                        className="text-left border border-white/8 bg-white/[0.02] p-3 hover:border-white/20 hover:bg-white/[0.04] transition-all group"
                      >
                        <span className="text-[9px] font-mono text-white/20 group-hover:text-white/40">{String(i + 1).padStart(2, "0")} →</span>
                        <p className="text-[11px] font-mono text-white/50 group-hover:text-white/70 mt-1 leading-relaxed">{ideaStr}</p>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* ── DOP Studio Handoff ─────────────────────────────── */}
            <section className="border border-white/10 bg-white/[0.02]">
              <div className="px-6 py-5 border-b border-white/8">
                <div className="flex items-center justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <Camera className="w-4 h-4 text-red-500/70" />
                      <h3 className="text-sm font-black uppercase tracking-[0.2em] text-white/80">
                        DOP Studio Handoff
                      </h3>
                      {sentToBoard && (
                        <span className="flex items-center gap-1 text-[9px] font-mono text-red-400 border border-red-500/30 bg-red-500/8 px-2 py-0.5 tracking-widest">
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          SAVED · {boardSceneCount} SCENE{boardSceneCount !== 1 ? "S" : ""} ON BOARD
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-white/35 max-w-2xl leading-relaxed">
                      Director Lab is done. The production brief is ready — story logic, shot plan, sound design, and director's briefs for every generated shot. DOP Studio picks up here: lenses, lighting, coverage, focus, and model-ready prompts.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/8">
                {[
                  { label: "Director decides", text: "Story purpose, emotional arc, performance, blocking, dialogue, sound, and next beats." },
                  { label: "DOP decides", text: "Lens, exposure, colour, lighting source, camera height, movement, and focus." },
                  { label: "The flow", text: "Send → choose your cinematographer → build the shot list → generate production prompts." },
                ].map(({ label, text }) => (
                  <div key={label} className="px-5 py-4">
                    <p className="text-[9px] uppercase tracking-widest text-white/30 mb-1.5">{label}</p>
                    <p className="text-[11px] font-mono text-white/35 leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>

              {/* Brief preview */}
              <div className="px-6 py-4 border-t border-white/8">
                <p className="text-[9px] uppercase tracking-widest text-white/25 mb-2">Brief Preview</p>
                <pre className="text-[9px] font-mono text-white/25 bg-black/40 border border-white/8 p-3 max-h-32 overflow-y-auto whitespace-pre-wrap leading-relaxed">
                  {buildHandoff(result, controls).slice(0, 500)}…
                </pre>
              </div>

              <div className="px-6 py-5 border-t border-white/8 flex flex-wrap gap-3 items-center">
                <button
                  onClick={() => copy(buildHandoff(result, controls), "Production Brief")}
                  className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest border border-white/15 text-white/40 hover:text-white/70 hover:border-white/30 px-4 py-2.5 transition-all"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy Brief
                </button>
                <button
                  onClick={() => { sendToDOP(result); }}
                  className={cn(
                    "flex items-center gap-2 text-xs font-mono uppercase tracking-widest px-4 py-2.5 transition-all",
                    sentToBoard
                      ? "border border-red-500/30 text-red-400/70 bg-red-500/5"
                      : "border border-white/15 text-white/40 hover:text-white/70 hover:border-white/30"
                  )}
                >
                  {sentToBoard
                    ? <><CheckCircle2 className="w-3.5 h-3.5 text-red-500/60" /> On Board</>
                    : <><Save className="w-3.5 h-3.5" /> Add to Board</>
                  }
                </button>
                <Link href="/movie-production-board" className="">
                  <button className="flex items-center gap-2 text-xs font-mono uppercase tracking-widest border border-white/15 text-white/40 hover:text-white/70 hover:border-white/30 px-4 py-2.5 transition-all">
                    View Board <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </Link>
                <Link href="/cinematographer-studio" className="ml-auto">
                  <button
                    onClick={() => { if (!sentToBoard) sendToDOP(result); }}
                    className="flex items-center gap-3 text-sm font-black uppercase tracking-[0.2em] bg-red-600 text-white hover:bg-red-500 px-8 py-3 transition-all shadow-[0_0_30px_rgba(220,38,38,0.3)] hover:shadow-[0_0_40px_rgba(220,38,38,0.5)]"
                  >
                    Open DOP Studio <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              </div>
            </section>

          </div>
        )}
      </div>
    </div>
  );
}
