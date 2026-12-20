/** Generated houses: a style (Vietnamese tiled / thatched / tube house / French colonial / stilt / European stone /
 *  half-timbered / whitewashed / Japanese / brick / log cabin / adobe) assembled from parts — walls with texture and
 *  weathering, windows, doors, roofs, and the small things that make a house lived in (pots, signs, awnings, water tanks,
 *  laundry, lanterns). Each seed changes the proportions, floors, openings, colours and dressing. Front view, as in the
 *  reference frames; depth comes from eave shadows, recesses and a darker damp foot. (0,0) = middle of the base. */
import React from "react";
import { INK, PAL, Rnd, blobPath, clipId, dark, drawn, jitter, light, mix, rectPts, rng, shade, smooth, ticks } from "./core";
import { Crown, envelope } from "./trees";

const SW = 7;
type Size = { w: number; h: number };
type Ctx = { r: Rnd; id: string; n: number; night?: boolean };
const uid = (c: Ctx) => `${c.id}_${c.n++}`;

// ── wall ──────────────────────────────────────────────────────────────────
type Tex = "plaster" | "brick" | "planks" | "stone" | "bamboo" | "logs" | "mud" | "lime";
/** a wall panel with its texture, a darker damp foot, a shadow under the eaves and on the right edge, a few stains */
function Wall(c: Ctx, x: number, y: number, w: number, h: number, col: string, tex: Tex, eave = 0.12): React.ReactNode {
  const { r } = c, id = uid(c);
  const d = drawn(rectPts(x, y, w, h), r, 3);
  let texture: React.ReactNode = null;
  const line = dark(col, 0.3);
  if (tex === "brick") {
    const rh = 34, cw = 74, rows: string[] = [];
    for (let k = 0; y + k * rh < y + h; k++) {
      const yy = y + k * rh;
      rows.push(`M ${x} ${yy} L ${x + w} ${yy}`);
      for (let xx = x + ((k % 2) * cw) / 2; xx < x + w; xx += cw) rows.push(`M ${xx} ${yy} L ${xx} ${yy + rh}`);
    }
    const tones = Array.from({ length: Math.round((w * h) / 9000) }, () => {
      const k = r.int(0, Math.floor(h / rh)), j = r.int(0, Math.floor(w / cw));
      return <rect key={`${k}-${j}-${r()}`} x={x + j * cw + ((k % 2) * cw) / 2} y={y + k * rh} width={cw} height={rh} fill={r.chance(0.5) ? dark(col, 0.12) : light(col, 0.12)} />;
    });
    texture = <g>{tones}<path d={rows.join(" ")} stroke={line} strokeWidth={3} opacity={0.7} /></g>;
  } else if (tex === "planks") {
    const n = Math.max(3, Math.round(w / r.range(44, 60))), pw = w / n;
    texture = <g>{Array.from({ length: n }, (_, i) => <rect key={i} x={x + i * pw} y={y} width={pw} height={h} fill={shade(col, [1, 0.95, 1.04, 0.97, 1.02][(i * 3 + 1) % 5]!)} />)}
      <path d={Array.from({ length: n - 1 }, (_, i) => `M ${x + (i + 1) * pw} ${y} L ${x + (i + 1) * pw + r.range(-2, 2)} ${y + h}`).join(" ")} stroke={line} strokeWidth={3.5} />
      <path d={ticks(r, Math.round(n * 1.5), x, y, w, h, 26, Math.PI / 2, 0.5)} stroke={line} strokeWidth={2.5} fill="none" opacity={0.6} /></g>;
  } else if (tex === "stone") {
    const stones: React.ReactNode[] = [];
    let k = 0;
    for (let yy = y; yy < y + h - 10; yy += 0) {
      const rh = r.range(46, 64);
      for (let xx = x - r.range(0, 40); xx < x + w; ) {
        const sw = r.range(60, 120);
        stones.push(<path key={k++} d={smooth([[xx + 4, yy + 4], [xx + sw - 4, yy + 3 + r.range(-3, 3)], [xx + sw - 3, yy + rh - 4], [xx + 3, yy + rh - 3 + r.range(-3, 3)]], true, 0.25)}
          fill={shade(col, r.range(0.9, 1.08))} stroke={line} strokeWidth={3} />);
        xx += sw;
      }
      yy += rh;
    }
    texture = <g>{stones}</g>;
  } else if (tex === "bamboo") {
    const n = Math.round(w / 26);
    texture = <g><path d={Array.from({ length: n }, (_, i) => `M ${x + i * 26 + 13} ${y} L ${x + i * 26 + 13} ${y + h}`).join(" ")} stroke={dark(col, 0.15)} strokeWidth={18} opacity={0.5} />
      <path d={Array.from({ length: Math.round(h / 60) }, (_, i) => `M ${x} ${y + 30 + i * 60} L ${x + w} ${y + 30 + i * 60}`).join(" ")} stroke={line} strokeWidth={4} opacity={0.6} />
      <path d={Array.from({ length: n }, (_, i) => `M ${x + i * 26} ${y} L ${x + i * 26} ${y + h}`).join(" ")} stroke={line} strokeWidth={2.5} opacity={0.6} /></g>;
  } else if (tex === "logs") {
    const lh = 44;
    texture = <g>{Array.from({ length: Math.ceil(h / lh) }, (_, i) => <g key={i}><rect x={x} y={y + i * lh} width={w} height={lh} fill={shade(col, i % 2 ? 0.95 : 1.03)} />
      <path d={`M ${x} ${y + i * lh + lh} L ${x + w} ${y + i * lh + lh}`} stroke={line} strokeWidth={4} />
      <ellipse cx={x + 6} cy={y + i * lh + lh / 2} rx={16} ry={lh / 2 - 2} fill={light(col, 0.25)} stroke={INK} strokeWidth={3.5} />
      <ellipse cx={x + w - 6} cy={y + i * lh + lh / 2} rx={16} ry={lh / 2 - 2} fill={light(col, 0.25)} stroke={INK} strokeWidth={3.5} /></g>)}</g>;
  } else {
    // plaster / lime / mud: patches of tone, a few cracks, sometimes a fallen patch showing bricks
    const patches = Array.from({ length: Math.max(2, Math.round((w * h) / 70000)) }, (_, i) => {
      const px = x + r() * w, py = y + r() * h, rx = r.range(40, 110), ry = rx * r.range(0.4, 0.8);
      return <path key={i} d={blobPath(r, px, py, rx, ry)} fill={r.chance(0.6) ? dark(col, 0.08) : light(col, 0.1)} opacity={0.8} />;
    });
    const bare = tex !== "mud" && r.chance(0.55) ? (() => {
      const px = x + r.range(0.1, 0.8) * w, py = y + r.range(0.15, 0.7) * h, bw = r.range(70, 130), bh = r.range(50, 80);
      return <g><path d={blobPath(r, px, py, bw / 2, bh / 2, 7)} fill={mix(col, "#B8775A", 0.45)} stroke={line} strokeWidth={3} />
        <path d={`M ${px - bw * 0.35} ${py - 8} L ${px + bw * 0.3} ${py - 8} M ${px - bw * 0.3} ${py + 12} L ${px + bw * 0.35} ${py + 12} M ${px - 10} ${py - bh * 0.4} L ${px - 10} ${py - 8} M ${px + 18} ${py - 8} L ${px + 18} ${py + 12}`} stroke={dark(col, 0.4)} strokeWidth={2.5} /></g>;
    })() : null;
    const cracks = r.chance(0.6) ? <path d={(() => { const sx = x + r() * w, sy = y + r.range(0.1, 0.5) * h; let d = `M ${sx} ${sy}`, cx2 = sx, cy2 = sy; for (let i = 0; i < 4; i++) { cx2 += r.range(-14, 14); cy2 += r.range(14, 26); d += ` L ${cx2} ${cy2}`; } return d; })()} stroke={dark(col, 0.45)} strokeWidth={3} fill="none" /> : null;
    texture = <g>{patches}{bare}{cracks}</g>;
  }
  return (
    <g key={id}>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={col} />
      <g clipPath={`url(#${id})`}>
        {texture}
        {/* damp, darker foot of the wall */}
        <rect x={x} y={y + h * 0.82} width={w} height={h * 0.18} fill={dark(col, 0.3)} opacity={0.35} />
        <rect x={x} y={y + h * 0.9} width={w} height={h * 0.1} fill={dark(col, 0.3)} opacity={0.3} />
        {/* the shadow the eaves throw */}
        {eave > 0 && <rect x={x} y={y} width={w} height={h * eave} fill="#2A1E2A" opacity={0.22} />}
        <rect x={x + w * 0.93} y={y} width={w * 0.07} height={h} fill="#2A1E2A" opacity={0.12} />
        {/* rain streaks */}
        <path d={Array.from({ length: r.int(2, 5) }, () => { const sx = x + r() * w; return `M ${sx} ${y + h * eave} L ${sx + r.range(-3, 3)} ${y + h * eave + r.range(40, 120)}`; }).join(" ")} stroke={dark(col, 0.25)} strokeWidth={r.range(8, 16)} opacity={0.25} strokeLinecap="round" />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    </g>
  );
}

// ── openings ──────────────────────────────────────────────────────────────
type WinKind = "shutters" | "grid" | "arched" | "lattice" | "bars" | "shoji" | "sash" | "round" | "small";
function Window(c: Ctx, cx: number, y: number, w: number, h: number, kind: WinKind, frame: string, shutter: string, extra: { box?: boolean; curtain?: boolean; sill?: boolean } = {}): React.ReactNode {
  const { r } = c, x = cx - w / 2, id = uid(c);
  const lit = !!c.night && r.chance(0.42);
  const glass = c.night ? (lit ? "#E8BA5A" : "#18223A") : r.pick(["#7E8E98", "#6E7E8A", "#8A9AA2", "#5E6A74"]);
  const arched = kind === "arched";
  const outline = arched ? `M ${x} ${y + h} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${y + h} Z` : kind === "round" ? `M ${cx - w / 2} ${y + w / 2} A ${w / 2} ${w / 2} 0 1 1 ${cx + w / 2} ${y + w / 2} A ${w / 2} ${w / 2} 0 1 1 ${cx - w / 2} ${y + w / 2} Z` : drawn(rectPts(x, y, w, h), r, 2);
  const panes: React.ReactNode = (() => {
    if (kind === "lattice") return <path d={Array.from({ length: Math.round(w / 22) }, (_, i) => `M ${x + (i + 1) * (w / (Math.round(w / 22) + 1))} ${y} L ${x + (i + 1) * (w / (Math.round(w / 22) + 1))} ${y + h}`).join(" ")} stroke={INK} strokeWidth={12} />;
    if (kind === "bars") return <path d={Array.from({ length: 5 }, (_, i) => `M ${x + ((i + 1) * w) / 6} ${y} L ${x + ((i + 1) * w) / 6} ${y + h}`).join(" ") + ` M ${x} ${y + h * 0.5} L ${x + w} ${y + h * 0.5}`} stroke="#3E3A3A" strokeWidth={7} />;
    if (kind === "shoji") return <g><rect x={x} y={y} width={w} height={h} fill="#E9E1C8" /><path d={Array.from({ length: 3 }, (_, i) => `M ${x + ((i + 1) * w) / 4} ${y} L ${x + ((i + 1) * w) / 4} ${y + h}`).join(" ") + Array.from({ length: 4 }, (_, i) => ` M ${x} ${y + ((i + 1) * h) / 5} L ${x + w} ${y + ((i + 1) * h) / 5}`).join("")} stroke="#6E5A44" strokeWidth={4} /></g>;
    if (kind === "sash") return <path d={`M ${x} ${y + h / 2} L ${x + w} ${y + h / 2} M ${cx} ${y} L ${cx} ${y + h} M ${x} ${y + h / 4} L ${x + w} ${y + h / 4} M ${x} ${y + (3 * h) / 4} L ${x + w} ${y + (3 * h) / 4}`} stroke={frame} strokeWidth={6} />;
    if (kind === "small") return <path d={`M ${cx} ${y} L ${cx} ${y + h}`} stroke={frame} strokeWidth={6} />;
    return <path d={`M ${cx} ${y + (arched ? w * 0.1 : 0)} L ${cx} ${y + h} M ${x} ${y + h * 0.55} L ${x + w} ${y + h * 0.55}`} stroke={frame} strokeWidth={7} />;
  })();
  return (
    <g key={id}>
      <defs><clipPath id={id}><path d={outline} /></clipPath></defs>
      {extra.sill !== false && <rect x={x - 12} y={y + h - 2} width={w + 24} height={16} fill={light(frame, 0.2)} stroke={INK} strokeWidth={5} />}
      <path d={outline} fill={kind === "lattice" ? (c.night && lit ? "#C9963A" : "#3A3030") : glass} />
      <g clipPath={`url(#${id})`}>
        {kind !== "lattice" && kind !== "shoji" && !c.night && <path d={`M ${x + w * 0.15} ${y + h} L ${x + w * 0.75} ${y} L ${x + w * 0.95} ${y} L ${x + w * 0.35} ${y + h} Z`} fill="#FFFFFF" opacity={0.18} />}
        {extra.curtain && <path d={`M ${x} ${y} L ${x + w * 0.3} ${y} Q ${x + w * 0.2} ${y + h * 0.5} ${x + w * 0.08} ${y + h} L ${x} ${y + h} Z M ${x + w} ${y} L ${x + w * 0.7} ${y} Q ${x + w * 0.8} ${y + h * 0.5} ${x + w * 0.92} ${y + h} L ${x + w} ${y + h} Z`} fill={r.pick(["#D8C8A8", "#C8A8A0", "#E2D6C0"])} stroke={INK} strokeWidth={3} />}
        {panes}
        {/* the recess: wall thickness throws a shadow on the top and left of the opening */}
        <path d={`M ${x - 5} ${y - 5} L ${x + w + 5} ${y - 5} L ${x + w + 5} ${y + 14} L ${x + 14} ${y + 14} L ${x + 14} ${y + h + 5} L ${x - 5} ${y + h + 5} Z`} fill="#1E1620" opacity={0.3} />
      </g>
      <path d={outline} fill="none" stroke={frame} strokeWidth={10} />
      <path d={outline} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {kind === "shutters" && [-1, 1].map((sd) => {
        const sx = sd < 0 ? x - w * 0.5 - 4 : x + w + 4, sw2 = w * 0.5;
        return <g key={sd}><rect x={sx} y={y} width={sw2} height={h} fill={shutter} stroke={INK} strokeWidth={5} />
          <path d={Array.from({ length: Math.round(h / 16) - 1 }, (_, i) => `M ${sx + 6} ${y + (i + 1) * 16} L ${sx + sw2 - 6} ${y + (i + 1) * 16}`).join(" ")} stroke={dark(shutter, 0.3)} strokeWidth={3} /></g>;
      })}
      {extra.box && <g><rect x={x - 10} y={y + h + 12} width={w + 20} height={34} fill={dark(frame, 0.1)} stroke={INK} strokeWidth={5} />
        {Array.from({ length: Math.round(w / 26) }, (_, i) => <circle key={i} cx={x + 6 + i * 26 + r.range(-4, 4)} cy={y + h + 8 + r.range(-6, 4)} r={r.range(12, 17)} fill={i % 3 === 0 ? r.pick(PAL.flowers) : r.pick(PAL.leaf)} stroke={INK} strokeWidth={3.5} />)}</g>}
    </g>
  );
}
type DoorKind = "double" | "single" | "arched" | "rollup" | "folding" | "curtain" | "dark" | "sliding";
/** doors drawn while DOORS is a list are recorded there (houseDoor: where a puppet walks in / comes out) */
let DOORS: { cx: number; base: number; w: number; h: number }[] | null = null;
function Door(c: Ctx, cx: number, base: number, w: number, h: number, kind: DoorKind, col: string): React.ReactNode {
  DOORS?.push({ cx, base, w, h });
  const { r } = c, x = cx - w / 2, y = base - h, id = uid(c);
  const arched = kind === "arched";
  const outline = arched ? `M ${x} ${base} L ${x} ${y + w / 2} A ${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2} L ${x + w} ${base} Z` : drawn(rectPts(x, y, w, h), r, 2);
  const inner: React.ReactNode = (() => {
    if (kind === "rollup") return <g><rect x={x} y={y} width={w} height={h} fill={r.pick(["#8E949A", "#7E868C", "#A09A90"])} /><path d={Array.from({ length: Math.round(h / 18) }, (_, i) => `M ${x} ${y + i * 18 + 9} L ${x + w} ${y + i * 18 + 9}`).join(" ")} stroke="#4A4E54" strokeWidth={3} opacity={0.8} />
      {r.chance(0.5) && <rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill="#2A2228" />}</g>;
    if (kind === "folding") { const n = Math.max(4, Math.round(w / 52)); return <g>{Array.from({ length: n }, (_, i) => <g key={i}><rect x={x + (i * w) / n} y={y} width={w / n} height={h} fill={shade(col, i % 2 ? 0.95 : 1.03)} stroke={INK} strokeWidth={4} />
      <rect x={x + (i * w) / n + 8} y={y + 16} width={w / n - 16} height={h * 0.3} fill="none" stroke={dark(col, 0.35)} strokeWidth={3} /><rect x={x + (i * w) / n + 8} y={y + h * 0.5} width={w / n - 16} height={h * 0.4} fill="none" stroke={dark(col, 0.35)} strokeWidth={3} /></g>)}</g>; }
    if (kind === "curtain") return <g><rect x={x} y={y} width={w} height={h} fill="#2A2026" /><path d={Array.from({ length: Math.round(w / 14) }, (_, i) => `M ${x + i * 14 + 7} ${y} L ${x + i * 14 + 7 + r.range(-3, 3)} ${y + h * r.range(0.82, 0.95)}`).join(" ")} stroke="#B8A068" strokeWidth={8} /></g>;
    if (kind === "dark") return <g><rect x={x} y={y} width={w} height={h} fill="#2A2026" />{r.chance(0.5) && <rect x={x + w * 0.1} y={y + h * 0.15} width={w * 0.35} height={h * 0.85} fill={col} stroke={INK} strokeWidth={4} transform={`skewY(-6)`} />}</g>;
    if (kind === "sliding") return <g><rect x={x} y={y} width={w} height={h} fill="#E2D8BC" /><path d={`M ${cx} ${y} L ${cx} ${base}` + Array.from({ length: 4 }, (_, i) => ` M ${x} ${y + ((i + 1) * h) / 5} L ${x + w} ${y + ((i + 1) * h) / 5}`).join("")} stroke="#5E4A38" strokeWidth={5} /></g>;
    const leaves = kind === "double" || arched ? 2 : 1;
    return <g><rect x={x} y={y} width={w} height={h} fill={col} />
      {Array.from({ length: leaves }, (_, i) => { const lx = x + (i * w) / leaves, lw = w / leaves; return <g key={i}><rect x={lx + 10} y={y + (arched ? w * 0.35 : 18)} width={lw - 20} height={h * 0.32} fill="none" stroke={dark(col, 0.35)} strokeWidth={4} rx={4} />
        <rect x={lx + 10} y={y + h * 0.55} width={lw - 20} height={h * 0.38} fill="none" stroke={dark(col, 0.35)} strokeWidth={4} rx={4} /></g>; })}
      {leaves === 2 && <path d={`M ${cx} ${y} L ${cx} ${base}`} stroke={INK} strokeWidth={4} />}
      <circle cx={leaves === 2 ? cx + 12 : x + w - 18} cy={y + h * 0.52} r={6} fill="#C9A24A" stroke={INK} strokeWidth={3} /></g>;
  })();
  return (
    <g key={id}>
      <defs><clipPath id={id}><path d={outline} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>{inner}<path d={`M ${x - 5} ${y - 5} L ${x + w + 5} ${y - 5} L ${x + w + 5} ${y + 16} L ${x + 16} ${y + 16} L ${x + 16} ${base} L ${x - 5} ${base} Z`} fill="#1E1620" opacity={0.3} /></g>
      <path d={outline} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      <rect x={x - 16} y={base - 14} width={w + 32} height={16} fill="#A89E90" stroke={INK} strokeWidth={5} />
    </g>
  );
}

// ── roofs ─────────────────────────────────────────────────────────────────
type RoofKind = "tileVN" | "gable" | "hip" | "thatch" | "flat" | "tin" | "jp" | "slate" | "steep";
/** a roof over [x0, x1] whose eave sits at y (its lower edge), rising `h` */
function Roof(c: Ctx, x0: number, x1: number, y: number, h: number, kind: RoofKind, col: string): React.ReactNode {
  const { r } = c, id = uid(c), w = x1 - x0, cx = (x0 + x1) / 2, ov = w * 0.06;
  let d = "", tex: React.ReactNode = null, extra: React.ReactNode = null;
  const line = dark(col, 0.35);
  if (kind === "flat") {
    d = drawn(rectPts(x0 - 10, y - h, w + 20, h), r, 2);
    tex = <rect x={x0 - 10} y={y - h * 0.35} width={w + 20} height={h * 0.35} fill={dark(col, 0.15)} />;
  } else if (kind === "thatch") {
    const top = y - h, pts: (readonly [number, number])[] = [];
    pts.push([x0 - ov * 1.6, y + 14]);
    for (let i = 1; i < 10; i++) { const u = i / 10; pts.push([x0 - ov * 1.6 + u * (w + ov * 3.2), y + 14 + r.range(-8, 12)]); }
    pts.push([x1 + ov * 1.6, y + 14]);
    pts.push([cx + w * 0.22, top + h * 0.08]); pts.push([cx, top]); pts.push([cx - w * 0.22, top + h * 0.08]);
    d = smooth(pts, true, 0.3);
    tex = <g><path d={ticks(r, Math.round(w / 9), x0, top + h * 0.05, w, h, 46, Math.PI / 2 + 0.25, 0.2)} stroke={line} strokeWidth={3} fill="none" opacity={0.75} />
      <path d={ticks(r, Math.round(w / 14), x0, top + h * 0.1, w, h, 40, Math.PI / 2 - 0.25, 0.2)} stroke={light(col, 0.25)} strokeWidth={3.5} fill="none" opacity={0.7} />
      <path d={`M ${x0 - ov} ${y - h * 0.32} Q ${cx} ${y - h * 0.38} ${x1 + ov} ${y - h * 0.32}`} stroke={line} strokeWidth={5} fill="none" /></g>;
    extra = <path d={`M ${cx - w * 0.2} ${top + h * 0.06} Q ${cx} ${top - 14} ${cx + w * 0.2} ${top + h * 0.06}`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />;
  } else if (kind === "tileVN" || kind === "jp") {
    // a long tiled roof whose eaves curl up at both ends, a ridge with raised ends
    const curl = kind === "tileVN" ? r.range(30, 60) : r.range(14, 28), top = y - h;
    d = `M ${x0 - ov * 1.4} ${y - curl} Q ${x0 - ov * 0.4} ${y + 6} ${x0 + ov} ${y + 6} L ${x1 - ov} ${y + 6} Q ${x1 + ov * 0.4} ${y + 6} ${x1 + ov * 1.4} ${y - curl} L ${cx + w * 0.36} ${top} L ${cx - w * 0.36} ${top} Z`;
    const rows = Math.round(h / 22);
    tex = <g><path d={Array.from({ length: rows }, (_, i) => { const yy = top + ((i + 1) * h) / (rows + 1); const u = (yy - top) / h, half = w * 0.36 + (w * 0.14 + ov) * u; return `M ${cx - half} ${yy} L ${cx + half} ${yy}`; }).join(" ")} stroke={line} strokeWidth={3} opacity={0.75} />
      <path d={Array.from({ length: Math.round(w / 24) }, (_, i) => { const u = i / Math.round(w / 24); return `M ${cx - w * 0.36 + u * w * 0.72} ${top} L ${x0 - ov * 0.2 + u * (w + ov * 0.4)} ${y + 6}`; }).join(" ")} stroke={line} strokeWidth={2.5} opacity={0.45} />
      {Array.from({ length: Math.round((w * h) / 45000) }, (_, i) => <path key={i} d={blobPath(r, cx + r.range(-0.4, 0.4) * w, top + r.range(0.2, 0.9) * h, r.range(30, 70), r.range(10, 20))} fill={kind === "tileVN" ? "#6E7A50" : dark(col, 0.15)} opacity={0.4} />)}</g>;
    extra = <g><rect x={cx - w * 0.38} y={top - 18} width={w * 0.76} height={22} fill={dark(col, 0.18)} stroke={INK} strokeWidth={SW} />
      {[-1, 1].map((sd) => <path key={sd} d={`M ${cx + sd * w * 0.38} ${top - 6} q ${sd * 30} ${-6} ${sd * 40} ${-40}`} stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />)}
      {[-1, 1].map((sd) => <path key={`b${sd}`} d={`M ${cx + sd * w * 0.38} ${top - 6} q ${sd * 30} ${-6} ${sd * 40} ${-40}`} stroke={dark(col, 0.18)} strokeWidth={6} fill="none" strokeLinecap="round" />)}</g>;
  } else {
    // gable / hip / slate / steep / tin: a straight-edged roof
    const steep = kind === "steep" ? 1.0 : 0;
    const top = y - h * (1 + steep * 0.1);
    d = kind === "hip" ? drawn([[x0 - ov, y + 6], [x1 + ov, y + 6], [cx + w * 0.28, top], [cx - w * 0.28, top]], r, 3)
      : drawn([[x0 - ov, y + 6], [x1 + ov, y + 6], [cx, top]], r, 3);
    if (kind === "tin") tex = <g><path d={Array.from({ length: Math.round(w / 16) }, (_, i) => `M ${x0 - ov + i * 16} ${y + 6} L ${cx + (x0 - ov + i * 16 - cx) * 0.1} ${top}`).join(" ")} stroke={line} strokeWidth={3} opacity={0.6} />
      {Array.from({ length: 3 }, (_, i) => <path key={i} d={blobPath(r, cx + r.range(-0.3, 0.3) * w, y - r.range(0.1, 0.5) * h, r.range(30, 60), r.range(16, 30))} fill="#A8643E" opacity={0.45} />)}</g>;
    else {
      const rows = Math.round(h / (kind === "slate" ? 26 : 22));
      tex = <g><path d={Array.from({ length: rows }, (_, i) => { const yy = top + ((i + 1) * (y - top)) / (rows + 1); const u = (yy - top) / (y - top), half = (kind === "hip" ? w * 0.28 : 0) + (w / 2 + ov - (kind === "hip" ? w * 0.28 : 0)) * u; return `M ${cx - half} ${yy} L ${cx + half} ${yy}`; }).join(" ")} stroke={line} strokeWidth={3} opacity={0.7} />
        {Array.from({ length: rows }, (_, i) => { const yy = top + ((i + 1) * (y - top)) / (rows + 1), u = (yy - top) / (y - top), half = (kind === "hip" ? w * 0.28 : 0) + (w / 2 + ov - (kind === "hip" ? w * 0.28 : 0)) * u, step = kind === "slate" ? 34 : 28;
          return <path key={i} d={Array.from({ length: Math.floor((2 * half) / step) }, (_, j) => `M ${cx - half + (j + (i % 2) * 0.5) * step} ${yy} l 0 ${-(y - top) / (rows + 1)}`).join(" ")} stroke={line} strokeWidth={2.2} opacity={0.4} />; })}</g>;
    }
  }
  return (
    <g key={id}>
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      <path d={d} fill={col} />
      <g clipPath={`url(#${id})`}>
        {tex}
        <rect x={cx} y={y - h * 1.3} width={w} height={h * 1.4} fill="#2A1E2A" opacity={kind === "flat" ? 0 : 0.12} />
        <rect x={x0 - w} y={y - h * 0.16} width={w * 3} height={h * 0.2} fill="#2A1E2A" opacity={0.18} />
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
      {extra}
    </g>
  );
}

// ── small things ──────────────────────────────────────────────────────────
const Pot = (r: Rnd, x: number, base: number, k = 1) => {
  const pc = r.pick(["#A8623A", "#8E5A3E", "#6E7A82", "#B87A4A"]), lc = jitter(r.pick(PAL.leaf), r);
  const kind = r.int(0, 2);
  return <g key={`pot${x}`} transform={`translate(${x} ${base}) scale(${k})`}>
    {kind === 0 ? <path d="M -40 -150 Q -60 -60 -10 -50 M 0 -170 Q 10 -100 0 -50 M 40 -150 Q 60 -60 10 -50" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" /> : null}
    {kind === 0 ? <path d="M -40 -150 Q -60 -60 -10 -50 M 0 -170 Q 10 -100 0 -50 M 40 -150 Q 60 -60 10 -50" stroke={lc} strokeWidth={13} fill="none" strokeLinecap="round" /> : null}
    {kind > 0 && <g>{[[-26, -80, 34], [16, -100, 40], [30, -70, 28], [-6, -120, 30]].map(([a, b, q], i) => <circle key={i} cx={a} cy={b} r={q} fill={i % 2 ? lc : dark(lc, 0.15)} stroke={INK} strokeWidth={4.5} />)}
      {kind === 2 && [[-20, -110], [24, -120], [36, -80]].map(([a, b], i) => <circle key={`f${i}`} cx={a} cy={b} r={9} fill={r.pick(PAL.flowers)} stroke={INK} strokeWidth={3} />)}</g>}
    <path d="M -44 -56 L 44 -56 L 34 0 L -34 0 Z" fill={pc} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-50} y={-64} width={100} height={14} fill={light(pc, 0.15)} stroke={INK} strokeWidth={4.5} />
  </g>;
};
const Jar = (x: number, base: number, col = "#8E5A3E") => <g key={`jar${x}`}><path d={`M ${x - 30} ${base - 130} Q ${x - 70} ${base - 80} ${x - 40} ${base} L ${x + 40} ${base} Q ${x + 70} ${base - 80} ${x + 30} ${base - 130} Z`} fill={col} stroke={INK} strokeWidth={5} />
  <ellipse cx={x} cy={base - 130} rx={34} ry={9} fill={dark(col, 0.3)} stroke={INK} strokeWidth={4} /><path d={`M ${x - 52} ${base - 70} Q ${x} ${base - 60} ${x + 52} ${base - 70}`} stroke={light(col, 0.25)} strokeWidth={5} fill="none" /></g>;
const Lantern = (x: number, y: number, col: string, night?: boolean) => <g key={`l${x}`}>{night && <>
  <circle cx={x} cy={y + 30} r={84} fill="#FFC75A" opacity={0.14} />
  <circle cx={x} cy={y + 30} r={52} fill="#FFD878" opacity={0.22} />
</>}<path d={`M ${x} ${y - 30} L ${x} ${y}`} stroke={INK} strokeWidth={3} /><ellipse cx={x} cy={y + 30} rx={22} ry={30} fill={col} stroke={INK} strokeWidth={4.5} />
  <path d={`M ${x - 22} ${y + 30} L ${x + 22} ${y + 30} M ${x} ${y} L ${x} ${y + 60}`} stroke={dark(col, 0.3)} strokeWidth={2.5} /><rect x={x - 10} y={y - 4} width={20} height={8} fill={INK} /><rect x={x - 10} y={y + 56} width={20} height={8} fill={INK} /></g>;
const Sign = (r: Rnd, x: number, y: number, w: number, h: number) => { const col = r.pick(["#C8503E", "#3E6A8E", "#E2C25A", "#4E7A5A", "#E8E0D0"]), tc = col === "#E2C25A" || col === "#E8E0D0" ? "#8E3A2E" : "#F4EEDC";
  return <g key={`s${x}`}><rect x={x - w / 2} y={y} width={w} height={h} fill={col} stroke={INK} strokeWidth={6} rx={4} />
    <path d={Array.from({ length: 2 }, (_, i) => `M ${x - w * 0.38} ${y + h * (0.35 + 0.3 * i)} L ${x + w * (0.38 - 0.2 * i)} ${y + h * (0.35 + 0.3 * i)}`).join(" ")} stroke={tc} strokeWidth={h * 0.14} strokeLinecap="round" strokeDasharray={`${h * 0.35} ${h * 0.12}`} /></g>; };
const Awning = (r: Rnd, x0: number, x1: number, y: number, depth: number) => { const col = r.pick(["#C8503E", "#3E6A8E", "#4E7A5A", "#D8A048", "#8E6A9A", "#7A8A90"]), striped = r.chance(0.6), n = Math.round((x1 - x0) / 46);
  const d = `M ${x0} ${y} L ${x1} ${y} L ${x1 + 20} ${y + depth} L ${x0 - 20} ${y + depth} Z`;
  return <g key={`aw${x0}`}><path d={d} fill={col} stroke={INK} strokeWidth={SW} strokeLinejoin="round" />
    {striped && Array.from({ length: n }, (_, i) => i % 2 ? <path key={i} d={`M ${x0 + (i * (x1 - x0)) / n} ${y} L ${x0 + ((i + 1) * (x1 - x0)) / n} ${y} L ${x0 - 20 + ((i + 1) * (x1 - x0 + 40)) / n} ${y + depth} L ${x0 - 20 + (i * (x1 - x0 + 40)) / n} ${y + depth} Z`} fill="#EDE4D0" /> : null)}
    <path d={`M ${x0 - 20} ${y + depth} ` + Array.from({ length: n }, (_, i) => `q ${(x1 - x0 + 40) / n / 2} 18 ${(x1 - x0 + 40) / n} 0`).join(" ")} fill={dark(col, 0.1)} stroke={INK} strokeWidth={5} /></g>; };
const Rail = (x0: number, x1: number, y: number, h: number, col = "#3E3A3A") => <g key={`rail${x0}${y}`}><rect x={x0} y={y - h} width={x1 - x0} height={10} fill={col} stroke={INK} strokeWidth={4} />
  <path d={Array.from({ length: Math.round((x1 - x0) / 22) }, (_, i) => `M ${x0 + 11 + i * 22} ${y - h + 10} L ${x0 + 11 + i * 22} ${y}`).join(" ")} stroke={col} strokeWidth={5} /><rect x={x0 - 6} y={y - 6} width={x1 - x0 + 12} height={14} fill={dark(col, -0.2)} stroke={INK} strokeWidth={4} /></g>;
const Tank = (x: number, y: number) => <g key={`tank${x}`}><rect x={x - 70} y={y - 40} width={140} height={30} fill="#7E848A" stroke={INK} strokeWidth={4} /><rect x={x - 80} y={y - 130} width={160} height={92} rx={44} fill="#C9CED2" stroke={INK} strokeWidth={SW} />
  <path d={`M ${x - 60} ${y - 110} L ${x - 60} ${y - 56} M ${x + 40} ${y - 110} L ${x + 40} ${y - 56}`} stroke="#8E949A" strokeWidth={4} /><rect x={x - 40} y={y - 122} width={22} height={60} fill="#FFFFFF" opacity={0.35} /></g>;
const Laundry = (r: Rnd, x0: number, x1: number, y: number) => <g key={`ln${x0}${y}`}><path d={`M ${x0} ${y} Q ${(x0 + x1) / 2} ${y + 20} ${x1} ${y}`} stroke={INK} strokeWidth={3} fill="none" />
  {Array.from({ length: r.int(2, 4) }, (_, i) => { const x = x0 + ((i + 0.6) * (x1 - x0)) / 4.2, col = r.pick(["#C86A5A", "#6A8AB0", "#E8E0D0", "#D8B048", "#7A9A6A"]), h = r.range(40, 70);
    return <path key={i} d={`M ${x - 20} ${y + 14} L ${x + 20} ${y + 14} L ${x + 24} ${y + 14 + h} L ${x - 24} ${y + 14 + h} Z`} fill={col} stroke={INK} strokeWidth={4} />; })}</g>;
const Chimney = (r: Rnd, x: number, y: number, h: number, col: string) => <g key={`ch${x}`}><rect x={x - 26} y={y - h} width={52} height={h} fill={col} stroke={INK} strokeWidth={SW} /><rect x={x - 34} y={y - h - 16} width={68} height={18} fill={dark(col, 0.15)} stroke={INK} strokeWidth={5} />
  {r.chance(0.5) && <path d={`M ${x} ${y - h - 24} q 20 -30 0 -60 q -20 -30 0 -60`} stroke="#D8D4CC" strokeWidth={14} fill="none" strokeLinecap="round" opacity={0.7} />}</g>;

// ── styles ────────────────────────────────────────────────────────────────
type Style = (c: Ctx, S: Size) => React.ReactNode;

/** nhà ngói ba gian: low, wide, curled tiled roof, wooden folding doors in the middle bay, lattice windows */
const vnTile: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.82, 0.95), wallH = S.h * r.range(0.36, 0.44), roofH = S.h * r.range(0.3, 0.38);
  const wallC = jitter(r.pick([...PAL.wallVN, "#B8805E"]), r), tex: Tex = r.weighted([["lime", 3], ["brick", 1.4], ["planks", 1.2]] as const);
  const roofC = jitter(r.pick([...PAL.roofTile, "#7A5A4A", "#6E5E58"]), r), wood = jitter(r.pick(PAL.door), r);
  const x0 = -W / 2, top = -wallH;
  const bays = r.pick([3, 3, 5]), bw = W / bays;
  const porch = r.chance(0.55);
  return <g>
    <rect x={x0 - 30} y={-28} width={W + 60} height={28} fill="#A49A8C" stroke={INK} strokeWidth={SW} />
    {Wall(c, x0, top, W, wallH - 28, wallC, tex, 0.2)}
    {Array.from({ length: bays }, (_, i) => {
      const cx = x0 + bw * (i + 0.5), mid = i === Math.floor(bays / 2);
      return mid ? Door(c, cx, -28, bw * 0.8, (wallH - 28) * 0.86, r.pick(["folding", "folding", "double"] as const), wood)
        : (i === 0 || i === bays - 1 || r.chance(0.6)) ? Window(c, cx, top + wallH * 0.25, bw * 0.45, wallH * 0.36, r.pick(["lattice", "lattice", "shutters"] as const), dark(wood, 0.1), jitter(r.pick(PAL.shutter), r), { sill: false }) : null;
    })}
    {porch && Array.from({ length: bays + 1 }, (_, i) => { const px = x0 + i * bw; return <g key={`po${i}`}><rect x={px - 14} y={top - 4} width={28} height={wallH - 28} fill={dark(wood, 0.05)} stroke={INK} strokeWidth={5} /><rect x={px - 22} y={-40} width={44} height={14} fill="#9A9284" stroke={INK} strokeWidth={4} /></g>; })}
    {Roof(c, x0 - 10, x0 + W + 10, top, roofH, "tileVN", roofC)}
    {r.chance(0.6) && Jar(x0 + W + 60, 0, r.pick(["#8E5A3E", "#6E5A4E", "#9A6A48"]))}
    {r.chance(0.5) && Pot(r, x0 - 50, 0, 0.9)}
    {r.chance(0.35) && Lantern(x0 + bw * 1.0, top + 10, r.pick(["#C8503E", "#D8A048"]), c.night)}
  </g>;
};
/** nhà tranh: thick thatch, mud or woven bamboo walls, small dark door */
const vnThatch: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.62, 0.8), wallH = S.h * r.range(0.34, 0.42), roofH = S.h * r.range(0.4, 0.5);
  const tex: Tex = r.pick(["mud", "bamboo", "mud", "planks"] as const), wallC = jitter(tex === "bamboo" ? "#C8B078" : tex === "planks" ? "#9A7A58" : r.pick(["#C8AE88", "#BFA27C", "#B89A74"]), r);
  const x0 = -W / 2, top = -wallH;
  return <g>
    {Wall(c, x0, top, W, wallH, wallC, tex, 0.25)}
    {Door(c, x0 + W * r.range(0.3, 0.4), 0, W * 0.24, wallH * 0.8, r.pick(["curtain", "dark", "dark"] as const), jitter(r.pick(PAL.wood), r))}
    {Window(c, x0 + W * 0.74, top + wallH * 0.32, W * 0.16, wallH * 0.28, "lattice", "#6E5038", "#6E5038", { sill: false })}
    {Roof(c, x0, x0 + W, top + 10, roofH, "thatch", jitter(r.pick(PAL.thatch), r))}
    {r.chance(0.5) && <g><ellipse cx={x0 + W * 0.9} cy={top + wallH * 0.75} rx={46} ry={14} fill="#D8B868" stroke={INK} strokeWidth={4.5} /><path d={`M ${x0 + W * 0.9 - 24} ${top + wallH * 0.74} Q ${x0 + W * 0.9} ${top + wallH * 0.5} ${x0 + W * 0.9 + 24} ${top + wallH * 0.74} Z`} fill="#D8B868" stroke={INK} strokeWidth={4.5} /></g>}
    {r.chance(0.6) && Jar(x0 - 50, 0, r.pick(["#8E5A3E", "#6E5A4E"]))}
  </g>;
};
/** nhà ống: narrow, 2–4 floors, shop at the street, balconies, awning, sign, water tank */
const tube: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.82, 0.98), floors = r.int(2, 4), fh = Math.min(S.h / (floors + 0.7), r.range(240, 300));
  const wallC = jitter(r.pick(PAL.wallTown), r), x0 = -W / 2, tex: Tex = r.weighted([["plaster", 4], ["lime", 1], ["brick", 0.6]] as const), sh = jitter(r.pick(PAL.shutter), r);
  const H = fh * floors, parts: React.ReactNode[] = [];
  parts.push(Wall(c, x0, -H, W, H, wallC, tex, 0.05));
  parts.push(Door(c, 0, 0, W * 0.78, fh * 0.78, r.pick(["rollup", "folding", "rollup", "double"] as const), jitter(r.pick(PAL.door), r)));
  for (let f = 1; f < floors; f++) {
    const base = -f * fh, kind = r.weighted([["balcony", 3], ["windows", 2]] as const);
    parts.push(<rect key={`ledge${f}`} x={x0 - 10} y={base - 8} width={W + 20} height={16} fill={light(wallC, 0.15)} stroke={INK} strokeWidth={5} />);
    if (kind === "balcony") {
      parts.push(Door(c, 0, base - 8, W * 0.5, fh * 0.66, r.pick(["double", "sliding"] as const), sh));
      parts.push(<rect key={`bal${f}`} x={x0 - 18} y={base - 18} width={W + 36} height={20} fill={dark(wallC, 0.1)} stroke={INK} strokeWidth={5} />);
      parts.push(Rail(x0 - 14, x0 + W + 14, base - 18, fh * 0.3, r.pick(["#3E3A3A", "#5E6A6A", "#E8E4DA"])));
      if (r.chance(0.6)) parts.push(Pot(r, x0 + W * 0.12, base - 18, 0.55));
      if (r.chance(0.5)) parts.push(Pot(r, x0 + W * 0.88, base - 18, 0.5));
      if (r.chance(0.3)) parts.push(Laundry(r, x0, x0 + W, base - fh * 0.7));
    } else {
      const nw = W > 460 ? 2 : 1;
      for (let k = 0; k < nw; k++) parts.push(Window(c, x0 + (W * (k + 0.5)) / nw, base - fh * 0.78, W * (nw === 2 ? 0.28 : 0.4), fh * 0.5, r.pick(["shutters", "grid", "bars", "arched"] as const), "#E8E2D4", sh, { box: r.chance(0.3) }));
    }
    if (r.chance(0.3)) parts.push(<g key={`ac${f}`}><rect x={x0 + W * 0.66} y={base - fh * 0.92} width={90} height={56} fill="#D8DADA" stroke={INK} strokeWidth={5} /><circle cx={x0 + W * 0.66 + 32} cy={base - fh * 0.92 + 28} r={18} fill="none" stroke={INK} strokeWidth={3.5} /></g>);
  }
  if (r.chance(0.8)) parts.push(Awning(r, x0 + 10, x0 + W - 10, -fh * 0.86, 70));
  parts.push(Sign(r, 0, -fh * (r.chance(0.5) ? 1.0 : 0.98) - 6, W * 0.7, 64));
  // top: parapet / small tiled roof, a water tank
  const top = r.pick(["parapet", "roof", "parapet"] as const);
  if (top === "parapet") parts.push(<g key="par"><rect x={x0 - 8} y={-H - 50} width={W + 16} height={50} fill={light(wallC, 0.08)} stroke={INK} strokeWidth={SW} />{r.chance(0.5) && <path d={`M ${x0 + 20} ${-H - 50} L ${x0 + 20} ${-H - 120} M ${x0 + 10} ${-H - 100} L ${x0 + 50} ${-H - 100}`} stroke={INK} strokeWidth={5} />}</g>);
  else parts.push(Roof(c, x0, x0 + W, -H, fh * 0.45, r.pick(["gable", "tin"] as const), jitter(r.pick(PAL.roofTile), r)));
  if (r.chance(0.7)) parts.push(Tank(x0 + W * r.range(0.6, 0.75), -H - (top === "parapet" ? 0 : fh * 0.1)));
  return <g>{parts}</g>;
};
/** French colonial villa: yellow, green shutters, arched windows, hip tile roof */
const colonial: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.85, 0.98), floors = r.pick([1, 2, 2]), fh = Math.min(S.h * 0.32, 280), H = fh * floors;
  const wallC = jitter(r.pick(["#E3C46E", "#E6CC82", "#DDB868", "#E8D8B8", "#D9C6A8"]), r), sh = jitter(r.pick(["#5E8A6E", "#4E7A62", "#6A8E7A", "#7E6A4A"]), r), x0 = -W / 2;
  const n = r.pick([3, 4, 5]), bw = W / n, parts: React.ReactNode[] = [];
  parts.push(Wall(c, x0, -H, W, H, wallC, "lime", 0.12));
  for (let f = 0; f < floors; f++) {
    const base = -f * fh;
    if (f > 0) parts.push(<rect key={`c${f}`} x={x0 - 14} y={base - 10} width={W + 28} height={20} fill={light(wallC, 0.25)} stroke={INK} strokeWidth={5} />);
    for (let i = 0; i < n; i++) {
      const cx = x0 + bw * (i + 0.5);
      if (f === 0 && i === Math.floor(n / 2)) parts.push(Door(c, cx, 0, bw * 0.6, fh * 0.82, "arched", sh));
      else parts.push(Window(c, cx, base - fh * 0.82, bw * 0.42, fh * 0.6, "arched", "#F2ECDC", sh, {}));
    }
    if (f > 0 && r.chance(0.6)) parts.push(Rail(x0 + bw, x0 + W - bw, base - 10, fh * 0.22, "#3E4A44"));
  }
  parts.push(<rect key="corn" x={x0 - 18} y={-H - 22} width={W + 36} height={24} fill={light(wallC, 0.25)} stroke={INK} strokeWidth={5} />);
  parts.push(Roof(c, x0 - 10, x0 + W + 10, -H - 22, S.h * r.range(0.16, 0.22), "hip", jitter(r.pick(PAL.roofTile), r)));
  if (r.chance(0.5)) parts.push(Pot(r, x0 + bw * 0.5, 0, 0.9));
  return <g>{parts}</g>;
};
/** nhà sàn: raised floor on posts, plank walls, a big steep roof, a ladder */
const stilt: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.78, 0.92), lift = S.h * r.range(0.2, 0.26), wallH = S.h * r.range(0.24, 0.3), x0 = -W / 2;
  const wood = jitter(r.pick(PAL.wood), r), n = r.int(4, 6);
  return <g>
    {Array.from({ length: n }, (_, i) => { const px = x0 + 30 + (i * (W - 60)) / (n - 1); return <rect key={i} x={px - 14} y={-lift - 10} width={28} height={lift + 10} fill={dark(wood, 0.1)} stroke={INK} strokeWidth={5} />; })}
    <rect x={x0 - 20} y={-lift - 24} width={W + 40} height={24} fill={dark(wood, 0.15)} stroke={INK} strokeWidth={SW} />
    {Wall(c, x0, -lift - 24 - wallH, W, wallH, wood, r.pick(["planks", "bamboo"] as const), 0.2)}
    {Door(c, x0 + W * 0.3, -lift - 24, W * 0.18, wallH * 0.82, "dark", wood)}
    {Window(c, x0 + W * 0.72, -lift - 24 - wallH * 0.72, W * 0.2, wallH * 0.36, "lattice", dark(wood, 0.2), wood, { sill: false })}
    {Rail(x0 - 20, x0 + W * 0.15, -lift - 24, 50, dark(wood, 0.2))}
    {Roof(c, x0 - 20, x0 + W + 20, -lift - 24 - wallH, S.h * r.range(0.34, 0.42), r.pick(["thatch", "thatch", "tileVN"] as const), jitter(r.pick(PAL.thatch), r))}
    <g>{[0, 1].map((k) => <path key={k} d={`M ${x0 + W * 0.18 + k * 50} ${-lift - 24} L ${x0 + W * 0.02 + k * 50} 0`} stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
      {[0, 1].map((k) => <path key={`b${k}`} d={`M ${x0 + W * 0.18 + k * 50} ${-lift - 24} L ${x0 + W * 0.02 + k * 50} 0`} stroke={wood} strokeWidth={8} strokeLinecap="round" />)}
      {Array.from({ length: 5 }, (_, i) => { const u = (i + 0.5) / 5; return <path key={`s${i}`} d={`M ${x0 + W * (0.18 - 0.16 * u)} ${(-lift - 24) * (1 - u)} l 50 0`} stroke={INK} strokeWidth={8} />; })}</g>
    {r.chance(0.6) && <g>{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={x0 + W * 0.85 + (i % 3) * 22} cy={-lift - 24 - wallH * 0.2 + Math.floor(i / 3) * 40} rx={10} ry={26} fill="#E2B850" stroke={INK} strokeWidth={3.5} />)}</g>}
  </g>;
};
/** old European house: stone or plaster, gable roof (tile or slate), chimney, shutters, flower boxes */
const euro: (tex: Tex) => Style = (tex0) => (c, S) => {
  const { r } = c, W = S.w * r.range(0.78, 0.95), floors = r.pick([1, 2, 2, 3]), fh = Math.min((S.h * 0.62) / floors, 260), H = fh * floors, x0 = -W / 2;
  const tex = tex0 === "stone" ? r.weighted([["stone", 3], ["plaster", 1]] as const) : tex0;
  const wallC = jitter(tex === "stone" ? r.pick(PAL.stone) : tex === "brick" ? r.pick(["#B86A50", "#A85E48", "#C27A5A", "#9E5A46"]) : r.pick(PAL.wallEuro), r);
  const roofC = jitter(r.pick(tex === "brick" ? PAL.roofDark : [...PAL.roofTile, ...PAL.roofDark]), r), sh = jitter(r.pick(PAL.shutter), r);
  const n = W > 560 ? r.pick([2, 3]) : 2, bw = W / n, parts: React.ReactNode[] = [];
  parts.push(Wall(c, x0, -H, W, H, wallC, tex, 0.1));
  for (let f = 0; f < floors; f++) for (let i = 0; i < n; i++) {
    const cx = x0 + bw * (i + 0.5), base = -f * fh;
    if (f === 0 && i === (n === 3 ? 1 : r.int(0, 1))) parts.push(Door(c, cx, 0, Math.min(150, bw * 0.55), fh * 0.82, r.pick(["arched", "single", "double"] as const), jitter(r.pick(PAL.door), r)));
    else parts.push(Window(c, cx, base - fh * 0.8, bw * 0.38, fh * 0.5, r.pick(tex === "brick" ? ["sash", "sash", "grid"] as const : ["shutters", "grid", "small", "shutters"] as const), "#EDE6D6", sh, { box: f > 0 && r.chance(0.4), curtain: r.chance(0.3) }));
  }
  if (tex === "brick" && r.chance(0.5)) parts.push(<g key="flat"><rect x={x0 - 12} y={-H - 40} width={W + 24} height={40} fill={dark(wallC, 0.1)} stroke={INK} strokeWidth={SW} />{Chimney(r, x0 + W * 0.75, -H - 40, 90, dark(wallC, 0.05))}</g>);
  else {
    const rh = S.h - H - 20 > 120 ? Math.min(S.h - H - 20, W * 0.5) : W * 0.4;
    parts.push(Chimney(r, x0 + W * r.range(0.65, 0.8), -H - rh * 0.4, rh * 0.75, tex === "stone" ? wallC : "#9A6A54"));
    parts.push(Roof(c, x0, x0 + W, -H, rh, r.pick(["gable", "slate", "steep"] as const), roofC));
    if (r.chance(0.4)) parts.push(Window(c, 0, -H - rh * 0.55, 70, 70, "round", "#EDE6D6", sh, { sill: false }));
  }
  if (r.chance(0.5)) parts.push(Pot(r, x0 + W + 50, 0, 0.85));
  return <g>{parts}</g>;
};
/** half-timbered: white plaster between dark beams, steep roof */
const timber: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.8, 0.95), floors = r.pick([2, 2, 3]), fh = Math.min((S.h * 0.6) / floors, 250), H = fh * floors, x0 = -W / 2;
  const wallC = jitter(r.pick(["#EAE2CE", "#E6DCC4", "#E2D6BE", "#E8D8B0"]), r), beam = jitter(r.pick(["#5A4232", "#4E3A2E", "#6A4E38"]), r), sh = jitter(r.pick(PAL.shutter), r);
  const parts: React.ReactNode[] = [];
  parts.push(Wall(c, x0, -fh, W, fh, jitter(r.pick(PAL.stone), r), "stone", 0.15));
  parts.push(Wall(c, x0 - 16, -H, W + 32, H - fh, wallC, "plaster", 0.1));
  const beams: string[] = [];
  const cols = Math.round(W / 110);
  for (let f = 1; f < floors; f++) {
    const y0 = -(f + 1) * fh, y1 = -f * fh;
    beams.push(`M ${x0 - 16} ${y1} L ${x0 + W + 16} ${y1}`);
    for (let i = 0; i <= cols; i++) { const x = x0 - 16 + (i * (W + 32)) / cols; beams.push(`M ${x} ${y0} L ${x} ${y1}`); if (i < cols && r.chance(0.45)) beams.push(`M ${x} ${y1} L ${x + (W + 32) / cols} ${y0}`); }
  }
  parts.push(<g key="beams"><path d={beams.join(" ")} stroke={INK} strokeWidth={26} strokeLinecap="square" /><path d={beams.join(" ")} stroke={beam} strokeWidth={15} strokeLinecap="square" /></g>);
  parts.push(Door(c, x0 + W * r.range(0.25, 0.4), 0, 130, fh * 0.8, r.pick(["arched", "single"] as const), jitter(r.pick(PAL.door), r)));
  parts.push(Window(c, x0 + W * 0.72, -fh * 0.78, W * 0.22, fh * 0.42, "grid", beam, sh, {}));
  for (let f = 1; f < floors; f++) for (let i = 0; i < 2; i++) if (r.chance(0.8)) parts.push(Window(c, x0 + W * (0.28 + 0.46 * i), -(f + 1) * fh + fh * 0.25, W * 0.18, fh * 0.42, r.pick(["grid", "small"] as const), beam, sh, { box: r.chance(0.5) }));
  parts.push(Roof(c, x0 - 16, x0 + W + 16, -H, Math.min(S.h - H, W * 0.6), "steep", jitter(r.pick([...PAL.roofTile, ...PAL.roofDark]), r)));
  return <g>{parts}</g>;
};
/** whitewashed Mediterranean: blocky white, blue or green doors, flat or tile roof, bougainvillea */
const white: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.8, 0.95), H = S.h * r.range(0.5, 0.65), x0 = -W / 2;
  const wallC = jitter(r.pick(["#F0EBE0", "#EDE6D8", "#F2EEE4"]), r), acc = jitter(r.pick(["#4E7AA0", "#3E6A8E", "#5E8A9A", "#6A8E6A"]), r), parts: React.ReactNode[] = [];
  parts.push(Wall(c, x0, -H, W, H, wallC, "lime", 0.06));
  parts.push(Door(c, x0 + W * r.range(0.3, 0.45), 0, 130, H * 0.5, r.pick(["arched", "single"] as const), acc));
  parts.push(Window(c, x0 + W * 0.75, -H * 0.62, W * 0.18, H * 0.22, r.pick(["shutters", "small", "arched"] as const), "#F4F0E6", acc, { box: r.chance(0.5) }));
  if (H > 420) parts.push(Window(c, x0 + W * 0.35, -H * 0.88, W * 0.16, H * 0.18, "small", "#F4F0E6", acc, {}));
  if (r.chance(0.5)) parts.push(Roof(c, x0, x0 + W, -H, S.h * 0.14, "gable", jitter(r.pick(PAL.roofTile), r)));
  else parts.push(<rect key="lip" x={x0 - 10} y={-H - 18} width={W + 20} height={20} fill={light(wallC, 0.1)} stroke={INK} strokeWidth={SW} />);
  if (r.chance(0.6)) { const bx = x0 + W * r.range(0.02, 0.15), bs = envelope(r, bx, -H * 0.78, 110, 150, 60, 2);
    parts.push(<g key="bou"><path d={`M ${bx} 0 Q ${bx - 20} ${-H * 0.4} ${bx} ${-H * 0.7}`} stroke={INK} strokeWidth={18} fill="none" /><path d={`M ${bx} 0 Q ${bx - 20} ${-H * 0.4} ${bx} ${-H * 0.7}`} stroke="#7A5A44" strokeWidth={9} fill="none" />
      <Crown bs={bs} color={jitter("#6E8E52", r)} id={uid(c)} r={r} bulge={0.6} step={22} lines={0.3} patches={{ c: jitter(r.pick(["#C2508A", "#D0609A", "#B84A80"]), r), bs: bs.filter(() => r() < 0.8).map(([x, y, q]) => [x, y - q * 0.15, q * 0.6] as const) }} /></g>); }
  if (r.chance(0.6)) parts.push(Pot(r, x0 + W * 0.62, 0, 0.8));
  return <g>{parts}</g>;
};
/** Japanese machiya: dark wood lattice front, tiled eave, noren and lantern */
const jp: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.82, 0.95), floors = r.pick([1, 2]), fh = Math.min(S.h * 0.36, 260), H = fh * floors, x0 = -W / 2;
  const wood = jitter(r.pick(["#5A4636", "#4E3E32", "#6A5240"]), r), roofC = jitter(r.pick(["#4E5460", "#5E6470", "#585048"]), r), parts: React.ReactNode[] = [];
  parts.push(Wall(c, x0, -H, W, H, jitter(r.pick(["#E8E0CC", "#DCD2BC"]), r), "plaster", 0.1));
  parts.push(<g key="lat"><rect x={x0} y={-fh} width={W} height={fh} fill={wood} stroke={INK} strokeWidth={SW} />
    <path d={Array.from({ length: Math.round(W / 18) }, (_, i) => `M ${x0 + 9 + i * 18} ${-fh + 10} L ${x0 + 9 + i * 18} ${-10}`).join(" ")} stroke={light(wood, 0.2)} strokeWidth={6} /></g>);
  const dx = x0 + W * r.range(0.25, 0.4);
  parts.push(Door(c, dx, 0, 170, fh * 0.85, "sliding", wood));
  parts.push(<g key="noren"><rect x={dx - 95} y={-fh * 0.88} width={190} height={fh * 0.32} fill={r.pick(["#3E4E6A", "#8E3A2E", "#4E5A4E"])} stroke={INK} strokeWidth={5} /><path d={`M ${dx - 30} ${-fh * 0.88} L ${dx - 30} ${-fh * 0.56} M ${dx + 30} ${-fh * 0.88} L ${dx + 30} ${-fh * 0.56}`} stroke={INK} strokeWidth={4} /><circle cx={dx} cy={-fh * 0.74} r={20} fill="#E8E0CC" opacity={0.8} /></g>);
  parts.push(Roof(c, x0 - 10, x0 + W + 10, -fh, 70, "jp", roofC));
  if (floors > 1) { parts.push(Window(c, 0, -H + fh * 0.25, W * 0.5, fh * 0.45, "shoji", wood, wood, { sill: false })); }
  parts.push(Roof(c, x0 - 10, x0 + W + 10, -H, S.h * 0.18, "jp", roofC));
  parts.push(Lantern(x0 + W * 0.82, -fh * 0.95, r.pick(["#E8D8B0", "#C8503E"])));
  return <g>{parts}</g>;
};
/** log cabin: horizontal logs, porch, stone chimney */
const cabin: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.8, 0.95), H = S.h * r.range(0.42, 0.5), x0 = -W / 2, wood = jitter(r.pick(["#9A7452", "#8E6A48", "#A88058"]), r);
  return <g>
    {Wall(c, x0, -H, W, H, wood, "logs", 0.1)}
    {Door(c, x0 + W * 0.35, 0, 130, H * 0.7, "single", dark(wood, 0.2))}
    {Window(c, x0 + W * 0.74, -H * 0.72, W * 0.2, H * 0.32, "grid", dark(wood, 0.3), wood, { curtain: r.chance(0.6) })}
    {Chimney(r, x0 + W * 0.85, -H, S.h * 0.38, jitter(r.pick(PAL.stone), r))}
    {Roof(c, x0 - 10, x0 + W + 10, -H, S.h * r.range(0.3, 0.38), r.pick(["gable", "tin"] as const), jitter(r.pick(["#6A5A4A", "#5E5048", ...PAL.roofDark]), r))}
    {r.chance(0.6) && <g>{[0, 1, 2].map((k) => <circle key={k} cx={x0 - 60 + k * 22} cy={-30 - (k % 2) * 30} r={30} fill="#A8804E" stroke={INK} strokeWidth={4.5} />)}</g>}
  </g>;
};
/** adobe / Middle Eastern: rounded corners, flat roof, beam ends, arched door, cloth awning */
const adobe: Style = (c, S) => {
  const { r } = c, W = S.w * r.range(0.8, 0.95), H = S.h * r.range(0.55, 0.7), x0 = -W / 2;
  const wallC = jitter(r.pick(["#D8B88A", "#CFAE80", "#E0C49A", "#C8A478"]), r), acc = jitter(r.pick(["#4E7AA0", "#8E5A3E", "#5E8A7A"]), r);
  return <g>
    {Wall(c, x0, -H, W, H, wallC, "mud", 0.05)}
    <path d={Array.from({ length: Math.round(W / 90) }, (_, i) => `M ${x0 + 40 + i * 90} ${-H + 40} l 0 14`).join(" ")} stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d={Array.from({ length: Math.round(W / 90) }, (_, i) => `M ${x0 + 40 + i * 90} ${-H + 40} l 0 14`).join(" ")} stroke="#7A5A40" strokeWidth={12} strokeLinecap="round" />
    {Door(c, x0 + W * r.range(0.3, 0.5), 0, 140, H * 0.5, "arched", acc)}
    {Window(c, x0 + W * 0.8, -H * 0.62, 80, 110, "arched", light(wallC, 0.2), acc, { sill: false })}
    {r.chance(0.6) && Window(c, x0 + W * 0.2, -H * 0.8, 70, 90, "arched", light(wallC, 0.2), acc, { sill: false })}
    {r.chance(0.6) && Awning(r, x0 + W * 0.55, x0 + W * 0.95, -H * 0.45, 60)}
    {r.chance(0.5) && Jar(x0 + W + 50, 0, "#B8784A")}
  </g>;
};

export const HOUSES: Record<string, Style> = { vnTile, vnThatch, tube, colonial, stilt, stone: euro("stone"), plaster: euro("plaster"), brick: euro("brick"), timber, white, jp, cabin, adobe };
export const HOUSE_KINDS: Record<string, readonly (readonly [string, number])[]> = {
  "wooden-house": [["vnTile", 4], ["vnThatch", 1]], "village-house": [["vnTile", 3], ["vnThatch", 2], ["stilt", 0.4]],
  "straw-hut": [["vnThatch", 1]], "tube-house": [["tube", 1]], "colonial-house": [["colonial", 1]], "stilt-house": [["stilt", 1]],
  "stone-house": [["stone", 3], ["plaster", 2]], "timber-house": [["timber", 1]], "white-house": [["white", 1]], "japanese-house": [["jp", 1]],
  "brick-building": [["brick", 1]], "log-cabin": [["cabin", 1]], "arab-house": [["adobe", 1]], cottage: [["plaster", 2], ["stone", 2], ["timber", 1], ["cabin", 1]],
  "town-house": [["tube", 2], ["colonial", 1]], "euro-house": [["stone", 2], ["plaster", 2], ["timber", 1], ["brick", 1]],
};
export function drawHouse(kind: string, v: number, S: Size, night = false): React.ReactNode {
  const r = rng(v * 4099 + 7);
  const st = r.weighted(HOUSE_KINDS[kind] ?? HOUSE_KINDS["village-house"]!);
  return HOUSES[st]!({ r, id: clipId("house", kind, v), n: 0, night }, S);
}
/** The front door of house `kind` / `v` in its own units (bottom-centre origin, y up = negative): the ground-floor door
 *  nearest the ground, the biggest one on a tie. Runs the same seeded drawing and records its Door() calls. */
const doorCache = new Map<string, { cx: number; base: number; w: number; h: number } | null>();
export function houseDoor(kind: string, v: number, S: Size): { cx: number; base: number; w: number; h: number } | null {
  const key = `${kind}|${v}|${S.w}|${S.h}`;
  if (doorCache.has(key)) return doorCache.get(key)!;
  const found: NonNullable<typeof DOORS> = [];
  DOORS = found;
  try { drawHouse(kind, v, S); } finally { DOORS = null; }
  const best = [...found].sort((a, b) => Math.abs(a.base) - Math.abs(b.base) || b.w * b.h - a.w * a.h)[0] ?? null;
  doorCache.set(key, best);
  return best;
}
