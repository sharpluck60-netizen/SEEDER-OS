import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Film,
  Music,
  Save,
  Search,
  Shuffle,
  Sparkles,
  Trash2,
  Wand2,
  Clapperboard,
  ChevronDown,
  ChevronUp,
  Download,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type OutputType = "still" | "video" | "animation" | "loop";
type StillModel = "midjourney" | "dalle" | "sdxl" | "nano";
type VideoModel = "runway" | "sora" | "pika" | "kling";

type Legend = {
  id: string;
  name: string;
  era: string;
  genre: string;
  nationality: string;
  colorWorld: string;
  lightingSignature: string;
  cinematicMood: string;
  cameraStyle: string;
  motionStyle: string;
  symbolism: string[];
  visualDNA: string[];
  palette: string;
};

type SavedPrompt = {
  id: string;
  legendId: string;
  lyric: string;
  outputType: OutputType;
  model: string;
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

const promptHistoryKey = "lyric-vision-prompt-history";
const customLegendsKey = "lyric-vision-custom-legends";
const maxSavedPrompts = 12;
const maxCustomLegends = 20;

const LEGENDS: Legend[] = [
  {
    id: "marley",
    name: "Bob Marley",
    era: "1970s",
    genre: "Reggae / Roots",
    nationality: "Jamaican",
    colorWorld: "Amber, forest green, red, gold — sunset Jamaica palette",
    lightingSignature: "Golden hour backlight, warm sun flares, dusk glow",
    cinematicMood: "Redemptive, soulful, communal warmth, spiritual uplift",
    cameraStyle: "Slow push-ins, low angles, wide community establishing shots",
    motionStyle: "Organic floating, slow dissolves, gentle parallax layers",
    symbolism: ["lion of Judah", "rising sun", "ocean waves", "smoke", "green earth", "open sky"],
    visualDNA: ["tropical golden hour", "Rastafari earth tones", "spiritual nature", "freedom"],
    palette: "#D4A017, #2E5C1E, #B22222, #F4C430",
  },
  {
    id: "nina",
    name: "Nina Simone",
    era: "1960s",
    genre: "Jazz / Soul / Blues",
    nationality: "American",
    colorWorld: "Deep navy, indigo, black, ivory — torch-lit jazz club palette",
    lightingSignature: "Single spotlight, rim light on cheekbones, cigarette smoke atmosphere",
    cinematicMood: "Raw defiance, aching beauty, civil rights gravity, theatrical presence",
    cameraStyle: "Close tight face shots, slow zooms, profile silhouettes",
    motionStyle: "Slow motion tears, smoke dissolves, still frames with pulse",
    symbolism: ["piano keys", "magnolia", "chains breaking", "fire", "stage spotlight", "protest march"],
    visualDNA: ["jazz noir", "civil rights era", "raw emotion", "theatrical power"],
    palette: "#1A1A2E, #2C3E6B, #F5F5DC, #8B6914",
  },
  {
    id: "tupac",
    name: "Tupac Shakur",
    era: "1990s",
    genre: "Hip-Hop / West Coast",
    nationality: "American",
    colorWorld: "Golden California sun, red bandana, sepia-tinted streets, warm urban amber",
    lightingSignature: "Low golden sun through chain link, street lamp sodium glow, LA dusk",
    cinematicMood: "Poetic rage, street-level beauty, hope in poverty, thug poetry",
    cameraStyle: "Handheld urgency, low wide angles, freeze frames, documentary energy",
    motionStyle: "Shaky handheld, slow motion breakthroughs, quick cuts",
    symbolism: ["roses from concrete", "dollar bills", "police sirens", "basketball court", "prayer hands", "bullet holes"],
    visualDNA: ["Compton golden hour", "urban surrealism", "black excellence", "street poetry"],
    palette: "#C8A84B, #8B0000, #3D3D3D, #F0D060",
  },
  {
    id: "bowie",
    name: "David Bowie",
    era: "1970s–1980s",
    genre: "Glam Rock / Art Rock",
    nationality: "British",
    colorWorld: "Electric blue, metallic silver, alien white, lightning bolt red — cosmic glam",
    lightingSignature: "Theatre stage light, alien blue back-light, holographic shimmer",
    cinematicMood: "Gender-fluid androgyny, alien arrival, cosmic transformation, beautiful chaos",
    cameraStyle: "Dutch angles, rotating camera, surrealist staging, symmetrical compositions",
    motionStyle: "Kaleidoscopic transforms, geometric morphing, slow costume metamorphosis",
    symbolism: ["lightning bolt", "alien eye", "androgynous figure", "mirror ball", "spacesuit", "mask"],
    visualDNA: ["glam alien", "theatrical surrealism", "identity fluid", "cosmic"],
    palette: "#003CFF, #C0C0C0, #FF2200, #F0F0F0",
  },
  {
    id: "kendrick",
    name: "Kendrick Lamar",
    era: "2010s–2020s",
    genre: "Hip-Hop / Concept Rap",
    nationality: "American",
    colorWorld: "Red, black, gold — Compton suburban allegory palette",
    lightingSignature: "Harsh noon suburban sun, fluorescent ghetto light, blood red silhouettes",
    cinematicMood: "Moral allegory, black identity, systemic critique, spiritual warfare",
    cameraStyle: "Extreme close-ups, overhead god-eye views, theatrical tableau compositions",
    motionStyle: "Sudden freeze frames, biblical slow motion, surrealist scene shifts",
    symbolism: ["Compton street", "crown of thorns", "money raining", "swimming pool", "black bodies", "king's throne"],
    visualDNA: ["Compton surrealism", "biblical allegory", "black consciousness", "cinematic poetry"],
    palette: "#B22222, #1A1A1A, #D4AF37, #8B0000",
  },
  {
    id: "miles",
    name: "Miles Davis",
    era: "1950s–1970s",
    genre: "Jazz / Modal / Fusion",
    nationality: "American",
    colorWorld: "Midnight blue, smoke gray, cream, warm brass — Blue Note jazz aesthetic",
    lightingSignature: "Club cigarette haze, blue-hour spotlight, grain-heavy low light",
    cinematicMood: "Introspective cool, minimalist genius, 1950s New York sophistication",
    cameraStyle: "Static medium shots, negative space composition, slow jazz dissolves",
    motionStyle: "Film grain drift, smoke movement, very slow pan on still faces",
    symbolism: ["trumpet bell", "cigarette smoke", "vinyl record", "New York rooftop", "blue note", "shadow portrait"],
    visualDNA: ["jazz minimalism", "blue note aesthetic", "1950s NYC cool", "modal improvisation"],
    palette: "#0A0A2E, #708090, #F5DEB3, #B8860B",
  },
  {
    id: "amy",
    name: "Amy Winehouse",
    era: "2000s",
    genre: "Soul / R&B / Retro",
    nationality: "British",
    colorWorld: "Beehive black, 1960s warm amber, London grey, vintage rose",
    lightingSignature: "Tungsten warm backlight, retro stage light, golden dressing-room vanity glow",
    cinematicMood: "Tortured beauty, vintage soul, London heartbreak, self-destruction as art",
    cameraStyle: "Intimate close-ups, backstage candid, 16mm film grain",
    motionStyle: "Slow pull-aways, handheld intimacy, vintage film flicker",
    symbolism: ["beehive hairdo", "tattoos", "winged eyeliner", "cigarette", "microphone", "London streets"],
    visualDNA: ["beehive noir", "1960s soul", "London grit", "retro tortured beauty"],
    palette: "#1C1C1C, #8B6914, #C0A882, #4A4A4A",
  },
  {
    id: "cash",
    name: "Johnny Cash",
    era: "1950s–1990s",
    genre: "Country / Folk / Rock",
    nationality: "American",
    colorWorld: "Black, white, ash grey, blood red — Man in Black American Gothic",
    lightingSignature: "Harsh desert sun, stark black-and-white contrast, prison cell single lamp",
    cinematicMood: "Redemption, American frontier, sin and grace, defiance, prison blues",
    cameraStyle: "Wide American landscapes, stark portraits, low key chiaroscuro",
    motionStyle: "Slow dramatic pull-back reveals, tumbleweed drifts, train movement",
    symbolism: ["black suit", "prison bars", "ring of fire", "folsom prison", "American flag", "burning cross"],
    visualDNA: ["American Gothic", "Man in Black", "frontier redemption", "black-and-white stark"],
    palette: "#1A1A1A, #F5F5F5, #8B0000, #696969",
  },
  {
    id: "billie",
    name: "Billie Holiday",
    era: "1930s–1950s",
    genre: "Jazz / Blues / Torch Song",
    nationality: "American",
    colorWorld: "Sepia, magnolia white, warm amber, deep violet — Harlem Renaissance palette",
    lightingSignature: "Torch light, Harlem club haze, vintage sepia warmth",
    cinematicMood: "Tragedy and grace, love and loss, racial dignity, magnolia suffering",
    cameraStyle: "Vintage close portrait, soft vignette, old-film compositing",
    motionStyle: "Flower petals falling slow motion, vintage film dissolves, gentle sway",
    symbolism: ["gardenia in hair", "magnolia", "strange fruit", "Harlem streets", "microphone stand", "tears"],
    visualDNA: ["Harlem Renaissance", "vintage sepia torch singer", "magnolia tragedy", "jazz grace"],
    palette: "#C19A6B, #4B0082, #F5F5DC, #2F1B14",
  },
  {
    id: "jimi",
    name: "Jimi Hendrix",
    era: "1960s",
    genre: "Psychedelic Rock / Blues",
    nationality: "American",
    colorWorld: "Electric purple, cosmic blue, liquid orange fire — psychedelic rock palette",
    lightingSignature: "Liquid light show projection, electric stage fire, UV purple haze",
    cinematicMood: "Psychedelic liberation, electric guitar as god force, 1960s revolution",
    cameraStyle: "Wide concert stage, fish-eye distortion, trippy overlay compositing",
    motionStyle: "Liquid morphing, fire trails, light streak chaos, trippy dissolves",
    symbolism: ["burning guitar", "electric purple", "Woodstock crowd", "fender stratocaster", "peace sign", "cosmic explosion"],
    visualDNA: ["psychedelic fire", "electric purple", "1960s revolution", "cosmic guitar"],
    palette: "#6600CC, #FF6600, #003399, #FF0066",
  },
  {
    id: "lauryn",
    name: "Lauryn Hill",
    era: "1990s–2000s",
    genre: "Neo-Soul / Hip-Hop / R&B",
    nationality: "American",
    colorWorld: "Earth brown, warm terracotta, natural green, Afrocentric gold",
    lightingSignature: "Natural warm window light, outdoor sun, African-inspired warm atmosphere",
    cinematicMood: "Black goddess energy, love revolution, spiritual matriarch, natural beauty",
    cameraStyle: "Natural light portraiture, Afrocentric composition, warm medium shots",
    motionStyle: "Natural hair movement, slow warm dissolves, children playing in background",
    symbolism: ["natural afro", "earth tones", "children", "microphone", "love letter", "African pattern"],
    visualDNA: ["natural goddess", "Afrocentric beauty", "neo-soul warmth", "love and revolution"],
    palette: "#8B4513, #D2691E, #228B22, #DAA520",
  },
  {
    id: "sinatra",
    name: "Frank Sinatra",
    era: "1940s–1980s",
    genre: "Jazz / Big Band / Crooner",
    nationality: "American",
    colorWorld: "Midnight blue, gold, cigarette cream, Vegas neon — golden era Rat Pack",
    lightingSignature: "Stage spotlight, Vegas neon reflection, golden ballroom chandelier",
    cinematicMood: "Suave sophistication, masculine glamour, New York swagger, whiskey cool",
    cameraStyle: "Wide ballroom establishing, medium tuxedo portrait, slow dramatic pan",
    motionStyle: "Fedora tip, cigarette smoke curl, slow ballroom waltz dissolves",
    symbolism: ["fedora hat", "whiskey glass", "microphone", "Vegas lights", "tuxedo", "New York skyline"],
    visualDNA: ["golden era Vegas", "Rat Pack tuxedo", "cigarette cool", "blue midnight glamour"],
    palette: "#191970, #FFD700, #F5DEB3, #4A4A4A",
  },
];

const CAMERA_MOVES = [
  "Slow push-in",
  "Pull-back reveal",
  "Overhead bird's-eye",
  "Low Dutch angle",
  "360° orbit",
  "Handheld documentary",
  "Static locked-off",
  "Whip pan",
  "Crane rise",
  "Dolly zoom",
];

const LIGHTING_STYLES = [
  "Natural golden hour",
  "High-contrast chiaroscuro",
  "Neon atmospheric",
  "Studio portrait",
  "Candlelight torch",
  "Harsh noon sun",
  "Blue hour dusk",
  "UV blacklight",
  "Practical tungsten",
  "Overcast flat",
];

const COLOR_GRADES = [
  "Warm analog film (Kodak 5219)",
  "Cold bleach bypass",
  "Sepia vintage",
  "High contrast B&W",
  "Teal and orange cinematic",
  "Desaturated realism",
  "Vibrant hyper-saturated",
  "Muted indie palette",
  "Psychedelic color shift",
  "Golden hour wash",
];

const MOTION_STYLES = [
  "Ultra slow motion (1000fps)",
  "Slow drift (120fps)",
  "Real-time organic",
  "Rapid cut montage",
  "Time-lapse collapse",
  "Morphing metamorphosis",
  "Parallax depth layers",
  "Stop motion jitter",
  "Liquid dissolve transition",
  "Freeze and burst",
];

const REALISM_SCALE = [
  "Pure surrealism",
  "Dreamlike",
  "Stylized realism",
  "Cinematic realism",
  "Documentary raw",
];

function buildQualityScore(
  legend: Legend | null,
  lyric: string,
  outputType: OutputType | null,
  camera: string,
  lighting: string,
  grade: string,
  motion: string,
  realism: number,
): QualityScore {
  let score = 0;
  const notes: string[] = [];

  if (legend) {
    score += 30;
    notes.push(`Legend identity locked — ${legend.name}'s visual DNA active.`);
  }

  const lyricLen = lyric.trim().length;
  if (lyricLen >= 20) {
    score += 25;
    notes.push("Lyric depth sufficient for scene translation.");
  } else if (lyricLen >= 5) {
    score += 12;
    notes.push("Short lyric — consider expanding for richer scene imagery.");
  } else if (lyricLen > 0) {
    score += 5;
    notes.push("Lyric too brief — image interpretation will be abstract.");
  }

  if (outputType) score += 15;

  if (camera) score += 7;
  if (lighting) score += 7;
  if (grade) score += 6;
  if (motion) score += 5;

  score += 5;

  if (lyricLen > 0 && lyricLen < 10) {
    score -= 8;
    notes.push("Very short lyric reduces prompt specificity.");
  }

  if (!legend) {
    notes.push("Select a legend to activate their visual world.");
  }

  if (!outputType) {
    notes.push("Choose an output type to target the right AI tool.");
  }

  score = Math.max(0, Math.min(100, score));

  let label = "INCOMPLETE";
  let tone: "good" | "warn" | "risk" = "risk";

  if (score >= 90) { label = "MASTERWORK"; tone = "good"; }
  else if (score >= 75) { label = "STRONG"; tone = "good"; }
  else if (score >= 55) { label = "DEVELOPING"; tone = "warn"; }
  else if (score >= 30) { label = "PARTIAL"; tone = "warn"; }
  else { label = "INCOMPLETE"; tone = "risk"; }

  return { score, label, tone, notes };
}

function buildIdentityBlock(identity: string): string {
  if (!identity.trim()) return "";
  return `[SUBJECT: ${identity.trim()} — preserve facial identity, bone structure, and proportions exactly throughout. Do not alter ethnicity, age, or distinguishing features.] `;
}

function buildSceneBlock(legend: Legend, lyric: string, realism: number, camera: string, lighting: string): string {
  const realismLabel = REALISM_SCALE[realism];
  const lyr = lyric.trim() || "untitled lyric";
  return `Scene interpreting the lyric "${lyr}" through ${legend.name}'s visual world. ` +
    `${realismLabel} rendering. ${camera} camera movement. ${lighting} lighting. ` +
    `Visual DNA: ${legend.visualDNA.join(", ")}. ` +
    `Symbolic language: ${legend.symbolism.slice(0, 4).join(", ")}.`;
}

function buildMidjourneyPrompt(
  legend: Legend,
  lyric: string,
  identity: string,
  camera: string,
  lighting: string,
  grade: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `${idBlock}${realismLabel} cinematic still image, lyric-to-visual interpretation: "${lyr}" — ` +
    `${legend.cinematicMood}, ${legend.lightingSignature}, ${legend.colorWorld}, ` +
    `${camera} shot, ${lighting} atmosphere, ` +
    `color grade: ${grade}, ` +
    `symbolic imagery: ${legend.symbolism.slice(0, 5).join(", ")}, ` +
    `visual references: ${legend.visualDNA.join(", ")}, ` +
    `${legend.era} era aesthetic, ${legend.genre} visual language, ultra-detailed, ` +
    `photographic depth of field, cinematic composition --ar 16:9 --v 6.1 --style raw --q 2`;
}

function buildNanoBananaPrompt(
  legend: Legend,
  lyric: string,
  identity: string,
  camera: string,
  lighting: string,
  grade: string,
  motion: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `${idBlock}[LYRIC VISION — ${legend.name.toUpperCase()}] ` +
    `Translate lyric "${lyr}" into a cinematic visual scene. ` +
    `Render as: ${realismLabel} ${legend.genre} aesthetic. ` +
    `Mood: ${legend.cinematicMood}. ` +
    `Lighting: ${legend.lightingSignature} combined with ${lighting}. ` +
    `Color world: ${legend.colorWorld}. ` +
    `Color grade: ${grade}. ` +
    `Camera: ${camera} movement. ` +
    `Motion: ${motion}. ` +
    `Key symbols from this artist's world: ${legend.symbolism.join(", ")}. ` +
    `Visual DNA: ${legend.visualDNA.join(", ")}. ` +
    `Era: ${legend.era}. Nationality: ${legend.nationality}. ` +
    `Output must feel like a music video frame directed by the artist themselves. ` +
    `[IDENTITY PRESERVED] [NO FACE ALTERATION] [CINEMATIC OUTPUT ONLY]`;
}

function buildDALLEPrompt(
  legend: Legend,
  lyric: string,
  identity: string,
  camera: string,
  lighting: string,
  grade: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `${idBlock}A ${realismLabel.toLowerCase()} illustration interpreting the lyric: "${lyr}". ` +
    `Inspired by ${legend.name}'s visual world: ${legend.colorWorld}. ` +
    `Mood is ${legend.cinematicMood.toLowerCase()}. ` +
    `Scene uses ${lighting} lighting and a ${grade.toLowerCase()} color palette. ` +
    `${camera} perspective. ` +
    `Include symbolic imagery associated with this artist: ${legend.symbolism.slice(0, 4).join(", ")}. ` +
    `Rendered in ${legend.era} aesthetic with cinematic depth. ` +
    `Wide 16:9 aspect ratio. High detail. Professional art direction.`;
}

function buildSDXLPrompt(
  legend: Legend,
  lyric: string,
  identity: string,
  camera: string,
  lighting: string,
  grade: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `${idBlock}${realismLabel} cinematic music video still, lyric visual: "${lyr}", ` +
    `${legend.name} visual aesthetic, ${legend.lightingSignature}, ` +
    `${legend.colorWorld}, ${lighting}, ${grade}, ${camera} composition, ` +
    `${legend.symbolism.slice(0, 4).join(", ")}, ${legend.visualDNA.join(", ")}, ` +
    `${legend.era}, ${legend.genre}, masterpiece, ultra-detailed, 8k, cinematic, f/2.8, ` +
    `sharp focus, professional color grading\n\n` +
    `NEGATIVE: blurry, deformed, lowres, bad anatomy, text, watermark, logo, ` +
    `identity change, face alteration, oversaturated, cartoon, painting`;
}

function buildRunwayPrompt(
  legend: Legend,
  lyric: string,
  identity: string,
  camera: string,
  lighting: string,
  grade: string,
  motion: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `[RUNWAY GEN-3 ALPHA — VIDEO PROMPT]\n` +
    `${idBlock}\n` +
    `SCENE: ${realismLabel} cinematic music video sequence visualizing: "${lyr}"\n` +
    `ARTIST WORLD: ${legend.name} — ${legend.genre}, ${legend.era}\n` +
    `MOOD: ${legend.cinematicMood}\n` +
    `LIGHTING: ${legend.lightingSignature}; override with ${lighting}\n` +
    `COLOR WORLD: ${legend.colorWorld}; grade as ${grade}\n` +
    `CAMERA: ${camera} — maintain throughout clip\n` +
    `MOTION: ${motion}\n` +
    `SYMBOLS VISIBLE IN SCENE: ${legend.symbolism.slice(0, 4).join(", ")}\n` +
    `DURATION: 4–8 seconds. No text overlays. Seamless loop capable.\n` +
    `OUTPUT: 16:9, 24fps cinematic, music-video grade`;
}

function buildPikaPrompt(
  legend: Legend,
  lyric: string,
  identity: string,
  camera: string,
  lighting: string,
  grade: string,
  motion: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `[PIKA 2.0 — ANIMATION PROMPT]\n` +
    `${idBlock}\n` +
    `Animate a ${realismLabel.toLowerCase()} visual scene for the lyric: "${lyr}"\n` +
    `Visual world: ${legend.name} — ${legend.colorWorld}\n` +
    `Cinematic mood: ${legend.cinematicMood}\n` +
    `Motion type: ${motion}\n` +
    `Camera move: ${camera}\n` +
    `Lighting: ${lighting} — ${legend.lightingSignature}\n` +
    `Color grade: ${grade}\n` +
    `Animated symbolic elements: ${legend.symbolism.slice(0, 3).join(", ")} in motion\n` +
    `Style: ${legend.visualDNA.join(", ")}\n` +
    `Duration: 3–5 seconds. Smooth animation. No text. 16:9 output.`;
}

function buildSVDLoopPrompt(
  legend: Legend,
  lyric: string,
  identity: string,
  lighting: string,
  grade: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `[STABLE VIDEO DIFFUSION — LOOP PROMPT]\n` +
    `${idBlock}\n` +
    `Create a seamlessly looping cinemagraph-style animated artwork for lyric: "${lyr}"\n` +
    `Artist DNA: ${legend.name} — ${legend.visualDNA.join(", ")}\n` +
    `Color world: ${legend.colorWorld}\n` +
    `Lighting: ${lighting}, ${legend.lightingSignature}\n` +
    `Grade: ${grade}\n` +
    `Mood: ${legend.cinematicMood}\n` +
    `Looping motion: subtle — ${legend.motionStyle}\n` +
    `Symbols to animate: ${legend.symbolism.slice(0, 3).join(", ")}\n` +
    `${realismLabel} render quality. Perfect seamless loop. 16:9. 3–6 second loop.`;
}

function buildVeo3Prompt(
  legend: Legend,
  lyric: string,
  identity: string,
  camera: string,
  lighting: string,
  grade: string,
  motion: string,
  realism: number,
): string {
  const idBlock = buildIdentityBlock(identity);
  const lyr = lyric.trim() || "[lyric]";
  const realismLabel = REALISM_SCALE[realism];
  return `[GOOGLE VEO 3 — CINEMATIC VIDEO PROMPT]\n` +
    `${idBlock ? idBlock + "\n" : ""}` +
    `Generate an 8-second ${realismLabel.toLowerCase()} cinematic music video clip visualizing the lyric: "${lyr}"\n\n` +
    `VISUAL DIRECTION:\n` +
    `The scene channels ${legend.name}'s complete visual world — ${legend.cinematicMood}. ` +
    `${legend.lightingSignature}. ${legend.colorWorld}. Color grade: ${grade}.\n\n` +
    `CAMERA: ${camera}. Motion quality: ${motion}.\n\n` +
    `SYMBOLIC IMAGERY: Include ${legend.symbolism.slice(0, 4).join(", ")} as visual motifs woven naturally into the scene.\n\n` +
    `AUDIO DIRECTION (Veo 3 native audio):\n` +
    `Ambient sound design reflecting ${legend.genre} atmosphere — ` +
    `${legend.era} era sonic texture, subtle instrumental undertones, no vocals, cinematic sound design only. ` +
    `Sound should feel like the emotional undercurrent of the lyric, not a literal interpretation.\n\n` +
    `TECHNICAL: 16:9, 24fps, cinematic depth of field, ${realismLabel.toLowerCase()} rendering. ` +
    `No text overlays. No watermarks. Music video production quality.`;
}

type ReferencePack = {
  photographers: string[];
  films: string[];
  artMovements: string[];
  searchQueries: string[];
  srefNote: string;
};

const REFERENCE_PACKS: Record<string, ReferencePack> = {
  marley: {
    photographers: ["Dennis Morris", "Kim Gottlieb-Walker", "Adrian Boot", "Michael Ochs"],
    films: ["The Harder They Come (1972)", "Rockers (1978)", "Marley (2012 doc)", "Cool Runnings"],
    artMovements: ["Rastafari visual culture", "Caribbean documentary photography"],
    searchQueries: [
      "Jamaica golden hour reggae festival crowd 1970s",
      "tropical sunset community gathering warm amber film grain",
      "Rastafari lion symbol dreadlocks natural light portrait",
      "Kingston Jamaica street life 1975 documentary photography",
      "African spiritual ceremony earth tones warm glow",
      "Bob Marley Trenchtown documentary photography Dennis Morris",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  nina: {
    photographers: ["Jim Marshall", "Herman Leonard", "Francis Wolff", "Chuck Stewart"],
    films: ["What Happened, Miss Simone? (2015)", "I Am Not Your Negro (2016)", "Lady Sings the Blues (1972)", "Round Midnight (1986)"],
    artMovements: ["Harlem Renaissance", "Black Arts Movement", "Jazz Age photography"],
    searchQueries: [
      "jazz singer stage spotlight 1960s black and white close-up",
      "civil rights protest march 1963 documentary photography",
      "Blue Note Records album cover portrait chiaroscuro",
      "torch singer piano bar intimate noir lighting",
      "Herman Leonard jazz portrait smoke atmosphere 1950s",
      "Nina Simone Carnegie Hall 1964 stage performance",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  tupac: {
    photographers: ["Chi Modu", "Danny Clinch", "Ernie Paniccioli", "Raymond Boyd"],
    films: ["Juice (1992)", "Poetic Justice (1993)", "Above the Rim (1994)", "Menace II Society (1993)"],
    artMovements: ["West Coast street photography", "Hip-hop visual culture", "Golden era rap photography"],
    searchQueries: [
      "Los Angeles golden hour chain link fence street portrait 1993",
      "Compton neighborhood low angle sun flare documentary",
      "Chi Modu hip hop portrait 1990s warm sepia street",
      "California summer heat haze urban landscape wide shot",
      "handgun prayer hands roses concrete urban poetry visual",
      "Tupac Shakur Chi Modu portrait Death Row Records era",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  bowie: {
    photographers: ["Mick Rock", "Terry O'Neill", "Brian Duffy", "Masayoshi Sukita"],
    films: ["The Man Who Fell to Earth (1976)", "Labyrinth (1986)", "Velvet Goldmine (1998)", "Ziggy Stardust film (1973)"],
    artMovements: ["Glam rock visual culture", "Weimar cabaret aesthetics", "Pop Art"],
    searchQueries: [
      "Mick Rock glam rock concert stage lighting electric blue 1972",
      "androgynous fashion editorial lightning bolt makeup 1970s",
      "Aladdin Sane album cover Brian Duffy portrait metallic",
      "Weimar cabaret theatrical costume dramatic stage light",
      "Ziggy Stardust concert Hammersmith Odeon 1973 film grain",
      "David Bowie Masayoshi Sukita Heroes era portrait Japan",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  kendrick: {
    photographers: ["Raven B. Varona", "Dana Scruggs", "Mamadi Doumbouya", "Brother Mouzone"],
    films: ["Fruitvale Station (2013)", "Moonlight (2016)", "Judas and the Black Messiah (2021)", "Atlanta (TV)"],
    artMovements: ["Black visual art movement", "Afrofuturism", "Documentary social realism"],
    searchQueries: [
      "Compton suburban aerial overhead neighborhood blood red",
      "Black youth crown symbolism editorial Dana Scruggs portrait",
      "Raven Varona hip hop music video Kendrick surrealist",
      "Moonlight cinematography James Laxton blue teal color grade",
      "biblical allegory Black subject red black gold palette",
      "swimming pool suburban isolation overhead California drone",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  miles: {
    photographers: ["Herman Leonard", "Don Hunstein", "Francis Wolff", "Jim Marshall"],
    films: ["Miles Davis: Birth of the Cool (2019)", "Round Midnight (1986)", "Kansas City (1996)", "Whiplash (2014)"],
    artMovements: ["Blue Note Records aesthetic", "1950s New York street photography", "Abstract expressionism"],
    searchQueries: [
      "Blue Note Records album cover 1957 minimalist blue typography",
      "Herman Leonard jazz club smoke trumpet 1950s New York",
      "Francis Wolff Blue Note studio portrait cigarette smoke",
      "Greenwich Village jazz club dark atmosphere 1958 grain",
      "Miles Davis Kind of Blue Columbia Records portrait 1959",
      "midnight New York rooftop silhouette trumpet cold blue",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  amy: {
    photographers: ["Charles Moriarty", "Terry O'Neill", "Brian Rasic", "Roger Sargent"],
    films: ["Amy (2015 documentary)", "Back to Black (2024)", "Factory Girl (2006)", "Nowhere Boy (2009)"],
    artMovements: ["1960s Mod fashion photography", "British social realism", "Beehive era Ronettes visual culture"],
    searchQueries: [
      "Camden London street portrait 2006 tungsten warm night",
      "beehive hair tattoo arm 1960s soul singer stage portrait",
      "Amy Winehouse Charles Moriarty early portrait London",
      "Ronettes 1964 girl group beehive winged eyeliner black white",
      "British soul singer dressing room vanity mirror warm light",
      "Camden Market 2007 film grain bohemian portrait street",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  cash: {
    photographers: ["Jim Marshall", "Don Hunstein", "Michael Ochs", "Leigh Wiener"],
    films: ["Walk the Line (2005)", "The Assassination of Jesse James (2007)", "No Country for Old Men (2007)", "Badlands (1973)"],
    artMovements: ["American Gothic photography", "FSA documentary photography", "Western American landscape"],
    searchQueries: [
      "Man in Black American frontier landscape stark chiaroscuro",
      "Folsom Prison concert 1968 black and white documentary",
      "Jim Marshall Cash portrait dramatic low key lighting",
      "American Gothic farmhouse stark black white high contrast",
      "West Texas desert road lone figure dramatic sky",
      "Roger Deakins No Country for Old Men desaturated landscape",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  billie: {
    photographers: ["Gjon Mili", "Herman Leonard", "William P. Gottlieb", "Carl Van Vechten"],
    films: ["Lady Day at Emerson's Bar & Grill (2016)", "Strange Fruit documentary", "Harlem on the Prairie (1937)", "New York in the 1930s archive"],
    artMovements: ["Harlem Renaissance", "WPA era photography", "Jazz Age portrait photography"],
    searchQueries: [
      "Harlem 1940s jazz club atmosphere sepia warm torch light",
      "William Gottlieb Billie Holiday Downbeat Club portrait 1947",
      "gardenia flower black hair vintage warm portrait 1940s",
      "Harlem Renaissance woman portrait soft vignette vintage",
      "Gjon Mili jazz musician low key studio portrait 1940s",
      "strange fruit magnolia Southern Gothic sepia tone",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  jimi: {
    photographers: ["Gered Mankowitz", "Jim Marshall", "Baron Wolman", "Ed Caraeff"],
    films: ["Jimi Hendrix: Electric Church (2015)", "Monterey Pop (1968)", "Woodstock (1970)", "Blow-Up (1966)"],
    artMovements: ["Psychedelic art movement", "1960s liquid light show", "Fillmore concert poster art"],
    searchQueries: [
      "Woodstock 1969 Hendrix guitar fire stage purple haze light show",
      "Gered Mankowitz Jimi Hendrix portrait 1967 electric purple",
      "psychedelic liquid light show projection screen UV color",
      "Fillmore West concert poster art trippy 1968 colors",
      "Ed Caraeff Jimi Hendrix burning guitar Monterey 1967",
      "1960s rock concert wide stage fish-eye electric atmosphere",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  lauryn: {
    photographers: ["Jonathan Mannion", "Barron Claiborne", "Dana Scruggs", "Abiodun Olaku"],
    films: ["Love Jones (1997)", "Eve's Bayou (1997)", "Daughters of the Dust (1991)", "The Miseducation doc"],
    artMovements: ["Afrocentric photography", "Black womanhood visual art", "Neo-soul album cover aesthetic"],
    searchQueries: [
      "natural afro woman warm earth tones sunlit portrait Afrocentric",
      "Jonathan Mannion Lauryn Hill Miseducation era portrait 1998",
      "Daughters of the Dust Julie Dash natural light warm coastal",
      "Dana Scruggs Black woman goddess portrait editorial",
      "neo-soul 1990s album cover earth tone warm natural light",
      "children playing neighborhood warm afternoon documentary",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
  sinatra: {
    photographers: ["Phil Stern", "Sid Avery", "Bob Willoughby", "John Dominis"],
    films: ["The Rat Pack (1998)", "Ocean's Eleven (1960)", "Casino (1995)", "The Godfather (1972)"],
    artMovements: ["Hollywood Golden Age portrait photography", "Las Vegas Rat Pack visual culture", "1950s Esquire magazine aesthetic"],
    searchQueries: [
      "Sid Avery Sinatra rat pack Las Vegas backstage 1960 candid",
      "Phil Stern Old Blue Eyes tuxedo spotlight portrait 1955",
      "Sands Hotel Las Vegas neon sign night 1962 color film",
      "Bob Willoughby Hollywood golden age candid studio portrait",
      "Copacabana nightclub stage performer spotlight cigarette 1958",
      "midcentury modern bachelor pad blue gold midnight atmosphere",
    ],
    srefNote: "Search Pinterest or Google Images for these queries, then paste the image URL after --sref in Midjourney.",
  },
};

type StoryboardScene = {
  index: number;
  line: string;
  camera: string;
  lighting: string;
  motion: string;
  symbol: string;
  prompt: string;
  videoPrompt: string;
  sceneType: string;
};

const STORYBOARD_CAMERA_PROGRESSION = [
  "Wide establishing shot",
  "Slow push-in",
  "Medium close-up",
  "Tight face close-up",
  "Pull-back reveal",
  "Overhead bird's-eye view",
  "Crane rise",
  "Low Dutch angle",
  "360° orbit",
  "Dolly zoom",
];

const STORYBOARD_LIGHTING_PROGRESSION = [
  "Wide natural ambient light",
  "Soft rim light entering frame",
  "High-contrast chiaroscuro",
  "Single spotlight isolation",
  "Backlit silhouette",
  "Golden wash flood",
  "Cold blue contrast",
  "Practical torch light",
  "Neon streak atmospheric",
  "Harsh overhead key light",
];

const STORYBOARD_SCENE_TYPES = [
  "ESTABLISHING",
  "ENTER",
  "INTIMACY",
  "PEAK",
  "REVELATION",
  "ASCEND",
  "REFLECTION",
  "DESCENT",
  "BREAK",
  "RESOLUTION",
];

function buildStoryboard(
  legend: Legend,
  rawLyric: string,
  identity: string,
  colorGrade: string,
  realism: number,
  model: "midjourney" | "runway",
): StoryboardScene[] {
  const lines = rawLyric
    .split(/\n|\//)
    .map((l) => l.trim())
    .filter((l) => l.length > 0)
    .slice(0, 10);

  const realismLabel = REALISM_SCALE[realism];
  const idBlock = buildIdentityBlock(identity);

  return lines.map((line, i) => {
    const cam = STORYBOARD_CAMERA_PROGRESSION[i % STORYBOARD_CAMERA_PROGRESSION.length];
    const light = STORYBOARD_LIGHTING_PROGRESSION[i % STORYBOARD_LIGHTING_PROGRESSION.length];
    const motion = legend.motionStyle.split(",")[0]?.trim() || "slow organic drift";
    const sym = legend.symbolism[i % legend.symbolism.length];
    const sceneType = STORYBOARD_SCENE_TYPES[i % STORYBOARD_SCENE_TYPES.length];

    const prompt =
      model === "midjourney"
        ? `${idBlock}[SCENE ${i + 1} — ${sceneType}] ${realismLabel} cinematic still, lyric: "${line}" — ` +
          `${legend.cinematicMood}, ${light}, ${legend.colorWorld}, color grade: ${colorGrade}, ` +
          `${cam} composition, visual symbol: ${sym}, ` +
          `${legend.visualDNA.join(", ")}, ${legend.era} aesthetic, ultra-detailed --ar 16:9 --v 6.1 --style raw`
        : `[RUNWAY GEN-3 — SCENE ${i + 1} of ${lines.length} — ${sceneType}]\n` +
          `${idBlock ? idBlock + "\n" : ""}` +
          `LYRIC: "${line}"\n` +
          `ARTIST WORLD: ${legend.name} — ${legend.genre}\n` +
          `CAMERA: ${cam}\nLIGHTING: ${light}\nCOLOR: ${legend.colorWorld}; grade ${colorGrade}\n` +
          `MOTION: ${motion}\nSYMBOL: ${sym} in frame\nMOOD: ${legend.cinematicMood}\n` +
          `DURATION: 4s. 16:9 24fps. Music video grade.`;

    const videoPrompt =
      `[RUNWAY GEN-3 — SCENE ${i + 1} of ${lines.length} — ${sceneType}]\n` +
      `${idBlock ? idBlock + "\n" : ""}` +
      `LYRIC: "${line}"\n` +
      `ARTIST WORLD: ${legend.name} — ${legend.genre}\n` +
      `CAMERA: ${cam}\nLIGHTING: ${light}\nCOLOR: ${legend.colorWorld}; grade ${colorGrade}\n` +
      `MOTION: ${motion}\nSYMBOL: ${sym} in frame\nMOOD: ${legend.cinematicMood}\n` +
      `DURATION: 4s. 16:9 24fps. Music video grade.`;

    return { index: i + 1, line, camera: cam, lighting: light, motion, symbol: sym, prompt, videoPrompt, sceneType };
  });
}

function exportStoryboardAsText(scenes: StoryboardScene[], legend: Legend, model: string): string {
  const header = `═══════════════════════════════════════════════\nLYRIC VISION — STORYBOARD\nLegend: ${legend.name} | Model: ${model.toUpperCase()}\nScenes: ${scenes.length}\n═══════════════════════════════════════════════\n\n`;
  const body = scenes
    .map(
      (s) =>
        `── SCENE ${s.index} [${s.sceneType}] ──\nLYRIC: "${s.line}"\nCAMERA: ${s.camera}\nLIGHTING: ${s.lighting}\nSYMBOL: ${s.symbol}\n\nPROMPT:\n${s.prompt}\n`,
    )
    .join("\n─────────────────────────────────────────────\n\n");
  return header + body;
}

const OUTPUT_TYPES: { id: OutputType; label: string; desc: string; models: string[] }[] = [
  { id: "still", label: "STILL IMAGE", desc: "Cinematic frame — Midjourney, DALL-E, SDXL, Nano", models: ["Midjourney v6.1", "DALL-E 3", "SDXL", "Nano Banana"] },
  { id: "video", label: "CINEMATIC VIDEO", desc: "Music video clip — Veo 3, Runway Gen-3, Pika", models: ["Veo 3", "Runway Gen-3", "Pika 2.0"] },
  { id: "animation", label: "ANIMATION", desc: "Animated scene — Pika, Kling, Veo 3", models: ["Pika 2.0", "Kling 1.6", "Veo 3"] },
  { id: "loop", label: "LOOPING ART", desc: "Seamless loop — SVD, AnimateDiff", models: ["Stable Video Diffusion", "AnimateDiff", "Pika 2.0"] },
];

export function LyricVision() {
  const { toast } = useToast();

  const [selectedLegend, setSelectedLegend] = useState<Legend | null>(null);
  const [lyricInput, setLyricInput] = useState("");
  const [outputType, setOutputType] = useState<OutputType>("still");
  const [camera, setCamera] = useState("Slow push-in");
  const [lighting, setLighting] = useState("Natural golden hour");
  const [colorGrade, setColorGrade] = useState("Warm analog film (Kodak 5219)");
  const [motionStyle, setMotionStyle] = useState("Slow drift (120fps)");
  const [realism, setRealism] = useState(3);
  const [identity, setIdentity] = useState("");
  const [activeTab, setActiveTab] = useState<string>("midjourney");
  const [genreFilter, setGenreFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);
  const [customLegends, setCustomLegends] = useState<Legend[]>([]);
  const [customName, setCustomName] = useState("");
  const [customEra, setCustomEra] = useState("");
  const [customMood, setCustomMood] = useState("");
  const [customPalette, setCustomPalette] = useState("");
  const [customSymbols, setCustomSymbols] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [storyboardMode, setStoryboardMode] = useState(false);
  const [storyboardModel, setStoryboardModel] = useState<"midjourney" | "runway">("midjourney");
  const [expandedScene, setExpandedScene] = useState<number | null>(null);
  const [showRefPack, setShowRefPack] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(promptHistoryKey);
      if (saved) setSavedPrompts(JSON.parse(saved));
      const customs = localStorage.getItem(customLegendsKey);
      if (customs) setCustomLegends(JSON.parse(customs));
    } catch {}
  }, []);

  const allLegends = useMemo(() => [...LEGENDS, ...customLegends], [customLegends]);

  const genres = useMemo(() => {
    const set = new Set<string>(["ALL"]);
    allLegends.forEach((l) => l.genre.split(" / ").forEach((g) => set.add(g)));
    return Array.from(set);
  }, [allLegends]);

  const filteredLegends = useMemo(() => {
    return allLegends.filter((l) => {
      const matchGenre = genreFilter === "ALL" || l.genre.includes(genreFilter);
      const matchSearch =
        !searchTerm ||
        l.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.genre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.era.toLowerCase().includes(searchTerm.toLowerCase());
      return matchGenre && matchSearch;
    });
  }, [allLegends, genreFilter, searchTerm]);

  const qualityScore = useMemo(
    () => buildQualityScore(selectedLegend, lyricInput, outputType, camera, lighting, colorGrade, motionStyle, realism),
    [selectedLegend, lyricInput, outputType, camera, lighting, colorGrade, motionStyle, realism],
  );

  const prompts = useMemo(() => {
    if (!selectedLegend) return {} as Record<string, string>;
    return {
      midjourney: buildMidjourneyPrompt(selectedLegend, lyricInput, identity, camera, lighting, colorGrade, realism),
      nano: buildNanoBananaPrompt(selectedLegend, lyricInput, identity, camera, lighting, colorGrade, motionStyle, realism),
      dalle: buildDALLEPrompt(selectedLegend, lyricInput, identity, camera, lighting, colorGrade, realism),
      sdxl: buildSDXLPrompt(selectedLegend, lyricInput, identity, camera, lighting, colorGrade, realism),
      runway: buildRunwayPrompt(selectedLegend, lyricInput, identity, camera, lighting, colorGrade, motionStyle, realism),
      pika: buildPikaPrompt(selectedLegend, lyricInput, identity, camera, lighting, colorGrade, motionStyle, realism),
      veo3: buildVeo3Prompt(selectedLegend, lyricInput, identity, camera, lighting, colorGrade, motionStyle, realism),
      svd: buildSVDLoopPrompt(selectedLegend, lyricInput, identity, lighting, colorGrade, realism),
    };
  }, [selectedLegend, lyricInput, identity, camera, lighting, colorGrade, motionStyle, realism]);

  const storyboardScenes = useMemo(() => {
    if (!selectedLegend || !lyricInput.trim() || !storyboardMode) return [];
    return buildStoryboard(selectedLegend, lyricInput, identity, colorGrade, realism, storyboardModel);
  }, [selectedLegend, lyricInput, identity, colorGrade, realism, storyboardModel, storyboardMode]);

  function handleExportStoryboard() {
    if (!selectedLegend || storyboardScenes.length === 0) return;
    const text = exportStoryboardAsText(storyboardScenes, selectedLegend, storyboardModel);
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lyric-vision-storyboard-${selectedLegend.id}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Storyboard exported", description: `${storyboardScenes.length} scenes saved as .txt` });
  }

  function handleCopyFullStoryboard() {
    if (!selectedLegend || storyboardScenes.length === 0) return;
    const text = exportStoryboardAsText(storyboardScenes, selectedLegend, storyboardModel);
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey("storyboard-all");
      setTimeout(() => setCopiedKey(null), 2000);
      toast({ title: "Full storyboard copied", description: `${storyboardScenes.length} scenes ready to paste.` });
    });
  }

  const stillTabs = [
    { key: "midjourney", label: "MIDJOURNEY" },
    { key: "nano", label: "NANO BANANA" },
    { key: "dalle", label: "DALL-E 3" },
    { key: "sdxl", label: "SDXL" },
  ];
  const videoTabs = [
    { key: "veo3", label: "VEO 3" },
    { key: "runway", label: "RUNWAY GEN-3" },
    { key: "pika", label: "PIKA 2.0" },
  ];
  const loopTabs = [
    { key: "svd", label: "STABLE VIDEO" },
    { key: "pika", label: "PIKA LOOP" },
  ];

  const activeTabs =
    outputType === "still"
      ? stillTabs
      : outputType === "video"
        ? videoTabs
        : outputType === "animation"
          ? videoTabs
          : loopTabs;

  useEffect(() => {
    if (activeTabs.length > 0 && !activeTabs.find((t) => t.key === activeTab)) {
      setActiveTab(activeTabs[0].key);
    }
  }, [outputType]);

  function handleCopy(key: string, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      toast({ title: "Prompt copied", description: "Ready to paste into your AI tool." });
    });
  }

  function handleSave() {
    if (!selectedLegend || !lyricInput.trim()) {
      toast({ title: "Cannot save", description: "Select a legend and enter a lyric first.", variant: "destructive" });
      return;
    }
    const current = prompts[activeTab] || "";
    const entry: SavedPrompt = {
      id: Date.now().toString(),
      legendId: selectedLegend.id,
      lyric: lyricInput.slice(0, 60),
      outputType,
      model: activeTab,
      label: `${selectedLegend.name} — ${activeTab.toUpperCase()}`,
      createdAt: new Date().toISOString(),
      prompt: current,
    };
    const updated = [entry, ...savedPrompts].slice(0, maxSavedPrompts);
    setSavedPrompts(updated);
    localStorage.setItem(promptHistoryKey, JSON.stringify(updated));
    toast({ title: "Prompt saved", description: "Added to your Lyric Vision history." });
  }

  function handleDeleteSaved(id: string) {
    const updated = savedPrompts.filter((p) => p.id !== id);
    setSavedPrompts(updated);
    localStorage.setItem(promptHistoryKey, JSON.stringify(updated));
  }

  function handleRandomize() {
    const pool = filteredLegends.length > 0 ? filteredLegends : LEGENDS;
    setSelectedLegend(pool[Math.floor(Math.random() * pool.length)]);
    setCamera(CAMERA_MOVES[Math.floor(Math.random() * CAMERA_MOVES.length)]);
    setLighting(LIGHTING_STYLES[Math.floor(Math.random() * LIGHTING_STYLES.length)]);
    setColorGrade(COLOR_GRADES[Math.floor(Math.random() * COLOR_GRADES.length)]);
    setMotionStyle(MOTION_STYLES[Math.floor(Math.random() * MOTION_STYLES.length)]);
    setRealism(Math.floor(Math.random() * REALISM_SCALE.length));
    toast({ title: "Scene randomized", description: "New visual world loaded." });
  }

  function handleAddCustomLegend() {
    if (!customName.trim()) return;
    if (customLegends.length >= maxCustomLegends) {
      toast({ title: "Limit reached", description: `Max ${maxCustomLegends} custom legends.`, variant: "destructive" });
      return;
    }
    const newLegend: Legend = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      era: customEra.trim() || "Unknown era",
      genre: "Custom",
      nationality: "International",
      colorWorld: customPalette.trim() || "Cinematic natural palette",
      lightingSignature: "Atmospheric cinematic light",
      cinematicMood: customMood.trim() || "Artistic and emotive",
      cameraStyle: "Medium cinematic shots",
      motionStyle: "Organic natural movement",
      symbolism: customSymbols.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 8),
      visualDNA: [customMood.trim() || "artistic", "cinematic"],
      palette: "#888888",
    };
    const updated = [...customLegends, newLegend];
    setCustomLegends(updated);
    localStorage.setItem(customLegendsKey, JSON.stringify(updated));
    setCustomName(""); setCustomEra(""); setCustomMood(""); setCustomPalette(""); setCustomSymbols("");
    setShowCustomForm(false);
    toast({ title: "Legend added", description: `${newLegend.name} is now in your library.` });
  }

  function handleDeleteCustom(id: string) {
    const updated = customLegends.filter((l) => l.id !== id);
    setCustomLegends(updated);
    localStorage.setItem(customLegendsKey, JSON.stringify(updated));
    if (selectedLegend?.id === id) setSelectedLegend(null);
  }

  const currentPrompt = prompts[activeTab] || "";

  return (
    <div className="min-h-screen bg-[#050a0f] text-[#00ffcc] font-mono p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 theme-glow-box p-4">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 border border-[#00ffcc] flex items-center justify-center">
            <Music className="w-5 h-5 text-[#ff00ff]" />
          </div>
          <div>
            <p className="text-[10px] text-[#00ffcc]/50 tracking-[0.3em]">PROMPTCOMPILERAI</p>
            <h1 className="text-2xl md:text-3xl font-bold tracking-wider">
              <span className="text-white">LYRIC</span>{" "}
              <span className="text-[#ff00ff] glitch-text">VISION</span>
            </h1>
          </div>
        </div>
        <p className="text-[#00ffcc]/60 text-xs mt-2 max-w-2xl">
          Transform legendary musicians' words and lyrics into cinematic AI prompts. Select a legend, paste a lyric, choose your output format — every prompt translates musical language into a living visual world.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-2 space-y-4">
          {/* Genre Filter + Search */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center gap-2 mb-3">
              <Search className="w-3 h-3 text-[#00ffcc]/50" />
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">LEGEND LIBRARY</span>
            </div>
            <div className="relative mb-3">
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search Marley, blues, 1960s, soul..."
                className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#00ffcc]/60 placeholder:text-[#00ffcc]/25"
              />
            </div>
            <div className="flex flex-wrap gap-1 mb-4">
              {["ALL", "Jazz", "Soul", "Hip-Hop", "Rock", "Reggae", "Blues", "Country"].map((g) => (
                <button
                  key={g}
                  onClick={() => setGenreFilter(g)}
                  className={cn(
                    "px-2 py-1 text-[9px] tracking-wider border transition-all",
                    genreFilter === g
                      ? "bg-[#ff00ff] border-[#ff00ff] text-black font-bold"
                      : "border-[#00ffcc]/25 text-[#00ffcc]/60 hover:border-[#00ffcc]/60",
                  )}
                >
                  {g}
                </button>
              ))}
            </div>

            {/* Legend Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {filteredLegends.map((legend) => (
                <button
                  key={legend.id}
                  onClick={() => setSelectedLegend(legend)}
                  className={cn(
                    "p-3 border text-left transition-all group",
                    selectedLegend?.id === legend.id
                      ? "border-[#ff00ff] bg-[#ff00ff]/10"
                      : "border-[#00ffcc]/20 hover:border-[#00ffcc]/50 bg-black/30",
                  )}
                >
                  <div className="flex items-start justify-between mb-1">
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0 mt-0.5"
                      style={{ backgroundColor: legend.palette.split(",")[0] || "#888" }}
                    />
                    {legend.id.startsWith("custom") && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteCustom(legend.id); }}
                        className="text-[#00ffcc]/30 hover:text-red-400 text-[8px]"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                  <p className={cn(
                    "text-[10px] font-bold leading-tight mb-1",
                    selectedLegend?.id === legend.id ? "text-[#ff00ff]" : "text-[#00ffcc]",
                  )}>
                    {legend.name}
                  </p>
                  <p className="text-[8px] text-[#00ffcc]/40 leading-tight">{legend.era}</p>
                  <p className="text-[8px] text-[#00ffcc]/30 leading-tight truncate">{legend.genre.split(" / ")[0]}</p>
                  {selectedLegend?.id === legend.id && (
                    <div className="mt-1">
                      <Check className="w-2.5 h-2.5 text-[#ff00ff]" />
                    </div>
                  )}
                </button>
              ))}
            </div>

            {filteredLegends.length === 0 && (
              <p className="text-[#00ffcc]/30 text-xs text-center py-4">No legends match your filter.</p>
            )}
          </div>

          {/* Selected Legend DNA */}
          {selectedLegend && (
            <div className="theme-glow-box p-4 border-l-2 border-[#ff00ff]">
              <p className="text-[10px] tracking-[0.25em] text-[#ff00ff] mb-2">VISUAL DNA — {selectedLegend.name.toUpperCase()}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px]">
                <div>
                  <p className="text-[#00ffcc]/40 text-[9px] mb-0.5">COLOR WORLD</p>
                  <p className="text-[#00ffcc]/80">{selectedLegend.colorWorld}</p>
                </div>
                <div>
                  <p className="text-[#00ffcc]/40 text-[9px] mb-0.5">CINEMATIC MOOD</p>
                  <p className="text-[#00ffcc]/80">{selectedLegend.cinematicMood}</p>
                </div>
                <div>
                  <p className="text-[#00ffcc]/40 text-[9px] mb-0.5">LIGHTING SIGNATURE</p>
                  <p className="text-[#00ffcc]/80">{selectedLegend.lightingSignature}</p>
                </div>
                <div>
                  <p className="text-[#00ffcc]/40 text-[9px] mb-0.5">CAMERA STYLE</p>
                  <p className="text-[#00ffcc]/80">{selectedLegend.cameraStyle}</p>
                </div>
                <div className="md:col-span-2">
                  <p className="text-[#00ffcc]/40 text-[9px] mb-1">SYMBOLIC LANGUAGE</p>
                  <div className="flex flex-wrap gap-1">
                    {selectedLegend.symbolism.map((s) => (
                      <span key={s} className="px-1.5 py-0.5 bg-[#ff00ff]/10 border border-[#ff00ff]/30 text-[8px] text-[#ff00ff]">
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Visual Reference Pack */}
          {selectedLegend && REFERENCE_PACKS[selectedLegend.id] && (
            <div className="theme-glow-box p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Search className="w-3 h-3 text-[#00ffcc]/50" />
                  <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">VISUAL REFERENCE PACK</span>
                  <span className="text-[8px] text-[#ff00ff]/60 border border-[#ff00ff]/30 px-1">--sref READY</span>
                </div>
                <button
                  onClick={() => setShowRefPack(!showRefPack)}
                  className="text-[9px] text-[#ff00ff] hover:underline"
                >
                  {showRefPack ? "HIDE" : "EXPAND"}
                </button>
              </div>

              {!showRefPack && (
                <p className="text-[9px] text-[#00ffcc]/30">
                  Photographers, films, art movements, and image search queries to find <span className="text-[#ff00ff]/60">--sref</span> URLs for Midjourney — all curated to {selectedLegend.name}'s visual world.
                </p>
              )}

              {showRefPack && (() => {
                const pack = REFERENCE_PACKS[selectedLegend.id];
                return (
                  <div className="space-y-4">
                    {/* Photographers */}
                    <div>
                      <p className="text-[9px] text-[#00ffcc]/40 tracking-wider mb-2">PHOTOGRAPHERS — paste their name into Google Images or Pinterest</p>
                      <div className="grid grid-cols-2 gap-1">
                        {pack.photographers.map((p) => (
                          <button
                            key={p}
                            onClick={() => handleCopy("ref-" + p, p)}
                            className="flex items-center justify-between px-2 py-1.5 bg-black/40 border border-[#00ffcc]/15 hover:border-[#ff00ff]/40 text-[9px] text-[#00ffcc]/60 hover:text-[#ff00ff] transition-all group text-left"
                          >
                            <span className="truncate">{p}</span>
                            {copiedKey === "ref-" + p ? (
                              <Check className="w-2 h-2 text-[#ff00ff] flex-shrink-0" />
                            ) : (
                              <Copy className="w-2 h-2 opacity-0 group-hover:opacity-100 flex-shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Films */}
                    <div>
                      <p className="text-[9px] text-[#00ffcc]/40 tracking-wider mb-2">REFERENCE FILMS — find stills for --sref</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
                        {pack.films.map((f) => (
                          <button
                            key={f}
                            onClick={() => handleCopy("ref-" + f, `"${f}" film still cinematic`)}
                            className="flex items-center justify-between px-2 py-1.5 bg-black/40 border border-[#00ffcc]/15 hover:border-[#ff00ff]/40 text-[9px] text-[#00ffcc]/60 hover:text-[#ff00ff] transition-all group text-left"
                          >
                            <span className="truncate">{f}</span>
                            {copiedKey === "ref-" + f ? (
                              <Check className="w-2 h-2 text-[#ff00ff] flex-shrink-0" />
                            ) : (
                              <Copy className="w-2 h-2 opacity-0 group-hover:opacity-100 flex-shrink-0" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Art Movements */}
                    <div>
                      <p className="text-[9px] text-[#00ffcc]/40 tracking-wider mb-2">ART MOVEMENTS</p>
                      <div className="flex flex-wrap gap-1">
                        {pack.artMovements.map((a) => (
                          <span key={a} className="px-2 py-1 bg-[#ff00ff]/10 border border-[#ff00ff]/25 text-[8px] text-[#ff00ff]/70">
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Search Queries — the core sref tool */}
                    <div>
                      <p className="text-[9px] text-[#00ffcc]/40 tracking-wider mb-1">IMAGE SEARCH QUERIES FOR --sref</p>
                      <p className="text-[8px] text-[#00ffcc]/25 mb-2">{pack.srefNote}</p>
                      <div className="space-y-1">
                        {pack.searchQueries.map((q, i) => (
                          <button
                            key={i}
                            onClick={() => handleCopy("query-" + i, q)}
                            className="w-full flex items-center justify-between px-2 py-2 bg-black/50 border border-[#00ffcc]/10 hover:border-[#ff00ff]/50 hover:bg-[#ff00ff]/5 text-left group transition-all"
                          >
                            <span className="text-[9px] text-[#00ffcc]/60 group-hover:text-[#ff00ff] italic">"{q}"</span>
                            {copiedKey === "query-" + i ? (
                              <Check className="w-2.5 h-2.5 text-[#ff00ff] flex-shrink-0 ml-2" />
                            ) : (
                              <Copy className="w-2.5 h-2.5 text-[#00ffcc]/25 group-hover:text-[#ff00ff] flex-shrink-0 ml-2 opacity-0 group-hover:opacity-100" />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* Lyric Input */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-3 h-3 text-[#ff00ff]" />
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">LYRIC / WORDS INPUT</span>
              <span className="ml-auto text-[9px] text-[#00ffcc]/30">{lyricInput.length} chars</span>
            </div>
            <textarea
              value={lyricInput}
              onChange={(e) => setLyricInput(e.target.value)}
              placeholder='Paste a lyric, phrase, or verse — e.g. "No woman no cry" / "Every breath you take" / "Swimming pools, drank"'
              rows={4}
              className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#ff00ff]/60 placeholder:text-[#00ffcc]/20 resize-none"
            />
            {selectedLegend && lyricInput.trim().length > 0 && (
              <div className="mt-2 p-2 bg-black/40 border border-[#00ffcc]/10">
                <p className="text-[9px] text-[#00ffcc]/40 mb-1">SCENE TRANSLATION PREVIEW</p>
                <p className="text-[9px] text-[#00ffcc]/60 italic">
                  "{lyricInput.slice(0, 80)}{lyricInput.length > 80 ? "..." : ""}" →{" "}
                  {selectedLegend.cinematicMood.split(",")[0]},{" "}
                  {selectedLegend.lightingSignature.split(",")[0]},{" "}
                  {selectedLegend.symbolism[0]} symbolism
                </p>
              </div>
            )}
          </div>

          {/* Storyboard Mode */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clapperboard className="w-3 h-3 text-[#ff00ff]" />
                <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">LYRIC BREAKDOWN — STORYBOARD MODE</span>
              </div>
              <button
                onClick={() => setStoryboardMode(!storyboardMode)}
                className={cn(
                  "px-3 py-1 text-[9px] tracking-wider border transition-all font-bold",
                  storyboardMode
                    ? "bg-[#ff00ff] border-[#ff00ff] text-black"
                    : "border-[#ff00ff]/40 text-[#ff00ff]/60 hover:border-[#ff00ff]",
                )}
              >
                {storyboardMode ? "ON" : "OFF"}
              </button>
            </div>

            {!storyboardMode && (
              <p className="text-[9px] text-[#00ffcc]/30">
                Paste a verse with multiple lines — activate to split each line into its own cinematic scene with a unique camera, lighting, and symbol treatment.
              </p>
            )}

            {storyboardMode && (
              <div>
                {/* Model selector */}
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-[9px] text-[#00ffcc]/40">STORYBOARD MODEL:</span>
                  {(["midjourney", "runway"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setStoryboardModel(m)}
                      className={cn(
                        "px-2 py-1 text-[9px] tracking-wider border transition-all",
                        storyboardModel === m
                          ? "bg-[#ff00ff] border-[#ff00ff] text-black font-bold"
                          : "border-[#00ffcc]/25 text-[#00ffcc]/50 hover:border-[#00ffcc]/60",
                      )}
                    >
                      {m === "midjourney" ? "MIDJOURNEY STILLS" : "RUNWAY VIDEO"}
                    </button>
                  ))}
                </div>

                {storyboardScenes.length === 0 && (
                  <div className="text-center py-6 border border-[#00ffcc]/10 bg-black/30">
                    <Clapperboard className="w-6 h-6 text-[#00ffcc]/20 mx-auto mb-2" />
                    <p className="text-[9px] text-[#00ffcc]/30">
                      {!selectedLegend
                        ? "Select a legend first."
                        : "Paste multiple lyric lines — each line becomes a separate scene."}
                    </p>
                    <p className="text-[8px] text-[#00ffcc]/20 mt-1">Separate scenes with a new line or a "/" character.</p>
                  </div>
                )}

                {storyboardScenes.length > 0 && (
                  <div>
                    {/* Header actions */}
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[9px] text-[#00ffcc]/50">
                        {storyboardScenes.length} SCENE{storyboardScenes.length !== 1 ? "S" : ""} GENERATED
                        {selectedLegend && <span className="text-[#ff00ff]"> — {selectedLegend.name.toUpperCase()}</span>}
                      </span>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCopyFullStoryboard}
                          className="flex items-center gap-1 px-2 py-1 border border-[#00ffcc]/25 hover:border-[#ff00ff] text-[9px] text-[#00ffcc]/50 hover:text-[#ff00ff] transition-all"
                        >
                          {copiedKey === "storyboard-all" ? (
                            <Check className="w-2.5 h-2.5" />
                          ) : (
                            <Copy className="w-2.5 h-2.5" />
                          )}
                          COPY ALL
                        </button>
                        <button
                          onClick={handleExportStoryboard}
                          className="flex items-center gap-1 px-2 py-1 border border-[#00ffcc]/25 hover:border-[#ff00ff] text-[9px] text-[#00ffcc]/50 hover:text-[#ff00ff] transition-all"
                        >
                          <Download className="w-2.5 h-2.5" />
                          EXPORT .TXT
                        </button>
                      </div>
                    </div>

                    {/* Scene cards */}
                    <div className="space-y-2">
                      {storyboardScenes.map((scene) => (
                        <div
                          key={scene.index}
                          className={cn(
                            "border transition-all",
                            expandedScene === scene.index
                              ? "border-[#ff00ff]/60 bg-[#ff00ff]/5"
                              : "border-[#00ffcc]/15 bg-black/30 hover:border-[#00ffcc]/35",
                          )}
                        >
                          {/* Scene header */}
                          <button
                            onClick={() => setExpandedScene(expandedScene === scene.index ? null : scene.index)}
                            className="w-full flex items-center gap-3 p-3 text-left"
                          >
                            <div className="flex-shrink-0 w-7 h-7 border border-[#ff00ff]/50 bg-[#ff00ff]/10 flex items-center justify-center">
                              <span className="text-[9px] font-bold text-[#ff00ff]">{scene.index}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className={cn(
                                  "text-[8px] tracking-wider font-bold px-1",
                                  "bg-[#ff00ff]/15 text-[#ff00ff]",
                                )}>
                                  {scene.sceneType}
                                </span>
                                <span className="text-[8px] text-[#00ffcc]/30">{scene.camera}</span>
                              </div>
                              <p className="text-[9px] text-[#00ffcc]/70 truncate italic">"{scene.line}"</p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleCopy(`scene-${scene.index}`, scene.prompt);
                                }}
                                className="p-1 border border-[#00ffcc]/20 hover:border-[#ff00ff] transition-all"
                              >
                                {copiedKey === `scene-${scene.index}` ? (
                                  <Check className="w-2.5 h-2.5 text-[#ff00ff]" />
                                ) : (
                                  <Copy className="w-2.5 h-2.5 text-[#00ffcc]/40" />
                                )}
                              </button>
                              {expandedScene === scene.index ? (
                                <ChevronUp className="w-3 h-3 text-[#00ffcc]/40" />
                              ) : (
                                <ChevronDown className="w-3 h-3 text-[#00ffcc]/40" />
                              )}
                            </div>
                          </button>

                          {/* Expanded scene details */}
                          {expandedScene === scene.index && (
                            <div className="px-3 pb-3 border-t border-[#00ffcc]/10">
                              <div className="grid grid-cols-3 gap-2 my-2">
                                {[
                                  ["CAMERA", scene.camera],
                                  ["LIGHTING", scene.lighting],
                                  ["SYMBOL", scene.symbol],
                                ].map(([k, v]) => (
                                  <div key={k} className="bg-black/40 border border-[#00ffcc]/10 px-2 py-1.5">
                                    <p className="text-[7px] text-[#00ffcc]/30 tracking-wider">{k}</p>
                                    <p className="text-[8px] text-[#00ffcc]/70 leading-tight">{v}</p>
                                  </div>
                                ))}
                              </div>
                              <pre className="bg-black/60 border border-[#00ffcc]/10 p-2 text-[8px] text-[#00ffcc]/60 whitespace-pre-wrap break-words leading-relaxed max-h-40 overflow-y-auto">
                                {scene.prompt}
                              </pre>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Output Type */}
          <div className="theme-glow-box p-4">
            <p className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70 mb-3">OUTPUT TYPE</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {OUTPUT_TYPES.map((ot) => (
                <button
                  key={ot.id}
                  onClick={() => setOutputType(ot.id)}
                  className={cn(
                    "p-3 border text-left transition-all",
                    outputType === ot.id
                      ? "border-[#ff00ff] bg-[#ff00ff]/10"
                      : "border-[#00ffcc]/20 hover:border-[#00ffcc]/50",
                  )}
                >
                  <p className={cn(
                    "text-[10px] font-bold mb-1",
                    outputType === ot.id ? "text-[#ff00ff]" : "text-[#00ffcc]",
                  )}>
                    {ot.label}
                  </p>
                  <p className="text-[8px] text-[#00ffcc]/40 leading-tight">{ot.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Scene Controls */}
          <div className="theme-glow-box p-4">
            <p className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70 mb-3">SCENE DIRECTION</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] text-[#00ffcc]/40 mb-1 tracking-wider">CAMERA MOVEMENT</p>
                <select
                  value={camera}
                  onChange={(e) => setCamera(e.target.value)}
                  className="w-full bg-black/60 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none focus:border-[#00ffcc]/60"
                >
                  {CAMERA_MOVES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <p className="text-[9px] text-[#00ffcc]/40 mb-1 tracking-wider">LIGHTING STYLE</p>
                <select
                  value={lighting}
                  onChange={(e) => setLighting(e.target.value)}
                  className="w-full bg-black/60 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none focus:border-[#00ffcc]/60"
                >
                  {LIGHTING_STYLES.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <p className="text-[9px] text-[#00ffcc]/40 mb-1 tracking-wider">COLOR GRADE</p>
                <select
                  value={colorGrade}
                  onChange={(e) => setColorGrade(e.target.value)}
                  className="w-full bg-black/60 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none focus:border-[#00ffcc]/60"
                >
                  {COLOR_GRADES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <p className="text-[9px] text-[#00ffcc]/40 mb-1 tracking-wider">MOTION STYLE</p>
                <select
                  value={motionStyle}
                  onChange={(e) => setMotionStyle(e.target.value)}
                  className="w-full bg-black/60 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none focus:border-[#00ffcc]/60"
                >
                  {MOTION_STYLES.map((m) => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="md:col-span-2">
                <p className="text-[9px] text-[#00ffcc]/40 mb-2 tracking-wider">
                  REALISM SCALE — <span className="text-[#ff00ff]">{REALISM_SCALE[realism]}</span>
                </p>
                <div className="flex gap-1">
                  {REALISM_SCALE.map((r, i) => (
                    <button
                      key={r}
                      onClick={() => setRealism(i)}
                      className={cn(
                        "flex-1 py-1.5 text-[8px] border transition-all",
                        realism === i
                          ? "border-[#ff00ff] bg-[#ff00ff]/15 text-[#ff00ff] font-bold"
                          : "border-[#00ffcc]/15 text-[#00ffcc]/40 hover:border-[#00ffcc]/40",
                      )}
                    >
                      {r.split(" ")[0]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Identity Block */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center gap-2 mb-2">
              <Film className="w-3 h-3 text-[#00ffcc]/50" />
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">SUBJECT IDENTITY (OPTIONAL)</span>
            </div>
            <input
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              placeholder="Describe subject to preserve — e.g. 'South Asian woman, 30s, natural hair, sharp jawline'"
              className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-3 py-2 outline-none focus:border-[#00ffcc]/60 placeholder:text-[#00ffcc]/20"
            />
            <p className="text-[8px] text-[#00ffcc]/30 mt-1">
              When provided, all prompts include a strict identity-preservation block to keep your subject consistent.
            </p>
          </div>

          {/* Generated Prompts */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Wand2 className="w-3 h-3 text-[#ff00ff]" />
                <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">GENERATED PROMPT</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleRandomize}
                  className="flex items-center gap-1 px-2 py-1 border border-[#00ffcc]/25 hover:border-[#00ffcc] text-[9px] text-[#00ffcc]/60 hover:text-[#00ffcc] transition-all"
                >
                  <Shuffle className="w-2.5 h-2.5" />
                  RANDOMIZE
                </button>
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1 px-2 py-1 border border-[#00ffcc]/25 hover:border-[#ff00ff] text-[9px] text-[#00ffcc]/60 hover:text-[#ff00ff] transition-all"
                >
                  <Save className="w-2.5 h-2.5" />
                  SAVE
                </button>
              </div>
            </div>

            {/* Model Tabs */}
            <div className="flex gap-1 mb-3 flex-wrap">
              {activeTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={cn(
                    "px-2 py-1 text-[9px] tracking-wider border transition-all",
                    activeTab === tab.key
                      ? "bg-[#ff00ff] border-[#ff00ff] text-black font-bold"
                      : "border-[#00ffcc]/25 text-[#00ffcc]/50 hover:border-[#00ffcc]/60",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {selectedLegend ? (
              <div className="relative">
                <pre className="bg-black/60 border border-[#00ffcc]/15 p-3 text-[9px] text-[#00ffcc]/70 whitespace-pre-wrap break-words leading-relaxed max-h-56 overflow-y-auto">
                  {currentPrompt}
                </pre>
                <button
                  onClick={() => handleCopy(activeTab, currentPrompt)}
                  className="absolute top-2 right-2 p-1.5 border border-[#00ffcc]/25 hover:border-[#ff00ff] bg-black/60 transition-all"
                >
                  {copiedKey === activeTab ? (
                    <Check className="w-3 h-3 text-[#ff00ff]" />
                  ) : (
                    <Copy className="w-3 h-3 text-[#00ffcc]/50" />
                  )}
                </button>
              </div>
            ) : (
              <div className="bg-black/30 border border-[#00ffcc]/10 p-6 text-center">
                <Music className="w-6 h-6 text-[#00ffcc]/20 mx-auto mb-2" />
                <p className="text-[#00ffcc]/30 text-xs">Select a legend to generate your visual prompt.</p>
              </div>
            )}
          </div>

          {/* Custom Legend Creator */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">CUSTOM LEGEND</span>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-[#00ffcc]/30 dw-bracket">LOCAL ONLY</span>
                <span className="text-[9px] text-[#00ffcc]/30">{customLegends.length}/{maxCustomLegends}</span>
                <button
                  onClick={() => setShowCustomForm(!showCustomForm)}
                  className="text-[9px] text-[#ff00ff] hover:underline"
                >
                  {showCustomForm ? "CLOSE" : "+ ADD"}
                </button>
              </div>
            </div>
            {showCustomForm && (
              <div className="space-y-2">
                <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="Artist name *" className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none" />
                <input value={customEra} onChange={(e) => setCustomEra(e.target.value)} placeholder="Era — e.g. 1980s" className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none" />
                <input value={customMood} onChange={(e) => setCustomMood(e.target.value)} placeholder="Cinematic mood / visual identity" className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none" />
                <input value={customPalette} onChange={(e) => setCustomPalette(e.target.value)} placeholder="Color world — e.g. deep blues, neon pink" className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none" />
                <input value={customSymbols} onChange={(e) => setCustomSymbols(e.target.value)} placeholder="Symbols (comma-separated) — e.g. rose, guitar, fire" className="w-full bg-black/40 border border-[#00ffcc]/20 text-[#00ffcc] text-xs px-2 py-1.5 outline-none" />
                <button onClick={handleAddCustomLegend} className="w-full py-1.5 bg-[#ff00ff]/20 border border-[#ff00ff]/60 text-[#ff00ff] text-xs hover:bg-[#ff00ff]/30 transition-all">
                  ADD TO LIBRARY
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-4">
          {/* Quality Score */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center gap-2 mb-3">
              <Check className="w-3 h-3 text-[#00ffcc]" />
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">QUALITY SCORE</span>
            </div>
            <div className="flex items-end justify-between mb-1">
              <span className={cn(
                "text-sm font-bold tracking-wider",
                qualityScore.tone === "good" ? "text-[#00ffcc]" : qualityScore.tone === "warn" ? "text-yellow-400" : "text-red-400",
              )}>
                {qualityScore.label}
              </span>
              <span className="text-2xl font-bold text-white">
                {qualityScore.score}<span className="text-xs text-[#00ffcc]/40">/100</span>
              </span>
            </div>
            <div className="w-full h-1.5 bg-black/60 border border-[#00ffcc]/10 mb-3">
              <div
                className={cn(
                  "h-full transition-all duration-700",
                  qualityScore.tone === "good" ? "bg-[#00ffcc]" : qualityScore.tone === "warn" ? "bg-yellow-400" : "bg-red-500",
                )}
                style={{ width: `${qualityScore.score}%` }}
              />
            </div>
            <div className="space-y-1">
              {qualityScore.notes.map((note, i) => (
                <p key={i} className="text-[9px] text-[#00ffcc]/50 leading-snug">· {note}</p>
              ))}
            </div>
          </div>

          {/* Current Selection */}
          {selectedLegend && (
            <div className="theme-glow-box p-4">
              <p className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70 mb-3">CURRENT SELECTION</p>
              <div className="grid grid-cols-2 gap-2 text-[9px]">
                {[
                  ["LEGEND", selectedLegend.name],
                  ["ERA", selectedLegend.era],
                  ["GENRE", selectedLegend.genre.split(" / ")[0]],
                  ["OUTPUT", outputType.toUpperCase()],
                  ["CAMERA", camera.split(" ").slice(0, 2).join(" ")],
                  ["LIGHTING", lighting.split(" ").slice(0, 2).join(" ")],
                  ["GRADE", colorGrade.split("(")[0].trim()],
                  ["REALISM", REALISM_SCALE[realism].split(" ")[0]],
                ].map(([k, v]) => (
                  <div key={k} className="bg-black/30 border border-[#00ffcc]/10 p-2">
                    <p className="text-[#00ffcc]/35 text-[8px]">{k}</p>
                    <p className="text-[#00ffcc]/80 font-bold truncate">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* All Prompts Quick Copy */}
          {selectedLegend && (
            <div className="theme-glow-box p-4">
              <p className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70 mb-3">ALL PROMPTS</p>
              <div className="space-y-1.5">
                {activeTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => handleCopy(tab.key + "-sidebar", prompts[tab.key] || "")}
                    className="w-full flex items-center justify-between px-2 py-1.5 border border-[#00ffcc]/15 hover:border-[#ff00ff]/50 text-[9px] text-[#00ffcc]/50 hover:text-[#ff00ff] transition-all group"
                  >
                    <span>{tab.label}</span>
                    {copiedKey === tab.key + "-sidebar" ? (
                      <Check className="w-2.5 h-2.5 text-[#ff00ff]" />
                    ) : (
                      <Copy className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Saved Prompts */}
          <div className="theme-glow-box p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-3 h-3 text-[#00ffcc]/50" />
              <span className="text-[10px] tracking-[0.25em] text-[#00ffcc]/70">SAVED PROMPTS</span>
              <span className="ml-auto text-[9px] text-[#00ffcc]/30">{savedPrompts.length}/{maxSavedPrompts}</span>
            </div>
            {savedPrompts.length === 0 ? (
              <p className="text-[#00ffcc]/25 text-[9px] text-center py-3">No saved prompts yet.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {savedPrompts.map((p) => (
                  <div key={p.id} className="bg-black/30 border border-[#00ffcc]/10 p-2 group">
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-[9px] text-[#ff00ff]/80 font-bold">{p.label}</p>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleCopy("saved-" + p.id, p.prompt)}>
                          {copiedKey === "saved-" + p.id ? (
                            <Check className="w-2.5 h-2.5 text-[#ff00ff]" />
                          ) : (
                            <Copy className="w-2.5 h-2.5 text-[#00ffcc]/40 hover:text-[#00ffcc]" />
                          )}
                        </button>
                        <button onClick={() => handleDeleteSaved(p.id)}>
                          <Trash2 className="w-2.5 h-2.5 text-[#00ffcc]/30 hover:text-red-400" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[8px] text-[#00ffcc]/40 italic truncate">"{p.lyric}"</p>
                    <p className="text-[8px] text-[#00ffcc]/25">{p.outputType.toUpperCase()} · {new Date(p.createdAt).toLocaleDateString()}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
