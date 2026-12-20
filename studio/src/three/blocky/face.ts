/** Pixel faces for the blocky 3D kit: every expression of the rig (puppet/rig.ts EXPRS) drawn on a 16 × 12 pixel grid
 *  (big chunky pixels: two-pixel eyes with a glint, pink cheeks),
 *  shown on the front of the head as a see-through card with hard (nearest) pixels. The skin is the head's own colour;
 *  the card only carries the features (eyes, brows, mouth, cheeks, tears, marks). */
import * as THREE from "three";
import type { Expr } from "../../puppet/rig";

export const FACE_W = 16, FACE_H = 12;

type Eye = "dot" | "wide" | "tiny" | "joy" | "squeeze" | "closed" | "sad" | "half" | "heart" | "x" | "up" | "side";
type Brow = "none" | "flat" | "up" | "sad" | "angry" | "mad" | "raise" | "uneven";
type Mouth = "line" | "smile" | "openSmile" | "laugh" | "grin" | "smirk" | "o" | "bigO" | "frown" | "wavy" | "waveOpen" | "grit" | "tongue" | "side" | "dot";
type Look = { eye: Eye; brow: Brow; mouth: Mouth; blush?: boolean; tears?: 0 | 1 | 2; red?: boolean; sweat?: boolean };

const LOOK: Record<Expr, Look> = {
  neutral: { eye: "dot", brow: "flat", mouth: "line" },
  happy: { eye: "dot", brow: "up", mouth: "smile" },
  joy: { eye: "joy", brow: "up", mouth: "openSmile" },
  laugh: { eye: "squeeze", brow: "up", mouth: "laugh" },
  grin: { eye: "dot", brow: "up", mouth: "grin" },
  smug: { eye: "half", brow: "flat", mouth: "smirk" },
  sly: { eye: "side", brow: "raise", mouth: "smirk" },
  love: { eye: "heart", brow: "up", mouth: "openSmile", blush: true },
  proud: { eye: "joy", brow: "up", mouth: "smile" },
  surprised: { eye: "wide", brow: "up", mouth: "o" },
  sad: { eye: "dot", brow: "sad", mouth: "frown" },
  cry: { eye: "sad", brow: "sad", mouth: "wavy", tears: 1 },
  wail: { eye: "squeeze", brow: "sad", mouth: "bigO", tears: 2 },
  worried: { eye: "dot", brow: "sad", mouth: "wavy", sweat: true },
  tired: { eye: "half", brow: "sad", mouth: "line" },
  sleepy: { eye: "closed", brow: "flat", mouth: "dot" },
  pain: { eye: "squeeze", brow: "sad", mouth: "grit" },
  dizzy: { eye: "x", brow: "none", mouth: "waveOpen" },
  angry: { eye: "dot", brow: "angry", mouth: "frown" },
  furious: { eye: "tiny", brow: "mad", mouth: "grit", red: true },
  determined: { eye: "dot", brow: "angry", mouth: "line" },
  disgusted: { eye: "half", brow: "uneven", mouth: "tongue" },
  shocked: { eye: "tiny", brow: "up", mouth: "bigO" },
  scared: { eye: "wide", brow: "sad", mouth: "waveOpen", sweat: true },
  confused: { eye: "dot", brow: "uneven", mouth: "side" },
  thinking: { eye: "up", brow: "raise", mouth: "side" },
  embarrassed: { eye: "dot", brow: "sad", mouth: "wavy", blush: true },
  deadpan: { eye: "half", brow: "flat", mouth: "line" },
  whisper: { eye: "side", brow: "flat", mouth: "dot" },
};

/** the mouth while a word is said: the expression's own mouth opened up a little (talking alternates the two) */
const TALK_OPEN: Partial<Record<Mouth, Mouth>> = {
  line: "o", smile: "openSmile", smirk: "openSmile", frown: "waveOpen", wavy: "waveOpen", side: "o", dot: "o", grin: "laugh", grit: "bigO",
};

export type FaceOpts = { skin?: string; hair?: string; eyes?: "small" | "normal" | "big"; eyeColor?: string; blush?: boolean; marks?: string[]; brows?: string; beard?: boolean };

const INK = "#2A1C1C";

type Px = (x: number, y: number, c?: string, w?: number, h?: number) => void;

function drawEye(px: Px, cx: number, e: Eye, size: number, iris: string, side: -1 | 1) {
  const y = 5;
  switch (e) {
    case "dot":
      // big enough to read on a TV across the room / a phone at arm's length: 3×3 with a glint (was 2×3, 2026-12-15)
      if (size >= 3) { px(cx - 2, y - 1, INK, 3, 4); px(cx - 2, y - 1, "#FFFFFF"); px(cx, y + 1, "#FFFFFF"); }
      else if (size >= 2) { px(cx - 2, y - 1, INK, 3, 3); px(cx - 2, y - 1, "#FFFFFF"); }
      else { px(cx - 1, y, INK, 2, 2); px(cx - 1, y, "#FFFFFF"); }
      if (iris !== INK && size >= 2) px(cx - 1, y + 1, iris, 2, 1);
      break;
    case "tiny": px(cx - 1, y - 1, "#FFFFFF", 3, 3); px(cx, y, INK); break;
    case "wide": px(cx - 2, y - 2, INK, 4, 4); px(cx - 1, y - 1, "#FFFFFF", 2, 2); px(cx - 1, y, INK); break;
    case "joy": px(cx - 2, y + 1, INK); px(cx - 1, y, INK, 2, 1); px(cx + 1, y + 1, INK); break;
    case "squeeze": // > <
      if (side < 0) { px(cx - 2, y - 1, INK); px(cx - 1, y, INK); px(cx, y + 1, INK); px(cx - 1, y + 2, INK); px(cx - 2, y + 3, INK); }
      else { px(cx + 1, y - 1, INK); px(cx, y, INK); px(cx - 1, y + 1, INK); px(cx, y + 2, INK); px(cx + 1, y + 3, INK); }
      break;
    case "closed": px(cx - 2, y + 1, INK, 4, 1); break;
    case "sad": px(cx - 2, y, INK); px(cx - 1, y + 1, INK, 2, 1); px(cx + 1, y, INK); break;
    case "half": px(cx - 2, y, INK, 4, 1); px(cx - 1, y + 1, INK, 2, 1); break;
    case "heart": px(cx - 2, y - 1, "#E0344B", 2, 2); px(cx + 1, y - 1, "#E0344B", 2, 2); px(cx - 2, y, "#E0344B", 5, 1); px(cx - 1, y + 1, "#E0344B", 3, 1); px(cx, y + 2, "#E0344B"); px(cx - 2, y - 1, "#FF8FA0"); break;
    case "x": px(cx - 2, y - 1, INK); px(cx + 1, y - 1, INK); px(cx - 1, y, INK, 2, 1); px(cx - 1, y + 1, INK, 2, 1); px(cx - 2, y + 2, INK); px(cx + 1, y + 2, INK); break;
    case "up": px(cx - 1, y - 2, INK, 2, 2); px(cx - 1, y - 2, "#FFFFFF"); break;
    case "side": px(cx, y, INK, 2, 2); px(cx, y, "#FFFFFF"); break;
  }
}

function drawBrow(px: Px, cx: number, b: Brow, side: -1 | 1, c: string, thick: number) {
  const y = 2, t = thick;
  // `in` = the inner end (towards the nose)
  const inX = side < 0 ? cx + 1 : cx - 2, outX = side < 0 ? cx - 2 : cx + 1;
  switch (b) {
    case "none": break;
    case "flat": px(cx - 2, y, c, 4, t); break;
    case "up": px(cx - 2, y - 1, c, 4, t); break;
    case "sad": px(inX, y - 1, c, 1, t); px(cx - 1, y, c, 2, t); px(outX, y + 1, c, 1, t); break;
    case "angry": px(inX, y + 1, c, 1, t); px(cx - 1, y, c, 2, t); px(outX, y - 1, c, 1, t); break;
    case "mad": px(inX, y + 2, c, 1, t); px(cx - 1, y + 1, c, 2, t); px(outX, y, c, 1, t); break;
    case "raise": if (side > 0) px(cx - 2, y - 2, c, 4, t); else px(cx - 2, y, c, 4, t); break;
    case "uneven": if (side > 0) { px(cx - 2, y - 1, c, 2, t); px(cx, y - 2, c, 2, t); } else px(cx - 2, y + 1, c, 4, t); break;
  }
}

function drawMouth(px: Px, m: Mouth) {
  const cx = 8, y = 9;
  const R = "#B8343E", T = "#FFFFFF";
  switch (m) {
    case "line": px(cx - 2, y, INK, 4, 1); break;
    case "dot": px(cx - 1, y, INK, 2, 1); break;
    case "smile": px(cx - 3, y - 1, INK); px(cx - 2, y, INK, 4, 1); px(cx + 2, y - 1, INK); break;
    case "openSmile": px(cx - 3, y - 1, INK, 6, 1); px(cx - 2, y, INK, 4, 2); px(cx - 1, y, R, 2, 1); break;
    case "laugh": px(cx - 3, y - 1, INK, 6, 1); px(cx - 3, y, INK, 6, 2); px(cx - 2, y + 2, INK, 4, 1); px(cx - 2, y, T, 4, 1); px(cx - 1, y + 1, R, 2, 1); break;
    case "grin": px(cx - 4, y - 1, INK, 8, 3); px(cx - 3, y, T, 6, 1); break;
    case "smirk": px(cx - 2, y, INK, 3, 1); px(cx + 1, y - 1, INK); break;
    case "o": px(cx - 1, y - 1, INK, 2, 3); px(cx - 2, y, INK, 4, 1); break;
    case "bigO": px(cx - 2, y - 1, INK, 4, 4); px(cx - 1, y + 1, R, 2, 1); break;
    case "frown": px(cx - 3, y + 1, INK); px(cx - 2, y, INK, 4, 1); px(cx + 2, y + 1, INK); break;
    case "wavy": px(cx - 3, y, INK); px(cx - 2, y - 1, INK); px(cx - 1, y, INK); px(cx, y - 1, INK); px(cx + 1, y, INK); px(cx + 2, y - 1, INK); break;
    case "waveOpen": px(cx - 3, y, INK, 6, 2); px(cx - 2, y - 1, INK); px(cx, y - 1, INK); px(cx + 2, y - 1, INK); break;
    case "grit": px(cx - 3, y - 1, INK, 6, 3); px(cx - 2, y, T, 4, 1); px(cx - 1, y, INK); px(cx + 1, y, INK); break;
    case "tongue": px(cx - 2, y, INK, 4, 1); px(cx, y + 1, "#E07A8C", 2, 1); break;
    case "side": px(cx, y, INK, 3, 1); px(cx - 1, y + 1, INK); break;
  }
}

const TEX = new Map<string, THREE.CanvasTexture>();

/** the face card texture for an expression. `blink` closes the eyes, `talk` opens the mouth (a spoken syllable). */
export function faceTexture(expr: Expr, o: FaceOpts, blink: boolean, talk: boolean): THREE.CanvasTexture {
  const look = LOOK[expr] ?? LOOK.neutral;
  const eye: Eye = blink && !["closed", "squeeze", "joy", "x", "heart"].includes(look.eye) ? "closed" : look.eye;
  const mouth: Mouth = talk ? TALK_OPEN[look.mouth] ?? look.mouth : look.mouth;
  const key = `${expr}|${eye}|${mouth}|${o.eyes ?? "normal"}|${o.eyeColor ?? ""}|${o.blush ? 1 : 0}|${(o.marks ?? []).join(",")}|${o.brows ?? ""}|${o.beard ? 1 : 0}`;
  const hit = TEX.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = FACE_W; cv.height = FACE_H;
  const g = cv.getContext("2d")!;
  const px: Px = (x, y, c = INK, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const size = o.eyes === "big" ? 3 : 2;  // "small" pixel eyes vanished at TV distance
  const eyeL = 5, eyeR = 12; // character's right eye is on screen left
  const iris = o.eyeColor ?? INK;
  drawEye(px, eyeL, eye, size, iris, -1);
  drawEye(px, eyeR, eye, size, iris, 1);
  const browC = o.brows ?? "#2B2220", thick = o.brows && o.brows !== "#2B2220" ? 1 : 1;
  drawBrow(px, eyeL, look.brow, -1, browC, thick);
  drawBrow(px, eyeR, look.brow, 1, browC, thick);
  // soft pink cheeks on everyone (cuter); stronger when the face blushes
  px(1, 7, look.blush || o.blush ? "#F27A8A" : "#F7B3B3", 2, 1); px(13, 7, look.blush || o.blush ? "#F27A8A" : "#F7B3B3", 2, 1);
  if (look.blush || o.blush) { px(1, 8, "#F7B3B3", 2, 1); px(13, 8, "#F7B3B3", 2, 1); }
  if (look.red) { px(0, 7, "#E8584E", 3, 2); px(13, 7, "#E8584E", 3, 2); }
  if (look.tears) {
    px(eyeL - 2, 7, "#6EC3F0", 1, look.tears === 2 ? 4 : 2); px(eyeR + 1, 7, "#6EC3F0", 1, look.tears === 2 ? 4 : 2);
    if (look.tears === 2) { px(eyeL - 3, 10, "#6EC3F0"); px(eyeR + 2, 10, "#6EC3F0"); }
  }
  if (look.sweat) { px(15, 0, "#9AD8F5", 1, 2); px(14, 1, "#9AD8F5"); }
  for (const m of o.marks ?? []) {
    if (m === "freckles") for (const [x, y] of [[2, 8], [3, 9], [13, 8], [12, 9]] as const) px(x, y, "#C98763");
    if (m === "mole") px(11, 9, "#5A3A2A");
    if (m === "wrinkles") { px(6, 0, "#D9B3A0", 4, 1); px(eyeL - 2, 4, "#D9B3A0"); px(eyeR + 1, 4, "#D9B3A0"); }
    if (m === "bags") { px(eyeL - 1, 8, "#C9B0C4", 2, 1); px(eyeR - 1, 8, "#C9B0C4", 2, 1); }
    if (m === "scar") { px(13, 3, "#B85A50"); px(14, 4, "#B85A50"); px(13, 5, "#B85A50"); }
  }
  // a mouth under a big beard is hidden by the beard block itself (drawn in 3D): only an open mouth shows through
  if (!o.beard || mouth !== look.mouth || ["bigO", "laugh", "grit"].includes(mouth)) drawMouth(px, mouth);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  TEX.set(key, t);
  return t;
}

// ── HD face (2026-12-18, user: "nhân vật hiện tại không đẹp, cần cải tiến"): the same expressions painted with soft
// shapes on a 256 × 192 card instead of 16 × 12 pixels — round eyes with a white glint, curved brows and mouths, blushed
// cheeks. The head stays a block; only the face gets drawn like a cartoon, which is what reads as "cute" at phone size.
const HW = 256, HH = 192;
const S = HW / FACE_W;  // one old pixel in HD units (16)

function hdEye(g: CanvasRenderingContext2D, cx: number, e: Eye, size: number, iris: string, side: -1 | 1) {
  const y = 5.5 * S, r = (size >= 3 ? 1.55 : 1.3) * S;
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.fillStyle = INK;
  const arc = (x: number, yy: number, rx: number, ry: number, a0 = 0, a1 = Math.PI * 2) => { g.beginPath(); g.ellipse(x, yy, rx, ry, 0, a0, a1); };
  switch (e) {
    case "dot": case "up": case "side": {
      const dx = e === "side" ? r * 0.35 * side : 0, dy = e === "up" ? -r * 0.3 : 0;
      arc(cx, y, r * 0.95, r * 1.2); g.fill();
      if (iris !== INK) { g.fillStyle = iris; arc(cx + dx, y + dy + r * 0.25, r * 0.6, r * 0.7); g.fill(); g.fillStyle = INK; }
      g.fillStyle = "#FFFFFF"; arc(cx - r * 0.3 + dx, y - r * 0.45 + dy, r * 0.32, r * 0.36); g.fill();
      arc(cx + r * 0.35 + dx, y + r * 0.4 + dy, r * 0.14, r * 0.14); g.fill();
      break;
    }
    case "wide": g.fillStyle = "#FFFFFF"; arc(cx, y, r * 1.25, r * 1.4); g.fill(); g.lineWidth = S * 0.35; g.stroke();
      g.fillStyle = INK; arc(cx, y, r * 0.5, r * 0.55); g.fill(); g.fillStyle = "#FFFFFF"; arc(cx - r * 0.15, y - r * 0.2, r * 0.16, r * 0.16); g.fill(); break;
    case "tiny": g.fillStyle = "#FFFFFF"; arc(cx, y, r * 1.1, r * 1.2); g.fill(); g.lineWidth = S * 0.3; g.stroke(); g.fillStyle = INK; arc(cx, y, r * 0.25, r * 0.25); g.fill(); break;
    case "joy": g.lineWidth = S * 0.55; arc(cx, y + r * 0.5, r, r * 0.9, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); break;  // ^ ^
    case "squeeze": g.lineWidth = S * 0.5; g.beginPath(); g.moveTo(cx - side * r, y - r * 0.8); g.lineTo(cx + side * r * 0.6, y); g.lineTo(cx - side * r, y + r * 0.8); g.stroke(); break;  // > <
    case "closed": g.lineWidth = S * 0.5; arc(cx, y - r * 0.2, r, r * 0.7, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); break;
    case "sad": g.lineWidth = S * 0.5; arc(cx, y - r * 0.4, r, r * 0.8, Math.PI * 0.15, Math.PI * 0.85); g.stroke(); break;
    case "half": arc(cx, y + r * 0.2, r * 0.95, r * 0.85, 0, Math.PI); g.fill(); g.lineWidth = S * 0.4; g.beginPath(); g.moveTo(cx - r * 1.1, y + r * 0.1); g.lineTo(cx + r * 1.1, y + r * 0.1); g.stroke(); break;
    case "heart": { g.fillStyle = "#E0344B"; const k = r * 0.8; g.beginPath(); g.moveTo(cx, y + k * 1.2);
      g.bezierCurveTo(cx - k * 2, y - k * 0.2, cx - k * 0.9, y - k * 1.6, cx, y - k * 0.5); g.bezierCurveTo(cx + k * 0.9, y - k * 1.6, cx + k * 2, y - k * 0.2, cx, y + k * 1.2); g.fill(); break; }
    case "x": g.lineWidth = S * 0.5; g.beginPath(); g.moveTo(cx - r, y - r); g.lineTo(cx + r, y + r); g.moveTo(cx + r, y - r); g.lineTo(cx - r, y + r); g.stroke(); break;
  }
}

function hdBrow(g: CanvasRenderingContext2D, cx: number, b: Brow, side: -1 | 1, c: string) {
  if (b === "none") return;
  const y = 2.4 * S, w = 1.7 * S;
  // the inner end (towards the nose) and the outer end heights, in HD units (+ = lower)
  const H: Record<Exclude<Brow, "none">, [number, number]> = { flat: [0, 0], up: [-0.6, -0.6], sad: [-0.9, 0.5], angry: [1.0, -0.6], mad: [1.5, -0.4],
    raise: side > 0 ? [-1, -1.2] : [0.2, 0.2], uneven: side > 0 ? [-0.8, -1.2] : [0.5, 0.5] };
  const [inn, out] = H[b];
  const xi = cx - side * w, xo = cx + side * w;
  g.strokeStyle = c; g.lineCap = "round"; g.lineWidth = S * 0.6;
  g.beginPath(); g.moveTo(xi, y + inn * S); g.quadraticCurveTo(cx, y + Math.min(inn, out) * S - S * 0.5, xo, y + out * S); g.stroke();
}

function hdMouth(g: CanvasRenderingContext2D, m: Mouth) {
  const cx = 8 * S, y = 9.2 * S, R = "#C2414B", T = "#FFFFFF";
  g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = INK; g.lineWidth = S * 0.5;
  const fillOpen = (path: () => void, tongue = true, teeth = false) => {
    g.fillStyle = "#5A1E22"; path(); g.fill();
    g.save(); path(); g.clip();
    if (teeth) { g.fillStyle = T; g.fillRect(cx - 4 * S, y - 3 * S, 8 * S, 1.2 * S + (y - 3 * S < 0 ? 0 : 0)); }
    if (tongue) { g.fillStyle = R; g.beginPath(); g.ellipse(cx, y + 2.2 * S, 1.8 * S, 1.2 * S, 0, 0, Math.PI * 2); g.fill(); }
    g.restore(); path(); g.stroke();
  };
  switch (m) {
    case "line": g.beginPath(); g.moveTo(cx - 1.6 * S, y); g.lineTo(cx + 1.6 * S, y); g.stroke(); break;
    case "dot": g.beginPath(); g.ellipse(cx, y, 0.6 * S, 0.5 * S, 0, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); break;
    case "smile": g.beginPath(); g.ellipse(cx, y - 1.2 * S, 2.2 * S, 1.6 * S, 0, Math.PI * 0.2, Math.PI * 0.8); g.stroke(); break;
    case "openSmile": fillOpen(() => { g.beginPath(); g.moveTo(cx - 2.4 * S, y - 0.8 * S); g.quadraticCurveTo(cx, y - 0.2 * S, cx + 2.4 * S, y - 0.8 * S); g.quadraticCurveTo(cx, y + 3 * S, cx - 2.4 * S, y - 0.8 * S); }); break;
    case "laugh": fillOpen(() => { g.beginPath(); g.moveTo(cx - 3 * S, y - 1 * S); g.lineTo(cx + 3 * S, y - 1 * S); g.quadraticCurveTo(cx + 2.6 * S, y + 3.4 * S, cx, y + 3.4 * S); g.quadraticCurveTo(cx - 2.6 * S, y + 3.4 * S, cx - 3 * S, y - 1 * S); }, true, true); break;
    case "grin": fillOpen(() => { g.beginPath(); g.moveTo(cx - 3.2 * S, y - 1 * S); g.quadraticCurveTo(cx, y, cx + 3.2 * S, y - 1 * S); g.quadraticCurveTo(cx, y + 2.2 * S, cx - 3.2 * S, y - 1 * S); }, false, true); break;
    case "smirk": g.beginPath(); g.moveTo(cx - 1.6 * S, y + 0.2 * S); g.quadraticCurveTo(cx + 0.6 * S, y + 0.6 * S, cx + 2 * S, y - 0.8 * S); g.stroke(); break;
    case "o": fillOpen(() => { g.beginPath(); g.ellipse(cx, y + 0.3 * S, 1.1 * S, 1.3 * S, 0, 0, Math.PI * 2); }, false); break;
    case "bigO": fillOpen(() => { g.beginPath(); g.ellipse(cx, y + 0.8 * S, 1.8 * S, 2.3 * S, 0, 0, Math.PI * 2); }); break;
    case "frown": g.beginPath(); g.ellipse(cx, y + 1.4 * S, 2 * S, 1.4 * S, 0, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); break;
    case "wavy": g.beginPath(); g.moveTo(cx - 2.4 * S, y); for (let i = 1; i <= 4; i++) g.quadraticCurveTo(cx - 2.4 * S + (i - 0.5) * 1.2 * S, y + (i % 2 ? -0.9 : 0.9) * S, cx - 2.4 * S + i * 1.2 * S, y); g.stroke(); break;
    case "waveOpen": fillOpen(() => { g.beginPath(); g.moveTo(cx - 2.4 * S, y - 0.4 * S); for (let i = 1; i <= 4; i++) g.quadraticCurveTo(cx - 2.4 * S + (i - 0.5) * 1.2 * S, y + (i % 2 ? -1.2 : 0.2) * S, cx - 2.4 * S + i * 1.2 * S, y - 0.4 * S); g.quadraticCurveTo(cx, y + 2.6 * S, cx - 2.4 * S, y - 0.4 * S); }, false); break;
    case "grit": g.fillStyle = T; g.beginPath(); g.roundRect(cx - 2.8 * S, y - 1 * S, 5.6 * S, 2.4 * S, 0.8 * S); g.fill(); g.stroke();
      g.lineWidth = S * 0.25; g.beginPath(); g.moveTo(cx - 2.8 * S, y + 0.2 * S); g.lineTo(cx + 2.8 * S, y + 0.2 * S); for (const k of [-1.4, 0, 1.4]) { g.moveTo(cx + k * S, y - 1 * S); g.lineTo(cx + k * S, y + 1.4 * S); } g.stroke(); break;
    case "tongue": g.beginPath(); g.moveTo(cx - 1.8 * S, y); g.lineTo(cx + 1.8 * S, y); g.stroke(); g.fillStyle = "#E07A8C"; g.beginPath(); g.ellipse(cx + 0.6 * S, y + 0.9 * S, 0.9 * S, 1 * S, 0, 0, Math.PI); g.fill(); break;
    case "side": g.beginPath(); g.moveTo(cx - 0.4 * S, y + 0.4 * S); g.quadraticCurveTo(cx + 1 * S, y + 0.2 * S, cx + 2.2 * S, y - 0.5 * S); g.stroke(); break;
  }
}

/** the HD face card (same contract as faceTexture: transparent card, the skin is the head's own colour) */
export function faceTextureHD(expr: Expr, o: FaceOpts, blink: boolean, talk: boolean): THREE.CanvasTexture {
  const look = LOOK[expr] ?? LOOK.neutral;
  const eye: Eye = blink && !["closed", "squeeze", "joy", "x", "heart"].includes(look.eye) ? "closed" : look.eye;
  const mouth: Mouth = talk ? TALK_OPEN[look.mouth] ?? look.mouth : look.mouth;
  const key = `hd|${expr}|${eye}|${mouth}|${o.eyes ?? "normal"}|${o.eyeColor ?? ""}|${o.blush ? 1 : 0}|${(o.marks ?? []).join(",")}|${o.brows ?? ""}|${o.beard ? 1 : 0}`;
  const hit = TEX.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = HW; cv.height = HH;
  const g = cv.getContext("2d")!;
  const size = o.eyes === "big" ? 3 : 2;
  const eyeL = 4.6 * S, eyeR = 11.4 * S;
  // cheeks first (under everything): soft round blush
  const blushK = look.blush || o.blush ? 0.75 : 0.42;
  for (const x of [2.3 * S, 13.7 * S]) {
    const gr = g.createRadialGradient(x, 7.6 * S, 0, x, 7.6 * S, 1.9 * S);
    gr.addColorStop(0, look.red ? `rgba(232,88,78,${blushK + 0.2})` : `rgba(242,122,138,${blushK})`); gr.addColorStop(1, "rgba(242,122,138,0)");
    g.fillStyle = gr; g.fillRect(x - 2 * S, 5.6 * S, 4 * S, 4 * S);
  }
  hdEye(g, eyeL, eye, size, o.eyeColor ?? INK, -1);
  hdEye(g, eyeR, eye, size, o.eyeColor ?? INK, 1);
  const browC = o.brows ?? "#2B2220";
  hdBrow(g, eyeL, look.brow, -1, browC);
  hdBrow(g, eyeR, look.brow, 1, browC);
  if (look.tears) {
    g.fillStyle = "#6EC3F0";
    for (const [x, s] of [[eyeL - 1.2 * S, -1], [eyeR + 1.2 * S, 1]] as const) {
      g.beginPath(); g.roundRect(x - 0.4 * S, 6.6 * S, 0.8 * S, (look.tears === 2 ? 4.6 : 2.6) * S, 0.4 * S); g.fill();
      if (look.tears === 2) { g.beginPath(); g.ellipse(x + s * 0.6 * S, 11.4 * S, 0.5 * S, 0.6 * S, 0, 0, Math.PI * 2); g.fill(); }
    }
  }
  if (look.sweat) { g.fillStyle = "#9AD8F5"; g.beginPath(); g.moveTo(15 * S, 0.2 * S); g.quadraticCurveTo(16 * S, 2.2 * S, 15 * S, 2.6 * S); g.quadraticCurveTo(14 * S, 2.2 * S, 15 * S, 0.2 * S); g.fill(); }
  for (const m of o.marks ?? []) {
    g.fillStyle = "#C98763";
    if (m === "freckles") for (const [x, y] of [[2, 8.6], [3, 9.2], [2.6, 9.8], [14, 8.6], [13, 9.2], [13.4, 9.8]] as const) { g.beginPath(); g.arc(x * S, y * S, 0.22 * S, 0, Math.PI * 2); g.fill(); }
    if (m === "mole") { g.fillStyle = "#5A3A2A"; g.beginPath(); g.arc(11.2 * S, 9.6 * S, 0.32 * S, 0, Math.PI * 2); g.fill(); }
    if (m === "wrinkles") { g.strokeStyle = "#C9A08C"; g.lineWidth = S * 0.22; g.beginPath(); g.moveTo(6 * S, 0.6 * S); g.lineTo(10 * S, 0.6 * S); g.moveTo(6.6 * S, 1.2 * S); g.lineTo(9.4 * S, 1.2 * S);
      g.moveTo(eyeL - 2.2 * S, 5 * S); g.lineTo(eyeL - 2.8 * S, 5.4 * S); g.moveTo(eyeR + 2.2 * S, 5 * S); g.lineTo(eyeR + 2.8 * S, 5.4 * S); g.stroke(); }
    if (m === "bags") { g.strokeStyle = "#B89AB4"; g.lineWidth = S * 0.25; for (const x of [eyeL, eyeR]) { g.beginPath(); g.ellipse(x, 7.4 * S, 1.2 * S, 0.5 * S, 0, 0.1, Math.PI - 0.1); g.stroke(); } }
    if (m === "scar") { g.strokeStyle = "#B85A50"; g.lineWidth = S * 0.3; g.beginPath(); g.moveTo(13 * S, 2.6 * S); g.lineTo(14.2 * S, 5.4 * S); g.stroke(); }
  }
  // a tiny nose: one soft dot of shade, so the face has a middle
  g.fillStyle = "rgba(150,80,60,0.35)"; g.beginPath(); g.ellipse(8 * S, 7.5 * S, 0.45 * S, 0.3 * S, 0, 0, Math.PI * 2); g.fill();
  if (!o.beard || mouth !== look.mouth || ["bigO", "laugh", "grit"].includes(mouth)) hdMouth(g, mouth);
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4;
  t.colorSpace = THREE.SRGBColorSpace;
  TEX.set(key, t);
  return t;
}

// ── pixel face (2026-12-19, the user's block-character reference): a face painted like a pixel skin on the 16 × 12 grid —
// eyes with a white and a coloured iris (white on the outer side), a two-pixel shaded nose, lips a darker skin tone, the
// brows a row of hair colour. Other expressions keep the pixel shapes of faceTexture.
const darker = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };
export function faceTexturePixel(expr: Expr, o: FaceOpts, blink: boolean, talk: boolean): THREE.CanvasTexture {
  const look = LOOK[expr] ?? LOOK.neutral;
  const eye: Eye = blink && !["closed", "squeeze", "joy", "x", "heart"].includes(look.eye) ? "closed" : look.eye;
  const mouth: Mouth = talk ? TALK_OPEN[look.mouth] ?? look.mouth : look.mouth;
  const skin = o.skin ?? "#F3C7A6";
  const key = `px|${skin}|${o.hair ?? ""}|${expr}|${eye}|${mouth}|${o.eyes ?? "normal"}|${o.eyeColor ?? ""}|${o.blush ? 1 : 0}|${(o.marks ?? []).join(",")}|${o.brows ?? ""}|${o.beard ? 1 : 0}`;
  const hit = TEX.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = FACE_W; cv.height = FACE_H;
  const g = cv.getContext("2d")!;
  const px: Px = (x, y, c = INK, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const eyeL = 5, eyeR = 11, y = 5;
  // the jaw: a row of shade under the chin and down the sides (the head reads as a head, not a box with a face on)
  px(0, 11, darker(skin, 0.9), 16, 1); px(0, 6, darker(skin, 0.95), 1, 5); px(15, 6, darker(skin, 0.95), 1, 5);
  // the hairline: hair spills over the forehead in a ragged pixel fringe, sideburns down the sides, its own two tones
  if (o.hair) {
    const h1 = o.hair, h2 = darker(o.hair, 0.72), hl = (() => { const c = new THREE.Color(o.hair); c.lerp(new THREE.Color("#FFFFFF"), 0.16); return `#${c.getHexString()}`; })();
    px(0, 0, h1, 16, 1);
    const drop = [2, 1, 2, 2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2, 1, 2];  // how far each column hangs
    for (let x = 0; x < 16; x++) for (let r = 1; r < drop[x]!; r++) px(x, r, r === drop[x]! - 1 ? h2 : h1);
    for (const x of [1, 4, 9, 13]) px(x, 0, hl);
    px(0, 0, h2, 1, 5); px(15, 0, h2, 1, 5); px(1, 2, h2, 1, 1); px(14, 2, h2, 1, 1);
  }
  const iris = o.eyeColor && o.eyeColor !== INK ? o.eyeColor : "#5A3A28";
  const W = "#F4F2EC", P = "#1E1614";
  for (const [cx, side] of [[eyeL, -1], [eyeR, 1]] as const) {
    if (eye === "dot" || eye === "wide" || eye === "side" || eye === "up") {
      const tall = eye === "wide" || o.eyes === "big" ? 3 : 2;
      const yy = eye === "up" ? y - 1 : y;
      // white on the outer side, a 2-wide iris inside with a dark pupil pixel and a glint
      const wx = side < 0 ? cx - 2 : cx + 1, ix = side < 0 ? cx - 1 : cx - 1;
      px(wx, yy, W, 1, tall);
      const shift = eye === "side" ? 1 : 0;
      px(ix + shift, yy, iris, 2, tall);
      px(ix + shift + (side < 0 ? 1 : 0), yy + tall - 1, P);
      px(ix + shift + (side < 0 ? 0 : 1), yy, "#FFFFFF");
      px(cx - 2, yy - 1, darker(skin, 0.82), 4, 1);  // the lid shadow
    } else drawEye(px, cx, eye, 2, INK, side);
  }
  const browC = o.brows ?? "#2B2220";
  const pxB: Px = (x, yy, c, w, h) => px(x, yy + 1, c, w, h);  // a row lower: the fringe sits above
  drawBrow(pxB, eyeL, look.brow, -1, o.hair ? darker(o.hair, 0.9) : browC, 1);
  drawBrow(pxB, eyeR + 1, look.brow, 1, o.hair ? darker(o.hair, 0.9) : browC, 1);
  // nose: two shaded pixels and a highlight; cheeks a warmer skin
  px(7, 7, darker(skin, 0.84), 2, 1); px(7, 6, darker(skin, 0.93), 2, 1);
  // cheeks: always a warm touch (cuter), stronger when the face blushes
  const pink = (k: number) => { const c = new THREE.Color(skin); c.lerp(new THREE.Color("#E8707A"), k); return `#${c.getHexString()}`; };
  const cheek = pink(look.blush || o.blush ? 0.55 : 0.22);
  px(2, 7, cheek, 2, 1); px(12, 7, cheek, 2, 1);
  if (look.blush || o.blush) { px(2, 8, pink(0.3), 2, 1); px(12, 8, pink(0.3), 2, 1); }
  if (look.red) { px(1, 7, "#E8584E", 3, 2); px(12, 7, "#E8584E", 3, 2); }
  if (look.tears) { px(eyeL - 2, 7, "#6EC3F0", 1, look.tears === 2 ? 4 : 2); px(eyeR + 2, 7, "#6EC3F0", 1, look.tears === 2 ? 4 : 2); }
  if (look.sweat) { px(15, 0, "#9AD8F5", 1, 2); px(14, 1, "#9AD8F5"); }
  for (const m of o.marks ?? []) {
    if (m === "freckles") for (const [x, yy] of [[3, 8], [4, 9], [12, 8], [11, 9]] as const) px(x, yy, darker(skin, 0.75));
    if (m === "mole") px(11, 9, "#5A3A2A");
    if (m === "wrinkles") { px(6, 0, darker(skin, 0.85), 4, 1); px(eyeL - 3, 5, darker(skin, 0.85)); px(eyeR + 2, 5, darker(skin, 0.85)); }
    if (m === "bags") { px(eyeL - 2, 7, darker(skin, 0.86), 3, 1); px(eyeR - 1, 7, darker(skin, 0.86), 3, 1); }
    if (m === "scar") { px(13, 3, "#B85A50"); px(14, 4, "#B85A50"); px(13, 5, "#B85A50"); }
  }
  if (!o.beard || mouth !== look.mouth || ["bigO", "laugh", "grit"].includes(mouth)) {
    // closed mouths in a lip tone (a black line read as a cut); open ones keep the dark mouth
    const lip = darker(skin, 0.62);
    const px2: Px = (x, yy, c = INK, w = 1, h = 1) => px(x, yy, c === INK && ["line", "smile", "smirk", "frown", "wavy", "side", "dot"].includes(mouth) ? lip : c, w, h);
    drawMouth(px2, mouth);
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  TEX.set(key, t);
  return t;
}
