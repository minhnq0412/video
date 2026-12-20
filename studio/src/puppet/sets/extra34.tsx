/** batch 34 (2026-12-13): parked vehicles and carts of everyday and old-time Vietnam, side-on and standing still — loaded
 *  cargo trikes and bicycles (furniture, chickens, firewood, ice lollies), step-through motorbikes carrying Tết blossoms,
 *  a kumquat tree, water jugs and a pig, a Mekong xe lôi, a Lambretta xe lam, an old Vespa and Minsk, a pony cart and a
 *  buffalo sled resting on their shafts, a brick barrow, a garbage cart with its bell, a hand tractor with trailer, a rice
 *  thresher, an old Zil truck, a Citroën Traction Avant and a sleeper bus. Drawn with mat.tsx. */
import React from "react";
import { C, CREAM, DARK, E, GOLD, INK, L, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, ORANGE, PINK, RED, RED_D, STRAW, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, BAMBOO, BAMBOO_D, type PropDef, rep, range, s } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, dk, lt, pick } from "./mat";

const TYRE = "#2B2B30", CHROME = "#D5DCE2", OLIVE = "#5E6B3A", BRICK = "#B4553A", PIG = "#F2A7A0", HAY = "#D9B85C";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;

/** a thin spoked wheel standing on the ground at x (bicycle, cart) */
const Spoke = (x: number, r: number, n = 12, rim = METAL_D, tyre = TYRE) => {
  const y = -r;
  return (
    <g>
      <circle cx={x} cy={y} r={r - 6} fill="none" stroke={INK} strokeWidth={20} />
      <circle cx={x} cy={y} r={r - 6} fill="none" stroke={tyre} strokeWidth={10} />
      <circle cx={x} cy={y} r={r - 16} fill="none" stroke={rim} strokeWidth={4} />
      {rep(range(n), (i) => { const a = (i * Math.PI * 2) / n; return <path d={`M ${x} ${y} L ${x + (r - 16) * Math.cos(a)} ${y + (r - 16) * Math.sin(a)}`} stroke={METAL_D} strokeWidth={2.5} />; })}
      {C(x, y, Math.max(7, r * 0.1), CHROME, 4)}
    </g>
  );
};
/** a wooden cart wheel (thick felloe, wide spokes) */
const CartWheel = (x: number, r: number, c = WOOD, n = 10) => {
  const y = -r;
  return (
    <g>
      <circle cx={x} cy={y} r={r - 10} fill="none" stroke={INK} strokeWidth={30} />
      <circle cx={x} cy={y} r={r - 10} fill="none" stroke={c} strokeWidth={18} />
      <circle cx={x} cy={y} r={r - 3} fill="none" stroke={METAL_D} strokeWidth={4} />
      {rep(range(n), (i) => { const a = (i * Math.PI * 2) / n; return Rod(x, y, x + (r - 22) * Math.cos(a), y + (r - 22) * Math.sin(a), lt(c, 0.1), 7); })}
      {C(x, y, r * 0.16, dk(c, 0.2), 5)}{C(x, y, r * 0.06, METAL, 3)}
    </g>
  );
};
/** a motor tyre with a hub (motorbike / car) */
const MotoWheel = (x: number, r: number, spokes = true) => {
  const y = -r;
  return (
    <g>
      {C(x, y, r, TYRE, 7)}
      {C(x, y, r * 0.72, "#3E3E44", 3)}
      {spokes ? rep(range(10), (i) => { const a = (i * Math.PI * 2) / 10; return <path d={`M ${x} ${y} L ${x + r * 0.68 * Math.cos(a)} ${y + r * 0.68 * Math.sin(a)}`} stroke={METAL} strokeWidth={2.5} />; })
        : C(x, y, r * 0.55, METAL, 4)}
      {C(x, y, r * 0.2, CHROME, 4)}
    </g>
  );
};
/** a car / truck tyre with a pressed-steel wheel */
const CarWheel = (x: number, r: number, hub = METAL) => (
  <g>{C(x, -r, r, TYRE, 7)}{C(x, -r, r * 0.6, hub, 5)}{C(x, -r, r * 0.22, dk(hub, 0.25), 4)}
    {rep(range(6), (i) => { const a = (i * Math.PI) / 3; return C(x + r * 0.42 * Math.cos(a), -r + r * 0.42 * Math.sin(a), 4, METAL_D, 2); })}</g>
);
/** headlamp: a chrome ring, a glass and a glow at night */
const Lamp = (x: number, y: number, r: number, night?: boolean) => (
  <g>{night && Glow(x + r, y, r * 6, "#FFE9A6", 1)}{C(x, y, r, CHROME, 5)}{C(x, y, r * 0.66, night ? "#FFF3B8" : "#F2F5F7", 3)}</g>
);

/** an old black upright bicycle (rear hub x = -170, front hub x = 170, wheel r = 100); rack top at y = -232 from x = -290 to -90 */
const Bicycle = (c = DARK, rack = true) => (
  <g>
    {Spoke(-170, 100)}{Spoke(170, 100)}
    {rack && <g>{Rod(-290, -232, -90, -232, METAL_D, 8)}{Rod(-250, -232, -170, -100, METAL_D, 6)}{Rod(-140, -232, -170, -100, METAL_D, 6)}</g>}
    {Rod(-170, -100, -10, -96, c, 10)}{Rod(-170, -100, -62, -282, c, 10)}
    {Rod(-10, -96, -70, -300, c, 12)}{Rod(-10, -96, 128, -284, c, 12)}{Rod(-64, -270, 132, -300, c, 12)}
    {Rod(140, -322, 170, -100, c, 10)}{Rod(132, -300, 142, -330, c, 12)}
    {/* chain guard and crank */}
    <path d="M -170 -100 L -10 -96" stroke={METAL_D} strokeWidth={4} strokeDasharray="6 5" />
    {C(-10, -96, 22, METAL, 5)}{Rod(-10, -96, 20, -62, METAL_D, 6)}{Rod(8, -60, 34, -62, DARK, 8)}
    {/* fenders */}
    <path d="M -270 -120 A 104 104 0 0 1 -100 -196" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M -270 -120 A 104 104 0 0 1 -100 -196" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
    <path d="M 90 -168 A 104 104 0 0 1 250 -150" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M 90 -168 A 104 104 0 0 1 250 -150" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
    {/* handlebar + saddle */}
    <path d="M 142 -330 Q 150 -360 110 -366 L 80 -360" fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" />
    <path d="M 142 -330 Q 150 -360 110 -366 L 80 -360" fill="none" stroke={CHROME} strokeWidth={7} strokeLinecap="round" />
    {Rod(70, -360, 96, -362, DARK, 12)}
    {Shape("M -110 -312 Q -70 -330 -20 -316 Q -40 -298 -100 -298 Z", "#4A3428", { sw: 5 })}
    {Lamp(158, -300, 12)}
    {Rod(-40, -100, -70, -4, METAL_D, 6)}
  </g>
);

/** a step-through motorbike (Honda Cub style): rear hub x = -190, front hub x = 200, r = 80; seat top ≈ -282; rear rack y = -292, x -320..-150 */
const Cub = (c: string, night?: boolean, rack = true) => (
  <g>
    {MotoWheel(-190, 80)}{MotoWheel(200, 80)}
    <path d="M -10 -110 L -300 -116 L -340 -128" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M -10 -110 L -300 -116 L -340 -128" fill="none" stroke={CHROME} strokeWidth={12} strokeLinecap="round" />
    {Box(-70, -170, 120, 70, METAL, { rx: 16, sw: 5 })}
    {Rod(160, -360, 200, -80, CHROME, 10)}
    {Shape("M -270 -180 A 90 90 0 0 1 -110 -200 L -130 -170 A 70 70 0 0 0 -250 -160 Z", c, { sw: 5 })}
    {Shape("M 130 -180 A 86 86 0 0 1 270 -150 L 250 -138 A 70 70 0 0 0 146 -160 Z", c, { sw: 5 })}
    {Shape("M 150 -350 Q 120 -270 80 -200 Q 40 -158 -40 -160 L -70 -176 Q -150 -190 -200 -250 L -280 -262 L -290 -230 L -230 -200 Q -180 -150 -60 -140 L 40 -140 Q 120 -150 150 -220 L 176 -340 Z", c,
      { hi: "M 140 -330 Q 112 -260 74 -206" })}
    {Shape("M -300 -296 Q -300 -258 -260 -258 L -50 -262 Q -40 -292 -70 -296 Z", "#2A2626", { sw: 6, hi: "M -280 -286 L -90 -288" })}
    {rack && <g>{Rod(-330, -298, -140, -298, METAL_D, 8)}{Rod(-320, -298, -300, -250, METAL_D, 6)}</g>}
    {Shape("M 130 -370 Q 160 -400 200 -390 L 210 -360 Q 170 -350 140 -352 Z", c, { sw: 5 })}
    <path d="M 160 -386 L 110 -404 L 80 -398" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    <path d="M 160 -386 L 110 -404 L 80 -398" fill="none" stroke={CHROME} strokeWidth={6} strokeLinecap="round" />
    {Lamp(206, -374, 17, night)}
    {Rod(-150, -100, -190, -4, METAL_D, 6)}
  </g>
);

/** a bamboo cage box (x, y = top-left), w, h; bars as ribbons */
const Cage = (x: number, y: number, w: number, h: number, c = BAMBOO) => (
  <g>
    {rep(range(Math.max(2, Math.round(w / 34)) + 1), (i) => { const bx = x + (i * w) / Math.max(2, Math.round(w / 34)); return Rod(bx, y, bx, y + h, c, 6); })}
    {Rod(x, y, x + w, y, c, 9)}{Rod(x, y + h, x + w, y + h, c, 9)}{Rod(x, y + h / 2, x + w, y + h / 2, dk(c, 0.1), 5)}
  </g>
);
/** a hen head poking out (x, y = neck base) */
const HenHead = (x: number, y: number, d: number, bob: number, c = "#C9803A") => (
  <g transform={`translate(${x} ${y + bob}) scale(${d} 1)`}>
    {Shape("M -14 0 Q -12 -30 4 -38 Q 22 -40 24 -24 Q 18 -8 14 0 Z", c, { sw: 4 })}
    <path d="M 4 -40 Q 8 -52 14 -42 Q 18 -50 22 -38" fill={RED} stroke={INK} strokeWidth={3} />
    <path d="M 24 -30 L 36 -26 L 24 -22 Z" fill={YELLOW} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <circle cx={14} cy={-28} r={3} fill={INK} />
  </g>
);
/** a pink pig standing in profile, facing right, feet at (x, y) */
const Pig = (x: number, y: number, k: number, t: number) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {rep([-50, -24, 26, 50], (lx) => Rod(lx, -40, lx, -6, dk(PIG, 0.1), 12))}
    {E(0, -70, 80, 50, PIG, 6)}
    <path d="M -78 -78 q -18 -10 -10 -24 q 8 6 2 14" fill="none" stroke={INK} strokeWidth={4} />
    <g transform={`rotate(${Math.sin(t * 2.4) * 4} 70 -80)`}>
      {C(82, -86, 36, PIG, 6)}
      {Shape("M 64 -116 L 72 -146 L 92 -118 Z", dk(PIG, 0.12), { sw: 4 })}
      {E(118, -80, 12, 16, lt(PIG, 0.15), 4)}
      <circle cx={116} cy={-84} r={2.5} fill={INK} /><circle cx={120} cy={-76} r={2.5} fill={INK} />
      <circle cx={92} cy={-96} r={4} fill={INK} />
    </g>
    <path d="M -40 -100 Q 0 -118 40 -104" fill="none" stroke={lt(PIG, 0.4)} strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** a pink peach-blossom twig cluster */
const Blossoms = (pts: readonly (readonly [number, number])[], c = PINK) => (
  <g>{rep(pts, ([x, y], i) => <g>{rep(range(5), (k) => { const a = (k * Math.PI * 2) / 5 + i; return <circle cx={x + 9 * Math.cos(a)} cy={y + 9 * Math.sin(a)} r={8} fill={i % 3 ? c : lt(c, 0.3)} stroke={INK} strokeWidth={2.5} />; })}
    <circle cx={x} cy={y} r={4} fill={YELLOW} /></g>)}</g>
);
/** lugged tractor tyre */
const LugWheel = (x: number, r: number) => (
  <g>
    {rep(range(14), (i) => { const a = (i * Math.PI * 2) / 14; return <path d={`M ${x + (r - 4) * Math.cos(a - 0.1)} ${-r + (r - 4) * Math.sin(a - 0.1)} L ${x + (r + 10) * Math.cos(a)} ${-r + (r + 10) * Math.sin(a)} L ${x + (r - 4) * Math.cos(a + 0.12)} ${-r + (r - 4) * Math.sin(a + 0.12)} Z`} fill={TYRE} {...s} strokeWidth={4} />; })}
    {C(x, -r, r - 4, TYRE, 6)}{C(x, -r, r * 0.55, RED, 5)}{C(x, -r, r * 0.18, METAL, 4)}
  </g>
);

export const EXTRA34: Record<string, PropDef> = {
  "ba-gac-furniture-load": {
    d: "parked three-wheel cargo bike (xe ba gác) with its flat bed piled with a wardrobe, a chair and a rolled mattress roped down: moving house",
    r: "blocking", g: { w: 940, h: 660 },
    b: (_t, v) => {
      const wc = pick(v, [WOOD_L, "#C9A27A", "#8FA6B8"]);
      return (
        <g>
          {Spoke(-330, 92, 14)}{Spoke(-110, 92, 14)}
          {Spoke(330, 100)}
          {Rod(30, -200, 330, -100, DARK, 12)}{Rod(170, -100, 230, -300, DARK, 12)}{Rod(170, -100, 330, -100, DARK, 10)}{Rod(230, -290, 330, -100, DARK, 8)}
          {Rod(60, -200, 170, -100, DARK, 12)}
          {C(170, -100, 22, METAL, 5)}{Rod(170, -100, 200, -66, METAL_D, 6)}
          {Shape("M 200 -318 Q 240 -334 290 -320 Q 270 -302 210 -302 Z", "#4A3428", { sw: 5 })}
          {/* bed */}
          {Box(-460, -230, 500, 34, WOOD, { grain: "h", sw: 6 })}
          {Rod(-460, -196, 40, -196, DARK, 8)}
          {Rod(40, -230, 40, -330, METAL_D, 9)}{Rod(20, -330, 80, -330, DARK, 12)}
          {/* load */}
          {Box(-440, -630, 230, 400, wc, { grain: "v", rx: 6 })}
          {L("M -325 -610 L -325 -250", 4)}{C(-340, -440, 6, GOLD, 3)}{C(-310, -440, 6, GOLD, 3)}
          {Box(-430, -650, 250, 24, dk(wc, 0.1), { sw: 5 })}
          {Shape("M -190 -330 L -50 -330 L -50 -310 L -190 -310 Z", WOOD_D, { sw: 5 })}
          {Rod(-180, -310, -180, -232, WOOD_D, 9)}{Rod(-60, -310, -60, -232, WOOD_D, 9)}{Rod(-60, -330, -50, -440, WOOD_D, 9)}{Rod(-60, -440, -150, -440, WOOD_D, 9)}{Rod(-150, -440, -150, -330, WOOD_D, 7)}
          {Shape("M -40 -232 Q -60 -300 -10 -310 L 20 -310 L 20 -232 Z", "#E3D6F0", { sw: 5 })}
          {E(-10, -270, 30, 38, "#D3C2E8", 5)}{E(-10, -270, 14, 18, "#BCA8D6", 3)}
          {/* ropes */}
          <path d="M -460 -230 L -400 -620 L -220 -560 L -40 -230" fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" />
          <path d="M -460 -230 L -400 -620 L -220 -560 L -40 -230" fill="none" stroke="#C9A56A" strokeWidth={5} strokeLinejoin="round" />
        </g>
      );
    },
  },
  "xe-loi-mekong-motorcart": {
    d: "Mekong Delta xe lôi: a motorbike hitched to a two-wheel passenger cart with benches and a canvas roof, parked by the road",
    r: "seat inside ride blocking", g: { w: 1060, h: 600, seat: 230, spot: -300 },
    b: (t, v, night) => {
      const roof = pick(v, ["#2F7A8C", "#C8352E", "#3E8A3C"]), c = pick(v, ["#2D5FA8", "#B83A34", "#2B2B30"], 3);
      const fl = sway(t, 3);
      return (
        <g>
          {CartWheel(-300, 70, METAL_D, 12)}
          {Box(-560, -230, 470, 40, WOOD, { grain: "h", sw: 6 })}
          {Box(-560, -330, 30, 100, WOOD_D, { sw: 5 })}
          {Rod(-540, -330, -540, -540, METAL_D, 8)}{Rod(-110, -230, -110, -540, METAL_D, 8)}
          {Box(-520, -260, 380, 30, "#D9C49A", { sw: 5 })}
          {Rod(-520, -330, -140, -330, METAL_D, 6)}
          {Shape(`M -580 -540 Q -330 -${600 + fl} -80 -540 L -70 -510 Q -330 -${560 + fl} -590 -510 Z`, roof, { sw: 6, hi: "M -540 -530 Q -330 -580 -120 -530" })}
          {rep(range(8), (i) => <path d={`M ${-570 + i * 66} -510 q 14 18 28 0`} fill="none" stroke={INK} strokeWidth={4} />)}
          {Rod(-90, -200, 40, -170, METAL_D, 9)}
          <g transform="translate(270 0) scale(0.9)">{Cub(c, night, false)}</g>
        </g>
      );
    },
  },
  "pony-cart-shafts-down": {
    d: "old Hà Nội pony cart (xe ngựa) at rest: big spoked wheel, plank body, folding canvas hood, its empty shafts dipped to the ground (no horse)",
    r: "seat ride blocking", g: { w: 940, h: 600, seat: 330 },
    b: (_t, v) => {
      const body = pick(v, [WOOD, "#6B3A2E", "#3F5A3A"]), hood = pick(v, ["#2E2E33", "#5B4A3A", "#3D4E6A"], 2);
      return (
        <g>
          {Rod(-300, -300, -320, -2, WOOD_D, 10)}
          {Rod(180, -300, 450, -10, WOOD_D, 14)}
          {Box(-340, -340, 560, 60, body, { grain: "h" })}
          {Box(-300, -400, 240, 60, lt(body, 0.1), { sw: 5 })}
          {Shape("M -340 -400 L -340 -580 Q -260 -600 -120 -560 L -40 -400 Z", hood, { sw: 7, hi: "M -320 -410 L -320 -566" })}
          {rep([-280, -210, -140], (x) => <path d={`M ${x} -580 Q ${x + 40} -480 ${x + 60 + (x + 280) * 0.3} -400`} fill="none" stroke={dk(hood, 0.3)} strokeWidth={5} />)}
          {Box(60, -420, 120, 20, WOOD_D, { sw: 5 })}{Rod(80, -400, 80, -340, WOOD_D, 7)}{Rod(160, -400, 160, -340, WOOD_D, 7)}
          {Rod(200, -340, 230, -260, METAL_D, 6)}{Rod(170, -260, 260, -260, METAL_D, 8)}
          {CartWheel(-60, 150, WOOD_L, 12)}
          {Lamp(240, -380, 14)}{Rod(226, -360, 226, -340, METAL_D, 5)}
        </g>
      );
    },
  },
  "buffalo-hay-sled": {
    d: "wooden buffalo sled (xe quệt) heaped with rice straw, its long drag poles resting on the field (the buffalo is a separate character)",
    r: "beside", g: { w: 940, h: 400 },
    b: (t) => (
      <g>
        {Shape("M -440 -10 L 160 -10 Q 230 -10 240 -60 L 220 -60 Q 200 -40 160 -40 L -440 -40 Z", WOOD_D, { sw: 6 })}
        {rep([-380, -200, -20, 130], (x) => Rod(x, -40, x, -90, WOOD, 9))}
        {Box(-450, -110, 620, 24, BAMBOO, { grain: "h", sw: 5 })}
        {Rod(160, -100, 460, -14, BAMBOO_D, 12)}
        {Shape(`M -440 -110 Q -470 -260 -330 -330 Q -150 -${390 + sway(t, 4)} 40 -320 Q 170 -260 160 -110 Z`, HAY, { sw: 7, hi: "M -400 -220 Q -330 -310 -200 -340" })}
        {rep(range(9), (i) => <path d={`M ${-400 + i * 62} -130 q ${10 + (i % 3) * 6} -80 ${-6 + (i % 2) * 20} -${140 + (i % 4) * 25}`} fill="none" stroke={dk(HAY, 0.25)} strokeWidth={4} strokeLinecap="round" />)}
        <path d="M -300 -120 Q -260 -340 -120 -360 M 40 -120 Q 60 -260 -40 -340" fill="none" stroke="#7A5A2E" strokeWidth={6} />
      </g>
    ),
  },
  "brick-laden-wheelbarrow": {
    d: "wooden wheelbarrow (xe cút kít) stacked with red bricks, resting on its legs at a building site",
    r: "beside", g: { w: 560, h: 320 },
    b: () => (
      <g>
        {Rod(-60, -120, -50, -4, WOOD_D, 10)}{Rod(120, -140, 130, -4, WOOD_D, 10)}
        {Rod(-180, -100, 270, -180, WOOD_D, 12)}
        {Shape("M -200 -210 L 150 -210 L 110 -110 L -160 -110 Z", WOOD, { sw: 7, hi: "M -180 -200 L 130 -200" })}
        {rep(range(3), (r) => rep(range(4 - (r === 2 ? 1 : 0)), (i) => Box(-170 + i * 74 + (r % 2) * 36, -240 - r * 30, 70, 30, pick(i + r * 5, [BRICK, dk(BRICK, 0.1), lt(BRICK, 0.1)]), { sw: 4, flat: true })))}
        {Spoke(-220, 62, 8, METAL_D, WOOD_D)}
        {Rod(-220, -62, -140, -140, WOOD_D, 9)}
      </g>
    ),
  },
  "vintage-vespa-parked": {
    d: "old pastel Vespa scooter on its stand: rounded side cowls, legshield, single saddle and a round headlamp (xe Vespa cổ)",
    r: "ride seat seat_front", g: { w: 580, h: 420, seat: 280 },
    b: (_t, v, night) => {
      const c = pick(v, ["#9CC9B8", "#E6D6A8", "#8DB4D8"]);
      return (
        <g>
          {MotoWheel(-170, 56, false)}{MotoWheel(190, 56, false)}
          {Rod(-60, -40, -80, -4, METAL_D, 6)}
          {Shape("M -280 -110 Q -290 -260 -130 -270 L -40 -270 Q -30 -170 -20 -120 L 60 -120 L 60 -100 Q -150 -60 -280 -110 Z", c,
            { hi: "M -260 -140 Q -260 -240 -150 -252", shade: "M -270 -120 Q -150 -80 40 -110 L 40 -100 Q -150 -64 -278 -112 Z" })}
          {Shape("M 60 -120 L 120 -120 L 160 -340 L 130 -350 Z", c, { sw: 6 })}
          {Shape("M 136 -190 Q 230 -200 250 -120 L 230 -116 Q 210 -170 150 -170 Z", c, { sw: 5 })}
          {Rod(160, -330, 190, -56, METAL_D, 8)}
          {Shape("M -230 -270 Q -220 -310 -150 -300 L -40 -296 Q -30 -270 -60 -268 L -220 -266 Z", "#6A3B26", { sw: 6 })}
          {Shape("M 110 -340 Q 160 -380 200 -350 L 196 -330 L 116 -326 Z", c, { sw: 5 })}
          <path d="M 150 -360 L 90 -368" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M 150 -360 L 90 -368" stroke={CHROME} strokeWidth={6} strokeLinecap="round" />
          {Lamp(186, -346, 18, night)}
          {rep([-230, -200, -170], (x) => L(`M ${x} -200 L ${x + 20} -200`, 4, dk(c, 0.4)))}
          {Glint(-240, -230, 0.7)}
        </g>
      );
    },
  },
  "honda-cub-tet-blossom": {
    d: "parked Honda Cub motorbike with a big peach-blossom branch (cành đào) tied upright on the back rack, carried home for Tết",
    r: "ride seat seat_front", g: { w: 680, h: 760, seat: 282 },
    b: (t, v, night) => {
      const c = pick(v, ["#C8352E", "#2D5FA8", "#3B3B40"]), bc = pick(v, [PINK, "#F5B8C8", "#F7F2F0"], 4), w = sway(t, 1.6);
      return (
        <g>
          <g transform={`rotate(${w} -250 -300)`}>
            {Rod(-250, -300, -260, -620, "#6B4A36", 14)}{Rod(-256, -480, -150, -660, "#6B4A36", 9)}{Rod(-258, -420, -330, -620, "#6B4A36", 9)}
            {Rod(-262, -560, -220, -730, "#6B4A36", 7)}{Rod(-320, -600, -310, -700, "#6B4A36", 6)}{Rod(-170, -630, -120, -700, "#6B4A36", 6)}
            {Blossoms([[-150, -660], [-120, -700], [-180, -620], [-220, -730], [-240, -680], [-330, -620], [-310, -700], [-290, -560], [-200, -560], [-275, -500], [-350, -660], [-260, -620], [-140, -600]], bc)}
            {rep([[-230, -590], [-300, -540], [-160, -690]] as const, ([x, y]) => <path d={`M ${x} ${y} q 14 -10 26 -2 q -12 12 -26 2 Z`} fill={LEAF} stroke={INK} strokeWidth={3} />)}
          </g>
          {Cub(c, night)}
          {Rod(-270, -330, -230, -330, RED, 10)}
        </g>
      );
    },
  },
  "kumquat-tree-motorbike": {
    d: "parked motorbike carrying a potted kumquat tree (cây quất) laden with orange fruit and red Tết ribbons on its rack",
    r: "ride seat seat_front", g: { w: 680, h: 760, seat: 282 },
    b: (t, v, night) => {
      const c = pick(v, ["#3B3B40", "#C8352E", "#E2E2E2"]), w = sway(t, 1.2);
      return (
        <g>
          {Cub(c, night)}
          <g transform={`rotate(${w} -235 -300)`}>
            {Shape("M -300 -440 L -170 -440 L -190 -300 L -280 -300 Z", "#B5643C", { sw: 6, hi: "M -288 -428 L -280 -320" })}
            {Rod(-235, -440, -235, -520, WOOD_D, 10)}
            {C(-235, -610, 130, LEAF_D, 7)}
            {rep([[-300, -650], [-200, -680], [-160, -600], [-270, -560], [-320, -590], [-230, -620], [-190, -540], [-260, -700], [-150, -660], [-300, -530]] as const, ([x, y]) => <g>{C(x, y, 14, ORANGE, 4)}<circle cx={x - 4} cy={y - 5} r={4} fill="#FFD9A0" /></g>)}
            {rep([[-250, -680], [-180, -580], [-310, -620]] as const, ([x, y]) => <path d={`M ${x} ${y} q 10 -8 24 -2 q -10 12 -24 2 Z`} fill={LEAF_L} stroke={INK} strokeWidth={3} />)}
            {Shape("M -220 -500 L -200 -470 L -190 -510 Z", RED, { sw: 3 })}
            {Box(-250, -560, 30, 46, RED, { sw: 3, flat: true })}
            <text x={-235} y={-530} textAnchor="middle" fontSize={20} fontWeight="bold" fill={GOLD}>Lộc</text>
          </g>
        </g>
      );
    },
  },
  "water-jug-delivery-moto": {
    d: "delivery motorbike with a steel frame rack loaded with blue 20-litre drinking-water jugs (xe chở bình nước)",
    r: "ride seat seat_front", g: { w: 680, h: 600, seat: 282 },
    b: (_t, _v, night) => (
      <g>
        {Cub("#4A4E57", night, false)}
        {Rod(-360, -300, -120, -300, METAL_D, 9)}{Rod(-360, -300, -360, -560, METAL_D, 7)}{Rod(-130, -300, -130, -560, METAL_D, 7)}
        {rep([[-300, -300], [-185, -300], [-300, -430], [-185, -430]] as const, ([x, y], i) => (
          <g>
            {Shape(`M ${x - 50} ${y} L ${x - 50} ${y - 96} Q ${x - 50} ${y - 112} ${x - 30} ${y - 112} L ${x + 30} ${y - 112} Q ${x + 50} ${y - 112} ${x + 50} ${y - 96} L ${x + 50} ${y} Z`, i % 2 ? "#5EA8DA" : "#6FB6E4",
              { sw: 5, hi: `M ${x - 38} ${y - 12} L ${x - 38} ${y - 96}` })}
            {L(`M ${x - 50} ${y - 40} L ${x + 50} ${y - 40} M ${x - 50} ${y - 70} L ${x + 50} ${y - 70}`, 3, "#2F6E9A")}
            {Box(x - 14, y - 128, 28, 16, "#2A64B0", { sw: 3, flat: true })}
          </g>
        ))}
        {Rod(-370, -440, -120, -440, METAL_D, 7)}
        <path d="M -360 -330 L -130 -400 M -360 -400 L -130 -330" stroke="#E2B04A" strokeWidth={5} />
      </g>
    ),
  },
  "pig-cage-motorbike": {
    d: "country motorbike with a bamboo cage strapped across the back holding a pink pig, taking it to market (xe chở lợn)",
    r: "ride seat seat_front", g: { w: 760, h: 520, seat: 282 },
    b: (t, v, night) => {
      const c = pick(v, ["#6B2E2E", "#2D5FA8", "#3B3B40"]);
      return (
        <g>
          {Cub(c, night, false)}
          {Rod(-420, -300, -140, -300, METAL_D, 8)}
          {Box(-440, -310, 300, 14, BAMBOO_D, { sw: 4, flat: true })}
          {Pig(-290, -308, 0.95, t)}
          {Cage(-440, -470, 300, 160)}
          <path d="M -420 -470 L -270 -300 M -160 -470 L -300 -300" stroke="#8E5A2E" strokeWidth={5} />
        </g>
      );
    },
  },
  "chicken-cage-bicycle": {
    d: "old black upright bicycle with two domed bamboo chicken baskets lashed to the rear rack, hens poking out (xe đạp chở gà)",
    r: "ride", g: { w: 640, h: 480 },
    b: (t) => (
      <g>
        {Bicycle()}
        {rep([[-290, -232], [-140, -232]] as const, ([x, y], i) => (
          <g>
            {Shape(`M ${x - 80} ${y} Q ${x - 86} ${y - 150} ${x} ${y - 160} Q ${x + 86} ${y - 150} ${x + 80} ${y} Z`, i ? BAMBOO : lt(BAMBOO, 0.1), { sw: 6 })}
            {rep([-50, -20, 10, 40], (dx) => <path d={`M ${x + dx} ${y - 4} Q ${x + dx * 0.9} ${y - 110} ${x + dx * 0.3} ${y - 150}`} fill="none" stroke={BAMBOO_D} strokeWidth={4} />)}
            {L(`M ${x - 80} ${y - 60} Q ${x} ${y - 70} ${x + 80} ${y - 60}`, 4, BAMBOO_D)}
            {HenHead(x + (i ? 50 : -50), y - 80, i ? 1 : -1, Math.abs(Math.sin(t * 2.6 + i * 1.7)) * -6, i ? "#C9803A" : "#E8E0D0")}
          </g>
        ))}
        <path d="M -430 -232 Q -260 -280 -100 -232" fill="none" stroke="#8E5A2E" strokeWidth={5} />
      </g>
    ),
  },
  "popsicle-box-bicycle": {
    d: "ice-lolly seller's bicycle (xe đạp bán kem) with a painted wooden cold-box on the rear rack and a hand bell on the bar",
    r: "ride", g: { w: 600, h: 480 },
    b: (_t, v) => {
      const c = pick(v, ["#3D8FC7", "#E8893A", "#E04E64"]);
      return (
        <g>
          {Bicycle()}
          {Box(-330, -420, 270, 188, WHITE, { rx: 10 })}
          {Box(-330, -420, 270, 40, c, { rx: 8, sw: 5 })}
          {Box(-240, -440, 90, 20, dk(c, 0.15), { sw: 4 })}
          <text x={-195} y={-300} textAnchor="middle" fontSize={56} fontWeight="bold" fill={c} stroke={INK} strokeWidth={2}>KEM</text>
          <path d="M -300 -270 L -90 -270" stroke={c} strokeWidth={6} />
          {C(100, -366, 12, GOLD, 4)}
        </g>
      );
    },
  },
  "firewood-bundle-bicycle": {
    d: "old bicycle loaded across the rear rack with a big tied bundle of firewood sticks (xe đạp chở củi), standing on its stand",
    r: "ride", g: { w: 700, h: 420 },
    b: () => (
      <g>
        {Bicycle()}
        {rep(range(9), (i) => { const y = -250 - (i % 3) * 22 - Math.floor(i / 3) * 18, x0 = -340 - (i % 4) * 6, x1 = -20 + (i % 3) * 10;
          return Rod(x0, y, x1, y + (i % 2 ? 6 : -4), pick(i, [WOOD, WOOD_D, "#8A6A4A"]), 14); })}
        {rep([-280, -100], (x) => <path d={`M ${x} -330 L ${x} -232`} stroke="#C9A56A" strokeWidth={7} />)}
      </g>
    ),
  },
  "xe-lam-three-wheeler": {
    d: "old Lambretta three-wheel minibus (xe lam): small cab in front, open passenger box behind with side benches and a canvas roof",
    r: "inside seat ride blocking", g: { w: 940, h: 560, seat: 210, spot: -200 },
    b: (_t, v, night) => {
      const c = pick(v, ["#3C78B0", "#3E8A3C", "#C8352E"]);
      return (
        <g>
          {MotoWheel(-250, 60)}{MotoWheel(330, 60)}
          {Box(-460, -230, 520, 110, c, { sw: 7 })}
          <path d="M -440 -190 L 40 -190" stroke={CREAM} strokeWidth={10} />
          {Rod(-450, -230, -450, -500, METAL_D, 8)}{Rod(-180, -230, -180, -500, METAL_D, 6)}{Rod(50, -230, 50, -500, METAL_D, 8)}
          {Rod(-440, -330, 40, -330, METAL_D, 6)}
          {Shape("M -480 -500 L 80 -500 L 90 -540 L -470 -540 Z", "#E6DCC0", { sw: 6, hi: "M -460 -530 L 70 -530" })}
          {Box(-430, -270, 460, 34, WOOD_L, { sw: 5 })}
          {Shape("M 60 -120 L 60 -460 Q 60 -500 100 -500 L 220 -500 Q 330 -360 400 -300 L 420 -180 Q 420 -120 380 -120 Z", c,
            { hi: "M 76 -140 L 76 -470" })}
          {Shape("M 110 -470 L 210 -470 Q 280 -380 320 -330 L 110 -330 Z", night ? "#FFE9A0" : "#BFDDEB", { sw: 5 })}
          {Glint(150, -380, 0.9)}
          {Shape("M 270 -160 A 70 70 0 0 1 400 -150 L 380 -130 A 56 56 0 0 0 286 -140 Z", dk(c, 0.2), { sw: 5 })}
          {Lamp(412, -270, 16, night)}
          {Box(-480, -160, 30, 30, RED, { sw: 4 })}
        </g>
      );
    },
  },
  "minsk-motorbike-mountain": {
    d: "old Soviet Minsk motorbike, mud-spattered, with a fuel tank, high fenders, an upswept exhaust and saddlebags (xe Minsk vùng cao)",
    r: "ride seat seat_front", g: { w: 640, h: 440, seat: 290 },
    b: (_t, v, night) => {
      const c = pick(v, ["#B83A34", "#2D5FA8", "#3E6B3A"]);
      return (
        <g>
          {MotoWheel(-200, 92)}{MotoWheel(210, 92)}
          <path d="M -40 -110 L -200 -170 L -300 -200" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
          <path d="M -40 -110 L -200 -170 L -300 -200" fill="none" stroke={CHROME} strokeWidth={10} strokeLinecap="round" />
          {Rod(-200, -92, -40, -170, DARK, 12)}{Rod(-40, -110, 140, -320, DARK, 12)}
          {Box(-80, -190, 110, 90, METAL_D, { rx: 14, sw: 5 })}
          {rep(range(4), (i) => L(`M -70 ${-170 + i * 18} L 20 ${-170 + i * 18}`, 3))}
          {Rod(150, -360, 210, -92, CHROME, 10)}
          {Shape("M 150 -210 A 100 100 0 0 1 300 -170 L 290 -150 A 84 84 0 0 0 166 -190 Z", c, { sw: 5 })}
          {Shape("M -310 -190 A 100 100 0 0 1 -150 -250 L -150 -226 A 84 84 0 0 0 -290 -170 Z", c, { sw: 5 })}
          {Shape("M -40 -260 Q -30 -330 60 -330 Q 130 -330 140 -290 L 120 -260 Z", c, { hi: "M -20 -300 Q 20 -320 90 -318" })}
          {C(50, -290, 14, CHROME, 3)}
          {Shape("M -230 -258 L -40 -262 Q -30 -290 -60 -292 L -220 -290 Q -240 -280 -230 -258 Z", "#2A2626", { sw: 6 })}
          {Box(-280, -250, 110, 90, "#6B5A3A", { rx: 14, sw: 5 })}{Stitch("M -270 -238 L -180 -238")}
          <path d="M 150 -366 L 100 -380 L 70 -372" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M 150 -366 L 100 -380 L 70 -372" fill="none" stroke={CHROME} strokeWidth={6} strokeLinecap="round" />
          {Lamp(176, -340, 20, night)}
          {rep([[-230, -60], [-170, -40], [190, -50], [240, -70], [-120, -210]] as const, ([x, y]) => <circle cx={x} cy={y} r={7} fill="#7A5A3A" />)}
        </g>
      );
    },
  },
  "garbage-hand-cart-bell": {
    d: "street-sweeper's garbage hand cart (xe rác): a steel bin on two wheels with a push handle, trash bags poking out and a bell hanging that swings",
    r: "beside", g: { w: 600, h: 460 },
    b: (t, v) => {
      const c = pick(v, ["#E3B43A", "#3E8A3C", "#E8893A"]), a = Math.sin(t * 3.2) * 12;
      return (
        <g>
          {Rod(-200, -120, -230, -4, METAL_D, 8)}
          {Shape("M -260 -380 L 160 -380 L 140 -110 L -240 -110 Z", c, { hi: "M -244 -364 L -228 -130", shade: "M -244 -150 L 144 -150 L 140 -110 L -240 -110 Z" })}
          {L("M -250 -300 L 150 -300", 4, dk(c, 0.35))}
          {Shape("M -230 -380 Q -200 -440 -130 -420 Q -80 -460 -20 -420 Q 40 -450 110 -400 L 130 -380 Z", "#3A3A40", { sw: 6 })}
          {Shape("M -50 -420 Q -40 -460 0 -450 L 10 -420 Z", "#4F78B0", { sw: 4 })}
          {Rod(150, -360, 290, -400, METAL_D, 10)}{Rod(280, -400, 290, -440, METAL_D, 10)}
          <g transform={`rotate(${a} 220 -380)`}>
            {L("M 220 -380 L 220 -320", 3)}
            {Shape("M 200 -290 Q 200 -330 220 -330 Q 240 -330 240 -290 Z", GOLD, { sw: 4 })}
            {C(220, -284, 6, METAL_D, 3)}
          </g>
          {CartWheel(-40, 90, "#3A3A40", 8)}
          <text x={-60} y={-200} textAnchor="middle" fontSize={34} fontWeight="bold" fill={dk(c, 0.5)}>VSMT</text>
        </g>
      );
    },
  },
  "hand-tractor-trailer": {
    d: "two-wheel hand tractor (máy cày tay) with a red engine and long handlebars, hitched to a wooden trailer, parked in the farmyard",
    r: "seat ride blocking", g: { w: 1440, h: 500, seat: 230, spot: -300 },
    b: (_t, v) => {
      const c = pick(v, [RED, "#2F7A8C", ORANGE]);
      return (
        <g>
          {CartWheel(-360, 90, METAL_D, 8)}
          {Box(-700, -330, 600, 150, WOOD, { grain: "h" })}
          {Rod(-680, -180, -120, -180, DARK, 10)}
          {Rod(-120, -240, 80, -250, DARK, 12)}
          {Rod(80, -250, 360, -230, METAL_D, 14)}
          {Rod(40, -420, 380, -250, METAL_D, 10)}{Rod(40, -420, -40, -430, DARK, 14)}
          {LugWheel(420, 120)}
          {Box(300, -440, 300, 160, c, { rx: 12 })}
          {rep(range(6), (i) => L(`M ${320 + i * 18} -420 L ${320 + i * 18} -300`, 3, dk(c, 0.4)))}
          {Box(460, -470, 110, 30, METAL_D, { sw: 5 })}
          {Rod(560, -440, 560, -560, DARK, 10)}
          {C(520, -380, 26, METAL, 5)}
          {Box(360, -500, 120, 60, "#3A3A40", { rx: 8, sw: 5 })}
          <text x={420} y={-460} textAnchor="middle" fontSize={22} fontWeight="bold" fill={WHITE}>D12</text>
        </g>
      );
    },
  },
  "rice-threshing-machine": {
    d: "wooden pedal rice thresher (máy tuốt lúa) at the field edge: a spiked drum under a hood, a catch box and a pile of threshed grain",
    r: "beside", g: { w: 620, h: 460 },
    b: (t) => (
      <g>
        {Shape("M -280 -10 Q -200 -80 -120 -10 Z", "#E2C25A", { sw: 5 })}
        {Box(-260, -300, 440, 290, WOOD, { grain: "v" })}
        {Shape("M -230 -300 Q -230 -440 -30 -440 Q 170 -440 170 -300 Z", WOOD_L, { sw: 7, hi: "M -200 -320 Q -190 -410 -40 -420" })}
        {C(-30, -300, 90, METAL, 6)}
        {rep(range(12), (i) => { const a = (i * Math.PI * 2) / 12 + t * 0.6; return <circle cx={-30 + 70 * Math.cos(a)} cy={-300 + 70 * Math.sin(a)} r={7} fill={METAL_D} stroke={INK} strokeWidth={2.5} />; })}
        {C(-30, -300, 18, METAL_D, 4)}
        {Box(-280, -310, 480, 22, WOOD_D, { sw: 5 })}
        {Rod(180, -40, 290, -40, WOOD_D, 12)}{Rod(220, -40, 180, -120, WOOD_D, 8)}{Rod(-30, -300, 200, -60, METAL_D, 5)}
        {rep(range(14), (i) => <ellipse cx={-200 + (i % 7) * 50 + (i > 6 ? 25 : 0)} cy={-30 - (i > 6 ? 30 : 0)} rx={9} ry={5} fill={STRAW} stroke={INK} strokeWidth={2} />)}
        {rep([[-200, -350], [-160, -400], [80, -410]] as const, ([x, y]) => <path d={`M ${x} ${y} q 10 -30 30 -40`} fill="none" stroke={STRAW} strokeWidth={5} strokeLinecap="round" />)}
      </g>
    ),
  },
  "zil-soviet-truck": {
    d: "old Soviet Zil truck (xe Zil) in army olive, rounded bonnet, wooden slatted bed under an arched canvas tarp, parked",
    r: "blocking", g: { w: 1760, h: 700, cover: true },
    b: (_t, v, night) => {
      const c = pick(v, [OLIVE, "#3F5E7A", "#6E5A3A"]), tarp = pick(v, ["#7C7A52", "#5A6B4A", "#8A7A5A"], 2);
      return (
        <g>
          {Box(-860, -250, 1700, 40, DARK, { sw: 6 })}
          {Box(-860, -440, 1000, 200, WOOD, { grain: "h" })}
          {rep(range(5), (i) => Rod(-840 + i * 240, -440, -840 + i * 240, -250, WOOD_D, 8))}
          {Shape("M -870 -440 L -870 -620 Q -870 -680 -800 -680 L 90 -680 Q 160 -680 160 -620 L 160 -440 Z", tarp, { hi: "M -850 -450 L -850 -630" })}
          {rep(range(5), (i) => L(`M ${-700 + i * 180} -676 L ${-700 + i * 180} -444`, 4, dk(tarp, 0.3)))}
          {Shape("M 180 -230 L 180 -620 Q 180 -650 210 -650 L 440 -650 Q 470 -650 480 -620 L 500 -430 L 760 -410 Q 830 -400 830 -330 L 830 -230 Z", c,
            { hi: "M 196 -250 L 196 -630", shade: "M 186 -270 L 826 -270 L 826 -232 L 186 -232 Z" })}
          {Shape("M 220 -610 L 420 -610 L 450 -460 L 220 -460 Z", night ? "#FFE9A0" : "#BFDDEB", { sw: 5 })}
          {Glint(260, -520)}
          {rep(range(5), (i) => L(`M ${640 + i * 30} -400 L ${640 + i * 30} -290`, 4))}
          {Shape("M 460 -240 A 120 120 0 0 1 720 -240 L 740 -250 L 740 -300 Q 590 -380 440 -300 L 440 -240 Z", dk(c, 0.15), { sw: 6 })}
          {Shape("M -760 -240 A 120 120 0 0 1 -380 -240 L -380 -300 L -760 -300 Z", dk(c, 0.15), { sw: 6 })}
          {CarWheel(-660, 106, c)}{CarWheel(-460, 106, c)}{CarWheel(590, 106, c)}
          {Lamp(800, -340, 22, night)}
          {Box(720, -250, 130, 30, METAL_D, { sw: 5 })}
          <path d="M 300 -580 L 300 -560" stroke={INK} strokeWidth={4} />
          {rep([[230, -360], [280, -360]] as const, ([x, y]) => C(x, y, 8, RED_D, 3))}
          {C(330, -380, 30, RED, 5)}<path d="M 318 -386 L 330 -410 L 342 -386 L 318 -386 Z" fill={YELLOW} />
        </g>
      );
    },
  },
  "citroen-traction-avant": {
    d: "black 1930s French Citroën Traction Avant sedan of old Hà Nội and Sài Gòn: long bonnet, sweeping mudguards, running boards, chrome headlamps",
    r: "blocking", g: { w: 1300, h: 480, cover: true },
    b: (_t, v, night) => {
      const c = pick(v, ["#26262C", "#7A2630", "#E8E0CC"]);
      return (
        <g>
          {Shape("M -620 -150 Q -640 -300 -520 -320 L -380 -330 Q -330 -460 -160 -460 L 60 -460 Q 150 -460 220 -330 L 560 -310 Q 620 -300 620 -220 L 620 -150 Z", c,
            { hi: "M -600 -170 Q -610 -290 -520 -306 M -320 -440 L 40 -444" })}
          {Shape("M -340 -330 Q -300 -430 -160 -436 L -60 -436 L -60 -330 Z", night ? "#FFE9A0" : "#B9D6E6", { sw: 5 })}
          {Shape("M -40 -330 L -40 -436 L 50 -436 Q 130 -432 190 -330 Z", night ? "#FFE9A0" : "#B9D6E6", { sw: 5 })}
          {Glint(-250, -390, 0.8)}
          {L("M -50 -330 L -50 -140 M 200 -330 L 210 -150", 4, lt(c, 0.25))}
          {Rod(-30, -270, 10, -270, CHROME, 6)}{Rod(220, -270, 260, -270, CHROME, 6)}
          {Shape("M -620 -150 Q -620 -250 -470 -250 Q -330 -250 -310 -130 L -620 -130 Z", dk(c, 0.1), { sw: 6 })}
          {Shape("M 320 -130 Q 330 -250 470 -260 Q 600 -260 640 -150 L 640 -130 Z", dk(c, 0.1), { sw: 6 })}
          {Box(-320, -150, 640, 26, DARK, { sw: 5 })}
          {CarWheel(-470, 92, CHROME)}{CarWheel(470, 92, CHROME)}
          {Box(600, -330, 26, 180, CHROME, { rx: 8, sw: 5 })}
          {rep(range(3), (i) => L(`M ${606 + i * 7} -316 L ${606 + i * 7} -164`, 2))}
          {Lamp(560, -350, 24, night)}
          {Rod(-640, -150, -600, -150, CHROME, 10)}{Rod(600, -140, 650, -140, CHROME, 10)}
          <path d="M 380 -320 L 380 -300 M 480 -314 L 480 -300" stroke={lt(c, 0.25)} strokeWidth={4} />
        </g>
      );
    },
  },
  "sleeper-bus-parked": {
    d: "long-distance Vietnamese sleeper coach (xe giường nằm) parked at the station: two rows of bunk windows, a destination sign, luggage hatches",
    r: "blocking", g: { w: 2800, h: 960, cover: true },
    b: (_t, v, night) => {
      const c = pick(v, [WHITE, "#F2E3B8", "#E4EEF5"]), stripe = pick(v, ["#E04E2A", "#2D5FA8", "#3E8A3C"], 5);
      const win = night ? "#FFDFA0" : "#3E5466";
      return (
        <g>
          {Shape("M -1400 -100 L -1400 -880 Q -1400 -920 -1360 -920 L 1290 -920 Q 1380 -920 1395 -820 L 1400 -100 Z", c,
            { hi: "M -1380 -120 L -1380 -880", shade: "M -1396 -150 L 1396 -150 L 1396 -102 L -1396 -102 Z" })}
          {Shape("M -1400 -440 L 1400 -440 L 1400 -390 L -1400 -390 Z", stripe, { sw: 5 })}
          {Shape(`M -1400 -360 Q -600 -300 200 -380 Q 800 -440 1400 -330 L 1400 -300 Q 800 -400 200 -340 Q -600 -260 -1400 -320 Z`, dk(stripe, 0.2), { sw: 4 })}
          {rep(range(9), (i) => Box(-1340 + i * 260, -860, 230, 140, win, { rx: 14, sw: 5, flat: true }))}
          {rep(range(9), (i) => Box(-1340 + i * 260, -640, 230, 150, win, { rx: 14, sw: 5, flat: true }))}
          {night && rep(range(6), (i) => Glow(-1200 + i * 460, -640, 160, "#FFD98A", 0.6))}
          {Shape("M 1050 -880 L 1290 -880 Q 1370 -880 1380 -800 L 1390 -480 L 1050 -480 Z", night ? "#FFE9A0" : "#9FC6DA", { sw: 6 })}
          {Glint(1130, -700, 1.3)}
          {Box(1110, -470, 150, 320, lt(c, 0.05), { rx: 8, sw: 6 })}
          {L("M 1185 -460 L 1185 -160", 4)}
          {rep([-1000, -650, 100], (x) => Box(x, -300, 300, 130, dk(c, 0.08), { rx: 6, sw: 5 }))}
          {Box(-1300, -910, 360, 50, DARK, { rx: 6, sw: 5 })}
          <text x={-1120} y={-872} textAnchor="middle" fontSize={34} fontWeight="bold" fill={night ? "#FF8A3A" : "#FFB347"}>GIƯỜNG NẰM</text>
          {Shape("M -1250 -100 A 150 150 0 0 1 -950 -100 Z", DARK, { sw: 5 })}{Shape("M 650 -100 A 150 150 0 0 1 950 -100 Z", DARK, { sw: 5 })}
          {CarWheel(-1100, 120)}{CarWheel(800, 120)}
          {Lamp(1370, -230, 26, night)}
          {Box(1300, -170, 110, 40, METAL_D, { sw: 5 })}
        </g>
      );
    },
  },
};
