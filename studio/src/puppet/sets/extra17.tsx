/** batch 17 (2026-12-13): Vietnamese folk-tale & historical settings (feudal court, Tấm Cám, Thạch Sanh, Sơn Tinh Thủy
 *  Tinh, Lý / Trần / Lê dynasties) — the mandarin's sedan chair, parasols of honour, a war drum, a Đông Sơn drum, the
 *  dragon dais, a tribunal desk, the scholar's ink table and exam tent, village machines that move (treadle pounder, quern,
 *  loom, silk reel), shrines that smoke, a citadel gate, a lotus water pavilion, a moon gate. Drawn with mat.tsx. */
import React from "react";
import { BAMBOO, BAMBOO_D, CREAM, DARK, Flame, GOLD, INK, LEAF, PAPER, PINK, type PropDef, RED, RED_D, STONE, STONE_D, STONE_L, STRAW, Steam, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, Blobs, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rivet, Rod, Shape, Stones, Tuft, dk, lt, pick } from "./mat";

const LACQ = "#A8241E", BRONZE = "#9A7040", BRONZE_L = "#C49A5C", VERDI = "#5E9C84", CELADON = "#8FB8A0", PLASTER = "#EFE4CC", METAL_GREY = "#C3CAD2";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (rope, thin pole, curl): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** curved Vietnamese tiled roof between x0..x1, eave at y, rising h, tips curling up */
const Eave = (x0: number, x1: number, y: number, h: number, c: string) => {
  const cx = (x0 + x1) / 2, half = (x1 - x0) / 2, n = Math.max(4, Math.round((x1 - x0) / 44));
  const d = `M ${x0 - 30} ${y - 38} Q ${x0} ${y + 6} ${x0 + 60} ${y} L ${x1 - 60} ${y} Q ${x1} ${y + 6} ${x1 + 30} ${y - 38} Q ${x1 - 30} ${y - h * 0.5} ${cx + half * 0.62} ${y - h} L ${cx - half * 0.62} ${y - h} Q ${x0 + 30} ${y - h * 0.5} ${x0 - 30} ${y - 38} Z`;
  return (
    <g>
      {Shape(d, c, { shade: `M ${x0 + 50} ${y} L ${x1 - 50} ${y} L ${x1 - 40} ${y - 16} L ${x0 + 40} ${y - 16} Z` })}
      {rep(range(n - 1), (i) => { const u = (i + 1) / n; return <path d={`M ${x0 + u * (x1 - x0)} ${y - 8} L ${cx + (u - 0.5) * half * 1.24} ${y - h + 6}`} stroke={dk(c, 0.45)} strokeWidth={3} strokeLinecap="round" />; })}
      <rect x={cx - half * 0.68} y={y - h - 14} width={half * 1.36} height={18} rx={7} fill={dk(c, 0.25)} {...s} strokeWidth={5} />
      {rep([-1, 1], (k) => Stroke(`M ${cx + k * half * 0.66} ${y - h - 6} q ${k * 22} -2 ${k * 24} -30`, dk(c, 0.25), 7, 6))}
    </g>
  );
};
/** a waving triangular pennant from a pole at (x, y), hanging down h, flying w */
const Pennant = (t: number, x: number, y: number, w: number, h: number, c: string, ph = 0) => {
  const a = (k: number) => 9 * Math.sin(t * 4 + ph + k);
  return <path d={`M ${x} ${y} Q ${x + w * 0.5} ${y + a(0)} ${x + w} ${y + h * 0.45 + a(1)} Q ${x + w * 0.5} ${y + h * 0.85 + a(2)} ${x} ${y + h} Z`} fill={c} {...s} strokeWidth={5} />;
};
/** a silk tassel hanging from (x, y) */
const Tassel = (x: number, y: number, len: number, c: string, ang = 0) => (
  <g transform={`rotate(${ang} ${x} ${y})`}>
    <path d={`M ${x} ${y} L ${x} ${y + len * 0.4}`} stroke={INK} strokeWidth={3} />
    <path d={`M ${x - 6} ${y + len * 0.4} L ${x + 6} ${y + len * 0.4} L ${x + 10} ${y + len} L ${x - 10} ${y + len} Z`} fill={c} {...s} strokeWidth={3} />
    <circle cx={x} cy={y + len * 0.4} r={6} fill={GOLD} {...s} strokeWidth={3} />
  </g>
);
/** grey smoke wisps from (x, y) rising ~h */
const Smoke = (t: number, x: number, y: number, h = 120, c = "#D8D4CC") => (
  <g opacity={0.7}>{rep([0, 1], (i) => {
    const p = (t * 0.5 + i * 0.5) % 1, k = h / 3;
    return <path d={`M ${x + (i ? 6 : -6)} ${y - p * 10} q ${14 * Math.sin(t * 1.8 + i)} ${-k} 0 ${-2 * k * 0.8} q ${-14 * Math.sin(t * 1.5 + i)} ${-k * 0.7} ${4} ${-k * 1.2}`} fill="none" stroke={c} strokeWidth={6 - i * 1.5} strokeLinecap="round" />;
  })}</g>
);
/** three incense sticks in a bowl at (x, y), smoking */
const IncenseBowl = (t: number, x: number, y: number, c = BRONZE) => (
  <g>
    {rep([-10, 0, 10], (dx, i) => <path d={`M ${x + dx * 0.6} ${y - 20} L ${x + dx} ${y - 70}`} stroke={RED_D} strokeWidth={4} strokeLinecap="round" key={i} />)}
    {rep([-10, 0, 10], (dx) => <circle cx={x + dx} cy={y - 71} r={3} fill="#FF7A2B" />)}
    {Smoke(t, x, y - 76, 90)}
    {Shape(`M ${x - 32} ${y - 30} L ${x + 32} ${y - 30} Q ${x + 30} ${y} ${x} ${y} Q ${x - 30} ${y} ${x - 32} ${y - 30} Z`, c, { sw: 5 })}
  </g>
);
/** a gold boat-shaped ingot (nén vàng) */
const Ingot = (x: number, y: number, k = 1) => (
  <g>{Shape(`M ${x - 30 * k} ${y - 22 * k} Q ${x} ${y - 8 * k} ${x + 30 * k} ${y - 22 * k} L ${x + 20 * k} ${y} L ${x - 20 * k} ${y} Z`, GOLD, { sw: 4 })}
    <ellipse cx={x} cy={y - 17 * k} rx={12 * k} ry={6 * k} fill={lt(GOLD, 0.3)} stroke={INK} strokeWidth={3} /></g>
);
/** Vietnamese stone lion-dog (nghê) sitting, facing +x */
const Nghe = (c: string) => (
  <g>
    {rep([0, 1, 2], (i) => Stroke(`M -70 ${-60 - i * 10} q ${-40 - i * 6} ${-30} ${-20 - i * 8} ${-90 - i * 20}`, lt(c, 0.1), 12, 7))}
    {Shape("M -110 0 Q -120 -70 -70 -110 Q -20 -130 10 -110 L 30 0 Z", c, { shade: "M -110 -20 L 30 -20 L 30 0 L -110 0 Z" })}
    {Shape("M 0 0 L 4 -120 Q 20 -170 70 -170 L 90 -110 L 80 0 Z", lt(c, 0.06), { hi: "M 14 -120 Q 26 -156 60 -160" })}
    {Shape("M 76 0 L 76 -24 Q 96 -30 112 -14 L 112 0 Z", c, { sw: 5 })}
    {rep(range(7), (i) => { const a = (-150 + i * 35) * Math.PI / 180; return <circle cx={52 + 58 * Math.cos(a)} cy={-210 + 58 * Math.sin(a)} r={20} fill={dk(c, 0.12)} {...s} strokeWidth={5} />; })}
    {Shape("M 10 -210 Q 10 -262 60 -262 Q 110 -262 116 -216 L 138 -206 Q 146 -180 120 -172 Q 90 -158 50 -166 Q 10 -172 10 -210 Z", lt(c, 0.12), { hi: "M 30 -236 Q 50 -254 80 -252" })}
    <circle cx={86} cy={-222} r={10} fill={WHITE} {...s} strokeWidth={4} /><circle cx={89} cy={-222} r={4.5} fill={INK} />
    <path d="M 104 -246 q 12 -10 24 -2" {...thin} />
    <path d="M 96 -182 L 136 -186 M 104 -182 l 4 10 M 118 -184 l 4 10" {...thin} strokeWidth={3.5} />
    {rep([0, 1, 2], (i) => <path d={`M ${-80 + i * 22} -60 q 10 -10 20 0`} {...thin} strokeWidth={3.5} />)}
  </g>
);

export const EXTRA17: Record<string, PropDef> = {
  // ── palace / mandarin's court ──────────────────────────────────────────────
  "kieu-sedan-chair": { d: "mandarin's lacquered sedan chair on two carrying poles with a domed gold canopy and fringes, set down on its feet (kiệu)", r: "seat chair seat_front",
    g: { w: 780, h: 600, seat: 250, front: true },
    b: (t, v) => {
      const c = pick(v, [LACQ, "#C99A2E", "#2C5E8F"]);
      return (
        <g>
          {Rod(-380, -186, 380, -186, WOOD_L, 16)}
          {rep([-120, 96], (x) => Box(x, -170, 24, 170, WOOD_D, { sw: 5 }))}
          {Box(-140, -210, 280, 44, dk(c, 0.2), { rx: 6 })}
          {Box(-125, -470, 250, 262, c, { rx: 8 })}
          <rect x={-92} y={-440} width={184} height={190} rx={10} fill={dk(c, 0.5)} {...s} strokeWidth={5} />
          {rep([-1, 1], (k) => Shape(`M ${k * 92} -440 Q ${k * 60} -380 ${k * 78} -320 L ${k * 92} -300 Z`, YELLOW, { sw: 4 }))}
          {rep([-1, 1], (k) => <circle cx={k * 82} cy={-318} r={7} fill={GOLD} {...s} strokeWidth={3} />)}
          {Box(-105, -256, 210, 46, GOLD, { rx: 10, sw: 5 })}
          {Shape("M -170 -466 Q -150 -530 -60 -548 Q 0 -566 60 -548 Q 150 -530 170 -466 Q 0 -486 -170 -466 Z", GOLD, { hi: "M -120 -500 Q -70 -536 -10 -546" })}
          {rep([-1, 1], (k) => Stroke(`M ${k * 168} -468 q ${k * 26} -4 ${k * 22} -34`, GOLD, 8, 6))}
          {Rod(0, -560, 0, -582, GOLD, 8)}<circle cx={0} cy={-588} r={12} fill={RED} {...s} strokeWidth={4} />
          {rep(range(15), (i) => { const x = -150 + i * 21.4; return <path d={`M ${x} -470 l ${sway(t, 3, i * 0.4)} 26`} stroke={i % 2 ? RED : YELLOW} strokeWidth={7} strokeLinecap="round" />; })}
          <path d="M -152 -472 Q 0 -488 152 -472" fill="none" stroke={INK} strokeWidth={5} />
          {rep([-1, 1], (k) => Tassel(k * 160, -464, 70, RED, sway(t, 6, k)))}
        </g>
      );
    },
    f: () => (
      <g>
        {Rod(-380, -194, 380, -194, WOOD_L, 18)}
        {rep([-1, 1], (k) => <rect x={k * 380 - 14} y={-208} width={28} height={28} rx={6} fill={GOLD} {...s} strokeWidth={5} />)}
      </g>
    ) },
  "honour-parasols": { d: "pair of tall ceremonial parasols of honour with fringed silk canopies on red poles in stone bases (lọng)", r: "",
    g: { w: 760, h: 740 },
    b: (t, v) => {
      const c = pick(v, ["#E3B23C", RED, "#7A4E8C"]);
      return (
        <g>
          {rep([-1, 1], (d, i) => {
            const x = d * 220;
            return (
              <g>
                {Box(x - 44, -44, 88, 44, STONE, { rx: 6 })}
                {Rod(x, -40, x, -640, LACQ, 12)}
                <g transform={`rotate(${sway(t, 1.6, i * 2)} ${x} -640)`}>
                  {Shape(`M ${x - 150} -600 Q ${x - 120} -690 ${x} -700 Q ${x + 120} -690 ${x + 150} -600 Q ${x} -620 ${x - 150} -600 Z`, c, { hi: `M ${x - 110} -640 Q ${x - 70} -684 ${x - 10} -690` })}
                  {rep(range(5), (k) => <path d={`M ${x} -700 Q ${x + (k - 2) * 40} -660 ${x + (k - 2) * 72} -610`} {...thin} strokeWidth={3} />)}
                  {Shape(`M ${x - 150} -600 Q ${x} -620 ${x + 150} -600 L ${x + 146} -574 Q ${x} -594 ${x - 146} -574 Z`, dk(c, 0.25), { sw: 5 })}
                  {rep(range(13), (k) => { const fx = x - 140 + k * 23.3; return <path d={`M ${fx} ${-582 - 10 * (1 - ((fx - x) / 150) ** 2)} l ${sway(t, 2.5, k)} 22`} stroke={YELLOW} strokeWidth={5} strokeLinecap="round" />; })}
                  <circle cx={x} cy={-712} r={14} fill={GOLD} {...s} strokeWidth={5} />
                  {rep([-1, 1], (k) => Tassel(x + k * 150, -598, 80, RED, sway(t, 7, i + k)))}
                </g>
              </g>
            );
          })}
        </g>
      );
    } },
  "war-drum-frame": { d: "big war drum hung in a wooden frame with banners on top and drumsticks hanging at the side (trống trận)", r: "beside",
    g: { w: 470, h: 670 },
    b: (t, v) => {
      const p = (t * 1.3) % 1, flag = pick(v, [RED, YELLOW, "#2C5E8F"]);
      return (
        <g>
          {Rod(-175, 0, -150, -580, WOOD_D, 20)}{Rod(175, 0, 150, -580, WOOD_D, 20)}
          {Rod(-195, -550, 195, -550, WOOD, 18)}
          {Rod(-170, -110, 170, -110, WOOD, 14)}
          {rep([-1, 1], (k) => Pennant(t, k * 150, -650, 70, 70, flag, k))}
          {rep([-1, 1], (k) => Rod(k * 150, -580, k * 150, -655, WOOD_D, 8))}
          {rep([-1, 1], (k) => Stroke(`M ${k * 60} -550 L ${k * 80} -470`, "#C9A86A", 5, 5))}
          <circle cx={0} cy={-330} r={162} fill="#A85A34" {...s} />
          {rep(range(20), (i) => { const a = (i / 20) * Math.PI * 2; return Rivet(150 * Math.cos(a), -330 + 150 * Math.sin(a), 6, GOLD); })}
          <circle cx={0} cy={-330} r={128} fill="#E8D3A6" {...s} strokeWidth={6} />
          <circle cx={0} cy={-330} r={44} fill={RED} {...s} strokeWidth={4} />
          {rep(range(8), (i) => { const a = (i / 8) * Math.PI * 2; return <path d={`M ${52 * Math.cos(a)} ${-330 + 52 * Math.sin(a)} L ${88 * Math.cos(a)} ${-330 + 88 * Math.sin(a)}`} stroke={RED_D} strokeWidth={5} strokeLinecap="round" />; })}
          <circle cx={0} cy={-330} r={50 + p * 70} fill="none" stroke={WHITE} strokeWidth={4} opacity={0.6 * (1 - p)} />
          {Rod(205, -260, 170, -90, WOOD_L, 10)}{Rod(220, -250, 196, -86, WOOD_L, 10)}
          {rep([170, 196], (x) => <circle cx={x} cy={-86} r={13} fill={RED} {...s} strokeWidth={4} />)}
          {Glint(-90, -400, 0.8)}
        </g>
      );
    } },
  "dong-son-drum-stand": { d: "ancient bronze Đông Sơn drum with a star tympanum and frog figures, on a low lacquered stand (trống đồng)", r: "",
    g: { w: 370, h: 340 },
    b: (_t, v) => {
      const c = pick(v, [BRONZE, "#7C6A48", "#8A6A3A"]);
      return (
        <g>
          {rep([-140, 140], (x) => Box(x - 14, -46, 28, 46, WOOD_D, { sw: 5 }))}
          {Box(-175, -72, 350, 28, LACQ, { rx: 6 })}
          {Shape("M -140 -300 Q -168 -240 -122 -196 L -110 -116 Q -124 -86 -132 -72 L 132 -72 Q 124 -86 110 -116 L 122 -196 Q 168 -240 140 -300 Z", c,
            { shade: "M 80 -290 Q 140 -240 104 -196 L 96 -110 L 120 -74 L 70 -74 Z", hi: "M -120 -282 Q -146 -240 -108 -200" })}
          {rep([-196, -150, -116], (y) => <path d={`M ${-118 + (y === -150 ? 6 : 0)} ${y} L ${118 - (y === -150 ? 6 : 0)} ${y}`} stroke={dk(c, 0.45)} strokeWidth={4} />)}
          {rep(range(9), (i) => <path d={`M ${-96 + i * 24} -186 l 12 -14 l 12 14`} fill="none" stroke={dk(c, 0.45)} strokeWidth={3} />)}
          {rep(range(5), (i) => <path d={`M ${-90 + i * 45} -136 q 10 -12 22 -6 l 10 -8`} fill="none" stroke={dk(c, 0.45)} strokeWidth={3} />)}
          {rep([-1, 1], (k) => Stroke(`M ${k * 140} -246 q ${k * 26} 10 ${k * 14} 40`, dk(c, 0.1), 7, 6))}
          <ellipse cx={0} cy={-300} rx={142} ry={34} fill={lt(c, 0.25)} {...s} />
          {rep([110, 82, 52], (r) => <ellipse cx={0} cy={-300} rx={r} ry={r * 0.24} fill="none" stroke={dk(c, 0.35)} strokeWidth={3} />)}
          <path d={range(24).map((i) => { const a = (i / 24) * Math.PI * 2, r = i % 2 ? 12 : 36; return `${i ? "L" : "M"} ${r * Math.cos(a)} ${-300 + r * Math.sin(a) * 0.24}`; }).join(" ") + " Z"} fill={YELLOW} stroke={INK} strokeWidth={3} />
          {rep([-1, 1], (k) => <g>{rep([0, 1], (j) => <ellipse cx={k * (96 + j * 26)} cy={-312 + j * 6} rx={13} ry={9} fill={dk(c, 0.1)} {...s} strokeWidth={4} />)}</g>)}
          {rep([[-70, -170], [60, -130], [-30, -100]] as const, ([x, y]) => <ellipse cx={x} cy={y} rx={22} ry={10} fill={VERDI} opacity={0.55} />)}
          {Glint(-90, -260, 0.9)}
        </g>
      );
    } },
  "dragon-bed-dais": { d: "king's low lacquered dragon platform (long sàng) with a carved gold dragon back-rail and a yellow cushion, the court seat", r: "seat chair seat_front blocking",
    g: { w: 680, h: 440, seat: 224 },
    b: (t, v) => {
      const c = pick(v, [LACQ, "#3A2A22", "#7A2A1E"]);
      return (
        <g>
          {rep([-1, 1], (k) => Stroke(`M ${k * 296} -376 q ${k * 10} -40 ${k * -16} -54 q ${k * -18} -6 ${k * -20} 14`, GOLD, 10, 7))}
          {Shape("M -300 -200 L -300 -330 Q -300 -380 -250 -380 L 250 -380 Q 300 -380 300 -330 L 300 -200 Z", c, { hi: "M -284 -220 L -284 -330 Q -280 -364 -246 -364" })}
          <rect x={-262} y={-360} width={524} height={140} rx={14} fill="none" stroke={GOLD} strokeWidth={7} />
          {Stroke(`M -220 -250 Q -160 -350 -90 -290 Q -20 -230 40 -300 Q 100 -360 170 -300`, GOLD, 12, 7)}
          {rep(range(8), (i) => <path d={`M ${-200 + i * 48} ${-270 - 28 * Math.sin(i * 0.9)} l 8 -14`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
          {Shape("M 160 -310 Q 200 -350 236 -318 Q 250 -290 220 -272 Q 190 -262 172 -280 Z", GOLD, { sw: 5 })}
          <circle cx={212} cy={-306} r={6} fill={INK} />
          {Shape("M -258 -250 Q -246 -232 -258 -214 Q -270 -232 -258 -250 Z", "#FF9A2B", { sw: 4 })}
          {Glow(-240, -240, 46, "#FFC75A", 0.6 + 0.3 * Math.sin(t * 3))}
          {rep([-1, 1], (k) => Shape(`M ${k * 300} -200 L ${k * 300} -290 Q ${k * 300} -300 ${k * 290} -300 L ${k * 258} -300 L ${k * 258} -200 Z`, dk(c, 0.15), { sw: 6 }))}
          {Box(-320, -210, 640, 46, c, { rx: 6 })}
          {Box(-300, -166, 600, 120, dk(c, 0.2), { rx: 4 })}
          {rep([-200, 0, 200], (x) => <g><rect x={x - 80} y={-150} width={160} height={84} rx={10} fill="none" stroke={GOLD} strokeWidth={5} />
            <path d={`M ${x - 40} -108 q 20 -30 40 0 q 20 30 40 0`} fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" /></g>)}
          {rep([-1, 1], (k) => Shape(`M ${k * 300} -46 L ${k * 250} -46 Q ${k * 252} -10 ${k * 230} 0 L ${k * 300} 0 Q ${k * 318} -20 ${k * 300} -46 Z`, dk(c, 0.2), { sw: 6 }))}
          {Box(-170, -230, 340, 24, YELLOW, { rx: 10, sw: 5 })}
          {rep([-1, 1], (k) => Tassel(k * 170, -222, 40, RED))}
        </g>
      );
    } },
  "carved-dragon-screen": { d: "single carved wooden court screen (bình phong) with a round dragon-in-clouds medallion, on block feet", r: "",
    g: { w: 520, h: 620 },
    b: (_t, v) => {
      const c = pick(v, [LACQ, "#2F4F3A", WOOD]);
      return (
        <g>
          {Shape("M -200 -560 Q -200 -610 -120 -600 Q -60 -620 0 -604 Q 60 -620 120 -600 Q 200 -610 200 -560 Z", WOOD_D, { sw: 6 })}
          {Box(-220, -566, 440, 526, WOOD_D, { grain: "v" })}
          {Box(-190, -536, 380, 466, c, { rx: 6 })}
          <circle cx={0} cy={-320} r={140} fill={dk(c, 0.2)} stroke={GOLD} strokeWidth={10} />
          {Stroke("M -90 -260 Q -110 -350 -40 -380 Q 30 -410 60 -350 Q 80 -300 30 -290 Q -20 -280 -10 -330", GOLD, 14, 7)}
          {Shape("M 40 -400 Q 80 -440 110 -404 Q 116 -376 90 -366 Q 60 -362 46 -380 Z", GOLD, { sw: 5 })}
          <circle cx={84} cy={-396} r={5} fill={INK} />
          {rep(range(6), (i) => <path d={`M ${-96 + i * 26} ${-262 - i * 22} l 10 -12`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
          <circle cx={-6} cy={-330} r={16} fill={RED} {...s} strokeWidth={4} />
          {rep([[-140, -490], [140, -490], [-140, -130], [140, -130]] as const, ([x, y]) => <path d={`M ${x - 34} ${y} q 0 -22 20 -20 q 6 -20 26 -10 q 22 -6 22 16 q 12 10 0 22 Z`} fill={lt(c, 0.25)} {...s} strokeWidth={4} />)}
          {rep([-1, 1], (k) => Box(k * 160 - 50, -42, 100, 42, WOOD_D, { rx: 8 }))}
        </g>
      );
    } },
  "lacquer-treasure-chest": { d: "open red lacquer chest overflowing with gold ingots and coins, gold corner plates (rương vàng)", r: "",
    g: { w: 360, h: 300 },
    b: (t) => (
      <g>
        {Shape("M -150 -170 L -166 -256 Q 0 -292 166 -256 L 150 -170 Z", dk(LACQ, 0.25), { sw: 6 })}
        <path d="M -150 -240 Q 0 -272 150 -240" fill="none" stroke={GOLD} strokeWidth={6} />
        {Shape("M -140 -170 Q -110 -228 -50 -214 Q 0 -250 54 -220 Q 110 -236 140 -170 Z", GOLD, { hi: "M -100 -206 Q -60 -222 -30 -218" })}
        {Ingot(-60, -212, 1.1)}{Ingot(50, -216, 1)}{Ingot(-4, -236, 0.9)}
        {Box(-150, -176, 300, 150, LACQ, { rx: 8 })}
        {rep([-1, 1], (k) => <path d={`M ${k * 150} -140 L ${k * 150} -176 L ${k * 114} -176`} fill="none" stroke={GOLD} strokeWidth={12} strokeLinejoin="round" />)}
        {rep([-1, 1], (k) => <path d={`M ${k * 150} -62 L ${k * 150} -26 L ${k * 114} -26`} fill="none" stroke={GOLD} strokeWidth={12} strokeLinejoin="round" />)}
        {Shape("M -26 -170 L 26 -170 L 26 -126 Q 0 -110 -26 -126 Z", GOLD, { sw: 5 })}
        <circle cx={0} cy={-142} r={6} fill={INK} />
        {rep([-120, 120], (x) => Box(x - 16, -26, 32, 26, dk(LACQ, 0.3), { sw: 5 }))}
        {rep([[-130, -8], [130, -6], [96, -12], [-96, -10]] as const, ([x, y]) => <g><ellipse cx={x} cy={y} rx={14} ry={6} fill={GOLD} stroke={INK} strokeWidth={3} /><rect x={x - 3} y={y - 3} width={6} height={6} fill={INK} /></g>)}
        {rep([[-80, -236], [80, -230], [10, -260]] as const, ([x, y], i) => <g opacity={0.5 + 0.5 * Math.sin(t * 3 + i * 2)}>{Glint(x, y, 0.6)}</g>)}
      </g>
    ) },
  "edict-tray-pedestal": { d: "lacquered pedestal tray holding the king's rolled yellow edict tied with red silk (chiếu chỉ)", r: "",
    g: { w: 250, h: 320 },
    b: (t) => (
      <g>
        {Shape("M -80 0 Q -70 -30 -30 -40 L 30 -40 Q 70 -30 80 0 Z", LACQ, { sw: 6 })}
        {Box(-26, -220, 52, 182, LACQ, { rx: 6 })}
        {rep([-180, -80], (y) => <rect x={-34} y={y} width={68} height={14} rx={6} fill={GOLD} {...s} strokeWidth={4} />)}
        {Shape("M -110 -244 L 110 -244 L 96 -216 L -96 -216 Z", LACQ, { sw: 6 })}
        {Shape("M -112 -244 Q -100 -210 -86 -232 Q -40 -200 0 -232 Q 40 -200 86 -232 Q 100 -210 112 -244 Z", YELLOW, { sw: 5 })}
        {Box(-86, -284, 172, 40, "#F2CC4A", { rx: 18 })}
        {rep([-1, 1], (k) => <ellipse cx={k * 86} cy={-264} rx={10} ry={20} fill={WOOD_D} {...s} strokeWidth={4} />)}
        <rect x={-10} y={-286} width={20} height={44} fill={RED} {...s} strokeWidth={4} />
        {rep([-1, 1], (k) => Stroke(`M 0 -250 q ${k * 20} 20 ${k * 18 + sway(t, 3, k)} 46`, RED, 5, 5))}
      </g>
    ) },
  "palace-lantern-stands": { d: "pair of tall red-silk palace lanterns on lacquered posts with gold caps and swinging tassels, glowing at night (đèn cung đình)", r: "",
    g: { w: 580, h: 680 },
    b: (t, v, night) => {
      const c = pick(v, [RED, "#E3B23C", "#2C5E8F"]);
      return (
        <g>
          {rep([-1, 1], (d, i) => {
            const x = d * 200;
            return (
              <g>
                {night && Glow(x, -545, 120, "#FFB04A", 1.1)}
                {Shape(`M ${x - 60} 0 L ${x - 20} -40 L ${x + 20} -40 L ${x + 60} 0 Z`, LACQ, { sw: 6 })}
                {Rod(x, -36, x, -470, LACQ, 14)}
                {Shape(`M ${x - 70} -470 L ${x + 70} -470 L ${x + 82} -500 L ${x + 82} -590 L ${x + 70} -620 L ${x - 70} -620 L ${x - 82} -590 L ${x - 82} -500 Z`, night ? "#FFC860" : c,
                  { hi: `M ${x - 64} -506 L ${x - 64} -586` })}
                {rep([-40, 0, 40], (dx) => <path d={`M ${x + dx} -620 L ${x + dx} -470`} stroke={dk(night ? "#E08A30" : c, 0.3)} strokeWidth={4} />)}
                {Box(x - 80, -482, 160, 16, GOLD, { sw: 5 })}
                {Shape(`M ${x - 96} -616 Q ${x - 60} -640 ${x} -650 Q ${x + 60} -640 ${x + 96} -616 Z`, GOLD, { sw: 6 })}
                <circle cx={x} cy={-660} r={11} fill={GOLD} {...s} strokeWidth={4} />
                {rep([-1, 1], (k) => Tassel(x + k * 76, -470, 60, c === YELLOW ? RED : YELLOW, sway(t, 8, i + k)))}
              </g>
            );
          })}
        </g>
      );
    } },
  "crane-on-tortoise": { d: "bronze temple crane standing on the back of a tortoise (hạc đứng lưng rùa), a temple altar guardian", r: "",
    g: { w: 300, h: 600 },
    b: (_t, v) => {
      const c = pick(v, [BRONZE, "#6E7A5A", GOLD]);
      return (
        <g>
          {Shape("M -130 -10 Q -126 -110 -20 -118 Q 90 -118 110 -40 L 110 -10 Z", c, { shade: "M -130 -30 L 110 -30 L 110 -10 L -130 -10 Z", hi: "M -100 -60 Q -80 -100 -20 -106" })}
          {rep([-70, -10, 50], (x) => <path d={`M ${x} -110 l 20 40 l -30 30`} fill="none" stroke={dk(c, 0.4)} strokeWidth={4} />)}
          {Shape("M 100 -60 Q 140 -86 150 -60 Q 158 -36 120 -30 Z", c, { sw: 6 })}
          <circle cx={136} cy={-60} r={4} fill={INK} />
          {rep([-100, 70], (x) => Box(x - 14, -24, 28, 24, dk(c, 0.15), { rx: 6, sw: 5 }))}
          {Rod(-14, -112, -20, -330, dk(c, 0.1), 10)}{Rod(16, -112, 12, -330, dk(c, 0.1), 10)}
          {Shape("M -90 -360 Q -60 -420 20 -412 Q 70 -400 64 -350 Q 40 -320 -20 -320 Q -70 -320 -110 -300 Z", c, { hi: "M -60 -392 Q -20 -408 20 -402" })}
          {rep([0, 1, 2], (i) => <path d={`M ${-60 + i * 30} -360 q 20 -6 36 8`} {...thin} strokeWidth={3.5} />)}
          {Stroke("M 40 -400 Q 90 -470 30 -520 Q 0 -550 30 -566", c, 14, 8)}
          {Shape("M 10 -566 Q 20 -594 46 -588 Q 62 -580 56 -562 Q 40 -552 22 -556 Z", c, { sw: 5 })}
          {Shape("M 54 -578 L 120 -566 L 56 -562 Z", c, { sw: 4 })}
          <circle cx={38} cy={-588} r={7} fill={RED} stroke={INK} strokeWidth={3} />
          <circle cx={40} cy={-574} r={3.5} fill={INK} />
          {Glint(-50, -380, 0.6)}
        </g>
      );
    } },
  // ── scholar's room / exam hall ──────────────────────────────────────────────
  "brush-inkstone-table": { d: "scholar's low writing table with ink stone, brush pot, brushes and a sheet of calligraphy (bàn viết thư pháp, nghiên bút)", r: "lowtable table_set",
    g: { w: 470, h: 250, seat: 120, front: true },
    b: () => <g />,
    f: (_t, v) => {
      const c = pick(v, [WOOD_D, "#4A2A20", LACQ]);
      return (
        <g>
          {rep([-1, 1], (k) => Shape(`M ${k * 200} -96 L ${k * 222} -96 L ${k * 226} 0 L ${k * 196} 0 Q ${k * 204} -40 ${k * 200} -96 Z`, c, { sw: 6 }))}
          {Box(-206, -96, 412, 26, dk(c, 0.15), { sw: 5 })}
          {Box(-230, -124, 460, 30, c, { rx: 8, grain: "h" })}
          {Shape("M -40 -124 L 160 -124 L 170 -134 L -30 -134 Z", PAPER, { sw: 4 })}
          {rep([0, 1, 2, 3], (i) => <path d={`M ${0 + i * 38} -128 q 6 -4 14 -2 m -6 -2 l 2 4`} stroke={INK} strokeWidth={4} strokeLinecap="round" fill="none" />)}
          <circle cx={150} cy={-129} r={4} fill={RED} />
          {Box(-190, -150, 90, 28, DARK, { rx: 8, sw: 5 })}
          <ellipse cx={-160} cy={-148} rx={20} ry={5} fill={INK} />
          {rep([-110, -86, -62], (x, i) => Rod(x + i * 4, -170, x - 6, -236 + i * 8, i === 1 ? "#C9A86A" : BAMBOO, 6))}
          {Shape("M -118 -124 L -122 -186 L -56 -186 L -60 -124 Z", CELADON, { hi: "M -112 -134 L -114 -176" })}
          {Rod(-10, -140, 120, -146, BAMBOO_D, 6)}
          <path d="M 120 -146 l 26 -2 l -26 8 Z" fill={INK} />
          {Box(178, -146, 40, 22, STONE_D, { rx: 6, sw: 4 })}
        </g>
      );
    } },
  "scroll-urn": { d: "blue-and-white porcelain urn stuffed with rolled scrolls and paintings, in a scholar's study (bình đựng tranh cuộn)", r: "",
    g: { w: 250, h: 330 },
    b: (_t, v) => (
      <g>
        {rep([[-46, -300, -12], [-14, -316, -4], [20, -296, 8], [48, -276, 16], [-60, -262, -22]] as const, ([x, y, a], i) =>
          <g transform={`rotate(${a} ${x} -170)`}>
            <rect x={x - 13} y={y} width={26} height={-y - 150} rx={8} fill={PAPER} {...s} strokeWidth={4} />
            <ellipse cx={x} cy={y} rx={13} ry={5} fill={pick(i, [RED_D, WOOD_D, "#2C5E8F"])} stroke={INK} strokeWidth={3} />
          </g>)}
        {Shape("M -70 0 Q -104 -60 -94 -130 Q -84 -166 -54 -178 L 54 -178 Q 84 -166 94 -130 Q 104 -60 70 0 Z", pick(v, [WHITE, "#F2E9D2", "#DDEBEE"]),
          { shade: "M 50 -170 Q 90 -150 92 -110 Q 98 -50 66 0 L 40 0 Z", hi: "M -78 -46 Q -90 -100 -76 -144" })}
        <path d="M -88 -140 L 88 -140 M -94 -40 L 94 -40" stroke="#2F5DA8" strokeWidth={5} />
        {rep([-50, 0, 50], (x) => <path d={`M ${x - 22} -90 q 10 -26 22 0 q 12 26 22 0`} fill="none" stroke="#2F5DA8" strokeWidth={5} strokeLinecap="round" />)}
        {Box(-60, -186, 120, 14, "#E8E0CC", { rx: 6, sw: 5 })}
      </g>
    ) },
  "exam-tent-cot": { d: "candidate's oil-paper exam tent pitched over a bamboo cot (lều chõng đi thi) in the exam yard", r: "seat seat_front",
    g: { w: 520, h: 500, seat: 150 },
    b: (_t, v) => {
      const c = pick(v, ["#C9A86A", "#B8946A", "#D6B97A"]);
      return (
        <g>
          {Shape("M -250 -40 L 0 -470 L 250 -40 Z", c, { hi: "M -200 -90 L -20 -420" })}
          {rep(range(6), (i) => <path d={`M ${-30 - i * 36} ${-420 + i * 60} L ${30 + i * 36} ${-420 + i * 60}`} stroke={dk(c, 0.35)} strokeWidth={3} strokeLinecap="round" />)}
          {Shape("M -180 -150 L 0 -400 L 180 -150 Z", dk(c, 0.55), { sw: 5 })}
          {rep([-1, 1], (k) => Shape(`M ${k * 250} -40 L ${k * 196} -130 Q ${k * 210} -86 ${k * 182} -44 Z`, lt(c, 0.12), { sw: 5 }))}
          {Rod(0, -470, 0, -490, BAMBOO_D, 8)}
          {rep([-1, 1], (k) => Stroke(`M ${k * 250} -40 L ${k * 262} -6`, BAMBOO_D, 4, 5))}
          {rep([-170, -130, 130, 170], (x) => Rod(x, -140, x, 0, BAMBOO, 12))}
          {Box(-200, -152, 400, 24, BAMBOO, { rx: 8 })}
          {rep(range(9), (i) => <path d={`M ${-180 + i * 45} -150 L ${-180 + i * 45} -130`} stroke={BAMBOO_D} strokeWidth={3} />)}
          {Rod(-190, -60, 190, -60, BAMBOO_D, 8)}
          {Box(110, -186, 70, 34, LACQ, { rx: 6, sw: 5 })}
          <path d="M 110 -170 L 180 -170" stroke={GOLD} strokeWidth={4} />
        </g>
      );
    } },
  "oil-lamp-tall-stand": { d: "tall turned wooden lamp stand with a bronze saucer of peanut oil and a flickering wick (cây đèn dầu lạc), glows at night", r: "",
    g: { w: 260, h: 420 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(8, -340, 90, "#FFC75A", 1.2)}
        {Shape("M -80 0 Q -70 -26 -24 -36 L 24 -36 Q 70 -26 80 0 Z", WOOD_D, { sw: 6 })}
        {Rod(0, -36, 0, -296, WOOD, 16)}
        {rep([-80, -170, -250], (y) => <ellipse cx={0} cy={y} rx={18} ry={10} fill={WOOD_L} {...s} strokeWidth={5} />)}
        {Shape("M -60 -300 Q 0 -276 60 -300 L 52 -312 L -52 -312 Z", BRONZE, { sw: 6 })}
        <ellipse cx={0} cy={-311} rx={50} ry={7} fill="#D9B45A" stroke={INK} strokeWidth={3} />
        <path d="M 20 -312 L 30 -320" stroke={INK} strokeWidth={4} />
        <Flame t={t} x={30} y={-318} k={0.3} />
      </g>
    ) },
  // ── village work ────────────────────────────────────────────────────────────
  "treadle-rice-pounder": { d: "foot-treadle rice pounder: a long wooden lever on posts whose pestle head thumps into a stone mortar (cối giã gạo đạp chân)", r: "beside",
    g: { w: 660, h: 320 },
    b: (t) => {
      const a = 7 + 7 * Math.sin(t * 3.2);
      return (
        <g>
          {Rod(68, 0, 68, -160, WOOD_D, 14)}{Rod(96, 0, 96, -160, WOOD_D, 14)}
          {Shape("M -310 0 L -296 -84 L -164 -84 L -150 0 Z", STONE, { hi: "M -290 -16 L -282 -70" })}
          <ellipse cx={-230} cy={-84} rx={66} ry={12} fill={dk(STONE, 0.2)} {...s} strokeWidth={5} />
          <ellipse cx={-230} cy={-86} rx={42} ry={7} fill={CREAM} />
          <g transform={`rotate(${a} 82 -150)`}>
            {Box(-268, -166, 590, 32, WOOD, { rx: 8, grain: "h" })}
            {Box(-250, -150, 40, 104, WOOD_D, { rx: 8, sw: 6 })}
            <rect x={-254} y={-60} width={48} height={16} rx={6} fill={STONE_D} {...s} strokeWidth={4} />
            {Box(266, -174, 50, 12, WOOD_L, { sw: 4 })}
          </g>
          <circle cx={82} cy={-150} r={9} fill={INK} />
          {rep([0, 1, 2], (i) => <ellipse cx={-200 + i * 22} cy={-6 - (i % 2) * 4} rx={9} ry={5} fill={CREAM} stroke={INK} strokeWidth={2.5} />)}
        </g>
      );
    } },
  "stone-quern-mill": { d: "two-stone hand quern on a wooden tray stand, the top stone turned by a peg handle, flour trickling out (cối xay đá)", r: "beside",
    g: { w: 380, h: 330 },
    b: (t) => {
      const a = t * 2.2, px = 92 * Math.sin(a), front = Math.cos(a) > 0;
      const peg = <g>{Rod(px, -230, px, -310, WOOD_L, 12)}</g>;
      return (
        <g>
          {rep([-130, 130], (x) => Box(x - 14, -110, 28, 110, WOOD_D, { sw: 5 }))}
          {Shape("M -180 -120 L 180 -120 L 170 -96 L -170 -96 Z", WOOD, { sw: 6 })}
          <ellipse cx={0} cy={-120} rx={180} ry={20} fill={WOOD_L} {...s} strokeWidth={6} />
          <path d="M 120 -124 q 30 10 40 8" stroke={WHITE} strokeWidth={10} strokeLinecap="round" />
          <ellipse cx={140} cy={-118} rx={30} ry={7} fill={WHITE} stroke={INK} strokeWidth={3} />
          {Box(-112, -180, 224, 58, STONE, { rx: 12 })}
          {!front && peg}
          {Box(-102, -248, 204, 66, STONE_L, { rx: 12 })}
          <ellipse cx={0} cy={-248} rx={102} ry={14} fill={lt(STONE_L, 0.15)} {...s} strokeWidth={5} />
          <ellipse cx={-10} cy={-248} rx={22} ry={6} fill={DARK} />
          {rep([0, 1, 2, 3], (i) => <path d={`M ${-80 + i * 50 + 30 * Math.sin(a + i)} -212 l 14 0`} stroke={STONE_D} strokeWidth={3} strokeLinecap="round" />)}
          {front && peg}
        </g>
      );
    } },
  "kinh-loom-shuttle": { d: "wooden village loom (khung cửi) with warp threads, a woven cloth roll and the shuttle flying back and forth", r: "beside blocking",
    g: { w: 580, h: 520 },
    b: (t, v) => {
      const c = pick(v, ["#3D6B8F", "#C8352E", "#7A4E8C"]), sx = 170 * Math.sin(t * 1.8), heddle = 8 * Math.sin(t * 3.6);
      return (
        <g>
          {Rod(-260, 0, -260, -490, WOOD_D, 16)}{Rod(240, 0, 240, -490, WOOD_D, 16)}
          {Rod(-280, -480, 260, -480, WOOD, 14)}
          {Rod(-250, -440, 230, -440, WOOD_L, 12)}
          {rep(range(22), (i) => <path d={`M ${-220 + i * 20} -440 L ${-220 + i * 20} ${-230}`} stroke={lt(c, 0.5)} strokeWidth={3} />)}
          <g transform={`translate(0 ${heddle})`}>{Box(-240, -350, 460, 16, WOOD_L, { sw: 4 })}
            {rep(range(22), (i) => <circle cx={-220 + i * 20} cy={-342} r={3} fill={INK} />)}</g>
          {Rod(-250, -480, -250, -330, WOOD_D, 6)}{Rod(230, -480, 230, -330, WOOD_D, 6)}
          {Box(-236, -280 - heddle * 0.5, 452, 20, WOOD, { sw: 5 })}
          {Box(-226, -260, 432, 60, c, { flat: true, sw: 5 })}
          {rep(range(4), (i) => <path d={`M -220 ${-250 + i * 14} L 200 ${-250 + i * 14}`} stroke={i % 2 ? lt(c, 0.35) : dk(c, 0.25)} strokeWidth={4} />)}
          {Box(-250, -204, 480, 36, WOOD_L, { rx: 18, grain: "h" })}
          <g transform={`translate(${sx} 0)`}>{Shape("M -44 -300 L 44 -300 L 30 -288 L -30 -288 Z", WOOD_D, { sw: 4 })}
            <ellipse cx={0} cy={-297} rx={14} ry={4} fill={lt(c, 0.4)} /></g>
          {Rod(-260, -120, 240, -120, WOOD_D, 10)}
          {rep([-120, 0, 120], (x, i) => <g transform={`rotate(${i === 1 ? heddle : -heddle} ${x} -30)`}>{Box(x - 36, -40, 72, 16, WOOD, { sw: 4 })}</g>)}
        </g>
      );
    } },
  "silk-reeling-wheel": { d: "silk-reeling wheel turning beside a steaming pot of cocoons on a small fire, the thread running to the reel (guồng ươm tơ)", r: "beside",
    g: { w: 520, h: 440 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(-170, -70, 90, "#FF9A3A", 0.9)}
        {rep([-210, -130], (x) => Box(x - 20, -50, 40, 50, STONE_D, { rx: 10, sw: 5 }))}
        <Flame t={t} x={-170} y={-40} k={0.32} />
        {Shape("M -240 -60 L -100 -60 Q -96 -130 -120 -150 L -220 -150 Q -244 -130 -240 -60 Z", DARK, { hi: "M -228 -80 L -226 -130" })}
        <ellipse cx={-170} cy={-150} rx={52} ry={10} fill="#B9C9C4" {...s} strokeWidth={5} />
        {rep([-190, -168, -146], (x) => <ellipse cx={x} cy={-154} rx={11} ry={7} fill={CREAM} stroke={INK} strokeWidth={3} />)}
        {Steam(t, -170, -160, 0.6)}
        <path d={`M -168 -156 L 0 -330 L ${90} ${-260 - 130}`} fill="none" stroke={CREAM} strokeWidth={3} />
        {rep([-1, 1], (k) => Rod(90 + k * 90, 0, 90, -260, WOOD_D, 14))}
        <g transform={`rotate(${t * 70} 90 -260)`}>
          <circle cx={90} cy={-260} r={140} fill="none" stroke={INK} strokeWidth={16} />
          <circle cx={90} cy={-260} r={140} fill="none" stroke={CREAM} strokeWidth={8} />
          {rep(range(6), (i) => { const a = (i / 6) * Math.PI * 2; return Rod(90, -260, 90 + 136 * Math.cos(a), -260 + 136 * Math.sin(a), WOOD, 8); })}
          <circle cx={90} cy={-260} r={16} fill={WOOD_D} {...s} strokeWidth={5} />
        </g>
        {Rod(0, -330, 0, -40, WOOD_D, 8)}
        {Rod(170, -260, 230, -230, WOOD_L, 8)}
      </g>
    ) },
  "giant-pot-firewood": { d: "giant bronze cooking pot (nồi bảy) on three hearth stones over a crackling firewood fire, steam rising", r: "beside",
    g: { w: 470, h: 500 },
    b: (t, v, night) => {
      const c = pick(v, [BRONZE, DARK, "#7C5A3A"]);
      return (
        <g>
          {Glow(0, -70, night ? 170 : 110, "#FF9A3A", night ? 1.1 : 0.6)}
          {rep([[-150, -12], [-80, 18], [70, 18], [140, -14]] as const, ([x, a]) => <g transform={`rotate(${a} ${x} -20)`}>{Box(x - 80, -36, 160, 26, WOOD_D, { rx: 12, sw: 5 })}</g>)}
          <Flame t={t} x={-50} y={-30} k={0.55} /><Flame t={t + 0.4} x={40} y={-30} k={0.65} />
          {rep([-185, 185], (x) => Box(x - 40, -110, 80, 110, STONE, { rx: 22 }))}
          {Shape("M -200 -110 Q -226 -250 -172 -320 L 172 -320 Q 226 -250 200 -110 Q 0 -78 -200 -110 Z", c,
            { shade: "M -196 -140 Q 0 -110 196 -140 Q 200 -110 196 -108 Q 0 -80 -196 -108 Z", hi: "M -170 -150 Q -196 -240 -156 -300" })}
          {rep([-1, 1], (k) => Stroke(`M ${k * 196} -270 q ${k * 36} 0 ${k * 30} 40`, dk(c, 0.1), 8, 7))}
          {Box(-190, -344, 380, 26, lt(c, 0.12), { rx: 12 })}
          <ellipse cx={0} cy={-340} rx={168} ry={12} fill={CREAM} stroke={INK} strokeWidth={4} />
          {Steam(t, -60, -350, 0.9)}{Steam(t + 1, 70, -350, 0.8)}
          {Glint(-140, -260, 0.8)}
        </g>
      );
    } },
  "prisoner-cage-cart": { d: "wooden prisoner cage on two cart wheels with a shaft for the ox (xe cũi nhốt tù), feudal punishment", r: "inside",
    g: { w: 780, h: 520, seat: 170, front: true },
    b: () => (
      <g>
        {rep([-230, -170, -110, -50, 10, 70, 130, 190, 250], (x) => Rod(x - 10, -170, x - 10, -470, WOOD, 10))}
        {Box(-270, -500, 520, 30, WOOD_D, { grain: "h" })}
        {Box(-280, -196, 540, 30, WOOD_D, { grain: "h" })}
        {Rod(260, -180, 380, -130, WOOD, 12)}
      </g>
    ),
    f: (_t, v) => {
      const c = pick(v, [WOOD_L, WOOD, "#A88A5A"]);
      return (
        <g>
          {rep([-250, 240], (x) => Rod(x, -170, x, -490, c, 18))}
          {rep([-150, -50, 50, 150], (x) => Rod(x, -176, x, -486, c, 10))}
          {Rod(-250, -330, 240, -330, c, 8)}
          {Box(-270, -180, 530, 34, dk(c, 0.12), { grain: "h" })}
          {rep([-180, 170], (x) => <g>
            <circle cx={x} cy={-86} r={86} fill={WOOD_L} {...s} />
            <circle cx={x} cy={-86} r={64} fill="none" stroke={INK} strokeWidth={5} />
            {rep(range(4), (i) => { const a = (i * Math.PI) / 4; return <path d={`M ${x + 64 * Math.cos(a)} ${-86 + 64 * Math.sin(a)} L ${x - 64 * Math.cos(a)} ${-86 - 64 * Math.sin(a)}`} stroke={INK} strokeWidth={6} />; })}
            <circle cx={x} cy={-86} r={16} fill={WOOD_D} {...s} strokeWidth={5} /></g>)}
          {rep([-60, 40], (x) => <g>{Rivet(x, -330, 8, "#5A5A5A")}</g>)}
          <path d="M -30 -330 q 14 26 30 0 q 14 26 30 0" fill="none" stroke={DARK} strokeWidth={6} />
        </g>
      );
    } },
  "tribunal-desk": { d: "mandarin's tribunal desk (án thư công đường) draped in red cloth, with command tallies in a holder, a seal box and the gavel block", r: "table table_set",
    g: { w: 510, h: 440, seat: 270, front: true },
    b: () => <g />,
    f: (_t, v) => {
      const c = pick(v, [RED, "#2C5E8F", "#C99A2E"]);
      return (
        <g>
          {rep([-214, 214], (x) => Box(x - 14, -60, 28, 60, WOOD_D, { sw: 5 }))}
          {Box(-244, -290, 488, 30, LACQ, { rx: 6, grain: "h" })}
          {Shape("M -232 -262 L 232 -262 L 222 -50 L -222 -50 Z", c, { shade: "M -226 -110 L 226 -110 L 222 -50 L -222 -50 Z" })}
          <path d="M -226 -240 L 226 -240 M -222 -72 L 222 -72" stroke={GOLD} strokeWidth={8} />
          <circle cx={0} cy={-156} r={46} fill={YELLOW} {...s} strokeWidth={5} />
          <path d="M -20 -170 L 20 -170 M -20 -150 L 20 -150 M 0 -186 L 0 -130" stroke={RED_D} strokeWidth={6} strokeLinecap="round" />
          {rep([0, 1, 2, 3], (i) => <g transform={`rotate(${(i - 1.5) * 8} 150 -300)`}>{Box(140, -400, 20, 110, i % 2 ? RED : YELLOW, { rx: 4, sw: 4, flat: true })}</g>)}
          {Box(118, -376, 64, 88, LACQ, { rx: 8 })}
          {Box(-196, -330, 84, 42, GOLD, { rx: 6, sw: 5 })}
          <rect x={-176} y={-346} width={44} height={18} rx={6} fill={RED} {...s} strokeWidth={4} />
          {Box(-70, -312, 80, 24, WOOD_D, { rx: 6, sw: 5 })}
          {Box(30, -344, 34, 56, CELADON, { rx: 6, sw: 4 })}
          {rep([38, 50], (x) => <path d={`M ${x} -344 L ${x + 4} -380`} stroke={BAMBOO_D} strokeWidth={5} strokeLinecap="round" />)}
        </g>
      );
    } },
  "herb-drawer-chest": { d: "Eastern-medicine herb cabinet with rows of small labelled drawers and jars on top (tủ thuốc bắc)", r: "",
    g: { w: 500, h: 690 },
    b: (_t, v) => {
      const c = pick(v, [WOOD, WOOD_D, "#7A4A2A"]);
      return (
        <g>
          {rep([-200, 200], (x) => Box(x - 22, -40, 44, 40, dk(c, 0.2), { sw: 5 }))}
          {Box(-240, -610, 480, 576, c, { grain: "v" })}
          {Box(-252, -628, 504, 24, dk(c, 0.15), { rx: 6 })}
          {rep(range(48), (i) => { const col = i % 6, row = Math.floor(i / 6), x = -220 + col * 73.3, y = -590 + row * 68;
            return <g>
              <rect x={x} y={y} width={66} height={60} rx={4} fill={lt(c, 0.12)} {...s} strokeWidth={4} />
              <rect x={x + 16} y={y + 8} width={34} height={22} fill={PAPER} stroke={INK} strokeWidth={2} />
              <path d={`M ${x + 24} ${y + 14} l 18 0 m -14 7 l 10 0`} stroke={INK} strokeWidth={2.5} />
              <circle cx={x + 33} cy={y + 44} r={6} fill={GOLD} stroke={INK} strokeWidth={3} />
            </g>; })}
          {rep([[-150, "#E8E0CC"], [-60, CELADON], [130, "#C2703A"]] as const, ([x, col], i) =>
            Shape(`M ${x - 30} -628 Q ${x - 40} -660 ${x - 20} -676 L ${x + 20} -676 Q ${x + 40} -660 ${x + 30} -628 Z`, col, { sw: 5 }))}
          {rep([-150, -60, 130], (x) => <rect x={x - 22} y={-688} width={44} height={14} rx={5} fill={RED_D} {...s} strokeWidth={4} />)}
        </g>
      );
    } },
  "fortune-teller-mat": { d: "roadside fortune teller's straw mat with three coins, a tortoise shell, a book of omens, a little lamp and a hanging cloth sign (thầy bói)", r: "",
    g: { w: 520, h: 410 },
    b: (t, _v, night) => (
      <g>
        {Rod(-210, 0, -210, -380, BAMBOO_D, 10)}
        {Rod(-210, -370, -110, -370, BAMBOO_D, 6)}
        <g transform={`rotate(${sway(t, 2)} -160 -370)`}>
          {Shape("M -196 -366 L -124 -366 L -124 -210 L -160 -190 L -196 -210 Z", WHITE, { sw: 5 })}
          {rep([0, 1, 2], (i) => <path d={`M -172 ${-340 + i * 40} q 12 -6 24 0 m -12 -8 l 0 20`} stroke={i === 1 ? RED : INK} strokeWidth={5} strokeLinecap="round" fill="none" />)}
        </g>
        {Shape("M -240 0 L -196 -70 L 196 -70 L 240 0 Z", STRAW, { shade: "M -232 -14 L 232 -14 L 240 0 L -240 0 Z" })}
        {rep(range(9), (i) => <path d={`M ${-200 + i * 50} -66 L ${-220 + i * 55} -4`} stroke={dk(STRAW, 0.35)} strokeWidth={2.5} />)}
        {rep([-60, -20, 20], (x, i) => <g><ellipse cx={x} cy={-30 - (i % 2) * 8} rx={17} ry={8} fill={GOLD} {...s} strokeWidth={3} /><rect x={x - 4} y={-34 - (i % 2) * 8} width={8} height={8} fill={INK} /></g>)}
        {Shape("M 50 -40 Q 60 -100 110 -100 Q 160 -100 170 -40 Z", "#7A6040", { hi: "M 70 -60 Q 80 -90 110 -92" })}
        <path d="M 80 -40 L 96 -90 M 140 -40 L 126 -90 M 70 -70 L 150 -70" {...thin} strokeWidth={3} />
        {Box(-170, -66, 80, 26, "#C9A86A", { rx: 4, sw: 4 })}
        <path d="M -130 -66 L -130 -40" stroke={INK} strokeWidth={3} />
        {night && Glow(196, -86, 60, "#FFC75A", 1)}
        <ellipse cx={196} cy={-56} rx={20} ry={7} fill={BRONZE} {...s} strokeWidth={4} />
        <Flame t={t} x={196} y={-60} k={0.2} />
      </g>
    ) },
  "spirit-tablet-shrine": { d: "family spirit-tablet shrine: a red lacquered cabinet with the wooden ancestral tablet, two candles and smoking incense (bài vị)", r: "beside",
    g: { w: 380, h: 520 },
    b: (t, v, night) => {
      const c = pick(v, [LACQ, "#3A2A22", "#7A2A1E"]);
      return (
        <g>
          {night && Glow(0, -320, 160, "#FFC75A", 0.6)}
          {rep([-140, 140], (x) => Box(x - 14, -230, 28, 230, dk(c, 0.2), { sw: 5 }))}
          {Box(-170, -256, 340, 28, c, { rx: 6 })}
          {Shape("M -150 -230 L 150 -230 L 140 -120 L -140 -120 Z", RED, { sw: 6 })}
          <path d="M -146 -208 L 146 -208" stroke={GOLD} strokeWidth={6} />
          {Box(-90, -440, 180, 184, c, { rx: 6 })}
          <rect x={-66} y={-418} width={132} height={150} fill={dk(c, 0.5)} {...s} strokeWidth={5} />
          {Shape("M -32 -270 L -32 -380 Q 0 -408 32 -380 L 32 -270 Z", "#C99A5A", { hi: "M -22 -290 L -22 -372" })}
          {rep([0, 1, 2, 3], (i) => <path d={`M -8 ${-370 + i * 24} l 16 0`} stroke={GOLD} strokeWidth={4} />)}
          {Shape("M -120 -440 Q -60 -470 0 -476 Q 60 -470 120 -440 Q 0 -452 -120 -440 Z", GOLD, { sw: 6 })}
          {rep([-1, 1], (k) => Stroke(`M ${k * 118} -442 q ${k * 18} -4 ${k * 14} -28`, GOLD, 6, 6))}
          {rep([-130, 130], (x) => <g>{Box(x - 10, -276, 20, 20, GOLD, { sw: 4 })}
            <rect x={x - 8} y={-322} width={16} height={46} rx={4} fill={RED} {...s} strokeWidth={4} />
            <Flame t={t + x} x={x} y={-322} k={0.16} /></g>)}
          {IncenseBowl(t, 0, -256)}
        </g>
      );
    } },
  "bong-fish-well": { d: "old brick village well where Tấm's golden goby fish (cá bống) leaps out of the water, with a rope and bucket on a frame", r: "beside",
    g: { w: 400, h: 440 },
    b: (t) => {
      const j = Math.max(0, Math.sin(t * 1.6)), fy = -170 - j * 150, rip = (t * 0.8) % 1;
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 170, -140, k * 170, -400, WOOD_D, 14))}
          {Rod(-190, -392, 190, -392, WOOD, 12)}
          <circle cx={60} cy={-392} r={14} fill={WOOD_L} {...s} strokeWidth={5} />
          <path d={`M 72 -392 L 72 ${-270 + 6 * Math.sin(t * 2)}`} stroke={INK} strokeWidth={4} />
          {Shape(`M 54 ${-270 + 6 * Math.sin(t * 2)} L 90 ${-270 + 6 * Math.sin(t * 2)} L 86 ${-230 + 6 * Math.sin(t * 2)} L 58 ${-230 + 6 * Math.sin(t * 2)} Z`, WOOD_L, { sw: 5 })}
          <ellipse cx={0} cy={-150} rx={150} ry={34} fill={dk(STONE, 0.1)} {...s} />
          <ellipse cx={0} cy={-148} rx={120} ry={22} fill={WATER} stroke={INK} strokeWidth={4} />
          <ellipse cx={-30} cy={-148} rx={30 + rip * 60} ry={(30 + rip * 60) * 0.18} fill="none" stroke={WHITE} strokeWidth={3} opacity={1 - rip} />
          {j > 0.06 && <g transform={`translate(-30 ${fy}) rotate(${-60 + 120 * ((t * 1.6 / Math.PI) % 2 > 1 ? 1 : (t * 1.6 / Math.PI) % 1)})`}>
            {Shape("M -40 0 Q -10 -22 30 -6 L 46 -18 L 44 14 L 30 6 Q -10 22 -40 0 Z", "#E8A83A", { hi: "M -26 -6 Q 0 -16 22 -8" })}
            <circle cx={-26} cy={-3} r={4} fill={INK} />
          </g>}
          {Shape("M -150 -150 L -150 0 L 150 0 L 150 -150 Q 0 -110 -150 -150 Z", "#B5643C", { shade: "M -150 -26 L 150 -26 L 150 0 L -150 0 Z" })}
          {rep(range(3), (r) => <path d={`M -150 ${-110 + r * 36} Q 0 ${-74 + r * 36} 150 ${-110 + r * 36}`} fill="none" stroke={dk("#B5643C", 0.35)} strokeWidth={3} />)}
          {rep(range(10), (i) => <path d={`M ${-136 + i * 30 + (i % 2) * 8} ${-118 + 8 * Math.sin(i * 0.3)} l 0 30`} stroke={dk("#B5643C", 0.35)} strokeWidth={3} />)}
          {Tuft(-160, 1)}{Tuft(160, 0.9)}
        </g>
      );
    } },
  "monochord-zither": { d: "đàn bầu, the Vietnamese one-string monochord on a low stand, its single string trembling, with a gourd on the flexible rod", r: "beside",
    g: { w: 580, h: 330 },
    b: (t) => {
      const q = 3 * Math.sin(t * 40);
      return (
        <g>
          {rep([-200, 200], (x) => <g>{Rod(x - 30, 0, x, -80, WOOD_D, 10)}{Rod(x + 30, 0, x, -80, WOOD_D, 10)}</g>)}
          {Box(-270, -134, 540, 54, WOOD_L, { rx: 22, grain: "h" })}
          <ellipse cx={140} cy={-110} rx={16} ry={10} fill={DARK} />
          {Rod(-230, -136, -210, -300, BAMBOO_D, 8)}
          {Shape("M -246 -170 Q -262 -196 -238 -210 Q -228 -232 -212 -214 Q -190 -196 -206 -168 Q -226 -156 -246 -170 Z", "#D9B45A", { sw: 5 })}
          <path d={`M -212 -290 Q 30 ${-210 + q} 254 -140`} fill="none" stroke="#E8E0CC" strokeWidth={3} />
          <path d={`M -212 -290 Q 30 ${-210 + q} 254 -140`} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.6} />
          {Rivet(254, -140, 8, GOLD)}
          {Rod(120, -150, 160, -170, BAMBOO, 5)}
        </g>
      );
    } },
  // ── citadel / war ───────────────────────────────────────────────────────────
  "magic-crossbow-stand": { d: "An Dương Vương's magic crossbow (nỏ thần) with the golden turtle-claw trigger, on a wooden display stand with arrows", r: "",
    g: { w: 440, h: 440 },
    b: (t) => {
      const p = 0.5 + 0.5 * Math.sin(t * 2.4);
      return (
        <g>
          {Glow(-20, -260, 150, "#FFE08A", 0.4 + 0.4 * p)}
          {rep([-1, 1], (k) => <g>{Rod(k * 140, 0, k * 90, -230, WOOD_D, 14)}{Rod(k * 40, 0, k * 90, -230, WOOD_D, 14)}</g>)}
          {Rod(-160, -230, 160, -230, WOOD, 10)}
          <path d="M 120 -380 L -70 -262 L 120 -146" fill="none" stroke={INK} strokeWidth={4} />
          {Stroke("M 120 -380 Q 180 -262 120 -146", WOOD_D, 14, 8)}
          {rep([-1, 1], (k) => <circle cx={120} cy={-263 + k * 117} r={8} fill={GOLD} {...s} strokeWidth={3} />)}
          {Box(-200, -276, 340, 30, WOOD_L, { rx: 8, grain: "h" })}
          <path d="M -170 -264 L 110 -264" stroke={GOLD} strokeWidth={4} />
          {Shape("M -90 -246 Q -100 -210 -80 -196 L -60 -210 L -58 -246 Z", WOOD_D, { sw: 5 })}
          {Shape("M -86 -280 Q -84 -310 -60 -312 Q -40 -300 -46 -276 Z", GOLD, { sw: 5 })}
          {rep([0, 1, 2], (i) => <path d={`M ${-78 + i * 10} -302 l -4 -14`} stroke={INK} strokeWidth={4} strokeLinecap="round" />)}
          {rep([0, 1, 2], (i) => <g>{Rod(150 + i * 18, -14, 190 + i * 10, -200, BAMBOO, 5)}
            <path d={`M ${186 + i * 10} -196 l 8 -28 l 6 28 Z`} fill={METAL_GREY} {...s} strokeWidth={3} /></g>)}
          {Shape("M 140 0 L 136 -90 L 230 -90 L 226 0 Z", "#7A5A3A", { sw: 5 })}
          <g opacity={p}>{Glint(-40, -320, 0.7)}</g>
        </g>
      );
    } },
  "halberd-rack-banners": { d: "army weapon rack of spears, halberds and a guandao blade with red horsehair tassels and two waving pennants (giá binh khí)", r: "",
    g: { w: 580, h: 650 },
    b: (t, v) => {
      const flag = pick(v, [YELLOW, RED, "#2C5E8F"]);
      return (
        <g>
          {rep([-240, 240], (x) => Rod(x, 0, x, -310, WOOD_D, 16))}
          {Rod(-260, -290, 260, -290, WOOD, 14)}
          {rep([-180, -110, -40, 30, 100, 170], (x, i) => (
            <g>
              {Rod(x, -16, x, -560, i % 2 ? WOOD_L : LACQ, 8)}
              {i === 2
                ? Shape(`M ${x - 4} -540 Q ${x + 50} -560 ${x + 44} -610 Q ${x + 20} -600 ${x - 4} -630 Z`, METAL_GREY, { sw: 5 })
                : i === 4
                  ? <g>{Shape(`M ${x} -630 L ${x + 12} -580 L ${x - 12} -580 Z`, METAL_GREY, { sw: 4 })}{Shape(`M ${x + 6} -580 Q ${x + 46} -590 ${x + 40} -550 Q ${x + 20} -560 ${x + 6} -556 Z`, METAL_GREY, { sw: 4 })}</g>
                  : Shape(`M ${x} -630 L ${x + 13} -582 L ${x} -566 L ${x - 13} -582 Z`, METAL_GREY, { sw: 4 })}
              {i !== 2 && rep([-1, 0, 1], (k) => <path d={`M ${x} -562 q ${k * 10 + sway(t, 3, i)} 14 ${k * 12 + sway(t, 5, i)} 34`} stroke={RED} strokeWidth={7} strokeLinecap="round" fill="none" />)}
            </g>
          ))}
          {rep([[-180, 0], [170, 2]] as const, ([x, ph]) => <g>{Pennant(t, x, -540, x < 0 ? -66 : 66, 76, flag, ph)}</g>)}
          {Rod(-250, -80, 250, -80, WOOD, 12)}
        </g>
      );
    } },
  "citadel-gate-tower": { d: "ancient citadel gate: thick stone wall with an arched gateway, a plaque, crenellations and a two-roofed watch pavilion on top, banner flying (cổng thành)", r: "blocking",
    g: { w: 1000, h: 900 },
    b: (t, v) => {
      const c = pick(v, [STONE, "#A89A84", "#8C8478"]), flag = pick(v, [YELLOW, RED, "#2C5E8F"], 2);
      return (
        <g>
          {Rod(440, -500, 440, -760, WOOD_D, 10)}
          {Pennant(t, 440, -756, 110, 100, flag)}
          {rep(range(11), (i) => Box(-470 + i * 88, -500, 60, 46, c, { rx: 4, sw: 6 }))}
          {Box(-480, -460, 960, 460, c)}
          {Stones(-476, -456, 952, 452, c, { row: 64, seed: 7 })}
          <path d="M -120 0 L -120 -230 Q -120 -340 0 -340 Q 120 -340 120 -230 L 120 0 Z" fill={DARK} {...s} />
          {rep([-1, 1], (k) => Shape(`M ${k * 6} -4 L ${k * 6} -320 Q ${k * 60} -312 ${k * 108} -250 L ${k * 108} -4 Z`, LACQ, { sw: 5 }))}
          {rep(range(12), (i) => <circle cx={(i % 2 ? 1 : -1) * (30 + (Math.floor(i / 2) % 3) * 30)} cy={-220 + Math.floor(i / 6) * 100} r={6} fill={GOLD} stroke={INK} strokeWidth={2.5} />)}
          <path d="M -140 0 L -140 -230 Q -140 -360 0 -360 Q 140 -360 140 -230 L 140 0" fill="none" stroke={dk(c, 0.25)} strokeWidth={14} />
          {Box(-80, -440, 160, 60, "#2A3A5A", { rx: 4, sw: 6 })}
          {rep([-44, 0, 44], (x) => <path d={`M ${x - 12} -424 l 24 0 m -12 -6 l 0 28 m -10 -10 l 20 0`} stroke={GOLD} strokeWidth={4} strokeLinecap="round" fill="none" />)}
          {Box(-300, -520, 600, 22, dk(c, 0.1), { sw: 6 })}
          {rep([-270, -130, 130, 270], (x) => Rod(x, -520, x, -630, RED, 14))}
          {rep([-200, 0, 200], (x) => <rect x={x - 50} y={-610} width={100} height={70} fill={PAPER} {...s} strokeWidth={4} />)}
          {Eave(-370, 370, -630, 90, "#5A4A3E")}
          {rep([-120, 120], (x) => Rod(x, -720, x, -780, RED, 12))}
          {Eave(-240, 240, -770, 80, "#5A4A3E")}
        </g>
      );
    } },
  "bamboo-lookout-post": { d: "bamboo frontier lookout tower with a railed platform, thatched roof, alarm gong and a torch burning at night (chòi canh)", r: "blocking",
    g: { w: 440, h: 880 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(140, -700, 120, "#FFB04A", 1)}
        {Rod(-170, 0, -110, -620, BAMBOO, 16)}{Rod(170, 0, 110, -620, BAMBOO, 16)}
        {Rod(-160, -100, 150, -380, BAMBOO_D, 9)}{Rod(160, -100, -150, -380, BAMBOO_D, 9)}
        {Rod(-140, -380, 130, -560, BAMBOO_D, 9)}{Rod(140, -380, -130, -560, BAMBOO_D, 9)}
        {Rod(-160, -380, 160, -380, BAMBOO, 10)}
        {Box(-160, -640, 320, 26, BAMBOO, { rx: 8 })}
        {rep([-150, 150], (x) => Rod(x, -640, x, -780, BAMBOO_D, 10))}
        {Rod(-150, -700, 150, -700, BAMBOO, 8)}
        {rep(range(7), (i) => Rod(-120 + i * 40, -640, -120 + i * 40, -700, BAMBOO_D, 4))}
        {Shape("M -210 -760 L 0 -870 L 210 -760 Q 0 -780 -210 -760 Z", STRAW, { hi: "M -160 -776 L -20 -850" })}
        {rep(range(9), (i) => <path d={`M ${-180 + i * 45} -766 l ${-4} 18`} stroke={dk(STRAW, 0.4)} strokeWidth={4} strokeLinecap="round" />)}
        <g transform={`rotate(${sway(t, 4)} -60 -760)`}>
          <path d="M -60 -760 L -60 -730" stroke={INK} strokeWidth={4} />
          <circle cx={-60} cy={-706} r={26} fill={GOLD} {...s} strokeWidth={5} />
          <circle cx={-60} cy={-706} r={9} fill={dk(GOLD, 0.3)} />
        </g>
        {Rod(150, -640, 140, -730, WOOD_D, 8)}
        {night ? <Flame t={t} x={140} y={-730} k={0.36} /> : <path d="M 128 -746 L 152 -746 L 146 -730 L 134 -730 Z" fill={DARK} {...s} strokeWidth={4} />}
        {Tuft(-180, 1.1)}{Tuft(180, 1)}
      </g>
    ) },
  "nghe-guardian-pair": { d: "pair of Vietnamese stone lion-dogs (nghê đá) with curly manes sitting on plinths, guarding a temple or palace gate", r: "",
    g: { w: 720, h: 380 },
    b: (_t, v) => {
      const c = pick(v, [STONE_L, STONE, "#A9B0A0"]);
      return (
        <g>
          {rep([-1, 1], (d) => <g>
            {Box(d * 250 - 100, -110, 200, 110, dk(c, 0.15), { rx: 4 })}
            {Box(d * 250 - 110, -126, 220, 22, c, { rx: 4, sw: 6 })}
            <rect x={d * 250 - 60} y={-86} width={120} height={50} rx={8} fill="none" stroke={dk(c, 0.45)} strokeWidth={4} />
            <g transform={`translate(${d * 250 - d * 6} -126) scale(${-d * 0.95} 0.95)`}>{Nghe(c)}</g>
          </g>)}
        </g>
      );
    } },
  "carp-spout-fountain": { d: "stone basin fountain with a leaping carp turning into a dragon (cá chép hóa rồng) spouting water in an arc", r: "",
    g: { w: 470, h: 440 },
    b: (t, v) => {
      const c = pick(v, ["#E8893A", GOLD, STONE_L]), off = -t * 160;
      return (
        <g>
          {Shape("M -50 -110 Q -70 -180 -20 -210 L 30 -210 Q 70 -180 50 -110 Z", STONE, { hi: "M -40 -130 Q -50 -170 -20 -196" })}
          <g transform="rotate(-12 0 -300)">
            {Shape("M -10 -200 Q -60 -260 -30 -330 Q 0 -390 40 -410 Q 60 -380 50 -330 Q 40 -260 20 -200 Z", c, { hi: "M -30 -260 Q -40 -320 -10 -370" })}
            {Shape("M -10 -200 L -50 -170 L 0 -186 L 40 -168 L 20 -200 Z", dk(c, 0.15), { sw: 5 })}
            {rep(range(5), (i) => <path d={`M ${-20 + (i % 2) * 18} ${-240 - i * 30} q 10 -10 20 0`} {...thin} strokeWidth={3} />)}
            {rep([-1, 1], (k) => Shape(`M ${k * 30 + 10} -300 Q ${k * 70 + 10} -310 ${k * 64 + 10} -276 Z`, lt(c, 0.2), { sw: 4 }))}
            <circle cx={28} cy={-380} r={6} fill={INK} />
            {Stroke("M 34 -404 q 26 -16 40 -4", dk(c, 0.2), 4, 5)}
          </g>
          <path d="M 60 -408 Q 170 -440 190 -130" fill="none" stroke={WATER} strokeWidth={12} strokeLinecap="round" strokeDasharray="34 16" strokeDashoffset={off} />
          <path d="M 60 -408 Q 170 -440 190 -130" fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" strokeDasharray="14 36" strokeDashoffset={off} opacity={0.8} />
          {Shape("M -220 -110 L 220 -110 L 200 0 L -200 0 Z", STONE, { shade: "M -212 -30 L 212 -30 L 200 0 L -200 0 Z" })}
          {Box(-232, -132, 464, 26, STONE_L, { rx: 8 })}
          <path d="M -210 -120 Q 0 -110 210 -120" stroke={WATER} strokeWidth={6} opacity={0.8} />
          {rep([0, 1], (i) => { const p = (t * 0.9 + i * 0.5) % 1; return <ellipse cx={190} cy={-122} rx={10 + p * 40} ry={(10 + p * 40) * 0.25} fill="none" stroke={WHITE} strokeWidth={3} opacity={1 - p} />; })}
          {rep([-130, 0, 130], (x) => <rect x={x - 40} y={-86} width={80} height={50} rx={10} fill="none" stroke={STONE_D} strokeWidth={4} />)}
        </g>
      );
    } },
  // ── temple / village landmarks ──────────────────────────────────────────────
  "lotus-water-pavilion": { d: "water pavilion on stilts in a lotus pond (thủy đình), red columns, curved tiled roof, ripples and lotus flowers", r: "blocking",
    g: { w: 900, h: 770 },
    b: (t, v) => {
      const roof = pick(v, ["#5A4A3E", "#8E4A2E", "#3E5A4A"]);
      return (
        <g>
          {Shape("M -440 0 Q -450 -70 -380 -80 L 380 -80 Q 450 -70 440 0 Z", "#6FA8B8", { hi: "M -400 -64 L 380 -64" })}
          {rep([-260, -130, 0, 130, 260], (x) => Rod(x, -40, x, -230, WOOD_D, 14))}
          {Box(-310, -250, 620, 30, WOOD, { grain: "h" })}
          {rep([-260, -110, 110, 260], (x) => Rod(x, -250, x, -500, RED, 16))}
          {Rod(-300, -320, -110, -320, LACQ, 8)}{Rod(110, -320, 300, -320, LACQ, 8)}
          {rep([-260, -230, -200, -170, -140, 140, 170, 200, 230, 260], (x) => Rod(x, -250, x, -320, LACQ, 5))}
          {rep([-1, 1], (k) => <rect x={k > 0 ? 110 : -260} y={-500} width={150} height={20} fill={GOLD} {...s} strokeWidth={4} />)}
          {Eave(-370, 370, -500, 120, roof)}
          {Rod(-80, -620, -80, -650, RED, 10)}{Rod(80, -620, 80, -650, RED, 10)}
          {Eave(-160, 160, -650, 80, roof)}
          {rep([[-380, -30, 0], [-300, -50, 1], [330, -36, 2], [380, -60, 3], [-200, -18, 4], [220, -16, 5]] as const, ([x, y, i]) =>
            <g>{Shape(`M ${x - 50} ${y} Q ${x} ${y - 24} ${x + 50} ${y} Q ${x} ${y + 14} ${x - 50} ${y} Z`, LEAF, { sw: 5 })}
              {i % 2 === 1 && <g transform={`translate(${x} ${y - 8}) rotate(${sway(t, 3, i)})`}>
                {rep([-1, 0, 1], (k) => <path d={`M 0 0 Q ${k * 26} -20 ${k * 12} -48 Q ${k * 4} -30 0 0 Z`} fill={PINK} {...s} strokeWidth={4} />)}</g>}</g>)}
          {rep(range(5), (i) => <path d={`M ${-300 + i * 150 + 16 * Math.sin(t * 1.3 + i)} ${-40 + (i % 2) * 14} q 14 -8 28 0 q 14 8 28 0`} fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.75} />)}
        </g>
      );
    } },
  "moon-gate-wall": { d: "plastered garden wall with a round moon gate (cổng tròn), tiled coping and a stone plinth, in a palace or scholar's garden", r: "blocking",
    g: { w: 920, h: 540 },
    b: (_t, v) => {
      const c = pick(v, [PLASTER, "#E8D2A6", "#D9DDE0"]);
      const hole = "M -190 -200 A 190 190 0 1 0 190 -200 A 190 190 0 1 0 -190 -200 Z";
      return (
        <g>
          <path d={`M -440 0 L -440 -440 L 440 -440 L 440 0 Z ${hole}`} fill={c} fillRule="evenodd" />
          <path d={`M -440 -60 L 440 -60 L 440 0 L -440 0 Z`} fill={STONE} />
          <path d={`M -440 0 L -440 -440 L 440 -440 L 440 0 Z ${hole}`} fill="none" {...s} />
          {rep([-1, 1], (k) => <rect x={k > 0 ? 260 : -360} y={-340} width={100} height={100} rx={8} fill={dk(c, 0.1)} {...s} strokeWidth={5} />)}
          {rep([-1, 1], (k) => <path d={`M ${k * 310 - 50} -290 L ${k * 310 + 50} -290 M ${k * 310} -340 L ${k * 310} -240 M ${k * 310 - 35} -325 L ${k * 310 + 35} -255 M ${k * 310 + 35} -325 L ${k * 310 - 35} -255`} stroke={INK} strokeWidth={4} />)}
          <circle cx={0} cy={-200} r={200} fill="none" stroke={INK} strokeWidth={26} />
          <circle cx={0} cy={-200} r={200} fill="none" stroke={STONE_L} strokeWidth={14} />
          <path d="M -440 -60 L -196 -60 M 196 -60 L 440 -60" stroke={INK} strokeWidth={5} />
          {Shape("M -470 -440 L 470 -440 L 450 -478 Q 0 -500 -450 -478 Z", "#5A4A3E", { sw: 6 })}
          {rep(range(22), (i) => <path d={`M ${-440 + i * 42} -444 l 0 -30`} stroke={dk("#5A4A3E", 0.4)} strokeWidth={3} />)}
          <rect x={-450} y={-512} width={900} height={18} rx={8} fill="#4A3C32" {...s} strokeWidth={5} />
          {Box(-130, -12, 260, 12, STONE_D, { sw: 4, flat: true })}
        </g>
      );
    } },
  "banyan-root-shrine": { d: "village banyan tree with hanging aerial roots and a tiny shrine (miếu) at its foot, incense smoking", r: "blocking",
    g: { w: 740, h: 930 },
    b: (t) => (
      <g>
        {Shape("M -110 0 Q -70 -60 -70 -200 Q -80 -420 -170 -560 L -120 -580 Q -40 -470 0 -470 Q 40 -480 110 -600 L 160 -570 Q 70 -420 80 -200 Q 80 -60 130 0 Z", "#7A5A3A",
          { hi: "M -54 -60 Q -56 -260 -110 -480" })}
        {rep([[-140, -20], [150, -10], [-200, 0]] as const, ([x]) => Stroke(`M ${x * 0.5} -60 Q ${x * 0.8} -20 ${x} 0`, "#6A4A2E", 12, 8))}
        {Blobs([[-200, -660, 150], [40, -740, 170], [230, -640, 140], [-60, -600, 130], [120, -560, 110]], LEAF)}
        {rep([-250, -180, 190, 260, 300], (x, i) => <path d={`M ${x} -560 q ${sway(t, 6, i)} ${160 + i * 20} ${sway(t, 4, i) - 6} ${280 + i * 30}`} fill="none" stroke="#6A4A2E" strokeWidth={5} strokeLinecap="round" />)}
        {Box(-110, -40, 220, 40, STONE, { rx: 4 })}
        {Box(-80, -190, 160, 150, "#E3C27A")}
        <path d="M -42 -40 L -42 -130 Q 0 -160 42 -130 L 42 -40 Z" fill={DARK} {...s} strokeWidth={5} />
        <rect x={-24} y={-90} width={48} height={50} fill={LACQ} {...s} strokeWidth={4} />
        {Eave(-100, 100, -190, 60, "#8E4A2E")}
        {IncenseBowl(t, 0, -40, BRONZE)}
        {Tuft(-150, 1.1)}{Tuft(160, 1)}
      </g>
    ) },
  "tortoise-stele": { d: "carved stone stele standing on the back of a stone tortoise (bia đá trên lưng rùa), like the doctors' steles at the Temple of Literature", r: "",
    g: { w: 440, h: 600 },
    b: (_t, v) => {
      const c = pick(v, [STONE_L, STONE, "#B5AC98"]);
      return (
        <g>
          {Shape("M -190 -20 Q -180 -170 0 -180 Q 170 -170 180 -40 L 180 -20 Z", c, { shade: "M -188 -40 L 180 -40 L 180 -20 L -190 -20 Z", hi: "M -160 -60 Q -150 -150 -20 -164" })}
          {rep([-120, -40, 40, 120], (x) => <path d={`M ${x - 30} -100 l 30 -40 l 30 40 l -30 40 Z`} fill="none" stroke={dk(c, 0.35)} strokeWidth={4} />)}
          {Shape("M 170 -70 Q 240 -110 260 -70 Q 270 -30 200 -30 Z", c, { sw: 6 })}
          <circle cx={238} cy={-76} r={5} fill={INK} />
          {rep([-150, 120], (x) => Box(x - 22, -26, 44, 26, dk(c, 0.15), { rx: 8, sw: 5 }))}
          {Shape("M -80 -160 L -80 -500 Q -80 -580 0 -580 Q 80 -580 80 -500 L 80 -160 Z", lt(c, 0.08), { hi: "M -66 -180 L -66 -500" })}
          <circle cx={0} cy={-520} r={30} fill="none" stroke={dk(c, 0.35)} strokeWidth={5} />
          {Stroke("M -50 -500 q 20 -40 50 -60 q 30 20 50 60", dk(c, 0.25), 4, 0)}
          {rep(range(5), (col) => <g>{rep(range(9), (r) => <path d={`M ${-50 + col * 25} ${-460 + r * 30} l 10 0`} stroke={dk(c, 0.45)} strokeWidth={4} strokeLinecap="round" />)}</g>)}
        </g>
      );
    } },
  "bronze-tripod-censer": { d: "large three-legged bronze incense cauldron with ear handles and a lion-knob lid, smoke curling out (đỉnh đồng)", r: "beside",
    g: { w: 290, h: 440 },
    b: (t, v) => {
      const c = pick(v, [BRONZE, "#6E5A3A", GOLD]);
      return (
        <g>
          {Smoke(t, -30, -350, 80)}{Smoke(t + 1.3, 30, -350, 80)}
          {rep([-1, 0, 1], (k) => Shape(`M ${k * 80 - 12} -120 L ${k * 80 + 12} -120 L ${k * 92 + 10} 0 L ${k * 92 - 16} 0 Z`, dk(c, k === 0 ? 0.25 : 0.1), { sw: 5 }))}
          {Shape("M -116 -120 Q -126 -230 -96 -250 L 96 -250 Q 126 -230 116 -120 Q 0 -92 -116 -120 Z", c, { shade: "M -112 -140 Q 0 -110 112 -140 L 116 -120 Q 0 -92 -116 -120 Z", hi: "M -100 -140 Q -112 -210 -88 -236" })}
          <path d="M -110 -200 L 110 -200" stroke={dk(c, 0.4)} strokeWidth={4} />
          {rep(range(6), (i) => <path d={`M ${-90 + i * 36} -180 q 9 -12 18 0 q 9 12 18 0`} fill="none" stroke={dk(c, 0.4)} strokeWidth={3} />)}
          {rep([-1, 1], (k) => Shape(`M ${k * 84} -250 L ${k * 84} -300 L ${k * 112} -300 L ${k * 112} -250 L ${k * 102} -250 L ${k * 102} -286 L ${k * 94} -286 L ${k * 94} -250 Z`, c, { sw: 5 }))}
          {Shape("M -100 -250 Q -90 -300 0 -310 Q 90 -300 100 -250 Z", lt(c, 0.12), { sw: 6 })}
          {rep([-50, 0, 50], (x) => <circle cx={x} cy={-276} r={7} fill={DARK} />)}
          {Shape("M -24 -308 Q -30 -340 -6 -346 Q 20 -352 24 -326 L 26 -308 Z", c, { sw: 5 })}
          {Glint(-70, -200, 0.7)}
        </g>
      );
    } },
};
