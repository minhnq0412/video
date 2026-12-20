/** batch 23 (2026-12-13): Vietnamese highlands, ethnic-minority villages and craft villages — stilt-house corn eave,
 *  terrace steps, gong rack (cồng chiêng), rice-wine jar (rượu cần), brocade loom, indigo vats, a water-powered rice
 *  pounder, Hmong piston bellows; craft-village set pieces (Bát Tràng dragon kiln and drying pots, conical-hat making,
 *  bamboo weaving, lacquer panels, salt pans, fish-sauce barrels, drying squid, Quảng Phú Cầu incense fans, noodle
 *  racks, Hội An silk lanterns, wood carving); and village animals as set pieces (Ỉ pig family, resting cow, goat on a
 *  rock, grazing pony, sleeping dog, cat on a wall, crowing rooster, geese, pigeon loft, koi pool, songbird cage, log
 *  beehive, dragonflies over reeds). Drawn with mat.tsx. */
import React from "react";
import { BAMBOO, BAMBOO_D, CREAM, GOLD, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, PINK, type PropDef, RED, RED_D, STONE, STONE_D, STONE_L, STRAW, Steam, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, L, rep, range, s } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, Stones, Tuft, dk, lt, pick } from "./mat";

const BRONZE = "#C08E34", EARTH = "#8A6A44", THATCH = "#B8935A", INDIGO = "#1F3A6B", ROPE = "#B89A6A";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (twig, rope, straw): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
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
/** a corn cob hanging from its tie at (x, y), husks peeled up */
const Cob = (x: number, y: number, len: number, c: string, rot = 0) => (
  <g transform={`rotate(${rot} ${x} ${y})`}>
    {rep([-1, 1], (d) => <path d={`M ${x} ${y + 6} Q ${x + d * 34} ${y - 14} ${x + d * 24} ${y - 52} Q ${x + d * 8} ${y - 22} ${x} ${y + 6} Z`} fill="#E8DDB0" {...s} strokeWidth={4} />)}
    <ellipse cx={x} cy={y + 14 + len / 2} rx={15} ry={len / 2} fill={c} {...s} strokeWidth={5} />
    {rep(range(Math.floor(len / 16)), (i) => <path d={`M ${x - 12} ${y + 24 + i * 16} Q ${x} ${y + 30 + i * 16} ${x + 12} ${y + 24 + i * 16}`} fill="none" stroke={dk(c, 0.35)} strokeWidth={2.5} />)}
    <path d={`M ${x - 6} ${y + 26} L ${x - 6} ${y + len}`} stroke={lt(c, 0.5)} strokeWidth={4} strokeLinecap="round" />
  </g>
);
/** a horse facing left: legs, body, tail (head and neck drawn by the caller) */
const HorseBody = (t: number, c: string, mane: string) => (
  <g>
    {rep([[-112, 0.15], [138, 0.15]] as const, ([x, k]) => Rod(x + 18, -250, x + 22, -22, dk(c, k), 22))}
    <g transform={`rotate(${sway(t, 12)} 196 -335)`}>
      {Shape("M 196 -342 Q 246 -300 236 -190 Q 226 -168 208 -190 Q 214 -284 184 -322 Z", mane, { sw: 6 })}
    </g>
    {Shape("M -170 -300 Q -172 -372 -90 -378 L 120 -372 Q 202 -366 202 -300 Q 202 -242 150 -236 L -130 -236 Q -168 -246 -170 -300 Z", c,
      { shade: "M -160 -262 Q 0 -240 196 -270 L 150 -236 L -130 -236 Z", hi: "M -140 -340 Q -100 -366 -40 -366" })}
    {rep([-120, 132], (x) => Rod(x, -250, x - 2, -22, c, 22))}
    {rep([-130, -94, 122, 160], (x) => <rect x={x - 16} y={-24} width={30} height={24} rx={5} fill="#2A2420" {...s} strokeWidth={4} />)}
  </g>
);
/** a village pig facing right, standing at x, scale k */
const Pig = (x: number, k: number, c: string, bob = 0) => (
  <g transform={`translate(${x} ${-bob}) scale(${k})`}>
    <path d="M -196 -112 q -30 -6 -22 -30 q 8 -12 18 0" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    {rep([-150, -116, 34, 66], (lx) => Rod(lx, -78, lx, -12, dk(c, 0.1), 18))}
    {Shape("M -200 -118 Q -200 -196 -130 -192 Q -70 -170 -10 -186 L 40 -192 Q 96 -186 104 -136 Q 108 -88 72 -68 Q 0 -26 -84 -38 Q -156 -50 -184 -82 Q -200 -96 -200 -118 Z", c,
      { shade: "M -170 -70 Q -80 -30 0 -40 Q 50 -50 80 -74 Q 0 -32 -84 -38 Q -150 -48 -170 -70 Z", hi: "M -176 -150 Q -160 -182 -126 -182" })}
    {Shape("M 76 -176 Q 140 -194 160 -140 L 178 -126 Q 184 -104 166 -98 L 122 -92 Q 84 -100 78 -138 Z", c, { sw: 6 })}
    <ellipse cx={176} cy={-114} rx={9} ry={15} fill={lt(c, 0.25)} {...s} strokeWidth={4} />
    <circle cx={174} cy={-120} r={2.5} fill={INK} /><circle cx={176} cy={-108} r={2.5} fill={INK} />
    <path d="M 104 -176 L 134 -196 L 128 -160 Z" fill={dk(c, 0.15)} {...s} strokeWidth={4} />
    <circle cx={132} cy={-140} r={4.5} fill={INK} />
    {L("M 100 -124 q 10 6 20 0 M 104 -112 q 10 6 20 0", 3, dk(c, 0.5))}
  </g>
);
/** a pigeon standing at (x, y), facing right when d = 1, head bobbing by bob */
const Pigeon = (x: number, y: number, k: number, d: number, bob = 0, c = "#8E96A6") => (
  <g transform={`translate(${x} ${y}) scale(${d * k} ${k})`}>
    <path d="M -4 -4 L -6 0 M 6 -4 L 8 0" stroke="#D86A6A" strokeWidth={4} strokeLinecap="round" />
    <path d="M -22 -20 L -48 -10 L -40 -26 Z" fill={dk(c, 0.25)} {...s} strokeWidth={4} />
    <ellipse cx={0} cy={-22} rx={28} ry={18} fill={c} {...s} strokeWidth={4} />
    <path d="M -18 -26 Q 0 -36 16 -22" fill="none" stroke={dk(c, 0.3)} strokeWidth={3.5} strokeLinecap="round" />
    <g transform={`translate(${bob} 0)`}>
      <ellipse cx={18} cy={-36} rx={10} ry={12} fill="#6E8A8A" {...s} strokeWidth={4} />
      <circle cx={24} cy={-48} r={11} fill={lt(c, 0.05)} {...s} strokeWidth={4} />
      <path d="M 33 -50 L 44 -46 L 33 -43 Z" fill="#E8B04A" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
      <circle cx={27} cy={-51} r={2.6} fill={INK} />
    </g>
  </g>
);
/** a hanging Hội An silk lantern: cord from (x, top), swaying */
const SilkLantern = (t: number, x: number, top: number, c: string, night: boolean, ph = 0) => (
  <g transform={`rotate(${sway(t, 4, ph)} ${x} ${top})`}>
    {night && Glow(x, top + 76, 90, "#FFB84A", 1.1)}
    <path d={`M ${x} ${top} L ${x} ${top + 22}`} stroke={INK} strokeWidth={4} />
    {Box(x - 14, top + 20, 28, 12, GOLD, { sw: 4, flat: true })}
    <ellipse cx={x} cy={top + 78} rx={40} ry={48} fill={night ? lt(c, 0.35) : c} {...s} strokeWidth={5} />
    {rep([-24, 0, 24], (dx) => <path d={`M ${x + dx * 0.4} ${top + 32} Q ${x + dx * 1.5} ${top + 78} ${x + dx * 0.4} ${top + 124}`} fill="none" stroke={dk(c, 0.35)} strokeWidth={3} />)}
    <path d={`M ${x - 24} ${top + 60} Q ${x - 28} ${top + 78} ${x - 22} ${top + 98}`} fill="none" stroke={lt(c, 0.5)} strokeWidth={5} strokeLinecap="round" />
    {Box(x - 14, top + 122, 28, 10, GOLD, { sw: 4, flat: true })}
    {Stroke(`M ${x} ${top + 132} L ${x} ${top + 166}`, RED, 5, 4)}
  </g>
);
/** a clay pot standing at (x, b): 0 = round jar, 1 = vase, 2 = bowl */
const Pot = (x: number, b: number, w: number, h: number, kind: number, c: string) => {
  const d = kind === 0
    ? `M ${x - w * 0.28} ${b - h} L ${x + w * 0.28} ${b - h} Q ${x + w * 0.3} ${b - h * 0.85} ${x + w * 0.5} ${b - h * 0.55} Q ${x + w * 0.55} ${b - h * 0.15} ${x + w * 0.3} ${b} L ${x - w * 0.3} ${b} Q ${x - w * 0.55} ${b - h * 0.15} ${x - w * 0.5} ${b - h * 0.55} Q ${x - w * 0.3} ${b - h * 0.85} ${x - w * 0.28} ${b - h} Z`
    : kind === 1
    ? `M ${x - w * 0.22} ${b - h} L ${x + w * 0.22} ${b - h} Q ${x + w * 0.08} ${b - h * 0.8} ${x + w * 0.12} ${b - h * 0.65} Q ${x + w * 0.5} ${b - h * 0.4} ${x + w * 0.32} ${b} L ${x - w * 0.32} ${b} Q ${x - w * 0.5} ${b - h * 0.4} ${x - w * 0.12} ${b - h * 0.65} Q ${x - w * 0.08} ${b - h * 0.8} ${x - w * 0.22} ${b - h} Z`
    : `M ${x - w * 0.5} ${b - h} L ${x + w * 0.5} ${b - h} Q ${x + w * 0.45} ${b} ${x + w * 0.2} ${b} L ${x - w * 0.2} ${b} Q ${x - w * 0.45} ${b} ${x - w * 0.5} ${b - h} Z`;
  return (
    <g>
      {Shape(d, c, { sw: 5, hi: `M ${x - w * 0.3} ${b - h * 0.5} Q ${x - w * 0.32} ${b - h * 0.3} ${x - w * 0.22} ${b - h * 0.14}` })}
      <ellipse cx={x} cy={b - h} rx={kind === 2 ? w * 0.5 : w * 0.25} ry={kind === 2 ? 9 : 6} fill={dk(c, 0.3)} {...s} strokeWidth={4} />
      {kind !== 2 && L(`M ${x - w * 0.38} ${b - h * 0.42} Q ${x} ${b - h * 0.36} ${x + w * 0.38} ${b - h * 0.42}`, 3, dk(c, 0.35))}
    </g>
  );
};
/** sector (or ring sector between r0 and r1) of a fan centred at (cx, cy), from angle a0 to a1 degrees (0 = right, 90 = up) */
const sector = (cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) => {
  const p = (r: number, a: number) => `${(cx + r * Math.cos((a * Math.PI) / 180)).toFixed(1)} ${(cy - r * Math.sin((a * Math.PI) / 180)).toFixed(1)}`;
  return r0 <= 0
    ? `M ${cx} ${cy} L ${p(r1, a1)} A ${r1} ${r1} 0 0 1 ${p(r1, a0)} Z`
    : `M ${p(r0, a1)} L ${p(r1, a1)} A ${r1} ${r1} 0 0 1 ${p(r1, a0)} L ${p(r0, a0)} A ${r0} ${r0} 0 0 0 ${p(r0, a1)} Z`;
};
/** a small fish (koi / drying fish) centred at (x, y), heading deg, length len */
const Koi = (x: number, y: number, deg: number, len: number, c: string, spot: string) => (
  <g transform={`translate(${x} ${y}) rotate(${deg})`}>
    <path d={`M ${-len * 0.42} 0 L ${-len * 0.62} ${-len * 0.16} L ${-len * 0.58} 0 L ${-len * 0.62} ${len * 0.16} Z`} fill={c} {...s} strokeWidth={3} />
    <ellipse cx={0} cy={0} rx={len * 0.45} ry={len * 0.16} fill={c} {...s} strokeWidth={3.5} />
    <ellipse cx={len * 0.05} cy={-len * 0.03} rx={len * 0.14} ry={len * 0.08} fill={spot} />
    <circle cx={len * 0.3} cy={-len * 0.05} r={2.4} fill={INK} />
  </g>
);

export const EXTRA23: Record<string, PropDef> = {
  // ── highland village ───────────────────────────────────────────────────────
  "corn-drying-eave": { d: "stilt-house eave section with bundles of corn cobs hanging from the beam to dry above the raised floor (bắp treo gác nhà sàn)", r: "blocking",
    g: { w: 580, h: 550 },
    b: (t, v) => {
      const cs = pick(v, [["#F2B632", "#E8A020", "#F2C94C"], ["#F2C94C", "#E9E2C8", "#F0B429"], ["#F0B429", "#7A4E8C", "#E9E2C8"]] as const);
      return (
        <g>
          {rep([-240, -120, 120, 240], (x) => Rod(x, 0, x, -200, WOOD_D, x % 240 ? 18 : 24))}
          {Box(-226, -444, 452, 240, "#D8C27A", { grain: "v" })}
          {rep(range(9), (i) => L(`M ${-200 + i * 50} -440 L ${-200 + i * 50} -208`, 3, BAMBOO_D))}
          {rep([-240, 240], (x) => Rod(x, -200, x, -470, WOOD_D, 24))}
          {Box(-280, -214, 560, 28, WOOD, { grain: "h" })}
          {rep([-200, -80, 40, 160], (x) => <rect x={x} y={-186} width={40} height={14} fill={WOOD_D} {...s} strokeWidth={4} />)}
          {Box(-292, -470, 584, 24, WOOD_D)}
          {Shape("M -300 -458 L 300 -458 L 254 -548 L -254 -548 Z", THATCH, { shade: "M -296 -470 L 296 -470 L 300 -458 L -300 -458 Z", hi: "M -240 -536 L 230 -536" })}
          {rep(range(12), (i) => L(`M ${-280 + i * 50} -462 L ${-246 + i * 44} -540`, 3, dk(THATCH, 0.35)))}
          {rep([-180, -105, -30, 45, 120, 190], (x, i) => {
            const r = sway(t, 3, i);
            return (
              <g transform={`rotate(${r} ${x} -446)`}>
                {L(`M ${x} -446 L ${x} -414`, 4, ROPE)}
                {Cob(x - 14, -414, 104, cs[i % 3]!, 8)}
                {Cob(x + 14, -414, 96, cs[(i + 1) % 3]!, -8)}
                {Cob(x, -408, 112, cs[(i + 2) % 3]!, 0)}
              </g>
            );
          })}
        </g>
      );
    } },
  "terrace-step-section": { d: "three steps of mountain rice terraces with earth banks and flooded paddies planted with rice (ruộng bậc thang)", r: "",
    g: { w: 780, h: 300 },
    b: (t, v) => {
      const ripe = pick(v, [false, false, true]);
      const field = ripe ? "#E2B851" : "#9CCFD8", rice = ripe ? "#C8962E" : LEAF;
      const tiers = [[-300, 350, -190, 56, 34, 14], [-350, 375, -100, 60, 30, 12], [-390, 390, 0, 70, 30, 0]] as const;
      return (
        <g>
          {rep(tiers, ([x0, x1, yb, hb, hw, bow], i) => {
            const mx = (x0 + x1) / 2, top = yb - hb;
            return (
              <g>
                {Shape(`M ${x0} ${top} Q ${mx} ${top - 22} ${x1} ${top} L ${x1} ${top - hw} Q ${mx} ${top - hw - 22} ${x0} ${top - hw} Z`, field, { sw: 5 })}
                {!ripe && rep(range(4), (k) => <path d={`M ${x0 + 60 + k * 170 + i * 30} ${top - hw * 0.45 - 10} q 30 -4 60 0`} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.7 + 0.2 * Math.sin(t * 2 + k)} />)}
                {rep(range(Math.floor((x1 - x0) / 40)), (k) => { const x = x0 + 22 + k * 40, y = top - 6 - 14 * Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 0.9;
                  return <path d={`M ${x - 7} ${y} q 2 -14 -4 -22 M ${x} ${y} q 0 -16 2 -26 M ${x + 7} ${y} q -2 -14 6 -22`} fill="none" stroke={rice} strokeWidth={4} strokeLinecap="round" />; })}
                {Shape(`M ${x0 - 4} ${yb} Q ${mx} ${yb - bow} ${x1 + 4} ${yb} L ${x1} ${top} Q ${mx} ${top - 22} ${x0} ${top} Z`, i === 2 ? EARTH : dk(EARTH, 0.06 * (2 - i)),
                  { shade: `M ${x0} ${yb - 16} Q ${mx} ${yb - bow - 16} ${x1} ${yb - 16} L ${x1 + 4} ${yb} Q ${mx} ${yb - bow} ${x0 - 4} ${yb} Z`, hi: `M ${x0 + 20} ${top + 8} Q ${mx - 100} ${top - 10} ${mx} ${top - 12}` })}
                {rep(range(5), (k) => <path d={`M ${x0 + 70 + k * 140} ${top + 10} q 6 ${hb * 0.4} -4 ${hb * 0.7}`} fill="none" stroke={dk(EARTH, 0.35)} strokeWidth={3} strokeLinecap="round" />)}
                {rep([x0 + 30, x1 - 40], (x) => Tuft(x, 0.6, LEAF_D))}
              </g>
            );
          })}
        </g>
      );
    } },
  "pack-horse-saddlebags": { d: "small highland pack horse with a brocade saddle blanket, woven saddle bags and a bundle tied on top, nodding and swishing its tail (ngựa thồ vùng cao)", r: "blocking",
    g: { w: 580, h: 540 },
    b: (t, v) => {
      const c = pick(v, ["#8A5A34", "#C9A27A", "#5A4A42"]), mane = dk(c, 0.45), nod = 3 * Math.sin(t * 1.3);
      return (
        <g>
          {HorseBody(t, c, mane)}
          <g transform={`rotate(${nod} -120 -350)`}>
            {Shape("M -150 -330 Q -196 -400 -206 -462 L -160 -482 Q -124 -410 -84 -362 Z", c, { hi: "M -170 -380 Q -186 -420 -190 -456" })}
            {Shape("M -200 -490 Q -168 -496 -156 -474 L -226 -392 Q -248 -366 -278 -378 Q -298 -394 -282 -414 Z", c, { sw: 6 })}
            <path d="M -186 -490 L -176 -522 L -164 -486 Z" fill={c} {...s} strokeWidth={4} />
            {Shape("M -192 -486 Q -152 -420 -100 -370 L -86 -384 Q -134 -432 -170 -496 Z", mane, { sw: 5 })}
            <circle cx={-200} cy={-452} r={5} fill={INK} />
            <circle cx={-272} cy={-392} r={4} fill={INK} />
            {L("M -176 -470 L -246 -398 L -270 -400", 3.5, RED_D)}
          </g>
          {Shape("M -96 -384 L 104 -384 L 112 -300 L -104 -300 Z", RED, { sw: 6 })}
          {rep([-360, -330], (y) => L(`M -98 ${y} L 108 ${y}`, 5, YELLOW))}
          {rep(range(6), (i) => <path d={`M ${-84 + i * 34} -318 l 10 -10 l 10 10 l -10 10 Z`} fill={WHITE} stroke={INK} strokeWidth={2} />)}
          {Box(-60, -340, 120, 96, "#6E5A3C", { rx: 10 })}
          {rep([-60, 60], (x) => <g>{Stroke(`M ${x * 0.7} -340 L ${x * 0.5} -390`, ROPE, 5, 4)}</g>)}
          {Box(-50, -310, 100, 20, "#2C3E5A", { sw: 4, flat: true })}
          {rep(range(4), (i) => <path d={`M ${-40 + i * 26} -300 l 8 -8 l 8 8 l -8 8 Z`} fill="#E8893A" stroke={INK} strokeWidth={2} />)}
          {Box(-70, -440, 150, 56, "#7C9A6A", { rx: 26 })}
          {rep([-30, 40], (x) => L(`M ${x} -440 L ${x} -384`, 5, ROPE))}
        </g>
      );
    } },
  "cong-chieng-gong-rack": { d: "Central Highlands bronze gong set (cồng chiêng) hanging in a row from a carved wooden rack, gongs trembling after being struck", r: "blocking",
    g: { w: 580, h: 530 },
    b: (t, v) => {
      const cloth = pick(v, [RED_D, "#1E1E26", "#2C3E5A"]);
      return (
        <g>
          {rep([-250, 250], (x) => Rod(x, 0, x, -470, WOOD_D, 24))}
          {Box(-270, -54, 540, 22, WOOD_D)}
          {rep([-1, 1], (d) => Shape(`M ${d * 250} -480 Q ${d * 216} -520 ${d * 260} -526 Q ${d * 300} -520 ${d * 282} -488 Z`, WOOD, { sw: 5 }))}
          {Box(-286, -482, 572, 28, WOOD, { grain: "h" })}
          {rep([-1, 1], (d) => <g>
            {Shape(`M ${d * 226} -456 L ${d * 270} -456 L ${d * 270} -330 L ${d * 248} -346 L ${d * 226} -330 Z`, cloth, { sw: 5 })}
            {L(`M ${d * 228} -420 L ${d * 268} -420 M ${d * 228} -400 L ${d * 268} -400`, 4, YELLOW)}
          </g>)}
          {rep([[-160, 64], [-56, 56], [38, 50], [122, 44], [196, 38]] as const, ([x, r], i) => {
            const amp = 3 * Math.max(0, Math.sin(t * 0.8 + i * 1.3)), wob = amp * Math.sin(t * 22 + i);
            const cy = -420 + r;
            return (
              <g>
                {L(`M ${x} -456 L ${x} ${cy - r + 4}`, 4, ROPE)}
                <g transform={`rotate(${wob} ${x} ${cy - r})`}>
                  <circle cx={x} cy={cy} r={r} fill={BRONZE} {...s} />
                  <circle cx={x} cy={cy} r={r * 0.72} fill="none" stroke={dk(BRONZE, 0.35)} strokeWidth={4} />
                  <circle cx={x} cy={cy} r={r * 0.26} fill={lt(BRONZE, 0.25)} {...s} strokeWidth={4} />
                  <path d={`M ${x - r * 0.6} ${cy - r * 0.35} Q ${x - r * 0.4} ${cy - r * 0.65} ${x - r * 0.05} ${cy - r * 0.72}`} fill="none" stroke={lt(BRONZE, 0.55)} strokeWidth={5} strokeLinecap="round" />
                </g>
              </g>
            );
          })}
          {Rod(214, -40, 246, -200, WOOD_L, 10)}
          <ellipse cx={248} cy={-214} rx={18} ry={22} fill={RED_D} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "ruou-can-jar": { d: "glazed rice-wine jar with long bamboo drinking straws (rượu cần), tied to a post, a leaf on its mouth", r: "beside",
    g: { w: 340, h: 360 },
    b: (_t, v) => {
      const c = pick(v, ["#5A3A24", "#3E3A34", "#7A4A2A"]);
      return (
        <g>
          {Rod(120, 0, 120, -330, BAMBOO_D, 16)}
          {Stroke("M 60 -190 Q 90 -200 120 -196", ROPE, 5, 4)}
          {Shape("M -50 -200 Q -54 -180 -80 -160 Q -112 -120 -100 -60 Q -90 -10 -60 0 L 60 0 Q 90 -10 100 -60 Q 112 -120 80 -160 Q 54 -180 50 -200 Z", c,
            { shade: "M -98 -50 Q 0 -30 98 -50 Q 90 -10 60 0 L -60 0 Q -90 -10 -98 -50 Z", hi: "M -80 -130 Q -88 -100 -82 -70" })}
          <path d="M -96 -110 Q -70 -126 -48 -110 Q -24 -94 0 -110 Q 24 -126 48 -110 Q 72 -94 96 -110" fill="none" stroke={GOLD} strokeWidth={5} strokeLinecap="round" />
          {rep([-70, -36, 0, 36, 70], (x) => <circle cx={x} cy={-82} r={4} fill={GOLD} />)}
          {rep([-1, 1], (d) => <circle cx={d * 74} cy={-158} r={10} fill="none" stroke={INK} strokeWidth={7} />)}
          {Box(-58, -216, 116, 20, dk(c, 0.2), { sw: 5 })}
          <ellipse cx={0} cy={-218} rx={62} ry={12} fill={LEAF} {...s} strokeWidth={5} />
          {rep([[-150, -300], [-70, -346], [60, -350]] as const, ([x, y], i) => <g>
            {Stroke(`M ${-14 + i * 14} -222 Q ${x * 0.3} ${y + 30} ${x} ${y}`, BAMBOO, 7, 6)}
            <circle cx={x} cy={y} r={6} fill={BAMBOO_D} {...s} strokeWidth={3} />
          </g>)}
        </g>
      );
    } },
  "brocade-weaving-loom": { d: "wooden frame loom of an ethnic-minority weaver with patterned brocade cloth growing on the beam, shuttle passing and heddle lifting (khung dệt thổ cẩm)", r: "beside",
    g: { w: 520, h: 520 },
    b: (t, v) => {
      const bg = pick(v, ["#1E1E26", "#8E1E1E", "#2C3E5A"]), acc = ["#E8893A", "#F2D24A", WHITE, RED, "#3E8A3C"] as const;
      const hed = -392 + 14 * Math.sin(t * 2), sh = 150 * Math.sin(t * 1.6);
      return (
        <g>
          {rep([-220, 220], (x) => Rod(x, 0, x, -500, WOOD_D, 22))}
          {Box(-240, -66, 480, 18, WOOD_D)}
          {Box(-240, -506, 480, 24, WOOD, { grain: "h" })}
          {rep(range(21), (i) => L(`M ${-190 + i * 19} -482 L ${-190 + i * 19} -310`, 2.5, CREAM))}
          {Box(-212, hed, 424, 14, WOOD_L, { sw: 5 })}
          {Box(-200, -312, 400, 82, bg, { flat: true })}
          {rep(range(9), (i) => <path d={`M ${-180 + i * 45} -271 l 18 -22 l 18 22 l -18 22 Z`} fill={acc[i % 5]} stroke={INK} strokeWidth={2.5} />)}
          {rep([-304, -238], (y, i) => <rect x={-198} y={y} width={396} height={6} fill={acc[(i + 1) % 5]} />)}
          <g transform={`translate(${sh} 0)`}>{Shape("M -46 -318 Q 0 -332 46 -318 Q 0 -304 -46 -318 Z", WOOD_L, { sw: 4 })}</g>
          {Box(-240, -232, 480, 24, WOOD, { grain: "h" })}
          {Box(-200, -206, 400, 44, bg, { rx: 20 })}
          {rep(range(9), (i) => <path d={`M ${-180 + i * 45} -184 l 12 -12 l 12 12 l -12 12 Z`} fill={acc[(i + 2) % 5]} stroke={INK} strokeWidth={2} />)}
          {Box(-240, -150, 480, 18, WOOD_D)}
        </g>
      );
    } },
  "indigo-dye-vats": { d: "indigo dyeing yard: wooden vats of dark blue dye with a stirring stick and freshly dyed hemp cloth dripping on a bamboo rail (nhuộm chàm)", r: "",
    g: { w: 640, h: 440 },
    b: (t, v) => {
      const cloths = pick(v, [[INDIGO, "#2E5A9A", "#173054", "#4C78B0", "#22406E"], ["#173054", INDIGO, "#4C78B0", "#22406E", "#2E5A9A"], ["#4C78B0", "#22406E", INDIGO, "#173054", "#2E5A9A"]] as const);
      return (
        <g>
          {rep([-290, 290], (x) => Rod(x, 0, x, -420, BAMBOO_D, 18))}
          {rep([-230, -120, -10, 100, 200], (x, i) => { const sw = sway(t, 6, i);
            return (
              <g>
                {Shape(`M ${x - 40} -398 L ${x + 40} -398 L ${x + 40 + sw} -200 L ${x - 40 + sw} -200 Z`, cloths[i]!, { sw: 5, hi: `M ${x - 30} -380 L ${x - 30 + sw * 0.5} -260` })}
                {L(`M ${x - 10} -394 L ${x - 10 + sw * 0.8} -220 M ${x + 18} -394 L ${x + 18 + sw * 0.8} -230`, 3, dk(cloths[i]!, 0.35))}
                <ellipse cx={x + sw} cy={-196 + ((t * 120 + i * 37) % 60)} rx={4} ry={6} fill={cloths[i]!} stroke={INK} strokeWidth={2} />
              </g>
            );
          })}
          {Rod(-300, -404, 300, -404, BAMBOO, 14)}
          {rep([-190, 0, 190], (x, i) => <g>
            {Shape(`M ${x - 76} -150 L ${x + 76} -150 Q ${x + 84} -70 ${x + 70} 0 L ${x - 70} 0 Q ${x - 84} -70 ${x - 76} -150 Z`, WOOD, { hi: `M ${x - 64} -130 L ${x - 64} -20` })}
            {rep([-118, -36], (y) => <path d={`M ${x - 80} ${y} Q ${x} ${y + 8} ${x + 80} ${y}`} fill="none" stroke={METAL_D} strokeWidth={8} />)}
            <ellipse cx={x} cy={-150} rx={76} ry={14} fill="#121E3A" {...s} strokeWidth={5} />
            <ellipse cx={x - 20 + 6 * Math.sin(t * 1.5 + i)} cy={-152} rx={22} ry={5} fill="#5A78A8" />
          </g>)}
          <g transform={`rotate(${8 * Math.sin(t * 1.4)} 0 -150)`}>{Rod(0, -150, 40, -300, WOOD_L, 10)}</g>
        </g>
      );
    } },
  "water-rice-pounder": { d: "water-powered rice pounder of the highlands (cối giã gạo nước): a bamboo pipe fills the scoop on a seesaw beam until it tips and the pestle drops into the mortar", r: "blocking",
    g: { w: 680, h: 430 },
    b: (t) => {
      const P = 3.2, u = (((t % P) + P) % P) / P;
      const a = u < 0.78 ? -12 + 24 * (u / 0.78) ** 1.6 : 12 - 24 * Math.min(1, (u - 0.78) / 0.12);
      const fill = u < 0.78 ? u / 0.78 : 0;
      return (
        <g>
          <ellipse cx={250} cy={-8} rx={110} ry={14} fill={WATER} {...s} strokeWidth={5} />
          {Rod(330, 0, 330, -410, WOOD_D, 16)}
          {Shape("M -320 0 L -310 -86 L -190 -86 L -180 0 Z", WOOD_D, { hi: "M -302 -70 L -300 -14" })}
          <ellipse cx={-250} cy={-86} rx={60} ry={12} fill="#F2EAD2" {...s} strokeWidth={5} />
          {rep([-22, 22], (x) => Rod(x, 0, x, -190, WOOD_D, 18))}
          <g transform={`rotate(${a} 0 -180)`}>
            {Rod(-270, -186, -270, -110, WOOD_L, 26)}
            {Box(-300, -194, 600, 24, WOOD, { grain: "h" })}
            {Shape("M 176 -192 L 182 -250 L 300 -262 L 302 -192 Z", WOOD_D, { sw: 6 })}
            {Shape(`M 190 -200 L 190 ${-200 - 46 * fill} L 292 ${-206 - 46 * fill} L 292 -200 Z`, WATER, { sw: 3 })}
          </g>
          <circle cx={0} cy={-180} r={12} fill={METAL_D} {...s} strokeWidth={4} />
          {Rod(340, -400, 236, -356, BAMBOO, 18)}
          {fill > 0 && <path d="M 230 -352 Q 226 -320 232 -290" fill="none" stroke={WATER} strokeWidth={9} strokeLinecap="round" />}
          {u >= 0.78 && u < 0.95 && rep([-1, 1], (d) => <path d={`M ${-250 + d * 30} -100 l ${d * 18} -18`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" />)}
          {Tuft(-120, 0.8)}{Tuft(150, 0.7)}
        </g>
      );
    } },
  "piston-bellows-forge": { d: "Hmong blacksmith forge with twin hollow-log piston bellows pumping air into a clay hearth, a glowing blade in the coals and sparks (lò rèn H'Mông)", r: "beside",
    g: { w: 600, h: 420 },
    b: (t, _v, night) => {
      const p = 40 * Math.sin(t * 3), heat = 0.75 + 0.25 * Math.sin(t * 3 + 1);
      return (
        <g>
          {rep([[-230, p], [-150, -p]] as const, ([x, dp]) => <g>
            {Rod(x, -260 + dp, x, -380 + dp, WOOD_L, 10)}
            {Rod(x - 34, -380 + dp, x + 34, -380 + dp, WOOD_D, 12)}
            {Box(x - 32, -270, 64, 270, WOOD_D, { grain: "v", rx: 12 })}
            {rep([-230, -60], (y) => <rect x={x - 34} y={y} width={68} height={10} fill={ROPE} {...s} strokeWidth={3} />)}
          </g>)}
          {Rod(-150, -36, 30, -46, BAMBOO_D, 14)}
          {Glow(110, -150, 150, "#FF8A3A", (night ? 1.3 : 0.6) * heat)}
          {Shape("M 10 0 Q 0 -100 40 -140 L 180 -140 Q 220 -100 210 0 Z", "#9A6A4A", { shade: "M 14 -30 L 206 -30 L 210 0 L 10 0 Z", hi: "M 30 -110 Q 34 -130 60 -134" })}
          <ellipse cx={110} cy={-140} rx={72} ry={16} fill={night ? "#FF7A2A" : "#E8562A"} {...s} strokeWidth={5} />
          {rep([70, 100, 130, 150], (x, i) => <circle cx={x} cy={-144 + (i % 2) * 6} r={9} fill={i % 2 ? "#FFD24A" : "#FF8A2B"} stroke={INK} strokeWidth={2.5} />)}
          {Fl(t, 108, -146, 0.38)}
          {Rod(150, -150, 300, -210, METAL_D, 10)}
          <path d="M 150 -150 L 104 -132" stroke={night ? "#FFE07A" : "#FFB43A"} strokeWidth={12} strokeLinecap="round" />
          {rep(range(6), (i) => { const k = ((t * 0.9 + i * 0.17) % 1);
            return <circle cx={110 + 40 * Math.sin(i * 2.1 + k * 3)} cy={-160 - k * 150} r={4 * (1 - k) + 1.5} fill={YELLOW} stroke={INK} strokeWidth={1.5} />; })}
          {Box(230, -96, 90, 96, STONE_D, { rx: 10 })}
          {Rod(250, -110, 300, -140, WOOD_L, 8)}
          {Box(222, -128, 40, 26, METAL, { sw: 5 })}
        </g>
      );
    } },
  // ── craft villages ─────────────────────────────────────────────────────────
  "dragon-kiln-slope": { d: "long brick dragon kiln climbing a slope with stoke holes glowing, a fire mouth at the low end and a smoking chimney (lò rồng, làng gốm Bát Tràng)", r: "blocking",
    g: { w: 840, h: 560 },
    b: (t, v, night) => {
      const brick = pick(v, ["#A8623A", "#9A5A3C", "#B5704A"]);
      const yb = (x: number) => -50 - (x + 380) * 0.24;
      let top = `M -380 ${yb(-380)} L -380 ${yb(-380) - 120}`;
      for (let i = 0; i < 6; i++) { const x0 = -380 + i * 115, x1 = x0 + 115, m = (x0 + x1) / 2; top += ` Q ${m} ${yb(m) - 190} ${x1} ${yb(x1) - 120}`; }
      top += ` L 310 ${yb(310)} Z`;
      return (
        <g>
          {Shape("M -420 0 L -420 -40 Q -100 -110 300 -220 L 420 -236 L 420 0 Z", EARTH, { hi: "M -400 -42 Q -200 -80 0 -128" })}
          {Box(320, -440, 64, 230, brick, { grain: "v" })}
          {Box(310, -456, 84, 22, dk(brick, 0.2), { sw: 6 })}
          {Steam(t, 352, -460, 0.85)}
          {Shape(top, brick, { hi: `M -366 ${yb(-366) - 112} Q -322 ${yb(-322) - 172} -276 ${yb(-276) - 132}` })}
          {rep(range(6), (i) => { const m = -380 + i * 115 + 57;
            return <g>
              {L(`M ${m - 50} ${yb(m) - 40} L ${m + 50} ${yb(m) - 64} M ${m - 50} ${yb(m) - 90} L ${m + 50} ${yb(m) - 114}`, 3, dk(brick, 0.4))}
              {night && Glow(m, yb(m) - 76, 40, "#FF8A3A", 1)}
              <rect x={m - 14} y={yb(m) - 92} width={28} height={30} rx={10} fill={night ? "#FFB43A" : "#E8562A"} {...s} strokeWidth={4} />
            </g>; })}
          {Glow(-380, -110, 110, "#FF8A3A", night ? 1.3 : 0.5)}
          <path d="M -400 -40 L -400 -140 Q -370 -180 -340 -140 L -340 -54 Z" fill="#2A1A14" {...s} />
          {Fl(t, -370, -56, 0.55)}
          {rep(range(5), (i) => Rod(-300 + i * 22, -6 - (i % 2) * 18, -220 + i * 22, -14 - (i % 2) * 18, WOOD_D, 12))}
        </g>
      );
    } },
  "clay-pot-drying-yard": { d: "rows of freshly thrown clay pots, vases and bowls drying on planks before firing (phơi gốm mộc)", r: "",
    g: { w: 640, h: 280 },
    b: (_t, v) => {
      const c = pick(v, ["#C8B49A", "#B9A68C", "#B5643C"]);
      return (
        <g>
          {rep([-260, 0, 260], (x) => Box(x - 30, -40, 60, 40, STONE_L, { sw: 5 }))}
          {Box(-310, -64, 620, 24, WOOD, { grain: "h" })}
          {rep([[-250, 70, 110, 0], [-170, 60, 150, 1], [-90, 90, 46, 2], [-10, 80, 120, 0], [80, 56, 170, 1], [160, 84, 104, 0], [250, 90, 52, 2]] as const, ([x, w, h, k], i) => Pot(x, -64, w * 1.25, h, k, i % 3 ? c : lt(c, 0.08)))}
          {rep([[-205, 66, 0], [205, 44, 2], [-40, 78, 1]] as const, ([x, h, k], i) => Pot(x, 0, k === 2 ? 110 : 70, h, k, dk(c, 0.04 * i)))}
        </g>
      );
    } },
  "non-la-making-frame": { d: "conical-hat making station: a ribbed bamboo hat mould on a stand half covered with ironed palm leaves, a stack of finished hats and a bundle of leaves (làm nón lá)", r: "beside",
    g: { w: 480, h: 350 },
    b: (_t, v) => {
      const leaf = pick(v, ["#EDE6CF", "#F2EAD2", "#E6DCC0"]);
      return (
        <g>
          {Box(-80, -20, 160, 20, WOOD_D, { sw: 5 })}
          {Rod(0, -20, 0, -120, WOOD, 26)}
          {Shape("M -150 -130 L 0 -330 L 150 -130 Q 0 -104 -150 -130 Z", "#C9A86A", { sw: 6 })}
          {rep(range(6), (k) => { const y = -330 + (k + 1) * 32, hw = (150 * (k + 1) * 32) / 200;
            return <path d={`M ${-hw} ${y} Q 0 ${y + 8 + k * 2} ${hw} ${y}`} fill="none" stroke={BAMBOO_D} strokeWidth={4} />; })}
          {Shape("M -150 -130 L 0 -330 L 20 -112 Q -60 -110 -150 -130 Z", leaf, { sw: 6, hi: "M -110 -150 L -20 -290" })}
          {rep(range(5), (i) => L(`M 0 -330 L ${-130 + i * 30} ${-128 + i * 3}`, 2.5, dk(leaf, 0.2)))}
          {Stitch("M -120 -160 Q -50 -150 10 -150", "#8E7E34", 3)}
          {Stroke("M 20 -200 Q 50 -230 80 -210", "#E8E0C8", 2, 3)}
          {rep(range(4), (i) => <g transform={`translate(0 ${-i * 14})`}>{Shape("M 120 -6 L 190 -62 L 260 -6 Q 190 4 120 -6 Z", i === 3 ? lt(leaf, 0.2) : leaf, { sw: 5 })}</g>)}
          {rep(range(5), (i) => <rect x={-236 + i * 6} y={-46 - i * 4} width={70} height={14} rx={6} fill={i % 2 ? leaf : dk(leaf, 0.08)} {...s} strokeWidth={3} transform={`rotate(-8 -200 -40)`} />)}
          {Stroke("M -206 -10 L -206 -64", ROPE, 5, 4)}
        </g>
      );
    } },
  "bamboo-weaving-station": { d: "bamboo-weaving corner: a low stool, a bundle of split bamboo strips, a half-woven basket with ribs sticking up and finished baskets stacked (đan lát tre)", r: "beside",
    g: { w: 560, h: 300 },
    b: (_t, v) => {
      const c = pick(v, [BAMBOO, "#D2B46A", "#B89A50"]);
      return (
        <g>
          {Box(-240, -96, 110, 20, WOOD, { sw: 5 })}
          {rep([-228, -144], (x) => Rod(x, -80, x, -6, WOOD_D, 10))}
          {rep(range(7), (i) => Stroke(`M ${-270 + i * 4} ${-10 - i * 5} L ${-30 + i * 6} ${-20 - i * 4}`, i % 2 ? c : lt(c, 0.2), 6, 5))}
          {Stroke("M -150 -12 L -150 -56", ROPE, 6, 4)}
          {rep(range(9), (i) => Stroke(`M ${30 + i * 18} -110 L ${20 + i * 20} ${-200 - (i % 3) * 18}`, lt(c, 0.15), 5, 4))}
          {Shape("M 10 -112 L 210 -112 Q 200 -20 160 0 L 60 0 Q 20 -20 10 -112 Z", c, { hi: "M 26 -100 Q 34 -40 66 -14" })}
          {rep([-90, -66, -42, -20], (y) => <path d={`M ${20 + (y + 112) * 0.08} ${y} Q 110 ${y + 10} ${200 - (y + 112) * 0.3} ${y}`} fill="none" stroke={dk(c, 0.35)} strokeWidth={3} />)}
          {rep(range(3), (i) => <g transform={`translate(0 ${-i * 22})`}>{Shape("M 220 -36 Q 270 -60 320 -36 L 306 -2 L 234 -2 Z", i % 2 ? lt(c, 0.1) : c, { sw: 5 })}</g>)}
          {Rod(-110, -14, -40, -24, METAL, 8)}{Rod(-120, -12, -104, -14, WOOD_D, 10)}
        </g>
      );
    } },
  "lacquer-panels-rack": { d: "lacquer workshop: three glossy lacquer paintings (black and red with gold and eggshell motifs) leaning on a drying rack (tranh sơn mài)", r: "",
    g: { w: 560, h: 460 },
    b: (_t, v) => {
      const sun = pick(v, [RED, "#E8893A", GOLD]);
      return (
        <g>
          {Rod(-270, -380, 270, -380, WOOD_D, 12)}
          {rep([-260, 260], (x) => Rod(x, 0, x, -400, WOOD_D, 16))}
          {Box(-280, -24, 560, 24, WOOD, { grain: "h" })}
          <g transform="translate(-150 -24) skewX(-5)">
            {Box(-100, -300, 200, 300, "#3A2418", { rx: 4 })}
            <rect x={-84} y={-284} width={168} height={268} fill="#141010" {...s} strokeWidth={4} />
            {Shape("M -80 -40 L -30 -150 L 10 -90 L 40 -130 L 80 -40 Z", GOLD, { sw: 4 })}
            <circle cx={30} cy={-220} r={28} fill={sun} {...s} strokeWidth={4} />
            <path d="M -60 -60 Q -30 -70 0 -60 L -6 -50 L -54 -50 Z" fill={RED_D} stroke={INK} strokeWidth={3} />
            {Glint(-70, -250, 0.8)}
          </g>
          <g transform="translate(40 -24) skewX(-4)">
            {Box(-90, -360, 180, 360, "#3A2418", { rx: 4 })}
            <rect x={-74} y={-344} width={148} height={328} fill="#7A1C14" {...s} strokeWidth={4} />
            <path d="M -30 -120 Q -50 -220 0 -260 Q 40 -280 50 -250 Q 20 -240 10 -210 Q 30 -160 -10 -120 Z" fill={CREAM} stroke={INK} strokeWidth={4} />
            <path d="M 50 -250 L 64 -244 L 50 -240 Z" fill={GOLD} stroke={INK} strokeWidth={2.5} />
            {rep([-40, -10, 20], (x) => <path d={`M ${x} -60 q 10 -30 0 -60`} fill="none" stroke={GOLD} strokeWidth={4} />)}
            {Glint(-56, -310, 0.8)}
          </g>
          <g transform="translate(205 -24) skewX(-6)">
            {Box(-55, -240, 110, 240, "#3A2418", { rx: 4 })}
            <rect x={-42} y={-226} width={84} height={212} fill="#141010" {...s} strokeWidth={4} />
            {rep([-1, 0, 1], (d) => <path d={`M 0 -90 Q ${d * 30 - 14} ${-130 - (1 - Math.abs(d)) * 20} 0 ${-160 - (1 - Math.abs(d)) * 20} Q ${d * 30 + 14} ${-130 - (1 - Math.abs(d)) * 20} 0 -90 Z`} fill={d ? "#E9A0A8" : PINK} stroke={INK} strokeWidth={3} />)}
            {L("M 0 -90 L 0 -30", 4, GOLD)}
          </g>
        </g>
      );
    } },
  "salt-pan-heaps": { d: "salt field: a shallow brine pan with white salt heaps, a long wooden rake and two baskets of salt (ruộng muối)", r: "",
    g: { w: 720, h: 300 },
    b: (t) => (
      <g>
        {Shape("M -360 0 L -356 -34 L 356 -34 L 360 0 Z", EARTH, { sw: 6 })}
        {Shape("M -340 -34 L -330 -56 L 330 -56 L 340 -34 Z", "#B8CCD4", { sw: 5 })}
        {rep(range(5), (i) => <path d={`M ${-300 + i * 140 + 10 * Math.sin(t + i)} -44 q 20 -4 40 0`} fill="none" stroke={WHITE} strokeWidth={3} />)}
        {rep([[-210, 1.1], [-50, 0.9], [100, 1.2]] as const, ([x, k]) => <g>
          {Shape(`M ${x - 90 * k} -48 Q ${x - 20 * k} ${-48 - 150 * k} ${x} ${-48 - 150 * k} Q ${x + 20 * k} ${-48 - 150 * k} ${x + 90 * k} -48 Z`, "#F7F5EE",
            { shade: `M ${x + 10 * k} ${-48 - 140 * k} Q ${x + 30 * k} ${-48 - 120 * k} ${x + 90 * k} -48 L ${x + 30 * k} -48 Z`, hi: `M ${x - 50 * k} -70 Q ${x - 20 * k} ${-48 - 110 * k} ${x - 6 * k} ${-48 - 136 * k}` })}
        </g>)}
        {Rod(190, -40, 300, -270, WOOD_L, 10)}
        {Box(150, -60, 90, 20, WOOD, { sw: 5 })}
        {rep([250, 320], (x) => <g>
          {Shape(`M ${x - 32} -90 L ${x + 32} -90 L ${x + 24} -34 L ${x - 24} -34 Z`, BAMBOO, { sw: 5 })}
          <ellipse cx={x} cy={-96} rx={30} ry={12} fill={WHITE} {...s} strokeWidth={4} />
        </g>)}
      </g>
    ) },
  "fish-sauce-wood-barrels": { d: "fish-sauce house: tall wooden fermenting barrels bound with rattan hoops, a tap dripping amber sauce into a jar, a sign (thùng gỗ ủ nước mắm Phú Quốc)", r: "blocking",
    g: { w: 620, h: 400 },
    b: (t) => {
      const drop = (t * 1.2) % 1;
      return (
        <g>
          {rep([[-150, 240, 320], [110, 220, 280]] as const, ([x, w, h]) => <g>
            {Shape(`M ${x - w / 2} 0 Q ${x - w / 2 - 16} ${-h / 2} ${x - w / 2} ${-h} L ${x + w / 2} ${-h} Q ${x + w / 2 + 16} ${-h / 2} ${x + w / 2} 0 Z`, WOOD,
              { shade: `M ${x + w * 0.3} ${-h} L ${x + w / 2} ${-h} Q ${x + w / 2 + 16} ${-h / 2} ${x + w / 2} 0 L ${x + w * 0.3} 0 Z`, hi: `M ${x - w / 2 + 14} ${-h + 20} Q ${x - w / 2 + 2} ${-h / 2} ${x - w / 2 + 14} -20` })}
            {rep(range(5), (i) => L(`M ${x - w * 0.36 + i * w * 0.18} ${-h + 10} L ${x - w * 0.36 + i * w * 0.18} -10`, 2.5, WOOD_D))}
            {rep([0.12, 0.5, 0.88], (u) => <path d={`M ${x - w / 2 - 10} ${-h * u} Q ${x} ${-h * u + 14} ${x + w / 2 + 10} ${-h * u}`} fill="none" stroke={INK} strokeWidth={14} />)}
            {rep([0.12, 0.5, 0.88], (u) => <path d={`M ${x - w / 2 - 10} ${-h * u} Q ${x} ${-h * u + 14} ${x + w / 2 + 10} ${-h * u}`} fill="none" stroke={ROPE} strokeWidth={7} />)}
            {Box(x - w / 2 - 6, -h - 18, w + 12, 18, WOOD_D, { sw: 5 })}
          </g>)}
          {Rod(220, -56, 250, -56, METAL_D, 10)}
          <ellipse cx={252} cy={-46 + drop * 26} rx={4} ry={6} fill="#B5642A" stroke={INK} strokeWidth={2} />
          {Shape("M 228 0 Q 214 -30 236 -44 L 270 -44 Q 292 -30 278 0 Z", "#7A4A2A", { sw: 5 })}
          {Box(-240, -260, 180, 54, CREAM, { rx: 6, sw: 5 })}
          <text x={-150} y={-222} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={28} fill={RED_D}>NƯỚC MẮM</text>
        </g>
      );
    } },
  "squid-drying-line": { d: "seaside drying frame: flattened squid hanging on lines between bamboo poles, swaying in the sea wind, small fish on a mesh tray below (phơi mực)", r: "",
    g: { w: 660, h: 430 },
    b: (t, v) => {
      const c = pick(v, ["#EBD3A8", "#E4C69A", "#F0DCB6"]);
      return (
        <g>
          {rep([-300, 300], (x) => Rod(x, 0, x, -410, BAMBOO_D, 16))}
          {rep([-120, 120], (x) => Rod(x, 0, x, -120, WOOD_D, 12))}
          {Box(-180, -136, 360, 18, "#7A8A90", { sw: 5 })}
          {rep(range(9), (i) => <g>{Shape(`M ${-160 + i * 40} -148 q 14 -8 28 0 q -14 8 -28 0 Z`, "#B9C2CB", { sw: 3 })}</g>)}
          {rep([[-386, 6], [-270, 5]] as const, ([y, n], row) => <g>
            <path d={`M -300 ${y} Q 0 ${y + 24} 300 ${y}`} fill="none" stroke={INK} strokeWidth={4} />
            {rep(range(n), (i) => { const x = -230 + (row * 40) + i * (460 / n), yy = y + 24 * (1 - ((x / 300) ** 2)) * 0.5 + 6, r = sway(t, 5, i + row * 3);
              return (
                <g transform={`rotate(${r} ${x} ${yy})`}>
                  {Shape(`M ${x} ${yy} Q ${x + 30} ${yy + 22} ${x + 26} ${yy + 72} L ${x - 26} ${yy + 72} Q ${x - 30} ${yy + 22} ${x} ${yy} Z`, c, { sw: 4, hi: `M ${x - 12} ${yy + 20} L ${x - 16} ${yy + 60}` })}
                  {rep([-18, -6, 6, 18], (dx) => <path d={`M ${x + dx} ${yy + 72} q ${dx * 0.3} 20 ${dx * 0.2} 36`} fill="none" stroke={dk(c, 0.25)} strokeWidth={5} strokeLinecap="round" />)}
                </g>
              );
            })}
          </g>)}
        </g>
      );
    } },
  "incense-sticks-fan": { d: "incense village yard: bundles of freshly dyed incense sticks fanned out into big pink-and-red flower shapes drying in the sun (làng hương Quảng Phú Cầu)", r: "noblock",
    g: { w: 680, h: 280 },
    b: (_t, v) => {
      const pal = pick(v, [["#D23A6A", "#C8352E", "#E85A8A"], ["#C8352E", "#E85A8A", "#F0B429"], ["#E85A8A", "#D23A6A", "#C8352E"]] as const);
      return (
        <g>
          {rep([[-210, 1, 0], [0, 1.18, 1], [210, 1, 2]] as const, ([x, k, i]) => {
            const R = 140 * k, c = pal[i]!;
            return (
              <g>
                {Shape(sector(x, -6, R * 0.5, R, 12, 168), "#B07A4A", { sw: 5 })}
                {Shape(sector(x, -6, 0, R * 0.52, 12, 168), c, { sw: 5 })}
                {rep(range(13), (j) => { const a = ((12 + (j + 0.5) * (156 / 13)) * Math.PI) / 180;
                  return L(`M ${x + R * 0.12 * Math.cos(a)} ${-6 - R * 0.12 * Math.sin(a)} L ${x + R * 0.96 * Math.cos(a)} ${-6 - R * 0.96 * Math.sin(a)}`, 2.5, dk(c, 0.3)); })}
                <circle cx={x} cy={-10} r={14} fill={dk(c, 0.2)} {...s} strokeWidth={4} />
              </g>
            );
          })}
          {rep([-110, 110], (x, i) => <g transform={`rotate(${i ? -6 : 6} ${x} -10)`}>{Box(x - 50, -18, 100, 14, pal[(i + 1) % 3]!, { sw: 4, flat: true })}{Box(x + 50, -18, 30, 14, "#B07A4A", { sw: 4, flat: true })}</g>)}
        </g>
      );
    } },
  "noodle-drying-lines": { d: "noodle village drying racks: skeins of rice vermicelli or glass noodles hung over bamboo poles in the sun (phơi bún / miến)", r: "",
    g: { w: 660, h: 440 },
    b: (t, v) => {
      const c = pick(v, ["#F6F2E6", "#D9C9A0", "#F0D27A"]);
      return (
        <g>
          {rep([-310, 0, 310], (x) => Rod(x, 0, x, -420, BAMBOO_D, 16))}
          {rep([[-404, 0, 130], [-250, 30, 120]] as const, ([y, off, len], row) => <g>
            {rep(range(9), (i) => { const x = -270 + off + i * 64, sw = sway(t, 3, i + row * 4);
              return x > 290 ? <g /> : (
                <g>
                  {Shape(`M ${x - 24} ${y - 4} Q ${x} ${y - 14} ${x + 24} ${y - 4} L ${x + 22 + sw} ${y + len} Q ${x + sw} ${y + len + 14} ${x - 22 + sw} ${y + len} Z`, i % 2 ? c : dk(c, 0.04), { sw: 4 })}
                  {rep([-10, 0, 10], (dx) => <path d={`M ${x + dx} ${y + 6} L ${x + dx + sw * 0.9} ${y + len - 6}`} stroke={dk(c, 0.18)} strokeWidth={2.5} />)}
                </g>
              ); })}
            {Rod(-320, y, 320, y, BAMBOO, 12)}
          </g>)}
          <g transform="rotate(-14 270 -10)">
            <ellipse cx={270} cy={-90} rx={34} ry={86} fill={BAMBOO} {...s} />
            <ellipse cx={270} cy={-90} rx={24} ry={72} fill="none" stroke={BAMBOO_D} strokeWidth={3} />
          </g>
        </g>
      );
    } },
  "silk-lantern-workshop": { d: "Hội An silk lantern workshop: a workbench with bamboo lantern frames and a half-covered lantern, finished silk lanterns hanging from a bar, glowing at night (làm đèn lồng)", r: "counter",
    g: { w: 620, h: 480 },
    b: (t, v, night) => {
      const cols = pick(v, [[RED, "#F0B429", "#E8893A", PINK, "#3E8A3C"], ["#7A4E8C", RED, "#2F7FD0", "#F0B429", RED_D], ["#F0B429", RED_D, "#E8893A", "#3E8A3C", RED]] as const);
      return (
        <g>
          {rep([-290, 290], (x) => Rod(x, 0, x, -470, WOOD_D, 16))}
          {Rod(-300, -460, 300, -460, WOOD, 12)}
          {rep([-220, -110, 0, 110, 220], (x, i) => SilkLantern(t, x, -458, cols[i]!, !!night, i))}
          {rep([-250, 250], (x) => Rod(x, -160, x, 0, WOOD_D, 16))}
          {Box(-280, -176, 560, 24, WOOD, { grain: "h" })}
          <ellipse cx={-180} cy={-236} rx={44} ry={56} fill="none" stroke={INK} strokeWidth={9} />
          <ellipse cx={-180} cy={-236} rx={44} ry={56} fill="none" stroke={BAMBOO} strokeWidth={4} />
          {rep([-22, 0, 22], (dx) => <path d={`M ${-180 + dx * 0.4} -290 Q ${-180 + dx * 1.6} -236 ${-180 + dx * 0.4} -182`} fill="none" stroke={BAMBOO_D} strokeWidth={4} />)}
          <ellipse cx={-50} cy={-236} rx={44} ry={56} fill={BAMBOO} stroke={INK} strokeWidth={5} />
          {Shape("M -50 -292 Q -100 -236 -50 -180 Q -10 -190 -6 -236 Q -10 -282 -50 -292 Z", cols[2]!, { sw: 5 })}
          {Shape("M 90 -176 L 96 -214 L 140 -214 L 146 -176 Z", "#7A4A2A", { sw: 5 })}
          {Rod(120, -214, 140, -250, WOOD_L, 6)}
          {Shape("M 190 -184 L 260 -184 L 254 -178 L 196 -178 Z", cols[0]!, { sw: 3 })}
          {rep([-180, -170], (y, i) => <rect x={190} y={y - 14 - i * 6} width={70} height={8} fill={cols[(i + 3) % 5]!} stroke={INK} strokeWidth={2} />)}
        </g>
      );
    } },
  "wood-carving-bench": { d: "wood-carving workbench with a half-carved laughing Buddha statue on a log, chisels and a mallet on the top and curly shavings on the floor (bàn chạm khắc gỗ)", r: "beside",
    g: { w: 540, h: 420 },
    b: (_t, v) => {
      const w = pick(v, [WOOD_L, "#C9A070", "#B07A4A"]);
      return (
        <g>
          {rep([-220, 180], (x) => Box(x, -160, 40, 160, WOOD_D, { grain: "v" }))}
          {Box(-210, -60, 400, 16, WOOD_D, { sw: 5 })}
          {Box(-250, -196, 500, 40, WOOD, { grain: "h" })}
          {Shape("M 20 -196 L 24 -280 L 156 -280 L 160 -196 Z", w, { hi: "M 30 -270 L 32 -206" })}
          {L("M 40 -250 l 30 -8 M 90 -240 l 40 6 M 50 -214 l 60 0", 3, dk(w, 0.35))}
          {Shape("M 34 -280 Q 30 -340 90 -350 Q 150 -340 146 -280 Z", w, { sw: 6 })}
          <circle cx={90} cy={-382} r={36} fill={w} {...s} strokeWidth={6} />
          <path d="M 72 -386 q 6 -6 12 0 M 96 -386 q 6 -6 12 0" fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" />
          <path d="M 74 -368 Q 90 -352 106 -368" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={90} cy={-306} rx={22} ry={18} fill={lt(w, 0.15)} {...s} strokeWidth={4} />
          {rep(range(4), (i) => <g>{Rod(-210 + i * 38, -204, -180 + i * 38, -204, METAL, 6)}{Rod(-240 + i * 38, -204, -212 + i * 38, -204, WOOD_D, 10)}</g>)}
          {Rod(-50, -210, -10, -210, WOOD_D, 10)}
          {Box(-80, -226, 40, 32, WOOD, { rx: 6, sw: 5 })}
          {rep([[-160, 0], [-60, 4], [40, 2], [210, 6], [250, 0]] as const, ([x, r]) => <path d={`M ${x} -6 q 12 -${14 + r} 22 -2 q -8 8 -16 2`} fill="none" stroke={w} strokeWidth={5} strokeLinecap="round" />)}
        </g>
      );
    } },
  // ── village animals ────────────────────────────────────────────────────────
  "pot-bellied-pig-family": { d: "black pot-bellied Ỉ pig with a sagging belly and wrinkled snout, followed by trotting piglets (lợn Ỉ và đàn heo con)", r: "",
    g: { w: 580, h: 240 },
    b: (t, v) => {
      const c = pick(v, ["#34303A", "#3E3A34", "#E8B0A0"]);
      return (
        <g>
          {Pig(-80, 1, c)}
          {rep([[150, 0], [230, 1.7], [292, 3.1]] as const, ([x, ph], i) => Pig(x, 0.36 - i * 0.02, i === 1 ? lt(c, 0.12) : c, 6 * Math.abs(Math.sin(t * 5 + ph))))}
        </g>
      );
    } },
  "cow-resting": { d: "yellow village cow lying down in the grass with legs tucked, chewing the cud and flicking its tail (bò vàng nằm nhai cỏ)", r: "",
    g: { w: 620, h: 300 },
    b: (t, v) => {
      const c = pick(v, ["#C98A4A", "#B5753E", "#8A5A34"]), chew = 3 * Math.sin(t * 4);
      return (
        <g>
          <g transform={`rotate(${sway(t, 16)} 236 -130)`}>
            {Stroke("M 236 -130 Q 290 -90 280 -30", c, 7, 6)}
            {Shape("M 270 -42 Q 274 -4 296 -36 Q 290 -54 280 -42 Z", dk(c, 0.45), { sw: 4 })}
          </g>
          {Shape("M -180 -60 Q -190 -190 -60 -212 L 120 -204 Q 232 -192 242 -100 Q 246 -30 200 -18 L -150 -18 Q -180 -30 -180 -60 Z", c,
            { shade: "M -176 -50 Q 0 -30 240 -70 Q 246 -30 200 -18 L -150 -18 Q -180 -30 -176 -50 Z", hi: "M -140 -170 Q -100 -200 -20 -204" })}
          <ellipse cx={150} cy={-74} rx={72} ry={52} fill={dk(c, 0.06)} {...s} />
          {Shape("M 110 -32 L 70 -22 Q 56 -12 70 -2 L 120 -4 Z", c, { sw: 5 })}
          <rect x={56} y={-16} width={22} height={16} rx={4} fill="#2A2420" {...s} strokeWidth={4} />
          {Shape("M -160 -44 L -236 -32 Q -250 -18 -234 -6 L -150 -8 Z", c, { sw: 5 })}
          <rect x={-252} y={-22} width={24} height={18} rx={4} fill="#2A2420" {...s} strokeWidth={4} />
          {Shape("M -110 -200 Q -150 -212 -180 -240 L -220 -180 Q -180 -140 -140 -120 Z", c, { sw: 6 })}
          <g transform={`rotate(${chew * 0.4} -220 -230)`}>
            <path d="M -200 -262 Q -206 -292 -186 -298 M -236 -262 Q -238 -290 -260 -294" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
            <path d="M -200 -262 Q -206 -292 -186 -298 M -236 -262 Q -238 -290 -260 -294" fill="none" stroke={CREAM} strokeWidth={6} strokeLinecap="round" />
            {rep([-1, 1], (d) => <ellipse cx={-218 + d * 40} cy={-246} rx={22} ry={10} fill={dk(c, 0.1)} {...s} strokeWidth={4} transform={`rotate(${d * 20} ${-218 + d * 40} -246)`} />)}
            {Shape("M -218 -268 Q -186 -266 -184 -230 Q -186 -196 -204 -178 L -232 -178 Q -250 -196 -252 -230 Q -250 -266 -218 -268 Z", c, { sw: 6, hi: "M -238 -240 Q -238 -258 -222 -260" })}
            <g transform={`translate(0 ${Math.max(0, chew)})`}><ellipse cx={-218} cy={-178} rx={26} ry={18} fill="#E8C8A8" {...s} strokeWidth={5} /></g>
            <circle cx={-228} cy={-182} r={3} fill={INK} /><circle cx={-208} cy={-182} r={3} fill={INK} />
            <circle cx={-236} cy={-232} r={4.5} fill={INK} /><circle cx={-200} cy={-232} r={4.5} fill={INK} />
          </g>
          {rep([-280, 260, 300], (x, i) => Tuft(x, 0.8 + (i % 2) * 0.2))}
        </g>
      );
    } },
  "goat-on-rock": { d: "mountain goat with curved horns and a beard standing on a big rock, nodding its head (dê núi trên tảng đá)", r: "",
    g: { w: 400, h: 470 },
    b: (t, v) => {
      const c = pick(v, ["#F1ECE0", "#5A4A42", "#B08A5A"]), nod = 5 * Math.sin(t * 1.4);
      return (
        <g>
          {Shape("M -190 0 L -172 -120 Q -140 -196 -40 -210 Q 60 -228 130 -180 Q 180 -130 190 0 Z", STONE,
            { shade: "M -186 -30 Q 0 -10 188 -40 L 190 0 L -190 0 Z", hi: "M -150 -130 Q -120 -186 -40 -196" })}
          {L("M -40 -180 l 20 40 l -10 30 M 90 -150 l -16 30", 3.5, STONE_D)}
          {rep([[-60, 0.15], [64, 0.15]] as const, ([x, k]) => Rod(x + 14, -292, x + 16, -214, dk(c, k), 14))}
          <path d="M 96 -332 l 14 -22 l 4 24 Z" fill={c} {...s} strokeWidth={4} />
          {Shape("M -88 -312 Q -86 -350 -40 -352 L 60 -350 Q 104 -346 102 -306 Q 98 -270 60 -270 L -60 -270 Q -88 -280 -88 -312 Z", c,
            { shade: "M -84 -290 Q 0 -270 98 -290 Q 92 -270 60 -270 L -60 -270 Q -80 -276 -84 -290 Z", hi: "M -70 -330 Q -50 -346 -10 -346" })}
          {rep([-70, 50], (x) => Rod(x, -280, x - 2, -214, c, 14))}
          {rep([-86, -56, 48, 80], (x) => <rect x={x - 9} y={-218} width={18} height={10} rx={3} fill={INK} />)}
          <g transform={`rotate(${nod} -80 -340)`}>
            {Shape("M -60 -330 Q -100 -360 -110 -400 L -84 -412 Q -70 -376 -40 -352 Z", c, { sw: 6 })}
            <path d="M -106 -416 Q -60 -470 -30 -420" fill="none" stroke={INK} strokeWidth={17} strokeLinecap="round" />
            <path d="M -106 -416 Q -60 -470 -30 -420" fill="none" stroke="#8A7A64" strokeWidth={9} strokeLinecap="round" />
            {Shape("M -96 -420 Q -70 -424 -74 -396 L -128 -350 Q -148 -342 -150 -360 Q -144 -380 -96 -420 Z", c, { sw: 6 })}
            <path d="M -90 -410 L -60 -406 L -84 -394 Z" fill={dk(c, 0.15)} {...s} strokeWidth={4} />
            {Shape("M -128 -354 Q -132 -320 -118 -310 Q -114 -330 -114 -356 Z", dk(c, 0.3), { sw: 4 })}
            <circle cx={-104} cy={-398} r={4.5} fill={INK} />
          </g>
        </g>
      );
    } },
  "grazing-pony": { d: "small horse grazing with its head down in the grass, swishing its tail (ngựa gặm cỏ)", r: "blocking",
    g: { w: 560, h: 420 },
    b: (t, v) => {
      const c = pick(v, ["#C9A27A", "#5A4A42", "#E8E0D0"]), mane = pick(v, ["#6E4524", "#2A2420", "#9A9088"]), chew = 2 * Math.sin(t * 3);
      return (
        <g>
          {HorseBody(t, c, mane)}
          <g transform={`rotate(${chew} -130 -320)`}>
            {Shape("M -140 -340 Q -196 -300 -222 -200 L -252 -96 L -208 -84 L -172 -196 Q -150 -262 -96 -290 Z", c, { hi: "M -170 -300 Q -196 -250 -210 -190" })}
            {Shape("M -148 -348 Q -204 -310 -232 -210 L -242 -170 L -226 -166 Q -200 -270 -130 -330 Z", mane, { sw: 5 })}
            {Shape("M -256 -112 Q -278 -60 -270 -22 Q -260 -6 -238 -16 L -210 -86 Q -222 -114 -256 -112 Z", c, { sw: 6 })}
            <path d="M -248 -116 L -270 -136 L -240 -126 Z" fill={c} {...s} strokeWidth={4} />
            <circle cx={-238} cy={-90} r={4.5} fill={INK} />
          </g>
          {rep([-300, -270, -236, -200], (x, i) => <path d={`M ${x} 0 q ${sway(t, 3, i)} -20 ${4 + i * 2} -36`} fill="none" stroke={LEAF_D} strokeWidth={7} strokeLinecap="round" />)}
        </g>
      );
    } },
  "dog-sleeping-doorstep": { d: "village dog curled up asleep on the stone threshold of a wooden double door, breathing slowly (chó nằm ngủ trước cửa)", r: "",
    g: { w: 540, h: 670 },
    b: (t, v) => {
      const door = pick(v, ["#7A4A2A", "#3D6B8F", "#5E7A3A"]), dog = pick(v, ["#D9A35A", "#F1ECE0", "#3A3434"], 3);
      const br = 1 + 0.045 * Math.sin(t * 1.8);
      return (
        <g>
          {Box(-140, -620, 140, 594, door, { grain: "v" })}
          {Box(0, -620, 140, 594, dk(door, 0.06), { grain: "v" })}
          {rep([-1, 1], (d) => <circle cx={d * 22} cy={-320} r={9} fill={GOLD} {...s} strokeWidth={4} />)}
          {rep([-1, 1], (d) => <g>{Box(d > 0 ? 140 : -176, -640, 36, 614, WOOD_D, { grain: "v" })}{Box(d > 0 ? 146 : -170, -560, 24, 220, RED, { sw: 4, flat: true })}</g>)}
          {Box(-200, -668, 400, 32, WOOD_D)}
          {Box(-220, -30, 440, 30, STONE_L)}
          <g transform={`translate(30 -30) scale(1 ${br}) translate(-30 30)`}>
            {Shape("M -60 -30 Q -74 -112 14 -120 Q 104 -118 110 -56 Q 110 -32 90 -30 Z", dog, { hi: "M -40 -80 Q -20 -108 20 -110" })}
            {Stroke("M 100 -40 Q 70 -16 0 -26 Q -50 -30 -60 -36", dk(dog, 0.08), 12, 7)}
          </g>
          {Shape("M -100 -30 Q -110 -78 -64 -84 Q -20 -86 -16 -50 Q -18 -30 -40 -30 Z", dog, { sw: 6 })}
          <path d="M -88 -70 Q -96 -96 -70 -92 Q -64 -72 -76 -62 Z" fill={dk(dog, 0.25)} {...s} strokeWidth={4} />
          <path d="M -58 -60 q 8 5 16 0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <ellipse cx={-98} cy={-46} rx={7} ry={6} fill={INK} />
        </g>
      );
    } },
  "cat-on-wall": { d: "village cat sitting on top of a low brick wall, blinking, its tail hanging down and flicking (mèo ngồi trên tường rào)", r: "",
    g: { w: 540, h: 400 },
    b: (t, v) => {
      const wall = pick(v, ["#B5643C", STONE_L, "#C9A27A"]), cat = pick(v, ["#E8893A", "#3A3434", "#B9B2A6"], 5);
      const blink = Math.abs(Math.sin(t * 0.7)) > 0.96, flick = 10 * Math.sin(t * 2.2);
      return (
        <g>
          {Stones(-260, -250, 520, 250, wall, { row: 50, minW: 70, maxW: 110, seed: 23 })}
          <rect x={-260} y={-250} width={520} height={250} fill="none" {...s} />
          {Box(-272, -270, 544, 22, STONE_L)}
          <g transform={`rotate(${flick} 98 -276)`}>{Stroke("M 98 -276 Q 130 -250 120 -200 Q 110 -160 132 -130", cat, 12, 7)}</g>
          {Shape("M 20 -270 Q 8 -330 34 -360 L 86 -360 Q 112 -330 100 -270 Z", cat, { hi: "M 30 -300 Q 30 -338 46 -352" })}
          {cat === "#E8893A" && L("M 70 -350 q 14 10 22 30 M 66 -322 q 18 8 26 26", 4, dk(cat, 0.3))}
          {rep([-1, 1], (d) => <path d={`M ${60 + d * 10} -398 L ${60 + d * 30} -420 L ${60 + d * 32} -386 Z`} fill={cat} {...s} strokeWidth={4} />)}
          <circle cx={60} cy={-382} r={32} fill={cat} {...s} strokeWidth={6} />
          {rep([-1, 1], (d) => <ellipse cx={60 + d * 12} cy={-386} rx={5} ry={blink ? 1 : 7} fill={blink ? INK : "#7CC46A"} stroke={INK} strokeWidth={2} />)}
          <path d="M 56 -372 L 64 -372 L 60 -367 Z" fill={PINK} />
          {L("M 44 -368 l -24 -4 M 44 -364 l -24 4 M 76 -368 l 24 -4 M 76 -364 l 24 4", 2, INK)}
          {rep([-1, 1], (d) => <ellipse cx={60 + d * 16} cy={-272} rx={12} ry={8} fill={lt(cat, 0.15)} {...s} strokeWidth={4} />)}
        </g>
      );
    } },
  "rooster-crowing-post": { d: "proud village rooster on a wooden fence post, throwing its head back to crow at dawn (gà trống gáy)", r: "",
    g: { w: 260, h: 420 },
    b: (t, v) => {
      const tail = pick(v, ["#24423A", "#1E2A3A", "#4A2A20"]), crow = Math.sin(t * 1.2) > 0.35, lift = crow ? -14 : 0;
      return (
        <g>
          {Box(-24, -250, 48, 250, WOOD, { grain: "v" })}
          {Box(-30, -262, 60, 16, WOOD_D, { sw: 5 })}
          {rep([-14, 10], (x) => <path d={`M ${x} -262 L ${x} -284`} stroke={YELLOW} strokeWidth={6} strokeLinecap="round" />)}
          {rep([[-100, -380, tail], [-112, -350, dk(tail, 0.2)], [-104, -320, "#3E8A3C"]] as const, ([x, y, c]) => Shape(`M -40 -310 Q ${x - 10} ${y - 20} ${x} ${y} Q ${x + 30} ${y + 20} -30 -290 Z`, c, { sw: 5 }))}
          {Shape("M -60 -300 Q -60 -340 0 -342 Q 50 -340 58 -306 Q 60 -280 20 -276 L -30 -276 Q -60 -282 -60 -300 Z", "#B5402A", { hi: "M -40 -320 Q -20 -334 10 -334" })}
          {Shape("M -24 -318 Q 0 -306 36 -312 Q 10 -290 -24 -300 Z", tail, { sw: 4 })}
          <g transform={`rotate(${crow ? -18 : 0} 30 -330) translate(0 ${lift * 0.3})`}>
            {Shape("M 14 -320 Q 10 -370 34 -390 L 60 -384 Q 66 -350 54 -316 Z", "#E8893A", { sw: 5 })}
            <circle cx={50} cy={-394} r={18} fill="#B5402A" {...s} strokeWidth={5} />
            <path d="M 34 -408 Q 38 -428 46 -414 Q 52 -432 58 -414 Q 66 -428 66 -406 Z" fill={RED} {...s} strokeWidth={4} />
            <path d={`M 66 -398 L 84 ${-394 - (crow ? 6 : 0)} L 68 -392 Z`} fill={YELLOW} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            {crow && <path d="M 66 -390 L 82 -382 L 66 -386 Z" fill={YELLOW} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
            <ellipse cx={60} cy={-374} rx={6} ry={10} fill={RED} {...s} strokeWidth={3} />
            <circle cx={54} cy={-398} r={3.5} fill={INK} />
          </g>
          {crow && L("M 100 -420 q 12 6 18 18 M 104 -396 q 14 2 22 10", 4, INK)}
        </g>
      );
    } },
  "geese-pair": { d: "pair of white farm geese with orange beaks and knobs, necks bobbing as they walk (đôi ngỗng)", r: "",
    g: { w: 480, h: 280 },
    b: (t, v) => {
      const c = pick(v, [WHITE, "#E6E2DA", "#9A9088"]);
      return (
        <g>
          {rep([[-120, 1, 0], [95, 1, 1.6]] as const, ([x, d, ph]) => { const bob = 5 * Math.sin(t * 2.4 + ph);
            return (
              <g transform={`translate(${x} 0) scale(${d} 1)`}>
                {rep([-14, 14], (lx) => <g>{L(`M ${lx} -60 L ${lx + 4} -8`, 6, "#E8893A")}<path d={`M ${lx - 6} -6 L ${lx + 20} -6 L ${lx + 4} -16 Z`} fill="#E8893A" stroke={INK} strokeWidth={3} strokeLinejoin="round" /></g>)}
                {Shape("M -110 -120 L -84 -100 Q -70 -150 0 -150 Q 60 -146 70 -104 Q 70 -56 10 -50 Q -60 -48 -90 -80 Z", c, { shade: "M -86 -80 Q -40 -56 10 -56 Q 60 -62 68 -90 Q 66 -56 10 -50 Q -60 -48 -86 -80 Z", hi: "M -50 -136 Q -20 -146 20 -142" })}
                {L("M -60 -110 Q -20 -96 20 -104", 4, dk(c, 0.2))}
                <g transform={`rotate(${bob} 50 -140)`}>
                  {Shape("M 40 -130 Q 70 -170 60 -200 Q 52 -232 78 -244 L 96 -234 Q 82 -214 86 -190 Q 94 -150 70 -120 Z", c, { sw: 6 })}
                  <circle cx={88} cy={-238} r={16} fill={c} {...s} strokeWidth={5} />
                  <circle cx={104} cy={-250} r={7} fill="#E8893A" {...s} strokeWidth={3} />
                  <path d="M 100 -244 L 128 -234 L 100 -228 Z" fill="#E8893A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
                  <circle cx={92} cy={-242} r={3.5} fill={INK} />
                </g>
              </g>
            ); })}
        </g>
      );
    } },
  "pigeon-loft-pole": { d: "wooden pigeon loft on a pole with a tiled gable roof and arched holes, pigeons cooing and bobbing on the roof and the ledge (chuồng bồ câu)", r: "",
    g: { w: 380, h: 660 },
    b: (t, v) => {
      const box = pick(v, [WHITE, "#D8C27A", "#7C9A6A"]), bird = ["#8E96A6", "#B9B2A6", "#6A6F7A", "#E8E4DC"] as const;
      return (
        <g>
          {Rod(0, 0, 0, -420, WOOD_D, 22)}
          {Rod(-60, -380, 0, -440, WOOD_D, 10)}{Rod(60, -380, 0, -440, WOOD_D, 10)}
          {Box(-140, -524, 280, 110, box, { grain: "v" })}
          {rep([-80, 0, 80], (x) => <path d={`M ${x - 22} -440 L ${x - 22} -476 Q ${x} -500 ${x + 22} -476 L ${x + 22} -440 Z`} fill="#2A2420" {...s} strokeWidth={4} />)}
          {Box(-160, -420, 320, 16, WOOD, { sw: 5 })}
          {Shape("M -176 -514 L 0 -600 L 176 -514 L 160 -506 L 0 -584 L -160 -506 Z", "#B5643C", { sw: 6 })}
          {Shape("M -160 -506 L 0 -584 L 160 -506 L 140 -524 L -140 -524 Z", dk(box, 0.1), { sw: 5 })}
          {rep(range(6), (i) => L(`M ${-150 + i * 28} ${-512 - i * 13} l 10 10`, 3, dk("#B5643C", 0.35)))}
          {Pigeon(0, -598, 0.9, 1, 3 * Math.sin(t * 4), bird[0])}
          {Pigeon(-104, -546, 0.85, -1, 3 * Math.sin(t * 4 + 1), bird[1])}
          {rep([[-110, 1, 2], [40, -1, 3], [120, -1, 4.2]] as const, ([x, d, ph], i) => Pigeon(x, -420, 0.9, d, 4 * Math.max(0, Math.sin(t * 5 + ph)), bird[(i + 2) % 4]))}
        </g>
      );
    } },
  "koi-stone-pool": { d: "small stone-rimmed garden pool with lily pads and koi swimming in circles (hồ cá Koi nhỏ)", r: "noblock",
    g: { w: 620, h: 180 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-76} rx={300} ry={74} fill={STONE} {...s} />
        <ellipse cx={0} cy={-78} rx={258} ry={54} fill="#3E86A8" {...s} strokeWidth={5} />
        <path d="M -200 -100 Q -100 -122 40 -116" fill="none" stroke={lt(WATER, 0.4)} strokeWidth={5} strokeLinecap="round" />
        {rep([[0, "#F0782A", WHITE], [2.1, WHITE, RED], [4.2, "#F2C94C", "#E8562A"]] as const, ([ph, c, sp]) => {
          const a = t * 0.5 + ph, x = 190 * Math.cos(a), y = -78 + 30 * Math.sin(a), deg = (Math.atan2(30 * Math.cos(a), -190 * Math.sin(a)) * 180) / Math.PI;
          return Koi(x, y, deg, 64, c, sp);
        })}
        {rep([[-150, -92], [130, -60], [60, -104]] as const, ([x, y]) => <path d={`M ${x} ${y} m 30 0 a 30 12 0 1 1 -10 -10 L ${x} ${y} Z`} fill={LEAF} {...s} strokeWidth={4} />)}
        <path d="M 130 -66 q -10 -24 0 -34 q 10 10 0 34 Z" fill={PINK} {...s} strokeWidth={3} />
        {rep([[-280, -60, 34], [-230, -24, 28], [250, -36, 32], [286, -80, 26], [-60, -10, 30], [90, -8, 26]] as const, ([x, y, r], i) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill={i % 2 ? STONE_L : STONE_D} {...s} strokeWidth={5} />)}
      </g>
    ) },
  "hanging-songbird-cage": { d: "domed bamboo songbird cage hanging from a hook on a wooden bracket post, a red-whiskered bulbul hopping between perches (lồng chim chào mào)", r: "",
    g: { w: 320, h: 580 },
    b: (t, v) => {
      const cg = pick(v, [BAMBOO, "#C9A070", "#8E5A34"]), step = Math.floor(t * 1.4) % 2, ph = (t * 1.4) % 1;
      const bx = step ? 74 : 20, by = (step ? -372 : -330) - 16 * Math.sin(Math.min(1, ph * 3) * Math.PI);
      return (
        <g>
          {Rod(-120, 0, -120, -560, WOOD_D, 20)}
          {Rod(-130, -540, 60, -540, WOOD_D, 14)}
          {Rod(-120, -460, -50, -536, WOOD_D, 10)}
          {Box(-150, -24, 60, 24, STONE_D, { sw: 5 })}
          <g transform={`rotate(${sway(t, 2)} 40 -530)`}>
            <path d="M 40 -534 L 40 -506 q 0 10 -8 8" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
            <circle cx={40} cy={-494} r={10} fill="none" stroke={INK} strokeWidth={5} />
            {Rod(-4, -330, 66, -330, WOOD_L, 6)}{Rod(46, -372, 112, -372, WOOD_L, 6)}
            <g transform={`translate(${bx} ${by})`}>
              <path d="M -24 -10 L -42 -2 L -24 -2 Z" fill="#5A4A42" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <ellipse cx={0} cy={-14} rx={20} ry={13} fill="#7A6A5A" {...s} strokeWidth={4} />
              <ellipse cx={4} cy={-8} rx={12} ry={7} fill={WHITE} />
              <circle cx={14} cy={-28} r={10} fill="#2A2420" {...s} strokeWidth={4} />
              <path d="M 8 -36 L 6 -50 L 16 -38 Z" fill="#2A2420" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
              <circle cx={20} cy={-26} r={3.5} fill={RED} />
              <path d="M 23 -30 L 32 -28 L 23 -25 Z" fill={INK} />
            </g>
            <path d="M -40 -270 L -40 -430 Q -40 -484 40 -488 Q 120 -484 120 -430 L 120 -270" fill="none" stroke={INK} strokeWidth={11} />
            <path d="M -40 -270 L -40 -430 Q -40 -484 40 -488 Q 120 -484 120 -430 L 120 -270" fill="none" stroke={cg} strokeWidth={5} />
            {rep(range(7), (i) => { const x = -20 + i * 20;
              return <path d={`M ${x} -272 L ${x} -430 Q ${x + (40 - x) * 0.3} -478 40 -488`} fill="none" stroke={cg} strokeWidth={3.5} />; })}
            {rep([-430, -350], (y) => <path d={`M -40 ${y} L 120 ${y}`} stroke={dk(cg, 0.25)} strokeWidth={5} />)}
            {Box(-50, -274, 180, 26, dk(cg, 0.35), { rx: 6, sw: 5 })}
            <circle cx={40} cy={-490} r={9} fill={GOLD} {...s} strokeWidth={4} />
          </g>
        </g>
      );
    } },
  "log-beehive": { d: "traditional upright hollow-log beehive with a thatched cap on a stone, bees buzzing in loops around the entrance (tổ ong đõ gỗ)", r: "",
    g: { w: 360, h: 340 },
    b: (t) => (
      <g>
        {Box(-96, -22, 192, 22, STONE, { sw: 5 })}
        {Shape("M -68 -20 L -74 -224 L 74 -224 L 68 -20 Z", "#6E5A48", { shade: "M 40 -224 L 74 -224 L 68 -20 L 40 -20 Z", hi: "M -56 -210 L -52 -40" })}
        {rep([-40, -10, 22, 50], (x, i) => <path d={`M ${x} -210 q ${i % 2 ? 6 : -6} 90 0 180`} fill="none" stroke="#4A3C30" strokeWidth={3.5} />)}
        <ellipse cx={0} cy={-110} rx={16} ry={11} fill="#1A1410" {...s} strokeWidth={4} />
        {Shape("M -116 -214 L 0 -322 L 116 -214 Q 0 -200 -116 -214 Z", THATCH, { hi: "M -80 -228 L -10 -296" })}
        {rep(range(7), (i) => L(`M ${-88 + i * 29} ${-214 + Math.abs(i - 3) * 2} L ${-26 + i * 9} -290`, 3, dk(THATCH, 0.35)))}
        {rep(range(6), (i) => { const a = t * (2.2 + i * 0.3) + i * 1.7, x = 20 * (i % 3 - 1) + 90 * Math.cos(a), y = -120 - 50 * Math.sin(a * 1.3) - (i % 2) * 40;
          return (
            <g transform={`translate(${x} ${y})`}>
              <ellipse cx={-2} cy={-9} rx={7} ry={5} fill="#EEF6FF" stroke={INK} strokeWidth={1.5} transform={`rotate(-20 -2 -9)`} />
              <ellipse cx={0} cy={0} rx={9} ry={6} fill={YELLOW} stroke={INK} strokeWidth={2.5} />
              <path d="M -2 -5 L -2 5 M 3 -5 L 3 5" stroke={INK} strokeWidth={2.5} />
            </g>
          ); })}
        {Tuft(-130, 0.8)}{Tuft(130, 0.7)}
      </g>
    ) },
  "dragonfly-reeds": { d: "clump of reeds and cattails at the water's edge with two dragonflies hovering over them (chuồn chuồn bên khóm sậy)", r: "noblock",
    g: { w: 440, h: 380 },
    b: (t, v) => {
      const df = pick(v, [[RED, "#2F7FD0"], ["#2F7FD0", "#3E8A3C"], ["#E8893A", RED]] as const);
      return (
        <g>
          {Shape("M -220 0 Q -200 -22 0 -20 Q 200 -22 220 0 Z", WATER, { sw: 5 })}
          {rep([[-150, 220], [-110, 290], [-70, 250], [-30, 320], [10, 270], [50, 300], [90, 230], [130, 260], [170, 200]] as const, ([x, h], i) => {
            const sw = sway(t, 10, i), tip = `${x + sw} ${-h}`;
            return (
              <g>
                {Stroke(`M ${x} -10 Q ${x + sw * 0.3} ${-h * 0.5} ${tip}`, i % 2 ? LEAF_D : LEAF, 6, 5)}
                {i % 3 === 1 && <ellipse cx={x + sw * 0.85} cy={-h + 40} rx={9} ry={28} fill="#7A4A2A" {...s} strokeWidth={4} />}
                {i % 2 === 0 && <path d={`M ${x} -40 Q ${x + 30} ${-h * 0.4} ${x + 50 + sw * 0.5} ${-h * 0.6} Q ${x + 24} ${-h * 0.36} ${x + 4} -40 Z`} fill={LEAF_L} {...s} strokeWidth={4} />}
              </g>
            );
          })}
          {rep([[-60, -330, 0, 1], [110, -290, 2, -1]] as const, ([x0, y0, ph, d], i) => {
            const x = x0 + 30 * Math.sin(t * 1.3 + ph), y = y0 + 12 * Math.sin(t * 2.7 + ph), fl = 0.5 + 0.5 * Math.abs(Math.sin(t * 30 + ph));
            return (
              <g transform={`translate(${x} ${y}) scale(${d} 1)`}>
                {rep([-1, 1], (k) => <g transform={`scale(1 ${fl})`}>
                  <ellipse cx={-4 + k * 8} cy={-14} rx={8} ry={24} fill="#DDEEFF" stroke={INK} strokeWidth={2} opacity={0.8} transform={`rotate(${k * 30} ${-4 + k * 8} 0)`} />
                </g>)}
                <path d="M -60 0 L 6 0" stroke={INK} strokeWidth={9} strokeLinecap="round" />
                <path d="M -60 0 L 6 0" stroke={df[i]!} strokeWidth={5} strokeLinecap="round" />
                <circle cx={12} cy={0} r={8} fill={df[i]!} stroke={INK} strokeWidth={2.5} />
              </g>
            );
          })}
        </g>
      );
    } },
};
