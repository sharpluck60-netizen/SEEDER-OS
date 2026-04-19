import { useEffect, useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Clock,
  Copy,
  Cpu,
  Eye,
  Film,
  Lock,
  Mic,
  Plus,
  Save,
  Search,
  Shuffle,
  Trash2,
  Unlock,
  UserCircle,
  Wand2,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

type DP = {
  id: string;
  name: string;
  era: string;
  nationality: string;
  iconicFilms: string[];
  lensSignature: string;
  lightingPhilosophy: string;
  colorSignature: string;
  movementStyle: string;
  compositionalRules: string[];
  keyTechniques: string[];
  moodWords: string[];
};

type SavedPrompt = {
  id: string;
  dpId: string;
  scene: string;
  genre: string;
  model: string;
  label: string;
  createdAt: string;
  prompt: string;
};

type SequenceScene = {
  id: string;
  sceneType: string;
  description: string;
};

type LockedWorld = {
  dp: DP;
  genre: string;
  location: string;
  timeOfDay: string;
  aspectRatio: string;
  identity: string;
};

type QualityScore = {
  score: number;
  label: string;
  tone: "good" | "warn" | "risk";
  notes: string[];
};

type DOPShot = {
  number: number;
  setup: string;
  purpose: string;
  frame: string;
  lens: string;
  movement: string;
  lighting: string;
  focus: string;
  continuity: string;
};

type CharacterRole = "protagonist" | "antagonist" | "supporting" | "narrator";

type Character = {
  id: string;
  name: string;
  role: CharacterRole;
  appearance: string;
  wardrobe: string;
  voiceTone: string;
  voiceAccent: string;
  voicePace: string;
  voiceTimbre: string;
  speechPatterns: string;
  notes: string;
};

type DialogueLine = {
  id: string;
  characterId: string;
  text: string;
  direction: string;
};

const promptHistoryKey = "cinematographer-studio-history";
const customDPsKey = "cinematographer-studio-custom-dps";
const directorHandoffKey = "director-lab-dop-handoff";
const productionBoardKey = "movie-production-board-scenes";
const characterBibleKey = "niche-seeder-character-bible";
const dialogueKey = "niche-seeder-scene-dialogue";
const maxSavedPrompts = 12;
const maxCustomDPs = 15;

const DPS: DP[] = [
  {
    id: "deakins",
    name: "Roger Deakins",
    era: "1990s–present",
    nationality: "British",
    iconicFilms: ["Blade Runner 2049", "1917", "Skyfall", "No Country for Old Men", "The Shawshank Redemption"],
    lensSignature: "65mm large format, Panavision Ultra Vista anamorphic, minimal zoom — prime lenses only",
    lightingPhilosophy: "Motivated natural light sources. No artificial fill. Practical lights motivated by the scene itself. Single dominant key source.",
    colorSignature: "Warm amber interiors vs cold blue-grey exteriors. Teal and orange restrained. Muted desaturated shadows with glowing highlights.",
    movementStyle: "Deliberate, purposeful camera movement. Long takes. Slow creeping dolly moves. Camera earns its motion.",
    compositionalRules: [
      "Horizon rule — horizon placed with extreme precision",
      "Wide establishing then slow compression into subject",
      "Negative space used as emotional weight",
      "Practical light sources always visible in frame",
    ],
    keyTechniques: ["Light from one source only", "Deep focus with shallow highlight fall-off", "Day-for-night realism", "Silhouette against textured sky"],
    moodWords: ["Austere", "Luminous", "Contemplative", "Desolate beauty", "Restrained grandeur"],
  },
  {
    id: "lubezki",
    name: "Emmanuel Lubezki",
    era: "1990s–present",
    nationality: "Mexican",
    iconicFilms: ["The Revenant", "Gravity", "Children of Men", "The Tree of Life", "Birdman"],
    lensSignature: "Ultra-wide angle (14–21mm), Zeiss Master Primes, 1.33x squeeze — fish-eye intimacy",
    lightingPhilosophy: "Natural light only. No artificial lighting whatsoever on The Revenant and Tree of Life. Chase the sun. Magic hour is a philosophy, not a technique.",
    colorSignature: "Golden hour warmth against deep shadow. No color correction — raw earth tones. Organic imperfect light shifts.",
    movementStyle: "Unbroken circular camera motion. Characters orbit the camera. 12-minute single takes. Camera breathes with subjects.",
    compositionalRules: [
      "Subject at edge of frame, not center",
      "Ground level — camera always below eye line",
      "Sky always present — earth and heaven in same frame",
      "Lens flares accepted, never corrected",
    ],
    keyTechniques: ["Magic hour only", "Handheld breathing camera", "360-degree choreography", "Breaking the 180-degree rule intentionally"],
    moodWords: ["Immersive", "Visceral", "Cosmic", "Raw survival", "Transcendent"],
  },
  {
    id: "willis",
    name: "Gordon Willis",
    era: "1970s–1990s",
    nationality: "American",
    iconicFilms: ["The Godfather", "The Godfather Part II", "Manhattan", "Annie Hall", "Klute"],
    lensSignature: "Cooke S4 lenses, slow stocks pushed to grain, Panavision — never modernised his kit",
    lightingPhilosophy: "Deliberate underexposure. Eyes in shadow — faces half-lit or completely dark. Ceiling light sources. The Prince of Darkness refused to light anyone's eyes.",
    colorSignature: "Deep amber-brown interior warmth against near-black shadow. High contrast. No mid-tones. Rich mahogany and darkness.",
    movementStyle: "Absolutely still camera. No movement unless absolutely necessary. Locked-off compositions of pure geometry.",
    compositionalRules: [
      "Top-light only — no eye lights",
      "Symmetrical architectural framing",
      "Characters placed dead-center or extreme edge",
      "Extreme underexposure — shadows are never filled",
    ],
    keyTechniques: ["Extreme top-lighting", "T-stop pushed to the limit", "One-source lighting", "Faces in silhouette as power statement"],
    moodWords: ["Shadowy authority", "Operatic darkness", "Masculine weight", "Moral ambiguity", "Power"],
  },
  {
    id: "hall",
    name: "Conrad L. Hall",
    era: "1960s–2000s",
    nationality: "American",
    iconicFilms: ["American Beauty", "Road to Perdition", "Butch Cassidy and the Sundance Kid", "In Cold Blood"],
    lensSignature: "Anamorphic widescreen, long lenses 85–135mm for compression, vintage Panavision glass",
    lightingPhilosophy: "Light as emotional language. Lens flare used deliberately as joy or pain. Diffused beauty through silk. Backlit subjects at golden hour.",
    colorSignature: "Warm amber beauty shots. Rose petals and suburban surrealism. Desaturated flashbacks. Poetic color.",
    movementStyle: "Graceful floating camera. Crane shots used as punctuation. Slow zooms as revelation.",
    compositionalRules: [
      "Subject always backlit for emotional glow",
      "Lens flare used as narrative moment",
      "Beauty frame — even ugliness made beautiful",
      "Slow reveal from extreme close-up to wide",
    ],
    keyTechniques: ["Deliberate lens flare", "Diffusion filters on close-ups", "Backlight as emotional truth", "High-contrast beauty lighting"],
    moodWords: ["Poetic melancholy", "Suburban surrealism", "Warm nostalgia", "Tragic beauty", "Luminous grief"],
  },
  {
    id: "doyle",
    name: "Christopher Doyle",
    era: "1990s–2010s",
    nationality: "Australian (Hong Kong-based)",
    iconicFilms: ["In the Mood for Love", "Hero", "Chungking Express", "Happy Together", "2046"],
    lensSignature: "Handheld 16mm and Super 35, extreme telephoto compression, wide-angle distortion — mixed formats deliberately",
    lightingPhilosophy: "Neon-soaked available light. Practical street lights and neon signs. Never correct the color — let it bleed. Rain always welcome.",
    colorSignature: "Saturated crimson, emerald, gold — Asian urban palette. Neon reflection on wet pavement. Deep shadow with jewel-tone pops of color.",
    movementStyle: "Frenetic handheld. Frame breaking deliberately. Slow motion as longing. Speed ramping within scenes.",
    compositionalRules: [
      "Extreme close-ups of textures — fabric, skin, food",
      "Mirror reflections as narrative doubling",
      "Negative space in crowd scenes",
      "Subject in background, object in foreground",
    ],
    keyTechniques: ["Step printing for slow motion", "Neon color bleed", "Handheld urban intimacy", "Anamorphic squeeze on wide shots"],
    moodWords: ["Longing", "Urban isolation", "Saturated desire", "Temporal dislocation", "Sensory overload"],
  },
  {
    id: "kaminski",
    name: "Janusz Kaminski",
    era: "1990s–present",
    nationality: "Polish-American",
    iconicFilms: ["Schindler's List", "Saving Private Ryan", "Lincoln", "Munich", "The Fabelmans"],
    lensSignature: "Anamorphic Panavision, extreme high-speed film stocks for grain, bleach bypass processing",
    lightingPhilosophy: "Bleach bypass desaturation. Overexposed windows — burning white light. Documentary handheld war reality. Light as trauma.",
    colorSignature: "Desaturated near-monochrome with single color accent (the red coat). Cold grey-blue. Ash and smoke palette.",
    movementStyle: "Crash-zoom, whip pan, handheld war urgency. Camera violence mirrors subject violence.",
    compositionalRules: [
      "Window overexposure as hope or escape",
      "Handheld chaos for action",
      "Selective colour isolation",
      "Ground-level survival perspective",
    ],
    keyTechniques: ["Bleach bypass desaturation", "Overexposed practical windows", "High-speed film grain", "Rack focus during chaos"],
    moodWords: ["Documentary realism", "Historical weight", "Moral horror", "Survival", "Witness"],
  },
  {
    id: "storaro",
    name: "Vittorio Storaro",
    era: "1970s–2010s",
    nationality: "Italian",
    iconicFilms: ["Apocalypse Now", "The Conformist", "Reds", "Last Tango in Paris", "Dick Tracy"],
    lensSignature: "Panavision and Technicolor-era lenses, strong colour gels, 1.85:1 and 2.35:1 compositions",
    lightingPhilosophy: "Color as psychological and emotional narrative. Warm amber = life, power, passion. Cold blue = repression, death, alienation. Light is the story.",
    colorSignature: "Rich amber against deep blue. Burgundy and olive war palette. Primary color statements in Dick Tracy. Painterly Italian master references.",
    movementStyle: "Slow majestic crane and dolly. Camera reveals information. Architectural symmetry broken by character movement.",
    compositionalRules: [
      "Color temperature tells the emotional story",
      "Architectural geometry as political statement",
      "Warm/cool split within single frame",
      "Silhouette against colored light source",
    ],
    keyTechniques: ["Coloured gel lighting", "Warm/cool contrast within one scene", "Painterly composition from Renaissance masters", "Motivated color psychology"],
    moodWords: ["Operatic", "Painterly", "Political darkness", "Sensual", "Mythological"],
  },
  {
    id: "pfister",
    name: "Wally Pfister",
    era: "2000s–2010s",
    nationality: "American",
    iconicFilms: ["The Dark Knight", "Inception", "Batman Begins", "Memento", "The Prestige"],
    lensSignature: "IMAX 65mm and 15-perf film, Panavision anamorphic, practical location shooting at massive scale",
    lightingPhilosophy: "Practical-light maximalist. LED city lights, vehicular lights, explosion practical light. Never fake what you can achieve practically.",
    colorSignature: "Blue-tinted steel grey for urban chaos. Warm amber interiors as humanity. Desaturated night action. Steel, glass, concrete palette.",
    movementStyle: "Massive IMAX frames locked off. Helicopter aerial establishing shots. Handheld for psychological breakdown. Scale overwhelms subject.",
    compositionalRules: [
      "IMAX scale — always fill the frame with information",
      "City as character — architecture dominates",
      "Low angle hero shots against sky",
      "Reflection in glass and water surfaces",
    ],
    keyTechniques: ["IMAX practical grain", "City-scale practical lighting", "Aerial establishing", "Steel-blue colour grading"],
    moodWords: ["Urban grandeur", "Psychological pressure", "Industrial scale", "Controlled chaos", "Modern myth"],
  },
  {
    id: "young",
    name: "Bradford Young",
    era: "2010s–present",
    nationality: "American",
    iconicFilms: ["Arrival", "Selma", "A Most Violent Year", "Ain't Them Bodies Saints", "Solo: A Star Wars Story"],
    lensSignature: "Super 16 and 35mm film, 50mm T1.3 wide open, vintage Cooke lenses — always shooting wide open",
    lightingPhilosophy: "Underexposed, intimate, close. Light that reveals only what needs revealing. Darkness as safety and dignity. Anti-spectacle photography.",
    colorSignature: "Desaturated warm amber and cool shadow. Earthen deep skin tones rendered with absolute dignity. No colour correction that bleaches melanin.",
    movementStyle: "Still with subtle breathing. Handheld restraint. Camera waits — subjects come to it.",
    compositionalRules: [
      "Face in deep shadow — dignity through restraint",
      "Subject fills nearly entire frame — no negative space",
      "Available light only — windows, candles, street",
      "Skin tone as compositional anchor",
    ],
    keyTechniques: ["Extreme underexposure as choice", "Wide open aperture intimacy", "Film grain as texture", "Skin tone primacy"],
    moodWords: ["Intimate dignity", "Cultural specificity", "Quiet power", "Understated grief", "Presence"],
  },
  {
    id: "almendros",
    name: "Néstor Almendros",
    era: "1960s–1980s",
    nationality: "Spanish-Cuban",
    iconicFilms: ["Days of Heaven", "Sophie's Choice", "The Blue Lagoon", "My Night at Maud's", "Kramer vs. Kramer"],
    lensSignature: "Cooke Speed Panchros, natural light wide-angle, 1970s soft anamorphic — no modern optics",
    lightingPhilosophy: "Magic hour is the only hour. Days of Heaven shot almost entirely in the 23 minutes of dusk light. Nature is the gaffer.",
    colorSignature: "Impressionist golden-orange glow. Silhouettes against painted sky. Wheat field amber. Summer heat haze.",
    movementStyle: "Stationary camera watching. Tableau compositions. Camera as painting frame. Subjects move through still image.",
    compositionalRules: [
      "Always shooting into the light source",
      "Silhouette against sky as primary image",
      "Horizon as compositional anchor",
      "Time of day IS the shot",
    ],
    keyTechniques: ["Magic hour shooting only", "Practical natural diffusion", "Silhouette portrait", "Impressionist landscape composition"],
    moodWords: ["Pastoral transcendence", "Lost paradise", "Impressionist beauty", "Harvest melancholy", "Timeless"],
  },
  {
    id: "zsigmond",
    name: "Vilmos Zsigmond",
    era: "1970s–2000s",
    nationality: "Hungarian-American",
    iconicFilms: ["McCabe & Mrs. Miller", "The Deer Hunter", "Close Encounters of the Third Kind", "Heaven's Gate", "The Long Goodbye"],
    lensSignature: "Panavision anamorphic, pre-flashing technique, slow film stocks deliberately pushed",
    lightingPhilosophy: "Pre-flashing film to bring up shadow detail while maintaining highlight control. Fog and haze as atmospheric truth. Snow as light source.",
    colorSignature: "Desaturated frontier palette. Fog-diffused earth tones. Steel-grey winter light. Pre-flashed muted contrast.",
    movementStyle: "Slow zoom as creeping dread. Handheld frontier urgency. Camera inside action rather than observing.",
    compositionalRules: [
      "Fog and haze as compositional element",
      "Winter sky as white key light",
      "Long lens compression of landscape",
      "Environmental immersion over subject isolation",
    ],
    keyTechniques: ["Pre-flashing technique", "Fog machine atmosphere", "Anamorphic scope compression", "Desaturation through processing"],
    moodWords: ["Frontier melancholy", "American myth", "Atmospheric dread", "Working-class realism", "Epic loneliness"],
  },
  {
    id: "lubezki2",
    name: "Dariusz Wolski",
    era: "1990s–present",
    nationality: "Polish-American",
    iconicFilms: ["The Martian", "Prometheus", "Alien: Covenant", "Pirates of the Caribbean", "The Counselor"],
    lensSignature: "Panavision 65mm and anamorphic, Phantom Flex for high-speed, ALEXA large format",
    lightingPhilosophy: "Scale and environment as light source. Vast landscapes with single motivated source. Technology and nature as opposing forces of light.",
    colorSignature: "High-key clean sci-fi environments against warm dusty planetary surfaces. Orange vs teal with conviction. Clean whites and deep shadow.",
    movementStyle: "Majestic wide establishing pull-backs. Drone aerial into human scale. Slow deliberate reveals of scale.",
    compositionalRules: [
      "Human figure dwarfed by environment",
      "Clean geometric interior vs chaotic exterior",
      "Warm horizon against cold sky",
      "Scale established before intimacy",
    ],
    keyTechniques: ["Large format wide angle", "Environmental scale lighting", "High-speed phantom sequences", "Orange-teal contrast"],
    moodWords: ["Monumental", "Scientific wonder", "Hostile beauty", "Survival scale", "Technological sublime"],
  },

  // ── NATURAL SKIN / SUBSURFACE SCATTERING / HYPER-REALISM PROFILES ──────────

  {
    id: "fraser",
    name: "Greig Fraser",
    era: "2010s–present",
    nationality: "Australian",
    iconicFilms: ["Dune", "Dune: Part Two", "Zero Dark Thirty", "Lion", "Rogue One", "The Batman"],
    lensSignature: "ALEXA LF and 65mm large format, Panavision Ultra Vista, spherical primes for close-ups — never anamorphic on skin detail shots",
    lightingPhilosophy: "Light reveals truth, not beauty. Natural sources motivated by environment. Subsurface scattering as primary skin rendering tool — light passes through skin, not off it. No flat fill. Texture over smoothness.",
    colorSignature: "Warm amber desert skin tones against cold blue shadow. Desaturated sand palette with ultra-rich melanin and pore-level skin detail. No beautification of natural texture.",
    movementStyle: "Slow disciplined camera that earns movement. Long holds on face at maximum proximity — close enough to read pores, breath, and microexpressions. Pulls back only when the world must enter the frame.",
    compositionalRules: [
      "Face is the landscape — skin pores, sweat, and texture are the frame's primary information",
      "Light enters the subject from one side, transmits through translucent skin, reads as subsurface warmth",
      "Shadow side reveals the person's true emotional state — never fill the shadow",
      "Sky and skin share a frame to create scale contrast — vast world vs intimate human detail",
    ],
    keyTechniques: [
      "Subsurface scattering lighting — single soft source angled to transmit through skin",
      "Hyper-realistic pore-level skin texture in close-up",
      "Natural skin microvariation — veins, capillaries, moisture, oil, hair visible",
      "No diffusion filters — sharp glass that resolves skin imperfections as character",
      "Practicals motivated by sand, desert sun, or interior lamps — never supplemented with studio fill",
    ],
    moodWords: ["Mythic intimacy", "Hyper-real flesh", "Desert truth", "Tactile presence", "Unbeautified humanity"],
  },
  {
    id: "morano",
    name: "Reed Morano",
    era: "2010s–present",
    nationality: "American",
    iconicFilms: ["Frozen River", "The Handmaid's Tale (S1)", "Lemonade (Beyoncé)", "I Think We're Alone Now", "Silk Road"],
    lensSignature: "Super 35 and 16mm, Zeiss Standard Speeds, 50mm T1.3 wide open — intimacy through proximity not compression",
    lightingPhilosophy: "North window as the only light source. Natural light that reveals skin without judgment. Overcast beauty diffusion — cloud as the world's largest soft box. No strobes, no HMIs, no artificial fill. If the window moves, follow it.",
    colorSignature: "Cool-warm skin tones — blue shadow side with warm window highlight. Muted earth palette, desaturated interiors. Skin as the warmest element in the frame.",
    movementStyle: "Handheld that breathes with the subject. Camera at skin-touching distance. Barely perceptible movement — camera lives in the room with the character, not observing from outside.",
    compositionalRules: [
      "Window light is the DP — everything else serves it",
      "Face fills two-thirds of frame — environment is context, not subject",
      "Natural skin imperfections — pores, freckles, lines — are the texture the frame rewards",
      "Underexpose slightly — skin should glow from inside, not be lit from outside",
    ],
    keyTechniques: [
      "North-window soft diffusion — cloud-diffused, shadow-free, full-spectrum natural light",
      "Overcast exterior as giant softbox — global illumination that wraps skin without hard shadows",
      "Skin subsurface warmth via single motivated source at 45 degrees",
      "16mm grain as skin-flattering texture — organic, warm, preserves pore detail",
      "No beauty lighting — lines, pores, and asymmetry are the performance",
    ],
    moodWords: ["Raw intimacy", "Unfiltered truth", "Feminine interiority", "Natural presence", "Quiet power"],
  },
  {
    id: "vhoytema",
    name: "Hoyte van Hoytema",
    era: "2010s–present",
    nationality: "Dutch-Swedish",
    iconicFilms: ["Oppenheimer", "Interstellar", "Dunkirk", "Her", "Spectre", "Tenet"],
    lensSignature: "IMAX 65mm large format — 15-perf, Panavision System 65 spherical, 50–75mm for skin portraits — maximum resolution for pore-level detail",
    lightingPhilosophy: "Practical, natural, and motivated only. Oppenheimer shot with natural light that reveals every skin pore, sweat bead, and emotional microexpression. The IMAX frame demands real light because digital faking reads as false at that resolution. Soft, directional, motivated. Subsurface scattering is earned by placing real sources at the correct angle — not manufactured.",
    colorSignature: "IMAX grain warmth — Kodak 500T. Warm amber skin tones, natural desaturation in shadow. Skin as the warmest analogue element in a cold technological world. Pore-level film grain as life texture.",
    movementStyle: "Camera waits. When it moves, it moves with purpose and weight. At skin proximity, camera is completely still — a held breath. Pore-level detail requires zero camera shake.",
    compositionalRules: [
      "IMAX resolution at skin proximity — every pore, capillary, sweat bead, and microexpression is visible and intentional",
      "Single overhead or side-window motivated source — no fill, all shadow kept",
      "Subsurface scattering read from warm practical source transmitting through facial skin — cheeks glow, not reflect",
      "Film grain is texture, not noise — Kodak 500T grain reads as skin-like organic material",
    ],
    keyTechniques: [
      "IMAX large-format skin portraiture — hyper-realistic detail at 65mm resolution",
      "Subsurface scattering from single warm practical source — light through translucent skin",
      "Film grain as biological texture — organic, analogue, skin-flattering",
      "Zero fill light — shadow falls naturally, skin breathes into darkness",
      "Held static frame at extreme proximity — camera does not move during skin close-ups",
    ],
    moodWords: ["Visceral hyper-realism", "IMAX intimacy", "Analogue skin truth", "Technological anxiety", "Atomic human"],
  },

  // ── TOP 5 TRENDING GENRE SPECIALISTS ─────────────────────────────────────────

  {
    id: "laustsen",
    name: "Dan Laustsen",
    era: "2000s–present",
    nationality: "Danish",
    iconicFilms: ["The Shape of Water", "Crimson Peak", "Nightmare Alley", "John Wick: Chapter 2", "John Wick: Chapter 4"],
    lensSignature: "Panavision Millennium DXL2, anamorphic 2.39:1, 40–75mm for horror close-ups, wide-angle distortion for Gothic architecture",
    lightingPhilosophy: "Deep, jewel-toned darkness shot through with single motivated practical sources. Colour is emotional temperature — teal for death, amber for warmth, crimson for danger. Shadow is not absence — it has texture, density, and weight. No scene is ever flat.",
    colorSignature: "Jewel-tone Gothic palette — deep emerald, midnight teal, blood crimson, bone amber. Rich saturated shadows that hold colour in the dark. Underlighting from practical sources below frame creates unearthly beauty.",
    movementStyle: "Slow and deliberate — camera orbits subjects like a predator circling prey. Crane descents into darkness. Tracking shots through architectural space that reveal horror incrementally. No motion is wasted.",
    compositionalRules: [
      "Colour temperature as emotional geography — warm = safety, cool = death, shifting mid-scene signals the turn",
      "Underlighting from below-frame practical sources — candle, water, bioluminescence — creates uncanny facial geometry",
      "Gothic architecture always in frame — scale and ornament dwarf the human subject as a statement of powerlessness",
      "Darkness has colour — shadow is teal, not black. Fill is minimal but tinted to oppose the key",
    ],
    keyTechniques: [
      "Coloured practical sources as the entire lighting scheme — no conventional three-point lighting",
      "Teal-to-amber emotional temperature shift mid-scene",
      "Underlighting for horror — light from below eye level distorts natural facial shadow",
      "Jewel-tone shadow retention — darkness holds saturation, not grey",
      "Action choreography lit as dance — John Wick lighting follows the combat like a spotlight in the dark",
    ],
    moodWords: ["Gothic opulence", "Jewel-toned dread", "Romantic horror", "Luminous darkness", "Predatory beauty"],
  },
  {
    id: "libatique",
    name: "Matthew Libatique",
    era: "2000s–present",
    nationality: "American",
    iconicFilms: ["Black Swan", "Requiem for a Dream", "Whiplash", "Joker", "Venom", "Iron Man"],
    lensSignature: "Super 35 spherical, 35mm anamorphic on wide shots, 85–100mm for psychological close-ups, Canon K35 vintage glass for aberration",
    lightingPhilosophy: "Light as psychological pressure. Overexposure as mania. Underexposure as dissociation. No stable exposure — the light tracks the protagonist's mental state. Practicals create a flickering unstable world. Beauty is never comfortable.",
    colorSignature: "Cold white institutional light vs warm practicals — bleached clinical day against warm obsessive night. As characters destabilise, colour desaturates or hypersaturates. Black Swan: pink to black. Joker: warm rot turning neon.",
    movementStyle: "Handheld that invades personal space. Camera too close, too intimate — following the character's eyeline not the director's geometry. Queasy proximity. The camera is inside the protagonist's head, not observing from outside.",
    compositionalRules: [
      "Camera at actor's shoulder height or below — never authoritative, always subjective",
      "Overexposed whites as mental pressure — windows bloom, practicals flare into the frame",
      "Rack focus from background threat to foreground face — paranoia rendered as optics",
      "Face in extreme close-up occupies two-thirds of frame — interiority forced outward",
    ],
    keyTechniques: [
      "Exposure instability as psychological state — camera iris shifts during takes to track character's emotional arc",
      "Handheld invasion of personal space — lens at breath-distance from face",
      "Mirror shots — characters confronting themselves, split-personality visual language",
      "Bleach bypass desaturation on dissociation sequences",
      "Neon-bleed practical sources in deterioration sequences — city light as fever",
    ],
    moodWords: ["Psychological fracture", "Obsessive interiority", "Beautiful decay", "Clinical dread", "Mania"],
  },
  {
    id: "sandgren",
    name: "Linus Sandgren",
    era: "2010s–present",
    nationality: "Swedish",
    iconicFilms: ["La La Land", "Babylon", "No Time to Die", "American Hustle", "First Man", "Joy"],
    lensSignature: "Panavision anamorphic 2.39:1, vintage Panavision C-series glass, 50–75mm for intimacy, Primo Artiste for beauty and aberration character",
    lightingPhilosophy: "Magic, spectacle, and emotional warmth — light as joy and longing simultaneously. Lens flare used with love, not irony. Practicals visible and celebrated. Musical number lighting: heightened reality where the world cooperates with emotion. Not realism — emotional truth.",
    colorSignature: "Warm golden romance: amber, rose, magenta against deep blue night sky. La La Land's primary palette — primary colours as emotional energy. Babylon: excess and decay, overripe warmth bleeding into chaos. Daylight as hope, darkness as consequence.",
    movementStyle: "Flowing crane and Steadicam choreographed with performers — camera dances with characters, not around them. Long takes that build emotional momentum. Aerial establishing that sweeps into human intimacy. Musical logic applied to all camera motion.",
    compositionalRules: [
      "Visible lens flare as love — Sandgren uses flare as punctuation for romantic and triumphant beats",
      "Warm backlit subject against twilight sky — the classic romantic silhouette with anamorphic blue streak",
      "Primary colours as emotional states — red (passion), blue (longing), yellow (joy) motivate production design and light",
      "Long takes allow emotion to accumulate — the camera earns cuts, doesn't rush them",
    ],
    keyTechniques: [
      "Anamorphic horizontal lens flare as romantic punctuation",
      "One-light magic-hour single-take romance cinematography",
      "Dance choreography and camera choreography as one unified movement system",
      "Primary colour motivated lighting — single-source colour per emotional beat",
      "Long Steadicam takes that build into emotional crescendo",
    ],
    moodWords: ["Romantic spectacle", "Warm nostalgia", "Joyful longing", "Golden excess", "Cinematic love"],
  },
  {
    id: "lesnie",
    name: "Andrew Lesnie",
    era: "1990s–2015",
    nationality: "Australian",
    iconicFilms: ["The Lord of the Rings Trilogy", "The Hobbit Trilogy", "Babe", "I Am Legend", "Rise of the Planet of the Apes"],
    lensSignature: "Panavision System 65 and anamorphic, wide-angle 18–27mm for landscapes, 65mm for heroic portraiture, natural lens softening through lenses not diffusion",
    lightingPhilosophy: "Epic natural light on an impossible scale. The world itself is the light source. Middle-Earth lit by sky, fire, and torchlight — never by studio approximation. Landscape as a living, breathing, emotionally-charged presence. Heroic light falls on heroic faces. Darkness falls on evil.",
    colorSignature: "Green-gold Shire warmth against grey-steel Mordor desolation. The palette shifts as the moral universe shifts. Hope: warm amber and green. Corruption: de-saturated ash and cold grey. Fire and forge: high-contrast orange against deep shadow.",
    movementStyle: "Epic aerial establishing shots that establish the impossible scale of the world before cutting to human faces. Slow crane descents. Ground-level tracking with characters through landscape. Camera always in service of the mythological weight of the story.",
    compositionalRules: [
      "Landscape dwarfs character — the world has its own moral weight and scale",
      "Eye-level heroic portraits with epic sky behind subject — figure against world",
      "Fire as practical key source in all indoor scenes — motivating warmth against stone cold",
      "Wide-angle perspective distortion used to make landscapes feel mythologically vast",
    ],
    keyTechniques: [
      "Epic aerial-to-intimate cut — from vast landscape to close human face",
      "Fire as sole interior practical source — torch, fireplace, forge creating heroic contrast",
      "Natural sky as hero — overcast for menace, blue sky for hope, sunset for elegy",
      "65mm large-format heroic portraiture — faces carry the weight of the quest",
      "Deep focus landscape — foreground detail to infinite background in single frame",
    ],
    moodWords: ["Mythological grandeur", "Heroic beauty", "Ancient melancholy", "Elemental power", "Epic wonder"],
  },
  {
    id: "richardson",
    name: "Robert Richardson",
    era: "1980s–present",
    nationality: "American",
    iconicFilms: ["Kill Bill Vol. 1 & 2", "Inglourious Basterds", "The Hateful Eight", "Django Unchained", "Casino", "JFK"],
    lensSignature: "Panavision 70mm for epic scale, Arri anamorphic 2.39:1, extreme wide angle 14mm to telephoto 300mm in same scene — lens as kinetic energy tool",
    lightingPhilosophy: "High-contrast theatrical lighting that ignites action. Overhead shafts of hard light in confined spaces. Colour temperature weaponised — warm for comfort, cold for violence. Extreme overexposure used as disorientation. Practical sources cited but flooded to near-overexposure.",
    colorSignature: "High-saturation kinetic palette — Kill Bill: anime-bright blood red against white. Hateful Eight: warm cabin golds against brutal cold white exterior. Django: vivid plantation sunlight masking violence. Casino: neon excess and garish Las Vegas saturation.",
    movementStyle: "Fast crash-zoom and whip-pan as action punctuation. Crane sweeps over battle space for geography, then crash into extreme close-up for impact. Mixed speed — slow motion for violence poetry, normal speed for shock. Camera violence mirrors physical violence.",
    compositionalRules: [
      "Extreme wide angle distortion in action sequences — subjects loom, space warps with kinetic energy",
      "Top-light shaft in confined spaces — the beam of light as interrogation, judgment, and stage spotlight",
      "High-contrast over/underexposure switches within a single scene — chaos rendered as optical event",
      "Slow motion as violence poetry — bloodshed made beautiful and horrifying simultaneously",
    ],
    keyTechniques: [
      "Crash-zoom into extreme close-up as action punctuation",
      "High-speed slow motion for violence aestheticisation",
      "Over-shoulder long lens compression in dialogue before action releases",
      "Top-light shaft as interrogation and judgment lighting",
      "Anime-reference saturation on blood, costume, and environment in stylised sequences",
    ],
    moodWords: ["Kinetic operatic violence", "Stylised brutality", "High-saturation danger", "Pulp poetry", "Explosive geometry"],
  },
];

const SCENE_TYPES = [
  { id: "opening", label: "OPENING SHOT", desc: "World introduction" },
  { id: "establishing", label: "ESTABLISHING", desc: "Location anchor" },
  { id: "confrontation", label: "CONFRONTATION", desc: "Dramatic peak" },
  { id: "reveal", label: "CHARACTER REVEAL", desc: "First appearance" },
  { id: "dialogue", label: "INTIMATE DIALOGUE", desc: "Two-person scene" },
  { id: "monologue", label: "MONOLOGUE", desc: "Solo performance" },
  { id: "action", label: "ACTION / CHASE", desc: "Kinetic sequence" },
  { id: "death", label: "DEATH / TRAGEDY", desc: "Loss and grief" },
  { id: "triumph", label: "TRIUMPH", desc: "Victory moment" },
  { id: "dream", label: "DREAM / MEMORY", desc: "Interior world" },
  { id: "transition", label: "SCENE TRANSITION", desc: "Time or location shift" },
  { id: "surveillance", label: "SURVEILLANCE / OBSERVE", desc: "Hidden watching" },
  { id: "skinStudy", label: "SKIN / TEXTURE CLOSE-UP", desc: "Hyper-realistic pore-level detail study" },
  { id: "intimatePortrait", label: "INTIMATE PORTRAIT", desc: "Natural-light face — no beauty, all truth" },
  { id: "subsurface", label: "SUBSURFACE LIGHT STUDY", desc: "SSS light passing through translucent skin" },
];

const GENRES = [
  "Crime / Noir", "Drama", "Western", "Thriller", "Sci-Fi",
  "Romance", "Horror", "War", "Fantasy", "Biography",
  "Psychological", "Neo-Noir", "Period Piece", "Heist", "Road Movie",
];

const TIME_OF_DAY = [
  "Magic hour (dusk) — 20 min window, golden-orange rim light",
  "Golden hour (dawn) — cool-to-warm transition, long shadows",
  "Midday harsh sun — top-light, hard shadows, bleached sky",
  "Overcast flat light — diffused, no shadows, desaturated",
  "Deep night — practical-only sources, high contrast, silhouette",
  "Blue hour pre-dawn — cold steel-blue ambient, no sun yet",
  "Interior — tungsten practical, warm 3200K sources",
  "Interior — fluorescent / office, cold 4000K flat light",
  "Storm light — heavy cloud, green-grey cast, dramatic contrast",
  "Neon night — multiple coloured practical sources, wet surfaces",
  "Candlelight / firelight — warm flickering, 1800–2200K, deep shadow",
  "Noon interior — harsh window shafts cutting dark interior",
  "Underwater / submerged — caustic light patterns, diffused blue-green",
  "Snow / winter exterior — white key from ground bounce, cold fill",
  "Fog / mist — diffused all-directional soft light, low contrast",
  "North window — soft even daylight, no direct sun, shadowless, 5600K, skin-flattering",
  "Overcast exterior — cloud as giant softbox, global wrap, no shadows, full-spectrum natural",
  "Single window shaft — one hard-edged beam across face, rest in deep shadow",
  "Backlit translucent skin — strong rim from behind, subsurface glow visible through cheeks and ears",
  "Golden bounce — warm reflector bouncing magic-hour sunlight into shadow side of face",
];

const LOCATIONS = [
  "Urban cityscape — skyscrapers, traffic, pedestrians",
  "Rain-soaked city street — wet asphalt, neon reflections",
  "Rooftop — city skyline, wind, open sky",
  "Dark alleyway — narrow, shadowed, brick walls",
  "Subway / metro station — tiled walls, harsh fluorescent",
  "High-rise apartment — floor-to-ceiling windows, city view",
  "Parking garage — concrete columns, low fluorescent strips",
  "Nightclub / bar interior — low light, coloured practicals",
  "Hospital corridor — clinical white, fluorescent, tension",
  "Interrogation room — single overhead lamp, bare walls",
  "Rural countryside — rolling fields, open sky",
  "Dense forest / jungle — canopy filter, green-diffused light",
  "Desert / barren wasteland — bleached ground, hard sun, heat haze",
  "Coastal cliff / ocean — dramatic horizon, wind, spray",
  "Mountain peak — vast landscape, cold light, thin air",
  "Wetland / swamp — mist, dark water, cypress trees",
  "Prairie / wheat field — golden grain, wind, flat horizon",
  "Frozen tundra / glacier — white expanse, cold blue ambient",
  "Subterranean cave — torch/lantern source, absolute dark",
  "Victorian manor — wood panelling, fireplace, dim lamp",
  "Cathedral / church — high vaulted ceiling, stained glass shafts",
  "Warehouse / industrial — vast, corrugated metal, hard industrial lamp",
  "Abandoned factory — broken skylights, rust, debris",
  "Research laboratory — clean white, specimen tanks, blue LED",
  "War bunker / command centre — concrete, red emergency light",
  "Prison cell block — high windows, locked steel, surveillance",
  "Luxury hotel suite — soft warm practicals, draped curtains",
  "Train carriage in motion — passing landscape, compartment lamp",
  "Vehicle interior — dashboard glow, passing headlights, night driving",
  "Underwater — caustic light, blue-green diffusion, rising bubbles",
  "Outer space / spacecraft — void black, star-field practical",
  "Rooftop garden — urban greenery above city, hybrid light",
];

const AI_MODEL_LIMITS: Record<string, { clip: number; maxClips: number; audioNative: boolean; label: string; notes: string }> = {
  veo3:    { clip: 8,  maxClips: 20, audioNative: true,  label: "Google Veo 3",        notes: "8 sec per clip. Native audio. Use CLIP CONTINUITY blocks." },
  grok:    { clip: 10, maxClips: 15, audioNative: false, label: "Grok Aurora",          notes: "10 sec per clip. No native audio — sound direction in post." },
  runway:  { clip: 10, maxClips: 15, audioNative: false, label: "Runway Gen-4 Turbo",   notes: "5–10 sec per clip. Motion-brush control. No native audio." },
  kling:   { clip: 10, maxClips: 15, audioNative: false, label: "Kling 2.0",            notes: "5–10 sec per clip. Reference image support. No native audio." },
  midjourney: { clip: 0, maxClips: 0, audioNative: false, label: "Midjourney",          notes: "Still image only. Use as reference frame for video continuity." },
  dalle:   { clip: 0,  maxClips: 0,  audioNative: false, label: "DALL-E 3",             notes: "Still image only. Use as keyframe reference." },
  sdxl:    { clip: 0,  maxClips: 0,  audioNative: false, label: "SDXL",                 notes: "Still image only. Use as keyframe or style reference." },
  nano:    { clip: 0,  maxClips: 0,  audioNative: false, label: "Nano Banana",          notes: "Still image only." },
};

const ASPECT_RATIOS = ["2.39:1 Scope", "1.85:1 Flat", "1.33:1 Academy", "16:9 HD", "IMAX 1.43:1", "4:3 Square"];

const DOP_WORKFLOW_STEPS = [
  {
    phase: "01 READ",
    title: "Decode story intent",
    detail: "Identify the emotion, power shift, point of view, and what the audience must feel before choosing gear.",
  },
  {
    phase: "02 DESIGN",
    title: "Set visual grammar",
    detail: "Define contrast, colour temperature, aspect ratio, framing rules, texture, and visual references.",
  },
  {
    phase: "03 CAMERA",
    title: "Choose lens and movement",
    detail: "Pick focal length, camera height, distance, focus behaviour, and whether the frame should move or hold.",
  },
  {
    phase: "04 LIGHT",
    title: "Motivate every source",
    detail: "Decide key direction, practical sources, shadow density, exposure bias, and time-of-day logic.",
  },
  {
    phase: "05 CONTINUITY",
    title: "Protect the visual world",
    detail: "Keep lens, lighting direction, subject identity, palette, and camera language consistent across scenes.",
  },
  {
    phase: "06 HANDOFF",
    title: "Deliver prompt-ready notes",
    detail: "Translate the cinematography plan into image/video prompts with clear technical constraints.",
  },
];

function buildQualityScore(
  dp: DP | null,
  scene: string,
  genre: string,
  location: string,
  timeOfDay: string,
  sceneDesc: string,
): QualityScore {
  let score = 0;
  const notes: string[] = [];

  if (dp) {
    score += 30;
    notes.push(`${dp.name}'s visual DNA active — ${dp.moodWords[0]}, ${dp.moodWords[1]}.`);
  }
  if (scene) { score += 20; }
  if (genre) { score += 15; }
  if (location) { score += 10; }
  if (timeOfDay) { score += 10; }

  const descLen = sceneDesc.trim().length;
  if (descLen >= 30) { score += 15; notes.push("Scene description adds strong specificity."); }
  else if (descLen >= 10) { score += 7; notes.push("Add more scene detail for richer prompts."); }
  else if (descLen > 0) { score += 3; }

  if (!dp) notes.push("Select a cinematographer to activate their visual system.");
  if (!scene) notes.push("Choose a scene type to anchor the dramatic context.");

  score = Math.max(0, Math.min(100, score));

  let label = "INCOMPLETE";
  let tone: "good" | "warn" | "risk" = "risk";
  if (score >= 90) { label = "MASTERWORK"; tone = "good"; }
  else if (score >= 75) { label = "STRONG"; tone = "good"; }
  else if (score >= 55) { label = "DEVELOPING"; tone = "warn"; }
  else if (score >= 30) { label = "PARTIAL"; tone = "warn"; }

  return { score, label, tone, notes };
}

// ── SKIN / SSS PROTOCOL HELPERS ───────────────────────────────────────────────

const SKIN_SSS_SCENE_IDS = new Set(["skinStudy", "intimatePortrait", "subsurface"]);
const SKIN_SSS_DP_IDS = new Set(["fraser", "morano", "vhoytema", "young"]);

function isSkinFocusedShot(scene: string, dpId: string): boolean {
  return SKIN_SSS_SCENE_IDS.has(scene) || SKIN_SSS_DP_IDS.has(dpId);
}

function buildSkinSSSPromptKeywords(scene: string, dpId: string): string {
  if (!isSkinFocusedShot(scene, dpId)) return "";
  const base = "ultra-detailed hyper-realistic skin texture, visible skin pores, natural skin imperfections, no retouching, no digital smoothing";
  const sss = scene === "subsurface"
    ? ", subsurface scattering skin, translucent skin glow, warm light transmitting through cheek, biological skin luminescence, backlit SSS"
    : "";
  const portrait = (scene === "intimatePortrait" || scene === "skinStudy" || SKIN_SSS_DP_IDS.has(dpId))
    ? ", single natural light source, motivated window light, no fill light, natural shadow on face, available light only, soft diffused daylight"
    : "";
  const negative = " | NEGATIVE: plastic skin, waxy skin, over-smoothed, beauty retouch, airbrushed, digital HDR skin, overlit, ring flash, beauty dish";
  return `, ${base}${sss}${portrait}${negative}`;
}

function buildSkinSSSProtocol(dp: DP, scene: string, timeOfDay: string): string {
  const isSSS = scene === "subsurface";
  const isSkin = scene === "skinStudy";
  const isPortrait = scene === "intimatePortrait";
  const isSkinDP = SKIN_SSS_DP_IDS.has(dp.id);

  if (!isSSS && !isSkin && !isPortrait && !isSkinDP) return "";

  const sssBlock = isSSS
    ? `SUBSURFACE SCATTERING (SSS) PROTOCOL\n` +
      `· Light source positioned behind or to extreme side of subject — NOT frontal.\n` +
      `· Angle light so it transmits through translucent skin tissue: cheeks, ears, eyelids, nostrils, lips.\n` +
      `· Camera perpendicular to light — captures transmitted warmth, not reflection.\n` +
      `· Colour temperature of SSS warmth: 2700–3200K amber bleed through skin tissue.\n` +
      `· AI prompt terms: "subsurface scattering skin", "translucent skin glow", "backlit skin SSS", "warm light through cheek", "skin transmitting light", "biological luminescence", "volumetric skin light".\n`
    : "";

  const skinBlock = (isSkin || isSkinDP)
    ? `SKIN TEXTURE PROTOCOL\n` +
      `· Ultra-detailed hyper-realistic skin — visible pores, microhairs, capillaries, natural oil, asymmetry.\n` +
      `· No digital smoothing, no skin retouching, no beauty filter. Imperfection IS the subject.\n` +
      `· Lens: spherical prime (50–85mm) wide open — maximum resolving power on skin surface.\n` +
      `· Depth of field: ultra-shallow. One pore, one eyelash, one wrinkle in perfect focus.\n` +
      `· Light condition: ${timeOfDay}.\n` +
      `· AI prompt terms: "ultra-detailed pore-level skin", "hyper-realistic skin texture", "natural skin imperfections visible", "photographic skin realism", "skin pores sharp detail", "unretouched human skin", "RAW skin photography".\n`
    : "";

  const lightBlock = (isPortrait || isSkinDP)
    ? `NATURAL LIGHT PORTRAIT PROTOCOL\n` +
      `· One light source only — motivated by window, sky, or on-set practical.\n` +
      `· No fill light on shadow side — shadow depth is information, not a problem to solve.\n` +
      `· Light quality: soft and diffused (overcast, north window) or directional and motivated (single shaft).\n` +
      `· Camera position: no flash, no artificial enhancement, no beauty dish.\n` +
      `· Exposure: protect skin highlight detail — do not blow cheekbone. Shadow can go to black.\n` +
      `· AI prompt terms: "natural window light portrait", "single source no fill", "motivated natural light", "soft north window diffusion", "no artificial lighting", "available light only", "photography natural light".\n`
    : "";

  return `\nSKIN & LIGHT PRECISION PROTOCOL\n` +
    `${sssBlock}${skinBlock}${lightBlock}` +
    `NEGATIVE SPACE — what this shot must NOT contain:\n` +
    `- No beauty lighting (catchlight arrays, ring flash, beauty dish)\n` +
    `- No skin smoothing or retouching of any kind\n` +
    `- No heavy post-processing makeup emulation\n` +
    `- No plastic or waxy skin appearance\n` +
    `- No over-sharpened digital HDR skin\n`;
}

// ── DIALOGUE & SOUND MANAGEMENT SYSTEM ────────────────────────────────────────

type SoundDirection = {
  dialogueApproach: string;
  roomTone: string;
  scoreDirection: string;
  sfxNotes: string;
  mixNotes: string;
  modelHandoff: string;
};

const SOUND_BY_SCENE: Record<string, SoundDirection> = {
  dialogue: {
    dialogueApproach: "On-axis lavalier or tight boom directly above frame line. No reverb — dry, intimate, room-anchored. Speaker separation: record each line with individual mic position if possible for post mix flexibility.",
    roomTone: "Record 30 seconds of room tone before and after every dialogue setup. Match acoustic space precisely — this is what holds the scene together in the edit.",
    scoreDirection: "No score during dialogue unless the scene crosses a dramatic threshold. If score is needed: single instrument, sparse, low in the mix — voice carries the scene.",
    sfxNotes: "Diegetic sound only: breathing, cloth movement, ambient room, chair, surface. No added sound design unless a practical object in the scene produces it.",
    mixNotes: "Dialogue sits at -12 dBFS peak. Room tone continuous under entire scene. Music (if any) ducked to -18 dBFS or lower when voice is present.",
    modelHandoff: "Veo 3: include dialogue in the prompt as spoken lines — model generates voice sync. Runway/Kling/Grok: record dialogue separately, sync in DaVinci Resolve or Premiere using waveform align.",
  },
  monologue: {
    dialogueApproach: "Single boom above frame, or close lavalier. The monologue must feel like thought — dry, immediate, present. No delay or reverb that distances the voice from the listener.",
    roomTone: "Record location ambient as a constant underneath. If exterior, capture wind texture and bird ambience. If interior, capture room hum. This creates the acoustic world the voice lives in.",
    scoreDirection: "Score may begin during monologue if it builds under the voice. Start score at -20 dBFS and rise slowly to -10 dBFS at peak emotional moment — never compete with the voice.",
    sfxNotes: "Only sounds the character can hear in their environment. Their breath is a sound effect. Their pause is a sound effect. Silence is louder than any sound design you can add.",
    mixNotes: "Voice at -10 dBFS peak for monologue weight. Score never above -14 dBFS while voice active. Ambience at -24 dBFS constant.",
    modelHandoff: "Veo 3: write the monologue text in the prompt — native audio generation will attempt voice. All other models: voice recorded in VO session, synced to final export.",
  },
  action: {
    dialogueApproach: "Shouted lines, clipped commands, breaths. Keep ADR short and punchy — the picture carries the scene. Subtext in action is physical, not spoken.",
    roomTone: "Action scenes use layered ambience not room tone — crowds, wind, impacts, machinery. Establish sonic scale before cutting to close action.",
    scoreDirection: "Score drives the action sequence. Percussion forward, tempo matched to cut rhythm. Dialogue is always louder than score when a line occurs — drop music 6–9 dB on any intelligible word.",
    sfxNotes: "Layered SFX design: impact layer (punch, crash), environment layer (room/exterior), mechanical layer (vehicles, weapons). Each layer mixed separately in the session.",
    mixNotes: "Action mix: SFX peaks at -6 dBFS, score at -12 dBFS, voice (when present) at -8 dBFS. Use a hard limiter at -1 dBFS on the master.",
    modelHandoff: "Veo 3: describe ambient and impact sounds in prompt — native audio generates real-time. Other models: all action audio is post-production sound design in a DAW.",
  },
  skinStudy: {
    dialogueApproach: "No dialogue in a skin study. Silence is the primary sound. If narration is used, it is voice-over in post — never on set.",
    roomTone: "Record the environment's ambient texture for 60 seconds minimum. The acoustic space becomes the emotional texture of the visual study.",
    scoreDirection: "Minimal — a single sustained tone, breathing texture, or silence. Score should not draw attention away from the visual detail.",
    sfxNotes: "Natural sounds only: breath, movement of air, distant environment. The sound of the subject breathing can be the entire soundscape.",
    mixNotes: "Reference mix: ambient at -30 dBFS. Score (if any) at -24 dBFS. Master at -16 dBFS LUFS integrated for quiet delivery.",
    modelHandoff: "Veo 3: describe ambient silence and breath texture — native audio will generate environmental sound. Sound design for skin study is minimal by design.",
  },
  intimatePortrait: {
    dialogueApproach: "Quiet spoken lines if any — near-whisper register. Boom or lavalier placed very close. The voice should feel like it's inside the listener's head, not projected at them.",
    roomTone: "Same technique as dialogue — 30 seconds of room tone is essential for intimate portrait sound continuity.",
    scoreDirection: "Optional. If used: single instrument (piano, cello, voice) at very low level. The portrait should be able to play in complete silence.",
    sfxNotes: "Breath and room. Nothing else needed.",
    mixNotes: "If voice present: -12 dBFS. Score: never above -20 dBFS. Silence should feel intentional, not empty.",
    modelHandoff: "Veo 3: minimal audio prompt — describe quiet breath, soft ambient. Other models: no audio; add minimal sound design in post for emotional grounding only.",
  },
  subsurface: {
    dialogueApproach: "No dialogue — this is a visual and physical study. Any voice is narration in post.",
    roomTone: "Record the natural acoustic space the light comes from — outdoor diffused light, indoor window proximity. Light has an acoustic shadow too.",
    scoreDirection: "Drone or sustained texture score if any — a long tone that matches the held breath of the shot. No rhythm, no percussion.",
    sfxNotes: "If outdoors: natural wind and bird ambient. If indoors: room hum, HVAC whisper, human breath.",
    mixNotes: "Master LUFS: -18 integrated. This is a quiet, absorbing visual — the audio must never interrupt the viewer's gaze.",
    modelHandoff: "Veo 3: describe the quiet physical atmosphere of the light condition in the prompt — native audio will capture ambience. All other models: minimal ambient post sound design only.",
  },
};

function getSoundDirection(scene: string): SoundDirection {
  return SOUND_BY_SCENE[scene] || {
    dialogueApproach: "Motivated dialogue placement — boom above frame, dry, room-specific acoustic. Record room tone after every setup.",
    roomTone: "30 seconds ambient room tone after every setup — match acoustic space precisely in post.",
    scoreDirection: "Score serves picture. Voice always louder than score when intelligible dialogue is present.",
    sfxNotes: "Diegetic SFX only — sounds that belong to the location, time, and character.",
    mixNotes: "Voice at -12 dBFS, score at -18 dBFS, ambient at -24 dBFS. Master limiter at -1 dBFS.",
    modelHandoff: "Veo 3: native audio — describe ambient, SFX, and dialogue in prompt. All other AI video models: no native audio — record, design, and mix all sound in post-production DAW.",
  };
}

function buildDialogueSoundBrief(scene: string, genre: string, dp: DP): string {
  const sound = getSoundDirection(scene);
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  return `[DIALOGUE & SOUND MANAGEMENT — ${sceneLabel.toUpperCase()} / ${dp.name.toUpperCase()}]\n\n` +
    `DIALOGUE APPROACH\n${sound.dialogueApproach}\n\n` +
    `ROOM TONE & AMBIENCE\n${sound.roomTone}\n\n` +
    `SCORE DIRECTION\n${sound.scoreDirection}\n\n` +
    `SFX NOTES\n${sound.sfxNotes}\n\n` +
    `MIX LEVELS\n${sound.mixNotes}\n\n` +
    `AI MODEL HANDOFF — AUDIO\n${sound.modelHandoff}\n\n` +
    `DP SONIC WORLD — ${dp.name}\n` +
    `The visual grammar of ${dp.name} implies a specific sonic register:\n` +
    `Sound should complement the ${dp.moodWords[0].toLowerCase()}, ${dp.moodWords[1].toLowerCase()} visual world.\n` +
    `Acoustic texture: ${dp.lightingPhilosophy.split(".")[0].toLowerCase()} — if the light is restrained, the sound is restrained.\n` +
    `Genre sound reference: ${genre} — anchor all sound decisions to genre convention, then break one rule intentionally.\n\n` +
    `AI MODEL AUDIO CAPABILITY SUMMARY\n` +
    `· Google Veo 3 — NATIVE AUDIO. Write dialogue lines, ambient, and SFX instructions directly in the prompt. Model generates sync audio in-clip.\n` +
    `· Runway Gen-4 Turbo — NO NATIVE AUDIO. All sound is post-production. Export clean video, add audio in DaVinci Resolve/Premiere.\n` +
    `· Kling 2.0 — NO NATIVE AUDIO. Record on set or generate AI voice separately. Sync in post using waveform alignment.\n` +
    `· Grok Aurora — NO NATIVE AUDIO. Voice, score, and SFX all added in DAW post-export.\n` +
    `· Midjourney / DALL-E / SDXL — STILL IMAGE ONLY. No audio. Use as reference frame for video with separately recorded audio.\n\n` +
    `RECOMMENDED POST-AUDIO WORKFLOW (non-Veo models)\n` +
    `1. Export video clip from AI model (no audio).\n` +
    `2. Record dialogue on set or via ADR session.\n` +
    `3. Record or source room tone and ambient layers.\n` +
    `4. Score or source music — session in Logic Pro, Ableton, or Reaper.\n` +
    `5. Import all into DaVinci Resolve Fairlight (free) or Adobe Premiere Audition.\n` +
    `6. Sync dialogue to lip movement using waveform align tool.\n` +
    `7. Apply mix levels from this brief. Export stereo or 5.1 according to delivery spec.`;
}

function buildDOPBrief(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff: string): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const subjectLine = identity.trim()
    ? `Subject continuity: ${identity.trim()} — preserve face, body, wardrobe, and silhouette across every shot.`
    : "Subject continuity: define the subject before generation if this becomes a sequence.";
  const actionLine = sceneDesc.trim()
    ? sceneDesc.trim()
    : "No action entered yet — add the dramatic action, blocking, or emotional beat before final export.";
  const directorLine = directorHandoff.trim()
    ? `\nDIRECTOR LAB HANDOFF\n${directorHandoff.trim()}\n`
    : "";

  const skinProtocol = buildSkinSSSProtocol(dp, scene, timeOfDay);
  const soundBrief = buildDialogueSoundBrief(scene, genre, dp);

  return `[DOP PRODUCTION BRIEF — ${dp.name.toUpperCase()}]\n\n` +
    `SCENE INTENT\n` +
    `Scene type: ${sceneLabel}\n` +
    `Genre: ${genre}\n` +
    `Dramatic action: ${actionLine}\n` +
    `Location: ${location}\n` +
    `Time / light condition: ${timeOfDay}\n` +
    `Frame: ${ar}\n` +
    `${subjectLine}\n${directorLine}\n` +
    `VISUAL STRATEGY\n` +
    `Mood: ${dp.moodWords.join(", ")}.\n` +
    `Colour world: ${dp.colorSignature}\n` +
    `Reference discipline: borrow the cinematographic grammar of ${dp.iconicFilms.slice(0, 3).join(", ")} without copying costumes, actors, or exact scenes.\n\n` +
    `CAMERA PLAN\n` +
    `Lens package: ${dp.lensSignature}\n` +
    `Movement rule: ${dp.movementStyle}\n` +
    `Camera behaviour for this scene: ${SCENE_TYPES.find((s) => s.id === scene)?.desc || "Serve the dramatic beat"} — movement must reveal story information, not decorate the shot.\n\n` +
    `LIGHTING PLAN\n` +
    `Lighting philosophy: ${dp.lightingPhilosophy}\n` +
    `Practical motivation: every light source must belong to the location and time of day.\n` +
    `Exposure note: protect highlights, keep shadow density intentional, avoid flat beauty lighting unless the scene requires it.\n\n` +
    `${skinProtocol ? skinProtocol + "\n" : ""}` +
    `COMPOSITION RULES\n` +
    `${dp.compositionalRules.map((rule) => `- ${rule}`).join("\n")}\n\n` +
    `CONTINUITY CHECKLIST\n` +
    `- Keep aspect ratio, palette, grain, and lighting direction consistent.\n` +
    `- Do not switch lens language mid-sequence without story motivation.\n` +
    `- Preserve subject identity and wardrobe if provided.\n` +
    `- Keep camera height and movement tied to the emotional point of view.\n` +
    `- Avoid generic "cinematic" output; specify lens, source, shadow, movement, and composition.\n\n` +
    `MODEL HANDOFF\n` +
    `Use this brief as the master visual bible. For image models, prioritise composition, lighting, and subject identity. For video models, prioritise camera movement, blocking, duration, focus behaviour, and sound/ambient continuity.\n\n` +
    `──────────────────────────────────────────────────────────\n` +
    `${soundBrief}`;
}

function truncateForPrompt(text: string, maxChars = 1800): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  return `${trimmed.slice(0, maxChars).trimEnd()}\n[Director Lab handoff truncated here for prompt length — use DOP Brief for full handoff.]`;
}

function summarizeDirectorHandoff(directorHandoff: string, maxChars = 1100): string {
  const lines = directorHandoff.split("\n").map((line) => line.trim()).filter(Boolean);
  const valueFor = (label: string) => lines.find((line) => line.startsWith(label))?.replace(label, "").trim() || "";
  const collect = (label: string, limit: number) =>
    Array.from(new Set(lines
      .filter((line) => line.startsWith(label))
      .map((line) => line.replace(label, "").trim())
      .filter(Boolean)))
      .slice(0, limit);

  const title = valueFor("TITLE:");
  const genre = valueFor("GENRE:");
  const logline = valueFor("LOGLINE:");
  const purpose = valueFor("Purpose:");
  const vfx = collect("VFX:", 4);
  const sound = collect("Sound:", 3);
  const action = collect("Action:", 3);
  const directorBriefs = collect("Director brief → DOP:", 2);
  const directorNotesIndex = lines.findIndex((line) => line.includes("DIRECTOR'S NOTES"));
  const directorNotes = directorNotesIndex >= 0 ? lines[directorNotesIndex + 1] || "" : "";

  const summary = [
    title || genre ? `Story: ${[title, genre].filter(Boolean).join(" — ")}` : "",
    logline ? `Logline: ${logline}` : "",
    purpose ? `Scene purpose: ${purpose}` : "",
    action.length ? `Action beats: ${action.join(" | ")}` : "",
    vfx.length ? `VFX intent: ${vfx.join(" | ")}` : "",
    sound.length ? `Sound intent: ${sound.join(" | ")}` : "",
    directorBriefs.length ? `Director-to-DOP brief: ${directorBriefs.join(" | ")}` : "",
    directorNotes ? `Director notes: ${directorNotes}` : "",
  ].filter(Boolean).join("\n");

  return truncateForPrompt(summary || directorHandoff, maxChars);
}

function buildDirectorContextBlock(directorHandoff: string, maxChars = 1100): string {
  const context = summarizeDirectorHandoff(directorHandoff, maxChars);
  return context ? `DIRECTOR LAB CONTEXT — story, continuity, VFX and sound intent:\n${context}\n\n` : "";
}

function formatPromptSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? `${trimmed} ` : `${trimmed}. `;
}

function extractHandoffAction(directorHandoff: string): string {
  const lines = directorHandoff.split("\n").map((line) => line.trim()).filter(Boolean);
  const prefixes = ["LOGLINE:", "Purpose:", "Action:", "Director brief → DOP:", "Description:"];
  const match = lines.find((line) => prefixes.some((prefix) => line.startsWith(prefix)));
  if (!match) return "";
  return match.replace(/^LOGLINE:\s*/i, "")
    .replace(/^Purpose:\s*/i, "")
    .replace(/^Action:\s*/i, "")
    .replace(/^Director brief → DOP:\s*/i, "")
    .replace(/^Description:\s*/i, "")
    .slice(0, 260)
    .trim();
}

function buildDOPShotList(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, sceneDesc: string, identity: string, directorHandoff: string, shotCount: number): DOPShot[] {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const subject = identity.trim() || "main subject";
  const action = sceneDesc.trim() || extractHandoffAction(directorHandoff) || `${sceneLabel.toLowerCase()} in a ${genre.toLowerCase()} scene`;
  const coverage = [
    {
      setup: "Opening geography",
      purpose: "Tell the audience where they are and what pressure the location creates.",
      frame: `Wide establishing frame of ${location}; ${action}.`,
      movement: "Hold long enough for the world to read, then move only if the story reveals new information.",
      focus: "Deep enough to make space readable before isolating the subject.",
    },
    {
      setup: "Subject reveal",
      purpose: "Introduce the person or emotional center of the scene.",
      frame: `Controlled reveal of ${subject}, framed by the strongest compositional rule.`,
      movement: dp.movementStyle,
      focus: "Focus lands on the subject at the emotional beat, not before.",
    },
    {
      setup: "Point-of-view pressure",
      purpose: "Show what the character sees, fears, wants, or hides from.",
      frame: `POV or over-shoulder angle connecting ${subject} to the source of tension.`,
      movement: "Camera distance reflects emotional distance; closer means more trapped, wider means more isolated.",
      focus: "Rack only if the shift changes story information.",
    },
    {
      setup: "Texture insert",
      purpose: "Give the scene physical detail: hand, prop, light source, vehicle control, doorway, weapon, photo, rain, dust, or screen.",
      frame: "Insert shot built around one tactile detail that carries story meaning.",
      movement: "Minimal movement; let texture and light do the work.",
      focus: "Shallow focus with intentional falloff, unless the DP system calls for deep focus.",
    },
    {
      setup: "Conflict angle",
      purpose: "Capture the decision, confrontation, reveal, or irreversible action.",
      frame: `Medium or close frame where composition makes the power relationship clear.`,
      movement: "Push, hold, orbit, or lock off according to the selected DP grammar.",
      focus: "Focus must stay motivated by the character with the most dramatic power.",
    },
    {
      setup: "Exit image",
      purpose: "Leave the audience with the visual memory of the scene.",
      frame: `Final image that preserves ${dp.moodWords[0].toLowerCase()} tone and points toward the next beat.`,
      movement: "Let the shot resolve; avoid decorative motion at the end.",
      focus: "Hold focus until the emotional idea lands.",
    },
    {
      setup: "Reverse coverage",
      purpose: "Protect edit continuity and give the scene an alternate emotional angle.",
      frame: "Reverse or complementary angle that respects the same lighting direction and screen geography.",
      movement: "Match energy with the previous shot; do not invent a new visual language.",
      focus: "Focus distance should feel continuous with the prior setup.",
    },
    {
      setup: "Transition bridge",
      purpose: "Create a cut point into the next scene or next generated clip.",
      frame: "Bridge image using movement, sound cue, object, shadow, or empty space.",
      movement: "Simple move that can cut cleanly into the next beat.",
      focus: "Focus can drift only if the scene is entering dream, memory, or uncertainty.",
    },
  ];

  return coverage.slice(0, shotCount).map((shot, index) => ({
    number: index + 1,
    setup: shot.setup,
    purpose: shot.purpose,
    frame: shot.frame,
    lens: dp.lensSignature,
    movement: shot.movement,
    lighting: `${dp.lightingPhilosophy} Time condition: ${timeOfDay}. Every source must be motivated by ${location}.`,
    focus: shot.focus,
    continuity: `Maintain ${dp.colorSignature.split(".")[0].toLowerCase()}, ${dp.compositionalRules[index % dp.compositionalRules.length].toLowerCase()}, ${dp.keyTechniques[index % dp.keyTechniques.length].toLowerCase()}, ${genre.toLowerCase()} tone, and ${identity.trim() ? "exact subject identity" : "stable subject design"}.`,
  }));
}

function buildDOPShotListExport(dp: DP, shots: DOPShot[]): string {
  return `[DOP SHOT LIST — ${dp.name.toUpperCase()}]\n\n` +
    shots.map((shot) =>
      `SHOT ${String(shot.number).padStart(2, "0")} — ${shot.setup.toUpperCase()}\n` +
      `Purpose: ${shot.purpose}\n` +
      `Frame: ${shot.frame}\n` +
      `Lens: ${shot.lens}\n` +
      `Movement: ${shot.movement}\n` +
      `Lighting: ${shot.lighting}\n` +
      `Focus: ${shot.focus}\n` +
      `Continuity: ${shot.continuity}`
    ).join("\n\n");
}

function buildProductionPackage(
  dp: DP,
  shots: DOPShot[],
  identity: string,
  genre: string,
  location: string,
  timeOfDay: string,
  ar: string,
  sceneDesc: string,
  directorHandoff: string,
  midjourneyPrompt: string,
  sdxlPrompt: string,
  dallePrompt: string,
  veo3Prompt: string,
  runwayPrompt: string,
  klingPrompt: string,
  characters: Character[] = [],
): string {
  const divider = "═".repeat(60);
  const thinDivider = "─".repeat(60);
  const charLock = identity.trim()
    ? `"${identity.trim()}"`
    : "(no character description set — add one in SUBJECT IDENTITY for consistency)";

  const stage1 = [
    `${divider}`,
    `  STAGE 1 — CHARACTER REFERENCE IMAGES`,
    `  Generate these FIRST. Save the outputs as reference images.`,
    `  Use them as visual anchor input for EVERY video clip in Stage 2.`,
    `${divider}`,
    ``,
    `CHARACTER CONSISTENCY LOCK`,
    `Copy this description verbatim into every video prompt:`,
    charLock,
    ``,
    `CINEMATOGRAPHER: ${dp.name}`,
    `VISUAL STYLE: ${dp.moodWords.slice(0, 3).join(", ")}`,
    `LENS: ${dp.lensSignature}`,
    `COLOR SYSTEM: ${dp.colorSignature.split(".")[0]}`,
    ``,
    thinDivider,
    `MIDJOURNEY — CHARACTER REFERENCE PROMPT`,
    `(Use /imagine, then save the output as your character reference sheet)`,
    thinDivider,
    midjourneyPrompt,
    ``,
    thinDivider,
    `DALL·E 3 — CHARACTER REFERENCE PROMPT`,
    `(Generate in ChatGPT or via API — save output image)`,
    thinDivider,
    dallePrompt,
    ``,
    thinDivider,
    `SDXL / COMFYUI — CHARACTER REFERENCE PROMPT`,
    `(Use with a consistent seed number — lock it for all shots)`,
    thinDivider,
    sdxlPrompt,
    ``,
  ].join("\n");

  const shotEntries = shots.map((shot) => {
    const shotLabel = `SHOT ${String(shot.number).padStart(2, "0")} — ${shot.setup.toUpperCase()}`;
    const charNote = identity.trim()
      ? `[CHARACTER] ${identity.trim()} — attach Stage 1 reference image as input`
      : `[CHARACTER] No character set — use Stage 1 reference if applicable`;
    const baseVideoPrompt =
      `${identity.trim() ? `[SUBJECT: ${identity.trim()}] ` : ""}` +
      `${shot.setup}, ${shot.frame}, ${shot.movement}. ` +
      `${genre} film. ${location}, ${timeOfDay}. ` +
      `${shot.lighting}. Focus: ${shot.focus}. ` +
      `Cinematography by ${dp.name} — ${dp.lensSignature}, ${dp.colorSignature.split(".")[0]}. ` +
      `${dp.moodWords.slice(0, 2).join(", ")} mood. Film grain. Cinematic. ${ar} aspect ratio.`;

    return [
      thinDivider,
      shotLabel,
      thinDivider,
      `PURPOSE:    ${shot.purpose}`,
      `FRAME:      ${shot.frame}`,
      `LENS:       ${shot.lens}`,
      `MOVEMENT:   ${shot.movement}`,
      `LIGHT:      ${shot.lighting}`,
      `FOCUS:      ${shot.focus}`,
      `CONTINUITY: ${shot.continuity}`,
      ``,
      `→ IMAGE REFERENCE (Midjourney / SDXL — lock seed from Stage 1)`,
      baseVideoPrompt + ` --ar ${ar.replace(":", "").replace(" ", "").replace(".", "")} --v 6.1 --style raw --q 2`,
      ``,
      `→ VIDEO PROMPT (Veo 3 / Runway Gen-4 / Kling 2.0)`,
      `⚠ ATTACH STAGE 1 CHARACTER REFERENCE IMAGE AS VISUAL INPUT`,
      baseVideoPrompt,
      ``,
      `→ RUNWAY GEN-4 SPECIFIC`,
      runwayPrompt.split("\n")[0] + ` Shot ${shot.number}: ${shot.setup}. ${shot.frame}. ${shot.movement}.`,
      ``,
      `→ KLING 2.0 SPECIFIC`,
      klingPrompt.split("\n")[0] + ` Shot ${shot.number}: ${shot.setup}. ${shot.frame}. ${shot.movement}.`,
      ``,
      charNote,
      ``,
    ].join("\n");
  });

  const stage2 = [
    `${divider}`,
    `  STAGE 2 — SHOT-BY-SHOT PRODUCTION`,
    `  Generate AFTER you have Stage 1 character reference images.`,
    `  For every video clip: attach the Stage 1 reference image as input.`,
    `${divider}`,
    ``,
    `CHARACTER CONSISTENCY LOCK (paste verbatim into every prompt):`,
    charLock,
    ``,
    `TOTAL SHOTS: ${shots.length}`,
    `DP: ${dp.name} | GENRE: ${genre} | LOCATION: ${location} | TIME: ${timeOfDay}`,
    ``,
    ...shotEntries,
  ].join("\n");

  const charBibleSection = characters.length > 0
    ? [
      ``,
      `${"▓".repeat(60)}`,
      `  CHARACTER BIBLE  (${characters.length} character${characters.length > 1 ? "s" : ""})`,
      `${"▓".repeat(60)}`,
      ``,
      ...characters.map((c) => {
        const visualLock = [c.appearance, c.wardrobe].filter(Boolean).join(", ");
        const voiceLines = [
          c.voiceTone && `  Tone:     ${c.voiceTone}`,
          c.voiceAccent && `  Accent:   ${c.voiceAccent}`,
          c.voicePace && `  Pace:     ${c.voicePace}`,
          c.voiceTimbre && `  Timbre:   ${c.voiceTimbre}`,
          c.speechPatterns && `  Patterns: ${c.speechPatterns}`,
        ].filter(Boolean);
        const voiceBrief = [c.voiceTone, c.voiceTimbre, c.voiceAccent].filter(Boolean).join(", ");
        const elevenlabsBrief = voiceBrief
          ? `${voiceBrief} voice.${c.voicePace ? ` ${c.voicePace} delivery.` : ""}${c.speechPatterns ? ` ${c.speechPatterns}` : ""}`
          : "(no voice data — fill in Voice Profile fields)";
        return [
          `${thinDivider}`,
          `${c.name.toUpperCase()} — ${c.role.toUpperCase()}`,
          `${thinDivider}`,
          visualLock ? `VISUAL LOCK (paste into every prompt verbatim):` : `VISUAL LOCK: (not set)`,
          visualLock ? `"${visualLock}"` : ``,
          ``,
          voiceLines.length > 0 ? `VOICE PROFILE:` : `VOICE PROFILE: (not set — add in Character Bible)`,
          ...voiceLines,
          ``,
          voiceLines.length > 0 ? `→ ELEVENLABS / AI TTS BRIEF:` : ``,
          voiceLines.length > 0 ? elevenlabsBrief : ``,
          voiceLines.length > 0 ? `  Stability: 0.65 | Similarity: 0.80 | Style: 0.40` : ``,
          ``,
          voiceLines.length > 0 ? `→ DIALOGUE DIRECTION:` : ``,
          voiceLines.length > 0 ? `"${c.name}" speaks with ${[c.voiceTone, c.voicePace].filter(Boolean).join(", ")} delivery.${c.speechPatterns ? ` ${c.speechPatterns}` : ""}` : ``,
          c.notes ? `\nNOTES: ${c.notes}` : ``,
          ``,
        ].filter((l) => l !== undefined).join("\n");
      }),
    ].join("\n")
    : "";

  const header = [
    `${"█".repeat(60)}`,
    `  AI SHORT FILM PRODUCTION PACKAGE`,
    `  Generated by Niche Seeder — DOP Studio`,
    `  DP: ${dp.name}  |  Shots: ${shots.length}  |  AR: ${ar}`,
    `  ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`,
    `${"█".repeat(60)}`,
    ``,
    `HOW TO USE THIS PACKAGE:`,
    `  1. Generate Stage 1 character reference images (save them)`,
    `  2. For each Stage 2 video clip, attach the saved reference image`,
    `  3. Use the character consistency lock verbatim in every prompt`,
    `  4. Lock seed numbers across image tools for visual consistency`,
    characters.length > 0 ? `  5. Use Character Bible voice profiles for ElevenLabs / AI TTS` : ``,
    ``,
  ].join("\n");

  return header + charBibleSection + "\n" + stage1 + "\n" + stage2;
}

function buildMidjourneyPrompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = ""): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `[SUBJECT: ${identity.trim()} — preserve identity exactly] ` : "";
  const desc = sceneDesc.trim() ? `Scene: ${formatPromptSentence(sceneDesc)}` : "";
  const directorContext = directorHandoff.trim() ? `Director Lab context: ${summarizeDirectorHandoff(directorHandoff, 700)}. ` : "";
  const skinKeywords = buildSkinSSSPromptKeywords(scene, dp.id);
  return `${idBlock}${dp.moodWords.join(", ")} cinematic still, ${sceneLabel.toLowerCase()} shot, ` +
    `${genre} film, ${location}, ${timeOfDay}, ` +
    `${dp.lensSignature}, ` +
    `cinematography by ${dp.name} — ${dp.lightingPhilosophy.split(".")[0]}, ` +
    `${dp.colorSignature.split(".")[0]}, ` +
    `${dp.compositionalRules[0]}, ${dp.compositionalRules[1]}, ` +
    `${dp.keyTechniques.slice(0, 3).join(", ")}, ` +
    `${desc}${directorContext}` +
    `shot on film, ultra-detailed${skinKeywords}, ${ar} aspect ratio --ar ${ar.split(":")[0].replace(".", "")}:${ar.split(":")[1]?.split(" ")[0] || "1"} --v 6.1 --style raw --q 2`;
}

function buildNanoBananaPrompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = ""): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `[SUBJECT IDENTITY: ${identity.trim()} — exact preservation required] ` : "";
  const desc = sceneDesc.trim() ? `\nSCENE DESCRIPTION: ${sceneDesc.trim()}` : "";
  const directorContext = buildDirectorContextBlock(directorHandoff, 1200);
  const skinSection = isSkinFocusedShot(scene, dp.id)
    ? `\nSKIN & TEXTURE DIRECTION:\n` +
      `Ultra-detailed hyper-realistic skin texture. Visible pores, microhairs, capillaries, natural oil, asymmetry.\n` +
      `No digital smoothing. No beauty retouching. Light motivated by: ${timeOfDay}.\n` +
      (scene === "subsurface" ? `Subsurface scattering active — warm light transmitting through translucent skin tissue.\n` : "") +
      `NEGATIVE: plastic skin, waxy skin, airbrushed, ring flash, beauty dish, overlit, retouched.\n`
    : "";
  return `${idBlock}[CINEMATOGRAPHER STUDIO — ${dp.name.toUpperCase()}]\n` +
    `SCENE TYPE: ${sceneLabel}\nGENRE: ${genre}\nLOCATION: ${location}\nTIME: ${timeOfDay}\n` +
    `ASPECT RATIO: ${ar}${desc}\n\n` +
    `${directorContext}` +
    `VISUAL SYSTEM — ${dp.name}:\n` +
    `Lens: ${dp.lensSignature}\n` +
    `Lighting: ${dp.lightingPhilosophy}\n` +
    `Color: ${dp.colorSignature}\n` +
    `Movement: ${dp.movementStyle}\n\n` +
    `COMPOSITIONAL RULES:\n${dp.compositionalRules.map((r) => `· ${r}`).join("\n")}\n\n` +
    `KEY TECHNIQUES: ${dp.keyTechniques.join(", ")}\n` +
    `MOOD: ${dp.moodWords.join(", ")}\n` +
    `ICONIC REFERENCES: ${dp.iconicFilms.slice(0, 3).join(", ")}\n` +
    `${skinSection}\n` +
    `[OUTPUT: Cinematic still frame. Film grain. ${dp.era} visual aesthetic. No digital feel.]`;
}

function buildDALLEPrompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = ""): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `The subject is ${identity.trim()}. Preserve their appearance exactly. ` : "";
  const desc = formatPromptSentence(sceneDesc);
  const directorContext = directorHandoff.trim() ? `Director Lab context: ${summarizeDirectorHandoff(directorHandoff, 700)}. ` : "";
  const skinAddition = isSkinFocusedShot(scene, dp.id)
    ? `Ultra-detailed hyper-realistic skin texture with visible pores and natural imperfections. ${scene === "subsurface" ? "Subsurface scattering — warm light visibly transmitting through translucent skin. " : ""}Natural light only, no beauty retouching, no digital smoothing. `
    : "";
  return `A ${dp.moodWords[0].toLowerCase()}, ${dp.moodWords[1].toLowerCase()} cinematic film still. ` +
    `${sceneLabel} from a ${genre.toLowerCase()} film. ${desc}` +
    `${idBlock}${directorContext}` +
    `Location: ${location}. Time: ${timeOfDay}. ` +
    `Shot in the style of cinematographer ${dp.name} — known for ${dp.lightingPhilosophy.split(".")[0].toLowerCase()}, ` +
    `${dp.colorSignature.split(".")[0].toLowerCase()}. ` +
    `${dp.compositionalRules[0]}. ${dp.keyTechniques[0]}. ` +
    `${skinAddition}` +
    `Referencing visual style of: ${dp.iconicFilms.slice(0, 2).join(", ")}. ` +
    `${ar} aspect ratio. Photographic quality. Shot on film.`;
}

function buildSDXLPrompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = ""): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `${identity.trim()}, ` : "";
  const desc = sceneDesc.trim() ? `${sceneDesc.trim()}, ` : "";
  const directorContext = directorHandoff.trim() ? `Director Lab context: ${summarizeDirectorHandoff(directorHandoff, 700)}, ` : "";
  const skinTerms = isSkinFocusedShot(scene, dp.id)
    ? `ultra-detailed pore-level skin texture, hyper-realistic skin, visible pores and capillaries, natural skin imperfections, no retouching, ` +
      (scene === "subsurface" ? `subsurface scattering skin, warm light transmitting through translucent cheek, SSS glow, ` : "") +
      `motivated single natural light source, available light only, `
    : "";
  return `${idBlock}${desc}${directorContext}${dp.moodWords.join(", ")}, ${sceneLabel.toLowerCase()}, ` +
    `${genre.toLowerCase()} film, ${location}, ${timeOfDay}, ` +
    `cinematography ${dp.name} style, ${dp.keyTechniques.join(", ")}, ` +
    `${dp.colorSignature.split(".")[0]}, ${dp.lensSignature.split(",")[0]}, ` +
    `${dp.iconicFilms[0]} visual style, ${skinTerms}film grain, anamorphic, ` +
    `masterpiece, ultra-detailed, cinematic, 8k, sharp focus\n\n` +
    `NEGATIVE: digital look, sharp HDR, oversaturated, plastic skin, waxy skin, beauty retouch, airbrushed skin, video, TV, watermark, text, logo`;
}

const DP_VFX_DNA: Record<string, {
  lensBehavior: string;
  filmDamage: string;
  depthOfField: string;
  motionBlur: string;
  rackFocus: string;
}> = {
  deakins: {
    lensBehavior: "Clean anamorphic — controlled horizontal flares only on practical light sources. No chromatic aberration. Corrected in camera.",
    filmDamage: "Minimal grain structure — precise ISO control. Slight halation on practical highlights only. No artefacts.",
    depthOfField: "Deep focus with sharp highlight falloff. Bokeh smooth and intentional. Wide open but fully controlled.",
    motionBlur: "180-degree shutter only. Motion always clean during camera moves. No digital motion blur added.",
    rackFocus: "Slow, deliberate rack focus — earns its movement. Never snap focus. Pull timed to emotional beat, not action.",
  },
  lubezki: {
    lensBehavior: "Ultra-wide anamorphic squeeze on key shots. Heavy lens flare accepted — never corrected. Barrel distortion at edge of frame as immersive texture.",
    filmDamage: "Organic grain — pushed film stock texture. Exposure variations within a take as intentional texture, not error.",
    depthOfField: "Shallow to mid — everything in motion, nothing fully resolved. Subjects sharp while world breathes around them.",
    motionBlur: "Full 360-degree shutter sweep on circular moves. Motion blur is part of the immersion — never fight it.",
    rackFocus: "No clean rack focus — camera breathes naturally. If focus shifts, it follows the organic choreography of bodies moving through space.",
  },
  willis: {
    lensBehavior: "No flare — light sources fully controlled. No aberration visible. Glass chosen for opacity and shadow depth, not character.",
    filmDamage: "Heavy grain pushed from high-contrast print. Deep shadow grain is coarse and deliberate — printed darkness.",
    depthOfField: "Extremely deep focus — everything sharp, nothing soft. Subjects in shadow, backgrounds in focus. Darkness, not blur.",
    motionBlur: "No motion blur — locked-off camera. When there is motion, it is still and crisp. Stillness is the VFX.",
    rackFocus: "No rack focus. Willis refused to use the focus pull as an emotional device. If someone is in shadow, they stay in shadow.",
  },
  hall: {
    lensBehavior: "Deliberate lens flare as narrative punctuation — golden, diffused, intentional. Flare arrives when the scene needs it.",
    filmDamage: "Silk-diffused grain — soft, warm, slightly worn. High-contrast beauty halation on backlit subjects.",
    depthOfField: "Shallow — creamy bokeh behind backlit subjects. The blurred world behind the subject glows.",
    motionBlur: "Graceful crane motion with 180-degree shutter warmth. Blur on intentional crane sweeps carries emotional weight.",
    rackFocus: "Slow revelation rack focus from extreme close-up detail to wide emotional context — his signature reveal.",
  },
  doyle: {
    lensBehavior: "Extreme chromatic aberration on edges — neon bleed, colour fringing left intact. Lens character over technical cleanliness.",
    filmDamage: "Step-printed motion artefacts in slow-motion sequences. High-speed stock grain — colour noise accepted as texture.",
    depthOfField: "Mixed — extreme telephoto compression with shallow focus on subject against neon-blurred city wash.",
    motionBlur: "Speed-ramped blur as emotional punctuation. Slow motion treated as longing, not action. Blur is poetic.",
    rackFocus: "Snap rack focus from texture to subject — fabric, food, skin, then face. Intimacy through abrupt focus shift.",
  },
  kaminski: {
    lensBehavior: "Bleach-bypass desaturation affecting lens contrast. Overexposed window sources intentionally bloom — clipping as realism.",
    filmDamage: "High-speed documentary grain — pushed stock artefacts. Crash-zoom introduces focus breathing as intent, not error.",
    depthOfField: "Shallow in chaos — rack focus during action as the camera fights to find its subject.",
    motionBlur: "Whip-pan motion blur as war chaos. Shutter left open during action — motion blur as violence.",
    rackFocus: "Aggressive rack focus during confrontation — camera struggling for focus mirrors subject struggling for survival.",
  },
  storaro: {
    lensBehavior: "Strong colour gel effect on lens — warm source colours bleed into frame. No flare, but colour temperature contamination.",
    filmDamage: "Rich Technicolor-era grain structure — warm and painterly. Shadow grain carries amber undertone.",
    depthOfField: "Mid-range focus — entire psychological field in view. Architecture and subject share the depth plane.",
    motionBlur: "Slow dolly motion with 180-degree shutter warmth. Motion blur is painterly, not kinetic.",
    rackFocus: "Slow pull from architecture to subject — political and spatial context resolves into human face.",
  },
  pfister: {
    lensBehavior: "IMAX-scale clean optics — maximum resolution, no aberration. Glass chosen for sharpness at epic scale.",
    filmDamage: "IMAX film grain — coarse at close range, invisible at scale. City surfaces carry grain like infrastructure.",
    depthOfField: "Deep — everything sharp, scale maximised. Human figure in sharp focus against in-focus city.",
    motionBlur: "Helicopter aerial motion with clean shutter. Vehicle motion carries motion blur that communicates scale.",
    rackFocus: "Slow epic rack focus from city infrastructure to human face — scale compression as dramatic reveal.",
  },
  young: {
    lensBehavior: "Vintage Cooke lens character — subtle breathing, warm micro-aberration at edges. No correction of period glass.",
    filmDamage: "16mm grain texture — intimate, warm, present. Grain is a dignifying texture, not degradation.",
    depthOfField: "Very shallow — wide open T1.3. Subject fills frame, world falls away into warm darkness.",
    motionBlur: "Subtle breathing motion — handheld restraint. No dramatic motion blur. The camera waits.",
    rackFocus: "No rack focus in the traditional sense. Focus placed on skin, held. The face is always the anchor.",
  },
  almendros: {
    lensBehavior: "Shooting directly into the light source — lens flare unavoidable and accepted. Silhouette optics. Naturalistically degraded.",
    filmDamage: "Impressionist-era grain — organic, golden, imprecise. Grain is warmth, not noise.",
    depthOfField: "Mid to deep — natural environment sharp. Subject silhouetted, landscape in focus behind.",
    motionBlur: "No motion — camera still. When the world moves through frame, it moves with natural motion blur.",
    rackFocus: "No rack focus — time of day IS the focus shift. As magic hour fades, colour temperature IS the transition.",
  },
  zsigmond: {
    lensBehavior: "Pre-flashed stock reduces contrast through the lens — milky highlight roll-off, fog-diffused definition.",
    filmDamage: "Pre-flashed film artefacts — reduced shadow density, elevated black level, fog-machine atmospheric grain.",
    depthOfField: "Mid — fog and haze reduce optical sharpness naturally. Focus softened by atmosphere, not optics.",
    motionBlur: "Slow zoom during action — zoom-as-dolly technique. Motion is creeping, not kinetic.",
    rackFocus: "Slow zoom-rack combo — Zsigmond's trademark: zoom and focus pulled simultaneously as dread builds.",
  },
  lubezki2: {
    lensBehavior: "Large-format wide clean optics — maximum field of view, controlled flare on environmental light sources.",
    filmDamage: "Minimal — digital clean large-format. Grain added in grade, not in camera. Technical precision.",
    depthOfField: "Deep — environmental scale requires everything sharp. Human in focus against sharp alien landscape.",
    motionBlur: "Phantom Flex high-speed blur for key action beats — technical precision motion blur at exact frame.",
    rackFocus: "Slow pull from environment scale to human detail — establishing scale before intimacy.",
  },

  // ── NATURAL SKIN / SSS / HYPER-REALISM VFX DNA ─────────────────────────────

  fraser: {
    lensBehavior: "Spherical primes — maximum resolution, zero aberration on skin close-ups. No anamorphic distortion when reading pore-level detail. ALEXA LF sensor captures sub-millimetre skin texture.",
    filmDamage: "Minimal digital grain — ALEXA LF native noise floor. On desert skin shots: fine luminance grain that reads as sweat and dust texture. Never colour noise.",
    depthOfField: "Ultra-shallow on skin portraits — T1.4 to T2. The iris, a pore, a bead of sweat in sharp focus while the rest of the face falls into smooth bokeh. World collapses to face.",
    motionBlur: "Zero motion blur on skin close-ups — static frame, held breath. The stillness IS the VFX. Any camera shake destroys the hyper-real detail.",
    rackFocus: "Slow focus pull from a specific skin detail (eyelash, pore, vein) to the full face — revelation by sharpness, not movement.",
  },
  morano: {
    lensBehavior: "50mm T1.3 Zeiss — natural perspective that matches human eye distance. No barrel distortion. Lens renders skin the way the eye remembers it, not how a camera usually flattens it.",
    filmDamage: "16mm organic grain — warm, present, skin-matching. Grain complements pore texture rather than obscuring it. Slight halation on window highlight falling on cheekbone.",
    depthOfField: "Very shallow T1.3 wide open — face sharpest element against soft room. Window light source visible as soft glowing bokeh circle behind subject.",
    motionBlur: "Breathing handheld — imperceptible movement that keeps the frame feeling alive without losing skin detail. No motion blur on skin — only on peripheral environment.",
    rackFocus: "No rack focus on skin portraits — focus is placed on the dominant eye and held. Morano does not shift focus during a skin study. The eye is the anchor.",
  },
  vhoytema: {
    lensBehavior: "IMAX 65mm System 65 — maximum resolving power on 15-perf film. Pore-level skin detail visible. Every line, capillary, and imperfection reads as biological truth at cinema scale.",
    filmDamage: "Kodak 500T pushed half-stop — IMAX grain that reads as organic skin texture. Film base adds warmth that digital cannot replicate. Shadow grain is coarse and living.",
    depthOfField: "Controlled shallow at 50mm — subject skin sharp, world behind collapses. The IMAX frame size creates natural depth separation that renders skin three-dimensionally.",
    motionBlur: "Completely static frame during skin close-ups. IMAX requires optical stillness — any motion creates uncontrolled blur at this resolution. The camera does not breathe here.",
    rackFocus: "Slow deliberate pull from out-of-focus environmental context into sharp skin detail — the world comes to rest on the face. Timed to narrative beat, never to action.",
  },

  // ── TRENDING GENRE SPECIALISTS VFX DNA ──────────────────────────────────────

  laustsen: {
    lensBehavior: "Anamorphic 2.39:1 with jewel-tone colour transmission — teal and amber colour contamination from practical gel sources bleeds into lens. Controlled horizontal flares from coloured practicals only. Gothic architecture creates natural vignette at frame edges.",
    filmDamage: "Rich shadow grain that holds colour — teal shadow grain, amber highlight bloom. Never flat or grey. The darkness has texture and chromatic life.",
    depthOfField: "Mid to shallow — subjects isolated against jewel-toned bokeh backgrounds. Practical light sources resolve as saturated colour circles in the out-of-focus field.",
    motionBlur: "Slow orbital camera motion — smooth Steadicam with 180-degree shutter. Motion blur is graceful and predatory. Fast cuts during action use minimal blur — impact is optical, not kinetic.",
    rackFocus: "Slow focus pull from environmental darkness into subject face — horror reveal through focus, not cutting. The world becomes sharp as danger approaches.",
  },
  libatique: {
    lensBehavior: "Canon K35 vintage glass — warm chromatic aberration at edges, purple fringing on overexposed practicals, intentional lens breathing during handheld. The lens is psychologically unstable.",
    filmDamage: "Pushed grain at high ISO — noise as psychological texture. Overexposed windows create bloom artefacts. Desaturation applied selectively as mental state deteriorates.",
    depthOfField: "Extremely shallow at psychological peak moments — only the subject's eye in focus, rest of face falling into blur. The world can no longer hold detail when the mind breaks.",
    motionBlur: "Handheld motion blur as psychological signature — the camera's instability mirrors the character's. At peak mania: over-cranked motion blur. At dissociation: dreamlike slow motion.",
    rackFocus: "Aggressive snap rack focus from background to foreground — paranoia as optics. The threat snaps into focus before the character registers it. Mirror reflections used as secondary focus plane.",
  },
  sandgren: {
    lensBehavior: "Panavision C-series anamorphic — horizontal flare streaks on all backlit and lens-facing sources. Warm amber flare at golden hour. Blue-streak flare at night. Flare IS the love language of the lens.",
    filmDamage: "Warm film grain — slightly pushed for texture but never gritty. The grain is romantic, not harsh. Halation on backlit hair and subjects against sky.",
    depthOfField: "Shallow to mid — subjects glow against warm bokeh backgrounds. Anamorphic bokeh is oval, elongated, romantic. Practical light sources in background resolve as warm ellipses.",
    motionBlur: "Flowing Steadicam with 180-degree shutter — motion is dance, blur is elegance. Long takes mean motion blur accumulates gently into emotional momentum.",
    rackFocus: "Slow rack focus from background detail (city, stars, crowd) into subject face at romantic beat — the world comes to rest on the person who matters. Times with musical or emotional crescendo.",
  },
  lesnie: {
    lensBehavior: "Panavision System 65 — clean heroic optics. Natural lens softening at wide angles for impressionistic landscape. No artificial chromatic aberration. Clarity serves myth.",
    filmDamage: "Kodak Vision-era film grain — warm, heroic. Grain visible in shadow areas of wide landscape shots. Portrait grain renders faces as painted, not photographed.",
    depthOfField: "Deep for landscape — entire mythological world in sharp focus, foreground to infinite horizon. Shallow for heroic portrait — face sharp, world falls away into epic bokeh.",
    motionBlur: "Aerial motion has appropriate directional blur. Ground-level tracking with characters uses gentle motion blur that communicates the weight of the quest. Nothing feels digital or weightless.",
    rackFocus: "Epic scale-to-intimate rack focus — from vast in-focus landscape to sharp heroic face. The camera acknowledges the human within the mythological scale.",
  },
  richardson: {
    lensBehavior: "Extreme wide-angle distortion — 14mm in confined action spaces makes walls lean and subjects loom. Anamorphic crash-zoom creates forward kinetic thrust. High-speed lens flare from practical explosions and fire.",
    filmDamage: "High-contrast print grain — pushed stocks in dark interior scenes. Overexposed highlights in action sequences create a burned, high-energy aesthetic. The image is under pressure.",
    depthOfField: "Mixed — deep focus for geography shots (both sides of confrontation sharp), then crash to ultra-shallow in extreme close-up during impact. The focal shift IS the action.",
    motionBlur: "Crash-zoom creates inherent zoom blur. Slow-motion action sequences use 96fps — extreme motion clarity during violence aestheticisation. Whip-pan transitions use directional blur as punctuation.",
    rackFocus: "No traditional rack focus — Richardson uses zoom instead of focus as his reveal tool. Crash-zoom from wide to extreme close-up IS the focus shift. Rapid and kinetic.",
  },
};

const SCENE_VFX_NOTES: Record<string, string> = {
  opening: "No VFX interruption — let the environment establish itself cleanly. Depth of field and natural exposure build the world.",
  establishing: "Aerial or wide VFX allowed: drone push or slow dolly establishing. No cuts. Single unbroken reveal.",
  confrontation: "Subtle push into subject during silence before peak. Minimal VFX — tension is structural, not technical.",
  reveal: "Shallow depth of field as reveal mechanism — world blurs as subject clarifies. Focus pull IS the VFX.",
  dialogue: "Locked off or very slow drift. No VFX distraction. The frame is held so the performance can breathe.",
  monologue: "Single-source motivated light as VFX. Slow imperceptible push into face. Nothing else moves.",
  action: "Motion blur as kinetic energy. Ramped speed at peak impact only. Camera violence mirrors physical violence.",
  death: "Everything slows. Shutter opens — motion blur spreads. Focus softens. Depth of field collapses as subject fades.",
  triumph: "Rack focus from detail to wide — world opening. Lens flare (if DP allows) as emotional release. Frame expands.",
  dream: "Rack focus drift — in and out of sharp. Grain increases. Motion blur softens all hard edges. Reality loses grip.",
  skinStudy: "ZERO camera movement. Frame locked. Depth of field ultra-shallow — single skin feature in perfect focus. Subsurface scattering is the VFX. Let the light transmit through skin. No digital smoothing, no skin retouching. Pores, lines, capillaries, microhairs — all intentional, all readable.",
  intimatePortrait: "Static hold at 50mm distance from subject face. Natural light only — motivated by window or practical. No fill. Shadow falls and stays. Slow imperceptible push over 10+ seconds only if needed. The performance is the VFX.",
  subsurface: "Backlight or side-window source angled to transmit through translucent skin areas — cheeks, ears, eyelids. Camera perpendicular to light source so SSS warmth is directly visible. Ultra-shallow depth of field. The skin literally glows from within. No artificial enhancement — this is physics.",
};

function buildVFXLayer(dp: DP, scene: string): string {
  const vfx = DP_VFX_DNA[dp.id] || {
    lensBehavior: "Motivated lens behavior — no gratuitous aberration. Glass serves the story.",
    filmDamage: "Controlled grain texture — present but not intrusive.",
    depthOfField: "Depth of field serves the emotional focus of the scene.",
    motionBlur: "Natural 180-degree shutter motion blur — cinematic standard.",
    rackFocus: "Focus pulls timed to dramatic beat.",
  };
  const sceneNote = SCENE_VFX_NOTES[scene] || "VFX serves the scene — nothing gratuitous.";
  return `── IN-CAMERA VFX / TECHNICAL LAYER ──────────────────────\n\n` +
    `LENS BEHAVIOR:\n${vfx.lensBehavior}\n\n` +
    `FILM DAMAGE / GRAIN:\n${vfx.filmDamage}\n\n` +
    `DEPTH OF FIELD:\n${vfx.depthOfField}\n\n` +
    `MOTION BLUR:\n${vfx.motionBlur}\n\n` +
    `RACK FOCUS TIMING:\n${vfx.rackFocus}\n\n` +
    `SCENE VFX NOTE:\n${sceneNote}\n\n` +
    `─────────────────────────────────────────────────────────`;
}

function buildRunwayPrompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = "", clipIndex?: number, totalClips?: number): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `[SUBJECT: ${identity.trim()} — identity, wardrobe and face FIXED throughout clip]\n` : "";
  const desc = sceneDesc.trim() ? `SCENE: ${sceneDesc.trim()}\n` : "";
  const vfxLayer = buildVFXLayer(dp, scene);
  const directorContext = buildDirectorContextBlock(directorHandoff);
  const clipNote = (clipIndex !== undefined && totalClips !== undefined)
    ? `CLIP ${clipIndex + 1} OF ${totalClips} — 10-second segment. Begins where CLIP ${clipIndex} ends. Maintain exact camera position, subject wardrobe, lighting continuity, and colour grade from previous clip.\n`
    : `CLIP DURATION: 10 seconds max (Runway Gen-4 Turbo limit). 24fps.\n`;
  const motionNote = `MOTION DIRECTION: ${dp.movementStyle.split(".")[0]}. Camera moves must start and end in a stable hold — do not begin or end mid-motion (disrupts clip stitching).\n`;
  return `[RUNWAY GEN-4 TURBO — CINEMATOGRAPHER STUDIO]\n` +
    `${clipNote}${motionNote}` +
    `${idBlock}${desc}` +
    `${directorContext}` +
    `SCENE TYPE: ${sceneLabel} — ${genre} film\n` +
    `LOCATION: ${location}\nLIGHT CONDITION: ${timeOfDay}\n` +
    `CAMERA: ${dp.movementStyle.split(".")[0]}\n` +
    `LENS: ${dp.lensSignature.split(",")[0]}\n` +
    `LIGHTING: ${dp.lightingPhilosophy.split(".")[0]}. Every light source motivated by location and time of day.\n` +
    `COLOR GRADE: ${dp.colorSignature.split(".")[0]}\n` +
    `MOOD: ${dp.moodWords.join(", ")}\n` +
    `CINEMATIC REFERENCE (grammar only — not costume): ${dp.iconicFilms.slice(0, 3).join(", ")}\n\n` +
    `${vfxLayer}\n\n` +
    `AUDIO: No native audio in Runway. Record or add sound in post: ${dp.name} sonic world — see DOP Brief Audio Direction.\n` +
    `OUTPUT: ${ar}, 24fps film grain, analog aesthetic. No text. No watermarks. Feature-film quality.`;
}

function buildGrokPrompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = "", clipIndex?: number, totalClips?: number): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `Subject: ${identity.trim()}. Their exact appearance — face, wardrobe, silhouette — must not change between clips.\n` : "";
  const desc = formatPromptSentence(sceneDesc);
  const directorContext = buildDirectorContextBlock(directorHandoff);
  const clipNote = (clipIndex !== undefined && totalClips !== undefined)
    ? `CLIP ${clipIndex + 1} OF ${totalClips} (10 sec each). This clip picks up exactly from the final frame of CLIP ${clipIndex}. Preserve: camera angle, lighting direction, subject position, colour temperature.\n`
    : `DURATION: 10 seconds (Grok Aurora limit per clip). If this is part of a sequence, each clip is generated separately and stitched in post.\n`;
  return `[GROK AURORA — CINEMATOGRAPHER STUDIO]\n\n` +
    `${clipNote}` +
    `${idBlock}` +
    `${directorContext}` +
    `SCENE: ${desc}${sceneLabel} from a ${genre} film.\n` +
    `LOCATION: ${location}. LIGHT: ${timeOfDay}.\n\n` +
    `VISUAL STYLE — ${dp.name.toUpperCase()} GRAMMAR:\n` +
    `Lighting philosophy: ${dp.lightingPhilosophy}\n` +
    `Colour signature: ${dp.colorSignature}\n` +
    `Lens package: ${dp.lensSignature}\n` +
    `Camera movement: ${dp.movementStyle.split(".")[0]}.\n` +
    `Composition: ${dp.compositionalRules[0]}. ${dp.compositionalRules[1]}.\n` +
    `In-camera VFX: ${buildVFXLayer(dp, scene).split("\n").filter(l => l.startsWith("LENS") || l.startsWith("DEPTH") || l.startsWith("MOTION")).join(" — ")}\n\n` +
    `MOOD: ${dp.moodWords.join(", ")}.\n` +
    `Reference grammar (not costume/actor): ${dp.iconicFilms.slice(0, 3).join(", ")}.\n\n` +
    `AUDIO NOTE (Grok Aurora has no native audio — add in post):\n` +
    `Diegetic: ${location.toLowerCase().includes("interior") ? "Room tone, controlled reverb, bounded acoustic space." : "Open environment, natural stereo spread, location-specific texture."}\n` +
    `Score direction: see Director Lab sound design notes for this scene.\n\n` +
    `OUTPUT: ${ar}, 24fps, film grain, cinematic grading. No text, no watermarks.`;
}

function buildKlingPrompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = "", clipIndex?: number, totalClips?: number): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `REFERENCE SUBJECT: ${identity.trim()}. Face, body, wardrobe and posture must stay identical across all clips.\n` : "";
  const desc = formatPromptSentence(sceneDesc);
  const directorContext = buildDirectorContextBlock(directorHandoff);
  const clipNote = (clipIndex !== undefined && totalClips !== undefined)
    ? `CLIP ${clipIndex + 1}/${totalClips} — 10-second segment. Start frame must match the end frame of CLIP ${clipIndex}. Lock: subject identity, camera side-line, light direction, colour temp.\n`
    : `DURATION: 10 seconds per clip (Kling 2.0 limit). Sequence clips in post for longer scenes.\n`;
  return `[KLING 2.0 — CINEMATOGRAPHER STUDIO]\n\n` +
    `${clipNote}${idBlock}` +
    `${directorContext}` +
    `SCENE TYPE: ${sceneLabel} | GENRE: ${genre}\n` +
    `LOCATION: ${location}\nLIGHTING CONDITION: ${timeOfDay}\n\n` +
    `CINEMATIC GRAMMAR — ${dp.name}:\n` +
    `· Lens: ${dp.lensSignature.split(",")[0]}\n` +
    `· Light: ${dp.lightingPhilosophy.split(".")[0]}\n` +
    `· Colour: ${dp.colorSignature.split(".")[0]}\n` +
    `· Movement: ${dp.movementStyle.split(".")[0]}\n` +
    `· Frame rule: ${dp.compositionalRules[0]}\n` +
    `· Key technique: ${dp.keyTechniques[0]}\n` +
    `· Depth of field: ${(buildVFXLayer(dp, scene).match(/DEPTH OF FIELD:\n([^\n]+)/) || ["", "Controlled shallow-to-mid"])[1]}\n\n` +
    `SCENE ACTION: ${desc}The ${sceneLabel.toLowerCase()} builds the emotional beat — movement earns the cut.\n\n` +
    `MOOD: ${dp.moodWords.join(" · ")}\n` +
    `VISUAL REFERENCE (grammar only): ${dp.iconicFilms[0]}, ${dp.iconicFilms[1]}\n\n` +
    `AUDIO: Kling has no native audio. For sound: use Director Lab SFX/ambience notes and score direction in DAW after export.\n` +
    `OUTPUT: ${ar}, 24fps, film grain, no text, no watermarks, feature-film quality.`;
}

// ── DP CAST ENGINE ───────────────────────────────────────────────────────────

type CastResult = {
  dp: DP;
  score: number;
  matchReasons: string[];
  dominantMatch: string;
};

const DP_CAST_SIGNALS: Record<string, { keywords: string[]; weight: number }[]> = {
  deakins: [
    { keywords: ["natural light", "single source", "motivated", "desert", "horizon", "amber", "cold blue", "silhouette", "austere", "contemplative", "desolate", "vast", "landscape", "sparse", "restrained", "prime lens", "deliberate", "noir", "night", "winter", "blade runner", "shawshank", "skyfall", "1917", "no country"], weight: 3 },
    { keywords: ["crime", "thriller", "rural", "barren", "shadow", "deep focus", "natural", "dusk", "dawn", "wide open", "negative space", "slow", "long take"], weight: 2 },
    { keywords: ["dramatic", "cinematic", "film", "grain", "dark", "moody", "atmospheric", "still"], weight: 1 },
  ],
  lubezki: [
    { keywords: ["long take", "continuous", "unbroken", "circular", "handheld", "magic hour", "available light", "no artificial", "nature", "forest", "jungle", "survival", "wilderness", "immersive", "visceral", "360", "revenant", "gravity", "birdman", "children of men", "tree of life"], weight: 3 },
    { keywords: ["wind", "breath", "organic", "raw", "natural", "environmental", "wide angle", "ultra wide", "golden hour", "orbit", "choreography"], weight: 2 },
    { keywords: ["action", "movement", "epic", "world", "sky", "earth", "war", "adventure"], weight: 1 },
  ],
  willis: [
    { keywords: ["shadow", "darkness", "underexposed", "top light", "power", "authority", "mafia", "godfather", "gangster", "manhattan", "ceiling light", "no fill", "high contrast", "symmetrical", "silhouette", "crime family", "organized crime", "locked off", "still camera", "mahogany", "dark interior"], weight: 3 },
    { keywords: ["crime", "noir", "drama", "male", "authority", "interior", "closed", "confined", "night", "candlelight", "single lamp", "oppressive"], weight: 2 },
    { keywords: ["dark", "moody", "shadow", "black", "ambiguous", "moral", "complex"], weight: 1 },
  ],
  hall: [
    { keywords: ["backlit", "golden", "lens flare", "suburban", "beauty", "melancholy", "poetic", "american beauty", "road to perdition", "butch cassidy", "in cold blood", "elegy", "nostalgia", "longing", "diffused", "silk diffusion", "backlight"], weight: 3 },
    { keywords: ["warm", "amber", "glow", "suburban", "family", "loss", "beauty in ugliness", "redemption", "bittersweet", "graceful", "crane"], weight: 2 },
    { keywords: ["drama", "emotional", "light", "warm", "afternoon", "summer", "golden"], weight: 1 },
  ],
  doyle: [
    { keywords: ["neon", "hong kong", "asian", "urban", "longing", "isolation", "rain", "wet pavement", "saturated", "in the mood for love", "hero", "chungking express", "2046", "happy together", "desire", "slow motion", "step print", "mirror", "reflection", "neon sign", "nightclub"], weight: 3 },
    { keywords: ["city", "night", "color", "saturated", "red", "green", "gold", "close up", "texture", "fabric", "food", "skin", "handheld", "telephoto", "urban loneliness"], weight: 2 },
    { keywords: ["romance", "obsession", "city", "night", "rain", "mood", "sensory"], weight: 1 },
  ],
  kaminski: [
    { keywords: ["war", "bleach bypass", "desaturated", "documentary", "schindler", "saving private ryan", "lincoln", "historical", "holocaust", "handheld chaos", "overexposed window", "high speed grain", "witness", "realism", "documentary feel", "crash zoom", "whip pan"], weight: 3 },
    { keywords: ["history", "violence", "trauma", "monochrome", "cold", "grey", "ash", "smoke", "soldier", "civilian", "survivor", "evidence"], weight: 2 },
    { keywords: ["drama", "war film", "history", "serious", "heavy", "moral weight"], weight: 1 },
  ],
  storaro: [
    { keywords: ["color psychology", "warm cool", "apocalypse now", "conformist", "reds", "last tango", "dick tracy", "painterly", "operatic", "political", "italian", "colour gel", "amber blue split", "warm cold contrast", "psychological color", "renaissance"], weight: 3 },
    { keywords: ["war", "revolution", "power", "architecture", "geometry", "political", "oppression", "passion", "sensual", "warm", "cold", "color theory"], weight: 2 },
    { keywords: ["drama", "political", "historical", "epic", "colour", "warm", "deep"], weight: 1 },
  ],
  pfister: [
    { keywords: ["imax", "batman", "dark knight", "inception", "nolan", "gotham", "city scale", "urban", "night city", "blue steel", "practical light", "helicopter", "aerial", "skyscraper", "architecture", "industrial", "scale", "hero shot", "low angle"], weight: 3 },
    { keywords: ["city", "action", "thriller", "glass", "steel", "concrete", "night", "rain", "large scale", "superhero", "heist", "psychological"], weight: 2 },
    { keywords: ["epic", "night", "urban", "crime", "thriller", "large", "imposing"], weight: 1 },
  ],
  young: [
    { keywords: ["underexposed", "intimate", "available light", "dignified", "arrival", "selma", "ain't them bodies saints", "a most violent year", "anti spectacle", "skin tone", "16mm", "35mm", "cooke", "quiet", "restrained", "dignified"], weight: 3 },
    { keywords: ["intimate", "dark", "shadow", "face", "close", "presence", "quiet", "still", "grace", "dignity", "civil rights", "protest", "community"], weight: 2 },
    { keywords: ["drama", "intimate", "character", "face", "human", "quiet", "serious"], weight: 1 },
  ],
  almendros: [
    { keywords: ["magic hour", "golden hour", "days of heaven", "silhouette", "pastoral", "impressionist", "wheat", "harvest", "prairie", "sunset", "dusk", "backlit", "nature", "painting", "tableau", "still camera", "landscape painting", "timeless"], weight: 3 },
    { keywords: ["natural", "outdoor", "field", "sky", "light", "agricultural", "rural", "farming", "historical", "period", "summer", "heat", "warmth"], weight: 2 },
    { keywords: ["nature", "beauty", "golden", "outdoor", "rural", "pastoral", "warm"], weight: 1 },
  ],
  zsigmond: [
    { keywords: ["mccabe", "deer hunter", "heaven's gate", "close encounters", "long goodbye", "frontier", "pre-flash", "fog", "haze", "snow", "winter", "desaturated", "muted", "earth tone", "desolation", "lonely", "american myth", "western frontier", "zoom"], weight: 3 },
    { keywords: ["winter", "cold", "fog", "mist", "haze", "frontier", "desolate", "melancholy", "american", "working class", "grief", "isolation", "rural"], weight: 2 },
    { keywords: ["winter", "cold", "dark", "american", "rural", "sad", "lonely"], weight: 1 },
  ],
  lubezki2: [
    { keywords: ["sci fi", "science fiction", "space", "alien", "martian", "prometheus", "large format", "planet", "hostile environment", "technology", "dariusz wolski", "ridley scott", "scale", "environmental"], weight: 3 },
    { keywords: ["space", "alien", "future", "technology", "planet", "desert", "survival", "large", "wide", "epic", "clean", "high key"], weight: 2 },
    { keywords: ["sci fi", "future", "tech", "space", "epic", "large", "scale"], weight: 1 },
  ],
  fraser: [
    { keywords: ["skin texture", "skin pores", "hyper-realistic skin", "subsurface scattering", "sss", "natural skin", "pore detail", "greig fraser", "dune", "zero dark thirty", "desert skin", "large format portrait", "unretouched", "skin study", "biological realism", "translucent skin"], weight: 3 },
    { keywords: ["natural light", "no beauty lighting", "motivated light", "available light", "close-up portrait", "skin close-up", "face detail", "intimate", "realistic", "texture", "desert", "epic portrait"], weight: 2 },
    { keywords: ["skin", "face", "portrait", "close-up", "natural", "realistic", "detail", "epic", "human"], weight: 1 },
  ],
  morano: [
    { keywords: ["window light", "north window", "overcast light", "natural light portrait", "reed morano", "handmaid's tale", "frozen river", "intimate portrait", "feminine", "soft light", "no fill", "available light", "quiet power", "raw intimacy", "soft diffusion"], weight: 3 },
    { keywords: ["intimate", "quiet", "portrait", "face", "soft", "natural", "window", "handheld", "skin", "close", "warm", "truth", "unfiltered"], weight: 2 },
    { keywords: ["intimate", "natural", "portrait", "quiet", "soft", "window", "light"], weight: 1 },
  ],
  vhoytema: [
    { keywords: ["imax", "oppenheimer", "interstellar", "hoyte van hoytema", "large format skin", "65mm portrait", "film grain skin", "kodak 500t", "atomic", "hyper-real", "imax close-up", "pore level", "analogue skin", "dunkirk", "her"], weight: 3 },
    { keywords: ["large format", "imax", "film", "grain", "analogue", "portrait", "skin", "close-up", "realistic", "texture", "warm", "scientific", "technological"], weight: 2 },
    { keywords: ["imax", "film", "grain", "portrait", "close-up", "realistic", "skin", "analogue"], weight: 1 },
  ],

  // ── TRENDING GENRE SPECIALISTS CAST SIGNALS ──────────────────────────────────

  laustsen: [
    { keywords: ["horror", "gothic", "dan laustsen", "shape of water", "crimson peak", "nightmare alley", "john wick", "teal and orange", "jewel tone", "underlighting", "candle", "bioluminescence", "dark fantasy", "creature", "gothic architecture", "coloured shadow", "dark romance", "predator", "supernatural", "flooded cinema", "derelict cinema", "submerged basement", "projector", "film reels", "storm tide", "haunting projection"], weight: 3 },
    { keywords: ["dark", "shadow", "colour", "horror", "gothic", "mystery", "night", "candlelight", "teal", "amber", "crimson", "creature", "action", "chase", "dance", "combat", "flooded", "submerged", "water", "cinema", "memory"], weight: 2 },
    { keywords: ["dark", "horror", "gothic", "colour", "shadow", "night", "mysterious"], weight: 1 },
  ],
  libatique: [
    { keywords: ["psychological", "black swan", "requiem for a dream", "whiplash", "joker", "matthew libatique", "obsession", "mania", "dissociation", "mental illness", "breakdown", "paranoia", "mirror", "fractured identity", "overexposed", "handheld close-up", "ballet", "music obsession", "darkness inside"], weight: 3 },
    { keywords: ["psychological", "obsession", "mania", "anxiety", "breakdown", "mental", "paranoia", "fractured", "unstable", "mirror", "close-up", "handheld", "claustrophobic", "dark drama", "thriller"], weight: 2 },
    { keywords: ["psychological", "obsession", "dark", "mental", "close-up", "unstable", "thriller", "drama"], weight: 1 },
  ],
  sandgren: [
    { keywords: ["romance", "musical", "la la land", "babylon", "linus sandgren", "no time to die", "american hustle", "first man", "lens flare", "magic hour romance", "golden hour love", "anamorphic flare", "dance", "love story", "contemporary drama", "jazz", "music", "aspiration", "nostalgia", "warm glow"], weight: 3 },
    { keywords: ["romance", "love", "warm", "musical", "dance", "golden", "amber", "flare", "anamorphic", "contemporary", "drama", "joy", "aspiration", "longing", "twilight", "city lights", "couple"], weight: 2 },
    { keywords: ["romance", "love", "warm", "drama", "golden", "musical", "dance", "city"], weight: 1 },
  ],
  lesnie: [
    { keywords: ["fantasy", "epic", "lord of the rings", "hobbit", "tolkien", "andrew lesnie", "middle earth", "quest", "heroic", "mythology", "ancient world", "landscape epic", "creature epic", "dwarf", "elf", "orc", "dragon", "wizard", "magic", "battle epic", "heroic portrait"], weight: 3 },
    { keywords: ["fantasy", "epic", "quest", "hero", "ancient", "mythological", "landscape", "battle", "adventure", "warrior", "magic", "creature", "world building", "grand", "fire", "torch"], weight: 2 },
    { keywords: ["fantasy", "epic", "hero", "quest", "ancient", "battle", "adventure", "magic"], weight: 1 },
  ],
  richardson: [
    { keywords: ["action", "kill bill", "inglourious basterds", "hateful eight", "django unchained", "casino", "jfk", "robert richardson", "tarantino", "slow motion violence", "crash zoom", "kinetic", "stylised violence", "anime action", "blood", "gun fight", "martial arts", "revenge", "western action", "heist action"], weight: 3 },
    { keywords: ["action", "violence", "kinetic", "fight", "chase", "confrontation", "western", "crime", "heist", "gun", "weapon", "combat", "slow motion", "stylised", "saturated", "revenge", "gangster"], weight: 2 },
    { keywords: ["action", "violence", "fight", "crime", "western", "kinetic", "stylised"], weight: 1 },
  ],
};

const CAST_STOPWORDS = new Set(["her", "him", "his", "she", "he", "they", "them", "film"]);

function castKeywordMatches(normalized: string, keyword: string): boolean {
  const clean = keyword.toLowerCase().trim();
  if (!clean || CAST_STOPWORDS.has(clean)) return false;
  if (clean.includes(" ")) return normalized.includes(clean);
  return new RegExp(`\\b${clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(normalized);
}

function castEngine(text: string, dps: DP[]): CastResult[] {
  const normalized = text.toLowerCase();

  return dps.map((dp) => {
    const signals = DP_CAST_SIGNALS[dp.id] || [];
    let score = 0;
    const matchReasons: string[] = [];

    for (const tier of signals) {
      for (const kw of tier.keywords) {
        if (castKeywordMatches(normalized, kw)) {
          score += tier.weight;
          if (tier.weight >= 2) {
            matchReasons.push(kw);
          }
        }
      }
    }

    // Bonus: direct DP name match
    if (castKeywordMatches(normalized, dp.name.toLowerCase())) score += 10;

    // Bonus: film title match
    for (const film of dp.iconicFilms) {
      if (castKeywordMatches(normalized, film.toLowerCase())) score += 5;
    }

    // Bonus: mood word match
    for (const mood of dp.moodWords) {
      if (castKeywordMatches(normalized, mood.toLowerCase())) score += 2;
    }

    // Derive dominant match reason from top signals hit
    const dominantMatch = matchReasons.length > 0
      ? `Matched on: ${matchReasons.slice(0, 3).join(", ")}`
      : `Visual affinity with ${dp.moodWords.slice(0, 2).join(", ")} aesthetic`;

    return { dp, score, matchReasons: matchReasons.slice(0, 5), dominantMatch };
  })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);
}

const DP_SONIC_DNA: Record<string, { texture: string; scoreTone: string; signature: string }> = {
  deakins: {
    texture: "Deliberate room tone as emotional mass. Single motivated ambient cue at a time. Silence between sounds is structural.",
    scoreTone: "Barely perceptible sustained string or low brass — one note held long. Score never announces itself. Restraint is the philosophy.",
    signature: "Deakins sonic world: every sound is earned and motivated. Nothing decorative. The quiet fills the frame the way his negative space does.",
  },
  lubezki: {
    texture: "Immersive environmental roar — wind against skin, breath, layered organic textures that build and recede. The world breathes.",
    scoreTone: "No conventional score. Environmental sound IS the music. Wind swell, rainfall density, distant thunder treated as orchestration.",
    signature: "Lubezki sound world: survival audio. Unprocessed nature. Distance and intimacy collapse into the same breath.",
  },
  willis: {
    texture: "Sub-bass room presence. Low-frequency hum of enclosed spaces. Deliberate near-silence punctuated by single stark diegetic sounds.",
    scoreTone: "No score — or a single low sustained organ or bass note barely audible. Sound as authority, not decoration.",
    signature: "Willis sonic world: the sound of power. Rooms hold silence. Dialogue lands like stones. The absence of ambient sound IS the sound design.",
  },
  hall: {
    texture: "Warm ambient wash — suburban hum, distant lawnmower, the specific sound of late afternoon. Beauty in the ordinary.",
    scoreTone: "Sparse piano with wide intervals. Strings enter reluctantly, only at the emotional peak. Warm analogue feel, slightly worn.",
    signature: "Hall sonic world: the sound of longing. Familiar environments made luminous. Everyday sound transformed into elegy.",
  },
  doyle: {
    texture: "Neon-soaked urban texture — rain on pavement, distant traffic, fluorescent flicker, muffled music from another room.",
    scoreTone: "Lo-fi string fragment or solo erhu/cello — melancholy, unresolved. Rhythm of city as percussion. Never clean or perfect.",
    signature: "Doyle sonic world: saturated urban longing. Sound bleeds between spaces the way his colour bleeds between frames.",
  },
  kaminski: {
    texture: "Documentary sound grain — field recording rawness, slight distortion, the noise of history. No acoustic treatment.",
    scoreTone: "Minimal, functional. Sparse strings in minor key — grief without sentimentality. Harsh ambient dominates over any score.",
    signature: "Kaminski sonic world: witness audio. Sound as evidence. The grain and distortion of events recorded as they happen.",
  },
  storaro: {
    texture: "Architecturally resonant — the sound of spaces with history. Stone, wood, the breath of old rooms. Rich reverb as narrative.",
    scoreTone: "Full orchestral underscore — warm strings, brass undertone. Colour and sound operate as one system. Sound is psychological.",
    signature: "Storaro sonic world: painterly, operatic. Sound has colour. Warm orchestration as emotional temperature.",
  },
  pfister: {
    texture: "City-scale practical ambience — vehicular roar, glass and steel resonance, the acoustic signature of infrastructure at night.",
    scoreTone: "Industrial electronic pulse — low synth drone beneath orchestral swell. Scale is everything. Sound fills the IMAX frame.",
    signature: "Pfister sonic world: urban mythology. The city breathes like a living machine. Sound matches the scale of architecture.",
  },
  young: {
    texture: "Intimate near-silence — the specific ambient of a room where someone is present. Breath. Fabric. Proximity.",
    scoreTone: "Minimal or absent score. What exists is sparse — low piano or quiet bass. Silence used with dignity and intention.",
    signature: "Young sonic world: anti-spectacle audio. Sound respects its subjects. Intimacy over drama. Quiet presence as power.",
  },
  almendros: {
    texture: "Pastoral natural environment — wind through crop fields, distant birdsong, the ambient of open sky. Time of day IS the sound.",
    scoreTone: "Near-absent score. Natural world as soundtrack. Magic hour sounds — insects, settling air, silence before dark.",
    signature: "Almendros sonic world: impressionist landscape audio. Sound is painted, not engineered. Nature as the only music.",
  },
  zsigmond: {
    texture: "Fog-diffused ambient — muffled frontier sounds, wind across open land, the acoustic isolation of remote environments.",
    scoreTone: "Sparse, melancholic strings or solo fiddle at distance. American frontier desolation. Score is heard through fog.",
    signature: "Zsigmond sonic world: epic loneliness. The acoustic space of myth-scale landscapes. Sound pre-flashed like his film stocks.",
  },
  lubezki2: {
    texture: "Scale ambient — vast planetary or atmospheric textures, the sound of environments hostile to human presence.",
    scoreTone: "Synthetic texture meeting orchestral swell. Technology and nature as opposing sonic forces. Grandeur over intimacy.",
    signature: "Wolski sonic world: monumental. The acoustic signature of civilisation encountering the incomprehensible.",
  },
  fraser: {
    texture: "Near-silence as primary texture — the sound of breath at extreme proximity, the acoustic detail of skin and clothing. The world falls away. What remains is presence.",
    scoreTone: "Minimal score — one instrument, low and sustained. Score exists only to hold the space the light creates. Nothing that calls attention to itself.",
    signature: "Fraser sonic world: hyper-real presence. Audio follows the light — close, unbeautified, true. Desert ambience when exterior; intimate breath and fabric when close.",
  },
  morano: {
    texture: "Interior softness — the specific quiet of a north-lit room. Distant ambient as context. Breath and small sounds enlarged by the intimacy of the frame.",
    scoreTone: "Solo cello or chamber string fragment — muted, close, intimate. Score that feels like it lives in the same room as the subject.",
    signature: "Morano sonic world: quiet feminine interiority. Sound at the proximity of the lens. The room breathes with the subject.",
  },
  vhoytema: {
    texture: "IMAX-scale breath — at close range, every physical sound is enlarged and significant. The grain of the film has an acoustic equivalent in the texture of ambience.",
    scoreTone: "Hans Zimmer-scale sustained texture — low, modal, filling vast acoustic space. At skin proximity: score drops away. The face is silent. The face is enough.",
    signature: "Van Hoytema sonic world: oscillates between vast orchestral scale and intimate silence. The cut between them — from cosmic to skin — is the signature.",
  },

  // ── TRENDING GENRE SPECIALISTS SONIC DNA ─────────────────────────────────────

  laustsen: {
    texture: "Jewel-toned silence punctuated by single diegetic sounds — a drip of water, a creature breath, a practical fire's crackle. Gothic architecture has a sonic reverb that belongs to no natural space.",
    scoreTone: "Dark romantic orchestral score — cello and low strings with occasional harp. Score lives in the same jewel-toned chromatic world as the light. Alexandre Desplat-register: beautiful and dangerous simultaneously.",
    signature: "Laustsen sonic world: the sound of gorgeous dread. Every sound is motivated and beautiful. Even the violence has a musical quality — the John Wick combat choreography has its own sonic rhythm.",
  },
  libatique: {
    texture: "Institutional ambience — fluorescent hum, distant crowd, the acoustic texture of spaces that contain and confine. As character deteriorates, ambient texture increases in chaos.",
    scoreTone: "Clint Mansell-register dissonance — string clusters, piano fragments that never resolve. Rhythm as obsession — repetitive motifs that build into mania. Silence as negative space at psychological peak.",
    signature: "Libatique sonic world: the sound of a mind under pressure. Ambience that feels like tinnitus. Score that doesn't comfort — it tightens. The audience feels what the character feels.",
  },
  sandgren: {
    texture: "Warm city ambient — distant jazz, traffic as rhythm, rain as melody. Interior warmth: the specific sound of a venue, a café, a rooftop at night. Sound cooperates with emotion the way light does.",
    scoreTone: "Jazz-informed romantic score — piano as primary melodic voice, strings building beneath. Justin Hurwitz-register: melody that arrives like a memory and stays like a feeling. Score leads — picture follows.",
    signature: "Sandgren sonic world: the sound of falling in love with a city and a person simultaneously. Music is diegetic and non-diegetic at the same time. The world is always slightly musical.",
  },
  lesnie: {
    texture: "Epic natural environment — wind across vast landscapes, distant army ambience, fire in great halls, the acoustic of ancient stone. The world has its own mythology-scale sound.",
    scoreTone: "Howard Shore-register full orchestral mythology — choir, brass, strings, ancient instruments. The score is as epic as the landscape. Every theme carries the weight of the quest.",
    signature: "Lesnie sonic world: the acoustic scale of myth. Sound is never small. Even intimate moments have the resonance of history around them. The silence after a battle is the loudest sound in the film.",
  },
  richardson: {
    texture: "High-impact kinetic audio — gunshot reverb in confined space, body impact as bass event, environmental chaos as layered SFX design. The sound of violence treated as choreography.",
    scoreTone: "Genre-varied but always propulsive — Morricone western tension, funk-soul action groove (Kill Bill), chamber string dread (psychological thriller). Score drives action as powerfully as the camera does.",
    signature: "Richardson sonic world: the sound of genre cinema at full confidence. Every sound design choice has swagger. The violence is musical, the score is violent. No apologies for spectacle.",
  },
};

const GENRE_SCORE_TONE: Record<string, string> = {
  "Crime / Noir": "Sparse low-register jazz — muted trumpet at distance, solo upright bass. Slow, deliberate, inevitable. Night tempo.",
  "Drama": "Single piano line with wide intervals. Strings enter softly and late. Emotionally honest — never manipulative or swelling ahead of the moment.",
  "Western": "Wind and distance as primary score. Spare acoustic guitar fragment. The land is the orchestra. Silence between notes matches the space between characters.",
  "Thriller": "Electronic tension drone — low oscillating pulse. Near-silence with sub-bass presence. Sound design and score fused into one texture.",
  "Sci-Fi": "Synthetic ambient texture — processed breath, low-frequency spatial hum, the acoustic signature of environments built, not born.",
  "Romance": "Warm string fragment — cello or violin, unresolved. Melody arrives incomplete. Ambient warmth beneath the musical line.",
  "Horror": "Sub-bass LFE presence. High-frequency absence that creates unease. Dissonant sustained tones. Sound design as threat before any image confirms it.",
  "War": "Reality sound over score. Distant artillery as ambient. Score only in the aftermath — sparse, grief-register. Sound never aestheticises violence.",
  "Fantasy": "Orchestral texture with unusual timbres — prepared piano, alto flute, period instruments. The score tells you this world has its own physics.",
  "Biography": "Period-authentic instrumental — sparse, chamber scale. No anachronistic production. Score is restrained and respectful of documented fact.",
};

const SCENE_SOUND_EVENTS: Record<string, string> = {
  opening: "Establish the acoustic environment before any visual information resolves. Ambient layers build slowly — let sound announce the world.",
  establishing: "Full location signature — the acoustic DNA of the space reads before the cut. Off-screen world audible. Spatial depth in the mix.",
  confrontation: "Ambient pulls back as tension peaks — brief near-silence before the break, then release. Sound mirrors the structural pressure of the scene.",
  reveal: "Silence, then single sound cue that belongs only to this subject. Their sonic signature. The world pauses to acknowledge them.",
  dialogue: "Stripped ambient — only what the room naturally holds. Breath is audible. The space between lines carries as much weight as the words.",
  monologue: "Single voice owns the acoustic space. The world recedes. Ambient barely present — the speaker and the void.",
  action: "Kinetic layered sound — movement, impact, environment responding to bodies in space. Rhythm of chaos, not randomness.",
  death: "Sound design collapses. Ambient drops. The texture of the world thins. One sustained tone remains where there was fullness.",
  triumph: "Sound opens — ambient releases, score enters with permission. The world expands acoustically to match the emotional release.",
  dream: "Real environmental sounds abstracted and distorted — familiar but wrong. Temporal blur in the processing. Memory texture.",
};

function getDiegeticSounds(location: string, timeOfDay: string): string {
  const loc = location.toLowerCase();
  const time = timeOfDay.toLowerCase();

  const locSounds: Record<string, string> = {
    "urban cityscape": "distant traffic flow, occasional siren at distance, concrete echo, vehicular low-frequency presence",
    "rural / countryside": "wind through foliage, birdsong, insect texture, the specific silence of land without architecture",
    "interior room": "room tone specific to surface materials, HVAC presence, the ambient of an enclosed human space",
    "wilderness / nature": "layered natural ambient — wind, water, animal presence, the acoustic depth of environments without human construction",
    "industrial space": "machinery low-frequency hum, metal resonance, the acoustic echo of large functional volumes",
    "historic architecture": "stone and wood resonance, centuries of acoustic memory, the specific reverb of walls that have held many voices",
    "desert / barren": "near-silence punctuated by wind, extreme spatial openness, the acoustic signature of absence",
    "coastal / ocean": "ocean breathing — wave rhythm as pulse, salt-air ambient, distant foghorn or buoy",
    "snow / winter": "muffled ambient, sound absorbed by snowfall, the acoustic compression of cold air",
    "underground": "subterranean resonance, pressure in the ears, the specific damp echo of spaces below the surface",
  };

  const timeSounds: Record<string, string> = {
    "magic hour (dusk)": "insects beginning, birds settling for night, the ambient shift as daylight colour temperature drops",
    "golden hour (dawn)": "first birdsong, dew-wet silence, the world before it has committed to the day",
    "midday harsh sun": "peak ambient — full insect texture, heat shimmer acoustic, the volume of maximum daylight",
    "overcast flat light": "muted ambient, sound slightly softened, the acoustic of a world under a lid",
    "deep night": "night ambient — reduced spatial presence, isolated sounds carry further, the acoustic of low activity",
    "blue hour pre-dawn": "pre-dawn near-silence — the quietest ambient of the day, the world holding its breath",
    "interior — artificial": "controlled ambient, HVAC systems, the sound of spaces designed to exclude the outside world",
    "storm light": "pressure change in the air, distant rolling thunder, wind gusts, the anticipatory acoustic of weather",
  };

  const locKey = Object.keys(locSounds).find((k) => loc.includes(k.split(" ")[0])) || "";
  const timeKey = Object.keys(timeSounds).find((k) => time.includes(k.split(" ")[0])) || "";

  const locStr = locSounds[locKey] || "environmental ambient specific to the location";
  const timeStr = timeSounds[timeKey] || "time-appropriate ambient texture";

  return `${locStr} — layered with ${timeStr}`;
}

function buildAudioDirection(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, directorHandoff = "", includeDirectorContext = true): string {
  const sonic = DP_SONIC_DNA[dp.id] || {
    texture: "Motivated ambient — only sounds that belong to the scene. Cinematic restraint.",
    scoreTone: "Sparse underscore — score supports without leading emotion.",
    signature: "Every sound serves the visual grammar of the frame.",
  };
  const diegetic = getDiegeticSounds(location, timeOfDay);
  const scoreTone = GENRE_SCORE_TONE[genre] || "Cinematic underscore — tempo and tone derived from scene and character state.";
  const sceneEvent = SCENE_SOUND_EVENTS[scene] || "Scene-appropriate sound design — ambient and score in service of the dramatic moment.";
  const indoorOutdoor = location.toLowerCase().includes("interior") ? "indoor" : "outdoor";
  const envNote = indoorOutdoor === "indoor"
    ? "Indoor acoustic treatment: controlled reverb tail, low-frequency room presence, sound bounded by walls."
    : "Outdoor acoustic field: open stereo image, natural reverb decay, spatial depth in the environment.";

  const directorContext = includeDirectorContext ? buildDirectorContextBlock(directorHandoff, 1200) : "";

  return `── AUDIO DIRECTION (Veo 3 Native Audio) ──────────────────\n\n` +
    `${directorContext}` +
    `DIEGETIC ENVIRONMENT:\n${diegetic}\n\n` +
    `AMBIENT TEXTURE — ${dp.name} sonic world:\n${sonic.texture}\n\n` +
    `SCENE EVENT DIRECTION — ${(SCENE_TYPES.find((s) => s.id === scene)?.label || scene)}:\n${sceneEvent}\n\n` +
    `SCORE TONE — ${genre}:\n${scoreTone}\n\n` +
    `ACOUSTIC SPACE: ${envNote}\n\n` +
    `DP SONIC SIGNATURE:\n${sonic.signature}\n\n` +
    `─────────────────────────────────────────────────────────`;
}

function buildVeo3Prompt(dp: DP, scene: string, genre: string, location: string, timeOfDay: string, ar: string, sceneDesc: string, identity: string, directorHandoff = "", clipIndex?: number, totalClips?: number): string {
  const sceneLabel = SCENE_TYPES.find((s) => s.id === scene)?.label || scene;
  const idBlock = identity.trim() ? `SUBJECT LOCK: ${identity.trim()} — face, wardrobe, and silhouette must be pixel-consistent across every clip in this sequence. ` : "";
  const desc = formatPromptSentence(sceneDesc);
  const audio = buildAudioDirection(dp, scene, genre, location, timeOfDay, directorHandoff, false);
  const directorContext = buildDirectorContextBlock(directorHandoff);

  const clipBlock = (clipIndex !== undefined && totalClips !== undefined)
    ? [
        `CLIP CONTINUITY — SEQUENCE GENERATION`,
        `This is CLIP ${clipIndex + 1} of ${totalClips} × 8-second segments (Veo 3 native limit: 8 sec per clip).`,
        `Total scene duration target: ~${totalClips * 8} seconds.`,
        clipIndex > 0
          ? `CONTINUITY FROM CLIP ${clipIndex}: Pick up exactly from the final frame. Match: camera angle, lens height, lighting direction, colour temperature, subject position and wardrobe. Do NOT reset the environment.`
          : `CLIP 1 of ${totalClips}: Establish the visual world clearly — DP, lighting, colour grade, and subject identity set here carry through all subsequent clips.`,
        `END FRAME NOTE: The final frame of this clip must flow directly into CLIP ${clipIndex + 2 <= totalClips ? clipIndex + 2 : "FINAL"}. Hold the camera movement — do not cut or snap at the end.`,
      ].join("\n")
    : `CLIP DURATION: 8 seconds (Veo 3 hard limit). For scenes longer than 8 seconds, use the Clip Sequence Planner below to generate each 8-second clip with continuity bridging instructions.`;

  return `[GOOGLE VEO 3 — CINEMATOGRAPHER STUDIO]\n\n` +
    `${clipBlock}\n\n` +
    `SCENE: ${sceneLabel} from a ${genre.toLowerCase()} film.\n` +
    `${idBlock}${desc}\n` +
    `${directorContext}` +
    `VISUAL DIRECTION — ${dp.name.toUpperCase()}:\n` +
    `Lighting philosophy: ${dp.lightingPhilosophy}\n` +
    `Colour signature: ${dp.colorSignature}\n` +
    `Movement rule: ${dp.movementStyle}\n` +
    `Lens package: ${dp.lensSignature.split(",")[0]}. Location: ${location}. Light condition: ${timeOfDay}.\n` +
    `Compositional rules: ${dp.compositionalRules[0]}. ${dp.compositionalRules[1]}.\n` +
    `Key technique: ${dp.keyTechniques[0]}.\n\n` +
    `${audio}\n\n` +
    `OUTPUT: ${ar}, 24fps, film grain, analog texture. No text overlays. No watermarks. Feature-film quality. Native audio ON.`;
}

function deriveElevenLabsSettings(char: Character): { stability: number; similarity_boost: number; style: number } {
  const tone = char.voiceTone.toLowerCase();
  const pace = char.voicePace.toLowerCase();
  let stability = 0.65;
  let similarity = 0.80;
  let style = 0.40;
  if (tone.includes("calm") || pace.includes("measured") || pace.includes("slow")) stability = 0.78;
  if (tone.includes("whisper") || tone.includes("soft")) { stability = 0.85; style = 0.20; }
  if (tone.includes("intense") || tone.includes("dramatic") || tone.includes("commanding")) { style = 0.65; similarity = 0.75; }
  if (pace.includes("fast") || tone.includes("nervous") || tone.includes("erratic")) stability = 0.42;
  if (tone.includes("dry") || tone.includes("deadpan") || tone.includes("monotone")) { style = 0.15; stability = 0.82; }
  if (char.voiceAccent && !char.voiceAccent.toLowerCase().includes("neutral")) similarity = 0.72;
  return { stability: Math.round(stability * 100) / 100, similarity_boost: Math.round(similarity * 100) / 100, style: Math.round(style * 100) / 100 };
}

function buildDialogueExport(lines: DialogueLine[], characters: Character[], sceneDesc: string): string {
  const thinDivider = "─".repeat(60);
  const entries = lines.map((line, i) => {
    const char = characters.find((c) => c.id === line.characterId);
    const settings = char ? deriveElevenLabsSettings(char) : { stability: 0.65, similarity_boost: 0.80, style: 0.40 };
    const charName = char ? char.name : "UNASSIGNED";
    const elJson = JSON.stringify({
      voice_id: "PASTE_ELEVENLABS_VOICE_ID",
      model_id: "eleven_multilingual_v2",
      text: line.text,
      voice_settings: { stability: settings.stability, similarity_boost: settings.similarity_boost, style: settings.style, use_speaker_boost: true },
    }, null, 2);
    const dirNote = line.direction.trim() ? `[${line.direction.trim().toUpperCase()}] ` : "";
    return [
      `${thinDivider}`,
      `LINE ${String(i + 1).padStart(2, "0")} — ${charName.toUpperCase()}${char ? ` (${char.role.toUpperCase()})` : ""}`,
      `${thinDivider}`,
      `DIALOGUE: ${dirNote}"${line.text}"`,
      char?.voiceTone ? `TONE:     ${char.voiceTone}` : "",
      char?.voicePace ? `PACE:     ${char.voicePace}` : "",
      char?.speechPatterns ? `PATTERNS: ${char.speechPatterns}` : "",
      ``,
      `ELEVENLABS API PAYLOAD:`,
      elJson,
      ``,
      char?.voiceAccent ? `ACCENT NOTE: ${char.voiceAccent}` : "",
    ].filter((l) => l !== "").join("\n");
  });

  return [
    `${"█".repeat(60)}`,
    `  SCENE DIALOGUE — ELEVENLABS PRODUCTION SCRIPT`,
    `  Generated by Niche Seeder — DOP Studio`,
    `  ${new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}`,
    `${"█".repeat(60)}`,
    ``,
    sceneDesc.trim() ? `SCENE: ${sceneDesc.trim()}` : "",
    `LINES: ${lines.length}  |  CAST: ${[...new Set(lines.map((l) => l.characterId).filter(Boolean))].length} characters`,
    ``,
    `HOW TO USE:`,
    `  1. Get your ElevenLabs voice_id for each character at elevenlabs.io`,
    `  2. Replace PASTE_ELEVENLABS_VOICE_ID in each payload`,
    `  3. POST each payload to https://api.elevenlabs.io/v1/text-to-speech/{voice_id}`,
    `  4. Assemble audio clips in order for your scene`,
    ``,
    ...entries,
    ``,
    `${"─".repeat(60)}`,
    `PYTHON SNIPPET (pip install elevenlabs):`,
    `${"─".repeat(60)}`,
    `from elevenlabs import ElevenLabs`,
    `client = ElevenLabs(api_key="YOUR_API_KEY")`,
    `audio = client.text_to_speech.convert(`,
    `    voice_id="YOUR_VOICE_ID",`,
    `    model_id="eleven_multilingual_v2",`,
    `    text="Your dialogue line here",`,
    `    voice_settings=VoiceSettings(stability=0.65, similarity_boost=0.80, style=0.40)`,
    `)`,
  ].filter((l) => l !== "").join("\n");
}

function CharacterForm({ char, onChange, onSave, onCancel }: {
  char: Character;
  onChange: (c: Character) => void;
  onSave: (c: Character) => void;
  onCancel: () => void;
}) {
  const field = (label: string, key: keyof Character, placeholder: string, multiline?: boolean) => (
    <div>
      <p className="text-[8px] text-white/30 tracking-[0.15em] mb-1">{label}</p>
      {multiline ? (
        <textarea value={char[key] as string} onChange={(e) => onChange({ ...char, [key]: e.target.value })}
          placeholder={placeholder} rows={2}
          className="w-full bg-black/40 border border-white/8 text-white/60 text-[10px] px-2 py-1.5 outline-none focus:border-red-500/40 placeholder:text-white/12 resize-none" />
      ) : (
        <input value={char[key] as string} onChange={(e) => onChange({ ...char, [key]: e.target.value })}
          placeholder={placeholder}
          className="w-full bg-black/40 border border-white/8 text-white/60 text-[10px] px-2 py-1.5 outline-none focus:border-red-500/40 placeholder:text-white/12" />
      )}
    </div>
  );

  return (
    <div className="border border-red-500/20 bg-red-500/[0.02] p-3 space-y-3">
      <p className="text-[9px] tracking-[0.2em] text-red-400/70 font-bold">{char.name ? `EDITING: ${char.name.toUpperCase()}` : "NEW CHARACTER"}</p>

      {/* Name + Role */}
      <div className="grid grid-cols-2 gap-2">
        {field("NAME", "name", "e.g. Sarah Chen")}
        <div>
          <p className="text-[8px] text-white/30 tracking-[0.15em] mb-1">ROLE</p>
          <select value={char.role} onChange={(e) => onChange({ ...char, role: e.target.value as CharacterRole })}
            className="w-full bg-black/40 border border-white/8 text-white/60 text-[10px] px-2 py-1.5 outline-none focus:border-red-500/40">
            {(["protagonist", "antagonist", "supporting", "narrator"] as CharacterRole[]).map((r) => (
              <option key={r} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Visual */}
      <div className="border-t border-white/5 pt-2">
        <p className="text-[7px] text-white/20 tracking-[0.2em] mb-2">VISUAL LOCK — injected into every image &amp; video prompt</p>
        {field("APPEARANCE", "appearance", "Physical traits — e.g. tall, 30s, sharp jawline, dark eyes, weathered skin", true)}
        {field("WARDROBE", "wardrobe", "Clothing — e.g. black tactical coat, silver chain, worn leather boots", true)}
      </div>

      {/* Voice */}
      <div className="border-t border-white/5 pt-2">
        <div className="flex items-center gap-1.5 mb-2">
          <Mic className="w-2.5 h-2.5 text-white/25" />
          <p className="text-[7px] text-white/20 tracking-[0.2em]">VOICE PROFILE — for ElevenLabs, AI TTS, and dialogue direction</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {field("TONE", "voiceTone", "e.g. Calm, commanding, dry")}
          {field("ACCENT", "voiceAccent", "e.g. Neutral American, British RP")}
          {field("PACE", "voicePace", "e.g. Measured, fast, halting")}
          {field("TIMBRE", "voiceTimbre", "e.g. Deep baritone, mid-range clear")}
        </div>
        {field("SPEECH PATTERNS", "speechPatterns", "e.g. Rarely uses contractions. Long pauses before key words. Formal register.", true)}
      </div>

      {field("NOTES (OPTIONAL)", "notes", "Backstory, emotional range, director notes...", true)}

      <div className="flex gap-2 pt-1">
        <button onClick={() => onSave(char)}
          className="flex items-center gap-1 px-3 py-1.5 border border-red-500/40 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-[9px] font-bold transition-all">
          <Save className="w-2.5 h-2.5" /> SAVE CHARACTER
        </button>
        <button onClick={onCancel}
          className="px-3 py-1.5 border border-white/10 text-white/35 hover:text-white/60 text-[9px] transition-all">
          CANCEL
        </button>
      </div>
    </div>
  );
}

export function CinematographerStudio() {
  const { toast } = useToast();

  const [selectedDP, setSelectedDP] = useState<DP | null>(null);
  const [sceneType, setSceneType] = useState("opening");
  const [genre, setGenre] = useState("Drama");
  const [location, setLocation] = useState("Urban cityscape");
  const [timeOfDay, setTimeOfDay] = useState("Magic hour (dusk)");
  const [aspectRatio, setAspectRatio] = useState("2.39:1 Scope");
  const [sceneDesc, setSceneDesc] = useState("");
  const [identity, setIdentity] = useState("");
  const [activeTab, setActiveTab] = useState("dopBrief");
  const [searchTerm, setSearchTerm] = useState("");
  const [savedPrompts, setSavedPrompts] = useState<SavedPrompt[]>([]);
  const [customDPs, setCustomDPs] = useState<DP[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customEra, setCustomEra] = useState("");
  const [customFilms, setCustomFilms] = useState("");
  const [customLight, setCustomLight] = useState("");
  const [customColor, setCustomColor] = useState("");
  const [customMood, setCustomMood] = useState("");
  const [directorHandoff, setDirectorHandoff] = useState("");
  const [shotCount, setShotCount] = useState(6);

  // Cast Engine
  const [castText, setCastText] = useState("");
  const [castResults, setCastResults] = useState<CastResult[]>([]);
  const [castRunning, setCastRunning] = useState(false);
  const [castDone, setCastDone] = useState(false);
  const [showCastEngine, setShowCastEngine] = useState(false);
  const [fromDirectorLab, setFromDirectorLab] = useState(false);

  // Character Bible
  const [characters, setCharacters] = useState<Character[]>([]);
  const [showCharBible, setShowCharBible] = useState(false);
  const [showCharForm, setShowCharForm] = useState(false);
  const [editingChar, setEditingChar] = useState<Character | null>(null);
  const [activeCharId, setActiveCharId] = useState<string | null>(null);

  // Scene Dialogue Writer
  const [dialogueLines, setDialogueLines] = useState<DialogueLine[]>([]);
  const [showDialogueWriter, setShowDialogueWriter] = useState(false);
  const [dialogueCopied, setDialogueCopied] = useState(false);

  // Scene Sequence Mode
  const [sequenceMode, setSequenceMode] = useState(false);
  const [lockedWorld, setLockedWorld] = useState<LockedWorld | null>(null);
  const [sequenceScenes, setSequenceScenes] = useState<SequenceScene[]>([]);
  const [seqSceneType, setSeqSceneType] = useState("opening");
  const [seqDesc, setSeqDesc] = useState("");
  const [seqModel, setSeqModel] = useState("veo3");
  const [expandedSeqScene, setExpandedSeqScene] = useState<string | null>(null);

  // Clip Sequence Planner
  const [clipPlannerOpen, setClipPlannerOpen] = useState(false);
  const [clipPlanModel, setClipPlanModel] = useState("veo3");
  const [clipPlanDuration, setClipPlanDuration] = useState(30);
  const [clipPlanDesc, setClipPlanDesc] = useState("");
  const [clipPlanResult, setClipPlanResult] = useState<{ clips: Array<{ clipNum: number; duration: number; description: string; prompt: string }> } | null>(null);
  const [expandedClip, setExpandedClip] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(promptHistoryKey);
      if (saved) setSavedPrompts(JSON.parse(saved));
      const customs = localStorage.getItem(customDPsKey);
      if (customs) setCustomDPs(JSON.parse(customs));
      const handoff = localStorage.getItem(directorHandoffKey);
      if (handoff) {
        setDirectorHandoff(handoff);
        setCastText(handoff);
        setShowCastEngine(true);
        setFromDirectorLab(true);
        setTimeout(() => {
          document.getElementById("dop-cast-engine")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 400);
        setTimeout(() => setFromDirectorLab(false), 5000);
        toast({ title: "Director Lab brief loaded", description: "DP Cast Engine is pre-filled — hit Cast DP to find your cinematographer." });
      }
      const chars = localStorage.getItem(characterBibleKey);
      if (chars) setCharacters(JSON.parse(chars));
      const dlg = localStorage.getItem(dialogueKey);
      if (dlg) setDialogueLines(JSON.parse(dlg));
    } catch {}
  }, [toast]);

  const allDPs = useMemo(() => [...DPS, ...customDPs], [customDPs]);

  const filteredDPs = useMemo(() => {
    if (!searchTerm) return allDPs;
    const t = searchTerm.toLowerCase();
    return allDPs.filter(
      (dp) =>
        dp.name.toLowerCase().includes(t) ||
        dp.nationality.toLowerCase().includes(t) ||
        dp.era.toLowerCase().includes(t) ||
        dp.iconicFilms.some((f) => f.toLowerCase().includes(t)) ||
        dp.moodWords.some((m) => m.toLowerCase().includes(t)),
    );
  }, [allDPs, searchTerm]);

  const qualityScore = useMemo(
    () => buildQualityScore(selectedDP, sceneType, genre, location, timeOfDay, sceneDesc),
    [selectedDP, sceneType, genre, location, timeOfDay, sceneDesc],
  );

  const prompts = useMemo(() => {
    if (!selectedDP) return {} as Record<string, string>;
    const shotList = buildDOPShotList(selectedDP, sceneType, genre, location, timeOfDay, sceneDesc, identity, directorHandoff, shotCount);
    return {
      dopBrief:   buildDOPBrief(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      shotList:   buildDOPShotListExport(selectedDP, shotList),
      midjourney: buildMidjourneyPrompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      nano:       buildNanoBananaPrompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      dalle:      buildDALLEPrompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      sdxl:       buildSDXLPrompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      runway:     buildRunwayPrompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      grok:       buildGrokPrompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      kling:      buildKlingPrompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      veo3:       buildVeo3Prompt(selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff),
      audioDirection: buildAudioDirection(selectedDP, sceneType, genre, location, timeOfDay, directorHandoff),
    };
  }, [selectedDP, sceneType, genre, location, timeOfDay, aspectRatio, sceneDesc, identity, directorHandoff, shotCount]);

  const dopShots = useMemo(
    () => selectedDP ? buildDOPShotList(selectedDP, sceneType, genre, location, timeOfDay, sceneDesc, identity, directorHandoff, shotCount) : [],
    [selectedDP, sceneType, genre, location, timeOfDay, sceneDesc, identity, directorHandoff, shotCount],
  );

  useEffect(() => {
    if (selectedDP && dopShots.length > 0) {
      try {
        localStorage.setItem("niche-seeder-dop-saved-shots", JSON.stringify({
          shots: dopShots,
          dpName: selectedDP.name,
          genre,
          location,
          timeOfDay,
          sceneDesc,
          identity,
          savedAt: new Date().toISOString(),
        }));
      } catch {}
    }
  }, [dopShots, selectedDP, genre, location, timeOfDay, sceneDesc, identity]);

  const TABS = [
    { key: "dopBrief",  label: "DOP BRIEF",    group: "plan" },
    { key: "shotList",  label: "SHOT LIST",    group: "plan" },
    { key: "veo3",      label: "VEO 3 ▸ 8s",  group: "video" },
    { key: "grok",      label: "GROK ▸ 10s",  group: "video" },
    { key: "runway",    label: "RUNWAY ▸ 10s", group: "video" },
    { key: "kling",     label: "KLING ▸ 10s",  group: "video" },
    { key: "midjourney",label: "MIDJOURNEY",   group: "image" },
    { key: "dalle",     label: "DALL-E 3",     group: "image" },
    { key: "sdxl",      label: "SDXL",         group: "image" },
    { key: "nano",      label: "NANO BANANA",  group: "image" },
  ];

  function handleCopy(key: string, text: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2000);
      toast({ title: "Prompt copied", description: "Ready to paste into your AI tool." });
    });
  }

  function handleSave() {
    if (!selectedDP) {
      toast({ title: "Cannot save", description: "Select a cinematographer first.", variant: "destructive" });
      return;
    }
    const entry: SavedPrompt = {
      id: Date.now().toString(),
      dpId: selectedDP.id,
      scene: sceneType,
      genre,
      model: activeTab,
      label: `${selectedDP.name} — ${SCENE_TYPES.find((s) => s.id === sceneType)?.label || sceneType}`,
      createdAt: new Date().toISOString(),
      prompt: prompts[activeTab] || "",
    };
    const updated = [entry, ...savedPrompts].slice(0, maxSavedPrompts);
    setSavedPrompts(updated);
    localStorage.setItem(promptHistoryKey, JSON.stringify(updated));
    toast({ title: "Prompt saved", description: "Added to your studio history." });
  }

  function handleDeleteSaved(id: string) {
    const updated = savedPrompts.filter((p) => p.id !== id);
    setSavedPrompts(updated);
    localStorage.setItem(promptHistoryKey, JSON.stringify(updated));
  }

  function handleLockWorld() {
    if (!selectedDP) {
      toast({ title: "No cinematographer selected", description: "Pick a DP before locking the world.", variant: "destructive" });
      return;
    }
    setLockedWorld({ dp: selectedDP, genre, location, timeOfDay, aspectRatio, identity });
    setSequenceScenes([]);
    setSequenceMode(true);
    toast({ title: "World locked", description: `${selectedDP.name}'s visual system is anchored. All scenes will inherit this world.` });
  }

  function handleUnlockWorld() {
    setLockedWorld(null);
    setSequenceMode(false);
    setSequenceScenes([]);
    toast({ title: "World unlocked", description: "Returned to single-scene mode." });
  }

  function handleAddSequenceScene() {
    if (!lockedWorld) return;
    const entry: SequenceScene = {
      id: Date.now().toString(),
      sceneType: seqSceneType,
      description: seqDesc.trim(),
    };
    setSequenceScenes((prev) => [...prev, entry]);
    setSeqDesc("");
    toast({ title: `Scene ${sequenceScenes.length + 1} added`, description: SCENE_TYPES.find((s) => s.id === seqSceneType)?.label });
  }

  function handleDeleteSequenceScene(id: string) {
    setSequenceScenes((prev) => prev.filter((s) => s.id !== id));
    if (expandedSeqScene === id) setExpandedSeqScene(null);
  }

  function handleMoveScene(id: string, dir: "up" | "down") {
    setSequenceScenes((prev) => {
      const idx = prev.findIndex((s) => s.id === id);
      if (idx === -1) return prev;
      const next = [...prev];
      const swap = dir === "up" ? idx - 1 : idx + 1;
      if (swap < 0 || swap >= next.length) return prev;
      [next[idx], next[swap]] = [next[swap], next[idx]];
      return next;
    });
  }

  function buildSeqPrompt(world: LockedWorld, scene: SequenceScene, model: string, index: number, total: number): string {
    switch (model) {
      case "midjourney": return buildMidjourneyPrompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity);
      case "nano":       return buildNanoBananaPrompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity);
      case "dalle":      return buildDALLEPrompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity);
      case "sdxl":       return buildSDXLPrompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity);
      case "runway":     return buildRunwayPrompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity, "", index, total);
      case "grok":       return buildGrokPrompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity, "", index, total);
      case "kling":      return buildKlingPrompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity, "", index, total);
      case "veo3":       return buildVeo3Prompt(world.dp, scene.sceneType, world.genre, world.location, world.timeOfDay, world.aspectRatio, scene.description, world.identity, "", index, total);
      default: return "";
    }
  }

  function buildClipPlan(world: LockedWorld, sceneDesc: string, model: string, targetDuration: number): { clips: Array<{ clipNum: number; duration: number; description: string; prompt: string }> } {
    const modelInfo = AI_MODEL_LIMITS[model] || AI_MODEL_LIMITS.veo3;
    const clipDuration = modelInfo.clip || 8;
    const clipCount = Math.max(1, Math.ceil(targetDuration / clipDuration));
    const sceneParts = clipCount === 1
      ? [sceneDesc || "Establish the scene fully."]
      : [
          `${sceneDesc ? sceneDesc + " — " : ""}Establish environment, DP, and subject. Set colour grade and lens language.`,
          ...Array.from({ length: clipCount - 2 }, (_, i) =>
            `Continuation clip ${i + 2}: Develop action. Match exact camera height, light direction, and wardrobe from clip ${i + 1}.`
          ),
          `Final clip ${clipCount}: Resolve the dramatic beat or land the transition. Match all continuity from clip ${clipCount - 1}.`,
        ];

    const clips = sceneParts.map((desc, i) => {
      const fakeScene: SequenceScene = { id: String(i), sceneType: "establishing", description: desc };
      return {
        clipNum: i + 1,
        duration: clipDuration,
        description: desc,
        prompt: buildSeqPrompt(world, fakeScene, model, i, clipCount),
      };
    });
    return { clips };
  }

  function handleExportSequence() {
    if (!lockedWorld || sequenceScenes.length === 0) return;
    const modelInfo = AI_MODEL_LIMITS[seqModel];
    const modelLine = modelInfo ? `Model: ${modelInfo.label} (${modelInfo.clip > 0 ? modelInfo.clip + "s per clip" : "still image"}) | ` : `Model: ${seqModel.toUpperCase()} | `;
    const header = `═══════════════════════════════════════\nSCENE SEQUENCE — ${lockedWorld.dp.name.toUpperCase()}\n${modelLine}Genre: ${lockedWorld.genre} | Location: ${lockedWorld.location}\n${lockedWorld.identity ? "Subject: " + lockedWorld.identity + "\n" : ""}═══════════════════════════════════════\n\n`;
    const total = sequenceScenes.length;
    const body = sequenceScenes.map((scene, i) => {
      const sceneLabel = SCENE_TYPES.find((s) => s.id === scene.sceneType)?.label || scene.sceneType;
      return `── SCENE ${String(i + 1).padStart(2, "0")} / ${total}: ${sceneLabel} ──\n${buildSeqPrompt(lockedWorld, scene, seqModel, i, total)}`;
    }).join("\n\n");
    const full = header + body;
    navigator.clipboard.writeText(full).then(() => {
      setCopiedKey("seq-export");
      setTimeout(() => setCopiedKey(null), 2000);
      toast({ title: "Full sequence copied", description: `${sequenceScenes.length} scenes for ${seqModel.toUpperCase()} — paste wherever you need.` });
    });
  }

  function handleCast() {
    if (!castText.trim()) return;
    setCastRunning(true);
    setCastDone(false);
    setCastResults([]);
    // Simulate analysis delay for UX
    setTimeout(() => {
      const results = castEngine(castText, allDPs);
      setCastResults(results);
      setCastRunning(false);
      setCastDone(true);
      if (results.length === 0) {
        toast({ title: "No strong match found", description: "Try adding more visual language — lighting, tone, location, genre cues.", variant: "destructive" });
      } else {
        toast({ title: `Cast complete — ${results[0].dp.name} recommended`, description: results[0].dominantMatch });
      }
    }, 1200);
  }

  function handleRandomize() {
    const pool = filteredDPs.length > 0 ? filteredDPs : DPS;
    setSelectedDP(pool[Math.floor(Math.random() * pool.length)]);
    setSceneType(SCENE_TYPES[Math.floor(Math.random() * SCENE_TYPES.length)].id);
    setGenre(GENRES[Math.floor(Math.random() * GENRES.length)]);
    setLocation(LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)]);
    setTimeOfDay(TIME_OF_DAY[Math.floor(Math.random() * TIME_OF_DAY.length)]);
    setAspectRatio(ASPECT_RATIOS[Math.floor(Math.random() * ASPECT_RATIOS.length)]);
    toast({ title: "Scene randomized", description: "New cinematographic world loaded." });
  }

  function handleAddCustomDP() {
    if (!customName.trim()) return;
    if (customDPs.length >= maxCustomDPs) {
      toast({ title: "Limit reached", description: `Max ${maxCustomDPs} custom DPs.`, variant: "destructive" });
      return;
    }
    const newDP: DP = {
      id: `custom-${Date.now()}`,
      name: customName.trim(),
      era: customEra.trim() || "Unknown",
      nationality: "International",
      iconicFilms: customFilms.split(",").map((f) => f.trim()).filter(Boolean),
      lensSignature: "Cinematic prime lenses",
      lightingPhilosophy: customLight.trim() || "Motivated natural light",
      colorSignature: customColor.trim() || "Cinematic color palette",
      movementStyle: "Deliberate camera movement",
      compositionalRules: ["Rule of thirds", "Lead space for movement"],
      keyTechniques: ["Film grain", "Available light"],
      moodWords: customMood.split(",").map((m) => m.trim()).filter(Boolean).slice(0, 5),
    };
    const updated = [...customDPs, newDP];
    setCustomDPs(updated);
    localStorage.setItem(customDPsKey, JSON.stringify(updated));
    setCustomName(""); setCustomEra(""); setCustomFilms(""); setCustomLight(""); setCustomColor(""); setCustomMood("");
    setShowCustomForm(false);
    toast({ title: "Cinematographer added", description: `${newDP.name} is now in your studio.` });
  }

  function handleDeleteCustom(id: string) {
    const updated = customDPs.filter((dp) => dp.id !== id);
    setCustomDPs(updated);
    localStorage.setItem(customDPsKey, JSON.stringify(updated));
    if (selectedDP?.id === id) setSelectedDP(null);
  }

  function handleSaveShotListToBoard() {
    if (!selectedDP) {
      toast({ title: "No DP selected", description: "Choose a DP before saving to the board.", variant: "destructive" });
      return;
    }
    const raw = localStorage.getItem(productionBoardKey);
    const existing = raw ? JSON.parse(raw) : [];
    const now = new Date().toISOString();
    const sceneLabel = SCENE_TYPES.find((s) => s.id === sceneType)?.label || sceneType;
    const entry = {
      id: `dop-${Date.now()}`,
      title: sceneDesc.trim() ? sceneDesc.trim().slice(0, 80) : `${sceneLabel} — ${selectedDP.name}`,
      project: genre,
      stage: "dop",
      description: sceneDesc.trim() || `${sceneLabel} in ${location} at ${timeOfDay}`,
      directorHandoff,
      dopName: selectedDP.name,
      shotList: prompts.shotList || "",
      promptNotes: currentPrompt,
      assetUrl: "",
      notes: `Aspect ratio: ${aspectRatio}\nLocation: ${location}\nTime: ${timeOfDay}\nIdentity: ${identity || "—"}`,
      createdAt: now,
      updatedAt: now,
    };
    localStorage.setItem(productionBoardKey, JSON.stringify([entry, ...(Array.isArray(existing) ? existing : [])]));
    toast({ title: "Saved to Production Board", description: "The DOP shot list is now trackable." });
  }

  function handleExportPackage() {
    if (!selectedDP || dopShots.length === 0) {
      toast({ title: "Nothing to export", description: "Select a DP and generate prompts first.", variant: "destructive" });
      return;
    }
    const text = buildProductionPackage(
      selectedDP,
      dopShots,
      identity,
      genre,
      location,
      timeOfDay,
      aspectRatio,
      sceneDesc,
      directorHandoff,
      prompts.midjourney || "",
      prompts.sdxl || "",
      prompts.dalle || "",
      prompts.veo3 || "",
      prompts.runway || "",
      prompts.kling || "",
      characters,
    );
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const slug = (sceneDesc.trim() || selectedDP.name).slice(0, 40).replace(/[^a-z0-9]+/gi, "-").toLowerCase();
    a.download = `production-package-${slug}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Production package downloaded", description: "Stage 1 (image refs) + Stage 2 (per-shot prompts) — start with Stage 1." });
  }

  // ── Character Bible handlers ──────────────────────────────
  function blankChar(): Character {
    return { id: Date.now().toString(), name: "", role: "protagonist", appearance: "", wardrobe: "", voiceTone: "", voiceAccent: "", voicePace: "", voiceTimbre: "", speechPatterns: "", notes: "" };
  }

  function saveCharacters(updated: Character[]) {
    setCharacters(updated);
    localStorage.setItem(characterBibleKey, JSON.stringify(updated));
  }

  function handleSaveChar(char: Character) {
    if (!char.name.trim()) { toast({ title: "Name required", variant: "destructive" }); return; }
    const updated = characters.find((c) => c.id === char.id)
      ? characters.map((c) => (c.id === char.id ? char : c))
      : [...characters, char];
    saveCharacters(updated);
    setShowCharForm(false);
    setEditingChar(null);
    toast({ title: `"${char.name}" saved to Character Bible` });
  }

  function handleDeleteChar(id: string) {
    saveCharacters(characters.filter((c) => c.id !== id));
    if (activeCharId === id) setActiveCharId(null);
  }

  function handleUseChar(char: Character) {
    const combined = [char.appearance, char.wardrobe].filter(Boolean).join(", ");
    setIdentity(combined);
    setActiveCharId(char.id);
    toast({ title: `${char.name} loaded`, description: "Identity field updated — prompts will lock to this character." });
  }

  // ── Dialogue Writer handlers ──────────────────────────────
  function saveDialogue(updated: DialogueLine[]) {
    setDialogueLines(updated);
    localStorage.setItem(dialogueKey, JSON.stringify(updated));
  }

  function addDialogueLine() {
    saveDialogue([...dialogueLines, { id: Date.now().toString(), characterId: characters[0]?.id ?? "", text: "", direction: "" }]);
  }

  function updateDialogueLine(id: string, patch: Partial<DialogueLine>) {
    saveDialogue(dialogueLines.map((l) => (l.id === id ? { ...l, ...patch } : l)));
  }

  function removeDialogueLine(id: string) {
    saveDialogue(dialogueLines.filter((l) => l.id !== id));
  }

  function moveDialogueLine(id: string, dir: -1 | 1) {
    const idx = dialogueLines.findIndex((l) => l.id === id);
    if (idx < 0) return;
    const next = idx + dir;
    if (next < 0 || next >= dialogueLines.length) return;
    const updated = [...dialogueLines];
    [updated[idx], updated[next]] = [updated[next], updated[idx]];
    saveDialogue(updated);
  }

  function handleExportDialogue() {
    if (dialogueLines.length === 0) { toast({ title: "No lines to export", variant: "destructive" }); return; }
    const text = buildDialogueExport(dialogueLines, characters, sceneDesc);
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dialogue-script-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Dialogue script exported", description: "Replace PASTE_ELEVENLABS_VOICE_ID with your character voice IDs." });
  }

  function handleCopyDialogueJSON() {
    const payload = dialogueLines.map((line) => {
      const char = characters.find((c) => c.id === line.characterId);
      const settings = char ? deriveElevenLabsSettings(char) : { stability: 0.65, similarity_boost: 0.80, style: 0.40 };
      return { character: char?.name ?? "unassigned", role: char?.role ?? "", text: line.text, direction: line.direction || null, elevenlabs: { voice_id: "PASTE_ELEVENLABS_VOICE_ID", model_id: "eleven_multilingual_v2", text: line.text, voice_settings: { ...settings, use_speaker_boost: true } } };
    });
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setDialogueCopied(true);
    setTimeout(() => setDialogueCopied(false), 2000);
  }

  const currentPrompt = prompts[activeTab] || "";

  return (
    <div className="min-h-screen bg-[#050a0f] text-white p-4 md:p-6">
      {/* Header */}
      <div className="mb-6 pb-5 border-b border-white/8">
        <div className="flex items-center gap-3 mb-2">
          <Film className="w-4 h-4 text-red-500" />
          <h1 className="text-xl md:text-2xl font-bold tracking-wider text-white">DOP STUDIO</h1>
          <span className="text-[9px] tracking-[0.2em] text-white/30 border border-white/15 px-2 py-0.5 uppercase">Cinematography Co-Director</span>
        </div>
        <p className="text-white/40 text-xs max-w-2xl leading-relaxed">
          Build production-ready cinematography plans the way a Director of Photography works: read the story, define the visual grammar, choose lens and movement, motivate light, protect continuity, then hand off clean prompts for image or video tools.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* LEFT COLUMN */}
        <div className="xl:col-span-2 space-y-4">

          {/* Cast Engine */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Eye className="w-3 h-3 text-red-500" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">HOW THE DOP WORKFLOW WORKS</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
              {DOP_WORKFLOW_STEPS.map((step) => (
                <div key={step.phase} className="border border-white/8 bg-black/30 p-3">
                  <p className="text-[8px] text-red-500/70 tracking-widest mb-1">{step.phase}</p>
                  <p className="text-[10px] text-white font-bold mb-1">{step.title}</p>
                  <p className="text-[8px] text-white/30 leading-relaxed">{step.detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Sound / Dialogue Ownership Panel */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Film className="w-3 h-3 text-red-500" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">SOUND · DIALOGUE · VFX — WHO HANDLES WHAT</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="border border-red-500/30 bg-red-500/5 p-3">
                <p className="text-[9px] text-red-400 font-bold tracking-widest mb-2">DIRECTOR LAB OWNS</p>
                <div className="space-y-1.5 text-[9px] text-white/55 leading-relaxed">
                  <p>· <span className="text-white/80">Dialogue</span> — what characters say, when it lands, what shot it belongs to</p>
                  <p>· <span className="text-white/80">SFX intent</span> — what sounds the story moment needs (gunshot, door, rain)</p>
                  <p>· <span className="text-white/80">VFX intent</span> — story-driven effects (explosion, apparition, weather)</p>
                  <p>· <span className="text-white/80">Music/score direction</span> — emotional target, genre, tempo, instrumentation brief</p>
                  <p>· <span className="text-white/80">Ambience reading</span> — environment, time of day, acoustic context</p>
                  <p>· <span className="text-white/80">Continuity narrative</span> — what must remain consistent across scenes</p>
                </div>
              </div>
              <div className="border border-white/10 bg-white/[0.02] p-3">
                <p className="text-[9px] text-white/60 font-bold tracking-widest mb-2">DOP STUDIO OWNS</p>
                <div className="space-y-1.5 text-[9px] text-white/55 leading-relaxed">
                  <p>· <span className="text-white/80">Lens &amp; focal length</span> — how it is photographed, not what happens</p>
                  <p>· <span className="text-white/80">Light motivation</span> — translates Director Lab's ambience into actual light sources</p>
                  <p>· <span className="text-white/80">Camera movement</span> — earns every inch of motion from story intent</p>
                  <p>· <span className="text-white/80">Colour grade direction</span> — palette, contrast, saturation, film texture</p>
                  <p>· <span className="text-white/80">In-camera VFX</span> — grain, depth of field, rack focus, motion blur</p>
                  <p>· <span className="text-white/80">Model-ready prompts</span> — translates all of the above into generation-ready text</p>
                  <p>· <span className="text-white/80">Veo 3 audio direction</span> — converts sound intent into native Veo 3 audio blocks</p>
                </div>
              </div>
            </div>
            <div className="mt-3 border border-red-500/15 bg-black/30 p-2.5">
              <p className="text-[8px] text-red-500/60 leading-relaxed">
                <span className="text-red-500/80 font-bold">RULE:</span> Director Lab gives the emotional and narrative reason for every sound and visual. DOP Studio decides HOW to photograph and output it. For models with native audio (Veo 3), DOP Studio's Audio Direction block handles the full translation. For all other video models (Grok, Runway, Kling), sound is added in your DAW/edit suite after export.
              </p>
            </div>
          </div>

          {/* AI Model Duration Guide */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-3 h-3 text-red-500" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">AI MODEL CLIP LIMITS — KNOW BEFORE YOU GENERATE</span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {Object.entries(AI_MODEL_LIMITS).filter(([, m]) => m.clip > 0).map(([key, m]) => (
                <div key={key} className={cn("border p-2.5", m.audioNative ? "border-red-500/30 bg-red-500/5" : "border-white/8 bg-black/30")}>
                  <p className="text-[8px] text-red-500/70 font-bold tracking-widest mb-1">{m.label}</p>
                  <p className="text-xl font-black text-white leading-none">{m.clip}s</p>
                  <p className="text-[8px] text-white/25 mt-1 leading-relaxed">{m.notes}</p>
                  {m.audioNative && <p className="text-[7px] text-red-500/60 mt-1 font-bold">✦ NATIVE AUDIO</p>}
                </div>
              ))}
            </div>
            <p className="text-[8px] text-white/25 mt-2 leading-relaxed">
              For scenes longer than one clip: use the Clip Sequence Planner (below the generated prompt). It calculates how many clips your scene needs and generates each prompt with continuity bridging so the clips stitch cleanly.
            </p>
          </div>

          <div id="dop-cast-engine" className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-3 h-3 text-red-500" />
                <span className="text-[10px] tracking-[0.25em] text-white/50">DP CAST ENGINE</span>
                <span className="text-[8px] bg-red-500/8 border border-red-500/20 text-red-500/70 px-1.5 py-0.5">AI MATCH</span>
              </div>
              <button
                onClick={() => setShowCastEngine(!showCastEngine)}
                className="text-[9px] text-white/25 hover:text-white/60 transition-all"
              >
                {showCastEngine ? "CLOSE" : "OPEN"}
              </button>
            </div>
            {fromDirectorLab && (
              <div className="flex items-center gap-2 border border-red-500/30 bg-red-500/5 px-3 py-2 mb-3 text-[9px] font-mono text-red-400/80">
                <Clapperboard className="w-3 h-3 shrink-0" />
                Director Lab brief loaded — cast engine is pre-filled. Hit CAST DP to find your cinematographer.
              </div>
            )}

            {!showCastEngine && (
              <p className="text-[9px] text-white/20">
                Paste a script, scene description, or full treatment — the engine reads it and assigns the best DP for the job.
              </p>
            )}

            {showCastEngine && (
              <div className="space-y-3">
                <p className="text-[9px] text-white/25 leading-relaxed">
                  Paste any scene description, script extract, episode treatment, or visual brief. The engine reads the visual language and matches it against each DP's lighting philosophy, lens grammar, mood vocabulary, and cinematic references.
                </p>
                <textarea
                  value={castText}
                  onChange={(e) => { setCastText(e.target.value); setCastDone(false); setCastResults([]); }}
                  placeholder={`Example:\n"Rain-soaked urban alleyway at deep night. A detective stands under a single practical lamp. Deep shadow. High contrast. Crime noir. The city is a character. Hard, geometric architecture. Desolate beauty."`}
                  rows={5}
                  className="w-full bg-black/50 border border-white/8 text-white/60 text-[9px] px-3 py-2 outline-none focus:border-red-500/40 placeholder:text-white/15 resize-none leading-relaxed"
                />
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCast}
                    disabled={!castText.trim() || castRunning}
                    className={cn(
                      "flex items-center gap-1.5 px-4 py-1.5 border text-[9px] font-bold tracking-wider transition-all",
                      castRunning
                        ? "border-red-500/20 text-red-500/40 cursor-wait"
                        : "border-red-500/50 bg-red-500/5 hover:bg-red-500/10 text-red-500",
                    )}
                  >
                    <Cpu className="w-2.5 h-2.5" />
                    {castRunning ? "ANALYSING..." : "CAST DP"}
                  </button>
                  {castDone && castResults.length > 0 && (
                    <span className="text-[9px] text-white/25">{castResults.length} match{castResults.length > 1 ? "es" : ""} ranked</span>
                  )}
                </div>

                {castRunning && (
                  <div className="border border-red-500/10 bg-black/30 p-3">
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                      <span className="text-[9px] text-red-500/60">Reading visual language — matching against {allDPs.length} cinematographers...</span>
                    </div>
                  </div>
                )}

                {castDone && castResults.length === 0 && (
                  <div className="border border-red-500/20 bg-red-500/5 p-3">
                    <p className="text-[9px] text-red-400/70">No strong visual match found. Add more specific language — lighting type, location, mood words, genre, or reference films.</p>
                  </div>
                )}

                {castResults.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[8px] text-white/20 tracking-wider">CAST RESULTS — RANKED BY VISUAL AFFINITY</p>
                    {castResults.map((result, i) => (
                      <div
                        key={result.dp.id}
                        className={cn(
                          "border p-3 transition-all",
                          i === 0
                            ? "border-red-500/40 bg-red-500/5"
                            : "border-white/8 bg-black/20",
                        )}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className={cn("text-[8px] font-bold w-4", i === 0 ? "text-red-500" : "text-white/25")}>
                              #{i + 1}
                            </span>
                            <div>
                              <p className={cn("text-[11px] font-bold leading-tight", i === 0 ? "text-white" : "text-white/50")}>
                                {result.dp.name}
                              </p>
                              <p className="text-[8px] text-white/20">{result.dp.nationality} · {result.dp.era}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <div className="text-right">
                              <p className={cn("text-sm font-bold", i === 0 ? "text-red-500" : "text-white/35")}>
                                {Math.min(100, Math.round((result.score / Math.max(1, castResults[0].score)) * 100))}
                                <span className="text-[8px] font-normal opacity-50">%</span>
                              </p>
                            </div>
                            <button
                              onClick={() => {
                                setSelectedDP(result.dp);
                                toast({ title: `${result.dp.name} cast`, description: "Visual system is now active in the studio." });
                              }}
                              className={cn(
                                "px-2 py-1 text-[8px] font-bold border transition-all",
                                i === 0
                                  ? "border-red-500/50 bg-red-500/10 hover:bg-red-500/15 text-red-500"
                                  : "border-white/8 hover:border-white/20 text-white/35 hover:text-white/60",
                              )}
                            >
                              CAST
                            </button>
                          </div>
                        </div>

                        <p className="text-[8px] text-red-500/60 mb-1.5 leading-snug">{result.dominantMatch}</p>

                        {result.matchReasons.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {result.matchReasons.map((reason, j) => (
                              <span key={j} className="text-[7px] bg-black/40 border border-white/8 text-white/35 px-1.5 py-0.5">
                                {reason}
                              </span>
                            ))}
                          </div>
                        )}

                        {i === 0 && (
                          <div className="mt-2 border-t border-red-500/10 pt-2">
                            <p className="text-[7px] text-white/20 leading-snug">
                              {result.dp.moodWords.slice(0, 3).join(" · ")} — {result.dp.iconicFilms[0]}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* DP Search + Library */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Search className="w-3 h-3 text-white/35" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">DIRECTOR OF PHOTOGRAPHY</span>
            </div>
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Deakins, Lubezki, noir, Mexican, sci-fi, 1970s..."
              className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-3 py-2 outline-none focus:border-white/25 placeholder:text-white/15 mb-3"
            />
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
              {filteredDPs.map((dp) => (
                <button
                  key={dp.id}
                  onClick={() => setSelectedDP(dp)}
                  className={cn(
                    "p-3 border text-left transition-all group",
                    selectedDP?.id === dp.id
                      ? "border-red-500/50 bg-red-500/5"
                      : "border-white/8 hover:border-white/20 bg-black/30",
                  )}
                >
                  <div className="flex items-start justify-between mb-1">
                    <Film className={cn("w-3 h-3 flex-shrink-0 mt-0.5", selectedDP?.id === dp.id ? "text-red-500" : "text-white/20")} />
                    {dp.id.startsWith("custom") && (
                      <button
                        onClick={(e) => { e.stopPropagation(); handleDeleteCustom(dp.id); }}
                        className="text-[8px] text-white/20 hover:text-red-400"
                      >✕</button>
                    )}
                  </div>
                  <p className={cn("text-[10px] font-bold leading-tight mb-1", selectedDP?.id === dp.id ? "text-red-500" : "text-white/60")}>
                    {dp.name}
                  </p>
                  <p className="text-[8px] text-white/25">{dp.nationality}</p>
                  <p className="text-[8px] text-white/20">{dp.era}</p>
                  {selectedDP?.id === dp.id && <Check className="w-2.5 h-2.5 text-red-500 mt-1" />}
                </button>
              ))}
            </div>
          </div>

          {/* DP Visual System */}
          {selectedDP && (
            <div className="border border-white/8 bg-white/[0.02] p-4 border-l-2 border-red-500/50">
              <p className="text-[10px] tracking-[0.25em] text-red-500 mb-2">VISUAL SYSTEM — {selectedDP.name.toUpperCase()}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[10px] mb-3">
                <div>
                  <p className="text-white/25 text-[9px] mb-0.5">LENS SIGNATURE</p>
                  <p className="text-white/60/80">{selectedDP.lensSignature}</p>
                </div>
                <div>
                  <p className="text-white/25 text-[9px] mb-0.5">LIGHTING PHILOSOPHY</p>
                  <p className="text-white/60/80">{selectedDP.lightingPhilosophy}</p>
                </div>
                <div>
                  <p className="text-white/25 text-[9px] mb-0.5">COLOR SIGNATURE</p>
                  <p className="text-white/60/80">{selectedDP.colorSignature}</p>
                </div>
                <div>
                  <p className="text-white/25 text-[9px] mb-0.5">MOVEMENT STYLE</p>
                  <p className="text-white/60/80">{selectedDP.movementStyle}</p>
                </div>
              </div>
              <div className="mb-2">
                <p className="text-white/25 text-[9px] mb-1">COMPOSITIONAL RULES</p>
                <div className="space-y-0.5">
                  {selectedDP.compositionalRules.map((r) => (
                    <p key={r} className="text-[9px] text-white/40">· {r}</p>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-white/25 text-[9px] mb-1">ICONIC FILMS</p>
                <div className="flex flex-wrap gap-1">
                  {selectedDP.iconicFilms.map((f) => (
                    <span key={f} className="px-1.5 py-0.5 bg-red-500/5 border border-red-500/20 text-[8px] text-red-500">{f}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Scene Type */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <p className="text-[10px] tracking-[0.25em] text-white/50 mb-3">SCENE TYPE</p>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
              {SCENE_TYPES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSceneType(s.id)}
                  className={cn(
                    "p-2 border text-left transition-all",
                    sceneType === s.id ? "border-red-500/50 bg-red-500/5" : "border-white/8 hover:border-white/20",
                  )}
                >
                  <p className={cn("text-[9px] font-bold leading-tight mb-0.5", sceneType === s.id ? "text-red-500" : "text-white/60")}>
                    {s.label}
                  </p>
                  <p className="text-[8px] text-white/20">{s.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Scene Parameters */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <p className="text-[10px] tracking-[0.25em] text-white/50 mb-3">SCENE PARAMETERS</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-[9px] text-white/25 mb-1 tracking-wider">GENRE</p>
                <select value={genre} onChange={(e) => setGenre(e.target.value)} className="w-full bg-black/60 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none focus:border-white/25">
                  {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
              <div>
                <p className="text-[9px] text-white/25 mb-1 tracking-wider">LOCATION</p>
                <select value={location} onChange={(e) => setLocation(e.target.value)} className="w-full bg-black/60 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none focus:border-white/25">
                  {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <p className="text-[9px] text-white/25 mb-1 tracking-wider">TIME OF DAY / LIGHT</p>
                <select value={timeOfDay} onChange={(e) => setTimeOfDay(e.target.value)} className="w-full bg-black/60 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none focus:border-white/25">
                  {TIME_OF_DAY.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <p className="text-[9px] text-white/25 mb-1 tracking-wider">ASPECT RATIO</p>
                <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="w-full bg-black/60 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none focus:border-white/25">
                  {ASPECT_RATIOS.map((a) => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* Scene Description */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-2">
              <Wand2 className="w-3 h-3 text-red-500" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">SCENE DESCRIPTION</span>
              <span className="ml-auto text-[9px] text-white/20">{sceneDesc.length} chars</span>
            </div>
            <textarea
              value={sceneDesc}
              onChange={(e) => setSceneDesc(e.target.value)}
              placeholder="Describe what's happening — e.g. 'A detective enters a rainy rooftop, silhouetted against neon city lights below'"
              rows={3}
              className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-3 py-2 outline-none focus:border-red-500/50 placeholder:text-white/15 resize-none"
            />
          </div>

          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clapperboard className="w-3 h-3 text-red-500" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">DIRECTOR LAB HANDOFF</span>
              <span className="ml-auto text-[9px] text-white/20">{directorHandoff.length} chars</span>
            </div>
            <textarea
              value={directorHandoff}
              onChange={(e) => setDirectorHandoff(e.target.value)}
              placeholder="Paste the Director Lab handoff here. DOP Studio will translate story, blocking, camera ideas, and continuity notes into a practical cinematography plan."
              rows={4}
              className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-3 py-2 outline-none focus:border-red-500/50 placeholder:text-white/15 resize-none"
            />
            <p className="text-[8px] text-white/20 mt-2 leading-relaxed">
              Flow: Director Lab can send this automatically. DOP Studio decides how to photograph it: lens, light, movement, composition, focus, and continuity.
            </p>
          </div>

          {/* Character Bible */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <UserCircle className="w-3 h-3 text-red-500" />
                <span className="text-[10px] tracking-[0.25em] text-white/50">CHARACTER BIBLE</span>
                {characters.length > 0 && (
                  <span className="text-[8px] bg-red-500/10 border border-red-500/20 text-red-400/70 px-1.5 py-0.5">{characters.length} CAST</span>
                )}
              </div>
              <button onClick={() => setShowCharBible(!showCharBible)} className="text-[9px] text-white/25 hover:text-white/60 transition-all">
                {showCharBible ? "CLOSE" : "OPEN"}
              </button>
            </div>

            {!showCharBible && characters.length === 0 && (
              <p className="text-[9px] text-white/20">Build your cast here. Each character stores appearance + voice profile for prompt consistency across all shots.</p>
            )}

            {!showCharBible && characters.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {characters.map((c) => (
                  <button key={c.id} onClick={() => { setShowCharBible(true); setActiveCharId(c.id); }}
                    className={cn("px-2 py-0.5 border text-[9px] transition-all", activeCharId === c.id ? "border-red-500/50 bg-red-500/10 text-red-400" : "border-white/10 text-white/35 hover:border-white/25")}>
                    {c.name}
                  </button>
                ))}
              </div>
            )}

            {showCharBible && (
              <div className="space-y-3">
                {/* Character list */}
                {characters.length > 0 && (
                  <div className="space-y-2">
                    {characters.map((c) => (
                      <div key={c.id} className={cn("border p-3 transition-all", activeCharId === c.id ? "border-red-500/30 bg-red-500/[0.04]" : "border-white/8 bg-black/20")}>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <UserCircle className="w-3 h-3 text-white/30 shrink-0" />
                            <span className="text-[10px] text-white font-bold truncate">{c.name}</span>
                            <span className={cn("text-[7px] px-1.5 py-0.5 border shrink-0",
                              c.role === "protagonist" ? "border-red-500/30 text-red-400/70 bg-red-500/5"
                              : c.role === "antagonist" ? "border-orange-500/30 text-orange-400/70 bg-orange-500/5"
                              : c.role === "narrator" ? "border-blue-500/30 text-blue-400/70 bg-blue-500/5"
                              : "border-white/15 text-white/35")}>
                              {c.role.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <button onClick={() => handleUseChar(c)}
                              className="px-2 py-0.5 border border-red-500/30 bg-red-500/8 hover:bg-red-500/15 text-red-400 text-[8px] font-bold transition-all">
                              USE
                            </button>
                            <button onClick={() => { setEditingChar({ ...c }); setShowCharForm(true); }}
                              className="px-2 py-0.5 border border-white/10 hover:border-white/20 text-white/40 hover:text-white/60 text-[8px] transition-all">
                              EDIT
                            </button>
                            <button onClick={() => handleDeleteChar(c.id)}
                              className="px-1.5 py-0.5 border border-white/8 hover:border-red-500/30 text-white/20 hover:text-red-400 text-[8px] transition-all">
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          </div>
                        </div>
                        {c.appearance && <p className="text-[8px] text-white/35 leading-relaxed truncate pl-5">{c.appearance}{c.wardrobe ? ` · ${c.wardrobe}` : ""}</p>}

                        {/* Voice Profile summary */}
                        {(c.voiceTone || c.voiceTimbre || c.voiceAccent) && (
                          <div className="mt-2 pl-5 flex items-center gap-1.5">
                            <Mic className="w-2.5 h-2.5 text-white/20 shrink-0" />
                            <p className="text-[8px] text-white/25 leading-relaxed truncate">
                              {[c.voiceTone, c.voiceTimbre, c.voiceAccent].filter(Boolean).join(" · ")}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Add / Edit form */}
                {!showCharForm && (
                  <button onClick={() => { setEditingChar(blankChar()); setShowCharForm(true); }}
                    className="flex items-center gap-1 text-[9px] text-white/35 hover:text-white/60 border border-white/8 hover:border-white/20 px-3 py-2 w-full transition-all">
                    <Plus className="w-3 h-3" /> ADD CHARACTER
                  </button>
                )}

                {showCharForm && editingChar && (
                  <CharacterForm char={editingChar} onChange={setEditingChar} onSave={handleSaveChar} onCancel={() => { setShowCharForm(false); setEditingChar(null); }} />
                )}
              </div>
            )}
          </div>

          {/* Scene Dialogue Writer */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Mic className="w-3 h-3 text-red-500" />
                <span className="text-[10px] tracking-[0.25em] text-white/50">SCENE DIALOGUE WRITER</span>
                {dialogueLines.length > 0 && (
                  <span className="text-[8px] bg-white/5 border border-white/10 text-white/35 px-1.5 py-0.5">{dialogueLines.length} LINES</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {dialogueLines.length > 0 && (
                  <>
                    <button onClick={handleCopyDialogueJSON}
                      className="flex items-center gap-1 px-2 py-0.5 border border-white/10 hover:border-white/20 text-white/35 hover:text-white/60 text-[8px] transition-all">
                      {dialogueCopied ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                      {dialogueCopied ? "COPIED" : "COPY JSON"}
                    </button>
                    <button onClick={handleExportDialogue}
                      className="flex items-center gap-1 px-2 py-0.5 border border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-400 text-[8px] transition-all">
                      <Save className="w-2.5 h-2.5" />EXPORT SCRIPT
                    </button>
                  </>
                )}
                <button onClick={() => setShowDialogueWriter(!showDialogueWriter)} className="text-[9px] text-white/25 hover:text-white/60 transition-all">
                  {showDialogueWriter ? "CLOSE" : "OPEN"}
                </button>
              </div>
            </div>

            {!showDialogueWriter && (
              <p className="text-[9px] text-white/20">
                {dialogueLines.length === 0
                  ? "Write your scene dialogue line by line. Each line is assigned to a character and gets ElevenLabs-ready voice settings."
                  : `${dialogueLines.length} line${dialogueLines.length > 1 ? "s" : ""} — ${[...new Set(dialogueLines.map(l => l.characterId).filter(Boolean))].length} character${[...new Set(dialogueLines.map(l => l.characterId).filter(Boolean))].length !== 1 ? "s" : ""} speaking.`}
              </p>
            )}

            {showDialogueWriter && (
              <div className="space-y-2">
                {characters.length === 0 && (
                  <div className="border border-orange-500/20 bg-orange-500/[0.03] px-3 py-2 text-[9px] text-orange-400/70">
                    Add characters to your Character Bible first — each line needs a character assigned.
                  </div>
                )}

                {/* Dialogue lines */}
                {dialogueLines.map((line, idx) => {
                  const char = characters.find((c) => c.id === line.characterId);
                  const settings = char ? deriveElevenLabsSettings(char) : null;
                  return (
                    <div key={line.id} className="border border-white/8 bg-black/30 p-3 space-y-2">
                      {/* Line header */}
                      <div className="flex items-center gap-2">
                        <span className="text-[8px] text-red-500/70 font-bold w-6 shrink-0">{String(idx + 1).padStart(2, "0")}</span>
                        <select
                          value={line.characterId}
                          onChange={(e) => updateDialogueLine(line.id, { characterId: e.target.value })}
                          className="bg-black/50 border border-white/8 text-white/60 text-[9px] px-2 py-1 outline-none focus:border-red-500/40 min-w-0 flex-1 max-w-[140px]"
                        >
                          <option value="">— Unassigned —</option>
                          {characters.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.role})</option>)}
                        </select>
                        <input
                          value={line.direction}
                          onChange={(e) => updateDialogueLine(line.id, { direction: e.target.value })}
                          placeholder="direction (e.g. whispered)"
                          className="bg-black/40 border border-white/8 text-white/40 text-[9px] px-2 py-1 outline-none focus:border-white/20 placeholder:text-white/12 flex-1 min-w-0"
                        />
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => moveDialogueLine(line.id, -1)} disabled={idx === 0}
                            className="text-white/20 hover:text-white/50 disabled:opacity-20 transition-all">
                            <ChevronUp className="w-3 h-3" />
                          </button>
                          <button onClick={() => moveDialogueLine(line.id, 1)} disabled={idx === dialogueLines.length - 1}
                            className="text-white/20 hover:text-white/50 disabled:opacity-20 transition-all">
                            <ChevronDown className="w-3 h-3" />
                          </button>
                          <button onClick={() => removeDialogueLine(line.id)}
                            className="text-white/15 hover:text-red-400 transition-all ml-1">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      {/* Dialogue text */}
                      <textarea
                        value={line.text}
                        onChange={(e) => updateDialogueLine(line.id, { text: e.target.value })}
                        placeholder='Type dialogue here — e.g. "I never wanted any of this."'
                        rows={2}
                        className="w-full bg-black/40 border border-white/8 text-white/70 text-[10px] px-2 py-1.5 outline-none focus:border-red-500/30 placeholder:text-white/12 resize-none"
                      />

                      {/* Voice settings preview */}
                      {settings && char && (
                        <div className="flex items-center gap-3 pt-1 border-t border-white/5">
                          <Mic className="w-2.5 h-2.5 text-white/15 shrink-0" />
                          <div className="flex gap-3 text-[8px] text-white/25">
                            <span>STB <span className="text-white/45">{settings.stability}</span></span>
                            <span>SIM <span className="text-white/45">{settings.similarity_boost}</span></span>
                            <span>STY <span className="text-white/45">{settings.style}</span></span>
                            {char.voiceTone && <span className="text-white/20 truncate max-w-[120px]">{char.voiceTone}</span>}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Add line button */}
                <button onClick={addDialogueLine}
                  className="flex items-center gap-1 text-[9px] text-white/35 hover:text-white/60 border border-white/8 hover:border-white/20 px-3 py-2 w-full transition-all">
                  <Plus className="w-3 h-3" /> ADD LINE
                </button>

                {/* Live ElevenLabs preview table */}
                {dialogueLines.length > 0 && (
                  <div className="border border-white/5 bg-black/40 p-3 mt-2">
                    <p className="text-[7px] text-white/20 tracking-[0.2em] mb-2">ELEVENLABS VOICE SETTINGS PREVIEW</p>
                    <div className="space-y-1">
                      {[...new Set(dialogueLines.map(l => l.characterId).filter(Boolean))].map((cid) => {
                        const char = characters.find((c) => c.id === cid);
                        if (!char) return null;
                        const s = deriveElevenLabsSettings(char);
                        return (
                          <div key={cid} className="flex items-center gap-3 text-[8px]">
                            <span className={cn("w-2 h-2 rounded-full shrink-0",
                              char.role === "protagonist" ? "bg-red-500" : char.role === "antagonist" ? "bg-orange-500" : char.role === "narrator" ? "bg-blue-500" : "bg-white/30"
                            )} />
                            <span className="text-white/50 font-bold w-24 truncate">{char.name}</span>
                            <span className="text-white/25">Stability <span className="text-white/50">{s.stability}</span></span>
                            <span className="text-white/25">Similarity <span className="text-white/50">{s.similarity_boost}</span></span>
                            <span className="text-white/25">Style <span className="text-white/50">{s.style}</span></span>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[7px] text-white/15 mt-2">STB = Stability · SIM = Similarity · STY = Style — derived from voice profile</p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Subject Identity */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-2">
              <Film className="w-3 h-3 text-white/35" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">SUBJECT IDENTITY (OPTIONAL)</span>
            </div>
            <input
              value={identity}
              onChange={(e) => setIdentity(e.target.value)}
              placeholder="Describe subject — auto-filled by Character Bible USE button"
              className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-3 py-2 outline-none focus:border-white/25 placeholder:text-white/15"
            />
            {activeCharId && characters.find((c) => c.id === activeCharId) && (
              <p className="text-[8px] text-red-400/60 mt-1.5">
                Locked to: <span className="font-bold">{characters.find((c) => c.id === activeCharId)!.name}</span> — from Character Bible
              </p>
            )}
          </div>

          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2">
                <Film className="w-3 h-3 text-red-500" />
                <span className="text-[10px] tracking-[0.25em] text-white/50">SHOT LIST BUILDER</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={shotCount}
                  onChange={(e) => setShotCount(Number(e.target.value))}
                  className="bg-black/60 border border-white/8 text-white/60 text-[9px] px-2 py-1 outline-none"
                >
                  {[4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} shots</option>)}
                </select>
                <button
                  onClick={() => handleCopy("dop-shot-list", prompts.shotList || "")}
                  disabled={!selectedDP}
                  className="flex items-center gap-1 px-2 py-1 border border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-500 text-[9px] font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {copiedKey === "dop-shot-list" ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                  COPY LIST
                </button>
                <button
                  onClick={handleSaveShotListToBoard}
                  disabled={!selectedDP}
                  className="flex items-center gap-1 px-2 py-1 border border-white/10 bg-white/[0.04] hover:bg-white/[0.06] text-white/60 text-[9px] font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Save className="w-2.5 h-2.5" />
                  SAVE BOARD
                </button>
                <button
                  onClick={handleExportPackage}
                  disabled={!selectedDP || dopShots.length === 0}
                  className="flex items-center gap-1 px-2 py-1 border border-red-500/40 bg-red-500/8 hover:bg-red-500/15 text-red-400 text-[9px] font-bold transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Film className="w-2.5 h-2.5" />
                  EXPORT PACKAGE
                </button>
              </div>
            </div>
            {selectedDP ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {dopShots.map((shot) => (
                  <div key={shot.number} className="border border-white/8 bg-black/30 p-3">
                    <div className="flex items-start gap-2 mb-2">
                      <span className="text-red-500 text-[10px] font-bold w-6">{String(shot.number).padStart(2, "0")}</span>
                      <div>
                        <p className="text-[10px] text-white font-bold uppercase leading-tight">{shot.setup}</p>
                        <p className="text-[8px] text-white/25 leading-relaxed">{shot.purpose}</p>
                      </div>
                    </div>
                    <div className="space-y-1 text-[8px] text-white/60/55 leading-relaxed">
                      <p><span className="text-red-500/70">FRAME:</span> {shot.frame}</p>
                      <p><span className="text-red-500/70">MOVEMENT:</span> {shot.movement}</p>
                      <p><span className="text-red-500/70">LIGHT:</span> {shot.lighting}</p>
                      <p><span className="text-red-500/70">CONTINUITY:</span> {shot.continuity}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-black/30 border border-white/20/10 p-4 text-center">
                <p className="text-white/20 text-xs">Select a DP to build a practical shot list.</p>
              </div>
            )}
          </div>

          {/* Generated Prompt */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Eye className="w-3 h-3 text-red-500" />
                <span className="text-[10px] tracking-[0.25em] text-white/50">GENERATED PROMPT</span>
              </div>
              <div className="flex gap-2">
                <button onClick={handleRandomize} className="flex items-center gap-1 px-2 py-1 border border-white/10 hover:border-white/20 text-[9px] text-white/40 hover:text-white/60 transition-all">
                  <Shuffle className="w-2.5 h-2.5" />RANDOMIZE
                </button>
                <button onClick={handleSave} className="flex items-center gap-1 px-2 py-1 border border-white/10 hover:border-red-500/50 text-[9px] text-white/40 hover:text-red-500 transition-all">
                  <Save className="w-2.5 h-2.5" />SAVE
                </button>
              </div>
            </div>

            <div className="mb-3">
              {(["plan", "video", "image"] as const).map(group => {
                const groupTabs = TABS.filter(t => t.group === group);
                const groupLabel = group === "plan" ? "PLAN" : group === "video" ? "VIDEO MODELS" : "IMAGE MODELS";
                return (
                  <div key={group} className="mb-2">
                    <p className="text-[7px] text-white/15 tracking-[0.2em] mb-1">{groupLabel}</p>
                    <div className="flex gap-1 flex-wrap">
                      {groupTabs.map((tab) => (
                        <button
                          key={tab.key}
                          onClick={() => setActiveTab(tab.key)}
                          className={cn(
                            "px-2 py-1 text-[9px] tracking-wider border transition-all",
                            activeTab === tab.key
                              ? group === "video" ? "bg-red-500/20 border-red-500/50 text-red-400 font-bold" : "bg-white/8 border-white/20 text-white font-bold"
                              : group === "video" ? "border-red-500/20 text-red-500/50 hover:border-red-500/40 hover:text-red-400/70" : "border-white/10 text-white/35 hover:border-white/20",
                          )}
                        >
                          {tab.label}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>

            {selectedDP ? (
              <div className="space-y-3">
                {/* Model info bar */}
                {AI_MODEL_LIMITS[activeTab] && (
                  <div className={cn(
                    "flex items-center gap-2 px-2 py-1.5 border text-[8px]",
                    AI_MODEL_LIMITS[activeTab].clip > 0 ? "border-red-500/15 bg-red-500/5 text-red-500/60" : "border-white/8 bg-black/30 text-white/25"
                  )}>
                    <Clock className="w-2.5 h-2.5 shrink-0" />
                    <span className="font-bold">{AI_MODEL_LIMITS[activeTab].label}:</span>
                    <span>{AI_MODEL_LIMITS[activeTab].notes}</span>
                    {AI_MODEL_LIMITS[activeTab].audioNative && (
                      <span className="ml-auto border border-red-500/30 text-red-500/70 px-1.5 py-0.5 text-[7px] font-bold">✦ NATIVE AUDIO</span>
                    )}
                  </div>
                )}

                <div className="relative">
                  <pre className="bg-black/60 border border-white/8 p-3 text-[9px] text-white/50 whitespace-pre-wrap break-words leading-relaxed max-h-64 overflow-y-auto">
                    {currentPrompt}
                  </pre>
                  <button
                    onClick={() => handleCopy(activeTab, currentPrompt)}
                    className="absolute top-2 right-2 p-1.5 border border-white/10 hover:border-red-500/50 bg-black/60 transition-all"
                  >
                    {copiedKey === activeTab ? <Check className="w-3 h-3 text-red-500" /> : <Copy className="w-3 h-3 text-white/35" />}
                  </button>
                </div>

                {activeTab === "veo3" && (
                  <div className="border border-red-500/15 bg-black/40">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-red-500/10">
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                        <span className="text-[9px] tracking-[0.25em] text-red-500/80 font-bold">AUDIO DIRECTION BLOCK</span>
                        <span className="text-[8px] text-red-500/35 border border-red-500/15 px-1.5 py-0.5">VEO 3 NATIVE AUDIO — INCLUDE IN PROMPT</span>
                      </div>
                      <button
                        onClick={() => handleCopy("audio-direction", prompts["audioDirection"] || "")}
                        className="flex items-center gap-1 px-2 py-1 border border-red-500/20 hover:border-red-500/50 text-[8px] text-red-500/50 hover:text-red-500 transition-all"
                      >
                        {copiedKey === "audio-direction" ? <Check className="w-2.5 h-2.5 text-red-500" /> : <Copy className="w-2.5 h-2.5" />}
                        COPY AUDIO BLOCK
                      </button>
                    </div>
                    <pre className="px-3 py-3 text-[9px] text-red-500/60 whitespace-pre-wrap break-words leading-relaxed max-h-72 overflow-y-auto">
                      {prompts["audioDirection"] || ""}
                    </pre>
                  </div>
                )}

                {(activeTab === "grok" || activeTab === "runway" || activeTab === "kling") && (
                  <div className="border border-white/8 bg-black/30">
                    <div className="flex items-center justify-between px-3 py-2 border-b border-white/20/10">
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] tracking-[0.25em] text-white/40 font-bold">POST-PRODUCTION SOUND DIRECTION</span>
                        <span className="text-[7px] text-white/15 border border-white/8 px-1.5 py-0.5">ADD IN DAW AFTER EXPORT</span>
                      </div>
                      <button
                        onClick={() => handleCopy("audio-post", prompts["audioDirection"] || "")}
                        className="flex items-center gap-1 px-2 py-1 border border-white/10 text-[8px] text-white/25 hover:text-white/60 transition-all"
                      >
                        {copiedKey === "audio-post" ? <Check className="w-2.5 h-2.5 text-red-500" /> : <Copy className="w-2.5 h-2.5" />}
                        COPY SOUND BRIEF
                      </button>
                    </div>
                    <pre className="px-3 py-3 text-[9px] text-white/30 whitespace-pre-wrap break-words leading-relaxed max-h-48 overflow-y-auto">
                      {prompts["audioDirection"] || ""}
                    </pre>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-black/30 border border-white/20/10 p-6 text-center">
                <Eye className="w-6 h-6 text-white/15 mx-auto mb-2" />
                <p className="text-white/20 text-xs">Select a cinematographer to generate your scene prompt.</p>
              </div>
            )}
          </div>

          {/* Clip Sequence Planner */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-3 h-3 text-red-500" />
                <span className="text-[10px] tracking-[0.25em] text-white/50">CLIP SEQUENCE PLANNER</span>
                <span className="text-[8px] bg-red-500/8 border border-red-500/20 text-red-500/70 px-1.5 py-0.5">CONTINUITY</span>
              </div>
              <button
                onClick={() => { setClipPlannerOpen(!clipPlannerOpen); setClipPlanResult(null); setExpandedClip(null); }}
                className="text-[9px] text-white/25 hover:text-white/60 transition-all"
              >
                {clipPlannerOpen ? "CLOSE" : "OPEN"}
              </button>
            </div>

            {!clipPlannerOpen && (
              <p className="text-[9px] text-white/20 leading-relaxed">
                Target a scene duration (e.g. 30s, 60s) — the planner calculates how many clips your model needs and generates each prompt with clip-to-clip continuity bridging. Veo 3 = 8s clips. Grok / Runway / Kling = 10s clips.
              </p>
            )}

            {clipPlannerOpen && (
              <div className="space-y-3">
                {!selectedDP && (
                  <div className="border border-yellow-500/30 bg-yellow-500/5 p-2 text-[9px] text-yellow-400">
                    Select a cinematographer first — the clip planner uses their visual DNA for every clip in the sequence.
                  </div>
                )}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <p className="text-[8px] text-white/25 mb-1 tracking-wider">AI MODEL</p>
                    <select
                      value={clipPlanModel}
                      onChange={e => setClipPlanModel(e.target.value)}
                      className="w-full bg-black/60 border border-white/8 text-white/60 text-[9px] px-2 py-1.5 outline-none"
                    >
                      {Object.entries(AI_MODEL_LIMITS).filter(([, m]) => m.clip > 0).map(([key, m]) => (
                        <option key={key} value={key}>{m.label} ({m.clip}s)</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <p className="text-[8px] text-white/25 mb-1 tracking-wider">TARGET DURATION (SEC)</p>
                    <input
                      type="number"
                      min={1}
                      max={300}
                      value={clipPlanDuration}
                      onChange={e => setClipPlanDuration(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-full bg-black/60 border border-white/8 text-white/60 text-[9px] px-2 py-1.5 outline-none"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <p className="text-[8px] text-white/25 mb-1 tracking-wider">SCENE DESCRIPTION (OPTIONAL)</p>
                    <input
                      value={clipPlanDesc}
                      onChange={e => setClipPlanDesc(e.target.value)}
                      placeholder="What is happening in this scene?"
                      className="w-full bg-black/60 border border-white/8 text-white/60 text-[9px] px-2 py-1.5 outline-none placeholder:text-white/15"
                    />
                  </div>
                </div>

                {selectedDP && lockedWorld && (
                  <div className="text-[9px] text-white/35">
                    Using locked world: <span className="text-red-500/70">{lockedWorld.dp.name}</span> · {lockedWorld.genre} · {lockedWorld.location}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <div className="text-[9px] text-white/25">
                    {(() => {
                      const m = AI_MODEL_LIMITS[clipPlanModel];
                      const clips = m ? Math.max(1, Math.ceil(clipPlanDuration / m.clip)) : 0;
                      return `${clips} clip${clips !== 1 ? "s" : ""} × ${m?.clip || 0}s = ${clips * (m?.clip || 0)}s total`;
                    })()}
                  </div>
                  <button
                    disabled={!selectedDP}
                    onClick={() => {
                      if (!selectedDP) return;
                      const world: LockedWorld = lockedWorld || { dp: selectedDP, genre, location, timeOfDay, aspectRatio, identity };
                      setClipPlanResult(buildClipPlan(world, clipPlanDesc, clipPlanModel, clipPlanDuration));
                      setExpandedClip(0);
                    }}
                    className="ml-auto flex items-center gap-1.5 px-4 py-1.5 border border-red-500/50 bg-red-500/5 hover:bg-red-500/10 text-red-500 text-[9px] font-bold tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                  >
                    <Film className="w-2.5 h-2.5" />GENERATE CLIP PLAN
                  </button>
                </div>

                {clipPlanResult && (
                  <div className="space-y-2 pt-1">
                    <p className="text-[9px] text-white/35 tracking-wider">{clipPlanResult.clips.length} CLIPS — COPY EACH AND GENERATE SEPARATELY, THEN STITCH IN EDIT</p>
                    {clipPlanResult.clips.map((clip, i) => (
                      <div key={i} className="border border-white/8 bg-black/40">
                        <button
                          onClick={() => setExpandedClip(expandedClip === i ? null : i)}
                          className="w-full flex items-center gap-3 px-3 py-2 hover:bg-white/[0.02] transition-colors"
                        >
                          <span className="text-red-500 text-[10px] font-bold w-6">{String(i + 1).padStart(2, "0")}</span>
                          <span className="text-[9px] text-white/60 font-bold">CLIP {clip.clipNum} / {clipPlanResult.clips.length}</span>
                          <span className="text-[8px] text-white/25 ml-1">· {clip.duration}s</span>
                          <span className="text-[8px] text-white/20 flex-1 text-left truncate ml-2">{clip.description.slice(0, 60)}</span>
                          {expandedClip === i ? <ChevronUp className="w-3 h-3 text-white/20 shrink-0" /> : <ChevronDown className="w-3 h-3 text-white/15 shrink-0" />}
                        </button>
                        {expandedClip === i && (
                          <div className="border-t border-white/20/10 px-3 py-3">
                            <div className="flex items-center justify-between mb-2">
                              <p className="text-[8px] text-white/25 tracking-wider">PROMPT — PASTE INTO {(AI_MODEL_LIMITS[clipPlanModel]?.label || clipPlanModel).toUpperCase()}</p>
                              <button
                                onClick={() => { navigator.clipboard.writeText(clip.prompt); toast({ title: `Clip ${clip.clipNum} copied`, description: "Paste directly into the AI model." }); }}
                                className="flex items-center gap-1 px-2 py-1 border border-red-500/30 text-[8px] text-red-500/70 hover:text-red-500 transition-all"
                              >
                                <Copy className="w-2.5 h-2.5" /> COPY
                              </button>
                            </div>
                            <pre className="text-[8px] text-white/40 whitespace-pre-wrap break-words leading-relaxed max-h-48 overflow-y-auto">{clip.prompt}</pre>
                          </div>
                        )}
                      </div>
                    ))}
                    <button
                      onClick={() => {
                        const allPrompts = clipPlanResult.clips.map(c =>
                          `══ CLIP ${c.clipNum} / ${clipPlanResult.clips.length} (${c.duration}s) ══\n${c.prompt}`
                        ).join("\n\n");
                        navigator.clipboard.writeText(allPrompts);
                        toast({ title: "All clips copied", description: `${clipPlanResult.clips.length} prompts ready to paste.` });
                      }}
                      className="w-full flex items-center justify-center gap-2 py-2 border border-red-500/20 bg-red-500/5 hover:bg-red-500/5 text-red-500 text-[9px] font-bold tracking-wider transition-all"
                    >
                      <Copy className="w-2.5 h-2.5" /> COPY ALL {clipPlanResult.clips.length} CLIP PROMPTS
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Scene Sequence Mode */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                {sequenceMode ? <Lock className="w-3 h-3 text-red-500" /> : <Unlock className="w-3 h-3 text-white/25" />}
                <span className="text-[10px] tracking-[0.25em] text-white/50">SCENE SEQUENCE MODE</span>
                {sequenceMode && (
                  <span className="text-[8px] bg-red-500/10 border border-red-500/40 text-red-500 px-1.5 py-0.5">WORLD LOCKED</span>
                )}
              </div>
              {!sequenceMode ? (
                <button
                  onClick={handleLockWorld}
                  disabled={!selectedDP}
                  className="flex items-center gap-1 px-3 py-1.5 border border-red-500/40 bg-red-500/5 hover:bg-red-500/10 text-red-500 text-[9px] font-bold tracking-wider transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Lock className="w-2.5 h-2.5" />LOCK WORLD &amp; START SEQUENCE
                </button>
              ) : (
                <button
                  onClick={handleUnlockWorld}
                  className="flex items-center gap-1 px-2 py-1 border border-white/8 hover:border-red-400 text-white/25 hover:text-red-400 text-[9px] transition-all"
                >
                  <Unlock className="w-2.5 h-2.5" />UNLOCK &amp; RESET
                </button>
              )}
            </div>

            {!sequenceMode && (
              <p className="text-[9px] text-white/20 leading-relaxed">
                Set up your DP, genre, location, and time of day — then lock the world. Every scene you add will share the same visual DNA. No drift between shots.
              </p>
            )}

            {sequenceMode && lockedWorld && (
              <div className="space-y-4">
                {/* Locked World Summary */}
                <div className="bg-red-500/5 border border-red-500/20 p-3">
                  <p className="text-[9px] text-red-500/60 mb-2 tracking-wider">ANCHORED WORLD</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[9px]">
                    {[
                      ["DP", lockedWorld.dp.name],
                      ["GENRE", lockedWorld.genre],
                      ["LOCATION", lockedWorld.location],
                      ["TIME", lockedWorld.timeOfDay],
                      ["RATIO", lockedWorld.aspectRatio],
                      ["SUBJECT", lockedWorld.identity || "—"],
                    ].map(([k, v]) => (
                      <div key={k} className="bg-black/40 border border-red-500/10 px-2 py-1.5">
                        <p className="text-[8px] text-red-500/40">{k}</p>
                        <p className="text-red-500/80 font-bold truncate">{v}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Add a Scene */}
                <div className="border border-white/8 p-3 bg-black/30">
                  <p className="text-[9px] text-white/35 tracking-wider mb-2">ADD NEXT SCENE</p>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-1 mb-2">
                    {SCENE_TYPES.map((s) => (
                      <button
                        key={s.id}
                        onClick={() => setSeqSceneType(s.id)}
                        className={cn(
                          "p-1.5 border text-left transition-all",
                          seqSceneType === s.id ? "border-white/20 bg-white/[0.04]" : "border-white/8 hover:border-white/10",
                        )}
                      >
                        <p className={cn("text-[8px] font-bold leading-tight", seqSceneType === s.id ? "text-white/60" : "text-white/35")}>{s.label}</p>
                      </button>
                    ))}
                  </div>
                  <input
                    value={seqDesc}
                    onChange={(e) => setSeqDesc(e.target.value)}
                    placeholder="Describe this scene moment (optional) — e.g. 'rain-soaked alley, detective lights a cigarette'"
                    className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none focus:border-white/25 placeholder:text-white/15 mb-2"
                  />
                  <button
                    onClick={handleAddSequenceScene}
                    className="flex items-center gap-1 px-3 py-1.5 border border-white/10 bg-white/[0.04] hover:bg-white/[0.06] text-white/60 text-[9px] font-bold tracking-wider transition-all"
                  >
                    <Plus className="w-2.5 h-2.5" />ADD SCENE {sequenceScenes.length + 1}
                  </button>
                </div>

                {/* Scene List */}
                {sequenceScenes.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] text-white/35 tracking-wider">{sequenceScenes.length} SCENE{sequenceScenes.length > 1 ? "S" : ""} IN SEQUENCE</p>
                      <div className="flex items-center gap-2">
                        <select
                          value={seqModel}
                          onChange={(e) => setSeqModel(e.target.value)}
                          className="bg-black/60 border border-white/8 text-white/60 text-[9px] px-2 py-1 outline-none"
                        >
                          {TABS.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
                        </select>
                        <button
                          onClick={handleExportSequence}
                          className="flex items-center gap-1 px-2 py-1 border border-red-500/30 bg-red-500/5 hover:bg-red-500/10 text-red-500 text-[9px] font-bold transition-all"
                        >
                          {copiedKey === "seq-export" ? <Check className="w-2.5 h-2.5" /> : <Copy className="w-2.5 h-2.5" />}
                          COPY ALL
                        </button>
                      </div>
                    </div>

                    {sequenceScenes.map((scene, i) => {
                      const sceneLabel = SCENE_TYPES.find((s) => s.id === scene.sceneType)?.label || scene.sceneType;
                      const isExpanded = expandedSeqScene === scene.id;
                      const seqPrompt = buildSeqPrompt(lockedWorld, scene, seqModel, i, sequenceScenes.length);
                      return (
                        <div key={scene.id} className="border border-white/8 bg-black/30">
                          <div className="flex items-center gap-2 px-3 py-2">
                            <span className="text-[9px] text-red-500 font-bold w-8 flex-shrink-0">
                              {String(i + 1).padStart(2, "0")}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-[9px] text-white/60 font-bold">{sceneLabel}</p>
                              {scene.description && <p className="text-[8px] text-white/25 truncate">{scene.description}</p>}
                            </div>
                            <div className="flex items-center gap-1 flex-shrink-0">
                              <button onClick={() => handleMoveScene(scene.id, "up")} disabled={i === 0} className="text-white/20 hover:text-white/60 disabled:opacity-10 transition-all">
                                <ChevronUp className="w-3 h-3" />
                              </button>
                              <button onClick={() => handleMoveScene(scene.id, "down")} disabled={i === sequenceScenes.length - 1} className="text-white/20 hover:text-white/60 disabled:opacity-10 transition-all">
                                <ChevronDown className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleCopy("seq-" + scene.id, seqPrompt)}
                                className="text-white/20 hover:text-white/60 transition-all"
                              >
                                {copiedKey === "seq-" + scene.id ? <Check className="w-3 h-3 text-red-500" /> : <Copy className="w-3 h-3" />}
                              </button>
                              <button
                                onClick={() => setExpandedSeqScene(isExpanded ? null : scene.id)}
                                className="text-white/20 hover:text-white/60 transition-all"
                              >
                                {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                              </button>
                              <button onClick={() => handleDeleteSequenceScene(scene.id)} className="text-white/15 hover:text-red-400 transition-all">
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          {isExpanded && (
                            <pre className="border-t border-white/20/10 px-3 py-2 text-[8px] text-white/40 whitespace-pre-wrap break-words leading-relaxed max-h-48 overflow-y-auto bg-black/40">
                              {seqPrompt}
                            </pre>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Custom DP */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] tracking-[0.25em] text-white/50">CUSTOM CINEMATOGRAPHER</span>
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-white/20 dw-bracket">LOCAL ONLY</span>
                <span className="text-[9px] text-white/20">{customDPs.length}/{maxCustomDPs}</span>
                <button onClick={() => setShowCustomForm(!showCustomForm)} className="text-[9px] text-red-500 hover:underline">
                  {showCustomForm ? "CLOSE" : "+ ADD"}
                </button>
              </div>
            </div>
            {showCustomForm && (
              <div className="space-y-2">
                <input value={customName} onChange={(e) => setCustomName(e.target.value)} placeholder="DP name *" className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none" />
                <input value={customEra} onChange={(e) => setCustomEra(e.target.value)} placeholder="Era — e.g. 1990s–present" className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none" />
                <input value={customFilms} onChange={(e) => setCustomFilms(e.target.value)} placeholder="Iconic films (comma-separated)" className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none" />
                <input value={customLight} onChange={(e) => setCustomLight(e.target.value)} placeholder="Lighting philosophy" className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none" />
                <input value={customColor} onChange={(e) => setCustomColor(e.target.value)} placeholder="Color signature" className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none" />
                <input value={customMood} onChange={(e) => setCustomMood(e.target.value)} placeholder="Mood words (comma-separated)" className="w-full bg-black/40 border border-white/8 text-white/60 text-xs px-2 py-1.5 outline-none" />
                <button onClick={handleAddCustomDP} className="w-full py-1.5 bg-red-500/10 border border-red-500/50 text-red-500 text-xs hover:bg-red-500/15 transition-all">
                  ADD TO STUDIO
                </button>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="space-y-4">
          {/* Quality Score */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Check className="w-3 h-3 text-white/60" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">QUALITY SCORE</span>
            </div>
            <div className="flex items-end justify-between mb-1">
              <span className={cn("text-sm font-bold tracking-wider", qualityScore.tone === "good" ? "text-white/60" : qualityScore.tone === "warn" ? "text-yellow-400" : "text-red-400")}>
                {qualityScore.label}
              </span>
              <span className="text-2xl font-bold text-white">{qualityScore.score}<span className="text-xs text-white/25">/100</span></span>
            </div>
            <div className="w-full h-1.5 bg-black/60 border border-white/20/10 mb-3">
              <div className={cn("h-full transition-all duration-700", qualityScore.tone === "good" ? "bg-green-500/70" : qualityScore.tone === "warn" ? "bg-yellow-400" : "bg-red-500")} style={{ width: `${qualityScore.score}%` }} />
            </div>
            <div className="space-y-1">
              {qualityScore.notes.map((note, i) => (
                <p key={i} className="text-[9px] text-white/35 leading-snug">· {note}</p>
              ))}
            </div>
          </div>

          {/* Current Selection */}
          {selectedDP && (
            <div className="border border-white/8 bg-white/[0.02] p-4">
              <p className="text-[10px] tracking-[0.25em] text-white/50 mb-3">CURRENT SETUP</p>
              <div className="grid grid-cols-2 gap-2 text-[9px]">
                {[
                  ["DP", selectedDP.name.split(" ").pop()!],
                  ["ERA", selectedDP.era.split("–")[0]],
                  ["SCENE", SCENE_TYPES.find((s) => s.id === sceneType)?.label.split(" ")[0] || ""],
                  ["GENRE", genre.split(" /")[0]],
                  ["LOCATION", location.split(" ")[0]],
                  ["TIME", timeOfDay.split(" ")[0]],
                  ["RATIO", aspectRatio.split(" ")[0]],
                  ["MODEL", activeTab.toUpperCase()],
                ].map(([k, v]) => (
                  <div key={k} className="bg-black/30 border border-white/20/10 p-2">
                    <p className="text-white/20 text-[8px]">{k}</p>
                    <p className="text-white/60/80 font-bold truncate">{v}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Copy All Models */}
          {selectedDP && (
            <div className="border border-white/8 bg-white/[0.02] p-4">
              <p className="text-[10px] tracking-[0.25em] text-white/50 mb-3">ALL MODEL PROMPTS</p>
              <div className="space-y-1.5">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => handleCopy(tab.key + "-sidebar", prompts[tab.key] || "")}
                    className="w-full flex items-center justify-between px-2 py-1.5 border border-white/8 hover:border-red-500/40 text-[9px] text-white/35 hover:text-red-500 transition-all group"
                  >
                    <span>{tab.label}</span>
                    {copiedKey === tab.key + "-sidebar" ? <Check className="w-2.5 h-2.5 text-red-500" /> : <Copy className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100" />}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Saved Prompts */}
          <div className="border border-white/8 bg-white/[0.02] p-4">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-3 h-3 text-white/35" />
              <span className="text-[10px] tracking-[0.25em] text-white/50">SAVED PROMPTS</span>
              <span className="ml-auto text-[9px] text-white/20">{savedPrompts.length}/{maxSavedPrompts}</span>
            </div>
            {savedPrompts.length === 0 ? (
              <p className="text-white/15 text-[9px] text-center py-3">No saved prompts yet.</p>
            ) : (
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {savedPrompts.map((p) => (
                  <div key={p.id} className="bg-black/30 border border-white/20/10 p-2 group">
                    <div className="flex items-start justify-between mb-1">
                      <p className="text-[9px] text-red-500/80 font-bold">{p.label}</p>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button onClick={() => handleCopy("saved-" + p.id, p.prompt)}>
                          {copiedKey === "saved-" + p.id ? <Check className="w-2.5 h-2.5 text-red-500" /> : <Copy className="w-2.5 h-2.5 text-white/25 hover:text-white/60" />}
                        </button>
                        <button onClick={() => handleDeleteSaved(p.id)}>
                          <Trash2 className="w-2.5 h-2.5 text-white/20 hover:text-red-400" />
                        </button>
                      </div>
                    </div>
                    <p className="text-[8px] text-white/25">{p.genre} · {p.model.toUpperCase()}</p>
                    <p className="text-[8px] text-white/15">{new Date(p.createdAt).toLocaleDateString()}</p>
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
