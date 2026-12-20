/** Render contract for short clips (bookvid/clips/cli.py → step_props). Times in SECONDS. */
import type { CaptionPage } from "../types";

export type ClipCamera = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "static" | "punch";
export type ClipEffect = "none" | "shake" | "flash";

export type ClipAction =
  | "idle" | "bounce" | "shake" | "pop-in" | "enter-left" | "enter-right"
  | "exit-left" | "exit-right" | "jump" | "fall" | "spin";
export type ClipTransition = "cut" | "zoom" | "fade" | "whip";

/** A character drawing (transparent PNG) with its on-screen size in px (1080×1920 frame). */
export type SpriteImg = { src: string; w: number; h: number };

/** One character on screen: feet at (x, floor), animated by `action`, swaps to `after` on the hit. */
export type CastMember = {
  who: string;
  x: number;
  floor: number;
  action: ClipAction;
  flip: boolean;
  sprite: SpriteImg;
  after: SpriteImg | null;
  /** Puppet mode: a vector character (studio/src/puppet) drawn in a 520×760 box of size `sprite.w × sprite.h`. */
  kit?: Record<string, unknown> | null;
  pose?: string;
  poseAfter?: string;
  seed?: string;
  kitStyle?: "classic" | "chibi" | "standee";
  // staging (shared with stories: studio/src/puppet/vocab.json, studio/src/story/Stage.ts)
  at?: string;
  to?: string | null;
  act?: string | null;
  with?: string | null;
  holding?: string | null;
  holdingAfter?: string | null;
  on?: string | null;
};

export type ClipBeat = {
  id: string;
  /** AI background picture ("" when the beat has a vector backdrop, bgSet) */
  image: string;
  /** Vector backdrop (clips.toml [image] bg_mode = "vector", bookvid/clips/scenes.py): a story BgSet or a SpecialSet. */
  bgSet?: Record<string, unknown> | null;
  start: number;
  end: number;
  camera: ClipCamera;
  effect: ClipEffect;
  /** When punch / effect fire. */
  hit: number;
  /** Character layer (same size as image, transparent background) — null = no character motion. */
  cutout: string | null;
  /** Character bounding box in 0–1 image coordinates [x0, y0, x1, y1]. */
  bbox: [number, number, number, number] | null;
  /** Sprite mode: characters composited over a people-free background. Empty for legacy beats. */
  cast: CastMember[];
  /** How this beat enters over the previous one. */
  transition: ClipTransition;
  /** Set pieces (bed, chair, mast…): slot positions; drawn in puppet units × propK px, standing on `floor`. */
  props?: { id: string; kind: string; at: string }[];
  propK?: number;
  floor?: number;
};

export type ClipProps = {
  meta: { title: string; fps: 30; duration: number };
  audio: string;
  music: string | null;
  musicVolume: number;
  beats: ClipBeat[];
  captions: CaptionPage[];
};

const CAMERAS: readonly ClipCamera[] = ["zoom-in", "zoom-out", "pan-left", "pan-right", "static", "punch"];
const EFFECTS: readonly ClipEffect[] = ["none", "shake", "flash"];

const fail = (p: string, m: string): never => {
  throw new Error(`clip props${p}: ${m}`);
};
type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const num = (o: Obj, k: string, p: string): number =>
  typeof o[k] === "number" && Number.isFinite(o[k]) ? (o[k] as number) : fail(`${p}.${k}`, "expected number");
const str = (o: Obj, k: string, p: string): string =>
  typeof o[k] === "string" && (o[k] as string).length > 0 ? (o[k] as string) : fail(`${p}.${k}`, "expected string");

export function validateClipProps(input: unknown): ClipProps {
  if (!isObj(input) || !isObj(input.meta)) return fail("", "expected {meta, …}");
  const m = input.meta;
  if (m.fps !== 30) fail(".meta.fps", "only 30 fps");
  const duration = num(m, "duration", ".meta");
  if (!Array.isArray(input.beats) || input.beats.length === 0) fail(".beats", "at least one beat");
  const beats = (input.beats as unknown[]).map((b, i): ClipBeat => {
    const p = `.beats[${i}]`;
    if (!isObj(b)) return fail(p, "expected object");
    if (!CAMERAS.includes(b.camera as ClipCamera)) fail(`${p}.camera`, `one of ${CAMERAS.join(", ")}`);
    if (!EFFECTS.includes(b.effect as ClipEffect)) fail(`${p}.effect`, `one of ${EFFECTS.join(", ")}`);
    const bbox = b.bbox;
    if (bbox !== null && !(Array.isArray(bbox) && bbox.length === 4 && bbox.every((v) => typeof v === "number"))) {
      fail(`${p}.bbox`, "expected [x0,y0,x1,y1] or null");
    }
    if (!isObj(b.bgSet) && !(typeof b.image === "string" && b.image)) fail(`${p}.image`, "expected an image or a bgSet");
    const start = num(b, "start", p);
    const end = num(b, "end", p);
    if (end <= start) fail(p, "end must be > start");
    return {
      id: str(b, "id", p),
      image: typeof b.image === "string" ? b.image : "",
      bgSet: isObj(b.bgSet) ? (b.bgSet as Obj) : null,
      start,
      end: Math.min(end, duration),
      camera: b.camera as ClipCamera,
      effect: b.effect as ClipEffect,
      hit: num(b, "hit", p),
      cutout: typeof b.cutout === "string" ? b.cutout : null,
      bbox: (bbox as ClipBeat["bbox"]) ?? null,
      cast: Array.isArray(b.cast) ? (b.cast as CastMember[]) : [],
      transition: (["cut", "zoom", "fade", "whip"].includes(b.transition as string) ? b.transition : "cut") as ClipTransition,
      props: Array.isArray(b.props) ? (b.props as ClipBeat["props"]) : [],
      propK: typeof b.propK === "number" ? b.propK : 0.96,
      floor: typeof b.floor === "number" ? b.floor : 1536,
    };
  });
  if (!Array.isArray(input.captions)) fail(".captions", "expected array");
  return {
    meta: { title: str(m, "title", ".meta"), fps: 30, duration },
    audio: str(input, "audio", ""),
    music: typeof input.music === "string" ? input.music : null,
    musicVolume: typeof input.musicVolume === "number" ? input.musicVolume : 0.1,
    beats,
    captions: input.captions as CaptionPage[],
  };
}
