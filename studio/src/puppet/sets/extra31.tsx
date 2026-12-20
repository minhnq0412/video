/** batch 31 (2026-12-13): culture, knowledge and science interiors — museum (Đông Sơn drum vitrine, dinosaur skeleton,
 *  sarcophagus, ceramics cabinet, bust on a plinth, gallery wall, meteorite), library (card catalogue, rolling ladder,
 *  reading carrel), lab (chemistry bench, fume hood, microscope desk, periodic table, anatomy skeleton, robotics bench,
 *  server row, volcano science-fair table), sky (observatory dome, planetarium projector, solar-system model, brass orrery),
 *  arts (easel + paint cart, clay modelling stand, instrument wall, cello & violin, choir risers, ballet barre, stage with
 *  footlights) and places of worship (pagoda Buddha altar, mõ & bell, church pews / chancel / pipe organ, mosque mihrab,
 *  ông đồ Tết stall, chess club table). Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, NAVY, PAPER, GOLD, INK, LEAF, METAL, METAL_D, type PropDef, RED, RED_D, STONE_L, Steam, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, BAMBOO, L, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stones, Candle, dk, hash, lt, mix, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (cord, bone, pipe): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Txt = (x: number, y: number, str: string, size: number, c: string, anchor: "middle" | "start" | "end" = "middle", w = 800, font = "sans-serif") =>
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={w} fontFamily={font} fill={c}>{str}</text>;
/** a pane of glass: faint tint (2D only), two glints and an ink frame */
const Glass = (x: number, y: number, w: number, h: number, sw = 6) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill="#CFE8F2" opacity={0.25} />
    <path d={`M ${x + w * 0.18} ${y + h * 0.1} L ${x + w * 0.06} ${y + h * 0.3} M ${x + w * 0.32} ${y + h * 0.1} L ${x + w * 0.1} ${y + h * 0.48}`} stroke="#FFFFFF" strokeWidth={Math.min(9, w * 0.04)} strokeLinecap="round" opacity={0.7} />
    <rect x={x} y={y} width={w} height={h} fill="none" stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
  </g>
);
const BOOKC = ["#8E2B2B", "#2C4E6E", "#3E6B3A", "#B0812F", "#5A3A6E", "#6E4524", "#C8B48A", "#2A2E35", "#9A4A2A"] as const;
/** a row of book spines standing on y (the shelf), from x0 over w */
const Books = (x0: number, y: number, w: number, hMax: number, seed: number) => {
  const out: React.ReactNode[] = [];
  let x = x0 + 4, i = 0;
  while (i < 60) {
    const bw = 20 + hash(seed, i) * 18, bh = hMax * (0.68 + 0.3 * hash(seed, i + 50));
    if (x + bw > x0 + w - 4) break;
    const c = BOOKC[Math.floor(hash(seed, i + 90) * BOOKC.length) % BOOKC.length]!;
    out.push(<g key={i}><rect x={x} y={y - bh} width={bw} height={bh} rx={2} fill={c} stroke={INK} strokeWidth={3} />
      <path d={`M ${x + 3} ${y - bh + 12} L ${x + bw - 3} ${y - bh + 12} M ${x + 3} ${y - 16} L ${x + bw - 3} ${y - 16}`} stroke={lt(c, 0.45)} strokeWidth={3} /></g>);
    x += bw + (hash(seed, i + 7) > 0.9 ? 14 : 0); i++;
  }
  return <g>{out}</g>;
};
/** rising bubbles inside a vessel: n circles between y0 (bottom) and y1 (top) around x */
const Bubbles = (t: number, x: number, y0: number, y1: number, n: number, spread: number, c = "#FFFFFF", ph = 0) => (
  <g>{rep(range(n), (i) => { const u = (t * 0.9 + i / n + ph) % 1; return <circle cx={x + (hash(i, 3) - 0.5) * spread + Math.sin(t * 5 + i) * 3} cy={y0 + (y1 - y0) * u} r={4 + hash(i, 5) * 5} fill={c} stroke={INK} strokeWidth={2} opacity={0.9} />; })}</g>
);
/** Erlenmeyer flask standing on (x, y) */
const Flask = (x: number, y: number, k: number, liq: string, t: number, ph = 0) => (
  <g>
    <path d={`M ${x - 40 * k} ${y - 30 * k} L ${x - 50 * k} ${y - 6 * k} Q ${x - 52 * k} ${y} ${x - 44 * k} ${y} L ${x + 44 * k} ${y} Q ${x + 52 * k} ${y} ${x + 50 * k} ${y - 6 * k} L ${x + 40 * k} ${y - 30 * k} Z`} fill={liq} />
    {Bubbles(t, x, y - 8 * k, y - 50 * k, 4, 50 * k, lt(liq, 0.6), ph)}
    <path d={`M ${x - 14 * k} ${y - 120 * k} L ${x + 14 * k} ${y - 120 * k} L ${x + 14 * k} ${y - 80 * k} L ${x + 50 * k} ${y - 6 * k} Q ${x + 52 * k} ${y} ${x + 44 * k} ${y} L ${x - 44 * k} ${y} Q ${x - 52 * k} ${y} ${x - 50 * k} ${y - 6 * k} L ${x - 14 * k} ${y - 80 * k} Z`} fill="#DDEFF5" fillOpacity={0.35} {...s} strokeWidth={5} />
    <path d={`M ${x - 20 * k} ${y - 70 * k} L ${x - 36 * k} ${y - 30 * k}`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
  </g>
);
/** five-point star path */
const star = (cx: number, cy: number, r: number, sy = 1) => range(10).map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; return `${i ? "L" : "M"} ${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a) * sy).toFixed(1)}`; }).join(" ") + " Z";
/** a ceiling-hung or wall spot lamp head at (x, y) pointing down; glow at night */
const Spot = (x: number, y: number, night: boolean | undefined, c = "#FFF2C8") => (
  <g>{night && <path d={`M ${x - 18} ${y + 20} L ${x - 120} ${y + 360} L ${x + 120} ${y + 360} L ${x + 18} ${y + 20} Z`} fill={c} opacity={0.14} />}
    {Rod(x, y - 30, x, y - 4, METAL_D, 6)}<path d={`M ${x - 22} ${y - 6} L ${x + 22} ${y - 6} L ${x + 16} ${y + 22} L ${x - 16} ${y + 22} Z`} fill={DARK} {...s} strokeWidth={4} />
    {night && Glow(x, y + 24, 46, c, 1)}</g>
);
/** a guitar body centred at (x, y) (its waist), body height ~2·k·100, neck up */
const Guitar = (x: number, y: number, k: number, c: string) => (
  <g>
    {Rod(x, y - 60 * k, x, y - 260 * k, WOOD_D, 16 * k)}
    {Box(x - 18 * k, y - 300 * k, 36 * k, 50 * k, WOOD_D, { rx: 6, sw: 4 })}
    {rep([0, 1, 2], (i) => <circle cx={x + (i % 2 ? 22 : -22) * k} cy={y - (290 - i * 14) * k} r={5 * k} fill={METAL} stroke={INK} strokeWidth={2} />)}
    {Shape(`M ${x} ${y - 90 * k} C ${x + 70 * k} ${y - 100 * k} ${x + 70 * k} ${y - 20 * k} ${x + 40 * k} ${y} C ${x + 100 * k} ${y + 30 * k} ${x + 90 * k} ${y + 120 * k} ${x} ${y + 120 * k} C ${x - 90 * k} ${y + 120 * k} ${x - 100 * k} ${y + 30 * k} ${x - 40 * k} ${y} C ${x - 70 * k} ${y - 20 * k} ${x - 70 * k} ${y - 100 * k} ${x} ${y - 90 * k} Z`, c, { sw: 5 })}
    <circle cx={x} cy={y + 10 * k} r={22 * k} fill={DARK} stroke={INK} strokeWidth={4} />
    {Box(x - 26 * k, y + 70 * k, 52 * k, 12 * k, WOOD_D, { sw: 3, flat: true })}
    <path d={`M ${x - 5 * k} ${y - 250 * k} L ${x - 5 * k} ${y + 76 * k} M ${x + 5 * k} ${y - 250 * k} L ${x + 5 * k} ${y + 76 * k}`} stroke={CREAM} strokeWidth={2} />
  </g>
);
/** a violin-family body (violin, cello) centred at (x, y), height 2·hh */
const Fiddle = (x: number, y: number, hh: number, c: string, sw = 5) => {
  const w = hh * 0.62;
  return (
    <g>
      {Shape(`M ${x} ${y - hh} C ${x + w * 0.9} ${y - hh} ${x + w * 0.95} ${y - hh * 0.35} ${x + w * 0.55} ${y - hh * 0.15} C ${x + w * 0.45} ${y - hh * 0.05} ${x + w * 0.45} ${y + hh * 0.08} ${x + w * 0.6} ${y + hh * 0.18} C ${x + w * 1.1} ${y + hh * 0.45} ${x + w * 0.9} ${y + hh} ${x} ${y + hh} C ${x - w * 0.9} ${y + hh} ${x - w * 1.1} ${y + hh * 0.45} ${x - w * 0.6} ${y + hh * 0.18} C ${x - w * 0.45} ${y + hh * 0.08} ${x - w * 0.45} ${y - hh * 0.05} ${x - w * 0.55} ${y - hh * 0.15} C ${x - w * 0.95} ${y - hh * 0.35} ${x - w * 0.9} ${y - hh} ${x} ${y - hh} Z`, c, { sw })}
      {rep([-1, 1], (d) => <path d={`M ${x + d * w * 0.3} ${y - hh * 0.2} q ${d * -10} ${hh * 0.22} 0 ${hh * 0.44}`} fill="none" stroke={INK} strokeWidth={Math.max(3, sw - 1)} />)}
      <path d={`M ${x - hh * 0.12} ${y + hh * 0.34} L ${x + hh * 0.12} ${y + hh * 0.34}`} stroke={CREAM} strokeWidth={Math.max(3, sw)} strokeLinecap="round" />
      <path d={`M ${x - hh * 0.08} ${y + hh * 0.6} L ${x - hh * 0.05} ${y + hh * 0.92} L ${x + hh * 0.05} ${y + hh * 0.92} L ${x + hh * 0.08} ${y + hh * 0.6} Z`} fill={DARK} stroke={INK} strokeWidth={3} />
    </g>
  );
};

export const EXTRA31: Record<string, PropDef> = {
  // ── museum ──────────────────────────────────────────────────────────────────
  "museum-vitrine-bronze-drum": { d: "museum glass vitrine on a white plinth holding a Đông Sơn bronze drum (or a blue-and-white vase), with a dark label plate (tủ kính bảo tàng, trống đồng Đông Sơn)", r: "beside",
    g: { w: 440, h: 700 },
    b: (_t, v, night) => {
      const vase = pick(v, [false, true, false]), bronze = pick(v, ["#6E8A62", "#8C7448", "#5E7E6E"], 1);
      return (
        <g>
          {Box(-210, -40, 420, 40, "#C9C1B0", { sw: 6 })}
          {Box(-190, -320, 380, 282, "#ECE6DA")}
          {Box(-130, -250, 260, 74, "#2E2A26", { rx: 4, sw: 5 })}
          {Txt(0, -220, vase ? "GỐM CHU ĐẬU" : "TRỐNG ĐỒNG", 26, GOLD)}
          {Txt(0, -190, vase ? "THẾ KỶ XV" : "ĐÔNG SƠN", 20, "#EADFC4", "middle", 600)}
          {night && Glow(0, -470, 210, "#FFF2C8", 0.8)}
          {vase ? (
            <g>
              {Shape("M -40 -320 L 40 -320 Q 48 -344 62 -380 Q 104 -446 62 -506 L 36 -540 L 46 -566 L -46 -566 L -36 -540 L -62 -506 Q -104 -446 -62 -380 Q -48 -344 -40 -320 Z", "#F2F0E8")}
              {rep([-500, -380], (y) => <path d={`M -64 ${y} Q 0 ${y + 14} 64 ${y}`} fill="none" stroke="#2F5E9E" strokeWidth={6} />)}
              <path d="M -50 -460 q 20 -30 40 0 q 20 30 40 0 M -40 -430 q 30 20 70 -6" fill="none" stroke="#2F5E9E" strokeWidth={5} strokeLinecap="round" />
              {rep([-26, 0, 26], (x) => <circle cx={x} cy={-412} r={9} fill="#2F5E9E" />)}
            </g>
          ) : (
            <g>
              {rep([-1, 1], (d) => <path d={`M ${d * 112} -486 q ${d * 34} 10 ${d * 14} 46`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
              {rep([-1, 1], (d) => <path d={`M ${d * 112} -486 q ${d * 34} 10 ${d * 14} 46`} fill="none" stroke={bronze} strokeWidth={6} strokeLinecap="round" />)}
              {Shape("M -130 -520 L 130 -520 Q 152 -470 116 -440 L 104 -350 Q 124 -334 126 -320 L -126 -320 Q -124 -334 -104 -350 L -116 -440 Q -152 -470 -130 -520 Z", bronze, { shade: "M 60 -500 L 130 -510 Q 150 -470 116 -440 L 104 -350 Q 124 -334 126 -320 L 60 -320 Z" })}
              {rep([-494, -466, -436, -360], (y) => <path d={`M ${-118 - (y > -450 ? -6 : 8)} ${y} Q 0 ${y + 12} ${118 + (y > -450 ? -6 : 8)} ${y}`} fill="none" stroke={dk(bronze, 0.4)} strokeWidth={3.5} />)}
              {rep(range(11), (i) => <path d={`M ${-100 + i * 20} -455 l 8 -9 l 8 9`} fill="none" stroke={dk(bronze, 0.4)} strokeWidth={3} />)}
              {rep(range(6), (i) => <circle cx={-90 + i * 36} cy={-398} r={7} fill="none" stroke={dk(bronze, 0.4)} strokeWidth={3} />)}
              <ellipse cx={0} cy={-520} rx={130} ry={22} fill={lt(bronze, 0.25)} {...s} strokeWidth={5} />
              <path d={star(0, -520, 40, 0.18)} fill={GOLD} stroke={INK} strokeWidth={2.5} />
              <ellipse cx={0} cy={-520} rx={90} ry={15} fill="none" stroke={dk(bronze, 0.35)} strokeWidth={3} />
            </g>
          )}
          {Glass(-180, -660, 360, 340)}
          {Box(-196, -684, 392, 28, "#C9C1B0", { sw: 6 })}
        </g>
      );
    } },
  "dinosaur-skeleton-display": { d: "life-size T-rex fossil skeleton on a low museum platform with steel supports and a name plate (bộ xương khủng long)", r: "blocking",
    g: { w: 1400, h: 960 },
    b: (t, v) => {
      const BONE = pick(v, ["#EADFC4", "#D9C49A", "#E4D7BC"]), BONE_D = dk(BONE, 0.22);
      const cub = (u: number) => { const p0 = [660, -300], p1 = [350, -580], p2 = [-150, -700], p3 = [-330, -640], a = (1 - u) ** 3, b = 3 * u * (1 - u) ** 2, c = 3 * u * u * (1 - u), d = u ** 3;
        return [a * p0[0]! + b * p1[0]! + c * p2[0]! + d * p3[0]!, a * p0[1]! + b * p1[1]! + c * p2[1]! + d * p3[1]!] as const; };
      const verts = range(30).map((i) => cub(i / 29));
      const spine = `M 660 -300 C 350 -580 -150 -700 -330 -640 Q -390 -720 -450 -780`;
      const jaw = 2 + 2.5 * Math.sin(t * 0.9);
      return (
        <g>
          {Box(-680, -60, 1360, 60, "#5A5048")}
          {Box(-110, -52, 220, 38, GOLD, { rx: 4, sw: 4 })}
          {Txt(0, -24, "T-REX", 26, "#2E2418", "middle", 900)}
          {rep([170, -260], (x) => Rod(x, -60, x, x > 0 ? -560 : -650, METAL_D, 8))}
          {/* far leg */}
          {Rod(210, -560, 170, -340, BONE_D, 26)}{Rod(170, -340, 250, -120, BONE_D, 22)}{Rod(250, -120, 200, -62, BONE_D, 18)}
          {rep([150, 190, 240], (x) => Stroke(`M 200 -62 L ${x} -60`, BONE_D, 10, 6))}
          {Stroke(spine, BONE, 20, 10)}
          {rep(verts, ([x, y], i) => <g>{Stroke(`M ${x} ${y} L ${x + 6} ${y - 18 - (i > 8 && i < 26 ? 26 : 10)}`, BONE, 9, 6)}
            <circle cx={x} cy={y} r={7 + 9 * Math.sin((i / 29) * Math.PI * 0.85 + 0.2)} fill={BONE} stroke={INK} strokeWidth={4} /></g>)}
          {rep(verts.filter(([x]) => x > -290 && x < 110), ([x, y], i) => { const deep = 150 + 110 * Math.sin(((x + 290) / 400) * Math.PI); return Stroke(`M ${x} ${y + 6} q ${44 - i} ${deep * 0.55} ${-14} ${deep}`, BONE, 9, 6); })}
          {Shape("M 90 -620 Q 150 -680 250 -640 Q 270 -580 210 -540 Q 140 -530 90 -620 Z", BONE)}
          {/* arm */}
          {Rod(-260, -590, -220, -520, BONE, 12)}{Rod(-220, -520, -180, -540, BONE, 10)}
          {/* near leg */}
          {Rod(170, -570, 100, -340, BONE, 32)}{Rod(100, -340, 170, -120, BONE, 24)}{Rod(170, -120, 110, -62, BONE, 20)}
          <circle cx={100} cy={-340} r={22} fill={BONE} stroke={INK} strokeWidth={5} />
          {rep([40, 80, 140], (x) => Stroke(`M 110 -62 L ${x} -60`, BONE, 10, 6))}
          {/* skull */}
          <g transform={`rotate(${jaw} -440 -742)`}>{Shape("M -440 -744 L -620 -772 L -606 -742 L -460 -720 Z", BONE)}
            {rep(range(6), (i) => <path d={`M ${-590 + i * 24} ${-762 + i * 4} l 6 -14 l 6 14`} fill={WHITE} stroke={INK} strokeWidth={2.5} />)}</g>
          {Shape("M -400 -820 Q -420 -880 -510 -880 Q -610 -868 -646 -800 L -626 -770 L -530 -768 L -440 -748 Q -396 -766 -400 -820 Z", BONE, { shade: "M -440 -760 L -626 -772 L -630 -790 L -440 -776 Z" })}
          {rep(range(7), (i) => <path d={`M ${-612 + i * 24} -772 l 6 14 l 6 -14`} fill={WHITE} stroke={INK} strokeWidth={2.5} />)}
          <ellipse cx={-470} cy={-832} rx={26} ry={20} fill={DARK} stroke={INK} strokeWidth={4} />
          <ellipse cx={-560} cy={-820} rx={30} ry={16} fill={DARK} stroke={INK} strokeWidth={4} />
          <circle cx={-618} cy={-812} r={8} fill={DARK} />
        </g>
      );
    } },
  "museum-rope-plaque-barrier": { d: "brass museum stanchions with a sagging rope and a small hanging 'please do not touch' plate (dây ngăn hiện vật)", r: "",
    g: { w: 760, h: 300 },
    b: (t, v) => {
      const rope = pick(v, ["#A0222A", "#2C3E5A", "#3E6B3A"]), sag = 4 * Math.sin(t * 1.1);
      return (
        <g>
          {Stroke(`M -320 -240 Q 0 ${-120 + sag} 320 -240`, rope, 12, 7)}
          <g transform={`rotate(${sway(t, 1.2)} 0 ${-176 + sag / 2})`}>
            {rep([-40, 40], (x) => <path d={`M ${x * 0.3} ${-180 + sag / 2} L ${x} -150`} stroke={INK} strokeWidth={3} />)}
            {Box(-90, -150, 180, 64, "#2E2A26", { rx: 6, sw: 5 })}
            {Txt(0, -122, "XIN ĐỪNG CHẠM", 20, GOLD, "middle", 800)}
            {Txt(0, -98, "DO NOT TOUCH", 15, "#EADFC4", "middle", 600)}
          </g>
          {rep([-330, 330], (x) => <g>
            <ellipse cx={x} cy={-8} rx={52} ry={12} fill={GOLD} {...s} strokeWidth={5} />
            {Rod(x, -14, x, -256, GOLD, 14)}
            <circle cx={x} cy={-268} r={18} fill={lt(GOLD, 0.2)} {...s} strokeWidth={5} />
            <circle cx={x - 6} cy={-274} r={5} fill="#FFFFFF" opacity={0.7} />
          </g>)}
        </g>
      );
    } },
  "gallery-wall-viewing-bench": { d: "art gallery wall: one big framed painting lit by two spot lamps, a label card, and a backless leather viewing bench (phòng tranh, ghế ngắm tranh)", r: "seat chair",
    g: { w: 1100, h: 780, seat: 140 },
    b: (_t, v, night) => {
      const wall = pick(v, ["#EFEAE0", "#3E4A5A", "#7A2E34"]), sea = pick(v, [false, true], 2);
      return (
        <g>
          {Box(-550, -780, 1100, 780, wall, { flat: true })}
          {Box(-550, -50, 1100, 50, dk(wall, 0.25), { sw: 5 })}
          {rep([-220, 220], (x) => Spot(x, -740, night))}
          {Box(-290, -660, 580, 380, GOLD, { rx: 4 })}
          {Box(-258, -628, 516, 316, sea ? "#9FD0E6" : "#F2D9A6", { sw: 5, flat: true })}
          <circle cx={sea ? 140 : -150} cy={-560} r={34} fill={sea ? "#FFF3B0" : "#F08A3A"} stroke={INK} strokeWidth={4} />
          {sea ? <g>{Shape("M -258 -440 Q -100 -470 60 -440 T 258 -450 L 258 -312 L -258 -312 Z", "#3D7FB0", { sw: 4 })}
              {Shape("M -150 -440 L -110 -540 L -70 -440 Z", WHITE, { sw: 4 })}{Shape("M -170 -440 L -40 -440 L -60 -418 L -150 -418 Z", WOOD_D, { sw: 4 })}</g>
            : <g>{Shape("M -258 -420 Q -160 -540 -40 -450 Q 60 -560 258 -440 L 258 -312 L -258 -312 Z", "#7C9A6A", { sw: 4 })}
              {Shape("M -258 -360 Q 0 -420 258 -370 L 258 -312 L -258 -312 Z", "#5E8A44", { sw: 4 })}
              <path d="M -120 -312 Q -60 -360 20 -372 Q 100 -380 160 -420" fill="none" stroke="#7FC0E0" strokeWidth={14} /></g>}
          {Box(320, -500, 90, 60, WHITE, { sw: 4, flat: true })}
          {rep([-484, -470, -456], (y) => L(`M 332 ${y} L ${y === -456 ? 370 : 398} ${y}`, 2.5))}
          {/* viewing bench */}
          {rep([-220, 220], (x) => Rod(x, -110, x, -4, METAL, 12))}
          {Box(-270, -150, 540, 40, pick(v, ["#2E2A28", "#7A4A2A", "#3A4A5A"], 3), { rx: 10 })}
        </g>
      );
    } },
  "marble-bust-plinth": { d: "classical marble (or bronze) bust on a tall square plinth with a name plate (tượng bán thân trên bệ)", r: "beside",
    g: { w: 300, h: 790 },
    b: (_t, v) => {
      const m = pick(v, ["#ECE8E2", "#8A6A3A", "#ECE8E2"]), base = "#D8D2C6";
      return (
        <g>
          {Box(-125, -44, 250, 44, base, { sw: 6 })}
          {Box(-92, -470, 184, 430, "#E8E4DC")}
          {Box(-118, -506, 236, 38, base, { sw: 6 })}
          {Box(-50, -300, 100, 36, GOLD, { rx: 3, sw: 4 })}
          {Shape("M -120 -506 Q -122 -580 -56 -604 L -30 -630 L 30 -630 L 56 -604 Q 122 -580 120 -506 Z", m, { shade: "M 30 -600 Q 110 -580 118 -510 L 40 -510 Z" })}
          {Shape("M -30 -640 L 30 -640 L 34 -604 Q 0 -590 -34 -604 Z", m, { sw: 5 })}
          {Shape("M 0 -770 Q 60 -770 62 -700 Q 62 -650 30 -632 Q 0 -620 -30 -632 Q -62 -650 -62 -700 Q -60 -770 0 -770 Z", m)}
          {rep(range(7), (i) => <circle cx={-52 + i * 17} cy={-752 + Math.abs(i - 3) * 6} r={14} fill={lt(m, 0.1)} stroke={INK} strokeWidth={3.5} />)}
          <path d="M -30 -702 q 10 6 20 0 M 10 -702 q 10 6 20 0 M 0 -696 L -6 -670 L 4 -668 M -16 -650 q 16 8 32 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M -90 -560 Q -40 -530 0 -560 Q 40 -530 90 -560" fill="none" stroke={dk(m, 0.3)} strokeWidth={3.5} />
        </g>
      );
    } },
  "museum-sarcophagus-upright": { d: "upright gilded Egyptian mummy case on a low plinth: striped headdress, crossed arms, painted bands (quan tài xác ướp Ai Cập)", r: "beside",
    g: { w: 340, h: 800 },
    b: () => (
      <g>
        {Box(-160, -70, 320, 70, "#3A332C")}
        {Shape("M -96 -70 L -116 -420 Q -128 -560 -92 -640 Q 0 -780 92 -640 Q 128 -560 116 -420 L 96 -70 Z", GOLD, { shade: "M 50 -70 L 96 -70 L 116 -420 Q 128 -560 92 -640 L 60 -600 Z" })}
        {rep(range(7), (i) => <path d={`M ${-112 + i * 3} ${-600 + i * 22} L ${-60} ${-600 + i * 22} M ${112 - i * 3} ${-600 + i * 22} L 60 ${-600 + i * 22}`} stroke="#2F5E9E" strokeWidth={9} />)}
        {Shape("M -52 -700 Q 0 -730 52 -700 L 50 -600 Q 0 -560 -50 -600 Z", "#E8B860", { sw: 5 })}
        <path d="M -30 -660 q 10 -8 20 0 M 10 -660 q 10 -8 20 0" fill="none" stroke={INK} strokeWidth={4} />
        <path d="M -30 -660 l -18 6 M 30 -660 l 18 6 M -10 -610 q 10 6 20 0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        {Shape("M -10 -590 L 10 -590 L 6 -540 L -6 -540 Z", "#2F5E9E", { sw: 4 })}
        {Shape("M -90 -530 Q 0 -500 90 -530 L 86 -490 Q 0 -462 -86 -490 Z", "#C8352E", { sw: 4 })}
        {Rod(-80, -430, 60, -480, "#E8B860", 22)}{Rod(80, -430, -60, -480, "#E8B860", 22)}
        {rep([-360, -290, -220, -150], (y, i) => <g>{Box(-90 + i * 2, y, 180 - i * 4, 40, i % 2 ? "#2F5E9E" : "#C8352E", { sw: 4, flat: true })}
          {rep(range(5), (k) => <path d={`M ${-60 + k * 30} ${y + 10} l 0 20 M ${-66 + k * 30} ${y + 20} l 12 0`} stroke={GOLD} strokeWidth={3} />)}</g>)}
      </g>
    ) },
  "ceramics-display-cabinet": { d: "tall museum cabinet with glass doors and three shelves of antique vases, bowls and jars — blue-and-white, celadon, brown glaze (tủ trưng bày gốm cổ)", r: "blocking bg_furniture",
    g: { w: 620, h: 820 },
    b: (_t, v, night) => {
      const wood = pick(v, [WOOD_D, "#3A2A22", "#6E4524"]);
      const pot = (x: number, y: number, kind: number, c: string) => kind === 0
        ? <g>{Shape(`M ${x - 26} ${y} L ${x + 26} ${y} Q ${x + 60} ${y - 60} ${x + 26} ${y - 110} L ${x + 16} ${y - 140} L ${x - 16} ${y - 140} L ${x - 26} ${y - 110} Q ${x - 60} ${y - 60} ${x - 26} ${y} Z`, c, { sw: 5 })}
          <path d={`M ${x - 36} ${y - 70} q 36 14 72 0`} fill="none" stroke={dk(c, 0.5)} strokeWidth={4} /></g>
        : kind === 1 ? <g>{Shape(`M ${x - 60} ${y - 64} Q ${x} ${y - 52} ${x + 60} ${y - 64} Q ${x + 50} ${y - 10} ${x + 20} ${y} L ${x - 20} ${y} Q ${x - 50} ${y - 10} ${x - 60} ${y - 64} Z`, c, { sw: 5 })}
          <ellipse cx={x} cy={y - 62} rx={60} ry={10} fill={lt(c, 0.25)} stroke={INK} strokeWidth={4} /></g>
        : <g>{Shape(`M ${x - 30} ${y} Q ${x - 56} ${y - 46} ${x - 30} ${y - 90} L ${x + 30} ${y - 90} Q ${x + 56} ${y - 46} ${x + 30} ${y} Z`, c, { sw: 5 })}
          {Box(x - 22, y - 104, 44, 16, dk(c, 0.2), { sw: 4, flat: true })}</g>;
      const C3 = ["#F2F0E8", "#9CC4A8", "#8A5A32"] as const;
      return (
        <g>
          {Box(-300, -800, 600, 800, wood, { grain: "v" })}
          {Box(-270, -770, 540, 660, night ? "#F4E8CC" : "#E9E1CE", { sw: 5, flat: true })}
          {night && Glow(0, -720, 240, "#FFF2C8", 0.6)}
          {rep([-560, -330], (y) => Box(-270, y, 540, 16, lt(wood, 0.2), { sw: 4 }))}
          {rep([-560, -330, -110], (y, r) => rep([-170, 0, 170], (x, i) => <g>{pot(x, y, (i + r) % 3, C3[(i + r * 2) % 3]!)}
            {C3[(i + r * 2) % 3] === "#F2F0E8" && <path d={`M ${x - 18} ${y - 40} q 10 -14 20 0 q 10 14 20 0`} fill="none" stroke="#2F5E9E" strokeWidth={4} />}
            <rect x={x - 18} y={y - 2} width={36} height={0.1} fill="none" />
          </g>))}
          {rep([0, 1], (i) => <g>{Glass(-270 + i * 270, -770, 270, 660, 5)}</g>)}
          {rep([-1, 1], (d) => Rod(d * 18, -460, d * 18, -400, GOLD, 6))}
          {Box(-300, -110, 600, 110, dk(wood, 0.1), { grain: "h" })}
          {rep([-150, 150], (x) => <circle cx={x} cy={-56} r={10} fill={GOLD} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "meteorite-display-podium": { d: "dark iron meteorite with metal glints on a hexagonal podium under a glass dome, label 'THIÊN THẠCH' (thiên thạch trưng bày)", r: "beside",
    g: { w: 340, h: 640 },
    b: (_t, v, night) => (
      <g>
        {Shape("M -140 0 L -120 -360 L 120 -360 L 140 0 Z", pick(v, ["#2E3440", "#EDE8DE", "#4A3A5A"]), { shade: "M 60 0 L 70 -360 L 120 -360 L 140 0 Z" })}
        {L("M -60 -360 L -66 0 M 60 -360 L 66 0", 3)}
        {Box(-150, -384, 300, 28, METAL_D, { sw: 5 })}
        {Box(-70, -220, 140, 50, "#1E1E24", { rx: 4, sw: 4 })}
        {Txt(0, -188, "THIÊN THẠCH", 18, GOLD)}
        {night && Glow(0, -460, 160, "#BFD8FF", 0.7)}
        {Shape("M -80 -384 Q -96 -430 -60 -466 Q -20 -500 30 -480 Q 92 -470 86 -420 Q 92 -390 70 -384 Z", "#3A3632", { shade: "M 20 -384 Q 86 -390 86 -420 Q 70 -400 20 -400 Z" })}
        {rep([[-40, -440], [10, -456], [40, -410], [-10, -404]] as const, ([x, y]) => <circle cx={x} cy={y} r={9} fill="#5A544C" stroke={INK} strokeWidth={3} />)}
        {Glint(30, -440, 0.6)}{Glint(-50, -420, 0.4)}
        <path d="M -116 -384 L -116 -500 Q -116 -600 0 -600 Q 116 -600 116 -500 L 116 -384" fill="#CFE8F2" fillOpacity={0.25} stroke={INK} strokeWidth={5} />
        <path d="M -80 -520 Q -70 -570 -30 -580" fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
        <circle cx={0} cy={-608} r={10} fill={METAL} stroke={INK} strokeWidth={3} />
      </g>
    ) },
  // ── library ─────────────────────────────────────────────────────────────────
  "library-card-catalogue": { d: "oak library card catalogue cabinet: rows of small drawers with brass label holders, one drawer slid out showing index cards (tủ phiếu thư viện)", r: "beside",
    g: { w: 440, h: 470 },
    b: (t, v) => {
      const wood = pick(v, [WOOD, "#7A4E2C", WOOD_L]), pull = 26 + 18 * Math.sin(t * 0.7);
      return (
        <g>
          {rep([-180, 180], (x) => Rod(x, -60, x, -4, dk(wood, 0.3), 16))}
          {Box(-200, -440, 400, 384, wood, { grain: "v" })}
          {Box(-212, -460, 424, 26, dk(wood, 0.15), { sw: 6 })}
          {rep(range(30), (i) => { const c = i % 5, r = Math.floor(i / 5), x = -184 + c * 74, y = -424 + r * 60, out = c === 2 && r === 2;
            return out ? <g /> : <g>{Box(x, y, 66, 52, lt(wood, 0.08), { sw: 4 })}{Box(x + 18, y + 10, 30, 14, GOLD, { sw: 2.5, flat: true })}
              <rect x={x + 21} y={y + 13} width={24} height={8} fill={CREAM} /><circle cx={x + 33} cy={y + 36} r={5} fill={GOLD} stroke={INK} strokeWidth={2} /></g>; })}
          {/* the open drawer */}
          <rect x={-36} y={-304} width={66} height={52} fill={dk(wood, 0.5)} stroke={INK} strokeWidth={4} />
          <g transform={`translate(0 ${pull})`}>
            {rep(range(5), (i) => <rect x={-28 + i * 3} y={-326 + i * 4} width={50} height={40} rx={2} fill={i % 2 ? CREAM : WHITE} stroke={INK} strokeWidth={2.5} />)}
            {Box(-40, -290, 74, 56, lt(wood, 0.12), { sw: 4 })}{Box(-22, -280, 38, 14, GOLD, { sw: 2.5, flat: true })}
            <circle cx={-3} cy={-252} r={6} fill={GOLD} stroke={INK} strokeWidth={2} />
          </g>
        </g>
      );
    } },
  "library-rolling-ladder-shelf": { d: "floor-to-ceiling library bookcase full of books with a brass rail and a rolling wooden ladder that slides along it (giá sách cao có thang trượt)", r: "blocking bg_furniture",
    g: { w: 780, h: 1100, top: 700 },
    b: (t, v) => {
      const wood = pick(v, [WOOD_D, "#5A3A26", "#7A5A3A"]), lx = -120 + 140 * Math.sin(t * 0.35);
      return (
        <g>
          {Box(-380, -1100, 760, 1100, wood, { grain: "v" })}
          {Box(-350, -1050, 700, 1000, dk(wood, 0.45), { sw: 5, flat: true })}
          {rep(range(6), (r) => { const y = -880 + r * 166; return <g>{Books(-350, y, 700, 140, 31 + r * 7 + (v ?? 0) * 3)}{Box(-356, y, 712, 18, lt(wood, 0.1), { sw: 4 })}</g>; })}
          {Box(-390, -1100, 780, 40, dk(wood, 0.1), { sw: 6 })}
          {Box(-380, -50, 760, 50, dk(wood, 0.15), { sw: 6 })}
          {Rod(-370, -1010, 370, -1010, GOLD, 10)}
          {/* rolling ladder */}
          <g>
            {Rod(lx, -1010, lx + 230, -20, WOOD_L, 14)}{Rod(lx + 110, -1010, lx + 340, -20, WOOD_L, 14)}
            {rep(range(10), (i) => { const u = (i + 0.7) / 10.5; return Rod(lx + 230 * u, -1010 + 990 * u, lx + 110 + 230 * u, -1010 + 990 * u, WOOD_L, 10); })}
            {rep([lx + 230, lx + 340], (x) => <circle cx={x} cy={-16} r={14} fill={DARK} stroke={INK} strokeWidth={4} />)}
            {rep([lx, lx + 110], (x) => <circle cx={x} cy={-1010} r={12} fill={GOLD} stroke={INK} strokeWidth={4} />)}
          </g>
        </g>
      );
    } },
  "library-reading-carrel": { d: "wooden study carrel: a desk boxed in by side and back panels, a green banker's lamp, open book and a stack of books (bàn đọc ngăn riêng)", r: "table seat table_set",
    g: { w: 560, h: 620, seat: 190, front: true },
    b: (_t, v, night) => {
      const wood = pick(v, [WOOD_L, WOOD, "#B89870"]);
      return (
        <g>
          {Box(-270, -620, 540, 380, wood, { grain: "v" })}
          {Box(-230, -580, 460, 120, "#C9B48A", { sw: 4, flat: true })}
          {rep(range(8), (i) => <circle cx={-200 + i * 57} cy={-520} r={4} fill={dk("#C9B48A", 0.4)} />)}
          {Box(-210, -572, 90, 60, WHITE, { sw: 3, flat: true })}
          {night && Glow(120, -300, 240, "#FFE8A0", 0.8)}
        </g>
      );
    },
    f: (_t, v, night) => {
      const wood = pick(v, [WOOD_L, WOOD, "#B89870"]);
      return (
        <g>
          {rep([-1, 1], (d) => Box(d > 0 ? 250 : -280, -560, 30, 560, dk(wood, 0.08), { grain: "v", sw: 6 }))}
          {Box(-270, -250, 540, 30, wood, { grain: "h" })}
          {Box(-120, -312, 150, 18, PAPER, { sw: 4 })}
          <path d="M -45 -312 L -45 -294" stroke={INK} strokeWidth={3} />
          {rep([0, 1, 2], (i) => Box(-230 + i * 4, -270 - i * 22, 90, 22, BOOKC[i * 2]!, { sw: 4 }))}
          {/* banker's lamp */}
          {Box(90, -266, 80, 16, GOLD, { rx: 6, sw: 4 })}
          {Rod(130, -266, 130, -330, GOLD, 6)}
          {night && Glow(130, -310, 110, "#FFE8A0", 1)}
          {Shape("M 70 -332 Q 130 -360 190 -332 L 186 -314 L 74 -314 Z", "#2E7A4A", { sw: 5 })}
          <path d="M 86 -334 Q 130 -350 170 -334" fill="none" stroke={lt("#2E7A4A", 0.5)} strokeWidth={4} />
          {night && <rect x={78} y={-318} width={104} height={6} fill="#FFF3B0" />}
        </g>
      );
    } },
  // ── lab ─────────────────────────────────────────────────────────────────────
  "chemistry-demo-bench": { d: "school chemistry bench: black resin top, gas tap and Bunsen burner under a bubbling flask, round flask with green liquid, test-tube rack, reagent bottles on a shelf (bàn thí nghiệm hóa học)", r: "counter seat table_set",
    g: { w: 780, h: 620, seat: 190, front: true },
    b: () => (
      <g>
        {rep([-330, 330], (x) => Rod(x, -300, x, -560, METAL_D, 10))}
        {Box(-350, -500, 700, 18, "#D8D0C0", { sw: 5 })}
        {rep(range(8), (i) => { const x = -300 + i * 82, c = pick(i, ["#8E2B2B", "#2C4E6E", "#B0812F", "#3E6B3A", "#E8E0C8"]); return <g>
          {Box(x, -580, 46, 80, c, { rx: 6, sw: 4 })}{Box(x + 12, -600, 22, 20, DARK, { sw: 3, flat: true })}<rect x={x + 6} y={-556} width={34} height={22} fill={WHITE} stroke={INK} strokeWidth={2} /></g>; })}
      </g>
    ),
    f: (t, v) => {
      const liq = pick(v, ["#E86AA8", "#6AB8E8", "#E8C24A"]), green = "#7CD86A";
      return (
        <g>
          {Box(-370, -280, 740, 280, "#E8E4DA")}
          {rep([-1, 1], (d) => <g>{Box(d * 185 - 175, -250, 170, 230, lt("#E8E4DA", 0.1), { sw: 4 })}<circle cx={d * 185 - 175 + (d < 0 ? 150 : 20)} cy={-140} r={7} fill={METAL} stroke={INK} strokeWidth={3} /></g>)}
          {Box(-380, -304, 760, 28, DARK, { sw: 6 })}
          {/* tripod + burner + flask */}
          {rep([-1, 1], (d) => Rod(-250 + d * 46, -304, -250 + d * 30, -420, METAL_D, 6))}
          {Box(-310, -426, 120, 12, METAL, { sw: 4 })}
          {Box(-264, -364, 28, 60, METAL, { sw: 4 })}
          <g transform={`translate(-250 -366) scale(${0.36} ${0.36 * (1 + 0.1 * Math.sin(t * 13))})`}><path d="M 0 -120 Q 40 -50 26 -6 Q 0 10 -26 -6 Q -40 -50 0 -120 Z" fill="#6AA8FF" {...s} /><path d="M 0 -70 Q 14 -30 8 -8 Q 0 -2 -8 -8 Q -14 -30 0 -70 Z" fill="#FFFFFF" /></g>
          {Stroke("M -264 -330 Q -300 -320 -330 -304", "#E08A3A", 6, 6)}
          {Flask(-250, -426, 1.2, liq, t)}
          {Steam(t, -250, -574, 0.8)}
          {/* round-bottom flask on a clamp stand */}
          {Rod(-20, -304, -20, -560, METAL_D, 8)}{Box(-60, -312, 90, 12, METAL_D, { sw: 4 })}
          {Rod(-20, -480, 40, -480, METAL_D, 6)}
          <circle cx={60} cy={-400} r={56} fill={green} {...s} strokeWidth={5} />
          <path d="M 4 -400 A 56 56 0 0 1 116 -400 Z" fill="#DDEFF5" />
          <path d="M 4 -400 A 56 56 0 0 1 116 -400" fill="none" stroke={INK} strokeWidth={0.1} />
          {Bubbles(t, 60, -350, -400, 5, 60, lt(green, 0.6), 0.3)}
          <circle cx={60} cy={-400} r={56} fill="none" {...s} strokeWidth={5} />
          {Box(46, -500, 28, 50, "#DDEFF5", { sw: 4, flat: true })}
          {/* test tube rack */}
          {Box(170, -370, 170, 20, WOOD_L, { sw: 4 })}
          {Box(170, -330, 170, 26, WOOD_L, { sw: 4 })}
          {rep(range(5), (i) => { const x = 186 + i * 32, c = pick(i, ["#E86AA8", "#6AB8E8", "#E8C24A", "#7CD86A", "#B07AE8"]); return <g>
            <path d={`M ${x} -420 L ${x} -330 Q ${x + 10} -318 ${x + 20} -330 L ${x + 20} -420 Z`} fill="#DDEFF5" stroke={INK} strokeWidth={3.5} />
            <path d={`M ${x + 2} -380 L ${x + 2} -332 Q ${x + 10} -322 ${x + 18} -332 L ${x + 18} -380 Z`} fill={c} /></g>; })}
        </g>
      );
    } },
  "lab-fume-hood": { d: "laboratory fume hood: white cabinet with a sliding glass sash, a lit interior with a flask giving off green fumes, airflow gauge and warning sticker (tủ hút khí độc)", r: "counter blocking",
    g: { w: 580, h: 820 },
    b: (t, _v, night) => {
      const sash = -600 + 40 * Math.sin(t * 0.5);
      return (
        <g>
          {Box(-80, -820, 160, 70, METAL, { sw: 5 })}
          {Box(-280, -760, 560, 150, "#E4E8EA")}
          {Txt(0, -690, "FUME HOOD", 30, "#5A6270", "middle", 900)}
          {Box(-280, -612, 560, 340, night ? "#D8E4CC" : "#9AA4A8", { flat: true })}
          {rep([-1, 1], (d) => Box(d > 0 ? 230 : -280, -612, 50, 340, "#E4E8EA", { sw: 6 }))}
          {night && Glow(0, -560, 200, "#F2FFE0", 0.6)}
          {Rod(-120, -300, -120, -520, METAL_D, 6)}{Rod(-120, -460, -70, -460, METAL_D, 5)}
          {Flask(-60, -300, 1, "#7CD86A", t)}
          <g opacity={0.7}>{rep([0, 1], (i) => <path d={`M ${-60 + i * 14} -430 q ${18 * Math.sin(t * 2 + i)} -30 0 -60 q ${-18 * Math.sin(t * 2.4 + i)} -30 0 -60`} fill="none" stroke="#9AE07A" strokeWidth={8} strokeLinecap="round" />)}</g>
          {Box(60, -340, 120, 40, "#5A6270", { rx: 4, sw: 4 })}
          {Glass(-230, sash, 460, 230)}
          {Box(-232, sash + 226, 464, 18, METAL, { sw: 4 })}
          {Box(-290, -292, 580, 24, "#2A2E35", { sw: 6 })}
          {Box(-280, -268, 560, 268, "#E4E8EA")}
          {rep([-1, 1], (d) => <g>{Box(d * 140 - 130, -248, 260, 228, lt("#E4E8EA", 0.1), { sw: 4 })}{Rod(d * 140 - (d < 0 ? 20 : 240), -170, d * 140 - (d < 0 ? 20 : 240), -110, METAL_D, 5)}</g>)}
          <circle cx={250} cy={-720} r={20} fill={WHITE} stroke={INK} strokeWidth={4} />
          <path d={`M 250 -720 L ${250 + 14 * Math.cos(-1 + 0.2 * Math.sin(t * 3))} ${-720 + 14 * Math.sin(-1 + 0.2 * Math.sin(t * 3))}`} stroke={RED} strokeWidth={3} />
          <path d="M -250 -740 L -220 -690 L -280 -690 Z" fill={YELLOW} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {Txt(-250, -698, "!", 26, INK, "middle", 900)}
        </g>
      );
    } },
  "microscope-lab-desk": { d: "lab desk with a big white microscope, slide box, and a little monitor showing wriggling cells (bàn kính hiển vi)", r: "table seat table_set",
    g: { w: 580, h: 560, seat: 190, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const top = pick(v, ["#D8D0C0", "#E4E8EA", "#C9B48A"]);
      return (
        <g>
          {rep([-250, 250], (x) => Rod(x, -240, x, -4, METAL_D, 14))}
          {Box(-280, -264, 560, 28, top, { sw: 6 })}
          {/* microscope */}
          {Box(-130, -294, 130, 30, WHITE, { rx: 8, sw: 5 })}
          {Shape("M -40 -294 Q -20 -380 -40 -440 L -10 -450 Q 20 -380 0 -294 Z", WHITE, { sw: 5 })}
          {Box(-120, -360, 100, 14, DARK, { sw: 4 })}
          <rect x={-96} y={-366} width={50} height={6} fill="#DDEFF5" stroke={INK} strokeWidth={2} />
          <g transform="rotate(-24 -60 -430)">{Box(-76, -500, 34, 100, WHITE, { rx: 6, sw: 5 })}{Box(-72, -530, 26, 34, DARK, { rx: 4, sw: 4 })}</g>
          {Box(-88, -420, 48, 24, METAL_D, { rx: 6, sw: 4 })}
          {rep([-78, -60], (x) => Box(x, -398, 12, 30, METAL, { sw: 3 }))}
          <circle cx={-14} cy={-330} r={13} fill={METAL} stroke={INK} strokeWidth={4} />
          {/* slide box */}
          {Box(30, -300, 80, 36, "#3A6EA8", { rx: 4, sw: 4 })}
          {/* monitor */}
          {Rod(200, -264, 200, -320, DARK, 10)}
          {Box(130, -440, 140, 120, DARK, { rx: 8, sw: 5 })}
          <rect x={142} y={-428} width={116} height={96} fill={night ? "#FFE6F0" : "#F4D8E4"} stroke={INK} strokeWidth={3} />
          {rep(range(5), (i) => <ellipse cx={164 + (i % 3) * 36 + 4 * Math.sin(t * 2 + i)} cy={-404 + Math.floor(i / 3) * 44 + 3 * Math.cos(t * 1.7 + i)} rx={14} ry={10} fill="#E86AA8" stroke={INK} strokeWidth={2.5} />)}
          {rep(range(5), (i) => <circle cx={164 + (i % 3) * 36 + 4 * Math.sin(t * 2 + i)} cy={-404 + Math.floor(i / 3) * 44 + 3 * Math.cos(t * 1.7 + i)} r={4} fill="#7A2A5A" />)}
        </g>
      );
    } },
  "periodic-table-wall-chart": { d: "big periodic table of the elements chart hanging on a classroom / lab wall (bảng tuần hoàn)", r: "noblock",
    g: { w: 820, h: 860 },
    b: () => {
      const cols = 18, cw = 40, ch = 44, x0 = -cols * cw / 2, y0 = -800;
      const has = (r: number, c: number) => r === 0 ? (c === 0 || c === 17) : r < 3 ? (c < 2 || c > 11) : true;
      const col = (r: number, c: number) => c < 2 ? (c === 0 && r > 0 ? "#F2A0A0" : "#F2C890") : c > 11 ? (c === 17 ? "#B8D8F0" : c > 15 ? "#C8E8A8" : "#F2E8A0") : "#D8C8E8";
      return (
        <g>
          {Box(-400, -860, 800, 440, WHITE, { sw: 6 })}
          {Txt(0, -812, "BẢNG TUẦN HOÀN CÁC NGUYÊN TỐ HÓA HỌC", 26, NAVY, "middle", 900)}
          {rep(range(7 * cols), (i) => { const r = Math.floor(i / cols), c = i % cols; if (!has(r, c)) return <g />;
            return <rect x={x0 + c * cw} y={y0 + r * ch * 0.86} width={cw - 3} height={ch * 0.86 - 3} fill={col(r, c)} stroke={INK} strokeWidth={2} />; })}
          {rep(range(28), (i) => <rect x={x0 + (3 + (i % 14)) * cw} y={-470 + Math.floor(i / 14) * 22} width={cw - 3} height={19} fill={Math.floor(i / 14) ? "#F0C0D8" : "#F8D8B0"} stroke={INK} strokeWidth={2} />)}
          {Txt(x0 + 18, y0 + 26, "H", 20, INK, "middle", 900)}{Txt(x0 + 17 * cw + 18, y0 + 26, "He", 18, INK, "middle", 900)}
          {Rod(-410, -864, 410, -864, WOOD_D, 10)}
          <path d="M -300 -870 L 0 -860 L 300 -870" fill="none" stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "anatomy-skeleton-model": { d: "classroom human skeleton model hanging from a wheeled stand, swaying a little (mô hình bộ xương người)", r: "beside",
    g: { w: 320, h: 660 },
    b: (t) => {
      const B = "#F2EAD6";
      return (
        <g>
          {rep([-1, 1], (d) => Rod(0, -30, d * 120, -10, METAL_D, 10))}
          {rep([-120, 120], (x) => <circle cx={x} cy={-10} r={10} fill={DARK} stroke={INK} strokeWidth={3} />)}
          {Rod(0, -30, 0, -640, METAL, 10)}{Rod(0, -640, 40, -640, METAL, 8)}
          <g transform={`rotate(${sway(t, 2)} 40 -630)`}>
            {Stroke("M 40 -630 L 40 -600", METAL_D, 4, 4)}
            <ellipse cx={40} cy={-560} rx={36} ry={42} fill={B} {...s} strokeWidth={5} />
            {rep([-1, 1], (d) => <ellipse cx={40 + d * 14} cy={-562} rx={10} ry={12} fill={DARK} />)}
            <path d="M 26 -532 L 54 -532 M 32 -538 L 32 -526 M 40 -538 L 40 -526 M 48 -538 L 48 -526" stroke={INK} strokeWidth={3} />
            {Stroke("M 40 -518 L 40 -340", B, 10, 6)}
            {rep(range(6), (i) => Stroke(`M 40 ${-490 + i * 20} q ${-50 + i * 3} 6 ${-42 + i * 4} 26 M 40 ${-490 + i * 20} q ${50 - i * 3} 6 ${42 - i * 4} 26`, B, 6, 5))}
            {Stroke("M -10 -500 L 90 -500", B, 8, 6)}
            {Shape("M 0 -350 Q 40 -380 80 -350 L 70 -320 Q 40 -334 10 -320 Z", B, { sw: 5 })}
            {rep([-1, 1], (d) => <g>{Rod(40 + d * 50, -500, 40 + d * 66, -390, B, 8)}{Rod(40 + d * 66, -390, 40 + d * 72, -290, B, 7)}
              {rep(range(4), (k) => Stroke(`M ${40 + d * 72} -290 l ${d * (k * 4 - 6)} 26`, B, 3, 4))}
              {Rod(40 + d * 26, -330, 40 + d * 32, -190, B, 10)}{Rod(40 + d * 32, -190, 40 + d * 30, -70, B, 8)}
              <circle cx={40 + d * 32} cy={-190} r={8} fill={B} stroke={INK} strokeWidth={3} />
              {Stroke(`M ${40 + d * 30} -70 l ${d * 4} 18 l ${d * 26} 6`, B, 7, 5)}</g>)}
          </g>
        </g>
      );
    } },
  "robotics-workbench-arm": { d: "robotics club workbench: pegboard of tools, a small desktop robot arm that swings and grips, a laptop with code, a wheeled robot car with LED eyes (bàn chế tạo robot)", r: "counter seat table_set",
    g: { w: 840, h: 620, seat: 190, front: true },
    b: () => (
      <g>
        {Box(-400, -620, 800, 300, "#C9B48A", { flat: true })}
        {rep(range(60), (i) => <circle cx={-370 + (i % 15) * 52} cy={-596 + Math.floor(i / 15) * 72} r={4} fill={dk("#C9B48A", 0.45)} />)}
        {Rod(-320, -560, -320, -440, RED, 10)}{Box(-336, -470, 32, 40, DARK, { rx: 4, sw: 4 })}
        {Stroke("M -220 -560 L -220 -470 M -232 -470 L -208 -470", METAL, 8, 6)}
        {Shape("M -140 -560 L -110 -560 L -110 -500 Q -100 -470 -126 -456 Q -150 -470 -140 -500 Z", YELLOW, { sw: 4 })}
        {rep([60, 100, 140], (x, i) => <g>{Rod(x, -570, x, -480 + i * 10, pick(i, [RED, "#2F7FD0", YELLOW]), 6)}</g>)}
        {Stroke("M 240 -560 q 60 40 0 80 q -60 40 0 80", "#E08A3A", 6, 6)}
      </g>
    ),
    f: (t, v, night) => {
      const a1 = -25 + 18 * Math.sin(t * 0.9), a2 = 40 + 22 * Math.sin(t * 0.9 + 1.2), grip = 6 + 6 * Math.sin(t * 1.8);
      const arm = pick(v, ["#F08A2B", "#2F7FD0", "#E8E4DA"]);
      return (
        <g>
          {rep([-370, 370], (x) => Rod(x, -260, x, -4, WOOD_D, 18))}
          {Rod(-370, -60, 370, -60, WOOD_D, 10)}
          {Box(-400, -290, 800, 32, WOOD_L, { grain: "h" })}
          {/* robot arm */}
          {Box(-290, -326, 100, 36, DARK, { rx: 6, sw: 5 })}
          <g transform={`translate(-240 -330) rotate(${a1})`}>
            {Box(-16, -140, 32, 140, arm, { rx: 10, sw: 5 })}<circle cx={0} cy={0} r={18} fill={METAL_D} stroke={INK} strokeWidth={4} />
            <g transform={`translate(0 -130) rotate(${a2})`}>
              {Box(-12, -110, 24, 110, arm, { rx: 8, sw: 5 })}<circle cx={0} cy={0} r={14} fill={METAL_D} stroke={INK} strokeWidth={4} />
              <g transform="translate(0 -110)">{Box(-20, -14, 40, 16, METAL_D, { sw: 4 })}
                {rep([-1, 1], (d) => <rect x={d * grip - 4 + (d > 0 ? 0 : -4)} y={-40} width={8} height={28} fill={METAL} stroke={INK} strokeWidth={3} />)}</g>
            </g>
          </g>
          {/* laptop */}
          {Shape("M -90 -290 L 110 -290 L 120 -302 L -100 -302 Z", METAL_D, { sw: 4 })}
          {Shape("M -80 -302 L -70 -430 L 110 -430 L 100 -302 Z", DARK, { sw: 5 })}
          {rep(range(6), (i) => <path d={`M ${-56 + (i % 3) * 10} ${-410 + i * 16} L ${-56 + (i % 3) * 10 + 40 + hash(i, 2) * 80} ${-410 + i * 16}`} stroke={pick(i, ["#7CFF8A", "#7AC8FF", "#FFD27A"])} strokeWidth={5} strokeLinecap="round" opacity={night ? 1 : 0.85} />)}
          {/* robot car */}
          {rep([180, 300], (x) => <g><circle cx={x} cy={-310} r={20} fill={DARK} stroke={INK} strokeWidth={4} /><circle cx={x} cy={-310} r={6} fill={METAL} /></g>)}
          {Box(160, -390, 160, 70, "#3E8A3C", { rx: 12 })}
          {rep([210, 270], (x) => <g>{night && Glow(x, -362, 26, "#9AE6FF", 1)}<circle cx={x} cy={-362} r={13} fill={(Math.floor(t * 1.2) % 4) === 0 ? DARK : "#9AE6FF"} stroke={INK} strokeWidth={4} /></g>)}
          {Rod(240, -390, 240, -430, METAL_D, 5)}<circle cx={240} cy={-436} r={8} fill={RED} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "server-room-rack-row": { d: "data-centre row of four tall black server racks with blinking green / blue / orange LEDs, cable bundles and a raised tiled floor (phòng máy chủ)", r: "blocking bg_furniture",
    g: { w: 1100, h: 780 },
    b: (t, _v, night) => (
      <g>
        {Box(-550, -40, 1100, 40, "#C9CED4", { sw: 5 })}
        {rep(range(10), (i) => L(`M ${-550 + (i + 1) * 110} -40 L ${-550 + (i + 1) * 110} 0`, 3))}
        {rep(range(4), (k) => { const x = -530 + k * 268;
          return <g>
            {Box(x, -760, 250, 720, "#1E2026")}
            {rep(range(12), (u) => { const y = -730 + u * 56;
              return <g>{Box(x + 18, y, 214, 46, "#33363E", { sw: 3.5, flat: true })}
                {rep(range(10), (j) => <rect x={x + 30 + j * 12} y={y + 14} width={6} height={18} fill="#1A1C20" />)}
                {rep(range(3), (j) => { const on = hash(k * 40 + u, j + Math.floor(t * (3 + j))) > 0.45, c = pick(j, ["#4FE07A", "#4FB8FF", "#FFB84F"], 0);
                  return <g>{night && on && <circle cx={x + 170 + j * 18} cy={y + 23} r={12} fill={c} opacity={0.35} />}<circle cx={x + 170 + j * 18} cy={y + 23} r={5} fill={on ? c : "#3A3C42"} stroke={INK} strokeWidth={1.5} /></g>; })}</g>;
            })}
            {Box(x - 4, -780, 258, 26, "#2A2C32", { sw: 5 })}
          </g>;
        })}
        {rep([0, 1, 2], (i) => Stroke(`M ${-280 + i * 268} -770 q 0 -0 ${0} 0 M ${-280 + i * 268 + 0} -768 L ${-262 + i * 268} -768`, pick(i, ["#2F7FD0", "#E8C24A", RED]), 8, 5))}
      </g>
    ) },
  "science-fair-volcano-table": { d: "school science-fair table: a papier-mâché volcano bubbling red-orange foam, a tri-fold poster board 'NÚI LỬA' and a blue prize ribbon (núi lửa thí nghiệm hội chợ khoa học)", r: "beside",
    g: { w: 640, h: 680 },
    b: (t, v) => {
      const k = 0.5 + 0.5 * Math.sin(t * 1.4), lava = "#E8502A";
      return (
        <g>
          {Shape("M -300 -680 L -110 -640 L -110 -300 L -300 -320 Z", pick(v, ["#3A6EA8", "#3E8A3C", "#C8352E"]), { sw: 5 })}
          {Shape("M 300 -680 L 110 -640 L 110 -300 L 300 -320 Z", pick(v, ["#3A6EA8", "#3E8A3C", "#C8352E"]), { sw: 5 })}
          {Box(-110, -660, 220, 360, WHITE, { sw: 5 })}
          {Txt(0, -608, "NÚI LỬA", 38, RED_D, "middle", 900)}
          {Box(-80, -580, 160, 90, "#F2D9A6", { sw: 3, flat: true })}
          <path d="M -60 -500 L -10 -570 L 40 -500 Z" fill={WOOD} stroke={INK} strokeWidth={3} />
          {rep([-460, -430, -400, -370, -340], (y) => L(`M -80 ${y} L ${y % 20 ? 60 : 80} ${y}`, 3))}
          {rep([-270, -250], (y, i) => L(`M ${-260 + i * 10} ${y - 300} L -150 ${y - 290}`, 3))}
          {rep([-280, 280], (x) => Rod(x, -270, x, -4, METAL_D, 12))}
          {Box(-310, -300, 620, 34, "#E8E0C8", { sw: 6 })}
          {Shape("M -170 -300 L -40 -470 L 40 -470 L 170 -300 Z", "#8A6A4A", { shade: "M 40 -470 L 170 -300 L 80 -300 Z" })}
          {Shape(`M -44 -470 Q -60 ${-400 + 20 * k} -86 ${-370 + 30 * k} Q -60 -380 -24 -420 Q 0 ${-380 + 40 * k} 26 -420 Q 60 -390 ${80 + 10 * k} ${-360 + 20 * k} Q 56 -420 44 -470 Z`, lava, { sw: 5 })}
          {rep(range(5), (i) => <circle cx={-30 + i * 15} cy={-480 - 30 * k * hash(i, 1) - 10} r={10 + 8 * k * hash(i, 2)} fill={i % 2 ? "#FF9A4A" : "#FFD27A"} stroke={INK} strokeWidth={3} />)}
          <circle cx={240} cy={-640} r={34} fill="#2F5E9E" stroke={INK} strokeWidth={4} />
          {Shape("M 226 -612 L 216 -560 L 240 -574 L 264 -560 L 254 -612 Z", "#2F5E9E", { sw: 4 })}
          <circle cx={240} cy={-640} r={18} fill={GOLD} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  // ── sky ─────────────────────────────────────────────────────────────────────
  "observatory-dome-interior": { d: "inside an observatory dome: curved ribbed walls, the open slit showing a starry sky, a big white telescope on its pier slowly tracking, a red night lamp (đài thiên văn)", r: "blocking",
    g: { w: 1300, h: 1160 },
    b: (t, v, night) => {
      const wall = pick(v, ["#5A6478", "#6E6A62", "#4A5A6A"]), ang = 18 + 4 * Math.sin(t * 0.2);
      return (
        <g>
          {Shape("M -640 0 L -640 -500 A 640 640 0 0 1 640 -500 L 640 0 Z", wall)}
          {rep([-480, -320, -160, 160, 320, 480], (x) => <path d={`M ${x} -500 Q ${x * 0.9} ${-500 - Math.sqrt(640 * 640 - x * x) * 0.9} ${x * 0.15} ${-500 - Math.sqrt(640 * 640 - x * x * 0.0225)}`} fill="none" stroke={dk(wall, 0.35)} strokeWidth={5} />)}
          <path d="M -640 -500 L 640 -500" stroke={dk(wall, 0.35)} strokeWidth={6} />
          {Shape("M -100 -1132 Q 0 -1146 100 -1132 L 120 -620 L -120 -620 Z", "#101830", { sw: 6 })}
          {rep(range(16), (i) => { const x = -90 + hash(i, 1) * 180, y = -1110 + hash(i, 2) * 470, tw = 0.6 + 0.4 * Math.sin(t * 3 + i); return <circle cx={x} cy={y} r={3 + hash(i, 3) * 4} fill="#FFF6C8" opacity={tw} />; })}
          {rep([-1, 1], (d) => Rod(d * 126, -620, d * 106, -1126, dk(wall, 0.25), 14))}
          {Box(-640, -40, 1280, 40, "#3A3E46", { sw: 6 })}
          {night && Glow(520, -420, 160, "#FF3A3A", 0.6)}
          {Box(500, -450, 40, 30, RED_D, { rx: 6, sw: 4 })}
          {/* pier + mount + telescope */}
          {Box(-90, -380, 180, 340, "#8A8F96")}
          {Box(-70, -440, 140, 60, METAL_D, { sw: 5 })}
          <g transform={`rotate(${ang} 0 -470)`}>
            {Rod(-80, -470, 80, -470, METAL_D, 16)}
            {Box(-62, -1000, 124, 560, WHITE, { rx: 10 })}
            {Box(-70, -1020, 140, 60, DARK, { rx: 8, sw: 6 })}
            {Box(-66, -470, 132, 40, DARK, { rx: 6, sw: 5 })}
            {Box(70, -880, 30, 160, METAL, { rx: 6, sw: 4 })}
            {rep([-760, -620], (y) => <path d={`M -62 ${y} L 62 ${y}`} stroke={METAL_D} strokeWidth={6} />)}
            {Box(-24, -430, 48, 40, METAL_D, { rx: 4, sw: 4 })}
          </g>
          <circle cx={0} cy={-470} r={22} fill={METAL} stroke={INK} strokeWidth={5} />
          {/* steps */}
          {rep([0, 1, 2], (i) => Box(300 + i * 60, -40 - (3 - i) * 50, 200 - i * 60, (3 - i) * 50, "#5A5E66", { sw: 5 }))}
        </g>
      );
    } },
  "planetarium-star-projector": { d: "dumbbell planetarium star projector: two studded globes on a tilted axle over a pedestal, slowly turning, throwing star beams at night (máy chiếu cung thiên văn)", r: "blocking",
    g: { w: 720, h: 780 },
    b: (t, v, night) => {
      const c = pick(v, ["#2E3440", "#3A4A6A", "#4A4A50"]), ang = -22 + 6 * Math.sin(t * 0.25);
      const ball = (x: number) => <g>
        <circle cx={x} cy={0} r={108} fill={c} {...s} />
        {rep(range(14), (i) => { const a = (i / 14) * Math.PI * 2 + t * 0.2, rr = 60 + (i % 2) * 22; return <circle cx={x + rr * Math.cos(a)} cy={rr * Math.sin(a) * 0.9} r={10} fill={night ? "#FFF6C8" : METAL} stroke={INK} strokeWidth={3} />; })}
        <circle cx={x} cy={0} r={22} fill={night ? "#FFF6C8" : METAL} stroke={INK} strokeWidth={4} />
        <circle cx={x - 40} cy={-50} r={14} fill="#FFFFFF" opacity={0.35} />
      </g>;
      return (
        <g>
          {night && rep(range(9), (i) => { const a = -Math.PI * (0.15 + 0.7 * (i / 8)), x1 = 340 * Math.cos(a), y1 = -470 + 300 * Math.sin(a); return <g>
            <path d={`M 0 -470 L ${x1} ${y1}`} stroke="#FFF6C8" strokeWidth={3} opacity={0.25} /><circle cx={x1} cy={y1} r={5} fill="#FFF6C8" /></g>; })}
          {Shape("M -170 0 L -120 -90 L 120 -90 L 170 0 Z", dk(c, 0.1))}
          {Box(-60, -360, 120, 270, c)}
          {rep([-1, 1], (d) => Rod(d * 60, -360, d * 150, -440, METAL_D, 14))}
          <g transform={`translate(0 -470) rotate(${ang})`}>
            {Rod(-230, 0, 230, 0, METAL_D, 26)}
            {Box(-120, -50, 240, 100, dk(c, 0.05), { rx: 30 })}
            {rep(range(6), (i) => <circle cx={-90 + i * 36} cy={0} r={9} fill={night ? "#FFD27A" : METAL} stroke={INK} strokeWidth={3} />)}
            {ball(-250)}{ball(250)}
          </g>
        </g>
      );
    } },
  "solar-system-model-stand": { d: "classroom solar-system model on a stand: a glowing sun in the middle and eight planets circling on wire orbits (mô hình hệ mặt trời)", r: "beside",
    g: { w: 780, h: 700 },
    b: (t, _v, night) => {
      const cy = -440, P = [[110, 12, "#B0A898"], [150, 16, "#E8C27A"], [195, 18, "#4F9AD8"], [235, 14, "#D8603A"], [290, 34, "#D8B48A"], [340, 28, "#E8D49A"], [370, 20, "#9AE0E8"], [385, 19, "#4A6AD8"]] as const;
      const pos = P.map(([R, , ], i) => { const a = t * (0.9 - i * 0.09) + i * 1.7; return [R * Math.cos(a), cy + R * 0.24 * Math.sin(a), Math.sin(a)] as const; });
      return (
        <g>
          {Shape("M -140 0 L -110 -40 L 110 -40 L 140 0 Z", WOOD_D)}
          {Rod(0, -40, 0, cy, METAL_D, 12)}
          {rep(P, ([R]) => <ellipse cx={0} cy={cy} rx={R} ry={R * 0.24} fill="none" stroke={METAL_D} strokeWidth={3} />)}
          {rep(P, ([, r, c], i) => pos[i]![2] < 0 ? <circle cx={pos[i]![0]} cy={pos[i]![1]} r={r} fill={c} {...s} strokeWidth={4} /> : <g />)}
          {night && Glow(0, cy, 180, "#FFD24F", 1)}
          <circle cx={0} cy={cy} r={70} fill="#FFC23A" {...s} />
          <circle cx={-22} cy={cy - 24} r={20} fill="#FFE68A" />
          {rep(P, ([, r, c], i) => pos[i]![2] >= 0 ? <g><circle cx={pos[i]![0]} cy={pos[i]![1]} r={r} fill={c} {...s} strokeWidth={4} />
            {i === 5 && <ellipse cx={pos[i]![0]} cy={pos[i]![1]} rx={r * 1.8} ry={r * 0.45} fill="none" stroke={INK} strokeWidth={4} />}</g> : <g />)}
        </g>
      );
    } },
  "brass-orrery-side-table": { d: "antique brass orrery on a small round side table: sun ball, turning arms carrying Earth with its Moon and two more planets (mô hình thiên văn bằng đồng)", r: "beside",
    g: { w: 440, h: 620 },
    b: (t) => {
      const y0 = -360, arms = [[100, 0.7, "#4F9AD8", 18], [150, 0.45, "#D8603A", 14], [190, 0.3, "#E8C27A", 22]] as const;
      return (
        <g>
          {rep([-1, 1], (d) => Rod(d * 30, -260, d * 100, -4, WOOD_D, 14))}
          {Rod(0, -260, 0, -4, WOOD_D, 16)}
          <ellipse cx={0} cy={-264} rx={170} ry={28} fill={WOOD} {...s} />
          {Box(-70, -300, 140, 34, GOLD, { rx: 8, sw: 5 })}
          {Rod(0, -300, 0, y0, GOLD, 10)}
          {rep(arms, ([R, w, c, r], i) => { const a = t * w + i * 2.1, x = R * Math.cos(a), y = y0 - 24 * i + R * 0.22 * Math.sin(a);
            return <g>{Stroke(`M 0 ${y0 - 24 * i} L ${x} ${y}`, GOLD, 5, 5)}{Rod(x, y, x, y - 40, GOLD, 5)}
              <circle cx={x} cy={y - 40 - r} r={r} fill={c} {...s} strokeWidth={4} />
              {i === 0 && <circle cx={x + 34 * Math.cos(t * 2.4)} cy={y - 40 - r - 4 + 8 * Math.sin(t * 2.4)} r={7} fill="#D8D8D0" stroke={INK} strokeWidth={3} />}</g>; })}
          <circle cx={0} cy={y0 - 90} r={44} fill={GOLD} {...s} />
          <circle cx={-14} cy={y0 - 104} r={12} fill="#FFF1B0" opacity={0.8} />
          {Rod(0, y0, 0, y0 - 46, GOLD, 8)}
        </g>
      );
    } },
  // ── arts ────────────────────────────────────────────────────────────────────
  "art-studio-easel-paint-cart": { d: "painter's corner: wooden easel with a half-painted canvas, a rolling paint cart with a palette of colour blobs, brush jars and tubes, a splattered drop cloth (góc vẽ tranh)", r: "beside",
    g: { w: 840, h: 760 },
    b: (_t, v) => {
      const sky = pick(v, ["#9FD0E6", "#F2C9A0", "#C8B8E8"]);
      return (
        <g>
          <ellipse cx={0} cy={-6} rx={400} ry={14} fill={CREAM} {...s} strokeWidth={4} />
          {rep(range(9), (i) => <ellipse cx={-360 + i * 88} cy={-8 + (i % 2) * 4} rx={10 + hash(i, 1) * 10} ry={4} fill={pick(i, [RED, "#2F7FD0", YELLOW, LEAF])} />)}
          {/* easel */}
          {Rod(-260, -4, -170, -740, WOOD_L, 16)}{Rod(-80, -4, -170, -740, WOOD_L, 16)}{Rod(-170, -700, -170, -4, WOOD, 12)}
          {Box(-300, -360, 260, 24, WOOD, { sw: 5 })}
          {Box(-290, -660, 240, 300, WHITE, { sw: 6 })}
          <rect x={-282} y={-652} width={224} height={160} fill={sky} />
          {Shape("M -282 -540 Q -220 -600 -170 -540 Q -120 -590 -58 -530 L -58 -492 L -282 -492 Z", "#7C9A6A", { sw: 4 })}
          <circle cx={-110} cy={-610} r={22} fill="#FFD27A" stroke={INK} strokeWidth={3} />
          {L("M -282 -492 L -58 -492", 3)}
          {rep(range(4), (i) => L(`M ${-270 + i * 50} -470 L ${-240 + i * 50} -440`, 2.5, "#9AA0A6"))}
          {Box(-210, -690, 80, 30, WOOD, { sw: 4 })}
          {/* paint cart */}
          {rep([140, 340], (x) => <g>{Rod(x, -380, x, -30, METAL_D, 8)}<circle cx={x} cy={-18} r={16} fill={DARK} stroke={INK} strokeWidth={4} /></g>)}
          {Box(120, -220, 240, 20, METAL, { sw: 5 })}
          {Box(120, -400, 240, 22, METAL, { sw: 5 })}
          {rep(range(5), (i) => <rect x={140 + i * 44} y={-218 + 4} width={36} height={0.1} fill="none" />)}
          {rep(range(5), (i) => Shape(`M ${140 + i * 44} -220 L ${140 + i * 44} -250 L ${164 + i * 44} -258 L ${172 + i * 44} -250 L ${172 + i * 44} -220 Z`, pick(i, [RED, "#2F7FD0", YELLOW, LEAF, WHITE]), { sw: 3.5 }))}
          {Shape("M 150 -414 Q 160 -470 240 -470 Q 330 -470 340 -430 Q 330 -404 280 -412 Q 260 -430 240 -412 Q 190 -400 150 -414 Z", WOOD_L, { sw: 5 })}
          {rep([[190, -440, RED], [222, -452, YELLOW], [258, -456, "#2F7FD0"], [292, -448, LEAF], [318, -432, WHITE]] as const, ([x, y, c]) => <circle cx={x} cy={y} r={11} fill={c} stroke={INK} strokeWidth={3} />)}
          {Shape("M 300 -400 L 350 -400 L 346 -340 L 304 -340 Z", "#DDEFF5", { sw: 4 })}
          {rep([-1, 0, 1], (d) => <g>{Rod(325 + d * 10, -340, 325 + d * 18, -490, WOOD_L, 5)}<path d={`M ${325 + d * 18} -490 l -5 -24 l 10 0 Z`} fill={pick(d + 1, [RED, YELLOW, "#2F7FD0"])} stroke={INK} strokeWidth={2.5} /></g>)}
        </g>
      );
    } },
  "clay-modelling-stand": { d: "sculptor's tall banding wheel stand with a terracotta clay head being modelled on a wire armature, the turntable slowly turning, loop tools on the shelf (bàn nặn tượng đất sét)", r: "beside",
    g: { w: 360, h: 660 },
    b: (t, v) => {
      const clay = pick(v, ["#B5643C", "#8A8A80", "#C9874A"]), turn = (t * 30) % 60;
      return (
        <g>
          {rep([-1, 1], (d) => Rod(0, -380, d * 140, -4, WOOD_D, 14))}
          {Rod(0, -380, 0, -4, WOOD_D, 16)}
          {Box(-100, -170, 200, 18, WOOD, { sw: 4 })}
          {rep([-60, -20, 30], (x, i) => <g>{Rod(x, -176, x + 34, -188 + i * 2, METAL_D, 5)}<circle cx={x + 40} cy={-190 + i * 2} r={8} fill="none" stroke={INK} strokeWidth={4} /></g>)}
          <ellipse cx={30} cy={-176} rx={30} ry={8} fill={clay} stroke={INK} strokeWidth={4} />
          {Box(-130, -410, 260, 30, METAL_D, { rx: 6 })}
          {rep(range(4), (i) => { const x = -120 + ((turn + i * 60) % 240); return <path d={`M ${x} -408 L ${x} -384`} stroke={INK} strokeWidth={3} />; })}
          {Rod(0, -410, 0, -470, METAL, 8)}
          {Shape("M -60 -430 L 60 -430 L 46 -470 Q 30 -480 20 -500 L -20 -500 Q -30 -480 -46 -470 Z", clay)}
          {Shape("M 0 -640 Q 60 -640 62 -580 Q 64 -530 30 -506 Q 0 -494 -30 -506 Q -64 -530 -62 -580 Q -60 -640 0 -640 Z", clay, { shade: "M 30 -630 Q 64 -600 62 -560 Q 50 -520 30 -510 Z" })}
          <path d={`M ${-24 + 4 * Math.sin(t * 0.5)} -580 q 10 6 20 0 M ${12 + 4 * Math.sin(t * 0.5)} -580 q 10 6 20 0 M ${-2 + 4 * Math.sin(t * 0.5)} -574 l -6 26 l 10 0`} fill="none" stroke={dk(clay, 0.5)} strokeWidth={4} strokeLinecap="round" />
          <path d="M -40 -620 q 10 -20 30 -14 M 10 -630 q 20 -10 34 6" fill="none" stroke={dk(clay, 0.4)} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    } },
  "music-room-instrument-wall": { d: "music classroom wall: acoustic panels, guitars, a ukulele and a violin on wall hooks, a shelf of tambourine and maracas, a cajón box on the floor (tường nhạc cụ phòng nhạc)", r: "noblock",
    g: { w: 960, h: 860 },
    b: (_t, v) => {
      const wall = pick(v, ["#E8D8B0", "#B8C8D8", "#D8B8B0"]);
      return (
        <g>
          {Box(-480, -860, 960, 860, wall, { flat: true })}
          {rep(range(4), (i) => <g>{Box(-440 + i * 230, -820, 190, 190, dk(wall, 0.18), { sw: 4, flat: true })}
            {rep(range(3), (k) => L(`M ${-430 + i * 230} ${-780 + k * 50} L ${-260 + i * 230} ${-780 + k * 50}`, 2.5, dk(wall, 0.35)))}</g>)}
          {Box(-480, -260, 960, 260, lt(WOOD, 0.1), { grain: "h", sw: 6 })}
          {rep([-340, -160, 30], (x) => <circle cx={x} cy={-610} r={7} fill={METAL_D} stroke={INK} strokeWidth={3} />)}
          {Guitar(-340, -390, 1, pick(v, ["#C9874A", "#C8352E", "#2C2C30"]))}
          {Guitar(-160, -420, 0.82, "#E8B860")}
          {Guitar(30, -480, 0.5, "#E8893A")}
          {/* violin hanging */}
          <g transform="rotate(-12 200 -480)">{Fiddle(200, -460, 70, "#A0522D")}{Rod(200, -530, 200, -620, DARK, 8)}<circle cx={200} cy={-630} r={12} fill={dk("#A0522D", 0.2)} stroke={INK} strokeWidth={3} /></g>
          {Box(280, -420, 180, 18, WOOD_D, { sw: 4 })}
          <circle cx={330} cy={-460} r={38} fill={CREAM} stroke={INK} strokeWidth={6} />
          {rep(range(6), (i) => { const a = (i / 6) * Math.PI * 2; return <circle cx={330 + 38 * Math.cos(a)} cy={-460 + 38 * Math.sin(a)} r={7} fill={GOLD} stroke={INK} strokeWidth={2} />; })}
          {rep([400, 430], (x, i) => <g>{Rod(x, -420, x + (i ? 8 : -6), -470, WOOD_L, 6)}<ellipse cx={x + (i ? 10 : -8)} cy={-488} rx={16} ry={20} fill={pick(i, [RED, YELLOW])} stroke={INK} strokeWidth={4} /></g>)}
          {Box(250, -190, 160, 190, WOOD_L, { rx: 4 })}
          <circle cx={330} cy={-120} r={26} fill={DARK} stroke={INK} strokeWidth={4} />
        </g>
      );
    } },
  "cello-violin-music-stand": { d: "string corner: a cello on its spike with the bow resting, a violin on a small stand and a music stand with sheet music (đàn cello, violin và giá nhạc)", r: "beside",
    g: { w: 640, h: 600 },
    b: (t, v) => {
      const wood = pick(v, ["#A0522D", "#8A3A1E", "#C0703A"]);
      return (
        <g>
          {/* cello */}
          {Rod(-170, -10, -170, -80, METAL_D, 6)}
          {Rod(-170, -260, -170, -540, DARK, 14)}
          <path d="M -170 -540 q 22 -6 18 -30 q -6 -18 -24 -10" fill={wood} {...s} strokeWidth={5} />
          {Fiddle(-170, -190, 120, wood, 6)}
          {rep([-4, 4], (d) => <path d={`M ${-170 + d} -520 L ${-170 + d * 2} -100`} stroke={CREAM} strokeWidth={2} />)}
          {Rod(-300, -60, -100, -420, WOOD_D, 5)}
          <path d="M -300 -60 L -110 -410" stroke={CREAM} strokeWidth={2} />
          {/* violin on its stand */}
          {rep([-1, 1], (d) => Rod(40, -150, 40 + d * 40, -4, METAL_D, 6))}
          {Rod(40, -150, 40, -4, METAL_D, 6)}
          {Fiddle(40, -230, 72, lt(wood, 0.1), 5)}
          {Rod(40, -300, 40, -380, DARK, 9)}
          <circle cx={40} cy={-390} r={11} fill={wood} stroke={INK} strokeWidth={4} />
          {/* music stand */}
          {rep([-1, 1], (d) => Rod(220, -60, 220 + d * 70, -4, DARK, 7))}
          {Rod(220, -60, 220, -380, DARK, 8)}
          <g transform={`rotate(${0.6 * Math.sin(t * 0.8)} 220 -400)`}>
            {Shape("M 110 -500 L 330 -500 L 340 -370 L 100 -370 Z", DARK, { sw: 5 })}
            {Box(118, -494, 100, 120, WHITE, { sw: 3, flat: true })}{Box(222, -494, 100, 120, WHITE, { sw: 3, flat: true })}
            {rep([-476, -446, -416, -390], (y) => <g>{rep(range(5), (k) => L(`M 124 ${y + k * 4} L 212 ${y + k * 4}`, 1.2))}{rep(range(5), (k) => L(`M 228 ${y + k * 4} L 316 ${y + k * 4}`, 1.2))}</g>)}
            {rep(range(8), (i) => <circle cx={134 + i * 24 + (i > 3 ? 16 : 0)} cy={-466 + (i % 3) * 4} r={3.5} fill={INK} />)}
            {Box(100, -380, 240, 14, DARK, { sw: 4 })}
          </g>
        </g>
      );
    } },
  "choir-risers": { d: "three-step curved choir risers with carpeted treads and a back safety rail, for a choir to stand on in rows (bục hợp xướng)", r: "",
    g: { w: 1020, h: 420, top: 270 },
    b: (_t, v) => {
      const c = pick(v, ["#8A3A3E", "#4A5E7A", "#6A6A70"]);
      return (
        <g>
          {rep([-480, 480], (x) => Rod(x * 0.92, -270, x * 0.92, -410, METAL, 8))}
          {Rod(-442, -400, 442, -400, METAL, 8)}
          {rep([2, 1, 0], (i) => { const y = -(i + 1) * 90, w = 1000 - (2 - i) * 0; return <g>
            {Shape(`M ${-w / 2} ${y + 90} L ${-w / 2} ${y + 6} Q 0 ${y - 30} ${w / 2} ${y + 6} L ${w / 2} ${y + 90} Q 0 ${y + 60} ${-w / 2} ${y + 90} Z`, i === 2 ? dk(c, 0.15) : i ? c : lt(c, 0.12), { sw: 6 })}
            {Shape(`M ${-w / 2} ${y + 6} Q 0 ${y - 30} ${w / 2} ${y + 6} L ${w / 2} ${y + 28} Q 0 ${y - 8} ${-w / 2} ${y + 28} Z`, lt(c, 0.35), { sw: 5 })}</g>; })}
          {rep([-1, 1], (d) => Box(d > 0 ? 470 : -500, -270, 30, 270, METAL_D, { sw: 5 }))}
        </g>
      );
    } },
  "ballet-barre-mirror-wall": { d: "ballet studio wall: a full-width mirror with glints, a wooden barre on brackets at hip height, a sprung wood floor strip (gióng múa ba lê và gương)", r: "noblock",
    g: { w: 1040, h: 860 },
    b: (_t, v, night) => {
      const wall = pick(v, ["#F2E4E0", "#E8E8F0", "#F0ECD8"]);
      return (
        <g>
          {Box(-520, -860, 1040, 860, wall, { flat: true })}
          {rep(range(3), (i) => <g>{Box(-490 + i * 330, -800, 320, 700, night ? "#BCC8DC" : "#C8DCE6", { sw: 6, flat: true })}
            <path d={`M ${-430 + i * 330} -760 L ${-470 + i * 330} -660 M ${-390 + i * 330} -760 L ${-460 + i * 330} -580 M ${-250 + i * 330} -420 L ${-290 + i * 330} -320`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.7} /></g>)}
          {Box(-520, -100, 1040, 100, "#C9A070", { grain: "h", sw: 6 })}
          {rep([-420, 0, 420], (x) => <g>{Rod(x, -360, x, -310, METAL_D, 8)}<circle cx={x} cy={-360} r={10} fill={METAL} stroke={INK} strokeWidth={3} /></g>)}
          {Rod(-500, -300, 500, -300, WOOD_L, 20)}
          {Rod(-500, -300, 500, -300, WOOD_L, 20)}
          {rep([-1, 1], (d) => <circle cx={d * 500} cy={-300} r={16} fill={WOOD} stroke={INK} strokeWidth={5} />)}
        </g>
      );
    } },
  "proscenium-stage-footlights": { d: "theatre stage front: raised wooden stage with a row of hooded footlights, heavy red curtains drawn to the sides with gold tassels, a scalloped valance (sân khấu có đèn chân)", r: "blocking bg_furniture",
    g: { w: 1300, h: 1040, top: 200 },
    b: (t, v, night) => {
      const cur = pick(v, ["#B0202A", "#6A1E4A", "#1E3A6A"]);
      return (
        <g>
          {Box(-650, -1040, 1300, 840, night ? "#2A2030" : "#3A3040", { flat: true })}
          {night && Glow(0, -300, 520, "#FFE8A0", 0.6)}
          {rep([-1, 1], (d) => <g>
            {Shape(`M ${d * 650} -1000 L ${d * 380} -1000 Q ${d * 330 + 10 * Math.sin(t)} -700 ${d * 420} -520 Q ${d * 360} -360 ${d * 300} -200 L ${d * 650} -200 Z`, cur)}
            {rep([0, 1, 2], (k) => <path d={`M ${d * (440 + k * 70)} -990 Q ${d * (410 + k * 70)} -700 ${d * (450 + k * 60)} -520 Q ${d * (400 + k * 70)} -360 ${d * (360 + k * 80)} -210`} fill="none" stroke={dk(cur, 0.35)} strokeWidth={5} />)}
            {Stroke(`M ${d * 400} -540 Q ${d * 460} -510 ${d * 520} -540`, GOLD, 10, 6)}
            {Shape(`M ${d * 420} -540 L ${d * 400} -470 L ${d * 440} -470 Z`, GOLD, { sw: 4 })}
          </g>)}
          {Shape(`M -650 -1040 L 650 -1040 L 650 -900 ${range(8).map((i) => `Q ${650 - (i + 0.5) * 162.5} -850 ${650 - (i + 1) * 162.5} -900`).join(" ")} Z`, dk(cur, 0.12))}
          {rep(range(8), (i) => <circle cx={-650 + (i + 0.5) * 162.5} cy={-872} r={10} fill={GOLD} stroke={INK} strokeWidth={3} />)}
          {Box(-650, -210, 1300, 210, WOOD, { grain: "h" })}
          {Box(-660, -220, 1320, 24, WOOD_D, { sw: 6 })}
          {rep(range(9), (i) => { const x = -560 + i * 140; return <g>
            {night && Glow(x, -236, 70, "#FFE8A0", 1)}
            <circle cx={x} cy={-232} r={10} fill={night ? "#FFF6C8" : "#E8E0C0"} stroke={INK} strokeWidth={3} />
            <path d={`M ${x - 34} -222 L ${x - 30} -250 Q ${x} -262 ${x + 30} -250 L ${x + 34} -222 Z`} fill={DARK} {...s} strokeWidth={4} /></g>; })}
        </g>
      );
    } },
  // ── worship ─────────────────────────────────────────────────────────────────
  "pagoda-buddha-altar": { d: "pagoda main altar: gilded seated Buddha on a lotus throne with a halo, tiered red-lacquer altar, lotus vases, a five-fruit tray, incense bowl with smoke and two oil lamps (bàn thờ Phật trong chùa)", r: "beside blocking",
    g: { w: 940, h: 1000 },
    b: (t, v, night) => {
      const lac = pick(v, ["#9A1E1E", "#7A2A1A", "#8A1E2E"]);
      return (
        <g>
          {Box(-470, -1000, 940, 1000, dk(lac, 0.35), { flat: true })}
          {rep([-1, 1], (d) => <g>{Box(d > 0 ? 390 : -450, -1000, 60, 1000, lac, { grain: "v" })}{rep(range(4), (k) => <circle cx={d * 420} cy={-900 + k * 200} r={10} fill={GOLD} stroke={INK} strokeWidth={3} />)}</g>)}
          {night && Glow(0, -720, 360, "#FFD27A", 0.6)}
          {/* halo */}
          <circle cx={0} cy={-770} r={170} fill={GOLD} {...s} />
          <circle cx={0} cy={-770} r={130} fill={lt(GOLD, 0.3)} stroke={dk(GOLD, 0.3)} strokeWidth={4} />
          {rep(range(16), (i) => { const a = (i / 16) * Math.PI * 2; return <path d={`M ${140 * Math.cos(a)} ${-770 + 140 * Math.sin(a)} L ${164 * Math.cos(a)} ${-770 + 164 * Math.sin(a)}`} stroke={dk(GOLD, 0.35)} strokeWidth={4} />; })}
          {/* lotus throne */}
          {rep(range(7), (i) => Shape(`M ${-180 + i * 60} -460 Q ${-210 + i * 60} -520 ${-150 + i * 60} -560 Q ${-90 + i * 60} -520 ${-120 + i * 60} -460 Z`, "#F08AA0", { sw: 4 }))}
          {Box(-200, -470, 400, 30, GOLD, { sw: 5 })}
          {/* seated buddha */}
          {Shape("M -170 -560 Q -180 -620 -110 -650 Q -100 -740 -60 -780 L 60 -780 Q 100 -740 110 -650 Q 180 -620 170 -560 Z", GOLD, { shade: "M 60 -780 Q 100 -740 110 -650 Q 180 -620 170 -560 L 80 -560 Z" })}
          <path d="M -90 -600 Q 0 -570 90 -600 M -50 -740 Q 0 -660 50 -740" fill="none" stroke={dk(GOLD, 0.4)} strokeWidth={4} />
          <ellipse cx={0} cy={-610} rx={46} ry={18} fill={lt(GOLD, 0.2)} stroke={INK} strokeWidth={4} />
          {Shape("M 0 -900 Q 58 -900 60 -840 Q 62 -790 30 -776 L -30 -776 Q -62 -790 -60 -840 Q -58 -900 0 -900 Z", GOLD)}
          {rep([-1, 1], (d) => <path d={`M ${d * 58} -850 q ${d * 16} 10 ${d * 6} 52`} fill={GOLD} stroke={INK} strokeWidth={4} />)}
          <circle cx={0} cy={-912} r={22} fill={dk(GOLD, 0.15)} stroke={INK} strokeWidth={4} />
          {rep(range(9), (i) => <circle cx={-44 + (i % 5) * 22} cy={-888 + Math.floor(i / 5) * 14} r={6} fill={dk(GOLD, 0.25)} />)}
          <path d="M -30 -840 q 10 6 20 0 M 10 -840 q 10 6 20 0 M -12 -808 q 12 6 24 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <circle cx={0} cy={-858} r={4} fill={RED} />
          {/* altar tiers */}
          {Box(-300, -440, 600, 60, lac, { grain: "h" })}
          {Box(-400, -380, 800, 380, lac, { grain: "h" })}
          {Box(-410, -396, 820, 26, GOLD, { sw: 5 })}
          {Shape("M -300 -370 L 300 -370 L 260 -180 L 0 -230 L -260 -180 Z", YELLOW, { sw: 5 })}
          {rep(range(5), (i) => <path d={`M ${-200 + i * 100} -350 q 20 30 0 60`} fill="none" stroke={dk(YELLOW, 0.3)} strokeWidth={3} />)}
          {/* offerings */}
          {rep([-1, 1], (d) => <g>
            {Shape(`M ${d * 300 - 30} -396 L ${d * 300 + 30} -396 L ${d * 300 + 22} -470 Q ${d * 300 + 40} -500 ${d * 300 + 20} -520 L ${d * 300 - 20} -520 Q ${d * 300 - 40} -500 ${d * 300 - 22} -470 Z`, "#2F5E9E", { sw: 5 })}
            {Rod(d * 300, -520, d * 300 + d * 20, -630, LEAF, 5)}
            {Shape(`M ${d * 320} -630 Q ${d * 290} -680 ${d * 320} -710 Q ${d * 350} -680 ${d * 320} -630 Z`, "#F08AA0", { sw: 4 })}
            {Candle(d * 200, -396, t + d, 60, "#F2D7A0")}
          </g>)}
          {Shape("M -120 -396 L 120 -396 L 100 -416 L -100 -416 Z", GOLD, { sw: 4 })}
          {rep([[-70, -436, "#F2C94C"], [-30, -450, "#E8893A"], [10, -446, LEAF], [50, -436, RED], [-10, -470, "#F2C94C"]] as const, ([x, y, c]) => <circle cx={x} cy={y} r={22} fill={c} stroke={INK} strokeWidth={4} />)}
          {Shape("M -60 -100 L 60 -100 L 50 -40 L -50 -40 Z", GOLD, { sw: 5 })}
          {rep([-20, 0, 20], (x) => Rod(x, -100, x * 1.4, -180, RED_D, 4))}
          {Steam(t, 0, -186, 0.7)}
        </g>
      );
    } },
  "wooden-fish-bell-stand": { d: "monk's chanting set: a big red-lacquer wooden fish (mõ) on a cushion beaten by a mallet, a bronze bowl bell (chuông gia trì) with its striker, on a low altar stand (mõ và chuông tụng kinh)", r: "beside",
    g: { w: 600, h: 420 },
    b: (t, v) => {
      const hit = Math.max(0, Math.sin(t * 4)) ** 6, lac = pick(v, ["#8E1E1E", "#6E3A1E", "#A0522D"]);
      return (
        <g>
          {rep([-260, 260], (x) => Rod(x, -150, x, -4, WOOD_D, 16))}
          {Box(-290, -170, 580, 30, lac, { grain: "h" })}
          {Box(-280, -144, 560, 26, dk(lac, 0.2), { sw: 5 })}
          {/* wooden fish */}
          <ellipse cx={-150} cy={-180} rx={100} ry={18} fill={RED} {...s} strokeWidth={5} />
          {Shape("M -240 -200 Q -250 -320 -150 -330 Q -50 -320 -60 -200 Q -150 -184 -240 -200 Z", lac, { shade: "M -100 -320 Q -50 -300 -60 -200 L -110 -196 Z" })}
          <path d="M -220 -246 Q -150 -230 -80 -246" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {rep(range(6), (i) => <path d={`M ${-212 + i * 24} -290 q 12 -12 24 0`} fill="none" stroke={GOLD} strokeWidth={3} />)}
          <circle cx={-200} cy={-276} r={8} fill={GOLD} stroke={INK} strokeWidth={3} />
          <g transform={`rotate(${-30 + 30 * hit} -10 -250)`}>{Rod(-10, -250, -110, -340, WOOD_L, 8)}<ellipse cx={-118} cy={-348} rx={22} ry={18} fill="#C9874A" stroke={INK} strokeWidth={4} /></g>
          {/* bowl bell */}
          {Box(70, -200, 180, 30, RED, { rx: 12, sw: 5 })}
          {Shape("M 80 -300 Q 80 -200 160 -200 Q 240 -200 240 -300 Z", "#B8963A", { shade: "M 200 -300 Q 240 -300 240 -300 Q 236 -214 170 -202 Q 220 -230 220 -300 Z" })}
          <ellipse cx={160} cy={-300} rx={80} ry={14} fill={dk("#B8963A", 0.35)} {...s} strokeWidth={5} />
          <path d="M 96 -270 Q 160 -254 224 -270" fill="none" stroke={dk("#B8963A", 0.4)} strokeWidth={3} />
          {Rod(200, -200, 270, -240, WOOD_D, 8)}
          {hit > 0.3 && rep([1, 2], (k) => <path d={`M ${-60 + k * 14} ${-300 - k * 10} q 10 10 0 20`} fill="none" stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "church-pew-rows": { d: "church nave seen from the front: rows of dark wooden pews either side of a red-carpeted aisle, hymn books on the shelves (các dãy ghế nhà thờ)", r: "seat chair blocking",
    g: { w: 1300, h: 520, seat: 130, spot: -330 },
    b: (_t, v) => {
      const wood = pick(v, [WOOD_D, "#5A3A26", WOOD]);
      const pew = (x0: number, x1: number, y: number, k: number) => <g>
        {Box(x0, y - 220 * k, x1 - x0, 140 * k, wood, { grain: "h", sw: 6 })}
        {Box(x0, y - 100 * k, x1 - x0, 30 * k, lt(wood, 0.1), { sw: 6 })}
        {Box(x0 + 10, y - 70 * k, x1 - x0 - 20, 70 * k, dk(wood, 0.25), { sw: 5 })}
        {rep([x0, x1 - 30 * k], (x) => Box(x, y - 240 * k, 30 * k, 240 * k, dk(wood, 0.05), { rx: 8, sw: 5 }))}
      </g>;
      return (
        <g>
          {Shape("M -90 0 L -60 -300 L 60 -300 L 90 0 Z", pick(v, ["#A0222A", "#7A1E2E", "#2C3E5A"], 1), { sw: 5 })}
          {rep([2, 1], (r) => { const y = -100 * r, k = 1 - r * 0.15, w = 560 - r * 60; return <g>{pew(-w - 80 + r * 30, -80 - r * 10, y, k)}{pew(80 + r * 10, w + 80 - r * 30, y, k)}
            {rep([-1, 1], (d) => rep(range(3), (i) => Box(d < 0 ? -w + 20 + i * 120 : 160 + i * 120, y - 230 * k, 40, 14, RED_D, { sw: 3, flat: true })))}</g>; })}
          {pew(-640, -110, 0, 1.12)}{pew(110, 640, 0, 1.12)}
        </g>
      );
    } },
  "church-chancel-stained-glass": { d: "church chancel: stone wall with a tall pointed stained-glass window, an altar under a white cloth with a cross and two tall candles, two stone steps (cung thánh nhà thờ có kính màu)", r: "beside blocking",
    g: { w: 1000, h: 1160 },
    b: (t, v, night) => {
      const glass = [["#C8352E", "#2F5E9E", "#E8C24A", "#3E8A3C"], ["#2F5E9E", "#7A4E8C", "#E8C24A", "#C8352E"], ["#3E8A3C", "#E8C24A", "#2F5E9E", "#E8893A"]][(v ?? 0) % 3]!;
      return (
        <g>
          {Stones(-500, -1160, 1000, 1080, STONE_L, { row: 72, seed: 31 })}
          <rect x={-500} y={-1160} width={1000} height={1080} fill="none" {...s} />
          {night && Glow(0, -760, 300, "#FFE8A0", 0.5)}
          {Shape("M -170 -420 L -170 -860 Q -170 -1040 0 -1110 Q 170 -1040 170 -860 L 170 -420 Z", "#E8E0C8", { sw: 9 })}
          {rep(range(4), (c) => rep(range(5), (r) => { const x = -150 + c * 75, y = -860 + r * 88; return <rect x={x} y={y} width={75} height={88} fill={glass[(c + r) % 4]!} stroke={INK} strokeWidth={5} opacity={night ? 0.95 : 1} />; }))}
          {Shape("M -150 -860 Q -150 -1020 0 -1086 Q 150 -1020 150 -860 Z", glass[2]!, { sw: 5 })}
          <circle cx={0} cy={-950} r={56} fill={glass[0]!} stroke={INK} strokeWidth={5} />
          {rep(range(8), (i) => { const a = (i / 8) * Math.PI * 2; return <path d={`M 0 -950 L ${56 * Math.cos(a)} ${-950 + 56 * Math.sin(a)}`} stroke={INK} strokeWidth={4} />; })}
          {L("M -170 -420 L 170 -420", 8)}
          {Box(-500, -80, 1000, 80, STONE_L, { sw: 6 })}
          {Box(-420, -150, 840, 70, lt(STONE_L, 0.1), { sw: 6 })}
          {Box(-260, -400, 520, 250, "#E8DCC2")}
          {Shape("M -280 -410 L 280 -410 L 280 -330 Q 0 -300 -280 -330 Z", WHITE, { sw: 6 })}
          {Rod(0, -300, 0, -190, GOLD, 10)}{Rod(-34, -264, 34, -264, GOLD, 10)}
          {Rod(0, -410, 0, -600, GOLD, 16)}{Rod(-60, -540, 60, -540, GOLD, 16)}
          {Shape("M -40 -410 L 40 -410 L 30 -430 L -30 -430 Z", GOLD, { sw: 4 })}
          {rep([-1, 1], (d) => <g>{Rod(d * 200, -410, d * 200, -470, GOLD, 10)}{Candle(d * 200, -470, t + d, 110)}</g>)}
        </g>
      );
    } },
  "church-pipe-organ": { d: "church pipe organ: a carved wooden case with fans of silver pipes, a console with two keyboards and stops, and the organ bench (sit to play) (đàn ống nhà thờ)", r: "seat seat_front blocking",
    g: { w: 940, h: 1140, seat: 140 },
    b: (_t, v) => {
      const wood = pick(v, [WOOD_D, "#5A3A26", "#7A5A3A"]);
      const pipes = (x0: number, n: number, base: number, hmax: number, mirror: boolean) => rep(range(n), (i) => {
        const k = mirror ? n - 1 - i : i, h = hmax - k * (hmax * 0.5) / n, x = x0 + i * 36;
        return <g>{Box(x, base - h, 30, h, METAL, { rx: 6, sw: 4 })}<path d={`M ${x + 4} ${base - 40} L ${x + 15} ${base - 56} L ${x + 26} ${base - 40}`} fill={DARK} stroke={INK} strokeWidth={2.5} /></g>;
      });
      return (
        <g>
          {Box(-460, -1100, 920, 1100, wood, { grain: "v" })}
          {Shape("M -470 -1100 L -470 -1140 L -200 -1140 Q 0 -1200 200 -1140 L 470 -1140 L 470 -1100 Z", dk(wood, 0.15))}
          {Box(-420, -1060, 840, 560, dk(wood, 0.5), { sw: 5, flat: true })}
          {pipes(-410, 6, -520, 500, false)}{pipes(194, 6, -520, 500, true)}
          {rep(range(5), (i) => Box(-90 + i * 36, -520 - (520 - Math.abs(i - 2) * 50), 30, 520 - Math.abs(i - 2) * 50, lt(METAL, 0.1), { rx: 6, sw: 4 }))}
          {Box(-470, -520, 940, 30, GOLD, { sw: 5 })}
          {/* console */}
          {Box(-260, -480, 520, 200, dk(wood, 0.1), { grain: "h" })}
          {rep(range(10), (i) => <circle cx={-220 + i * 48} cy={-440} r={11} fill={pick(i, [WHITE, CREAM, RED])} stroke={INK} strokeWidth={3} />)}
          {rep([0, 1], (r) => <g>{Box(-230, -400 + r * 50, 460, 30, WHITE, { sw: 4, flat: true })}
            {rep(range(16), (i) => <rect x={-222 + i * 28} y={-400 + r * 50} width={12} height={18} fill={INK} />)}</g>)}
          {Box(-280, -280, 560, 280, dk(wood, 0.05), { grain: "v" })}
          {rep(range(9), (i) => Box(-230 + i * 50, -40, 40, 30, lt(WOOD, 0.2), { sw: 3 }))}
          {/* bench */}
          {rep([-200, 200], (x) => Rod(x, -130, x, -4, WOOD_D, 14))}
          {Box(-240, -156, 480, 30, wood, { grain: "h" })}
        </g>
      );
    } },
  "mosque-mihrab-prayer-rugs": { d: "mosque interior: tiled wall with a pointed mihrab niche in blue mosaic and gold trim, a hanging lamp, a little minbar of steps, patterned prayer rugs laid on the floor (thánh đường Hồi giáo)", r: "",
    g: { w: 1120, h: 1000 },
    b: (t, v, night) => {
      const rug = [pick(v, ["#8E1E1E", "#2C4E6E", "#3E6B3A"]), pick(v, ["#2C4E6E", "#8E1E1E", "#B0812F"], 1), pick(v, ["#3E6B3A", "#B0812F", "#8E1E1E"], 2)];
      return (
        <g>
          {Box(-560, -1000, 1120, 1000, "#EDE6D6", { flat: true })}
          {rep(range(12), (c) => rep(range(4), (r) => <path d={`M ${-540 + c * 94} ${-260 - r * 60} l 24 -24 l 24 24 l -24 24 Z`} fill="#7AB8C8" stroke={INK} strokeWidth={2} />))}
          {Box(-560, -40, 1120, 40, "#C9B48A", { sw: 5 })}
          {Shape("M -200 -40 L -200 -560 Q -200 -760 0 -860 Q 200 -760 200 -560 L 200 -40 Z", GOLD)}
          {Shape("M -160 -40 L -160 -560 Q -160 -720 0 -810 Q 160 -720 160 -560 L 160 -40 Z", "#2F5E9E")}
          {rep(range(5), (r) => rep(range(4), (c) => <circle cx={-105 + c * 70} cy={-600 + r * 110} r={16} fill="none" stroke="#9AD0E8" strokeWidth={4} />))}
          <path d="M -120 -600 Q 0 -760 120 -600" fill="none" stroke="#9AD0E8" strokeWidth={5} />
          {/* lamp */}
          {Rod(0, -1000, 0, -900, METAL_D, 4)}
          {night && Glow(0, -870, 140, "#FFD27A", 1)}
          {Shape("M -40 -900 L 40 -900 L 50 -860 Q 0 -820 -50 -860 Z", night ? "#FFD27A" : "#C8A040", { sw: 5 })}
          {/* minbar */}
          {rep(range(5), (i) => Box(300 + i * 40, -40 - (5 - i) * 60, 40, (5 - i) * 60 + 0.1, WOOD, { sw: 4 }))}
          {Shape("M 300 -340 L 300 -420 L 340 -460 L 380 -420 L 380 -340 Z", WOOD_D, { sw: 5 })}
          {Rod(300, -340, 500, -60, WOOD_D, 8)}
          {/* rugs on the floor */}
          {rep([-420, 0, 400], (x, i) => <g>
            {Shape(`M ${x - 150} -6 L ${x - 120} -34 L ${x + 120} -34 L ${x + 150} -6 Z`, rug[i]!, { sw: 5 })}
            <path d={`M ${x - 100} -12 L ${x - 90} -28 L ${x + 90} -28 L ${x + 100} -12 Z`} fill="none" stroke={GOLD} strokeWidth={3} />
            <path d={`M ${x - 20} -20 l 20 -8 l 20 8`} fill="none" stroke={GOLD} strokeWidth={3} /></g>)}
        </g>
      );
    } },
  "ong-do-tet-scroll-stall": { d: "Tết street stall of an ông đồ: a bamboo frame hung with red calligraphy scrolls (Phúc, An, Tâm, Lộc) swaying in the breeze, a straw mat and a low writing table with ink and brushes (sit cross-legged to write)", r: "lowtable seat table_set",
    g: { w: 800, h: 720, seat: 40, front: true },
    b: (t, v) => {
      const WORDS = ["Phúc", "An", "Tâm", "Lộc", "Nhẫn"];
      return (
        <g>
          <path d="M -380 0 L -340 -40 L 340 -40 L 380 0 Z" fill={BAMBOO} {...s} strokeWidth={5} />
          {rep(range(9), (i) => L(`M ${-330 + i * 80} -36 L ${-350 + i * 86} -4`, 2.5, dk(BAMBOO, 0.35)))}
          {rep([-360, 360], (x) => Rod(x, -20, x, -700, BAMBOO, 14))}
          {Rod(-370, -680, 370, -680, BAMBOO, 12)}
          {rep(range(5), (i) => { const x = -280 + i * 140, a = sway(t, 2.5, i * 1.3), w = pick((v ?? 0) + i, [WORDS[i]!, WORDS[(i + 2) % 5]!]);
            return <g transform={`rotate(${a} ${x} -680)`}>
              <path d={`M ${x} -680 L ${x - 30} -650 M ${x} -680 L ${x + 30} -650`} stroke={INK} strokeWidth={3} />
              {Box(x - 46, -650, 92, 300, i % 2 ? "#C8352E" : "#D84A2A", { sw: 5 })}
              <rect x={x - 38} y={-642} width={76} height={284} fill="none" stroke={GOLD} strokeWidth={3} />
              <text x={x} y={-480} textAnchor="middle" fontSize={w.length > 3 ? 30 : 40} fontWeight={700} fontStyle="italic" fontFamily="serif" fill={INK}>{w}</text>
              {Rod(x - 54, -350, x + 54, -350, WOOD_D, 8)}</g>; })}
        </g>
      );
    },
    f: () => (
      <g>
        {rep([-240, 240], (x) => Rod(x, -70, x, -4, WOOD_D, 14))}
        {Box(-280, -94, 560, 30, WOOD, { grain: "h" })}
        {Box(-200, -110, 200, 16, "#C8352E", { sw: 4 })}
        {Box(40, -116, 70, 22, DARK, { rx: 4, sw: 4 })}
        <ellipse cx={75} cy={-110} rx={22} ry={6} fill={INK} />
        {rep([0, 1, 2], (i) => <g>{Rod(150 + i * 26, -100, 150 + i * 26, -220, WOOD_L, 6)}<path d={`M ${150 + i * 26} -100 l -6 14 l 12 0 Z`} fill={INK} /></g>)}
        {Box(130, -112, 90, 18, BAMBOO, { sw: 4 })}
      </g>
    ) },
  "chess-club-clock-table": { d: "chess club table: a wooden chessboard with a game in progress, a two-faced chess clock whose buttons click back and forth, a score sheet and pencil (bàn cờ vua câu lạc bộ)", r: "table seat table_set",
    g: { w: 580, h: 420, seat: 180, front: true },
    b: () => <g />,
    f: (t, v) => {
      const wood = pick(v, [WOOD, WOOD_D, "#7A4E2C"]), side = Math.floor(t * 0.8) % 2;
      const piece = (x: number, y: number, kind: number, c: string) => kind === 0
        ? <g><circle cx={x} cy={y - 34} r={10} fill={c} stroke={INK} strokeWidth={3} />{Shape(`M ${x - 14} ${y} L ${x - 8} ${y - 26} L ${x + 8} ${y - 26} L ${x + 14} ${y} Z`, c, { sw: 3 })}</g>
        : kind === 1 ? <g>{Shape(`M ${x - 16} ${y} L ${x - 10} ${y - 50} L ${x - 14} ${y - 60} L ${x + 14} ${y - 60} L ${x + 10} ${y - 50} L ${x + 16} ${y} Z`, c, { sw: 3 })}{Rod(x, y - 62, x, y - 78, c, 4)}{Rod(x - 7, y - 72, x + 7, y - 72, c, 4)}</g>
        : <g>{Shape(`M ${x - 16} ${y} L ${x - 10} ${y - 30} Q ${x - 14} ${y - 56} ${x + 4} ${y - 58} Q ${x + 18} ${y - 46} ${x + 10} ${y - 30} L ${x + 16} ${y} Z`, c, { sw: 3 })}</g>;
      return (
        <g>
          {rep([-240, 240], (x) => Rod(x, -230, x, -4, dk(wood, 0.2), 18))}
          {Box(-280, -256, 560, 30, wood, { grain: "h" })}
          {/* board seen at a low angle */}
          {Shape("M -200 -256 L -170 -290 L 110 -290 L 140 -256 Z", "#E8D8B0", { sw: 5 })}
          {rep(range(8), (i) => <path d={`M ${-200 + i * 42.5} -256 L ${-195 + i * 42.5 + 25} -256 L ${-170 + i * 35 + 35} -290 L ${-170 + i * 35 + 17.5} -290 Z`} fill={i % 2 ? "#8A5A32" : "none"} />)}
          {L("M -186 -273 L 126 -273", 2.5)}
          {piece(-150, -262, 1, WHITE)}{piece(-100, -266, 0, WHITE)}{piece(-40, -270, 2, WHITE)}{piece(20, -270, 0, DARK)}{piece(70, -266, 1, DARK)}{piece(110, -262, 2, DARK)}
          {/* clock */}
          {Box(170, -330, 100, 74, wood, { rx: 6, sw: 5 })}
          {rep([0, 1], (i) => <g><circle cx={196 + i * 48} cy={-296} r={18} fill={WHITE} stroke={INK} strokeWidth={3} />
            <path d={`M ${196 + i * 48} -296 L ${196 + i * 48 + 10 * Math.sin(t * (side === i ? 2 : 0.1))} ${-296 - 10 * Math.cos(t * (side === i ? 2 : 0.1))}`} stroke={RED} strokeWidth={3} />
            {Box(186 + i * 48, side === i ? -340 : -348, 20, side === i ? 10 : 18, i ? RED : DARK, { sw: 3, flat: true })}</g>)}
          {Shape("M -270 -258 L -220 -258 L -214 -246 L -266 -246 Z", WHITE, { sw: 3 })}
        </g>
      );
    } },
};

