/** batch 30 (2026-12-13): meals, tables and cooking, Vietnamese family life first — the family meal tray on the floor,
 *  feast tables (Tết, đám giỗ, wedding, birthday, lazy susan), hot pot and charcoal grill tables, street pots (bún riêu,
 *  phở stock, bánh cuốn), village stoves (bếp rơm, bếp củi with its smoking rack, clay stove with a sticky-rice steamer),
 *  kitchen corners (mortar bench, fish-sauce shelf, washing rice at the well, dishes by the water tank) and everyday
 *  snacks (bánh mì breakfast, office lunch box, midnight instant noodles). Steam, smoke and fire move with t. mat.tsx style. */
import React from "react";
import { BAMBOO, BAMBOO_D, CLAY, CREAM, DARK, Flame, GOLD, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, type PropDef, PINK, RED, RED_D, STONE, STONE_D, STRAW, Steam, TERRA, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, L, rep, range, s, thin } from "./kit";
import { Box, Candle, Glint, Glow, Rod, Shape, Stitch, Stones, dk, lt, pick } from "./mat";

const CLOTH_C = "#EFE6D2", WATER_C = "#8FC4DC";
const ALU = "#C9D0D6", RICE = "#FAF7EE", BROWN = "#8A4E26", CHICKEN = "#E8B84A", SOOT = "#2E2A28";
const PLASTIC = ["#2F7FD0", "#D23A3A", "#2FA36B", "#F0B429"] as const;
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;

/** bowl seen from the side, sitting at y; food = a mound above the rim, soup = a liquid surface in the rim */
const Bowl = (x: number, y: number, w: number, c = WHITE, food?: string, soup?: string, sw = 4) => {
  const h = w * 0.42;
  return (
    <g>
      {food && <path d={`M ${x - w * 0.44} ${y - h} Q ${x} ${y - h - w * 0.4} ${x + w * 0.44} ${y - h} Z`} fill={food} stroke={INK} strokeWidth={3} />}
      {Shape(`M ${x - w / 2} ${y - h} L ${x + w / 2} ${y - h} Q ${x + w * 0.46} ${y - h * 0.15} ${x + w * 0.18} ${y} L ${x - w * 0.18} ${y} Q ${x - w * 0.46} ${y - h * 0.15} ${x - w / 2} ${y - h} Z`, c, { sw })}
      {w >= 40 && <path d={`M ${x - w * 0.4} ${y - h * 0.62} Q ${x} ${y - h * 0.5} ${x + w * 0.4} ${y - h * 0.62}`} fill="none" stroke="#3D6B8F" strokeWidth={3} opacity={0.8} />}
      {soup && <ellipse cx={x} cy={y - h} rx={w * 0.46} ry={w * 0.09} fill={soup} stroke={INK} strokeWidth={3} />}
    </g>
  );
};
/** a flat plate seen low, resting at y (things on it sit at y − w·0.1) */
const Plate = (x: number, y: number, w: number, c = WHITE, sw = 4) => <ellipse cx={x} cy={y - w * 0.08} rx={w / 2} ry={w * 0.11} fill={c} {...s} strokeWidth={sw} />;
/** a whole fish lying on its side, centre (x, y) */
const Fish = (x: number, y: number, len: number, c = "#C9874A") => (
  <g>
    <path d={`M ${x + len * 0.38} ${y} L ${x + len * 0.56} ${y - len * 0.16} L ${x + len * 0.56} ${y + len * 0.12} Z`} fill={dk(c, 0.1)} {...s} strokeWidth={3.5} />
    <ellipse cx={x} cy={y} rx={len * 0.42} ry={len * 0.17} fill={c} {...s} strokeWidth={4} />
    {rep([-0.1, 0.06, 0.22], (u) => <path d={`M ${x + u * len} ${y - len * 0.12} q ${len * 0.04} ${len * 0.1} 0 ${len * 0.2}`} {...thin} strokeWidth={2.5} />)}
    <circle cx={x - len * 0.28} cy={y - len * 0.04} r={Math.max(3, len * 0.035)} fill={INK} />
    {rep([-0.2, 0.3], (u) => <path d={`M ${x + u * len - 6} ${y - len * 0.2} l 12 -2`} stroke={LEAF} strokeWidth={4} strokeLinecap="round" />)}
  </g>
);
/** boiled chicken (gà luộc) with a red chili flower, centre bottom at (x, y) */
const Chicken = (x: number, y: number, k = 1) => (
  <g>
    {rep([-1, 1], (d) => <ellipse cx={x + d * 34 * k} cy={y - 10 * k} rx={18 * k} ry={10 * k} fill={dk(CHICKEN, 0.08)} {...s} strokeWidth={4} />)}
    <path d={`M ${x - 50 * k} ${y - 8 * k} Q ${x - 54 * k} ${y - 56 * k} ${x} ${y - 58 * k} Q ${x + 54 * k} ${y - 56 * k} ${x + 50 * k} ${y - 8 * k} Z`} fill={CHICKEN} {...s} strokeWidth={5} />
    <path d={`M ${x - 40 * k} ${y - 36 * k} q 10 -14 26 -12`} fill="none" stroke={lt(CHICKEN, 0.5)} strokeWidth={5} strokeLinecap="round" />
    <path d={`M ${x + 40 * k} ${y - 40 * k} Q ${x + 62 * k} ${y - 70 * k} ${x + 52 * k} ${y - 84 * k}`} fill="none" stroke={INK} strokeWidth={16 * k} strokeLinecap="round" />
    <path d={`M ${x + 40 * k} ${y - 40 * k} Q ${x + 62 * k} ${y - 70 * k} ${x + 52 * k} ${y - 84 * k}`} fill="none" stroke={CHICKEN} strokeWidth={8 * k} strokeLinecap="round" />
    <path d={`M ${x + 46 * k} ${y - 90 * k} l 6 -10 l 6 8 l 6 -8 l 2 12 Z`} fill={RED} stroke={INK} strokeWidth={2.5} />
    <path d={`M ${x + 58 * k} ${y - 82 * k} l 12 4 l -10 6 Z`} fill={RED} stroke={INK} strokeWidth={2} />
  </g>
);
/** greens (rau muống / rau luộc) mound on a plate */
const Greens = (x: number, y: number, w: number) => (
  <g>
    <path d={`M ${x - w * 0.42} ${y} Q ${x - w * 0.3} ${y - w * 0.34} ${x} ${y - w * 0.36} Q ${x + w * 0.32} ${y - w * 0.34} ${x + w * 0.42} ${y} Z`} fill={LEAF} {...s} strokeWidth={4} />
    {rep([-0.25, 0, 0.22], (u) => <path d={`M ${x + u * w} ${y - 4} q ${w * 0.08} ${-w * 0.14} ${w * 0.02} ${-w * 0.26}`} fill="none" stroke={LEAF_D} strokeWidth={3} strokeLinecap="round" />)}
    {rep([-0.18, 0.12], (u) => <ellipse cx={x + u * w} cy={y - w * 0.22} rx={w * 0.08} ry={w * 0.04} fill={LEAF_L} />)}
  </g>
);
/** chopsticks pair lying from (x, y) */
const Sticks = (x: number, y: number, len = 90, dy = -10, c = "#E6C48A") => (
  <g>{rep([0, 8], (o) => <path d={`M ${x} ${y + o * 0.5} L ${x + len} ${y + dy + o}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
    {rep([0, 8], (o) => <path d={`M ${x} ${y + o * 0.5} L ${x + len} ${y + dy + o}`} stroke={c} strokeWidth={3.5} strokeLinecap="round" />)}</g>
);
/** a cooking pot: straight sides, rounded bottom at y, rim at y − h; lid colour or an open rim */
const Pot = (x: number, y: number, w: number, h: number, c = ALU, lid?: string) => (
  <g>
    {rep([-1, 1], (d) => <path d={`M ${x + (d * w) / 2} ${y - h * 0.82} q ${d * w * 0.14} 0 ${d * w * 0.13} ${h * 0.16}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
    {Shape(`M ${x - w / 2} ${y - h} L ${x + w / 2} ${y - h} L ${x + w / 2} ${y - h * 0.22} Q ${x + w / 2} ${y} ${x + w * 0.32} ${y} L ${x - w * 0.32} ${y} Q ${x - w / 2} ${y} ${x - w / 2} ${y - h * 0.22} Z`, c,
      { hi: `M ${x - w / 2 + 12} ${y - h + 14} L ${x - w / 2 + 12} ${y - h * 0.32}`, shade: `M ${x + w * 0.3} ${y - h + 6} L ${x + w / 2 - 4} ${y - h + 6} L ${x + w / 2 - 4} ${y - h * 0.24} Q ${x + w / 2 - 6} ${y - 6} ${x + w * 0.3} ${y - 6} Z` })}
    {lid ? <g>{Shape(`M ${x - w / 2 - 5} ${y - h} Q ${x} ${y - h - w * 0.34} ${x + w / 2 + 5} ${y - h} Z`, lid, { sw: 5 })}
      <ellipse cx={x} cy={y - h - w * 0.17} rx={w * 0.08} ry={w * 0.045} fill={dk(lid, 0.3)} {...s} strokeWidth={4} /></g>
      : <ellipse cx={x} cy={y - h} rx={w / 2} ry={w * 0.09} fill={dk(c, 0.45)} {...s} strokeWidth={5} />}
  </g>
);
/** liquid surface in an open pot / basin */
const Broth = (x: number, y: number, rx: number, c: string) => <ellipse cx={x} cy={y} rx={rx} ry={Math.max(6, rx * 0.16)} fill={c} {...s} strokeWidth={4} />;
const Bubbles = (t: number, x: number, y: number, w: number, c: string, n = 5) => (
  <g>{rep(range(n), (i) => <circle cx={x - w / 2 + ((i + 0.5) * w) / n} cy={y - Math.abs(Math.sin(t * 5 + i * 1.7)) * 6} r={4 + (i % 2) * 3} fill={lt(c, 0.3)} stroke={INK} strokeWidth={2} />)}</g>
);
const Bottle = (x: number, y: number, w: number, h: number, c: string, label?: string) => (
  <g>
    {Shape(`M ${x - w / 2} ${y} L ${x - w / 2} ${y - h * 0.58} Q ${x - w / 2} ${y - h * 0.72} ${x - w * 0.2} ${y - h * 0.78} L ${x - w * 0.18} ${y - h} L ${x + w * 0.18} ${y - h} L ${x + w * 0.2} ${y - h * 0.78} Q ${x + w / 2} ${y - h * 0.72} ${x + w / 2} ${y - h * 0.58} L ${x + w / 2} ${y} Z`, c, { sw: 4 })}
    {label && <rect x={x - w / 2 + 3} y={y - h * 0.5} width={w - 6} height={h * 0.26} fill={label} stroke={INK} strokeWidth={3} />}
    <path d={`M ${x - w * 0.28} ${y - h * 0.56} L ${x - w * 0.28} ${y - h * 0.12}`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />
  </g>
);
const Can = (x: number, y: number, c: string) => (
  <g><rect x={x - 15} y={y - 52} width={30} height={52} rx={5} fill={c} {...s} strokeWidth={4} />
    <rect x={x - 15} y={y - 38} width={30} height={14} fill={WHITE} opacity={0.75} />
    <ellipse cx={x} cy={y - 52} rx={15} ry={4} fill={METAL} stroke={INK} strokeWidth={3} /></g>
);
/** a cup / glass seen from the side */
const Cup = (x: number, y: number, w: number, h: number, c: string, drink?: string) => (
  <g>{Shape(`M ${x - w / 2} ${y - h} L ${x + w / 2} ${y - h} L ${x + w * 0.4} ${y} L ${x - w * 0.4} ${y} Z`, c, { sw: 4 })}
    {drink && <path d={`M ${x - w * 0.46} ${y - h * 0.78} L ${x + w * 0.46} ${y - h * 0.78} L ${x + w * 0.4} ${y - 3} L ${x - w * 0.4} ${y - 3} Z`} fill={drink} stroke={INK} strokeWidth={2.5} />}</g>
);
/** wood / straw fire: three flames with a soft glow, base at (x, y) */
const Fire = (t: number, x: number, y: number, k = 1, night?: boolean) => (
  <g>{Glow(x, y - 50 * k, 170 * k, "#FF9A3A", night ? 1.1 : 0.5)}
    <Flame t={t + 0.5} x={x - 34 * k} y={y} k={k * 0.62} /><Flame t={t + 1.1} x={x + 34 * k} y={y} k={k * 0.66} /><Flame t={t} x={x} y={y} k={k} /></g>
);
const Logs = (x: number, y: number, k = 1) => <g>{Rod(x - 100 * k, y - 6, x + 50 * k, y - 26 * k, WOOD_D, 20 * k)}{Rod(x + 100 * k, y - 6, x - 40 * k, y - 30 * k, WOOD, 20 * k)}</g>;
/** glowing charcoal along a line */
const Coals = (t: number, x: number, y: number, w: number) => (
  <g>{rep(range(Math.max(3, Math.round(w / 26))), (i, ) => { const n = Math.max(3, Math.round(w / 26)), cx = x - w / 2 + ((i + 0.5) * w) / n;
    return <g><ellipse cx={cx} cy={y - (i % 2) * 6} rx={14} ry={9} fill="#3A2A24" stroke={INK} strokeWidth={2.5} />
      <ellipse cx={cx} cy={y - (i % 2) * 6 - 2} rx={8} ry={4} fill="#FF6A2A" opacity={0.6 + 0.4 * Math.sin(t * 6 + i * 1.3)} /></g>; })}</g>
);
/** grey smoke puffs drifting up (translucent: decoration only) */
const Smoke = (t: number, x: number, y: number, k = 1, n = 4, c = "#BDB8B0") => (
  <g>{rep(range(n), (i) => { const p = (t * 0.3 + i / n) % 1;
    return <circle cx={x + Math.sin(p * 5 + i) * 22 * k + p * 34 * k} cy={y - p * 240 * k} r={(18 + p * 42) * k} fill={c} opacity={0.5 * (1 - p)} />; })}</g>
);
/** straw / sedge sleeping-and-eating mat on the floor (chiếu) */
const Mat = (w: number, c: string, stripe = RED) => (
  <g>{Shape(`M ${-w / 2 + 24} -22 L ${w / 2 - 24} -22 L ${w / 2} 0 L ${-w / 2} 0 Z`, c, { sw: 5 })}
    {rep([-0.38, 0.38], (u) => <path d={`M ${u * w - 4} -21 L ${u * w * 1.04 - 4} -1`} stroke={stripe} strokeWidth={6} />)}
    <path d={`M ${-w / 2 + 30} -11 L ${w / 2 - 30} -11`} stroke={dk(c, 0.2)} strokeWidth={2.5} strokeDasharray="14 10" /></g>
);
/** the dishes of one meal tray, drawn round (x, y) = the tray surface; alt 1 = festive (chicken, xôi, nem) */
const MamDishes = (t: number, x: number, y: number, k = 1, alt = 0) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {alt === 0 ? <g>
      {Bowl(-118, -4, 96, WHITE, undefined, "#B9CF7A")}
      {rep([-136, -110, -96], (cx, i) => <ellipse cx={cx} cy={-44 - (i % 2) * 2} rx={9} ry={4} fill={LEAF_D} />)}
      {Steam(t, -118, -58, 0.5)}
      {Plate(-6, -12, 124)}{Fish(-6, -30, 96)}
      {Plate(98, -6, 86)}{Greens(98, -14, 80)}
      {Bowl(-52, 10, 48, WHITE, RICE)}{Bowl(54, 10, 48, WHITE, RICE)}
      {Bowl(4, 8, 30, WHITE, undefined, "#C98A3A")}
      {Sticks(-90, 2, 70, -8)}{Sticks(30, 4, 70, -10)}
    </g> : <g>
      {Plate(-112, -8, 96)}<path d="M -150 -16 Q -112 -60 -74 -16 Z" fill="#F2C94C" {...s} strokeWidth={4} />
      {rep([-128, -106, -90], (cx) => <circle cx={cx} cy={-30} r={4} fill="#7A9A3A" />)}
      {Plate(-4, -14, 130)}{Chicken(-8, -26, 0.85)}
      {Plate(108, -8, 96)}{rep([-1, 0, 1], (i) => <rect x={84 + i * 6} y={-30 - (i + 1) * 9} width={52} height={15} rx={7} fill="#D08A3A" stroke={INK} strokeWidth={3} transform={`rotate(${-8 + i * 6} 110 -30)`} />)}
      {Bowl(-40, 12, 54, WHITE, undefined, "#E8C98A")}{Bowl(46, 12, 44, WHITE, undefined, "#F0E6D0")}
      {rep([-2, 0, 2], (i) => <path d={`M ${50 + i * 8} -12 l 0 -10`} stroke={LEAF} strokeWidth={3} />)}
      {Steam(t, -40, -18, 0.4)}
    </g>}
  </g>
);
/** a plastic / wooden low table's legs drawn as thick strokes (front) */
const PlasticLegs = (xs: readonly number[], y0: number, c: string, w = 14) => (
  <g>{rep(xs, (x) => <path d={`M ${x} ${y0} L ${x * 1.04} 0`} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" />)}
    {rep(xs, (x) => <path d={`M ${x} ${y0} L ${x * 1.04} 0`} stroke={c} strokeWidth={w} strokeLinecap="round" />)}</g>
);
/** a tablecloth-covered table: top at y, skirt down to yb, legs below */
const ClothTable = (w: number, y: number, yb: number, c: string, legs = WOOD_D, trim?: string) => (
  <g>
    {yb > -10 ? null : rep([-(w / 2 - 40), w / 2 - 40], (x) => Rod(x, yb, x, 0, legs, 16))}
    {Shape(`M ${-w / 2 - 6} ${y} L ${w / 2 + 6} ${y} L ${w / 2 + 2} ${yb} Q ${w / 4} ${yb + 10} 0 ${yb} Q ${-w / 4} ${yb + 10} ${-w / 2 - 2} ${yb} Z`, c,
      { shade: `M ${-w / 2} ${yb - 22} L ${w / 2} ${yb - 22} L ${w / 2 + 2} ${yb} L ${-w / 2 - 2} ${yb} Z` })}
    {rep([-0.25, 0.25], (u) => <path d={`M ${u * w} ${y + 10} L ${u * w} ${yb - 4}`} stroke={dk(c, 0.18)} strokeWidth={3} />)}
    {trim && <path d={`M ${-w / 2 + 2} ${yb - 12} Q ${-w / 4} ${yb - 2} 0 ${yb - 12} Q ${w / 4} ${yb - 2} ${w / 2 - 2} ${yb - 12}`} fill="none" stroke={trim} strokeWidth={8} />}
    {Box(-w / 2 - 12, y - 14, w + 24, 18, lt(c, 0.15), { rx: 8, sw: 6 })}
  </g>
);
const WoodTable = (w: number, y: number, c: string, legX?: number) => (
  <g>{rep([-(legX ?? w / 2 - 34), legX ?? w / 2 - 34], (x) => Rod(x, y + 20, x, 0, dk(c, 0.25), 18))}
    {Box(-w / 2, y, w, 26, c, { rx: 6, grain: "h" })}</g>
);

export const EXTRA30: Record<string, PropDef> = {
  "mam-com-floor-tray": { d: "everyday family meal on a round tray set on a sedge mat on the floor: soup bowl, fish, boiled greens, rice pot and rice bowls with chopsticks (mâm cơm gia đình) — sit cross-legged round it", r: "lowtable seat table_set",
    g: { w: 540, h: 220, seat: 14, front: true },
    b: (_t, v) => Mat(540, pick(v, ["#D9B86A", "#C8A060", "#E2C27A"]), pick(v, [RED, "#2F6B48", "#3D6B8F"], 3)),
    f: (t, v) => {
      const tray = pick(v, ["#B9C2CB", "#A8452E", WOOD]);
      return (
        <g>
          {Shape("M -120 -8 L 120 -8 L 104 -36 L -104 -36 Z", dk(tray, 0.2), { sw: 5 })}
          <ellipse cx={0} cy={-44} rx={222} ry={32} fill={tray} {...s} />
          <ellipse cx={0} cy={-46} rx={200} ry={23} fill="none" stroke={dk(tray, 0.25)} strokeWidth={3} />
          {Pot(176, -50, 84, 70, ALU, ALU)}
          <path d="M 196 -150 L 220 -196" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M 196 -150 L 220 -196" stroke={WOOD_L} strokeWidth={6} strokeLinecap="round" />
          {MamDishes(t, -20, -52, 1, 0)}
        </g>
      );
    } },
  "lazy-susan-feast-table": { d: "round restaurant / family dining table with a white cloth and a slowly turning glass lazy susan of dishes: roast duck, steamed fish, greens, a soup tureen (bàn tròn mâm xoay) — sit at it", r: "table seat table_set blocking",
    g: { w: 680, h: 440, seat: 190, front: true },
    b: (_t, v) => (
      <g>{rep([-250, 250], (x) => <g>{Box(x - 52, -370, 104, 180, pick(v, [WOOD_D, "#7A2A22", "#3A3F47"]), { rx: 14 })}
        <rect x={x - 30} y={-344} width={60} height={110} rx={10} fill={lt(pick(v, [WOOD_D, "#7A2A22", "#3A3F47"]), 0.2)} stroke={INK} strokeWidth={4} /></g>)}</g>
    ),
    f: (t, v) => {
      const cloth = pick(v, [WHITE, "#F2E3C4", "#E9D2D2"], 1);
      const dish = (kind: number, k: number) => kind === 0
        ? <g>{Plate(0, 0, 110 * k)}<path d={`M ${-40 * k} ${-12 * k} Q ${-30 * k} ${-50 * k} ${10 * k} ${-46 * k} Q ${44 * k} ${-40 * k} ${40 * k} ${-12 * k} Z`} fill="#A8452E" {...s} strokeWidth={4} />
            <path d={`M ${-24 * k} ${-36 * k} q 14 -8 30 -4`} fill="none" stroke="#E8955A" strokeWidth={4} strokeLinecap="round" /></g>
        : kind === 1 ? <g>{Plate(0, 0, 120 * k, "#E9F0F2")}{Fish(0, -16 * k, 92 * k, "#D8C8A0")}</g>
        : kind === 2 ? <g>{Plate(0, 0, 100 * k)}{Greens(0, -8 * k, 86 * k)}</g>
        : <g>{Bowl(0, 0, 100 * k, WHITE, undefined, "#E8D29A")}{Steam(t, 0, -50 * k, 0.5 * k)}</g>;
      const items = range(4).map((i) => { const a = t * 0.45 + (i * Math.PI) / 2; return { i, x: 112 * Math.cos(a), z: Math.sin(a) }; }).sort((p, q) => p.z - q.z);
      return (
        <g>
          {Shape("M -36 -150 L 36 -150 L 30 -14 L -30 -14 Z", WOOD_D)}
          <ellipse cx={0} cy={-12} rx={120} ry={16} fill={WOOD_D} {...s} strokeWidth={5} />
          {Shape("M -306 -204 L 306 -204 L 296 -126 Q 150 -108 0 -116 Q -150 -108 -296 -126 Z", cloth, { shade: "M -300 -150 L 300 -150 L 296 -126 Q 0 -104 -296 -126 Z" })}
          {rep([-180, -60, 60, 180], (x) => <path d={`M ${x} -196 L ${x * 1.02} -120`} stroke={dk(cloth, 0.15)} strokeWidth={3} />)}
          <ellipse cx={0} cy={-206} rx={318} ry={36} fill={lt(cloth, 0.2)} {...s} />
          <rect x={-30} y={-232} width={60} height={20} fill={METAL_D} stroke={INK} strokeWidth={4} />
          <ellipse cx={0} cy={-232} rx={160} ry={20} fill="#CFE6EE" {...s} strokeWidth={5} />
          {items.map(({ i, x, z }) => <g key={i} transform={`translate(${x} ${-232 + 8 * z}) scale(${0.86 + 0.14 * z})`}>{dish(i, 1)}</g>)}
          {rep([-236, 236], (x, i) => <g>{Bowl(x, -208, 50, WHITE, RICE)}{Sticks(x + (i ? -80 : 30), -206, 56, -4)}</g>)}
          {rep([-160, 160], (x) => <g>{Plate(x, -196, 54)}<path d={`M ${x - 6} -206 l 22 -8`} stroke={INK} strokeWidth={5} strokeLinecap="round" /></g>)}
        </g>
      );
    } },
  "lau-hotpot-table": { d: "hot pot table: a portable gas burner with a split pot of red spicy and clear broth bubbling, plates of raw beef, greens, noodles and beer (bàn lẩu) — sit at it", r: "table seat table_set",
    g: { w: 600, h: 520, seat: 190, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const top = pick(v, [WOOD, "#E9E1D0", "#B5643C"]);
      return (
        <g>
          {WoodTable(600, -214, top, 250)}
          {Box(-80, -266, 160, 52, "#3A3F47", { rx: 10 })}
          <circle cx={56} cy={-240} r={10} fill={METAL} stroke={INK} strokeWidth={3} />
          {night && Glow(0, -274, 90, "#6AB8FF", 0.8)}
          {rep(range(5), (i) => <path d={`M ${-44 + i * 22} -266 q -6 ${-10 - 4 * Math.sin(t * 9 + i)} 0 ${-16 - 4 * Math.sin(t * 9 + i)} q 6 6 0 16 Z`} fill="#5AA8FF" stroke={INK} strokeWidth={2} />)}
          {Pot(0, -276, 200, 70, ALU)}
          <path d="M -96 -346 A 96 16 0 0 1 0 -362 L 0 -330 A 96 16 0 0 1 -96 -346 Z" fill="#D8502F" stroke={INK} strokeWidth={3} />
          <path d="M 96 -346 A 96 16 0 0 0 0 -362 L 0 -330 A 96 16 0 0 0 96 -346 Z" fill="#E8C98A" stroke={INK} strokeWidth={3} />
          <path d="M 0 -362 L 0 -330" stroke={INK} strokeWidth={5} />
          {Bubbles(t, -48, -348, 80, "#D8502F", 3)}{Bubbles(t + 1, 48, -348, 80, "#E8C98A", 3)}
          {rep([-60, -30, 54], (x, i) => <circle cx={x} cy={-344 - (i % 2) * 4} r={6} fill={i === 2 ? LEAF : "#F2D29A"} stroke={INK} strokeWidth={2} />)}
          {Steam(t, -40, -372, 0.9)}{Steam(t + 1.3, 50, -372, 0.8)}
          {Plate(-200, -214, 120)}
          {rep(range(4), (i) => <path d={`M ${-246 + i * 24} -226 q 16 -16 34 0 q -16 10 -34 0 Z`} fill={i % 2 ? "#D06A6A" : "#E8908A"} stroke={INK} strokeWidth={3} />)}
          {Shape("M 130 -214 L 250 -214 L 240 -258 L 140 -258 Z", BAMBOO, { sw: 4 })}
          {Greens(190, -256, 110)}
          {Plate(-160, -200, 80)}<path d="M -190 -212 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0" fill="none" stroke={RICE} strokeWidth={8} strokeLinecap="round" />
          {Can(270, -214, "#2F8A4A")}{Can(110, -200, "#C8352E")}
        </g>
      );
    } },
  "nuong-charcoal-grill-table": { d: "sidewalk grill-it-yourself table: a low plastic table with a clay charcoal brazier and wire grill of sizzling meat, smoke rising, plates of meat and lettuce (bàn nướng vỉa hè) — sit on low stools round it", r: "lowtable seat table_set",
    g: { w: 560, h: 440, seat: 70, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const c = pick(v, PLASTIC);
      return (
        <g>
          {PlasticLegs([-200, 200], -130, c)}
          {Box(-260, -150, 520, 24, c, { rx: 10 })}
          {Glow(0, -200, 140, "#FF7A3A", night ? 1 : 0.4)}
          {Shape("M -78 -150 L 78 -150 L 98 -216 L -98 -216 Z", CLAY, { shade: "M -84 -172 L 84 -172 L 78 -150 L -78 -150 Z" })}
          {rep([-40, 0, 40], (x, i) => <rect x={x - 10} y={-196} width={20} height={14} rx={4} fill="#FF5A2A" opacity={0.6 + 0.4 * Math.sin(t * 6 + i)} stroke={INK} strokeWidth={2.5} />)}
          <rect x={-108} y={-228} width={216} height={12} rx={4} fill={METAL_D} stroke={INK} strokeWidth={4} />
          {rep(range(7), (i) => <path d={`M ${-96 + i * 32} -228 L ${-96 + i * 32} -216`} stroke={INK} strokeWidth={2} />)}
          {rep(range(5), (i) => { const x = -80 + i * 40, sz = 1 + 0.08 * Math.sin(t * 7 + i);
            return <rect x={x - 16 * sz} y={-246} width={32 * sz} height={18} rx={6} fill={pick(i, ["#B0583A", "#C9784A", "#E89A7A"])} stroke={INK} strokeWidth={3} />; })}
          {Smoke(t, -10, -260, 0.9, 4)}{Smoke(t + 1.7, 30, -260, 0.7, 3)}
          {Plate(-190, -150, 110)}{rep(range(3), (i) => <path d={`M ${-226 + i * 24} -162 q 14 -14 30 0 q -14 10 -30 0 Z`} fill="#D87070" stroke={INK} strokeWidth={3} />)}
          {Plate(180, -150, 110)}{Greens(180, -160, 96)}
          {Bowl(120, -134, 34, WHITE, undefined, "#E8502A")}
          {Bottle(240, -150, 32, 120, "#3E7A3A", WHITE)}
        </g>
      );
    } },
  "banh-chung-drum-fire": { d: "Tết eve: a cut-down oil drum boiling bánh chưng over a brick fire box, logs burning, banana leaves on top, a stack of finished square cakes tied with bamboo strings beside (nấu bánh chưng thùng phuy) — keep watch beside it", r: "beside blocking",
    g: { w: 580, h: 640 },
    b: (t, _v, night) => (
      <g>
        {Stones(-150, -130, 300, 130, "#B5643C", { row: 44, minW: 50, maxW: 86, seed: 11 })}
        <path d="M -64 0 L -64 -66 Q 0 -112 64 -66 L 64 0 Z" fill="#2A1A14" {...s} />
        {Fire(t, 0, -6, 0.55, night)}
        {Logs(-30, -4, 0.8)}
        {Box(-124, -470, 248, 344, "#5E6E7A", { rx: 10 })}
        {rep([-250, -380], (y) => <path d={`M -122 ${y} Q 0 ${y + 14} 122 ${y}`} fill="none" stroke={INK} strokeWidth={5} />)}
        <path d="M -118 -200 Q -60 -150 -112 -136 Z M 120 -220 Q 70 -160 116 -140 Z" fill={SOOT} opacity={0.7} />
        <ellipse cx={0} cy={-470} rx={124} ry={20} fill="#3A4A50" {...s} strokeWidth={5} />
        {Shape("M -110 -474 Q -40 -520 10 -480 Q 60 -530 116 -470 Q 40 -456 -110 -474 Z", LEAF_D, { sw: 5 })}
        <path d="M -80 -482 L 40 -494" stroke={LEAF_L} strokeWidth={4} />
        {Steam(t, -50, -500, 1.2)}{Steam(t + 1.2, 60, -500, 1)}
        {rep([[180, 0], [252, 0], [216, -68]] as const, ([x, y]) => <g>{Box(x - 36, y - 68, 72, 68, "#3E7A3A", { rx: 4, sw: 5 })}
          <path d={`M ${x - 12} ${y - 68} L ${x - 12} ${y} M ${x + 12} ${y - 68} L ${x + 12} ${y} M ${x - 36} ${y - 34} L ${x + 36} ${y - 34}`} stroke={STRAW} strokeWidth={4} /></g>)}
        {Rod(-250, -4, -150, -24, WOOD_D, 20)}{Rod(-262, -30, -160, -40, WOOD, 18)}
      </g>
    ) },
  "tet-feast-table": { d: "Tết feast table with a red cloth: cut bánh chưng, sliced giò lụa, red xôi gấc, boiled chicken, pickled onions, rice wine, a vase of peach blossom behind (mâm cỗ Tết) — sit at it", r: "table seat table_set",
    g: { w: 660, h: 600, seat: 190, front: true },
    b: (t) => (
      <g transform="translate(-255 0) scale(0.6 1) translate(220 0)">
        {Shape("M -270 -200 Q -300 -300 -244 -330 L -196 -330 Q -140 -300 -170 -200 Z", "#3D6B8F", { sw: 6 })}
        <path d="M -260 -280 Q -220 -260 -180 -280" fill="none" stroke={GOLD} strokeWidth={5} />
        {rep([[-220, -330, -300, -520], [-220, -330, -160, -560], [-220, -330, -230, -590], [-220, -330, -120, -440]] as const, ([x0, y0, x1, y1]) => <path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2 + 20} ${(y0 + y1) / 2} ${x1} ${y1}`} fill="none" stroke={WOOD_D} strokeWidth={8} strokeLinecap="round" />)}
        {rep([[-300, -520], [-280, -470], [-160, -560], [-180, -500], [-230, -590], [-240, -530], [-120, -440], [-140, -400], [-200, -420]] as const, ([x, y], i) =>
          <g transform={`translate(${x + sway(t, 2, i)} ${y})`}>{rep(range(5), (k) => <circle cx={10 * Math.cos(k * 1.257)} cy={10 * Math.sin(k * 1.257)} r={9} fill={i % 3 ? PINK : "#F5A6B6"} stroke={INK} strokeWidth={2.5} />)}<circle r={5} fill={YELLOW} /></g>)}
      </g>
    ),
    f: (t, v) => (
      <g>
        {ClothTable(640, -200, -96, pick(v, [RED, "#B8282A", "#C8352E"]), WOOD_D, GOLD)}
        {Plate(20, -214, 150)}
        {rep([[-1, -1], [1, -1], [-1, 1], [1, 1]] as const, ([dx, dy]) => <g transform={`translate(${20 + dx * 26} ${-240 + dy * 10})`}>
          <rect x={-24} y={-28} width={48} height={36} fill="#E8E0B0" stroke={INK} strokeWidth={3} />
          <rect x={-24} y={-28} width={48} height={6} fill="#3E7A3A" />
          <rect x={-10} y={-16} width={20} height={14} fill="#E8C547" stroke={INK} strokeWidth={2} /><rect x={-5} y={-12} width={10} height={6} fill="#C87A6A" /></g>)}
        {Plate(-180, -214, 110)}{Chicken(-180, -226, 0.8)}
        {Plate(170, -214, 120)}
        {rep(range(4), (i) => <ellipse cx={130 + i * 26} cy={-236 + (i % 2) * 3} rx={18} ry={16} fill="#F4E6D6" stroke={INK} strokeWidth={3} />)}
        {rep(range(4), (i) => <ellipse cx={130 + i * 26} cy={-236 + (i % 2) * 3} rx={13} ry={11} fill="none" stroke="#C9A88A" strokeWidth={2} />)}
        {Plate(-92, -200, 80)}<path d="M -120 -208 Q -92 -244 -64 -208 Z" fill="#D8402F" {...s} strokeWidth={4} />
        {Bowl(104, -194, 46, WHITE, "#F4F0E0")}{rep([-1, 0, 1], (i) => <path d={`M ${104 + i * 10} -216 l 2 -12`} stroke={LEAF} strokeWidth={3} />)}
        {Bottle(270, -214, 38, 140, "#E6EEF0", RED)}
        {rep([238, 300], (x) => Cup(x, -200, 20, 22, "#E6EEF0", "#F2E2B0"))}
        {Steam(t, -180, -280, 0.4)}
      </g>
    ) },
  "dam-gio-long-table": { d: "death-anniversary feast (đám giỗ / cỗ): a long table set with three aluminium trays of dishes — boiled chicken, xôi, spring rolls, bamboo-shoot soup — rice wine and little cups between — sit at it", r: "table seat table_set blocking",
    g: { w: 1000, h: 360, seat: 190, front: true },
    b: () => <g />,
    f: (t, v) => {
      const cloth = pick(v, [WHITE, "#E8E2F0", "#F4E8C8"]);
      return (
        <g>
          {ClothTable(960, -200, -120, cloth, WOOD_D, pick(v, ["#8E1E1E", "#3D6B8F", "#3E7A3A"], 2))}
          {rep([-320, 0, 320], (x, i) => <g>
            <ellipse cx={x} cy={-216} rx={150} ry={18} fill={ALU} {...s} strokeWidth={5} />
            {MamDishes(t + i, x, -222, 0.78, (i + (v ?? 0)) % 2 === 1 ? 0 : 1)}
          </g>)}
          {rep([-160, 160], (x) => <g>{Bottle(x, -214, 34, 120, "#E6EEF0", RED)}{rep([-28, 28], (d) => Cup(x + d, -204, 18, 18, WHITE, "#F2E2B0"))}</g>)}
        </g>
      );
    } },
  "wedding-banquet-round-table": { d: "wedding reception round table (tiệc cưới): white cloth to the floor with a coloured sash, chairs in white covers with bows behind, a flower centrepiece, folded napkins, cans of beer and soft drinks — sit at it", r: "table seat table_set blocking",
    g: { w: 760, h: 560, seat: 190, front: true },
    b: (_t, v) => {
      const bow = pick(v, [PINK, "#C8352E", GOLD]);
      return (
        <g>{rep([-290, -130, 130, 290], (x) => <g>
          {Shape(`M ${x - 56} -190 L ${x - 56} -370 Q ${x - 56} -406 ${x - 20} -406 L ${x + 20} -406 Q ${x + 56} -406 ${x + 56} -370 L ${x + 56} -190 Z`, WHITE)}
          <path d={`M ${x - 56} -300 L ${x + 56} -300`} stroke={bow} strokeWidth={14} />
          <path d={`M ${x} -300 l -28 -18 l 0 36 Z M ${x} -300 l 28 -18 l 0 36 Z`} fill={bow} stroke={INK} strokeWidth={3} />
        </g>)}</g>
      );
    },
    f: (t, v) => {
      const sash = pick(v, [PINK, "#C8352E", GOLD]);
      return (
        <g>
          {Shape("M -340 -196 L 340 -196 L 362 0 L -362 0 Z", WHITE, { shade: "M -350 -40 L 350 -40 L 362 0 L -362 0 Z" })}
          {rep([-240, -120, 0, 120, 240], (x) => <path d={`M ${x} -180 L ${x * 1.06} -6`} stroke={dk(WHITE, 0.12)} strokeWidth={3} />)}
          <path d="M -344 -170 Q -170 -120 0 -170 Q 170 -120 344 -170" fill="none" stroke={sash} strokeWidth={14} />
          {rep([-344, 0, 344], (x) => <circle cx={x} cy={-170} r={14} fill={sash} stroke={INK} strokeWidth={4} />)}
          <ellipse cx={0} cy={-200} rx={352} ry={32} fill={WHITE} {...s} />
          {Shape("M -26 -210 L 26 -210 L 18 -290 L -18 -290 Z", "#CFE6EE", { sw: 5 })}
          {rep([[-60, -330], [-20, -360], [24, -350], [62, -322], [0, -310], [-40, -300], [40, -296]] as const, ([x, y], i) =>
            <circle cx={x + sway(t, 1.5, i)} cy={y} r={22} fill={i % 2 ? sash : pick(i + (v ?? 0), [WHITE, "#F07A8C", RED])} stroke={INK} strokeWidth={4} />)}
          {rep([[-88, -300, -60], [86, -300, 60]] as const, ([x, y, a]) => <ellipse cx={x} cy={y} rx={26} ry={10} fill={LEAF} stroke={INK} strokeWidth={3} transform={`rotate(${a} ${x} ${y})`} />)}
          {rep([-270, -160, 160, 270], (x) => <g>{Plate(x, -204, 70)}<path d={`M ${x - 14} -212 L ${x} -250 L ${x + 14} -212 Z`} fill={sash} stroke={INK} strokeWidth={3} /></g>)}
          {rep([-96, -64, 66, 98], (x, i) => Can(x, -206, i % 2 ? "#2F8A4A" : "#C8352E"))}
        </g>
      );
    } },
  "kid-party-table": { d: "child's birthday party table: polka-dot cloth, a two-tier cake with lit candles, party hats, juice cups with straws, a plate of cookies and balloons tied to the corner (tiệc sinh nhật bé) — sit at it", r: "table seat table_set",
    g: { w: 620, h: 640, seat: 190, front: true },
    b: (t, v) => (
      <g>
        {rep([[230, -520, PINK], [270, -580, "#5AB0E8"], [290, -490, YELLOW]] as const, ([x, y, c], i) => <g>
          <path d={`M 270 -200 Q ${x + sway(t, 8, i)} ${(y - 200) / 2} ${x + sway(t, 14, i)} ${y + 46}`} fill="none" stroke={INK} strokeWidth={2.5} />
          <ellipse cx={x + sway(t, 14, i)} cy={y} rx={34} ry={44} fill={pick((v ?? 0) + i, [c, "#7AC07A", "#B58AD8"])} {...s} strokeWidth={5} />
          <path d={`M ${x + sway(t, 14, i) - 14} ${y - 22} q 6 -10 16 -12`} fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.8} /></g>)}
      </g>
    ),
    f: (t, v) => {
      const cloth = pick(v, ["#7EC8E8", "#F5A6B6", "#F2D25A"]);
      return (
        <g>
          {ClothTable(600, -196, -110, cloth, WOOD_D, WHITE)}
          {rep(range(9), (i) => <circle cx={-260 + i * 64} cy={-150 + (i % 2) * 18} r={9} fill={WHITE} opacity={0.85} />)}
          {Box(-80, -260, 160, 50, "#F4D9B0", { rx: 8 })}
          {Box(-56, -310, 112, 50, "#F4D9B0", { rx: 8 })}
          {rep([-260, -310], (y, k) => <path d={`M ${k ? -56 : -80} ${y + 4} ${range(6).map((i) => `q ${(k ? 112 : 160) / 12} 22 ${(k ? 112 : 160) / 6} 0`).join(" ")}`} fill={PINK} stroke={INK} strokeWidth={3} />)}
          {rep([-30, 0, 30], (x) => <g><rect x={x - 5} y={-352} width={10} height={42} rx={3} fill={pick(x + 40, ["#5AB0E8", YELLOW, "#F07A8C"])} stroke={INK} strokeWidth={3} />
            <Flame t={t + x} x={x} y={-354} k={0.13} /></g>)}
          {rep([-220, 200], (x, i) => <g>{Shape(`M ${x - 28} -212 L ${x + 28} -212 L ${x} -290 Z`, pick(i + (v ?? 0), ["#7AC07A", "#F07A8C", YELLOW]), { sw: 5 })}
            <circle cx={x} cy={-292} r={9} fill={WHITE} stroke={INK} strokeWidth={3} />{Stitch(`M ${x - 18} -236 L ${x + 18} -236`, WHITE, 4)}</g>)}
          {rep([-140, 130], (x, i) => <g>{Cup(x, -210, 34, 54, "#E6F2F6", i ? "#F2A63A" : "#E8502A")}<path d={`M ${x + 6} -254 L ${x + 16} -290`} stroke={pick(i, ["#F07A8C", "#5AB0E8"])} strokeWidth={6} strokeLinecap="round" /></g>)}
          {Plate(-130, -196, 90)}
          {rep([-150, -122, -100], (x) => <circle cx={x} cy={-212} r={13} fill="#C9874A" stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "picnic-mat-spread": { d: "picnic mat on the grass laid with lunch: a wicker basket, watermelon slices, sandwiches, a thermos and fruit (dã ngoại) — sit on it", r: "seat",
    g: { w: 680, h: 230, seat: 14 },
    b: (_t, v) => {
      const c = pick(v, ["#D8402F", "#3D6B8F", "#3E8A3C"]);
      return (
        <g>
          {Shape("M -300 -30 L 300 -30 L 340 0 L -340 0 Z", c, { sw: 6 })}
          {rep(range(7), (i) => <path d={`M ${-250 + i * 84} -30 L ${-284 + i * 95} 0`} stroke={WHITE} strokeWidth={10} opacity={0.75} />)}
          <path d="M -320 -15 L 320 -15" stroke={WHITE} strokeWidth={10} opacity={0.75} />
          {Shape("M -290 -28 L -180 -28 L -172 -110 L -298 -110 Z", "#C49A5A", { sw: 5 })}
          <path d="M -280 -70 L -188 -70 M -284 -92 L -184 -92" stroke={dk("#C49A5A", 0.3)} strokeWidth={3} />
          <path d="M -280 -110 Q -235 -180 -190 -110" fill="none" stroke={INK} strokeWidth={12} />
          <path d="M -280 -110 Q -235 -180 -190 -110" fill="none" stroke="#C49A5A" strokeWidth={5} />
          {Plate(-70, -26, 130)}
          {rep([-104, -66, -28], (x) => <g><path d={`M ${x - 22} -40 Q ${x} -2 ${x + 22} -40 Z`} fill="#3E8A3C" stroke={INK} strokeWidth={3} />
            <path d={`M ${x - 18} -42 Q ${x} -10 ${x + 18} -42 Z`} fill="#E84A4A" stroke={INK} strokeWidth={2} /></g>)}
          {Plate(80, -26, 120)}
          {rep([56, 104], (x) => <g><path d={`M ${x - 26} -38 L ${x + 26} -38 L ${x} -78 Z`} fill="#F4E2B8" stroke={INK} strokeWidth={4} /><path d={`M ${x - 20} -46 L ${x + 20} -46`} stroke={LEAF} strokeWidth={5} /></g>)}
          {Box(196, -150, 54, 122, pick(v, ["#C8352E", "#3D6B8F", "#F0B429"], 2), { rx: 14 })}
          {Box(190, -168, 66, 24, METAL_D, { rx: 6, sw: 5 })}
          {rep([[280, "#D8402F"], [300, "#9CC24A"], [266, YELLOW]] as const, ([x, col], i) => <circle cx={x} cy={-44 - (i === 2 ? 28 : 0)} r={20} fill={col} stroke={INK} strokeWidth={4} />)}
        </g>
      );
    } },
  "bun-rieu-pot-stall": { d: "street bún riêu stall: a big aluminium pot of red crab-and-tomato broth bubbling on a charcoal stove, crab-paste chunks and tomato floating, a ladle; beside it a low shelf with bowls, a plate of rice noodles and a basket of herbs (gánh bún riêu)", r: "beside blocking",
    g: { w: 580, h: 460 },
    b: (t, _v, night) => (
      <g>
        {Glow(-90, -60, 140, "#FF7A3A", night ? 0.9 : 0.35)}
        {Box(-200, -110, 220, 110, "#8A9098", { rx: 12 })}
        {rep([-140, -90, -40], (x, i) => <rect x={x - 14} y={-76} width={28} height={30} rx={6} fill="#FF5A2A" opacity={0.6 + 0.4 * Math.sin(t * 5 + i)} stroke={INK} strokeWidth={3} />)}
        {Pot(-90, -110, 250, 190, ALU)}
        {Broth(-90, -300, 120, "#D8502F")}
        {rep([[-150, -302], [-60, -306], [-20, -296]] as const, ([x, y]) => <g><circle cx={x} cy={y} r={14} fill="#E8402A" stroke={INK} strokeWidth={3} /><circle cx={x} cy={y} r={7} fill="#F8A070" /></g>)}
        {rep([[-110, -298], [-170, -294], [-40, -302]] as const, ([x, y], i) => <path d={`M ${x - 14} ${y - Math.abs(Math.sin(t * 3 + i)) * 4} q 6 -14 16 -6 q 12 -4 10 8 q -12 8 -26 -2 Z`} fill="#D8B070" stroke={INK} strokeWidth={2.5} />)}
        {Bubbles(t, -90, -300, 160, "#E8603A", 4)}
        {Rod(-10, -290, 60, -400, WOOD_D, 10)}
        {Steam(t, -130, -320, 1)}{Steam(t + 1.1, -40, -320, 0.9)}
        {Box(60, -170, 220, 20, WOOD, { rx: 4, grain: "h" })}
        {rep([80, 260], (x) => Rod(x, -150, x, 0, WOOD_D, 14))}
        {Box(70, -70, 200, 14, WOOD, { rx: 4, sw: 5 })}
        {rep(range(4), (i) => Bowl(116, -70 - i * 12, 70, WHITE))}
        {Plate(214, -70, 100)}<path d="M 180 -82 q 10 -18 20 0 q 10 -18 20 0 q 10 -18 20 0" fill="none" stroke={RICE} strokeWidth={10} strokeLinecap="round" />
        {Shape("M 100 -170 L 220 -170 L 210 -216 L 110 -216 Z", BAMBOO, { sw: 4 })}
        {Greens(160, -214, 110)}
        {Bowl(250, -170, 40, WHITE, undefined, "#8A5A7A")}
      </g>
    ) },
  "pho-stock-cauldron": { d: "huge dented aluminium phở stock cauldron on a gas ring, beef bones and star anise in the clear broth, a long ladle hooked on the rim, gas bottle beside, clouds of steam (nồi nước dùng phở)", r: "beside",
    g: { w: 480, h: 680 },
    b: (t, _v, night) => (
      <g>
        {rep([-120, 0, 120], (x) => Rod(x * 0.9, -140, x, 0, DARK, 12))}
        <ellipse cx={0} cy={-140} rx={130} ry={16} fill={DARK} {...s} strokeWidth={5} />
        {night && Glow(0, -150, 120, "#6AB8FF", 0.8)}
        {rep(range(7), (i) => <path d={`M ${-84 + i * 28} -146 q -6 ${-10 - 4 * Math.sin(t * 9 + i)} 0 ${-16 - 4 * Math.sin(t * 9 + i)} q 6 6 0 16 Z`} fill="#5AA8FF" stroke={INK} strokeWidth={2} />)}
        {Pot(-10, -156, 300, 380, ALU)}
        {rep([-300, -420], (y) => <path d={`M -158 ${y} Q -10 ${y + 16} 138 ${y}`} fill="none" stroke={dk(ALU, 0.3)} strokeWidth={4} />)}
        <path d="M 60 -230 q 20 10 10 30" fill="none" stroke={dk(ALU, 0.35)} strokeWidth={4} />
        {Broth(-10, -536, 144, "#D8B070")}
        {rep([[-80, -540], [-20, -532], [50, -542]] as const, ([x, y], i) => <g transform={`translate(0 ${-Math.abs(Math.sin(t * 2 + i)) * 4})`}><rect x={x - 26} y={y - 10} width={52} height={18} rx={9} fill={CREAM} stroke={INK} strokeWidth={3} />
          <circle cx={x - 26} cy={y - 1} r={11} fill={CREAM} stroke={INK} strokeWidth={3} /><circle cx={x + 26} cy={y - 1} r={11} fill={CREAM} stroke={INK} strokeWidth={3} /></g>)}
        <path d="M 96 -540 l 8 -10 l 4 12 l 12 -2 l -8 10 l 8 10 l -12 0 l -4 12 l -8 -10 l -12 4 l 4 -12 l -10 -8 Z" fill={BROWN} stroke={INK} strokeWidth={2} />
        {Bubbles(t, -10, -536, 220, "#E8C88A", 5)}
        <path d="M 120 -548 Q 150 -600 110 -620 L 60 -600" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d="M 120 -548 Q 150 -600 110 -620 L 60 -600" fill="none" stroke={METAL} strokeWidth={6} strokeLinecap="round" />
        {Steam(t, -80, -560, 1.2)}{Steam(t + 1.4, 30, -560, 1.1)}
        {Box(170, -170, 60, 170, RED, { rx: 22 })}
        {Box(186, -192, 28, 24, METAL_D, { rx: 4, sw: 4 })}
        <path d="M 200 -192 Q 200 -230 150 -170 Q 120 -140 120 -146" fill="none" stroke={INK} strokeWidth={6} />
      </g>
    ) },
  "xoi-steamer-clay-stove": { d: "clay stove with a fire in its mouth, a pot of boiling water and a tall wooden sticky-rice steamer on top, cloth over it, steam leaking out (chõ đồ xôi trên lò đất)", r: "beside",
    g: { w: 320, h: 600 },
    b: (t, _v, night) => (
      <g>
        {Shape("M -120 0 L -100 -150 L 100 -150 L 120 0 Z", CLAY, { shade: "M -116 -30 L 116 -30 L 120 0 L -120 0 Z", hi: "M -96 -134 L -110 -20" })}
        <path d="M -46 0 L -46 -50 Q 0 -86 46 -50 L 46 0 Z" fill="#2A1A14" {...s} strokeWidth={5} />
        {Fire(t, 0, -4, 0.4, night)}
        {Rod(-140, -6, -30, -20, WOOD_D, 16)}
        {Pot(0, -150, 200, 90, "#4A4440")}
        {Shape("M -84 -246 L 84 -246 L 90 -420 L -90 -420 Z", WOOD_L, { hi: "M -74 -260 L -78 -404", shade: "M 60 -250 L 84 -250 L 90 -416 L 66 -416 Z" })}
        {rep([-280, -390], (y) => <path d={`M -88 ${y} L 88 ${y}`} stroke={BAMBOO_D} strokeWidth={10} />)}
        {Shape("M -102 -418 Q -100 -470 0 -476 Q 100 -470 102 -418 Q 0 -404 -102 -418 Z", CLOTH_C, { sw: 5 })}
        <path d="M -20 -470 q 10 -26 30 -10 q 10 16 -16 20" fill={CLOTH_C} stroke={INK} strokeWidth={4} />
        {Steam(t, -60, -250, 0.5)}{Steam(t + 0.8, 70, -250, 0.5)}
        {Steam(t + 0.3, 0, -480, 1)}
      </g>
    ) },
  "bep-rom-straw-stove": { d: "village straw-fire stove: three clay humps on the earth floor holding a sooty pot, a bundle of rice straw pushed into the fire, a bamboo blow pipe and a heap of ash (bếp rơm, ông đầu rau) — squat beside it", r: "beside",
    g: { w: 540, h: 380 },
    b: (t, _v, night) => (
      <g>
        <ellipse cx={20} cy={-6} rx={190} ry={14} fill="#8A8078" stroke={INK} strokeWidth={4} />
        {rep([-80, 20, 120], (x) => Shape(`M ${x - 34} -4 Q ${x - 30} -90 ${x} -96 Q ${x + 30} -90 ${x + 34} -4 Z`, TERRA, { sw: 5 }))}
        {rep([-30, 70], (x, i) => <Flame t={t + i} x={x} y={-6} k={0.5} />)}
        {Fire(t, -100, -8, 0.4, night)}
        {Pot(20, -86, 190, 110, SOOT, "#4A4440")}
        <path d="M -60 -150 Q 20 -136 100 -150" fill="none" stroke="#6A6460" strokeWidth={4} />
        {Smoke(t, -40, -200, 0.8, 3)}{Steam(t, 60, -236, 0.6)}
        <path d="M -270 -20 L -110 -40 L -100 -14 L -270 -4 Z" fill={STRAW} {...s} strokeWidth={5} />
        {rep(range(6), (i) => <path d={`M -264 ${-18 + i * 2.5} L ${-120 + (i % 3) * 8} ${-36 + i * 4}`} stroke={dk(STRAW, 0.3)} strokeWidth={2.5} />)}
        <path d="M -190 -28 L -190 -6" stroke={STRAW} strokeWidth={8} />
        {Rod(170, -8, 250, -40, BAMBOO, 12)}
        <path d="M 190 -2 Q 220 -30 260 -2 Z" fill="#B8B0A8" stroke={INK} strokeWidth={4} />
      </g>
    ) },
  "bep-cui-gac-bep-hearth": { d: "highland / village wood-fire hearth: a sooty pot and kettle on three stones over burning firewood, above it the bamboo smoking rack (gác bếp) hung with corn cobs, baskets and pots, smoke curling up into it (bếp củi, gác bếp)", r: "beside blocking",
    g: { w: 660, h: 720 },
    b: (t, _v, night) => (
      <g>
        {rep([-300, 300], (x) => Rod(x, 0, x, -680, BAMBOO_D, 18))}
        {Smoke(t, -20, -260, 1, 5, "#A8A29A")}
        {Box(-310, -612, 620, 22, BAMBOO, { rx: 6, sw: 6 })}
        {rep(range(9), (i) => <path d={`M ${-280 + i * 70} -612 L ${-280 + i * 70} -590`} stroke={BAMBOO_D} strokeWidth={4} />)}
        {Shape("M -260 -612 L -140 -612 L -150 -680 L -250 -680 Z", "#8E7E5A", { sw: 5 })}
        {Pot(40, -612, 90, 60, SOOT)}
        {rep(range(4), (i) => <path d={`M ${140 + i * 28} -612 L ${150 + i * 24} -684`} stroke={WOOD_D} strokeWidth={12} strokeLinecap="round" />)}
        {rep([-200, -130, 150, 220], (x, i) => <g transform={`rotate(${sway(t, 3, i)} ${x} -590)`}>
          <path d={`M ${x} -590 L ${x} -560`} stroke={INK} strokeWidth={3} />
          <ellipse cx={x} cy={-520} rx={18} ry={42} fill={i % 2 ? "#E8B84A" : "#D8A030"} {...s} strokeWidth={4} />
          <path d={`M ${x - 18} -548 Q ${x - 30} -580 ${x} -566 Q ${x + 30} -580 ${x + 18} -548`} fill="#C9B07A" stroke={INK} strokeWidth={3} /></g>)}
        {Logs(0, -6, 1.1)}
        {Fire(t, 0, -18, 0.6, night)}
        {rep([-80, 0, 80], (x) => <ellipse cx={x} cy={-28} rx={34} ry={26} fill={STONE} {...s} strokeWidth={5} />)}
        {Pot(-10, -52, 170, 110, SOOT, "#4A4440")}
        {Shape("M 150 -10 Q 140 -90 190 -96 Q 240 -90 230 -10 Z", "#5A5450")}
        <path d="M 228 -64 L 270 -90" stroke={INK} strokeWidth={12} strokeLinecap="round" />
        <path d="M 160 -96 Q 190 -140 220 -96" fill="none" stroke={INK} strokeWidth={6} />
        {Steam(t + 0.6, 270, -100, 0.6)}
        {Rod(-270, -6, -160, -20, WOOD, 16)}{Rod(-280, -30, -170, -30, WOOD_D, 16)}
      </g>
    ) },
  "smoked-meat-rack": { d: "smoking rack of strips of dried buffalo meat and pairs of red lạp xưởng sausages hanging on bamboo bars over a tray of smouldering charcoal (thịt trâu gác bếp, lạp xưởng)", r: "beside",
    g: { w: 540, h: 660 },
    b: (t, _v, night) => (
      <g>
        {rep([-250, 250], (x) => Rod(x, 0, x, -630, BAMBOO_D, 18))}
        {rep([-600, -430], (y) => Rod(-262, y, 262, y, BAMBOO, 14))}
        {rep(range(7), (i) => { const x = -186 + i * 62, len = 110 + (i % 3) * 18;
          return <g transform={`rotate(${sway(t, 1.6, i)} ${x} -600)`}>{Shape(`M ${x - 13} -594 Q ${x - 18} ${-594 + len / 2} ${x - 10} ${-594 + len} Q ${x} ${-584 + len} ${x + 10} ${-594 + len} Q ${x + 16} ${-594 + len / 2} ${x + 12} -594 Z`, pick(i, ["#5A2A1A", "#6E321E", "#4A2216"]), { sw: 4 })}
            <path d={`M ${x - 4} -580 q 4 ${len / 3} 0 ${len * 0.7}`} fill="none" stroke="#8A4A2A" strokeWidth={3} /></g>; })}
        {rep(range(6), (i) => { const x = -170 + i * 68;
          return <g transform={`rotate(${sway(t, 2, i + 3)} ${x} -430)`}>{rep([-10, 10], (d) => <rect x={x + d - 8} y={-426} width={16} height={90} rx={8} fill="#B8342A" stroke={INK} strokeWidth={3.5} />)}
            <path d={`M ${x - 10} -430 L ${x} -444 L ${x + 10} -430`} fill="none" stroke={INK} strokeWidth={3} /></g>; })}
        {Glow(0, -60, 160, "#FF7A3A", night ? 1 : 0.35)}
        {Smoke(t, -60, -110, 0.9, 4, "#A8A29A")}{Smoke(t + 1.5, 70, -110, 0.8, 3, "#A8A29A")}
        {Shape("M -150 -60 L 150 -60 L 130 0 L -130 0 Z", METAL_D)}
        {Coals(t, 0, -64, 260)}
      </g>
    ) },
  "mortar-pestle-kitchen-bench": { d: "low kitchen bench with a stone mortar and wooden pestle pounding (animated), garlic, red chillies, lemongrass, a chopping board with a cleaver, a basket of shallots underneath (giã cối đá trong bếp)", r: "beside",
    g: { w: 500, h: 440 },
    b: (t) => {
      const up = Math.abs(Math.sin(t * 4)) * 60;
      return (
        <g>
          {rep([-200, 200], (x) => Rod(x, -190, x, 0, WOOD_D, 16))}
          {Rod(-200, -60, 200, -60, WOOD_D, 10)}
          {Box(-236, -206, 472, 26, WOOD, { rx: 6, grain: "h" })}
          {Shape("M -100 -100 L -20 -100 L -26 -60 L -94 -60 Z", "#C49A5A", { sw: 4 })}
          {rep([-80, -56, -36], (x) => <circle cx={x} cy={-102} r={11} fill="#B85A8A" stroke={INK} strokeWidth={3} />)}
          <g transform={`translate(0 ${-up})`}>{Rod(-70, -250, -20, -400, WOOD_L, 20)}</g>
          {Shape("M -140 -206 Q -150 -300 -60 -304 Q 30 -300 20 -206 Z", STONE, { hi: "M -126 -230 Q -128 -280 -90 -290", shade: "M -10 -290 Q 30 -280 20 -206 L -10 -206 Z" })}
          <ellipse cx={-60} cy={-300} rx={80} ry={12} fill={STONE_D} stroke={INK} strokeWidth={4} />
          {rep([[-110, -312], [-20, -318]] as const, ([x, y]) => <circle cx={x} cy={y + up * 0.05} r={6} fill={RED} stroke={INK} strokeWidth={2} />)}
          {Box(50, -224, 150, 18, WOOD_L, { rx: 8, sw: 5 })}
          {Shape("M 90 -228 L 170 -228 L 172 -268 L 96 -268 Z", METAL, { sw: 4 })}
          {Rod(60, -244, 90, -244, WOOD_D, 10)}
          {rep([-2, 0, 2], (i) => <path d={`M ${120 + i * 10} -232 l 6 -24`} stroke={RED} strokeWidth={8} strokeLinecap="round" />)}
          {rep([-200, -180], (x, i) => <ellipse cx={x} cy={-222} rx={16} ry={14} fill="#F4EEE0" stroke={INK} strokeWidth={3.5} transform={`rotate(${i * 10} ${x} -222)`} />)}
          {rep(range(3), (i) => <path d={`M 160 ${-210 + i * 0} L ${226 - i * 4} ${-216 - i * 10}`} stroke={i ? "#A8C86A" : "#E8E0A0"} strokeWidth={9} strokeLinecap="round" />)}
        </g>
      );
    } },
  "fish-sauce-spice-shelf": { d: "kitchen spice shelf: bottles of nước mắm, jars of salt, sugar, MSG and pepper, a jar of chilli, a clay urn of fish sauce on the floor and a string of dried chillies hanging (kệ gia vị)", r: "",
    g: { w: 420, h: 560 },
    b: (_t, v) => {
      const c = pick(v, [WOOD, "#B88A55", "#8A4A2A"]);
      return (
        <g>
          {rep([-190, 190], (x) => Box(x - 14, -540, 28, 540, dk(c, 0.15), { sw: 5 }))}
          {rep([-540, -370, -200], (y) => Box(-200, y, 400, 20, c, { rx: 4, grain: "h" }))}
          {rep([-150, -96, -42], (x) => Bottle(x, -370, 40, 130, "#C88A3A", RED))}
          {rep([20, 70, 120, 168], (x, i) => <g>{Box(x - 20, -430, 40, 60, pick(i, [WHITE, "#F4EEE0", "#E8E4D8", "#3A2A24"]), { rx: 6, sw: 4 })}
            <rect x={x - 22} y={-442} width={44} height={14} rx={4} fill={pick(i, [RED, "#2F7FD0", YELLOW, "#2FA36B"])} stroke={INK} strokeWidth={3} /></g>)}
          {Shape("M -160 -200 L -80 -200 L -84 -290 L -156 -290 Z", "#E6F0F2", { sw: 4 })}
          {rep(range(5), (i) => <circle cx={-142 + (i % 3) * 22} cy={-220 - Math.floor(i / 3) * 24} r={10} fill={RED} stroke={INK} strokeWidth={2} />)}
          <rect x={-162} y={-304} width={84} height={14} rx={4} fill={RED} stroke={INK} strokeWidth={3} />
          {rep([0, 60, 120], (x, i) => <g>{Shape(`M ${x - 24} -200 L ${x + 24} -200 L ${x + 20} -260 L ${x - 20} -260 Z`, "#E6E0D0", { sw: 4 })}
            <ellipse cx={x} cy={-260} rx={22} ry={6} fill={pick(i, [WOOD_D, METAL, RED])} stroke={INK} strokeWidth={3} /></g>)}
          {Shape("M -110 0 Q -170 -70 -120 -150 L -40 -150 Q 10 -70 -50 0 Z", TERRA, { hi: "M -130 -60 Q -140 -100 -120 -130" })}
          <ellipse cx={-80} cy={-150} rx={44} ry={10} fill={WOOD_D} stroke={INK} strokeWidth={4} />
          {Bottle(100, 0, 60, 150, "#E8E2D0", "#3D6B8F")}
          {rep(range(7), (i) => <path d={`M 196 ${-520 + i * 36} q 14 4 10 30 q -12 -6 -10 -30 Z`} fill={RED} stroke={INK} strokeWidth={2.5} />)}
          <path d="M 200 -540 L 200 -270" stroke={STRAW} strokeWidth={3} />
        </g>
      );
    } },
  "well-rice-washing-basin": { d: "brick well in the yard with a bucket on a rope, and beside it an aluminium basin where rice is washed in a bamboo basket, water rippling (vo gạo bên giếng)", r: "beside",
    g: { w: 640, h: 440 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-4} rx={300} ry={12} fill="#7FA8C0" opacity={0.5} />
        {Shape("M -300 -190 L -60 -190 L -60 0 L -300 0 Z", "#B5643C")}
        {Stones(-300, -190, 240, 190, "#B5643C", { row: 46, minW: 50, maxW: 80, seed: 5 })}
        <ellipse cx={-180} cy={-190} rx={124} ry={22} fill={STONE} {...s} />
        <ellipse cx={-180} cy={-188} rx={96} ry={14} fill="#2E4A5A" stroke={INK} strokeWidth={4} />
        {Shape("M -110 -196 L -50 -196 L -56 -250 L -104 -250 Z", ALU, { sw: 5 })}
        <path d="M -104 -250 Q -80 -290 -56 -250" fill="none" stroke={INK} strokeWidth={4} />
        <path d="M -80 -278 Q -140 -330 -230 -200" fill="none" stroke={STRAW} strokeWidth={4} />
        {Shape("M 0 -70 L 240 -70 L 220 -6 L 20 -6 Z", ALU, { shade: "M 10 -26 L 232 -26 L 220 -6 L 20 -6 Z" })}
        <ellipse cx={120} cy={-70} rx={122} ry={16} fill={WATER_C} {...s} strokeWidth={5} />
        <g transform={`rotate(${Math.sin(t * 2.2) * 6} 120 -76)`}>
          {Shape("M 50 -72 Q 120 -30 190 -72 L 196 -92 L 44 -92 Z", BAMBOO, { sw: 5 })}
          {rep(range(6), (i) => <path d={`M ${60 + i * 24} -90 L ${66 + i * 22} -60`} stroke={BAMBOO_D} strokeWidth={3} />)}
          <path d="M 56 -94 Q 120 -112 184 -94 Z" fill={RICE} stroke={INK} strokeWidth={3} />
        </g>
        {rep([0, 1], (i) => { const p = (t * 0.8 + i / 2) % 1; return <ellipse cx={120} cy={-70} rx={40 + p * 70} ry={5 + p * 8} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.8 * (1 - p)} />; })}
        {Pot(280, 0, 76, 70, ALU, ALU)}
      </g>
    ) },
  "dish-washing-water-tank": { d: "washing up in the yard: a cement water tank with a coconut-shell dipper, a red plastic basin of soapy dishes on the floor, clean bowls draining in a bamboo basket (rửa bát bên bể nước)", r: "beside",
    g: { w: 640, h: 400 },
    b: (t, v) => {
      const basin = pick(v, ["#D23A3A", "#2F7FD0", "#2FA36B"]);
      return (
        <g>
          {Box(-316, -300, 250, 300, "#A9AFB2", { rx: 6 })}
          {rep([-200, -100], (y) => <path d={`M -310 ${y} L -72 ${y}`} stroke={dk("#A9AFB2", 0.2)} strokeWidth={3} />)}
          <rect x={-300} y={-300} width={218} height={18} fill={WATER_C} stroke={INK} strokeWidth={4} />
          <path d="M -150 -308 Q -150 -340 -116 -340 Q -84 -340 -84 -308 Z" fill={BROWN} {...s} strokeWidth={5} />
          {Rod(-116, -330, -40, -380, WOOD_L, 10)}
          {Shape("M -10 -110 L 250 -110 L 226 0 L 14 0 Z", basin, { shade: "M 0 -24 L 238 -24 L 226 0 L 14 0 Z" })}
          {rep([40, 90, 150], (x, i) => <ellipse cx={x} cy={-130} rx={30} ry={42} fill={WHITE} stroke={INK} strokeWidth={4} transform={`rotate(${-20 + i * 14} ${x} -110)`} />)}
          <ellipse cx={120} cy={-110} rx={130} ry={18} fill="#E8F2F6" {...s} strokeWidth={5} />
          {rep(range(7), (i) => <circle cx={20 + i * 34} cy={-114 - Math.abs(Math.sin(t * 2 + i)) * 10} r={9 + (i % 3) * 3} fill={WHITE} stroke={INK} strokeWidth={2.5} />)}
          <rect x={196} y={-132} width={36} height={20} rx={5} fill={YELLOW} stroke={INK} strokeWidth={3} />
          {Shape("M 236 -6 L 314 -6 L 304 -100 L 246 -100 Z", BAMBOO, { sw: 5 })}
          {rep(range(3), (i) => Bowl(276, -80 - i * 14, 54, WHITE))}
          <ellipse cx={120} cy={-4} rx={180} ry={8} fill="#7FA8C0" opacity={0.5} />
        </g>
      );
    } },
  "dumpling-making-table": { d: "kitchen table set for making dumplings / bánh bột lọc: a floured board with dough and a rolling pin, round wrappers, a bowl of pork filling, a tray of finished dumplings and a bamboo steamer — sit at it", r: "table seat table_set",
    g: { w: 600, h: 360, seat: 190, front: true },
    b: () => <g />,
    f: (t, v) => {
      const roll = Math.sin(t * 3) * 30;
      return (
        <g>
          {WoodTable(600, -214, pick(v, [WOOD, "#B88A55", "#E0D2B8"]), 250)}
          {Box(-120, -228, 210, 16, "#E8D4A8", { rx: 6, sw: 5 })}
          <path d="M -100 -232 q 30 -6 60 0 M 20 -232 q 20 -4 40 0" fill="none" stroke={WHITE} strokeWidth={6} strokeLinecap="round" />
          {rep([-90, -60], (x, i) => <ellipse cx={x} cy={-236 - i * 2} rx={26} ry={7} fill="#F6EEDC" stroke={INK} strokeWidth={3} />)}
          <path d="M -30 -228 Q -24 -262 6 -262 Q 34 -262 38 -228 Z" fill="#F6EEDC" stroke={INK} strokeWidth={4} />
          <g transform={`translate(${roll} 0)`}>{Rod(-10, -238, 90, -238, WOOD_L, 14)}</g>
          {Bowl(160, -214, 90, WHITE, "#E8908A")}
          {Box(-280, -230, 130, 16, METAL, { rx: 6, sw: 4 })}
          {rep(range(6), (i) => <path d={`M ${-268 + (i % 3) * 38} ${-232 - Math.floor(i / 3) * 14} q 16 -22 32 0 Z`} fill="#F6EEDC" stroke={INK} strokeWidth={3} />)}
          {Shape("M 210 -214 L 290 -214 L 286 -260 L 214 -260 Z", BAMBOO, { sw: 5 })}
          <ellipse cx={250} cy={-262} rx={40} ry={9} fill={BAMBOO_D} stroke={INK} strokeWidth={4} />
          {Steam(t, 250, -270, 0.6)}
        </g>
      );
    } },
  "spring-roll-rolling-tray": { d: "low round wooden table on the floor for rolling nem / gỏi cuốn: a stack of rice paper, a bowl of filling, a dish of water and a plate of finished rolls lined up — sit cross-legged at it", r: "lowtable seat table_set",
    g: { w: 520, h: 240, seat: 30, front: true },
    b: () => <g />,
    f: (_t, v) => {
      const c = pick(v, [WOOD, "#8A4A2A", "#B88A55"]);
      return (
        <g>
          {rep([-170, 170], (x) => Box(x - 16, -84, 32, 84, dk(c, 0.2), { sw: 5 }))}
          <ellipse cx={0} cy={-90} rx={244} ry={30} fill={c} {...s} />
          <ellipse cx={0} cy={-94} rx={220} ry={20} fill="none" stroke={lt(c, 0.3)} strokeWidth={4} />
          {rep(range(4), (i) => <ellipse cx={-150} cy={-100 - i * 6} rx={56} ry={13} fill="#F4E8CC" stroke={INK} strokeWidth={3} />)}
          <path d="M -190 -120 L -110 -120 M -170 -128 L -130 -112" stroke={dk("#F4E8CC", 0.2)} strokeWidth={2} />
          {Bowl(-40, -96, 84, WHITE, "#E8A07A")}
          {rep([-58, -40, -24], (x, i) => <circle cx={x} cy={-140 - (i % 2) * 6} r={5} fill={i % 2 ? LEAF : "#F2C94C"} />)}
          <ellipse cx={50} cy={-102} rx={34} ry={9} fill={WATER_C} stroke={INK} strokeWidth={4} />
          {Plate(150, -94, 140)}
          {rep(range(4), (i) => <rect x={98 + i * 26} y={-130} width={22} height={58} rx={11} fill={i % 2 ? "#E8C88A" : "#F4E2B8"} stroke={INK} strokeWidth={3} transform={`rotate(80 ${109 + i * 26} -101)`} />)}
        </g>
      );
    } },
  "banh-mi-breakfast-table": { d: "small breakfast table: crusty bánh mì halves on a plate, a fried egg, a saucer of condensed milk with the tin beside, a glass of hot milk-coffee steaming (bữa sáng bánh mì chấm sữa) — sit at it", r: "table seat table_set",
    g: { w: 400, h: 360, seat: 190, front: true },
    b: () => <g />,
    f: (t, v) => (
      <g>
        {WoodTable(380, -206, pick(v, [WOOD, "#E0D2B8", "#7A9AB0"]), 160)}
        {Plate(-90, -206, 150)}
        {rep([-1, 1], (d) => <path d={`M ${-90 + d * 40 - 44} -224 Q ${-90 + d * 40} -262 ${-90 + d * 40 + 44} -224 Q ${-90 + d * 40} -212 ${-90 + d * 40 - 44} -224 Z`} fill="#D8963A" {...s} strokeWidth={4} transform={`rotate(${d * 10} ${-90 + d * 40} -230)`} />)}
        {rep([-1, 1], (d) => <path d={`M ${-90 + d * 40 - 20} -244 l 10 -6 M ${-90 + d * 40} -250 l 10 -6`} stroke={lt("#D8963A", 0.4)} strokeWidth={3} />)}
        {Plate(60, -206, 76)}<path d="M 34 -218 Q 40 -236 62 -234 Q 88 -232 84 -216 Q 60 -210 34 -218 Z" fill={WHITE} stroke={INK} strokeWidth={3} /><circle cx={60} cy={-224} r={9} fill="#F2B632" stroke={INK} strokeWidth={2.5} />
        {Plate(-10, -196, 60)}<ellipse cx={-10} cy={-204} rx={20} ry={4} fill="#F4E8C4" />
        {Box(110, -266, 46, 60, WHITE, { rx: 6, sw: 4 })}
        <rect x={110} y={-250} width={46} height={22} fill="#3D6B8F" stroke={INK} strokeWidth={3} />
        <text x={133} y={-234} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={12} fill={WHITE}>SỮA</text>
        {Cup(170, -206, 40, 70, "#E6F2F6", "#C8945A")}
        {Steam(t, 170, -282, 0.5)}
      </g>
    ) },
  "candlelit-dinner-table": { d: "romantic western dinner table for two: white tablecloth, two lit candles, steak plates, wine glasses, a bottle of red wine and a single rose (bữa tối dưới nến) — sit at it", r: "table seat table_set",
    g: { w: 500, h: 460, seat: 190, front: true },
    b: () => <g />,
    f: (t, v) => (
      <g>
        {ClothTable(480, -200, -70, pick(v, [WHITE, "#F2E3C4", "#7A1E2A"]), "#3A2A24")}
        {Candle(-34, -210, t, 80)}{Candle(34, -210, t + 0.7, 80)}
        {rep([-150, 150], (x, i) => <g>{Plate(x, -204, 110)}<path d={`M ${x - 30} -220 Q ${x - 26} -238 ${x + 4} -236 Q ${x + 28} -232 ${x + 20} -218 Z`} fill="#7A3A22" stroke={INK} strokeWidth={3.5} />
          <circle cx={x + 30} cy={-222} r={7} fill={LEAF} stroke={INK} strokeWidth={2} />{rep([-1, 1], (d) => <path d={`M ${x + d * 66} -206 L ${x + d * 66} -246`} stroke={METAL_D} strokeWidth={5} strokeLinecap="round" />)}
          {(() => { const gx = x + (i ? -76 : 76); return <g><path d={`M ${gx - 18} -296 Q ${gx - 20} -262 ${gx} -258 Q ${gx + 20} -262 ${gx + 18} -296 Z`} fill="#E6F2F6" stroke={INK} strokeWidth={3} />
            <path d={`M ${gx - 17} -276 Q ${gx} -262 ${gx + 17} -276 Q ${gx} -268 ${gx - 17} -276 Z`} fill="#8E1E2E" /><path d={`M ${gx} -258 L ${gx} -214 M ${gx - 14} -212 L ${gx + 14} -212`} stroke={INK} strokeWidth={4} /></g>; })()}</g>)}
        {Bottle(210, -206, 40, 150, "#2A3A2A", "#E8E0C8")}
        <path d="M 0 -210 L 0 -290" stroke={LEAF_D} strokeWidth={5} />
        <circle cx={0} cy={-298} r={14} fill={RED} stroke={INK} strokeWidth={3} /><path d="M -6 -300 q 6 -8 12 0" fill="none" stroke={RED_D} strokeWidth={3} />
      </g>
    ) },
  "bbq-party-long-table": { d: "backyard barbecue party: a long table with a checked cloth, platters of grilled sausages and corn, burger buns, salad, sauce bottles and cups, a smoking kettle grill at the end (tiệc nướng ngoài trời) — sit at it", r: "table seat table_set blocking",
    g: { w: 1000, h: 520, seat: 190, front: true },
    b: (t) => (
      <g>
        {rep([-1, 1], (d) => Rod(400, -220, 400 + d * 70, 0, DARK, 10))}
        {Shape("M 320 -220 Q 330 -300 400 -300 Q 470 -300 480 -220 Z", DARK)}
        <rect x={316} y={-232} width={168} height={12} rx={4} fill={METAL} stroke={INK} strokeWidth={4} />
        {rep(range(4), (i) => <rect x={336 + i * 36} y={-250} width={28} height={16} rx={8} fill="#B8402A" stroke={INK} strokeWidth={3} />)}
        {Smoke(t, 400, -270, 1, 4)}
      </g>
    ),
    f: (_t, v) => {
      const c = pick(v, [RED, "#3D6B8F", "#3E8A3C"]);
      return (
        <g>
          {rep([-420, 260], (x) => Rod(x, -190, x, 0, WOOD_D, 18))}
          {Box(-470, -214, 780, 28, WHITE, { rx: 4 })}
          {rep(range(13), (i) => <rect x={-464 + i * 60} y={-210} width={30} height={20} fill={c} opacity={0.85} />)}
          {Shape("M -470 -192 L 310 -192 L 300 -130 L -460 -130 Z", WHITE, { sw: 5 })}
          {rep(range(13), (i) => <rect x={-460 + i * 58} y={-180 + (i % 2) * 22} width={29} height={22} fill={c} opacity={0.85} />)}
          {Plate(-380, -214, 130)}{rep(range(3), (i) => <rect x={-420 + i * 10} y={-246 + i * 8} width={80} height={16} rx={8} fill="#B8402A" stroke={INK} strokeWidth={3} />)}
          {Plate(-220, -214, 130)}{rep(range(3), (i) => <g><rect x={-264 + i * 30} y={-268} width={24} height={52} rx={12} fill={YELLOW} stroke={INK} strokeWidth={3} /><path d={`M ${-252 + i * 30} -262 L ${-252 + i * 30} -222`} stroke={dk(YELLOW, 0.3)} strokeWidth={2} /></g>)}
          {Bowl(-60, -214, 110, "#E6F2F6", LEAF)}{rep([-80, -50, -30], (x) => <circle cx={x} cy={-268} r={7} fill={RED} stroke={INK} strokeWidth={2} />)}
          {Plate(80, -214, 120)}{rep([-1, 1], (d) => <path d={`M ${80 + d * 28 - 24} -224 Q ${80 + d * 28} -254 ${80 + d * 28 + 24} -224 Z`} fill="#E8B060" stroke={INK} strokeWidth={3} />)}
          {Bottle(180, -214, 30, 100, RED)}{Bottle(214, -214, 30, 100, YELLOW)}
          {rep([250, 290], (x) => Cup(x, -214, 30, 46, "#D23A3A"))}
        </g>
      );
    } },
  "kindergarten-lunch-table": { d: "kindergarten lunch: a small low coloured table with steel bowls of rice and soup, little spoons and cups of milk for three children (bữa trưa mầm non) — children sit at it", r: "table seat table_set",
    g: { w: 560, h: 260, seat: 120, front: true },
    b: () => <g />,
    f: (t, v) => {
      const c = pick(v, ["#F0B429", "#5AB0E8", "#7AC07A"]);
      return (
        <g>
          {PlasticLegs([-230, 230], -120, dk(c, 0.15), 12)}
          {Box(-270, -144, 540, 22, c, { rx: 10 })}
          {rep([-170, 0, 170], (x, i) => <g>
            {Box(x - 70, -156, 140, 12, pick(i, ["#F07A8C", "#5AB0E8", "#F0B429"]), { rx: 4, sw: 4 })}
            {Bowl(x - 26, -156, 52, METAL, RICE)}
            {Bowl(x + 28, -156, 46, METAL, undefined, "#E8C870")}
            <path d={`M ${x + 40} -178 L ${x + 64} -206`} stroke={METAL_D} strokeWidth={5} strokeLinecap="round" />
            {Cup(x + 60, -156, 22, 30, WHITE, "#F8F4EA")}
          </g>)}
          {Steam(t, 28, -184, 0.35)}
        </g>
      );
    } },
  "office-lunchbox-desk": { d: "office desk at lunch break: the keyboard pushed aside, an opened three-tier steel lunch carrier (cặp lồng) of rice, greens and braised pork, chopsticks, a water bottle and a phone; the monitor behind (cơm hộp văn phòng) — sit at it", r: "table seat table_set",
    g: { w: 620, h: 560, seat: 190, front: true },
    b: (_t, _v, night) => (
      <g>
        {Rod(140, -340, 140, -214, METAL_D, 14)}
        <ellipse cx={140} cy={-216} rx={50} ry={8} fill={METAL_D} stroke={INK} strokeWidth={4} />
        {Box(20, -500, 240, 160, DARK, { rx: 8 })}
        <rect x={34} y={-486} width={212} height={130} rx={4} fill={night ? "#7AB8E8" : "#5A8AB0"} stroke={INK} strokeWidth={3} />
        {night && Glow(140, -420, 160, "#9AD0FF", 0.6)}
        {rep(range(4), (i) => <rect x={48} y={-470 + i * 26} width={120 - i * 18} height={10} rx={4} fill={WHITE} opacity={0.75} />)}
      </g>
    ),
    f: (t, v) => (
      <g>
        {rep([-270, 270], (x) => Rod(x, -200, x, 0, METAL_D, 14))}
        {Box(-300, -214, 600, 24, pick(v, ["#D8D2C6", "#B88A55", "#E8E8E8"]), { rx: 4 })}
        {Box(110, -230, 170, 16, "#E8E8E8", { rx: 4, sw: 4 })}
        {rep(range(8), (i) => <rect x={118 + i * 20} y={-227} width={14} height={8} fill="#B8B8B8" />)}
        {rep([[-200, RICE], [-110, LEAF], [-20, "#8A4E26"]] as const, ([x, food], i) => <g>
          {Shape(`M ${x - 40} -214 L ${x + 40} -214 L ${x + 40} -262 L ${x - 40} -262 Z`, METAL, { sw: 5 })}
          <ellipse cx={x} cy={-262} rx={40} ry={8} fill={food} stroke={INK} strokeWidth={3} />
          {i === 2 && rep([-14, 12], (d) => <rect x={x + d - 10} y={-272} width={20} height={14} rx={4} fill="#A85A2A" stroke={INK} strokeWidth={2.5} />)}
          {i === 1 && <path d={`M ${x - 24} -266 q 12 -12 24 0 q 12 -12 24 0`} fill="none" stroke={LEAF_D} strokeWidth={3} />}
        </g>)}
        {Steam(t, -200, -272, 0.4)}
        {Sticks(-90, -232, 90, -4)}
        {Bottle(-270, -214, 34, 110, "#BFE3F0", "#3D6B8F")}
        <rect x={40} y={-224} width={50} height={14} rx={4} fill={DARK} stroke={INK} strokeWidth={3} />
      </g>
    ) },
  "midnight-noodle-stool": { d: "late-night snack: a small pot of instant noodles with an egg on a red plastic stool, chopsticks lifting noodles, steam, the noodle packet and a glowing phone beside (mì tôm đêm khuya) — sit on the floor at it", r: "lowtable seat table_set",
    g: { w: 340, h: 320, seat: 14, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const c = pick(v, ["#D23A3A", "#2F7FD0", "#2FA36B"]);
      const lift = Math.abs(Math.sin(t * 1.6)) * 30;
      return (
        <g>
          {PlasticLegs([-80, 80], -110, c, 12)}
          {Box(-110, -126, 220, 20, c, { rx: 8 })}
          {Pot(0, -126, 130, 70, ALU)}
          {Broth(0, -196, 62, "#E8B060")}
          {rep(range(5), (i) => <path d={`M ${-46 + i * 20} -194 q 8 -10 16 0 q 8 10 16 0`} fill="none" stroke="#F2D48A" strokeWidth={5} strokeLinecap="round" />)}
          <ellipse cx={22} cy={-198} rx={22} ry={8} fill={WHITE} stroke={INK} strokeWidth={3} /><circle cx={22} cy={-199} r={7} fill="#F2A63A" />
          <g transform={`translate(0 ${-lift})`}>
            {rep(range(3), (i) => <path d={`M ${-14 + i * 8} -200 q 6 -20 0 -40 q -6 -20 0 -30`} fill="none" stroke="#F2D48A" strokeWidth={4} strokeLinecap="round" />)}
            {Sticks(-20, -270, 110, -30)}
          </g>
          {Steam(t, -30, -210, 0.7)}
          {Shape("M 130 -4 L 170 -10 L 166 -60 L 124 -52 Z", "#E84A2A", { sw: 4 })}
          <rect x={-180} y={-12} width={64} height={12} rx={4} fill={DARK} stroke={INK} strokeWidth={3} />
          {night && Glow(-148, -16, 90, "#9AD0FF", 0.7)}
          <rect x={-172} y={-10} width={48} height={7} rx={2} fill={night ? "#BFE6FF" : "#4A6A8A"} />
        </g>
      );
    } },
  "ca-kho-clay-pot-coals": { d: "a clay pot of fish braised in caramel and pepper bubbling on a little charcoal brazier, lid set aside, steam rising (cá kho tộ)", r: "beside",
    g: { w: 280, h: 330 },
    b: (t, _v, night) => (
      <g>
        {Glow(0, -90, 110, "#FF7A3A", night ? 0.9 : 0.35)}
        {Shape("M -76 0 L -90 -120 L 90 -120 L 76 0 Z", CLAY, { shade: "M -80 -24 L 80 -24 L 76 0 L -76 0 Z" })}
        {rep([-36, 0, 36], (x, i) => <circle cx={x} cy={-64} r={11} fill="#FF5A2A" opacity={0.6 + 0.4 * Math.sin(t * 5 + i)} stroke={INK} strokeWidth={3} />)}
        <rect x={-96} y={-130} width={192} height={12} rx={5} fill={DARK} stroke={INK} strokeWidth={4} />
        {Shape("M -64 -130 Q -96 -170 -70 -206 L 70 -206 Q 96 -170 64 -130 Z", "#8A4A2A", { hi: "M -70 -150 Q -82 -176 -64 -196" })}
        <ellipse cx={0} cy={-206} rx={72} ry={14} fill="#5A2A12" {...s} strokeWidth={5} />
        {rep([-28, 20], (x, i) => <rect x={x - 18} y={-220 - Math.abs(Math.sin(t * 3 + i)) * 3} width={36} height={18} rx={6} fill="#A8602A" stroke={INK} strokeWidth={3} />)}
        <circle cx={46} cy={-212} r={5} fill={RED} stroke={INK} strokeWidth={2} />
        {Bubbles(t, 0, -208, 110, "#8A4A22", 3)}
        {Steam(t, 0, -224, 0.7)}
        {Shape("M 96 -4 Q 104 -56 130 -58 Q 140 -40 126 -2 Z", "#8A4A2A", { sw: 5 })}
      </g>
    ) },
  "banh-cuon-steamer-stall": { d: "bánh cuốn stall: a pot of boiling water with a cloth stretched over it, a thin rice sheet being lifted off with a bamboo stick, steam; beside it a low table with plates of rolls, fried shallots, giò slices and fish sauce (tráng bánh cuốn)", r: "beside",
    g: { w: 560, h: 440 },
    b: (t, _v, night) => {
      const lift = Math.max(0, Math.sin(t * 1.2)) * 50;
      return (
        <g>
          {Glow(-120, -50, 120, "#FF7A3A", night ? 0.8 : 0.3)}
          {Box(-220, -120, 200, 120, "#8A9098", { rx: 10 })}
          <rect x={-150} y={-84} width={60} height={40} rx={8} fill="#FF5A2A" opacity={0.75 + 0.25 * Math.sin(t * 5)} stroke={INK} strokeWidth={3} />
          {Pot(-120, -120, 220, 130, ALU)}
          <ellipse cx={-120} cy={-252} rx={116} ry={20} fill={WHITE} {...s} />
          <ellipse cx={-120} cy={-254} rx={92} ry={14} fill="#F4F0E8" stroke={INK} strokeWidth={2.5} />
          <path d={`M -200 -256 Q -120 ${-266 - lift} -40 ${-258 - lift * 1.4} L -40 ${-252 - lift * 1.4} Q -120 ${-256 - lift} -200 -250 Z`} fill="#F8F4EC" stroke={INK} strokeWidth={3} />
          {Rod(-60, -256 - lift * 1.4, 40, -300 - lift * 1.6, BAMBOO, 8)}
          {Steam(t, -190, -262, 0.7)}{Steam(t + 1.2, -110, -270, 0.8)}
          {Box(20, -160, 250, 22, WOOD, { rx: 4, grain: "h" })}
          {rep([40, 250], (x) => Rod(x, -138, x, 0, WOOD_D, 14))}
          {Plate(90, -160, 110)}
          {rep(range(3), (i) => <rect x={56 + i * 4} y={-186 + i * 6} width={70} height={18} rx={9} fill="#F4F0E4" stroke={INK} strokeWidth={3} />)}
          {rep(range(5), (i) => <circle cx={70 + i * 12} cy={-190} r={3} fill="#C8843A" />)}
          {Plate(196, -160, 90)}
          {rep(range(3), (i) => <ellipse cx={176 + i * 20} cy={-176} rx={14} ry={12} fill="#F4E6D6" stroke={INK} strokeWidth={3} />)}
          {Bowl(150, -138, 40, WHITE, undefined, "#E8A04A")}
        </g>
      );
    } },
  "day-thang-offering-tray": { d: "baby's full-month offering (cúng đầy tháng): a low red table with a boiled chicken, a plate of xôi, bowls of chè, twelve tiny dishes for the midwife goddesses, candles, an incense bowl with smoke and a vase of flowers", r: "beside",
    g: { w: 580, h: 400 },
    b: (t) => (
      <g>
        {Box(-270, -160, 540, 26, RED_D, { rx: 6 })}
        {rep([-240, 240], (x) => Box(x - 14, -134, 28, 134, RED_D, { sw: 5 }))}
        {Box(-260, -134, 520, 14, GOLD, { rx: 4, sw: 4 })}
        {Plate(-40, -160, 130)}{Chicken(-44, -172, 0.8)}
        {Plate(-180, -160, 100)}<path d="M -220 -168 Q -180 -214 -140 -168 Z" fill="#F2C94C" {...s} strokeWidth={4} />
        {rep([90, 140], (x) => Bowl(x, -160, 40, WHITE, undefined, "#C8A060"))}
        {rep(range(12), (i) => <ellipse cx={-246 + (i % 12) * 44} cy={-138} rx={14} ry={5} fill={WHITE} stroke={INK} strokeWidth={2.5} />)}
        {Shape("M 180 -160 L 230 -160 L 224 -200 L 186 -200 Z", "#C9A86A", { sw: 4 })}
        {rep([-6, 4, 14], (d) => <path d={`M ${205 + d} -200 L ${205 + d * 1.6} -260`} stroke="#B83A2A" strokeWidth={3} />)}
        {Smoke(t, 210, -270, 0.45, 3, "#D8D4CC")}
        {Candle(-250, -160, t, 50, "#E8402A")}{Candle(250, -160, t + 0.6, 50, "#E8402A")}
        {Shape("M 34 -160 L 60 -160 L 66 -220 L 28 -220 Z", "#E6F0F2", { sw: 4 })}
        {rep([[36, -250], [60, -246], [48, -270]] as const, ([x, y], i) => <circle cx={x} cy={y} r={14} fill={i === 2 ? YELLOW : PINK} stroke={INK} strokeWidth={3} />)}
      </g>
    ) },
  "chong-tre-family-meal": { d: "summer evening meal out on the bamboo bed (chõng tre) in the yard: a tray of rice, fish, greens and soup on the slats — sit on the bed to eat", r: "seat",
    g: { w: 660, h: 340, seat: 150 },
    b: (t) => (
      <g>
        {rep([-290, -230, 230, 290], (x) => Rod(x, -140, x * 1.02, 0, BAMBOO_D, 16))}
        {Rod(-300, -50, 300, -50, BAMBOO_D, 10)}
        {Box(-320, -164, 640, 26, BAMBOO, { rx: 8 })}
        {rep(range(15), (i) => <path d={`M ${-300 + i * 42} -160 L ${-300 + i * 42} -142`} stroke={BAMBOO_D} strokeWidth={3} />)}
        <ellipse cx={20} cy={-172} rx={170} ry={20} fill={ALU} {...s} strokeWidth={5} />
        {MamDishes(t, 20, -176, 0.82, 0)}
        {Pot(-230, -164, 70, 60, ALU, ALU)}
        {Box(200, -186, 70, 22, "#C8A060", { rx: 6, sw: 4 })}
      </g>
    ) },
  "roast-duck-display-oven": { d: "Cantonese-style roast-meat shop corner: a red-and-gold glass case with glossy roast ducks and char siu hanging on hooks, a chopping block, and a tall barrel oven glowing beside it (vịt quay, xá xíu)", r: "beside blocking",
    g: { w: 580, h: 660 },
    b: (t, _v, night) => (
      <g>
        {Box(-280, -200, 340, 200, RED_D, { rx: 6 })}
        {Box(-286, -214, 352, 20, WOOD, { rx: 4, grain: "h" })}
        <rect x={-270} y={-560} width={320} height={346} fill="#D8ECF2" stroke={INK} strokeWidth={6} />
        {night && Glow(-110, -420, 200, "#FFE29A", 0.6)}
        <rect x={-286} y={-590} width={352} height={36} fill={RED} stroke={INK} strokeWidth={6} />
        <path d="M -270 -572 L 50 -572" stroke={GOLD} strokeWidth={6} strokeDasharray="20 12" />
        {rep([-286, 46], (x) => <rect x={x} y={-560} width={20} height={346} fill={RED} stroke={INK} strokeWidth={5} />)}
        <path d="M -260 -530 L 40 -530" stroke={METAL_D} strokeWidth={8} />
        {rep([-210, -130, -50], (x, i) => <g transform={`rotate(${sway(t, 2, i)} ${x} -530)`}>
          <path d={`M ${x} -530 l 0 20 q -10 6 0 12`} fill="none" stroke={METAL_D} strokeWidth={4} />
          {Shape(`M ${x} -500 Q ${x + 44} -470 ${x + 36} -380 Q ${x + 20} -330 ${x} -326 Q ${x - 20} -330 ${x - 36} -380 Q ${x - 44} -470 ${x} -500 Z`, "#A8401E", { hi: `M ${x - 22} -460 Q ${x - 30} -420 ${x - 22} -380` })}
          <path d={`M ${x - 8} -500 L ${x} -522 L ${x + 8} -500`} fill="#8A3014" stroke={INK} strokeWidth={3} /></g>)}
        {rep([-10, 20], (x) => <rect x={x - 10} y={-510} width={20} height={110} rx={6} fill="#C8402A" stroke={INK} strokeWidth={3.5} />)}
        {Box(-200, -238, 160, 24, "#C9A06A", { rx: 10, sw: 5 })}
        {Box(100, -470, 170, 470, "#6A6F76", { rx: 20 })}
        {rep([-340, -160], (y) => <path d={`M 102 ${y} L 268 ${y}`} stroke={INK} strokeWidth={5} />)}
        <rect x={140} y={-290} width={90} height={80} rx={10} fill="#2A1A14" stroke={INK} strokeWidth={5} />
        {Glow(185, -250, 70, "#FF7A3A", night ? 1 : 0.5)}
        <rect x={152} y={-270} width={66} height={40} rx={6} fill="#FF6A2A" opacity={0.7 + 0.3 * Math.sin(t * 4)} />
        {Shape("M 120 -470 L 250 -470 L 230 -520 L 140 -520 Z", METAL_D)}
        {Rod(185, -520, 185, -650, METAL_D, 20)}
        {Smoke(t, 185, -660, 0.6, 3)}
      </g>
    ) },
  "charity-kitchen-pot-row": { d: "charity / community kitchen: three giant pots steaming on a long brick fire bed, ladles, a red banner overhead (bếp ăn từ thiện, nấu cơm cho bệnh nhân)", r: "beside blocking",
    g: { w: 940, h: 640 },
    b: (t, v, night) => (
      <g>
        {rep([-440, 440], (x) => Rod(x, 0, x, -620, BAMBOO_D, 16))}
        {Box(-430, -620, 860, 70, RED, { rx: 6 })}
        <text x={0} y={-572} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={40} fill={YELLOW}>{pick(v, ["BẾP ĂN TỪ THIỆN", "BẾP ĂN 0 ĐỒNG", "NỒI CHÁO TÌNH THƯƠNG"])}</text>
        {Stones(-420, -140, 840, 140, "#B5643C", { row: 46, minW: 60, maxW: 110, seed: 21 })}
        {rep([-280, 0, 280], (x, i) => <g>
          <path d={`M ${x - 50} 0 L ${x - 50} -60 Q ${x} -100 ${x + 50} -60 L ${x + 50} 0 Z`} fill="#2A1A14" {...s} strokeWidth={5} />
          {Fire(t + i, x, -6, 0.45, night)}
          {Pot(x, -140, 240, 190, ALU)}
          {Broth(x, -330, 116, pick(i + (v ?? 0), [RICE, "#E8D29A", "#F0E2C0"]))}
          {Bubbles(t + i, x, -330, 150, "#E8D29A", 4)}
          {Rod(x + 60, -330, x + 120, -440, WOOD_D, 10)}
          {Steam(t + i * 0.7, x - 30, -350, 1.1)}{Steam(t + i * 0.7 + 1, x + 30, -350, 0.9)}
        </g>)}
      </g>
    ) },
  "beach-seafood-feast-table": { d: "beachside seafood feast on a low plastic table: a grilled red lobster, a tray of steamed clams, crabs, scallops grilled with spring onion, lime-salt-pepper dip and beer (hải sản bãi biển) — sit on low stools at it", r: "lowtable seat table_set",
    g: { w: 600, h: 300, seat: 70, front: true },
    b: () => <g />,
    f: (t, v) => {
      const c = pick(v, PLASTIC, 1);
      return (
        <g>
          {PlasticLegs([-220, 220], -130, c)}
          {Box(-280, -150, 560, 24, c, { rx: 10 })}
          {Plate(-10, -150, 200)}
          {Shape("M -80 -178 Q -60 -204 0 -204 Q 60 -204 70 -180 Q 0 -166 -80 -178 Z", "#D8402A")}
          {rep(range(4), (i) => <path d={`M ${-50 + i * 26} -200 L ${-46 + i * 26} -178`} stroke={RED_D} strokeWidth={3} />)}
          <path d="M 70 -186 L 100 -194 L 96 -178 Z" fill="#D8402A" stroke={INK} strokeWidth={3} />
          {rep([-1, 1], (d) => <g><path d={`M -80 -190 Q -120 ${-200 + d * 20} -150 ${-206 + d * 16}`} fill="none" stroke={INK} strokeWidth={3} />
            <ellipse cx={-96} cy={-190 + d * 12} rx={20} ry={9} fill="#E84A2A" stroke={INK} strokeWidth={3} /></g>)}
          {Shape("M -270 -150 L -150 -150 L -156 -178 L -264 -178 Z", METAL, { sw: 4 })}
          {rep(range(6), (i) => <path d={`M ${-256 + (i % 3) * 34} ${-178 - Math.floor(i / 3) * 12} q 14 -16 28 0 Z`} fill={i % 2 ? "#E8D8C0" : "#D8C0A0"} stroke={INK} strokeWidth={2.5} />)}
          {rep([140, 190], (x, i) => <g><path d={`M ${x - 24} -152 Q ${x} -186 ${x + 24} -152 Z`} fill="#F0D8C0" stroke={INK} strokeWidth={3} />
            <ellipse cx={x} cy={-162} rx={14} ry={6} fill="#E8C88A" />{rep([-6, 6], (d) => <path d={`M ${x + d} -166 l 3 -6`} stroke={LEAF} strokeWidth={4} />)}{Steam(t + i, x, -180, 0.3)}</g>)}
          <ellipse cx={100} cy={-138} rx={22} ry={7} fill={WHITE} stroke={INK} strokeWidth={3} /><circle cx={104} cy={-142} r={5} fill={LEAF_L} />
          {Can(240, -150, "#2F8A4A")}{Bottle(-210, -150, 30, 110, "#3E7A3A", WHITE)}
        </g>
      );
    } },
};

