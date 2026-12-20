/** Generated small nature and boundaries: bushes (round, low, flowering, trimmed, spiky, fern), flower beds and wild
 *  flowers of many species, grass clumps, rocks and boulders, fences and low walls. Each seed differs in shape, species
 *  and colour. (0,0) = middle of the base, −y = up, prop units. */
import React from "react";
import { leafyPath, unionOutline } from "../sets/kit";
import { INK, PAL, Rnd, Shaded, blobPath, clipId, dark, drawn, jitter, light, mix, rectPts, rng, shade, smooth, ticks } from "./core";
import { Crown, envelope } from "./trees";

const SW = 7;
type Size = { w: number; h: number };
type Gen = (r: Rnd, S: Size, id: string) => React.ReactNode;
type Circle = readonly [number, number, number];

// ── flowers ───────────────────────────────────────────────────────────────
type Species = "daisy" | "cosmos" | "tulip" | "marigold" | "rose" | "lavender" | "lily" | "poppy" | "hydrangea";
/** one flower head at (x, y) of size s */
function head(sp: Species, x: number, y: number, s: number, col: string, r: Rnd): React.ReactNode {
  const k = `${sp}${x.toFixed(0)}${y.toFixed(0)}`;
  if (sp === "tulip") return <path key={k} d={`M ${x - s} ${y - s * 1.2} L ${x - s * 0.5} ${y - s * 0.6} L ${x} ${y - s * 1.3} L ${x + s * 0.5} ${y - s * 0.6} L ${x + s} ${y - s * 1.2} Q ${x + s * 1.1} ${y + s * 0.6} ${x} ${y + s * 0.5} Q ${x - s * 1.1} ${y + s * 0.6} ${x - s} ${y - s * 1.2} Z`} fill={col} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
  if (sp === "lavender") return <g key={k}>{Array.from({ length: 5 }, (_, i) => <ellipse key={i} cx={x + (i % 2 ? 3 : -3)} cy={y - i * s * 0.5} rx={s * 0.4} ry={s * 0.32} fill={i % 2 ? col : dark(col, 0.15)} stroke={INK} strokeWidth={2.5} />)}</g>;
  if (sp === "hydrangea") return <g key={k}><circle cx={x} cy={y} r={s * 1.4} fill={dark(col, 0.12)} stroke={INK} strokeWidth={3.5} />{Array.from({ length: 6 }, (_, i) => <circle key={i} cx={x + Math.cos(i * 1.1) * s * 0.7} cy={y + Math.sin(i * 1.1) * s * 0.6 - s * 0.2} r={s * 0.38} fill={light(col, 0.12)} />)}</g>;
  if (sp === "rose") return <g key={k}><circle cx={x} cy={y} r={s} fill={col} stroke={INK} strokeWidth={3.5} /><path d={`M ${x - s * 0.5} ${y} q ${s * 0.5} ${-s * 0.7} ${s} 0 q ${-s * 0.4} ${s * 0.5} ${-s * 0.7} ${s * 0.1}`} fill="none" stroke={dark(col, 0.4)} strokeWidth={2.5} /></g>;
  if (sp === "lily") return <g key={k}>{[0, 1, 2, 3, 4].map((i) => { const a = -Math.PI / 2 + (i - 2) * 0.55; return <path key={i} d={`M ${x} ${y} Q ${x + Math.cos(a - 0.3) * s} ${y + Math.sin(a - 0.3) * s} ${x + Math.cos(a) * s * 1.5} ${y + Math.sin(a) * s * 1.5} Q ${x + Math.cos(a + 0.3) * s} ${y + Math.sin(a + 0.3) * s} ${x} ${y} Z`} fill={col} stroke={INK} strokeWidth={3} />; })}</g>;
  if (sp === "poppy") return <g key={k}><path d={`M ${x - s} ${y} Q ${x - s} ${y - s * 1.1} ${x} ${y - s * 0.8} Q ${x + s} ${y - s * 1.1} ${x + s} ${y} Q ${x} ${y + s * 0.8} ${x - s} ${y} Z`} fill={col} stroke={INK} strokeWidth={3.5} /><circle cx={x} cy={y - s * 0.3} r={s * 0.25} fill={INK} /></g>;
  // daisy / cosmos / marigold: petals around a centre
  const n = sp === "marigold" ? 10 : sp === "cosmos" ? 8 : 9, pl = sp === "marigold" ? s * 0.8 : s, pw = sp === "cosmos" ? s * 0.55 : s * 0.35;
  return <g key={k}>{Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + r.range(-0.1, 0.1); return <ellipse key={i} cx={x + Math.cos(a) * pl * 0.6} cy={y + Math.sin(a) * pl * 0.6 * 0.8} rx={pl * 0.5} ry={pw * 0.5} fill={col} stroke={INK} strokeWidth={2.5} transform={`rotate(${(a * 180) / Math.PI} ${x + Math.cos(a) * pl * 0.6} ${y + Math.sin(a) * pl * 0.6 * 0.8})`} />; })}
    <circle cx={x} cy={y} r={s * 0.32} fill={sp === "daisy" ? "#E8B840" : sp === "marigold" ? dark(col, 0.2) : "#C8A040"} stroke={INK} strokeWidth={2.5} /></g>;
}
const SPECIES_COL: Record<Species, string[]> = {
  daisy: ["#F2ECDC", "#F0E6C8", "#E8D070"], cosmos: ["#E8A0B8", "#D87A9A", "#F0E6E0", "#C85A7A"], tulip: ["#D8505A", "#E8B848", "#E890A0", "#C86A9A"],
  marigold: ["#E8A040", "#E0B848", "#D88838"], rose: ["#C8404A", "#E890A0", "#F0E0D0", "#D86A6A"], lavender: ["#9A84C4", "#8A74B4"],
  lily: ["#F2ECDC", "#E8A070", "#E8C060"], poppy: ["#D84A3E", "#E06A40"], hydrangea: ["#8A9ACF", "#B08AC8", "#E0A0B8"],
};
/** a clump of one species: leaves + stems + heads */
function clump(r: Rnd, sp: Species, x: number, base: number, w: number, h: number, col: string, leaf: string): React.ReactNode {
  const n = Math.max(2, Math.round(w / 34)), s = Math.min(26, w / 4.5) * r.range(0.85, 1.15);
  const heads = Array.from({ length: n }, () => [x + r.range(-0.45, 0.45) * w, base - h * r.range(0.6, 1)] as const).sort((a, b) => a[1] - b[1]);
  const stems = heads.map(([hx, hy]) => `M ${x + (hx - x) * 0.4} ${base} Q ${hx + r.range(-10, 10)} ${(hy + base) / 2} ${hx} ${hy}`).join(" ");
  const leaves: Circle[] = Array.from({ length: Math.max(2, Math.round(w / 40)) }, () => [x + r.range(-0.4, 0.4) * w, base - h * r.range(0.12, 0.3), w * r.range(0.16, 0.24)] as const);
  return <g key={`c${x.toFixed(0)}`}>
    <path d={stems} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d={stems} fill="none" stroke={dark(leaf, 0.1)} strokeWidth={4} strokeLinecap="round" />
    <path d={leafyPath(unionOutline(leaves, 16), 0.6)} fill={leaf} stroke={INK} strokeWidth={4.5} />
    {heads.map(([hx, hy]) => head(sp, hx, hy, s, shade(col, r.range(0.94, 1.06)), r))}
  </g>;
}
/** flower bed: an edging (none, stones, bricks, wooden boards), a mound of soil, clumps of two or three species */
const flowerBed: Gen = (r, S) => {
  const W = S.w * r.range(0.85, 1), edge = r.pick(["none", "stones", "bricks", "boards", "none"] as const), soil = jitter(r.pick(["#7A5A40", "#6E5038", "#86644A"]), r);
  const species = Array.from({ length: r.int(1, 3) }, () => r.pick(Object.keys(SPECIES_COL) as Species[]));
  const leaf = jitter(r.pick(PAL.leaf), r);
  const n = Math.max(3, Math.round(W / 110));
  const clumps = Array.from({ length: n }, (_, i) => { const sp = species[i % species.length]!; return clump(r, sp, -W / 2 + ((i + 0.5) * W) / n + r.range(-15, 15), -30, W / n * 1.2, S.h * r.range(0.6, 0.95) * (sp === "lavender" ? 0.7 : 1), jitter(r.pick(SPECIES_COL[sp]), r, 0.04), shade(leaf, r.range(0.92, 1.06))); });
  const mound = `M ${-W / 2} 0 Q ${-W / 2} -46 ${-W / 2 + 40} -46 L ${W / 2 - 40} -46 Q ${W / 2} -46 ${W / 2} 0 Z`;
  return <g>
    <path d={mound} fill={soil} stroke={INK} strokeWidth={SW} />
    {clumps}
    {edge === "stones" && Array.from({ length: Math.round(W / 60) }, (_, i) => <path key={i} d={blobPath(r, -W / 2 + 30 + i * 60, -14, 30, 18, 7)} fill={jitter(r.pick(PAL.stone), r)} stroke={INK} strokeWidth={4.5} />)}
    {edge === "bricks" && <g><rect x={-W / 2 - 6} y={-40} width={W + 12} height={40} fill="#A8604A" stroke={INK} strokeWidth={SW} /><path d={Array.from({ length: Math.round(W / 70) }, (_, i) => `M ${-W / 2 + (i + 1) * 70} -40 l 0 40`).join(" ") + ` M ${-W / 2} -20 L ${W / 2} -20`} stroke={dark("#A8604A", 0.35)} strokeWidth={3} /></g>}
    {edge === "boards" && <g><rect x={-W / 2 - 6} y={-44} width={W + 12} height={44} fill="#9A7452" stroke={INK} strokeWidth={SW} /><path d={`M ${-W / 2} -22 L ${W / 2} -22`} stroke={dark("#9A7452", 0.35)} strokeWidth={3} /></g>}
  </g>;
};
/** wild flowers in the grass: low leafy mats with scattered small heads */
const wildflowers: Gen = (r, S) => {
  const sp = r.pick(["daisy", "cosmos", "poppy", "marigold"] as const), col = jitter(r.pick(SPECIES_COL[sp]), r), leaf = jitter(r.pick(PAL.leaf), r);
  return <g>{Array.from({ length: r.int(2, 4) }, (_, i, ) => clump(r, sp, r.range(-0.35, 0.35) * S.w, 0, S.w * r.range(0.3, 0.45), S.h * r.range(0.5, 1), col, leaf))}</g>;
};
/** row of sunflowers, each with its own height and lean */
const sunflowers: Gen = (r, S) => {
  const n = r.int(3, 5), leaf = jitter(r.pick(PAL.leaf), r);
  return <g>{Array.from({ length: n }, (_, i) => {
    const x = -S.w * 0.4 + (i * S.w * 0.8) / (n - 1) + r.range(-15, 15), h = S.h * r.range(0.7, 1), lean = r.range(-30, 30), y = -h;
    const stem = `M ${x} 0 Q ${x} ${y / 2} ${x + lean} ${y}`;
    return <g key={i}><path d={stem} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" /><path d={stem} stroke={dark(leaf, 0.1)} strokeWidth={12} fill="none" strokeLinecap="round" />
      {[0.35, 0.6].map((u, k) => { const ly = y * u, sd = (k + i) % 2 ? 1 : -1; return <path key={k} d={`M ${x} ${ly} q ${sd * 60} ${-40} ${sd * 100} ${10} q ${-sd * 50} ${30} ${-sd * 100} ${-10} Z`} fill={leaf} stroke={INK} strokeWidth={4.5} />; })}
      {Array.from({ length: 14 }, (_, k) => { const a = (k / 14) * Math.PI * 2; return <ellipse key={k} cx={x + lean + Math.cos(a) * 46} cy={y + Math.sin(a) * 46} rx={28} ry={12} fill={k % 2 ? "#E8B840" : "#D8A030"} stroke={INK} strokeWidth={3} transform={`rotate(${(a * 180) / Math.PI} ${x + lean + Math.cos(a) * 46} ${y + Math.sin(a) * 46})`} />; })}
      <circle cx={x + lean} cy={y} r={34} fill="#5E4230" stroke={INK} strokeWidth={4.5} /><path d={ticks(r, 8, x + lean - 22, y - 22, 44, 44, 6, 0.8, 0)} stroke="#8A6A4A" strokeWidth={3} /></g>;
  })}</g>;
};

// ── bushes & ground plants ───────────────────────────────────────────────
const bushRound: Gen = (r, S, id) => {
  const W = S.w * r.range(0.75, 1), H = S.h * r.range(0.75, 1), col = jitter(r.pick(PAL.leaf), r);
  const bs = envelope(r, 0, -H * 0.5, W * 0.45, H * 0.45, Math.min(W, H) * 0.3, 2).map(([x, y, q]) => [x, Math.min(y, -q * 0.6), q] as const);
  return <Crown bs={bs} color={col} id={id} r={r} bulge={0.5} step={26} lines={0.6} />;
};
const bushFlower: Gen = (r, S, id) => {
  const W = S.w * r.range(0.8, 1), H = S.h * r.range(0.8, 1), col = jitter(r.pick(PAL.leaf), r), fl = jitter(r.pick(["#D8606A", "#E890A0", "#C2508A", "#E8C25A", "#F0E6D8", "#E08A4A", "#9A84C4"]), r);
  const bs = envelope(r, 0, -H * 0.5, W * 0.45, H * 0.45, Math.min(W, H) * 0.3, 2).map(([x, y, q]) => [x, Math.min(y, -q * 0.6), q] as const);
  return r.chance(0.5) ? <Crown bs={bs} color={col} id={id} r={r} bulge={0.5} step={24} lines={0.5} dots={[{ c: fl, n: Math.round(W / 14), size: 11 }, { c: light(fl, 0.3), n: Math.round(W / 30), size: 8 }]} />
    : <Crown bs={bs} color={col} id={id} r={r} bulge={0.5} step={24} lines={0.4} patches={{ c: fl, bs: bs.filter(() => r() < 0.7).map(([x, y, q]) => [x + r.range(-0.3, 0.3) * q, y - q * 0.2, q * 0.42] as const) }} />;
};
const hedge: Gen = (r, S, id) => {
  const W = S.w * r.range(0.85, 1), H = S.h * r.range(0.7, 0.95), col = jitter(r.pick(["#5E7E52", "#6A8858", "#587A50"]), r);
  const n = Math.max(3, Math.round(W / 80)), bs: Circle[] = [];
  for (let i = 0; i < n; i++) { bs.push([-W / 2 + 40 + (i * (W - 80)) / (n - 1), -H + 40, 48]); bs.push([-W / 2 + 40 + (i * (W - 80)) / (n - 1), -40, 44]); }
  for (let i = 0; i < n; i++) bs.push([-W / 2 + 40 + (i * (W - 80)) / (n - 1), -H / 2, 50]);
  return <Crown bs={bs} color={col} id={id} r={r} bulge={0.35} step={22} lines={0.15} />;
};
const spiky: Gen = (r, S) => {
  const col = jitter(r.pick(["#7E9A6A", "#6E8E70", "#8AA070", "#5E7E62"]), r), n = r.int(9, 14), H = S.h * r.range(0.8, 1);
  const order = Array.from({ length: n }, (_, i) => ({ a: (i / (n - 1) - 0.5) * 2.3 + r.range(-0.1, 0.1), l: H * r.range(0.6, 1.05), back: i % 2 === 0 })).sort((a, b) => Number(b.back) - Number(a.back));
  return <g>{order.map((o, i) => { const ex = Math.sin(o.a) * o.l, ey = -Math.cos(o.a) * o.l * 0.9, w = 28;
    return <path key={i} d={`M ${-w} 0 Q ${ex * 0.45 - w} ${ey * 0.55} ${ex} ${ey} Q ${ex * 0.45 + w} ${ey * 0.55} ${w} 0 Z`} fill={o.back ? dark(col, 0.18) : col} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />; })}</g>;
};
const fern: Gen = (r, S) => {
  const col = jitter(r.pick(["#7E9A58", "#6E8E52", "#86A262"]), r), n = r.int(6, 9);
  return <g>{Array.from({ length: n }, (_, i) => {
    const a = (i / (n - 1) - 0.5) * 2.4 + r.range(-0.1, 0.1), l = S.h * r.range(0.75, 1.1), ex = Math.sin(a) * l * 1.1, ey = -Math.cos(a) * l * 0.85 + Math.abs(Math.sin(a)) * l * 0.3;
    const cx = ex * 0.4, cy = ey - l * 0.25, pts = Array.from({ length: 9 }, (_, k) => { const u = (k + 1) / 10; return [(1 - u) ** 2 * 0 + 2 * (1 - u) * u * cx + u * u * ex, 2 * (1 - u) * u * cy + u * u * ey, (1 - u) * 34 + 6] as const; });
    const leaflets = pts.map(([x, y, w]) => `M ${x} ${y} l ${w} ${w * 0.5} M ${x} ${y} l ${-w} ${w * 0.5}`).join(" ");
    return <g key={i}><path d={`M 0 0 Q ${cx} ${cy} ${ex} ${ey}`} stroke={INK} strokeWidth={9} fill="none" strokeLinecap="round" />
      <path d={leaflets} stroke={INK} strokeWidth={13} strokeLinecap="round" /><path d={leaflets} stroke={i % 2 ? col : dark(col, 0.15)} strokeWidth={7} strokeLinecap="round" />
      <path d={`M 0 0 Q ${cx} ${cy} ${ex} ${ey}`} stroke={dark(col, 0.2)} strokeWidth={4} fill="none" /></g>;
  })}</g>;
};
/** tall grass / reeds: many tapered blades, some seed heads */
const grassClump: Gen = (r, S) => {
  const col = jitter(r.pick(["#8EA25A", "#9AAA62", "#A8A866", "#7E9A58", "#B8AE70"]), r), n = Math.round(S.w / 24), heads = r.chance(0.5);
  const blades = Array.from({ length: n }, (_, i) => { const x = (i / (n - 1) - 0.5) * S.w * 0.85 + r.range(-10, 10), h = S.h * r.range(0.45, 1), lean = r.range(-0.35, 0.35) + (x / S.w) * 0.6, w = r.range(9, 15);
    const ex = x + Math.sin(lean) * h, ey = -Math.cos(lean) * h, cx = x + Math.sin(lean) * h * 0.3, cy = -h * 0.55;
    return { d: `M ${x - w} 0 Q ${cx - w * 0.5} ${cy} ${ex} ${ey} Q ${cx + w * 0.5} ${cy} ${x + w} 0 Z`, ex, ey, back: i % 3 === 0 }; }).sort((a, b) => Number(b.back) - Number(a.back));
  return <g>{blades.map((b, i) => <path key={i} d={b.d} fill={b.back ? dark(col, 0.2) : i % 2 ? col : light(col, 0.1)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />)}
    {heads && blades.filter((_, i) => i % 3 === 1).map((b, i) => <ellipse key={`h${i}`} cx={b.ex} cy={b.ey - 14} rx={8} ry={22} fill="#B89A5A" stroke={INK} strokeWidth={3} />)}</g>;
};
const grassTuft: Gen = (r, S) => grassClump(r, { w: S.w, h: S.h * 1.4 }, "");

// ── rocks ─────────────────────────────────────────────────────────────────
/** a rock: irregular outline, a lit top face, a shadow side, cracks, sometimes moss */
function rockShape(r: Rnd, cx: number, w: number, h: number, col: string, id: string, moss: boolean): React.ReactNode {
  const n = r.int(7, 10), pts: (readonly [number, number])[] = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, f = r.range(0.85, 1.08); pts.push([cx + Math.cos(a) * w / 2 * f, Math.sin(a) * h * f * (i === 0 || i === n ? 0 : 1)]); }
  pts.push([cx + w * 0.45, 0]); pts.push([cx - w * 0.45, 0]);
  const d = "M " + pts.map((p) => `${p[0].toFixed(1)} ${Math.min(0, p[1]).toFixed(1)}`).join(" L ") + " Z";
  const top = `M ${cx - w * 0.4} ${-h * 0.55} Q ${cx - w * 0.1} ${-h * 1.05} ${cx + w * 0.25} ${-h * 0.8} L ${cx + w * 0.1} ${-h * 0.5} Q ${cx - w * 0.15} ${-h * 0.45} ${cx - w * 0.4} ${-h * 0.55} Z`;
  return <g key={id}>
    <defs><clipPath id={id}><path d={d} /></clipPath></defs>
    <path d={d} fill={col} />
    <g clipPath={`url(#${id})`}>
      <path d={top} fill={light(col, 0.2)} />
      <path d={`M ${cx + w * 0.1} ${-h * 1.2} L ${cx + w * 0.7} ${-h * 1.2} L ${cx + w * 0.7} 0 L ${cx + w * 0.05} 0 Q ${cx + w * 0.2} ${-h * 0.5} ${cx + w * 0.1} ${-h * 1.2} Z`} fill={dark(col, 0.28)} />
      <rect x={cx - w} y={-h * 0.18} width={w * 2} height={h * 0.2} fill={dark(col, 0.3)} opacity={0.5} />
      {moss && <path d={blobPath(r, cx - w * 0.1, -h * 0.85, w * 0.3, h * 0.15)} fill="#7E9A58" opacity={0.85} />}
      <path d={`M ${cx + r.range(-0.2, 0.1) * w} ${-h * 0.9} l ${r.range(-12, 12)} ${h * 0.2} l ${r.range(-12, 12)} ${h * 0.18}`} stroke={INK} strokeWidth={3.5} fill="none" opacity={0.75} />
    </g>
    <path d={d} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
  </g>;
}
const rockGen = (count: [number, number]): Gen => (r, S, id) => {
  const col = jitter(r.pick(PAL.stone), r), n = r.int(count[0], count[1]), moss = r.chance(0.35);
  const items = Array.from({ length: n }, (_, i) => { const big = i === 0; const w = S.w * (big ? r.range(0.6, 0.85) : r.range(0.2, 0.38)), h = S.h * (big ? r.range(0.85, 1) : r.range(0.3, 0.55)); return { x: big ? r.range(-0.08, 0.08) * S.w : r.pick([-1, 1]) * r.range(0.25, 0.4) * S.w, w, h, big }; })
    .sort((a, b) => Number(a.big) - Number(b.big));
  return <g>{items.map((it, i) => rockShape(r, it.x, it.w, it.h, shade(col, r.range(0.94, 1.06)), `${id}r${i}`, moss && it.big))}</g>;
};

// ── fences & low walls ───────────────────────────────────────────────────
type FenceKind = "picket" | "rail" | "bambooLattice" | "wattle" | "stone" | "brick" | "iron" | "plank";
function fence(kind: FenceKind, r: Rnd, S: Size, id: string): React.ReactNode {
  const W = S.w, H = S.h * r.range(0.85, 1), x0 = -W / 2;
  if (kind === "picket") {
    const col = jitter(r.pick(["#EDE6D6", "#E2D8C4", "#C9A27A", "#8EA0A8", "#A8B89A"]), r), n = Math.round(W / 46), tip = r.pick(["point", "round", "flat"] as const);
    const rails = `M ${x0} ${-H * 0.3} L ${x0 + W} ${-H * 0.3} M ${x0} ${-H * 0.72} L ${x0 + W} ${-H * 0.72}`;
    return <g><path d={rails} stroke={INK} strokeWidth={26} /><path d={rails} stroke={dark(col, 0.15)} strokeWidth={15} />
      {Array.from({ length: n }, (_, i) => { const x = x0 + 8 + i * (W - 16) / (n - 1), h = H * r.range(0.95, 1.02), w = 30;
        const d = tip === "point" ? `M ${x - w / 2} 0 L ${x - w / 2} ${-h + 18} L ${x} ${-h} L ${x + w / 2} ${-h + 18} L ${x + w / 2} 0 Z` : tip === "round" ? `M ${x - w / 2} 0 L ${x - w / 2} ${-h + 15} A ${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${-h + 15} L ${x + w / 2} 0 Z` : drawn(rectPts(x - w / 2, -h, w, h), r, 2);
        return <g key={i}><path d={d} fill={shade(col, r.range(0.95, 1.04))} stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d={`M ${x + w * 0.2} ${-h + 20} L ${x + w * 0.2} -4`} stroke={dark(col, 0.2)} strokeWidth={6} opacity={0.6} /></g>; })}</g>;
  }
  if (kind === "rail" || kind === "plank") {
    const col = jitter(r.pick(PAL.wood), r), posts = Math.max(2, Math.round(W / 220));
    const railsY = kind === "rail" ? [0.3, 0.68] : [0.18, 0.42, 0.66, 0.88];
    return <g>{railsY.map((u, i) => { const y = -H * u + r.range(-6, 6); const d = `M ${x0 - 10} ${y} L ${x0 + W + 10} ${y + r.range(-10, 10)}`; return <g key={i}><path d={d} stroke={INK} strokeWidth={kind === "rail" ? 30 : 40} strokeLinecap="round" /><path d={d} stroke={shade(col, r.range(0.92, 1.06))} strokeWidth={kind === "rail" ? 18 : 28} strokeLinecap="round" /></g>; })}
      {Array.from({ length: posts + 1 }, (_, i) => { const x = x0 + (i * W) / posts; return <path key={`p${i}`} d={drawn(rectPts(x - 20, -H * 1.02, 40, H * 1.02), r, 3)} fill={dark(col, 0.12)} stroke={INK} strokeWidth={5} />; })}</g>;
  }
  if (kind === "bambooLattice") {
    const col = jitter(r.pick(["#B8A462", "#A8985A", "#C2AE6E"]), r), step = 60, n = Math.round(W / step) + 4;
    const diag = Array.from({ length: n }, (_, i) => `M ${x0 + (i - 2) * step} 0 L ${x0 + (i - 2) * step + H} ${-H} M ${x0 + (i - 2) * step + H} 0 L ${x0 + (i - 2) * step} ${-H}`).join(" ");
    return <g><defs><clipPath id={id}><rect x={x0} y={-H} width={W} height={H} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><path d={diag} stroke={INK} strokeWidth={17} /><path d={diag} stroke={col} strokeWidth={9} /></g>
      {[0.15, 0.85].map((u, i) => { const d = `M ${x0} ${-H * u} L ${x0 + W} ${-H * u}`; return <g key={i}><path d={d} stroke={INK} strokeWidth={22} /><path d={d} stroke={dark(col, 0.1)} strokeWidth={13} /></g>; })}
      {Array.from({ length: Math.round(W / 200) + 1 }, (_, i) => { const x = x0 + (i * W) / Math.round(W / 200); return <g key={`p${i}`}><path d={`M ${x} 4 L ${x} ${-H - 20}`} stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d={`M ${x} 4 L ${x} ${-H - 20}`} stroke={col} strokeWidth={16} strokeLinecap="round" /><path d={`M ${x - 12} ${-H * 0.5} L ${x + 12} ${-H * 0.5}`} stroke={INK} strokeWidth={4} /></g>; })}</g>;
  }
  if (kind === "wattle") {
    const col = jitter(r.pick(["#9A7A52", "#8E7050", "#A8865A"]), r), rows = Math.round(H / 26);
    return <g><path d={drawn(rectPts(x0, -H, W, H), r, 4)} fill={col} stroke={INK} strokeWidth={SW} />
      {Array.from({ length: rows }, (_, i) => <path key={i} d={`M ${x0} ${-H + (i + 0.5) * (H / rows)} ` + Array.from({ length: Math.round(W / 60) }, (_, k) => `q 15 ${k % 2 ? 8 : -8} 30 0 q 15 ${k % 2 ? -8 : 8} 30 0`).join(" ")} stroke={i % 2 ? dark(col, 0.25) : light(col, 0.12)} strokeWidth={8} fill="none" />)}
      {Array.from({ length: Math.round(W / 120) + 1 }, (_, i) => <path key={`s${i}`} d={`M ${x0 + i * 120} 0 L ${x0 + i * 120 + r.range(-6, 6)} ${-H - 26}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}</g>;
  }
  if (kind === "iron") {
    const col = jitter("#3E4044", r);
    return <g><rect x={x0} y={-H * 0.28} width={W} height={H * 0.28} fill={jitter(r.pick(PAL.stone), r)} stroke={INK} strokeWidth={SW} />
      <path d={Array.from({ length: Math.round(W / 34) }, (_, i) => `M ${x0 + 17 + i * 34} ${-H * 0.28} L ${x0 + 17 + i * 34} ${-H}`).join(" ") + ` M ${x0} ${-H * 0.85} L ${x0 + W} ${-H * 0.85} M ${x0} ${-H * 0.45} L ${x0 + W} ${-H * 0.45}`} stroke={col} strokeWidth={8} />
      {Array.from({ length: Math.round(W / 34) }, (_, i) => <path key={i} d={`M ${x0 + 17 + i * 34 - 8} ${-H} L ${x0 + 17 + i * 34} ${-H - 18} L ${x0 + 17 + i * 34 + 8} ${-H} Z`} fill={col} />)}</g>;
  }
  // stone / brick low wall with a cap
  const col = jitter(kind === "brick" ? r.pick(["#B86A50", "#A85E48", "#C27A5A"]) : r.pick(PAL.stone), r);
  const d = drawn(rectPts(x0, -H, W, H), r, 3);
  let tex: React.ReactNode;
  if (kind === "brick") {
    const rh = 34, cw = 74, ls: string[] = [];
    for (let k = 0; k * rh < H; k++) { ls.push(`M ${x0} ${-H + k * rh} L ${x0 + W} ${-H + k * rh}`); for (let xx = x0 + ((k % 2) * cw) / 2; xx < x0 + W; xx += cw) ls.push(`M ${xx} ${-H + k * rh} l 0 ${rh}`); }
    tex = <path d={ls.join(" ")} stroke={dark(col, 0.3)} strokeWidth={3} />;
  } else {
    const st: React.ReactNode[] = [];
    let k = 0;
    for (let yy = -H; yy < -10; ) { const rh = r.range(40, 60); for (let xx = x0 - r.range(0, 40); xx < x0 + W; ) { const sw = r.range(60, 110); st.push(<path key={k++} d={smooth([[xx + 4, yy + 4], [xx + sw - 4, yy + 3], [xx + sw - 3, yy + rh - 4], [xx + 3, yy + rh - 3]], true, 0.3)} fill={shade(col, r.range(0.88, 1.08))} stroke={dark(col, 0.35)} strokeWidth={3.5} />); xx += sw; } yy += rh; }
    tex = <g>{st}</g>;
  }
  return <g><defs><clipPath id={id}><path d={d} /></clipPath></defs><path d={d} fill={col} />
    <g clipPath={`url(#${id})`}>{tex}<rect x={x0} y={-H * 0.25} width={W} height={H * 0.25} fill={dark(col, 0.3)} opacity={0.3} />{r.chance(0.5) && <path d={blobPath(r, x0 + r() * W, -H * 0.9, 80, 20)} fill="#7E9A58" opacity={0.8} />}</g>
    <path d={d} fill="none" stroke={INK} strokeWidth={SW} />
    {kind === "brick" || r.chance(0.5) ? <rect x={x0 - 10} y={-H - 18} width={W + 20} height={22} fill={light(col, 0.12)} stroke={INK} strokeWidth={SW} /> : null}</g>;
}
const fenceGen = (kinds: readonly (readonly [FenceKind, number])[]): Gen => (r, S, id) => fence(r.weighted(kinds), r, S, id);

export const FLORA: Record<string, Gen> = {};
export const FLORA_KINDS: Record<string, Gen> = {
  bush: (r, S, id) => (r.chance(0.7) ? bushRound : r.chance(0.5) ? bushFlower : fern)(r, S, id),
  shrub: (r, S, id) => (r.chance(0.5) ? bushRound : r.chance(0.6) ? hedge : spiky)(r, S, id),
  "flowering-bush": bushFlower, hedge, fern, "spiky-plant": spiky,
  "flower-bed": flowerBed, wildflowers, sunflowers, "tall-grass": grassClump, "grass-tuft": grassTuft,
  rock: rockGen([1, 1]), rocks: rockGen([2, 4]), boulder: rockGen([1, 2]),
  fence: fenceGen([["rail", 2], ["picket", 2], ["plank", 1], ["wattle", 1]]), "picket-fence": fenceGen([["picket", 1]]),
  "bamboo-fence": fenceGen([["bambooLattice", 3], ["wattle", 1]]), "stone-fence": fenceGen([["stone", 1]]),
  wall: fenceGen([["brick", 2], ["stone", 2]]), "iron-fence": fenceGen([["iron", 1]]), "wooden-fence": fenceGen([["rail", 1], ["plank", 1]]),
};
export function drawFlora(kind: string, v: number, S: Size): React.ReactNode {
  const r = rng(v * 3313 + 101);
  return FLORA_KINDS[kind]!(r, S, clipId("flora", kind, v));
}
