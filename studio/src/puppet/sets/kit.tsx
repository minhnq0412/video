/** Drawing kit for set pieces (house style of puppet/Props.tsx: flat fills, thick ink outline). Units: 1 = 1 puppet unit
 *  (a standing classic puppet is ~740 tall, ~235 wide, waist 112 above the soles). (0,0) = middle of the base, −y = up.
 *
 *  A set piece is a PropDef: d = English description for the script side (vocab.json "props"), r = staging roles
 *  (space-separated, vocab.json "prop_roles", see props/index.ts ROLE_DOC), g = geometry (PROP_GEO), b = the part drawn
 *  behind the cast, f = the part drawn in front of it (a table top someone sits behind, the hull of a boat they sit in). */
import React from "react";

export const INK = "#141212";
export const s = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
export const thin = { stroke: INK, strokeWidth: 4, strokeLinejoin: "round" as const, strokeLinecap: "round" as const, fill: "none" };

export const WOOD = "#9A6A3C", WOOD_D = "#6E4524", WOOD_L = "#C08A55", METAL = "#B9C2CB", METAL_D = "#6A6F76", GOLD = "#D9A93B";
export const PAPER = "#F3E8CC", RED = "#C8352E", RED_D = "#8E1E1E", LEAF = "#5FA34A", LEAF_D = "#4F8F45", LEAF_L = "#8CC46A";
export const STONE = "#9AA0A6", STONE_L = "#C9C3B6", STONE_D = "#71767C", BAMBOO = "#C9B45A", BAMBOO_D = "#8E7E34", STRAW = "#E2B851";
export const WATER = "#7FC0E0", CLOTH = "#F4F1EA", BLUE = "#3D6B8F", NAVY = "#2C3E5A", TERRA = "#B5643C", CLAY = "#A8623A", DARK = "#2A2E35";
export const WHITE = "#FAF7F0", CREAM = "#EDE0C2", PINK = "#F07A8C", YELLOW = "#FFD43B", ORANGE = "#E8893A", GREEN = "#3E8A3C", PURPLE = "#7A4E8C";

export type PropGeo = {
  w: number; h: number;
  /** height of the surface you sit / lie on */
  seat?: number;
  /** where hands hang / climbing ends / standing-on surface when no seat */
  top?: number;
  front?: boolean; cover?: boolean;
  /** x (units) of the spot used on it (the top step of stairs, the seat of a swing…), from the middle */
  spot?: number;
};
export const NightCtx = React.createContext(false);
export const useNight = () => React.useContext(NightCtx);

export type PropDef = { d: string; r?: string; g: PropGeo; b: (t: number, v?: number, night?: boolean) => React.ReactNode; f?: (t: number, v?: number, night?: boolean) => React.ReactNode };

/** keyed list from a map (so arrays inside JSX need no manual keys) */
export const rep = <T,>(xs: readonly T[], fn: (x: T, i: number) => React.ReactNode) => xs.map((x, i) => {
  const el = fn(x, i);
  return React.isValidElement(el) ? React.cloneElement(el, { key: i }) : <g key={i}>{el}</g>;
});
export const range = (n: number) => Array.from({ length: n }, (_, i) => i);

export const R = (x: number, y: number, w: number, h: number, fill: string, rx = 0, sw = 7) =>
  <rect x={x} y={y} width={w} height={h} rx={rx} fill={fill} {...s} strokeWidth={sw} />;
export const P = (d: string, fill: string, sw = 7) => <path d={d} fill={fill} {...s} strokeWidth={sw} />;
export const L = (d: string, sw = 4, color = INK) => <path d={d} {...thin} strokeWidth={sw} stroke={color} />;
export const C = (cx: number, cy: number, r: number, fill: string, sw = 7) => <circle cx={cx} cy={cy} r={r} fill={fill} {...s} strokeWidth={sw} />;
export const E = (cx: number, cy: number, rx: number, ry: number, fill: string, sw = 7) => <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={fill} {...s} strokeWidth={sw} />;
/** a stick / pole / leg: ink outline then colour */
export const Bar = (d: string, color: string, w = 16) => (
  <g><path d={d} stroke={INK} strokeWidth={w + 14} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} stroke={color} strokeWidth={w} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** foliage / cloud of blobs [x, y, r] */
/** a leafy crown blob: a circle whose edge is a ring of small bulges (hand-drawn foliage), not a perfect circle */
export const Scallop = (cx: number, cy: number, r: number, fill: string, sw = 7) => {
  if (r < 40) return C(cx, cy, r, fill, sw);
  const n = Math.max(8, Math.min(16, Math.round(r / 22)));
  const pts = Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (cx % 7) * 0.1, rr = r * (0.9 + 0.07 * Math.sin(i * 2.3 + cy)); return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)] as const; });
  const bump = (Math.PI * r) / n * 0.62;
  const d = pts.map(([x, y], i) => (i ? `A ${bump} ${bump} 0 0 1 ${x} ${y}` : `M ${x} ${y}`)).join(" ") + ` A ${bump} ${bump} 0 0 1 ${pts[0]![0]} ${pts[0]![1]} Z`;
  return <path d={d} fill={fill} {...s} strokeWidth={sw} />;
};
export const Blobs = (bs: readonly (readonly [number, number, number])[], c1 = LEAF, c2 = LEAF_D, sw = 7) =>
  isGreen(c1) && bs.length > 0 && Math.max(...bs.map((b) => b[2])) >= 45 ? <Foliage bs={bs} color={c1} sw={sw} /> :
  <g>{rep(bs, ([x, y, r], i) => Scallop(x, y, r, i % 2 ? c2 : c1, sw))}
    {/* hand-drawn leaf ticks inside the crown (the reference frame's foliage), only on blobs big enough to carry them */}
    {rep(bs.filter(([, , r]) => r >= 60), ([x, y, r], i) => <g opacity={0.55}>{rep([[-0.35, -0.2], [0.25, 0.15], [-0.05, 0.4]] as const, ([u, v], k) =>
      <path d={`M ${x + u * r - r * 0.12} ${y + v * r} q ${r * 0.12} ${-r * 0.1} ${r * 0.24} 0`} fill="none" stroke={INK} strokeWidth={Math.max(3, sw * 0.5)} strokeLinecap="round" opacity={(i + k) % 3 === 2 ? 0 : 1} />)}</g>)}</g>;
/** four-legged table / bench legs from y0 (top) down to the floor at xs */
export const Legs = (xs: readonly number[], y0: number, color = WOOD_D, w = 16) => <g>{rep(xs, (x) => Bar(`M ${x} ${y0} L ${x} 0`, color, w))}</g>;
/** flickering flame */
export const Flame: React.FC<{ t: number; x?: number; y?: number; k?: number }> = ({ t, x = 0, y = 0, k = 1 }) => {
  const f = 1 + 0.08 * Math.sin(t * 13) + 0.05 * Math.sin(t * 7.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${k} ${k * f})`}>
      <path d="M 0 -120 Q 60 -50 40 -6 Q 0 14 -40 -6 Q -60 -50 0 -120 Z" fill="#FF8A2B" {...s} />
      <path d="M 0 -76 Q 26 -36 16 -10 Q 0 -2 -16 -10 Q -26 -36 0 -76 Z" fill="#FFE05A" stroke="none" />
    </g>
  );
};
/** rising steam / smoke wisps */
export const Steam = (t: number, x: number, y: number, k = 1) => (
  <g opacity={0.7}>{rep([-1, 1], (d) => <path d={`M ${x + d * 18 * k} ${y} q ${10 * k * Math.sin(t * 2 + d)} ${-30 * k} 0 ${-60 * k} q ${-10 * k} ${-30 * k} 0 ${-60 * k}`} fill="none" stroke="#E4E4E4" strokeWidth={6} strokeLinecap="round" />)}</g>
);
/** a palm-like frond fan of n leaves from (x, y) */
export const Fronds = (x: number, y: number, len: number, angles: readonly number[], color = LEAF, w = 46) => (
  <g>{rep(angles, (a) => {
    const r = (a * Math.PI) / 180, ex = x + len * Math.cos(r), ey = y - len * Math.sin(r), mx = x + 0.55 * len * Math.cos(r), my = y - 0.55 * len * Math.sin(r) - 0.18 * len;
    const nx = -Math.sin(r) * w / 2, ny = -Math.cos(r) * w / 2;
    return <path d={`M ${x} ${y} Q ${mx + nx} ${my + ny} ${ex} ${ey} Q ${mx - nx} ${my - ny} ${x} ${y} Z`} fill={color} {...s} strokeWidth={5} />;
  })}</g>
);
/** a wheel with spokes */
export const Wheel = (x: number, y: number, r: number, rim = WOOD_L, hub = WOOD_D, spokes = 4) => (
  <g>{C(x, y, r, rim)}{C(x, y, r * 0.72, "none", 5)}{rep(range(spokes), (i) => { const a = (i * Math.PI) / spokes;
    return L(`M ${x + r * 0.72 * Math.cos(a)} ${y + r * 0.72 * Math.sin(a)} L ${x - r * 0.72 * Math.cos(a)} ${y - r * 0.72 * Math.sin(a)}`, 4); })}{C(x, y, r * 0.2, hub, 5)}</g>
);
/** a car tyre */
export const Tyre = (x: number, y: number, r: number) => <g>{C(x, y, r, DARK)}{C(x, y, r * 0.42, METAL, 5)}</g>;
/** brick courses inside a rect (x, y, w, h) */
export const Bricks = (x: number, y: number, w: number, h: number, row = 60, col = 110) => (
  <g>{rep(range(Math.floor(h / row)), (r) => <g>{L(`M ${x} ${y + (r + 1) * row} L ${x + w} ${y + (r + 1) * row}`, 3)}
    {rep(range(Math.ceil(w / col) + 1).map((i) => x + i * col + (r % 2) * col / 2).filter((bx) => bx > x + 8 && bx < x + w - 8), (bx) => L(`M ${bx} ${y + r * row} L ${bx} ${y + (r + 1) * row}`, 3))}</g>)}</g>
);
/** horizontal planks lines inside a rect */
export const Planks = (x: number, y: number, w: number, h: number, n: number, vertical = false) => (
  <g>{rep(range(n - 1), (i) => vertical ? L(`M ${x + ((i + 1) * w) / n} ${y} L ${x + ((i + 1) * w) / n} ${y + h}`, 3) : L(`M ${x} ${y + ((i + 1) * h) / n} L ${x + w} ${y + ((i + 1) * h) / n}`, 3))}</g>
);
/** woven texture (bamboo mats, baskets): crossing short strokes */
export const Weave = (x: number, y: number, w: number, h: number, step = 40) => (
  <g opacity={0.55}>{rep(range(Math.floor(w / step)), (i) => L(`M ${x + i * step + step / 2} ${y + 6} L ${x + i * step + step / 2} ${y + h - 6}`, 3))}
    {rep(range(Math.floor(h / step)), (i) => L(`M ${x + 6} ${y + i * step + step / 2} L ${x + w - 6} ${y + i * step + step / 2}`, 3))}</g>
);
/** tiled roof (curved Asian eaves) from x0..x1 at height y (bottom edge), rising by hgt */
export const Roof = (x0: number, x1: number, y: number, hgt: number, fill = TERRA, curl = 40) => (
  <g>{P(`M ${x0 - curl} ${y - curl * 0.6} Q ${x0} ${y} ${x0 + 40} ${y} L ${x1 - 40} ${y} Q ${x1} ${y} ${x1 + curl} ${y - curl * 0.6} L ${(x0 + x1) / 2 + (x1 - x0) * 0.32} ${y - hgt} L ${(x0 + x1) / 2 - (x1 - x0) * 0.32} ${y - hgt} Z`, fill)}
    {rep(range(5), (i) => L(`M ${x0 + ((i + 1) * (x1 - x0)) / 6} ${y} L ${(x0 + x1) / 2 + ((i + 1) / 6 - 0.5) * (x1 - x0) * 0.64} ${y - hgt}`, 3))}</g>
);

/** The finish every set piece gets (props over the cast and pieces in vector backdrops alike):
 *  - wobble: a fixed per-piece displacement so the ink line looks hand-drawn, never boils frame to frame;
 *  - cel shade: a soft dark crescent inside the silhouette on the side away from the light (top-left), like the reference
 *    frame's painted shading — computed from the silhouette, so it works for every piece without redrawing it.
 *  Units = the user space of the element using it (prop units inside SceneProp). */
export const InkFilter: React.FC<{ id: string; seed: number; wobble?: number; shade?: number }> = ({ id, seed, wobble = 7, shade = 0.2 }) => (
  <filter id={id} x="-6%" y="-6%" width="112%" height="112%">
    <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={seed} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={wobble} xChannelSelector="R" yChannelSelector="G" result="w" />
    <feOffset in="SourceAlpha" dx={-22} dy={-16} result="o" />
    <feComposite in="SourceAlpha" in2="o" operator="out" result="edge" />
    <feGaussianBlur in="edge" stdDeviation={5} result="soft" />
    <feComposite in="soft" in2="SourceAlpha" operator="in" result="crescent" />
    <feFlood floodColor="#2A1A10" floodOpacity={shade} result="c" />
    <feComposite in="c" in2="crescent" operator="in" result="sh" />
    <feDisplacementMap in="sh" in2="n" scale={wobble} xChannelSelector="R" yChannelSelector="G" result="shw" />
    <feMerge><feMergeNode in="w" /><feMergeNode in="shw" /></feMerge>
  </filter>
);
export const seedOf = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);

/** greenish colour (foliage) */
function isGreen(hex: string): boolean {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) return false;
  const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  return g > r && g > b;
}
// ── organic foliage ──────────────────────────────────────────────────────────
const hexMix = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16), c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};
/** Outline of the union of circles, seen from their centroid (good for crowns, bushes), as points every `step` units. */
export function unionOutline(bs: readonly (readonly [number, number, number])[], step = 34): [number, number][] {
  const cx = bs.reduce((s, b) => s + b[0], 0) / bs.length, cy = bs.reduce((s, b) => s + b[1], 0) / bs.length;
  const reach = (a: number) => {
    const ux = Math.cos(a), uy = Math.sin(a);
    let best = 0;
    for (const [x, y, r] of bs) {
      const px = x - cx, py = y - cy, d = px * ux + py * uy, q = r * r - (px * px + py * py) + d * d;
      if (q >= 0) best = Math.max(best, d + Math.sqrt(q));
    }
    return best;
  };
  const R = Math.max(...bs.map(([x, y, r]) => Math.hypot(x - cx, y - cy) + r));
  const n = Math.max(14, Math.min(64, Math.round((2 * Math.PI * R) / step)));
  return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2, d = reach(a) || R * 0.3; return [cx + d * Math.cos(a), cy + d * Math.sin(a)]; });
}
/** leafy edge: each segment bulges outward a little (a ring of small leaf clusters) */
export function leafyPath(pts: [number, number][], bulge = 0.42): string {
  const n = pts.length;
  const cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n;
  let d = `M ${pts[0]![0].toFixed(1)} ${pts[0]![1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const [x0, y0] = pts[i]!, [x1, y1] = pts[(i + 1) % n]!;
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, len = Math.hypot(x1 - x0, y1 - y0), ox = mx - cx, oy = my - cy, ol = Math.hypot(ox, oy) || 1;
    const k = bulge * len * (0.8 + 0.45 * Math.abs(Math.sin(i * 2.7)));
    d += ` Q ${(mx + (ox / ol) * k).toFixed(1)} ${(my + (oy / ol) * k).toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d + " Z";
}
let FOLIAGE_N = 0;
/** A crown / bush drawn like the painted reference: one leafy silhouette (not overlapping circles), a darker shade on the
 *  lower right, a lighter sunlit side on the upper left, small leaf-cluster marks inside. */
export const Foliage: React.FC<{ bs: readonly (readonly [number, number, number])[]; color?: string; sw?: number }> = ({ bs, color = LEAF, sw = 7 }) => {
  const id = React.useMemo(() => `fol${++FOLIAGE_N}`, []);
  if (!bs.length) return null;
  const pts = unionOutline(bs);
  const d = leafyPath(pts);
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
  const lit = unionOutline(bs.map(([x, y, r]) => [x - 0.1 * w, y - 0.14 * h, r * 0.86] as const));
  type Mark = { x: number; y: number; r: number; k: number };
  const marks: Mark[] = bs.flatMap(([x, y, r], i) => [{ x: x - 0.3 * r, y: y + 0.1 * r, r, k: i * 3 }, { x: x + 0.25 * r, y: y - 0.3 * r, r, k: i * 3 + 1 }, { x: x + 0.1 * r, y: y + 0.45 * r, r, k: i * 3 + 2 }])
    .filter((m) => Math.abs(m.x - cx) < w * 0.42 && Math.abs(m.y - cy) < h * 0.42);
  return (
    <g>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={hexMix(color, 0.78)} />
      <g clipPath={`url(#${id})`}>
        <path d={leafyPath(lit, 0.5)} fill={color} />
        {bs.slice(0, 4).map(([x, y, r], i) => <path key={i} d={leafyPath(unionOutline([[x - 0.25 * r, y - 0.3 * r, r * 0.42]], 26), 0.5)} fill={hexMix(color, 1.12)} />)}
        {marks.map(({ x, y, r, k }) => (
          <path key={k} d={`M ${x - 0.16 * r} ${y} q ${0.08 * r} ${-0.1 * r} ${0.16 * r} 0 q ${0.08 * r} ${-0.1 * r} ${0.16 * r} 0`} fill="none" stroke={INK} strokeWidth={Math.max(3, sw * 0.5)} strokeLinecap="round" opacity={0.55} />
        ))}
      </g>
      <path d={d} fill="none" {...s} strokeWidth={sw} />
    </g>
  );
};
