/** batch 18 (2026-12-13): festivals, holidays and life events — Tết (peach branch in a vase, potted mai, lucky-money tree,
 *  bánh chưng stack and wrapping mat, couplets, candy tray, cây nêu, carved watermelons, Ông Táo carp offering, lion-dance
 *  drum and poles), Mid-autumn (star lantern, carp lantern, rabbit lantern, revolving lantern, feast tray), weddings
 *  (double-happiness backdrop, gift trays, cake tower, champagne tower), parties (cake, balloons, bunting, confetti cannon),
 *  Christmas / New Year (nativity, wreath, sleigh, countdown board, fireworks battery), concerts and fans (loa kéo, truss
 *  stage, fan flags, kite rack, flower float), Halloween pumpkins, graduation wall and a simple memorial table and wreath.
 *  Wall pieces (r "noblock") are drawn at their height on the wall; their base (y = 0) is the floor below. Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, type PropDef, RED, RED_D, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s, thin } from "./kit";
import { Box, Glow, Rod, Shape, Tuft, dk, hash, lt, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
const PEACH = "#F48FA8", PEACH_D = "#E0607E", MAI = "#FFD23A", SKIN = "#E9C29A", GLASS = "#CFE9F2", BANANA_LEAF = "#3F8A3E";
const PARTY = ["#E8463C", "#F0B429", "#2F7FD0", "#2FA36B", "#F07A8C", "#8C5AC8"] as const;
const LAQ = "#A3231F", WATER_C = "#7FC0E0", STRAW_C = "#E2C27A", BAMBOO_C = "#C9B45A", NAVY_C = "#2C3E5A";

/** a five-petal blossom centred on (x, y) */
const flower5 = (x: number, y: number, r: number, c: string, ctr = YELLOW, sw = 3) => (
  <g>{rep(range(5), (i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    return <circle cx={x + r * 0.55 * Math.cos(a)} cy={y + r * 0.55 * Math.sin(a)} r={r * 0.5} fill={c} stroke={INK} strokeWidth={sw} />; })}
    <circle cx={x} cy={y} r={r * 0.3} fill={ctr} stroke={INK} strokeWidth={2} /></g>
);
/** a red envelope (lì xì) hanging from (x, y) on a short thread, swinging by a degrees */
const envelope = (x: number, y: number, a = 0, k = 1) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}>
    <path d="M 0 0 L 0 14" stroke={INK} strokeWidth={3} />
    <rect x={-13} y={14} width={26} height={38} rx={3} fill={RED} {...s} strokeWidth={3.5} />
    <rect x={-13} y={22} width={26} height={6} fill={GOLD} />
    <circle cx={0} cy={38} r={5} fill={GOLD} stroke={INK} strokeWidth={2} />
  </g>
);
/** a party balloon at (x, y) with its string down to (x1, y1) */
const balloon = (x: number, y: number, r: number, c: string, x1: number, y1: number, t = 0, ph = 0) => (
  <g>
    <path d={`M ${x} ${y + r * 1.15} Q ${(x + x1) / 2 + 14 * Math.sin(t * 2 + ph)} ${(y + y1) / 2} ${x1} ${y1}`} fill="none" stroke={INK} strokeWidth={3} />
    <path d={`M ${x} ${y + r * 1.15} l -8 12 l 16 0 Z`} fill={dk(c, 0.15)} {...s} strokeWidth={3} />
    <ellipse cx={x} cy={y} rx={r} ry={r * 1.15} fill={c} {...s} strokeWidth={5} />
    <ellipse cx={x - r * 0.35} cy={y - r * 0.45} rx={r * 0.18} ry={r * 0.3} fill={WHITE} opacity={0.6} transform={`rotate(25 ${x - r * 0.35} ${y - r * 0.45})`} />
  </g>
);
/** a heart outline centred on (x, y), r ≈ half-width */
const heartD = (x: number, y: number, r: number) =>
  `M ${x} ${y + r * 0.9} C ${x - r * 1.4} ${y - r * 0.1} ${x - r * 0.9} ${y - r * 1.2} ${x} ${y - r * 0.45} C ${x + r * 0.9} ${y - r * 1.2} ${x + r * 1.4} ${y - r * 0.1} ${x} ${y + r * 0.9} Z`;
/** five-point star path; sx squashes it horizontally (spinning) */
const starD = (cx: number, cy: number, R: number, r: number, sx = 1) =>
  range(10).map((i) => { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r : R; return `${i ? "L" : "M"} ${(cx + rr * Math.cos(a) * sx).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(" ") + " Z";
/** a firework burst: p = 0..1 progress */
const burst = (cx: number, cy: number, R: number, p: number, c: string, n = 12) => {
  const r = R * (1 - (1 - p) * (1 - p)), o = p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25, drop = 30 * p * p;
  return (
    <g opacity={o}>
      {rep(range(n), (i) => { const a = (i / n) * Math.PI * 2, c2 = i % 2 ? c : lt(c, 0.5);
        return <g><path d={`M ${cx + r * 0.45 * Math.cos(a)} ${cy + r * 0.45 * Math.sin(a) + drop} L ${cx + r * Math.cos(a)} ${cy + r * Math.sin(a) + drop}`} stroke={c2} strokeWidth={7} strokeLinecap="round" />
          <circle cx={cx + r * 1.08 * Math.cos(a)} cy={cy + r * 1.08 * Math.sin(a) + drop * 1.3} r={7} fill={c2} /></g>; })}
      <circle cx={cx} cy={cy + drop} r={r * 0.16} fill={WHITE} opacity={0.7} />
    </g>
  );
};
/** a waving flag from the pole top (x, y), w wide, h tall */
const flagD = (x: number, y: number, w: number, h: number, t: number, ph = 0) => {
  const n = 8, top: string[] = [], bot: string[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, dy = Math.sin(u * 5 - t * 5 + ph) * 14 * u;
    top.push(`${(x + u * w).toFixed(1)} ${(y + dy).toFixed(1)}`);
    bot.unshift(`${(x + u * w).toFixed(1)} ${(y + h + dy).toFixed(1)}`);
  }
  return `M ${top.join(" L ")} L ${bot.join(" L ")} Z`;
};
/** gold calligraphy glyph (abstract strokes) centred on (x, y) */
const glyph = (x: number, y: number, k: number, seed: number) => {
  const forms = [
    `M -18 -16 L 18 -16 M 0 -26 L 0 22 M -16 4 Q 0 14 18 2 M -14 22 L 14 22`,
    `M -20 -20 Q 0 -26 18 -18 M -6 -24 L -14 20 M 4 -8 L 20 18 M -18 2 L 16 -2`,
    `M -18 -22 L -18 20 M -18 -2 L 4 -2 M 10 -24 Q 22 0 8 24 M -6 -14 L 4 10`,
    `M -20 -10 L 20 -10 M -12 -24 L -2 -14 M 12 -24 L 2 -14 M -14 4 L 14 4 L 10 22 L -10 22 Z`,
  ];
  return <path d={forms[Math.floor(hash(seed, 3) * forms.length) % forms.length]!} transform={`translate(${x} ${y}) scale(${k})`} fill="none" stroke={GOLD} strokeWidth={7 / k} strokeLinecap="round" strokeLinejoin="round" />;
};
/** the double-happiness sign (囍) built from bars, centred on (x, y), k = 1 → about 200 wide */
const shuangXi = (x: number, y: number, k: number, c = GOLD) => {
  const bars: [number, number, number, number][] = [
    [-100, -110, 200, 14], [-55, -132, 12, 40], [43, -132, 12, 40], [-85, -88, 70, 12], [15, -88, 70, 12],
    [-100, -24, 200, 14], [-70, -10, 10, 18], [-40, -10, 10, 18], [30, -10, 10, 18], [60, -10, 10, 18], [-100, 10, 200, 14],
  ];
  const boxes: [number, number][] = [[-82, -68], [18, -68], [-82, 34], [18, 34]];
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      {rep(bars, ([bx, by, bw, bh]) => <rect x={bx} y={by} width={bw} height={bh} rx={3} fill={c} stroke={INK} strokeWidth={3} />)}
      {rep(boxes, ([bx, by]) => <rect x={bx} y={by} width={64} height={38} rx={4} fill="none" stroke={INK} strokeWidth={17} />)}
      {rep(boxes, ([bx, by]) => <rect x={bx} y={by} width={64} height={38} rx={4} fill="none" stroke={c} strokeWidth={10} />)}
    </g>
  );
};
/** a simple coupe glass standing on (x, y) */
const coupe = (x: number, y: number, fill: string) => (
  <g>
    <path d={`M ${x - 26} ${y - 46} L ${x + 26} ${y - 46} Q ${x + 22} ${y - 26} ${x} ${y - 24} Q ${x - 22} ${y - 26} ${x - 26} ${y - 46} Z`} fill={fill} {...s} strokeWidth={3.5} />
    <path d={`M ${x} ${y - 24} L ${x} ${y - 6} M ${x - 14} ${y - 3} L ${x + 14} ${y - 3}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </g>
);
/** a rounded wrapped present at (x, y) bottom-centre */
const present = (x: number, y: number, w: number, h: number, c: string, rib: string) => (
  <g>
    {Box(x - w / 2, y - h, w, h, c, { rx: 4, sw: 5 })}
    <rect x={x - 6} y={y - h} width={12} height={h} fill={rib} stroke={INK} strokeWidth={2.5} />
    <path d={`M ${x} ${y - h} q -26 -26 -30 -4 q 4 10 30 4 q 26 -26 30 -4 q -4 10 -30 4 Z`} fill={rib} {...s} strokeWidth={3} />
  </g>
);
/** a pumpkin (jack-o'-lantern when lit) on (x, y) bottom-centre */
const pumpkin = (x: number, y: number, r: number, lit: number, face: number) => (
  <g>
    {lit > 0 && Glow(x, y - r, r * 2, "#FFB03A", lit)}
    {rep([-0.55, 0.55, 0], (u) => <ellipse cx={x + u * r} cy={y - r * 0.9} rx={r * (u ? 0.62 : 0.6)} ry={r * 0.88} fill={u ? "#E0702A" : "#EE8A34"} {...s} strokeWidth={5} />)}
    <path d={`M ${x - 4} ${y - r * 1.7} q 2 -18 14 -26`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d={`M ${x - 4} ${y - r * 1.7} q 2 -18 14 -26`} fill="none" stroke="#5E7A2A" strokeWidth={7} strokeLinecap="round" />
    {lit > 0 && <g fill={lit > 0.5 ? "#FFE36A" : "#FFC44A"} stroke={INK} strokeWidth={3}>
      <path d={`M ${x - r * 0.42} ${y - r * 1.05} l ${r * 0.14} ${-r * 0.24} l ${r * 0.14} ${r * 0.24} Z`} />
      <path d={`M ${x + r * 0.14} ${y - r * 1.05} l ${r * 0.14} ${-r * 0.24} l ${r * 0.14} ${r * 0.24} Z`} />
      {face % 2
        ? <path d={`M ${x - r * 0.45} ${y - r * 0.66} Q ${x} ${y - r * 0.2} ${x + r * 0.45} ${y - r * 0.66} L ${x + r * 0.2} ${y - r * 0.56} L ${x} ${y - r * 0.66} L ${x - r * 0.2} ${y - r * 0.56} Z`} />
        : <path d={`M ${x - r * 0.4} ${y - r * 0.62} L ${x + r * 0.4} ${y - r * 0.62} Q ${x} ${y - r * 0.24} ${x - r * 0.4} ${y - r * 0.62} Z`} />}
    </g>}
  </g>
);
/** a mooncake (top + side) on (x, y) */
const mooncake = (x: number, y: number, r: number) => (
  <g>
    <path d={`M ${x - r} ${y - r * 0.5} L ${x - r} ${y - r * 0.2} Q ${x} ${y + r * 0.3} ${x + r} ${y - r * 0.2} L ${x + r} ${y - r * 0.5} Z`} fill="#B5702E" {...s} strokeWidth={4} />
    <ellipse cx={x} cy={y - r * 0.5} rx={r} ry={r * 0.42} fill="#D9963E" {...s} strokeWidth={4} />
    <ellipse cx={x} cy={y - r * 0.5} rx={r * 0.6} ry={r * 0.24} fill="none" stroke={dk("#D9963E", 0.35)} strokeWidth={3} />
    <path d={`M ${x - r * 0.25} ${y - r * 0.5} q ${r * 0.25} ${-r * 0.16} ${r * 0.5} 0`} fill="none" stroke={dk("#D9963E", 0.35)} strokeWidth={3} />
  </g>
);

export const EXTRA18: Record<string, PropDef> = {
  // ── Tết ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────
  "peach-branch-vase": { d: "tall ceramic floor vase holding a big pink peach-blossom branch for Tết (cành đào cắm bình, indoor)", r: "",
    g: { w: 320, h: 580 },
    b: (t, v) => {
      const c = pick(v, ["#2E5E9A", "#B8352E", "#E9E2CC"]), a = sway(t, 1.2);
      const br = ["M 0 -200 Q -20 -300 -80 -390 Q -110 -440 -124 -520", "M 0 -200 Q 30 -320 96 -420 L 126 -490", "M 2 -200 Q 4 -360 10 -550",
        "M -62 -362 L -132 -380", "M 64 -380 L 132 -360", "M 6 -440 L -40 -500", "M 8 -470 L 54 -530"];
      const fl: [number, number][] = [[-124, -520], [-100, -470], [-132, -380], [-86, -400], [-40, -500], [-60, -350], [126, -490], [100, -440], [132, -360],
        [80, -400], [54, -530], [10, -550], [16, -500], [-16, -440], [40, -330], [-30, -300], [110, -520], [-110, -545], [30, -470], [-70, -460]];
      return (
        <g>
          <g transform={`rotate(${a} 0 -200)`}>
            {rep(br, (d, i) => <g>
              <path d={d} fill="none" stroke={INK} strokeWidth={i < 3 ? 20 : 13} strokeLinecap="round" />
              <path d={d} fill="none" stroke="#5A3A2A" strokeWidth={i < 3 ? 10 : 5} strokeLinecap="round" /></g>)}
            {rep(fl, ([x, y], i) => i % 5 === 4 ? <ellipse cx={x} cy={y} rx={9} ry={12} fill={PEACH_D} stroke={INK} strokeWidth={3} />
              : flower5(x, y, 22 + (i % 3) * 3, i % 3 ? PEACH : lt(PEACH, 0.3), PEACH_D))}
            {rep(fl.filter((_, i) => i % 4 === 1), ([x, y]) => <ellipse cx={x + 18} cy={y + 14} rx={6} ry={12} fill={LEAF} stroke={INK} strokeWidth={2.5} transform={`rotate(40 ${x + 18} ${y + 14})`} />)}
          </g>
          {Shape("M -40 -220 L 40 -220 L 34 -196 Q 92 -160 88 -80 Q 84 -20 54 0 L -54 0 Q -84 -20 -88 -80 Q -92 -160 -34 -196 Z", c,
            { shade: "M 30 -180 Q 88 -150 86 -80 Q 82 -22 54 -2 L 30 -2 Z", hi: "M -60 -150 Q -78 -110 -72 -60" })}
          <path d="M -80 -120 Q 0 -100 80 -120 M -84 -60 Q 0 -40 84 -60" fill="none" stroke={c === "#E9E2CC" ? "#2E5E9A" : GOLD} strokeWidth={5} />
          {c !== "#E9E2CC" && <path d="M -30 -94 q 15 -14 30 0 q 15 14 30 0" fill="none" stroke={GOLD} strokeWidth={4} />}
          {envelope(-70, -400, sway(t, 8, 1))}{envelope(80, -410, sway(t, 8, 2))}
        </g>
      );
    } },
  "apricot-pot": { d: "potted yellow apricot tree (mai vàng) in a glazed ceramic pot, gnarled trunk, yellow blossoms and red envelopes (southern Tết)", r: "",
    g: { w: 400, h: 560 },
    b: (t, v) => {
      const pot = pick(v, ["#2E5E9A", "#2C7A6A", "#7A3A2A"]);
      const pts: [number, number][] = [];
      for (let i = 0; i < 34; i++) pts.push([-170 + hash(7, i) * 340, -520 + hash(9, i) * 250]);
      return (
        <g>
          {Shape("M -30 -150 Q -50 -230 -10 -290 Q 20 -330 -20 -380 Q -40 -410 -10 -430 L 10 -420 Q -10 -390 20 -360 Q 50 -320 24 -270 Q 0 -220 30 -150 Z", "#6A4A32", { hi: "M -24 -170 Q -38 -230 -4 -280" })}
          {rep(["M 0 -300 Q -80 -330 -140 -400", "M 20 -330 Q 100 -350 150 -440", "M -10 -410 Q -60 -450 -90 -500", "M 0 -420 Q 50 -470 90 -510", "M 10 -280 Q 90 -280 160 -320"],
            (d) => <g><path d={d} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" /><path d={d} fill="none" stroke="#6A4A32" strokeWidth={6} strokeLinecap="round" /></g>)}
          <g transform={`translate(${sway(t, 2)} 0)`}>
            {rep(pts, ([x, y], i) => i % 3 === 2 ? <ellipse cx={x} cy={y} rx={8} ry={14} fill={LEAF_D} stroke={INK} strokeWidth={2.5} transform={`rotate(${i * 37} ${x} ${y})`} />
              : flower5(x, y, 20, i % 2 ? MAI : lt(MAI, 0.25), "#E8893A"))}
            {envelope(-110, -380, sway(t, 7, 1))}{envelope(120, -420, sway(t, 7, 2))}{envelope(40, -300, sway(t, 7, 3))}
          </g>
          {Shape("M -140 -150 L 140 -150 L 120 -20 Q 110 0 90 0 L -90 0 Q -110 0 -120 -20 Z", pot, { shade: "M 80 -150 L 140 -150 L 120 -20 Q 110 0 90 0 L 70 0 Z" })}
          {Box(-156, -166, 312, 22, lt(pot, 0.15), { rx: 8, sw: 6 })}
          <path d="M -90 -90 q 30 -26 60 0 q 30 26 60 0 q 30 -26 60 0" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={0} cy={-166} rx={130} ry={10} fill="#6A4A32" />
        </g>
      );
    } },
  "lucky-money-tree": { d: "decorative gold-branch lucky-money tree in a red pot, hung with red envelopes and gold coins (cây treo lì xì)", r: "",
    g: { w: 300, h: 500 },
    b: (t) => {
      const ends: [number, number][] = [[-120, -430], [-60, -480], [10, -490], [80, -460], [124, -400], [-130, -330], [130, -310]];
      return (
        <g>
          {rep(ends, ([x, y]) => { const d = `M 0 -150 Q ${x * 0.3} ${(y - 150) / 2} ${x} ${y}`;
            return <g><path d={d} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d={d} fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" /></g>; })}
          {rep(ends, ([x, y], i) => <g>{envelope(x, y, sway(t, 9, i))}{envelope(x * 0.62, -150 + (y + 150) * 0.62, sway(t, 9, i + 3), 0.9)}</g>)}
          {rep(ends.slice(0, 5), ([x, y], i) => <circle cx={x * 0.82} cy={-150 + (y + 150) * 0.82 - 10} r={10} fill={GOLD} stroke={INK} strokeWidth={3} opacity={i % 2 ? 1 : 0.95} />)}
          {Shape("M -80 -150 L 80 -150 L 64 0 L -64 0 Z", RED, { shade: "M 40 -150 L 80 -150 L 64 0 L 30 0 Z" })}
          {Box(-92, -168, 184, 22, RED_D, { rx: 6, sw: 6 })}
          <rect x={-34} y={-112} width={68} height={68} fill={GOLD} stroke={INK} strokeWidth={4} transform="rotate(45 0 -78)" />
          {glyph(0, -78, 0.9, 5)}
        </g>
      );
    } },
  "banh-chung-stack": { d: "stack of square bánh chưng wrapped in green dong leaves and tied with bamboo strings, on a red paper tray", r: "",
    g: { w: 300, h: 230 },
    b: (_t, v) => {
      const cake = (x: number, y: number) => (
        <g>
          {Shape(`M ${x - 40} ${y - 62} L ${x - 26} ${y - 76} L ${x + 54} ${y - 76} L ${x + 40} ${y - 62} Z`, "#5FA34A", { sw: 4 })}
          {Shape(`M ${x + 40} ${y} L ${x + 54} ${y - 14} L ${x + 54} ${y - 76} L ${x + 40} ${y - 62} Z`, "#3A6E32", { sw: 4 })}
          {Box(x - 40, y - 62, 80, 62, BANANA_LEAF, { sw: 4 })}
          <path d={`M ${x - 14} ${y} L ${x - 14} ${y - 62} L ${x - 2} ${y - 76} M ${x + 14} ${y} L ${x + 14} ${y - 62} L ${x + 26} ${y - 76} M ${x - 40} ${y - 22} L ${x + 40} ${y - 22} L ${x + 54} ${y - 36} M ${x - 40} ${y - 44} L ${x + 40} ${y - 44} L ${x + 54} ${y - 58}`}
            fill="none" stroke="#EAD9A0" strokeWidth={4} />
        </g>
      );
      const n = pick(v, [3, 2]);
      return (
        <g>
          <path d="M -150 0 L 150 0 L 136 -18 L -136 -18 Z" fill={RED} {...s} strokeWidth={5} />
          {rep(n === 3 ? [-90, -6, 78] : [-50, 34], (x) => cake(x, -18))}
          {rep(n === 3 ? [-48, 36] : [-8], (x) => cake(x, -94))}
          {n === 3 && cake(-6, -170)}
        </g>
      );
    } },
  "banh-chung-wrapping": { d: "bamboo mat set up for wrapping bánh chưng: piles of dong leaves, a square wooden mould, bowls of soaked rice, mung beans and pork, bamboo strings", r: "beside",
    g: { w: 540, h: 150 },
    b: () => (
      <g>
        {Shape("M -270 0 L 270 0 L 240 -46 L -240 -46 Z", "#D9B45A")}
        {rep(range(9), (i) => <path d={`M ${-240 + i * 60} -46 L ${-270 + i * 67.5} 0`} stroke={dk("#D9B45A", 0.35)} strokeWidth={3} />)}
        {rep(range(5), (i) => <ellipse cx={-180} cy={-40 - i * 9} rx={70} ry={20} fill={i % 2 ? BANANA_LEAF : "#4FA046"} {...s} strokeWidth={4} transform={`rotate(${(i - 2) * 6} -180 -40)`} />)}
        <path d="M -230 -86 L -130 -86" stroke={lt(BANANA_LEAF, 0.4)} strokeWidth={4} />
        {Box(-80, -90, 80, 62, WOOD_L, { sw: 5 })}
        <rect x={-66} y={-80} width={52} height={44} fill={dk(WOOD_L, 0.25)} stroke={INK} strokeWidth={3} />
        {rep([[60, "#F4F1EA", "#EFE6CC"], [150, "#E8C04A", "#F2D36A"], [230, "#E9A2A0", "#C8625A"]] as const, ([x, bowl, fill]) => <g>
          <path d={`M ${x - 40} -60 Q ${x} -54 ${x + 40} -60 Q ${x + 36} -26 ${x} -24 Q ${x - 36} -26 ${x - 40} -60 Z`} fill={bowl === "#F4F1EA" ? "#3D6B8F" : "#C9774A"} {...s} strokeWidth={4} />
          <ellipse cx={x} cy={-62} rx={40} ry={10} fill={fill} {...s} strokeWidth={4} />
          {rep(range(4), (k) => <circle cx={x - 18 + k * 12} cy={-66 + (k % 2) * 4} r={4} fill={dk(fill, 0.15)} />)}</g>)}
        {rep(range(3), (i) => <path d={`M ${-10 + i * 8} -30 q 40 -60 90 -110`} fill="none" stroke="#D9C88A" strokeWidth={4} opacity={0.9} />)}
      </g>
    ) },
  "tet-couplets": { d: "pair of red Tết couplet scrolls with gold calligraphy and a horizontal header scroll, hung on the wall (câu đối đỏ, noblock)", r: "noblock",
    g: { w: 460, h: 700 },
    b: (t, v) => {
      const scroll = (x: number, y: number, w: number, h: number, seed: number, vert: boolean) => (
        <g>
          {Box(x, y, w, h, RED, { flat: true, sw: 6 })}
          <rect x={x + 8} y={y + 8} width={w - 16} height={h - 16} fill="none" stroke={GOLD} strokeWidth={3} />
          {vert ? rep(range(5), (i) => glyph(x + w / 2, y + 50 + i * ((h - 80) / 5), 1, seed + i)) : rep(range(4), (i) => glyph(x + 50 + i * ((w - 80) / 4), y + h / 2, 0.95, seed + i))}
          {vert && rep([y - 6, y + h + 6], (yy) => <g>{Rod(x - 10, yy, x + w + 10, yy, WOOD_D, 10)}</g>)}
        </g>
      );
      const a = sway(t, 0.6), sd = (v ?? 0) * 13;
      return (
        <g>
          <g transform={`rotate(${a} -170 -640)`}>{scroll(-210, -620, 80, 440, sd + 1, true)}</g>
          <g transform={`rotate(${-a} 170 -640)`}>{scroll(130, -620, 80, 440, sd + 9, true)}</g>
          {scroll(-110, -690, 220, 76, sd + 21, false)}
          <rect x={-46} y={-520} width={92} height={92} fill={RED} stroke={INK} strokeWidth={5} transform="rotate(45 0 -474)" />
          <rect x={-36} y={-510} width={72} height={72} fill="none" stroke={GOLD} strokeWidth={3} transform="rotate(45 0 -474)" />
          {glyph(0, -474, 1.2, sd + 4)}
        </g>
      );
    } },
  "tet-candy-tray": { d: "octagonal red lacquer Tết candy box with its lid open: candied coconut, ginger, lotus seeds, watermelon seeds (khay mứt Tết)", r: "",
    g: { w: 260, h: 140 },
    b: () => (
      <g>
        {Shape("M -110 -40 L -120 -20 L -110 0 L 110 0 L 120 -20 L 110 -40 Z", LAQ)}
        {Shape("M -96 -140 L -110 -112 L -110 -76 L 110 -76 L 110 -112 L 96 -140 Z", LAQ, { hi: "M -94 -130 L 90 -130" })}
        <ellipse cx={0} cy={-108} rx={38} ry={14} fill="none" stroke={GOLD} strokeWidth={4} />
        {Shape("M -120 -40 L -96 -64 L 96 -64 L 120 -40 L 96 -18 L -96 -18 Z", dk(LAQ, 0.2))}
        {rep([[-80, -40, "#F4F1EA"], [-40, -52, "#F2C94C"], [0, -40, "#EFE3C0"], [40, -52, "#3A2A2A"], [80, -40, "#E86A3A"], [-40, -28, "#9CC24A"], [40, -28, "#C8352E"]] as const,
          ([x, y, c]) => <g><ellipse cx={x} cy={y} rx={22} ry={9} fill={c} stroke={INK} strokeWidth={3} />
            {rep(range(3), (k) => <circle cx={x - 8 + k * 8} cy={y - 2 + (k % 2) * 3} r={2.5} fill={dk(c, 0.3)} />)}</g>)}
        <path d="M -96 -64 L 96 -64" stroke={GOLD} strokeWidth={3} />
        <path d="M -60 -12 q 30 -10 60 0 q 30 10 60 0" fill="none" stroke={GOLD} strokeWidth={3} />
      </g>
    ) },
  "cay-neu-pole": { d: "cây nêu: a tall bamboo pole planted at the gate for Tết, leafy top, clay bells, a woven hoop and red paper fish dangling, a red banner", r: "",
    g: { w: 320, h: 1020 },
    b: (t) => {
      const a = sway(t, 1.5);
      return (
        <g>
          {Rod(0, 0, 0, -900, "#C9B45A", 18)}
          {rep(range(8), (i) => <path d={`M -16 ${-100 - i * 100} L 16 ${-100 - i * 100}`} stroke={INK} strokeWidth={4} />)}
          <g transform={`rotate(${a} 0 -900)`}>
            {rep([-150, -120, -90, -60, -30, 0, 30], (ang, i) => <ellipse cx={0} cy={-950} rx={13} ry={58} fill={i % 2 ? LEAF_D : LEAF} {...s} strokeWidth={4} transform={`rotate(${ang + 60} 0 -900)`} />)}
            <path d="M 0 -900 Q 70 -880 130 -800" fill="none" stroke={INK} strokeWidth={4} />
            {rep([[40, -880], [80, -860], [110, -830]] as const, ([x, y], i) => <g transform={`rotate(${sway(t, 10, i)} ${x} ${y})`}>
              <path d={`M ${x} ${y} L ${x} ${y + 30}`} stroke={INK} strokeWidth={3} />
              <path d={`M ${x - 12} ${y + 50} Q ${x - 12} ${y + 28} ${x} ${y + 28} Q ${x + 12} ${y + 28} ${x + 12} ${y + 50} Z`} fill="#B5643C" {...s} strokeWidth={3.5} /></g>)}
            <g transform={`rotate(${sway(t, 6, 2)} 130 -800)`}>
              <path d="M 130 -800 L 130 -760" stroke={INK} strokeWidth={3} />
              <circle cx={130} cy={-720} r={40} fill="none" stroke={INK} strokeWidth={12} /><circle cx={130} cy={-720} r={40} fill="none" stroke="#D9C88A" strokeWidth={5} />
              <path d="M 108 -720 Q 130 -742 152 -720 Q 130 -698 108 -720 Z M 152 -720 l 12 -10 l 0 20 Z" fill={RED} stroke={INK} strokeWidth={3} />
              {rep([100, 160], (x, i) => <g transform={`rotate(${sway(t, 12, i + 4)} ${x} -684)`}>
                <path d={`M ${x} -684 L ${x} -650`} stroke={INK} strokeWidth={3} />
                <path d={`M ${x} -650 q -16 20 0 44 q 16 -24 0 -44 Z M ${x} -606 l -10 14 l 20 0 Z`} fill={i ? YELLOW : RED} stroke={INK} strokeWidth={3} /></g>)}
            </g>
          </g>
          <path d={`M 0 -820 L -120 -800 Q ${-110 + sway(t, 8, 3)} -720 -130 -640 L -10 -660 Z`} fill={RED} {...s} strokeWidth={5} />
          {glyph(-62, -740, 0.9, 77)}
          {Tuft(-30, 1.1)}{Tuft(34, 0.9)}
          <ellipse cx={0} cy={-4} rx={40} ry={8} fill="#7A5A3A" stroke={INK} strokeWidth={4} />
        </g>
      );
    } },
  "tet-watermelons": { d: "pile of Tết watermelons on straw, one with red calligraphy carved into the rind and one cut open showing red flesh (dưa hấu khắc chữ)", r: "",
    g: { w: 340, h: 200 },
    b: (_t, v) => {
      const melon = (x: number, y: number, rx: number, ry: number) => (
        <g>
          <ellipse cx={x} cy={y - ry} rx={rx} ry={ry} fill="#2E7A34" {...s} strokeWidth={5} />
          {rep([-0.6, -0.2, 0.2, 0.6], (u) => <path d={`M ${x + u * rx} ${y - ry * 1.95} Q ${x + u * rx * 1.25} ${y - ry} ${x + u * rx} ${y - ry * 0.05}`} fill="none" stroke="#1E5A26" strokeWidth={7} />)}
          <ellipse cx={x - rx * 0.4} cy={y - ry * 1.4} rx={rx * 0.2} ry={ry * 0.15} fill={WHITE} opacity={0.4} />
        </g>
      );
      return (
        <g>
          <path d="M -170 0 Q -150 -26 -100 -20 Q 0 -34 100 -20 Q 150 -26 170 0 Z" fill="#E2C27A" {...s} strokeWidth={4} />
          {melon(-90, -8, 80, 62)}{melon(70, -8, 84, 64)}
          <g>{melon(-10, -110, 76, 58)}
            <ellipse cx={-10} cy={-168} rx={38} ry={34} fill="#D6E8A8" stroke={INK} strokeWidth={4} />
            {pick(v, [0, 1]) ? glyph(-10, -168, 0.9, 31) : <path d="M -30 -180 L 10 -180 M -10 -194 L -10 -146 M -26 -160 Q -10 -150 8 -162" fill="none" stroke={RED} strokeWidth={6} strokeLinecap="round" />}</g>
          <path d="M 110 -8 L 230 -8 Q 220 -60 170 -66 Q 120 -60 110 -8 Z" fill="#2E7A34" {...s} strokeWidth={5} />
          <path d="M 120 -12 L 220 -12 Q 210 -54 170 -58 Q 130 -54 120 -12 Z" fill="#E8463C" stroke="none" />
          <path d="M 116 -12 L 224 -12" stroke="#D6E8A8" strokeWidth={5} />
          {rep(range(6), (i) => <ellipse cx={140 + i * 12} cy={-28 - (i % 2) * 12} rx={3} ry={5} fill={INK} />)}
        </g>
      );
    } },
  "tao-quan-offering": { d: "Ông Công Ông Táo offering: a basin with live red carp swimming, the paper mandarin hat and boots on a red tray beside it (23 tháng Chạp)", r: "beside",
    g: { w: 360, h: 200 },
    b: (t) => (
      <g>
        {Shape("M -170 -90 L -30 -90 L -46 0 L -154 0 Z", "#C9774A", { shade: "M -60 -90 L -30 -90 L -46 0 L -70 0 Z" })}
        <ellipse cx={-100} cy={-90} rx={72} ry={18} fill={WATER_C} {...s} strokeWidth={5} />
        {rep(range(3), (i) => { const a = t * 0.9 + i * 2.1, x = -100 + 42 * Math.cos(a), y = -90 + 8 * Math.sin(a), dir = Math.sin(a) > 0 ? -1 : 1;
          return <g transform={`translate(${x} ${y}) scale(${dir} 1)`}>
            <path d="M -18 0 Q 0 -10 18 0 Q 0 10 -18 0 Z M 18 0 l 10 -8 l 0 16 Z" fill={i === 1 ? "#F0B429" : "#E8553A"} stroke={INK} strokeWidth={2.5} /></g>; })}
        <path d="M -150 -94 q 20 -6 40 0" fill="none" stroke={WHITE} strokeWidth={4} opacity={0.7} />
        <path d="M 0 0 L 170 0 L 160 -16 L 10 -16 Z" fill={RED} {...s} strokeWidth={5} />
        {Shape("M 30 -16 L 30 -70 Q 30 -110 80 -110 Q 130 -110 130 -70 L 130 -16 Z", "#E8C04A", { hi: "M 44 -60 Q 46 -96 80 -100" })}
        {rep([-1, 1], (k) => <path d={`M ${80 + k * 50} -80 q ${k * 30} -8 ${k * 44} -30`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" />)}
        {rep([-1, 1], (k) => <path d={`M ${80 + k * 50} -80 q ${k * 30} -8 ${k * 44} -30`} fill="none" stroke="#2E5E9A" strokeWidth={5} strokeLinecap="round" />)}
        <path d="M 30 -40 L 130 -40" stroke={RED} strokeWidth={8} />
        {glyph(80, -74, 0.7, 2)}
        {rep([140, 158], (x) => <path d={`M ${x - 8} -16 L ${x - 8} -46 L ${x + 6} -46 L ${x + 6} -28 L ${x + 14} -16 Z`} fill={DARK} stroke={INK} strokeWidth={3} />)}
      </g>
    ) },
  "lion-dance-drum": { d: "big red lion-dance drum on a wheeled wooden cart, gold studs, a pair of brass cymbals hanging on the side (trống múa lân)", r: "beside",
    g: { w: 320, h: 360 },
    b: (t) => {
      const j = Math.abs(Math.sin(t * 9)) * 3;
      return (
        <g>
          {rep([-110, 110], (x) => <g><circle cx={x} cy={-34} r={34} fill={WOOD_L} {...s} /><circle cx={x} cy={-34} r={10} fill={WOOD_D} stroke={INK} strokeWidth={3} /></g>)}
          {Box(-140, -110, 280, 40, WOOD, { grain: "h" })}
          {rep([-120, 120], (x) => Rod(x, -110, x * 0.8, -170, WOOD_D, 12))}
          <g transform={`translate(0 ${-j})`}>
            {Shape("M -120 -170 L 120 -170 Q 136 -240 120 -310 L -120 -310 Q -136 -240 -120 -170 Z", RED, { shade: "M 80 -170 L 120 -170 Q 136 -240 120 -310 L 80 -310 Z" })}
            <ellipse cx={0} cy={-310} rx={120} ry={30} fill={CREAM} {...s} />
            <ellipse cx={0} cy={-310} rx={70} ry={16} fill="none" stroke={dk(CREAM, 0.2)} strokeWidth={3} />
            {rep(range(9), (i) => <circle cx={-110 + i * 27.5} cy={-292 + Math.abs(i - 4) * 1.2} r={5} fill={GOLD} stroke={INK} strokeWidth={2} />)}
            {rep(range(9), (i) => <circle cx={-110 + i * 27.5} cy={-184 + Math.abs(i - 4) * 1.2} r={5} fill={GOLD} stroke={INK} strokeWidth={2} />)}
            <path d="M -60 -240 q 30 -24 60 0 q 30 24 60 0" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
          </g>
          {rep([[-40, -30], [30, 25]] as const, ([x, a]) => <g transform={`rotate(${a} ${x} -330)`}>{Rod(x, -330, x, -400 + 50, WOOD_L, 8)}<circle cx={x} cy={-352} r={8} fill={RED} stroke={INK} strokeWidth={3} /></g>)}
          {rep([-1, 1], (k) => <g transform={`translate(${150} ${-150 + k * 10}) rotate(${k * 10 + sway(t, 4)})`}>
            <ellipse cx={0} cy={0} rx={10} ry={34} fill={GOLD} {...s} strokeWidth={4} /><circle cx={-6} cy={0} r={6} fill={dk(GOLD, 0.3)} stroke={INK} strokeWidth={2} /></g>)}
        </g>
      );
    } },
  "lion-dance-poles": { d: "row of steel lion-dance jumping poles of different heights with round red-and-gold tops (cọc múa lân mai hoa thung)", r: "",
    g: { w: 760, h: 440 },
    b: () => {
      const poles: [number, number][] = [[-320, 200], [-210, 280], [-100, 340], [10, 400], [120, 320], [230, 260], [330, 200]];
      return (
        <g>
          {Box(-370, -24, 740, 24, METAL_D, { rx: 6, sw: 5 })}
          {rep(poles, ([x, h]) => <g>{Rod(x, -20, x, -h, "#9AA4AE", 20)}{Box(x - 30, -26, 60, 12, DARK, { sw: 4 })}</g>)}
          {rep(poles, ([x, h], i) => <g>
            <path d={`M ${x - 46} ${-h} L ${x + 46} ${-h} L ${x + 40} ${-h + 18} L ${x - 40} ${-h + 18} Z`} fill={i % 2 ? GOLD : RED} {...s} strokeWidth={5} />
            <ellipse cx={x} cy={-h} rx={46} ry={11} fill={i % 2 ? RED : GOLD} {...s} strokeWidth={5} /></g>)}
          {rep(poles.slice(0, -1), ([x, h], i) => { const [x2, h2] = poles[i + 1]!; return <path d={`M ${x} -40 L ${x2} ${-Math.min(h, h2) * 0.4} M ${x} ${-Math.min(h, h2) * 0.4} L ${x2} -40`} stroke={METAL_D} strokeWidth={5} opacity={0.6} />; })}
        </g>
      );
    } },
  // ── Mid-autumn ───────────────────────────────────────────────────────────────────────────────────────────────────────────
  "star-lantern-pole": { d: "five-point star lantern (đèn ông sao) of red cellophane with yellow tassels on a bamboo stick, set in a stand, spinning slowly, lit inside at night", r: "",
    g: { w: 260, h: 680 },
    b: (t, v, night) => {
      const c = pick(v, ["#E8333A", "#F0B429", "#2FA36B"]), k = Math.cos(t * 1.4), kx = Math.max(0.15, Math.abs(k)), cy = -530;
      return (
        <g>
          {night && Glow(0, cy, 190, "#FFC75A", 1.2)}
          {Box(-60, -24, 120, 24, WOOD_D, { rx: 6, sw: 5 })}
          {Rod(0, -20, 0, cy + 30, "#C9B45A", 10)}
          {rep([-1, 1], (d) => <path d={`M ${d * 86 * kx} ${cy + 26} q ${d * 4 + sway(t, 5)} 40 ${d * 10} 90`} fill="none" stroke={YELLOW} strokeWidth={7} strokeLinecap="round" />)}
          <path d={starD(0, cy, 112, 50, kx)} fill={night ? lt(c, 0.3) : c} {...s} strokeWidth={6} />
          <path d={starD(0, cy, 76, 34, kx)} fill="none" stroke={lt(c, 0.5)} strokeWidth={4} />
          {kx > 0.4 && <circle cx={0} cy={cy} r={16 * kx} fill={night ? "#FFF2A8" : YELLOW} stroke={INK} strokeWidth={3} />}
          {rep(range(5), (i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return <path d={`M ${Math.cos(a) * 112 * kx} ${cy + Math.sin(a) * 112} l 0 18`} stroke={YELLOW} strokeWidth={8} strokeLinecap="round" />; })}
        </g>
      );
    } },
  "carp-lantern": { d: "carp-shaped paper lantern (đèn cá chép) hanging from a little wooden post-and-arm stand, swaying, glowing at night", r: "",
    g: { w: 340, h: 560 },
    b: (t, v, night) => {
      const c = pick(v, ["#E8553A", "#F0B429", "#E83A6A"]), a = sway(t, 5);
      return (
        <g>
          {Box(-150, -24, 90, 24, WOOD_D, { rx: 5, sw: 5 })}
          {Rod(-105, -20, -105, -520, WOOD, 16)}
          {Rod(-105, -500, 110, -500, WOOD, 12)}
          <g transform={`rotate(${a} 60 -500)`}>
            <path d="M 60 -500 L 60 -400" stroke={INK} strokeWidth={4} />
            {night && Glow(60, -330, 170, "#FFC75A", 1.2)}
            <g transform="translate(60 -330) rotate(-80)">
              <path d="M 70 0 l 40 -40 l -8 40 l 8 40 Z" fill={lt(c, 0.25)} {...s} strokeWidth={5} />
              <path d="M -10 -42 Q 10 -70 30 -40 Z M -10 42 Q 10 70 30 40 Z" fill={dk(c, 0.1)} {...s} strokeWidth={4} />
              <path d="M -90 0 Q -70 -48 0 -46 Q 60 -40 76 0 Q 60 40 0 46 Q -70 48 -90 0 Z" fill={night ? lt(c, 0.35) : c} {...s} strokeWidth={6} />
              {rep(range(6), (i) => <path d={`M ${-40 + (i % 3) * 30} ${i < 3 ? -12 : 14} q 12 12 0 24`} fill="none" stroke={dk(c, 0.3)} strokeWidth={3} />)}
              <circle cx={-62} cy={-12} r={9} fill={WHITE} stroke={INK} strokeWidth={3} /><circle cx={-64} cy={-12} r={4} fill={INK} />
              <path d="M -86 10 q 6 6 14 2" fill="none" stroke={INK} strokeWidth={3} />
            </g>
            <path d={`M 60 -246 q ${sway(t, 6, 1)} 30 0 60 M 52 -246 q ${sway(t, 6, 2)} 26 -6 50 M 68 -246 q ${sway(t, 6, 3)} 26 6 50`} fill="none" stroke={YELLOW} strokeWidth={6} strokeLinecap="round" />
          </g>
        </g>
      );
    } },
  "rabbit-lantern-cart": { d: "white rabbit lantern on little wheels with a pull string (đèn thỏ kéo), candle-lit at night", r: "",
    g: { w: 260, h: 230 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(0, -100, 150, "#FFD27A", 1.1)}
        <path d="M -130 -30 Q -150 -60 -170 -110" fill="none" stroke={INK} strokeWidth={4} transform="translate(30 0)" />
        {rep([-50, 50], (x) => <g><circle cx={x} cy={-22} r={22} fill={RED} {...s} strokeWidth={5} /><circle cx={x} cy={-22} r={6} fill={GOLD} stroke={INK} strokeWidth={2} /></g>)}
        {Shape("M -90 -40 Q -110 -120 -30 -130 Q 50 -136 74 -96 Q 96 -60 70 -40 Z", night ? "#FFF6DA" : WHITE)}
        {rep([[-6, -20], [26, 6]] as const, ([x, a]) => <g transform={`rotate(${a + sway(t, 3)} ${x + 40} -118)`}>
          <ellipse cx={x + 40} cy={-178} rx={14} ry={54} fill={night ? "#FFF6DA" : WHITE} {...s} strokeWidth={5} />
          <ellipse cx={x + 40} cy={-178} rx={6} ry={38} fill={PEACH} /></g>)}
        <circle cx={68} cy={-100} r={7} fill={RED} stroke={INK} strokeWidth={3} />
        <circle cx={-96} cy={-74} r={14} fill={WHITE} {...s} strokeWidth={4} />
        <path d="M -60 -100 q 20 -14 40 0 M -40 -70 q 20 -14 40 0" fill="none" stroke={PEACH} strokeWidth={4} />
      </g>
    ) },
  "lantern-carousel": { d: "revolving trotting-horse lantern (đèn kéo quân): a hexagonal paper lantern on a stand with rider silhouettes circling inside, glowing", r: "",
    g: { w: 240, h: 360 },
    b: (t, _v, night) => {
      const figs = range(4).map((i) => (((t * 40 + i * 70) % 280) + 280) % 280 - 140);
      return (
        <g>
          {Rod(0, 0, 0, -80, WOOD_D, 12)}{Box(-60, -16, 120, 16, WOOD_D, { sw: 4 })}
          {night && Glow(0, -200, 170, "#FFC75A", 1.2)}
          {Box(-100, -100, 200, 18, RED, { sw: 5 })}
          {Box(-100, -300, 200, 18, RED, { sw: 5 })}
          <rect x={-90} y={-282} width={180} height={182} fill={night ? "#FFE9A8" : "#F6E7BE"} {...s} strokeWidth={5} />
          {rep(figs, (x, i) => Math.abs(x) < 78 ? <g opacity={1 - (Math.abs(x) / 78) ** 4} transform={`translate(${x} -150)`}>
            <path d="M -30 0 L -26 -26 Q -10 -36 18 -30 L 30 -44 L 34 -36 L 26 -20 L 22 0 L 16 0 L 14 -18 L -16 -18 L -20 0 Z" fill={dk("#6A3A2A", 0.2)} />
            {i % 2 ? <path d="M -6 -32 L -4 -60 L 8 -62 L 6 -34 Z M -2 -60 L 20 -86" stroke="#3A2A20" strokeWidth={4} fill="#3A2A20" /> : <circle cx={0} cy={-56} r={10} fill="#3A2A20" />}
          </g> : <g />)}
          {rep([-60, 0, 60], (x) => <path d={`M ${x} -282 L ${x} -100`} stroke={RED_D} strokeWidth={3} opacity={0.6} />)}
          <path d="M -100 -300 L 0 -340 L 100 -300" fill="none" stroke={INK} strokeWidth={5} />
          {rep([-90, 90], (x) => <path d={`M ${x} -82 q ${sway(t, 4)} 30 0 50`} stroke={YELLOW} strokeWidth={6} strokeLinecap="round" fill="none" />)}
        </g>
      );
    } },
  "mid-autumn-feast-tray": { d: "Mid-autumn feast tray (mâm cỗ Trung thu): mooncakes, a pomelo-segment dog with longan eyes, persimmons, grapes and a little teapot on a red tray", r: "",
    g: { w: 380, h: 220 },
    b: () => (
      <g>
        <path d="M -190 0 L 190 0 L 176 -24 L -176 -24 Z" fill={LAQ} {...s} strokeWidth={5} />
        <path d="M -150 -10 L 150 -10" stroke={GOLD} strokeWidth={3} />
        {/* pomelo dog */}
        {rep(range(7), (i) => <ellipse cx={-110 + i * 13} cy={-70 - Math.sin((i / 6) * Math.PI) * 30} rx={14} ry={44} fill="#F2E8A8" stroke={INK} strokeWidth={3} transform={`rotate(${(i - 3) * 18} ${-110 + i * 13} -40)`} />)}
        <ellipse cx={-150} cy={-94} rx={30} ry={24} fill="#F2E8A8" {...s} strokeWidth={4} />
        <circle cx={-160} cy={-98} r={6} fill="#3A2A20" /><circle cx={-142} cy={-98} r={6} fill="#3A2A20" />
        <path d="M -172 -112 l -10 -18 l 18 6 Z M -128 -112 l 10 -18 l -18 6 Z" fill="#8CC46A" stroke={INK} strokeWidth={3} />
        {rep([-120, -96, -70], (x) => <path d={`M ${x} -28 L ${x} -10`} stroke="#8CC46A" strokeWidth={6} />)}
        {mooncake(10, -24, 46)}{mooncake(58, -64, 36)}{mooncake(-18, -64, 34)}
        {rep([[110, -28], [140, -28], [125, -52]] as const, ([x, y]) => <g><circle cx={x} cy={y - 16} r={17} fill="#F08A2A" {...s} strokeWidth={4} /><path d={`M ${x - 7} ${y - 33} l 14 0`} stroke="#3E6A2A" strokeWidth={5} /></g>)}
        {rep(range(6), (i) => <circle cx={160 + (i % 3) * 10} cy={-34 - Math.floor(i / 3) * 12} r={7} fill="#7A4E8C" stroke={INK} strokeWidth={2} />)}
      </g>
    ) },
  // ── weddings ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
  "double-happiness-backdrop": { d: "red wedding backdrop with a big gold double-happiness sign (song hỷ), draped fabric, flower bunches and twinkling fairy lights, on two feet", r: "bg_furniture",
    g: { w: 720, h: 660 },
    b: (t, v, night) => {
      const fl = pick(v, [WHITE, PEACH, "#F4D35E"]);
      return (
        <g>
          {rep([-310, 310], (x) => <g>{Box(x - 50, -20, 100, 20, dk(GOLD, 0.3), { rx: 5, sw: 5 })}{Rod(x, -20, x, -620, GOLD, 14)}</g>)}
          {Box(-290, -600, 580, 560, RED, { flat: true })}
          <rect x={-270} y={-580} width={540} height={520} fill="none" stroke={GOLD} strokeWidth={5} />
          {night && Glow(0, -330, 240, "#FFC75A", 0.6)}
          {shuangXi(0, -330, 1.2)}
          <path d="M -330 -620 Q -170 -520 0 -600 Q 170 -520 330 -620 L 330 -640 L -330 -640 Z" fill={WHITE} {...s} strokeWidth={5} />
          <path d="M -330 -620 L -300 -420 L -270 -600 Z M 330 -620 L 300 -420 L 270 -600 Z" fill={WHITE} {...s} strokeWidth={5} />
          {rep(range(15), (i) => { const x = -300 + i * 43, y = -606 + 70 * Math.sin((i / 14) * Math.PI) * (i < 7 || i > 7 ? 1 : 0.4); const on = (Math.floor(t * 3) + i) % 3 !== 0;
            return <circle cx={x} cy={y} r={7} fill={on || !night ? "#FFE9A0" : "#B8A060"} stroke={INK} strokeWidth={2} />; })}
          {rep([[-250, -110], [250, -110], [-250, -550], [250, -550]] as const, ([x, y], j) => <g>
            {rep(range(5), (i) => <ellipse cx={x - 30 + i * 15} cy={y + 30} rx={8} ry={20} fill={LEAF} stroke={INK} strokeWidth={2.5} transform={`rotate(${(i - 2) * 25} ${x - 30 + i * 15} ${y + 30})`} />)}
            {rep([[-26, 0], [24, -2], [0, -18], [-6, 18], [20, 22]] as const, ([dx, dy], i) => flower5(x + dx, y + dy, 26, (i + j) % 2 ? fl : lt(fl, 0.4), GOLD))}</g>)}
        </g>
      );
    } },
  "wedding-gift-trays": { d: "wedding betrothal gift trays (mâm quả): red lacquer trays with domed red covers marked with double-happiness, on a table with red cloth", r: "",
    g: { w: 520, h: 340 },
    b: () => (
      <g>
        {Box(-240, -170, 480, 20, RED_D, { sw: 5 })}
        {Shape("M -250 -150 L 250 -150 L 240 -40 L -240 -40 Z", RED, { shade: "M -250 -150 L 250 -150 L 250 -130 L -250 -130 Z" })}
        <path d="M -250 -150 Q -240 -90 -200 -40 M 250 -150 Q 240 -90 200 -40" fill="none" stroke={GOLD} strokeWidth={4} />
        {rep([-200, 200], (x) => Rod(x, -40, x, 0, WOOD_D, 14))}
        {rep([-150, 0, 150], (x, i) => <g>
          <path d={`M ${x - 70} -170 L ${x + 70} -170 L ${x + 60} -190 L ${x - 60} -190 Z`} fill={LAQ} {...s} strokeWidth={4} />
          {Shape(`M ${x - 62} -190 Q ${x - 62} -${270 + (i % 2) * 20} ${x} -${280 + (i % 2) * 20} Q ${x + 62} -${270 + (i % 2) * 20} ${x + 62} -190 Z`, RED, { hi: `M ${x - 44} -200 Q ${x - 44} -250 ${x - 10} -262` })}
          <circle cx={x} cy={-232} r={22} fill={GOLD} stroke={INK} strokeWidth={3} />
          {shuangXi(x, -232, 0.15, RED_D)}
          <circle cx={x} cy={-284 - (i % 2) * 20} r={8} fill={GOLD} stroke={INK} strokeWidth={3} />
        </g>)}
      </g>
    ) },
  "wedding-cake-tower": { d: "four-tier white wedding cake with pink roses and a little bride-and-groom topper, on a gold cake cart", r: "",
    g: { w: 280, h: 520 },
    b: (_t, v) => {
      const rose = pick(v, [PEACH, "#E8463C", "#F4D35E"]);
      const tiers: [number, number][] = [[120, 80], [96, 70], [72, 62], [50, 54]];
      let y = -140;
      return (
        <g>
          {rep([-110, 110], (x) => Rod(x, -130, x, -10, GOLD, 10))}
          {rep([-110, 110], (x) => <circle cx={x} cy={-12} r={12} fill={DARK} stroke={INK} strokeWidth={3} />)}
          {Box(-130, -150, 260, 20, GOLD, { rx: 6, sw: 5 })}
          {Box(-120, -70, 240, 12, GOLD, { rx: 4, sw: 4 })}
          {rep(tiers, ([w, h], i) => { const y0 = y; y -= h; return <g>
            {Box(-w, y0 - h, w * 2, h, i % 2 ? CREAM : WHITE, { rx: 6, sw: 5 })}
            <path d={`M ${-w} ${y0 - h + 12} q ${w / 4} 16 ${w / 2} 0 q ${w / 4} 16 ${w / 2} 0 q ${w / 4} 16 ${w / 2} 0 q ${w / 4} 16 ${w / 2} 0`} fill="none" stroke={dk(CREAM, 0.15)} strokeWidth={4} />
            {flower5(w - 14, y0 - h + 6, 16, rose, lt(rose, 0.4))}{i % 2 === 0 && flower5(-w + 16, y0 - 14, 14, rose, lt(rose, 0.4))}
          </g>; })}
          <g transform="translate(0 -406)">
            <path d="M -30 0 L -14 -50 L 2 0 Z" fill={WHITE} {...s} strokeWidth={3.5} /><circle cx={-14} cy={-58} r={9} fill={SKIN} stroke={INK} strokeWidth={3} />
            <rect x={6} y={-50} width={22} height={50} rx={4} fill={DARK} stroke={INK} strokeWidth={3.5} /><circle cx={17} cy={-58} r={9} fill={SKIN} stroke={INK} strokeWidth={3} />
            {flower5(-6, -88, 10, rose, GOLD, 2)}
          </g>
        </g>
      );
    } },
  "champagne-tower": { d: "pyramid of champagne coupes on a round table with a white cloth, a bottle and rising bubbles (wedding / party toast)", r: "",
    g: { w: 340, h: 460 },
    b: (t) => {
      const rows = [4, 3, 2, 1];
      return (
        <g>
          {Shape("M -150 -200 L 150 -200 L 160 0 L -160 0 Z", WHITE, { shade: "M 90 -200 L 150 -200 L 160 0 L 100 0 Z" })}
          {rep([-120, -60, 0, 60, 120], (x) => <path d={`M ${x} -190 Q ${x * 1.05 + 10} -100 ${x * 1.06} -4`} fill="none" stroke={dk(WHITE, 0.15)} strokeWidth={3} />)}
          <ellipse cx={0} cy={-200} rx={150} ry={16} fill={WHITE} {...s} strokeWidth={5} />
          {rep(rows, (n, r) => <g>{rep(range(n), (i) => coupe(-((n - 1) * 56) / 2 + i * 56, -206 - r * 48, "#F6E39A"))}</g>)}
          {rep(range(8), (i) => { const p = ((t * 0.6 + hash(i, 2)) % 1); return <circle cx={-90 + hash(i, 5) * 180} cy={-260 - p * 150} r={4} fill={WHITE} stroke="#C9A93A" strokeWidth={1.5} opacity={1 - p} />; })}
          <g transform="translate(100 -400) rotate(-25)">
            {Shape("M -16 0 L 16 0 L 16 -60 Q 16 -76 6 -84 L 6 -108 L -6 -108 L -6 -84 Q -16 -76 -16 -60 Z", "#2E5A3A", { sw: 4 })}
            <rect x={-8} y={-118} width={16} height={14} fill={GOLD} stroke={INK} strokeWidth={3} />
            <rect x={-14} y={-50} width={28} height={30} fill={CREAM} stroke={INK} strokeWidth={2.5} />
          </g>
        </g>
      );
    } },
  // ── parties ──────────────────────────────────────────────────────────────────────────────────────────────────────────────
  "birthday-cake": { d: "two-tier birthday cake on a cake stand with lit candles flickering (bánh sinh nhật), stands on a table", r: "",
    g: { w: 220, h: 260 },
    b: (t, v, night) => {
      const c = pick(v, [PEACH, "#8C6A4A", "#7FC0E0"]);
      return (
        <g>
          {Glow(0, -200, night ? 160 : 90, "#FFD27A", night ? 1.2 : 0.5)}
          <path d="M -30 0 L 30 0 L 12 -30 L -12 -30 Z" fill={METAL} {...s} strokeWidth={4} />
          <ellipse cx={0} cy={-34} rx={100} ry={12} fill={METAL} {...s} strokeWidth={4} />
          {Box(-84, -110, 168, 72, WHITE, { rx: 8, sw: 5 })}
          <path d="M -84 -96 q 14 22 28 0 q 14 22 28 0 q 14 22 28 0 q 14 22 28 0 q 14 22 28 0 q 14 22 28 0" fill={c} {...s} strokeWidth={4} />
          {Box(-56, -164, 112, 56, c, { rx: 8, sw: 5 })}
          {rep(range(8), (i) => <rect x={-60 + i * 16} y={-70 + (i % 2) * 14} width={8} height={4} rx={2} fill={pick(i, PARTY, 3)} transform={`rotate(${i * 40} ${-56 + i * 16} -68)`} />)}
          {rep([-36, -12, 12, 36], (x, i) => { const f = 1 + 0.15 * Math.sin(t * 12 + i * 2);
            return <g><rect x={x - 5} y={-206} width={10} height={44} rx={3} fill={pick(i, PARTY)} stroke={INK} strokeWidth={3} />
              <path d={`M ${x} ${-206 - 24 * f} Q ${x + 9} -214 ${x} -208 Q ${x - 9} -214 ${x} ${-206 - 24 * f} Z`} fill="#FFB02E" stroke={INK} strokeWidth={2.5} />
              <circle cx={x} cy={-214} r={3} fill="#FFF2A0" /></g>; })}
          {flower5(30, -168, 12, WHITE, RED, 2)}
        </g>
      );
    } },
  "balloon-bunch": { d: "bunch of helium party balloons on ribbons tied to a little weight, bobbing", r: "",
    g: { w: 320, h: 580 },
    b: (t, v) => {
      const bs: [number, number, number][] = [[-90, -430, 50], [0, -490, 54], [90, -440, 50], [-50, -350, 46], [50, -360, 48], [-110, -300, 42], [110, -300, 42]];
      return (
        <g>
          {rep(bs, ([x, y, r], i) => { const by = y + 10 * Math.sin(t * 1.6 + i), bx = x + 6 * Math.sin(t * 1.1 + i * 2);
            return balloon(bx, by, r, pick((v ?? 0) * 7 + i, PARTY, i), 0, -50, t, i); })}
          {Shape("M -26 0 L 26 0 L 20 -40 L -20 -40 Z", pick(v, PARTY, 9), { sw: 5 })}
          <path d="M -12 -44 q 12 -16 24 0" fill="none" stroke={INK} strokeWidth={4} />
        </g>
      );
    } },
  "heart-balloons": { d: "Valentine bundle of red and pink heart-shaped foil balloons tied to a wrapped gift box", r: "",
    g: { w: 320, h: 560 },
    b: (t) => {
      const hs: [number, number, number, string][] = [[-80, -420, 58, "#E8333A"], [30, -470, 64, "#F07A8C"], [100, -380, 52, "#E8333A"], [-30, -340, 50, "#F4A8B8"], [-110, -290, 42, "#C8253A"]];
      return (
        <g>
          {rep(hs, ([x, y, r, c], i) => { const by = y + 9 * Math.sin(t * 1.5 + i), bx = x + 5 * Math.sin(t + i);
            return <g>
              <path d={`M ${bx} ${by + r * 0.9} Q ${bx / 2 + 10 * Math.sin(t * 2 + i)} ${(by - 100) / 2} 0 -100`} fill="none" stroke={INK} strokeWidth={3} />
              <g transform={`rotate(${sway(t, 4, i)} ${bx} ${by})`}>
                <path d={heartD(bx, by, r)} fill={c} {...s} strokeWidth={5} />
                <path d={`M ${bx - r * 0.6} ${by - r * 0.3} q ${r * 0.1} ${-r * 0.4} ${r * 0.4} ${-r * 0.4}`} fill="none" stroke={WHITE} strokeWidth={6} strokeLinecap="round" opacity={0.7} /></g></g>; })}
          {present(0, 0, 110, 96, PEACH, "#E8333A")}
        </g>
      );
    } },
  "party-bunting": { d: "party garlands of triangular flags and paper honeycomb balls strung high across the wall (dây cờ trang trí, noblock)", r: "noblock",
    g: { w: 720, h: 640 },
    b: (t, v) => {
      const sag = (x: number, y0: number, d: number) => y0 + d * (1 - (x / 340) ** 2);
      return (
        <g>
          {rep([[-600, 70, 0], [-520, 50, 1]] as const, ([y0, d, row]) => <g>
            <path d={range(35).map((i) => { const x = -340 + i * 20; return `${i ? "L" : "M"} ${x} ${sag(x, y0, d)}`; }).join(" ")} fill="none" stroke={INK} strokeWidth={4} />
            {rep(range(12), (i) => { const x = -310 + i * 56 + row * 28; if (x > 320) return <g />; const y = sag(x, y0, d), a = sway(t, 3, i + row * 5);
              return <path d={`M ${x - 22} ${y} L ${x + 22} ${y} L ${x} ${y + 50} Z`} fill={pick((v ?? 0) + i + row * 2, PARTY, i)} {...s} strokeWidth={4} transform={`rotate(${a} ${x} ${y})`} />; })}
          </g>)}
          {rep([[-200, -540, 40], [170, -520, 46], [0, -470, 34]] as const, ([x, y, r], i) => <g transform={`rotate(${sway(t, 4, i)} ${x} -600)`}>
            <path d={`M ${x} -600 L ${x} ${y - r}`} stroke={INK} strokeWidth={3} />
            <circle cx={x} cy={y} r={r} fill={pick(i + (v ?? 0), PARTY, 4)} {...s} strokeWidth={5} />
            {rep([-0.5, 0, 0.5], (u) => <path d={`M ${x - r} ${y + u * r} Q ${x} ${y + u * r + 6} ${x + r} ${y + u * r}`} fill="none" stroke={INK} strokeWidth={2} opacity={0.5} />)}
          </g>)}
        </g>
      );
    } },
  "confetti-cannon": { d: "party confetti cannon on a small tripod, firing bursts of colourful confetti and streamers every few seconds", r: "",
    g: { w: 400, h: 720 },
    b: (t) => {
      const p = ((t % 3) + 3) % 3 / 3;
      return (
        <g>
          {rep([-70, 0, 70], (x) => Rod(0, -170, x, 0, METAL_D, 8))}
          <g transform="rotate(-8 0 -200)">
            {Shape("M -34 -160 L 34 -160 L 46 -380 L -46 -380 Z", "#E8463C", { shade: "M 18 -160 L 34 -160 L 46 -380 L 26 -380 Z" })}
            {rep([-220, -290], (y) => <path d={`M -38 ${y} L 40 ${y}`} stroke={GOLD} strokeWidth={8} />)}
            <ellipse cx={0} cy={-380} rx={46} ry={12} fill={DARK} {...s} strokeWidth={5} />
            {Box(-40, -170, 80, 24, METAL_D, { rx: 5, sw: 4 })}
          </g>
          {p < 0.85 && rep(range(22), (j) => {
            const a = -Math.PI / 2 + (hash(j, 1) - 0.5) * 1.2, d = 300 * Math.min(1, p * 2.2) * (0.5 + 0.5 * hash(j, 2)), x = Math.cos(a) * d - 6, y = -390 + Math.sin(a) * d + 200 * p * p;
            return <rect x={x - 6} y={y - 10} width={12} height={20} rx={2} fill={pick(j, PARTY, 7)} stroke={INK} strokeWidth={2} transform={`rotate(${j * 47 + t * 300} ${x} ${y})`} opacity={p > 0.65 ? (0.85 - p) / 0.2 : 1} />;
          })}
          {p < 0.6 && rep([-1, 1], (k) => <path d={`M 0 -390 q ${k * 60} ${-120 * p * 2} ${k * 40 * p * 3} ${-260 * Math.min(1, p * 2)}`} fill="none" stroke={k > 0 ? YELLOW : "#2F7FD0"} strokeWidth={6} strokeLinecap="round" />)}
        </g>
      );
    } },
  // ── Christmas / New Year ─────────────────────────────────────────────────────────────────────────────────────────────────
  "nativity-scene": { d: "Christmas nativity crib (hang đá Giáng sinh): a straw-roofed wooden stable, the baby in a manger, two kneeling robed figures, a lamb, a shining star on top", r: "bg_furniture",
    g: { w: 560, h: 600 },
    b: (t, _v, night) => {
      const tw = 1 + 0.12 * Math.sin(t * 4);
      return (
        <g>
          {night && Glow(0, -520, 200, "#FFE29A", 1.2)}
          {rep([-230, 230], (x) => Rod(x, 0, x, -360, WOOD_D, 18))}
          <rect x={-224} y={-356} width={448} height={350} fill="#5A4636" stroke={INK} strokeWidth={5} />
          {rep(range(6), (i) => <path d={`M ${-224 + i * 75 + 30} -356 L ${-224 + i * 75 + 30} -6`} stroke="#4A3828" strokeWidth={4} />)}
          {Shape("M -280 -340 L 0 -470 L 280 -340 L 250 -320 L 0 -430 L -250 -320 Z", STRAW_C, { hi: "M -240 -340 L 0 -450" })}
          {rep(range(10), (i) => <path d={`M ${-250 + i * 50} ${-326 - (i < 5 ? i : 9 - i) * 22} l ${-6} 22`} stroke={dk(STRAW_C, 0.35)} strokeWidth={3} />)}
          <g transform={`translate(0 -520) scale(${tw})`}>
            <path d={starD(0, 0, 44, 18)} fill={YELLOW} {...s} strokeWidth={5} />
            <path d="M 0 30 L 0 90" stroke={YELLOW} strokeWidth={8} strokeLinecap="round" />
          </g>
          {/* hay + manger */}
          <path d="M -230 0 Q -120 -40 0 -26 Q 120 -40 230 0 Z" fill={STRAW_C} {...s} strokeWidth={4} />
          {Shape("M -60 -90 L 60 -90 L 40 -40 L -40 -40 Z", WOOD, { sw: 5 })}
          {rep([-40, 40], (x) => <path d={`M ${x} -40 L ${x * 1.4} -14 M ${x} -40 L ${x * 0.6} -14`} stroke={INK} strokeWidth={6} />)}
          <ellipse cx={0} cy={-98} rx={44} ry={16} fill={CREAM} {...s} strokeWidth={4} />
          <circle cx={-26} cy={-108} r={12} fill={SKIN} stroke={INK} strokeWidth={3} />
          {night && Glow(0, -100, 80, "#FFF2B0", 0.8)}
          {/* kneeling figures */}
          {rep([[-150, "#3D6B8F", "#F4F1EA"], [150, "#8E5B32", "#C9874A"]] as const, ([x, robe, veil], i) => <g>
            {Shape(`M ${x - 46} 0 Q ${x - 50} -90 ${x - 20} -130 L ${x + 20} -130 Q ${x + 50} -90 ${x + 46} 0 Z`, robe)}
            <circle cx={x} cy={-150} r={24} fill={SKIN} stroke={INK} strokeWidth={4} />
            <path d={`M ${x - 28} -140 Q ${x - 30} -184 ${x} -182 Q ${x + 30} -184 ${x + 28} -140 L ${x + 22} -150 Q ${x} -168 ${x - 22} -150 Z`} fill={veil} stroke={INK} strokeWidth={3.5} />
            <path d={`M ${x + (i ? -24 : 24)} -96 l ${i ? -22 : 22} -8`} stroke={INK} strokeWidth={4} />
          </g>)}
          {/* lamb */}
          <g transform="translate(220 0)">
            {rep([-22, 18], (x) => <rect x={x - 4} y={-24} width={8} height={24} fill={DARK} />)}
            <ellipse cx={0} cy={-38} rx={38} ry={24} fill={WHITE} {...s} strokeWidth={4} />
            <ellipse cx={-38} cy={-50} rx={14} ry={11} fill={DARK} stroke={INK} strokeWidth={3} />
          </g>
        </g>
      );
    } },
  "christmas-wreath": { d: "Christmas wreath of fir with a big red bow, baubles, pine cones and twinkling mini lights, hung on the wall or a door (noblock)", r: "noblock",
    g: { w: 300, h: 580 },
    b: (t, _v, night) => {
      const cy = -420, n = 16;
      return (
        <g>
          {rep(range(n), (i) => { const a = (i / n) * Math.PI * 2; return <ellipse cx={Math.cos(a) * 98} cy={cy + Math.sin(a) * 98} rx={38} ry={26} fill={i % 2 ? LEAF_D : "#2E6A34"} {...s} strokeWidth={4} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * 98} ${cy + Math.sin(a) * 98})`} />; })}
          {rep(range(n), (i) => { const a = ((i + 0.5) / n) * Math.PI * 2; return <path d={`M ${Math.cos(a) * 80} ${cy + Math.sin(a) * 80} l ${Math.cos(a) * 34} ${Math.sin(a) * 34}`} stroke={lt(LEAF, 0.2)} strokeWidth={4} strokeLinecap="round" />; })}
          {rep(range(6), (i) => { const a = (i / 6) * Math.PI * 2 + 0.4; return <g><circle cx={Math.cos(a) * 96} cy={cy + Math.sin(a) * 96} r={14} fill={i % 2 ? GOLD : RED} stroke={INK} strokeWidth={3.5} />
            <circle cx={Math.cos(a) * 96 - 4} cy={cy + Math.sin(a) * 96 - 4} r={4} fill={WHITE} opacity={0.7} /></g>; })}
          {rep(range(10), (i) => { const a = (i / 10) * Math.PI * 2 + 0.15, on = !night || (Math.floor(t * 2.5) + i) % 3 !== 0, c = pick(i, ["#FFE36A", "#7FD0FF", "#FF7A8A"]);
            return <g>{night && on && <circle cx={Math.cos(a) * 112} cy={cy + Math.sin(a) * 112} r={16} fill={c} opacity={0.35} />}<circle cx={Math.cos(a) * 112} cy={cy + Math.sin(a) * 112} r={6} fill={on ? c : dk(c, 0.4)} stroke={INK} strokeWidth={2} /></g>; })}
          <path d="M 0 -310 L -40 -240 L -16 -250 L -10 -222 Z M 0 -310 L 40 -236 L 16 -248 L 12 -220 Z" fill={RED} {...s} strokeWidth={4} />
          <path d="M 0 -314 Q -70 -360 -70 -310 Q -70 -270 0 -314 Z M 0 -314 Q 70 -360 70 -310 Q 70 -270 0 -314 Z" fill={RED} {...s} strokeWidth={5} />
          <circle cx={0} cy={-314} r={14} fill={RED_D} stroke={INK} strokeWidth={4} />
          {rep([[-60, -500], [70, -490]] as const, ([x, y]) => <ellipse cx={x} cy={y} rx={12} ry={18} fill="#8E5B32" stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "santa-sleigh": { d: "Santa's red sleigh with curly gold runners, a bulging sack of presents in the back, sitting on snow (sit inside)", r: "inside seat",
    g: { w: 580, h: 380, seat: 150 },
    b: () => (
      <g>
        <path d="M -290 0 Q -200 -30 0 -24 Q 200 -30 290 0 Z" fill={WHITE} {...s} strokeWidth={4} />
        {Shape("M -230 -160 Q -240 -300 -160 -300 L -110 -300 L -110 -160 Z", RED_D)}
        {Shape("M 100 -170 Q 60 -340 170 -350 Q 280 -340 240 -170 Z", "#B5643C", { hi: "M 120 -200 Q 100 -310 160 -330" })}
        <path d="M 130 -320 Q 170 -300 210 -320" fill="none" stroke={INK} strokeWidth={8} />
        {present(130, -330, 60, 50, "#2F7FD0", YELLOW)}{present(210, -320, 54, 60, "#2FA36B", RED)}
      </g>
    ),
    f: () => (
      <g>
        {rep([-150, 0, 150], (x) => Rod(x, -90, x, -36, GOLD, 8))}
        <path d="M -260 -30 L 230 -30 Q 290 -30 280 -80 Q 270 -110 240 -96" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
        <path d="M -260 -30 L 230 -30 Q 290 -30 280 -80 Q 270 -110 240 -96" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
        {Shape("M -240 -90 L 220 -90 Q 260 -90 270 -150 Q 280 -230 230 -230 Q 200 -230 200 -200 L 200 -160 L -150 -160 Q -150 -230 -220 -230 Q -260 -220 -250 -160 Z", RED,
          { shade: "M -240 -90 L 220 -90 Q 250 -92 262 -120 L -246 -120 Z", hi: "M -230 -170 Q -240 -214 -214 -220" })}
        <path d="M -200 -130 Q -100 -150 0 -130 Q 100 -110 190 -130" fill="none" stroke={GOLD} strokeWidth={6} strokeLinecap="round" />
        {rep([-120, 40], (x) => <path d={`M ${x} -125 q 20 -22 40 0 q -20 22 -40 0`} fill={GOLD} stroke={INK} strokeWidth={3} />)}
      </g>
    ) },
  "countdown-board": { d: "New Year's Eve LED countdown board on a scaffold frame, digits counting down to midnight, 'HAPPY NEW YEAR' strip", r: "bg_furniture",
    g: { w: 620, h: 660 },
    b: (t, v, night) => {
      const sec = 10 - (Math.floor(t) % 11), led = pick(v, ["#FF5A4A", "#FFC23A", "#5AE0FF"]);
      return (
        <g>
          {rep([-260, 260], (x) => <g>{Rod(x, 0, x, -600, METAL, 14)}{rep([-140, -300, -460], (y) => <path d={`M ${x - 30} ${y} L ${x + 30} ${y - 60}`} stroke={METAL_D} strokeWidth={6} />)}
            {Box(x - 40, -16, 80, 16, METAL_D, { sw: 4 })}</g>)}
          {night && Glow(0, -470, 300, led, 0.5)}
          {Box(-290, -620, 580, 260, DARK, { rx: 10 })}
          <rect x={-266} y={-596} width={532} height={212} rx={6} fill="#14161C" stroke={INK} strokeWidth={4} />
          <text x={0} y={-450} textAnchor="middle" fontFamily="monospace" fontWeight={800} fontSize={118} fill={led}>{`00:00:${sec < 10 ? "0" : ""}${sec}`}</text>
          <text x={0} y={-404} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={36} fill={lt(led, 0.4)} letterSpacing={4}>HAPPY NEW YEAR</text>
          {rep(range(12), (i) => <circle cx={-250 + i * 45.5} cy={-370} r={7} fill={(Math.floor(t * 4) + i) % 2 ? led : dk(led, 0.5)} stroke={INK} strokeWidth={2} />)}
          {Box(-120, -360, 240, 30, METAL_D, { sw: 4 })}
        </g>
      );
    } },
  "fireworks-battery": { d: "box of firework mortar tubes on the ground launching rockets that burst into colourful fireworks high above (animated)", r: "",
    g: { w: 620, h: 1120 },
    b: (t, v) => {
      const shots: [number, number, number, string][] = [[-170, -820, 130, pick(v, ["#FF5A6A", "#FFC23A", "#7AE07A"])], [40, -960, 120, pick(v, ["#FFE36A", "#5AC8FF", "#FF7AD0"], 1)], [190, -760, 110, pick(v, ["#7AD0FF", "#FF8A3A", "#C890FF"], 2)]];
      return (
        <g>
          {Box(-110, -100, 220, 100, RED, { rx: 4 })}
          {rep(range(5), (i) => <g><ellipse cx={-84 + i * 42} cy={-100} rx={17} ry={7} fill={DARK} stroke={INK} strokeWidth={3} /></g>)}
          <path d="M -110 -60 L 110 -60" stroke={GOLD} strokeWidth={6} />
          {glyph(0, -30, 0.7, 12)}
          {rep(shots, ([x, y, R, c], i) => {
            const ph = (((t + i * 0.8) % 2.4) + 2.4) % 2.4 / 2.4, x0 = -84 + i * 84;
            if (ph < 0.32) { const u = ph / 0.32, px = x0 + (x - x0) * u, py = -110 + (y + 110) * u;
              return <g><path d={`M ${px} ${py} L ${px - (x - x0) * 0.08} ${py + 90}`} stroke={lt(c, 0.5)} strokeWidth={6} strokeLinecap="round" opacity={0.8} /><circle cx={px} cy={py} r={9} fill={WHITE} stroke={c} strokeWidth={3} /></g>; }
            return burst(x, y, R, (ph - 0.32) / 0.68, c, 14);
          })}
        </g>
      );
    } },
  // ── concerts, fans, festivals ────────────────────────────────────────────────────────────────────────────────────────────
  "trolley-speaker": { d: "portable karaoke trolley speaker (loa kéo) on wheels with a pull handle, two woofers, LED rings pulsing to the music, wireless mic clipped on top", r: "beside",
    g: { w: 210, h: 460 },
    b: (t, _v, night) => {
      const beat = 1 + 0.06 * Math.max(0, Math.sin(t * 8)), hue = ["#FF3A8A", "#3AD0FF", "#7AFF5A", "#FFC23A"][Math.floor(t * 2) % 4]!;
      return (
        <g>
          {Rod(-50, -380, -50, -460 + 20, METAL, 8)}{Rod(50, -380, 50, -460 + 20, METAL, 8)}{Rod(-56, -440, 56, -440, DARK, 12)}
          {rep([-70, 70], (x) => <circle cx={x} cy={-16} r={18} fill={DARK} stroke={INK} strokeWidth={5} />)}
          {Box(-90, -390, 180, 374, "#24272E", { rx: 14 })}
          {rep([[-250, 62], [-110, 50]] as const, ([cy, r]) => <g>
            {night && Glow(0, cy, r * 1.8, hue, 0.8)}
            <circle cx={0} cy={cy} r={r + 10} fill="none" stroke={hue} strokeWidth={7} />
            <circle cx={0} cy={cy} r={r * beat} fill="#3A3F47" stroke={INK} strokeWidth={5} />
            <circle cx={0} cy={cy} r={r * 0.35 * beat} fill="#555B66" stroke={INK} strokeWidth={4} />
          </g>)}
          {Box(-70, -370, 140, 30, "#3A3F47", { rx: 4, sw: 4 })}
          {rep(range(5), (i) => <circle cx={-50 + i * 25} cy={-355} r={5} fill={i === 2 ? hue : METAL} stroke={INK} strokeWidth={2} />)}
          <g transform="translate(40 -400) rotate(20)"><rect x={-10} y={-50} width={20} height={56} rx={6} fill={DARK} stroke={INK} strokeWidth={4} /><circle cx={0} cy={-58} r={16} fill={METAL} stroke={INK} strokeWidth={4} /></g>
        </g>
      );
    } },
  "concert-truss-stage": { d: "outdoor event stage: a low platform under an aluminium truss with hanging spotlights, an LED screen behind and speaker stacks at the sides (sân khấu ca nhạc)", r: "bg_furniture",
    g: { w: 920, h: 740 },
    b: (t, v, night) => {
      const scr = pick(v, ["#3A6AE0", "#C03AC0", "#E0603A"]);
      const truss = (x0: number, y0: number, x1: number, y1: number) => {
        const horiz = y0 === y1, n = Math.round((horiz ? x1 - x0 : y0 - y1) / 40);
        return <g>
          {horiz ? <g><rect x={x0} y={y0 - 36} width={x1 - x0} height={36} fill="none" stroke={INK} strokeWidth={14} /><rect x={x0} y={y0 - 36} width={x1 - x0} height={36} fill="none" stroke={METAL} strokeWidth={6} /></g>
            : <g><rect x={x0 - 18} y={y1} width={36} height={y0 - y1} fill="none" stroke={INK} strokeWidth={14} /><rect x={x0 - 18} y={y1} width={36} height={y0 - y1} fill="none" stroke={METAL} strokeWidth={6} /></g>}
          {rep(range(n), (i) => horiz ? <path d={`M ${x0 + i * 40} ${y0} L ${x0 + i * 40 + 40} ${y0 - 36}`} stroke={METAL_D} strokeWidth={4} />
            : <path d={`M ${x0 - 18} ${y0 - i * 40} L ${x0 + 18} ${y0 - i * 40 - 40}`} stroke={METAL_D} strokeWidth={4} />)}
        </g>;
      };
      return (
        <g>
          {Box(-340, -560, 680, 440, "#14161C", { rx: 6 })}
          {rep(range(6), (i) => <rect x={-320 + i * 108} y={-540} width={100} height={400} fill={scr} opacity={0.25 + 0.25 * (0.5 + 0.5 * Math.sin(t * 2 + i))} />)}
          {rep(range(5), (i) => <path d={`M -320 ${-500 + i * 80 + 20 * Math.sin(t * 2 + i)} Q 0 ${-540 + i * 80} 320 ${-500 + i * 80 - 20 * Math.sin(t * 2 + i)}`} fill="none" stroke={lt(scr, 0.5)} strokeWidth={6} opacity={0.6} />)}
          {truss(-420, -40, -420, -700)}{truss(420, -40, 420, -700)}{truss(-438, -664, 438, -664)}
          {rep([-300, -150, 0, 150, 300], (x, i) => { const sw = 10 * Math.sin(t * 1.4 + i);
            return <g transform={`rotate(${sw} ${x} -660)`}>
              {night && <path d={`M ${x - 20} -600 L ${x - 90} -130 L ${x + 90} -130 L ${x + 20} -600 Z`} fill={pick(i, ["#FFF2A0", "#A0E0FF", "#FFA0E0"])} opacity={0.18} />}
              <path d={`M ${x} -664 L ${x} -640`} stroke={INK} strokeWidth={6} />
              {Box(x - 22, -640, 44, 44, DARK, { rx: 6, sw: 4 })}
              <ellipse cx={x} cy={-596} rx={20} ry={7} fill={night ? "#FFF6C8" : METAL} stroke={INK} strokeWidth={3} /></g>; })}
          {Box(-460, -130, 920, 110, "#2A2E35", { grain: "h" })}
          {rep(range(9), (i) => <rect x={-450 + i * 100} y={-40} width={80} height={36} fill="#3A3F47" stroke={INK} strokeWidth={3} />)}
          {rep([-1, 1], (k) => <g>{rep([0, 1], (j) => <g>{Box(k * 380 - 50, -240 - j * 110, 100, 110, "#1E2126", { rx: 6, sw: 5 })}
            <circle cx={k * 380} cy={-185 - j * 110} r={36} fill="#3A3F47" stroke={INK} strokeWidth={4} /><circle cx={k * 380} cy={-185 - j * 110} r={12} fill="#555B66" stroke={INK} strokeWidth={3} /></g>)}</g>)}
        </g>
      );
    } },
  "fan-flags": { d: "football fans' corner: two big flags waving on poles (red with a gold star, or team colours), a fan drum and a vuvuzela horn (cổ động viên)", r: "",
    g: { w: 400, h: 680 },
    b: (t, v) => {
      const kind = pick(v, [0, 1, 2]);
      const cols = kind === 0 ? [RED, RED] : kind === 1 ? ["#2F7FD0", WHITE] : ["#F0B429", "#2FA36B"];
      return (
        <g>
          {rep([[-150, -640, 0], [-40, -560, 1]] as const, ([x, y, i]) => <g>
            {Rod(x, 0, x, y - 10, WOOD_L, 10)}
            <path d={flagD(x + 6, y, 220, 140, t, i * 2)} fill={cols[i]!} {...s} strokeWidth={5} />
            {kind === 0 ? <path d={starD(x + 116, y + 70 + Math.sin(0.5 * 5 - t * 5 + i * 2) * 7, 40, 16)} fill={YELLOW} stroke={INK} strokeWidth={3} />
              : <path d={`M ${x + 6} ${y + 50} L ${x + 226} ${y + 50 + Math.sin(5 - t * 5 + i * 2) * 14} L ${x + 226} ${y + 90 + Math.sin(5 - t * 5 + i * 2) * 14} L ${x + 6} ${y + 90} Z`} fill={kind === 1 ? "#C8352E" : WHITE} stroke={INK} strokeWidth={3} />}
          </g>)}
          {Shape("M 60 -150 L 200 -150 L 200 -20 L 60 -20 Z", RED, { shade: "M 170 -150 L 200 -150 L 200 -20 L 170 -20 Z" })}
          <ellipse cx={130} cy={-150} rx={70} ry={18} fill={CREAM} {...s} strokeWidth={5} />
          <ellipse cx={130} cy={-20} rx={70} ry={18} fill={RED_D} {...s} strokeWidth={5} />
          {rep([80, 130, 180], (x) => <path d={`M ${x - 20} -140 L ${x + 20} -30`} stroke={GOLD} strokeWidth={4} />)}
          {rep([90, 116], (x) => <path d={`M ${x} 0 L ${x + 8} -20`} stroke={INK} strokeWidth={6} />)}
          <path d="M 70 -160 L 40 -220" stroke={WOOD_L} strokeWidth={10} strokeLinecap="round" />
          <path d="M 150 -20 L 190 0 M 70 -2 L 108 -20" stroke={INK} strokeWidth={6} />
          <g transform="translate(-130 -20) rotate(-12)">
            <path d="M -60 -8 L 80 -26 L 80 26 L -60 8 Z" fill={kind === 0 ? YELLOW : cols[0]!} {...s} strokeWidth={4} />
            <ellipse cx={80} cy={0} rx={10} ry={26} fill={dk(kind === 0 ? YELLOW : cols[0]!, 0.2)} stroke={INK} strokeWidth={4} />
          </g>
        </g>
      );
    } },
  "kite-rack": { d: "kite festival display rack: an A-frame of bamboo hung with traditional kites (diamond, butterfly, swallow, carp) fluttering", r: "",
    g: { w: 540, h: 560 },
    b: (t) => (
      <g>
        {rep([-240, 240], (x) => <g>{Rod(x - 40, 0, x, -520, BAMBOO_C, 12)}{Rod(x + 40, 0, x, -520, BAMBOO_C, 12)}</g>)}
        {Rod(-250, -500, 250, -500, BAMBOO_C, 12)}{Rod(-250, -260, 250, -260, BAMBOO_C, 10)}
        {rep([[-150, -500, 0], [0, -500, 1], [150, -500, 2], [-90, -260, 3], [90, -260, 4]] as const, ([x, y, k]) => (
          <g transform={`rotate(${sway(t, 4, k)} ${x} ${y})`}>
            <path d={`M ${x} ${y} L ${x} ${y + 20}`} stroke={INK} strokeWidth={3} />
            {k === 0 || k === 4 ? <g>{Shape(`M ${x} ${y + 20} L ${x + 56} ${y + 90} L ${x} ${y + 180} L ${x - 56} ${y + 90} Z`, k ? "#2F7FD0" : RED)}<path d={`M ${x} ${y + 20} L ${x} ${y + 180} M ${x - 56} ${y + 90} L ${x + 56} ${y + 90}`} {...thin} strokeWidth={3} /></g>
              : k === 1 ? <g>{rep([-1, 1], (d) => <path d={`M ${x} ${y + 60} Q ${x + d * 90} ${y + 10} ${x + d * 70} ${y + 90} Q ${x + d * 80} ${y + 150} ${x} ${y + 110} Z`} fill={d > 0 ? "#F0B429" : "#E8893A"} {...s} strokeWidth={4} />)}
                <ellipse cx={x} cy={y + 90} rx={10} ry={44} fill={DARK} stroke={INK} strokeWidth={3} /></g>
              : k === 2 ? <path d={`M ${x} ${y + 30} L ${x + 80} ${y + 80} L ${x + 20} ${y + 90} L ${x + 30} ${y + 170} L ${x} ${y + 120} L ${x - 30} ${y + 170} L ${x - 20} ${y + 90} L ${x - 80} ${y + 80} Z`} fill={DARK} {...s} strokeWidth={4} />
              : <g><path d={`M ${x} ${y + 30} Q ${x + 40} ${y + 80} ${x} ${y + 150} Q ${x - 40} ${y + 80} ${x} ${y + 30} Z M ${x} ${y + 150} l -24 30 l 48 0 Z`} fill="#E8553A" {...s} strokeWidth={4} /><circle cx={x} cy={y + 60} r={6} fill={INK} /></g>}
            {k !== 2 && <path d={`M ${x} ${y + 180} q ${10 * Math.sin(t * 4 + k)} 20 0 40`} fill="none" stroke={INK} strokeWidth={3} />}
          </g>))}
      </g>
    ) },
  "parade-float": { d: "festival flower float (xe hoa) on hidden wheels: a skirt of flowers, a giant lotus and a phoenix of blossoms on top, ribbons fluttering", r: "",
    g: { w: 800, h: 560 },
    b: (t, v) => {
      const fl = pick(v, [PEACH, MAI, "#E8463C"]), fl2 = pick(v, [MAI, PEACH, WHITE], 1);
      return (
        <g>
          {rep([-280, 280], (x) => <g><circle cx={x} cy={-40} r={40} fill={DARK} stroke={INK} strokeWidth={6} /><circle cx={x} cy={-40} r={14} fill={METAL} stroke={INK} strokeWidth={3} /></g>)}
          {Shape("M -390 -60 L 390 -60 L 370 -200 L -370 -200 Z", LEAF_D, { shade: "M -390 -60 L 390 -60 L 384 -100 L -384 -100 Z" })}
          {rep(range(15), (i) => flower5(-350 + i * 50, -100 - (i % 2) * 30, 24, i % 3 ? fl : fl2, GOLD))}
          {rep(range(14), (i) => flower5(-325 + i * 50, -160 - (i % 2) * 14, 20, i % 2 ? fl2 : WHITE, GOLD))}
          {/* lotus */}
          {rep([-60, -30, 0, 30, 60], (a, i) => <ellipse cx={0} cy={-330} rx={42} ry={110} fill={i % 2 ? lt(PEACH, 0.3) : PEACH} {...s} strokeWidth={5} transform={`rotate(${a} 0 -220)`} />)}
          <ellipse cx={0} cy={-230} rx={150} ry={34} fill={LEAF} {...s} strokeWidth={5} />
          <path d="M -40 -420 Q 0 -460 40 -420 L 30 -400 L -30 -400 Z" fill={YELLOW} stroke={INK} strokeWidth={4} />
          {/* blossom phoenix */}
          <g transform={`translate(260 -320) rotate(${sway(t, 2)})`}>
            {rep(range(5), (i) => <path d={`M 0 0 Q ${-60 - i * 10} ${-60 - i * 20} ${-30 - i * 30} ${-140 + i * 10}`} fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />)}
            {rep(range(5), (i) => <path d={`M 0 0 Q ${-60 - i * 10} ${-60 - i * 20} ${-30 - i * 30} ${-140 + i * 10}`} fill="none" stroke={i % 2 ? fl : fl2} strokeWidth={12} strokeLinecap="round" />)}
            <ellipse cx={20} cy={20} rx={50} ry={34} fill={RED} {...s} strokeWidth={5} />
            <path d="M 50 0 Q 70 -60 50 -90 Q 90 -80 80 -40" fill={RED} {...s} strokeWidth={5} />
            <path d="M 58 -90 l 22 6 l -18 10 Z" fill={YELLOW} stroke={INK} strokeWidth={3} />
          </g>
          {rep([-360, -200], (x, i) => <path d={`M ${x} -200 q ${16 * Math.sin(t * 3 + i)} 40 ${-10} 90 q ${-16 * Math.sin(t * 3 + i + 1)} 40 ${6} 80`} fill="none" stroke={pick(i, ["#2F7FD0", YELLOW])} strokeWidth={10} strokeLinecap="round" />)}
        </g>
      );
    } },
  "jack-o-lanterns": { d: "Halloween jack-o'-lanterns: three carved pumpkins of different sizes on a straw bale, candlelit faces flickering", r: "",
    g: { w: 400, h: 300 },
    b: (t, _v, night) => {
      const f = 0.75 + 0.25 * Math.sin(t * 9) * Math.sin(t * 5.3);
      const lit = night ? 0.9 * f + 0.3 : 0.4;
      return (
        <g>
          {Box(-190, -100, 380, 100, STRAW_C, { rx: 14 })}
          {rep(range(8), (i) => <path d={`M ${-180 + i * 48} -96 l 10 90`} stroke={dk(STRAW_C, 0.35)} strokeWidth={3} />)}
          <path d="M -190 -50 L 190 -50" stroke="#8E5B32" strokeWidth={6} />
          {pumpkin(-100, -100, 70, lit, 0)}{pumpkin(100, -100, 56, lit, 1)}{pumpkin(10, 0, 50, lit, 1)}
        </g>
      );
    } },
  // ── life events ──────────────────────────────────────────────────────────────────────────────────────────────────────────
  "grad-photo-wall": { d: "graduation photo backdrop: a navy board with a gold mortarboard, diploma scroll, laurel and 'CONGRATULATIONS GRADUATES', balloons at the sides", r: "bg_furniture",
    g: { w: 660, h: 620 },
    b: (t, v) => {
      const bc = pick(v, [NAVY_C, "#7A1E2A", "#1E5A3A"]);
      return (
        <g>
          {rep([-250, 250], (x) => <g>{Rod(x, 0, x, -560, METAL, 12)}{Box(x - 50, -16, 100, 16, METAL_D, { rx: 4, sw: 4 })}</g>)}
          {Box(-270, -580, 540, 440, bc, { flat: true })}
          <rect x={-250} y={-560} width={500} height={400} fill="none" stroke={GOLD} strokeWidth={4} />
          <text x={0} y={-500} textAnchor="middle" fontFamily="serif" fontWeight={800} fontSize={44} fill={GOLD} letterSpacing={2}>CONGRATULATIONS</text>
          <text x={0} y={-200} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={36} fill={WHITE} letterSpacing={6}>GRADUATES</text>
          <path d="M -110 -380 L 0 -430 L 110 -380 L 0 -330 Z" fill={DARK} {...s} strokeWidth={5} />
          <path d="M -60 -360 L -60 -310 Q 0 -280 60 -310 L 60 -360" fill={DARK} {...s} strokeWidth={5} />
          <path d={`M 0 -380 L 80 -372 L ${84 + sway(t, 3)} -320`} fill="none" stroke={GOLD} strokeWidth={5} />
          <circle cx={84} cy={-316} r={8} fill={GOLD} stroke={INK} strokeWidth={2} />
          {rep([-1, 1], (k) => <g>{rep(range(6), (i) => <ellipse cx={k * (150 - i * 6)} cy={-430 + i * 34} rx={10} ry={20} fill={GOLD} stroke={INK} strokeWidth={2.5} transform={`rotate(${k * (20 + i * 12)} ${k * (150 - i * 6)} ${-430 + i * 34})`} />)}</g>)}
          <g transform="translate(-50 -258) rotate(-8)"><rect x={-60} y={-14} width={120} height={28} rx={14} fill={CREAM} stroke={INK} strokeWidth={4} /><path d="M -10 -14 L -10 14" stroke={RED} strokeWidth={8} /></g>
          {rep([[-1, 0], [1, 1]] as const, ([k, i]) => <g>{balloon(k * 300, -560 + 8 * Math.sin(t * 1.5 + i), 40, GOLD, k * 260, -300, t, i)}{balloon(k * 330, -460 + 8 * Math.sin(t * 1.3 + i + 1), 36, i ? WHITE : bc, k * 260, -300, t, i + 2)}</g>)}
        </g>
      );
    } },
  "memorial-table": { d: "simple memorial altar table with a white cloth: framed portrait with a black ribbon, incense bowl with smoke, two candles, white chrysanthemums and a fruit plate (bàn thờ tang lễ)", r: "beside",
    g: { w: 480, h: 540 },
    b: (t) => (
      <g>
        {Box(-220, -220, 440, 24, WOOD_D, { sw: 5 })}
        {Shape("M -230 -200 L 230 -200 L 220 0 L -220 0 Z", WHITE, { shade: "M 150 -200 L 230 -200 L 220 0 L 140 0 Z" })}
        {rep([-150, -50, 50, 150], (x) => <path d={`M ${x} -190 Q ${x + 8} -100 ${x + 4} -6`} fill="none" stroke={dk(WHITE, 0.15)} strokeWidth={3} />)}
        {/* portrait */}
        <path d="M -40 -220 L -60 -270 M 40 -220 L 60 -270" stroke={INK} strokeWidth={6} />
        {Box(-80, -470, 160, 210, WOOD_D, { sw: 6 })}
        <rect x={-64} y={-454} width={128} height={178} fill="#D9D4C8" stroke={INK} strokeWidth={3} />
        <path d="M -50 -276 Q -48 -336 0 -340 Q 48 -336 50 -276 Z" fill="#6A6F76" />
        <ellipse cx={0} cy={-376} rx={30} ry={38} fill="#A8A29A" />
        <path d="M -30 -392 Q -30 -420 0 -418 Q 30 -420 30 -392 Q 16 -406 0 -406 Q -16 -406 -30 -392 Z" fill="#6A6F76" />
        <path d="M 40 -470 L 80 -430 L 80 -410 L 30 -470 Z" fill={INK} />
        <path d="M 0 -470 q -14 -24 -30 -8 q 16 14 30 8 q 14 -24 30 -8 q -16 14 -30 8 Z" fill={INK} />
        {/* vases of white chrysanthemums */}
        {rep([-170, 170], (x) => <g>
          {rep([[-26, -330], [0, -350], [26, -332], [-12, -300], [14, -302]] as const, ([dx, dy], i) => <g>
            <path d={`M ${x} -270 L ${x + dx} ${dy}`} stroke={LEAF_D} strokeWidth={4} />
            {rep(range(10), (k) => { const a = (k / 10) * Math.PI * 2; return <ellipse cx={x + dx + Math.cos(a) * 12} cy={dy + Math.sin(a) * 12} rx={10} ry={4} fill={i % 2 ? "#F4F1EA" : WHITE} stroke={INK} strokeWidth={1.5} transform={`rotate(${(a * 180) / Math.PI} ${x + dx + Math.cos(a) * 12} ${dy + Math.sin(a) * 12})`} />; })}
            <circle cx={x + dx} cy={dy} r={6} fill="#F2D36A" stroke={INK} strokeWidth={2} /></g>)}
          {Shape(`M ${x - 24} -220 L ${x + 24} -220 L ${x + 18} -270 Q ${x + 30} -290 ${x + 14} -300 L ${x - 14} -300 Q ${x - 30} -290 ${x - 18} -270 Z`, "#E9E2CC", { sw: 5 })}
        </g>)}
        {/* candles */}
        {rep([-110, 110], (x, i) => { const f = 1 + 0.12 * Math.sin(t * 11 + i * 3);
          return <g>{Glow(x, -290, 50, "#FFD27A", 0.8)}<rect x={x - 9} y={-280} width={18} height={60} rx={3} fill={WHITE} stroke={INK} strokeWidth={4} />
            <path d={`M ${x} ${-280 - 26 * f} Q ${x + 9} -288 ${x} -282 Q ${x - 9} -288 ${x} ${-280 - 26 * f} Z`} fill="#FFB02E" stroke={INK} strokeWidth={2.5} /></g>; })}
        {/* incense bowl + fruit */}
        {Shape("M -40 -220 Q -44 -256 -36 -256 L 36 -256 Q 44 -256 40 -220 Z", "#C8A060", { sw: 5 })}
        {rep([-10, 0, 10], (x) => <path d={`M ${x} -256 L ${x * 1.6} -300`} stroke={RED_D} strokeWidth={3} />)}
        <g opacity={0.6}>{rep([0, 1], (i) => <path d={`M ${i * 8 - 4} -300 q ${14 * Math.sin(t * 1.3 + i * 2)} -36 0 -72 q ${-14 * Math.sin(t * 1.1 + i)} -36 ${8 * Math.sin(t + i)} -76`} fill="none" stroke="#DADADA" strokeWidth={4} strokeLinecap="round" />)}</g>
      </g>
    ) },
  "funeral-wreath": { d: "funeral wreath (vòng hoa tang) of white and yellow chrysanthemums on a tripod easel with a black-edged ribbon banner", r: "",
    g: { w: 320, h: 620 },
    b: (_t, v) => {
      const cy = -400, n = 22, c2 = pick(v, ["#F2D36A", "#E9E2CC", "#C8B0D8"]);
      return (
        <g>
          {Rod(-80, 0, 0, -560, WOOD_D, 10)}{Rod(80, 0, 0, -560, WOOD_D, 10)}{Rod(0, -20, 0, -560, WOOD_D, 10)}
          {rep(range(n), (i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a) * 110, y = cy + Math.sin(a) * 120;
            return <g><circle cx={x} cy={y} r={30} fill={i % 3 === 1 ? c2 : WHITE} stroke={INK} strokeWidth={3.5} />
              {rep(range(6), (k) => { const b = (k / 6) * Math.PI * 2; return <path d={`M ${x} ${y} l ${Math.cos(b) * 22} ${Math.sin(b) * 22}`} stroke={dk(i % 3 === 1 ? c2 : WHITE, 0.25)} strokeWidth={2.5} />; })}
              <circle cx={x} cy={y} r={7} fill="#F2D36A" stroke={INK} strokeWidth={2} /></g>; })}
          {rep(range(8), (i) => { const a = ((i + 0.5) / 8) * Math.PI * 2; return <ellipse cx={Math.cos(a) * 146} cy={cy + Math.sin(a) * 156} rx={12} ry={24} fill={LEAF_D} stroke={INK} strokeWidth={2.5} transform={`rotate(${(a * 180) / Math.PI + 90} ${Math.cos(a) * 146} ${cy + Math.sin(a) * 156})`} />; })}
          {Shape(`M -40 ${cy - 80} L 40 ${cy - 80} L 40 ${cy + 120} L 0 ${cy + 100} L -40 ${cy + 120} Z`, WHITE, { sw: 5 })}
          <path d={`M -32 ${cy - 72} L -32 ${cy + 104} M 32 ${cy - 72} L 32 ${cy + 104}`} stroke={INK} strokeWidth={5} />
          {rep(range(4), (i) => <path d={`M -14 ${cy - 56 + i * 40} q 14 -6 28 0 M -10 ${cy - 44 + i * 40} q 8 6 20 -2`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
        </g>
      );
    } },
};

