/** Trees, plants, rocks, water: also the pieces vector backgrounds are built from (story/VectorBg.tsx). */
import React from "react";
import { BAMBOO, BAMBOO_D, Bar, Blobs, C, DARK, E, Fronds, GOLD, GREEN, INK, L, LEAF, LEAF_D, LEAF_L, ORANGE, P, PINK, type PropDef, R, RED, STONE, STONE_D, STONE_L,
  STRAW, WATER, WHITE, WOOD, WOOD_D, YELLOW, range, rep, s } from "./kit";

const BARK = "#7A5232", BARK_D = "#5E3E24";
/** tree trunk: root flare at the foot, a shaded right side, bark strokes */
const trunk = (h: number, w0 = 60, w1 = 40, c = BARK) => {
  const out = `M ${-w0 * 1.7} 0 Q ${-w0 * 1.05} ${-12} ${-w0} ${-h * 0.12} Q ${-w1 * 0.8} ${-h * 0.5} ${-w1} ${-h} L ${w1} ${-h} Q ${w1 * 0.8} ${-h * 0.5} ${w0} ${-h * 0.12} Q ${w0 * 1.05} ${-12} ${w0 * 1.7} 0 Z`;
  const shadeD = `M ${w0 * 0.25} 0 Q ${w0 * 0.3} ${-h * 0.12} ${w1 * 0.2} ${-h * 0.5} L ${w1 * 0.25} ${-h} L ${w1} ${-h} Q ${w1 * 0.8} ${-h * 0.5} ${w0} ${-h * 0.12} Q ${w0 * 1.05} ${-12} ${w0 * 1.7} 0 Z`;
  return <g><path d={out} fill={c} />
    <path d={shadeD} fill="#2A1A10" opacity={0.22} />
    {([[-0.45, 0.15, 0.32], [0.1, 0.3, 0.5], [-0.2, 0.55, 0.7], [0.35, 0.62, 0.85], [-0.5, 0.75, 0.9]] as const).map(([x, a, b], i) => (
      <path key={i} d={`M ${x * w0} ${-h * a} q ${6 * (i % 2 ? 1 : -1)} ${-h * (b - a) * 0.5} 0 ${-h * (b - a)}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />))}
    <path d={`M ${-w0 * 1.1} -6 q 20 -14 40 -4 M ${w0 * 0.7} -6 q 20 -12 34 0`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
    <path d={out} fill="none" {...s} /></g>;
};
/** droopy palm frond: from (x,y) toward angle a (deg, 0 = right), length len */
const droop = (x: number, y: number, a: number, len: number, c = LEAF, w = 60) => {
  const r = (a * Math.PI) / 180, dx = Math.cos(r), dy = -Math.sin(r);
  const mx = x + dx * len * 0.55, my = y + dy * len * 0.55 - len * 0.25, ex = x + dx * len, ey = y + dy * len + len * 0.35;
  return <g><path d={`M ${x} ${y} Q ${mx - dy * w} ${my - dx * w * 0.3} ${ex} ${ey} Q ${mx + dy * w * 0.2} ${my + w * 0.5} ${x} ${y} Z`} fill={c} {...s} strokeWidth={6} />
    <path d={`M ${x} ${y} Q ${mx} ${my} ${ex} ${ey}`} fill="none" stroke={INK} strokeWidth={3} /></g>;
};
/** a broad drooping leaf (palm / cọ) with a centre vein and torn edge marks, like a hand-drawn webcomic palm */
const broadLeaf = (x: number, y: number, a: number, len: number, c: string) => {
  const r = (a * Math.PI) / 180, dx = Math.cos(r), up = Math.sin(r);
  const tipX = x + dx * len * 0.9, tipY = y - up * len * 0.35 + len * 0.55;
  const midX = x + dx * len * 0.55, midY = y - up * len * 0.55 - len * 0.12;
  const w = 70;
  return <g><path d={`M ${x} ${y} Q ${midX - up * w * 0.3} ${midY - w} ${tipX} ${tipY} Q ${midX + w * 0.4 * dx} ${midY + w * 0.7} ${x} ${y + 10} Z`} fill={c} {...s} strokeWidth={6} />
    <path d={`M ${x} ${y + 4} Q ${midX} ${midY - w * 0.15} ${tipX} ${tipY}`} fill="none" stroke={INK} strokeWidth={3} />
    {[0.35, 0.55, 0.72].map((u, i) => <path key={i} d={`M ${x + (tipX - x) * u} ${y + (tipY - y) * u * u - w * 0.4 * (1 - u)} l ${dx * 16} ${22}`} fill="none" stroke={INK} strokeWidth={3} />)}</g>;
};
const fruitTree = (fruit: string) => (t: number) => <g>{trunk(640, 70, 46)}{Bar("M -20 -520 Q -140 -600 -200 -700", BARK, 26)}{Bar("M 20 -560 Q 120 -640 180 -720", BARK, 22)}
  {Blobs([[-220, -820, 170], [40, -940, 210], [230, -800, 160], [-40, -760, 180]], LEAF, LEAF_D)}{rep([[-240, -780], [-120, -880], [60, -990], [180, -860], [260, -760], [0, -760], [-60, -900], [120, -760]] as const, ([x, y], i) => C(x, y + 3 * Math.sin(t + i), 20, fruit, 5))}</g>;
const blossomTree = (petal: string, petal2: string) => () => <g>{trunk(560, 60, 30, BARK_D)}{Bar("M -10 -440 Q -160 -520 -260 -640", BARK_D, 22)}{Bar("M 10 -480 Q 160 -560 240 -700", BARK_D, 18)}{Bar("M 0 -560 Q 20 -700 -20 -820", BARK_D, 16)}
  {rep([[-260, -660], [-160, -560], [-60, -820], [40, -720], [160, -620], [240, -720], [-180, -760], [120, -840], [0, -620], [-300, -560], [300, -620]] as const, ([x, y], i) => <g>{Blobs([[x, y, 70 + (i % 3) * 12]], i % 2 ? petal : petal2, petal2, 5)}{rep(range(3), (k) => C(x - 30 + k * 30, y - 10 + (k % 2) * 20, 9, WHITE, 3))}</g>)}</g>;

export const NATURE: Record<string, PropDef> = {
  "palm-tree": { d: "tropical palm tree with big drooping leaves", r: "bg_furniture", g: { w: 900, h: 1100, top: 760, cover: true },
    b: (t) => <g>{P("M -80 0 Q -40 -400 -20 -760 L 30 -760 Q 30 -400 90 0 Z", "#8A6A4A")}{rep(range(7), (i) => L(`M ${-60 + i * 4} ${-80 - i * 100} Q ${0} ${-60 - i * 100} ${70 - i * 4} ${-80 - i * 100}`, 3))}
      <g transform={`rotate(${1.2 * Math.sin(t * 0.9)} 0 -760)`}>{rep([150, 30, 170, 10, 128, 52, 105, 75, 190, -10, 90], (a, i) => broadLeaf(0, -770, a, 460 + (i % 3) * 50, i % 3 === 0 ? "#7FA858" : i % 3 === 1 ? "#6E9A4C" : "#88B062"))}</g></g> },
  "coconut-tree": { d: "tall leaning coconut palm with coconuts", r: "bg_furniture", g: { w: 760, h: 1300, top: 1100, cover: true },
    b: (t) => <g>{P("M -50 0 Q 40 -600 120 -1100 L 160 -1100 Q 90 -600 40 0 Z", "#9A7A54")}{rep(range(10), (i) => L(`M ${-40 + i * 16} ${-100 - i * 100} L ${30 + i * 13} ${-100 - i * 100}`, 3))}
      <g transform={`rotate(${1.5 * Math.sin(t * 0.8)} 140 -1100)`}>{rep([160, 20, 135, 45, 105, 75, 180, 0], (a, i) => broadLeaf(140, -1110, a, 360 + (i % 2) * 50, i % 3 === 0 ? "#7FA858" : i % 3 === 1 ? "#6E9A4C" : "#88B062"))}{rep([110, 150, 180], (x) => C(x, -1070, 30, "#7A6A2A", 5))}</g></g> },
  "banana-tree": { d: "banana plant with big torn leaves and a bunch of bananas", r: "bg_furniture", g: { w: 700, h: 900, cover: true },
    b: (t) => <g>{P("M -50 0 Q -40 -300 -34 -540 L 34 -540 Q 40 -300 50 0 Z", "#9AB868")}{L("M -24 -40 Q -20 -300 -16 -520 M 18 -40 Q 16 -300 14 -520", 3, "#6E8A44")}{P("M -50 0 Q -60 -120 -40 -200 L -20 -120 Z", "#8A6A3A", 5)}
      <g transform={`rotate(${1.2 * Math.sin(t * 0.8)} 0 -540)`}>{rep([150, 25, 120, 55, 175, 5, 90], (a, i) => broadLeaf(0, -540, a, 330 + (i % 3) * 40, i % 3 === 0 ? "#8CC46A" : i % 3 === 1 ? "#7AB458" : "#9CCF74"))}</g>
      {Bar("M 30 -520 Q 110 -480 120 -380", "#6E8A44", 10)}{rep(range(4), (i) => <path d={`M ${70 + i * 8} ${-470 + i * 24} q 40 6 54 -26`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />)}
      {rep(range(4), (i) => <path d={`M ${70 + i * 8} ${-470 + i * 24} q 40 6 54 -26`} fill="none" stroke="#E8D24A" strokeWidth={8} strokeLinecap="round" />)}{P("M 106 -390 Q 130 -360 120 -320 Q 100 -350 106 -390 Z", "#8A3A5A", 4)}</g> },
  "bamboo-clump": { d: "clump of tall bamboo", r: "bg_furniture", g: { w: 620, h: 1200, cover: true },
    b: (t) => <g>{rep([-210, -130, -60, 10, 80, 150, 220], (x, i) => { const sw = 10 * Math.sin(t * 0.8 + i); const h = 950 + ((i * 53) % 260); const tx = x + 2 * sw + x * 0.35;
      return <g>{Bar(`M ${x} 0 Q ${x + sw} ${-h / 2} ${tx} ${-h}`, i % 2 ? "#B9B45A" : "#A8B85A", 16)}{rep(range(Math.floor(h / 130)), (k) => { const u = ((k + 1) * 130) / h; return L(`M ${x + (tx - x) * u * u - 12} ${-(k + 1) * 130} l 24 0`, 4); })}
        {rep([0.5, 0.66, 0.8, 0.93], (u, k) => { const px = x + (tx - x) * u * u, py = -h * u, d = (k + i) % 2 ? 1 : -1;
          return <g>{rep([0, 1, 2], (j) => <path d={`M ${px} ${py} q ${d * (40 + j * 20)} ${-20 + j * 14} ${d * (90 + j * 26)} ${10 + j * 22} q ${-d * 40} ${-2} ${-d * (90 + j * 26)} ${-10 - j * 22} Z`} fill={j % 2 ? LEAF_D : "#6FAF58"} stroke={INK} strokeWidth={4} />)}</g>; })}</g>; })}</g> },
  "pine-tree": { d: "pine / fir tree", r: "bg_furniture", g: { w: 520, h: 1100, cover: true },
    b: () => <g>{R(-40, -200, 80, 200, BARK, 4)}{rep([[0, 260, 300], [1, 210, 260], [2, 160, 220], [3, 110, 170]] as const, ([i, w, h]) => {
      const y = -180 - i * 200, top = y - h - 120;
      // a shaded right half and a sunlit streak on the left
      return <g><path d={`M 0 ${top} L ${w} ${y} Q 0 ${y + 30} ${-w} ${y} Z`} fill="#3E7A4A" />
        <path d={`M 0 ${top} L ${w} ${y} Q ${w * 0.5} ${y + 22} 0 ${y + 26} Z`} fill="#1E3A24" opacity={0.3} />
        <path d={`M ${-w * 0.2} ${top + (y - top) * 0.35} q ${-w * 0.15} ${(y - top) * 0.3} ${-w * 0.45} ${(y - top) * 0.55}`} fill="none" stroke="#6FA868" strokeWidth={14} strokeLinecap="round" />
        <path d={`M 0 ${top} L ${w} ${y} Q 0 ${y + 30} ${-w} ${y} Z`} fill="none" {...s} /></g>;
    })}</g> },
  "willow-tree": { d: "weeping willow by the water", r: "bg_furniture", g: { w: 820, h: 1000, cover: true },
    b: (t) => <g>{trunk(560, 70, 50, BARK_D)}{Blobs([[-120, -700, 200], [120, -720, 210], [0, -820, 200]], "#7FB05A", "#6A9E4A")}
      {rep(range(14), (i) => { const x = -360 + i * 55, sw = 10 * Math.sin(t * 1.2 + i); return <path d={`M ${x * 0.8} ${-700} Q ${x + sw} -450 ${x + 2 * sw} ${-200 - (i % 3) * 60}`} fill="none" stroke={i % 2 ? "#6A9E4A" : "#8CC46A"} strokeWidth={22} strokeLinecap="round" />; })}</g> },
  "banyan-tree": { d: "huge old banyan tree (cây đa) with hanging roots", r: "bg_furniture", g: { w: 1100, h: 1200, top: 700, cover: true },
    b: () => <g>{P("M -200 0 Q -120 -300 -150 -650 L 150 -650 Q 120 -300 200 0 Z", BARK)}{rep([-160, -80, 60, 140], (x) => L(`M ${x} -40 Q ${x * 0.8} -300 ${x * 0.6} -620`, 4, BARK_D))}
      {Bar("M -100 -600 Q -340 -700 -460 -720", BARK, 50)}{Bar("M 100 -600 Q 340 -700 460 -700", BARK, 46)}{rep([-420, -340, -260, 280, 360, 440], (x) => L(`M ${x} -700 L ${x + 6} -200`, 6, BARK_D))}
      {Blobs([[-380, -860, 220], [-120, -980, 260], [160, -980, 250], [400, -860, 210], [0, -820, 230]], LEAF_D, "#3E7A3A")}</g> },
  "big-tree": { d: "big leafy shade tree (oak / bàng)", r: "bg_furniture", g: { w: 900, h: 1150, top: 720, cover: true },
    b: () => <g>{trunk(620, 90, 60)}{Bar("M -30 -560 Q -200 -640 -300 -760", BARK, 34)}{Bar("M 30 -600 Q 200 -660 300 -780", BARK, 30)}{Blobs([[-300, -840, 190], [-80, -960, 240], [180, -940, 230], [330, -820, 180], [40, -800, 210], [-200, -720, 150]], LEAF, LEAF_D)}</g> },
  "orange-tree": { d: "orange tree with fruit", r: "bg_furniture", g: { w: 700, h: 1100, top: 700, cover: true }, b: fruitTree(ORANGE) },
  "mango-tree": { d: "mango tree with fruit", r: "bg_furniture", g: { w: 700, h: 1100, top: 700, cover: true }, b: fruitTree("#E8C24A") },
  "apple-tree": { d: "apple tree with red apples", r: "bg_furniture", g: { w: 700, h: 1100, top: 700, cover: true }, b: fruitTree(RED) },
  "peach-blossom": { d: "pink peach blossom tree (hoa đào, Tết)", r: "bg_furniture", g: { w: 680, h: 900, cover: true }, b: blossomTree("#F4A6B8", "#E88AA0") },
  "apricot-blossom": { d: "yellow apricot blossom tree (hoa mai, Tết)", r: "bg_furniture", g: { w: 680, h: 900, cover: true }, b: blossomTree("#F6D65A", "#E8BC3A") },
  "cherry-blossom": { d: "cherry blossom tree (sakura)", r: "bg_furniture", g: { w: 680, h: 900, cover: true }, b: blossomTree("#F9C8D6", "#F0A8C0") },
  "dead-tree": { d: "bare dead tree", r: "bg_furniture", g: { w: 620, h: 1000, top: 640, cover: true },
    b: () => <g>{trunk(600, 60, 30, "#6A5A4A")}{Bar("M -10 -500 Q -160 -600 -260 -780 M -200 -680 L -280 -660 M 10 -560 Q 140 -660 220 -860 M 170 -760 L 260 -760 M 0 -600 L -20 -900", "#6A5A4A", 18)}</g> },
  "cactus": { d: "tall desert cactus", r: "", g: { w: 360, h: 660, cover: true },
    b: () => <g>{R(-50, -640, 100, 640, "#5E9E5A", 50)}{P("M -50 -300 L -110 -300 Q -150 -300 -150 -340 L -150 -480 Q -150 -510 -125 -510 Q -100 -510 -100 -480 L -100 -360 L -50 -360 Z", "#5E9E5A")}
      {P("M 50 -400 L 110 -400 Q 150 -400 150 -440 L 150 -540 Q 150 -570 125 -570 Q 100 -570 100 -540 L 100 -460 L 50 -460 Z", "#5E9E5A")}{rep([-20, 20], (x) => L(`M ${x} -600 L ${x} -40`, 3, "#3E7A3A"))}{C(0, -650, 20, PINK, 5)}</g> },
  stump: { d: "tree stump (sit on it)", r: "seat seat_front", g: { w: 260, h: 140, seat: 130 },
    b: () => <g>{P("M -110 -120 L -120 -20 Q -150 0 -100 0 L 100 0 Q 150 0 120 -20 L 110 -120 Z", BARK)}{E(0, -120, 110, 26, "#D8B07A")}{E(0, -120, 60, 13, "none", 3)}{E(0, -120, 25, 6, "none", 3)}</g> },
  log: { d: "fallen log lying on the ground (sit on it)", r: "seat seat_front chair", g: { w: 620, h: 150, seat: 140 },
    b: () => <g>{R(-300, -140, 580, 140, BARK, 70)}{E(280, -70, 40, 70, "#D8B07A")}{E(280, -70, 18, 34, "none", 3)}{L("M -240 -100 L -60 -96 M -200 -50 L 60 -46 M 100 -110 L 200 -106", 3, BARK_D)}{P("M -100 -140 Q -80 -190 -50 -140", LEAF, 4)}</g> },
  "flower-bed": { d: "bed of colourful flowers", r: "noblock", g: { w: 640, h: 200 },
    b: () => <g>{P("M -320 0 Q -320 -80 -260 -90 L 260 -90 Q 320 -80 320 0 Z", "#6A4A2E")}{rep(range(12), (i) => { const x = -280 + i * 51, y = -120 - (i % 3) * 30, c = [RED, YELLOW, PINK, "#9A6AD8", WHITE][i % 5]!;
      return <g>{L(`M ${x} -80 L ${x} ${y}`, 5, GREEN)}{rep(range(5), (k) => C(x + 16 * Math.cos(k * 1.26), y + 16 * Math.sin(k * 1.26), 12, c, 3))}{C(x, y, 8, YELLOW, 3)}</g>; })}</g> },
  sunflowers: { d: "row of tall sunflowers", r: "", g: { w: 520, h: 640, cover: true },
    b: () => <g>{rep([-180, -60, 60, 180], (x, i) => { const y = -520 - (i % 2) * 80; return <g>{Bar(`M ${x} 0 L ${x} ${y}`, GREEN, 10)}{P(`M ${x} ${y + 200} q 60 -40 80 10 q -50 20 -80 -10`, LEAF, 4)}
      {rep(range(12), (k) => <ellipse cx={x} cy={y - 60} rx={16} ry={34} fill={YELLOW} stroke={INK} strokeWidth={3} transform={`rotate(${k * 30} ${x} ${y})`} />)}{C(x, y, 40, "#6A4A2E", 5)}</g>; })}</g> },
  "tall-grass": { d: "tall grass / reeds", r: "", g: { w: 520, h: 360, cover: true },
    b: (t) => <g>{rep(range(16), (i) => { const x = -240 + i * 32, h = 220 + ((i * 37) % 120), sw = 10 * Math.sin(t * 1.4 + i);
      return <path d={`M ${x} 0 Q ${x + sw / 2} ${-h / 2} ${x + sw + (i % 2 ? 20 : -20)} ${-h}`} fill="none" stroke={i % 3 ? "#7FA84A" : "#9AB85A"} strokeWidth={14} strokeLinecap="round" />; })}</g> },
  reeds: { d: "reeds / cattails by the water", r: "", g: { w: 420, h: 460, cover: true },
    b: (t) => <g>{rep(range(9), (i) => { const x = -180 + i * 45, h = 300 + (i % 3) * 60, sw = 8 * Math.sin(t + i); return <g>{Bar(`M ${x} 0 Q ${x} ${-h / 2} ${x + sw} ${-h}`, "#7FA84A", 6)}{i % 2 ? <rect x={x + sw - 12} y={-h - 10} width={24} height={70} rx={12} fill="#7A4A2A" stroke={INK} strokeWidth={4} /> : null}</g>; })}</g> },
  "lotus-pond": { d: "pond with lotus leaves and pink lotus flowers", r: "noblock", g: { w: 760, h: 260 },
    b: () => <g>{E(0, -30, 380, 56, WATER)}{rep([[-220, -40], [-60, -30], [140, -46], [260, -24]] as const, ([x, y]) => E(x, y, 64, 16, "#5E9E5A", 5))}
      {rep([[-150, -160], [80, -200], [230, -150]] as const, ([x, y]) => <g>{Bar(`M ${x} -30 L ${x} ${y + 20}`, GREEN, 6)}{rep([-1, 0, 1], (k) => P(`M ${x} ${y + 20} Q ${x + k * 40 - 10} ${y - 20} ${x + k * 24} ${y - 50} Q ${x + k * 40 + 10} ${y - 20} ${x} ${y + 20} Z`, k ? "#F4A6B8" : "#F07A9C", 4))}</g>)}</g> },
  boulder: { d: "big boulder", r: "seat", g: { w: 560, h: 420, seat: 380, cover: true },
    b: () => <g>{P("M -270 0 Q -290 -200 -180 -340 Q -40 -430 120 -390 Q 260 -320 280 -150 Q 290 -60 270 0 Z", STONE)}{L("M -120 -300 Q -60 -340 20 -330 M 120 -200 L 180 -120", 4, STONE_D)}</g> },
  "rocks": { d: "small pile of rocks", r: "seat", g: { w: 420, h: 180, seat: 120 },
    b: () => <g>{P("M -200 0 Q -210 -100 -120 -120 Q -40 -110 -30 0 Z", STONE_D)}{P("M -60 0 Q -60 -160 60 -170 Q 160 -150 170 0 Z", STONE)}{P("M 120 0 Q 130 -60 190 -60 Q 230 -40 220 0 Z", STONE_L)}</g> },
  cliff: { d: "rocky cliff edge / ledge (hang from it, stand on it)", r: "", g: { w: 760, h: 760, seat: 700, top: 700, cover: true },
    b: () => <g>{P("M -380 0 L -360 -700 L 140 -720 Q 200 -600 240 -460 Q 300 -300 380 0 Z", "#A08A6A")}{L("M -300 -600 L -200 -400 M -100 -650 L -60 -300 M 80 -500 L 160 -200 M -260 -200 L -120 -100", 5, "#7A6A4A")}{P("M -390 -700 L 160 -730 L 180 -690 L -380 -670 Z", "#7FA84A", 6)}</g> },
  "cave-mouth": { d: "cave entrance in a rock face", r: "bg_furniture", g: { w: 860, h: 760, cover: true },
    b: () => <g>{P("M -430 0 Q -440 -500 -200 -720 Q 0 -780 220 -700 Q 440 -520 430 0 Z", "#8A8078")}{P("M -220 0 Q -240 -380 0 -470 Q 240 -380 220 0 Z", "#2A2220")}{L("M -360 -300 L -300 -200 M 300 -400 L 360 -300 M -120 -620 L -40 -560", 5, "#6A605A")}</g> },
  waterfall: { d: "waterfall pouring down rocks into a pool", r: "bg_furniture", g: { w: 760, h: 900, cover: true },
    b: (t) => <g>{P("M -380 0 L -360 -880 L -120 -880 L -140 -100 Z M 380 0 L 360 -880 L 120 -880 L 140 -100 Z", STONE_D)}{R(-130, -880, 260, 820, "#A8D8F0", 0, 6)}
      {rep(range(6), (i) => L(`M ${-100 + i * 40} ${-880 + ((t * 300 + i * 80) % 200)} l 0 120`, 5, WHITE))}{E(0, -40, 360, 50, WATER)}{Blobs([[-150, -60, 40], [0, -70, 50], [150, -60, 40]], WHITE, "#E8F4FA", 4)}</g> },
  stream: { d: "small stream crossing the ground", r: "noblock", g: { w: 900, h: 90 },
    b: (t) => <g>{P("M -460 -40 Q -200 -80 0 -50 T 460 -60 L 460 0 Q 200 -20 0 0 T -460 0 Z", WATER, 5)}{rep(range(5), (i) => L(`M ${-380 + i * 180 + ((t * 40) % 60)} -34 l 50 -4`, 4, WHITE))}</g> },
  hill: { d: "grassy hill (background)", r: "noblock", g: { w: 1400, h: 500 },
    b: () => <g>{P("M -700 0 Q -500 -480 0 -500 Q 500 -480 700 0 Z", "#8FB86A")}{rep(range(8), (i) => L(`M ${-500 + i * 140} ${-180 - (i % 3) * 60} l 10 -24 l 10 24`, 4, "#5E8A44"))}</g> },
  shrub: { d: "round trimmed shrub / hedge", r: "", g: { w: 520, h: 300, cover: true },
    b: () => <g>{P("M -250 0 Q -270 -160 -170 -250 Q -60 -310 60 -300 Q 220 -280 260 -140 Q 270 -50 250 0 Z", "#5E9E4A")}{rep([[-140, -180], [20, -240], [140, -150], [-40, -120]] as const, ([x, y]) => L(`M ${x} ${y} q 20 -14 40 0`, 4, "#3E7A3A"))}</g> },
  "flowering-bush": { d: "bush with flowers", r: "", g: { w: 440, h: 320, cover: true },
    b: () => <g>{Blobs([[-120, -120, 120], [0, -200, 140], [130, -130, 110], [-30, -90, 110]], LEAF, LEAF_D)}{rep([[-150, -170], [-60, -260], [40, -200], [130, -200], [80, -100], [-100, -80]] as const, ([x, y], i) => C(x, y, 16, [PINK, WHITE, YELLOW][i % 3]!, 4))}</g> },
  mushrooms: { d: "cluster of big forest mushrooms", r: "", g: { w: 360, h: 260 },
    b: () => <g>{rep([[-90, 200, 90], [60, 260, 110], [160, 140, 60]] as const, ([x, h, r]) => <g>{R(x - r * 0.25, -h * 0.75, r * 0.5, h * 0.75, "#F2E6D0", 10, 5)}{P(`M ${x - r} ${-h * 0.7} Q ${x} ${-h * 1.3} ${x + r} ${-h * 0.7} Z`, RED)}{C(x - r * 0.4, -h * 0.88, r * 0.12, WHITE, 3)}{C(x + r * 0.3, -h * 0.95, r * 0.1, WHITE, 3)}</g>)}</g> },
  "vegetable-patch": { d: "vegetable garden rows (cabbages)", r: "noblock", g: { w: 760, h: 160 },
    b: () => <g>{P("M -380 0 L -340 -60 L 340 -60 L 380 0 Z", "#6A4A2E")}{rep(range(9), (i) => <g>{C(-320 + i * 80, -86, 38, LEAF_L, 5)}{C(-320 + i * 80, -86, 20, "#B8DC8A", 3)}</g>)}</g> },
  "gourd-trellis": { d: "bamboo trellis with gourd vines (giàn bầu bí)", r: "", g: { w: 720, h: 620 },
    b: () => <g>{rep([-330, 0, 330], (x) => Bar(`M ${x} 0 L ${x} -560`, BAMBOO, 12))}{Bar("M -350 -560 L 350 -560", BAMBOO_D, 10)}{rep(range(8), (i) => L(`M ${-330 + i * 94} -560 L ${-310 + i * 94} -600`, 3, BAMBOO_D))}
      {Blobs([[-280, -580, 60], [-160, -600, 70], [-40, -580, 60], [80, -600, 70], [200, -580, 60], [300, -600, 50]], LEAF, LEAF_D)}{rep([-200, 40, 240], (x) => <g>{L(`M ${x} -540 L ${x} -500`, 3)}{P(`M ${x - 22} -500 Q ${x - 40} -380 ${x} -360 Q ${x + 40} -380 ${x + 22} -500 Z`, "#B8D87A", 5)}</g>)}</g> },
  "corn-field": { d: "rows of tall corn plants", r: "", g: { w: 640, h: 560, cover: true },
    b: () => <g>{rep(range(8), (i) => { const x = -280 + i * 80; return <g>{Bar(`M ${x} 0 L ${x} -500`, "#7FA84A", 8)}{rep([-120, -240, -360], (y, k) => <path d={`M ${x} ${y} q ${k % 2 ? 60 : -60} -10 ${k % 2 ? 90 : -90} 40`} fill="none" stroke={LEAF} strokeWidth={14} strokeLinecap="round" />)}{E(x + 14, -300, 14, 40, YELLOW, 4)}</g>; })}</g> },
  "sugarcane": { d: "sugarcane plants", r: "", g: { w: 520, h: 700, cover: true },
    b: () => <g>{rep(range(6), (i) => { const x = -220 + i * 88; return <g>{Bar(`M ${x} 0 L ${x + 20} -620`, "#7A4A6A", 12)}{rep(range(5), (k) => L(`M ${x - 10 + k * 4} ${-110 - k * 110} l 24 0`, 4))}{rep([-1, 1], (d) => <path d={`M ${x + 20} -600 q ${d * 80} -20 ${d * 140} 60`} fill="none" stroke={LEAF} strokeWidth={12} strokeLinecap="round" />)}</g>; })}</g> },
  snowman: { d: "snowman", r: "", g: { w: 300, h: 520 },
    b: () => <g>{C(0, -110, 110, WHITE)}{C(0, -290, 80, WHITE)}{C(0, -420, 60, WHITE)}{P("M 0 -420 L 60 -410 L 0 -400 Z", ORANGE, 4)}{C(-20, -440, 7, INK, 0)}{C(20, -440, 7, INK, 0)}{R(-50, -520, 100, 50, DARK, 4)}{R(-70, -476, 140, 14, DARK, 4, 5)}{Bar("M -70 -300 L -160 -380 M 70 -300 L 160 -380", WOOD_D, 8)}</g> },
  "grass-tuft": { d: "small tuft of grass on the ground", r: "noblock", g: { w: 200, h: 90 },
    b: () => <g>{rep([-60, -30, 0, 30, 60], (x, i) => L(`M ${x} 0 Q ${x + 6} -40 ${x + (i - 2) * 14} ${-60 - (i % 2) * 24}`, 6, "#5E8A44"))}</g> },
  "termite-mound": { d: "big termite mound / ant hill", r: "", g: { w: 360, h: 460, cover: true },
    b: () => <g>{P("M -170 0 Q -130 -200 -80 -320 Q -40 -460 10 -440 Q 50 -400 70 -300 Q 140 -260 170 0 Z", "#B07A4A")}{rep([[-60, -200], [20, -320], [60, -140]] as const, ([x, y]) => E(x, y, 14, 9, "#5A3A20", 3))}</g> },
  "bird-nest-tree": { d: "small tree with a bird nest and birds", r: "bg_furniture", g: { w: 520, h: 860, top: 560, cover: true },
    b: (t) => <g>{trunk(520, 46, 30)}{Bar("M 0 -460 Q 120 -520 200 -600", BARK, 16)}{Blobs([[-140, -680, 140], [60, -760, 160], [170, -640, 120]], LEAF, LEAF_D)}{E(190, -610, 60, 26, "#8A6A3A", 5)}{rep([0, 1], (i) => <g transform={`translate(${170 + i * 40} ${-636 - 4 * Math.abs(Math.sin(t * 5 + i))})`}>{C(0, 0, 14, "#5A8AC8", 3)}{P("M 12 -2 L 24 0 L 12 4 Z", ORANGE, 2)}</g>)}</g> },
};
