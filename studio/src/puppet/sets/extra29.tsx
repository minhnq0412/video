/** batch 29 (2026-12-13): landscape features and bridges for outdoor scenes — karst islets and grottoes, sea cliffs and
 *  stacks, dunes, lava, glacier, rapids, hot springs, mud volcano, canyon strata, basalt columns, scree, a cut riverbank,
 *  a summit cairn; footbridges of planks, bamboo, logs and pontoons, a tile-roofed bridge, a cable footbridge, an iron
 *  railway truss, a river bridge pier; water works (dam spillway, sluice gate, dyke, aqueduct, weir, culvert, ferry ramp,
 *  flood gauge) and mountain-road furniture (pass sign, bend mirror, tunnel portal, rockfall net), offshore turbines and
 *  a floating fish farm. Drawn with mat.tsx. */
import React from "react";
import { BAMBOO, BAMBOO_D, BLUE, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, ORANGE, type PropDef, RED, RED_D, STONE, STONE_D, STONE_L, Steam, TERRA, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, Blobs, L, Roof, rep, range, s } from "./kit";
import { Box, Glint, Glow, Rivet, Rod, Shape, Stones, Tuft, dk, hash, lt, mix, pick } from "./mat";

const f1 = (n: number) => n.toFixed(1);
const CONC = "#B9B5AC";
/** an outlined stroke (cord, cable, vine): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Txt = (x: number, y: number, str: string, size: number, c: string, anchor: "middle" | "start" | "end" = "middle", w = 900) =>
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={w} fontFamily="sans-serif" fill={c}>{str}</text>;
/** wavy continuation of a path from x0 to x1 around height y (crests move with ph) */
const waves = (x0: number, x1: number, y: number, amp: number, len: number, ph: number) => {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / len));
  let d = "";
  for (let i = 1; i <= n; i++) {
    const xa = x0 + ((x1 - x0) * (i - 0.5)) / n, xb = x0 + ((x1 - x0) * i) / n;
    d += ` Q ${f1(xa)} ${f1(y + (i % 2 ? -1 : 1) * amp * (0.6 + 0.4 * Math.sin(ph + i * 1.3)))} ${f1(xb)} ${f1(y)}`;
  }
  return d;
};
/** a body of water: a wavy surface at y between x0 and x1, filled down to y1 (the ground by default), drifting ripples */
const Water = (x0: number, x1: number, y: number, t: number, c = WATER, o: { amp?: number; y1?: number; sw?: number; ripples?: number } = {}) => {
  const { amp = 8, y1 = 0, sw = 6, ripples = Math.max(2, Math.round((x1 - x0) / 220)) } = o;
  const d = `M ${x0} ${f1(y)}${waves(x0, x1, y, amp, 90, t * 2.2)} L ${x1} ${y1} L ${x0} ${y1} Z`, W = x1 - x0, H = y1 - y;
  return (
    <g>
      <path d={d} fill={c} />
      {H > 40 && <path d={`M ${x0 + 6} ${f1(y + H * 0.62)} L ${x1 - 6} ${f1(y + H * 0.62)} L ${x1 - 6} ${y1 - 4} L ${x0 + 6} ${y1 - 4} Z`} fill={dk(c, 0.18)} opacity={0.5} />}
      {rep(range(ripples), (i) => {
        const len = Math.min(70, W * 0.2), x = x0 + 10 + ((hash(x0 + i, 3) * W + t * 26 * (1 + (i % 3) * 0.3)) % Math.max(1, W - len - 20)), yy = y + 14 + hash(i, x0) * Math.max(4, H - 32);
        return H > 30 ? <path d={`M ${f1(x)} ${f1(yy)} L ${f1(x + len)} ${f1(yy)}`} stroke={lt(c, 0.5)} strokeWidth={5} strokeLinecap="round" opacity={0.8} /> : null;
      })}
      <path d={`M ${x0} ${f1(y)}${waves(x0, x1, y, amp, 90, t * 2.2)}`} fill="none" {...s} strokeWidth={sw} />
    </g>
  );
};
/** a white foam / spray cluster around (x, y), breathing with t */
const Foam = (x: number, y: number, r: number, t: number, ph = 0) => {
  const k = 0.8 + 0.2 * Math.sin(t * 4 + ph);
  return <g>{rep([[0, 0, 1], [-0.9, 0.25, 0.7], [0.9, 0.2, 0.75], [-0.4, -0.6, 0.6], [0.45, -0.55, 0.55]] as const, ([dx, dy, rr], i) =>
    <circle cx={f1(x + dx * r * k)} cy={f1(y + dy * r * k)} r={f1(r * rr * (0.85 + 0.15 * Math.sin(t * 5 + ph + i)))} fill={WHITE} stroke={INK} strokeWidth={4} />)}</g>;
};
/** a lumpy boulder sitting on `base` */
const rockD = (cx: number, base: number, w: number, h: number, seed: number) => {
  const n = 7;
  let d = `M ${f1(cx - w / 2)} ${base}`;
  for (let i = 1; i < n; i++) { const a = Math.PI * (1 - i / n), k = 0.82 + 0.3 * hash(seed, i); d += ` L ${f1(cx + (Math.cos(a) * w * k) / 2)} ${f1(base - Math.sin(a) * h * k)}`; }
  return d + ` L ${f1(cx + w / 2)} ${base} Z`;
};
const Rock = (cx: number, base: number, w: number, h: number, c: string, seed = 1, sw = 6) =>
  Shape(rockD(cx, base, w, h, seed), c, { sw, hi: `M ${f1(cx - w * 0.26)} ${f1(base - h * 0.4)} L ${f1(cx - w * 0.08)} ${f1(base - h * 0.62)}` });
/** a seagull: a flapping "m" in the sky */
const Gull = (x: number, y: number, t: number, k = 1, ph = 0) => {
  const f = 10 * k * Math.sin(t * 5 + ph), yy = y + Math.sin(t * 1.3 + ph) * 8;
  return <path d={`M ${f1(x - 26 * k)} ${f1(yy - f)} Q ${f1(x - 13 * k)} ${f1(yy - 14 * k)} ${x} ${f1(yy)} Q ${f1(x + 13 * k)} ${f1(yy - 14 * k)} ${f1(x + 26 * k)} ${f1(yy - f)}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />;
};
/** a hanging vine from (x, y) of length len, swaying, with a few leaves */
const Vine = (x: number, y: number, len: number, t: number, ph = 0, c = LEAF_D) => {
  const sw = Math.sin(t * 1.4 + ph) * 12;
  return (
    <g>{Stroke(`M ${x} ${y} Q ${f1(x + sw - 10)} ${f1(y + len * 0.5)} ${f1(x + sw)} ${f1(y + len)}`, c, 5, 5)}
      {rep([0.3, 0.55, 0.8], (u, i) => <ellipse cx={f1(x + sw * u * 0.9 - 5 + (i % 2 ? 12 : -12))} cy={f1(y + len * u)} rx={14} ry={8} fill={LEAF} stroke={INK} strokeWidth={3} transform={`rotate(${i % 2 ? 30 : -30} ${f1(x + sw * u * 0.9 - 5 + (i % 2 ? 12 : -12))} ${f1(y + len * u)})`} />)}</g>
  );
};
/** a parabola (polyline) through (x0, y0) — (xm, ym) lowest — (x1, y1 = y0) */
const sag = (x0: number, x1: number, yEnd: number, yMid: number, n = 16) => {
  const xm = (x0 + x1) / 2, hw = (x1 - x0) / 2;
  return range(n + 1).map((i) => { const x = x0 + ((x1 - x0) * i) / n, u = (x - xm) / hw; return [x, yMid + (yEnd - yMid) * u * u] as const; });
};
const poly = (pts: readonly (readonly [number, number])[]) => pts.map(([x, y], i) => `${i ? "L" : "M"} ${f1(x)} ${f1(y)}`).join(" ");
/** a red-and-white concrete roadside guard post (cọc tiêu) */
const GuardPost = (x: number, h = 120, base = 0) => (
  <g>{Box(x - 18, base - h, 36, h, WHITE, { rx: 4, sw: 5 })}<rect x={x - 18} y={base - h} width={36} height={h * 0.28} rx={4} fill={RED} stroke={INK} strokeWidth={5} /></g>
);
/** straight 45° mesh lines clipped to a rectangle (rockfall nets, fences) */
const mesh = (x0: number, y0: number, x1: number, y1: number, step: number) => {
  const out: string[] = [];
  for (const dir of [1, -1] as const) {
    const cs = dir === 1 ? [y0 - x1, y1 - x0] : [y0 + x0, y1 + x1];
    for (let c = cs[0]! + step / 2; c < cs[1]!; c += step) {
      let a: number, b: number;
      if (dir === 1) { a = Math.max(x0, y0 - c); b = Math.min(x1, y1 - c); } else { a = Math.max(x0, c - y1); b = Math.min(x1, c - y0); }
      if (b - a > 6) out.push(`M ${f1(a)} ${f1(dir * a + c)} L ${f1(b)} ${f1(dir * b + c)}`);
    }
  }
  return out.join(" ");
};

export const EXTRA29: Record<string, PropDef> = {
  // ── rock, sea and earth ─────────────────────────────────────────────────────
  "halong-karst-islet": { d: "Hạ Long Bay limestone karst islet: a tall jungle-topped rock tower with an undercut notch rising straight out of green sea, a hazy islet behind, gulls (đảo đá vôi Vịnh Hạ Long)", r: "blocking",
    g: { w: 1300, h: 1500 },
    b: (t, v, night) => {
      const rock = pick(v, ["#9AA394", "#A59E8E", "#8E9A94"]), sea = night ? "#2E5A6E" : pick(v, ["#5FB0A8", "#6FB8C8", "#4FA08E"], 1), far = mix(rock, night ? "#2A3550" : "#DDEBF0", 0.5);
      return (
        <g>
          {Shape("M -640 -120 C -640 -420 -600 -640 -520 -760 C -460 -840 -380 -800 -360 -640 C -345 -480 -335 -300 -325 -120 Z", far, { sw: 5 })}
          {Shape("M 340 -120 C 360 -360 400 -520 470 -600 C 540 -660 600 -600 620 -460 C 635 -320 640 -220 640 -120 Z", far, { sw: 5 })}
          {Blobs([[-500, -770, 40], [-440, -790, 34]], mix(LEAF_D, far, 0.4), mix(LEAF_D, far, 0.5), 5)}
          {Shape("M -330 -110 C -350 -380 -290 -600 -330 -820 C -360 -1000 -300 -1200 -220 -1320 C -150 -1420 0 -1460 90 -1410 C 200 -1350 240 -1200 262 -1050 C 300 -850 250 -700 300 -480 C 325 -330 305 -200 336 -110 Z", rock,
            { shade: "M 90 -1410 C 200 -1350 240 -1200 262 -1050 C 300 -850 250 -700 300 -480 C 325 -330 305 -200 336 -110 L 200 -110 C 180 -400 200 -700 160 -1000 C 140 -1200 120 -1330 90 -1410 Z", hi: "M -270 -380 C -270 -560 -250 -700 -275 -860" })}
          {rep([[-180, -1200, 520], [-40, -1300, 700], [110, -1150, 460], [-250, -700, 380], [180, -620, 340]] as const, ([x, y, l], i) => L(`M ${x} ${y} q ${i % 2 ? 18 : -18} ${l / 2} ${i % 2 ? -6 : 8} ${l}`, 3.5, dk(rock, 0.32)))}
          <path d="M -322 -250 Q 0 -190 322 -250 L 336 -110 L -330 -110 Z" fill={dk(rock, 0.5)} />
          {L("M -322 -250 Q 0 -190 322 -250", 5)}
          {rep([-200, -60, 90, 230], (x, i) => <path d={`M ${x - 18} -232 L ${x + 18} -232 L ${x + 2} ${-176 + (i % 2) * 14} Z`} fill={lt(rock, 0.15)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />)}
          {Blobs([[-330, -830, 40], [-292, -860, 34]], LEAF, LEAF_D, 5)}
          {Blobs([[275, -1060, 38], [300, -1020, 28]], LEAF_D, LEAF, 5)}
          {Blobs([[-200, -1320, 70], [-70, -1400, 85], [70, -1390, 75], [190, -1300, 60]], LEAF_D)}
          {Vine(-250, -1280, 260, t, 0)}{Vine(230, -1260, 200, t, 1.7)}{Vine(-312, -840, 160, t, 3)}
          {Water(-650, 650, -150, t, sea)}
          {!night && <g>{Gull(-480, -1180, t, 1)}{Gull(-400, -1110, t, 0.8, 1.4)}{Gull(470, -900, t, 0.9, 2.6)}</g>}
        </g>
      );
    } },
  "karst-cliff-grotto": { d: "limestone karst cliff face with a big cave mouth fringed with stalactites, vines hanging from the jungle on top, rubble at the foot (hang động đá vôi — Phong Nha / Tràng An)", r: "blocking bg_furniture",
    g: { w: 1200, h: 1300 },
    b: (t, v, night) => {
      const rock = pick(v, ["#A8A898", "#9C9A8C", "#B0A690"]);
      return (
        <g>
          {Shape("M -600 0 L -600 -1100 C -540 -1220 -380 -1290 -200 -1250 C -40 -1290 160 -1230 300 -1260 C 450 -1280 560 -1200 600 -1080 L 600 0 Z", rock,
            { shade: "M 380 -1260 C 480 -1250 560 -1190 600 -1080 L 600 0 L 440 0 C 460 -400 420 -900 380 -1260 Z", hi: "M -560 -200 L -560 -1060" })}
          {rep([[-460, -1100, 420], [-500, -560, 300], [430, -1050, 520], [480, -420, 300], [-120, -1150, 360], [180, -1120, 340]] as const, ([x, y, l], i) => L(`M ${x} ${y} q ${i % 2 ? 22 : -22} ${l / 2} ${i % 2 ? -8 : 10} ${l}`, 3.5, dk(rock, 0.32)))}
          {L("M -580 -760 Q -420 -740 -300 -780", 3.5, dk(rock, 0.3))}{L("M 330 -800 Q 450 -770 580 -800", 3.5, dk(rock, 0.3))}
          {Shape("M -340 0 C -350 -260 -270 -570 -60 -610 C 140 -640 310 -420 330 0 Z", "#2A2220")}
          <path d="M -210 0 C -215 -200 -150 -410 -25 -430 C 110 -440 205 -260 195 0 Z" fill="#120E0C" />
          {night && Glow(-10, -120, 230, "#FF9A3A", 0.7)}
          {rep([[-286, -360, 70], [-235, -460, 90], [-160, -545, 70], [-60, -590, 110], [40, -598, 80], [140, -560, 100], [225, -470, 70], [280, -360, 60]] as const, ([x, y, l]) =>
            <path d={`M ${x - 22} ${y - 14} L ${x + 22} ${y - 14} L ${x + 3} ${y + l} Z`} fill={lt(rock, 0.18)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
          {Blobs([[-480, -1170, 70], [-330, -1250, 60], [-200, -1240, 50]], LEAF_D)}
          {Blobs([[240, -1270, 60], [400, -1260, 55], [500, -1190, 60]], LEAF_D)}
          {Vine(-420, -1130, 360, t, 0)}{Vine(-260, -1220, 260, t, 1.1)}{Vine(320, -1240, 420, t, 2.2)}{Vine(460, -1180, 240, t, 3.3)}
          {Rock(-460, 0, 200, 110, dk(rock, 0.08), 3)}{Rock(-360, 0, 110, 60, rock, 4)}{Rock(440, 0, 240, 130, dk(rock, 0.08), 5)}
          {rep([-540, 300, 540], (x) => <g transform={`translate(${x} 0)`}>{Tuft(0, 1.1)}</g>)}
        </g>
      );
    } },
  "cave-stalagmite-cluster": { d: "cluster of ringed stalagmite cones rising from a cave floor beside a still drip pool (măng đá trong hang)", r: "blocking",
    g: { w: 900, h: 700 },
    b: (t, v, night) => {
      const c = pick(v, ["#D9C7A0", "#C9BCAE", "#B8C6CC"]), ph = (t * 0.9) % 1;
      const cones = [[90, 640, 170], [-180, 560, 150], [230, 420, 130], [-300, 360, 120], [-40, 300, 110], [350, 250, 100]] as const;
      return (
        <g>
          {night && Glow(0, -60, 320, "#8FD8FF", 0.35)}
          {rep(cones, ([x, h, w], i) => {
            const cc = i % 2 ? lt(c, 0.1) : c;
            return <g>
              {Shape(`M ${x - w / 2} 0 Q ${f1(x - w * 0.3)} ${f1(-h * 0.5)} ${f1(x - w * 0.12)} ${f1(-h * 0.92)} Q ${x} ${f1(-h * 1.02)} ${f1(x + w * 0.12)} ${f1(-h * 0.92)} Q ${f1(x + w * 0.3)} ${f1(-h * 0.5)} ${x + w / 2} 0 Z`, cc,
                { shade: `M ${x + w * 0.08} ${f1(-h * 0.9)} Q ${f1(x + w * 0.28)} ${f1(-h * 0.5)} ${f1(x + w * 0.5)} 0 L ${f1(x + w * 0.15)} 0 Q ${f1(x + w * 0.12)} ${f1(-h * 0.5)} ${x + w * 0.08} ${f1(-h * 0.9)} Z`, hi: `M ${f1(x - w * 0.2)} ${f1(-h * 0.2)} Q ${f1(x - w * 0.18)} ${f1(-h * 0.5)} ${f1(x - w * 0.06)} ${f1(-h * 0.8)}` })}
              {rep([0.25, 0.45, 0.65], (u) => { const hw = w * 0.5 * (1 - u) * 0.85; return L(`M ${f1(x - hw)} ${f1(-h * u)} q ${f1(hw)} 12 ${f1(hw * 2)} 0`, 3, dk(cc, 0.3)); })}
            </g>;
          })}
          <ellipse cx={0} cy={-14} rx={230} ry={22} fill={night ? "#5FB8D8" : "#8FC8DA"} {...s} strokeWidth={5} />
          <ellipse cx={-30} cy={-14} rx={f1(20 + ph * 110)} ry={f1(4 + ph * 11)} fill="none" stroke={WHITE} strokeWidth={3} opacity={f1(0.9 - ph * 0.8)} />
          <path d={`M -30 ${f1(-680 + ph * 640)} q 9 14 0 22 q -9 -8 0 -22 Z`} fill="#BFE8F5" stroke={INK} strokeWidth={3} />
          {rep([[-420, 60], [420, 50], [-140, 40]] as const, ([x, r], i) => Rock(x, 0, r * 2, r, dk(c, 0.12), 20 + i))}
        </g>
      );
    } },
  "sea-cliff-crashing-waves": { d: "tall grass-topped sea cliff dropping into the sea, waves crashing white spray against its foot (vách đá ven biển sóng vỗ)", r: "blocking",
    g: { w: 1300, h: 1100, top: 1000 },
    b: (t, v, night) => {
      const rock = pick(v, ["#8A7E70", "#7A828A", "#9A7A5E"]), sea = night ? "#2E4E6E" : pick(v, ["#3E8FB8", "#2E7FA0", "#4E9FB0"], 1), k = 0.5 + 0.5 * Math.sin(t * 2.2);
      return (
        <g>
          {Shape("M -650 0 L -650 -1000 L -120 -1010 C -60 -900 -110 -780 -40 -660 C 20 -540 -30 -420 40 -300 C 80 -200 60 -100 100 0 Z", rock,
            { shade: "M -120 -1010 C -60 -900 -110 -780 -40 -660 C 20 -540 -30 -420 40 -300 C 80 -200 60 -100 100 0 L -60 0 C -90 -300 -150 -700 -200 -1000 Z" })}
          {rep([-880, -720, -560, -400], (y, i) => L(`M -640 ${y} Q -400 ${y + (i % 2 ? 20 : -20)} ${-160 + i * 40} ${y + 10}`, 3.5, dk(rock, 0.3)))}
          {rep([[-500, -850, 260], [-300, -650, 300], [-200, -380, 260]] as const, ([x, y, l]) => L(`M ${x} ${y} l 14 ${l}`, 3.5, dk(rock, 0.3)))}
          {Shape("M -650 -1000 L -120 -1010 C -100 -985 -112 -962 -150 -950 C -300 -960 -500 -940 -650 -955 Z", "#6FA34E")}
          {rep([-600, -470, -330, -200], (x) => <g transform={`translate(${x} -1000)`}>{Tuft(0, 1.2, "#4E7F38")}</g>)}
          {Water(-90, 650, -230, t, sea, { amp: 10 })}
          {Rock(260, -170, 160, 90, dk(rock, 0.15), 6)}{Rock(470, -150, 110, 60, dk(rock, 0.15), 7)}
          <g transform={`translate(${f1(Math.sin(t * 2.2) * 30)} 0)`}>
            {Shape("M 640 -200 C 600 -360 460 -400 370 -310 C 440 -330 490 -300 480 -230 Z", lt(sea, 0.18), { sw: 6 })}
            {Stroke("M 380 -312 C 460 -390 590 -360 630 -260", WHITE, 8, 5)}
          </g>
          {rep(range(7), (i) => { const a = (-150 + i * 20) * Math.PI / 180, d = 50 + k * (50 + hash(i, 4) * 70); return <circle cx={f1(70 + Math.cos(a) * d)} cy={f1(-250 + Math.sin(a) * d)} r={f1(16 + 20 * k * hash(i, 9))} fill={WHITE} stroke={INK} strokeWidth={4} />; })}
          {Foam(80, -240, 60 + 30 * k, t)}{Foam(300, -175, 40, t, 2)}
          {!night && <g>{Gull(300, -820, t, 1)}{Gull(420, -760, t, 0.8, 2)}</g>}
        </g>
      );
    } },
  "sea-stack-arch": { d: "eroded sea arch with a tall lone sea stack beside it, standing in the surf (vòm đá và cột đá giữa biển)", r: "blocking",
    g: { w: 1200, h: 1000 },
    b: (t, v, night) => {
      const rock = pick(v, ["#B08A68", "#8E8A84", "#A8906E"]), sea = night ? "#2E4E6E" : pick(v, ["#3E9FC0", "#4FB0B8", "#3E8FB8"], 1);
      return (
        <g>
          {Shape("M -560 -120 C -580 -400 -520 -640 -400 -720 C -280 -800 -60 -790 60 -720 C 160 -660 180 -400 200 -120 L 80 -120 C 70 -300 40 -440 -120 -460 C -280 -470 -330 -320 -340 -120 Z", rock,
            { shade: "M 60 -720 C 160 -660 180 -400 200 -120 L 80 -120 C 90 -400 80 -600 60 -720 Z", hi: "M -520 -300 C -520 -480 -470 -620 -390 -680" })}
          {rep([-620, -540, -320, -240], (y, i) => L(`M ${i < 2 ? -510 : -545} ${y} q 120 ${i % 2 ? 14 : -14} 240 4`, 3.5, dk(rock, 0.3)))}
          {L("M -60 -660 q 90 10 160 0", 3.5, dk(rock, 0.3))}
          {Blobs([[-380, -740, 40], [-260, -785, 36], [-140, -780, 38], [-20, -755, 32]], LEAF, LEAF_D, 5)}
          {Shape("M 300 -120 C 290 -500 330 -820 420 -900 C 480 -950 540 -880 545 -700 C 550 -450 560 -300 570 -120 Z", dk(rock, 0.06),
            { shade: "M 500 -880 C 545 -800 548 -600 550 -450 C 555 -300 562 -200 570 -120 L 500 -120 C 505 -400 510 -700 500 -880 Z" })}
          {rep([-760, -600, -440, -300], (y, i) => L(`M ${i < 1 ? 380 : 320} ${y} q 100 ${i % 2 ? 10 : -10} ${i < 1 ? 150 : 210} 0`, 3.5, dk(rock, 0.3)))}
          {Blobs([[420, -905, 30], [470, -915, 26]], LEAF, LEAF_D, 5)}
          {Water(-600, 600, -160, t, sea)}
          {Foam(-540, -160, 30, t)}{Foam(-330, -160, 28, t, 1)}{Foam(150, -160, 26, t, 2)}{Foam(310, -160, 30, t, 3)}{Foam(560, -160, 24, t, 4)}
          {!night && <g>{Gull(-120, -620, t, 0.9)}{Gull(220, -820, t, 1, 1.5)}</g>}
        </g>
      );
    } },
  "sand-dune-ridge": { d: "big wind-sculpted sand dune with a sharp crest, ripples on the windward slope, sand blowing off the top, dry grass tufts and footprints (đồi cát Mũi Né)", r: "",
    g: { w: 1400, h: 600 },
    b: (t, v) => {
      const sand = pick(v, ["#E9B872", "#D9864A", "#F0E2BC"]), surf = (x: number) => -160 - ((x + 700) / 620) * 270;
      return (
        <g>
          {Shape("M -700 -300 C -500 -460 -300 -480 -100 -380 C 100 -300 300 -420 500 -500 C 600 -530 680 -480 700 -440 L 700 0 L -700 0 Z", lt(sand, 0.25), { sw: 5 })}
          {Shape("M -700 -160 C -500 -200 -300 -380 -80 -430 C 100 -330 300 -200 700 -150 L 700 0 L -700 0 Z", sand,
            { shade: "M -80 -430 C 100 -330 300 -200 700 -150 L 700 0 L 160 0 C 120 -150 40 -300 -80 -430 Z" })}
          {rep(range(6), (i) => { const x = -660 + i * 95, y = surf(x) + 46 + (i % 2) * 18; return L(`M ${x} ${f1(y)} q 40 -14 80 -4 q 40 10 80 -6`, 3, dk(sand, 0.3)); })}
          {rep(range(4), (i) => { const x = -600 + i * 110, y = surf(x) + 110 + i * 6; return L(`M ${x} ${f1(y)} q 50 -12 100 -2 q 50 8 100 -6`, 3, dk(sand, 0.25)); })}
          {rep([0, 1, 2], (i) => <path d={`M ${-80 + i * 10} ${-428 + i * 12} q ${110 + i * 30} ${-26 + i * 6} ${240 + i * 40} ${-10 + i * 8}`} fill="none" stroke={lt(sand, 0.55)} strokeWidth={5} strokeLinecap="round" strokeDasharray="22 34" strokeDashoffset={f1(-t * (90 + i * 20))} opacity={0.85} />)}
          {rep(range(5), (i) => { const x = -520 + i * 80, y = surf(x) + 70 + (i % 2) * 10; return <ellipse cx={x} cy={f1(y)} rx={14} ry={6} fill={dk(sand, 0.25)} />; })}
          {rep([-620, 420, 560], (x) => <g transform={`translate(${x} ${x < 0 ? -150 : -30})`}>{Tuft(0, 1.2, "#A8964E")}</g>)}
        </g>
      );
    } },
  "lava-field-glowing-cracks": { d: "field of black cooling lava with orange glowing cracks, a slow molten stream and wisps of steam (dung nham)", r: "",
    g: { w: 1200, h: 380 },
    b: (t, v, night) => {
      const rock = pick(v, ["#2E2A2C", "#3A302C", "#2A2E34"]), p = 0.6 + 0.4 * Math.sin(t * 2.1);
      return (
        <g>
          {Shape("M -600 -30 Q -300 -70 0 -40 Q 300 -10 600 -50 L 600 0 L -600 0 Z", "#E8661E", { sw: 5 })}
          {rep(range(6), (i) => <ellipse cx={f1(-520 + ((i * 210 + t * 30) % 1040))} cy={-18} rx={22} ry={6} fill="#FFD24A" />)}
          {Rock(-420, -10, 380, 200, rock, 11)}{Rock(-80, -10, 300, 150, rock, 12)}{Rock(250, -10, 420, 250, rock, 13)}{Rock(520, -10, 150, 90, rock, 14)}
          {rep(["M -520 -60 L -460 -110 L -420 -100 L -380 -160", "M -330 -40 L -300 -90 L -250 -110", "M -120 -30 L -90 -80 L -40 -100", "M 120 -50 L 180 -120 L 230 -130 L 280 -200", "M 300 -70 L 360 -100 L 400 -160"], (d, i) => <g>
            {Glow(-450 + i * 200, -110, 90 * (night ? 1.6 : 1), "#FF6A1A", p * (night ? 1 : 0.6))}
            <path d={d} fill="none" stroke="#E8661E" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
            <path d={d} fill="none" stroke="#FFE07A" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" opacity={0.6 + 0.4 * p} />
          </g>)}
          {Steam(t, -300, -200, 1.2)}{Steam(t + 1.3, 240, -260, 1.3)}
        </g>
      );
    } },
  "glacier-ice-wall": { d: "towering glacier ice wall with a snow cap, deep blue crevasses, ice chunks and a meltwater pool at its foot (sông băng)", r: "blocking",
    g: { w: 1300, h: 1100 },
    b: (t, v) => {
      const ice = pick(v, ["#BFE3F2", "#C8EEF0", "#B4D8F0"]), deep = pick(v, ["#4E8FB8", "#3E9FB0", "#5A7FC0"]);
      const top = [[-650, -820], [-560, -900], [-420, -860], [-300, -980], [-150, -930], [0, -1040], [140, -950], [300, -1000], [430, -900], [560, -940], [650, -860]] as const;
      return (
        <g>
          {Shape(`M -650 0 ${poly(top).replace(/^M/, "L")} L 650 0 Z`, ice)}
          {rep(range(top.length - 1), (i) => { const [x0, y0] = top[i]!, [x1, y1] = top[i + 1]!; return i % 3 === 1 ? <path d={`M ${x0} ${y0} L ${x1} ${y1} L ${x1 - 20} 0 L ${x0 + 40} 0 Z`} fill={dk(ice, 0.1)} opacity={0.7} /> : null; })}
          {Shape(`${poly(top)} L 650 -800 ${poly(top.map(([x, y], i) => [x, y + 40 + (i % 2) * 24] as const).reverse()).replace(/^M/, "L")} Z`, WHITE, { sw: 5 })}
          {rep([[-470, -820, 640, 46], [-170, -880, 760, 60], [120, -900, 560, 40], [380, -840, 700, 54], [-330, -500, 300, 30]] as const, ([x, y, l, w]) =>
            <path d={`M ${x - w / 2} ${y} L ${x + w / 2} ${y} L ${x + 6} ${y + l} Z`} fill={deep} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
          {rep([-560, -250, 40, 260, 520], (x, i) => <path d={`M ${x - 16} ${-860 + (i % 2) * 30} L ${x + 16} ${-860 + (i % 2) * 30} L ${x} ${-790 + (i % 2) * 30} Z`} fill={lt(ice, 0.4)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
          {Glint(-420, -600, 1.2)}{Glint(220, -700, 1)}
          {Water(-650, 650, -70, t, "#7FC8E8", { amp: 4 })}
          {Rock(-380, -30, 200, 120, lt(ice, 0.2), 31)}{Rock(-180, -30, 110, 70, ice, 32)}{Rock(300, -30, 240, 140, lt(ice, 0.2), 33)}{Rock(500, -30, 120, 60, ice, 34)}
        </g>
      );
    } },
  "river-rapids-boulders": { d: "white-water rapids: fast river streaming past big boulders, foam churning around them (ghềnh thác)", r: "",
    g: { w: 1300, h: 440 },
    b: (t, v, night) => {
      const w = night ? "#2E5A78" : pick(v, ["#5FA8C8", "#4E9AA8", "#6AA8B8"]), rock = pick(v, ["#7A7E84", "#8A7E70", "#6E747A"], 1);
      return (
        <g>
          {Water(-650, 650, -260, t, w, { amp: 12, ripples: 0 })}
          {rep(range(8), (i) => <path d={`M -640 ${-220 + i * 26} L 640 ${-220 + i * 26 + (i % 2 ? 10 : -10)}`} fill="none" stroke={lt(w, 0.6)} strokeWidth={5} strokeLinecap="round" strokeDasharray={`${60 + i * 9} ${110 + i * 13}`} strokeDashoffset={f1(-t * (220 + i * 20))} opacity={0.9} />)}
          {Rock(-380, -70, 240, 210, rock, 41)}{Rock(20, -40, 300, 250, dk(rock, 0.06), 42)}{Rock(400, -80, 200, 170, rock, 43)}
          {Foam(-510, -110, 44, t)}{Foam(-250, -90, 36, t, 1)}{Foam(-140, -80, 52, t, 2)}{Foam(180, -70, 42, t, 3)}{Foam(300, -110, 40, t, 4)}{Foam(520, -100, 38, t, 5)}
          {Water(-650, 650, -90, t + 0.5, lt(w, 0.08), { amp: 10 })}
          {Foam(-380, -90, 30, t, 6)}{Foam(20, -84, 34, t, 7)}{Foam(400, -92, 28, t, 8)}
        </g>
      );
    } },
  "hot-spring-steam-pool": { d: "natural hot spring: a stone-rimmed turquoise pool with bubbles and rising steam, a small wooden sign (suối nước nóng)", r: "beside",
    g: { w: 1000, h: 560 },
    b: (t, v, night) => {
      const w = pick(v, ["#6FD3C8", "#7FC8D8", "#9AD8B8"]), rock = pick(v, ["#8E8A84", "#9A8E7A", "#7E848A"], 1);
      return (
        <g>
          {rep(range(9), (i) => Rock(-400 + i * 100, -150, 120, 60, i % 2 ? rock : lt(rock, 0.1), 50 + i))}
          <ellipse cx={-10} cy={-110} rx={420} ry={70} fill={w} {...s} />
          <ellipse cx={-60} cy={-120} rx={260} ry={30} fill={lt(w, 0.35)} opacity={0.8} />
          {rep(range(6), (i) => { const p = (t * 0.6 + i * 0.37) % 1; return <circle cx={-300 + i * 110} cy={f1(-90 - p * 40)} r={f1(5 + p * 5)} fill={WHITE} stroke={INK} strokeWidth={2.5} />; })}
          {rep(range(10), (i) => Rock(-450 + i * 96, -10, 120, 70, i % 2 ? dk(rock, 0.08) : rock, 70 + i))}
          {rep([-300, -120, 60, 240], (x, i) => <g transform={`translate(${x} 0) scale(1.4)`}>{Steam(t + i * 0.8, 0, -110, 1.3)}</g>)}
          {Rod(400, -40, 400, -420, WOOD_D, 12)}
          {Box(290, -500, 200, 110, WOOD, { rx: 8, grain: "h" })}
          {Txt(390, -455, "SUỐI", 30, WHITE)}{Txt(390, -415, "NƯỚC NÓNG", 22, "#FFE7B0")}
          {night && <g>{Glow(-420, -480, 90, "#FFC75A", 0.9)}{Rod(-420, -40, -420, -440, WOOD_D, 10)}<rect x={-445} y={-500} width={50} height={60} rx={10} fill="#FFE7A0" {...s} strokeWidth={5} /></g>}
        </g>
      );
    } },
  "mud-volcano-bubbling": { d: "small grey mud volcano: a cone of cracked mud with a crater where a big mud bubble swells and pops, wet mud runs down (núi lửa bùn)", r: "",
    g: { w: 900, h: 520 },
    b: (t, v) => {
      const mud = pick(v, ["#8A7A6A", "#7E7A70", "#94826A"]), p = (t * 0.7) % 1, r = 22 + 56 * p;
      return (
        <g>
          {Shape("M -440 0 C -300 -60 -180 -300 -90 -330 L 90 -330 C 180 -300 300 -60 440 0 Z", mud,
            { shade: "M 90 -330 C 180 -300 300 -60 440 0 L 220 0 C 160 -100 110 -250 60 -330 Z", hi: "M -300 -60 C -220 -130 -160 -240 -110 -300" })}
          {Shape("M -60 -330 C -80 -250 -130 -180 -160 -60 C -120 -70 -110 -160 -70 -230 C -50 -270 -30 -300 -20 -330 Z", dk(mud, 0.2), { sw: 4 })}
          {Shape("M 40 -330 C 60 -240 110 -150 120 -40 C 150 -60 140 -170 100 -250 Z", dk(mud, 0.2), { sw: 4 })}
          <ellipse cx={0} cy={-332} rx={96} ry={22} fill={dk(mud, 0.38)} {...s} strokeWidth={5} />
          {p < 0.85
            ? <circle cx={0} cy={f1(-336 - r * 0.55)} r={f1(r)} fill={lt(mud, 0.12)} stroke={INK} strokeWidth={5} />
            : rep(range(6), (i) => { const a = Math.PI * (1.1 + i * 0.16), d = 60 + (p - 0.85) * 900; return <circle cx={f1(Math.cos(a) * d)} cy={f1(-360 + Math.sin(a) * d * 0.7)} r={9} fill={lt(mud, 0.12)} stroke={INK} strokeWidth={3} />; })}
          {p < 0.85 && <ellipse cx={f1(-r * 0.35)} cy={f1(-336 - r * 0.85)} rx={f1(r * 0.22)} ry={f1(r * 0.12)} fill={WHITE} opacity={0.7} />}
          {rep([[-380, -10], [-260, -30], [300, -20], [380, -6]] as const, ([x, y]) => L(`M ${x} ${y} l 30 -10 l 20 14 l 30 -8`, 3, dk(mud, 0.4)))}
        </g>
      );
    } },
  "canyon-wall-strata": { d: "stepped red-rock canyon wall with bands of coloured sandstone strata, ledges with shrubs and a talus of fallen rock at the foot (hẻm núi)", r: "blocking bg_furniture",
    g: { w: 1400, h: 1200 },
    b: (t, v) => {
      const pal = pick(v, [["#C8643A", "#D9874E", "#B85434", "#E0A066", "#C26A40", "#D88A50", "#A84C30"], ["#B87A50", "#D0A070", "#A86A44", "#E2BC88", "#B4784C", "#C89060", "#9A5E3A"], ["#C05040", "#D87A58", "#A84434", "#E09A70", "#B85A44", "#D07858", "#984030"]]);
      const bands = [[0, -200, 0, 0], [-200, -420, 10, 70], [-420, -560, 30, 150], [-560, -780, 40, 330], [-780, -900, 90, 380], [-900, -1080, 110, 560], [-1080, -1180, 150, 720]] as const;
      return (
        <g>
          {rep(bands, ([yb, yt, li, ri], i) => {
            const c = pal[i % pal.length]!, x0 = -700 + li, x1 = 700 - ri;
            return <g>{Shape(`M ${x0} ${yb} L ${x0 + 10} ${f1(yt + 6)} L ${x0 + 24} ${yt} L ${x1 - 24} ${yt} L ${x1 - 10} ${f1(yt + 6)} L ${x1} ${yb} Z`, c,
              { shade: `M ${f1(x1 - (x1 - x0) * 0.2)} ${yt + 4} L ${x1 - 12} ${yt + 6} L ${x1} ${yb} L ${f1(x1 - (x1 - x0) * 0.18)} ${yb} Z`, sw: 6 })}
              {rep(range(3), (k) => L(`M ${f1(x0 + (x1 - x0) * (0.15 + k * 0.28 + hash(i, k) * 0.1))} ${yt + 8} l ${(k % 2 ? 6 : -6)} ${f1((yb - yt) * 0.7)}`, 3, dk(c, 0.3)))}</g>;
          })}
          {Blobs([[-520, -440, 34], [-480, -450, 26]], "#6F8A44", "#5A7438", 5)}
          {Blobs([[220, -800, 30], [252, -806, 22]], "#6F8A44", "#5A7438", 5)}
          {Blobs([[310, -570, 32], [340, -574, 24]], "#6F8A44", "#5A7438", 5)}
          {Rock(-560, 0, 200, 110, dk(pal[0]!, 0.1), 61)}{Rock(-400, 0, 120, 60, pal[2]!, 62)}{Rock(480, 0, 240, 120, dk(pal[0]!, 0.1), 63)}{Rock(620, 0, 100, 60, pal[2]!, 64)}
        </g>
      );
    } },
  "basalt-column-coast": { d: "coast of hexagonal basalt columns of stepped heights, sea washing at their foot (Gành Đá Đĩa)", r: "blocking",
    g: { w: 1200, h: 700 },
    b: (t, v, night) => {
      const c = pick(v, ["#4A4E55", "#5A5048", "#3E4A50"]), sea = night ? "#2E4E6E" : "#4E9FC0";
      return (
        <g>
          {rep(range(16), (i) => {
            const x0 = -590 + i * 74, w = 70, top = -(250 + 380 * Math.sin(((i + 1) / 17) * Math.PI) * (0.75 + 0.25 * hash(i, 81))), cc = i % 3 === 0 ? lt(c, 0.08) : i % 3 === 1 ? c : dk(c, 0.08);
            return <g>{Box(x0, top, w, -top, cc, { sw: 5 })}
              <path d={`M ${x0} ${f1(top)} L ${x0 + w * 0.25} ${f1(top - 16)} L ${x0 + w * 0.75} ${f1(top - 16)} L ${x0 + w} ${f1(top)} L ${x0 + w * 0.75} ${f1(top + 14)} L ${x0 + w * 0.25} ${f1(top + 14)} Z`} fill={lt(cc, 0.3)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              {L(`M ${x0 + 4} ${f1(top * 0.5 + hash(i, 2) * 60)} l ${w - 8} 8`, 3)}</g>;
          })}
          {Water(-600, 600, -130, t, sea)}
          {Foam(-380, -130, 26, t)}{Foam(-60, -130, 30, t, 1)}{Foam(260, -130, 28, t, 2)}{Foam(520, -130, 26, t, 3)}
        </g>
      );
    } },
  "boulder-scree-slope": { d: "steep mountain slope of loose scree and boulders, a big boulder perched on top, a pebble rolling down (sườn núi đá lở)", r: "blocking",
    g: { w: 1200, h: 720 },
    b: (t, v) => {
      const earth = pick(v, ["#9A8A72", "#8A8478", "#A08060"]), rock = pick(v, ["#8A8E94", "#9A9086", "#7E848A"], 1), p = (t * 0.35) % 1;
      return (
        <g>
          {Shape("M -600 0 L -600 -520 C -420 -540 -260 -480 -120 -380 C 80 -230 330 -80 600 0 Z", earth,
            { shade: "M -120 -380 C 80 -230 330 -80 600 0 L 200 0 C 100 -100 0 -250 -120 -380 Z" })}
          {rep(range(22), (i) => {
            const x = -560 + hash(i, 5) * 1000, ys = x < -120 ? -520 + (x + 600) * 0.29 : -380 + (x + 120) * 0.53, y = Math.min(-8, ys + 30 + hash(i, 6) * Math.max(10, -ys - 50));
            const w = 40 + hash(i, 7) * 70;
            return Rock(Math.round(x), Math.round(y), Math.round(w), Math.round(w * 0.6), i % 2 ? rock : lt(rock, 0.12), 90 + i, 4);
          })}
          {Rock(-440, -515, 250, 160, dk(rock, 0.05), 120)}
          {L("M -580 -520 l 40 -8", 3)}
          <g transform={`translate(${f1(-100 + p * 600)} ${f1(-400 + p * 380)}) rotate(${f1(p * 720)})`}><circle cx={0} cy={-18} r={18} fill={rock} stroke={INK} strokeWidth={4} /><path d="M -8 -26 L 6 -12" stroke={INK} strokeWidth={3} /></g>
        </g>
      );
    } },
  "eroded-riverbank-roots": { d: "undercut earth riverbank showing soil layers and dangling tree roots, a tree on top, slow river water at the foot (bờ sông sạt lở)", r: "blocking",
    g: { w: 1200, h: 720 },
    b: (t, v, night) => {
      const soil = pick(v, ["#8A5A3A", "#9A6A44", "#7A5A40"]), w = night ? "#3A5A6A" : pick(v, ["#8AA890", "#9AA878", "#7FA0A8"], 1);
      return (
        <g>
          {Shape("M -600 -130 L -600 -470 L 200 -480 C 250 -420 190 -350 240 -280 C 270 -220 260 -170 300 -130 Z", soil,
            { shade: "M 160 -450 C 220 -400 170 -330 220 -270 C 250 -210 240 -170 280 -130 L 180 -130 C 150 -250 170 -350 160 -450 Z" })}
          {rep([-410, -350, -280, -210], (y, i) => L(`M -590 ${y} Q -200 ${y + (i % 2 ? 14 : -10)} ${200 + (i % 2) * 30} ${y + 6}`, 3.5, dk(soil, 0.35)))}
          {Shape("M -600 -470 L 200 -480 C 215 -462 212 -448 196 -440 C -100 -440 -400 -430 -600 -436 Z", "#6FA34E", { sw: 5 })}
          {rep([[150, -440, 200, 0], [110, -430, 260, 1], [190, -380, 170, 2], [60, -436, 150, 3]] as const, ([x, y, l, i]) => Stroke(`M ${x} ${y} q ${40 + i * 10} ${l * 0.4} ${20 + i * 8} ${l * 0.7} q -10 ${l * 0.2} ${10 + i * 5} ${l * 0.3}`, "#B08A60", 5, 5))}
          {Rod(-150, -440, -160, -560, WOOD_D, 30)}
          {Blobs([[-260, -590, 70], [-120, -620, 80], [0, -580, 60]], LEAF)}
          {Water(-600, 600, -150, t, w, { amp: 5 })}
          {rep([-540, -380], (x) => <g transform={`translate(${x} -470)`}>{Tuft(0, 1, "#4E7F38")}</g>)}
        </g>
      );
    } },
  "summit-marker-cairn": { d: "mountain summit cairn of stacked flat stones with a small height plate and a flag on a pole flapping in the wind (đỉnh núi, cột mốc đỉnh)", r: "beside",
    g: { w: 500, h: 700 },
    b: (t, v) => {
      const flag = pick(v, ["vn", "orange", "white"]), c = pick(v, ["#9A9890", "#8E8A84", "#A8A090"], 1), wv = Math.sin(t * 5) * 12;
      return (
        <g>
          {Shape("M -250 0 C -200 -80 -100 -110 0 -110 C 100 -110 200 -80 250 0 Z", dk(c, 0.1))}
          {rep([[0, -130, 130, 30], [10, -185, 105, 28], [-5, -236, 86, 25], [5, -280, 66, 21], [0, -314, 46, 16]] as const, ([x, y, rx, ry], i) =>
            <g><ellipse cx={x} cy={y} rx={rx} ry={ry} fill={i % 2 ? c : lt(c, 0.12)} {...s} strokeWidth={5} /><path d={`M ${x - rx * 0.6} ${y - ry * 0.35} q ${rx * 0.4} ${-ry * 0.4} ${rx * 0.8} 0`} fill="none" stroke={lt(c, 0.5)} strokeWidth={4} strokeLinecap="round" /></g>)}
          {Box(-70, -168, 140, 60, "#E8E2D0", { rx: 6, sw: 4 })}{Txt(0, -126, pick(v, ["1.000 m", "2.019 m", "3.143 m"], 2), 26, DARK)}
          {Rod(0, -320, 0, -680, WOOD_L, 10)}
          {Shape(`M 8 -670 Q 70 ${f1(-680 + wv)} 150 -664 L 150 -580 Q 70 ${f1(-594 + wv)} 8 -584 Z`, flag === "vn" ? RED : flag === "orange" ? ORANGE : WHITE, { sw: 5 })}
          {flag === "vn" && <path d={`M 79 -652 L 87 -630 L 110 -630 L 92 -616 L 99 -594 L 79 -608 L 59 -594 L 66 -616 L 48 -630 L 71 -630 Z`} fill={YELLOW} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" transform={`translate(0 ${f1(wv * 0.5)})`} />}
        </g>
      );
    } },
  // ── bridges ────────────────────────────────────────────────────────────────
  "plank-footbridge-ditch": { d: "a few rough planks laid across a muddy irrigation ditch between grassy banks, a bamboo handrail on one side (cầu ván bắc qua mương)", r: "seat",
    g: { w: 900, h: 360, seat: 118, top: 118 },
    b: (t, v) => {
      const wood = pick(v, [WOOD, "#8A7050", WOOD_L]);
      return (
        <g>
          {Water(-270, 270, -46, t, "#8A9A6A", { amp: 4 })}
          {Shape("M -450 0 L -450 -100 C -360 -110 -300 -100 -250 -60 C -220 -30 -210 -10 -200 0 Z", "#8A6A44")}
          {Shape("M 450 0 L 450 -100 C 360 -110 300 -100 250 -60 C 220 -30 210 -10 200 0 Z", "#8A6A44")}
          {Shape("M -450 -100 C -360 -110 -300 -100 -260 -70 C -300 -80 -380 -84 -450 -78 Z", "#6FA34E", { sw: 5 })}
          {Shape("M 450 -100 C 360 -110 300 -100 260 -70 C 300 -80 380 -84 450 -78 Z", "#6FA34E", { sw: 5 })}
          {Rod(-230, -100, -226, -20, WOOD_D, 12)}{Rod(230, -100, 226, -20, WOOD_D, 12)}
          {Box(-330, -128, 660, 24, wood, { grain: "h", sw: 6 })}
          {L("M -110 -128 L -112 -104 M 120 -128 L 118 -104", 3)}
          {Rod(-290, -128, -292, -330, BAMBOO_D, 10)}{Rod(290, -128, 292, -330, BAMBOO_D, 10)}
          {Rod(-300, -318, 300, -312, BAMBOO, 12)}
          {rep([-410, 380], (x) => <g transform={`translate(${x} -100)`}>{Tuft(0, 1, "#4E7F38")}</g>)}
        </g>
      );
    } },
  "tile-roof-covered-bridge": { d: "old covered bridge with a curved tile roof on red wooden posts, a balustrade, a name board and hanging lanterns, on stone piers over a stream (cầu ngói)", r: "seat",
    g: { w: 1200, h: 820, seat: 240, top: 240 },
    b: (t, v, night) => {
      const post = pick(v, [RED, "#8E3A2A", WOOD]), roof = pick(v, [TERRA, "#9A5A3A", "#6E6A66"], 1);
      return (
        <g>
          {Box(-470, -220, 110, 220, STONE, { sw: 6 })}{Stones(-470, -220, 110, 220, STONE, { row: 55, minW: 50, maxW: 60 })}
          {Box(360, -220, 110, 220, STONE, { sw: 6 })}{Stones(360, -220, 110, 220, STONE, { row: 55, minW: 50, maxW: 60, seed: 5 })}
          {Water(-600, 600, -90, t, night ? "#2E4E6E" : WATER)}
          {rep([-520, -260, 0, 260, 520], (x) => Rod(x, -240, x, -560, post, 18))}
          {Box(-560, -262, 1120, 40, WOOD_D, { grain: "h" })}
          {Box(-540, -360, 1080, 18, dk(post, 0.1), { sw: 5 })}
          {rep(range(22), (i) => Rod(-515 + i * 49, -344, -515 + i * 49, -262, dk(post, 0.1), 7))}
          {rep([-390, -130, 130, 390], (x, i) => <g>
            {night && Glow(x, -470, 90, "#FF7A3A", 0.9)}
            <path d={`M ${x} -560 L ${x} -510`} stroke={INK} strokeWidth={3} />
            <ellipse cx={x} cy={f1(-480 + Math.sin(t * 1.6 + i) * 3)} rx={26} ry={32} fill={night ? "#FF9A6A" : RED} {...s} strokeWidth={4} />
          </g>)}
          {Roof(-560, 560, -560, 200, roof, 40)}
          {Box(-560, -578, 1120, 22, dk(roof, 0.2), { sw: 5 })}
          {Box(-100, -716, 200, 64, DARK, { rx: 6, sw: 5 })}{Txt(0, -670, "CẦU NGÓI", 32, GOLD)}
          {Box(-30, -800, 60, 46, GOLD, { rx: 20, sw: 5 })}
        </g>
      );
    } },
  "cable-suspension-footbridge": { d: "rural steel-cable suspension footbridge: two concrete towers, sagging main cables with hangers, a narrow deck with mesh railings over a river, swaying a little (cầu treo dân sinh)", r: "seat",
    g: { w: 1600, h: 960, seat: 230, top: 230 },
    b: (t, v, night) => {
      const tower = pick(v, [CONC, "#C8B898", "#B8C0C8"]), cable = pick(v, [METAL_D, "#3E5A7A", "#8E2E2A"], 1), sw = Math.sin(t * 1.3) * 5;
      const main = sag(-680, 680, -860, -300);
      return (
        <g>
          {Water(-620, 620, -70, t, night ? "#2E4E6E" : "#7FB0B8")}
          {Shape("M -800 0 L -800 -230 L -660 -230 C -610 -160 -580 -80 -560 0 Z", "#8A7A5A")}
          {Shape("M 800 0 L 800 -230 L 660 -230 C 610 -160 580 -80 560 0 Z", "#8A7A5A")}
          {rep([-1, 1], (d) => <g>
            {Shape(`M ${d * 740} 0 L ${d * 710} -880 L ${d * 650} -880 L ${d * 620} 0 Z`, tower, { sw: 6 })}
            {Box(d * 680 - 50, -910, 100, 36, dk(tower, 0.15), { sw: 5 })}
            {L(`M ${d * 690} -880 L ${d * 790} -240`, 6, INK)}
            {night && Glow(d * 680, -930, 70, "#FFD98A", 0.9)}
            <circle cx={d * 680} cy={-930} r={12} fill={night ? "#FFF3B0" : METAL} stroke={INK} strokeWidth={4} />
          </g>)}
          <g transform={`translate(0 ${f1(sw)})`}>
            {rep(main.slice(1, -1), ([x, y]) => <path d={`M ${f1(x)} ${f1(y)} L ${f1(x)} -250`} stroke={INK} strokeWidth={3.5} />)}
            {Stroke(poly(main), cable, 6, 6)}
            {Box(-660, -250, 1320, 26, METAL_D, { sw: 5 })}
            <path d={mesh(-640, -350, 640, -254, 48)} fill="none" stroke={METAL_D} strokeWidth={3} />
            {Rod(-650, -352, 650, -352, METAL, 8)}
          </g>
        </g>
      );
    } },
  "iron-truss-railway-bridge": { d: "section of a riveted iron through-truss railway bridge on stone piers over a river, rails on the deck (cầu sắt đường sắt — like Long Biên)", r: "blocking",
    g: { w: 1800, h: 820 },
    b: (t, v, night) => {
      const steel = pick(v, ["#5E6E7A", "#8E3E32", "#3E5A6E"]), xs = range(11).map((i) => -860 + i * 172);
      return (
        <g>
          {rep([-600, 520], (x, i) => <g>{Box(x - 70, -310, 140, 310, STONE_L, { sw: 6 })}{Stones(x - 70, -310, 140, 310, STONE_L, { row: 62, minW: 60, maxW: 70, seed: 7 + i })}</g>)}
          {Water(-900, 900, -110, t, night ? "#2E4E6E" : "#7AA8A0")}
          {Box(-900, -344, 1800, 36, dk(steel, 0.1), { sw: 6 })}
          {rep(range(60), (i) => <rect x={-890 + i * 30} y={-356} width={14} height={12} fill={WOOD_D} stroke={INK} strokeWidth={2} />)}
          {L("M -900 -358 L 900 -358", 5, METAL)}
          {rep(xs.slice(0, -1), (x, i) => i % 2 ? Rod(x, -760, x + 172, -344, steel, 13) : Rod(x, -344, x + 172, -760, steel, 13))}
          {rep(xs, (x) => Rod(x, -344, x, -760, steel, 15))}
          {Rod(-900, -344, -860, -760, steel, 18)}{Rod(900, -344, 860, -760, steel, 18)}
          {Box(-870, -782, 1740, 34, steel, { sw: 6 })}
          {rep(xs, (x) => <g>{Rivet(x - 12, -766)}{Rivet(x + 12, -766)}{Rivet(x, -330)}</g>)}
          {night && Glow(-880, -810, 60, "#FF3A2A", 0.8 + 0.2 * Math.sin(t * 3))}
          <circle cx={-880} cy={-800} r={12} fill={night ? "#FF6A5A" : RED_D} stroke={INK} strokeWidth={4} />
        </g>
      );
    } },
  "river-bridge-pier": { d: "tall concrete river-bridge pier: two tapered columns on a footing in the water, a cap beam under the box-girder deck, parapet and a lamp post (trụ cầu bắc qua sông)", r: "blocking bg_furniture",
    g: { w: 1200, h: 1150 },
    b: (t, v, night) => {
      const c = pick(v, [CONC, "#C4BCB0", "#A8ACB0"]);
      return (
        <g>
          {Box(-340, -140, 680, 90, dk(c, 0.1))}
          {rep([-1, 1], (d) => Shape(`M ${d * 270} -130 L ${d * 230} -840 L ${d * 110} -840 L ${d * 80} -130 Z`, c,
            { shade: d > 0 ? "M 230 -840 L 270 -130 L 210 -130 L 190 -840 Z" : "M -110 -840 L -80 -130 L -130 -130 L -150 -840 Z" }))}
          {rep([-1, 1], (d) => <path d={`M ${d * 262} -300 L ${d * 84} -300 L ${d * 82} -200 L ${d * 266} -200 Z`} fill={dk(c, 0.3)} opacity={0.55} />)}
          {Box(-330, -900, 660, 64, c)}
          {rep([-250, -80, 80, 250], (x) => Box(x - 20, -916, 40, 16, DARK, { sw: 4, flat: true }))}
          {Box(-600, -1010, 1200, 96, lt(c, 0.06))}
          {Box(-600, -1050, 1200, 40, c, { sw: 6 })}
          {Rod(300, -1050, 300, -1120, METAL_D, 10)}{Rod(300, -1120, 360, -1130, METAL_D, 8)}
          {night && Glow(360, -1112, 90, "#FFB34A", 1)}
          <ellipse cx={362} cy={-1122} rx={22} ry={10} fill={night ? "#FFE07A" : METAL} stroke={INK} strokeWidth={4} />
          {night && rep([-400, 0, 400], (x) => Glow(x, -900, 120, "#FFB34A", 0.5))}
          {Water(-600, 600, -160, t, night ? "#2E4E6E" : "#7AA8B0")}
        </g>
      );
    } },
  "pontoon-float-bridge": { d: "floating pontoon bridge: plank deck sections on bobbing plastic drums, a rope railing on posts (cầu phao)", r: "seat",
    g: { w: 1400, h: 320, seat: 112, top: 112 },
    b: (t, v, night) => {
      const drum = pick(v, ["#2F6FB0", "#E07A2A", "#3E8A5A"]), seg = range(6).map((i) => ({ x: -575 + i * 230, b: Math.sin(t * 1.6 + i * 0.9) * 5 }));
      const tops = seg.map(({ x, b }) => [x - 100, -270 + b] as const);
      return (
        <g>
          {rep(seg, ({ x, b }) => <g>{Box(x - 104, -96 + b, 98, 70, drum, { rx: 30, sw: 5 })}{Box(x + 6, -96 + b, 98, 70, drum, { rx: 30, sw: 5 })}</g>)}
          {Water(-700, 700, -50, t, night ? "#2E4E6E" : WATER)}
          {rep(seg, ({ x, b }) => <g>{Box(x - 114, -120 + b, 228, 24, WOOD, { grain: "h", sw: 5 })}{Rod(x - 100, -120 + b, x - 100, -270 + b, WOOD_D, 8)}</g>)}
          {Rod(690 - 15, -120 + seg[5]!.b, 690 - 15, -270 + seg[5]!.b, WOOD_D, 8)}
          {Stroke([...tops, [675, -270 + seg[5]!.b] as const].map(([x, y], i, a) => i ? `Q ${f1((a[i - 1]![0] + x) / 2)} ${f1((a[i - 1]![1] + y) / 2 + 26)} ${f1(x)} ${f1(y)}` : `M ${f1(x)} ${f1(y)}`).join(" "), "#D9C08A", 4, 5)}
        </g>
      );
    } },
  "bamboo-pole-bridge": { d: "rickety country bamboo bridge: a deck of bundled bamboo poles on X-crossed bamboo legs standing in the river, a single bamboo handrail (cầu tre lắt lẻo)", r: "seat",
    g: { w: 1300, h: 660, seat: 345, top: 345 },
    b: (t, v, night) => {
      const bam = pick(v, [BAMBOO, "#B8A060", "#A89A5A"]), legs = [-470, -160, 160, 470];
      return (
        <g>
          {rep(legs, (x) => <g>{Rod(x - 70, 0, x + 40, -350, dk(bam, 0.12), 12)}{Rod(x + 70, 0, x - 40, -350, dk(bam, 0.12), 12)}</g>)}
          {Water(-650, 650, -120, t, night ? "#2E4E5E" : "#8AB0A0")}
          {Shape("M -650 0 L -650 -345 L -600 -345 C -580 -220 -560 -100 -520 0 Z", "#8A6A44", { sw: 6 })}
          {Shape("M 650 0 L 650 -345 L 600 -345 C 580 -220 560 -100 520 0 Z", "#8A6A44", { sw: 6 })}
          {Rod(-640, -340, 640, -340, bam, 14)}{Rod(-640, -356, 640, -352, lt(bam, 0.1), 12)}
          {rep(range(13), (i) => L(`M ${-600 + i * 100} -364 L ${-600 + i * 100} -332`, 4, BAMBOO_D))}
          {rep(legs, (x) => <g>{Rod(x, -350, x + 4, -600, bam, 10)}{L(`M ${x - 14} -352 L ${x + 14} -340 M ${x - 14} -340 L ${x + 14} -352`, 4, "#5A4A2A")}</g>)}
          {Rod(-640, -575, 640, -590, bam, 11)}
          {rep(legs, (x) => L(`M ${x - 12} -590 L ${x + 14} -576`, 4, "#5A4A2A"))}
        </g>
      );
    } },
  "log-bridge-over-brook": { d: "a single fallen tree trunk lying across a rocky mountain brook as a footbridge, moss and a broken branch stub on it (cầu khúc gỗ qua suối)", r: "seat",
    g: { w: 1000, h: 330, seat: 160, top: 160 },
    b: (t, v, night) => {
      const bark = pick(v, [WOOD, "#7A5A3A", "#8A6A4A"]), rock = pick(v, ["#8A8E94", "#9A9086", "#7E848A"], 1);
      return (
        <g>
          {Water(-320, 320, -56, t, night ? "#2E4E6E" : "#7FC0D8", { amp: 5 })}
          {rep(range(5), (i) => <path d={`M -300 ${-40 + i * 8} L 300 ${-36 + i * 8}`} stroke={WHITE} strokeWidth={4} strokeLinecap="round" strokeDasharray="30 70" strokeDashoffset={f1(-t * (120 + i * 25))} opacity={0.8} />)}
          {Rock(-410, 0, 220, 140, rock, 131)}{Rock(-260, 0, 130, 70, lt(rock, 0.1), 132)}{Rock(400, 0, 240, 150, rock, 133)}{Rock(250, 0, 120, 60, lt(rock, 0.1), 134)}
          {Rod(-110, -150, -80, -240, bark, 14)}
          {Rod(-440, -136, 420, -162, bark, 42)}
          {rep([-300, -40, 220], (x) => L(`M ${x} -140 q 60 -8 120 -4`, 3, dk(bark, 0.35)))}
          <ellipse cx={436} cy={-162} rx={18} ry={28} fill={lt(bark, 0.4)} {...s} strokeWidth={5} />
          <ellipse cx={436} cy={-162} rx={8} ry={14} fill="none" stroke={dk(bark, 0.2)} strokeWidth={3} />
          {rep([[-260, 70], [60, 90], [300, 50]] as const, ([x, w]) => <path d={`M ${x} -170 q ${w / 2} -18 ${w} -2 l -6 10 q ${-w / 2} -8 ${-w + 6} 2 Z`} fill="#6F9A40" stroke={INK} strokeWidth={3} />)}
          <g><path d="M -180 -176 L -180 -196" stroke={INK} strokeWidth={6} /><ellipse cx={-180} cy={-198} rx={14} ry={8} fill="#E07A4A" stroke={INK} strokeWidth={3} /></g>
        </g>
      );
    } },
  // ── water works ────────────────────────────────────────────────────────────
  "dam-spillway-gates": { d: "concrete dam with three spillway bays, the steel gates lifted and white water roaring down the face into a foaming river, lamps along the crest road (đập thủy điện xả lũ)", r: "blocking bg_furniture",
    g: { w: 1600, h: 1000 },
    b: (t, v, night) => {
      const gate = pick(v, ["#4E6E8A", "#5A7A5A", "#7A5A4A"]), open = pick(v, [[1, 1, 1], [0, 1, 0], [1, 0, 1]], 1), bays = [-460, 0, 460];
      return (
        <g>
          {Box(-800, -880, 1600, 880, CONC)}
          {rep([-660, -440, -220], (y) => L(`M -790 ${y} L 790 ${y}`, 3, dk(CONC, 0.25)))}
          {rep(bays, (x, i) => <g>
            {Box(x - 150, -860, 300, 120, dk(CONC, 0.4), { sw: 5, flat: true })}
            {Box(x - 140, open[i] ? -870 : -760, 280, 110, gate, { sw: 5 })}
            {rep([-90, 0, 90], (dx) => L(`M ${x + dx} ${open[i] ? -866 : -756} l 0 100`, 3, dk(gate, 0.3)))}
            {open[i] ? <g>
              {Shape(`M ${x - 140} -760 C ${x - 150} -500 ${x - 170} -250 ${x - 190} -60 L ${x + 190} -60 C ${x + 170} -250 ${x + 150} -500 ${x + 140} -760 Z`, "#D8F0F8", { sw: 5 })}
              {rep(range(6), (k) => <path d={`M ${x - 110 + k * 44} -740 L ${x - 140 + k * 56} -80`} stroke={night ? "#8FB8D0" : "#7FC0E0"} strokeWidth={8} strokeLinecap="round" strokeDasharray="50 40" strokeDashoffset={f1(-t * (300 + k * 30))} />)}
            </g> : null}
          </g>)}
          {rep([-230, 230], (x) => Box(x - 50, -900, 100, 900, lt(CONC, 0.12), { sw: 6 }))}
          {Box(-800, -920, 1600, 44, lt(CONC, 0.1))}
          {Rod(-790, -950, 790, -950, METAL_D, 6)}
          {rep([-700, -230, 230, 700], (x) => <g>{Rod(x, -920, x, -950, METAL_D, 6)}{Rod(x, -920, x, -990, METAL_D, 8)}{night && Glow(x, -990, 80, "#FFD98A", 0.9)}<circle cx={x} cy={-994} r={11} fill={night ? "#FFF3B0" : METAL} stroke={INK} strokeWidth={4} /></g>)}
          {Water(-800, 800, -80, t, night ? "#2E4E6E" : "#7FB8C8")}
          {rep(bays, (x, i) => open[i] ? <g>{Foam(x - 120, -80, 50, t, i)}{Foam(x, -90, 60, t, i + 1)}{Foam(x + 120, -80, 50, t, i + 2)}</g> : null)}
        </g>
      );
    } },
  "irrigation-sluice-gate": { d: "concrete irrigation sluice: a headwall with a steel gate raised by a handwheel screw on a frame, water gushing out of the opening into the canal (cống thủy lợi)", r: "beside",
    g: { w: 900, h: 720 },
    b: (t, v, night) => {
      const gate = pick(v, ["#4E6E8A", "#5A6A50", "#8A4E3A"]);
      return (
        <g>
          {Shape("M -300 -400 L -450 -160 L -450 0 L -300 0 Z", dk(CONC, 0.08))}
          {Shape("M 300 -400 L 450 -160 L 450 0 L 300 0 Z", dk(CONC, 0.08))}
          {Box(-300, -400, 600, 400, CONC)}
          {Box(-150, -190, 300, 190, "#1E2A30", { sw: 6, flat: true })}
          {Rod(-190, -400, -190, -620, METAL_D, 14)}{Rod(190, -400, 190, -620, METAL_D, 14)}
          {Box(-210, -640, 420, 36, METAL_D, { sw: 5 })}
          {Rod(0, -640, 0, -330, METAL, 8)}
          {Box(-160, -340, 320, 150, gate, { sw: 6 })}
          {rep([-80, 0, 80], (x) => L(`M ${x} -336 L ${x} -194`, 3, dk(gate, 0.35)))}
          <ellipse cx={0} cy={-668} rx={70} ry={22} fill="none" stroke={INK} strokeWidth={14} />
          <ellipse cx={0} cy={-668} rx={70} ry={22} fill="none" stroke={RED} strokeWidth={7} />
          {L("M -70 -668 L 70 -668 M 0 -690 L 0 -646", 5)}
          {Shape("M -150 -60 C -170 -40 -190 -20 -200 0 L 200 0 C 190 -20 170 -40 150 -60 L 150 -190 L -150 -190 Z", "#CFEAF5", { sw: 5 })}
          {rep(range(5), (k) => <path d={`M ${-110 + k * 55} -180 L ${-140 + k * 70} -10`} stroke="#7FC0E0" strokeWidth={7} strokeLinecap="round" strokeDasharray="34 26" strokeDashoffset={f1(-t * 220)} />)}
          {Water(-450, 450, -50, t, night ? "#2E4E6E" : "#7FB0A0", { amp: 4 })}
          {Foam(-110, -50, 34, t)}{Foam(110, -50, 34, t, 2)}
          {Box(160, -380, 120, 50, "#2F5F8F", { rx: 6, sw: 4 })}{Txt(220, -345, pick(v, ["CỐNG 1", "CỐNG 3", "C. TIÊU"], 2), 24, WHITE)}
        </g>
      );
    } },
  "river-dyke-revetment": { d: "big river dyke seen from the river: a stone-block revetment at the water, grassy slope above, concrete road on top with steps, a white kilometre post (đê sông, kè đá)", r: "blocking",
    g: { w: 1400, h: 540, top: 420 },
    b: (t, v, night) => {
      const grass = pick(v, ["#7FAF52", "#8AB45A", "#6FA34E"]);
      return (
        <g>
          {Shape("M -700 0 L -300 -420 L 300 -420 L 700 0 Z", grass)}
          {Shape("M -700 0 L -462 -250 L 462 -250 L 700 0 Z", "#A8A49A")}
          <path d={mesh(-440, -240, 440, -10, 70)} fill="none" stroke={dk("#A8A49A", 0.35)} strokeWidth={3.5} />
          {L("M -700 0 L -462 -250 L 462 -250 L 700 0", 6)}
          {Box(-60, -420, 120, 420, lt("#A8A49A", 0.15), { sw: 5 })}
          {rep(range(13), (i) => L(`M -60 ${-30 - i * 30} L 60 ${-30 - i * 30}`, 3))}
          {Box(-320, -440, 640, 26, "#8E8A84", { sw: 5 })}
          {Box(230, -520, 40, 80, WHITE, { rx: 6, sw: 4 })}<rect x={230} y={-520} width={40} height={26} rx={6} fill={RED} stroke={INK} strokeWidth={4} />
          {rep([-380, 340, 420], (x) => <g transform={`translate(${x} ${x < 0 ? -320 : -300})`}>{Tuft(0, 1, dk(grass, 0.3))}</g>)}
          {Water(-700, 700, -90, t, night ? "#3A5A6A" : pick(v, ["#A89A70", "#8AA8A0", "#9AA080"], 1), { amp: 5 })}
        </g>
      );
    } },
  "stone-aqueduct-arches": { d: "old stone aqueduct: a row of round arches on square piers carrying a water channel along the top (cầu dẫn nước bằng đá)", r: "blocking bg_furniture",
    g: { w: 1500, h: 900 },
    b: (t, v, night) => {
      const c = pick(v, [STONE_L, "#C8B490", "#B8A898"]), xs = range(5).map((i) => -750 + i * 350);
      let d = "M -750 0 L -750 -820 L 750 -820 L 750 0";
      for (let i = 3; i >= 0; i--) d += ` L ${xs[i + 1]} 0 L ${xs[i + 1]} -400 A 125 125 0 0 0 ${xs[i]! + 100} -400 L ${xs[i]! + 100} 0`;
      d += " L -650 0 Z";
      return (
        <g>
          {Shape(d, c)}
          {Stones(-744, -816, 1488, 290, c, { row: 58, minW: 90, maxW: 150, seed: 9 })}
          {rep(xs, (x, i) => Stones(x + 4, -520, 92, 516, c, { row: 65, minW: 46, maxW: 50, seed: 20 + i }))}
          {rep(xs.slice(0, 4), (x) => <path d={`M ${x + 350} -400 A 125 125 0 0 0 ${x + 100} -400`} fill="none" stroke={dk(c, 0.2)} strokeWidth={22} />)}
          {rep(xs.slice(0, 4), (x) => <g>{rep(range(7), (k) => { const a = Math.PI * (k + 0.5) / 7, cx = x + 225; return L(`M ${f1(cx + Math.cos(a) * 125)} ${f1(-400 - Math.sin(a) * 125)} L ${f1(cx + Math.cos(a) * 150)} ${f1(-400 - Math.sin(a) * 150)}`, 3); })}</g>)}
          <path d={d} fill="none" {...s} />
          {Box(-750, -860, 1500, 44, dk(c, 0.1), { sw: 6 })}
          <rect x={-740} y={-858} width={1480} height={14} fill={night ? "#3E6A8A" : WATER} stroke={INK} strokeWidth={3} />
          {rep(range(5), (i) => <path d={`M ${f1(-700 + ((i * 300 + t * 60) % 1360))} -851 l 40 0`} stroke={WHITE} strokeWidth={4} strokeLinecap="round" />)}
          {Blobs([[-600, -870, 28], [-570, -874, 22]], LEAF, LEAF_D, 5)}{Blobs([[460, -868, 26]], LEAF, LEAF_D, 5)}
        </g>
      );
    } },
  "low-weir-overflow": { d: "low concrete weir across a river: calm high water upstream slides over the curved crest in a smooth sheet and churns white at the foot (đập tràn)", r: "",
    g: { w: 1300, h: 380 },
    b: (t, v, night) => {
      const up = night ? "#2E4E6E" : pick(v, ["#5E9AB8", "#6AA8A0", "#7A9A8A"]), down = lt(up, 0.12);
      return (
        <g>
          {Water(-650, -40, -225, t, up, { amp: 4 })}
          {Shape("M -60 0 L -60 -210 L 20 -210 C 60 -150 100 -80 200 -60 L 200 0 Z", CONC)}
          {Water(150, 650, -80, t, down, { amp: 6 })}
          {Shape("M -60 -236 L 26 -236 C 76 -170 118 -102 222 -86 L 222 -62 C 110 -72 62 -140 20 -210 L -60 -210 Z", lt(up, 0.35), { sw: 5 })}
          {rep(range(3), (k) => <path d={`M ${-40 + k * 24} -228 C ${50 + k * 10} -180 ${100 + k * 6} -100 ${200} ${-78 + k * 4}`} fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" strokeDasharray="26 30" strokeDashoffset={f1(-t * 160)} />)}
          {Foam(220, -80, 42, t)}{Foam(320, -84, 32, t, 1.5)}{Foam(410, -80, 22, t, 3)}
          {Box(-120, -330, 30, 330, WHITE, { sw: 4 })}
          {rep(range(5), (i) => <rect x={-120} y={-330 + i * 60} width={30} height={30} fill={RED} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "road-culvert-headwall": { d: "road embankment with a concrete culvert headwall and a big round drain pipe trickling water, red-and-white guard posts along the road above (cống qua đường)", r: "",
    g: { w: 1000, h: 460 },
    b: (t, v, night) => {
      const grass = pick(v, ["#7FAF52", "#8AA85A", "#6FA34E"]), flow = 0.5 + 0.5 * Math.sin(t * 2);
      return (
        <g>
          {Shape("M -500 0 L -500 -300 L 500 -300 L 500 0 Z", grass)}
          {Box(-500, -324, 1000, 30, "#4A4E55", { sw: 6 })}
          {rep(range(5), (i) => <rect x={-440 + i * 200} y={-312} width={80} height={6} fill={WHITE} />)}
          {Shape("M -220 -280 L -320 -60 L -320 0 L -220 0 Z", dk(CONC, 0.08))}{Shape("M 220 -280 L 320 -60 L 320 0 L 220 0 Z", dk(CONC, 0.08))}
          {Box(-220, -280, 440, 280, CONC)}
          <circle cx={0} cy={-120} r={118} fill={lt(CONC, 0.15)} {...s} />
          <circle cx={0} cy={-120} r={92} fill="#1C2024" {...s} strokeWidth={5} />
          {Shape(`M -40 -30 C -50 -10 -70 0 -90 0 L 90 0 C 70 0 50 -10 40 -30 Z`, night ? "#3E6A8A" : "#8AC4D8", { sw: 4 })}
          <path d="M -30 -34 Q 0 -40 30 -34" fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.6 + 0.3 * flow} />
          {rep([-420, -280, 280, 420], (x) => GuardPost(x, 110, -324))}
          {rep([-440, 400], (x) => <g transform={`translate(${x} 0)`}>{Tuft(0, 1.2, dk(grass, 0.3))}</g>)}
        </g>
      );
    } },
  "ferry-landing-ramp": { d: "river ferry landing: a grooved concrete ramp sloping into the water, mooring bollards, tyre fenders and a blue BẾN PHÀ sign, a lamp post (bến phà)", r: "blocking",
    g: { w: 1400, h: 640 },
    b: (t, v, night) => {
      const name = pick(v, ["BẾN PHÀ", "BẾN PHÀ CÁT LÁI", "BẾN ĐÒ"]);
      return (
        <g>
          {Shape("M -700 0 L -700 -200 L -300 -200 L 520 -40 L 520 0 Z", CONC, { shade: "M -700 -40 L 520 -40 L 520 0 L -700 0 Z" })}
          {rep(range(12), (i) => { const x = -260 + i * 64; return L(`M ${x} ${f1(-200 + (x + 300) * 0.195 + 6)} l 0 22`, 3, dk(CONC, 0.35)); })}
          {rep([-660, -560, -460, -360], (x) => <g><circle cx={x} cy={-130} r={26} fill="none" stroke={INK} strokeWidth={14} /><circle cx={x} cy={-130} r={26} fill="none" stroke={DARK} strokeWidth={8} /></g>)}
          {rep([-620, -360], (x) => <g>{Box(x - 18, -250, 36, 50, "#4A4E55", { rx: 6, sw: 5 })}<ellipse cx={x} cy={-252} rx={26} ry={10} fill="#4A4E55" stroke={INK} strokeWidth={4} /></g>)}
          {Water(-120, 700, -100, t, night ? "#2E4E6E" : "#8AA8A0")}
          {Rod(-520, -200, -520, -470, METAL_D, 10)}{Rod(-260, -200, -260, -470, METAL_D, 10)}
          {Box(-600, -590, 420, 130, "#1F5FA0", { rx: 8 })}
          <rect x={-588} y={-578} width={396} height={106} rx={6} fill="none" stroke={WHITE} strokeWidth={4} />
          {Txt(-390, name.length > 8 ? -514 : -508, name, name.length > 8 ? 36 : 52, WHITE)}
          {name.length > 8 && Txt(-390, -484, "FERRY", 22, "#BFE0FF")}
          {Rod(-140, -180, -140, -620, METAL_D, 10)}{Rod(-140, -620, -80, -628, METAL_D, 8)}
          {night && Glow(-78, -612, 100, "#FFD98A", 1)}
          <ellipse cx={-78} cy={-620} rx={24} ry={10} fill={night ? "#FFF3B0" : METAL} stroke={INK} strokeWidth={4} />
        </g>
      );
    } },
  "flood-depth-gauge-post": { d: "flood marker post: a white column painted with red depth bands and metre numbers, coloured alarm-level tabs (BĐ1–BĐ3), muddy floodwater lapping at its foot (cột mốc báo lũ)", r: "",
    g: { w: 320, h: 960 },
    b: (t) => {
      const lvl = -130 + Math.sin(t * 1.2) * 12;
      return (
        <g>
          {Box(-45, -900, 90, 900, WHITE, { sw: 6 })}
          {rep(range(14), (i) => i % 2 ? null : <rect x={-45} y={-62 - i * 62} width={40} height={62} fill={RED} stroke={INK} strokeWidth={3} />)}
          {rep([1, 2], (m) => <g>{L(`M -45 ${-310 * m} L 45 ${-310 * m}`, 5)}{Txt(22, -310 * m + 36, `${m}m`, 26, DARK)}</g>)}
          {Box(-62, -932, 124, 34, METAL_D, { rx: 6, sw: 5 })}
          {rep([[-420, "BĐ1", YELLOW], [-560, "BĐ2", ORANGE], [-700, "BĐ3", RED]] as const, ([y, l, c]) => <g>{Box(45, y - 22, 110, 44, c, { rx: 4, sw: 4 })}{Txt(100, y + 10, l, 26, l === "BĐ1" ? DARK : WHITE)}</g>)}
          {Water(-160, 160, lvl, t, "#9A8A60", { amp: 5 })}
        </g>
      );
    } },
  // ── mountain roads ─────────────────────────────────────────────────────────
  "mountain-pass-sign": { d: "blue roadside sign naming a mountain pass and its altitude on two posts, a rock slope behind and a row of red-and-white guard posts on the outer edge (biển tên đèo)", r: "",
    g: { w: 1000, h: 700 },
    b: (t, v) => {
      const name = pick(v, ["ĐÈO HẢI VÂN", "ĐÈO MÃ PÍ LÈNG", "ĐÈO KHAU PHẠ"]), alt = pick(v, ["496 m", "1.500 m", "1.200 m"]);
      return (
        <g>
          {Shape("M -500 0 L -500 -520 C -420 -580 -300 -540 -260 -460 C -220 -380 -240 -200 -200 0 Z", STONE, { shade: "M -260 -460 C -220 -380 -240 -200 -200 0 L -270 0 C -280 -200 -270 -360 -300 -500 Z" })}
          {Blobs([[-440, -540, 40], [-360, -560, 34]], LEAF, LEAF_D, 5)}
          {Rod(-60, 0, -60, -460, METAL, 12)}{Rod(240, 0, 240, -460, METAL, 12)}
          {Box(-150, -660, 480, 210, "#1F5FA0", { rx: 14 })}
          <rect x={-136} y={-646} width={452} height={182} rx={10} fill="none" stroke={WHITE} strokeWidth={5} />
          {Txt(90, -575, name, name.length > 12 ? 38 : 46, WHITE)}
          {Txt(90, -505, `Độ cao ${alt}`, 30, "#CFE6FF", "middle", 700)}
          {rep([-440, -330, -220, -110, 0, 110, 220, 330, 440], (x) => GuardPost(x, 120))}
          {rep([-160, 380], (x) => <g transform={`translate(${x} 0)`}>{Tuft(0, 1.1)}</g>)}
        </g>
      );
    } },
  "hairpin-bend-mirror": { d: "orange convex traffic mirror on a pole at a blind hairpin bend, a yellow chevron sign beside it and a W-beam guardrail in front (gương cầu lồi khúc cua)", r: "",
    g: { w: 700, h: 1000 },
    b: (t, v, night) => {
      const pole = pick(v, [ORANGE, "#D23A3A", "#E0B020"]), car = Math.sin(t * 0.8) * 30;
      return (
        <g>
          {Rod(0, 0, 0, -760, pole, 16)}
          {Rod(250, 0, 250, -400, METAL, 10)}
          {Box(170, -560, 160, 150, YELLOW, { rx: 8, sw: 6 })}
          {rep([0, 1], (i) => <path d={`M ${270 - i * 50} -530 L ${215 - i * 50} -485 L ${270 - i * 50} -440 L ${300 - i * 50} -440 L ${245 - i * 50} -485 L ${300 - i * 50} -530 Z`} fill={DARK} />)}
          <circle cx={0} cy={-810} r={160} fill={pole} {...s} />
          <circle cx={0} cy={-810} r={128} fill={night ? "#3A4458" : "#CFE3EA"} stroke={INK} strokeWidth={5} />
          <path d="M -120 -760 Q -40 -800 10 -880 Q 40 -920 100 -900" fill="none" stroke={night ? "#5A6478" : "#7A8088"} strokeWidth={34} strokeLinecap="round" />
          <path d="M -120 -760 Q -40 -800 10 -880 Q 40 -920 100 -900" fill="none" stroke={WHITE} strokeWidth={3} strokeDasharray="14 14" />
          <g transform={`translate(${f1(car * 0.6)} ${f1(-car * 0.8)})`}><rect x={-34} y={-806} width={30} height={18} rx={5} fill={RED} stroke={INK} strokeWidth={3} />{night && Glow(-34, -797, 30, "#FFF3B0", 1)}</g>
          {Glint(-90, -860, 1.1)}
          <path d="M -150 -870 A 160 160 0 0 1 150 -870 L 130 -862 A 140 140 0 0 0 -130 -862 Z" fill={dk(pole, 0.25)} stroke={INK} strokeWidth={4} />
          {rep([-300, -100, 100, 300], (x) => Rod(x, 0, x, -150, METAL_D, 12))}
          {Box(-350, -170, 700, 64, METAL, { rx: 10 })}
          {L("M -344 -150 L 344 -150 M -344 -126 L 344 -126", 3, METAL_D)}
          {rep([-300, -100, 100, 300], (x) => <rect x={x - 8} y={-160} width={16} height={28} fill={night ? "#FFB040" : ORANGE} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "road-tunnel-portal": { d: "road tunnel entrance cut into a green mountain: a concrete portal with a name plate, lane signals, two rows of lights receding into the dark bore, a road running in (hầm đường bộ)", r: "blocking bg_furniture",
    g: { w: 1400, h: 1000 },
    b: (t, v, night) => {
      const name = pick(v, ["HẦM ĐÈO CẢ", "HẦM HẢI VÂN", "HẦM ĐƯỜNG BỘ"]), hill = pick(v, ["#6E8A5A", "#8A8A7A", "#7A9A5E"], 1);
      return (
        <g>
          {Shape("M -700 0 L -700 -760 C -550 -900 -350 -980 -150 -940 C 50 -1000 300 -960 450 -880 C 580 -820 660 -760 700 -700 L 700 0 Z", hill)}
          {Blobs([[-560, -820, 70], [-380, -920, 75], [-180, -930, 60]], LEAF_D)}{Blobs([[220, -940, 60], [420, -870, 70], [600, -760, 55]], LEAF_D)}
          {Box(-470, -770, 940, 770, CONC)}
          {Shape("M -300 0 L -300 -420 A 300 300 0 0 1 300 -420 L 300 0 Z", "#121418")}
          {Shape("M -300 0 L -40 -250 L 40 -250 L 300 0 Z", "#3A3E44", { sw: 5 })}
          <path d="M 0 -240 L 0 -6" stroke={WHITE} strokeWidth={8} strokeDasharray="30 30" />
          {rep([-1, 1], (d) => rep(range(6), (k) => { const u = k / 6, x = d * (250 - 210 * u), y = -560 + 260 * u, sz = 22 - 14 * u;
            return <g>{night && Glow(x, y, sz * 2.4, "#FFC060", 0.9)}<rect x={f1(x - sz / 2)} y={f1(y - sz * 0.3)} width={f1(sz)} height={f1(sz * 0.6)} fill={night ? "#FFE7A0" : "#9A8A6A"} stroke={INK} strokeWidth={2.5} /></g>; }))}
          {L("M -300 0 L -300 -420 A 300 300 0 0 1 300 -420 L 300 0", 7)}
          {Box(-210, -760, 420, 76, "#2F5F8F", { rx: 6, sw: 5 })}{Txt(0, -708, name, 38, WHITE)}
          {rep([-1, 1], (d) => <g>{Box(d * 390 - 40, -680, 80, 80, DARK, { rx: 8, sw: 5 })}
            {d < 0 ? <path d={`M ${d * 390} -620 L ${d * 390 - 18} -648 L ${d * 390 - 6} -648 L ${d * 390 - 6} -664 L ${d * 390 + 6} -664 L ${d * 390 + 6} -648 L ${d * 390 + 18} -648 Z`} fill="#4FE07A" />
              : <path d={`M ${d * 390 - 20} -660 L ${d * 390 + 20} -620 M ${d * 390 + 20} -660 L ${d * 390 - 20} -620`} stroke="#FF4A3A" strokeWidth={8} strokeLinecap="round" />}</g>)}
          {rep([-440, 440], (x) => <g transform={`translate(${x} 0)`}>{Tuft(0, 1.1)}</g>)}
        </g>
      );
    } },
  "rockfall-net-slope": { d: "road cutting through rock with a steel rockfall net pinned over the slope, a fallen-rocks warning triangle, rubble in the concrete gutter (lưới chắn đá lở, biển báo đá lở)", r: "blocking",
    g: { w: 1100, h: 900 },
    b: (t, v) => {
      const rock = pick(v, ["#9A8E80", "#8A8E92", "#A08A70"]), wob = Math.sin(t * 6) > 0.95 ? 2 : 0;
      return (
        <g>
          {Shape("M -550 0 L -550 -860 L 80 -860 L 160 -600 L 220 -300 L 260 0 Z", rock, { shade: "M 80 -860 L 160 -600 L 220 -300 L 260 0 L 140 0 L 80 -400 Z" })}
          {rep([[-450, -760, 180], [-300, -560, 240], [-120, -760, 200], [-400, -320, 220], [0, -420, 260]] as const, ([x, y, l], i) => L(`M ${x} ${y} l ${i % 2 ? 30 : -20} ${l * 0.5} l ${i % 2 ? -10 : 20} ${l * 0.5}`, 3.5, dk(rock, 0.35)))}
          <path d={mesh(-520, -830, 60, -60, 60)} fill="none" stroke={METAL_D} strokeWidth={3.5} />
          <rect x={-520} y={-830} width={580} height={770} fill="none" stroke={METAL_D} strokeWidth={7} />
          {rep([-520, -330, -140, 60], (x) => <g>{Rivet(x, -830, 10)}{Rivet(x, -60, 10)}</g>)}
          {Box(-550, -40, 820, 40, CONC, { sw: 5 })}
          {Rock(-300, -28, 90, 50, dk(rock, 0.1), 141)}{Rock(-200, -28, 60, 34, rock, 142)}{Rock(140, -28, 80, 44, dk(rock, 0.1), 143)}
          {Rod(430, 0, 430, -400, METAL, 10)}
          <g transform={`translate(${wob} 0)`}>
            <path d="M 430 -640 L 540 -450 L 320 -450 Z" fill={WHITE} {...s} strokeWidth={6} />
            <path d="M 430 -610 L 515 -464 L 345 -464 Z" fill={YELLOW} stroke={RED} strokeWidth={10} strokeLinejoin="round" />
            <path d="M 370 -476 L 450 -476 L 400 -560 Z" fill={DARK} />
            {rep([[440, -540, 9], [460, -515, 7], [470, -490, 8]] as const, ([x, y, r]) => <circle cx={x} cy={y} r={r} fill={DARK} />)}
          </g>
          {Txt(430, -416, "ĐÁ LỞ", 26, DARK)}
        </g>
      );
    } },
  // ── energy and sea farming ─────────────────────────────────────────────────
  "offshore-wind-turbines": { d: "three white wind turbines standing in shallow coastal water at different distances, blades turning, red aviation lights blinking at night (điện gió ven biển Bạc Liêu)", r: "blocking bg_furniture",
    g: { w: 1400, h: 1400 },
    b: (t, v, night) => {
      const sea = night ? "#2E4E6E" : pick(v, ["#8AB0A0", "#7FB8C8", "#9AA88A"]);
      return (
        <g>
          {rep([[500, -500, 0.48, 2.1], [230, -700, 0.7, 1], [-280, -950, 1, 0]] as const, ([x, hy, k, ph]) => {
            const a = t * 40 + ph * 37, L0 = 400 * k;
            return <g>
              {Shape(`M ${f1(x - 26 * k)} -100 L ${f1(x - 13 * k)} ${hy} L ${f1(x + 13 * k)} ${hy} L ${f1(x + 26 * k)} -100 Z`, WHITE, { sw: 5 })}
              {Box(x - 30 * k, -190, 60 * k, 90, YELLOW, { sw: 5, flat: true })}
              {Box(x - 22 * k, hy - 26 * k, 64 * k, 34 * k, WHITE, { rx: 10 * k, sw: 5 })}
              {night && Glow(x + 10 * k, hy - 34 * k, 50 * k, "#FF3A2A", Math.sin(t * 3 + ph) > 0 ? 1 : 0.2)}
              <circle cx={f1(x + 10 * k)} cy={f1(hy - 32 * k)} r={f1(6 + 3 * k)} fill={night && Math.sin(t * 3 + ph) > 0 ? "#FF6A5A" : RED_D} stroke={INK} strokeWidth={3} />
              <g transform={`rotate(${f1(a)} ${x} ${hy})`}>{rep([0, 120, 240], (r) => <path transform={`rotate(${r} ${x} ${hy})`}
                d={`M ${f1(x - 9 * k)} ${hy} L ${f1(x - 17 * k)} ${f1(hy - L0 * 0.25)} Q ${f1(x - 6 * k)} ${f1(hy - L0)} ${x} ${f1(hy - L0)} Q ${f1(x + 7 * k)} ${f1(hy - L0 * 0.6)} ${f1(x + 9 * k)} ${hy} Z`} fill={WHITE} {...s} strokeWidth={5} />)}</g>
              <circle cx={x} cy={hy} r={f1(18 * k)} fill={lt(METAL, 0.3)} stroke={INK} strokeWidth={5} />
            </g>;
          })}
          {Water(-700, 700, -140, t, sea)}
        </g>
      );
    } },
  "fish-cage-raft-farm": { d: "floating fish farm: a wooden walkway grid on blue plastic drums with net cages of dark water in between, a little tin-roofed hut, a fish leaping now and then (lồng bè nuôi cá)", r: "blocking",
    g: { w: 1500, h: 520 },
    b: (t, v, night) => {
      const sea = night ? "#2E4E6E" : pick(v, ["#5FA8B8", "#6AB0A0", "#4E98B0"]), wood = pick(v, [WOOD, "#8A7050", WOOD_L], 1);
      const xs = range(5).map((i) => -740 + i * 345), p = (t * 0.6) % 1;
      return (
        <g>
          {Water(-750, 750, -250, t, sea, { ripples: 0 })}
          {rep(xs.slice(0, 4), (x) => <g>
            <path d={`M ${x + 14} -134 L ${x + 94} -214 L ${x + 410} -214 L ${x + 330} -134 Z`} fill={dk(sea, 0.4)} />
            <path d={`M ${x + 60} -134 L ${x + 140} -214 M ${x + 140} -134 L ${x + 220} -214 M ${x + 220} -134 L ${x + 300} -214 M ${x + 40} -160 L ${x + 380} -160 M ${x + 64} -188 L ${x + 404} -188`} stroke={lt(sea, 0.25)} strokeWidth={3} fill="none" />
          </g>)}
          {p < 0.35 && <g transform={`translate(${f1(-380 + p * 300)} ${f1(-180 - Math.sin((p / 0.35) * Math.PI) * 120)}) rotate(${f1(-40 + p * 230)})`}><path d="M -28 0 Q 0 -16 28 0 Q 0 16 -28 0 Z M 28 0 L 44 -12 L 44 12 Z" fill="#B8C4CC" stroke={INK} strokeWidth={3} /></g>}
          {Shape("M -660 -232 L 720 -232 L 720 -214 L -660 -214 Z", dk(wood, 0.1), { sw: 5 })}
          {rep(xs, (x) => Shape(`M ${x} -134 L ${x + 80} -214 L ${x + 100} -214 L ${x + 22} -134 Z`, wood, { sw: 4 }))}
          {rep(range(9), (i) => <ellipse cx={-700 + i * 172} cy={-112} rx={60} ry={26} fill={pick(v, ["#2F6FB0", "#3A8AC0", "#2F5FA0"], 2)} stroke={INK} strokeWidth={4} />)}
          {Water(-750, 750, -100, t + 0.4, sea, { amp: 5, ripples: 3 })}
          {Box(-740, -146, 1460, 24, wood, { grain: "h", sw: 5 })}
          {Box(420, -440, 260, 210, wood, { grain: "v" })}
          {Box(450, -410, 70, 70, night ? "#FFD98A" : "#3A3E44", { sw: 4, flat: true })}
          {night && Glow(485, -375, 110, "#FFC75A", 0.8)}
          {Shape("M 400 -440 L 550 -500 L 700 -440 Z", "#8E9AA4")}
          {L("M 440 -456 L 550 -496 M 480 -448 L 550 -476", 3, METAL_D)}
          {Box(560, -360, 70, 130, dk(wood, 0.2), { sw: 4, flat: true })}
        </g>
      );
    } },
};
