/** Dedicated Host / Narrator kit (studio/src/puppet/Host.tsx) — completely separate from the story-character kits
 *  (Character.tsx & Chibi.tsx). Tall, clean comic-presenter proportions with a full modular wardrobe:
 *  hair, glasses, beard, tops, sleeves, bottoms, shoes/sandals, props, expressions, and animated talking mouth.
 *  Feet at y ≈ 600, body centre x = 0, y down (viewBox "-260 -160 520 760"). */
import React from "react";
import type { Expr, Pose } from "./rig";
import { EXPR, legacySpec, MouthShape, Prop, shadeOf, type HandShape, type Hands, type MouthKind, type PropKind, type Spec } from "./Character";

const INK_C = "#181414";
const INK = 4.6;
const SKIN = "#FCE7DC";
const cap = { strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
const rotOf = (side: "r" | "l", a: number) => (side === "r" ? a : -a);

const talkMouth = (kind: MouthKind, speaking?: boolean, t = 0): MouthKind => {
  if (!speaking) return kind;
  const open = Math.sin(t * 14) > 0.05;
  if (!open) return kind === "none" ? "flat" : kind;
  if (kind === "none" || kind === "flat" || kind === "smile" || kind === "smirk" || kind === "pout") return "small";
  if (kind === "frown" || kind === "wavy") return "o";
  return kind;
};

const HostHand: React.FC<{ shape: HandShape; m: number; fill: string }> = ({ shape, m, fill }) => {
  const f = (x: number) => x * m;
  if (shape === "point") {
    return (
      <g>
        <path d={`M ${f(-6)} -4 L ${f(-4)} -46 Q ${f(2)} -53 ${f(8)} -45 L ${f(10)} -4 Z`} fill={fill} stroke={INK_C} strokeWidth={3.8} {...cap} />
        <path d={`M ${f(-16)} -8 Q ${f(-20)} 16 ${f(0)} 20 Q ${f(18)} 18 ${f(16)} -4 Q ${f(12)} -14 ${f(-16)} -8 Z`} fill={fill} stroke={INK_C} strokeWidth={3.8} {...cap} />
      </g>
    );
  }
  if (shape === "fist") return <ellipse cx={0} cy={0} rx={16} ry={15} fill={fill} stroke={INK_C} strokeWidth={3.8} />;
  return (
    <g>
      <path d={`M ${f(-14)} -4 Q ${f(-18)} 18 ${f(0)} 20 Q ${f(16)} 18 ${f(14)} -4 Q ${f(10)} -22 ${f(0)} -22 Q ${f(-10)} -22 ${f(-14)} -4 Z`} fill={fill} stroke={INK_C} strokeWidth={3.8} {...cap} />
      <path d={`M ${f(12)} -2 Q ${f(22)} -8 ${f(19)} 4 Q ${f(15)} 9 ${f(11)} 5`} fill={fill} stroke={INK_C} strokeWidth={3.8} {...cap} />
    </g>
  );
};

export const Host: React.FC<{ spec: Spec; pose: Pose; expr: Expr; hands?: Hands; speaking?: boolean; t?: number }> = ({
  spec: spec0, pose, expr, hands = { r: "relaxed", l: "relaxed" }, speaking = false, t = 0,
}) => {
  const spec = legacySpec(spec0);  // the host kit draws the older hair / hat shelf
  const skin = spec.skin ?? SKIN, sk2 = shadeOf(skin, 0.9), ink = INK_C;
  const main = spec.top.main, shade = spec.top.shade ?? shadeOf(main, 0.82), under = spec.top.under ?? "#F7F5EE", trim = spec.top.trim ?? shadeOf(main, 0.68);
  const hair = spec.hair.color ?? "#2D2624", hairHi = shadeOf(hair, 1.55);
  const b = spec.bottom.kind, pantCol = b === "none" ? main : spec.bottom.color;
  const isBareLeg = b === "shorts" || b === "shorts_striped" || b === "quan_xa_lon" || b === "skirt" || b === "none" || spec.top.kind === "loincloth";
  const sl = spec.sleeves ?? (["tshirt", "polo", "short_shirt", "ao_hoc_sinh", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc"].includes(spec.top.kind) ? "short" : ["tank", "ao_may_o", "yem", "loincloth"].includes(spec.top.kind) ? "bare" : "long");
  const upCol = sl === "bare" ? skin : main, foCol = sl === "long" ? main : skin;

  // Tall presenter proportions
  const sh = 62, shY = 214, waist = 402, cw = 62, ww = 56;
  const upper = 92, fore = 84, armW = 28;
  const hip = 22, hipY = 398, thigh = 96, shin = 94, legW = b === "pants" || b === "rolled" ? 36 : 30;
  const E = EXPR[expr];
  const mouth = talkMouth(E.mouth === "none" ? "smile" : E.mouth, speaking, t);
  const lowR = pose.ru <= 98, lowL = pose.lu <= 98;
  const headT = `rotate(${pose.head} 0 184) translate(0 184) scale(1.36) translate(0 -122)`;

  const renderArm = (side: "r" | "l", up: number, fo: number, hand: HandShape, pass: "outline" | "fill", prop?: PropKind | null, propTilt = 0) => {
    const sx = side === "r" ? -sh + 4 : sh - 4;
    const m = (side === "r" ? 1 : -1) * (hand === "present" ? -1 : 1);
    const shape: HandShape = hand === "present" ? "open" : hand;
    const reach = 1 + 0.3 * Math.min(1, Math.max(0, (up - 70) / 70));
    const U = upper * reach, F = fore * reach;
    return (
      <g key={`${side}-${pass}`} transform={`translate(${sx} ${shY + 14}) rotate(${rotOf(side, up)})`}>
        {pass === "outline" ? (
          <line x1={0} y1={0} x2={0} y2={U} stroke={ink} strokeWidth={armW + 2 * INK} {...cap} />
        ) : (
          <>
            <line x1={0} y1={0} x2={0} y2={U} stroke={upCol} strokeWidth={armW} {...cap} />
            {sl === "short" && <line x1={0} y1={U * 0.58} x2={0} y2={U} stroke={skin} strokeWidth={armW - 2} {...cap} />}
            {sl === "short" && <path d={`M ${-armW / 2} ${U * 0.55} Q 0 ${U * 0.6} ${armW / 2} ${U * 0.55}`} stroke={ink} strokeWidth={3.2} fill="none" {...cap} />}
          </>
        )}
        <g transform={`translate(0 ${U}) rotate(${rotOf(side, fo - up)})`}>
          {pass === "outline" ? (
            <>
              <line x1={0} y1={0} x2={0} y2={F - 4} stroke={ink} strokeWidth={armW - 2 + 2 * INK} {...cap} />
              {prop && (
                <>
                  <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="outline" />
                  <Prop kind={prop} tilt={rotOf(side, propTilt)} pass="fill" />
                </>
              )}
            </>
          ) : (
            <>
              <line x1={0} y1={0} x2={0} y2={F - 4} stroke={foCol} strokeWidth={armW - 2} {...cap} />
              {sl === "long" && <path d={`M ${-(armW - 2) / 2} ${F - 10} Q 0 ${F - 6} ${(armW - 2) / 2} ${F - 10}`} fill="none" stroke={ink} strokeWidth={INK * 0.7} {...cap} />}
              <g transform={`translate(0 ${F + 4}) rotate(180) scale(1.08)`}><HostHand shape={shape} m={m} fill={skin} /></g>
            </>
          )}
        </g>
      </g>
    );
  };

  const renderLeg = (side: "r" | "l", th: number, shAng: number, pass: "outline" | "fill" | "foot") => {
    const hx = side === "r" ? -hip : hip;
    const m = side === "r" ? -1 : 1;
    const thighCol = isBareLeg ? skin : pantCol;
    const shinCol = isBareLeg || b === "rolled" ? skin : pantCol;
    return (
      <g key={`${side}-${pass}`} transform={`translate(${hx} ${hipY}) rotate(${rotOf(side, th)})`}>
        {pass === "outline" && <line x1={0} y1={0} x2={0} y2={thigh} stroke={ink} strokeWidth={legW + 2 * INK} {...cap} />}
        {pass === "fill" && <line x1={0} y1={0} x2={0} y2={thigh} stroke={thighCol} strokeWidth={legW} {...cap} />}
        {pass === "fill" && (b === "shorts" || b === "shorts_striped" || b === "quan_xa_lon") && (
          <rect x={-legW / 2 - 4} y={-4} width={legW + 8} height={thigh * 0.8} rx={8} fill={pantCol} stroke={ink} strokeWidth={3.6} />
        )}
        {pass === "fill" && b === "shorts_striped" && (
          <line x1={m * (legW / 2)} y1={2} x2={m * (legW / 2)} y2={thigh * 0.72} stroke="#FFFFFF" strokeWidth={4.5} {...cap} />
        )}
        <g transform={`translate(0 ${thigh}) rotate(${rotOf(side, shAng - th)})`}>
          {pass === "outline" && <line x1={0} y1={0} x2={0} y2={shin - 4} stroke={ink} strokeWidth={legW - 3 + 2 * INK} {...cap} />}
          {pass === "fill" && <line x1={0} y1={0} x2={0} y2={shin - 4} stroke={shinCol} strokeWidth={legW - 3} {...cap} />}
          {pass === "fill" && b === "rolled" && <rect x={-legW / 2 - 2} y={-6} width={legW + 4} height={18} rx={6} fill={pantCol} stroke={ink} strokeWidth={3.4} />}
          {pass === "foot" && (
            <g transform={`translate(0 ${shin}) rotate(${-rotOf(side, shAng)})`}>
              {spec.feet === "shoes" && (
                <>
                  <path d={`M ${-16 * m} -12 Q ${-18 * m} 3 ${-15 * m} 12 L ${28 * m} 12 Q ${35 * m} 11 ${33 * m} 0 Q ${29 * m} -9 ${15 * m} -11 Z`} fill="#242730" stroke={ink} strokeWidth={INK * 0.85} {...cap} />
                  <path d={`M ${-15 * m} 7 L ${32 * m} 7`} stroke="#E8E6E0" strokeWidth={4} {...cap} />
                </>
              )}
              {spec.feet === "boots" && <path d={`M ${-16 * m} -32 L ${-17 * m} 12 L ${29 * m} 12 Q ${35 * m} 4 ${27 * m} -4 L ${14 * m} -8 L ${14 * m} -32 Z`} fill="#3A2A1E" stroke={ink} strokeWidth={INK * 0.85} {...cap} />}
              {(spec.feet === "bare" || spec.feet === "sandals" || spec.feet === "clogs") && (
                <path d={`M ${-14 * m} -10 Q ${-16 * m} 5 ${-12 * m} 11 L ${24 * m} 11 Q ${30 * m} 9 ${27 * m} 1 Q ${19 * m} -6 ${11 * m} -8 Z`} fill={skin} stroke={ink} strokeWidth={INK * 0.85} {...cap} />
              )}
              {spec.feet === "sandals" && (
                <>
                  <path d={`M ${-15 * m} 11 L ${28 * m} 11`} stroke="#6E4524" strokeWidth={6} {...cap} />
                  <path d={`M ${3 * m} -6 L ${13 * m} 8 M ${-6 * m} -7 L ${-8 * m} 8`} stroke="#6E4524" strokeWidth={4} {...cap} />
                </>
              )}
              {spec.feet === "clogs" && <rect x={m > 0 ? -15 : -28} y={9} width={42} height={11} rx={3} fill="#8B5E34" stroke={ink} strokeWidth={3.4} />}
            </g>
          )}
        </g>
      </g>
    );
  };

  const HostEye = ({ x, k }: { x: number; k: number }) => {
    if (E.eye === "smileClosed") return <path d={`M ${x - 8} 79 Q ${x} 71 ${x + 8} 79`} stroke={ink} strokeWidth={3.6} fill="none" {...cap} />;
    if (E.eye === "sadClosed") return <path d={`M ${x - 8} 76 Q ${x} 82 ${x + 8} 76`} stroke={ink} strokeWidth={3.6} fill="none" {...cap} />;
    if (E.eye === "squint") return <path d={`M ${x + k * 7} 72 L ${x - k * 4} 78 L ${x + k * 7} 84`} stroke={ink} strokeWidth={3.6} fill="none" {...cap} />;
    if (E.eye === "flat") return <path d={`M ${x - 8} 78 L ${x + 8} 78`} stroke={ink} strokeWidth={3.8} fill="none" {...cap} />;
    if (E.eye === "wide") return (
      <g>
        <ellipse cx={x} cy={78} rx={9.5} ry={10} fill="#FFFFFF" stroke={ink} strokeWidth={3.2} />
        <circle cx={x} cy={78} r={3.8} fill={ink} />
      </g>
    );
    const lidY = 74.5;
    return (
      <g>
        <ellipse cx={x} cy={79} rx={9.5} ry={6.5} fill="#FFFFFF" stroke={ink} strokeWidth={2.4} />
        <ellipse cx={x + (E.eye === "side" ? 2.5 : 0)} cy={79.5} rx={5.2} ry={5.2} fill={ink} />
        <circle cx={x + 1.6} cy={77.8} r={1.4} fill="#FFFFFF" />
        <path d={`M ${x - 10.5} ${lidY} L ${x + 10.5} ${lidY} L ${x + 10.5} 68 L ${x - 10.5} 68 Z`} fill={skin} />
        <path d={`M ${x - 10.5} ${lidY + (k < 0 ? 0.8 : -0.8)} Q ${x} ${lidY - 1.5} ${x + 10.5} ${lidY + (k < 0 ? -0.8 : 0.8)}`} stroke={ink} strokeWidth={4} fill="none" {...cap} />
      </g>
    );
  };

  const topY = shY - 10;
  const torsoPath = `M ${-cw + 14} ${topY} Q ${-cw - 4} ${topY + 4} ${-cw} ${topY + 24} L ${-ww} ${waist + 10} Q 0 ${waist + 16} ${ww} ${waist + 10} L ${cw} ${topY + 24} Q ${cw + 4} ${topY + 4} ${cw - 14} ${topY} Z`;
  const isJacket = spec.top.kind === "tee_jacket" || spec.top.kind === "suit" || spec.top.kind === "noblesse";

  return (
    <g transform={`translate(0 ${-pose.bob})`}>
      {renderLeg("r", pose.rt, pose.rs, "outline")}
      {renderLeg("l", pose.lt, pose.ls, "outline")}
      {renderLeg("r", pose.rt, pose.rs, "fill")}
      {renderLeg("l", pose.lt, pose.ls, "fill")}
      {renderLeg("r", pose.rt, pose.rs, "foot")}
      {renderLeg("l", pose.lt, pose.ls, "foot")}
      <g transform={`rotate(${pose.lean} 0 ${hipY})`}>
        {lowR && renderArm("r", pose.ru, pose.rf, hands.r, "outline", hands.rProp, hands.rPropTilt)}
        {lowL && renderArm("l", pose.lu, pose.lf, hands.l, "outline", hands.lProp, hands.lPropTilt)}
        {/* neck */}
        <path d={`M -16 156 L -17 ${topY + 12} Q 0 ${topY + 20} 17 ${topY + 12} L 16 156 Z`} fill={skin} stroke={ink} strokeWidth={INK * 0.8} />
        <path d="M -15 170 Q 0 182 15 170" fill="none" stroke={sk2} strokeWidth={4.5} opacity={0.65} />
        {/* torso */}
        <path d={torsoPath} fill={isJacket ? under : main} stroke={ink} strokeWidth={INK} strokeLinejoin="round" />
        {lowR && renderArm("r", pose.ru, pose.rf, hands.r, "fill", hands.rProp, hands.rPropTilt)}
        {lowL && renderArm("l", pose.lu, pose.lf, hands.l, "fill", hands.lProp, hands.lPropTilt)}
        <g strokeLinejoin="round">
          {isJacket ? (
            [-1, 1].map((k) => (
              <g key={k}>
                <path d={`M ${k * (cw * 0.44)} ${topY - 2} Q ${k * (cw + 2)} ${topY + 4} ${k * cw} ${topY + 24} L ${k * ww} ${waist + 12} L ${k * 18} ${waist + 14} Q ${k * 16} ${topY + 60} ${k * 19} ${topY + 6} Z`} fill={main} stroke={ink} strokeWidth={INK * 0.85} />
                <path d={`M ${k * 23} ${topY + 2} Q ${k * 34} ${topY + 28} ${k * 32} ${topY + 44} L ${k * 21} ${topY + 52} Q ${k * 29} ${topY + 64} ${k * 18} ${topY + 104}`} fill={shade} stroke={ink} strokeWidth={3.2} {...cap} />
              </g>
            ))
          ) : spec.top.kind === "polo" || spec.top.kind === "shirt" || spec.top.kind === "ao_hoc_sinh" || spec.top.kind === "ao_so_mi_hoa" ? (
            <>
              <path d={`M -22 ${topY + 4} L 0 ${topY + 32} L 22 ${topY + 4}`} fill={skin} stroke={ink} strokeWidth={3.4} />
              <line x1={0} y1={topY + 32} x2={0} y2={waist + 10} stroke={ink} strokeWidth={3.2} {...cap} />
              {spec.top.kind === "ao_so_mi_hoa" && [[-26, 62], [28, 76], [-20, 124], [24, 138]].map(([dx, dy = 0], idx) => <circle key={idx} cx={dx} cy={topY + dy} r={7} fill={trim} stroke={ink} strokeWidth={2} />)}
              {spec.top.kind === "ao_hoc_sinh" && <path d={`M -20 ${topY + 6} L 0 ${topY + 42} L 20 ${topY + 6} L 6 ${topY + 90} L 0 ${topY + 42} L -6 ${topY + 90} Z`} fill="#D8352F" stroke={ink} strokeWidth={2.8} />}
            </>
          ) : spec.top.kind === "hoodie" ? (
            <>
              <path d={`M -28 ${topY + 10} Q 0 ${topY + 32} 28 ${topY + 10}`} fill="none" stroke={ink} strokeWidth={4} {...cap} />
              <rect x={-32} y={waist - 42} width={64} height={34} rx={8} fill={shade} stroke={ink} strokeWidth={3.2} />
            </>
          ) : (
            <path d={`M -22 ${topY + 6} Q 0 ${topY + 26} 22 ${topY + 6}`} fill="none" stroke={ink} strokeWidth={3.8} {...cap} />
          )}
          {spec.top.kind === "suit" && <path d={`M -5 ${topY + 16} L 5 ${topY + 16} L 7 ${topY + 86} L 0 ${topY + 100} L -7 ${topY + 86} Z`} fill={trim} stroke={ink} strokeWidth={2.8} />}
        </g>
        {/* head */}
        <g transform={headT}>
          <defs>
            <radialGradient id="vv-host-blush" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF8E7E" stopOpacity={0.22} />
              <stop offset="100%" stopColor="#FF8E7E" stopOpacity={0} />
            </radialGradient>
          </defs>
          {[-1, 1].map((k) => (
            <g key={k}>
              <ellipse cx={k * 46} cy={78} rx={6.5} ry={10.5} fill={skin} stroke={ink} strokeWidth={3.4} />
              <path d={`M ${k * 46} 74 Q ${k * 48} 79 ${k * 45} 83`} fill="none" stroke={sk2} strokeWidth={1.8} {...cap} />
            </g>
          ))}
          <path d="M -45 56 Q -47 20 0 18 Q 47 20 45 56 Q 45 92 25 110 Q 0 124 -25 110 Q -45 92 -45 56 Z" fill={skin} stroke={ink} strokeWidth={3.6} strokeLinejoin="round" />
          {[-1, 1].map((k) => <ellipse key={k} cx={k * 24} cy={92} rx={13} ry={8} fill="url(#vv-host-blush)" />)}
          {spec.hair.style === "short" ? (
            <path d="M -46 66 Q -54 14 0 6 Q 54 14 46 66 Q 42 40 26 36 Q 0 30 -28 38 Q -42 42 -46 66 Z" fill={hair} stroke={ink} strokeWidth={3.6} />
          ) : spec.hair.style === "spiky" ? (
            <path d="M -46 66 Q -54 24 -38 14 L -42 -4 L -22 6 L -16 -14 L -2 2 L 8 -18 L 16 2 L 30 -12 L 32 8 L 48 2 L 42 20 Q 54 30 46 66 Q 42 42 26 36 Q 0 30 -28 38 Q -42 42 -46 66 Z" fill={hair} stroke={ink} strokeWidth={3.6} />
          ) : spec.hair.style === "bald" ? (
            <path d="M -16 26 Q 0 20 14 24" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={5} fill="none" {...cap} />
          ) : (
            <>
              <path d="M -46 66 Q -56 32 -40 10 Q -14 -12 22 -6 Q 52 2 50 42 Q 52 58 45 68 Q 43 44 33 34 Q 20 26 8 36 Q 10 56 -6 60 Q -2 40 -14 34 Q -30 34 -39 50 Q -44 58 -46 66 Z" fill={hair} stroke={ink} strokeWidth={3.6} strokeLinejoin="round" />
              <path d="M -26 10 Q 2 -2 28 10" fill="none" stroke={hairHi} strokeWidth={4} {...cap} opacity={0.45} />
            </>
          )}
          <HostEye x={-18} k={-1} />
          <HostEye x={18} k={1} />
          {expr !== "neutral" && (
            <>
              <path d={`M ${-28} ${62 + E.lift + E.tilt * 0.25} Q ${-18} ${59 + E.lift} ${-8} ${61 + E.lift - E.tilt * 0.8}`} stroke={hair} strokeWidth={3.6} fill="none" {...cap} />
              <path d={`M ${28} ${62 + E.lift + E.tilt * 0.25} Q ${18} ${59 + E.lift} ${8} ${61 + E.lift - E.tilt * 0.8}`} stroke={hair} strokeWidth={3.6} fill="none" {...cap} />
            </>
          )}
          {spec.glasses === "round" && (
            <g stroke={ink} strokeWidth={3.8} fill="none">
              <circle cx={-19} cy={78} r={16.5} />
              <circle cx={19} cy={78} r={16.5} />
              <path d="M -2.5 78 Q 0 76 2.5 78 M -45 76 L -35.5 78 M 35.5 78 L 45 76" />
            </g>
          )}
          {spec.glasses === "square" && (
            <g stroke={ink} strokeWidth={3.6} fill="none">
              <rect x={-34} y={64} width={30} height={26} rx={5} />
              <rect x={4} y={64} width={30} height={26} rx={5} />
              <path d="M -4 76 L 4 76 M -45 75 L -34 76 M 34 76 L 45 75" />
            </g>
          )}
          <g transform="translate(-10 -2)"><MouthShape kind={mouth} /></g>
        </g>
        {!lowR && renderArm("r", pose.ru, pose.rf, hands.r, "outline", hands.rProp, hands.rPropTilt)}
        {!lowL && renderArm("l", pose.lu, pose.lf, hands.l, "outline", hands.lProp, hands.lPropTilt)}
        {!lowR && renderArm("r", pose.ru, pose.rf, hands.r, "fill", hands.rProp, hands.rPropTilt)}
        {!lowL && renderArm("l", pose.lu, pose.lf, hands.l, "fill", hands.lProp, hands.lPropTilt)}
      </g>
    </g>
  );
};

export const HOST_CAST: Spec[] = [
  { build: "adult", host: true, hair: { style: "narrator", color: "#2D2624" }, glasses: "round", top: { kind: "tee_jacket", main: "#2C6B6E", shade: "#1F5053", under: "#F7F5EE" }, bottom: { kind: "pants", color: "#242933" }, feet: "shoes" },
  { build: "adult", host: true, hair: { style: "short", color: "#28272D" }, top: { kind: "hoodie", main: "#D95D43", shade: "#B0422C" }, bottom: { kind: "shorts", color: "#2B3550" }, feet: "sandals" },
  { build: "adult", host: true, hair: { style: "spiky", color: "#221F24" }, glasses: "square", top: { kind: "polo", main: "#3E6B9C", trim: "#254466" }, bottom: { kind: "rolled", color: "#353A42" }, feet: "shoes" },
  { build: "adult", host: true, hair: { style: "narrator", color: "#4A362E" }, top: { kind: "suit", main: "#353A45", under: "#F4F1EA", trim: "#B83B2E" }, bottom: { kind: "pants", color: "#242730" }, feet: "shoes" },
  { build: "adult", host: true, hair: { style: "short", color: "#2D2624" }, top: { kind: "ao_so_mi_hoa", main: "#E8B84B", trim: "#D85B43" }, bottom: { kind: "shorts_striped", color: "#2D4263" }, feet: "sandals" },
  { build: "adult", host: true, hair: { style: "spiky", color: "#302A28" }, top: { kind: "tshirt", main: "#4D8B6F" }, bottom: { kind: "pants", color: "#2C3038" }, feet: "boots" },
];
