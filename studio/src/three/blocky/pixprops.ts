/** Set pieces modelled in pixel-skinned blocks for the pixel look (2026-12-19, user: "dựng lại các đồ hay xuất hiện thành
 *  khối vuông thật"). Beside the pixel cast, an extruded drawing (even without its ink) still read as a cut-out; these are
 *  real block furniture with the same texel grain (pixel.ts). Sized from the piece's drawing (PROP_GEO w × h, in metres),
 *  so staging, seats and wall heights stay where the drawing had them. Origin: middle of the base on the floor, front +z.
 *  Wall pieces are built from the wall (z = 0) outwards. Anything not listed keeps its extruded drawing. */
import * as THREE from "three";
import { type PixelKind, pbox, pglow } from "./pixel";
import { OUT } from "./pixouter";

type G = { w: number; h: number; seat?: number };
type Ctx = { o: THREE.Group; b: (w: number, h: number, d: number, c: string, x: number, y: number, z: number, k?: PixelKind) => void;
  glow: (w: number, h: number, d: number, c: string, x: number, y: number, z: number) => void; r: (i: number) => number; night: boolean };

const GLASS = new THREE.MeshLambertMaterial({ color: "#CFE6EE", transparent: true, opacity: 0.28, depthWrite: false });
const WOOD = "#6E4128", WOOD2 = "#8C5A34", WOOD3 = "#4E2C1A", RED = "#A42C22", GOLD = "#D8A73C", CREAM = "#EFE4CC", BRASS = "#C9963A";

// ── shared bits ─────────────────────────────────────────────────────────────
/** a table: four legs, a top board, an apron under the top */
function table(c: Ctx, W: number, D: number, H: number, wood = WOOD, top = WOOD2) {
  const L = Math.max(0.05, W * 0.05);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.b(L, H - 0.05, L, wood, sx * (W / 2 - L / 2 - 0.02), (H - 0.05) / 2, sz * (D / 2 - L / 2 - 0.02), "wood");
  c.b(W, 0.05, D, top, 0, H - 0.025, 0, "wood");
  c.b(W - 0.08, 0.08, D - 0.08, wood, 0, H - 0.09, 0, "wood");
}
function incenseBowl(c: Ctx, x: number, y: number, z: number, s = 1) {
  c.b(0.16 * s, 0.1 * s, 0.16 * s, BRASS, x, y + 0.05 * s, z, "stone");
  c.b(0.2 * s, 0.03 * s, 0.2 * s, BRASS, x, y + 0.1 * s, z, "stone");
  for (const dx of [-0.03, 0, 0.03]) c.b(0.008, 0.16 * s, 0.008, "#B23A2A", x + dx * s, y + 0.18 * s, z, "plain");
}
function candle(c: Ctx, x: number, y: number, z: number) {
  c.b(0.07, 0.04, 0.07, BRASS, x, y + 0.02, z, "stone");
  c.b(0.035, 0.16, 0.035, "#C8352E", x, y + 0.12, z, "plain");
  c.glow(0.02, 0.04, 0.02, "#FFD36A", x, y + 0.22, z);
}
/** a plate of fruit (mâm ngũ quả): a stepped pile of coloured cubes on a red-gold plate */
function fruitTray(c: Ctx, x: number, y: number, z: number, s = 1) {
  c.b(0.34 * s, 0.04 * s, 0.34 * s, GOLD, x, y + 0.02 * s, z, "stone");
  const F = ["#E8B83A", "#E8742A", "#6FA83A", "#D8352A", "#F2D24A", "#9C3A8A"];
  let i = 0;
  for (const [dx, dy, dz, k] of [[-0.08, 0, -0.06, 1], [0.08, 0, -0.06, 1], [-0.08, 0, 0.07, 1], [0.08, 0, 0.07, 1], [0, 0.09, 0, 1.1], [0, 0.18, 0, 0.8]] as const) {
    c.b(0.1 * s * k, 0.09 * s * k, 0.1 * s * k, F[i++ % F.length]!, x + dx * s, y + (0.085 + dy) * s, z + dz * s, "leaf");
  }
  c.b(0.03 * s, 0.05 * s, 0.03 * s, "#3E7A2E", x, y + 0.3 * s, z, "leaf");
}
/** a picture frame on the wall: frame, mat and a picture of hills (or a portrait) in pixels */
function frame(c: Ctx, W: number, H: number, y: number, kind: "land" | "face" | "scroll") {
  const t = 0.05;
  c.b(W, H, 0.04, kind === "scroll" ? "#7A2A22" : WOOD3, 0, y, 0.02, "wood");
  if (kind === "land") {
    c.b(W - t * 2, (H - t * 2) * 0.55, 0.02, "#9CC8E0", 0, y + (H - t * 2) * 0.22, 0.045, "plain");
    c.b(W - t * 2, (H - t * 2) * 0.45, 0.02, "#6E9E4C", 0, y - (H - t * 2) * 0.27, 0.046, "leaf");
    c.b((W - t * 2) * 0.4, (H - t * 2) * 0.3, 0.02, "#4E7E3A", -(W - t * 2) * 0.2, y - (H - t * 2) * 0.05, 0.047, "leaf");
  } else if (kind === "face") {
    c.b(W - t * 2, H - t * 2, 0.02, "#D8D2C4", 0, y, 0.045, "plain");
    c.b((W - t * 2) * 0.46, (H - t * 2) * 0.38, 0.02, "#B8A894", 0, y + (H - t * 2) * 0.12, 0.05, "plain");
    c.b((W - t * 2) * 0.56, (H - t * 2) * 0.12, 0.02, "#3A3430", 0, y + (H - t * 2) * 0.3, 0.052, "hair");
    c.b((W - t * 2) * 0.7, (H - t * 2) * 0.3, 0.02, "#2E2A2A", 0, y - (H - t * 2) * 0.28, 0.05, "cloth");
  } else {
    c.b(W * 0.82, H * 0.9, 0.02, CREAM, 0, y, 0.045, "plain");
    // brush strokes: a column of dark pixel marks (no real characters)
    for (let i = 0; i < 4; i++) c.b(W * (0.22 + c.r(i) * 0.25), H * 0.07, 0.02, "#2A2222", (c.r(i + 9) - 0.5) * W * 0.12, y + H * (0.3 - i * 0.18), 0.05, "plain");
    c.b(W * 1.05, 0.04, 0.05, WOOD3, 0, y + H / 2, 0.03, "wood"); c.b(W * 1.05, 0.04, 0.05, WOOD3, 0, y - H / 2, 0.03, "wood");
  }
}
function flowers(c: Ctx, x: number, y: number, z: number, n: number, spread: number, petal: string, s = 1) {
  for (let i = 0; i < n; i++) {
    const a = c.r(i + 40) * Math.PI * 2, rr = c.r(i + 41) * spread;
    const px = x + Math.cos(a) * rr, py = y + (c.r(i + 42) - 0.3) * spread * 0.8, pz = z + Math.sin(a) * rr * 0.6;
    c.b(0.05 * s, 0.05 * s, 0.05 * s, petal, px, py, pz, "plain");
    c.b(0.02 * s, 0.02 * s, 0.02 * s, "#F6E27A", px, py, pz + 0.03 * s, "plain");
  }
}

// ── the pieces ──────────────────────────────────────────────────────────────
type Build = (c: Ctx, g: G) => void;
const P: Record<string, Build> = {
  "ancestral-altar": (c, g) => {
    const W = g.w * 0.9, D = 0.7, H = 0.95;
    // a red-lacquered altar table, a gold border on the front, a step at the back holding the photo
    c.b(W, H, D, RED, 0, H / 2, 0, "wood");
    c.b(W * 0.92, H * 0.7, 0.02, "#7E1E18", 0, H * 0.48, D / 2 + 0.01, "wood");
    c.b(W * 0.86, 0.03, 0.025, GOLD, 0, H * 0.8, D / 2 + 0.02, "stone"); c.b(W * 0.86, 0.03, 0.025, GOLD, 0, H * 0.16, D / 2 + 0.02, "stone");
    c.b(W + 0.06, 0.05, D + 0.06, WOOD3, 0, H + 0.025, 0, "wood");
    c.b(W * 0.6, 0.28, D * 0.35, RED, 0, H + 0.19, -D * 0.28, "wood");
    // the photo, two candles, the incense bowl, fruit, a vase of flowers
    c.b(0.26, 0.34, 0.04, WOOD3, 0, H + 0.5, -D * 0.28, "wood"); c.b(0.2, 0.26, 0.02, "#C8C0B0", 0, H + 0.5, -D * 0.28 + 0.03, "plain");
    candle(c, -W * 0.38, H + 0.05, 0.05); candle(c, W * 0.38, H + 0.05, 0.05);
    incenseBowl(c, 0, H + 0.05, 0.12);
    fruitTray(c, -W * 0.2, H + 0.05, 0.1, 0.8);
    c.b(0.12, 0.26, 0.12, "#C8352E", W * 0.2, H + 0.18, 0.05, "stone");
    flowers(c, W * 0.2, H + 0.45, 0.05, 8, 0.14, "#F39AAE");
  },
  altar: (c, g) => {
    const W = g.w * 0.9, D = 0.55, H = 0.8;
    table(c, W, D, H, WOOD, WOOD2);
    c.b(W * 0.98, 0.3, 0.02, CREAM, 0, H - 0.17, D / 2, "plain");
    candle(c, -W * 0.3, H, 0); candle(c, W * 0.3, H, 0); incenseBowl(c, 0, H, 0);
  },
  "hanging-altar-shelf": (c, g) => {
    const W = Math.min(1.1, g.w * 0.85), y = g.h * 0.72;
    c.b(W, 0.06, 0.4, RED, 0, y, 0.2, "wood");
    c.b(W, 0.5, 0.04, "#7E1E18", 0, y + 0.25, 0.02, "wood");
    for (const sx of [-1, 1]) c.b(0.05, 0.12, 0.3, WOOD3, sx * W * 0.4, y - 0.07, 0.15, "wood");
    c.b(W * 0.9, 0.04, 0.05, GOLD, 0, y + 0.47, 0.05, "stone");
    c.b(0.2, 0.26, 0.03, WOOD3, 0, y + 0.18, 0.08, "wood"); c.b(0.15, 0.2, 0.02, "#C8C0B0", 0, y + 0.18, 0.1, "plain");
    incenseBowl(c, -W * 0.28, y + 0.03, 0.25, 0.8); candle(c, W * 0.3, y + 0.03, 0.25);
  },
  "tea-glass-cabinet": (c, g) => {
    const W = g.w * 0.9, H = g.h * 0.96, D = 0.42;
    const low = H * 0.45;
    c.b(W, low, D, WOOD, 0, low / 2, 0, "wood");
    for (const sx of [-1, 1]) { c.b(W / 2 - 0.06, low - 0.1, 0.02, WOOD2, sx * W / 4, low / 2, D / 2 + 0.01, "wood"); c.b(0.03, 0.03, 0.03, GOLD, sx * 0.06, low / 2, D / 2 + 0.03, "stone"); }
    // the glass upper part: a frame, two shelves of cups and a teapot behind pale glass
    const up = H - low - 0.06;
    c.b(W, 0.04, D, WOOD3, 0, H - 0.02, 0, "wood");
    for (const sx of [-1, 0, 1]) c.b(0.05, up, 0.05, WOOD3, sx * (W / 2 - 0.025), low + up / 2, D / 2 - 0.03, "wood");
    c.b(W - 0.06, up, 0.02, WOOD, 0, low + up / 2, -D / 2 + 0.02, "wood");
    c.b(W - 0.08, 0.025, D - 0.06, WOOD2, 0, low + up * 0.5, 0, "wood");
    for (let i = 0; i < 5; i++) c.b(0.07, 0.07, 0.07, i % 2 ? "#F2EEE6" : "#5A8FB8", -W * 0.36 + i * W * 0.18, low + 0.04, 0.02, "stone");
    c.b(0.14, 0.12, 0.12, "#E8E0D0", 0, low + up * 0.5 + 0.07, 0, "stone");
    for (let i = 0; i < 4; i++) c.b(0.06, 0.08, 0.06, "#C8A060", -W * 0.3 + i * W * 0.2, low + up * 0.5 + 0.05, -0.05, "stone");
    const glass = new THREE.Mesh(new THREE.BoxGeometry(W - 0.1, up - 0.06, 0.01), GLASS);
    glass.position.set(0, low + up / 2, D / 2 - 0.01);
    c.o.add(glass);
  },
  "carved-wardrobe": (c, g) => {
    const W = g.w * 0.92, H = g.h * 0.94, D = 0.55;
    c.b(W, H, D, WOOD, 0, H / 2, 0, "wood");
    for (const sx of [-1, 1]) {
      c.b(W / 2 - 0.08, H * 0.78, 0.03, WOOD2, sx * W / 4, H * 0.46, D / 2 + 0.01, "wood");
      c.b(W / 2 - 0.2, H * 0.5, 0.02, "#7A4A2A", sx * W / 4, H * 0.5, D / 2 + 0.03, "wood");
      c.b(0.03, 0.1, 0.03, GOLD, sx * 0.05, H * 0.48, D / 2 + 0.04, "stone");
    }
    // a carved crown on top and short feet
    c.b(W + 0.06, 0.08, D + 0.04, WOOD3, 0, H + 0.04, 0, "wood");
    c.b(W * 0.5, 0.12, 0.05, WOOD3, 0, H + 0.14, D / 2 - 0.03, "wood");
    c.b(W * 0.2, 0.08, 0.05, WOOD2, 0, H + 0.23, D / 2 - 0.03, "wood");
    for (const sx of [-1, 1]) c.b(0.08, 0.06, D, WOOD3, sx * (W / 2 - 0.04), 0.03, 0, "wood");
    c.b(W * 0.9, 0.12, 0.03, WOOD3, 0, H * 0.04, D / 2 + 0.01, "wood");
  },
  "crt-tv-cabinet": (c, g) => {
    const W = g.w * 0.9, D = 0.5, low = 0.55;
    c.b(W, low, D, WOOD, 0, low / 2, 0, "wood");
    for (const sx of [-1, 1]) c.b(W / 2 - 0.06, low - 0.12, 0.02, WOOD2, sx * W / 4, low / 2, D / 2 + 0.01, "wood");
    c.b(W * 0.9, 0.03, 0.18, CREAM, 0, low + 0.01, D * 0.2, "cloth");  // a lace runner
    const tw = W * 0.78, th = 0.52;
    c.b(tw, th, 0.46, "#8C7A66", 0, low + th / 2 + 0.02, -0.02, "stone");
    c.b(tw * 0.75, th * 0.72, 0.02, c.night ? "#2A3A5A" : "#3A4A56", -tw * 0.06, low + th / 2 + 0.03, 0.22, "plain");
    c.b(tw * 0.12, th * 0.6, 0.02, "#5A4A3A", tw * 0.39, low + th / 2, 0.22, "stone");
    for (const k of [0, 1]) c.b(0.04, 0.04, 0.02, "#D8C8A8", tw * 0.39, low + th * (0.35 + k * 0.25), 0.235, "stone");
    for (const sx of [-1, 1]) { const a = pbox(0.012, 0.36, 0.012, "#9A9A9E", sx * 0.07, low + th + 0.16, -0.05, "stone"); a.rotation.z = sx * -0.45; c.o.add(a); }
  },
  "water-jar": (c, g) => {
    const W = g.w * 0.85, H = g.h * 0.9, G1 = "#7A4A2E", G2 = "#8E5A36";
    c.b(W * 0.6, H * 0.12, W * 0.6, G1, 0, H * 0.06, 0, "stone");
    c.b(W * 0.92, H * 0.5, W * 0.92, G2, 0, H * 0.37, 0, "stone");
    c.b(W * 0.75, H * 0.2, W * 0.75, G1, 0, H * 0.72, 0, "stone");
    c.b(W * 0.6, H * 0.1, W * 0.6, G2, 0, H * 0.87, 0, "stone");
    c.b(W * 0.66, 0.04, W * 0.66, WOOD2, 0, H * 0.93, 0, "wood");  // the wooden lid
    // a coconut-shell ladle (gáo dừa) on the lid
    c.b(0.12, 0.06, 0.12, "#5A3A22", W * 0.1, H * 0.97, 0, "wood"); c.b(0.03, 0.03, 0.3, WOOD2, W * 0.1, H * 0.98, 0.18, "wood");
  },
  "potted-plant": (c, g) => {
    const W = g.w * 0.8, H = g.h * 0.95;
    c.b(W * 0.55, H * 0.25, W * 0.55, "#B8613A", 0, H * 0.125, 0, "stone");
    c.b(W * 0.62, 0.04, W * 0.62, "#9A4E2E", 0, H * 0.25, 0, "stone");
    c.b(0.04, H * 0.3, 0.04, "#5A7A2E", 0, H * 0.4, 0, "leaf");
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2, rr = W * (0.15 + 0.2 * c.r(i));
      c.b(W * 0.26, W * 0.22, W * 0.26, i % 3 ? "#4E8A3A" : "#6AA84A", Math.cos(a) * rr, H * (0.5 + 0.4 * c.r(i + 3)), Math.sin(a) * rr, "leaf");
    }
  },
  chest: (c, g) => {
    const W = g.w * 0.9, H = g.h * 0.9, D = 0.45;
    c.b(W, H * 0.7, D, WOOD2, 0, H * 0.35, 0, "wood");
    c.b(W + 0.02, H * 0.3, D + 0.02, WOOD, 0, H * 0.85, 0, "wood");
    for (const sx of [-1, 1]) c.b(0.05, H, 0.03, BRASS, sx * W * 0.3, H / 2, D / 2 + 0.01, "stone");
    c.b(0.08, 0.1, 0.03, BRASS, 0, H * 0.68, D / 2 + 0.02, "stone");
  },
  bench: (c, g) => { table(c, g.w * 0.9, 0.32, Math.max(0.38, g.h * 0.95), WOOD, WOOD2); },
  stool: (c, g) => { table(c, g.w * 0.8, g.w * 0.8, Math.max(0.3, g.h * 0.95), "#C8352E", "#D8453A"); },
  shelf: (c, g) => {
    const W = g.w * 0.9, H = g.h * 0.94, D = 0.36;
    for (const sx of [-1, 1]) c.b(0.05, H, D, WOOD, sx * (W / 2 - 0.025), H / 2, 0, "wood");
    c.b(W, H, 0.03, WOOD3, 0, H / 2, -D / 2, "wood");
    for (let i = 0; i < 4; i++) {
      const y = 0.05 + i * (H - 0.1) / 3;
      c.b(W, 0.04, D, WOOD2, 0, y, 0, "wood");
      if (i < 3) for (let j = 0; j < 4; j++) {
        const u = c.r(i * 7 + j), kind = u < 0.5 ? "book" : "jar";
        if (kind === "book") for (let q = 0; q < 3; q++) c.b(0.05, 0.22 + c.r(q + j) * 0.06, 0.2, ["#B8352E", "#3F6FB0", "#D8A73C", "#4E8A3A"][(q + j) % 4]!, -W * 0.36 + j * W * 0.24 + q * 0.055, y + 0.14, 0, "cloth");
        else c.b(0.13, 0.17, 0.13, u < 0.75 ? "#C8A060" : "#6E8E9E", -W * 0.3 + j * W * 0.24, y + 0.105, 0, "stone");
      }
    }
  },
  barrel: (c, g) => {
    const W = g.w * 0.85, H = g.h * 0.92;
    c.b(W * 0.86, H, W * 0.86, WOOD2, 0, H / 2, 0, "wood");
    c.b(W, H * 0.6, W, WOOD, 0, H / 2, 0, "wood");
    for (const y of [0.12, 0.5, 0.88]) c.b(W * (y === 0.5 ? 1.02 : 0.9), 0.04, W * (y === 0.5 ? 1.02 : 0.9), "#4A4A4E", 0, H * y, 0, "stone");
  },
  "carved-wood-sofa": (c, g) => {
    const W = g.w * 0.9, D = 0.62, seat = (g.seat ?? 0.45);
    c.b(W, 0.08, D, WOOD, 0, seat - 0.04, 0, "wood");
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.b(0.07, seat - 0.08, 0.07, WOOD3, sx * (W / 2 - 0.05), (seat - 0.08) / 2, sz * (D / 2 - 0.05), "wood");
    c.b(W, 0.55, 0.07, WOOD, 0, seat + 0.27, -D / 2 + 0.035, "wood");
    c.b(W * 0.6, 0.3, 0.02, WOOD2, 0, seat + 0.3, -D / 2 + 0.08, "wood");
    c.b(W * 0.3, 0.1, 0.07, WOOD3, 0, seat + 0.6, -D / 2 + 0.035, "wood");
    for (const sx of [-1, 1]) c.b(0.07, 0.3, D, WOOD3, sx * (W / 2 - 0.035), seat + 0.15, 0, "wood");
    c.b(W - 0.2, 0.05, D - 0.12, "#A8352E", 0, seat + 0.025, 0.02, "cloth");
  },
  "rattan-armchair": (c, g) => {
    const W = g.w * 0.85, D = 0.6, seat = g.seat ?? 0.45, R = "#C89A5A";
    c.b(W, seat, D, R, 0, seat / 2, 0, "wood");
    c.b(W, 0.55, 0.08, R, 0, seat + 0.27, -D / 2 + 0.04, "wood");
    for (const sx of [-1, 1]) c.b(0.09, 0.22, D, R, sx * (W / 2 - 0.045), seat + 0.11, 0, "wood");
    c.b(W - 0.2, 0.06, D - 0.14, "#E8D8B8", 0, seat + 0.03, 0.03, "cloth");
  },
  "rice-bin": (c, g) => {
    const W = g.w * 0.85, H = g.h * 0.9;
    c.b(W, H, W * 0.8, "#4E6E8A", 0, H / 2, 0, "stone"); c.b(W * 1.02, 0.05, W * 0.82, "#3A5470", 0, H, 0, "stone");
    c.b(W * 0.5, 0.04, 0.03, "#D8D8DA", 0, H * 0.7, W * 0.4, "stone");
  },
  "herbal-wine-jar": (c, g) => {
    const W = g.w * 0.85, H = g.h * 0.92;
    c.b(W, H * 0.8, W, "#B8823A", 0, H * 0.4, 0, "plain");
    c.b(W * 0.6, H * 0.12, W * 0.6, "#D8E8EE", 0, H * 0.86, 0, "plain");
    c.b(W * 0.66, 0.05, W * 0.66, "#C8352E", 0, H * 0.95, 0, "plain");
    for (let i = 0; i < 3; i++) c.b(W * 0.15, H * 0.4, W * 0.15, "#6A4A2A", (i - 1) * W * 0.25, H * 0.35, W * 0.2, "wood");
  },
  "electric-rice-cooker": (c, g) => {
    const W = g.w * 0.9, H = g.h * 0.8;
    c.b(W, H * 0.75, W, "#F2EEE6", 0, H * 0.375, 0, "plain"); c.b(W * 0.95, H * 0.2, W * 0.95, "#E0D8C8", 0, H * 0.85, 0, "plain");
    c.b(W * 0.4, 0.04, 0.06, "#9A9A9E", 0, H * 0.98, 0, "stone"); c.b(0.04, 0.04, 0.02, "#E84A3A", W * 0.25, H * 0.4, W / 2, "plain");
    for (let i = 0; i < 4; i++) c.b(0.06, 0.06, 0.02, "#D86AA0", -W * 0.25 + i * 0.07, H * 0.55, W / 2 + 0.005, "plain");  // a printed flower
  },
  window: (c) => {
    const W = 1.05, H = 1.1, y = 1.95;
    c.b(W + 0.1, H + 0.1, 0.06, WOOD, 0, y, 0.03, "wood");
    c.glow(W - 0.06, H - 0.06, 0.02, c.night ? "#1E2A4A" : "#CDEBF6", 0, y, 0.05);
    c.b(0.05, H, 0.04, WOOD3, 0, y, 0.07, "wood"); c.b(W, 0.05, 0.04, WOOD3, 0, y, 0.07, "wood");
    c.b(W + 0.25, 0.06, 0.16, WOOD2, 0, y - H / 2 - 0.05, 0.08, "wood");
    for (const sx of [-1, 1]) { c.b(W * 0.5, H, 0.04, "#5E8F6A", sx * (W * 0.78), y, 0.06, "wood"); for (let i = 0; i < 6; i++) c.b(W * 0.44, 0.02, 0.02, "#4A7454", sx * (W * 0.78), y - H * 0.4 + i * H * 0.16, 0.085, "wood"); }
  },
  "barred-window": (c) => {
    const W = 1.2, H = 1.3, y = 1.55;
    c.b(W + 0.12, H + 0.12, 0.06, WOOD, 0, y, 0.03, "wood");
    c.glow(W - 0.04, H - 0.04, 0.02, c.night ? "#1E2A4A" : "#CDEBF6", 0, y, 0.05);
    for (let i = 0; i < 7; i++) c.b(0.025, H, 0.025, "#3A3A3E", -W / 2 + (i + 0.5) * (W / 7), y, 0.075, "stone");
    c.b(W, 0.04, 0.03, "#3A3A3E", 0, y + H * 0.2, 0.08, "stone"); c.b(W, 0.04, 0.03, "#3A3A3E", 0, y - H * 0.2, 0.08, "stone");
    for (const sx of [-1, 1]) { c.b(W * 0.48, H, 0.04, "#5E8F6A", sx * (W * 0.76), y, 0.06, "wood"); for (let i = 0; i < 7; i++) c.b(W * 0.42, 0.02, 0.02, "#4A7454", sx * (W * 0.76), y - H * 0.42 + i * H * 0.14, 0.085, "wood"); }
  },
  door: (c, g) => {
    const W = g.w * 0.95, H = g.h * 0.97;
    c.b(W + 0.14, H + 0.07, 0.06, WOOD3, 0, (H + 0.07) / 2, 0.03, "wood");
    c.b(W, H, 0.05, WOOD2, 0, H / 2, 0.06, "wood");
    for (const [y, h] of [[0.72, 0.36], [0.28, 0.4]] as const) c.b(W * 0.7, H * h, 0.02, WOOD, 0, H * y, 0.095, "wood");
    c.b(0.05, 0.05, 0.05, GOLD, W * 0.36, H * 0.48, 0.11, "stone");
    // a red Tết couplet strip either side
    for (const sx of [-1, 1]) c.b(0.1, H * 0.6, 0.015, "#C8352E", sx * (W / 2 + 0.16), H * 0.55, 0.02, "plain");
  },
  "wall-scroll": (c, g) => { frame(c, Math.min(0.5, g.w * 0.8), 1.0, g.h * 0.72, "scroll"); },
  "wall-picture": (c, g) => { frame(c, Math.min(0.8, g.w * 0.9), 0.56, g.h * 0.78, "land"); },
  "ancestor-portraits": (c, g) => {
    const y = g.h * 0.75;
    frame(c, 0.42, 0.56, y, "face");
    const l = new THREE.Group(), r = new THREE.Group();
    c.o.add(l, r);
    for (const [grp, x] of [[l, -0.52], [r, 0.52]] as const) { const sub = { ...c, o: grp }; sub.b = (w, h, d, col, xx, yy, zz, k) => grp.add(pbox(w, h, d, col, xx + x, yy, zz, k)); frame(sub, 0.34, 0.46, y - 0.04, "face"); }
  },
  "wall-clock": (c, g) => {
    const y = g.h * 0.82;
    c.b(0.4, 0.4, 0.07, WOOD3, 0, y, 0.035, "wood"); c.b(0.32, 0.32, 0.02, "#F4F0E4", 0, y, 0.075, "plain");
    c.b(0.02, 0.12, 0.01, "#2A2222", 0, y + 0.05, 0.09, "plain"); c.b(0.09, 0.02, 0.01, "#2A2222", 0.04, y, 0.09, "plain");
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.b(0.018, 0.018, 0.01, "#2A2222", Math.sin(a) * 0.13, y + Math.cos(a) * 0.13, 0.088, "plain"); }
  },
  "pendulum-wall-clock": (c, g) => {
    const y = g.h * 0.72;
    c.b(0.42, 0.95, 0.14, WOOD, 0, y, 0.07, "wood");
    c.b(0.46, 0.1, 0.16, WOOD3, 0, y + 0.52, 0.08, "wood"); c.b(0.2, 0.08, 0.06, WOOD3, 0, y + 0.6, 0.12, "wood");
    c.b(0.3, 0.3, 0.02, "#F4EEDC", 0, y + 0.24, 0.15, "plain");
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; c.b(0.016, 0.016, 0.01, "#2A2222", Math.sin(a) * 0.12, y + 0.24 + Math.cos(a) * 0.12, 0.162, "plain"); }
    c.b(0.016, 0.1, 0.01, "#2A2222", 0, y + 0.28, 0.165, "plain");
    c.b(0.3, 0.46, 0.01, "#D8E8EE", 0, y - 0.18, 0.145, "plain");
    c.b(0.015, 0.3, 0.01, BRASS, 0, y - 0.12, 0.14, "stone"); c.b(0.1, 0.1, 0.02, BRASS, 0, y - 0.3, 0.14, "stone");
  },
  "wall-lantern": (c, g) => {
    const y = g.h * 0.8;
    c.b(0.012, 0.2, 0.012, "#2A2222", 0, y + 0.3, 0.2, "plain");
    c.b(0.3, 0.06, 0.3, GOLD, 0, y + 0.2, 0.2, "stone");
    c.b(0.4, 0.32, 0.4, "#D8352A", 0, y, 0.2, "cloth"); c.b(0.32, 0.4, 0.32, "#C42A22", 0, y, 0.2, "cloth");
    c.b(0.3, 0.06, 0.3, GOLD, 0, y - 0.2, 0.2, "stone");
    for (let i = 0; i < 3; i++) c.b(0.03, 0.18, 0.03, "#E8B83A", (i - 1) * 0.08, y - 0.32, 0.2, "cloth");
  },
  "tear-off-day-calendar": (c, g) => {
    const y = g.h * 0.75;
    c.b(0.4, 0.55, 0.03, "#C8352E", 0, y, 0.015, "plain");
    c.b(0.3, 0.1, 0.02, GOLD, 0, y + 0.18, 0.035, "plain");
    c.b(0.28, 0.3, 0.05, "#F6F2E8", 0, y - 0.05, 0.05, "plain");
    c.b(0.14, 0.12, 0.01, "#C8352E", 0, y - 0.02, 0.08, "plain");  // the big red day number (a block, no digits)
  },
  "wall-calendar": (c, g) => {
    const y = g.h * 0.76;
    c.b(0.42, 0.6, 0.02, "#F4F0E6", 0, y, 0.01, "plain");
    c.b(0.42, 0.24, 0.025, "#D8352A", 0, y + 0.18, 0.015, "plain");
    c.b(0.2, 0.12, 0.01, GOLD, 0, y + 0.18, 0.03, "plain");
    for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) c.b(0.05, 0.035, 0.01, "#8A8A8A", -0.14 + j * 0.07, y - 0.02 - i * 0.07, 0.025, "plain");
  },
  "hanging-lamp": (c, g) => {
    const y = g.h * 0.72;
    c.b(0.015, g.h - y, 0.015, "#2A2222", 0, y + (g.h - y) / 2, 0, "plain");
    c.b(0.42, 0.06, 0.42, "#3E6E5A", 0, y, 0, "stone"); c.b(0.28, 0.1, 0.28, "#3E6E5A", 0, y + 0.07, 0, "stone");
    c.glow(0.1, 0.1, 0.1, c.night ? "#FFE6A0" : "#FFF4D8", 0, y - 0.07, 0);
  },
  desk: (c, g) => {
    const W = g.w * 0.9, D = 0.6, H = 0.75;
    table(c, W, D, H, WOOD, WOOD2);
    c.b(W * 0.3, H * 0.6, D - 0.06, WOOD, W * 0.32, H * 0.6, 0, "wood");
    for (let i = 0; i < 2; i++) { c.b(W * 0.26, H * 0.24, 0.02, WOOD2, W * 0.32, H * (0.45 + i * 0.27), D / 2, "wood"); c.b(0.06, 0.02, 0.02, GOLD, W * 0.32, H * (0.45 + i * 0.27), D / 2 + 0.015, "stone"); }
    for (let q = 0; q < 3; q++) c.b(0.24, 0.04, 0.18, ["#3F6FB0", "#F2EEE6", "#B8352E"][q]!, -W * 0.2, H + 0.02 + q * 0.04, 0, "cloth");
  },
  "five-fruit-tray": (c, g) => { table(c, g.w * 0.7, g.w * 0.5, g.h * 0.5, RED, RED); fruitTray(c, 0, g.h * 0.5, 0, 1.4); },
  "banh-chung-stack": (c, g) => {
    const s = Math.min(0.3, g.w * 0.3);
    const at: [number, number, number][] = [[-0.5, 0, 0], [0.5, 0, 0], [0, 0, 0.9], [0, 1, 0.4]];
    for (const [x, y, z] of at) {
      const px = x * s * 1.05, py = y * s * 0.45 + s * 0.22, pz = (z - 0.4) * s;
      c.b(s, s * 0.44, s, "#3E7A34", px, py, pz, "leaf");
      for (const k of [-0.25, 0.25]) { c.b(s * 1.02, s * 0.46, 0.012, "#E9D9A8", px, py, pz + k * s, "plain"); c.b(0.012, s * 0.46, s * 1.02, "#E9D9A8", px + k * s, py, pz, "plain"); }
    }
  },
  "wall-shelf": (c, g) => {
    const W = Math.min(1.1, g.w * 0.9), y = g.h * 0.7;
    for (const yy of [y, y + 0.4]) { c.b(W, 0.04, 0.28, WOOD2, 0, yy, 0.14, "wood"); for (let j = 0; j < 4; j++) c.b(0.12, 0.16 + c.r(j) * 0.1, 0.14, ["#C8A060", "#5A8FB8", "#B8352E", "#F2EEE6"][j]!, -W * 0.36 + j * W * 0.24, yy + 0.11, 0.14, "stone"); }
  },
};
Object.assign(P, OUT);  // outdoor pieces (pixouter.ts)
P["dining-table"] = (c, g) => { table(c, g.w * 0.9, 0.85, g.seat ? g.seat + 0.3 : 0.75, WOOD, WOOD2); };

const BUILT = new Map<string, THREE.Group>();
/** the block model of a set piece in the pixel look, or null (the piece keeps its extruded drawing) */
export function pixelProp(kind: string, geo: { w: number; h: number; seat?: number } | undefined, unit: number, v = 0, night = false): THREE.Group | null {
  const f = P[kind];
  if (!f || !geo) return null;
  const key = `${kind}|${v}|${night ? 1 : 0}`;
  const hit = BUILT.get(key);
  if (hit) return hit;
  const o = new THREE.Group();
  const seed = v * 17 + kind.length;
  const ctx: Ctx = {
    o, night,
    b: (w, h, d, col, x, y, z, k = "cloth") => { o.add(pbox(w, h, d, col, x, y, z, k)); },
    glow: (w, h, d, col, x, y, z) => { o.add(pglow(w, h, d, col, x, y, z)); },
    r: (i) => { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); },
  };
  f(ctx, { w: geo.w * unit, h: geo.h * unit, seat: geo.seat != null ? geo.seat * unit : undefined });
  BUILT.set(key, o);
  return o;
}
export const PIXEL_PROP_KINDS = new Set(Object.keys(P));
