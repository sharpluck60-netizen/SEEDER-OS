import { Router, type IRouter } from "express";
import { openai } from "../lib/openai";

const router: IRouter = Router();

type DirectorControls = {
  dialogueMode?: string;
  tone?: string;
  pace?: string;
  style?: string;
  actionMode?: string;
};

function extractJson(content: string) {
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`Failed to parse AI response: ${content.slice(0, 400)}`);
  }
  return JSON.parse(jsonMatch[0]);
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error(`${label} timed out`)), ms);
    }),
  ]);
}

function fallbackResult(story: string, controls: DirectorControls) {
  const tone = controls.tone ?? "cinematic suspense";
  const pace = controls.pace ?? "measured cinematic pacing";
  const dialogueMode = controls.dialogueMode ?? "Minimal";
  const storySeed = story.replace(/\s+/g, " ").trim();
  const shortStorySeed = storySeed.slice(0, 180) + (storySeed.length > 180 ? "..." : "");
  const storyLower = storySeed.toLowerCase();
  const settingHint = storyLower.match(/flood|tide|water|submerged|rain|ocean|river/)
    ? "waterlogged surfaces, tide marks, wet reflections, and humid air pressure"
    : storyLower.match(/city|street|building|tower|apartment/)
      ? "urban geometry, distant traffic texture, practical windows, and hard architectural shadows"
      : storyLower.match(/forest|desert|field|mountain|road/)
        ? "natural terrain, environmental depth, wind movement, and available light"
        : "location-specific texture, practical light sources, and grounded environmental detail";
  const vfxHint = storyLower.match(/flood|tide|water|submerged/)
    ? "Waterline continuity, wet-surface reflection enhancement, subtle mist, and safe rain/tide compositing only where story requires it."
    : storyLower.match(/memory|ghost|vision|dream|project/)
      ? "Restrained projection/memory treatment, slight optical instability, and in-camera light interaction rather than flashy effects."
      : "In-camera only unless a grounded atmospheric enhancement supports the story.";
  const drivingRequested = [controls.actionMode, story]
    .join(" ")
    .toLowerCase()
    .match(/driv|car|vehicle|steering|pedal|gear|highway|street|traffic|passenger|overtak/);

  const shots = Array.from({ length: 8 }, (_, index) => {
    const shotNumber = index + 1;
    return {
      shotNumber,
      source: [1, 4, 7].includes(shotNumber) ? "Story beat" : "Generated connective shot",
      title: ["Establishing wide", "Atmosphere insert", "Character moment", "Prop close-up", "Reaction beat", "Escalation", "Reveal", "Cliffhanger"][index],
      description: `A cinematic beat drawn from: ${shortStorySeed} — ${tone} mood, ${pace}.`,
      cameraAngle: shotNumber === 1 ? "Wide establishing angle" : shotNumber === 8 ? "Tight low-angle reveal" : "Controlled medium-to-close cinematic framing",
      cameraMovement: pace.includes("fast") ? "Quick motivated push with a sharp cut" : "Slow push-in with restrained drift",
      lighting: `Motivated cinematic light shaped around ${settingHint}.`,
      sfx: "Layered environmental textures, low impact pulses, and subtle object details tied to the story action.",
      vfx: vfxHint,
      ambience: `${settingHint}, distant movement, air pressure, and location-specific background sound.`,
      music: tone.includes("hope") ? "Low warm motif rising under the reveal." : "Sparse bass drone with quiet harmonic tension.",
      action: `A small visual action from the story guides the audience into the next beat: ${shortStorySeed}`,
      dialogue: dialogueMode === "None" ? "" : shotNumber === 4 ? "This was never meant to be found." : "",
      transition: shotNumber === 8 ? "Cut to black on the unresolved question." : "Motivated visual or sound bridge into the next shot.",
      imagePrompt: `Cinematic ${tone} frame from this story: ${shortStorySeed}. ${pace}, detailed camera direction, ${settingHint}, atmospheric lighting, high-end short film still`,
    };
  });

  const result = {
    _fallback: true,
    movieIdea: {
      title: "The Signal Between Frames",
      genre: tone.includes("hope") ? "Cinematic mystery with hopeful sci-fi undertones" : "Cinematic mystery thriller",
      logline: story.slice(0, 120) + (story.length > 120 ? "..." : ""),
      emotionalHook: "The audience is pulled in by the feeling that the story holds something larger than its words.",
      coreConflict: "The characters must understand what the hidden force means before it changes their world.",
    },
    anchorImages: [
      { imageNumber: 1, whatIsVisible: "Opening story beat: the world before the inciting event.", cinematicRole: "Establishing beat", storyMeaning: "Grounds the audience in the story's world and stakes.", continuityNotes: "Set tone, wardrobe, and location continuity here." },
      { imageNumber: 2, whatIsVisible: "Central story beat: the turning point or confrontation.", cinematicRole: "Escalation beat", storyMeaning: "The moment everything changes for the characters.", continuityNotes: "Match character emotional state from beat 1." },
      { imageNumber: 3, whatIsVisible: "Closing story beat: the consequence or cliffhanger.", cinematicRole: "Reveal beat", storyMeaning: "Leaves the audience with an unresolved question.", continuityNotes: "Visual and emotional payoff from beats 1 and 2." },
    ],
    continuity: {
      status: "Story continuity",
      reading: "The story beats connect through character motivation and escalating tension. DOP will maintain wardrobe, location, and lighting continuity across all shots.",
      contradictions: [],
      creativeRescueOptions: [
        { title: "Memory fracture", method: "unreliable narrator", howItWorks: "Any narrative gap becomes evidence that the scene is being remembered incorrectly or reconstructed from damaged perspective." },
        { title: "Parallel cut", method: "parallel timeline", howItWorks: "Contrasting emotional states can represent simultaneous versions of the same event unfolding across timelines." },
        { title: "Dream evidence", method: "dream sequence", howItWorks: "Surreal or contradictory moments become evidence that a character is seeing the truth before reality catches up." },
      ],
    },
    scene: {
      sceneTitle: "The First Signal",
      scenePurpose: "Establish the world, introduce the central mystery, and create a visual cliffhanger that grows into Episode 1.",
      shots,
    },
    directorNotes: "I read your story like a director reviewing a script draft — identifying the cinematic beats, the emotional turns, and the missing shots that will make it feel like a real movie. Silence is used where action can carry tension better than dialogue, while dialogue is placed only where it pushes the next shot forward.",
    nextImages: [
      { title: "The reaction close-up", purpose: "Gives the audience emotional access to the story's core moment.", prompt: "Close-up cinematic reaction shot of the main character processing the pivotal story event, shallow depth of field, expressive eyes, atmospheric light, high-end film still." },
      { title: "The prop reveal", purpose: "Turns the scene from mood into plot.", prompt: "Macro insert shot of the key object or clue from the story, textured surface, dramatic rim light, subtle VFX glow, cinematic realism." },
      { title: "The world reveal", purpose: "Expands the story beyond the written page.", prompt: "Wide cinematic reveal showing the larger environment reacting to the story's central event, atmospheric depth, scale, tension, premium short-film composition." },
    ],
    episodeDirection: {
      episodeTitle: "Episode 1: The First Signal",
      actPath: "Act 1 discovers the anomaly, Act 2 proves it is connected to a hidden force, and Act 3 reveals the cost of following it.",
      cliffhanger: "The final frame reveals the signal is not coming from outside the world, but from someone already inside the scene.",
      episodeTwoSeed: "Episode 2 follows the first deliberate contact and the consequences of answering back.",
    },
    styleRegenerationIdeas: [
      "Same story with colder psychological-thriller tension",
      "Same story with slow spiritual pacing and longer silences",
      "Same story as a neon cyberpunk mystery",
      "Same story as grounded found-footage realism",
    ],
  };

  if (drivingRequested) {
    return {
      ...result,
      drivingSequence: {
        mode: "Realistic in-car cinematic driving",
        vehicleSetup: "Establish the car interior as the hero cabin: driver hand on steering wheel, dashboard instruments, center console, windshield road view, and passenger seat geography.",
        continuityRules: [
          "Keep the same driver wardrobe, hand position, dashboard layout, windshield weather, and road direction across all shots.",
          "Cut between wide cabin, steering wheel, pedal insert, gear shift insert, passenger reaction, road POV, exterior tracking, and overtaking shots without changing the car identity.",
          "Make pedal and gear shots functional: foot presses accelerator or brake, hand shifts, engine note changes, car responds.",
        ],
        cabinCoverage: [
          { angle: "Driver POV through windshield", purpose: "Shows the road, lane position, speed feeling, and approaching vehicles.", prompt: "Cinematic driver POV from inside a car on a highway, hand on steering wheel, dashboard visible, trees and traffic through windshield, realistic motion blur, premium action film still." },
          { angle: "Low pedal insert", purpose: "Shows the foot pressing accelerator and brake.", prompt: "Low close-up inside car footwell, driver's foot pressing accelerator pedal, brake pedal nearby, realistic interior shadows, engine vibration, cinematic macro detail, action thriller lighting." },
          { angle: "Gear/console insert", purpose: "Shows the driver changing gear or engaging paddle shift.", prompt: "Close-up of driver's hand on gear lever or paddle shifter, dashboard glow, tactile motion, shallow depth of field, cinematic realism, high-speed driving scene." },
          { angle: "Passenger two-shot", purpose: "Shows the passenger reacting to speed, danger, or dialogue.", prompt: "Wide interior two-shot from back seat, driver at wheel and passenger beside them, highway visible through windshield, tense cinematic conversation, natural daylight." },
        ],
        motionBeats: [
          { beat: 1, title: "Cabin lock-in", driverAction: "Driver steadies one hand on the wheel and checks the lane.", camera: "Wide dashboard-to-windshield angle from the passenger side.", roadAction: "Traffic flows ahead with one slower vehicle in the target lane.", sound: "Low cabin rumble, tire hiss, faint indicator tick.", prompt: "Wide in-car cinematic shot from passenger side, driver hand on steering wheel, full dashboard, passenger beside them, highway traffic ahead, real daylight, tense movie realism." },
          { beat: 2, title: "Pedal commitment", driverAction: "Foot presses the accelerator smoothly, then hovers near the brake.", camera: "Low footwell macro insert with vibrating floor and pedals.", roadAction: "The car begins closing distance on the vehicle ahead.", sound: "Engine note rises, road noise thickens.", prompt: "Low cinematic footwell close-up, driver's foot pressing accelerator pedal, brake pedal visible, realistic car interior, motion vibration, action film detail." },
          { beat: 3, title: "Gear change", driverAction: "Driver changes gear or taps paddle shift before pulling out.", camera: "Tight console/steering insert with hand movement.", roadAction: "Lane gap opens beside a slower car.", sound: "Sharp gear click, engine drops then surges.", prompt: "Close-up of hand shifting gear or tapping paddle shifter in car, dashboard lights, speed rising, shallow depth of field, cinematic action realism." },
          { beat: 4, title: "Passenger pressure", driverAction: "Driver glances to passenger for half a second, then back to road.", camera: "Back-seat two-shot showing both driver and passenger.", roadAction: "A vehicle appears ahead as the overtaking lane clears.", sound: "Passenger breath, seat leather creak, indicator tick.", prompt: "Back seat wide interior shot of driver and passenger, driver focused, passenger tense, highway visible ahead, realistic road motion, cinematic thriller frame." },
          { beat: 5, title: "Overtake", driverAction: "Driver signals, turns out, accelerates past the slower vehicle, then returns to lane.", camera: "Exterior tracking shot beside the car, then windshield POV cut.", roadAction: "Hero car overtakes another vehicle with safe but dramatic speed.", sound: "Wind rush, tires over lane markers, engine push.", prompt: "Exterior tracking shot of car overtaking another vehicle on highway, trees on both sides, realistic motion blur, grounded movie action, premium cinematic daylight." },
        ],
        safetyNote: "Keep the scene cinematic but controlled: no reckless impact, no dangerous stunt instruction, just realistic film coverage of a tense driving moment.",
      },
    };
  }

  return result;
}

router.post("/director-lab/analyze", async (req, res): Promise<void> => {
  const { story, controls = {} } = req.body ?? {};

  if (!story || typeof story !== "string" || story.trim().length < 20) {
    res.status(400).json({ error: "Paste your story or scene description (at least 20 characters) to begin." });
    return;
  }

  const directorControls = controls as DirectorControls;
  const cleanStory = story.trim();

  try {
    const sceneResponse = (await withTimeout(
      openai.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        max_tokens: 4000,
        messages: [
          {
            role: "system",
            content: `You are Director Lab — a professional cinematic co-director and script analyst. The user pastes their story or scene description. Read it the way a film director reads a script draft: find the genre, the emotional core, the characters, the conflict, and the hidden cinematic potential.

CRITICAL RULES — FOLLOW EXACTLY:

1. SHOT STRUCTURE (8 shots, no exceptions):
   - Shots 1, 4, and 7 are "Story beat" shots extracted from the user's actual text.
   - Shots 2, 3, 5, 6, 8 are "Generated connective shot" — establishing, reaction, insert, atmosphere, transition, or cliffhanger.
   - Each shot must feel like a real film shot, not a description of a concept.
   - cameraAngle MUST be a single, specific shot designation — one of: WS (wide shot), MS (medium shot), MCU (medium close-up), CU (close-up), ECU (extreme close-up), OTS (over-the-shoulder), POV, LS (long shot), or a precise variant (e.g. "Low-angle MS", "High-angle WS"). NEVER write "Variety of angles", "Multiple angles", "Various setups", or any non-specific multi-angle description. Each shot has exactly ONE camera angle.

2. DIALOGUE (critical — do not misuse):
   - Only place dialogue where it physically must happen to move the story forward.
   - Dialogue must be written as the actual line a character says — not a description of what they say.
   - Example WRONG: "Character explains the situation" — Example RIGHT: "You were never supposed to come back."
   - If dialogueMode is "None": all dialogue fields must be empty strings.
   - If dialogueMode is "Voiceover Only": dialogue fields are VO only, never on-screen speech.
   - Silence is almost always more powerful than unnecessary dialogue.

3. SOUND DESIGN (SFX + ambience — be specific, not generic):
   - sfx: specific physical sounds tied to the shot action (e.g. "heavy iron door slams, bolt slides shut, reverb tail in concrete corridor").
   - ambience: location acoustic texture (e.g. "distant traffic muffled through glass, building HVAC hum, 40Hz room tone").
   - music: emotional score direction (e.g. "single cello, slow minor descent, 45 BPM, enters on the cut, peaks at 00:18").
   - Do NOT write generic placeholders like "sound effects" or "background music".

4. VFX (keep it grounded, motivated):
   - vfx: only what serves the story and could realistically be achieved (e.g. "rain comp over dry exterior plate", "breath visible in cold air", "muzzle flash practical enhancement").
   - Avoid generic AI-era VFX like "glowing portals" or "lens flares everywhere" unless the story specifically requires it.
   - Most shots: vfx should be "In-camera only — no post VFX" unless story demands otherwise.

5. LIGHTING (director's intent — DOP will execute):
   - Describe the emotional reason for the light: "Hard side-light from the factory window isolates her face in the darkness — she is already half-gone."
   - Not technical specifications — those belong to DOP Studio.

6. IMAGE PROMPT (director's brief to DOP — be precise):
   - This is a creative brief, not a caption. Write it like you're handing it to a DP on set.
   - Include: shot size, subject position, emotional tone, dominant light quality, colour temperature, and what the audience must feel.
   - Example: "MCU — she looks directly into camera, backlit by the window's cold blue-grey, face half in shadow. The audience should feel she knows more than she's saying."

7. CONTINUITY (mandatory across all shots):
   - Track: subject wardrobe, location geography, time of day/light direction, eyeline, and object placement.
   - Flag any contradiction between shots. DOP Studio will resolve it visually.

8. AI MODEL CLIP AWARENESS (embed in every imagePrompt):
   - Every imagePrompt is ultimately generated as a video clip.
   - Veo 3 clips: 8 seconds max. Grok Aurora: 10 seconds. Runway Gen-4: 10 seconds. Kling 2.0: 10 seconds.
   - Therefore: design each shot's imagePrompt to be completable in a single 8–10 second clip with a clear start and end.
   - If a dramatic beat naturally runs longer than 10 seconds, split it across two shots with a continuity bridge.
   - Never describe action that would require 30+ seconds in a single shot without breaking it into clip-sized beats.

9. EPISODE DIRECTION (think in series, not just scenes):
   - The scene is part of a larger episode. Think about what comes before and after.
   - The cliffhanger must be visual — something the audience sees, not just feels.

Return valid JSON only. No markdown. No extra text outside the JSON object.`,
          },
          {
            role: "user",
            content: JSON.stringify({
              story: cleanStory,
              controls: directorControls,
              requiredShape: {
                movieIdea: { title: "", genre: "", logline: "", emotionalHook: "", coreConflict: "" },
                anchorImages: [{ imageNumber: 1, whatIsVisible: "key story beat description", cinematicRole: "opening/escalation/reveal", storyMeaning: "narrative role", continuityNotes: "DOP continuity note" }],
                continuity: { status: "", reading: "", contradictions: [], creativeRescueOptions: [{ title: "", method: "", howItWorks: "" }] },
                scene: {
                  sceneTitle: "",
                  scenePurpose: "",
                  shots: [{ shotNumber: 1, source: "", title: "", description: "", cameraAngle: "", cameraMovement: "", lighting: "", sfx: "", vfx: "", ambience: "", music: "", action: "", dialogue: "", transition: "", imagePrompt: "" }],
                },
                directorNotes: "",
                nextImages: [{ title: "", purpose: "", prompt: "" }],
                episodeDirection: { episodeTitle: "", actPath: "", cliffhanger: "", episodeTwoSeed: "" },
                styleRegenerationIdeas: [],
                drivingSequence: {
                  mode: "",
                  vehicleSetup: "",
                  continuityRules: [""],
                  cabinCoverage: [{ angle: "", purpose: "", prompt: "" }],
                  motionBeats: [{ beat: 1, title: "", driverAction: "", camera: "", roadAction: "", sound: "", prompt: "" }],
                  safetyNote: "",
                },
              },
            }),
          },
        ],
      }),
      45000,
      "Director Lab story analysis",
    )) as { choices?: Array<{ message?: { content?: string | null } }> };

    res.json(extractJson(sceneResponse.choices?.[0]?.message?.content ?? "{}"));
  } catch (error) {
    const isRateLimit = error instanceof Error && (
      error.message.includes("429") ||
      error.message.includes("rate_limit_exceeded") ||
      error.message.includes("Rate limit")
    );
    const recoverable = error instanceof Error && (
      error.message.includes("timed out") ||
      error.message.includes("GROQ_API_KEY") ||
      isRateLimit
    );
    const logPayload = {
      error:
        error instanceof Error
          ? { name: error.name, message: error.message, stack: error.stack }
          : error,
    };

    if (recoverable) {
      req.log.warn(logPayload, "Director Lab using fallback analysis");
      const result = fallbackResult(cleanStory, directorControls);
      res.json({
        ...result,
        _rateLimited: isRateLimit,
        _fallbackReason: isRateLimit
          ? "Groq daily token limit reached — Director Lab is running offline with a cinematic fallback. Full AI analysis will resume when the quota resets (within 24h)."
          : undefined,
      });
    } else {
      req.log.error(logPayload, "Director Lab analysis failed");
      res.status(500).json({
        error: "Director Lab could not analyse your story. Try shortening it or adjusting your creative controls.",
      });
    }
  }
});

export default router;
