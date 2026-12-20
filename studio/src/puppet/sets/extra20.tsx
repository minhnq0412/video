/** batch 20 (2026-12-13): ghost stories, fantasy and magic — a graveyard kit (crooked gravestones, a Vietnamese earth grave
 *  with smoking incense, a crypt whose door creaks ajar, an iron cemetery gate, a dead tree with hopping crows, will-o'-wisps,
 *  ground mist, votive paper burning), a haunted-house kit (rocking chair that rocks by itself, cobwebs, a broken window
 *  with a flapping curtain, portrait eyes that follow you, an armoire with eyes in the dark, a spirit-board table), and a
 *  fairy-tale / wizard kit (fairy ring, bat cave, hatching dragon egg, treasure chest, floating spellbook, armillary
 *  sphere, magic hourglass). Drawn with mat.tsx. */
import React from "react";
import { CREAM, Flame, GOLD, INK, LEAF, LEAF_D, METAL_D, type PropDef, PAPER, PINK, RED, RED_D, STONE, STONE_D, STONE_L, Steam, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, L, Roof, rep, range, s } from "./kit";
import { Box, Candle, Glint, Glow, Rod, Shape, Stitch, Stones, Tuft, dk, lt, pick } from "./mat";

const BARK = "#5C4E46", IRON = "#3A3D48", MOSS = "#6E8A4A", BRASS = "#C08E34", PUMPKIN = "#E8792A", ROPE = "#B89A6A";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (twig, rope, iron bar): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** a small flickering flame at (x, y) = its base, scale k */
const Fl = (t: number, x: number, y: number, k: number, ph = 0) => {
  const f = 1 + 0.12 * Math.sin(t * 12 + ph) + 0.06 * Math.sin(t * 7.7 + ph * 2);
  return (
    <g transform={`translate(${x} ${y}) scale(${k} ${k * f})`}>
      <path d="M 0 -120 Q 60 -50 40 -6 Q 0 14 -40 -6 Q -60 -50 0 -120 Z" fill="#FF9A2B" stroke={INK} strokeWidth={Math.min(7, 3.2 / k)} strokeLinejoin="round" />
      <path d="M 0 -76 Q 26 -36 16 -10 Q 0 -2 -16 -10 Q -26 -36 0 -76 Z" fill="#FFE05A" />
    </g>
  );
};
/** a four-point sparkle */
const Spark = (x: number, y: number, r: number, c = "#FFFFFF") => (
  <path d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`} fill={c} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
);
/** a crow standing at (x, y) (feet), facing right when d = 1, hopping up by hop */
const Crow = (x: number, y: number, k = 1, d = 1, hop = 0) => (
  <g transform={`translate(${x} ${y - hop}) scale(${d * k} ${k})`}>
    <path d="M -6 -8 L -8 0 M 8 -8 L 10 0" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    <path d="M -26 -22 L -62 -8 L -56 -22 L -64 -30 L -30 -34 Z" fill="#23252B" {...s} strokeWidth={4} />
    <ellipse cx={0} cy={-28} rx={32} ry={21} fill="#2B2D35" {...s} strokeWidth={5} />
    <path d="M -18 -32 Q 2 -42 20 -26" fill="none" stroke="#5A5F70" strokeWidth={4} strokeLinecap="round" />
    <circle cx={24} cy={-50} r={16} fill="#2B2D35" {...s} strokeWidth={5} />
    <path d="M 36 -55 L 60 -48 L 36 -42 Z" fill="#8A8F98" {...s} strokeWidth={3.5} />
    <circle cx={28} cy={-54} r={4} fill="#F2D24A" />
  </g>
);
/** a bat at (x, y), wing beat from the phase */
const Bat = (x: number, y: number, k: number, t: number, ph = 0) => {
  const f = 0.2 + 0.8 * Math.sin(t * 9 + ph);
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {rep([-1, 1], (d) => <path d={`M ${d * 8} -4 Q ${d * 30} ${-34 * f} ${d * 62} ${-26 * f} Q ${d * 54} ${-12 * f + 4} ${d * 58} 2 Q ${d * 44} -4 ${d * 38} 8 Q ${d * 28} 0 ${d * 14} 8 Z`} fill="#2A2530" {...s} strokeWidth={4} />)}
      <path d="M -9 -8 L -9 -24 L -2 -14 L 2 -14 L 9 -24 L 9 -8 Z" fill="#3A3442" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <ellipse cx={0} cy={0} rx={12} ry={15} fill="#3A3442" {...s} strokeWidth={4} />
      <circle cx={-4} cy={-6} r={2.6} fill="#FFD54A" /><circle cx={4} cy={-6} r={2.6} fill="#FFD54A" />
    </g>
  );
};
/** a pumpkin sitting at (x, y), half-width r; carved = glowing jack-o'-lantern face */
const Pumpkin = (x: number, y: number, r: number, t: number, carved: boolean, night = false, c = PUMPKIN) => {
  const h = r * 0.82, cy = y - h, fl = 0.85 + 0.15 * Math.sin(t * 9 + x);
  const face = night ? "#FFE07A" : "#FFC24A";
  return (
    <g>
      {carved && Glow(x, cy, r * 1.7, "#FFB23A", (night ? 1.2 : 0.45) * fl)}
      {rep([-0.55, 0.55], (d) => <ellipse cx={x + d * r} cy={cy} rx={r * 0.55} ry={h} fill={dk(c, 0.12)} {...s} strokeWidth={5} />)}
      <ellipse cx={x} cy={cy} rx={r * 0.52} ry={h * 1.02} fill={c} {...s} strokeWidth={5} />
      <path d={`M ${x - r * 0.3} ${cy - h * 0.6} Q ${x - r * 0.4} ${cy - h * 0.2} ${x - r * 0.34} ${cy + h * 0.2}`} fill="none" stroke={lt(c, 0.45)} strokeWidth={5} strokeLinecap="round" />
      {Stroke(`M ${x - 4} ${cy - h + 4} q 0 -20 14 -30`, "#5E7A3A", 9, 7)}
      {carved && <g>
        {rep([-1, 1], (d) => <path d={`M ${x + d * r * 0.5} ${cy - h * 0.05} L ${x + d * r * 0.3} ${cy - h * 0.45} L ${x + d * r * 0.1} ${cy - h * 0.05} Z`} fill={face} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
        <path d={`M ${x - r * 0.55} ${cy + h * 0.18} Q ${x} ${cy + h * 0.75} ${x + r * 0.55} ${cy + h * 0.18} L ${x + r * 0.32} ${cy + h * 0.3} L ${x + r * 0.16} ${cy + h * 0.18} L ${x} ${cy + h * 0.34} L ${x - r * 0.16} ${cy + h * 0.18} L ${x - r * 0.32} ${cy + h * 0.3} Z`} fill={face} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>}
    </g>
  );
};
/** a mushroom standing at (x, y), scale k */
const Shroom = (x: number, y: number, k: number, c: string) => (
  <g>
    <path d={`M ${x - 9 * k} ${y} Q ${x - 12 * k} ${y - 24 * k} ${x - 7 * k} ${y - 40 * k} L ${x + 7 * k} ${y - 40 * k} Q ${x + 12 * k} ${y - 24 * k} ${x + 9 * k} ${y} Z`} fill={CREAM} {...s} strokeWidth={4} />
    <path d={`M ${x - 30 * k} ${y - 36 * k} Q ${x - 28 * k} ${y - 74 * k} ${x} ${y - 76 * k} Q ${x + 28 * k} ${y - 74 * k} ${x + 30 * k} ${y - 36 * k} Q ${x} ${y - 28 * k} ${x - 30 * k} ${y - 36 * k} Z`} fill={c} {...s} strokeWidth={4} />
    {rep([[-14, -54], [6, -64], [14, -46]] as const, ([u, w]) => <circle cx={x + u * k} cy={y + w * k} r={4.5 * k} fill={WHITE} />)}
  </g>
);
/** an iron fence bar from bot up to top with a spear tip */
const Spear = (x: number, top: number, bot: number) => (
  <g>{Stroke(`M ${x} ${bot} L ${x} ${top}`, IRON, 6, 6)}<path d={`M ${x - 9} ${top + 2} L ${x} ${top - 24} L ${x + 9} ${top + 2} Z`} fill={IRON} {...s} strokeWidth={3.5} /></g>
);
/** a brass ring (ellipse outline) */
const Ring = (cx: number, cy: number, rx: number, ry: number, rot = 0, c = BRASS) => (
  <g transform={`rotate(${rot} ${cx} ${cy})`}>
    <ellipse cx={cx} cy={cy} rx={Math.max(2, rx)} ry={ry} fill="none" stroke={INK} strokeWidth={16} />
    <ellipse cx={cx} cy={cy} rx={Math.max(2, rx)} ry={ry} fill="none" stroke={c} strokeWidth={8} />
  </g>
);

export const EXTRA20: Record<string, PropDef> = {
  // ── graveyard ───────────────────────────────────────────────────────────────
  "crooked-gravestones": { d: "cluster of old crooked gravestones on a grassy mound, cracked and mossy, one shaped like a cross (bia mộ nghiêng)", r: "beside",
    g: { w: 560, h: 300 },
    b: (_t, v) => {
      const c = pick(v, [STONE, "#8E949A", "#A39E92"]);
      return (
        <g>
          <g transform="rotate(-9 -150 -20)">
            {Shape("M -205 -10 L -205 -175 Q -205 -235 -150 -235 Q -95 -235 -95 -175 L -95 -10 Z", c, { shade: "M -205 -60 L -95 -60 L -95 -10 L -205 -10 Z", hi: "M -190 -172 Q -190 -218 -150 -220" })}
            {L("M -175 -180 L -125 -180 M -180 -150 L -120 -150 M -176 -128 L -128 -128", 4, dk(c, 0.45))}
            {L("M -106 -212 l -14 24 l 8 10 l -14 22", 3.5)}
            <ellipse cx={-180} cy={-208} rx={18} ry={9} fill={MOSS} stroke={INK} strokeWidth={3} />
          </g>
          <g transform="rotate(7 10 -20)">
            {Shape("M -8 -10 L -8 -190 L -52 -190 L -52 -228 L -8 -228 L -8 -275 L 32 -275 L 32 -228 L 76 -228 L 76 -190 L 32 -190 L 32 -10 Z", lt(c, 0.08), { hi: "M 2 -265 L 2 -238 M -42 -218 L -14 -218" })}
            <ellipse cx={24} cy={-236} rx={12} ry={7} fill={MOSS} stroke={INK} strokeWidth={3} />
          </g>
          <g transform="rotate(15 160 -20)">
            {Shape("M 112 -10 L 112 -105 Q 112 -152 160 -154 Q 208 -152 208 -105 L 208 -10 Z", dk(c, 0.1), { hi: "M 124 -104 Q 126 -136 158 -140" })}
            {L("M 138 -112 L 182 -112 M 142 -90 L 178 -90", 4, dk(c, 0.5))}
          </g>
          {Shape("M -275 0 Q -250 -46 -170 -40 Q -110 -56 -40 -42 Q 40 -60 110 -40 Q 200 -52 275 0 Z", "#5E7044", { hi: "M -240 -24 Q -200 -40 -160 -36" })}
          {rep([-230, -120, -30, 70, 180, 240], (x, i) => Tuft(x, 0.8 + (i % 2) * 0.3, "#4A5E36"))}
        </g>
      );
    } },
  "earth-mound-grave": { d: "Vietnamese earth burial mound with a small headstone, an incense pot with smoking joss sticks and yellow chrysanthemums (mộ đất, nén nhang)", r: "beside",
    g: { w: 520, h: 330 },
    b: (t, v, night) => {
      const soil = pick(v, ["#8A6A44", "#7A6448", "#94704A"]);
      return (
        <g>
          {Shape("M -245 0 Q -240 -150 0 -165 Q 240 -150 245 0 Z", soil, { shade: "M -243 -34 Q 0 -70 243 -34 L 245 0 L -245 0 Z", hi: "M -190 -96 Q -110 -146 -20 -152" })}
          {rep(range(9), (i) => { const x = -200 + i * 50, y = -Math.sqrt(Math.max(0, 1 - (x / 245) ** 2)) * 150 + 8;
            return <path d={`M ${x} ${y} q 4 -18 14 -26 M ${x + 8} ${y} q 0 -14 -8 -22`} fill="none" stroke="#5E7A3A" strokeWidth={5} strokeLinecap="round" />; })}
          {Box(-85, -26, 170, 26, STONE, { sw: 6 })}
          {Shape("M -58 -24 L -58 -150 Q 0 -186 58 -150 L 58 -24 Z", STONE_L, { hi: "M -46 -146 Q -10 -168 20 -168" })}
          <rect x={-34} y={-142} width={68} height={100} rx={4} fill="none" stroke={dk(STONE_L, 0.4)} strokeWidth={3} />
          {rep([-124, -106, -88, -70], (y) => L(`M -18 ${y} L 18 ${y}`, 4, RED_D))}
          {night && Glow(0, -126, 60, "#FF8A3A", 1)}
          {rep([-12, 0, 12], (x, i) => <g>{Stroke(`M ${x} -40 L ${x + (i - 1) * 7} -124`, RED, 3, 4)}<circle cx={x + (i - 1) * 7} cy={-126} r={5} fill="#FF7A2A" stroke={INK} strokeWidth={2} /></g>)}
          {Steam(t, 0, -132, 0.55)}
          {Shape("M -34 0 L -40 -44 L 40 -44 L 34 0 Z", "#B88A3A", { sw: 5, hi: "M -30 -36 L 28 -36" })}
          {rep([[112, -104], [130, -118], [146, -98]] as const, ([x, y]) => Stroke(`M 125 -48 L ${x} ${y}`, LEAF_D, 3, 4))}
          {Shape("M 108 0 L 104 -50 Q 125 -58 146 -50 L 142 0 Z", "#3D6B8F", { sw: 5 })}
          {rep([[112, -104], [130, -118], [146, -98]] as const, ([x, y]) => <g><circle cx={x} cy={y} r={14} fill={YELLOW} {...s} strokeWidth={4} /><circle cx={x} cy={y} r={5} fill="#E8893A" /></g>)}
          {Tuft(-230, 0.9)}{Tuft(225, 0.8)}
        </g>
      );
    } },
  "crypt-mausoleum": { d: "old stone mausoleum / crypt with columns, a pediment and an iron door that creaks ajar, eerie glow and eyes inside (lăng mộ cổ)", r: "blocking",
    g: { w: 620, h: 720 },
    b: (t, v, night) => {
      const c = pick(v, [STONE, "#A39E92", "#8C9196"]);
      const open = 0.16 + 0.16 * Math.max(0, Math.sin(t * 0.9)), k = 1 - open;
      return (
        <g>
          {Stones(-240, -560, 480, 490, c, { row: 70, seed: 11 })}
          <rect x={-240} y={-560} width={480} height={490} fill="none" {...s} />
          <path d="M -100 -70 L -100 -330 Q 0 -400 100 -330 L 100 -70 Z" fill="#12161C" {...s} />
          {Glow(0, -200, 160, "#7CFFB0", night ? 1.4 : 0.6)}
          {rep([10, 24], (x) => <ellipse cx={x} cy={-250} rx={5} ry={Math.abs(Math.sin(t * 0.6)) > 0.95 ? 1 : 5} fill="#C8FF6A" />)}
          {Shape("M -100 -70 L -100 -330 Q -50 -362 0 -365 L 0 -70 Z", IRON, { hi: "M -88 -90 L -88 -320" })}
          <g transform={`translate(100 0) scale(${k} 1) translate(-100 0)`}>
            {Shape("M 0 -70 L 0 -365 Q 50 -362 100 -330 L 100 -70 Z", dk(IRON, 0.1))}
            {rep([-280, -200, -120], (y) => L(`M 6 ${y} L 94 ${y}`, 4, "#565A68"))}
            <circle cx={22} cy={-210} r={12} fill="none" stroke={BRASS} strokeWidth={5} />
          </g>
          {rep([-280, -200, -120], (y) => L(`M -94 ${y} L -6 ${y}`, 4, "#565A68"))}
          <circle cx={-22} cy={-210} r={12} fill="none" stroke={BRASS} strokeWidth={5} />
          {Stroke("M -118 -70 L -118 -334 Q 0 -420 118 -334 L 118 -70", lt(c, 0.15), 12, 10)}
          {rep([-1, 1], (d) => <g>
            {Box(d > 0 ? 170 : -232, -556, 62, 486, lt(c, 0.15), { grain: "v" })}
            {Box(d > 0 ? 156 : -246, -582, 90, 28, lt(c, 0.1), { sw: 6 })}
          </g>)}
          {Box(-290, -610, 580, 32, lt(c, 0.1))}
          {Shape("M -290 -610 L 0 -712 L 290 -610 Z", lt(c, 0.12), { hi: "M -240 -616 L 0 -700" })}
          <circle cx={0} cy={-648} r={24} fill={c} {...s} strokeWidth={5} />
          <circle cx={0} cy={-648} r={12} fill="none" stroke={INK} strokeWidth={3} />
          {L("M 60 -540 l 18 30 l -10 20 l 16 36 M -60 -470 l -14 26 l 8 18", 3.5)}
          {Stroke("M -210 -80 Q -240 -200 -200 -300 Q -180 -360 -214 -440", "#4E6E3A", 5, 5)}
          {rep([[-224, -140], [-206, -230], [-196, -310], [-210, -400]] as const, ([x, y], i) => <ellipse cx={x + (i % 2 ? 14 : -10)} cy={y} rx={16} ry={10} fill={i % 2 ? LEAF : LEAF_D} stroke={INK} strokeWidth={3} transform={`rotate(${i * 40} ${x} ${y})`} />)}
          {Box(-270, -70, 540, 36, dk(c, 0.05), { sw: 6 })}
          {Box(-300, -36, 600, 36, STONE_D, { sw: 6 })}
        </g>
      );
    } },
  "cemetery-gate-fence": { d: "wrought-iron cemetery gate between two stone pillars under an iron arch, spiked fence on both sides; one leaf creaks open and shut by itself (cổng nghĩa trang)", r: "blocking",
    g: { w: 840, h: 620 },
    b: (t, v) => {
      const c = pick(v, [STONE, "#8C9196", "#A39E92"]);
      const k = 1 - 0.4 * (0.5 + 0.5 * Math.sin(t * 0.7));
      const topY = (x: number) => -380 - 40 * Math.sin((Math.PI * x) / 224);
      const leaf = (
        <g>
          {rep([10, 32, 54, 76, 98], (x) => Spear(x, topY(x), -40))}
          {Stroke(`M 0 ${topY(0)} ${range(9).map((i) => `L ${i * 14} ${topY(i * 14) + 14}`).join(" ")}`, IRON, 7, 6)}
          {Stroke("M 2 -60 L 110 -60 M 2 -220 L 110 -220", IRON, 8, 6)}
          {Stroke("M 2 -40 L 2 -380 M 110 -40 L 110 -420", IRON, 9, 6)}
          {Stroke("M 56 -150 m -30 0 a 30 30 0 1 0 60 0 a 30 30 0 1 0 -60 0", IRON, 5, 5)}
        </g>
      );
      return (
        <g>
          {rep([-1, 1], (d) => <g>
            {rep(range(8), (i) => Spear(d * (200 + i * 30), -330, -10))}
            {Stroke(`M ${d * 190} -300 L ${d * 410} -300 M ${d * 190} -50 L ${d * 410} -50`, IRON, 7, 6)}
          </g>)}
          <g transform="translate(-112 0)">{leaf}</g>
          <g transform={`translate(112 0) scale(${-k} 1)`}>{leaf}</g>
          {rep([-1, 1], (d) => <g>
            {Stones(d > 0 ? 116 : -190, -480, 74, 480, c, { row: 60, minW: 40, maxW: 74, seed: d + 4 })}
            <rect x={d > 0 ? 116 : -190} y={-480} width={74} height={480} fill="none" {...s} />
            {Box(d > 0 ? 106 : -200, -502, 94, 24, lt(c, 0.1), { sw: 6 })}
            <circle cx={d * 153} cy={-526} r={22} fill={lt(c, 0.1)} {...s} strokeWidth={6} />
          </g>)}
          {Stroke("M -150 -500 Q 0 -620 150 -500", IRON, 10, 6)}
          {Stroke("M -120 -505 Q 0 -585 120 -505", IRON, 5, 5)}
          {Stroke("M 0 -560 L 0 -604 M -14 -588 L 14 -588", IRON, 6, 5)}
          {Tuft(-380, 0.9)}{Tuft(260, 1)}
        </g>
      );
    } },
  "crow-perch-tree": { d: "twisted dead tree with bare claw-like branches and black crows perched on them, hopping and cawing (cây chết có quạ)", r: "blocking",
    g: { w: 620, h: 900 },
    b: (t) => (
      <g>
        {rep([
          ["M -40 -480 Q -150 -560 -250 -580 Q -290 -620 -296 -680", 22], ["M 10 -510 Q 40 -650 -10 -780 Q -20 -830 10 -870", 20],
          ["M 30 -420 Q 150 -470 240 -560 Q 270 -610 286 -650", 20], ["M -150 -565 Q -170 -640 -140 -700", 10], ["M 170 -500 Q 220 -470 280 -486", 10],
          ["M -230 -586 Q -280 -566 -296 -540", 8], ["M 0 -720 Q 60 -760 90 -800", 10], ["M 240 -560 Q 200 -620 210 -660", 8],
        ] as const, ([d, w]) => Stroke(d, BARK, w, 8))}
        {Shape("M -120 0 Q -70 -14 -62 -90 Q -40 -200 -64 -310 Q -84 -420 -30 -520 L 26 -520 Q 6 -410 44 -300 Q 70 -190 64 -90 Q 72 -14 120 0 Z", BARK,
          { hi: "M -50 -120 Q -36 -220 -56 -320", shade: "M 30 -300 Q 60 -190 56 -90 Q 64 -20 110 0 L 70 0 Q 40 -100 30 -300 Z" })}
        <ellipse cx={10} cy={-300} rx={18} ry={30} fill="#1E1A18" {...s} strokeWidth={5} />
        {L("M -30 -160 q 10 -30 0 -60 M 20 -400 q -10 -30 4 -60", 3, dk(BARK, 0.4))}
        {Crow(-168, -552, 1.35, -1, 22 * Math.max(0, Math.sin(t * 2.2)) ** 6)}
        {Crow(163, -490, 1.4, 1, 22 * Math.max(0, Math.sin(t * 2.2 + 2.1)) ** 6)}
        {Crow(13, -700, 1.15, 1, 18 * Math.max(0, Math.sin(t * 2.2 + 4.2)) ** 6)}
        {Tuft(-110, 1)}{Tuft(100, 0.8)}
      </g>
    ) },
  "will-o-wisps": { d: "will-o'-the-wisps: pale ghost lights drifting over a graveyard or marsh at night (ma trơi)", r: "noblock",
    g: { w: 520, h: 520 },
    b: (t, v, night) => {
      const c = pick(v, ["#8FE9FF", "#A8FFB8", "#C9A8FF"]);
      return (
        <g>{rep([[-170, -200, 0], [-40, -380, 1.7], [90, -250, 3.1], [180, -420, 4.4], [0, -140, 5.2]] as const, ([x0, y0, ph], i) => {
          const x = x0 + 34 * Math.sin(t * 0.7 + ph), y = y0 + 26 * Math.sin(t * 1.1 + ph * 1.6), r = 18 + (i % 2) * 6, p = 0.88 + 0.12 * Math.sin(t * 4 + ph);
          return (
            <g>
              {Glow(x, y, r * 4, c, (night ? 1.3 : 0.7) * p)}
              <path d={`M ${x - r} ${y} Q ${x - r * 0.6} ${y - r * 2.2} ${x - 14 * Math.sin(t * 2 + ph)} ${y - r * 3.2} Q ${x + r * 0.5} ${y - r * 1.6} ${x + r} ${y} Z`} fill={c} stroke={dk(c, 0.35)} strokeWidth={3} />
              <circle cx={x} cy={y} r={r * p} fill={lt(c, 0.6)} stroke={dk(c, 0.35)} strokeWidth={3} />
              <circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.3} fill="#FFFFFF" />
            </g>
          );
        })}</g>
      );
    } },
  "abandoned-well": { d: "abandoned stone well with a broken wooden roof, a frayed rope and a bucket swaying over the dark hole (giếng hoang)", r: "blocking beside",
    g: { w: 440, h: 580 },
    b: (t, v) => {
      const c = pick(v, [STONE_D, "#7E7A70", "#6E7A78"]), a = 5 * Math.sin(t * 1.1);
      return (
        <g>
          {Rod(-160, -170, -160, -470, WOOD_D, 18)}{Rod(160, -170, 160, -460, WOOD_D, 18)}
          {Rod(-185, -455, 185, -450, WOOD, 14)}
          {Shape("M -218 -440 L 0 -560 L 4 -524 L -206 -412 Z", "#7A6450", { hi: "M -190 -436 L -10 -540" })}
          {L("M -150 -458 L -144 -430 M -90 -492 L -82 -462 M -30 -524 L -22 -494", 3)}
          {Rod(0, -556, 196, -452, WOOD_D, 10)}
          <g transform="rotate(30 120 -500)">{Box(60, -512, 110, 24, "#7A6450", { sw: 5 })}</g>
          {Stones(-180, -200, 360, 200, c, { row: 50, seed: 7 })}
          <rect x={-180} y={-200} width={360} height={200} fill="none" {...s} />
          <ellipse cx={0} cy={-200} rx={192} ry={34} fill={lt(c, 0.12)} {...s} />
          <ellipse cx={0} cy={-203} rx={156} ry={20} fill="#14171C" {...s} strokeWidth={5} />
          {rep([[-140, -120], [90, -60], [-40, -30]] as const, ([x, y]) => <ellipse cx={x} cy={y} rx={22} ry={10} fill={MOSS} stroke={INK} strokeWidth={3} />)}
          <g transform={`rotate(${a} 0 -452)`}>
            {Stroke("M 0 -452 Q 4 -380 0 -312", ROPE, 5, 5)}
            {Stroke("M -30 -296 Q 0 -330 30 -296", METAL_D, 3, 4)}
            {Shape("M -32 -298 L 32 -298 L 25 -238 L -25 -238 Z", WOOD, { sw: 5 })}
            {L("M -30 -280 L 30 -280 M -27 -254 L 27 -254", 4, METAL_D)}
          </g>
          {Stroke("M -160 -420 L -120 -452 M -160 -400 L -100 -452 M -160 -436 Q -140 -436 -130 -452", "#E8ECF2", 2, 2)}
          {Tuft(-190, 1)}{Tuft(195, 0.9)}
        </g>
      );
    } },
  "coffin-lid-ajar": { d: "dark wooden coffin on trestles, its lid lifting slightly by itself with glowing eyes peeking from the gap (quan tài hé nắp)", r: "",
    g: { w: 640, h: 320 },
    b: (t, v, night) => {
      const c = pick(v, ["#5A3A2A", "#3A2E2A", "#6E4524"]);
      const lift = Math.max(0, Math.sin(t * 0.9)) ** 2, a = -1 - 4.5 * lift;
      const blink = Math.abs(Math.sin(t * 0.5)) > 0.97 ? 0.15 : 1;
      return (
        <g>
          {rep([-200, 200], (x) => <g>{Rod(x - 40, 0, x + 30, -96, WOOD_D, 12)}{Rod(x + 40, 0, x - 30, -96, WOOD_D, 12)}</g>)}
          {Shape("M -290 -96 L -305 -200 L 305 -200 L 290 -96 Z", c, { shade: "M -292 -120 L 292 -120 L 290 -96 L -290 -96 Z", hi: "M -290 -188 L 280 -188" })}
          {rep([-180, -60, 60, 180], (x) => <rect x={x - 22} y={-160} width={44} height={14} rx={7} fill={GOLD} stroke={INK} strokeWidth={4} />)}
          {night && Glow(250, -206, 70, "#9CFF7A", lift * 1.4)}
          <g opacity={Math.min(1, lift * 2)}>{rep([232, 258], (x) => <ellipse cx={x} cy={-208} rx={6} ry={6 * blink} fill="#D8FF5A" stroke={INK} strokeWidth={2} />)}</g>
          <g transform={`rotate(${a} -305 -200)`}>
            {Shape("M -315 -200 L -300 -236 L 300 -236 L 315 -200 Z", dk(c, 0.12), { hi: "M -290 -228 L 290 -228" })}
            {Stroke("M -40 -218 L 40 -218", GOLD, 5, 4)}
            {rep([-250, 250], (x) => <circle cx={x} cy={-218} r={6} fill={GOLD} stroke={INK} strokeWidth={3} />)}
          </g>
        </g>
      );
    } },
  "votive-paper-burner": { d: "rusty metal bin burning votive paper money and paper offerings, flames and floating embers, a stack of gold paper beside it (thùng đốt vàng mã)", r: "beside",
    g: { w: 300, h: 360 },
    b: (t, v, night) => {
      const c = pick(v, ["#6A4A3A", "#5A5A5E", "#7A4A30"]);
      return (
        <g>
          {Glow(-30, -210, 150, "#FF9A3A", night ? 1.3 : 0.55)}
          <Flame t={t + 0.4} x={-68} y={-168} k={0.55} />
          <Flame t={t + 1.1} x={10} y={-168} k={0.6} />
          <Flame t={t} x={-30} y={-170} k={0.9} />
          {rep([[-90, -178, -20], [20, -182, 25], [-40, -184, 8]] as const, ([x, y, r]) => <rect x={x} y={y} width={34} height={22} fill={GOLD} stroke={INK} strokeWidth={3} transform={`rotate(${r} ${x + 17} ${y + 11})`} />)}
          {Shape("M -110 0 L -120 -170 L 60 -170 L 50 0 Z", c, { shade: "M -112 -34 L 52 -34 L 50 0 L -110 0 Z", hi: "M -106 -150 L -100 -40" })}
          {Box(-128, -184, 196, 18, dk(c, 0.1), { sw: 5 })}
          {rep(range(10), (i) => <circle cx={-90 + (i % 5) * 30} cy={-130 + Math.floor(i / 5) * 40} r={7} fill="#FFB43A" stroke={INK} strokeWidth={2.5} />)}
          {rep(range(7), (i) => <rect x={76 + (i % 2) * 4} y={-14 - i * 12} width={62} height={12} fill={i % 2 ? GOLD : "#D8402F"} stroke={INK} strokeWidth={3} />)}
          <rect x={92} y={-96} width={34} height={8} fill={YELLOW} stroke={INK} strokeWidth={2} />
          {rep(range(6), (i) => {
            const p = (t * 0.35 + i / 6) % 1, x = -30 + 50 * Math.sin(i * 2.3 + p * 5), y = -210 - p * 140;
            return <rect x={x} y={y} width={10} height={7} fill={p < 0.5 ? "#FFC24A" : "#9A8A7A"} stroke={INK} strokeWidth={1.5} transform={`rotate(${p * 360 + i * 40} ${x + 5} ${y + 3})`} />;
          })}
        </g>
      );
    } },
  "spirit-house-post": { d: "small roadside spirit shrine house on a post with a glowing oil lamp and tiny offerings, at a crossroads or under a banyan (miếu nhỏ, am thờ)", r: "beside",
    g: { w: 300, h: 640 },
    b: (t, v, night) => {
      const c = pick(v, [RED, "#D9A93B", "#E8E0C8"]), f = 0.85 + 0.15 * Math.sin(t * 7);
      return (
        <g>
          {Rod(0, -10, 0, -370, pick(v, [STONE_L, WOOD, STONE], 1), 26)}
          {Box(-44, -22, 88, 22, STONE_D, { sw: 5 })}
          {Box(-120, -392, 240, 30, STONE_L)}
          {Box(-85, -530, 170, 140, c)}
          {Shape("M -45 -392 L -45 -470 Q 0 -505 45 -470 L 45 -392 Z", "#3A1E14", { sw: 5 })}
          {Glow(0, -440, 110, "#FFC75A", (night ? 1.4 : 0.6) * f)}
          {Shape("M -20 -392 Q -20 -410 0 -410 Q 20 -410 20 -392 Z", GOLD, { sw: 4 })}
          {Fl(t, 0, -410, 0.2)}
          {rep([-1, 1], (d) => Box(d > 0 ? 62 : -78, -530, 16, 140, GOLD, { sw: 4, flat: true }))}
          {Roof(-110, 110, -530, 70, pick(v, [RED_D, "#3E6A4A", "#B5643C"], 2), 30)}
          <circle cx={0} cy={-612} r={12} fill={GOLD} {...s} strokeWidth={4} />
          {rep([-92, -72], (x, i) => <circle cx={x} cy={-402 - (i ? 0 : 6)} r={11} fill={pick(i, ["#E8893A", "#D8402F"])} stroke={INK} strokeWidth={3} />)}
          <path d="M 70 -392 L 74 -414 L 96 -414 L 100 -392 Z" fill={WHITE} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "floating-flower-lanterns": { d: "lotus paper lanterns with candles floating on dark river water, bobbing gently (thả hoa đăng)", r: "noblock",
    g: { w: 660, h: 180 },
    b: (t, v, night) => {
      const pc = pick(v, [["#F59AB0", "#E0607E"], ["#FFD27A", "#E8A030"], ["#F4F1EA", "#C9B8E8"]] as const);
      return (
        <g>
          {Shape("M -320 -8 Q -330 -56 -200 -60 L 200 -62 Q 330 -56 320 -8 Q 0 6 -320 -8 Z", "#2F4E6A", { hi: "M -280 -44 Q -230 -54 -170 -54" })}
          {rep(range(6), (i) => { const x = -260 + i * 100 + 16 * Math.sin(t * 1.2 + i); return <path d={`M ${x - 24} ${-24 - (i % 2) * 12} q 12 -6 24 0 q 12 6 24 0`} fill="none" stroke="#8FB8D8" strokeWidth={4} strokeLinecap="round" />; })}
          {rep([[-220, 0.9], [-70, 1], [80, 0.85], [220, 1]] as const, ([x, k], i) => {
            const y = -38 + 5 * Math.sin(t * 1.4 + i * 1.7);
            return (
              <g transform={`translate(${x} ${y}) scale(${k}) rotate(${3 * Math.sin(t * 1.1 + i)})`}>
                {Glow(0, -70, 90, "#FFD27A", night ? 1.2 : 0.5)}
                <ellipse cx={0} cy={0} rx={56} ry={12} fill="#4E8A4A" {...s} strokeWidth={4} />
                {rep([-1, 1], (d) => <path d={`M 0 -2 Q ${d * 54} -10 ${d * 50} -50 Q ${d * 22} -32 0 -2 Z`} fill={pc[1]} {...s} strokeWidth={4} />)}
                <rect x={-8} y={-62} width={16} height={34} rx={3} fill={WHITE} {...s} strokeWidth={3} />
                {Fl(t, 0, -62, 0.2, i)}
                {rep([-1, 0, 1], (d) => <path d={`M ${d * 22 - 22} 0 Q ${d * 24 - 26} -36 ${d * 22} -54 Q ${d * 24 + 26} -36 ${d * 22 + 22} 0 Z`} fill={d === 0 ? lt(pc[0], 0.15) : pc[0]} {...s} strokeWidth={4} />)}
              </g>
            );
          })}
        </g>
      );
    } },
  "ground-mist": { d: "low patch of drifting ground fog rolling over a graveyard or swamp (sương mù là là mặt đất)", r: "noblock",
    g: { w: 720, h: 200 },
    b: (t, v) => {
      const c = pick(v, ["#DDE3EC", "#D8D2E6", "#D4E6E0"]);
      return (
        <g>{rep([[-190, -64, 140, 50, 0], [0, -84, 180, 62, 1.3], [190, -60, 140, 48, 2.6], [-90, -36, 170, 36, 3.4], [120, -32, 170, 34, 4.1]] as const, ([x0, y, rx, ry, ph]) => {
          const x = x0 + 22 * Math.sin(t * 0.45 + ph);
          const d = `M ${x - rx} ${y + ry * 0.6} Q ${x - rx * 1.05} ${y - ry * 0.4} ${x - rx * 0.5} ${y - ry * 0.5} Q ${x - rx * 0.3} ${y - ry * 1.3} ${x + rx * 0.1} ${y - ry * 0.9} Q ${x + rx * 0.6} ${y - ry * 1.3} ${x + rx * 0.75} ${y - ry * 0.4} Q ${x + rx * 1.08} ${y - ry * 0.1} ${x + rx} ${y + ry * 0.6} Q ${x} ${y + ry * 0.9} ${x - rx} ${y + ry * 0.6} Z`;
          return <path d={d} fill={c} opacity={0.9} stroke="#AEB8C8" strokeWidth={4} strokeLinejoin="round" />;
        })}</g>
      );
    } },
  "graveyard-lantern-post": { d: "crooked iron lamp post with an old lantern swinging from its hook, candle flickering inside (cột đèn bão nghĩa địa)", r: "",
    g: { w: 240, h: 580 },
    b: (t, _v, night) => {
      const a = 7 * Math.sin(t * 1.3);
      return (
        <g>
          {Stroke("M -50 -10 L -50 -480 Q -50 -540 0 -540 Q 40 -540 40 -500", IRON, 12, 8)}
          {Stroke("M -50 -460 Q -12 -470 -6 -506", IRON, 5, 5)}
          {Box(-80, -22, 60, 22, STONE_D, { sw: 5 })}
          <g transform={`rotate(${a} 40 -500)`}>
            {Stroke("M 40 -500 L 40 -476", IRON, 4, 4)}
            {Glow(40, -420, 110, "#FFC75A", night ? 1.3 : 0.5)}
            <rect x={16} y={-470} width={48} height={84} fill={night ? "#FFE9A8" : "#F4E2B0"} {...s} strokeWidth={5} />
            {Fl(t, 40, -404, 0.24)}
            {L("M 40 -470 L 40 -440 M 16 -428 L 64 -428", 4, IRON)}
            {Shape("M 8 -470 L 40 -492 L 72 -470 Z", IRON, { sw: 5 })}
            {Box(10, -390, 60, 14, IRON, { sw: 5 })}
          </g>
          {Tuft(-50, 0.9)}
        </g>
      );
    } },
  "wandering-souls-offering": { d: "street-side offering table for wandering souls in the 7th lunar month: rice porridge, popcorn, candies, sugar cane, paper clothes, candles and incense (mâm cúng cô hồn)", r: "beside",
    g: { w: 520, h: 330 },
    b: (t, v) => {
      const c = pick(v, [RED, "#2F7FD0", WOOD]);
      return (
        <g>
          {Rod(-200, -112, -214, 0, METAL_D, 10)}{Rod(200, -112, 214, 0, METAL_D, 10)}{Rod(-200, -30, 200, -30, METAL_D, 6)}
          {rep([[160, "#E86A9A"], [205, "#5A9AD8"]] as const, ([x, col]) => Shape(`M ${x - 22} -214 L ${x + 22} -214 L ${x + 34} -196 L ${x + 24} -188 L ${x + 20} -136 L ${x - 20} -136 L ${x - 24} -188 L ${x - 34} -196 Z`, col, { sw: 4 }))}
          {rep([-226, -206], (x, i) => <g>{Rod(x, -132, x + (i ? 6 : -4), -270, "#6A3A5A", 9)}{L(`M ${x - 8} -180 L ${x + 8} -180 M ${x - 8} -226 L ${x + 8} -226`, 3, "#E8D0A0")}</g>)}
          {Box(-240, -132, 480, 22, c, { sw: 6 })}
          {rep([-200, -146], (x) => <g>{Shape(`M ${x - 26} -150 Q ${x} -124 ${x + 26} -150 Z`, WHITE, { sw: 4 })}<ellipse cx={x} cy={-150} rx={26} ry={6} fill={CREAM} stroke={INK} strokeWidth={3} /></g>)}
          {Candle(-84, -132, t, 44)}{Candle(84, -132, t + 0.5, 44)}
          {rep([-10, 0, 10], (x, i) => Stroke(`M ${x} -160 L ${x + (i - 1) * 6} -240`, RED, 3, 4))}
          {Steam(t, 0, -246, 0.5)}
          {Shape("M -28 -132 L -32 -164 L 32 -164 L 28 -132 Z", "#B88A3A", { sw: 4 })}
          {rep(range(6), (i) => <rect x={116 + (i % 3) * 14} y={-150 - Math.floor(i / 3) * 10} width={12} height={9} rx={3} fill={pick(i, ["#E8434A", "#F2C94C", "#5FA34A", "#3D8FD0"])} stroke={INK} strokeWidth={2} />)}
          {rep(range(9), (i) => <circle cx={182 + (i % 4) * 11} cy={-140 - Math.floor(i / 4) * 9} r={7} fill={CREAM} stroke={INK} strokeWidth={2} />)}
          {Tuft(-240, 0.8)}
        </g>
      );
    } },
  "haunted-tree-swing": { d: "old plank swing hanging from a dead tree branch, swaying by itself with nobody on it, dead leaves falling (xích đu ma)", r: "blocking",
    g: { w: 520, h: 780 },
    b: (t) => {
      const a = 10 * Math.sin(t * 1.2);
      return (
        <g>
          {Stroke("M -180 -650 Q 0 -700 180 -690 Q 210 -690 230 -715", BARK, 26, 8)}
          {Stroke("M 60 -690 Q 90 -730 80 -760", BARK, 10, 7)}
          {Stroke("M -100 -670 Q -80 -720 -110 -750", BARK, 10, 7)}
          {Shape("M -258 0 Q -220 -20 -215 -120 Q -205 -400 -230 -620 Q -240 -700 -210 -762 L -170 -762 Q -176 -700 -165 -640 Q -150 -400 -150 -120 Q -150 -20 -110 0 Z", BARK, { hi: "M -205 -150 Q -195 -400 -214 -600" })}
          <ellipse cx={-184} cy={-380} rx={12} ry={22} fill="#1E1A18" {...s} strokeWidth={4} />
          <g transform={`rotate(${a} 60 -688)`}>
            {Stroke("M 20 -688 L 20 -252", ROPE, 5, 5)}{Stroke("M 100 -686 L 100 -252", ROPE, 5, 5)}
            {Box(0, -256, 120, 22, WOOD, { grain: "h", sw: 5 })}
          </g>
          {rep([20, 100], (x) => <ellipse cx={x} cy={-688} rx={9} ry={14} fill={ROPE} stroke={INK} strokeWidth={3} />)}
          {rep(range(3), (i) => {
            const p = (t * 0.18 + i / 3) % 1, x = 60 + 70 * Math.sin(i * 2 + p * 7), y = -640 + p * 620;
            return <path d={`M ${x} ${y} q 10 -12 20 0 q -10 12 -20 0 Z`} fill={pick(i, ["#B5643C", "#C9A04A", "#8E5A2A"])} stroke={INK} strokeWidth={2.5} transform={`rotate(${p * 540} ${x + 10} ${y})`} />;
          })}
          {Tuft(-260, 1)}{Tuft(-100, 0.8)}
        </g>
      );
    } },
  // ── haunted house ───────────────────────────────────────────────────────────
  "haunted-rocking-chair": { d: "old rocking chair with a moth-eaten shawl draped over it, rocking slowly by itself in an empty room (ghế bập bênh ma)", r: "",
    g: { w: 440, h: 440 },
    b: (t, v) => {
      const c = pick(v, [WOOD_D, "#4A3A30", WOOD]), sh = pick(v, ["#7A6A8A", "#8A5A4A", "#6A7A6A"], 1);
      const a = 6 * Math.sin(t * 1.6);
      return (
        <g transform={`rotate(${a} 0 -6)`}>
          {Rod(-130, -170, -170, -410, c, 16)}
          {Rod(-105, -176, -142, -400, c, 10)}
          {rep([-240, -300, -360], (y) => Rod(-130 + (y + 170) * 0.17, y, -108 + (y + 170) * 0.155, y + 2, lt(c, 0.1), 6))}
          {Shape("M -186 -418 Q -160 -440 -128 -404 L -136 -390 Q -160 -414 -180 -404 Z", c, { sw: 5 })}
          {Rod(-110, -4, -100, -170, c, 14)}{Rod(95, -4, 95, -170, c, 14)}
          {Stroke("M -170 -24 Q -60 12 60 6 Q 140 0 170 -30", c, 14, 8)}
          {Box(-135, -186, 250, 26, lt(c, 0.1), { grain: "h" })}
          {Rod(-135, -290, 95, -278, lt(c, 0.15), 12)}{Rod(85, -186, 88, -280, c, 10)}
          {Shape("M -180 -396 Q -150 -380 -130 -330 L -120 -210 L -100 -232 L -92 -206 L -72 -228 L -64 -200 Q -80 -300 -140 -410 Z", sh, { sw: 5, hi: "M -164 -386 Q -140 -360 -128 -320" })}
          {Stitch("M -150 -380 Q -122 -340 -112 -250", lt(sh, 0.5))}
        </g>
      );
    } },
  "cobweb-corner": { d: "dusty cobweb spanning the corner of a ceiling beam and post, a spider dangling on its thread (mạng nhện góc nhà)", r: "noblock",
    g: { w: 340, h: 720 },
    b: (t) => {
      const cx = -140, cy = -690, ang = [4, 20, 38, 56, 72, 88] as const, len = [250, 230, 250, 220, 240, 250] as const;
      const pt = (i: number, r: number) => { const a = ((ang[i] ?? 0) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const; };
      const sy = -540 + 40 * Math.sin(t * 0.9);
      return (
        <g>
          {Box(-170, -720, 340, 32, WOOD_D, { grain: "h" })}
          {Box(-170, -720, 32, 320, WOOD_D, { grain: "v" })}
          {rep(range(6), (i) => { const [x, y] = pt(i, len[i] ?? 240); return Stroke(`M ${cx} ${cy} L ${x} ${y}`, "#EEF0F4", 2.5, 3); })}
          {rep([60, 110, 160, 205], (r) => Stroke(range(6).map((i) => { const [x, y] = pt(i, r); if (i === 0) return `M ${x} ${y}`; const [px, py] = pt(i - 1, r);
            const mx = (x + px) / 2, my = (y + py) / 2; return `Q ${cx + (mx - cx) * 0.86} ${cy + (my - cy) * 0.86} ${x} ${y}`; }).join(" "), "#EEF0F4", 2.5, 3))}
          {Stroke(`M 90 -688 L 90 ${sy}`, "#EEF0F4", 2, 2)}
          {rep([-1, 1], (d) => <path d={`M ${90 + d * 8} ${sy + 6} q ${d * 18} -16 ${d * 28} 4 M ${90 + d * 10} ${sy + 12} q ${d * 20} -6 ${d * 28} 14 M ${90 + d * 8} ${sy + 18} q ${d * 16} 4 ${d * 22} 22`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
          <circle cx={90} cy={sy + 14} r={15} fill="#2A2530" {...s} strokeWidth={4} />
          <circle cx={90} cy={sy - 2} r={9} fill="#2A2530" {...s} strokeWidth={4} />
          <circle cx={86} cy={sy - 3} r={2.4} fill="#FF5A4A" /><circle cx={94} cy={sy - 3} r={2.4} fill="#FF5A4A" />
          {Stroke("M 60 -688 Q 70 -640 50 -610", "#EEF0F4", 2, 2)}
        </g>
      );
    } },
  "haunted-broken-window": { d: "old arched window with cracked and broken panes, half boarded up, a torn curtain flapping in the draught, the moon outside (cửa sổ vỡ nhà hoang)", r: "noblock",
    g: { w: 380, h: 700 },
    b: (t, v, night) => {
      const cc = pick(v, ["#C9C0D8", "#B8A890", "#9AAFB0"]);
      const w = (i: number) => 26 * Math.sin(t * 2.4 + i * 0.9) * (i / 6);
      const right = range(7).map((i) => `L ${-40 + w(i) + i * 6} ${-540 + i * 40}`).join(" ");
      return (
        <g>
          {Shape("M -168 -236 L -168 -540 Q 0 -680 168 -540 L 168 -236 Z", WOOD_D)}
          <path d="M -146 -256 L -146 -536 Q 0 -652 146 -536 L 146 -256 Z" fill={night ? "#1E2840" : "#4A5878"} {...s} strokeWidth={5} />
          {night && Glow(70, -520, 90, "#F4EFC8", 1)}
          <circle cx={70} cy={-520} r={34} fill="#F4EFC8" {...s} strokeWidth={4} />
          <path d="M 40 -380 L 80 -410 L 110 -370 L 146 -390 L 146 -256 L 30 -256 L 50 -300 Z" fill="#0E121C" {...s} strokeWidth={4} />
          {L("M -100 -470 l 30 20 l -10 30 m 10 -30 l 30 -6 M -80 -330 l 20 -24 l 24 6", 3, "#DDE4F0")}
          {Stroke("M 0 -650 L 0 -256 M -146 -400 L 146 -400", WOOD_D, 10, 6)}
          {Shape(`M -136 -540 L -40 -540 ${right} L -46 -284 L -60 -300 L -76 -282 L -92 -302 L -110 -280 L -124 -300 L -136 -284 Z`, cc, { sw: 5, hi: "M -122 -520 L -122 -320" })}
          {rep([-110, -80], (x) => L(`M ${x} -530 Q ${x + 6} -420 ${x - 4} -310`, 3, dk(cc, 0.3)))}
          <g transform="rotate(-12 0 -320)">{Box(-150, -340, 300, 30, WOOD, { grain: "h", sw: 5 })}<circle cx={-130} cy={-325} r={4} fill={METAL_D} /><circle cx={130} cy={-325} r={4} fill={METAL_D} /></g>
          <g transform="rotate(8 0 -280)">{Box(-150, -296, 300, 28, WOOD_L, { grain: "h", sw: 5 })}</g>
          {Box(-186, -250, 372, 24, WOOD_D, { sw: 6 })}
        </g>
      );
    } },
  "melted-candle-cluster": { d: "cluster of half-melted candles of different heights in a puddle of wax, flames flickering (cụm nến chảy)", r: "",
    g: { w: 280, h: 240 },
    b: (t, v, night) => {
      const wax = pick(v, ["#F4EBD6", "#E8D8B0", "#D8D0E0"]);
      return (
        <g>
          {Glow(0, -150, night ? 170 : 120, "#FFC75A", night ? 1.1 : 0.5)}
          {Shape("M -130 0 Q -140 -22 -100 -24 Q -60 -34 0 -28 Q 70 -36 110 -24 Q 140 -18 130 0 Z", lt(wax, 0.1), { sw: 5 })}
          {rep([[-30, 160, 28], [20, 120, 26], [-82, 96, 24], [74, 74, 22], [-4, 52, 20]] as const, ([x, h, w], i) => (
            <g>
              {Shape(`M ${x - w / 2} -14 L ${x - w / 2} ${-h} Q ${x} ${-h - 8} ${x + w / 2} ${-h} L ${x + w / 2} -14 Z`, wax, { sw: 5, hi: `M ${x - w / 2 + 6} ${-h + 10} L ${x - w / 2 + 6} -30` })}
              <path d={`M ${x - w / 2} ${-h + 2} q 4 18 0 30 q 7 5 9 -4 q 0 -16 4 -26 Z`} fill={wax} stroke={INK} strokeWidth={3} />
              <path d={`M ${x + w / 2} ${-h + 2} q -3 10 0 18 q -6 2 -6 -6 Z`} fill={wax} stroke={INK} strokeWidth={3} />
              <path d={`M ${x} ${-h - 4} l 0 -8`} stroke={INK} strokeWidth={3} />
              {Fl(t, x, -h - 8, 0.28, i * 1.3)}
            </g>
          ))}
        </g>
      );
    } },
  "haunted-dollhouse": { d: "faded old dollhouse with open rooms, a crooked shutter, a tiny flickering light and a doll whose eyes move (nhà búp bê ma ám)", r: "",
    g: { w: 440, h: 560 },
    b: (t, v, night) => {
      const c = pick(v, ["#C9B8D8", "#B8C8C0", "#E0C8B0"]), f = Math.sin(t * 13) > -0.4 ? 1 : 0.3, ex = 3 * Math.sin(t * 0.7);
      return (
        <g>
          {Shape("M -205 -380 L 0 -540 L 205 -380 Z", dk(c, 0.35), { hi: "M -160 -390 L -10 -510" })}
          <circle cx={0} cy={-440} r={30} fill="#2A2438" {...s} strokeWidth={5} />
          {L("M -30 -440 L 30 -440 M 0 -470 L 0 -410", 4, dk(c, 0.4))}
          {Box(-180, -384, 360, 384, c)}
          {rep([[-160, -360], [16, -360], [-160, -180], [16, -180]] as const, ([x, y], i) => <g>
            <rect x={x} y={y} width={144} height={156} fill={i === 1 ? "#5A4A2A" : dk(c, 0.45)} {...s} strokeWidth={5} />
            {rep(range(5), (k) => L(`M ${x + 14 + k * 28} ${y + 6} L ${x + 14 + k * 28} ${y + 150}`, 3, dk(c, 0.55)))}
          </g>)}
          {Glow(88, -290, 80, "#FFD27A", (night ? 1.2 : 0.6) * f)}
          <circle cx={88} cy={-330} r={12} fill={f > 0.5 ? "#FFE9A8" : "#8A7A5A"} {...s} strokeWidth={3} />
          {L("M 88 -360 L 88 -342", 3)}
          {Box(-150, -236, 90, 30, "#8E1E1E", { sw: 4 })}{Box(-150, -260, 22, 54, WOOD_D, { sw: 4 })}
          {Box(40, -60, 60, 46, WOOD, { sw: 4 })}
          {Shape("M -66 -24 L -96 -24 L -84 -70 L -78 -70 Z", "#C8506A", { sw: 4 })}
          <circle cx={-81} cy={-84} r={16} fill="#F2DCC8" {...s} strokeWidth={4} />
          {Shape("M -98 -86 Q -98 -106 -81 -106 Q -64 -106 -64 -86 L -64 -74 L -70 -88 L -92 -88 L -98 -74 Z", "#E8C05A", { sw: 3 })}
          <circle cx={-86 + ex} cy={-84} r={2.5} fill={INK} /><circle cx={-76 + ex} cy={-84} r={2.5} fill={INK} />
          {Box(-180, -200, 360, 20, dk(c, 0.2), { sw: 5, flat: true })}
          {Box(-12, -384, 24, 384, dk(c, 0.2), { sw: 5, flat: true })}
          <g transform="rotate(18 196 -320)">{Box(182, -330, 30, 90, "#5A6A4A", { sw: 4 })}</g>
          {L("M 170 -180 l -20 30 l 10 18 M -170 -330 l 24 24", 3, dk(c, 0.5))}
          {Box(-196, -16, 392, 16, WOOD_D, { sw: 5 })}
        </g>
      );
    } },
  "spirit-board-table": { d: "round séance table under a dark fringed cloth with a spirit board and a pointer sliding by itself, a candle on each side (bàn cầu cơ)", r: "table table_set",
    g: { w: 460, h: 340, seat: 150, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const cl = pick(v, ["#4A2A4E", "#2A3A4E", "#5A2A2A"]), p = t * 0.8, px = 80 * Math.sin(p), py = -240 + 5 * Math.cos(p * 1.3);
      return (
        <g>
          {Rod(0, -110, 0, -16, WOOD_D, 22)}
          {Shape("M -90 0 Q 0 -40 90 0 Z", WOOD_D, { sw: 5 })}
          {Shape("M -224 -236 L -228 -120 L -204 -136 L -184 -116 L -160 -134 L -136 -112 L -110 -132 L -84 -110 L -58 -130 L -30 -108 L 0 -128 L 30 -108 L 58 -130 L 84 -110 L 110 -132 L 136 -112 L 160 -134 L 184 -116 L 204 -136 L 228 -120 L 224 -236 Z", cl, { hi: "M -210 -220 L -212 -140" })}
          <ellipse cx={0} cy={-238} rx={226} ry={32} fill={dk(cl, 0.1)} {...s} />
          {Shape("M -140 -226 L 140 -226 L 118 -256 L -118 -256 Z", "#D8B07A", { sw: 5, hi: "M -110 -250 L 100 -250" })}
          {rep(range(13), (i) => <rect x={-86 + i * 14} y={-250} width={6} height={7} fill={INK} />)}
          {rep(range(10), (i) => <rect x={-66 + i * 14} y={-238} width={6} height={7} fill={INK} />)}
          <circle cx={-106} cy={-246} r={7} fill={YELLOW} stroke={INK} strokeWidth={2} />
          <path d="M 100 -254 A 8 8 0 1 0 110 -240 A 6 6 0 1 1 100 -254 Z" fill={CREAM} stroke={INK} strokeWidth={2} />
          {Shape(`M ${px - 18} ${py + 8} Q ${px - 14} ${py - 12} ${px} ${py - 16} Q ${px + 14} ${py - 12} ${px + 18} ${py + 8} Z`, "#F4EBD6", { sw: 3.5 })}
          <circle cx={px} cy={py - 4} r={5} fill="#BFE3F0" stroke={INK} strokeWidth={2} />
          {night && Glow(px, py, 50, "#C9A8FF", 0.8)}
          {Candle(-180, -240, t, 56)}{Candle(180, -240, t + 0.8, 56)}
        </g>
      );
    } },
  "haunted-portrait": { d: "gilded portrait of a stern old lady on the wall whose eyes follow you, hanging slightly crooked (bức chân dung ma ám)", r: "noblock",
    g: { w: 320, h: 720 },
    b: (t, v, night) => {
      const fc = pick(v, [GOLD, "#5E3A22", "#2A2E35"]), ex = 5 * Math.sin(t * 0.6);
      return (
        <g transform="rotate(-4 0 -500)">
          {L("M 0 -700 L -90 -672 M 0 -700 L 90 -672", 3)}
          <circle cx={0} cy={-702} r={6} fill={METAL_D} {...s} strokeWidth={3} />
          {Box(-132, -676, 264, 340, fc, { rx: 10 })}
          {rep([[-120, -664], [120, -664], [-120, -348], [120, -348]] as const, ([x, y]) => <circle cx={x} cy={y} r={14} fill={lt(fc, 0.25)} {...s} strokeWidth={4} />)}
          <rect x={-106} y={-650} width={212} height={288} fill="#3A3040" {...s} strokeWidth={5} />
          {Shape("M -100 -364 Q -96 -440 -40 -458 L 40 -458 Q 96 -440 100 -364 Z", "#2A2228", { sw: 5 })}
          {Shape("M -14 -458 L 0 -420 L 14 -458 Z", WHITE, { sw: 3 })}
          {Shape("M -60 -560 Q -66 -630 0 -640 Q 66 -630 60 -560 Q 50 -540 40 -560 L -40 -560 Q -50 -540 -60 -560 Z", "#9A9AA6", { sw: 5 })}
          <circle cx={0} cy={-604} r={24} fill="#9A9AA6" {...s} strokeWidth={5} />
          {Shape("M -42 -560 Q -44 -470 0 -462 Q 44 -470 42 -560 Q 0 -584 -42 -560 Z", "#D8C8B0", { sw: 5 })}
          {rep([-1, 1], (d) => <g>
            <ellipse cx={d * 18} cy={-532} rx={11} ry={8} fill={WHITE} stroke={INK} strokeWidth={3} />
            <circle cx={d * 18 + ex} cy={-532} r={4.5} fill={night ? "#E8303A" : INK} />
            {L(`M ${d * 8} -548 L ${d * 30} -544`, 4)}
          </g>)}
          {night && rep([-1, 1], (d) => Glow(d * 18 + ex, -532, 22, "#FF4A4A", 1))}
          {L("M -12 -484 L 12 -484 M 0 -520 L -4 -500 L 4 -500", 3)}
        </g>
      );
    } },
  "creaky-armoire": { d: "tall old wardrobe whose door creaks ajar on its own, two glowing eyes blinking in the dark gap (tủ áo cũ ma ám)", r: "blocking",
    g: { w: 380, h: 680 },
    b: (t, v, night) => {
      const c = pick(v, ["#5A3A2A", "#3E3A40", "#6E4524"]), k = 0.78 - 0.22 * Math.max(0, Math.sin(t * 0.8)), blink = Math.abs(Math.sin(t * 0.45)) > 0.96 ? 0.15 : 1;
      return (
        <g>
          {rep([-1, 1], (d) => Box(d > 0 ? 112 : -142, -24, 30, 24, dk(c, 0.2), { sw: 5 }))}
          {Box(-152, -620, 304, 600, c, { grain: "v" })}
          {Shape("M -172 -620 L -172 -646 Q 0 -684 172 -646 L 172 -620 Z", lt(c, 0.1), { hi: "M -150 -640 Q 0 -670 150 -640" })}
          {Box(-138, -600, 136, 520, dk(c, 0.05), { sw: 5 })}
          <rect x={2} y={-600} width={136} height={520} fill="#0E0C12" {...s} strokeWidth={5} />
          {Glow(40, -340, 70, "#C8FF6A", night ? 1 : 0.4)}
          {rep([18, 42], (x) => <ellipse cx={x} cy={-340} rx={7} ry={7 * blink} fill="#D8FF5A" />)}
          <g transform={`translate(138 0) scale(${k} 1) translate(-138 0)`}>
            {Box(2, -600, 136, 520, dk(c, 0.1), { sw: 5 })}
            <rect x={22} y={-570} width={96} height={200} rx={8} fill="none" stroke={INK} strokeWidth={4} />
            <rect x={22} y={-330} width={96} height={220} rx={8} fill="none" stroke={INK} strokeWidth={4} />
            <circle cx={20} cy={-340} r={8} fill={BRASS} stroke={INK} strokeWidth={3} />
          </g>
          <rect x={-118} y={-570} width={96} height={200} rx={8} fill="none" stroke={INK} strokeWidth={4} />
          <rect x={-118} y={-330} width={96} height={220} rx={8} fill="none" stroke={INK} strokeWidth={4} />
          <circle cx={-18} cy={-340} r={8} fill={BRASS} stroke={INK} strokeWidth={3} />
          {Box(-152, -80, 304, 60, lt(c, 0.06), { sw: 6 })}
          <rect x={-30} y={-58} width={60} height={12} rx={6} fill={BRASS} stroke={INK} strokeWidth={3} />
          {Stroke("M 130 -620 Q 150 -600 140 -580 M 150 -620 Q 160 -600 156 -590", "#E8ECF2", 2, 2)}
        </g>
      );
    } },
  "jack-o-lantern-pile": { d: "pile of Halloween pumpkins, most carved into grinning jack-o'-lanterns with candles flickering inside (đèn bí ngô)", r: "",
    g: { w: 440, h: 300 },
    b: (t, v, night) => {
      const c = pick(v, [PUMPKIN, "#F08A2A", "#E06A2A"]);
      return (
        <g>
          {Stroke("M -200 -10 Q -230 -60 -190 -90 Q -170 -100 -176 -76", LEAF_D, 4, 4)}
          {Pumpkin(-125, 0, 78, t, true, night, c)}
          {Pumpkin(145, 0, 66, t + 0.6, false, night, dk(c, 0.05))}
          {Pumpkin(20, 0, 95, t + 1.2, true, night, c)}
          {Pumpkin(-50, -128, 62, t + 2, true, night, lt(c, 0.08))}
          <ellipse cx={-190} cy={-14} rx={26} ry={12} fill={LEAF} {...s} strokeWidth={4} transform="rotate(-20 -190 -14)" />
          {Tuft(190, 0.9)}
        </g>
      );
    } },
  "sinister-scarecrow": { d: "sinister scarecrow in a ragged black coat and a battered pointed hat, sack head with a stitched grin and glowing eyes, a crow on its arm (bù nhìn ma quái)", r: "",
    g: { w: 440, h: 660 },
    b: (t, v, night) => {
      const c = pick(v, ["#2A2830", "#3A2E3A", "#2E3A34"]), sack = "#C9AE7A";
      const eye = night ? "#FF9A2A" : "#E8C04A";
      return (
        <g>
          {Rod(0, 0, 0, -560, WOOD_D, 16)}
          {Rod(-185, -430, 185, -430, WOOD, 12)}
          {rep([-1, 1], (d, i) => <g transform={`rotate(${sway(t, 4, i * 1.3) * d} ${d * 60} -440)`}>
            {Shape(`M ${d * 56} -462 L ${d * 176} -452 L ${d * 186} -404 L ${d * 168} -414 L ${d * 156} -396 L ${d * 140} -410 L ${d * 56} -404 Z`, c, { sw: 6 })}
            {rep([0, 1, 2], (k) => <path d={`M ${d * 182} ${-444 + k * 14} l ${d * (14 + k * 5)} ${6 + k * 6}`} stroke="#D9B45A" strokeWidth={6} strokeLinecap="round" />)}
          </g>)}
          {Shape(`M -76 -470 L 76 -470 L 92 -200 L ${70 + sway(t, 5)} -220 L 52 -190 L 30 -214 L 6 -184 L -18 -212 L -42 -188 L -60 -216 L ${-86 + sway(t, 5, 1)} -196 Z`, c, { hi: "M -60 -450 L -70 -240" })}
          {L("M 0 -466 L -12 -400 L 0 -340 M 0 -466 L 14 -400", 4, lt(c, 0.25))}
          {rep([-1, 1], (d) => <circle cx={d * 4} cy={-380 + d * 40} r={7} fill={lt(c, 0.3)} stroke={INK} strokeWidth={3} />)}
          {Box(26, -330, 40, 40, "#6A4A6A", { sw: 4, flat: true })}
          {Stitch("M 30 -326 L 62 -326 L 62 -294", "#D9B45A", 2.5)}
          <g transform={`rotate(${sway(t, 3, 2)} 0 -480)`}>
            {Shape("M -50 -470 Q -66 -530 -40 -566 Q 0 -590 40 -566 Q 66 -530 50 -470 Q 0 -460 -50 -470 Z", sack, { hi: "M -44 -490 Q -54 -530 -34 -556" })}
            {Stitch("M -40 -476 Q 0 -462 40 -476", INK, 3)}
            {night && rep([-1, 1], (d) => Glow(d * 20, -528, 24, "#FF9A2A", 1))}
            <circle cx={-20} cy={-528} r={10} fill={eye} stroke={INK} strokeWidth={3} />
            <path d="M 12 -536 l 16 16 m 0 -16 l -16 16" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d="M -28 -500 Q 0 -484 30 -504" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            {rep(range(6), (i) => <path d={`M ${-22 + i * 10} ${-500 + (i > 2 ? -2 : 4) + i * 0.2} l 0 10`} stroke={INK} strokeWidth={3} strokeLinecap="round" transform={`translate(0 ${-((i - 2.5) ** 2) * 0.6 + 2})`} />)}
            {Shape("M -80 -560 Q 0 -548 80 -560 Q 60 -540 0 -544 Q -60 -540 -80 -560 Z", "#2A2228", { sw: 5 })}
            {Shape("M -46 -556 Q -30 -620 0 -636 Q 30 -650 60 -630 Q 40 -626 34 -606 Q 30 -570 44 -556 Z", "#2A2228", { sw: 5, hi: "M -30 -566 Q -18 -610 6 -628" })}
            {Box(-6, -596, 26, 22, "#6A4A3A", { sw: 3, flat: true })}
          </g>
          {Crow(-150, -436, 1.1, -1, 16 * Math.max(0, Math.sin(t * 2.4)) ** 6)}
          {Tuft(-24, 1)}{Tuft(30, 0.8)}
        </g>
      );
    } },
  "haunted-music-box": { d: "old wooden music box, lid open, a tiny ballerina turning by herself as notes float out (hộp nhạc ma ám)", r: "",
    g: { w: 220, h: 280 },
    b: (t, v, night) => {
      const c = pick(v, ["#7A3A3A", WOOD, "#3A4A6A"]), sx = Math.cos(t * 2.2);
      return (
        <g>
          {Shape("M -92 -92 L -80 -214 L 80 -214 L 92 -92 Z", dk(c, 0.1), { sw: 5 })}
          <path d="M -70 -104 L -62 -200 L 62 -200 L 70 -104 Z" fill="#B8C8D8" {...s} strokeWidth={4} />
          {Glint(-50, -150, 0.8)}
          {Box(-92, -92, 184, 92, c, { sw: 6 })}
          <path d="M -92 -76 L 92 -76" stroke={GOLD} strokeWidth={5} />
          <rect x={-14} y={-60} width={28} height={20} rx={4} fill={GOLD} stroke={INK} strokeWidth={3} />
          {Rod(92, -46, 108, -46, METAL_D, 5)}
          <ellipse cx={0} cy={-96} rx={26} ry={7} fill={GOLD} stroke={INK} strokeWidth={3} />
          <g transform={`translate(0 0) scale(${0.35 + 0.65 * Math.abs(sx)} 1)`}>
            {L("M -3 -98 L -3 -124 M 3 -98 L 3 -124", 4)}
            <ellipse cx={0} cy={-128} rx={24} ry={8} fill={PINK} stroke={INK} strokeWidth={3} />
            <path d="M -7 -130 L -6 -156 L 6 -156 L 7 -130 Z" fill={PINK} stroke={INK} strokeWidth={3} />
            {L(`M -5 -152 Q ${-16 * sx} -170 -4 -182 M 5 -152 Q ${16 * sx} -170 4 -182`, 3)}
            <circle cx={0} cy={-166} r={8} fill="#F2DCC8" stroke={INK} strokeWidth={3} />
          </g>
          {rep(range(3), (i) => {
            const p = (t * 0.3 + i / 3) % 1, x = 50 + 24 * Math.sin(p * 6 + i), y = -120 - p * 140;
            return <g opacity={1 - p * 0.4}>
              {night && Glow(x, y, 20, "#C9A8FF", 1)}
              <ellipse cx={x} cy={y} rx={8} ry={6} fill={pick(i, ["#C9A8FF", "#8FE9FF", "#FFE07A"])} stroke={INK} strokeWidth={2.5} transform={`rotate(-20 ${x} ${y})`} />
              <path d={`M ${x + 7} ${y - 2} L ${x + 7} ${y - 26} L ${x + 16} ${y - 20}`} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            </g>;
          })}
        </g>
      );
    } },
  // ── enchanted forest ────────────────────────────────────────────────────────
  "fairy-ring": { d: "fairy ring: a circle of glowing magic mushrooms in the forest grass, sparkles floating up (vòng nấm tiên)", r: "",
    g: { w: 580, h: 200 },
    b: (t, v, night) => {
      const c = pick(v, ["#7FE8FF", "#FF8AD8", "#B8FF7A"]);
      const ms = range(11).map((i) => { const a = (i / 11) * Math.PI * 2 + 0.3; return { x: 236 * Math.cos(a), y: -52 + 46 * Math.sin(a), i }; }).sort((p, q) => p.y - q.y);
      return (
        <g>
          <ellipse cx={0} cy={-52} rx={270} ry={62} fill="#4E6E3A" {...s} strokeWidth={5} />
          <ellipse cx={0} cy={-52} rx={200} ry={36} fill="#6E9A4A" />
          {rep(ms, ({ x, y, i }) => {
            const k = 0.62 + 0.38 * ((y + 98) / 92), p = 0.7 + 0.3 * Math.sin(t * 2.2 + i);
            return <g>{Glow(x, y - 50 * k, 56 * k, c, p * (night ? 1.3 : 0.6))}{Shroom(x, y, k, i % 3 === 1 ? lt(c, 0.25) : c)}</g>;
          })}
          {rep(range(5), (i) => { const p = (t * 0.25 + i / 5) % 1; return Spark(-160 + i * 80 + 20 * Math.sin(p * 6), -70 - p * 100, 6 + 4 * Math.sin(p * Math.PI), lt(c, 0.5)); })}
        </g>
      );
    } },
  "bat-cave-mouth": { d: "rocky cave entrance with jagged stalactites, eyes glinting in the dark and bats flapping out (hang dơi)", r: "blocking",
    g: { w: 780, h: 600 },
    b: (t, v, night) => {
      const c = pick(v, ["#6E6A70", "#7A6E62", "#5E6670"]);
      const yTop = (x: number) => -330 + (x / 190) ** 2 * 180;
      return (
        <g>
          {Shape("M -380 0 Q -390 -200 -300 -320 Q -220 -470 -60 -500 Q 120 -530 250 -420 Q 380 -300 385 0 Z", c,
            { shade: "M -380 -50 L 384 -50 L 385 0 L -380 0 Z", hi: "M -320 -280 Q -240 -430 -80 -470" })}
          {L("M -280 -200 l 40 -20 l 30 10 M 220 -320 l 40 30 l 10 40 M 260 -140 l 50 10", 4, dk(c, 0.4))}
          {Shape("M -190 0 Q -200 -200 -100 -300 Q 0 -360 100 -300 Q 200 -200 190 0 Z", "#0E0C12")}
          {rep([-130, -70, -10, 50, 110], (x, i) => <path d={`M ${x - 18} ${yTop(x) - 10} L ${x + 2} ${yTop(x) + 40 + (i % 2) * 22} L ${x + 18} ${yTop(x) - 10} Z`} fill={c} {...s} strokeWidth={4} />)}
          {rep([[-60, -180], [40, -220], [90, -120]] as const, ([x, y], i) => Math.sin(t * 0.8 + i * 2) > -0.7 ? <g>
            {night && Glow(x, y, 20, "#FFD54A", 1)}<circle cx={x - 6} cy={y} r={3.5} fill="#FFD54A" /><circle cx={x + 6} cy={y} r={3.5} fill="#FFD54A" /></g> : <g />)}
          {rep([[-250, 50, 30], [230, 46, 28], [-150, 30, 20]] as const, ([x, rx, ry]) => <ellipse cx={x} cy={-ry * 0.6} rx={rx} ry={ry} fill={dk(c, 0.1)} {...s} strokeWidth={5} />)}
          {Tuft(-330, 1)}{Tuft(300, 1.1)}
          {rep(range(6), (i) => { const p = (t * 0.22 + i / 6) % 1, d = i % 2 ? 1 : -1;
            return Bat(d * (30 + 260 * p) + 30 * Math.sin(p * 9 + i), -180 - 330 * p, 0.6 + 0.8 * p, t, i * 1.7); })}
        </g>
      );
    } },
  "owl-branch-perch": { d: "wise old owl perched on a broken dead stump, blinking its big round eyes and turning its head (cú mèo trên gốc cây chết)", r: "",
    g: { w: 300, h: 560 },
    b: (t, v, night) => {
      const c = pick(v, ["#8A6A4A", "#9A8A7A", "#6E5A4A"]), hx = 7 * Math.sin(t * 0.4), bl = Math.abs(Math.sin(t * 0.55)) > 0.95 ? 0.12 : 1;
      return (
        <g>
          {Stroke("M 70 -250 Q 110 -270 138 -308 M 104 -272 Q 128 -270 140 -260", BARK, 10, 7)}
          {Shape("M -110 0 Q -80 -20 -78 -120 L -70 -360 L -40 -336 L -20 -376 L 10 -346 L 40 -370 L 72 -348 L 80 -120 Q 86 -20 120 0 Z", BARK, { hi: "M -62 -140 L -58 -330" })}
          <ellipse cx={-10} cy={-200} rx={22} ry={34} fill="#1E1A18" {...s} strokeWidth={5} />
          {L("M 30 -120 q 10 -40 0 -80 M -40 -280 q 6 -20 0 -40", 3, dk(BARK, 0.4))}
          {Shape("M -60 -360 Q -70 -440 0 -456 Q 70 -440 60 -360 Q 0 -344 -60 -360 Z", c, { hi: "M -48 -380 Q -54 -430 -10 -446" })}
          <ellipse cx={0} cy={-392} rx={34} ry={36} fill={lt(c, 0.4)} stroke={INK} strokeWidth={4} />
          {rep(range(6), (i) => <path d={`M ${-20 + (i % 3) * 20 - 6} ${-406 + Math.floor(i / 3) * 20} l 6 6 l 6 -6`} fill="none" stroke={dk(c, 0.3)} strokeWidth={3} strokeLinecap="round" />)}
          {rep([-1, 1], (d) => <path d={`M ${d * 52} -440 Q ${d * 74} -400 ${d * 56} -362 Q ${d * 44} -396 ${d * 52} -440 Z`} fill={dk(c, 0.15)} {...s} strokeWidth={4} />)}
          {rep([-18, 0, 18], (x) => <path d={`M ${x - 6} -356 l 3 10 m 3 -10 l 0 11 m 3 -11 l 3 10`} stroke="#D9A93B" strokeWidth={4} strokeLinecap="round" />)}
          <g transform={`translate(${hx} 0)`}>
            {Shape("M -56 -470 L -66 -536 L -32 -510 Q 0 -520 32 -510 L 66 -536 L 56 -470 Q 60 -430 0 -426 Q -60 -430 -56 -470 Z", c, { sw: 6 })}
            <path d="M -48 -470 Q -48 -500 -22 -500 Q 0 -500 0 -480 Q 0 -500 22 -500 Q 48 -500 48 -470 Q 48 -444 22 -444 Q 0 -444 0 -460 Q 0 -444 -22 -444 Q -48 -444 -48 -470 Z" fill={lt(c, 0.45)} stroke={INK} strokeWidth={4} />
            {night && rep([-1, 1], (d) => Glow(d * 22, -472, 30, "#FFD54A", 1))}
            {rep([-1, 1], (d) => <g>
              <ellipse cx={d * 22} cy={-472} rx={17} ry={17 * bl} fill="#FFD54A" stroke={INK} strokeWidth={4} />
              {bl > 0.5 && <circle cx={d * 22 + hx * 0.4} cy={-472} r={8} fill={INK} />}
            </g>)}
            <path d="M -8 -462 L 0 -444 L 8 -462 Z" fill="#E8A030" stroke={INK} strokeWidth={3} />
          </g>
        </g>
      );
    } },
  "dragon-egg-hatching": { d: "big scaly dragon egg in a nest of charred sticks and embers, wobbling, glowing cracks spreading (trứng rồng sắp nở)", r: "",
    g: { w: 340, h: 340 },
    b: (t, v, night) => {
      const c = pick(v, ["#7A4E8C", "#3E8A6C", "#C8352E"]), w = 5 * Math.sin(t * 9) * Math.max(0, Math.sin(t * 0.9)) ** 3;
      return (
        <g>
          {Shape("M -160 -30 Q -150 -110 -60 -100 L 60 -100 Q 150 -110 160 -30 Z", "#3A2E28", { sw: 5 })}
          {rep(range(5), (i) => Rod(-150 + i * 62, -84 - (i % 2) * 10, -96 + i * 62, -100 + (i % 2) * 12, "#4A3A30", 8))}
          {night && Glow(0, -170, 160, "#FFB43A", 0.9)}
          <g transform={`rotate(${w} 0 -50)`}>
            {Shape("M 0 -310 Q 92 -306 98 -160 Q 98 -50 0 -50 Q -98 -50 -98 -160 Q -92 -306 0 -310 Z", c, { hi: "M -62 -200 Q -60 -270 -10 -290" })}
            {rep(range(12), (i) => { const x = -60 + (i % 4) * 40 + (Math.floor(i / 4) % 2) * 20, y = -230 + Math.floor(i / 4) * 50;
              return <path d={`M ${x - 16} ${y} Q ${x} ${y + 16} ${x + 16} ${y}`} fill="none" stroke={dk(c, 0.3)} strokeWidth={4} strokeLinecap="round" />; })}
            <path d="M -40 -240 L -20 -214 L -34 -190 L -6 -170 L -18 -140 L 10 -122" fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
            <path d="M -40 -240 L -20 -214 L -34 -190 L -6 -170 L -18 -140 L 10 -122" fill="none" stroke="#FFC24A" strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" />
            <path d="M -20 -214 L 6 -222 M -6 -170 L 20 -176" fill="none" stroke="#FFC24A" strokeWidth={3} strokeLinecap="round" />
          </g>
          {Shape("M -168 0 Q -175 -80 -100 -70 Q 0 -50 100 -70 Q 175 -80 168 0 Z", "#5A4632", { hi: "M -150 -40 Q -140 -66 -100 -62" })}
          {rep(range(6), (i) => L(`M ${-150 + i * 56} ${-30 - (i % 2) * 12} l 40 ${i % 2 ? 14 : -14}`, 5, dk("#5A4632", 0.4)))}
          {rep([[-110, -20], [-40, -12], [60, -24], [130, -14]] as const, ([x, y], i) => <circle cx={x} cy={y} r={7} fill={Math.sin(t * 3 + i) > 0 ? "#FF8A2A" : "#FFC24A"} stroke={INK} strokeWidth={2.5} />)}
        </g>
      );
    } },
  "treasure-chest-open": { d: "open wooden treasure chest overflowing with gold coins, jewels and pearls, coins spilled in front, glints twinkling (rương kho báu)", r: "beside",
    g: { w: 380, h: 340 },
    b: (t) => (
      <g>
        {Shape("M -150 -150 L -172 -262 Q 0 -300 172 -262 L 150 -150 Z", WOOD_D, { sw: 6 })}
        <path d="M -136 -160 L -154 -250 Q 0 -282 154 -250 L 136 -160 Z" fill="#8E1E1E" stroke={INK} strokeWidth={4} />
        {Shape("M -150 -146 Q -130 -206 -70 -200 Q -10 -246 50 -208 Q 120 -218 150 -146 Z", GOLD, { hi: "M -110 -194 Q -70 -206 -30 -220" })}
        {rep(range(9), (i) => <ellipse cx={-110 + i * 27} cy={-172 - 24 * Math.sin((i / 8) * Math.PI)} rx={12} ry={6} fill={lt(GOLD, 0.2)} stroke={INK} strokeWidth={2.5} />)}
        {rep([[-60, -205, "#3D8FD0"], [20, -224, "#C8352E"], [90, -196, "#3E8A3C"]] as const, ([x, y, c]) => <path d={`M ${x} ${y - 14} L ${x + 12} ${y} L ${x} ${y + 14} L ${x - 12} ${y} Z`} fill={c} stroke={INK} strokeWidth={3} />)}
        {Box(-150, -150, 300, 150, WOOD, { grain: "h" })}
        {Box(-156, -156, 312, 20, GOLD, { sw: 5 })}
        {rep([-110, 88], (x) => Box(x, -136, 22, 136, GOLD, { sw: 5, flat: true }))}
        {Box(-22, -136, 44, 48, GOLD, { sw: 5 })}
        <path d="M 0 -122 m -5 0 a 5 5 0 1 0 10 0 a 5 5 0 1 0 -10 0 M -3 -118 L 0 -104 L 3 -118 Z" fill={INK} />
        <path d="M -150 -150 Q -100 -90 -60 -140" fill="none" stroke={WHITE} strokeWidth={9} strokeDasharray="1 10" strokeLinecap="round" />
        {rep([[-170, -8], [-140, -4], [150, -6], [176, -10], [124, -4]] as const, ([x, y]) => <ellipse cx={x} cy={y} rx={13} ry={6} fill={GOLD} stroke={INK} strokeWidth={2.5} />)}
        {rep([[-90, -210], [40, -250], [120, -180], [-20, -110]] as const, ([x, y], i) => { const k = Math.max(0, Math.sin(t * 2.5 + i * 1.9)); return k > 0.05 ? Spark(x, y, 16 * k, "#FFFBE0") : <g />; })}
      </g>
    ) },
  "enchanted-spring": { d: "small magic spring in a ring of mossy rocks, glowing turquoise water with sparkles rising (suối thần, giếng tiên)", r: "beside",
    g: { w: 540, h: 280 },
    b: (t, v, night) => {
      const c = pick(v, ["#5FD8D0", "#7FB8FF", "#9CF0B0"]);
      return (
        <g>
          {rep([[-220, -70, 50, 36], [-130, -96, 56, 34], [-30, -108, 60, 30], [80, -100, 58, 34], [180, -80, 56, 36]] as const, ([x, y, rx, ry]) => <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={STONE} {...s} strokeWidth={5} />)}
          {Glow(0, -110, 220, c, night ? 1.2 : 0.55)}
          <ellipse cx={0} cy={-56} rx={226} ry={44} fill={c} {...s} />
          <ellipse cx={-30} cy={-62} rx={150} ry={22} fill={lt(c, 0.4)} />
          {rep(range(3), (i) => { const r = ((t * 30 + i * 40) % 120) + 10; return <ellipse cx={30} cy={-58} rx={r} ry={r * 0.2} fill="none" stroke={WHITE} strokeWidth={3} opacity={1 - r / 130} />; })}
          {rep([[-230, -30, 50, 30], [-110, -16, 64, 26], [20, -12, 70, 24], [150, -18, 64, 28], [240, -34, 40, 30]] as const, ([x, y, rx, ry], i) => <g>
            <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={lt(STONE, 0.08)} {...s} strokeWidth={5} />
            {i % 2 === 0 && <ellipse cx={x - 10} cy={y - ry * 0.7} rx={rx * 0.5} ry={8} fill={MOSS} stroke={INK} strokeWidth={3} />}</g>)}
          {rep(range(6), (i) => { const p = (t * 0.3 + i / 6) % 1; return Spark(-150 + i * 60 + 20 * Math.sin(p * 7 + i), -70 - p * 190, 5 + 6 * Math.sin(p * Math.PI), lt(c, 0.6)); })}
          {Stroke("M 250 -40 Q 256 -120 244 -180 M 262 -44 Q 270 -110 266 -150", LEAF_D, 5, 5)}
        </g>
      );
    } },
  "thorn-hedge": { d: "wall of dark tangled thorny briars with a few red roses, like the hedge around a sleeping princess's castle (bụi gai)", r: "blocking",
    g: { w: 720, h: 440 },
    b: (t, v) => {
      const c = pick(v, ["#2E3A2A", "#3A2E2E", "#2A3438"]), vc = pick(v, ["#5A4A32", "#4A3A40", "#4A5040"], 1);
      const vine = (i: number) => range(12).map((k) => [-330 + k * 60, -60 - i * 70 + 36 * Math.sin(k * 0.9 + i * 1.7 + 0.15 * Math.sin(t * 1.2 + i))] as const);
      return (
        <g>
          {Shape("M -350 0 Q -360 -160 -280 -220 Q -220 -330 -120 -300 Q -40 -400 60 -330 Q 160 -390 240 -290 Q 350 -250 350 0 Z", c, { hi: "M -300 -200 Q -240 -300 -140 -290" })}
          {rep(range(4), (i) => { const pts = vine(i).filter(([x, y]) => y > -300 - 60 * Math.cos((x / 350) * 1.4) + 60);
            if (pts.length < 2) return <g />;
            return <g>
              {Stroke(pts.map(([x, y], k) => `${k ? "L" : "M"} ${x} ${y}`).join(" "), vc, 8, 6)}
              {rep(pts.filter((_, k) => k % 2 === 0), ([x, y], k) => <path d={`M ${x - 7} ${y - 3} L ${x + (k % 2 ? 6 : -6)} ${y - 22} L ${x + 7} ${y - 3} Z`} fill={vc} stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
            </g>; })}
          {rep([[-200, -180], [40, -250], [210, -140]] as const, ([x, y]) => <g>
            <ellipse cx={x - 26} cy={y + 10} rx={16} ry={8} fill={LEAF_D} stroke={INK} strokeWidth={3} transform={`rotate(-25 ${x - 26} ${y + 10})`} />
            <circle cx={x} cy={y} r={20} fill={RED} {...s} strokeWidth={4} />
            <path d={`M ${x - 8} ${y + 2} Q ${x - 6} ${y - 10} ${x + 4} ${y - 8} Q ${x + 10} ${y} ${x} ${y + 6}`} fill="none" stroke={RED_D} strokeWidth={3} strokeLinecap="round" />
          </g>)}
        </g>
      );
    } },
  // ── wizard room ─────────────────────────────────────────────────────────────
  "floating-spellbook": { d: "open spellbook floating above a stone pedestal, its pages turning by themselves, glowing runes circling it (sách phép bay lơ lửng)", r: "",
    g: { w: 320, h: 460 },
    b: (t, v, night) => {
      const cv = pick(v, ["#5A2A6A", "#2A4A6A", "#6A2A2A"]), gc = pick(v, ["#C9A8FF", "#8FE9FF", "#FFD27A"]);
      const y = -290 + 12 * Math.sin(t * 1.5), ph = (t * 0.4) % 1, pc = Math.cos(Math.PI * ph);
      return (
        <g>
          {Box(-70, -20, 140, 20, STONE_D, { sw: 6 })}
          {Box(-40, -150, 80, 130, STONE, { grain: "v" })}
          {Box(-70, -172, 140, 24, STONE_L, { sw: 6 })}
          {Glow(0, y - 20, 150, gc, night ? 1.4 : 0.7)}
          {Shape(`M -130 ${y + 20} L -122 ${y - 50} L 0 ${y - 38} L 122 ${y - 50} L 130 ${y + 20} L 0 ${y + 30} Z`, cv, { sw: 6 })}
          {rep([-1, 1], (d) => <g>
            {Shape(`M ${d * 118} ${y + 10} Q ${d * 60} ${y - 8} ${d * 4} ${y + 18} L ${d * 4} ${y - 40} Q ${d * 60} ${y - 66} ${d * 112} ${y - 46} Z`, PAPER, { sw: 4 })}
            {rep(range(4), (k) => L(`M ${d * 24} ${y - 34 + k * 12} Q ${d * 60} ${y - 50 + k * 13} ${d * 96} ${y - 40 + k * 12}`, 2.5, dk(PAPER, 0.4)))}
          </g>)}
          <g transform={`translate(4 0) scale(${pc} 1)`}>
            {Shape(`M 112 ${y + 8} Q 60 ${y - 10} 0 ${y + 16} L 0 ${y - 42} Q 60 ${y - 68} 108 ${y - 50} Z`, pc > 0 ? lt(PAPER, 0.2) : dk(PAPER, 0.08), { sw: 4 })}
          </g>
          {rep(range(4), (i) => { const a = t * 0.8 + (i * Math.PI) / 2, x = 120 * Math.cos(a), yy = y - 100 + 24 * Math.sin(a);
            return Stroke(pick(i, [`M ${x - 10} ${yy} A 10 10 0 1 0 ${x + 10} ${yy} A 10 10 0 1 0 ${x - 10} ${yy} M ${x} ${yy - 10} L ${x} ${yy + 10}`, `M ${x} ${yy - 11} L ${x + 10} ${yy + 8} L ${x - 10} ${yy + 8} Z M ${x} ${yy - 2} L ${x} ${yy + 3}`, `M ${x} ${yy - 12} L ${x + 8} ${yy} L ${x} ${yy + 12} L ${x - 8} ${yy} Z M ${x - 8} ${yy} L ${x + 8} ${yy}`, `M ${x - 8} ${yy - 10} L ${x + 8} ${yy + 10} M ${x + 8} ${yy - 10} L ${x - 8} ${yy + 10} M ${x - 10} ${yy} L ${x + 10} ${yy}`], i), lt(gc, 0.4), 3, 4); })}
        </g>
      );
    } },
  "wizard-staff-stand": { d: "wooden stand holding a gnarled wizard's staff topped by a glowing crystal orb, a pointed star-spangled hat hanging on its peg (giá gậy phù thủy)", r: "",
    g: { w: 260, h: 640 },
    b: (t, v, night) => {
      const oc = pick(v, ["#8FE0FF", "#C9A8FF", "#9CFF9A"]), hc = pick(v, ["#2C3E8A", "#5A2A6A", "#2A4A3A"], 1), p = 0.8 + 0.2 * Math.sin(t * 3);
      return (
        <g>
          {Box(-100, -24, 200, 24, WOOD_D, { sw: 6 })}
          {Rod(70, -24, 70, -380, WOOD, 14)}
          {Rod(70, -370, 96, -384, WOOD_D, 8)}
          {Shape("M 40 -350 L 100 -364 L 82 -480 Q 70 -500 60 -478 Z", hc, { sw: 5, hi: "M 54 -362 L 70 -470" })}
          <ellipse cx={70} cy={-356} rx={44} ry={10} fill={hc} stroke={INK} strokeWidth={4} transform="rotate(-12 70 -356)" />
          {Spark(66, -410, 9, YELLOW)}{Spark(82, -440, 6, YELLOW)}
          {Rod(-10, -340, 70, -340, WOOD_D, 8)}
          {Stroke("M -10 -14 Q 6 -200 -8 -400 Q -20 -470 0 -520", "#7A5A3A", 14, 8)}
          {L("M -6 -120 l 8 -6 M -2 -260 l -8 -8 M -8 -420 l 8 -6", 4, dk("#7A5A3A", 0.4))}
          {Glow(0, -566, 110, oc, (night ? 1.4 : 0.7) * p)}
          {Stroke("M 0 -520 Q -40 -540 -30 -580 M 0 -520 Q 40 -540 30 -580 M 0 -520 Q 6 -540 0 -548", "#7A5A3A", 7, 6)}
          <circle cx={0} cy={-570} r={32} fill={oc} {...s} strokeWidth={6} />
          <path d={`M ${-16 * Math.cos(t * 1.5)} -582 Q 0 ${-570 + 12 * Math.sin(t * 1.5)} ${16 * Math.cos(t * 1.5)} -560`} fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" />
          {Glint(-18, -578, 0.6)}
          {rep(range(3), (i) => { const a = t * 1.4 + (i * 2 * Math.PI) / 3; return Spark(56 * Math.cos(a), -570 + 18 * Math.sin(a), 6, lt(oc, 0.5)); })}
        </g>
      );
    } },
  "armillary-sphere": { d: "brass armillary sphere on a stand, its rings slowly turning around a tiny globe — an astronomer's or wizard's instrument (quả cầu thiên văn)", r: "",
    g: { w: 300, h: 440 },
    b: (t) => {
      const cy = -300, a = t * 0.7;
      return (
        <g>
          {rep([-1, 1], (d) => Rod(0, -110, d * 90, -4, dk(BRASS, 0.15), 10))}
          {Rod(0, -110, 0, -20, dk(BRASS, 0.15), 10)}
          {Box(-30, -130, 60, 22, BRASS, { sw: 5 })}
          {Rod(0, -130, 0, -180, BRASS, 12)}
          {Stroke(`M -124 ${cy} Q -124 -180 0 -180 Q 124 -180 124 ${cy}`, BRASS, 8, 8)}
          {Ring(0, cy, 110 * Math.abs(Math.cos(a + 1.2)), 110, 0, lt(BRASS, 0.1))}
          {Rod(-40, cy + 104, 40, cy - 104, METAL_D, 5)}
          <circle cx={0} cy={cy} r={26} fill="#3D6B8F" {...s} strokeWidth={5} />
          <path d={`M ${-14 + 8 * Math.sin(a)} ${cy - 10} q 10 -6 14 4 q -4 10 -14 6 Z M ${4 + 8 * Math.sin(a)} ${cy + 6} q 8 0 6 8 q -8 2 -6 -8 Z`} fill={LEAF} stroke={INK} strokeWidth={2} />
          {Ring(0, cy, 110, 30, -23)}
          {Ring(0, cy, 110 * Math.abs(Math.sin(a)), 110, 20)}
          {Ring(0, cy, 110, 110, 0, dk(BRASS, 0.08))}
          {Rod(-20, cy - 112, -24, cy - 132, METAL_D, 5)}
          <path d={`M -30 ${cy - 134} L -24 ${cy - 154} L -18 ${cy - 134} Z`} fill={BRASS} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "magic-hourglass": { d: "ornate brass-and-wood hourglass with glowing enchanted sand trickling down, sparkles inside (đồng hồ cát phép thuật)", r: "",
    g: { w: 220, h: 340 },
    b: (t, v, night) => {
      const sc = pick(v, ["#C9A0FF", "#FFD27A", "#7FE8FF"]), p = (t / 12) % 1, yt = -250 + 76 * p;
      const hw = (y: number) => 8 + 46 * ((-170 - y) / 126);
      return (
        <g>
          {Glow(0, -165, 120, sc, night ? 1.2 : 0.5)}
          <path d="M -56 -296 Q -56 -200 -8 -168 Q -56 -132 -56 -24 L 56 -24 Q 56 -132 8 -168 Q 56 -200 56 -296 Z" fill="#E4F2F8" />
          <path d={`M ${-hw(yt)} ${yt} L ${hw(yt)} ${yt} L 6 -170 L -6 -170 Z`} fill={sc} stroke={dk(sc, 0.35)} strokeWidth={3} strokeLinejoin="round" />
          <rect x={-2.5} y={-170} width={5} height={130 - 60 * p} fill={sc} />
          <path d={`M -52 -26 L 52 -26 L 52 -36 Q 0 ${-46 - 80 * p} -52 -36 Z`} fill={sc} stroke={dk(sc, 0.35)} strokeWidth={3} strokeLinejoin="round" />
          {rep(range(3), (i) => Spark(-24 + i * 24, -90 - 30 * Math.sin(t * 1.3 + i * 2), 5 + 2 * Math.sin(t * 3 + i), WHITE))}
          <path d="M -56 -296 Q -56 -200 -8 -168 Q -56 -132 -56 -24 L 56 -24 Q 56 -132 8 -168 Q 56 -200 56 -296 Z" fill="none" {...s} strokeWidth={5} />
          <path d="M -40 -280 Q -40 -220 -20 -196" fill="none" stroke={WHITE} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
          {rep([-1, 1], (d) => Rod(d * 76, -296, d * 76, -24, WOOD_D, 10))}
          {Box(-94, -320, 188, 26, BRASS, { sw: 6 })}
          {Box(-94, -26, 188, 26, BRASS, { sw: 6 })}
          {rep([-1, 1], (d) => <circle cx={d * 76} cy={-326} r={8} fill={lt(BRASS, 0.2)} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
};
