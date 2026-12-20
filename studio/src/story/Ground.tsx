/** Ground dressing for vector backdrops (VectorBg.tsx): paths and roads drawn in perspective (dirt track, cobbles,
 *  bricks, asphalt, stepping stones, boardwalk, village lane), varied grass (blades, wisps, clover, wild flowers, pebbles,
 *  fallen leaves), and far bands built from generated trees and houses. Everything is seeded by the backdrop. */
import React from "react";
import { genDraw } from "../puppet/gen";
import { PROP_GEO } from "../puppet/Props";
import { INK, Rnd, clipId, dark, light, mix, rng, shade, smooth } from "../puppet/gen/core";
import { leafyPath, unionOutline } from "../puppet/sets/kit";

export type PathKind = "dirt" | "cobble" | "brick" | "asphalt" | "stepping" | "boardwalk" | "lane" | "sand";
export type PathShape = "wind" | "band" | "fork";

const PATH_COL: Record<PathKind, string> = {
  dirt: "#B8986A", cobble: "#A8A094", brick: "#B07A5E", asphalt: "#6E6E72", stepping: "#A8A296", boardwalk: "#9A7452", lane: "#B8B2A4", sand: "#D8C08E",
};

/** a winding path from the bottom of the frame to the horizon, or a road band across the frame */
export const GroundPath: React.FC<{ kind: PathKind; shape: PathShape; W: number; H: number; hz: number; seed: number; sw: number; wet?: boolean; ground: string;
  /** the door the path leads to (doors.ts), else it runs to the horizon */ to?: { x: number; y: number; h: number } | null }> =
  ({ kind, shape, W, H, hz, seed, sw, wet, ground, to }) => {
    const r = rng(seed * 131 + 7);
    const col = mix(PATH_COL[kind], ground, 0.12);
    const id = `gp${seed}`;
    if (shape === "band") {
      // a paved street: the whole ground laid in courses that widen toward the viewer, joints converging on a vanishing point;
      // modern streets get a kerb and a strip of asphalt road at the very front
      const vx = W * r.range(0.35, 0.65), vy = hz - 0.45 * H, road = kind === "asphalt";
      const tile = road ? "lane" : kind, tc = road ? mix("#C2BAAA", ground, 0.15) : col;
      const N = 13, ys = Array.from({ length: N + 1 }, (_, i) => hz + (H - hz) * (i / N) ** 1.55);
      const cols = tile === "lane" ? 9 : tile === "brick" ? 22 : 28;
      const xAt = (k: number, y: number) => vx + ((k / cols) * 3.4 * W - 1.2 * W - vx) * ((y - vy) / (H - vy));
      const cells: React.ReactNode[] = [];
      for (let i = 0; i < N; i++) {
        const y0 = ys[i]!, y1 = ys[i + 1]!, off = i % 2 ? 0.5 : 0;
        for (let k = -1; k < cols + 1; k++) {
          const a0 = xAt(k + off, y0), a1 = xAt(k + 1 + off, y0), b0 = xAt(k + off, y1), b1 = xAt(k + 1 + off, y1);
          if (Math.max(a1, b1) < -20 || Math.min(a0, b0) > W + 20) continue;
          const f = shade(tc, r.range(0.9, 1.07));
          cells.push(tile === "cobble"
            ? <ellipse key={`${i}.${k}`} cx={(a0 + a1 + b0 + b1) / 4} cy={(y0 + y1) / 2} rx={Math.abs(b1 - b0) * 0.46} ry={(y1 - y0) * 0.44} fill={f} stroke={dark(tc, 0.4)} strokeWidth={sw * 0.35} />
            : <path key={`${i}.${k}`} d={`M ${a0} ${y0} L ${a1} ${y0} L ${b1} ${y1} L ${b0} ${y1} Z`} fill={f} stroke={dark(tc, 0.3)} strokeWidth={sw * 0.35} />);
        }
      }
      const ry = H - r.range(0.06, 0.09) * H;
      return <g>
        <rect x={-20} y={hz} width={W + 40} height={H - hz} fill={dark(tc, 0.2)} />
        {cells}
        {/* the house line throws a soft shadow on the pavement */}
        <rect x={-20} y={hz} width={W + 40} height={0.04 * H} fill="#2A1E2A" opacity={0.16} />
        {road && <g><rect x={-20} y={ry} width={W + 40} height={H - ry + 10} fill="#6E6E72" />
          <rect x={-20} y={ry - 0.014 * H} width={W + 40} height={0.016 * H} fill="#D8D2C4" stroke={INK} strokeWidth={sw * 0.7} />
          <path d={`M -20 ${(ry + H) / 2 + 0.01 * H} L ${W + 20} ${(ry + H) / 2 + 0.01 * H}`} stroke="#E8E0C8" strokeWidth={sw * 1.5} strokeDasharray={`${sw * 16} ${sw * 12}`} /></g>}
        {wet && Array.from({ length: 4 }, (_, i) => <ellipse key={`w${i}`} cx={r.range(0.05, 0.95) * W} cy={hz + r.range(0.2, 0.85) * (H - hz)} rx={r.range(0.04, 0.08) * W} ry={0.01 * H} fill="#B4C2CC" opacity={0.55} stroke={INK} strokeWidth={sw * 0.4} />)}
      </g>;
    }
    // winding: centre line from the bottom to a vanishing point near the horizon
    const N = 14, { L, R, C } = windLine(r, W, H, hz, to);
    const d = smooth([...L, ...[...R].reverse()], true, 0.4);
    const fork = shape === "fork" ? (() => {
      const k = Math.round(N * 0.45), [fx, fy, fw] = C[k]!, side = r.pick([-1, 1]), ex = side > 0 ? W + 40 : -40, ey = hz + 0.08 * H;
      return `M ${fx - fw * 0.3} ${fy} Q ${(fx + ex) / 2} ${fy - 0.02 * H} ${ex} ${ey - 0.03 * H} L ${ex} ${ey + 0.02 * H} Q ${(fx + ex) / 2} ${fy + 0.03 * H} ${fx + fw * 0.3} ${fy + 0.02 * H} Z`;
    })() : "";
    return <g>
      <defs><clipPath id={id}><path d={d} />{fork && <path d={fork} />}</clipPath></defs>
      {fork && <path d={fork} fill={col} stroke={INK} strokeWidth={sw * 0.8} />}
      <path d={d} fill={col} />
      <g clipPath={`url(#${id})`}>
        {texturePersp(kind, r, C, sw, col, hz, H)}
        <path d={`M 0 ${hz} L ${W} ${hz} L ${W} ${H} L 0 ${H} Z`} fill="url(#vbg-gd)" />
        {wet && Array.from({ length: 4 }, (_, i) => { const c = C[r.int(1, N - 3)]!; return <ellipse key={i} cx={c[0] + r.range(-0.3, 0.3) * c[2]} cy={c[1]} rx={c[2] * r.range(0.12, 0.25)} ry={c[2] * 0.03 + 2} fill="#B4C2CC" opacity={0.65} stroke={INK} strokeWidth={sw * 0.35} />; })}
      </g>
      {/* soft verge: the grass edge overlaps the path a little */}
      <path d={smooth(L, false, 0.4)} fill="none" stroke={dark(ground, 0.18)} strokeWidth={sw * 2.2} opacity={0.55} />
      <path d={smooth(R, false, 0.4)} fill="none" stroke={dark(ground, 0.18)} strokeWidth={sw * 2.2} opacity={0.55} />
      <path d={smooth(L, false, 0.4)} fill="none" stroke={INK} strokeWidth={sw * 0.8} />
      <path d={smooth(R, false, 0.4)} fill="none" stroke={INK} strokeWidth={sw * 0.8} />
      {/* grass blades along the verges */}
      <path d={[...L, ...R].filter((_, i) => i % 1 === 0).flatMap(([x, y], i) => { const s = (0.4 + (y - hz) / (H - hz)) * 0.018 * H; return [`M ${x} ${y} l ${(i % 2 ? 1 : -1) * s * 0.3} ${-s}`, `M ${x + s * 0.4} ${y} l ${s * 0.25} ${-s * 0.8}`]; }).join(" ")} stroke={dark(ground, 0.3)} strokeWidth={sw * 0.6} strokeLinecap="round" />
    </g>;
  };

/** The winding path's edges and centre line (x, y, width) from the bottom of the frame up to the horizon. */
function windLine(r: Rnd, W: number, H: number, hz: number, to?: { x: number; y: number; h: number } | null) {
  const xb = r.range(0.25, 0.75) * W, xh0 = r.range(0.2, 0.8) * W, wig0 = r.range(-0.12, 0.12) * W, wb = r.range(0.3, 0.45) * W, wh0 = r.range(0.02, 0.04) * W;
  // leading to a house: it ends at the door, as wide as the door, and winds less (it has somewhere to go)
  const xh = to ? to.x : xh0, wig = to ? wig0 * 0.5 : wig0, wh = to ? Math.max(wh0, 0.55 * to.h) : wh0, end = to ? to.y - 2 : hz + 4;
  const N = 14, L: [number, number][] = [], R: [number, number][] = [], C: [number, number, number][] = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, ease = t ** 0.65, y = H + 10 - (H + 10 - end) * ease;
    const x = xb + (xh - xb) * ease + wig * Math.sin(Math.PI * ease * r.range(0.9, 1.1)), w = wb + (wh - wb) * ease ** 0.9;
    L.push([x - w / 2, y]); R.push([x + w / 2, y]); C.push([x, y, w]);
  }
  return { L, R, C };
}
/** Centre line of the winding path GroundPath draws for this seed (frame px, bottom → horizon): puppets walk along it. */
export const pathCentre = (seed: number, W: number, H: number, hz: number, to?: { x: number; y: number; h: number } | null): [number, number, number][] =>
  windLine(rng(seed * 131 + 7), W, H, hz, to).C;

/** flat texture for a road band */
function texture(kind: PathKind, r: Rnd, x: number, y: number, w: number, h: number, sw: number, col: string, band: boolean): React.ReactNode {
  if (kind === "asphalt") return <g>
    <path d={`M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`} stroke="#E8E0C8" strokeWidth={sw * 1.4} strokeDasharray={`${sw * 14} ${sw * 10}`} />
    {Array.from({ length: 6 }, (_, i) => <path key={i} d={`M ${x + r() * w} ${y + r() * h} l ${r.range(-20, 20)} ${r.range(4, 12)} l ${r.range(-14, 14)} ${r.range(4, 10)}`} stroke={dark(col, 0.3)} strokeWidth={sw * 0.5} fill="none" />)}
    {Array.from({ length: 4 }, (_, i) => <ellipse key={`p${i}`} cx={x + r() * w} cy={y + r() * h} rx={r.range(30, 80)} ry={r.range(5, 10)} fill={dark(col, 0.1)} opacity={0.5} />)}</g>;
  if (kind === "cobble" || kind === "brick" || kind === "lane") {
    const rows = Math.max(3, Math.round(h / (kind === "brick" ? 14 : 18)));
    return <g>{Array.from({ length: rows }, (_, i) => { const yy = y + (i * h) / rows, rh = h / rows, cw = kind === "lane" ? rh * 4 : rh * (kind === "brick" ? 2.2 : 1.4);
      return <g key={i}>{Array.from({ length: Math.ceil(w / cw) + 1 }, (_, k) => { const xx = x + (k + (i % 2) * 0.5) * cw;
        return kind === "cobble" ? <ellipse key={k} cx={xx} cy={yy + rh / 2} rx={cw * 0.44} ry={rh * 0.42} fill={shade(col, r.range(0.9, 1.08))} stroke={dark(col, 0.35)} strokeWidth={sw * 0.35} />
          : <rect key={k} x={xx} y={yy} width={cw} height={rh} fill={shade(col, r.range(0.92, 1.06))} stroke={dark(col, 0.3)} strokeWidth={sw * 0.35} />; })}</g>; })}</g>;
  }
  return <g>{Array.from({ length: 8 }, (_, i) => <path key={i} d={`M ${x + r() * w} ${y + r() * h} q ${r.range(20, 40)} ${-3} ${r.range(40, 80)} 0`} stroke={dark(col, 0.2)} strokeWidth={sw * 0.5} fill="none" />)}
    {band && <path d={`M ${x} ${y + h * 0.35} L ${x + w} ${y + h * 0.35} M ${x} ${y + h * 0.7} L ${x + w} ${y + h * 0.7}`} stroke={dark(col, 0.15)} strokeWidth={sw * 1.5} opacity={0.5} />}</g>;
}
/** texture along a winding path: rows get smaller toward the horizon */
function texturePersp(kind: PathKind, r: Rnd, C: [number, number, number][], sw: number, col: string, hz: number, H: number): React.ReactNode {
  const at = (t: number) => { const f = t * (C.length - 1), i = Math.min(C.length - 2, Math.floor(f)), u = f - i, a = C[i]!, b = C[i + 1]!; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u] as const; };
  const depth = (y: number) => Math.max(0.08, (y - hz) / (H - hz));
  if (kind === "dirt" || kind === "sand") {
    // two wheel ruts, stones, darker damp patches
    const ruts = [-0.22, 0.22].map((o) => "M " + Array.from({ length: 20 }, (_, i) => { const [x, y, w] = at(i / 19); return `${(x + o * w).toFixed(1)} ${y.toFixed(1)}`; }).join(" L "));
    return <g>{ruts.map((d, i) => <path key={i} d={d} stroke={dark(col, 0.14)} strokeWidth={sw * 2.5} fill="none" opacity={0.55} />)}
      {Array.from({ length: 7 }, (_, i) => { const [x, y, w] = at(r.range(0.05, 0.8)); return <ellipse key={`d${i}`} cx={x + r.range(-0.35, 0.35) * w} cy={y} rx={w * r.range(0.1, 0.22)} ry={w * 0.025 + 2} fill={dark(col, 0.1)} opacity={0.5} />; })}
      {Array.from({ length: 22 }, (_, i) => { const [x, y, w] = at(r.range(0, 0.85)), s = depth(y) * 0.011 * H; return <ellipse key={`s${i}`} cx={x + r.range(-0.45, 0.45) * w} cy={y} rx={s} ry={s * 0.6} fill={light(col, 0.15)} stroke={INK} strokeWidth={sw * 0.3} />; })}</g>;
  }
  if (kind === "stepping") {
    return <g>{Array.from({ length: 9 }, (_, i) => { const [x, y, w] = at((i + 0.3) / 9.5), s = w * 0.28; return <ellipse key={i} cx={x + (i % 2 ? 1 : -1) * w * 0.12} cy={y} rx={s} ry={s * 0.32} fill={shade("#B8B2A6", r.range(0.92, 1.06))} stroke={INK} strokeWidth={sw * 0.6} />; })}</g>;
  }
  if (kind === "boardwalk") {
    return <g>{Array.from({ length: 26 }, (_, i) => { const t = (i / 26) ** 0.8, [x, y, w] = at(t); return <path key={i} d={`M ${x - w / 2} ${y} L ${x + w / 2} ${y}`} stroke={dark(col, 0.35)} strokeWidth={sw * 0.5} />; })}</g>;
  }
  // cobble / brick / asphalt / lane: courses across the path, perspective-spaced
  const rows = kind === "asphalt" ? 0 : 30;
  return <g>
    {Array.from({ length: rows }, (_, i) => { const t = (i / rows) ** 0.75, t2 = ((i + 1) / rows) ** 0.75, [x, y, w] = at(t), [, y2] = at(t2), rh = Math.abs(y - y2);
      const cw = kind === "lane" ? w / 3 : kind === "brick" ? rh * 2.2 : rh * 1.5, n = Math.max(2, Math.round(w / cw));
      return <g key={i}>{Array.from({ length: n + 1 }, (_, k) => { const xx = x - w / 2 + (k + (i % 2) * 0.5 - 0.5) * (w / n);
        return kind === "cobble" ? <ellipse key={k} cx={xx} cy={y - rh / 2} rx={(w / n) * 0.45} ry={rh * 0.42} fill={shade(col, r.range(0.9, 1.08))} stroke={dark(col, 0.4)} strokeWidth={sw * 0.35} />
          : <rect key={k} x={xx - (w / n) / 2} y={y - rh} width={w / n} height={rh} fill={shade(col, r.range(0.93, 1.06))} stroke={dark(col, 0.32)} strokeWidth={sw * 0.35} />; })}</g>; })}
    {kind === "asphalt" && <path d={"M " + Array.from({ length: 20 }, (_, i) => { const [x, y] = at(i / 19); return `${x.toFixed(1)} ${y.toFixed(1)}`; }).join(" L ")} stroke="#E8E0C8" strokeWidth={sw * 1.2} strokeDasharray={`${sw * 10} ${sw * 8}`} fill="none" />}
  </g>;
}

/** grass dressing: each backdrop mixes its own set of tuft kinds, flowers, pebbles and leaves */
export const GrassDressing: React.FC<{ W: number; H: number; hz: number; seed: number; sw: number; ground: string; kind: string }> = ({ W, H, hz, seed, sw, ground, kind }) => {
  const r = rng(seed * 977 + 3);
  const mixes = { wisps: r.chance(0.5), clover: r.chance(0.45), flowers: r.chance(0.55), pebbles: r.chance(0.6), leaves: r.chance(0.35), dry: r.chance(0.3) };
  const fc = r.pick(["#F2ECDC", "#E8C25A", "#E8A0B8", "#D8606A", "#B09ACC", "#F0E0A0"]), fc2 = r.pick(["#F2ECDC", "#E8C25A", "#C86A9A"]);
  const depth = (y: number) => 0.4 + 1.1 * (y - hz) / (H - hz);
  const pts = (n: number) => Array.from({ length: n }, () => { const u = r() ** 0.8; return [r() * W, hz + 0.03 * H + u * (H - hz - 0.03 * H)] as const; });
  const grassy = kind === "grass" || kind === "dirt";
  return <g>
    {grassy && mixes.wisps && <path d={pts(40).map(([x, y]) => { const s = depth(y) * 0.02 * H; return `M ${x} ${y} q ${s * 0.2} ${-s * 0.6} ${s * 0.6} ${-s} M ${x + 4} ${y} q ${-s * 0.1} ${-s * 0.5} ${-s * 0.4} ${-s * 0.9} M ${x + 8} ${y} l ${s * 0.1} ${-s * 0.7}`; }).join(" ")}
      stroke={mixes.dry ? "#B8A870" : dark(ground, 0.35)} strokeWidth={sw * 0.55} fill="none" strokeLinecap="round" />}
    {grassy && mixes.clover && pts(14).map(([x, y], i) => { const s = depth(y) * 0.006 * H; return <g key={`c${i}`}>{[[-1, 0], [1, 0], [0, -1.1]].map(([a, b], k) => <circle key={k} cx={x + a! * s} cy={y + b! * s} r={s} fill={shade(ground, 0.82)} stroke={INK} strokeWidth={sw * 0.3} />)}</g>; })}
    {grassy && mixes.flowers && pts(26).map(([x, y], i) => { const s = depth(y) * 0.0045 * H, c = i % 3 ? fc : fc2; return <g key={`f${i}`}><path d={`M ${x} ${y} l 0 ${-s * 2.5}`} stroke={dark(ground, 0.3)} strokeWidth={sw * 0.4} />
      {[0, 1, 2, 3, 4].map((k) => <circle key={k} cx={x + Math.cos(k * 1.26) * s} cy={y - s * 2.5 + Math.sin(k * 1.26) * s} r={s * 0.75} fill={c} />)}<circle cx={x} cy={y - s * 2.5} r={s * 0.5} fill="#D8A030" /></g>; })}
    {mixes.pebbles && pts(18).map(([x, y], i) => { const s = depth(y) * 0.006 * H * r.range(0.6, 1.4); return <ellipse key={`p${i}`} cx={x} cy={y} rx={s} ry={s * 0.6} fill={light(ground, 0.2)} stroke={INK} strokeWidth={sw * 0.3} />; })}
    {grassy && mixes.leaves && pts(16).map(([x, y], i) => { const s = depth(y) * 0.007 * H; return <path key={`l${i}`} d={`M ${x - s} ${y} q ${s} ${-s * 0.8} ${s * 2} 0 q ${-s} ${s * 0.6} ${-s * 2} 0 Z`} fill={r.pick(["#C49A4A", "#B9783E", "#A8A050"])} stroke={INK} strokeWidth={sw * 0.3} transform={`rotate(${r.range(-40, 40)} ${x} ${y})`} />; })}
  </g>;
};

/** a far band of real (generated) trees, small and paler: a tree line instead of a row of identical blobs */
export const TreeLine: React.FC<{ W: number; H: number; hz: number; seed: number; k0: number; far: string; kinds: readonly string[]; dense?: number; houses?: readonly string[]; night?: boolean }> = ({ W, H, hz, seed, k0, far, kinds, dense = 1, houses = [], night }) => {
  const r = rng(seed * 4241 + 11);
  const items: { x: number; kind: string; v: number; s: number; y: number }[] = [];
  let x = -0.04 * W;
  while (x < W * 1.04) {
    const house = houses.length > 0 && r.chance(0.32);
    const kind = house ? r.pick(houses) : r.pick(kinds), s = house ? r.range(0.2, 0.26) : r.range(0.22, 0.34);
    items.push({ x, kind, v: r.int(1, 999999), s, y: hz + r.range(-0.004, 0.012) * H });
    x += (house ? 0.11 : 0.06) * W * s / 0.28 / dense * r.range(0.7, 1.2);
  }
  // paler with distance (day) or misty dark indigo (night): a veil over the whole band
  return <g>
    {items.sort((a, b) => a.y - b.y).map((it, i) => <g key={i} transform={`translate(${it.x} ${it.y}) scale(${k0 * it.s * (r.chance(0.5) ? -1 : 1)} ${k0 * it.s})`}>{genDraw(it.kind, it.v, sizeOf(it.kind), night)}</g>)}
    {night
      ? <rect x={-10} y={hz - 0.3 * H} width={W + 20} height={0.3 * H + 2} fill="#182246" opacity={0.35} />
      : <rect x={-10} y={hz - 0.3 * H} width={W + 20} height={0.3 * H + 2} fill={light(far, 0.35)} opacity={0.28} style={{ mixBlendMode: "screen" }} />}
  </g>;
};
const sizeOf = (k: string) => PROP_GEO[k] ?? { w: 800, h: 1000 };

/** a cloud: a lumpy union of puffs over a flat base, shaded underneath; puffy, long or stacked, each one different */
export const Cloud: React.FC<{ x: number; y: number; w: number; seed: number; sw: number; grey?: boolean; night?: boolean }> = ({ x, y, w, seed, sw, grey, night }) => {
  const r = rng(seed * 61 + 5);
  const kind = r.weighted([["puff", 3], ["long", 2], ["tall", 1], ["wisp", 1]] as const);
  const base = night ? r.pick(["#364266", "#2E395A", "#3D496E"]) : grey ? r.pick(["#C4C8CC", "#B8BEC4", "#CDD0D2"]) : r.pick(["#F7F4EC", "#F4F0E6", "#FAF7F0"]);
  if (kind === "wisp") {
    return <g>{Array.from({ length: r.int(2, 3) }, (_, i) => { const yy = y + i * w * 0.06, x0 = x - w * r.range(0.3, 0.5) + i * w * 0.08, x1 = x + w * r.range(0.3, 0.5);
      return <path key={i} d={`M ${x0} ${yy} Q ${(x0 + x1) / 2} ${yy - w * 0.05} ${x1} ${yy} Q ${(x0 + x1) / 2} ${yy + w * 0.03} ${x0} ${yy} Z`} fill={base} stroke={INK} strokeWidth={sw * 0.6} opacity={0.9} />; })}</g>;
  }
  const n = kind === "long" ? r.int(6, 9) : kind === "tall" ? r.int(5, 7) : r.int(4, 6), span = kind === "long" ? w : w * 0.55;
  const bs = Array.from({ length: n }, (_, i) => {
    const u = i / (n - 1), mid = 1 - Math.abs(u - 0.5) * 2;
    const rr = w * (kind === "long" ? r.range(0.06, 0.1) : r.range(0.08, 0.13)) * (0.6 + 0.6 * mid) * (kind === "tall" ? 1.2 : 1);
    return [x - span / 2 + u * span, y - rr * r.range(0.2, 0.6) - (kind === "tall" ? mid * w * 0.12 : 0), rr] as const;
  });
  if (kind === "tall") bs.push([x + r.range(-0.05, 0.05) * w, y - w * 0.2, w * 0.17] as const);
  const id = clipId(`cl${seed}`), ib = clipId(`cb${seed}`), flat = y + w * 0.01;
  const body = leafyPath(unionOutline(bs, Math.max(10, w * 0.035)), 0.25);
  return <g>
    <defs><clipPath id={id}><rect x={x - w} y={y - w} width={2 * w} height={flat - (y - w)} /></clipPath><clipPath id={ib}><path d={body} /></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <path d={body} fill={base} />
      <g clipPath={`url(#${ib})`}>
        <path d={body} fill={dark(base, 0.16)} transform={`translate(${w * 0.03} ${w * 0.07})`} />
        <path d={body} fill={base} transform={`translate(${-w * 0.01} ${-w * 0.02})`} />
        <rect x={x - w} y={flat - w * 0.035} width={2 * w} height={w * 0.05} fill={dark(base, 0.2)} />
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={sw * 0.8} strokeLinejoin="round" />
    </g>
    <path d={`M ${x - span / 2 - w * 0.06} ${flat} L ${x + span / 2 + w * 0.06} ${flat}`} stroke={INK} strokeWidth={sw * 0.8} strokeLinecap="round" />
  </g>;
};
