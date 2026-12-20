/** Vector backgrounds: the whole set drawn from the prop library in the puppets' own line, so set, puppets and props are
 *  one drawing (no AI picture). A BgSet (bookvid/stories/vectorbg.py compose()) names the colours, the far band and the
 *  pieces; the layout is fixed in frame units, like a painted backdrop, whatever the shot.
 *    outdoor: sky + clouds, far band (hedge / hills / dunes / sea / city / forest) on the horizon, ground with grass marks,
 *             pieces standing between the horizon and the cast (d = 0 at the horizon … 1 just behind the cast).
 *    indoor:  back wall + skirting + floor with boards, pieces standing against the wall. */
import React from "react";
import { PROP_GEO, SceneProp, grounded } from "../puppet/Props";
import { Foliage, InkFilter, NightCtx, leafyPath, unionOutline } from "../puppet/sets/kit";
import { genDraw } from "../puppet/gen";
import { dark, light, shade as hexShade } from "../puppet/gen/core";
import { AirInterior } from "./Aircraft";
import { Cloud, GrassDressing, GroundPath, PathKind, PathShape, TreeLine } from "./Ground";
import { bgDoor } from "./doors";
import { type Atmo, SunDisc, skyOf } from "./Atmos";

export type BgPiece = { kind: string; x: number; d?: number; flip?: boolean; /** variation seed: the same kind is drawn differently */ v?: number; /** size multiplier */ s?: number };
export type BgSet = {
  mode: "out" | "in" | "sky";
  seed?: number;
  sky?: string; ground?: string; far?: string; farKind?: "hedge" | "hills" | "dunes" | "sea" | "city" | "town" | "forest" | "mountains" | "terraces" | "tea" | "bamboo" | "none";
  groundKind?: "grass" | "dirt" | "sand" | "paved" | "snow" | "water";
  wall?: string; floor?: string; trim?: string; wallKind?: "plain" | "planks" | "bricks" | "stone" | "paper" | "rock";
  night?: boolean;
  /** grey overcast / rain sky: more, darker clouds */
  cloudy?: boolean;
  /** indoor: "old" timber house (default), "palace" hall, "modern" room */
  /** a tropical place: banana leaves may frame the foreground */
  tropic?: boolean;
  style?: "old" | "palace" | "modern" | "bare" | "cabin" | "cockpit";
  /** indoor rug colour (old houses) */
  rug?: string;
  /** foreground plants at the bottom corners (default on outdoors) */
  fg?: boolean;
  /** indoor: a door in the back wall at this x (0–1) */
  door?: number;
  /** a path or road on the ground */
  path?: PathKind; pathShape?: PathShape;
  /** far tree line / village drawn from generated trees and houses (kinds) */
  farTrees?: string[]; farHouses?: string[];
  /** sky gradient top colour (the bottom is `sky`): every place its own sky, not one stock blue */
  skyTop?: string;
  /** outdoor: a river running across the middle distance (the far bank is the far band) */
  river?: boolean; water?: string;
  /** indoor architecture (2026-12-10, rooms no longer all one shell): timber frame, plaster walls with mouldings,
   *  attic under a sloping roof, stone hall with gothic arches, thatched hut with woven bamboo walls */
  shell?: "timber" | "plaster" | "garret" | "vault" | "hut" | "bare";
  /** indoor: seen into a corner, the side wall on the left (-1) or right (1) */
  corner?: -1 | 0 | 1;
  floorKind?: "boards" | "tiles" | "flags" | "tatami" | "earth" | "carpet";
  rugShape?: "none" | "rect" | "oval" | "runner";
  /** plaster walls: wallpaper */
  paper?: "plain" | "stripes" | "dots";
  /** where the daylight beam comes from */
  lightSide?: -1 | 1;
  /** 2.5D atmosphere (story/Atmos.tsx): time of day and weather, parsed from the place's light */
  time?: import("./Atmos").Time; weather?: import("./Atmos").Weather;
  pieces: BgPiece[];
};

const INK = "#141212";
const rnd = (seed: number) => {
  let s = seed % 2147483647 || 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
const shade = (hex: string, f: number) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

/** k0: puppet-unit → px at the backdrop's reference scale (a wide-shot puppet) */
/** layer (outdoor sets only): "far" = sky, clouds, far band and tree line (StoryVideo moves it less than the ground: parallax);
 *  "near" = the ground and the pieces standing on it. Omitted = the whole backdrop in one picture. */
export type BgLayer = "far" | "near" | "mid" | "ground";
/** 2.5D (story/look25.tsx) splits "near" in two: "mid" = only the pieces nearer the horizon than MID_D (their own plane),
 *  "ground" = the ground and the remaining pieces */
const MID_D = 0.34;

/** Haze: pieces further back are veiled toward the sky colour (atmospheric perspective), in a few steps. */
const HAZE_STEPS = [0.3, 0.22, 0.15, 0.08];
const hazeStep = (d: number) => (d >= 0.6 ? -1 : Math.min(HAZE_STEPS.length - 1, Math.floor((d / 0.6) * HAZE_STEPS.length)));
const rgb01 = (hex: string) => { const n = parseInt(hex.replace(/^#/, "").slice(0, 6), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255] as const; };

export const VectorBg: React.FC<{ set: BgSet; W: number; H: number; t: number; layer?: BgLayer; atmo?: Atmo | null }> = ({ set, W, H, t, layer, atmo }) => {
  const r = rnd((set.seed ?? 1) * 9301 + 49297);
  const k0 = (0.34 * H) / (760 * 0.85);
  const sw = Math.max(3, H / 280);  // ink weight in px (matches props / puppets at the wide scale)
  const ink = { stroke: INK, strokeWidth: sw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const out = set.mode !== "in";
  const hz = out ? 0.6 * H : 0.64 * H;  // horizon / wall foot
  const pieces = layer === "far" ? [] : [...set.pieces].filter((p) => layer === "mid" ? (p.d ?? 0.3) < MID_D : layer === "ground" ? (p.d ?? 0.3) >= MID_D : true)
    .sort((a, b) => (a.d ?? 0) - (b.d ?? 0));
  const skyHex = set.night ? "#253159" : (set.sky ?? "#A9D3E6");
  const [hr, hg, hb] = rgb01(skyHex.startsWith("#") ? skyHex : "#A9D3E6");
  const place = (p: BgPiece) => {
    const d = Math.max(0, Math.min(1, p.d ?? 0.3));
    const y = out ? hz + 0.02 * H + d * 0.2 * H : hz + d * 0.06 * H;
    const k = k0 * (out ? 0.95 + 0.6 * d : 0.95 + 0.1 * d) * (p.s ?? 1);
    return { y, k };
  };
  return (
    <NightCtx.Provider value={!!set.night}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, overflow: layer === "far" || layer === "mid" ? "visible" : undefined }}>
      <defs>
        <filter id="vbg-wob" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={set.seed ?? 3} />
          <feDisplacementMap in="SourceGraphic" scale={sw * 1.4} xChannelSelector="R" yChannelSelector="G" />
        </filter>
        <InkFilter id="vbg-cel" seed={(set.seed ?? 3) % 97} wobble={0} shade={0.22} />
        {out && HAZE_STEPS.map((h, i) => (
          <filter key={i} id={`vbg-haze${i}`} x="-5%" y="-5%" width="110%" height="110%" colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={`${1 - h} 0 0 0 ${hr * h} 0 ${1 - h} 0 0 ${hg * h} 0 0 ${1 - h} 0 ${hb * h} 0 0 0 1 0`} />
          </filter>
        ))}
        {/* night tint as a filter (keeps sky/moon/stars crisp while darkening the terrain, trees, and rooms) */}
        <filter id="vbg-night" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.52 0 0 0 0 0 0.535 0 0 0 0 0 0.615 0 0 0 0 0 1 0" /></filter>
      </defs>
      <g filter={set.night && (layer === "near" || layer === "mid" || layer === "ground" || set.mode === "in") ? "url(#vbg-night)" : undefined}>
      <g filter="url(#vbg-wob)">
        {set.mode === "sky" ? <Sky set={set} W={W} H={H} hz={hz} r={r} ink={ink} sw={sw} t={t} /> : out ? <Outdoor set={set} W={W} H={H} hz={hz} r={r} ink={ink} sw={sw} t={t} k0={k0} layer={layer} atmo={atmo} /> : set.style === "cabin" || set.style === "cockpit" ? <AirInterior W={W} H={H} hz={hz} sw={sw} seed={set.seed ?? 1} night={set.night} style={set.style} /> : <Indoor set={set} W={W} H={H} hz={hz} r={r} ink={ink} sw={sw} />}
        {pieces.map((p, i) => {
          const { y, k } = place(p);
          const hz_ = out && set.mode === "out" ? hazeStep(p.d ?? 0.3) : -1;
          return (
            <g key={i} transform={`translate(${p.x * W} ${y}) scale(${(p.flip ? -1 : 1) * k} ${k})`} filter={hz_ >= 0 ? `url(#vbg-haze${hz_})` : undefined}>
              {grounded(p.kind) && (
                // the shade a piece throws on the ground: wide and soft under trees, a contact band under the rest
                <ellipse cx={(p.flip ? -1 : 1) * 0.08 * (PROP_GEO[p.kind]?.w ?? 300)} cy={-6} rx={0.55 * (PROP_GEO[p.kind]?.w ?? 300)} ry={Math.max(18, 0.07 * (PROP_GEO[p.kind]?.w ?? 300))} fill="rgba(40,30,10,0.16)" />
              )}
              <g filter="url(#vbg-cel)">
                <SceneProp kind={p.kind} t={t} part="back" v={p.v ?? (set.seed ?? 1) * 1009 + i * 7919} night={set.night} />
                <SceneProp kind={p.kind} t={t} part="front" v={p.v ?? (set.seed ?? 1) * 1009 + i * 7919} night={set.night} />
              </g>
            </g>
          );
        })}
      </g>
      </g>
      {set.night && set.mode === "in" && <ellipse cx={0.5 * W} cy={0.38 * H} rx={0.48 * W} ry={0.42 * H} fill="#FFC870" opacity={0.12} />}
    </svg>
    </NightCtx.Provider>
  );
};

type Part = { set: BgSet; W: number; H: number; hz: number; r: () => number; ink: Record<string, unknown>; sw: number; t?: number; k0?: number; layer?: BgLayer; atmo?: Atmo | null };

const Outdoor: React.FC<Part> = ({ set: set0, W, H, hz, r, ink, sw, t = 0, k0 = 1, layer, atmo }) => {
  // 2.5D atmosphere: the sky of the time and weather (leaning toward the place's own colour), grey clouds when overcast
  const ov = !!atmo && ["cloudy", "rain", "storm", "snow", "fog"].includes(atmo.weather);
  const sk = atmo ? skyOf(atmo, set0.sky) : null;
  const set: BgSet = atmo ? { ...set0, cloudy: set0.cloudy || ov, ...(atmo.time !== "night" && sk ? { skyTop: sk[0], sky: sk[1] } : {}) } : set0;
  const showFar = layer === undefined || layer === "far", showNear = layer === undefined || layer === "near" || layer === "ground";
  const sky = set.sky ?? "#A9D3E6", ground = set.ground ?? "#93B56A", far = set.far ?? shade(ground, 0.86);
  const nc = set.cloudy ? 6 : 3;
  const clouds = Array.from({ length: nc }, (_, i) => ({ x: ((0.12 + i) / nc + 0.1 * r()) * W, y: (0.06 + (set.cloudy ? 0.08 : 0.14) * r()) * H, s: (set.cloudy ? 1.1 : 0.7) + 0.6 * r() }));
  // grass tufts: denser and bigger toward the viewer, a few sizes, some lighter (sunlit) and some darker
  // grass grows in clumps (a few tufts together), not evenly sprinkled
  const clumps = Array.from({ length: 26 }, () => { const u = r() ** 0.75; return { x: r() * W, y: hz + 0.03 * H + u * (H - hz - 0.02 * H) }; });
  const tufts = clumps.flatMap((c) => Array.from({ length: 2 + Math.floor(r() * 4) }, () => {
    const sp = (0.02 + 0.05 * (c.y - hz) / (H - hz)) * W;
    return { x: c.x + (r() - 0.5) * sp, y: Math.min(H - 2, c.y + (r() - 0.5) * sp * 0.25), s: 0.5 + 0.9 * r(), n: 3 + Math.floor(r() * 4), lt: r() < 0.35, lean: (r() - 0.5) * 0.6 };
  })).sort((a, b) => a.y - b.y);
  const band = (() => {
    const kind = set.farKind ?? "hedge";
    if (kind === "none") return null;
    if (kind === "sea") return <g><rect x={-10} y={hz - 0.1 * H} width={W + 20} height={0.1 * H + 2} fill="#6FAFCF" {...ink} />
      {Array.from({ length: 7 }, (_, i) => <path key={i} d={`M ${(i * 0.15 + 0.05 * r()) * W} ${hz - (0.02 + 0.06 * r()) * H} q ${0.02 * W} ${-0.006 * H} ${0.04 * W} 0`} fill="none" stroke="#FFFFFF" strokeWidth={sw * 0.8} strokeLinecap="round" />)}</g>;
    if (kind === "hills" || kind === "mountains") {
      const hh = kind === "mountains" ? 0.36 : 0.16;
      return <g>{[0, 1, 2].map((i) => { const cx = (i * 0.45 - 0.05 + 0.1 * r()) * W, w = (0.4 + 0.2 * r()) * W, h = (hh * (0.7 + 0.5 * r())) * H;
        return kind === "mountains"
          ? <path key={i} d={`M ${cx - w / 2} ${hz} L ${cx - w * 0.08} ${hz - h} L ${cx + w * 0.05} ${hz - h * 0.92} L ${cx + w / 2} ${hz} Z`} fill={shade(far, 0.92 + 0.1 * i)} {...ink} />
          : <path key={i} d={`M ${cx - w / 2} ${hz} Q ${cx} ${hz - 2 * h} ${cx + w / 2} ${hz} Z`} fill={shade(far, 0.94 + 0.08 * i)} {...ink} />; })}</g>;
    }
    if (kind === "dunes") return <g>{[0, 1].map((i) => <path key={i} d={`M -20 ${hz - (0.04 + 0.05 * i) * H} Q ${W * (0.3 + 0.2 * i)} ${hz - (0.2 - 0.06 * i) * H} ${W * 0.6} ${hz - 0.07 * H} T ${W + 20} ${hz - (0.1 - 0.04 * i) * H} L ${W + 20} ${hz} L -20 ${hz} Z`} fill={shade(far, 1.04 - 0.08 * i)} {...ink} />)}</g>;
    if (kind === "terraces") return <g>{Array.from({ length: 5 }, (_, i) => { const y = hz - (i + 1) * 0.035 * H, inset = i * 0.06 * W;
      return <path key={i} d={`M ${inset - 0.1 * W} ${y + 0.035 * H} Q ${W / 2} ${y - 0.02 * H} ${W - inset + 0.1 * W} ${y + 0.035 * H} L ${W - inset + 0.1 * W} ${y + 0.045 * H} L ${inset - 0.1 * W} ${y + 0.045 * H} Z`} fill={shade(far, 1.08 - i * 0.05)} {...ink} />; })}</g>;
    if (kind === "tea") return <g>{[0, 1].map((i) => { const cx = (0.3 + 0.45 * i) * W, w = 0.6 * W, h = (0.14 - 0.03 * i) * H;
      return <g key={i}><path d={`M ${cx - w / 2} ${hz} Q ${cx} ${hz - 2 * h} ${cx + w / 2} ${hz} Z`} fill={shade(far, 1 - 0.08 * i)} {...ink} />
        {Array.from({ length: 5 }, (_, k) => <path key={k} d={`M ${cx - w * (0.4 - k * 0.07)} ${hz - k * h * 0.3} Q ${cx} ${hz - k * h * 0.3 - h * 0.35} ${cx + w * (0.4 - k * 0.07)} ${hz - k * h * 0.3}`} fill="none" stroke={shade(far, 0.7)} strokeWidth={sw * 0.8} strokeDasharray={`${sw * 3} ${sw * 1.5}`} />)}</g>; })}</g>;
    if (kind === "bamboo") {
      // a village bamboo hedge (lũy tre) seen from afar: soft, drooping plume clumps of uneven height, a darker underside
      // and a few culms showing at the foot, never a saw-tooth ridge
      const out: React.ReactNode[] = [];
      let x = -0.04 * W, i = 0;
      while (x < W * 1.04) {
        const w = (0.06 + 0.07 * r()) * W, h = (0.09 + 0.1 * r()) * H, cx = x + w / 2;
        const bs = Array.from({ length: 6 }, (_, k) => { const u = k / 5; return [cx + (u - 0.5) * w * 0.8, hz - h * (0.35 + 0.65 * Math.sin(Math.PI * (0.15 + 0.7 * u))) * (0.85 + 0.3 * r()), w * (0.16 + 0.08 * r())] as const; });
        bs.push([cx, hz - h * 0.2, w * 0.35] as const);
        const d = leafyPath(unionOutline(bs, Math.max(14, w * 0.09)), 0.5);
        const c = hexShade(far, 0.9 + 0.18 * r()), id = `vbg-bamboo-${i}`;
        out.push(<g key={i}>
          <defs><clipPath id={id}><path d={d} /></clipPath></defs>
          <path d={d} fill={c} />
          <g clipPath={`url(#${id})`}><rect x={cx - w} y={hz - h * 0.22} width={2 * w} height={h} fill={dark(c, 0.1)} />
            {Array.from({ length: 4 }, (_, k) => { const sx = cx + (k / 3 - 0.5) * w * 0.5; return <path key={k} d={`M ${sx} ${hz} Q ${sx + w * 0.04} ${hz - h * 0.5} ${sx + w * (k % 2 ? 0.12 : -0.1)} ${hz - h * 0.85}`} fill="none" stroke={dark(c, 0.4)} strokeWidth={sw * 0.9} />; })}
            <ellipse cx={cx - w * 0.15} cy={hz - h * 0.8} rx={w * 0.25} ry={h * 0.18} fill={light(c, 0.12)} /></g>
          <path d={d} fill="none" {...ink} />
        </g>);
        x += w * (0.55 + 0.25 * r()); i++;
      }
      return <g>{out}</g>;
    }
    if (kind === "town") {
      // a far skyline of a real town: two rows (the back one paler), houses of different widths / heights / roof kinds and
      // colours, chimneys here and there, a bell tower, a few tree tops between the roofs — never a row of identical boxes
      const roofs = ["#C9805A", "#B86A4A", "#8E6A5A", "#6E7480", "#A8573E", "#D49A6A"];
      const s = Math.min(W, H);
      const row = (yb: number, scale: number, pale: number, seed: number) => {
        const out: React.ReactNode[] = [];
        let x = -0.03 * W - r() * 0.04 * W, i = 0;
        while (x < W * 1.02) {
          const kind2 = r();
          const w = (0.05 + 0.06 * r()) * s * scale * 1.6, h = (0.04 + 0.06 * r()) * s * scale * 1.6;
          const wall = shade(far, (0.9 + 0.18 * r()) * pale), rc = shade(roofs[Math.floor(r() * roofs.length)]!, pale);
          if (kind2 < 0.07 && seed === 1) {  // bell tower
            const tw = 0.03 * s, th = 0.16 * s;
            out.push(<g key={`t${i}`}><rect x={x} y={yb - th} width={tw} height={th} fill={wall} {...ink} /><path d={`M ${x - 4} ${yb - th} L ${x + tw / 2} ${yb - th - 0.05 * s} L ${x + tw + 4} ${yb - th} Z`} fill={rc} {...ink} />
              <rect x={x + tw * 0.3} y={yb - th * 0.8} width={tw * 0.4} height={th * 0.18} fill={shade(wall, 0.6)} /></g>);
            x += tw + 0.01 * W; i++; continue;
          }
          if (kind2 > 0.88) {  // tree tops between the houses
            const tr = (0.025 + 0.015 * r()) * s;
            out.push(<g key={`g${i}`}><circle cx={x + tr} cy={yb - tr * 1.2} r={tr} fill={shade("#7FA45A", pale)} {...ink} /><circle cx={x + tr * 2.1} cy={yb - tr} r={tr * 0.8} fill={shade("#6E9A4C", pale)} {...ink} /></g>);
            x += tr * 2.6; i++; continue;
          }
          const roofH = (0.022 + 0.02 * r()) * s * scale * 1.6, flat = kind2 < 0.25, hip = kind2 > 0.65;
          out.push(<g key={i}>
            <rect x={x} y={yb - h} width={w} height={h} fill={wall} {...ink} />
            {flat ? <rect x={x - 3} y={yb - h - 8} width={w + 6} height={10} fill={rc} {...ink} />
              : hip ? <path d={`M ${x - 5} ${yb - h} L ${x + w * 0.2} ${yb - h - roofH} L ${x + w * 0.8} ${yb - h - roofH} L ${x + w + 5} ${yb - h} Z`} fill={rc} {...ink} />
              : <path d={`M ${x - 5} ${yb - h} L ${x + w / 2} ${yb - h - roofH} L ${x + w + 5} ${yb - h} Z`} fill={rc} {...ink} />}
            {!flat && r() < 0.45 && <rect x={x + w * 0.7} y={yb - h - roofH * 0.9} width={w * 0.1} height={roofH * 0.6} fill={shade("#9A6A56", pale)} {...ink} />}
            {(() => { const nw = Math.max(1, Math.round(w / (0.04 * s))); const ww = Math.min(w * 0.14, (w / nw) * 0.4); return Array.from({ length: nw }, (_, k) => <rect key={k} x={x + (k + 0.5) * (w / nw) - ww / 2} y={yb - h * 0.72} width={ww} height={h * 0.28} fill={shade(wall, 0.62)} />); })()}
          </g>);
          x += w + (r() < 0.3 ? 0.008 * W : 0);
          i++;
        }
        return out;
      };
      return <g>{row(hz - 0.03 * H, 0.75, 1.08, 0)}{row(hz, 1, 1, 1)}</g>;
    }
    if (kind === "city") return <g>{Array.from({ length: 12 }, (_, i) => { const w = (0.06 + 0.05 * r()) * W, h = (0.08 + 0.18 * r()) * H, x = (i / 12) * W * 1.05 - 0.02 * W;
      return <g key={i}><rect x={x} y={hz - h} width={w} height={h} fill={shade(far, 0.9 + 0.2 * r())} {...ink} />
        {Array.from({ length: Math.floor(h / (0.04 * H)) }, (_, j) => <rect key={j} x={x + w * 0.25} y={hz - h + (j + 0.4) * 0.04 * H} width={w * 0.5} height={0.014 * H} fill={shade(far, 1.25)} />)}</g>; })}</g>;
    // hedge / forest: a continuous row of rounded bushes (tree crowns for a forest) along the horizon
    const tall = kind === "forest" ? 0.17 : 0.07;
    const blobs = Array.from({ length: 16 }, (_, i) => ({ x: (i / 15) * W * 1.06 - 0.03 * W, r: (0.04 + 0.03 * r()) * H * (kind === "forest" ? 1.5 : 1), y: hz - tall * H * (0.6 + 0.5 * r()) }));
    // the band is a row of leafy masses drawn like the trees (Foliage: one silhouette, shaded underside, sunlit top)
    const seg = 5, per = Math.ceil(blobs.length / seg);
    return <g>{kind === "forest" && blobs.map((b, i) => <rect key={i} x={b.x - 0.006 * H} y={b.y} width={0.012 * H} height={hz - b.y} fill="#6A5038" {...ink} />)}
      {Array.from({ length: seg }, (_, k) => {
        const part = blobs.slice(Math.max(0, k * per - 1), (k + 1) * per + 1);
        const bs = [...part.map((b) => [b.x, b.y, b.r] as const), ...part.map((b) => [b.x, hz + b.r * 0.4, b.r * 1.05] as const)];
        return <Foliage key={k} bs={bs} color={far} sw={sw} />;
      })}</g>;
  })();
  return (
    <g>
      <defs><linearGradient id="vbg-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={set.skyTop ?? (set.night ? "#121A38" : shade(sky, 0.93))} /><stop offset="1" stopColor={set.night ? (set.sky ?? "#253159") : shade(sky, 1.1)} /></linearGradient></defs>
      {showFar && <rect x={layer === "far" ? -0.2 * W : 0} y={layer === "far" ? -0.2 * H : 0} width={layer === "far" ? 1.4 * W : W} height={hz + 4 + (layer === "far" ? 0.2 * H : 0)} fill="url(#vbg-sky)" />}
      {showFar && atmo && <SunDisc a={atmo} W={W} H={H} seed={set.seed ?? 1} sw={sw} />}
      {showFar && set.night && <g>{Array.from({ length: 44 }, (_, i) => <circle key={i} cx={((i * 0.618) % 1) * W} cy={((i * 0.377) % 1) * hz * 0.8} r={sw * (0.4 + (i % 3) * 0.3)} fill="#FFF6D0" opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />)}
        <circle cx={0.8 * W} cy={0.14 * H} r={0.13 * H} fill="#C8D8FF" opacity={0.12} /><circle cx={0.8 * W} cy={0.14 * H} r={0.085 * H} fill="#E6EEFF" opacity={0.18} />
        <circle cx={0.8 * W} cy={0.14 * H} r={0.055 * H} fill="#FFF3C8" {...ink} /><circle cx={0.785 * W} cy={0.13 * H} r={0.011 * H} fill="#F0E0A8" /><circle cx={0.815 * W} cy={0.16 * H} r={0.008 * H} fill="#F0E0A8" /></g>}
      {showFar && clouds.map((c, i) => <g key={i} transform={`translate(${((t * 6 * (i + 1)) % W) * 0.02} 0)`}><Cloud x={c.x} y={c.y + 0.04 * H} w={0.16 * W * c.s} seed={(set.seed ?? 1) * 13 + i} sw={sw} grey={set.cloudy} night={set.night} /></g>)}
      {showFar && <g filter={set.night ? "url(#vbg-night)" : undefined}>{band}
      {(set.farTrees?.length || ((set.farKind === "hedge" || set.farKind === "forest" || set.farKind === "hills") && (set.seed ?? 0) % 5 < 3)) && (
        <TreeLine W={W} H={H} hz={hz} seed={set.seed ?? 1} k0={k0} far={far} dense={set.farKind === "forest" ? 1.6 : 1} night={set.night}
          kinds={set.farTrees?.length ? set.farTrees : set.farKind === "forest" ? ["big-tree", "pine-tree", "tree", "pine-tree"] : ["big-tree", "tree", "cypress-tree", "bamboo-clump"]} houses={set.farHouses ?? []} />
      )}</g>}
      {layer === "far" && <rect x={-0.2 * W} y={hz} width={1.4 * W} height={0.6 * H} fill={set.night ? shade(ground, 0.52) : ground} />}
      {showNear && <>
      <rect x={-10} y={hz} width={W + 20} height={H - hz + 10} fill={ground} {...ink} />
      <rect x={-10} y={hz + sw} width={W + 20} height={0.03 * H} fill={shade(ground, 0.94)} />
      {/* open water: rows of wave crests, bigger toward the viewer, moving */}
      {set.groundKind === "water" && Array.from({ length: 7 }, (_, row) => { const y = hz + ((row + 1) / 8) ** 1.4 * (H - hz), a = (0.006 + 0.012 * row / 7) * H, wl = (0.04 + 0.03 * row / 7) * W, ph = (t * (20 + row * 8)) % wl;
        return <path key={`wv${row}`} d={`M ${-wl + ph} ${y} ` + Array.from({ length: Math.ceil(W / wl) + 2 }, () => `q ${wl / 4} ${-a * 2} ${wl / 2} 0 q ${wl / 4} ${a * 0.6} ${wl / 2} 0`).join(" ")} fill="none" stroke={row % 2 ? "#F4F8FA" : shade(ground, 0.75)} strokeWidth={sw * (0.6 + row * 0.12)} strokeLinecap="round" />; })}
      {/* worn patches on the ground (bare earth on grass, darker damp spots on dirt / sand), like the painted reference */}
      {Array.from({ length: 7 }, (_, i) => {
        const cx = (0.05 + 0.9 * r()) * W, cy = hz + (0.15 + 0.75 * r()) * (H - hz), rx = (0.06 + 0.08 * r()) * W * (0.6 + (cy - hz) / (H - hz)), ry = rx * (0.12 + 0.06 * r());
        if (set.groundKind === "water") return null;
        const kind = set.groundKind ?? "grass", c = kind === "grass" ? shade(ground, 1.1) : kind === "snow" ? shade(ground, 0.95) : shade(ground, 0.92);
        const wob = Array.from({ length: 10 }, (_, j) => { const a = (j / 10) * Math.PI * 2, f = 0.8 + 0.35 * r(); return `${j ? "L" : "M"} ${cx + rx * f * Math.cos(a)} ${cy + ry * f * Math.sin(a)}`; }).join(" ") + " Z";
        return <path key={`patch${i}`} d={wob} fill={c} opacity={0.7} />;
      })}
      {(set.groundKind ?? "grass") === "paved" && Array.from({ length: 60 }, (_, i) => { const y = hz + 0.03 * H + r() ** 0.8 * (H - hz), s = (0.5 + (y - hz) / (H - hz)) * 0.02 * H;
        return <path key={`c${i}`} d={`M ${r() * W} ${y} q ${s} ${-0.3 * s} ${2 * s} 0`} fill="none" stroke={shade(ground, 0.72)} strokeWidth={sw * 0.6} strokeLinecap="round" />; })}
      {/* the ground darkens toward the viewer (depth), as in a painted backdrop */}
      <defs><linearGradient id="vbg-gd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#2A1A10" stopOpacity={0.16} /></linearGradient></defs>
      <rect x={-10} y={hz} width={W + 20} height={H - hz + 10} fill="url(#vbg-gd)" />
      {/* grass fringe along the horizon */}
      {["grass", "dirt"].includes(set.groundKind ?? "grass") && (
        <path d={Array.from({ length: 120 }, (_, i) => { const x = (i / 119) * W, hh = (0.006 + 0.008 * ((i * 37) % 7) / 7) * H; return `M ${x} ${hz + 2} l ${(i % 3 - 1) * 3} ${-hh}`; }).join(" ")}
          fill="none" stroke={shade(ground, 0.68)} strokeWidth={sw * 0.6} strokeLinecap="round" />
      )}
      {["grass", "dirt"].includes(set.groundKind ?? "grass") && tufts.map((g, i) => {
        // each tuft: a few tapered, slightly curved blades (filled shapes, not strokes) fanning out from one root
        const s = g.s * (0.45 + 1.1 * (g.y - hz) / (H - hz)) * 0.016 * H;
        const col = set.groundKind === "dirt" ? (g.lt ? "#9AAE62" : "#7E9450") : shade(ground, g.lt ? 1.12 : 0.72);
        const d = Array.from({ length: g.n }, (_, k) => {
          const u = g.n === 1 ? 0 : k / (g.n - 1) - 0.5, ang = u * 1.3 + g.lean, len = s * (1.1 + 0.6 * Math.cos(u * 3) + 0.3 * ((k + i) % 2));
          const bx = g.x + u * s * 0.5, tx = bx + Math.sin(ang) * len, ty = g.y - Math.cos(ang) * len, w = s * 0.14;
          const cx = bx + Math.sin(ang) * len * 0.5 + Math.cos(ang) * len * 0.12 * Math.sign(u || 1), cy = g.y - Math.cos(ang) * len * 0.5;
          return `M ${bx - w} ${g.y} Q ${cx - w} ${cy} ${tx} ${ty} Q ${cx + w} ${cy} ${bx + w} ${g.y} Z`;
        }).join(" ");
        return <path key={i} d={d} fill={col} stroke="#3A3A20" strokeOpacity={0.6} strokeWidth={sw * 0.3} strokeLinejoin="round" />;
      })}
      {(set.groundKind ?? "grass") !== "paved" && Array.from({ length: 8 }, (_, i) => { const x = r() * W, y = hz + (0.15 + 0.8 * r()) * (H - hz); return <ellipse key={`p${i}`} cx={x} cy={y} rx={0.008 * H} ry={0.004 * H} fill="none" stroke={shade(ground, 0.65)} strokeWidth={sw * 0.6} />; })}
      {set.groundKind !== "water" && <GrassDressing W={W} H={H} hz={hz} seed={set.seed ?? 1} sw={sw} ground={ground} kind={set.groundKind ?? "grass"} />}
      {set.river && set.groundKind !== "water" && (() => {
        // a river across the middle distance: wavy banks, ripples drifting with the current, a darker muddy near bank
        const wc = set.water ?? "#7DB4CE", y0 = hz + 0.006 * H, y1 = hz + 0.058 * H;
        const pts = (y: number, a: number, ph: number) => Array.from({ length: 13 }, (_, i) => [(i / 12) * (W + 40) - 20, y + a * Math.sin(i * 1.7 + ph)] as const);
        const top = pts(y0, 0.004 * H, 1), bot = pts(y1, 0.007 * H, 4);
        const line = (ps: readonly (readonly [number, number])[]) => ps.map(([x, y], i) => `${i ? "L" : "M"} ${x} ${y}`).join(" ");
        return <g>
          <path d={`${line(top)} ${line([...bot].reverse()).replace(/^M/, "L")} Z`} fill={wc} {...ink} />
          <path d={`${line(bot)} L ${W + 20} ${y1 + 0.016 * H} L -20 ${y1 + 0.016 * H} Z`} fill={shade(ground, 0.78)} />
          <path d={line(bot)} fill="none" {...ink} />
          {Array.from({ length: 16 }, (_, i) => { const y = y0 + (0.15 + 0.7 * ((i * 0.37) % 1)) * (y1 - y0), l = (0.02 + 0.02 * ((i * 0.53) % 1)) * W, x = (((i * 0.618) % 1) * W + t * 18 * (1 + (i % 3))) % (W + l) - l;
            return <path key={`rp${i}`} d={`M ${x} ${y} q ${l / 2} ${-0.003 * H} ${l} 0`} fill="none" stroke={i % 3 ? "#F4FAFC" : shade(wc, 0.8)} strokeWidth={sw * 0.7} strokeLinecap="round" />; })}
          {Array.from({ length: 6 }, (_, i) => { const x = ((i * 0.29 + 0.05) % 1) * W; return <path key={`rd${i}`} d={`M ${x} ${y1 + 0.004 * H} l ${-0.004 * W} ${-0.03 * H} M ${x + 0.006 * W} ${y1 + 0.004 * H} l ${0.002 * W} ${-0.036 * H} M ${x + 0.012 * W} ${y1 + 0.004 * H} l ${0.006 * W} ${-0.026 * H}`} stroke={shade(ground, 0.62)} strokeWidth={sw * 0.8} strokeLinecap="round" />; })}
        </g>;
      })()}
      {set.path && <GroundPath kind={set.path} shape={set.pathShape ?? "wind"} W={W} H={H} hz={hz} seed={set.seed ?? 1} sw={sw} wet={set.cloudy} ground={ground}
        to={set.pathShape === "band" ? null : bgDoor(set, W, H)} />}
      </>}
    </g>
  );
};

const Indoor: React.FC<Part> = ({ set, W, H, hz, ink, sw }) => {
  const wall = set.wall ?? "#E9D9B8", floor = set.floor ?? "#B88A5A", trim = set.trim ?? shade(floor, 0.75);
  const kind = set.wallKind ?? "plain";
  const style = set.style ?? "old";
  const fl = H - hz;
  const rock = kind === "rock";
  const shell = set.shell ?? (rock || style === "bare" ? "bare" : style === "modern" ? "plaster" : "timber");
  const floorKind = set.floorKind ?? (rock ? "earth" : style === "modern" ? "tiles" : shell === "vault" ? "flags" : shell === "hut" ? "earth" : "boards");
  const rugShape = set.rugShape ?? (style === "palace" ? "runner" : style === "old" && shell !== "bare" ? "rect" : "none");
  const corner = set.corner ?? 0;
  const ls = set.lightSide ?? -1;
  const wood = style === "palace" ? "#8E2A22" : shell === "hut" ? "#B89A62" : "#6E4A2C";
  const post = (x: number) => (
    <g><rect x={x - 0.018 * W} y={0} width={0.036 * W} height={hz} fill={wood} {...ink} />
      <rect x={x + 0.004 * W} y={0} width={0.014 * W} height={hz} fill="#1A0E08" opacity={0.28} />
      <rect x={x - 0.026 * W} y={hz - 0.03 * H} width={0.052 * W} height={0.03 * H} fill={style === "palace" ? "#C9BFAE" : shade(wood, 0.8)} {...ink} /></g>
  );
  const vertLines = Array.from({ length: 14 }, (_, i) => (i + 0.5) * (W / 14));
  // perspective helpers for the floor: a row at depth u (0 = wall foot, 1 = bottom of the frame), a column x at the wall foot
  const rowY = (u: number) => hz + fl * u ** 1.3;
  const colX = (x: number, u: number) => W / 2 + (x - W / 2) * (1 + 0.6 * u);
  const floorPattern = (() => {
    if (floorKind === "tiles") {
      const nr = 7, nc = 16;
      return <g>{Array.from({ length: nr }, (_, j) => Array.from({ length: nc }, (_, i) => {
        if ((i + j) % 2) return null;
        const u0 = j / nr, u1 = (j + 1) / nr, x0 = (i / nc) * W, x1 = ((i + 1) / nc) * W;
        return <path key={`${j}-${i}`} d={`M ${colX(x0, u0)} ${rowY(u0)} L ${colX(x1, u0)} ${rowY(u0)} L ${colX(x1, u1)} ${rowY(u1)} L ${colX(x0, u1)} ${rowY(u1)} Z`} fill={shade(floor, 0.84)} />;
      }))}
        {Array.from({ length: nr }, (_, j) => <path key={`r${j}`} d={`M 0 ${rowY(j / nr)} L ${W} ${rowY(j / nr)}`} stroke={shade(floor, 0.72)} strokeWidth={sw * 0.5} />)}
        {Array.from({ length: nc + 1 }, (_, i) => <path key={`c${i}`} d={`M ${(i / nc) * W} ${hz} L ${colX((i / nc) * W, 1)} ${H}`} stroke={shade(floor, 0.72)} strokeWidth={sw * 0.5} />)}</g>;
    }
    if (floorKind === "flags") {
      const out: React.ReactNode[] = [];
      for (let j = 0; j < 6; j++) {
        const u0 = j / 6, u1 = (j + 1) / 6;
        let x = -((j * 0.37) % 1) * 0.08 * W, i = 0;
        while (x < W) {
          const w = (0.07 + 0.05 * (((i * 7 + j * 3) % 5) / 5)) * W;
          const a = colX(x + 0.004 * W, u0), b = colX(x + w - 0.004 * W, u0), c = colX(x + w - 0.004 * W, u1), d = colX(x + 0.004 * W, u1);
          out.push(<path key={`${j}-${i}`} d={`M ${a} ${rowY(u0) + 2} L ${b} ${rowY(u0) + 2} L ${c} ${rowY(u1) - 2} L ${d} ${rowY(u1) - 2} Z`} fill={shade(floor, [1, 0.93, 1.05, 0.97][(i + j) % 4]!)} stroke={shade(floor, 0.66)} strokeWidth={sw * 0.6} strokeLinejoin="round" />);
          x += w; i++;
        }
      }
      return <g>{out}</g>;
    }
    if (floorKind === "tatami") {
      const out: React.ReactNode[] = [];
      [0, 0.45, 1].forEach((u0, j, arr) => {
        if (j === arr.length - 1) return;
        const u1 = arr[j + 1]!, n = j % 2 ? 4 : 3;
        for (let i = 0; i < n; i++) {
          const x0 = (i / n) * W, x1 = ((i + 1) / n) * W;
          out.push(<path key={`${j}-${i}`} d={`M ${colX(x0, u0)} ${rowY(u0)} L ${colX(x1, u0)} ${rowY(u0)} L ${colX(x1, u1)} ${rowY(u1)} L ${colX(x0, u1)} ${rowY(u1)} Z`} fill={shade("#CFC48A", i % 2 ? 0.96 : 1.02)} stroke="#3A3A2A" strokeWidth={sw * 1.4} />);
        }
      });
      return <g>{out}</g>;
    }
    if (floorKind === "earth") return <g>{Array.from({ length: 40 }, (_, i) => { const x = ((i * 0.618) % 1) * W, u = ((i * 0.377) % 1); return <ellipse key={i} cx={x} cy={rowY(u)} rx={(0.003 + 0.004 * u) * W} ry={(0.0015 + 0.002 * u) * W} fill={shade(floor, i % 2 ? 0.82 : 1.1)} opacity={0.7} />; })}
      {Array.from({ length: 4 }, (_, i) => <ellipse key={`w${i}`} cx={((i * 0.29 + 0.15) % 1) * W} cy={rowY(0.3 + 0.15 * i)} rx={0.12 * W} ry={0.02 * H} fill={shade(floor, 1.07)} opacity={0.5} />)}</g>;
    if (floorKind === "carpet") return <g>{Array.from({ length: 6 }, (_, j) => <path key={j} d={`M 0 ${rowY((j + 1) / 7)} L ${W} ${rowY((j + 1) / 7)}`} stroke={shade(floor, 0.9)} strokeWidth={sw * 0.4} />)}</g>;
    // wooden boards running toward the viewer, each a slightly different tone, with a few knots
    return <g>{Array.from({ length: 22 }, (_, i) => { const x0 = (i / 22) * W, x1 = ((i + 1) / 22) * W, b0 = W / 2 + (x0 - W / 2) * 1.6, b1 = W / 2 + (x1 - W / 2) * 1.6;
        return <path key={i} d={`M ${x0} ${hz} L ${x1} ${hz} L ${b1} ${H} L ${b0} ${H} Z`} fill={shade(floor, [1, 0.95, 1.04, 0.97, 1.02][(i * 3) % 5]!)} stroke={shade(floor, 0.75)} strokeWidth={sw * 0.5} />; })}
      {Array.from({ length: 7 }, (_, i) => { const x = ((i * 0.31 + 0.1) % 1) * W, y = hz + (0.2 + ((i * 0.43) % 0.7)) * fl; return <ellipse key={`k${i}`} cx={x} cy={y} rx={0.006 * W} ry={0.004 * H} fill="none" stroke={shade(floor, 0.7)} strokeWidth={sw * 0.5} />; })}</g>;
  })();
  const rugC = set.rug ?? "#B8573A";
  const rug = rock || rugShape === "none" ? null
    : rugShape === "oval" ? <g><ellipse cx={0.5 * W} cy={hz + 0.6 * fl} rx={0.22 * W} ry={0.17 * fl} fill={rugC} opacity={0.9} stroke={INK} strokeWidth={sw * 0.8} />
        <ellipse cx={0.5 * W} cy={hz + 0.6 * fl} rx={0.19 * W} ry={0.13 * fl} fill="none" stroke="#E8C88A" strokeWidth={sw * 0.8} strokeDasharray={`${sw * 3} ${sw * 2}`} /></g>
    : rugShape === "runner" ? <g><path d={`M ${0.44 * W} ${hz} L ${0.56 * W} ${hz} L ${0.66 * W} ${H} L ${0.34 * W} ${H} Z`} fill={style === "palace" ? "#A8282A" : rugC} stroke={INK} strokeWidth={sw} />
        <path d={`M ${0.452 * W} ${hz} L ${0.36 * W} ${H} M ${0.548 * W} ${hz} L ${0.64 * W} ${H}`} stroke="#D9A93B" strokeWidth={sw * 1.2} /></g>
    : <g><path d={`M ${0.3 * W} ${hz + 0.4 * fl} L ${0.7 * W} ${hz + 0.4 * fl} L ${0.76 * W} ${hz + 0.8 * fl} L ${0.24 * W} ${hz + 0.8 * fl} Z`} fill={rugC} opacity={0.85} stroke={INK} strokeWidth={sw * 0.8} />
        <path d={`M ${0.32 * W} ${hz + 0.44 * fl} L ${0.68 * W} ${hz + 0.44 * fl} L ${0.73 * W} ${hz + 0.76 * fl} L ${0.27 * W} ${hz + 0.76 * fl} Z`} fill="none" stroke="#E8C88A" strokeWidth={sw * 0.8} strokeDasharray={`${sw * 3} ${sw * 2}`} /></g>;
  // the side wall of a corner view: a slanted plane from the frame edge to the back corner, its foot running down to the viewer
  const cw = 0.16 * W;
  const side = corner === 0 ? null : (() => {
    const xe = corner < 0 ? -10 : W + 10, xc = corner < 0 ? cw : W - cw;
    const footE = hz + 0.36 * H;
    const sideWall = shade(wall, 0.84);
    const sideTone = (f: number) => shade(wall, 0.84 * f);  // shade() returns rgb(): never shade its output again
    return <g>
      <path d={`M ${xe} -10 L ${xc} -10 L ${xc} ${hz} L ${xe} ${footE} Z`} fill={sideWall} {...ink} />
      {kind === "planks" && Array.from({ length: 4 }, (_, i) => { const f = (i + 1) / 5, x = xc + (xe - xc) * f; return <path key={i} d={`M ${x} 0 L ${x} ${hz + (footE - hz) * f}`} stroke={sideTone(0.8)} strokeWidth={sw * 0.6} />; })}
      {kind === "stone" && Array.from({ length: 8 }, (_, i) => { const f = 0.15 + 0.7 * ((i * 0.41) % 1), x = xc + (xe - xc) * f, y = ((i * 0.29) % 0.85) * hz; return <rect key={i} x={Math.min(x, x + (xe - xc) * 0.12)} y={y} width={Math.abs(xe - xc) * 0.14} height={0.05 * H} rx={0.01 * H} fill={sideTone(1.05)} stroke={sideTone(0.8)} strokeWidth={sw * 0.5} />; })}
      {/* skirting along the slanted foot */}
      <path d={`M ${xc} ${hz} L ${xe} ${footE}`} stroke={trim} strokeWidth={sw * 4} />
      <path d={`M ${xc} ${hz - 0.018 * H} L ${xe} ${footE - 0.03 * H}`} stroke={INK} strokeWidth={sw * 0.8} />
      <path d={`M ${xc} -10 L ${xc} ${hz}`} {...ink} />
      <path d={`M ${xc} ${hz} L ${xe} ${footE}`} fill="none" {...ink} />
      {/* soft shadow where the two walls meet */}
      <rect x={corner < 0 ? xc : xc - 0.03 * W} y={0} width={0.03 * W} height={hz} fill="#1A0E08" opacity={0.08} />
    </g>;
  })();
  return (
    <g>
      <defs>
        <linearGradient id="vin-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(wall, 0.82)} /><stop offset="0.35" stopColor={wall} /><stop offset="1" stopColor={shade(wall, 1.03)} /></linearGradient>
        <linearGradient id="vin-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(floor, 0.86)} /><stop offset="1" stopColor={shade(floor, 1.04)} /></linearGradient>
      </defs>
      <rect x={0} y={0} width={W} height={hz} fill="url(#vin-wall)" />
      {kind === "planks" && Array.from({ length: 16 }, (_, i) => <g key={i}><rect x={i * (W / 16)} y={0} width={W / 16} height={hz} fill={shade(wall, [1, 0.96, 1.03, 0.98][i % 4]!)} opacity={0.6} /><path d={`M ${(i + 1) * (W / 16)} 0 L ${(i + 1) * (W / 16)} ${hz}`} stroke={shade(wall, 0.78)} strokeWidth={sw * 0.7} /></g>)}
      {kind === "bricks" && Array.from({ length: 14 }, (_, row) => (
        <g key={row}><path d={`M 0 ${(row + 1) * (hz / 14)} L ${W} ${(row + 1) * (hz / 14)}`} stroke={shade(wall, 0.82)} strokeWidth={sw * 0.5} />
          {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M ${(i + (row % 2) * 0.5) * (W / 19)} ${row * (hz / 14)} l 0 ${hz / 14}`} stroke={shade(wall, 0.82)} strokeWidth={sw * 0.5} />)}</g>))}
      {kind === "stone" && Array.from({ length: 30 }, (_, i) => <rect key={i} x={((i * 0.137) % 1) * W} y={((i * 0.291) % 0.9) * hz} width={(0.05 + 0.03 * (i % 3)) * W} height={0.05 * H} rx={0.01 * H} fill={shade(wall, i % 2 ? 0.95 : 1.04)} stroke={shade(wall, 0.78)} strokeWidth={sw * 0.6} />)}
      {rock && (
        <g>{Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${((i * 0.113) % 1) * W} ${(0.15 + ((i * 0.37) % 0.6)) * hz} q ${0.05 * W} ${-0.04 * H} ${0.1 * W} 0 q ${0.02 * W} ${0.05 * H} ${-0.03 * W} ${0.08 * H}`} fill="none" stroke={shade(wall, 0.72)} strokeWidth={sw * 0.8} strokeLinecap="round" />)}
          <path d={`M -10 0 L ${W + 10} 0 L ${W + 10} ${0.06 * H} ` + Array.from({ length: 12 }, (_, i) => { const x = W - (i + 0.5) * (W / 12), dpt = (0.05 + 0.08 * (((i * 7) % 5) / 5)) * H; return `L ${x + W / 40} ${0.06 * H} L ${x} ${0.06 * H + dpt} L ${x - W / 40} ${0.06 * H}`; }).join(" ") + ` L -10 ${0.06 * H} Z`} fill={shade(wall, 0.8)} {...ink} /></g>
      )}
      {kind === "paper" && Array.from({ length: 9 }, (_, i) => <path key={i} d={`M ${(i + 1) * (W / 9)} ${0.08 * H} L ${(i + 1) * (W / 9)} ${hz}`} stroke={shade(wall, 0.75)} strokeWidth={sw} />)}
      {/* wallpaper (plaster rooms) */}
      {shell === "plaster" && kind === "plain" && set.paper === "stripes" && Array.from({ length: 24 }, (_, i) => i % 2 ? null : <rect key={`sp${i}`} x={(i / 24) * W} y={0} width={W / 24} height={hz} fill={shade(wall, 0.94)} />)}
      {shell === "plaster" && kind === "plain" && set.paper === "dots" && Array.from({ length: 11 }, (_, row) => Array.from({ length: 22 }, (_, i) => <path key={`dp${row}-${i}`} d={`M ${(i + (row % 2) * 0.5) * (W / 21)} ${(row + 0.5) * (hz / 11) - 0.008 * H} l ${0.006 * H} ${0.008 * H} l ${-0.006 * H} ${0.008 * H} l ${-0.006 * H} ${-0.008 * H} Z`} fill={shade(wall, 0.88)} />))}
      {!rock && shell !== "vault" && Array.from({ length: 5 }, (_, i) => { const cx = ((i * 0.23 + 0.07) % 1) * W, cy = (0.15 + ((i * 0.37) % 0.6)) * hz, rx = (0.05 + 0.03 * (i % 3)) * W;
        return <ellipse key={`st${i}`} cx={cx} cy={cy} rx={rx} ry={rx * 0.45} fill={shade(wall, i % 2 ? 0.94 : 1.04)} opacity={0.4} />; })}
      {/* hut: woven bamboo wall (diagonal weave) */}
      {shell === "hut" && <g opacity={0.45}>{Array.from({ length: 40 }, (_, i) => <path key={`wv${i}`} d={`M ${(i / 20 - 1) * W} 0 L ${(i / 20 - 1) * W + hz} ${hz}`} stroke={shade(wall, 0.78)} strokeWidth={sw * 0.6} />)}
        {Array.from({ length: 40 }, (_, i) => <path key={`wu${i}`} d={`M ${(i / 20) * W} 0 L ${(i / 20) * W - hz} ${hz}`} stroke={shade(wall, 0.84)} strokeWidth={sw * 0.5} />)}</g>}
      {/* vault: tall pointed blind arches with shafts between them, a stone hall / church / tower */}
      {shell === "vault" && <g>{[0.2, 0.5, 0.8].map((cx, i) => { const w = 0.17 * W, top = 0.08 * H, sp = 0.36 * hz;
          const d = `M ${cx * W - w / 2} ${hz - 0.09 * H} L ${cx * W - w / 2} ${top + sp} Q ${cx * W - w / 2} ${top + 0.15 * sp} ${cx * W} ${top} Q ${cx * W + w / 2} ${top + 0.15 * sp} ${cx * W + w / 2} ${top + sp} L ${cx * W + w / 2} ${hz - 0.09 * H} Z`;
          return <g key={`ar${i}`}><path d={d} fill={shade(wall, 0.8)} {...ink} />
            <path d={d} fill="none" stroke={shade(wall, 1.08)} strokeWidth={sw * 2.2} transform={`translate(${cx * W} ${hz}) scale(0.9 0.95) translate(${-cx * W} ${-hz})`} /></g>; })}
        {[0.035, 0.35, 0.65, 0.965].map((x, i) => <g key={`sh${i}`}><rect x={x * W - 0.016 * W} y={0} width={0.032 * W} height={hz} fill={shade(wall, 1.04)} {...ink} />
          <rect x={x * W + 0.004 * W} y={0} width={0.01 * W} height={hz} fill="#1A0E08" opacity={0.12} />
          <rect x={x * W - 0.024 * W} y={hz - 0.035 * H} width={0.048 * W} height={0.035 * H} fill={shade(wall, 0.9)} {...ink} /></g>)}
        <path d={`M -10 ${0.05 * H} L ${W + 10} ${0.05 * H}`} stroke={INK} strokeWidth={sw} />
        <rect x={-10} y={0} width={W + 20} height={0.05 * H} fill={shade(wall, 0.72)} /></g>}
      {/* wainscot: a lower panel band with a rail (modern), raised panels (plaster), a darker plinth (old houses, palaces) */}
      {!rock && shell !== "vault" && shell !== "hut" && (style === "modern"
        ? <g><rect x={-10} y={hz - 0.2 * H} width={W + 20} height={0.2 * H} fill={shade(wall, 0.9)} />{Array.from({ length: 9 }, (_, i) => <rect key={i} x={(i + 0.1) * (W / 9)} y={hz - 0.17 * H} width={0.8 * (W / 9)} height={0.12 * H} fill="none" stroke={shade(wall, 0.75)} strokeWidth={sw * 0.6} />)}<rect x={-10} y={hz - 0.21 * H} width={W + 20} height={0.012 * H} fill={shade(wall, 0.78)} {...ink} strokeWidth={sw * 0.6} /></g>
        : shell === "plaster"
        ? (() => { const pc = set.trim ?? shade(wall, 0.8); return <g><rect x={-10} y={hz - 0.17 * H} width={W + 20} height={0.17 * H} fill={pc} />{Array.from({ length: 11 }, (_, i) => <rect key={i} x={(i + 0.12) * (W / 11)} y={hz - 0.145 * H} width={0.76 * (W / 11)} height={0.1 * H} fill={shade(pc, 1.07)} stroke={shade(pc, 0.78)} strokeWidth={sw * 0.6} />)}<rect x={-10} y={hz - 0.18 * H} width={W + 20} height={0.014 * H} fill={shade(pc, 0.85)} {...ink} strokeWidth={sw * 0.6} /></g>; })()
        : <g><rect x={-10} y={hz - 0.09 * H} width={W + 20} height={0.09 * H} fill={shade(wall, 0.84)} /><path d={`M -10 ${hz - 0.09 * H} L ${W + 10} ${hz - 0.09 * H}`} stroke={shade(wall, 0.7)} strokeWidth={sw * 0.8} /></g>)}
      {/* plaster: a crown moulding under the ceiling */}
      {shell === "plaster" && style !== "modern" && <g><rect x={-10} y={0} width={W + 20} height={0.045 * H} fill={shade(wall, 1.08)} {...ink} strokeWidth={sw * 0.7} />
        <rect x={-10} y={0.045 * H} width={W + 20} height={0.012 * H} fill={shade(wall, 0.86)} {...ink} strokeWidth={sw * 0.5} />
        {Array.from({ length: 40 }, (_, i) => <rect key={i} x={(i + 0.3) * (W / 40)} y={0.012 * H} width={0.008 * W} height={0.02 * H} fill={shade(wall, 0.9)} />)}</g>}
      {/* garret: the roof slopes down on both sides, rafters showing */}
      {shell === "garret" && [-1, 1].map((d) => { const xe = d < 0 ? -10 : W + 10, xt = d < 0 ? 0.3 * W : 0.7 * W, yb = 0.5 * hz;
        return <g key={`gr${d}`}><path d={`M ${xe} -10 L ${xt} -10 L ${xe} ${yb} Z`} fill={shade(wall, 0.78)} {...ink} />
          {Array.from({ length: 4 }, (_, i) => { const f = (i + 1) / 5; return <path key={i} d={`M ${xt + (xe - xt) * f} -10 L ${xe} ${yb * f}`} stroke={shade("#6E4A2C", 1)} strokeWidth={sw * 2.6} strokeLinecap="round" />; })}</g>; })}
      {shell === "garret" && <rect x={-10} y={0} width={W + 20} height={0.03 * H} fill="#6E4A2C" {...ink} />}
      {set.door !== undefined && (shell === "vault"
        ? <g><path d={`M ${set.door * W - 0.06 * W} ${hz} L ${set.door * W - 0.06 * W} ${hz - 0.3 * H} Q ${set.door * W - 0.06 * W} ${hz - 0.44 * H} ${set.door * W} ${hz - 0.47 * H} Q ${set.door * W + 0.06 * W} ${hz - 0.44 * H} ${set.door * W + 0.06 * W} ${hz - 0.3 * H} L ${set.door * W + 0.06 * W} ${hz} Z`} fill="#5A3A22" {...ink} />
            {[-0.03, 0, 0.03].map((dx) => <path key={dx} d={`M ${(set.door! + dx) * W} ${hz} L ${(set.door! + dx) * W} ${hz - 0.42 * H}`} stroke="#3A2414" strokeWidth={sw * 0.6} />)}
            {[0.12, 0.3].map((dy) => <path key={dy} d={`M ${set.door! * W - 0.05 * W} ${hz - dy * H} L ${set.door! * W + 0.03 * W} ${hz - dy * H}`} stroke="#2A2A2A" strokeWidth={sw * 1.6} />)}</g>
        : <g><rect x={set.door * W - 0.055 * W} y={hz - 0.42 * H} width={0.11 * W} height={0.42 * H} fill={shade(wall, 0.55)} {...ink} />
          <rect x={set.door * W - 0.045 * W} y={hz - 0.41 * H} width={0.09 * W} height={0.41 * H} fill={shell === "hut" ? "#9A7A48" : "#8B5E34"} {...ink} />
          <rect x={set.door * W - 0.035 * W} y={hz - 0.38 * H} width={0.07 * W} height={0.15 * H} fill="none" stroke="#5A3A22" strokeWidth={sw * 0.6} />
          <rect x={set.door * W - 0.035 * W} y={hz - 0.2 * H} width={0.07 * W} height={0.16 * H} fill="none" stroke="#5A3A22" strokeWidth={sw * 0.6} />
          <circle cx={set.door * W + 0.03 * W} cy={hz - 0.21 * H} r={0.006 * H} fill="#D9A93B" {...ink} strokeWidth={sw * 0.6} /></g>
      )}
      {/* timber frame of an old house / palace hall: posts, a ceiling beam with rafter ends, knee braces; a hut has thin bamboo posts and thatch eaves */}
      {shell === "timber" && (
        <g>{corner >= 0 && post(0.035 * W)}{corner <= 0 && post(0.965 * W)}
          <rect x={-10} y={0} width={W + 20} height={0.055 * H} fill={wood} {...ink} />
          <rect x={-10} y={0.04 * H} width={W + 20} height={0.015 * H} fill="#1A0E08" opacity={0.3} />
          {Array.from({ length: 12 }, (_, i) => <rect key={i} x={(i + 0.4) * (W / 12)} y={0.008 * H} width={0.02 * W} height={0.026 * H} fill={shade(wood, 1.25)} {...ink} strokeWidth={sw * 0.5} />)}
          {[1, -1].filter((d) => (d > 0 ? corner >= 0 : corner <= 0)).map((d) => <path key={d} d={`M ${d > 0 ? 0.053 * W : 0.947 * W} ${0.16 * H} L ${d > 0 ? 0.12 * W : 0.88 * W} ${0.055 * H}`} stroke={INK} strokeWidth={sw * 3.4} strokeLinecap="round" />)}
          {[1, -1].filter((d) => (d > 0 ? corner >= 0 : corner <= 0)).map((d) => <path key={`b${d}`} d={`M ${d > 0 ? 0.053 * W : 0.947 * W} ${0.16 * H} L ${d > 0 ? 0.12 * W : 0.88 * W} ${0.055 * H}`} stroke={wood} strokeWidth={sw * 2} strokeLinecap="round" />)}
          {style === "palace" && <rect x={-10} y={0.055 * H} width={W + 20} height={0.025 * H} fill="#C9A23B" {...ink} strokeWidth={sw * 0.6} />}</g>
      )}
      {shell === "hut" && <g>
        {[0.03, 0.97].map((x, i) => <g key={`bp${i}`}><rect x={x * W - 0.01 * W} y={0} width={0.02 * W} height={hz} rx={0.008 * W} fill={wood} {...ink} />
          {[0.25, 0.5, 0.75].map((f) => <path key={f} d={`M ${x * W - 0.01 * W} ${f * hz} L ${x * W + 0.01 * W} ${f * hz}`} stroke={shade(wood, 0.7)} strokeWidth={sw} />)}</g>)}
        <path d={`M -10 -10 L ${W + 10} -10 L ${W + 10} ${0.07 * H} ` + Array.from({ length: 48 }, (_, i) => { const x = W - (i + 0.5) * (W / 48); return `L ${x + W / 96} ${0.07 * H} L ${x} ${(0.09 + 0.03 * ((i * 7) % 5) / 5) * H} L ${x - W / 96} ${0.07 * H}`; }).join(" ") + ` L -10 ${0.07 * H} Z`} fill="#C9A85A" {...ink} />
        {Array.from({ length: 30 }, (_, i) => <path key={`th${i}`} d={`M ${(i / 30) * W} ${0.01 * H} l ${0.004 * W} ${0.06 * H}`} stroke="#9A7A3A" strokeWidth={sw * 0.6} />)}</g>}
      {style === "modern" && !rock && <rect x={-10} y={0} width={W + 20} height={0.03 * H} fill={shade(wall, 1.06)} {...ink} strokeWidth={sw * 0.6} />}
      {/* floor */}
      <rect x={-10} y={hz} width={W + 20} height={fl + 10} fill="url(#vin-floor)" {...ink} />
      {!rock && floorPattern}
      {rug}
      <rect x={-10} y={hz} width={W + 20} height={0.035 * H} fill="#1A0E08" opacity={0.14} />
      {rock ? <path d={`M -10 ${hz} Q ${W * 0.25} ${hz - 0.03 * H} ${W * 0.5} ${hz} T ${W + 10} ${hz}`} fill="none" {...ink} /> : <rect x={-10} y={hz - 0.018 * H} width={W + 20} height={0.018 * H} fill={trim} {...ink} />}
      {side}
      {/* light: a soft beam slanting in from one side (day), warm lamp glow (night) */}
      {!rock && !set.night && (ls < 0
        ? <path d={`M ${0.08 * W} 0 L ${0.3 * W} 0 L ${0.62 * W} ${H} L ${0.24 * W} ${H} Z`} fill="#FFF6D8" opacity={shell === "vault" ? 0.12 : 0.07} />
        : <path d={`M ${0.92 * W} 0 L ${0.7 * W} 0 L ${0.38 * W} ${H} L ${0.76 * W} ${H} Z`} fill="#FFF6D8" opacity={shell === "vault" ? 0.12 : 0.07} />)}
      {!rock && set.night && <ellipse cx={0.5 * W} cy={0.35 * H} rx={0.5 * W} ry={0.45 * H} fill="#FFC870" opacity={0.1} />}
      <rect x={0} y={0} width={0.1 * W} height={H} fill="#1A0E08" opacity={0.07} /><rect x={0.9 * W} y={0} width={0.1 * W} height={H} fill="#1A0E08" opacity={0.07} />
    </g>
  );
};

/** Foreground plants at the frame edges, drawn OVER the cast (the reference frame's near bushes and fronds): they frame the
 *  shot and give depth. Kept to the bottom corners (outside the cast slots, x < 9% / > 91%) so they never cover a face. */
export const VectorFg: React.FC<{ set: BgSet; W: number; H: number; t: number }> = ({ set, W, H, t }) => {
  if (set.mode !== "out" || set.fg === false || set.groundKind === "water" || set.pathShape === "band") return null;
  const r = rnd((set.seed ?? 1) * 7919 + 17);
  const sw = Math.max(3, H / 280);
  const sand = set.groundKind === "sand" || set.groundKind === "snow";
  const leaf = set.night ? "#3E5A44" : sand ? "#7A9A5A" : "#5E8E48";
  const leaf2 = set.night ? "#334C3A" : sand ? "#6A8A4A" : "#4E7A3E";
  const sides = r() < 0.35 ? [r() < 0.5 ? -1 : 1] : [-1, 1];
  // half the time a generated plant (grass clump, fern, flowering bush, agave, banana) instead of the stock fronds / bush
  const gen = r() < 0.6 ? ((set.tropic ? ["tall-grass", "fern", "flowering-bush", "spiky-plant", "bush", "tall-grass", "banana-tree"] : ["tall-grass", "fern", "flowering-bush", "bush", "tall-grass", "fern", "bush"]) as readonly string[])[Math.floor(r() * 7)]! : null;
  const kind = r() < 0.5 ? "fronds" : "bush";
  return (
    <NightCtx.Provider value={!!set.night}>
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0, zIndex: 5, pointerEvents: "none" }}>
      <defs>
        <filter id="vbg-fg-night" colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0.52 0 0 0 0 0 0.535 0 0 0 0 0 0.615 0 0 0 0 0 1 0" /></filter>
      </defs>
      <g filter={set.night ? "url(#vbg-fg-night)" : undefined}>
      {sides.map((sd) => {
        const S = Math.min(W, H);  // sized by the short side: a portrait frame gets proportionate plants
        const x0 = sd < 0 ? 0.015 * W : 0.985 * W, y0 = H + 0.02 * S, hh = (0.24 + 0.08 * r()) * S * (H > W ? 0.8 : 1), sway = Math.sin(t * 0.9 + sd) * 0.006 * W;
        if (gen) {
          const g = PROP_GEO[gen] ?? { w: 400, h: 400 }, k = (hh * (gen === "banana-tree" ? 2.4 : 1.15)) / g.h;
          return <g key={sd} transform={`translate(${x0 + sway - sd * g.w * k * 0.15} ${H + 0.01 * S}) scale(${-sd * k} ${k})`}>{genDraw(gen, (set.seed ?? 1) * 31 + (sd + 2) * 17, g, set.night)}</g>;
        }
        if (kind === "bush") {
          const bl = Array.from({ length: 6 }, (_, i) => ({ x: x0 - sd * (i * 0.018) * W, y: y0 - (0.1 + 0.45 * r()) * hh * (1 - i * 0.12), rr: (0.06 + 0.03 * r()) * S * (H > W ? 0.8 : 1) }));
          return <g key={sd} transform={`translate(${sway} 0)`}><Foliage bs={bl.map((b) => [b.x, b.y, b.rr] as const)} color={leaf} sw={sw} /></g>;
        }
        const n = 5;
        return <g key={sd}>{Array.from({ length: n }, (_, i) => {
          const a = (sd < 0 ? 60 : 120) - sd * (i * 14 - 10) + (r() - 0.5) * 10, len = hh * (0.8 + 0.4 * r()), rad = (a * Math.PI) / 180;
          const ex = x0 + len * Math.cos(rad) + sway, ey = y0 - len * Math.sin(rad), w = 0.022 * S;
          const mx = (x0 + ex) / 2 - Math.sin(rad) * w, my = (y0 + ey) / 2 - Math.cos(rad) * w;
          return <g key={i}><path d={`M ${x0} ${y0} Q ${mx + w * 2} ${my} ${ex} ${ey} Q ${mx - w * 2} ${my + w} ${x0} ${y0} Z`} fill={i % 2 ? leaf2 : leaf} stroke="#141212" strokeWidth={sw} strokeLinejoin="round" />
            <path d={`M ${x0} ${y0} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke="#141212" strokeWidth={sw * 0.5} /></g>;
        })}</g>;
      })}
      </g>
    </svg>
    </NightCtx.Provider>
  );
};

/** High in the sky: no ground, a sea of clouds below (and the ocean far down when the look says so), drifting clouds. */
const Sky: React.FC<Part> = ({ set, W, H, r, ink, sw, t = 0 }) => {
  const sky = set.sky ?? "#8FC4E8";
  const bank = (y: number, n: number, rr: number, c: string, drift: number) => {
    const bs = Array.from({ length: n }, (_, i) => [((i + 0.5) / n) * W * 1.1 - 0.05 * W + ((t * drift) % (W / n)), y + (r() - 0.5) * rr * 0.6, rr * (0.8 + 0.4 * r())] as const);
    return <Foliage bs={[...bs, ...bs.map(([x, , q]) => [x, H + q, q * 1.2] as const)]} color={c} sw={sw} />;
  };
  return (
    <g>
      <defs><linearGradient id="vsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={shade(sky, 0.85)} /><stop offset="1" stopColor={shade(sky, 1.15)} /></linearGradient></defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#vsky)" />
      {set.farKind === "sea" && <rect x={-10} y={0.62 * H} width={W + 20} height={0.4 * H} fill={set.far ?? "#6FAFCF"} {...ink} />}
      {Array.from({ length: 5 }, (_, i) => { const x = ((0.1 + i * 0.21 + t * 0.004 * (i + 1)) % 1.1) * W, y = (0.08 + 0.12 * (i % 3)) * H, s = 0.6 + 0.3 * (i % 2);
        return <path key={i} d={`M ${x - 0.08 * W * s} ${y} a ${0.03 * W * s} ${0.03 * W * s} 0 0 1 ${0.04 * W * s} ${-0.025 * W * s} a ${0.045 * W * s} ${0.045 * W * s} 0 0 1 ${0.08 * W * s} 0 a ${0.03 * W * s} ${0.03 * W * s} 0 0 1 ${0.04 * W * s} ${0.025 * W * s} Z`} fill="#FBF8F0" {...ink} strokeWidth={sw * 0.8} />; })}
      {bank(0.74 * H, 7, 0.09 * H, "#E8EEF4", 3)}
      {bank(0.86 * H, 6, 0.11 * H, "#F7F4EC", 6)}
    </g>
  );
};
