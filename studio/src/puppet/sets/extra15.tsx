/** batch 15 (2026-12-13): nature, village farm, river, beach, mountains and weather — a haystack with a pitchfork, a
 *  flapping scarecrow, a turning bamboo water wheel (guồng nước), a well-sweep (cần vọt), a lift net (vó), a bobbing river
 *  skiff, a grazing buffalo, waterfall / surf / puddle pieces whose water moves, beach clutter and snowmen. Drawn with mat.tsx. */
import React from "react";
import { BAMBOO, BAMBOO_D, CREAM, DARK, Flame, Fronds, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, ORANGE, PINK, type PropDef, RED, STONE, STONE_D, STRAW, Steam, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, Blobs, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, Stones, Tuft, dk, hash, lt, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (stem, rope, thin pole): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** an almond leaf from (x, y), pointing at angle a (degrees, 0 = right) */
const Leaf = (x: number, y: number, len: number, a: number, c: string, wid = 0.32, sw = 4) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M 0 0 Q ${len * 0.5} ${-len * wid} ${len} 0 Q ${len * 0.5} ${len * wid} 0 0 Z`} fill={c} {...s} strokeWidth={sw} />
    <path d={`M ${len * 0.12} 0 L ${len * 0.8} 0`} stroke={dk(c, 0.35)} strokeWidth={2.5} strokeLinecap="round" />
  </g>
);
/** a snow ball with a cool shade on the lower right */
const SnowBall = (x: number, y: number, r: number) => (
  <g><circle cx={x} cy={y} r={r} fill="#C9DCEB" />
    <circle cx={x - r * 0.12} cy={y - r * 0.12} r={r * 0.86} fill="#FFFFFF" />
    <circle cx={x} cy={y} r={r} fill="none" {...s} strokeWidth={6} /></g>
);
/** animated water ripple lines along y between x0 and x1 */
const Ripples = (t: number, x0: number, x1: number, y: number, n = 5, c = "#FFFFFF") => (
  <g opacity={0.75}>{rep(range(n), (i) => {
    const x = x0 + ((x1 - x0) * (i + 0.5)) / n + 14 * Math.sin(t * 1.3 + i * 1.7);
    return <path d={`M ${x - 26} ${y + (i % 2) * 10} q 13 -8 26 0 q 13 8 26 0`} fill="none" stroke={c} strokeWidth={4} strokeLinecap="round" />;
  })}</g>
);
const SAND = "#E8CC8E", SNOW_SH = "#C9DCEB", BARK = "#7A5A3A";

export const EXTRA15: Record<string, PropDef> = {
  // ── village farm ────────────────────────────────────────────────────────────
  "hay-mound-pitchfork": { d: "big rice-straw stack on a pole with a pitchfork leaning on it (đống rơm), village yard", r: "blocking",
    g: { w: 540, h: 470 },
    b: (_t, v) => {
      const c = pick(v, [STRAW, "#D9A84A", "#E6C46A"]);
      return (
        <g>
          {Rod(0, -300, 0, -390, WOOD_D, 10)}
          {Shape("M -215 0 Q -235 -150 -135 -250 Q -65 -322 0 -324 Q 65 -322 135 -250 Q 235 -150 215 0 Z", c,
            { shade: "M -212 -50 Q 0 -80 212 -50 L 215 0 L -215 0 Z", hi: "M -150 -215 Q -95 -285 -25 -304" })}
          {rep(range(22), (i) => { const x = -180 + (i % 11) * 34 + hash(i, 2) * 14, y = -60 - Math.floor(i / 11) * 110 - hash(i, 5) * 60, k = 1 - Math.abs(x) / 260;
            return <path d={`M ${x} ${y} q ${8 + hash(i) * 10} ${-24 * k} ${2} ${-46 * k}`} fill="none" stroke={dk(c, 0.38)} strokeWidth={3} strokeLinecap="round" opacity={0.8} />; })}
          {Shape("M -52 -300 Q 0 -350 52 -300 Q 0 -286 -52 -300 Z", lt(c, 0.15), { sw: 5 })}
          <g transform="translate(250 0) rotate(-13)">
            {Rod(0, 0, 0, -380, WOOD_L, 11)}
            {Stroke("M -30 -380 Q 0 -394 30 -380", METAL_D, 6)}
            {rep([-28, 0, 28], (x) => Stroke(`M ${x} -382 Q ${x * 1.1} -420 ${x * 0.9} -456`, METAL, 5))}
          </g>
          {rep([-240, -170, 120, 190], (x, i) => <path d={`M ${x} -4 l ${30 + i * 4} ${-8 - i * 2}`} stroke={dk(c, 0.2)} strokeWidth={4} strokeLinecap="round" />)}
          {Tuft(-240, 1.1)}
        </g>
      );
    } },
  "rice-sheaves": { d: "three sheaves of harvested golden rice standing in the stubble field (bó lúa gặt)", r: "",
    g: { w: 380, h: 230 },
    b: (t) => (
      <g>
        {rep([-120, 0, 120], (x, i) => {
          const w = sway(t, 3, i);
          return (
            <g>
              {rep(range(7), (k) => { const bx = x - 36 + k * 12, tx = x - 48 + k * 16 + w; return <g>
                {Stroke(`M ${bx} 0 L ${x - 6 + k * 2} -100 L ${tx} -175`, "#C9A84A", 5, 5)}
                <path d={`M ${tx} -175 q ${(k - 3) * 9} -14 ${(k - 3) * 14 + 6} 22`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
                <path d={`M ${tx} -175 q ${(k - 3) * 9} -14 ${(k - 3) * 14 + 6} 22`} fill="none" stroke="#E8B83A" strokeWidth={6} strokeLinecap="round" strokeDasharray="5 4" />
              </g>; })}
              <rect x={x - 26} y={-110} width={52} height={14} rx={6} fill="#8E6A2E" {...s} strokeWidth={4} />
            </g>
          );
        })}
        {rep(range(9), (i) => <path d={`M ${-170 + i * 42} 0 l ${4} -18`} stroke="#A8904A" strokeWidth={5} strokeLinecap="round" />)}
      </g>
    ) },
  "scarecrow-flapping": { d: "field scarecrow on a pole in a conical hat (bù nhìn rơm), sleeves and rags flapping in the wind", r: "",
    g: { w: 400, h: 600 },
    b: (t, v) => {
      const c = pick(v, ["#C8352E", "#3D6B8F", "#7C9A6A", "#D9B45A"]);
      return (
        <g>
          {Rod(0, 0, 0, -500, WOOD_D, 16)}
          {Rod(-170, -385, 170, -385, WOOD, 12)}
          {rep([-1, 1], (d, i) => <g transform={`rotate(${sway(t, 7, i * 1.3) * d} ${d * 70} -395)`}>
            {Shape(`M ${d * 66} -418 L ${d * 168} -410 L ${d * 176} -362 L ${d * 66} -366 Z`, c, { sw: 6 })}
            {rep([0, 1, 2], (k) => <path d={`M ${d * 172} ${-400 + k * 14} l ${d * (22 + k * 6)} ${4 + k * 6}`} stroke={STRAW} strokeWidth={6} strokeLinecap="round" />)}
            <g transform={`rotate(${sway(t, 18, i + 2)} ${d * 150} -364)`}>{Shape(`M ${d * 140} -366 L ${d * 162} -366 L ${d * 156} -300 Z`, dk(c, 0.15), { sw: 4 })}</g>
          </g>)}
          {Shape("M -72 -425 L 72 -425 L 82 -235 Q 0 -220 -82 -235 Z", c, { hi: "M -60 -405 L -64 -260" })}
          {Box(14, -330, 44, 40, pick(v, ["#E8C66A", "#C8352E", "#F4F1EA"], 3), { sw: 4, flat: true })}
          {Stitch("M 18 -326 L 54 -326 L 54 -294 L 18 -294", INK, 2.5)}
          <path d="M -80 -268 Q 0 -256 80 -268" fill="none" stroke={STRAW} strokeWidth={10} />
          {rep(range(7), (k) => <path d={`M ${-60 + k * 20} -232 l ${sway(t, 4, k)} 34`} stroke={STRAW} strokeWidth={6} strokeLinecap="round" />)}
          <circle cx={0} cy={-470} r={52} fill="#E3CFA0" {...s} />
          <path d="M -26 -482 l 14 14 m 0 -14 l -14 14 M 12 -482 l 14 14 m 0 -14 l -14 14" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          <path d="M -20 -448 Q 0 -436 20 -448" {...thin} />
          {Stitch("M -40 -440 Q 0 -420 40 -440", INK, 2.5)}
          {Shape("M -98 -500 L 0 -590 L 98 -500 Q 0 -486 -98 -500 Z", "#E8D49A", { hi: "M -60 -510 L -10 -570" })}
          {rep([-1, 1], (d) => <path d={`M ${d * 46} -500 L ${d * 14} -580`} stroke={dk("#E8D49A", 0.3)} strokeWidth={2.5} />)}
          {Tuft(-20, 1)}
        </g>
      );
    } },
  "rice-seedling-bundles": { d: "bundles of young rice seedlings tied with straw, standing in a muddy flooded patch ready to transplant (bó mạ)", r: "",
    g: { w: 340, h: 170 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-12} rx={168} ry={22} fill="#8C7A55" {...s} strokeWidth={5} />
        <ellipse cx={-20} cy={-16} rx={120} ry={10} fill="#A9C6CF" opacity={0.6} />
        {rep([-110, -35, 40, 115], (x, i) => (
          <g>
            {rep(range(8), (k) => { const a = ((k - 3.5) / 3.5) * 28 + sway(t, 3, i + k * 0.3), L = 105 + hash(i, k) * 30, r = (a * Math.PI) / 180;
              return Stroke(`M ${x} -40 q ${Math.sin(r) * L * 0.2} ${-L * 0.6} ${Math.sin(r) * L} ${-Math.cos(r) * L}`, k % 2 ? LEAF_L : "#7DB85A", 4, 5); })}
            {rep(range(5), (k) => <path d={`M ${x - 10 + k * 5} -32 l ${(k - 2) * 3} 20`} stroke="#6A4A2A" strokeWidth={3} strokeLinecap="round" />)}
            <rect x={x - 14} y={-46} width={28} height={12} rx={5} fill={STRAW} {...s} strokeWidth={3.5} />
          </g>
        ))}
      </g>
    ) },
  "bamboo-noria": { d: "giant bamboo irrigation water wheel turning in the stream, tubes lifting water into a trough (guồng nước)", r: "",
    g: { w: 700, h: 720 },
    b: (t) => (
      <g>
        {rep([-1, 1], (d) => Rod(d * 150, -20, 0, -360, BAMBOO_D, 18))}
        {Rod(330, -20, 330, -600, BAMBOO_D, 14)}
        <g transform={`translate(0 -360) rotate(${t * 16})`}>
          {rep(range(12), (i) => <g transform={`rotate(${i * 30})`}>
            {Stroke("M 0 0 L 0 -300", BAMBOO, 8, 8)}
            <rect x={-26} y={-312} width={52} height={36} fill="#B79A54" {...s} strokeWidth={4} />
            <path d="M -18 -300 L 18 -300" stroke={dk("#B79A54", 0.4)} strokeWidth={2.5} />
            <g transform="translate(22 -300) rotate(-40)"><rect x={-8} y={-42} width={16} height={48} rx={5} fill={BAMBOO} {...s} strokeWidth={3.5} /></g>
          </g>)}
          <circle cx={0} cy={0} r={300} fill="none" stroke={INK} strokeWidth={20} />
          <circle cx={0} cy={0} r={300} fill="none" stroke={BAMBOO} strokeWidth={10} />
          <circle cx={0} cy={0} r={190} fill="none" stroke={INK} strokeWidth={14} />
          <circle cx={0} cy={0} r={190} fill="none" stroke={BAMBOO_D} strokeWidth={6} />
        </g>
        <circle cx={0} cy={-360} r={30} fill={WOOD_D} {...s} strokeWidth={5} />
        {Box(110, -612, 240, 26, BAMBOO, { rx: 10, sw: 5 })}
        {rep(range(4), (i) => { const p = (t * 1.4 + i / 4) % 1; return <ellipse cx={-250 - p * 20} cy={-460 + p * 380} rx={6} ry={12} fill="#BFE3F0" stroke={INK} strokeWidth={2} opacity={1 - p * 0.5} />; })}
        {rep(range(3), (i) => { const p = (t * 1.8 + i / 3) % 1; return <ellipse cx={352 + p * 6} cy={-586 + p * 60} rx={5} ry={10} fill="#BFE3F0" stroke={INK} strokeWidth={2} />; })}
      </g>
    ),
    f: (t) => (
      <g>
        <path d="M -350 -60 Q -175 -72 0 -60 Q 175 -48 350 -60 L 350 0 L -350 0 Z" fill={WATER} opacity={0.9} />
        <path d="M -350 -60 Q -175 -72 0 -60 Q 175 -48 350 -60" fill="none" {...s} strokeWidth={5} />
        {Ripples(t, -320, 320, -34, 6)}
      </g>
    ) },
  "well-sweep": { d: "village well with a counterweighted bamboo well-sweep lever and a hanging bucket, see-sawing slowly (cần vọt / giếng làng)", r: "beside",
    g: { w: 780, h: 600 },
    b: (t) => {
      const a = 0.3 + 0.1 * Math.sin(t * 0.9), cx = Math.cos(a), sy = Math.sin(a), px = 110, py = -350;
      const lx = px - 400 * cx, ly = py - 400 * sy, rx = px + 270 * cx, ry = py + 270 * sy;
      return (
        <g>
          {Rod(px, 0, px, -320, WOOD_D, 22)}
          {Rod(px, -320, px - 24, -372, WOOD_D, 12)}{Rod(px, -320, px + 24, -372, WOOD_D, 12)}
          {Rod(lx, ly, rx, ry, BAMBOO, 14)}
          <circle cx={px} cy={py} r={8} fill={INK} />
          {Shape(`M ${rx - 40} ${ry + 10} Q ${rx - 46} ${ry - 40} ${rx} ${ry - 44} Q ${rx + 46} ${ry - 40} ${rx + 40} ${ry + 10} Q ${rx} ${ry + 26} ${rx - 40} ${ry + 10} Z`, STONE, { hi: `M ${rx - 28} ${ry - 10} Q ${rx - 24} ${ry - 32} ${rx - 4} ${ry - 34}` })}
          <ellipse cx={-260} cy={-120} rx={112} ry={24} fill="#2C4A5A" {...s} strokeWidth={6} />
          {Stroke(`M ${lx} ${ly} L ${lx} ${ly + 300}`, BAMBOO_D, 6, 6)}
          {Box(lx - 30, ly + 296, 60, 50, WOOD, { rx: 6, sw: 5, grain: "v" })}
          <g>
            <path d="M -372 -120 L -372 0 L -148 0 L -148 -120 Q -260 -96 -372 -120 Z" fill={STONE} />
            {Stones(-372, -110, 224, 110, "#A69A8A", { row: 36, minW: 50, maxW: 80, seed: 9, rx: 5 })}
            <path d="M -372 -120 L -372 0 L -148 0 L -148 -120" fill="none" {...s} />
            <path d="M -372 -120 Q -260 -96 -148 -120" fill="none" stroke={INK} strokeWidth={8} />
            <path d="M -372 -120 Q -260 -96 -148 -120" fill="none" stroke="#C2B8A8" strokeWidth={4} />
          </g>
          {Tuft(-385, 1)}{Tuft(160, 0.9)}
        </g>
      );
    } },
  "beehive-boxes": { d: "two painted wooden beehive boxes on brick stands, bees buzzing round the entrances (thùng nuôi ong)", r: "",
    g: { w: 400, h: 290 },
    b: (t, v) => (
      <g>
        {rep([-100, 100], (x, i) => {
          const c = pick((v ?? 0) + i, ["#F4F1EA", "#7FB0D0", "#E8C66A", "#A8C98A"], i);
          return (
            <g>
              {Box(x - 60, -50, 36, 50, "#B5643C", { sw: 5 })}{Box(x + 24, -50, 36, 50, "#B5643C", { sw: 5 })}
              {Box(x - 76, -200, 152, 150, c, { rx: 4, grain: "h" })}
              <path d={`M ${x - 76} -125 L ${x + 76} -125`} stroke={INK} strokeWidth={4} />
              <rect x={x - 34} y={-66} width={68} height={10} rx={4} fill={DARK} />
              {Shape(`M ${x - 92} -198 L ${x + 92} -198 L ${x + 84} -236 L ${x - 84} -236 Z`, dk(c, 0.3))}
              {rep(range(3), (k) => { const bx = x + 70 * Math.cos(t * 2.2 + k * 2.1 + i), by = -120 + 50 * Math.sin(t * 3.1 + k * 1.7 + i * 2);
                return <g transform={`translate(${bx} ${by})`}>
                  <ellipse cx={-2} cy={-8} rx={6} ry={8} fill="#FFFFFF" opacity={0.8} stroke={INK} strokeWidth={1.5} />
                  <ellipse cx={0} cy={0} rx={9} ry={6} fill={YELLOW} stroke={INK} strokeWidth={2.5} />
                  <path d="M -2 -5 L -2 5 M 3 -5 L 3 5" stroke={INK} strokeWidth={2.5} />
                </g>; })}
            </g>
          );
        })}
      </g>
    ) },
  "hen-chicks": { d: "mother hen pecking the ground with three yellow chicks hopping around her (gà mẹ gà con)", r: "",
    g: { w: 340, h: 170 },
    b: (t, v) => {
      const c = pick(v, ["#B5643C", "#F4F1EA", "#3A3530", "#D9A84A"]), peck = Math.max(0, Math.sin(t * 3)) * 38;
      return (
        <g>
          {rep([-80, -50], (x) => <path d={`M ${x} -34 L ${x - 4} 0 M ${x - 16} 0 L ${x + 10} 0`} stroke="#E0A030" strokeWidth={5} strokeLinecap="round" />)}
          {Shape("M -150 -130 Q -170 -80 -130 -70 L -120 -90 Z", dk(c, 0.25))}
          {Shape("M -140 -120 Q -168 -150 -150 -170 Q -120 -140 -105 -110 Z", dk(c, 0.15), { sw: 5 })}
          {Shape("M -140 -80 Q -145 -125 -90 -128 L -20 -118 Q 10 -100 0 -66 Q -20 -32 -80 -32 Q -135 -38 -140 -80 Z", c, { hi: "M -120 -100 Q -100 -118 -70 -120" })}
          <path d="M -110 -86 Q -80 -60 -40 -80" fill="none" stroke={dk(c, 0.35)} strokeWidth={4} strokeLinecap="round" />
          <g transform={`rotate(${peck} -18 -108)`}>
            {Shape("M -30 -104 Q -32 -140 -4 -150 Q 26 -150 28 -124 Q 24 -100 0 -96 Z", c, { sw: 6 })}
            <path d="M -6 -150 q 4 -18 12 -4 q 6 -14 12 4 q 6 -6 6 6 Z" fill={RED} {...s} strokeWidth={3} />
            <path d="M 26 -128 L 46 -120 L 26 -114 Z" fill="#F0B429" {...s} strokeWidth={3} />
            <path d="M 14 -110 q 6 10 0 16" fill={RED} stroke={INK} strokeWidth={2} />
            <circle cx={10} cy={-130} r={4} fill={INK} />
          </g>
          {rep([60, 110, 150], (x, i) => { const y = -Math.abs(Math.sin(t * 4 + i * 1.3)) * 8, f = i === 1 ? -1 : 1;
            return <g transform={`translate(${x} ${y}) scale(${f} 1)`}>
              <path d="M -6 -12 L -8 0 M 6 -12 L 6 0" stroke="#E0A030" strokeWidth={3.5} strokeLinecap="round" />
              <ellipse cx={0} cy={-26} rx={20} ry={16} fill={YELLOW} {...s} strokeWidth={4} />
              <circle cx={14} cy={-44} r={12} fill={YELLOW} {...s} strokeWidth={4} />
              <path d="M 24 -46 L 34 -42 L 24 -38 Z" fill={ORANGE} stroke={INK} strokeWidth={2} /><circle cx={17} cy={-47} r={2.5} fill={INK} />
            </g>; })}
        </g>
      );
    } },
  "duck-flock": { d: "three ducks waddling in a line across the village yard / dike (đàn vịt)", r: "",
    g: { w: 460, h: 150 },
    b: (t, v) => (
      <g>
        {rep([-150, 0, 150], (x, i) => {
          const c = pick((v ?? 0) + i, [WHITE, "#8C6E4A", WHITE, "#A89070"], i), w = 5 * Math.sin(t * 6 + i * 1.4);
          return (
            <g transform={`translate(${x} 0) rotate(${w} 0 0)`}>
              <path d="M -20 -14 L -24 0 L -36 0 M 10 -14 L 8 0 L -4 0" fill="none" stroke={ORANGE} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
              {Shape("M -62 -48 Q -76 -80 -50 -76 Q -20 -78 20 -74 Q 50 -70 46 -38 Q 34 -12 -14 -12 Q -56 -16 -62 -48 Z", c, { hi: "M -46 -66 Q -20 -72 10 -68" })}
              <path d="M -30 -52 Q -6 -36 22 -50" fill="none" stroke={dk(c, 0.3)} strokeWidth={4} strokeLinecap="round" />
              {Shape("M 22 -70 Q 18 -104 32 -112 L 46 -104 Q 40 -86 40 -66 Z", c, { sw: 5 })}
              <circle cx={40} cy={-116} r={22} fill={c === WHITE ? WHITE : "#2F6B48"} {...s} strokeWidth={5} />
              <path d="M 58 -118 Q 80 -116 80 -106 Q 70 -102 56 -106 Z" fill={ORANGE} {...s} strokeWidth={3} />
              <circle cx={46} cy={-122} r={3.5} fill={INK} />
            </g>
          );
        })}
      </g>
    ) },
  "buffalo-grazing": { d: "a big water buffalo with curved horns grazing, head down, tail swishing (con trâu)", r: "blocking",
    g: { w: 640, h: 440 },
    b: (t, v) => {
      const c = pick(v, ["#4A4A52", "#5A5048", "#6B6560"]), hd = 3 * Math.sin(t * 1.2);
      return (
        <g>
          {rep([[-120, -170, 0.15], [180, -170, 0.15]] as const, ([x, y, k]) => Rod(x + 30, y, x + 34, -14, dk(c, k + 0.1), 30))}
          {Shape("M -170 -320 Q -60 -372 120 -352 Q 236 -340 244 -250 Q 250 -168 206 -150 L -140 -150 Q -206 -200 -170 -320 Z", c,
            { shade: "M -150 -190 Q 40 -160 230 -190 L 206 -150 L -140 -150 Z", hi: "M -130 -320 Q -40 -356 100 -344" })}
          {rep([[-140, -170], [196, -170]] as const, ([x, y]) => Rod(x, y, x - 4, -14, c, 32))}
          {rep([-110, -144, 160, 192], (x) => <rect x={x - 24 + (x > 0 ? 6 : 0)} y={-18} width={40} height={18} rx={5} fill={DARK} {...s} strokeWidth={4} />)}
          <g transform={`rotate(${sway(t, 14)} 238 -300)`}>
            {Stroke("M 238 -300 Q 274 -230 264 -150", c, 7, 6)}
            {Shape("M 254 -160 Q 262 -116 280 -150 Q 276 -172 264 -160 Z", DARK, { sw: 4 })}
          </g>
          <path d="M 40 -300 Q 70 -280 60 -240" fill="none" stroke={dk(c, 0.3)} strokeWidth={4} strokeLinecap="round" />
          <g transform={`rotate(${hd} -160 -290)`}>
            {Shape("M -226 -258 Q -226 -316 -170 -334 Q -120 -346 -90 -312 Q -130 -324 -168 -312 Q -200 -300 -204 -252 Z", "#BFB29A", { sw: 5 })}
            {Shape("M -140 -334 Q -214 -330 -250 -256 Q -286 -170 -288 -112 Q -286 -72 -248 -72 Q -208 -76 -200 -116 Q -182 -196 -120 -236 Z", c, { hi: "M -214 -280 Q -246 -220 -256 -150" })}
            {Shape("M -252 -254 Q -256 -326 -196 -346 Q -146 -360 -112 -326 Q -152 -338 -192 -324 Q -226 -310 -226 -250 Z", "#E3D8C0", { sw: 5, hi: "M -240 -290 Q -234 -326 -196 -338" })}
            <path d="M -214 -238 Q -170 -244 -156 -222 Q -182 -214 -208 -224 Z" fill={dk(c, 0.15)} {...s} strokeWidth={4} />
            <circle cx={-238} cy={-206} r={6} fill={INK} />
            <ellipse cx={-260} cy={-94} rx={16} ry={9} fill={dk(c, 0.4)} />
          </g>
          {rep([-300, -250, -200], (x, i) => Stroke(`M ${x} 0 q ${sway(t, 4, i)} -26 ${4 + i * 3} -46`, "#6E9A44", 5, 5))}
        </g>
      );
    } },
  "firewood-stack": { d: "neat stack of split firewood logs between two stakes (đống củi)", r: "",
    g: { w: 420, h: 280 },
    b: () => (
      <g>
        {rep([-190, 190], (x) => Rod(x, 0, x, -250, WOOD_D, 14))}
        {rep([5, 4, 3, 2], (n, row) => <g>{rep(range(n), (k) => { const x = -136 + k * 68 + row * 34, y = -34 - row * 58, c = pick(row * 7 + k, [WOOD_L, "#C79A62", "#B4824C"]);
          return <g><circle cx={x} cy={y} r={34} fill={c} {...s} strokeWidth={6} />
            <circle cx={x} cy={y} r={34} fill="none" stroke={BARK} strokeWidth={6} opacity={0.6} />
            <circle cx={x + 2} cy={y + 1} r={18} fill="none" stroke={dk(c, 0.3)} strokeWidth={2.5} />
            <circle cx={x + 3} cy={y + 2} r={6} fill={dk(c, 0.3)} /></g>; })}</g>)}
        {Tuft(-210, 0.9)}{Tuft(205, 0.8)}
      </g>
    ) },
  "tree-stump-axe": { d: "chopping stump with an axe stuck in it, wood chips and a split log beside (gốc cây bổ củi)", r: "beside",
    g: { w: 320, h: 260 },
    b: () => (
      <g>
        {Shape("M -96 0 Q -84 -60 -82 -140 L 82 -140 Q 84 -60 100 0 Q 120 4 136 0 L -136 0 Q -116 -4 -96 0 Z", WOOD,
          { shade: "M 40 -130 L 82 -140 Q 84 -60 100 0 L 40 0 Z", hi: "M -66 -126 L -70 -20" })}
        {rep([-50, -10, 30, 60], (x, i) => <path d={`M ${x} -120 q ${i % 2 ? 6 : -6} 50 ${i % 2 ? -4 : 4} 100`} {...thin} strokeWidth={3} stroke={dk(WOOD, 0.4)} />)}
        <ellipse cx={0} cy={-140} rx={82} ry={22} fill={WOOD_L} {...s} strokeWidth={6} />
        <ellipse cx={0} cy={-140} rx={52} ry={13} fill="none" stroke={dk(WOOD_L, 0.3)} strokeWidth={2.5} />
        <ellipse cx={0} cy={-140} rx={24} ry={6} fill="none" stroke={dk(WOOD_L, 0.3)} strokeWidth={2.5} />
        {Rod(14, -152, 128, -246, WOOD_L, 12)}
        {Shape("M -24 -150 L 26 -180 L 36 -154 Q 18 -140 -10 -138 Z", METAL, { sw: 5, hi: "M 20 -170 L 30 -156" })}
        {rep([[-120, -6, 20], [130, -4, -30], [160, -8, 50], [-150, -4, -10]] as const, ([x, y, a]) => <rect x={x - 12} y={y - 6} width={24} height={12} rx={2} fill={WOOD_L} {...s} strokeWidth={3} transform={`rotate(${a} ${x} ${y})`} />)}
        {Tuft(-150, 0.9)}
      </g>
    ) },
  // ── river ────────────────────────────────────────────────────────────────────
  "river-skiff": { d: "small open wooden river skiff with painted bow eyes and a paddle, bobbing on the water (xuồng ba lá)", r: "inside ride seat",
    g: { w: 660, h: 220, seat: 70 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-6} rx={340} ry={20} fill={WATER} opacity={0.85} />
        <g transform={`translate(0 ${4 * Math.sin(t * 1.6)}) rotate(${1.2 * Math.sin(t * 1.1)} 0 -60)`}>
          <path d="M -300 -132 Q 0 -96 300 -132 Q 0 -152 -300 -132 Z" fill={dk(WOOD, 0.45)} {...s} strokeWidth={5} />
          {Rod(-150, -120, -40, -250, WOOD_L, 10)}
          {Shape("M -60 -244 Q -40 -300 -18 -262 L -34 -228 Z", WOOD_L, { sw: 5 })}
        </g>
      </g>
    ),
    f: (t, v) => {
      const c = pick(v, [WOOD, "#3E6A5A", "#4F6E8C"]);
      return (
        <g>
          <g transform={`translate(0 ${4 * Math.sin(t * 1.6)}) rotate(${1.2 * Math.sin(t * 1.1)} 0 -60)`}>
            {Shape("M -316 -140 Q -150 -108 0 -106 Q 150 -108 316 -140 Q 268 -22 150 -12 L -150 -12 Q -268 -22 -316 -140 Z", c,
              { shade: "M -250 -40 Q 0 -20 250 -40 Q 220 -14 150 -12 L -150 -12 Q -220 -14 -250 -40 Z" })}
            <path d="M -296 -112 Q 0 -78 296 -112 M -270 -76 Q 0 -48 270 -76" fill="none" stroke={dk(c, 0.35)} strokeWidth={3} />
            <path d="M -316 -140 Q -150 -108 0 -106 Q 150 -108 316 -140" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
            <path d="M -316 -140 Q -150 -108 0 -106 Q 150 -108 316 -140" fill="none" stroke={lt(c, 0.25)} strokeWidth={6} strokeLinecap="round" />
            <ellipse cx={250} cy={-98} rx={18} ry={11} fill={WHITE} {...s} strokeWidth={3} /><circle cx={254} cy={-98} r={6} fill={INK} />
            <path d="M 226 -98 Q 250 -116 272 -100" fill="none" stroke={RED} strokeWidth={4} />
          </g>
          {Ripples(t, -340, 340, -10, 6)}
        </g>
      );
    } },
  "bamboo-jetty": { d: "rickety wooden jetty / landing stage on stilts over the river with a mooring post and rope (bến sông)", r: "",
    g: { w: 620, h: 300 },
    b: (t) => (
      <g>
        <path d="M -310 -60 Q -150 -68 0 -60 Q 150 -52 310 -60 L 310 0 L -310 0 Z" fill={WATER} {...s} strokeWidth={5} />
        {rep([-250, -90, 90, 250], (x) => Rod(x, -14, x, -190, WOOD_D, 18))}
        {Stroke("M -250 -100 L -90 -170 M -90 -100 L 90 -170 M 90 -100 L 250 -170", WOOD_D, 6, 6)}
        {Box(-300, -200, 600, 30, WOOD, { rx: 4 })}
        {rep(range(11), (i) => <path d={`M ${-250 + i * 50} -198 L ${-250 + i * 50} -172`} stroke={dk(WOOD, 0.45)} strokeWidth={3} />)}
        {Rod(270, -170, 270, -290, WOOD_D, 20)}
        <ellipse cx={270} cy={-232} rx={20} ry={8} fill="none" stroke={STRAW} strokeWidth={7} />
        {Stroke(`M 270 -232 Q 310 -150 ${300 + 6 * Math.sin(t)} -64`, "#C9A86A", 4, 4)}
        <ellipse cx={-200} cy={-212} rx={40} ry={12} fill="none" stroke={INK} strokeWidth={10} /><ellipse cx={-200} cy={-212} rx={40} ry={12} fill="none" stroke="#C9A86A" strokeWidth={5} />
        {Ripples(t, -300, 300, -30, 6)}
      </g>
    ) },
  "mossy-river-rocks": { d: "cluster of rounded river boulders with moss caps, water rippling round their feet (đá rêu ven suối)", r: "",
    g: { w: 460, h: 210 },
    b: (t, v) => {
      const c = pick(v, [STONE, "#8E8A80", "#A3998A"]);
      return (
        <g>
          {rep([[-140, 0.7], [150, 0.8], [0, 1.15]] as const, ([x, k], i) => (
            <g transform={`translate(${x} 0) scale(${k})`}>
              {Shape("M -100 0 Q -118 -100 -40 -140 Q 40 -168 96 -100 Q 124 -40 110 0 Z", i === 2 ? c : dk(c, 0.08),
                { shade: "M 30 -20 Q 90 -40 104 -90 Q 124 -40 110 0 L 20 0 Z", hi: "M -84 -70 Q -64 -120 -20 -134" })}
              <path d="M -70 -118 Q -20 -158 50 -148 Q 96 -124 100 -92 Q 80 -96 70 -84 Q 50 -100 20 -96 Q 0 -112 -24 -100 Q -50 -112 -70 -118 Z" fill={i === 1 ? LEAF_L : "#6F9A3A"} {...s} strokeWidth={4} />
            </g>
          ))}
          {rep(range(3), (i) => { const p = (t * 0.6 + i / 3) % 1; return <ellipse cx={-10 + (i - 1) * 140} cy={-4} rx={120 + 60 * p} ry={12 + 6 * p} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.7 * (1 - p)} />; })}
        </g>
      );
    } },
  "lift-net": { d: "square bamboo lift net (vó / cất vó) on a long pole from the bank, slowly raised out of the river dripping", r: "",
    g: { w: 720, h: 620 },
    b: (t) => {
      const ny = -150 - 70 * (0.5 + 0.5 * Math.sin(t * 0.5)), tx = 160, ty = -540, x0 = 20, x1 = 300, dep = 70;
      const yAt = (u: number) => ny + 4 * dep * u * (1 - u);
      return (
        <g>
          <path d="M -120 -40 Q 120 -50 360 -40 L 360 0 L -120 0 Z" fill={WATER} {...s} strokeWidth={5} />
          {Shape("M -360 0 Q -350 -70 -260 -84 Q -160 -84 -100 0 Z", "#8A7A4A", { hi: "M -320 -50 Q -290 -74 -250 -78" })}
          {Rod(-300, -60, tx, ty, BAMBOO_D, 14)}
          {rep([x0, x1], (x) => Stroke(`M ${tx} ${ty} Q ${(x + tx) / 2 + (x - tx) * 0.25} ${(ty + ny) / 2} ${x} ${ny}`, BAMBOO, 5, 6))}
          <path d={`M ${x0} ${ny} Q ${(x0 + x1) / 2} ${ny + 2 * dep} ${x1} ${ny} Z`} fill="#E8E2D0" opacity={0.35} />
          {rep(range(9), (i) => { const u = (i + 1) / 10, x = x0 + (x1 - x0) * u; return <path d={`M ${x} ${ny} L ${x} ${yAt(u)}`} stroke={INK} strokeWidth={2} opacity={0.7} />; })}
          {rep([0.25, 0.5, 0.75], (k) => { const d = dep * k, u = (1 - Math.sqrt(1 - d / dep)) / 2; return <path d={`M ${x0 + (x1 - x0) * u} ${ny + d} L ${x1 - (x1 - x0) * u} ${ny + d}`} stroke={INK} strokeWidth={2} opacity={0.7} />; })}
          <path d={`M ${x0} ${ny} Q ${(x0 + x1) / 2} ${ny + 2 * dep} ${x1} ${ny}`} fill="none" stroke={INK} strokeWidth={4} />
          <path d={`M ${x0} ${ny} L ${x1} ${ny}`} stroke={INK} strokeWidth={5} />
          {rep(range(4), (i) => { const p = (t * 1.6 + i / 4) % 1, x = x0 + 40 + i * 70, y0 = yAt((x - x0) / (x1 - x0)); return <ellipse cx={x} cy={y0 + p * (-30 - y0)} rx={4} ry={9} fill="#BFE3F0" stroke={INK} strokeWidth={1.5} opacity={1 - p * 0.6} />; })}
          {Ripples(t, -80, 340, -22, 4)}
        </g>
      );
    } },
  "reed-clump": { d: "clump of tall reeds with feathery plumes (cỏ lau / lau sậy) by the river, swaying in the wind", r: "",
    g: { w: 320, h: 510 },
    b: (t, v) => {
      const pc = pick(v, ["#EFE6D2", "#D9C39A", "#EFE6D2", "#7A4E2E"]), cattail = pc === "#7A4E2E";
      return (
        <g>
          {rep(range(6), (i) => { const x = -70 + i * 28, a = (i - 2.5) * 10 + sway(t, 3, i); const r = (a * Math.PI) / 180;
            return Stroke(`M ${x} 0 q ${Math.sin(r) * 60} -90 ${Math.sin(r) * 150} ${-180 + Math.abs(i - 2.5) * 10}`, LEAF_D, 7, 5); })}
          {rep(range(9), (i) => {
            const x = -64 + i * 16, h = 320 + hash(i, 4) * 120, lean = (i - 4) * 18 + sway(t, 14, i * 0.6), tx = x + lean, ty = -h;
            const ang = Math.atan2(lean, h * 0.5) * 180 / Math.PI;
            return <g>
              {Stroke(`M ${x} 0 Q ${x + lean * 0.2} ${-h * 0.6} ${tx} ${ty}`, "#8AA34A", 3.5, 5)}
              {cattail
                ? <rect x={tx - 10} y={ty - 60} width={20} height={64} rx={10} fill={pc} {...s} strokeWidth={4} transform={`rotate(${ang} ${tx} ${ty})`} />
                : <g transform={`rotate(${ang + 8} ${tx} ${ty})`}><path d={`M ${tx} ${ty} q -22 -40 -6 -96 q 20 30 24 60 q -4 24 -18 36 Z`} fill={pc} {...s} strokeWidth={4} />
                  <path d={`M ${tx - 2} ${ty - 10} q -6 -36 0 -70`} stroke={dk(pc, 0.25)} strokeWidth={2} fill="none" /></g>}
            </g>;
          })}
        </g>
      );
    } },
  // ── nature / woods / mountains ───────────────────────────────────────────────
  "wildflower-bush": { d: "low leafy bush dotted with wild flowers (bụi hoa dại), colours vary", r: "",
    g: { w: 240, h: 190 },
    b: (t, v) => {
      const fc = pick(v, [PINK, "#F4F1EA", YELLOW, "#9B6BD0", RED, ORANGE]);
      return (
        <g transform={`rotate(${sway(t, 1.2)} 0 0)`}>
          {Blobs([[-62, -62, 58], [50, -66, 62], [-4, -112, 62]], pick(v, [LEAF, "#6FAE52", "#4F9A55"], 5))}
          {rep([[-80, -80], [-40, -130], [10, -150], [60, -110], [80, -60], [-10, -70], [30, -40], [-60, -30]] as const, ([x, y], i) => (
            <g transform={`translate(${x} ${y}) rotate(${i * 23})`}>
              {rep(range(5), (k) => { const a = (k / 5) * Math.PI * 2; return <circle cx={11 * Math.cos(a)} cy={11 * Math.sin(a)} r={9} fill={fc} stroke={INK} strokeWidth={2.5} />; })}
              <circle cx={0} cy={0} r={6} fill={fc === YELLOW ? ORANGE : YELLOW} stroke={INK} strokeWidth={2} />
            </g>
          ))}
        </g>
      );
    } },
  "mushroom-cluster": { d: "cluster of wild forest mushrooms at the foot of a tree (nấm rừng)", r: "",
    g: { w: 220, h: 160 },
    b: (_t, v) => {
      const c = pick(v, ["#D8402F", "#A8744A", "#E8D8B0"]);
      return (
        <g>
          {rep([[-60, 80, 44], [10, 128, 56], [74, 64, 34], [-14, 46, 26]] as const, ([x, h, r], i) => (
            <g>
              {Shape(`M ${x - r * 0.28} 0 Q ${x - r * 0.34} ${-h * 0.5} ${x - r * 0.22} ${-h} L ${x + r * 0.22} ${-h} Q ${x + r * 0.34} ${-h * 0.5} ${x + r * 0.28} 0 Z`, CREAM, { sw: 5 })}
              {Shape(`M ${x - r} ${-h} Q ${x - r} ${-h - r * 1.15} ${x} ${-h - r * 1.15} Q ${x + r} ${-h - r * 1.15} ${x + r} ${-h} Q ${x} ${-h + r * 0.28} ${x - r} ${-h} Z`, i % 2 ? lt(c, 0.12) : c,
                { hi: `M ${x - r * 0.7} ${-h - r * 0.4} Q ${x - r * 0.5} ${-h - r * 0.95} ${x - r * 0.1} ${-h - r * 1.0}` })}
              {c === "#D8402F" && rep([[-0.4, -0.6], [0.3, -0.8], [0.5, -0.35], [-0.05, -0.35]] as const, ([u, w]) => <circle cx={x + u * r} cy={-h + w * r} r={r * 0.12} fill={WHITE} stroke={INK} strokeWidth={2} />)}
            </g>
          ))}
          {Tuft(-100, 0.8)}{Tuft(100, 0.7)}
        </g>
      );
    } },
  "fallen-log": { d: "big fallen mossy log lying in the forest, a broken branch stub and a mushroom on it; can be sat on (khúc gỗ đổ)", r: "seat",
    g: { w: 540, h: 190, seat: 120 },
    b: () => (
      <g>
        {Shape("M -226 -126 L 196 -132 L 214 -110 L 200 -86 L 222 -60 L 204 -34 L 212 -8 L -226 -4 Z", WOOD,
          { shade: "M -226 -34 L 210 -36 L 212 -8 L -226 -4 Z", hi: "M -200 -116 L 170 -120" })}
        {rep([-96, -70, -40], (y, i) => <path d={`M ${-180 + i * 30} ${y} q 100 ${i % 2 ? 6 : -6} 200 0 q 80 -4 150 2`} {...thin} strokeWidth={3} stroke={dk(WOOD, 0.4)} />)}
        <ellipse cx={-226} cy={-65} rx={34} ry={61} fill={WOOD_L} {...s} strokeWidth={6} />
        {rep([40, 24, 10], (r) => <ellipse cx={-226} cy={-65} rx={r * 0.56} ry={r} fill="none" stroke={dk(WOOD_L, 0.3)} strokeWidth={2.5} />)}
        {Rod(60, -128, 110, -186, WOOD, 14)}
        <path d="M -150 -128 Q -120 -150 -80 -132 Q -40 -150 0 -130 Q 20 -140 40 -130 L 40 -124 L -150 -122 Z" fill="#6F9A3A" {...s} strokeWidth={4} />
        {Shape("M 140 -130 Q 140 -158 160 -158 Q 180 -158 180 -130 Q 160 -124 140 -130 Z", "#C9874A", { sw: 4 })}
        {Tuft(-150, 1)}{Tuft(230, 0.8)}
      </g>
    ) },
  "wind-bent-grass": { d: "tuft of long wild grass bent over by a strong wind (cỏ gió)", r: "",
    g: { w: 260, h: 180 },
    b: (t) => (
      <g>
        {rep(range(13), (i) => {
          const x = -90 + i * 15, h = 120 + hash(i, 1) * 50, b = 50 + 30 * hash(i, 2) + sway(t * 1.6, 16, i * 0.5);
          return Stroke(`M ${x} 0 Q ${x + 6} ${-h * 0.6} ${x + b} ${-h + b * 0.3}`, pick(i, ["#6E9A44", "#8CB85A", "#5E8A44"]), 5, 5);
        })}
      </g>
    ) },
  "autumn-leaf-pile": { d: "heap of fallen autumn leaves, a few still tumbling down onto it (đống lá vàng)", r: "",
    g: { w: 340, h: 170 },
    b: (t) => (
      <g>
        {Shape("M -160 0 Q -150 -60 -80 -80 Q 0 -100 80 -80 Q 150 -60 160 0 Z", "#C8742E")}
        {rep(range(26), (i) => { const u = hash(i, 3), x = -140 + u * 280, top = -80 * (1 - ((x / 160) ** 2)), y = top * (0.2 + 0.8 * hash(i, 7));
          return Leaf(x - 14, y, 30, hash(i, 9) * 360, pick(i, [ORANGE, "#D8402F", YELLOW, "#B5643C", "#E8A33A"], 4), 0.34, 3); })}
        {rep(range(3), (i) => { const p = (t * 0.35 + i / 3) % 1, x = -100 + i * 90 + 30 * Math.sin(t * 2 + i * 2), y = -165 + p * 110;
          return <g opacity={p > 0.85 ? (1 - p) / 0.15 : 1}>{Leaf(x, y, 30, 40 * Math.sin(t * 3 + i) + i * 90, pick(i + 3, [ORANGE, "#D8402F", YELLOW]), 0.34, 3)}</g>; })}
      </g>
    ) },
  "rock-outcrop": { d: "craggy mountain rock outcrop with a little pine clinging to a ledge (mỏm đá núi)", r: "blocking",
    g: { w: 620, h: 500 },
    b: (_t, v) => {
      const c = pick(v, [STONE, "#A39886", "#8C8F96"]);
      return (
        <g>
          {Shape("M -300 0 L -272 -140 L -204 -222 L -152 -360 L -60 -470 L 30 -444 L 90 -330 L 170 -300 L 232 -180 L 300 -100 L 310 0 Z", c,
            { shade: "M 30 -444 L 90 -330 L 170 -300 L 232 -180 L 300 -100 L 310 0 L 40 0 L 60 -200 Z", hi: "M -260 -150 L -196 -230 L -146 -360 L -64 -456" })}
          <path d="M -60 -470 L -40 -330 L -100 -220 M -40 -330 L 60 -200 L 40 0 M -204 -222 L -100 -220 L -150 -80 M 170 -300 L 140 -160 L 232 -180 M 140 -160 L 200 -40" fill="none" stroke={dk(c, 0.45)} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
          {Rod(130, -310, 166, -380, WOOD_D, 10)}
          {rep([[150, -384, 46], [196, -366, 34], [122, -360, 30]] as const, ([x, y, r]) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.45} fill="#2F6B48" {...s} strokeWidth={5} />)}
          {Tuft(-240, 1)}{Tuft(-180, 0.8)}{Tuft(260, 1)}
          {rep([[-170, -226], [80, -334]] as const, ([x, y]) => <g transform={`translate(${x} ${y})`}>{Tuft(0, 0.6)}</g>)}
        </g>
      );
    } },
  "waterfall-cascade": { d: "waterfall pouring between mossy cliffs into a foaming pool (thác nước), water streaming down", r: "blocking",
    g: { w: 560, h: 680 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-40} rx={270} ry={44} fill={WATER} {...s} strokeWidth={6} />
        {Shape("M -280 -20 L -280 -560 L -220 -640 L -120 -660 L -96 -600 L -110 -400 L -130 -60 Z", "#8E8A80", { shade: "M -150 -400 L -110 -400 L -130 -60 L -170 -60 Z", hi: "M -262 -540 L -214 -620" })}
        {Shape("M 280 -20 L 280 -520 L 210 -630 L 120 -660 L 96 -600 L 112 -400 L 132 -60 Z", "#8E8A80", { shade: "M 112 -400 L 280 -380 L 280 -20 L 132 -60 Z" })}
        {rep([[-200, -640], [180, -640]] as const, ([x, y]) => <path d={`M ${x - 80} ${y + 14} Q ${x} ${y - 30} ${x + 80} ${y + 14} Z`} fill="#6F9A3A" {...s} strokeWidth={5} />)}
        <path d="M -104 -612 Q 0 -626 104 -612 L 128 -70 Q 0 -54 -128 -70 Z" fill="#9AD6F0" />
        {rep(range(8), (i) => { const x0 = -84 + i * 24, x1 = -108 + i * 31; return <path d={`M ${x0} -610 L ${x1} -76`} stroke={i % 2 ? WHITE : "#D8F0FA"} strokeWidth={i % 2 ? 6 : 10} strokeDasharray={i % 2 ? "70 50" : "120 40"} strokeDashoffset={-t * (220 + i * 14)} strokeLinecap="round" opacity={0.8} />; })}
        <path d="M -104 -612 L -128 -70 M 104 -612 L 128 -70" fill="none" {...s} strokeWidth={6} />
        <path d="M -110 -612 Q 0 -632 110 -612" fill="none" stroke={WHITE} strokeWidth={10} strokeLinecap="round" />
        {rep(range(7), (i) => { const p = (t * 1.2 + i / 7) % 1, x = -130 + i * 44; return <circle cx={x} cy={-74 - p * 26} r={22 + 12 * Math.sin(p * Math.PI)} fill={WHITE} stroke={INK} strokeWidth={3} opacity={0.95 - p * 0.4} />; })}
        {Shape("M -250 -10 Q -246 -60 -200 -64 Q -160 -60 -156 -12 Z", STONE_D, { sw: 5 })}
        {Shape("M 170 -6 Q 180 -50 216 -50 Q 250 -44 248 -4 Z", STONE, { sw: 5 })}
        {Ripples(t, -220, 220, -30, 5)}
      </g>
    ) },
  "nest-branch": { d: "forked sapling with a bird's nest of cheeping chicks in the fork and the mother bird perched nearby (tổ chim)", r: "",
    g: { w: 320, h: 430 },
    b: (t, v) => {
      const bc = pick(v, ["#8C6E4A", "#3D6B8F", "#C8742E"]);
      return (
        <g>
          {Rod(0, 0, 0, -240, WOOD_D, 24)}
          {Rod(0, -230, -100, -380, WOOD_D, 16)}{Rod(0, -230, 118, -340, WOOD_D, 14)}
          {rep([[-100, -380, -120], [-92, -380, -40], [118, -340, -20], [118, -340, -80], [-50, -306, 200]] as const, ([x, y, a], i) => Leaf(x, y, 56, a + sway(t, 8, i), i % 2 ? LEAF : LEAF_D))}
          {rep(range(3), (i) => { const open = Math.max(0, Math.sin(t * 6 + i * 2)) * 14, x = -30 + i * 30;
            return <g>
              <circle cx={x} cy={-286} r={16} fill="#A8A090" {...s} strokeWidth={4} />
              <path d={`M ${x - 10} -296 L ${x} ${-322 - open * 0.4} L ${x + 10} -296 Z`} fill={YELLOW} {...s} strokeWidth={3} />
              <path d={`M ${x - 10} -296 L ${x} ${-300 + open} L ${x + 10} -296`} fill={ORANGE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
            </g>; })}
          {Shape("M -76 -284 Q -66 -220 0 -218 Q 66 -220 76 -284 Q 0 -266 -76 -284 Z", "#8A6A3A")}
          {rep(range(7), (i) => <path d={`M ${-64 + i * 18} ${-272 + (i % 2) * 6} l ${18 + (i % 3) * 6} ${20 - (i % 2) * 30}`} stroke={dk("#8A6A3A", 0.4)} strokeWidth={3} strokeLinecap="round" />)}
          <g transform={`translate(96 -334) rotate(${-6 + 6 * Math.sin(t * 2.4)})`}>
            {Shape("M -36 -10 Q -40 -40 0 -44 Q 26 -40 24 -14 Q 10 4 -20 2 Z", bc)}
            {Shape("M -36 -18 L -62 -8 L -40 -4 Z", dk(bc, 0.25), { sw: 4 })}
            <circle cx={14} cy={-46} r={16} fill={bc} {...s} strokeWidth={5} />
            <path d="M 28 -48 L 42 -44 L 28 -40 Z" fill={ORANGE} stroke={INK} strokeWidth={2} /><circle cx={18} cy={-50} r={3} fill={INK} />
          </g>
          {Tuft(-20, 1)}
        </g>
      );
    } },
  "tent-campfire": { d: "camping spot: canvas A-frame tent with an open flap and a crackling campfire in a ring of stones", r: "beside blocking",
    g: { w: 700, h: 400 },
    b: (t, v, night) => {
      const c = pick(v, ["#E8893A", "#5F8A4A", "#C8352E", "#3D6B8F"]);
      return (
        <g>
          {night && Glow(230, -80, 240, "#FFB25A", 1)}
          {rep([[-370, -20], [70, -20]] as const, ([x]) => <path d={`M -150 -360 L ${x + (x < 0 ? -40 : 40)} 0`} stroke={INK} strokeWidth={2.5} />)}
          {Shape("M -370 0 L -150 -360 L 70 0 Z", c, { shade: "M -150 -360 L 70 0 L -40 0 Z", hi: "M -330 -40 L -170 -310" })}
          <path d="M -214 0 L -150 -210 L -86 0 Z" fill={night ? "#7A4A20" : DARK} {...s} strokeWidth={5} />
          {night && Glow(-150, -60, 70, "#FFD27A", 0.8)}
          {Shape("M -150 -210 L -214 0 L -250 0 Z", lt(c, 0.15), { sw: 5 })}
          {Rod(-150, -360, -150, -392, WOOD_D, 8)}
          {Steam(t, 230, -170, 1)}
          {rep(range(8), (i) => { const a = (i / 8) * Math.PI * 2; return <ellipse cx={230 + 84 * Math.cos(a)} cy={-16 + 18 * Math.sin(a)} rx={24} ry={16} fill={pick(i, [STONE, STONE_D, "#B0AAA0"])} {...s} strokeWidth={4} />; })}
          {rep([-18, 18], (r) => <rect x={160} y={-44} width={140} height={26} rx={12} fill={WOOD_D} {...s} strokeWidth={5} transform={`rotate(${r} 230 -31)`} />)}
          <Flame t={t} x={230} y={-36} k={0.72} />
          {night && Glow(230, -90, 90, "#FFE07A", 0.8)}
        </g>
      );
    } },
  // ── beach ───────────────────────────────────────────────────────────────────
  "sandcastle-flag": { d: "sandcastle with towers and a fluttering flag, a bucket and spade beside it", r: "",
    g: { w: 360, h: 290 },
    b: (t, v) => {
      const fc = pick(v, [RED, "#2F7FD0", YELLOW]), w = 8 * Math.sin(t * 6);
      const tower = (x: number, y: number, hw: number) => (
        <g>{Box(x - hw, y, hw * 2, -y, SAND, { sw: 6 })}
          {rep(range(3), (k) => <rect x={x - hw + k * (hw * 2 / 3) + 4} y={y - 18} width={hw * 2 / 3 - 8} height={20} fill={SAND} {...s} strokeWidth={5} />)}</g>
      );
      return (
        <g>
          {Shape("M -170 0 Q -150 -40 -100 -40 L 100 -40 Q 150 -40 170 0 Z", lt(SAND, 0.1), { sw: 5 })}
          {tower(0, -200, 40)}
          {Box(-90, -130, 180, 90, SAND, {})}
          {rep(range(5), (k) => <rect x={-86 + k * 36} y={-148} width={24} height={20} fill={SAND} {...s} strokeWidth={5} />)}
          {tower(-110, -170, 34)}{tower(110, -170, 34)}
          <path d="M -22 -40 L -22 -76 Q 0 -100 22 -76 L 22 -40 Z" fill={dk(SAND, 0.45)} {...s} strokeWidth={5} />
          {rep([[-60, -100], [50, -90], [-120, -120], [110, -100], [0, -170]] as const, ([x, y]) => <circle cx={x} cy={y} r={3} fill={dk(SAND, 0.3)} />)}
          {Stroke("M 0 -218 L 0 -278", WOOD_D, 4, 4)}
          <path d={`M 2 -276 Q 24 ${-280 + w} 48 -266 Q 24 ${-258 + w * 0.6} 2 -252 Z`} fill={fc} {...s} strokeWidth={4} />
          {Shape("M 136 0 L 128 -60 L 176 -60 L 170 0 Z", pick(v, ["#2F7FD0", "#F0B429", "#2FA36B"], 2), { sw: 5 })}
          <path d="M 130 -58 Q 152 -96 174 -58" fill="none" stroke={INK} strokeWidth={4} />
          {Rod(-140, -10, -176, -96, "#F0B429", 6)}
          {Shape("M -168 -80 L -150 -110 L -130 -100 L -140 -70 Z", "#F0B429", { sw: 4 })}
        </g>
      );
    } },
  "beach-towel-spot": { d: "beach spot: striped towel spread on the sand with flip-flops, sunglasses, a tote bag and sunscreen", r: "",
    g: { w: 500, h: 140 },
    b: (_t, v) => {
      const c = pick(v, ["#2F7FD0", "#E8893A", "#2FA36B", "#F07A8C"]);
      return (
        <g>
          <path d="M -200 -8 L 170 -8 L 214 -58 L -150 -58 Z" fill={c} {...s} strokeWidth={6} />
          {rep([0.22, 0.44, 0.66, 0.84], (u) => <path d={`M ${-200 + 370 * u} -8 L ${-150 + 364 * u} -58`} stroke={WHITE} strokeWidth={12} />)}
          <path d="M -200 -8 L 170 -8 L 214 -58 L -150 -58 Z" fill="none" {...s} strokeWidth={6} />
          <g><ellipse cx={-20} cy={-34} rx={22} ry={8} fill={DARK} {...s} strokeWidth={3} /><ellipse cx={22} cy={-34} rx={22} ry={8} fill={DARK} {...s} strokeWidth={3} />
            <path d="M -2 -36 L 2 -36" stroke={INK} strokeWidth={4} /></g>
          {rep([[200, 0], [226, -6]] as const, ([x, y]) => <g><ellipse cx={x} cy={y - 6} rx={14} ry={7} fill={pick(v, ["#F0B429", "#D23A3A", WHITE], 1)} {...s} strokeWidth={4} />
            <path d={`M ${x - 8} ${y - 8} L ${x - 2} ${y - 16} L ${x + 4} ${y - 8}`} fill="none" stroke={INK} strokeWidth={3} /></g>)}
          {Shape("M -250 0 L -236 -100 L -150 -100 L -140 0 Z", "#D9B98A", { hi: "M -232 -90 L -240 -20" })}
          <path d="M -226 -100 Q -196 -150 -164 -100" fill="none" stroke={INK} strokeWidth={6} />
          {Stitch("M -240 -40 L -144 -40", dk("#D9B98A", 0.5), 3)}
          {Box(100, -96, 26, 60, "#F4F1EA", { rx: 8, sw: 4 })}<rect x={104} y={-108} width={18} height={14} rx={3} fill={ORANGE} {...s} strokeWidth={3} />
        </g>
      );
    } },
  "surfboard-rack": { d: "wooden beach rack with three tall surfboards standing against it (giá ván lướt sóng)", r: "",
    g: { w: 440, h: 620 },
    b: (_t, v) => (
      <g>
        {rep([-190, 190], (x) => Rod(x, 0, x, -330, WOOD, 16))}
        {Rod(-200, -300, 200, -300, WOOD_D, 14)}
        {rep([-110, 0, 110], (x, i) => {
          const c = pick((v ?? 0) + i, ["#2F7FD0", "#F0B429", "#D23A3A", "#2FA36B", WHITE, "#F07A8C"], i), a = (i - 1) * 5;
          return <g transform={`rotate(${a} ${x} 0)`}>
            {Shape(`M ${x} -600 Q ${x + 56} -540 ${x + 54} -300 Q ${x + 50} -60 ${x} -10 Q ${x - 50} -60 ${x - 54} -300 Q ${x - 56} -540 ${x} -600 Z`, c,
              { hi: `M ${x - 34} -480 Q ${x - 42} -360 ${x - 38} -200` })}
            <path d={`M ${x} -590 L ${x} -20`} stroke={pick(i, [RED, "#2F7FD0", INK])} strokeWidth={6} opacity={0.75} />
            <path d={`M ${x - 46} -380 L ${x + 46} -380`} stroke={lt(c, 0.5)} strokeWidth={10} opacity={0.8} />
          </g>;
        })}
        {Rod(-200, -90, 200, -90, WOOD_D, 12)}
      </g>
    ) },
  "beach-ball": { d: "striped inflatable beach ball bouncing on the sand", r: "",
    g: { w: 140, h: 160 },
    b: (t) => {
      const b = Math.abs(Math.sin(t * 2.4)), y = -62 - b * 30, k = 1 - b * 0.35;
      return (
        <g>
          <ellipse cx={0} cy={-4} rx={50 * k} ry={8 * k} fill={INK} opacity={0.2} />
          <g transform={`translate(0 ${y}) rotate(${t * 70})`}>
            <circle cx={0} cy={0} r={60} fill={WHITE} />
            <path d="M 0 -60 Q -84 0 0 60 Q -44 0 0 -60 Z" fill={RED} />
            <path d="M 0 -60 Q -20 0 0 60 Q 20 0 0 -60 Z" fill="#2F7FD0" />
            <path d="M 0 -60 Q 84 0 0 60 Q 44 0 0 -60 Z" fill={YELLOW} />
            <circle cx={0} cy={0} r={60} fill="none" {...s} strokeWidth={6} />
            <circle cx={0} cy={-58} r={8} fill={WHITE} stroke={INK} strokeWidth={3} />
          </g>
          <path d={`M -36 ${y - 30} q 10 -14 26 -16`} stroke="#FFFFFF" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      );
    } },
  "crab-shells-patch": { d: "red beach crab scuttling sideways among seashells and a starfish on the sand", r: "",
    g: { w: 320, h: 110 },
    b: (t) => {
      const x = 30 * Math.sin(t * 1.2), snap = 10 * Math.max(0, Math.sin(t * 7));
      return (
        <g>
          {Shape("M -150 0 L -124 -50 L -96 0 Z", "#F4C9B0", { sw: 4 })}
          <path d="M -150 0 Q -124 -66 -96 0 Z" fill="#F4C9B0" {...s} strokeWidth={4} />
          {rep([-138, -130, -124, -118, -110], (x0) => <path d={`M -124 -2 L ${x0} -40`} stroke={dk("#F4C9B0", 0.35)} strokeWidth={2} />)}
          <g transform="translate(-62 -14)">{rep(range(5), (i) => <path d={`M 0 0 L ${24 * Math.cos((i / 5) * Math.PI * 2 - Math.PI / 2)} ${24 * Math.sin((i / 5) * Math.PI * 2 - Math.PI / 2) * 0.6}`} stroke={INK} strokeWidth={15} strokeLinecap="round" />)}
            {rep(range(5), (i) => <path d={`M 0 0 L ${24 * Math.cos((i / 5) * Math.PI * 2 - Math.PI / 2)} ${24 * Math.sin((i / 5) * Math.PI * 2 - Math.PI / 2) * 0.6}`} stroke={ORANGE} strokeWidth={9} strokeLinecap="round" />)}</g>
          <g transform="translate(124 0)">{Shape("M -26 0 Q -30 -40 0 -50 Q 34 -44 26 -10 Q 10 0 -26 0 Z", "#E8D8B0", { sw: 4 })}
            <path d="M -14 -10 Q -8 -36 10 -32 Q 18 -20 4 -16" fill="none" stroke={dk("#E8D8B0", 0.4)} strokeWidth={3} /></g>
          <g transform={`translate(${x} 0)`}>
            {rep([-1, 1], (d) => <g>{rep(range(3), (k) => <path d={`M ${d * 24} ${-22 + k * 6} q ${d * 18} -10 ${d * 30} ${12 + k * 4}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />)}</g>)}
            {rep([-1, 1], (d) => <g>
              <path d={`M ${d * 22} -38 Q ${d * 40} -60 ${d * 44} -66`} fill="none" stroke={INK} strokeWidth={5} />
              <g transform={`translate(${d * 46} -70)`}>
                <ellipse cx={0} cy={0} rx={13} ry={10} fill={RED} {...s} strokeWidth={4} />
                <path d={`M ${d * 6} -6 L ${d * 18} ${-14 - snap * 0.6}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
              </g>
            </g>)}
            <ellipse cx={0} cy={-30} rx={34} ry={20} fill={RED} {...s} strokeWidth={5} />
            {rep([-10, 10], (ex) => <g><path d={`M ${ex} -46 L ${ex} -58`} stroke={INK} strokeWidth={3} /><circle cx={ex} cy={-60} r={5} fill={WHITE} stroke={INK} strokeWidth={2} /><circle cx={ex} cy={-60} r={2} fill={INK} /></g>)}
            <path d="M -14 -38 Q 0 -44 14 -38" fill="none" stroke={lt(RED, 0.4)} strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>
      );
    } },
  "driftwood": { d: "bleached twisted driftwood log washed up on the beach with seaweed draped over it; can be sat on (gỗ trôi dạt)", r: "seat",
    g: { w: 480, h: 160, seat: 90 },
    b: () => (
      <g>
        {rep([[-230, -60, -260, -110], [-226, -50, -270, -40], [-220, -76, -240, -140]] as const, ([x0, y0, x1, y1]) => Rod(x0, y0, x1, y1, "#B8AA94", 10))}
        {Shape("M -230 -90 Q -160 -110 -60 -96 Q 40 -86 140 -104 Q 210 -110 230 -80 Q 236 -50 200 -40 Q 120 -30 40 -14 Q -80 -6 -200 -10 Q -240 -30 -230 -90 Z", "#C8BBA8",
          { shade: "M -200 -30 Q -80 -22 40 -30 Q 120 -44 200 -44 Q 120 -30 40 -14 Q -80 -6 -200 -10 Z", hi: "M -200 -88 Q -120 -102 -40 -90" })}
        {rep([-80, -60, -42], (y, i) => <path d={`M ${-190 + i * 20} ${y} Q -40 ${y - 14 + i * 4} 60 ${y + 4} Q 140 ${y - 10} ${190 - i * 10} ${y - 10}`} {...thin} strokeWidth={3} stroke={dk("#C8BBA8", 0.4)} />)}
        <ellipse cx={20} cy={-56} rx={12} ry={8} fill={dk("#C8BBA8", 0.3)} stroke={INK} strokeWidth={3} />
        {Rod(120, -100, 170, -150, "#C8BBA8", 12)}
        <path d="M -50 -98 Q -40 -60 -56 -20 M -40 -96 Q -20 -50 -30 -14 M 80 -94 Q 96 -50 86 -24" fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />
        <path d="M -50 -98 Q -40 -60 -56 -20 M -40 -96 Q -20 -50 -30 -14 M 80 -94 Q 96 -50 86 -24" fill="none" stroke="#4F7A3A" strokeWidth={6} strokeLinecap="round" />
      </g>
    ) },
  "leaning-coconut-palm": { d: "coconut palm leaning out over the beach on a curved trunk, fronds swaying, a bunch of coconuts", r: "",
    g: { w: 640, h: 880 },
    b: (t) => {
      const P0 = [-180, 0] as const, P1 = [-160, -380] as const, P2 = [80, -640] as const;
      const at = (u: number) => [(1 - u) ** 2 * P0[0] + 2 * u * (1 - u) * P1[0] + u * u * P2[0], (1 - u) ** 2 * P0[1] + 2 * u * (1 - u) * P1[1] + u * u * P2[1]] as const;
      const tan = (u: number) => { const dx = 2 * (1 - u) * (P1[0] - P0[0]) + 2 * u * (P2[0] - P1[0]), dy = 2 * (1 - u) * (P1[1] - P0[1]) + 2 * u * (P2[1] - P1[1]), l = Math.hypot(dx, dy); return [dx / l, dy / l] as const; };
      const trunk = `M ${P0[0]} ${P0[1]} Q ${P1[0]} ${P1[1]} ${P2[0]} ${P2[1]}`;
      const a = sway(t, 3);
      return (
        <g>
          <path d="M -230 0 Q -180 -40 -130 0 Z" fill="#9A7A4E" {...s} strokeWidth={6} />
          <path d={trunk} fill="none" stroke={INK} strokeWidth={66} strokeLinecap="round" />
          <path d={trunk} fill="none" stroke="#A58254" strokeWidth={52} strokeLinecap="round" />
          <path d={trunk} fill="none" stroke={lt("#A58254", 0.35)} strokeWidth={10} strokeLinecap="round" transform="translate(-12 -4)" opacity={0.7} />
          {rep(range(14), (i) => { const u = 0.06 + i * 0.065, [x, y] = at(u), [dx, dy] = tan(u), nx = -dy, ny = dx;
            return <path d={`M ${x - nx * 24} ${y - ny * 24} Q ${x + dx * 8} ${y + dy * 8} ${x + nx * 24} ${y + ny * 24}`} fill="none" stroke={dk("#A58254", 0.4)} strokeWidth={4} strokeLinecap="round" />; })}
          <g transform={`rotate(${a} 80 -640)`}>
            {Fronds(80, -640, 210, [195, 160, 120, 80, 40, 5, -30, -150], LEAF_D, 54)}
            {Fronds(80, -640, 240, [175, 140, 100, 60, 20, -15, -165], LEAF, 58)}
          </g>
          {rep([[64, -616], [98, -612], [80, -592]] as const, ([x, y], i) => <circle cx={x} cy={y} r={20} fill={pick(i, ["#7A9A3A", "#8A6A3A", "#6E8A34"])} {...s} strokeWidth={5} />)}
        </g>
      );
    } },
  "surf-rocks": { d: "dark sea rocks at the shoreline with waves crashing on them in bursts of white spray", r: "blocking",
    g: { w: 540, h: 340 },
    b: (t) => {
      const p = (t * 0.45) % 1, burst = Math.sin(p * Math.PI);
      return (
        <g>
          <path d="M -270 -50 Q -135 -64 0 -50 Q 135 -36 270 -50 L 270 0 L -270 0 Z" fill="#4F9AC0" {...s} strokeWidth={5} />
          {Shape("M -200 -20 Q -220 -150 -120 -200 Q -40 -230 10 -170 Q 60 -150 60 -60 L 40 -20 Z", "#5A5E66", { shade: "M 0 -150 Q 60 -150 60 -60 L 40 -20 L -10 -20 Z", hi: "M -186 -100 Q -170 -170 -110 -190" })}
          {Shape("M 60 -20 Q 70 -110 140 -120 Q 210 -116 220 -20 Z", "#6A6F76", { hi: "M 84 -70 Q 100 -106 140 -110" })}
          <g opacity={0.95 - p * 0.6} transform={`translate(-60 -170) scale(${0.4 + 0.8 * p})`}>
            {rep([[-60, -20, 40], [0, -60, 50], [60, -16, 40], [-20, 10, 34], [40, 20, 30]] as const, ([x, y, r]) => <circle cx={x} cy={y} r={r * (0.6 + 0.4 * burst)} fill={WHITE} stroke={INK} strokeWidth={4} />)}
          </g>
          {rep(range(5), (i) => { const q = (p + i * 0.13) % 1; return <circle cx={-60 + (i - 2) * 50 * q * 2} cy={-200 - 120 * q + 160 * q * q} r={9} fill={WHITE} stroke={INK} strokeWidth={2.5} opacity={1 - q} />; })}
          <path d={`M -270 -40 Q -200 ${-60 - 10 * burst} -140 -40 Q -80 -24 -20 -38 M 200 -36 Q 240 -48 270 -40`} fill="none" stroke={WHITE} strokeWidth={8} strokeLinecap="round" />
          {Ripples(t, -250, 250, -20, 5)}
        </g>
      );
    } },
  // ── snow & weather ──────────────────────────────────────────────────────────
  "snowman-pair": { d: "two snowmen, a big one in a top hat and a little one in a bobble hat, scarves fluttering (người tuyết)", r: "",
    g: { w: 420, h: 460 },
    b: (t, v) => {
      const sc = pick(v, [RED, "#2F7FD0", "#2FA36B", "#F0B429"]), sc2 = pick(v, ["#F0B429", RED, "#F07A8C", "#2F7FD0"], 4);
      const fl = sway(t * 1.4, 10);
      return (
        <g>
          <path d="M -200 0 Q -190 -30 -120 -34 Q 0 -40 120 -30 Q 200 -26 205 0 Z" fill={WHITE} {...s} strokeWidth={5} />
          {Stroke("M -130 -250 L -200 -300 M -178 -286 L -196 -316", BARK, 6, 6)}
          {Stroke("M -10 -250 L 66 -296 M 40 -280 L 56 -308", BARK, 6, 6)}
          {SnowBall(-70, -95, 95)}{SnowBall(-70, -240, 70)}{SnowBall(-70, -345, 50)}
          {rep([-215, -250, -140], (y) => <circle cx={-70} cy={y + (y === -140 ? 0 : 0)} r={7} fill={DARK} />)}
          {rep([-86, -54], (x) => <circle cx={x} cy={-356} r={6} fill={DARK} />)}
          <path d="M -70 -342 L -18 -332 L -70 -330 Z" fill={ORANGE} {...s} strokeWidth={3} />
          <path d="M -94 -322 Q -70 -312 -46 -322" fill="none" stroke={DARK} strokeWidth={5} strokeDasharray="1 9" strokeLinecap="round" />
          {Shape("M -122 -300 Q -70 -282 -18 -300 L -20 -280 Q -70 -264 -120 -280 Z", sc, { sw: 5 })}
          <g transform={`rotate(${fl} -40 -284)`}>{Shape("M -46 -286 L -20 -200 L 4 -210 L -24 -288 Z", sc, { sw: 5 })}
            <path d="M -22 -204 L -18 -190 M -10 -208 L -6 -194" stroke={INK} strokeWidth={3} /></g>
          {Box(-112, -392, 84, 12, DARK, { rx: 4, sw: 5 })}
          {Box(-98, -452, 56, 62, DARK, { rx: 4, sw: 5 })}
          <rect x={-98} y={-410} width={56} height={10} fill={sc} />
          {SnowBall(130, -60, 62)}{SnowBall(130, -158, 42)}
          {rep([120, 140], (x) => <circle cx={x} cy={-166} r={5} fill={DARK} />)}
          <path d="M 130 -156 L 164 -150 L 130 -146 Z" fill={ORANGE} {...s} strokeWidth={3} />
          {Shape("M 86 -134 Q 130 -120 174 -134 L 172 -118 Q 130 -104 88 -118 Z", sc2, { sw: 4 })}
          <g transform={`rotate(${-fl} 150 -122)`}>{Shape("M 146 -124 L 170 -62 L 186 -70 L 162 -126 Z", sc2, { sw: 4 })}</g>
          {Shape("M 92 -180 Q 92 -230 130 -230 Q 168 -230 168 -180 Z", sc2, { sw: 5 })}
          <circle cx={130} cy={-238} r={14} fill={WHITE} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "snowy-bush": { d: "round evergreen bush capped with snow, a few red berries peeking out (bụi cây phủ tuyết)", r: "",
    g: { w: 260, h: 190 },
    b: (_t, v) => (
      <g>
        {Blobs([[-66, -60, 58], [60, -62, 60], [-2, -104, 64]], "#3F7A50")}
        {rep([[-2, -104, 64], [-66, -60, 58], [60, -62, 60]] as const, ([x, y, r]) => (
          <path d={`M ${x - r * 0.96} ${y - r * 0.2} A ${r} ${r} 0 0 1 ${x + r * 0.96} ${y - r * 0.2} Q ${x + r * 0.62} ${y + r * 0.04} ${x + r * 0.34} ${y - r * 0.14} Q ${x} ${y + r * 0.12} ${x - r * 0.3} ${y - r * 0.1} Q ${x - r * 0.64} ${y + r * 0.06} ${x - r * 0.96} ${y - r * 0.2} Z`} fill={WHITE} {...s} strokeWidth={5} />
        ))}
        {rep([[-80, -40], [-60, -30], [40, -30], [70, -44], [10, -70]] as const, ([x, y]) => <circle cx={x} cy={y} r={8} fill={pick(v, [RED, "#C8352E", "#F07A8C"])} stroke={INK} strokeWidth={3} />)}
        <path d="M -130 0 Q -120 -22 -60 -20 Q 0 -26 60 -18 Q 124 -20 130 0 Z" fill={WHITE} {...s} strokeWidth={5} />
        <path d="M -90 -14 Q -40 -22 20 -16" fill="none" stroke={SNOW_SH} strokeWidth={5} strokeLinecap="round" />
      </g>
    ) },
  "rain-puddle": { d: "rain puddle on the ground with raindrop ripples spreading across it (vũng nước mưa)", r: "",
    g: { w: 320, h: 70 },
    b: (t) => (
      <g>
        <path d="M -150 -14 Q -156 -38 -100 -42 Q -40 -52 20 -44 Q 110 -50 152 -30 Q 162 -6 110 -4 Q 30 4 -40 -2 Q -140 2 -150 -14 Z" fill="#7FA8BE" {...s} strokeWidth={5} />
        <path d="M -110 -30 Q -60 -40 -10 -34" fill="none" stroke="#C9E4F0" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
        {rep([[-80, -22], [10, -26], [90, -22], [-30, -14], [60, -12]] as const, ([x, y], i) => {
          const p = (t * 0.9 + i * 0.29) % 1;
          return <g>
            <ellipse cx={x} cy={y} rx={6 + 34 * p} ry={2 + 8 * p} fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={1 - p} />
            <ellipse cx={x} cy={y} rx={3 + 18 * p} ry={1 + 4 * p} fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={(1 - p) * 0.7} />
            {p < 0.18 && <path d={`M ${x - 8} ${y - 4 - p * 60} l -3 -6 M ${x + 8} ${y - 4 - p * 60} l 3 -6 M ${x} ${y - 6 - p * 80} l 0 -7`} stroke="#E8F6FC" strokeWidth={3} strokeLinecap="round" />}
          </g>;
        })}
      </g>
    ) },
  "frozen-pond": { d: "small frozen pond with cracked ice, snow banks round the edge and frosted reeds", r: "",
    g: { w: 480, h: 140 },
    b: (t) => (
      <g>
        <ellipse cx={0} cy={-26} rx={220} ry={30} fill="#CFE8F2" {...s} strokeWidth={6} />
        <path d="M -120 -30 L -60 -22 L -20 -36 L 40 -26 M -60 -22 L -70 -8 M 40 -26 L 90 -36 L 140 -24 M 90 -36 L 100 -48" fill="none" stroke="#8FB8CC" strokeWidth={3} strokeLinecap="round" />
        <path d="M -160 -34 Q -100 -46 -40 -44" fill="none" stroke={WHITE} strokeWidth={6} strokeLinecap="round" />
        {rep([[-60, -40], [110, -30]] as const, ([x, y], i) => <g opacity={0.4 + 0.6 * Math.max(0, Math.sin(t * 2 + i * 2))}>{Glint(x, y, 0.6)}</g>)}
        {rep([[-230, 50, 26], [-160, 30, 20], [180, 40, 24], [236, 30, 20], [-30, 34, 14], [70, 30, 12]] as const, ([x, rx, ry], i) => (
          <path d={`M ${x - rx} ${i > 3 ? 4 : 0} Q ${x - rx * 0.9} ${-ry * (i > 3 ? 0.3 : 1)} ${x} ${-ry * (i > 3 ? 0.4 : 1)} Q ${x + rx * 0.9} ${-ry * (i > 3 ? 0.3 : 1)} ${x + rx} ${i > 3 ? 4 : 0} Z`} fill={WHITE} {...s} strokeWidth={5} />
        ))}
        {rep([-200, -186, -172], (x, i) => <g>{Stroke(`M ${x} -10 L ${x + (i - 1) * 8} ${-110 + i * 12}`, "#A89A70", 4, 4)}
          <rect x={x + (i - 1) * 8 - 6} y={-136 + i * 12} width={12} height={34} rx={6} fill="#7A5A3A" {...s} strokeWidth={3} />
          <path d={`M ${x + (i - 1) * 8 - 6} ${-130 + i * 12} q 6 -8 12 0`} fill={WHITE} stroke="none" /></g>)}
      </g>
    ) },
};
