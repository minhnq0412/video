/** Shared tools for the generated set pieces (trees, houses, flowers, rocks, fences): a seeded random source, the muted
 *  palette of the reference frames, colour mixing and the hand-drawn line. Every piece is drawn from a seed `v`, so the
 *  same kind never comes out twice the same; the same (kind, v) always gives the same picture (stable across frames). */
import React from "react";

export const INK = "#1A1614";
export type Rnd = {
  (): number;
  range: (a: number, b: number) => number;
  int: (a: number, b: number) => number;
  pick: <T>(xs: readonly T[]) => T;
  chance: (p: number) => boolean;
  /** weighted pick: [[value, weight], …] */
  weighted: <T>(xs: readonly (readonly [T, number])[]) => T;
};
export function rng(seed: number): Rnd {
  let a = (Math.floor(seed) ^ 0x9e3779b9) >>> 0;
  const f = (() => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }) as Rnd;
  f.range = (lo, hi) => lo + (hi - lo) * f();
  f.int = (lo, hi) => Math.floor(lo + (hi - lo + 1) * f());
  f.pick = (xs) => xs[Math.floor(f() * xs.length)]!;
  f.chance = (p) => f() < p;
  f.weighted = (xs) => {
    const tot = xs.reduce((s, x) => s + x[1], 0);
    let u = f() * tot;
    for (const [v, w] of xs) if ((u -= w) <= 0) return v;
    return xs[xs.length - 1]![0];
  };
  for (let i = 0; i < 3; i++) f();
  return f;
}
export const hashStr = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261);

// ── colour ───────────────────────────────────────────────────────────────
const parse = (hex: string): [number, number, number] => {
  const n = parseInt(hex.replace("#", ""), 16);
  return [n >> 16, (n >> 8) & 255, n & 255];
};
const hex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
/** multiply brightness */
export const shade = (c: string, f: number) => { const [r, g, b] = parse(c); return hex(r * f, g * f, b * f); };
/** a → b by t */
export const mix = (a: string, b: string, t: number) => { const A = parse(a), B = parse(b); return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
/** shadow tone: darker and pulled toward a cool brown-violet (painted shadow, not black) */
export const dark = (c: string, k = 0.25) => mix(shade(c, 1 - k), "#3A2C3A", k * 0.45);
/** light tone: lighter and pulled toward warm cream */
export const light = (c: string, k = 0.15) => mix(c, "#FFF4DC", k);
/** a nearby colour (same family): every instance of a palette entry differs a little */
export const jitter = (c: string, r: Rnd, amt = 0.07) => {
  const [R, G, B] = parse(c);
  const f = 1 + r.range(-amt, amt), w = r.range(-amt, amt) * 30;
  return hex(R * f + w, G * f, B * f - w);
};
/** take the shout out of a colour: toward a warm grey of the same lightness */
export const mute = (c: string, k = 0.25) => {
  const [r, g, b] = parse(c);
  const l = 0.3 * r + 0.59 * g + 0.11 * b;
  return hex(r + (l * 1.02 - r) * k, g + (l * 0.99 - g) * k, b + (l * 0.93 - b) * k);
};

/** muted palette of the reference frames (no pure / candy colours) */
export const PAL = {
  leaf: ["#7E9A5C", "#6F8E52", "#8AA368", "#5F7F4C", "#94A870", "#6A8A5E", "#7A9450", "#88A05A", "#5E7E58"],
  leafWarm: ["#9AA45A", "#A8A456", "#8E9A4E"],
  autumn: ["#C49A4A", "#B9783E", "#A8683A", "#C8A45A", "#B5874A"],
  bark: ["#7A5A44", "#6B4E3C", "#86664C", "#5E4A3E", "#73604E", "#8A6E54"],
  blossomPink: ["#E8A6B0", "#E59AA8", "#EDB8C0", "#DC8E9E"],
  blossomYellow: ["#E8C460", "#E2B850", "#EBCB6A"],
  flame: ["#D0603E", "#C8553A", "#D86E44"],
  lilac: ["#A58CC4", "#9A84BC", "#B09ACC"],
  wallVN: ["#E4CF96", "#E8D6A8", "#DCC48C", "#E6D2B0", "#D8C0A0", "#C9B48E"],
  wallTown: ["#E7CF8E", "#D9E0C8", "#E9C7BC", "#DDE3E2", "#E5DCC6", "#C9D7CC", "#EAD9B0", "#D8C4D4", "#BFD0D6", "#E3C79E"],
  wallEuro: ["#D9CDB8", "#CFC3AE", "#E2D8C4", "#C6BBA8"],
  stone: ["#A8A196", "#9E978C", "#B3AC9F", "#958E84", "#ABA294"],
  roofTile: ["#B8654A", "#A85C44", "#C27458", "#9E5240", "#B06A50"],
  roofDark: ["#5E6470", "#4E5460", "#6A6E78", "#585048"],
  roofGreen: ["#6E8A6E", "#5E7A62"],
  thatch: ["#C9A866", "#BFA060", "#D2B272", "#B8995A"],
  wood: ["#8E6A4A", "#7E5C40", "#9A7452", "#6E5038", "#A07A56"],
  door: ["#6E4A30", "#7E5A3A", "#5E7A7A", "#4E6A78", "#7A4038", "#5A6E50", "#8A6A48"],
  shutter: ["#5E8A72", "#4E7A6A", "#6A8EA0", "#7A9A6A", "#8A6A4A", "#A0745A"],
  flowers: ["#D8606A", "#E8C25A", "#E6E0D0", "#C86A9A", "#E08A4A", "#9A7AC0", "#D84E48", "#F0A8B4", "#6A88C0"],
};

// ── hand-drawn shapes ─────────────────────────────────────────────────────
type Pt = readonly [number, number];
/** smooth closed path through points (Catmull-Rom) */
export function smooth(pts: readonly Pt[], closed = true, tension = 0.5): string {
  const n = pts.length;
  if (n < 3) return "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + (closed ? " Z" : "");
  const g = (i: number) => (closed ? pts[(i + n) % n]! : pts[Math.max(0, Math.min(n - 1, i))]!);
  let d = `M ${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2), k = tension / 3;
    const c1x = p1[0] + (p2[0] - p0[0]) * k, c1y = p1[1] + (p2[1] - p0[1]) * k;
    const c2x = p2[0] - (p3[0] - p1[0]) * k, c2y = p2[1] - (p3[1] - p1[1]) * k;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d + (closed ? " Z" : "");
}
/** points along a polygon, every `step` units, each nudged by up to `amt`: a ruled shape becomes a drawn one */
export function wobblePts(pts: readonly Pt[], r: Rnd, amt = 4, step = 60, closed = true): Pt[] {
  const out: Pt[] = [];
  const n = pts.length, last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const a = pts[i]!, b = pts[(i + 1) % n]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(len / step));
    for (let j = 0; j < k; j++) {
      const u = j / k;
      out.push([a[0] + (b[0] - a[0]) * u + r.range(-amt, amt), a[1] + (b[1] - a[1]) * u + r.range(-amt, amt)]);
    }
  }
  if (!closed) out.push(pts[n - 1]!);
  return out;
}
/** a polygon with a drawn (slightly wavy) edge but sharp corners kept: straight runs bow a little */
export function drawn(pts: readonly Pt[], r: Rnd, amt = 3): string {
  const n = pts.length;
  let d = `M ${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const a = pts[i]!, b = pts[(i + 1) % n]!;
    const mx = (a[0] + b[0]) / 2 + r.range(-amt, amt), my = (a[1] + b[1]) / 2 + r.range(-amt, amt);
    d += ` Q ${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
  }
  return d + " Z";
}
export const rectPts = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

export type Ink = { sw: number };
/** filled shape with the ink outline */
export const Fill: React.FC<{ d: string; fill: string; sw?: number; op?: number }> = ({ d, fill, sw = 7, op }) =>
  <path d={d} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={op} />;
/** a line in ink (or a colour) */
export const Line: React.FC<{ d: string; sw?: number; c?: string; op?: number }> = ({ d, sw = 4, c = INK, op }) =>
  <path d={d} fill="none" stroke={c} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" opacity={op} />;

/** unique-per-content clip ids: the same (kind, v) always gives the same id and the same content */
export const clipId = (...parts: (string | number)[]) => "g" + hashStr(parts.join("|")).toString(36);

/** paint a shape with an inner shadow on the lower-right: the shape, then the shape minus itself shifted up-left
 *  (computed by an even-odd clip), then the ink line. Cheap and works for any outline. */
export const Shaded: React.FC<{ d: string; fill: string; id: string; sw?: number; off?: number; k?: number; lit?: boolean; children?: React.ReactNode }> =
  ({ d, fill, id, sw = 7, off = 34, k = 0.2, lit = true, children }) => (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={fill} />
      <g clipPath={`url(#${id})`}>
        {/* shadow: everything not covered by the shape moved up-left = a crescent on the lower right */}
        <path d={`M -99999 -99999 H 99999 V 99999 H -99999 Z ${d}`} fill={dark(fill, k)} fillRule="evenodd" transform={`translate(${off} ${off * 0.8})`} />
        {lit && <path d={`M -99999 -99999 H 99999 V 99999 H -99999 Z ${d}`} fill={light(fill, 0.22)} fillRule="evenodd" transform={`translate(${-off * 0.55} ${-off * 0.45})`} opacity={0.55} />}
        {children}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />
    </g>
  );

/** a cache for generated pieces: drawing a 200-path tree on every frame is wasted work */
const CACHE = new Map<string, React.ReactNode>();
export function cached(key: string, make: () => React.ReactNode): React.ReactNode {
  let n = CACHE.get(key);
  if (n === undefined) {
    n = make();
    if (CACHE.size > 4000) CACHE.clear();
    CACHE.set(key, n);
  }
  return n;
}

/** short ink ticks (bark, plaster cracks, grass marks): n strokes of length len scattered in a box */
export function ticks(r: Rnd, n: number, x0: number, y0: number, w: number, h: number, len: number, ang = 0, curve = 0.3): string {
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + r() * w, y = y0 + r() * h, a = ang + r.range(-0.35, 0.35), l = len * r.range(0.6, 1.3);
    const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l, c = l * curve * r.range(-1, 1);
    d += `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${((x + ex) / 2 - Math.sin(a) * c).toFixed(1)} ${((y + ey) / 2 + Math.cos(a) * c).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} `;
  }
  return d;
}
/** soft irregular stain blob (weathering, damp patches, moss) */
export function blobPath(r: Rnd, cx: number, cy: number, rx: number, ry: number, n = 9): string {
  const pts: Pt[] = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2, f = r.range(0.7, 1.15); return [cx + Math.cos(a) * rx * f, cy + Math.sin(a) * ry * f]; });
  return smooth(pts);
}
