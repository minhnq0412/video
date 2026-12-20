/** Outdoor set pieces in pixel-skinned blocks (2026-12-19, step 2 of the pixel set): trees, bamboo, palms, bushes, rocks,
 *  village houses, the well, lamp posts, fences, the straw rick, a bamboo bed with a meal, Tết flower pots. Same contract
 *  as pixprops.ts (sized from the drawing in metres, origin = middle of the base, front +z); the shape varies with the
 *  piece's seed so a row of trees is never the same tree. */
import * as THREE from "three";
import type { PixelKind } from "./pixel";
import { pbox, pglow, pixelMat } from "./pixel";

export type G = { w: number; h: number; seat?: number };
export type Ctx = { o: THREE.Group; b: (w: number, h: number, d: number, c: string, x: number, y: number, z: number, k?: PixelKind) => void;
  glow: (w: number, h: number, d: number, c: string, x: number, y: number, z: number) => void; r: (i: number) => number; night: boolean };
type Build = (c: Ctx, g: G) => void;

const BARK = "#5E3E26", BARK2 = "#7A5434", WOOD = "#6E4128", WOOD2 = "#8C5A34", LIME = "#E8D9A8", TILE = "#A8482E";
const mix = (a: string, b: string, k: number) => { const c = new THREE.Color(a); c.lerp(new THREE.Color(b), k); return `#${c.getHexString()}`; };

/** a leafy crown: a heap of leaf cubes filling an ellipsoid, three greens, optional flowers / fruit dots on the outside */
function crown(c: Ctx, cx: number, cy: number, rx: number, ry: number, rz: number, green: string, n: number, dots?: { c: string; k: number }, seed = 0) {
  const cube = Math.max(0.18, Math.min(rx, ry) * 0.55);
  for (let i = 0; i < n; i++) {
    const u = c.r(seed + i * 3) * Math.PI * 2, v = Math.acos(2 * c.r(seed + i * 3 + 1) - 1), rr = Math.cbrt(c.r(seed + i * 3 + 2)) * 0.8;
    const x = cx + Math.sin(v) * Math.cos(u) * rx * rr, y = cy + Math.cos(v) * ry * rr, z = Math.sin(v) * Math.sin(u) * rz * rr;
    const s = cube * (0.75 + 0.5 * c.r(seed + i * 5 + 9));
    const tone = y > cy + ry * 0.2 ? mix(green, "#E8F0A0", 0.18) : y < cy - ry * 0.3 ? mix(green, "#10200A", 0.25) : green;
    c.b(s, s, s, tone, x, y, z, "leaf");
    if (dots && c.r(seed + i * 7 + 4) < dots.k) {
      const d = Math.max(0.06, s * 0.28);
      c.b(d, d, d, dots.c, x + (c.r(i + 1) - 0.5) * s * 0.6, y + s * 0.3, z + s * 0.5, "plain");
    }
  }
}
function trunk(c: Ctx, h: number, t: number, lean = 0, x0 = 0) {
  const n = Math.max(3, Math.round(h / (t * 1.6)));
  for (let i = 0; i < n; i++) {
    const y = (i + 0.5) * (h / n), k = 1 - (i / n) * 0.35;
    c.b(t * k, h / n + 0.02, t * k, i % 2 ? BARK : BARK2, x0 + lean * (i / n) * h * 0.25, y, 0, "wood");
  }
  // roots
  for (const s of [-1, 1]) c.b(t * 0.6, t * 0.35, t * 0.5, BARK, x0 + s * t * 0.55, t * 0.17, 0, "wood");
}
/** a broad-leaved tree: trunk, two or three branches, a crown of leaf cubes */
const leafy = (green: string, dots?: { c: string; k: number }, shape: "round" | "wide" | "tall" = "round"): Build => (c, g) => {
  const H = g.h * 0.95, W = g.w * 0.85;
  const th = H * (shape === "wide" ? 0.42 : 0.38), t = Math.max(0.16, W * 0.07);
  const lean = (c.r(1) - 0.5) * 0.6;
  trunk(c, th, t, lean);
  const cx = lean * th * 0.25;
  for (const s of [-1, 1]) { const br = pbox(t * 0.55, th * 0.5, t * 0.55, BARK, cx + s * W * 0.12, th * 0.95, 0, "wood"); br.rotation.z = -s * 0.7; c.o.add(br); }
  const ry = (H - th) * (shape === "tall" ? 0.6 : 0.5), rx = W * (shape === "wide" ? 0.55 : shape === "tall" ? 0.32 : 0.45);
  crown(c, cx, th + ry * 0.95, rx, ry, rx * 0.8, green, shape === "wide" ? 70 : 55, dots, Math.floor(c.r(3) * 100));
};
/** a conifer / column: stacked square tiers getting smaller */
const conifer = (green: string, column = false): Build => (c, g) => {
  const H = g.h * 0.95, W = g.w * (column ? 0.6 : 0.85);
  trunk(c, H * 0.2, Math.max(0.12, W * 0.1));
  const tiers = column ? 7 : 5;
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers, w = W * (column ? 0.9 - u * 0.5 : 1 - u * 0.8), y = H * 0.18 + u * H * 0.78;
    c.b(w, H * 0.78 / tiers + 0.06, w, i % 2 ? green : mix(green, "#0E2010", 0.2), 0, y + H * 0.39 / tiers, 0, "leaf");
  }
};
/** a palm (dừa, cau): a slim curving trunk of rings, drooping fronds of flat blocks, a few nuts */
const palm = (areca: boolean): Build => (c, g) => {
  const H = g.h * 0.95, n = 14, t = areca ? 0.13 : 0.2, bend = (c.r(2) - 0.5) * 0.9;
  let x = 0;
  for (let i = 0; i < n; i++) { x = bend * (i / n) ** 2 * H * 0.25; c.b(t, H / n + 0.01, t, i % 2 ? "#8A7454" : "#A08868", x, (i + 0.5) * (H / n), 0, "wood"); }
  const top = H;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, len = g.w * (areca ? 0.35 : 0.5);
    const fr = new THREE.Group(); fr.position.set(x, top, 0); fr.rotation.y = a;
    for (let k = 0; k < 6; k++) { const m = pbox(len / 6 + 0.04, 0.05, 0.26 - k * 0.025, k % 2 ? "#4E8A3A" : "#5E9E44", (k + 0.5) * len / 6, -((k / 6) ** 2) * len * 0.55, 0, "leaf"); fr.add(m); }
    c.o.add(fr);
  }
  for (let i = 0; i < 4; i++) c.b(0.16, 0.16, 0.16, areca ? "#D86A2A" : "#5E7A2E", x + Math.cos(i * 1.6) * 0.15, top - 0.15, Math.sin(i * 1.6) * 0.15, "plain");
};
const banana: Build = (c, g) => {
  const H = g.h * 0.95;
  c.b(0.3, H * 0.45, 0.3, "#7E9A52", 0, H * 0.225, 0, "leaf");
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + c.r(i), len = g.w * 0.45;
    const fr = new THREE.Group(); fr.position.set(0, H * 0.45, 0); fr.rotation.y = a;
    for (let k = 0; k < 5; k++) fr.add(pbox(len / 5 + 0.03, 0.04, 0.42 - k * 0.04, k % 2 ? "#5EA844" : "#6EB850", (k + 0.5) * len / 5, 0.25 + k * 0.12 - (k / 5) ** 2 * 0.9, 0, "leaf"));
    c.o.add(fr);
  }
  c.b(0.16, 0.3, 0.16, "#8A3A5A", 0.25, H * 0.42, 0.1, "plain");  // the flower
};
const bamboo: Build = (c, g) => {
  const H = g.h * 0.95, W = g.w * 0.7;
  for (let i = 0; i < 13; i++) {
    const x = (c.r(i) - 0.5) * W, z = (c.r(i + 20) - 0.5) * W * 0.6, h = H * (0.7 + 0.3 * c.r(i + 40)), lean = (x / W) * 0.25;
    const pole = new THREE.Group(); pole.position.set(x, 0, z); pole.rotation.z = -lean;
    const seg = 0.42;
    for (let y = 0; y < h; y += seg) {
      pole.add(pbox(0.07, seg - 0.02, 0.07, i % 3 ? "#7EA448" : "#94B656", 0, y + seg / 2, 0, "leaf"));
      pole.add(pbox(0.085, 0.025, 0.085, "#5E7E34", 0, y + seg, 0, "leaf"));
    }
    for (let k = 0; k < 4; k++) pole.add(pbox(0.34, 0.08, 0.16, k % 2 ? "#5E9A3E" : "#78B04E", (c.r(i * 4 + k) - 0.3) * 0.5, h * (0.7 + k * 0.08), (c.r(i * 4 + k + 2) - 0.5) * 0.3, "leaf"));
    c.o.add(pole);
  }
};
const bushB = (green: string, flower?: string): Build => (c, g) => {
  const W = g.w * 0.85, H = Math.max(0.35, g.h * 0.9);
  crown(c, 0, H * 0.5, W * 0.45, H * 0.5, W * 0.35, green, 22, flower ? { c: flower, k: 0.6 } : undefined, Math.floor(c.r(5) * 50));
};
const grass = (tall: boolean, flowers?: string[]): Build => (c, g) => {
  const W = g.w * 0.9, H = Math.min(tall ? 0.8 : 0.35, g.h * 0.9);
  for (let i = 0; i < (tall ? 30 : 14); i++) {
    const h = H * (0.5 + 0.5 * c.r(i)), x = (c.r(i + 9) - 0.5) * W, z = (c.r(i + 19) - 0.5) * W * 0.5;
    const m = pbox(0.06, h, 0.03, i % 3 ? "#6E9E44" : "#86B456", x, h / 2, z, "leaf"); m.rotation.z = (x / Math.max(0.1, W)) * -0.9 + (c.r(i + 29) - 0.5) * 0.3; c.o.add(m);
    if (flowers && i % 2 === 0) c.b(0.07, 0.07, 0.07, flowers[i % flowers.length]!, x, h + 0.03, z, "plain");
  }
};
/** a spiky plant (lưỡi hổ, dứa dại): broad blades fanning out from the middle, two greens with a pale edge */
const spikyB: Build = (c, g) => {
  const H = Math.min(0.9, g.h * 0.8);
  c.b(0.36, 0.26, 0.36, "#B8613A", 0, 0.13, 0, "stone");
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + c.r(i) * 0.4, h = H * (0.6 + 0.4 * c.r(i + 3)), tilt = 0.15 + 0.35 * c.r(i + 5);
    const bl = new THREE.Group(); bl.position.set(0, 0.24, 0); bl.rotation.set(Math.sin(a) * tilt, 0, -Math.cos(a) * tilt);
    bl.add(pbox(0.09, h, 0.03, i % 2 ? "#3E7A34" : "#5E9A3E", 0, h / 2, 0, "leaf"));
    bl.add(pbox(0.1, h * 0.15, 0.035, "#C8C060", 0, h * 0.95, 0, "leaf"));
    c.o.add(bl);
  }
};
const rocksB = (n: number): Build => (c, g) => {
  const W = g.w * 0.9;
  for (let i = 0; i < n; i++) {
    const s = (W / Math.sqrt(n)) * (0.5 + 0.5 * c.r(i)), x = n > 1 ? (c.r(i + 3) - 0.5) * W * 0.8 : 0;
    const m = pbox(s, s * (0.5 + 0.3 * c.r(i + 5)), s * 0.85, i % 2 ? "#8E8A84" : "#9E9A92", x, s * 0.3, (c.r(i + 7) - 0.5) * 0.4, "stone");
    m.rotation.y = c.r(i + 8) * 1.2; c.o.add(m);
    c.b(s * 0.5, s * 0.08, s * 0.4, "#6E8E4A", x, s * (0.62 + 0.25 * c.r(i + 5)) - s * 0.02, 0, "leaf");  // moss on top
  }
};
/** a Northern village house: lime-washed walls on a stone plinth, a three-bay front of wooden doors between columns, a
 *  tiled roof of stepped rows (or a thick thatch), a ridge with curled ends */
const vnHouse = (thatch: boolean): Build => (c, g) => {
  const W = g.w * 0.92, D = Math.min(3.2, W * 0.7), wallH = g.h * (thatch ? 0.42 : 0.48);
  const wall = [LIME, "#E8C890", "#DCCBA0", "#EAD0A8"][Math.floor(c.r(1) * 4)]!;
  c.b(W + 0.2, 0.2, D + 0.3, "#8E8A84", 0, 0.1, 0, "stone");                // plinth
  c.b(W, wallH, D, wall, 0, 0.2 + wallH / 2, 0, "stone");
  const bays = 3, bw = W / bays;
  for (let i = 0; i < bays; i++) {
    const x = -W / 2 + bw * (i + 0.5);
    c.b(bw * 0.6, wallH * 0.78, 0.05, i === 1 ? WOOD2 : WOOD, x, 0.2 + wallH * 0.39, D / 2 + 0.03, "wood");
    c.b(0.03, wallH * 0.7, 0.02, "#3E2414", x, 0.2 + wallH * 0.39, D / 2 + 0.06, "wood");
    for (const y of [0.3, 0.6]) c.b(bw * 0.56, 0.03, 0.02, "#4E2C1A", x, 0.2 + wallH * y, D / 2 + 0.06, "wood");
  }
  for (let i = 0; i <= bays; i++) c.b(0.14, wallH, 0.14, WOOD, -W / 2 + bw * i, 0.2 + wallH / 2, D / 2 + 0.1, "wood");  // the columns of the veranda
  // the roof: stepped rows going up and in
  const roofC = thatch ? "#B89048" : TILE, rows = thatch ? 4 : 7, rise = g.h - wallH - 0.2;
  for (let i = 0; i < rows; i++) {
    const u = i / rows, dd = (D + 0.9) * (1 - u * 0.92);
    c.b(W + 0.6 - u * 0.25, rise / rows + 0.02, dd, i % 2 ? roofC : mix(roofC, "#3A1A10", 0.15), 0, 0.2 + wallH + (i + 0.5) * (rise / rows), 0, thatch ? "hair" : "stone");
  }
  if (!thatch) {
    c.b(W + 0.4, 0.14, 0.2, "#7A3420", 0, g.h, 0, "stone");
    for (const s of [-1, 1]) c.b(0.18, 0.28, 0.2, "#7A3420", s * (W / 2 + 0.2), g.h + 0.08, 0, "stone");
  }
  if (c.night) c.glow(bw * 0.5, wallH * 0.5, 0.01, "#FFC870", 0, 0.2 + wallH * 0.42, D / 2 + 0.065);
};
const tubeHouse: Build = (c, g) => {
  const W = g.w * 0.9, H = g.h * 0.95, D = 4, floors = 3, fh = H / floors;
  const col = ["#E8C890", "#B8D0C8", "#E8B8A0", "#D8D0E8", "#F0E0A0"][Math.floor(c.r(2) * 5)]!;
  c.b(W, H, D, col, 0, H / 2, -D / 2 + 0.5, "stone");
  c.b(W * 0.9, fh * 0.75, 0.05, "#6E7A84", 0, fh * 0.4, 0.53, "stone");  // the rolling shutter of the shop
  for (let i = 0; i < 10; i++) c.b(W * 0.88, 0.015, 0.02, "#5A6670", 0, fh * 0.08 + i * fh * 0.07, 0.56, "stone");
  for (let f = 1; f < floors; f++) {
    const y = f * fh;
    c.b(W, 0.1, 0.6, "#D8D2C4", 0, y, 0.8, "stone");                         // balcony slab
    for (let i = 0; i < 7; i++) c.b(0.03, 0.5, 0.03, "#3A3A3E", -W / 2 + 0.1 + i * (W - 0.2) / 6, y + 0.3, 1.08, "stone");
    c.b(W, 0.04, 0.04, "#3A3A3E", 0, y + 0.55, 1.08, "stone");
    c.b(W * 0.6, fh * 0.6, 0.04, c.night ? "#FFC870" : "#8ABED0", 0, y + fh * 0.45, 0.52, "plain");
    c.b(0.3, 0.3, 0.3, "#B8613A", W * 0.35, y + 0.2, 0.95, "stone"); c.b(0.36, 0.3, 0.36, "#5E9A3E", W * 0.35, y + 0.5, 0.95, "leaf");
  }
  c.b(W + 0.1, 0.12, D, "#B8B0A0", 0, H, -D / 2 + 0.5, "stone");
};
const genericHouse = (wall: string, roof: string): Build => (c, g) => {
  const W = g.w * 0.9, D = Math.min(3.2, W * 0.75), wallH = g.h * 0.55;
  c.b(W, wallH, D, wall, 0, wallH / 2, 0, "stone");
  c.b(W * 0.18, wallH * 0.62, 0.05, WOOD2, 0, wallH * 0.31, D / 2 + 0.02, "wood");
  for (const s of [-1, 1]) { c.b(W * 0.2, wallH * 0.32, 0.04, c.night ? "#FFC870" : "#8ABED0", s * W * 0.3, wallH * 0.55, D / 2 + 0.02, "plain"); c.b(W * 0.24, 0.05, 0.1, "#E8E0D0", s * W * 0.3, wallH * 0.37, D / 2 + 0.05, "stone"); }
  const rise = g.h - wallH, rows = 6;
  for (let i = 0; i < rows; i++) c.b(W + 0.4, rise / rows + 0.02, (D + 0.6) * (1 - (i / rows) * 0.9), i % 2 ? roof : mix(roof, "#200A06", 0.15), 0, wallH + (i + 0.5) * (rise / rows), 0, "stone");
};

/** a round tyre (a 14-sided cylinder carrying the pixel skin) */
function wheel(R: number, x: number, y: number): THREE.Mesh {
  const g = new THREE.CylinderGeometry(R, R, 0.1, 14);
  g.rotateX(Math.PI / 2);
  const n = g.attributes.position!.count, hb = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { hb[i * 3] = R; hb[i * 3 + 1] = R; hb[i * 3 + 2] = 0.05; }
  g.setAttribute("bhalf", new THREE.BufferAttribute(hb, 3));
  const m = new THREE.Mesh(g, pixelMat("#2A2626", "stone"));
  m.position.set(x, y, 0); m.castShadow = true;
  return m;
}
/** an old step-through motorbike seen side on (x = along the bike), with what it carries on the back rack */
const motorbike = (load: "peach" | "kumquat"): Build => (c, g) => {
  const L = Math.min(1.9, g.w * 0.85), seat = (g.seat ?? 0.8) * 0.9, R = 0.27, body = ["#B83A2E", "#2E5E9A", "#E8E0C8", "#3E7A5A"][Math.floor(c.r(1) * 4)]!;
  for (const x of [-L * 0.36, L * 0.36]) {
    // a wheel: two squares turned 45° make a round-ish tyre, a grey hub
    c.o.add(wheel(R, x, R));
    c.b(R * 0.7, R * 0.7, 0.12, "#B8B8BC", x, R, 0, "stone");
  }
  c.b(L * 0.42, 0.14, 0.18, body, 0, R + 0.15, 0, "plain");                         // the low frame under the legs
  c.b(0.16, seat - R, 0.3, body, -L * 0.22, (seat + R) / 2 + 0.05, 0, "plain");     // the leg shield
  c.b(L * 0.42, 0.22, 0.32, body, L * 0.16, seat - 0.06, 0, "plain");               // the body under the seat
  c.b(L * 0.36, 0.08, 0.3, "#2A2626", L * 0.12, seat + 0.06, 0, "cloth");           // the seat
  c.b(L * 0.3, 0.04, 0.34, "#9A9A9E", L * 0.42, seat + 0.03, 0, "stone");           // the rack
  const fork = pbox(0.06, seat * 0.75, 0.06, "#9A9A9E", -L * 0.32, R + seat * 0.35, 0, "stone"); fork.rotation.z = -0.25; c.o.add(fork);
  c.b(0.16, 0.18, 0.2, body, -L * 0.28, seat + 0.18, 0, "plain");                   // the headlamp nacelle
  c.glow(0.03, 0.1, 0.12, "#FFF4C8", -L * 0.37, seat + 0.18, 0);
  c.b(0.05, 0.05, 0.6, "#9A9A9E", -L * 0.25, seat + 0.32, 0, "stone");              // handlebar
  c.b(0.12, 0.08, 0.12, body, -L * 0.36, R + 0.25, 0, "plain");                     // front mudguard
  c.b(0.4, 0.06, 0.08, "#9A9A9E", L * 0.12, R * 0.6, 0.12, "stone");                // exhaust
  const rx = L * 0.42, ry = seat + 0.05;
  if (load === "kumquat") {
    c.b(0.4, 0.3, 0.4, "#B8613A", rx, ry + 0.15, 0, "stone");
    c.b(0.05, 0.3, 0.05, BARK, rx, ry + 0.45, 0, "wood");
    crown(c, rx, ry + 0.85, 0.42, 0.4, 0.35, "#3E7A34", 26, { c: "#F2962A", k: 0.7 }, 11);
    for (let i = 0; i < 3; i++) c.b(0.05, 0.14, 0.015, "#D8352A", rx + (i - 1) * 0.2, ry + 0.75 + c.r(i) * 0.2, 0.36, "plain");
  } else {
    c.b(0.06, 1.0, 0.06, BARK, rx, ry + 0.5, 0, "wood");
    for (let i = 0; i < 5; i++) { const br = pbox(0.04, 0.5, 0.04, BARK, rx + (i - 2) * 0.12, ry + 0.95, 0, "wood"); br.rotation.z = (i - 2) * 0.35; c.o.add(br); }
    crown(c, rx, ry + 1.15, 0.55, 0.38, 0.3, "#7A5A44", 34, { c: "#F49AB4", k: 0.95 }, 23);
  }
};

export /** a pond: a low mud bank round a flat sheet of water (single-tone texels, never boards), ripple strips, lily pads, lotus */
const pondB = (lotus: boolean): Build => (c, g) => {
  const W = g.w * 0.95, D = Math.max(1.6, W * 0.45), water = c.night ? "#2E4E66" : "#4F8FA8";
  const n = 10;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2, x = Math.cos(t) * W * 0.47, z = Math.sin(t) * D * 0.47;
    c.b(W * 0.22, 0.1 + c.r(i) * 0.05, D * 0.22, i % 2 ? "#6E5A3A" : "#7E6A44", x, 0.05, z, "stone");
  }
  c.b(W * 0.86, 0.03, D * 0.8, water, 0, 0.07, 0, "plain");
  for (let i = 0; i < 6; i++) c.b(0.3 + c.r(i + 20) * 0.5, 0.012, 0.04, c.night ? "#4E7088" : "#8CC2D2", (c.r(i + 30) - 0.5) * W * 0.6, 0.09, (c.r(i + 40) - 0.5) * D * 0.55, "plain");
  if (!lotus) return;
  for (let i = 0; i < 9; i++) {
    const x = (c.r(i + 50) - 0.5) * W * 0.7, z = (c.r(i + 60) - 0.5) * D * 0.6, s = 0.22 + c.r(i + 70) * 0.18;
    c.b(s, 0.025, s, i % 2 ? "#4E8A3A" : "#5E9E44", x, 0.1, z, "leaf");
    if (c.r(i + 80) < 0.45) { c.b(0.03, 0.3, 0.03, "#4E7A30", x, 0.25, z, "plain"); c.b(0.14, 0.12, 0.14, "#F08AA8", x, 0.44, z, "plain"); c.b(0.07, 0.05, 0.07, "#F6D27A", x, 0.52, z, "plain"); }
  }
};
export const OUT: Record<string, Build> = {
  "big-tree": leafy("#4E8A3A", undefined, "wide"), tree: leafy("#5A9440"), "tamarind-tree": leafy("#5E8E3A", undefined, "wide"),
  "bodhi-tree": leafy("#4A843A", undefined, "wide"), "banyan-tree": leafy("#3E7A34", undefined, "wide"), "kapok-tree": leafy("#6A9A44", { c: "#D8352A", k: 0.35 }),
  "longan-tree": leafy("#3E7A34", { c: "#C8A060", k: 0.3 }), "orange-tree": leafy("#4E8A3A", { c: "#F2962A", k: 0.4 }), "mango-tree": leafy("#4A843A", { c: "#E8C03A", k: 0.25 }),
  "star-fruit-tree": leafy("#5A9440", { c: "#E8D84A", k: 0.3 }), "apple-tree": leafy("#5A9440", { c: "#D8352A", k: 0.35 }),
  "flame-tree": leafy("#5A9440", { c: "#E8402A", k: 0.85 }, "wide"), "lilac-tree": leafy("#5A9440", { c: "#A878C8", k: 0.75 }),
  "maple-tree": leafy("#D8742A", { c: "#C8402A", k: 0.4 }), "peach-blossom": leafy("#7A5A44", { c: "#F49AB4", k: 0.95 }),
  "cherry-blossom": leafy("#7A5A44", { c: "#F6C2D4", k: 0.95 }), "apricot-blossom": leafy("#6A7A3A", { c: "#F6CE3E", k: 0.95 }),
  "pine-tree": conifer("#2E6A3A"), "vn-pine": conifer("#3A6E3A"), "cypress-tree": conifer("#2E5E34", true), "poplar-tree": conifer("#4E8A3A", true),
  "palm-tree": palm(false), "coconut-tree": palm(false), "areca-palm": palm(true), "banana-tree": banana, "bamboo-clump": bamboo,
  bush: bushB("#4E8A3A"), shrub: bushB("#5A9440"), hedge: bushB("#3E7A34"), "flowering-bush": bushB("#4E8A3A", "#F27A9A"),
  fern: bushB("#5E9E44"), "spiky-plant": spikyB, "tall-grass": grass(true), "grass-tuft": grass(false),
  wildflowers: grass(false, ["#F4F0E0", "#F2CE4A", "#E87AA0"]), "flower-bed": grass(true, ["#E8402A", "#F2CE4A", "#F4F0E0", "#A878C8"]), reeds: grass(true, ["#B89A6A"]),
  rock: rocksB(1), rocks: rocksB(4), boulder: rocksB(2),
  "wooden-house": vnHouse(false), "village-house": vnHouse(false), "straw-hut": vnHouse(true), "stilt-house": vnHouse(true),
  "tube-house": tubeHouse, "town-house": tubeHouse,
  "stone-house": genericHouse("#B8B0A0", "#6E4A3A"), "timber-house": genericHouse("#A8784A", "#5A3A2A"), "brick-building": genericHouse("#B8603E", "#4A3A34"),
  "colonial-house": genericHouse("#E8C870", "#A8482E"), "white-house": genericHouse("#F2EEE6", "#5A6E8A"), cottage: genericHouse("#E8DCC0", "#8A4A34"), "euro-house": genericHouse("#E8D8B8", "#7A3A2E"),
  "lotus-pond": pondB(true), pond: pondB(false), "village-pond": pondB(false), "water-lilies": pondB(true),
  well: (c, g) => {
    const W = Math.min(1.3, g.w * 0.8);
    c.b(W, 0.55, W, "#9E9A92", 0, 0.275, 0, "stone"); c.b(W - 0.2, 0.02, W - 0.2, "#2E4A5A", 0, 0.555, 0, "plain");
    for (const s of [-1, 1]) c.b(0.08, 1.3, 0.08, WOOD, s * (W / 2 - 0.05), 0.65 + 0.4, 0, "wood");
    c.b(W, 0.08, 0.08, WOOD2, 0, 1.7, 0, "wood"); c.b(0.012, 0.6, 0.012, "#6A5A4A", 0, 1.35, 0, "plain");
    c.b(0.2, 0.2, 0.2, WOOD2, W * 0.3, 0.66, W * 0.3, "wood");
  },
  "lamp-post-old": (c, g) => {
    const H = g.h * 0.95;
    c.b(0.12, H, 0.12, "#3A4A44", 0, H / 2, 0, "stone"); c.b(0.24, 0.2, 0.24, "#3A4A44", 0, 0.1, 0, "stone");
    c.b(0.5, 0.05, 0.05, "#3A4A44", 0.2, H - 0.05, 0, "stone");
    c.b(0.22, 0.06, 0.22, "#3A4A44", 0.4, H - 0.12, 0, "stone");
    c.glow(0.14, 0.16, 0.14, c.night ? "#FFE6A0" : "#F2EAD0", 0.4, H - 0.24, 0);
  },
  fence: (c, g) => { const W = g.w * 0.95; for (let i = 0; i < 7; i++) c.b(0.08, 0.9, 0.08, WOOD2, -W / 2 + i * W / 6, 0.45, 0, "wood"); for (const y of [0.3, 0.7]) c.b(W, 0.07, 0.05, WOOD, 0, y, 0.05, "wood"); },
  "bamboo-fence": (c, g) => {
    const W = g.w * 0.95;
    for (let i = 0; i < 16; i++) c.b(0.06, 1.0, 0.06, i % 2 ? "#B8A060" : "#C8B070", -W / 2 + i * W / 15, 0.5, 0, "wood");
    for (const y of [0.25, 0.75]) c.b(W, 0.05, 0.05, "#9A8048", 0, y, 0.05, "wood");
  },
  haystack: (c, g) => {
    const W = g.w * 0.85, H = g.h * 0.95, A = ["#D8A030", "#C48E24", "#E8B84A"];
    for (let i = 0; i < 6; i++) { const u = i / 6, w = W * (1 - u * u * 0.85); c.b(w, H / 6 + 0.03, w * 0.9, A[i % 3]!, 0, (i + 0.5) * H / 6, 0, "hair"); }
    c.b(0.06, H * 0.3, 0.06, BARK2, 0, H * 1.05, 0, "wood");
  },
  "chong-tre-family-meal": (c, g) => {
    const W = g.w * 0.9, D = 1.0, H = g.seat ?? 0.45;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) c.b(0.07, H, 0.07, "#B8A060", sx * (W / 2 - 0.06), H / 2, sz * (D / 2 - 0.06), "wood");
    for (let i = 0; i < 12; i++) c.b(0.075, 0.05, D, i % 2 ? "#C8B070" : "#B8A060", -W / 2 + (i + 0.5) * W / 12, H, 0, "wood");
    // the tray: rice bowls, a plate of greens, a bowl of fish sauce
    c.b(0.8, 0.04, 0.6, "#8C5A34", 0, H + 0.045, 0, "wood");
    for (const [x, z] of [[-0.25, -0.15], [0.25, -0.15], [-0.25, 0.15], [0.25, 0.15]] as const) { c.b(0.12, 0.07, 0.12, "#F2EEE6", x, H + 0.1, z, "stone"); c.b(0.1, 0.02, 0.1, "#FFFFFF", x, H + 0.14, z, "plain"); }
    c.b(0.22, 0.05, 0.22, "#F2EEE6", 0, H + 0.09, 0, "stone"); c.b(0.18, 0.04, 0.18, "#5E9A3E", 0, H + 0.12, 0, "leaf");
  },
  "honda-cub-tet-blossom": motorbike("peach"), "kumquat-tree-motorbike": motorbike("kumquat"),
  "marigold-pots-tet": (c, g) => {
    const W = g.w * 0.9;
    for (let i = 0; i < 3; i++) { const x = (i - 1) * W * 0.34; c.b(0.32, 0.3, 0.32, "#B8613A", x, 0.15, 0, "stone"); crown(c, x, 0.55, 0.26, 0.24, 0.22, "#4E8A3A", 12, { c: "#F2A22A", k: 0.9 }, i * 30); }
  },
  "chrysanthemum-pot-pair": (c, g) => {
    const W = g.w * 0.9;
    for (const s of [-1, 1]) { const x = s * W * 0.3; c.b(0.4, 0.4, 0.4, "#2E5E8A", x, 0.2, 0, "stone"); c.b(0.44, 0.05, 0.44, "#D8A73C", x, 0.4, 0, "stone"); crown(c, x, 0.85, 0.36, 0.38, 0.3, "#4E8A3A", 18, { c: "#F6CE3E", k: 0.95 }, s * 17 + 40); }
  },
};
export { pglow };
