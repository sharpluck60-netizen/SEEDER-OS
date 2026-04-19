import { Printer, Film, Camera, ArrowRight, Clapperboard, Eye, CheckCircle2, Layers, Zap, Target, BookOpen } from "lucide-react";

export function WorkflowGuide() {
  return (
    <div className="min-h-screen bg-white text-[#0a0a0a] font-sans">

      {/* Print button */}
      <div className="print:hidden fixed top-4 right-6 z-50 flex gap-2">
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-[#050a0f] text-white text-xs font-mono uppercase tracking-widest px-4 py-2.5 hover:bg-red-600 transition-all"
        >
          <Printer className="w-3.5 h-3.5" /> Save as PDF
        </button>
      </div>

      <div className="max-w-[850px] mx-auto px-10 py-14 print:px-8 print:py-10">

        {/* ── COVER ──────────────────────────────────────────────── */}
        <div className="mb-16 border-b-2 border-[#0a0a0a] pb-12">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-8 h-8 bg-red-600 flex items-center justify-center">
              <Film className="w-4 h-4 text-white" />
            </div>
            <span className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#555]">SEEDER_OS · Cinematic Tools</span>
          </div>
          <h1 className="text-5xl font-black uppercase tracking-tight text-[#0a0a0a] leading-none mb-4">
            Director Lab<br />
            <span className="text-red-600">× DOP Studio</span>
          </h1>
          <p className="text-xl text-[#333] font-light leading-relaxed max-w-xl mt-6">
            A complete guide to the two-tool cinematic pipeline — from raw story idea to production-ready AI image and video prompts.
          </p>
          <div className="flex gap-6 mt-10">
            {[
              { icon: Clapperboard, label: "Director Lab", desc: "The story layer" },
              { icon: ArrowRight, label: "", desc: "" },
              { icon: Camera, label: "DOP Studio", desc: "The visual layer" },
            ].map(({ icon: Icon, label, desc }, i) => (
              <div key={i} className={`flex items-center gap-2 ${!label && "text-[#ccc]"}`}>
                <Icon className={`w-5 h-5 ${label ? "text-red-600" : "text-[#ccc]"}`} />
                {label && (
                  <div>
                    <p className="text-xs font-black uppercase tracking-wider">{label}</p>
                    <p className="text-[10px] text-[#888] font-mono">{desc}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* ── SECTION 1: WHAT IS THIS ──────────────────────────── */}
        <Section number="01" title="What is this pipeline?">
          <p className="text-sm text-[#444] leading-relaxed mb-6">
            Director Lab and DOP Studio are two separate tools that work as one cinematic system. Together they transform a rough story idea into a complete visual production plan — including shot sequences, lighting direction, camera grammar, and model-ready prompts for tools like Midjourney, DALL-E, Runway, Kling, and Veo 3.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <InfoBox color="red" icon={Clapperboard} title="Director Lab — The Story Layer">
              <p>Reads your story like a director reads a script. It extracts the movie concept, builds a logical shot sequence, writes dialogue, assigns sound design, and produces a production brief for DOP Studio.</p>
              <p className="mt-2 font-semibold">You bring the story. The AI becomes your co-director.</p>
            </InfoBox>
            <InfoBox color="dark" icon={Camera} title="DOP Studio — The Visual Layer">
              <p>Picks up the director's brief and translates it into cinematic visual language. It assigns a real cinematographer's visual DNA to the scene — lenses, lighting philosophy, colour signature, and camera movement.</p>
              <p className="mt-2 font-semibold">DOP decides how to photograph what the director decided to show.</p>
            </InfoBox>
          </div>
        </Section>

        {/* ── SECTION 2: THE RULE ──────────────────────────────── */}
        <Section number="02" title="The fundamental rule">
          <div className="border-l-4 border-red-600 pl-5 mb-6">
            <p className="text-base font-bold text-[#0a0a0a] leading-relaxed">
              Director Lab gives the emotional and narrative reason for every sound and visual. DOP Studio decides how to photograph and output it.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-red-600 mb-3">Director Lab owns</p>
              <ul className="space-y-1.5 text-xs text-[#444]">
                {[
                  ["Dialogue", "what characters say and when"],
                  ["SFX intent", "what sounds the moment needs"],
                  ["VFX intent", "story-driven effects"],
                  ["Music direction", "emotional target and genre"],
                  ["Ambience reading", "environment and acoustic context"],
                  ["Continuity", "what must stay consistent across scenes"],
                ].map(([bold, rest]) => (
                  <li key={bold} className="flex gap-2">
                    <span className="text-red-600 mt-0.5 shrink-0">·</span>
                    <span><strong>{bold}</strong> — {rest}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[10px] font-mono uppercase tracking-widest text-[#555] mb-3">DOP Studio owns</p>
              <ul className="space-y-1.5 text-xs text-[#444]">
                {[
                  ["Lens & focal length", "how it is photographed, not what happens"],
                  ["Light motivation", "translates Director Lab's ambience into actual light sources"],
                  ["Camera movement", "earns every inch of motion from story intent"],
                  ["Colour grade", "palette, contrast, saturation, film texture"],
                  ["In-camera VFX", "grain, depth of field, rack focus, motion blur"],
                  ["Model-ready prompts", "translates all of the above into generation-ready text"],
                ].map(([bold, rest]) => (
                  <li key={bold} className="flex gap-2">
                    <span className="text-[#999] mt-0.5 shrink-0">·</span>
                    <span><strong>{bold}</strong> — {rest}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Section>

        {/* ── SECTION 3: STEP-BY-STEP ──────────────────────────── */}
        <Section number="03" title="Step-by-step workflow">
          <div className="space-y-0">
            {[
              {
                step: 1,
                where: "Director Lab",
                title: "Write your story",
                color: "red",
                desc: "Paste any story, script excerpt, or scene concept into the text area. It can be a single sentence, a paragraph, or several scenes. The richer the story, the richer the output.",
                tips: [
                  "Include emotional stakes — who wants what and why",
                  "Mention environment, time of day, or mood if you have a specific vision",
                  "Fragments and rough ideas work fine — the AI fills the gaps",
                ],
              },
              {
                step: 2,
                where: "Director Lab",
                title: "Set your creative controls",
                color: "red",
                desc: "Use the five creative controls to guide the AI's directorial intent:",
                pills: [
                  ["Tone", "The emotional register — Dark & Gritty, Melancholic, Action-Packed, etc."],
                  ["Pace", "How fast the scene breathes — Slow Burn to Frenetic"],
                  ["Style", "The visual aesthetic — Cinematic Realism, Cyberpunk, Vintage 35mm, etc."],
                  ["Action Mode", "What kind of scene it is — Auto Detect, Driving, Dialogue, Chase, etc."],
                  ["Dialogue", "How much spoken word the scene has — None, Minimal, Heavy, Voiceover Only"],
                ],
              },
              {
                step: 3,
                where: "Director Lab",
                title: "Review the director's output",
                color: "red",
                desc: "After clicking 'Direct This Story', the AI generates a full production brief organized into sections:",
                bullets: [
                  "Movie Concept — title, genre, logline, emotional hook, core conflict",
                  "Key Story Beats — the anchor images that define the story's visual spine",
                  "Director's Reading — continuity status, contradictions, creative rescue options",
                  "Scene & Shot Sequence — every shot with camera, lighting, sound, dialogue, and a DOP brief",
                  "Episode Direction — act path, cliffhanger, and Episode 2 seed",
                  "AI Prompt Briefs — ready-to-use generation prompts from the Director",
                ],
              },
              {
                step: 4,
                where: "Director Lab → DOP Studio",
                title: "Send the brief to DOP Studio",
                color: "dark",
                desc: "At the bottom of the Director Lab output, click 'Open DOP Studio'. The full production brief is automatically carried across — DOP Studio loads it on arrival and holds it for all future visits until you replace it.",
                tips: [
                  "You can also click 'Add to Board' first to save the brief to the Production Board before opening DOP Studio",
                  "The brief preview at the bottom of Director Lab shows a plain-text preview of exactly what DOP Studio will receive",
                ],
              },
              {
                step: 5,
                where: "DOP Studio",
                title: "Choose your cinematographer",
                color: "dark",
                desc: "Select a Director of Photography from the library. Each DP carries a unique visual system: lens signature, lighting philosophy, colour signature, movement style, and compositional rules. This system is baked into every prompt generated.",
                tips: [
                  "Use the search bar to filter by name (Deakins, Lubezki), era (1970s), nationality, or mood word (noir, naturalistic)",
                  "Use the Cast Engine — paste your scene description and the AI recommends the best DP match",
                  "The Quality Score in the right sidebar climbs as you complete each field",
                ],
              },
              {
                step: 6,
                where: "DOP Studio",
                title: "Set scene parameters",
                color: "dark",
                desc: "Configure the scene's technical context. These parameters lock the visual world and inform every generated prompt.",
                pills: [
                  ["Scene Type", "Opening shot, climax, confrontation, escape, etc."],
                  ["Genre", "Drama, Thriller, Sci-Fi, Horror, etc."],
                  ["Location", "Urban cityscape, forest interior, moving vehicle, etc."],
                  ["Time of Day", "Magic hour, deep night, overcast midday, etc."],
                  ["Aspect Ratio", "1.85:1 (flat), 2.39:1 (scope), 1:1 (Instagram), etc."],
                ],
              },
              {
                step: 7,
                where: "DOP Studio",
                title: "Add scene description & identity lock",
                color: "dark",
                desc: "The Scene Description field lets you add what's physically happening in the shot — this is the specific visual action beyond what Director Lab already provided. The Identity Lock field lets you describe the subject (a specific character, outfit, or look) that must remain pixel-consistent across all clips.",
                tips: [
                  "Leave Identity Lock blank if you don't need subject consistency",
                  "Scene Description can reference the Director Lab brief directly — 'see Director Lab brief'",
                ],
              },
              {
                step: 8,
                where: "DOP Studio",
                title: "Generate and copy prompts",
                color: "dark",
                desc: "Select a model tab and copy the generated prompt directly into your AI tool. Each tab produces a different format optimised for that specific model's requirements.",
                bullets: [
                  "DOP Brief — a full human-readable cinematography plan",
                  "Shot List — numbered shots with all technical specs",
                  "Veo 3 — 8-second video clip with native audio direction",
                  "Grok / Runway / Kling — 10-second video with continuity bridging",
                  "Midjourney / DALL-E / SDXL / Nano Banana — still image prompts",
                ],
              },
            ].map(({ step, where, title, color, desc, tips, bullets, pills }) => (
              <StepBlock key={step} step={step} where={where} title={title} color={color as "red" | "dark"} desc={desc} tips={tips} bullets={bullets} pills={pills} />
            ))}
          </div>
        </Section>

        {/* ── SECTION 4: SHOT SEQUENCE LEGEND ─────────────────── */}
        <Section number="04" title="Understanding the shot sequence">
          <p className="text-sm text-[#444] leading-relaxed mb-5">
            In the Director Lab shot sequence, each shot row shows a small dot that tells you where that shot came from:
          </p>
          <div className="grid grid-cols-2 gap-4 mb-5">
            <div className="border border-[#eee] p-4 flex gap-3 items-start">
              <span className="w-3 h-3 rounded-full bg-red-600 mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-black uppercase tracking-wide mb-1">Story Beat</p>
                <p className="text-xs text-[#555]">This shot was directly extracted from your story text. It represents a key narrative moment the AI identified as cinematically essential.</p>
              </div>
            </div>
            <div className="border border-[#eee] p-4 flex gap-3 items-start">
              <span className="w-3 h-3 rounded-full bg-[#ccc] mt-0.5 shrink-0" />
              <div>
                <p className="text-xs font-black uppercase tracking-wide mb-1">Connective Shot</p>
                <p className="text-xs text-[#555]">This shot was generated by the AI to connect story beats — coverage, reaction shots, transitions, and spatial establishment that make the sequence feel cinematic.</p>
              </div>
            </div>
          </div>
          <p className="text-xs text-[#666] italic">Click any shot row to expand it and see the full camera, lighting, sound, dialogue, and DOP brief for that shot.</p>
        </Section>

        {/* ── SECTION 5: PROMPT TABS REFERENCE ────────────────── */}
        <Section number="05" title="DOP Studio prompt tab reference">
          <div className="grid grid-cols-2 gap-3">
            {[
              { tab: "DOP Brief", group: "Plan", desc: "A full human-readable cinematography plan. Use this to understand the visual world before generating. Best for briefing collaborators." },
              { tab: "Shot List", group: "Plan", desc: "Numbered shots exported with all technical specs — DP system, lighting, lens, movement, colour. Use for production tracking." },
              { tab: "Veo 3 ▸ 8s", group: "Video", desc: "Google Veo 3 format. Includes native audio direction block. Hard limit: 8 seconds per clip. Use the Clip Sequence Planner for longer scenes." },
              { tab: "Grok ▸ 10s", group: "Video", desc: "Grok Aurora format. 10 second clip. No native audio — add sound in your DAW after export." },
              { tab: "Runway ▸ 10s", group: "Video", desc: "Runway Gen-4 Turbo. 5–10 second clip. Supports motion-brush control. No native audio." },
              { tab: "Kling ▸ 10s", group: "Video", desc: "Kling 2.0. 5–10 second clip. Good reference image support. No native audio." },
              { tab: "Midjourney", group: "Image", desc: "Midjourney v6 format with aspect ratio flag, style references, and DP-specific parameter tuning." },
              { tab: "DALL-E 3", group: "Image", desc: "OpenAI DALL-E 3 format. Optimised for detailed scene prompts with strong compositional instruction." },
              { tab: "SDXL", group: "Image", desc: "Stable Diffusion XL format. Includes negative prompt and sampler guidance for production workflow." },
              { tab: "Nano Banana", group: "Image", desc: "NanoBanana format. Structured for the platform's specific prompt architecture." },
            ].map(({ tab, group, desc }) => (
              <div key={tab} className="border border-[#eee] p-3">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className={`text-[8px] font-mono uppercase tracking-widest px-1.5 py-0.5 ${group === "Video" ? "bg-red-600/10 text-red-600" : group === "Plan" ? "bg-[#0a0a0a]/10 text-[#555]" : "bg-[#f5f5f5] text-[#888]"}`}>
                    {group}
                  </span>
                  <p className="text-[11px] font-black uppercase tracking-wide">{tab}</p>
                </div>
                <p className="text-[11px] text-[#555] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* ── SECTION 6: CLIP LIMITS ───────────────────────────── */}
        <Section number="06" title="Video model clip limits — know before you generate">
          <p className="text-sm text-[#444] mb-4">Every video AI model has a maximum clip duration. Plan your scene around these limits:</p>
          <div className="grid grid-cols-4 gap-3 mb-4">
            {[
              { model: "Google Veo 3", limit: "8s", audio: true, note: "Native audio · use Clip Continuity blocks for longer scenes" },
              { model: "Grok Aurora", limit: "10s", audio: false, note: "No native audio · add sound in edit suite" },
              { model: "Runway Gen-4 Turbo", limit: "10s", audio: false, note: "Motion-brush control · no native audio" },
              { model: "Kling 2.0", limit: "10s", audio: false, note: "Reference image support · no native audio" },
            ].map(({ model, limit, audio, note }) => (
              <div key={model} className={`border p-3 ${audio ? "border-red-600/30" : "border-[#eee]"}`}>
                <p className="text-[9px] font-mono uppercase tracking-widest text-[#888] mb-1">{model}</p>
                <p className="text-3xl font-black leading-none mb-1">{limit}</p>
                {audio && <p className="text-[9px] text-red-600 font-bold">✦ NATIVE AUDIO</p>}
                <p className="text-[9px] text-[#999] mt-1 leading-snug">{note}</p>
              </div>
            ))}
          </div>
          <div className="bg-[#f9f9f9] border border-[#eee] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider mb-1">For scenes longer than one clip</p>
            <p className="text-xs text-[#555] leading-relaxed">Use the Clip Sequence Planner inside DOP Studio (below the generated prompt). Enter your target scene duration and the model — it calculates the number of clips needed and generates each prompt with continuity bridging instructions so the clips stitch cleanly without visual resets.</p>
          </div>
        </Section>

        {/* ── SECTION 7: TIPS ──────────────────────────────────── */}
        <Section number="07" title="Tips for best results">
          <div className="grid grid-cols-2 gap-4">
            {[
              {
                icon: Target,
                title: "Be specific in the story",
                tips: [
                  "Name your characters, even loosely",
                  "Include emotional states, not just actions",
                  "Mention what the audience should feel, not just see",
                  "Reference films or directors for style anchoring",
                ],
              },
              {
                icon: Layers,
                title: "Use the Director Lab handoff",
                tips: [
                  "Always click 'Open DOP Studio' rather than navigating manually",
                  "The handoff carries director's notes, sound intent, and per-shot briefs",
                  "DOP Studio holds the last handoff — no need to resend for the same story",
                  "Check the Brief Preview before sending to catch any issues",
                ],
              },
              {
                icon: Eye,
                title: "Choosing the right cinematographer",
                tips: [
                  "Match the DP's era and mood to your story's visual register",
                  "Use Cast Engine for ambiguous or experimental scenes",
                  "Roger Deakins → naturalistic drama, digital precision",
                  "Emmanuel Lubezki → long takes, naturalistic light, handheld",
                  "Gordon Willis → deep shadow, psychological density",
                  "Conrad Hall → painterly, warm tones, late-career warmth",
                ],
              },
              {
                icon: Zap,
                title: "Maximising prompt quality",
                tips: [
                  "A scene description in DOP Studio adds to the Director Lab brief — don't repeat it, extend it",
                  "Use Identity Lock for consistent character appearance across clips",
                  "The Quality Score reflects field completion — aim for 85+",
                  "Save prompts to the studio history before switching tabs",
                  "Use the Scene Sequence Mode to lock a visual world and generate multiple scenes with full continuity",
                ],
              },
            ].map(({ icon: Icon, title, tips }) => (
              <div key={title} className="border border-[#eee] p-4">
                <div className="flex items-center gap-2 mb-3">
                  <Icon className="w-4 h-4 text-red-600" />
                  <p className="text-xs font-black uppercase tracking-wide">{title}</p>
                </div>
                <ul className="space-y-1">
                  {tips.map(t => (
                    <li key={t} className="flex gap-2 text-xs text-[#555]">
                      <span className="text-red-600 mt-0.5 shrink-0">·</span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>

        {/* ── QUICK REFERENCE CARD ─────────────────────────────── */}
        <section className="mt-14 bg-[#0a0a0a] text-white p-8 print:break-before-page">
          <div className="flex items-center gap-3 mb-6">
            <BookOpen className="w-4 h-4 text-red-500" />
            <p className="text-[10px] font-mono uppercase tracking-[0.3em] text-white/50">Quick Reference Card</p>
          </div>
          <div className="grid grid-cols-3 gap-6">
            <div>
              <p className="text-[9px] font-mono uppercase tracking-widest text-red-500 mb-3">Director Lab Controls</p>
              <div className="space-y-2 text-xs font-mono text-white/60">
                {[
                  ["Tone", "emotional register"],
                  ["Pace", "scene breathing rate"],
                  ["Style", "visual aesthetic"],
                  ["Action Mode", "scene type"],
                  ["Dialogue", "spoken word level"],
                ].map(([k, v]) => (
                  <p key={k}><span className="text-white/90">{k}</span> — {v}</p>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[9px] font-mono uppercase tracking-widest text-white/30 mb-3">DOP Scene Parameters</p>
              <div className="space-y-2 text-xs font-mono text-white/60">
                {[
                  ["Scene Type", "shot role in the story"],
                  ["Genre", "film genre context"],
                  ["Location", "physical space"],
                  ["Time of Day", "lighting condition"],
                  ["Aspect Ratio", "frame format"],
                ].map(([k, v]) => (
                  <p key={k}><span className="text-white/90">{k}</span> — {v}</p>
                ))}
              </div>
            </div>
            <div>
              <p className="text-[9px] font-mono uppercase tracking-widest text-white/30 mb-3">Camera Angle Codes</p>
              <div className="space-y-2 text-xs font-mono text-white/60">
                {[
                  ["WS", "Wide Shot"],
                  ["MS", "Medium Shot"],
                  ["MCU", "Medium Close-Up"],
                  ["CU", "Close-Up"],
                  ["ECU", "Extreme Close-Up"],
                  ["OTS", "Over-the-Shoulder"],
                  ["POV", "Point of View"],
                ].map(([k, v]) => (
                  <p key={k}><span className="text-white/90">{k}</span> — {v}</p>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between">
            <p className="text-[10px] font-mono text-white/25 uppercase tracking-widest">SEEDER_OS · Director Lab × DOP Studio Workflow Guide</p>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-600 flex items-center justify-center">
                <Film className="w-2.5 h-2.5 text-white" />
              </div>
              <span className="text-[10px] font-mono text-white/30 uppercase tracking-wider">SEEDER_OS</span>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function Section({ number, title, children }: { number: string; title: string; children: React.ReactNode }) {
  return (
    <section className="mb-14">
      <div className="flex items-baseline gap-3 border-b-2 border-[#0a0a0a] pb-3 mb-6">
        <span className="text-[10px] font-mono text-red-600 font-bold tracking-widest">{number}</span>
        <h2 className="text-lg font-black uppercase tracking-[0.1em] text-[#0a0a0a]">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function InfoBox({ color, icon: Icon, title, children }: { color: "red" | "dark"; icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode }) {
  const bg = color === "red" ? "bg-red-600" : "bg-[#0a0a0a]";
  return (
    <div className={`${bg} text-white p-5`}>
      <div className="flex items-center gap-2 mb-3">
        <Icon className="w-4 h-4 text-white/70" />
        <p className="text-[10px] font-mono uppercase tracking-widest text-white/60">{title}</p>
      </div>
      <div className="text-xs leading-relaxed text-white/80">{children}</div>
    </div>
  );
}

function StepBlock({
  step, where, title, color, desc, tips, bullets, pills
}: {
  step: number; where: string; title: string; color: "red" | "dark";
  desc: string; tips?: string[]; bullets?: string[];
  pills?: [string, string][];
}) {
  const isLast = step === 8;
  return (
    <div className={`flex gap-6 py-6 ${!isLast ? "border-b border-[#f0f0f0]" : ""}`}>
      <div className="shrink-0 flex flex-col items-center">
        <div className={`w-8 h-8 flex items-center justify-center text-sm font-black ${color === "red" ? "bg-red-600 text-white" : "bg-[#0a0a0a] text-white"}`}>
          {step}
        </div>
        {!isLast && <div className="w-px flex-1 bg-[#e8e8e8] mt-2" />}
      </div>
      <div className="flex-1 pb-2">
        <div className="flex items-center gap-2 mb-1">
          <p className="text-[9px] font-mono uppercase tracking-widest text-[#999]">{where}</p>
        </div>
        <h3 className="text-sm font-black uppercase tracking-wide text-[#0a0a0a] mb-2">{title}</h3>
        <p className="text-xs text-[#555] leading-relaxed mb-3">{desc}</p>
        {pills && (
          <div className="space-y-2 mb-3">
            {pills.map(([label, explanation]) => (
              <div key={label} className="flex gap-2 text-xs">
                <span className={`shrink-0 font-mono font-bold px-1.5 py-0.5 text-[9px] uppercase tracking-wide ${color === "red" ? "bg-red-600/10 text-red-600" : "bg-[#f0f0f0] text-[#555]"}`}>{label}</span>
                <span className="text-[#666]">{explanation}</span>
              </div>
            ))}
          </div>
        )}
        {bullets && (
          <ul className="space-y-1">
            {bullets.map(b => (
              <li key={b} className="flex gap-2 text-xs text-[#555]">
                <CheckCircle2 className="w-3 h-3 text-[#bbb] mt-0.5 shrink-0" />
                {b}
              </li>
            ))}
          </ul>
        )}
        {tips && (
          <div className="bg-[#fafafa] border border-[#eee] p-3 mt-3">
            <ul className="space-y-1">
              {tips.map(t => (
                <li key={t} className="flex gap-2 text-[11px] text-[#666]">
                  <span className="text-[#bbb] mt-0.5 shrink-0 font-mono">→</span>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
