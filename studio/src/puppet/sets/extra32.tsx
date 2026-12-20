/** batch 32 (2026-12-13): the sea — the seabed (coral, kelp, anemones, a sunken bow, treasure, an octopus, a turtle, fish
 *  schools, jellyfish that glow at night), the fairy-tale undersea court of the Dragon King (Thủy cung: coral gate, mother-of-
 *  pearl throne and bed, the night-shining pearl), windows onto the deep (submarine porthole wall, aquarium tunnel) and island
 *  life on the surface (stilt huts over the water, a floating fish-farm house, a coconut-leaf hut, net drying poles, a boat
 *  on trestles, lobster cages, seaweed and pearl farms, a small islet lighthouse, the whale shrine and its bone arch, a squid
 *  boat with lamps). Water is drawn as solid shapes (3D skips translucent fills). Drawn with mat.tsx. */
import React from "react";
import { BAMBOO, DARK, GOLD, INK, METAL, METAL_D, ORANGE, type PropDef, RED, RED_D, STONE, STONE_D, STONE_L, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, L, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rivet, Rod, Shape, Stones, dk, hash, lt, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (cord, branch, rope): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const SAND = "#E6CF98", SAND_D = "#C9AE72", SEA = "#3F86B8", SEA_D = "#2A6390", SEA_L = "#7FC0E0", NACRE = "#EDE6F2";
const CORAL = ["#F0728A", "#F39A4A", "#B86AD0", "#E85A5A", "#F2C04A"] as const;
const FISH = ["#F2A93B", "#4FB0E0", "#F27A5A", "#F2D24A", "#7AD07A", "#C77AE0"] as const;

/** a sand mound along the ground from x0 to x1 */
const Sand = (x0: number, x1: number, hgt = 30, c = SAND) =>
  Shape(`M ${x0} 0 Q ${x0 + (x1 - x0) * 0.2} ${-hgt} ${(x0 + x1) / 2} ${-hgt} Q ${x0 + (x1 - x0) * 0.8} ${-hgt} ${x1} 0 Z`, c, { sw: 5 });
/** a little fish at (x, y), facing right when dir = 1 */
const Fish = (x: number, y: number, k: number, c: string, dir = 1, t = 0, stripes = false) => (
  <g transform={`translate(${x} ${y}) scale(${dir * k} ${k})`}>
    <path d={`M -34 0 L -62 ${-18 + Math.sin(t * 9 + x) * 4} L -56 0 L -62 ${18 + Math.sin(t * 9 + x) * 4} Z`} fill={dk(c, 0.15)} stroke={INK} strokeWidth={4 / k} strokeLinejoin="round" />
    <path d="M -40 0 Q -10 -28 30 -8 Q 42 0 30 8 Q -10 28 -40 0 Z" fill={c} stroke={INK} strokeWidth={4.5 / k} strokeLinejoin="round" />
    {stripes && <path d="M 6 -14 Q 12 0 6 14 M -18 -12 Q -12 0 -18 12" fill="none" stroke={WHITE} strokeWidth={6 / k} strokeLinecap="round" />}
    <path d="M -4 -10 Q 4 -24 -12 -22" fill={dk(c, 0.1)} stroke={INK} strokeWidth={3 / k} />
    <circle cx={20} cy={-4} r={4} fill={INK} />
  </g>
);
/** solid bubbles rising (looping), drawn as small outlined discs */
const Bubbles = (x: number, y: number, t: number, n = 5, rise = 220, k = 1) => (
  <g>{rep(range(n), (i) => {
    const u = ((t * 0.35 + i / n) % 1), r = (6 + (i % 3) * 4) * k;
    return <circle cx={x + Math.sin(t * 2 + i * 1.9) * 10 * k + (i % 2 ? 8 : -6) * k} cy={y - u * rise} r={r} fill="#D8F0FA" stroke={INK} strokeWidth={3} />;
  })}</g>
);
/** a swaying blade (kelp, seagrass): a tapered ribbon rising from (x0, 0) */
const Blade = (x0: number, h: number, w: number, t: number, ph: number, amp: number, c: string, sw = 5) => {
  const n = 8, pts = range(n + 1).map((i) => { const u = i / n; return [x0 + Math.sin(t * 1.3 + ph + u * 2.6) * amp * u + Math.sin(u * 5 + ph) * w * 0.4, -h * u, w * (1 - u * 0.85)] as const; });
  const left = pts.map(([x, y, ww]) => `${(x - ww / 2).toFixed(1)} ${y.toFixed(1)}`), right = pts.map(([x, y, ww]) => `${(x + ww / 2).toFixed(1)} ${y.toFixed(1)}`).reverse();
  const tip = pts[n]!;
  return <path d={`M ${left.join(" L ")} Q ${tip[0]} ${tip[1] - w * 0.6} ${right.join(" L ")} Z`} fill={c} {...s} strokeWidth={sw} />;
};
/** a coral tree of thick rounded branches from (x, y) going up at angle a (deg, 90 = up) */
const coralSegs = (x: number, y: number, len: number, a: number, depth: number, seed: number, out: [number, number, number, number, number][]) => {
  const r = (a * Math.PI) / 180, x1 = x + len * Math.cos(r), y1 = y - len * Math.sin(r);
  out.push([x, y, x1, y1, depth]);
  if (depth <= 0) return;
  const spread = 26 + hash(seed, depth) * 16;
  coralSegs(x1, y1, len * 0.74, a + spread, depth - 1, seed * 3 + 1, out);
  coralSegs(x1, y1, len * 0.7, a - spread * 0.9, depth - 1, seed * 3 + 2, out);
};
const Coral = (x: number, len: number, a: number, depth: number, seed: number, c: string, w0 = 26) => {
  const segs: [number, number, number, number, number][] = [];
  coralSegs(x, 0, len, a, depth, seed, segs);
  const wOf = (d: number) => w0 * (0.45 + 0.55 * (d / depth));
  return (
    <g>
      {rep(segs, ([x0, y0, x1, y1, d]) => <path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={INK} strokeWidth={wOf(d) + 12} strokeLinecap="round" />)}
      {rep(segs, ([x0, y0, x1, y1, d]) => <path d={`M ${x0} ${y0} L ${x1} ${y1}`} stroke={c} strokeWidth={wOf(d)} strokeLinecap="round" />)}
      {rep(segs.filter((g) => g[4] === 0), ([, , x1, y1]) => <circle cx={x1} cy={y1} r={w0 * 0.22} fill={lt(c, 0.5)} />)}
    </g>
  );
};
/** a pearl (a lit white ball) with a soft halo at night */
const Pearl = (x: number, y: number, r: number, night: boolean | undefined, t = 0) => (
  <g>{night && Glow(x, y, r * 5, "#E8F4FF", 0.8 + 0.2 * Math.sin(t * 2))}
    <circle cx={x} cy={y} r={r} fill={night ? "#FFFFFF" : "#F4F0F6"} {...s} strokeWidth={Math.min(6, r * 0.25)} />
    <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#FFFFFF" /></g>
);
/** an opened scallop shell fan centred on (x, y) with n ribs, radius r */
const Scallop = (x: number, y: number, r: number, c: string, n = 9, sw = 6) => {
  const pts = range(n + 1).map((i) => { const a = Math.PI + (i / n) * Math.PI; return [x + r * Math.cos(a), y + r * 0.95 * Math.sin(a)] as const; });
  let d = `M ${x} ${y + r * 0.08} L ${pts[0]![0]} ${pts[0]![1]}`;
  for (let i = 1; i <= n; i++) { const [px, py] = pts[i - 1]!, [qx, qy] = pts[i]!, mx = (px + qx) / 2, my = (py + qy) / 2, ox = mx - x, oy = my - y, ol = Math.hypot(ox, oy) || 1;
    d += ` Q ${mx + (ox / ol) * r * 0.12} ${my + (oy / ol) * r * 0.12} ${qx} ${qy}`; }
  return (
    <g>{Shape(d + " Z", c, { sw })}
      {rep(range(n - 1), (i) => { const a = Math.PI + ((i + 1) / n) * Math.PI; return <path d={`M ${x} ${y} L ${x + r * 0.9 * Math.cos(a)} ${y + r * 0.86 * Math.sin(a)}`} stroke={dk(c, 0.25)} strokeWidth={3} strokeLinecap="round" />; })}
      {Shape(`M ${x - r * 0.22} ${y + r * 0.02} L ${x + r * 0.22} ${y + r * 0.02} L ${x + r * 0.12} ${y + r * 0.22} L ${x - r * 0.12} ${y + r * 0.22} Z`, dk(c, 0.1), { sw: Math.min(sw, 4) })}</g>
  );
};
/** a five-armed starfish */
const Starfish = (x: number, y: number, r: number, c: string, rot = 0) => {
  const d = range(10).map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5 + rot, rr = i % 2 ? r * 0.42 : r; return `${i ? "L" : "M"} ${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a) * 0.55).toFixed(1)}`; }).join(" ") + " Z";
  return <g><path d={d} fill={c} {...s} strokeWidth={4} strokeLinejoin="round" />{rep(range(5), (i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + rot; return <circle cx={x + r * 0.5 * Math.cos(a)} cy={y + r * 0.5 * Math.sin(a) * 0.55} r={3} fill={lt(c, 0.5)} />; })}</g>;
};
/** a spiral cone shell (conch) lying at (x, y) */
const Conch = (x: number, y: number, k: number, c = "#F2C9A0") => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    {Shape("M -40 0 Q -46 -30 -14 -40 L 40 -18 Q 46 -4 30 0 Z", c, { sw: 5 })}
    <path d="M -30 -20 Q -20 -34 -6 -30 M -10 -10 L 26 -10" fill="none" stroke={dk(c, 0.3)} strokeWidth={3} strokeLinecap="round" />
    <path d="M 30 0 Q 20 -8 8 0 Z" fill="#F07A8C" stroke={INK} strokeWidth={3} />
  </g>
);
/** a water surface band from x0 to x1 (solid, with ripples) up to height h */
const Water = (x0: number, x1: number, h: number, t: number, c = SEA) => (
  <g>
    {Box(x0, -h, x1 - x0, h, c, { sw: 5, flat: true })}
    {rep(range(Math.max(1, Math.floor((x1 - x0) / 140))), (i) => { const x = x0 + 50 + i * 140 + Math.sin(t * 1.4 + i) * 12; return <path d={`M ${x} ${-h + 22 + (i % 2) * 18} q 22 -10 44 0`} fill="none" stroke={lt(c, 0.5)} strokeWidth={5} strokeLinecap="round" />; })}
  </g>
);
/** an outlined round float buoy */
const Buoy = (x: number, y: number, r: number, c: string) => <g><circle cx={x} cy={y} r={r} fill={c} {...s} strokeWidth={5} /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.25} fill={lt(c, 0.5)} /></g>;
/** a hanging lamp bulb that glows at night */
const Lamp = (x: number, y: number, night: boolean | undefined, c = "#FFF2B0", r = 18) => (
  <g>{night && Glow(x, y, r * 7, "#FFE89A", 0.9)}<circle cx={x} cy={y} r={r} fill={night ? "#FFFDE0" : c} {...s} strokeWidth={4} /></g>
);
/** thatched (coconut leaf) roof: a triangle of straw with frond hatching */
const ThatchRoof = (x0: number, x1: number, y: number, hgt: number, c = "#C9A45A") => (
  <g>
    {Shape(`M ${x0 - 40} ${y + 10} L ${(x0 + x1) / 2} ${y - hgt} L ${x1 + 40} ${y + 10} Q ${(x0 + x1) / 2} ${y - 16} ${x0 - 40} ${y + 10} Z`, c, { shade: `M ${(x0 + x1) / 2} ${y - hgt} L ${x1 + 40} ${y + 10} Q ${(x0 + x1) / 2 + 60} ${y - 8} ${(x0 + x1) / 2 + 30} ${y - 10} Z` })}
    {rep(range(9), (i) => { const u = (i + 1) / 10, bx = x0 - 40 + (x1 - x0 + 80) * u; return <path d={`M ${(x0 + x1) / 2} ${y - hgt + 10} L ${bx} ${y + 2 - Math.sin(u * Math.PI) * 14}`} stroke={dk(c, 0.3)} strokeWidth={3} />; })}
    {rep(range(12), (i) => { const u = (i + 0.5) / 12, bx = x0 - 40 + (x1 - x0 + 80) * u; return <path d={`M ${bx} ${y + 4 - Math.sin(u * Math.PI) * 14} l ${(i % 2 ? 6 : -6)} 22`} stroke={dk(c, 0.35)} strokeWidth={4} strokeLinecap="round" />; })}
  </g>
);
/** a wooden boat hull side view centred on x, bottom at y, length len, height hh */
const Hull = (x: number, y: number, len: number, hh: number, c: string, stripe = RED) => (
  <g>
    {Shape(`M ${x - len / 2} ${y - hh} L ${x + len / 2} ${y - hh * 1.15} Q ${x + len * 0.42} ${y} ${x + len * 0.28} ${y} L ${x - len * 0.32} ${y} Q ${x - len * 0.46} ${y} ${x - len / 2} ${y - hh} Z`, c,
      { shade: `M ${x - len * 0.4} ${y - hh * 0.3} L ${x + len * 0.38} ${y - hh * 0.3} Q ${x + len * 0.33} ${y} ${x + len * 0.28} ${y} L ${x - len * 0.32} ${y} Z` })}
    <path d={`M ${x - len / 2 + 10} ${y - hh + 18} L ${x + len / 2 - 10} ${y - hh * 1.15 + 18}`} stroke={stripe} strokeWidth={14} />
    <path d={`M ${x - len / 2 + 10} ${y - hh + 18} L ${x + len / 2 - 10} ${y - hh * 1.15 + 18}`} {...thin} strokeWidth={3} transform="translate(0 -8)" />
    {L(`M ${x - len * 0.4} ${y - hh * 0.55} L ${x + len * 0.42} ${y - hh * 0.6}`, 3)}
    <circle cx={x + len * 0.4} cy={y - hh * 0.72} r={hh * 0.1} fill={WHITE} {...s} strokeWidth={4} /><circle cx={x + len * 0.4} cy={y - hh * 0.72} r={hh * 0.04} fill={INK} />
  </g>
);

export const EXTRA32: Record<string, PropDef> = {
  // ── seabed ─────────────────────────────────────────────────────────────────
  "branching-coral-cluster": { d: "cluster of branching staghorn corals in pink, orange and purple on a sand mound, two small fish darting (san hô nhánh dưới đáy biển)", r: "",
    g: { w: 560, h: 470 },
    b: (t, v) => {
      const a = pick(v, CORAL), b = pick(v, CORAL, 1), c = pick(v, CORAL, 2);
      return (
        <g>
          {Coral(-150, 130, 98, 3, 5 + (v ?? 0), b, 24)}
          {Coral(130, 120, 80, 3, 9 + (v ?? 0), c, 22)}
          {Coral(-10, 150, 92, 3, 2 + (v ?? 0), a, 30)}
          {Sand(-270, 270, 46)}
          {rep([[-200, -14, 18], [190, -20, 22], [40, -30, 14]] as const, ([x, y, r], i) => <ellipse cx={x} cy={y} rx={r * 1.3} ry={r} fill={pick(i + (v ?? 0), CORAL, 3)} {...s} strokeWidth={4} />)}
          {Fish(-180 + Math.sin(t * 0.8) * 40, -380, 0.7, pick(v, FISH), 1, t)}
          {Fish(200 + Math.sin(t * 0.8 + 2) * 30, -300, 0.6, pick(v, FISH, 1), -1, t)}
        </g>
      );
    } },
  "brain-coral-sea-fan": { d: "round brain coral boulder with maze grooves in front of a tall purple sea fan, tube sponges at the side (san hô não và quạt biển)", r: "blocking",
    g: { w: 640, h: 620 },
    b: (t, v) => {
      const fan = pick(v, ["#9A5AC8", "#E0607A", "#E88A3A"]), brain = pick(v, ["#E6B85A", "#D9A08A", "#A8C46A"], 1), sw = sway(t, 2);
      return (
        <g>
          <g transform={`rotate(${sw} 60 -40)`}>
            {Shape("M 50 -40 Q -160 -300 -40 -560 Q 100 -620 220 -520 Q 330 -340 70 -40 Z", fan, { shade: "M 70 -40 Q 300 -330 220 -520 Q 260 -340 80 -40 Z" })}
            {rep(range(7), (i) => { const a = -150 + i * 22; return <path d={`M 60 -50 Q ${60 + Math.cos((a * Math.PI) / 180) * 160} ${-240} ${60 + Math.cos((a * Math.PI) / 180) * 230 - 20} ${-300 - Math.abs(Math.sin((a * Math.PI) / 180)) * 220}`} fill="none" stroke={dk(fan, 0.35)} strokeWidth={4} />; })}
            {rep(range(6), (r) => <path d={`M ${-100 + r * 8} ${-170 - r * 62} Q 80 ${-210 - r * 64} ${250 - r * 10} ${-180 - r * 60}`} fill="none" stroke={dk(fan, 0.3)} strokeWidth={2.5} opacity={0.8} />)}
          </g>
          {rep([[230, 170, 34], [280, 120, 30]] as const, ([x, h, w], i) => <g>{Box(x - w / 2, -h, w, h, pick(i + (v ?? 0), ["#F2A93B", "#E8605A", "#7AC0D0"]), { rx: 12, sw: 5 })}<ellipse cx={x} cy={-h} rx={w / 2 - 4} ry={7} fill={INK} /></g>)}
          {Shape("M -300 0 Q -320 -230 -100 -260 Q 80 -270 110 -120 Q 120 0 110 0 Z", brain, { shade: "M -300 0 Q -290 -60 -100 -60 Q 80 -60 110 -40 L 110 0 Z", hi: "M -260 -120 Q -230 -220 -110 -236" })}
          {rep(range(6), (i) => <path d={`M ${-270 + i * 12} ${-40 - i * 34} q 30 -24 60 0 t 60 0 t 60 0 t 60 0 ${i < 4 ? "t 50 0" : ""}`} fill="none" stroke={dk(brain, 0.35)} strokeWidth={5} strokeLinecap="round" />)}
          {Sand(-320, 320, 24)}
        </g>
      );
    } },
  "giant-kelp-forest": { d: "tall giant kelp strands with leaf blades and gas floats, swaying in the current (rừng tảo bẹ)", r: "noblock",
    g: { w: 560, h: 1300 },
    b: (t, v) => {
      const c = pick(v, ["#6E8A2E", "#7A6A2A", "#4F8A4A"]);
      const strands = [[-200, 1180, 0], [-70, 1280, 1.3], [70, 1100, 2.4], [200, 1220, 3.1]] as const;
      return (
        <g>
          {rep(strands, ([x, h, ph], i) => <g>
            {Blade(x, h, 30, t, ph, 70, i % 2 ? dk(c, 0.12) : c, 5)}
            {rep(range(6), (j) => { const u = (j + 1) / 7, cx = x + Math.sin(t * 1.3 + ph + u * 2.6) * 70 * u + Math.sin(u * 5 + ph) * 12, cy = -h * u, d = j % 2 ? 1 : -1;
              return <g><path d={`M ${cx} ${cy} q ${d * 40} ${-10} ${d * 90} ${-70 + Math.sin(t * 2 + j) * 10} q ${-d * 20} ${50} ${-d * 90} ${70} Z`} fill={lt(c, 0.12)} {...s} strokeWidth={4} />
                <circle cx={cx + d * 12} cy={cy - 6} r={11} fill={lt(c, 0.35)} stroke={INK} strokeWidth={3} /></g>; })}
          </g>)}
          {Sand(-280, 280, 30, SAND)}
          {rep([-230, -40, 140], (x) => <ellipse cx={x} cy={-12} rx={36} ry={14} fill={STONE} {...s} strokeWidth={4} />)}
        </g>
      );
    } },
  "anemone-clownfish": { d: "sea anemone with waving pink tentacles on a rock, two orange-and-white clownfish weaving through it (hải quỳ và cá hề)", r: "",
    g: { w: 400, h: 360 },
    b: (t, v) => {
      const c = pick(v, ["#F28AB0", "#B48AE0", "#7FD0C0"]);
      return (
        <g>
          {Shape("M -190 0 Q -200 -110 -110 -130 L 120 -126 Q 200 -100 190 0 Z", STONE_D, { hi: "M -170 -60 Q -160 -110 -110 -120" })}
          {Shape("M -110 -120 Q -120 -170 0 -176 Q 120 -170 110 -120 Z", dk(c, 0.15))}
          {rep(range(15), (i) => { const u = i / 14, x = -110 + u * 220, ph = i * 0.7, h = 90 + Math.sin(u * Math.PI) * 60;
            return Stroke(`M ${x} -150 q ${Math.sin(t * 2 + ph) * 26} ${-h * 0.5} ${Math.sin(t * 2.4 + ph) * 34 + (x * 0.2)} ${-h}`, c, 12, 6); })}
          {rep(range(15), (i) => { const u = i / 14, x = -110 + u * 220, ph = i * 0.7, h = 90 + Math.sin(u * Math.PI) * 60; return <circle cx={x + Math.sin(t * 2.4 + ph) * 34 + x * 0.2} cy={-150 - h} r={8} fill={lt(c, 0.5)} stroke={INK} strokeWidth={3} />; })}
          {Fish(-60 + Math.sin(t * 0.9) * 60, -250 + Math.sin(t * 1.7) * 14, 0.75, "#F27A2A", Math.cos(t * 0.9) > 0 ? 1 : -1, t, true)}
          {Fish(80 + Math.sin(t * 0.9 + 2) * 40, -310, 0.6, "#F27A2A", Math.cos(t * 0.9 + 2) > 0 ? 1 : -1, t, true)}
        </g>
      );
    } },
  "pearl-oyster-bed": { d: "bed of oysters on the seabed, the big one open showing a glowing pearl, smaller shut shells around (bãi trai ngọc)", r: "",
    g: { w: 460, h: 220 },
    b: (t, v, night) => {
      const c = pick(v, ["#9A8A7A", "#7E8C96", "#A08A9A"]), open = 0.85 + 0.15 * Math.sin(t * 0.8);
      return (
        <g>
          {Sand(-230, 230, 30)}
          {rep([[-160, 40], [150, 46], [-80, 30], [200, 26]] as const, ([x, r], i) => <g>{Shape(`M ${x - r} -4 Q ${x - r} ${-r * 1.1} ${x} ${-r * 1.15} Q ${x + r} ${-r * 1.1} ${x + r} -4 Z`, i % 2 ? dk(c, 0.1) : c, { sw: 5 })}
            {rep([0.4, 0.7], (u) => <path d={`M ${x - r * u} -10 Q ${x} ${-r * 1.15 * u - 10} ${x + r * u} -10`} fill="none" stroke={dk(c, 0.35)} strokeWidth={3} />)}</g>)}
          {Shape("M -90 -20 Q -100 60 0 -4 Q 100 60 90 -20 Q 0 -10 -90 -20 Z", c)}
          {Shape("M -90 -20 Q 0 -10 90 -20 Q 70 -40 0 -40 Q -70 -40 -90 -20 Z", NACRE, { sw: 5 })}
          <g transform={`rotate(${-34 * open} -90 -24)`}>{Shape("M -90 -24 Q -96 -130 0 -136 Q 96 -130 90 -24 Q 0 -40 -90 -24 Z", c, { hi: "M -70 -70 Q -60 -116 0 -120" })}
            {rep([0.45, 0.75], (u) => <path d={`M ${-90 * u} -34 Q 0 ${-130 * u - 20} ${90 * u} -34`} fill="none" stroke={dk(c, 0.35)} strokeWidth={3} />)}</g>
          {Pearl(0, -44, 20, night, t)}
          {Bubbles(-40, -70, t, 3, 120, 0.8)}
        </g>
      );
    } },
  "sunken-ship-bow": { d: "bow of a sunken wooden sailing ship stuck nose-up in the sand, broken mast, hull planks torn open, seaweed and a figurehead (mũi tàu đắm)", r: "blocking",
    g: { w: 1100, h: 860 },
    b: (t, v) => {
      const wood = pick(v, ["#6E5A44", "#5E5446", "#7A5E40"]);
      return (
        <g>
          {Rod(-120, -300, -300, -820, dk(wood, 0.1), 40)}
          {Rod(-210, -560, -60, -660, dk(wood, 0.1), 18)}
          <path d="M -300 -820 L -80 -360 M -240 -690 L 100 -380" fill="none" stroke={INK} strokeWidth={4} />
          {Shape("M -500 0 L -480 -260 L 300 -520 Q 460 -560 520 -620 Q 500 -420 400 -200 Q 330 -40 260 0 Z", wood,
            { shade: "M -500 0 L -490 -120 L 380 -260 Q 330 -40 260 0 Z", hi: "M -470 -250 L 300 -505" })}
          {rep(range(5), (i) => <path d={`M ${-490 + i * 6} ${-50 - i * 48} L ${330 + i * 30} ${-130 - i * 92}`} stroke={dk(wood, 0.4)} strokeWidth={4} />)}
          {Shape("M -200 -60 L -110 -230 L 30 -250 L 80 -120 L -20 -40 Z", "#1E2A36", { sw: 6 })}
          {rep([[-180, -70, -120, -180], [60, -130, 0, -220]] as const, ([a, b, c2, d]) => <path d={`M ${a} ${b} L ${c2} ${d}`} stroke={wood} strokeWidth={14} strokeLinecap="round" />)}
          {rep([200, 300], (x) => <circle cx={x} cy={-330 - (x - 200) * 0.5} r={22} fill="#1E2A36" {...s} strokeWidth={6} />)}
          {Shape("M 500 -610 Q 560 -640 580 -600 Q 560 -560 520 -580 Z", GOLD, { sw: 5 })}
          {Blade(-420, 300, 26, t, 0, 30, "#5F8A3A")}{Blade(-360, 220, 22, t, 1.7, 26, "#4F7A34")}{Blade(240, 260, 24, t, 2.6, 30, "#5F8A3A")}
          {Sand(-560, 560, 70)}
          {Fish(-40 + Math.sin(t * 0.7) * 80, -170, 0.6, pick(v, FISH, 2), 1, t)}
        </g>
      );
    } },
  "sunken-chest-bubbles": { d: "barnacled wooden treasure chest half buried in sand, lid ajar spilling gold coins and pearls, bubbles rising (rương báu dưới đáy biển)", r: "",
    g: { w: 400, h: 420 },
    b: (t, v, night) => {
      const c = pick(v, ["#7A5434", "#6A4A3A", "#5E5040"]);
      return (
        <g>
          {night && Glow(0, -190, 220, "#FFD86A", 0.7)}
          {Box(-150, -170, 300, 150, c, { grain: "h", rx: 8 })}
          {rep([-110, 110], (x) => Box(x - 12, -170, 24, 150, METAL_D, { sw: 5, flat: true }))}
          {Box(-26, -150, 52, 46, GOLD, { rx: 6, sw: 5 })}
          {rep(range(10), (i) => <ellipse cx={-120 + i * 26} cy={-176 - (i % 3) * 8} rx={18} ry={9} fill={GOLD} {...s} strokeWidth={3} />)}
          {Pearl(-30, -196, 12, night, t)}{Pearl(60, -190, 9, night, t)}
          <g transform="rotate(-24 -150 -170)">{Shape("M -150 -170 L 150 -170 L 150 -230 Q 0 -290 -150 -230 Z", c, { hi: "M -136 -228 Q 0 -280 136 -228" })}
            {rep([-110, 110], (x) => <path d={`M ${x} -170 L ${x} ${-250 + Math.abs(x) * 0.1}`} stroke={METAL_D} strokeWidth={20} />)}</g>
          {rep([[-140, -40], [130, -120], [-60, -60]] as const, ([x, y]) => <path d={`M ${x - 12} ${y} l 6 -14 l 12 0 l 6 14 Z`} fill={STONE_L} stroke={INK} strokeWidth={3} />)}
          {Sand(-200, 200, 60)}
          {Bubbles(60, -260, t, 6, 150)}
        </g>
      );
    } },
  "anchor-chain-seabed": { d: "big rusty ship anchor stuck in the seabed sand with its chain curling away, a starfish on the stock (mỏ neo dưới đáy biển)", r: "",
    g: { w: 440, h: 600 },
    b: (_t, v) => {
      const c = pick(v, ["#7A6A5E", "#6A707A", "#8A5A3E"]);
      return (
        <g transform="rotate(-12 0 0)">
          {Shape("M -16 -60 L -16 -500 L 16 -500 L 16 -60 Z", c, { hi: "M -6 -480 L -6 -100" })}
          {Box(-120, -470, 240, 30, c, { rx: 10, sw: 6 })}
          <circle cx={0} cy={-530} r={30} fill="none" stroke={INK} strokeWidth={26} /><circle cx={0} cy={-530} r={30} fill="none" stroke={c} strokeWidth={14} />
          {Shape("M -200 -170 Q -180 -40 0 -40 Q 180 -40 200 -170 L 240 -200 L 214 -110 Q 170 10 0 10 Q -170 10 -214 -110 L -240 -200 Z", c, { hi: "M -180 -110 Q -120 -30 0 -30" })}
          {Starfish(-60, -456, 38, pick(v, ["#F27A3A", "#E85A7A", "#F2C04A"]), 0.3)}
          {rep(range(7), (i) => { const a = (i / 7) * 3.2; return <ellipse cx={30 + i * 28 + Math.sin(a) * 10} cy={-520 + i * 6 + i * i * 9} rx={16} ry={10} fill="none" stroke={INK} strokeWidth={13} transform={`rotate(${i * 20} ${30 + i * 28} ${-520 + i * 9 + i * i * 9})`} />; })}
          {rep(range(7), (i) => { const a = (i / 7) * 3.2; return <ellipse cx={30 + i * 28 + Math.sin(a) * 10} cy={-520 + i * 6 + i * i * 9} rx={16} ry={10} fill="none" stroke={dk(c, 0.1)} strokeWidth={6} transform={`rotate(${i * 20} ${30 + i * 28} ${-520 + i * 9 + i * i * 9})`} />; })}
          <g transform="rotate(12 0 0)">{Sand(-220, 220, 50)}</g>
        </g>
      );
    } },
  "octopus-on-rock": { d: "red octopus sprawled on a rock, curling tentacles with suckers, big eyes, a little ink puff (bạch tuộc trên đá)", r: "",
    g: { w: 560, h: 480 },
    b: (t, v) => {
      const c = pick(v, ["#D8503E", "#B85AA0", "#E8803E"]);
      return (
        <g>
          {Shape("M -230 0 Q -250 -140 -120 -180 Q 60 -230 200 -150 Q 260 -80 240 0 Z", STONE, { shade: "M -230 0 Q -230 -50 -100 -60 Q 100 -70 240 -40 L 240 0 Z", hi: "M -200 -100 Q -170 -160 -110 -170" })}
          {rep(range(8), (i) => { const d = i < 4 ? -1 : 1, k = i % 4, ph = i * 0.9, x0 = d * (20 + k * 14), y0 = -240;
            const x1 = d * (90 + k * 50), y1 = -180 + k * 20, x2 = d * (150 + k * 50) + Math.sin(t * 1.6 + ph) * 20, y2 = -120 + k * 30 + Math.cos(t * 1.3 + ph) * 14;
            return <g>{Stroke(`M ${x0} ${y0} Q ${x1} ${y1 - 80} ${x1} ${y1} T ${x2} ${y2}`, k % 2 ? dk(c, 0.1) : c, 26 - k * 2, 10)}
              <path d={`M ${x2} ${y2} q ${d * 26} ${-10} ${d * 14} ${-36} q ${-d * 14} ${-4} ${-d * 8} 12`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
              <path d={`M ${x2} ${y2} q ${d * 26} ${-10} ${d * 14} ${-36} q ${-d * 14} ${-4} ${-d * 8} 12`} fill="none" stroke={c} strokeWidth={7} strokeLinecap="round" />
              {rep([0.35, 0.6, 0.85], (u) => <circle cx={x0 + (x2 - x0) * u} cy={y0 + (y2 - y0) * u + 8} r={4} fill={lt(c, 0.6)} />)}</g>; })}
          {Shape("M -90 -240 Q -110 -420 0 -430 Q 110 -420 90 -240 Q 0 -210 -90 -240 Z", c, { hi: "M -66 -340 Q -60 -400 -10 -410" })}
          {rep([-40, 40], (x) => <g><ellipse cx={x} cy={-280} rx={26} ry={30} fill={WHITE} {...s} strokeWidth={5} /><circle cx={x + Math.sin(t) * 6} cy={-276} r={12} fill={INK} /></g>)}
          <path d="M -20 -238 Q 0 -226 20 -238" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
          {rep(range(3), (i) => <circle cx={150 + i * 30 + ((t * 20) % 30)} cy={-360 - i * 20} r={18 - i * 4} fill="#3A3450" stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "swimming-sea-turtle": { d: "green sea turtle gliding over the seabed, flippers stroking, its shadow on the sand (rùa biển bơi)", r: "noblock",
    g: { w: 620, h: 640 },
    b: (t, v) => {
      const sh = pick(v, ["#6A8A4A", "#8A7A44", "#5A8A7A"]), skin = pick(v, ["#A8B86A", "#C2B07A", "#9ACAAA"]), st = Math.sin(t * 2.2) * 18, bob = Math.sin(t * 1.1) * 14;
      return (
        <g>
          <ellipse cx={0} cy={-10} rx={200} ry={20} fill={SAND_D} opacity={0.65} />
          <g transform={`translate(0 ${-380 + bob}) rotate(-6)`}>
            <g transform={`rotate(${-20 + st} -60 -20)`}>{Shape("M -60 -20 Q -110 -170 -220 -190 Q -160 -90 -100 10 Z", skin, { sw: 6 })}</g>
            <g transform={`rotate(${20 - st} -60 40)`}>{Shape("M -60 30 Q -110 140 -210 170 Q -150 70 -100 10 Z", dk(skin, 0.15), { sw: 6 })}</g>
            {rep([-1, 1], (d) => <g transform={`rotate(${d * st * 0.5} 160 ${d * 30})`}>{Shape(`M 150 ${d * 30} Q 220 ${d * 80} 230 ${d * 110} Q 180 ${d * 100} 130 ${d * 40} Z`, skin, { sw: 5 })}</g>)}
            {Shape("M -190 0 Q -130 -10 -120 -30 L 170 -30 Q 200 0 170 30 L -120 30 Q -130 10 -190 0 Z", skin, { sw: 6 })}
            {Shape("M 140 -40 Q 0 -130 -170 -40 Q -200 0 -170 40 Q 0 100 140 40 Q 170 0 140 -40 Z", sh, { hi: "M -130 -50 Q -20 -100 100 -60" })}
            {rep([[-80, -10], [10, -20], [90, -10], [-30, 40], [60, 40]] as const, ([x, y]) => <path d={`M ${x - 30} ${y} L ${x - 14} ${y - 26} L ${x + 18} ${y - 26} L ${x + 32} ${y} L ${x + 18} ${y + 24} L ${x - 14} ${y + 24} Z`} fill={lt(sh, 0.15)} stroke={dk(sh, 0.4)} strokeWidth={4} />)}
            {Shape("M -170 -16 Q -260 -50 -290 -10 Q -280 30 -180 20 Z", skin, { sw: 6 })}
            <circle cx={-250} cy={-16} r={7} fill={INK} />
          </g>
        </g>
      );
    } },
  "fish-school-swirl": { d: "a big school of silver and blue fish swirling in a ring in open water (đàn cá xoáy tròn)", r: "noblock",
    g: { w: 760, h: 860 },
    b: (t, v) => {
      const c = pick(v, ["#9AB8D0", "#F2C04A", "#7AC0B0"]);
      return (
        <g>
          {rep(range(40), (i) => {
            const ring = i % 3, a = t * 0.5 + (i / 40) * Math.PI * 2 + ring * 0.6, rx = 190 + ring * 75, ry = 220 + ring * 70;
            const x = Math.cos(a) * rx, y = -440 + Math.sin(a) * ry, dir = Math.sin(a) > 0 ? 1 : -1;
            return Fish(x, y, 0.85 + 0.15 * ((i * 7) % 3), i % 5 === 0 ? dk(c, 0.2) : c, -dir, t);
          })}
        </g>
      );
    } },
  "glowing-jellyfish-group": { d: "a drift of jellyfish with domed bells and trailing tentacles, pulsing; they glow pink and blue at night (đàn sứa phát sáng)", r: "noblock",
    g: { w: 560, h: 980 },
    b: (t, v, night) => {
      const cols = [pick(v, ["#F2A0D0", "#A0C8F2", "#C8A0F2"]), pick(v, ["#A0E0F2", "#F2B0A0", "#A0F2C8"], 1), pick(v, ["#E0A0F2", "#F2E0A0", "#A0B8F2"], 2)];
      const jel = [[-150, -720, 1, 0], [120, -820, 0.8, 1.6], [20, -480, 0.9, 3], [-190, -330, 0.6, 4.4], [190, -360, 0.65, 5.2]] as const;
      return (
        <g>
          {rep(jel, ([x, y, k, ph], i) => {
            const c = cols[i % 3]!, p = 1 + 0.1 * Math.sin(t * 3 + ph), yy = y - Math.sin(t * 1.5 + ph) * 24;
            return (
              <g transform={`translate(${x} ${yy}) scale(${k})`}>
                {night && Glow(0, 0, 170, c, 0.9)}
                {rep(range(5), (j) => { const xx = -44 + j * 22; return <path d={`M ${xx} 10 q ${Math.sin(t * 2 + j + ph) * 22} 60 0 120 t ${Math.sin(t * 2.3 + j) * 14} 110`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />; })}
                {rep(range(5), (j) => { const xx = -44 + j * 22; return <path d={`M ${xx} 10 q ${Math.sin(t * 2 + j + ph) * 22} 60 0 120 t ${Math.sin(t * 2.3 + j) * 14} 110`} fill="none" stroke={night ? lt(c, 0.5) : c} strokeWidth={4} strokeLinecap="round" />; })}
                <g transform={`scale(${p} ${2 - p})`}>
                  {Shape("M -70 10 Q -80 -90 0 -96 Q 80 -90 70 10 Q 52 0 35 12 Q 18 0 0 12 Q -18 0 -35 12 Q -52 0 -70 10 Z", night ? lt(c, 0.35) : c, { hi: "M -50 -30 Q -44 -76 -4 -80" })}
                  <path d="M -30 -10 Q 0 -50 30 -10" fill="none" stroke={dk(c, 0.3)} strokeWidth={4} />
                </g>
              </g>
            );
          })}
        </g>
      );
    } },
  "seahorse-seagrass": { d: "a yellow seahorse with its tail curled round a blade of seagrass in a seagrass patch (cá ngựa trong thảm cỏ biển)", r: "",
    g: { w: 340, h: 560 },
    b: (t, v) => {
      const c = pick(v, ["#F2C04A", "#F28A5A", "#C08AE0"]), bob = Math.sin(t * 1.3) * 10;
      return (
        <g>
          {rep([[-130, 380, 0], [-70, 470, 1], [10, 520, 2], [70, 420, 3], [130, 340, 4], [-20, 300, 5]] as const, ([x, h, ph]) => Blade(x, h, 22, t, ph, 26, ph % 2 ? "#4F8F45" : "#6AA84A", 4))}
          <g transform={`translate(30 ${-330 + bob})`}>
            {Stroke("M 10 80 Q 40 140 0 170 Q -30 170 -20 140 Q -6 130 4 146", c, 14, 8)}
            {Shape("M -20 -110 Q 30 -130 40 -80 Q 60 -20 30 40 Q 20 80 10 90 Q -20 40 -30 -10 Q -40 -70 -20 -110 Z", c, { hi: "M 16 -90 Q 40 -60 36 -20" })}
            {rep(range(6), (i) => <path d={`M ${-6 + i * 3} ${-60 + i * 24} q 18 -2 30 0`} fill="none" stroke={dk(c, 0.3)} strokeWidth={3} />)}
            {Shape("M -20 -110 Q -60 -120 -90 -100 L -90 -84 Q -50 -90 -22 -80 Z", c, { sw: 5 })}
            {Shape(`M 30 -40 Q ${60 + Math.sin(t * 8) * 6} -30 40 0 Z`, lt(c, 0.3), { sw: 4 })}
            <circle cx={-12} cy={-100} r={6} fill={INK} />
            <path d="M -10 -122 l -6 -18 l 12 6 l 6 -16 l 8 20" fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
          {Sand(-170, 170, 26)}
        </g>
      );
    } },
  "starfish-shell-sand-patch": { d: "patch of sand strewn with starfish, scallop shells, a conch and pebbles (bãi cát với sao biển và vỏ sò)", r: "noblock",
    g: { w: 560, h: 110 },
    b: (_t, v) => (
      <g>
        {Sand(-280, 280, 40)}
        {Starfish(-190, -24, 44, pick(v, ["#F27A3A", "#E85A7A", "#F2C04A"]), 0.2)}
        {Starfish(150, -20, 34, pick(v, ["#E85A7A", "#F2C04A", "#F27A3A"], 1), 1.1)}
        {Scallop(-60, -10, 40, pick(v, ["#F2B8A0", "#F2D8B0", "#E8A0B8"]), 9, 5)}
        {Scallop(240, -8, 28, "#F4E4C8", 7, 4)}
        {Conch(50, -6, 0.9)}
        {rep([[-110, -8, 12], [100, -10, 9], [-250, -6, 8], [220, -36, 7]] as const, ([x, y, r]) => <ellipse cx={x} cy={y} rx={r * 1.4} ry={r} fill={STONE_L} stroke={INK} strokeWidth={3} />)}
      </g>
    ) },
  "reef-rock-arch-coral": { d: "an underwater rock arch overgrown with corals and sea fans, a gap big enough to swim through (vòm đá san hô dưới biển)", r: "blocking",
    g: { w: 980, h: 820 },
    b: (t, v) => {
      const rock = pick(v, ["#6E7A86", "#7A6E66", "#5E7068"]);
      return (
        <g>
          {Shape("M -480 0 Q -500 -380 -360 -620 Q -200 -800 40 -790 Q 300 -780 420 -600 Q 500 -400 480 0 L 270 0 Q 280 -300 160 -420 Q 20 -500 -120 -440 Q -260 -340 -260 0 Z", rock,
            { shade: "M 270 0 Q 280 -300 160 -420 Q 260 -320 300 -80 L 300 0 Z", hi: "M -430 -300 Q -380 -560 -200 -700" })}
          {rep([[-380, -300], [-330, -520], [260, -640], [380, -260], [-60, -720], [140, -700]] as const, ([x, y], i) => <path d={`M ${x - 40} ${y} q 40 -30 80 6`} fill="none" stroke={dk(rock, 0.35)} strokeWidth={5} strokeLinecap="round" />)}
          <g transform="translate(-160 -760)">{Coral(0, 70, 96, 2, 3, pick(v, CORAL), 18)}</g>
          <g transform="translate(250 -720)">{Coral(0, 60, 80, 2, 7, pick(v, CORAL, 1), 16)}</g>
          {rep([[-430, -60], [430, -80]] as const, ([x, y], i) => <g transform={`translate(${x} ${y})`}>{Coral(0, 70, i ? 110 : 70, 2, i + 4, pick(v, CORAL, 2 + i), 18)}</g>)}
          {Sand(-500, 500, 36)}
          {Fish(0 + Math.sin(t * 0.6) * 160, -260, 0.7, pick(v, FISH, 3), Math.cos(t * 0.6) > 0 ? 1 : -1, t)}
        </g>
      );
    } },
  // ── the Dragon King's undersea court (Thủy cung) ─────────────────────────────
  "dragon-king-coral-gate": { d: "gate of the Dragon King's undersea palace (Thủy cung Long Vương): twin red coral pillars, a curved jade roof with dragon ridge, a sign board and a great pearl on top", r: "blocking bg_furniture",
    g: { w: 1200, h: 1180 },
    b: (t, v, night) => {
      const roof = pick(v, ["#2FA38A", "#3A7AC0", "#5AA0A0"]), pil = pick(v, ["#D8403E", "#E8605A", "#C83A6A"], 1);
      return (
        <g>
          {night && Glow(0, -1080, 260, "#E8F4FF", 0.6)}
          {rep([-1, 1], (d) => <g>
            {Shape(`M ${d * 400 - 60} 0 Q ${d * 400 - 74} -400 ${d * 400 - 50} -820 L ${d * 400 + 50} -820 Q ${d * 400 + 76} -400 ${d * 400 + 60} 0 Z`, pil, { hi: `M ${d * 400 - 38} -100 Q ${d * 400 - 50} -400 ${d * 400 - 32} -790` })}
            {rep(range(6), (i) => <g transform={`translate(${d * 400 + (i % 2 ? 50 : -50)} ${-130 - i * 120})`}>{Coral(0, 40, i % 2 ? 40 : 140, 1, i + (d > 0 ? 9 : 2), lt(pil, 0.15), 14)}</g>)}
            {rep(range(5), (i) => <circle cx={d * 400 + Math.sin(i * 2.2) * 30} cy={-80 - i * 150} r={12} fill={lt(pil, 0.5)} stroke={INK} strokeWidth={3} />)}
            {Box(d * 400 - 90, -60, 180, 60, STONE_L, { rx: 8, sw: 6 })}
          </g>)}
          {Box(-460, -870, 920, 60, dk(pil, 0.2), { rx: 6 })}
          {Shape("M -600 -840 Q -520 -870 -480 -900 L -380 -1010 L 380 -1010 L 480 -900 Q 520 -870 600 -840 Q 520 -900 470 -900 L -470 -900 Q -520 -900 -600 -840 Z", roof)}
          {Shape("M -560 -880 Q -500 -900 -460 -920 L -360 -1020 L 360 -1020 L 460 -920 Q 500 -900 560 -880 L 470 -900 L -470 -900 Z", roof, { shade: "M -470 -900 L 470 -900 L 460 -920 L -460 -920 Z" })}
          {rep(range(11), (i) => <path d={`M ${-420 + i * 84} -902 L ${-330 + i * 66} -1016`} stroke={dk(roof, 0.35)} strokeWidth={4} />)}
          {Box(-380, -1046, 760, 30, GOLD, { rx: 10, sw: 6 })}
          {rep([-1, 1], (d) => <g transform={`translate(${d * 330} -1046) scale(${-d} 1)`}>{Shape("M 0 0 Q 30 -60 90 -50 Q 120 -80 100 -110 Q 60 -100 50 -70 Q 10 -70 -20 0 Z", GOLD, { sw: 5 })}<circle cx={80} cy={-70} r={5} fill={INK} /></g>)}
          {rep([-1, 1], (d) => <path d={`M ${d * 600} -840 q ${d * 30} -20 ${d * 10} -60`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
          <g transform={`translate(0 ${Math.sin(t * 1.2) * 6})`}>{Shape("M -50 -1040 Q 0 -1010 50 -1040 L 30 -1050 L -30 -1050 Z", GOLD, { sw: 5 })}{Pearl(0, -1090, 42, night, t)}</g>
          {Box(-170, -800, 340, 110, "#1E3A5A", { rx: 8 })}
          <rect x={-156} y={-786} width={312} height={82} rx={4} fill="none" stroke={GOLD} strokeWidth={5} />
          <text x={0} y={-730} textAnchor="middle" fontSize={56} fontWeight={900} fontFamily="serif" fill={GOLD}>THỦY CUNG</text>
          {Bubbles(-200, -500, t, 4, 300)}{Bubbles(230, -300, t + 1.3, 4, 260)}
        </g>
      );
    } },
  "mother-of-pearl-throne": { d: "the Dragon King's throne: a giant fan shell back of shimmering mother-of-pearl, coral arms, a sea-blue cushion, pearls along the rim (ngai vàng xà cừ thủy cung)", r: "seat seat_front chair blocking",
    g: { w: 600, h: 820, seat: 260 },
    b: (t, v, night) => {
      const c = pick(v, [NACRE, "#F4DCE4", "#DCEAF0"]), cush = pick(v, ["#2F6FA8", "#2FA38A", "#8A3A7A"], 1), co = pick(v, CORAL, 2);
      return (
        <g>
          {night && Glow(0, -560, 320, "#D8E8FF", 0.5)}
          {Scallop(0, -230, 290, c, 11, 7)}
          {rep(range(11), (i) => { const a = Math.PI + ((i + 0.5) / 11) * Math.PI; return <circle cx={292 * Math.cos(a)} cy={-230 + 284 * Math.sin(a)} r={11} fill="#FFFFFF" stroke={INK} strokeWidth={3} />; })}
          {rep([[-120, -380, "#F0D0F0"], [60, -420, "#D0F0F0"], [-30, -300, "#F0F0D0"], [130, -320, "#F0D8E0"]] as const, ([x, y, cc]) => <path d={`M ${x} ${y} q 30 -20 60 0 q -30 24 -60 0 Z`} fill={cc} opacity={0.85} />)}
          {Pearl(0, -548, 26, night, t)}
          {Box(-220, -150, 440, 150, dk(c, 0.18), { rx: 14 })}
          {rep([-1, 1], (d) => <g transform={`translate(${d * 250} 0)`}>{Coral(0, 120, 90 + d * 10, 2, d > 0 ? 3 : 8, co, 22)}</g>)}
          {Box(-240, -280, 480, 50, cush, { rx: 24 })}
          {Box(-220, -240, 440, 100, lt(c, 0.1), { rx: 10, sw: 6 })}
          {rep([-140, 0, 140], (x) => <path d={`M ${x - 40} -190 q 40 -30 80 0 q -40 30 -80 0 Z`} fill={dk(c, 0.1)} stroke={INK} strokeWidth={3} />)}
          {Box(-280, -30, 560, 30, GOLD, { rx: 8, sw: 6 })}
        </g>
      );
    } },
  "pearl-shell-bed": { d: "an open giant clamshell bed in the undersea palace, the lower shell padded with a sea-green mattress and a pearl pillow, the upper shell arched over like a canopy (giường vỏ trai thủy cung)", r: "seat pillow_left blocking",
    g: { w: 880, h: 640, seat: 190 },
    b: (t, v, night) => {
      const c = pick(v, ["#E8D8F0", "#F4DCD0", "#D8E8F0"]), bed = pick(v, ["#5AB8A0", "#7A9AE0", "#E08AB0"], 1), open = Math.sin(t * 0.5) * 2;
      const ribs = 9, top = range(ribs + 1).map((i) => { const a = Math.PI + (i / ribs) * Math.PI; return [400 * Math.cos(a), -190 + 420 * Math.sin(a)] as const; });
      return (
        <g>
          <g transform={`rotate(${open} -400 -190)`}>
            {Shape(`M -400 -190 ${top.map(([x, y], i) => i ? `Q ${(top[i - 1]![0] + x) / 2 * 1.05} ${((top[i - 1]![1] + 190 + y + 190) / 2) * 1.05 - 190} ${x} ${y}` : "").join(" ")} L 380 -190 Q 0 -230 -400 -190 Z`, c, { hi: "M -340 -300 Q -280 -520 -60 -580" })}
            {rep(range(ribs - 1), (i) => { const a = Math.PI + ((i + 1) / ribs) * Math.PI; return <path d={`M 0 -200 L ${380 * Math.cos(a)} ${-190 + 400 * Math.sin(a)}`} stroke={dk(c, 0.22)} strokeWidth={4} />; })}
            {Shape("M -60 -200 Q 0 -260 60 -200 Z", dk(c, 0.1), { sw: 5 })}
          </g>
          {Shape("M -420 -190 Q -400 -20 0 0 Q 400 -20 420 -190 Q 0 -150 -420 -190 Z", c, { shade: "M -380 -90 Q 0 -10 380 -90 Q 300 -10 0 0 Q -300 -10 -380 -90 Z" })}
          {Box(-370, -220, 740, 50, bed, { rx: 24 })}
          {rep(range(6), (i) => <circle cx={-300 + i * 120} cy={-176} r={8} fill={lt(bed, 0.5)} stroke={INK} strokeWidth={3} />)}
          {Shape("M -350 -220 Q -360 -280 -270 -280 Q -180 -276 -190 -220 Z", lt(c, 0.3), { sw: 6 })}
          {Pearl(-270, -250, 14, night, t)}
          {rep(range(7), (i) => <circle cx={-360 + i * 120} cy={-120 + Math.abs(i - 3) * -6} r={10} fill="#FFFFFF" stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "night-shining-pearl-stand": { d: "the night-shining pearl (dạ minh châu) on a coral-carved pedestal, a jade bowl holding a huge glowing pearl", r: "",
    g: { w: 280, h: 560 },
    b: (t, v, night) => {
      const co = pick(v, CORAL), jade = pick(v, ["#4FB89A", "#5A9AD0", "#D8B04A"], 1);
      return (
        <g>
          {Box(-110, -50, 220, 50, STONE_L, { rx: 8 })}
          {Coral(-30, 150, 96, 2, 4, co, 30)}{Coral(30, 140, 84, 2, 6, dk(co, 0.1), 26)}
          {Box(-50, -380, 100, 300, co, { rx: 16 })}
          {rep(range(4), (i) => <circle cx={(i % 2 ? 20 : -18)} cy={-120 - i * 66} r={10} fill={lt(co, 0.45)} stroke={INK} strokeWidth={3} />)}
          {Shape("M -110 -400 Q -100 -350 0 -340 Q 100 -350 110 -400 Z", jade, { hi: "M -90 -392 Q -40 -360 30 -360" })}
          <g transform={`translate(0 ${Math.sin(t * 1.4) * 4})`}>{Pearl(0, -460, 62, true, t)}{!night && Glint(-24, -476, 0.8)}</g>
          {night && Glow(0, -460, 300, "#FFF8D8", 0.7)}
        </g>
      );
    } },
  // ── windows onto the deep ──────────────────────────────────────────────────
  "diver-helmet-relic": { d: "old brass deep-sea diving helmet lying on the sand, three round glass ports, barnacles, a crab peeking from it (mũ thợ lặn cổ)", r: "",
    g: { w: 300, h: 300 },
    b: (t, v) => {
      const c = pick(v, ["#C8963A", "#A88A5A", "#B87A4A"]);
      return (
        <g>
          {Shape("M -130 -40 Q -140 -280 0 -280 Q 140 -280 130 -40 Z", c, { hi: "M -100 -100 Q -110 -250 -10 -262", shade: "M 60 -60 Q 120 -100 120 -220 Q 136 -100 130 -40 Z" })}
          {Box(-150, -60, 300, 46, dk(c, 0.15), { rx: 12 })}
          {rep(range(7), (i) => <circle cx={-130 + i * 43} cy={-37} r={6} fill={lt(c, 0.3)} stroke={INK} strokeWidth={3} />)}
          <circle cx={0} cy={-170} r={64} fill={dk(c, 0.1)} {...s} />
          <circle cx={0} cy={-170} r={46} fill="#1E2E3E" {...s} strokeWidth={5} />
          <path d="M -46 -170 L 46 -170" stroke={dk(c, 0.1)} strokeWidth={8} />
          <path d="M 0 -216 L 0 -124" stroke={dk(c, 0.1)} strokeWidth={8} />
          {rep([-1, 1], (d) => <g><circle cx={d * 108} cy={-150} r={24} fill={dk(c, 0.1)} {...s} strokeWidth={5} /><circle cx={d * 108} cy={-150} r={14} fill="#1E2E3E" /></g>)}
          {Glint(-26, -186, 0.6)}
          {rep([[-90, -240], [80, -250], [110, -90]] as const, ([x, y]) => <path d={`M ${x - 10} ${y} l 5 -12 l 10 0 l 5 12 Z`} fill={STONE_L} stroke={INK} strokeWidth={3} />)}
          <g transform={`translate(${150 + Math.sin(t) * 6} -14)`}>{Shape("M -36 0 Q -36 -40 0 -40 Q 36 -40 36 0 Z", "#E8603A", { sw: 5 })}{rep([-12, 12], (x) => <g><path d={`M ${x} -40 L ${x} -58`} stroke={INK} strokeWidth={4} /><circle cx={x} cy={-60} r={6} fill={INK} /></g>)}</g>
          {Sand(-170, 170, 22)}
        </g>
      );
    } },
  "submarine-porthole-wall": { d: "riveted steel wall inside a submarine with a big round porthole: fish and a jellyfish drift past in the blue outside; lit by a caged lamp (cửa sổ tàu ngầm)", r: "noblock",
    g: { w: 760, h: 860 },
    b: (t, v, night) => {
      const wall = pick(v, ["#6E7A82", "#7A7466", "#5E6A78"]), sea = night ? "#123A5A" : pick(v, ["#2F7AB0", "#2A8AA0", "#3A6AB0"], 1);
      return (
        <g>
          {Box(-380, -860, 760, 860, wall, { sw: 7 })}
          {rep([-660, -190], (y) => <path d={`M -380 ${y} L 380 ${y}`} stroke={dk(wall, 0.3)} strokeWidth={6} />)}
          {rep(range(9), (i) => <g>{Rivet(-350 + i * 87, -680)}{Rivet(-350 + i * 87, -170)}</g>)}
          <circle cx={0} cy={-430} r={230} fill={METAL} {...s} strokeWidth={8} />
          <circle cx={0} cy={-430} r={176} fill={sea} {...s} strokeWidth={7} />
          {rep(range(12), (i) => { const a = (i / 12) * Math.PI * 2; return Rivet(Math.cos(a) * 204, -430 + Math.sin(a) * 204, 9); })}
          {Fish(-140 + ((t * 60) % 300), -470, 0.8, pick(v, FISH), 1, t)}
          {Fish(110 - ((t * 40) % 240), -360, 0.6, pick(v, FISH, 2), -1, t)}
          <g transform={`translate(${60} ${-520 + Math.sin(t * 1.4) * 12}) scale(0.5)`}>
            {Shape("M -70 10 Q -80 -90 0 -96 Q 80 -90 70 10 Q 0 0 -70 10 Z", night ? "#FFB8E8" : "#F2B0D8")}
            {rep(range(4), (j) => <path d={`M ${-40 + j * 26} 10 q ${Math.sin(t * 2 + j) * 16} 50 0 100`} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
          </g>
          <path d="M -110 -560 Q -50 -600 10 -590 L -10 -560 Q -60 -560 -100 -530 Z" fill="#FFFFFF" opacity={0.5} />
          {Box(-30, -880 + 40, 60, 30, METAL_D, { sw: 5 })}
          <g>{night && Glow(280, -760, 140, "#FFD98A", 1)}{Box(250, -800, 60, 70, "#FFE9A0", { rx: 20, sw: 5 })}{rep([265, 280, 295], (x) => <path d={`M ${x} -800 L ${x} -730`} stroke={INK} strokeWidth={4} />)}</g>
          {rep([-300, -240], (x) => Rod(x, -860, x, 0, METAL_D, 18))}
          {Box(-380, -60, 760, 60, dk(wall, 0.25), { sw: 6 })}
        </g>
      );
    } },
  "aquarium-glass-tunnel": { d: "walk-through aquarium tunnel: an arched glass tube with blue water all round, a shark, a ray and fish swimming over the visitors' heads (đường hầm thủy cung)", r: "noblock bg_furniture",
    g: { w: 1300, h: 960 },
    b: (t, v, night) => {
      const sea = pick(v, ["#2F7AB0", "#2A8AA0", "#3A6AB0"]);
      return (
        <g>
          {Box(-650, -960, 1300, 960, dk(sea, 0.2), { sw: 6, flat: true })}
          <path d="M -560 0 L -560 -480 Q -560 -880 0 -880 Q 560 -880 560 -480 L 560 0 Z" fill={sea} {...s} strokeWidth={8} />
          <path d="M -500 0 L -500 -480 Q -500 -820 0 -820 Q 500 -820 500 -480 L 500 0" fill="none" stroke={METAL_D} strokeWidth={10} />
          {rep([-0.6, -0.2, 0.2, 0.6], (u) => { const x = u * 560; return <path d={`M ${x} ${-480 - Math.sqrt(Math.max(0, 1 - u * u)) * 400} L ${x * 0.9} ${-480 - Math.sqrt(Math.max(0, 1 - u * u)) * 340}`} stroke={METAL_D} strokeWidth={8} />; })}
          <g transform={`translate(${-400 + ((t * 80) % 800)} -680)`}>
            {Shape("M -170 0 Q -60 -60 110 -16 Q 150 0 110 16 Q -60 50 -170 0 Z", "#8A9AA8", { shade: "M -150 6 Q -40 40 110 16 Q -40 20 -150 6 Z" })}
            {Shape("M -10 -36 L 30 -100 L 40 -30 Z", "#8A9AA8", { sw: 5 })}
            {Shape("M -160 0 L -220 -50 L -200 0 L -220 40 Z", "#8A9AA8", { sw: 5 })}
            <circle cx={90} cy={-6} r={5} fill={INK} /><path d="M 60 -4 l 0 14 M 50 -4 l 0 14" stroke={INK} strokeWidth={3} />
          </g>
          <g transform={`translate(${300 - ((t * 50) % 600)} ${-440 + Math.sin(t) * 20})`}>
            {Shape(`M 0 -20 Q 90 ${-80 + Math.sin(t * 3) * 20} 150 -10 Q 60 10 0 30 Q -60 10 -150 -10 Q -90 ${-80 + Math.sin(t * 3) * 20} 0 -20 Z`, "#4A5A6A", { sw: 6 })}
            <path d="M 0 30 Q 20 80 -10 130" fill="none" stroke={INK} strokeWidth={6} />
          </g>
          {Fish(-260 + Math.sin(t * 0.7) * 60, -300, 0.8, pick(v, FISH), 1, t)}
          {Fish(260, -260 + Math.sin(t) * 20, 0.7, pick(v, FISH, 1), -1, t)}
          {Fish(320, -560, 0.6, pick(v, FISH, 2), -1, t)}
          {Coral(-470, 110, 80, 2, 3, pick(v, CORAL), 20)}{Coral(460, 100, 100, 2, 5, pick(v, CORAL, 1), 20)}
          {Box(-500, -30, 1000, 30, night ? "#4A5A7A" : STONE_L, { sw: 6 })}
          {rep(range(6), (i) => <circle cx={-450 + i * 180} cy={-15} r={7} fill={night ? "#9AE6FF" : "#E8E8E0"} stroke={INK} strokeWidth={3} />)}
          {Glint(-420, -700, 1.2)}
        </g>
      );
    } },
  // ── island life ────────────────────────────────────────────────────────────
  "fisher-stilt-huts-water": { d: "two fishermen's stilt huts over the shallow sea joined by a plank walkway, tin and palm roofs, a basket boat tied below, nets hanging (nhà sàn làng chài trên biển)", r: "blocking bg_furniture",
    g: { w: 1200, h: 860 },
    b: (t, v, night) => {
      const wall = pick(v, ["#B88A5A", "#9A7A5A", "#A8805A"]), tin = pick(v, ["#5A8AB0", "#B85A4A", "#7A9A8A"], 1);
      return (
        <g>
          {rep([-480, -380, -240, -140, 140, 240, 380, 480], (x) => Rod(x, 0, x, -300, WOOD_D, 16))}
          {Box(-520, -320, 420, 26, WOOD, { grain: "h", sw: 6 })}{Box(100, -320, 420, 26, WOOD, { grain: "h", sw: 6 })}
          {Box(-100, -308, 200, 16, WOOD_L, { sw: 5 })}
          {rep([-60, 0, 60], (x) => Rod(x, -300, x, -10, WOOD_D, 8))}
          {Box(-490, -560, 360, 240, wall, { grain: "v" })}
          {Box(130, -580, 360, 260, lt(wall, 0.1), { grain: "v" })}
          {rep([[-400, -500], [220, -520]] as const, ([x, y]) => <g>{night && Glow(x + 40, y + 50, 120, "#FFD98A", 0.9)}{Box(x, y, 90, 100, night ? "#FFD98A" : "#3A2A1E", { sw: 5 })}</g>)}
          {Box(-240, -480, 80, 160, dk(wall, 0.3), { sw: 5 })}
          {Shape("M -530 -560 L -310 -700 L -90 -560 Z", tin, { shade: "M -310 -700 L -90 -560 L -200 -560 Z" })}
          {rep(range(7), (i) => <path d={`M ${-500 + i * 60} -560 L ${-310 + (i - 3) * 20} -690`} stroke={dk(tin, 0.3)} strokeWidth={3} />)}
          <g transform="translate(0 0)">{Shape("M 90 -580 L 310 -760 L 530 -580 Q 310 -600 90 -580 Z", "#C9A45A")}{rep(range(9), (i) => <path d={`M ${110 + i * 50} -584 L ${310 + (i - 4) * 12} -750`} stroke={dk("#C9A45A", 0.3)} strokeWidth={3} />)}</g>
          <path d="M -130 -440 Q -110 -360 -140 -330 M -120 -440 L -100 -340" fill="none" stroke={INK} strokeWidth={3} />
          {Shape("M -150 -440 L -110 -440 Q -90 -380 -120 -330 Q -150 -380 -150 -440 Z", "#6A7A4A", { sw: 4 })}
          {Water(-600, 600, 110, t)}
          <g transform={`translate(-280 ${-90 + Math.sin(t * 1.4) * 4})`}>{Shape("M -80 0 Q -80 50 0 52 Q 80 50 80 0 Z", "#6E5A3A", { sw: 5 })}<path d="M -60 10 L 60 10 M -50 26 L 50 26" stroke={dk("#6E5A3A", 0.4)} strokeWidth={3} /></g>
        </g>
      );
    } },
  "floating-fish-farm-house": { d: "a floating fish-farm house on the bay (làng chài trên vịnh): a painted wooden hut on a plank raft over blue barrel floats, square fish cages beside it, a dog on the deck", r: "blocking bg_furniture",
    g: { w: 1200, h: 700 },
    b: (t, v, night) => {
      const wall = pick(v, ["#4A8AB0", "#3AA08A", "#D8A040"]), roof = pick(v, ["#B85A4A", "#5A6A7A", "#3A7A5A"], 1), bob = Math.sin(t * 1.2) * 6;
      return (
        <g>
          <g transform={`translate(0 ${bob})`}>
            {rep(range(8), (i) => <g>{Shape(`M ${-560 + i * 150} -70 L ${-460 + i * 150} -70 L ${-460 + i * 150} -150 L ${-560 + i * 150} -150 Z`, "#3A6AB0", { sw: 5 })}</g>)}
            {Box(-580, -180, 1160, 34, WOOD_L, { grain: "h", sw: 6 })}
            {Box(-500, -460, 460, 280, wall, { grain: "v" })}
            {rep([-440, -200], (x) => <g>{night && Glow(x + 45, -370, 110, "#FFD98A", 0.9)}{Box(x, -420, 90, 90, night ? "#FFD98A" : "#2A3A4A", { sw: 5 })}{L(`M ${x + 45} -420 L ${x + 45} -330`, 3)}</g>)}
            {Box(-320, -400, 80, 220, dk(wall, 0.3), { sw: 5 })}
            {Shape("M -540 -450 L -480 -560 L -60 -560 L 0 -450 Z", roof, { shade: "M -540 -450 L 0 -450 L -20 -476 L -520 -476 Z" })}
            {rep(range(8), (i) => <path d={`M ${-510 + i * 64} -456 L ${-476 + i * 56} -556`} stroke={dk(roof, 0.3)} strokeWidth={3} />)}
            {rep([60, 240, 420], (x) => <g>{Box(x, -210, 160, 30, WOOD, { sw: 5 })}{L(`M ${x + 20} -180 L ${x + 20} -100 M ${x + 140} -180 L ${x + 140} -100`, 3)}
              {rep(range(4), (k) => <path d={`M ${x + 20} ${-180 + k * 20} L ${x + 140} ${-180 + k * 20}`} stroke={INK} strokeWidth={2} />)}</g>)}
            {rep([0, 1], (i) => Buoy(140 + i * 180, -216, 14, "#F27A2A"))}
            <g transform="translate(-10 -180)">{Shape("M -40 0 L -40 -36 Q -40 -54 -10 -54 L 30 -54 L 46 -80 L 60 -56 Q 66 -40 50 -36 L 30 -36 L 30 0 L 18 0 L 18 -28 L -28 -28 L -28 0 Z", "#C89A5A", { sw: 4 })}<circle cx={48} cy={-60} r={3} fill={INK} /><path d={`M -40 -40 q -16 ${-10 + Math.sin(t * 8) * 8} -20 -24`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" /></g>
            {rep([[-560, -180], [560, -180]] as const, ([x, y]) => <path d={`M ${x} ${y} L ${x} ${y - 40}`} stroke={WOOD_D} strokeWidth={10} />)}
          </g>
          {Water(-600, 600, 110, t)}
        </g>
      );
    } },
  "coconut-leaf-beach-hut": { d: "small beach hut of bamboo poles with a shaggy coconut-leaf thatch roof and a woven palm-leaf wall, a hammock slung at the side (chòi lá dừa bãi biển)", r: "blocking",
    g: { w: 800, h: 660 },
    b: (t, v) => {
      const thatch = pick(v, ["#C9A45A", "#B8944A", "#D8B868"]), ham = pick(v, ["#E85A5A", "#3A8AC0", "#F2B03A"], 1);
      return (
        <g>
          {rep([-260, -60, 160], (x) => Rod(x, 0, x, -440, BAMBOO, 18))}
          {Box(-250, -400, 300, 330, "#C8A86A", { sw: 6 })}
          {rep(range(7), (i) => <path d={`M ${-250 + i * 50} -400 L ${-250 + i * 50} -70`} stroke={dk("#C8A86A", 0.3)} strokeWidth={4} />)}
          {rep(range(8), (i) => <path d={`M -250 ${-380 + i * 42} L 50 ${-380 + i * 42}`} stroke={dk("#C8A86A", 0.2)} strokeWidth={3} strokeDasharray="20 14" />)}
          {Box(-150, -300, 100, 230, "#5A3A20", { sw: 5 })}
          {ThatchRoof(-300, 200, -430, 200, thatch)}
          {rep(range(10), (i) => <path d={`M ${-330 + i * 56} -420 l ${(i % 2 ? -8 : 8) + sway(t, 3, i)} 46`} stroke={dk(thatch, 0.25)} strokeWidth={8} strokeLinecap="round" />)}
          {Rod(360, 0, 360, -400, BAMBOO, 16)}
          <path d={`M 160 -300 Q 260 ${-170 + sway(t, 8)} 360 -300`} fill="none" stroke={INK} strokeWidth={16} />
          <path d={`M 160 -300 Q 260 ${-170 + sway(t, 8)} 360 -300`} fill="none" stroke={ham} strokeWidth={10} />
          {Sand(-400, 400, 20)}
        </g>
      );
    } },
  "seine-net-drying-poles": { d: "long fishing seine net draped to dry over a row of bamboo poles on the beach, floats along the top rope (phơi lưới trên bãi)", r: "blocking",
    g: { w: 1100, h: 520 },
    b: (t, v) => {
      const net = pick(v, ["#3A8A6A", "#4A6AA0", "#B86A3A"]), fl = pick(v, ["#F27A2A", "#F2C04A", "#E8E8E0"], 1);
      const xs = [-500, -250, 0, 250, 500];
      return (
        <g>
          {rep(xs, (x) => Rod(x, 0, x, -460, BAMBOO, 14))}
          {rep(range(4), (i) => { const x0 = xs[i]!, x1 = xs[i + 1]!, sg = sway(t, 10, i), d = `M ${x0} -440 Q ${(x0 + x1) / 2} ${-360 + sg} ${x1} -440 L ${x1 - 10} -150 Q ${(x0 + x1) / 2} ${-60 + sg} ${x0 + 10} -150 Z`;
            return <g>
              <path d={d} fill={net} opacity={0.4} />
              {rep(range(9), (k) => { const u = (k + 0.5) / 9, x = x0 + (x1 - x0) * u; return <path d={`M ${x} ${-440 + Math.sin(u * Math.PI) * (80 + sg)} L ${x + (u - 0.5) * -20} ${-150 + Math.sin(u * Math.PI) * (90 + sg)}`} stroke={dk(net, 0.3)} strokeWidth={3} />; })}
              {rep(range(6), (k) => { const f = (k + 0.5) / 6, yA = -440 + f * 290; return <path d={`M ${x0 + 5} ${yA} Q ${(x0 + x1) / 2} ${yA + 80 + sg} ${x1 - 5} ${yA}`} fill="none" stroke={dk(net, 0.3)} strokeWidth={3} />; })}
              <path d={d} fill="none" stroke={INK} strokeWidth={4} />
              {rep(range(3), (k) => { const u = (k + 1) / 4; return Buoy(x0 + (x1 - x0) * u, -440 + Math.sin(u * Math.PI) * (80 + sg) - 4, 13, fl); })}
            </g>; })}
          {Sand(-550, 550, 24)}
        </g>
      );
    } },
  "boat-on-repair-trestles": { d: "a wooden fishing boat hauled out on trestles for repair, half its hull painted, a paint pot and a plank ladder leaning on it (thuyền lên đà sửa chữa)", r: "blocking",
    g: { w: 1100, h: 640 },
    b: (_t, v) => {
      const c = pick(v, ["#3A7AB0", "#3A9A7A", "#C04A3A"]);
      return (
        <g>
          {rep([-280, 260], (x) => <g>{Rod(x - 70, 0, x - 20, -200, WOOD_D, 16)}{Rod(x + 70, 0, x + 20, -200, WOOD_D, 16)}{Box(x - 90, -220, 180, 26, WOOD, { sw: 5 })}</g>)}
          <g transform="translate(0 -210)">{Hull(0, 0, 940, 260, c)}
            <path d="M 0 -250 L 470 -300 Q 400 -40 260 0 L 0 0 Z" fill="#C8A878" opacity={0.85} />
            {L("M 0 -250 L 0 0", 4)}
            {Rod(-300, -270, -300, -340, WOOD_D, 12)}{Rod(300, -300, 300, -360, WOOD_D, 12)}
          </g>
          {Rod(380, 0, 470, -360, WOOD_L, 14)}{Rod(440, 0, 530, -360, WOOD_L, 14)}
          {rep(range(5), (i) => <path d={`M ${390 + i * 18} ${-40 - i * 70} L ${450 + i * 18} ${-40 - i * 70}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
          {Box(-120, -70, 70, 70, METAL, { rx: 6, sw: 5 })}<rect x={-118} y={-66} width={66} height={14} fill={c} />
          {Rod(-80, -70, -40, -150, WOOD_L, 8)}
          {Sand(-550, 550, 20)}
        </g>
      );
    } },
  "lobster-cage-stack": { d: "stack of wooden-slat lobster and crab cages with rope handles and a coiled rope, a red lobster on top (lồng bẫy tôm hùm)", r: "",
    g: { w: 460, h: 420 },
    b: (_t, v) => {
      const w = pick(v, ["#B8946A", "#8A7A6A", "#A8845A"]), net = pick(v, ["#3A8A6A", "#C04A3A", "#3A6AB0"], 1);
      const Cage = (x: number, y: number, cw: number, ch: number) => (
        <g>{Shape(`M ${x} ${y} L ${x} ${y - ch + 30} Q ${x + cw / 2} ${y - ch - 20} ${x + cw} ${y - ch + 30} L ${x + cw} ${y} Z`, dk(w, 0.45), { sw: 6 })}
          {rep(range(5), (i) => <path d={`M ${x + (i + 0.5) * cw / 5} ${y} L ${x + (i + 0.5) * cw / 5} ${y - ch + 30 - Math.sin(((i + 0.5) / 5) * Math.PI) * 50 + 6}`} stroke={w} strokeWidth={12} />)}
          {rep(range(3), (k) => <path d={`M ${x + 4} ${y - 20 - k * (ch - 60) / 2} L ${x + cw - 4} ${y - 20 - k * (ch - 60) / 2}`} stroke={lt(w, 0.15)} strokeWidth={10} />)}
          <ellipse cx={x + cw * 0.3} cy={y - ch * 0.45} rx={20} ry={24} fill={net} stroke={INK} strokeWidth={4} />
          <path d={`M ${x} ${y} L ${x} ${y - ch + 30} Q ${x + cw / 2} ${y - ch - 20} ${x + cw} ${y - ch + 30} L ${x + cw} ${y} Z`} fill="none" {...s} strokeWidth={6} /></g>
      );
      return (
        <g>
          {Cage(-220, 0, 220, 190)}{Cage(10, 0, 210, 180)}{Cage(-110, -190, 210, 180)}
          <g transform="translate(20 -360)">{Shape("M -60 0 Q -40 -26 20 -22 L 60 -14 Q 70 0 60 10 L 20 16 Q -40 22 -60 0 Z", "#D83A2A", { sw: 5 })}
            {Shape("M -60 0 L -90 -20 L -84 0 L -90 18 Z", "#D83A2A", { sw: 4 })}
            {rep([-1, 1], (d) => <g>{Shape(`M 50 ${d * 10} Q 80 ${d * 26} 100 ${d * 20} Q 106 ${d * 6} 86 ${d * 6} Z`, "#D83A2A", { sw: 4 })}</g>)}
            <path d="M 60 -8 Q 120 -50 150 -30 M 60 -6 Q 110 -70 140 -60" fill="none" stroke={INK} strokeWidth={3} /></g>
          {rep(range(3), (i) => <ellipse cx={190} cy={-14 - i * 12} rx={46 - i * 6} ry={12} fill="none" stroke={INK} strokeWidth={10} />)}
          {rep(range(3), (i) => <ellipse cx={190} cy={-14 - i * 12} rx={46 - i * 6} ry={12} fill="none" stroke="#D8C08A" strokeWidth={5} />)}
        </g>
      );
    } },
  "seaweed-farm-ropes": { d: "seaweed farm in a calm bay: long ropes strung between bamboo stakes, rows of floats, seaweed fronds hanging into the water (bè trồng rong biển)", r: "",
    g: { w: 1000, h: 340 },
    b: (t, v) => {
      const fl = pick(v, ["#F2F2EA", "#F27A2A", "#3A6AB0"]), weed = pick(v, ["#6A8A3A", "#8A5A3A", "#3A7A4A"], 1);
      return (
        <g>
          {rep([-480, 480], (x) => Rod(x, 0, x, -330, BAMBOO, 14))}
          {Water(-500, 500, 220, t)}
          {rep([-200, -130], (y, r) => <g>
            <path d={`M -480 ${y} Q 0 ${y + 16 + sway(t, 3, r)} 480 ${y}`} fill="none" stroke={INK} strokeWidth={5} />
            {rep(range(11), (i) => { const x = -420 + i * 84, yy = y + 12 * (1 - (x / 480) ** 2) + sway(t, 3, r); return <g>
              {r === 1 && <path d={`M ${x} ${yy} q ${sway(t, 6, i)} 40 0 ${70 + (i % 3) * 18}`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />}
              {r === 1 && <path d={`M ${x} ${yy} q ${sway(t, 6, i)} 40 0 ${70 + (i % 3) * 18}`} fill="none" stroke={weed} strokeWidth={7} strokeLinecap="round" />}
              {i % 2 === 0 && <ellipse cx={x + 42} cy={yy - 8} rx={20} ry={14} fill={fl} stroke={INK} strokeWidth={4} />}</g>; })}
          </g>)}
        </g>
      );
    } },
  "pearl-farm-raft": { d: "pearl oyster farm raft: a square bamboo frame on blue floats, a little shed on one corner, strings of oyster net baskets hanging under it (bè nuôi trai ngọc)", r: "blocking",
    g: { w: 1000, h: 520 },
    b: (t, v) => {
      const bob = Math.sin(t * 1.1) * 5, shed = pick(v, ["#C9A45A", "#7A9AB0", "#B87A5A"]);
      return (
        <g>
          <g transform={`translate(0 ${bob})`}>
            {rep(range(6), (i) => Shape(`M ${-460 + i * 160} -80 Q ${-460 + i * 160} -140 ${-400 + i * 160} -140 Q ${-340 + i * 160} -140 ${-340 + i * 160} -80 Z`, "#2F5FA0", { sw: 5 }))}
            {Box(-500, -160, 1000, 26, BAMBOO, { sw: 6 })}
            {rep(range(9), (i) => <path d={`M ${-440 + i * 110} -160 L ${-440 + i * 110} -134`} stroke={INK} strokeWidth={4} />)}
            {rep(range(6), (i) => <g>{Rod(-300 + i * 110, -160, -300 + i * 110, -200, BAMBOO, 8)}</g>)}
            {Box(250, -380, 200, 220, shed, { grain: "v" })}
            {Shape("M 230 -370 L 350 -460 L 470 -370 Z", "#7A6A4A")}
            {Box(310, -330, 80, 170, dk(shed, 0.3), { sw: 5 })}
            <path d="M -320 -200 L 140 -200" stroke={INK} strokeWidth={5} />
            {rep(range(5), (i) => <g><path d={`M ${-300 + i * 110} -200 L ${-300 + i * 110} -260`} stroke={INK} strokeWidth={3} />{Shape(`M ${-330 + i * 110} -320 L ${-270 + i * 110} -320 L ${-276 + i * 110} -262 L ${-324 + i * 110} -262 Z`, "#4A6A5A", { sw: 4 })}
              {rep([0, 1], (k) => <ellipse cx={-312 + i * 110 + k * 24} cy={-290} rx={10} ry={8} fill="#8A7A6A" stroke={INK} strokeWidth={2} />)}</g>)}
          </g>
          {Water(-500, 500, 100, t)}
        </g>
      );
    } },
  "islet-rock-lighthouse": { d: "small white-and-red lighthouse on a rocky islet, gallery rail and lamp room; the lamp beam turns and blazes at night (hải đăng đảo nhỏ)", r: "blocking",
    g: { w: 640, h: 1100 },
    b: (t, v, night) => {
      const band = pick(v, [RED, "#2A5A9A", "#2A8A5A"]), a = (t * 0.8) % (Math.PI * 2), on = Math.cos(a);
      return (
        <g>
          {night && Glow(0, -960, 240, "#FFF2A0", 1)}
          {night && <path d={`M 0 -960 L ${on * 340} -1020 L ${on * 340} -900 Z`} fill="#FFF2A0" opacity={0.35} />}
          {Shape("M -110 -260 L -80 -880 L 80 -880 L 110 -260 Z", WHITE, { shade: "M 40 -880 L 80 -880 L 110 -260 L 60 -260 Z" })}
          {rep([-760, -600, -440], (y) => { const w0 = 80 + ((y + 880) / 620) * 30; return <path d={`M ${-w0} ${y} L ${w0} ${y} L ${w0 + 4} ${y + 70} L ${-w0 - 4} ${y + 70} Z`} fill={band} stroke={INK} strokeWidth={5} />; })}
          {Box(-30, -340, 60, 80, "#3A2A1E", { rx: 26, sw: 5 })}
          {Box(-120, -900, 240, 26, DARK, { sw: 6 })}
          {rep(range(7), (i) => <path d={`M ${-110 + i * 36} -900 L ${-110 + i * 36} -940`} stroke={INK} strokeWidth={5} />)}
          <path d="M -120 -940 L 120 -940" stroke={INK} strokeWidth={6} />
          {Box(-60, -1010, 120, 110, night ? "#FFF6B0" : "#BFE0EE", { sw: 6 })}
          <circle cx={on * 20} cy={-955} r={20} fill={night ? "#FFFFFF" : YELLOW} stroke={INK} strokeWidth={4} />
          {Shape("M -80 -1010 L 0 -1080 L 80 -1010 Z", band)}
          <circle cx={0} cy={-1086} r={10} fill={DARK} />
          {Shape("M -320 0 Q -330 -140 -220 -220 Q -120 -300 0 -280 Q 160 -300 260 -200 Q 330 -120 320 0 Z", STONE_D, { shade: "M 120 -100 Q 260 -140 320 0 L 100 0 Z", hi: "M -280 -100 Q -230 -200 -120 -250" })}
          {rep([[-200, -150], [80, -200], [200, -100]] as const, ([x, y]) => <path d={`M ${x - 40} ${y} q 40 -26 80 6`} fill="none" stroke={dk(STONE_D, 0.35)} strokeWidth={5} />)}
          {Water(-320, 320, 60, t)}
        </g>
      );
    } },
  "whale-shrine-ca-ong": { d: "small seaside whale shrine (lăng / miếu thờ cá Ông): a red-and-yellow tiled shrine on a stone base with an incense urn, a whale-bone tablet and fluttering flags", r: "beside blocking",
    g: { w: 700, h: 780 },
    b: (t, v, night) => {
      const wall = pick(v, ["#E8C860", "#F2E0A0", "#E8A06A"]), roofC = pick(v, [RED_D, "#2F7A5A", "#8E1E1E"], 1);
      return (
        <g>
          {Box(-300, -140, 600, 140, STONE_L, { sw: 6 })}
          {Stones(-296, -136, 592, 104, STONE_L, { row: 52, seed: 4 })}
          {Box(-220, -460, 440, 320, wall)}
          {Box(-120, -420, 240, 280, RED_D, { sw: 6 })}
          {night && Glow(0, -300, 170, "#FFC75A", 0.9)}
          {Box(-80, -390, 160, 200, night ? "#6A2A1A" : "#3A1A12", { sw: 5 })}
          {Shape("M -60 -220 Q -66 -330 0 -340 Q 66 -330 60 -220 Z", "#F4ECD8", { sw: 5 })}
          {rep(range(3), (i) => <path d={`M -36 ${-250 - i * 26} L 36 ${-250 - i * 26}`} stroke={dk("#F4ECD8", 0.3)} strokeWidth={4} />)}
          {Shape("M -330 -450 Q -280 -470 -250 -500 L -180 -600 L 180 -600 L 250 -500 Q 280 -470 330 -450 Q 0 -480 -330 -450 Z", roofC, { shade: "M -330 -450 Q 0 -480 330 -450 L 300 -470 Q 0 -500 -300 -470 Z" })}
          {rep(range(9), (i) => <path d={`M ${-280 + i * 70} -462 L ${-170 + i * 42} -596`} stroke={dk(roofC, 0.35)} strokeWidth={4} />)}
          {Box(-190, -620, 380, 24, GOLD, { rx: 8, sw: 5 })}
          {Shape("M -80 -624 Q -40 -690 30 -660 Q 70 -700 110 -660 Q 60 -660 60 -624 Z", "#3A5A7A", { sw: 5 })}
          {Box(-150, -520, 300, 50, RED, { rx: 6, sw: 5 })}
          <text x={0} y={-484} textAnchor="middle" fontSize={34} fontWeight={900} fontFamily="serif" fill={YELLOW}>LĂNG ÔNG</text>
          {rep([-1, 1], (d) => <g>{Rod(d * 270, -140, d * 270, -720, WOOD_D, 10)}
            <path d={`M ${d * 270} -720 L ${d * 270 + d * (90 + sway(t, 8, d))} ${-690 + sway(t, 6, d)} L ${d * 270} -650 Z`} fill={d > 0 ? YELLOW : RED} {...s} strokeWidth={4} /></g>)}
          {Shape("M -60 -140 L -50 -200 L 50 -200 L 60 -140 Z", "#8A6A3A", { sw: 5 })}
          {rep([-20, 0, 20], (x) => <path d={`M ${x} -200 L ${x} -250`} stroke={RED} strokeWidth={4} />)}
          {rep([-20, 0, 20], (x) => <circle cx={x} cy={-252} r={4} fill={night ? "#FFB040" : ORANGE} />)}
          {Box(-330, -30, 660, 30, STONE_D, { sw: 5 })}
        </g>
      );
    } },
  "whale-bone-arch": { d: "arch made from a pair of great whale jawbones planted in the sand, tied at the top, beside a sea shrine (cổng xương cá voi)", r: "",
    g: { w: 760, h: 900 },
    b: (_t, v) => {
      const c = pick(v, ["#EDE4CC", "#E4DCC4", "#F0E6D0"]);
      return (
        <g>
          {rep([-1, 1], (d) => Shape(`M ${d * 330} 0 Q ${d * 360} -500 ${d * 60} -860 L ${d * 20} -830 Q ${d * 280} -480 ${d * 250} 0 Z`, c, { hi: `M ${d * 320} -60 Q ${d * 340} -480 ${d * 80} -820`, shade: `M ${d * 260} -40 Q ${d * 290} -480 ${d * 40} -840 L ${d * 20} -830 Q ${d * 280} -480 ${d * 250} 0 Z` }))}
          {rep([-1, 1], (d) => rep([-200, -420, -620], (y, i) => <path d={`M ${d * (310 - i * 30 - (i === 2 ? 60 : 0))} ${y} q ${d * 18} 10 ${d * 10} 24`} fill="none" stroke={dk(c, 0.3)} strokeWidth={4} />))}
          {Box(-60, -880, 120, 70, "#8A6A3A", { rx: 16, sw: 6 })}
          {rep([-30, 0, 30], (x) => <path d={`M ${x} -880 L ${x} -810`} stroke={dk("#8A6A3A", 0.4)} strokeWidth={4} />)}
          {Sand(-380, 380, 36)}
        </g>
      );
    } },
  "squid-boat-lamps": { d: "squid-fishing boat (thuyền câu mực) with a row of big bulbs on a frame over the deck, lines over the side; the lamps blaze white at night to lure squid", r: "blocking",
    g: { w: 1100, h: 640 },
    b: (t, v, night) => {
      const c = pick(v, ["#3A7AB0", "#3A9A7A", "#C04A3A"]), bob = Math.sin(t * 1.2) * 6;
      return (
        <g>
          <g transform={`translate(0 ${bob - 80}) rotate(${Math.sin(t * 0.9) * 1.2})`}>
            {Box(-160, -420, 280, 160, lt(c, 0.5), { sw: 6 })}
            {rep([-120, -30], (x) => <g>{night && Glow(x + 30, -360, 70, "#FFD98A", 0.8)}{Box(x, -390, 60, 56, night ? "#FFD98A" : "#2A3A4A", { sw: 5 })}</g>)}
            {Box(-180, -444, 320, 30, dk(c, 0.2), { sw: 5 })}
            {Rod(-460, -300, -460, -520, WOOD_D, 10)}{Rod(440, -320, 440, -520, WOOD_D, 10)}
            <path d="M -460 -520 L 440 -520" stroke={INK} strokeWidth={6} />
            {rep(range(10), (i) => { const x = -430 + i * 96; return <g><path d={`M ${x} -520 L ${x} -500`} stroke={INK} strokeWidth={4} />{Lamp(x, -484, night, "#F4F4E0", 16)}</g>; })}
            {Hull(0, 0, 1000, 300, c, YELLOW)}
            {rep([-300, 200], (x) => <path d={`M ${x} -300 Q ${x + 40} -150 ${x + 60} 60`} fill="none" stroke={INK} strokeWidth={2} />)}
          </g>
          {Water(-550, 550, 90, t, night ? SEA_D : SEA)}
          {night && rep([-200, 100], (x, i) => <g transform={`translate(${x + Math.sin(t + i) * 20} -30)`}>{Shape("M -20 0 Q 0 -30 20 0 Q 0 6 -20 0 Z", "#F2D8E0", { sw: 3 })}</g>)}
        </g>
      );
    } },
  "pufferfish-urchin-rocks": { d: "spiky black sea urchins on seabed rocks with a puffed-up pufferfish floating over them (nhím biển và cá nóc)", r: "",
    g: { w: 440, h: 420 },
    b: (t, v) => {
      const puff = 1 + 0.12 * Math.sin(t * 1.5), c = pick(v, ["#E8C860", "#D8B08A", "#A8C8E0"]);
      const Urchin = (x: number, y: number, r: number) => (
        <g>{rep(range(16), (i) => { const a = Math.PI + (i / 15) * Math.PI; return <path d={`M ${x} ${y} L ${x + Math.cos(a) * r * 1.9} ${y + Math.sin(a) * r * 1.9}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />; })}
          {Shape(`M ${x - r} ${y} Q ${x - r} ${y - r} ${x} ${y - r} Q ${x + r} ${y - r} ${x + r} ${y} Z`, "#3A2A4A", { sw: 5 })}</g>
      );
      return (
        <g>
          {Shape("M -220 0 Q -220 -90 -120 -110 Q 0 -130 60 -80 Q 120 -120 200 -80 Q 230 -40 220 0 Z", STONE, { hi: "M -190 -60 Q -170 -96 -120 -100" })}
          {Urchin(-110, -100, 34)}{Urchin(110, -92, 28)}{Urchin(10, -112, 22)}
          <g transform={`translate(${Math.sin(t * 0.6) * 40} ${-300 + Math.sin(t * 1.2) * 10}) scale(${puff})`}>
            {rep(range(14), (i) => { const a = (i / 14) * Math.PI * 2; return <path d={`M ${Math.cos(a) * 60} ${Math.sin(a) * 54} L ${Math.cos(a) * 78} ${Math.sin(a) * 70}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />; })}
            <path d="M -66 0 L -96 -22 L -90 0 L -96 22 Z" fill={dk(c, 0.15)} {...s} strokeWidth={4} />
            <ellipse cx={0} cy={0} rx={66} ry={58} fill={c} {...s} strokeWidth={5} />
            <path d="M -50 20 Q 0 60 50 20 Q 0 46 -50 20 Z" fill={WHITE} />
            {rep(range(5), (i) => <circle cx={-30 + i * 14} cy={-24 + (i % 2) * 10} r={5} fill={dk(c, 0.4)} />)}
            <circle cx={36} cy={-12} r={10} fill={WHITE} stroke={INK} strokeWidth={3} /><circle cx={40} cy={-12} r={5} fill={INK} />
            <ellipse cx={62} cy={8} rx={6} ry={5} fill={INK} />
          </g>
        </g>
      );
    } },
  "sunken-amphora-jars": { d: "ancient clay amphorae and ceramic jars from a sunken trading ship lying in the sand, some tipped over, a small fish hiding in one (vò gốm cổ dưới đáy biển)", r: "",
    g: { w: 520, h: 300 },
    b: (t, v) => {
      const c = pick(v, ["#B8704A", "#A8805A", "#9A6A4A"]), blue = pick(v, ["#3A5A9A", "#3A7A8A", "#4A4A8A"], 1);
      return (
        <g>
          {Shape("M -230 -20 Q -240 -200 -180 -240 L -160 -260 L -140 -260 L -136 -240 Q -80 -200 -100 -20 Q -160 10 -230 -20 Z", c, { hi: "M -210 -60 Q -216 -170 -178 -220" })}
          {rep([-1, 1], (d) => <path d={`M ${-150 + d * 10} -246 q ${d * 40} 10 ${d * 34} 60`} fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />)}
          <g transform="rotate(78 60 -50)">{Shape("M 0 -20 Q -10 -180 50 -220 L 70 -240 L 90 -240 L 94 -220 Q 150 -180 130 -20 Q 70 10 0 -20 Z", dk(c, 0.1), { hi: "M 20 -60 Q 14 -170 52 -200" })}</g>
          <ellipse cx={-120} cy={-80} rx={18} ry={22} fill="#1E1A1A" stroke={INK} strokeWidth={3} />
          {Shape("M 140 -10 Q 120 -140 200 -150 Q 280 -140 260 -10 Z", "#EEE8DA", { hi: "M 150 -50 Q 150 -120 190 -136" })}
          <path d="M 150 -80 Q 200 -110 250 -80 M 160 -50 L 240 -50" fill="none" stroke={blue} strokeWidth={8} />
          {rep([170, 200, 230], (x) => <circle cx={x} cy={-104} r={7} fill={blue} />)}
          {Fish(-10 + Math.sin(t * 1.5) * 10, -160, 0.45, pick(v, FISH, 2), -1, t)}
          {Sand(-260, 260, 34)}
        </g>
      );
    } },
};
