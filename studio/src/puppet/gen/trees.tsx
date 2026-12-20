/** Generated trees: a grown skeleton (trunk that forks into branches) under a crown painted like the reference frames
 *  (one leafy silhouette, shadow underside, sunlit top, clump lines, leaf marks). About twenty species; each seed gives
 *  its own trunk lean, forks, crown shape, size and colour. (0,0) = foot of the trunk, −y = up, prop units. */
import React from "react";
import { leafyPath, unionOutline } from "../sets/kit";
import { INK, PAL, Rnd, Shaded, clipId, dark, jitter, light, mix, rng, shade, smooth, ticks } from "./core";

const SW = 7;
type Circle = readonly [number, number, number];
type Seg = { x0: number; y0: number; x1: number; y1: number; cx: number; cy: number; w0: number; w1: number; depth: number };
type Tip = { x: number; y: number; len: number; ang: number };
type GrowOpts = { split: [number, number]; spread: number; decay: number; thin: number; bend: number; up: number };

/** grow a branching skeleton from (x, y) toward `ang` (radians from straight up) */
function grow(r: Rnd, x: number, y: number, ang: number, len: number, w: number, depth: number, o: GrowOpts, segs: Seg[], tips: Tip[]) {
  const x1 = x + Math.sin(ang) * len, y1 = y - Math.cos(ang) * len;
  const bend = r.range(-o.bend, o.bend) * len;
  const cx = (x + x1) / 2 + Math.cos(ang) * bend, cy = (y + y1) / 2 + Math.sin(ang) * bend;
  const w1 = w * o.thin;
  segs.push({ x0: x, y0: y, x1, y1, cx, cy, w0: w, w1, depth });
  if (depth <= 0) { tips.push({ x: x1, y: y1, len, ang }); return; }
  const n = r.int(o.split[0], o.split[1]);
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) - 0.5;
    // branches lean back toward vertical (o.up), so crowns grow up rather than sideways forever
    const a = (ang * (1 - o.up)) + u * o.spread * 2 + r.range(-0.18, 0.18);
    grow(r, x1, y1, a, len * o.decay * r.range(0.8, 1.15), w1 * r.range(0.8, 1), depth - 1, o, segs, tips);
  }
}
/** a tapered limb along a quadratic curve */
function limb(s: Seg, extra = 0): string {
  const qx = (u: number) => (1 - u) ** 2 * s.x0 + 2 * (1 - u) * u * s.cx + u * u * s.x1;
  const qy = (u: number) => (1 - u) ** 2 * s.y0 + 2 * (1 - u) * u * s.cy + u * u * s.y1;
  const pts = [0, 0.25, 0.5, 0.75, 1].map((u) => {
    const dx = 2 * (1 - u) * (s.cx - s.x0) + 2 * u * (s.x1 - s.cx), dy = 2 * (1 - u) * (s.cy - s.y0) + 2 * u * (s.y1 - s.cy);
    const l = Math.hypot(dx, dy) || 1, w = (s.w0 + (s.w1 - s.w0) * u) / 2 + extra;
    return { x: qx(u), y: qy(u), nx: -dy / l, ny: dx / l, w };
  });
  const L = pts.map((p) => [p.x + p.nx * p.w, p.y + p.ny * p.w] as const), R = pts.map((p) => [p.x - p.nx * p.w, p.y - p.ny * p.w] as const).reverse();
  return smooth([...L, ...R], true, 0.35);
}
/** the shaded half of a limb (the side away from the light) */
function limbShade(s: Seg): string {
  const half = { ...s, w0: s.w0 * 0.5, w1: s.w1 * 0.5 };
  const off = s.w0 * 0.25;
  return limb({ ...half, x0: s.x0 + off, x1: s.x1 + off * (s.w1 / s.w0), cx: s.cx + off * 0.7 });
}
/** trunk + branches: ink silhouette first, then the colour, so forks merge into one drawn shape */
const Wood: React.FC<{ segs: Seg[]; bark: string; r: Rnd; sw?: number; marks?: boolean; flare?: boolean }> = ({ segs, bark, r, sw = SW, marks = true, flare = true }) => {
  const t0 = segs[0]!;
  const roots = flare ? `M ${t0.x0 - t0.w0 * 0.9} ${t0.y0} Q ${t0.x0 - t0.w0 * 0.45} ${t0.y0 - t0.w0 * 0.25} ${t0.x0 - t0.w0 * 0.42} ${t0.y0 - t0.w0 * 1.1} L ${t0.x0 + t0.w0 * 0.42} ${t0.y0 - t0.w0 * 1.1} Q ${t0.x0 + t0.w0 * 0.45} ${t0.y0 - t0.w0 * 0.25} ${t0.x0 + t0.w0 * 0.95} ${t0.y0} Z` : "";
  return (
    <g>
      {segs.map((s, i) => <path key={`o${i}`} d={limb(s)} fill={INK} stroke={INK} strokeWidth={sw * 2} strokeLinejoin="round" />)}
      {roots && <path d={roots} fill={INK} stroke={INK} strokeWidth={sw * 2} strokeLinejoin="round" />}
      {segs.map((s, i) => <path key={`f${i}`} d={limb(s)} fill={bark} />)}
      {roots && <path d={roots} fill={bark} />}
      {segs.filter((s) => s.w0 > 14).map((s, i) => <path key={`s${i}`} d={limbShade(s)} fill={dark(bark, 0.28)} />)}
      {marks && segs.filter((s) => s.w0 > 34).map((s, i) => {
        const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0), ang = Math.atan2(s.y1 - s.y0, s.x1 - s.x0);
        return <path key={`m${i}`} d={ticks(r, Math.max(2, Math.round(len / 90)), Math.min(s.x0, s.x1) - s.w0 * 0.2, Math.min(s.y0, s.y1), Math.abs(s.x1 - s.x0) + s.w0 * 0.4, Math.abs(s.y1 - s.y0), Math.min(40, s.w0 * 0.6), ang, 0.4)}
          fill="none" stroke={dark(bark, 0.45)} strokeWidth={3.5} strokeLinecap="round" opacity={0.8} />;
      })}
    </g>
  );
};

/** scalloped arc along the lower half of a circle (the line between two leaf clumps) */
function clumpLine(c: Circle, r: Rnd): string {
  const [x, y, rad] = c, a0 = r.range(0.05, 0.3) * Math.PI, a1 = r.range(0.7, 0.95) * Math.PI;
  const n = Math.max(3, Math.round((rad * (a1 - a0)) / 38));
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = a0 + ((a1 - a0) * i) / n, px = x + Math.cos(a) * rad * 0.92, py = y + Math.sin(a) * rad * 0.92;
    if (i === 0) d = `M ${px.toFixed(1)} ${py.toFixed(1)}`;
    else {
      const am = a0 + ((a1 - a0) * (i - 0.5)) / n, b = rad * 1.04;
      d += ` Q ${(x + Math.cos(am) * b).toFixed(1)} ${(y + Math.sin(am) * b).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`;
    }
  }
  return d;
}

/** A leafy crown: one silhouette, darker underside, sunlit upper-left, a small bright top, clump lines, leaf marks,
 *  optional dots (fruit, flowers), patches (flower masses inside the crown) and branch glimpses. */
export const Crown: React.FC<{ bs: readonly Circle[]; color: string; id: string; r: Rnd; sw?: number; bulge?: number; dots?: { c: string; n: number; size: number }[]; lines?: number; twigs?: string; step?: number; patches?: { c: string; bs: readonly Circle[] } }> =
  ({ bs, color, id, r, sw = SW, bulge = 0.45, dots = [], lines = 0.7, twigs, step = 34, patches }) => {
    if (!bs.length) return null;
    const out = leafyPath(unionOutline(bs, step), bulge);
    const W = Math.max(...bs.map((b) => b[0] + b[2])) - Math.min(...bs.map((b) => b[0] - b[2]));
    const H = Math.max(...bs.map((b) => b[1] + b[2])) - Math.min(...bs.map((b) => b[1] - b[2]));
    const top = Math.min(...bs.map((b) => b[1] - b[2]));
    const lit = leafyPath(unionOutline(bs.map(([x, y, q]) => [x - 0.05 * W, y - 0.1 * H, q * 0.82] as const), step), bulge + 0.05);
    const order = [...bs].sort((a, b) => a[1] - b[1]);
    const topk = order.slice(0, Math.max(2, Math.round(order.length * 0.35)));
    const bright = leafyPath(unionOutline(topk.map(([x, y, q]) => [x - 0.22 * q, y - 0.26 * q, q * 0.5] as const), 26), 0.55);
    const inner = order.filter((_, i) => i > 0 && r() < lines);
    const marks: string[] = [];
    for (const [x, y, q] of bs) for (let k = 0; k < 2; k++) {
      const mx = x + r.range(-0.55, 0.55) * q, my = y + r.range(-0.35, 0.55) * q, l = r.range(10, 16);
      marks.push(`M ${(mx - l).toFixed(1)} ${my.toFixed(1)} q ${l.toFixed(1)} ${(l * 0.9).toFixed(1)} ${(2 * l).toFixed(1)} 0`);
    }
    return (
      <g>
        <defs><clipPath id={id}><path d={out} /></clipPath></defs>
        <path d={out} fill={dark(color, 0.26)} />
        <g clipPath={`url(#${id})`}>
          <path d={lit} fill={color} />
          <path d={bright} fill={light(color, 0.13)} />
          {twigs && <path d={twigs} fill="none" stroke={mix(INK, dark(color, 0.5), 0.3)} strokeWidth={sw * 0.8} strokeLinecap="round" />}
          {patches && patches.bs.map(([x, y, q], i) => { const m: Circle[] = [[x, y, q * 0.55], [x + q * 0.5, y + q * 0.15, q * 0.42], [x - q * 0.45, y + q * 0.2, q * 0.4]];
            return <g key={`p${i}`}>
            <path d={leafyPath(unionOutline(m, 16), 0.7)} fill={dark(patches.c, 0.18)} stroke={INK} strokeWidth={sw * 0.45} />
            <path d={leafyPath(unionOutline(m.map(([a, b, c]) => [a - c * 0.15, b - c * 0.22, c * 0.72] as const), 14), 0.7)} fill={patches.c} />
            <path d={leafyPath(unionOutline([[x - q * 0.2, y - q * 0.25, q * 0.25]], 12), 0.7)} fill={light(patches.c, 0.25)} /></g>; })}
          {inner.map((c, i) => <path key={`c${i}`} d={clumpLine(c, r)} fill="none" stroke={INK} strokeWidth={sw * 0.5} strokeLinecap="round" opacity={0.7} />)}
          <path d={marks.join(" ")} fill="none" stroke={mix(dark(color, 0.55), INK, 0.3)} strokeWidth={3.2} strokeLinecap="round" opacity={0.5} />
          {dots.map((dt, k) => <g key={`d${k}`}>{Array.from({ length: dt.n }, (_, i) => {
            const b = bs[Math.floor(r() * bs.length)]!, a = r() * Math.PI * 2, rr = Math.sqrt(r()) * b[2] * 0.85;
            const x = b[0] + Math.cos(a) * rr, y = b[1] + Math.sin(a) * rr, s = dt.size * r.range(0.75, 1.2);
            const lift = (y - top) / H;  // fruit / flowers in the shade are darker
            return <circle key={i} cx={x} cy={y} r={s} fill={lift > 0.6 ? dark(dt.c, 0.18) : dt.c} stroke={INK} strokeWidth={Math.min(3.5, s * 0.35)} />;
          })}</g>)}
        </g>
        <path d={out} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      </g>
    );
  };

/** clumps filling an elliptic envelope (centre cx, cy; radii rx, ry): a ring of clumps near the edge + a few inside;
 *  the underside is flatter, one or two clumps swell so no two crowns share a silhouette */
export function envelope(r: Rnd, cx: number, cy: number, rx: number, ry: number, rad: number, inner = 3): Circle[] {
  const per = Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 2;
  const m = Math.max(5, Math.round(per / (rad * 1.25)));
  const bs: Circle[] = [];
  const ph = r() * Math.PI * 2;
  for (let i = 0; i < m; i++) {
    const a = ph + (2 * Math.PI * i) / m + r.range(-0.15, 0.15), d = r.range(0.6, 0.78);
    let x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, q = rad * r.range(0.78, 1.12);
    if (Math.sin(a) > 0.35) { y = cy + ry * r.range(0.42, 0.55); q *= 0.85; }
    bs.push([x, y, q]);
  }
  for (let i = 0; i < inner; i++) bs.push([cx + r.range(-0.4, 0.4) * rx, cy + r.range(-0.35, 0.25) * ry, rad * r.range(0.9, 1.15)]);
  for (let k = 0; k < r.int(1, 2); k++) { const i = r.int(0, m - 1), b = bs[i]!; if (b[1] < cy) bs[i] = [b[0] * 1.05, b[1] - rad * 0.15, b[2] * 1.3]; }
  return bs;
}
/** limbs from the trunk top into the crown (toward points inside the envelope) */
function limbsInto(r: Rnd, x0: number, y0: number, w: number, cx: number, cy: number, rx: number, ry: number, n: number, segs: Seg[]) {
  for (let i = 0; i < n; i++) {
    const u = n === 1 ? 0 : i / (n - 1) - 0.5;
    const tx = cx + u * rx * r.range(1.0, 1.35), ty = cy + r.range(-0.25, 0.3) * ry;
    const cxp = (x0 + tx) / 2 + r.range(-0.15, 0.15) * rx, cyp = (y0 + ty) / 2 + r.range(0, 0.2) * ry;
    segs.push({ x0, y0, x1: tx, y1: ty, cx: cxp, cy: cyp, w0: w * r.range(0.55, 0.75), w1: w * 0.22, depth: 1 });
    if (r.chance(0.6)) {
      const sx = (x0 + tx) / 2, sy = (y0 + ty) / 2, ex = sx + r.range(-0.35, 0.35) * rx, ey = sy - r.range(0.2, 0.45) * ry;
      segs.push({ x0: sx, y0: sy, x1: ex, y1: ey, cx: (sx + ex) / 2 + r.range(-20, 20), cy: (sy + ey) / 2, w0: w * 0.3, w1: w * 0.12, depth: 0 });
    }
  }
}
const twigsOf = (segs: Seg[]) => segs.filter((s) => s.depth <= 1).map((s) => `M ${s.x0.toFixed(1)} ${s.y0.toFixed(1)} Q ${s.cx.toFixed(1)} ${s.cy.toFixed(1)} ${s.x1.toFixed(1)} ${s.y1.toFixed(1)}`).join(" ");

// ── species ───────────────────────────────────────────────────────────────
type Size = { w: number; h: number };
type Gen = (r: Rnd, S: Size, id: string) => React.ReactNode;

/** clumps around the branch tips (+ fillers so the crown is one mass) */
function crownAt(r: Rnd, tips: Tip[], rad: number, fill = 0.5): Circle[] {
  const bs: Circle[] = tips.map((t) => [t.x + Math.sin(t.ang) * rad * 0.25, t.y - rad * 0.2, rad * r.range(0.75, 1.1)] as const);
  const cx = bs.reduce((s, b) => s + b[0], 0) / bs.length, cy = bs.reduce((s, b) => s + b[1], 0) / bs.length;
  const extra = Math.round(bs.length * fill);
  for (let i = 0; i < extra; i++) {
    const b = bs[Math.floor(r() * bs.length)]!;
    bs.push([(b[0] + cx) / 2 + r.range(-0.3, 0.3) * rad, (b[1] + cy) / 2 + r.range(-0.3, 0.2) * rad, rad * r.range(0.8, 1.05)]);
  }
  return bs;
}
/** keep a crown inside the piece's box (scale about the foot) */
function fit(bs: Circle[], S: Size, top: number): Circle[] {
  const minY = Math.min(...bs.map((b) => b[1] - b[2])), maxX = Math.max(...bs.map((b) => Math.abs(b[0]) + b[2]));
  const ky = minY < -S.h ? (S.h - top) / (-minY - top) : 1, kx = maxX > S.w / 2 ? S.w / 2 / maxX : 1;
  const k = Math.min(1, kx);
  return bs.map(([x, y, q]) => [x * k, -top + (y + top) * ky, q * Math.min(k, ky)] as const);
}
const leafOf = (r: Rnd, autumn = 0.07) => jitter(r.chance(autumn) ? r.pick(PAL.autumn) : r.chance(0.25) ? r.pick(PAL.leafWarm) : r.pick(PAL.leaf), r, 0.05);

type Shape = "round" | "oval" | "wide" | "umbrella";
/** the crown envelope of a broadleaf tree inside a box */
function crownBox(r: Rnd, shape: Shape, S: Size) {
  const H = S.h * r.range(0.88, 1.0), W = S.w * r.range(0.86, 1.0);
  const rx = shape === "oval" ? W * 0.3 : shape === "round" ? W * 0.42 : W * 0.47;
  const ry = shape === "oval" ? H * r.range(0.32, 0.38) : shape === "round" ? Math.min(rx * r.range(0.85, 1.0), H * 0.4) : shape === "wide" ? rx * r.range(0.58, 0.7) : rx * r.range(0.34, 0.42);
  const cx = r.range(-0.05, 0.05) * W, cy = -H + ry * 1.05;
  const rad = Math.min(rx, ry) * (shape === "umbrella" ? 0.62 : 0.5);
  return { H, W, rx, ry, cx, cy, rad };
}
/** broadleaf shade tree: round, oval, wide or umbrella crowns; single, leaning or twin trunk */
const broad = (shape: Shape, over?: { leaf?: string; dots?: { c: string; n: number; size: number }[]; twigs?: boolean; patches?: string }): Gen => (r, S, id) => {
  const bark = jitter(r.pick(PAL.bark), r), leaf = over?.leaf ?? leafOf(r);
  const { rx, ry, cx, cy, rad } = crownBox(r, shape, S);
  const bs = envelope(r, cx, cy, rx, ry, rad, shape === "umbrella" ? 2 : 3);
  const tw = S.w * r.range(0.07, 0.095) * (shape === "oval" ? 0.85 : 1);
  const bottom = cy + ry * 0.55, forkY = bottom * r.range(0.62, 0.85);
  const segs: Seg[] = [];
  const twin = shape !== "oval" && r.chance(0.18);
  const lean = r.range(-0.12, 0.12) * S.w;
  if (twin) {
    for (const sd of [-1, 1]) segs.push({ x0: sd * tw * 0.3, y0: 0, x1: cx + sd * rx * 0.28, y1: forkY, cx: sd * tw * 0.2 + lean * 0.5, cy: forkY * 0.5, w0: tw * 0.75, w1: tw * 0.45, depth: 2 });
    for (const sd of [-1, 1]) limbsInto(r, cx + sd * rx * 0.28, forkY, tw * 0.5, cx + sd * rx * 0.3, cy, rx * 0.6, ry, 2, segs);
  } else {
    segs.push({ x0: 0, y0: 0, x1: cx + lean * 0.3, y1: forkY, cx: lean, cy: forkY * 0.5, w0: tw, w1: tw * 0.72, depth: 2 });
    limbsInto(r, cx + lean * 0.3, forkY, tw * 0.75, cx, cy, rx * 0.75, ry, r.int(2, shape === "umbrella" ? 4 : 3), segs);
  }
  const patches = over?.patches ? { c: over.patches, bs: [...bs, ...bs].filter((b) => b[1] < cy + ry * 0.3 && r() < 0.6).map(([x, y, q]) => [x + r.range(-0.5, 0.5) * q, y + r.range(-0.4, 0.3) * q, q * r.range(0.6, 0.85)] as const) } : undefined;
  return <g><Wood segs={segs} bark={bark} r={r} /><Crown bs={bs} color={leaf} id={id} r={r} dots={over?.dots} twigs={over?.twigs ? twigsOf(segs) : undefined} patches={patches} /></g>;
};

const fruit = (cols: string[]): Gen => (r, S, id) => broad(r.pick(["round", "wide"] as const), { dots: [{ c: jitter(r.pick(cols), r, 0.05), n: r.int(10, 18), size: S.w * 0.022 }] })(r, S, id);

/** flowering tree: twiggy dark branches, a light crown of blossom clumps with a little green */
const blossom = (cols: string[], leafy = 0.25): Gen => (r, S, id) => {
  const bark = jitter(r.pick(["#5A4640", "#4E3E3A", "#6A5048"]), r), col = jitter(r.pick(cols), r, 0.04);
  const { rx, ry, cx, cy, rad } = crownBox(r, r.pick(["round", "wide"] as const), S);
  const bs = envelope(r, cx, cy, rx, ry * 0.9, rad * 0.8, 2).filter(() => r() < 0.85);
  const segs: Seg[] = [];
  const forkY = cy + ry * 0.55, tw = S.w * 0.065, lean = r.range(-0.15, 0.15) * S.w;
  segs.push({ x0: 0, y0: 0, x1: cx + lean * 0.4, y1: forkY, cx: lean, cy: forkY * 0.5, w0: tw, w1: tw * 0.7, depth: 2 });
  limbsInto(r, cx + lean * 0.4, forkY, tw * 0.7, cx, cy, rx * 0.85, ry, r.int(3, 4), segs);
  return <g><Wood segs={segs} bark={bark} r={r} marks={false} />
    <Crown bs={bs} color={col} id={id} r={r} bulge={0.6} step={24} lines={0.45} twigs={twigsOf(segs)}
      dots={[{ c: light(col, 0.35), n: 24, size: 9 }, { c: dark(col, 0.22), n: 12, size: 7 }, ...(leafy > 0 ? [{ c: r.pick(PAL.leaf), n: Math.round(30 * leafy), size: 8 }] : [])]} /></g>;
};

/** phượng / bằng lăng: umbrella crown, green, covered in masses of flowers */
const showy = (cols: string[]): Gen => (r, S, id) => broad(r.pick(["umbrella", "wide"] as const), { leaf: jitter(r.pick(PAL.leaf), r, 0.04), patches: jitter(r.pick(cols), r, 0.04) })(r, S, id);

/** conifer: stacked jagged tiers */
const conifer: Gen = (r, S, id) => {
  const col = jitter(r.pick(["#5E7E5A", "#4E7058", "#6A8A60", "#587A62"]), r), bark = jitter(r.pick(PAL.bark), r);
  const H = S.h * r.range(0.85, 1), W = S.w * r.range(0.72, 0.95), n = r.int(4, 6), trunkH = H * 0.16;
  const tiers: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1.35) / n;
    const yb = -trunkH - (H - trunkH) * u0 * 0.92, yt = -trunkH - (H - trunkH) * Math.min(1, u1);
    const half = (W / 2) * (1 - u0 * 0.8) * r.range(0.92, 1.05);
    const teeth = Math.max(3, Math.round(half / 55));
    const pts: (readonly [number, number])[] = [[r.range(-8, 8), yt]];
    pts.push([half * 0.45, yt + (yb - yt) * 0.5 + r.range(-10, 10)]);
    for (let k = 0; k <= teeth * 2; k++) {
      const x = half - (2 * half * k) / (teeth * 2), drop = k % 2 === 0 ? r.range(14, 30) : -r.range(4, 14);
      pts.push([x, yb + drop]);
    }
    pts.push([-half * 0.45, yt + (yb - yt) * 0.5 + r.range(-10, 10)]);
    const d = "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ") + " Z";
    tiers.push(<Shaded key={i} d={d} fill={shade(col, 1 + 0.04 * i)} id={`${id}t${i}`} off={W * 0.06} k={0.25} />);
  }
  return <g><path d={`M -${W * 0.05} 0 L -${W * 0.035} ${-trunkH - 30} L ${W * 0.035} ${-trunkH - 30} L ${W * 0.05} 0 Z`} fill={bark} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />{tiers}</g>;
};

/** thông (Vietnamese / Japanese pine): leaning crooked trunk, flat pads of needles */
const padPine: Gen = (r, S, id) => {
  const bark = jitter(r.pick(["#7A5A48", "#6E5446", "#86604A"]), r), col = jitter(r.pick(["#5E7A56", "#6A845A", "#55745A"]), r);
  const segs: Seg[] = [], tips: Tip[] = [];
  const lean = r.pick([-1, 1]) * r.range(0.08, 0.25);
  grow(r, 0, 0, lean, S.h * 0.36, S.w * 0.075, 2, { split: [2, 3], spread: 0.7, decay: 0.55, thin: 0.6, bend: 0.25, up: 0.05 }, segs, tips);
  const pads = tips.map((t, i) => {
    const w = S.w * r.range(0.26, 0.36), x = t.x, y = Math.max(t.y, -S.h * 0.88);
    const bs: Circle[] = Array.from({ length: 4 }, (_, k) => [x + (k - 1.5) * w * 0.4, y + r.range(-8, 8), w * 0.32] as const);
    return <g key={i} transform={`translate(0 ${y * 0.45}) scale(1 0.55)`}><Crown bs={bs} color={shade(col, r.range(0.95, 1.08))} id={`${id}p${i}`} r={r} bulge={0.35} step={22} lines={0.3} /></g>;
  });
  return <g><Wood segs={segs} bark={bark} r={r} />{pads}</g>;
};

/** cypress / poplar: a tall flame of foliage */
const column: Gen = (r, S, id) => {
  const col = jitter(r.pick(["#5E7E52", "#6A8A58", "#587852"]), r), H = S.h * r.range(0.85, 1), W = S.w * r.range(0.32, 0.45);
  const bs: Circle[] = [];
  const n = 7;
  for (let i = 0; i < n; i++) { const u = i / (n - 1); bs.push([r.range(-0.08, 0.08) * W, -H * (0.12 + 0.78 * u), (W / 2) * (0.55 + 0.5 * Math.sin(Math.PI * (0.25 + 0.7 * (1 - u)))) * r.range(0.9, 1.05)]); }
  const bark = jitter(r.pick(PAL.bark), r);
  return <g><path d={`M -14 0 L -10 ${-H * 0.2} L 10 ${-H * 0.2} L 14 0 Z`} fill={bark} stroke={INK} strokeWidth={SW} /><Crown bs={bs} color={col} id={id} r={r} bulge={0.5} step={28} lines={0.6} /></g>;
};

/** weeping willow: a dome and curtains of hanging foliage */
const willow: Gen = (r, S, id) => {
  const col = jitter(r.pick(["#8EA868", "#9AAE6A", "#86A262"]), r), bark = jitter(r.pick(PAL.bark), r);
  const { rx, ry, cx, cy, rad } = crownBox(r, "wide", S);
  const segs: Seg[] = [];
  const forkY = cy + ry * 0.5, tw = S.w * 0.075;
  segs.push({ x0: 0, y0: 0, x1: cx, y1: forkY, cx: r.range(-30, 30), cy: forkY * 0.5, w0: tw, w1: tw * 0.7, depth: 2 });
  limbsInto(r, cx, forkY, tw * 0.7, cx, cy, rx * 0.7, ry, 3, segs);
  const dome = envelope(r, cx, cy, rx * 0.85, ry * 0.8, rad * 0.85, 2);
  // hanging strands: long thin wavy leaf strings, a darker set behind the dome and a lighter set in front
  const n = r.int(26, 34);
  const strands = Array.from({ length: n }, (_, i) => {
    const u = r.range(-0.5, 0.5), x0 = cx + u * rx * 1.75, y0 = cy + ry * 0.05 - Math.cos(u * Math.PI) * ry * 0.35;
    const len = S.h * r.range(0.25, 0.5) * (1 - Math.abs(u) * 0.4), sw2 = r.range(-18, 18);
    const d = `M ${x0.toFixed(1)} ${y0.toFixed(1)} C ${(x0 + sw2).toFixed(1)} ${(y0 + len * 0.35).toFixed(1)} ${(x0 - sw2 + u * 30).toFixed(1)} ${(y0 + len * 0.7).toFixed(1)} ${(x0 + u * 50).toFixed(1)} ${(y0 + len).toFixed(1)}`;
    return { d, back: i % 2 === 0, w: r.range(9, 14) };
  });
  const S2 = (front: boolean) => strands.filter((t) => t.back !== front).map((t, i) => <g key={i}>
    <path d={t.d} fill="none" stroke={INK} strokeWidth={t.w + 7} strokeLinecap="round" />
    <path d={t.d} fill="none" stroke={front ? (i % 2 ? col : light(col, 0.1)) : dark(col, 0.22)} strokeWidth={t.w} strokeLinecap="round" strokeDasharray={`${t.w * 2.2} ${t.w * 0.5}`} /></g>);
  return <g><Wood segs={segs} bark={bark} r={r} />{S2(false)}<Crown bs={dome} color={col} id={id} r={r} bulge={0.55} />{S2(true)}</g>;
};

/** palm frond: a broad feather-shaped leaf that arches out and droops, cut into leaflets by ink lines */
function frond(r: Rnd, x: number, y: number, ang: number, len: number, wid: number, col: string, droop: number): React.ReactNode {
  const side = Math.cos(ang), lift = Math.sin(ang);
  const ex = x + side * len, ey = y - lift * len * 0.35 + droop * len * (0.6 + 0.6 * Math.abs(side));
  const cx = x + side * len * 0.5, cy = y - len * (0.2 + 0.45 * lift);
  const P = (u: number) => [(1 - u) ** 2 * x + 2 * (1 - u) * u * cx + u * u * ex, (1 - u) ** 2 * y + 2 * (1 - u) * u * cy + u * u * ey] as const;
  const N = (u: number) => { const dx = 2 * (1 - u) * (cx - x) + 2 * u * (ex - cx), dy = 2 * (1 - u) * (cy - y) + 2 * u * (ey - cy), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] as const; };
  const n = 10, A: (readonly [number, number])[] = [], B: (readonly [number, number])[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, [px, py] = P(u), [nx, ny] = N(u), w = wid * Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.92)) ** 0.7;
    // leaflets hang: the lower side is longer
    const j = i % 2 ? 0.86 : 1;
    A.push([px + nx * w * 0.75 * j, py + ny * w * 0.75 * j + w * 0.25]); B.push([px - nx * w * j, py - ny * w * j + w * 0.4]);
  }
  const d = smooth([...A, ...[...B].reverse()], true, 0.4);
  const cuts = Array.from({ length: 9 }, (_, i) => { const u = 0.12 + i * 0.09, [px, py] = P(u), [nx, ny] = N(u), w = wid * Math.sin(Math.PI * u) ** 0.7, sd = i % 2 ? 1 : -1;
    return `M ${px.toFixed(1)} ${py.toFixed(1)} L ${(px + sd * nx * w * 0.9 + w * 0.25).toFixed(1)} ${(py + sd * ny * w * 0.9 + w * 0.35).toFixed(1)}`; }).join(" ");
  return <g><path d={d} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={cuts} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" opacity={0.8} />
    <path d={`M ${x} ${y} Q ${cx} ${cy} ${ex} ${ey}`} fill="none" stroke={dark(col, 0.4)} strokeWidth={4.5} strokeLinecap="round" /></g>;
}
/** coconut / fan palm: curved ringed trunk, crown of fronds */
const palm = (kind: "coconut" | "areca"): Gen => (r, S) => {
  const col = jitter(r.pick(["#7E9A58", "#8AA45E", "#6E8E52", "#94A862"]), r), trunkC = jitter(r.pick(["#9A8468", "#8E7A62", "#A68E6E"]), r);
  const H = S.h * r.range(0.85, 1), lean = kind === "areca" ? r.range(-0.03, 0.03) : r.pick([-1, 1]) * r.range(0.05, 0.22);
  const topX = Math.sin(lean) * H * 0.9 * (kind === "areca" ? 1 : 1.6), topY = -H * 0.8;
  const cx = topX * (kind === "areca" ? 0.5 : 0.1), cy = topY * 0.5;
  const w0 = kind === "areca" ? 26 : 46, w1 = kind === "areca" ? 20 : 30;
  const seg: Seg = { x0: 0, y0: 0, x1: topX, y1: topY, cx, cy, w0, w1, depth: 0 };
  const rings = Array.from({ length: 16 }, (_, i) => { const u = (i + 0.5) / 16, x = (1 - u) ** 2 * 0 + 2 * (1 - u) * u * cx + u * u * topX, y = 2 * (1 - u) * u * cy + u * u * topY, w = (w0 + (w1 - w0) * u) / 2;
    return `M ${(x - w).toFixed(1)} ${(y + 4).toFixed(1)} Q ${x.toFixed(1)} ${(y - 6).toFixed(1)} ${(x + w).toFixed(1)} ${(y + 4).toFixed(1)}`; }).join(" ");
  const n = kind === "areca" ? r.int(6, 7) : r.int(7, 9);
  const fr = Array.from({ length: n }, (_, i) => {
    const a = Math.PI * (-0.08 + 1.16 * (i / (n - 1))) + r.range(-0.08, 0.08), len = S.w * r.range(0.42, 0.56) * (kind === "areca" ? 0.75 : 1);
    return { a, len, back: i % 2 === 1 };
  });
  const order = [...fr.filter((f) => f.back), ...fr.filter((f) => !f.back)];
  return (
    <g>
      <path d={limb(seg)} fill={INK} stroke={INK} strokeWidth={SW * 2} strokeLinejoin="round" />
      <path d={limb(seg)} fill={trunkC} /><path d={limbShade(seg)} fill={dark(trunkC, 0.25)} />
      <path d={rings} fill="none" stroke={dark(trunkC, 0.5)} strokeWidth={3.5} strokeLinecap="round" />
      {kind === "areca" && <path d={`M ${topX - w1 * 0.6} ${topY + 70} L ${topX - w1 * 0.5} ${topY} L ${topX + w1 * 0.5} ${topY} L ${topX + w1 * 0.6} ${topY + 70} Z`} fill="#8AA860" stroke={INK} strokeWidth={5} />}
      {order.map((f, i) => <g key={i}>{frond(r, topX, topY, f.a, f.len, kind === "areca" ? 40 : 52, f.back ? dark(col, 0.18) : shade(col, r.range(0.98, 1.08)), r.range(0.12, 0.35))}</g>)}
      {kind === "coconut" && [[-16, 14], [14, 18], [0, 30], [-26, 30]].slice(0, r.int(2, 4)).map(([dx, dy], i) => <circle key={`n${i}`} cx={topX + dx!} cy={topY + dy!} r={19} fill={r.pick(["#8A7A3E", "#7A6A3A", "#9AA04A"])} stroke={INK} strokeWidth={4.5} />)}
    </g>
  );
};

/** banana: soft trunk, big paddle leaves with tears, one dry leaf hanging */
const banana: Gen = (r, S) => {
  const col = jitter(r.pick(["#8EAE5E", "#9AB466", "#82A458"]), r), stem = jitter("#A8AE6A", r);
  const H = S.h * r.range(0.82, 1), top = -H * 0.42;
  const nl = r.int(5, 7);
  const leaves = Array.from({ length: nl }, (_, i) => ({ ang: Math.PI * (i % 2 ? 0.12 + 0.36 * (i / nl) : 0.88 - 0.36 * (i / nl)) + r.range(-0.06, 0.06), len: S.h * r.range(0.42, 0.56), dry: i === 0 && r.chance(0.6) }));
  const leaf = (ang: number, len: number, c: string, dry: boolean, i: number) => {
    const x0 = 0, y0 = top, side = Math.cos(ang) >= 0 ? 1 : -1, steep = Math.abs(Math.sin(ang));
    // centre line: rises, arches, the tip droops; a dry leaf hangs down along the trunk
    const cx = x0 + side * len * (dry ? 0.15 : 0.35 + 0.15 * (1 - steep)), cy = y0 - len * (dry ? 0.05 : 0.45 + 0.4 * steep);
    const ex = x0 + side * len * (dry ? 0.25 : 0.75 + 0.2 * (1 - steep)), ey = dry ? y0 + len * 0.55 : y0 - len * (0.55 * steep - 0.05);
    const P = (u: number) => [(1 - u) ** 2 * x0 + 2 * (1 - u) * u * cx + u * u * ex, (1 - u) ** 2 * y0 + 2 * (1 - u) * u * cy + u * u * ey] as const;
    const N = (u: number) => { const dx = 2 * (1 - u) * (cx - x0) + 2 * u * (ex - cx), dy = 2 * (1 - u) * (cy - y0) + 2 * u * (ey - cy), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l] as const; };
    const wid = len * 0.15, A: (readonly [number, number])[] = [], B: (readonly [number, number])[] = [];
    for (let k = 0; k <= 10; k++) { const u = k / 10, [px, py] = P(u), [nx, ny] = N(u), w = wid * Math.sin(Math.PI * Math.min(1, 0.05 + u * 0.95)) ** 0.55;
      A.push([px + nx * w, py + ny * w]); B.push([px - nx * w * 0.9, py - ny * w * 0.9]); }
    const d = smooth([...A, ...[...B].reverse()], true, 0.45);
    const tears = Array.from({ length: 4 }, () => { const u = r.range(0.3, 0.9), [px, py] = P(u), [nx, ny] = N(u), w = wid * Math.sin(Math.PI * u) ** 0.55, sd = r.chance(0.5) ? 1 : -0.9;
      return `M ${(px + nx * w * sd).toFixed(1)} ${(py + ny * w * sd).toFixed(1)} L ${(px + nx * w * sd * 0.15).toFixed(1)} ${(py + ny * w * sd * 0.15).toFixed(1)}`; }).join(" ");
    const veins = Array.from({ length: 6 }, (_, k) => { const u = 0.15 + k * 0.13, [px, py] = P(u), [nx, ny] = N(u), w = wid * Math.sin(Math.PI * u) ** 0.55 * 0.7;
      return `M ${px.toFixed(1)} ${py.toFixed(1)} l ${(nx * w).toFixed(1)} ${(ny * w + 10).toFixed(1)} M ${px.toFixed(1)} ${py.toFixed(1)} l ${(-nx * w).toFixed(1)} ${(-ny * w + 10).toFixed(1)}`; }).join(" ");
    return <g key={i}><path d={d} fill={c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={veins} fill="none" stroke={dark(c, 0.25)} strokeWidth={3} opacity={0.7} />
      <path d={`M ${x0} ${y0} Q ${cx} ${cy} ${ex} ${ey}`} fill="none" stroke={light(c, 0.25)} strokeWidth={5} />
      <path d={tears} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" /></g>;
  };
  return (
    <g>
      <path d={`M -34 0 Q -28 ${top * 0.5} -18 ${top} L 18 ${top} Q 28 ${top * 0.5} 34 0 Z`} fill={stem} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <path d={`M 4 -10 Q 10 ${top * 0.5} 6 ${top}`} fill="none" stroke={dark(stem, 0.35)} strokeWidth={4} />
      {leaves.map((l, i) => leaf(l.ang, l.len, l.dry ? "#A8925A" : i % 2 ? dark(col, 0.12) : col, l.dry, i))}
      {r.chance(0.5) && <g><path d={`M 8 ${top + 10} Q 60 ${top + 40} 60 ${top + 120}`} fill="none" stroke={INK} strokeWidth={6} /><ellipse cx={60} cy={top + 140} rx={18} ry={30} fill="#7A3E5A" stroke={INK} strokeWidth={4.5} />
        {[0, 1, 2].map((k) => <path key={k} d={`M ${20 + k * 10} ${top + 50 + k * 18} q 22 6 34 -8`} fill="none" stroke="#C9C060" strokeWidth={12} strokeLinecap="round" />)}</g>}
    </g>
  );
};

/** bamboo clump: arching culms with nodes, sprays of narrow leaves */
const bamboo: Gen = (r, S) => {
  const culm = jitter(r.pick(["#9AA85A", "#A8AA60", "#8EA05A", "#B2AE66"]), r), leafC = jitter(r.pick(["#7E9A58", "#8AA45E", "#748F54"]), r);
  const n = r.int(8, 13), H = S.h * r.range(0.66, 0.86);
  const stalks = Array.from({ length: n }, (_, i) => { const u = i / (n - 1) - 0.5; return { x0: u * S.w * 0.22 + r.range(-10, 10), h: H * r.range(0.7, 1) * (1 - Math.abs(u) * 0.35), lean: u * r.range(0.5, 0.9) + r.range(-0.1, 0.1), w: r.range(14, 22) }; });
  const node = (s: typeof stalks[number], u: number) => { const y = -s.h * u, x = s.x0 + Math.sin(s.lean) * s.h * u * u * 0.9; return [x, y] as const; };
  return (
    <g>
      {stalks.map((s, i) => {
        const pts = Array.from({ length: 9 }, (_, k) => node(s, k / 8));
        const d = "M " + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" L ");
        const nodes = pts.slice(1, -1).map(([x, y]) => `M ${(x - s.w * 0.7).toFixed(1)} ${y.toFixed(1)} L ${(x + s.w * 0.7).toFixed(1)} ${y.toFixed(1)}`).join(" ");
        const sprays = pts.slice(4).map(([x, y], k) => {
          const side = (k + i) % 2 ? 1 : -1;
          return Array.from({ length: 4 }, (_, j) => {
            const a = side * (0.6 + j * 0.28) + r.range(-0.1, 0.1), l = r.range(60, 95), w = l * 0.16;
            const ex = x + Math.sin(a) * l, ey = y + Math.cos(a) * l * 0.45 + l * 0.2;
            return `M ${x.toFixed(1)} ${y.toFixed(1)} Q ${((x + ex) / 2 - w).toFixed(1)} ${((y + ey) / 2 - w).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)} Q ${((x + ex) / 2 + w).toFixed(1)} ${((y + ey) / 2 + w).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)} Z`;
          }).join(" ");
        }).join(" ");
        return <g key={i}>
          <path d={d} fill="none" stroke={INK} strokeWidth={s.w + 9} strokeLinecap="round" strokeLinejoin="round" />
          <path d={d} fill="none" stroke={i % 3 === 0 ? dark(culm, 0.15) : culm} strokeWidth={s.w} strokeLinecap="round" strokeLinejoin="round" />
          <path d={nodes} fill="none" stroke={INK} strokeWidth={3.5} />
          <path d={sprays} fill={i % 2 ? leafC : dark(leafC, 0.15)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>;
      })}
    </g>
  );
};

/** cây đa: thick fluted trunk, aerial roots, very wide crown */
const banyan: Gen = (r, S, id) => {
  const bark = jitter(r.pick(["#7A6656", "#6E5E50", "#84705E"]), r), leaf = jitter(r.pick(["#5E7E50", "#6A8858", "#587850"]), r);
  const segs: Seg[] = [], tips: Tip[] = [];
  const th = S.h * 0.42;
  [-1, 0, 1].forEach((k) => segs.push({ x0: k * S.w * 0.07, y0: 0, x1: k * S.w * 0.03, y1: -th, cx: k * S.w * 0.06, cy: -th * 0.5, w0: S.w * 0.09, w1: S.w * 0.07, depth: 3 }));
  for (const a of [-1.1, -0.6, 0, 0.6, 1.1]) grow(r, a * S.w * 0.02, -th + 10, a, S.h * 0.22, S.w * 0.06, 1, { split: [2, 3], spread: 0.4, decay: 0.75, thin: 0.6, bend: 0.2, up: 0.1 }, segs, tips);
  let bs = crownAt(r, tips, S.w * 0.13, 0.5);
  bs = fit(bs.map(([x, y, q]) => [x * 1.2, y, q] as const), S, 0);
  const roots = Array.from({ length: r.int(6, 10) }, () => { const x = r.range(-0.42, 0.42) * S.w, y0 = -th - r.range(40, 160); return `M ${x.toFixed(1)} ${y0.toFixed(1)} Q ${(x + r.range(-20, 20)).toFixed(1)} ${(y0 * 0.5).toFixed(1)} ${(x + r.range(-14, 14)).toFixed(1)} ${(-r.range(0, 120)).toFixed(1)}`; }).join(" ");
  return <g><path d={roots} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d={roots} fill="none" stroke={bark} strokeWidth={4} strokeLinecap="round" />
    <Wood segs={segs} bark={bark} r={r} /><Crown bs={bs} color={leaf} id={id} r={r} /></g>;
};

/** birch: white trunk with dark marks, a light airy crown */
const birch: Gen = (r, S, id) => {
  const { rx, ry, cx, cy, rad } = crownBox(r, "oval", S);
  const segs: Seg[] = [];
  const forkY = cy + ry * 0.6, tw = S.w * 0.06;
  segs.push({ x0: 0, y0: 0, x1: cx, y1: forkY, cx: r.range(-20, 20), cy: forkY * 0.5, w0: tw, w1: tw * 0.7, depth: 2 });
  limbsInto(r, cx, forkY, tw * 0.7, cx, cy, rx * 0.7, ry, 2, segs);
  const leaf = jitter(r.pick(["#A8B060", "#9AAE62", "#C0B058"]), r);
  const bs = envelope(r, cx, cy, rx, ry, rad * 0.9, 2);
  const t = segs[0]!;
  const marks = Array.from({ length: 9 }, () => { const u = r.range(0.05, 0.95), y = t.y0 + (t.y1 - t.y0) * u, x = t.x0 + (t.x1 - t.x0) * u; return `M ${(x - t.w0 * 0.45).toFixed(1)} ${y.toFixed(1)} l ${r.range(10, 22).toFixed(1)} ${r.range(-3, 3).toFixed(1)}`; }).join(" ");
  return <g><Wood segs={segs} bark="#E6E0D2" r={r} marks={false} flare={false} /><path d={marks} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /><Crown bs={bs} color={leaf} id={id} r={r} bulge={0.55} step={26} /></g>;
};

/** bare dead tree */
const deadTree: Gen = (r, S) => {
  const segs: Seg[] = [], tips: Tip[] = [];
  grow(r, 0, 0, r.range(-0.15, 0.15), S.h * 0.32, S.w * 0.08, 4, { split: [2, 3], spread: 0.42, decay: 0.72, thin: 0.6, bend: 0.3, up: 0.25 }, segs, tips);
  return <Wood segs={segs} bark={jitter(r.pick(["#6E6258", "#7A6E62", "#5E544C"]), r)} r={r} />;
};

/** young tree on a stake */
const sapling: Gen = (r, S, id) => {
  const { rx, ry, cx, cy, rad } = crownBox(r, "round", S);
  const segs: Seg[] = [];
  const forkY = cy + ry * 0.55, tw = S.w * 0.05;
  segs.push({ x0: 0, y0: 0, x1: cx, y1: forkY, cx: 0, cy: forkY * 0.5, w0: tw, w1: tw * 0.7, depth: 2 });
  limbsInto(r, cx, forkY, tw * 0.7, cx, cy, rx * 0.6, ry, 2, segs);
  const bs = envelope(r, cx, cy - ry * 0.1, rx * 0.62, ry * 0.62, rad * 0.62, 2);
  return <g><path d={`M ${S.w * 0.1} 0 L ${S.w * 0.1} ${-S.h * 0.4}`} stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d={`M ${S.w * 0.1} 0 L ${S.w * 0.1} ${-S.h * 0.4}`} stroke="#B08A5A" strokeWidth={8} strokeLinecap="round" />
    <path d={`M ${S.w * 0.1} ${-S.h * 0.3} L 0 ${-S.h * 0.3}`} stroke="#D8C8A0" strokeWidth={6} />
    <Wood segs={segs} bark={jitter(r.pick(PAL.bark), r)} r={r} marks={false} flare={false} /><Crown bs={bs} color={leafOf(r)} id={id} r={r} bulge={0.5} step={26} /></g>;
};

export const TREES: Record<string, Gen> = {
  round: broad("round"), oval: broad("oval"), wide: broad("wide"), umbrella: broad("umbrella"),
  autumn: (r, S, id) => broad(r.pick(["round", "wide"] as const), { leaf: jitter(r.pick(PAL.autumn), r) })(r, S, id),
  fruitOrange: fruit(["#E0893E", "#E8A040"]), fruitMango: fruit(["#E2C04A", "#D8B048", "#A8B850"]), fruitApple: fruit(["#C8483E", "#D0584A"]),
  fruitStar: fruit(["#E2D060", "#D8C858"]), fruitLongan: fruit(["#B8A068", "#C0A870"]),
  peach: blossom(PAL.blossomPink, 0.15), apricot: blossom(PAL.blossomYellow, 0.3), cherry: blossom(["#F0C8D0", "#EEC0CA", "#F2D0D6"], 0.05),
  flame: showy(PAL.flame), lilac: showy(PAL.lilac), kapok: blossom(["#C85440", "#D0603E"], 0),
  conifer, padPine, column, willow, coconut: palm("coconut"), areca: palm("areca"), banana, bamboo, banyan, birch, dead: deadTree, sapling,
};

/** which species each prop kind may be (weights) */
export const TREE_KINDS: Record<string, readonly (readonly [string, number])[]> = {
  "big-tree": [["round", 5], ["wide", 4], ["umbrella", 2], ["oval", 2], ["autumn", 0.4]],
  tree: [["round", 5], ["wide", 3], ["oval", 3], ["umbrella", 1], ["sapling", 0.6], ["birch", 0.5]],
  "tamarind-tree": [["wide", 3], ["umbrella", 2]], "bodhi-tree": [["wide", 3], ["round", 2]], "kapok-tree": [["kapok", 1]],
  "orange-tree": [["fruitOrange", 1]], "mango-tree": [["fruitMango", 1]], "apple-tree": [["fruitApple", 1]], "star-fruit-tree": [["fruitStar", 1]],
  "peach-blossom": [["peach", 1]], "apricot-blossom": [["apricot", 1]], "cherry-blossom": [["cherry", 1]],
  "pine-tree": [["conifer", 3], ["padPine", 2]], "willow-tree": [["willow", 1]], "poplar-tree": [["column", 1]],
  "palm-tree": [["coconut", 1]], "coconut-tree": [["coconut", 1]], "areca-palm": [["areca", 1]], "banana-tree": [["banana", 1]],
  "bamboo-clump": [["bamboo", 1]], "banyan-tree": [["banyan", 1]], "dead-tree": [["dead", 1]],
  "flame-tree": [["flame", 1]], "lilac-tree": [["lilac", 1]], "birch-tree": [["birch", 1]], sapling: [["sapling", 1]],
  "cypress-tree": [["column", 1]], "maple-tree": [["autumn", 1]], "vn-pine": [["padPine", 1]], "longan-tree": [["fruitLongan", 1]],
};

export function drawTree(kind: string, v: number, S: Size): React.ReactNode {
  const r = rng(v * 7919 + 13);
  const sp = r.weighted(TREE_KINDS[kind] ?? TREE_KINDS["big-tree"]!);
  return TREES[sp]!(r, S, clipId("tree", kind, v));
}
