/** batch 13 (2026-12-13): Vietnamese market & street-food life — food carts and grills that smoke and glow, vendors'
 *  baskets, basins and mats on the pavement, market stalls with hanging goods, signs that light up at night.
 *  Drawn with mat.tsx in the same flat-ink style as extra12. */
import React from "react";
import { BAMBOO, BAMBOO_D, CLAY, CREAM, DARK, GOLD, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, ORANGE, PINK, type PropDef, RED, STRAW, Steam, Tyre, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, dk, lt, pick } from "./mat";

const PLASTIC = ["#2F7FD0", "#D23A3A", "#2FA36B", "#F0B429"] as const;
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
const EMBER = "#FF6A2A";
const TARP = ["#2F6FB8", "#E07A2E", "#3E9A5A", "#C8352E"] as const;

/** a row of charcoal lumps that breathe red (brighter at night) */
const Coals = (x0: number, x1: number, y: number, t: number, night?: boolean) => {
  const n = Math.max(3, Math.round((x1 - x0) / 30));
  return (
    <g>{rep(range(n), (i) => {
      const x = x0 + ((i + 0.5) * (x1 - x0)) / n, yy = y - (i % 2) * 6, k = 0.5 + 0.5 * Math.sin(t * 4 + i * 1.9);
      return <g><ellipse cx={x} cy={yy} rx={18} ry={11} fill="#3A2A24" stroke={INK} strokeWidth={3} />
        <ellipse cx={x} cy={yy} rx={12} ry={6} fill={EMBER} opacity={(night ? 0.6 : 0.35) + 0.4 * k} /></g>;
    })}</g>
  );
};
/** a glass pane (case front) over (x, y, w, h) */
const Glass = (x: number, y: number, w: number, h: number) => (
  <g><rect x={x} y={y} width={w} height={h} fill="#CFE9F2" opacity={0.42} />
    <path d={`M ${x + w * 0.12} ${y + h * 0.85} L ${x + w * 0.3} ${y + h * 0.15}`} stroke={WHITE} strokeWidth={8} strokeLinecap="round" opacity={0.5} />
    <rect x={x} y={y} width={w} height={h} fill="none" {...s} strokeWidth={5} /></g>
);
/** a low plastic stool (ghế nhựa) standing at x */
const Stool = (x: number, c: string, h = 80, w = 80) => (
  <g>{Shape(`M ${x - w * 0.42} ${-h + 12} L ${x + w * 0.42} ${-h + 12} L ${x + w * 0.5} 0 L ${x - w * 0.5} 0 Z`, c, { sw: 5 })}
    <path d={`M ${x - w * 0.18} -4 Q ${x} ${-h * 0.5} ${x + w * 0.18} -4 Z`} fill={dk(c, 0.35)} {...s} strokeWidth={4} />
    {Box(x - w / 2, -h, w, 14, lt(c, 0.1), { rx: 5, sw: 5 })}</g>
);
/** a plastic basin standing on y (bottom), mouth w wide; returns [drawing, mouth y] */
const Basin = (cx: number, yb: number, w: number, h: number, c: string) => (
  <g>{Shape(`M ${cx - w / 2} ${yb - h} L ${cx + w / 2} ${yb - h} L ${cx + w * 0.38} ${yb} L ${cx - w * 0.38} ${yb} Z`, c, { sw: 5 })}
    <ellipse cx={cx} cy={yb - h} rx={w / 2 + 6} ry={Math.max(6, h * 0.2)} fill={lt(c, 0.15)} {...s} strokeWidth={5} /></g>
);
/** a pile of round fruit in rows (bottom row first) */
const Pyramid = (cx: number, base: number, r: number, rows: number, fill: string, ph = 0) => (
  <g>{rep(range(rows), (k) => <g>{rep(range(rows - k), (i) => {
    const n = rows - k, x = cx + (i - (n - 1) / 2) * r * 1.95, y = base - r - k * r * 1.62, f = (i + k + ph) % 3 === 0 ? dk(fill, 0.08) : fill;
    return <g><circle cx={x} cy={y} r={r} fill={f} {...s} strokeWidth={4} /><circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.22} fill={WHITE} opacity={0.55} /></g>;
  })}</g>)}</g>
);
/** a woven bamboo basket body: trapezoid from y0 (top) to y1 (bottom) */
const Basket = (x0: number, x1: number, y0: number, y1: number, c = BAMBOO) => {
  const w = x1 - x0, inset = w * 0.08;
  return (
    <g>{Shape(`M ${x0} ${y0} L ${x1} ${y0} L ${x1 - inset} ${y1} L ${x0 + inset} ${y1} Z`, c, { sw: 6 })}
      {rep(range(Math.max(1, Math.floor((y1 - y0) / 22))), (i) => { const y = y0 + (i + 1) * 22, k = ((y - y0) / (y1 - y0)) * inset;
        return y < y1 - 6 ? L2(`M ${x0 + k + 4} ${y} L ${x1 - k - 4} ${y}`, dk(c, 0.35)) : <g />; })}
      {rep(range(Math.max(2, Math.floor(w / 26))), (i) => { const x = x0 + inset + ((i + 0.5) * (w - 2 * inset)) / Math.max(2, Math.floor(w / 26));
        return L2(`M ${x + (x - (x0 + x1) / 2) * 0.08} ${y0 + 4} L ${x} ${y1 - 4}`, dk(c, 0.25)); })}
      <ellipse cx={(x0 + x1) / 2} cy={y0} rx={w / 2 + 4} ry={Math.max(8, w * 0.07)} fill={dk(c, 0.12)} {...s} strokeWidth={6} /></g>
  );
};
const L2 = (d: string, c: string, w = 3) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" opacity={0.7} />;
/** a cart wheel at x with radius r on the ground (turned by angle a) */
const CartWheel = (x: number, r: number, a = 0, rim = DARK) => (
  <g transform={`rotate(${a} ${x} ${-r})`}><circle cx={x} cy={-r} r={r} fill={rim} {...s} strokeWidth={6} />
    <circle cx={x} cy={-r} r={r * 0.62} fill={METAL} {...s} strokeWidth={4} />
    {rep([0, 60, 120], (d) => <path d={`M ${x + r * 0.6 * Math.cos((d * Math.PI) / 180)} ${-r + r * 0.6 * Math.sin((d * Math.PI) / 180)} L ${x - r * 0.6 * Math.cos((d * Math.PI) / 180)} ${-r - r * 0.6 * Math.sin((d * Math.PI) / 180)}`} stroke={INK} strokeWidth={3} />)}
    <circle cx={x} cy={-r} r={r * 0.16} fill={METAL_D} stroke={INK} strokeWidth={3} /></g>
);
/** a leafy bunch of greens (rau) at x on y */
const Greens = (x: number, y: number, k = 1, c = LEAF) => (
  <g>{rep([[-22, -30, 20], [20, -32, 20], [0, -48, 24], [-8, -22, 18], [14, -18, 16]] as const, ([dx, dy, r], i) =>
    <circle cx={x + dx * k} cy={y + dy * k} r={r * k} fill={i % 2 ? dk(c, 0.12) : c} {...s} strokeWidth={4} />)}
    <rect x={x - 12 * k} y={y - 10 * k} width={24 * k} height={10 * k} fill={RED} stroke={INK} strokeWidth={3} /></g>
);
/** a hanging banana finger from (x, y) pointing up, rotated ang */
const Banana = (x: number, y: number, ang: number, c: string) =>
  <path transform={`translate(${x} ${y}) rotate(${ang})`} d="M -10 0 Q -22 -30 -8 -58 Q 2 -64 8 -58 Q 0 -32 12 -2 Q 2 6 -10 0 Z" fill={c} {...s} strokeWidth={4} />;
const SignText = (x: number, y: number, txt: string, size: number, fill: string, o: { weight?: number; anchor?: "middle" | "start" | "end"; font?: string } = {}) =>
  <text x={x} y={y} textAnchor={o.anchor ?? "middle"} fontFamily={o.font ?? "sans-serif"} fontWeight={o.weight ?? 900} fontSize={size} fill={fill}>{txt}</text>;
const MENUS = [["BÚN CHẢ", "35K"], ["PHỞ BÒ", "45K"], ["CƠM TẤM", "40K"], ["BÁNH MÌ", "20K"]] as const;

export const EXTRA13: Record<string, PropDef> = {
  "xoi-basket": { d: "sticky-rice vendor's round bamboo basket on a folding stand, three colours of xôi on a banana leaf (thúng xôi)", r: "beside",
    g: { w: 240, h: 330 },
    b: (t, v) => {
      const rice = pick(v, [["#FAF7F0", "#E8C547", "#D8402F"], ["#FAF7F0", "#7FB069", "#8C6E9A"], ["#E8C547", "#FAF7F0", "#B04A6A"]] as const);
      return (
        <g>
          {Rod(-80, 0, 70, -148, WOOD_D, 10)}{Rod(80, 0, -70, -148, WOOD_D, 10)}
          {Basket(-112, 112, -226, -146)}
          <ellipse cx={0} cy={-232} rx={98} ry={14} fill={LEAF} {...s} strokeWidth={4} />
          {rep([[-52, 0, -282], [52, 2, -284], [0, 1, -304]] as const, ([x, ci, top]) =>
            <g><path d={`M ${x - 44} -232 Q ${x - 30} ${top} ${x} ${top} Q ${x + 30} ${top} ${x + 44} -232 Z`} fill={rice[ci]} {...s} strokeWidth={5} />
              {rep(range(4), (k) => <ellipse cx={x - 18 + k * 12} cy={-250 - (k % 2) * 14} rx={4} ry={2.5} fill={dk(rice[ci], 0.25)} />)}</g>)}
          {Steam(t, 0, -300, 0.55)}
        </g>
      );
    } },
  "bun-cha-grill": { d: "low charcoal brazier grilling pork patties for bún chả, smoke rising, a bamboo hand fan beside it (bếp nướng bún chả)", r: "beside",
    g: { w: 340, h: 300 },
    b: (t, _v, night) => (
      <g>
        {Glow(0, -120, 170, "#FF7A3A", (night ? 1.1 : 0.5) + 0.15 * Math.sin(t * 5))}
        {rep([-110, 110], (x) => Rod(x, -20, x * 1.06, 0, METAL_D, 10))}
        {Shape("M -140 -120 L 140 -120 L 120 -20 L -120 -20 Z", "#4A4F57", { shade: "M -128 -50 L 128 -50 L 120 -20 L -120 -20 Z" })}
        {rep([-80, -20, 40, 100], (x) => <circle cx={x} cy={-70} r={9} fill={INK} />)}
        {Coals(-124, 124, -124, t, night)}
        <path d="M -150 -134 L 150 -134" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <path d="M -150 -134 L 150 -134" stroke={METAL} strokeWidth={4} strokeLinecap="round" />
        {rep([-110, -60, -10, 40, 90], (x, i) => <ellipse cx={x} cy={-146} rx={24} ry={11} fill={i % 2 ? "#7A3E22" : "#8E4A28"} {...s} strokeWidth={4} />)}
        {rep([-106, -14, 86], (x) => <path d={`M ${x - 10} -150 l 14 -3`} stroke={lt("#8E4A28", 0.4)} strokeWidth={3} strokeLinecap="round" />)}
        {Steam(t, -50, -160, 1)}{Steam(t + 1.3, 60, -160, 0.8)}
        <g transform={`rotate(${-18 + 10 * Math.sin(t * 6)} 150 -40)`}>
          {Rod(150, -40, 150, -90, BAMBOO_D, 8)}
          {Shape("M 150 -90 Q 100 -110 108 -160 Q 150 -190 192 -160 Q 200 -110 150 -90 Z", STRAW, { sw: 5 })}
          {rep([-24, 0, 24], (d) => L2(`M 150 -96 L ${150 + d} -168`, BAMBOO_D))}
        </g>
      </g>
    ) },
  "banh-trang-grill": { d: "small clay charcoal stove with a wire grill toasting a rice-paper 'pizza' with egg and scallions (bánh tráng nướng)", r: "beside",
    g: { w: 230, h: 240 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(0, -110, 130, "#FF7A3A", 1)}
        {Shape("M -84 -150 L 84 -150 L 66 0 L -66 0 Z", CLAY, { shade: "M -72 -40 L 72 -40 L 66 0 L -66 0 Z" })}
        <path d="M -34 -20 L -30 -86 Q 0 -100 30 -86 L 34 -20 Z" fill="#2A1A14" {...s} strokeWidth={5} />
        {rep(range(4), (i) => <circle cx={-18 + i * 12} cy={-36 - (i % 2) * 10} r={7} fill={EMBER} opacity={(night ? 0.7 : 0.45) + 0.3 * Math.sin(t * 6 + i)} />)}
        <ellipse cx={0} cy={-152} rx={96} ry={14} fill="none" {...s} strokeWidth={6} />
        {rep(range(7), (i) => L2(`M ${-80 + i * 27} -160 L ${-80 + i * 27} -144`, INK, 3))}
        <ellipse cx={0} cy={-164} rx={72} ry={15} fill="#F3E2B4" {...s} strokeWidth={5} />
        <ellipse cx={-6} cy={-166} rx={34} ry={8} fill="#F2B53A" opacity={0.9} />
        {rep(range(8), (i) => <circle cx={-46 + i * 13} cy={-164 + ((i * 7) % 5) - 2} r={3.5} fill={i % 3 ? "#5FA34A" : "#D8402F"} />)}
        {Rod(70, -168, 110, -236, WOOD_L, 6)}{Rod(80, -166, 120, -232, WOOD_L, 6)}
        {Steam(t, 0, -176, 0.5)}
      </g>
    ) },
  "phin-coffee-table": { d: "little wooden table with glasses of drip coffee under aluminium phin filters and a tin of condensed milk (cà phê phin)", r: "table seat table_set",
    g: { w: 300, h: 300, seat: 170, front: true },
    b: () => <g />,
    f: (t) => (
      <g>
        {rep([-120, 120], (x) => Rod(x, -160, x * 1.04, 0, WOOD_D, 12))}
        {Box(-145, -176, 290, 22, WOOD, { rx: 5, grain: "h" })}
        {rep([-100, -20, 60], (x, i) => {
          const p = (t * 1.1 + i * 0.37) % 1;
          return (
            <g>
              {Shape(`M ${x - 22} -248 L ${x + 22} -248 L ${x + 18} -176 L ${x - 18} -176 Z`, "#E6F2F6", { sw: 5 })}
              <path d={`M ${x - 19} -194 L ${x + 19} -194 L ${x + 18} -178 L ${x - 18} -178 Z`} fill={CREAM} />
              <path d={`M ${x - 20} -${214 - i * 6} L ${x + 20} -${214 - i * 6} L ${x + 19} -194 L ${x - 19} -194 Z`} fill="#4A2A18" />
              <path d={`M ${x - 22} -248 L ${x + 22} -248 L ${x + 18} -176 L ${x - 18} -176 Z`} fill="none" {...s} strokeWidth={5} />
              <ellipse cx={x} cy={x === 60 ? -250 : -251} rx={30} ry={6} fill={METAL} {...s} strokeWidth={4} />
              {Shape(`M ${x - 20} -252 L ${x + 20} -252 L ${x + 22} -290 L ${x - 22} -290 Z`, METAL, { sw: 5 })}
              <ellipse cx={x} cy={-292} rx={24} ry={6} fill={lt(METAL, 0.2)} {...s} strokeWidth={4} />
              <circle cx={x} cy={-300} r={6} fill={METAL_D} stroke={INK} strokeWidth={3} />
              <ellipse cx={x} cy={-246 + p * 28} rx={3} ry={5} fill="#4A2A18" opacity={1 - p * 0.5} />
            </g>
          );
        })}
        {Box(98, -230, 34, 54, WHITE, { rx: 4, sw: 4 })}
        <rect x={98} y={-214} width={34} height={18} fill="#2F7FD0" stroke={INK} strokeWidth={3} />
      </g>
    ) },
  "tra-da-corner": { d: "pavement iced-tea corner: a plastic stool used as a table with a big jug of trà đá, glasses with ice, little stools around", r: "lowtable seat table_set",
    g: { w: 420, h: 280, seat: 120, front: true },
    b: (_t, v) => <g>{Stool(-160, pick(v, PLASTIC, 1), 70, 70)}{Stool(160, pick(v, PLASTIC, 2), 70, 70)}</g>,
    f: (_t, v) => {
      const c = pick(v, PLASTIC);
      return (
        <g>
          {Stool(0, c, 120, 150)}
          {Shape("M -64 -124 L -10 -124 L -6 -230 Q -36 -244 -66 -230 Z", "#F2F0E6", { sw: 5 })}
          <path d="M -63 -128 L -11 -128 L -8 -200 L -65 -200 Z" fill="#C98A3A" opacity={0.75} />
          <path d="M -64 -124 L -10 -124 L -6 -230 Q -36 -244 -66 -230 Z" fill="none" {...s} strokeWidth={5} />
          <path d="M -8 -210 Q 14 -196 -8 -160" fill="none" stroke={INK} strokeWidth={8} />
          {Box(-58, -252, 44, 18, RED, { rx: 6, sw: 4 })}
          {rep([22, 60], (x) => <g>
            {Shape(`M ${x - 15} -182 L ${x + 15} -182 L ${x + 12} -124 L ${x - 12} -124 Z`, "#E3B86A", { sw: 4 })}
            {rep([-5, 5], (d) => <rect x={x + d - 5} y={-176 + (d > 0 ? 8 : 0)} width={10} height={10} fill={WHITE} opacity={0.75} />)}
          </g>)}
        </g>
      );
    } },
  "fruit-pyramid-stall": { d: "fruit seller's table with neat pyramids of oranges, dragon fruit and mangoes, cardboard price tags (sạp trái cây)", r: "counter seat table_set blocking",
    g: { w: 480, h: 380, seat: 220, front: true },
    b: () => <g />,
    f: (_t, v) => (
      <g>
        {rep([-200, 200], (x) => Rod(x, -200, x, 0, WOOD_D, 14))}
        {Rod(-200, -60, 200, -60, WOOD_D, 8)}
        {Box(-230, -222, 460, 26, WOOD, { rx: 4, grain: "h" })}
        {Pyramid(-145, -222, 22, 4, pick(v, ["#F28C28", "#E8C547", "#9CC24A"]))}
        <g>{rep([[-34, -244], [0, -244], [34, -244], [-17, -282], [17, -282], [0, -318]] as const, ([x, y]) => <g>
          <ellipse cx={x} cy={y} rx={20} ry={22} fill="#D8407A" {...s} strokeWidth={4} />
          {rep([-1, 1], (d) => <path d={`M ${x + d * 6} ${y - 10} l ${d * 14} -8 l ${-d * 4} 10 Z`} fill={LEAF_L} stroke={INK} strokeWidth={2.5} />)}</g>)}</g>
        {rep([[110, -240], [160, -240], [135, -270], [180, -270], [150, -298]] as const, ([x, y]) =>
          <path d={`M ${x - 26} ${y} Q ${x - 22} ${y - 26} ${x + 4} ${y - 22} Q ${x + 26} ${y - 14} ${x + 22} ${y + 6} Q ${x} ${y + 18} ${x - 26} ${y} Z`} fill={pick(v, ["#F2C94C", "#9CC24A", "#E8A33A"], 3)} {...s} strokeWidth={4} />)}
        {rep([[-110, "25K"], [10, "40K"], [190, "30K"]] as const, ([x, p]) => <g>
          {Rod(x, -222, x, -330, WOOD_L, 4)}
          {Box(x - 26, -360, 52, 32, "#D9B98A", { sw: 3, flat: true })}
          {SignText(x, -337, p, 20, RED)}</g>)}
      </g>
    ) },
  "fish-basin": { d: "big plastic basin of water with live fish swimming and an air hose bubbling (thau cá chợ)", r: "beside",
    g: { w: 300, h: 150 },
    b: (t, v) => {
      const c = pick(v, ["#2F7FD0", "#D23A3A", "#E8C547"]);
      return (
        <g>
          {Shape("M -130 -110 L 130 -110 L 104 0 L -104 0 Z", c, { shade: "M -120 -30 L 120 -30 L 104 0 L -104 0 Z" })}
          <ellipse cx={0} cy={-110} rx={138} ry={26} fill={lt(c, 0.2)} {...s} strokeWidth={6} />
          <ellipse cx={0} cy={-110} rx={122} ry={18} fill={WATER} stroke={INK} strokeWidth={3} />
          {rep(range(3), (i) => {
            const a = t * 0.8 + i * 2.1, x = Math.sin(a) * 70, y = -110 + Math.cos(a * 1.3) * 6, dir = Math.cos(a) >= 0 ? 1 : -1, wag = 4 * Math.sin(t * 9 + i);
            return <g transform={`translate(${x} ${y}) scale(${dir} 0.7)`}>
              <path d={`M -18 0 L -34 ${-9 + wag} L -34 ${9 + wag} Z`} fill="#6E7E8A" stroke={INK} strokeWidth={3} />
              <path d="M -22 0 Q 0 -12 22 0 Q 0 12 -22 0 Z" fill="#8797A3" stroke={INK} strokeWidth={3} />
              <circle cx={12} cy={-2} r={2.5} fill={INK} /></g>;
          })}
          {rep([-60, 50], (x, i) => <ellipse cx={x} cy={-108} rx={12 + 14 * ((t * 0.9 + i * 0.5) % 1)} ry={3 + 3 * ((t * 0.9 + i * 0.5) % 1)} fill="none" stroke={WHITE} strokeWidth={2.5} opacity={1 - ((t * 0.9 + i * 0.5) % 1)} />)}
          <path d="M 150 0 Q 150 -120 112 -114 L 96 -104" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M 150 0 Q 150 -120 112 -114 L 96 -104" fill="none" stroke="#9FD6E8" strokeWidth={4} strokeLinecap="round" />
          {rep(range(3), (i) => { const p = (t * 1.5 + i / 3) % 1; return <circle cx={92 - p * 6} cy={-106 - p * 10} r={3 + p * 2} fill={WHITE} stroke={INK} strokeWidth={1.5} opacity={1 - p} />; })}
        </g>
      );
    } },
  "vegetable-mat": { d: "vendor's tarp on the pavement laid out with bundles of greens, tomatoes, chillies and a pumpkin (mẹt rau vỉa hè)", r: "beside noblock",
    g: { w: 460, h: 130 },
    b: (_t, v) => {
      const c = pick(v, TARP);
      return (
        <g>
          {Shape("M -224 0 L 224 0 L 196 -42 L -196 -42 Z", c, { sw: 5 })}
          {rep(range(5), (i) => L2(`M ${-180 + i * 90} -40 L ${-200 + i * 100} -2`, dk(c, 0.3), 3))}
          {Greens(-160, -14, 1, LEAF)}{Greens(-98, -10, 0.9, "#4E9A3A")}
          {rep([[-30, -26], [-6, -24], [-18, -46], [12, -40]] as const, ([x, y]) => <g><circle cx={x} cy={y} r={15} fill="#E0412F" {...s} strokeWidth={4} />
            <path d={`M ${x - 5} ${y - 14} l 5 4 l 5 -4`} stroke={LEAF_D} strokeWidth={3} fill="none" /></g>)}
          {rep(range(6), (i) => <path d={`M ${40 + i * 12} -20 q 6 -16 14 -22`} stroke={i % 2 ? "#D8402F" : "#F07A2A"} strokeWidth={7} strokeLinecap="round" fill="none" />)}
          {rep(range(6), (i) => <path d={`M ${40 + i * 12} -20 q 6 -16 14 -22`} stroke={INK} strokeWidth={1.5} fill="none" opacity={0.6} />)}
          <ellipse cx={160} cy={-46} rx={50} ry={38} fill={ORANGE} {...s} strokeWidth={5} />
          {rep([-22, 0, 22], (d) => L2(`M ${160 + d} -82 Q ${160 + d * 1.6} -46 ${160 + d} -10`, dk(ORANGE, 0.35)))}
          <path d="M 160 -84 q 4 -14 14 -16" stroke={LEAF_D} strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
      );
    } },
  "flower-buckets": { d: "tin buckets of cut flowers on the pavement — roses, yellow chrysanthemums, tall gladioli (hàng hoa)", r: "",
    g: { w: 380, h: 360 },
    b: (t, v) => {
      const glad = pick(v, ["#F07A8C", "#E0412F", "#FAF7F0"]);
      return (
        <g>
          {rep([[-120, 0], [0, 1], [120, 2]] as const, ([x, kind]) => (
            <g>
              <g transform={`rotate(${sway(t, 2, kind)} ${x} -110)`}>
                {rep([-24, -8, 8, 24], (d) => L2(`M ${x + d * 0.5} -110 L ${x + d * 1.6} ${kind === 2 ? -320 : -200 - Math.abs(d)}`, LEAF_D, 5))}
                {kind === 0 && rep([[-34, -214], [-8, -232], [18, -220], [36, -200], [4, -196]] as const, ([dx, y]) => <g>
                  <circle cx={x + dx} cy={y} r={17} fill={RED} {...s} strokeWidth={4} />
                  <path d={`M ${x + dx - 7} ${y} q 7 -9 12 0 q -5 6 -8 1`} fill="none" stroke={dk(RED, 0.4)} strokeWidth={3} /></g>)}
                {kind === 1 && rep([[-32, -206], [-4, -228], [26, -212], [8, -192]] as const, ([dx, y]) => <g>
                  {rep(range(10), (k) => { const a = (k / 10) * Math.PI * 2; return <ellipse cx={x + dx + 13 * Math.cos(a)} cy={y + 13 * Math.sin(a)} rx={8} ry={5} transform={`rotate(${(a * 180) / Math.PI} ${x + dx + 13 * Math.cos(a)} ${y + 13 * Math.sin(a)})`} fill={YELLOW} stroke={INK} strokeWidth={2} />; })}
                  <circle cx={x + dx} cy={y} r={8} fill="#E8A33A" stroke={INK} strokeWidth={2.5} /></g>)}
                {kind === 2 && rep([-38, 0, 38], (dx) => <g>{rep(range(5), (k) => <ellipse cx={x + dx * (0.6 + k * 0.1) + (k % 2 ? 7 : -7)} cy={-230 - k * 22} rx={12} ry={10} fill={glad} stroke={INK} strokeWidth={3} />)}</g>)}
              </g>
              {Shape(`M ${x - 52} -130 L ${x + 52} -130 L ${x + 42} 0 L ${x - 42} 0 Z`, METAL, { sw: 6, shade: `M ${x - 44} -30 L ${x + 44} -30 L ${x + 42} 0 L ${x - 42} 0 Z` })}
              <ellipse cx={x} cy={-130} rx={54} ry={10} fill={lt(METAL, 0.2)} {...s} strokeWidth={5} />
              {L2(`M ${x - 48} -86 L ${x + 48} -86`, METAL_D, 4)}
            </g>
          ))}
        </g>
      );
    } },
  "lottery-ticket-board": { d: "lottery seller's clip board on a stand with rows of colourful ticket strips fluttering (bảng vé số)", r: "",
    g: { w: 220, h: 450 },
    b: (t) => (
      <g>
        {rep([-1, 1], (d) => Rod(0, -230, d * 70, 0, METAL_D, 8))}
        {Rod(0, -240, 0, 0, METAL_D, 10)}
        {Box(-96, -440, 192, 216, WOOD_L, { rx: 8 })}
        <rect x={-84} y={-430} width={168} height={34} rx={4} fill={RED} stroke={INK} strokeWidth={4} />
        {SignText(0, -404, "XỔ SỐ", 26, YELLOW)}
        {rep(range(3), (r) => <g>
          {Rod(-84, -380 + r * 54, 84, -380 + r * 54, METAL, 4)}
          {rep(range(5), (i) => {
            const x = -78 + i * 32, c = pick(r * 5 + i, ["#F2C94C", "#F07A8C", "#7FC0E0", "#9CC24A", "#F4F1EA"]);
            return <g transform={`translate(${x} ${-380 + r * 54}) skewX(${sway(t * 1.4, 6, r + i)})`}>
              <rect x={0} y={0} width={28} height={46} fill={c} stroke={INK} strokeWidth={3} />
              <path d="M 5 14 L 23 14 M 5 24 L 19 24" stroke={INK} strokeWidth={2} opacity={0.6} /></g>;
          })}</g>)}
      </g>
    ) },
  "che-counter": { d: "sweet-soup (chè) counter with a glass case of jars — pandan jelly, red beans, mung bean, coconut, grass jelly (quầy chè)", r: "counter seat table_set blocking",
    g: { w: 520, h: 400, seat: 220, front: true },
    b: () => <g />,
    f: (_t, v) => {
      const c = pick(v, ["#2E9C8C", "#E07A9A", "#3D6B8F"]);
      const fills = [["#7FB069", "#5FA34A"], ["#9E3A3A", "#C8574A"], ["#F2C94C", "#E8B04A"], ["#FAF7F0", "#EDE0C2"], ["#2A2E35", "#4A4F57"], ["#A07CC0", "#8C6E9A"]] as const;
      return (
        <g>
          {Box(-240, -220, 480, 220, c, { rx: 6 })}
          {rep(range(5), (i) => L2(`M ${-240 + (i + 1) * 80} -200 L ${-240 + (i + 1) * 80} -20`, dk(c, 0.3), 3))}
          {Box(-140, -170, 280, 70, WHITE, { rx: 10, sw: 5 })}
          {SignText(0, -118, "CHÈ", 52, c)}
          {Box(-252, -236, 504, 18, WOOD, { rx: 4 })}
          {rep(fills, ([a, b], i) => {
            const x = -190 + i * 76;
            return <g>
              <rect x={x - 28} y={-316} width={56} height={80} rx={8} fill={WHITE} opacity={0.5} />
              <rect x={x - 26} y={-290} width={52} height={52} rx={6} fill={a} />
              {rep(range(5), (k) => <circle cx={x - 16 + k * 8} cy={-276 + (k % 2) * 16} r={4.5} fill={b} />)}
              <rect x={x - 28} y={-316} width={56} height={80} rx={8} fill="none" {...s} strokeWidth={4} />
              <rect x={x - 24} y={-326} width={48} height={12} rx={4} fill={RED} stroke={INK} strokeWidth={3} />
            </g>;
          })}
          {Glass(-240, -350, 480, 114)}
          {Box(-246, -362, 492, 16, WOOD_D, { rx: 4, sw: 5 })}
          {Glint(-200, -300, 0.7)}
        </g>
      );
    } },
  "bread-basket": { d: "flat bamboo basket piled with golden baguettes on a folding stand (rổ bánh mì)", r: "beside",
    g: { w: 300, h: 270 },
    b: () => (
      <g>
        {Rod(-90, 0, 80, -150, WOOD_D, 10)}{Rod(90, 0, -80, -150, WOOD_D, 10)}
        {Basket(-136, 136, -186, -150, BAMBOO)}
        {rep([[-60, -198, -8], [40, -200, 6], [-10, -214, -3], [70, -222, 12], [-80, -224, -14], [10, -238, 4]] as const, ([x, y, a]) =>
          <g transform={`rotate(${a} ${x} ${y})`}>
            <rect x={x - 60} y={y - 15} width={120} height={30} rx={15} fill="#D9984A" {...s} strokeWidth={4} />
            {rep([-30, -6, 18, 42], (d) => <path d={`M ${x + d - 8} ${y + 4} q 8 -8 14 -10`} stroke={lt("#D9984A", 0.5)} strokeWidth={4} strokeLinecap="round" fill="none" />)}
          </g>)}
      </g>
    ) },
  "rice-sack-display": { d: "row of open rice sacks with rolled-down rims, white, fragrant, red and black sticky rice, price sticks and a scoop (bao gạo)", r: "beside noblock",
    g: { w: 460, h: 220 },
    b: (_t, v) => {
      const rice = ["#FAF7F0", "#F3E8CC", "#B5574A", "#3A2E3A"] as const;
      return (
        <g>
          {rep([-165, -55, 55, 165], (x, i) => (
            <g>
              {Shape(`M ${x - 46} -140 Q ${x - 56} -70 ${x - 50} -4 Q ${x} 6 ${x + 50} -4 Q ${x + 56} -70 ${x + 46} -140 Z`, "#EFE6D2", { sw: 6 })}
              {rep(range(4), (k) => L2(`M ${x - 44} ${-110 + k * 26} L ${x + 44} ${-110 + k * 26}`, "#C9BFA6", 2))}
              {Stitch(`M ${x - 30} -40 L ${x + 30} -40`, pick((v ?? 0) + i, ["#2F7FD0", "#C8352E", "#2FA36B"]), 4)}
              <ellipse cx={x} cy={-142} rx={48} ry={14} fill={rice[(i + (v ?? 0)) % 4]} {...s} strokeWidth={4} />
              <path d={`M ${x - 32} -144 Q ${x} -170 ${x + 32} -144`} fill={rice[(i + (v ?? 0)) % 4]} stroke={INK} strokeWidth={4} />
              {Box(x - 52, -136, 104, 20, "#E6DABE", { rx: 8, sw: 5 })}
              {Rod(x + 26, -150, x + 30, -194, WOOD_L, 4)}
              {Box(x + 8, -214, 46, 24, WHITE, { sw: 3, flat: true })}
              {SignText(x + 31, -196, `${18 + i * 4}K`, 15, RED)}
            </g>
          ))}
          <g transform="rotate(-24 -40 -160)">{Shape("M -64 -170 Q -64 -146 -40 -146 Q -16 -146 -16 -170 Z", METAL, { sw: 4 })}{Rod(-16, -168, 20, -168, METAL_D, 6)}</g>
        </g>
      );
    } },
  "egg-tray-stack": { d: "two stacks of cardboard egg trays full of chicken and duck eggs (khay trứng)", r: "",
    g: { w: 240, h: 230 },
    b: (_t, v) => {
      const egg = pick(v, ["#F3E2C6", "#E6C9A0", "#DDE8DA"]);
      const stack = (cx: number, n: number) => <g>{rep(range(n), (i) => { const y = -i * 34; return <g>
        {Box(cx - 56, y - 12, 112, 12, "#B9A07A", { sw: 4, flat: true })}
        {rep(range(5), (k) => <ellipse cx={cx - 44 + k * 22} cy={y - 18} rx={10} ry={13} fill={(k + i) % 4 === 0 ? dk(egg, 0.08) : egg} stroke={INK} strokeWidth={3} />)}
        {i === n - 1 && rep(range(5), (k) => <circle cx={cx - 47 + k * 22} cy={y - 24} r={3} fill={WHITE} opacity={0.7} />)}
      </g>; })}</g>;
      return <g>{stack(-60, 6)}{stack(60, 5)}</g>;
    } },
  "live-chicken-basket": { d: "domed bamboo poultry basket with chickens poking their heads out, pecking (lồng gà ở chợ)", r: "",
    g: { w: 280, h: 230 },
    b: (t, v) => {
      const hen = pick(v, ["#C8743A", "#F4F1EA", "#8E4A28"]);
      return (
        <g>
          <path d="M -120 0 Q -130 -150 0 -164 Q 130 -150 120 0 Z" fill={dk(BAMBOO, 0.25)} />
          {rep([[-50, -50, 1], [40, -46, -1]] as const, ([x, y, d], i) => <g>
            <ellipse cx={x} cy={y} rx={48} ry={36} fill={i ? lt(hen, 0.15) : hen} {...s} strokeWidth={5} />
            <path d={`M ${x - d * 40} ${y - 14} l ${-d * 18} -26 l ${d * 4} 22 Z`} fill={dk(hen, 0.2)} {...s} strokeWidth={4} /></g>)}
          {rep(range(9), (i) => { const x = -112 + i * 28; return L2(`M ${x} 0 Q ${x * 1.08} -110 ${x * 0.3} ${-150 - (1 - Math.abs(x) / 120) * 12}`, INK, 5); })}
          {rep([-40, -90, -130], (y) => <ellipse cx={0} cy={y} rx={124 - Math.max(0, -y - 70) * 0.9} ry={10} fill="none" stroke={INK} strokeWidth={4} />)}
          <path d="M -120 0 Q -130 -150 0 -164 Q 130 -150 120 0" fill="none" stroke={BAMBOO_D} strokeWidth={9} />
          <path d="M -120 0 Q -130 -150 0 -164 Q 130 -150 120 0 Z" fill="none" {...s} strokeWidth={6} />
          {rep([[-108, -70, -1], [112, -66, 1]] as const, ([x, y, d], i) => {
            const peck = Math.max(0, Math.sin(t * 2.4 + i * 2)) * 14;
            return <g transform={`translate(${x} ${y + peck}) scale(${d} 1)`}>
              <path d="M -6 10 Q 6 -10 20 -16" stroke={INK} strokeWidth={20} strokeLinecap="round" fill="none" />
              <path d="M -6 10 Q 6 -10 20 -16" stroke={i ? lt(hen, 0.15) : hen} strokeWidth={12} strokeLinecap="round" fill="none" />
              <circle cx={24} cy={-20} r={13} fill={i ? lt(hen, 0.15) : hen} {...s} strokeWidth={4} />
              <path d="M 18 -32 q 4 -10 8 -2 q 4 -8 8 2 Z" fill={RED} stroke={INK} strokeWidth={2.5} />
              <path d="M 36 -22 L 48 -18 L 36 -14 Z" fill={GOLD} stroke={INK} strokeWidth={2.5} />
              <circle cx={28} cy={-22} r={2.5} fill={INK} /><path d="M 30 -10 q 2 8 -2 10" fill={RED} stroke={INK} strokeWidth={2} /></g>;
          })}
        </g>
      );
    } },
  "tarp-canopy": { d: "market tarp stretched on bamboo poles as a sunshade over a stall, flapping in the wind (bạt che chợ)", r: "noblock",
    g: { w: 740, h: 660 },
    b: (t, v) => {
      const c = pick(v, TARP), w = (x: number) => 8 * Math.sin(t * 2.2 + x * 0.02);
      return (
        <g>
          {rep([-330, 330], (x) => Rod(x, 0, x, -600, BAMBOO, 16))}
          {Shape(`M -360 -620 Q 0 -${600 - w(0)} 360 -620 L 370 ${-560 + w(300)} Q 0 ${-500 + w(0) * 1.5} -370 ${-560 + w(-300)} Z`, c, { shade: `M -370 ${-575 + w(-300)} Q 0 ${-518 + w(0) * 1.5} 370 ${-575 + w(300)} L 370 ${-560 + w(300)} Q 0 ${-500 + w(0) * 1.5} -370 ${-560 + w(-300)} Z` })}
          {rep(range(7), (i) => { const x = -270 + i * 90; return L2(`M ${x} -612 Q ${x + 10} -580 ${x} ${-540 + 40 * (1 - (x / 370) ** 2) + w(x)}`, lt(c, 0.35), 3); })}
          {rep([-1, 1], (d) => <g>{rep(range(4), (k) => <circle cx={d * 352} cy={-604 + k * 10} r={3} fill={WHITE} />)}
            <path d={`M ${d * 360} -620 L ${d * 330} -600`} stroke={INK} strokeWidth={4} /></g>)}
          {rep([-1, 1], (d) => <path d={`M ${d * 330} -580 L ${d * 370} -520 L ${d * 362} 0`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.6} />)}
        </g>
      );
    } },
  "plastic-basket-stack": { d: "leaning stacks of colourful plastic baskets and sieves for sale (chồng rổ rá nhựa)", r: "",
    g: { w: 280, h: 330 },
    b: (_t, v) => (
      <g>
        {rep([[-62, 8, 0], [64, 6, -3]] as const, ([cx, n, lean], si) => (
          <g transform={`rotate(${lean} ${cx} 0)`}>
            {Shape(`M ${cx - 52} -60 L ${cx + 52} -60 L ${cx + 40} 0 L ${cx - 40} 0 Z`, pick((v ?? 0) + si, PLASTIC), { sw: 5 })}
            {rep(range(3), (r) => <g>{rep(range(5), (k) => <rect x={cx - 34 + k * 15} y={-48 + r * 15} width={8} height={9} rx={2} fill={dk(pick((v ?? 0) + si, PLASTIC), 0.4)} />)}</g>)}
            {rep(range(n), (i) => { const c = pick((v ?? 0) + si * 3 + i, ["#2F7FD0", "#D23A3A", "#2FA36B", "#F0B429", "#F07A8C", "#7A4E8C"], 5);
              return <g>{Box(cx - 56, -74 - i * 30, 112, 16, c, { rx: 6, sw: 5 })}
                {rep(range(5), (k) => <rect x={cx - 38 + k * 16} y={-58 - i * 30} width={8} height={10} rx={2} fill={c} stroke={INK} strokeWidth={2} />)}</g>; })}
          </g>
        ))}
      </g>
    ) },
  "hanging-bananas": { d: "wooden frame with bunches of bananas hanging on strings, swaying (nải chuối treo)", r: "",
    g: { w: 340, h: 470 },
    b: (t, v) => {
      const c = pick(v, ["#F2C94C", "#C9D24A", "#E8B23A"]);
      return (
        <g>
          {rep([-150, 150], (x) => Rod(x, 0, x, -450, WOOD_D, 14))}
          {Rod(-166, -440, 166, -440, WOOD, 14)}
          {rep([-90, 0, 90], (bx, b) => {
            const a = sway(t, 3, b * 1.7);
            return <g transform={`rotate(${a} ${bx} -440)`}>
              <path d={`M ${bx} -440 L ${bx} ${-370 + b * 20}`} stroke={INK} strokeWidth={4} />
              {Rod(bx, -380 + b * 20, bx, -200 + b * 20, "#7A8A3A", 12)}
              {rep(range(3), (h) => { const y = -300 + b * 20 + h * 46; return <g>
                {rep([-30, 30, -15, 15, 0], (dx) => Banana(bx + dx, y + Math.abs(dx) * 0.3, dx * 0.5, h === 2 ? lt(c, 0.05) : h === 0 ? dk(c, 0.06) : c))}</g>; })}
            </g>;
          })}
        </g>
      );
    } },
  "tofu-tray": { d: "wooden stand with a bamboo tray of fresh white tofu under a cloth and golden fried tofu (mẹt đậu phụ)", r: "beside",
    g: { w: 280, h: 200 },
    b: () => (
      <g>
        {Box(-100, -110, 200, 22, WOOD, { rx: 4, grain: "h" })}
        {rep([-80, 80], (x) => Rod(x, -96, x, 0, WOOD_D, 12))}
        <ellipse cx={0} cy={-118} rx={134} ry={24} fill={BAMBOO} {...s} strokeWidth={6} />
        <ellipse cx={0} cy={-122} rx={116} ry={16} fill={lt(BAMBOO, 0.2)} stroke={INK} strokeWidth={3} />
        {rep([[-80, -128], [-44, -134], [-8, -128], [-62, -146], [-26, -150]] as const, ([x, y]) => <g>
          <path d={`M ${x} ${y} l 30 0 l 0 22 l -30 0 Z`} fill="#F7F1DE" {...s} strokeWidth={4} />
          <path d={`M ${x} ${y} l 8 -8 l 30 0 l -8 8 Z`} fill={WHITE} {...s} strokeWidth={3} /></g>)}
        {rep([[40, -134], [68, -130], [94, -136], [54, -150], [82, -152]] as const, ([x, y]) =>
          <rect x={x - 14} y={y - 10} width={28} height={20} rx={4} fill="#D9984A" {...s} strokeWidth={3.5} />)}
        <path d="M -118 -122 Q -110 -170 -70 -164 L -40 -120 Z" fill={CREAM} {...s} strokeWidth={4} />
      </g>
    ) },
  "price-chalkboard": { d: "A-frame chalkboard on the pavement with the dish and price written in chalk (bảng menu phấn)", r: "",
    g: { w: 220, h: 340 },
    b: (_t, v) => {
      const [dish, price] = pick(v, MENUS);
      return (
        <g>
          {rep([-1, 1], (d) => Rod(d * 70, -320, d * 96, 0, WOOD_D, 10))}
          {Box(-96, -330, 192, 230, WOOD, { rx: 6 })}
          <rect x={-82} y={-316} width={164} height={202} rx={4} fill="#2E3A33" stroke={INK} strokeWidth={4} />
          {SignText(0, -270, dish, 30, "#F4F1EA", { font: "cursive" })}
          {SignText(0, -200, price, 44, YELLOW, { font: "cursive" })}
          <path d="M -60 -250 Q 0 -240 60 -252" fill="none" stroke="#F4F1EA" strokeWidth={3} opacity={0.8} />
          <path d="M -60 -150 l 10 -14 l 10 14 M 30 -146 q 10 -12 22 0" fill="none" stroke="#F07A8C" strokeWidth={3} opacity={0.8} />
        </g>
      );
    } },
  "quan-neon-sign": { d: "eatery sign board on a post with neon letters 'QUÁN' that glow and flicker at night (biển quán đèn neon)", r: "",
    g: { w: 380, h: 600 },
    b: (t, v, night) => {
      const neon = pick(v, ["#FF4FA0", "#3FE0E8", "#FFB23A"]), on = night ? 0.85 + 0.15 * Math.sin(t * 9) * (Math.sin(t * 1.3) > 0.7 ? 1 : 0.2) : 0;
      return (
        <g>
          {Rod(-160, 0, -160, -580, METAL_D, 16)}
          {Rod(-160, -560, 170, -560, METAL_D, 8)}
          {rep([-110, 130], (x) => <path d={`M ${x} -560 L ${x} -540`} stroke={INK} strokeWidth={4} />)}
          {night && Glow(10, -470, 260, neon, on)}
          {Box(-140, -540, 300, 150, DARK, { rx: 12 })}
          <rect x={-126} y={-526} width={272} height={122} rx={8} fill="none" stroke={night ? neon : lt(neon, 0.5)} strokeWidth={5} opacity={night ? on : 0.55} />
          {night && SignText(10, -446, "QUÁN", 74, neon, { font: "cursive" })}
          {night && <text x={10} y={-446} textAnchor="middle" fontFamily="cursive" fontWeight={900} fontSize={74} fill="none" stroke={neon} strokeWidth={10} opacity={0.35 * on}>QUÁN</text>}
          {!night && <text x={10} y={-446} textAnchor="middle" fontFamily="cursive" fontWeight={900} fontSize={74} fill="none" stroke={lt(neon, 0.45)} strokeWidth={4}>QUÁN</text>}
          {SignText(10, -414, "ĂN NGON", 22, night ? "#FFF6C8" : "#C9C3B6")}
        </g>
      );
    } },
  "menu-lightbox": { d: "pavement lightbox sign on little wheels advertising a rice shop, lit at night (biển hộp đèn)", r: "",
    g: { w: 180, h: 290 },
    b: (_t, v, night) => {
      const [dish, price] = pick(v, MENUS, 2), c = pick(v, ["#C8352E", "#2F7FD0", "#2FA36B"], 1);
      return (
        <g>
          {night && Glow(0, -150, 150, "#FFF0C0", 0.9)}
          {rep([-50, 50], (x) => <g><circle cx={x} cy={-12} r={12} fill={DARK} {...s} strokeWidth={4} /></g>)}
          {Box(-74, -270, 148, 246, night ? "#FFF6DA" : WHITE, { rx: 10 })}
          <rect x={-74} y={-270} width={148} height={56} rx={10} fill={c} stroke={INK} strokeWidth={6} />
          {SignText(0, -232, "QUÁN", 28, YELLOW)}
          {SignText(0, -170, dish.split(" ")[0]!, 34, c)}
          {SignText(0, -132, dish.split(" ")[1] ?? "", 34, c)}
          {SignText(0, -66, price, 30, INK)}
          <path d="M -50 -100 L 50 -100" stroke={c} strokeWidth={4} />
        </g>
      );
    } },
  "key-cutting-stall": { d: "pavement key-cutting stall: a pegboard of key blanks and a small grinding machine on a table (đánh chìa khóa)", r: "counter seat table_set",
    g: { w: 360, h: 470, seat: 190, front: true },
    b: () => (
      <g>
        {rep([-130, 130], (x) => Rod(x, 0, x, -450, METAL_D, 10))}
        {Box(-150, -460, 300, 230, "#D9B98A", { rx: 6 })}
        <rect x={-140} y={-452} width={280} height={36} fill={RED} stroke={INK} strokeWidth={4} />
        {SignText(0, -425, "CHÌA KHÓA", 26, YELLOW)}
        {rep(range(4), (r) => <g>{rep(range(9), (i) => { const x = -120 + i * 30, y = -400 + r * 42, c = (i + r) % 3 ? GOLD : METAL;
          return <g><circle cx={x} cy={y} r={3} fill={INK} /><circle cx={x} cy={y + 10} r={7} fill={c} stroke={INK} strokeWidth={2.5} />
            <path d={`M ${x} ${y + 16} L ${x} ${y + 36} M ${x} ${y + 30} l 4 0 M ${x} ${y + 24} l 4 0`} stroke={INK} strokeWidth={4} /></g>; })}</g>)}
      </g>
    ),
    f: (t) => (
      <g>
        {rep([-150, 150], (x) => Rod(x, -180, x, 0, WOOD_D, 12))}
        {Box(-170, -196, 340, 22, WOOD, { rx: 4, grain: "h" })}
        {Box(-30, -270, 110, 74, "#3E6E9A", { rx: 10 })}
        <g transform={`rotate(${(t * 720) % 360} -60 -246)`}><circle cx={-60} cy={-246} r={30} fill={METAL} {...s} strokeWidth={5} />
          <path d="M -60 -272 L -60 -220 M -86 -246 L -34 -246" stroke={METAL_D} strokeWidth={4} /></g>
        {rep(range(4), (i) => { const a = -2.4 + i * 0.35 + 0.2 * Math.sin(t * 20 + i); return <path d={`M -82 -230 l ${22 * Math.cos(a)} ${22 * Math.sin(a) + 30}`} stroke={YELLOW} strokeWidth={3} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 17 + i * 2)} />; })}
        {Box(84, -224, 40, 28, METAL_D, { rx: 4, sw: 4 })}
        {rep([-130, -110], (x) => <path d={`M ${x} -206 L ${x + 14} -202`} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />)}
      </g>
    ) },
  "produce-motorbike": { d: "parked step-through motorbike with a huge bamboo basket of vegetables strapped on the back (xe máy chở rau)", r: "seat seat_front ride",
    g: { w: 560, h: 450, seat: 232 },
    b: (_t, v) => {
      const c = pick(v, ["#C8352E", "#3D6B8F", "#2E7D6B", "#E8E2D4"]);
      return (
        <g>
          {Tyre(-190, -58, 58)}{Tyre(180, -58, 58)}
          {Shape("M 110 -110 Q 180 -170 252 -108 L 236 -96 Q 180 -142 124 -100 Z", c, { sw: 5 })}
          {Shape("M -236 -100 Q -190 -150 -144 -100 L -156 -92 Q -190 -126 -224 -92 Z", c, { sw: 5 })}
          {Rod(-190, -58, -152, -300, METAL_D, 12)}
          {Shape("M -100 -150 Q -20 -96 70 -112 L 130 -150 L 122 -204 L -92 -196 Z", dk(c, 0.12))}
          <ellipse cx={20} cy={-104} rx={52} ry={30} fill={METAL_D} {...s} strokeWidth={5} />
          {Rod(60, -90, 190, -100, METAL, 10)}
          {Shape("M -150 -306 Q -106 -306 -98 -262 L -86 -142 Q -116 -120 -144 -150 Z", c)}
          {Shape("M -64 -204 Q -64 -236 -24 -236 L 120 -236 Q 146 -232 142 -206 Z", DARK, { sw: 6 })}
          {Rod(-182, -318, -118, -336, DARK, 8)}
          <circle cx={-166} cy={-302} r={22} fill="#FFE9A8" {...s} strokeWidth={5} />
          {Box(98, -248, 168, 14, METAL_D, { rx: 4, sw: 4 })}
          {Basket(84, 280, -400, -250, BAMBOO)}
          {rep([[110, -404], [150, -420], [196, -410], [240, -402], [130, -440], [210, -438]] as const, ([x, y], i) =>
            i % 3 === 2 ? <circle cx={x} cy={y} r={26} fill="#B9D98A" {...s} strokeWidth={4} /> : Greens(x, y + 20, 1, i % 2 ? LEAF : LEAF_D))}
          {rep([[164, -396], [232, -424]] as const, ([x, y]) => <circle cx={x} cy={y} r={14} fill="#E0412F" {...s} strokeWidth={3.5} />)}
          <path d="M 90 -330 L 274 -320 M 96 -290 L 270 -284" stroke={INK} strokeWidth={5} />
          <path d="M 90 -330 L 274 -320 M 96 -290 L 270 -284" stroke="#E8893A" strokeWidth={2.5} />
        </g>
      );
    } },
  "squid-grill-cart": { d: "dried-squid cart: squid hanging on a wire above a glass case, a roller press and a little charcoal grill (xe mực nướng)", r: "counter seat table_set blocking",
    g: { w: 420, h: 530, seat: 230, front: true },
    b: (t) => (
      <g>
        {rep([-180, 180], (x) => Rod(x, -200, x, -510, METAL_D, 10))}
        <path d="M -180 -490 Q 0 -470 180 -490" fill="none" stroke={INK} strokeWidth={4} />
        {rep(range(6), (i) => { const x = -140 + i * 56, y = -490 + 20 * (1 - (x / 180) ** 2) + 4;
          return <g transform={`rotate(${sway(t, 4, i)} ${x} ${y})`}>
            <rect x={x - 5} y={y - 6} width={10} height={14} fill={PLASTIC[i % 4]} stroke={INK} strokeWidth={2.5} />
            <path d={`M ${x} ${y + 4} L ${x + 22} ${y + 24} L ${x + 16} ${y + 84} Q ${x} ${y + 92} ${x - 16} ${y + 84} L ${x - 22} ${y + 24} Z`} fill="#EBC08E" {...s} strokeWidth={4} />
            <path d={`M ${x - 10} ${y + 86} q -4 20 2 40 M ${x} ${y + 88} q 4 22 -2 44 M ${x + 10} ${y + 86} q 6 18 0 36`} fill="none" stroke="#C99A62" strokeWidth={5} strokeLinecap="round" />
          </g>; })}
      </g>
    ),
    f: (t, v, night) => {
      const c = pick(v, ["#2F7FD0", "#C8352E", "#E8B04A"]);
      return (
        <g>
          {CartWheel(-140, 34)}{CartWheel(140, 34)}
          {Box(-196, -210, 392, 150, c, { rx: 8 })}
          {SignText(0, -110, "MỰC NƯỚNG", 36, WHITE)}
          {Box(-206, -226, 412, 18, WOOD_D, { rx: 4, sw: 5 })}
          <rect x={-180} y={-316} width={170} height={90} fill={WHITE} opacity={0.3} />
          {rep(range(3), (i) => <path d={`M ${-160 + i * 52} -232 L ${-146 + i * 52} -300 L ${-132 + i * 52} -232 Z`} fill="#EBC08E" stroke={INK} strokeWidth={3} />)}
          {Glass(-184, -316, 178, 90)}
          {night && Glow(100, -250, 90, "#FF7A3A", 0.9)}
          {Shape("M 40 -226 L 160 -226 L 150 -270 L 50 -270 Z", "#4A4F57", { sw: 5 })}
          {Coals(56, 146, -272, t, night)}
          <path d="M 44 -282 L 156 -282" stroke={INK} strokeWidth={6} />
          <path d="M 70 -290 L 130 -284 L 124 -296 L 76 -300 Z" fill="#E8A86A" stroke={INK} strokeWidth={3} />
          {Steam(t, 100, -300, 0.6)}
          {rep([0, 1], (k) => <circle cx={10} cy={-246 - k * 26} r={13} fill={METAL} {...s} strokeWidth={4} />)}
          <g transform={`rotate(${(t * 90) % 360} 10 -272)`}><path d="M 10 -272 L 34 -296" stroke={INK} strokeWidth={5} /><circle cx={34} cy={-296} r={6} fill={RED} stroke={INK} strokeWidth={3} /></g>
        </g>
      );
    } },
  "banh-khot-pan": { d: "cast-iron mould pan of little crispy rice cakes with shrimp, sizzling on a coal stove (khuôn bánh khọt)", r: "beside",
    g: { w: 280, h: 220 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(0, -90, 140, "#FF7A3A", 1)}
        {Shape("M -110 -120 L 110 -120 L 96 0 L -96 0 Z", CLAY, { shade: "M -100 -34 L 100 -34 L 96 0 L -96 0 Z" })}
        <rect x={-50} y={-84} width={100} height={54} rx={10} fill="#2A1A14" {...s} strokeWidth={5} />
        {rep(range(5), (i) => <circle cx={-34 + i * 17} cy={-50 - (i % 2) * 12} r={7} fill={EMBER} opacity={(night ? 0.7 : 0.45) + 0.3 * Math.sin(t * 5 + i)} />)}
        <path d="M -128 -132 Q 0 -100 128 -132 L 120 -122 Q 0 -96 -120 -122 Z" fill={DARK} {...s} strokeWidth={5} />
        <ellipse cx={0} cy={-134} rx={128} ry={24} fill="#3A3F47" {...s} strokeWidth={6} />
        {rep(range(2), (r) => <g>{rep(range(6 - r), (i) => { const x = -95 + r * 18 + i * 38, y = -140 + r * 14;
          return <g><ellipse cx={x} cy={y} rx={16} ry={7} fill="#F2B53A" stroke={INK} strokeWidth={3} />
            <path d={`M ${x - 7} ${y - 1} q 7 -7 13 0`} stroke="#E8604A" strokeWidth={4} fill="none" strokeLinecap="round" /></g>; })}</g>)}
        {rep([-60, 40], (x, i) => <circle cx={x + 6 * Math.sin(t * 7 + i)} cy={-150 - ((t * 1.5 + i * 0.5) % 1) * 30} r={3} fill={WHITE} opacity={0.7} />)}
        {Steam(t, -10, -150, 0.6)}
      </g>
    ) },
  "hu-tieu-cart": { d: "wooden noodle-soup cart with a glass cabinet of noodles, a big steaming broth pot and a hanging lamp (xe hủ tiếu gõ)", r: "counter seat table_set blocking",
    g: { w: 460, h: 600, seat: 240, front: true },
    b: (t, _v, night) => (
      <g>
        {rep([-200, 200], (x) => Rod(x, -240, x, -560, WOOD_D, 10))}
        {Shape("M -230 -560 L 230 -560 L 214 -590 L -214 -590 Z", "#C8352E")}
        <g transform={`rotate(${sway(t, 3)} 120 -556)`}>
          <path d="M 120 -556 L 120 -500" stroke={INK} strokeWidth={4} />
          {night && Glow(120, -470, 140, "#FFD27A", 1)}
          {Shape("M 104 -500 L 136 -500 L 144 -444 L 96 -444 Z", night ? "#FFE9A8" : "#F2DFA8", { sw: 5 })}
          <path d="M 96 -444 L 144 -444" stroke={RED} strokeWidth={6} />
        </g>
        {rep([0, 1], (k) => Rod(-182 + k * 14, -520, -176 + k * 14, -440, BAMBOO, 6))}
      </g>
    ),
    f: (t, v) => {
      const c = pick(v, ["#9A6A3C", "#5A7A6A", "#6E4524"]);
      return (
        <g>
          {CartWheel(-150, 48, 0, WOOD_D)}{CartWheel(150, 48, 0, WOOD_D)}
          {Box(-210, -250, 420, 180, c, { rx: 6, grain: "h" })}
          {Box(-150, -220, 300, 70, CREAM, { rx: 8, sw: 5 })}
          {SignText(0, -168, "HỦ TIẾU", 44, RED)}
          {Box(-220, -266, 440, 18, WOOD_D, { rx: 4, sw: 5 })}
          {rep([[-170, CREAM], [-120, "#F3E8CC"], [-70, LEAF]] as const, ([x, fill], i) => <g>
            {i < 2 ? <ellipse cx={x + 20} cy={-290} rx={22} ry={16} fill={fill} stroke={INK} strokeWidth={3} />
              : Greens(x + 20, -270, 0.7)}
            {i < 2 && <path d={`M ${x + 6} -292 q 6 -8 12 0 q 6 -8 12 0`} fill="none" stroke={dk(CREAM, 0.3)} strokeWidth={2.5} />}</g>)}
          {Glass(-200, -350, 170, 84)}
          {Box(-206, -362, 182, 14, WOOD_D, { rx: 4, sw: 4 })}
          {Shape("M 40 -266 L 180 -266 L 186 -380 L 34 -380 Z", METAL, { shade: "M 38 -300 L 184 -300 L 180 -266 L 40 -266 Z" })}
          <ellipse cx={110} cy={-380} rx={78} ry={14} fill={lt(METAL, 0.2)} {...s} strokeWidth={5} />
          <ellipse cx={110} cy={-380} rx={62} ry={9} fill="#C98A3A" stroke={INK} strokeWidth={3} />
          {rep([-1, 1], (d) => <path d={`M ${110 + d * 76} -350 q ${d * 16} 0 ${d * 16} 14`} stroke={INK} strokeWidth={6} fill="none" />)}
          {Steam(t, 110, -390, 1)}
        </g>
      );
    } },
  "snail-stall": { d: "low table of plastic basins piled with snails, clams and cockles for a street ốc stall (quán ốc)", r: "lowtable seat table_set",
    g: { w: 440, h: 230, seat: 130, front: true },
    b: () => <g />,
    f: (_t, v) => (
      <g>
        {rep([-180, 180], (x) => Rod(x, -120, x, 0, METAL_D, 10))}
        {Box(-210, -134, 420, 20, pick(v, PLASTIC), { rx: 6 })}
        {rep([[-150, 0], [-50, 1], [50, 2], [150, 3]] as const, ([x, kind], i) => (
          <g>
            {Basin(x, -134, 92, 38, pick((v ?? 0) + i, ["#D23A3A", "#2F7FD0", "#F0B429", "#2FA36B"], 7))}
            {rep(range(7), (k) => { const sx = x - 30 + (k % 4) * 20 + (k > 3 ? 10 : 0), sy = -176 - (k > 3 ? 12 : 0);
              return kind === 0 ? <g><circle cx={sx} cy={sy} r={11} fill="#6E5A44" stroke={INK} strokeWidth={3} /><path d={`M ${sx} ${sy} m -5 0 a 5 5 0 1 1 5 5`} fill="none" stroke="#C9B08A" strokeWidth={2} /></g>
                : kind === 1 ? <ellipse cx={sx} cy={sy} rx={12} ry={8} fill="#E8D8B0" stroke={INK} strokeWidth={3} />
                : kind === 2 ? <path d={`M ${sx - 4} ${sy + 10} L ${sx} ${sy - 14} L ${sx + 7} ${sy + 10} Z`} fill="#4A4F57" stroke={INK} strokeWidth={3} />
                : <ellipse cx={sx} cy={sy} rx={11} ry={9} fill="#B5643C" stroke={INK} strokeWidth={3} />; })}
          </g>
        ))}
      </g>
    ) },
  "herb-basket": { d: "flat round basket of fresh herbs — mint, perilla, basil — on a little stool (rổ rau thơm)", r: "",
    g: { w: 220, h: 180 },
    b: () => (
      <g>
        {Box(-60, -80, 120, 16, WOOD, { rx: 4, sw: 5 })}
        {rep([-48, 48], (x) => Rod(x, -70, x * 1.1, 0, WOOD_D, 8))}
        {Basket(-100, 100, -118, -80, BAMBOO)}
        {rep([[-70, -128, LEAF], [-36, -142, "#7A4E8C"], [0, -134, LEAF_L], [36, -146, LEAF_D], [70, -128, "#7A4E8C"], [-20, -160, LEAF], [24, -166, LEAF_L]] as const, ([x, y, c]) =>
          <g>{rep([-1, 0, 1], (d) => <ellipse cx={x + d * 12} cy={y - (d === 0 ? 6 : 0)} rx={12} ry={8} transform={`rotate(${d * 30} ${x + d * 12} ${y})`} fill={d ? c : dk(c, 0.12)} stroke={INK} strokeWidth={3} />)}</g>)}
        {rep([[-50, -152], [54, -150]] as const, ([x, y]) => <circle cx={x} cy={y} r={4} fill={WHITE} stroke={INK} strokeWidth={1.5} />)}
      </g>
    ) },
  "butcher-table": { d: "market butcher's table: thick chopping block with a cleaver, cuts of pork hanging from hooks above (sạp thịt)", r: "counter seat table_set blocking",
    g: { w: 460, h: 520, seat: 200, front: true },
    b: (t) => (
      <g>
        {rep([-200, 200], (x) => Rod(x, -200, x, -500, WOOD_D, 12))}
        {Rod(-214, -486, 214, -486, METAL_D, 10)}
        {rep([-140, -50, 50, 140], (x, i) => (
          <g transform={`rotate(${sway(t, 1.5, i)} ${x} -486)`}>
            <path d={`M ${x} -486 L ${x} -460 q 0 10 -8 12`} stroke={INK} strokeWidth={5} fill="none" />
            {i % 2 === 0
              ? <g>{Shape(`M ${x - 30} -452 Q ${x} -462 ${x + 30} -452 L ${x + 34} -340 Q ${x} -326 ${x - 34} -340 Z`, "#E28A80", { sw: 5 })}
                <path d={`M ${x - 30} -440 Q ${x} -448 ${x + 30} -440 L ${x + 31} -420 Q ${x} -428 ${x - 31} -420 Z`} fill="#FAF0E4" stroke={INK} strokeWidth={3} /></g>
              : <g>{Shape(`M ${x - 24} -452 L ${x + 24} -452 L ${x + 30} -360 L ${x - 30} -360 Z`, "#D9766C", { sw: 5 })}
                {rep(range(4), (k) => <path d={`M ${x - 22} ${-440 + k * 20} L ${x + 24} ${-436 + k * 20}`} stroke="#FAF0E4" strokeWidth={5} />)}</g>}
          </g>
        ))}
      </g>
    ),
    f: () => (
      <g>
        {rep([-180, 180], (x) => Rod(x, -180, x, 0, WOOD_D, 16))}
        {Box(-220, -200, 440, 34, WOOD_L, { rx: 4, grain: "h" })}
        {Box(-200, -166, 400, 40, "#C9D3D9", { rx: 2, sw: 5 })}
        <ellipse cx={-40} cy={-228} rx={110} ry={24} fill={WOOD_L} {...s} strokeWidth={6} />
        <path d="M -150 -228 L -150 -206 Q -40 -176 70 -206 L 70 -228" fill={WOOD} {...s} strokeWidth={6} />
        <ellipse cx={-40} cy={-228} rx={110} ry={24} fill={lt(WOOD_L, 0.2)} {...s} strokeWidth={6} />
        <ellipse cx={-40} cy={-228} rx={60} ry={12} fill="none" stroke={dk(WOOD_L, 0.3)} strokeWidth={2.5} />
        <path d="M -90 -236 Q -60 -250 -30 -238 Q -40 -224 -90 -226 Z" fill="#E28A80" stroke={INK} strokeWidth={3.5} />
        {Shape("M 10 -236 L 60 -292 L 92 -268 L 40 -228 Z", METAL, { sw: 5 })}
        {Rod(76, -280, 120, -320, WOOD_D, 10)}
        {Box(120, -240, 80, 40, WHITE, { rx: 6, sw: 4 })}
        <path d="M 128 -228 L 192 -228" stroke={RED} strokeWidth={3} />
      </g>
    ) },
  "ice-block-cart": { d: "two-wheeled hand cart carrying big blocks of ice under a wet jute sack, dripping, an ice saw on top (xe chở đá cây)", r: "",
    g: { w: 460, h: 260 },
    b: (t) => (
      <g>
        {Rod(-220, -150, -150, -132, WOOD_D, 10)}
        {Box(-180, -144, 380, 22, WOOD, { rx: 4, grain: "h" })}
        {Rod(190, -130, 196, 0, WOOD_D, 8)}
        {CartWheel(10, 58, 0, DARK)}
        {rep([[-150, 110], [-34, 110], [82, 106]] as const, ([x, w]) => <g>
          <rect x={x} y={-230} width={w} height={86} rx={4} fill="#CFEAF4" {...s} strokeWidth={5} />
          <path d={`M ${x + 10} -220 L ${x + w - 20} -220 M ${x + 10} -220 L ${x + 10} -160`} stroke={WHITE} strokeWidth={5} opacity={0.8} />
          <path d={`M ${x + w * 0.5} -228 L ${x + w * 0.5} -150`} stroke="#9FCADB" strokeWidth={3} /></g>)}
        {Shape("M -160 -232 Q 0 -260 120 -232 L 100 -180 Q 40 -200 -20 -170 Q -90 -196 -150 -176 Z", "#B8925A", { sw: 5 })}
        {rep(range(4), (k) => L2(`M ${-130 + k * 60} -238 L ${-120 + k * 60} -184`, dk("#B8925A", 0.3)))}
        {Rod(-80, -250, 60, -262, METAL, 6)}{Box(60, -274, 26, 22, WOOD_D, { rx: 4, sw: 4 })}
        {rep(range(5), (i) => { const x = -150 + i * 72, p = (t * 1.3 + i * 0.29) % 1;
          return <ellipse cx={x} cy={-120 + p * 120} rx={4} ry={8} fill="#BFE3F0" stroke={INK} strokeWidth={2} opacity={1 - p * 0.6} />; })}
        <ellipse cx={-20} cy={-2} rx={150} ry={7} fill="#7FC0E0" opacity={0.4} />
      </g>
    ) },
  "street-wok-stove": { d: "roaring gas burner on an iron stand with a big wok of fried noodles tossing over the flames (bếp khè xào)", r: "beside",
    g: { w: 320, h: 330 },
    b: (t, _v, night) => {
      const hop = Math.max(0, Math.sin(t * 4)) * 30;
      return (
        <g>
          {Glow(-20, -170, 150, "#FF8A3A", night ? 1.1 : 0.5)}
          {rep([-90, 50], (x) => Rod(x, -150, x + (x < 0 ? -6 : 6), 0, DARK, 10))}
          {Box(-110, -160, 180, 16, DARK, { rx: 4, sw: 5 })}
          {rep([-60, -20, 20], (x, i) => <g transform={`translate(${x} -160) scale(0.3 ${0.34 + 0.08 * Math.sin(t * 14 + i)})`}>
            <path d="M 0 -120 Q 60 -50 40 -6 Q 0 14 -40 -6 Q -60 -50 0 -120 Z" fill="#4FA8FF" opacity={0.9} {...s} strokeWidth={14} />
            <path d="M 0 -76 Q 26 -36 16 -10 Q 0 -2 -16 -10 Q -26 -36 0 -76 Z" fill="#FFE05A" /></g>)}
          <g transform={`rotate(${-6 + hop * 0.2} -20 -190)`}>
            <path d="M -110 -196 Q -20 -130 70 -196 Z" fill="#2A2E35" {...s} strokeWidth={6} />
            {Rod(70, -196, 150, -214, WOOD_D, 10)}
            <path d="M -96 -196 Q -20 -186 56 -196" stroke="#E8B04A" strokeWidth={10} strokeLinecap="round" fill="none" />
          </g>
          {rep(range(6), (i) => <path d={`M ${-70 + i * 18} ${-210 - hop * (0.6 + (i % 3) * 0.3)} q 8 -6 14 0`} stroke={i % 3 === 2 ? LEAF : "#E8B04A"} strokeWidth={5} strokeLinecap="round" fill="none" />)}
          {Steam(t, -20, -230, 0.8)}
          {Box(100, -130, 56, 130, "#C8352E", { rx: 22 })}
          {Rod(128, -130, 128, -150, METAL_D, 8)}
          <path d="M 128 -140 Q 90 -100 20 -150" stroke={INK} strokeWidth={4} fill="none" />
        </g>
      );
    } },
  "coconut-cart": { d: "street cart piled with green coconuts, a couple trimmed with straws in, a machete on the board (xe dừa tươi)", r: "counter seat table_set blocking",
    g: { w: 440, h: 400, seat: 200, front: true },
    b: () => <g />,
    f: (_t, v) => {
      const c = pick(v, ["#2E7D6B", "#3D6B8F", "#C8352E"]);
      return (
        <g>
          {CartWheel(-150, 40)}{CartWheel(150, 40)}
          {Box(-200, -200, 400, 130, c, { rx: 8 })}
          {SignText(0, -122, "DỪA TƯƠI", 40, YELLOW)}
          {Box(-212, -214, 424, 18, WOOD, { rx: 4 })}
          {Pyramid(-70, -214, 30, 4, "#7FB04A")}
          {rep([[100, -244], [160, -244]] as const, ([x, y], i) => <g>
            <path d={`M ${x - 30} ${y + 30} L ${x - 28} ${y - 6} L ${x} ${y - 40} L ${x + 28} ${y - 6} L ${x + 30} ${y + 30} Z`} fill="#F1EAD0" {...s} strokeWidth={5} />
            <path d={`M ${x - 30} ${y + 30} L ${x - 28} ${y + 4} L ${x + 28} ${y + 4} L ${x + 30} ${y + 30} Z`} fill="#7FB04A" {...s} strokeWidth={5} />
            {Rod(x + 4, y - 36, x + 14 + i * 6, y - 96, i ? PINK : "#7FC0E0", 5)}</g>)}
          {Shape("M 60 -218 L 150 -232 L 150 -220 L 64 -212 Z", METAL, { sw: 4 })}
          {Rod(150, -226, 196, -232, WOOD_D, 8)}
        </g>
      );
    } },
  "bao-steamer": { d: "tall stacked aluminium steamer of bánh bao buns on a little stove, steam puffing from the lid (xửng bánh bao)", r: "beside",
    g: { w: 220, h: 420 },
    b: (t) => (
      <g>
        {Box(-80, -90, 160, 90, "#4A4F57", { rx: 6 })}
        <rect x={-30} y={-60} width={60} height={30} rx={6} fill="#2A1A14" stroke={INK} strokeWidth={4} />
        {rep([-1, 0, 1], (i) => <path d={`M ${i * 14} -36 q 4 -10 0 -18`} stroke="#4FA8FF" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.7 + 0.3 * Math.sin(t * 12 + i)} />)}
        {rep(range(4), (k) => { const y = -90 - k * 62; return <g>
          {Box(-84, y - 62, 168, 62, METAL, { rx: 6 })}
          {rep([-1, 1], (d) => <rect x={d > 0 ? 84 : -96} y={y - 40} width={12} height={16} rx={4} fill={METAL_D} stroke={INK} strokeWidth={3} />)}</g>; })}
        <path d="M -88 -338 Q 0 -400 88 -338 Z" fill={lt(METAL, 0.15)} {...s} strokeWidth={6} />
        <circle cx={0} cy={-376} r={10} fill={METAL_D} stroke={INK} strokeWidth={4} />
        {Steam(t, -60, -340, 0.6)}{Steam(t + 0.8, 60, -340, 0.6)}
        {Box(-60, -244, 120, 36, RED, { rx: 6, sw: 4 })}
        {SignText(0, -218, "BÁNH BAO", 20, YELLOW)}
      </g>
    ) },
  "market-sap": { d: "wooden market stall platform under a tin roof, hung with snack packets, garlic and chillies, dried goods in sacks on top (sạp chợ)", r: "counter seat table_set blocking",
    g: { w: 740, h: 660, seat: 200, front: true },
    b: (t, v) => (
      <g>
        {rep([-340, 340], (x) => Rod(x, 0, x, -610, WOOD_D, 16))}
        {Shape("M -370 -610 L 370 -610 L 356 -650 L -356 -650 Z", "#8AA1B1")}
        {rep(range(14), (i) => <path d={`M ${-350 + i * 52} -646 L ${-362 + i * 54} -614`} stroke={dk("#8AA1B1", 0.25)} strokeWidth={5} />)}
        {Rod(-340, -560, 340, -560, METAL_D, 6)}
        {rep(range(7), (i) => { const x = -280 + i * 92, c = pick((v ?? 0) + i, ["#F0B429", "#D23A3A", "#2F7FD0", "#F07A8C", "#2FA36B"], i);
          return <g transform={`rotate(${sway(t, 2, i)} ${x} -560)`}>
            {i === 3 ? <g><path d={`M ${x} -560 L ${x} -420`} stroke={INK} strokeWidth={3} />
              {rep(range(5), (k) => <circle cx={x + (k % 2 ? 10 : -10)} cy={-540 + k * 26} r={14} fill="#F4F1EA" stroke={INK} strokeWidth={3} />)}</g>
              : i === 5 ? <g><path d={`M ${x} -560 L ${x} -420`} stroke={INK} strokeWidth={3} />
                {rep(range(7), (k) => <path d={`M ${x} ${-546 + k * 18} q ${k % 2 ? 22 : -22} 4 ${k % 2 ? 26 : -26} 16`} stroke={RED} strokeWidth={7} strokeLinecap="round" fill="none" />)}</g>
              : <g>{rep(range(3), (k) => <g>{Box(x - 26, -556 + k * 46, 52, 42, c, { rx: 4, sw: 4, flat: true })}
                <circle cx={x} cy={-536 + k * 46} r={9} fill={WHITE} opacity={0.8} /></g>)}</g>}
          </g>;
        })}
        {Box(-320, -400, 640, 16, WOOD, { rx: 4, sw: 5 })}
        {rep(range(8), (i) => { const x = -280 + i * 80; return <g>{Box(x - 24, -470, 48, 70, "#E6F2F6", { rx: 6, sw: 4 })}
          <rect x={x - 20} y={-440} width={40} height={36} rx={4} fill={pick(i, ["#9E3A3A", "#F2C94C", "#6E4524", "#E8604A", "#7FB069"])} />
          <rect x={x - 26} y={-480} width={52} height={14} rx={4} fill={RED} stroke={INK} strokeWidth={3} /></g>; })}
      </g>
    ),
    f: (_t, v) => (
      <g>
        {Box(-340, -200, 680, 200, WOOD, { rx: 4, grain: "h" })}
        {rep(range(3), (i) => L2(`M ${-340 + (i + 1) * 170} -196 L ${-340 + (i + 1) * 170} -4`, WOOD_D, 4))}
        {Box(-356, -216, 712, 20, WOOD_D, { rx: 4, sw: 5 })}
        {rep([[-260, "#C9874A"], [-140, "#F2E2B0"], [-20, "#E8604A"], [100, "#9E3A3A"]] as const, ([x, fill], i) => <g>
          {Shape(`M ${x - 46} -216 Q ${x - 52} -260 ${x - 44} -280 L ${x + 44} -280 Q ${x + 52} -260 ${x + 46} -216 Z`, "#EFE6D2", { sw: 5 })}
          <ellipse cx={x} cy={-282} rx={44} ry={12} fill={fill} {...s} strokeWidth={4} />
          {rep(range(5), (k) => <circle cx={x - 26 + k * 13} cy={-286 + (k % 2) * 5} r={4} fill={dk(fill, 0.25)} />)}
          {Box(x - 46, -280, 92, 14, "#E6DABE", { rx: 6, sw: 4 })}
          {i === 1 && <g transform={`rotate(-20 ${x} -300)`}>{Shape(`M ${x - 20} -300 Q ${x - 20} -282 ${x} -282 Q ${x + 20} -282 ${x + 20} -300 Z`, METAL, { sw: 3 })}</g>}</g>)}
        {Basket(170, 320, -270, -216, BAMBOO)}
        {rep(range(8), (k) => <path d={`M ${190 + k * 15} ${-276 - (k % 2) * 6} q 5 -6 10 0`} stroke={pick(v, ["#E8604A", "#F2C94C"])} strokeWidth={6} strokeLinecap="round" fill="none" />)}
      </g>
    ) },
  "cotton-candy-cart": { d: "cotton-candy cart with a spinning drum and puffy bags of pink and blue candy floss bobbing on a pole (xe kẹo bông gòn)", r: "",
    g: { w: 300, h: 560 },
    b: (t) => (
      <g>
        {CartWheel(-90, 34)}{CartWheel(90, 34)}
        {Rod(110, -180, 110, -520, METAL_D, 10)}
        {rep([[-30, -470, PINK], [30, -490, "#9FD6F0"], [-10, -420, "#FAF7F0"], [44, -432, PINK], [-44, -520, "#9FD6F0"]] as const, ([dx, y, c], i) => {
          const bob = Math.sin(t * 2 + i * 1.3) * 6;
          return <g transform={`translate(0 ${bob})`}>
            <path d={`M 110 ${y + 30} L ${110 + dx} ${y + 30}`} stroke={INK} strokeWidth={3} />
            <path d={`M ${110 + dx - 6} ${y + 34} Q ${110 + dx - 34} ${y + 20} ${110 + dx - 30} ${y - 10} Q ${110 + dx - 32} ${y - 34} ${110 + dx - 12} ${y - 32} Q ${110 + dx} ${y - 44} ${110 + dx + 12} ${y - 32} Q ${110 + dx + 32} ${y - 34} ${110 + dx + 30} ${y - 10} Q ${110 + dx + 34} ${y + 20} ${110 + dx + 6} ${y + 34} Z`} fill={c} {...s} strokeWidth={4} />
            <path d={`M ${110 + dx - 18} ${y - 4} q 8 -10 16 0 q 8 -10 16 0`} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.7} />
            <path d={`M ${110 + dx - 22} ${y - 20} L ${110 + dx - 20} ${y + 14}`} stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.6} />
            <path d={`M ${110 + dx - 8} ${y + 30} L ${110 + dx + 8} ${y + 38} M ${110 + dx + 8} ${y + 30} L ${110 + dx - 8} ${y + 38}`} stroke={YELLOW} strokeWidth={4} /></g>;
        })}
        {Box(-140, -200, 280, 140, "#F07A8C", { rx: 12 })}
        {rep(range(5), (i) => <rect x={-116 + i * 50} y={-190} width={22} height={120} fill={WHITE} opacity={0.55} />)}
        <rect x={-140} y={-200} width={280} height={140} rx={12} fill="none" {...s} />
        {Box(-150, -214, 300, 18, WHITE, { rx: 6, sw: 5 })}
        <path d="M -90 -214 L -90 -280 Q -20 -300 50 -280 L 50 -214 Z" fill="#E6F2F6" opacity={0.6} />
        <ellipse cx={-20} cy={-250} rx={46 + 3 * Math.sin(t * 6)} ry={24} fill="#FFC2D4" stroke={INK} strokeWidth={3} opacity={0.9} />
        <path d="M -90 -214 L -90 -280 Q -20 -300 50 -280 L 50 -214" fill="none" {...s} strokeWidth={5} />
        <g transform={`rotate(${(t * 300) % 360} -20 -232)`}><path d="M -40 -232 L 0 -232" stroke={METAL_D} strokeWidth={5} /></g>
      </g>
    ) },
};
