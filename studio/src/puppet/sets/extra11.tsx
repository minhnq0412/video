/** Eleventh batch (2026-12-10): Vietnamese daily life (bánh chưng pot, rice-paper racks, fish-sauce vats, hat stall, street
 *  barber, wedding tent, Tết flower cart, lion head), fairy-tale pieces (pea mattresses, giant teacup, wizard tower, troll
 *  bridge, ice throne, cloud castle), sea / history (pirate ship, ship's wheel, crow's nest, paifang, great wall), modern
 *  (ferris wheel, carousel, food truck, tower crane, wind turbine, tram, TV camera) and nature (volcano, iceberg, geyser,
 *  mangrove). Drawn with sets/mat.tsx materials, origin at the ground centre, y up negative. */
import React from "react";
import { C, CREAM, DARK, E, GOLD, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, PINK, type PropDef, RED, STRAW, Steam, WATER, WHITE, YELLOW, range, rep, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, Stones, Tuft, Turned, dk, lt, pick } from "./mat";

const WOODS = ["#8A5A32", "#9A6A3C", "#7E5A3E", "#A97B4A"] as const;
const STONE_C = ["#B9B3A6", "#A9A49A", "#C4B9A2", "#9A9A92"] as const;
const BRIGHT = ["#E0503A", "#3D7FC0", "#E8B83A", "#4FA05A", "#C0508A", "#7A5AC0"] as const;
const IRON = "#3A3F47", STEEL = "#C9D0D6", ICE = "#CFEAF4", ICE_D = "#8EC4DA", SEA = "#5FA8CF";

/** a band of water at the foot of a piece, with a few crests */
const Water = (w: number, t: number, c = SEA) => (
  <g>
    <path d={`M ${-w / 2} -30 Q ${-w / 4} ${-44 + 6 * Math.sin(t * 2)} 0 -30 T ${w / 2} -30 L ${w / 2} 10 L ${-w / 2} 10 Z`} fill={c} {...s} strokeWidth={5} />
    {rep(range(4), (i) => <path d={`M ${-w / 2 + 60 + i * (w - 120) / 3} ${-12 + (i % 2) * 8} q 20 -8 40 0`} fill="none" stroke={WHITE} strokeWidth={5} strokeLinecap="round" />)}
  </g>
);
/** a nón lá (conical hat) seen from the side */
const Hat = (x: number, y: number, k = 1, c = "#E8D49A") => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M -60 0 L 0 -40 L 60 0 Q 0 10 -60 0 Z" fill={c} {...s} strokeWidth={4} />
    {rep([-30, 0, 30], (x2) => <path d={`M ${x2} ${-20 + Math.abs(x2) * 0.6} L 0 -40`} stroke={dk(c, 0.25)} strokeWidth={2} />)}
  </g>
);
/** a pumpkin: ribbed, with a stem */
const Pumpkin = (x: number, y: number, r: number, c = "#E8893A") => (
  <g>
    <ellipse cx={x} cy={y - r * 0.8} rx={r * 1.15} ry={r * 0.8} fill={c} {...s} strokeWidth={5} />
    {rep([-0.55, 0, 0.55], (k) => <path d={`M ${x + k * r} ${y - r * 1.55} Q ${x + k * r * 1.6} ${y - r * 0.8} ${x + k * r} ${y - r * 0.02}`} fill="none" stroke={dk(c, 0.3)} strokeWidth={4} />)}
    <path d={`M ${x} ${y - r * 1.55} q 6 -20 20 -26`} fill="none" stroke="#5E7A34" strokeWidth={9} strokeLinecap="round" />
  </g>
);
/** a cottony cloud bank */
const CloudBank = (cx: number, cy: number, w: number, c = "#F7F4EC") => {
  const n = 6;
  return <g>{rep(range(n), (i) => { const x = cx - w / 2 + (i + 0.5) * (w / n), r = (w / n) * (0.65 + 0.25 * Math.sin(i * 2.1)); return <circle cx={x} cy={cy - r * 0.4} r={r} fill={c} {...s} strokeWidth={5} />; })}
    <rect x={cx - w / 2 - 10} y={cy - 30} width={w + 20} height={50} fill={c} />
    <path d={`M ${cx - w / 2} ${cy + 20} L ${cx + w / 2} ${cy + 20}`} {...thin} strokeWidth={5} /></g>;
};

export const EXTRA11: Record<string, PropDef> = {
  // ── Vietnamese daily life ──────────────────────────────────────────────
  "banh-chung-pot": { d: "huge pot boiling bánh chưng over a wood fire, steam rising, square leaf parcels stacked beside (Tết night)", r: "beside",
    g: { w: 560, h: 520 },
    b: (t) => (
      <g>
        {rep([-120, 0, 120], (x, i) => <path key={i} d={`M ${x - 40} -10 L ${x + 40} -60`} stroke="#6E4524" strokeWidth={22} strokeLinecap="round" />)}
        {Glow(0, -40, 150, "#FF9A3A", 0.6)}
        {rep([-80, 0, 80], (x, i) => <path key={`f${i}`} d={`M ${x - 26} -30 Q ${x} ${-110 - 20 * Math.sin(t * 6 + i)} ${x + 26} -30 Z`} fill={i % 2 ? "#FFD43B" : "#FF8A2A"} {...s} strokeWidth={4} />)}
        {Shape("M -190 -60 L 190 -60 L 170 -360 L -170 -360 Z", "#3E3A36", { shade: "M 100 -60 L 190 -60 L 170 -360 L 90 -360 Z" })}
        {Box(-200, -385, 400, 34, "#55504A", { rx: 10 })}
        {rep([-1, 1], (k) => <path d={`M ${k * 200} -330 q ${k * 40} 0 ${k * 40} 30`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />)}
        {Steam(t, -60, -400, 1.3)}{Steam(t + 1.3, 60, -410, 1.1)}
        {rep([[230, 0], [300, 0], [265, -56]] as const, ([x, y], i) => <g key={`b${i}`}>{Box(x - 32, y - 56, 64, 56, "#4F8F45", { sw: 4 })}<path d={`M ${x} ${y - 56} L ${x} ${y} M ${x - 32} ${y - 28} L ${x + 32} ${y - 28}`} stroke="#E8D49A" strokeWidth={5} /></g>)}
      </g>
    ) },
  "rice-paper-rack": { d: "bamboo drying racks in the sun covered with round white rice-paper sheets (bánh tráng phơi)", r: "beside",
    g: { w: 800, h: 360 },
    b: (_t, v) => (
      <g>
        {rep([-1, 1], (k) => <g>{Rod(k * 360, 0, k * 330, -260, "#C9B45A", 12)}{Rod(k * 260, 0, k * 240, -300, "#C9B45A", 12)}</g>)}
        {Shape("M -380 -230 L 380 -230 L 340 -330 L -340 -330 Z", "#D8C78A")}
        {rep(range(12), (i) => <path d={`M ${-370 + i * 66} -232 L ${-332 + i * 61} -328`} stroke="#A8964A" strokeWidth={3} />)}
        {rep(range(10), (i) => { const x = -300 + (i % 5) * 150 + (i >= 5 ? 40 : 0), y = i >= 5 ? -255 : -300; return <ellipse cx={x} cy={y} rx={66} ry={20} fill={pick((v ?? 0) + i, ["#FBF6EA", "#F6EFDA", "#FFFBF0"])} stroke={dk("#F6EFDA", 0.3)} strokeWidth={3} />; })}
      </g>
    ) },
  "fish-sauce-vats": { d: "row of big wooden fish-sauce vats bound with rattan hoops, a ladle and a clay jar (nhà thùng nước mắm)", r: "beside",
    g: { w: 760, h: 440 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return <g>
        {rep([-240, 0, 240], (x, i) => <g>
          {Shape(`M ${x - 110} -20 L ${x - 120} -400 L ${x + 120} -400 L ${x + 110} -20 Z`, i === 1 ? lt(w, 0.06) : w, { shade: `M ${x + 50} -20 L ${x + 55} -400 L ${x + 120} -400 L ${x + 110} -20 Z` })}
          {rep([-360, -220, -80], (y) => <path d={`M ${x - 118} ${y} Q ${x} ${y + 14} ${x + 118} ${y}`} fill="none" stroke="#C9A85A" strokeWidth={12} />)}
          <ellipse cx={x} cy={-400} rx={120} ry={18} fill={dk(w, 0.35)} {...s} strokeWidth={5} />
        </g>)}
        {Rod(200, -480, 280, -390, "#7E5A3E", 10)}<ellipse cx={200} cy={-488} rx={26} ry={12} fill="#7E5A3E" {...s} strokeWidth={4} />
        {Shape("M 330 0 Q 290 -60 320 -120 L 380 -120 Q 410 -60 370 0 Z", "#A8623A")}
      </g>;
    } },
  "conical-hat-stall": { d: "market stall piled with nón lá conical hats, some hanging from a pole, a seller's counter in front", r: "counter",
    g: { w: 660, h: 600, top: 150, front: true },
    b: (_t, v) => (
      <g>
        {rep([-1, 1], (k) => Rod(k * 300, 0, k * 300, -560, "#7E5A3E", 18))}{Rod(-320, -540, 320, -540, "#7E5A3E", 16)}
        {rep(range(6), (i) => <g><path d={`M ${-250 + i * 100} -540 L ${-250 + i * 100} -500`} {...thin} />{Hat(-250 + i * 100, -460, 0.75, pick((v ?? 0) + i, ["#E8D49A", "#F0DEA8", "#DCC488"]))}</g>)}
      </g>
    ),
    f: (_t, v) => (
      <g>
        {Box(-300, -150, 600, 150, pick(v, WOODS), { grain: "h" })}
        {rep(range(5), (i) => Hat(-200 + i * 100, -150 - (i % 2) * 18, 0.9))}
        {rep(range(3), (i) => Hat(-100 + i * 100, -186, 0.85, "#F0DEA8"))}
      </g>
    ) },
  "street-barber": { d: "sidewalk barber: a mirror nailed to a tree trunk, a folding chair, a towel and clippers on a stool (cắt tóc vỉa hè)", r: "seat seat_front chair",
    g: { w: 560, h: 720, seat: 120 },
    b: () => (
      <g>
        {Shape("M 150 0 Q 170 -360 150 -720 L 260 -720 Q 240 -360 270 0 Z", "#7E5A3E", { shade: "M 220 0 Q 230 -360 220 -720 L 260 -720 Q 240 -360 270 0 Z" })}
        {Box(130, -560, 120, 150, "#C9D0D6", { rx: 8 })}<rect x={142} y={-548} width={96} height={126} fill="#DDEFF6" stroke={INK} strokeWidth={3} />{Glint(165, -530)}
        {Rod(-60, -120, -40, 0, IRON, 10)}{Rod(60, -120, 40, 0, IRON, 10)}{Rod(-60, -120, -70, -300, IRON, 10)}
        {Box(-80, -130, 160, 22, "#3D6B8F", { rx: 6 })}{Box(-80, -310, 30, 190, "#3D6B8F", { rx: 6 })}
        {Box(-260, -110, 110, 20, "#C8352E", { rx: 4 })}{Rod(-245, -90, -245, 0, "#C8352E", 10)}{Rod(-165, -90, -165, 0, "#C8352E", 10)}
        {Box(-240, -140, 70, 30, "#2A2E35", { rx: 6 })}<rect x={-160} y={-128} width={40} height={18} fill={WHITE} stroke={INK} strokeWidth={3} />
      </g>
    ) },
  "wedding-tent": { d: "Vietnamese wedding tent (rạp cưới): metal frame draped in pink and white cloth with ribbons and a red double-happiness sign", r: "bg_furniture blocking",
    g: { w: 960, h: 760 },
    b: (t) => (
      <g>
        {rep([-440, -150, 150, 440], (x) => Rod(x, 0, x, -600, "#D8D0C6", 14))}
        {Shape("M -480 -580 L 0 -760 L 480 -580 Z", "#F7C6D4", { shade: "M 0 -760 L 480 -580 L 300 -580 Z" })}
        {rep(range(8), (i) => <path d={`M ${-480 + i * 120} -580 q 60 ${50 + 6 * Math.sin(t + i)} 120 0`} fill="#FBF6EA" {...s} strokeWidth={4} />)}
        {rep([-440, 440], (x) => <path d={`M ${x} -580 Q ${x + (x < 0 ? 50 : -50)} -300 ${x} -40`} fill="none" stroke="#F7C6D4" strokeWidth={36} strokeLinecap="round" />)}
        {Box(-90, -540, 180, 120, RED, { rx: 10 })}<text x={0} y={-450} textAnchor="middle" fontSize={92} fontWeight={900} fill={GOLD}>囍</text>
        {rep([-300, 300], (x) => <g><path d={`M ${x} -560 q -20 30 0 60 q 20 30 0 60`} fill="none" stroke={RED} strokeWidth={8} />{C(x, -440, 16, PINK, 4)}</g>)}
      </g>
    ) },
  "tet-flower-cart": { d: "bicycle cart loaded with a pink peach-blossom branch and kumquat pots, riding to the Tết flower market", r: "beside",
    g: { w: 780, h: 640 },
    b: (t) => (
      <g>
        {rep([-260, 220], (x) => <g><circle cx={x} cy={-70} r={70} fill="none" {...s} strokeWidth={9} /><circle cx={x} cy={-70} r={10} fill={IRON} />{rep([0, 45, 90, 135], (a) => <path d={`M ${x + 64 * Math.cos(a * Math.PI / 180)} ${-70 + 64 * Math.sin(a * Math.PI / 180)} L ${x - 64 * Math.cos(a * Math.PI / 180)} ${-70 - 64 * Math.sin(a * Math.PI / 180)}`} stroke={INK} strokeWidth={3} />)}</g>)}
        {Rod(-260, -70, -100, -70, IRON, 10)}{Rod(-100, -70, -150, -210, IRON, 10)}{Rod(-150, -210, -260, -70, IRON, 10)}{Rod(-150, -210, -170, -260, IRON, 8)}<path d="M -200 -262 L -140 -262" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        {Rod(-100, -70, 300, -70, IRON, 10)}
        {Box(-60, -160, 380, 90, "#C9B45A", { grain: "v" })}
        {Shape("M 0 -160 L 20 -230 L 100 -230 L 120 -160 Z", "#B5643C")}
        <g transform={`rotate(${2 * Math.sin(t * 1.5)} 60 -230)`}>{rep([[60, -230, 10, -520], [60, -230, 140, -560], [60, -230, -40, -440]] as const, ([a, b, c, d]) => Rod(a, b, c, d, "#5A3A2A", 8))}
          {rep(range(14), (i) => C(-20 + ((i * 47) % 180), -420 - ((i * 71) % 150), 16, i % 3 ? "#F4A6BC" : "#F7C6D4", 3))}</g>
        {Shape("M 180 -160 L 195 -220 L 285 -220 L 300 -160 Z", "#B5643C")}
        <circle cx={240} cy={-300} r={80} fill={LEAF_D} {...s} strokeWidth={5} />{rep(range(9), (i) => C(190 + (i % 3) * 50, -340 + Math.floor(i / 3) * 40, 12, "#F29A2E", 3))}
      </g>
    ) },
  "lion-dance-head": { d: "big colourful lion-dance head (đầu lân) with mirror forehead, fluffy fringe and a long cloth tail on the floor, a drum beside", r: "beside",
    g: { w: 560, h: 440 },
    b: (t) => (
      <g>
        {Shape("M 80 -60 Q 200 -120 300 -40 Q 220 0 80 0 Z", "#E8B83A")}{rep(range(4), (i) => <path d={`M ${100 + i * 50} -50 l 20 40`} stroke={RED} strokeWidth={8} />)}
        <g transform={`rotate(${3 * Math.sin(t * 3)} -60 -60)`}>
          {Shape("M -240 -40 Q -260 -300 -60 -380 Q 140 -300 120 -40 Z", RED, { shade: "M 40 -340 Q 140 -300 120 -40 L 60 -40 Z" })}
          {C(-60, -290, 36, "#DDEFF6", 5)}{Glint(-70, -300)}
          {rep([-130, 10], (x) => <g>{E(x, -200, 46, 40, WHITE, 5)}{C(x + 6, -198, 20, INK, 0)}</g>)}
          {Shape("M -200 -110 Q -60 -40 80 -110 L 60 -60 Q -60 -10 -180 -60 Z", WHITE)}
          {rep(range(9), (i) => C(-240 + i * 45, -380 + Math.abs(i - 4) * 18, 22, i % 2 ? "#FFD43B" : WHITE, 3))}
          <path d="M -120 -330 Q -60 -380 0 -330" fill="none" stroke={GOLD} strokeWidth={10} />
        </g>
        <g transform="translate(-300 0)">{Box(-20, -120, 120, 120, "#B5643C", { rx: 14 })}<ellipse cx={40} cy={-120} rx={60} ry={14} fill={CREAM} {...s} strokeWidth={4} /></g>
      </g>
    ) },
  "rooftop-water-tank": { d: "stainless-steel water tank lying on a steel stand on a rooftop, pipes running down (bồn nước inox)", r: "beside",
    g: { w: 440, h: 560 },
    b: () => (
      <g>
        {rep([-150, 150], (x) => <g>{Rod(x, 0, x, -260, METAL_D, 14)}{Rod(x - 60, 0, x - 60, -260, METAL_D, 12)}</g>)}{Rod(-220, -260, 220, -260, METAL_D, 14)}{Rod(-210, -130, 210, -130, METAL_D, 10)}
        <rect x={-220} y={-540} width={440} height={270} rx={135} fill={STEEL} {...s} />
        {rep([-120, 0, 120], (x) => <path d={`M ${x} -538 L ${x} -272`} stroke={dk(STEEL, 0.2)} strokeWidth={4} />)}
        <path d="M -180 -500 L 180 -500" stroke={WHITE} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
        {Rod(200, -300, 200, 0, "#E8E4DA", 14)}{Rod(200, -300, 160, -300, "#E8E4DA", 14)}{Box(-30, -570, 60, 34, METAL_D, { rx: 6 })}
      </g>
    ) },
  "betel-tray": { d: "low lacquered tray stand with betel leaves, sliced areca nuts and a lime pot (khay trầu cau, offered to guests)", r: "beside",
    g: { w: 320, h: 230 },
    b: () => (
      <g>
        {Turned(0, 0, -110, "#8E1E1E", 26)}<ellipse cx={0} cy={-6} rx={70} ry={14} fill="#8E1E1E" {...s} strokeWidth={4} />
        {Shape("M -150 -120 L 150 -120 L 130 -150 L -130 -150 Z", "#8E1E1E", { hi: "M -120 -146 L 120 -146" })}
        {rep(range(5), (i) => <path d={`M ${-110 + i * 26} -150 q 20 -50 40 0 Z`} fill={LEAF} {...s} strokeWidth={3} />)}
        {rep(range(4), (i) => <ellipse cx={30 + i * 22} cy={-160} rx={14} ry={10} fill="#E8D49A" {...s} strokeWidth={3} />)}
        {C(110, -170, 22, WHITE, 4)}
      </g>
    ) },

  // ── fairy tale ─────────────────────────────────────────────────────────
  "pea-mattress-stack": { d: "tall wobbly stack of twelve colourful mattresses with a ladder and one tiny pea at the bottom (princess and the pea)", r: "beside",
    g: { w: 520, h: 760 },
    b: (t, v) => (
      <g>
        {Rod(-240, 0, -200, -620, "#9A6A3C", 12)}{Rod(-180, 0, -140, -620, "#9A6A3C", 12)}{rep(range(9), (i) => Rod(-236 + i * 4, -60 - i * 64, -176 + i * 4, -60 - i * 64, "#9A6A3C", 8))}
        {rep(range(12), (i) => { const sway = 6 * Math.sin(t * 1.2 + i * 0.4) * (i / 12), c = pick((v ?? 0) + i, BRIGHT); return <g transform={`translate(${sway + ((i * 37) % 30) - 15} 0)`}>{Box(-160, -62 - i * 52, 320, 52, c, { rx: 22 })}<path d={`M -140 ${-36 - i * 52} L 140 ${-36 - i * 52}`} stroke={lt(c, 0.4)} strokeWidth={4} strokeDasharray="12 10" /></g>; })}
        {Rod(-160, -10, 160, -10, "#7E5A3E", 20)}{C(40, -20, 9, "#6FB84A", 3)}
      </g>
    ) },
  "giant-teacup": { d: "giant teacup big enough to sit in, on a saucer, with a curly handle and steam (wonderland tea party)", r: "inside seat",
    g: { w: 600, h: 400, seat: 140 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-20} rx={300} ry={40} fill={WHITE} {...s} />
        {Steam(t, -60, -330, 1.4)}{Steam(t + 1, 80, -320, 1.2)}
        <ellipse cx={0} cy={-300} rx={220} ry={40} fill="#C49A6A" {...s} strokeWidth={5} />
      </g>
    ),
    f: () => (
      <g>
        <path d="M 210 -260 Q 330 -250 300 -160 Q 270 -100 200 -120" fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" />
        <path d="M 210 -260 Q 330 -250 300 -160 Q 270 -100 200 -120" fill="none" stroke="#F4D8E0" strokeWidth={26} strokeLinecap="round" />
        {Shape("M -220 -300 Q -230 -60 -60 -40 L 60 -40 Q 230 -60 220 -300 Q 0 -250 -220 -300 Z", "#F4D8E0", { shade: "M 120 -280 Q 220 -300 220 -300 Q 230 -60 60 -40 L 40 -40 Q 160 -100 120 -280 Z" })}
        {rep([-120, 0, 120], (x) => <circle cx={x} cy={-160} r={22} fill="#E87A9A" stroke={INK} strokeWidth={3} />)}
        <path d="M -216 -230 Q 0 -190 216 -230" fill="none" stroke={GOLD} strokeWidth={8} />
      </g>
    ) },
  "wizard-tower": { d: "tall crooked stone wizard tower with a starry pointed roof, round windows glowing and a little balcony", r: "bg_furniture blocking",
    g: { w: 520, h: 1150 },
    b: (t, v) => {
      const st = pick(v, STONE_C);
      return <g>
        <path d="M -170 0 L -150 -800 L 150 -800 L 180 0 Z" fill={st} {...s} />
        <g clipPath="none">{Stones(-150, -790, 300, 780, st, { row: 70, seed: 23 })}</g>
        <path d="M -170 0 L -150 -800 L 150 -800 L 180 0" fill="none" {...s} />
        {Shape("M -200 -790 L 30 -1150 L 220 -790 Z", "#4A3A8E", { shade: "M 30 -1150 L 220 -790 L 100 -790 Z" })}
        {rep(range(6), (i) => <path d={`M ${-100 + i * 40} ${-850 - (i % 3) * 60} l 6 14 l 14 2 l -10 10 l 3 14 l -13 -7 l -13 7 l 3 -14 l -10 -10 l 14 -2 Z`} fill={YELLOW} stroke={INK} strokeWidth={2} />)}
        {rep([[-40, -640], [40, -400]] as const, ([x, y]) => <g>{Glow(x, y, 70, "#FFC75A", 0.5 + 0.2 * Math.sin(t * 2))}{C(x, y, 44, "#FFD87A", 6)}<path d={`M ${x - 44} ${y} L ${x + 44} ${y} M ${x} ${y - 44} L ${x} ${y + 44}`} stroke={INK} strokeWidth={4} /></g>)}
        {Box(-210, -540, 140, 22, "#7E5A3E")}{rep(range(4), (i) => Rod(-200 + i * 40, -540, -200 + i * 40, -600, "#7E5A3E", 6))}{Rod(-210, -600, -70, -600, "#7E5A3E", 6)}
        <path d="M -50 0 L -50 -150 Q 0 -200 50 -150 L 50 0 Z" fill="#5A3A22" {...s} />
      </g>;
    } },
  "troll-bridge": { d: "old humped stone bridge over a stream with a dark arch beneath (a troll could live there)", r: "blocking",
    g: { w: 920, h: 440 },
    b: (t, v) => {
      const st = pick(v, STONE_C);
      return <g>
        {Water(920, t)}
        <path d="M -460 -20 L -460 -300 Q 0 -440 460 -300 L 460 -20 L 230 -20 Q 230 -250 0 -250 Q -230 -250 -230 -20 Z" fill={st} {...s} />
        {Stones(-440, -360, 880, 330, st, { row: 56, seed: 9 })}
        <path d="M -230 -20 Q -230 -250 0 -250 Q 230 -250 230 -20 Z" fill="#2A2420" {...s} />
        {rep([-90, 90], (x) => <g>{C(x, -120, 10, "#FFD43B", 0)}</g>)}
        <path d="M -460 -300 Q 0 -440 460 -300" fill="none" {...s} strokeWidth={10} />
        {Tuft(-420, 1)}{Tuft(400, 0.8)}
      </g>;
    } },
  "witch-broom-rack": { d: "wooden rack of witches' brooms and pointed hats, a little shelf of potion bottles on top", r: "beside",
    g: { w: 440, h: 600 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return <g>
        {Rod(-200, 0, -200, -560, w, 18)}{Rod(200, 0, 200, -560, w, 18)}{Box(-220, -580, 440, 30, dk(w, 0.1), { grain: "h" })}{Rod(-200, -380, 200, -380, w, 14)}
        {rep(range(4), (i) => { const x = -140 + i * 92; return <g>{Rod(x, -380, x + 10, -40, "#8A5A32", 10)}{Shape(`M ${x - 30} -40 L ${x + 50} -40 L ${x + 40} 0 L ${x - 20} 0 Z`, STRAW)}<path d={`M ${x - 18} -30 L ${x - 10} 0 M ${x + 10} -36 L ${x + 12} 0 M ${x + 34} -30 L ${x + 30} 0`} stroke={dk(STRAW, 0.3)} strokeWidth={3} /></g>; })}
        {rep([-120, 60], (x, i) => <g>{Shape(`M ${x - 70} -580 L ${x + 70} -580 L ${x + 10} -740 Z`, i ? "#4A3A8E" : DARK)}<path d={`M ${x - 52} -604 L ${x + 52} -604`} stroke={i ? GOLD : "#7A4E8C"} strokeWidth={12} /></g>)}
        {rep(range(3), (i) => <path d={`M ${140 + i * 24} -580 l -8 -40 l 4 -16 l 10 0 l 4 16 l -8 40 Z`} fill={pick((v ?? 0) + i, ["#7A4E8C", "#4FA05A", "#3D7FC0"])} {...s} strokeWidth={3} />)}
      </g>;
    } },
  "ice-throne": { d: "throne carved of glittering ice with tall crystal spikes behind (snow queen's palace)", r: "seat seat_front chair",
    g: { w: 560, h: 800, seat: 150 },
    b: (t) => (
      <g>
        {rep([-200, -110, 0, 110, 200], (x, i) => Shape(`M ${x - 50} -150 L ${x} ${-520 - (2 - Math.abs(i - 2)) * 130} L ${x + 50} -150 Z`, i % 2 ? ICE : lt(ICE, 0.3), { shade: `M ${x} ${-520 - (2 - Math.abs(i - 2)) * 130} L ${x + 50} -150 L ${x + 15} -150 Z` }))}
        {rep(range(5), (i) => Glint(-160 + i * 80, -300 - (i % 2) * 120, 1 + 0.4 * Math.sin(t * 3 + i)))}
        {/* the block of the seat stays behind the sitter: the legs hang in front of it */}
        {Shape("M -220 -150 L 220 -150 L 200 0 L -200 0 Z", ICE, { shade: "M 110 -150 L 220 -150 L 200 0 L 100 0 Z" })}
        {Shape("M -240 -170 L 240 -170 L 220 -140 L -220 -140 Z", lt(ICE, 0.4))}
        {Shape("M -280 0 L 280 0 L 260 -30 L -260 -30 Z", ICE_D)}
      </g>
    ),
    f: () => (
      <g>
        {rep([-1, 1], (k) => Shape(`M ${k * 210} -140 L ${k * 270} -140 L ${k * 262} -300 L ${k * 222} -300 Z`, ICE_D, { shade: `M ${k * 245} -140 L ${k * 270} -140 L ${k * 262} -300 L ${k * 245} -300 Z` }))}
        {rep([-1, 1], (k) => Shape(`M ${k * 200} -300 L ${k * 280} -300 L ${k * 240} -360 Z`, lt(ICE, 0.3)))}
      </g>
    ) },
  "cloud-castle": { d: "fairy-tale castle floating on a bank of clouds, pastel towers with flags (castle in the sky)", r: "bg_furniture blocking",
    g: { w: 940, h: 960 },
    b: (t) => (
      <g>
        <g transform={`translate(0 ${6 * Math.sin(t)})`}>
          {rep([[-260, 520], [260, 520], [0, 720]] as const, ([x, h], i) => <g>
            {Box(x - 70, -200 - h, 140, h, i === 2 ? "#F4D8E0" : "#E8E0F4", { rx: 4 })}
            {Shape(`M ${x - 90} ${-200 - h} L ${x} ${-200 - h - 200} L ${x + 90} ${-200 - h} Z`, i === 2 ? "#7A5AC0" : "#C0508A")}
            {Rod(x, -200 - h - 200, x, -200 - h - 280, INK, 5)}<path d={`M ${x} ${-200 - h - 280} l 60 ${16 + 6 * Math.sin(t * 3 + i)} l -60 20 Z`} fill={YELLOW} {...s} strokeWidth={3} />
            {C(x, -200 - h * 0.7, 26, "#FFD87A", 5)}
          </g>)}
          {Box(-330, -480, 660, 290, "#F0EAF8", { rx: 4 })}{rep(range(9), (i) => Box(-330 + i * 76, -520, 44, 44, "#F0EAF8", { sw: 5 }))}
          <path d="M -60 -190 L -60 -330 Q 0 -390 60 -330 L 60 -190 Z" fill="#7A5AC0" {...s} />
        </g>
        {CloudBank(0, -130, 940)}{CloudBank(-200, -40, 540, "#EEEAF2")}{CloudBank(260, -30, 480, "#EEEAF2")}
      </g>
    ) },
  "glass-slipper-pedestal": { d: "gold pedestal with a velvet cushion holding a sparkling glass slipper", r: "beside",
    g: { w: 280, h: 400 },
    b: (t) => (
      <g>
        {Shape("M -90 0 L 90 0 L 60 -40 L -60 -40 Z", GOLD)}{Turned(0, -40, -250, GOLD, 50)}{Shape("M -100 -250 L 100 -250 L 90 -280 L -90 -280 Z", GOLD)}
        {Shape("M -110 -280 Q -120 -330 -60 -330 L 60 -330 Q 120 -330 110 -280 Z", "#8E1E5E")}{rep([-100, 100], (x) => C(x, -290, 12, GOLD, 3))}
        <path d="M -60 -335 Q -70 -380 -20 -380 Q 10 -360 40 -340 L 70 -340 L 70 -332 L -60 -332 Z" fill="#DDEFF6" fillOpacity={0.8} {...s} strokeWidth={4} />
        {Glint(-30, -370, 1 + 0.5 * Math.sin(t * 4))}{Glint(50, -350, 0.7 + 0.4 * Math.sin(t * 4 + 2))}
      </g>
    ) },
  "pumpkin-patch": { d: "patch of fat orange pumpkins of all sizes among curly vines and big leaves", r: "beside",
    g: { w: 780, h: 280 },
    b: (_t, v) => (
      <g>
        <path d="M -380 -20 Q -200 -60 0 -30 T 380 -30" fill="none" stroke="#5E7A34" strokeWidth={8} />
        {rep(range(6), (i) => <path d={`M ${-320 + i * 130} -60 q -40 -60 10 -90 q 50 30 -10 90 Z`} fill={i % 2 ? LEAF : LEAF_D} {...s} strokeWidth={4} />)}
        {rep(range(7), (i) => Pumpkin(-330 + i * 110 + ((i * 23) % 30), 0, 34 + ((i * 41 + (v ?? 0)) % 50), i % 3 === 2 ? "#E8A83A" : "#E8893A"))}
      </g>
    ) },
  "lantern-tree": { d: "broad tree hung with dozens of glowing paper lanterns on strings (festival / wishing tree)", r: "blocking",
    g: { w: 760, h: 900 },
    b: (t) => (
      <g>
        {Shape("M -50 0 Q -40 -250 -70 -420 L 70 -420 Q 40 -250 60 0 Z", "#6E4A2C", { shade: "M 20 0 Q 30 -250 30 -420 L 70 -420 Q 40 -250 60 0 Z" })}
        {rep([[-60, -400, -260, -560], [60, -400, 260, -580], [0, -420, 0, -700]] as const, ([a, b, c, d]) => Rod(a, b, c, d, "#6E4A2C", 22))}
        {rep([[-200, -640, 150], [200, -660, 150], [0, -760, 170], [-330, -520, 110], [330, -540, 110]] as const, ([x, y, r], i) => <circle cx={x} cy={y} r={r} fill={i % 2 ? LEAF_D : LEAF} {...s} />)}
        {rep(range(10), (i) => { const x = -330 + i * 74, y0 = -560 + ((i * 53) % 120), len = 60 + ((i * 31) % 70), sw2 = 4 * Math.sin(t * 1.4 + i);
          return <g transform={`rotate(${sw2} ${x} ${y0})`}><path d={`M ${x} ${y0} L ${x} ${y0 + len}`} {...thin} strokeWidth={3} />{Glow(x, y0 + len + 26, 40, "#FFB04A", 0.5)}<ellipse cx={x} cy={y0 + len + 26} rx={22} ry={28} fill={i % 3 ? RED : "#E8B83A"} {...s} strokeWidth={4} /></g>; })}
      </g>
    ) },

  // ── sea and history ────────────────────────────────────────────────────
  "pirate-ship": { d: "wooden sailing ship with patched sails, a striped flag, cannons ports and a figurehead, low deck rail (pirates / sea adventure)", r: "inside blocking",
    g: { w: 1040, h: 980, seat: 120 },
    b: (t, v) => {
      const w = pick(v, WOODS);
      return <g>
        {Rod(-120, -150, -120, -900, dk(w, 0.15), 22)}{Rod(220, -150, 220, -760, dk(w, 0.15), 20)}
        <g transform={`translate(0 ${4 * Math.sin(t * 1.3)})`}>
          {Shape("M -340 -820 Q -120 -760 100 -820 L 90 -430 Q -120 -480 -330 -430 Z", "#EDE0C2", { shade: "M -10 -800 Q 40 -810 100 -820 L 90 -430 Q 40 -440 -10 -450 Z" })}
          {Stitch("M -200 -700 L -120 -700 L -120 -620 L -200 -620 Z", "#9A8A6A", 4)}
          {Shape("M 30 -700 Q 220 -650 380 -700 L 370 -400 Q 220 -440 40 -400 Z", "#EDE0C2")}
          {Rod(-120, -900, -20, -880, INK, 4)}<path d={`M -120 -910 l 110 ${10 + 8 * Math.sin(t * 3)} l -110 40 Z`} fill={RED} {...s} strokeWidth={4} /><path d="M -120 -892 l 80 8" stroke={WHITE} strokeWidth={6} />
        </g>
        {Rod(-120, -900, -480, -170, "#6E5A40", 3)}{Rod(220, -760, 500, -170, "#6E5A40", 3)}
      </g>;
    },
    f: (t, v) => {
      const w = pick(v, WOODS);
      return <g transform={`translate(0 ${4 * Math.sin(t * 1.3)})`}>
        {Shape("M -540 -330 Q -500 -60 -300 -20 L 320 -20 Q 500 -60 560 -360 L 470 -300 Q 420 -170 300 -150 L -300 -145 Q -430 -170 -470 -290 Z", w, { shade: "M -500 -110 Q -400 -30 -300 -20 L 320 -20 Q 470 -30 520 -130 Z" })}
        <path d="M -470 -290 Q -430 -170 -300 -150 L 300 -150 Q 420 -170 470 -300" fill="none" stroke={dk(w, 0.35)} strokeWidth={10} />
        {rep(range(9), (i) => Rod(-380 + i * 95, -150 - (Math.abs(i - 4) ** 2) * 6, -380 + i * 95, -190 - (Math.abs(i - 4) ** 2) * 6, dk(w, 0.15), 8))}
        {rep(range(5), (i) => Box(-260 + i * 120, -120, 50, 40, "#2A2420", { rx: 6 }))}
        {Shape("M 550 -340 Q 620 -360 640 -420 Q 620 -330 570 -300 Z", GOLD)}
        {Water(1080, t)}
      </g>;
    } },
  "ship-wheel": { d: "wooden ship's steering wheel with eight handles on a pedestal, a brass compass beside", r: "beside",
    g: { w: 360, h: 520 },
    b: (t, v) => {
      const w = pick(v, WOODS), a = 10 * Math.sin(t * 0.7);
      return <g>
        {Shape("M -60 0 L 60 0 L 40 -300 L -40 -300 Z", dk(w, 0.1))}
        <g transform={`rotate(${a} 0 -380)`}>
          {rep(range(8), (i) => { const an = (i * Math.PI) / 4; return Rod(Math.cos(an) * 30, -380 + Math.sin(an) * 30, Math.cos(an) * 170, -380 + Math.sin(an) * 170, w, 14); })}
          <circle cx={0} cy={-380} r={120} fill="none" stroke={INK} strokeWidth={34} /><circle cx={0} cy={-380} r={120} fill="none" stroke={w} strokeWidth={22} />
          {C(0, -380, 34, GOLD, 5)}
        </g>
        <g transform="translate(140 0)">{Turned(0, 0, -160, "#B08A4A", 24)}{C(0, -180, 30, GOLD, 5)}<path d="M 0 -200 L 6 -180 L 0 -160 L -6 -180 Z" fill={RED} /></g>
      </g>;
    } },
  "treasure-map-table": { d: "captain's table with an unrolled treasure map, a compass, a spyglass and a candle", r: "table table_set",
    g: { w: 640, h: 300, seat: 190, front: true },
    b: (t) => (
      <g>
        {Shape("M -220 -200 L 200 -206 Q 230 -220 210 -236 L -210 -232 Q -240 -218 -220 -200 Z", "#E8D7A8")}
        <path d="M -140 -214 Q -60 -230 0 -212 T 120 -220" fill="none" stroke="#8E5A3A" strokeWidth={4} strokeDasharray="10 8" /><path d="M 110 -230 l 20 20 m 0 -20 l -20 20" stroke={RED} strokeWidth={6} />
        {Rod(-260, -212, -150, -236, "#B08A4A", 14)}{C(170, -220, 22, GOLD, 4)}
        <g transform="translate(-280 -200)">{Box(-20, -40, 40, 40, "#B08A4A", { rx: 4 })}<rect x={-8} y={-110} width={16} height={70} fill={CREAM} {...s} strokeWidth={3} />{Glow(0, -124, 50, "#FFC75A", 0.6)}<path d={`M 0 -112 Q ${-10 + 3 * Math.sin(t * 8)} -130 0 -150 Q 10 -130 0 -112 Z`} fill="#FFB43A" /></g>
      </g>
    ),
    f: (_t, v) => { const w = pick(v, WOODS); return <g>{rep([-260, 260], (x) => Turned(x, 0, -180, dk(w, 0.15), 30))}{Box(-310, -200, 620, 34, w, { grain: "h" })}{Box(-280, -166, 560, 30, dk(w, 0.15))}</g>; } },
  "crows-nest": { d: "tall ship's mast with rope ladders and a round lookout basket (crow's nest) at the top", r: "blocking",
    g: { w: 400, h: 1250 },
    b: (t, v) => {
      const w = pick(v, WOODS);
      return <g>
        {Rod(0, 0, 0, -1250, dk(w, 0.1), 34)}{Rod(-220, -800, 220, -800, w, 20)}
        {rep([-1, 1], (k) => <g>{Rod(k * 180, 0, k * 40, -1000, "#7E6A4A", 5)}{rep(range(12), (i) => Rod(k * (180 - i * 11.6), -i * 83, k * (150 - i * 11.6), -i * 83, "#7E6A4A", 4))}</g>)}
        {Shape("M -120 -1000 L 120 -1000 L 100 -1100 L -100 -1100 Z", w, { shade: "M 50 -1000 L 120 -1000 L 100 -1100 L 50 -1100 Z" })}
        {rep(range(6), (i) => <path d={`M ${-100 + i * 40} -1100 L ${-96 + i * 38} -1000`} stroke={dk(w, 0.3)} strokeWidth={3} />)}
        <path d={`M 0 -1250 l 120 ${14 + 8 * Math.sin(t * 3)} l -120 30 Z`} fill={RED} {...s} strokeWidth={4} />
      </g>;
    } },
  paifang: { d: "Chinese memorial archway (paifang) with three openings, red pillars and green-tiled curved roofs", r: "blocking",
    g: { w: 920, h: 820 },
    b: () => (
      <g>
        {rep([-380, -150, 150, 380], (x) => <g>{Box(x - 26, -620, 52, 620, RED, { grain: "v" })}{Box(x - 46, -60, 92, 60, "#9A9A92", { rx: 4 })}</g>)}
        {Box(-420, -640, 840, 60, "#3E6A8E")}{Box(-400, -560, 800, 40, GOLD)}
        {Box(-120, -760, 240, 100, "#3E6A8E")}<rect x={-80} y={-740} width={160} height={60} fill={GOLD} {...s} strokeWidth={4} />
        {rep([[-460, 460, -660, 70], [-160, 160, -780, 60]] as const, ([a, b, y, h]) => <g>
          <path d={`M ${a - 40} ${y} Q ${a} ${y - 10} ${a + 20} ${y - h} L ${b - 20} ${y - h} Q ${b} ${y - 10} ${b + 40} ${y} Z`} fill="#3E8A5A" {...s} />
          <path d={`M ${a - 40} ${y} q -10 -20 0 -40 M ${b + 40} ${y} q 10 -20 0 -40`} fill="none" {...s} />
          {rep(range(10), (i) => <path d={`M ${a + 20 + i * (b - a - 40) / 9} ${y - h} L ${a + i * (b - a) / 9} ${y - 4}`} stroke={dk("#3E8A5A", 0.3)} strokeWidth={3} />)}
        </g>)}
      </g>
    ) },
  "great-wall": { d: "stretch of the Great Wall of China with crenellated top, a watch tower and steps going up the hill", r: "blocking",
    g: { w: 1040, h: 640 },
    b: (_t, v) => {
      const st = pick(v, STONE_C);
      return <g>
        <path d="M -520 0 L -520 -260 L 160 -380 L 520 -520 L 520 0 Z" fill={st} {...s} />
        {Stones(-510, -500, 1020, 490, st, { row: 64, seed: 41 })}
        <path d="M -520 0 L -520 -260 L 160 -380 L 520 -520 L 520 0" fill="none" {...s} />
        {rep(range(9), (i) => { const x = -500 + i * 72, y = -260 - (i * 72 + 20) * (120 / 680); return Box(x, y - 46, 40, 46, st, { sw: 5 }); })}
        {Box(160, -640, 240, 280, lt(st, 0.08))}<path d="M 240 -360 L 240 -460 Q 280 -500 320 -460 L 320 -360 Z" fill="#2A2420" {...s} />
        {rep(range(5), (i) => Box(150 + i * 54, -680, 36, 40, lt(st, 0.08), { sw: 5 }))}
      </g>;
    } },
  sundial: { d: "stone sundial on a carved pedestal, the bronze pointer casting a shadow line", r: "beside",
    g: { w: 280, h: 320 },
    b: (_t, v) => {
      const st = pick(v, STONE_C);
      return <g>
        {Shape("M -90 0 L 90 0 L 70 -40 L -70 -40 Z", st)}{Turned(0, -40, -220, st, 60)}
        <ellipse cx={0} cy={-236} rx={130} ry={30} fill={lt(st, 0.15)} {...s} />
        {rep(range(9), (i) => { const a = Math.PI + (i * Math.PI) / 8; return <path d={`M ${Math.cos(a) * 90} ${-236 + Math.sin(a) * 20} L ${Math.cos(a) * 116} ${-236 + Math.sin(a) * 26}`} stroke={INK} strokeWidth={3} />; })}
        <path d="M 0 -236 L 70 -230" stroke="#3A3020" strokeWidth={6} opacity={0.4} />
        {Shape("M -10 -236 L 10 -236 L -30 -320 Z", "#B08A4A")}
      </g>;
    } },

  // ── modern ─────────────────────────────────────────────────────────────
  "ferris-wheel": { d: "big Ferris wheel slowly turning, coloured gondolas hanging level, lights on the rim (fair, amusement park)", r: "bg_furniture blocking",
    g: { w: 920, h: 1120 },
    b: (t) => {
      const a = t * 8, R = 420, cy = -620;
      return <g>
        {rep([-1, 1], (k) => Rod(k * 300, 0, 0, cy, "#C9D0D6", 26))}
        <g transform={`rotate(${a} 0 ${cy})`}>
          <circle cx={0} cy={cy} r={R} fill="none" stroke={INK} strokeWidth={22} /><circle cx={0} cy={cy} r={R} fill="none" stroke="#E8E4DA" strokeWidth={12} />
          {rep(range(12), (i) => { const an = (i * Math.PI) / 6; return <g><path d={`M 0 ${cy} L ${Math.cos(an) * R} ${cy + Math.sin(an) * R}`} stroke="#C9D0D6" strokeWidth={8} />{C(Math.cos(an + 0.26) * R, cy + Math.sin(an + 0.26) * R, 8, YELLOW, 2)}</g>; })}
        </g>
        {rep(range(8), (i) => { const an = (i * Math.PI) / 4 + (a * Math.PI) / 180, x = Math.cos(an) * R, y = cy + Math.sin(an) * R;
          return <g>{Rod(x, y, x, y + 40, IRON, 5)}{Shape(`M ${x - 46} ${y + 40} L ${x + 46} ${y + 40} L ${x + 40} ${y + 110} L ${x - 40} ${y + 110} Z`, BRIGHT[i % BRIGHT.length]!)}<rect x={x - 30} y={y + 50} width={60} height={26} fill="#DDEFF6" stroke={INK} strokeWidth={3} /></g>; })}
        {C(0, cy, 40, GOLD, 6)}{Box(-120, -60, 240, 60, "#C0508A", { rx: 8 })}
      </g>;
    } },
  carousel: { d: "merry-go-round with a striped canopy, golden poles and painted horses bobbing up and down", r: "beside blocking",
    g: { w: 900, h: 780 },
    b: (t) => (
      <g>
        {Box(-430, -60, 860, 60, "#E8D49A", { rx: 10 })}
        {Box(-40, -640, 80, 580, "#E8E0C8")}
        {Shape("M -450 -620 L 0 -780 L 450 -620 Z", RED, { shade: "M 0 -780 L 450 -620 L 225 -620 Z" })}
        {rep(range(6), (i) => <path d={`M 0 -780 L ${-450 + i * 180 + 90} -620`} stroke={WHITE} strokeWidth={30} opacity={0.8} />)}
        {rep(range(10), (i) => <path d={`M ${-450 + i * 90} -620 q 45 40 90 0`} fill={i % 2 ? WHITE : YELLOW} {...s} strokeWidth={4} />)}
      </g>
    ),
    f: (t) => (
      <g>
        {rep([-300, -100, 100, 300], (x, i) => { const bob = 30 * Math.sin(t * 2 + i * 1.6); return <g>
          {Rod(x, -600, x, -60, GOLD, 10)}
          <g transform={`translate(${x} ${-260 + bob})`}>
            {Shape("M -80 0 Q -90 -60 -40 -60 L 50 -60 Q 70 -110 100 -110 Q 120 -90 100 -60 Q 90 -20 70 0 Z", pick(i, [WHITE, "#F4D8E0", "#E8E0F4", "#FBEFD0"]))}
            {rep([-60, -20, 30, 60], (lx) => Rod(lx, 0, lx + (lx < 0 ? -10 : 10), 60, pick(i, [WHITE, "#F4D8E0", "#E8E0F4", "#FBEFD0"]), 12))}
            <path d="M -20 -60 Q 0 -80 20 -60" fill={BRIGHT[i]!} {...s} strokeWidth={4} /><path d="M 70 -100 q -30 10 -40 40" fill="none" stroke={GOLD} strokeWidth={8} />
          </g>
        </g>; })}
      </g>
    ) },
  "food-truck": { d: "colourful food truck with a serving hatch, a striped awning, a menu board and a little queue sign", r: "beside blocking",
    g: { w: 940, h: 600 },
    b: (_t, v) => {
      const c = pick(v, ["#E8B83A", "#4FA05A", "#3D7FC0", "#E0503A"]);
      return <g>
        {Shape("M -440 -80 L -440 -520 Q -440 -560 -400 -560 L 300 -560 L 300 -80 Z", c, { shade: "M -440 -160 L 300 -160 L 300 -80 L -440 -80 Z" })}
        {Shape("M 300 -80 L 300 -420 L 400 -420 L 460 -260 L 460 -80 Z", dk(c, 0.1))}<path d="M 320 -400 L 390 -400 L 440 -270 L 320 -270 Z" fill="#DDEFF6" {...s} strokeWidth={5} />
        <rect x={-380} y={-460} width={560} height={200} rx={10} fill="#2A2420" {...s} />
        {rep(range(3), (i) => <g><circle cx={-300 + i * 160} cy={-330} r={30} fill={pick((v ?? 0) + i, ["#E8893A", "#F4D8E0", "#C49A6A"])} {...s} strokeWidth={3} /></g>)}
        {rep(range(7), (i) => <path d={`M ${-400 + i * 86} -470 L ${-400 + i * 86} -540 L ${-314 + i * 86} -540 L ${-314 + i * 86} -470 Q ${-357 + i * 86} -440 ${-400 + i * 86} -470 Z`} fill={i % 2 ? WHITE : RED} {...s} strokeWidth={4} />)}
        {Box(-390, -270, 580, 30, METAL, { rx: 4 })}
        {rep([-300, 300], (x) => <g>{C(x, -80, 70, DARK)}{C(x, -80, 30, METAL, 5)}</g>)}
        <g transform="translate(-520 0)">{Rod(0, 0, 0, -140, IRON, 8)}{Box(-50, -260, 100, 130, "#2A2420", { rx: 6 })}{rep(range(3), (i) => <path d={`M -30 ${-230 + i * 34} L 30 ${-230 + i * 34}`} stroke={WHITE} strokeWidth={5} />)}</g>
      </g>;
    } },
  "tower-crane": { d: "tall yellow construction tower crane with a long jib, a counterweight and a hook lowering a load", r: "bg_furniture blocking",
    g: { w: 1000, h: 1400 },
    b: (t) => {
      const hy = -700 + 60 * Math.sin(t * 0.5);
      return <g>
        {Box(-90, -60, 180, 60, "#9A9A92")}
        <rect x={-50} y={-1200} width={100} height={1140} fill="none" stroke={INK} strokeWidth={16} /><rect x={-50} y={-1200} width={100} height={1140} fill="none" stroke={YELLOW} strokeWidth={8} />
        {rep(range(14), (i) => <path d={`M -50 ${-60 - i * 81} L 50 ${-141 - i * 81}`} stroke={YELLOW} strokeWidth={6} />)}
        {Box(-300, -1240, 800, 40, YELLOW)}{Box(-320, -1240, 120, 100, "#6A6F76")}{Box(40, -1200, 70, 60, "#DDEFF6")}
        {Rod(0, -1360, -300, -1240, IRON, 5)}{Rod(0, -1360, 500, -1240, IRON, 5)}{Rod(0, -1200, 0, -1360, YELLOW, 16)}
        {Rod(380, -1200, 380, hy, IRON, 4)}<path d={`M 380 ${hy} q 0 30 -20 30`} fill="none" stroke={INK} strokeWidth={8} />
        {Box(300, hy + 30, 160, 60, "#B5643C", { grain: "h" })}
      </g>;
    } },
  "solar-panels": { d: "rows of tilted blue solar panels on metal frames in a field", r: "beside",
    g: { w: 800, h: 300 },
    b: () => (
      <g>
        {rep([[-200, 0], [200, 0], [0, -60]] as const, ([x, y], i) => <g transform={`translate(${x} ${y})`}>
          {Rod(-140, 0, -140, -120, METAL_D, 10)}{Rod(140, 0, 140, -60, METAL_D, 10)}
          <path d="M -200 -110 L 200 -40 L 220 -150 L -180 -220 Z" fill="#2C4E7A" {...s} />
          {rep(range(5), (k) => <path d={`M ${-190 + k * 80} ${-112 + k * 14} L ${-170 + k * 80} ${-222 + k * 14}`} stroke="#8EB4E0" strokeWidth={3} />)}
          <path d="M -190 -165 L 210 -95" stroke="#8EB4E0" strokeWidth={3} />{Glint(-120, -190)}
        </g>)}
      </g>
    ) },
  "wind-turbine": { d: "tall white wind turbine with three slowly turning blades", r: "bg_furniture",
    g: { w: 560, h: 1350 },
    b: (t) => (
      <g>
        {Shape("M -40 0 L 40 0 L 16 -1000 L -16 -1000 Z", WHITE, { shade: "M 10 0 L 40 0 L 16 -1000 L 4 -1000 Z" })}
        {Box(-50, -1040, 120, 60, WHITE, { rx: 20 })}
        <g transform={`rotate(${t * 40} -40 -1010)`}>{rep([0, 120, 240], (a) => <path d={`M -40 -1010 Q -20 -1060 -40 -1290 Q -80 -1060 -40 -1010 Z`} fill={WHITE} {...s} strokeWidth={5} transform={`rotate(${a} -40 -1010)`} />)}</g>
        {C(-40, -1010, 20, "#E8E4DA", 5)}
      </g>
    ) },
  "satellite-dish": { d: "big white satellite dish on a steel mount pointing at the sky, a blinking light", r: "beside",
    g: { w: 500, h: 560 },
    b: (t) => (
      <g>
        {Box(-120, -60, 240, 60, "#9A9A92")}{Rod(0, -60, 0, -260, METAL_D, 26)}
        <g transform="rotate(-30 0 -300)">
          <path d="M -230 -300 Q 0 -120 230 -300 Q 0 -230 -230 -300 Z" fill={WHITE} {...s} />
          <ellipse cx={0} cy={-300} rx={230} ry={40} fill={lt("#DDE4EA", 0.2)} {...s} />
          {Rod(0, -290, 0, -470, METAL_D, 8)}{Rod(-120, -300, 0, -470, METAL_D, 5)}{Rod(120, -300, 0, -470, METAL_D, 5)}{C(0, -480, 16, METAL_D, 4)}
        </g>
        {C(0, -60 - 20, 0, RED, 0)}<circle cx={90} cy={-80} r={12} fill={Math.sin(t * 4) > 0 ? RED : "#5A1E1E"} {...s} strokeWidth={3} />
      </g>
    ) },
  tram: { d: "old city tram car on rails with a pantograph, big windows and a destination sign", r: "blocking",
    g: { w: 980, h: 600 },
    b: (_t, v) => {
      const c = pick(v, ["#C8352E", "#E8B83A", "#3E8A5A", "#3D6B8F"]);
      return <g>
        <path d="M -500 -10 L 500 -10" stroke={METAL_D} strokeWidth={10} />
        {Rod(-100, -480, 0, -560, IRON, 6)}{Rod(100, -480, 0, -560, IRON, 6)}<path d="M -80 -560 L 80 -560" stroke={INK} strokeWidth={8} />
        {Shape("M -460 -60 L -460 -440 Q -460 -480 -420 -480 L 420 -480 Q 460 -480 460 -440 L 460 -60 Z", c, { shade: "M -460 -150 L 460 -150 L 460 -60 L -460 -60 Z" })}
        <path d="M -460 -200 L 460 -200" stroke={CREAM} strokeWidth={20} />
        {rep(range(6), (i) => <rect x={-420 + i * 140} y={-420} width={110} height={170} rx={10} fill="#DDEFF6" {...s} strokeWidth={5} />)}
        {Box(-120, -478, 240, 50, "#2A2420", { rx: 6 })}<rect x={-100} y={-468} width={200} height={30} fill={YELLOW} opacity={0.85} />
        {rep([-320, -200, 200, 320], (x) => C(x, -50, 38, DARK))}
      </g>;
    } },
  "tv-camera": { d: "big studio TV camera on a wheeled tripod with a viewfinder and a red tally light", r: "beside",
    g: { w: 360, h: 540 },
    b: (t) => (
      <g>
        {rep([-1, 0, 1], (k) => <g>{Rod(0, -280, k * 150, -20, METAL_D, 14)}{C(k * 150, -14, 16, DARK, 4)}</g>)}{Rod(0, -280, 0, -360, METAL_D, 20)}
        {Box(-160, -500, 260, 140, "#2A2E35", { rx: 14 })}{Box(100, -480, 80, 100, "#3A3F47", { rx: 10 })}<ellipse cx={180} cy={-430} rx={20} ry={44} fill="#5A7A9A" {...s} strokeWidth={5} />
        {Box(-200, -540, 90, 60, "#3A3F47", { rx: 6 })}{C(-80, -520, 10, Math.sin(t * 3) > -0.6 ? RED : "#5A1E1E", 3)}
        {Rod(-160, -420, -260, -380, METAL_D, 10)}
      </g>
    ) },
  "studio-lights": { d: "two softbox studio lights on tall stands with cables (photo / TV studio)", r: "beside noblock",
    g: { w: 640, h: 640 },
    b: () => (
      <g>
        {rep([-240, 240], (x, i) => <g>
          {rep([-1, 0, 1], (k) => Rod(x, -200, x + k * 90, 0, IRON, 8))}{Rod(x, -200, x, -480, IRON, 10)}
          <g transform={`rotate(${i ? -20 : 20} ${x} -500)`}>{Shape(`M ${x - 110} -620 L ${x + 110} -620 L ${x + 70} -480 L ${x - 70} -480 Z`, "#2A2E35")}<rect x={x - 100} y={-612} width={200} height={20} fill="#FFF6D8" stroke={INK} strokeWidth={4} /></g>
          {Glow(x, -630, 120, "#FFF2C8", 0.35)}
        </g>)}
        <path d="M -240 0 Q 0 30 240 0" fill="none" stroke={INK} strokeWidth={6} />
      </g>
    ) },

  // ── nature ─────────────────────────────────────────────────────────────
  volcano: { d: "smoking volcano with glowing lava running down its slopes and a red crater (eruption, island of fire)", r: "bg_furniture blocking",
    g: { w: 1040, h: 820 },
    b: (t) => (
      <g>
        {rep(range(4), (i) => { const k = ((t * 0.3 + i / 4) % 1); return <circle cx={-20 + 40 * Math.sin(i * 2 + t)} cy={-640 - k * 220} r={50 + k * 80} fill="#8A847E" opacity={0.75 * (1 - k)} {...s} strokeWidth={4} strokeOpacity={1 - k} />; })}
        {Shape("M -520 0 L -120 -620 L 120 -620 L 520 0 Z", "#6E5A4E", { shade: "M 40 -620 L 120 -620 L 520 0 L 220 0 Z" })}
        <ellipse cx={0} cy={-620} rx={120} ry={24} fill="#E8503A" {...s} />{Glow(0, -630, 160, "#FF7A3A", 0.6 + 0.2 * Math.sin(t * 3))}
        {rep([[-60, -600, -200, -260], [40, -600, 140, -320], [0, -600, -20, -400]] as const, ([a, b, c, d], i) => <path d={`M ${a} ${b} Q ${(a + c) / 2 + 30} ${(b + d) / 2} ${c} ${d}`} fill="none" stroke={i % 2 ? "#FF9A3A" : "#E8503A"} strokeWidth={26 - i * 4} strokeLinecap="round" />)}
        {rep(range(5), (i) => Box(-460 + i * 200, -40 - (i % 2) * 20, 70, 40, "#5A4A40", { rx: 14 }))}
      </g>
    ) },
  iceberg: { d: "towering iceberg floating in a cold sea, much more ice hidden under the waterline", r: "blocking",
    g: { w: 920, h: 640 },
    b: (t) => (
      <g>
        <path d="M -380 -30 L -300 60 L 300 70 L 400 -30 Z" fill={ICE_D} opacity={0.5} {...s} strokeOpacity={0.4} />
        {Shape("M -380 -40 L -300 -300 L -160 -360 L -60 -620 L 60 -500 L 160 -560 L 300 -280 L 400 -40 Z", ICE, { shade: "M 60 -500 L 160 -560 L 300 -280 L 400 -40 L 140 -40 L 120 -300 Z" })}
        <path d="M -160 -360 L -120 -200 L -200 -60 M 60 -500 L 20 -300" fill="none" stroke={ICE_D} strokeWidth={6} />
        {Glint(-80, -520)}{Glint(140, -480, 0.7)}
        {Water(920, t, "#3E7FAF")}
      </g>
    ) },
  geyser: { d: "geyser shooting a tall plume of hot water and steam from a rocky hole", r: "beside",
    g: { w: 400, h: 920 },
    b: (t) => {
      const h = 600 + 160 * Math.max(0, Math.sin(t * 1.4));
      return <g>
        {Shape(`M -40 -40 Q -60 ${-h * 0.5} -20 ${-h} Q 0 ${-h - 50} 20 ${-h} Q 60 ${-h * 0.5} 40 -40 Z`, "#DDEFF6")}
        {rep(range(5), (i) => <circle cx={(i - 2) * 50 + 20 * Math.sin(t * 2 + i)} cy={-h - 30 + (i % 2) * 40} r={60 + (i % 3) * 16} fill={WHITE} opacity={0.85} {...s} strokeWidth={4} />)}
        {Steam(t, -100, -200, 1.4)}{Steam(t + 1.2, 110, -260, 1.2)}
        {rep([-140, -60, 60, 140], (x, i) => Shape(`M ${x - 60} 0 Q ${x - 50} ${-60 - (i % 2) * 30} ${x} ${-70 - (i % 2) * 30} Q ${x + 50} ${-60} ${x + 60} 0 Z`, i % 2 ? "#B9B3A6" : "#A9A49A"))}
        <ellipse cx={0} cy={-30} rx={60} ry={14} fill="#7FC0E0" {...s} strokeWidth={4} />
      </g>;
    } },
  "mangrove-roots": { d: "mangrove tree standing on arching stilt roots above shallow brackish water", r: "blocking",
    g: { w: 760, h: 860 },
    b: (t) => (
      <g>
        {Water(760, t, "#6FA8A0")}
        {rep([-260, -170, -80, 80, 170, 260], (x) => <path d={`M ${x} -20 Q ${x * 0.6} -260 0 -320`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />)}
        {rep([-260, -170, -80, 80, 170, 260], (x) => <path d={`M ${x} -20 Q ${x * 0.6} -260 0 -320`} fill="none" stroke="#7E5A3E" strokeWidth={14} strokeLinecap="round" />)}
        {Shape("M -40 -300 Q -30 -460 -50 -560 L 50 -560 Q 30 -460 40 -300 Z", "#7E5A3E")}
        {rep([[-200, -640, 150], [180, -660, 160], [0, -760, 180], [-320, -560, 100], [310, -580, 100]] as const, ([x, y, r], i) => <circle cx={x} cy={y} r={r} fill={i % 2 ? LEAF_D : "#4F8F45"} {...s} />)}
        {rep(range(8), (i) => <ellipse cx={-280 + i * 80} cy={-640 + ((i * 37) % 90)} rx={20} ry={10} fill={LEAF_L} />)}
      </g>
    ) },
  "bird-bath": { d: "stone bird bath on a pedestal with water and a little bird drinking", r: "beside",
    g: { w: 300, h: 340 },
    b: (t, v) => {
      const st = pick(v, STONE_C);
      return <g>
        {Shape("M -80 0 L 80 0 L 60 -40 L -60 -40 Z", st)}{Turned(0, -40, -200, st, 46)}
        {Shape("M -140 -200 Q 0 -150 140 -200 L 130 -230 L -130 -230 Z", st)}<ellipse cx={0} cy={-228} rx={124} ry={18} fill={WATER} {...s} strokeWidth={4} />
        <g transform={`translate(90 -232) rotate(${8 * Math.sin(t * 2)})`}><ellipse cx={0} cy={-22} rx={26} ry={18} fill="#8E6A4A" {...s} strokeWidth={4} /><circle cx={-22} cy={-36} r={13} fill="#8E6A4A" {...s} strokeWidth={4} /><path d="M -34 -36 l -12 4 l 12 3 Z" fill={YELLOW} /><path d="M 22 -22 l 22 -10 l -6 16 Z" fill="#6E4A3A" {...s} strokeWidth={3} /></g>
        {Tuft(-120, 0.6)}
      </g>;
    } },
};
