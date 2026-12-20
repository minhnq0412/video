/** batch 24 (2026-12-13): everyday settings for the foreign tracks — the American suburbs of ghost stories (rural mailbox,
 *  front porch steps, a garage door that never quite closes, attic hatch ladder, basement stairs under a swinging bulb,
 *  a rabbit-ears TV full of static, a roadside motel sign, a rusty pickup), Japanese homes, streets and offices (laid-out
 *  futon, fusuma, butsudan, vending machines, konbini shelf, izakaya counter, jizo, shrine offering box, desk island,
 *  train straps, tokonoma) and Korean ones (banchan floor table, kimchi fridge, apartment entry, samgyeopsal table,
 *  metro screen doors, PC-bang row, convenience-store patio table). Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, type PropDef, PAPER, RED, STONE, STONE_D, STONE_L, Steam, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, L, Tyre, rep, range, s } from "./kit";
import { Box, Candle, Glint, Glow, Rod, Shape, Stitch, Tuft, dk, hash, lt, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** an outlined stroke (cord, rope, pipe): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** a pair of glowing eyes in the dark (ghost stories) */
const Eyes = (x: number, y: number, t: number, k = 1, c = "#F4E04A") => {
  const blink = Math.sin(t * 1.3) > 0.93 ? 0.15 : 1;
  return <g>{Glow(x, y, 40 * k, c, 0.8)}{rep([-1, 1], (d) => <ellipse cx={x + d * 12 * k} cy={y} rx={6 * k} ry={7 * k * blink} fill={c} />)}</g>;
};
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
/** a glass bottle standing at (x, y): body w × h, neck */
const Bottle = (x: number, y: number, w: number, h: number, c: string, label?: string) => (
  <g>
    {Shape(`M ${x - w / 2} ${y} L ${x - w / 2} ${y - h * 0.62} Q ${x - w / 2} ${y - h * 0.74} ${x - w * 0.18} ${y - h * 0.8} L ${x - w * 0.18} ${y - h} L ${x + w * 0.18} ${y - h} L ${x + w * 0.18} ${y - h * 0.8} Q ${x + w / 2} ${y - h * 0.74} ${x + w / 2} ${y - h * 0.62} L ${x + w / 2} ${y} Z`, c, { sw: 4 })}
    {label && <rect x={x - w / 2 + 3} y={y - h * 0.5} width={w - 6} height={h * 0.26} fill={label} stroke={INK} strokeWidth={2.5} />}
    <path d={`M ${x - w * 0.28} ${y - h * 0.56} L ${x - w * 0.28} ${y - h * 0.12}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" opacity={0.6} />
  </g>
);
/** a white picket at x, ground to height h */
const Picket = (x: number, h: number, c = WHITE, w = 34) =>
  <path d={`M ${x - w / 2} 0 L ${x - w / 2} ${-h + 22} L ${x} ${-h} L ${x + w / 2} ${-h + 22} L ${x + w / 2} 0 Z`} fill={c} {...s} strokeWidth={5} />;
/** a steaming bowl at (x, y) (rim), rim half-width r */
const Bowl = (x: number, y: number, r: number, c: string, food: string) => (
  <g>
    <path d={`M ${x - r} ${y} Q ${x - r * 0.9} ${y + r * 0.8} ${x} ${y + r * 0.8} Q ${x + r * 0.9} ${y + r * 0.8} ${x + r} ${y} Z`} fill={c} {...s} strokeWidth={4} />
    <ellipse cx={x} cy={y} rx={r} ry={r * 0.22} fill={food} {...s} strokeWidth={4} />
  </g>
);
const PLASTIC = ["#2FA36B", "#D23A3A", "#2F7FD0"] as const;
const TERRA_POT = "#B5643C", NAVY_T = "#2C3E5A";

export const EXTRA24: Record<string, PropDef> = {
  // ── American suburbs ────────────────────────────────────────────────────────
  "rural-mailbox-post": { d: "American rural mailbox on a wooden post, house number on the side, red flag that flips up (hòm thư Mỹ)", r: "",
    g: { w: 240, h: 410 },
    b: (t, v) => {
      const c = pick(v, ["#8C9298", "#2E3238", "#3D6B8F"]), up = (v ?? 0) % 2 === 0;
      const a = (up ? 0 : 80) + Math.sin(t * 2.2) * 3;
      return (
        <g>
          {Box(-17, -300, 34, 300, WOOD, { grain: "v" })}
          {Box(-60, -312, 120, 18, WOOD_D, { sw: 5 })}
          {Shape("M -100 -306 L -100 -356 Q -100 -392 -20 -392 Q 70 -392 70 -356 L 70 -306 Z", c, { hi: "M -86 -350 Q -84 -376 -24 -378", shade: "M -100 -320 L 70 -320 L 70 -306 L -100 -306 Z" })}
          <path d="M -88 -306 L -88 -356 Q -88 -384 -76 -388" fill="none" stroke={dk(c, 0.4)} strokeWidth={4} />
          <rect x={-58} y={-350} width={92} height={30} rx={4} fill={WHITE} stroke={INK} strokeWidth={3} />
          <text x={-12} y={-327} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={24} fill={INK}>1428</text>
          <g transform={`rotate(${a} 60 -340)`}>
            {Rod(60, -340, 60, -410, RED, 9)}
            {Box(60, -410, 38, 26, RED, { sw: 4, flat: true })}
          </g>
          <circle cx={60} cy={-340} r={7} fill={METAL_D} stroke={INK} strokeWidth={3} />
          {Tuft(-30, 1.1)}{Tuft(28, 0.8)}
        </g>
      );
    } },
  "front-porch-steps": { d: "American front porch: three wooden steps up to a railed porch, a porch light that glows at night, a potted fern (bậc thềm hiên nhà Mỹ) — sit on the steps", r: "seat blocking",
    g: { w: 580, h: 560, seat: 112 },
    b: (t, v, night) => {
      const paint = pick(v, [WHITE, "#E9E1CC", "#C9D4D8"]), deck = pick(v, ["#8A5A3A", "#6E6A66", "#9A6A3C"], 1);
      return (
        <g>
          {Box(-290, -168, 580, 168, dk(paint, 0.25), { flat: true })}
          {rep(range(7), (i) => L(`M ${-280 + i * 90} -160 L ${-200 + i * 90} -8 M ${-200 + i * 90} -160 L ${-280 + i * 90} -8`, 4, dk(paint, 0.5)))}
          {Box(-290, -186, 580, 22, deck, { sw: 6 })}
          {rep([-1, 1], (d) => <g>
            {Rod(d * 270, -186, d * 270, -548, paint, 26)}
            {Box(d < 0 ? -270 : 170, -330, 100, 16, paint, { sw: 5 })}
            {rep(range(4), (i) => Rod(d * (180 + i * 24), -186, d * (180 + i * 24), -322, paint, 8))}
          </g>)}
          {Box(-290, -560, 580, 26, paint, { sw: 6 })}
          {/* porch light on the left post */}
          {night && Glow(-232, -420, 150, "#FFD27A", 1.1)}
          {Box(-246, -470, 28, 14, DARK, { sw: 4, flat: true })}
          {Shape("M -252 -456 L -212 -456 L -218 -396 L -246 -396 Z", night ? "#FFE58A" : "#F2E6B8", { sw: 5 })}
          {Box(-250, -398, 36, 10, DARK, { sw: 4, flat: true })}
          {/* steps (top first) */}
          {rep([2, 1, 0], (i) => <g>
            {Box(-150, -(i + 1) * 56, 300, 56, paint, { sw: 6 })}
            {Box(-160, -(i + 1) * 56 - 6, 320, 14, deck, { sw: 5, flat: true })}
          </g>)}
          {rep([-1, 1], (d) => Rod(d * 170, -10, d * 170, -300, paint, 16))}
          {Rod(-170, -300, -170, -186, paint, 16)}
          {/* potted fern */}
          {Shape("M 196 0 L 186 -70 L 266 -70 L 256 0 Z", TERRA_POT, { sw: 5 })}
          {rep([-60, -30, 0, 30, 60], (a, i) => Stroke(`M 226 -70 q ${a * 0.8} -40 ${a * 1.6 + Math.sin(t * 1.4 + i) * 4} -${70 - Math.abs(a) * 0.5}`, LEAF, 8, 6))}
        </g>
      );
    } },
  "garage-door-rollup": { d: "suburban garage door half rolled up, a dark gap underneath, oil stain on the driveway, eyes in the dark at night (cửa gara)", r: "blocking",
    g: { w: 860, h: 760 },
    b: (t, v, night) => {
      const wall = pick(v, ["#D9D2C2", "#C7CCD0", "#E2D6BC"]), door = pick(v, [WHITE, "#E9E4D8", "#B8BEC4"], 1);
      const gap = clamp(pick(v, [0.12, 0.3, 0.45], 2) + 0.04 * Math.sin(t * 0.6), 0, 0.6) * 680;
      return (
        <g>
          {Box(-430, -760, 860, 760, wall, { flat: true })}
          {rep(range(18), (i) => L(`M -430 ${-40 - i * 40} L -400 ${-40 - i * 40} M 400 ${-40 - i * 40} L 430 ${-40 - i * 40}`, 3, dk(wall, 0.35)))}
          <rect x={-380} y={-680} width={760} height={680} fill="#1A1A20" />
          {night && gap > 60 && Eyes(120, -gap * 0.45, t, 1.1)}
          {rep(range(4), (i) => {
            const y0 = -680 + i * 170 - gap, top = Math.max(y0, -680), bot = y0 + 170;
            if (bot - top < 12) return null;
            return <g>
              {Box(-380, top, 760, bot - top, door, { sw: 5 })}
              {bot - top > 120 && rep(range(4), (k) => <rect x={-350 + k * 182} y={bot - 140} width={150} height={110} rx={6} fill={lt(door, 0.15)} stroke={dk(door, 0.35)} strokeWidth={4} />)}
              {i === 3 && Box(-40, bot - 40, 80, 14, METAL_D, { sw: 4, flat: true })}
            </g>;
          })}
          {Box(-410, -760, 820, 84, wall, { sw: 6 })}
          {rep([-1, 1], (d) => Box(d > 0 ? 380 : -410, -690, 30, 690, lt(wall, 0.3), { sw: 5 }))}
          {night && Glow(0, -720, 160, "#FFD27A", 0.9)}
          {Shape("M -40 -740 L 40 -740 L 30 -706 L -30 -706 Z", night ? "#FFE58A" : "#E8E0C0", { sw: 4 })}
          <ellipse cx={-120} cy={-6} rx={90} ry={10} fill="#2A2A2A" opacity={0.5} />
        </g>
      );
    } },
  "backyard-kettle-grill": { d: "backyard charcoal kettle grill, lid hung on the side, burgers and hot dogs smoking on the grate (lò nướng than sân sau Mỹ)", r: "beside",
    g: { w: 320, h: 560 },
    b: (t, v, night) => {
      const c = pick(v, ["#2A2C30", "#B02A26", "#2E4E7A"]);
      return (
        <g>
          {rep([-1, 1], (d) => Rod(d * 30, -200, d * 96, 0, METAL, 9))}
          {Rod(0, -200, 0, -16, METAL, 9)}
          <ellipse cx={0} cy={-90} rx={70} ry={12} fill={METAL} {...s} strokeWidth={4} />
          {rep([-1, 1], (d) => Tyre(d * 96, -18, 18))}
          {night && Glow(0, -300, 120, "#FF8A3A", 1)}
          {Shape("M -112 -300 Q -112 -190 0 -190 Q 112 -190 112 -300 Z", c, { hi: "M -96 -282 Q -90 -220 -40 -204" })}
          <ellipse cx={0} cy={-300} rx={112} ry={18} fill="#3A2A22" {...s} strokeWidth={5} />
          {rep([-80, -40, 0, 40, 80], (x) => L(`M ${x} -314 L ${x} -286`, 3, METAL))}
          {rep([-60, 0, 58], (x, i) => i === 1
            ? <g><ellipse cx={x} cy={-312} rx={34} ry={11} fill="#7A4A2A" {...s} strokeWidth={4} /><path d={`M ${x - 22} -314 L ${x + 22} -314`} stroke="#3A2010" strokeWidth={3} /></g>
            : <rect x={x - 30} y={-320} width={60} height={14} rx={7} fill="#C0603A" {...s} strokeWidth={4} />)}
          <g transform="rotate(-58 140 -300)">
            {Shape("M 30 -300 Q 30 -400 140 -400 Q 250 -400 250 -300 Z", c, { hi: "M 50 -312 Q 56 -380 132 -388" })}
            {Box(122, -420, 36, 18, DARK, { sw: 4, flat: true })}
          </g>
          {Steam(t, -30, -330, 1.1)}{Steam(t + 1.3, 40, -340, 0.9)}
        </g>
      );
    } },
  "backyard-trampoline": { d: "round backyard trampoline with a safety net, padded rim and a ball bouncing on the mat (bạt nhún sân sau)", r: "blocking",
    g: { w: 780, h: 800 },
    b: (t, v) => {
      const pad = pick(v, ["#2F7FD0", "#2FA36B", "#E0533A"]), bounce = Math.abs(Math.sin(t * 3));
      return (
        <g>
          {rep([-300, -100, 100, 300], (x) => <g>{Rod(x - 30, -250, x - 40, 0, METAL, 10)}{Rod(x + 30, -250, x + 40, 0, METAL, 10)}{Rod(x - 40, -6, x + 40, -6, METAL, 10)}</g>)}
          {rep([-340, -180, 180, 340], (x) => Rod(x, -260, x * 1.02, -760, METAL_D, 12))}
          <path d="M -340 -260 L -340 -740 Q -260 -790 -180 -750 Q 0 -800 180 -750 Q 260 -790 340 -740 L 340 -260 Z" fill="#1E2A30" opacity={0.08} />
          <path d="M -340 -740 Q -260 -790 -180 -750 Q 0 -800 180 -750 Q 260 -790 340 -740" fill="none" stroke={INK} strokeWidth={14} />
          <path d="M -340 -740 Q -260 -790 -180 -750 Q 0 -800 180 -750 Q 260 -790 340 -740" fill="none" stroke={pad} strokeWidth={7} />
          <ellipse cx={0} cy={-262} rx={370} ry={50} fill={pad} {...s} />
          <ellipse cx={0} cy={-262 + bounce * 4} rx={318} ry={34} fill="#22262C" {...s} strokeWidth={5} />
          <path d="M -320 -266 Q -320 -296 -250 -306" fill="none" stroke={lt(pad, 0.45)} strokeWidth={6} strokeLinecap="round" />
          {(() => { const y = -300 - (1 - bounce) * 150; return <g>
            <circle cx={60} cy={y} r={34} fill={WHITE} {...s} strokeWidth={5} />
            <path d={`M 60 ${y - 14} l 13 9 l -5 15 l -16 0 l -5 -15 Z`} fill={INK} />
          </g>; })()}
        </g>
      );
    } },
  "push-lawn-mower": { d: "push lawn mower with a grass bag, cut grass flying (máy cắt cỏ đẩy tay)", r: "beside",
    g: { w: 380, h: 340 },
    b: (t, v) => {
      const c = pick(v, ["#C8352E", "#3E8A3C", "#E8893A"]), j = Math.sin(t * 40) * 1.2;
      return (
        <g>
          {Shape("M 50 -110 L 150 -60 Q 160 -30 130 -24 L 50 -30 Z", "#3A4A3A", { sw: 5 })}
          {Stitch("M 70 -90 L 135 -55", "#9AA88A")}
          {Rod(60, -100, 168, -318, DARK, 10)}{Rod(30, -100, 140, -318, DARK, 10)}
          {Rod(130, -318, 178, -318, "#2A2A2A", 14)}
          <g transform={`translate(0 ${j})`}>
            {Shape("M -170 -40 L -160 -100 Q -150 -116 -120 -116 L 60 -116 Q 80 -110 76 -80 L 70 -36 Z", c, { hi: "M -150 -100 L 50 -104" })}
            {Box(-120, -176, 110, 62, METAL, { rx: 14 })}
            {Box(-104, -196, 60, 22, DARK, { rx: 6, sw: 5 })}
            <circle cx={-14} cy={-150} r={10} fill={RED} stroke={INK} strokeWidth={3} />
          </g>
          {Tyre(-128, -32, 32)}{Tyre(40, -32, 32)}
          {rep(range(6), (i) => { const x = -190 - ((t * 120 + i * 40) % 140), y = -20 - hash(i, 2) * 50; return <path d={`M ${Math.max(-188, x)} ${y} l 8 -6`} stroke={LEAF} strokeWidth={5} strokeLinecap="round" />; })}
          {Tuft(-150, 0.9, LEAF_D)}{Tuft(110, 0.8, LEAF_D)}
        </g>
      );
    } },
  "gnome-picket-gate": { d: "white picket fence with a garden gate that creaks open in the wind and a garden gnome beside it (cổng rào trắng, tượng chú lùn)", r: "",
    g: { w: 780, h: 360, cover: true },
    b: (t, v) => {
      const c = pick(v, [WHITE, "#F2E8D0", "#D9E4E8"]), a = 18 + 14 * Math.sin(t * 0.9), k = Math.cos((a * Math.PI) / 180);
      return (
        <g>
          {rep([-1, 1], (d) => <g>
            {Box(d < 0 ? -380 : 100, -220, 280, 18, c, { sw: 5, flat: true })}
            {Box(d < 0 ? -380 : 100, -90, 280, 18, c, { sw: 5, flat: true })}
            {rep(range(6), (i) => Picket(d * (130 + i * 46), 270, c))}
          </g>)}
          <g transform={`translate(-98 0) scale(${k} 1)`}>
            {Box(0, -230, 190, 18, c, { sw: 5, flat: true })}
            {Box(0, -80, 190, 18, c, { sw: 5, flat: true })}
            <path d="M 10 -76 L 180 -218" stroke={INK} strokeWidth={22} /><path d="M 10 -76 L 180 -218" stroke={c} strokeWidth={10} />
            {rep(range(4), (i) => <g transform="translate(-2 0)">{Picket(28 + i * 44, 280 - Math.abs(i - 1.5) * 14, c)}</g>)}
          </g>
          {rep([-1, 1], (d) => <g>{Box(d * 100 - 16, -300, 32, 300, c, { sw: 5 })}<circle cx={d * 100} cy={-310} r={18} fill={c} {...s} strokeWidth={5} /></g>)}
          {/* gnome */}
          <g transform="translate(250 0)">
            {Shape("M -36 0 Q -40 -60 0 -64 Q 40 -60 36 0 Z", "#3D6B8F", { sw: 5 })}
            {Shape("M -28 -60 Q -30 -20 0 -14 Q 30 -20 28 -60 Z", WHITE, { sw: 4 })}
            <circle cx={0} cy={-78} r={20} fill="#F2B89A" {...s} strokeWidth={4} />
            <circle cx={0} cy={-72} r={6} fill="#E07A6A" />
            {Shape("M -24 -86 L 0 -150 L 24 -86 Z", RED, { sw: 5 })}
          </g>
          {Tuft(-300)}{Tuft(330, 0.8)}{Tuft(180, 0.9)}
        </g>
      );
    } },
  "attic-ladder-hatch": { d: "pull-down attic ladder hanging from a dark ceiling hatch, pull cord swinging, something watching from the attic at night (thang gác mái)", r: "blocking",
    g: { w: 480, h: 820 },
    b: (t, _v, night) => {
      const sw = sway(t * 0.6, 4);
      return (
        <g>
          {Box(-240, -820, 480, 44, CREAM, { sw: 6 })}
          <path d="M -130 -778 L 130 -778 L 110 -800 L -110 -800 Z" fill="#141418" {...s} strokeWidth={5} />
          {night && Eyes(10, -790, t, 0.7)}
          {/* hatch door hanging down from the right hinge */}
          <g transform="rotate(-8 130 -778)">{Box(124, -1000 + 222, 24, 230, lt(CREAM, 0.1), { sw: 5 })}</g>
          {/* ladder */}
          {rep([-1, 1], (d) => Rod(d * 62, -778, d * 112, 0, WOOD_L, 18))}
          {rep(range(9), (i) => { const u = (i + 0.7) / 10, y = -778 * (1 - u), hw = 62 + 50 * u; return Box(-hw, y - 7, hw * 2, 14, WOOD, { sw: 4, flat: true }); })}
          {rep([0.33, 0.66], (u) => rep([-1, 1], (d) => Box(d * (62 + 50 * u) - 14, -778 * (1 - u) - 10, 28, 20, METAL_D, { sw: 4, flat: true })))}
          <g transform={`rotate(${sw} 100 -778)`}>
            {L("M 100 -778 L 100 -560", 3)}
            <ellipse cx={100} cy={-548} rx={9} ry={14} fill={WOOD_D} stroke={INK} strokeWidth={3} />
          </g>
        </g>
      );
    } },
  "basement-stairs-bulb": { d: "steep wooden basement stairs with a rail, a bare light bulb swinging on its cord from the joist, darkness under the steps (cầu thang tầng hầm)", r: "blocking",
    g: { w: 660, h: 820 },
    b: (t, v, night) => {
      const w = pick(v, ["#8A6A48", "#7A6A5A", "#9A7A50"]), a = sway(t * 0.8, 9);
      const step = (i: number) => ({ x: -300 + i * 50, y: -(i + 1) * 62 });
      return (
        <g>
          <path d="M -300 0 L 230 -620 L 260 -620 L 260 0 Z" fill="#1C1C22" {...s} strokeWidth={5} />
          {night && Eyes(140, -110, t, 0.9)}
          {Rod(-300, -10, 240, -640, dk(w, 0.2), 26)}
          {rep(range(10), (i) => { const p = step(i); return <g>{Box(p.x - 10, p.y, 96, 18, w, { sw: 5 })}</g>; })}
          {rep([0, 4, 8], (i) => { const p = step(i); return Rod(p.x + 20, p.y, p.x + 20, p.y - 190, dk(w, 0.1), 10); })}
          {Rod(step(0).x + 20, step(0).y - 190, step(9).x + 20, step(9).y - 190, w, 12)}
          {Box(-330, -820, 660, 28, WOOD_D, { sw: 6, grain: "h" })}
          <g transform={`rotate(${a} -180 -792)`}>
            {L("M -180 -792 L -180 -610", 3)}
            {Box(-190, -616, 20, 22, METAL_D, { sw: 3, flat: true })}
            {night && Glow(-180, -570, 230, "#FFE9A0", 1.2)}
            <circle cx={-180} cy={-574} r={22} fill={night ? "#FFF2B0" : "#F2EEDC"} {...s} strokeWidth={4} />
            {L("M -186 -586 q 6 -8 12 0", 2.5, "#B08A3A")}
          </g>
        </g>
      );
    } },
  "rabbit-ears-tv": { d: "old wooden console TV on legs with rabbit-ear antenna, the screen hissing with static (TV đời cũ nhiễu sóng)", r: "beside",
    g: { w: 320, h: 440 },
    b: (t, v, night) => {
      const c = pick(v, [WOOD, "#7A4E30", "#B08050"]), fr = Math.floor(t * 15);
      return (
        <g>
          {rep([-1, 1], (d) => <g>{Rod(d * 120, -90, d * 136, 0, WOOD_D, 9)}{Rod(d * 70, -90, d * 76, -6, WOOD_D, 9)}</g>)}
          {Box(-150, -330, 300, 244, c, { rx: 18, grain: "h" })}
          {night && Glow(-40, -215, 200, "#BFD8FF", 0.9)}
          <rect x={-128} y={-312} width={184} height={196} rx={34} fill="#B8BEC4" {...s} strokeWidth={6} />
          {rep(range(46), (i) => { const x = -118 + hash(fr, i) * 160, y = -300 + hash(fr, i + 50) * 170, g = hash(fr, i + 99);
            return <rect x={x} y={y} width={6 + g * 14} height={4} fill={g > 0.5 ? "#FFFFFF" : "#555A60"} opacity={0.8} />; })}
          {rep(range(3), (i) => <rect x={-126} y={-300 + ((t * 120 + i * 70) % 180)} width={180} height={6} fill="#FFFFFF" opacity={0.3} />)}
          {Glint(-110, -270, 0.7)}
          {rep([-270, -210], (y) => <g><circle cx={102} cy={y} r={18} fill={CREAM} {...s} strokeWidth={4} /><path d={`M 102 ${y} l 10 -10`} stroke={INK} strokeWidth={3} /></g>)}
          {rep(range(5), (i) => L(`M 78 ${-176 + i * 12} L 126 ${-176 + i * 12}`, 3, dk(c, 0.5)))}
          <path d="M -24 -330 Q 0 -360 24 -330 Z" fill={DARK} {...s} strokeWidth={4} />
          {Rod(-6, -346, -96, -432, METAL, 5)}{Rod(6, -346, 88, -428, METAL, 5)}
          <circle cx={-96} cy={-432} r={6} fill={METAL} stroke={INK} strokeWidth={3} /><circle cx={88} cy={-428} r={6} fill={METAL} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "roadside-motel-sign": { d: "roadside motel sign on poles: neon MOTEL, a bulb-lit arrow with chasing lights, the NO of NO VACANCY flickering (biển nhà nghỉ ven đường Mỹ)", r: "noblock",
    g: { w: 520, h: 920 },
    b: (t, v, night) => {
      const neon = pick(v, ["#FF4A5A", "#4AE0FF", "#FF7AD8"]), board = pick(v, ["#2E5A6E", "#3A2E4A", "#7A3A2A"], 1);
      const flick = hash(Math.floor(t * 8), 3) > 0.25, chase = Math.floor(t * 6);
      return (
        <g>
          {rep([-120, 120], (x) => Rod(x, 0, x, -640, METAL_D, 22))}
          {Shape("M -240 -900 L 200 -900 Q 240 -900 240 -860 L 240 -700 L -240 -700 Z", board, { hi: "M -224 -884 L 196 -884" })}
          {night && Glow(0, -800, 300, neon, 0.75)}
          <text x={0} y={-764} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={104} letterSpacing={6} fill={night ? lt(neon, 0.45) : neon} stroke={INK} strokeWidth={3}>MOTEL</text>
          {Shape("M -220 -694 L 150 -694 L 150 -632 L 196 -632 L 120 -540 L 44 -632 L 90 -632 L 90 -642 L -220 -642 Z", "#E8C25A")}
          {rep(range(10), (i) => { const on = (i + chase) % 3 === 0;
            const x = i < 7 ? -196 + i * 44 : 120, y = i < 7 ? -668 : -620 + (i - 7) * 29;
            return <g>{on && night && Glow(x, y, 26, "#FFE07A", 1)}<circle cx={x} cy={y} r={9} fill={on ? "#FFF6B0" : "#B89A50"} stroke={INK} strokeWidth={2.5} /></g>; })}
          {L("M -110 -520 L -110 -500 M 110 -520 L 110 -500", 4)}
          {Box(-180, -500, 360, 70, DARK, { rx: 8 })}
          {flick && night && Glow(-118, -465, 70, "#FF4A3A", 0.9)}
          <text x={-118} y={-450} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={40} fill={flick ? "#FF5A4A" : "#4A2A2A"}>NO</text>
          <text x={46} y={-450} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={40} fill={night ? "#FF8A6A" : "#C85A4A"}>VACANCY</text>
          {Tuft(-120)}{Tuft(120, 0.9)}
        </g>
      );
    } },
  "rusty-pickup-front": { d: "old rusty pickup truck seen from the front: chrome grille, round headlights that blaze at night, rust patches (xe bán tải cũ gỉ sét)", r: "blocking",
    g: { w: 640, h: 560 },
    b: (t, v, night) => {
      const c = pick(v, ["#5E8A86", "#A8483A", "#D8CFAE"]), rust = "#8A4A24";
      return (
        <g>
          {night && <g>{rep([-1, 1], (d) => <path d={`M ${d * 216} -220 L ${d * 320} -120 L ${d * 120} -120 Z`} fill="#FFF2B0" opacity={0.25} />)}</g>}
          {rep([-1, 1], (d) => <rect x={d * 232 - 38} y={-150} width={76} height={150} rx={22} fill={DARK} {...s} />)}
          {Shape("M -290 -170 L -296 -300 Q -290 -330 -230 -330 L 230 -330 Q 290 -330 296 -300 L 290 -170 Z", c, { hi: "M -270 -306 L 270 -306", shade: "M -292 -200 L 292 -200 L 290 -170 L -290 -170 Z" })}
          {Shape("M -200 -330 L -176 -500 Q -170 -516 -150 -516 L 150 -516 Q 170 -516 176 -500 L 200 -330 Z", c)}
          {Shape("M -180 -344 L -160 -488 L 160 -488 L 180 -344 Z", "#2A3A48")}
          {Glint(-140, -400, 1.2)}
          {L("M 0 -488 L 0 -344", 4)}
          {rep([-1, 1], (d) => Box(d * 200 - (d > 0 ? 0 : 36), -420, 36, 40, DARK, { sw: 4, flat: true }))}
          {Box(-150, -276, 300, 100, "#C9CED2", { rx: 10 })}
          {rep(range(9), (i) => L(`M ${-126 + i * 31.5} -266 L ${-126 + i * 31.5} -186`, 5, METAL_D))}
          {rep([-1, 1], (d) => <g>
            {night && Glow(d * 216, -224, 100, "#FFF2B0", 1.2)}
            <circle cx={d * 216} cy={-224} r={40} fill={METAL} {...s} />
            <circle cx={d * 216} cy={-224} r={28} fill={night ? "#FFFBE0" : "#E8F0F4"} {...s} strokeWidth={4} />
          </g>)}
          {Box(-300, -156, 600, 44, "#C9CED2", { rx: 16 })}
          {Box(-60, -150, 120, 30, "#E8D8A0", { rx: 4, sw: 4 })}
          <path d="M 196 -310 q 30 -10 50 10 q 20 20 0 36 q -40 10 -50 -10 Z" fill={rust} opacity={0.85} />
          <path d="M -260 -200 q 20 -16 46 -4 q 10 18 -10 26 q -30 6 -36 -22 Z" fill={rust} opacity={0.85} />
          <path d="M -150 -150 q 20 -6 30 6 q -10 14 -30 -6 Z" fill={rust} opacity={0.8} />
          {Tuft(-300, 1.1)}{Tuft(300, 1.2)}
        </g>
      );
    } },
  "basement-furnace": { d: "old basement furnace with a flame flickering behind its grate, ducts overhead, a water heater beside it (lò sưởi tầng hầm)", r: "beside",
    g: { w: 480, h: 620 },
    b: (t, v, night) => {
      const c = pick(v, ["#B8B4A8", "#8E9A8A", "#A89A88"]), fl = 0.8 + 0.2 * Math.sin(t * 9) * Math.sin(t * 5.3);
      return (
        <g>
          {Box(-200, -620, 150, 130, METAL, { sw: 6 })}
          {Box(-240, -610, 60, 40, METAL, { sw: 5 })}
          {Box(-230, -490, 230, 490, c, { rx: 6 })}
          {rep(range(4), (i) => <circle cx={-218 + i * 4} cy={-470 + i * 140} r={4} fill={METAL_D} />)}
          <rect x={-190} y={-210} width={150} height={110} rx={6} fill="#2A1A10" {...s} strokeWidth={5} />
          {Glow(-115, -150, 110 * fl, "#FF7A2A", night ? 1.2 : 0.6)}
          {Fl(t, -140, -108, 0.35)}{Fl(t, -90, -108, 0.3, 2)}
          {rep(range(6), (i) => L(`M ${-182 + i * 27} -206 L ${-182 + i * 27} -104`, 5, DARK))}
          {rep(range(5), (i) => L(`M -200 ${-440 + i * 20} L -30 ${-440 + i * 20}`, 3, dk(c, 0.4)))}
          <rect x={-170} y={-330} width={90} height={60} fill={PAPER} stroke={INK} strokeWidth={3} />
          {/* water heater */}
          {Stroke("M 110 -460 L 110 -560 L -50 -560", METAL_D, 10)}
          {Stroke("M 150 -460 L 150 -590", "#C08A55", 10)}
          {Shape("M 40 0 L 40 -430 Q 40 -470 120 -470 Q 200 -470 200 -430 L 200 0 Z", lt(c, 0.25), { hi: "M 56 -420 Q 60 -454 110 -458" })}
          <rect x={80} y={-300} width={80} height={56} fill={WHITE} stroke={INK} strokeWidth={3} />
          <rect x={98} y={-70} width={44} height={34} rx={4} fill={DARK} stroke={INK} strokeWidth={3} />
          <ellipse cx={120} cy={-50} rx={8} ry={6} fill="#5AB8FF" />
        </g>
      );
    } },
  "curbside-trash-bins": { d: "two wheelie trash bins at the curb (trash and recycling), one lid lifting — something rummaging at night (thùng rác lề đường Mỹ)", r: "",
    g: { w: 480, h: 380 },
    b: (t, v, night) => {
      const lift = Math.max(0, Math.sin(t * 1.1)) * 18;
      const bin = (x: number, c: string, open: number, sym: string) => (
        <g>
          {Tyre(x + 60, -22, 22)}
          {Shape(`M ${x - 80} -320 L ${x + 80} -320 L ${x + 66} -20 L ${x - 66} -20 Z`, c, { hi: `M ${x - 64} -300 L ${x - 54} -40`, shade: `M ${x - 70} -60 L ${x + 70} -60 L ${x + 66} -20 L ${x - 66} -20 Z` })}
          {L(`M ${x - 72} -260 L ${x + 72} -260`, 4, dk(c, 0.4))}
          <text x={x} y={-150} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={60} fill={lt(c, 0.5)}>{sym}</text>
          <g transform={`rotate(${-open} ${x + 86} -322)`}>{Box(x - 88, -340, 176, 22, dk(c, 0.15), { rx: 6, sw: 5 })}</g>
          {Rod(x + 76, -310, x + 100, -306, DARK, 8)}
        </g>
      );
      return (
        <g>
          {Box(-240, -14, 480, 14, STONE_L, { sw: 5, flat: true })}
          {night && lift > 6 && Eyes(110, -330 - lift * 0.3, t, 0.6)}
          {bin(-110, pick(v, ["#3E6A3C", "#4A4E54"]), 0, "")}
          {Shape("M -140 -330 Q -150 -380 -100 -372 Q -60 -384 -70 -334 Z", "#2A2A2E", { sw: 5 })}
          {bin(120, pick(v, ["#2F6FB0", "#2F6FB0", "#3E6A3C"], 1), lift, "♻")}
        </g>
      );
    } },
  "creaky-closet-door": { d: "bedroom closet door standing ajar, creaking a little, hanging clothes in the dark gap — and eyes at night (cửa tủ quần áo hé mở)", r: "",
    g: { w: 380, h: 680 },
    b: (t, v, night) => {
      const c = pick(v, [WHITE, "#E8DCC4", "#C9D4D8"]), k = 0.8 - 0.05 * Math.sin(t * 0.7) - 0.02 * Math.sin(t * 2.3);
      return (
        <g>
          {Box(-170, -660, 340, 660, c, { sw: 6 })}
          <rect x={-140} y={-630} width={280} height={630} fill="#121216" stroke={INK} strokeWidth={5} />
          {L("M -136 -540 L 136 -540", 6, METAL_D)}
          {rep([60, 92, 120], (x, i) => <path d={`M ${x - 26} -520 L ${x + 26} -520 L ${x + 22} -300 L ${x - 22} -300 Z`} fill={pick(i, ["#3A3040", "#2A3440", "#40302A"])} stroke="#000" strokeWidth={3} />)}
          {night && Eyes(112, -420, t, 0.8)}
          <g transform={`translate(-140 0) scale(${k} 1)`}>
            {Box(0, -630, 280, 630, lt(c, 0.08), { sw: 6 })}
            {rep([[-600, 260], [-310, 280]] as const, ([y, h]) => <rect x={36} y={y} width={208} height={h} rx={6} fill="none" stroke={dk(c, 0.3)} strokeWidth={5} />)}
            <circle cx={250} cy={-310} r={12} fill={GOLD} {...s} strokeWidth={4} />
          </g>
        </g>
      );
    } },

  // ── Japan ──────────────────────────────────────────────────────────────────
  "floor-futon-bed": { d: "Japanese futon laid out on the tatami: mattress, patterned quilt and a buckwheat pillow on the left (nệm futon Nhật) — lie or sit on it", r: "seat pillow_left blocking",
    g: { w: 680, h: 130, seat: 60 },
    b: (t, v) => {
      const q = pick(v, ["#3D5A8C", "#C8506A", "#5E8A6A"]), br = 1 + 0.015 * Math.sin(t * 1.6);
      return (
        <g>
          {Box(-340, -16, 680, 16, "#C9C17A", { sw: 5, flat: true })}
          {Box(-320, -54, 640, 40, WHITE, { rx: 16, sw: 6 })}
          {Stitch("M -300 -34 L 300 -34", "#B8B0A0")}
          {Shape("M -170 -48 Q -176 -100 -120 -104 L 290 -104 Q 330 -100 326 -60 L 320 -40 L -166 -40 Z", q, { hi: "M -150 -90 L 280 -94" })}
          {rep([-60, 60, 180], (x) => <g><circle cx={x} cy={-72} r={18} fill="none" stroke={lt(q, 0.55)} strokeWidth={5} /><circle cx={x} cy={-72} r={6} fill={lt(q, 0.55)} /></g>)}
          {Box(-180, -110, 80, 70, WHITE, { rx: 10, sw: 5 })}
          <g transform={`translate(-250 -70) scale(1 ${br})`}><ellipse cx={0} cy={0} rx={62} ry={26} fill="#E8D8A8" {...s} strokeWidth={5} />
            {Stitch("M -40 0 L 40 0", "#B8A070")}</g>
        </g>
      );
    } },
  "fusuma-sliding-doors": { d: "pair of painted fusuma sliding doors (waves and a red sun) in a wooden track, one sliding open on a dark room (cửa kéo fusuma)", r: "noblock",
    g: { w: 660, h: 660 },
    b: (t, v) => {
      const bg = pick(v, ["#EAD9A8", "#E8E2D0", "#D8C890"]), o = 70 + 60 * Math.sin(t * 0.5);
      const panel = (x: number, k: number) => (
        <g transform={`translate(${x} 0)`}>
          {Box(0, -606, 300, 592, bg, { sw: 8, flat: true })}
          <rect x={10} y={-596} width={280} height={572} fill="none" stroke="#2A1A14" strokeWidth={10} />
          {k === 0
            ? <g><circle cx={190} cy={-420} r={60} fill="#D8402F" stroke={INK} strokeWidth={4} />
              {rep(range(3), (i) => <path d={`M 20 ${-200 + i * 50} q 40 -50 80 0 q 40 -50 80 0 q 40 -50 80 0 q 20 -24 40 0`} fill="none" stroke="#2C4E7A" strokeWidth={6} strokeLinecap="round" />)}</g>
            : <g>{rep(range(3), (i) => <path d={`M 20 ${-200 + i * 50} q 40 -50 80 0 q 40 -50 80 0 q 40 -50 80 0 q 20 -24 40 0`} fill="none" stroke="#2C4E7A" strokeWidth={6} strokeLinecap="round" />)}
              <path d="M 40 -300 L 120 -470 L 170 -390 L 210 -440 L 280 -300 Z" fill="#9AA8A0" stroke={INK} strokeWidth={4} strokeLinejoin="round" /></g>}
          <ellipse cx={k === 0 ? 270 : 30} cy={-300} rx={12} ry={22} fill={DARK} stroke={GOLD} strokeWidth={3} />
        </g>
      );
      return (
        <g>
          <rect x={-310} y={-606} width={620} height={592} fill="#18161A" />
          {panel(-310, 0)}
          {panel(10 - o, 1)}
          {Box(-330, -660, 660, 54, WOOD, { grain: "h" })}
          {Box(-330, -18, 660, 18, WOOD_D, { sw: 5, flat: true })}
        </g>
      );
    } },
  "butsudan-altar": { d: "Japanese butsudan family altar: black lacquer cabinet with gold interior, doors open, candles, incense, a small photo and a brass bell bowl (bàn thờ Phật gia đình Nhật)", r: "beside",
    g: { w: 420, h: 520 },
    b: (t, v, night) => {
      const lq = pick(v, ["#2A1C18", "#4A2A1C", "#1E1E22"]);
      return (
        <g>
          {Box(-150, -160, 300, 160, lq, { rx: 4 })}
          {rep([-110, 10], (x) => <g><rect x={x} y={-130} width={100} height={46} rx={4} fill={lt(lq, 0.1)} stroke={GOLD} strokeWidth={3} /><circle cx={x + 50} cy={-107} r={5} fill={GOLD} /></g>)}
          {rep([-1, 1], (d) => Shape(`M ${d * 130} -480 L ${d * 196} -462 L ${d * 196} -178 L ${d * 130} -166 Z`, lq, { sw: 5 }))}
          {rep([-1, 1], (d) => <path d={`M ${d * 142} -450 L ${d * 184} -440 L ${d * 184} -200 L ${d * 142} -192 Z`} fill="none" stroke={GOLD} strokeWidth={3} />)}
          {Box(-130, -480, 260, 320, lq, { rx: 4 })}
          {night && Glow(0, -300, 200, "#FFC75A", 1)}
          {Box(-104, -454, 208, 268, "#B8862A", { flat: true, sw: 5 })}
          {Box(-80, -300, 160, 24, "#D9A93B", { sw: 4, flat: true })}
          {Box(-60, -340, 120, 40, "#D9A93B", { sw: 4, flat: true })}
          {Shape("M -24 -340 Q -28 -380 0 -386 Q 28 -380 24 -340 Z", "#F2C94C", { sw: 4 })}
          <circle cx={0} cy={-398} r={14} fill="#F2C94C" {...s} strokeWidth={4} />
          <ellipse cx={0} cy={-398} rx={30} ry={34} fill="none" stroke="#FFE07A" strokeWidth={4} />
          {rep([-1, 1], (d) => <g><rect x={d * 72 - 12} y={-382} width={24} height={60} rx={3} fill={INK} stroke={GOLD} strokeWidth={2.5} /></g>)}
          <rect x={-40} y={-268} width={44} height={56} fill={WHITE} {...s} strokeWidth={4} />
          <circle cx={-18} cy={-246} r={10} fill="#8A8A8A" /><path d="M -32 -216 Q -18 -236 -4 -216 Z" fill="#8A8A8A" />
          {Candle(-80, -186, t, 40)}{Candle(80, -186, t + 0.4, 40)}
          {Shape("M 14 -186 L 10 -214 L 54 -214 L 50 -186 Z", "#7A6A5A", { sw: 4 })}
          {rep([22, 34, 46], (x, i) => L(`M ${x} -214 L ${x + (i - 1) * 4} -250`, 3, "#8A4A2A"))}
          {Steam(t, 34, -252, 0.45)}
          <ellipse cx={-130} cy={-176} rx={30} ry={8} fill="#8E3030" {...s} strokeWidth={3} />
          {Shape("M -154 -182 Q -152 -210 -130 -212 Q -108 -210 -106 -182 Z", "#C8963A", { sw: 4 })}
        </g>
      );
    } },
  "jidohanbaiki-pair": { d: "pair of Japanese drink vending machines glowing on a street corner, rows of cans and bottles, cold (blue) and hot (red) tags (máy bán nước tự động Nhật)", r: "beside",
    g: { w: 700, h: 600 },
    b: (t, v, night) => {
      const machine = (x: number, c: string, i: number) => (
        <g>
          {Box(x, -590, 330, 590, c, { rx: 10 })}
          <rect x={x + 18} y={-570} width={294} height={270} rx={6} fill={night ? "#F4FAFF" : "#E2EEF6"} {...s} strokeWidth={5} />
          {rep(range(3), (r) => <g>
            {rep(range(6), (k) => { const cc = pick(i * 31 + r * 7 + k, ["#D8402F", "#2F7FD0", "#F0B429", "#3E8A3C", "#7A4E8C", "#E8893A", WHITE, "#3A2A20"]), bx = x + 36 + k * 46, by = -480 + r * 86;
              return <g>{r === 0 ? Bottle(bx + 10, by, 20, 64, cc, WHITE) : Box(bx, by - 52, 22, 52, cc, { rx: 4, sw: 3, flat: true })}
                <rect x={bx - 4} y={by + 8} width={30} height={8} fill={r === 2 && k > 2 ? "#E03A2A" : "#2F7FD0"} /></g>; })}
          </g>)}
          {rep(range(6), (k) => <circle cx={x + 47 + k * 46} cy={-294} r={5} fill="#FF4A3A" stroke={INK} strokeWidth={2} />)}
          {Box(x + 230, -270, 70, 110, DARK, { rx: 6, sw: 4 })}
          <rect x={x + 248} y={-250} width={34} height={14} rx={3} fill="#7CFF8A" />
          {rep(range(2), (k) => <rect x={x + 250} y={-220 + k * 26} width={30} height={10} rx={3} fill={METAL} />)}
          {Box(x + 40, -130, 250, 64, "#1A1A1E", { rx: 8, sw: 5 })}
          <rect x={x + 20} y={-296} width={190} height={30} fill={dk(c, 0.2)} />
          {Glint(x + 40, -520, 1)}
          {Box(x + 10, -18, 310, 18, DARK, { sw: 4, flat: true })}
        </g>
      );
      return (
        <g>
          {night && Glow(0, -420, 420, "#DDEEFF", 0.9)}
          {machine(-345, pick(v, [WHITE, "#D8402F", "#2F6FB0"]), 1)}
          {machine(15, pick(v, ["#D8402F", "#2F6FB0", WHITE], 1), 2)}
        </g>
      );
    } },
  "konbini-shelf-aisle": { d: "Japanese convenience-store shelf: onigiri rice balls, bento boxes, sandwiches, bottled tea, yellow price strips (kệ cửa hàng tiện lợi Nhật)", r: "beside",
    g: { w: 420, h: 500 },
    b: () => (
      <g>
        {Box(-200, -490, 400, 490, "#E8E8E4", { flat: true })}
        {Box(-210, -500, 420, 40, "#2FA36B", { sw: 6 })}
        <text x={0} y={-470} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={28} fill={WHITE}>おにぎり・お弁当</text>
        {rep([-80, -190, -300, -410], (y) => <g>{Box(-200, y, 400, 16, METAL, { sw: 4, flat: true })}<rect x={-196} y={y + 16} width={392} height={12} fill={YELLOW} stroke={INK} strokeWidth={2.5} /></g>)}
        {rep(range(7), (k) => { const x = -170 + k * 56; return <g>
          <path d={`M ${x - 24} -410 L ${x} -452 L ${x + 24} -410 Z`} fill={WHITE} {...s} strokeWidth={4} strokeLinejoin="round" />
          <rect x={x - 10} y={-428} width={20} height={18} fill="#1E2A20" /></g>; })}
        {rep(range(4), (k) => { const x = -186 + k * 94; return <g>
          {Box(x, -340, 84, 40, WHITE, { rx: 4, sw: 4, flat: true })}
          <rect x={x + 6} y={-334} width={34} height={28} fill="#E8893A" /><rect x={x + 44} y={-334} width={34} height={28} fill="#5FA34A" /></g>; })}
        {rep(range(6), (k) => { const x = -176 + k * 70; return <path d={`M ${x - 26} -190 L ${x + 26} -190 L ${x - 26} -246 Z`} fill={pick(k, ["#F2D29A", "#F4E4B4"])} {...s} strokeWidth={4} />; })}
        {rep(range(9), (k) => Bottle(-176 + k * 44, -80, 30, 84, pick(k, ["#7FA85A", "#C8A050", "#B8D8E8", "#D88A3A"]), pick(k + 1, [WHITE, "#2F7FD0", "#3E8A3C"])))}
        {Box(-200, -30, 400, 30, DARK, { sw: 5, flat: true })}
      </g>
    ) },
  "izakaya-lantern-counter": { d: "izakaya bar counter: red paper lanterns, handwritten menu strips, big sake bottles on the back shelf, beer and yakitori on the counter (quầy quán nhậu izakaya)", r: "counter seat table_set",
    g: { w: 780, h: 720, seat: 330, front: true },
    b: (t, _v, night) => (
      <g>
        {Box(-380, -580, 760, 24, WOOD_D, { sw: 5 })}
        {rep(range(7), (k) => Bottle(-330 + k * 110, -580, 44, 150, pick(k, ["#2A4A2A", "#3A2A1A", "#2A3A5A"]), pick(k, [WHITE, PAPER, "#F2E0A0"])))}
        {rep(["焼鳥", "ビール", "枝豆", "刺身", "熱燗", "唐揚"], (txt, k) => <g>
          <rect x={-366 + k * 124} y={-540} width={44} height={150} fill={PAPER} stroke={INK} strokeWidth={3} />
          {rep([...txt], (ch, j) => <text x={-344 + k * 124} y={-506 + j * 34} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={28} fill={INK}>{ch}</text>)}
        </g>)}
        {rep([-260, 0, 260], (x, i) => {
          const a = sway(t, 3, i);
          return <g transform={`rotate(${a} ${x} -720)`}>
            {L(`M ${x} -720 L ${x} -680`, 4)}
            {night && Glow(x, -630, 120, "#FF6A3A", 1)}
            <ellipse cx={x} cy={-630} rx={46} ry={52} fill="#D8302A" {...s} strokeWidth={6} />
            {rep([-30, 0, 30], (dy) => <path d={`M ${x - 44 * Math.sqrt(1 - (dy / 52) ** 2)} ${-630 + dy} L ${x + 44 * Math.sqrt(1 - (dy / 52) ** 2)} ${-630 + dy}`} stroke={dk("#D8302A", 0.3)} strokeWidth={3} />)}
            {rep([-1, 1], (d) => Box(x - 22, -630 + d * 52 - (d < 0 ? 8 : 0), 44, 8, INK, { sw: 3, flat: true }))}
            <text x={x} y={-618} textAnchor="middle" fontFamily="serif" fontWeight={900} fontSize={32} fill={INK}>酒</text>
          </g>;
        })}
      </g>
    ),
    f: (t) => (
      <g>
        {Box(-380, -310, 760, 310, WOOD_D, { grain: "v" })}
        {Box(-392, -334, 784, 28, WOOD_L, { grain: "h" })}
        {Shape("M -260 -334 L -258 -420 L -200 -420 L -198 -334 Z", "#F2B53A", { sw: 5 })}
        <path d="M -262 -420 q 14 -16 30 -4 q 16 -14 32 4 Z" fill={WHITE} {...s} strokeWidth={4} />
        <path d="M -198 -404 q 26 0 26 26 q 0 22 -26 22" fill="none" stroke={INK} strokeWidth={6} />
        <ellipse cx={-60} cy={-342} rx={80} ry={12} fill={WHITE} {...s} strokeWidth={4} />
        {rep([-100, -60, -20], (x) => <g>{L(`M ${x - 20} -350 L ${x + 30} -364`, 4, WOOD_L)}{rep([0, 1, 2], (j) => <circle cx={x - 8 + j * 12} cy={-356 - j * 3} r={7} fill="#9A5A2A" stroke={INK} strokeWidth={2.5} />)}</g>)}
        {Shape("M 120 -334 Q 104 -380 122 -400 L 122 -420 L 142 -420 L 142 -400 Q 160 -380 144 -334 Z", WHITE, { sw: 4 })}
        {rep([180, 214], (x) => Shape(`M ${x - 12} -334 L ${x - 14} -356 L ${x + 14} -356 L ${x + 12} -334 Z`, CREAM, { sw: 3 }))}
        {Steam(t, -60, -360, 0.5)}
      </g>
    ) },
  "ramen-ticket-machine": { d: "ramen-shop meal-ticket machine (shokken-ki): rows of glowing menu buttons, bill slot and ticket tray (máy bán vé món ăn quán ramen)", r: "beside",
    g: { w: 240, h: 520 },
    b: (_t, v, night) => {
      const c = pick(v, [CREAM, "#C8352E", METAL]);
      return (
        <g>
          {Box(-110, -500, 220, 500, c, { rx: 10 })}
          {Box(-96, -490, 192, 44, "#2A2A30", { rx: 6, sw: 4 })}
          <text x={0} y={-458} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={26} fill="#FFD43B">食券</text>
          {night && Glow(0, -330, 150, "#FFF2C0", 0.8)}
          {rep(range(20), (i) => { const x = -86 + (i % 4) * 44, y = -432 + Math.floor(i / 4) * 44, cc = pick(i, ["#F2D29A", "#F4B0A0", "#B8E0B0", "#FFF2A0", "#B8D0F0"]);
            return <g><rect x={x} y={y} width={38} height={36} rx={4} fill={night ? lt(cc, 0.3) : cc} stroke={INK} strokeWidth={3} />
              <circle cx={x + 19} cy={y + 16} r={8} fill={pick(i, ["#E8A040", "#C8603A", "#8A5A3A"], 2)} /></g>; })}
          {Box(-86, -200, 80, 40, DARK, { rx: 4, sw: 4 })}
          <rect x={-78} y={-184} width={64} height={8} fill="#7CFF8A" />
          {Box(20, -200, 66, 22, METAL_D, { rx: 3, sw: 4 })}
          {Box(-60, -120, 120, 50, "#1A1A1E", { rx: 6, sw: 5 })}
          <rect x={-30} y={-104} width={30} height={20} fill={WHITE} stroke={INK} strokeWidth={2} />
          {Box(-110, -18, 220, 18, DARK, { sw: 4, flat: true })}
        </g>
      );
    } },
  "jizo-red-bib": { d: "small stone jizo statue with a red bib and knitted cap, a toy pinwheel turning beside it and an offering cup (tượng jizo đeo yếm đỏ)", r: "beside",
    g: { w: 260, h: 330 },
    b: (t, v) => {
      const c = pick(v, [STONE, "#A8A49A", "#8E949A"]);
      return (
        <g>
          {Box(-80, -50, 160, 50, STONE_D, { rx: 4 })}
          {Shape("M -56 -50 Q -62 -168 0 -176 Q 62 -168 56 -50 Z", c, { hi: "M -42 -70 Q -46 -150 -6 -160" })}
          <circle cx={0} cy={-204} r={40} fill={c} {...s} />
          <path d="M -40 -212 Q -40 -250 0 -252 Q 40 -250 40 -212 Z" fill={RED} {...s} strokeWidth={5} />
          <circle cx={0} cy={-256} r={10} fill={RED} {...s} strokeWidth={4} />
          {L("M -18 -200 q 6 5 12 0 M 6 -200 q 6 5 12 0 M -8 -184 q 8 6 16 0", 3.5)}
          {Shape("M -40 -164 L 40 -164 L 34 -110 Q 0 -90 -34 -110 Z", RED, { sw: 5 })}
          {Stitch("M -30 -150 L 30 -150", lt(RED, 0.5))}
          <path d="M -12 -100 L 0 -128 L 12 -100" fill={c} {...s} strokeWidth={4} />
          <ellipse cx={-38} cy={-30} rx={14} ry={5} fill={dk(c, 0.3)} opacity={0.7} />
          {Shape("M -110 -50 L -114 -76 L -84 -76 L -88 -50 Z", WHITE, { sw: 4 })}
          {Rod(96, 0, 96, -170, WOOD_L, 6)}
          <g transform={`rotate(${t * 220} 96 -176)`}>
            {rep(range(4), (i) => <path d="M 96 -176 L 96 -216 Q 120 -206 96 -176 Z" fill={pick(i, ["#F07A8C", "#FFD43B", "#5FA34A", "#2F7FD0"])} stroke={INK} strokeWidth={3} strokeLinejoin="round" transform={`rotate(${i * 90} 96 -176)`} />)}
          </g>
          <circle cx={96} cy={-176} r={5} fill={INK} />
          {Tuft(-100, 0.8)}{Tuft(70, 0.7)}
        </g>
      );
    } },
  "saisen-bell-box": { d: "Shinto shrine offering box with a slatted top, a big brass bell hanging above on a thick red-and-white rope that sways (hòm công đức và chuông đền Nhật)", r: "beside",
    g: { w: 400, h: 820 },
    b: (t, v) => {
      const a = sway(t * 0.7, 3), w = pick(v, [WOOD, "#7A4A2A", "#A0763A"]);
      return (
        <g>
          {Box(-200, -820, 400, 44, "#B83A2A", { sw: 6 })}
          {Box(-170, -790, 340, 20, WOOD_D, { sw: 5, flat: true })}
          <g transform={`rotate(${a} 0 -770)`}>
            {L("M 0 -770 L 0 -740", 6)}
            {Shape("M -46 -700 Q -50 -742 0 -744 Q 50 -742 46 -700 Q 0 -684 -46 -700 Z", GOLD, { hi: "M -32 -712 Q -32 -734 -6 -736" })}
            <path d="M -30 -702 L 30 -702" stroke={INK} strokeWidth={6} />
            {Stroke("M 0 -690 Q 8 -500 2 -240", "#E8E0D0", 16, 8)}
            {rep(range(14), (i) => L(`M -8 ${-680 + i * 32} L 10 ${-664 + i * 32}`, 5, "#C8352E"))}
            {rep([-1, 1], (d) => Shape(`M ${d * 6} -330 L ${d * 34} -330 L ${d * 30} -200 L ${d * 10} -200 Z`, d < 0 ? "#C8352E" : "#5A3A8A", { sw: 4 }))}
          </g>
          {rep([-1, 1], (d) => Box(d * 150 - 12, -40, 24, 40, dk(w, 0.2), { sw: 4, flat: true }))}
          {Box(-160, -176, 320, 140, w, { grain: "h" })}
          {Box(-170, -196, 340, 24, lt(w, 0.15), { sw: 5 })}
          {rep(range(8), (i) => L(`M ${-150 + i * 40} -192 L ${-130 + i * 40} -176`, 4, dk(w, 0.4)))}
          <text x={0} y={-90} textAnchor="middle" fontFamily="serif" fontWeight={900} fontSize={48} fill={GOLD} stroke={INK} strokeWidth={1.5}>奉納</text>
        </g>
      );
    } },
  "office-desk-island": { d: "Japanese office desk island: facing desks with a low partition, desk phones, stacked files and a laptop (cụm bàn văn phòng Nhật) — sit at it", r: "table seat table_set blocking",
    g: { w: 780, h: 480, seat: 190, front: true },
    b: () => (
      <g>
        {Box(-370, -420, 740, 150, "#8A9AA8", { rx: 6 })}
        {rep(range(3), (i) => <rect x={-330 + i * 240} y={-404} width={70} height={50} fill={pick(i, [WHITE, "#FFF2A0", "#F4C0C0"])} stroke={INK} strokeWidth={3} transform={`rotate(${(i - 1) * 4} ${-295 + i * 240} -380)`} />)}
        {rep([-250, 110], (x) => Box(x, -476, 150, 56, DARK, { rx: 6, sw: 5 }))}
        {rep(range(4), (i) => Box(240, -452 + i * 8, 100, 8, pick(i, [WHITE, CREAM, "#B8D8E8"]), { sw: 2.5, flat: true }))}
      </g>
    ),
    f: () => (
      <g>
        {Box(-370, -244, 740, 244, "#B8BEC4", { rx: 4 })}
        {rep([-1, 1], (d) => <g>{Box(d * 300 - 60, -220, 120, 200, "#A8AEB4", { sw: 5 })}
          {rep(range(3), (i) => <g><rect x={d * 300 - 50} y={-208 + i * 64} width={100} height={54} fill="none" stroke={METAL_D} strokeWidth={3} /><rect x={d * 300 - 16} y={-190 + i * 64} width={32} height={8} rx={4} fill={METAL_D} /></g>)}</g>)}
        {Box(-390, -262, 780, 22, "#D8D2C4", { sw: 6 })}
        {Box(-330, -300, 90, 38, "#E8E4DC", { rx: 6, sw: 4 })}
        <path d="M -322 -300 Q -330 -326 -306 -330 L -264 -330 Q -240 -326 -248 -300 Z" fill="#E8E4DC" {...s} strokeWidth={4} />
        {L("M -250 -284 q 20 6 14 18 q -10 10 4 18 q 14 8 0 18", 3)}
        {rep(range(5), (i) => Box(-200, -282 - i * 14, 120, 14, pick(i, ["#2F6FB0", "#C8352E", "#3E8A3C", "#F0B429", "#7A4E8C"]), { sw: 3, flat: true }))}
        {Shape("M 30 -262 L 40 -370 L 190 -370 L 200 -262 Z", "#5A6068", { sw: 5 })}
        <circle cx={115} cy={-320} r={14} fill={lt("#5A6068", 0.4)} />
        {Shape("M 250 -262 L 252 -306 L 290 -306 L 292 -262 Z", WHITE, { sw: 4 })}
        <path d="M 292 -296 q 18 0 18 14 q 0 14 -18 14" fill="none" stroke={INK} strokeWidth={4} />
      </g>
    ) },
  "train-handrail-straps": { d: "commuter-train ceiling handrail with hanging hand straps swaying together and a hanging ad card, a pole at the end (tay nắm trên tàu điện)", r: "noblock",
    g: { w: 780, h: 780 },
    b: (t, v) => {
      const a = sway(t, 7), ring = pick(v, [WHITE, "#FFD43B", "#F4F1EA"]);
      return (
        <g>
          {Box(-390, -780, 780, 30, "#D8DCE0", { sw: 6 })}
          {rep([-300, 0, 300], (x) => Rod(x, -752, x, -700, METAL_D, 8))}
          {Rod(-380, -700, 380, -700, METAL, 14)}
          {Rod(360, -700, 360, 0, METAL, 16)}
          <g transform={`rotate(${a * 0.4} -150 -750)`}>
            {L("M -150 -750 L -150 -720", 3)}
            {Box(-230, -720, 160, 110, WHITE, { sw: 5 })}
            <rect x={-218} y={-708} width={60} height={86} fill="#F07A8C" />
            {rep(range(4), (i) => L(`M -150 ${-700 + i * 20} L -84 ${-700 + i * 20}`, 4, NAVY_T))}
          </g>
          {rep([-320, -210, -40, 70, 180, 280], (x, i) => (
            <g transform={`rotate(${a + Math.sin(t * 2 + i) * 1.5} ${x} -700)`}>
              {Box(x - 10, -706, 20, 100, pick(v, ["#A8B8C8", "#C8D8B8", "#B8B8B8"], 1), { rx: 6, sw: 4, flat: true })}
              <path d={`M ${x - 28} -610 L ${x + 28} -610 L ${x} -560 Z`} fill="none" stroke={INK} strokeWidth={16} strokeLinejoin="round" />
              <path d={`M ${x - 28} -610 L ${x + 28} -610 L ${x} -560 Z`} fill="none" stroke={ring} strokeWidth={8} strokeLinejoin="round" />
            </g>
          ))}
        </g>
      );
    } },
  "tokonoma-alcove": { d: "Japanese tokonoma alcove: a hanging calligraphy scroll, an ikebana arrangement, a natural-wood post and a raised wooden floor (hốc tokonoma)", r: "noblock",
    g: { w: 600, h: 700 },
    b: (t, v) => {
      const fl = pick(v, ["#F07A8C", "#FFFFFF", "#E8893A"]);
      return (
        <g>
          {Box(-300, -700, 600, 700, "#E9DFC8", { flat: true })}
          {Box(-230, -640, 460, 560, "#D8CBAE", { flat: true, sw: 5 })}
          {Box(-240, -660, 480, 30, WOOD, { grain: "h" })}
          <path d="M 236 -660 Q 226 -400 238 -80 L 262 -80 Q 252 -400 262 -660 Z" fill={WOOD_L} {...s} strokeWidth={5} />
          {L("M 244 -560 q 6 20 0 40 M 250 -300 q -5 18 2 34", 3, WOOD_D)}
          {Box(-240, -104, 480, 30, WOOD_D, { grain: "h" })}
          {Box(-300, -74, 600, 74, "#C9C17A", { flat: true })}
          {rep([-150, 0, 150], (x) => L(`M ${x} -70 L ${x} -4`, 3, dk("#C9C17A", 0.35)))}
          <g transform={`rotate(${Math.sin(t * 0.8) * 0.6} -40 -620)`}>
            {L("M -40 -620 L -72 -600 M -40 -620 L -8 -600", 3)}
            {Box(-110, -600, 140, 380, "#5A6A50", { sw: 5, flat: true })}
            {Box(-94, -560, 108, 300, PAPER, { sw: 3, flat: true })}
            {rep(["一", "期", "一", "会"], (ch, j) => <text x={-40} y={-500 + j * 64} textAnchor="middle" fontFamily="serif" fontWeight={900} fontSize={56} fill={INK}>{ch}</text>)}
            {Rod(-122, -218, 42, -218, WOOD_D, 10)}
          </g>
          {Shape("M 110 -104 Q 96 -150 116 -184 L 156 -184 Q 176 -150 162 -104 Z", "#3D5A6E", { hi: "M 114 -150 Q 112 -170 122 -178" })}
          {Stroke("M 136 -184 Q 120 -260 70 -310", "#5A4030", 5, 5)}
          {Stroke("M 138 -184 Q 160 -250 200 -270", "#5A4030", 5, 5)}
          {Stroke("M 136 -184 L 140 -240", LEAF_D, 5, 5)}
          {rep([[70, -310], [100, -276], [200, -270], [178, -252], [140, -244]] as const, ([x, y]) => <g><circle cx={x} cy={y} r={12} fill={fl} stroke={INK} strokeWidth={3} /><circle cx={x} cy={y} r={4} fill={YELLOW} /></g>)}
        </g>
      );
    } },

  // ── Korea ──────────────────────────────────────────────────────────────────
  "banchan-floor-table": { d: "Korean low floor table laden with banchan side dishes, steel rice bowls, a bubbling stew pot, spoons and chopsticks (bàn ăn Hàn với banchan) — sit on the floor at it", r: "lowtable seat table_set",
    g: { w: 600, h: 260, seat: 110, front: true },
    b: () => <g />,
    f: (t, v) => {
      const top = pick(v, [WOOD, "#B88A55", "#8A4A2A"]);
      return (
        <g>
          {rep([-1, 1], (d) => <path d={`M ${d * 236} -110 Q ${d * 250} -60 ${d * 230} 0 L ${d * 206} 0 Q ${d * 222} -60 ${d * 208} -110 Z`} fill={dk(top, 0.2)} {...s} strokeWidth={5} />)}
          {Box(-280, -132, 560, 24, top, { rx: 8, grain: "h" })}
          {Steam(t, 0, -200, 0.8)}
          {Shape("M -50 -134 Q -54 -190 0 -192 Q 54 -190 50 -134 Z", "#2A2420", { sw: 5 })}
          <ellipse cx={0} cy={-190} rx={50} ry={10} fill="#D8402F" {...s} strokeWidth={4} />
          {rep([-20, 4, 22], (x, i) => <circle cx={x} cy={-191 - Math.abs(Math.sin(t * 5 + i)) * 4} r={5} fill="#F08A6A" stroke={INK} strokeWidth={2} />)}
          {rep([-1, 1], (d) => <g>
            {Shape(`M ${d * 210 - 30} -134 L ${d * 210 - 26} -168 L ${d * 210 + 26} -168 L ${d * 210 + 30} -134 Z`, METAL, { sw: 4 })}
            <ellipse cx={d * 210} cy={-170} rx={30} ry={7} fill={WHITE} {...s} strokeWidth={3} />
            {L(`M ${d * 160} -136 L ${d * 150} -184 M ${d * 170} -136 L ${d * 166} -186`, 3, METAL_D)}
          </g>)}
          {rep([[-130, "#C8352E"], [-80, "#5FA34A"], [80, "#F2D29A"], [130, "#9A6A3C"]] as const, ([x, food]) => <g>
            <ellipse cx={x} cy={-138} rx={26} ry={8} fill={WHITE} {...s} strokeWidth={3.5} />
            <ellipse cx={x} cy={-143} rx={16} ry={6} fill={food} stroke={INK} strokeWidth={2.5} /></g>)}
        </g>
      );
    } },
  "kimchi-fridge": { d: "Korean stand-type kimchi refrigerator with flower print, three drawers and a small glowing display (tủ lạnh kim chi)", r: "beside",
    g: { w: 300, h: 560 },
    b: (_t, v, night) => {
      const c = pick(v, ["#F4EEEA", "#E8D8DC", "#D8DCE0"]);
      return (
        <g>
          {Box(-140, -550, 280, 540, c, { rx: 14 })}
          {L("M -136 -320 L 136 -320 M -136 -170 L 136 -170", 5)}
          {rep([-300, -150], (y) => Box(-90, y, 180, 14, METAL_D, { rx: 6, sw: 3 }))}
          {Box(-90, -530, 180, 14, METAL_D, { rx: 6, sw: 3 })}
          {rep([[-70, -440, 22], [60, -400, 30], [-20, -360, 16], [80, -470, 14]] as const, ([x, y, r]) => <g>
            {rep(range(5), (i) => <ellipse cx={x + Math.cos((i * 2 * Math.PI) / 5) * r * 0.7} cy={y + Math.sin((i * 2 * Math.PI) / 5) * r * 0.7} rx={r * 0.55} ry={r * 0.4} fill={pick(i + x, ["#F07A8C", "#E8506A"])} transform={`rotate(${i * 72 + 90} ${x + Math.cos((i * 2 * Math.PI) / 5) * r * 0.7} ${y + Math.sin((i * 2 * Math.PI) / 5) * r * 0.7})`} />)}
            <circle cx={x} cy={y} r={r * 0.3} fill={YELLOW} /></g>)}
          {Stroke("M -110 -340 Q -60 -380 -20 -350", LEAF_D, 4, 3)}
          {night && Glow(70, -490, 60, "#7CFFB0", 0.9)}
          {Box(40, -506, 70, 34, DARK, { rx: 6, sw: 4 })}
          <text x={75} y={-482} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={18} fill="#7CFFB0">김치</text>
          {Box(-130, -14, 260, 14, METAL_D, { sw: 4, flat: true })}
        </g>
      );
    } },
  "apartment-shoe-cabinet": { d: "Korean apartment entrance: steel front door with a glowing digital keypad lock, a tall mirrored shoe cabinet, shoes on the tiled entry step (lối vào căn hộ Hàn)", r: "",
    g: { w: 640, h: 700 },
    b: (_t, v, night) => {
      const door = pick(v, ["#6A5A50", "#4A5A6A", "#8A8A8A"]);
      return (
        <g>
          {Box(-320, -36, 640, 36, "#A8A098", { flat: true })}
          {rep(range(5), (i) => L(`M ${-320 + (i + 1) * 128} -34 L ${-320 + (i + 1) * 128} 0`, 3, "#7A7470"))}
          {Box(-310, -680, 270, 646, "#D8D4CC", { sw: 6 })}
          {Box(-290, -660, 230, 626, door, { grain: "v" })}
          <circle cx={-175} cy={-520} r={8} fill={DARK} stroke={METAL} strokeWidth={3} />
          {night && Glow(-92, -360, 70, "#6ACBFF", 1)}
          {Box(-112, -420, 40, 110, DARK, { rx: 8, sw: 4 })}
          {rep(range(9), (i) => <circle cx={-102 + (i % 3) * 10} cy={-400 + Math.floor(i / 3) * 16} r={3.5} fill={night ? "#9AE0FF" : "#5A6A7A"} />)}
          {Box(-110, -300, 36, 14, METAL, { rx: 6, sw: 3 })}
          {Box(-20, -680, 330, 646, WHITE, { sw: 6 })}
          {Box(-6, -664, 146, 614, "#B8D4E0", { sw: 5 })}
          {Glint(20, -560, 1.4)}{Glint(60, -300, 0.9)}
          {Box(156, -664, 140, 400, "#F2EEE6", { sw: 5 })}
          {Box(156, -250, 140, 200, "#F2EEE6", { sw: 5 })}
          {rep([180, 180], (x, i) => <rect x={x} y={i ? -164 : -480} width={8} height={40} rx={4} fill={METAL_D} />)}
          {rep([[-240, "#2A2A30"], [-150, "#D8402F"], [120, "#F4F1EA"]] as const, ([x, c]) => <g>
            {rep([0, 34], (dx) => <path d={`M ${x + dx - 16} -36 Q ${x + dx - 18} -58 ${x + dx} -60 Q ${x + dx + 18} -58 ${x + dx + 16} -36 Z`} fill={c} {...s} strokeWidth={4} />)}</g>)}
          {Rod(268, -36, 262, -150, "#3D6B8F", 8)}
          {Shape("M 248 -150 Q 262 -230 276 -150 Z", "#3D6B8F", { sw: 4 })}
        </g>
      );
    } },
  "samgyeopsal-soju-table": { d: "Korean BBQ table: round steel table with a grill of sizzling pork belly, green soju bottles, shot glasses, lettuce and kimchi (bàn thịt nướng samgyeopsal và soju) — sit at it", r: "table seat table_set",
    g: { w: 580, h: 460, seat: 190, front: true },
    b: () => <g />,
    f: (t, v) => (
      <g>
        {Shape("M -170 0 L -180 -230 L 180 -230 L 170 0 Z", METAL, { hi: "M -160 -210 L -152 -20", shade: "M -176 -60 L 176 -60 L 170 0 L -170 0 Z" })}
        {rep([-1, 1], (d) => L(`M ${d * 120} -200 L ${d * 116} -30`, 3, METAL_D))}
        <ellipse cx={0} cy={-238} rx={280} ry={30} fill={lt(METAL, 0.2)} {...s} />
        <ellipse cx={0} cy={-246} rx={110} ry={20} fill="#2A2A2E" {...s} strokeWidth={5} />
        {rep(range(5), (i) => { const x = -70 + i * 34; return <g>
          <rect x={x - 12} y={-262} width={26} height={22} rx={6} fill={pick(i + (v ?? 0), ["#E8A08A", "#D88A6A", "#C87050"])} stroke={INK} strokeWidth={3} transform={`rotate(${(i - 2) * 8} ${x} -251)`} />
          {L(`M ${x - 8} -256 L ${x + 10} -254`, 3, WHITE)}</g>; })}
        {Steam(t, -30, -268, 0.8)}{Steam(t + 1, 40, -268, 0.7)}
        {rep([-210, -170, 170], (x, i) => <g transform={i === 2 ? `rotate(${Math.sin(t * 0.8) * 4} ${x} -240)` : ""}>{Bottle(x, -240, 40, 130, "#4E9A5A", i === 1 ? "#E8F4F0" : "#3A7ACA")}</g>)}
        {rep([-120, 130, 220], (x) => <path d={`M ${x - 12} -238 L ${x - 14} -266 L ${x + 14} -266 L ${x + 12} -238 Z`} fill="#E8F4F0" {...s} strokeWidth={3} />)}
        {Shape("M 50 -236 Q 56 -270 100 -268 Q 136 -264 130 -236 Z", "#6FB84A", { sw: 4 })}
        {L("M 70 -256 q 20 -6 40 2", 3, "#4A8A3A")}
        <ellipse cx={-120} cy={-232} rx={30} ry={8} fill={WHITE} {...s} strokeWidth={3} />
        <ellipse cx={-120} cy={-236} rx={18} ry={5} fill="#C8352E" />
      </g>
    ) },
  "metro-screen-doors": { d: "subway platform screen doors: glass doors that slide open and shut, LED next-station strip, yellow safety line (cửa kính sân ga tàu điện ngầm)", r: "noblock",
    g: { w: 780, h: 700 },
    b: (t, v) => {
      const o = clamp(Math.sin(t * 0.6) * 1.6, 0, 1) * 130, accent = pick(v, ["#3E8A3C", "#2F6FB0", "#E8893A"]);
      return (
        <g>
          <rect x={-380} y={-610} width={760} height={590} fill="#3A4450" stroke={INK} strokeWidth={5} />
          {rep([-1, 1], (d) => <rect x={d * 260 - 60} y={-480} width={120} height={180} fill="#5A6470" stroke="#2A3038" strokeWidth={4} />)}
          {rep([-1, 1], (d) => <g>
            {Box(d > 0 ? 190 : -380, -610, 190, 590, "#9AA4AE", { sw: 6, flat: true })}
            <rect x={d > 0 ? 204 : -366} y={-594} width={162} height={540} fill="#BFD8E8" opacity={0.35} />
          </g>)}
          {rep([-1, 1], (d) => {
            const x0 = d < 0 ? -186 - o : o;
            return <g>
              <rect x={x0} y={-600} width={186} height={580} fill="none" stroke={INK} strokeWidth={8} />
              <rect x={x0 + 4} y={-596} width={178} height={572} fill="#C8E0F0" opacity={0.3} />
              <path d={`M ${x0 + 30} -560 l 60 -0 M ${x0 + 30} -540 l 40 0`} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
              <rect x={x0 + 50} y={-300} width={86} height={22} rx={6} fill={accent} stroke={INK} strokeWidth={3} />
            </g>;
          })}
          {Box(-390, -700, 780, 90, "#3A4048", { sw: 6 })}
          <rect x={-300} y={-686} width={600} height={60} rx={6} fill="#14161A" stroke={INK} strokeWidth={4} />
          <text x={-280 + ((t * 80) % 200)} y={-644} fontFamily="sans-serif" fontWeight={800} fontSize={34} fill="#FFB43A">다음역 Next ▶</text>
          {Box(-390, -20, 780, 20, "#F0C020", { sw: 5, flat: true })}
          {rep(range(12), (i) => <circle cx={-360 + i * 65} cy={-10} r={4} fill={INK} />)}
        </g>
      );
    } },
  "pc-bang-row": { d: "Korean PC-bang row: long dark desk with two gaming stations seen from behind their glowing monitors, RGB light strip, cup noodles and soda (quán net PC-bang Hàn) — sit at it", r: "table seat table_set blocking",
    g: { w: 780, h: 480, seat: 190, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const hue = (t * 60 + (v ?? 0) * 90) % 360;
      return (
        <g>
          {Box(-380, -244, 760, 244, "#24262C", { rx: 4 })}
          {rep(range(8), (i) => <circle cx={-320 + i * 90} cy={-140} r={8} fill="#14161A" />)}
          {rep([-1, 1], (d) => <g>
            {night && Glow(d * 180, -370, 170, d < 0 ? "#8A6AFF" : "#4AC8FF", 0.9)}
            {Box(d * 180 - 20, -320, 40, 60, "#2A2C32", { sw: 5 })}
            {Box(d * 180 - 60, -270, 120, 14, "#2A2C32", { sw: 4, flat: true })}
            <path d={`M ${d * 180 - 120} -460 Q ${d * 180} -470 ${d * 180 + 120} -460 L ${d * 180 + 116} -320 Q ${d * 180} -330 ${d * 180 - 116} -320 Z`} fill="#1E2026" {...s} strokeWidth={6} />
            <path d={`M ${d * 180 - 112} -330 Q ${d * 180} -340 ${d * 180 + 112} -330`} fill="none" stroke={`hsl(${(hue + (d > 0 ? 120 : 0)) % 360} 90% 60%)`} strokeWidth={5} />
            <rect x={d * 180 - 22} y={-420} width={44} height={26} rx={4} fill="#3A3C44" stroke={INK} strokeWidth={3} />
            <text x={d * 180} y={-400} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={20} fill={WHITE}>{d < 0 ? "17" : "18"}</text>
          </g>)}
          {Box(-10, -360, 20, 100, "#3A3C44", { sw: 4, flat: true })}
          {Box(-392, -262, 784, 22, "#30323A", { sw: 6 })}
          <rect x={-386} y={-244} width={772} height={6} fill={`hsl(${hue} 90% 60%)`} />
          {Shape("M -340 -262 L -346 -320 L -290 -320 L -296 -262 Z", "#F2E4C8", { sw: 4 })}
          <rect x={-344} y={-306} width={52} height={14} fill="#D8402F" />
          {Steam(t, -318, -328, 0.5)}
          {Box(300, -320, 34, 58, "#C8352E", { rx: 6, sw: 4 })}
          {Stroke("M 70 -330 Q 50 -400 90 -420 Q 130 -400 110 -330", "#2A2C32", 6, 6)}
        </g>
      );
    } },
  "store-patio-parasol-table": { d: "Korean convenience-store patio: plastic table under a green parasol, cup ramyeon steaming, banana milk and triangle kimbap (bàn ngoài cửa hàng tiện lợi Hàn) — sit at it", r: "table seat table_set",
    g: { w: 640, h: 760, seat: 190, front: true },
    b: (t, v) => {
      const c = pick(v, ["#2FA36B", "#2F7FD0", "#D8402F"]);
      return (
        <g>
          {Rod(0, -230, 0, -680, WHITE, 10)}
          <g transform={`rotate(${Math.sin(t * 0.9) * 0.8} 0 -680)`}>
            {Shape("M -310 -600 Q -150 -690 0 -746 Q 150 -690 310 -600 Z", c, { hi: "M -260 -614 Q -140 -680 -10 -730" })}
            {rep(range(8), (i) => <path d={`M ${-310 + i * 77.5} -600 q 38.75 34 77.5 0 Z`} fill={i % 2 ? WHITE : lt(c, 0.3)} {...s} strokeWidth={4} />)}
            {L("M 0 -746 L -150 -608 M 0 -746 L 150 -608", 3, dk(c, 0.35))}
            <text x={0} y={-632} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={34} fill={WHITE}>편의점</text>
          </g>
        </g>
      );
    },
    f: (t, v) => {
      const c = pick(v, PLASTIC, 3);
      return (
        <g>
          {rep([-1, 1], (d) => Rod(d * 230, -220, d * 250, 0, c, 14))}
          {Rod(-230, -110, 230, -110, c, 8)}
          <ellipse cx={0} cy={-226} rx={290} ry={24} fill={c} {...s} />
          <path d="M -260 -232 Q -150 -246 -40 -248" fill="none" stroke={lt(c, 0.45)} strokeWidth={5} strokeLinecap="round" />
          {rep([-150, 70], (x, i) => <g>
            {Shape(`M ${x - 40} -296 L ${x - 32} -232 L ${x + 32} -232 L ${x + 40} -296 Z`, i ? "#E8402F" : WHITE, { sw: 5 })}
            <ellipse cx={x} cy={-296} rx={40} ry={9} fill="#F2C060" {...s} strokeWidth={4} />
            {L(`M ${x + 10} -296 L ${x + 40} -350 M ${x + 18} -296 L ${x + 46} -346`, 4, WOOD_L)}
            {Steam(t + i, x - 10, -306, 0.5)}
          </g>)}
          {rep([-60, 170], (x) => <g>
            {Shape(`M ${x - 18} -230 Q ${x - 26} -270 ${x - 14} -286 L ${x + 14} -286 Q ${x + 26} -270 ${x + 18} -230 Z`, "#F6D84A", { sw: 4 })}
            {Box(x - 12, -298, 24, 12, "#3E8A3C", { sw: 3, flat: true })}</g>)}
          {Shape("M 220 -232 L 250 -282 L 280 -232 Z", WHITE, { sw: 4 })}
          <rect x={240} y={-254} width={20} height={16} fill="#2A3A2A" />
        </g>
      );
    } },
};
