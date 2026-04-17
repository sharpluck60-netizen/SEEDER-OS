import { useMemo, useState } from "react";
import { Check, Copy, Scissors, Shuffle, Sparkles, Wand2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type LibraryItem = {
  id: string;
  name: string;
  category?: string;
  lines: string[];
};

const hairstyles: LibraryItem[] = [
  {
    id: "amber-rose-buzz",
    name: "Amber Rose Buzz Cut",
    category: "Short",
    lines: [
      "Ultra-low clipper cut, guard 0–1",
      "Clean scalp visibility with natural hairline",
      "Even matte finish across the head",
      "Minimal texture, sharp modern silhouette",
    ],
  },
  {
    id: "box-braids",
    name: "Box Braids",
    category: "Braids",
    lines: [
      "Classic squared-section individual braids",
      "Clean scalp parting grid with consistent braid size",
      "Natural weight, strand separation, and realistic tension",
      "Sealed ends with believable movement",
    ],
  },
  {
    id: "knotless-box-braids",
    name: "Knotless Box Braids",
    category: "Braids",
    lines: [
      "Smooth flat roots with no visible knots",
      "Box-section partings across the scalp",
      "Seamless extension blending from natural hair",
      "Soft natural fall with low-tension realism",
    ],
  },
  {
    id: "afro",
    name: "Afro",
    category: "Natural",
    lines: [
      "Full rounded natural afro silhouette",
      "Dense coily texture with organic volume",
      "Natural frizz and strand-level curl variation",
      "Balanced shape without artificial sculpting",
    ],
  },
  {
    id: "cornrows",
    name: "Cornrows",
    category: "Braids",
    lines: [
      "Flat braids plaited close to the scalp",
      "Clean rows following the natural head contour",
      "Visible scalp spacing with consistent parting",
      "Precise braid tension without distortion",
    ],
  },
  {
    id: "fulani-braids",
    name: "Fulani Braids",
    category: "Braids",
    lines: [
      "Center cornrow with loose braids framing the face",
      "Side cornrows swept back with cultural patterning",
      "Optional beads, cuffs, or cowrie shell accents",
      "Crisp parting with natural braid movement",
    ],
  },
  {
    id: "goddess-locs",
    name: "Goddess Locs",
    category: "Locs",
    lines: [
      "Neat faux locs transitioning into curly or wavy ends",
      "Defined loc texture at the roots and mid-shaft",
      "Loose ringlets at the ends with soft movement",
      "Bohemian volume with realistic strand flyaways",
    ],
  },
  {
    id: "butterfly-locs",
    name: "Butterfly Locs",
    category: "Locs",
    lines: [
      "Distressed locs with visible looped texture",
      "Boho messy surface with intentional loose wisps",
      "Soft irregularity while maintaining clean placement",
      "Natural volume and realistic hair fiber behavior",
    ],
  },
  {
    id: "senegalese-twists",
    name: "Senegalese Twists",
    category: "Twists",
    lines: [
      "Sleek two-strand twists with silky finish",
      "Uniform twist diameter from root to tapered end",
      "Smooth polished surface with gentle natural sheen",
      "Long weighted fall with believable strand direction",
    ],
  },
  {
    id: "havana-twists",
    name: "Havana Twists",
    category: "Twists",
    lines: [
      "Jumbo chunky twists with natural coarse texture",
      "Large dramatic volume and soft rounded twist body",
      "Slight natural coil or bend near the ends",
      "Matte-to-soft-sheen realistic fiber finish",
    ],
  },
  {
    id: "silk-press",
    name: "Silk Press",
    category: "Straight",
    lines: [
      "Bone-straight flat-ironed natural hair",
      "Glass-like reflective shine without plastic smoothing",
      "Clean parting and aligned strands",
      "Soft swing and realistic heat-styled finish",
    ],
  },
  {
    id: "blunt-bob",
    name: "Blunt Bob",
    category: "Bob",
    lines: [
      "Sharp one-length bob cut with a clean bottom line",
      "Jaw-to-neck length geometric silhouette",
      "Smooth surface with realistic strand detail",
      "Minimal layering, polished editorial shape",
    ],
  },
];

const colors: LibraryItem[] = [
  { id: "jet-black", name: "Jet Black", lines: ["Deep natural black tone", "Subtle blue-black depth", "Realistic strand reflection under light"] },
  { id: "natural-black", name: "Natural Black", lines: ["Soft off-black natural tone", "Believable brown-black undertone", "Low-gloss realistic pigmentation"] },
  { id: "dark-brown", name: "Dark Brown", lines: ["Rich deep brown tone", "Warm neutral undertone", "Natural dimension in shadow and highlights"] },
  { id: "honey-blonde", name: "Honey Blonde", lines: ["Warm golden blonde color", "Amber and caramel tonal depth", "Natural highlight variation across strands"] },
  { id: "platinum-blonde", name: "Platinum Blonde", lines: ["Ultra-pale cool blonde", "Icy silver undertone", "High brightness with realistic hair texture preserved"] },
  { id: "auburn-red", name: "Auburn Red", lines: ["Rich red-brown auburn tone", "Copper warmth visible in highlights", "Natural depth in shadow areas"] },
  { id: "ombre", name: "Ombre", lines: ["Darker roots gradually fading into lighter ends", "Seamless color transition", "Natural balayage-like blending"] },
  { id: "burgundy", name: "Burgundy", lines: ["Deep wine-red pigmentation", "Subtle violet undertone", "Realistic saturation under portrait lighting"] },
];

const styleTypes: LibraryItem[] = [
  { id: "celebrity", name: "Celebrity Look", lines: ["Editorial portrait aesthetic", "High visual clarity", "Confident presence"] },
  { id: "cinematic", name: "Cinematic", lines: ["Film-still realism", "Subtle atmospheric depth", "Polished but natural portrait mood"] },
  { id: "editorial", name: "Editorial", lines: ["Magazine-quality composition", "Refined fashion portrait energy", "Clean visual hierarchy and premium finish"] },
  { id: "social-ready", name: "Social Media Ready", lines: ["Clean vertical portrait impact", "Readable hairstyle detail", "Natural confidence without over-retouching"] },
];

const lightingTypes: LibraryItem[] = [
  { id: "natural", name: "Natural Lighting", lines: ["Soft daylight", "Realistic shadows", "Balanced exposure"] },
  { id: "studio", name: "Studio Lighting", lines: ["Controlled softbox illumination", "Clean catchlights", "Balanced highlight and shadow detail"] },
  { id: "golden-hour", name: "Golden Hour", lines: ["Warm low-angle sunlight", "Soft glowing highlights", "Gentle natural contrast"] },
  { id: "cinematic-low-key", name: "Cinematic Low-Key", lines: ["Directional dramatic light", "Soft shadow falloff", "Moody but readable facial detail"] },
];

const modelTypes: LibraryItem[] = [
  { id: "nano-banana", name: "Nano Banana", lines: ["Optimize wording for identity-preserving image editing", "Prioritize reference fidelity and realistic hair replacement"] },
  { id: "sdxl", name: "SDXL", lines: ["Optimize wording for photoreal portrait generation", "Prioritize clear subject, hair, lighting, and realism constraints"] },
  { id: "midjourney", name: "Midjourney", lines: ["Optimize wording for cinematic photoreal output", "Prioritize concise visual hierarchy and portrait polish"] },
  { id: "dall-e", name: "DALL·E", lines: ["Optimize wording for literal instruction following", "Prioritize identity preservation and natural hair integration"] },
];

const aspectRatios = ["1:1", "9:16", "16:9", "4:5", "3:4"];

function block(title: string, item: LibraryItem) {
  return `[${title}]\n${item.name}:\n${item.lines.map((line) => `- ${line}`).join("\n")}`;
}

function buildPrompt(
  hairstyle: LibraryItem,
  color: LibraryItem,
  styleType: LibraryItem,
  lightingType: LibraryItem,
  modelType: LibraryItem,
  aspectRatio: string,
) {
  return `Use the user's source image as the primary reference input.

Preserve identity with maximum fidelity:
- Exact facial structure and proportions
- Exact expression and gaze direction
- Exact skin tone and undertone
- No beautification, no reconstruction, no facial reinterpretation
- No demographic alteration or identity drift

Maintain original pose, body structure, and outfit cues unless explicitly changed.

${block("HAIRSTYLE", hairstyle)}

[COLOR]
Apply selected hair color naturally:
- Ensure realism in pigmentation blending
- Maintain consistent lighting response on hair strands

${color.name}:
${color.lines.map((line) => `- ${line}`).join("\n")}

${block("STYLE", styleType)}

Ensure aesthetic enhances subject without altering identity fidelity.

${block("LIGHTING", lightingType)}

Maintain physically accurate illumination, shadows, and exposure balance.

[MODEL TARGET]
${modelType.name}:
${modelType.lines.map((line) => `- ${line}`).join("\n")}

[VISUAL REALISM CONSTRAINTS]
- Physically accurate lighting and shadow behavior
- Realistic skin texture with visible pores and subsurface scattering
- No plastic smoothing or artificial beautification
- Correct facial and body proportions
- Natural depth of field based on real camera optics
- Lens-realistic rendering behavior

[COMPOSITION GOAL]
Create a high-quality, photorealistic, social-media-ready portrait that preserves identity while applying the selected hairstyle, color, style direction, and lighting.

Aspect Ratio: ${aspectRatio}`;
}

function SelectionGrid({
  title,
  items,
  selectedId,
  onSelect,
}: {
  title: string;
  items: LibraryItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{title}</h2>
        <span className="text-[8px] border border-border px-1.5 py-0.5 text-muted-foreground uppercase tracking-wider">Library only</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map((item) => {
          const active = selectedId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              className={cn(
                "text-left border p-3 transition-all dw-bracket group",
                active
                  ? "border-primary bg-primary/10 theme-glow-box"
                  : "border-border bg-background/40 hover:border-primary/60 hover:bg-primary/5",
              )}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className={cn("text-[11px] font-black leading-tight", active ? "text-primary" : "text-foreground")}>{item.name}</span>
                {item.category && <span className="text-[8px] border border-border px-1.5 py-0.5 text-muted-foreground shrink-0">{item.category}</span>}
              </div>
              <p className="text-[9px] text-muted-foreground leading-relaxed">{item.lines[0]}</p>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function CompactSelector({
  title,
  items,
  selectedId,
  onSelect,
}: {
  title: string;
  items: LibraryItem[];
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <section className="border border-border bg-card p-4 space-y-3">
      <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{title}</h2>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={cn(
              "px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all",
              selectedId === item.id
                ? "border-primary bg-primary/10 text-primary theme-glow-box"
                : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary",
            )}
          >
            {item.name}
          </button>
        ))}
      </div>
    </section>
  );
}

export function HairstyleLab() {
  const { toast } = useToast();
  const [hairstyleId, setHairstyleId] = useState(hairstyles[0].id);
  const [colorId, setColorId] = useState(colors[0].id);
  const [styleTypeId, setStyleTypeId] = useState(styleTypes[0].id);
  const [lightingTypeId, setLightingTypeId] = useState(lightingTypes[0].id);
  const [modelTypeId, setModelTypeId] = useState(modelTypes[0].id);
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [copied, setCopied] = useState(false);

  const selectedHairstyle = hairstyles.find((item) => item.id === hairstyleId) ?? hairstyles[0];
  const selectedColor = colors.find((item) => item.id === colorId) ?? colors[0];
  const selectedStyleType = styleTypes.find((item) => item.id === styleTypeId) ?? styleTypes[0];
  const selectedLightingType = lightingTypes.find((item) => item.id === lightingTypeId) ?? lightingTypes[0];
  const selectedModelType = modelTypes.find((item) => item.id === modelTypeId) ?? modelTypes[0];

  const prompt = useMemo(
    () => buildPrompt(selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio),
    [selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio],
  );

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast({ title: "Prompt copied", description: "Paste the complete prompt into your selected image model." });
    setTimeout(() => setCopied(false), 1800);
  }

  function randomize() {
    setHairstyleId(hairstyles[Math.floor(Math.random() * hairstyles.length)].id);
    setColorId(colors[Math.floor(Math.random() * colors.length)].id);
    setStyleTypeId(styleTypes[Math.floor(Math.random() * styleTypes.length)].id);
    setLightingTypeId(lightingTypes[Math.floor(Math.random() * lightingTypes.length)].id);
    setModelTypeId(modelTypes[Math.floor(Math.random() * modelTypes.length)].id);
    setAspectRatio(aspectRatios[Math.floor(Math.random() * aspectRatios.length)]);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-border pb-4">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-10 h-10 border border-primary/40 bg-primary/10 flex items-center justify-center theme-glow-box">
            <Scissors className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-primary font-bold">PromptCompilerAI</p>
            <h1 className="text-3xl font-black tracking-tighter text-foreground glitch-text" data-text="HAIRSTYLE LAB">HAIRSTYLE LAB</h1>
          </div>
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl">
          No upload step. Select hairstyle, color, style direction, lighting, model, and aspect ratio. The lab assumes a user source image exists and outputs one complete identity-preserving prompt.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_430px] gap-6">
        <div className="space-y-4">
          <SelectionGrid title="Hairstyle" items={hairstyles} selectedId={hairstyleId} onSelect={setHairstyleId} />
          <CompactSelector title="Color" items={colors} selectedId={colorId} onSelect={setColorId} />
          <CompactSelector title="Style Type" items={styleTypes} selectedId={styleTypeId} onSelect={setStyleTypeId} />
          <CompactSelector title="Lighting Type" items={lightingTypes} selectedId={lightingTypeId} onSelect={setLightingTypeId} />
          <CompactSelector title="Model Type" items={modelTypes} selectedId={modelTypeId} onSelect={setModelTypeId} />
          <section className="border border-border bg-card p-4 space-y-3">
            <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Aspect Ratio</h2>
            <div className="flex flex-wrap gap-1.5">
              {aspectRatios.map((ratio) => (
                <button
                  key={ratio}
                  type="button"
                  onClick={() => setAspectRatio(ratio)}
                  className={cn(
                    "px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all",
                    aspectRatio === ratio
                      ? "border-primary bg-primary/10 text-primary theme-glow-box"
                      : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary",
                  )}
                >
                  {ratio}
                </button>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4 xl:sticky xl:top-4 self-start">
          <div className="border border-primary/40 bg-primary/5 theme-glow-box p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Current Selection</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {[
                ["Hair", selectedHairstyle.name],
                ["Color", selectedColor.name],
                ["Style", selectedStyleType.name],
                ["Light", selectedLightingType.name],
                ["Model", selectedModelType.name],
                ["Ratio", aspectRatio],
              ].map(([label, value]) => (
                <div key={label} className="border border-border bg-card/70 p-2">
                  <div className="text-[8px] text-muted-foreground uppercase tracking-wider mb-0.5">{label}</div>
                  <div className="text-foreground font-bold leading-tight">{value}</div>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={randomize}
              className="w-full border border-dashed border-primary/40 py-2 text-[10px] uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
            >
              <Shuffle className="w-3 h-3" />
              Randomize Library Inputs
            </button>
          </div>

          <div className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-primary" />
                <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Final Prompt</div>
              </div>
              <button
                type="button"
                onClick={copyPrompt}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 border text-[9px] uppercase tracking-wider font-bold transition-all",
                  copied
                    ? "border-green-500 text-green-400 bg-green-500/10"
                    : "border-primary text-primary hover:bg-primary/10",
                )}
              >
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <textarea
              readOnly
              value={prompt}
              rows={28}
              className="w-full bg-background/60 border border-border px-3 py-2.5 text-[10px] text-foreground/85 resize-none focus:outline-none leading-relaxed font-mono"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
