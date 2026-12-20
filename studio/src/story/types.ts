/** Render contract for story videos (bookvid/stories/cli.py → step_props). Times in SECONDS. */
import type { Word } from "../types";

export type StoryFormat = "long" | "short";
export type Shot = "wide" | "medium" | "closeup" | "insert" | "quote";
export type Mood = "warm" | "calm" | "sad" | "dread" | "shock" | "joy" | "halftone" | "night" | "flashback";
export type Camera = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "static" | "punch" | import("./rig").Move;
export type Effect = "none" | "shake" | "flash";
export type Transition = "cut" | "zoom" | "fade" | "whip";
export type Slot = "far-left" | "left" | "center" | "right" | "far-right";
/** a cast member can also stand deeper in the picture (story/depth.ts); "away" only as a `to` */
export type CastSlot = Slot | "back-left" | "back-center" | "back-right" | "distance" | "door" | "away";
export type Action =
  | "idle" | "bounce" | "shake" | "pop-in" | "enter-left" | "enter-right"
  | "exit-left" | "exit-right" | "jump" | "fall" | "spin";

/** A cut-out drawing: trimmed size `w`×`h` px inside an original canvas of canvasW×canvasH px. */
export type Sprite = { src: string; w: number; h: number; canvasW: number; canvasH: number };

export type StoryCast = {
  who: string;
  at: CastSlot;
  action: Action;
  /** This character is the one speaking the beat's line (talk animation while the voice plays). */
  talking: boolean;
  /** This character is the subject of the narrator's line; used for framing, never lip-sync. */
  focused?: boolean;
  /** A group (villagers, soldiers…): drawn as a crowd of many copies in depth rows. */
  crowd?: boolean;
  /** First appearance: a name plate over the head for a few seconds ("Niu Tơn · 23 tuổi"). */
  nameTag?: string | null;
  sprite: Sprite;
  after: Sprite | null;
  /** A vector puppet from the character kit ("narrator" or a Spec); when set, `sprite` is just a layout box. */
  kit?: unknown;
  /** Which puppet kit draws it: "classic" (default) or "chibi" (e-comic). */
  kitStyle?: "classic" | "chibi" | "standee" | "blocky";
  /** blocky kit only: "toy" (soft rounded blocks) or "pixel" (pixel-skinned cubes, pixel set — three/blocky/pixel.ts) */
  kitLook?: "toy" | "pixel";
  pose?: string;
  poseAfter?: string;
  /** doing this pose with the hands while still seated (the posture kept from the line before: sitting, sitting-ground…) */
  sitAs?: string;
  // ── staging (studio/src/puppet/vocab.json; resolved by bookvid/stories/cli.py keep_stage) ──
  /** walks from `at` to this slot during the line */
  to?: CastSlot | null;
  /** an interaction with the character `with` (give, snatch, hug, push, carry…) */
  act?: string | null;
  with?: string | null;
  /** item in hand before the hit / after the hit (items change hands at the hit) */
  holding?: string | null;
  holdingAfter?: string | null;
  /** id of the scene prop they sit / lie / hang on or climb */
  on?: string | null;
};

/** A set piece standing in the scene (bed, chair, mast…), placed on a slot. */
export type StoryProp = { id: string; kind: string; at: Slot; burning?: boolean; back?: boolean; /** kept in the picture (cover) */ key?: boolean };

export type StoryBeat = {
  id: string;
  start: number;
  end: number;
  hit: number;
  /** [start, end] of the spoken line (the picture may stay longer, through pauses). */
  speech: [number, number];
  speaker: string;
  color: string;
  shot: Shot;
  mood: Mood;
  /** Place background (wide/medium shots, or flashback). null = mood background. */
  bg: string | null;
  /** Vector backdrop drawn from the prop library (story/VectorBg.tsx); wins over bg when present */
  bgSet?: import("./VectorBg").BgSet | null;
  /** 2.5D: depth grid of bg (bookvid/workers/depth_worker.py); absent = flat picture */
  bgDepth?: string | null;
  /** bg is the previous scene shown behind a close-up: draw it softened. */
  bgSoft?: boolean;
  /** Live animated weather/atmosphere overlay ("storm" | "rain" | "sky"). */
  weather?: "storm" | "rain" | "sky" | null;
  /** Narrator commentary as a notebook page: paper, small full-body narrator, pinned photo, headline. */
  page?: boolean;
  /** Page shots: the last scene, pinned as a photo. */
  photo?: string | null;
  /** Page shots: handwritten headline. */
  headline?: string | null;
  /** Page shots: who stood in that last scene (drawn inside the photo). */
  photoScene?: { shot: Shot; cast: StoryCast[] } | null;
  /** page shots, vector backdrops: the scene's own backdrop, drawn on the narrator's screen instead of `photo` */
  photoSet?: import("./VectorBg").BgSet | null;
  cast: StoryCast[];
  props?: StoryProp[];
  /** What the line is about, drawn on a paper card next to the characters (story/ShowCard.tsx). */
  show?: import("./ShowCard").Show | null;
  object: Sprite | null;
  /** `> cận <đồ>`: an item / set piece key, shown big in front of the softened scene */
  insert?: { kind: string } | null;
  /** the framing was asked for in the script: the camera holds it (no automatic cuts) */
  directed?: boolean | null;
  /** Quote shots: the words shown on the card (revealed as they are spoken). */
  text?: string | null;
  camera: Camera;
  effect: Effect;
  transition: Transition;
  /** Optional spooky sound effect key + timeline time (seconds), used by ghost stories only. */
  sfx?: string | null;
  sfxAt?: number | null;
  /** more sounds in the same line (the Short): [key, seconds] */
  sfxMore?: [string, number][] | null;
};

export type StoryChapter = { title: string; card: number; start: number; end: number };
export type StoryCaption = { start: number; end: number; words: (Word & { key?: boolean })[]; color: string };

export type StoryProps = {
  meta: { title: string; source: string; hook?: string; fps: 30; duration: number; format: StoryFormat; thumb?: unknown; narrator?: unknown;
    /** "2.5d" (default): light, volume, cast shadows, multi-plane parallax (story/look25.tsx); "2d" = the flat look;
     *  "3d" = the set rebuilt in 3D (three/*), the puppets standing in it as cut-outs, a real camera */
    look?: "2d" | "2.5d" | "3d";
    /** 2.5D camera: "cinema" = continuous dolly / truck / crane moves (story/rig.ts rig); "clip" = short-form hard-cut
     *  grammar (two-shot, single, reaction, extreme close-up on the hit — rig.ts clipRig) */
    camStyle?: "cinema" | "clip" };
  audio: string;
  music: string | null;
  musicVolume: number;
  sfx?: Record<string, string> | null;
  sfxVolume?: number;
  sfxAmbient?: string | null;
  sfxAmbientVolume?: number;
  beats: StoryBeat[];
  chapters: StoryChapter[];
  captions: StoryCaption[];
  /** Short captions: "karaoke" (3 words, the spoken one yellow) or "punch" (2 words, upper case, the `*` phrase red) */
  captionStyle?: "karaoke" | "punch";
};

export const FRAME: Record<StoryFormat, { w: number; h: number }> = {
  long: { w: 1920, h: 1080 },
  short: { w: 1080, h: 1920 },
};

const fail = (p: string, m: string): never => {
  throw new Error(`story props${p}: ${m}`);
};
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

export function validateStoryProps(input: unknown): StoryProps {
  if (!isObj(input) || !isObj(input.meta)) return fail("", "expected {meta, …}");
  const m = input.meta;
  if (m.fps !== 30) fail(".meta.fps", "only 30 fps");
  if (typeof m.duration !== "number" || !(m.duration > 0)) fail(".meta.duration", "expected seconds > 0");
  if (m.format !== "long" && m.format !== "short") fail(".meta.format", "long | short");
  if (!Array.isArray(input.beats) || input.beats.length === 0) fail(".beats", "at least one beat");
  (input.beats as unknown[]).forEach((b, i) => {
    if (!isObj(b)) fail(`.beats[${i}]`, "expected object");
    const o = b as Obj;
    if (typeof o.start !== "number" || typeof o.end !== "number" || (o.end as number) <= (o.start as number)) fail(`.beats[${i}]`, "bad start/end");
  });
  if (typeof input.audio !== "string") fail(".audio", "expected string");
  return {
    meta: { title: String(m.title ?? ""), source: String(m.source ?? ""), hook: String(m.hook ?? ""), fps: 30, duration: m.duration as number, format: m.format as StoryFormat, thumb: m.thumb, narrator: m.narrator, look: m.look === "2d" ? "2d" : m.look === "3d" ? "3d" : "2.5d", camStyle: m.camStyle === "clip" || (m.camStyle !== "cinema" && m.format === "short") ? "clip" : "cinema" },
    audio: input.audio as string,
    music: typeof input.music === "string" ? input.music : null,
    musicVolume: typeof input.musicVolume === "number" ? input.musicVolume : 0.07,
    sfx: isObj(input.sfx) ? (input.sfx as Record<string, string>) : null,
    sfxVolume: typeof input.sfxVolume === "number" ? input.sfxVolume : 0.35,
    sfxAmbient: typeof input.sfxAmbient === "string" ? input.sfxAmbient : null,
    sfxAmbientVolume: typeof input.sfxAmbientVolume === "number" ? input.sfxAmbientVolume : 0.08,
    beats: input.beats as StoryBeat[],
    chapters: Array.isArray(input.chapters) ? (input.chapters as StoryChapter[]) : [],
    captions: Array.isArray(input.captions) ? (input.captions as StoryCaption[]) : [],
    captionStyle: input.captionStyle === "punch" ? "punch" : "karaoke",
  };
}
