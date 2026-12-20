/** batch 14 (2026-12-13): home interiors, old Vietnamese houses (carved wardrobe, glass tea cabinet, hanging altar, ancestor
 *  portraits, tear-off calendar, pendulum clock, carved salon set, CRT TV, barred window, rice bin, herbal wine jar) and modern
 *  apartments (cushion sofa, glass coffee table, fridge with magnets, sink with dish rack, kitchen cupboards, washer, shower,
 *  study desk, bedside lamp, fish bowl, balcony door, robot vacuum, wall fan…). Wall pieces (r "noblock") are drawn flat,
 *  front-facing, at their height on the wall; their base (y = 0) is the floor below them. Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, type PropDef, RED, RED_D, Steam, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, dk, hash, lt, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
const WOODS = ["#7A4A2A", "#8E5B32", "#5E3A22"] as const;
const FABRIC = ["#5E7FA8", "#C9874A", "#7C9A6A", "#B85C5C", "#8C6E9A"] as const;
const PINK_L = "#F4A8B8", STRAW_C = "#E2C27A";
const SKY = "#BFE3F0", NIGHT_SKY = "#1D2A4C", GLASS = "#CFE9F2", SKIN = "#E9C29A";

/** thin wavy incense / smoke wisps rising from (x, y) */
const smoke = (t: number, x: number, y: number, k = 1) => (
  <g opacity={0.6}>{rep([0, 1], (i) => <path d={`M ${x} ${y} q ${14 * k * Math.sin(t * 1.3 + i * 2)} ${-40 * k} 0 ${-80 * k} q ${-14 * k * Math.sin(t * 1.1 + i)} ${-40 * k} ${10 * k * Math.sin(t * 0.9 + i * 3)} ${-90 * k}`}
    fill="none" stroke="#DADADA" strokeWidth={4} strokeLinecap="round" />)}</g>
);
/** a little teapot standing on (x, y) */
const teapot = (x: number, y: number, c: string, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M 28 -26 Q 52 -32 58 -58" fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />
    <path d="M 28 -26 Q 52 -32 58 -58" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
    <path d="M -32 -42 Q -62 -36 -38 -8" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <path d="M -32 -42 Q -62 -36 -38 -8" fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" />
    {Shape("M -34 0 Q -50 -40 -20 -54 L 20 -54 Q 50 -40 34 0 Z", c, { sw: 5, hi: "M -24 -14 Q -32 -36 -14 -46" })}
    <ellipse cx={0} cy={-55} rx={22} ry={6} fill={lt(c, 0.15)} {...s} strokeWidth={4} />
    <circle cx={0} cy={-64} r={6} fill={c} {...s} strokeWidth={3} />
  </g>
);
const cup = (x: number, y: number, c: string, k = 1) =>
  <path d={`M ${x - 12 * k} ${y - 20 * k} L ${x + 12 * k} ${y - 20 * k} L ${x + 8 * k} ${y} L ${x - 8 * k} ${y} Z`} fill={c} {...s} strokeWidth={4} />;
/** a row of book spines standing on y */
const bookRow = (x: number, y: number, w: number, h: number, seed = 1) => {
  const cols = ["#C8352E", "#3D6B8F", "#E6B24A", "#5FA34A", "#7A4E8C", "#D9853B", "#F4F1EA"];
  const n = Math.max(1, Math.floor(w / 26));
  return <g>{rep(range(n), (i) => { const bh = h * (0.72 + 0.28 * hash(seed, i)), bw = w / n - 3;
    return <g><rect x={x + i * (w / n)} y={y - bh} width={bw} height={bh} rx={2} fill={cols[Math.floor(hash(seed, i + 7) * cols.length)]!} {...s} strokeWidth={3.5} />
      <path d={`M ${x + i * (w / n) + 3} ${y - bh + 12} L ${x + i * (w / n) + bw - 3} ${y - bh + 12}`} stroke={WHITE} strokeWidth={3} opacity={0.6} /></g>; })}</g>;
};
/** a small potted plant standing on (x, y) */
const pot = (x: number, y: number, k = 1, c = "#C9774A", t = 0) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {rep([-50, -20, 10, 40], (a, i) => <ellipse cx={0} cy={-58} rx={12} ry={34} fill={i % 2 ? LEAF_D : LEAF} {...s} strokeWidth={4}
      transform={`rotate(${a + sway(t, 2, i)} 0 -30)`} />)}
    {Shape("M -26 -32 L 26 -32 L 20 0 L -20 0 Z", c, { sw: 5 })}
    <rect x={-30} y={-38} width={60} height={10} rx={4} fill={dk(c, 0.1)} {...s} strokeWidth={4} />
  </g>
);
/** a wooden picture frame with a coloured inner field (the picture is drawn on top by the caller) */
const frame = (x: number, y: number, w: number, h: number, c: string, inner: string, k = 14) => (
  <g>{Box(x, y, w, h, c, { sw: 6 })}<rect x={x + k} y={y + k} width={w - 2 * k} height={h - 2 * k} fill={inner} stroke={INK} strokeWidth={3} /></g>
);
/** a head-and-shoulders portrait inside a frame centred on (cx, cy) */
const bust = (cx: number, cy: number, k: number, female: boolean, coat: string) => (
  <g transform={`translate(${cx} ${cy}) scale(${k})`}>
    <path d="M -46 60 Q -44 18 0 14 Q 44 18 46 60 Z" fill={coat} {...s} strokeWidth={4} />
    <path d="M -10 16 L 0 34 L 10 16" fill="none" stroke={lt(coat, 0.4)} strokeWidth={4} />
    <ellipse cx={0} cy={-14} rx={20} ry={25} fill={SKIN} {...s} strokeWidth={4} />
    {female
      ? <path d="M -22 -14 Q -24 -44 0 -42 Q 24 -44 22 -14 Q 18 -30 0 -32 Q -18 -30 -22 -14 Z M -6 -44 a 12 9 0 1 1 12 0 Z" fill="#6A6A6A" {...s} strokeWidth={3} />
      : <path d="M -21 -18 Q -22 -42 0 -40 Q 22 -42 21 -18 Q 14 -32 0 -32 Q -14 -32 -21 -18 Z" fill="#CFCFCF" {...s} strokeWidth={3} />}
    <path d="M -9 -16 l 5 0 M 4 -16 l 5 0 M -6 0 q 6 4 12 0" {...thin} strokeWidth={3} />
  </g>
);

export const EXTRA14: Record<string, PropDef> = {
  // ── old Vietnamese house ────────────────────────────────────────────────────────────────────────────────────────────────
  "carved-wardrobe": { d: "tall carved dark-wood wardrobe with a mirror door and a crest on top (tủ gỗ chạm, old house)", r: "bg_furniture",
    g: { w: 380, h: 610 },
    b: (_t, v) => {
      const c = pick(v, WOODS);
      return (
        <g>
          {rep([-160, 160], (x) => Box(x - 16, -40, 32, 40, dk(c, 0.3), { sw: 5 }))}
          {Shape("M -170 -560 L 170 -560 L 160 -580 Q 90 -584 60 -596 Q 0 -616 -60 -596 Q -90 -584 -160 -580 Z", dk(c, 0.1))}
          <path d="M -40 -590 q 20 -16 40 -2 q 20 -16 40 2" {...thin} stroke={GOLD} strokeWidth={4} />
          {Box(-182, -566, 364, 22, lt(c, 0.1), { sw: 6 })}
          {Box(-175, -546, 350, 506, c, { grain: "v" })}
          {Box(-160, -530, 154, 410, lt(c, 0.08), { grain: "v", sw: 5 })}
          {Box(6, -530, 154, 410, lt(c, 0.08), { grain: "v", sw: 5 })}
          {/* carved oval with a flower on the left door */}
          <ellipse cx={-83} cy={-410} rx={52} ry={90} fill={dk(c, 0.12)} {...s} strokeWidth={4} />
          <path d="M -83 -470 q 26 30 0 60 q -26 30 0 60 M -83 -410 q 26 -6 34 -28 M -83 -410 q -26 -6 -34 -28 M -83 -380 q 22 4 30 22 M -83 -380 q -22 4 -30 22" {...thin} stroke={dk(c, 0.5)} strokeWidth={4} />
          <circle cx={-83} cy={-410} r={10} fill={GOLD} {...s} strokeWidth={3} />
          <path d="M -140 -170 q 30 -24 57 0 q 27 -24 57 0" {...thin} stroke={dk(c, 0.5)} strokeWidth={4} />
          {/* mirror on the right door */}
          <rect x={28} y={-506} width={110} height={300} rx={50} fill={GLASS} {...s} strokeWidth={5} />
          <path d="M 52 -440 L 110 -500 M 50 -400 L 120 -470" stroke={WHITE} strokeWidth={8} strokeLinecap="round" opacity={0.75} />
          <path d="M 40 -180 q 43 -24 86 0" {...thin} stroke={dk(c, 0.5)} strokeWidth={4} />
          {rep([-18, 18], (x) => <g><rect x={x - 5} y={-340} width={10} height={44} rx={4} fill={GOLD} {...s} strokeWidth={3} /></g>)}
          {Box(-160, -108, 320, 60, lt(c, 0.05), { sw: 5 })}
          {rep([-80, 80], (x) => <circle cx={x} cy={-78} r={9} fill={GOLD} {...s} strokeWidth={3} />)}
        </g>
      );
    } },
  "tea-glass-cabinet": { d: "glass-fronted wooden display cabinet with tea sets, a decorative plate and wine bottles on its shelves (tủ kính bày ấm chén)", r: "bg_furniture blocking",
    g: { w: 470, h: 480 },
    b: (_t, v) => {
      const c = pick(v, WOODS, 1), china = pick(v, ["#F4F1EA", "#3D6B8F", "#C8A060"], 2);
      return (
        <g>
          {rep([-200, 200], (x) => Box(x - 14, -30, 28, 30, dk(c, 0.3), { sw: 5 }))}
          {Box(-220, -456, 440, 428, c, { grain: "v" })}
          {Box(-234, -476, 468, 24, lt(c, 0.12), { sw: 6 })}
          <rect x={-200} y={-436} width={400} height={256} fill={dk(c, 0.45)} {...s} strokeWidth={5} />
          {Box(-200, -314, 400, 12, lt(c, 0.1), { sw: 4 })}
          {/* top shelf: plate on a stand, teapot + cups */}
          <circle cx={110} cy={-372} r={52} fill={WHITE} {...s} strokeWidth={5} />
          <circle cx={110} cy={-372} r={36} fill="none" stroke="#3D6B8F" strokeWidth={5} />
          <path d="M 92 -380 q 18 -22 36 0 q -18 22 -36 0" fill="#3D6B8F" />
          {teapot(-120, -314, china, 1)}
          {rep([-60, -28, 4], (x) => cup(x, -314, china, 1))}
          {/* lower shelf: wine bottles + a tea tray */}
          {rep([-160, -120], (x, i) => <g>{Shape(`M ${x - 16} -190 L ${x + 16} -190 L ${x + 16} -250 Q ${x + 16} -270 ${x + 6} -276 L ${x + 6} -298 L ${x - 6} -298 L ${x - 6} -276 Q ${x - 16} -270 ${x - 16} -250 Z`, i ? "#5A2A2A" : "#3E5A3A", { sw: 4 })}
            <rect x={x - 12} y={-250} width={24} height={26} fill={CREAM} stroke={INK} strokeWidth={2.5} /></g>)}
          <ellipse cx={60} cy={-190} rx={110} ry={10} fill={WOOD_L} {...s} strokeWidth={4} />
          {teapot(30, -194, pick(v, ["#8E4A2A", "#5A3A2A", "#B5643C"], 3), 0.8)}
          {rep([90, 120, 150], (x) => cup(x, -194, WHITE, 0.9))}
          {/* glass panes */}
          <rect x={-200} y={-436} width={400} height={256} fill={GLASS} opacity={0.22} />
          {rep([-170, 30], (x) => <path d={`M ${x} -250 L ${x + 80} -420 M ${x + 26} -230 L ${x + 90} -366`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" opacity={0.55} />)}
          <path d="M 0 -436 L 0 -180" stroke={INK} strokeWidth={14} /><path d="M 0 -436 L 0 -180" stroke={c} strokeWidth={6} />
          {Box(-200, -168, 196, 130, lt(c, 0.06), { sw: 5, grain: "v" })}
          {Box(4, -168, 196, 130, lt(c, 0.06), { sw: 5, grain: "v" })}
          {rep([-18, 18], (x) => <circle cx={x} cy={-104} r={8} fill={GOLD} {...s} strokeWidth={3} />)}
          {rep([-14, 14], (x) => <circle cx={x} cy={-300} r={6} fill={GOLD} {...s} strokeWidth={3} />)}
        </g>
      );
    } },
  "hanging-altar-shelf": { d: "red lacquered family altar shelf hung high on the wall: incense bowl with smoking sticks, fruit plate, flower vase, red electric candles glowing (trang thờ treo tường)", r: "noblock",
    g: { w: 420, h: 760 },
    b: (t, v, night) => (
      <g>
        {night && Glow(0, -560, 230, "#FF6A3A", 0.9)}
        {Shape("M -170 -690 Q -120 -740 0 -744 Q 120 -740 170 -690 Z", RED_D)}
        <path d="M -110 -704 q 30 -18 55 0 q 25 -18 55 0 q 25 -18 55 0" {...thin} stroke={GOLD} strokeWidth={4} />
        {Box(-170, -690, 340, 210, "#8E1E1E", { flat: true })}
        <rect x={-150} y={-672} width={300} height={176} fill="none" stroke={GOLD} strokeWidth={5} />
        <path d="M -60 -650 L 60 -650 M -40 -626 L 40 -626 M 0 -650 L 0 -600" stroke={GOLD} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
        {/* fruit plate (mâm ngũ quả) */}
        {Shape("M -150 -486 L -80 -486 L -92 -506 L -138 -506 Z", GOLD, { sw: 4 })}
        <ellipse cx={-115} cy={-512} rx={52} ry={8} fill={GOLD} {...s} strokeWidth={4} />
        {rep([[-140, -530, "#E8893A"], [-90, -530, "#9CC24A"], [-115, -544, "#F2C94C"], [-128, -556, "#D8402F"], [-100, -560, "#E8893A"]] as const, ([x, y, c]) => <circle cx={x} cy={y} r={17} fill={c} {...s} strokeWidth={3.5} />)}
        <path d="M -150 -540 q 10 -40 40 -44" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M -150 -540 q 10 -40 40 -44" fill="none" stroke={YELLOW} strokeWidth={7} strokeLinecap="round" />
        {/* incense bowl + sticks */}
        {rep([-12, 0, 12], (x, i) => <g><path d={`M ${x} -548 L ${x * 1.6} -626`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
          <path d={`M ${x} -548 L ${x * 1.6} -626`} stroke={RED} strokeWidth={3} strokeLinecap="round" />
          <circle cx={x * 1.6} cy={-628} r={4} fill="#FF8A2B" opacity={0.7 + 0.3 * Math.sin(t * 4 + i)} />
          {smoke(t + i, x * 1.6, -632, 0.7)}</g>)}
        {Shape("M -46 -546 L 46 -546 Q 44 -496 0 -490 Q -44 -496 -46 -546 Z", "#E8D8A8", { sw: 5 })}
        <path d="M -42 -526 L 42 -526" stroke="#3D6B8F" strokeWidth={6} />
        <ellipse cx={0} cy={-546} rx={46} ry={8} fill="#C9B48A" {...s} strokeWidth={4} />
        {/* vase with chrysanthemums */}
        {rep([-24, 0, 22], (a, i) => <g><path d={`M 115 -540 L ${115 + a * 1.4} -600`} stroke={LEAF_D} strokeWidth={5} />
          <circle cx={115 + a * 1.4} cy={-604 + (i % 2) * 8} r={14} fill={pick((v ?? 0) + i, [YELLOW, "#F2A23A", WHITE])} {...s} strokeWidth={3} /></g>)}
        {Shape("M 102 -486 Q 92 -520 106 -540 L 124 -540 Q 138 -520 128 -486 Z", "#3D6B8F", { sw: 4 })}
        {/* red electric candles */}
        {rep([-172, 172], (x) => <g>{night && Glow(x, -540, 60, "#FF5A3A", 1)}
          {Shape(`M ${x - 9} -486 L ${x + 9} -486 L ${x + 7} -526 L ${x - 7} -526 Z`, RED, { sw: 4 })}
          <path d={`M ${x} -526 q 12 -12 0 -30 q -12 18 0 30 Z`} fill={night ? "#FFB24A" : "#FF7A5A"} {...s} strokeWidth={3} /></g>)}
        {/* shelf + apron + brackets */}
        {Box(-200, -490, 400, 24, RED, { sw: 6 })}
        <path d="M -196 -478 L 196 -478" stroke={GOLD} strokeWidth={4} />
        {Shape("M -186 -466 L 186 -466 L 166 -436 Q 0 -418 -166 -436 Z", RED_D, { sw: 5 })}
        <path d="M -120 -448 q 20 -10 40 0 q 20 -10 40 0 M 40 -448 q 20 -10 40 0 q 20 -10 40 0" {...thin} stroke={GOLD} strokeWidth={3.5} />
        {rep([-1, 1], (d) => Shape(`M ${d * 150} -440 L ${d * 150} -380 Q ${d * 150} -420 ${d * 110} -440 Z`, RED_D, { sw: 5 }))}
      </g>
    ) },
  "ancestor-portraits": { d: "framed old black-and-white portraits of grandparents hanging side by side on the wall (ảnh thờ ông bà)", r: "noblock",
    g: { w: 500, h: 700 },
    b: (_t, v) => {
      const fc = pick(v, ["#5E3A22", "#B08A3A", "#2A2E35"]);
      return (
        <g>
          {rep([-1, 1], (d) => <g>
            <path d={`M ${d * 120} -690 L ${d * 60} -640 M ${d * 120} -690 L ${d * 180} -640`} stroke={INK} strokeWidth={3} />
            <circle cx={d * 120} cy={-692} r={6} fill={METAL_D} {...s} strokeWidth={3} />
            {frame(d * 120 - 80, -642, 160, 210, fc, "#D9CBA8", 16)}
            <rect x={d * 120 - 64} y={-626} width={128} height={178} fill="none" stroke={GOLD} strokeWidth={3} />
            {bust(d * 120, -548, 1.05, d > 0, d > 0 ? "#3A3A3A" : "#2A2E35")}
            <path d={`M ${d * 120 - 64} -580 L ${d * 120 + 64} -580`} stroke="#E8DCC0" strokeWidth={0} />
          </g>)}
          {/* sepia tint */}
          {rep([-1, 1], (d) => <rect x={d * 120 - 64} y={-626} width={128} height={178} fill="#B08A5A" opacity={0.18} />)}
        </g>
      );
    } },
  "tear-off-day-calendar": { d: "thick tear-off daily block calendar on a decorated board, big red date number, top page flapping (lịch bloc treo tường)", r: "noblock",
    g: { w: 240, h: 680 },
    b: (t, v) => {
      const flap = 6 + 6 * Math.sin(t * 2.2);
      return (
        <g>
          <path d="M 0 -690 L -60 -662 M 0 -690 L 60 -662" stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-690} r={6} fill={METAL_D} {...s} strokeWidth={3} />
          {Box(-100, -664, 200, 340, pick(v, [RED, "#C9874A", "#3D6B8F"]), { flat: true })}
          <rect x={-86} y={-650} width={172} height={110} fill={SKY} {...s} strokeWidth={4} />
          <path d="M -86 -560 L -40 -610 L -10 -580 L 30 -626 L 86 -560 L 86 -540 L -86 -540 Z" fill={LEAF} {...s} strokeWidth={4} />
          <circle cx={50} cy={-626} r={12} fill={YELLOW} {...s} strokeWidth={3} />
          <path d="M -86 -540 L 86 -540" stroke={GOLD} strokeWidth={6} />
          {/* the pad: stacked page edges */}
          {Box(-74, -524, 148, 186, WHITE, { flat: true, sw: 5 })}
          {rep(range(5), (i) => <path d={`M -70 ${-344 + i * -4} L 70 ${-344 + i * -4}`} stroke="#C9C3B6" strokeWidth={1.5} />)}
          <text x={0} y={-500} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={16} fill={INK}>THÁNG 12</text>
          <text x={0} y={-420} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={80} fill={RED}>{pick(v, ["15", "1", "23", "8"], 4)}</text>
          <text x={0} y={-392} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={16} fill={INK}>{pick(v, ["CHỦ NHẬT", "THỨ HAI", "THỨ BẢY"], 5)}</text>
          <text x={0} y={-362} textAnchor="middle" fontFamily="sans-serif" fontSize={13} fill="#6A6F76">âm lịch 24</text>
          {/* curling corner of the top page */}
          <path d={`M 74 -524 L 74 ${-524 + 40 + flap} Q ${60 - flap} ${-524 + 30} ${34 - flap} -524 Z`} fill="#F1ECE0" {...s} strokeWidth={3.5} />
        </g>
      );
    } },
  "pendulum-wall-clock": { d: "wooden wall clock with a glass case and a swinging brass pendulum (đồng hồ quả lắc treo tường)", r: "noblock",
    g: { w: 220, h: 740 },
    b: (t, v) => {
      const c = pick(v, WOODS, 2), a = 14 * Math.sin(t * Math.PI), mn = (t * 6 + 50) % 360;
      return (
        <g>
          {Shape("M -86 -380 L 86 -380 L 86 -556 Q 96 -600 80 -640 Q 60 -716 0 -720 Q -60 -716 -80 -640 Q -96 -600 -86 -556 Z", c, { hi: "M -70 -560 Q -80 -640 -40 -690" })}
          {Shape("M -30 -720 Q 0 -756 30 -720 Z", dk(c, 0.15), { sw: 5 })}
          <circle cx={0} cy={-626} r={64} fill={GOLD} {...s} strokeWidth={5} />
          <circle cx={0} cy={-626} r={52} fill={CREAM} {...s} strokeWidth={4} />
          {rep(range(12), (i) => { const q = (i / 12) * Math.PI * 2; return <path d={`M ${44 * Math.sin(q)} ${-626 - 44 * Math.cos(q)} L ${50 * Math.sin(q)} ${-626 - 50 * Math.cos(q)}`} stroke={INK} strokeWidth={i % 3 ? 2.5 : 5} />; })}
          <path d="M 0 -626 L -18 -650" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M 0 -626 L ${38 * Math.sin((mn * Math.PI) / 180)} ${-626 - 38 * Math.cos((mn * Math.PI) / 180)}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <circle cx={0} cy={-626} r={5} fill={INK} />
          {/* glass case + pendulum */}
          <rect x={-56} y={-552} width={112} height={150} rx={8} fill={dk(c, 0.45)} {...s} strokeWidth={5} />
          <g transform={`rotate(${a} 0 -548)`}>
            <path d="M 0 -548 L 0 -436" stroke={INK} strokeWidth={9} /><path d="M 0 -548 L 0 -436" stroke={GOLD} strokeWidth={4} />
            <circle cx={0} cy={-432} r={22} fill={GOLD} {...s} strokeWidth={4} /><circle cx={-6} cy={-438} r={6} fill={WHITE} opacity={0.7} />
          </g>
          <rect x={-56} y={-552} width={112} height={150} rx={8} fill={GLASS} opacity={0.18} />
          <path d="M -40 -470 L 0 -540 M -30 -430 L 20 -520" stroke={WHITE} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
          {Shape("M -40 -380 L 40 -380 L 0 -350 Z", dk(c, 0.15), { sw: 5 })}
        </g>
      );
    } },
  "carved-wood-sofa": { d: "carved dark-wood salon sofa with a medallion backrest and scroll arms (bộ salon gỗ / trường kỷ)", r: "seat seat_front chair pillow_left bg_furniture",
    g: { w: 600, h: 340, seat: 145 },
    b: (_t, v) => {
      const c = pick(v, WOODS, 3), cushion = pick(v, [RED, "#C9874A", "none"], 4);
      return (
        <g>
          {rep([-270, -210, 210, 270], (x) => Rod(x, -150, x * 1.02, 0, dk(c, 0.1), 16))}
          {Shape("M -280 -130 L 280 -130 L 280 -116 Q 210 -92 140 -112 Q 70 -92 0 -112 Q -70 -92 -140 -112 Q -210 -92 -280 -116 Z", dk(c, 0.1), { sw: 5 })}
          {rep([-270, 270], (x) => Rod(x, -150, x, -300, c, 18))}
          {Shape("M -290 -296 Q -284 -340 -236 -330 L 236 -330 Q 284 -340 290 -296 Q 250 -310 200 -302 L -200 -302 Q -250 -310 -290 -296 Z", lt(c, 0.06))}
          {Box(-256, -306, 512, 140, c, { grain: "v" })}
          {rep([-160, 0, 160], (x) => <g>
            <ellipse cx={x} cy={-236} rx={54} ry={44} fill={dk(c, 0.15)} {...s} strokeWidth={4} />
            <path d={`M ${x - 30} -236 q 15 -26 30 0 q 15 26 30 0 M ${x} -268 L ${x} -204`} {...thin} stroke={dk(c, 0.55)} strokeWidth={4} />
            <circle cx={x} cy={-236} r={8} fill={GOLD} {...s} strokeWidth={3} />
          </g>)}
          {rep([-1, 1], (d) => Shape(`M ${d * 300} -146 L ${d * 300} -220 Q ${d * 300} -256 ${d * 262} -250 Q ${d * 236} -240 ${d * 250} -224 L ${d * 256} -146 Z`, c, { sw: 6 }))}
          {Box(-292, -170, 584, 30, lt(c, 0.08), { grain: "h" })}
          {cushion !== "none" && <g>{Box(-250, -196, 500, 28, cushion, { rx: 12, sw: 5 })}{Stitch("M -236 -182 L 236 -182", lt(cushion, 0.5))}</g>}
        </g>
      );
    } },
  "salon-tea-table": { d: "low carved wooden salon table with a tea set, a red flowered thermos (phích) and a plate of candies (bàn uống trà)", r: "lowtable table_set",
    g: { w: 400, h: 290, seat: 140, front: true },
    b: () => <g />,
    f: (t, v) => {
      const c = pick(v, WOODS, 5);
      return (
        <g>
          {rep([-1, 1], (d) => Shape(`M ${d * 160} -128 Q ${d * 176} -70 ${d * 150} -30 Q ${d * 160} -8 ${d * 176} 0 L ${d * 146} 0 Q ${d * 128} -30 ${d * 140} -60 Q ${d * 150} -100 ${d * 136} -128 Z`, dk(c, 0.1), { sw: 5 }))}
          {Box(-150, -60, 300, 16, dk(c, 0.1), { sw: 5 })}
          {Shape("M -170 -128 L 170 -128 L 160 -110 Q 80 -96 0 -106 Q -80 -96 -160 -110 Z", c, { sw: 5 })}
          {Box(-190, -150, 380, 24, lt(c, 0.08), { grain: "h", rx: 6 })}
          {/* tea tray */}
          <ellipse cx={-60} cy={-152} rx={96} ry={10} fill={WOOD_L} {...s} strokeWidth={4} />
          {teapot(-90, -156, pick(v, ["#8E4A2A", "#3D6B8F", "#F4F1EA"], 6), 0.9)}
          {Steam(t, -38, -212, 0.5)}
          {rep([-30, -2, 26], (x) => cup(x, -156, WHITE, 0.85))}
          {/* thermos */}
          {Shape("M 98 -150 L 142 -150 L 142 -262 L 98 -262 Z", RED, { sw: 5, hi: "M 106 -160 L 106 -250" })}
          <circle cx={120} cy={-206} r={12} fill={YELLOW} {...s} strokeWidth={3} /><circle cx={120} cy={-206} r={4} fill={RED} />
          {Box(94, -282, 52, 22, METAL, { rx: 6, sw: 4 })}
          {Box(104, -296, 32, 16, CREAM, { rx: 5, sw: 4 })}
          <path d="M 142 -250 q 20 10 0 70" fill="none" stroke={INK} strokeWidth={5} />
          {/* candy plate */}
          <ellipse cx={58} cy={-156} rx={30} ry={7} fill={WHITE} {...s} strokeWidth={3} />
          {rep([46, 58, 70], (x, i) => <circle cx={x} cy={-164 - (i % 2) * 5} r={7} fill={pick(i, [RED, YELLOW, "#5FA34A"])} stroke={INK} strokeWidth={2} />)}
        </g>
      );
    } },
  "crt-tv-cabinet": { d: "old boxy CRT television with rabbit-ear antenna on a wooden cabinet with a lace runner, screen flickering (tivi đời cũ)", r: "beside bg_furniture",
    g: { w: 380, h: 540 },
    b: (t, v, night) => {
      const c = pick(v, WOODS, 6), body = pick(v, ["#3A3A3A", "#CFC6B0", "#5A3A2A"], 7);
      const fl = 0.75 + 0.15 * Math.sin(t * 17) + 0.1 * Math.sin(t * 5.3), scr = night ? "#8FC6FF" : "#6E9CC4";
      return (
        <g>
          {night && Glow(-20, -320, 260, "#8FC6FF", 0.9 * fl)}
          {rep([-160, 160], (x) => Box(x - 12, -26, 24, 26, dk(c, 0.3), { sw: 5 }))}
          {Box(-180, -220, 360, 196, c, { grain: "v" })}
          {Box(-164, -200, 160, 160, lt(c, 0.06), { sw: 5, grain: "v" })}
          {Box(4, -200, 160, 160, lt(c, 0.06), { sw: 5, grain: "v" })}
          {rep([-20, 20], (x) => <circle cx={x} cy={-120} r={7} fill={GOLD} {...s} strokeWidth={3} />)}
          {Box(-190, -234, 380, 16, lt(c, 0.12), { sw: 5 })}
          {/* lace runner */}
          <path d={`M -150 -240 L 150 -240 L 150 -206 ${range(10).map((i) => `Q ${145 - i * 30 - 15} -192 ${145 - (i + 1) * 30} -206`).join(" ")} L -150 -240 Z`} fill={WHITE} {...s} strokeWidth={3.5} />
          {/* antenna */}
          {rep([[-80, -520], [70, -530]] as const, ([x, y]) => <g><path d={`M 0 -440 L ${x} ${y}`} stroke={INK} strokeWidth={7} /><path d={`M 0 -440 L ${x} ${y}`} stroke={METAL} strokeWidth={3} />
            <circle cx={x} cy={y} r={6} fill={METAL} {...s} strokeWidth={3} /></g>)}
          {Shape("M -20 -440 Q 0 -456 20 -440 Z", DARK, { sw: 4 })}
          {/* TV body */}
          {Box(-140, -440, 280, 200, body, { rx: 18 })}
          {Box(-110, -252, 220, 14, dk(body, 0.2), { sw: 4 })}
          <path d="M -120 -418 Q -42 -426 36 -418 Q 44 -346 36 -274 Q -42 -266 -120 -274 Q -128 -346 -120 -418 Z" fill={DARK} {...s} strokeWidth={5} />
          <path d="M -110 -408 Q -42 -414 26 -408 Q 32 -346 26 -284 Q -42 -278 -110 -284 Q -116 -346 -110 -408 Z" fill={scr} opacity={fl} />
          {rep(range(9), (i) => <path d={`M -108 ${-400 + i * 14} L 24 ${-400 + i * 14}`} stroke={WHITE} strokeWidth={2} opacity={0.12 + 0.1 * Math.sin(t * 9 + i)} />)}
          <path d="M -96 -300 L -60 -340 L -30 -316 L 0 -350 L 20 -300 Z" fill={dk(scr, 0.25)} opacity={0.6} />
          {Glint(-100, -340, 0.8)}
          {rep([-394, -360], (y) => <circle cx={84} cy={y} r={13} fill={METAL} {...s} strokeWidth={4} />)}
          {rep(range(5), (i) => <path d={`M 64 ${-322 + i * 12} L 108 ${-322 + i * 12}`} stroke={INK} strokeWidth={3} />)}
          <circle cx={104} cy={-264} r={4} fill={night || Math.sin(t * 3) > 0 ? "#FF4A3A" : "#7A2A2A"} />
        </g>
      );
    } },
  "rattan-armchair": { d: "woven rattan armchair with a round fan back and a seat cushion (ghế mây)", r: "seat seat_front chair",
    g: { w: 320, h: 430, seat: 140 },
    b: (_t, v) => {
      const c = "#D8B26A", cu = pick(v, FABRIC, 8);
      return (
        <g>
          {rep([-110, 110], (x) => <g>{Rod(x, -130, x * 1.12, 0, dk(c, 0.15), 14)}</g>)}
          <path d="M -124 -40 Q 0 -10 124 -40" fill="none" stroke={INK} strokeWidth={20} /><path d="M -124 -40 Q 0 -10 124 -40" fill="none" stroke={dk(c, 0.1)} strokeWidth={8} />
          {Shape("M -120 -150 Q -170 -300 -120 -380 Q 0 -460 120 -380 Q 170 -300 120 -150 Z", c, { hi: "M -120 -200 Q -150 -300 -100 -370" })}
          {rep(range(5), (i) => <path d={`M ${-100 + i * 6} -170 Q ${-140 + i * 18} -330 0 ${-400 + i * 40} Q ${140 - i * 18} -330 ${100 - i * 6} -170`} fill="none" stroke={dk(c, 0.3)} strokeWidth={3.5} opacity={0.7} />)}
          {rep(range(7), (i) => <path d={`M 0 -180 L ${-110 + i * 36} ${-370 + Math.abs(i - 3) * 30}`} stroke={dk(c, 0.3)} strokeWidth={3} opacity={0.6} />)}
          {rep([-1, 1], (d) => <path d={`M ${d * 120} -150 Q ${d * 165} -200 ${d * 140} -250`} fill="none" stroke={INK} strokeWidth={28} strokeLinecap="round" />)}
          {rep([-1, 1], (d) => <path d={`M ${d * 120} -150 Q ${d * 165} -200 ${d * 140} -250`} fill="none" stroke={c} strokeWidth={14} strokeLinecap="round" />)}
          {Shape("M -140 -130 Q 0 -112 140 -130 L 130 -160 Q 0 -176 -130 -160 Z", dk(c, 0.08))}
          {Shape("M -120 -150 Q 0 -134 120 -150 Q 124 -178 100 -184 Q 0 -196 -100 -184 Q -124 -178 -120 -150 Z", cu, { sw: 5 })}
          {Stitch("M -96 -164 Q 0 -176 96 -164", lt(cu, 0.5))}
        </g>
      );
    } },
  "barred-window": { d: "old house window with decorative iron bars and open green wooden louvre shutters; moon and stars at night (cửa sổ song sắt)", r: "noblock",
    g: { w: 470, h: 680 },
    b: (t, v, night) => {
      const sh = pick(v, ["#4F8A6A", "#3D6B8F", "#8E5B32"], 9);
      return (
        <g>
          <rect x={-110} y={-640} width={220} height={340} fill={night ? NIGHT_SKY : SKY} />
          {night ? <g>{rep([[-70, -600], [40, -560], [-30, -480], [70, -420], [-80, -380]] as const, ([x, y], i) => <circle cx={x} cy={y} r={3.5} fill="#FFF6D0" opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />)}
            <circle cx={50} cy={-600} r={24} fill="#FFF3C8" /><circle cx={60} cy={-606} r={20} fill={NIGHT_SKY} /></g>
            : <g><path d="M -80 -560 q 10 -24 34 -14 q 14 -20 34 -4 q 20 0 16 18 Z" fill={WHITE} opacity={0.9} />
              <path d="M -110 -330 Q -60 -380 -10 -350 Q 40 -390 110 -340 L 110 -300 L -110 -300 Z" fill={LEAF} opacity={0.7} /></g>}
          {rep(range(6), (i) => <path d={`M ${-90 + i * 36} -640 L ${-90 + i * 36} -300`} stroke={INK} strokeWidth={9} />)}
          {rep(range(6), (i) => <path d={`M ${-90 + i * 36} -640 L ${-90 + i * 36} -300`} stroke="#5A6270" strokeWidth={4} />)}
          {rep([-520, -420], (y) => <g><path d={`M -110 ${y} L 110 ${y}`} stroke={INK} strokeWidth={9} /><path d={`M -110 ${y} L 110 ${y}`} stroke="#5A6270" strokeWidth={4} /></g>)}
          {rep(range(5), (i) => <circle cx={-72 + i * 36} cy={-470} r={14} fill="none" stroke={INK} strokeWidth={5} />)}
          <rect x={-110} y={-640} width={220} height={340} fill="none" stroke={INK} strokeWidth={6} />
          <rect x={-124} y={-654} width={248} height={368} fill="none" stroke={INK} strokeWidth={20} /><rect x={-124} y={-654} width={248} height={368} fill="none" stroke={WOOD} strokeWidth={10} />
          {rep([-1, 1], (d) => <g>
            {Box(d > 0 ? 130 : -230, -650, 100, 360, sh, { sw: 6 })}
            {rep(range(10), (i) => <path d={`M ${d > 0 ? 142 : -218} ${-626 + i * 32} L ${d > 0 ? 218 : -142} ${-618 + i * 32}`} stroke={dk(sh, 0.3)} strokeWidth={5} />)}
          </g>)}
          {Box(-150, -290, 300, 22, lt(WOOD, 0.1), { sw: 6 })}
        </g>
      );
    } },
  "rice-bin": { d: "wooden rice bin with the lid propped open, full of rice, a condensed-milk can as the scoop (thùng gạo)", r: "",
    g: { w: 220, h: 250 },
    b: (_t, v) => {
      const c = pick(v, ["#9A6A3C", "#3D6B8F", "#C8352E"], 10);
      return (
        <g>
          {Shape("M -96 -170 L 96 -170 L 110 -236 L -82 -236 Z", lt(c, 0.06), { sw: 6 })}
          {Box(-96, -176, 192, 176, c, { grain: c === "#9A6A3C" ? "h" : undefined })}
          <path d="M -86 -172 Q -40 -200 0 -196 Q 40 -204 86 -172 Z" fill="#F6F1E2" {...s} strokeWidth={4} />
          {rep(range(8), (i) => <ellipse cx={-60 + i * 17} cy={-182 - (i % 3) * 4} rx={3} ry={2} fill="#D8D0B8" />)}
          <g transform="rotate(-18 30 -190)">{Box(14, -236, 40, 56, METAL, { rx: 4, sw: 4 })}<rect x={14} y={-222} width={40} height={22} fill="#3D6B8F" stroke={INK} strokeWidth={3} /></g>
          <text x={0} y={-70} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={34} fill={WHITE} stroke={INK} strokeWidth={1.5}>GẠO</text>
        </g>
      );
    } },
  "mini-gas-stove-pot": { d: "portable single-burner gas stove (bếp ga mini) with a blue flame and a pot bubbling and steaming on top", r: "beside",
    g: { w: 260, h: 340 },
    b: (t, v) => {
      const pc = pick(v, [METAL, "#C8352E", "#E8B04A"], 11), lid = 2 * Math.abs(Math.sin(t * 7));
      return (
        <g>
          {Box(-120, -70, 240, 70, "#3A3F47", { rx: 10 })}
          {Box(-110, -60, 80, 50, "#5A6270", { rx: 6, sw: 4 })}
          <circle cx={70} cy={-36} r={18} fill={METAL} {...s} strokeWidth={4} /><path d="M 70 -50 L 70 -22" stroke={INK} strokeWidth={5} />
          {rep(range(7), (i) => { const x = -60 + i * 20, h = 18 + 6 * Math.sin(t * 15 + i * 1.7);
            return <path d={`M ${x - 6} -76 Q ${x} ${-76 - h} ${x + 6} -76 Z`} fill="#3D8BFF" stroke="#1A4A9A" strokeWidth={2} opacity={0.9} />; })}
          {rep([-90, 90], (x) => <path d={`M ${x} -70 L ${x * 0.9} -84`} stroke={INK} strokeWidth={6} />)}
          {Shape("M -92 -84 L 92 -84 L 92 -186 L -92 -186 Z", pc, { hi: "M -80 -96 L -80 -176" })}
          {rep([-1, 1], (d) => <path d={`M ${d * 92} -170 L ${d * 116} -170`} stroke={INK} strokeWidth={12} strokeLinecap="round" />)}
          <g transform={`translate(0 ${-lid})`}>
            <path d="M -98 -186 Q 0 -222 98 -186 Z" fill={lt(pc, 0.15)} {...s} strokeWidth={5} />
            <circle cx={0} cy={-210} r={9} fill={DARK} {...s} strokeWidth={3} />
          </g>
          {Steam(t, -40, -206, 0.8)}{Steam(t + 1, 50, -200, 0.7)}
        </g>
      );
    } },
  "electric-rice-cooker": { d: "white flowered electric rice cooker with its orange 'cook' light on and steam puffing from the vent (nồi cơm điện)", r: "",
    g: { w: 180, h: 260 },
    b: (t, v, night) => {
      const c = pick(v, [WHITE, "#F2D6DC", "#DDEBF2"], 12);
      return (
        <g>
          {night && Glow(40, -50, 50, "#FFA43A", 0.9)}
          {Shape("M -76 -10 Q -84 -60 -78 -110 L 78 -110 Q 84 -60 76 -10 Q 0 4 -76 -10 Z", c, { hi: "M -66 -24 Q -72 -60 -68 -100" })}
          {rep([[-40, -60], [-14, -76], [10, -50]] as const, ([x, y]) => <g>{rep(range(5), (i) => { const q = (i / 5) * Math.PI * 2; return <ellipse cx={x + 9 * Math.cos(q)} cy={y + 9 * Math.sin(q)} rx={6} ry={6} fill={PINK_L} />; })}<circle cx={x} cy={y} r={4} fill={YELLOW} /></g>)}
          {Box(22, -64, 50, 30, "#E8E2D6", { rx: 6, sw: 4 })}
          <circle cx={36} cy={-50} r={5} fill={Math.sin(t * 2) > -0.6 ? "#FF8A2B" : "#9A5A2A"} stroke={INK} strokeWidth={2} />
          <circle cx={56} cy={-50} r={5} fill="#5A6270" stroke={INK} strokeWidth={2} />
          {Shape("M -82 -108 Q -80 -160 0 -164 Q 80 -160 82 -108 Z", lt(c, 0.1), { sw: 6 })}
          {Box(-22, -182, 44, 18, "#9AA0A6", { rx: 8, sw: 4 })}
          <circle cx={46} cy={-148} r={7} fill={METAL_D} {...s} strokeWidth={3} />
          {Steam(t, 46, -156, 0.6)}
          {rep([-1, 1], (d) => <path d={`M ${d * 78} -110 L ${d * 92} -104`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
        </g>
      );
    } },
  "herbal-wine-jar": { d: "big glass jar of home-made herbal rice wine with ginseng roots inside, a little tap and a red cloth on the lid (bình rượu ngâm)", r: "",
    g: { w: 200, h: 320 },
    b: (t) => (
      <g>
        {Shape("M -70 -250 L 70 -250 Q 92 -210 88 -120 L 84 -14 Q 0 4 -84 -14 L -88 -120 Q -92 -210 -70 -250 Z", "#E0F0F4")}
        <path d="M -82 -190 Q 0 -180 82 -190 L 84 -14 Q 0 4 -84 -14 Z" fill="#D9A24A" opacity={0.75} />
        <path d={`M -80 -190 Q -40 ${-186 + 3 * Math.sin(t * 1.5)} 0 -190 Q 40 ${-194 - 3 * Math.sin(t * 1.5)} 80 -190`} fill="none" stroke={lt("#D9A24A", 0.4)} strokeWidth={4} />
        {rep([[-30, -60, -20], [20, -90, 15], [0, -40, 5]] as const, ([x, y, a]) => <g transform={`rotate(${a} ${x} ${y})`}>
          <path d={`M ${x} ${y - 70} Q ${x + 10} ${y - 30} ${x - 4} ${y} Q ${x - 20} ${y + 20} ${x - 30} ${y + 30} M ${x - 2} ${y - 10} Q ${x + 20} ${y + 10} ${x + 26} ${y + 30}`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <path d={`M ${x} ${y - 70} Q ${x + 10} ${y - 30} ${x - 4} ${y} Q ${x - 20} ${y + 20} ${x - 30} ${y + 30} M ${x - 2} ${y - 10} Q ${x + 20} ${y + 10} ${x + 26} ${y + 30}`} fill="none" stroke="#E8C89A" strokeWidth={6} strokeLinecap="round" /></g>)}
        {rep(range(4), (i) => { const p = (t * 0.3 + i / 4) % 1; return <circle cx={-50 + i * 30} cy={-30 - p * 150} r={3 + i % 2} fill={WHITE} opacity={0.6 * (1 - p)} />; })}
        <path d="M -70 -250 Q -92 -210 -88 -120 L -84 -14 Q 0 4 84 -14 L 88 -120 Q 92 -210 70 -250 Z" fill="none" {...s} />
        <path d="M -60 -220 L -66 -60" stroke={WHITE} strokeWidth={8} strokeLinecap="round" opacity={0.6} />
        {Box(-74, -270, 148, 24, "#C8A060", { rx: 6, sw: 5 })}
        <path d="M -78 -270 Q -60 -300 0 -296 Q 60 -300 78 -270 L 84 -236 L 60 -250 L 40 -232 L 10 -250 L -20 -234 L -50 -250 L -84 -236 Z" fill={RED} {...s} strokeWidth={5} />
        <path d="M -78 -262 L 78 -262" stroke={GOLD} strokeWidth={5} />
        {Box(82, -60, 26, 16, METAL, { rx: 4, sw: 4 })}<rect x={100} y={-70} width={10} height={16} fill={RED} {...s} strokeWidth={3} />
      </g>
    ) },
  // ── modern apartment ────────────────────────────────────────────────────────────────────────────────────────────────────
  "cushion-sofa": { d: "modern two-seat fabric sofa with throw pillows and a knitted blanket over one arm", r: "seat seat_front chair pillow_left bg_furniture",
    g: { w: 520, h: 290, seat: 135 },
    b: (_t, v) => {
      const c = pick(v, FABRIC, 13), p1 = pick(v, [YELLOW, "#F07A8C", CREAM], 14), p2 = pick(v, [CREAM, "#3D6B8F", "#E8893A"], 15);
      return (
        <g>
          {rep([-210, 210], (x) => <path d={`M ${x} -30 L ${x * 1.04} 0`} stroke={INK} strokeWidth={18} strokeLinecap="round" />)}
          {rep([-210, 210], (x) => <path d={`M ${x} -30 L ${x * 1.04} 0`} stroke={WOOD_L} strokeWidth={8} strokeLinecap="round" />)}
          {Box(-220, -270, 440, 170, c, { rx: 34 })}
          {Box(-230, -110, 460, 82, dk(c, 0.08), { rx: 20 })}
          {rep([-1, 1], (d) => Box(d > 0 ? 196 : -256, -200, 60, 172, c, { rx: 26 }))}
          {rep([-104, 104], (x) => <g>{Box(x - 100, -146, 200, 52, lt(c, 0.1), { rx: 18, sw: 5 })}{Stitch(`M ${x - 88} -126 L ${x + 88} -126`, lt(c, 0.5))}</g>)}
          <g transform="rotate(-12 -150 -170)">{Box(-200, -220, 100, 90, p1, { rx: 22, sw: 5 })}</g>
          <g transform="rotate(10 140 -170)">{Box(100, -216, 90, 84, p2, { rx: 20, sw: 5 })}{rep([0, 1, 2], (i) => <path d={`M ${112 + i * 28} -204 L ${112 + i * 28} -146`} stroke={dk(p2, 0.2)} strokeWidth={6} />)}</g>
          {Shape("M 196 -200 L 256 -200 Q 262 -150 250 -70 L 214 -60 Q 200 -130 196 -200 Z", "#E8DCC0", { sw: 5 })}
          {rep([0, 1, 2], (i) => <path d={`M ${210 + i * 4} ${-180 + i * 40} L ${250 - i * 2} ${-176 + i * 40}`} stroke="#C8352E" strokeWidth={6} />)}
        </g>
      );
    } },
  "glass-coffee-table": { d: "modern glass coffee table on metal legs with a fruit bowl, a TV remote and a mug, magazines on the shelf below", r: "lowtable table_set",
    g: { w: 400, h: 220, seat: 130, front: true },
    b: () => <g />,
    f: (_t, v) => (
      <g>
        {rep([-170, 170], (x) => Rod(x, -122, x, 0, METAL_D, 10))}
        {Box(-170, -52, 340, 14, pick(v, [WOOD_L, WHITE, DARK], 16), { sw: 5 })}
        {rep([[-120, "#C8352E"], [-70, "#3D6B8F"]] as const, ([x, c], i) => <g transform={`rotate(${i ? 4 : -3} ${x} -56)`}>{Box(x - 40, -64, 80, 12, c, { sw: 3 })}</g>)}
        <rect x={-190} y={-136} width={380} height={16} rx={6} fill={GLASS} opacity={0.85} {...s} strokeWidth={5} />
        <path d="M -170 -130 L -60 -130" stroke={WHITE} strokeWidth={4} opacity={0.8} />
        {Shape("M -50 -136 L 50 -136 Q 58 -160 70 -170 L -70 -170 Q -58 -160 -50 -136 Z", WHITE, { sw: 5 })}
        {rep([[-36, -180, "#E8893A"], [0, -186, "#D8402F"], [34, -180, "#9CC24A"], [-14, -200, "#F2C94C"], [18, -200, "#7A4E8C"]] as const, ([x, y, c]) => <circle cx={x} cy={y} r={18} fill={c} {...s} strokeWidth={3.5} />)}
        <g transform="rotate(-8 -130 -140)">{Box(-160, -146, 70, 14, DARK, { rx: 6, sw: 3 })}<circle cx={-148} cy={-139} r={3} fill={RED} /></g>
        {Box(100, -186, 40, 50, pick(v, [WHITE, YELLOW, "#3D6B8F"], 17), { rx: 6, sw: 4 })}
        <path d="M 140 -176 q 18 6 0 28" fill="none" stroke={INK} strokeWidth={5} />
      </g>
    ) },
  "magnet-fridge": { d: "tall two-door fridge covered in magnets, a child's drawing and sticky notes", r: "beside bg_furniture",
    g: { w: 230, h: 540 },
    b: (_t, v) => {
      const c = pick(v, ["#E8ECEF", "#B9C2CB", "#9FD0C8"], 18);
      return (
        <g>
          {Box(-110, -536, 220, 520, c, { rx: 22 })}
          <path d="M -110 -380 L 110 -380" stroke={INK} strokeWidth={6} />
          {rep([-456, -250], (y) => Rod(84, y - 46, 84, y + 46, METAL_D, 10))}
          {rep([-100, 100], (x) => <rect x={x - 12} y={-18} width={24} height={18} fill={DARK} />)}
          {/* drawing */}
          <g transform="rotate(-6 -30 -300)">{Box(-82, -350, 104, 82, WHITE, { flat: true, sw: 4 })}
            <circle cx={-56} cy={-326} r={12} fill={YELLOW} stroke="#E8893A" strokeWidth={3} />
            <path d="M -30 -284 L -30 -306 L -10 -322 L 10 -306 L 10 -284 Z" fill="none" stroke={RED} strokeWidth={4} />
            <path d="M -76 -280 L 16 -280" stroke={LEAF} strokeWidth={4} /><circle cx={-30} cy={-346} r={6} fill={RED} {...s} strokeWidth={2} /></g>
          {/* notes + magnets */}
          {rep([[-70, -200, YELLOW, 5], [-6, -220, "#F7C8D8", -4], [-60, -470, "#BFE3F0", 3]] as const, ([x, y, col, a]) => <g transform={`rotate(${a} ${x} ${y})`}>{Box(x - 26, y - 26, 52, 52, col, { flat: true, sw: 3 })}
            <path d={`M ${x - 16} ${y - 6} L ${x + 16} ${y - 6} M ${x - 16} ${y + 8} L ${x + 8} ${y + 8}`} stroke="#6A6F76" strokeWidth={3} /></g>)}
          {rep([[40, -480, RED], [-10, -440, "#3D6B8F"], [30, -150, "#5FA34A"], [-80, -120, "#E8893A"]] as const, ([x, y, col], i) =>
            i % 2 ? <path d={`M ${x} ${y + 10} l -12 -12 a 7 7 0 0 1 12 -8 a 7 7 0 0 1 12 8 Z`} fill={col} {...s} strokeWidth={3} /> : <circle cx={x} cy={y} r={10} fill={col} {...s} strokeWidth={3} />)}
          {Glint(-90, -420, 0.8)}
        </g>
      );
    } },
  "sink-dish-rack": { d: "kitchen sink counter with a gooseneck tap dripping, a dish rack of plates and cups, dish soap and sponge (bồn rửa bát)", r: "counter seat table_set",
    g: { w: 560, h: 440, seat: 270, front: true },
    b: () => (
      <g>
        {Box(-270, -440, 540, 160, "#EEF2F2", { flat: true })}
        {rep(range(3), (i) => <path d={`M -270 ${-400 + i * 40} L 270 ${-400 + i * 40}`} stroke="#B9C2CB" strokeWidth={3} />)}
        {rep(range(13), (i) => <path d={`M ${-270 + (i + 1) * 40} -440 L ${-270 + (i + 1) * 40} -280`} stroke="#B9C2CB" strokeWidth={3} />)}
      </g>
    ),
    f: (t, v) => {
      const c = pick(v, ["#F4F1EA", "#5E7FA8", "#8E5B32"], 19), p = (t * 1.2) % 1;
      return (
        <g>
          {Box(-260, -262, 520, 252, c, { grain: c === "#8E5B32" ? "v" : undefined })}
          {rep([-130, 0, 130], (x, i) => <g>{Box(x - 124 + (i === 0 ? 2 : 0), -240, 120 + (i === 1 ? 0 : 0), 210, lt(c, 0.06), { sw: 4 })}</g>)}
          {rep([-130, 130], (x) => <path d={`M ${x - 20} -220 L ${x + 20} -220`} stroke={METAL_D} strokeWidth={7} strokeLinecap="round" />)}
          <rect x={-260} y={-14} width={520} height={14} fill={DARK} />
          {Box(-276, -286, 552, 26, "#D9D4CC", { rx: 4 })}
          <path d="M -190 -284 L -10 -284" stroke={METAL_D} strokeWidth={8} strokeLinecap="round" />
          {/* tap */}
          <path d="M -100 -286 L -100 -370 Q -100 -400 -70 -400 Q -40 -400 -40 -370 L -40 -350" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M -100 -286 L -100 -370 Q -100 -400 -70 -400 Q -40 -400 -40 -370 L -40 -350" fill="none" stroke={METAL} strokeWidth={10} strokeLinecap="round" />
          <path d="M -124 -320 L -110 -320" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <ellipse cx={-40} cy={-340 + p * 50} rx={4} ry={7} fill="#9FD3EC" stroke={INK} strokeWidth={2} opacity={1 - p * 0.6} />
          {/* soap + sponge */}
          {Shape("M -230 -286 L -196 -286 L -198 -344 Q -213 -356 -228 -344 Z", "#5FC08A", { sw: 4 })}<rect x={-218} y={-366} width={8} height={14} fill={WHITE} {...s} strokeWidth={3} />
          {Box(-180, -304, 50, 18, YELLOW, { rx: 4, sw: 3 })}<rect x={-180} y={-304} width={50} height={6} fill={LEAF_D} />
          {/* dish rack */}
          {rep(range(5), (i) => <ellipse cx={60 + i * 26} cy={-342} rx={10} ry={52} fill={pick(i, [WHITE, "#BFE3F0", "#F4F1EA"])} {...s} strokeWidth={4} />)}
          {rep([200, 230], (x) => cup(x, -300, pick(x, [RED, "#3D6B8F", WHITE]), 1.4))}
          <path d="M 40 -286 L 40 -330 M 250 -286 L 250 -330 M 40 -300 L 250 -300 M 40 -330 L 250 -330" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M 40 -300 L 250 -300 M 40 -330 L 250 -330" stroke={METAL} strokeWidth={3} />
        </g>
      );
    } },
  "kitchen-wall-cupboards": { d: "upper kitchen wall cupboards with a range hood light between them and ladles hanging from a rail (tủ bếp treo tường)", r: "noblock",
    g: { w: 640, h: 780 },
    b: (t, v, night) => {
      const c = pick(v, ["#F4F1EA", "#8E5B32", "#7C9A6A"], 20);
      return (
        <g>
          {night && Glow(0, -560, 170, "#FFE29A", 1)}
          {rep([-1, 1], (d) => <g>{rep([0, 1], (i) => Box(d > 0 ? 100 + i * 106 : -312 + i * 106, -770, 106, 220, c, { sw: 6, grain: c === "#8E5B32" ? "v" : undefined }))}
            {rep([0, 1], (i) => <path d={`M ${d > 0 ? 116 + i * 106 + (i ? 74 : 0) : -296 + i * 106 + (i ? 74 : 0)} -600 L ${d > 0 ? 116 + i * 106 + (i ? 74 : 0) : -296 + i * 106 + (i ? 74 : 0)} -570`} stroke={METAL_D} strokeWidth={6} strokeLinecap="round" />)}</g>)}
          {Box(-50, -770, 100, 150, METAL, { sw: 6 })}
          {Shape("M -100 -620 L 100 -620 L 120 -570 L -120 -570 Z", METAL, { hi: "M -94 -610 L 94 -610" })}
          <rect x={-70} y={-574} width={140} height={6} fill={night ? "#FFF3B0" : "#DDE6EC"} stroke={INK} strokeWidth={2} />
          {Rod(-260, -510, 260, -510, METAL_D, 8)}
          {rep([[-200, 110, "ladle"], [-130, 90, "spat"], [-60, 120, "ladle"], [140, 90, "whisk"], [210, 100, "spat"]] as const, ([x, len, k], i) =>
            <g transform={`rotate(${sway(t, 2, i)} ${x} -510)`}>
              <path d={`M ${x} -510 L ${x} ${-510 + len}`} stroke={INK} strokeWidth={10} strokeLinecap="round" /><path d={`M ${x} -510 L ${x} ${-510 + len}`} stroke={k === "spat" ? WOOD : METAL} strokeWidth={4} strokeLinecap="round" />
              {k === "ladle" ? <ellipse cx={x} cy={-510 + len + 14} rx={20} ry={14} fill={METAL} {...s} strokeWidth={4} />
                : k === "spat" ? <rect x={x - 14} y={-510 + len} width={28} height={36} rx={6} fill={WOOD_L} {...s} strokeWidth={4} />
                : <ellipse cx={x} cy={-510 + len + 20} rx={14} ry={26} fill="none" {...s} strokeWidth={4} />}
            </g>)}
        </g>
      );
    } },
  "front-load-washer": { d: "front-loading washing machine with clothes tumbling in the drum and a glowing display (máy giặt cửa trước)", r: "beside",
    g: { w: 210, h: 280, seat: 260 },
    b: (t, v, night) => {
      const c = pick(v, [WHITE, "#B9C2CB", "#E8ECEF"], 21), rot = (t * 160) % 360;
      return (
        <g>
          {Box(-100, -262, 200, 252, c, { rx: 14 })}
          {rep([-80, 80], (x) => <rect x={x - 10} y={-12} width={20} height={12} fill={DARK} />)}
          <path d="M -100 -212 L 100 -212" stroke={INK} strokeWidth={4} />
          {Box(-88, -252, 40, 28, "#E8E2D6", { rx: 4, sw: 3 })}
          <rect x={-10} y={-248} width={50} height={22} rx={4} fill={night ? "#7CFFB0" : "#2A4A3A"} stroke={INK} strokeWidth={3} />
          <text x={15} y={-231} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={14} fill={night ? "#0A3A1A" : "#7CFF8A"}>0:42</text>
          <circle cx={70} cy={-238} r={14} fill={METAL} {...s} strokeWidth={4} />
          <circle cx={0} cy={-116} r={70} fill={METAL} {...s} strokeWidth={6} />
          <circle cx={0} cy={-116} r={54} fill="#9FC6DA" {...s} strokeWidth={4} />
          <g transform={`rotate(${rot} 0 -116)`}>
            {rep([[0, 30, "#C8352E"], [26, -16, "#3D6B8F"], [-26, -12, YELLOW]] as const, ([x, y, col]) => <ellipse cx={x} cy={-116 + y} rx={18} ry={11} fill={col} stroke={INK} strokeWidth={3} />)}
          </g>
          <path d={`M -50 ${-96 + 3 * Math.sin(t * 6)} Q 0 ${-104 - 3 * Math.sin(t * 6)} 50 ${-96 + 3 * Math.sin(t * 6)} L 50 -70 L -50 -70 Z`} fill="#7FC0E0" opacity={0.5} />
          <path d="M -30 -150 L -10 -170" stroke={WHITE} strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        </g>
      );
    } },
  "shower-stall": { d: "tiled shower corner with a rain shower head pouring water and a half-drawn shower curtain", r: "",
    g: { w: 340, h: 700 },
    b: (t, v) => {
      const cc = pick(v, ["#5EB3C8", "#F07A8C", "#F2C94C"], 22);
      return (
        <g>
          {Box(-160, -650, 320, 640, "#DDEFF3", { flat: true })}
          {rep(range(15), (i) => <path d={`M -160 ${-610 + i * 40} L 160 ${-610 + i * 40}`} stroke="#A9CCD6" strokeWidth={3} />)}
          {rep(range(7), (i) => <path d={`M ${-120 + i * 40} -650 L ${-120 + i * 40} -10`} stroke="#A9CCD6" strokeWidth={3} />)}
          {Box(-170, -24, 340, 24, WHITE, { rx: 6 })}
          {Rod(-100, -300, -100, -560, METAL, 10)}
          <path d="M -100 -560 Q -100 -590 -60 -590 L -20 -590" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M -100 -560 Q -100 -590 -60 -590 L -20 -590" fill="none" stroke={METAL} strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={-20} cy={-574} rx={46} ry={14} fill={METAL} {...s} strokeWidth={5} />
          {Box(-120, -340, 40, 26, METAL_D, { rx: 8, sw: 4 })}
          {rep(range(12), (i) => { const p = (t * 1.8 + hash(3, i)) % 1, x = -56 + (i % 6) * 14 + p * (i % 6 - 2.5) * 6;
            return <path d={`M ${x} ${-560 + p * 520} l 0 22`} stroke="#7FC0E0" strokeWidth={4} strokeLinecap="round" opacity={0.9 - 0.4 * p} />; })}
          {Rod(-170, -630, 170, -630, METAL, 8)}
          <path d={`M 40 -630 L 160 -630 L 160 -40 ${range(6).map((i) => `Q ${150 - i * 20} ${-28 - 6 * Math.sin(t * 1.4 + i)} ${140 - i * 20} -40`).join(" ")} Q 48 -300 40 -630 Z`} fill={cc} {...s} strokeWidth={6} />
          {rep(range(4), (i) => <path d={`M ${60 + i * 26} -620 Q ${58 + i * 26} -340 ${56 + i * 22} -50`} fill="none" stroke={dk(cc, 0.25)} strokeWidth={4} />)}
          {rep(range(6), (i) => <circle cx={40 + i * 24} cy={-630} r={7} fill="none" stroke={INK} strokeWidth={4} />)}
        </g>
      );
    } },
  "study-desk-lamp": { d: "student's study desk with a drawer unit, stacked books, a pencil cup and a bendy desk lamp that glows at night (bàn học)", r: "table seat table_set",
    g: { w: 440, h: 500, seat: 220, front: true },
    b: () => <g />,
    f: (_t, v, night) => {
      const c = pick(v, [WOOD_L, WHITE, "#9FC0D8"], 23), lc = pick(v, [YELLOW, "#3D6B8F", "#F07A8C"], 24);
      return (
        <g>
          {night && <path d="M 92 -410 L -40 -234 L 170 -234 Z" fill="#FFE9A8" opacity={0.25} />}
          {night && Glow(96, -410, 150, "#FFE29A", 1.1)}
          {Box(-200, -210, 140, 200, dk(c, 0.05), { sw: 6 })}
          {rep([-180, -116, -52], (y) => <g><path d={`M -200 ${y + 64} L -60 ${y + 64}`} stroke={INK} strokeWidth={4} /><path d={`M -146 ${y + 30} L -114 ${y + 30}`} stroke={METAL_D} strokeWidth={7} strokeLinecap="round" /></g>)}
          {Rod(190, -210, 190, 0, dk(c, 0.2), 14)}
          <rect x={-200} y={-10} width={400} height={10} fill={DARK} opacity={0} />
          {Box(-214, -234, 428, 26, c, { rx: 5, grain: c === WOOD_L ? "h" : undefined })}
          {/* books */}
          {rep([[-196, -258, "#C8352E", 120], [-190, -282, "#3D6B8F", 110], [-200, -306, "#E6B24A", 124]] as const, ([x, y, col, w]) => Box(x, y, w, 24, col, { rx: 3, sw: 4 }))}
          {/* open notebook */}
          <path d="M -40 -236 L -36 -250 L 30 -246 L 34 -236 Z M 30 -246 L 96 -250 L 100 -236 L 34 -236 Z" fill={WHITE} {...s} strokeWidth={4} />
          {/* pencil cup */}
          {rep([[-50, "#E8893A"], [-40, "#5FA34A"], [-30, "#C8352E"]] as const, ([x, col], i) => <path d={`M ${x + 20} -270 L ${x + 20 + (i - 1) * 8} -316`} stroke={col} strokeWidth={7} strokeLinecap="round" />)}
          {Box(-48, -282, 40, 48, "#5E7FA8", { rx: 6, sw: 4 })}
          {/* lamp */}
          <ellipse cx={160} cy={-240} rx={34} ry={8} fill={lc} {...s} strokeWidth={5} />
          {Rod(160, -244, 140, -340, lc, 8)}{Rod(140, -340, 96, -400, lc, 8)}
          <circle cx={140} cy={-340} r={7} fill={DARK} />
          <path d="M 70 -436 L 120 -404 L 96 -374 L 52 -400 Z" fill={lc} {...s} strokeWidth={5} />
          <ellipse cx={74} cy={-388} rx={22} ry={8} fill={night ? "#FFF6C8" : "#E9E2CC"} {...s} strokeWidth={3} transform="rotate(34 74 -388)" />
        </g>
      );
    } },
  "plant-bookshelf": { d: "open bookshelf with rows of books, potted plants, a framed photo and a trailing pothos vine", r: "bg_furniture",
    g: { w: 330, h: 580 },
    b: (t, v) => {
      const c = pick(v, [WHITE, WOOD_L, "#5A6270"], 25), y4 = [-430, -300, -170, -40];
      return (
        <g>
          {Box(-150, -560, 300, 556, dk(c, 0.12), { flat: true })}
          {rep(y4, (y) => Box(-150, y, 300, 18, c, { sw: 5 }))}
          {Box(-160, -572, 320, 20, c, { sw: 5 })}
          {rep([-150, 134], (x) => Box(x, -560, 16, 556, c, { sw: 5 }))}
          {bookRow(-132, -430, 150, 110, (v ?? 0) + 1)}
          {pot(80, -430, 0.95, "#C9774A", t)}
          {bookRow(-12, -300, 140, 100, (v ?? 0) + 2)}
          <g transform="rotate(-6 -70 -340)">{frame(-120, -388, 90, 88, DARK, "#BFE3F0", 10)}<circle cx={-82} cy={-342} r={12} fill={SKIN} stroke={INK} strokeWidth={3} /><circle cx={-62} cy={-338} r={10} fill={SKIN} stroke={INK} strokeWidth={3} /></g>
          {pot(-80, -170, 0.9, "#E8E2D6", t + 1)}
          {bookRow(-30, -170, 160, 104, (v ?? 0) + 3)}
          {Box(-130, -110, 120, 70, "#C9A86A", { rx: 6, sw: 4 })}
          {bookRow(10, -40, 120, 90, (v ?? 0) + 4)}
          <path d={`M 110 -560 Q ${150 + sway(t, 6)} -460 ${120 + sway(t, 8, 1)} -360 Q ${100 + sway(t, 6, 2)} -300 ${130 + sway(t, 8, 3)} -240`} fill="none" stroke={LEAF_D} strokeWidth={5} />
          {rep(range(7), (i) => <ellipse cx={116 + 14 * Math.sin(i * 1.7) + sway(t, 4, i)} cy={-540 + i * 44} rx={14} ry={9} fill={i % 2 ? LEAF : LEAF_D} {...s} strokeWidth={3} transform={`rotate(${i % 2 ? 30 : -30} ${116 + 14 * Math.sin(i * 1.7)} ${-540 + i * 44})`} />)}
          <ellipse cx={110} cy={-574} rx={30} ry={14} fill={"#C9774A"} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "bedside-lamp-table": { d: "small bedside nightstand with a fabric-shade lamp glowing at night, an alarm clock and a glass of water", r: "",
    g: { w: 210, h: 360 },
    b: (_t, v, night) => {
      const c = pick(v, [WOOD_L, WHITE, "#8E5B32"], 26), sh = pick(v, [CREAM, "#F2C94C", "#BFE3F0"], 27);
      return (
        <g>
          {night && Glow(-20, -300, 170, "#FFD878", 1.2)}
          {rep([-70, 70], (x) => Rod(x, -40, x, 0, dk(c, 0.2), 10))}
          {Box(-84, -180, 168, 144, c, { rx: 6 })}
          {Box(-70, -164, 140, 56, lt(c, 0.06), { sw: 4 })}<circle cx={0} cy={-136} r={6} fill={GOLD} {...s} strokeWidth={3} />
          {Box(-92, -192, 184, 16, lt(c, 0.1), { rx: 4, sw: 5 })}
          {Shape("M -50 -192 Q -70 -220 -46 -246 L -14 -246 Q 10 -220 -10 -192 Z", "#6FA9C8", { sw: 5 })}
          <path d="M -30 -246 L -30 -270" stroke={INK} strokeWidth={6} />
          <path d="M -80 -270 L 20 -270 L 0 -340 L -60 -340 Z" fill={night ? "#FFE9A8" : sh} {...s} strokeWidth={5} />
          {/* clock + glass */}
          {Box(22, -236, 46, 44, "#C8352E", { rx: 10, sw: 4 })}<circle cx={45} cy={-214} r={14} fill={WHITE} stroke={INK} strokeWidth={3} />
          <path d="M 45 -214 L 45 -224 M 45 -214 L 52 -210" stroke={INK} strokeWidth={2.5} />
          <path d="M 70 -192 L 66 -246 L 86 -246 L 82 -192 Z" fill={GLASS} {...s} strokeWidth={3} /><rect x={68} y={-230} width={15} height={36} fill="#9FD3EC" opacity={0.7} />
        </g>
      );
    } },
  "goldfish-bowl-stand": { d: "round goldfish bowl with two fish swimming, a water plant and bubbles, on a slim wooden stand (bể cá vàng)", r: "",
    g: { w: 220, h: 400 },
    b: (t, v, night) => {
      const c = pick(v, WOODS, 28);
      const fish = (x: number, y: number, dir: number, col: string) => (
        <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
          <path d={`M -18 0 L -34 -12 L -34 12 Z`} fill={col} stroke={INK} strokeWidth={2.5} transform={`rotate(${10 * Math.sin(t * 8)} -18 0)`} />
          <ellipse cx={0} cy={0} rx={20} ry={12} fill={col} stroke={INK} strokeWidth={3} /><circle cx={10} cy={-3} r={2.5} fill={INK} />
        </g>
      );
      const fx = 40 * Math.sin(t * 0.8), fx2 = 36 * Math.sin(t * 0.6 + 2);
      return (
        <g>
          {night && Glow(0, -290, 130, "#8FD6FF", 0.7)}
          {Rod(-50, -190, -70, 0, c, 12)}{Rod(50, -190, 70, 0, c, 12)}{Rod(0, -190, 0, 0, c, 12)}
          {Box(-66, -200, 132, 20, lt(c, 0.08), { rx: 6, sw: 5 })}
          <circle cx={0} cy={-290} r={96} fill="#E6F4F8" {...s} />
          <path d="M -88 -320 A 92 92 0 1 0 88 -320 Z" fill="#7FC0E0" opacity={0.7} />
          <path d={`M -88 -320 Q -44 ${-326 + 3 * Math.sin(t * 2)} 0 -320 Q 44 ${-314 - 3 * Math.sin(t * 2)} 88 -320`} fill="none" stroke={WHITE} strokeWidth={4} />
          <path d="M -60 -214 Q 0 -200 60 -214 L 50 -205 Q 0 -194 -50 -205 Z" fill="#C9A86A" stroke={INK} strokeWidth={3} />
          {rep([-1, 1], (d) => <path d={`M ${30 + d * 6} -206 q ${d * 14 + sway(t, 6, d)} -40 ${sway(t, 8, d)} -80`} fill="none" stroke={LEAF_D} strokeWidth={7} strokeLinecap="round" />)}
          {fish(fx, -270, Math.cos(t * 0.8) >= 0 ? 1 : -1, "#F28C28")}
          {fish(fx2, -240, Math.cos(t * 0.6 + 2) >= 0 ? 1 : -1, pick(v, ["#E84A2A", WHITE, "#F2C94C"], 29))}
          {rep(range(3), (i) => { const p = (t * 0.6 + i / 3) % 1; return <circle cx={-30 + i * 6 + 4 * Math.sin(t * 3 + i)} cy={-230 - p * 90} r={4} fill="none" stroke={WHITE} strokeWidth={2.5} />; })}
          <ellipse cx={0} cy={-384} rx={50} ry={10} fill="#E6F4F8" {...s} strokeWidth={5} />
          <path d="M -60 -340 Q -74 -290 -56 -250" fill="none" stroke={WHITE} strokeWidth={8} strokeLinecap="round" opacity={0.8} />
        </g>
      );
    } },
  "coat-hooks-wall": { d: "row of wall hooks by the door with a conical nón lá hat, a motorbike helmet, a jacket, a bag and an umbrella (móc treo đồ)", r: "noblock",
    g: { w: 400, h: 600 },
    b: (t, v) => {
      const jc = pick(v, FABRIC, 30), hc = pick(v, [RED, "#3D6B8F", WHITE], 31);
      return (
        <g>
          {Box(-180, -560, 360, 34, WOOD, { rx: 6, grain: "h" })}
          {rep([-140, -70, 0, 70, 140], (x) => <path d={`M ${x} -540 L ${x} -516 Q ${x} -506 ${x + 12} -510`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
          <g transform={`rotate(${sway(t, 1.5)} -140 -514)`}>
            <path d="M -140 -514 L -184 -404 M -140 -514 L -96 -404" stroke={INK} strokeWidth={3} />
            {Shape("M -210 -384 L -140 -500 L -70 -384 Q -140 -370 -210 -384 Z", STRAW_C, { sw: 5 })}
            {rep([0, 1, 2], (i) => <path d={`M ${-140 - 22 * (i + 1)} ${-500 + 38 * (i + 1)} L ${-140 + 22 * (i + 1)} ${-500 + 38 * (i + 1)}`} stroke={dk(STRAW_C, 0.3)} strokeWidth={3} />)}
          </g>
          <g transform={`rotate(${sway(t, 1.2, 1)} -70 -512)`}>
            <path d="M -70 -512 L -96 -470 M -70 -512 L -44 -470" stroke={INK} strokeWidth={4} />
            {Shape("M -118 -440 Q -118 -500 -70 -500 Q -22 -500 -22 -440 Z", hc, { sw: 5, hi: "M -104 -452 Q -100 -486 -76 -490" })}
            <path d="M -122 -440 L -18 -440" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          </g>
          <g transform={`rotate(${sway(t, 1, 2)} 0 -514)`}>
            {Shape("M -40 -506 L 40 -506 L 64 -480 L 60 -300 L -60 -300 L -64 -480 Z", jc)}
            <path d="M -24 -506 L 0 -470 L 24 -506 M 0 -470 L 0 -310" fill="none" stroke={dk(jc, 0.35)} strokeWidth={5} />
            {rep([-1, 1], (d) => <rect x={d * 30 - 14} y={-380} width={28} height={24} fill={dk(jc, 0.12)} stroke={INK} strokeWidth={3} />)}
          </g>
          <g transform={`rotate(${sway(t, 2, 3)} 70 -512)`}>
            <path d="M 70 -512 Q 40 -470 50 -430 M 70 -512 Q 100 -470 90 -430" fill="none" stroke={INK} strokeWidth={6} />
            {Box(30, -432, 84, 70, pick(v, ["#C9874A", "#7A4E8C", DARK], 32), { rx: 12, sw: 5 })}
            <path d="M 30 -410 L 114 -410" stroke={INK} strokeWidth={4} /><circle cx={72} cy={-400} r={5} fill={GOLD} stroke={INK} strokeWidth={2} />
          </g>
          <g transform={`rotate(${sway(t, 1, 4)} 140 -512)`}>
            <path d="M 140 -512 Q 154 -512 154 -498 L 154 -486" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
            {Shape("M 140 -494 Q 120 -440 128 -320 L 140 -300 L 152 -320 Q 160 -440 140 -494 Z", pick(v, ["#2C3E5A", "#C8352E", "#5FA34A"], 33), { sw: 5 })}
            <path d="M 140 -494 L 140 -300" stroke={INK} strokeWidth={3} />
            <path d="M 140 -300 L 140 -280" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      );
    } },
  "sliding-balcony-door": { d: "apartment's big sliding glass balcony door with sheer curtains, a balcony rail and the city skyline outside (lit windows at night)", r: "noblock",
    g: { w: 620, h: 700 },
    b: (t, _v, night) => {
      const bld = [[-260, -380, 90], [-160, -460, 80], [-70, -340, 90], [30, -500, 70], [110, -400, 90], [210, -450, 70]] as const;
      return (
        <g>
          <rect x={-260} y={-660} width={520} height={650} fill={night ? NIGHT_SKY : SKY} />
          {night && <g><circle cx={150} cy={-600} r={26} fill="#FFF3C8" />{rep([[-200, -620], [-60, -600], [60, -640], [220, -560]] as const, ([x, y]) => <circle cx={x} cy={y} r={3} fill="#FFF6D0" />)}</g>}
          {!night && <path d="M -180 -600 q 12 -26 40 -16 q 16 -22 40 -4 q 24 0 20 20 Z" fill={WHITE} opacity={0.9} />}
          {rep(bld, ([x, top, w], i) => <g>
            <rect x={x} y={top} width={w} height={-top - 150} fill={night ? "#2E3A5A" : pick(i, ["#9FB3C8", "#B8C4D0", "#8FA6BC"])} stroke={INK} strokeWidth={3} />
            {rep(range(Math.floor((-top - 180) / 34)), (r) => <g>{rep(range(Math.floor(w / 26)), (c) => <rect x={x + 8 + c * 26} y={top + 14 + r * 34} width={14} height={18}
              fill={night ? (hash(i * 31 + r, c) > 0.45 ? "#FFD98A" : "#1E2840") : "#DDEBF4"} opacity={night ? 1 : 0.8} />)}</g>)}
          </g>)}
          {/* balcony floor + rail */}
          <rect x={-260} y={-150} width={520} height={140} fill="#C9C3B6" />
          {Box(-260, -270, 520, 14, METAL_D, { sw: 5 })}
          {rep(range(14), (i) => <path d={`M ${-240 + i * 37} -256 L ${-240 + i * 37} -150`} stroke={INK} strokeWidth={5} />)}
          {pot(-180, -150, 1.2, "#B5643C", t)}
          {/* frames */}
          {rep([-260, 0], (x) => <rect x={x} y={-660} width={260} height={650} fill={GLASS} opacity={night ? 0.06 : 0.15} />)}
          <rect x={-260} y={-660} width={520} height={650} fill="none" stroke={INK} strokeWidth={24} /><rect x={-260} y={-660} width={520} height={650} fill="none" stroke="#C9CED4" strokeWidth={12} />
          <path d="M 0 -660 L 0 -10" stroke={INK} strokeWidth={20} /><path d="M 0 -660 L 0 -10" stroke="#C9CED4" strokeWidth={8} />
          <path d="M -12 -360 L -12 -300" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {rep([-200, 60], (x) => <path d={`M ${x} -200 L ${x + 90} -400 M ${x + 30} -180 L ${x + 110} -340`} stroke={WHITE} strokeWidth={7} strokeLinecap="round" opacity={night ? 0.2 : 0.5} />)}
          {/* sheer curtains */}
          {Rod(-300, -682, 300, -682, METAL_D, 8)}
          {rep([-1, 1], (d) => { const w = sway(t, 8, d); return <path d={`M ${d * 300} -682 L ${d * 200} -682 Q ${d * (170 - w)} -400 ${d * (210 + w)} -10 L ${d * 300} -10 Z`} fill={WHITE} opacity={0.75} stroke={INK} strokeWidth={5} />; })}
          {rep([-1, 1], (d) => <path d={`M ${d * 240} -676 Q ${d * 230} -400 ${d * 250} -16 M ${d * 270} -676 L ${d * 272} -16`} fill="none" stroke="#C9C3B6" strokeWidth={3} />)}
        </g>
      );
    } },
  "wall-art-trio": { d: "three framed paintings on the living-room wall: a lacquer village scene (tranh sơn mài), a rice-field landscape and a modern abstract", r: "noblock",
    g: { w: 580, h: 660 },
    b: (_t, v) => (
      <g>
        {frame(-270, -600, 150, 190, "#B08A3A", "#1E1612", 12)}
        <path d="M -258 -460 Q -220 -480 -190 -470 Q -160 -480 -132 -462 L -132 -422 L -258 -422 Z" fill="#B0402A" />
        {rep([[-230, -500], [-170, -520]] as const, ([x, y]) => <g><path d={`M ${x - 20} ${y + 20} L ${x} ${y - 4} L ${x + 20} ${y + 20} Z`} fill={GOLD} /><rect x={x - 14} y={y + 20} width={28} height={20} fill="#D9B45A" /></g>)}
        <circle cx={-160} cy={-560} r={14} fill={GOLD} />
        <path d="M -250 -440 q 30 -10 60 0" stroke={GOLD} strokeWidth={3} fill="none" />
        {frame(-100, -640, 210, 260, DARK, SKY, 14)}
        <path d="M -86 -480 L -40 -560 L 0 -510 L 40 -580 L 96 -480 Z" fill={pick(v, ["#6E8FB5", "#8C9AA8", "#7A6E9A"], 34)} />
        <path d="M -86 -480 L 96 -480 L 96 -394 L -86 -394 Z" fill={LEAF} />
        {rep(range(4), (i) => <path d={`M -86 ${-466 + i * 20} Q 5 ${-476 + i * 20} 96 ${-466 + i * 20}`} stroke={LEAF_D} strokeWidth={3} fill="none" />)}
        <circle cx={60} cy={-600} r={14} fill={YELLOW} />
        {frame(130, -590, 140, 170, WHITE, "#F4EDE0", 10)}
        <circle cx={178} cy={-520} r={30} fill={pick(v, ["#E8893A", "#C8352E", "#3D6B8F"], 35)} />
        <rect x={190} y={-560} width={56} height={56} fill="#3D6B8F" opacity={0.85} />
        <path d="M 144 -450 Q 200 -500 256 -440" stroke={INK} strokeWidth={5} fill="none" />
      </g>
    ) },
  "certificate-wall": { d: "wall of framed school merit certificates (giấy khen) with red headers and gold stars, a family's pride", r: "noblock",
    g: { w: 460, h: 660 },
    b: () => (
      <g>
        {rep(range(6), (i) => { const x = -200 + (i % 3) * 136, y = -640 + Math.floor(i / 3) * 140;
          return <g transform={`rotate(${(hash(5, i) - 0.5) * 3} ${x + 60} ${y + 60})`}>
            <path d={`M ${x + 60} ${y - 16} L ${x + 30} ${y} M ${x + 60} ${y - 16} L ${x + 90} ${y}`} stroke={INK} strokeWidth={2.5} />
            {frame(x, y, 120, 120, "#C9A040", "#FBF4E0", 9)}
            <rect x={x + 9} y={y + 9} width={102} height={22} fill={RED} />
            <text x={x + 60} y={y + 26} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={12} fill={YELLOW}>GIẤY KHEN</text>
            <path d={`M ${x + 60} ${y + 40} l 6 12 l 13 1 l -10 8 l 4 13 l -13 -7 l -13 7 l 4 -13 l -10 -8 l 13 -1 Z`} fill={GOLD} stroke={INK} strokeWidth={2} />
            <path d={`M ${x + 22} ${y + 88} L ${x + 98} ${y + 88} M ${x + 30} ${y + 100} L ${x + 90} ${y + 100}`} stroke="#9AA0A6" strokeWidth={3} />
          </g>; })}
      </g>
    ) },
  "robot-vacuum": { d: "round robot vacuum cleaner gliding back and forth across the floor with a blinking light", r: "",
    g: { w: 320, h: 60 },
    b: (t, v) => {
      const x = 90 * Math.sin(t * 0.5), c = pick(v, [DARK, WHITE, "#5A6270"], 36);
      return (
        <g transform={`translate(${x} 0)`}>
          <ellipse cx={0} cy={-4} rx={62} ry={8} fill={INK} opacity={0.15} />
          {Shape("M -60 -8 L -60 -30 Q -60 -48 0 -48 Q 60 -48 60 -30 L 60 -8 Q 0 2 -60 -8 Z", c, { sw: 5, hi: "M -48 -36 Q -30 -44 0 -44" })}
          <ellipse cx={0} cy={-46} rx={56} ry={10} fill={lt(c, 0.12)} {...s} strokeWidth={4} />
          <circle cx={0} cy={-46} r={8} fill={Math.sin(t * 4) > 0 ? "#3DD8FF" : "#1A4A6A"} stroke={INK} strokeWidth={2} />
          <path d="M -60 -22 Q 0 -10 60 -22" stroke={METAL_D} strokeWidth={4} fill="none" />
          {rep([-1, 1], (d) => <path d={`M ${d * 40} -2 l ${d * 12} 4 M ${d * 46} -6 l ${d * 14} 0`} stroke={METAL_D} strokeWidth={2.5} transform={`rotate(${(t * 400 * d) % 360} ${d * 44} -2)`} />)}
        </g>
      );
    } },
  "baby-spring-cradle": { d: "baby hammock cradle hanging from a spring on a metal stand, gently bouncing (võng / nôi lò xo em bé)", r: "beside",
    g: { w: 460, h: 580 },
    b: (t, v) => {
      const b = 10 * Math.sin(t * 2.2), cc = pick(v, ["#F7C8D8", "#BFE3F0", "#F2E2A0"], 37);
      const coil = range(9).map((i) => `L ${i % 2 ? 14 : -14} ${-520 + 6 + i * (10 + b / 9)}`).join(" ");
      return (
        <g>
          {Rod(-200, 0, 200, 0, METAL_D, 12)}
          {Rod(-170, 0, -170, -540, "#5A6270", 14)}
          {Rod(-170, -540, 10, -540, "#5A6270", 12)}
          {Rod(-170, -140, -110, 0, "#5A6270", 8)}
          <path d={`M 0 -540 L 0 -526 ${coil} L 0 ${-520 + 100 + b}`} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <g transform={`translate(0 ${b})`}>
            {rep([-130, -60, 60, 130], (x) => <path d={`M 0 -420 L ${x} -290`} stroke={INK} strokeWidth={3} />)}
            {Shape("M -150 -290 Q -140 -150 0 -144 Q 140 -150 150 -290 Q 0 -270 -150 -290 Z", cc, { shade: "M -140 -230 Q 0 -200 140 -230 Q 130 -150 0 -146 Q -130 -150 -140 -230 Z" })}
            <path d="M -150 -290 Q 0 -270 150 -290" fill="none" stroke={dk(cc, 0.3)} strokeWidth={5} />
            {rep(range(6), (i) => <path d={`M ${-120 + i * 48} -276 Q ${-114 + i * 46} -210 ${-90 + i * 36} -160`} fill="none" stroke={dk(cc, 0.2)} strokeWidth={3} />)}
            <circle cx={-80} cy={-298} r={26} fill={SKIN} {...s} strokeWidth={4} />
            <path d="M -92 -300 q 5 -4 10 0 M -76 -300 q 5 -4 10 0" {...thin} strokeWidth={2.5} />
            <path d="M -60 -290 Q 20 -320 110 -290" fill={WHITE} {...s} strokeWidth={4} />
          </g>
        </g>
      );
    } },
  "wall-fan": { d: "wall-mounted electric fan with spinning blades, slowly turning its head, pull cords hanging (quạt treo tường)", r: "noblock",
    g: { w: 240, h: 700 },
    b: (t, v) => {
      const c = pick(v, ["#2F7FD0", WHITE, "#2FA36B"], 38), osc = 0.82 + 0.18 * Math.cos(t * 0.6), rot = (t * 900) % 360;
      return (
        <g>
          {Box(-30, -680, 60, 70, c, { rx: 10, sw: 5 })}
          {Rod(0, -620, 0, -580, METAL_D, 10)}
          <g transform={`translate(0 -540) scale(${osc} 1)`}>
            {Box(-24, -46, 48, 30, lt(c, 0.1), { rx: 10, sw: 5 })}
            <circle cx={0} cy={20} r={92} fill={lt(c, 0.6)} opacity={0.35} />
            <g transform={`translate(0 20) rotate(${rot})`}>
              {rep([0, 120, 240], (a) => <ellipse cx={0} cy={-46} rx={26} ry={46} fill={c} opacity={0.85} stroke={INK} strokeWidth={4} transform={`rotate(${a})`} />)}
            </g>
            <circle cx={0} cy={20} r={92} fill="none" {...s} />
            {rep(range(8), (i) => { const q = (i / 8) * Math.PI; return <path d={`M ${92 * Math.cos(q)} ${20 + 92 * Math.sin(q)} L ${-92 * Math.cos(q)} ${20 - 92 * Math.sin(q)}`} stroke={INK} strokeWidth={2} opacity={0.5} />; })}
            <circle cx={0} cy={20} r={20} fill={c} {...s} strokeWidth={4} />
          </g>
          {rep([-14, 14], (x, i) => <g><path d={`M ${x} -540 L ${x + sway(t, 3, i)} -340`} stroke={INK} strokeWidth={2.5} />
            <rect x={x - 5 + sway(t, 3, i)} y={-340} width={10} height={20} rx={4} fill={i ? RED : "#3D6B8F"} stroke={INK} strokeWidth={2} /></g>)}
        </g>
      );
    } },
  "toy-chest": { d: "painted wooden toy chest with the lid open and toys spilling out: a teddy bear, a ball, a toy car", r: "",
    g: { w: 300, h: 260 },
    b: (t, v) => {
      const c = pick(v, ["#3D6B8F", "#C8352E", "#5FA34A"], 39);
      return (
        <g>
          {Shape("M -120 -160 L 120 -160 L 128 -236 L -112 -236 Z", lt(c, 0.08), { sw: 6 })}
          <circle cx={-40} cy={-200} r={30} fill="#C9874A" {...s} strokeWidth={5} />
          {rep([-1, 1], (d) => <circle cx={-40 + d * 26} cy={-226} r={12} fill="#C9874A" {...s} strokeWidth={4} />)}
          <path d="M -50 -204 l 4 0 M -32 -204 l 4 0" stroke={INK} strokeWidth={5} strokeLinecap="round" /><ellipse cx={-40} cy={-190} rx={10} ry={7} fill={CREAM} stroke={INK} strokeWidth={3} />
          <circle cx={50} cy={-180} r={30} fill={YELLOW} {...s} strokeWidth={5} />
          <path d={`M 20 -180 Q 50 -168 80 -180 M 50 -210 L 50 -150`} fill="none" stroke={RED} strokeWidth={5} />
          {Box(-120, -170, 240, 170, c, { rx: 8 })}
          {rep([-1, 1], (d) => <path d={`M ${d * 120} -120 L ${d * 108} -120`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
          <path d="M -80 -100 l 14 -28 l 14 28 Z M 30 -110 a 14 14 0 1 0 28 0 a 14 14 0 1 0 -28 0" fill={YELLOW} stroke={INK} strokeWidth={4} />
          <rect x={-20} y={-90} width={30} height={30} fill={WHITE} stroke={INK} strokeWidth={4} transform="rotate(12 -5 -75)" />
          <g transform={`translate(${170 + 6 * Math.sin(t)} 0)`}>
            {Box(-36, -40, 72, 26, RED, { rx: 6, sw: 4 })}{Box(-20, -58, 34, 20, GLASS, { rx: 4, sw: 3 })}
            {rep([-20, 20], (x) => <circle cx={x} cy={-12} r={11} fill={DARK} stroke={INK} strokeWidth={3} />)}
          </g>
        </g>
      );
    } },
};
