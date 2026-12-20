/** batch 35 (2026-12-13): Vietnamese folk-tale set pieces with a magical touch — the star-fruit tree and its giant bird,
 *  Tấm's persimmon with the one golden fruit, the hundred-knot bamboo, Cuội's banyan on the moon, the golden turtle and
 *  Tháp Rùa, Gióng's burning bamboo, Sơn Tinh's ridge and Thủy Tinh's wave, trầu cau, An Tiêm's melon islet, Thạch Sanh's
 *  hut / python cave / eagle crag / endless rice pot, Bụt's cloud, the moon rabbit, a proclamation board, heaven's gate,
 *  the carp falls and Hòn Vọng Phu. Things glow at night where it fits. Drawn with mat.tsx. */
import React from "react";
import { BAMBOO, BAMBOO_D, CREAM, Flame, Fronds, GOLD, INK, LEAF, LEAF_D, PAPER, PINK, type PropDef, RED, RED_D, STONE, STONE_D, STONE_L, STRAW, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, Blobs, rep, range, s, thin } from "./kit";
import { Glint, Glow, Rod, Shape, Tuft, dk, lt, pick } from "./mat";

const SAND = "#E6CF96", MOON = "#F6E7A8", SEA = "#4F94C0", FOAM = "#EAF6FA", LIME = "#E4E2D8", PURPLE_L = "#B9A4D8";
/** an outlined stroke (rope, branch, vine): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** a puffy cloud: n bumps on top of a baseline at y, from cx - w/2 to cx + w/2 */
const cloudPath = (cx: number, y: number, w: number, n = 5, hb = 1) => {
  const x0 = cx - w / 2, step = w / n;
  let d = `M ${x0} ${y}`;
  for (let i = 0; i < n; i++) {
    const r = step * 0.62 * hb * (i === 0 || i === n - 1 ? 0.8 : 1 + 0.25 * Math.sin(i * 2.1));
    d += ` A ${step / 2} ${r} 0 0 1 ${x0 + step * (i + 1)} ${y}`;
  }
  return d + ` Q ${cx} ${y + step * 0.55} ${x0} ${y} Z`;
};
const Cloud = (cx: number, y: number, w: number, c = WHITE, n = 5, hb = 1) =>
  Shape(cloudPath(cx, y, w, n, hb), c, { hi: `M ${cx - w * 0.3} ${y - w * 0.06} Q ${cx - w * 0.1} ${y - w * 0.16} ${cx + w * 0.08} ${y - w * 0.09}`, sw: 6 });
/** a twinkling four-point sparkle */
const Sparkle = (t: number, x: number, y: number, k = 1, c = "#FFF3B0", ph = 0) => {
  const a = k * (0.7 + 0.3 * Math.sin(t * 4 + ph));
  return <path d={`M ${x} ${y - 22 * a} Q ${x + 4 * a} ${y - 4 * a} ${x + 22 * a} ${y} Q ${x + 4 * a} ${y + 4 * a} ${x} ${y + 22 * a} Q ${x - 4 * a} ${y + 4 * a} ${x - 22 * a} ${y} Q ${x - 4 * a} ${y - 4 * a} ${x} ${y - 22 * a} Z`} fill={c} stroke={INK} strokeWidth={2.5} />;
};
/** a rugged rock lump between x0..x1 rising h */
const Rock = (x0: number, x1: number, h: number, c: string, y = 0) => {
  const w = x1 - x0;
  return Shape(`M ${x0} ${y} Q ${x0 - 6} ${y - h * 0.6} ${x0 + w * 0.2} ${y - h * 0.9} Q ${x0 + w * 0.45} ${y - h * 1.08} ${x0 + w * 0.7} ${y - h * 0.86} Q ${x1 + 4} ${y - h * 0.6} ${x1} ${y} Z`, c,
    { shade: `M ${x0 + w * 0.55} ${y} Q ${x1 - 4} ${y - h * 0.4} ${x0 + w * 0.7} ${y - h * 0.8} Q ${x1 + 2} ${y - h * 0.55} ${x1} ${y} Z`, hi: `M ${x0 + w * 0.18} ${y - h * 0.7} Q ${x0 + w * 0.3} ${y - h * 0.9} ${x0 + w * 0.48} ${y - h * 0.92}` });
};
/** a banyan: thick flared trunk at x, crown blobs, hanging aerial roots */
const Banyan = (t: number, x: number, k: number, crown: string) => {
  const sw = Math.sin(t * 0.9) * 4;
  return (
    <g>
      {Shape(`M ${x - 110 * k} 0 Q ${x - 60 * k} ${-30 * k} ${x - 54 * k} ${-200 * k} Q ${x - 70 * k} ${-380 * k} ${x - 160 * k} ${-470 * k} L ${x - 120 * k} ${-500 * k} Q ${x - 30 * k} ${-430 * k} ${x} ${-400 * k} Q ${x + 40 * k} ${-460 * k} ${x + 140 * k} ${-500 * k} L ${x + 170 * k} ${-460 * k} Q ${x + 70 * k} ${-380 * k} ${x + 56 * k} ${-200 * k} Q ${x + 60 * k} ${-30 * k} ${x + 120 * k} 0 Z`, WOOD,
        { shade: `M ${x + 10 * k} 0 L ${x + 120 * k} 0 Q ${x + 60 * k} ${-30 * k} ${x + 56 * k} ${-200 * k} Q ${x + 50 * k} ${-320 * k} ${x + 80 * k} ${-410 * k} Q ${x + 20 * k} ${-300 * k} ${x + 10 * k} 0 Z`, hi: `M ${x - 30 * k} ${-60 * k} Q ${x - 34 * k} ${-200 * k} ${x - 50 * k} ${-330 * k}` })}
      {rep([-0.5, 0, 0.45], (u, i) => <path d={`M ${x + u * 80 * k} ${-60 * k} q ${-10 * k} ${-60 * k} 0 ${-150 * k}`} {...thin} strokeWidth={4} stroke={WOOD_D} key={i} />)}
      {Blobs([[x - 230 * k, -560 * k, 120 * k], [x - 90 * k, -640 * k, 150 * k], [x + 90 * k, -630 * k, 150 * k], [x + 240 * k, -560 * k, 120 * k], [x, -760 * k, 130 * k], [x - 160 * k, -470 * k, 90 * k], [x + 170 * k, -470 * k, 90 * k]], crown, dk(crown, 0.15))}
      {rep([-250, -190, -120, 130, 200, 260], (dx, i) => <path d={`M ${x + dx * k} ${-450 * k} Q ${x + dx * k + sw * (i % 2 ? 1 : -1)} ${-300 * k} ${x + dx * k + sw} ${(-170 - (i % 3) * 60) * k}`} fill="none" stroke={WOOD_D} strokeWidth={5} strokeLinecap="round" key={i} />)}
    </g>
  );
};
/** a small yellow star fruit hanging at (x, y) */
const StarFruit = (x: number, y: number, k = 1) => (
  <g>
    <path d={`M ${x} ${y - 34 * k} L ${x} ${y - 24 * k}`} stroke={INK} strokeWidth={3} />
    {Shape(`M ${x} ${y - 26 * k} Q ${x + 24 * k} ${y - 20 * k} ${x + 16 * k} ${y + 18 * k} Q ${x} ${y + 30 * k} ${x - 16 * k} ${y + 18 * k} Q ${x - 24 * k} ${y - 20 * k} ${x} ${y - 26 * k} Z`, YELLOW, { sw: 4 })}
    <path d={`M ${x} ${y - 24 * k} Q ${x + 4 * k} ${y} ${x} ${y + 26 * k}`} {...thin} strokeWidth={2.5} />
  </g>
);
/** a lotus flower (open), centred at (x, y) base, width w */
const Lotus = (x: number, y: number, w: number, c = PINK) => {
  const k = w / 200;
  return (
    <g>
      {rep([-1, 1], (d) => Shape(`M ${x} ${y} Q ${x + d * 120 * k} ${y - 10 * k} ${x + d * 110 * k} ${y - 70 * k} Q ${x + d * 60 * k} ${y - 40 * k} ${x} ${y} Z`, lt(c, 0.15), { sw: 5 }))}
      {rep([-1, 1], (d) => Shape(`M ${x} ${y} Q ${x + d * 80 * k} ${y - 30 * k} ${x + d * 56 * k} ${y - 110 * k} Q ${x + d * 20 * k} ${y - 70 * k} ${x} ${y} Z`, c, { sw: 5 }))}
      {Shape(`M ${x} ${y} Q ${x - 36 * k} ${y - 70 * k} ${x} ${y - 130 * k} Q ${x + 36 * k} ${y - 70 * k} ${x} ${y} Z`, dk(c, 0.06), { sw: 5, hi: `M ${x - 6 * k} ${y - 40 * k} Q ${x - 14 * k} ${y - 80 * k} ${x} ${y - 112 * k}` })}
    </g>
  );
};
/** a curly tiled roof between x0..x1 with eave at y, height h */
const Eave = (x0: number, x1: number, y: number, h: number, c: string) => {
  const cx = (x0 + x1) / 2, half = (x1 - x0) / 2;
  return (
    <g>
      {Shape(`M ${x0 - 24} ${y - 30} Q ${x0} ${y + 6} ${x0 + 50} ${y} L ${x1 - 50} ${y} Q ${x1} ${y + 6} ${x1 + 24} ${y - 30} Q ${x1 - 24} ${y - h * 0.5} ${cx + half * 0.6} ${y - h} L ${cx - half * 0.6} ${y - h} Q ${x0 + 24} ${y - h * 0.5} ${x0 - 24} ${y - 30} Z`, c,
        { shade: `M ${x0 + 40} ${y} L ${x1 - 40} ${y} L ${x1 - 32} ${y - 14} L ${x0 + 32} ${y - 14} Z` })}
      <rect x={cx - half * 0.66} y={y - h - 12} width={half * 1.32} height={16} rx={6} fill={dk(c, 0.25)} {...s} strokeWidth={5} />
      {rep([-1, 1], (k) => Stroke(`M ${cx + k * half * 0.64} ${y - h - 4} q ${k * 18} -2 ${k * 20} -24`, dk(c, 0.25), 6, 6))}
    </g>
  );
};
/** gentle wavy water strip from x0..x1 around y */
const Ripples = (t: number, x0: number, x1: number, y: number, n = 3) => (
  <g>{rep(range(n), (i) => {
    const x = x0 + ((i + 0.5) / n) * (x1 - x0) + 14 * Math.sin(t * 1.2 + i * 2);
    return <path d={`M ${x - 40} ${y - i % 2 * 10} q 20 -10 40 0 q 20 10 40 0`} fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.9} />;
  })}</g>
);

export const EXTRA35: Record<string, PropDef> = {
  // ── magic trees ────────────────────────────────────────────────────────────
  "khe-tree-giant-bird": { d: "big star-fruit tree heavy with yellow fruit and the giant golden bird perched on top, wings flapping (cây khế, ăn một quả trả cục vàng)", r: "",
    g: { w: 800, h: 1080, cover: true },
    b: (t, v, night) => {
      const flap = -12 + 14 * Math.sin(t * 3.2), bird = pick(v, [GOLD, "#E0703A", "#3FA59A"]);
      return (
        <g>
          {Shape("M -70 0 Q -40 -40 -40 -260 Q -46 -380 -120 -470 L -80 -500 Q -20 -430 0 -380 Q 30 -450 110 -500 L 140 -466 Q 50 -380 44 -260 Q 44 -40 80 0 Z", WOOD,
            { shade: "M 10 0 L 80 0 Q 44 -40 44 -260 Q 46 -330 70 -400 Q 20 -300 10 0 Z", hi: "M -16 -60 Q -20 -200 -30 -320" })}
          {Blobs([[-250, -560, 130], [-90, -660, 160], [100, -650, 160], [260, -560, 130], [0, -820, 150], [-200, -760, 110], [200, -770, 110]], LEAF, LEAF_D)}
          {rep([[-280, -500], [-200, -600], [-120, -540], [-60, -700], [30, -580], [110, -720], [190, -560], [280, -520], [-260, -700], [240, -690], [-10, -880], [130, -500]] as const,
            ([x, y], i) => <g key={i} transform={`rotate(${3 * Math.sin(t * 1.4 + i)} ${x} ${y - 30})`}>{StarFruit(x, y, 1)}</g>)}
          {night && Glow(150, -880, 160, "#FFD24A", 0.9)}
          <g transform="translate(150 -860)">
            {rep([[RED, 40], [bird, 70], ["#3FA59A", 100]] as const, ([c, dy], i) => Stroke(`M 50 -10 Q 150 ${dy - 30} ${230 - i * 20} ${dy + 40 + 6 * Math.sin(t * 2 + i)}`, c, 14, 7))}
            {Shape("M -70 0 Q -60 -66 10 -64 Q 74 -56 74 -4 Q 44 40 -20 36 Q -72 30 -70 0 Z", bird, { hi: "M -50 -20 Q -36 -50 0 -54" })}
            <g transform={`rotate(${flap} 0 -40)`}>
              {Shape("M -10 -44 Q 50 -150 170 -150 Q 120 -70 40 -14 Z", lt(bird, 0.2), { sw: 6 })}
              {rep([0, 1, 2], (i) => <path d={`M ${20 + i * 30} ${-40 - i * 20} L ${70 + i * 30} ${-110 - i * 10}`} {...thin} strokeWidth={3} key={i} />)}
            </g>
            {Stroke("M -46 -36 Q -84 -80 -72 -126", bird, 20, 7)}
            <circle cx={-72} cy={-140} r={28} fill={bird} {...s} strokeWidth={6} />
            {Shape("M -96 -146 L -132 -134 L -96 -128 Z", YELLOW, { sw: 4 })}
            {rep([0, 1, 2], (i) => Stroke(`M ${-70 + i * 8} -166 q ${4 + i * 6} -26 ${18 + i * 8} -30`, RED, 5, 4))}
            <circle cx={-80} cy={-144} r={5} fill={INK} />
            <path d="M -20 34 L -24 56 M 20 30 L 24 56" {...thin} strokeWidth={5} />
          </g>
        </g>
      );
    } },
  "thi-tree-golden-fruit": { d: "old persimmon tree (cây thị) with one glowing golden fruit hanging low — the fruit Tấm hides in", r: "",
    g: { w: 680, h: 900, cover: true },
    b: (t, v, night) => {
      const sw = 6 * Math.sin(t * 1.3), fx = 120 + sw, fy = -440;
      return (
        <g>
          {Shape("M -80 0 Q -30 -30 -40 -200 Q -60 -330 -150 -420 L -110 -450 Q -30 -380 0 -330 Q 20 -400 90 -470 L 130 -440 Q 50 -360 46 -220 Q 40 -40 90 0 Z", WOOD_D,
            { hi: "M -14 -60 Q -20 -180 -40 -300" })}
          {rep([[-40, -150], [10, -260]] as const, ([x, y], i) => <ellipse cx={x} cy={y} rx={12} ry={18} fill={dk(WOOD_D, 0.3)} stroke={INK} strokeWidth={3} key={i} />)}
          {Blobs([[-220, -540, 120], [-80, -640, 150], [90, -640, 150], [230, -540, 120], [0, -790, 130], [-170, -720, 100], [180, -730, 100]], pick(v, ["#3F7E3A", "#4C8A40", "#356F3A"]), "#2F6430")}
          {rep([[-240, -560], [-60, -700], [220, -600], [60, -820]] as const, ([x, y], i) => <circle cx={x} cy={y} r={14} fill="#9CB64A" stroke={INK} strokeWidth={3} key={i} />)}
          <path d={`M 120 -500 Q ${121 + sw * 0.5} -470 ${fx} ${fy - 34}`} {...thin} strokeWidth={4} />
          {Glow(fx, fy, night ? 170 : 90, "#FFC93C", night ? 1.4 : 0.7)}
          {Shape(`M ${fx} ${fy - 36} Q ${fx + 44} ${fy - 34} ${fx + 40} ${fy + 4} Q ${fx + 34} ${fy + 38} ${fx} ${fy + 38} Q ${fx - 34} ${fy + 38} ${fx - 40} ${fy + 4} Q ${fx - 44} ${fy - 34} ${fx} ${fy - 36} Z`, "#F2B21E",
            { hi: `M ${fx - 22} ${fy - 14} Q ${fx - 14} ${fy - 28} ${fx + 2} ${fy - 28}` })}
          {Shape(`M ${fx - 22} ${fy - 34} L ${fx} ${fy - 48} L ${fx + 22} ${fy - 34} L ${fx} ${fy - 26} Z`, LEAF_D, { sw: 4 })}
          {Sparkle(t, fx + 52, fy - 46, 0.9)}{Sparkle(t, fx - 50, fy + 20, 0.7, "#FFF3B0", 2)}
          {Tuft(-120, 1)}{Tuft(130, 0.9)}
        </g>
      );
    } },
  "hundred-knot-bamboo": { d: "the magic hundred-knot bamboo (cây tre trăm đốt): one very tall swaying culm whose knots shine gold, sparkles around it", r: "",
    g: { w: 380, h: 1240 },
    b: (t, v, night) => {
      const n = 24, a = 40 * Math.sin(t * 0.8);
      const P = (u: number) => [a * u * u + 30 * Math.sin(u * 3), -u * 1180] as const;
      return (
        <g>
          {night && Glow(P(0.6)[0], P(0.6)[1], 360, "#FFE07A", 0.7)}
          {rep(range(n), (i) => { const [x0, y0] = P(i / n), [x1, y1] = P((i + 1) / n); return <g key={i}>{Rod(x0, y0, x1, y1, i % 2 ? BAMBOO : lt(BAMBOO, 0.08), 34 - i * 0.6)}</g>; })}
          {rep(range(n), (i) => { const [x, y] = P((i + 1) / n), on = night || (Math.floor(t * 3) + i) % 4 === 0;
            return <ellipse cx={x} cy={y} rx={23 - i * 0.4} ry={7} fill={on ? "#FFE24A" : BAMBOO_D} stroke={INK} strokeWidth={4} key={i} />; })}
          {rep([5, 9, 13, 17, 21], (i, j) => { const [x, y] = P(i / n), d = j % 2 ? 1 : -1;
            return <g key={i}>{rep([0, 1, 2], (q) => Shape(`M ${x} ${y} Q ${x + d * 50} ${y - 30 - q * 14} ${x + d * (110 - q * 10)} ${y - 6 + q * 26} Q ${x + d * 50} ${y + 2 + q * 6} ${x} ${y} Z`, LEAF, { sw: 4 }))}</g>; })}
          {rep([[-120, -300], [120, -560], [-110, -820], [100, -1000], [-60, -1150]] as const, ([x, y], i) => Sparkle(t, x, y, 0.9, "#FFF3B0", i * 1.3))}
          {Tuft(-50, 1)}{Tuft(56, 1.1)}
        </g>
      );
    } },
  "cuoi-moon-banyan": { d: "Chú Cuội's banyan on the moon: a great glowing full moon with a banyan tree standing on its rocky ground (cây đa chú Cuội)", r: "",
    g: { w: 760, h: 900, cover: true },
    b: (t, v, night) => (
      <g>
        {Glow(0, -480, 460, "#FFF0A0", night ? 1.4 : 0.6)}
        <circle cx={0} cy={-480} r={360} fill={MOON} {...s} />
        {rep([[-220, -620, 40], [210, -330, 54], [-180, -260, 30], [250, -640, 28]] as const, ([x, y, r], i) => <circle cx={x} cy={y} r={r} fill={dk(MOON, 0.08)} stroke={dk(MOON, 0.3)} strokeWidth={4} key={i} />)}
        {Shape("M -380 0 Q -360 -110 -220 -130 Q -100 -150 0 -120 Q 120 -160 240 -130 Q 370 -110 380 0 Z", "#D8CDA6", { shade: "M -380 0 L 380 0 Q 370 -40 300 -50 L -300 -50 Q -370 -40 -380 0 Z" })}
        <g transform="translate(0 -110)">{Banyan(t, 0, 0.72, "#6E9A58")}</g>
        {rep([[-300, -840], [320, -800], [-340, -400]] as const, ([x, y], i) => Sparkle(t, x, y, 0.8, "#FFF3B0", i * 2))}
      </g>
    ) },
  "betel-areca-lime-rock": { d: "the betel-and-areca legend (sự tích trầu cau): a tall areca palm wound with a heart-leaf betel vine, a pale limestone rock at its foot", r: "",
    g: { w: 560, h: 1060 },
    b: (t) => {
      const sw = 10 * Math.sin(t * 0.9);
      return (
        <g>
          {Rod(-10, -60, 10 + sw * 0.4, -880, "#9C9A80", 30)}
          {rep(range(16), (i) => <path d={`M ${-26 + (i / 16) * sw * 0.4} ${-110 - i * 48} l 36 2`} {...thin} strokeWidth={3} key={i} />)}
          <g transform={`translate(${10 + sw * 0.4} -880) rotate(${sw * 0.2})`}>
            {Fronds(0, 0, 230, [200, 165, 135, 110, 90, 70, 45, 15, -20], LEAF, 50)}
            {rep([-30, 0, 30], (x, i) => <circle cx={x} cy={40 + (i % 2) * 14} r={16} fill={i === 1 ? "#E8A83A" : "#8FB04A"} stroke={INK} strokeWidth={4} key={i} />)}
          </g>
          {Stroke(`M -20 -80 Q 40 -160 -24 -240 Q -60 -320 20 -400 Q 60 -480 -10 -560 Q -40 -620 ${10 + sw * 0.3} -700`, "#3E7A36", 6, 5)}
          {rep([[30, -150, 1], [-40, -260, -1], [40, -380, 1], [-30, -500, -1], [24, -620, 1]] as const, ([x, y, d], i) =>
            <g key={i}>{Shape(`M ${x} ${y} Q ${x + d * 30} ${y - 40} ${x + d * 54} ${y - 10} Q ${x + d * 60} ${y + 20} ${x + d * 30} ${y + 34} Q ${x + d * 8} ${y + 20} ${x} ${y} Z`, "#4E9A3E", { sw: 4 })}</g>)}
          {Shape("M -260 0 Q -270 -110 -190 -170 Q -120 -200 -60 -150 Q -30 -90 -20 0 Z", LIME, { hi: "M -230 -90 Q -210 -140 -170 -156", shade: "M -110 0 Q -60 -70 -70 -140 Q -30 -90 -20 0 Z" })}
          {Shape("M 30 0 Q 40 -60 110 -80 Q 190 -90 220 -30 L 230 0 Z", dk(LIME, 0.08), { hi: "M 70 -54 Q 110 -74 150 -74" })}
          {rep([[-180, -90], [-140, -60], [150, -40]] as const, ([x, y], i) => <path d={`M ${x} ${y} q 10 -6 20 0`} {...thin} strokeWidth={3} key={i} />)}
          {Tuft(-280, 0.9)}{Tuft(250, 1)}
        </g>
      );
    } },
  "giong-burning-bamboo": { d: "the bamboo grove set ablaze by Thánh Gióng's iron horse: culms scorched golden (tre đằng ngà) with flames at the tips and smoke", r: "",
    g: { w: 560, h: 900 },
    b: (t, v, night) => {
      const xs = [-190, -110, -30, 50, 130, 200], tops = [-700, -820, -760, -860, -740, -640];
      return (
        <g>
          {night && Glow(0, -700, 380, "#FF8A2B", 1.2)}
          {rep(xs, (x, i) => { const lean = (i - 2.5) * 22, h = tops[i]!; return <g key={i}>
            {rep(range(6), (j) => Rod(x + lean * (j / 6), (h * j) / 6, x + lean * ((j + 1) / 6), (h * (j + 1)) / 6, j > 3 ? "#E0A43A" : j > 1 ? "#D7B44A" : BAMBOO, 22 - j))}
            {rep(range(5), (j) => <ellipse cx={x + lean * ((j + 1) / 6)} cy={(h * (j + 1)) / 6} rx={14} ry={5} fill={BAMBOO_D} stroke={INK} strokeWidth={3} key={j} />)}
          </g>; })}
          {rep(xs, (x, i) => <Flame t={t + i * 0.37} x={x + (i - 2.5) * 22} y={tops[i]! + 30} k={0.55 + (i % 3) * 0.12} key={i} />)}
          {rep([-120, 60, 170], (x, i) => { const p = (t * 0.4 + i * 0.33) % 1; return <circle cx={x + 30 * Math.sin(t + i)} cy={-860 - p * 40} r={20 + p * 20} fill="#9A9490" opacity={0.5 * (1 - p)} key={i} />; })}
          {rep([[-80, -500], [90, -620], [-160, -380]] as const, ([x, y], i) => <circle cx={x + 10 * Math.sin(t * 2 + i)} cy={y - ((t * 60 + i * 50) % 120)} r={5} fill="#FFB03A" key={i} />)}
          {Shape("M -260 0 Q -200 -50 -100 -40 Q 0 -60 100 -40 Q 200 -50 260 0 Z", "#6E5A3A")}
        </g>
      );
    } },
  // ── lakes, waters, rocks ───────────────────────────────────────────────────
  "golden-turtle-sword-rock": { d: "the golden turtle (rùa vàng) rising beside a mossy lake rock with the returned sword held up in its mouth, ripples around", r: "",
    g: { w: 600, h: 560 },
    b: (t, v, night) => {
      const bob = 8 * Math.sin(t * 1.4);
      return (
        <g>
          <ellipse cx={0} cy={-30} rx={300} ry={40} fill={WATER} {...s} strokeWidth={6} />
          {Rock(-280, -90, 170, STONE, -30)}
          {Shape("M -270 -110 Q -220 -190 -150 -200 Q -110 -190 -100 -170 Q -170 -150 -270 -110 Z", "#6E9A48", { sw: 4 })}
          <g transform={`translate(80 ${bob})`}>
            {Shape("M -140 -40 Q -130 -170 10 -180 Q 140 -170 150 -40 Z", "#C99A2E", { hi: "M -100 -100 Q -60 -150 0 -160" })}
            {rep([[-60, -110], [10, -130], [80, -100], [-20, -70], [60, -60]] as const, ([x, y], i) => <path d={`M ${x - 26} ${y} l 14 -20 h 26 l 14 20 l -14 20 h -26 Z`} fill={lt(GOLD, 0.2)} stroke={INK} strokeWidth={3.5} key={i} />)}
            {Shape("M -130 -100 Q -170 -170 -150 -250 Q -120 -300 -80 -270 Q -60 -230 -80 -170 Q -90 -120 -100 -90 Z", "#B8A040", { hi: "M -146 -200 Q -140 -250 -120 -270" })}
            <circle cx={-110} cy={-262} r={7} fill={INK} />
            {night && Glow(-100, -380, 150, "#CFE8FF", 1.2)}
            <g transform="rotate(-70 -150 -240)">
              <rect x={-150} y={-250} width={250} height={18} rx={4} fill="#DDE4EA" {...s} strokeWidth={5} />
              <rect x={-196} y={-268} width={14} height={54} rx={4} fill={GOLD} {...s} strokeWidth={4} />
              <rect x={-250} y={-248} width={54} height={14} rx={5} fill={RED_D} {...s} strokeWidth={4} />
            </g>
            {Glint(-100, -420, 0.8)}
          </g>
          {Ripples(t, -200, 280, -22, 3)}
        </g>
      );
    } },
  "turtle-tower-islet": { d: "Tháp Rùa: the three-tier turtle tower with arched openings on a small grassy islet in Hoàn Kiếm lake, a tree beside it", r: "",
    g: { w: 620, h: 800 },
    b: (t, v, night) => {
      const lit = night ? "#FFD46A" : dk(STONE_L, 0.4);
      return (
        <g>
          <ellipse cx={0} cy={-26} rx={310} ry={36} fill={WATER} {...s} strokeWidth={6} />
          {Shape("M -250 -26 Q -230 -90 -120 -100 L 140 -100 Q 250 -90 260 -26 Z", "#6E9A48", { shade: "M -250 -26 L 260 -26 Q 250 -50 220 -56 L -220 -56 Z" })}
          {Shape("M 150 -100 Q 140 -200 170 -290 L 196 -286 Q 180 -200 190 -100 Z", WOOD)}
          {Blobs([[150, -360, 70], [220, -330, 60], [190, -430, 60]], LEAF, LEAF_D)}
          {rep([[-140, -100, 240, 170], [-104, -270, 168, 150], [-70, -420, 100, 130]] as const, ([x, y, w, h], i) => (
            <g key={i}>
              {Shape(`M ${x} ${y} L ${x} ${y - h} L ${x + w} ${y - h} L ${x + w} ${y} Z`, pick(v, [STONE_L, "#D9D0B8", "#E4D8BC"]), { shade: `M ${x + w * 0.8} ${y} L ${x + w * 0.8} ${y - h} L ${x + w} ${y - h} L ${x + w} ${y} Z` })}
              {rep(range(i === 2 ? 1 : 2), (j) => { const n = i === 2 ? 1 : 2, cx = x + (w / (n + 1)) * (j + 1);
                return <path d={`M ${cx - 22} ${y - 10} L ${cx - 22} ${y - h + 70} Q ${cx} ${y - h + 34} ${cx + 22} ${y - h + 70} L ${cx + 22} ${y - 10} Z`} fill={lit} stroke={INK} strokeWidth={5} key={j} />; })}
              <rect x={x - 16} y={y - h - 14} width={w + 32} height={18} rx={6} fill={dk(STONE_L, 0.25)} {...s} strokeWidth={5} />
            </g>
          ))}
          {Shape("M -60 -564 Q 0 -660 60 -564 Z", dk(STONE_L, 0.2), { sw: 5 })}
          <circle cx={0} cy={-640} r={12} fill={GOLD} {...s} strokeWidth={4} />
          {night && Glow(0, -330, 260, "#FFC75A", 0.8)}
          {Ripples(t, -280, 280, -14, 3)}
        </g>
      );
    } },
  "son-tinh-mountain-ridge": { d: "Sơn Tinh's rising mountain ridge: three green peaks with a palisade fort and a war banner on the summit, clouds around the shoulders", r: "",
    g: { w: 940, h: 1000, cover: true },
    b: (t) => (
      <g>
        {Shape("M -470 0 L -300 -460 L -200 -380 L -60 -620 L 30 -520 L 150 -780 L 300 -480 L 470 0 Z", "#4C7F48", { shade: "M 150 -780 L 300 -480 L 470 0 L 120 0 L 200 -400 Z", hi: "M -300 -440 L -250 -400 M -60 -600 L -20 -560" })}
        {Shape("M -470 0 L -380 -220 L -260 -160 L -140 -300 L 0 -180 L 120 -320 L 260 -200 L 380 -280 L 470 0 Z", "#6E9A58", { shade: "M -470 0 L 470 0 L 450 -50 L -450 -50 Z" })}
        {rep([[-330, -110], [-200, -60], [-60, -120], [80, -70], [220, -130], [340, -80], [-60, -420], [180, -560]] as const, ([x, y], i) =>
          <g key={i}>{Shape(`M ${x} ${y - 60} L ${x + 26} ${y} L ${x - 26} ${y} Z`, "#2F6430", { sw: 4 })}</g>)}
        {rep(range(7), (i) => <rect x={102 + i * 14} y={-830} width={12} height={58} fill={WOOD} stroke={INK} strokeWidth={3} key={i} />)}
        {Rod(150, -830, 150, -980, WOOD_D, 8)}
        <path d={`M 156 -976 Q 210 ${-968 + 8 * Math.sin(t * 4)} 250 ${-950 + 10 * Math.sin(t * 4 + 1)} Q 210 ${-930 + 8 * Math.sin(t * 4 + 2)} 156 -914 Z`} fill={YELLOW} {...s} strokeWidth={5} />
        <g transform={`translate(${10 * Math.sin(t * 0.4)} 0)`}>{Cloud(-220, -480, 260, WHITE, 4)}{Cloud(320, -560, 220, WHITE, 4)}</g>
      </g>
    ) },
  "thuy-tinh-storm-wave": { d: "Thủy Tinh's towering storm wave curling over, foam crest, fish and a crab soldier riding it (Sơn Tinh – Thủy Tinh)", r: "",
    g: { w: 900, h: 760, cover: true },
    b: (t) => {
      const dx = 14 * Math.sin(t * 1.5);
      return (
        <g>
          <g transform={`translate(${dx} 0)`}>
            {Shape("M -450 0 Q -420 -260 -180 -500 Q 40 -700 260 -640 Q 420 -590 400 -440 Q 360 -340 260 -380 Q 300 -460 230 -500 Q 120 -520 60 -400 Q 10 -260 40 0 Z", SEA,
              { shade: "M -100 0 Q -80 -200 20 -350 Q 0 -200 40 0 Z", hi: "M -380 -200 Q -280 -380 -150 -480" })}
            {Shape("M -300 -330 Q -180 -560 40 -640 Q 220 -700 340 -620 Q 400 -560 380 -470 Q 330 -560 220 -590 Q 60 -620 -60 -520 Q -180 -440 -300 -330 Z", FOAM, { sw: 5 })}
            {rep(range(6), (i) => <circle cx={-260 + i * 120 + (i > 3 ? -40 : 0)} cy={-400 - Math.sin(i * 0.7) * 220} r={18} fill={FOAM} stroke={INK} strokeWidth={4} key={i} />)}
          </g>
          {Shape("M 40 0 Q 120 -160 300 -140 Q 440 -120 450 0 Z", lt(SEA, 0.15), { hi: "M 140 -110 Q 220 -140 300 -130" })}
          {rep([[-200, -250, 20], [120, -230, -25]] as const, ([x, y, a], i) => (
            <g key={i} transform={`translate(${x} ${y + 12 * Math.sin(t * 2.4 + i * 2)}) rotate(${a})`}>
              {Shape("M -40 0 Q -10 -24 30 -6 L 50 -20 L 46 16 L 30 6 Q -10 22 -40 0 Z", i ? "#E8A83A" : "#C0C8D0", { sw: 5 })}
              <circle cx={-26} cy={-3} r={4} fill={INK} />
            </g>))}
          <g transform={`translate(260 ${-170 + 6 * Math.sin(t * 3)})`}>
            {Shape("M -50 0 Q -50 -50 0 -50 Q 50 -50 50 0 Q 0 16 -50 0 Z", RED, { hi: "M -30 -30 Q -10 -44 14 -42" })}
            {rep([-1, 1], (d) => Stroke(`M ${d * 40} -36 Q ${d * 70} -80 ${d * 50} -100`, RED, 10, 6))}
            {rep([-1, 1], (d) => <path d={`M ${d * 42} -100 l ${d * 18} -10 M ${d * 50} -100 l ${d * 6} -18`} {...thin} strokeWidth={5} key={d} />)}
            <circle cx={-14} cy={-56} r={6} fill={INK} /><circle cx={14} cy={-56} r={6} fill={INK} />
          </g>
        </g>
      );
    } },
  "an-tiem-melon-islet": { d: "Mai An Tiêm's watermelon islet (sự tích dưa hấu): a sandy island patch with sprawling melon vines, ripe melons (one cut open) and two black birds pecking seeds", r: "",
    g: { w: 880, h: 360 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-14} rx={440} ry={30} fill={WATER} {...s} strokeWidth={6} />
        {Shape("M -400 -14 Q -340 -110 -120 -120 Q 140 -130 330 -100 Q 410 -70 410 -14 Z", SAND, { shade: "M -400 -14 L 410 -14 Q 400 -40 360 -44 L -360 -44 Z" })}
        {Stroke("M -320 -70 Q -220 -120 -120 -80 Q -20 -50 80 -100 Q 180 -140 300 -80", "#3E7A36", 5, 4)}
        {rep([[-260, -96], [-150, -100], [-40, -70], [60, -96], [170, -120], [260, -90]] as const, ([x, y], i) =>
          <g key={i}>{Shape(`M ${x} ${y} q 26 -30 46 -6 q 4 24 -24 26 q -20 -2 -22 -20 Z`, LEAF, { sw: 4 })}</g>)}
        {rep([[-250, -60, 70], [-60, -54, 60], [140, -64, 76]] as const, ([x, y, r], i) => (
          <g key={i}>
            <ellipse cx={x} cy={y} rx={r} ry={r * 0.62} fill="#3E8A3C" {...s} strokeWidth={6} />
            {rep([-0.5, 0, 0.5], (u, j) => <path d={`M ${x + u * r * 1.2} ${y - r * 0.6} Q ${x + u * r * 1.5} ${y} ${x + u * r * 1.2} ${y + r * 0.6}`} fill="none" stroke="#25602A" strokeWidth={6} key={j} />)}
            <path d={`M ${x - r * 0.5} ${y - r * 0.3} q ${r * 0.3} ${-r * 0.2} ${r * 0.6} ${-r * 0.2}`} stroke="#8CC46A" strokeWidth={5} fill="none" strokeLinecap="round" />
          </g>
        ))}
        {Shape("M 260 -40 A 64 50 0 0 1 388 -40 Z", "#3E8A3C", { sw: 6 })}
        {Shape("M 270 -40 A 54 40 0 0 1 378 -40 Z", "#E8414A", { sw: 4 })}
        {rep([290, 312, 336, 358], (x, i) => <ellipse cx={x} cy={-60 - (i % 2) * 10} rx={3} ry={5} fill={INK} key={i} />)}
        {rep([[-140, 0], [40, 1.6]] as const, ([x, ph], i) => { const peck = Math.max(0, Math.sin(t * 5 + ph)) * 14; return (
          <g key={i} transform={`translate(${x} -100)`}>
            {Shape("M -30 0 Q -30 -36 6 -38 Q 34 -36 30 -10 L 50 -4 L 30 4 Q 0 12 -30 0 Z", "#2A2E35", { sw: 5 })}
            <g transform={`rotate(${peck} 10 -30)`}>
              <circle cx={-26} cy={-40} r={16} fill="#2A2E35" {...s} strokeWidth={5} />
              {Shape("M -40 -42 L -60 -34 L -40 -32 Z", "#E8A83A", { sw: 3 })}
              <circle cx={-30} cy={-44} r={3} fill={WHITE} />
            </g>
            <path d="M -6 8 L -10 22 M 10 8 L 12 22" {...thin} strokeWidth={4} />
          </g>); })}
      </g>
    ) },
  "vong-phu-mother-rock": { d: "Hòn Vọng Phu: a tall rock on a sea cliff shaped like a mother holding her child, gazing out to sea, waves breaking below", r: "",
    g: { w: 520, h: 820 },
    b: (t) => (
      <g>
        {Shape("M -260 0 L -240 -260 Q -160 -320 -40 -300 Q 120 -320 200 -270 L 260 0 Z", STONE_D, { shade: "M 100 0 L 260 0 L 200 -270 Q 160 -150 100 0 Z", hi: "M -220 -250 Q -150 -296 -60 -290" })}
        {Shape("M -110 -300 Q -130 -460 -90 -560 Q -110 -640 -60 -700 Q 0 -760 50 -700 Q 80 -640 50 -580 Q 100 -540 110 -440 Q 120 -360 90 -300 Z", STONE,
          { shade: "M 30 -300 Q 70 -400 60 -520 Q 110 -460 90 -300 Z", hi: "M -96 -420 Q -100 -500 -80 -560" })}
        {Shape("M 40 -560 Q 100 -580 110 -520 Q 110 -460 60 -450 Q 20 -480 40 -560 Z", lt(STONE, 0.12), { sw: 5 })}
        <path d="M -40 -660 Q -20 -670 0 -650 M -60 -500 Q 0 -470 50 -500" {...thin} strokeWidth={4} />
        {Tuft(-200, 0.8, "#6E9A48")}
        {rep([-1, 1], (d) => { const p = (t * 0.6 + (d > 0 ? 0.5 : 0)) % 1; return (
          <path d={`M ${d * 260 - d * 80 * p} ${-40 - p * 40} q ${d * -30} ${-30 - p * 30} ${d * -60} 0`} fill="none" stroke={FOAM} strokeWidth={10} strokeLinecap="round" opacity={1 - p} key={d} />); })}
        <path d="M -260 -30 q 40 -20 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 80 0 t 70 0 L 260 0 L -260 0 Z" fill={SEA} {...s} strokeWidth={5} />
      </g>
    ) },
  "carp-dragon-gate-falls": { d: "the carp leaping the Dragon Gate falls (cá chép vượt Vũ Môn): a waterfall between two rocks, a golden carp mid-leap turning into a dragon, mist sparkles", r: "",
    g: { w: 660, h: 840 },
    b: (t, v, night) => {
      const p = (t * 0.45) % 1, cy = -200 - Math.sin(p * Math.PI) * 420, cx = -120 + p * 220;
      return (
        <g>
          {Shape("M -140 -760 L 140 -760 L 150 -60 L -150 -60 Z", WATER, { hi: "M -100 -740 L -104 -100" })}
          {rep(range(5), (i) => { const x = -110 + i * 55, o = ((t * 260 + i * 70) % 600); return <path d={`M ${x} ${-740 + o} l 0 80`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" opacity={0.85} key={i} />; })}
          {Rock(-330, -110, 820, STONE_D)}
          {Rock(110, 330, 760, STONE)}
          {Shape("M -330 0 Q -300 -90 -150 -80 Q 0 -110 150 -80 Q 300 -90 330 0 Z", "#6FB0D4", { sw: 6 })}
          {rep([-120, -40, 40, 120], (x, i) => <circle cx={x} cy={-70 - 10 * Math.sin(t * 3 + i)} r={26} fill={FOAM} stroke={INK} strokeWidth={4} key={i} />)}
          {(night || p > 0.4) && Glow(cx, cy, 140, "#FFD24A", night ? 1.2 : 0.6)}
          <g transform={`translate(${cx} ${cy}) rotate(${-60 + p * 120})`}>
            {Shape("M -60 0 Q -20 -36 40 -10 L 76 -34 L 70 18 L 40 8 Q -20 34 -60 0 Z", p > 0.55 ? GOLD : "#E8703A", { hi: "M -40 -10 Q -10 -26 24 -14" })}
            {rep([-30, -10, 10], (x, i) => <path d={`M ${x} -12 q 8 10 0 20`} {...thin} strokeWidth={3} key={i} />)}
            <circle cx={-42} cy={-4} r={5} fill={INK} />
            {p > 0.55 && Stroke("M -58 -10 q -14 -24 -30 -26 M -58 4 q -20 -6 -34 0", RED, 4, 4)}
          </g>
          {rep([[-60, -500], [80, -340], [-20, -650]] as const, ([x, y], i) => Sparkle(t, x, y, 0.8, "#FFF3B0", i * 1.7))}
        </g>
      );
    } },
  // ── Thạch Sanh ─────────────────────────────────────────────────────────────
  "thach-sanh-banyan-hut": { d: "Thạch Sanh's little thatched hut under a great banyan, with his woodcutter's axe stuck in a stump beside the door", r: "",
    g: { w: 940, h: 960, cover: true },
    b: (t) => (
      <g>
        {Banyan(t, -170, 1.12, "#5E9A4A")}
        {Shape("M -40 0 L -40 -400 L 380 -400 L 380 0 Z", "#B89A64", { shade: "M 300 0 L 300 -400 L 380 -400 L 380 0 Z" })}
        {rep(range(9), (i) => <path d={`M ${-40 + i * 52} -390 L ${-40 + i * 52} -6`} stroke={dk("#B89A64", 0.3)} strokeWidth={3} key={i} />)}
        <path d="M 50 0 L 50 -330 L 190 -330 L 190 0" fill="#4A3020" {...s} strokeWidth={6} />
        <rect x={240} y={-300} width={90} height={80} fill="#4A3020" {...s} strokeWidth={5} />
        {rep([0, 1, 2], (i) => <path d={`M ${255 + i * 30} -300 L ${255 + i * 30} -220`} stroke={WOOD_L} strokeWidth={6} key={i} />)}
        {Shape("M -110 -360 L 450 -360 L 340 -620 L 20 -620 Z", STRAW, { shade: "M -110 -360 L 450 -360 L 430 -400 L -90 -400 Z", hi: "M 40 -590 L 320 -590" })}
        {rep(range(8), (i) => <path d={`M ${-60 + i * 64} -370 L ${10 + i * 44} -600`} stroke={dk(STRAW, 0.3)} strokeWidth={3} key={i} />)}
        {Shape("M 330 0 L 340 -100 L 450 -100 L 460 0 Z", WOOD, { sw: 6 })}
        <ellipse cx={395} cy={-100} rx={56} ry={14} fill={WOOD_L} {...s} strokeWidth={5} />
        {rep([0, 1], (i) => <ellipse cx={395} cy={-100} rx={36 - i * 16} ry={8 - i * 4} fill="none" stroke={WOOD_D} strokeWidth={2.5} key={i} />)}
        <g transform="rotate(-24 400 -110)">
          {Rod(400, -110, 400, -280, WOOD_L, 12)}
          {Shape("M 370 -120 L 430 -126 Q 446 -100 430 -86 L 370 -96 Z", "#A9B2BA", { sw: 5 })}
        </g>
        {Tuft(-300, 1)}{Tuft(470, 0.8)}
      </g>
    ) },
  "chan-tinh-python-cave": { d: "the lair of the giant python Chằn Tinh: a dark rock cave mouth with old bones before it and the serpent's head swaying out, eyes glowing", r: "",
    g: { w: 800, h: 640, cover: true },
    b: (t, v, night) => {
      const hx = 30 * Math.sin(t * 1.1), hy = -260 + 16 * Math.sin(t * 1.7);
      return (
        <g>
          {Shape("M -400 0 Q -420 -300 -280 -500 Q -100 -660 120 -620 Q 330 -560 400 -300 L 400 0 Z", STONE_D, { hi: "M -340 -300 Q -280 -460 -150 -540", shade: "M 200 0 Q 360 -200 300 -500 Q 400 -320 400 0 Z" })}
          {Shape("M -220 0 Q -230 -300 -40 -380 Q 160 -400 230 -200 Q 250 -80 240 0 Z", "#1E1A22")}
          {Glow(0, -160, 240, "#7CFF7A", night ? 0.9 : 0.25)}
          {Stroke(`M -160 -10 Q -60 -100 60 -40 Q 160 10 120 -120 Q 80 -200 ${hx} ${hy + 40}`, "#5E7A3A", 46, 8)}
          {rep(range(6), (i) => <path d={`M ${-140 + i * 50} ${-50 - Math.sin(i) * 30} q 10 10 20 0`} {...thin} strokeWidth={3} stroke="#3E5A22" key={i} />)}
          <g transform={`translate(${hx} ${hy})`}>
            {Shape("M -70 10 Q -80 -50 -10 -60 Q 60 -60 80 -10 Q 70 30 -10 34 Q -60 34 -70 10 Z", "#6E8A44", { hi: "M -50 -20 Q -20 -48 20 -46" })}
            <circle cx={-26} cy={-24} r={10} fill={night ? "#FFE24A" : "#E8C83A"} stroke={INK} strokeWidth={4} />
            <circle cx={26} cy={-24} r={10} fill={night ? "#FFE24A" : "#E8C83A"} stroke={INK} strokeWidth={4} />
            <path d="M -26 -32 L -26 -16 M 26 -32 L 26 -16" stroke={INK} strokeWidth={4} />
            {night && Glow(0, -24, 70, "#FFE24A", 1.2)}
            <path d={`M 0 32 L 0 ${56 + 8 * Math.sin(t * 9)} M 0 ${56 + 8 * Math.sin(t * 9)} l -8 10 M 0 ${56 + 8 * Math.sin(t * 9)} l 8 10`} stroke={RED} strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
          {rep([[-300, -20, 30], [-240, -14, -20], [280, -16, 10]] as const, ([x, y, a], i) => (
            <g key={i} transform={`rotate(${a} ${x} ${y})`}><rect x={x - 40} y={y - 8} width={80} height={14} rx={7} fill={CREAM} {...s} strokeWidth={4} />
              <circle cx={x - 40} cy={y - 1} r={10} fill={CREAM} {...s} strokeWidth={4} /><circle cx={x + 40} cy={y - 1} r={10} fill={CREAM} {...s} strokeWidth={4} /></g>))}
          {Shape("M 320 0 Q 320 -50 360 -56 Q 400 -50 396 0 Z", CREAM, { sw: 5 })}
          <circle cx={344} cy={-30} r={8} fill={INK} /><circle cx={372} cy={-30} r={8} fill={INK} />
        </g>
      );
    } },
  "giant-eagle-crag-nest": { d: "the giant eagle's crag (đại bàng tinh): a tall rock pillar topped with a huge twig nest, the great eagle spreading its wings over it", r: "",
    g: { w: 680, h: 980 },
    b: (t, v) => {
      const flap = 10 * Math.sin(t * 2.4), c = pick(v, ["#6E4A2A", "#3E3A40", "#8A5A2E"]);
      return (
        <g>
          {Shape("M -170 0 Q -150 -200 -120 -360 Q -130 -480 -90 -580 L 100 -580 Q 140 -460 120 -340 Q 150 -180 170 0 Z", STONE,
            { shade: "M 40 0 Q 90 -300 60 -560 L 100 -580 Q 140 -460 120 -340 Q 150 -180 170 0 Z", hi: "M -120 -300 Q -110 -440 -80 -540" })}
          {rep([[-100, -200], [60, -420], [-40, -480]] as const, ([x, y], i) => <path d={`M ${x} ${y} l 30 -10 l 20 14`} {...thin} strokeWidth={4} key={i} />)}
          {Shape("M -190 -560 Q -200 -640 -120 -650 L 120 -650 Q 200 -640 190 -560 Q 0 -530 -190 -560 Z", WOOD, { sw: 6 })}
          {rep(range(10), (i) => <path d={`M ${-190 + i * 40} ${-570 - (i % 3) * 20} l ${i % 2 ? 50 : -40} -40`} stroke={WOOD_D} strokeWidth={5} strokeLinecap="round" key={i} />)}
          {rep([-40, 20], (x, i) => <ellipse cx={x} cy={-660} rx={26} ry={32} fill={WHITE} {...s} strokeWidth={5} key={i} />)}
          <g transform="translate(0 -700)">
            {rep([-1, 1], (d) => <g key={d} transform={`rotate(${d * flap} ${d * 30} -80)`}>
              {Shape(`M ${d * 30} -60 Q ${d * 160} -200 ${d * 320} -170 L ${d * 300} -130 L ${d * 280} -96 L ${d * 250} -70 Q ${d * 140} -60 ${d * 30} -20 Z`, c, { hi: `M ${d * 60} -70 Q ${d * 160} -170 ${d * 290} -160` })}
              {rep([0, 1, 2], (i) => <path d={`M ${d * (180 + i * 40)} ${-130 + i * 10} l ${d * 30} ${30 + i * 6}`} {...thin} strokeWidth={3} key={i} />)}
            </g>)}
            {Shape("M -50 0 Q -60 -90 0 -110 Q 60 -90 50 0 Q 0 20 -50 0 Z", c, { hi: "M -30 -40 Q -26 -80 0 -96" })}
            <circle cx={0} cy={-140} r={38} fill={WHITE} {...s} strokeWidth={6} />
            {Shape("M -10 -132 Q -50 -126 -56 -100 Q -30 -110 -14 -114 Z", YELLOW, { sw: 4 })}
            <circle cx={-14} cy={-150} r={6} fill={INK} />
          </g>
        </g>
      );
    } },
  "thach-sanh-magic-rice-pot": { d: "Thạch Sanh's magic clay rice pot (niêu cơm thần) on a three-stone hearth: heaped with rice that never runs out, steaming and glowing", r: "beside",
    g: { w: 340, h: 340 },
    b: (t, v, night) => (
      <g>
        {Glow(0, -200, night ? 200 : 120, "#FFE07A", night ? 1.2 : 0.5)}
        {rep([-110, 0, 110], (x, i) => <g key={i}>{Shape(`M ${x - 40} 0 Q ${x - 40} -70 ${x} -76 Q ${x + 40} -70 ${x + 40} 0 Z`, STONE, { sw: 5 })}</g>)}
        <Flame t={t} x={-50} y={-20} k={0.4} /><Flame t={t + 0.5} x={50} y={-20} k={0.35} />
        {Shape("M -130 -170 Q -140 -80 -60 -66 L 60 -66 Q 140 -80 130 -170 Z", "#8A4A2A", { hi: "M -110 -150 Q -100 -100 -60 -86", shade: "M 60 -66 Q 140 -80 130 -170 L 100 -170 Q 100 -90 40 -66 Z" })}
        <rect x={-140} y={-186} width={280} height={22} rx={8} fill={dk("#8A4A2A", 0.2)} {...s} strokeWidth={5} />
        {Shape("M -120 -186 Q -110 -260 0 -270 Q 110 -260 120 -186 Z", WHITE, { sw: 5 })}
        {rep(range(9), (i) => <ellipse cx={-80 + i * 20} cy={-210 - (i % 3) * 14 - Math.sin(i) * 10} rx={5} ry={3} fill={CREAM} stroke={INK} strokeWidth={1.5} key={i} />)}
        <g transform="translate(0 -290)">{rep([-1, 1], (d) => <path d={`M ${d * 30} 0 q ${10 * Math.sin(t * 2 + d)} -30 0 -60`} fill="none" stroke="#EDEDED" strokeWidth={6} strokeLinecap="round" opacity={0.7} key={d} />)}</g>
        {Sparkle(t, 120, -250, 0.7)}{Sparkle(t, -120, -230, 0.6, "#FFF3B0", 2)}
      </g>
    ) },
  // ── fairy / heaven ─────────────────────────────────────────────────────────
  "but-apparition-cloud-lotus": { d: "where Bụt appears: a glowing five-colour cloud with a big pink lotus seat and a radiant halo of slowly turning rays (an ông Bụt hiện lên)", r: "",
    g: { w: 560, h: 780 },
    b: (t, v, night) => {
      const rot = t * 10, fl = 10 * Math.sin(t * 1.2);
      return (
        <g transform={`translate(0 ${fl})`}>
          {Glow(0, -470, 300, "#FFF0A0", night ? 1.6 : 0.9)}
          <g transform={`rotate(${rot} 0 -470)`}>{rep(range(12), (i) => { const a = (i * 30) * Math.PI / 180;
            return <path d={`M ${Math.cos(a) * 150} ${-470 + Math.sin(a) * 150} L ${Math.cos(a + 0.08) * 250} ${-470 + Math.sin(a + 0.08) * 250} L ${Math.cos(a - 0.08) * 250} ${-470 + Math.sin(a - 0.08) * 250} Z`} fill="#FFE07A" stroke={INK} strokeWidth={3} key={i} />; })}</g>
          <circle cx={0} cy={-470} r={140} fill="#FFF3C4" {...s} strokeWidth={6} />
          <circle cx={0} cy={-470} r={110} fill="none" stroke={GOLD} strokeWidth={6} />
          {Lotus(0, -250, 320, pick(v, [PINK, "#F5A3B4", WHITE]))}
          {Cloud(0, -160, 520, pick(v, ["#F4F1FF", "#FFF4E0", "#EAF4FF"]), 6, 0.9)}
          {rep([[-200, -210, "#F2A0B8"], [200, -220, PURPLE_L], [-120, -100, "#A8D8F0"], [140, -110, "#FFE07A"]] as const, ([x, y, c], i) => <g key={i}>{Cloud(x, y, 120, c, 3, 1)}</g>)}
          {rep([[-230, -620], [230, -560], [-170, -380], [180, -350]] as const, ([x, y], i) => Sparkle(t, x, y, 0.9, "#FFF3B0", i * 1.5))}
        </g>
      );
    } },
  "moon-rabbit-pounding-cloud": { d: "the moon rabbit pounding elixir in a mortar on a cloud, crescent moon behind it (thỏ ngọc giã thuốc)", r: "",
    g: { w: 560, h: 620 },
    b: (t, v, night) => {
      const up = Math.abs(Math.sin(t * 3)) * 50;
      return (
        <g>
          {Glow(60, -440, 260, "#FFF0A0", night ? 1.3 : 0.5)}
          {Shape("M 120 -620 A 200 200 0 1 0 220 -260 A 160 160 0 1 1 120 -620 Z", MOON, { sw: 6 })}
          {Cloud(0, -110, 540, WHITE, 6)}
          {Shape("M 30 -200 L 40 -140 Q 70 -126 100 -140 L 110 -200 Z", WOOD_L, { sw: 5 })}
          <ellipse cx={70} cy={-200} rx={42} ry={12} fill={WOOD} {...s} strokeWidth={5} />
          <g transform={`translate(0 ${-up})`}>
            {Rod(70, -210, 70, -360, WOOD, 12)}
            <rect x={48} y={-232} width={44} height={36} rx={10} fill={WOOD_L} {...s} strokeWidth={5} />
          </g>
          <g transform="translate(-90 -150)">
            {Shape("M -60 0 Q -80 -100 -10 -130 Q 50 -140 60 -70 Q 64 -20 40 0 Z", WHITE, { hi: "M -50 -60 Q -40 -110 -10 -120" })}
            <circle cx={-70} cy={-20} r={20} fill={WHITE} {...s} strokeWidth={5} />
            <circle cx={20} cy={-170} r={46} fill={WHITE} {...s} strokeWidth={6} />
            {rep([-1, 1], (d) => <g key={d}>{Shape(`M ${10 + d * 14} -206 Q ${d * 34} -290 ${16 + d * 24} -300 Q ${30 + d * 30} -280 ${24 + d * 14} -210 Z`, WHITE, { sw: 5 })}</g>)}
            <path d="M 4 -254 Q 12 -280 14 -232" stroke={PINK} strokeWidth={6} fill="none" strokeLinecap="round" />
            <circle cx={42} cy={-176} r={5} fill={RED_D} />
            <circle cx={64} cy={-162} r={5} fill={PINK} />
            {Stroke(`M 40 -100 Q 100 -120 150 ${-150 - up}`, WHITE, 14, 7)}
          </g>
          {up > 40 && rep([0, 1, 2], (i) => <circle cx={40 + i * 30} cy={-216 - i * 8} r={5} fill="#FFF3B0" stroke={INK} strokeWidth={2} key={i} />)}
          {rep([[-220, -440], [240, -180], [-200, -260]] as const, ([x, y], i) => Sparkle(t, x, y, 0.8, "#FFF3B0", i * 1.9))}
        </g>
      );
    } },
  "heaven-court-cloud-gate": { d: "the gate of the Heavenly Court (cổng Thiên Đình): a red-and-gold three-way gate with curled roofs standing on clouds, glowing", r: "",
    g: { w: 800, h: 860, cover: true },
    b: (t, v, night) => (
      <g>
        {Glow(0, -430, 420, "#FFE9A0", night ? 1.2 : 0.5)}
        {rep([-280, -110, 110, 280], (x, i) => <g key={i}>{Rod(x, -140, x, i === 1 || i === 2 ? -620 : -480, RED, 30)}</g>)}
        {Shape("M -110 -560 L 110 -560 L 110 -500 L -110 -500 Z", RED_D, { sw: 6 })}
        <rect x={-80} y={-552} width={160} height={44} rx={4} fill={GOLD} {...s} strokeWidth={4} />
        <text x={0} y={-519} textAnchor="middle" fontSize={30} fontWeight={700} fill={RED_D}>天庭</text>
        {Eave(-160, 160, -620, 120, "#2E8A6A")}
        {Eave(-330, -230, -480, 80, "#2E8A6A")}
        {Eave(230, 330, -480, 80, "#2E8A6A")}
        {rep([-1, 1], (d) => <circle cx={d * 200} cy={-340} r={26} fill="#FFD46A" {...s} strokeWidth={5} key={d} />)}
        {night && rep([-1, 1], (d) => <g key={d}>{Glow(d * 200, -340, 80, "#FFC75A", 1.2)}</g>)}
        <g transform={`translate(${8 * Math.sin(t * 0.6)} 0)`}>
          {Cloud(-220, -60, 380, "#F4F1FF", 5)}{Cloud(220, -70, 380, "#F4F1FF", 5)}{Cloud(0, -110, 300, WHITE, 4)}
        </g>
        {rep([[-340, -700], [340, -680], [0, -800]] as const, ([x, y], i) => Sparkle(t, x, y, 0.9, "#FFF3B0", i * 1.4))}
      </g>
    ) },
  // ── village & relics ───────────────────────────────────────────────────────
  "cao-thi-proclamation-board": { d: "the king's proclamation board (bảng cáo thị) at the village gate: two posts, a little tiled roof, a yellow edict with red seal pinned on", r: "beside",
    g: { w: 520, h: 720 },
    b: (t, v) => (
      <g>
        {rep([-200, 200], (x, i) => <g key={i}>{Rod(x, 0, x, -600, WOOD_D, 22)}</g>)}
        {Shape("M -190 -560 L 190 -560 L 190 -200 L -190 -200 Z", WOOD, { shade: "M -190 -230 L 190 -230 L 190 -200 L -190 -200 Z" })}
        <g transform={`rotate(${1.2 * Math.sin(t * 1.3)} 0 -520)`}>
          {Shape("M -140 -530 L 140 -530 L 136 -240 L -136 -236 Z", pick(v, ["#F2D36A", PAPER, "#F0C850"]), { sw: 5 })}
          <rect x={-120} y={-524} width={240} height={30} fill={RED_D} stroke={INK} strokeWidth={3} />
          <text x={0} y={-501} textAnchor="middle" fontSize={22} fontWeight={700} fill={YELLOW}>CÁO THỊ</text>
          {rep(range(7), (i) => <path d={`M ${100 - i * 32} -476 L ${100 - i * 32} ${-300 + (i % 2) * 20}`} stroke={INK} strokeWidth={4} strokeDasharray="10 7" key={i} />)}
          <rect x={-120} y={-300} width={44} height={44} rx={4} fill={RED} stroke={INK} strokeWidth={3} />
          {rep([-120, 120], (x, i) => <circle cx={x} cy={-520} r={6} fill={dk(WOOD, 0.4)} key={i} />)}
        </g>
        {Eave(-240, 240, -600, 80, "#B5643C")}
        {Tuft(-230, 0.9)}{Tuft(230, 0.9)}
      </g>
    ) },
  "tam-golden-slipper-stand": { d: "Tấm's lost embroidered slipper (chiếc hài) on a red silk cushion atop a small lacquer stand — the one the king's crow dropped", r: "",
    g: { w: 280, h: 260 },
    b: (t, v, night) => (
      <g>
        {night && Glow(0, -170, 130, "#FFD46A", 1)}
        {Shape("M -110 0 L -90 -30 L 90 -30 L 110 0 Z", "#2A1A14", { sw: 5 })}
        {Shape("M -100 -30 L -100 -110 L 100 -110 L 100 -30 Z", "#A8241E", { shade: "M 60 -30 L 60 -110 L 100 -110 L 100 -30 Z", hi: "M -84 -96 L -84 -46" })}
        <rect x={-116} y={-128} width={232} height={20} rx={6} fill="#2A1A14" {...s} strokeWidth={5} />
        {Shape("M -110 -128 Q -120 -170 -60 -176 L 60 -176 Q 120 -170 110 -128 Z", RED, { sw: 5 })}
        {rep([-1, 1], (d) => <path d={`M ${d * 110} -130 l ${d * 10} 26`} stroke={GOLD} strokeWidth={6} strokeLinecap="round" key={d} />)}
        {Shape("M -76 -174 Q -80 -214 -40 -214 L 30 -206 Q 70 -214 84 -236 Q 92 -196 70 -176 Z", pick(v, [GOLD, "#D94A6A", "#3FA59A"]), { hi: "M -56 -200 L 20 -196" })}
        {rep([-40, -10, 20, 50], (x, i) => <circle cx={x} cy={-190} r={5} fill={i % 2 ? PINK : WHITE} stroke={INK} strokeWidth={2} key={i} />)}
        {Sparkle(t, 100, -250, 0.7)}{Sparkle(t, -100, -220, 0.6, "#FFF3B0", 2)}
      </g>
    ) },
};
