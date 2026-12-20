/** "Ecomic" chibi kit: the SAME Spec / Pose / Expr / Hands as the classic kit (Character.tsx), drawn the way cosy
 *  Vietnamese e-comics draw people: a huge round head, a short peg body, stubby arms, chunky hair, big glossy eyes,
 *  blushing or gloomy cheeks, thick dark-brown outlines and flat colours. Any character can switch kit freely.
 *  Same frame as the classic kit: feet at y ≈ 600, body centre x = 0, y down (viewBox "-260 -160 520 760"). */
import React from "react";
import type { Expr, Pose } from "./rig";
import { HeldItem } from "./Props";
import { Ant, Character, EXPR, legacySpec, MouthShape, Prop, shadeOf, talkMouth, type Build, type EyeKind, type Hands, type PropKind, type Spec } from "./Character";

const INK = "#3E2C26";
const W = 7; // outline width
const SKIN = "#FBE3D3";
const cap = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const female = (b: Build) => b === "woman" || b === "oldwoman" || b === "girl";
const rotOf = (side: "r" | "l", a: number) => (side === "r" ? a : -a);

/** Per build: overall scale (around the feet), body top / hem widths, head radii. */
const G: Record<Build, { s: number; wt: number; wb: number; hx: number; hy: number }> = {
  adult: { s: 1, wt: 112, wb: 132, hx: 150, hy: 140 },
  woman: { s: 0.97, wt: 100, wb: 128, hx: 146, hy: 138 },
  big: { s: 1.05, wt: 140, wb: 150, hx: 150, hy: 138 },
  thin: { s: 1, wt: 96, wb: 112, hx: 144, hy: 140 },
  fat: { s: 1, wt: 140, wb: 176, hx: 156, hy: 140 },
  old: { s: 0.95, wt: 110, wb: 132, hx: 148, hy: 140 },
  oldwoman: { s: 0.92, wt: 104, wb: 130, hx: 146, hy: 138 },
  girl: { s: 0.9, wt: 96, wb: 122, hx: 146, hy: 138 },
  boy: { s: 0.9, wt: 102, wb: 120, hx: 148, hy: 138 },
  child: { s: 0.78, wt: 104, wb: 118, hx: 150, hy: 140 },
};

const HC = { x: 0, y: 214 }; // head centre
const NECK = 352; // head pivot / body top
const HEM = 548;
const RAISED = 100; // upper-arm angle above which an arm is drawn over the head // where a short top ends and the legs begin

// ── eyes ─────────────────────────────────────────────────────────────────────
const Eye: React.FC<{ x: number; k: number; kind: EyeKind; fem: boolean; skin: string; eyeColor?: string }> = ({ x, k, kind, fem, skin, eyeColor }) => {
  const y = 252;
  const s = { stroke: INK, strokeWidth: 7, fill: "none", ...cap };
  const irisMain = eyeColor ?? "#4A3328";
  const irisLow = eyeColor ? shadeOf(eyeColor, 1.35) : "#8A6650";
  const iris = (dx: number, dy: number, rx: number, ry: number) => (
    <g>
      <ellipse cx={x + dx} cy={y + dy} rx={rx} ry={ry} fill={irisMain} stroke={INK} strokeWidth={4} />
      <ellipse cx={x + dx} cy={y + dy + ry * 0.38} rx={rx * 0.72} ry={ry * 0.42} fill={irisLow} />
      <circle cx={x + dx + rx * 0.32} cy={y + dy - ry * 0.4} r={rx * 0.42} fill="#FFFFFF" />
      <circle cx={x + dx - rx * 0.38} cy={y + dy + ry * 0.36} r={rx * 0.2} fill="#FFFFFF" />
    </g>
  );
  const lash = fem && <path d={`M ${x + k * 18} ${y - 18} L ${x + k * 30} ${y - 26} M ${x + k * 20} ${y - 10} L ${x + k * 32} ${y - 13}`} stroke={INK} strokeWidth={4.5} {...cap} />;
  switch (kind) {
    case "smileClosed": return <path d={`M ${x - 20} ${y + 6} Q ${x} ${y - 16} ${x + 20} ${y + 6}`} {...s} />;
    case "sadClosed": return <g><path d={`M ${x - 20} ${y - 2} Q ${x} ${y + 14} ${x + 20} ${y - 2}`} {...s} />{lash}</g>;
    case "squint": return <path d={`M ${x + k * 20} ${y - 14} L ${x - k * 12} ${y} L ${x + k * 20} ${y + 14}`} {...s} />;
    case "flat": return <path d={`M ${x - 18} ${y} L ${x + 18} ${y}`} {...s} />;
    case "wide":
      return (
        <g>
          <ellipse cx={x} cy={y} rx={22} ry={27} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <circle cx={x} cy={y + 2} r={8} fill="#4A3328" />
          <circle cx={x + 3} cy={y - 2} r={3} fill="#FFFFFF" />
        </g>
      );
    case "half":
    case "narrow": {
      const lid = kind === "narrow" ? y + 2 : y - 6;
      return (
        <g>
          {iris(0, 4, 17, 20)}
          <path d={`M ${x - 26} ${lid} L ${x + 26} ${lid} L ${x + 26} ${y - 40} L ${x - 26} ${y - 40} Z`} fill={skin} />
          <path d={`M ${x - k * 22} ${lid + (kind === "narrow" ? 3 : 0)} L ${x + k * 22} ${lid - (kind === "narrow" ? 3 : 0)}`} stroke={INK} strokeWidth={6} {...cap} />
        </g>
      );
    }
    case "heart": return <path d={`M ${x} ${y + 20} L ${x - 20} ${y - 2} Q ${x - 24} ${y - 20} ${x - 8} ${y - 18} Q ${x} ${y - 16} ${x} ${y - 8} Q ${x} ${y - 16} ${x + 8} ${y - 18} Q ${x + 24} ${y - 20} ${x + 20} ${y - 2} Z`} fill="#E0434B" stroke={INK} strokeWidth={4} />;
    case "spiral": return <path d={`M ${x} ${y} m -2 0 a 2 2 0 0 1 4 0 a 6 6 0 0 1 -10 0 a 10 10 0 0 1 18 0 a 14 14 0 0 1 -26 0`} {...s} strokeWidth={4.5} />;
    case "up": return <g>{iris(2, -6, 17, 21)}{lash}</g>;
    case "side": return <g>{iris(k < 0 ? 5 : 7, 0, 17, 21)}{lash}</g>;
    default: return <g>{iris(0, 0, 18, 23)}{lash}</g>;
  }
};

const Brow: React.FC<{ x: number; k: number; tilt: number; lift: number; color: string; old: boolean }> = ({ x, k, tilt, lift, color, old }) => {
  const inner = x - k * 16, outer = x + k * 18;
  const yi = 206 + lift * 2 - tilt * 1.6, yo = 208 + lift * 2 + tilt * 0.5;
  return <path d={`M ${outer} ${yo} Q ${(inner + outer) / 2} ${Math.min(yi, yo) - 5} ${inner} ${yi}`} stroke={color} strokeWidth={old ? 9 : 7} fill="none" {...cap} />;
};

/** Cheeks / sweat / tears / anger mark / gloom — the e-comic punctuation. */
const Extras: React.FC<{ list: string[]; hx: number }> = ({ list, hx }) => (
  <>
    {list.includes("gloom") && [-1, 1].map((k) => <ellipse key={`g${k}`} cx={k * 62} cy={282} rx={34} ry={14} fill="#8C7BB8" opacity={0.35} />)}
    {list.includes("gloom") && <path d={`M -${hx * 0.6} 120 Q 0 90 ${hx * 0.6} 120 L ${hx * 0.5} 160 Q 0 140 -${hx * 0.5} 160 Z`} fill="#6E5A9A" opacity={0.18} />}
    {list.includes("blush") && [-1, 1].map((k) => <ellipse key={`b${k}`} cx={k * 96} cy={290} rx={24} ry={12} fill="#F29E98" opacity={0.8} />)}
    {list.includes("sweat") && <path d={`M ${hx - 22} 150 Q ${hx - 36} 184 ${hx - 22} 196 Q ${hx - 8} 184 ${hx - 22} 150 Z`} fill="#9FD8F5" stroke={INK} strokeWidth={4} />}
    {list.includes("tears") && [-1, 1].map((k) => <path key={`t${k}`} d={`M ${k * 52} 276 Q ${k * 60} 300 ${k * 54} 318 Q ${k * 46} 300 ${k * 52} 276 Z`} fill="#9FD8F5" stroke={INK} strokeWidth={3.5} />)}
    {list.includes("tears") && [-1, 1].map((k) => <path key={`w${k}`} d={`M ${k * 44} 268 Q ${k * 62} 274 ${k * 80} 268`} stroke="#9FD8F5" strokeWidth={6} fill="none" {...cap} />)}
    {list.includes("tearsBig") && [-1, 1].map((k) => <path key={`T${k}`} d={`M ${k * 40} 270 Q ${k * 74} 320 ${k * 66} 372 L ${k * 50} 372 Q ${k * 52} 320 ${k * 34} 274 Z`} fill="#9FD8F5" stroke={INK} strokeWidth={3.5} />)}
    {list.includes("vein") && (
      <g transform={`translate(${hx * 0.62} 112)`}>
        {[0, 90, 180, 270].map((r) => <path key={r} transform={`rotate(${r})`} d="M 6 -4 Q 16 -18 24 -6 Q 20 0 8 2" fill="#D8352F" stroke={INK} strokeWidth={3} />)}
      </g>
    )}
    {list.includes("shine") && <path d={`M ${hx - 10} 96 L ${hx - 2} 116 L ${hx + 18} 124 L ${hx - 2} 132 L ${hx - 10} 152 L ${hx - 18} 132 L ${hx - 38} 124 L ${hx - 18} 116 Z`} fill="#FFE07A" stroke={INK} strokeWidth={3} />}
    {list.includes("zzz") && <text x={hx - 10} y={110} fontSize={44} fontWeight={800} fill="#5A6B8C" fontFamily="sans-serif">z z</text>}
    {list.includes("lines") && [-1, 1].map((k) => <path key={`l${k}`} d={`M ${k * 40} 280 Q ${k * 60} 290 ${k * 82} 280`} stroke="#B99E8C" strokeWidth={4} fill="none" {...cap} />)}
  </>
);
const GLOOMY = new Set<Expr>(["sad", "cry", "wail", "worried", "tired", "scared", "pain"]);

/** Animated e-comic marks around the head ("manpu"): they make an emotion read at Shorts size, where the face is small. */
type Mark = "exclaim" | "question" | "shock" | "steam" | "stars" | "hearts" | "dots" | "drop" | "sparkle" | "spark" | "queasy" | "sigh" | "notes";
const MANPU: Partial<Record<Expr, Mark[]>> = {
  shocked: ["exclaim", "shock"], surprised: ["shock"], scared: ["shock", "drop"], angry: ["steam"], furious: ["steam", "spark"],
  dizzy: ["stars"], love: ["hearts"], confused: ["question"], thinking: ["dots"], embarrassed: ["drop"], worried: ["drop"],
  joy: ["sparkle"], proud: ["sparkle"], grin: ["sparkle"], pain: ["spark"], disgusted: ["queasy"], tired: ["sigh"], sleepy: ["sigh"],
  laugh: ["notes"], wail: ["drop"], sly: ["sparkle"],
};
const cyc = (t: number, period: number, off = 0) => (((t / period + off) % 1) + 1) % 1;
const starPath = (r: number, n = 5, inner = 0.45) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const a = (Math.PI * i) / n - Math.PI / 2, rr = i % 2 ? r * inner : r;
    return `${i ? "L" : "M"} ${(Math.cos(a) * rr).toFixed(1)} ${(Math.sin(a) * rr).toFixed(1)}`;
  }).join(" ") + " Z";

const Manpu: React.FC<{ marks: Mark[]; hx: number; t: number }> = ({ marks, hx, t }) => {
  const top = HC.y - 140;
  const ink = { stroke: INK, strokeWidth: 6, ...cap };
  const out: React.ReactNode[] = [];
  for (const m of marks) {
    if (m === "exclaim") {
      const s = 1 + 0.18 * Math.max(0, Math.sin(t * 9));
      out.push(<g key={m} transform={`translate(${hx + 40} ${top + 10}) rotate(14) scale(${s})`}>
        <path d="M -12 -70 L 12 -70 L 6 6 L -6 6 Z" fill="#E8553D" {...ink} />
        <circle cx={0} cy={30} r={11} fill="#E8553D" {...ink} />
      </g>);
    } else if (m === "question") {
      const sway = 10 * Math.sin(t * 3);
      out.push(<g key={m} transform={`translate(${hx + 36} ${top + 16}) rotate(${12 + sway})`}>
        <path d="M -24 -40 Q -24 -76 6 -76 Q 34 -76 34 -50 Q 34 -30 10 -20 L 8 2" fill="none" stroke={INK} strokeWidth={20} {...cap} />
        <path d="M -24 -40 Q -24 -76 6 -76 Q 34 -76 34 -50 Q 34 -30 10 -20 L 8 2" fill="none" stroke="#5B8FD9" strokeWidth={9} {...cap} />
        <circle cx={8} cy={30} r={11} fill="#5B8FD9" {...ink} />
      </g>);
    } else if (m === "shock") {
      const grow = 0.75 + 0.25 * Math.abs(Math.sin(t * 7));
      [-1, 1].forEach((k) => [-34, -8, 18].forEach((a, i) => {
        const r0 = hx + 16, r1 = r0 + 54 * grow, ang = ((k > 0 ? -90 + 50 + a : -90 - 50 - a) * Math.PI) / 180;
        out.push(<line key={`${m}${k}${i}`} x1={Math.cos(ang) * r0} y1={HC.y + Math.sin(ang) * r0 * 0.96} x2={Math.cos(ang) * r1} y2={HC.y + Math.sin(ang) * r1 * 0.96} stroke={INK} strokeWidth={8} {...cap} />);
      }));
    } else if (m === "steam") {
      [-1, 1].forEach((k) => [0, 0.5].forEach((off) => {
        const u = cyc(t, 0.9, off + (k > 0 ? 0.25 : 0));
        out.push(<circle key={`${m}${k}${off}`} cx={k * (hx * 0.62 + u * 30)} cy={top + 30 - u * 90} r={14 + u * 18} fill="#D9D4CC" stroke={INK} strokeWidth={6} opacity={1 - u} />);
      }));
    } else if (m === "stars") {
      [0, 1, 2].forEach((i) => {
        const a = t * 4 + (i * 2 * Math.PI) / 3, x = Math.cos(a) * hx * 0.85, y = top + 10 + Math.sin(a) * 26;
        out.push(<path key={`${m}${i}`} transform={`translate(${x} ${y}) rotate(${(t * 200) % 360})`} d={starPath(20)} fill="#F2C94C" stroke={INK} strokeWidth={4.5} {...cap} />);
      });
    } else if (m === "hearts") {
      [0, 0.33, 0.66].forEach((off, i) => {
        const u = cyc(t, 1.6, off), x = (i - 1) * hx * 0.7 + 14 * Math.sin(t * 4 + i), y = top + 40 - u * 140, s = 0.6 + 0.5 * Math.min(1, u * 3);
        out.push(<path key={`${m}${i}`} transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - u * u} d="M 0 18 L -22 -4 Q -30 -24 -12 -26 Q 0 -26 0 -12 Q 0 -26 12 -26 Q 30 -24 22 -4 Z" fill="#E0434B" stroke={INK} strokeWidth={5} {...cap} />);
      });
    } else if (m === "dots") {
      const n = Math.floor(cyc(t, 1.5) * 4);
      [0, 1, 2].forEach((i) => i < n && out.push(<circle key={`${m}${i}`} cx={hx + 10 + i * 30} cy={top + 30 - i * 22} r={10 + i * 3} fill="#FFFFFF" stroke={INK} strokeWidth={5} />));
    } else if (m === "drop") {
      const u = cyc(t, 1.4);
      out.push(<path key={m} transform={`translate(${-hx + 26} ${HC.y - 70 + u * 60})`} opacity={u < 0.85 ? 1 : (1 - u) / 0.15} d="M 0 -26 Q -18 6 0 16 Q 18 6 0 -26 Z" fill="#9FD8F5" stroke={INK} strokeWidth={5} {...cap} />);
    } else if (m === "sparkle") {
      [[hx + 30, top + 40, 0], [-hx - 24, top + 70, 1.7], [hx * 0.5, top - 30, 3.1]].forEach(([x, y, ph], i) => {
        const s = Math.max(0, Math.sin(t * 5 + ph!));
        if (s > 0.05) out.push(<path key={`${m}${i}`} transform={`translate(${x} ${y}) scale(${s})`} d={starPath(26, 4, 0.3)} fill="#FFE07A" stroke={INK} strokeWidth={4} {...cap} />);
      });
    } else if (m === "spark") {
      const on = cyc(t, 0.5) < 0.6;
      if (on) out.push(<path key={m} transform={`translate(${hx * 0.75} ${top + 30}) rotate(${(t * 90) % 360})`} d={starPath(34, 7, 0.4)} fill="#FFFFFF" stroke={INK} strokeWidth={5} {...cap} />);
    } else if (m === "queasy") {
      // below the fringe: green-tinged upper face with vertical lines, the e-comic "feeling sick" mark
      out.push(<ellipse key={`${m}a`} cx={0} cy={HC.y + 70} rx={hx * 0.62} ry={30} fill="#7FB069" opacity={0.4} />);
      [-2, -1, 1, 2].forEach((i) => out.push(<path key={`${m}${i}`} d={`M ${i * 26} ${HC.y + 52} L ${i * 26} ${HC.y + 90}`} stroke="#4E7A3C" strokeWidth={6} opacity={0.7} {...cap} />));
    } else if (m === "sigh") {
      const u = cyc(t, 2.2);
      out.push(<path key={m} transform={`translate(${-40 - u * 90} ${HC.y + 120 - u * 20}) scale(${0.6 + u * 0.6})`} opacity={1 - u} d="M -30 0 Q -34 -22 -12 -22 Q -6 -36 12 -30 Q 32 -30 30 -10 Q 38 8 16 10 L -16 10 Q -34 10 -30 0 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4.5} {...cap} />);
    } else if (m === "notes") {
      [0, 0.5].forEach((off, i) => {
        const u = cyc(t, 1.2, off);
        out.push(<text key={`${m}${i}`} x={(i ? -1 : 1) * (hx + 20 + u * 20)} y={top + 60 - u * 80} opacity={1 - u} fontSize={58} fontWeight={900} fill="#E8553D" stroke={INK} strokeWidth={3} textAnchor="middle" fontFamily="sans-serif">ha</text>);
      });
    }
  }
  // scaled up around the head so the marks still read when the hero is small on a phone screen
  return <g transform={`translate(0 ${HC.y}) scale(1.35) translate(0 ${-HC.y})`}>{out}</g>;
};

/** Open eyes blink briefly every few seconds (offset per character so a group does not blink in sync). */
const OPEN_EYES = new Set<EyeKind>(["dot", "up", "side", "wide"]);
const blinking = (t: number, seed: number) => cyc(t, 3.4, seed) > 0.965;

const Glasses: React.FC<{ kind: "round" | "square" }> = ({ kind }) => (
  <g stroke={INK} strokeWidth={6} fill="#FFFFFF" fillOpacity={0.15} {...cap}>
    {[-1, 1].map((k) => kind === "round"
      ? <circle key={k} cx={k * 62} cy={252} r={40} />
      : <rect key={k} x={k * 62 - 42} y={218} width={84} height={66} rx={12} />)}
    <path d="M -22 246 Q 0 236 22 246" fill="none" />
  </g>
);

// ── hair (back = behind the head, front = over the forehead) ─────────────────
function hairParts(spec: Spec, hx: number, hy: number) {
  const c = spec.hair.color ?? "#2A2020";
  const o = { fill: c, stroke: INK, strokeWidth: W, ...cap };
  const top = HC.y - hy, L = -hx - 8, Rr = hx + 8;
  const shine = <path d={`M -${hx * 0.5} ${top + 46} Q -${hx * 0.2} ${top + 22} ${hx * 0.1} ${top + 24}`} stroke={shadeOf(c, 1.7)} strokeWidth={9} fill="none" {...cap} opacity={0.55} />;
  // a cap over the top of the head whose lower edge (the fringe) is given as a polyline from right to left
  const capWith = (fringe: string, sideDrop = 230) =>
    <path d={`M ${L} ${sideDrop} Q ${L - 6} ${top - 10} 0 ${top - 18} Q ${Rr + 6} ${top - 10} ${Rr} ${sideDrop} ${fringe} Z`} {...o} />;
  const straight = `L ${hx - 20} ${HC.y - 40} L ${hx * 0.5} ${HC.y - 70} L ${hx * 0.15} ${HC.y - 52} L -${hx * 0.2} ${HC.y - 72} L -${hx * 0.55} ${HC.y - 50} L -${hx - 20} ${HC.y - 40}`;
  const parted = `L ${hx - 14} ${HC.y + 40} Q ${hx * 0.6} ${HC.y - 60} ${hx * 0.08} ${HC.y - 84} Q -${hx * 0.6} ${HC.y - 60} -${hx - 14} ${HC.y + 40}`;
  let back: React.ReactNode = null, front: React.ReactNode = null;
  switch (spec.hair.style) {
    case "long": case "white_long":
      back = <path d={`M ${L - 6} ${HC.y} Q ${L - 30} ${HC.y + 190} ${L + 10} ${HC.y + 250} L ${Rr - 10} ${HC.y + 250} Q ${Rr + 30} ${HC.y + 190} ${Rr + 6} ${HC.y} Z`} {...o} />;
      front = <>{capWith(parted, HC.y + 60)}{shine}</>;
      break;
    case "bob":
      back = <path d={`M ${L - 6} ${HC.y} Q ${L - 18} ${HC.y + 110} ${L + 6} ${HC.y + 130} L ${Rr - 6} ${HC.y + 130} Q ${Rr + 18} ${HC.y + 110} ${Rr + 6} ${HC.y} Z`} {...o} />;
      front = <>{capWith(straight, HC.y + 70)}{shine}</>;
      break;
    case "braid": case "ponytail":
      back = spec.hair.style === "braid"
        ? <g>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-hx + 20} cy={HC.y + 90 + i * 44} rx={26} ry={28} {...o} />)}</g>
        : <path d={`M -${hx * 0.6} ${HC.y + 40} Q -${hx + 40} ${HC.y + 120} -${hx - 6} ${HC.y + 230} Q -${hx * 0.5} ${HC.y + 160} -${hx * 0.4} ${HC.y + 60} Z`} {...o} />;
      front = <>{capWith(parted, HC.y + 10)}{shine}</>;
      break;
    case "two_buns":
      back = [-1, 1].map((k) => <circle key={k} cx={k * hx * 0.72} cy={top + 24} r={46} {...o} />);
      front = <>{capWith(parted, HC.y + 10)}{shine}</>;
      break;
    case "bun_f":
      back = <circle cx={0} cy={top - 20} r={50} {...o} />;
      front = <>{capWith(parted, HC.y)}{shine}</>;
      break;
    case "topknot":
      back = <g><circle cx={0} cy={top - 26} r={34} {...o} /><path d={`M -24 ${top - 4} L 24 ${top - 4}`} stroke="#B83B2E" strokeWidth={10} {...cap} /></g>;
      front = <>{capWith(`L ${hx - 18} ${HC.y - 30} Q 0 ${HC.y - 110} -${hx - 18} ${HC.y - 30}`)}{shine}</>;
      break;
    case "spiky": {
      const n = 7, pts = Array.from({ length: n + 1 }, (_, i) => {
        const a = Math.PI * (1 - i / n), r1 = hx + 26, r2 = hx - 6;
        return `${Math.cos(a) * r1} ${HC.y - Math.sin(a) * (hy + 34)} ${Math.cos(a - Math.PI / n / 2) * r2} ${HC.y - Math.sin(a - Math.PI / n / 2) * (hy - 2)}`;
      });
      front = <><path d={`M ${L} ${HC.y - 10} L ${pts.join(" L ")} L ${Rr} ${HC.y - 10} ${straight} Z`} {...o} />{shine}</>;
      break;
    }
    case "curly": {
      const bumps = Array.from({ length: 9 }, (_, i) => {
        const a = Math.PI * (1 - i / 8);
        return <circle key={i} cx={Math.cos(a) * (hx - 4)} cy={HC.y - Math.sin(a) * (hy - 6)} r={34} {...o} />;
      });
      front = <>{bumps}{capWith(straight, HC.y - 10)}</>;
      break;
    }
    case "tuft":
      front = <path d={`M -10 ${top + 6} Q -16 ${top - 40} 10 ${top - 50} Q 2 ${top - 24} 18 ${top + 4} Z`} {...o} />;
      break;
    case "scarf": {
      const sc = spec.headColor ?? "#5A4A3E";
      front = <>
        <path d={`M ${L - 4} ${HC.y + 10} Q ${L - 14} ${top - 30} 0 ${top - 34} Q ${Rr + 14} ${top - 30} ${Rr + 4} ${HC.y + 10} Q ${hx * 0.6} ${HC.y - 70} 0 ${HC.y - 74} Q -${hx * 0.6} ${HC.y - 70} ${L - 4} ${HC.y + 10} Z`} fill={sc} stroke={INK} strokeWidth={W} {...cap} />
        {[0.25, 0.5].map((f) => <path key={f} d={`M -${hx * 0.9} ${top + hy * f + 20} Q 0 ${top + hy * f - 10} ${hx * 0.9} ${top + hy * f + 20}`} stroke={shadeOf(sc, 0.75)} strokeWidth={5} fill="none" {...cap} />)}
        <rect x={hx * 0.4} y={top + 10} width={60} height={30} rx={8} transform={`rotate(18 ${hx * 0.4} ${top + 10})`} fill="#6E8A5A" stroke={INK} strokeWidth={4} opacity={0.85} />
      </>;
      break;
    }
    case "bald": case "monk":
      front = spec.hair.style === "bald" ? [-1, 1].map((k) => <path key={k} d={`M ${k * hx} ${HC.y - 10} Q ${k * (hx + 14)} ${HC.y - 60} ${k * (hx - 30)} ${HC.y - 80} Q ${k * (hx - 10)} ${HC.y - 40} ${k * (hx - 8)} ${HC.y + 10} Z`} {...o} />) : null;
      break;
    case "fluffy": {
      // soft messy mop with a round fringe (the fact mascot): puffy bumps over the crown, a rounded bowl fringe
      const bumps = Array.from({ length: 7 }, (_, i) => {
        const a = Math.PI * (0.08 + 0.84 * i / 6);
        return <circle key={i} cx={Math.cos(a) * (hx - 10)} cy={HC.y - Math.sin(a) * (hy - 4)} r={42} {...o} />;
      });
      const fringe = `L ${hx - 8} ${HC.y - 20} Q ${hx * 0.78} ${HC.y - 52} ${hx * 0.5} ${HC.y - 50} Q ${hx * 0.34} ${HC.y - 70} ${hx * 0.1} ${HC.y - 58} `
        + `Q -${hx * 0.14} ${HC.y - 74} -${hx * 0.38} ${HC.y - 56} Q -${hx * 0.62} ${HC.y - 64} -${hx * 0.8} ${HC.y - 44} Q -${hx * 0.94} ${HC.y - 30} -${hx - 8} ${HC.y - 20}`;
      front = <>{bumps}{capWith(fringe, HC.y + 20)}{shine}</>;
      break;
    }
    case "narrator":
      back = <path d={`M ${L + 10} ${HC.y + 30} L ${L - 8} ${HC.y + 98} L ${L + 16} ${HC.y + 88} L ${L + 10} ${HC.y + 114} L ${L + 38} ${HC.y + 98} L ${Rr - 38} ${HC.y + 98} L ${Rr - 10} ${HC.y + 114} L ${Rr - 16} ${HC.y + 88} L ${Rr + 8} ${HC.y + 98} L ${Rr - 10} ${HC.y + 30} Z`} {...o} />;
      front = (
        <>
          <path d={`M ${L - 4} ${HC.y + 52} Q ${L - 12} ${top - 12} 0 ${top - 20} Q ${Rr + 12} ${top - 12} ${Rr + 4} ${HC.y + 52} Q ${hx * 0.85} ${HC.y - 10} ${hx * 0.62} ${HC.y - 42} L ${hx * 0.48} ${HC.y + 4} Q ${hx * 0.35} ${HC.y - 46} ${hx * 0.16} ${HC.y - 54} L 0 ${HC.y + 22} L -${hx * 0.16} ${HC.y - 54} Q -${hx * 0.35} ${HC.y - 46} -${hx * 0.48} ${HC.y + 4} L -${hx * 0.62} ${HC.y - 42} Q -${hx * 0.85} ${HC.y - 10} ${L - 4} ${HC.y + 52} Z`} {...o} />
          {shine}
        </>
      );
      break;
    default: // short
      front = <>{capWith(straight)}{shine}</>;
  }
  return { back, front };
}

// ── hats ─────────────────────────────────────────────────────────────────────
const Hat: React.FC<{ spec: Spec; hx: number; hy: number }> = ({ spec, hx, hy }) => {
  const top = HC.y - hy, hc = spec.headColor;
  const o = { stroke: INK, strokeWidth: W, ...cap };
  switch (spec.head) {
    case "non_la": return <path d={`M -${hx + 70} ${top + 60} L 0 ${top - 90} L ${hx + 70} ${top + 60} Q 0 ${top + 86} -${hx + 70} ${top + 60} Z`} fill={hc ?? "#EAD8A8"} {...o} />;
    case "crown": return <g><path d={`M -${hx * 0.6} ${top + 20} L -${hx * 0.6} ${top - 50} L -${hx * 0.3} ${top - 14} L 0 ${top - 64} L ${hx * 0.3} ${top - 14} L ${hx * 0.6} ${top - 50} L ${hx * 0.6} ${top + 20} Z`} fill={hc ?? "#E7B93C"} {...o} />{[-0.3, 0, 0.3].map((f) => <circle key={f} cx={hx * f} cy={top + 2} r={9} fill="#D8352F" stroke={INK} strokeWidth={3} />)}</g>;
    case "tiara": return <path d={`M -${hx * 0.5} ${top + 30} L -${hx * 0.32} ${top - 6} L -${hx * 0.12} ${top + 16} L 0 ${top - 24} L ${hx * 0.12} ${top + 16} L ${hx * 0.32} ${top - 6} L ${hx * 0.5} ${top + 30} Q 0 ${top + 16} -${hx * 0.5} ${top + 30} Z`} fill="#E7C46A" {...o} />;
    case "turban": return <g>{[0, 1, 2].map((i) => <path key={i} d={`M -${hx + 6 - i * 10} ${top + 70 - i * 30} Q 0 ${top + 30 - i * 40} ${hx + 6 - i * 10} ${top + 70 - i * 30} Q ${hx - i * 10} ${top + 10 - i * 30} 0 ${top - 6 - i * 30} Q -${hx - i * 10} ${top + 10 - i * 30} -${hx + 6 - i * 10} ${top + 70 - i * 30} Z`} fill={shadeOf(hc ?? "#2A2422", 1 + i * 0.12)} {...o} />)}</g>;
    case "black_hat": case "canh_chuon": return <g>
      {spec.head === "canh_chuon" && [-1, 1].map((k) => <path key={k} d={`M ${k * hx * 0.5} ${top + 20} L ${k * (hx + 90)} ${top - 10} Q ${k * (hx + 100)} ${top + 10} ${k * (hx + 90)} ${top + 26} L ${k * hx * 0.5} ${top + 46} Z`} fill="#1E1A1A" {...o} />)}
      <path d={`M -${hx * 0.85} ${top + 60} Q -${hx * 0.9} ${top - 40} 0 ${top - 46} Q ${hx * 0.9} ${top - 40} ${hx * 0.85} ${top + 60} Z`} fill="#1E1A1A" {...o} />
      {spec.head === "black_hat" && [-1, 1].map((k) => <ellipse key={k} cx={k * (hx + 20)} cy={top + 40} rx={44} ry={16} fill="#1E1A1A" {...o} />)}
    </g>;
    case "mo_qua": return <path d={`M -${hx + 6} ${HC.y + 40} Q -${hx + 20} ${top - 30} 0 ${top - 36} Q ${hx + 20} ${top - 30} ${hx + 6} ${HC.y + 40} Q ${hx * 0.7} ${top + 70} 0 ${top + 96} Q -${hx * 0.7} ${top + 70} -${hx + 6} ${HC.y + 40} Z`} fill={hc ?? "#1E1A1A"} {...o} />;
    case "headband": return <path d={`M -${hx - 2} ${top + 74} Q 0 ${top + 40} ${hx - 2} ${top + 74} L ${hx - 6} ${top + 100} Q 0 ${top + 66} -${hx - 6} ${top + 100} Z`} fill={hc ?? "#C0392B"} {...o} />;
    case "flower": return <g transform={`translate(${hx * 0.62} ${top + 40})`}>{[0, 72, 144, 216, 288].map((r) => <ellipse key={r} transform={`rotate(${r}) translate(0 -18)`} rx={13} ry={18} fill={hc ?? "#F07A8C"} stroke={INK} strokeWidth={4} />)}<circle r={10} fill="#F2C94C" stroke={INK} strokeWidth={3} /></g>;
    case "helmet_point": case "helmet_horn": return <g>
      {spec.head === "helmet_horn" && [-1, 1].map((k) => <path key={k} d={`M ${k * hx * 0.7} ${top + 10} Q ${k * (hx + 60)} ${top - 10} ${k * (hx + 40)} ${top - 80} Q ${k * (hx + 10)} ${top - 30} ${k * hx * 0.5} ${top - 10} Z`} fill="#EDE4CC" {...o} />)}
      <path d={`M -${hx + 6} ${HC.y - 20} Q -${hx} ${top - 30} 0 ${spec.head === "helmet_point" ? top - 70 : top - 30} Q ${hx} ${top - 30} ${hx + 6} ${HC.y - 20} Q 0 ${HC.y - 60} -${hx + 6} ${HC.y - 20} Z`} fill={hc ?? "#7A8088"} {...o} />
    </g>;
    case "space_helmet": return <g>
      <ellipse cx={0} cy={HC.y + 10} rx={hx + 34} ry={hy + 40} fill="#CFEAF7" fillOpacity={0.25} {...o} />
      <path d={`M -${hx * 0.7} ${top + 10} Q -${hx * 0.3} ${top - 20} ${hx * 0.1} ${top - 22}`} stroke="#FFFFFF" strokeOpacity={0.9} strokeWidth={14} fill="none" {...cap} />
      <path d={`M -${hx - 10} ${HC.y + hy + 10} Q 0 ${HC.y + hy + 50} ${hx - 10} ${HC.y + hy + 10} L ${hx - 16} ${HC.y + hy + 40} Q 0 ${HC.y + hy + 76} -${hx - 16} ${HC.y + hy + 40} Z`} fill={hc ?? "#D9DDE2"} {...o} />
    </g>;
    default: return null;
  }
};

// ── body ─────────────────────────────────────────────────────────────────────
const Body: React.FC<{ spec: Spec; wt: number; wb: number }> = ({ spec, wt, wb }) => {
  const t = spec.top, skin = spec.skin ?? SKIN;
  const o = { stroke: INK, strokeWidth: W, ...cap };
  const long = ["robe", "ao_dai", "dress", "monk", "ao_the"].includes(t.kind);
  const hem = long ? 588 : t.kind === "tu_than" || t.kind === "ba_ba" ? 560 : HEM;
  const flare = t.kind === "dress" ? 40 : long ? 16 : 6;
  const peg = (y0: number, y1: number, w0: number, w1: number) =>
    `M ${-w0 / 2} ${y0} Q ${-w0 / 2 - 8} ${y0 + 10} ${-w0 / 2 - 6} ${y0 + 40} L ${-w1 / 2} ${y1} Q 0 ${y1 + 10} ${w1 / 2} ${y1} L ${w0 / 2 + 6} ${y0 + 40} Q ${w0 / 2 + 8} ${y0 + 10} ${w0 / 2} ${y0} Q 0 ${y0 - 8} ${-w0 / 2} ${y0} Z`;
  const main = t.kind === "yem" || t.kind === "loincloth" ? skin : t.main;
  const trim = t.trim ?? shadeOf(t.main, 0.65);
  const under = t.under ?? shadeOf(t.main, 1.25);
  return (
    <g>
      <path d={peg(NECK, hem, wt, wb + flare)} fill={main} {...o} />
      {/* shading strip on one side */}
      <path d={`M ${wt / 2 - 6} ${NECK + 30} L ${(wb + flare) / 2 - 14} ${hem - 6}`} stroke={shadeOf(main, 0.85)} strokeWidth={14} {...cap} opacity={0.8} />
      {t.kind === "tee_jacket" && <>
        <path d={`M -${wt * 0.22} ${NECK} L -${wt * 0.16} ${hem} L ${wt * 0.16} ${hem} L ${wt * 0.22} ${NECK} Q 0 ${NECK + 16} -${wt * 0.22} ${NECK} Z`} fill={under} {...o} strokeWidth={5} />
        {[-1, 1].map((k) => <path key={k} d={`M ${k * wt * 0.22} ${NECK} L ${k * wt * 0.08} ${NECK + 60} L ${k * wt * 0.18} ${NECK + 54}`} fill="none" {...o} strokeWidth={5} />)}
      </>}
      {(t.kind === "tunic" || t.kind === "robe" || t.kind === "monk") && <>
        <path d={`M -${wt * 0.28} ${NECK + 2} L ${wt * 0.16} ${NECK + 90}`} stroke={trim} strokeWidth={12} {...cap} />
        <path d={`M -${wt * 0.28} ${NECK + 2} L ${wt * 0.16} ${NECK + 90}`} stroke={INK} strokeWidth={4} {...cap} />
        <path d={`M -${wt / 2 + 4} ${NECK + 112} Q 0 ${NECK + 124} ${wt / 2 + 4} ${NECK + 112}`} stroke={t.under ?? trim} strokeWidth={14} fill="none" {...cap} />
      </>}
      {(t.kind === "tshirt" || t.kind === "short_shirt") && <>
        <path d={`M -${wt * 0.24} ${NECK - 2} Q 0 ${NECK + 28} ${wt * 0.24} ${NECK - 2}`} fill={skin} stroke={INK} strokeWidth={5} {...cap} />
        {t.trim && <path d={`M -${wt * 0.48} ${NECK + 78} L ${wt * 0.48} ${NECK + 78}`} stroke={trim} strokeWidth={14} {...cap} />}
        <rect x={wt * 0.14} y={NECK + 44} width={22} height={24} rx={4} fill={shadeOf(main, 0.9)} stroke={INK} strokeWidth={3.5} />
      </>}
      {t.kind === "polo" && <>
        <path d={`M -${wt * 0.22} ${NECK} L 0 ${NECK + 36} L ${wt * 0.22} ${NECK}`} fill={under} stroke={INK} strokeWidth={4.5} {...cap} />
        <path d={`M -${wt * 0.26} ${NECK - 2} L -${wt * 0.08} ${NECK + 26} L 0 ${NECK + 6} L ${wt * 0.08} ${NECK + 26} L ${wt * 0.26} ${NECK - 2} Z`} fill={trim} stroke={INK} strokeWidth={4} {...cap} />
        <circle cx={0} cy={NECK + 48} r={3.5} fill={INK} />
        <circle cx={0} cy={NECK + 66} r={3.5} fill={INK} />
      </>}
      {t.kind === "shirt" && <>
        <path d={`M -${wt * 0.24} ${NECK - 2} L -${wt * 0.08} ${NECK + 26} L 0 ${NECK + 6} L ${wt * 0.08} ${NECK + 26} L ${wt * 0.24} ${NECK - 2} Z`} fill={under} stroke={INK} strokeWidth={4} {...cap} />
        <line x1={0} y1={NECK + 10} x2={0} y2={hem - 4} stroke={INK} strokeWidth={4} {...cap} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={NECK + 38 + i * 36} r={4} fill={trim} stroke={INK} strokeWidth={2} />)}
      </>}
      {t.kind === "tank" && <>
        {[-1, 1].map((k) => <path key={k} d={`M ${k * (wt * 0.34)} ${NECK - 2} L ${k * (wt * 0.56)} ${NECK + 6} L ${k * (wt * 0.54)} ${NECK + 54} Q ${k * (wt * 0.38)} ${NECK + 34} ${k * (wt * 0.34)} ${NECK - 2} Z`} fill={skin} stroke={INK} strokeWidth={4.5} {...cap} />)}
        <path d={`M -${wt * 0.26} ${NECK - 2} Q 0 ${NECK + 54} ${wt * 0.26} ${NECK - 2} Z`} fill={skin} stroke={INK} strokeWidth={5} {...cap} />
      </>}
      {t.kind === "hoodie" && <>
        <path d={`M -${wt * 0.34} ${NECK + 2} Q 0 ${NECK + 38} ${wt * 0.34} ${NECK + 2}`} fill="none" stroke={INK} strokeWidth={7} {...cap} />
        <path d={`M -${wt * 0.14} ${NECK + 20} L -${wt * 0.16} ${NECK + 68} M ${wt * 0.14} ${NECK + 20} L ${wt * 0.16} ${NECK + 68}`} stroke={under} strokeWidth={6} {...cap} />
        <path d={`M -${wb * 0.3} ${hem - 62} L ${wb * 0.3} ${hem - 62} L ${wb * 0.34} ${hem - 10} L -${wb * 0.34} ${hem - 10} Z`} fill={shadeOf(main, 0.88)} stroke={INK} strokeWidth={4.5} {...cap} />
      </>}
      {t.kind === "suit" && <>
        <path d={`M -${wt * 0.2} ${NECK} L 0 ${NECK + 92} L ${wt * 0.2} ${NECK} Z`} fill={under} stroke={INK} strokeWidth={4.5} {...cap} />
        <path d={`M -6 ${NECK + 8} L 6 ${NECK + 8} L 9 ${NECK + 70} L 0 ${NECK + 86} L -9 ${NECK + 70} Z`} fill={trim} stroke={INK} strokeWidth={3.5} {...cap} />
        {[-1, 1].map((k) => <path key={k} d={`M ${k * wt * 0.22} ${NECK} L ${k * wt * 0.04} ${NECK + 92} L ${k * wt * 0.26} ${NECK + 58} Z`} fill={shadeOf(main, 0.82)} stroke={INK} strokeWidth={4} {...cap} />)}
        <line x1={0} y1={NECK + 92} x2={0} y2={hem} stroke={INK} strokeWidth={4.5} {...cap} />
      </>}
      {t.kind === "noblesse" && <>
        <path d={`M -${wt * 0.24} ${NECK} L 0 ${NECK + 112} L ${wt * 0.24} ${NECK} Z`} fill={under} stroke={INK} strokeWidth={4.5} {...cap} />
        {[-1, 1].map((k) => <path key={k} d={`M ${k * wt * 0.26} ${NECK} L ${k * wt * 0.04} ${NECK + 112} L ${k * wt * 0.34} ${NECK + 66} Z`} fill={shadeOf(main, 0.86)} stroke={INK} strokeWidth={4.5} {...cap} />)}
        <path d={`M -11 ${NECK + 12} L 11 ${NECK + 12} L 24 ${NECK + 82} Q 0 ${NECK + 98} -24 ${NECK + 82} Z`} fill={trim} stroke={INK} strokeWidth={4} {...cap} />
        <path d={`M -10 ${NECK + 16} Q 0 ${NECK + 26} 10 ${NECK + 16} M -6 ${NECK + 36} L -10 ${NECK + 80} M 6 ${NECK + 36} L 10 ${NECK + 80}`} fill="none" stroke={INK} strokeWidth={3} {...cap} />
        <line x1={0} y1={NECK + 112} x2={0} y2={hem} stroke={INK} strokeWidth={4.5} {...cap} />
      </>}
      {t.kind === "overalls" && <>
        <path d={peg(NECK, NECK + 76, wt, wt + 12)} fill={under} {...o} strokeWidth={5} />
        <path d={`M -${wt * 0.34} ${NECK} L -${wt * 0.26} ${NECK + 62} M ${wt * 0.34} ${NECK} L ${wt * 0.26} ${NECK + 62}`} stroke={main} strokeWidth={18} {...cap} />
        <path d={`M -${wt * 0.34} ${NECK} L -${wt * 0.26} ${NECK + 62} M ${wt * 0.34} ${NECK} L ${wt * 0.26} ${NECK + 62}`} stroke={INK} strokeWidth={5} {...cap} />
        <rect x={-wb * 0.22} y={NECK + 68} width={wb * 0.44} height={48} rx={6} fill={shadeOf(main, 0.9)} stroke={INK} strokeWidth={4} />
        <circle cx={-wt * 0.24} cy={NECK + 62} r={5} fill="#F2C94C" stroke={INK} strokeWidth={2.5} />
        <circle cx={wt * 0.24} cy={NECK + 62} r={5} fill="#F2C94C" stroke={INK} strokeWidth={2.5} />
      </>}
      {t.kind === "sweater" && <>
        <path d={`M -${wt * 0.24} ${NECK} Q 0 ${NECK + 22} ${wt * 0.24} ${NECK}`} fill="none" stroke={trim} strokeWidth={12} {...cap} />
        <path d={`M -${wb * 0.48} ${hem - 14} Q 0 ${hem - 2} ${wb * 0.48} ${hem - 14}`} fill="none" stroke={trim} strokeWidth={14} {...cap} />
      </>}
      {t.kind === "ba_ba" && <>
        <path d={`M -${wt * 0.22} ${NECK - 2} Q 0 ${NECK + 24} ${wt * 0.22} ${NECK - 2}`} fill={skin} stroke={INK} strokeWidth={4.5} {...cap} />
        <line x1={0} y1={NECK + 12} x2={0} y2={hem - 4} stroke={INK} strokeWidth={4} {...cap} />
        {[0, 1, 2, 3].map((i) => <circle key={i} cx={0} cy={NECK + 36 + i * 36} r={3.8} fill={trim} stroke={INK} strokeWidth={2} />)}
        {[-1, 1].map((k) => <rect key={k} x={k * wb * 0.28 - 14} y={hem - 62} width={28} height={32} rx={5} fill={shadeOf(main, 0.9)} stroke={INK} strokeWidth={3.5} />)}
      </>}
      {t.kind === "ao_co_tau" && <>
        <rect x={-wt * 0.2} y={NECK - 10} width={wt * 0.4} height={22} rx={4} fill={main} stroke={INK} strokeWidth={4.5} />
        <line x1={0} y1={NECK + 12} x2={0} y2={hem - 4} stroke={INK} strokeWidth={4} {...cap} />
        {[0, 1, 2, 3].map((i) => <path key={i} d={`M -10 ${NECK + 34 + i * 34} L 10 ${NECK + 34 + i * 34}`} stroke={trim} strokeWidth={6} {...cap} />)}
      </>}
      {t.kind === "ao_linh" && <>
        <path d={`M -${wt * 0.24} ${NECK - 2} L -${wt * 0.08} ${NECK + 24} L 0 ${NECK + 6} L ${wt * 0.08} ${NECK + 24} L ${wt * 0.24} ${NECK - 2} Z`} fill={shadeOf(main, 0.85)} stroke={INK} strokeWidth={4} {...cap} />
        <line x1={0} y1={NECK + 10} x2={0} y2={hem - 4} stroke={INK} strokeWidth={4} {...cap} />
        {[-1, 1].map((k) => <g key={k}><rect x={k * wt * 0.24 - 13} y={NECK + 40} width={26} height={28} rx={3} fill={shadeOf(main, 0.88)} stroke={INK} strokeWidth={3.5} /><path d={`M ${k * wt * 0.24 - 13} ${NECK + 48} L ${k * wt * 0.24} ${NECK + 54} L ${k * wt * 0.24 + 13} ${NECK + 48}`} fill="none" stroke={INK} strokeWidth={3} /></g>)}
        <path d={`M -${wb * 0.48} ${NECK + 120} L ${wb * 0.48} ${NECK + 120}`} stroke="#5C4432" strokeWidth={14} {...cap} />
        <rect x={-10} y={NECK + 111} width={20} height={18} rx={2} fill="#D4A73C" stroke={INK} strokeWidth={3} />
      </>}
      {t.kind === "ao_hoc_sinh" && <>
        <path d={`M -${wt * 0.24} ${NECK - 2} L -${wt * 0.08} ${NECK + 24} L 0 ${NECK + 6} L ${wt * 0.08} ${NECK + 24} L ${wt * 0.24} ${NECK - 2} Z`} fill={main} stroke={INK} strokeWidth={4} {...cap} />
        <line x1={0} y1={NECK + 10} x2={0} y2={hem - 4} stroke={INK} strokeWidth={3.5} {...cap} />
        <path d={`M -${wt * 0.26} ${NECK + 4} Q 0 ${NECK + 36} ${wt * 0.26} ${NECK + 4} L ${wt * 0.14} ${NECK + 36} L 0 ${NECK + 112} L -${wt * 0.14} ${NECK + 36} Z`} fill="#D8352F" stroke={INK} strokeWidth={4} {...cap} />
      </>}
      {t.kind === "ao_the" && <>
        <path d={`M -${wt * 0.16} ${NECK} L -${wt * 0.12} ${hem - 10} L ${wt * 0.12} ${hem - 10} L ${wt * 0.16} ${NECK} Z`} fill={under} stroke={INK} strokeWidth={4} />
        <path d={`M -${wt * 0.2} ${NECK - 4} L 0 ${NECK + 40} L ${wt * 0.2} ${NECK - 4}`} fill="none" stroke={trim} strokeWidth={6} {...cap} />
      </>}
      {t.kind === "ao_bong" && <>
        <rect x={-wt * 0.2} y={NECK - 8} width={wt * 0.4} height={20} rx={4} fill={main} stroke={INK} strokeWidth={4.5} />
        {[0, 1, 2].map((i) => <path key={i} d={`M -${wt * 0.45} ${NECK + 32 + i * 44} L ${wt * 0.45} ${NECK + 70 + i * 44} M ${wt * 0.45} ${NECK + 32 + i * 44} L -${wt * 0.45} ${NECK + 70 + i * 44}`} stroke={shadeOf(main, 0.78)} strokeWidth={3} opacity={0.7} />)}
        <line x1={0} y1={NECK + 12} x2={0} y2={hem - 4} stroke={INK} strokeWidth={4} {...cap} />
      </>}
      {t.kind === "ao_may_o" && <>
        {[-1, 1].map((k) => <path key={k} d={`M ${k * (wt * 0.3)} ${NECK - 2} L ${k * (wt * 0.56)} ${NECK + 6} L ${k * (wt * 0.54)} ${NECK + 60} Q ${k * (wt * 0.34)} ${NECK + 38} ${k * (wt * 0.3)} ${NECK - 2} Z`} fill={skin} stroke={INK} strokeWidth={4.5} {...cap} />)}
        <path d={`M -${wt * 0.26} ${NECK - 2} Q 0 ${NECK + 58} ${wt * 0.26} ${NECK - 2} Z`} fill={skin} stroke={INK} strokeWidth={5} {...cap} />
        {[-2, -1, 0, 1, 2].map((i) => <line key={i} x1={i * 18} y1={NECK + 58} x2={i * 22} y2={hem - 8} stroke={shadeOf(main, 0.88)} strokeWidth={3} />)}
      </>}
      {t.kind === "ao_so_mi_hoa" && <>
        <path d={`M -${wt * 0.24} ${NECK - 2} L -${wt * 0.08} ${NECK + 32} L 0 ${NECK + 14} L ${wt * 0.08} ${NECK + 32} L ${wt * 0.24} ${NECK - 2} Z`} fill={skin} stroke={INK} strokeWidth={4} {...cap} />
        <line x1={0} y1={NECK + 16} x2={0} y2={hem - 4} stroke={INK} strokeWidth={3.5} {...cap} />
        {[[-28, 56], [28, 72], [-22, 128], [26, 144], [0, 96]].map(([dx, dy = 0], idx) => <circle key={idx} cx={dx} cy={NECK + dy} r={9} fill={trim} stroke={INK} strokeWidth={2.5} />)}
      </>}
      {t.kind === "ao_the_thao" && <>
        <path d={`M -${wt * 0.22} ${NECK - 2} L 0 ${NECK + 30} L ${wt * 0.22} ${NECK - 2} Z`} fill={skin} stroke={INK} strokeWidth={4.5} {...cap} />
        <path d={`M -${wt * 0.42} ${NECK + 6} L -${wt * 0.42} ${NECK + 60} M ${wt * 0.42} ${NECK + 6} L ${wt * 0.42} ${NECK + 60}`} stroke={trim} strokeWidth={10} {...cap} />
        <text x={0} y={NECK + 114} textAnchor="middle" fontSize={54} fontWeight={900} fill={trim} stroke={INK} strokeWidth={2.5} fontFamily="sans-serif">10</text>
      </>}
      {t.kind === "ao_the_duc" && <>
        <path d={`M -${wt * 0.24} ${NECK - 2} Q 0 ${NECK + 26} ${wt * 0.24} ${NECK - 2}`} fill={skin} stroke={INK} strokeWidth={5} {...cap} />
        <path d={`M -${wt * 0.24} ${NECK} Q 0 ${NECK + 26} ${wt * 0.24} ${NECK}`} fill="none" stroke={trim} strokeWidth={9} {...cap} />
        <path d={`M -${wt * 0.48} ${NECK + 10} L -${wb * 0.48} ${hem - 8} M ${wt * 0.48} ${NECK + 10} L ${wb * 0.48} ${hem - 8}`} stroke={trim} strokeWidth={10} {...cap} />
      </>}
      {t.kind === "ao_gile" && <>
        <path d={`M -${wt * 0.22} ${NECK - 2} L 0 ${NECK + 62} L ${wt * 0.22} ${NECK - 2} Z`} fill={under} stroke={INK} strokeWidth={4.5} {...cap} />
        <path d={`M -${wt * 0.22} ${NECK - 2} L 0 ${NECK + 62} L ${wt * 0.22} ${NECK - 2}`} fill="none" stroke={trim} strokeWidth={7} {...cap} />
        <path d={`M -${wb * 0.48} ${hem - 10} L ${wb * 0.48} ${hem - 10}`} stroke={trim} strokeWidth={10} {...cap} />
      </>}
      {t.kind === "ao_toi" && <>
        {[-1, 0, 1].map((i) => <path key={i} d={`M -${wt * 0.52} ${NECK + 40 + i * 48} Q 0 ${NECK + 58 + i * 48} ${wt * 0.52} ${NECK + 40 + i * 48}`} fill="none" stroke={shadeOf(main, 0.72)} strokeWidth={8} {...cap} />)}
        <path d={`M -${wt * 0.24} ${NECK} Q 0 ${NECK + 22} ${wt * 0.24} ${NECK}`} fill="none" stroke={trim} strokeWidth={10} {...cap} />
      </>}
      {t.kind === "tu_than" && <>
        <path d={`M -${wt * 0.2} ${NECK + 4} L -${wt * 0.1} ${hem - 20} L ${wt * 0.1} ${hem - 20} L ${wt * 0.2} ${NECK + 4} Z`} fill={under} {...o} strokeWidth={5} />
        <path d={`M -${wt / 2 + 6} ${NECK + 120} Q 0 ${NECK + 134} ${wt / 2 + 6} ${NECK + 120}`} stroke={trim} strokeWidth={14} fill="none" {...cap} />
      </>}
      {t.kind === "yem" && <path d={`M 0 ${NECK + 10} L ${wt * 0.36} ${NECK + 80} L 0 ${hem - 6} L -${wt * 0.36} ${NECK + 80} Z`} fill={t.under ?? t.main} {...o} strokeWidth={5} />}
      {t.kind === "loincloth" && <path d={`M -${wb / 2} ${hem - 50} L ${wb / 2} ${hem - 50} L ${wb * 0.3} ${hem} L -${wb * 0.3} ${hem} Z`} fill={t.main} {...o} strokeWidth={5} />}
      {t.kind === "armour" && [0, 1, 2].map((i) => <path key={i} d={`M -${wt / 2 + 4} ${NECK + 40 + i * 42} Q 0 ${NECK + 56 + i * 42} ${wt / 2 + 4} ${NECK + 40 + i * 42}`} stroke={trim} strokeWidth={10} fill="none" {...cap} />)}
      {t.kind === "ao_dai" && <path d={`M -${wt * 0.12} ${NECK + 6} Q ${wt * 0.3} ${NECK + 30} ${wt * 0.42} ${NECK + 44}`} stroke={trim} strokeWidth={6} fill="none" {...cap} />}
      {t.kind === "dress" && <path d={`M -${(wb + flare) / 2 - 6} ${hem - 14} Q 0 ${hem + 2} ${(wb + flare) / 2 - 6} ${hem - 14}`} stroke={trim} strokeWidth={12} fill="none" {...cap} />}
      {spec.logo === "ant" && <g transform={`translate(0 ${NECK + 74}) scale(2.2)`}><Ant x={0} y={0} /></g>}
      {/* collar */}
      <path d={`M -${wt * 0.24} ${NECK - 2} Q 0 ${NECK + 22} ${wt * 0.24} ${NECK - 2}`} stroke={INK} strokeWidth={5} fill="none" {...cap} />
    </g>
  );
};

const Legs: React.FC<{ spec: Spec; pose: Pose; wb: number }> = ({ spec, pose, wb }) => {
  const skin = spec.skin ?? SKIN, b = spec.bottom.kind;
  const legCol = b === "pants" ? spec.bottom.color : skin;
  const o = { stroke: INK, strokeWidth: W, ...cap };
  const feetCol = spec.feet === "boots" ? "#4A3326" : spec.feet === "shoes" ? "#3E3A40" : skin;
  return (
    <g>
      {(["r", "l"] as const).map((side) => {
        const k = side === "r" ? -1 : 1;
        const th = side === "r" ? pose.rt : pose.lt, sh = side === "r" ? pose.rs : pose.ls;
        const dx = k * Math.sin(((th - 2) * Math.PI) / 180) * 34, lift = Math.max(0, th - 4) * 0.9 + Math.max(0, -sh) * 0.3;
        const x = k * wb * 0.2 + dx, y = 590 - lift;
        return (
          <g key={side}>
            <path d={`M ${k * wb * 0.2 - 14} ${HEM - 10} L ${x - 14} ${y - 10} L ${x + 14} ${y - 10} L ${k * wb * 0.2 + 14} ${HEM - 10} Z`} fill={legCol} {...o} />
            {b === "rolled" && <rect x={x - 18} y={HEM + 2} width={36} height={16} rx={6} fill={spec.bottom.color} {...o} strokeWidth={4} />}
            {(b === "shorts" || b === "shorts_striped" || b === "quan_xa_lon") && <rect x={k * wb * 0.2 - (b === "quan_xa_lon" ? 28 : 24)} y={HEM - 16} width={b === "quan_xa_lon" ? 56 : 48} height={b === "quan_xa_lon" ? 44 : 36} rx={8} fill={spec.bottom.color} {...o} strokeWidth={5} />}
            {b === "shorts_striped" && <line x1={k * (wb * 0.2 + 20)} y1={HEM - 12} x2={k * (wb * 0.2 + 20)} y2={HEM + 16} stroke="#FFFFFF" strokeWidth={5} {...cap} />}
            <ellipse cx={x + k * 6} cy={y + 2} rx={26} ry={14} fill={feetCol} {...o} />
            {spec.feet === "sandals" && <path d={`M ${x - 12} ${y - 4} L ${x + 12} ${y - 4}`} stroke="#6E4524" strokeWidth={6} {...cap} />}
            {spec.feet === "clogs" && <rect x={x - 22} y={y + 8} width={52} height={10} rx={3} fill="#8B5E34" {...o} strokeWidth={3} />}
          </g>
        );
      })}
      {(b === "shorts" || b === "shorts_striped" || b === "quan_xa_lon") && <path d={`M -${wb / 2} ${HEM - 24} L ${wb / 2} ${HEM - 24} L ${wb / 2 + 4} ${HEM - 2} Q 0 ${HEM + 6} -${wb / 2 + 4} ${HEM - 2} Z`} fill={spec.bottom.color} {...o} strokeWidth={5} />}
      {b === "quan_xa_lon" && <path d={`M -8 ${HEM - 10} L -14 ${HEM + 6} M 8 ${HEM - 10} L 14 ${HEM + 6}`} stroke="#FFFFFF" strokeWidth={4} {...cap} />}
      {b === "skirt" && <path d={`M -${wb / 2} ${HEM - 30} L -${wb / 2 + 16} 580 Q 0 592 ${wb / 2 + 16} 580 L ${wb / 2} ${HEM - 30} Z`} fill={spec.bottom.color} {...o} />}
    </g>
  );
};

const Arm: React.FC<{ side: "r" | "l"; up: number; fore: number; spec: Spec; wt: number; hand: Hands["r"]; item?: string | null;
  prop?: PropKind | null; propTilt?: number }> = ({ side, up, fore, spec, wt, hand, item, prop, propTilt = 0 }) => {
  const k = side === "r" ? -1 : 1;
  const skin = spec.skin ?? SKIN;
  const sleeve = spec.sleeves ?? (["tshirt", "polo", "short_shirt", "ao_hoc_sinh", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc"].includes(spec.top.kind) ? "short" : ["tank", "ao_may_o", "yem", "loincloth"].includes(spec.top.kind) ? "bare" : "long");
  const upCol = sleeve === "bare" ? skin : spec.top.main;
  const foreCol = sleeve === "long" ? spec.top.main : skin;
  // Stubby at rest; a raised arm stretches (cartoon-style) so the hand can still reach the top of the big head.
  const reach = 1 + 1.5 * Math.min(1, Math.max(0, (up - 70) / 70));
  const U = 50 * reach, F = 44 * reach, w = 30;
  const handR = hand === "fist" ? 15 : 17;
  return (
    <g transform={`translate(${k * (wt / 2 - 4)} ${NECK + 30}) rotate(${rotOf(side, up)})`}>
      <line x1={0} y1={0} x2={0} y2={U} stroke={INK} strokeWidth={w + 2 * W} {...cap} />
      <line x1={0} y1={0} x2={0} y2={U} stroke={upCol} strokeWidth={w} {...cap} />
      <g transform={`translate(0 ${U}) rotate(${rotOf(side, fore - up)})`}>
        <line x1={0} y1={0} x2={0} y2={F} stroke={INK} strokeWidth={w - 2 + 2 * W} {...cap} />
        <line x1={0} y1={0} x2={0} y2={F} stroke={foreCol} strokeWidth={w - 2} {...cap} />
        {sleeve === "short" && <line x1={-w * 0.45} y1={0} x2={w * 0.45} y2={0} stroke={INK} strokeWidth={5} {...cap} />}
        {item && <g transform={`translate(0 ${F + 10}) rotate(${-rotOf(side, fore)}) scale(1.5)`}><HeldItem kind={item} /></g>}
        {prop && (
          <g transform={`translate(0 ${F + 8}) rotate(${-rotOf(side, fore)}) scale(1.3)`}>
            <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="outline" />
            <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="fill" />
          </g>
        )}
        <circle cx={0} cy={F + 8} r={handR} fill={skin} stroke={INK} strokeWidth={W - 1} />
        {hand === "point" && <path d={`M 0 ${F + 18} L 0 ${F + 40}`} stroke={INK} strokeWidth={14} {...cap} />}
        {hand === "point" && <path d={`M 0 ${F + 18} L 0 ${F + 40}`} stroke={skin} strokeWidth={6} {...cap} />}
        {(hand === "open" || hand === "present") && [-1, 0, 1].map((i) => <path key={i} d={`M ${i * 8} ${F + 20} L ${i * 11} ${F + 30}`} stroke={INK} strokeWidth={4} {...cap} />)}
      </g>
    </g>
  );
};

export const Chibi: React.FC<{ spec: Spec; pose: Pose; expr: Expr; hands?: Hands; speaking?: boolean; t?: number }> = ({ spec: spec0, pose, expr, hands = { r: "relaxed", l: "relaxed" }, speaking = false, t = 0 }) => {
  const spec = legacySpec(spec0);  // the chibi kit draws the older hair / hat shelf
  const g = G[spec.build];
  const skin = spec.skin ?? SKIN;
  const fem = female(spec.build);
  const old = spec.build === "old" || spec.build === "oldwoman";
  const E = EXPR[expr];
  const extras: string[] = [...(E.extra ?? []), ...(GLOOMY.has(expr) ? ["gloom"] : [])];
  const { back, front } = hairParts(spec, g.hx, g.hy);
  const brow = spec.brows ?? (spec.hair.color ? shadeOf(spec.hair.color, 0.8) : "#2A2020");
  const beard = spec.beard;
  // Chibi arms are short: squash big swings a little so a raised arm reads as raised, not as a pole.
  const arm = (a: number) => a * 0.92;
  const headT = `rotate(${pose.head * 1.1} 0 ${NECK})`;
  const seed = (spec.top.main.charCodeAt(1) + spec.hair.style.length * 7) / 37;
  const eye: EyeKind = t > 1.2 && OPEN_EYES.has(E.eye) && blinking(t, seed) ? "flat" : E.eye;
  return (
    <g transform={`translate(0 ${600 - 600 * g.s - pose.bob}) scale(${g.s})`}>
      {spec.cape && <path d={`M -${g.wt / 2} ${NECK + 10} Q -${g.wb / 2 + 40} 470 -${g.wb / 2 + 30} 570 Q 0 590 ${g.wb / 2 + 30} 570 Q ${g.wb / 2 + 40} 470 ${g.wt / 2} ${NECK + 10} Z`} fill={spec.cape} stroke={INK} strokeWidth={W} />}
      <Legs spec={spec} pose={pose} wb={g.wb} />
      <g transform={`rotate(${pose.lean} 0 560)`}>
        <g transform={headT}>{back}</g>
        <Body spec={spec} wt={g.wt} wb={g.wb} />
        {pose.ru <= RAISED && <Arm side="r" up={arm(pose.ru)} fore={arm(pose.rf)} spec={spec} wt={g.wt} hand={hands.r} item={hands.rItem} prop={hands.rProp} propTilt={hands.rPropTilt} />}
        {pose.lu <= RAISED && <Arm side="l" up={arm(pose.lu)} fore={arm(pose.lf)} spec={spec} wt={g.wt} hand={hands.l} item={hands.lItem} prop={hands.lProp} propTilt={hands.lPropTilt} />}
        <g transform={headT}>
          {/* ears + face */}
          {[-1, 1].map((k) => <ellipse key={k} cx={k * (g.hx - 4)} cy={HC.y + 34} rx={20} ry={26} fill={skin} stroke={INK} strokeWidth={W} />)}
          {spec.earring === "cross" && (
            <g transform={`translate(${-g.hx - 6} ${HC.y + 62})`} stroke={INK} strokeWidth={4} strokeLinecap="round">
              <line x1={0} y1={-6} x2={0} y2={38} stroke="#D4DCE6" strokeWidth={9} />
              <line x1={-15} y1={10} x2={15} y2={10} stroke="#D4DCE6" strokeWidth={9} />
              <line x1={0} y1={-6} x2={0} y2={38} />
              <line x1={-15} y1={10} x2={15} y2={10} />
              <circle cx={0} cy={10} r={4} fill="#C91E2A" stroke="none" />
            </g>
          )}
          <ellipse cx={HC.x} cy={HC.y} rx={g.hx} ry={g.hy} fill={skin} stroke={INK} strokeWidth={W} />
          {old && <path d="M -78 300 Q -66 312 -54 306 M 78 300 Q 66 312 54 306 M -30 180 Q 0 172 30 180" stroke={shadeOf(skin, 0.8)} strokeWidth={4} fill="none" {...cap} />}
          <Extras list={[...extras.filter((x) => x === "gloom" || x === "blush"), ...(spec.blush && !extras.includes("blush") ? ["blush"] : [])]} hx={g.hx} />
          {[-1, 1].map((k) => <Eye key={k} x={k * 62} k={k} kind={eye} fem={fem} skin={skin} eyeColor={spec.eyeColor} />)}
          {[-1, 1].map((k) => <Brow key={k} x={k * 62} k={k} tilt={E.tilt} lift={E.lift} color={brow} old={old} />)}
          <path d="M -4 282 Q 0 288 5 282" stroke={shadeOf(skin, 0.78)} strokeWidth={4} fill="none" {...cap} />
          {beard?.style === "full" || beard?.style === "long" ? (
            <path d={`M -${g.hx * 0.7} 290 Q -${g.hx * 0.6} ${beard.style === "long" ? 420 : 370} 0 ${beard.style === "long" ? 450 : 384} Q ${g.hx * 0.6} ${beard.style === "long" ? 420 : 370} ${g.hx * 0.7} 290 Q 40 330 0 324 Q -40 330 -${g.hx * 0.7} 290 Z`} fill={beard.color} stroke={INK} strokeWidth={W} />
          ) : beard?.style === "goatee" ? (
            <path d="M -14 334 Q 0 380 14 334 Z" fill={beard.color} stroke={INK} strokeWidth={4} />
          ) : null}
          <g transform="translate(0 312) scale(1.45) translate(0 -110)"><MouthShape kind={talkMouth(E.mouth, speaking, t)} /></g>
          {(beard?.style === "moustache" || beard?.style === "full" || beard?.style === "long") && (
            <path d="M -40 300 Q -18 284 0 296 Q 18 284 40 300 Q 20 310 0 304 Q -20 310 -40 300 Z" fill={beard.color} stroke={INK} strokeWidth={4} />
          )}
          {beard?.style === "stubble" && <path d="M -70 300 Q -50 350 0 356 Q 50 350 70 300" stroke={shadeOf(skin, 0.7)} strokeWidth={18} fill="none" opacity={0.45} {...cap} />}
          {spec.head !== "mo_qua" && spec.head !== "turban" && front}
          {spec.glasses && <Glasses kind={spec.glasses} />}
          <Extras list={extras.filter((x) => x !== "gloom" && x !== "blush")} hx={g.hx} />
          <Hat spec={spec} hx={g.hx} hy={g.hy} />
          <Manpu marks={MANPU[expr] ?? []} hx={g.hx} t={t} />
        </g>
        {/* raised arms go in front of the head (hands on the head, hands up, fist pump) */}
        {pose.ru > RAISED && <Arm side="r" up={arm(pose.ru)} fore={arm(pose.rf)} spec={spec} wt={g.wt} hand={hands.r} item={hands.rItem} prop={hands.rProp} propTilt={hands.rPropTilt} />}
        {pose.lu > RAISED && <Arm side="l" up={arm(pose.lu)} fore={arm(pose.lf)} spec={spec} wt={g.wt} hand={hands.l} item={hands.lItem} prop={hands.lProp} propTilt={hands.lPropTilt} />}
      </g>
    </g>
  );
};
