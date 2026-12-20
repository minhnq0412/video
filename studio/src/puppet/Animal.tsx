/** Vector animal & creature puppet — matches Character.tsx ("classic") ink weight, palette, and KIT_VIEWBOX ("-260 -160 520 760").
 *  Covers all common story/folk-tale animals so AI never draws mismatched character sprites. Ground at y ≈ 590, centre x = 0. */
import React from "react";
import { shadeOf, type Spec } from "./Character";
import type { Expr, Pose } from "./rig";

export const ANIMALS = [
  "phoenix", "bird", "rooster", "fish", "tiger", "bear", "fox", "dog", "cat",
  "horse", "buffalo", "pig", "goat", "deer", "elephant", "turtle", "frog",
  "crab", "dragon", "rabbit", "monkey", "mouse",
] as const;
export type AnimalKind = (typeof ANIMALS)[number];

const INK_C = "#141212";
const INK = 6.2;
const cap = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

const DEFAULTS: Record<AnimalKind, { main: string; accent: string; belly: string }> = {
  phoenix:  { main: "#D9482B", accent: "#F5B82E", belly: "#FDE29C" },
  bird:     { main: "#5B8FA8", accent: "#F2C14E", belly: "#EEF4F7" },
  rooster:  { main: "#F2EDE4", accent: "#D93829", belly: "#FFF8EE" },
  fish:     { main: "#F27B35", accent: "#FFD166", belly: "#FFF0D6" },
  tiger:    { main: "#E88B2E", accent: "#2A211C", belly: "#FFF0D4" },
  bear:     { main: "#7A4E32", accent: "#4A2E1B", belly: "#D9B89C" },
  fox:      { main: "#DF6228", accent: "#FFFFFF", belly: "#FFF3E6" },
  dog:      { main: "#C68B59", accent: "#8C5835", belly: "#F5E2CE" },
  cat:      { main: "#E8994A", accent: "#A85D25", belly: "#FFF1DF" },
  horse:    { main: "#8B5A3C", accent: "#2D221E", belly: "#C99A7A" },
  buffalo:  { main: "#52545C", accent: "#2D2D32", belly: "#8C8F99" },
  pig:      { main: "#F4A6B8", accent: "#D9758E", belly: "#FFD6E0" },
  goat:     { main: "#EDE8DF", accent: "#8C7A6B", belly: "#FFFFFF" },
  deer:     { main: "#C48246", accent: "#7A4B24", belly: "#F5DEC2" },
  elephant: { main: "#8F99A6", accent: "#626C78", belly: "#C8D0D9" },
  turtle:   { main: "#4A8B5C", accent: "#D4A43C", belly: "#E5D399" },
  frog:     { main: "#5FA84E", accent: "#3B7530", belly: "#D8F0A8" },
  crab:     { main: "#D94432", accent: "#F27B35", belly: "#FFD0B8" },
  dragon:   { main: "#2E8B6B", accent: "#F2C14E", belly: "#CBE8B9" },
  rabbit:   { main: "#F2ECE4", accent: "#F4A6B8", belly: "#FFFFFF" },
  monkey:   { main: "#9E643B", accent: "#EBC8A6", belly: "#F2D7BA" },
  mouse:    { main: "#A8ABB5", accent: "#F2A2B2", belly: "#E4E6EB" },
};

const AnimalEyes: React.FC<{ x: number; y: number; expr: Expr; gap?: number; scale?: number }> = ({ x, y, expr, gap = 36, scale = 1 }) => {
  const angry = expr === "angry" || expr === "furious" || expr === "determined";
  const sad = expr === "sad" || expr === "cry" || expr === "wail" || expr === "worried" || expr === "tired";
  const wide = expr === "shocked" || expr === "surprised" || expr === "scared";
  const happy = expr === "happy" || expr === "joy" || expr === "laugh" || expr === "proud" || expr === "smug";
  const closed = expr === "sleepy" || expr === "pain";
  const r = (wide ? 17 : 14) * scale;

  return (
    <g transform={`translate(${x} ${y})`}>
      {[-gap / 2, gap / 2].map((ex, i) => {
        const dir = i === 0 ? 1 : -1;
        return (
          <g key={i} transform={`translate(${ex} 0)`}>
            {closed ? (
              <path d={`M${-r},${2} Q0,${expr === "pain" ? -8 : 10} ${r},${2}`} fill="none" stroke={INK_C} strokeWidth={5} {...cap} />
            ) : happy && expr === "laugh" ? (
              <path d={`M${-r},4 Q0,${-r} ${r},4`} fill="none" stroke={INK_C} strokeWidth={5} {...cap} />
            ) : (
              <>
                <circle cx={0} cy={0} r={r} fill="#FFFFFF" stroke={INK_C} strokeWidth={4.5} />
                <circle cx={dir * 1.5} cy={1} r={wide ? r * 0.42 : r * 0.52} fill={INK_C} />
                <circle cx={dir * 3.5} cy={-r * 0.25} r={r * 0.22} fill="#FFFFFF" />
              </>
            )}
            {angry && <line x1={-r * 0.9} y1={-r - (dir > 0 ? 8 : 2)} x2={r * 0.9} y2={-r - (dir > 0 ? 2 : 8)} stroke={INK_C} strokeWidth={5.5} {...cap} />}
            {sad && <line x1={-r * 0.9} y1={-r - (dir > 0 ? 1 : 9)} x2={r * 0.9} y2={-r - (dir > 0 ? 9 : 1)} stroke={INK_C} strokeWidth={5} {...cap} />}
            {expr === "sly" && <line x1={-r} y1={-r + 2} x2={r} y2={-r - 3} stroke={INK_C} strokeWidth={5} {...cap} />}
          </g>
        );
      })}
    </g>
  );
};


/** Side-view four-legged form (facing right) for big animals people ride or that walk on all fours: horse, buffalo,
 *  elephant, deer, tiger, bear, dog, goat, pig, fox, cat. Back (saddle) at y ≈ 285 of the 760-unit box; feet at 590. */
export const MOUNTABLE = new Set(["horse", "buffalo", "elephant", "deer", "tiger", "bear", "dog", "goat", "pig", "fox", "cat", "monkey"]);
export const ALWAYS_QUAD = new Set(["horse", "elephant"]);

/** Dogs, cats and foxes on four legs, seen from the side, facing right: round body, big head with a snout, floppy (dog) or
 *  pointed (cat / fox) ears, a collar, a wagging tail. About knee-high to a person. */
const SmallQuad: React.FC<{ kind: AnimalKind; main: string; accent: string; belly: string; expr: Expr; t: number; speaking: boolean; walking: boolean; sitting: boolean }> = ({
  kind, main, accent, belly, expr, t, speaking, walking }) => {
  const dark = shadeOf(main, 0.82);
  const step = walking ? Math.sin(t * 9) * 14 : 0;
  const wag = Math.sin(t * (kind === "dog" ? 7 : 2.5)) * (kind === "dog" ? 14 : 6);
  const dog = kind === "dog", fox = kind === "fox";
  const snout = fox ? "#F4F1EA" : belly;
  const mouth = speaking ? 6 + 10 * Math.abs(Math.sin(t * 14)) : 0;
  const happy = expr === "joy" || expr === "happy" || expr === "laugh" || expr === "proud";
  const sad = expr === "sad" || expr === "cry" || expr === "wail" || expr === "tired";
  const ln = { stroke: INK_C, strokeWidth: INK, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
  const leg = (x: number, a: number, col: string) => (
    <g transform={`rotate(${a} ${x} 470)`}><rect x={x - 17} y={462} width={34} height={124} rx={14} fill={col} {...ln} /><ellipse cx={x + 6} cy={588} rx={24} ry={12} fill={col} {...ln} /></g>
  );
  return (
    <g transform="translate(0 600) scale(0.8) translate(0 -600)">
      <ellipse cx={10} cy={594} rx={170} ry={10} fill="#000" opacity={0.08} />
      {/* tail */}
      <g transform={`translate(-150 430) rotate(${wag - 20})`}>
        {fox ? <path d="M 0 0 Q -60 -30 -90 -110 Q -40 -90 -10 -40 Z" fill={main} {...ln} /> : <path d="M 0 0 Q -40 -30 -46 -96" fill="none" stroke={INK_C} strokeWidth={dog ? 24 : 18} strokeLinecap="round" />}
        {!fox && <path d="M 0 0 Q -40 -30 -46 -96" fill="none" stroke={main} strokeWidth={dog ? 12 : 8} strokeLinecap="round" />}
        {fox && <path d="M -70 -86 Q -84 -104 -90 -110 Q -78 -92 -60 -84 Z" fill="#F4F1EA" />}
      </g>
      {leg(-110, -step, dark)}{leg(90, step, dark)}
      {/* body */}
      <path d="M -160 440 Q -170 380 -110 370 L 90 366 Q 160 366 166 430 Q 168 492 120 500 L -120 504 Q -164 500 -160 440 Z" fill={main} {...ln} />
      <path d="M -100 470 Q 0 500 110 470 Q 0 488 -100 470 Z" fill={belly} opacity={0.7} />
      {leg(-70, step, main)}{leg(130, -step, main)}
      {/* head */}
      <g transform={`translate(150 330) rotate(${sad ? 8 : 0})`}>
        {dog ? null : <><path d="M -50 -46 L -40 -120 L 4 -66 Z" fill={main} {...ln} /><path d="M 14 -70 L 44 -126 L 66 -52 Z" fill={main} {...ln} /><path d="M -38 -60 L -36 -98 L -12 -70 Z M 26 -70 L 42 -104 L 54 -62 Z" fill={fox ? "#2A2A2A" : "#F2B8B8"} /></>}
        <circle cx={0} cy={0} r={78} fill={main} {...ln} />
        <ellipse cx={74} cy={30} rx={50} ry={34} fill={snout} {...ln} />
        <ellipse cx={116} cy={20} rx={14} ry={11} fill={INK_C} />
        {mouth > 0 ? <path d={`M 70 50 Q 96 ${52 + mouth} 116 46`} fill="#8C2D2D" {...ln} strokeWidth={5} /> : <path d={happy ? "M 76 46 Q 96 62 114 46" : sad ? "M 80 56 Q 96 46 112 56" : "M 80 52 L 110 50"} fill="none" stroke={INK_C} strokeWidth={5} strokeLinecap="round" />}
        {happy && !mouth && dog && <path d="M 92 56 Q 98 80 108 58" fill="#E8707A" stroke={INK_C} strokeWidth={4} />}
        {/* eye */}
        {happy ? <path d="M 14 -14 Q 28 -30 42 -14" fill="none" stroke={INK_C} strokeWidth={7} strokeLinecap="round" />
          : <g><ellipse cx={28} cy={-14} rx={11} ry={expr === "scared" || expr === "shocked" ? 16 : 13} fill={INK_C} /><circle cx={32} cy={-19} r={4} fill="#FFFFFF" />
            {sad && <path d="M 12 -34 L 44 -28" stroke={INK_C} strokeWidth={6} strokeLinecap="round" />}</g>}
        {/* floppy dog ear */}
        {dog && <path d="M -30 -66 Q -70 -40 -64 30 Q -50 54 -26 30 Q -12 -20 -10 -60 Z" fill={accent} {...ln} />}
      </g>
      {/* collar */}
      {dog && <path d="M 92 384 Q 120 420 160 404" fill="none" stroke={INK_C} strokeWidth={22} strokeLinecap="round" />}
      {dog && <path d="M 92 384 Q 120 420 160 404" fill="none" stroke="#C8352E" strokeWidth={12} strokeLinecap="round" />}
      {dog && <circle cx={128} cy={414} r={10} fill="#D9A93B" {...ln} strokeWidth={4} />}
    </g>
  );
};

const Quadruped: React.FC<{ kind: AnimalKind; main: string; accent: string; belly: string; expr: Expr; t: number; walking: boolean; speaking: boolean }> = ({
  kind, main, accent, belly, expr, t, walking, speaking }) => {
  const big = kind === "elephant" ? 1.25 : kind === "buffalo" || kind === "bear" ? 1.08 : kind === "dog" || kind === "fox" || kind === "cat" || kind === "pig" || kind === "goat" || kind === "monkey" ? 0.72 : 1;
  const sw = walking ? Math.sin(t * 7) * 18 : 0;
  const dark = shadeOf(main, 0.78);
  const legs: [number, number, string][] = [[-130, sw, dark], [110, -sw, dark], [-90, -sw, main], [150, sw, main]];
  const headY = kind === "elephant" ? 250 : kind === "pig" ? 330 : 215;
  const mouth = speaking ? 4 + 10 * Math.abs(Math.sin(t * 15)) : 0;
  return (
    <g transform={`translate(0 ${590 - 590 * big}) scale(${big})`}>
      {/* tail */}
      <g transform={`translate(-205 340) rotate(${Math.sin(t * 5) * 10})`}>
        {kind === "horse" ? <path d="M0,0 C-40,30 -50,110 -30,170 C-10,120 -5,60 10,20 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
          : <path d="M0,0 C-30,40 -40,90 -36,130" fill="none" stroke={INK_C} strokeWidth={12} {...cap} />}
      </g>
      {/* legs */}
      {legs.map(([x, a, col], i) => (
        <g key={i} transform={`rotate(${a} ${x} 430)`}>
          <rect x={x - 19} y={420} width={38} height={160} rx={14} fill={col} stroke={INK_C} strokeWidth={INK} />
          <rect x={x - 22} y={560} width={44} height={26} rx={8} fill={kind === "horse" || kind === "buffalo" || kind === "deer" || kind === "goat" ? "#2D221E" : accent} stroke={INK_C} strokeWidth={5} />
        </g>
      ))}
      {/* body */}
      <ellipse cx={0} cy={380} rx={210} ry={kind === "elephant" ? 120 : 95} fill={main} stroke={INK_C} strokeWidth={INK} />
      <ellipse cx={10} cy={420} rx={150} ry={42} fill={belly} opacity={0.6} />
      {kind === "tiger" && <g stroke={accent} strokeWidth={9} {...cap}>{[-120, -60, 0, 60, 120].map((x) => <line key={x} x1={x} y1={300} x2={x + 14} y2={350} />)}</g>}
      {/* neck + head */}
      <path d={kind === "elephant" ? "M150,300 L210,250 L250,330 L180,400 Z" : "M140,330 C170,280 190,250 220,220 L262,250 C230,290 210,340 190,400 Z"} fill={main} stroke={INK_C} strokeWidth={INK} {...cap} />
      {kind === "horse" && <path d="M146,320 C160,270 186,236 214,206 L196,200 C170,226 146,262 128,318 Z" fill={accent} stroke={INK_C} strokeWidth={5} {...cap} />}
      <g transform={`translate(255 ${headY})`}>
        {kind === "buffalo" && <path d="M-40,-30 C-90,-60 -80,-110 -40,-100 C-50,-80 -36,-60 -10,-46 Z M10,-44 C30,-90 70,-90 70,-60 C50,-64 34,-56 22,-36 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />}
        {kind === "deer" && <g stroke={accent} strokeWidth={10} fill="none" {...cap}><path d="M-20,-40 L-40,-110 M-32,-78 L-60,-86 M10,-40 L20,-110 M16,-80 L44,-90" /></g>}
        {kind === "goat" && <path d="M-10,-40 C-30,-90 -70,-90 -60,-60" fill="none" stroke={accent} strokeWidth={14} {...cap} />}
        {kind === "elephant" ? <ellipse cx={-50} cy={0} rx={60} ry={80} fill={main} stroke={INK_C} strokeWidth={INK} />
          : <polygon points={kind === "pig" ? "-30,-40 -10,-74 6,-38" : "-36,-40 -28,-96 -2,-48"} fill={main} stroke={INK_C} strokeWidth={INK} {...cap} />}
        <ellipse cx={20} cy={10} rx={kind === "horse" || kind === "deer" || kind === "goat" ? 82 : 66} ry={kind === "elephant" ? 70 : 50} transform={kind === "horse" ? "rotate(18 20 10)" : undefined} fill={main} stroke={INK_C} strokeWidth={INK} />
        {kind === "elephant" && <><path d="M70,20 C110,60 110,140 80,190" fill="none" stroke={INK_C} strokeWidth={34} {...cap} /><path d="M70,20 C110,60 110,140 80,190" fill="none" stroke={main} strokeWidth={22} {...cap} /></>}
        {kind === "pig" && <ellipse cx={80} cy={14} rx={18} ry={22} fill={accent} stroke={INK_C} strokeWidth={4.5} />}
        {(kind === "horse" || kind === "buffalo" || kind === "deer" || kind === "goat") && <ellipse cx={80} cy={34} rx={7} ry={5} fill={INK_C} />}
        {(kind === "dog" || kind === "fox" || kind === "cat" || kind === "tiger" || kind === "bear" || kind === "monkey") && <ellipse cx={80} cy={10} rx={11} ry={8} fill={INK_C} />}
        <AnimalEyes x={20} y={-10} expr={expr} gap={22} scale={0.75} />
        {mouth > 0 && <ellipse cx={66} cy={40} rx={12} ry={mouth} fill="#8C2D2D" stroke={INK_C} strokeWidth={4} />}
      </g>
    </g>
  );
};

export const Animal: React.FC<{ spec: Spec; pose: Pose; expr: Expr; speaking: boolean; t: number; quad?: boolean }> = ({ spec, pose, expr, speaking, t, quad }) => {
  const kind: AnimalKind = (spec.animal && ANIMALS.includes(spec.animal as AnimalKind) ? spec.animal : "bird") as AnimalKind;
  const def = DEFAULTS[kind];
  const main = spec.color || spec.top?.main || def.main;
  const accent = spec.accent || spec.top?.trim || def.accent;
  const belly = def.belly;
  const dark = shadeOf(main, 0.78);

  const openMouth = speaking ? 0.35 + 0.65 * Math.abs(Math.sin(t * 15)) : expr === "shocked" || expr === "wail" || expr === "laugh" ? 0.7 : 0;
  if (kind === "dog" || kind === "cat" || kind === "fox") {
    return <SmallQuad kind={kind} main={main} accent={accent} belly={belly} expr={expr} t={t} speaking={speaking}
      walking={Math.abs(pose.rt - pose.lt) > 3 || Math.abs(pose.rs) > 4} sitting={pose.bob < -6} />;
  }
  if (MOUNTABLE.has(kind) && (quad || ALWAYS_QUAD.has(kind))) {
    return <Quadruped kind={kind} main={main} accent={accent} belly={belly} expr={expr} t={t} walking={Math.abs(pose.rt - pose.lt) > 3 || Math.abs(pose.rs) > 4} speaking={speaking} />;
  }
  const flap = Math.sin(t * 9.5) * 18;
  const bob = pose.bob + Math.sin(t * 3.2) * 4;
  const nod = pose.head * 0.45;

  if (kind === "phoenix" || kind === "bird" || kind === "rooster") {
    const isPhoenix = kind === "phoenix";
    const isRooster = kind === "rooster";
    const beak = isRooster ? "#F2A93B" : accent;
    return (
      <g transform={`translate(0 ${bob})`}>
        {/* Tail feathers */}
        <g transform={`translate(-35 460) rotate(${Math.sin(t * 4) * 5})`}>
          <path d="M0,0 C-95,30 -165,95 -190,145 C-145,130 -90,100 -10,55 Z" fill={isRooster ? "#2D6A4F" : accent} stroke={INK_C} strokeWidth={INK} {...cap} />
          <path d="M-10,12 C-110,60 -160,125 -165,175 C-115,150 -65,115 0,48 Z" fill={isRooster ? "#1B4332" : main} stroke={INK_C} strokeWidth={INK} {...cap} />
          {isPhoenix && <path d="M-20,24 C-95,90 -130,148 -120,192 C-85,160 -50,120 -5,52 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />}
        </g>

        {/* Far wing */}
        <g transform={`translate(30 330) rotate(${-18 - flap})`}>
          <path d="M0,0 C65,-110 155,-145 195,-95 C175,-45 135,-10 95,12 C125,8 145,18 150,32 C105,45 55,40 0,25 Z" fill={dark} stroke={INK_C} strokeWidth={INK} {...cap} />
          {isPhoenix && <path d="M75,-60 C125,-98 170,-112 190,-90 C165,-58 125,-35 80,-20 Z" fill={accent} stroke={INK_C} strokeWidth={4.5} {...cap} />}
        </g>

        {/* Feet / talons */}
        <g stroke={INK_C} strokeWidth={5.5} fill="none" {...cap}>
          <path d="M-22,490 L-26,558 M-26,558 L-48,576 M-26,558 L-26,580 M-26,558 L-6,574" stroke={beak} strokeWidth={11} />
          <path d="M-22,490 L-26,558 M-26,558 L-48,576 M-26,558 L-26,580 M-26,558 L-6,574" stroke={INK_C} strokeWidth={5} />
          <path d="M24,490 L22,558 M22,558 L2,574 M22,558 L22,580 M22,558 L44,576" stroke={beak} strokeWidth={11} />
          <path d="M24,490 L22,558 M22,558 L2,574 M22,558 L22,580 M22,558 L44,576" stroke={INK_C} strokeWidth={5} />
        </g>

        {/* Body */}
        <ellipse cx={0} cy={415} rx={78} ry={96} fill={main} stroke={INK_C} strokeWidth={INK} />
        <ellipse cx={16} cy={425} rx={48} ry={66} fill={belly} stroke={INK_C} strokeWidth={4.5} />

        {/* Near wing */}
        <g transform={`translate(-35 355) rotate(${15 + flap})`}>
          <path d="M0,0 C-75,-105 -165,-135 -205,-80 C-180,-30 -140,0 -95,18 C-125,18 -148,28 -150,44 C-100,54 -45,42 0,24 Z" fill={main} stroke={INK_C} strokeWidth={INK} {...cap} />
          <path d="M-75,-52 C-130,-90 -175,-102 -198,-76 C-168,-45 -130,-22 -82,-12 Z" fill={accent} stroke={INK_C} strokeWidth={4.5} {...cap} />
        </g>

        {/* Head */}
        <g transform={`translate(8 275) rotate(${nod})`}>
          {isPhoenix ? (
            <path d="M-15,-58 C-45,-125 -85,-135 -95,-105 C-65,-95 -45,-70 -30,-48 M0,-62 C-15,-135 -50,-160 -62,-130 C-38,-112 -22,-80 -14,-56" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
          ) : isRooster ? (
            <path d="M-32,-56 C-34,-98 -8,-108 0,-74 C8,-112 36,-104 34,-66 C52,-88 64,-60 44,-46 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
          ) : (
            <path d="M-12,-58 C-28,-92 -48,-95 -52,-75 C-36,-68 -24,-58 -18,-50 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
          )}
          <circle cx={0} cy={0} r={66} fill={main} stroke={INK_C} strokeWidth={INK} />
          <AnimalEyes x={14} y={-8} expr={expr} gap={46} scale={0.95} />
          <g transform={`translate(34 14)`}>
            {isRooster && <ellipse cx={4} cy={28} rx={11} ry={16} fill={accent} stroke={INK_C} strokeWidth={4.5} />}
            <path d="M-12,-10 Q38,-14 54,10 Q22,12 -12,6 Z" fill={beak} stroke={INK_C} strokeWidth={5.5} {...cap} />
            <path d={`M-8,6 Q22,${10 + openMouth * 22} 42,${10 + openMouth * 24} Q14,${24 + openMouth * 18} -8,14 Z`} fill={shadeOf(beak, 0.85)} stroke={INK_C} strokeWidth={5} {...cap} />
          </g>
        </g>
      </g>
    );
  }

  if (kind === "fish") {
    return (
      <g transform={`translate(0 ${bob + 390})`}>
        <g transform={`translate(-105 0) rotate(${Math.sin(t * 7) * 10})`}>
          <path d="M0,0 C-55,-65 -105,-75 -115,-30 C-95,-5 -95,5 -115,30 C-105,75 -55,65 0,0 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
        </g>
        <path d="M-30,-78 C-10,-135 55,-130 68,-68 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
        <ellipse cx={0} cy={0} rx={118} ry={84} fill={main} stroke={INK_C} strokeWidth={INK} />
        <path d="M-50,35 Q15,78 92,35 Q45,80 -50,35 Z" fill={belly} />
        <path d="M-10,16 C-45,45 -52,78 -22,82 C8,76 18,46 8,18 Z" fill={accent} stroke={INK_C} strokeWidth={5.5} {...cap} />
        <AnimalEyes x={45} y={-16} expr={expr} gap={48} scale={0.95} />
        <ellipse cx={96} cy={22} rx={16} ry={8 + openMouth * 14} fill="#8C2D2D" stroke={INK_C} strokeWidth={5} />
      </g>
    );
  }

  if (kind === "turtle") {
    return (
      <g transform={`translate(0 ${bob})`}>
        <ellipse cx={-68} cy={552} rx={32} ry={24} fill={main} stroke={INK_C} strokeWidth={INK} />
        <ellipse cx={64} cy={552} rx={32} ry={24} fill={main} stroke={INK_C} strokeWidth={INK} />
        <path d="M-118,525 C-118,375 118,375 118,525 Z" fill={dark} stroke={INK_C} strokeWidth={INK} {...cap} />
        <path d="M-126,522 L126,522 C126,542 -126,542 -126,522 Z" fill={accent} stroke={INK_C} strokeWidth={INK} />
        <circle cx={0} cy={455} r={34} fill="none" stroke={accent} strokeWidth={5} />
        <g transform={`translate(115 445) rotate(${nod})`}>
          <circle cx={0} cy={0} r={54} fill={main} stroke={INK_C} strokeWidth={INK} />
          <AnimalEyes x={12} y={-10} expr={expr} gap={36} scale={0.85} />
          <path d={`M14,22 Q32,${24 + openMouth * 18} 46,20`} fill="none" stroke={INK_C} strokeWidth={5} {...cap} />
        </g>
      </g>
    );
  }

  if (kind === "frog") {
    return (
      <g transform={`translate(0 ${bob})`}>
        <ellipse cx={-78} cy={546} rx={40} ry={28} fill={dark} stroke={INK_C} strokeWidth={INK} />
        <ellipse cx={78} cy={546} rx={40} ry={28} fill={dark} stroke={INK_C} strokeWidth={INK} />
        <ellipse cx={0} cy={475} rx={86} ry={82} fill={main} stroke={INK_C} strokeWidth={INK} />
        <ellipse cx={0} cy={495} rx={58} ry={52} fill={belly} stroke={INK_C} strokeWidth={4} />
        <g transform={`translate(0 355) rotate(${nod})`}>
          <circle cx={-42} cy={-44} r={30} fill={main} stroke={INK_C} strokeWidth={INK} />
          <circle cx={42} cy={-44} r={30} fill={main} stroke={INK_C} strokeWidth={INK} />
          <ellipse cx={0} cy={0} rx={88} ry={56} fill={main} stroke={INK_C} strokeWidth={INK} />
          <AnimalEyes x={0} y={-44} expr={expr} gap={84} scale={1.05} />
          {openMouth > 0.1 ? (
            <ellipse cx={0} cy={18} rx={36} ry={8 + openMouth * 14} fill="#8C2D2D" stroke={INK_C} strokeWidth={5} />
          ) : (
            <path d="M-46,16 Q0,34 46,16" fill="none" stroke={INK_C} strokeWidth={5.5} {...cap} />
          )}
        </g>
      </g>
    );
  }

  if (kind === "crab") {
    const snap = Math.sin(t * 7) * 10;
    return (
      <g transform={`translate(0 ${bob})`}>
        {[-1, 1].map((s) => (
          <g key={s} stroke={INK_C} strokeWidth={7} fill="none" {...cap}>
            <path d={`M${s * 68},475 L${s * 124},498 L${s * 136},548`} />
            <path d={`M${s * 60},505 L${s * 112},532 L${s * 118},576`} />
          </g>
        ))}
        {/* Pincers */}
        <g transform={`translate(-108 355) rotate(${-10 + snap})`}>
          <circle cx={0} cy={0} r={38} fill={main} stroke={INK_C} strokeWidth={INK} />
          <path d="M-12,-34 L12,0 L28,-32" fill={belly} stroke={INK_C} strokeWidth={5} {...cap} />
        </g>
        <g transform={`translate(108 355) rotate(${10 - snap})`}>
          <circle cx={0} cy={0} r={38} fill={main} stroke={INK_C} strokeWidth={INK} />
          <path d="M-28,-32 L-12,0 L12,-34" fill={belly} stroke={INK_C} strokeWidth={5} {...cap} />
        </g>
        <ellipse cx={0} cy={468} rx={96} ry={72} fill={main} stroke={INK_C} strokeWidth={INK} />
        <AnimalEyes x={0} y={405} expr={expr} gap={68} scale={0.95} />
        <path d={`M-26,482 Q0,${494 + openMouth * 16} 26,482`} fill="none" stroke={INK_C} strokeWidth={5.5} {...cap} />
      </g>
    );
  }

  if (kind === "dragon") {
    return (
      <g transform={`translate(0 ${bob})`}>
        <path d="M-110,555 C-150,480 -65,420 0,430 C65,440 85,360 35,310" fill="none" stroke={INK_C} strokeWidth={74} {...cap} />
        <path d="M-110,555 C-150,480 -65,420 0,430 C65,440 85,360 35,310" fill="none" stroke={main} strokeWidth={60} {...cap} />
        <g transform={`translate(22 250) rotate(${nod})`}>
          <path d="M-28,-58 L-48,-122 L-8,-66 M24,-58 L46,-122 L40,-54" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
          <rect x={-64} y={-62} width={132} height={116} rx={50} fill={main} stroke={INK_C} strokeWidth={INK} />
          <AnimalEyes x={14} y={-12} expr={expr} gap={48} scale={0.95} />
          <path d={`M-16,24 Q20,${26 + openMouth * 22} 54,22`} fill="none" stroke={INK_C} strokeWidth={5.5} {...cap} />
        </g>
      </g>
    );
  }

  // Upright cute vector animals: tiger, bear, fox, dog, cat, horse, buffalo, pig, goat, deer, elephant, rabbit, monkey, mouse
  const isRabbit = kind === "rabbit";
  const isBear = kind === "bear";
  const isMonkey = kind === "monkey";
  const isMouse = kind === "mouse";
  const isElephant = kind === "elephant";
  const isPig = kind === "pig";
  const isBuffalo = kind === "buffalo";
  const isGoat = kind === "goat";
  const isDeer = kind === "deer";
  const isHorse = kind === "horse";
  const isCat = (kind as string) === "cat" || kind === "tiger";
  const isFox = (kind as string) === "fox";
  const isTiger = kind === "tiger";

  return (
    <g transform={`translate(0 ${bob})`}>
      {/* Tail */}
      <g transform={`translate(-64 475) rotate(${Math.sin(t * 6) * 12})`}>
        {isRabbit || isBear || isDeer ? (
          <circle cx={-18} cy={0} r={24} fill={isRabbit ? "#FFFFFF" : main} stroke={INK_C} strokeWidth={INK} />
        ) : isPig ? (
          <path d="M0,0 C-30,-25 -55,15 -35,28 C-20,36 -18,12 -45,4" fill="none" stroke={INK_C} strokeWidth={12} {...cap} />
        ) : isMouse ? (
          <path d="M0,10 C-65,30 -120,-20 -130,-75" fill="none" stroke={accent} strokeWidth={10} {...cap} />
        ) : (
          <>
            <path d="M0,0 C-65,-15 -95,-75 -62,-105 C-42,-118 -25,-95 -45,-65" fill="none" stroke={INK_C} strokeWidth={isHorse || isFox ? 28 : 20} {...cap} />
            <path d="M0,0 C-65,-15 -95,-75 -62,-105 C-42,-118 -25,-95 -45,-65" fill="none" stroke={isFox ? main : accent} strokeWidth={isHorse || isFox ? 16 : 10} {...cap} />
          </>
        )}
      </g>

      {/* Body */}
      <path d={`M${isBear || isBuffalo || isElephant ? -82 : -68},582 L${isBear || isBuffalo || isElephant ? -74 : -62},430 C-60,365 60,365 ${isBear || isBuffalo || isElephant ? 74 : 62},430 L${isBear || isBuffalo || isElephant ? 82 : 68},582 Z`} fill={main} stroke={INK_C} strokeWidth={INK} {...cap} />
      <ellipse cx={6} cy={475} rx={38} ry={66} fill={belly} stroke={INK_C} strokeWidth={4} />
      {isTiger && (
        <g stroke={accent} strokeWidth={7} {...cap}>
          <line x1={-60} y1={430} x2={-34} y2={435} />
          <line x1={-64} y1={465} x2={-36} y2={468} />
          <line x1={60} y1={430} x2={34} y2={435} />
          <line x1={64} y1={465} x2={36} y2={468} />
        </g>
      )}

      {/* Feet / hooves */}
      <ellipse cx={-34} cy={578} rx={22} ry={14} fill={accent} stroke={INK_C} strokeWidth={5.5} />
      <ellipse cx={36} cy={578} rx={22} ry={14} fill={accent} stroke={INK_C} strokeWidth={5.5} />

      {/* Head */}
      <g transform={`translate(4 282) rotate(${nod})`}>
        {/* Horns / Antlers */}
        {isBuffalo && (
          <>
            <path d="M-52,-42 C-102,-58 -118,-108 -86,-126 C-88,-96 -68,-74 -36,-62 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
            <path d="M52,-42 C102,-58 118,-108 86,-126 C88,-96 68,-74 36,-62 Z" fill={accent} stroke={INK_C} strokeWidth={INK} {...cap} />
          </>
        )}
        {isGoat && (
          <>
            <path d="M-36,-58 C-56,-110 -82,-112 -74,-82" fill="none" stroke={accent} strokeWidth={16} {...cap} />
            <path d="M36,-58 C56,-110 82,-112 74,-82" fill="none" stroke={accent} strokeWidth={16} {...cap} />
          </>
        )}
        {isDeer && (
          <g stroke={accent} strokeWidth={10} fill="none" {...cap}>
            <path d="M-32,-62 L-56,-128 M-44,-95 L-72,-102 M-48,-112 L-30,-130" />
            <path d="M32,-62 L56,-128 M44,-95 L72,-102 M48,-112 L30,-130" />
          </g>
        )}

        {/* Ears */}
        {isRabbit ? (
          <>
            <ellipse cx={-32} cy={-110} rx={22} ry={66} transform="rotate(-10 -32 -110)" fill={main} stroke={INK_C} strokeWidth={INK} />
            <ellipse cx={-32} cy={-110} rx={11} ry={44} transform="rotate(-10 -32 -110)" fill={accent} />
            <ellipse cx={32} cy={-110} rx={22} ry={66} transform="rotate(10 32 -110)" fill={main} stroke={INK_C} strokeWidth={INK} />
            <ellipse cx={32} cy={-110} rx={11} ry={44} transform="rotate(10 32 -110)" fill={accent} />
          </>
        ) : isElephant ? (
          <>
            <ellipse cx={-88} cy={6} rx={44} ry={64} fill={main} stroke={INK_C} strokeWidth={INK} />
            <ellipse cx={88} cy={6} rx={44} ry={64} fill={main} stroke={INK_C} strokeWidth={INK} />
          </>
        ) : isMonkey ? (
          <>
            {[-1, 1].map((s) => <g key={s}><circle cx={s * 84} cy={6} r={32} fill={main} stroke={INK_C} strokeWidth={INK} /><circle cx={s * 84} cy={6} r={18} fill={belly} /></g>)}
          </>
        ) : isBear || isMouse ? (
          <>
            <circle cx={isMouse ? -62 : -60} cy={isMouse ? -48 : -44} r={isMouse ? 38 : 26} fill={main} stroke={INK_C} strokeWidth={INK} />
            <circle cx={isMouse ? -62 : -60} cy={isMouse ? -48 : -44} r={isMouse ? 22 : 13} fill={accent} />
            <circle cx={isMouse ? 62 : 60} cy={isMouse ? -48 : -44} r={isMouse ? 38 : 26} fill={main} stroke={INK_C} strokeWidth={INK} />
            <circle cx={isMouse ? 62 : 60} cy={isMouse ? -48 : -44} r={isMouse ? 22 : 13} fill={accent} />
          </>
        ) : isCat || isFox || isHorse || isGoat || isDeer ? (
          <>
            <polygon points="-58,-34 -74,-98 -18,-62" fill={main} stroke={INK_C} strokeWidth={INK} {...cap} />
            <polygon points="58,-34 74,-98 18,-62" fill={main} stroke={INK_C} strokeWidth={INK} {...cap} />
          </>
        ) : (
          <>
            <ellipse cx={-72} cy={4} rx={22} ry={48} transform="rotate(16 -72 4)" fill={accent} stroke={INK_C} strokeWidth={INK} />
            <ellipse cx={72} cy={4} rx={22} ry={48} transform="rotate(-16 72 4)" fill={accent} stroke={INK_C} strokeWidth={INK} />
          </>
        )}

        <circle cx={0} cy={0} r={74} fill={main} stroke={INK_C} strokeWidth={INK} />
        {isMonkey ? <path d="M 8 -40 Q -18 -64 -46 -40 Q -66 -6 -44 34 Q -18 62 8 60 Q 34 62 60 34 Q 82 -6 62 -40 Q 34 -64 8 -40 Z" fill={belly} stroke={INK_C} strokeWidth={4} />
          : !isElephant && !isBuffalo && <ellipse cx={8} cy={22} rx={44} ry={34} fill={belly} />}
        {isTiger && (
          <g stroke={accent} strokeWidth={6.5} {...cap}>
            <line x1={0} y1={-66} x2={0} y2={-42} />
            <line x1={-16} y1={-62} x2={-12} y2={-44} />
            <line x1={16} y1={-62} x2={12} y2={-44} />
          </g>
        )}
        <AnimalEyes x={10} y={-12} expr={expr} gap={48} scale={0.95} />

        {/* Nose / Trunk / Snout */}
        {isElephant ? (
          <>
            <path d="M6,8 C42,8 56,55 34,92 C22,106 2,96 14,82" fill="none" stroke={INK_C} strokeWidth={30} {...cap} />
            <path d="M6,8 C42,8 56,55 34,92 C22,106 2,96 14,82" fill="none" stroke={main} strokeWidth={18} {...cap} />
          </>
        ) : isPig ? (
          <>
            <ellipse cx={16} cy={14} rx={24} ry={16} fill={accent} stroke={INK_C} strokeWidth={4.5} />
            <circle cx={8} cy={14} r={4} fill={INK_C} />
            <circle cx={24} cy={14} r={4} fill={INK_C} />
          </>
        ) : (
          <ellipse cx={16} cy={12} rx={12} ry={8} fill={INK_C} />
        )}

        {/* Mouth */}
        {!isElephant && (
          openMouth > 0.1 ? (
            <ellipse cx={16} cy={32} rx={14} ry={5 + openMouth * 14} fill="#8C2D2D" stroke={INK_C} strokeWidth={4.5} />
          ) : (
            <path d="M2,28 Q16,38 30,28" fill="none" stroke={INK_C} strokeWidth={5} {...cap} />
          )
        )}
        {(isCat || isMouse) && (
          <g stroke={INK_C} strokeWidth={3.5} {...cap}>
            <line x1={-46} y1={14} x2={-78} y2={8} />
            <line x1={-46} y1={26} x2={-78} y2={30} />
            <line x1={56} y1={14} x2={88} y2={8} />
            <line x1={56} y1={26} x2={88} y2={30} />
          </g>
        )}
      </g>
    </g>
  );
};
