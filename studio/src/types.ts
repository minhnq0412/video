/**
 * Render contract produced by the Python pipeline (bookvid/props.py) and consumed by Remotion.
 * All times are in SECONDS on the single narration track; components convert to frames.
 */

export type Word = {
  text: string;
  start: number;
  end: number;
};

/** A caption "page": 1–2 short lines shown together; words highlight karaoke-style. */
export type CaptionPage = {
  start: number;
  end: number;
  words: Word[];
};

export type LabelSlot =
  | "top-left" | "top-right" | "center-left" | "center-right" | "bottom-left" | "bottom-right" | "center";

/** Vietnamese text overlaid on the illustration (AI images are generated without text). */
export type Label = {
  text: string;
  /** Narration time when the label pops in (aligned to the word it refers to). */
  at: number;
  slot: LabelSlot;
};

export type CameraMove = "zoom-in" | "zoom-out" | "pan-left" | "pan-right" | "static";

/** One illustration on screen. */
export type Beat = {
  id: string;
  /** Path relative to the book's public dir, e.g. "images/b03.png". */
  image: string;
  start: number;
  end: number;
  camera: CameraMove;
  labels: Label[];
};

/** A chapter: drives the red title + handwritten subtitle at the top. */
export type Section = {
  id: string;
  title: string;
  subtitle: string;
  start: number;
  end: number;
};

export type VideoProps = {
  meta: {
    title: string;
    book: string;
    author: string;
    fps: 30;
    /** Total narration length in seconds (audio is padded to this). */
    duration: number;
    channel?: string;
  };
  /** Relative to the public dir, e.g. "audio/voice.wav". */
  audio: string;
  /** Optional background music bed, already looped to the video length (ducked under voice). */
  music?: string | null;
  /** Music gain: body chapters while speaking / first+last chapter while speaking / longer pauses.
   *  Music is loudness-normalised upstream so these are comparable across tracks. */
  musicVolume?: { speech: number; introOutro: number; gap: number };
  /** When set, this render is a YouTube Short cut from [start, end] seconds of the full video. */
  short?: { start: number; end: number; index: number; total: number };
  sections: Section[];
  beats: Beat[];
  captions: CaptionPage[];
};

// ---------------------------------------------------------------------------
// Runtime validation (runs in calculateMetadata → bad props fail before rendering)
// ---------------------------------------------------------------------------

export class PropsError extends Error {
  constructor(path: string, msg: string) {
    super(`props${path}: ${msg}`);
    this.name = "PropsError";
  }
}

const SLOTS: readonly LabelSlot[] = [
  "top-left", "top-right", "center-left", "center-right", "bottom-left", "bottom-right", "center",
];
const CAMERAS: readonly CameraMove[] = ["zoom-in", "zoom-out", "pan-left", "pan-right", "static"];

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

function str(o: Obj, k: string, p: string, allowEmpty = false): string {
  const v = o[k];
  if (typeof v !== "string" || (!allowEmpty && v.length === 0)) throw new PropsError(`${p}.${k}`, "expected string");
  return v;
}
function num(o: Obj, k: string, p: string): number {
  const v = o[k];
  if (typeof v !== "number" || !Number.isFinite(v) || v < 0) throw new PropsError(`${p}.${k}`, "expected number >= 0");
  return v;
}
function arr(o: Obj, k: string, p: string): unknown[] {
  const v = o[k];
  if (!Array.isArray(v)) throw new PropsError(`${p}.${k}`, "expected array");
  return v;
}
function span(o: Obj, p: string, duration: number): { start: number; end: number } {
  const start = num(o, "start", p);
  const end = num(o, "end", p);
  if (end <= start) throw new PropsError(p, `end (${end}) must be > start (${start})`);
  if (end > duration + 0.05) throw new PropsError(p, `end (${end}) exceeds duration (${duration})`);
  return { start, end };
}

function word(raw: unknown, p: string, duration: number): Word {
  if (!isObj(raw)) throw new PropsError(p, "expected object");
  return { text: str(raw, "text", p), ...span(raw, p, duration) };
}

export function validateProps(input: unknown): VideoProps {
  if (!isObj(input)) throw new PropsError("", "expected object");
  const m = input.meta;
  if (!isObj(m)) throw new PropsError(".meta", "expected object");
  if (m.fps !== 30) throw new PropsError(".meta.fps", "only 30 fps is supported");
  const duration = num(m, "duration", ".meta");

  const sections = arr(input, "sections", "").map((s, i) => {
    const p = `.sections[${i}]`;
    if (!isObj(s)) throw new PropsError(p, "expected object");
    return { id: str(s, "id", p), title: str(s, "title", p), subtitle: str(s, "subtitle", p, true), ...span(s, p, duration) };
  });

  const beats = arr(input, "beats", "").map((b, i) => {
    const p = `.beats[${i}]`;
    if (!isObj(b)) throw new PropsError(p, "expected object");
    const camera = b.camera;
    if (typeof camera !== "string" || !CAMERAS.includes(camera as CameraMove)) {
      throw new PropsError(`${p}.camera`, `expected one of ${CAMERAS.join(", ")}`);
    }
    const labels = arr(b, "labels", p).map((l, j) => {
      const lp = `${p}.labels[${j}]`;
      if (!isObj(l)) throw new PropsError(lp, "expected object");
      const slot = l.slot;
      if (typeof slot !== "string" || !SLOTS.includes(slot as LabelSlot)) {
        throw new PropsError(`${lp}.slot`, `expected one of ${SLOTS.join(", ")}`);
      }
      return { text: str(l, "text", lp), at: num(l, "at", lp), slot: slot as LabelSlot };
    });
    return { id: str(b, "id", p), image: str(b, "image", p), camera: camera as CameraMove, labels, ...span(b, p, duration) };
  });
  if (beats.length === 0) throw new PropsError(".beats", "at least one beat required");
  for (let i = 1; i < beats.length; i++) {
    if (beats[i]!.start < beats[i - 1]!.start) throw new PropsError(`.beats[${i}]`, "beats must be sorted by start");
  }

  const captions = arr(input, "captions", "").map((c, i) => {
    const p = `.captions[${i}]`;
    if (!isObj(c)) throw new PropsError(p, "expected object");
    const words = arr(c, "words", p).map((w, j) => word(w, `${p}.words[${j}]`, duration));
    if (words.length === 0) throw new PropsError(`${p}.words`, "empty caption page");
    return { ...span(c, p, duration), words };
  });

  const music = input.music;
  if (music !== undefined && music !== null && typeof music !== "string") {
    throw new PropsError(".music", "expected string or null");
  }

  return {
    meta: {
      title: str(m, "title", ".meta"),
      book: str(m, "book", ".meta"),
      author: str(m, "author", ".meta"),
      fps: 30,
      duration,
      channel: typeof m.channel === "string" ? m.channel : undefined,
    },
    audio: str(input, "audio", ""),
    music: music ?? null,
    short: isObj(input.short)
      ? {
          start: num(input.short, "start", ".short"),
          end: num(input.short, "end", ".short"),
          index: num(input.short, "index", ".short"),
          total: num(input.short, "total", ".short"),
        }
      : undefined,
    musicVolume: isObj(input.musicVolume)
      ? {
          speech: num(input.musicVolume, "speech", ".musicVolume"),
          introOutro: num(input.musicVolume, "introOutro", ".musicVolume"),
          gap: num(input.musicVolume, "gap", ".musicVolume"),
        }
      : undefined,
    sections,
    beats,
    captions,
  };
}
