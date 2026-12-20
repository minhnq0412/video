/** batch 25 (2026-12-13): trees, plants, gardens and seasons — species the 3D scenes were missing. Full-size trees
 *  (≈ 1200–2100 tall, a puppet is ≈ 530) with gently swaying crowns: weeping cherry, autumn maple, snowy bare oak, willow
 *  over a pond, frangipani, a flame tree shedding petals, crape myrtle, Hanoi milk-flower tree, golden ginkgo, royal palm,
 *  baobab, tree fern; Vietnamese orchard trees with their fruit (durian, jackfruit, guava, pomelo, lychee) and farm crops
 *  (rubber row with tapping cups, coffee, pepper poles, dragon fruit, cassava, purple sugarcane); garden pieces (bougainvillea
 *  wall, lotus clump, giant sunflowers, Tết marigold and chrysanthemum pots, orchid rack, bonsai bench, raised vegetable
 *  beds, pumpkin trellis, rose hedge, hedge maze, stone-rimmed pond, compost corner, polytunnel) and a desert cactus group. */
import React from "react";
import { Foliage, Fronds, GOLD, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, type PropDef, RED, STONE, STONE_D, STONE_L, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, C, L, rep, range, s } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stones, Tuft, dk, hash, lt, pick } from "./mat";

const PAPER2 = "#F2EAD6", BAMBOO2 = "#C9B45A";
const BARK = "#6B4A33", BARK_D = "#4E3628", BARK_G = "#8A8276", MOSS = "#6E8A4A", SOIL = "#7A5638", SAND = "#E2C48A";
type B3 = readonly (readonly [number, number, number])[];
const f1 = (n: number) => n.toFixed(1);
/** gentle wind: degrees */
const sw = (t: number, k = 1, ph = 0) => Math.sin(t * 1.3 + ph) * k + Math.sin(t * 2.9 + ph * 1.7) * k * 0.3;
/** rotate children about (x, y) by the wind */
const Sway = (t: number, x: number, y: number, k: number, ph: number, kids: React.ReactNode) =>
  <g transform={`rotate(${sw(t, k, ph).toFixed(3)} ${x} ${y})`}>{kids}</g>;
/** an outlined stroke (twig, vine, stem): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 7) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Crown = (bs: B3, c: string, k = 7) => <Foliage bs={bs} color={c} sw={k} />;
/** tapered trunk with a root flare, from the ground to (lean, -h) */
const Trunk = (w0: number, w1: number, h: number, c = BARK, lean = 0, bend = 0) => Shape(
  `M ${-w0 * 1.7} 0 Q ${-w0} -10 ${-w0} ${-h * 0.12} Q ${-w0 * 0.9 + bend} ${-h * 0.55} ${-w1 + lean} ${-h} L ${w1 + lean} ${-h} Q ${w0 * 0.9 + bend} ${-h * 0.55} ${w0} ${-h * 0.12} Q ${w0} -10 ${w0 * 1.7} 0 Z`, c,
  { hi: `M ${-w0 * 0.55} ${-h * 0.1} Q ${-w0 * 0.5 + bend} ${-h * 0.5} ${-w1 * 0.5 + lean} ${-h * 0.92}`, shade: `M ${w0 * 0.35} ${-h * 0.1} Q ${w0 * 0.5 + bend} ${-h * 0.55} ${w1 * 0.4 + lean} ${-h} L ${w1 + lean} ${-h} Q ${w0 * 0.9 + bend} ${-h * 0.55} ${w0} ${-h * 0.12} Q ${w0} -10 ${w0 * 1.7} 0 Z` });
/** bark texture marks up a trunk */
const BarkMarks = (h: number, w: number, c = BARK, n = 6, seed = 1) => (
  <g>{rep(range(n), (i) => { const y = -h * (0.12 + (0.8 * i) / n), x = (hash(seed, i) - 0.5) * w; return L(`M ${f1(x)} ${f1(y)} q ${f1(6 - hash(seed, i + 9) * 12)} -30 0 -60`, 4, dk(c, 0.4)); })}</g>
);
type Seg = { d: string; w: number; x: number; y: number; tip: boolean };
/** a deterministic branching bough from (x, y) heading at angle a (radians, 0 = up) */
function boughs(seed: number, x: number, y: number, a: number, len: number, w: number, depth: number, spread = 0.55, out: Seg[] = []): Seg[] {
  const aa = a + (hash(seed, depth * 7 + out.length) - 0.5) * 0.3;
  const x1 = x + len * Math.sin(aa), y1 = y - len * Math.cos(aa), bend = (hash(seed, out.length + 3) - 0.5) * len * 0.3;
  const cx = (x + x1) / 2 + bend * Math.cos(aa), cy = (y + y1) / 2 + bend * Math.sin(aa);
  out.push({ d: `M ${f1(x)} ${f1(y)} Q ${f1(cx)} ${f1(cy)} ${f1(x1)} ${f1(y1)}`, w, x: x1, y: y1, tip: depth === 0 });
  if (depth > 0) {
    const n = hash(seed, out.length + 11) > 0.55 ? 3 : 2;
    for (let i = 0; i < n; i++) boughs(seed * 3 + i + 1, x1, y1, aa + spread * (n === 2 ? (i ? 1 : -1) * 0.8 : i - 1), len * 0.72, Math.max(4, w * 0.64), depth - 1, spread, out);
  }
  return out;
}
const Branches = (segs: Seg[], c = BARK) => (
  <g>{rep(segs, (g) => <path d={g.d} fill="none" stroke={INK} strokeWidth={g.w + 12} strokeLinecap="round" />)}
    {rep(segs, (g) => <path d={g.d} fill="none" stroke={c} strokeWidth={g.w} strokeLinecap="round" />)}
    {rep(segs.filter((g) => g.w > 18), (g) => <path d={g.d} fill="none" stroke={lt(c, 0.3)} strokeWidth={g.w * 0.22} strokeLinecap="round" opacity={0.7} transform="translate(-4 -3)" />)}</g>
);
/** deterministic points inside crown blobs */
const spots = (n: number, seed: number, bs: B3, k = 0.78) => range(n).map((i) => {
  const [x, y, r] = bs[i % bs.length]!, a = hash(seed, i) * Math.PI * 2, d = Math.sqrt(hash(seed, i + 40)) * r * k;
  return [x + d * Math.cos(a), y + d * Math.sin(a)] as const;
});
/** things drifting down (petals, leaves) between y0 and y1, looping with t */
const Fall = (t: number, n: number, seed: number, x0: number, x1: number, y0: number, y1: number, speed: number, draw: (x: number, y: number, rot: number, i: number) => React.ReactNode) => (
  <g>{rep(range(n), (i) => {
    const span = y1 - y0, y = y0 + ((hash(seed, i) * span + t * speed * (0.7 + 0.6 * hash(seed, i + 50))) % span);
    const x = x0 + hash(seed, i + 20) * (x1 - x0) + 24 * Math.sin(t * 1.8 + i * 1.3);
    return draw(x, y, (t * 80 + i * 47) % 360, i);
  })}</g>
);
const Petal = (x: number, y: number, rot: number, c: string, k = 1) =>
  <ellipse cx={f1(x)} cy={f1(y)} rx={13 * k} ry={8 * k} fill={c} stroke={INK} strokeWidth={3} transform={`rotate(${f1(rot)} ${f1(x)} ${f1(y)})`} />;
const MAPLE = "M 0 -20 L 6 -7 L 19 -10 L 11 2 L 16 15 L 0 8 L -16 15 L -11 2 L -19 -10 L -6 -7 Z";
const MapleLeaf = (x: number, y: number, rot: number, c: string, k = 1) =>
  <path d={MAPLE} fill={c} stroke={INK} strokeWidth={3 / k} strokeLinejoin="round" transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${k})`} />;
/** a five-petal flower */
const Flower5 = (x: number, y: number, r: number, c: string, mid = YELLOW, sw0 = 3) => (
  <g>{rep(range(5), (i) => { const a = (i / 5) * Math.PI * 2 - Math.PI / 2; return <ellipse cx={f1(x + r * 0.55 * Math.cos(a))} cy={f1(y + r * 0.55 * Math.sin(a))} rx={r * 0.52} ry={r * 0.36} fill={c} stroke={INK} strokeWidth={sw0} transform={`rotate(${f1((a * 180) / Math.PI)} ${f1(x + r * 0.55 * Math.cos(a))} ${f1(y + r * 0.55 * Math.sin(a))})`} />; })}
    <circle cx={f1(x)} cy={f1(y)} r={r * 0.24} fill={mid} stroke={INK} strokeWidth={sw0 * 0.8} /></g>
);
/** a pom-pom flower head (marigold, chrysanthemum): ring of petals and a ruffled centre */
const Pom = (x: number, y: number, r: number, c: string) => (
  <g>{Shape(petalRing(x, y, r, 12), c, { sw: 4 })}<path d={petalRing(x, y - r * 0.1, r * 0.6, 9)} fill={lt(c, 0.25)} stroke={INK} strokeWidth={3} /><circle cx={f1(x)} cy={f1(y - r * 0.1)} r={r * 0.22} fill={dk(c, 0.2)} stroke={INK} strokeWidth={2.5} /></g>
);
function petalRing(x: number, y: number, r: number, n: number) {
  let d = "";
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
    if (!i) d += `M ${f1(x + r * 0.8 * Math.cos(a0))} ${f1(y + r * 0.8 * Math.sin(a0))}`;
    d += ` Q ${f1(x + r * 1.15 * Math.cos(am))} ${f1(y + r * 1.15 * Math.sin(am))} ${f1(x + r * 0.8 * Math.cos(a1))} ${f1(y + r * 0.8 * Math.sin(a1))}`;
  }
  return d + " Z";
}
/** a spiky round thing (durian, barrel cactus outline) */
function spiky(x: number, y: number, rx: number, ry: number, n: number, k: number) {
  let d = "";
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? 1 + k : 1;
    d += `${i ? " L" : "M"} ${f1(x + rx * rr * Math.cos(a))} ${f1(y + ry * rr * Math.sin(a))}`;
  }
  return d + " Z";
}
/** a single leaf (lanceolate) from (x, y) pointing at angle a (deg, 0 = up), length len */
const Leaf = (x: number, y: number, a: number, len: number, c: string, wd = 0.32, k = 4) => {
  const r = (a * Math.PI) / 180, ex = x + len * Math.sin(r), ey = y - len * Math.cos(r), nx = Math.cos(r) * len * wd, ny = Math.sin(r) * len * wd;
  const mx = (x + ex) / 2, my = (y + ey) / 2;
  return <g><path d={`M ${f1(x)} ${f1(y)} Q ${f1(mx + nx)} ${f1(my + ny)} ${f1(ex)} ${f1(ey)} Q ${f1(mx - nx)} ${f1(my - ny)} ${f1(x)} ${f1(y)} Z`} fill={c} stroke={INK} strokeWidth={k} strokeLinejoin="round" />
    <path d={`M ${f1(x)} ${f1(y)} L ${f1(x + (ex - x) * 0.8)} ${f1(y + (ey - y) * 0.8)}`} stroke={dk(c, 0.3)} strokeWidth={2.5} fill="none" /></g>;
};
/** a glazed flower pot, rim at y = -h */
const Pot = (x: number, w: number, h: number, c: string, band = GOLD) => (
  <g>{Shape(`M ${x - w / 2} ${-h} L ${x + w / 2} ${-h} L ${x + w * 0.38} 0 L ${x - w * 0.38} 0 Z`, c, { hi: `M ${x - w * 0.36} ${-h + 18} L ${x - w * 0.3} -14`, shade: `M ${x + w * 0.2} ${-h} L ${x + w / 2} ${-h} L ${x + w * 0.38} 0 L ${x + w * 0.12} 0 Z` })}
    {Box(x - w / 2 - 10, -h - 26, w + 20, 30, lt(c, 0.1), { rx: 8, sw: 6 })}
    <path d={`M ${x - w * 0.44} ${-h * 0.6} L ${x + w * 0.44} ${-h * 0.6}`} stroke={band} strokeWidth={10} />
    <path d={`M ${x - w * 0.44} ${-h * 0.6} L ${x + w * 0.44} ${-h * 0.6}`} stroke={INK} strokeWidth={2.5} strokeDasharray="14 10" /></g>
);
const Ground = (w: number, c = "#6E9A4A") => <path d={`M ${-w / 2} 0 Q ${-w / 2 + 30} -26 ${-w / 4} -22 Q 0 -32 ${w / 4} -22 Q ${w / 2 - 30} -26 ${w / 2} 0 Z`} fill={c} {...s} strokeWidth={6} />;
/** water patch (oval) with a lit ripple */
const Pond = (cx: number, rx: number, ry: number, t: number, c = WATER) => (
  <g><ellipse cx={cx} cy={-ry} rx={rx} ry={ry} fill={c} {...s} />
    <ellipse cx={cx} cy={-ry} rx={rx * 0.82} ry={ry * 0.66} fill={lt(c, 0.12)} />
    {rep([0, 1, 2], (i) => <path d={`M ${f1(cx - rx * 0.5 + i * rx * 0.35 + 20 * Math.sin(t + i))} ${f1(-ry - ry * 0.2 + i * ry * 0.25)} q 30 -10 60 0`} fill="none" stroke={WHITE} strokeWidth={5} strokeLinecap="round" opacity={0.8} />)}</g>
);

export const EXTRA25: Record<string, PropDef> = {
  // ── flowering & seasonal trees ────────────────────────────────────────────────────────────────────────────────────
  "weeping-cherry-tree": { d: "weeping cherry tree (shidare-zakura) with long curtains of pink blossom swaying and petals drifting down (Japanese garden, temple, spring)", r: "blocking",
    g: { w: 1300, h: 1500, top: 900, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#F6B8CB", "#F9D3DF", "#EE9DB6"]);
      const dome: B3 = [[-300, -1080, 220], [0, -1230, 250], [300, -1080, 220], [-160, -1160, 210], [160, -1160, 210]];
      const strand = (i: number) => {
        const x = -540 + i * 90, ys = -1020 - (1 - Math.abs(x) / 560) * 120, ye = -330 - hash(7, i) * 220, dx = sw(t, 30, i * 0.7);
        return <g>{Stroke(`M ${x * 0.9} ${f1(ys)} Q ${f1(x + dx * 0.4)} ${f1((ys + ye) / 2)} ${f1(x + dx)} ${f1(ye)}`, i % 2 ? c : lt(c, 0.2), 30, 8)}
          {rep(range(4), (k) => { const u = (k + 1) / 5; return <circle cx={f1(x * (0.9 + 0.1 * u) + dx * u * u)} cy={f1(ys + (ye - ys) * u)} r={12} fill={lt(c, 0.45)} stroke={INK} strokeWidth={2.5} />; })}</g>;
      };
      return (
        <g>
          {rep(range(13).filter((i) => i % 2), strand)}
          {Trunk(70, 34, 1000, BARK_D, 10, -30)}
          {BarkMarks(900, 60, BARK_D, 5, 3)}
          {Sway(t, 0, -1000, 0.6, 0, <g>{Branches([...boughs(5, 10, -980, -1.1, 260, 34, 1, 0.5), ...boughs(9, 10, -980, 1.1, 260, 34, 1, 0.5)], BARK_D)}{Crown(dome, c)}
            {rep(spots(14, 3, dome, 0.7), ([x, y]) => Flower5(x, y, 22, lt(c, 0.4), "#E86F8E"))}</g>)}
          {rep(range(13).filter((i) => !(i % 2)), strand)}
          {Fall(t, 10, 11, -560, 560, -900, -20, 120, (x, y, r) => Petal(x, y, r, lt(c, 0.25)))}
          {Tuft(-180, 1.2)}{Tuft(160, 1)}
        </g>
      );
    } },
  "autumn-red-maple": { d: "autumn maple tree ablaze with red and orange leaves, maple leaves twirling down onto a leaf carpet (autumn park, Japan, Korea, Canada)", r: "blocking",
    g: { w: 1300, h: 1700, top: 1000, cover: true },
    b: (t, v) => {
      const [c1, c2] = pick(v, [["#D2452E", "#E8893A"], ["#E86A2A", "#F2B33A"], ["#B8322E", "#D8602E"]] as const);
      const bs: B3 = [[-340, -1100, 230], [-60, -1330, 260], [240, -1200, 250], [380, -1000, 180], [-380, -880, 160], [40, -1060, 240]];
      return (
        <g>
          <path d="M -560 0 Q -420 -40 -200 -34 Q 0 -46 220 -34 Q 440 -40 560 0 Z" fill={c2} {...s} strokeWidth={6} />
          {rep(range(9), (i) => MapleLeaf(-480 + i * 120, -16 - (i % 2) * 10, i * 40, i % 3 ? c1 : "#F2C94C", 1.2))}
          {Trunk(80, 44, 820, BARK, 0, 10)}{BarkMarks(760, 70, BARK, 6, 4)}
          {Sway(t, 0, -800, 0.7, 0, <g>{Branches([...boughs(2, 0, -800, -0.75, 300, 40, 2), ...boughs(4, 0, -800, 0.7, 300, 40, 2), ...boughs(6, 0, -800, 0, 280, 36, 1)], BARK)}
            {Crown(bs.slice(0, 3), c1)}{Crown(bs.slice(3), c2)}
            {rep(spots(16, 8, bs, 0.8), ([x, y], i) => MapleLeaf(x, y, i * 33, i % 2 ? c2 : lt(c1, 0.25), 1.3))}</g>)}
          {Fall(t, 9, 21, -560, 560, -1000, -40, 140, (x, y, r, i) => MapleLeaf(x, y, r, i % 2 ? c1 : c2, 1.2))}
        </g>
      );
    } },
  "snowy-bare-oak": { d: "big bare winter oak, its leafless branches lined with snow on top, a snowdrift at the foot and flakes falling (winter, Christmas, cold north)", r: "blocking",
    g: { w: 1300, h: 1600, top: 900, cover: true },
    b: (t) => {
      const segs = [...boughs(31, -10, -760, -0.7, 330, 46, 3, 0.6), ...boughs(37, 10, -760, 0.65, 330, 46, 3, 0.6), ...boughs(41, 0, -780, 0.05, 300, 40, 2, 0.5)];
      return (
        <g>
          {Trunk(100, 52, 780, "#5C4A3E", 0, -20)}{BarkMarks(720, 90, "#5C4A3E", 7, 6)}
          {Sway(t, 0, -780, 0.35, 0, <g>{Branches(segs, "#5C4A3E")}
            {rep(segs.filter((g) => g.w >= 8), (g) => <path d={g.d} fill="none" stroke={WHITE} strokeWidth={Math.max(6, g.w * 0.45)} strokeLinecap="round" transform={`translate(0 ${-g.w * 0.45})`} />)}</g>)}
          <path d="M -560 0 Q -400 -90 -150 -70 Q 0 -110 180 -76 Q 420 -90 560 0 Z" fill={WHITE} {...s} strokeWidth={6} />
          <path d="M -380 -60 Q -200 -84 -60 -74" fill="none" stroke="#CFE0EE" strokeWidth={8} strokeLinecap="round" />
          {Fall(t, 14, 9, -600, 600, -1550, -60, 90, (x, y) => <circle cx={f1(x)} cy={f1(y)} r={9} fill={WHITE} stroke="#8FA4B8" strokeWidth={2} />)}
        </g>
      );
    } },
  "willow-by-pond": { d: "old weeping willow leaning over a little pond, long green strands swaying and brushing the water (lakeside, park, Hồ Gươm)", r: "blocking",
    g: { w: 1500, h: 1500, top: 850, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#8CBF5A", "#A6C85A", "#7FB05A"]);
      const bs: B3 = [[-160, -1150, 230], [140, -1250, 240], [400, -1120, 200], [-380, -1050, 170]];
      const strand = (i: number) => {
        const x = -560 + i * 85 + 60, ys = -1060 + Math.abs(x - 40) * 0.25, ye = -260 - hash(3, i) * 200 + Math.abs(x - 200) * 0.2, dx = sw(t, 36, i * 0.9);
        return Stroke(`M ${x} ${f1(ys)} Q ${f1(x + dx * 0.3)} ${f1((ys + ye) / 2)} ${f1(x + dx)} ${f1(ye)}`, i % 2 ? c : dk(c, 0.15), 20, 7);
      };
      return (
        <g>
          {Pond(260, 460, 80, t)}
          {rep(range(15).filter((i) => i % 2), strand)}
          {Shape("M -420 0 Q -330 -20 -300 -120 Q -260 -400 -120 -700 Q -40 -880 40 -980 L 110 -960 Q 40 -820 -20 -680 Q -150 -400 -190 -120 Q -200 -20 -120 0 Z", BARK, { hi: "M -270 -140 Q -230 -400 -110 -680" })}
          {Sway(t, 60, -960, 0.6, 0, <g>{Branches([...boughs(13, 60, -960, -0.9, 280, 32, 1), ...boughs(17, 60, -960, 0.9, 300, 32, 1)], BARK)}{Crown(bs, c)}</g>)}
          {rep(range(15).filter((i) => !(i % 2)), strand)}
          {Tuft(-440, 1.2)}{Tuft(-200, 1)}
        </g>
      );
    } },
  "frangipani-tree": { d: "frangipani tree (cây hoa sứ) with thick grey forking branches, leaf rosettes at the tips and white-yellow five-petal flowers (temple yard, Huế, beach resort)", r: "blocking",
    g: { w: 1200, h: 1300, top: 700, cover: true },
    b: (t, v) => {
      const [fc, mid] = pick(v, [[WHITE, "#F6D04A"], ["#F7B8C8", "#F6D04A"], ["#E8486A", "#F6C04A"]] as const);
      const tips: [number, number][] = [[-480, -1000], [-300, -1150], [-120, -1220], [100, -1200], [300, -1120], [470, -980], [-200, -880], [220, -900]];
      return (
        <g>
          {Trunk(66, 50, 520, BARK_G, 0, 10)}
          {Sway(t, 0, -520, 0.5, 0, <g>
            {rep(tips, ([x, y]) => <g>{Stroke(`M 0 -510 Q ${x * 0.5} ${-560 + (y + 520) * 0.2} ${x * 0.8} ${y + 160} Q ${x * 0.95} ${y + 80} ${x} ${y + 40}`, BARK_G, 40, 12)}</g>)}
            {rep(tips, ([x, y], i) => <g>{Fronds(x, y + 40, 170, [10 + i * 3, 45, 80, 115, 150, 172], i % 2 ? LEAF : LEAF_D, 62)}
              {rep(range(4), (k) => Flower5(x - 50 + k * 34, y - 4 - (k % 2) * 30, 28, fc, mid))}</g>)}</g>)}
          {Fall(t, 4, 5, -400, 400, -700, -20, 60, (x, y, r) => <g transform={`rotate(${f1(r)} ${f1(x)} ${f1(y)})`}>{Flower5(x, y, 22, fc, mid)}</g>)}
          {Tuft(-120, 1)}{Tuft(110, 1)}
        </g>
      );
    } },
  "flame-tree-petal-rain": { d: "wide umbrella flame tree (cây phượng vĩ) blazing red in summer, long seed pods hanging and red petals raining down (school yard at summer break, Hải Phòng street)", r: "blocking",
    g: { w: 1700, h: 1500, top: 900, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#E0382A", "#F05A28", "#D8262E"]);
      const bs: B3 = [[-560, -1050, 200], [-300, -1200, 240], [0, -1260, 250], [300, -1200, 240], [560, -1060, 200], [-150, -1080, 200], [160, -1070, 200]];
      return (
        <g>
          {Trunk(90, 50, 820, BARK_G, 0, -10)}{BarkMarks(760, 80, BARK_G, 6, 8)}
          {Sway(t, 0, -820, 0.5, 0, <g>{Branches([...boughs(51, 0, -800, -1.05, 380, 44, 2, 0.45), ...boughs(53, 0, -800, 1.05, 380, 44, 2, 0.45), ...boughs(57, 0, -820, 0, 260, 36, 1)], BARK_G)}
            {Crown(bs, "#5E9A40")}
            {rep(spots(11, 61, bs, 0.75), ([x, y]) => Crown([[x, y, 90], [x + 70, y + 20, 70]], c, 5))}
            {rep(spots(16, 71, bs, 0.85), ([x, y]) => Flower5(x, y, 22, lt(c, 0.2), "#F6D04A"))}
            {rep([-520, -330, 250, 480], (x, i) => Stroke(`M ${x} ${-900 - (i % 2) * 40} q ${10 + sw(t, 6, i)} 110 -6 ${220 + (i % 2) * 40}`, "#5A3A22", 16, 8))}</g>)}
          <path d="M -700 0 Q -400 -30 0 -26 Q 400 -30 700 0 Z" fill={c} {...s} strokeWidth={5} />
          {Fall(t, 14, 77, -780, 780, -950, -30, 150, (x, y, r) => Petal(x, y, r, c, 1.1))}
        </g>
      );
    } },
  "crape-myrtle-tree": { d: "crape myrtle tree (cây bằng lăng) with smooth mottled trunk and upright purple flower plumes on top of the crown (Hà Nội street in May, school yard)", r: "blocking",
    g: { w: 1200, h: 1500, top: 850, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#9A66C8", "#B57AD8", "#D48AC0"]);
      const bs: B3 = [[-320, -1000, 200], [-80, -1160, 230], [200, -1120, 220], [380, -960, 170], [40, -980, 210]];
      return (
        <g>
          {Trunk(64, 36, 760, "#A08A74", 0, 16)}
          {rep(range(6), (i) => <ellipse cx={f1(-20 + hash(2, i) * 40)} cy={f1(-120 - i * 110)} rx={16} ry={26} fill="#C9B49A" stroke={INK} strokeWidth={3} />)}
          {Sway(t, 0, -740, 0.6, 0, <g>{Branches([...boughs(81, 0, -740, -0.7, 260, 30, 1), ...boughs(83, 0, -740, 0.7, 260, 30, 1)], "#A08A74")}{Crown(bs, LEAF_D)}
            {rep(spots(13, 85, bs, 0.75), ([x, y], i) => <g>{Shape(`M ${f1(x - 40)} ${f1(y + 40)} Q ${f1(x - 46)} ${f1(y - 60)} ${f1(x)} ${f1(y - 110)} Q ${f1(x + 46)} ${f1(y - 60)} ${f1(x + 40)} ${f1(y + 40)} Q ${f1(x)} ${f1(y + 56)} ${f1(x - 40)} ${f1(y + 40)} Z`, i % 2 ? c : lt(c, 0.2), { sw: 5 })}
              {rep([[-14, -20], [12, -50], [-6, 10]] as const, ([dx, dy]) => <circle cx={f1(x + dx)} cy={f1(y + dy)} r={10} fill={lt(c, 0.45)} stroke={INK} strokeWidth={2.5} />)}</g>)}</g>)}
          {Fall(t, 7, 87, -500, 500, -800, -20, 80, (x, y, r) => Petal(x, y, r, c))}
          {Tuft(-140, 1)}{Tuft(130, 1.1)}
        </g>
      );
    } },
  "milk-flower-tree": { d: "tall Hanoi milk-flower tree (cây hoa sữa) with tiered whorls of glossy leaves and creamy flower clusters, autumn evening (Hà Nội street in autumn)", r: "blocking",
    g: { w: 1200, h: 1900, top: 1000, cover: true },
    b: (t) => {
      const tiers = [[-620, 520], [-920, 460], [-1200, 380], [-1460, 300], [-1700, 200]] as const;
      return (
        <g>
          {Trunk(70, 30, 1800, "#8E8678", 0, 0)}{BarkMarks(1500, 60, "#8E8678", 8, 12)}
          {rep(tiers, ([y, r], i) => Sway(t, 0, y + 60, 0.5 + i * 0.15, i * 0.6, <g>
            {Stroke(`M -${r * 0.8} ${y + 30} Q 0 ${y - 20} ${r * 0.8} ${y + 30}`, "#8E8678", 16, 10)}
            {Crown([[-r * 0.55, y, r * 0.32], [0, y - r * 0.1, r * 0.36], [r * 0.55, y, r * 0.32]], i % 2 ? LEAF_D : "#4F8A3E")}
            {rep(spots(5, 91 + i, [[-r * 0.55, y - 20, r * 0.3], [0, y - r * 0.12, r * 0.33], [r * 0.55, y - 20, r * 0.3]], 0.7), ([x, yy]) => <g>{rep([[-16, 0], [14, -8], [0, -22], [4, 12]] as const, ([dx, dy]) => <circle cx={f1(x + dx)} cy={f1(yy + dy)} r={15} fill="#F2EBC8" stroke={INK} strokeWidth={3} />)}</g>)}</g>))}
          {Tuft(-120, 1)}{Tuft(100, 1)}
        </g>
      );
    } },
  "golden-ginkgo-tree": { d: "tall conical ginkgo tree turned bright gold in autumn, fan-shaped yellow leaves fluttering onto a golden carpet (autumn temple, Korea, Japan)", r: "blocking",
    g: { w: 1100, h: 1800, top: 1000, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#F2C230", "#F6D04A", "#E8A82A"]);
      const bs: B3 = [[0, -1560, 180], [-140, -1360, 210], [150, -1340, 210], [-250, -1120, 230], [240, -1100, 230], [0, -1200, 230], [-300, -900, 190], [300, -880, 190], [0, -950, 240]];
      const fan = (x: number, y: number, r: number, cc: string) => <path d={`M ${f1(x)} ${f1(y)} L ${f1(x - 16)} ${f1(y - 18)} Q ${f1(x)} ${f1(y - 30)} ${f1(x + 16)} ${f1(y - 18)} Z`} fill={cc} stroke={INK} strokeWidth={3} strokeLinejoin="round" transform={`rotate(${f1(r)} ${f1(x)} ${f1(y)})`} />;
      return (
        <g>
          <path d="M -540 0 Q -300 -50 0 -44 Q 300 -50 540 0 Z" fill={c} {...s} strokeWidth={6} />
          {Trunk(70, 30, 1500, "#6A5A4A", 0, 0)}
          {Sway(t, 0, -800, 0.5, 0, <g>{Branches([...boughs(93, 0, -760, -1.0, 280, 26, 1, 0.4), ...boughs(95, 0, -900, 1.0, 260, 24, 1, 0.4)], "#6A5A4A")}{Crown(bs, c)}
            {rep(spots(18, 97, bs, 0.8), ([x, y], i) => fan(x, y, i * 41, i % 2 ? lt(c, 0.35) : dk(c, 0.12)))}</g>)}
          {Fall(t, 12, 99, -520, 520, -1100, -40, 110, (x, y, r) => fan(x, y, r, c))}
        </g>
      );
    } },
  "royal-palm-tree": { d: "very tall royal palm (cau vua) with a smooth pale-grey bulging trunk, green crownshaft and arching fronds tossing in the wind (boulevard, resort, palace avenue)", r: "blocking",
    g: { w: 1000, h: 2100, top: 1500, cover: true },
    b: (t) => (
      <g>
        {Shape("M -70 0 Q -64 -40 -56 -200 Q -84 -700 -50 -1500 Q -46 -1620 -40 -1700 L 40 -1700 Q 46 -1620 50 -1500 Q 84 -700 56 -200 Q 64 -40 70 0 Z", "#C8C2B6", { hi: "M -40 -300 Q -64 -800 -34 -1500", shade: "M 30 -200 Q 64 -700 36 -1500 L 50 -1500 Q 84 -700 56 -200 Z" })}
        {rep(range(14), (i) => L(`M ${-58 + Math.sin(i) * 4} ${-120 - i * 100} q 58 -8 116 0`, 3, "#8E887C"))}
        {Shape("M -42 -1700 Q -50 -1850 -20 -1930 L 20 -1930 Q 50 -1850 42 -1700 Z", "#7AA84A", { hi: "M -26 -1720 Q -32 -1830 -12 -1900" })}
        {Sway(t, 0, -1930, 2.2, 0, <g>{rep([-165, -135, -105, -70, -35, 0, 35, 70, 105, 135, 165], (a, i) => {
          const r = (a * Math.PI) / 180, len = 420 - Math.abs(a) * 0.5, ex = len * Math.sin(r), ey = -1930 - len * Math.cos(r) * 0.55 + Math.abs(Math.sin(r)) * 160;
          const d = `M 0 -1930 Q ${f1(ex * 0.6)} ${f1(-1930 - len * 0.6)} ${f1(ex)} ${f1(ey)}`;
          return <g>{Stroke(d, i % 2 ? LEAF_D : LEAF, 14, 8)}{rep(range(7), (k) => { const u = (k + 1.5) / 9, bx = 2 * (1 - u) * u * ex * 0.6 + u * u * ex, by = (1 - u) * (1 - u) * -1930 + 2 * (1 - u) * u * (-1930 - len * 0.6) + u * u * ey;
            return <path d={`M ${f1(bx)} ${f1(by)} l ${f1(Math.sign(ex || 1) * 26)} 70 M ${f1(bx)} ${f1(by)} l ${f1(-Math.sign(ex || 1) * 18)} 76`} stroke={i % 2 ? LEAF_D : LEAF} strokeWidth={10} strokeLinecap="round" fill="none" />; })}</g>;
        })}</g>)}
        {Tuft(-80, 1)}{Tuft(80, 1)}
      </g>
    ) },
  "baobab-tree": { d: "giant baobab tree with a fat bottle-shaped trunk and short stubby root-like branches, a few leaf tufts (African savanna, Madagascar, Le Petit Prince)", r: "blocking",
    g: { w: 1200, h: 1500, top: 1100, cover: true },
    b: (t) => (
      <g>
        <path d="M -580 0 Q -300 -40 0 -36 Q 300 -40 580 0 Z" fill={SAND} {...s} strokeWidth={6} />
        {Sway(t, 0, -1100, 0.4, 0, <g>{Branches([...boughs(101, -80, -1100, -0.9, 220, 50, 2, 0.6), ...boughs(103, 80, -1100, 0.9, 220, 50, 2, 0.6), ...boughs(107, 0, -1120, 0, 200, 46, 1, 0.6)], "#A08470")}
          {rep([[-400, -1290], [-200, -1380], [60, -1430], [300, -1340], [430, -1240]] as const, ([x, y]) => Crown([[x, y, 70], [x + 50, y + 10, 50]], "#7FA850", 5))}</g>)}
        {Shape("M -330 0 Q -420 -400 -300 -760 Q -220 -1000 -150 -1120 L 150 -1120 Q 220 -1000 300 -760 Q 420 -400 330 0 Z", "#A08470",
          { hi: "M -280 -200 Q -340 -500 -240 -800", shade: "M 140 -1000 Q 250 -800 300 -500 Q 340 -200 300 0 L 330 0 Q 420 -400 300 -760 Q 220 -1000 150 -1120 Z" })}
        {rep([-180, -60, 70, 190], (x, i) => L(`M ${x} -60 Q ${x * 1.3} -500 ${x * 0.6} ${-1000 + i * 20}`, 4, "#7A6050"))}
      </g>
    ) },
  "giant-tree-fern": { d: "giant tree fern with a shaggy brown trunk and a crown of long arching feathery fronds, young fiddleheads curling (prehistoric jungle, rainforest, dinosaur world)", r: "blocking",
    g: { w: 1200, h: 1300, top: 800, cover: true },
    b: (t) => (
      <g>
        {Shape("M -60 0 Q -70 -400 -50 -820 L 50 -820 Q 70 -400 60 0 Z", "#5A3E2A", { hi: "M -36 -100 Q -44 -400 -30 -780" })}
        {rep(range(16), (i) => <path d={`M ${-56 + (i % 2) * 20} ${-30 - i * 50} l 18 22 l 18 -22 l 18 22 l 18 -22`} fill="none" stroke="#3A2618" strokeWidth={4} strokeLinejoin="round" />)}
        {Sway(t, 0, -820, 1.4, 0, <g>{rep([-160, -125, -90, -55, -20, 20, 55, 90, 125, 160], (a, i) => {
          const r = (a * Math.PI) / 180, len = 560 - Math.abs(a) * 0.4, ex = len * Math.sin(r), ey = -820 - len * Math.cos(r) * 0.5 + Math.abs(Math.sin(r)) * 200;
          const cx = ex * 0.5, cy = -820 - len * 0.55, col = i % 2 ? "#4F8F45" : "#6FAE4E";
          return <g>{rep(range(10), (k) => { const u = (k + 1) / 11, bx = 2 * (1 - u) * u * cx + u * u * ex, by = (1 - u) * (1 - u) * -820 + 2 * (1 - u) * u * cy + u * u * ey, ln = 120 * (1 - u * 0.55);
            return <g>{Leaf(bx, by, a + 60, ln, col, 0.3, 3)}{Leaf(bx, by, a - 60, ln, col, 0.3, 3)}</g>; })}
            <path d={`M 0 -820 Q ${f1(cx)} ${f1(cy)} ${f1(ex)} ${f1(ey)}`} fill="none" stroke="#3E6A2E" strokeWidth={6} strokeLinecap="round" /></g>;
        })}
          {rep([-30, 30], (x) => <path d={`M ${x} -830 q ${x * 0.3} -120 ${x * 1.6} -140 q 34 -4 30 30 q -4 26 -28 18`} fill="none" stroke="#7FB85A" strokeWidth={12} strokeLinecap="round" />)}</g>)}
        {rep([-260, 240], (x) => <g>{Leaf(x, 0, -30, 220, LEAF_D, 0.25)}{Leaf(x, 0, 25, 200, LEAF, 0.25)}</g>)}
      </g>
    ) },
  // ── orchard & plantation trees (Vietnam) ───────────────────────────────────────────────────────────────────────────
  "durian-tree": { d: "tall durian tree (cây sầu riêng) with long horizontal branches and big spiky green durians hanging from them (Mekong orchard, Đắk Lắk garden)", r: "blocking",
    g: { w: 1300, h: 2000, top: 1100, cover: true },
    b: (t) => {
      const layers = [[-760, 560], [-1080, 500], [-1380, 420], [-1660, 300]] as const;
      return (
        <g>
          {Trunk(70, 34, 1800, "#7A5A44", 0, 0)}{BarkMarks(1600, 60, "#7A5A44", 9, 14)}
          {rep(layers, ([y, r], i) => Sway(t, 0, y, 0.4 + 0.15 * i, i, <g>
            {Stroke(`M ${-r} ${y + 40} Q 0 ${y - 30} ${r} ${y + 40}`, "#7A5A44", 26, 12)}
            {Crown([[-r * 0.6, y - 60, r * 0.3], [0, y - 120, r * 0.34], [r * 0.6, y - 60, r * 0.3]], i % 2 ? "#4F8A3E" : LEAF_D)}
            {rep([-r * 0.75, -r * 0.35, r * 0.4, r * 0.8].slice(0, i < 3 ? 4 : 2), (x, k) => <g>{L(`M ${f1(x)} ${y + 20} L ${f1(x)} ${y + 70}`, 5, "#5A3A22")}
              {Shape(spiky(x, y + 130, 46, 60, 14, 0.18), k % 2 ? "#8AA040" : "#9CB04A", { sw: 5 })}<ellipse cx={f1(x - 12)} cy={y + 115} rx={12} ry={20} fill="#C4D070" /></g>)}</g>))}
          {Tuft(-120, 1)}{Tuft(110, 1)}
        </g>
      );
    } },
  "jackfruit-tree": { d: "jackfruit tree (cây mít) with huge bumpy green-yellow jackfruits growing straight off the trunk and thick branches (village garden, Southern orchard)", r: "blocking",
    g: { w: 1200, h: 1700, top: 950, cover: true },
    b: (t) => {
      const bs: B3 = [[-300, -1250, 220], [0, -1420, 240], [300, -1260, 220], [-80, -1150, 230], [180, -1080, 180]];
      const fruit = (x: number, y: number, k: number, ph: number) => (
        <g transform={`rotate(${sw(t, 1.5, ph).toFixed(2)} ${x} ${y})`}>{L(`M ${x} ${y} L ${x} ${y + 30}`, 8, "#5A4A2A")}
          {Shape(`M ${x - 60 * k} ${y + 100 * k} Q ${x - 66 * k} ${y + 20} ${x} ${y + 24} Q ${x + 66 * k} ${y + 20} ${x + 60 * k} ${y + 100 * k} Q ${x + 56 * k} ${y + 220 * k} ${x} ${y + 226 * k} Q ${x - 56 * k} ${y + 220 * k} ${x - 60 * k} ${y + 100 * k} Z`, "#A8B848", { hi: `M ${x - 40 * k} ${y + 70 * k} Q ${x - 44 * k} ${y + 140 * k} ${x - 30 * k} ${y + 190 * k}` })}
          {rep(range(9), (i) => <circle cx={f1(x + (i % 3 - 1) * 30 * k)} cy={f1(y + (70 + Math.floor(i / 3) * 50) * k)} r={5} fill="#6E7A2A" />)}</g>
      );
      return (
        <g>
          {Trunk(90, 46, 1000, "#6E5040", 0, 10)}{BarkMarks(900, 80, "#6E5040", 6, 15)}
          {Sway(t, 0, -980, 0.5, 0, <g>{Branches([...boughs(111, 0, -980, -0.8, 300, 44, 1), ...boughs(113, 0, -980, 0.8, 300, 44, 1)], "#6E5040")}{Crown(bs, "#3E7A3A")}</g>)}
          {fruit(-90, -700, 1.1, 0)}{fruit(96, -560, 1, 1.5)}{fruit(-84, -380, 0.9, 3)}{fruit(70, -900, 0.8, 2)}
          {Tuft(-160, 1)}{Tuft(150, 1.1)}
        </g>
      );
    } },
  "guava-tree": { d: "low spreading guava tree (cây ổi) with a smooth mottled trunk and small round green and yellow guavas, the kind kids climb (backyard, village garden)", r: "blocking",
    g: { w: 1200, h: 1250, top: 600, cover: true },
    b: (t) => {
      const bs: B3 = [[-380, -850, 190], [-120, -1000, 220], [180, -980, 220], [420, -830, 180], [20, -820, 200]];
      return (
        <g>
          {Shape("M -110 0 Q -60 -20 -60 -200 Q -60 -360 -40 -440 L 50 -440 Q 64 -300 60 -200 Q 60 -20 110 0 Z", "#B49470", { hi: "M -40 -60 Q -44 -260 -28 -420" })}
          {rep(range(5), (i) => <ellipse cx={f1(-20 + hash(5, i) * 40)} cy={f1(-80 - i * 70)} rx={18} ry={24} fill="#D8C29C" stroke={INK} strokeWidth={3} />)}
          {Sway(t, 0, -440, 0.6, 0, <g>{Branches([...boughs(121, 0, -430, -1.0, 320, 34, 2, 0.5), ...boughs(123, 0, -430, 0.95, 320, 34, 2, 0.5), ...boughs(127, 0, -440, 0.05, 260, 30, 1)], "#B49470")}{Crown(bs, "#5E9A44")}
            {rep(spots(14, 129, bs, 0.8), ([x, y], i) => <g>{C(x, y, 22, i % 3 ? "#B8D45A" : "#F2D45A", 4)}<path d={`M ${f1(x - 5)} ${f1(y + 18)} l 5 6 l 5 -6`} fill="none" stroke={INK} strokeWidth={3} /></g>)}</g>)}
          {Tuft(-160, 1)}{Tuft(150, 1)}
        </g>
      );
    } },
  "pomelo-tree": { d: "pomelo tree (cây bưởi) with a dark glossy crown and big pale-green pomelos, some wrapped in paper bags (Biên Hòa, Đoan Hùng orchard, Mid-Autumn)", r: "blocking",
    g: { w: 1200, h: 1300, top: 700, cover: true },
    b: (t) => {
      const bs: B3 = [[-360, -860, 200], [-100, -1030, 230], [200, -1000, 230], [420, -840, 180], [40, -820, 220], [-260, -700, 150]];
      return (
        <g>
          {Trunk(60, 34, 560, "#6A5A44", 0, 10)}
          {Sway(t, 0, -560, 0.5, 0, <g>{Branches([...boughs(131, 0, -540, -0.9, 260, 30, 1), ...boughs(133, 0, -540, 0.9, 260, 30, 1)], "#6A5A44")}{Crown(bs, "#3E7A3A")}
            {rep(spots(8, 137, bs, 0.75), ([x, y], i) => i % 4 === 3
              ? Shape(`M ${f1(x - 40)} ${f1(y - 30)} L ${f1(x + 40)} ${f1(y - 30)} L ${f1(x + 50)} ${f1(y + 60)} Q ${f1(x)} ${f1(y + 70)} ${f1(x - 50)} ${f1(y + 60)} Z`, PAPER2, { sw: 5 })
              : <g>{Shape(`M ${f1(x)} ${f1(y - 50)} Q ${f1(x + 30)} ${f1(y - 50)} ${f1(x + 50)} ${f1(y + 10)} Q ${f1(x + 50)} ${f1(y + 60)} ${f1(x)} ${f1(y + 60)} Q ${f1(x - 50)} ${f1(y + 60)} ${f1(x - 50)} ${f1(y + 10)} Q ${f1(x - 30)} ${f1(y - 50)} ${f1(x)} ${f1(y - 50)} Z`, i % 2 ? "#C8DC6A" : "#B4D05A", { sw: 5, hi: `M ${f1(x - 30)} ${f1(y)} Q ${f1(x - 30)} ${f1(y + 30)} ${f1(x - 14)} ${f1(y + 44)}` })}
                {Leaf(x, y - 48, 30, 40, LEAF, 0.35, 3)}</g>)}</g>)}
          {Tuft(-120, 1)}{Tuft(120, 1)}
        </g>
      );
    } },
  "lychee-tree": { d: "dense lychee tree (cây vải thiều) loaded with clusters of ripe red lychees (Lục Ngạn, Bắc Giang orchard in June)", r: "blocking",
    g: { w: 1300, h: 1400, top: 750, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#D8323A", "#E8484A", "#C02A3A"]);
      const bs: B3 = [[-420, -880, 200], [-180, -1060, 240], [140, -1100, 240], [420, -900, 210], [0, -880, 240], [-300, -720, 150], [300, -720, 150]];
      return (
        <g>
          {Trunk(78, 40, 560, "#5E4A3A", 0, -10)}
          {Sway(t, 0, -560, 0.5, 0, <g>{Branches([...boughs(141, 0, -540, -0.95, 300, 36, 1), ...boughs(143, 0, -540, 0.95, 300, 36, 1)], "#5E4A3A")}{Crown(bs, "#3E7A3A")}
            {rep(spots(13, 147, bs, 0.82), ([x, y]) => <g>{L(`M ${f1(x)} ${f1(y - 30)} L ${f1(x)} ${f1(y - 6)}`, 4, "#5A4A2A")}
              {rep([[-16, 0], [16, 0], [0, 18], [-10, 32], [12, 30]] as const, ([dx, dy]) => <circle cx={f1(x + dx)} cy={f1(y + dy)} r={14} fill={c} stroke={INK} strokeWidth={3} strokeDasharray="5 3" />)}</g>)}</g>)}
          {Tuft(-120, 1)}{Tuft(120, 1)}
        </g>
      );
    } },
  "rubber-tree-row": { d: "row of slim rubber trees (cao su) with spiral tapping cuts, white latex dripping into little cups, crowns high above (Bình Phước rubber plantation)", r: "blocking",
    g: { w: 1500, h: 1800, top: 1200, cover: true },
    b: (t) => (
      <g>
        <path d="M -740 0 Q -400 -24 0 -20 Q 400 -24 740 0 Z" fill="#9A7A4A" {...s} strokeWidth={5} />
        {rep([-480, 0, 480], (x, i) => <g>
          {Sway(t, x, -1100, 0.7, i * 1.2, <g>{Branches([...boughs(151 + i, x, -1150, -0.5, 200, 20, 1, 0.5), ...boughs(155 + i, x, -1150, 0.5, 200, 20, 1, 0.5)], "#8A7A66")}
            {Crown([[x - 180, -1450, 140], [x, -1560, 170], [x + 180, -1450, 140], [x, -1380, 150]], i % 2 ? LEAF_D : "#4F8A3E")}</g>)}
          {Shape(`M ${x - 46} 0 Q ${x - 40} -600 ${x - 26} -1180 L ${x + 26} -1180 Q ${x + 40} -600 ${x + 46} 0 Z`, "#8A7A66", { hi: `M ${x - 28} -60 Q ${x - 24} -600 ${x - 14} -1140` })}
          {rep(range(4), (k) => <path d={`M ${x - 40} ${-300 - k * 36} L ${x + 40} ${-340 - k * 36}`} stroke="#5A4A3A" strokeWidth={5} />)}
          <path d={`M ${x + 40} -340 L ${x + 40} -250`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" />
          {Shape(`M ${x + 14} -250 L ${x + 66} -250 L ${x + 58} -210 L ${x + 22} -210 Z`, "#E8E2D2", { sw: 4 })}
          {L(`M ${x + 40} -250 L ${x + 40} -${f1(232 + 10 * ((t * 0.8 + i * 0.3) % 1))}`, 5, WHITE)}
        </g>)}
      </g>
    ) },
  // ── crops & farm plots ───────────────────────────────────────────────────────────────────────────────────────────
  "coffee-bushes-ripe": { d: "two coffee bushes (cây cà phê) with glossy leaves and branches lined with clusters of red and green coffee cherries (Buôn Ma Thuột farm at harvest)", r: "",
    g: { w: 1000, h: 640, cover: true },
    b: (t) => (
      <g>
        <path d="M -500 0 Q -250 -26 0 -20 Q 250 -26 500 0 Z" fill="#9A5A38" {...s} strokeWidth={5} />
        {rep([-240, 240], (cx, i) => <g>
          {Rod(cx, 0, cx, -560, "#7A5A44", 16)}
          {Sway(t, cx, -40, 0.8, i * 2, <g>{rep(range(5), (k) => {
            const y = -140 - k * 96, len = 230 - k * 30;
            return <g>{rep([-1, 1], (d) => <g>{Stroke(`M ${cx} ${y} Q ${cx + d * len * 0.5} ${y - 30} ${cx + d * len} ${y + 20}`, "#7A5A44", 8, 6)}
              {rep(range(3), (j) => { const u = (j + 1) / 3.6, x = cx + d * len * u, yy = y - 10 + u * 10;
                return <g>{Leaf(x, yy, d * 60, 80, j % 2 ? LEAF_D : "#3E7A3A", 0.36, 3)}{Leaf(x, yy, d * 120, 76, "#4F8A3E", 0.36, 3)}
                  {rep([[-10, 0], [8, 2], [0, 14]] as const, ([dx, dy], q) => <circle cx={f1(x + dx)} cy={f1(yy + 10 + dy)} r={10} fill={(j + q + k) % 3 ? "#C8262E" : "#7AA83A"} stroke={INK} strokeWidth={2.5} />)}</g>; })}</g>)}</g>;
          })}</g>)}
        </g>)}
      </g>
    ) },
  "pepper-vine-poles": { d: "black-pepper vines (hồ tiêu) climbing tall posts in a column of dark leaves, green and red pepper spikes dangling (Phú Quốc, Gia Lai pepper garden)", r: "",
    g: { w: 1000, h: 1050, cover: true },
    b: (t) => (
      <g>
        <path d="M -500 0 Q -250 -24 0 -20 Q 250 -24 500 0 Z" fill="#8A5A3A" {...s} strokeWidth={5} />
        {rep([-320, 0, 320], (x, i) => <g>
          {Box(x - 22, -1000, 44, 1000, "#A8A49A", { sw: 6 })}
          {Sway(t, x, 0, 0.5, i, <g>{Crown([[x - 40, -880, 90], [x + 40, -760, 100], [x - 30, -620, 100], [x + 30, -480, 100], [x - 20, -340, 100], [x + 10, -200, 90]], i % 2 ? "#3E7A3A" : "#4F8A3E")}
            {rep(range(9), (k) => { const px = x - 80 + (k % 3) * 80, py = -820 + Math.floor(k / 3) * 230 + (k % 2) * 40;
              return <g>{L(`M ${px} ${py} l 0 18`, 3, "#3E5A2A")}<rect x={px - 9} y={py + 14} width={18} height={70} rx={9} fill={k % 4 === 1 ? "#D23A2E" : "#6E9A3A"} stroke={INK} strokeWidth={3} strokeDasharray="8 4" /></g>; })}</g>)}
        </g>)}
      </g>
    ) },
  "dragon-fruit-poles": { d: "dragon-fruit cactus (thanh long) on concrete posts with a tyre ring on top, three-sided stems cascading down and bright pink fruits, a bulb on each post lit at night to force flowering (Bình Thuận farm)", r: "",
    g: { w: 1100, h: 760, cover: true },
    b: (t, _v, night) => (
      <g>
        <path d="M -550 0 Q -275 -24 0 -20 Q 275 -24 550 0 Z" fill={SAND} {...s} strokeWidth={5} />
        {rep([-330, 330], (x, i) => <g>
          {Box(x - 26, -560, 52, 560, "#B4B0A6", { sw: 6 })}
          
          {rep(range(9), (k) => { const a = -150 + k * 37.5, r = (a * Math.PI) / 180, ex = x + 220 * Math.sin(r), dx = sw(t, 8, k + i);
            return Stroke(`M ${x} -600 Q ${f1(x + 160 * Math.sin(r))} -${f1(700 + 40 * Math.cos(r))} ${f1(ex + dx)} -${f1(520 - Math.abs(Math.sin(r)) * 200)}`, k % 2 ? "#5E9A3A" : "#7AB04A", 26, 8);
          })}
          <ellipse cx={x} cy={-590} rx={90} ry={34} fill={"#2A2E35"} {...s} />
          {Rod(x, -620, x, -680, METAL_D, 6)}{night && Glow(x, -700, 130, "#FFE08A", 0.9)}<circle cx={x} cy={-700} r={20} fill={night ? "#FFF0B0" : "#F4F0E0"} {...s} strokeWidth={4} />
          {rep([-170, -90, 100, 180], (dx, k) => { const fx = x + dx, fy = -420 + (k % 2) * 60;
            return <g>{Shape(`M ${fx} ${fy - 50} Q ${fx + 42} ${fy - 40} ${fx + 40} ${fy} Q ${fx + 36} ${fy + 44} ${fx} ${fy + 46} Q ${fx - 36} ${fy + 44} ${fx - 40} ${fy} Q ${fx - 42} ${fy - 40} ${fx} ${fy - 50} Z`, "#E0307A", { sw: 5, hi: `M ${fx - 24} ${fy - 10} Q ${fx - 24} ${fy + 14} ${fx - 12} ${fy + 28}` })}
              {rep([[-30, -10, -60], [30, -10, 60], [0, -44, 0], [-20, 24, -40], [22, 24, 40]] as const, ([a, b, r]) => <path d={`M ${fx + a} ${fy + b} q ${r * 0.3} -22 ${r * 0.5} -26`} fill="none" stroke="#7AB04A" strokeWidth={8} strokeLinecap="round" />)}</g>; })}
        </g>)}
      </g>
    ) },
  "cassava-patch": { d: "patch of cassava plants (khoai mì / sắn) on knobby stems topped with star-shaped hand leaves, a pulled root lying by the mound (midland farm, hillside field)", r: "noblock",
    g: { w: 900, h: 640, cover: true },
    b: (t) => {
      const hand = (x: number, y: number, k: number, c: string) => <g>{rep([-70, -35, 0, 35, 70], (a) => Leaf(x, y, a, 120 * k * (a === 0 ? 1.1 : 1), c, 0.2, 3))}</g>;
      return (
        <g>
          <path d="M -450 0 Q -300 -60 -100 -50 Q 100 -70 300 -50 Q 420 -40 450 0 Z" fill={SOIL} {...s} strokeWidth={5} />
          {rep([-300, -100, 100, 300], (x, i) => { const h = 500 + (i % 2) * 70; return Sway(t, x, -40, 1.2, i, <g>
            {Stroke(`M ${x} -40 Q ${x + 20} ${-h * 0.5} ${x - 10} ${-h}`, "#B8946A", 12, 7)}
            {rep(range(5), (k) => <path d={`M ${x - 10 + (k % 2) * 20} ${-90 - k * 70} l 8 0`} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}
            {hand(x - 10, -h, 1, i % 2 ? LEAF_D : LEAF)}{hand(x + 30, -h + 110, 0.8, "#4F8A3E")}{hand(x - 40, -h + 160, 0.7, "#5E9A44")}</g>); })}
          {Shape("M 200 -30 Q 260 -60 360 -40 Q 400 -20 350 -10 Q 260 -4 200 -30 Z", "#8A5A3A", { sw: 5 })}
        </g>
      );
    } },
  "purple-sugarcane-clump": { d: "clump of tall purple sugarcane (mía tím) with jointed dark-purple canes and long green leaf blades rustling (Tết market, riverside field, sugarcane juice)", r: "",
    g: { w: 700, h: 1100, cover: true },
    b: (t) => (
      <g>
        <path d="M -330 0 Q -150 -36 0 -30 Q 150 -36 330 0 Z" fill={SOIL} {...s} strokeWidth={5} />
        {rep([-200, -110, -30, 50, 130, 210], (x, i) => { const h = 820 + (i % 3) * 90, lean = (x / 200) * 60;
          return Sway(t, x, 0, 0.9, i * 0.8, <g>
            {Stroke(`M ${x} 0 L ${x + lean} ${-h}`, "#5A2A4A", 28, 8)}
            {rep(range(Math.floor(h / 120)), (k) => { const u = ((k + 1) * 120) / h; return <path d={`M ${f1(x + lean * u - 16)} ${f1(-h * u)} l 32 0`} stroke="#E0C8A0" strokeWidth={5} strokeLinecap="round" />; })}
            {rep([[-60, 330], [50, 360], [-20, 300], [80, 280]] as const, ([a, len], k) => { const bx = x + lean * (0.75 + k * 0.08), by = -h * (0.75 + k * 0.08);
              return <path d={`M ${f1(bx)} ${f1(by)} Q ${f1(bx + Math.sign(a) * len * 0.4)} ${f1(by - len * 0.5)} ${f1(bx + Math.sign(a) * len * 0.75)} ${f1(by - len * 0.1 + Math.abs(a) * 1.5)}`} fill="none" stroke={k % 2 ? LEAF : LEAF_D} strokeWidth={16} strokeLinecap="round" />; })}</g>); })}
      </g>
    ) },
  "sunflower-giants-row": { d: "row of giant sunflowers taller than a person, heavy heads nodding in the breeze (summer field, farm fence, Nghệ An sunflower field)", r: "",
    g: { w: 1000, h: 850, cover: true },
    b: (t) => (
      <g>
        {rep([-380, -190, 0, 190, 380], (x, i) => { const h = 680 + (i % 2) * 110;
          return Sway(t, x, 0, 1.4, i * 0.9, <g>
            {Stroke(`M ${x} 0 Q ${x + 14} ${-h * 0.5} ${x} ${-h}`, "#5E8A3A", 16, 8)}
            {Leaf(x, -h * 0.35, -60, 150, LEAF, 0.4)}{Leaf(x, -h * 0.55, 60, 140, LEAF_D, 0.4)}
            <g transform={`rotate(${(i % 2 ? 1 : -1) * 12} ${x} ${-h})`}>
              {Shape(petalRing(x, -h, 110, 16), "#F6C21E", { sw: 5 })}
              <path d={petalRing(x, -h, 80, 14)} fill="#F2A81E" stroke={INK} strokeWidth={3} />
              {C(x, -h, 58, "#6A3E1E", 5)}
              {rep(range(10), (k) => <circle cx={f1(x + 34 * Math.cos(k * 0.63))} cy={f1(-h + 34 * Math.sin(k * 0.63))} r={5} fill="#3A2210" />)}</g></g>); })}
      </g>
    ) },
  "lotus-stem-clump": { d: "clump of tall lotus (sen) rising from the water: big umbrella leaves on stems, pink blooms, buds and seed pods nodding (lotus pond in summer, Đồng Tháp, Huế)", r: "noblock",
    g: { w: 800, h: 700 },
    b: (t, v) => {
      const c = pick(v, ["#F08AA8", "#F4F0E8", "#E8607E"]);
      return (
        <g>
          {Pond(0, 400, 60, t, "#6FA8B8")}
          {rep([[-260, 460, "leaf"], [-120, 620, "flower"], [40, 540, "leaf"], [170, 660, "pod"], [280, 440, "leaf"], [-20, 380, "bud"], [120, 300, "leaf"], [-300, 280, "flower"]] as const, ([x, h, kind], i) =>
            Sway(t, x, -40, 1.3, i, <g>
              {Stroke(`M ${x} -40 Q ${x + 10} ${-h * 0.5} ${x} ${-h}`, "#6E9A3A", 10, 6)}
              {kind === "leaf" && <g>{Shape(`M ${x - 120} ${-h} Q ${x} ${-h - 70} ${x + 120} ${-h} Q ${x} ${-h + 34} ${x - 120} ${-h} Z`, i % 2 ? "#5E9A44" : "#4F8A3E", { hi: `M ${x - 80} ${-h - 14} Q ${x - 20} ${-h - 46} ${x + 40} ${-h - 36}` })}
                {L(`M ${x} ${-h - 20} L ${x - 80} ${-h + 4} M ${x} ${-h - 20} L ${x + 80} ${-h + 4}`, 3, dk("#4F8A3E", 0.3))}</g>}
              {kind === "flower" && <g>{rep([-50, -25, 25, 50, 0], (a, k) => Shape(`M ${x} ${-h + 10} Q ${x + Math.sin((a * Math.PI) / 180) * 120 - 40} ${-h - 50} ${x + Math.sin((a * Math.PI) / 180) * 90} ${-h - 110 + Math.abs(a)} Q ${x + Math.sin((a * Math.PI) / 180) * 120 + 40} ${-h - 50} ${x} ${-h + 10} Z`, k % 2 ? c : lt(c, 0.25), { sw: 4 }))}
                <ellipse cx={x} cy={-h - 40} rx={22} ry={12} fill="#F2D04A" stroke={INK} strokeWidth={3} /></g>}
              {kind === "bud" && Shape(`M ${x} ${-h - 90} Q ${x + 40} ${-h - 30} ${x + 24} ${-h} Q ${x} ${-h + 10} ${x - 24} ${-h} Q ${x - 40} ${-h - 30} ${x} ${-h - 90} Z`, c, { sw: 5, hi: `M ${x - 14} ${-h - 20} Q ${x - 14} ${-h - 50} ${x - 2} ${-h - 70}` })}
              {kind === "pod" && <g>{Shape(`M ${x - 40} ${-h - 50} L ${x + 40} ${-h - 50} Q ${x + 30} ${-h} ${x} ${-h} Q ${x - 30} ${-h} ${x - 40} ${-h - 50} Z`, "#8AA848", { sw: 5 })}
                {rep([-20, 0, 20], (dx) => <circle cx={x + dx} cy={-h - 40} r={6} fill="#3E5A2A" />)}</g>}</g>))}
        </g>
      );
    } },
  // ── garden pieces ────────────────────────────────────────────────────────────────────────────────────────────────
  "bougainvillea-wall-cascade": { d: "stucco garden wall with a tumbling cascade of bougainvillea (hoa giấy) pouring over the top and down one side (villa gate, Hội An lane, café front)", r: "blocking",
    g: { w: 1100, h: 900, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#D8307A", "#E85A2A", "#F2F0E8", "#B8389A"]);
      const bs: B3 = [[-420, -680, 120], [-220, -740, 140], [0, -720, 130], [220, -760, 140], [420, -700, 130], [460, -520, 110], [480, -340, 100], [-480, -560, 90]];
      return (
        <g>
          {Box(-520, -620, 1040, 620, "#E8D9B8", { sw: 7 })}
          {Box(-540, -650, 1080, 40, "#D6C49E", { sw: 6 })}
          <path d="M -500 -60 L 500 -60" stroke={dk("#E8D9B8", 0.15)} strokeWidth={6} />
          {rep([[-380, -420], [-100, -250], [200, -480]] as const, ([x, y]) => <path d={`M ${x} ${y} l 40 0 l 20 30`} fill="none" stroke={dk("#E8D9B8", 0.3)} strokeWidth={3} />)}
          {Stroke("M 500 0 Q 470 -300 480 -600 Q 400 -760 0 -700", "#6A4A30", 16, 8)}
          {Sway(t, 0, -650, 0.4, 0, <g>{Crown(bs.map(([x, y, r]) => [x, y, r * 0.95] as const), "#4F8A3E", 6)}
            {rep(spots(26, 171, bs, 0.85), ([x, y], i) => Crown([[x, y, 44]], i % 3 ? c : lt(c, 0.3), 4))}
            {rep(range(7), (i) => { const x = -440 + i * 140, len = 120 + hash(4, i) * 160, dx = sw(t, 14, i);
              return <g>{Stroke(`M ${x} -620 Q ${x + dx * 0.5} ${-620 + len * 0.5} ${x + dx} ${-620 + len}`, "#6A4A30", 6, 5)}{rep(range(3), (k) => <circle cx={f1(x + dx * (k + 1) / 3)} cy={f1(-620 + (len * (k + 1)) / 3)} r={22} fill={k % 2 ? c : lt(c, 0.2)} stroke={INK} strokeWidth={3.5} />)}</g>; })}</g>)}
        </g>
      );
    } },
  "marigold-pots-tet": { d: "row of glazed pots full of orange and yellow marigolds (cúc vạn thọ) set out for Tết by the door or the altar steps", r: "",
    g: { w: 760, h: 420 },
    b: (t) => (
      <g>
        {rep([[-250, "#2F5FA8", "#F2A21E"], [0, "#C8352E", "#F6C21E"], [250, "#2F5FA8", "#E8792A"]] as const, ([x, pc, fc], i) => <g>
          {Pot(x, 170, 170, pc, GOLD)}
          {Sway(t, x, -190, 1, i, <g>{Crown([[x - 60, -250, 60], [x + 60, -250, 60], [x, -280, 66]], LEAF_D, 5)}
            {rep([[-70, -270], [-20, -320], [40, -300], [80, -250], [-40, -230], [20, -250], [-90, -220], [90, -210]] as const, ([dx, dy], k) => Pom(x + dx, dy, 30, k % 2 ? fc : lt(fc, 0.15)))}</g>)}
        </g>)}
      </g>
    ) },
  "chrysanthemum-pot-pair": { d: "pair of big pots of yellow chrysanthemums (cúc đại đóa) staked on bamboo hoops with red ribbons, flanking a doorway for Tết", r: "",
    g: { w: 900, h: 620 },
    b: (t, v) => {
      const fc = pick(v, ["#F6C21E", "#F2E6C8", "#E8792A"]);
      return (
        <g>
          {rep([-260, 260], (x, i) => <g>
            {Pot(x, 230, 220, "#7A4E8C", GOLD)}
            {Sway(t, x, -246, 0.8, i * 2, <g>
              <ellipse cx={x} cy={-420} rx={190} ry={150} fill="none" stroke={BAMBOO2} strokeWidth={8} />
              {Crown([[x - 110, -380, 80], [x + 110, -380, 80], [x, -450, 100], [x, -330, 90]], "#4F8A3E", 6)}
              {rep([[-130, -420], [-60, -500], [30, -520], [120, -450], [-90, -340], [0, -400], [90, -350], [150, -340], [-160, -330]] as const, ([dx, dy], k) => Pom(x + dx, dy, 42, k % 2 ? fc : lt(fc, 0.2)))}
              {Shape(`M ${x - 20} -260 L ${x + 20} -260 L ${x + 34} -200 L ${x} -224 L ${x - 34} -200 Z`, RED, { sw: 4 })}</g>)}
          </g>)}
        </g>
      );
    } },
  "orchid-rack": { d: "slatted wooden orchid rack (giàn lan) with hanging pots of dendrobium and phalaenopsis orchids, purple and white sprays swaying (orchid lover's balcony, nursery)", r: "blocking",
    g: { w: 1000, h: 1000 },
    b: (t, v) => {
      const cs = pick(v, [["#B85ACB", "#F4F0F4", "#E070B0"], ["#F4F0F4", "#F6D04A", "#D85A9A"]] as const);
      return (
        <g>
          {rep([-440, 440], (x) => Box(x - 22, -900, 44, 900, WOOD, { grain: "v", sw: 6 }))}
          {Box(-480, -940, 960, 44, WOOD_D, { grain: "h", sw: 6 })}
          {rep(range(7), (i) => Box(-460 + i * 150, -960, 24, 26, WOOD_L, { sw: 4, flat: true }))}
          {Box(-440, -300, 880, 34, WOOD_D, { grain: "h", sw: 6 })}
          {rep([-300, -100, 100, 300], (x, i) => { const y = -700 + (i % 2) * 90;
            return Sway(t, x, -900, 2.4, i, <g>
              {L(`M ${x} -900 L ${x - 30} ${y - 70} M ${x} -900 L ${x + 30} ${y - 70}`, 3, METAL_D)}
              {Shape(`M ${x - 50} ${y - 70} L ${x + 50} ${y - 70} L ${x + 40} ${y} L ${x - 40} ${y} Z`, "#8A6A44", { sw: 5 })}
              {L(`M ${x - 46} ${y - 44} L ${x + 46} ${y - 44} M ${x - 44} ${y - 22} L ${x + 44} ${y - 22}`, 3)}
              {Leaf(x - 10, y - 70, -60, 110, LEAF, 0.3)}{Leaf(x + 10, y - 70, 70, 100, LEAF_D, 0.3)}
              {Stroke(`M ${x} ${y - 70} Q ${x + 60} ${y - 220} ${x + 120} ${y - 130}`, "#6E8A3A", 5, 5)}
              {rep(range(4), (k) => { const u = (k + 1.3) / 4.6, fx = x + 120 * u + 10, fy = y - 70 - 150 * Math.sin(Math.PI * u * 0.9);
                return Flower5(fx, fy, 30, cs[(k + i) % 3]!, k % 2 ? "#F6D04A" : "#C83A6A"); })}</g>); })}
          {rep([-300, 0, 300], (x, i) => <g>{Pot(x, 110, 90, i % 2 ? "#3D6B8F" : "#E8E2D2", "#C8352E")}
            <g>{rep([-50, 0, 50], (a, k) => Leaf(x, -116, a, 90 + k * 10, k % 2 ? LEAF : LEAF_D, 0.3))}</g></g>)}
        </g>
      );
    } },
  "bonsai-bench": { d: "brick-and-plank display bench with three bonsai in glazed trays: a windswept pine, a banyan with aerial roots and a flowering azalea (bonsai garden, old man's courtyard)", r: "blocking",
    g: { w: 1100, h: 700, seat: 300 },
    b: (t) => (
      <g>
        {rep([-420, 420], (x) => <g>{Box(x - 60, -280, 120, 280, "#B5643C", { sw: 6 })}{Stones(x - 60, -280, 120, 280, "#B5643C", { row: 46, minW: 50, maxW: 70, seed: x > 0 ? 3 : 5, rx: 3 })}</g>)}
        {Box(-520, -320, 1040, 44, WOOD, { grain: "h", sw: 7 })}
        {/* pine */}
        {Box(-430, -360, 200, 40, "#3D6B8F", { rx: 6, sw: 5 })}
        {Stroke("M -340 -360 Q -360 -440 -300 -480 Q -240 -510 -280 -580 Q -300 -620 -220 -640", "#6A4A30", 22, 8)}
        {Sway(t, -300, -480, 1, 0, <g>{rep([[-200, -660, 60], [-330, -540, 55], [-240, -480, 45]] as const, ([x, y, r]) => Shape(`M ${x - r * 1.6} ${y + 14} Q ${x} ${y - r} ${x + r * 1.6} ${y + 14} Q ${x} ${y + 30} ${x - r * 1.6} ${y + 14} Z`, "#3E6A3A", { sw: 5 }))}</g>)}
        {/* banyan */}
        {Box(-90, -360, 180, 40, "#B5643C", { rx: 6, sw: 5 })}
        {Shape("M -50 -360 Q -30 -420 -40 -480 L 40 -480 Q 30 -420 50 -360 Z", "#8A7A66", { sw: 5 })}
        {Sway(t, 0, -480, 1, 1, <g>{Crown([[-70, -540, 60], [20, -580, 70], [80, -520, 55]], LEAF_D, 5)}{rep([-80, -40, 50, 86], (x) => L(`M ${x} -510 L ${x + 4} -380`, 4, "#8A7A66"))}</g>)}
        {/* azalea */}
        {Box(230, -360, 200, 40, "#E8E2D2", { rx: 6, sw: 5 })}
        {Stroke("M 330 -360 Q 320 -420 300 -450 M 330 -380 Q 350 -430 380 -460", "#6A4A30", 12, 7)}
        {Sway(t, 330, -400, 1, 2, <g>{Crown([[280, -480, 60], [340, -520, 70], [400, -480, 60]], "#4F8A3E", 5)}
          {rep([[260, -500], [300, -540], [350, -560], [400, -520], [330, -480], [380, -470], [420, -500], [290, -460]] as const, ([x, y]) => Flower5(x, y, 22, "#F07A9C", "#FFFFFF"))}</g>)}
        {Tuft(-200, 0.9)}{Tuft(200, 0.9)}
      </g>
    ) },
  "raised-veg-beds": { d: "two wooden raised vegetable beds with cabbages, lettuce, spring onions and a staked tomato plant with red tomatoes (home garden, rooftop garden, farm stay)", r: "",
    g: { w: 1200, h: 520 },
    b: (t) => (
      <g>
        {rep([-300, 300], (cx, i) => <g>
          {Box(cx - 270, -150, 540, 150, WOOD, { grain: "h", sw: 7 })}
          <path d={`M ${cx - 260} -150 Q ${cx} -176 ${cx + 260} -150 Z`} fill={SOIL} {...s} strokeWidth={5} />
          {i === 0
            ? rep([-180, -60, 60, 180], (dx, k) => k % 2
              ? Sway(t, cx + dx, -160, 1.5, k, <g>{rep([-30, -14, 0, 14, 30], (a) => Stroke(`M ${cx + dx} -160 Q ${cx + dx + a} -240 ${cx + dx + a * 1.8} -300`, "#5E9A44", 8, 5))}</g>)
              : <g>{Crown([[cx + dx - 30, -200, 44], [cx + dx + 30, -200, 44], [cx + dx, -230, 52]], "#9CC45A", 5)}<circle cx={cx + dx} cy={-212} r={26} fill="#C8E07A" stroke={INK} strokeWidth={4} /></g>)
            : <g>{rep([-200, -110], (dx) => <g>{Crown([[cx + dx - 26, -190, 40], [cx + dx + 26, -190, 40], [cx + dx, -214, 44]], "#7AB04A", 5)}</g>)}
              {Rod(cx + 120, -150, cx + 120, -470, BAMBOO2, 10)}
              {Sway(t, cx + 120, -160, 1, 2, <g>{Crown([[cx + 80, -300, 60], [cx + 160, -360, 60], [cx + 100, -410, 50], [cx + 150, -240, 50]], LEAF_D, 5)}
                {rep([[cx + 70, -260], [cx + 170, -300], [cx + 110, -360], [cx + 180, -400]] as const, ([x, y]) => <g>{C(x, y, 24, "#D8402F", 4)}<path d={`M ${x - 10} ${y - 22} l 10 6 l 10 -6`} stroke={LEAF_D} strokeWidth={5} fill="none" /></g>)}</g>)}</g>}
        </g>)}
      </g>
    ) },
  "pumpkin-vine-trellis": { d: "flat bamboo trellis (giàn bí) roofed with big pumpkin leaves and yellow flowers, pumpkins hanging under it and one fat pumpkin on the ground (village garden, farmhouse yard)", r: "blocking",
    g: { w: 1200, h: 800, cover: true },
    b: (t) => (
      <g>
        {rep([-520, -170, 170, 520], (x) => Rod(x, 0, x, -640, BAMBOO2, 18))}
        {Rod(-560, -640, 560, -640, BAMBOO2, 14)}
        {rep([-400, -270, -40, 80, 300, 420], (x) => Rod(x, -660, x + 20, -620, BAMBOO2, 8))}
        {rep([-170, 520], (x) => Stroke(`M ${x} 0 Q ${x - 40} -300 ${x + 10} -630`, "#5E8A3A", 8, 5))}
        {Sway(t, 0, -650, 0.3, 0, <g>{Crown([[-440, -690, 80], [-250, -710, 90], [-60, -700, 90], [130, -715, 95], [320, -700, 90], [490, -690, 75]], "#5E9A44", 6)}
          {rep([[-380, -740], [-120, -760], [220, -770], [440, -730]] as const, ([x, y]) => <g>{Shape(`M ${x} ${y + 20} L ${x - 30} ${y - 20} L ${x - 8} ${y - 10} L ${x} ${y - 34} L ${x + 8} ${y - 10} L ${x + 30} ${y - 20} Z`, "#F6C21E", { sw: 4 })}</g>)}</g>)}
        {rep([[-330, -560, 1], [60, -520, 1.2], [380, -580, 0.9]] as const, ([x, y, k], i) => <g transform={`rotate(${sw(t, 2, i).toFixed(2)} ${x} -640)`}>
          {L(`M ${x} -640 L ${x} ${y - 50 * k}`, 5, "#5E8A3A")}
          {Shape(`M ${x} ${y - 50 * k} Q ${x + 70 * k} ${y - 50 * k} ${x + 70 * k} ${y + 20} Q ${x + 60 * k} ${y + 80 * k} ${x} ${y + 80 * k} Q ${x - 60 * k} ${y + 80 * k} ${x - 70 * k} ${y + 20} Q ${x - 70 * k} ${y - 50 * k} ${x} ${y - 50 * k} Z`, i % 2 ? "#8AA848" : "#E8892A", { sw: 5, hi: `M ${x - 40 * k} ${y} Q ${x - 44 * k} ${y + 40 * k} ${x - 24 * k} ${y + 60 * k}` })}
          {L(`M ${x} ${y - 40 * k} Q ${x - 20 * k} ${y + 20} ${x} ${y + 76 * k} M ${x} ${y - 40 * k} Q ${x + 20 * k} ${y + 20} ${x} ${y + 76 * k}`, 3, INK)}</g>)}
        {Shape("M 240 0 Q 160 -10 160 -80 Q 170 -160 280 -160 Q 400 -160 400 -80 Q 400 -10 320 0 Z", "#E8792A", { hi: "M 190 -60 Q 200 -120 250 -140" })}
        {L("M 280 -160 Q 270 -60 280 0 M 330 -160 Q 350 -60 330 0", 4)}{Rod(300, -160, 310, -190, "#5E8A3A", 10)}
      </g>
    ) },
  "rose-bush-hedge": { d: "low hedge of rose bushes covered in red, pink and white roses (palace garden, park border, Đà Lạt rose garden)", r: "",
    g: { w: 1000, h: 480, cover: true },
    b: (t, v) => {
      const cs = pick(v, [["#D8263A", "#F07A9C", "#FAF0F0"], ["#F2C230", "#E8892A", "#F07A9C"]] as const);
      const bs: B3 = [[-400, -170, 120], [-200, -220, 150], [0, -200, 140], [200, -230, 150], [400, -180, 120], [-300, -110, 100], [300, -110, 100]];
      const rose = (x: number, y: number, c: string) => <g>{C(x, y, 30, c, 4)}<path d={`M ${f1(x - 14)} ${f1(y + 4)} Q ${f1(x - 10)} ${f1(y - 18)} ${f1(x + 8)} ${f1(y - 14)} Q ${f1(x + 18)} ${f1(y)} ${f1(x + 2)} ${f1(y + 10)} Q ${f1(x - 8)} ${f1(y + 4)} ${f1(x - 2)} ${f1(y - 4)}`} fill="none" stroke={dk(c, 0.35)} strokeWidth={4} strokeLinecap="round" /></g>;
      return (
        <g>
          {Sway(t, 0, 0, 0.4, 0, <g>{Crown(bs, "#3E7A3A")}{rep(spots(18, 181, bs, 0.82), ([x, y], i) => rose(x, y, cs[i % 3]!))}</g>)}
          <path d="M -500 0 L 500 0" stroke={SOIL} strokeWidth={12} />
        </g>
      );
    } },
  "hedge-maze-section": { d: "section of a clipped green hedge maze: tall box-hedge walls with a gap, a gravel path leading in and a stone ball on a plinth (palace garden, labyrinth game, Alice)", r: "blocking",
    g: { w: 1400, h: 700, cover: true },
    b: () => {
      const hedge = (x: number, w: number, h: number, c: string) => <g>{Box(x, -h, w, h, c, { rx: 30, sw: 7 })}
        {rep(range(Math.floor(w / 90) * 3), (i) => <path d={`M ${f1(x + 30 + ((i * 97) % (w - 60)))} ${f1(-h + 30 + ((i * 61) % (h - 60)))} q 10 -10 20 0`} fill="none" stroke={dk(c, 0.3)} strokeWidth={3.5} strokeLinecap="round" />)}</g>;
      return (
        <g>
          {hedge(-560, 300, 520, "#4F8A3E")}{hedge(260, 300, 520, "#4F8A3E")}
          {hedge(-700, 160, 620, "#3E7A3A")}{hedge(540, 160, 620, "#3E7A3A")}
          {hedge(-260, 520, 460, "#2E6A34")}
          {Shape("M -260 0 L 260 0 L 160 -40 L -160 -40 Z", "#D8C8A0", { sw: 5 })}
          {rep(range(10), (i) => <circle cx={f1(-180 + hash(1, i) * 360)} cy={f1(-8 - hash(2, i) * 26)} r={5} fill="#A89A78" />)}
          {Box(-620, -100, 90, 100, STONE_L, { sw: 5 })}<circle cx={-575} cy={-150} r={50} fill={STONE} {...s} />
          <path d="M -600 -170 q 14 -18 34 -16" stroke={WHITE} strokeWidth={6} fill="none" opacity={0.8} strokeLinecap="round" />
        </g>
      );
    } },
  "garden-pond-stone-rim": { d: "small garden pond ringed with rounded stones, water-lily pads with a flower, irises at one end and a little bamboo spout trickling in (house garden, courtyard, zen)", r: "noblock",
    g: { w: 1100, h: 420 },
    b: (t) => (
      <g>
        {Pond(0, 470, 90, t, "#5E9AB8")}
        {rep([[-200, -110, 70], [60, -80, 60], [220, -130, 50]] as const, ([x, y, r], i) => <g>{Shape(`M ${x} ${y} L ${x + r} ${y - 6} A ${r} ${r * 0.4} 0 1 1 ${x + r} ${y + 6} Z`, i % 2 ? "#5E9A44" : "#6FAE4E", { sw: 5 })}</g>)}
        {Flower5(60, -96, 28, "#F4A0C0", "#F6D04A")}
        {rep(range(14), (i) => { const a = (i / 14) * Math.PI, x = -480 * Math.cos(a), y = -90 - 70 * Math.sin(a) * 0 + (i % 2) * 6, big = i % 3 === 0;
          return <ellipse cx={f1(x)} cy={f1(y < -90 ? y : -30 - (i % 2) * 6)} rx={big ? 60 : 44} ry={big ? 34 : 26} fill={i % 2 ? STONE : STONE_L} {...s} strokeWidth={5} />; })}
        {rep([[-520, -110], [500, -120]] as const, ([x, y], i) => <ellipse cx={x} cy={y} rx={70} ry={44} fill={i ? STONE_D : STONE} {...s} strokeWidth={5} />)}
        {rep([-420, -380, -340], (x, i) => <g>{Leaf(x, -100, -10 + i * 10, 230, LEAF_D, 0.12, 3)}{i === 1 && Flower5(x + 4, -320, 26, "#6A5ACD", "#F6D04A")}</g>)}
        {Rod(440, -150, 440, -330, BAMBOO2, 18)}{Rod(440, -320, 340, -290, BAMBOO2, 14)}
        {Stroke(`M 334 -290 Q ${320 + 3 * Math.sin(t * 6)} -230 318 -110`, "#BFE4F4", 6, 4)}
      </g>
    ) },
  "garden-tools-compost-corner": { d: "garden corner with a slatted wooden compost bin, a rake and spade leaning on it, a green watering can, a flower-pot stack and a bag of soil (home garden, allotment)", r: "beside",
    g: { w: 900, h: 640 },
    b: (_t, v) => {
      const can = pick(v, ["#3E8A3C", "#2F7FD0", "#C8352E"]);
      return (
        <g>
          {Box(-380, -380, 420, 380, WOOD, { grain: "h", sw: 7 })}
          {rep(range(5), (i) => <path d={`M -380 ${-60 - i * 70} L 40 ${-60 - i * 70}`} stroke={dk(WOOD, 0.4)} strokeWidth={8} />)}
          <path d="M -370 -380 Q -260 -450 -160 -410 Q -60 -460 30 -380 Z" fill={SOIL} {...s} strokeWidth={6} />
          {rep([[-300, -420], [-120, -430], [-20, -400]] as const, ([x, y], i) => Leaf(x, y, i * 50 - 50, 60, i % 2 ? "#C8A040" : LEAF, 0.35, 3))}
          {Rod(60, -10, 130, -600, WOOD_L, 12)}{Box(90, -640, 90, 22, METAL_D, { sw: 4 })}{rep(range(6), (i) => L(`M ${96 + i * 15} -620 l 0 34`, 5))}
          {Rod(166, -110, 210, -470, WOOD_L, 12)}{Shape("M 134 -110 L 198 -110 L 200 -30 Q 166 0 132 -30 Z", METAL, { sw: 5, hi: "M 146 -96 L 146 -40" })}
          {Shape("M 230 0 L 230 -150 Q 300 -180 370 -150 L 370 0 Z", can, { hi: "M 248 -20 L 248 -136" })}
          {Rod(370, -120, 440, -220, can, 14)}{Shape("M 430 -230 L 470 -250 L 468 -200 Z", can, { sw: 4 })}
          {Stroke("M 260 -170 Q 300 -250 340 -170", can, 10, 6)}
          {rep([0, 1, 2], (i) => Shape(`M ${-60 + i * 6} ${-i * 38 - 4} L ${40 + i * 6} ${-i * 38 - 4} L ${30 + i * 6} ${-i * 38 - 44} L ${-50 + i * 6} ${-i * 38 - 44} Z`, "#B5643C", { sw: 4 }))}
          {Shape("M -460 0 Q -470 -120 -430 -160 L -390 -160 Q -360 -120 -370 0 Z", "#6A5A3A", { sw: 5 })}
        </g>
      );
    } },
  "polytunnel-greenhouse": { d: "arched polytunnel greenhouse (nhà màng) seen from the end: plastic film over steel hoops, door open on rows of seedlings and hanging tomato vines (Đà Lạt farm, hi-tech vegetable farm)", r: "blocking",
    g: { w: 1500, h: 820 },
    b: (_t, _v, night) => (
      <g>
        {Shape("M -720 0 L -720 -360 Q -700 -780 0 -800 Q 700 -780 720 -360 L 720 0 Z", "#E2EEF0", { hi: "M -680 -380 Q -660 -720 -100 -760" })}
        {rep([-540, -300, 300, 540], (x) => L(`M ${x} 0 L ${x} ${f1(-360 - (1 - (x / 720) ** 2) * 430)}`, 4, "#A8BCC0"))}
        {L("M -720 -360 L 720 -360", 4, "#A8BCC0")}
        {Box(-200, -560, 400, 560, "#7A9A6A", { sw: 6 })}
        {night && <rect x={-200} y={-560} width={400} height={560} fill="#FFE8A0" opacity={0.85} />}
        {rep([-120, 0, 120], (x) => <g>{Rod(x, -540, x, -180, METAL_D, 4)}
          {Crown([[x - 20, -470, 40], [x + 20, -400, 40], [x - 10, -320, 40], [x + 10, -240, 36]], "#4F8A3E", 4)}
          {rep([[-26, -430], [22, -350], [-12, -270]] as const, ([dx, dy]) => C(x + dx, dy, 12, "#D8402F", 3))}</g>)}
        {Shape("M -200 0 L 200 0 L 120 -80 L -120 -80 Z", SOIL, { sw: 4 })}
        {rep([-70, 0, 70], (x) => Leaf(x, -70, 0, 40, LEAF_L, 0.4, 3))}
        {Box(-232, -580, 32, 580, METAL, { sw: 5 })}{Box(200, -580, 32, 580, METAL, { sw: 5 })}
        {Box(-560, -580, 180, 300, "#C8DEE2", { sw: 5 })}{Box(380, -580, 180, 300, "#C8DEE2", { sw: 5 })}
        {Glint(-520, -520, 1.2)}
      </g>
    ) },
  "desert-cactus-cluster": { d: "desert cactus group on a sandy mound: a tall saguaro with arms, a prickly-pear pad cactus with fruit, a round barrel cactus with a pink flower, sun-bleached rocks (Wild West, desert, Ninh Thuận dunes)", r: "blocking",
    g: { w: 1100, h: 1050, cover: true },
    b: (t) => {
      const G = "#5E9A54";
      return (
        <g>
          <path d="M -550 0 Q -380 -110 -100 -100 Q 200 -130 420 -80 Q 520 -50 550 0 Z" fill={SAND} {...s} strokeWidth={6} />
          {Shape("M -80 -80 L -80 -900 Q -80 -980 0 -980 Q 80 -980 80 -900 L 80 -80 Z", G, { hi: "M -50 -120 L -50 -900" })}
          {Shape("M -80 -500 L -200 -500 Q -260 -500 -260 -560 L -260 -760 Q -260 -810 -215 -810 Q -170 -810 -170 -760 L -170 -590 L -80 -590 Z", G, { hi: "M -240 -580 L -240 -770" })}
          {Shape("M 80 -400 L 190 -400 Q 250 -400 250 -460 L 250 -620 Q 250 -670 205 -670 Q 160 -670 160 -620 L 160 -490 L 80 -490 Z", G, { hi: "M 180 -500 L 180 -630" })}
          {rep([-40, 0, 40], (x) => L(`M ${x} -120 L ${x} -940`, 3, dk(G, 0.3)))}
          {Flower5(0, -990, 26, WHITE, "#F6D04A")}
          {Sway(t, 300, -100, 0.4, 0, <g>{rep([[300, -220, 90, 120, 0], [220, -380, 70, 95, -25], [390, -400, 70, 95, 25], [300, -520, 60, 80, 0]] as const, ([x, y, rx, ry, r], i) =>
            <g transform={`rotate(${r} ${x} ${y})`}>{Shape(`M ${x} ${y - ry} Q ${x + rx} ${y - ry} ${x + rx} ${y} Q ${x + rx} ${y + ry} ${x} ${y + ry} Q ${x - rx} ${y + ry} ${x - rx} ${y} Q ${x - rx} ${y - ry} ${x} ${y - ry} Z`, i % 2 ? "#7AAE5A" : "#6AA04E", { sw: 6 })}
              {rep(range(5), (k) => <circle cx={f1(x + (hash(i, k) - 0.5) * rx * 1.2)} cy={f1(y + (hash(i, k + 9) - 0.5) * ry * 1.2)} r={4} fill="#F2E6B0" stroke={INK} strokeWidth={1.5} />)}</g>)}
            {rep([[250, -605], [300, -612], [350, -600]] as const, ([x, y]) => <ellipse cx={x} cy={y} rx={16} ry={20} fill="#C8306A" {...s} strokeWidth={4} />)}</g>)}
          {Shape(spiky(-380, -170, 90, 80, 16, 0.07), "#4E8A4A", { sw: 6 })}
          {rep([-50, -20, 20, 50], (x) => L(`M ${-380 + x} -240 Q ${-380 + x * 1.6} -170 ${-380 + x} -100`, 3, dk("#4E8A4A", 0.3)))}
          {Flower5(-380, -252, 28, "#F07AA8", "#F6D04A")}
          {rep([[-520, -40, 60], [480, -40, 50], [-200, -60, 40]] as const, ([x, y, r]) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#D8C8A8" {...s} strokeWidth={5} />)}
        </g>
      );
    } },
  "moss-boulder-ferns": { d: "big mossy boulder you can sit on, ferns sprouting around it and little mushrooms at the foot (forest clearing, mountain trail, fairy forest)", r: "seat",
    g: { w: 900, h: 560, seat: 430 },
    b: (t) => (
      <g>
        {Shape("M -360 0 Q -400 -200 -280 -360 Q -140 -460 60 -450 Q 260 -440 340 -300 Q 400 -160 370 0 Z", STONE, { hi: "M -320 -160 Q -280 -320 -140 -400", shade: "M 200 -400 Q 340 -300 370 -150 Q 380 -60 370 0 L 250 0 Q 300 -200 200 -400 Z" })}
        {Shape("M -290 -350 Q -140 -470 60 -455 Q 250 -445 330 -320 Q 250 -380 120 -380 Q 60 -340 -20 -390 Q -120 -360 -200 -380 Q -250 -340 -290 -350 Z", MOSS, { sw: 6 })}
        {rep([[-200, -300], [80, -330], [220, -260], [-80, -200]] as const, ([x, y]) => <path d={`M ${x} ${y} q 30 -14 60 0`} fill="none" stroke={MOSS} strokeWidth={14} strokeLinecap="round" />)}
        {L("M -100 -250 L -40 -150 L -60 -60 M 120 -300 L 150 -200", 4, STONE_D)}
        {rep([[-420, 1], [400, -1], [-330, 1]] as const, ([x, d], i) => Sway(t, x, 0, 1.6, i, <g>{rep([-40, -10, 20, 50], (a, k) => {
          const r = ((a * d) * Math.PI) / 180, len = 260 - k * 20, ex = x + len * Math.sin(r), ey = -len * Math.cos(r);
          return <g>{rep(range(6), (q) => { const u = (q + 1) / 7, bx = x + (ex - x) * u, by = ey * u; return <g>{Leaf(bx, by, a * d + 60, 50 * (1 - u * 0.5), k % 2 ? LEAF : LEAF_D, 0.3, 2.5)}{Leaf(bx, by, a * d - 60, 50 * (1 - u * 0.5), k % 2 ? LEAF : LEAF_D, 0.3, 2.5)}</g>; })}
            <path d={`M ${x} 0 L ${f1(ex)} ${f1(ey)}`} stroke="#3E6A2E" strokeWidth={5} fill="none" strokeLinecap="round" /></g>;
        })}</g>))}
        {rep([[200, 1], [250, 0.7], [-230, 0.8]] as const, ([x, k]) => <g>{Shape(`M ${x - 8 * k} 0 L ${x - 8 * k} ${-50 * k} L ${x + 8 * k} ${-50 * k} L ${x + 8 * k} 0 Z`, PAPER2, { sw: 4 })}
          {Shape(`M ${x - 36 * k} ${-46 * k} Q ${x} ${-100 * k} ${x + 36 * k} ${-46 * k} Z`, "#C8352E", { sw: 4 })}<circle cx={x - 10 * k} cy={-66 * k} r={6 * k} fill={WHITE} /></g>)}
      </g>
    ) },
};
