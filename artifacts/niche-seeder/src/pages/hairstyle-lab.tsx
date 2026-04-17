import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, Clock, Copy, Lightbulb, Save, Scissors, Search, Shuffle, Sparkles, Trash2, Wand2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type Gender = "female" | "male";
type Region = "Celebrity" | "Asian" | "American" | "European" | "Classic" | "Natural" | "Protective" | "Custom";

type LibraryItem = {
  id: string;
  name: string;
  category: string;
  region: Region;
  gender: Gender;
  lines: string[];
};

type SavedPrompt = {
  id: string;
  gender: Gender;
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

type QualityScore = {
  score: number;
  label: string;
  tone: "good" | "warn" | "risk";
  notes: string[];
};

const promptHistoryKey = "hairstyle-lab-prompt-history";
const customHairstylesKey = "hairstyle-lab-custom-hairstyles";
const maxSavedPrompts = 12;
const maxCustomHairstyles = 40;

const hairstyles: LibraryItem[] = [
  { id: "female-amber-rose-buzz", name: "Amber Rose Buzz Cut", category: "Short", region: "Celebrity", gender: "female", lines: ["Ultra-low clipper cut, guard 0–1", "Clean scalp visibility with natural hairline", "Even matte finish across the head", "Minimal texture, sharp modern silhouette"] },
  { id: "female-rihanna-pixie", name: "Rihanna-Inspired Pixie", category: "Short", region: "Celebrity", gender: "female", lines: ["Short edgy pixie with soft textured top", "Tapered sides with feminine shape", "Piecey strand separation without helmet effect", "Confident red-carpet silhouette"] },
  { id: "female-beyonce-honey-waves", name: "Beyoncé-Inspired Honey Waves", category: "Waves", region: "Celebrity", gender: "female", lines: ["Long voluminous honey-toned waves", "Soft face-framing layers with glamorous movement", "Polished bounce and realistic strand highlights", "Stage-ready celebrity portrait finish"] },
  { id: "female-zendaya-curly-shag", name: "Zendaya-Inspired Curly Shag", category: "Curly", region: "Celebrity", gender: "female", lines: ["Layered curly shag with natural volume", "Soft curly bangs and face-framing texture", "Defined curls with realistic frizz and movement", "Editorial youthful silhouette"] },
  { id: "female-ariana-high-ponytail", name: "Ariana-Inspired High Ponytail", category: "Updo", region: "Celebrity", gender: "female", lines: ["Sleek high ponytail lifted at the crown", "Long smooth tail with polished shine", "Tight clean roots without scalp distortion", "Pop-star glamorous vertical silhouette"] },
  { id: "female-knotless-box-braids", name: "Knotless Box Braids", category: "Braids", region: "Protective", gender: "female", lines: ["Smooth flat roots with no visible knots", "Box-section partings across the scalp", "Seamless extension blending from natural hair", "Soft natural fall with low-tension realism"] },
  { id: "female-box-braids", name: "Box Braids", category: "Braids", region: "Protective", gender: "female", lines: ["Classic squared-section individual braids", "Clean scalp parting grid with consistent braid size", "Natural weight, strand separation, and realistic tension", "Sealed ends with believable movement"] },
  { id: "female-fulani-braids", name: "Fulani Braids", category: "Braids", region: "Protective", gender: "female", lines: ["Center cornrow with loose braids framing the face", "Side cornrows swept back with cultural patterning", "Optional beads, cuffs, or cowrie shell accents", "Crisp parting with natural braid movement"] },
  { id: "female-goddess-locs", name: "Goddess Locs", category: "Locs", region: "Protective", gender: "female", lines: ["Neat faux locs transitioning into curly or wavy ends", "Defined loc texture at the roots and mid-shaft", "Loose ringlets at the ends with soft movement", "Bohemian volume with realistic strand flyaways"] },
  { id: "female-havana-twists", name: "Havana Twists", category: "Twists", region: "Protective", gender: "female", lines: ["Jumbo chunky twists with natural coarse texture", "Large dramatic volume and soft rounded twist body", "Slight natural coil or bend near the ends", "Matte-to-soft-sheen realistic fiber finish"] },
  { id: "female-afro", name: "Natural Afro", category: "Natural", region: "Natural", gender: "female", lines: ["Full rounded natural afro silhouette", "Dense coily texture with organic volume", "Natural frizz and strand-level curl variation", "Balanced shape without artificial sculpting"] },
  { id: "female-silk-press", name: "Silk Press", category: "Straight", region: "American", gender: "female", lines: ["Bone-straight flat-ironed natural hair", "Glass-like reflective shine without plastic smoothing", "Clean parting and aligned strands", "Soft swing and realistic heat-styled finish"] },
  { id: "female-american-blowout", name: "American Salon Blowout", category: "Blowout", region: "American", gender: "female", lines: ["Full bouncy blowout with rounded ends", "Soft root lift and polished movement", "Face-framing volume around cheekbones", "Commercial beauty campaign finish"] },
  { id: "female-california-beach-waves", name: "California Beach Waves", category: "Waves", region: "American", gender: "female", lines: ["Loose sun-kissed beach waves", "Soft undone texture with natural separation", "Lightweight movement and casual volume", "Relaxed West Coast portrait energy"] },
  { id: "female-asian-hime-cut", name: "Hime Cut", category: "Straight", region: "Asian", gender: "female", lines: ["Long straight hair with blunt cheek-length side locks", "Clean full-length back section", "Sharp geometric lines with natural strand texture", "Traditional Japanese-inspired silhouette"] },
  { id: "female-korean-air-bangs", name: "Korean Air Bangs", category: "Bangs", region: "Asian", gender: "female", lines: ["Soft wispy see-through bangs", "Gentle face-framing layers", "Natural airy volume around the crown", "K-beauty polished but realistic finish"] },
  { id: "female-japanese-bob", name: "Japanese Soft Bob", category: "Bob", region: "Asian", gender: "female", lines: ["Chin-length soft bob with inward curve", "Light fringe and smooth rounded silhouette", "Natural straight texture with subtle shine", "Minimalist clean portrait shape"] },
  { id: "female-european-french-bob", name: "French Bob", category: "Bob", region: "European", gender: "female", lines: ["Short jaw-length bob with soft fringe", "Parisian undone texture", "Subtle bend at the ends", "Elegant effortless European styling"] },
  { id: "female-italian-glam-waves", name: "Italian Glam Waves", category: "Waves", region: "European", gender: "female", lines: ["Large glossy sculpted waves", "Deep side part with old-Hollywood volume", "Smooth polished surface with realistic highlights", "Luxurious Mediterranean glamour"] },
  { id: "female-scandi-blunt-lob", name: "Scandi Blunt Lob", category: "Bob", region: "European", gender: "female", lines: ["Minimal blunt long bob", "Clean center part with natural straight fall", "Cool understated shape and soft ends", "Modern Nordic editorial simplicity"] },
  { id: "male-drake-caesar-fade", name: "Drake-Inspired Caesar Fade", category: "Fade", region: "Celebrity", gender: "male", lines: ["Short Caesar top with clean fade", "Crisp line-up following natural hairline", "Even close texture with realistic scalp shadow", "Polished celebrity grooming finish"] },
  { id: "male-harry-textured-quiff", name: "Harry-Inspired Textured Quiff", category: "Quiff", region: "Celebrity", gender: "male", lines: ["Medium textured quiff with lifted front", "Soft tousled top with controlled volume", "Natural side flow and strand separation", "Modern stage-ready silhouette"] },
  { id: "male-timothee-waves", name: "Timothée-Inspired Tousled Waves", category: "Waves", region: "Celebrity", gender: "male", lines: ["Medium-length tousled wavy hair", "Soft natural volume around crown and sides", "Loose curls falling organically", "Editorial youthful European film-star texture"] },
  { id: "male-zayn-crop", name: "Zayn-Inspired Textured Crop", category: "Crop", region: "Celebrity", gender: "male", lines: ["Short textured crop with sharp edges", "Layered top and tight side control", "Matte finish with individual strand definition", "Fashion-forward masculine profile"] },
  { id: "male-jason-momoa-long-waves", name: "Jason-Inspired Long Waves", category: "Long", region: "Celebrity", gender: "male", lines: ["Long rugged waves past shoulders", "Natural volume with slightly windswept texture", "Layered movement without frizz collapse", "Cinematic masculine presence"] },
  { id: "male-high-fade", name: "High Fade", category: "Fade", region: "American", gender: "male", lines: ["Sharp high fade with close-clipped sides", "Clean transition from skin fade into textured top", "Natural hairline with realistic barber detail", "Crisp masculine silhouette without facial alteration"] },
  { id: "male-low-fade-waves", name: "Low Fade Waves", category: "Waves", region: "American", gender: "male", lines: ["Low taper fade blended into defined 360 waves", "Smooth wave pattern following the head contour", "Natural hairline and realistic scalp shadow", "Clean groomed finish with subtle product sheen"] },
  { id: "male-crew-cut", name: "Crew Cut", category: "Short", region: "American", gender: "male", lines: ["Short crew cut with slightly longer top", "Tapered sides and clean neckline", "Natural strand direction with realistic density", "Neat athletic silhouette with balanced proportions"] },
  { id: "male-brooklyn-blowout-taper", name: "Brooklyn Blowout Taper", category: "Taper", region: "American", gender: "male", lines: ["Rounded blowout top with clean taper", "Natural textured volume above the temples", "Crisp neckline and sideburn detail", "Street-style American barber finish"] },
  { id: "male-afro-taper", name: "Afro Taper", category: "Natural", region: "Natural", gender: "male", lines: ["Rounded natural afro volume with tapered sides", "Dense coily texture with realistic curl variation", "Clean temple and neckline taper", "Balanced silhouette preserving head shape"] },
  { id: "male-two-strand-twists", name: "Two-Strand Twists", category: "Twists", region: "Natural", gender: "male", lines: ["Defined short-to-medium two-strand twists", "Clean sectioning with visible natural roots", "Realistic twist thickness and strand separation", "Natural matte finish with believable movement"] },
  { id: "male-cornrows", name: "Male Cornrows", category: "Braids", region: "Protective", gender: "male", lines: ["Straight-back or patterned cornrows close to scalp", "Clean parting lines with consistent braid tension", "Natural scalp visibility between rows", "Crisp style shape without changing facial identity"] },
  { id: "male-short-locs", name: "Short Locs", category: "Locs", region: "Natural", gender: "male", lines: ["Short mature locs with individual cylindrical texture", "Natural root variation and realistic density", "Subtle irregularity across loc thickness", "Authentic matte-to-soft-sheen hair fiber behavior"] },
  { id: "male-korean-two-block", name: "Korean Two-Block Cut", category: "Asian", region: "Asian", gender: "male", lines: ["Two-block haircut with longer layered top", "Shorter sides and back with soft contrast", "Natural fringe movement across forehead", "K-drama polished silhouette"] },
  { id: "male-japanese-wolf-cut", name: "Japanese Wolf Cut", category: "Asian", region: "Asian", gender: "male", lines: ["Layered wolf cut with shaggy crown volume", "Tapered nape and textured side pieces", "Messy controlled movement with strand definition", "Modern Tokyo street-style shape"] },
  { id: "male-asian-middle-part", name: "Asian Middle Part Flow", category: "Asian", region: "Asian", gender: "male", lines: ["Soft middle-parted medium hair", "Curtain-like front pieces framing the face", "Natural straight-to-wavy texture", "Clean lightweight volume and polished finish"] },
  { id: "male-french-crop", name: "French Crop", category: "Crop", region: "European", gender: "male", lines: ["Short European crop with forward fringe", "Textured top and clean faded sides", "Matte natural finish", "Sharp but understated masculine profile"] },
  { id: "male-british-mod-cut", name: "British Mod Cut", category: "European", region: "European", gender: "male", lines: ["Rounded medium-length mod silhouette", "Full fringe with clean side shape", "Soft retro texture and natural density", "Classic London-inspired profile"] },
  { id: "male-italian-slick-back", name: "Italian Slick Back", category: "European", region: "European", gender: "male", lines: ["Medium slicked-back hair with controlled shine", "Natural comb lines and realistic density", "Clean neckline with refined volume", "Elegant Mediterranean formal styling"] },
  { id: "male-scandi-long-flow", name: "Scandi Long Flow", category: "European", region: "European", gender: "male", lines: ["Shoulder-length natural flow with center part", "Soft layered ends and relaxed movement", "Minimal product, realistic texture", "Nordic understated editorial shape"] },
];

const colors = [
  { id: "jet-black", name: "Jet Black", lines: ["Deep natural black tone", "Subtle blue-black depth", "Realistic strand reflection under light"] },
  { id: "natural-black", name: "Natural Black", lines: ["Soft off-black natural tone", "Believable brown-black undertone", "Low-gloss realistic pigmentation"] },
  { id: "dark-brown", name: "Dark Brown", lines: ["Rich deep brown tone", "Warm neutral undertone", "Natural dimension in shadow and highlights"] },
  { id: "chestnut-brown", name: "Chestnut Brown", lines: ["Medium warm brown tone", "Subtle red-gold depth", "Natural multi-tonal strand variation"] },
  { id: "honey-blonde", name: "Honey Blonde", lines: ["Warm golden blonde color", "Amber and caramel tonal depth", "Natural highlight variation across strands"] },
  { id: "platinum-blonde", name: "Platinum Blonde", lines: ["Ultra-pale cool blonde", "Icy silver undertone", "High brightness with realistic hair texture preserved"] },
  { id: "auburn-red", name: "Auburn Red", lines: ["Rich red-brown auburn tone", "Copper warmth visible in highlights", "Natural depth in shadow areas"] },
  { id: "ombre", name: "Ombre", lines: ["Darker roots gradually fading into lighter ends", "Seamless color transition", "Natural balayage-like blending"] },
  { id: "burgundy", name: "Burgundy", lines: ["Deep wine-red pigmentation", "Subtle violet undertone", "Realistic saturation under portrait lighting"] },
] satisfies Omit<LibraryItem, "category" | "region" | "gender">[];

const styleTypes = [
  { id: "celebrity", name: "Celebrity Look", lines: ["Editorial portrait aesthetic", "High visual clarity", "Confident presence"] },
  { id: "cinematic", name: "Cinematic", lines: ["Film-still realism", "Subtle atmospheric depth", "Polished but natural portrait mood"] },
  { id: "editorial", name: "Editorial", lines: ["Magazine-quality composition", "Refined fashion portrait energy", "Clean visual hierarchy and premium finish"] },
  { id: "social-ready", name: "Social Media Ready", lines: ["Clean vertical portrait impact", "Readable hairstyle detail", "Natural confidence without over-retouching"] },
] satisfies Omit<LibraryItem, "category" | "region" | "gender">[];

const lightingTypes = [
  { id: "natural", name: "Natural Lighting", lines: ["Soft daylight", "Realistic shadows", "Balanced exposure"] },
  { id: "studio", name: "Studio Lighting", lines: ["Controlled softbox illumination", "Clean catchlights", "Balanced highlight and shadow detail"] },
  { id: "golden-hour", name: "Golden Hour", lines: ["Warm low-angle sunlight", "Soft glowing highlights", "Gentle natural contrast"] },
  { id: "cinematic-low-key", name: "Cinematic Low-Key", lines: ["Directional dramatic light", "Soft shadow falloff", "Moody but readable facial detail"] },
] satisfies Omit<LibraryItem, "category" | "region" | "gender">[];

const modelTypes = [
  { id: "nano-banana", name: "Nano Banana", lines: ["Optimize wording for identity-preserving image editing", "Prioritize reference fidelity and realistic hair replacement"] },
  { id: "sdxl", name: "SDXL", lines: ["Optimize wording for photoreal portrait generation", "Prioritize clear subject, hair, lighting, and realism constraints"] },
  { id: "midjourney", name: "Midjourney", lines: ["Optimize wording for cinematic photoreal output", "Prioritize concise visual hierarchy and portrait polish"] },
  { id: "dall-e", name: "DALL·E", lines: ["Optimize wording for literal instruction following", "Prioritize identity preservation and natural hair integration"] },
] satisfies Omit<LibraryItem, "category" | "region" | "gender">[];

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

function isCustomHairstyle(item: unknown): item is LibraryItem {
  if (!item || typeof item !== "object") return false;
  const candidate = item as LibraryItem;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.category === "string" &&
    (candidate.gender === "female" || candidate.gender === "male") &&
    Array.isArray(candidate.lines) &&
    candidate.lines.every((line) => typeof line === "string")
  );
}

function loadCustomHairstyles(): LibraryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(customHairstylesKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isCustomHairstyle)
      .map((item) => ({ ...item, region: "Custom" as Region }))
      .slice(0, maxCustomHairstyles);
  } catch {
    return [];
  }
}

function storeCustomHairstyles(items: LibraryItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(customHairstylesKey, JSON.stringify(items.slice(0, maxCustomHairstyles)));
}

function block(title: string, item: Pick<LibraryItem, "name" | "lines">) {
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

function colorBlock(color: Pick<LibraryItem, "name" | "lines">) {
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

function promptCore(hairstyle: LibraryItem, color: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">) {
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

function buildNanoBananaPrompt(hairstyle: LibraryItem, color: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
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

function buildSdxlPrompt(hairstyle: LibraryItem, color: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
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

function buildMidjourneyPrompt(hairstyle: LibraryItem, color: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
  const hair = `${hairstyle.name}, ${hairstyle.lines.join(", ")}`;
  const hairColor = `${color.name}, ${color.lines.join(", ")}`;
  const style = `${styleType.name}, ${styleType.lines.join(", ")}`;
  const light = `${lightingType.name}, ${lightingType.lines.join(", ")}`;
  return `${identityBlock()}

Photorealistic social-media-ready portrait, preserve the exact person from the source image, apply hairstyle: ${hair}. Hair color: ${hairColor}. Style direction: ${style}. Lighting: ${light}. Real skin texture, visible pores, physically accurate shadows, natural lens depth of field, realistic hairline, strand-level detail, no beautification, no facial reinterpretation, no identity drift --ar ${aspectRatio} --style raw --v 6`;
}

function buildDallePrompt(hairstyle: LibraryItem, color: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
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

function buildPrompt(hairstyle: LibraryItem, color: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, modelType: Pick<LibraryItem, "id" | "name" | "lines">, aspectRatio: string) {
  if (modelType.id === "nano-banana") return buildNanoBananaPrompt(hairstyle, color, styleType, lightingType, aspectRatio);
  if (modelType.id === "sdxl") return buildSdxlPrompt(hairstyle, color, styleType, lightingType, aspectRatio);
  if (modelType.id === "midjourney") return buildMidjourneyPrompt(hairstyle, color, styleType, lightingType, aspectRatio);
  return buildDallePrompt(hairstyle, color, styleType, lightingType, aspectRatio);
}

function getQualityScore(hairstyle: LibraryItem, color: Pick<LibraryItem, "id" | "name">, lightingType: Pick<LibraryItem, "id" | "name">, modelType: Pick<LibraryItem, "id" | "name">): QualityScore {
  let score = 92;
  const notes: string[] = ["Identity preservation block is active."];
  const complexHair = ["Braids", "Locs", "Twists", "Natural"].includes(hairstyle.category);
  const veryLightColor = ["platinum-blonde", "honey-blonde", "ombre"].includes(color.id);
  const lowKey = lightingType.id === "cinematic-low-key";

  if (complexHair && modelType.id === "midjourney") {
    score -= 10;
    notes.push("Complex parting/strand structure can drift in Midjourney; use source reference strongly.");
  }
  if (complexHair && modelType.id === "sdxl") {
    score -= 6;
    notes.push("Use moderate denoise for braids, locs, twists, and dense curls.");
  }
  if (veryLightColor) {
    score -= 5;
    notes.push("Light colors need careful blending so the hairline does not look like a wig.");
  }
  if (lowKey && color.id === "jet-black") {
    score -= 6;
    notes.push("Jet black hair in low-key lighting may lose strand detail.");
  }
  if (hairstyle.region === "Celebrity") {
    score -= 4;
    notes.push("Celebrity-inspired styles should copy the hairstyle only, not the celebrity face.");
  }
  if (modelType.id === "nano-banana" || modelType.id === "dall-e") {
    score += 4;
    notes.push("This model format is strongest for literal identity-preserving edits.");
  }

  score = Math.max(45, Math.min(99, score));
  if (score >= 86) return { score, label: "Strong", tone: "good", notes };
  if (score >= 72) return { score, label: "Needs Care", tone: "warn", notes };
  return { score, label: "Risky", tone: "risk", notes };
}

function matchesSearch(item: LibraryItem, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [
    item.name,
    item.category,
    item.region,
    item.gender,
    ...item.lines,
  ].some((value) => value.toLowerCase().includes(q));
}

function getAutoSuggestions(styles: LibraryItem[], selected: LibraryItem, query: string) {
  const q = query.trim().toLowerCase();
  const scored = styles
    .filter((item) => item.id !== selected.id)
    .map((item) => {
      let score = 0;
      if (item.region === selected.region) score += 4;
      if (item.category === selected.category) score += 3;
      if (item.name.toLowerCase().includes(q) && q) score += 8;
      if (item.category.toLowerCase().includes(q) && q) score += 5;
      if (item.region.toLowerCase().includes(q) && q) score += 5;
      if (item.lines.some((line) => line.toLowerCase().includes(q)) && q) score += 4;
      if (item.region === "Celebrity") score += 1;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));

  return scored
    .filter(({ score }, index) => score > 0 || index < 6)
    .slice(0, 6)
    .map(({ item }) => item);
}

function SelectionGrid({ title, items, selectedId, onSelect }: { title: string; items: LibraryItem[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <section className="border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{title}</h2>
        <span className="text-[8px] border border-border px-1.5 py-0.5 text-muted-foreground uppercase tracking-wider">{items.length} styles</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[680px] overflow-y-auto pr-1">
        {items.map((item) => {
          const active = selectedId === item.id;
          return (
            <button key={item.id} type="button" onClick={() => onSelect(item.id)} className={cn("text-left border p-3 transition-all dw-bracket group", active ? "border-primary bg-primary/10 theme-glow-box" : "border-border bg-background/40 hover:border-primary/60 hover:bg-primary/5")}>
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <span className={cn("text-[11px] font-black leading-tight", active ? "text-primary" : "text-foreground")}>{item.name}</span>
                <span className="text-[8px] border border-border px-1.5 py-0.5 text-muted-foreground shrink-0">{item.region}</span>
              </div>
              <p className="text-[9px] text-muted-foreground leading-relaxed mb-2">{item.lines[0]}</p>
              <span className="text-[8px] text-primary/70 uppercase tracking-wider">{item.category}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function CompactSelector({ title, items, selectedId, onSelect }: { title: string; items: Pick<LibraryItem, "id" | "name" | "lines">[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <section className="border border-border bg-card p-4 space-y-3">
      <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{title}</h2>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <button key={item.id} type="button" onClick={() => onSelect(item.id)} className={cn("px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all", selectedId === item.id ? "border-primary bg-primary/10 text-primary theme-glow-box" : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary")}>
            {item.name}
          </button>
        ))}
      </div>
    </section>
  );
}

export function HairstyleLab() {
  const { toast } = useToast();
  const [gender, setGender] = useState<Gender>("female");
  const [regionFilter, setRegionFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [hairstyleId, setHairstyleId] = useState("female-amber-rose-buzz");
  const [colorId, setColorId] = useState(colors[0].id);
  const [styleTypeId, setStyleTypeId] = useState(styleTypes[0].id);
  const [lightingTypeId, setLightingTypeId] = useState(lightingTypes[0].id);
  const [modelTypeId, setModelTypeId] = useState(modelTypes[0].id);
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [copied, setCopied] = useState(false);
  const [copiedModelId, setCopiedModelId] = useState<string | null>(null);
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>(() => loadSavedPrompts());
  const [customHairstyles, setCustomHairstyles] = useState<LibraryItem[]>(() => loadCustomHairstyles());
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [customDetails, setCustomDetails] = useState("");

  const allHairstyles = [...hairstyles, ...customHairstyles];
  const genderStyles = allHairstyles.filter((item) => item.gender === gender);
  const regionOptions = ["All", ...Array.from(new Set(genderStyles.map((item) => item.region)))];
  const filteredStyles = (regionFilter === "All" ? genderStyles : genderStyles.filter((item) => item.region === regionFilter))
    .filter((item) => matchesSearch(item, searchQuery));
  const selectedHairstyle = genderStyles.find((item) => item.id === hairstyleId) ?? genderStyles[0];
  const selectedColor = colors.find((item) => item.id === colorId) ?? colors[0];
  const selectedStyleType = styleTypes.find((item) => item.id === styleTypeId) ?? styleTypes[0];
  const selectedLightingType = lightingTypes.find((item) => item.id === lightingTypeId) ?? lightingTypes[0];
  const selectedModelType = modelTypes.find((item) => item.id === modelTypeId) ?? modelTypes[0];
  const quality = getQualityScore(selectedHairstyle, selectedColor, selectedLightingType, selectedModelType);
  const suggestions = getAutoSuggestions(genderStyles, selectedHairstyle, searchQuery);

  const prompt = useMemo(() => buildPrompt(selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio), [selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio]);

  useEffect(() => {
    storeSavedPrompts(savedPrompts);
  }, [savedPrompts]);

  useEffect(() => {
    storeCustomHairstyles(customHairstyles);
  }, [customHairstyles]);

  function switchGender(nextGender: Gender) {
    setGender(nextGender);
    setRegionFilter("All");
    setSearchQuery("");
    setHairstyleId(allHairstyles.find((item) => item.gender === nextGender)?.id ?? hairstyles[0].id);
  }

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast({ title: "Prompt copied", description: "Paste the complete prompt into your selected image model." });
    setTimeout(() => setCopied(false), 1800);
  }

  async function copyPromptForModel(model: Pick<LibraryItem, "id" | "name" | "lines">) {
    const modelPrompt = buildPrompt(selectedHairstyle, selectedColor, selectedStyleType, selectedLightingType, model, aspectRatio);
    await navigator.clipboard.writeText(modelPrompt);
    setCopiedModelId(model.id);
    toast({ title: `${model.name} prompt copied`, description: "Copied with model-specific formatting and behavior." });
    setTimeout(() => setCopiedModelId(null), 1800);
  }

  function randomize() {
    const pool = filteredStyles.length > 0 ? filteredStyles : genderStyles;
    setHairstyleId(pool[Math.floor(Math.random() * pool.length)].id);
    setColorId(colors[Math.floor(Math.random() * colors.length)].id);
    setStyleTypeId(styleTypes[Math.floor(Math.random() * styleTypes.length)].id);
    setLightingTypeId(lightingTypes[Math.floor(Math.random() * lightingTypes.length)].id);
    setModelTypeId(modelTypes[Math.floor(Math.random() * modelTypes.length)].id);
    setAspectRatio(aspectRatios[Math.floor(Math.random() * aspectRatios.length)]);
  }

  function savePrompt() {
    const entry: SavedPrompt = { id: `${Date.now()}-${hairstyleId}-${colorId}`, gender, hairstyleId, colorId, styleTypeId, lightingTypeId, modelTypeId, aspectRatio, label: `${selectedHairstyle.name} · ${selectedColor.name} · ${selectedStyleType.name}`, createdAt: new Date().toISOString(), prompt };
    setSavedPrompts((current) => [entry, ...current.filter((item) => item.prompt !== prompt)].slice(0, maxSavedPrompts));
    toast({ title: "Prompt saved locally", description: "Saved in this browser only. It does not use app storage." });
  }

  function addCustomHairstyle() {
    const name = customName.trim();
    const category = customCategory.trim() || "Custom";
    const detailLines = customDetails
      .split(/\n|;/)
      .map((line) => line.trim())
      .filter(Boolean)
      .slice(0, 4);

    if (!name || detailLines.length === 0) {
      toast({ title: "Custom style needs details", description: "Add a name and at least one hairstyle detail." });
      return;
    }

    const item: LibraryItem = {
      id: `custom-${gender}-${Date.now()}`,
      name,
      category,
      region: "Custom",
      gender,
      lines: detailLines.length >= 3
        ? detailLines
        : [
            ...detailLines,
            "Natural realistic hairline integration",
            "Believable strand direction and texture under portrait lighting",
          ].slice(0, 4),
    };

    setCustomHairstyles((current) => [item, ...current].slice(0, maxCustomHairstyles));
    setHairstyleId(item.id);
    setRegionFilter("Custom");
    setSearchQuery("");
    setCustomName("");
    setCustomCategory("");
    setCustomDetails("");
    toast({ title: "Custom hairstyle saved locally", description: "It is stored in this browser only, not app storage." });
  }

  function removeCustomHairstyle(id: string) {
    setCustomHairstyles((current) => current.filter((item) => item.id !== id));
    if (hairstyleId === id) {
      const fallback = hairstyles.find((item) => item.gender === gender) ?? hairstyles[0];
      setHairstyleId(fallback.id);
      setRegionFilter("All");
    }
  }

  function restorePrompt(entry: SavedPrompt) {
    const nextGender = entry.gender ?? (entry.hairstyleId.startsWith("male-") ? "male" : "female");
    setGender(nextGender);
    setRegionFilter("All");
    setHairstyleId(allHairstyles.some((item) => item.id === entry.hairstyleId) ? entry.hairstyleId : allHairstyles.find((item) => item.gender === nextGender)?.id ?? hairstyles[0].id);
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
          Separate Female and Male labs with celebrity-inspired, Asian, American, European, natural, and protective hairstyle libraries. Every prompt keeps the fixed identity block and adapts to the selected model behavior.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_430px] gap-6">
        <div className="space-y-4">
          <section className="border border-border bg-card p-4 space-y-3">
            <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Lab</h2>
            <div className="grid grid-cols-2 gap-2">
              {(["female", "male"] as Gender[]).map((item) => (
                <button key={item} type="button" onClick={() => switchGender(item)} className={cn("py-3 text-xs font-black uppercase tracking-widest border transition-all", gender === item ? "bg-primary text-primary-foreground border-primary theme-glow-box" : "border-border text-muted-foreground hover:text-primary hover:border-primary/60")}>
                  {item === "female" ? "Female Lab" : "Male Lab"}
                </button>
              ))}
            </div>
          </section>

          <section className="border border-border bg-card p-4 space-y-3">
            <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Library Region</h2>
            <div className="flex flex-wrap gap-1.5">
              {regionOptions.map((item) => (
                <button key={item} type="button" onClick={() => setRegionFilter(item)} className={cn("px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all", regionFilter === item ? "border-primary bg-primary/10 text-primary theme-glow-box" : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary")}>
                  {item}
                </button>
              ))}
            </div>
          </section>

          <section className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-primary" />
              <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Search Styles</h2>
            </div>
            <input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search celebrity, Asian, bob, fade, waves, braids..."
              className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary"
            />
            <div className="flex items-start gap-2 border border-primary/20 bg-primary/5 p-3">
              <Lightbulb className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div className="space-y-2 min-w-0">
                <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Auto Suggestions</div>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setHairstyleId(item.id);
                        setRegionFilter(item.region);
                      }}
                      className="border border-primary/30 text-primary hover:bg-primary/10 px-2.5 py-1 text-[9px] uppercase tracking-wider font-bold transition-colors"
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-[9px] text-muted-foreground">
              Showing {filteredStyles.length} of {genderStyles.length} {gender === "female" ? "female" : "male"} styles.
            </p>
          </section>

          <section className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Custom Hairstyle</h2>
                <p className="text-[9px] text-muted-foreground mt-1">Stored in this browser only, capped at {maxCustomHairstyles} custom styles.</p>
              </div>
              <span className="text-[8px] border border-primary/30 px-1.5 py-0.5 text-primary uppercase tracking-wider">Local only</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={customName}
                onChange={(event) => setCustomName(event.target.value)}
                placeholder="Style name, e.g. Soft Mullet Bob"
                className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary"
              />
              <input
                value={customCategory}
                onChange={(event) => setCustomCategory(event.target.value)}
                placeholder="Category, e.g. Bob, Fade, Locs"
                className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary"
              />
            </div>
            <textarea
              value={customDetails}
              onChange={(event) => setCustomDetails(event.target.value)}
              placeholder="Add hairstyle details, one per line: length, shape, parting, texture, finish..."
              rows={4}
              className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary resize-none"
            />
            <button
              type="button"
              onClick={addCustomHairstyle}
              className="w-full border border-primary/40 py-2 text-[10px] uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-3 h-3" />
              Add To {gender === "female" ? "Female" : "Male"} Lab
            </button>
            {customHairstyles.filter((item) => item.gender === gender).length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border/60">
                <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Your Custom Styles</div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {customHairstyles.filter((item) => item.gender === gender).map((item) => (
                    <div key={item.id} className="border border-border bg-background/40 p-2.5 flex items-start gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setHairstyleId(item.id);
                          setRegionFilter("Custom");
                        }}
                        className="flex-1 text-left"
                      >
                        <div className="text-[10px] font-bold text-foreground">{item.name}</div>
                        <div className="text-[8px] text-muted-foreground mt-0.5">{item.category} · {item.lines[0]}</div>
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCustomHairstyle(item.id)}
                        className="border border-destructive/30 text-destructive hover:bg-destructive/10 px-2 py-1.5 transition-colors"
                        aria-label="Remove custom hairstyle"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <SelectionGrid title={`${gender === "female" ? "Female" : "Male"} Hairstyles`} items={filteredStyles} selectedId={selectedHairstyle.id} onSelect={setHairstyleId} />
          <CompactSelector title="Color" items={colors} selectedId={colorId} onSelect={setColorId} />
          <CompactSelector title="Style Type" items={styleTypes} selectedId={styleTypeId} onSelect={setStyleTypeId} />
          <CompactSelector title="Lighting Type" items={lightingTypes} selectedId={lightingTypeId} onSelect={setLightingTypeId} />
          <CompactSelector title="Model Type" items={modelTypes} selectedId={modelTypeId} onSelect={setModelTypeId} />
          <section className="border border-border bg-card p-4 space-y-3">
            <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Aspect Ratio</h2>
            <div className="flex flex-wrap gap-1.5">
              {aspectRatios.map((ratio) => (
                <button key={ratio} type="button" onClick={() => setAspectRatio(ratio)} className={cn("px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all", aspectRatio === ratio ? "border-primary bg-primary/10 text-primary theme-glow-box" : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary")}>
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
              {[["Lab", gender === "female" ? "Female" : "Male"], ["Hair", selectedHairstyle.name], ["Region", selectedHairstyle.region], ["Color", selectedColor.name], ["Style", selectedStyleType.name], ["Model", selectedModelType.name], ["Light", selectedLightingType.name], ["Ratio", aspectRatio]].map(([label, value]) => (
                <div key={label} className="border border-border bg-card/70 p-2">
                  <div className="text-[8px] text-muted-foreground uppercase tracking-wider mb-0.5">{label}</div>
                  <div className="text-foreground font-bold leading-tight">{value}</div>
                </div>
              ))}
            </div>
            <button type="button" onClick={randomize} className="w-full border border-dashed border-primary/40 py-2 text-[10px] uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2">
              <Shuffle className="w-3 h-3" />
              Randomize Current Lab
            </button>
            <button type="button" onClick={savePrompt} className="w-full border border-primary/40 py-2 text-[10px] uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2">
              <Save className="w-3 h-3" />
              Save Prompt Locally
            </button>
            <p className="text-[9px] text-muted-foreground leading-relaxed">Saved prompts stay in this browser only, capped at {maxSavedPrompts}. They do not touch the database, server, or app storage.</p>
          </div>

          <div className={cn("border p-4 space-y-3", quality.tone === "good" ? "border-green-500/40 bg-green-500/5" : quality.tone === "warn" ? "border-amber-400/40 bg-amber-400/5" : "border-destructive/40 bg-destructive/5")}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertTriangle className={cn("w-4 h-4", quality.tone === "good" ? "text-green-400" : quality.tone === "warn" ? "text-amber-400" : "text-destructive")} />
                <div className={cn("text-[10px] uppercase tracking-widest font-bold", quality.tone === "good" ? "text-green-400" : quality.tone === "warn" ? "text-amber-400" : "text-destructive")}>Prompt Quality · {quality.label}</div>
              </div>
              <span className={cn("text-xs font-black", quality.tone === "good" ? "text-green-400" : quality.tone === "warn" ? "text-amber-400" : "text-destructive")}>{quality.score}/100</span>
            </div>
            <div className="h-1 bg-border rounded-full overflow-hidden">
              <div className={cn("h-full", quality.tone === "good" ? "bg-green-400" : quality.tone === "warn" ? "bg-amber-400" : "bg-destructive")} style={{ width: `${quality.score}%` }} />
            </div>
            <ul className="space-y-1">
              {quality.notes.map((note) => (
                <li key={note} className="text-[9px] text-muted-foreground leading-relaxed">- {note}</li>
              ))}
            </ul>
          </div>

          <div className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Copy className="w-4 h-4 text-primary" />
              <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Copy For Any Model</div>
            </div>
            <p className="text-[9px] text-muted-foreground leading-relaxed">Each button rewrites the selected look for that model's behavior: edit-first, negative-prompt structured, concise parameterized, or literal instruction-following.</p>
            <div className="grid grid-cols-2 gap-2">
              {modelTypes.map((model) => (
                <button key={model.id} type="button" onClick={() => copyPromptForModel(model)} className={cn("border px-2 py-2 text-[9px] uppercase tracking-wider font-bold transition-all flex items-center justify-center gap-1.5", copiedModelId === model.id ? "border-green-500 text-green-400 bg-green-500/10" : "border-primary/30 text-primary hover:bg-primary/10")}>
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
              <div className="border border-dashed border-border p-4 text-center text-[10px] text-muted-foreground">No saved prompts yet.</div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {savedPrompts.map((entry) => (
                  <div key={entry.id} className="border border-border bg-background/40 p-2.5 space-y-2">
                    <button type="button" onClick={() => restorePrompt(entry)} className="block w-full text-left">
                      <div className="text-[10px] font-bold text-foreground leading-tight">{entry.label}</div>
                      <div className="text-[8px] text-muted-foreground mt-0.5">{new Date(entry.createdAt).toLocaleString()} · {entry.gender === "male" ? "Male" : "Female"} · {entry.aspectRatio}</div>
                    </button>
                    <div className="flex gap-2">
                      <button type="button" onClick={async () => { await navigator.clipboard.writeText(entry.prompt); toast({ title: "Saved prompt copied", description: "Copied from local history." }); }} className="flex-1 border border-primary/30 text-primary hover:bg-primary/10 py-1.5 text-[8px] uppercase tracking-wider font-bold transition-colors flex items-center justify-center gap-1">
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                      <button type="button" onClick={() => removeSavedPrompt(entry.id)} className="border border-destructive/30 text-destructive hover:bg-destructive/10 px-2 py-1.5 transition-colors" aria-label="Remove saved prompt">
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
              <button type="button" onClick={copyPrompt} className={cn("flex items-center gap-1.5 px-3 py-1.5 border text-[9px] uppercase tracking-wider font-bold transition-all", copied ? "border-green-500 text-green-400 bg-green-500/10" : "border-primary text-primary hover:bg-primary/10")}>
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
            <textarea readOnly value={prompt} rows={28} className="w-full bg-background/60 border border-border px-3 py-2.5 text-[10px] text-foreground/85 resize-none focus:outline-none leading-relaxed font-mono" />
          </div>
        </aside>
      </div>
    </div>
  );
}
