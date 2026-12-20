/** "Standee" kit (style B, 2026-12-13): the SAME Spec / Pose / Expr / Hands as the classic kit, drawn as a taller
 *  cut-out figure (about 1 : 3 head to height) with a real torso, jointed arms (shoulder → elbow → hand, with hand
 *  shapes and things held), real legs and shoes. The head is the classic kit's own head (Character.tsx Head: every
 *  hair, hat, face, expression and talking mouth), so a character looks like itself in either kit.
 *  The channel narrator in this kit is "N3": messy hair, square glasses, a hoodie in this video's colour and
 *  headphones round the neck (narratorStandee), acting in held poses (narratorHold) like Presenter.tsx.
 *  Same frame as every kit: feet at y ≈ 590–600, body centre x = 0, y down (viewBox "-260 -160 520 760"). */
import React from "react";
import type { Expr, Pose } from "./rig";
import { REST } from "./rig";
import { HeldItem } from "./Props";
import { Ant, Head, Prop, shadeOf, type Build, type HandShape, type Hands, type PropKind, type Spec } from "./Character";

const INK = "#141212";
const W = 6.2;
const SKIN = "#FCE7DC";
const BASE = 590;
const cap = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const o = { stroke: INK, strokeWidth: W, ...cap };

/** per build: overall scale (around the feet), half chest / half hip width, head scale, leg length, neck y */
type G = { s: number; wt: number; wb: number; head: number; leg: number };
const GEO: Record<Build, G> = {
  adult:    { s: 1,    wt: 50, wb: 47, head: 1.5,  leg: 182 },
  woman:    { s: 0.97, wt: 44, wb: 48, head: 1.5,  leg: 178 },
  big:      { s: 1.04, wt: 62, wb: 60, head: 1.5,  leg: 180 },
  thin:     { s: 1,    wt: 42, wb: 40, head: 1.48, leg: 186 },
  fat:      { s: 1,    wt: 60, wb: 74, head: 1.52, leg: 170 },
  old:      { s: 0.95, wt: 48, wb: 50, head: 1.5,  leg: 172 },
  oldwoman: { s: 0.91, wt: 44, wb: 52, head: 1.5,  leg: 168 },
  girl:     { s: 0.8,  wt: 40, wb: 44, head: 1.66, leg: 160 },
  boy:      { s: 0.8,  wt: 42, wb: 44, head: 1.66, leg: 160 },
  child:    { s: 0.66, wt: 42, wb: 44, head: 1.86, leg: 138 },
};
/** Stage.ts: how far the hips sit above the soles (the classic pawn: 112) */
export const STANDEE_LEGS = 182;

const LONG_TOPS = new Set(["long_bao", "quan_phuc", "robe", "monk", "dress", "ao_the", "ao_bong", "ao_dai", "tu_than", "kimono", "lab_coat"]);
const SHORT_SLEEVE = new Set(["tshirt", "polo", "short_shirt", "ao_hoc_sinh", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc"]);
const BARE_ARMS = new Set(["tank", "ao_may_o", "yem", "loincloth"]);
const RAISED = 100; // upper-arm angle above which the arm is drawn over the head

// ── hands: drawn in the forearm's frame, wrist at 0,0, fingers towards +y ───
const HandShapeG: React.FC<{ shape: HandShape; m: number; skin: string }> = ({ shape, m, skin }) => {
  const sw = W * 0.85;
  if (shape === "fist") return (
    <g>
      <ellipse cx={0} cy={12} rx={16} ry={15} fill={skin} stroke={INK} strokeWidth={sw} />
      <path d="M -9 15 Q 0 21 9 15" fill="none" stroke={INK} strokeWidth={2.6} {...cap} />
    </g>
  );
  if (shape === "point") return (
    <g>
      <path d="M -5 18 L -5 46 Q 0 52 5 46 L 5 18 Z" fill={skin} stroke={INK} strokeWidth={sw} {...cap} />
      <ellipse cx={0} cy={12} rx={15} ry={14} fill={skin} stroke={INK} strokeWidth={sw} />
      <path d="M -8 14 Q -2 20 5 16" fill="none" stroke={INK} strokeWidth={2.4} {...cap} />
    </g>
  );
  if (shape === "open" || shape === "present") return (
    <g>
      <ellipse cx={m * 15} cy={8} rx={6} ry={10} transform={`rotate(${m * -30} ${m * 15} 8)`} fill={skin} stroke={INK} strokeWidth={sw * 0.85} />
      <path d="M -13 0 Q -17 22 -9 32 Q 0 39 9 32 Q 17 22 13 0 Z" fill={skin} stroke={INK} strokeWidth={sw} {...cap} />
      <path d="M -4 22 V 32 M 4 22 V 32" stroke={INK} strokeWidth={2.4} {...cap} />
    </g>
  );
  return ( // relaxed
    <g>
      <ellipse cx={m * 11} cy={6} rx={6} ry={8} fill={skin} stroke={INK} strokeWidth={sw * 0.85} />
      <ellipse cx={0} cy={12} rx={14} ry={16} fill={skin} stroke={INK} strokeWidth={sw} />
    </g>
  );
};

const tube = (pts: [number, number][], col: string, w: number, key?: string) => {
  const d = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <g key={key}>
      <path d={d} fill="none" stroke={INK} strokeWidth={w + 2 * W} {...cap} />
      <path d={d} fill="none" stroke={col} strokeWidth={w} {...cap} />
    </g>
  );
};

const Arm: React.FC<{ side: "r" | "l"; up: number; fore: number; spec: Spec; g: G; neck: number; hand: HandShape;
  item?: string | null; prop?: PropKind | null; propTilt?: number }> = ({ side, up, fore, spec, g, neck, hand, item, prop, propTilt = 0 }) => {
  const k = side === "r" ? -1 : 1;
  const skin = spec.skin ?? SKIN;
  const sleeve = spec.sleeves ?? (SHORT_SLEEVE.has(spec.top.kind) ? "short" : BARE_ARMS.has(spec.top.kind) ? "bare" : "long");
  const col = spec.top.kind === "lab_coat" ? spec.top.main : spec.top.kind === "overalls" ? (spec.top.under ?? "#F5F1E8") : spec.top.main;
  const upCol = sleeve === "bare" ? skin : col;
  const foreCol = sleeve === "long" ? col : skin;
  const U = 76, F = 70, w = 24;
  const ru = (up * Math.PI) / 180, rf = (fore * Math.PI) / 180;
  const sx = k * (g.wt - 12), sy = neck + 26;
  const ex = sx + k * Math.sin(ru) * U, ey = sy + Math.cos(ru) * U;
  const hx = ex + k * Math.sin(rf) * F, hy = ey + Math.cos(rf) * F;
  const rot = (Math.atan2(Math.cos(rf), k * Math.sin(rf)) * 180) / Math.PI - 90;
  const m = -k;
  return (
    <g>
      {tube([[sx, sy], [ex, ey]], upCol, w + 2)}
      {tube([[ex, ey], [hx, hy]], foreCol, w)}
      {sleeve === "short" && (() => {
        const cx = sx + k * Math.sin(ru) * U * 0.55, cy = sy + Math.cos(ru) * U * 0.55, nx = Math.cos(ru), ny = -k * Math.sin(ru);
        return <path d={`M ${cx - nx * 15} ${cy - ny * 15} L ${cx + nx * 15} ${cy + ny * 15}`} stroke={INK} strokeWidth={4.5} {...cap} />;
      })()}
      {prop && (
        <g transform={`translate(${hx} ${hy + 10}) scale(1.42)`}>
          <Prop kind={prop} tilt={side === "r" ? propTilt : -propTilt} pass="outline" />
          <Prop kind={prop} tilt={side === "r" ? propTilt : -propTilt} pass="fill" />
        </g>
      )}
      <g transform={`translate(${hx} ${hy}) rotate(${rot})`}><HandShapeG shape={hand} m={m} skin={skin} /></g>
      {item && <g transform={`translate(${hx} ${hy + 14}) scale(1.5)`}><HeldItem kind={item} /></g>}
    </g>
  );
};

// ── legs (front view): a straight tube from hip to foot; walking lifts the foot, folding bends the knee outwards ──
const Legs: React.FC<{ spec: Spec; g: G; pose: Pose; hip: number; fold: number }> = ({ spec, g, pose, hip, fold }) => {
  const skin = spec.skin ?? SKIN, b = spec.bottom.kind;
  const pants = b === "pants" || (b === "none" && !LONG_TOPS.has(spec.top.kind) && !["yem", "loincloth"].includes(spec.top.kind));
  const legCol = pants ? (b === "none" ? shadeOf(spec.top.main, 0.7) : spec.bottom.color) : skin;
  const shoe = spec.shoeColor ?? (spec.feet === "boots" ? "#4A3326" : "#3A3236");
  const short = b === "shorts" || b === "shorts_striped" || b === "quan_xa_lon";
  return (
    <g>
      {(["r", "l"] as const).map((side) => {
        const k = side === "r" ? -1 : 1;
        const th = side === "r" ? pose.rt : pose.lt, sh = side === "r" ? pose.rs : pose.ls;
        const lift = Math.max(0, th - 4) * 1.1 + Math.max(0, -sh) * 0.4;
        const x0 = k * g.wb * 0.46, y0 = hip - 6;
        const fx = x0 + k * (Math.sin(((th - 2) * Math.PI) / 180) * 14 + fold * 22), fy = BASE - 12 - lift;
        const kx = (x0 + fx) / 2 + k * fold * 34, ky = (y0 + fy) / 2;
        const lw = pants ? 34 : 26;
        const rolled = b === "rolled" ? ky + 10 : null;
        return (
          <g key={side}>
            {tube([[x0, y0], [kx, ky], [fx, fy]], legCol, lw)}
            {rolled !== null && tube([[x0, y0], [kx, ky], [kx + (fx - kx) * 0.25, rolled]], spec.bottom.color, 34)}
            {short && <path d={`M ${x0 - 22} ${y0 - 4} L ${x0 + 22} ${y0 - 4} L ${x0 + 24 + k * fold * 18} ${y0 + 56 * (1 - fold * 0.5)} L ${x0 - 24 + k * fold * 18} ${y0 + 56 * (1 - fold * 0.5)} Z`} fill={spec.bottom.color} {...o} />}
            {b === "shorts_striped" && <line x1={x0 + k * 18} y1={y0} x2={x0 + k * 20} y2={y0 + 48} stroke="#FFFFFF" strokeWidth={5} {...cap} />}
            {spec.feet === "boots" && tube([[fx, fy - 46], [fx, fy - 4]], shoe, 36)}
            {spec.feet === "bare" || spec.feet === "sandals"
              ? <ellipse cx={fx + k * 4} cy={fy + 4} rx={20} ry={11} fill={skin} {...o} />
              : <path d={`M ${fx - 22 + k * 4} ${fy + 12} Q ${fx - 24 + k * 4} ${fy - 10} ${fx + k * 4} ${fy - 10} Q ${fx + 26 + k * 6} ${fy - 8} ${fx + 24 + k * 6} ${fy + 12} Z`} fill={shoe} {...o} />}
            {spec.shoeColor && spec.shoeColor !== "#3A3236" && <path d={`M ${fx - 18 + k * 4} ${fy + 6} L ${fx + 20 + k * 6} ${fy + 6}`} stroke={shadeOf(spec.shoeColor, 0.6)} strokeWidth={4} {...cap} />}
            {spec.feet === "sandals" && <path d={`M ${fx - 12 + k * 4} ${fy} L ${fx + 14 + k * 4} ${fy}`} stroke="#6E4524" strokeWidth={6} {...cap} />}
            {spec.feet === "clogs" && <rect x={fx - 22 + k * 4} y={fy + 10} width={46} height={10} rx={3} fill="#8B5E34" stroke={INK} strokeWidth={3} />}
          </g>
        );
      })}
      {short && <path d={`M ${-g.wb - 2} ${hip - 22} L ${g.wb + 2} ${hip - 22} L ${g.wb + 4} ${hip + 8} Q 0 ${hip + 14} ${-g.wb - 4} ${hip + 8} Z`} fill={spec.bottom.color} {...o} />}
      {b === "skirt" && <path d={`M ${-g.wb} ${hip - 26} L ${-g.wb - 22} ${hip + 96 * (1 - fold * 0.6)} Q 0 ${hip + 108 * (1 - fold * 0.6)} ${g.wb + 22} ${hip + 96 * (1 - fold * 0.6)} L ${g.wb} ${hip - 26} Z`} fill={spec.bottom.color} {...o} />}
    </g>
  );
};

// ── torso + clothes ──────────────────────────────────────────────────────────
const Body: React.FC<{ spec: Spec; g: G; N: number; hip: number; legSpan: number }> = ({ spec, g, N, hip, legSpan }) => {
  const t = spec.top, skin = spec.skin ?? SKIN;
  const wt = g.wt, wb = g.wb, W2 = wt * 2;
  const long = LONG_TOPS.has(t.kind);
  const H = t.kind === "ao_dai" || t.kind === "lab_coat" || t.kind === "dress" ? hip + legSpan * 0.55
    : long ? hip + legSpan * 0.86 : t.kind === "tu_than" || t.kind === "ba_ba" ? hip + 10 : hip;
  const flare = t.kind === "dress" ? 34 : long ? 14 : 0;
  const main = t.kind === "yem" || t.kind === "loincloth" ? skin : t.main;
  const trim = t.trim ?? shadeOf(t.main, 0.65);
  const under = t.under ?? shadeOf(t.main, 1.25);
  const torso = `M ${-wt} ${N + 30} Q ${-wt} ${N + 4} ${-wt + 22} ${N} L ${wt - 22} ${N} Q ${wt} ${N + 4} ${wt} ${N + 30} L ${wb + flare} ${H} Q 0 ${H + 10} ${-wb - flare} ${H} Z`;
  const thin = { stroke: INK, strokeWidth: 4.5, ...cap };
  const vneck = (depth: number, fill: string) => <path d={`M ${-W2 * 0.2} ${N} L 0 ${N + depth} L ${W2 * 0.2} ${N} Z`} fill={fill} {...thin} />;
  const placket = <line x1={0} y1={N + 14} x2={0} y2={H - 6} stroke={INK} strokeWidth={4} {...cap} />;
  const buttons = (n: number, c: string) => Array.from({ length: n }, (_, i) => <circle key={i} cx={0} cy={N + 36 + i * ((H - N - 50) / Math.max(1, n - 1))} r={4} fill={c} stroke={INK} strokeWidth={2} />);
  const collarPts = <path d={`M ${-W2 * 0.24} ${N - 2} L ${-W2 * 0.08} ${N + 26} L 0 ${N + 6} L ${W2 * 0.08} ${N + 26} L ${W2 * 0.24} ${N - 2} Z`} fill={under} {...thin} />;
  const roundNeck = <path d={`M ${-W2 * 0.22} ${N - 2} Q 0 ${N + 24} ${W2 * 0.22} ${N - 2}`} fill={skin} {...thin} />;
  return (
    <g>
      {/* the trousers' waistband shows under a short top */}
      {!long && spec.bottom.kind !== "none" && spec.bottom.kind !== "skirt" && <path d={`M ${-wb - 2} ${hip - 22} L ${wb + 2} ${hip - 22} L ${wb + 2} ${hip + 6} Q 0 ${hip + 12} ${-wb - 2} ${hip + 6} Z`} fill={spec.bottom.color} {...o} />}
      <path d={torso} fill={main} {...o} />
      <path d={`M ${wt - 10} ${N + 34} L ${wb + flare - 12} ${H - 8}`} stroke={shadeOf(main, 0.86)} strokeWidth={12} opacity={0.8} {...cap} />
      {t.kind === "tee_jacket" && <>
        <path d={`M ${-W2 * 0.2} ${N} L ${-W2 * 0.14} ${H} L ${W2 * 0.14} ${H} L ${W2 * 0.2} ${N} Q 0 ${N + 14} ${-W2 * 0.2} ${N} Z`} fill={under} {...thin} />
        {[-1, 1].map((k) => <path key={k} d={`M ${k * W2 * 0.2} ${N} L ${k * W2 * 0.07} ${N + 58} L ${k * W2 * 0.17} ${N + 52}`} fill="none" {...thin} />)}
      </>}
      {(t.kind === "tshirt" || t.kind === "short_shirt") && <>{roundNeck}{t.trim && <path d={`M ${-wt + 4} ${N + 72} L ${wt - 4} ${N + 72}`} stroke={trim} strokeWidth={12} {...cap} />}</>}
      {t.kind === "polo" && <>{vneck(34, under)}<path d={`M ${-W2 * 0.26} ${N - 2} L ${-W2 * 0.08} ${N + 24} L 0 ${N + 6} L ${W2 * 0.08} ${N + 24} L ${W2 * 0.26} ${N - 2} Z`} fill={trim} {...thin} /><circle cx={0} cy={N + 44} r={3.5} fill={INK} /></>}
      {t.kind === "shirt" && <>{collarPts}{placket}{buttons(4, trim)}</>}
      {t.kind === "tank" && <><path d={`M ${-W2 * 0.26} ${N - 2} Q 0 ${N + 50} ${W2 * 0.26} ${N - 2} Z`} fill={skin} {...thin} />{[-1, 1].map((k) => <path key={k} d={`M ${k * W2 * 0.34} ${N} L ${k * wt} ${N + 8} L ${k * wt} ${N + 50} Q ${k * W2 * 0.38} ${N + 32} ${k * W2 * 0.34} ${N} Z`} fill={skin} {...thin} />)}</>}
      {t.kind === "hoodie" && <>
        <path d={`M ${-W2 * 0.36} ${N + 2} Q 0 ${N + 40} ${W2 * 0.36} ${N + 2}`} fill="none" stroke={INK} strokeWidth={7} {...cap} />
        <path d={`M ${-W2 * 0.12} ${N + 18} L ${-W2 * 0.14} ${N + 66} M ${W2 * 0.12} ${N + 18} L ${W2 * 0.14} ${N + 66}`} stroke={t.under ?? "#F5F1E8"} strokeWidth={5} {...cap} />
        <path d={`M ${-wb * 0.62} ${H - 58} L ${wb * 0.62} ${H - 58} L ${wb * 0.7} ${H - 10} L ${-wb * 0.7} ${H - 10} Z`} fill={shadeOf(main, 0.88)} {...thin} />
      </>}
      {t.kind === "suit" && <>
        {vneck(88, under)}
        <path d={`M -6 ${N + 8} L 6 ${N + 8} L 9 ${N + 66} L 0 ${N + 80} L -9 ${N + 66} Z`} fill={trim} stroke={INK} strokeWidth={3.5} {...cap} />
        {[-1, 1].map((k) => <path key={k} d={`M ${k * W2 * 0.22} ${N} L ${k * W2 * 0.04} ${N + 88} L ${k * W2 * 0.27} ${N + 54} Z`} fill={shadeOf(main, 0.82)} {...thin} />)}
        <line x1={0} y1={N + 88} x2={0} y2={H} stroke={INK} strokeWidth={4.5} {...cap} />
      </>}
      {t.kind === "noblesse" && <>
        {vneck(104, under)}
        {[-1, 1].map((k) => <path key={k} d={`M ${k * W2 * 0.26} ${N} L ${k * W2 * 0.04} ${N + 104} L ${k * W2 * 0.34} ${N + 62} Z`} fill={shadeOf(main, 0.86)} {...thin} />)}
        <path d={`M -11 ${N + 12} L 11 ${N + 12} L 22 ${N + 78} Q 0 ${N + 92} -22 ${N + 78} Z`} fill={trim} stroke={INK} strokeWidth={4} {...cap} />
        <line x1={0} y1={N + 104} x2={0} y2={H} stroke={INK} strokeWidth={4.5} {...cap} />
      </>}
      {t.kind === "overalls" && <>
        <path d={`M ${-wt} ${N + 30} Q ${-wt} ${N + 4} ${-wt + 22} ${N} L ${wt - 22} ${N} Q ${wt} ${N + 4} ${wt} ${N + 30} L ${wt - 2} ${N + 64} L ${-wt + 2} ${N + 64} Z`} fill={under} {...o} />
        {[-1, 1].map((k) => tube([[k * W2 * 0.3, N], [k * W2 * 0.24, N + 66]], main, 14, `s${k}`))}
        <rect x={-wb * 0.5} y={N + 66} width={wb} height={44} rx={6} fill={shadeOf(main, 0.9)} stroke={INK} strokeWidth={4} />
        {[-1, 1].map((k) => <circle key={k} cx={k * W2 * 0.24} cy={N + 64} r={5} fill="#F2C94C" stroke={INK} strokeWidth={2.5} />)}
      </>}
      {t.kind === "sweater" && <>
        <path d={`M ${-W2 * 0.22} ${N} Q 0 ${N + 20} ${W2 * 0.22} ${N}`} fill="none" stroke={trim} strokeWidth={11} {...cap} />
        <path d={`M ${-wb + 4} ${H - 12} Q 0 ${H - 2} ${wb - 4} ${H - 12}`} fill="none" stroke={trim} strokeWidth={12} {...cap} />
      </>}
      {t.kind === "ba_ba" && <>{roundNeck}{placket}{buttons(4, trim)}{[-1, 1].map((k) => <rect key={k} x={k * wb * 0.55 - 13} y={H - 56} width={26} height={30} rx={5} fill={shadeOf(main, 0.9)} stroke={INK} strokeWidth={3.5} />)}</>}
      {t.kind === "ao_co_tau" && <><rect x={-W2 * 0.2} y={N - 10} width={W2 * 0.4} height={20} rx={4} fill={main} stroke={INK} strokeWidth={4.5} />{placket}{[0, 1, 2, 3].map((i) => <path key={i} d={`M -10 ${N + 32 + i * 30} L 10 ${N + 32 + i * 30}`} stroke={trim} strokeWidth={6} {...cap} />)}</>}
      {t.kind === "ao_linh" && <>
        <path d={`M ${-W2 * 0.24} ${N - 2} L ${-W2 * 0.08} ${N + 24} L 0 ${N + 6} L ${W2 * 0.08} ${N + 24} L ${W2 * 0.24} ${N - 2} Z`} fill={shadeOf(main, 0.85)} {...thin} />
        {placket}
        {[-1, 1].map((k) => <rect key={k} x={k * W2 * 0.25 - 12} y={N + 38} width={24} height={26} rx={3} fill={shadeOf(main, 0.88)} stroke={INK} strokeWidth={3.5} />)}
        <path d={`M ${-wb} ${H - 30} L ${wb} ${H - 30}`} stroke="#5C4432" strokeWidth={13} {...cap} />
        <rect x={-10} y={H - 39} width={20} height={18} rx={2} fill="#D4A73C" stroke={INK} strokeWidth={3} />
      </>}
      {t.kind === "ao_hoc_sinh" && <>
        {collarPts}{placket}
        <path d={`M ${-W2 * 0.26} ${N + 4} Q 0 ${N + 34} ${W2 * 0.26} ${N + 4} L ${W2 * 0.14} ${N + 34} L 0 ${N + 100} L ${-W2 * 0.14} ${N + 34} Z`} fill={trim === shadeOf(t.main, 0.65) ? "#D8352F" : trim} stroke={INK} strokeWidth={4} {...cap} />
      </>}
      {t.kind === "ao_the" && <><path d={`M ${-W2 * 0.15} ${N} L ${-W2 * 0.11} ${H - 10} L ${W2 * 0.11} ${H - 10} L ${W2 * 0.15} ${N} Z`} fill={under} stroke={INK} strokeWidth={4} /><path d={`M ${-W2 * 0.2} ${N - 4} L 0 ${N + 38} L ${W2 * 0.2} ${N - 4}`} fill="none" stroke={trim} strokeWidth={6} {...cap} /></>}
      {t.kind === "ao_bong" && <><rect x={-W2 * 0.2} y={N - 8} width={W2 * 0.4} height={18} rx={4} fill={main} stroke={INK} strokeWidth={4.5} />{placket}</>}
      {t.kind === "ao_may_o" && <><path d={`M ${-W2 * 0.26} ${N - 2} Q 0 ${N + 54} ${W2 * 0.26} ${N - 2} Z`} fill={skin} {...thin} />{[-2, -1, 0, 1, 2].map((i) => <line key={i} x1={i * 16} y1={N + 56} x2={i * 20} y2={H - 8} stroke={shadeOf(main, 0.86)} strokeWidth={3} />)}</>}
      {t.kind === "ao_so_mi_hoa" && <><path d={`M ${-W2 * 0.24} ${N - 2} L ${-W2 * 0.08} ${N + 30} L 0 ${N + 12} L ${W2 * 0.08} ${N + 30} L ${W2 * 0.24} ${N - 2} Z`} fill={skin} {...thin} />{placket}{[[-24, 50], [24, 64], [-20, 112], [22, 126], [0, 88]].map(([dx, dy], i) => <circle key={i} cx={dx} cy={N + dy!} r={8} fill={trim} stroke={INK} strokeWidth={2.5} />)}</>}
      {t.kind === "ao_the_thao" && <>{vneck(28, skin)}{[-1, 1].map((k) => <path key={k} d={`M ${k * (wt - 8)} ${N + 8} L ${k * (wt - 8)} ${N + 56}`} stroke={trim} strokeWidth={9} {...cap} />)}<text x={0} y={N + 104} textAnchor="middle" fontSize={46} fontWeight={900} fill={trim} stroke={INK} strokeWidth={2.5} fontFamily="sans-serif">10</text></>}
      {t.kind === "ao_the_duc" && <>{roundNeck}<path d={`M ${-W2 * 0.22} ${N} Q 0 ${N + 24} ${W2 * 0.22} ${N}`} fill="none" stroke={trim} strokeWidth={8} {...cap} />{[-1, 1].map((k) => <path key={k} d={`M ${k * (wt - 6)} ${N + 12} L ${k * (wb - 6)} ${H - 8}`} stroke={trim} strokeWidth={9} {...cap} />)}</>}
      {t.kind === "ao_gile" && <><path d={`M ${-W2 * 0.22} ${N - 2} L 0 ${N + 60} L ${W2 * 0.22} ${N - 2} Z`} fill={under} {...thin} /><path d={`M ${-W2 * 0.22} ${N - 2} L 0 ${N + 60} L ${W2 * 0.22} ${N - 2}`} fill="none" stroke={trim} strokeWidth={7} {...cap} /><path d={`M ${-wb + 2} ${H - 12} L ${wb - 2} ${H - 12}`} stroke={trim} strokeWidth={9} {...cap} /></>}
      {t.kind === "ao_toi" && <>{[-1, 0, 1].map((i) => <path key={i} d={`M ${-wt} ${N + 40 + (i + 1) * 36} Q 0 ${N + 56 + (i + 1) * 36} ${wt} ${N + 40 + (i + 1) * 36}`} fill="none" stroke={shadeOf(main, 0.72)} strokeWidth={7} {...cap} />)}<path d={`M ${-W2 * 0.22} ${N} Q 0 ${N + 20} ${W2 * 0.22} ${N}`} fill="none" stroke={trim} strokeWidth={9} {...cap} /></>}
      {t.kind === "tu_than" && <><path d={`M ${-W2 * 0.18} ${N + 4} L ${-W2 * 0.1} ${H - 18} L ${W2 * 0.1} ${H - 18} L ${W2 * 0.18} ${N + 4} Z`} fill={under} stroke={INK} strokeWidth={5} /><path d={`M ${-wt - 4} ${N + 110} Q 0 ${N + 122} ${wt + 4} ${N + 110}`} stroke={trim} strokeWidth={12} fill="none" {...cap} /></>}
      {t.kind === "yem" && <path d={`M 0 ${N + 10} L ${W2 * 0.34} ${N + 74} L 0 ${H - 6} L ${-W2 * 0.34} ${N + 74} Z`} fill={t.under ?? t.main} stroke={INK} strokeWidth={5} {...cap} />}
      {t.kind === "loincloth" && <path d={`M ${-wb} ${H - 44} L ${wb} ${H - 44} L ${wb * 0.6} ${H + 10} L ${-wb * 0.6} ${H + 10} Z`} fill={t.main} stroke={INK} strokeWidth={5} {...cap} />}
      {(t.kind === "tunic" || t.kind === "robe" || t.kind === "monk" || t.kind === "kimono") && <>
        <path d={`M ${-W2 * 0.28} ${N + 2} L ${W2 * 0.16} ${N + 86}`} stroke={trim} strokeWidth={12} {...cap} />
        <path d={`M ${-W2 * 0.28} ${N + 2} L ${W2 * 0.16} ${N + 86}`} stroke={INK} strokeWidth={4} {...cap} />
        <path d={`M ${-wt - 2} ${N + 120} Q 0 ${N + 132} ${wt + 2} ${N + 120}`} stroke={t.under ?? trim} strokeWidth={t.kind === "kimono" ? 22 : 13} fill="none" {...cap} />
      </>}
      {t.kind === "armour" && [0, 1, 2].map((i) => <path key={i} d={`M ${-wt - 2} ${N + 40 + i * 38} Q 0 ${N + 54 + i * 38} ${wt + 2} ${N + 40 + i * 38}`} stroke={trim} strokeWidth={10} fill="none" {...cap} />)}
      {t.kind === "ao_dai" && <path d={`M ${-W2 * 0.12} ${N + 6} Q ${W2 * 0.3} ${N + 28} ${W2 * 0.42} ${N + 42}`} stroke={trim} strokeWidth={6} fill="none" {...cap} />}
      {t.kind === "dress" && <path d={`M ${-wb - flare + 6} ${H - 12} Q 0 ${H + 2} ${wb + flare - 6} ${H - 12}`} stroke={trim} strokeWidth={11} fill="none" {...cap} />}
      {t.kind === "lab_coat" && <>
        {vneck(70, under)}
        <line x1={0} y1={N + 70} x2={0} y2={H - 4} stroke={INK} strokeWidth={4} {...cap} />
        {[-1, 1].map((k) => <path key={k} d={`M ${k * W2 * 0.2} ${N} L ${k * W2 * 0.05} ${N + 70} L ${k * W2 * 0.24} ${N + 46} Z`} fill={shadeOf(main, 0.92)} {...thin} />)}
        <rect x={wt * 0.3} y={N + 44} width={24} height={20} rx={3} fill={shadeOf(main, 0.94)} stroke={INK} strokeWidth={3} />
        {[-1, 1].map((k) => <rect key={`p${k}`} x={k * wb * 0.55 - 15} y={hip - 10} width={30} height={28} rx={4} fill={shadeOf(main, 0.94)} stroke={INK} strokeWidth={3} />)}
      </>}
      {t.kind === "apron" && <>
        {roundNeck}
        <path d={`M ${-W2 * 0.3} ${N + 34} L ${W2 * 0.3} ${N + 34} L ${wb * 0.8} ${H + 30} Q 0 ${H + 38} ${-wb * 0.8} ${H + 30} Z`} fill={trim} {...o} />
        <path d={`M ${-W2 * 0.3} ${N + 34} L ${-W2 * 0.2} ${N} M ${W2 * 0.3} ${N + 34} L ${W2 * 0.2} ${N}`} stroke={trim} strokeWidth={8} {...cap} />
        <rect x={-18} y={N + 80} width={36} height={26} rx={4} fill={shadeOf(trim, 0.88)} stroke={INK} strokeWidth={3} />
      </>}
      {t.kind === "spacesuit" && <>
        {/* space suit: a helmet ring at the neck, a chest control box, a mission patch, a belt with a buckle */}
        <path d={`M ${-W2 * 0.3} ${N + 2} Q 0 ${N + 26} ${W2 * 0.3} ${N + 2}`} fill="none" stroke={INK} strokeWidth={15} {...cap} />
        <path d={`M ${-W2 * 0.3} ${N + 2} Q 0 ${N + 26} ${W2 * 0.3} ${N + 2}`} fill="none" stroke={trim} strokeWidth={8} {...cap} />
        <rect x={-24} y={N + 50} width={48} height={34} rx={5} fill={t.under ?? "#D9DDE2"} stroke={INK} strokeWidth={3.5} />
        {["#C8352E", "#F2C94C", "#4CC26A"].map((c, i) => <circle key={c} cx={-12 + i * 12} cy={N + 67} r={4} fill={c} stroke={INK} strokeWidth={1.6} />)}
        <circle cx={wt * 0.62} cy={N + 40} r={10} fill="#2E5EAA" stroke={INK} strokeWidth={2.6} />
        <path d={`M ${-wb} ${hip - 20} L ${wb} ${hip - 20}`} stroke={INK} strokeWidth={14} {...cap} />
        <path d={`M ${-wb} ${hip - 20} L ${wb} ${hip - 20}`} stroke={trim} strokeWidth={8} {...cap} />
        <rect x={-10} y={hip - 29} width={20} height={18} rx={3} fill={shadeOf(main, 0.85)} stroke={INK} strokeWidth={3} />
      </>}
      {spec.logo === "ant" && <g transform={`translate(0 ${N + 62}) scale(2)`}><Ant x={0} y={0} /></g>}
      {!["tank", "ao_may_o", "yem", "loincloth", "hoodie"].includes(t.kind) && <path d={`M ${-W2 * 0.22} ${N - 2} Q 0 ${N + 20} ${W2 * 0.22} ${N - 2}`} stroke={INK} strokeWidth={4.5} fill="none" {...cap} />}
    </g>
  );
};

const NeckWear: React.FC<{ spec: Spec; g: G; N: number }> = ({ spec, g, N }) => {
  const kind = spec.neck, color = spec.neckColor;
  if (!kind) return null;
  const w = g.wt * 0.62, y = N + 4;
  switch (kind) {
    case "headphones": {
      const c = color ?? "#26262B", y = N + 22;  // round the neck, below the chin
      return <g>
        <path d={`M ${-w - 8} ${y + 4} Q 0 ${y + 46} ${w + 8} ${y + 4}`} fill="none" stroke={INK} strokeWidth={13} {...cap} />
        <path d={`M ${-w - 8} ${y + 4} Q 0 ${y + 46} ${w + 8} ${y + 4}`} fill="none" stroke={c} strokeWidth={6} {...cap} />
        {[-1, 1].map((k) => <rect key={k} x={k * (w + 8) - 13} y={y - 12} width={26} height={34} rx={11} fill={c} stroke={INK} strokeWidth={4.5} />)}
        {[-1, 1].map((k) => <rect key={`i${k}`} x={k * (w + 8) - 6} y={y - 4} width={12} height={18} rx={5} fill={shadeOf(c, 1.6)} />)}
      </g>;
    }
    case "scarf": { const c = color ?? "#C8352E"; return <g><path d={`M ${-w} ${y - 4} Q 0 ${y + 22} ${w} ${y - 4} L ${w} ${y + 14} Q 0 ${y + 40} ${-w} ${y + 14} Z`} fill={c} stroke={INK} strokeWidth={4} /><path d={`M ${w * 0.4} ${y + 20} L ${w * 0.55} ${y + 94} L ${w * 0.95} ${y + 88} L ${w * 0.75} ${y + 16} Z`} fill={shadeOf(c, 0.88)} stroke={INK} strokeWidth={4} /></g>; }
    case "necklace": return <g><path d={`M ${-w * 0.7} ${y} Q 0 ${y + 40} ${w * 0.7} ${y}`} fill="none" stroke={color ?? "#D9A93B"} strokeWidth={3.2} /><circle cx={0} cy={y + 22} r={7} fill={color ?? "#D9A93B"} stroke={INK} strokeWidth={2} /></g>;
    case "pearls": return <g>{Array.from({ length: 11 }, (_, i) => { const u = i / 10; return <circle key={i} cx={-w * 0.75 + u * w * 1.5} cy={y + Math.sin(u * Math.PI) * 28} r={5} fill={color ?? "#F6F1E6"} stroke={INK} strokeWidth={1.6} />; })}</g>;
    case "bowtie": { const c = color ?? "#8E2F2B"; return <g><path d={`M 0 ${y + 6} L -22 ${y - 6} L -22 ${y + 18} Z M 0 ${y + 6} L 22 ${y - 6} L 22 ${y + 18} Z`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" /><circle cx={0} cy={y + 6} r={5} fill={c} stroke={INK} strokeWidth={2.4} /></g>; }
    case "tie": { const c = color ?? "#2C4E7A"; return <path d={`M -8 ${y - 4} L 8 ${y - 4} L 5 ${y + 8} L 12 ${y + 80} L 0 ${y + 94} L -12 ${y + 80} L -5 ${y + 8} Z`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />; }
    case "medal": return <g><path d={`M -12 ${y - 6} L 0 ${y + 40} L 12 ${y - 6}`} fill="none" stroke={color ?? "#C8352E"} strokeWidth={6} /><circle cx={0} cy={y + 48} r={11} fill="#E0B44C" stroke={INK} strokeWidth={2.6} /></g>;
    default: return null;
  }
};

const Bag: React.FC<{ spec: Spec; g: G; N: number; hip: number }> = ({ spec, g, N, hip }) => {
  if (!spec.bag) return null;
  const c = spec.bagColor ?? "#8A5A32";
  const x0 = g.wt * 0.7, y0 = N + 10, x1 = -g.wb * 0.85, y1 = hip - 20;
  const bw = spec.bag === "pouch" ? 36 : 58, bh = spec.bag === "pouch" ? 34 : 46;
  return <g><path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={INK} strokeWidth={10} {...cap} /><path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={shadeOf(c, 0.8)} strokeWidth={5} {...cap} />
    <rect x={x1 - bw / 2} y={y1 - 6} width={bw} height={bh} rx={spec.bag === "pouch" ? 14 : 8} fill={c} stroke={INK} strokeWidth={3.6} /></g>;
};

export const Standee: React.FC<{ spec: Spec; pose: Pose; expr: Expr; hands?: Hands; speaking?: boolean; t?: number; fold?: number }> = ({ spec, pose, expr, hands = { r: "relaxed", l: "relaxed" }, speaking = false, t = 0, fold = 0 }) => {
  const g = GEO[spec.build] ?? GEO.adult;
  const k = Math.min(0.9, Math.max(0, fold));
  const legSpan = g.leg * (1 - k);          // hips above the feet
  const hip = BASE - legSpan;
  const N = hip - 0.86 * g.leg;              // neck: the torso is ≈ 0.86 × the leg, and follows the hips down when folded
  const headT = `translate(0 ${N + 4}) rotate(${pose.head}) scale(${g.head}) translate(0 -124)`;
  const arm = (side: "r" | "l") => {
    const up = side === "r" ? pose.ru : pose.lu, fore = side === "r" ? pose.rf : pose.lf;
    return <Arm key={side} side={side} up={up} fore={fore} spec={spec} g={g} neck={N} hand={hands[side]}
      item={side === "r" ? hands.rItem : hands.lItem} prop={side === "r" ? hands.rProp : hands.lProp} propTilt={side === "r" ? hands.rPropTilt : hands.lPropTilt} />;
  };
  const front = (side: "r" | "l") => (side === "r" ? pose.ru : pose.lu) > RAISED;
  return (
    <g transform={`translate(0 ${BASE - BASE * g.s - pose.bob}) scale(${g.s})`}>
      <g transform={`rotate(${pose.lean} 0 ${BASE})`}>
        {spec.cape && <path d={`M ${-g.wt} ${N + 10} Q ${-g.wb - 50} ${hip} ${-g.wb - 40} ${BASE - 20} Q 0 ${BASE} ${g.wb + 40} ${BASE - 20} Q ${g.wb + 50} ${hip} ${g.wt} ${N + 10} Z`} fill={spec.cape} {...o} />}
        <g transform={headT}><Head spec={spec} expr={expr} part="back" speaking={speaking} t={t} /></g>
        {spec.top.kind === "hoodie" && <ellipse cx={0} cy={N + 6} rx={g.wt * 0.78} ry={20} fill={shadeOf(spec.top.main, 0.8)} {...o} />}
        <Legs spec={spec} g={g} pose={pose} hip={hip} fold={k} />
        {!front("r") && arm("r")}
        {!front("l") && arm("l")}
        <Body spec={spec} g={g} N={N} hip={hip} legSpan={legSpan} />
        <Bag spec={spec} g={g} N={N} hip={hip} />
        <NeckWear spec={spec} g={g} N={N} />
        <g transform={headT}><Head spec={spec} expr={expr} part="front" speaking={speaking} t={t} /></g>
        {front("r") && arm("r")}
        {front("l") && arm("l")}
      </g>
    </g>
  );
};

// ── the channel narrator in this kit (N3) ────────────────────────────────────
/** This video's narrator outfit (wardrobe colours) worn the N3 way: messy hair, square glasses, a hoodie, headphones. */
export function narratorStandee(spec: Spec): Spec {
  const main = spec.top.main ?? "#F28C28";
  const under = spec.top.under && spec.top.under.toLowerCase() !== main.toLowerCase() ? spec.top.under : "#F5F1E8";
  return {
    build: "adult", skin: spec.skin ?? SKIN, hair: { style: "messy", color: spec.hair.color ?? "#2A211E" },
    glasses: "square", face: "round", eyes: "big",
    top: { kind: "hoodie", main, under, shade: shadeOf(main, 0.84) },
    bottom: { kind: "pants", color: spec.bottom?.color ?? "#3A3D44" }, feet: "shoes", shoeColor: "#F4F2EE",
    neck: "headphones", neckColor: "#26262B",
  };
}

type Hold = { pose: Partial<Pose>; hands: Hands };
const HIP_R = { ru: 40, rf: -38 }, HIP_L = { lu: 40, lf: -38 };
const HOLDS: Record<string, Hold> = {
  rest: { pose: {}, hands: { r: "relaxed", l: "relaxed" } },
  wave: { pose: { lu: 132, lf: 168 }, hands: { r: "relaxed", l: "open" } },
  pointUp: { pose: { ...HIP_R, lu: 140, lf: 178 }, hands: { r: "fist", l: "point" } },
  explain: { pose: { ...HIP_R, lu: 36, lf: 96 }, hands: { r: "fist", l: "open" } },
  hips: { pose: { ...HIP_R, ...HIP_L }, hands: { r: "fist", l: "fist" } },
  present: { pose: { lu: 46, lf: 92 }, hands: { r: "relaxed", l: "present" } },
  open: { pose: { ru: 58, rf: 112, lu: 58, lf: 112 }, hands: { r: "open", l: "open" } },
  shrug: { pose: { ru: 38, rf: 100, lu: 38, lf: 100, head: -5 }, hands: { r: "open", l: "open" } },
  cross: { pose: { ru: 18, rf: -84, lu: 18, lf: -84 }, hands: { r: "fist", l: "fist" } },
  think: { pose: { ru: 14, rf: -60, lu: 24, lf: -150, head: 4 }, hands: { r: "fist", l: "fist" } },
  count: { pose: { ...HIP_R, lu: 118, lf: 172 }, hands: { r: "fist", l: "open" } },
  sad: { pose: { head: -7, bob: -4 }, hands: { r: "relaxed", l: "relaxed" } },
};
const POSE_OF: Record<string, string> = {
  explaining: "explain", pointing: "pointUp", presenting: "present", waving: "wave", thinking: "think", counting: "count",
  "open-arms": "open", sad: "sad", shrugging: "shrug", confused: "shrug", "arms-crossed": "cross", deadpan: "cross", smug: "cross",
  "hands-on-hips": "hips", proud: "hips", angry: "hips", sly: "pointUp", scheming: "think", laughing: "open", joyful: "open",
  surprised: "open", shocked: "open", "pointing-self": "explain", nodding: "explain", listening: "think", worried: "think",
};
const TALK = ["explain", "pointUp", "hips", "present", "count"];
const hashS = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };

/** The narrator's held pose for a beat: snaps in over a quarter second, then stays (only the face talks). */
export function narratorHold(pose: string, t: number, speaking: boolean, seed: string): { pose: Pose; hands: Hands } {
  const name = POSE_OF[pose] ?? (speaking || pose === "talking" ? TALK[hashS(seed) % TALK.length]! : "rest");
  const h = HOLDS[name] ?? HOLDS.rest!;
  const u = Math.min(1, Math.max(0, t / 0.25)), e = u * u * (3 - 2 * u);
  const out = { ...REST };
  (Object.keys(REST) as (keyof Pose)[]).forEach((c) => { const to = h.pose[c] ?? REST[c]; out[c] = REST[c] + (to - REST[c]) * e; });
  out.bob += 1.2 * Math.sin((2 * Math.PI * t) / 3.2);
  return { pose: out, hands: h.hands };
}
