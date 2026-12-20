/** batch 21 (2026-12-13): sports, leisure and entertainment — courts and gym (badminton and beach-volleyball nets, a
 *  speed bag, a spin bike, a yoga mat, archery, golf, a trampoline, a scoreboard), the pool (ladder, diving board,
 *  starting blocks), the amusement arcade and fun fair (pinball, foosball, air hockey, a dance machine, basketball hoops,
 *  whack-a-mole, a carousel horse, a bumper car, ring-toss / shooting / balloon-dart stalls, a ball pit), the cinema
 *  (seat row, popcorn cart, poster standee, ticket kiosk, film projector), music corners (amp + mic, DJ booth) and
 *  outdoor leisure (pond fishing chair, camp chairs with cooler, BMX, sidewalk cờ tướng, a board-game table).
 *  Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, type PropDef, PINK, RED, RED_D, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, ORANGE, BLUE, NAVY, GREEN, PURPLE, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, Tuft, dk, lt, pick } from "./mat";

const PLASTIC = ["#2F7FD0", "#D23A3A", "#2FA36B", "#F0B429"] as const;
const NEON = ["#FF4FA3", "#3FD8FF", "#7CFF6A", "#FFD23F", "#A86BFF"] as const;
/** straw colour for the archery boss */
const STRAW_C = "#E2C27A";
/** a cart wheel for the popcorn cart */
function C2(x: number, y: number, r: number) {
  return <g><circle cx={x} cy={y} r={r} fill={DARK} {...s} /><circle cx={x} cy={y} r={r * 0.45} fill={GOLD} stroke={INK} strokeWidth={4} /></g>;
}
const CHROME = "#D4DBE2", SAND = "#E6CB8A", TILE = "#9FD3E6", RUBBER = "#2C2F36";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (rope, cable, wire): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** a ball with a highlight */
const Ball = (x: number, y: number, r: number, c: string, sw = 5) => (
  <g><circle cx={x} cy={y} r={r} fill={c} {...s} strokeWidth={sw} /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill={WHITE} opacity={0.7} /></g>
);
/** a net mesh over (x, y, w, h): a faint fill (glow only) and thin cord lines */
const Mesh = (x: number, y: number, w: number, h: number, step = 36, c = INK) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={WHITE} opacity={0.18} />
    {rep(range(Math.floor(w / step)), (i) => <path d={`M ${x + (i + 1) * step} ${y} L ${x + (i + 1) * step} ${y + h}`} stroke={c} strokeWidth={2.5} opacity={0.7} />)}
    {rep(range(Math.floor(h / step)), (i) => <path d={`M ${x} ${y + (i + 1) * step} L ${x + w} ${y + (i + 1) * step}`} stroke={c} strokeWidth={2.5} opacity={0.7} />)}
  </g>
);
/** a fun-fair booth: two posts, a striped awning with a scalloped edge, a counter and a sign with text */
const Booth = (w: number, h: number, c1: string, c2: string, sign: string, t: number, night?: boolean) => {
  const n = 8, sw = w / n;
  return (
    <g>
      {Box(-w / 2 + 10, -h + 120, w - 20, h - 240, "#3A2F4A", { flat: true })}
      {rep([-w / 2 + 14, w / 2 - 14], (x) => Rod(x, 0, x, -h + 90, WOOD_L, 18))}
      {rep(range(n), (i) => <path d={`M ${-w / 2 + i * sw} ${-h + 90} L ${-w / 2 + (i + 1) * sw} ${-h + 90} L ${-w / 2 + (i + 1) * sw - 10} ${-h + 20} L ${-w / 2 + i * sw + 10} ${-h + 20} Z`} fill={i % 2 ? c2 : c1} {...s} strokeWidth={5} />)}
      {rep(range(n), (i) => <path d={`M ${-w / 2 + i * sw} ${-h + 90} q ${sw / 2} 44 ${sw} 0 Z`} fill={i % 2 ? c2 : c1} {...s} strokeWidth={5} />)}
      {Box(-w * 0.32, -h, w * 0.64, 56, YELLOW, { rx: 10, sw: 6 })}
      <text x={0} y={-h + 40} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={34} fill={RED_D}>{sign}</text>
      {night && rep(range(n + 1), (i) => <g>{Glow(-w / 2 + i * sw, -h + 96, 26, NEON[(i + Math.floor(t * 3)) % 5]!, 1)}<circle cx={-w / 2 + i * sw} cy={-h + 96} r={6} fill={NEON[(i + Math.floor(t * 3)) % 5]!} /></g>)}
      {!night && rep(range(n + 1), (i) => <circle cx={-w / 2 + i * sw} cy={-h + 96} r={6} fill={CREAM} stroke={INK} strokeWidth={2.5} />)}
    </g>
  );
};
/** the booth's counter (drawn after the goods behind it) */
const Counter = (w: number, c: string) => (
  <g>
    {Box(-w / 2, -330, w, 36, WOOD_L, { rx: 6, grain: "h" })}
    {Box(-w / 2 + 16, -296, w - 32, 296, c, { grain: "v" })}
    {rep(range(4), (i) => <circle cx={-w / 2 + 70 + i * ((w - 140) / 3)} cy={-150} r={22} fill={lt(c, 0.35)} {...s} strokeWidth={4} />)}
  </g>
);
/** a plastic stool (low, Vietnamese pavement) at x */
const Stool = (x: number, c: string, h = 90) => (
  <g>
    {rep([-1, 1], (d) => <path d={`M ${x + d * 26} ${-h + 12} L ${x + d * 34} 0`} stroke={INK} strokeWidth={20} strokeLinecap="round" />)}
    {rep([-1, 1], (d) => <path d={`M ${x + d * 26} ${-h + 12} L ${x + d * 34} 0`} stroke={c} strokeWidth={9} strokeLinecap="round" />)}
    {Box(x - 42, -h, 84, 18, c, { rx: 7, sw: 5 })}
  </g>
);
/** a folding camp chair at x (seat ~130), facing the viewer */
const CampChair = (x: number, c: string) => (
  <g>
    {Rod(x - 70, 0, x + 66, -130, METAL_D, 8)}{Rod(x + 70, 0, x - 66, -130, METAL_D, 8)}
    {Shape(`M ${x - 80} -350 L ${x + 80} -350 L ${x + 76} -140 L ${x - 76} -140 Z`, c, { hi: `M ${x - 64} -336 L ${x + 50} -336` })}
    {Stitch(`M ${x - 66} -300 L ${x + 66} -300`, lt(c, 0.5))}
    {Shape(`M ${x - 90} -150 L ${x + 90} -150 L ${x + 84} -118 L ${x - 84} -118 Z`, dk(c, 0.15))}
    {rep([-1, 1], (d) => <g>{Rod(x + d * 92, -130, x + d * 92, -230, METAL_D, 8)}{Box(x + d * 92 - 22, -236, 44, 14, RUBBER, { rx: 6, sw: 4 })}</g>)}
    {rep([-1, 1], (d) => Rod(x + d * 82, -350, x + d * 80, 0, METAL_D, 8))}
  </g>
);
/** a cinema seat at x (seat ~140): back, cushion, arm rests with cup holders */
const CineSeat = (x: number, c: string) => (
  <g>
    {Shape(`M ${x - 92} -150 L ${x - 96} -400 Q ${x - 96} -436 ${x - 60} -436 L ${x + 60} -436 Q ${x + 96} -436 ${x + 96} -400 L ${x + 92} -150 Z`, c, { shade: `M ${x - 92} -200 L ${x + 92} -200 L ${x + 92} -150 L ${x - 92} -150 Z`, hi: `M ${x - 78} -390 Q ${x - 78} -420 ${x - 50} -420` })}
    {rep([-40, 0, 40], (u) => <path d={`M ${x + u} -420 L ${x + u} -220`} stroke={dk(c, 0.3)} strokeWidth={4} opacity={0.7} />)}
    {Box(x - 92, -170, 184, 40, lt(c, 0.08), { rx: 14 })}
    {Box(x - 84, -130, 168, 130, RUBBER, { rx: 6, flat: true })}
  </g>
);

export const EXTRA21: Record<string, PropDef> = {
  // ── courts, gym, sport ──────────────────────────────────────────────────────
  "badminton-net-shuttle": { d: "badminton net on two posts with a shuttlecock flying back and forth over it, a racket leaning on a post (lưới cầu lông)", r: "blocking",
    g: { w: 920, h: 640 },
    b: (t) => {
      const u = Math.sin(t * 1.4), sx = 330 * u, sy = -560 + 60 * (u * u), rot = u > 0 ? 70 : -70;
      return (
        <g>
          {rep([-430, 430], (x) => <g>{Rod(x, 0, x, -490, "#2E5E3A", 16)}{Box(x - 40, -24, 80, 24, DARK, { rx: 6, sw: 5 })}</g>)}
          {Mesh(-420, -470, 840, 220, 35)}
          {Box(-424, -486, 848, 20, WHITE, { sw: 5, flat: true })}
          <path d="M -424 -250 L 424 -250" stroke={INK} strokeWidth={5} />
          <g transform="rotate(18 380 -20)">
            {Rod(380, -20, 380, -170, DARK, 10)}
            <ellipse cx={380} cy={-235} rx={44} ry={64} fill="none" stroke={INK} strokeWidth={16} />
            <ellipse cx={380} cy={-235} rx={44} ry={64} fill="none" stroke={RED} strokeWidth={8} />
            {rep([-24, 0, 24], (k) => <path d={`M ${380 + k} -292 L ${380 + k} -178 M 336 ${-235 + k} L 424 ${-235 + k}`} stroke={INK} strokeWidth={1.8} opacity={0.6} />)}
          </g>
          <g transform={`translate(${sx} ${sy}) rotate(${rot})`}>
            <path d="M -16 -6 L -40 -46 L 40 -46 L 16 -6 Z" fill={WHITE} {...s} strokeWidth={4} />
            {rep([-20, 0, 20], (k) => <path d={`M ${k * 0.5} -8 L ${k * 1.6} -44`} stroke={INK} strokeWidth={2} />)}
            <ellipse cx={0} cy={0} rx={17} ry={11} fill={CREAM} {...s} strokeWidth={4} />
          </g>
        </g>
      );
    } },
  "beach-volleyball-net": { d: "beach volleyball net on tall poles in a patch of sand, the ball sailing over the net (lưới bóng chuyền bãi biển)", r: "blocking",
    g: { w: 1020, h: 840 },
    b: (t, v) => {
      const u = Math.sin(t * 1.1), bx = 360 * u, by = -800 + 60 * u * u;
      return (
        <g>
          {Shape("M -500 0 Q -420 -40 -200 -34 Q 0 -46 220 -34 Q 420 -40 500 0 Z", SAND, { hi: "M -420 -18 Q -320 -34 -220 -28" })}
          {rep([-470, 470], (x) => Rod(x, -10, x, -770, pick(v, ["#C8352E", "#2F7FD0", "#F0B429"]), 18))}
          {Mesh(-460, -740, 920, 290, 38)}
          {Box(-462, -758, 924, 22, WHITE, { sw: 5, flat: true })}
          <path d="M -462 -450 L 462 -450" stroke={INK} strokeWidth={5} />
          {rep([-1, 1], (d) => Stroke(`M ${d * 470} -760 L ${d * 500} -10`, "#E9DCC0", 3, 4))}
          <g transform={`translate(${bx} ${by}) rotate(${t * 140})`}>
            <circle r={38} fill={WHITE} {...s} strokeWidth={5} />
            <path d="M -38 0 Q 0 -14 38 0 M -10 -36 Q 10 0 -10 36 M 20 -32 Q 6 0 24 30" fill="none" stroke={pick(v, [BLUE, YELLOW, RED])} strokeWidth={8} />
            <circle r={38} fill="none" {...s} strokeWidth={5} />
          </g>
          {rep([-380, 300], (x) => Tuft(x, 0.9, "#7C9A4A"))}
        </g>
      );
    } },
  "speed-bag-platform": { d: "boxing speed bag hanging under a round wooden rebound board on a steel frame, rattling fast (bóng đấm tốc độ)", r: "beside",
    g: { w: 380, h: 720 },
    b: (t) => {
      const a = 26 * Math.sin(t * 15);
      return (
        <g>
          {Rod(-120, 0, -120, -640, METAL_D, 16)}
          {Rod(-120, -600, 40, -600, METAL_D, 12)}
          {Box(-170, -20, 100, 20, DARK, { rx: 6, sw: 5 })}
          {Shape("M -170 -620 L 170 -620 L 160 -580 L -160 -580 Z", WOOD, { hi: "M -150 -608 L 140 -608" })}
          <ellipse cx={0} cy={-620} rx={170} ry={24} fill={WOOD_L} {...s} strokeWidth={6} />
          {Rod(0, -580, 0, -560, METAL, 8)}
          <g transform={`rotate(${a} 0 -560)`}>
            {Shape("M -10 -560 Q -46 -540 -48 -480 Q -46 -420 0 -404 Q 46 -420 48 -480 Q 46 -540 10 -560 Z", RED, { hi: "M -30 -520 Q -36 -470 -24 -440" })}
            {Stitch("M 0 -556 L 0 -410", lt(RED, 0.5))}
          </g>
        </g>
      );
    } },
  "spin-exercise-bike": { d: "indoor spin exercise bike with a heavy front flywheel and pedals turning, a small console screen (xe đạp tập thể dục)", r: "ride seat",
    g: { w: 460, h: 440, seat: 300 },
    b: (t, v) => {
      const c = pick(v, ["#C8352E", "#2F7FD0", "#2A2E35"]), a = t * 4, px = 46 * Math.cos(a), py = 46 * Math.sin(a);
      return (
        <g>
          {Box(-210, -26, 150, 26, DARK, { rx: 10, sw: 5 })}{Box(60, -26, 160, 26, DARK, { rx: 10, sw: 5 })}
          {Rod(-130, -26, 0, -180, c, 20)}{Rod(140, -26, 60, -300, c, 20)}
          {Rod(-120, -30, -100, -300, c, 22)}
          {Box(-170, -330, 120, 28, RUBBER, { rx: 14 })}
          {Rod(60, -300, 60, -360, METAL_D, 14)}
          {Rod(30, -380, 150, -380, RUBBER, 14)}
          {Box(50, -430, 80, 44, DARK, { rx: 6, sw: 5 })}
          <rect x={58} y={-424} width={64} height={30} rx={3} fill="#7CFF8A" opacity={0.85} />
          <circle cx={140} cy={-150} r={86} fill={METAL} {...s} />
          <circle cx={140} cy={-150} r={60} fill={dk(METAL, 0.12)} stroke={INK} strokeWidth={4} />
          {rep(range(3), (i) => { const b = a * 1.5 + (i * Math.PI * 2) / 3; return <path d={`M 140 -150 L ${140 + 58 * Math.cos(b)} ${-150 + 58 * Math.sin(b)}`} stroke={INK} strokeWidth={5} />; })}
          <circle cx={140} cy={-150} r={12} fill={c} {...s} strokeWidth={4} />
          {Rod(0, -180, px, -180 + py, METAL_D, 10)}
          {Box(px - 26, -188 + py, 52, 16, RUBBER, { rx: 5, sw: 4 })}
          <circle cx={0} cy={-180} r={22} fill={c} {...s} strokeWidth={5} />
        </g>
      );
    } },
  "yoga-mat-blocks": { d: "yoga mat rolled out on the floor with two foam blocks, a strap and a water bottle (thảm tập yoga)", r: "seat",
    g: { w: 680, h: 160, seat: 16 },
    b: (_t, v) => {
      const c = pick(v, ["#8E6CCF", "#3FB8A8", "#F07A8C"]);
      return (
        <g>
          {Shape("M -300 -24 L 270 -24 L 300 0 L -330 0 Z", c, { hi: "M -280 -18 L 250 -18" })}
          <ellipse cx={290} cy={-30} rx={30} ry={30} fill={dk(c, 0.1)} {...s} strokeWidth={5} />
          <path d="M 290 -30 m -16 0 a 16 16 0 1 0 32 0 a 10 10 0 1 0 -20 0" fill="none" stroke={INK} strokeWidth={3} />
          {Box(-300, -86, 90, 56, pick(v, ["#5AA0D8", "#F2C94C", "#7CC46A"], 1), { rx: 8, sw: 5 })}
          {Box(-196, -62, 90, 36, pick(v, ["#5AA0D8", "#F2C94C", "#7CC46A"], 1), { rx: 8, sw: 5 })}
          {Stroke("M -80 -26 q 30 -16 60 0 q 30 16 70 -6", "#3A3F47", 5, 5)}
          {Box(150, -140, 44, 110, "#CFE6EE", { rx: 14, sw: 5 })}
          {Box(154, -156, 36, 20, BLUE, { rx: 6, sw: 4 })}
          {Glint(158, -100, 0.6)}
        </g>
      );
    } },
  "archery-target-stand": { d: "archery target: a straw boss painted with coloured rings on a wooden easel, arrows stuck in it, the last one still quivering (bia bắn cung)", r: "",
    g: { w: 380, h: 580 },
    b: (t) => {
      const q = 3 * Math.sin(t * 30) * Math.exp(-((t * 2) % 3));
      return (
        <g>
          {Rod(-140, 0, -40, -520, WOOD, 14)}{Rod(140, 0, 40, -520, WOOD, 14)}{Rod(0, -30, 0, -360, WOOD_D, 12)}
          <circle cx={0} cy={-330} r={170} fill={STRAW_C} {...s} />
          {rep([150, 118, 86, 54, 24], (r, i) => <circle cx={0} cy={-330} r={r} fill={[WHITE, DARK, "#3FA8E0", "#E04848", YELLOW][i]} stroke={INK} strokeWidth={4} />)}
          {rep([[-36, -360, -20], [50, -300, 14]] as const, ([x, y, a]) => <g transform={`rotate(${a} ${x} ${y})`}>{Rod(x, y, x + 90, y - 20, WOOD_L, 6)}<path d={`M ${x + 78} ${y - 18} l 24 -18 l 2 22 Z M ${x + 74} ${y - 16} l 24 12 l -18 10 Z`} fill={RED} stroke={INK} strokeWidth={3} /></g>)}
          <g transform={`rotate(${q - 8} 6 -334)`}>{Rod(6, -334, 110, -350, WOOD_L, 6)}<path d="M 96 -348 l 24 -18 l 2 22 Z M 92 -346 l 24 12 l -18 10 Z" fill={GREEN} stroke={INK} strokeWidth={3} /></g>
        </g>
      );
    } },
  "golf-putting-green": { d: "small golf putting green with a flag in the cup fluttering, a ball rolling towards the hole, a putter lying on the grass (sân tập golf)", r: "",
    g: { w: 680, h: 700 },
    b: (t) => {
      const k = (t * 0.35) % 1, bx = -260 + 330 * Math.sin(k * Math.PI / 2);
      return (
        <g>
          {Shape("M -330 0 Q -320 -50 -160 -54 L 180 -54 Q 330 -50 340 0 Z", "#6DBA4E", { hi: "M -300 -18 Q -280 -42 -160 -44" })}
          <ellipse cx={100} cy={-30} rx={26} ry={8} fill={INK} />
          {Rod(100, -30, 100, -650, WHITE, 8)}
          <path d={`M 104 -648 Q ${170 + sway(t, 8)} ${-640 + sway(t, 6, 1)} ${230 + sway(t, 10, 2)} -610 Q ${170 + sway(t, 8, 1)} -590 104 -580 Z`} fill={RED} {...s} strokeWidth={5} />
          <circle cx={bx} cy={-46} r={14} fill={WHITE} {...s} strokeWidth={4} />
          <g transform="rotate(-6 -200 -20)">{Rod(-280, -20, -60, -30, METAL, 7)}{Box(-80, -42, 50, 22, METAL_D, { rx: 6, sw: 4 })}{Box(-300, -30, 50, 20, RUBBER, { rx: 8, sw: 4 })}</g>
          {rep([-300, 290], (x) => Tuft(x, 0.8, "#4F8F45"))}
        </g>
      );
    } },
  "round-trampoline": { d: "round garden trampoline with a padded rim and a safety net enclosure on curved poles, the mat bouncing (bạt nhún lò xo)", r: "blocking",
    g: { w: 820, h: 720 },
    b: (t, v) => {
      const c = pick(v, ["#2F7FD0", "#2FA36B", "#E8893A"]), b = 10 * Math.max(0, Math.sin(t * 4));
      return (
        <g>
          {rep([-340, -120, 120, 340], (x) => <path d={`M ${x} -230 L ${x * 1.06} 0`} stroke={INK} strokeWidth={22} strokeLinecap="round" />)}
          {rep([-340, -120, 120, 340], (x) => <path d={`M ${x} -230 L ${x * 1.06} 0`} stroke={METAL} strokeWidth={10} strokeLinecap="round" />)}
          {rep([-1, 1], (d) => <path d={`M ${d * 120} 0 Q ${d * 230} -20 ${d * 340} 0`} fill="none" stroke={INK} strokeWidth={8} />)}
          {Mesh(-370, -690, 740, 440, 40)}
          {rep([-370, -125, 125, 370], (x) => Rod(x, -240, x * 1.02, -690, c, 10))}
          <path d="M -370 -690 Q 0 -720 370 -690" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
          <path d="M -370 -690 Q 0 -720 370 -690" fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
          <ellipse cx={0} cy={-246 + b} rx={340} ry={36} fill={RUBBER} {...s} strokeWidth={5} />
          {Shape(`M -400 -250 Q 0 -${290} 400 -250 L 400 -222 Q 0 -${262} -400 -222 Z`, c, { hi: "M -380 -244 Q -200 -268 -40 -272" })}
          {Shape(`M -400 -222 Q 0 -${262} 400 -222 L 400 -206 Q 0 -${246} -400 -206 Z`, dk(c, 0.2), { sw: 5 })}
        </g>
      );
    } },
  "stadium-scoreboard": { d: "stadium electronic scoreboard on two steel legs: team names, the score and the match clock ticking, glowing at night (bảng tỷ số)", r: "bg_furniture",
    g: { w: 780, h: 840 },
    b: (t, v, night) => {
      const m = 67 + Math.floor(t / 2) % 20, sec = Math.floor(t * 9) % 60;
      const h = pick(v, ["HÀ NỘI", "VIỆT NAM", "HOME"]), a = pick(v, ["SÀI GÒN", "THÁI LAN", "AWAY"]);
      return (
        <g>
          {rep([-260, 260], (x) => <g>{Rod(x, 0, x, -460, METAL_D, 24)}{Box(x - 40, -22, 80, 22, DARK, { rx: 4, sw: 5 })}</g>)}
          {night && Glow(0, -640, 420, "#9FE8FF", 0.6)}
          {Box(-370, -820, 740, 380, "#1C2028", { rx: 14 })}
          {Box(-350, -800, 700, 60, "#C8352E", { rx: 6, sw: 5 })}
          <text x={0} y={-756} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={38} fill={WHITE}>SCOREBOARD</text>
          <text x={-190} y={-690} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={36} fill={YELLOW}>{h}</text>
          <text x={190} y={-690} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={36} fill={YELLOW}>{a}</text>
          {rep([-190, 190], (x, i) => <g>{Box(x - 70, -670, 140, 130, "#0C0E12", { rx: 6, sw: 5, flat: true })}
            <text x={x} y={-570} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={110} fill="#FF5A3A">{i ? 1 : 2}</text></g>)}
          {Box(-80, -540, 160, 70, "#0C0E12", { rx: 6, sw: 5, flat: true })}
          <text x={0} y={-490} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={46} fill="#7CFF8A">{`${m}:${String(sec).padStart(2, "0")}`}</text>
          <text x={0} y={-600} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={80} fill={WHITE}>:</text>
        </g>
      );
    } },
  // ── pool ────────────────────────────────────────────────────────────────────
  "pool-ladder-edge": { d: "section of a swimming-pool edge: tiled wall, rippling blue water and a chrome ladder curving over the coping (thang bể bơi)", r: "beside",
    g: { w: 540, h: 440 },
    b: (t) => (
      <g>
        {Box(-270, -200, 540, 200, TILE, { flat: true })}
        {rep(range(9), (i) => <path d={`M ${-270 + (i + 1) * 54} -200 L ${-270 + (i + 1) * 54} 0`} stroke={dk(TILE, 0.3)} strokeWidth={3} />)}
        {rep(range(3), (i) => <path d={`M -270 ${-150 + i * 50} L 270 ${-150 + i * 50}`} stroke={dk(TILE, 0.3)} strokeWidth={3} />)}
        <path d={`M -270 -120 ${range(10).map((i) => `Q ${-243 + i * 54} ${-132 + 8 * Math.sin(t * 3 + i)} ${-216 + i * 54} -120`).join(" ")} L 270 0 L -270 0 Z`} fill={WATER} opacity={0.9} />
        <path d={`M -270 -120 ${range(10).map((i) => `Q ${-243 + i * 54} ${-132 + 8 * Math.sin(t * 3 + i)} ${-216 + i * 54} -120`).join(" ")}`} fill="none" stroke={WHITE} strokeWidth={5} />
        {rep([[-180, -70], [60, -40], [180, -90]] as const, ([x, y], i) => <path d={`M ${x} ${y} q 20 ${-8 * Math.sin(t * 2 + i)} 40 0`} stroke={WHITE} strokeWidth={4} fill="none" opacity={0.8} />)}
        <rect x={-270} y={-200} width={540} height={200} fill="none" {...s} />
        {Box(-280, -236, 560, 36, "#E8E2D4", { rx: 6 })}
        {rep([-50, 50], (x) => <g>
          <path d={`M ${x} -40 L ${x} -250 Q ${x} -400 ${x - 120} -400 Q ${x - 210} -400 ${x - 210} -300 L ${x - 210} -236`} fill="none" stroke={INK} strokeWidth={24} strokeLinecap="round" />
          <path d={`M ${x} -40 L ${x} -250 Q ${x} -400 ${x - 120} -400 Q ${x - 210} -400 ${x - 210} -300 L ${x - 210} -236`} fill="none" stroke={CHROME} strokeWidth={12} strokeLinecap="round" />
          <path d={`M ${x - 4} -60 L ${x - 4} -250 Q ${x - 4} -390 ${x - 110} -392`} fill="none" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.8} />
        </g>)}
        {rep([-60, -140], (y) => Box(-50, y - 8, 100, 16, CHROME, { rx: 5, sw: 5 }))}
      </g>
    ) },
  "diving-board-springy": { d: "pool diving board on a concrete stand with a ladder at the back, the board tip springing up and down over the water (cầu nhảy cầu)", r: "",
    g: { w: 720, h: 460, top: 330 },
    b: (t) => {
      const y = -330 + 14 * Math.sin(t * 6) * Math.exp(-((t * 1.5) % 2));
      return (
        <g>
          {Box(-360, -30, 720, 30, "#E8E2D4", { rx: 4 })}
          <path d={`M 180 -30 ${range(4).map((i) => `Q ${202 + i * 45} ${-40 + 6 * Math.sin(t * 3 + i)} ${225 + i * 45} -30`).join(" ")} L 360 -30 L 360 0 L 180 0 Z`} fill={WATER} {...s} strokeWidth={5} />
          {Box(-300, -310, 170, 280, "#C9C3B6", { rx: 6 })}
          {rep([-345, -305], (x) => Rod(x, -30, x, -330, CHROME, 9))}
          {rep(range(4), (i) => Rod(-345, -90 - i * 60, -305, -90 - i * 60, CHROME, 7))}
          {rep([-345, -305], (x) => <path d={`M ${x} -330 Q ${x} -400 ${x + 60} -400 L -160 -400 Q -130 -400 -130 -340`} fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />)}
          {rep([-345, -305], (x) => <path d={`M ${x} -330 Q ${x} -400 ${x + 60} -400 L -160 -400 Q -130 -400 -130 -340`} fill="none" stroke={CHROME} strokeWidth={8} strokeLinecap="round" />)}
          {Box(-140, -300, 60, 40, METAL_D, { rx: 6, sw: 5 })}
          {Shape(`M -320 -322 L -110 -330 Q 100 -330 ${330} ${y - 4} L ${336} ${y + 16} Q 100 -306 -110 -306 L -320 -302 Z`, "#2F7FD0", { hi: "M -300 -318 L -100 -324" })}
          <path d={`M -100 -322 Q 120 -322 ${320} ${y + 2}`} fill="none" stroke={WHITE} strokeWidth={4} strokeDasharray="20 18" opacity={0.8} />
        </g>
      );
    } },
  "swim-starting-blocks": { d: "pair of swimming starting blocks numbered 4 and 5 on the pool deck, coloured lane-rope floats bobbing in front (bục xuất phát bơi)", r: "",
    g: { w: 660, h: 300, top: 230 },
    b: (t) => (
      <g>
        {Box(-330, -30, 660, 30, "#E8E2D4", { rx: 4 })}
        {rep([-150, 150], (x, i) => <g>
          {Box(x - 60, -150, 120, 120, "#E6E8EB", { rx: 6 })}
          {Rod(x - 50, -150, x - 50, -200, METAL, 8)}{Rod(x + 50, -150, x + 50, -200, METAL, 8)}
          {Shape(`M ${x - 90} -200 L ${x + 80} -236 L ${x + 86} -214 L ${x - 84} -180 Z`, "#2F7FD0", { hi: `M ${x - 74} -194 L ${x + 70} -224` })}
          <text x={x} y={-70} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={64} fill={NAVY}>{i ? 5 : 4}</text>
          {Rod(x + 64, -110, x + 90, -110, CHROME, 8)}
        </g>)}
        {rep(range(14), (i) => <ellipse cx={-312 + i * 48} cy={-16 + 4 * Math.sin(t * 2.5 + i * 0.8)} rx={22} ry={14} fill={i % 4 < 2 ? RED : i % 4 === 2 ? WHITE : BLUE} {...s} strokeWidth={4} />)}
      </g>
    ) },
  // ── arcade & fun fair ───────────────────────────────────────────────────────
  "pinball-machine": { d: "pinball machine on four legs: lit backbox with blinking lights and a score, glass playfield with bumpers and flippers (máy pinball)", r: "beside",
    g: { w: 320, h: 600 },
    b: (t, v, night) => {
      const c = pick(v, ["#8E2EA8", "#1F5FBF", "#C8352E"]), blink = Math.floor(t * 4);
      return (
        <g>
          {rep([-120, 120], (x) => Rod(x, 0, x, -250, METAL_D, 12))}
          {rep([-120, 120], (x) => Box(x - 22, -14, 44, 14, DARK, { rx: 4, sw: 4 }))}
          {Shape("M -150 -230 L 150 -230 L 140 -300 L -140 -330 Z", dk(c, 0.15))}
          {Shape("M -140 -330 L 140 -300 L 150 -380 L -150 -390 Z", "#1A1E30")}
          {rep([[-60, -362], [20, -356], [-10, -340]] as const, ([x, y], i) => <ellipse cx={x} cy={y} rx={16} ry={7} fill={NEON[(i + blink) % 5]!} stroke={INK} strokeWidth={3} />)}
          {night && Glow(0, -470, 170, NEON[blink % 5]!, 0.8)}
          {Box(-150, -580, 300, 190, c, { rx: 10 })}
          {Box(-126, -560, 252, 110, "#141626", { rx: 6, sw: 5, flat: true })}
          <text x={0} y={-500} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontStyle="italic" fontSize={46} fill={YELLOW}>PINBALL</text>
          <text x={0} y={-418} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={30} fill="#FF8A3A">{String(12000 + blink * 250).padStart(7, "0")}</text>
          {rep(range(7), (i) => <circle cx={-120 + i * 40} cy={-570} r={7} fill={(i + blink) % 2 ? YELLOW : "#FF4FA3"} stroke={INK} strokeWidth={2.5} />)}
          {rep([-1, 1], (d) => Box(d * 150 - (d > 0 ? 16 : 0), -250, 16, 26, RED, { rx: 4, sw: 3 }))}
        </g>
      );
    } },
  "foosball-table": { d: "foosball table (bi lắc) with a green pitch, little red and blue players on steel rods sliding side to side, handles sticking out", r: "beside",
    g: { w: 600, h: 340 },
    b: (t) => (
      <g>
        {rep([-230, 230], (x) => Rod(x, 0, x, -200, DARK, 18))}
        {Box(-260, -230, 520, 50, WOOD, { grain: "h" })}
        {Shape("M -240 -230 L 240 -230 L 210 -290 L -210 -290 Z", "#3E9A4A")}
        <path d="M 0 -230 L 0 -290 M -225 -260 L 225 -260" stroke={WHITE} strokeWidth={3} opacity={0.8} />
        {Shape("M -260 -230 L -210 -290 L -210 -310 L -260 -250 Z", WOOD_D, { sw: 5 })}
        {Shape("M 260 -230 L 210 -290 L 210 -310 L 260 -250 Z", WOOD_D, { sw: 5 })}
        {rep([-276, -262, -248, -238], (y, i) => {
          const sh = 18 * Math.sin(t * 2.4 + i * 1.7), w = 270 + (y + 276) * 0.9;
          return <g>
            <path d={`M ${-w - 14} ${y} L ${w + 14} ${y}`} stroke={INK} strokeWidth={9} /><path d={`M ${-w - 14} ${y} L ${w + 14} ${y}`} stroke={CHROME} strokeWidth={4} />
            {rep(i % 2 ? [-120, 0, 120] : [-60, 60], (x) => <g><rect x={x + sh - 8} y={y - 18} width={16} height={28} rx={5} fill={i % 2 ? RED : "#2F7FD0"} stroke={INK} strokeWidth={3} /><circle cx={x + sh} cy={y - 22} r={7} fill={CREAM} stroke={INK} strokeWidth={2.5} /></g>)}
            {Box(i % 2 ? w + 6 : -w - 46, y - 8, 40, 16, RUBBER, { rx: 6, sw: 3 })}
          </g>;
        })}
        <circle cx={30 * Math.sin(t * 3)} cy={-252} r={7} fill={WHITE} stroke={INK} strokeWidth={2.5} />
      </g>
    ) },
  "air-hockey-table": { d: "air hockey table with a glowing rink, the puck gliding between two mallets and a score display at the end (bàn khúc côn cầu hơi)", r: "beside",
    g: { w: 620, h: 420 },
    b: (t, v, night) => {
      const c = pick(v, ["#1F5FBF", "#C8352E", "#2A2E35"]), px = 180 * Math.sin(t * 2.2), py = -262 + 10 * Math.sin(t * 3.3);
      return (
        <g>
          {rep([-240, 240], (x) => Rod(x, 0, x, -200, METAL_D, 18))}
          {Box(-290, -240, 580, 50, c)}
          {rep(range(5), (i) => <path d={`M ${-250 + i * 125} -228 L ${-250 + i * 125 + 30} -228`} stroke={YELLOW} strokeWidth={6} strokeLinecap="round" />)}
          {night && Glow(0, -262, 280, "#9FE8FF", 0.5)}
          {Shape("M -280 -240 L 280 -240 L 250 -284 L -250 -284 Z", WHITE)}
          <path d="M 0 -240 L 0 -284" stroke={RED} strokeWidth={4} /><ellipse cx={0} cy={-262} rx={40} ry={12} fill="none" stroke={BLUE} strokeWidth={3} />
          {rep([-1, 1], (d) => <g><ellipse cx={d * 230} cy={-262} rx={26} ry={10} fill={NEON[d > 0 ? 0 : 1]!} {...s} strokeWidth={4} /><rect x={d * 230 - 7} y={-292} width={14} height={30} rx={6} fill={NEON[d > 0 ? 0 : 1]!} stroke={INK} strokeWidth={3} /></g>)}
          <ellipse cx={px} cy={py} rx={16} ry={6} fill={RED_D} stroke={INK} strokeWidth={3} />
          {Rod(0, -284, 0, -320, METAL_D, 10)}
          {Box(-90, -400, 180, 80, DARK, { rx: 8, sw: 5 })}
          <text x={0} y={-346} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={42} fill="#FF5A3A">{`${Math.floor(t / 3) % 7} - ${Math.floor(t / 4) % 7}`}</text>
        </g>
      );
    } },
  "dance-arcade-machine": { d: "dance arcade machine: a cabinet with a big screen and speakers, a metal step pad whose four arrow panels light up in turn, a safety bar (máy nhảy)", r: "beside",
    g: { w: 500, h: 720, top: 70 },
    b: (t, v, night) => {
      const step = Math.floor(t * 3) % 4, c = pick(v, ["#FF4FA3", "#3FA8E0", "#F0B429"]);
      return (
        <g>
          {night && Glow(0, -470, 260, c, 0.7)}
          {Box(-170, -700, 340, 640, "#23253A", { rx: 14 })}
          {Box(-150, -680, 300, 70, c, { rx: 8, sw: 5 })}
          <text x={0} y={-632} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontStyle="italic" fontSize={42} fill={WHITE}>DANCE!</text>
          {Box(-130, -590, 260, 190, "#101426", { rx: 6, sw: 5, flat: true })}
          {rep(range(4), (i) => <path d={`M ${-90 + i * 60} ${-560 + ((t * 120 + i * 47) % 150)} l 16 -18 l 16 18 Z`} fill={NEON[i]!} stroke={INK} strokeWidth={3} />)}
          <path d="M -120 -570 L 120 -570" stroke={WHITE} strokeWidth={3} opacity={0.6} />
          {rep([-1, 1], (d) => <g>{Box(d * 110 - 40, -380, 80, 120, DARK, { rx: 8, sw: 5 })}<circle cx={d * 110} cy={-320} r={28} fill={METAL_D} stroke={INK} strokeWidth={4} /><circle cx={d * 110} cy={-320} r={10} fill={INK} /></g>)}
          {Shape("M -240 -70 L 240 -70 L 250 0 L -250 0 Z", METAL, { hi: "M -220 -60 L 220 -60" })}
          {rep(range(4), (i) => <g>
            {Box(-216 + i * 110, -60, 92, 46, i === step ? NEON[i]! : dk(METAL, 0.2), { rx: 6, sw: 4 })}
            <text x={-170 + i * 110} y={-24} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={30} fill={INK}>{["◀", "▼", "▲", "▶"][i]}</text>
          </g>)}
          {rep([-1, 1], (d) => Rod(d * 230, -70, d * 220, -260, CHROME, 10))}
          {Rod(-220, -260, -170, -260, CHROME, 10)}{Rod(170, -260, 220, -260, CHROME, 10)}
        </g>
      );
    } },
  "arcade-basketball-hoops": { d: "arcade basketball machine: a long ramp full of small balls, a net cage and a hoop sliding left and right under a score board (máy ném bóng rổ)", r: "beside",
    g: { w: 400, h: 760 },
    b: (t, v, night) => {
      const hx = 60 * Math.sin(t * 1.6), c = pick(v, ["#C8352E", "#1F5FBF", "#2FA36B"]);
      return (
        <g>
          {Box(-190, -740, 380, 110, c, { rx: 12 })}
          <text x={0} y={-690} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={40} fill={WHITE}>HOOPS</text>
          {Box(-90, -672, 180, 34, "#101010", { rx: 4, sw: 4, flat: true })}
          <text x={0} y={-645} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={28} fill="#FF5A3A">{String(20 + Math.floor(t * 2) % 60)}</text>
          {night && Glow(0, -560, 200, YELLOW, 0.6)}
          {Mesh(-180, -630, 360, 330, 36)}
          {rep([-1, 1], (d) => Rod(d * 180, -630, d * 180, -300, METAL_D, 10))}
          {Box(hx - 70, -600, 140, 100, WHITE, { rx: 4, sw: 5 })}
          <rect x={hx - 30} y={-570} width={60} height={44} fill="none" stroke={RED} strokeWidth={5} />
          <ellipse cx={hx} cy={-500} rx={42} ry={10} fill="none" stroke={INK} strokeWidth={12} />
          <ellipse cx={hx} cy={-500} rx={42} ry={10} fill="none" stroke={ORANGE} strokeWidth={6} />
          <path d={`M ${hx - 40} -498 L ${hx - 26} -440 L ${hx + 26} -440 L ${hx + 40} -498 M ${hx - 14} -490 L ${hx - 8} -440 M ${hx + 14} -490 L ${hx + 8} -440`} fill="none" stroke={WHITE} strokeWidth={4} />
          {Shape("M -190 -300 L 190 -300 L 190 -40 L -190 -40 Z", dk(c, 0.15))}
          {Shape("M -170 -230 L 170 -280 L 170 -250 L -170 -200 Z", "#C08A55", { sw: 5 })}
          {rep(range(5), (i) => Ball(-130 + i * 60, -228 - i * 8, 22, ORANGE, 4))}
          {Box(-190, -40, 380, 40, DARK, { rx: 4, sw: 5 })}
        </g>
      );
    } },
  "whack-a-mole-game": { d: "whack-a-mole arcade game: moles popping up out of holes in a cabinet, a padded mallet on a cord (trò đập chuột chũi)", r: "beside",
    g: { w: 380, h: 500 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(0, -420, 160, "#FFD23F", 0.6)}
        {Box(-160, -480, 320, 80, "#F0B429", { rx: 12 })}
        <text x={0} y={-428} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={40} fill={RED_D}>WHACK!</text>
        {rep([-1, 1], (d) => Rod(d * 140, -400, d * 140, -300, METAL_D, 10))}
        {Shape("M -180 -280 L 180 -280 L 150 -320 L -150 -320 Z", "#2FA36B")}
        {rep([-100, 0, 100], (x, i) => {
          const up = Math.max(0, Math.sin(t * 3 + i * 2.1)) * 46;
          return <g>
            <ellipse cx={x} cy={-298} rx={34} ry={10} fill={INK} />
            <g transform={`translate(0 ${-up})`}>
              <path d={`M ${x - 26} -290 L ${x - 26} -310 Q ${x - 26} -340 ${x} -340 Q ${x + 26} -340 ${x + 26} -310 L ${x + 26} -290 Z`} fill="#8A6040" {...s} strokeWidth={4} />
              <circle cx={x - 9} cy={-318} r={4} fill={INK} /><circle cx={x + 9} cy={-318} r={4} fill={INK} /><ellipse cx={x} cy={-306} rx={8} ry={6} fill={PINK} stroke={INK} strokeWidth={2.5} />
            </g>
          </g>;
        })}
        {Box(-180, -290, 360, 290, "#C8352E", { rx: 10 })}
        {rep([-100, 0, 100], (x) => <circle cx={x} cy={-200} r={18} fill={YELLOW} {...s} strokeWidth={4} />)}
        {Box(-120, -110, 240, 50, RED_D, { rx: 6, sw: 5 })}
        <text x={0} y={-74} textAnchor="middle" fontFamily="monospace" fontWeight={900} fontSize={30} fill={YELLOW}>{String(Math.floor(t * 3) % 100).padStart(3, "0")}</text>
        <g transform={`rotate(${-20 + 10 * Math.sin(t * 2)} 160 -300)`}>{Rod(160, -300, 160, -400, WOOD_L, 10)}{Box(130, -440, 60, 44, "#3A6EC8", { rx: 18, sw: 5 })}</g>
        {Stroke("M 160 -290 Q 200 -200 176 -120", INK, 2, 2)}
      </g>
    ) },
  "carousel-horse-pole": { d: "single painted carousel horse on a twisted golden pole, bobbing up and down (ngựa gỗ vòng quay, sit on it)", r: "ride seat seat_front",
    g: { w: 400, h: 780, seat: 330 },
    b: (t, v) => {
      const y = 36 * Math.sin(t * 2), c = pick(v, [WHITE, "#F2C6A0", "#B8D8F0"]), sad = pick(v, [RED, "#2F7FD0", PURPLE]);
      return (
        <g>
          <ellipse cx={0} cy={-10} rx={110} ry={14} fill={GOLD} {...s} strokeWidth={5} />
          {Rod(0, -10, 0, -770, GOLD, 16)}
          {rep(range(12), (i) => <path d={`M -8 ${-60 - i * 60} L 8 ${-90 - i * 60}`} stroke={lt(GOLD, 0.5)} strokeWidth={5} strokeLinecap="round" />)}
          <g transform={`translate(-45 ${y})`}>
            {rep([[-110, 1], [-80, -1], [90, 1], [120, -1]] as const, ([x, d]) => Stroke(`M ${x} -300 q ${d * 10} 60 ${d * 30 + x * 0.2} 110`, c, 18, 10))}
            {Shape("M -150 -390 Q -150 -300 -60 -290 L 90 -290 Q 160 -300 160 -380 Q 150 -420 90 -420 L -80 -420 Q -150 -420 -150 -390 Z", c, { hi: "M -130 -392 Q -120 -410 -80 -410" })}
            <path d="M 150 -540 L 160 -580 L 176 -548 Z" fill={c} {...s} strokeWidth={4} />
            {Shape("M 100 -410 L 140 -510 Q 156 -556 196 -548 L 246 -510 Q 262 -494 248 -480 Q 236 -470 220 -478 L 192 -490 L 166 -396 Z", c, { hi: "M 146 -512 Q 160 -540 190 -538" })}
            <path d="M 216 -510 L 236 -500" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d="M 148 -540 Q 112 -500 116 -430 Q 98 -480 112 -526 Z" fill={pick(v, [GOLD, "#8A5A3A", "#E8893A"])} {...s} strokeWidth={4} />
            <circle cx={186} cy={-524} r={5} fill={INK} />
            <path d="M -150 -380 Q -200 -360 -190 -290 Q -170 -340 -150 -350 Z" fill={pick(v, [GOLD, "#8A5A3A", "#E8893A"])} {...s} strokeWidth={4} />
            {Shape("M -60 -424 Q 0 -446 60 -424 L 50 -360 L -50 -360 Z", sad, { sw: 5 })}
            {rep([-40, -10, 20, 50], (x) => <circle cx={x} cy={-366} r={6} fill={GOLD} stroke={INK} strokeWidth={2} />)}
          </g>
        </g>
      );
    } },
  "bumper-car": { d: "fun-fair bumper car with a fat rubber bumper ring, a steering wheel and a pole to the sparking ceiling grid (xe điện đụng, ride in it)", r: "ride inside",
    g: { w: 440, h: 760, seat: 120, front: true },
    b: (t, v) => {
      const c = pick(v, ["#C8352E", "#F0B429", "#2F7FD0"]), sp = Math.sin(t * 17) > 0.6;
      return (
        <g>
          {Rod(120, -240, 120, -720, METAL_D, 10)}
          <path d="M 70 -730 L 170 -730" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          {sp && <g>{Glow(120, -734, 50, "#9FE8FF", 1.2)}<path d="M 104 -744 l 10 -20 l 8 12 l 10 -22" fill="none" stroke="#E6FBFF" strokeWidth={4} /></g>}
          {Shape("M -150 -180 L -150 -330 Q -150 -360 -110 -360 L -40 -360 Q -10 -360 -10 -330 L -10 -180 Z", dk(c, 0.15), { hi: "M -136 -320 Q -136 -346 -100 -346" })}
        </g>
      );
    },
    f: (t, v) => {
      const c = pick(v, ["#C8352E", "#F0B429", "#2F7FD0"]), bob = 3 * Math.sin(t * 5);
      return (
        <g transform={`translate(0 ${bob})`}>
          {Shape("M -190 -50 Q -200 -230 -60 -240 L 100 -250 Q 200 -250 200 -150 L 200 -50 Z", c, { hi: "M -170 -80 Q -176 -210 -70 -224" })}
          {Rod(70, -250, 30, -300, METAL_D, 10)}
          <ellipse cx={24} cy={-306} rx={40} ry={14} fill="none" stroke={INK} strokeWidth={14} /><ellipse cx={24} cy={-306} rx={40} ry={14} fill="none" stroke={RUBBER} strokeWidth={7} />
          {Box(-210, -70, 420, 60, RUBBER, { rx: 30 })}
          <text x={60} y={-130} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={56} fill={WHITE} stroke={INK} strokeWidth={3}>{pick(v, ["7", "12", "3"], 3)}</text>
          {rep([-120, 0, 120], (x) => <circle cx={x} cy={-40} r={6} fill={METAL_D} />)}
        </g>
      );
    } },
  "ring-toss-stall": { d: "fun-fair ring-toss stall: rows of glass bottles and prizes, rings hooked on some necks, a striped awning and a sign (gian ném vòng)", r: "counter blocking",
    g: { w: 660, h: 680 },
    b: (t, v, night) => (
      <g>
        {Booth(660, 680, pick(v, [RED, "#2F7FD0", "#8E2EA8"]), WHITE, "NÉM VÒNG", t, night)}
        {Box(-300, -420, 600, 18, WOOD_L, { sw: 5 })}{Box(-300, -330 - 14, 600, 14, WOOD_L, { sw: 5, flat: true })}
        {rep(range(9), (i) => { const x = -260 + i * 65, c = ["#4FA35A", "#9A6A3C", "#5AA0D8"][i % 3]!;
          return <g>{Shape(`M ${x - 16} -420 L ${x - 16} -470 Q ${x - 16} -486 ${x - 6} -494 L ${x - 6} -520 L ${x + 6} -520 L ${x + 6} -494 Q ${x + 16} -486 ${x + 16} -470 L ${x + 16} -420 Z`, c, { sw: 4 })}
            {i % 3 === 1 && <ellipse cx={x} cy={-480} rx={26} ry={8} fill="none" stroke={pick(i, [YELLOW, PINK, "#3FD8FF"])} strokeWidth={6} />}</g>; })}
        {rep([-230, -80, 80, 230], (x, i) => <g>{Ball(x, -540, 34, ["#F07A8C", "#F0B429", "#7CC46A", "#3FA8E0"][i]!, 5)}<circle cx={x - 12} cy={-546} r={4} fill={INK} /><circle cx={x + 12} cy={-546} r={4} fill={INK} /></g>)}
        {Counter(660, "#2F7FD0")}
        {rep([-200, -150], (x, i) => <ellipse cx={x} cy={-340 - i * 6} rx={28} ry={9} fill="none" stroke={[YELLOW, PINK][i]} strokeWidth={7} />)}
      </g>
    ) },
  "shooting-gallery-stall": { d: "fun-fair shooting gallery: tin ducks gliding along a track, round targets, a toy rifle on the counter, striped awning and sign (gian bắn súng)", r: "counter blocking",
    g: { w: 700, h: 680 },
    b: (t, v, night) => (
      <g>
        {Booth(700, 680, pick(v, [GREEN, RED, NAVY]), YELLOW, "BẮN SÚNG", t, night)}
        {rep([-200, 0, 200], (x, i) => <g>{rep([40, 28, 16], (r, k) => <circle cx={x} cy={-500} r={r} fill={k % 2 ? WHITE : RED} stroke={INK} strokeWidth={4} />)}</g>)}
        <path d="M -310 -380 L 310 -380" stroke={INK} strokeWidth={10} />
        {rep(range(5), (i) => { const x = ((i * 140 + t * 80) % 700) - 350;
          return x > -300 && x < 290 ? <g transform={`translate(${x} -382)`}>
            {Shape("M -30 0 L -34 -30 Q -30 -46 -10 -44 L -4 -60 Q 6 -76 20 -64 L 34 -56 L 22 -50 L 22 -36 Q 34 -24 30 0 Z", "#F0B429", { sw: 4 })}
            <circle cx={10} cy={-60} r={3} fill={INK} /></g> : <g />; })}
        {Counter(700, "#C8352E")}
        <g transform="rotate(-8 -160 -340)">{Shape("M -280 -336 L -150 -340 L -60 -346 L -60 -334 L -150 -326 L -190 -310 L -240 -312 Z", WOOD, { sw: 5 })}{Rod(-150, -340, -40, -344, METAL_D, 6)}</g>
      </g>
    ) },
  "balloon-dart-stall": { d: "fun-fair balloon-dart stall: a board covered in bobbing coloured balloons, darts stuck in it, plush prizes hanging, sign (gian phi tiêu bóng bay)", r: "counter blocking",
    g: { w: 660, h: 680 },
    b: (t, v, night) => (
      <g>
        {Booth(660, 680, pick(v, ["#E8893A", PURPLE, "#2FA36B"]), WHITE, "PHI TIÊU", t, night)}
        {Box(-260, -570, 520, 220, "#C9A26A", { flat: true })}
        {rep(range(18), (i) => { const x = -220 + (i % 6) * 88, y = -530 + Math.floor(i / 6) * 70 + 4 * Math.sin(t * 2 + i), c = NEON[i % 5]!;
          return i === 7 || i === 14 ? <g>{Rod(x, y, x + 14, y - 10, RED, 4)}</g> : <g><ellipse cx={x} cy={y} rx={26} ry={30} fill={c} {...s} strokeWidth={4} /><path d={`M ${x - 10} ${y - 14} q 4 -8 12 -8`} stroke={WHITE} strokeWidth={4} fill="none" /></g>; })}
        {rep([-300, 300], (x, i) => <g transform={`rotate(${sway(t, 4, i)} ${x} -580)`}><path d={`M ${x} -580 L ${x} -540`} stroke={INK} strokeWidth={3} />{Ball(x, -510, 30, i ? "#F2C6A0" : "#B8D8F0", 4)}<circle cx={x - 18} cy={-536} r={11} fill={i ? "#F2C6A0" : "#B8D8F0"} stroke={INK} strokeWidth={3} /><circle cx={x + 18} cy={-536} r={11} fill={i ? "#F2C6A0" : "#B8D8F0"} stroke={INK} strokeWidth={3} /></g>)}
        {Counter(660, "#F0B429")}
        {rep([-80, -50, -20], (x) => <g transform={`rotate(-70 ${x} -340)`}>{Rod(x, -340, x + 50, -340, WOOD_L, 4)}<path d={`M ${x} -340 l -14 -8 l 0 16 Z`} fill={RED} stroke={INK} strokeWidth={2} /></g>)}
      </g>
    ) },
  "kids-ball-pit": { d: "children's padded ball pit filled with colourful plastic balls, a few balls bouncing out (nhà bóng trẻ em)", r: "inside",
    g: { w: 680, h: 300, seat: 90, front: true },
    b: () => (
      <g>
        {Box(-330, -230, 660, 60, "#3FA8E0", { rx: 24 })}
        {rep(range(13), (i) => Ball(-300 + i * 50, -170 - (i % 2) * 14, 24, NEON[i % 5]!, 4))}
      </g>
    ),
    f: (t) => (
      <g>
        {rep(range(12), (i) => Ball(-280 + i * 51, -148 + (i % 3) * 6, 24, NEON[(i + 2) % 5]!, 4))}
        {Box(-340, -150, 680, 150, "#F0B429", { rx: 26 })}
        {rep(range(5), (i) => <rect x={-300 + i * 125} y={-130} width={90} height={110} rx={18} fill={["#F07A8C", "#7CC46A", "#3FA8E0", "#A86BFF", "#FF8A3A"][i]} stroke={INK} strokeWidth={4} />)}
        {rep([[-220, 0], [180, 1.5]] as const, ([x, ph]) => Ball(x, -200 - 70 * Math.abs(Math.sin(t * 3 + ph)), 22, NEON[ph ? 3 : 0]!, 4))}
      </g>
    ) },
  // ── cinema ──────────────────────────────────────────────────────────────────
  "cinema-seat-row": { d: "row of three red velvet cinema seats with arm rests and cup holders (hàng ghế rạp chiếu phim)", r: "seat seat_front chair blocking",
    g: { w: 620, h: 450, seat: 150 },
    b: (_t, v) => {
      const c = pick(v, ["#B02A30", "#2C3E8A", "#7A2A6A"]);
      return (
        <g>
          {rep([-200, 0, 200], (x) => CineSeat(x, c))}
          {rep([-300, -100, 100, 300], (x) => <g>{Box(x - 14, -240, 28, 240, RUBBER, { rx: 6, sw: 5 })}{Box(x - 18, -250, 36, 20, DARK, { rx: 8, sw: 4 })}<ellipse cx={x} cy={-252} rx={14} ry={5} fill={INK} /></g>)}
        </g>
      );
    } },
  "popcorn-cart": { d: "cinema popcorn cart on wheels: a glass case with a kettle popping popcorn, red-striped roof, paper boxes on the shelf (xe bắp rang bơ)", r: "counter",
    g: { w: 440, h: 640 },
    b: (t, _v, night) => (
      <g>
        {Box(-180, -300, 360, 250, RED, { rx: 8 })}
        {rep(range(4), (i) => <rect x={-160 + i * 90} y={-290} width={44} height={230} fill={WHITE} opacity={0.85} />)}
        <rect x={-180} y={-300} width={360} height={250} rx={8} fill="none" {...s} />
        {rep([-130, 130], (x) => <g>{C2(x, -46, 46)}</g>)}
        {night && Glow(0, -420, 200, "#FFE07A", 0.9)}
        {Box(-170, -540, 340, 240, "#FFF6D8", { flat: true })}
        <path d="M -170 -340 L 170 -340 L 170 -300 L -170 -300 Z" fill="#F4D27A" />
        {rep(range(26), (i) => <circle cx={-150 + (i % 13) * 25} cy={-320 - Math.floor(i / 13) * 20 - (i % 3) * 4} r={12} fill={i % 4 ? "#FFF2C8" : "#F4D27A"} stroke={INK} strokeWidth={2.5} />)}
        {Rod(0, -540, 0, -480, METAL_D, 8)}
        {Shape("M -50 -480 L 50 -480 L 40 -420 L -40 -420 Z", METAL, { sw: 5 })}
        {rep(range(5), (i) => { const k = (t * 1.6 + i * 0.37) % 1; return <circle cx={(i - 2) * 34 * k} cy={-440 + 70 * k * k - 100 * k} r={9} fill="#FFF2C8" stroke={INK} strokeWidth={2.5} />; })}
        <rect x={-170} y={-540} width={340} height={240} fill="none" {...s} />
        {rep([-170, 170], (x) => Rod(x, -540, x, -300, RED_D, 8))}
        {Glint(-150, -500, 1)}
        {rep(range(6), (i) => <path d={`M ${-200 + i * 66.6} -540 L ${-200 + (i + 1) * 66.6} -540 L ${-170 + (i + 1) * 56.6} -610 L ${-170 + i * 56.6} -610 Z`} fill={i % 2 ? WHITE : RED} {...s} strokeWidth={5} />)}
        {Box(-120, -636, 240, 34, YELLOW, { rx: 8, sw: 5 })}
        <text x={0} y={-610} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={26} fill={RED_D}>POPCORN</text>
      </g>
    ) },
  "movie-poster-standee": { d: "cinema lightbox poster stand: a framed movie poster with a moonlit hero silhouette, the title and 'Now showing' text, glowing at night (poster phim)", r: "",
    g: { w: 320, h: 680 },
    b: (_t, v, night) => {
      const sky = pick(v, ["#2C3E8A", "#7A2A3A", "#1F5F5A"]), title = pick(v, ["ĐÊM TRĂNG", "BÃO TỐ", "RỪNG XANH"]);
      return (
        <g>
          {Rod(0, -10, 0, -160, METAL_D, 14)}
          <ellipse cx={0} cy={-10} rx={110} ry={14} fill={DARK} {...s} strokeWidth={5} />
          {night && Glow(0, -420, 260, "#FFF2C8", 0.7)}
          {Box(-150, -670, 300, 520, "#1A1A1A", { rx: 8 })}
          <rect x={-130} y={-650} width={260} height={480} fill={sky} />
          <circle cx={50} cy={-560} r={50} fill={lt(YELLOW, 0.4)} />
          <path d="M -130 -320 Q -60 -380 0 -340 Q 60 -400 130 -330 L 130 -170 L -130 -170 Z" fill={dk(sky, 0.5)} />
          <path d="M -30 -330 L -36 -420 Q -40 -470 -10 -480 Q -26 -506 -6 -520 Q 16 -526 20 -500 Q 24 -486 12 -478 Q 40 -460 36 -420 L 70 -380 L 30 -390 L 30 -330 Z" fill={INK} />
          <text x={0} y={-262} textAnchor="middle" fontFamily="serif" fontWeight={900} fontSize={42} fill={YELLOW}>{title}</text>
          <text x={0} y={-212} textAnchor="middle" fontFamily="sans-serif" fontWeight={700} fontSize={20} fill={WHITE}>NOW SHOWING</text>
          <text x={0} y={-186} textAnchor="middle" fontFamily="sans-serif" fontSize={14} fill={CREAM}>ĐANG CHIẾU · 18:30 · 21:00</text>
          <rect x={-130} y={-650} width={260} height={480} fill="none" stroke={INK} strokeWidth={4} />
          {Glint(-110, -620, 1)}
        </g>
      );
    } },
  "ticket-touch-kiosk": { d: "cinema self-service ticket kiosk: a touch screen showing the seat map, a card reader and a ticket sliding out of the slot (máy bán vé tự động)", r: "beside",
    g: { w: 280, h: 600 },
    b: (t, v, night) => {
      const out = 30 * Math.max(0, Math.sin(t * 1.2)), c = pick(v, ["#E8E2D4", "#2A2E35", "#C8352E"]);
      return (
        <g>
          {Box(-110, -40, 220, 40, DARK, { rx: 6, sw: 5 })}
          {Box(-90, -320, 180, 280, c, { rx: 10 })}
          {Shape("M -130 -330 L 130 -330 L 120 -590 L -120 -590 Z", c)}
          {night && Glow(0, -470, 160, "#9FD8FF", 0.7)}
          {Box(-100, -570, 200, 200, "#0E1A2A", { rx: 6, sw: 5, flat: true })}
          <rect x={-80} y={-556} width={160} height={14} rx={3} fill={WHITE} opacity={0.8} />
          {rep(range(20), (i) => <rect x={-76 + (i % 5) * 32} y={-526 + Math.floor(i / 5) * 30} width={22} height={20} rx={4} fill={(i * 7) % 5 === 1 ? RED : i === 12 ? YELLOW : "#3FA8E0"} />)}
          {Box(-50, -400, 100, 22, "#2FA36B", { rx: 6, sw: 3 })}
          <text x={0} y={-384} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={16} fill={WHITE}>OK</text>
          {Box(-60, -300, 50, 34, DARK, { rx: 4, sw: 4 })}
          <rect x={20} y={-280} width={50} height={8} rx={3} fill={INK} />
          {Box(26, -276, 38, out + 4, WHITE, { sw: 3, flat: true })}
          <text x={0} y={-180} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={26} fill={c === "#2A2E35" ? WHITE : RED_D}>VÉ / TICKET</text>
        </g>
      );
    } },
  "film-projector-reels": { d: "vintage film projector on a small stand: two reels turning on the arms, a beam of light streaming from the lens (máy chiếu phim cổ)", r: "beside",
    g: { w: 640, h: 560 },
    b: (t, _v, night) => (
      <g>
        <path d="M 40 -280 L 320 -380 L 320 -170 Z" fill="#FFF2C8" opacity={night ? 0.3 : 0.15} />
        {Rod(-180, 0, -120, -200, METAL_D, 12)}{Rod(-20, 0, -80, -200, METAL_D, 12)}{Rod(-100, -30, -100, -200, METAL_D, 12)}
        {Box(-200, -220, 210, 40, WOOD, { rx: 6, grain: "h" })}
        {Box(-190, -340, 190, 120, "#3A3F47", { rx: 14 })}
        {Box(0, -310, 50, 60, METAL_D, { rx: 6, sw: 5 })}
        <circle cx={58} cy={-280} r={18} fill={night ? "#FFF6C8" : "#CFE6EE"} {...s} strokeWidth={4} />
        {night && Glow(58, -280, 60, "#FFF2C8", 1.2)}
        {Rod(-140, -340, -170, -420, METAL_D, 8)}{Rod(-40, -340, -10, -420, METAL_D, 8)}
        {rep([[-170, -440, 1], [-10, -440, 1.3]] as const, ([x, y, k]) => <g>
          <circle cx={x} cy={y} r={70} fill={METAL} {...s} />
          <circle cx={x} cy={y} r={44} fill={DARK} stroke={INK} strokeWidth={3} />
          {rep(range(3), (i) => { const a = t * 2.5 * k + (i * Math.PI * 2) / 3; return <circle cx={x + 50 * Math.cos(a)} cy={y + 50 * Math.sin(a)} r={11} fill={lt(METAL, 0.3)} stroke={INK} strokeWidth={3} />; })}
          <circle cx={x} cy={y} r={10} fill={METAL_D} stroke={INK} strokeWidth={3} />
        </g>)}
        {Stroke("M -170 -370 Q -160 -320 -120 -300 M -10 -370 Q -20 -330 -60 -300", "#3A2A20", 3, 3)}
      </g>
    ) },
  // ── music corners ───────────────────────────────────────────────────────────
  "guitar-amp-mic-corner": { d: "band stage corner: a guitar amp with a vibrating speaker cone, an electric guitar on its stand, a mic on a boom stand and a coiled cable (góc nhạc cụ, ampli guitar)", r: "beside",
    g: { w: 640, h: 640 },
    b: (t, v, night) => {
      const g = pick(v, ["#C8352E", "#1F5FBF", "#F0B429"]), vib = 1 + 0.06 * Math.sin(t * 22);
      return (
        <g>
          {Box(-300, -300, 240, 300, "#2A2826", { rx: 12 })}
          {Box(-290, -296, 220, 50, "#1A1816", { rx: 6, sw: 4, flat: true })}
          {rep(range(5), (i) => <circle cx={-266 + i * 22} cy={-271} r={8} fill={GOLD} stroke={INK} strokeWidth={2.5} />)}
          <circle cx={-110} cy={-271} r={6} fill={night || Math.sin(t * 3) > 0 ? "#FF4A3A" : "#7A2A2A"} />
          {Box(-286, -236, 212, 220, "#4A4642", { rx: 6, sw: 5, flat: true })}
          <circle cx={-180} cy={-126} r={80 * vib} fill={DARK} {...s} strokeWidth={5} />
          <circle cx={-180} cy={-126} r={28} fill="#3A3A3A" stroke={INK} strokeWidth={3} />
          <text x={-180} y={-24} textAnchor="middle" fontFamily="serif" fontStyle="italic" fontWeight={900} fontSize={22} fill={CREAM}>Amp</text>
          {Rod(30, 0, 70, -140, DARK, 8)}{Rod(110, 0, 70, -140, DARK, 8)}{Rod(70, -140, 70, -260, DARK, 8)}
          <g transform="rotate(8 70 -100)">
            {Shape("M 20 -40 Q -10 -80 30 -120 Q 10 -160 50 -180 Q 70 -170 80 -150 Q 120 -170 130 -140 Q 140 -110 110 -90 Q 140 -40 100 -20 Q 60 -4 20 -40 Z", g, { hi: "M 30 -110 Q 20 -150 50 -168" })}
            {Box(60, -400, 22, 250, WOOD_L, { sw: 5 })}
            {Box(54, -446, 34, 50, DARK, { rx: 6, sw: 4 })}
            {Box(54, -110, 40, 14, METAL, { sw: 3 })}{Box(54, -80, 40, 14, METAL, { sw: 3 })}
            {rep([-1, 1], (d) => <circle cx={71 + d * 30} cy={-60} r={6} fill={CREAM} stroke={INK} strokeWidth={2} />)}
          </g>
          {rep([-1, 0, 1], (d) => Rod(250, -30, 250 + d * 50, 0, DARK, 8))}
          {Rod(250, -30, 250, -440, METAL_D, 8)}
          {Rod(250, -440, 170, -540, METAL_D, 8)}
          <g transform="rotate(-40 170 -540)">{Box(150, -580, 36, 60, DARK, { rx: 16, sw: 4 })}<rect x={154} y={-580} width={28} height={26} rx={12} fill={METAL} stroke={INK} strokeWidth={3} /></g>
          {Stroke("M 150 -560 Q 120 -300 230 -60 Q 300 -10 200 -10 Q 120 -10 180 -30 Q 240 -40 290 -20", RUBBER, 4, 4)}
        </g>
      );
    } },
  "dj-turntable-booth": { d: "DJ booth: a table with two spinning vinyl turntables, a mixer with glowing faders, headphones, and an LED strip along the front cycling colours (bàn DJ)", r: "counter",
    g: { w: 660, h: 440 },
    b: (t, _v, night) => (
      <g>
        {rep([-200, 200], (x) => <g>
          {Box(x - 120, -330, 240, 60, "#3A3F47", { rx: 8 })}
          <ellipse cx={x} cy={-334} rx={96} ry={22} fill={INK} stroke={INK} strokeWidth={4} />
          <ellipse cx={x} cy={-334} rx={70} ry={15} fill="none" stroke="#3A3A3A" strokeWidth={3} />
          <ellipse cx={x} cy={-334} rx={28} ry={7} fill={x < 0 ? RED : YELLOW} stroke={INK} strokeWidth={2.5} />
          <circle cx={x + 26 * Math.cos(t * 6 + x)} cy={-334 + 6 * Math.sin(t * 6 + x)} r={4} fill={WHITE} />
          {Rod(x + 100, -326, x + 60, -352, METAL, 5)}
        </g>)}
        {Box(-70, -340, 140, 70, DARK, { rx: 8 })}
        {rep(range(4), (i) => <g><path d={`M ${-48 + i * 32} -330 L ${-48 + i * 32} -284`} stroke={INK} strokeWidth={4} />
          <rect x={-56 + i * 32} y={-316 + 14 * Math.sin(t * 2 + i)} width={16} height={10} rx={2} fill={NEON[i]!} stroke={INK} strokeWidth={2} /></g>)}
        {Shape("M -40 -340 Q -40 -400 0 -400 Q 40 -400 40 -340", "none", { sw: 8 })}
        {rep([-1, 1], (d) => <ellipse cx={d * 40} cy={-344} rx={14} ry={20} fill={RUBBER} {...s} strokeWidth={4} />)}
        {Box(-320, -270, 640, 270, "#1E2028", { rx: 8 })}
        {rep(range(12), (i) => { const c = NEON[(i + Math.floor(t * 4)) % 5]!;
          return <g>{night && <circle cx={-290 + i * 53} cy={-230} r={30} fill={c} opacity={0.25} />}<rect x={-305 + i * 53} y={-238} width={30} height={16} rx={4} fill={c} stroke={INK} strokeWidth={2.5} /></g>; })}
        <text x={0} y={-110} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontStyle="italic" fontSize={64} fill={night ? "#FF4FA3" : "#C85A9A"} stroke={INK} strokeWidth={3}>DJ</text>
      </g>
    ) },
  // ── outdoor leisure ─────────────────────────────────────────────────────────
  "pond-fishing-chair": { d: "angler's folding chair at a pond's edge, a rod in its holder reaching over the water, the float bobbing, a bucket and bait box (ghế câu cá bên ao)", r: "seat seat_front chair",
    g: { w: 800, h: 560, seat: 130 },
    b: (t, v) => {
      const by = -26 + 6 * Math.sin(t * 2.4) + (Math.sin(t * 0.9) > 0.85 ? 14 : 0);
      return (
        <g>
          <path d="M 40 0 Q 60 -40 200 -44 L 400 -44 L 400 0 Z" fill={WATER} {...s} strokeWidth={5} />
          {rep([0, 1], (i) => <ellipse cx={330} cy={by + 8} rx={20 + 14 * ((t + i) % 2)} ry={4 + 3 * ((t + i) % 2)} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.8} />)}
          {CampChair(-200, pick(v, ["#4F6A3A", "#3D6B8F", "#7A5A3A"]))}
          {Rod(-80, 0, -60, -160, METAL_D, 8)}
          {Rod(-120, -40, 360, -500, "#2A2E35", 8)}
          {Box(-130, -60, 40, 24, METAL, { rx: 6, sw: 4 })}
          <path d={`M 360 -500 Q 380 -260 330 ${by}`} fill="none" stroke={INK} strokeWidth={2} />
          <path d={`M 330 ${by - 26} L 322 ${by} L 330 ${by + 10} L 338 ${by} Z`} fill={RED} stroke={INK} strokeWidth={3} />
          {Shape("M -40 0 L -48 -100 L 40 -100 L 32 0 Z", "#3A6EC8", { sw: 5 })}
          <path d="M -46 -100 Q -4 -150 38 -100" fill="none" stroke={INK} strokeWidth={4} />
          {Box(-360, -60, 90, 60, "#2FA36B", { rx: 6, sw: 5 })}
          {rep([60, 120, 180], (x) => <path d={`M ${x} -40 q 4 -40 -10 -70 M ${x + 6} -40 q 4 -30 14 -54`} fill="none" stroke={LEAF_D} strokeWidth={5} strokeLinecap="round" />)}
        </g>
      );
    } },
  "camp-chairs-cooler": { d: "two folding camping chairs with a cooler box between them, a camp lantern on the lid glowing at night (ghế cắm trại và thùng đá)", r: "seat seat_front chair",
    g: { w: 720, h: 380, seat: 130, spot: -230 },
    b: (_t, v, night) => (
      <g>
        {CampChair(-230, pick(v, ["#3D6B8F", "#C8352E", "#4F6A3A"]))}
        {CampChair(230, pick(v, ["#E8893A", "#3D6B8F", "#7A5A3A"], 1))}
        {Box(-80, -130, 160, 130, pick(v, ["#2F7FD0", "#C8352E", "#F0F0F0"], 2), { rx: 10 })}
        {Box(-86, -150, 172, 30, WHITE, { rx: 8, sw: 5 })}
        {Box(-30, -100, 60, 14, WHITE, { rx: 5, sw: 3 })}
        {night && Glow(0, -200, 120, "#FFD27A", 1.2)}
        {Box(-22, -178, 44, 28, DARK, { rx: 4, sw: 4 })}
        {Box(-18, -230, 36, 54, night ? "#FFE89A" : "#F4EBD6", { rx: 8, sw: 4 })}
        {Box(-24, -244, 48, 16, DARK, { rx: 4, sw: 4 })}
        <path d="M -14 -244 Q 0 -270 14 -244" fill="none" stroke={INK} strokeWidth={4} />
        {Tuft(-340, 0.9)}{Tuft(340, 0.9)}
      </g>
    ) },
  "bmx-bike-parked": { d: "BMX bike standing on its kickstand: small fat-tyred wheels, low frame, axle pegs and high handlebars (xe đạp BMX)", r: "ride",
    g: { w: 580, h: 380, seat: 250 },
    b: (_t, v) => {
      const c = pick(v, ["#E8323A", "#2FA36B", "#1F5FBF"]);
      const W = (x: number) => <g><circle cx={x} cy={-90} r={86} fill="none" stroke={INK} strokeWidth={30} /><circle cx={x} cy={-90} r={86} fill="none" stroke={RUBBER} strokeWidth={18} />
        <circle cx={x} cy={-90} r={70} fill="none" stroke={CHROME} strokeWidth={6} />{rep(range(6), (i) => { const a = (i * Math.PI) / 6; return <path d={`M ${x + 66 * Math.cos(a)} ${-90 + 66 * Math.sin(a)} L ${x - 66 * Math.cos(a)} ${-90 - 66 * Math.sin(a)}`} stroke={METAL_D} strokeWidth={2.5} />; })}
        <circle cx={x} cy={-90} r={12} fill={METAL_D} stroke={INK} strokeWidth={3} />{Box(x - 30, -98, 22, 16, CHROME, { rx: 4, sw: 3 })}</g>;
      return (
        <g>
          {W(-180)}{W(180)}
          {Rod(-180, -90, -30, -90, c, 12)}{Rod(-180, -90, -60, -220, c, 12)}{Rod(-30, -90, -60, -220, c, 14)}
          {Rod(-60, -200, 140, -230, c, 14)}{Rod(-30, -90, 140, -230, c, 14)}{Rod(140, -230, 180, -90, c, 12)}
          {Rod(140, -230, 130, -300, METAL_D, 10)}
          {Rod(90, -320, 170, -300, METAL_D, 9)}{Rod(110, -310, 110, -350, METAL_D, 8)}{Rod(90, -350, 160, -340, RUBBER, 12)}
          {Rod(-60, -220, -70, -250, METAL_D, 10)}
          {Box(-120, -268, 90, 24, RUBBER, { rx: 12, sw: 5 })}
          <circle cx={-30} cy={-90} r={26} fill={CHROME} {...s} strokeWidth={4} />
          {Rod(-30, -90, -10, -50, METAL_D, 6)}
          {Rod(-50, -90, -80, 0, METAL_D, 6)}
        </g>
      );
    } },
  "sidewalk-co-tuong-crate": { d: "sidewalk Chinese chess (cờ tướng vỉa hè): the board on an upturned plastic crate, two tiny plastic stools, a glass of iced tea and a fan", r: "beside",
    g: { w: 560, h: 260 },
    b: (_t, v) => {
      const crate = pick(v, PLASTIC), st = pick(v, PLASTIC, 2);
      return (
        <g>
          {Stool(-210, st)}{Stool(210, st)}
          {Box(-90, -130, 180, 130, crate, { rx: 8 })}
          {rep(range(3), (i) => <rect x={-70 + i * 50} y={-110} width={36} height={80} rx={6} fill={dk(crate, 0.25)} stroke={INK} strokeWidth={3} />)}
          {Shape("M -130 -130 L 130 -130 L 110 -170 L -110 -170 Z", "#E9C27A", { sw: 6 })}
          {rep(range(5), (i) => <path d={`M ${-120 + i * 3} ${-138 - i * 7} L ${120 - i * 3} ${-138 - i * 7}`} stroke={INK} strokeWidth={1.6} opacity={0.7} />)}
          {rep(range(9), (i) => <path d={`M ${-120 + i * 30} -136 L ${-104 + i * 26} -166`} stroke={INK} strokeWidth={1.6} opacity={0.7} />)}
          {rep(range(9), (i) => <g><ellipse cx={-100 + (i % 5) * 50 + (i > 4 ? 25 : 0)} cy={i > 4 ? -158 : -142} rx={14} ry={6} fill={CREAM} stroke={i % 2 ? RED : INK} strokeWidth={3} /></g>)}
          {Shape("M 150 -60 L 180 -60 L 176 -10 L 154 -10 Z", "#E9A25A", { sw: 4 })}
          <rect x={150} y={-58} width={30} height={10} fill={WHITE} opacity={0.7} />
          <path d="M -170 -20 l 40 -40 l 10 30 Z" fill={pick(v, ["#F0B429", "#F07A8C", WHITE])} {...s} strokeWidth={3} />
        </g>
      );
    } },
  "board-game-table": { d: "table set for a board game night: a ludo board (cờ cá ngựa) with coloured pawns, dice, cards and snacks (bàn chơi board game)", r: "table table_set",
    g: { w: 540, h: 360, seat: 232, front: true },
    b: () => <g />,
    f: (t, v) => {
      const top = pick(v, [WOOD, "#E8E2D4", "#5A6270"]);
      return (
        <g>
          {rep([-220, 220], (x) => Rod(x, -210, x, 0, dk(top, 0.25), 16))}
          {Box(-260, -240, 520, 30, top, { rx: 6, grain: "h" })}
          {Shape("M -120 -240 L 120 -240 L 96 -276 L -96 -276 Z", WHITE, { sw: 5 })}
          {rep([[-110, -240, RED], [40, -240, BLUE], [-90, -276, YELLOW], [20, -276, GREEN]] as const, ([x, y, c]) => <path d={y === -240 ? `M ${x} ${y} L ${x + 70} ${y} L ${x + 64} ${y - 14} L ${x + 4} ${y - 14} Z` : `M ${x} ${y + 12} L ${x + 70} ${y + 12} L ${x + 72} ${y} L ${x} ${y} Z`} fill={c} stroke={INK} strokeWidth={2} />)}
          <path d="M -108 -258 L 108 -258 M 0 -240 L 0 -276" stroke={INK} strokeWidth={2} />
          {rep([[-60, RED], [-20, YELLOW], [30, BLUE], [70, GREEN]] as const, ([x, c]) => <g><path d={`M ${x - 8} -256 L ${x - 5} -272 L ${x + 5} -272 L ${x + 8} -256 Z`} fill={c} stroke={INK} strokeWidth={2.5} /><circle cx={x} cy={-276} r={6} fill={c} stroke={INK} strokeWidth={2.5} /></g>)}
          <g transform={`rotate(${(Math.floor(t * 2) % 4) * 90} 170 -258)`}>{Box(158, -270, 24, 24, WHITE, { rx: 4, sw: 3 })}<circle cx={170} cy={-258} r={3} fill={INK} /></g>
          {Box(-210, -250, 60, 10, RED_D, { rx: 2, sw: 3 })}{Box(-206, -258, 60, 10, WHITE, { rx: 2, sw: 3 })}
          {Shape("M 200 -240 L 210 -270 L 250 -270 L 256 -240 Z", ORANGE, { sw: 4 })}
        </g>
      );
    } },
};

