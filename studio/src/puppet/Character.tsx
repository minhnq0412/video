/** Character kit ("classic" — 3/4 pawn-capsule style):
 *  - 3/4-turned head with merged left ear, no right ear, thick-ringed eyes with large white highlight,
 *    thick pill-shaped eyebrows, soft radial blush, zero nose, and minimal/hidden neutral mouth.
 *  - Unified arched pawn-capsule body (upper + lower garment inside one smooth rounded pillar, 3/4-shifted placket).
 *  - Detached floating cartoon hands that appear during gestures/speaking/props (clean pawn silhouette at rest).
 *  Feet/base at y ≈ 600, body centre x = 0, y down (viewBox "-260 -160 520 760"). */
import React from "react";
import { HeldItem } from "./Props";
import type { Expr, Pose } from "./rig";

// ── shelves ──────────────────────────────────────────────────────────────────
export const BUILDS = ["adult", "woman", "big", "thin", "fat", "old", "oldwoman", "girl", "boy", "child"] as const;
export const HAIRS = ["narrator", "fluffy", "topknot", "tuft", "short", "spiky", "curly", "bob", "long", "bun_f", "braid", "two_buns", "ponytail", "scarf", "white_long", "bald", "monk",
  "afro", "mohawk", "side_part", "wavy", "long_wavy", "pigtails", "buzz", "receding", "man_bun", "pixie", "hime", "updo", "tucked",
  // 2026-12-13: the standee narrator (N3): a soft messy mop with a cowlick
  "messy",
  // 2026-12-14: a stone-age shaggy mane (blocky kit; flat kits draw it as the afro mass)
  "wild"] as const;
export const BEARDS = ["long", "full", "goatee", "moustache", "stubble"] as const;
export const HEADS = ["crown", "helmet_horn", "helmet_point", "black_hat", "canh_chuon", "non_la", "mo_qua", "tiara", "turban", "headband", "flower", "space_helmet",
  "cap", "beanie", "straw_hat", "top_hat", "beret", "bandana", "chef_hat", "cowboy_hat", "witch_hat", "wreath", "hood", "veil", "kerchief", "bowler", "coif",
  // 2026-12-13 (2.5D kit pass): Vietnamese everyday / uniform headwear + a few western ones
  "mu_coi", "khan_dong", "khan_vanh", "police_cap", "nurse_cap", "grad_cap", "hard_hat", "fedora", "sun_hat", "santa_hat", "party_hat",
  // 2026-12-14: the king's hat (mũ xung thiên), a guard's red cone hat (nón chóp), a primitive feather headband
  "xung_thien", "non_chop", "feather_band"] as const;
/** face variety (2026-12-10): every character gets its own face, not one stamped head */
export const FACES = ["round", "chubby", "long", "square", "pointed"] as const;
export const NOSES = ["none", "button", "long", "round", "hook"] as const;
export const EYE_SIZES = ["small", "normal", "big"] as const;
export const BROW_STYLES = ["pill", "thin", "bushy", "angled", "straight"] as const;
export const MARKS = ["freckles", "mole", "wrinkles", "bags", "scar"] as const;
export const NECKS = ["scarf", "necklace", "pearls", "bowtie", "tie", "medal", "headphones"] as const;
export const BAGS = ["satchel", "pouch"] as const;
export const TOPS = [
  "tee_jacket", "tshirt", "polo", "shirt", "tank", "hoodie", "suit", "noblesse", "overalls", "sweater",
  "ba_ba", "ao_co_tau", "ao_linh", "ao_hoc_sinh", "ao_the", "ao_bong", "ao_may_o", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc", "ao_gile", "ao_toi",
  "tunic", "yem", "robe", "armour", "tu_than", "ao_dai", "short_shirt", "monk", "loincloth", "dress",
  "lab_coat", "apron", "kimono",
  // 2026-12-13: sci-fi / space stories — a padded space suit (pair with head "space_helmet" and feet "boots")
  "spacesuit",
  // 2026-12-14: a stone-age hide tunic, the king's yellow dragon robe (long bào), a mandarin's robe with a square badge
  "fur", "long_bao", "quan_phuc",
] as const;
export const BOTTOMS = ["pants", "rolled", "shorts", "shorts_striped", "quan_xa_lon", "skirt", "none"] as const;
export const FEET = ["shoes", "boots", "bare", "sandals", "clogs"] as const;
export const PROPS_LIST = ["pointer", "staff", "iron_staff", "spear", "halberd", "scroll", "sword", "bow", "hoe", "basket", "fan", "axe", "book", "lantern", "rod"] as const;

export type Build = (typeof BUILDS)[number];
export type HairStyle = (typeof HAIRS)[number];
export type PropKind = (typeof PROPS_LIST)[number];
export type HandShape = "relaxed" | "open" | "present" | "point" | "fist";
export type Hands = { r: HandShape; l: HandShape; rProp?: PropKind | null; rPropTilt?: number; lProp?: PropKind | null; lPropTilt?: number;
  /** an object carried in the hand (studio/src/puppet/vocab.json items), drawn upright */
  rItem?: string | null; lItem?: string | null };

export type Spec = {
  build: Build;
  skin?: string;
  hair: { style: HairStyle; color?: string };
  beard?: { style: (typeof BEARDS)[number]; color: string } | null;
  brows?: string;
  head?: (typeof HEADS)[number] | null;
  headColor?: string;
  glasses?: "round" | "square" | null;
  eyeColor?: string;
  earring?: "cross" | null;
  host?: boolean;
  animal?: string;
  color?: string;
  accent?: string;
  top: { kind: (typeof TOPS)[number]; main: string; shade?: string; trim?: string; under?: string };
  bottom: { kind: (typeof BOTTOMS)[number]; color: string; shade?: string };
  sleeves?: "long" | "short" | "bare";
  feet: (typeof FEET)[number];
  cape?: string | null;
  logo?: "ant" | null;
  /** always-on pink cheek dots (the fact channel mascot) */
  blush?: boolean;
  face?: (typeof FACES)[number];
  nose?: (typeof NOSES)[number];
  eyes?: (typeof EYE_SIZES)[number];
  browStyle?: (typeof BROW_STYLES)[number];
  marks?: (typeof MARKS)[number][];
  neck?: (typeof NECKS)[number] | null;
  neckColor?: string;
  bag?: (typeof BAGS)[number] | null;
  bagColor?: string;
  /** standee kit: shoe colour (default dark) */
  shoeColor?: string;
};

const INK_C = "#141212";
const INK = 6.2;
const SKIN = "#FCE7DC";
const cap = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const rotOf = (side: "r" | "l", a: number) => (side === "r" ? a : -a);
export const shadeOf = (hex: string, k = 0.82) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `#${[c(n >> 16), c((n >> 8) & 255), c(n & 255)].map((v) => v.toString(16).padStart(2, "0")).join("")}`;
};
const female = (b: Build) => b === "woman" || b === "oldwoman" || b === "girl";

// ── skeleton per build (3/4 pawn-capsule) ────────────────────────────────────
type Geo = {
  sh: number; shY: number; reach: number;
  chestW: number; waistW: number; head: number; body: number; headDy: number;
};
const GEO: Record<Build, Geo> = {
  adult:    { sh: 96, shY: 344, reach: 130, chestW: 78, waistW: 86, head: 2.1,  body: 1,    headDy: 34 },
  woman:    { sh: 88, shY: 348, reach: 122, chestW: 68, waistW: 80, head: 2.02, body: 0.97, headDy: 38 },
  big:      { sh: 112, shY: 342, reach: 138, chestW: 94, waistW: 102, head: 2.1, body: 1.04, headDy: 34 },
  thin:     { sh: 84, shY: 344, reach: 128, chestW: 64, waistW: 70, head: 2.04, body: 1,    headDy: 36 },
  fat:      { sh: 112, shY: 348, reach: 130, chestW: 94, waistW: 114, head: 2.12, body: 1,   headDy: 36 },
  old:      { sh: 92, shY: 350, reach: 124, chestW: 74, waistW: 84, head: 2.05, body: 0.95, headDy: 40 },
  oldwoman: { sh: 86, shY: 352, reach: 118, chestW: 66, waistW: 78, head: 2.0,  body: 0.92, headDy: 42 },
  girl:     { sh: 82, shY: 348, reach: 116, chestW: 62, waistW: 72, head: 2.12, body: 0.88, headDy: 34 },
  boy:      { sh: 86, shY: 348, reach: 120, chestW: 66, waistW: 74, head: 2.14, body: 0.88, headDy: 34 },
  child:    { sh: 84, shY: 352, reach: 112, chestW: 66, waistW: 74, head: 2.38, body: 0.76, headDy: 26 },
};

const BASE_Y = 590;
const WAIST_Y = 478;
const CX = 14; // 3/4 center offset (facing slightly right)

// ── floating cartoon hands (curled palm + extended finger, zero arm tube) ───
const HandPath: React.FC<{ shape: HandShape; m: number; fill: string; stroke: string; sw: number }> = ({ shape, m, fill, stroke, sw }) => {
  const f = (x: number) => x * m;
  if (shape === "point") {
    return (
      <g>
        {/* extended index finger */}
        <path d={`M ${f(-6)} -4 L ${f(-4)} -48 Q ${f(2)} -55 ${f(8)} -47 L ${f(10)} -4 Z`} fill={fill} stroke={stroke} strokeWidth={sw} {...cap} />
        {/* round palm */}
        <path d={`M ${f(-18)} -8 Q ${f(-22)} 18 ${f(0)} 22 Q ${f(20)} 20 ${f(18)} -4 Q ${f(14)} -16 ${f(-18)} -8 Z`} fill={fill} stroke={stroke} strokeWidth={sw} {...cap} />
        {/* curled thumb/fingers */}
        <path d={`M ${f(-11)} 4 Q ${f(-2)} 14 ${f(8)} 4`} fill="none" stroke={stroke} strokeWidth={sw * 0.8} {...cap} />
        <path d={`M ${f(-14)} -6 Q ${f(-6)} -14 ${f(0)} -4`} fill="none" stroke={stroke} strokeWidth={sw * 0.75} {...cap} />
      </g>
    );
  }
  if (shape === "fist") {
    return (
      <g>
        <ellipse cx={0} cy={0} rx={18} ry={17} fill={fill} stroke={stroke} strokeWidth={sw} />
        <path d={`M ${f(-10)} 3 Q 0 9 ${f(10)} 3`} fill="none" stroke={stroke} strokeWidth={sw * 0.7} {...cap} />
      </g>
    );
  }
  const sp = shape === "open" ? 1 : 0;
  return (
    <g>
      <path d={`M ${f(-16 - 2 * sp)} -6 Q ${f(-20)} 18 ${f(0)} 22 Q ${f(18 + 2 * sp)} 18 ${f(16)} -6 Q ${f(12)} -24 ${f(6)} -26 Q ${f(0)} -28 ${f(-4)} -25 Q ${f(-12)} -24 ${f(-16 - 2 * sp)} -6 Z`} fill={fill} stroke={stroke} strokeWidth={sw} {...cap} />
      <path d={`M ${f(14)} -2 Q ${f(25)} -8 ${f(22)} 4 Q ${f(18)} 10 ${f(13)} 6`} fill={fill} stroke={stroke} strokeWidth={sw} {...cap} />
      <path d={`M ${f(-6)} -14 L ${f(-6)} -4 M ${f(2)} -16 L ${f(2)} -4 M ${f(9)} -13 L ${f(9)} -4`} stroke={stroke} strokeWidth={sw * 0.65} {...cap} />
    </g>
  );
};

// ── props (attached to floating hand) ────────────────────────────────────────
type PoleDef = { from: number; to: number; w: number; col: string };
const POLES: Partial<Record<PropKind, PoleDef>> = {
  pointer: { from: -160, to: 40, w: 6.5, col: "#A9733F" },
  staff: { from: -280, to: 120, w: 9, col: "#8B5E34" },
  iron_staff: { from: -320, to: 120, w: 12, col: "#4C5560" },
  spear: { from: -340, to: 110, w: 7, col: "#8B5E34" },
  halberd: { from: -340, to: 110, w: 8, col: "#5A3E26" },
  hoe: { from: -260, to: 90, w: 8, col: "#8B5E34" },
  axe: { from: -130, to: 40, w: 9, col: "#8B5E34" },
  rod: { from: -330, to: 40, w: 5, col: "#9C7446" },
  sword: { from: -20, to: 30, w: 8, col: "#5A3E26" },
};
const Pole: React.FC<{ d: PoleDef; pass: "outline" | "fill" }> = ({ d, pass }) =>
  pass === "outline" ? (
    <line x1={0} y1={d.from} x2={0} y2={d.to} stroke={INK_C} strokeWidth={d.w + 6} strokeLinecap="round" />
  ) : (
    <line x1={0} y1={d.from} x2={0} y2={d.to} stroke={d.col} strokeWidth={d.w} strokeLinecap="round" />
  );
const Shape: React.FC<{ d: string; fill: string; pass: "outline" | "fill"; sw?: number }> = ({ d, fill, pass, sw = 6 }) =>
  pass === "outline" ? <path d={d} fill={INK_C} stroke={INK_C} strokeWidth={sw} {...cap} /> : <path d={d} fill={fill} {...cap} />;

export const Prop: React.FC<{ kind: PropKind; tilt: number; pass: "outline" | "fill" }> = ({ kind, tilt, pass }) => {
  const steel = "#B9C2CB";
  const held = (node: React.ReactNode, rot: number) => <g transform={`rotate(${rot})`}>{node}</g>;
  switch (kind) {
    case "scroll": return held(<Shape d="M -34 -11 L 34 -11 Q 45 0 34 11 L -34 11 Q -45 0 -34 -11 Z" fill="#F1E4C3" pass={pass} />, tilt + 90);
    case "book": return held(<Shape d="M -28 -20 L 28 -20 L 28 20 L -28 20 Z" fill="#7A3B2E" pass={pass} />, tilt);
    case "fan": return held(<Shape d="M 0 6 L -44 -34 Q 0 -62 44 -34 Z" fill="#E7C46A" pass={pass} />, tilt);
    case "basket":
      return held(
        <>
          <path d="M -26 0 Q 0 -44 26 0" stroke={pass === "outline" ? INK_C : "#A07A44"} strokeWidth={pass === "outline" ? 9 : 4} fill="none" />
          <Shape d="M -34 0 L 34 0 L 26 42 Q 0 50 -26 42 Z" fill="#C49A5A" pass={pass} />
        </>, tilt);
    case "lantern":
      return held(
        <>
          <line x1={0} y1={0} x2={0} y2={40} stroke={pass === "outline" ? INK_C : "#5A3E26"} strokeWidth={pass === "outline" ? 6 : 2} />
          <Shape d="M -20 40 Q -28 66 -16 90 L 16 90 Q 28 66 20 40 Z" fill="#D8352F" pass={pass} />
        </>, tilt);
    case "bow":
      return held(pass === "outline"
        ? <path d="M 0 -120 Q 70 0 0 120" stroke={INK_C} strokeWidth={14} fill="none" strokeLinecap="round" />
        : <><path d="M 0 -120 Q 70 0 0 120" stroke="#8B5E34" strokeWidth={8} fill="none" strokeLinecap="round" /><line x1={0} y1={-118} x2={0} y2={118} stroke="#EDE6D6" strokeWidth={1.6} /></>, tilt);
    default:
      break;
  }
  const pole = POLES[kind];
  let extra: React.ReactNode = null;
  if (kind === "pointer") extra = pass === "fill" && <line x1={0} y1={-160} x2={0} y2={-146} stroke="#C8352E" strokeWidth={6.5} strokeLinecap="round" />;
  if (kind === "staff") extra = <circle cx={0} cy={-280} r={pass === "outline" ? 13 : 10} fill={pass === "outline" ? INK_C : "#6E4524"} />;
  if (kind === "iron_staff") extra = pass === "fill" && [-290, -100, 90].map((y) => <line key={y} x1={-8} y1={y} x2={8} y2={y} stroke="#2F353C" strokeWidth={4} strokeLinecap="round" />);
  if (kind === "spear") extra = <Shape d="M 0 -376 L 9 -338 L -9 -338 Z" fill={steel} pass={pass} />;
  if (kind === "halberd") extra = <Shape d="M 0 -382 L 7 -340 L 26 -334 Q 24 -314 6 -312 L -7 -336 Z" fill={steel} pass={pass} />;
  if (kind === "hoe") extra = <Shape d="M -4 -272 L 40 -260 L 44 -242 L -2 -250 Z" fill="#8A9097" pass={pass} />;
  if (kind === "axe") extra = <Shape d="M 2 -132 Q 36 -144 40 -116 Q 38 -92 4 -100 Z" fill={steel} pass={pass} />;
  if (kind === "rod") extra = pass === "fill" && <path d="M 0 -330 Q 40 -250 30 -120" stroke="#5A5A5A" strokeWidth={1.6} fill="none" />;
  if (kind === "sword")
    extra = (
      <>
        <Shape d="M -5 -22 L -5 -162 L 0 -180 L 5 -162 L 5 -22 Z" fill={steel} pass={pass} />
        <Shape d="M -20 -26 L 20 -26 L 20 -16 L -20 -16 Z" fill="#C9A13B" pass={pass} />
      </>
    );
  return (
    <g transform={`rotate(${tilt})`}>
      {pole && <Pole d={pole} pass={pass} />}
      {extra}
    </g>
  );
};

// ── floating hand position computed from rig angles ──────────────────────────
const FloatingHand: React.FC<{
  side: "r" | "l"; up: number; fore: number; hand: HandShape; spec: Spec; g: Geo;
  prop?: PropKind | null; propTilt?: number; item?: string | null;
}> = ({ side, up, fore, hand, spec, g, prop, propTilt = 0, item }) => {
  const active = hand !== "relaxed" || !!prop || !!item || Math.abs(up) > 18 || Math.abs(fore) > 18;
  if (!active) return null;
  const k = side === "r" ? -1 : 1;
  const radU = (up * Math.PI) / 180;
  const radF = (fore * Math.PI) / 180;
  // Project arm rig angles into a clean floating hand coordinate around the pawn body
  const uLen = g.reach * 0.56;
  const fLen = g.reach * 0.54;
  const hx = k * (g.sh * 0.72 + Math.sin(radU) * uLen + Math.sin(radF) * fLen);
  const hy = g.shY + 26 + Math.cos(radU) * uLen + Math.cos(radF) * fLen;
  const skin = spec.skin ?? SKIN;
  const m = (side === "r" ? 1 : -1) * (hand === "present" ? -1 : 1);
  const shape: HandShape = hand === "present" ? "open" : hand;
  const tiltDeg = k * Math.max(-35, Math.min(35, (fore - 10) * 0.25));
  return (
    <g transform={`translate(${hx} ${hy}) rotate(${tiltDeg}) scale(1.42)`}>
      {item && <g transform={`rotate(${-tiltDeg}) scale(1.05)`}><HeldItem kind={item} /></g>}
      {prop && (
        <>
          <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="outline" />
          <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="fill" />
        </>
      )}
      <HandPath shape={shape} m={m} fill={skin} stroke={INK_C} sw={INK * 0.85} />
    </g>
  );
};

// ── host attached arms (for NARRATOR / host build: full blazer sleeves + hands) ──
const HostArm: React.FC<{
  side: "r" | "l"; up: number; fore: number; hand: HandShape; spec: Spec; g: Geo;
  prop?: PropKind | null; propTilt?: number;
}> = ({ side, up, fore, hand, spec, g, prop, propTilt = 0 }) => {
  const sx = side === "r" ? -g.chestW + 6 : g.chestW - 6;
  const m = (side === "r" ? 1 : -1) * (hand === "present" ? -1 : 1);
  const shape: HandShape = hand === "present" ? "open" : hand;
  const skin = spec.skin ?? SKIN;
  const cloth = spec.top.main;
  const W = 28;
  const U = 72, F = 66;
  return (
    <g transform={`translate(${sx} ${g.shY + 14}) rotate(${rotOf(side, up)})`}>
      <line x1={0} y1={0} x2={0} y2={U} stroke={INK_C} strokeWidth={W + 2 * INK} {...cap} />
      <line x1={0} y1={0} x2={0} y2={U} stroke={cloth} strokeWidth={W} {...cap} />
      <g transform={`translate(0 ${U}) rotate(${rotOf(side, fore - up)})`}>
        <line x1={0} y1={0} x2={0} y2={F} stroke={INK_C} strokeWidth={W - 2 + 2 * INK} {...cap} />
        <line x1={0} y1={0} x2={0} y2={F} stroke={cloth} strokeWidth={W - 2} {...cap} />
        {prop && (
          <>
            <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="outline" />
            <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="fill" />
          </>
        )}
        <g transform={`translate(0 ${F + 4}) rotate(180) scale(1.18)`}>
          <HandPath shape={shape} m={m} fill={skin} stroke={INK_C} sw={INK * 0.8} />
        </g>
      </g>
    </g>
  );
};

// ── unified 3/4 pawn-capsule body (upper + lower garment inside one clean pillar) ──
export const Ant: React.FC<{ x: number; y: number }> = ({ x, y }) => (
  <g transform={`translate(${x} ${y})`} stroke="#4A0D0D" strokeWidth={1.8} strokeLinecap="round" fill="#C62F2A">
    {[-1, 1].map((k) => (
      <g key={k} fill="none">
        <path d={`M ${k * 2} -14 Q ${k * 6} -22 ${k * 11} -22`} />
        <path d={`M ${k * 4} -3 L ${k * 13} -9`} /><path d={`M ${k * 4} 2 L ${k * 14} 3`} /><path d={`M ${k * 4} 7 L ${k * 12} 14`} />
      </g>
    ))}
    <ellipse cx={0} cy={-10} rx={4.6} ry={4.2} /><ellipse cx={0} cy={0} rx={4} ry={5.2} /><ellipse cx={0} cy={13} rx={6.2} ry={8.4} />
  </g>
);

const PawnBody: React.FC<{ spec: Spec; g: Geo; pose: Pose }> = ({ spec, g, pose }) => {
  const t = spec.top, ink = INK_C, skin = spec.skin ?? SKIN;
  const shade = t.shade ?? shadeOf(t.main, 0.84);
  const trim = t.trim ?? shadeOf(t.main, 0.68);
  const under = t.under ?? "#F5F1E8";
  const cw = g.chestW, wb = g.waistW;
  const cx = spec.host ? 0 : CX;
  const topY = g.shY - 22; // dome apex under the chin
  const shY = g.shY + 28;  // shoulder curve end
  const waistY = WAIST_Y;
  const botY = BASE_Y;
  const b = spec.bottom;
  const fem = female(spec.build);
  const longGarment = ["robe", "monk", "dress", "ao_the", "ao_bong", "ao_dai", "tu_than", "kimono"].includes(t.kind) || b.kind === "none";
  const isSkirt = b.kind === "skirt";
  const flare = longGarment || isSkirt ? 10 : 0;

  // One smooth arched capsule path from top dome to bottom hem
  const capsuleD = `M ${-cw} ${shY} Q ${-cw} ${topY} 0 ${topY} Q ${cw} ${topY} ${cw} ${shY} L ${wb + flare} ${botY} Q 0 ${botY + 12} ${-wb - flare} ${botY} Z`;
  const lowerD = `M ${-wb} ${waistY} Q 0 ${waistY + 6} ${wb} ${waistY} L ${wb + flare} ${botY} Q 0 ${botY + 12} ${-wb - flare} ${botY} Z`;
  const isBareBottom = b.kind === "shorts" || b.kind === "shorts_striped" || b.kind === "quan_xa_lon" || b.kind === "rolled";
  const bottomCol = b.kind === "none" ? t.main : b.color;
  const walkSwing = (pose.rt - pose.lt) * 0.14;

  // Clip path so all inner seams/pockets/shading stay cleanly inside the capsule
  const clipId = `vv-cap-${spec.build}-${cw}`;

  return (
    <g strokeLinejoin="round" transform={`rotate(${walkSwing} 0 ${botY})`}>
      <defs>
        <clipPath id={clipId}><path d={capsuleD} /></clipPath>
      </defs>
      {/* Base upper fill */}
      <path d={capsuleD} fill={t.kind === "tee_jacket" || t.kind === "suit" || t.kind === "noblesse" || t.kind === "overalls" || t.kind === "lab_coat" ? under : t.kind === "yem" || t.kind === "loincloth" ? skin : t.main} />

      <g clipPath={`url(#${clipId})`}>
        {/* Lower garment block inside capsule */}
        {!longGarment && (
          <g>
            <path d={lowerD} fill={isBareBottom ? skin : bottomCol} />
            {isBareBottom && (
              <path d={`M ${-wb - 2} ${waistY} L ${wb + 2} ${waistY} L ${wb + 4} ${waistY + 62} L ${-wb - 4} ${waistY + 62} Z`} fill={bottomCol} stroke={ink} strokeWidth={INK * 0.7} />
            )}
            {b.kind === "shorts_striped" && <line x1={-wb + 12} y1={waistY} x2={-wb + 12} y2={waistY + 62} stroke="#FFFFFF" strokeWidth={5} />}
            {isSkirt && [-1, 0, 1].map((i) => <line key={i} x1={CX + i * 26} y1={waistY + 6} x2={CX + i * 32} y2={botY} stroke={shadeOf(bottomCol, 0.72)} strokeWidth={3.5} />)}
            {/* Subtle center split on pants */}
            {b.kind === "pants" && <line x1={CX - 4} y1={waistY + 34} x2={CX - 4} y2={botY} stroke={ink} strokeWidth={INK * 0.65} {...cap} />}
            {/* Horizontal waist seam */}
            <path d={`M ${-wb - 4} ${waistY} Q ${CX} ${waistY + 7} ${wb + 4} ${waistY}`} fill="none" stroke={ink} strokeWidth={INK * 0.8} />
          </g>
        )}

        {/* Top details (3/4 shifted to CX) */}
        {(t.kind === "tee_jacket" || t.kind === "suit" || t.kind === "noblesse") && (
          <>
            <path d={`M ${-cw - 4} ${topY} L ${cx - 18} ${topY + 14} L ${cx - 18} ${waistY + 18} L ${-wb - 4} ${waistY + 18} Z`} fill={t.main} stroke={ink} strokeWidth={INK * 0.75} />
            <path d={`M ${cw + 4} ${topY} L ${cx + 18} ${topY + 14} L ${cx + 18} ${waistY + 18} L ${wb + 4} ${waistY + 18} Z`} fill={t.main} stroke={ink} strokeWidth={INK * 0.75} />
            <path d={`M ${cx - 18} ${topY + 16} L ${cx - 28} ${topY + 46} L ${cx - 18} ${topY + 52} M ${cx + 18} ${topY + 16} L ${cx + 28} ${topY + 46} L ${cx + 18} ${topY + 52}`} fill={shade} stroke={ink} strokeWidth={3.2} />
            {t.kind === "suit" && <path d={`M ${cx - 5} ${topY + 24} L ${cx + 5} ${topY + 24} L ${cx + 7} ${topY + 94} L ${cx} ${topY + 108} L ${cx - 7} ${topY + 94} Z`} fill={trim} stroke={ink} strokeWidth={3} />}
            {t.kind === "noblesse" && (
              <>
                {/* dress shirt collar + ruffled cravat */}
                <path d={`M ${cx - 18} ${topY + 8} L ${cx - 6} ${topY + 30} L ${cx + 6} ${topY + 30} L ${cx + 18} ${topY + 8}`} fill={under} stroke={ink} strokeWidth={2.8} />
                <path d={`M ${cx - 7} ${topY + 20} L ${cx + 7} ${topY + 20} L ${cx + 18} ${topY + 80} Q ${cx} ${topY + 92} ${cx - 18} ${topY + 80} Z`} fill={trim} stroke={ink} strokeWidth={3.2} />
                <path d={`M ${cx - 7} ${topY + 20} Q ${cx} ${topY + 28} ${cx + 7} ${topY + 20} M ${cx - 4} ${topY + 42} L ${cx - 7} ${topY + 78} M ${cx + 4} ${topY + 42} L ${cx + 7} ${topY + 78}`} fill="none" stroke={ink} strokeWidth={2.2} {...cap} />
              </>
            )}
            {spec.logo === "ant" && <Ant x={cx} y={topY + 80} />}
          </>
        )}

        {(t.kind === "shirt" || t.kind === "polo" || t.kind === "ao_hoc_sinh" || t.kind === "ao_so_mi_hoa" || t.kind === "ba_ba" || t.kind === "short_shirt") && (
          <>
            {/* 3/4 placket + pocket + classic collar */}
            <path d={`M ${CX - 2} ${topY + 16} L ${CX - 2} ${waistY}`} stroke={ink} strokeWidth={INK * 0.65} {...cap} />
            <path d={`M ${CX - 24} ${topY + 8} L ${CX - 12} ${topY + 34} L ${CX - 2} ${topY + 18} L ${CX + 10} ${topY + 32} L ${CX + 20} ${topY + 8}`} fill={t.main} stroke={ink} strokeWidth={INK * 0.65} />
            <rect x={-cw * 0.56} y={topY + 58} width={34} height={10} rx={2} fill={shade} stroke={ink} strokeWidth={3.6} />
            {t.kind === "ao_hoc_sinh" && <path d={`M ${CX - 22} ${topY + 16} L ${CX} ${topY + 48} L ${CX + 22} ${topY + 16} L ${CX + 6} ${topY + 94} L ${CX} ${topY + 48} L ${CX - 6} ${topY + 94} Z`} fill="#D8352F" stroke={ink} strokeWidth={3} />}
            {t.kind === "ao_so_mi_hoa" && [[-32, 86], [34, 92], [-20, 124]].map(([dx, dy = 0], idx) => <circle key={idx} cx={dx} cy={topY + dy} r={8} fill={trim} stroke={ink} strokeWidth={2.4} />)}
          </>
        )}

        {t.kind === "ao_co_tau" && (
          <>
            <path d={`M ${CX - 18} ${topY + 6} L ${CX - 18} ${topY + 26} Q ${CX} ${topY + 34} ${CX + 18} ${topY + 26} L ${CX + 18} ${topY + 6}`} fill={t.main} stroke={ink} strokeWidth={INK * 0.65} />
            <line x1={CX} y1={topY + 32} x2={CX} y2={waistY} stroke={ink} strokeWidth={INK * 0.65} />
          </>
        )}

        {(t.kind === "tshirt" || t.kind === "tank" || t.kind === "ao_may_o" || t.kind === "hoodie" || t.kind === "sweater" || t.kind === "ao_the_thao" || t.kind === "ao_the_duc" || t.kind === "ao_gile" || t.kind === "ao_toi") && (
          <>
            <path d={`M ${CX - 24} ${topY + 10} Q ${CX} ${topY + 30} ${CX + 24} ${topY + 10}`} fill={t.kind === "ao_gile" ? under : "none"} stroke={ink} strokeWidth={INK * 0.7} {...cap} />
            {t.kind === "hoodie" && <rect x={CX - 34} y={waistY - 46} width={68} height={36} rx={8} fill={shade} stroke={ink} strokeWidth={3.4} />}
            {t.kind === "ao_the_thao" && <text x={CX} y={topY + 98} textAnchor="middle" fontSize={44} fontWeight={900} fill={trim} stroke={ink} strokeWidth={2.4} fontFamily="sans-serif">10</text>}
            {spec.logo === "ant" && <Ant x={CX} y={topY + 80} />}
          </>
        )}

        {t.kind === "overalls" && (
          <>
            <path d={`M ${-cw * 0.62} ${topY + 40} L ${cw * 0.62} ${topY + 40} L ${wb + 4} ${waistY + 40} L ${-wb - 4} ${waistY + 40} Z`} fill={t.main} stroke={ink} strokeWidth={INK * 0.7} />
            <rect x={CX - 22} y={topY + 62} width={44} height={34} rx={5} fill={shade} stroke={ink} strokeWidth={3} />
          </>
        )}

        {t.kind === "yem" && (
          <path d={`M ${CX - 20} ${topY + 12} L ${-wb * 0.7} ${topY + 64} L ${-wb * 0.6} ${waistY} L ${wb * 0.7} ${waistY} L ${wb * 0.75} ${topY + 64} L ${CX + 20} ${topY + 12} Z`} fill={t.main} stroke={ink} strokeWidth={INK * 0.7} />
        )}

        {t.kind === "armour" && (
          <>
            {[0, 1, 2].map((i) => <path key={i} d={`M ${-cw} ${topY + 44 + i * 32} Q ${CX} ${topY + 56 + i * 32} ${cw} ${topY + 44 + i * 32}`} fill="none" stroke={trim} strokeWidth={4} />)}
            <rect x={-wb - 2} y={waistY - 18} width={2 * wb + 4} height={18} fill={trim} stroke={ink} strokeWidth={INK * 0.7} />
            <circle cx={CX} cy={waistY - 9} r={8} fill="#C9A13B" stroke={ink} strokeWidth={2.4} />
          </>
        )}

        {(t.kind === "tunic" || t.kind === "robe" || t.kind === "monk" || t.kind === "tu_than" || t.kind === "ao_dai" || t.kind === "dress" || t.kind === "ao_the" || t.kind === "ao_bong") && (
          <>
            <path d={`M ${CX - 20} ${topY + 10} L ${CX + 24} ${topY + 72}`} stroke={trim} strokeWidth={8} {...cap} />
            <path d={`M ${CX - 20} ${topY + 10} L ${CX + 24} ${topY + 72}`} stroke={ink} strokeWidth={3} {...cap} />
            {t.kind === "tu_than" && <path d={`M ${CX - 14} ${topY + 24} L ${CX - 8} ${botY} L ${CX + 14} ${botY} L ${CX + 10} ${topY + 24} Z`} fill={under} stroke={ink} strokeWidth={INK * 0.65} />}
            <path d={`M ${-wb - 4} ${waistY - 16} Q ${CX} ${waistY - 6} ${wb + 4} ${waistY - 16} L ${wb + 4} ${waistY + 2} Q ${CX} ${waistY + 12} ${-wb - 4} ${waistY + 2} Z`} fill={t.under ?? trim} stroke={ink} strokeWidth={INK * 0.7} />
            {fem && isSkirt && <path d={`M ${-wb - 14} ${waistY + 10} L ${-wb - 14} ${botY} L ${wb + 14} ${botY} L ${wb + 14} ${waistY + 10} Z`} fill={bottomCol} stroke={ink} strokeWidth={INK * 0.7} />}
          </>
        )}

        {t.kind === "lab_coat" && (
          // áo blouse: long white coat open over the shirt, notched lapels, a breast pocket with a pen, side pockets
          <>
            <path d={`M ${-cw - 4} ${topY} L ${CX - 16} ${topY + 14} L ${CX - 16} ${botY + 10} L ${-wb - flare - 6} ${botY + 10} Z`} fill={t.main} stroke={ink} strokeWidth={INK * 0.75} />
            <path d={`M ${cw + 4} ${topY} L ${CX + 16} ${topY + 14} L ${CX + 16} ${botY + 10} L ${wb + flare + 6} ${botY + 10} Z`} fill={t.main} stroke={ink} strokeWidth={INK * 0.75} />
            <path d={`M ${CX - 16} ${topY + 16} L ${CX - 30} ${topY + 52} L ${CX - 16} ${topY + 60} M ${CX + 16} ${topY + 16} L ${CX + 30} ${topY + 52} L ${CX + 16} ${topY + 60}`} fill={shade} stroke={ink} strokeWidth={3} />
            <rect x={CX + 26} y={topY + 70} width={30} height={26} rx={3} fill={shade} stroke={ink} strokeWidth={2.6} />
            <path d={`M ${CX + 34} ${topY + 62} L ${CX + 34} ${topY + 82}`} stroke={trim === shadeOf(t.main, 0.68) ? "#2C4E7A" : trim} strokeWidth={5} strokeLinecap="round" />
            {[-1, 1].map((k) => <path key={k} d={`M ${CX + k * 52 - 18} ${waistY + 20} L ${CX + k * 52 + 18} ${waistY + 20}`} stroke={ink} strokeWidth={2.6} strokeLinecap="round" />)}
            {[0, 1, 2].map((i) => <circle key={i} cx={CX - 24} cy={topY + 82 + i * 38} r={3.6} fill={shade} stroke={ink} strokeWidth={1.8} />)}
          </>
        )}

        {t.kind === "spacesuit" && (
          // bộ đồ phi hành gia: a neck ring for the helmet, a chest control box, a belt with a buckle, a mission patch
          <>
            <path d={`M ${CX - 44} ${topY + 4} Q ${CX} ${topY + 26} ${CX + 44} ${topY + 4}`} fill="none" stroke={ink} strokeWidth={16} strokeLinecap="round" />
            <path d={`M ${CX - 44} ${topY + 4} Q ${CX} ${topY + 26} ${CX + 44} ${topY + 4}`} fill="none" stroke={trim} strokeWidth={9} strokeLinecap="round" />
            <rect x={CX - 30} y={topY + 56} width={60} height={42} rx={6} fill={t.under ?? "#D9DDE2"} stroke={ink} strokeWidth={3} />
            {["#C8352E", "#F2C94C", "#4CC26A"].map((c, i) => <circle key={c} cx={CX - 16 + i * 16} cy={topY + 77} r={5} fill={c} stroke={ink} strokeWidth={1.8} />)}
            <circle cx={CX + 52} cy={topY + 40} r={13} fill="#2E5EAA" stroke={ink} strokeWidth={2.6} />
            <path d={`M ${-wb - 2} ${waistY - 8} L ${wb + 2} ${waistY - 8}`} stroke={ink} strokeWidth={15} strokeLinecap="round" />
            <path d={`M ${-wb - 2} ${waistY - 8} L ${wb + 2} ${waistY - 8}`} stroke={trim} strokeWidth={9} strokeLinecap="round" />
            <rect x={CX - 12} y={waistY - 18} width={24} height={20} rx={4} fill={shade} stroke={ink} strokeWidth={2.4} />
          </>
        )}

        {t.kind === "apron" && (
          // tạp dề: a bib apron over a plain shirt, neck strap, a waist tie and a big front pocket
          <>
            <path d={`M ${CX - 24} ${topY + 10} Q ${CX} ${topY + 28} ${CX + 24} ${topY + 10}`} fill="none" stroke={ink} strokeWidth={INK * 0.6} {...cap} />
            <path d={`M ${CX - 30} ${topY + 34} L ${CX + 34} ${topY + 34} L ${CX + 38} ${waistY - 4} L ${wb + 2} ${waistY + 4} L ${wb - 4} ${botY - 8} Q ${CX} ${botY} ${-wb + 4} ${botY - 8} L ${-wb - 2} ${waistY + 4} L ${CX - 34} ${waistY - 4} Z`}
              fill={t.trim ?? "#F4F1EA"} stroke={ink} strokeWidth={INK * 0.7} />
            <path d={`M ${CX - 28} ${topY + 36} L ${CX - 22} ${topY + 6} M ${CX + 32} ${topY + 36} L ${CX + 22} ${topY + 6}`} stroke={ink} strokeWidth={3} />
            <rect x={CX - 30} y={waistY + 24} width={64} height={40} rx={6} fill={shadeOf(t.trim ?? "#F4F1EA", 0.9)} stroke={ink} strokeWidth={2.8} />
            <path d={`M ${-wb - 2} ${waistY + 2} L ${wb + 2} ${waistY + 2}`} stroke={shadeOf(t.trim ?? "#F4F1EA", 0.7)} strokeWidth={6} />
          </>
        )}

        {t.kind === "kimono" && (
          // kimono / yukata: deep crossed collar with a contrast lining, a wide obi belt with a cord
          <>
            <path d={`M ${CX - 26} ${topY + 6} L ${CX + 30} ${waistY - 20} L ${CX + 16} ${waistY - 20} L ${CX - 34} ${topY + 18} Z`} fill={under} stroke={ink} strokeWidth={INK * 0.6} />
            <path d={`M ${CX + 26} ${topY + 6} L ${CX - 4} ${topY + 58}`} stroke={ink} strokeWidth={INK * 0.6} {...cap} />
            <path d={`M ${-wb - 4} ${waistY - 30} Q ${CX} ${waistY - 20} ${wb + 4} ${waistY - 30} L ${wb + 4} ${waistY + 10} Q ${CX} ${waistY + 20} ${-wb - 4} ${waistY + 10} Z`} fill={trim} stroke={ink} strokeWidth={INK * 0.7} />
            <path d={`M ${-wb - 4} ${waistY - 10} Q ${CX} ${waistY} ${wb + 4} ${waistY - 10}`} stroke={shadeOf(trim, 1.5)} strokeWidth={4} fill="none" />
            {[[-40, 90], [30, 140], [-10, 190]].map(([dx = 0, dy = 0], i) => <circle key={i} cx={CX + dx} cy={topY + dy} r={7} fill="none" stroke={shade} strokeWidth={3} />)}
          </>
        )}

        {/* Subtle cel-shadow band on left/back edge */}
        <path d={`M ${-cw + 6} ${shY} L ${-wb - flare + 6} ${botY}`} stroke="#000000" strokeOpacity={0.08} strokeWidth={18} />
      </g>

      {/* Outer crisp black outline of the capsule */}
      <path d={capsuleD} fill="none" stroke={ink} strokeWidth={INK} />
    </g>
  );
};

const Cape: React.FC<{ color: string; g: Geo }> = ({ color, g }) => (
  <g strokeLinejoin="round">
    <path d={`M ${-g.chestW + 6} ${g.shY} Q ${-g.chestW - 36} 430 ${-g.chestW - 26} 560 Q 0 578 ${g.chestW + 24} 560 Q ${g.chestW + 32} 430 ${g.chestW - 6} ${g.shY} Z`} fill={color} stroke={INK_C} strokeWidth={INK} />
  </g>
);

// ── faces (thick-ringed eyes with white highlight, thick pill brows, minimal/hidden neutral mouth) ──
export type EyeKind = "dot" | "wide" | "smileClosed" | "sadClosed" | "squint" | "half" | "narrow" | "heart" | "spiral" | "up" | "side" | "flat";
export type MouthKind = "none" | "smile" | "bigSmile" | "laugh" | "grin" | "flat" | "frown" | "o" | "wail" | "smirk" | "wavy" | "teeth" | "small" | "tongue" | "pout";
export type Extra = "blush" | "sweat" | "tears" | "vein" | "tearsBig" | "shine" | "zzz" | "lines";

export const EXPR: Record<Expr, { eye: EyeKind; tilt: number; lift: number; mouth: MouthKind; extra?: Extra[] }> = {
  neutral: { eye: "dot", tilt: 0, lift: 0, mouth: "none" },
  happy: { eye: "smileClosed", tilt: -1, lift: 0, mouth: "smile" },
  joy: { eye: "smileClosed", tilt: -1, lift: -2, mouth: "bigSmile", extra: ["blush"] },
  laugh: { eye: "squint", tilt: 2, lift: -3, mouth: "laugh", extra: ["blush"] },
  grin: { eye: "dot", tilt: -2, lift: 0, mouth: "grin" },
  smug: { eye: "half", tilt: -4, lift: 0, mouth: "smirk" },
  sly: { eye: "narrow", tilt: -6, lift: 0, mouth: "smirk" },
  love: { eye: "heart", tilt: 2, lift: -2, mouth: "bigSmile", extra: ["blush"] },
  proud: { eye: "smileClosed", tilt: -3, lift: -2, mouth: "smile", extra: ["shine"] },
  surprised: { eye: "wide", tilt: 0, lift: -6, mouth: "bigSmile" },
  sad: { eye: "dot", tilt: 8, lift: 0, mouth: "none" },
  cry: { eye: "sadClosed", tilt: 9, lift: 0, mouth: "frown", extra: ["tears"] },
  wail: { eye: "squint", tilt: 10, lift: 0, mouth: "wail", extra: ["tearsBig"] },
  worried: { eye: "dot", tilt: 9, lift: -2, mouth: "none", extra: ["sweat"] },
  tired: { eye: "half", tilt: 4, lift: 2, mouth: "none", extra: ["lines"] },
  sleepy: { eye: "sadClosed", tilt: 3, lift: 2, mouth: "small", extra: ["zzz"] },
  pain: { eye: "squint", tilt: 9, lift: 0, mouth: "teeth", extra: ["sweat"] },
  dizzy: { eye: "spiral", tilt: 5, lift: 0, mouth: "wavy" },
  angry: { eye: "dot", tilt: -10, lift: 0, mouth: "none" },
  furious: { eye: "narrow", tilt: -13, lift: 2, mouth: "teeth", extra: ["vein"] },
  determined: { eye: "dot", tilt: -8, lift: 0, mouth: "none" },
  disgusted: { eye: "narrow", tilt: -4, lift: 0, mouth: "tongue" },
  shocked: { eye: "wide", tilt: 0, lift: -6, mouth: "o" },
  scared: { eye: "wide", tilt: 8, lift: -6, mouth: "o", extra: ["sweat"] },
  confused: { eye: "side", tilt: 4, lift: -2, mouth: "none" },
  thinking: { eye: "up", tilt: 3, lift: -2, mouth: "none" },
  embarrassed: { eye: "sadClosed", tilt: 6, lift: 0, mouth: "wavy", extra: ["blush", "sweat"] },
  deadpan: { eye: "flat", tilt: 0, lift: 0, mouth: "none" },
  whisper: { eye: "side", tilt: 0, lift: 0, mouth: "small" },
};

const Eye: React.FC<{ x: number; k: number; kind: EyeKind; skin: string; fem: boolean; far?: boolean; eyeColor?: string }> = ({ x, k, kind, skin, fem, far, eyeColor }) => {
  const ink = INK_C;
  const sx = far ? 0.85 : 1;
  const s = { stroke: ink, strokeWidth: 3.8, fill: "none", ...cap };
  const lash = fem && <path d={`M ${x + k * 8 * sx} 73 L ${x + k * 13 * sx} 70`} stroke={ink} strokeWidth={2.4} {...cap} />;
  // signature eye: thick black ring with crisp white highlight center (or colored iris when eyeColor is set)
  const ringEye = (dx: number, dy: number, rx = 8.4 * sx, ry = 8.4) => (
    <g>
      <ellipse cx={x} cy={78} rx={rx} ry={ry} fill={eyeColor ? "#FFFFFF" : ink} stroke={ink} strokeWidth={eyeColor ? 2.8 : 0} />
      {eyeColor ? (
        <>
          <ellipse cx={x + dx * 0.5} cy={78.5 + dy * 0.5} rx={rx * 0.68} ry={ry * 0.72} fill={eyeColor} stroke={ink} strokeWidth={1.6} />
          <circle cx={x + dx * 0.5 + 1.8} cy={78.5 + dy * 0.5 - 2} r={rx * 0.25} fill="#FFFFFF" />
        </>
      ) : (
        <ellipse cx={x + dx * 0.5} cy={78.5 + dy * 0.5} rx={rx * 0.48} ry={ry * 0.54} fill="#FFFFFF" />
      )}
      {lash}
    </g>
  );
  switch (kind) {
    case "smileClosed": return <path d={`M ${x - 8 * sx} 79 Q ${x} 70 ${x + 8 * sx} 79`} {...s} />;
    case "sadClosed": return <g><path d={`M ${x - 8 * sx} 76 Q ${x} 82 ${x + 8 * sx} 76`} {...s} />{lash}</g>;
    case "squint": return <path d={`M ${x + k * 8 * sx} 72 L ${x - k * 4 * sx} 78 L ${x + k * 8 * sx} 84`} {...s} />;
    case "flat": return <path d={`M ${x - 7 * sx} 79 L ${x + 7 * sx} 79`} {...s} />;
    case "wide": return (
      <g>
        <ellipse cx={x} cy={78} rx={9.6 * sx} ry={10.2} fill="#FFFFFF" stroke={ink} strokeWidth={3.4} />
        <circle cx={x} cy={78} r={3.6} fill={ink} />
      </g>
    );
    case "half":
    case "narrow": {
      const lid = kind === "narrow" ? 78.5 : 76.5;
      return (
        <g>
          {ringEye(0, 1)}
          <path d={`M ${x - 10} ${lid} L ${x + 10} ${lid} L ${x + 10} 66 L ${x - 10} 66 Z`} fill={skin} />
          <path d={`M ${x + k * 9 * sx} ${lid - (kind === "narrow" ? 1.5 : 0)} L ${x - k * 9 * sx} ${lid + (kind === "narrow" ? 1.5 : 0)}`} stroke={ink} strokeWidth={3.8} {...cap} />
        </g>
      );
    }
    case "heart": return <path d={`M ${x} 86 L ${x - 8 * sx} 77 Q ${x - 10 * sx} 69 ${x - 3 * sx} 70 Q ${x} 71 ${x} 75 Q ${x} 71 ${x + 3 * sx} 70 Q ${x + 10 * sx} 69 ${x + 8 * sx} 77 Z`} fill="#E0434B" stroke={ink} strokeWidth={2} />;
    case "spiral": return <path d={`M ${x} 79 m -1 0 a 1 1 0 0 1 2 0 a 3 3 0 0 1 -5 0 a 5 5 0 0 1 9 0 a 7 7 0 0 1 -13 0`} {...s} strokeWidth={2.4} />;
    case "up": return ringEye(0.8, -2.5);
    case "side": return ringEye(2.5, 0);
    default: return ringEye(0, 0);
  }
};

const Brow: React.FC<{ x: number; k: number; tilt: number; lift: number; color: string; thick: number; far?: boolean; style?: (typeof BROW_STYLES)[number] }> = ({ x, k, tilt: tilt0, lift, color, thick: thick0, far, style = "pill" }) => {
  const sx = far ? 0.85 : 1;
  const thick = style === "thin" ? thick0 * 0.6 : style === "bushy" ? thick0 * 1.4 : thick0;
  const tilt = tilt0 + (style === "angled" ? 5 : 0);
  const inner = x - k * (style === "bushy" ? 11 : 10) * sx, outer = x + k * (style === "bushy" ? 12 : 10) * sx;
  const yi = 61 + lift - tilt * 0.8 - (style === "straight" ? 1 : 0), yo = 62 + lift + tilt * 0.25 - (style === "straight" ? 1 : 0);
  const col = color === "#221919" || color === "#1E1A1A" ? "#262428" : color;
  return (
    <g>
      <path d={`M ${outer} ${yo} Q ${(inner + outer) / 2} ${Math.min(yi, yo) - 2} ${inner} ${yi}`} stroke={INK_C} strokeWidth={thick + 2} fill="none" {...cap} />
      <path d={`M ${outer} ${yo} Q ${(inner + outer) / 2} ${Math.min(yi, yo) - 2} ${inner} ${yi}`} stroke={col} strokeWidth={thick - 1.5} fill="none" {...cap} />
    </g>
  );
};

export const talkMouth = (kind: MouthKind, speaking?: boolean, t = 0): MouthKind => {
  if (!speaking) return kind;
  const open = Math.sin(t * 14) > 0.05;
  if (!open) return kind === "none" ? "flat" : kind;
  if (kind === "none" || kind === "flat" || kind === "smile" || kind === "smirk" || kind === "pout") return "small";
  if (kind === "frown" || kind === "wavy") return "o";
  return kind;
};

export const MouthShape: React.FC<{ kind: MouthKind }> = ({ kind }) => {
  if (kind === "none") return null;
  const ink = INK_C, red = "#8E2F2B";
  const s = { stroke: ink, strokeWidth: 3.2, ...cap };
  const mx = 10; // slight 3/4 shift
  switch (kind) {
    case "bigSmile":
      return (
        <g transform={`translate(${mx} 0)`}>
          <path d="M -12 102 Q 0 105 12 102 Q 9 117 0 117 Q -9 117 -12 102 Z" fill={red} {...s} />
          <path d="M -9 104 Q 0 107 9 104 L 8 107 Q 0 109 -8 107 Z" fill="#fff" />
        </g>
      );
    case "laugh":
      return (
        <g transform={`translate(${mx} 0)`}>
          <path d="M -14 100 Q 0 104 14 100 Q 11 122 0 122 Q -11 122 -14 100 Z" fill={red} {...s} />
          <path d="M -8 115 Q 0 110 8 115 Q 4 120 0 120 Q -4 120 -8 115 Z" fill="#E07A7F" />
          <path d="M -11 102 Q 0 105 11 102 L 10 106 Q 0 108 -10 106 Z" fill="#fff" />
        </g>
      );
    case "grin":
      return (
        <g transform={`translate(${mx} 0)`}>
          <path d="M -13 102 Q 0 107 13 102 Q 10 114 0 114 Q -10 114 -13 102 Z" fill="#fff" {...s} />
          <path d="M -11 107 Q 0 110 11 107" stroke={ink} strokeWidth={1.6} fill="none" />
        </g>
      );
    case "teeth":
      return (
        <g transform={`translate(${mx} 0)`}>
          <path d="M -12 102 L 12 102 L 10 112 L -10 112 Z" fill="#fff" {...s} />
          <path d="M -11 107 L 11 107 M -4 102 L -4 112 M 4 102 L 4 112" stroke={ink} strokeWidth={1.5} />
        </g>
      );
    case "flat": return <path d={`M ${mx - 7} 106 L ${mx + 7} 106`} fill="none" {...s} />;
    case "frown": return <path d={`M ${mx - 8} 109 Q ${mx} 103 ${mx + 8} 109`} fill="none" {...s} />;
    case "o": return <ellipse cx={mx} cy={106} rx={6} ry={7.2} fill={red} {...s} />;
    case "small": return <ellipse cx={mx} cy={106} rx={3.4} ry={4} fill={red} {...s} strokeWidth={2.5} />;
    case "wail":
      return (
        <g transform={`translate(${mx} 0)`}>
          <path d="M -13 113 Q 0 96 13 113 Q 0 125 -13 113 Z" fill={red} {...s} />
          <path d="M -6 118 Q 0 114 6 118" stroke="#E07A7F" strokeWidth={3.5} fill="none" {...cap} />
        </g>
      );
    case "smirk": return <path d={`M ${mx - 7} 106 Q ${mx + 2} 108 ${mx + 9} 101`} fill="none" {...s} />;
    case "wavy": return <path d={`M ${mx - 9} 106 Q ${mx - 4} 103 ${mx} 106 Q ${mx + 4} 109 ${mx + 9} 105`} fill="none" {...s} />;
    case "tongue":
      return (
        <g transform={`translate(${mx} 0)`}>
          <path d="M -8 105 Q 0 101 8 105" fill="none" {...s} />
          <path d="M -4 105 Q -4 114 2 114 Q 6 114 5 105 Z" fill="#E07A7F" stroke={ink} strokeWidth={2.2} />
        </g>
      );
    case "pout": return <path d={`M ${mx - 5} 106 Q ${mx} 103 ${mx + 5} 106 Q ${mx} 109 ${mx - 5} 106 Z`} fill={red} {...s} strokeWidth={2.4} />;
    default: return <path d={`M ${mx - 8} 103 Q ${mx} 109 ${mx + 8} 103`} fill="none" {...s} />;
  }
};

const Extras: React.FC<{ list: Extra[] }> = ({ list }) => (
  <>
    {list.includes("sweat") && (
      <g>
        <path d="M -22 92 Q -28 101 -22 108" fill="none" stroke={INK_C} strokeWidth={2.8} {...cap} />
        <path d="M -16 112 Q -20 118 -16 122" fill="none" stroke={INK_C} strokeWidth={2.6} {...cap} />
      </g>
    )}
    {list.includes("tears") && (
      <>
        <path d="M -8 87 Q -4 102 -8 112" stroke="#86CDF2" strokeWidth={4.5} fill="none" {...cap} />
        <path d="M 27 87 Q 30 102 27 112" stroke="#86CDF2" strokeWidth={4} fill="none" {...cap} />
      </>
    )}
    {list.includes("tearsBig") && (
      <>
        <path d="M -10 86 Q -2 108 -6 126" stroke="#86CDF2" strokeWidth={7} fill="none" {...cap} />
        <path d="M 26 86 Q 32 108 29 126" stroke="#86CDF2" strokeWidth={6} fill="none" {...cap} />
      </>
    )}
    {list.includes("vein") && <path d="M -26 30 L -18 38 M -18 30 L -26 38 M -22 26 L -22 42 M -30 34 L -14 34" stroke="#D8352F" strokeWidth={3.2} strokeLinecap="round" />}
    {list.includes("shine") && <path d="M 48 20 L 52 30 L 62 34 L 52 38 L 48 48 L 44 38 L 34 34 L 44 30 Z" fill="#FFE07A" stroke={INK_C} strokeWidth={1.6} />}
    {list.includes("zzz") && <text x={42} y={30} fontSize={22} fontWeight={700} fill="#5A6B8C">z z</text>}
    {list.includes("lines") && <path d="M -20 90 L -10 92 M 22 92 L 32 90" stroke="#B99E8C" strokeWidth={2.4} strokeLinecap="round" />}
  </>
);

// ── head: 3/4 silhouette (left ear merged into head contour, no right ear) ────
const Nose: React.FC<{ kind: (typeof NOSES)[number]; skin: string }> = ({ kind, skin }) => {
  const st = { fill: "none", stroke: INK_C, strokeWidth: 2.6, ...cap };
  switch (kind) {
    case "button": return <path d="M 14 93 Q 20 98 25 92" {...st} />;
    case "long": return <path d="M 19 78 Q 28 94 19 99 Q 15 99 13 96" {...st} />;
    case "round": return <circle cx={19} cy={92} r={6.5} fill={shadeOf(skin, 0.9)} stroke={INK_C} strokeWidth={2.2} />;
    case "hook": return <path d="M 16 78 Q 32 90 22 101 Q 17 102 14 98" {...st} />;
    default: return null;
  }
};
const FaceMarks: React.FC<{ marks?: Spec["marks"]; skin: string }> = ({ marks, skin }) => {
  if (!marks?.length) return null;
  const sk = shadeOf(skin, 0.7);
  return (
    <g>
      {marks.includes("freckles") && [[-16, 96], [-8, 100], [-20, 103], [30, 97], [36, 101], [26, 102]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={1.8} fill="#B0704A" opacity={0.75} />)}
      {marks.includes("mole") && <circle cx={34} cy={108} r={2.6} fill="#3A2A24" />}
      {marks.includes("wrinkles") && <path d="M -16 46 Q 6 41 28 46 M -12 52 Q 6 48 24 52 M 40 74 l 6 -3 M 40 80 l 6 1" stroke={sk} strokeWidth={1.8} fill="none" strokeLinecap="round" />}
      {marks.includes("bags") && <path d="M -15 89 Q -8 93 -1 89 M 22 89 Q 28 93 34 89" stroke={sk} strokeWidth={1.8} fill="none" strokeLinecap="round" />}
      {marks.includes("scar") && <path d="M 30 56 L 24 72 M 25 62 l 6 2 M 27 67 l 6 2" stroke={sk} strokeWidth={2} fill="none" strokeLinecap="round" />}
    </g>
  );
};
/** the newer hats (2026-12-10); the older ones are drawn inline in Head */
const Hat: React.FC<{ kind?: string | null; hc?: string }> = ({ kind, hc }) => {
  const ink = INK_C, o = { stroke: ink, strokeWidth: INK * 0.65, strokeLinejoin: "round" as const };
  switch (kind) {
    case "cap": { const c = hc ?? "#C8352E"; return <g><path d="M -50 36 Q -54 -16 0 -18 Q 52 -16 50 36 Q 0 22 -50 36 Z" fill={c} {...o} /><path d="M 28 30 Q 84 22 100 36 Q 72 46 28 42 Z" fill={shadeOf(c, 0.8)} {...o} /><circle cx={0} cy={-16} r={5} fill={c} stroke={ink} strokeWidth={2} /><path d="M -8 -12 Q -4 12 -6 32" stroke={shadeOf(c, 0.75)} strokeWidth={2.4} fill="none" /></g>; }
    case "beanie": { const c = hc ?? "#3D6B8F"; return <g><circle cx={0} cy={-30} r={12} fill={shadeOf(c, 1.25)} {...o} /><path d="M -54 40 Q -58 -24 0 -26 Q 58 -24 54 40 Z" fill={c} {...o} /><path d="M -57 46 Q 0 30 57 46 L 56 28 Q 0 12 -56 28 Z" fill={shadeOf(c, 0.82)} {...o} />{[-40, -20, 0, 20, 40].map((x) => <path key={x} d={`M ${x} ${22 - Math.abs(x) * 0.05} l 0 ${16}`} stroke={shadeOf(c, 0.62)} strokeWidth={2} />)}</g>; }
    case "straw_hat": { const c = hc ?? "#E2C46A"; return <g><ellipse cx={0} cy={26} rx={98} ry={20} fill={c} {...o} /><path d="M -44 28 Q -48 -26 0 -28 Q 48 -26 44 28 Z" fill={c} {...o} /><path d="M -45 14 Q 0 4 45 14 L 45 26 Q 0 16 -45 26 Z" fill={hc ? shadeOf(hc, 0.6) : "#8E2F2B"} stroke={ink} strokeWidth={2} />{[-60, -30, 30, 60].map((x) => <path key={x} d={`M ${x} ${32} l ${x * 0.3} 8`} stroke={shadeOf(c, 0.75)} strokeWidth={2} />)}</g>; }
    case "top_hat": { const c = hc ?? "#24222A"; return <g><ellipse cx={0} cy={24} rx={68} ry={13} fill={c} {...o} /><path d="M -38 24 L -42 -76 Q 0 -84 42 -76 L 38 24 Z" fill={c} {...o} /><path d="M -40 6 L 40 6 L 40 -8 L -40 -8 Z" fill="#8E2F2B" stroke={ink} strokeWidth={2} /><path d="M -26 -66 L -24 -4" stroke="#FFFFFF" strokeOpacity={0.25} strokeWidth={5} /></g>; }
    case "beret": { const c = hc ?? "#8E2F3A"; return <g><path d="M -58 36 Q -74 -2 -12 -22 Q 62 -30 60 20 Q 22 28 -58 36 Z" fill={c} {...o} /><path d="M -6 -22 l 2 -12" stroke={ink} strokeWidth={4} strokeLinecap="round" /></g>; }
    case "bandana": { const c = hc ?? "#C8352E"; return <g><path d="M -52 46 Q -56 -12 0 -16 Q 56 -12 52 46 Q 0 30 -52 46 Z" fill={c} {...o} /><path d="M -50 40 L -76 54 L -70 30 Z M -50 40 L -70 64 L -58 36 Z" fill={c} {...o} strokeWidth={2.6} />{[[-24, 6], [4, -2], [28, 8], [-8, 24], [20, 26]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.4} fill="#FAF7F0" />)}</g>; }
    case "chef_hat": return <g><path d="M -44 40 L -44 6 L 44 6 L 44 40 Q 0 32 -44 40 Z" fill="#FAF7F0" {...o} />{[[-34, -12, 24], [0, -28, 30], [34, -12, 24]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#FAF7F0" {...o} />)}<rect x={-42} y={-4} width={84} height={16} fill="#FAF7F0" /></g>;
    case "cowboy_hat": { const c = hc ?? "#8A5A32"; return <g><path d="M -44 24 Q -48 -32 -16 -30 Q 0 -18 16 -30 Q 48 -32 44 24 Z" fill={c} {...o} /><path d="M -104 26 Q -70 10 0 16 Q 70 10 104 26 Q 92 40 70 34 Q 0 26 -70 34 Q -92 40 -104 26 Z" fill={shadeOf(c, 0.9)} {...o} /><path d="M -44 12 Q 0 4 44 12" stroke="#3A2A1E" strokeWidth={6} fill="none" /></g>; }
    case "witch_hat": { const c = hc ?? "#2E2440"; return <g><ellipse cx={0} cy={26} rx={92} ry={16} fill={c} {...o} /><path d="M -44 26 Q -22 -40 26 -108 Q 46 -112 36 -96 Q 14 -40 44 26 Z" fill={c} {...o} /><path d="M -42 14 Q 0 4 42 14 L 42 24 Q 0 16 -42 24 Z" fill="#7A4E8C" stroke={ink} strokeWidth={2} /></g>; }
    case "wreath": return <g>{Array.from({ length: 11 }, (_, i) => { const a = Math.PI * (1.05 + (i / 10) * 0.9), x = Math.cos(a) * 52, y = 30 + Math.sin(a) * 26; return <ellipse key={i} cx={x} cy={y} rx={11} ry={6} transform={`rotate(${(a * 180) / Math.PI + 90} ${x} ${y})`} fill={hc ?? "#6E9A4C"} stroke={ink} strokeWidth={1.8} />; })}</g>;
    case "hood": { const c = hc ?? "#6E5A4A"; return <path d="M -64 126 Q -80 -24 0 -30 Q 78 -24 62 126 L 48 120 Q 56 22 0 14 Q -54 22 -50 120 Z" fill={c} {...o} />; }
    case "veil": return <g><path d="M -50 24 Q -84 100 -66 188 L -44 188 Q -52 100 -40 34 Z" fill="#FFFFFF" fillOpacity={0.55} stroke={ink} strokeWidth={2} /><path d="M -46 28 Q 0 6 46 28" stroke={hc ?? "#E7C46A"} strokeWidth={6} fill="none" strokeLinecap="round" />{[-30, 0, 30].map((x) => <circle key={x} cx={x} cy={18 + Math.abs(x) * 0.2} r={5} fill="#F7C6D4" stroke={ink} strokeWidth={1.4} />)}</g>;
    case "kerchief": { const c = hc ?? "#B0503A"; return <g><path d="M -58 102 Q -70 -14 0 -18 Q 70 -14 54 100 Q 48 60 40 40 Q 0 26 -44 44 Q -54 70 -58 102 Z" fill={c} {...o} />{[[-30, 6], [0, -4], [28, 6], [-44, 60], [44, 60]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3.6} fill={shadeOf(c, 1.6)} />)}<path d="M -4 128 L -14 146 L 6 144 Z" fill={c} stroke={ink} strokeWidth={2.4} /></g>; }
    case "bowler": { const c = hc ?? "#2E2A28"; return <g><ellipse cx={0} cy={24} rx={64} ry={12} fill={c} {...o} /><path d="M -42 24 Q -46 -40 0 -42 Q 46 -40 42 24 Z" fill={c} {...o} /><path d="M -42 14 Q 0 6 42 14" stroke="#5A4A3A" strokeWidth={5} fill="none" /></g>; }
    case "mu_coi": { // mũ cối: pith helmet, round dome, narrow brim all round, a red badge with a yellow star
      const c = hc ?? "#6E7A4A";
      return <g><ellipse cx={0} cy={34} rx={74} ry={15} fill={shadeOf(c, 0.86)} {...o} /><path d="M -56 34 Q -60 -40 0 -42 Q 60 -40 56 34 Q 0 24 -56 34 Z" fill={c} {...o} />
        <path d="M -40 -14 Q -10 -34 22 -30" stroke={shadeOf(c, 1.3)} strokeWidth={6} fill="none" strokeLinecap="round" />
        <path d="M -54 22 Q 0 12 54 22" stroke={shadeOf(c, 0.7)} strokeWidth={3} fill="none" />
        <circle cx={14} cy={2} r={12} fill="#C8352E" stroke={ink} strokeWidth={2.2} /><path d="M 14 -6 L 16.4 -0.4 L 22 0 L 17.6 3.6 L 19 9 L 14 6 L 9 9 L 10.4 3.6 L 6 0 L 11.6 -0.4 Z" fill="#F2C94C" /></g>;
    }
    case "khan_dong": { // khăn đóng: the men's formal wrapped turban, a low drum with crossing pleats
      const c = hc ?? "#1E1A1A";
      return <g><path d="M -56 46 Q -60 0 -48 -10 Q 0 -26 48 -10 Q 60 0 56 46 Q 0 30 -56 46 Z" fill={c} {...o} />
        {[-4, 10, 24].map((y, i) => <path key={i} d={`M -55 ${y + 10} Q 0 ${y - 8} 55 ${y + 10}`} stroke={shadeOf(c, 2.2)} strokeWidth={2.4} fill="none" />)}
        {/* the folds cross once, at the front, into a small V */}
        <path d="M -2 -14 L 12 14 L 26 -12" stroke={shadeOf(c, 2.2)} strokeWidth={2.4} fill="none" strokeLinejoin="round" /></g>;
    }
    case "khan_vanh": { // khăn vành / khăn vấn: the women's wide ring of wrapped cloth around the head
      const c = hc ?? "#4A2A36";
      return <g><path d="M -78 30 Q -82 -20 0 -24 Q 82 -20 78 30 Q 70 46 50 40 Q 0 24 -50 40 Q -70 46 -78 30 Z" fill={c} {...o} />
        <path d="M -70 22 Q 0 -6 70 22 M -62 8 Q 0 -18 62 8" stroke={shadeOf(c, 1.6)} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        <path d="M -46 -10 Q -20 -22 6 -20" stroke={shadeOf(c, 1.9)} strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
    }
    case "police_cap": { // peaked uniform cap: wide flat crown, dark band, visor, gold badge
      const c = hc ?? "#3E5A3A";
      return <g><path d="M -48 40 L -46 18 L 46 18 L 48 40 Z" fill={shadeOf(c, 0.55)} {...o} />
        <path d="M -70 4 Q -66 -30 0 -32 Q 70 -30 74 4 Q 40 22 0 20 Q -40 22 -70 4 Z" fill={c} {...o} />
        <path d="M 12 38 Q 60 34 82 46 Q 56 58 14 50 Z" fill="#1E1A1A" {...o} />
        <circle cx={8} cy={10} r={9} fill="#E0B44C" stroke={ink} strokeWidth={2} /><circle cx={8} cy={10} r={4} fill="#C8352E" /></g>;
    }
    case "nurse_cap": { // small folded white cap with a red cross
      return <g><path d="M -40 30 L -34 -4 Q 0 -14 34 -4 L 40 30 Q 0 20 -40 30 Z" fill="#FAF7F0" {...o} /><path d="M -34 -4 Q 0 6 34 -4" stroke={ink} strokeWidth={2.2} fill="none" />
        <path d="M -4 2 h 8 v 6 h 6 v 8 h -6 v 6 h -8 v -6 h -6 v -8 h 6 Z" fill={hc ?? "#D8352F"} /></g>;
    }
    case "grad_cap": { // mortarboard: square board, skull cap, tassel
      const c = hc ?? "#1F2230";
      return <g><path d="M -46 40 Q -48 6 0 4 Q 48 6 46 40 Q 0 30 -46 40 Z" fill={c} {...o} />
        <path d="M -88 -2 L 0 -28 L 88 -2 L 0 24 Z" fill={c} {...o} /><path d="M -88 -2 L 0 24 L 88 -2" stroke={shadeOf(c, 2.2)} strokeWidth={2} fill="none" />
        <path d="M 0 -2 Q 50 0 66 10 L 66 48" stroke="#E0B44C" strokeWidth={4} fill="none" strokeLinecap="round" /><rect x={60} y={46} width={12} height={20} rx={3} fill="#E0B44C" stroke={ink} strokeWidth={2} /></g>;
    }
    case "hard_hat": { // construction helmet: yellow shell with a ridge and a front brim
      const c = hc ?? "#F2B632";
      return <g><path d="M -58 36 Q -62 -36 0 -38 Q 62 -36 58 36 Z" fill={c} {...o} /><path d="M -70 36 Q 0 24 74 34 Q 76 46 60 46 Q 0 38 -62 46 Q -74 46 -70 36 Z" fill={shadeOf(c, 0.85)} {...o} />
        <path d="M -12 -36 Q -16 0 -14 32 M 12 -36 Q 16 0 14 32" stroke={shadeOf(c, 0.72)} strokeWidth={5} fill="none" />
        <path d="M -42 -6 Q -30 -26 -10 -30" stroke="#FFFFFF" strokeOpacity={0.55} strokeWidth={6} fill="none" strokeLinecap="round" /></g>;
    }
    case "fedora": { // soft felt hat: pinched crown, ribbon band, curled brim
      const c = hc ?? "#6A5444";
      return <g><path d="M -92 30 Q -60 14 0 18 Q 60 14 92 28 Q 86 42 64 36 Q 0 28 -64 38 Q -88 42 -92 30 Z" fill={shadeOf(c, 0.9)} {...o} />
        <path d="M -46 24 Q -50 -26 -20 -32 Q 0 -20 20 -32 Q 50 -26 46 24 Z" fill={c} {...o} /><path d="M -46 12 Q 0 4 46 12 L 46 22 Q 0 14 -46 22 Z" fill="#2A2422" stroke={ink} strokeWidth={2} />
        <path d="M -4 -24 Q 0 -6 -2 6" stroke={shadeOf(c, 0.7)} strokeWidth={2.4} fill="none" /></g>;
    }
    case "sun_hat": { // wide floppy sun hat with a ribbon and a small flower
      const c = hc ?? "#F2DFA6";
      return <g><path d="M -118 34 Q -90 6 -40 14 Q 0 6 40 14 Q 96 4 118 30 Q 100 48 60 40 Q 0 30 -60 42 Q -104 50 -118 34 Z" fill={c} {...o} />
        <path d="M -44 22 Q -48 -28 0 -30 Q 48 -28 44 22 Z" fill={c} {...o} /><path d="M -45 10 Q 0 0 45 10 L 45 22 Q 0 12 -45 22 Z" fill="#E07A8C" stroke={ink} strokeWidth={2} />
        <g transform="translate(-34 12)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-7} rx={5} ry={7} transform={`rotate(${a})`} fill="#FAF7F0" stroke={ink} strokeWidth={1.4} />)}<circle r={4} fill="#F2C94C" stroke={ink} strokeWidth={1.2} /></g></g>;
    }
    case "santa_hat": { // red cap flopping to the side, white fur band and pompom
      const c = hc ?? "#D23A2E";
      return <g><path d="M -50 30 Q -40 -40 20 -44 Q 70 -40 96 4 Q 70 -12 48 -10 Q 54 10 50 30 Z" fill={c} {...o} />
        <path d="M -58 44 Q -60 22 0 20 Q 60 22 58 44 Q 0 34 -58 44 Z" fill="#FAF7F0" {...o} /><circle cx={98} cy={8} r={15} fill="#FAF7F0" {...o} /></g>;
    }
    case "party_hat": { // striped birthday cone with a pompom, tilted
      const c = hc ?? "#4E9AD8";
      return <g transform="rotate(12 0 30)"><path d="M -36 34 L 0 -76 L 36 34 Q 0 42 -36 34 Z" fill={c} {...o} />
        {[-40, -6, 26].map((y, i) => <path key={i} d={`M ${-(34 - (26 - y) * 0.33)} ${y + 4} Q 0 ${y + 12} ${34 - (26 - y) * 0.33} ${y + 4}`} stroke="#F2C94C" strokeWidth={6} fill="none" />)}
        <circle cx={0} cy={-80} r={11} fill="#E0434B" stroke={ink} strokeWidth={2.2} /></g>;
    }
    case "xung_thien": return <g><path d="M -50 36 Q -52 -20 0 -24 Q 52 -20 50 36 Z" fill="#24201E" {...o} />{[-1, 1].map((k) => <path key={k} d={`M ${k * 16} -10 L ${k * 34} -74 L ${k * 48} -70 L ${k * 30} -6 Z`} fill="#E8B83A" {...o} />)}<path d="M -46 24 Q 0 12 46 24" stroke="#E8B83A" strokeWidth={5} fill="none" /><circle cx={0} cy={4} r={7} fill="#C8352E" stroke={ink} strokeWidth={2} /></g>;
    case "non_chop": return <g><path d="M -74 34 L 0 -62 L 74 34 Q 0 44 -74 34 Z" fill="#B8352C" {...o} /><circle cx={0} cy={-64} r={8} fill="#E8B83A" stroke={ink} strokeWidth={2} /></g>;
    case "feather_band": return <g><path d="M -54 26 Q 0 14 54 26 L 54 38 Q 0 26 -54 38 Z" fill="#8A5A34" {...o} /><path d="M 30 22 Q 40 -40 54 -60 Q 52 -10 40 24 Z" fill="#F2EEE2" {...o} /><path d="M 44 22 Q 64 -24 80 -36 Q 70 4 52 26 Z" fill="#F2EEE2" {...o} /></g>;
    case "coif": { const c = hc ?? "#F4F1EA"; return <g><path d="M -54 100 Q -64 -12 0 -16 Q 64 -12 50 100 Q 44 50 36 36 Q 0 24 -40 40 Q -50 64 -54 100 Z" fill={c} {...o} /><path d="M -40 40 Q 0 26 36 36" stroke={shadeOf(c, 0.8)} strokeWidth={2} fill="none" /></g>; }
    default: return null;
  }
};
/** something worn at the neck, drawn over the top of the body (body coordinates, centre x = cx) */
const NeckWear: React.FC<{ kind?: Spec["neck"]; color?: string; g: Geo; cx: number }> = ({ kind, color, g, cx }) => {
  if (!kind) return null;
  const y = g.shY - 16, w = g.chestW * 0.62, ink = INK_C;
  switch (kind) {
    case "scarf": { const c = color ?? "#C8352E"; return <g><path d={`M ${cx - w} ${y - 6} Q ${cx} ${y + 22} ${cx + w} ${y - 6} L ${cx + w} ${y + 14} Q ${cx} ${y + 40} ${cx - w} ${y + 14} Z`} fill={c} stroke={ink} strokeWidth={4} /><path d={`M ${cx + w * 0.4} ${y + 20} L ${cx + w * 0.55} ${y + 96} L ${cx + w * 0.95} ${y + 90} L ${cx + w * 0.75} ${y + 16} Z`} fill={shadeOf(c, 0.88)} stroke={ink} strokeWidth={4} />{[0, 1, 2].map((i) => <path key={i} d={`M ${cx + w * 0.58 + i * 6} ${y + 86} l 2 12`} stroke={ink} strokeWidth={2.4} />)}</g>; }
    case "necklace": return <g><path d={`M ${cx - w * 0.7} ${y} Q ${cx} ${y + 44} ${cx + w * 0.7} ${y}`} fill="none" stroke={color ?? "#D9A93B"} strokeWidth={3.2} /><circle cx={cx} cy={y + 24} r={7} fill={color ?? "#D9A93B"} stroke={ink} strokeWidth={2} /></g>;
    case "pearls": return <g>{Array.from({ length: 11 }, (_, i) => { const u = i / 10, x = cx - w * 0.75 + u * w * 1.5, yy = y + Math.sin(u * Math.PI) * 30; return <circle key={i} cx={x} cy={yy} r={5} fill={color ?? "#F6F1E6"} stroke={ink} strokeWidth={1.6} />; })}</g>;
    case "bowtie": { const c = color ?? "#8E2F2B"; return <g><path d={`M ${cx} ${y + 6} L ${cx - 22} ${y - 6} L ${cx - 22} ${y + 18} Z M ${cx} ${y + 6} L ${cx + 22} ${y - 6} L ${cx + 22} ${y + 18} Z`} fill={c} stroke={ink} strokeWidth={3} strokeLinejoin="round" /><circle cx={cx} cy={y + 6} r={5} fill={c} stroke={ink} strokeWidth={2.4} /></g>; }
    case "tie": { const c = color ?? "#2C4E7A"; return <g><path d={`M ${cx - 8} ${y - 4} L ${cx + 8} ${y - 4} L ${cx + 5} ${y + 8} L ${cx + 12} ${y + 80} L ${cx} ${y + 94} L ${cx - 12} ${y + 80} L ${cx - 5} ${y + 8} Z`} fill={c} stroke={ink} strokeWidth={3} strokeLinejoin="round" /></g>; }
    case "medal": return <g><path d={`M ${cx - 12} ${y - 6} L ${cx} ${y + 40} L ${cx + 12} ${y - 6}`} fill="none" stroke={color ?? "#C8352E"} strokeWidth={6} /><circle cx={cx} cy={y + 48} r={11} fill="#E0B44C" stroke={ink} strokeWidth={2.6} /></g>;
    default: return null;
  }
};
/** a bag slung across the body: the strap from the far shoulder, the bag at the near hip */
const Bag: React.FC<{ kind?: Spec["bag"]; color?: string; g: Geo; cx: number }> = ({ kind, color, g, cx }) => {
  if (!kind) return null;
  const c = color ?? "#8A5A32", ink = INK_C;
  const x0 = cx + g.chestW * 0.7, y0 = g.shY - 8, x1 = cx - g.waistW * 0.75, y1 = WAIST_Y + 10;
  const bw = kind === "pouch" ? 36 : 58, bh = kind === "pouch" ? 34 : 48;
  return <g><path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={ink} strokeWidth={10} strokeLinecap="round" /><path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={shadeOf(c, 0.8)} strokeWidth={5} strokeLinecap="round" />
    <rect x={x1 - bw / 2} y={y1 - 6} width={bw} height={bh} rx={kind === "pouch" ? 14 : 8} fill={c} stroke={ink} strokeWidth={3.4} />
    {kind === "satchel" && <path d={`M ${x1 - bw / 2} ${y1 + 6} Q ${x1} ${y1 + 22} ${x1 + bw / 2} ${y1 + 6}`} fill={shadeOf(c, 0.85)} stroke={ink} strokeWidth={2.6} />}</g>;
};
const FACE_PATH: Record<(typeof FACES)[number], string> = {
  round: "M -46 72 Q -54 70 -54 84 Q -54 96 -44 96 Q -40 124 8 126 Q 48 124 48 74 Q 48 20 0 18 Q -46 20 -46 72 Z",
  chubby: "M -48 72 Q -57 70 -57 84 Q -57 97 -47 99 Q -46 131 6 131 Q 56 129 53 76 Q 51 18 0 18 Q -48 20 -48 72 Z",
  long: "M -44 70 Q -52 68 -52 82 Q -52 94 -42 96 Q -36 140 8 140 Q 44 136 46 72 Q 46 16 0 15 Q -44 17 -44 70 Z",
  square: "M -47 72 Q -55 70 -55 84 Q -55 96 -47 98 L -44 116 Q -38 128 8 128 Q 42 128 47 112 L 49 74 Q 49 20 0 18 Q -47 20 -47 72 Z",
  pointed: "M -46 70 Q -54 68 -54 82 Q -54 94 -44 96 Q -30 122 8 134 Q 42 118 48 74 Q 48 20 0 18 Q -46 20 -46 70 Z",
};
export const Head: React.FC<{ spec: Spec; expr: Expr; part: "back" | "front"; speaking?: boolean; t?: number }> = ({ spec, expr, part, speaking, t = 0 }) => {
  const ink = INK_C, skin = spec.skin ?? SKIN, sk2 = shadeOf(skin, 0.9);
  const rawHair = spec.hair.color ?? "#28272D";
  const hair = rawHair === "#221919" || rawHair === "#1E1A1A" ? "#28272D" : rawHair;
  const shine = shadeOf(hair, 1.45);
  const child = spec.build === "child";
  const old = spec.build === "old" || spec.build === "oldwoman";
  const fem = female(spec.build);
  const E = EXPR[expr];

  // 3/4 pawn head contour vs chiseled angular host head (for NARRATOR)
  const face = spec.host
    ? "M -44 28 Q -44 12 0 12 Q 44 12 44 28 L 44 82 Q 44 98 24 114 L 0 128 L -24 114 Q -44 98 -44 82 Z"
    : FACE_PATH[spec.face ?? "round"];
  const H = spec.hair.style;
  const back: React.ReactNode =
    H === "narrator" ? <path d="M -50 64 Q -62 96 -52 126 L -40 116 L -44 134 L -26 118 L 36 120 L 44 132 L 46 112 L 54 122 Q 58 92 48 60 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "white_long" ? <path d="M -52 40 Q -66 90 -56 150 L -36 146 Q -44 100 -36 70 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "long" ? <path d="M -56 36 Q -72 135 -52 188 L 36 188 Q 52 135 46 40 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "braid" ? <path d="M -42 96 Q -62 140 -48 196 Q -44 208 -38 196 Q -48 150 -28 104 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "ponytail" ? <path d="M -46 34 Q -82 48 -70 130 Q -62 144 -56 130 Q -66 76 -38 50 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "bob" ? <path d="M -56 36 Q -66 105 -48 124 L 38 124 Q 54 105 46 40 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "bun_f" ? <ellipse cx={-34} cy={12} rx={20} ry={18} fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "afro" ? (() => { const bs = Array.from({ length: 14 }, (_, i) => { const a = (i / 14) * Math.PI * 2; return [-2 + Math.cos(a) * 66, 40 + Math.sin(a) * 58] as const; });
        return <g>{bs.map(([x, y], i) => <circle key={`o${i}`} cx={x} cy={y} r={26} fill={hair} stroke={ink} strokeWidth={INK * 1.3} />)}<ellipse cx={-2} cy={40} rx={70} ry={62} fill={hair} />{bs.map(([x, y], i) => <circle key={`f${i}`} cx={x} cy={y} r={25} fill={hair} />)}
          <path d="M -30 -8 Q -4 -22 24 -10" fill="none" stroke={shine} strokeWidth={5} strokeLinecap="round" opacity={0.4} /></g>; })()
    : H === "wavy" ? <path d="M -56 40 Q -70 70 -60 92 Q -70 108 -56 124 Q -48 130 -40 120 L -36 70 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "long_wavy" ? <path d="M -58 36 Q -78 80 -62 112 Q -78 146 -60 172 Q -66 196 -40 196 L 34 196 Q 58 190 50 166 Q 64 136 48 110 Q 62 76 46 40 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "pigtails" ? <g>{([[-1, -48], [1, 44]] as const).map(([k, x]) => <g key={k}><path d={`M ${x} 56 Q ${x + k * 40} 84 ${x + k * 30} 146 Q ${x + k * 24} 158 ${x + k * 16} 146 Q ${x + k * 22} 100 ${x - k * 4} 80 Z`} fill={hair} stroke={ink} strokeWidth={INK * 0.65} /><circle cx={x + k * 6} cy={66} r={7} fill="#D8352F" stroke={ink} strokeWidth={2} /></g>)}</g>
    : H === "hime" ? <path d="M -56 36 Q -66 120 -56 176 L 40 176 Q 50 120 46 40 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "man_bun" ? <ellipse cx={-24} cy={-6} rx={18} ry={16} fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : H === "tucked" ? <path d="M -54 40 Q -64 90 -50 112 L -38 100 Q -46 70 -38 50 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
    : null;

  // 3/4 hair cap wrapping cleanly behind the left ear
  const cap34 = (fringe: string) => (
    <>
      <path d={`M -48 76 Q -60 40 -44 10 Q -12 -14 26 -6 Q 52 4 50 42 Q 46 24 30 22 ${fringe} Q -28 36 -38 66 Q -44 68 -48 76 Z`} fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
      <path d="M -24 6 Q 4 -4 26 6" fill="none" stroke={shine} strokeWidth={5} strokeLinecap="round" opacity={0.45} />
    </>
  );

  let front: React.ReactNode = null;
  switch (H) {
    case "narrator":
      front = (
        <>
          {/* sleek layered anime bangs with pointed center lock + feathered side locks */}
          <path d="M -48 84 Q -62 42 -44 10 Q -12 -14 26 -6 Q 54 4 50 56 Q 54 74 44 84 Q 44 54 34 38 L 28 62 Q 24 38 14 34 L 8 74 Q 2 44 -4 34 L -16 62 Q -18 38 -28 38 L -34 74 Q -40 58 -42 66 Q -46 72 -48 84 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -22 8 Q 4 -2 26 8" fill="none" stroke={shine} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
        </>
      );
      break;
    case "short":
      front = cap34("Q 14 20 0 28 Q -18 20 -30 34");
      break;
    case "topknot":
      front = (
        <>
          <ellipse cx={-8} cy={-8} rx={16} ry={14} fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
          {cap34("Q 12 24 0 28 Q -18 26 -32 38")}
          <path d="M -20 2 L 6 2" stroke="#B0362E" strokeWidth={4} strokeLinecap="round" />
        </>
      );
      break;
    case "messy":
      front = (
        <>
          <path d="M -48 78 Q -62 34 -40 12 Q -14 -10 20 -6 Q 52 2 50 50 Q 50 66 46 76 Q 42 50 32 40 L 26 54 Q 20 36 10 34 L 2 50 Q -6 32 -16 38 L -24 56 Q -30 42 -38 50 Q -44 62 -48 78 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M 2 -2 Q 0 -30 22 -34 Q 12 -20 20 -4 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} strokeLinejoin="round" />
          <path d="M -24 10 Q 0 -2 24 8" fill="none" stroke={shine} strokeWidth={4} strokeLinecap="round" opacity={0.35} />
        </>
      );
      break;
    case "tuft":
      front = <path d="M -12 18 Q -22 -6 -2 -14 Q -4 -4 8 -10 Q 4 4 10 14 Q -2 22 -12 18 Z" fill={hair} stroke={ink} strokeWidth={3.2} />;
      break;
    case "spiky":
      front = (
        <path d="M -48 76 Q -60 30 -44 16 L -46 -4 L -26 6 L -18 -14 L -4 2 L 8 -16 L 16 4 L 34 -10 L 34 10 L 50 6 L 46 36 Q 34 24 14 26 Q -8 24 -32 38 Q -42 64 -48 76 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
      );
      break;
    case "curly":
      front = <path d="M -48 74 Q -68 54 -56 32 Q -68 10 -44 2 Q -38 -16 -14 -10 Q 0 -22 16 -10 Q 34 -20 44 0 Q 60 10 50 38 Q 42 22 22 24 Q -6 22 -30 38 Q -42 62 -48 74 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />;
      break;
    case "bob":
    case "long":
    case "bun_f":
    case "braid":
    case "ponytail":
      front = cap34("Q 14 24 4 36 Q -14 24 -32 42");
      break;
    case "two_buns":
      front = (
        <>
          <circle cx={-40} cy={8} r={17} fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
          <circle cx={34} cy={10} r={16} fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
          {cap34("Q 14 24 4 36 Q -14 24 -32 42")}
        </>
      );
      break;
    case "scarf":
      front = (
        <>
          <path d="M -50 74 Q -54 44 -38 34 L -32 74 Z" fill={hair} stroke={ink} strokeWidth={2.8} />
          <path d="M -56 50 Q -66 -6 0 -14 Q 60 -6 52 50 Q 42 40 0 40 Q -44 40 -56 50 Z" fill={spec.headColor ?? "#2A2422"} stroke={ink} strokeWidth={INK * 0.65} />
          {[34, 18, 2].map((y, i) => <path key={y} d={`M ${-52 + i * 4} ${y + 6} Q 0 ${y - 14} ${50 - i * 4} ${y + 6}`} stroke={shadeOf(spec.headColor ?? "#2A2422", 2.1)} strokeWidth={2.4} fill="none" strokeLinecap="round" />)}
        </>
      );
      break;
    case "white_long":
      front = cap34("Q 14 24 0 28 Q -18 26 -32 38");
      break;
    case "bald":
      front = (
        <>
          <path d="M -48 76 Q -52 50 -42 40 L -40 70 Z" fill={hair} stroke={ink} strokeWidth={2.6} />
          <path d="M -14 28 Q 2 22 16 26" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      );
      break;
    case "monk":
      front = <path d="M -14 28 Q 2 22 16 26" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={5} fill="none" strokeLinecap="round" />;
      break;
    case "wild":
    case "afro":
      front = <path d="M -50 70 Q -58 40 -40 22 Q -30 30 -20 22 Q -8 32 4 22 Q 16 32 28 22 Q 40 30 50 22 Q 56 40 50 52 Q 40 34 20 32 Q -6 30 -30 40 Q -44 56 -50 70 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />;
      break;
    case "mohawk":
      front = (
        <>
          <path d="M -48 76 Q -60 40 -44 12 Q -12 -10 26 -4 Q 52 6 50 40 Q 40 28 24 26 Q -10 26 -36 44 Q -44 60 -48 76 Z" fill={hair} fillOpacity={0.35} />
          <path d="M -26 24 Q -34 -26 -8 -46 Q 0 -34 8 -44 Q 14 -30 22 -38 Q 30 -14 20 22 Q 0 14 -26 24 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
        </>
      );
      break;
    case "buzz":
      front = <path d="M -48 74 Q -58 40 -44 14 Q -12 -8 26 -2 Q 50 8 49 38 Q 40 22 22 20 Q -10 18 -34 30 Q -44 50 -48 74 Z" fill={hair} fillOpacity={0.7} stroke={ink} strokeWidth={INK * 0.5} />;
      break;
    case "side_part":
      front = (
        <>
          {cap34("Q 40 44 16 38 Q -6 26 -34 44")}
          <path d="M 14 -2 Q 10 10 8 22" fill="none" stroke={shine} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
        </>
      );
      break;
    case "wavy":
      front = cap34("Q 22 34 8 30 Q 0 40 -12 32 Q -22 42 -34 40");
      break;
    case "long_wavy":
    case "pigtails":
    case "tucked":
      front = cap34("Q 14 24 4 36 Q -14 24 -32 42");
      break;
    case "receding":
      front = (
        <>
          <path d="M -48 78 Q -56 52 -46 34 Q -36 40 -36 56 Q -40 66 -48 78 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.6} />
          <path d="M -40 30 Q -30 18 -16 16 Q -24 26 -30 36 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.45} />
          <path d="M -10 30 Q 6 24 20 28" stroke="#FFFFFF" strokeOpacity={0.4} strokeWidth={5} fill="none" strokeLinecap="round" />
        </>
      );
      break;
    case "man_bun":
      front = cap34("Q 14 14 0 18 Q -18 16 -32 30");
      break;
    case "pixie":
      front = cap34("Q 38 48 12 42 Q -6 30 -30 40");
      break;
    case "hime":
      front = (
        <>
          <path d="M -50 112 Q -62 40 -44 10 Q -12 -14 26 -6 Q 54 4 50 54 L -40 54 L -40 112 Z" fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -24 6 Q 4 -4 26 6" fill="none" stroke={shine} strokeWidth={5} strokeLinecap="round" opacity={0.45} />
        </>
      );
      break;
    case "updo":
      front = (
        <>
          <ellipse cx={-6} cy={-24} rx={30} ry={26} fill={hair} stroke={ink} strokeWidth={INK * 0.65} />
          {cap34("Q 14 20 2 30 Q -16 22 -32 38")}
        </>
      );
      break;
    default:
      break;
  }

  const beard = spec.beard;
  const brow = spec.brows ?? (H === "monk" || H === "bald" || H === "tuft" ? "#262428" : hair);
  const showMouth = beard?.style !== "full" || ["shocked", "scared", "joy", "laugh", "wail", "surprised"].includes(expr);
  const hc = spec.headColor;
  const blushBoost = (E.extra ?? []).includes("blush") ? 0.6 : 0.25;
  if (part === "back") return <g strokeLinejoin="round">{back}</g>;

  // 3/4 eye positions for story pawns vs symmetric eyes for chiseled host
  const EX_L = spec.host ? -18 : -8, EX_R = spec.host ? 18 : 28;
  const ek = spec.eyes === "small" ? 0.78 : spec.eyes === "big" ? 1.2 : 1;
  const eyeT = (x: number) => (ek === 1 ? undefined : `translate(${x} 78) scale(${ek}) translate(${-x} -78)`);
  const hostMouth = spec.host && E.mouth === "none" ? "smile" : E.mouth;

  return (
    <g strokeLinejoin="round">
      <defs>
        <radialGradient id="vv-blush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FF8E7E" stopOpacity={blushBoost} />
          <stop offset="100%" stopColor="#FF8E7E" stopOpacity={0} />
        </radialGradient>
      </defs>
      <path d={face} fill={skin} stroke={ink} strokeWidth={INK * 0.65} />
      {/* subtle inner ear curve on merged left ear */}
      <path d="M -46 80 Q -48 86 -43 89" fill="none" stroke={sk2} strokeWidth={2} strokeLinecap="round" />
      {fem && !child && <circle cx={-45} cy={97} r={3} fill="#E7C46A" stroke={ink} strokeWidth={1.4} />}
      {spec.earring === "cross" && (
        <g transform="translate(-45 98)" stroke={ink} strokeWidth={2.2} strokeLinecap="round">
          <line x1={0} y1={-4} x2={0} y2={20} stroke="#D4DCE6" strokeWidth={4.5} />
          <line x1={-8} y1={5} x2={8} y2={5} stroke="#D4DCE6" strokeWidth={4.5} />
          <line x1={0} y1={-4} x2={0} y2={20} />
          <line x1={-8} y1={5} x2={8} y2={5} />
          <circle cx={0} cy={5} r={2} fill="#C91E2A" stroke="none" />
        </g>
      )}
      <ellipse cx={-12} cy={93} rx={15} ry={9} fill="url(#vv-blush)" />
      <ellipse cx={32} cy={93} rx={12} ry={8} fill="url(#vv-blush)" />
      {old && <path d="M -12 44 Q 8 39 28 44 M -32 98 Q -28 108 -20 112" stroke={sk2} strokeWidth={2} fill="none" strokeLinecap="round" />}
      <FaceMarks marks={spec.marks} skin={skin} />
      {front}
      <g transform={eyeT(EX_L)}><Eye x={EX_L} k={-1} kind={E.eye} skin={skin} fem={fem && !child} eyeColor={spec.eyeColor} /></g>
      <g transform={eyeT(EX_R)}><Eye x={EX_R} k={1} kind={E.eye} skin={skin} fem={fem && !child} far={!spec.host} eyeColor={spec.eyeColor} /></g>
      <Brow x={EX_L} k={-1} tilt={E.tilt} lift={E.lift} color={brow} thick={old ? 7.5 : fem ? 4.8 : 7.0} style={spec.browStyle} />
      <Brow x={EX_R} k={1} tilt={E.tilt} lift={E.lift} color={brow} thick={old ? 7.5 : fem ? 4.8 : 7.0} far={!spec.host} style={spec.browStyle} />
      <Nose kind={spec.nose ?? "none"} skin={skin} />

      {spec.glasses === "round" && (
        <g stroke={ink} strokeWidth={2.5} fill="none">
          <circle cx={EX_L} cy={78} r={14} fill="#FFFFFF" fillOpacity={0.08} />
          <ellipse cx={EX_R} cy={78} rx={12} ry={14} fill="#FFFFFF" fillOpacity={0.08} />
          <path d={`M ${EX_L + 14} 77 Q 10 74 ${EX_R - 12} 77 M -44 74 L ${EX_L - 14} 77`} />
        </g>
      )}
      {spec.glasses === "square" && (
        <g stroke={ink} strokeWidth={2.5} fill="none">
          <rect x={EX_L - 13} y={66} width={26} height={22} rx={4} fill="#FFFFFF" fillOpacity={0.08} />
          <rect x={EX_R - 11} y={66} width={22} height={22} rx={4} fill="#FFFFFF" fillOpacity={0.08} />
          <path d={`M ${EX_L + 13} 76 L ${EX_R - 11} 76 M -44 74 L ${EX_L - 13} 75`} />
        </g>
      )}

      {beard?.style === "long" && <path d="M -28 94 Q -30 144 -4 186 Q 10 202 20 186 Q 42 144 40 94 Q 28 116 8 118 Q -16 116 -28 94 Z" fill={beard.color} stroke={ink} strokeWidth={INK * 0.65} />}
      {beard?.style === "full" && <path d="M -34 84 Q -36 134 -8 152 Q 10 162 24 152 Q 44 134 42 84 Q 34 110 18 116 Q 6 104 -10 116 Q -26 110 -34 84 Z" fill={beard.color} stroke={ink} strokeWidth={INK * 0.65} />}
      {beard?.style === "goatee" && <path d="M 2 118 Q 10 144 18 118 Z" fill={beard.color} stroke={ink} strokeWidth={2.6} />}
      {beard?.style === "stubble" && <path d="M -26 98 Q -20 124 8 128 Q 34 124 40 98" stroke={shadeOf(skin, 0.75)} strokeWidth={9} fill="none" strokeOpacity={0.45} strokeLinecap="round" />}
      {(beard?.style === "moustache" || beard?.style === "long" || beard?.style === "full") && (
        <path d="M -8 100 Q 2 93 10 98 Q 18 93 28 100 Q 18 104 10 102 Q 0 104 -8 100 Z" fill={beard.color} stroke={ink} strokeWidth={2.6} />
      )}
      {showMouth && <MouthShape kind={talkMouth(E.mouth, speaking, t)} />}
      <Extras list={E.extra ?? []} />

      {spec.head === "crown" && (
        <g>
          {[-26, -9, 9, 26].map((x, i) => <path key={x} d={`M ${x} 6 Q ${x + (i < 2 ? -14 : 14)} -40 ${x + (i < 2 ? -4 : 4)} -62 Q ${x + (i < 2 ? 8 : -8)} -34 ${x + (i < 2 ? 6 : -6)} 6 Z`} fill="#E9E2D0" stroke={ink} strokeWidth={2.8} />)}
          <path d="M -50 30 Q -52 2 0 -2 Q 52 2 50 30 Q 0 16 -50 30 Z" fill={hc ?? "#B8862E"} stroke={ink} strokeWidth={INK * 0.65} />
          {[-28, 0, 28].map((x) => <circle key={x} cx={x} cy={16} r={5} fill="#E0B44C" stroke={ink} strokeWidth={1.8} />)}
        </g>
      )}
      {spec.head === "helmet_horn" && (
        <g>
          {[-1, 1].map((k) => <path key={k} d={`M ${k * 40} 10 Q ${k * 76} -6 ${k * 70} -52 Q ${k * 64} -20 ${k * 34} -8 Z`} fill="#E8DFC8" stroke={ink} strokeWidth={3} />)}
          <path d="M -56 48 Q -60 -24 0 -30 Q 60 -24 56 48 Q 30 36 0 38 Q -30 36 -56 48 Z" fill={hc ?? "#5A4632"} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -54 40 Q 0 24 54 40" stroke="#C9A13B" strokeWidth={5} fill="none" strokeLinecap="round" />
          <circle cx={0} cy={-26} r={7} fill="#C9A13B" stroke={ink} strokeWidth={2.2} />
        </g>
      )}
      {spec.head === "space_helmet" && (
        <g>
          <circle cx={0} cy={72} r={92} fill="#BFE3F5" fillOpacity={0.22} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -56 18 Q -38 -8 -10 -14" stroke="#ffffff" strokeOpacity={0.85} strokeWidth={8} fill="none" strokeLinecap="round" />
          <path d="M -64 42 Q -68 30 -62 20" stroke="#ffffff" strokeOpacity={0.6} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -66 144 Q 0 168 66 144 L 62 162 Q 0 184 -62 162 Z" fill={hc ?? "#D9DDE2"} stroke={ink} strokeWidth={INK * 0.65} />
        </g>
      )}
      {spec.head === "helmet_point" && (
        <g>
          <path d="M -54 48 Q -56 0 0 -46 Q 56 0 54 48 Q 28 36 0 38 Q -28 36 -54 48 Z" fill={hc ?? "#6B7078"} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -52 42 Q 0 26 52 42" stroke="#3B3F45" strokeWidth={5} fill="none" strokeLinecap="round" />
        </g>
      )}
      {spec.head === "black_hat" && (
        <g>
          <path d="M -50 36 Q -50 -6 0 -10 Q 50 -6 50 36 Z" fill="#1E1A1A" stroke={ink} strokeWidth={INK * 0.65} />
          {[-1, 1].map((k) => <ellipse key={k} cx={k * 70} cy={20} rx={24} ry={9} fill="#1E1A1A" stroke={ink} strokeWidth={2.6} />)}
        </g>
      )}
      {spec.head === "canh_chuon" && (
        <g>
          {[-1, 1].map((k) => <path key={k} d={`M ${k * 30} 8 L ${k * 92} -8 Q ${k * 100} 2 ${k * 92} 12 L ${k * 30} 22 Z`} fill="#1E1A1A" stroke={ink} strokeWidth={2.6} />)}
          <path d="M -50 36 Q -52 -14 0 -18 Q 52 -14 50 36 Z" fill="#1E1A1A" stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -48 26 Q 0 16 48 26" stroke="#C9A13B" strokeWidth={3.6} fill="none" strokeLinecap="round" />
        </g>
      )}
      {spec.head === "non_la" && (
        <g>
          <path d="M -96 36 L 0 -54 L 96 36 Q 0 52 -96 36 Z" fill={hc ?? "#E9D7A6"} stroke={ink} strokeWidth={INK * 0.65} />
          {[-1, 1].map((k) => <path key={k} d={`M 0 -54 L ${k * 60} 40`} stroke={shadeOf(hc ?? "#E9D7A6", 0.85)} strokeWidth={2.2} />)}
          <path d="M -70 24 Q 0 14 70 24" stroke={shadeOf(hc ?? "#E9D7A6", 0.85)} strokeWidth={2.2} fill="none" />
        </g>
      )}
      {spec.head === "mo_qua" && (
        <g>
          <path d="M -54 76 Q -64 0 0 -12 Q 64 0 54 76 Q 50 44 36 36 L 0 50 L -36 36 Q -50 44 -54 76 Z" fill={hc ?? "#1E1A1A"} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -20 26 L 0 50 L 20 26" stroke={shadeOf(hc ?? "#1E1A1A", 2)} strokeWidth={2.2} fill="none" />
        </g>
      )}
      {spec.head === "tiara" && (
        <g>
          <path d="M -40 26 L -32 4 L -18 18 L 0 -8 L 18 18 L 32 4 L 40 26 Q 0 18 -40 26 Z" fill="#E7C46A" stroke={ink} strokeWidth={2.6} />
          <circle cx={0} cy={10} r={5} fill="#D8352F" stroke={ink} strokeWidth={1.6} />
        </g>
      )}
      {spec.head === "turban" && (
        <g>
          <path d="M -54 48 Q -62 -8 0 -16 Q 62 -8 54 48 Q 0 30 -54 48 Z" fill={hc ?? "#5A3E8C"} stroke={ink} strokeWidth={INK * 0.65} />
          <path d="M -50 30 Q 0 6 50 30 M -42 10 Q 0 -10 42 10" stroke={shadeOf(hc ?? "#5A3E8C", 0.75)} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        </g>
      )}
      {spec.head === "headband" && <path d="M -48 40 Q 0 26 48 40 L 48 50 Q 0 36 -48 50 Z" fill={hc ?? "#B0362E"} stroke={ink} strokeWidth={2.6} />}
      <Hat kind={spec.head} hc={hc} />
      {spec.head === "flower" && (
        <g transform="translate(-40 30)">
          {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx={0} cy={-9} rx={6} ry={9} transform={`rotate(${a})`} fill={hc ?? "#F07A8C"} stroke={ink} strokeWidth={1.6} />)}
          <circle cx={0} cy={0} r={5} fill="#F2C94C" stroke={ink} strokeWidth={1.5} />
        </g>
      )}
    </g>
  );
};

// ── external Host kit (modular Spec: hair, glasses, beard, headwear, all tops/sleeves/bottoms/feet, talking mouth) ──
// ── the whole character ──────────────────────────────────────────────────────
/** Folded legs seen from the front, drawn under the upper body: crossed legs with the feet out to the sides (on the
 *  ground, fold ≥ 0.75) or two knees up (squatting / kneeling). */
const Lap: React.FC<{ spec: Spec; g: Geo; k: number }> = ({ spec, g, k }) => {
  const col = spec.bottom.kind === "none" ? spec.top.main : spec.bottom.color;
  const cross = k >= 0.75;
  const w = g.waistW * (cross ? 2.2 : 1.55), h = cross ? 46 : 64, y = BASE_Y, cx = CX;
  const shoe = spec.feet === "bare" ? spec.skin ?? SKIN : "#3B2F2A";
  return (
    <g>
      <path d={`M ${cx - w} ${y} Q ${cx - w} ${y - h} ${cx - w * 0.45} ${y - h} L ${cx + w * 0.45} ${y - h} Q ${cx + w} ${y - h} ${cx + w} ${y} Z`}
        fill={col} stroke={INK_C} strokeWidth={INK} strokeLinejoin="round" />
      {cross
        ? [-1, 1].map((sd) => <ellipse key={sd} cx={cx + sd * w * 0.62} cy={y - 10} rx={28} ry={15} fill={shoe} stroke={INK_C} strokeWidth={INK * 0.8} />)
        : [-1, 1].map((sd) => <circle key={sd} cx={cx + sd * w * 0.6} cy={y - h + 4} r={30} fill={col} stroke={INK_C} strokeWidth={INK} />)}
    </g>
  );
};

/** `fold` (0–1): seated / crouched — the part below the waist (the legs) gets shorter as the thighs come toward the
 *  viewer, and the upper body, head and hands come down with it, unchanged. Never squash the whole figure: that turned
 *  the round head into an oval ("người bị co ngắn lại", 2026-12-04). */
export const Character: React.FC<{ spec: Spec; pose: Pose; expr: Expr; hands?: Hands; speaking?: boolean; t?: number; fold?: number }> = ({ spec, pose, expr, hands = { r: "relaxed", l: "relaxed" }, speaking = false, t = 0, fold = 0 }) => {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  if (spec.host) return null; // rendered via Host.tsx
  const g = GEO[spec.build];
  const s = g.body;
  const pivotY = g.shY - 20;
  const headT = `translate(0 ${g.headDy}) rotate(${pose.head} 0 ${pivotY}) translate(0 ${pivotY}) scale(${g.head}) translate(0 -124)`;
  const k = Math.min(0.9, Math.max(0, fold));
  const drop = k * (BASE_Y - WAIST_Y);
  const upper = (body: React.ReactNode) => (
    <>
      <g transform={headT}><Head spec={spec} expr={expr} part="back" speaking={speaking} t={t} /></g>
      {body}
      <Bag kind={spec.bag} color={spec.bagColor} g={g} cx={CX} />
      <NeckWear kind={spec.neck} color={spec.neckColor} g={g} cx={CX} />
      <g transform={headT}><Head spec={spec} expr={expr} part="front" speaking={speaking} t={t} /></g>
      <FloatingHand side="r" up={pose.ru} fore={pose.rf} hand={hands.r} spec={spec} g={g} prop={hands.rProp} propTilt={hands.rPropTilt} item={hands.rItem} />
      <FloatingHand side="l" up={pose.lu} fore={pose.lf} hand={hands.l} spec={spec} g={g} prop={hands.lProp} propTilt={hands.lPropTilt} item={hands.lItem} />
    </>
  );
  return (
    <g transform={`translate(0 ${600 - 600 * s - pose.bob}) scale(${s})`}>
      {spec.cape && <g transform={`translate(0 ${drop}) rotate(${pose.lean} 0 ${BASE_Y})`}><Cape color={spec.cape} g={g} /></g>}
      <g transform={`rotate(${pose.lean} 0 ${BASE_Y})`}>
        {k <= 0 ? upper(<PawnBody spec={spec} g={g} pose={pose} />) : (
          <>
            <defs>
              <clipPath id={`up${uid}`} clipPathUnits="userSpaceOnUse"><rect x={-600} y={-1200} width={1200} height={1200 + WAIST_Y} /></clipPath>
              <clipPath id={`lo${uid}`} clipPathUnits="userSpaceOnUse"><rect x={-600} y={WAIST_Y} width={1200} height={800} /></clipPath>
            </defs>
            {/* folded deep (on the ground, squatting, kneeling): the folded legs spread wider at the base */}
            <g transform={`translate(${CX} ${BASE_Y}) scale(${1 + Math.max(0, k - 0.35) * 0.6} ${1 - k}) translate(${-CX} ${-BASE_Y})`} clipPath={`url(#lo${uid})`}>
              <PawnBody spec={spec} g={g} pose={pose} />
            </g>
            {k >= 0.45 && <Lap spec={spec} g={g} k={k} />}
            <g transform={`translate(0 ${drop})`}>
              {upper(<g clipPath={`url(#up${uid})`}><PawnBody spec={spec} g={g} pose={pose} /></g>)}
            </g>
          </>
        )}
      </g>
    </g>
  );
};

type Era = "viet" | "west" | "modern" | "uniform";
const MODERN_TOPS = ["tshirt", "polo", "shirt", "tank", "hoodie", "suit", "overalls", "sweater", "tee_jacket", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc", "ao_gile", "ao_hoc_sinh", "lab_coat", "apron"];
const VIET_TOPS = ["tu_than", "yem", "ao_dai", "ba_ba", "ao_co_tau", "ao_the", "ao_bong", "ao_may_o", "ao_toi"];
const UNIFORM_TOPS = ["armour", "ao_linh", "monk"];
export const eraOf = (spec: Spec): Era => {
  const k = spec.top.kind as string;
  if (UNIFORM_TOPS.includes(k)) return "uniform";
  if (MODERN_TOPS.includes(k)) return "modern";
  if (VIET_TOPS.includes(k) || ["non_la", "mo_qua", "canh_chuon", "black_hat", "turban"].includes(spec.head ?? "")) return "viet";
  return "west";
};
// tops a crowd member may wear instead of the group's (same era, same kind of person)
const SWAP: Record<string, string[]> = {
  tunic: ["tunic", "tunic", "short_shirt"], short_shirt: ["short_shirt", "tunic"],
  ba_ba: ["ba_ba", "ao_co_tau", "tunic"], ao_co_tau: ["ao_co_tau", "ba_ba"], tu_than: ["tu_than", "tu_than", "ba_ba", "ao_co_tau"],
  tshirt: ["tshirt", "polo", "shirt", "hoodie", "sweater", "tee_jacket", "ao_so_mi_hoa", "tank"], polo: ["polo", "tshirt", "shirt", "sweater", "ao_so_mi_hoa"],
  shirt: ["shirt", "polo", "tshirt", "sweater", "ao_gile"], hoodie: ["hoodie", "tshirt", "tee_jacket", "sweater"], sweater: ["sweater", "shirt", "hoodie", "polo"],
  suit: ["suit", "suit", "shirt", "ao_gile"], tee_jacket: ["tee_jacket", "hoodie", "tshirt", "shirt"],
  apron: ["apron", "apron", "shirt", "polo"], kimono: ["kimono", "kimono", "tunic"],
};
const CLOTH: Record<Era, string[]> = {
  west: ["#7B5E47", "#8A6A4E", "#6E5A3E", "#5E6E4A", "#7A4E3E", "#4E5A6E", "#8E7A5A", "#6A4A5A", "#9A8A6A", "#5A4A3A", "#7E3E34", "#4A5E5A", "#A0764A", "#5C6B7A", "#7D6B8A", "#9A5A3A"],
  viet: ["#7B5E47", "#5A4A3A", "#3E3A36", "#6E5A3E", "#8A6A4E", "#4A4E5A", "#2E2A28", "#7A4E3E", "#5E6E4A", "#9A7A55", "#B86B77", "#4A6A6E"],
  modern: ["#D95D43", "#4A7298", "#E8B83A", "#3E8A5A", "#F5F3EE", "#2E323B", "#C0508A", "#7A5AC0", "#E07A3A", "#5FA8CF", "#8E2F3A", "#A0A8B0", "#6E8E3E", "#F07A8C", "#2C4E7A", "#D8C08A"],
  uniform: [],
};
const HAIR_COLS: Record<Era, string[]> = {
  west: ["#28272D", "#3A2A20", "#5A3A22", "#7A4A2A", "#A0603A", "#C8A060", "#8A6A4A", "#E0C080"],
  viet: ["#28272D", "#28272D", "#2E2624", "#3A2E28"],
  modern: ["#28272D", "#3A2A20", "#5A3A22", "#A0603A", "#C8A060", "#7A4A6A", "#28272D", "#8A5A3A"],
  uniform: ["#28272D", "#3A2A20", "#5A3A22"],
};
const SKINS: Record<Era, string[]> = {
  west: ["#FCE7DC", "#F6D7C2", "#EFC9AE", "#F8DCC8", "#E8B994", "#D9A27A"],
  viet: ["#FCE7DC", "#F6D7C2", "#EFC9AE", "#F8DCC8", "#E8B994"],
  modern: ["#FCE7DC", "#F6D7C2", "#EFC9AE", "#E8B994", "#D9A27A", "#C68A63", "#A86F4E", "#8A5A3E"],
  uniform: ["#FCE7DC", "#F6D7C2", "#EFC9AE", "#E8B994", "#D9A27A"],
};
const HAIR_M: Record<Era, HairStyle[]> = {
  west: ["short", "side_part", "curly", "wavy", "receding", "buzz", "bald", "spiky", "man_bun", "short", "tucked"],
  viet: ["topknot", "topknot", "short", "bald", "receding", "buzz", "tuft"],
  modern: ["short", "side_part", "spiky", "buzz", "curly", "afro", "wavy", "receding", "mohawk", "man_bun", "bald", "short"],
  uniform: ["short", "buzz", "bald", "receding"],
};
const HAIR_F: Record<Era, HairStyle[]> = {
  west: ["long", "long_wavy", "braid", "bun_f", "updo", "bob", "ponytail", "tucked", "pigtails"],
  viet: ["bun_f", "bun_f", "long", "braid", "tucked", "scarf"],
  modern: ["bob", "pixie", "ponytail", "long", "long_wavy", "hime", "afro", "bun_f", "updo", "pigtails"],
  uniform: ["bun_f", "ponytail", "bob"],
};
const HATS: Record<Era, (typeof HEADS)[number][]> = {
  west: ["straw_hat", "beret", "kerchief", "hood", "bandana", "coif", "bowler", "top_hat", "cap"],
  viet: ["non_la", "non_la", "kerchief", "headband", "mo_qua", "khan_dong", "mu_coi"],
  modern: ["cap", "beanie", "straw_hat", "beret", "bandana", "bowler", "cap", "fedora", "mu_coi", "hard_hat"],
  uniform: [],
};
const HATS_F: Record<Era, (typeof HEADS)[number][]> = {
  west: ["kerchief", "coif", "straw_hat", "veil", "flower", "hood", "wreath"],
  viet: ["non_la", "non_la", "kerchief", "flower", "khan_vanh"],
  modern: ["beanie", "cap", "beret", "straw_hat", "flower", "sun_hat"],
  uniform: [],
};
const KEEP_HAIR = ["mu_coi", "khan_dong", "khan_vanh", "police_cap", "hard_hat", "grad_cap", "helmet_horn", "helmet_point", "crown", "non_la", "mo_qua", "turban", "space_helmet", "hood", "kerchief", "coif", "top_hat", "witch_hat", "chef_hat"];

/** A crowd member: deterministic variations so a group never looks like clones — build, face, nose, eyes, brows, marks,
 *  hair style and colour, skin, a hat, clothes colour (sometimes a neighbouring garment of the same era), a scarf or a bag.
 *  Choices follow the era of the group's clothes (a Vietnamese village never gets cowboy hats). Uniforms stay uniform. */
export function vary(spec: Spec, i: number): Spec {
  if (spec.animal) return spec;
  const r = (n: number) => (((Math.sin(i * 91.7 + n * 13.3) * 43758.5453) % 1) + 1) % 1;
  const pick = <T,>(xs: readonly T[], n: number): T => xs[Math.floor(r(n) * xs.length) % xs.length]!;
  const tint = (hex: string) => shadeOf(hex, 0.85 + 0.3 * r(1));
  const era = eraOf(spec), fem = female(spec.build), kid = ["girl", "boy", "child"].includes(spec.build);
  const uniform = era === "uniform";
  const build: Build = kid ? spec.build
    : fem ? (r(5) < 0.2 ? "oldwoman" : spec.build === "oldwoman" && r(5) < 0.6 ? "woman" : spec.build)
    : uniform ? pick(["adult", "adult", "big", "thin"] as const, 5)
    : pick(["adult", "adult", "thin", "big", "fat", "old"] as const, 5);
  const old = build === "old" || build === "oldwoman";
  const keepHair = spec.head != null && KEEP_HAIR.includes(spec.head);
  const style: HairStyle = keepHair ? spec.hair.style : old && r(6) < 0.4 ? (fem ? "bun_f" : pick(["receding", "bald", "white_long", "short"] as const, 7)) : pick((fem ? HAIR_F : HAIR_M)[era], 2);
  const hairCol = old ? pick(["#CCCCCC", "#B8B4AE", "#9A958F", "#E6E2DA"], 8) : r(9) < 0.4 ? (spec.hair.color ?? "#28272D") : pick(HAIR_COLS[era], 9);
  const hats = (fem ? HATS_F : HATS)[era];
  const head = spec.head ?? (hats.length && r(10) < 0.35 ? pick(hats, 11) : null);
  const headColor = spec.head ? spec.headColor : head ? pick(["#C8352E", "#3D6B8F", "#E2C46A", "#6E5A4A", "#2E2A28", "#8E2F3A", "#5E6E4A", "#B0503A", "#F4F1EA"], 12) : undefined;
  const kind = !uniform && SWAP[spec.top.kind] && r(13) < 0.45 ? pick(SWAP[spec.top.kind]!, 14) : spec.top.kind;
  const main = uniform ? tint(spec.top.main) : r(15) < 0.6 ? pick(CLOTH[era], 16) : tint(spec.top.main);
  const marks = (["freckles", "mole", "bags", "scar"] as const).filter((_, k) => r(30 + k) < (k === 3 ? 0.05 : 0.14));
  const neck = uniform || kid ? null : r(20) < 0.18 ? pick(fem ? (["scarf", "necklace", "pearls"] as const) : era === "modern" ? (["scarf", "tie", "bowtie"] as const) : (["scarf", "scarf", "necklace"] as const), 21) : null;
  return {
    ...spec,
    build,
    hair: { ...spec.hair, style, color: hairCol },
    beard: fem || kid ? null : r(3) < 0.18 ? { style: "moustache", color: hairCol } : r(3) < 0.3 ? { style: "stubble", color: "#28272D" } : r(3) < 0.4 ? { style: old ? "long" : "full", color: hairCol } : r(3) < 0.46 ? { style: "goatee", color: hairCol } : spec.beard ?? null,
    head, headColor,
    top: { ...spec.top, kind: kind as Spec["top"]["kind"], main, shade: undefined, trim: r(17) < 0.5 ? spec.top.trim : undefined },
    bottom: { ...spec.bottom, color: r(18) < 0.5 ? tint(spec.bottom.color) : pick(["#2E2825", "#3A3530", "#4A3B2E", "#2E323B", "#5A4A3A", "#3E4A5A"], 19) },
    skin: pick(SKINS[era], 4),
    face: pick(FACES, 22), nose: pick(NOSES, 23), eyes: pick(["small", "normal", "normal", "big"] as const, 24), browStyle: pick(BROW_STYLES, 25),
    marks: old ? [...marks, "wrinkles"] : marks,
    neck, neckColor: neck ? pick(["#C8352E", "#3D6B8F", "#E2C46A", "#5E6E4A", "#7A4E8C"], 26) : undefined,
    bag: !uniform && !kid && r(27) < 0.15 ? pick(BAGS, 28) : null, bagColor: pick(["#8A5A32", "#6E4A2C", "#A97B4A", "#5A4A3A"], 29),
  };
}

const LEGACY_HAIR: Partial<Record<HairStyle, HairStyle>> = { afro: "curly", mohawk: "spiky", side_part: "short", wavy: "short", long_wavy: "long", pigtails: "two_buns", buzz: "short", receding: "bald", man_bun: "topknot", pixie: "bob", hime: "long", updo: "bun_f", tucked: "bob", messy: "spiky" };
const LEGACY_HEAD: Partial<Record<(typeof HEADS)[number], (typeof HEADS)[number] | null>> = { cap: "headband", beanie: "headband", straw_hat: "non_la", top_hat: "black_hat", beret: null, bandana: "headband", chef_hat: null, cowboy_hat: "non_la", witch_hat: null, wreath: "flower", hood: "turban", veil: "tiara", kerchief: "turban", bowler: "black_hat", coif: "turban",
  mu_coi: "helmet_point", khan_dong: "turban", khan_vanh: "turban", police_cap: "headband", nurse_cap: null, grad_cap: null, hard_hat: "helmet_point", fedora: "black_hat",
  sun_hat: "non_la", santa_hat: null, party_hat: null };
/** For kits that only know the older shelf (Chibi clips, Host): newer hair / hats mapped to their nearest older one. */
export const legacySpec = (spec: Spec): Spec => ({
  ...spec,
  hair: { ...spec.hair, style: LEGACY_HAIR[spec.hair.style] ?? spec.hair.style },
  head: spec.head && spec.head in LEGACY_HEAD ? LEGACY_HEAD[spec.head] ?? null : spec.head,
  top: spec.top.kind in LEGACY_TOP ? { ...spec.top, kind: LEGACY_TOP[spec.top.kind]! } : spec.top,
});
const LEGACY_TOP: Partial<Record<(typeof TOPS)[number], (typeof TOPS)[number]>> = { lab_coat: "tee_jacket", apron: "tshirt", kimono: "robe" };

// ── ready-made characters ────────────────────────────────────────────────────
export const NARRATOR: Spec = {
  build: "adult", host: true, skin: "#FCE7DC", hair: { style: "narrator", color: "#2D2624" }, glasses: "round", feet: "shoes",
  top: { kind: "tee_jacket", main: "#2C6B6E", shade: "#1F5053", under: "#F7F5EE" }, bottom: { kind: "pants", color: "#242933" },
};
export const MODERN_CAST: Record<string, Spec> = {
  "Học sinh nam": { build: "boy", hair: { style: "short", color: "#28272D" }, top: { kind: "ao_hoc_sinh", main: "#F5F3EE", trim: "#D8352F" }, bottom: { kind: "pants", color: "#252D42" }, feet: "shoes" },
  "Học sinh nữ": { build: "girl", hair: { style: "ponytail", color: "#28272D" }, top: { kind: "ao_hoc_sinh", main: "#F5F3EE", trim: "#D8352F" }, bottom: { kind: "skirt", color: "#252D42" }, feet: "shoes" },
  "Bố": { build: "adult", hair: { style: "short", color: "#28272D" }, top: { kind: "polo", main: "#4A7298", trim: "#2B4660" }, bottom: { kind: "pants", color: "#353A42" }, feet: "shoes" },
  "Mẹ": { build: "woman", hair: { style: "bun_f", color: "#28272D" }, top: { kind: "ba_ba", main: "#B86B77", shade: "#94505B" }, bottom: { kind: "pants", color: "#262328" }, feet: "sandals" },
  "Cô giáo": { build: "woman", hair: { style: "long", color: "#28272D" }, glasses: "square", top: { kind: "ao_dai", main: "#E07A8C", trim: "#F7D9DF" }, bottom: { kind: "pants", color: "#F5F3EE" }, feet: "shoes" },
  "Bác sĩ": { build: "adult", hair: { style: "short", color: "#28272D" }, glasses: "round", top: { kind: "suit", main: "#F5F6F8", under: "#4E82A8", trim: "#2B4660" }, bottom: { kind: "pants", color: "#353A42" }, feet: "shoes" },
  "Sếp": { build: "big", hair: { style: "bald", color: "#3A3638" }, beard: { style: "moustache", color: "#3A3638" }, top: { kind: "suit", main: "#2E323B", under: "#F4F1EA", trim: "#B83B2E" }, bottom: { kind: "pants", color: "#22252C" }, feet: "shoes" },
  "Thanh niên": { build: "adult", hair: { style: "spiky", color: "#28272D" }, top: { kind: "hoodie", main: "#D95D43", shade: "#B0422C" }, bottom: { kind: "shorts_striped", color: "#2B3550" }, feet: "shoes" },
};
/** 2026-12-13 kit pass: everyday Vietnamese / modern roles built from the new headwear and tops (KitNew preview). */
export const NEW_CAST: Record<string, Spec> = {
  "Bộ đội": { build: "adult", hair: { style: "short", color: "#28272D" }, head: "mu_coi", top: { kind: "ao_linh", main: "#6E7A4A", trim: "#4E5834" }, bottom: { kind: "pants", color: "#5E6A3E" }, feet: "sandals" },
  "Công an": { build: "adult", hair: { style: "short", color: "#28272D" }, head: "police_cap", top: { kind: "shirt", main: "#7A8A5A", trim: "#C8352E" }, bottom: { kind: "pants", color: "#3E4A34" }, feet: "shoes" },
  "Bác sĩ": { build: "adult", hair: { style: "side_part", color: "#28272D" }, glasses: "round", top: { kind: "lab_coat", main: "#F5F6F8", under: "#8FB4D6", trim: "#2C4E7A" }, bottom: { kind: "pants", color: "#353A42" }, feet: "shoes", neck: "tie", neckColor: "#2C4E7A" },
  "Y tá": { build: "woman", hair: { style: "bun_f", color: "#28272D" }, head: "nurse_cap", top: { kind: "lab_coat", main: "#F7F2F4", under: "#F7C6D4" }, bottom: { kind: "pants", color: "#F2EEF0" }, feet: "shoes" },
  "Đầu bếp": { build: "fat", hair: { style: "short", color: "#28272D" }, beard: { style: "moustache", color: "#28272D" }, head: "chef_hat", top: { kind: "apron", main: "#F5F3EE", trim: "#D95D43" }, bottom: { kind: "pants", color: "#2E323B" }, feet: "shoes" },
  "Kỹ sư": { build: "big", hair: { style: "buzz", color: "#28272D" }, head: "hard_hat", top: { kind: "ao_gile", main: "#F2873A", under: "#4A7298" }, bottom: { kind: "pants", color: "#2C4E7A" }, feet: "boots" },
  "Tân cử nhân": { build: "girl", hair: { style: "long", color: "#28272D" }, head: "grad_cap", top: { kind: "robe", main: "#1F2230", trim: "#E0B44C", under: "#E0B44C" }, bottom: { kind: "none", color: "#000000" }, feet: "shoes" },
  "Ông đồ": { build: "old", hair: { style: "white_long", color: "#EDEAE4" }, beard: { style: "long", color: "#F2F0EB" }, brows: "#E6E2DA", head: "khan_dong", top: { kind: "ao_the", main: "#2E3A5A", trim: "#C9A13B" }, bottom: { kind: "none", color: "#000000" }, feet: "clogs" },
  "Bà cụ khăn vành": { build: "oldwoman", hair: { style: "bun_f", color: "#B8B4AE" }, head: "khan_vanh", top: { kind: "ao_dai", main: "#6A3E5A", trim: "#C9A13B" }, bottom: { kind: "pants", color: "#1E1A1A" }, feet: "clogs", marks: ["wrinkles"] },
  "Quý ông": { build: "thin", hair: { style: "side_part", color: "#3A2418" }, beard: { style: "moustache", color: "#3A2418" }, head: "fedora", top: { kind: "suit", main: "#5A4A3E", under: "#F4F1EA", trim: "#8E2F2B" }, bottom: { kind: "pants", color: "#3A3530" }, feet: "shoes" },
  "Cô gái đi biển": { build: "woman", hair: { style: "long_wavy", color: "#5A3A22" }, head: "sun_hat", top: { kind: "dress", main: "#6FC0C8", trim: "#F7F2E8" }, bottom: { kind: "none", color: "#000000" }, feet: "sandals" },
  "Cô gái Nhật": { build: "woman", hair: { style: "hime", color: "#1E1A1A" }, top: { kind: "kimono", main: "#C8506A", under: "#F7E7C6", trim: "#2E3A5A" }, bottom: { kind: "none", color: "#000000" }, feet: "clogs" },
  "Ông già Noel": { build: "fat", hair: { style: "white_long", color: "#F2F0EB" }, beard: { style: "full", color: "#F7F5F0" }, brows: "#F2F0EB", head: "santa_hat", top: { kind: "robe", main: "#D23A2E", trim: "#FAF7F0", under: "#1E1A1A" }, bottom: { kind: "none", color: "#000000" }, feet: "boots" },
  "Bé sinh nhật": { build: "child", hair: { style: "pigtails", color: "#28272D" }, head: "party_hat", top: { kind: "tshirt", main: "#F2C94C" }, bottom: { kind: "skirt", color: "#E07A8C" }, feet: "shoes", blush: true },
};
export const CAST: Record<string, Spec> = {
  "Gióng": { build: "child", hair: { style: "tuft" }, top: { kind: "yem", main: "#D23A2E" }, bottom: { kind: "shorts", color: "#7A5233" }, feet: "bare" },
  "Gióng lớn": { build: "big", hair: { style: "topknot" }, top: { kind: "armour", main: "#4E5864", trim: "#343B44", under: "#B0362E" }, bottom: { kind: "pants", color: "#3B3530" }, feet: "boots", cape: "#C0392B" },
  "Bà mẹ": { build: "oldwoman", hair: { style: "scarf", color: "#9A958F" }, headColor: "#2A2422", top: { kind: "tunic", main: "#8A6A4E", trim: "#5E4634", under: "#3A2E26" }, bottom: { kind: "skirt", color: "#2A2422" }, feet: "bare" },
  "Vua Hùng": { build: "old", hair: { style: "white_long", color: "#EDEAE4" }, beard: { style: "long", color: "#F2F0EB" }, brows: "#E6E2DA", head: "crown", top: { kind: "robe", main: "#8A5A2B", trim: "#D4A73C", under: "#D4A73C" }, bottom: { kind: "none", color: "#000000" }, feet: "shoes" },
  "Sứ giả": { build: "adult", hair: { style: "short" }, head: "black_hat", top: { kind: "robe", main: "#C0392B", trim: "#1E1A1A", under: "#1E1A1A" }, bottom: { kind: "none", color: "#000000" }, feet: "boots" },
  "Tướng giặc Ân": { build: "big", hair: { style: "short" }, beard: { style: "full", color: "#1E1A1A" }, head: "helmet_horn", top: { kind: "armour", main: "#6B4F33", trim: "#4A3522", under: "#8E2F2B" }, bottom: { kind: "pants", color: "#3B2A1E" }, feet: "boots" },
  "Quân giặc Ân": { build: "adult", hair: { style: "short" }, beard: { style: "moustache", color: "#1E1A1A" }, head: "helmet_point", top: { kind: "armour", main: "#5C5048", trim: "#3E352F", under: "#6B2A24" }, bottom: { kind: "pants", color: "#3B332D" }, feet: "boots" },
  "Dân làng": { build: "adult", hair: { style: "topknot" }, top: { kind: "tunic", main: "#9C7A55", trim: "#6E5238", under: "#5A4330" }, bottom: { kind: "pants", color: "#4A3B2E" }, feet: "bare" },
};
export const TAM_CAM_CAST: Record<string, Spec> = {
  "Tấm": { build: "woman", hair: { style: "bun_f" }, head: "non_la", top: { kind: "tu_than", main: "#8C6B4A", under: "#D9443A", trim: "#E7C46A" }, bottom: { kind: "skirt", color: "#2A2422" }, feet: "bare" },
  "Tấm (hoàng hậu)": { build: "woman", hair: { style: "long" }, head: "tiara", top: { kind: "dress", main: "#E07A8C", trim: "#E7C46A" }, bottom: { kind: "none", color: "#000000" }, feet: "clogs" },
  "Cám": { build: "woman", hair: { style: "two_buns" }, head: "flower", headColor: "#F07A8C", top: { kind: "tu_than", main: "#C98A3B", under: "#D8352F", trim: "#F2C94C" }, bottom: { kind: "skirt", color: "#3B2A22" }, feet: "clogs" },
  "Dì ghẻ": { build: "oldwoman", hair: { style: "bun_f", color: "#3A3330" }, head: "mo_qua", headColor: "#1E1A1A", top: { kind: "tu_than", main: "#4E3E36", under: "#7A3B2E", trim: "#B8862E" }, bottom: { kind: "skirt", color: "#1E1A1A" }, feet: "clogs" },
  "Ông Bụt": { build: "old", hair: { style: "white_long", color: "#EDEAE4" }, beard: { style: "long", color: "#F2F0EB" }, brows: "#E6E2DA", top: { kind: "robe", main: "#EAE4D3", trim: "#C9A13B", under: "#C9A13B" }, bottom: { kind: "none", color: "#000000" }, feet: "sandals" },
  "Nhà vua": { build: "adult", hair: { style: "topknot" }, beard: { style: "moustache", color: "#221919" }, head: "turban", headColor: "#8E2F2B", top: { kind: "robe", main: "#B83B2E", trim: "#E7C46A", under: "#E7C46A" }, bottom: { kind: "none", color: "#000000" }, feet: "shoes" },
  "Bà hàng nước": { build: "oldwoman", hair: { style: "scarf", color: "#9A958F" }, headColor: "#3A2E26", top: { kind: "tunic", main: "#7A6A58", trim: "#52463A", under: "#3A2E26" }, bottom: { kind: "skirt", color: "#2A2422" }, feet: "bare" },
  "Lính triều đình": { build: "adult", hair: { style: "short" }, head: "helmet_point", headColor: "#6B7078", top: { kind: "armour", main: "#6E2E2A", trim: "#C9A13B", under: "#3A241E" }, bottom: { kind: "pants", color: "#2E2622" }, feet: "boots" },
};
