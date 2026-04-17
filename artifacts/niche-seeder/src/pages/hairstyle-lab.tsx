import { useEffect, useMemo, useState } from "react";
import { Check, Clock, Copy, Save, Scissors, Shuffle, Sparkles, Trash2, Wand2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type LibraryItem = {
  id: string;
  name: string;
  category?: string;
  lines: string[];
};

type SavedPrompt = {
  id: string;
  hairstyleId: string;
  colorId: string;
  styleTypeId: string;
  lightingTypeId: string;
  modelTypeId: string;
  aspectRatio: string;
  label: string;
  createdAt: string;
  prompt: string;
};

const promptHistoryKey = "hairstyle-lab-prompt-history";
const maxSavedPrompts = 12;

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
  {
    id: "male-high-fade",
    name: "High Fade",
    category: "Male",
    lines: [
      "Sharp high fade with close-clipped sides",
      "Clean transition from skin fade into textured top",
      "Natural hairline with realistic barber detail",
      "Crisp masculine silhouette without facial alteration",
    ],
  },
  {
    id: "male-low-fade-waves",
    name: "Low Fade Waves",
    category: "Male",
    lines: [
      "Low taper fade blended into defined 360 waves",
      "Smooth wave pattern following the head contour",
      "Natural hairline and realistic scalp shadow",
      "Clean groomed finish with subtle product sheen",
    ],
  },
  {
    id: "male-taper-fade",
    name: "Taper Fade",
    category: "Male",
    lines: [
      "Classic taper fade around temples and neckline",
      "Gradual natural blend with preserved top length",
      "Clean edge-up that follows the original hairline",
      "Realistic barbered texture and shadow behavior",
    ],
  },
  {
    id: "male-caesar",
    name: "Caesar Cut",
    category: "Male",
    lines: [
      "Short even Caesar cut with forward-brushed fringe",
      "Subtle texture across the top",
      "Clean side blending with natural density",
      "Low-maintenance polished masculine shape",
    ],
  },
  {
    id: "male-crew-cut",
    name: "Crew Cut",
    category: "Male",
    lines: [
      "Short crew cut with slightly longer top",
      "Tapered sides and clean neckline",
      "Natural strand direction with realistic density",
      "Neat athletic silhouette with balanced proportions",
    ],
  },
  {
    id: "male-textured-crop",
    name: "Textured Crop",
    category: "Male",
    lines: [
      "Short textured crop with choppy natural movement",
      "Soft fringe and layered top detail",
      "Tapered sides blended into the crown",
      "Matte realistic finish with individual strand definition",
    ],
  },
  {
    id: "male-afro-taper",
    name: "Afro Taper",
    category: "Male",
    lines: [
      "Rounded natural afro volume with tapered sides",
      "Dense coily texture with realistic curl variation",
      "Clean temple and neckline taper",
      "Balanced silhouette preserving head shape",
    ],
  },
  {
    id: "male-two-strand-twists",
    name: "Two-Strand Twists",
    category: "Male",
    lines: [
      "Defined short-to-medium two-strand twists",
      "Clean sectioning with visible natural roots",
      "Realistic twist thickness and strand separation",
      "Natural matte finish with believable movement",
    ],
  },
  {
    id: "male-cornrows",
    name: "Male Cornrows",
    category: "Male",
    lines: [
      "Straight-back or patterned cornrows close to scalp",
      "Clean parting lines with consistent braid tension",
      "Natural scalp visibility between rows",
      "Crisp style shape without changing facial identity",
    ],
  },
  {
    id: "male-short-locs",
    name: "Short Locs",
    category: "Male",
    lines: [
      "Short mature locs with individual cylindrical texture",
      "Natural root variation and realistic density",
      "Subtle irregularity across loc thickness",
      "Authentic matte-to-soft-sheen hair fiber behavior",
    ],
  },
  {
    id: "male-curly-top-fade",
    name: "Curly Top Fade",
    category: "Male",
    lines: [
      "Defined curly top with clean faded sides",
      "Natural curl clumping and realistic volume",
      "Smooth side blend with preserved head proportions",
      "Soft dimensional texture under portrait lighting",
    ],
  },
  {
    id: "male-modern-pompadour",
    name: "Modern Pompadour",
    category: "Male",
    lines: [
      "Voluminous swept-back pompadour top",
      "Clean faded or tapered sides",
      "Structured height with natural strand direction",
      "Polished finish without artificial helmet-like smoothing",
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

function loadSavedPrompts(): SavedPrompt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(promptHistoryKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, maxSavedPrompts) : [];
  } catch {
    return [];
  }
}

function storeSavedPrompts(prompts: SavedPrompt[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(promptHistoryKey, JSON.stringify(prompts.slice(0, maxSavedPrompts)));
}

function block(title: string, item: LibraryItem) {
  return `[${title}]\n${item.name}:\n${item.lines.map((line) => `- ${line}`).join("\n")}`;
}

function identityBlock() {
  return `Use the user's source image as the primary reference input.

Preserve identity with maximum fidelity:
- Exact facial structure and proportions
- Exact expression and gaze direction
- Exact skin tone and undertone
- No beautification, no reconstruction, no facial reinterpretation
- No demographic alteration or identity drift

Maintain original pose, body structure, and outfit cues unless explicitly changed.`;
}

function colorBlock(color: LibraryItem) {
  return `[COLOR]
Apply selected hair color naturally:
- Ensure realism in pigmentation blending
- Maintain consistent lighting response on hair strands

${color.name}:
${color.lines.map((line) => `- ${line}`).join("\n")}`;
}

function realismBlock() {
  return `[VISUAL REALISM CONSTRAINTS]
- Physically accurate lighting and shadow behavior
- Realistic skin texture with visible pores and subsurface scattering
- No plastic smoothing or artificial beautification
- Correct facial and body proportions
- Natural depth of field based on real camera optics
- Lens-realistic rendering behavior`;
}

function compositionGoal() {
  return `[COMPOSITION GOAL]
Create a high-quality, photorealistic, social-media-ready portrait that preserves identity while applying the selected hairstyle, color, style direction, and lighting.`;
}

function promptCore(hairstyle: LibraryItem, color: LibraryItem, styleType: LibraryItem, lightingType: LibraryItem) {
  return `${identityBlock()}

${block("HAIRSTYLE", hairstyle)}

${colorBlock(color)}

${block("STYLE", styleType)}

Ensure aesthetic enhances subject without altering identity fidelity.

${block("LIGHTING", lightingType)}

Maintain physically accurate illumination, shadows, and exposure balance.

${realismBlock()}

${compositionGoal()}`;
}

function buildNanoBananaPrompt(
  hairstyle: LibraryItem,
  color: LibraryItem,
  styleType: LibraryItem,
  lightingType: LibraryItem,
  aspectRatio: string,
) {
  return `[NANO BANANA IMAGE EDIT PROMPT]
Edit the provided source image. Use the source image as the identity and pose authority. Change only the hair.

${promptCore(hairstyle, color, styleType, lightingType)}

[EDIT PRIORITY]
- Highest priority: preserve identity, face, expression, gaze, skin tone, body, and outfit cues
- Replace or restyle only the hair region
- Blend new hair naturally into the original scalp, hairline, lighting, and camera perspective
- Keep the result realistic, not over-rendered

Aspect Ratio: ${aspectRatio}`;
}

function buildSdxlPrompt(
  hairstyle: LibraryItem,
  color: LibraryItem,
  styleType: LibraryItem,
  lightingType: LibraryItem,
  aspectRatio: string,
) {
  return `POSITIVE PROMPT:
Photorealistic portrait image using the user's source image as the primary identity reference. ${identityBlock()}

${block("HAIRSTYLE", hairstyle)}

${colorBlock(color)}

${block("STYLE", styleType)}

${block("LIGHTING", lightingType)}

${realismBlock()}

${compositionGoal()}

NEGATIVE PROMPT:
identity drift, different person, altered face, changed facial structure, changed expression, changed gaze, changed skin tone, beautified face, plastic skin, over-smoothed skin, waxy texture, bad anatomy, distorted head, distorted body, unrealistic hairline, wig-like hair, helmet hair, floating hair, melted strands, harsh artifacts, overexposed highlights, underexposed shadows, fake depth of field, low resolution, blurry, watermark, text, logo

SDXL SETTINGS GUIDE:
- Use source image as image-to-image or reference input
- Keep denoise/strength moderate so identity remains stable
- Use high-resolution fix only if it does not alter the face

Aspect Ratio: ${aspectRatio}`;
}

function buildMidjourneyPrompt(
  hairstyle: LibraryItem,
  color: LibraryItem,
  styleType: LibraryItem,
  lightingType: LibraryItem,
  aspectRatio: string,
) {
  const hair = `${hairstyle.name}, ${hairstyle.lines.join(", ")}`;
  const hairColor = `${color.name}, ${color.lines.join(", ")}`;
  const style = `${styleType.name}, ${styleType.lines.join(", ")}`;
  const light = `${lightingType.name}, ${lightingType.lines.join(", ")}`;
  return `${identityBlock()}

Photorealistic social-media-ready portrait, preserve the exact person from the source image, apply hairstyle: ${hair}. Hair color: ${hairColor}. Style direction: ${style}. Lighting: ${light}. Real skin texture, visible pores, physically accurate shadows, natural lens depth of field, realistic hairline, strand-level detail, no beautification, no facial reinterpretation, no identity drift --ar ${aspectRatio} --style raw --v 6`;
}

function buildDallePrompt(
  hairstyle: LibraryItem,
  color: LibraryItem,
  styleType: LibraryItem,
  lightingType: LibraryItem,
  aspectRatio: string,
) {
  return `Instruction: Edit the provided source image and return one photorealistic portrait. Follow these instructions literally.

${promptCore(hairstyle, color, styleType, lightingType)}

[DALL·E EDITING RULES]
- Treat the source image as the authority for identity, pose, expression, gaze, skin tone, body structure, and outfit cues
- Do not improve, beautify, age, slim, reshape, or reinterpret the person
- Only change the hairstyle and hair color according to the selected library definitions
- Keep lighting, shadows, and camera behavior coherent across face, hair, and background
- Avoid text, logos, watermarks, collages, or extra people

Aspect Ratio: ${aspectRatio}`;
}

function buildPrompt(
  hairstyle: LibraryItem,
  color: LibraryItem,
  styleType: LibraryItem,
  lightingType: LibraryItem,
  modelType: LibraryItem,
  aspectRatio: string,
) {
  if (modelType.id === "nano-banana") {
    return buildNanoBananaPrompt(hairstyle, color, styleType, lightingType, aspectRatio);
  }
  if (modelType.id === "sdxl") {
    return buildSdxlPrompt(hairstyle, color, styleType, lightingType, aspectRatio);
  }
  if (modelType.id === "midjourney") {
    return buildMidjourneyPrompt(hairstyle, color, styleType, lightingType, aspectRatio);
  }
  return buildDallePrompt(hairstyle, color, styleType, lightingType, aspectRatio);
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
  const [copiedModelId, setCopiedModelId] = useState<string | null>(null);
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>(() => loadSavedPrompts());

  const selectedHairstyle = hairstyles.find((item) => item.id === hairstyleId) ?? hairstyles[0];
  const selectedColor = colors.find((item) => item.id === colorId) ?? colors[0];
  const selectedStyleType = styleTypes.find((item) => item.id === styleTypeId) ?? styleTypes[0];
  const selectedLightingType = lightingTypes.find((item) => item.id === lightingTypeId) ?? lightingTypes[0];
  const selectedModelType = modelTypes.find((item) => item.id === modelTypeId) ?? modelTypes[0];

  const prompt = useMemo(
    () => buildPrompt(selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio),
    [selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio],
  );

  useEffect(() => {
    storeSavedPrompts(savedPrompts);
  }, [savedPrompts]);

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast({ title: "Prompt copied", description: "Paste the complete prompt into your selected image model." });
    setTimeout(() => setCopied(false), 1800);
  }

  async function copyPromptForModel(model: LibraryItem) {
    const modelPrompt = buildPrompt(selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, model, aspectRatio);
    await navigator.clipboard.writeText(modelPrompt);
    setCopiedModelId(model.id);
    toast({ title: `${model.name} prompt copied`, description: "Copied with model-specific formatting and behavior." });
    setTimeout(() => setCopiedModelId(null), 1800);
  }

  function randomize() {
    setHairstyleId(hairstyles[Math.floor(Math.random() * hairstyles.length)].id);
    setColorId(colors[Math.floor(Math.random() * colors.length)].id);
    setStyleTypeId(styleTypes[Math.floor(Math.random() * styleTypes.length)].id);
    setLightingTypeId(lightingTypes[Math.floor(Math.random() * lightingTypes.length)].id);
    setModelTypeId(modelTypes[Math.floor(Math.random() * modelTypes.length)].id);
    setAspectRatio(aspectRatios[Math.floor(Math.random() * aspectRatios.length)]);
  }

  function savePrompt() {
    const entry: SavedPrompt = {
      id: `${Date.now()}-${hairstyleId}-${colorId}`,
      hairstyleId,
      colorId,
      styleTypeId,
      lightingTypeId,
      modelTypeId,
      aspectRatio,
      label: `${selectedHairstyle.name} · ${selectedColor.name} · ${selectedStyleType.name}`,
      createdAt: new Date().toISOString(),
      prompt,
    };
    setSavedPrompts((current) => [entry, ...current.filter((item) => item.prompt !== prompt)].slice(0, maxSavedPrompts));
    toast({ title: "Prompt saved locally", description: "Saved in this browser only. It does not use app storage." });
  }

  function restorePrompt(entry: SavedPrompt) {
    setHairstyleId(hairstyles.some((item) => item.id === entry.hairstyleId) ? entry.hairstyleId : hairstyles[0].id);
    setColorId(colors.some((item) => item.id === entry.colorId) ? entry.colorId : colors[0].id);
    setStyleTypeId(styleTypes.some((item) => item.id === entry.styleTypeId) ? entry.styleTypeId : styleTypes[0].id);
    setLightingTypeId(lightingTypes.some((item) => item.id === entry.lightingTypeId) ? entry.lightingTypeId : lightingTypes[0].id);
    setModelTypeId(modelTypes.some((item) => item.id === entry.modelTypeId) ? entry.modelTypeId : modelTypes[0].id);
    setAspectRatio(aspectRatios.includes(entry.aspectRatio) ? entry.aspectRatio : "9:16");
  }

  function removeSavedPrompt(id: string) {
    setSavedPrompts((current) => current.filter((item) => item.id !== id));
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
          No upload step. Select hairstyle, color, style direction, lighting, model, and aspect ratio. The lab assumes a user source image exists and outputs one complete identity-preserving prompt formatted for the selected model behavior.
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
            <button
              type="button"
              onClick={savePrompt}
              className="w-full border border-primary/40 py-2 text-[10px] uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-3 h-3" />
              Save Prompt Locally
            </button>
            <p className="text-[9px] text-muted-foreground leading-relaxed">
              Saved prompts stay in this browser only, capped at {maxSavedPrompts}. They do not touch the database, server, or app storage.
            </p>
          </div>

          <div className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Copy className="w-4 h-4 text-primary" />
              <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Copy For Any Model</div>
            </div>
            <p className="text-[9px] text-muted-foreground leading-relaxed">
              Each button rewrites the same selected look for that model's behavior: edit-first, negative-prompt structured, concise parameterized, or literal instruction-following.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {modelTypes.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => copyPromptForModel(model)}
                  className={cn(
                    "border px-2 py-2 text-[9px] uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5",
                    copiedModelId === model.id
                      ? "border-green-500 text-green-400 bg-green-500/10"
                      : "border-primary/30 text-primary hover:bg-primary/10",
                  )}
                >
                  {copiedModelId === model.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                  {model.name}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-primary" />
                <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Saved Prompt History</div>
              </div>
              <span className="text-[8px] border border-border px-1.5 py-0.5 text-muted-foreground uppercase tracking-wider">Browser local</span>
            </div>
            {savedPrompts.length === 0 ? (
              <div className="border border-dashed border-border p-4 text-center text-[10px] text-muted-foreground">
                No saved prompts yet.
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {savedPrompts.map((entry) => (
                  <div key={entry.id} className="border border-border bg-background/40 p-2.5 space-y-2">
                    <button
                      type="button"
                      onClick={() => restorePrompt(entry)}
                      className="block w-full text-left"
                    >
                      <div className="text-[10px] font-bold text-foreground leading-tight">{entry.label}</div>
                      <div className="text-[8px] text-muted-foreground mt-0.5">
                        {new Date(entry.createdAt).toLocaleString()} · {entry.aspectRatio}
                      </div>
                    </button>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={async () => {
                          await navigator.clipboard.writeText(entry.prompt);
                          toast({ title: "Saved prompt copied", description: "Copied from local history." });
                        }}
                        className="flex-1 border border-primary/30 text-primary hover:bg-primary/10 py-1.5 text-[8px] uppercase tracking-wider font-bold transition-colors flex items-center justify-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                      <button
                        type="button"
                        onClick={() => removeSavedPrompt(entry.id)}
                        className="border border-destructive/30 text-destructive hover:bg-destructive/10 px-2 py-1.5 transition-colors"
                        aria-label="Remove saved prompt"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-primary" />
                <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Final Prompt · {selectedModelType.name}</div>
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
