/** Materials for set pieces: the same flat-ink house style as kit.tsx, plus the small things that make a drawing read as
 *  "made of something": a lit edge (light comes from the top left, like InkFilter's shade crescent), a shaded lower / right
 *  side, wood grain, stone blocks with uneven tones, rivets, glints and soft glows. Everything is deterministic (seeded),
 *  so a piece never boils from frame to frame. Colour helpers work on #rrggbb. */
import React from "react";
import { INK, METAL_D, rep, range, s } from "./kit";

const rgb = (hex: string) => { const n = parseInt(hex.slice(1, 7), 16); return [n >> 16, (n >> 8) & 255, n & 255] as const; };
const hx = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
/** a + (b − a)·k */
export const mix = (a: string, b: string, k: number) => { const A = rgb(a), B = rgb(b); return hx(A[0] + (B[0] - A[0]) * k, A[1] + (B[1] - A[1]) * k, A[2] + (B[2] - A[2]) * k); };
/** darker (towards a warm ink) / lighter (towards warm paper) */
export const dk = (c: string, k = 0.28) => mix(c, "#1A1210", k);
export const lt = (c: string, k = 0.3) => mix(c, "#FFF8EC", k);
/** 0..1, stable for (n, i) */
export const hash = (n: number, i = 0) => { const x = Math.sin(n * 127.1 + i * 311.7 + 0.5) * 43758.5453; return x - Math.floor(x); };
/** one of xs, chosen by the variation seed v (undefined → the first) */
export const pick = <T,>(v: number | undefined, xs: readonly T[], salt = 0): T => xs[v === undefined ? 0 : Math.floor(hash(v, 17 + salt) * xs.length) % xs.length]!;

/** a wavy grain line from (x0, y) to (x1, y) */
const wave = (x0: number, x1: number, y: number, amp: number, seed: number) => {
  const n = Math.max(2, Math.round((x1 - x0) / 90));
  let d = `M ${x0.toFixed(1)} ${y.toFixed(1)}`;
  for (let i = 1; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, mx = x - (x1 - x0) / n / 2; d += ` Q ${mx.toFixed(1)} ${(y + (hash(seed, i) - 0.5) * amp * 2).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)}`; }
  return d;
};

/** A board / block of material: fill, shaded bottom + right, lit top + left edge, optional grain, ink outline last.
 *  grain: "h" = along the width (planks, table tops), "v" = along the height (doors, posts), undefined = none. */
export const Box = (x: number, y: number, w: number, h: number, c: string, o: { rx?: number; grain?: "h" | "v"; sw?: number; seed?: number; flat?: boolean } = {}) => {
  const { rx = 0, grain, sw = 7, seed = Math.round(x * 3 + y * 7 + w), flat = false } = o;
  const m = Math.min(5, w / 6, h / 6), sh = dk(c, 0.2), hi = lt(c, 0.42);
  const lines = grain === "h" ? Math.max(0, Math.floor(h / 26)) : grain === "v" ? Math.max(0, Math.floor(w / 26)) : 0;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={rx} fill={c} />
      {!flat && h > 24 && <rect x={x + m} y={y + h * 0.8} width={w - 2 * m} height={h * 0.2 - m} rx={Math.min(rx, 6)} fill={sh} opacity={0.55} />}
      {!flat && w > 40 && <rect x={x + w * 0.9} y={y + m} width={w * 0.1 - m} height={h - 2 * m} rx={Math.min(rx, 6)} fill={sh} opacity={0.45} />}
      {rep(range(lines), (i) => grain === "h"
        ? <path d={wave(x + 14, x + w - 14, y + ((i + 0.5) * h) / lines + (hash(seed, i) - 0.5) * 6, 4, seed + i)} fill="none" stroke={dk(c, 0.42)} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={`${60 + hash(seed, i + 9) * 120} ${14 + hash(seed, i + 3) * 30}`} opacity={0.55} />
        : <path d={`M ${x + ((i + 0.5) * w) / lines} ${y + 14} q ${(hash(seed, i) - 0.5) * 10} ${(h - 28) / 2} 0 ${h - 28}`} fill="none" stroke={dk(c, 0.42)} strokeWidth={2.6} strokeLinecap="round" strokeDasharray={`${70 + hash(seed, i + 9) * 140} ${16 + hash(seed, i + 3) * 30}`} opacity={0.55} />)}
      {!flat && <path d={`M ${x + m + 4} ${y + h - Math.min(14, h * 0.3)} L ${x + m + 4} ${y + m + 4 + rx * 0.3} Q ${x + m + 4} ${y + m + 4} ${x + m + 4 + rx * 0.3} ${y + m + 4} L ${x + w - Math.min(16, w * 0.3)} ${y + m + 4}`} fill="none" stroke={hi} strokeWidth={Math.max(2.5, Math.min(6, Math.min(w, h) * 0.12))} strokeLinecap="round" opacity={0.85} />}
      <rect x={x} y={y} width={w} height={h} rx={rx} fill="none" {...s} strokeWidth={sw} />
    </g>
  );
};

/** a filled path with the same light treatment (lit stroke inside the top-left, shade band along the bottom) */
export const Shape = (d: string, c: string, o: { sw?: number; shade?: string; hi?: string } = {}) => (
  <g>
    <path d={d} fill={c} />
    {o.shade && <path d={o.shade} fill={dk(c, 0.22)} opacity={0.55} />}
    {o.hi && <path d={o.hi} fill="none" stroke={lt(c, 0.45)} strokeWidth={5} strokeLinecap="round" opacity={0.85} />}
    <path d={d} fill="none" {...s} strokeWidth={o.sw ?? 7} />
  </g>
);

/** a pole / leg / rail from (x0, y0) to (x1, y1): ink, colour, a lit stripe on the upper-left side, a shade stripe opposite */
export const Rod = (x0: number, y0: number, x1: number, y1: number, c: string, w = 16) => {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1;
  let nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  if (nx + ny > 0) { nx = -nx; ny = -ny; }
  const o = w * 0.24, d = (k: number) => `M ${x0 + nx * k} ${y0 + ny * k} L ${x1 + nx * k} ${y1 + ny * k}`;
  return (
    <g>
      <path d={d(0)} stroke={INK} strokeWidth={w + 14} strokeLinecap="round" />
      <path d={d(0)} stroke={c} strokeWidth={w} strokeLinecap="round" />
      {w >= 10 && <path d={d(-o)} stroke={dk(c, 0.25)} strokeWidth={w * 0.26} strokeLinecap="round" opacity={0.7} />}
      {w >= 10 && <path d={d(o)} stroke={lt(c, 0.42)} strokeWidth={w * 0.24} strokeLinecap="round" opacity={0.85} />}
    </g>
  );
};

/** a turned leg (table / chair): a rod with two beads */
export const Turned = (x: number, y0: number, y1: number, c: string, w = 18) => (
  <g>{Rod(x, y0, x, y1, c, w)}{rep([0.22, 0.62], (u) => <ellipse cx={x} cy={y0 + (y1 - y0) * u} rx={w * 0.95} ry={w * 0.55} fill={lt(c, 0.12)} {...s} strokeWidth={5} />)}</g>
);

/** stone / brick courses filling (x, y, w, h): each block its own tone, a lit top edge, mortar = ink lines */
export const Stones = (x: number, y: number, w: number, h: number, c: string, o: { row?: number; minW?: number; maxW?: number; seed?: number; rx?: number } = {}) => {
  const { row = 64, minW = 80, maxW = 150, seed = 3, rx = 8 } = o;
  const rows = Math.max(1, Math.round(h / row)), rh = h / rows;
  const out: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    let bx = x - (r % 2) * (minW / 2) - hash(seed, r) * 30, i = 0;
    while (bx < x + w) {
      const bw = minW + hash(seed, r * 31 + i) * (maxW - minW), x0 = Math.max(x, bx), x1 = Math.min(x + w, bx + bw);
      if (x1 - x0 > 16) {
        const k = hash(seed, r * 57 + i * 3), fill = k < 0.33 ? dk(c, 0.1) : k < 0.66 ? c : lt(c, 0.12);
        out.push(<g key={`${r}-${i}`}>
          <rect x={x0 + 3} y={y + r * rh + 3} width={x1 - x0 - 6} height={rh - 6} rx={rx} fill={fill} stroke={INK} strokeWidth={3.5} />
          <path d={`M ${x0 + 10} ${y + r * rh + 10} L ${x1 - 12} ${y + r * rh + 10}`} stroke={lt(fill, 0.4)} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        </g>);
      }
      bx += bw; i++;
    }
  }
  return <g>{out}</g>;
};

/** soft light around a flame / lamp (no gradient ids: three translucent discs) */
export const Glow = (cx: number, cy: number, r: number, c = "#FFC75A", k = 1) => (
  <g>{rep([[1, 0.08], [0.68, 0.12], [0.4, 0.18]] as const, ([u, a]) => <circle cx={cx} cy={cy} r={r * u} fill={c} opacity={a * k} />)}</g>
);
/** a white sparkle on glass / metal */
export const Glint = (x: number, y: number, k = 1) => (
  <g stroke="#FFFFFF" strokeWidth={6 * k} strokeLinecap="round" opacity={0.85}><path d={`M ${x} ${y} l ${26 * k} ${-26 * k}`} /><path d={`M ${x + 14 * k} ${y + 8 * k} l ${12 * k} ${-12 * k}`} /></g>
);
export const Rivet = (x: number, y: number, r = 7, c = METAL_D) => <g><circle cx={x} cy={y} r={r} fill={c} stroke={INK} strokeWidth={3} /><circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#FFFFFF" opacity={0.6} /></g>;
/** a grass tuft at the foot of a piece */
export const Tuft = (x: number, k = 1, c = "#5E8A44") => (
  <g>{rep([-1, 0, 1], (d) => <path d={`M ${x + d * 10 * k} 0 q ${d * 6 * k} ${-22 * k} ${d * 18 * k + 4 * k} ${-38 * k}`} fill="none" stroke={c} strokeWidth={7 * k} strokeLinecap="round" />)}</g>
);
/** a candle on a holder with a small flame (static flame shape; t flickers it) */
export const Candle = (x: number, y: number, t: number, h = 70, c = "#F4EBD6") => {
  const f = 1 + 0.1 * Math.sin(t * 11 + x) + 0.06 * Math.sin(t * 6.7 + y);
  return (
    <g>
      {Glow(x, y - h - 20, 70, "#FFD27A", 0.9)}
      <rect x={x - 11} y={y - h} width={22} height={h} rx={4} fill={c} {...s} strokeWidth={5} />
      <path d={`M ${x - 8} ${y - h + 4} q 6 14 0 26`} stroke="#FFFFFF" strokeWidth={4} fill="none" opacity={0.6} />
      <g transform={`translate(${x} ${y - h - 4}) scale(${0.32} ${0.32 * f})`}>
        <path d="M 0 -120 Q 60 -50 40 -6 Q 0 14 -40 -6 Q -60 -50 0 -120 Z" fill="#FF9A2B" {...s} />
        <path d="M 0 -76 Q 26 -36 16 -10 Q 0 -2 -16 -10 Q -26 -36 0 -76 Z" fill="#FFE05A" stroke="none" />
      </g>
      <ellipse cx={x} cy={y} rx={30} ry={9} fill="#B8963A" {...s} strokeWidth={4} />
    </g>
  );
};
/** dashed stitching along a path (quilts, sacks, leather) */
export const Stitch = (d: string, c = "#FFFFFF", w = 3) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray="10 9" strokeLinecap="round" opacity={0.7} />;
