/** batch 22 (2026-12-13): shop and service interiors — the counters, shelves and machines people stand at. A salon kit
 *  (barber mirror station, dryer hood, wash basin, nail table), a sewing / clothes kit (tailor's cutting table, sewing
 *  workstation, mannequin, fitting-room curtain, shoe wall, optician's frame wall), shop counters (checkout belt with a
 *  scanner, phone showcase, gold shop, pawn shop, post office, print shop, repair bench with a soldering iron), shelves of
 *  goods (tạp hóa shelf, glass-door drinks cooler, pharmacy, stationery, toys, pet tanks, TV wall, hardware pegboard),
 *  food service (cake decorating, bread rack, ice-cream case, juice bar, noodle kitchen pass, chalk menu board), a
 *  laundromat washer row, a photo studio and belt queue barriers. Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, METAL, METAL_D, type PropDef, PAPER, PINK, RED, Steam, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, dk, hash, lt, pick } from "./mat";

const GLASS = "#BFE3EE", CHROME = "#D4DAE0", STEEL = "#8C949C", BLUE_STRIPE = "#2C5AA0", ORANGE_C = "#F28A2B";
const SCREENS = ["#7FC0E0", "#F07A8C", "#FFD43B", "#7CE0A0", "#B57AFF", "#FF9A5A"] as const;
const BRANDS = ["#D23A3A", "#2F7FD0", "#2FA36B", "#F0B429", "#7A4E8C", "#E8893A", "#F07A8C", "#3D6B8F"] as const;
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;

/** a glass pane: translucent tint (skipped in 3D), ink frame, a glint */
const Pane = (x: number, y: number, w: number, h: number, sw = 5, glint = true) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={GLASS} opacity={0.3} />
    <rect x={x} y={y} width={w} height={h} fill="none" {...s} strokeWidth={sw} />
    {glint && Glint(x + 16, y + 44, Math.min(1, w / 160))}
  </g>
);
const label = (x: number, y: number, txt: string, size: number, fill = WHITE, weight = 800) =>
  <text x={x} y={y} textAnchor="middle" fontFamily="Helvetica, Arial, sans-serif" fontWeight={weight} fontSize={size} fill={fill}>{txt}</text>;
/** an outlined stroke (wire, cord, rail) */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** a row of packaged goods standing on a shelf at y, from x0 to x1 (boxes, bottles, bags by seed) */
const Goods = (x0: number, x1: number, y: number, seed: number, hMax = 70, kinds: readonly string[] = ["box", "bottle", "bag", "can"]) => {
  const out: React.ReactNode[] = [];
  let x = x0 + 6, i = 0;
  while (x < x1 - 20) {
    const kind = kinds[Math.floor(hash(seed, i) * kinds.length)]!, c = BRANDS[Math.floor(hash(seed, i + 50) * BRANDS.length)]!;
    const w = kind === "can" ? 24 : kind === "bottle" ? 22 : 30 + hash(seed, i + 9) * 18, h = Math.min(hMax, kind === "can" ? 34 : 40 + hash(seed, i + 3) * (hMax - 40));
    if (x + w > x1 - 4) break;
    out.push(<g key={i}>
      {kind === "bottle"
        ? <path d={`M ${x} ${y} L ${x} ${y - h * 0.62} Q ${x} ${y - h * 0.75} ${x + w * 0.32} ${y - h * 0.8} L ${x + w * 0.32} ${y - h} L ${x + w * 0.68} ${y - h} L ${x + w * 0.68} ${y - h * 0.8} Q ${x + w} ${y - h * 0.75} ${x + w} ${y - h * 0.62} L ${x + w} ${y} Z`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        : kind === "bag"
          ? <path d={`M ${x} ${y} L ${x + 3} ${y - h} L ${x + w - 3} ${y - h} L ${x + w} ${y} Z`} fill={c} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          : <rect x={x} y={y - h} width={w} height={h} rx={kind === "can" ? 5 : 2} fill={c} stroke={INK} strokeWidth={3} />}
      <rect x={x + 4} y={y - h * 0.55} width={w - 8} height={h * 0.2} fill={WHITE} opacity={0.75} />
    </g>);
    x += w + 4; i++;
  }
  return <g>{out}</g>;
};
/** shelving frame: uprights + boards; returns node; boards at ys (top of each board) */
const Shelves = (x: number, top: number, w: number, ys: readonly number[], c: string, back?: string) => (
  <g>
    {back && Box(x, top, w, -top, back, { flat: true, sw: 6 })}
    {rep(ys, (y) => Box(x - 4, y, w + 8, 14, c, { sw: 4 }))}
    {Box(x - 14, top, 18, -top, dk(c, 0.1), { sw: 5 })}
    {Box(x + w - 4, top, 18, -top, dk(c, 0.1), { sw: 5 })}
  </g>
);
/** a counter body (front part) from -w/2..w/2, height h, with a top slab */
const CounterBody = (w: number, h: number, c: string, top: string, o: { grain?: boolean } = {}) => (
  <g>
    {Box(-w / 2, -h, w, h, c, { grain: o.grain ? "v" : undefined, rx: 4 })}
    {Box(-w / 2 - 14, -h - 24, w + 28, 26, top, { rx: 5 })}
    <rect x={-w / 2 + 6} y={-14} width={w - 12} height={14} fill={dk(c, 0.35)} />
  </g>
);
/** a little smartphone at (x, y) top-left */
const Phone = (x: number, y: number, w: number, h: number, scr: string, body = DARK) => (
  <g><rect x={x} y={y} width={w} height={h} rx={w * 0.18} fill={body} stroke={INK} strokeWidth={3} />
    <rect x={x + w * 0.12} y={y + h * 0.08} width={w * 0.76} height={h * 0.84} rx={w * 0.08} fill={scr} /></g>
);
/** a sparkle (gold glints) */
const Spark = (x: number, y: number, r: number, c = "#FFFFFF") => (
  <path d={`M ${x} ${y - r} Q ${x} ${y} ${x + r} ${y} Q ${x} ${y} ${x} ${y + r} Q ${x} ${y} ${x - r} ${y} Q ${x} ${y} ${x} ${y - r} Z`} fill={c} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
);
/** a small swimming fish at (x, y) facing d (±1) */
const Fish = (x: number, y: number, k: number, d: number, c: string, t: number) => (
  <g transform={`translate(${x} ${y}) scale(${d * k} ${k})`}>
    <path d={`M -14 0 L -28 ${-10 + 3 * Math.sin(t * 9)} L -28 ${10 + 3 * Math.sin(t * 9)} Z`} fill={c} stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
    <ellipse cx={0} cy={0} rx={18} ry={10} fill={c} stroke={INK} strokeWidth={2.5} />
    <circle cx={8} cy={-2} r={2.4} fill={INK} />
  </g>
);
/** a hanging garment on a hanger: hook at (x, y) */
const Garment = (x: number, y: number, c: string, kind: "shirt" | "dress" | "coat", k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <path d="M 0 0 q 0 -12 8 -14" fill="none" stroke={METAL_D} strokeWidth={3.5} strokeLinecap="round" />
    {kind === "dress"
      ? Shape("M -20 8 L 20 8 L 26 50 L 52 150 L -52 150 L -26 50 Z", c, { sw: 4, hi: "M -14 20 L -18 46" })
      : kind === "coat"
        ? Shape("M -42 8 L 42 8 L 50 40 L 44 180 L -44 180 L -50 40 Z", c, { sw: 4, hi: "M -36 20 L -40 120" })
        : Shape("M -40 8 L 40 8 L 62 40 L 46 54 L 36 44 L 36 120 L -36 120 L -36 44 L -46 54 L -62 40 Z", c, { sw: 4, hi: "M -30 20 L -30 100" })}
    <path d="M -42 8 L 0 0 L 42 8" fill="none" stroke={METAL_D} strokeWidth={4} strokeLinecap="round" />
    {kind !== "dress" && <path d="M 0 10 L 0 34" stroke={dk(c, 0.4)} strokeWidth={3} />}
  </g>
);

export const EXTRA22: Record<string, PropDef> = {
  // ── salon ────────────────────────────────────────────────────────────────────
  "barber-mirror-station": { d: "barber shop station: a hydraulic barber chair before a big wall mirror, a shelf of clippers and tonics, a striped barber pole turning (tiệm hớt tóc)", r: "chair seat seat_front blocking",
    g: { w: 520, h: 720, seat: 170 },
    b: (t, v, night) => {
      const c = pick(v, ["#8E1E1E", "#2C3E5A", "#2A2E35"]);
      const scroll = (t * 50) % 40;
      return (
        <g>
          {Box(-250, -700, 400, 460, WOOD_L, { rx: 8, grain: "v" })}
          <rect x={-226} y={-676} width={352} height={412} rx={6} fill="#CFE6EE" {...s} />
          <path d="M -200 -640 L -120 -640 L -200 -560 Z" fill={WHITE} opacity={0.55} />
          {Glint(-190, -500, 1.4)}
          {night && Glow(-50, -700, 140, "#FFE8A8", 0.9)}
          {Box(-250, -250, 400, 22, WOOD, { sw: 5 })}
          {rep([-220, -186, -150], (x, i) => <rect x={x} y={-300} width={24} height={50} rx={6} fill={pick(i, ["#2F7FD0", "#2FA36B", "#E8893A"])} {...s} strokeWidth={3} />)}
          {Shape("M 40 -250 L 40 -296 Q 40 -306 52 -306 L 92 -306 Q 104 -306 104 -296 L 104 -250 Z", DARK, { sw: 4 })}
          <path d="M 104 -290 q 20 0 26 30" fill="none" stroke={INK} strokeWidth={3} />
          {/* barber pole */}
          {Box(192, -660, 52, 30, CHROME, { rx: 8, sw: 4 })}
          <rect x={196} y={-630} width={44} height={200} fill={WHITE} {...s} strokeWidth={5} />
          {rep(range(6), (i) => { const y = -630 + ((i * 40 + scroll) % 200); const y1 = Math.min(-430, y + 26);
            return <path d={`M 199 ${y} L 237 ${Math.max(-628, y - 14)} L 237 ${Math.max(-628, y1 - 14)} L 199 ${y1} Z`} fill={i % 2 ? RED : BLUE_STRIPE} />; })}
          <rect x={196} y={-630} width={44} height={200} fill="none" {...s} strokeWidth={5} />
          {Box(192, -432, 52, 30, CHROME, { rx: 8, sw: 4 })}
          {/* chair */}
          {Box(-60, -24, 120, 24, CHROME, { rx: 10, sw: 5 })}
          {Rod(0, -24, 0, -120, CHROME, 22)}
          {Shape("M -96 -170 L 96 -170 L 104 -128 L -104 -128 Z", c, { hi: "M -86 -160 L 86 -160" })}
          {Shape("M -84 -170 L -94 -380 Q -94 -410 -60 -410 L 60 -410 Q 94 -410 94 -380 L 84 -170 Z", c, { hi: "M -78 -190 L -84 -380" })}
          {Box(-40, -450, 80, 40, dk(c, 0.1), { rx: 16, sw: 5 })}
          {rep([-1, 1], (d) => <g>{Box(d > 0 ? 92 : -130, -240, 38, 22, CHROME, { rx: 8, sw: 4 })}{Rod(d * 110, -220, d * 110, -170, CHROME, 8)}</g>)}
          {Rod(-50, -128, -70, -60, CHROME, 10)}{Box(-110, -66, 80, 16, CHROME, { rx: 6, sw: 4 })}
        </g>
      );
    } },
  "salon-dryer-hood": { d: "hair-salon hood dryer on a chair: a tilted dome on a chrome arm, a timer dial glowing (máy sấy tóc chụp)", r: "chair seat",
    g: { w: 360, h: 640, seat: 160 },
    b: (t, v, night) => {
      const c = pick(v, ["#F07A8C", "#7FC0E0", "#EDE0C2"]), on = 0.6 + 0.4 * Math.sin(t * 6);
      return (
        <g>
          {Box(-40, -20, 80, 20, CHROME, { rx: 8, sw: 5 })}
          {Rod(110, -20, 110, -480, CHROME, 14)}{Box(80, -24, 60, 24, CHROME, { rx: 8, sw: 4 })}
          {Rod(110, -480, 60, -520, CHROME, 12)}
          {Glow(0, -470, 120, "#FFB35A", 0.35 * on)}
          {Shape("M -110 -420 Q -120 -600 10 -606 Q 130 -600 120 -440 Q 60 -400 -110 -420 Z", c, { hi: "M -86 -470 Q -90 -572 0 -584" })}
          <path d="M -110 -420 Q 0 -380 120 -440" fill="none" stroke={dk(c, 0.4)} strokeWidth={10} strokeLinecap="round" />
          {rep(range(4), (i) => <path d={`M ${-60 + i * 36} -560 l 0 30`} stroke={dk(c, 0.3)} strokeWidth={6} strokeLinecap="round" />)}
          <circle cx={84} cy={-520} r={16} fill={DARK} {...s} strokeWidth={4} />
          <circle cx={84} cy={-520} r={6} fill={night ? "#FF8A3A" : RED} opacity={on} />
          {Shape("M -110 -160 L 110 -160 L 118 -120 L -118 -120 Z", "#5A4A6A", { hi: "M -100 -150 L 100 -150" })}
          {Shape("M -100 -160 L -108 -360 Q -108 -390 -70 -390 L 70 -390 Q 108 -390 108 -360 L 100 -160 Z", "#5A4A6A", { hi: "M -94 -180 L -98 -360" })}
          {Rod(0, -120, 0, -20, CHROME, 18)}
        </g>
      );
    } },
  "salon-wash-basin": { d: "hair-washing station: a reclining shampoo chair with its head end at a black basin, a spray hose dripping, bottles of shampoo (ghế gội đầu)", r: "chair seat",
    g: { w: 660, h: 420, seat: 170 },
    b: (t, v) => {
      const c = pick(v, ["#2A2E35", "#F4F1EA", "#8E1E1E"]), drip = (t * 1.4) % 1;
      return (
        <g>
          {Box(-320, -360, 160, 360, dk(WHITE, 0.08), { rx: 10 })}
          {Shape("M -330 -360 L -150 -360 Q -150 -300 -240 -296 Q -330 -300 -330 -360 Z", DARK, { hi: "M -314 -352 L -170 -352" })}
          {Rod(-290, -360, -290, -410, CHROME, 10)}{Stroke("M -290 -410 q 30 -20 40 10", CHROME, 6, 5)}
          <ellipse cx={-250} cy={-390 + drip * 40} rx={4} ry={6} fill={GLASS} stroke={INK} strokeWidth={2} />
          {rep([-300, -264, -228], (x, i) => <g><rect x={x} y={-130} width={26} height={58} rx={6} fill={pick(i, ["#F07A8C", "#7FC0E0", "#FFD43B"])} {...s} strokeWidth={3} />
            <rect x={x + 8} y={-142} width={10} height={14} fill={DARK} /></g>)}
          {Box(-340, -72, 200, 18, CHROME, { rx: 4, sw: 4 })}
          {/* reclining chair */}
          {Shape("M -170 -310 Q -190 -276 -150 -250 L 40 -170 L 40 -230 L -130 -310 Z", c, { hi: "M -160 -296 L 20 -220" })}
          {Shape("M 30 -230 L 260 -200 Q 300 -196 300 -166 L 300 -150 L 30 -150 Z", c, { hi: "M 40 -220 L 250 -192" })}
          {Box(10, -150, 300, 40, dk(c, 0.15), { rx: 10 })}
          {rep([30, 280], (x) => Rod(x, -110, x, 0, CHROME, 12))}
          {Box(0, -260, 50, 20, CHROME, { rx: 8, sw: 4 })}
        </g>
      );
    } },
  "nail-salon-table": { d: "manicure table with a hand cushion, rows of colourful nail-polish bottles, a small UV lamp glowing purple (tiệm làm móng)", r: "table table_set",
    g: { w: 460, h: 330, seat: 150, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const c = pick(v, [WHITE, "#F7D6DE", "#E8DCC0"]);
      return (
        <g>
          {Box(-200, -230, 120, 230, dk(c, 0.06), { rx: 6 })}
          {rep([-180, -110], (y) => <g>{Box(-192, y, 104, 48, c, { rx: 4, sw: 4 })}<circle cx={-140} cy={y + 24} r={6} fill={GOLD} stroke={INK} strokeWidth={2} /></g>)}
          {rep([170], (x) => Rod(x, -230, x, 0, CHROME, 12))}
          {Box(-220, -256, 440, 28, c, { rx: 8 })}
          {Box(-60, -290, 90, 34, "#F07A8C", { rx: 16, sw: 5 })}
          {Glow(130, -290, 70, "#B57AFF", night ? 0.9 : 0.4 * (0.8 + 0.2 * Math.sin(t * 4)))}
          {Shape("M 80 -256 L 80 -300 Q 130 -340 180 -300 L 180 -256 Z", WHITE, { sw: 5, hi: "M 90 -300 Q 130 -326 168 -300" })}
          <path d="M 92 -262 L 168 -262" stroke="#B57AFF" strokeWidth={8} />
          {rep(range(8), (i) => { const x = -200 + i * 16, h = 26; return <g><rect x={x} y={-256 - h - 30 * (i % 2)} width={12} height={h} rx={3} fill={pick(i, ["#D8402F", "#F07A8C", "#7A4E8C", "#2F7FD0", "#F0B429", "#2FA36B", "#E8893A", "#141212"], 3)} stroke={INK} strokeWidth={2.5} />
            <rect x={x + 3} y={-256 - h - 30 * (i % 2) - 10} width={6} height={10} fill={DARK} /></g>; })}
          {Box(-206, -290, 136, 8, WOOD_L, { sw: 3 })}
        </g>
      );
    } },
  // ── sewing / clothes ─────────────────────────────────────────────────────────
  "tailor-cutting-table": { d: "tailor's big cutting table: a bolt of cloth unrolled with a chalked pattern, shears and a tape measure, fabric rolls standing behind (tiệm may đo)", r: "counter seat table_set blocking",
    g: { w: 720, h: 520, seat: 150, front: true },
    b: (_t, v) => (
      <g>
        {Box(-330, -500, 660, 34, WOOD, { grain: "h" })}
        {rep(range(9), (i) => { const x = -310 + i * 72, h = 300 + hash(v ?? 0, i) * 160, c = pick(i + (v ?? 0), ["#C8352E", "#3D6B8F", "#E8D7A8", "#2C3E5A", "#7C9A6A", "#B55A8A", "#D9A93B", "#6E4524"], 1);
          return <g transform={`rotate(${(i % 3 - 1) * 4} ${x} 0)`}>{Box(x - 26, -h, 52, h - 240, c, { rx: 20, sw: 5 })}<ellipse cx={x} cy={-h + 4} rx={22} ry={8} fill={lt(c, 0.25)} stroke={INK} strokeWidth={3} /></g>; })}
      </g>
    ),
    f: (_t, v) => {
      const cloth = pick(v, ["#3D6B8F", "#C8352E", "#E8D7A8"]);
      return (
        <g>
          {rep([-320, 320], (x) => Box(x - 16, -240, 32, 240, WOOD_D, { sw: 5 }))}
          {Box(-300, -150, 600, 20, WOOD_D, { sw: 4 })}
          {Box(-350, -270, 700, 34, WOOD_L, { grain: "h" })}
          {Shape("M -260 -270 L 230 -270 L 240 -236 L 250 -200 L 220 -200 L 210 -236 L -250 -236 Z", cloth, { sw: 5 })}
          <ellipse cx={-260} cy={-262} rx={22} ry={30} fill={dk(cloth, 0.1)} {...s} strokeWidth={5} />
          <path d="M -180 -260 q 60 -8 120 0 q 30 4 60 -2" fill="none" stroke={WHITE} strokeWidth={3} strokeDasharray="8 6" />
          <path d="M -60 -276 L 300 -276" fill="none" stroke={YELLOW} strokeWidth={8} />
          {rep(range(9), (i) => <path d={`M ${-50 + i * 40} -280 L ${-50 + i * 40} -272`} stroke={INK} strokeWidth={2} />)}
          <g transform="rotate(-12 120 -290)">{Shape("M 60 -294 L 170 -288 L 170 -282 L 60 -288 Z", CHROME, { sw: 3 })}
            <circle cx={50} cy={-282} r={12} fill="none" stroke={INK} strokeWidth={9} /><circle cx={50} cy={-282} r={12} fill="none" stroke={RED} strokeWidth={4} /></g>
        </g>
      );
    } },
  "sewing-workstation": { d: "seamstress's work table: an electric sewing machine with a lamp, cloth feeding under the needle that bobs, a rack of thread spools on the wall (bàn máy may)", r: "table table_set",
    g: { w: 540, h: 620, seat: 150, front: true },
    b: (_t, v) => (
      <g>
        {Box(-220, -620, 300, 180, WOOD_L, { rx: 4 })}
        {rep(range(18), (i) => { const x = -196 + (i % 6) * 46, y = -594 + Math.floor(i / 6) * 54;
          return <g><path d={`M ${x + 6} ${y + 46} L ${x + 6} ${y}`} stroke={WOOD_D} strokeWidth={3} /><rect x={x - 6} y={y + 8} width={24} height={30} rx={4} fill={BRANDS[(i + (v ?? 0)) % BRANDS.length]} stroke={INK} strokeWidth={2.5} /></g>; })}
      </g>
    ),
    f: (t, v, night) => {
      const c = pick(v, [WHITE, "#2A2E35", "#C8D9C0"]), bob = Math.abs(Math.sin(t * 14)) * 8, cloth = pick(v, ["#F07A8C", "#3D6B8F", "#E8893A"], 2);
      return (
        <g>
          {rep([-240, 240], (x) => Rod(x, -220, x, 0, METAL_D, 12))}
          {Box(-250, -110, 500, 14, METAL_D, { sw: 4 })}
          {Box(-50, -60, 90, 20, DARK, { rx: 4, sw: 4 })}
          {Box(-260, -240, 520, 28, WOOD, { grain: "h" })}
          {Shape("M -150 -240 L 150 -240 L 150 -270 L -150 -270 Z", c)}
          {Shape("M 60 -270 L 60 -390 Q 60 -410 40 -410 L -150 -410 Q -170 -410 -170 -390 L -170 -350 L -110 -350 L -110 -370 L 10 -370 L 10 -270 Z", c, { hi: "M -160 -390 L 40 -398" })}
          <circle cx={30} cy={-330} r={20} fill={dk(c, 0.15)} {...s} strokeWidth={5} />
          {Rod(-140, -350, -140, -300 + bob, CHROME, 6)}
          <circle cx={-80} cy={-420} r={8} fill={RED} stroke={INK} strokeWidth={3} />
          {Shape(`M -260 -240 L -260 -270 L -90 -272 Q -60 -270 -40 -240 Z`, cloth, { sw: 4 })}
          {Stitch("M -250 -258 L -150 -258", WHITE)}
          {night && Glow(-200, -330, 90, "#FFE8A8", 0.9)}
          {Stroke("M 150 -270 Q 200 -340 160 -400 L -160 -430", METAL_D, 6, 5)}
          {Shape("M -200 -430 L -140 -440 L -150 -400 L -210 -396 Z", METAL_D, { sw: 4 })}
        </g>
      );
    } },
  "mannequin-outfit": { d: "shop mannequin on a stand dressed in an outfit — áo dài, a suit or a summer dress by variant (ma-nơ-canh)", r: "",
    g: { w: 260, h: 600 },
    b: (_t, v) => {
      const k = (v ?? 0) % 3, c = pick(v, ["#C8352E", "#2C3E5A", "#F2C94C", "#7FC0E0", "#F07A8C"], 4);
      return (
        <g>
          {Box(-80, -18, 160, 18, METAL_D, { rx: 8, sw: 5 })}
          {Rod(0, -18, 0, -300, CHROME, 10)}
          <ellipse cx={0} cy={-560} rx={34} ry={40} fill="#E9DCC6" {...s} />
          {Rod(0, -520, 0, -500, "#E9DCC6", 18)}
          {k === 0 && <g>
            {Shape("M -60 -100 L -6 -100 L 0 -250 L 6 -100 L 60 -100 L 42 -330 L -42 -330 Z", WHITE, { sw: 5 })}
            {Shape("M -56 -500 L 56 -500 L 76 -470 L 50 -330 L 30 -320 L 26 -110 L -26 -110 L -30 -320 L -50 -330 L -76 -470 Z", c, { hi: "M -44 -480 L -40 -340" })}
            {rep([-1, 1], (d) => Shape(`M ${d * 56} -498 L ${d * 80} -470 L ${d * 96} -330 L ${d * 76} -326 L ${d * 62} -450 Z`, c, { sw: 4 }))}
            <path d="M -24 -500 Q 0 -480 24 -500" fill="none" stroke={GOLD} strokeWidth={5} />
            {rep([-460, -420, -380], (y) => <circle cx={-26} cy={y} r={5} fill={GOLD} stroke={INK} strokeWidth={2} />)}
          </g>}
          {k === 1 && <g>
            {rep([-1, 1], (d) => Shape(`M ${d * 4} -320 L ${d * 50} -320 L ${d * 42} -100 L ${d * 10} -100 Z`, dk(c, 0.1), { sw: 5 }))}
            {Shape("M -60 -500 L 60 -500 L 66 -300 L -66 -300 Z", c, { hi: "M -50 -480 L -54 -320" })}
            {Shape("M -22 -500 L 22 -500 L 0 -400 Z", WHITE, { sw: 4 })}
            {Shape("M -6 -490 L 6 -490 L 10 -420 L 0 -406 L -10 -420 Z", RED, { sw: 3 })}
            {rep([-1, 1], (d) => Shape(`M ${d * 60} -498 L ${d * 84} -470 L ${d * 92} -320 L ${d * 70} -316 L ${d * 62} -440 Z`, c, { sw: 4 }))}
            {rep([-370, -340], (y) => <circle cx={0} cy={y} r={5} fill={INK} />)}
          </g>}
          {k === 2 && <g>
            {Shape("M -40 -500 L 40 -500 L 46 -380 L 110 -160 Q 0 -140 -110 -160 L -46 -380 Z", c, { hi: "M -32 -480 L -36 -390" })}
            {rep([[-60, -230], [20, -290], [50, -200], [-20, -180], [-10, -420]] as const, ([x, y]) => <circle cx={x} cy={y} r={11} fill={WHITE} stroke={INK} strokeWidth={2.5} />)}
            {Box(-50, -390, 100, 16, dk(c, 0.3), { sw: 4 })}
            {rep([-1, 1], (d) => <path d={`M ${d * 30} -500 L ${d * 26} -530`} stroke={c} strokeWidth={6} />)}
          </g>}
          {Box(-6, -150, 12, 10, METAL_D, { sw: 2 })}
        </g>
      );
    } },
  "fitting-room-curtain": { d: "boutique fitting room: a curtained cubicle on a ring rail, the curtain swaying, a stool and a mirror beside, a hook with a hanger (phòng thử đồ)", r: "blocking",
    g: { w: 520, h: 740 },
    b: (t, v) => {
      const c = pick(v, ["#8E1E1E", "#3D6B8F", "#E8D7A8"]), sw = sway(t, 8);
      return (
        <g>
          {Box(-250, -740, 360, 740, lt(WOOD_L, 0.3), { rx: 4 })}
          {Box(-250, -740, 360, 30, WOOD_D, { sw: 5 })}
          {Rod(-230, -690, 90, -690, CHROME, 8)}
          {rep(range(8), (i) => <circle cx={-214 + i * 40} cy={-690} r={8} fill="none" stroke={INK} strokeWidth={4} />)}
          {Shape(`M -230 -684 L 90 -684 L ${100 + sw} -40 Q ${40 + sw} -20 ${-20 + sw} -40 Q ${-80 + sw} -20 ${-140 + sw * 0.6} -40 Q ${-200 + sw * 0.3} -20 -236 -40 Z`, c, { hi: "M -210 -660 L -214 -80" })}
          {rep(range(6), (i) => <path d={`M ${-190 + i * 50} -680 Q ${-196 + i * 50 + sw * (i / 6)} -360 ${-188 + i * 50 + sw * (i / 6)} -50`} fill="none" stroke={dk(c, 0.35)} strokeWidth={4} />)}
          {/* mirror + stool */}
          {Box(130, -560, 110, 420, WOOD, { rx: 50 })}
          <rect x={146} y={-540} width={78} height={380} rx={38} fill="#CFE6EE" {...s} strokeWidth={4} />
          {Glint(156, -470, 1)}
          {Box(130, -110, 110, 22, WOOD_L, { rx: 8, sw: 5 })}
          {rep([142, 228], (x) => Rod(x, -90, x, 0, WOOD_D, 8))}
          {Garment(180, -640, pick(v, ["#F2C94C", "#F07A8C", "#7C9A6A"], 3), "shirt", 0.6)}
        </g>
      );
    } },
  "shoe-shop-wall": { d: "shoe shop wall: lit glass shelves of sneakers, heels and boots, a padded try-on bench and a foot measure in front (cửa hàng giày)", r: "seat chair blocking",
    g: { w: 700, h: 740, seat: 110 },
    b: (_t, v, night) => {
      const ys = [-640, -500, -360, -220];
      return (
        <g>
          {Box(-340, -740, 680, 740, pick(v, ["#E8DCC0", "#DCE3E8", "#2A2E35"]), { flat: true })}
          {night && rep(ys, (y) => Glow(0, y + 10, 200, "#FFF1C8", 0.4))}
          {rep(ys, (y, r) => <g>{Box(-310, y, 620, 12, CHROME, { sw: 4 })}
            {rep(range(6), (i) => { const x = -280 + i * 100, kind = Math.floor(hash(r * 7 + i, v ?? 0) * 3), c = BRANDS[(r * 3 + i * 5 + (v ?? 0)) % BRANDS.length]!;
              return kind === 0
                ? <g>{Shape(`M ${x - 36} ${y} L ${x - 36} ${y - 30} Q ${x - 30} ${y - 46} ${x - 6} ${y - 44} L ${x + 10} ${y - 30} Q ${x + 36} ${y - 26} ${x + 40} ${y - 10} L ${x + 40} ${y} Z`, c, { sw: 4 })}<path d={`M ${x - 36} ${y - 6} L ${x + 40} ${y - 6}`} stroke={WHITE} strokeWidth={5} /></g>
                : kind === 1
                  ? <g>{Shape(`M ${x - 32} ${y - 48} Q ${x - 10} ${y - 50} ${x + 6} ${y - 18} L ${x + 36} ${y - 14} L ${x + 36} ${y - 4} L ${x - 6} ${y - 6} Q ${x - 22} ${y - 24} ${x - 30} ${y - 22} Z`, c, { sw: 4 })}<path d={`M ${x - 30} ${y - 22} L ${x - 30} ${y}`} stroke={INK} strokeWidth={5} /></g>
                  : Shape(`M ${x - 22} ${y - 80} L ${x + 6} ${y - 80} L ${x + 6} ${y - 24} L ${x + 36} ${y - 14} L ${x + 36} ${y} L ${x - 22} ${y} Z`, dk(c, 0.25), { sw: 4, hi: `M ${x - 14} ${y - 70} L ${x - 14} ${y - 20}` });
            })}</g>)}
          {/* try-on bench */}
          {Box(-200, -110, 400, 34, "#8E1E1E", { rx: 14 })}
          {rep([-180, 180], (x) => Rod(x, -76, x, 0, CHROME, 10))}
          {Shape("M 230 0 L 230 -14 L 310 -14 L 310 0 Z", "#7A818C", { sw: 4 })}
          {rep(range(5), (i) => <path d={`M ${240 + i * 15} -14 l 0 6`} stroke={WHITE} strokeWidth={2} />)}
        </g>
      );
    } },
  "optical-eyeglass-wall": { d: "optician's wall of eyeglass frames on lit rails, an eye chart, a small round mirror on the counter in front (tiệm kính mắt)", r: "counter seat table_set blocking",
    g: { w: 680, h: 720, seat: 150, front: true },
    b: (_t, v, night) => (
      <g>
        {Box(-340, -720, 680, 720, "#F4F1EA", { flat: true })}
        {night && Glow(-80, -500, 300, "#FFF6DA", 0.5)}
        {rep(range(5), (r) => { const y = -660 + r * 64; return <g>
          <path d={`M -310 ${y} L 140 ${y}`} stroke={CHROME} strokeWidth={6} />
          {rep(range(5), (i) => { const x = -270 + i * 90, c = pick(r * 5 + i + (v ?? 0), [DARK, "#8E1E1E", "#3D6B8F", GOLD, "#B5643C", "#7A4E8C"]);
            return <g>{rep([-1, 1], (d) => <rect x={x + d * 20 - 16} y={y + 6} width={32} height={22} rx={10} fill={GLASS} stroke={c} strokeWidth={5} />)}
              <path d={`M ${x - 4} ${y + 14} q 4 -5 8 0`} fill="none" stroke={c} strokeWidth={4} /></g>; })}</g>; })}
        {Box(180, -680, 130, 200, WHITE, { rx: 4, sw: 5 })}
        {rep(["E", "F P", "T O Z", "L P E D"], (txt, i) => label(245, -630 + i * 40, txt, 36 - i * 7, INK, 700))}
      </g>
    ),
    f: (_t, v) => (
      <g>
        {CounterBody(600, 270, pick(v, ["#2C3E5A", "#F4F1EA", "#6E4524"]), WHITE)}
        {rep([-180, 0, 180], (x) => <rect x={x - 70} y={-240} width={140} height={150} fill={GLASS} opacity={0.4} stroke={INK} strokeWidth={4} />)}
        {rep([-180, 0, 180], (x) => <g><rect x={x - 26} y={-130} width={52} height={18} rx={8} fill="none" stroke={DARK} strokeWidth={4} /></g>)}
        {Rod(160, -294, 160, -330, CHROME, 8)}
        <circle cx={160} cy={-360} r={34} fill="#CFE6EE" {...s} strokeWidth={5} />
        {Glint(144, -360, 0.6)}
      </g>
    ) },
  // ── shop counters ────────────────────────────────────────────────────────────
  "checkout-belt-scanner": { d: "supermarket checkout lane: a moving conveyor belt carrying groceries to a glass barcode scanner with a red laser, a card terminal and a bagging shelf (quầy thu ngân siêu thị)", r: "counter seat table_set blocking",
    g: { w: 740, h: 440, seat: 150, front: true },
    b: (t, v) => (
      <g>
        {Rod(300, -260, 300, -430, CHROME, 8)}
        {Box(260, -440, 80, 50, pick(v, ["#2FA36B", "#D23A3A", "#2F7FD0"]), { rx: 8, sw: 4 })}
        {label(300, -404, String(1 + ((v ?? 0) % 9)), 34)}
        <circle cx={300} cy={-454} r={8} fill={Math.sin(t * 3) > 0 ? "#7CFF8A" : "#2A5A3A"} stroke={INK} strokeWidth={3} />
      </g>
    ),
    f: (t, v, night) => {
      const c = pick(v, ["#2FA36B", "#D23A3A", "#2F7FD0"]), mv = (t * 60) % 120;
      return (
        <g>
          {Box(-370, -260, 740, 260, "#E4E7EA", { rx: 4 })}
          <rect x={-370} y={-120} width={740} height={30} fill={c} stroke={INK} strokeWidth={4} />
          {Box(-380, -290, 520, 34, DARK, { rx: 10 })}
          {rep(range(9), (i) => <path d={`M ${-370 + ((i * 60 + mv) % 500)} -286 l 0 26`} stroke="#4A4F58" strokeWidth={4} />)}
          {rep([0, 1, 2], (i) => { const x = -350 + ((i * 160 + t * 50) % 440);
            return i === 0 ? Shape(`M ${x} -290 L ${x} -340 L ${x + 50} -340 L ${x + 50} -290 Z`, "#F0B429", { sw: 4 })
              : i === 1 ? <g><rect x={x} y={-350} width={24} height={60} rx={6} fill="#7FC0E0" stroke={INK} strokeWidth={4} /><rect x={x + 6} y={-362} width={12} height={14} fill={RED} stroke={INK} strokeWidth={2} /></g>
                : <ellipse cx={x + 20} cy={-310} rx={26} ry={20} fill="#E8893A" stroke={INK} strokeWidth={4} />; })}
          {Box(140, -300, 240, 44, "#5A6270", { rx: 6 })}
          <rect x={180} y={-300} width={120} height={14} fill={night ? "#FF5A5A" : "#C8352E"} stroke={INK} strokeWidth={3} />
          {Math.sin(t * 7) > -0.3 && <path d="M 190 -300 L 240 -360 L 290 -300" fill="none" stroke="#FF3A3A" strokeWidth={3} opacity={0.8} />}
          {Box(310, -350, 60, 50, DARK, { rx: 6, sw: 4 })}
          <rect x={318} y={-344} width={44} height={20} fill={night ? "#7CFF8A" : "#4AA86A"} />
          {rep(range(6), (i) => <rect x={318 + (i % 3) * 15} y={-320 + Math.floor(i / 3) * 9} width={12} height={6} fill={CREAM} />)}
        </g>
      );
    } },
  "phone-shop-showcase": { d: "mobile-phone shop glass showcase: rows of phones with glowing screens on stands, a demo phone on a tether, price tags, a brand light box above (cửa hàng điện thoại)", r: "counter seat table_set blocking",
    g: { w: 720, h: 640, seat: 150, front: true },
    b: (_t, v, night) => {
      const c = pick(v, ["#D23A3A", "#2F7FD0", "#F0B429"]);
      return (
        <g>
          {Box(-340, -640, 680, 90, c, { rx: 8 })}
          {night && Glow(0, -595, 300, lt(c, 0.4), 0.6)}
          {label(0, -578, pick(v, ["ĐIỆN THOẠI", "MOBILE", "SMARTPHONE"], 2), 52)}
          {Box(-320, -540, 640, 280, "#E4E7EA", { flat: true })}
          {rep(range(2), (r) => <g>{Box(-300, -420 + r * 140, 600, 10, CHROME, { sw: 3 })}
            {rep(range(7), (i) => Phone(-284 + i * 84, -500 + r * 140, 44, 78, pick(i + r * 7 + (v ?? 0), ["#7FC0E0", "#F07A8C", "#FFD43B", "#7CE0A0", "#B57AFF"]), pick(i, [DARK, "#D4DAE0", GOLD])))}</g>)}
        </g>
      );
    },
    f: (t, v, night) => (
      <g>
        {CounterBody(660, 270, "#2A2E35", WHITE)}
        <rect x={-320} y={-250} width={640} height={130} fill={GLASS} opacity={0.35} stroke={INK} strokeWidth={4} />
        {rep(range(6), (i) => <g>{Phone(-290 + i * 100, -230, 40, 70, night ? lt(SCREENS[(i + Math.floor(t / 1.5)) % 6]!, 0.25) : SCREENS[(i + Math.floor(t / 1.5)) % 6]!, pick(i + (v ?? 0), [DARK, CHROME, GOLD]))}
          <rect x={-292 + i * 100} y={-152} width={44} height={18} fill={YELLOW} stroke={INK} strokeWidth={2} /></g>)}
        {Glint(-300, -200, 0.8)}
        {Phone(90, -330, 50, 80, night ? "#9FE8FF" : "#7FC0E0")}
        {Stroke("M 115 -250 q -10 20 20 26", DARK, 3, 3)}
      </g>
    ) },
  "repair-bench-soldering": { d: "electronics repair bench: a magnifier lamp, a phone opened up on a mat, a soldering iron throwing sparks with a curl of smoke, multimeter and tiny screwdrivers (sửa điện thoại / đồ điện)", r: "counter seat table_set",
    g: { w: 620, h: 600, seat: 150, front: true },
    b: () => (
      <g>
        {Box(-290, -600, 580, 260, "#C9C3B6", { flat: true })}
        {rep(range(24), (i) => <circle cx={-260 + (i % 12) * 46} cy={-560 + Math.floor(i / 12) * 60} r={5} fill={dk("#C9C3B6", 0.3)} />)}
        {rep([-240, -180, -120, 40, 100], (x, i) => <g><path d={`M ${x} -560 L ${x} -520`} stroke={METAL_D} strokeWidth={4} /><rect x={x - 6} y={-520} width={12} height={i % 2 ? 50 : 70} rx={4} fill={pick(i, [RED, "#2F7FD0", YELLOW, LEAF])} stroke={INK} strokeWidth={3} /></g>)}
        {Stroke("M 160 -560 q 40 30 0 60 q -40 30 0 60", RED, 5, 4)}
      </g>
    ),
    f: (t, _v, night) => {
      const sp = Math.max(0, Math.sin(t * 9));
      return (
        <g>
          {CounterBody(580, 250, WOOD, WOOD_L, { grain: true })}
          {Box(-240, -282, 300, 8, "#2E7A6A", { sw: 3 })}
          {Phone(-180, -330, 46, 80, "#3A5A3A", "#5A6270")}
          <rect x={-170} y={-318} width={26} height={24} fill="#2E7A3A" stroke={INK} strokeWidth={2} />
          {rep(range(5), (i) => <circle cx={-166 + (i % 3) * 9} cy={-306 + Math.floor(i / 3) * 9} r={2.5} fill={GOLD} />)}
          <g transform="rotate(-30 -20 -290)">{Box(-60, -300, 70, 18, "#3A3F47", { rx: 8, sw: 4 })}{Rod(10, -291, 60, -291, CHROME, 4)}</g>
          {Glow(-110, -312, 40, "#FFE07A", (night ? 1.2 : 0.7) * sp)}
          {rep(range(5), (i) => { const a = -0.4 - i * 0.5, r = 14 + 14 * sp; return <path d={`M ${-110 + Math.cos(a) * 6} ${-312 + Math.sin(a) * 6} L ${-110 + Math.cos(a) * r} ${-312 + Math.sin(a) * r}`} stroke="#FFC23A" strokeWidth={3} strokeLinecap="round" />; })}
          {Steam(t, -110, -320, 0.4)}
          {Box(90, -340, 70, 100, YELLOW, { rx: 8, sw: 5 })}
          <rect x={102} y={-330} width={46} height={26} fill="#C9D8A8" stroke={INK} strokeWidth={3} />
          <circle cx={125} cy={-276} r={14} fill={DARK} stroke={INK} strokeWidth={3} />
          {/* magnifier lamp */}
          {Rod(240, -280, 240, -430, METAL_D, 8)}{Rod(240, -430, 120, -470, METAL_D, 8)}
          {night && Glow(80, -420, 130, "#FFF4C8", 0.8)}
          {Shape("M 30 -460 Q 80 -500 130 -470 L 120 -440 Q 80 -460 40 -430 Z", WHITE, { sw: 5 })}
          <ellipse cx={80} cy={-452} rx={46} ry={14} fill={GLASS} opacity={0.5} stroke={INK} strokeWidth={4} />
          {Box(210, -294, 60, 16, METAL_D, { rx: 6, sw: 4 })}
        </g>
      );
    } },
  "post-office-parcel-counter": { d: "post-office counter: a parcel on a digital scale, a stamp pad and rubber stamp, a tray of letters, pigeonholes and a BƯU ĐIỆN sign behind (quầy bưu điện)", r: "counter seat table_set blocking",
    g: { w: 720, h: 660, seat: 150, front: true },
    b: (_t, v) => {
      const c = pick(v, ["#E8B92E", "#1F4E79", "#C8352E"]);
      return (
        <g>
          {Box(-340, -660, 680, 80, c, { rx: 8 })}
          {label(0, -606, "BƯU ĐIỆN", 50, c === "#E8B92E" ? "#1F4E79" : WHITE)}
          {Box(-320, -570, 640, 290, WOOD_L, { flat: true })}
          {rep(range(24), (i) => { const x = -310 + (i % 8) * 78, y = -560 + Math.floor(i / 8) * 92;
            return <g><rect x={x} y={y} width={70} height={84} fill={WOOD_D} stroke={INK} strokeWidth={4} />
              {hash(i, v ?? 0) > 0.35 && <rect x={x + 8} y={y + 30} width={54} height={50} fill={pick(i, [PAPER, WHITE, "#D7B98A", "#F2E0A8"])} stroke={INK} strokeWidth={2.5} />}</g>; })}
        </g>
      );
    },
    f: (_t, v) => (
      <g>
        {CounterBody(660, 270, pick(v, ["#E8DCC0", "#C9D8E4", "#D9C9A8"]), WOOD_L)}
        <rect x={-300} y={-220} width={180} height={60} rx={6} fill={dk(CREAM, 0.1)} stroke={INK} strokeWidth={4} />
        {Box(60, -310, 200, 16, CHROME, { rx: 4, sw: 4 })}
        {Box(90, -294, 140, 18, "#5A6270", { sw: 4 })}
        <rect x={130} y={-290} width={60} height={12} fill="#7CFF8A" />
        {Box(80, -430, 160, 120, "#C99A5E", { rx: 4 })}
        <path d="M 80 -380 L 240 -380 M 160 -430 L 160 -310" stroke="#E8D29A" strokeWidth={10} />
        <rect x={100} y={-420} width={60} height={30} fill={WHITE} stroke={INK} strokeWidth={3} />
        {Box(-200, -304, 70, 14, DARK, { rx: 4, sw: 4 })}
        {Box(-110, -330, 26, 40, WOOD_D, { rx: 6, sw: 4 })}{Box(-120, -294, 46, 14, DARK, { sw: 3 })}
        {Box(-310, -310, 90, 20, "#7A818C", { sw: 4 })}
        {rep(range(3), (i) => <rect x={-302 + i * 6} y={-326 - i * 4} width={70} height={18} fill={pick(i, [WHITE, PAPER, "#F2E0A8"])} stroke={INK} strokeWidth={2.5} />)}
      </g>
    ) },
  "pawn-shop-counter": { d: "pawn-shop counter behind iron bars with a pay slot: a watch, a guitar and a motorbike helmet pawned on shelves, a CẦM ĐỒ sign (tiệm cầm đồ)", r: "counter seat table_set blocking",
    g: { w: 700, h: 680, seat: 150, front: true },
    b: () => (
      <g>
        {Box(-340, -680, 680, 80, "#8E1E1E", { rx: 6 })}
        {label(0, -625, "CẦM ĐỒ", 54, YELLOW)}
        {Box(-320, -590, 640, 320, "#5A4A3A", { flat: true })}
        {Box(-300, -460, 600, 12, WOOD, { sw: 4 })}
        {Shape("M -260 -460 Q -290 -500 -260 -530 Q -240 -546 -226 -520 L -200 -580 L -186 -578 L -210 -512 Q -190 -490 -214 -462 Z", "#C08A55", { sw: 4 })}
        {Shape("M -60 -460 Q -60 -540 0 -540 Q 60 -540 60 -470 L 60 -460 Z", "#D23A3A", { sw: 5, hi: "M -40 -480 Q -40 -520 0 -524" })}
        <path d="M -50 -490 L 50 -490" stroke={DARK} strokeWidth={8} />
        {Box(120, -510, 90, 50, DARK, { rx: 6, sw: 4 })}<rect x={130} y={-502} width={70} height={34} fill="#9FBFD0" />
        {rep([230, 280], (x, i) => <g><circle cx={x} cy={-490} r={18} fill={i ? GOLD : CHROME} stroke={INK} strokeWidth={4} /><rect x={x - 6} y={-470} width={12} height={10} fill={DARK} /></g>)}
        {rep(range(5), (i) => <rect x={-280 + i * 120} y={-380} width={90} height={90} rx={4} fill={pick(i, ["#7A818C", "#B5643C", "#3D6B8F", "#6E4524", "#9AA0A6"])} stroke={INK} strokeWidth={4} />)}
      </g>
    ),
    f: (_t, _v, night) => (
      <g>
        {CounterBody(640, 270, "#6E4524", WOOD_L, { grain: true })}
        {rep(range(15), (i) => Rod(-300 + i * 43, -590, -300 + i * 43, -296, "#3A3D48", 5))}
        {Box(-320, -600, 640, 20, "#3A3D48", { sw: 4 })}
        <rect x={-70} y={-340} width={140} height={44} fill={INK} />
        {night && Glow(0, -330, 70, "#FFE07A", 0.6)}
        {Shape("M -40 -300 L 30 -300 L 34 -294 L -36 -294 Z", "#6FAE6A", { sw: 3 })}
      </g>
    ) },
  "gold-shop-showcase": { d: "gold shop (tiệm vàng): red-and-gold signboard, glass showcases glittering with gold chains, rings and bracelets on red velvet, a gold-price board (bảng giá vàng)", r: "counter seat table_set blocking",
    g: { w: 740, h: 680, seat: 150, front: true },
    b: (t, v, night) => (
      <g>
        {Box(-360, -680, 720, 100, RED, { rx: 6 })}
        {Box(-344, -666, 688, 72, RED, { rx: 4, sw: 4 })}
        {label(0, -612, pick(v, ["TIỆM VÀNG KIM THÀNH", "VÀNG BẠC ĐÁ QUÝ", "TIỆM VÀNG PHÚ QUÝ"]), 40, GOLD)}
        {Box(-340, -570, 680, 300, "#8E1E1E", { flat: true })}
        {Box(100, -550, 220, 200, DARK, { rx: 6, sw: 5 })}
        {label(210, -515, "GIÁ VÀNG", 26, GOLD)}
        {rep(["SJC", "9999", "18K"], (n, i) => <g>{label(150, -478 + i * 40, n, 22, WHITE, 700)}{label(250, -478 + i * 40, String(8500 + i * -900 + Math.floor(t) % 3 * 10), 24, night ? "#FF6A3A" : "#FF4A2A", 700)}</g>)}
        {rep(range(3), (r) => <g>{rep(range(4), (i) => { const x = -300 + i * 96, y = -520 + r * 80;
          return <g><path d={`M ${x} ${y} Q ${x + 30} ${y + 50} ${x + 60} ${y}`} fill="none" stroke={INK} strokeWidth={9} /><path d={`M ${x} ${y} Q ${x + 30} ${y + 50} ${x + 60} ${y}`} fill="none" stroke={GOLD} strokeWidth={4} /></g>; })}</g>)}
      </g>
    ),
    f: (t, v, night) => (
      <g>
        {CounterBody(700, 270, pick(v, ["#2A2E35", "#8E1E1E", "#F4F1EA"]), GOLD)}
        <rect x={-330} y={-250} width={660} height={140} fill="#A0182A" stroke={INK} strokeWidth={4} />
        {rep(range(6), (i) => { const x = -290 + i * 110;
          return <g>
            <ellipse cx={x} cy={-200} rx={28} ry={12} fill="none" stroke={INK} strokeWidth={10} /><ellipse cx={x} cy={-200} rx={28} ry={12} fill="none" stroke={GOLD} strokeWidth={5} />
            {rep([-1, 1], (d) => <g><circle cx={x + d * 24} cy={-150} r={10} fill="none" stroke={INK} strokeWidth={8} /><circle cx={x + d * 24} cy={-150} r={10} fill="none" stroke={GOLD} strokeWidth={4} /></g>)}
          </g>; })}
        <rect x={-330} y={-250} width={660} height={140} fill={GLASS} opacity={0.22} />
        {night && Glow(0, -190, 320, "#FFE07A", 0.5)}
        {rep(range(7), (i) => { const tw = Math.max(0, Math.sin(t * 3 + i * 1.7)); return tw > 0.2 ? Spark(-300 + i * 100 + (i % 2) * 30, -230 + (i % 3) * 40, 10 + 8 * tw, i % 2 ? "#FFF6C8" : WHITE) : null; })}
        {Glint(-320, -210, 0.8)}
      </g>
    ) },
  "print-shop-counter": { d: "print & photocopy shop counter: a big office copier with a light sweeping under the lid, reams of paper, a binding machine, a stack of fresh copies (tiệm photo)", r: "counter seat table_set blocking",
    g: { w: 720, h: 520, seat: 150, front: true },
    b: (t, _v, night) => {
      const sweep = -300 + ((t * 120) % 180);
      return (
        <g>
          {Box(-340, -380, 230, 380, "#D4D8DC", { rx: 8 })}
          {Box(-350, -420, 250, 46, "#B9C2CB", { rx: 6 })}
          <rect x={-330} y={-376} width={210} height={16} fill="#3A3F47" />
          {(night || Math.sin(t * 2) > 0) && <rect x={sweep - 30} y={-374} width={14} height={12} fill="#9FFFB0" />}
          {Box(-330, -300, 210, 70, "#B9C2CB", { rx: 4, sw: 5 })}{Box(-330, -220, 210, 70, "#B9C2CB", { rx: 4, sw: 5 })}
          {rep([-265, -185], (y) => <rect x={-260} y={y} width={70} height={10} rx={4} fill={METAL_D} />)}
          {Box(-120, -440, 70, 40, DARK, { rx: 4, sw: 4 })}<rect x={-112} y={-432} width={54} height={20} fill="#7FC0E0" />
          {Box(-110, -330, 100, 40, WHITE, { sw: 4 })}
        </g>
      );
    },
    f: (_t, v) => (
      <g>
        {CounterBody(380, 270, pick(v, ["#2F7FD0", "#2A2E35", "#C8352E"]), WHITE)}
        <g transform="translate(160 0)">
          {rep(range(4), (i) => <g>{Box(-170 + 0, -320 - i * 26, 110, 26, i % 2 ? "#F2E0A8" : "#F4F1EA", { sw: 4 })}</g>)}
          {label(-115, -342, "A4", 18, INK, 800)}
          {Box(-40, -340, 120, 46, "#5A6270", { rx: 6 })}{Rod(70, -340, 100, -380, DARK, 6)}
          <rect x={-30} y={-354} width={100} height={14} fill={WHITE} stroke={INK} strokeWidth={3} />
        </g>
        {rep(range(5), (i) => <rect x={-160 + i * 3} y={-300 - i * 6} width={90} height={8} fill={WHITE} stroke={INK} strokeWidth={2.5} />)}
      </g>
    ) },
  // ── shelves and walls of goods ───────────────────────────────────────────────
  "tap-hoa-shelf": { d: "corner-shop (tạp hóa) shelving crammed with packaged goods: instant noodles, fish sauce and oil bottles, biscuit tins, cans of soft drink, snack bags clipped above", r: "blocking bg_furniture",
    g: { w: 600, h: 700 },
    b: (_t, v) => {
      const ys = [-560, -420, -280, -140, -10], seed = 3 + (v ?? 0) * 11;
      return (
        <g>
          {Shelves(-280, -620, 560, ys, pick(v, ["#C08A55", "#B9C2CB", "#7A9AB0"]), "#E9DCC0")}
          {rep(ys.slice(0, 4), (y, i) => Goods(-276, 276, y, seed + i * 5, 100))}
          {rep(ys.slice(4), (y) => <g>{rep(range(4), (i) => Shape(`M ${-260 + i * 132} ${y} L ${-250 + i * 132} ${y - 110} L ${-150 + i * 132} ${y - 110} L ${-140 + i * 132} ${y} Z`, pick(i + (v ?? 0), ["#E8D7A8", "#C8352E", "#F0B429", WHITE]), { sw: 5 }))}
            {rep(range(4), (i) => label(-200 + i * 132, y - 50, ["GẠO", "MÌ", "ĐƯỜNG", "BỘT"][i]!, 22, INK))}</g>)}
          {Stroke("M -280 -660 L 280 -660", METAL_D, 4, 4)}
          {rep(range(7), (i) => <g><path d={`M ${-250 + i * 82} -660 L ${-250 + i * 82} -640`} stroke={INK} strokeWidth={3} />
            {Shape(`M ${-276 + i * 82} -640 L ${-224 + i * 82} -640 L ${-228 + i * 82} -572 L ${-272 + i * 82} -572 Z`, BRANDS[(i * 3 + (v ?? 0)) % BRANDS.length]!, { sw: 3.5 })}</g>)}
        </g>
      );
    } },
  "cooler-wall-glass-doors": { d: "row of glass-door drinks coolers in a shop: lit shelves of cans, bottles of water, tea and milk, a frosted strip, the hum of a cold glow (tủ mát nước giải khát)", r: "blocking bg_furniture",
    g: { w: 660, h: 720 },
    b: (t, v, night) => {
      const c = pick(v, ["#D23A3A", "#2F7FD0", "#2A2E35"]);
      return (
        <g>
          {Box(-330, -720, 660, 720, c, { rx: 10 })}
          {rep(range(3), (d) => { const x = -310 + d * 210;
            return <g>
              <rect x={x} y={-640} width={200} height={560} fill="#E8F6FA" stroke={INK} strokeWidth={5} />
              {night && Glow(x + 100, -360, 200, "#DDF6FF", 0.6)}
              {rep(range(5), (r) => { const y = -540 + r * 110; return <g>{Goods(x + 4, x + 196, y, d * 13 + r * 3 + (v ?? 0), 84, ["bottle", "can", "bottle"])}<rect x={x} y={y} width={200} height={8} fill={CHROME} stroke={INK} strokeWidth={2.5} /></g>; })}
              <rect x={x} y={-640} width={200} height={560} fill={GLASS} opacity={0.2} />
              {Glint(x + 20, -560, 1.1)}
              {Rod(x + 180, -420, x + 180, -300, CHROME, 8)}
            </g>; })}
          {label(0, -664, pick(v, ["NƯỚC GIẢI KHÁT", "ICE COLD", "ĐỒ UỐNG LẠNH"], 1), 44)}
          {Box(-330, -80, 660, 80, dk(c, 0.25), { rx: 4 })}
          {rep(range(12), (i) => <path d={`M ${-300 + i * 50} -50 l 30 0`} stroke={INK} strokeWidth={5} />)}
          <path d={`M -310 -86 l 620 0`} stroke={WHITE} strokeWidth={4} opacity={0.4 + 0.2 * Math.sin(t * 2)} />
        </g>
      );
    } },
  "pharmacy-cross-shelves": { d: "pharmacy interior wall: a glowing green cross sign, shelves of boxed medicines and vitamins, a NHÀ THUỐC banner (nhà thuốc)", r: "blocking bg_furniture",
    g: { w: 660, h: 740 },
    b: (t, v, night) => {
      const ys = [-500, -380, -260, -140], on = 0.75 + 0.25 * Math.sin(t * 2.5);
      return (
        <g>
          {Box(-330, -740, 660, 120, WHITE, { rx: 6 })}
          {Glow(-240, -680, 90, "#5AFF8A", (night ? 1 : 0.4) * on)}
          {Shape("M -260 -720 L -220 -720 L -220 -700 L -200 -700 L -200 -660 L -220 -660 L -220 -640 L -260 -640 L -260 -660 L -280 -660 L -280 -700 L -260 -700 Z", "#22B04A", { sw: 5 })}
          {label(60, -664, pick(v, ["NHÀ THUỐC", "NHÀ THUỐC TÂY", "PHARMACY"]), 54, "#1E8A3A")}
          {Shelves(-300, -600, 600, ys, WHITE, "#E4F0EA")}
          {rep(ys, (y, r) => <g>{rep(range(10), (i) => { const w = 44 + hash(r, i) * 12, h = 50 + hash(i, r) * 46, c = pick(r * 10 + i + (v ?? 0), [WHITE, "#7FC0E0", "#F07A8C", "#F0B429", "#7CE0A0", "#E4E7EA"]);
            return <g><rect x={-290 + i * 58} y={y - h} width={w} height={h} fill={c} stroke={INK} strokeWidth={3} /><rect x={-290 + i * 58} y={y - h * 0.5} width={w} height={6} fill={pick(i, [RED, "#2F7FD0", "#22B04A"])} /></g>; })}</g>)}
          {Box(-300, -130, 600, 130, "#E4F0EA", { rx: 4 })}
          {rep([-150, 150], (x) => <rect x={x - 100} y={-110} width={200} height={90} rx={6} fill="none" stroke={INK} strokeWidth={4} />)}
        </g>
      );
    } },
  "stationery-shelf": { d: "stationery shop shelf: notebooks in rainbow stacks, cups of pens and pencils, rulers, rolls of wrapping paper, school bags hanging on hooks (văn phòng phẩm)", r: "blocking bg_furniture",
    g: { w: 600, h: 700 },
    b: (_t, v) => {
      const ys = [-450, -310, -170, -10];
      return (
        <g>
          {Shelves(-280, -520, 560, ys, pick(v, [WOOD_L, WHITE, "#7A9AB0"]), "#F4ECD8")}
          {rep(range(4), (i) => <g><path d={`M ${-220 + i * 145} -700 L ${-220 + i * 145} -660`} stroke={INK} strokeWidth={4} />
            {Shape(`M ${-262 + i * 145} -660 L ${-178 + i * 145} -660 L ${-170 + i * 145} -540 L ${-270 + i * 145} -540 Z`, BRANDS[(i * 2 + 1 + (v ?? 0)) % BRANDS.length]!, { sw: 5, hi: `M ${-256 + i * 145} -648 L ${-262 + i * 145} -560` })}
            <path d={`M ${-250 + i * 145} -660 Q ${-220 + i * 145} -700 ${-190 + i * 145} -660`} fill="none" stroke={INK} strokeWidth={5} /></g>)}
          {rep(range(9), (i) => { const n = 3 + (i % 3); return <g>{rep(range(n), (k) => <rect x={-270 + i * 60} y={-450 - (k + 1) * 14} width={52} height={14} fill={BRANDS[(i + k * 3) % BRANDS.length]} stroke={INK} strokeWidth={2.5} />)}</g>; })}
          {rep(range(6), (i) => <g>{rep(range(5), (k) => <path d={`M ${-250 + i * 92 + k * 6} -360 L ${-254 + i * 92 + k * 8} -${400 + (k % 2) * 14}`} stroke={BRANDS[(i + k) % BRANDS.length]} strokeWidth={5} strokeLinecap="round" />)}
            {Shape(`M ${-262 + i * 92} -310 L ${-258 + i * 92} -360 L ${-202 + i * 92} -360 L ${-198 + i * 92} -310 Z`, pick(i, [DARK, "#7A818C", WHITE]), { sw: 4 })}</g>)}
          {rep(range(4), (i) => <g transform={`rotate(${(i - 1.5) * 6} ${-200 + i * 130} -170)`}>{Box(-220 + i * 130, -300, 40, 130, BRANDS[(i * 3 + 2) % BRANDS.length]!, { rx: 18, sw: 4 })}</g>)}
          {rep(range(8), (i) => <rect x={-270 + i * 68} y={-110} width={60} height={100} fill={pick(i, [PAPER, WHITE, "#F2E0A8", "#DCE8F0"])} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "toy-shop-shelf": { d: "toy shop shelf: teddy bears, boxed robots and dolls, a toy car, balls and a spinning windmill on top (cửa hàng đồ chơi)", r: "blocking bg_furniture",
    g: { w: 620, h: 720 },
    b: (t, v) => {
      const ys = [-460, -240, -10], spin = t * 120;
      return (
        <g>
          {Shelves(-290, -520, 580, ys, pick(v, ["#F07A8C", "#2F7FD0", "#F0B429"]), "#FFF4E0")}
          {/* top: windmill + balls */}
          {Rod(-200, -460, -200, -620, WOOD_D, 6)}
          <g transform={`rotate(${spin} -200 -620)`}>{rep(range(4), (i) => <path d="M -200 -620 L -200 -690 L -160 -660 Z" fill={pick(i, [RED, YELLOW, "#2F7FD0", LEAF])} stroke={INK} strokeWidth={3} transform={`rotate(${i * 90} -200 -620)`} />)}</g>
          {rep([[0, 40, RED], [80, 30, "#2F7FD0"], [150, 36, YELLOW]] as const, ([x, r, c]) => <g>{<circle cx={x} cy={-460 - r} r={r} fill={c} {...s} strokeWidth={5} />}<path d={`M ${x - r} ${-460 - r} Q ${x} ${-460 - r * 1.5} ${x + r} ${-460 - r}`} fill="none" stroke={WHITE} strokeWidth={4} /></g>)}
          {/* middle: teddy + boxes */}
          <g>
            {rep([-1, 1], (d) => <circle cx={-200 + d * 34} cy={-400} r={16} fill="#B5743C" {...s} strokeWidth={4} />)}
            <circle cx={-200} cy={-370} r={40} fill="#C08A55" {...s} strokeWidth={5} />
            <ellipse cx={-200} cy={-290} rx={50} ry={52} fill="#C08A55" {...s} strokeWidth={5} />
            <ellipse cx={-200} cy={-358} rx={16} ry={11} fill={CREAM} stroke={INK} strokeWidth={3} />
            {rep([-1, 1], (d) => <circle cx={-200 + d * 14} cy={-380} r={4} fill={INK} />)}
            <path d="M -220 -332 Q -200 -320 -180 -332" fill="none" stroke={RED} strokeWidth={8} />
          </g>
          {rep(range(3), (i) => { const x = -110 + i * 120, c = BRANDS[(i * 3 + (v ?? 0)) % BRANDS.length]!;
            return <g>{Box(x, -420, 100, 180, c, { rx: 4, sw: 5 })}<rect x={x + 14} y={-400} width={72} height={110} fill={GLASS} opacity={0.5} stroke={INK} strokeWidth={3} />
              {i === 1 ? <g><rect x={x + 30} y={-390} width={40} height={36} fill={CHROME} stroke={INK} strokeWidth={3} /><rect x={x + 34} y={-350} width={32} height={50} fill={CHROME} stroke={INK} strokeWidth={3} /><circle cx={x + 42} cy={-374} r={4} fill={RED} /><circle cx={x + 58} cy={-374} r={4} fill={RED} /></g>
                : <g><circle cx={x + 50} cy={-374} r={16} fill="#F2D7B8" stroke={INK} strokeWidth={3} /><path d={`M ${x + 34} -354 L ${x + 66} -354 L ${x + 74} -300 L ${x + 26} -300 Z`} fill={PINK} stroke={INK} strokeWidth={3} /></g>}
              {label(x + 50, -258, i === 1 ? "ROBOT" : "BÚP BÊ", 16)}</g>; })}
          {/* bottom: toy car + blocks */}
          {Shape("M -260 -40 L -250 -90 L -170 -100 L -140 -70 L -80 -66 L -80 -40 Z", RED, { hi: "M -244 -80 L -180 -88" })}
          {rep([-230, -110], (x) => <circle cx={x} cy={-36} r={18} fill={DARK} {...s} strokeWidth={4} />)}
          {rep(range(6), (i) => <g>{Box(-20 + (i % 3) * 60, -70 - Math.floor(i / 3) * 56, 56, 56, BRANDS[(i + 2) % BRANDS.length]!, { rx: 4, sw: 4 })}{label(8 + (i % 3) * 60, -30 - Math.floor(i / 3) * 56, "ABCDEF"[i]!, 30)}</g>)}
          {Box(190, -110, 80, 100, "#7A4E8C", { rx: 6, sw: 5 })}
        </g>
      );
    } },
  "pet-shop-tank-wall": { d: "pet shop wall: a stack of lit aquarium tanks with fish swimming, a cage of hamsters below and bags of pet food (cửa hàng thú cưng / cá cảnh)", r: "blocking bg_furniture",
    g: { w: 640, h: 720 },
    b: (t, v, night) => (
      <g>
        {Box(-320, -720, 640, 720, "#3A3F47", { rx: 6 })}
        {rep(range(6), (k) => { const x = -300 + (k % 3) * 200, y = -700 + Math.floor(k / 3) * 220;
          return <g>
            <rect x={x} y={y} width={190} height={200} fill={pick(k + (v ?? 0), ["#5FB8D8", "#4AA0C8", "#7FC9C0"])} stroke={INK} strokeWidth={5} />
            {night && Glow(x + 95, y + 100, 130, "#BFF0FF", 0.5)}
            <rect x={x} y={y} width={190} height={22} fill="#CFE6EE" stroke={INK} strokeWidth={3} />
            <path d={`M ${x + 6} ${y + 200} Q ${x + 60} ${y + 176} ${x + 110} ${y + 190} Q ${x + 150} ${y + 178} ${x + 184} ${y + 196} L ${x + 184} ${y + 200} Z`} fill="#E2C890" stroke={INK} strokeWidth={3} />
            {rep([30, 150], (u, j) => <path d={`M ${x + u} ${y + 194} q ${8 * Math.sin(t * 2 + j)} -40 0 -80`} fill="none" stroke={LEAF} strokeWidth={8} strokeLinecap="round" />)}
            {rep(range(3), (j) => { const ph = t * (0.6 + j * 0.2) + k + j * 2.1, u = Math.sin(ph), d = Math.cos(ph) > 0 ? 1 : -1;
              return Fish(x + 95 + u * 60, y + 60 + j * 40 + 6 * Math.sin(ph * 2), 0.9, d, pick(j + k, ["#FF8A2B", "#FFD43B", "#E84A5A", "#7A9CFF"]), t); })}
            {rep(range(3), (j) => <circle cx={x + 170} cy={y + 180 - ((t * 60 + j * 50) % 150)} r={4} fill="none" stroke={WHITE} strokeWidth={2} />)}
          </g>; })}
        {Box(-300, -250, 380, 240, "#B9C2CB", { rx: 4, sw: 5 })}
        {rep(range(14), (i) => <path d={`M ${-280 + i * 26} -240 L ${-280 + i * 26} -20`} stroke={METAL_D} strokeWidth={3} />)}
        <ellipse cx={-180} cy={-40} rx={30} ry={20} fill="#E8B880" stroke={INK} strokeWidth={3} />
        <circle cx={-160} cy={-48} r={3} fill={INK} />
        <circle cx={-40} cy={-60} r={40} fill="none" stroke={CHROME} strokeWidth={6} transform={`rotate(${t * 200} -40 -60)`} />
        {rep(range(3), (i) => Shape(`M ${110 + i * 66} 0 L ${114 + i * 66} -140 L ${166 + i * 66} -140 L ${170 + i * 66} 0 Z`, pick(i, ["#E8893A", "#2FA36B", "#D23A3A"]), { sw: 4 }))}
      </g>
    ) },
  "tv-store-screen-wall": { d: "electronics store wall of flat-screen TVs all showing the same bright picture, a sound bar and boxed speakers on the shelf below (siêu thị điện máy)", r: "blocking bg_furniture",
    g: { w: 680, h: 680 },
    b: (t, v, night) => {
      const scene = Math.floor(t / 2.5 + (v ?? 0)) % 3;
      const pic = (x: number, y: number, w: number, h: number) => (
        <g>
          <rect x={x} y={y} width={w} height={h} fill={scene === 0 ? "#7FC0E0" : scene === 1 ? "#F2A14A" : "#2C3E5A"} />
          {scene === 0 && <g><circle cx={x + w * 0.75} cy={y + h * 0.3} r={h * 0.15} fill={YELLOW} /><path d={`M ${x} ${y + h} L ${x + w * 0.35} ${y + h * 0.45} L ${x + w * 0.6} ${y + h} Z`} fill={LEAF} /></g>}
          {scene === 1 && <g><circle cx={x + w * 0.5} cy={y + h * 0.7} r={h * 0.25} fill="#FFE07A" /><rect x={x} y={y + h * 0.72} width={w} height={h * 0.28} fill="#3A6A9A" /></g>}
          {scene === 2 && <g>{rep(range(5), (i) => <circle cx={x + w * hash(i, 3)} cy={y + h * hash(i, 7) * 0.8} r={3} fill={WHITE} />)}<circle cx={x + w * 0.3} cy={y + h * 0.35} r={h * 0.14} fill="#F4F1EA" /></g>}
        </g>
      );
      return (
        <g>
          {Box(-340, -680, 680, 680, "#E4E7EA", { flat: true })}
          {night && Glow(0, -420, 330, "#BFE6FF", 0.5)}
          {rep(range(6), (k) => { const x = -320 + (k % 3) * 214, y = -660 + Math.floor(k / 3) * 160, w = 200, h = 130;
            return <g><rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx={6} fill={DARK} stroke={INK} strokeWidth={5} />{pic(x, y, w, h)}</g>; })}
          {Box(-320, -330, 640, 220, DARK, { rx: 6 })}
          <rect x={-310} y={-320} width={620} height={200} fill="none" stroke="#000" strokeWidth={3} />
          {pic(-300, -314, 600, 188)}
          {Box(-340, -100, 680, 20, WOOD, { sw: 4 })}
          {Box(-200, -136, 400, 36, DARK, { rx: 14, sw: 5 })}
          {rep(range(6), (i) => Box(-310 + i * 110, -80, 90, 80, pick(i, ["#C9A06A", "#D8B884", "#B98A54"]), { sw: 4 }))}
        </g>
      );
    } },
  "hardware-pegboard-wall": { d: "hardware store pegboard wall hung with hammers, wrenches, saws, coils of hose and rope, tape measures, a bin of nails below (cửa hàng kim khí)", r: "blocking bg_furniture",
    g: { w: 620, h: 700 },
    b: (_t, v) => (
      <g>
        {Box(-310, -700, 620, 560, pick(v, ["#C9A06A", "#D8DCE0", "#9AB0A0"]), { flat: true })}
        {rep(range(60), (i) => <circle cx={-280 + (i % 12) * 50} cy={-670 + Math.floor(i / 12) * 110} r={4} fill={INK} opacity={0.4} />)}
        {rep(range(4), (i) => { const x = -260 + i * 60; return <g>{Rod(x, -660, x, -520, WOOD_L, 10)}{Box(x - 26, -680, 52, 26, METAL_D, { rx: 4, sw: 4 })}</g>; })}
        {rep(range(3), (i) => { const x = 20 + i * 50; return <g>{Rod(x, -670, x, -520, CHROME, 8)}<path d={`M ${x - 14} -680 a 14 14 0 1 0 28 0`} fill="none" stroke={INK} strokeWidth={14} /><path d={`M ${x - 14} -680 a 14 14 0 1 0 28 0`} fill="none" stroke={CHROME} strokeWidth={6} /></g>; })}
        {Shape("M 200 -680 L 290 -680 L 290 -650 L 220 -520 L 200 -520 Z", CHROME, { sw: 5 })}
        {Box(180, -700, 40, 60, RED, { rx: 6, sw: 4 })}
        {rep(range(3), (i) => <circle cx={-200} cy={-380} r={70 - i * 18} fill="none" stroke={INK} strokeWidth={14} />)}
        {rep(range(3), (i) => <circle cx={-200} cy={-380} r={70 - i * 18} fill="none" stroke={LEAF} strokeWidth={7} />)}
        {rep(range(3), (i) => <circle cx={0} cy={-390} r={56 - i * 16} fill="none" stroke={INK} strokeWidth={12} />)}
        {rep(range(3), (i) => <circle cx={0} cy={-390} r={56 - i * 16} fill="none" stroke="#C9A86A" strokeWidth={6} />)}
        {rep(range(4), (i) => <g>{Box(110 + (i % 2) * 90, -460 + Math.floor(i / 2) * 100, 70, 70, YELLOW, { rx: 14, sw: 4 })}<circle cx={145 + (i % 2) * 90} cy={-425 + Math.floor(i / 2) * 100} r={14} fill={DARK} /></g>)}
        {Box(-310, -150, 620, 150, "#7A818C", { rx: 4 })}
        {rep(range(4), (i) => <g>{Box(-290 + i * 150, -130, 130, 110, METAL, { sw: 4 })}
          {rep(range(8), (k) => <path d={`M ${-280 + i * 150 + k * 14} -132 l 4 -14`} stroke={METAL_D} strokeWidth={3} />)}</g>)}
      </g>
    ) },
  // ── food service ─────────────────────────────────────────────────────────────
  "cake-decorating-table": { d: "bakery decorating table: a cake on a turntable being iced, piping bags, bowls of cream, sprinkles, a finished cake under a glass dome (trang trí bánh kem)", r: "counter seat table_set",
    g: { w: 620, h: 480, seat: 150, front: true },
    b: () => <g />,
    f: (t, v) => {
      const c = pick(v, ["#F7D6DE", "#FFF1C8", "#D8C0A0"]), rot = Math.sin(t * 1.5) * 10;
      return (
        <g>
          {CounterBody(580, 250, "#F4F1EA", "#E4E7EA")}
          {Box(-130, -290, 120, 14, CHROME, { rx: 6, sw: 4 })}{Rod(-70, -290, -70, -276, CHROME, 14)}
          {Shape("M -170 -290 L -170 -380 Q -70 -396 30 -380 L 30 -290 Z", c, { hi: "M -160 -370 L -160 -300" })}
          <ellipse cx={-70} cy={-382} rx={100} ry={18} fill={lt(c, 0.3)} {...s} strokeWidth={5} />
          {rep(range(7), (i) => { const x = -160 + ((i * 28 + rot * 3 + 200) % 180); return <circle cx={x} cy={-300} r={7} fill={WHITE} stroke={INK} strokeWidth={2.5} />; })}
          {rep(range(5), (i) => <circle cx={-120 + i * 26} cy={-388} r={8} fill={RED} stroke={INK} strokeWidth={2.5} />)}
          <g transform={`rotate(${-30 + rot} 80 -360)`}>{Shape("M 60 -420 L 100 -420 L 82 -340 L 78 -340 Z", WHITE, { sw: 4 })}<path d="M 66 -420 L 94 -420" stroke={PINK} strokeWidth={6} /></g>
          {Shape("M 140 -276 Q 140 -320 180 -320 Q 220 -320 220 -276 Z", "#E4E7EA", { sw: 5 })}
          <ellipse cx={180} cy={-318} rx={26} ry={8} fill={WHITE} />
          {rep(range(8), (i) => <rect x={-250 + (i % 4) * 14} y={-300 - Math.floor(i / 4) * 12} width={8} height={4} fill={BRANDS[i % BRANDS.length]} transform={`rotate(${i * 40} ${-246 + (i % 4) * 14} -298)`} />)}
          <ellipse cx={-230} cy={-282} rx={36} ry={10} fill="#E4E7EA" stroke={INK} strokeWidth={4} />
          {/* finished cake under a dome */}
          {Box(220, -290, 60, 14, CHROME, { rx: 6, sw: 4 })}
          {Shape("M 230 -290 L 230 -340 L 270 -340 L 270 -290 Z", "#8B5A3C", { sw: 4 })}
          <ellipse cx={250} cy={-340} rx={20} ry={6} fill={WHITE} stroke={INK} strokeWidth={3} />
          <path d="M 214 -290 Q 214 -390 250 -390 Q 286 -390 286 -290" fill={GLASS} fillOpacity={0.3} stroke={INK} strokeWidth={4} />
          {Glint(222, -350, 0.5)}
        </g>
      );
    } },
  "bakery-bread-rack": { d: "bakery wire rack of wicker baskets and trays piled with fresh loaves — bánh mì baguettes, croissants, round buns — steam still rising, a price card on each (kệ bánh mì)", r: "blocking bg_furniture",
    g: { w: 560, h: 660 },
    b: (t, v) => {
      const ys = [-520, -360, -200, -40];
      return (
        <g>
          {rep([-260, 260], (x) => Rod(x, -640, x, 0, METAL_D, 10))}
          {rep(ys, (y, r) => <g>
            {Shape(`M -250 ${y} L 250 ${y} L 238 ${y + 34} L -238 ${y + 34} Z`, pick(r + (v ?? 0), ["#B98A54", "#C8A06A", "#A87A4A"]), { sw: 5 })}
            {rep(range(4), (i) => <path d={`M ${-230 + i * 140} ${y + 4} l 0 26`} stroke={dk("#B98A54", 0.4)} strokeWidth={3} />)}
            {r % 3 === 0 && rep(range(5), (i) => <g transform={`rotate(${-8 + i * 4} ${-180 + i * 90} ${y - 16})`}>{Shape(`M ${-230 + i * 90} ${y - 2} Q ${-236 + i * 90} ${y - 34} ${-180 + i * 90} ${y - 34} Q ${-124 + i * 90} ${y - 34} ${-130 + i * 90} ${y - 2} Z`, "#D99A4A", { sw: 4, hi: `M ${-216 + i * 90} ${y - 22} L ${-150 + i * 90} ${y - 26}` })}
              {rep(range(3), (k) => <path d={`M ${-205 + i * 90 + k * 22} ${y - 30} l 12 10`} stroke={dk("#D99A4A", 0.4)} strokeWidth={3} />)}</g>)}
            {r % 3 === 1 && rep(range(6), (i) => <g>{Shape(`M ${-240 + i * 80} ${y - 4} Q ${-230 + i * 80} ${y - 44} ${-200 + i * 80} ${y - 46} Q ${-170 + i * 80} ${y - 44} ${-160 + i * 80} ${y - 4} Z`, "#E0A85A", { sw: 4 })}
              {rep([-1, 0, 1], (k) => <path d={`M ${-200 + i * 80 + k * 18} ${y - 42} l 0 30`} stroke={dk("#E0A85A", 0.35)} strokeWidth={3} />)}</g>)}
            {r % 3 === 2 && rep(range(7), (i) => <ellipse cx={-210 + i * 70} cy={y - 24} rx={32} ry={24} fill={pick(i, ["#E8B060", "#C98A44", "#F0C878"])} {...s} strokeWidth={4} />)}
            <rect x={150} y={y + 6} width={70} height={24} fill={WHITE} stroke={INK} strokeWidth={2.5} />
            {label(185, y + 25, String(5 + r * 5) + "k", 18, INK, 700)}
          </g>)}
          {Steam(t, -100, -560, 0.6)}{Steam(t + 1, 80, -400, 0.5)}
          {Rod(-260, -640, 260, -640, METAL_D, 10)}
        </g>
      );
    } },
  "ice-cream-scoop-case": { d: "ice-cream parlour freezer case: a curved glass front over tubs of colourful ice cream with scoops in them, a stack of cones and a cold mist on the glass (quầy kem)", r: "counter seat table_set blocking",
    g: { w: 680, h: 520, seat: 150, front: true },
    b: (_t, v) => (
      <g>
        {Box(-320, -520, 640, 70, pick(v, ["#F07A8C", "#7FC0E0", "#F0B429"]), { rx: 30 })}
        {label(0, -472, pick(v, ["KEM TƯƠI", "GELATO", "KEM Ý"], 2), 44)}
      </g>
    ),
    f: (t, v, night) => {
      const c = pick(v, ["#F07A8C", "#7FC0E0", "#F0B429"]);
      return (
        <g>
          {CounterBody(640, 240, c, CHROME)}
          {rep(range(5), (i) => <circle cx={-260 + i * 130} cy={-100} r={22} fill={lt(c, 0.4)} stroke={INK} strokeWidth={4} />)}
          {rep(range(6), (i) => { const x = -280 + i * 96, tc = pick(i + (v ?? 0), ["#FFF1C8", "#F7A8B8", "#8B5A3C", "#A8E0A0", "#FFD43B", "#C8A8FF"]);
            return <g><rect x={x} y={-300} width={84} height={34} fill={dk(CHROME, 0.1)} stroke={INK} strokeWidth={4} />
              {Shape(`M ${x + 4} -300 Q ${x + 10} -330 ${x + 30} -322 Q ${x + 46} -342 ${x + 60} -324 Q ${x + 78} -332 ${x + 80} -300 Z`, tc, { sw: 4 })}
              <path d={`M ${x + 40} -320 L ${x + 64} -360`} stroke={INK} strokeWidth={8} strokeLinecap="round" /><path d={`M ${x + 40} -320 L ${x + 64} -360`} stroke={CHROME} strokeWidth={4} strokeLinecap="round" /></g>; })}
          <path d="M -320 -264 Q -320 -380 -220 -390 L 320 -390 L 320 -264 Z" fill={GLASS} opacity={0.25} />
          <path d="M -320 -264 Q -320 -380 -220 -390 L 320 -390" fill="none" stroke={INK} strokeWidth={5} />
          {Glint(-280, -310, 0.9)}
          <g opacity={0.45}>{rep(range(3), (i) => <path d={`M ${-200 + i * 180 + 10 * Math.sin(t + i)} -280 q 30 -10 60 0`} fill="none" stroke={WHITE} strokeWidth={6} strokeLinecap="round" />)}</g>
          {night && Glow(0, -330, 260, "#E8F8FF", 0.4)}
          {rep(range(4), (i) => <path d={`M 286 ${-394 - i * 12} L 312 ${-394 - i * 12} L 299 ${-340 - i * 12} Z`} fill="#D8A060" stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
        </g>
      );
    } },
  "juice-bar-counter": { d: "juice & smoothie bar counter: a blender whirring with fruit inside, baskets of oranges, mangoes and watermelon, cups lined up, a menu light box above (quầy sinh tố)", r: "counter seat table_set blocking",
    g: { w: 700, h: 620, seat: 150, front: true },
    b: (_t, v, night) => {
      const c = pick(v, ["#2FA36B", "#E8893A", "#F07A8C"]);
      return (
        <g>
          {night && Glow(0, -560, 280, lt(c, 0.5), 0.6)}
          {Box(-320, -620, 640, 120, WHITE, { rx: 8 })}
          {label(0, -578, pick(v, ["SINH TỐ – NƯỚC ÉP", "SMOOTHIE BAR", "TRÁI CÂY TƯƠI"], 1), 36, c)}
          {rep(range(5), (i) => <g><circle cx={-240 + i * 120} cy={-538} r={14} fill={pick(i, [ORANGE_C, "#FFD43B", "#E84A5A", "#A8E0A0", "#B57AFF"])} stroke={INK} strokeWidth={3} />{label(-200 + i * 120, -530, `${20 + i * 5}k`, 20, INK, 700)}</g>)}
        </g>
      );
    },
    f: (t, v) => {
      const c = pick(v, ["#2FA36B", "#E8893A", "#F07A8C"]), wh = t * 30;
      return (
        <g>
          {CounterBody(660, 260, c, WOOD_L)}
          {rep(range(6), (i) => <rect x={-300 + i * 100} y={-230} width={80} height={200} rx={4} fill={lt(c, 0.2)} stroke={INK} strokeWidth={3} opacity={0.9} />)}
          {/* blender */}
          {Box(-60, -330, 90, 46, DARK, { rx: 8, sw: 5 })}
          <circle cx={-15} cy={-306} r={8} fill={RED} />
          <path d="M -54 -330 L -46 -460 L 24 -460 L 18 -330 Z" fill={GLASS} opacity={0.4} />
          <path d={`M -50 -340 L -46 ${-400 + 10 * Math.sin(wh)} Q -15 ${-412 - 8 * Math.sin(wh)} 20 ${-400 + 10 * Math.sin(wh)} L 16 -340 Z`} fill="#F28A3A" stroke={INK} strokeWidth={3} />
          <path d="M -54 -330 L -46 -460 L 24 -460 L 18 -330 Z" fill="none" {...s} strokeWidth={5} />
          {Box(-54, -476, 82, 18, DARK, { rx: 6, sw: 4 })}
          {/* fruit baskets */}
          {rep([[-250, ORANGE_C], [-150, "#F2C94C"]] as const, ([x, fc]) => <g>
            {Shape(`M ${x - 46} -284 L ${x + 46} -284 L ${x + 36} -330 L ${x - 36} -330 Z`, "#B98A54", { sw: 4 })}
            {rep([-24, 0, 24, -12, 12], (u, i) => <circle cx={x + u} cy={-342 - (i > 2 ? 22 : 0)} r={16} fill={fc} stroke={INK} strokeWidth={3} />)}</g>)}
          {Shape("M 90 -284 Q 90 -360 160 -360 Q 230 -360 230 -284 Z", "#3E8A3C", { sw: 5 })}
          <path d="M 104 -284 Q 104 -340 160 -342 Q 216 -340 216 -284 Z" fill="#E84A5A" stroke={INK} strokeWidth={3} />
          {rep(range(5), (i) => <circle cx={128 + i * 16} cy={-302 - (i % 2) * 14} r={3} fill={INK} />)}
          {rep(range(3), (i) => <g><path d={`M ${250 + i * 26} -284 L ${246 + i * 26} -330 L ${270 + i * 26} -330 L ${266 + i * 26} -284 Z`} fill={pick(i, [ORANGE_C, "#E84A5A", "#A8E0A0"])} stroke={INK} strokeWidth={3} />
            <path d={`M ${262 + i * 26} -330 l 4 -24`} stroke={pick(i, [RED, "#2F7FD0", YELLOW])} strokeWidth={4} /></g>)}
        </g>
      );
    } },
  "noodle-kitchen-pass": { d: "noodle-shop kitchen pass: a steel ledge under heat lamps with steaming bowls of phở waiting, a bell, order tickets clipped on a rail, the kitchen glimpsed behind with a big stock pot (quầy ra món)", r: "counter seat table_set blocking",
    g: { w: 720, h: 620, seat: 150, front: true },
    b: (t, _v, night) => (
      <g>
        {Box(-350, -620, 700, 620, "#D8DCE0", { flat: true })}
        {rep(range(7), (i) => <path d={`M -350 ${-560 + i * 80} L 350 ${-560 + i * 80}`} stroke="#B9C2CB" strokeWidth={3} />)}
        {Box(-260, -440, 220, 170, STEEL, { rx: 10 })}
        <ellipse cx={-150} cy={-440} rx={110} ry={20} fill={dk(STEEL, 0.2)} {...s} strokeWidth={5} />
        {Steam(t, -150, -460, 1)}
        {night && Glow(-150, -300, 150, "#FF8A3A", 0.5)}
        {Box(40, -500, 260, 20, STEEL, { sw: 4 })}
        {rep(range(4), (i) => <g><path d={`M ${70 + i * 60} -480 L ${70 + i * 60} -440`} stroke={METAL_D} strokeWidth={4} /><path d={`M ${50 + i * 60} -440 q 20 30 40 0 Z`} fill={METAL} stroke={INK} strokeWidth={3} /></g>)}
      </g>
    ),
    f: (t, _v, night) => (
      <g>
        {Box(-360, -260, 720, 260, "#B9C2CB", { rx: 4 })}
        {rep(range(8), (i) => <path d={`M ${-340 + i * 90} -250 L ${-340 + i * 90} -10`} stroke={STEEL} strokeWidth={3} />)}
        {Box(-370, -284, 740, 26, CHROME, { rx: 4 })}
        {Rod(-340, -580, 340, -580, METAL_D, 10)}
        {rep(range(5), (i) => <g transform={`rotate(${sway(t, 3, i)} ${-280 + i * 70} -580)`}><rect x={-302 + i * 70} y={-576} width={44} height={60} fill={WHITE} stroke={INK} strokeWidth={3} />
          {rep(range(3), (k) => <path d={`M ${-296 + i * 70} ${-560 + k * 12} l 30 0`} stroke={dk(PAPER, 0.4)} strokeWidth={2.5} />)}</g>)}
        {rep([-200, 0, 200], (x) => <g>{Rod(x, -580, x, -500, METAL_D, 5)}{Shape(`M ${x - 46} -470 L ${x - 30} -510 L ${x + 30} -510 L ${x + 46} -470 Z`, "#C8352E", { sw: 4 })}
          {Glow(x, -420, 120, "#FFB04A", night ? 0.9 : 0.4)}</g>)}
        {rep([-240, -90, 60], (x, i) => <g>
          {Shape(`M ${x - 56} -320 Q ${x} -270 ${x + 56} -320 Z`, WHITE, { sw: 5 })}
          <ellipse cx={x} cy={-320} rx={56} ry={12} fill="#D9A44A" stroke={INK} strokeWidth={4} />
          {rep([-20, 4, 22], (u) => <ellipse cx={x + u} cy={-322} rx={12} ry={5} fill="#B8664A" stroke={INK} strokeWidth={2} />)}
          <path d={`M ${x - 30} -326 l 10 -4 M ${x + 8} -328 l 10 -2`} stroke={LEAF} strokeWidth={5} strokeLinecap="round" />
          {Steam(t + i, x, -334, 0.6)}
        </g>)}
        {Box(180, -300, 60, 16, METAL_D, { rx: 6, sw: 4 })}
        {Shape("M 186 -300 Q 186 -340 210 -340 Q 234 -340 234 -300 Z", GOLD, { sw: 4, hi: "M 194 -306 Q 196 -330 210 -332" })}
        <circle cx={210} cy={-344} r={6} fill={GOLD} stroke={INK} strokeWidth={3} />
        {rep(range(2), (i) => <path d={`M ${280 + i * 18} -290 l 8 -60 M ${276 + i * 18} -290 l 4 -60`} stroke={WOOD_D} strokeWidth={4} />)}
      </g>
    ) },
  "chalk-menu-board": { d: "café standing blackboard menu on a wooden frame: chalk lettering of drinks and prices, a doodled cup and a little shelf of chalk (bảng menu phấn)", r: "",
    g: { w: 300, h: 560 },
    b: (_t, v) => {
      const items: readonly (readonly [string, string])[] = pick<readonly (readonly [string, string])[]>(v, [[["CÀ PHÊ ĐEN", "20k"], ["CÀ PHÊ SỮA", "25k"], ["BẠC XỈU", "28k"], ["TRÀ ĐÀO", "30k"], ["SINH TỐ", "35k"]], [["PHỞ BÒ", "45k"], ["BÚN CHẢ", "40k"], ["CƠM TẤM", "35k"], ["BÁNH MÌ", "20k"], ["TRÀ ĐÁ", "5k"]], [["ESPRESSO", "35k"], ["LATTE", "45k"], ["MATCHA", "50k"], ["CAKE", "40k"], ["JUICE", "40k"]]] as const);
      return (
        <g>
          {rep([-1, 1], (d) => Rod(d * 120, -540, d * 140, 0, WOOD, 14))}
          {Box(-130, -540, 260, 360, WOOD, { rx: 6 })}
          <rect x={-114} y={-524} width={228} height={328} rx={4} fill="#2B3530" stroke={INK} strokeWidth={4} />
          {label(0, -486, "MENU", 34, WHITE, 700)}
          <path d="M -60 -474 Q 0 -464 60 -474" fill="none" stroke={WHITE} strokeWidth={3} opacity={0.8} />
          {rep(items, ([n, p], i) => <g>{<text x={-100} y={-436 + i * 40} fontFamily="Helvetica, Arial, sans-serif" fontSize={19} fill="#F4F1EA">{n}</text>}{<text x={100} y={-436 + i * 40} textAnchor="end" fontFamily="Helvetica, Arial, sans-serif" fontSize={19} fill="#FFD27A">{p}</text>}</g>)}
          <path d="M 60 -246 L 60 -220 Q 76 -206 92 -220 L 92 -246 Z M 92 -240 q 10 0 8 10 q -2 8 -8 6" fill="none" stroke={WHITE} strokeWidth={3} />
          <path d="M 70 -254 q 4 -10 0 -18 M 82 -254 q 4 -10 0 -18" fill="none" stroke={WHITE} strokeWidth={2.5} />
          {Box(-120, -196, 240, 14, WOOD_D, { sw: 4 })}
          {rep([-60, -30, 30], (x, i) => <rect x={x} y={-206} width={22} height={8} rx={3} fill={pick(i, [WHITE, PINK, YELLOW])} stroke={INK} strokeWidth={2} />)}
          {Rod(-130, -110, 130, -110, WOOD_D, 8)}
        </g>
      );
    } },
  // ── laundromat / studio / queue ──────────────────────────────────────────────
  "laundromat-washer-row": { d: "laundromat row of front-loading washing machines with clothes tumbling in the round windows, coin slots, dryers stacked above (tiệm giặt sấy)", r: "blocking bg_furniture",
    g: { w: 700, h: 640 },
    b: (t, v, night) => {
      const body = pick(v, [WHITE, "#D4DAE0", "#F4F1EA"]);
      return (
        <g>
          {rep(range(3), (k) => { const x = -340 + k * 228;
            return <g>
              {/* dryer above */}
              {Box(x, -640, 220, 280, dk(body, 0.05), { rx: 10 })}
              <circle cx={x + 110} cy={-490} r={80} fill={DARK} {...s} />
              <circle cx={x + 110} cy={-490} r={64} fill="#4A5260" stroke={INK} strokeWidth={4} />
              <g transform={`rotate(${t * 140 + k * 60} ${x + 110} -490)`}>{rep(range(3), (j) => <ellipse cx={x + 110 + 34 * Math.cos(j * 2.1)} cy={-490 + 34 * Math.sin(j * 2.1)} rx={22} ry={14} fill={BRANDS[(j + k * 2 + (v ?? 0)) % BRANDS.length]} stroke={INK} strokeWidth={2.5} />)}</g>
              <rect x={x + 20} y={-620} width={180} height={34} rx={4} fill="#3A3F47" stroke={INK} strokeWidth={3} />
              <rect x={x + 30} y={-612} width={50} height={18} fill={night ? "#7CFF8A" : "#4AA86A"} />
              {/* washer */}
              {Box(x, -350, 220, 350, body, { rx: 10 })}
              <rect x={x + 10} y={-340} width={200} height={50} rx={6} fill={lt(body, 0.2)} stroke={INK} strokeWidth={4} />
              <circle cx={x + 170} cy={-315} r={14} fill={CHROME} stroke={INK} strokeWidth={3} />
              <rect x={x + 30} y={-326} width={60} height={20} rx={3} fill={DARK} />
              {label(x + 60, -310, String(25 + k * 5) + "k", 16, "#FFD27A", 700)}
              <circle cx={x + 110} cy={-170} r={86} fill={CHROME} {...s} />
              <circle cx={x + 110} cy={-170} r={66} fill="#8EC8E0" stroke={INK} strokeWidth={5} />
              <g transform={`rotate(${-(t * 200) - k * 90} ${x + 110} -170)`}>
                {rep(range(4), (j) => <path d={`M ${x + 110 + 30 * Math.cos(j * 1.6)} ${-170 + 30 * Math.sin(j * 1.6)} q 14 -16 30 -4 q -4 18 -26 18 Z`} fill={BRANDS[(j * 3 + k + (v ?? 0)) % BRANDS.length]} stroke={INK} strokeWidth={2.5} />)}
              </g>
              <path d={`M ${x + 46} -150 Q ${x + 110} ${-128 + 6 * Math.sin(t * 5 + k)} ${x + 174} -150 L ${x + 170} -130 Q ${x + 110} -100 ${x + 50} -130 Z`} fill="#5FB0D8" opacity={0.6} />
              <circle cx={x + 110} cy={-170} r={66} fill={GLASS} opacity={0.2} />
              {Glint(x + 70, -200, 0.8)}
            </g>; })}
        </g>
      );
    } },
  "photo-studio-backdrop": { d: "photo studio set: a paper backdrop roll pulled down to the floor, two softbox lights on stands that flash, a camera on a tripod and a posing stool (tiệm chụp ảnh)", r: "seat chair blocking",
    g: { w: 760, h: 720, seat: 130 },
    b: (t, v, night) => {
      const bg = pick(v, ["#7FA8C8", "#E8DCC0", "#C8352E", "#9AB89A"]), flash = (t % 3) < 0.15;
      return (
        <g>
          {Rod(-280, -700, 280, -700, DARK, 12)}
          {Box(-280, -720, 560, 40, lt(bg, 0.1), { rx: 20, sw: 5 })}
          {Shape("M -260 -700 L 260 -700 L 260 -80 Q 260 0 340 0 L -340 0 Q -260 0 -260 -80 Z", bg, { hi: "M -244 -680 L -244 -100" })}
          {rep([-1, 1], (d) => Rod(d * 280, -700, d * 280, 0, DARK, 10))}
          {/* softboxes */}
          {rep([-1, 1], (d) => <g>
            {Rod(d * 330, -420, d * 330, 0, DARK, 8)}
            {rep([-1, 1], (e) => Rod(d * 330, -40, d * 330 + e * 40, 0, DARK, 6))}
            {(flash || night) && Glow(d * 310, -480, flash ? 220 : 120, "#FFFFFF", flash ? 1.2 : 0.4)}
            {Shape(`M ${d * 300} -440 L ${d * 360} -440 L ${d * 380} -540 L ${d * 280} -540 Z`, DARK, { sw: 5 })}
            <rect x={d * 330 - 52} y={-560} width={104} height={24} rx={4} fill={flash ? "#FFFFFF" : "#F4F1EA"} stroke={INK} strokeWidth={5} transform={`rotate(${d * 20} ${d * 330} -548)`} />
          </g>)}
          {/* stool */}
          {Box(-60, -130, 120, 24, WOOD_L, { rx: 10, sw: 5 })}
          {rep([-44, 44], (x) => Rod(x, -106, x * 1.2, 0, WOOD_D, 8))}
          {Rod(-46, -40, 46, -40, WOOD_D, 6)}
          {/* camera on tripod (front-right) */}
          {rep([-1, 0, 1], (e) => Rod(200, -300, 200 + e * 50, 0, METAL_D, 6))}
          {Box(160, -360, 80, 56, DARK, { rx: 8, sw: 5 })}
          <circle cx={200} cy={-332} r={20} fill="#3A3F47" stroke={INK} strokeWidth={4} />
          <circle cx={200} cy={-332} r={8} fill="#7FC0E0" />
          {Box(214, -374, 22, 14, DARK, { rx: 3, sw: 3 })}
        </g>
      );
    } },
  "belt-queue-barriers": { d: "row of chrome queue stanchions linked by retractable fabric belts, a little sign on top saying XẾP HÀNG / PLEASE WAIT (cột chắn xếp hàng)", r: "",
    g: { w: 700, h: 320 },
    b: (_t, v) => {
      const c = pick(v, ["#C8352E", "#2C3E5A", "#2FA36B"]), xs = [-320, -110, 110, 320];
      return (
        <g>
          {rep(xs.slice(0, 3), (x, i) => <path d={`M ${x + 14} -250 Q ${x + 105} ${-238 - (i % 2) * 6} ${xs[i + 1]! - 14} -250 L ${xs[i + 1]! - 14} -230 Q ${x + 105} ${-218 - (i % 2) * 6} ${x + 14} -230 Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
          {rep(xs, (x) => <g>
            <ellipse cx={x} cy={-8} rx={46} ry={10} fill={METAL_D} stroke={INK} strokeWidth={5} />
            {Rod(x, -14, x, -270, CHROME, 14)}
            {Box(x - 14, -280, 28, 18, CHROME, { rx: 6, sw: 4 })}
          </g>)}
          {Box(-170, -320, 120, 50, WHITE, { rx: 4, sw: 4 })}
          {label(-110, -300, "XẾP HÀNG", 16, INK)}
          {label(-110, -280, "PLEASE WAIT", 12, INK, 600)}
        </g>
      );
    } },
};

