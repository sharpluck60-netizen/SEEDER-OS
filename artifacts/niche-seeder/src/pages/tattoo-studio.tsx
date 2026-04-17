import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, Clock, Copy, Lightbulb, Save, Search, Shuffle, Sparkles, Trash2, Wand2 } from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type BodyZone = "Body" | "Face" | "Hand" | "Neck" | "Custom";
type StyleRegion = "Traditional" | "Japanese" | "Fine Line" | "Blackwork" | "Realism" | "Neo-Trad" | "Geometric" | "Cultural" | "Custom";

type LibraryItem = {
  id: string;
  name: string;
  category: string;
  region: StyleRegion;
  zone: BodyZone;
  lines: string[];
};

type SavedPrompt = {
  id: string;
  zone: BodyZone;
  tattooId: string;
  placementId: string;
  skinToneId: string;
  sizeId: string;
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

const promptHistoryKey = "tattoo-studio-prompt-history";
const customTattoosKey = "tattoo-studio-custom-tattoos";
const maxSavedPrompts = 12;
const maxCustomTattoos = 40;

const tattoos: LibraryItem[] = [
  // Traditional / American
  { id: "trad-eagle-chest", name: "American Eagle", category: "Traditional", region: "Traditional", zone: "Body", lines: ["Classic bold American traditional eagle spread across chest", "Thick black outlines with solid red, blue, yellow fills", "Banner scroll with text possible below", "Timeless sailor-era American flash design"] },
  { id: "trad-swallow-shoulder", name: "Traditional Swallow", category: "Traditional", region: "Traditional", zone: "Body", lines: ["Old-school nautical swallow pair on upper chest or shoulder", "Bold black outline with flat vivid color fills", "Wings spread symmetrically with clean dot shading", "Classic American flash silhouette"] },
  { id: "trad-rose-forearm", name: "Traditional Rose", category: "Traditional", region: "Traditional", zone: "Body", lines: ["Thick-outlined red rose with bold green stem and leaves", "Classic American traditional petal rendering", "Flat vivid color with minimal gradient", "Iconic forearm or upper arm placement"] },
  { id: "trad-anchor", name: "Anchor Flash", category: "Traditional", region: "Traditional", zone: "Body", lines: ["Sailor-style rope anchor with bold black outline", "Classic red, blue, yellow fill palette", "Rope wrapped around shaft with clean finishing details", "Compact traditional panel suitable for most placements"] },
  { id: "trad-panther", name: "Old School Panther", category: "Traditional", region: "Traditional", zone: "Body", lines: ["Snarling black panther head or full-body pose", "Thick bold outlines with flat black fill and minimal highlights", "Red tongue, white teeth, yellow-green eyes", "Classic American traditional animal flash"] },

  // Japanese / Irezumi
  { id: "jp-koi-sleeve", name: "Koi Dragon Sleeve", category: "Japanese", region: "Japanese", zone: "Body", lines: ["Large-scale koi fish transitioning into dragon motif", "Bold Irezumi-style black outlines with vivid color gradients", "Background of waves, clouds, or cherry blossoms", "Full arm sleeve composition with dynamic flow"] },
  { id: "jp-hannya-back", name: "Hannya Mask Back", category: "Japanese", region: "Japanese", zone: "Body", lines: ["Traditional Japanese Hannya demon mask, large back panel", "Bold black outline with deep reds, golds, and shadow fills", "Peony flowers or maple leaves as supporting elements", "Dramatic full-back composition with cultural precision"] },
  { id: "jp-cherry-blossom", name: "Sakura Branch", category: "Japanese", region: "Japanese", zone: "Body", lines: ["Delicate cherry blossom branch with falling petals", "Irezumi-style fine detail with soft pink and white fills", "Wind-blown petal scatter pattern", "Flowing arm or shoulder placement"] },
  { id: "jp-tiger-chest", name: "Japanese Tiger", category: "Japanese", region: "Japanese", zone: "Body", lines: ["Roaring Japanese-style tiger with striped body and dynamic pose", "Irezumi black outlines with orange-yellow fill and blue shadow", "Wind bars or chrysanthemum background elements", "Chest or upper arm panel composition"] },
  { id: "jp-phoenix-back", name: "Phoenix Rising", category: "Japanese", region: "Japanese", zone: "Body", lines: ["Massive Irezumi phoenix rising from flames on full back", "Vivid reds, golds, and indigos with precise feather detailing", "Peony and cloud background fill the composition", "Museum-quality traditional Japanese tattoo placement"] },

  // Fine Line
  { id: "fl-botanical-arm", name: "Botanical Fine Line", category: "Fine Line", region: "Fine Line", zone: "Body", lines: ["Delicate botanical illustration with ultra-thin line work", "Flowers, leaves, ferns rendered in single-needle precision", "No color fill, pure black ink with subtle shading", "Elegant inner arm or forearm wrap"] },
  { id: "fl-constellation", name: "Constellation Map", category: "Fine Line", region: "Fine Line", zone: "Body", lines: ["Minimalist star constellation with fine connecting lines", "Dot clusters representing stars with subtle grey shading", "Clean geometric star map composition", "Small to medium placement on ribs, wrist, or collarbone"] },
  { id: "fl-portrait-arm", name: "Micro Portrait", category: "Fine Line", region: "Fine Line", zone: "Body", lines: ["Hyper-detailed fine line portrait in single-needle black", "Realistic facial structure with crosshatch shading technique", "Ultra-high resolution skin texture simulation", "Inner bicep or forearm placement for best readability"] },
  { id: "fl-moth-sternum", name: "Fine Line Moth", category: "Fine Line", region: "Fine Line", zone: "Body", lines: ["Symmetrical moth with detailed wing pattern in fine line", "Dot work body and antennae with negative space wings", "Sternum or chest centering with precise symmetry", "Elegant gothic-botanical aesthetic"] },
  { id: "fl-face-minimal", name: "Minimalist Face Mark", category: "Fine Line", region: "Fine Line", zone: "Face", lines: ["Ultra-thin single-stroke geometric or floral facial mark", "Placed below eye, on temple, or along jawline", "Clean single-needle precision with no fill", "Modern editorial facial tattoo aesthetic"] },

  // Blackwork
  { id: "bw-geometric-sleeve", name: "Sacred Geometry Sleeve", category: "Blackwork", region: "Blackwork", zone: "Body", lines: ["Intricate sacred geometry pattern — Metatron's cube, Flower of Life", "Bold solid black fills alternating with negative space", "Seamless repeating geometric tiling across full arm", "Striking high-contrast blackwork sleeve"] },
  { id: "bw-tribal-shoulder", name: "Neo-Tribal Shoulder", category: "Tribal", region: "Blackwork", zone: "Body", lines: ["Modern neo-tribal pattern wrapping the shoulder cap and upper arm", "Solid black fills with sharp spiked and curved forms", "No grey wash — pure black and skin negative space", "Bold sculptural armour-like silhouette"] },
  { id: "bw-mandala-back", name: "Mandala Back Piece", category: "Blackwork", region: "Blackwork", zone: "Body", lines: ["Symmetrical blackwork mandala centered on upper or mid-back", "Dense dotwork and linework with radiating geometric petals", "High-contrast black fill with fine white highlight lines", "Meditative sacred geometry panel"] },
  { id: "bw-snake-neck", name: "Blackwork Serpent", category: "Blackwork", region: "Blackwork", zone: "Neck", lines: ["Bold blackwork snake coiling up the neck", "Solid scales rendered with alternating fill and negative space", "Forked tongue detail at upper neck near jawline", "Dramatic high-contrast placement"] },
  { id: "bw-hand-skeleton", name: "Hand Anatomy", category: "Blackwork", region: "Blackwork", zone: "Hand", lines: ["Anatomical skeleton hand overlay on back of hand", "Fine detail bone and joint rendering in solid black", "Fingers follow natural knuckle positioning", "Medical illustration blackwork precision"] },

  // Realism
  { id: "real-lion-chest", name: "Realism Lion", category: "Realism", region: "Realism", zone: "Body", lines: ["Hyper-realistic lion portrait with photographic fur detail", "Deep black to grey gradient shading with white highlights", "Piercing eye detail with realistic iris rendering", "Chest or upper arm panel composition"] },
  { id: "real-rose-arm", name: "Realism Rose", category: "Realism", region: "Realism", zone: "Body", lines: ["Photorealistic rose with detailed petal texture and water drops", "Subtle grey-wash shading blending into skin", "Realistic thorn and stem with natural light source", "Forearm or upper arm naturalistic composition"] },
  { id: "real-portrait-sleeve", name: "Portrait Sleeve", category: "Realism", region: "Realism", zone: "Body", lines: ["Black and grey photorealistic portrait of a face on sleeve", "Ultra-detailed skin texture, pore simulation, and hair strands", "Soft vignette blending into surrounding skin", "Top-tier realism tattoo artist composition"] },
  { id: "real-clock-chest", name: "Memento Mori Clock", category: "Realism", region: "Realism", zone: "Body", lines: ["Photorealistic melting or antique pocket watch", "Reflective glass surface with roman numerals visible", "Roses, skull, or banner optionally integrated", "Deep black-grey realism on chest panel"] },
  { id: "real-eye-neck", name: "All-Seeing Eye", category: "Realism", region: "Realism", zone: "Neck", lines: ["Hyper-realistic eye rendered in black and grey on neck", "Detailed iris, pupil, eyelash, and skin fold rendering", "Subtle smoke or geometric surround", "Editorial high-impact neck placement"] },

  // Neo-Traditional
  { id: "neo-wolf-shoulder", name: "Neo-Trad Wolf", category: "Neo-Traditional", region: "Neo-Trad", zone: "Body", lines: ["Bold wolf portrait with exaggerated linework and color depth", "Deep jewel-tone fills — navy, forest green, burnt orange", "Art Nouveau-inspired floral surround", "Dramatic shoulder or upper arm panel"] },
  { id: "neo-mermaid-thigh", name: "Neo-Trad Mermaid", category: "Neo-Traditional", region: "Neo-Trad", zone: "Body", lines: ["Stylized neo-traditional mermaid with elaborate scale and tail detail", "Rich jewel tones with precise color blocking and thick outlines", "Pearl, wave, and ocean motif background", "Thigh or upper arm large-panel placement"] },
  { id: "neo-cat-arm", name: "Neo-Trad Cat", category: "Neo-Traditional", region: "Neo-Trad", zone: "Body", lines: ["Neo-traditional cat face with bold linework and saturated color", "Exaggerated large eyes with geometric iris shading", "Floral halo or moon background optional", "Medium forearm or calf placement"] },

  // Geometric / Dotwork
  { id: "geo-dotwork-spine", name: "Spine Dotwork", category: "Dotwork", region: "Geometric", zone: "Body", lines: ["Symmetrical dotwork geometric pattern running along the spine", "Fine stippling gradients blending into clean skin", "Diamond, tetrahedron, or metatron grid composition", "Vertical back placement with precision centering"] },
  { id: "geo-sun-chest", name: "Sacred Sun", category: "Geometric", region: "Geometric", zone: "Body", lines: ["Geometric solar mandala centered on chest or sternum", "Precise linework with alternating fill sectors", "Sacred geometry rays and concentric ring composition", "High-symmetry blackwork or single-color fine line"] },

  // Cultural
  { id: "cult-maori-arm", name: "Māori Tā Moko", category: "Tribal", region: "Cultural", zone: "Body", lines: ["Authentic Māori tā moko style koru and spiral patterns", "Bold solid black fills with precise curve and flow", "Culturally informed arm or shoulder panel layout", "High-contrast traditional Pacific design"] },
  { id: "cult-polynesian-chest", name: "Polynesian Chest Panel", category: "Tribal", region: "Cultural", zone: "Body", lines: ["Traditional Polynesian tattoo panel with ocean and nature motifs", "Dense geometric repeating patterns in solid black", "Spearhead, shark tooth, and wave pattern elements", "Broad chest coverage composition"] },
  { id: "cult-aztec-back", name: "Aztec Sun Stone", category: "Tribal", region: "Cultural", zone: "Body", lines: ["Detailed Aztec sun stone calendar rendered in blackwork", "Intricate geometric segments with cultural symbol accuracy", "Full back or large upper-arm panel", "Deeply saturated black ink with negative space detail"] },
  { id: "cult-face-tribal", name: "Facial Tribal Mark", category: "Tribal", region: "Cultural", zone: "Face", lines: ["Traditional-inspired tribal face mark — chin, cheek, or forehead", "Bold black linework following facial contour", "Culturally referencing Māori, Berber, or indigenous traditions", "Powerful editorial facial tattoo statement"] },

  // Face-specific
  { id: "face-teardrop", name: "Teardrop", category: "Face", region: "Fine Line", zone: "Face", lines: ["Classic teardrop tattooed below the outer eye corner", "Fine line outline or solid black fill variation", "Subtle and precise facial mark placement", "Iconic street and hip-hop culture aesthetic"] },
  { id: "face-star-temple", name: "Temple Star", category: "Face", region: "Blackwork", zone: "Face", lines: ["Small to medium solid star on temple or side of forehead", "Bold blackwork fill with clean edges", "Option for fine-line star outline variation", "High-visibility editorial facial mark"] },
  { id: "face-script-jaw", name: "Script Jawline", category: "Face", region: "Fine Line", zone: "Face", lines: ["Elegant script lettering tracing along the jawline", "Italic or custom calligraphy style with fine ink line", "Single word, name, or phrase in consistent letterform", "Sophisticated facial lettering placement"] },
  { id: "face-underye-art", name: "Under-Eye Art", category: "Face", region: "Fine Line", zone: "Face", lines: ["Delicate fine line design placed directly under the eye", "Could be geometric, floral, or abstract tear-art motif", "Ultra-precise single-needle placement on sensitive skin", "High-fashion editorial statement tattoo"] },

  // Neck
  { id: "neck-barbed-wire", name: "Barbed Wire Collar", category: "Neck", region: "Blackwork", zone: "Neck", lines: ["Bold barbed wire design wrapping fully around the neck collar", "Thick-outlined wire with sharp barb points in solid black", "Tight fit following natural neck curvature", "Iconic rebellious neck tattoo statement"] },
  { id: "neck-script-side", name: "Side Neck Script", category: "Neck", region: "Fine Line", zone: "Neck", lines: ["Flowing script lettering down the side of the neck", "Elegant calligraphy with consistent fine ink stroke", "Text curves naturally along the sternocleidomastoid line", "Powerful legible side-neck statement"] },

  // Hand
  { id: "hand-knuckle-text", name: "Knuckle Text", category: "Hand", region: "Traditional", zone: "Hand", lines: ["Classic 4+4 knuckle tattoo lettering across both hands", "Bold block letters or traditional font", "High legibility across knuckle width", "Iconic cultural and street statement marking"] },
  { id: "hand-spider-web", name: "Spider Web", category: "Hand", region: "Blackwork", zone: "Hand", lines: ["Classic spider web on the back of hand or elbow crease", "Concentric rings radiating from center with spoke lines", "Bold black outline with optional grey-fill shading", "Iconic traditional flash hand tattoo"] },
  { id: "hand-floral-top", name: "Floral Hand Top", category: "Hand", region: "Fine Line", zone: "Hand", lines: ["Delicate floral design spread across the top of the hand", "Fine line roses, peonies, or leaves fanning across knuckles", "Negative space skin visible between petals", "Elegant editorial hand art"] },
];

const placements = [
  { id: "forearm", name: "Forearm", lines: ["Inner or outer forearm, moderate canvas width", "Vertical or horizontal orientation works well", "High skin visibility for detail appreciation"] },
  { id: "upper-arm", name: "Upper Arm", lines: ["Full circumference sleeve or panel placement", "Bicep front panel or tricep exterior zone", "High surface area for large complex designs"] },
  { id: "chest", name: "Chest Panel", lines: ["Center chest, pec panel, or sternum centering", "Broad horizontal canvas for large compositions", "Partially visible under open collar necklines"] },
  { id: "back", name: "Back Piece", lines: ["Full back, upper back, or mid-back panel", "Largest available canvas on the human body", "Vertical or horizontal fill compositions"] },
  { id: "neck", name: "Neck", lines: ["Side neck, front throat, or nape placement", "High-visibility statement zone", "Curves with the neck column — designs must adapt to shape"] },
  { id: "face", name: "Face", lines: ["Cheek, temple, jaw, forehead, or under-eye", "Permanent high-visibility editorial mark", "Requires extreme precision and fine line control"] },
  { id: "hand", name: "Hand", lines: ["Back of hand, fingers, knuckles, or palm side", "High-wear zone — ink can fade faster", "Statement placement with extreme visibility"] },
  { id: "thigh", name: "Thigh", lines: ["Outer thigh, inner thigh, or wrap-around placement", "Large flat canvas ideal for complex compositions", "Partially covered — reveals intentionally"] },
  { id: "ribs", name: "Rib Cage", lines: ["Side rib or under-bust placement along the torso", "Long vertical panels follow rib lines naturally", "High detail potential with good skin flatness"] },
  { id: "shoulder", name: "Shoulder Cap", lines: ["Shoulder ball, shoulder cap, and upper sleeve zone", "Natural transition point for sleeves and chest pieces", "Armour-style designs work extremely well here"] },
  { id: "spine", name: "Spine", lines: ["Centered vertical spine placement on back", "Long symmetrical or asymmetrical vertical composition", "High visibility in backless or open-back clothing"] },
  { id: "calf", name: "Calf", lines: ["Back of leg, shin, or wrap-around calf placement", "Substantial canvas for medium to large designs", "Good skin quality with reliable ink retention"] },
] satisfies Omit<LibraryItem, "category" | "region" | "zone">[];

const skinTones = [
  { id: "porcelain", name: "Porcelain", lines: ["Very fair, cool ivory skin tone", "Maximum ink contrast — all colors read clearly", "Light skin subsurface scattering"] },
  { id: "fair", name: "Fair", lines: ["Light skin with warm or neutral undertone", "Strong color saturation with natural depth", "Fine line details read with high clarity"] },
  { id: "medium", name: "Medium", lines: ["Warm medium beige or olive undertone", "Rich color depth with accurate skin lighting", "Realistic skin texture and subsurface scatter"] },
  { id: "tan", name: "Tan", lines: ["Golden-brown sun-kissed skin tone", "Bold and blackwork tattoos read exceptionally well", "Vibrant color fills hold with realistic pigmentation"] },
  { id: "brown", name: "Brown", lines: ["Medium-deep warm brown skin tone", "High-contrast blackwork and bold fills excel", "Fine line must be heavier gauge for visibility"] },
  { id: "deep", name: "Deep", lines: ["Deep dark brown or ebony skin tone", "Blackwork and neo-traditional colors contrast beautifully", "Ink behavior adapted for deep melanin skin"] },
] satisfies Omit<LibraryItem, "category" | "region" | "zone">[];

const sizeOptions = [
  { id: "micro", name: "Micro", lines: ["Under 2 inches — extreme precision required", "Minimalist detail only — avoid complex fills", "Best for fine line and single-needle work"] },
  { id: "small", name: "Small", lines: ["2–4 inches — compact but detailed", "Simple traditional flash or geometric symbols", "Single session placement typically"] },
  { id: "medium", name: "Medium", lines: ["4–8 inches — room for real composition", "Most versatile size for all tattoo categories", "Multiple elements and background fills possible"] },
  { id: "large", name: "Large", lines: ["8–16 inches — full panel or large scene", "Complex compositions with background fills", "Multiple sessions — visible impact placement"] },
  { id: "sleeve", name: "Full Sleeve", lines: ["Full arm from shoulder to wrist", "Complete unified thematic narrative design", "Top-tier composition skill required"] },
  { id: "full-back", name: "Full Back", lines: ["Largest available canvas — full back panel", "Epic scene compositions and massive Japanese irezumi", "The pinnacle of tattoo body art scale"] },
] satisfies Omit<LibraryItem, "category" | "region" | "zone">[];

const styleTypes = [
  { id: "editorial", name: "Editorial", lines: ["Magazine-quality portrait aesthetic", "High visual polish and controlled composition", "Fashion-forward tattoo reveal context"] },
  { id: "cinematic", name: "Cinematic", lines: ["Film-still realism and atmospheric depth", "Moodier lighting with tattoo as hero element", "Cinematic portrait energy — tattoo tells the story"] },
  { id: "studio", name: "Studio Portrait", lines: ["Clean controlled studio environment", "Tattoo clarity maximized with neutral background", "Professional tattoo documentation quality"] },
  { id: "social-ready", name: "Social Media Ready", lines: ["Clean vertical portrait impact", "Tattoo legible in thumbnail and full-size", "Natural confidence without over-retouching"] },
] satisfies Omit<LibraryItem, "category" | "region" | "zone">[];

const lightingTypes = [
  { id: "natural", name: "Natural Light", lines: ["Soft diffused daylight from window or outdoor", "Realistic skin texture response", "True ink color representation in natural conditions"] },
  { id: "studio", name: "Studio Lighting", lines: ["Controlled softbox illumination", "Clean catchlights and balanced shadow", "Maximum tattoo detail visibility"] },
  { id: "golden-hour", name: "Golden Hour", lines: ["Warm low-angle sunlight", "Glowing skin highlights with ink depth", "Romantic cinematic portrait atmosphere"] },
  { id: "dramatic", name: "Dramatic Low-Key", lines: ["Directional single-light setup", "Strong shadow falloff across skin and tattoo", "Moody editorial revelation lighting"] },
] satisfies Omit<LibraryItem, "category" | "region" | "zone">[];

const modelTypes = [
  { id: "nano-banana", name: "Nano Banana", lines: ["Optimize for identity-preserving image editing", "Prioritize natural tattoo integration into existing skin"] },
  { id: "sdxl", name: "SDXL", lines: ["Optimize for photoreal portrait generation", "Prioritize subject clarity, tattoo realism, and skin texture"] },
  { id: "midjourney", name: "Midjourney", lines: ["Optimize for cinematic photoreal output", "Concise visual hierarchy with tattoo as hero element"] },
  { id: "dall-e", name: "DALL·E", lines: ["Optimize for literal instruction following", "Preserve identity and integrate tattoo as instructed"] },
] satisfies Omit<LibraryItem, "category" | "region" | "zone">[];

const aspectRatios = ["9:16", "4:5", "1:1", "16:9", "3:4"];

const zoneFilters: BodyZone[] = ["Body", "Face", "Hand", "Neck"];

function loadSavedPrompts(): SavedPrompt[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(promptHistoryKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.slice(0, maxSavedPrompts) : [];
  } catch { return []; }
}

function storeSavedPrompts(prompts: SavedPrompt[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(promptHistoryKey, JSON.stringify(prompts.slice(0, maxSavedPrompts)));
}

function loadCustomTattoos(): LibraryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(customTattoosKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item: unknown) => {
        if (!item || typeof item !== "object") return false;
        const c = item as LibraryItem;
        return typeof c.id === "string" && typeof c.name === "string" && Array.isArray(c.lines);
      })
      .map((item: LibraryItem) => ({ ...item, region: "Custom" as StyleRegion }))
      .slice(0, maxCustomTattoos);
  } catch { return []; }
}

function storeCustomTattoos(items: LibraryItem[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(customTattoosKey, JSON.stringify(items.slice(0, maxCustomTattoos)));
}

function block(title: string, item: Pick<LibraryItem, "name" | "lines">) {
  return `[${title}]\n${item.name}:\n${item.lines.map((l) => `- ${l}`).join("\n")}`;
}

function identityBlock() {
  return `Use the subject's source image as the primary identity and body reference.

Preserve with maximum fidelity:
- Exact facial structure, proportions, expression, and gaze
- Exact skin tone, undertone, and texture
- Exact body shape, pose, and anatomy
- No beautification, no facial reconstruction, no demographic alteration
- No identity drift — the person must remain recognizably the same individual`;
}

function skinBlock(skinTone: Pick<LibraryItem, "name" | "lines">) {
  return `[SKIN TONE]\nMatch the subject's natural skin precisely:\n${skinTone.name}:\n${skinTone.lines.map((l) => `- ${l}`).join("\n")}`;
}

function realismBlock() {
  return `[VISUAL REALISM CONSTRAINTS]
- Physically accurate lighting across skin and tattoo surfaces
- Realistic ink depth with natural skin subsurface scattering
- Tattoo ink behaves as real healed tattoo — not fresh, not digital overlay
- Correct skin pore and texture visibility around the tattoo
- Natural tattoo edge blending into skin — no sharp digital border
- Ink saturation appropriate to skin tone and lighting angle
- No plastic smoothing, no artificial beautification, no artificial skin`;
}

function tattooIntegrationBlock(placement: Pick<LibraryItem, "name" | "lines">, size: Pick<LibraryItem, "name" | "lines">) {
  return `[TATTOO PLACEMENT & SCALE]
Placement: ${placement.name}
${placement.lines.map((l) => `- ${l}`).join("\n")}

Size: ${size.name}
${size.lines.map((l) => `- ${l}`).join("\n")}

Integration Rules:
- Tattoo must follow the natural skin contour, muscle, and body curvature
- Ink should appear as an existing tattoo — settled into skin, not applied on top
- Edges must blend naturally — no harsh borders or glow effects
- Proportions of the tattoo must match the selected size relative to the body part
- Do not resize or reposition the person's body to fit the tattoo`;
}

function compositionGoal() {
  return `[COMPOSITION GOAL]
Create a high-quality, photorealistic portrait or body image that preserves full identity while convincingly showing the selected tattoo on the subject's body. The tattoo must look real, healed, and naturally integrated — indistinguishable from a genuine tattoo on a real person.`;
}

function promptCore(tattoo: LibraryItem, placement: Pick<LibraryItem, "name" | "lines">, skinTone: Pick<LibraryItem, "name" | "lines">, size: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">) {
  return `${identityBlock()}

${block("TATTOO DESIGN", tattoo)}

${tattooIntegrationBlock(placement, size)}

${skinBlock(skinTone)}

${block("STYLE", styleType)}

${block("LIGHTING", lightingType)}

Maintain physically accurate illumination, shadows, and ink-skin interaction.

${realismBlock()}

${compositionGoal()}`;
}

function buildNanoBananaPrompt(tattoo: LibraryItem, placement: Pick<LibraryItem, "name" | "lines">, skinTone: Pick<LibraryItem, "name" | "lines">, size: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
  return `[NANO BANANA IMAGE EDIT PROMPT]
Edit the provided source image. Use the source image as the identity, pose, and body authority. Add only the tattoo — do not alter anything else.

${promptCore(tattoo, placement, skinTone, size, styleType, lightingType)}

[EDIT PRIORITY]
- Highest priority: preserve identity, face, expression, gaze, skin tone, body anatomy, and outfit cues
- Add the tattoo to the specified body placement only
- Blend tattoo ink naturally into skin, following the lighting and curvature of the source image
- Healed tattoo appearance — not fresh, not glowing, not digitally overlaid
- Minimal edit footprint outside the tattoo placement zone

Aspect Ratio: ${aspectRatio}`;
}

function buildSdxlPrompt(tattoo: LibraryItem, placement: Pick<LibraryItem, "name" | "lines">, skinTone: Pick<LibraryItem, "name" | "lines">, size: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
  return `POSITIVE PROMPT:
Photorealistic portrait using the subject's source image as the primary identity and body reference. ${identityBlock()}

${block("TATTOO DESIGN", tattoo)}

${tattooIntegrationBlock(placement, size)}

${skinBlock(skinTone)}

${block("STYLE", styleType)}

${block("LIGHTING", lightingType)}

${realismBlock()}

${compositionGoal()}

NEGATIVE PROMPT:
identity drift, different person, altered face, changed facial structure, changed skin tone, changed body shape, beautified face, plastic skin, digital tattoo overlay, glowing tattoo edges, fresh tattoo look, tattoo sticker appearance, wig-like elements, distorted anatomy, bad proportions, extra limbs, watermark, text, logo, collage, cartoon, illustration, low resolution, blurry, overexposed, harsh artifacts

SDXL SETTINGS GUIDE:
- Use source image as image-to-image or inpainting reference
- Inpaint only the tattoo placement zone — mask the body area precisely
- Keep denoise low-to-moderate to preserve identity stability
- Use ControlNet pose or depth if available for body preservation

Aspect Ratio: ${aspectRatio}`;
}

function buildMidjourneyPrompt(tattoo: LibraryItem, placement: Pick<LibraryItem, "name" | "lines">, skinTone: Pick<LibraryItem, "name" | "lines">, size: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
  const td = `${tattoo.name}, ${tattoo.lines.join(", ")}`;
  const pl = `${placement.name}, ${placement.lines.join(", ")}`;
  const sk = `${skinTone.name} skin, ${skinTone.lines.join(", ")}`;
  const sz = `${size.name} scale, ${size.lines.join(", ")}`;
  const st = `${styleType.name}, ${styleType.lines.join(", ")}`;
  const lt = `${lightingType.name}, ${lightingType.lines.join(", ")}`;

  return `${identityBlock()}

Photorealistic body portrait, preserve the exact person from the source image, show tattoo: ${td}. Placement: ${pl}. Skin: ${sk}. Size: ${sz}. Style: ${st}. Lighting: ${lt}. Healed tattoo appearance, ink settled into skin, natural contour follow, realistic skin subsurface scatter, physically accurate lighting on skin and ink, no fresh tattoo glow, no digital overlay, no identity drift, no beautification --ar ${aspectRatio} --style raw --v 6`;
}

function buildDallePrompt(tattoo: LibraryItem, placement: Pick<LibraryItem, "name" | "lines">, skinTone: Pick<LibraryItem, "name" | "lines">, size: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, aspectRatio: string) {
  return `Instruction: Edit the provided source image and return one photorealistic image with the tattoo applied. Follow these instructions literally.

${promptCore(tattoo, placement, skinTone, size, styleType, lightingType)}

[DALL·E EDITING RULES]
- Treat the source image as the authority for identity, pose, expression, skin tone, body shape, and clothing
- Do not improve, beautify, age, slim, reshape, or reinterpret the person
- Add only the tattoo to the specified placement zone as described
- Tattoo must look healed and real — settled into skin, not overlaid digitally
- Maintain consistent lighting between the tattoo, skin, and background
- Avoid text, logos, watermarks, collages, or extra people

Aspect Ratio: ${aspectRatio}`;
}

function buildPrompt(tattoo: LibraryItem, placement: Pick<LibraryItem, "name" | "lines">, skinTone: Pick<LibraryItem, "name" | "lines">, size: Pick<LibraryItem, "name" | "lines">, styleType: Pick<LibraryItem, "name" | "lines">, lightingType: Pick<LibraryItem, "name" | "lines">, modelType: Pick<LibraryItem, "id" | "name" | "lines">, aspectRatio: string) {
  if (modelType.id === "nano-banana") return buildNanoBananaPrompt(tattoo, placement, skinTone, size, styleType, lightingType, aspectRatio);
  if (modelType.id === "sdxl") return buildSdxlPrompt(tattoo, placement, skinTone, size, styleType, lightingType, aspectRatio);
  if (modelType.id === "midjourney") return buildMidjourneyPrompt(tattoo, placement, skinTone, size, styleType, lightingType, aspectRatio);
  return buildDallePrompt(tattoo, placement, skinTone, size, styleType, lightingType, aspectRatio);
}

function getQualityScore(tattoo: LibraryItem, skinTone: Pick<LibraryItem, "id" | "name">, size: Pick<LibraryItem, "id" | "name">, lightingType: Pick<LibraryItem, "id" | "name">, modelType: Pick<LibraryItem, "id" | "name">): QualityScore {
  let score = 93;
  const notes: string[] = ["Identity preservation block active."];

  const isFace = tattoo.zone === "Face";
  const isHand = tattoo.zone === "Hand";
  const isNeck = tattoo.zone === "Neck";
  const isFullScale = ["sleeve", "full-back"].includes(size.id);
  const deepSkin = ["brown", "deep"].includes(skinTone.id);
  const isFineDetail = tattoo.region === "Fine Line";
  const isDramatic = lightingType.id === "dramatic";

  if (isFace) {
    score -= 8;
    notes.push("Face tattoos require extreme precision placement — inpainting approach strongly recommended.");
  }
  if (isHand) {
    score -= 5;
    notes.push("Hand placement involves complex skin folds — moderate curvature adaptation needed.");
  }
  if (isNeck) {
    score -= 4;
    notes.push("Neck tattoos curve around the column — designs must adapt to cylindrical surface.");
  }
  if (isFullScale && modelType.id === "midjourney") {
    score -= 6;
    notes.push("Full sleeve/back compositions are better handled with inpainting tools than text-to-image.");
  }
  if (deepSkin && isFineDetail) {
    score -= 6;
    notes.push("Fine line tattoos on deep skin tones may lose visibility — prefer heavier line weight.");
  }
  if (isDramatic && isFineDetail) {
    score -= 4;
    notes.push("Dramatic low-key lighting can obscure fine line detail — consider studio lighting instead.");
  }
  if (modelType.id === "nano-banana" || modelType.id === "sdxl") {
    score += 4;
    notes.push("Inpainting-capable model — strongest format for precise tattoo placement on existing body images.");
  }
  if (tattoo.region === "Realism" && modelType.id === "midjourney") {
    score -= 3;
    notes.push("Realism tattoos in Midjourney may over-render. Use --style raw and a source reference strongly.");
  }

  score = Math.max(45, Math.min(99, score));
  if (score >= 86) return { score, label: "Strong", tone: "good", notes };
  if (score >= 72) return { score, label: "Needs Care", tone: "warn", notes };
  return { score, label: "Risky", tone: "risk", notes };
}

function matchesSearch(item: LibraryItem, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return [item.name, item.category, item.region, item.zone, ...item.lines].some((v) => v.toLowerCase().includes(q));
}

function getAutoSuggestions(items: LibraryItem[], selected: LibraryItem, query: string) {
  const q = query.trim().toLowerCase();
  return items
    .filter((item) => item.id !== selected.id)
    .map((item) => {
      let score = 0;
      if (item.region === selected.region) score += 4;
      if (item.zone === selected.zone) score += 3;
      if (item.name.toLowerCase().includes(q) && q) score += 8;
      if (item.category.toLowerCase().includes(q) && q) score += 5;
      if (item.region.toLowerCase().includes(q) && q) score += 5;
      if (item.lines.some((l) => l.toLowerCase().includes(q)) && q) score += 4;
      return { item, score };
    })
    .sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name))
    .filter(({ score }, i) => score > 0 || i < 6)
    .slice(0, 6)
    .map(({ item }) => item);
}

function SelectionGrid({ title, items, selectedId, onSelect }: { title: string; items: LibraryItem[]; selectedId: string; onSelect: (id: string) => void }) {
  return (
    <section className="border border-border bg-card p-4 space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">{title}</h2>
        <span className="text-[8px] border border-border px-1.5 py-0.5 text-muted-foreground uppercase tracking-wider">{items.length} designs</span>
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
              <div className="flex items-center gap-2">
                <span className="text-[8px] text-primary/70 uppercase tracking-wider">{item.category}</span>
                <span className="text-[8px] text-muted-foreground/50 uppercase tracking-wider">· {item.zone}</span>
              </div>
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

export function TattooStudio() {
  const { toast } = useToast();
  const [zoneFilter, setZoneFilter] = useState<BodyZone>("Body");
  const [regionFilter, setRegionFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [tattooId, setTattooId] = useState("trad-eagle-chest");
  const [placementId, setPlacementId] = useState("forearm");
  const [skinToneId, setSkinToneId] = useState(skinTones[2].id);
  const [sizeId, setSizeId] = useState(sizeOptions[2].id);
  const [styleTypeId, setStyleTypeId] = useState(styleTypes[0].id);
  const [lightingTypeId, setLightingTypeId] = useState(lightingTypes[0].id);
  const [modelTypeId, setModelTypeId] = useState(modelTypes[0].id);
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [copied, setCopied] = useState(false);
  const [copiedModelId, setCopiedModelId] = useState<string | null>(null);
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>(() => loadSavedPrompts());
  const [customTattoos, setCustomTattoos] = useState<LibraryItem[]>(() => loadCustomTattoos());
  const [customName, setCustomName] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [customZone, setCustomZone] = useState<BodyZone>("Body");
  const [customDetails, setCustomDetails] = useState("");

  const allTattoos = [...tattoos, ...customTattoos];
  const zoneTattoos = allTattoos.filter((item) => item.zone === zoneFilter);
  const regionOptions = ["All", ...Array.from(new Set(zoneTattoos.map((item) => item.region)))];
  const filteredTattoos = (regionFilter === "All" ? zoneTattoos : zoneTattoos.filter((item) => item.region === regionFilter))
    .filter((item) => matchesSearch(item, searchQuery));

  const selectedTattoo = allTattoos.find((item) => item.id === tattooId) ?? allTattoos[0];
  const selectedPlacement = placements.find((item) => item.id === placementId) ?? placements[0];
  const selectedSkinTone = skinTones.find((item) => item.id === skinToneId) ?? skinTones[2];
  const selectedSize = sizeOptions.find((item) => item.id === sizeId) ?? sizeOptions[2];
  const selectedStyleType = styleTypes.find((item) => item.id === styleTypeId) ?? styleTypes[0];
  const selectedLightingType = lightingTypes.find((item) => item.id === lightingTypeId) ?? lightingTypes[0];
  const selectedModelType = modelTypes.find((item) => item.id === modelTypeId) ?? modelTypes[0];
  const quality = getQualityScore(selectedTattoo, selectedSkinTone, selectedSize, selectedLightingType, selectedModelType);
  const suggestions = getAutoSuggestions(zoneTattoos, selectedTattoo, searchQuery);

  const prompt = useMemo(
    () => buildPrompt(selectedTattoo, selectedPlacement, selectedSkinTone, selectedSize, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio),
    [selectedTattoo, selectedPlacement, selectedSkinTone, selectedSize, selectedStyleType, selectedLightingType, selectedModelType, aspectRatio]
  );

  useEffect(() => { storeSavedPrompts(savedPrompts); }, [savedPrompts]);
  useEffect(() => { storeCustomTattoos(customTattoos); }, [customTattoos]);

  function switchZone(next: BodyZone) {
    setZoneFilter(next);
    setRegionFilter("All");
    setSearchQuery("");
    const first = allTattoos.find((item) => item.zone === next);
    if (first) setTattooId(first.id);
  }

  async function copyPrompt() {
    await navigator.clipboard.writeText(prompt);
    setCopied(true);
    toast({ title: "Prompt copied", description: "Paste into your selected image model." });
    setTimeout(() => setCopied(false), 1800);
  }

  async function copyPromptForModel(model: Pick<LibraryItem, "id" | "name" | "lines">) {
    const p = buildPrompt(selectedTattoo, selectedPlacement, selectedSkinTone, selectedSize, selectedStyleType, selectedLightingType, model, aspectRatio);
    await navigator.clipboard.writeText(p);
    setCopiedModelId(model.id);
    toast({ title: `${model.name} prompt copied`, description: "Model-specific formatting applied." });
    setTimeout(() => setCopiedModelId(null), 1800);
  }

  function randomize() {
    const pool = filteredTattoos.length > 0 ? filteredTattoos : zoneTattoos;
    setTattooId(pool[Math.floor(Math.random() * pool.length)].id);
    setPlacementId(placements[Math.floor(Math.random() * placements.length)].id);
    setSkinToneId(skinTones[Math.floor(Math.random() * skinTones.length)].id);
    setSizeId(sizeOptions[Math.floor(Math.random() * sizeOptions.length)].id);
    setStyleTypeId(styleTypes[Math.floor(Math.random() * styleTypes.length)].id);
    setLightingTypeId(lightingTypes[Math.floor(Math.random() * lightingTypes.length)].id);
    setModelTypeId(modelTypes[Math.floor(Math.random() * modelTypes.length)].id);
    setAspectRatio(aspectRatios[Math.floor(Math.random() * aspectRatios.length)]);
  }

  function savePrompt() {
    const entry: SavedPrompt = {
      id: `${Date.now()}-${tattooId}-${placementId}`,
      zone: zoneFilter,
      tattooId,
      placementId,
      skinToneId,
      sizeId,
      styleTypeId,
      lightingTypeId,
      modelTypeId,
      aspectRatio,
      label: `${selectedTattoo.name} · ${selectedPlacement.name} · ${selectedSize.name}`,
      createdAt: new Date().toISOString(),
      prompt,
    };
    setSavedPrompts((current) => [entry, ...current.filter((item) => item.prompt !== prompt)].slice(0, maxSavedPrompts));
    toast({ title: "Prompt saved locally", description: "Stored in this browser only." });
  }

  function addCustomTattoo() {
    const name = customName.trim();
    const category = customCategory.trim() || "Custom";
    const detailLines = customDetails
      .split(/\n|;/)
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 4);

    if (!name || detailLines.length === 0) {
      toast({ title: "Custom tattoo needs details", description: "Add a name and at least one tattoo detail." });
      return;
    }

    const item: LibraryItem = {
      id: `custom-${customZone}-${Date.now()}`,
      name,
      category,
      region: "Custom",
      zone: customZone,
      lines: detailLines.length >= 3
        ? detailLines
        : [...detailLines, "Natural ink integration into skin", "Healed appearance with accurate ink depth"].slice(0, 4),
    };

    setCustomTattoos((current) => [item, ...current].slice(0, maxCustomTattoos));
    setTattooId(item.id);
    setZoneFilter(customZone);
    setRegionFilter("Custom");
    setSearchQuery("");
    setCustomName("");
    setCustomCategory("");
    setCustomDetails("");
    toast({ title: "Custom tattoo saved locally", description: "Stored in this browser only." });
  }

  function removeCustomTattoo(id: string) {
    setCustomTattoos((current) => current.filter((item) => item.id !== id));
    if (tattooId === id) {
      setTattooId(tattoos[0].id);
      setRegionFilter("All");
    }
  }

  function restorePrompt(entry: SavedPrompt) {
    setZoneFilter(entry.zone ?? "Body");
    setRegionFilter("All");
    setTattooId(allTattoos.some((item) => item.id === entry.tattooId) ? entry.tattooId : tattoos[0].id);
    setPlacementId(placements.some((item) => item.id === entry.placementId) ? entry.placementId : placements[0].id);
    setSkinToneId(skinTones.some((item) => item.id === entry.skinToneId) ? entry.skinToneId : skinTones[2].id);
    setSizeId(sizeOptions.some((item) => item.id === entry.sizeId) ? entry.sizeId : sizeOptions[2].id);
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
            <Wand2 className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-primary font-bold">PromptCompilerAI</p>
            <h1 className="text-3xl font-black tracking-tighter text-foreground glitch-text" data-text="TATTOO STUDIO">TATTOO STUDIO</h1>
          </div>
        </div>
        <p className="text-sm text-muted-foreground max-w-3xl">
          International AI tattoo prompt compiler. Select a body zone, tattoo design, placement, skin tone, size, and model — every prompt preserves full subject identity while integrating the tattoo realistically into skin, face, or body.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_430px] gap-6">
        <div className="space-y-4">

          {/* Zone */}
          <section className="border border-border bg-card p-4 space-y-3">
            <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Body Zone</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {zoneFilters.map((zone) => (
                <button key={zone} type="button" onClick={() => switchZone(zone)} className={cn("py-3 text-xs font-black uppercase tracking-widest border transition-all", zoneFilter === zone ? "bg-primary text-primary-foreground border-primary theme-glow-box" : "border-border text-muted-foreground hover:text-primary hover:border-primary/60")}>
                  {zone}
                </button>
              ))}
            </div>
          </section>

          {/* Style Region */}
          <section className="border border-border bg-card p-4 space-y-3">
            <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Tattoo Style</h2>
            <div className="flex flex-wrap gap-1.5">
              {regionOptions.map((item) => (
                <button key={item} type="button" onClick={() => setRegionFilter(item)} className={cn("px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all", regionFilter === item ? "border-primary bg-primary/10 text-primary theme-glow-box" : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary")}>
                  {item}
                </button>
              ))}
            </div>
          </section>

          {/* Search */}
          <section className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-primary" />
              <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Search Designs</h2>
            </div>
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search koi, mandala, fine line, tribal, realism, rose..."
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
                      onClick={() => { setTattooId(item.id); setRegionFilter(item.region); }}
                      className="border border-primary/30 text-primary hover:bg-primary/10 px-2.5 py-1 text-[9px] uppercase tracking-wider font-bold transition-colors"
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <p className="text-[9px] text-muted-foreground">
              Showing {filteredTattoos.length} of {zoneTattoos.length} {zoneFilter.toLowerCase()} zone designs.
            </p>
          </section>

          {/* Custom Tattoo */}
          <section className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Custom Tattoo</h2>
                <p className="text-[9px] text-muted-foreground mt-1">Stored in this browser only, capped at {maxCustomTattoos} custom designs.</p>
              </div>
              <span className="text-[8px] border border-primary/30 px-1.5 py-0.5 text-primary uppercase tracking-wider">Local only</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Design name, e.g. Geometric Wolf"
                className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary"
              />
              <input
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Category, e.g. Geometric, Realism"
                className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {zoneFilters.map((z) => (
                <button key={z} type="button" onClick={() => setCustomZone(z)} className={cn("px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border transition-all", customZone === z ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/60")}>
                  {z}
                </button>
              ))}
            </div>
            <textarea
              value={customDetails}
              onChange={(e) => setCustomDetails(e.target.value)}
              placeholder="Add tattoo details, one per line: style, ink colors, line weight, shading technique, motifs..."
              rows={4}
              className="w-full bg-background border border-border px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/40 focus:outline-none focus:border-primary resize-none"
            />
            <button
              type="button"
              onClick={addCustomTattoo}
              className="w-full border border-primary/40 py-2 text-[10px] uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2"
            >
              <Save className="w-3 h-3" />
              Add To {customZone} Zone
            </button>
            {customTattoos.filter((item) => item.zone === zoneFilter).length > 0 && (
              <div className="space-y-2 pt-2 border-t border-border/60">
                <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Your Custom Designs</div>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {customTattoos.filter((item) => item.zone === zoneFilter).map((item) => (
                    <div key={item.id} className="border border-border bg-background/40 p-2.5 flex items-start gap-2">
                      <button type="button" onClick={() => { setTattooId(item.id); setRegionFilter("Custom"); }} className="flex-1 text-left">
                        <div className="text-[10px] font-bold text-foreground">{item.name}</div>
                        <div className="text-[8px] text-muted-foreground mt-0.5">{item.category} · {item.lines[0]}</div>
                      </button>
                      <button type="button" onClick={() => removeCustomTattoo(item.id)} className="border border-destructive/30 text-destructive hover:bg-destructive/10 px-2 py-1.5 transition-colors" aria-label="Remove custom tattoo">
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <SelectionGrid title={`${zoneFilter} Zone Tattoos`} items={filteredTattoos} selectedId={selectedTattoo.id} onSelect={setTattooId} />
          <CompactSelector title="Body Placement" items={placements} selectedId={placementId} onSelect={setPlacementId} />
          <CompactSelector title="Skin Tone" items={skinTones} selectedId={skinToneId} onSelect={setSkinToneId} />
          <CompactSelector title="Tattoo Size" items={sizeOptions} selectedId={sizeId} onSelect={setSizeId} />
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

        {/* Right Sidebar */}
        <aside className="space-y-4 xl:sticky xl:top-4 self-start">
          <div className="border border-primary/40 bg-primary/5 theme-glow-box p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              <div className="text-[10px] uppercase tracking-widest text-primary font-bold">Current Selection</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-[10px]">
              {[
                ["Zone", zoneFilter],
                ["Design", selectedTattoo.name],
                ["Style", selectedTattoo.region],
                ["Placement", selectedPlacement.name],
                ["Skin", selectedSkinTone.name],
                ["Size", selectedSize.name],
                ["Model", selectedModelType.name],
                ["Light", selectedLightingType.name],
                ["Ratio", aspectRatio],
              ].map(([label, value]) => (
                <div key={label} className="border border-border bg-card/70 p-2">
                  <div className="text-[8px] text-muted-foreground uppercase tracking-wider mb-0.5">{label}</div>
                  <div className="text-foreground font-bold leading-tight">{value}</div>
                </div>
              ))}
            </div>
            <button type="button" onClick={randomize} className="w-full border border-dashed border-primary/40 py-2 text-[10px] uppercase tracking-widest text-primary hover:bg-primary/10 transition-colors flex items-center justify-center gap-2">
              <Shuffle className="w-3 h-3" />
              Randomize Current Zone
            </button>
          </div>

          {/* Quality Score */}
          <div className={cn("border p-4 space-y-3", quality.tone === "good" ? "border-primary/40 bg-primary/5" : quality.tone === "warn" ? "border-yellow-500/40 bg-yellow-500/5" : "border-destructive/40 bg-destructive/5")}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {quality.tone === "good" ? <Check className="w-4 h-4 text-primary" /> : quality.tone === "warn" ? <AlertTriangle className="w-4 h-4 text-yellow-500" /> : <AlertTriangle className="w-4 h-4 text-destructive" />}
                <div className="text-[10px] uppercase tracking-widest font-bold" style={{ color: quality.tone === "good" ? "var(--primary)" : quality.tone === "warn" ? "#eab308" : "var(--destructive)" }}>Quality Score</div>
              </div>
              <div className={cn("text-2xl font-black", quality.tone === "good" ? "text-primary" : quality.tone === "warn" ? "text-yellow-500" : "text-destructive")}>
                {quality.score}<span className="text-sm font-normal">/100</span>
              </div>
            </div>
            <div className={cn("text-[11px] font-bold uppercase tracking-wider", quality.tone === "good" ? "text-primary" : quality.tone === "warn" ? "text-yellow-500" : "text-destructive")}>
              {quality.label}
            </div>
            <div className="space-y-1">
              {quality.notes.map((note, i) => (
                <p key={i} className="text-[9px] text-muted-foreground leading-relaxed">· {note}</p>
              ))}
            </div>
          </div>

          {/* Prompt Output */}
          <div className="border border-border bg-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Generated Prompt</div>
              <span className="text-[8px] border border-primary/30 px-1.5 py-0.5 text-primary uppercase tracking-wider">{selectedModelType.name}</span>
            </div>
            <pre className="text-[9px] text-muted-foreground leading-relaxed whitespace-pre-wrap font-mono max-h-72 overflow-y-auto pr-1 border border-border/40 bg-background/50 p-3">{prompt}</pre>
            <div className="flex gap-2">
              <button type="button" onClick={copyPrompt} className={cn("flex-1 py-2 text-[10px] uppercase tracking-widest font-bold border transition-all flex items-center justify-center gap-2", copied ? "border-primary bg-primary text-primary-foreground" : "border-primary/40 text-primary hover:bg-primary/10")}>
                {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copied ? "Copied!" : "Copy Prompt"}
              </button>
              <button type="button" onClick={savePrompt} className="border border-border text-muted-foreground hover:border-primary/60 hover:text-primary px-3 py-2 text-[10px] transition-all flex items-center gap-1.5">
                <Save className="w-3 h-3" />
                Save
              </button>
            </div>
          </div>

          {/* All-Model Copy */}
          <div className="border border-border bg-card p-4 space-y-3">
            <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Copy For Specific Model</div>
            <div className="grid grid-cols-2 gap-1.5">
              {modelTypes.map((model) => (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => copyPromptForModel(model)}
                  className={cn("py-2 text-[9px] uppercase tracking-wider border transition-all flex items-center justify-center gap-1.5", copiedModelId === model.id ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:border-primary/60 hover:text-primary")}
                >
                  {copiedModelId === model.id ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                  {model.name}
                </button>
              ))}
            </div>
          </div>

          {/* Saved Prompts */}
          {savedPrompts.length > 0 && (
            <div className="border border-border bg-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-primary" />
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Saved Prompts</div>
                </div>
                <span className="text-[8px] border border-border px-1.5 py-0.5 text-muted-foreground">{savedPrompts.length}/{maxSavedPrompts}</span>
              </div>
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {savedPrompts.map((entry) => (
                  <div key={entry.id} className="border border-border bg-background/40 p-2.5 space-y-1.5">
                    <div className="text-[9px] font-bold text-foreground leading-snug">{entry.label}</div>
                    <div className="text-[8px] text-muted-foreground">{new Date(entry.createdAt).toLocaleDateString()} · {entry.modelTypeId}</div>
                    <div className="flex gap-2">
                      <button type="button" onClick={() => restorePrompt(entry)} className="flex-1 text-[8px] uppercase tracking-wider border border-primary/30 text-primary hover:bg-primary/10 py-1 transition-colors">Restore</button>
                      <button type="button" onClick={() => removeSavedPrompt(entry.id)} className="border border-destructive/30 text-destructive hover:bg-destructive/10 px-2 py-1 transition-colors">
                        <Trash2 className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
