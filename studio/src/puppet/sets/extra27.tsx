/** batch 27 (2026-12-13): modern Vietnamese homes in detail — the rented room (phòng trọ: loft bed with a ladder, tri-fold
 *  foam mattress, zip-up fabric wardrobe, mini fridge with the rice cooker on top, induction-hob corner, gas bottle and
 *  rice sack, plastic drawer tower, floor mosquito net), the apartment block (corridor doors, mailbox wall, stairwell
 *  electric meters, caged balcony, pulley drying rack, outdoor aircon unit), the rooftop (solar water heater, clotheslines,
 *  styrofoam vegetable garden), the tube house (motorbikes in the hall, steep stairs, accordion iron gate, scooter parked in
 *  the living room), bathrooms (squat toilet, water drum with scoop, wall heater shower, basin with mirror cabinet, top-load
 *  washer, corner shelf), dorms (iron bunk row, wash trough) and kids' / teen rooms (plush pile, ergonomic study desk,
 *  poster collage with fairy lights, gaming chair, backpack hooks, lap desk with laptop). Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, type PropDef, PAPER, PINK, RED, RED_D, STONE, STRAW, Steam, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, dk, hash, lt, pick } from "./mat";

const FONT = "Helvetica, Arial, sans-serif";
const CLOTHES = ["#E8893A", "#3D6B8F", "#F4F1EA", "#C8352E", "#7C9A6A", "#F07A8C", "#D9B45A", "#6C5B9E"] as const;
const IRONC = "#4A5564", TILE = "#DCEAEF", WALL = "#E9E1CF";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (cable, rope, hose, thin bar): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Txt = (x: number, y: number, txt: string, size: number, fill = INK, weight = 800, anchor: "middle" | "start" | "end" = "middle") =>
  <text x={x} y={y} textAnchor={anchor} fontFamily={FONT} fontWeight={weight} fontSize={size} fill={fill}>{txt}</text>;
/** a T-shirt hanging from (x, y) (neck), width w, swinging by a degrees; hanger = draw a wire hanger above it */
const Shirt = (x: number, y: number, w: number, c: string, a = 0, hanger = false) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    {hanger && <path d={`M ${-0.52 * w} ${0.14 * w} L 0 -6 L ${0.52 * w} ${0.14 * w} M 0 -6 L 0 -16 q 0 -12 10 -12`} fill="none" stroke={METAL_D} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />}
    <path d={`M ${-0.18 * w} 0 L ${-0.5 * w} ${0.12 * w} L ${-0.64 * w} ${0.42 * w} L ${-0.42 * w} ${0.52 * w} L ${-0.38 * w} ${0.38 * w} L ${-0.38 * w} ${1.1 * w} L ${0.38 * w} ${1.1 * w} L ${0.38 * w} ${0.38 * w} L ${0.42 * w} ${0.52 * w} L ${0.64 * w} ${0.42 * w} L ${0.5 * w} ${0.12 * w} L ${0.18 * w} 0 Q 0 ${0.16 * w} ${-0.18 * w} 0 Z`} fill={c} {...s} strokeWidth={4.5} />
    <path d={`M ${-0.26 * w} ${0.3 * w} L ${-0.26 * w} ${0.95 * w}`} stroke={lt(c, 0.45)} strokeWidth={4} strokeLinecap="round" />
  </g>
);
/** trousers pegged by the waist at (x, y), waist width w */
const Pants = (x: number, y: number, w: number, c: string, a = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M ${-0.5 * w} 0 L ${0.5 * w} 0 L ${0.56 * w} ${1.7 * w} L ${0.08 * w} ${1.7 * w} L 0 ${0.4 * w} L ${-0.08 * w} ${1.7 * w} L ${-0.56 * w} ${1.7 * w} Z`} fill={c} {...s} strokeWidth={4.5} />
    <path d={`M ${-0.5 * w} ${0.12 * w} L ${0.5 * w} ${0.12 * w}`} stroke={dk(c, 0.3)} strokeWidth={4} />
  </g>
);
/** a towel folded over a line at (x, y) */
const Towel = (x: number, y: number, w: number, h: number, c: string, a = 0) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    {Box(-w / 2, 0, w, h, c, { rx: 6, sw: 4.5 })}
    {rep([0.72, 0.82], (u) => <path d={`M ${-w / 2 + 6} ${h * u} L ${w / 2 - 6} ${h * u}`} stroke={dk(c, 0.25)} strokeWidth={4} />)}
  </g>
);
const Peg = (x: number, y: number, c = "#F0B429") => <rect x={x - 6} y={y - 14} width={12} height={26} rx={3} fill={c} stroke={INK} strokeWidth={3} />;
/** a leaf blade from (x, y), length len, pointing at angle a (degrees, 0 = up, + = right) */
const Leaf = (x: number, y: number, len: number, a: number, c = LEAF, wd = 0.32) => (
  <g transform={`translate(${x} ${y}) rotate(${a})`}>
    <path d={`M 0 0 Q ${len * wd} ${-len * 0.5} 0 ${-len} Q ${-len * wd} ${-len * 0.5} 0 0 Z`} fill={c} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d={`M 0 -4 L 0 ${-len * 0.8}`} stroke={dk(c, 0.3)} strokeWidth={2.5} strokeLinecap="round" />
  </g>
);
/** a flower pot standing at (x, y): top width w, height h */
const Pot = (x: number, y: number, w: number, h: number, c = "#B5643C") => (
  <g>{Shape(`M ${x - w / 2} ${y - h} L ${x + w / 2} ${y - h} L ${x + w * 0.36} ${y} L ${x - w * 0.36} ${y} Z`, c)}
    {Box(x - w / 2 - 6, y - h - 14, w + 12, 18, lt(c, 0.12), { rx: 5, sw: 4.5 })}</g>
);
/** a side-view scooter (xe tay ga) standing at (x, y), facing right (dir 1) or left (−1), scale k */
const Scooter = (x: number, y: number, k: number, c: string, dir = 1) => (
  <g transform={`translate(${x} ${y}) scale(${dir * k} ${k})`}>
    {Rod(-150, -46, -270, -66, METAL_D, 12)}
    <circle cx={-190} cy={-58} r={58} fill={DARK} {...s} /><circle cx={-190} cy={-58} r={26} fill={METAL} {...s} strokeWidth={5} />
    <circle cx={200} cy={-58} r={58} fill={DARK} {...s} /><circle cx={200} cy={-58} r={26} fill={METAL} {...s} strokeWidth={5} />
    {Rod(168, -130, 200, -58, METAL_D, 12)}
    {Box(-70, -118, 210, 22, DARK, { rx: 6, sw: 5 })}
    {Shape("M -272 -124 Q -282 -206 -182 -220 L 30 -220 Q 62 -218 56 -188 L 36 -110 L -110 -110 Q -128 -150 -190 -150 Q -244 -150 -252 -112 Z", c, { hi: "M -250 -180 Q -230 -206 -170 -208" })}
    <path d="M -230 -150 L -40 -150" stroke={lt(c, 0.5)} strokeWidth={6} strokeLinecap="round" />
    {Shape("M -258 -220 Q -250 -262 -170 -262 L 14 -256 Q 46 -252 40 -220 Z", "#2B2A30")}
    {Shape("M 108 -104 L 146 -114 Q 190 -240 170 -320 L 136 -330 Q 128 -214 96 -110 Z", c)}
    {Shape("M 136 -84 Q 200 -150 266 -84 L 254 -76 Q 200 -128 150 -76 Z", c, { sw: 5 })}
    {Rod(152, -326, 160, -356, METAL_D, 10)}{Rod(124, -358, 196, -358, "#2B2A30", 12)}
    {Rod(140, -360, 128, -398, METAL_D, 5)}<ellipse cx={126} cy={-408} rx={16} ry={11} fill={METAL} {...s} strokeWidth={4} />
    <ellipse cx={186} cy={-292} rx={14} ry={20} fill="#FFF3C4" {...s} strokeWidth={4} />
    <rect x={-282} y={-178} width={16} height={22} rx={4} fill={RED} stroke={INK} strokeWidth={3.5} />
  </g>
);

export const EXTRA27: Record<string, PropDef> = {
  "tro-loft-bed-ladder": { d: "rental-room loft bed (gác lửng phòng trọ): a mattress up on an iron platform with a rail, a ladder at one end, cardboard boxes and hanging clothes underneath (lie on the loft)", r: "seat pillow_left blocking",
    g: { w: 760, h: 820, seat: 650 },
    b: (t, v) => {
      const fr = pick(v, [IRONC, WOOD, "#2F6F7A"]), sheet = pick(v, ["#8FB4D9", "#F07A8C", "#9CCB8A"], 1);
      return (
        <g>
          {Rod(-330, -500, 120, -500, METAL, 8)}
          {rep([-280, -190, -100, -10, 80], (x, i) => Shirt(x, -500, 72, CLOTHES[(i * 3 + (v ?? 0)) % CLOTHES.length]!, sway(t, 2, i), true))}
          {Box(-340, -150, 180, 150, "#C9A06A", { sw: 6 })}{Box(-322, -262, 150, 112, "#B88A55", { sw: 6 })}
          <path d="M -340 -96 L -160 -96 M -322 -220 L -172 -220" stroke={dk("#C9A06A", 0.3)} strokeWidth={5} />
          {Shape("M -130 -70 L 30 -70 L 14 0 L -114 0 Z", "#2F7FD0")}<ellipse cx={-50} cy={-70} rx={80} ry={12} fill="#2566A8" {...s} strokeWidth={5} />
          {Rod(-350, -780, -350, 0, fr, 16)}{Rod(350, -780, 350, 0, fr, 16)}
          {Rod(-350, -760, 120, -760, fr, 10)}{Rod(-120, -760, -120, -620, fr, 8)}{Rod(120, -760, 120, -620, fr, 8)}
          {Box(-372, -620, 744, 40, fr, { sw: 6 })}
          {Box(-352, -672, 704, 52, sheet, { rx: 16 })}
          {rep([-260, -120, 20, 160], (x) => <circle cx={x} cy={-646} r={8} fill={lt(sheet, 0.5)} />)}
          {Box(-338, -712, 140, 48, WHITE, { rx: 22, sw: 5 })}
          {Box(120, -700, 200, 32, pick(v, ["#E8893A", "#6C5B9E", "#3D6B8F"], 2), { rx: 10, sw: 5 })}
          {Rod(196, 0, 234, -620, fr, 10)}{Rod(296, 0, 334, -620, fr, 10)}
          {rep(range(6), (i) => { const u = (i + 0.6) / 6.4; return Rod(196 + 38 * u, -620 * u, 296 + 38 * u, -620 * u, fr, 7); })}
        </g>
      );
    } },
  "trifold-foam-mattress": { d: "thin tri-fold foam mattress laid on the floor of a rented room, a pillow and a folded blanket (đệm gấp ba, nằm đất)", r: "seat pillow_left",
    g: { w: 660, h: 130, seat: 80 },
    b: (_t, v) => {
      const c = pick(v, ["#8FB4D9", "#E7A3B4", "#A8CF8E"]), bl = pick(v, ["#E8893A", "#3D6B8F", "#D9B45A"], 3);
      return (
        <g>
          {Box(-320, -80, 640, 80, c, { rx: 18 })}
          {rep([-107, 107], (x) => <path d={`M ${x} -78 L ${x} -2`} stroke={INK} strokeWidth={4} />)}
          {rep(range(9), (i) => <circle cx={-280 + i * 70} cy={-40 + (i % 2) * 14} r={7} fill={lt(c, 0.55)} />)}
          {Box(-306, -124, 146, 52, WHITE, { rx: 24, sw: 5 })}
          {Stitch("M -296 -98 L -170 -98", "#9AA0A6")}
          {Box(150, -112, 156, 36, bl, { rx: 12, sw: 5 })}{Box(160, -140, 136, 30, lt(bl, 0.2), { rx: 10, sw: 5 })}
        </g>
      );
    } },
  "zip-cover-wardrobe": { d: "cheap fabric wardrobe on a steel tube frame (tủ vải khung sắt), front flap rolled up to show hanging clothes and folded stacks", r: "",
    g: { w: 340, h: 590 },
    b: (_t, v) => {
      const c = pick(v, ["#D9C7A6", "#3D5A80", "#E7A3B4"]), dot = lt(c, 0.45);
      return (
        <g>
          {Rod(-140, -40, -140, 0, METAL_D, 10)}{Rod(140, -40, 140, 0, METAL_D, 10)}
          {Shape("M -152 -560 L 152 -560 L 158 -30 L -158 -30 Z", c)}
          {rep(range(5), (r) => rep(range(2), (k) => <circle cx={k ? 138 : -138} cy={-520 + r * 100} r={6} fill={dot} />))}
          {Box(-122, -510, 244, 460, dk(c, 0.55), { flat: true, sw: 5 })}
          {Rod(-110, -490, 110, -490, METAL, 6)}
          {rep([-80, -20, 40, 90], (x, i) => Shirt(x, -490, 58, CLOTHES[(i * 2 + 1) % CLOTHES.length]!, 0, true))}
          {Box(-118, -210, 236, 12, METAL, { sw: 4 })}
          {rep([[-100, "#3D6B8F"], [-100, "#F4F1EA"], [0, "#C8352E"], [0, "#7C9A6A"], [0, "#D9B45A"]] as const, ([x, col], i) => Box(x, -230 - (x ? (i) * 26 : (i - 2) * 26), 90, 24, col, { rx: 5, sw: 4 }))}
          {Box(-110, -110, 100, 60, "#C9A06A", { sw: 4 })}{Box(10, -96, 90, 46, WHITE, { sw: 4 })}
          {Box(-126, -560, 252, 40, lt(c, 0.12), { rx: 20 })}
          {rep([-60, 60], (x) => Box(x - 9, -560, 18, 60, dk(c, 0.2), { rx: 4, sw: 4 }))}
          {Stitch("M -130 -516 L -130 -40 L 130 -40 L 130 -516", DARK, 4)}
          {Rod(-152, -566, 152, -566, METAL, 8)}
        </g>
      );
    } },
  "mini-fridge-rice-cooker": { d: "mini fridge in a rented room with an electric rice cooker and a kettle on top, magnets and a note on the door (tủ lạnh mini, nồi cơm điện)", r: "beside",
    g: { w: 320, h: 470 },
    b: (t, v, night) => {
      const c = pick(v, ["#E9ECEF", "#C8352E", "#5A6B7A"]);
      return (
        <g>
          {rep([-110, 90], (x) => <rect x={x} y={-12} width={20} height={12} fill={DARK} stroke={INK} strokeWidth={3} />)}
          {Box(-130, -300, 260, 290, c, { rx: 16 })}
          {Rod(100, -270, 100, -170, METAL_D, 8)}
          <path d="M -130 -232 L 74 -232" stroke={dk(c, 0.3)} strokeWidth={4} />
          {Box(-90, -200, 70, 84, PAPER, { sw: 4 })}{rep([-182, -164, -146], (y) => <path d={`M -80 ${y} L -32 ${y}`} stroke={METAL_D} strokeWidth={3} />)}
          <circle cx={-56} cy={-202} r={9} fill={RED} stroke={INK} strokeWidth={3} />
          <path d="M 10 -150 l 14 -24 l 14 24 z" fill={YELLOW} stroke={INK} strokeWidth={3} /><circle cx={40} cy={-110} r={11} fill="#5FA34A" stroke={INK} strokeWidth={3} />
          <circle cx={-100} cy={-258} r={6} fill={night ? "#5FD0FF" : "#3D6B8F"} />{night && Glow(-100, -258, 26, "#5FD0FF", 1)}
          {Shape("M -118 -300 L -118 -378 Q -118 -414 -42 -418 Q 34 -414 34 -378 L 34 -300 Z", WHITE)}
          <path d="M -118 -334 L 34 -334" stroke={PINK} strokeWidth={8} />
          {rep([-90, -60, -30, 0], (x) => <circle cx={x} cy={-334} r={5} fill={WHITE} />)}
          {Shape("M -110 -384 Q -42 -440 26 -384 Z", lt(METAL, 0.3), { sw: 5 })}
          {Rod(-70, -432, -14, -432, DARK, 8)}
          <circle cx={-42} cy={-316} r={6} fill={night ? "#FF8A3A" : "#E86A2A"} stroke={INK} strokeWidth={2.5} />{night && Glow(-42, -316, 22, "#FF8A3A", 1)}
          {Steam(t, -42, -440, 0.5)}
          {Shape("M 50 -300 L 56 -386 Q 84 -400 112 -386 L 118 -300 Z", METAL)}
          <path d="M 56 -372 L 36 -392 L 34 -380" fill="none" {...s} strokeWidth={5} />
          <path d="M 116 -380 Q 140 -360 116 -320" fill="none" stroke={DARK} strokeWidth={10} strokeLinecap="round" />
          {Glint(64, -340, 0.6)}
        </g>
      );
    } },
  "induction-hob-corner": { d: "rented-room cooking corner: a portable induction hob with a steaming pot on a low cabinet, fish sauce and oil bottles, a chopstick holder (bếp từ góc phòng trọ)", r: "beside",
    g: { w: 500, h: 470 },
    b: (t, v, night) => {
      const c = pick(v, [WOOD_L, WHITE, "#9FC0D8"]);
      return (
        <g>
          {Box(-240, -230, 480, 230, c, { grain: c === WOOD_L ? "h" : undefined })}
          <path d="M 0 -226 L 0 -6" stroke={INK} strokeWidth={4} />
          {rep([-22, 22], (x) => <circle cx={x} cy={-120} r={7} fill={METAL_D} stroke={INK} strokeWidth={3} />)}
          {Box(-180, -262, 230, 32, "#22252B", { rx: 8, sw: 5 })}
          {rep([-40, -10, 20], (x, i) => <rect x={x} y={-250} width={16} height={8} rx={2} fill={i === 0 ? "#FF5A3A" : "#7BD88F"} />)}
          {night && Glow(-110, -262, 60, "#FF6A3A", 0.8)}
          {Shape("M -168 -262 L -158 -352 L -52 -352 L -42 -262 Z", METAL, { hi: "M -150 -340 L -144 -280" })}
          {rep([-1, 1], (d) => Rod(-105 + d * 70, -332, -105 + d * 82, -332, DARK, 8))}
          <ellipse cx={-105} cy={-354} rx={58} ry={10} fill={lt(METAL, 0.2)} {...s} strokeWidth={5} />
          <circle cx={-105} cy={-366} r={8} fill={DARK} />
          {Steam(t, -105, -376, 0.7)}
          {Shape("M 74 -230 L 74 -330 Q 74 -350 90 -360 L 90 -384 L 108 -384 L 108 -360 Q 124 -350 124 -330 L 124 -230 Z", "#8A4A1E")}
          {Box(78, -320, 42, 40, CREAM, { sw: 3 })}
          {Shape("M 140 -230 L 140 -320 Q 140 -336 154 -342 L 154 -362 L 170 -362 L 170 -342 Q 184 -336 184 -320 L 184 -230 Z", "#F0C23A")}
          {rep([0, 1, 2, 3], (i) => Rod(212 + i * 6 - 9, -300, 206 + i * 10 - 15, -350, WOOD_D, 3))}
          {Box(192, -300, 34, 70, "#5E7FA8", { rx: 6, sw: 4 })}
        </g>
      );
    } },
  "pulley-drying-rack": { d: "ceiling-hung pulley clothes-drying rack on an apartment balcony (giàn phơi thông minh), two stainless bars full of shirts on hangers swaying", r: "noblock",
    g: { w: 780, h: 840 },
    b: (t, v) => (
      <g>
        {Box(-380, -840, 760, 22, "#D8D8D8", { rx: 6, sw: 5 })}
        {rep([-300, 300], (x) => <g>{Box(x - 24, -822, 48, 22, METAL_D, { rx: 6, sw: 4 })}
          <path d={`M ${x - 10} -800 L ${x - 10} -610 M ${x + 10} -800 L ${x + 10} -570`} stroke={METAL_D} strokeWidth={4} />
          {Box(x - 22, -620, 44, 70, "#8E959C", { rx: 8, sw: 4 })}</g>)}
        {Rod(-370, -600, 370, -600, METAL, 10)}{Rod(-370, -566, 370, -566, METAL, 10)}
        {rep([-320, -200, -80, 40, 160, 290], (x, i) => i % 2
          ? Shirt(x, -566, 96, CLOTHES[(i + (v ?? 0) * 2) % CLOTHES.length]!, sway(t, 2.5, i), true)
          : Shirt(x, -600, 90, CLOTHES[(i * 3 + (v ?? 0)) % CLOTHES.length]!, sway(t, 2.5, i), true))}
        <g transform={`rotate(${sway(t, 1.5, 4)} 230 -566)`}>{Towel(230, -566, 70, 150, "#9ED0EC")}</g>
      </g>
    ) },
  "caged-balcony-plants": { d: "apartment balcony enclosed by an iron cage grille (ban công chuồng cọp) with potted plants on the parapet: pink bougainvillea, a pothos and an aloe", r: "blocking",
    g: { w: 920, h: 840 },
    b: (t, v) => {
      const ir = pick(v, ["#3A3D48", "#2F6F7A", "#E9E6DE"]), wl = pick(v, ["#E8D9B0", "#CFE0D8", "#F0D2C2"], 1);
      const bars = range(15).map((i) => -420 + i * 60);
      return (
        <g>
          {Box(-450, -300, 900, 300, wl)}
          {Box(-462, -322, 924, 26, lt(wl, 0.2), { rx: 4, sw: 6 })}
          {Pot(-300, -322, 110, 90, "#B5643C")}
          {rep(range(9), (i) => Leaf(-300 + (i - 4) * 14, -414, 70 + (i % 3) * 20, (i - 4) * 18, LEAF_D))}
          {rep([[-330, -520, 34], [-280, -560, 30], [-240, -500, 32], [-360, -470, 28], [-200, -540, 26], [-310, -460, 26]] as const, ([x, y, r], i) =>
            <circle cx={x + sway(t, 2, i)} cy={y} r={r} fill={i % 2 ? "#E0457B" : "#F06A9A"} stroke={INK} strokeWidth={4} />)}
          {Pot(20, -322, 100, 80, "#E9E6DE")}
          {rep(range(7), (i) => Leaf(20 + (i - 3) * 10, -404, 60, (i - 3) * 28, i % 2 ? LEAF : LEAF_L, 0.6))}
          {Pot(280, -322, 90, 70, "#3D6B8F")}
          {rep(range(6), (i) => Leaf(280 + (i - 2.5) * 8, -392, 90 + (i % 2) * 20, (i - 2.5) * 14, "#7CA65A", 0.18))}
          <g transform={`rotate(${sway(t, 1.5)} -120 -800)`}>
            <path d="M -150 -680 L -120 -800 L -90 -680" fill="none" stroke={DARK} strokeWidth={3} />
            {Shape("M -160 -690 L -80 -690 Q -84 -646 -120 -644 Q -156 -646 -160 -690 Z", "#C9A06A", { sw: 5 })}
            {rep([-150, -130, -100], (x, i) => <path d={`M ${x} -660 q ${-10 + i * 6} 60 ${4 - i * 2} ${110 + i * 30}`} fill="none" stroke={LEAF_D} strokeWidth={6} strokeLinecap="round" />)}
            {rep([[-158, -600], [-128, -560], [-96, -580], [-146, -540]] as const, ([x, y], i) => Leaf(x, y, 28, i % 2 ? 40 : -40, LEAF_L, 0.5))}
          </g>
          {rep(bars, (x) => Stroke(`M ${x} -322 L ${x} -810`, ir, 6, 5))}
          {rep(bars.slice(0, -1), (x) => <circle cx={x + 30} cy={-590} r={22} fill="none" stroke={INK} strokeWidth={10} />)}
          {rep(bars.slice(0, -1), (x) => <circle cx={x + 30} cy={-590} r={22} fill="none" stroke={ir} strokeWidth={5} />)}
          {Rod(-440, -560, 440, -560, ir, 8)}{Rod(-440, -620, 440, -620, ir, 8)}
          {Rod(-440, -820, 440, -820, ir, 12)}{Rod(-440, -322, -440, -820, ir, 12)}{Rod(440, -322, 440, -820, ir, 12)}
        </g>
      );
    } },
  "rooftop-solar-water-heater": { d: "rooftop solar water heater (máy nước nóng năng lượng mặt trời): a row of black vacuum tubes under a stainless tank on an angle-iron frame, sun glinting", r: "",
    g: { w: 720, h: 580 },
    b: (t) => {
      const gx = -300 + ((t * 140) % 600);
      return (
        <g>
          {Rod(-300, -430, -320, 0, METAL_D, 12)}{Rod(300, -430, 320, 0, METAL_D, 12)}
          {Rod(-200, -200, -220, 0, METAL_D, 10)}{Rod(200, -200, 220, 0, METAL_D, 10)}
          {Rod(-320, -200, 320, -200, METAL_D, 8)}
          {rep(range(13), (i) => { const x = -300 + i * 50; return <g>
            <rect x={x - 16} y={-450} width={32} height={350} rx={16} fill="#2B3442" stroke={INK} strokeWidth={5} />
            <path d={`M ${x - 6} -430 L ${x - 6} -130`} stroke="#6E8199" strokeWidth={5} strokeLinecap="round" /></g>; })}
          {Box(-334, -112, 668, 24, METAL, { rx: 6, sw: 5 })}
          {Box(-344, -560, 688, 118, "#D9DEE3", { rx: 56 })}
          {rep([-180, 0, 180], (x) => <path d={`M ${x} -556 L ${x} -446`} stroke={METAL_D} strokeWidth={4} />)}
          <ellipse cx={-320} cy={-501} rx={22} ry={56} fill={METAL} {...s} strokeWidth={5} />
          {Glint(gx, -520, 0.9)}
          {Stroke("M 330 -470 Q 360 -470 360 -420 L 360 -10", METAL_D, 8, 6)}
        </g>
      );
    } },
  "rooftop-clothesline-frame": { d: "flat-roof clothesline: two iron T-poles with lines of shirts, trousers, a towel and socks pegged out, flapping in the wind, a laundry basin below (dây phơi sân thượng)", r: "",
    g: { w: 880, h: 640 },
    b: (t, v) => {
      const yl = (x: number, y0: number) => { const u = (x + 410) / 820; return y0 + 60 * u * (1 - u); };
      const top: [number, string, string][] = [[-320, "shirt", CLOTHES[(v ?? 0) % 8]!], [-190, "pants", "#3D5A80"], [-60, "shirt", CLOTHES[(3 + (v ?? 0)) % 8]!], [80, "towel", "#F07A8C"], [220, "shirt", CLOTHES[(5 + (v ?? 0)) % 8]!], [330, "pants", "#7A6A58"]];
      return (
        <g>
          {rep([-410, 410], (x) => <g>{Box(x - 34, -30, 68, 30, STONE, { sw: 5 })}{Rod(x, -600, x, -24, "#7A8A99", 14)}{Rod(x - 50, -600, x + 50, -600, "#7A8A99", 10)}</g>)}
          <path d="M -410 -590 Q 0 -530 410 -590" fill="none" stroke={INK} strokeWidth={4} />
          <path d="M -410 -440 Q 0 -380 410 -440" fill="none" stroke={INK} strokeWidth={4} />
          {rep(top, ([x, kind, col], i) => { const y = yl(x, -590), a = sway(t, 4, i);
            return <g>{kind === "shirt" ? Shirt(x, y, 88, col, a) : kind === "pants" ? Pants(x, y, 64, col, a) : Towel(x, y, 90, 130, col, a)}{Peg(x - 22, y)}{Peg(x + 22, y, "#2F7FD0")}</g>; })}
          {rep([-300, -240, -170, 160, 240, 300], (x, i) => { const y = yl(x, -440); return <g>
            <g transform={`rotate(${sway(t, 6, i + 2)} ${x} ${y})`}><path d={`M ${x - 12} ${y} L ${x + 12} ${y} L ${x + 12} ${y + 50} L ${x + 30} ${y + 60} L ${x + 26} ${y + 76} L ${x - 12} ${y + 64} Z`} fill={CLOTHES[(i + 4) % 8]!} {...s} strokeWidth={4} /></g>{Peg(x, y)}</g>; })}
          {Shape("M -330 -80 L -170 -80 L -186 0 L -314 0 Z", "#D23A3A")}<ellipse cx={-250} cy={-80} rx={80} ry={12} fill="#A82A2A" {...s} strokeWidth={5} />
          {rep([-280, -240, -205], (x, i) => <path d={`M ${x} -84 q 10 -26 26 -14`} fill="none" stroke={CLOTHES[(i + 1) % 8]!} strokeWidth={10} strokeLinecap="round" />)}
        </g>
      );
    } },
  "alley-house-motorbike-hall": { d: "ground floor of a narrow tube house used as the garage: two scooters parked nose to tail by the steep stairs, a helmet on the mirror (xe máy dựng trong nhà ống)", r: "blocking",
    g: { w: 1000, h: 820 },
    b: (_t, v, night) => {
      const wl = pick(v, [WALL, "#DCE6D8", "#EAD8C8"]);
      const st = range(9).map((i) => [120 + i * 42, -(i + 1) * 60] as const);
      return (
        <g>
          {Box(-500, -820, 1000, 820, wl, { flat: true })}
          {Box(-500, -200, 1000, 200, "#C9D6DA", { flat: true })}
          {rep(range(10), (i) => <path d={`M ${-500 + i * 100} -200 L ${-500 + i * 100} 0`} stroke={dk("#C9D6DA", 0.2)} strokeWidth={3} />)}
          <path d="M -500 -100 L 500 -100" stroke={dk("#C9D6DA", 0.2)} strokeWidth={3} />
          {night && Glow(-100, -770, 200, "#FFE29A", 1)}
          <path d="M -100 -820 L -100 -780" stroke={INK} strokeWidth={4} /><circle cx={-100} cy={-766} r={16} fill={night ? "#FFF3B0" : "#F4F1EA"} stroke={INK} strokeWidth={4} />
          {Shape(`M 100 0 ${st.map(([x, y]) => `L ${x - 20} ${y + 60} L ${x - 20} ${y} L ${x + 22} ${y}`).join(" ")} L 500 ${st[8]![1]} L 500 0 Z`, "#B8B2A6")}
          {rep(st, ([x, y]) => Box(x - 26, y - 4, 52, 14, "#6E6A72", { rx: 3, sw: 4 }))}
          {rep(st.filter((_, i) => i % 2 === 0), ([x, y]) => Rod(x, y - 4, x, y - 270, "#3A3D48", 6))}
          {Rod(st[0]![0], st[0]![1] - 270, st[8]![0], st[8]![1] - 270, WOOD_D, 12)}
          {Scooter(10, 0, 0.86, pick(v, ["#5A6B7A", "#F4F1EA", "#8E1E1E"], 2), 1)}
          {Scooter(-220, 0, 0.96, pick(v, ["#C8352E", "#2F6FBF", "#3A3D48"], 3), 1)}
          <g transform="translate(-220 0) scale(0.96)"><path d="M 104 -410 Q 104 -460 140 -460 Q 176 -460 176 -410 Z" fill={pick(v, [YELLOW, WHITE, "#2F7FD0"], 4)} {...s} strokeWidth={5} /></g>
        </g>
      );
    } },
  "apartment-corridor-doors": { d: "apartment block corridor: two flat doors with number plates and peepholes, a shoe rack and a doormat, a wall lamp and a fire extinguisher (hành lang chung cư)", r: "noblock",
    g: { w: 1000, h: 780 },
    b: (_t, v, night) => {
      const d1 = pick(v, ["#8A5A34", "#5A6B7A", "#A8462E"]), d2 = pick(v, ["#6E4524", "#7A8A99", "#4A6E9A"], 1);
      const Door = (x0: number, c: string, num: string) => (
        <g>
          {Box(x0 - 16, -668, 272, 668, "#C9C1AE", { sw: 6 })}
          {Box(x0, -652, 240, 652, c, { grain: "v" })}
          {rep([-620, -330], (y) => <rect x={x0 + 34} y={y} width={172} height={250} rx={6} fill="none" stroke={dk(c, 0.35)} strokeWidth={5} />)}
          {Box(x0 + 80, -600, 80, 30, GOLD, { rx: 4, sw: 3.5 })}{Txt(x0 + 120, -577, num, 22, INK)}
          <circle cx={x0 + 120} cy={-520} r={7} fill={METAL} stroke={INK} strokeWidth={3} />
          {Rod(x0 + 200, -330, x0 + 170, -330, METAL, 8)}<circle cx={x0 + 206} cy={-330} r={9} fill={METAL} stroke={INK} strokeWidth={3} />
        </g>
      );
      return (
        <g>
          {Box(-500, -780, 1000, 780, WALL, { flat: true })}
          {Box(-500, -36, 1000, 36, "#8F8A80", { flat: true })}
          {Door(-410, d1, "1203")}{Door(170, d2, "1204")}
          <g transform="rotate(45 -290 -440)">{Box(-326, -476, 72, 72, RED, { sw: 4 })}</g>{Txt(-290, -432, "PHÚC", 18, GOLD)}
          {Box(-120, -200, 110, 12, WOOD, { sw: 4 })}{Box(-120, -110, 110, 12, WOOD, { sw: 4 })}
          {Rod(-118, -200, -118, 0, WOOD_D, 6)}{Rod(-12, -200, -12, 0, WOOD_D, 6)}
          {rep([[-104, -200, "#2F7FD0"], [-58, -200, WHITE], [-104, -110, DARK], [-58, -110, PINK], [-90, 0, "#C8352E"]] as const, ([x, y, c]) =>
            <path d={`M ${x} ${y} L ${x} ${y - 22} Q ${x + 10} ${y - 34} ${x + 26} ${y - 24} L ${x + 40} ${y - 12} L ${x + 40} ${y} Z`} fill={c} {...s} strokeWidth={4} />)}
          {Box(180, -16, 220, 16, "#7A6A58", { rx: 4, sw: 4 })}
          {night && Glow(30, -590, 170, "#FFE29A", 1)}
          {Shape("M 6 -560 L 54 -560 L 64 -620 L -4 -620 Z", night ? "#FFF3B0" : "#F4EAD0", { sw: 5 })}{Rod(30, -560, 30, -540, METAL_D, 6)}
          {Box(14, -270, 44, 150, RED, { rx: 18, sw: 5 })}{Box(20, -296, 32, 26, DARK, { rx: 4, sw: 4 })}
          <path d="M 52 -282 Q 84 -260 66 -200" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />
          {Box(18, -220, 36, 34, WHITE, { sw: 3 })}
        </g>
      );
    } },
  "apartment-mailbox-wall": { d: "wall of numbered metal mailboxes in an apartment lobby, flyers sticking out of a few slots (hộp thư chung cư)", r: "noblock",
    g: { w: 540, h: 720 },
    b: (t, v) => {
      const c = pick(v, ["#9AA3AB", "#7FA3C4", "#C9B98E"]);
      return (
        <g>
          {Box(-270, -720, 540, 720, WALL, { flat: true })}
          {Box(-250, -690, 500, 50, "#3A3D48", { rx: 6, sw: 5 })}{Txt(0, -656, "HỘP THƯ", 30, WHITE)}
          {Box(-250, -640, 500, 400, dk(c, 0.15), { sw: 6 })}
          {rep(range(16), (i) => { const cx = -242 + (i % 4) * 121, cy = -632 + Math.floor(i / 4) * 97;
            return <g>{Box(cx + 4, cy + 4, 113, 89, c, { rx: 4, sw: 4 })}
              <rect x={cx + 24} y={cy + 20} width={72} height={10} rx={5} fill={INK} />
              {Txt(cx + 40, cy + 68, `${100 * (1 + Math.floor(i / 4)) + (i % 4) + 1}`, 20, INK, 700)}
              <circle cx={cx + 90} cy={cy + 62} r={6} fill={GOLD} stroke={INK} strokeWidth={2.5} /></g>; })}
          {rep([1, 6, 11], (i, k) => { const cx = -242 + (i % 4) * 121, cy = -632 + Math.floor(i / 4) * 97;
            return <g transform={`rotate(${-8 + k * 7 + sway(t, 1.5, k)} ${cx + 60} ${cy + 24})`}>{Box(cx + 32, cy - 16, 56, 44, k === 1 ? "#F2C94C" : WHITE, { sw: 3.5 })}</g>; })}
          {Box(-180, -200, 360, 24, WOOD, { rx: 4, sw: 5 })}
        </g>
      );
    } },
  "squat-toilet-flush": { d: "tiled bathroom with a ceramic squat toilet on a raised step, a high wall cistern with a pull chain and a small bucket with a scoop (bồn cầu xổm)", r: "beside",
    g: { w: 380, h: 680 },
    b: (t) => (
      <g>
        {Box(-190, -680, 380, 680, TILE, { flat: true })}
        {rep(range(3), (i) => <path d={`M ${-190 + (i + 1) * 95} -680 L ${-190 + (i + 1) * 95} -50`} stroke={dk(TILE, 0.15)} strokeWidth={3} />)}
        {rep(range(6), (i) => <path d={`M -190 ${-680 + (i + 1) * 95} L 190 ${-680 + (i + 1) * 95}`} stroke={dk(TILE, 0.15)} strokeWidth={3} />)}
        {Box(-170, -50, 300, 50, "#E6E2DA")}
        {Shape("M -170 -50 L 130 -50 L 110 -112 L -150 -112 Z", "#F2EFE8")}
        <ellipse cx={-20} cy={-82} rx={92} ry={22} fill={WHITE} {...s} strokeWidth={5} />
        <ellipse cx={-6} cy={-80} rx={52} ry={12} fill="#9AA6B0" stroke={INK} strokeWidth={4} />
        {rep([-1, 1], (d) => <g>{rep([0, 1, 2], (k) => <path d={`M ${-20 + d * 70 - 12} ${-96 + k * 9} L ${-20 + d * 70 + 12} ${-96 + k * 9}`} stroke={METAL_D} strokeWidth={3} />)}</g>)}
        {Box(-130, -620, 160, 84, WHITE, { rx: 8 })}
        {Rod(-50, -536, -50, -116, METAL, 10)}
        <g transform={`rotate(${sway(t, 3)} 14 -540)`}><path d="M 14 -540 L 14 -420" stroke={METAL_D} strokeWidth={4} strokeDasharray="6 4" /><ellipse cx={14} cy={-408} rx={9} ry={14} fill={WHITE} stroke={INK} strokeWidth={4} /></g>
        {Shape("M 104 -110 L 176 -110 L 168 -50 L 112 -50 Z", "#2F7FD0", { sw: 5 })}
        {Rod(150, -116, 182, -176, "#F0B429", 6)}<ellipse cx={140} cy={-112} rx={22} ry={8} fill="#F0B429" stroke={INK} strokeWidth={4} />
      </g>
    ) },
  "blue-water-drum-scoop": { d: "big blue plastic water drum for the bathroom (thùng phuy nhựa chứa nước) with a plastic scoop bobbing on the water", r: "beside",
    g: { w: 320, h: 380 },
    b: (t, v) => {
      const c = pick(v, ["#2F6FBF", "#2F8FA0", "#3A5FA8"]), sc = pick(v, ["#E8433A", "#F0B429", "#7BC043"], 1), bob = 3 * Math.sin(t * 2);
      return (
        <g>
          {Shape("M -122 -320 Q -136 -160 -122 -8 Q 0 4 122 -8 Q 136 -160 122 -320 Z", c, { hi: "M -100 -290 Q -110 -160 -100 -40" })}
          {rep([-110, -220], (y) => <path d={`M -128 ${y} Q 0 ${y + 18} 128 ${y}`} fill="none" stroke={dk(c, 0.3)} strokeWidth={6} />)}
          <ellipse cx={0} cy={-320} rx={122} ry={22} fill={dk(c, 0.2)} {...s} />
          <ellipse cx={0} cy={-318} rx={104} ry={15} fill="#9ED0EC" stroke={INK} strokeWidth={3} />
          <ellipse cx={-30} cy={-318} rx={26 + 8 * Math.sin(t * 2)} ry={5} fill="none" stroke={WHITE} strokeWidth={3} />
          <g transform={`translate(0 ${bob})`}>
            {Rod(68, -330, 160, -384, sc, 9)}
            <ellipse cx={40} cy={-326} rx={42} ry={13} fill={sc} {...s} strokeWidth={5} />
          </g>
        </g>
      );
    } },
  "wall-water-heater-shower": { d: "tiled bathroom wall with an electric storage water heater (bình nóng lạnh), mixer tap and a hand shower spraying water", r: "noblock",
    g: { w: 440, h: 780 },
    b: (t, v, night) => {
      const on = (v ?? 0) !== 1;
      return (
        <g>
          {Box(-220, -780, 440, 780, TILE, { flat: true })}
          {rep(range(3), (i) => <path d={`M ${-220 + (i + 1) * 110} -780 L ${-220 + (i + 1) * 110} 0`} stroke={dk(TILE, 0.15)} strokeWidth={3} />)}
          {rep(range(6), (i) => <path d={`M -220 ${-780 + (i + 1) * 110} L 220 ${-780 + (i + 1) * 110}`} stroke={dk(TILE, 0.15)} strokeWidth={3} />)}
          {Box(-160, -750, 320, 150, WHITE, { rx: 70 })}
          <path d="M -150 -640 L 150 -640" stroke="#3D6B8F" strokeWidth={6} />
          <circle cx={90} cy={-690} r={20} fill={lt(METAL, 0.2)} stroke={INK} strokeWidth={4} /><path d="M 90 -690 L 100 -704" stroke={RED} strokeWidth={4} strokeLinecap="round" />
          <circle cx={-90} cy={-690} r={7} fill={night ? "#FF5A3A" : RED_D} />{night && Glow(-90, -690, 24, "#FF5A3A", 1)}
          {Rod(-60, -600, -60, -440, METAL, 8)}{Rod(60, -600, 60, -440, METAL, 8)}
          {Box(-90, -450, 180, 36, METAL, { rx: 16, sw: 5 })}{Rod(0, -450, 34, -480, METAL_D, 8)}
          {Stroke("M -20 -420 Q -40 -250 120 -330 Q 170 -360 160 -560", METAL, 6, 5)}
          {Box(146, -580, 30, 30, METAL_D, { sw: 4 })}
          <g transform="rotate(-28 160 -590)"><path d="M 140 -590 L 180 -590 L 198 -640 L 122 -640 Z" fill={METAL} {...s} strokeWidth={5} /></g>
          {on && rep(range(6), (i) => <path d={`M ${120 + i * 9} ${-560 + ((t * 300 + i * 37) % 60)} l ${-18 - i * 4} 120`} stroke="#7FC0E0" strokeWidth={4} strokeLinecap="round" strokeDasharray="18 20" />)}
          <ellipse cx={0} cy={-14} rx={36} ry={8} fill={METAL_D} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "tiled-wash-basin-mirror": { d: "small bathroom wash basin on a pedestal under a mirror cabinet with a light bar, toothbrush cup and toothpaste on the ledge (lavabo, gương)", r: "beside",
    g: { w: 360, h: 740 },
    b: (t, _v, night) => (
      <g>
        {night && Glow(0, -700, 180, "#F4F8FF", 0.9)}
        {Box(-110, -716, 220, 22, night ? "#FFFDF2" : WHITE, { rx: 10, sw: 5 })}
        {Box(-150, -690, 300, 230, "#B9C2CB", { rx: 10 })}
        {Box(-136, -676, 130, 202, "#D7E9F2", { flat: true, sw: 4 })}{Box(6, -676, 130, 202, "#D7E9F2", { flat: true, sw: 4 })}
        {Glint(-110, -600, 1)}{Glint(30, -620, 0.8)}
        {Box(-140, -456, 280, 14, WHITE, { sw: 4 })}
        {Box(-110, -510, 36, 54, "#9ED0EC", { rx: 6, sw: 4 })}
        {rep([[-100, "#E8433A"], [-86, "#2F7FD0"]] as const, ([x, c], i) => Rod(x, -508, x - 6 + i * 12, -560, c, 5))}
        <path d="M 30 -470 L 90 -470 L 96 -460 L 30 -456 Z" fill={WHITE} {...s} strokeWidth={3.5} />
        {Shape("M -40 0 L -30 -232 L 30 -232 L 40 0 Z", WHITE)}
        {Shape("M -156 -282 L 156 -282 Q 146 -218 0 -208 Q -146 -218 -156 -282 Z", WHITE, { hi: "M -130 -270 Q -110 -232 -40 -224" })}
        {Box(-160, -294, 320, 16, lt(METAL, 0.3), { rx: 6, sw: 5 })}
        {Rod(0, -294, 0, -330, METAL, 9)}{Rod(0, -330, 36, -330, METAL, 8)}{Rod(-4, -330, -26, -350, METAL_D, 6)}
        <ellipse cx={36} cy={-312 + ((t * 80) % 20)} rx={4} ry={6} fill="#7FC0E0" stroke={INK} strokeWidth={2} />
      </g>
    ) },
  "top-load-washer-lid": { d: "top-loading washing machine with its glass lid open and the drum churning clothes, LED timer on the back panel (máy giặt cửa trên)", r: "beside",
    g: { w: 300, h: 520 },
    b: (t, v, night) => {
      const c = pick(v, [WHITE, "#C9CED4", "#E9E4DA"]), a = t * 200;
      return (
        <g>
          {Shape("M -120 -380 L 120 -380 L 104 -512 L -104 -512 Z", "#9DB6C4", { sw: 6 })}
          <path d="M -90 -490 L -60 -400" stroke={WHITE} strokeWidth={6} strokeLinecap="round" opacity={0.85} />
          {Box(-140, -392, 280, 72, lt(c, 0.1), { rx: 12 })}
          {Box(-30, -374, 70, 30, "#1E2A24", { rx: 4, sw: 4 })}{Txt(5, -351, "0:35", 20, night ? "#9CFFB0" : "#5FD07A", 700)}
          {rep([-110, -80, 70, 100], (x) => <circle cx={x} cy={-356} r={9} fill={dk(c, 0.15)} stroke={INK} strokeWidth={3} />)}
          {Shape("M -140 -300 L 140 -300 L 124 -322 L -124 -322 Z", lt(c, 0.05), { sw: 5 })}
          <ellipse cx={0} cy={-311} rx={96} ry={9} fill={DARK} stroke={INK} strokeWidth={3} />
          {rep(range(3), (i) => { const u = Math.cos(((a + i * 120) * Math.PI) / 180); return <ellipse cx={u * 60} cy={-312} rx={20} ry={5} fill={CLOTHES[i * 2]!} />; })}
          {Box(-140, -300, 280, 290, c, { rx: 14 })}
          <circle cx={0} cy={-250} r={14} fill={lt(METAL, 0.2)} stroke={INK} strokeWidth={3} />
          {rep([-110, 90], (x) => <rect x={x} y={-12} width={20} height={12} fill={DARK} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "plush-toy-pile": { d: "pile of a child's stuffed animals in the bedroom corner: a big teddy bear with a bow, a long-eared bunny, a green dinosaur and a ball (gấu bông)", r: "",
    g: { w: 440, h: 330 },
    b: (_t, v) => {
      const bear = pick(v, ["#C48A55", "#E9D6B8", "#F2B4C8"]);
      return (
        <g>
          {Shape("M -220 -10 Q -230 -70 -170 -80 L -90 -90 Q -60 -96 -40 -60 L -30 -6 Q -120 4 -220 -10 Z", "#7CC06A")}
          {rep([-180, -150, -120, -90], (x) => <path d={`M ${x} -84 l 10 -22 l 12 20`} fill="#5E9E4E" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />)}
          <circle cx={-196} cy={-56} r={5} fill={INK} />
          <circle cx={170} cy={-46} r={44} fill={WHITE} {...s} /><path d="M 128 -56 Q 170 -30 212 -56 M 170 -90 L 170 -2" fill="none" stroke={RED} strokeWidth={8} />
          {Shape("M 50 -6 Q 30 -120 100 -128 Q 150 -120 130 -6 Z", WHITE)}
          <circle cx={92} cy={-160} r={40} fill={WHITE} {...s} />
          {rep([-1, 1], (d) => <g transform={`rotate(${d * 12} ${92 + d * 16} -196)`}><ellipse cx={92 + d * 16} cy={-246} rx={14} ry={50} fill={WHITE} {...s} strokeWidth={5} /><ellipse cx={92 + d * 16} cy={-246} rx={6} ry={36} fill={PINK} /></g>)}
          <circle cx={80} cy={-164} r={4} fill={INK} /><circle cx={104} cy={-164} r={4} fill={INK} /><circle cx={92} cy={-150} r={5} fill={PINK} />
          {rep([-1, 1], (d) => <ellipse cx={-60 + d * 70} cy={-30} rx={44} ry={30} fill={bear} {...s} />)}
          {Shape("M -140 -40 Q -150 -170 -60 -176 Q 30 -170 20 -40 Z", bear)}
          <ellipse cx={-60} cy={-90} rx={42} ry={50} fill={lt(bear, 0.35)} />
          {rep([-1, 1], (d) => <circle cx={-60 + d * 56} cy={-282} r={26} fill={bear} {...s} />)}
          <circle cx={-60} cy={-232} r={64} fill={bear} {...s} />
          <ellipse cx={-60} cy={-212} rx={28} ry={20} fill={lt(bear, 0.4)} stroke={INK} strokeWidth={4} />
          <circle cx={-82} cy={-246} r={6} fill={INK} /><circle cx={-38} cy={-246} r={6} fill={INK} /><ellipse cx={-60} cy={-220} rx={9} ry={6} fill={INK} />
          <path d="M -90 -172 L -60 -160 L -30 -172 L -30 -148 L -60 -160 L -90 -148 Z" fill={RED} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      );
    } },
  "ergonomic-kids-study-desk": { d: "child's ergonomic study desk (bàn học chống gù) with a tilting top, a hutch of textbooks, a clamp-on lamp that glows at night and a schoolbag hanging on the side", r: "table seat table_set",
    g: { w: 700, h: 660, seat: 200, front: true },
    b: (_t, v, night) => {
      const c = pick(v, ["#9FC0D8", "#F2B4C8", "#B8E0A0"]);
      return (
        <g>
          {Rod(-230, -560, -230, -250, WHITE, 12)}{Rod(230, -560, 230, -250, WHITE, 12)}
          {Box(-240, -560, 480, 200, lt(c, 0.3))}
          {Box(-240, -460, 480, 14, WHITE, { sw: 5 })}
          {rep([["#C8352E", "TOÁN"], ["#3D6B8F", "T.VIỆT"], ["#E6B24A", "ANH"], ["#5FA34A", "KHOA"], ["#7A4E8C", ""], ["#E8893A", ""]] as const, ([col, lab], i) =>
            <g>{Box(-226 + i * 36, -548, 32, 86 - (i % 3) * 8, col, { rx: 3, sw: 4 })}{lab && <text x={-210 + i * 36} y={-500} transform={`rotate(-90 ${-210 + i * 36} -500)`} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={13} fill={WHITE}>{lab}</text>}</g>)}
          <circle cx={150} cy={-506} r={30} fill={WHITE} stroke={INK} strokeWidth={5} /><path d="M 150 -506 L 150 -526 M 150 -506 L 164 -500" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          {rep([0, 1, 2], (i) => Box(40 + i * 30, -446, 26, 80, ["#F07A8C", "#7FC0E0", "#F2C94C"][i]!, { rx: 3, sw: 4 }))}
          {night && <path d="M 186 -620 L 60 -270 L 230 -270 Z" fill="#FFE9A8" opacity={0.25} />}
          {night && Glow(176, -610, 140, "#FFE29A", 1.1)}
          {Rod(226, -560, 220, -640, WHITE, 8)}{Rod(220, -640, 176, -612, WHITE, 8)}
          <path d="M 140 -640 L 196 -620 L 184 -590 L 136 -604 Z" fill={pick(v, [YELLOW, WHITE, "#3D6B8F"], 2)} {...s} strokeWidth={5} />
        </g>
      );
    },
    f: (_t, v) => {
      const c = pick(v, ["#9FC0D8", "#F2B4C8", "#B8E0A0"]), bag = pick(v, ["#2F7FD0", "#E0457B", "#E8893A"], 1);
      return (
        <g>
          {rep([-1, 1], (d) => <g>{Rod(d * 210, -230, d * 230, 0, WHITE, 14)}{Rod(d * 260, 0, d * 190, 0, WHITE, 12)}</g>)}
          {Rod(-210, -60, 210, -60, WHITE, 10)}
          {Shape("M -262 -226 L 262 -226 L 250 -264 L -250 -264 Z", lt(c, 0.15), { sw: 6 })}
          {Box(-252, -226, 504, 38, c, { rx: 6 })}
          <path d="M -240 -232 L 240 -232" stroke={dk(c, 0.3)} strokeWidth={4} />
          {rep([["#C8352E", 120], ["#3D6B8F", 110], ["#E6B24A", 124]] as const, ([col, w], i) => Box(-230, -288 - i * 22, w, 22, col, { rx: 3, sw: 4 }))}
          <path d="M -30 -262 L -26 -276 L 40 -272 L 44 -262 Z M 40 -272 L 106 -276 L 110 -262 L 44 -262 Z" fill={WHITE} {...s} strokeWidth={4} />
          {Rod(56, -280, 100, -290, "#F0B429", 5)}
          {Shape("M 262 -200 L 330 -200 Q 344 -200 344 -186 L 344 -70 Q 344 -56 330 -56 L 262 -56 Z", bag, { sw: 5 })}
          {Box(272, -150, 62, 50, lt(bag, 0.25), { rx: 8, sw: 4 })}
          <path d="M 270 -200 Q 280 -236 262 -238" fill="none" stroke={INK} strokeWidth={5} />
        </g>
      );
    } },
  "dorm-iron-bunk-row": { d: "student dormitory row of two iron bunk beds with blue sheets, mosquito nets rolled up, a towel hung on the rail and slippers underneath (giường tầng ký túc xá)", r: "seat pillow_left blocking",
    g: { w: 1000, h: 780, seat: 170 },
    b: (t, v) => {
      const fr = pick(v, ["#3E5C76", "#5A6B7A", "#2F6F7A"]), sh = pick(v, ["#8FB4D9", "#E8EEF2", "#A8CF8E"], 1);
      const Bunk = (x0: number, k: number) => (
        <g>
          {rep([-1, 1], (d) => Rod(x0 + d * 220, -770, x0 + d * 220, 0, fr, 14))}
          {rep([-170, -560], (y) => <g>
            {Box(x0 - 216, y - 40, 432, 40, sh, { rx: 10 })}
            {Box(x0 - 206, y - 70, 110, 34, WHITE, { rx: 16, sw: 4 })}
            {Box(x0 + 80, y - 66, 120, 28, CLOTHES[(k * 3 + (y < -300 ? 1 : 0)) % 8]!, { rx: 8, sw: 4 })}
            {Box(x0 - 228, y, 456, 22, fr, { sw: 5 })}</g>)}
          {Rod(x0 - 220, -700, x0 + 220, -700, fr, 8)}
          {rep([-1, 1], (d) => <g>{rep([0, 1], (u) => <ellipse cx={x0 + d * 196} cy={-740 + u * 26} rx={24} ry={16} fill={WHITE} stroke={INK} strokeWidth={4} />)}</g>)}
          {rep(range(4), (i) => Rod(x0 + 180, -250 - i * 80, x0 + 220, -250 - i * 80, fr, 6))}{Rod(x0 + 180, -170, x0 + 180, -560, fr, 8)}
          <g transform={`rotate(${sway(t, 1.2, k)} ${x0 - 60} -538)`}>{Towel(x0 - 60, -538, 80, 150, k ? "#F07A8C" : "#F2C94C")}</g>
          {rep([-60, -10], (dx, i) => <ellipse cx={x0 + dx} cy={-8} rx={22} ry={8} fill={i ? "#2F7FD0" : "#E8433A"} stroke={INK} strokeWidth={3.5} />)}
        </g>
      );
      return <g>{Bunk(-250, 0)}{Bunk(250, 1)}</g>;
    } },
  "poster-collage-wall": { d: "teenager's bedroom wall covered in posters, polaroid photos pegged on a string of fairy lights that twinkle at night and sticky notes (tường dán poster)", r: "noblock",
    g: { w: 640, h: 760 },
    b: (t, v, night) => {
      const pts = range(9).map((i) => { const x = -300 + i * 75, u = i / 8; return [x, -420 + 70 * u * (1 - u) * 4 * 0.5 + u * -10] as const; });
      return (
        <g>
          {Box(-300, -730, 220, 290, "#2B2D42", { sw: 6 })}
          <path d="M -190 -680 L -172 -632 L -122 -630 L -162 -600 L -148 -552 L -190 -580 L -232 -552 L -218 -600 L -258 -630 L -208 -632 Z" fill={YELLOW} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {Txt(-190, -480, pick(v, ["ROCK", "K-POP", "GAME"]), 42, "#FF5A7A", 900)}
          {Box(-50, -748, 180, 240, PINK, { sw: 6 })}
          <circle cx={40} cy={-640} r={56} fill="#FFE2C8" stroke={INK} strokeWidth={5} />
          <path d="M -16 -650 Q -10 -716 40 -712 Q 96 -716 96 -650 Q 70 -690 40 -680 Q 10 -690 -16 -650 Z" fill="#3A2E5A" stroke={INK} strokeWidth={4} />
          {rep([-1, 1], (d) => <g><ellipse cx={40 + d * 22} cy={-636} rx={12} ry={16} fill={INK} /><circle cx={44 + d * 22} cy={-642} r={5} fill={WHITE} /></g>)}
          <path d="M 28 -606 Q 40 -596 52 -606" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          {Txt(40, -530, "★ ★ ★", 24, WHITE)}
          {Box(160, -700, 150, 110, "#9ED0EC", { sw: 5 })}
          {rep([[200, -660, 22], [240, -630, 18], [276, -664, 16], [214, -616, 12]] as const, ([x, y, r]) => <circle cx={x} cy={y} r={r} fill={LEAF} stroke={INK} strokeWidth={3} />)}
          {rep([[180, -560, YELLOW, -6], [250, -540, "#9CE0A0", 8], [200, -480, "#FFB0C8", 4]] as const, ([x, y, c, a]) => <g transform={`rotate(${a} ${x} ${y})`}>{Box(x - 30, y - 30, 60, 60, c, { sw: 3.5, flat: true })}</g>)}
          <path d={`M ${pts.map(([x, y]) => `${x} ${y}`).join(" L ")}`} fill="none" stroke={INK} strokeWidth={4} />
          {rep(pts.filter((_, i) => i % 2 === 1), ([x, y], i) => <g transform={`rotate(${(i % 2 ? 6 : -6) + sway(t, 1, i)} ${x} ${y})`}>
            {Box(x - 40, y + 6, 80, 96, WHITE, { sw: 4, flat: true })}
            <rect x={x - 32} y={y + 14} width={64} height={62} fill={["#7FC0E0", "#F2A65A", "#9CCB8A", "#C9A6E0"][i % 4]!} stroke={INK} strokeWidth={2.5} />
            <circle cx={x - 8} cy={y + 40} r={10} fill="#FFE2C8" stroke={INK} strokeWidth={2} />
            {Peg(x, y + 6, "#C9A06A")}</g>)}
          {rep(pts.filter((_, i) => i % 2 === 0), ([x, y], i) => { const on = night ? 0.7 + 0.3 * Math.sin(t * 5 + i * 1.7) : 0;
            return <g>{night && Glow(x, y + 10, 34, "#FFE07A", on)}<ellipse cx={x} cy={y + 10} rx={8} ry={11} fill={night ? "#FFF2A8" : "#F6E7B0"} stroke={INK} strokeWidth={3} /></g>; })}
        </g>
      );
    } },
  "floor-mosquito-net-mat": { d: "sleeping mat on the floor under a hanging rectangular mosquito net tied to the wall at four corners (màn chụp, nằm chiếu dưới đất)", r: "seat pillow_left",
    g: { w: 720, h: 440, seat: 40 },
    b: (_t, v) => {
      const pil = pick(v, [WHITE, "#F2B4C8", "#9ED0EC"]);
      return (
        <g>
          {rep([-330, 330], (x) => <path d={`M ${x} -400 L ${x * 1.04} -436`} stroke={DARK} strokeWidth={3} />)}
          <rect x={-330} y={-400} width={660} height={380} fill={WHITE} opacity={0.22} />
          {rep(range(5), (i) => <path d={`M ${-330 + (i + 1) * 110} -400 L ${-330 + (i + 1) * 110} -30`} stroke="#B9C2CB" strokeWidth={2} />)}
          <path d="M -330 -30 L -330 -400 L 330 -400 L 330 -30" fill="none" stroke="#9AA6B0" strokeWidth={4} />
          {Box(-340, -40, 680, 40, STRAW, { rx: 6 })}
          {rep(range(16), (i) => <path d={`M ${-320 + i * 42} -36 L ${-320 + i * 42} -4`} stroke={dk(STRAW, 0.25)} strokeWidth={2.5} />)}
          <path d="M -334 -32 L 334 -32 M -334 -8 L 334 -8" stroke={RED} strokeWidth={4} />
          {Box(-320, -80, 140, 44, pil, { rx: 20, sw: 5 })}
          {Box(170, -72, 150, 32, pick(v, ["#E8893A", "#3D6B8F", "#7C9A6A"], 1), { rx: 10, sw: 5 })}
        </g>
      );
    },
    f: (t) => {
      const w = 6 * Math.sin(t * 1.3);
      return (
        <g>
          <path d={`M -352 -380 L 352 -380 L ${362 + w} -6 Q 0 ${4 + w} ${-362 + w} -6 Z`} fill={WHITE} opacity={0.3} />
          {rep(range(7), (i) => <path d={`M ${-352 + (i + 1) * 88} -380 L ${-360 + (i + 1) * 90 + w} -8`} stroke="#C9D2D8" strokeWidth={2} opacity={0.8} />)}
          <path d={`M ${-362 + w} -6 L -352 -380 L 352 -380 L ${362 + w} -6`} fill="none" stroke="#9AA6B0" strokeWidth={4} />
          {rep([-352, 352], (x) => <path d={`M ${x} -380 L ${x * 1.06} -420`} stroke={DARK} strokeWidth={3} />)}
        </g>
      );
    } },
  "door-slipper-pile": { d: "jumble of flip-flops and plastic slippers left on the doormat at the entrance — shoes off before going in (dép để trước cửa)", r: "",
    g: { w: 380, h: 90 },
    b: (_t, v) => (
      <g>
        {Box(-180, -22, 360, 22, pick(v, ["#7A6A58", "#3D6B8F", "#8E1E1E"]), { rx: 6, sw: 5 })}
        {rep([[-140, -24, "#2F7FD0", 0], [-90, -24, "#2F7FD0", 10], [-20, -24, "#F07A8C", -4], [30, -24, "#F07A8C", 6], [100, -24, "#F0B429", -8], [140, -30, DARK, 18], [-60, -44, "#5FA34A", -14]] as const, ([x, y, c, a]) =>
          <g transform={`rotate(${a} ${x} ${y})`}>
            <ellipse cx={x} cy={y - 6} rx={34} ry={9} fill={c} stroke={INK} strokeWidth={4} />
            <path d={`M ${x - 20} ${y - 12} Q ${x - 4} ${y - 36} ${x + 14} ${y - 12}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
            <path d={`M ${x - 20} ${y - 12} Q ${x - 4} ${y - 36} ${x + 14} ${y - 12}`} fill="none" stroke={dk(c, 0.3)} strokeWidth={5} strokeLinecap="round" />
          </g>)}
      </g>
    ) },
  "indoor-parked-scooter": { d: "scooter parked inside the living room at night on a flattened cardboard sheet, a raincoat thrown over the seat and a helmet on the handlebar (dắt xe máy vào nhà)", r: "",
    g: { w: 660, h: 440 },
    b: (_t, v) => (
      <g>
        {Shape("M -320 -16 L 316 -18 L 324 0 L -326 0 Z", "#C9A06A", { sw: 5 })}
        {Box(-120, -14, 140, 12, "#E4E0D6", { sw: 3, flat: true })}
        <g transform="translate(0 -14)">
          {Scooter(0, 0, 1, pick(v, ["#F4F1EA", "#C8352E", "#3D6B8F"]), 1)}
          {Shape("M -230 -262 Q -110 -290 20 -256 Q 40 -200 10 -150 Q -40 -170 -90 -140 Q -150 -170 -210 -150 Q -250 -200 -230 -262 Z", pick(v, ["#2F7FD0", "#E8433A", "#7BC043"], 1), { sw: 5 })}
          <path d="M 116 -370 Q 116 -420 152 -420 Q 188 -420 188 -370 Z" fill={pick(v, [YELLOW, WHITE, DARK], 2)} {...s} strokeWidth={5} />
          <path d="M 120 -380 L 184 -380" stroke={INK} strokeWidth={4} />
        </g>
      </g>
    ) },
  "bottled-water-dispenser": { d: "hot-and-cold water dispenser with an upside-down 20-litre bottle bubbling, red and blue taps, indicator lights glowing (cây nước nóng lạnh)", r: "beside",
    g: { w: 240, h: 570 },
    b: (t, _v, night) => (
      <g>
        {Box(-100, -330, 200, 330, WHITE, { rx: 10 })}
        {Box(-100, -330, 200, 52, "#3D6B8F", { rx: 10, sw: 6 })}
        {rep([[-30, "#FF4A3A"], [30, "#5FD07A"]] as const, ([x, c]) => <g><circle cx={x} cy={-304} r={7} fill={night ? c : dk(c, 0.3)} stroke={INK} strokeWidth={2.5} />{night && Glow(x, -304, 22, c, 1)}</g>)}
        {rep([[-44, "#2F7FD0"], [44, RED]] as const, ([x, c]) => <g>{Box(x - 18, -264, 36, 30, c, { rx: 6, sw: 4 })}{Rod(x, -234, x, -222, METAL_D, 6)}</g>)}
        {Box(-80, -196, 160, 16, METAL, { rx: 4, sw: 4 })}
        {Shape("M 22 -196 L 26 -238 L 58 -238 L 62 -196 Z", "#F4F1EA", { sw: 4 })}
        {Box(-76, -160, 152, 136, lt(METAL, 0.4), { rx: 6, sw: 5 })}<circle cx={56} cy={-92} r={6} fill={METAL_D} stroke={INK} strokeWidth={2.5} />
        {Shape("M -18 -330 L -18 -350 Q -90 -360 -90 -400 L -90 -520 Q -90 -556 0 -558 Q 90 -556 90 -520 L 90 -400 Q 90 -360 18 -350 L 18 -330 Z", "#A7D3EE", { hi: "M -70 -510 L -70 -410" })}
        {rep([-420, -480], (y) => <path d={`M -90 ${y} Q 0 ${y + 10} 90 ${y}`} fill="none" stroke={dk("#A7D3EE", 0.3)} strokeWidth={4} />)}
        {rep(range(4), (i) => { const p = (t * 0.6 + i * 0.25) % 1; return <circle cx={-6 + 10 * Math.sin(i * 2 + p * 6)} cy={-360 - p * 170} r={6 + i * 2} fill="#E8F6FF" stroke={INK} strokeWidth={2.5} />; })}
      </g>
    ) },
  "plastic-drawer-tower": { d: "colourful five-drawer plastic cabinet with cartoon stickers (tủ nhựa ngăn kéo), a hand mirror, a hairbrush and a lotion bottle on top", r: "",
    g: { w: 280, h: 480 },
    b: (_t, v) => {
      const c = pick(v, ["#F2B4C8", "#9FD0E8", "#B8E0A0"]);
      return (
        <g>
          {rep([-96, 96], (x) => <circle cx={x} cy={-10} r={10} fill={DARK} stroke={INK} strokeWidth={3} />)}
          {Box(-122, -400, 244, 384, lt(c, 0.35), { rx: 10 })}
          {rep(range(5), (i) => <g>{Box(-108, -388 + i * 74, 216, 66, c, { rx: 8, sw: 4.5 })}<rect x={-30} y={-376 + i * 74} width={60} height={14} rx={7} fill={dk(c, 0.35)} stroke={INK} strokeWidth={3} /></g>)}
          <path d="M -70 -300 l 8 16 l 18 2 l -13 12 l 4 18 l -17 -9 l -17 9 l 4 -18 l -13 -12 l 18 -2 z" fill={YELLOW} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 70 -150 q -14 -18 -26 -4 q -12 -14 -26 4 q 12 18 26 28 q 14 -10 26 -28 z" fill={RED} stroke={INK} strokeWidth={3} />
          {Rod(-70, -400, -70, -430, METAL_D, 6)}<ellipse cx={-70} cy={-458} rx={30} ry={34} fill="#D7E9F2" {...s} strokeWidth={5} />{Glint(-84, -450, 0.5)}
          {Box(0, -412, 70, 14, WOOD_L, { rx: 6, sw: 4 })}{rep(range(5), (i) => <path d={`M ${6 + i * 14} -412 L ${6 + i * 14} -424`} stroke={INK} strokeWidth={3} />)}
          {Shape("M 80 -400 L 80 -456 Q 80 -466 92 -466 L 104 -466 Q 116 -466 116 -456 L 116 -400 Z", WHITE, { sw: 4 })}
          {Box(90, -480, 16, 14, PINK, { sw: 3 })}
        </g>
      );
    } },
  "stairwell-electric-meters": { d: "old stairwell wall with a box of electric meters whose discs turn, a tangle of black cables and stuck-on ad stickers (công tơ điện cầu thang, dây điện chằng chịt)", r: "noblock",
    g: { w: 600, h: 780 },
    b: (t) => (
      <g>
        {Box(-300, -780, 600, 780, "#D9D2C0", { flat: true })}
        {rep([[-220, -300, 90, 60], [160, -200, 110, 80], [-60, -120, 140, 50]] as const, ([x, y, w, h]) => <ellipse cx={x} cy={y} rx={w} ry={h} fill={dk("#D9D2C0", 0.08)} />)}
        {Stroke("M -150 -640 Q -200 -720 -300 -700", DARK, 6, 4)}{Stroke("M -100 -640 Q -110 -740 -40 -780", DARK, 6, 4)}
        {Stroke("M 0 -640 Q 30 -720 120 -700 Q 220 -680 300 -740", DARK, 6, 4)}{Stroke("M 60 -640 Q 140 -760 260 -780", DARK, 6, 4)}
        {Stroke("M 150 -640 Q 260 -620 300 -560", DARK, 6, 4)}{Stroke("M -40 -640 Q -60 -700 20 -730 Q 90 -740 60 -700", DARK, 5, 4)}
        {Box(-200, -640, 400, 310, "#9AA3AB")}
        {rep(range(6), (i) => { const cx = -130 + (i % 3) * 130, cy = -560 + Math.floor(i / 3) * 140, a = t * (90 + i * 30) + i * 60;
          return <g>{Box(cx - 52, cy - 50, 104, 110, "#E9ECEF", { rx: 6, sw: 4 })}
            <rect x={cx - 38} y={cy - 36} width={76} height={22} fill={INK} />
            {Txt(cx, cy - 19, `0${3 + i}4${(i * 7) % 10}1`, 16, "#F4F1EA", 700)}
            <ellipse cx={cx} cy={cy + 20} rx={30} ry={8} fill={METAL} stroke={INK} strokeWidth={3} />
            <rect x={cx - 3 + 26 * Math.cos((a * Math.PI) / 180)} y={cy + 16} width={6} height={8} fill={RED} />
            {Txt(cx, cy + 50, "kWh", 13, INK, 700)}</g>; })}
        {rep(range(4), (i) => Stroke(`M ${-150 + i * 100} -330 L ${-150 + i * 100 + (i - 1.5) * 20} -240`, DARK, 5, 4))}
        {rep([[-200, -200, "KHOAN CẮT BÊ TÔNG", -4, "#F2E6A0"], [120, -180, "THÔNG CỐNG", 5, WHITE], [-30, -100, "CHO THUÊ PHÒNG", -2, "#FFD0D0"]] as const, ([x, y, txt, a, c]) =>
          <g transform={`rotate(${a} ${x} ${y})`}>{Box(x - 100, y - 30, 200, 52, c, { sw: 3, flat: true })}{Txt(x, y - 6, txt, 17, RED_D)}{Txt(x, y + 14, "09xx.xxx.xxx", 13, INK, 600)}</g>)}
      </g>
    ) },
  "styrofoam-veg-garden": { d: "rooftop vegetable garden in white styrofoam boxes (thùng xốp trồng rau): water spinach, mustard greens and spring onions, one box up on bricks, a watering can", r: "",
    g: { w: 760, h: 320 },
    b: (t) => {
      const Fbox = (x: number, y: number) => <g>{Box(x - 110, y - 110, 220, 110, "#F4F4EE", { rx: 4 })}{Box(x - 116, y - 120, 232, 18, "#FFFFFF", { rx: 4, sw: 5 })}
        {rep([-60, 0, 60], (dx) => <circle cx={x + dx} cy={y - 60} r={4} fill="#D2D2CC" />)}</g>;
      return (
        <g>
          {rep([-1, 0, 1], (i) => Box(-60 + i * 56 - 26, -60, 52, 60, "#B5643C", { sw: 4 }))}
          {rep(range(11), (i) => Leaf(-350 + i * 22, -112, 70 + (i % 3) * 18, (i - 5) * 6 + sway(t, 3, i), i % 2 ? LEAF : LEAF_D, 0.2))}
          {Fbox(-260, 0)}
          {rep(range(7), (i) => Leaf(-130 + i * 24, -174, 60 + (i % 2) * 20, (i - 3) * 24 + sway(t, 2, i), i % 2 ? LEAF_L : "#7CBF52", 0.55))}
          {Fbox(-60, -60)}
          {rep(range(9), (i) => <path d={`M ${100 + i * 18} -114 q ${sway(t, 4, i)} -60 ${(i - 4) * 4} ${-90 - (i % 3) * 20}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" />)}
          {rep(range(9), (i) => <path d={`M ${100 + i * 18} -114 q ${sway(t, 4, i)} -60 ${(i - 4) * 4} ${-90 - (i % 3) * 20}`} fill="none" stroke={i % 2 ? "#6FB04A" : "#8CC46A"} strokeWidth={6} strokeLinecap="round" />)}
          {Fbox(170, 0)}
          {Shape("M 300 -80 L 356 -80 L 352 0 L 304 0 Z", "#2FA36B", { sw: 5 })}
          {Rod(304, -64, 262, -110, "#2FA36B", 8)}<path d="M 300 -84 Q 330 -130 358 -84" fill="none" stroke={INK} strokeWidth={6} />
        </g>
      );
    } },
  "accordion-iron-gate": { d: "collapsible accordion iron gate (cửa xếp sắt) of a tube-house shopfront, half drawn across, scissor links between the bars and a padlock", r: "blocking",
    g: { w: 860, h: 780 },
    b: (_t, v) => {
      const c = pick(v, ["#3E7D5A", "#4A6E9A", "#7A7F86"]);
      const bars = range(9).map((i) => -400 + i * 68), fold = range(14).map((i) => 190 + i * 15);
      return (
        <g>
          {Box(-430, -780, 860, 30, dk(c, 0.25), { sw: 6 })}{Box(-430, -14, 860, 14, dk(c, 0.25), { sw: 5 })}
          {rep([-180, -420, -660], (y) => <g>{rep(bars.slice(0, -1), (x) => <path d={`M ${x} ${y - 60} L ${x + 68} ${y + 60} M ${x} ${y + 60} L ${x + 68} ${y - 60}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
            {rep(bars.slice(0, -1), (x) => <path d={`M ${x} ${y - 60} L ${x + 68} ${y + 60} M ${x} ${y + 60} L ${x + 68} ${y - 60}`} stroke={c} strokeWidth={4} strokeLinecap="round" />)}</g>)}
          {rep(bars, (x) => Rod(x, -756, x, -14, c, 9))}
          {rep(fold, (x) => Rod(x, -756, x, -14, c, 7))}
          {Rod(-424, -770, -424, 0, dk(c, 0.3), 14)}{Rod(424, -770, 424, 0, dk(c, 0.3), 14)}
          {Rod(144, -420, 196, -420, METAL_D, 8)}
          <path d="M 152 -408 L 152 -426 Q 152 -444 170 -444 Q 188 -444 188 -426 L 188 -408" fill="none" stroke={INK} strokeWidth={6} />
          {Box(144, -410, 52, 46, GOLD, { rx: 6, sw: 4 })}
        </g>
      );
    } },
  "narrow-tube-stairs": { d: "steep narrow staircase of a Vietnamese tube house: granite-capped concrete steps, iron balusters and a wooden handrail climbing to the next floor (cầu thang nhà ống)", r: "blocking",
    g: { w: 660, h: 1020, top: 760, spot: 240 },
    b: (_t, v) => {
      const tread = pick(v, ["#5A5560", "#8A5A34", "#B9B2A6"]), wall = "#C9C1AE";
      const st = range(9).map((i) => [-300 + i * 62, -(i + 1) * 84] as const);
      return (
        <g>
          {Shape(`M -330 0 ${st.map(([x, y]) => `L ${x} ${y + 84} L ${x} ${y}`).join(" ")} L 330 ${st[8]![1]} L 330 0 Z`, wall)}
          {rep(st, ([x, y]) => Box(x - 6, y - 4, 72, 16, tread, { rx: 3, sw: 4 }))}
          {Box(256, -772, 74, 16, tread, { rx: 3, sw: 4 })}
          {rep(st, ([x, y]) => Rod(x + 30, y - 4, x + 30, y - 250, "#3A3D48", 5))}
          {Rod(st[0]![0] + 30, st[0]![1] - 250, st[8]![0] + 30, st[8]![1] - 250, WOOD_D, 14)}
          {Rod(st[0]![0] + 30, st[0]![1] - 4, st[0]![0] + 30, st[0]![1] - 270, WOOD_D, 16)}
        </g>
      );
    } },
  "aircon-outdoor-unit": { d: "air-conditioner outdoor unit (cục nóng điều hòa) on an iron bracket, its fan whirring behind the grille, pipes curving out and drips of water", r: "",
    g: { w: 340, h: 380 },
    b: (t) => {
      const a = t * 720, dy = (t * 120) % 70;
      return (
        <g>
          {rep([-130, 130], (x) => <g>{Rod(x, -80, x, 0, METAL_D, 10)}{Rod(x - 20, 0, x + 20, 0, METAL_D, 10)}</g>)}
          {Rod(-150, -80, 150, -80, METAL_D, 10)}
          {Box(-160, -340, 320, 250, "#E8E8E4", { rx: 10 })}
          <circle cx={-30} cy={-215} r={96} fill={DARK} stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${a} -30 -215)`}>{rep([0, 120, 240], (r) => <path d="M -30 -215 Q -10 -280 -30 -300 Q -70 -270 -30 -215 Z" fill="#6A6F76" stroke={INK} strokeWidth={3} transform={`rotate(${r} -30 -215)`} />)}</g>
          {rep([30, 60, 90], (r) => <circle cx={-30} cy={-215} r={r} fill="none" stroke={METAL} strokeWidth={3} />)}
          <path d="M -126 -215 L 66 -215 M -30 -311 L -30 -119" stroke={METAL} strokeWidth={3} />
          <circle cx={-30} cy={-215} r={12} fill={METAL} stroke={INK} strokeWidth={3} />
          {rep(range(6), (i) => <path d={`M 90 ${-310 + i * 30} L 146 ${-310 + i * 30}`} stroke={dk("#E8E8E4", 0.3)} strokeWidth={5} />)}
          {Stroke("M 150 -140 Q 168 -140 168 -110 L 168 -90", "#D9A060", 7, 5)}
          <ellipse cx={-100} cy={-82 + dy} rx={5} ry={7} fill="#7FC0E0" stroke={INK} strokeWidth={2} />
        </g>
      );
    } },
  "folding-lap-desk-laptop": { d: "small folding low table on the bed or floor with an open laptop whose screen glows and a steaming mug — studying or working from a rented room (bàn gấp, máy tính xách tay)", r: "lowtable table_set",
    g: { w: 380, h: 260, front: true },
    b: (t, v, night) => (
      <g>
        {night && Glow(10, -190, 150, "#9FD6FF", 0.9)}
        {Shape("M -96 -134 L 96 -134 L 108 -250 L -84 -250 Z", "#3A3D48", { sw: 6 })}
        <path d="M -82 -144 L 82 -144 L 92 -238 L -72 -238 Z" fill={night ? "#BFE6FF" : pick(v, ["#4FA3D9", "#6FCF97", "#F2A65A"])} stroke={INK} strokeWidth={3} />
        {rep([0, 1, 2], (i) => <path d={`M ${-56 + i * 2} ${-216 + i * 22} L ${30 + i * 4 - (i % 2) * 40} ${-216 + i * 22}`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" />)}
        {Box(126, -170, 40, 44, pick(v, [WHITE, "#C8352E", "#F2C94C"], 1), { rx: 6, sw: 4 })}
        <path d="M 166 -160 Q 184 -150 166 -136" fill="none" stroke={INK} strokeWidth={5} />
        {Steam(t, 146, -176, 0.4)}
      </g>
    ),
    f: (_t, v) => {
      const c = pick(v, [WOOD_L, WHITE, "#F2B4C8"], 2);
      return (
        <g>
          {rep([-1, 1], (d) => <g>{Rod(d * 150, -108, d * 168, 0, dk(c, 0.3), 9)}{Rod(d * 120, -108, d * 100, 0, dk(c, 0.3), 9)}</g>)}
          {Box(-182, -130, 364, 24, c, { rx: 6, grain: c === WOOD_L ? "h" : undefined })}
          {Shape("M -112 -130 L 112 -130 L 100 -146 L -100 -146 Z", "#9AA0A6", { sw: 4 })}
          <path d="M -80 -138 L 80 -138" stroke={dk("#9AA0A6", 0.4)} strokeWidth={3} strokeDasharray="8 4" />
        </g>
      );
    } },
  "backpack-uniform-hooks": { d: "wall hook rail in a kid's room with a school backpack, a white school uniform shirt on a hanger, a red Young Pioneer scarf and a cap (móc treo cặp sách, đồng phục, khăn quàng đỏ)", r: "noblock",
    g: { w: 540, h: 760 },
    b: (t, v) => {
      const bag = pick(v, ["#2F7FD0", "#E0457B", "#E8893A"]), cap = pick(v, [YELLOW, "#2F7FD0", RED], 1);
      return (
        <g>
          {Box(-250, -650, 500, 26, WOOD, { rx: 6, grain: "h" })}
          {rep([-180, -60, 60, 180], (x) => <path d={`M ${x} -630 L ${x} -604 q 0 14 14 10`} fill="none" stroke={METAL_D} strokeWidth={6} strokeLinecap="round" />)}
          <g transform={`rotate(${sway(t, 0.8)} -180 -604)`}>
            <path d="M -210 -560 Q -200 -610 -180 -604 Q -160 -610 -150 -560" fill="none" stroke={INK} strokeWidth={10} />
            {Shape("M -262 -560 Q -262 -590 -232 -590 L -128 -590 Q -98 -590 -98 -560 L -98 -380 Q -98 -360 -118 -360 L -242 -360 Q -262 -360 -262 -380 Z", bag)}
            {Box(-236, -490, 112, 100, lt(bag, 0.25), { rx: 14, sw: 5 })}
            {Stitch("M -230 -460 L -130 -460", WHITE)}
            <path d="M -200 -510 L -200 -490 M -160 -510 L -160 -490" stroke={GOLD} strokeWidth={6} />
          </g>
          {Shirt(-60, -590, 120, WHITE, sway(t, 1, 1), true)}
          <path d="M -80 -588 L -60 -564 L -40 -588" fill="none" stroke={INK} strokeWidth={4} />
          {rep(range(5), (i) => <circle cx={-60} cy={-560 + i * 22} r={3.5} fill={METAL_D} />)}
          <g transform={`rotate(${sway(t, 2, 2)} 60 -600)`}>
            <path d="M 60 -600 L 10 -590 L 46 -440 L 60 -600 L 74 -440 L 110 -590 Z" fill={RED} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          </g>
          <g transform={`rotate(${sway(t, 1, 3)} 194 -594)`}>
            <path d="M 150 -540 Q 150 -600 194 -600 Q 238 -600 238 -540 Z" fill={cap} {...s} strokeWidth={5} />
            <path d="M 150 -540 L 250 -540 Q 266 -528 238 -522 L 150 -528 Z" fill={dk(cap, 0.15)} {...s} strokeWidth={5} />
          </g>
        </g>
      );
    } },
  "bathroom-corner-shelf": { d: "wall-mounted three-tier bathroom shelf with shampoo bottles, a toothbrush cup and soap, a towel bar with a towel underneath (kệ nhà tắm)", r: "noblock",
    g: { w: 280, h: 720 },
    b: (t, v) => (
      <g>
        {rep([-110, 110], (x) => Rod(x, -660, x, -360, METAL, 7))}
        {rep([-620, -500, -380], (y) => Box(-124, y, 248, 14, METAL, { rx: 4, sw: 4 }))}
        {Shape("M -100 -620 L -100 -690 Q -100 -700 -86 -700 L -54 -700 Q -40 -700 -40 -690 L -40 -620 Z", "#F07A8C", { sw: 4 })}{Box(-80, -716, 20, 16, WHITE, { sw: 3 })}
        {Shape("M -24 -620 L -24 -676 Q -24 -686 -12 -686 L 22 -686 Q 34 -686 34 -676 L 34 -620 Z", "#3D6B8F", { sw: 4 })}
        {Box(56, -660, 44, 40, "#F2C94C", { rx: 6, sw: 4 })}
        {Box(-90, -556, 40, 56, "#9ED0EC", { rx: 6, sw: 4 })}
        {rep([[-80, RED], [-64, "#2F7FD0"], [-56, "#7BC043"]] as const, ([x, c], i) => Rod(x, -554, x - 8 + i * 8, -600, c, 4))}
        <path d="M 4 -500 L 8 -560 L 34 -560 L 38 -500 Z" fill={WHITE} {...s} strokeWidth={4} />
        {Box(60, -526, 56, 26, pick(v, ["#F2D7A6", "#C9E7C0", "#F7C6D4"]), { rx: 10, sw: 4 })}
        {Shape("M -90 -380 L -90 -450 Q -90 -460 -78 -460 L -50 -460 Q -38 -460 -38 -450 L -38 -380 Z", "#7BC043", { sw: 4 })}
        {Box(10, -426, 90, 46, WHITE, { rx: 6, sw: 4 })}
        {Rod(-120, -310, 120, -310, METAL, 8)}
        <g transform={`rotate(${sway(t, 0.6)} 0 -310)`}>{Towel(0, -310, 180, 160, pick(v, ["#9ED0EC", "#F07A8C", "#F4F1EA"], 1))}</g>
      </g>
    ) },
  "racing-gaming-chair": { d: "teen's racing-style gaming chair with a winged high back, neck pillow, armrests and a five-star castor base (ghế gaming)", r: "seat seat_front chair",
    g: { w: 320, h: 600, seat: 160 },
    b: (_t, v) => {
      const ac = pick(v, ["#E8433A", "#2FA6E0", "#7BC043"]), bk = "#26272E";
      return (
        <g>
          {rep([[-130, -16], [130, -16], [-60, -10], [60, -10]] as const, ([x, y]) => <g>{Rod(0, -60, x, y - 10, METAL_D, 10)}<circle cx={x} cy={y} r={12} fill={DARK} stroke={INK} strokeWidth={3.5} /></g>)}
          {Rod(0, -64, 0, -150, METAL, 16)}
          {Shape("M -120 -200 L -132 -470 Q -136 -540 -84 -560 L 84 -560 Q 136 -540 132 -470 L 120 -200 Z", bk)}
          {rep([-1, 1], (d) => <path d={`M ${d * 84} -520 L ${d * 96} -230 L ${d * 60} -230 L ${d * 52} -510 Z`} fill={ac} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
          {Box(-60, -540, 120, 50, ac, { rx: 20, sw: 5 })}
          <path d="M -24 -360 L 0 -390 L 24 -360 L 0 -330 Z" fill={ac} stroke={INK} strokeWidth={3} />
          {Box(-80, -300, 160, 70, lt(bk, 0.12), { rx: 22, sw: 5 })}
          {Box(-134, -196, 268, 46, bk, { rx: 18 })}
          {rep([-1, 1], (d) => <path d={`M ${d * 134} -186 L ${d * 112} -186`} stroke={ac} strokeWidth={8} />)}
          {rep([-1, 1], (d) => <g>{Rod(d * 146, -180, d * 146, -260, METAL_D, 10)}{Box(d * 146 - 34, -278, 68, 20, bk, { rx: 8, sw: 4 })}</g>)}
        </g>
      );
    } },
  "plastic-box-fan": { d: "square plastic box fan (quạt hộp) on the floor, the louvre disc slowly turning in front of the spinning blades, timer knobs below", r: "",
    g: { w: 260, h: 300 },
    b: (t, v) => {
      const c = pick(v, ["#9FD0E8", "#F2B4C8", "#F4F1EA"]), a = t * 60, b = t * 1100;
      return (
        <g>
          {Box(-96, -18, 192, 18, dk(c, 0.2), { rx: 6, sw: 5 })}
          {Box(-120, -290, 240, 270, c, { rx: 26 })}
          <rect x={-30} y={-282} width={60} height={12} rx={6} fill={dk(c, 0.4)} />
          <circle cx={0} cy={-170} r={94} fill="#3A3D48" stroke={INK} strokeWidth={5} />
          <g transform={`rotate(${b} 0 -170)`} opacity={0.75}>{rep([0, 90, 180, 270], (r) => <ellipse cx={0} cy={-220} rx={22} ry={44} fill={lt(c, 0.2)} transform={`rotate(${r} 0 -170)`} />)}</g>
          <g transform={`rotate(${a} 0 -170)`}>{rep(range(8), (i) => <path d="M 0 -170 Q 30 -220 10 -262" fill="none" stroke={lt(c, 0.4)} strokeWidth={6} strokeLinecap="round" transform={`rotate(${i * 45} 0 -170)`} />)}</g>
          {rep([30, 60, 90], (r) => <circle cx={0} cy={-170} r={r} fill="none" stroke={INK} strokeWidth={2.5} />)}
          <circle cx={0} cy={-170} r={16} fill={c} stroke={INK} strokeWidth={4} />
          {rep([-60, 60], (x) => <circle cx={x} cy={-50} r={11} fill={WHITE} stroke={INK} strokeWidth={3.5} />)}
        </g>
      );
    } },
  "gas-bottle-rice-sack": { d: "kitchen corner of a rented room: a red gas cylinder with its regulator and hose, and an open sack of rice with a condensed-milk can for a scoop (bình gas, bao gạo)", r: "",
    g: { w: 420, h: 340 },
    b: (_t, v) => (
      <g>
        {Box(-170, -28, 120, 28, dk(RED, 0.2), { rx: 6, sw: 5 })}
        {Box(-182, -270, 144, 250, pick(v, [RED, "#2F6FBF", "#3E8A3C"]), { rx: 56 })}
        {Box(-182, -180, 144, 54, WHITE, { flat: true, sw: 4 })}{Txt(-110, -142, "GAS", 32, RED_D, 900)}
        {Rod(-150, -270, -150, -300, METAL_D, 8)}{Rod(-70, -270, -70, -300, METAL_D, 8)}{Rod(-150, -300, -70, -300, METAL_D, 8)}
        {Box(-126, -300, 32, 30, GOLD, { rx: 6, sw: 4 })}<circle cx={-110} cy={-312} r={14} fill={METAL} stroke={INK} strokeWidth={4} />
        {Stroke("M -96 -312 Q -20 -330 -20 -200 Q -20 -40 20 -14 L 60 -10", "#E8893A", 7, 5)}
        {Shape("M 20 0 L 14 -224 Q 40 -250 110 -244 Q 180 -250 206 -224 L 196 0 Z", "#EDE7D6")}
        {rep(range(7), (i) => <path d={`M ${22 + i * 28} -210 L ${22 + i * 28} -10`} stroke={dk("#EDE7D6", 0.12)} strokeWidth={3} />)}
        {Box(42, -170, 136, 90, WHITE, { sw: 4 })}{Txt(110, -122, "GẠO", 36, RED, 900)}{Txt(110, -94, "ST25", 18, "#3E8A3C", 800)}
        {Box(12, -250, 196, 30, lt("#EDE7D6", 0.1), { rx: 12, sw: 5 })}
        <path d="M 30 -250 Q 110 -290 190 -250 Z" fill={CREAM} {...s} strokeWidth={4} />
        {Box(120, -292, 44, 40, METAL, { rx: 4, sw: 4 })}
      </g>
    ) },
  "dorm-wash-trough": { d: "dormitory washroom: a long tiled concrete wash trough with a row of taps on one pipe, one dripping, a plastic basin and a toothbrush mug (bể rửa tập thể ký túc xá)", r: "beside",
    g: { w: 920, h: 580 },
    b: (t) => (
      <g>
        {Box(-460, -580, 920, 340, TILE, { flat: true })}
        {rep(range(7), (i) => <path d={`M ${-460 + (i + 1) * 115} -580 L ${-460 + (i + 1) * 115} -240`} stroke={dk(TILE, 0.15)} strokeWidth={3} />)}
        {rep(range(2), (i) => <path d={`M -460 ${-580 + (i + 1) * 113} L 460 ${-580 + (i + 1) * 113}`} stroke={dk(TILE, 0.15)} strokeWidth={3} />)}
        {Rod(-440, -440, 440, -440, METAL, 10)}
        {rep([-330, -110, 110, 330], (x) => <g>{Rod(x, -440, x, -400, METAL, 8)}{Rod(x, -400, x + 26, -390, METAL, 8)}{Box(x - 14, -470, 28, 18, RED, { rx: 6, sw: 3.5 })}</g>)}
        <ellipse cx={136} cy={-370 + ((t * 140) % 110)} rx={5} ry={7} fill="#7FC0E0" stroke={INK} strokeWidth={2} />
        {rep([-400, 0, 400], (x) => Box(x - 40, -150, 80, 150, "#B8B2A6", { sw: 5 }))}
        {Box(-450, -250, 900, 100, "#F2F2EE")}
        {rep(range(11), (i) => <path d={`M ${-450 + (i + 1) * 82} -250 L ${-450 + (i + 1) * 82} -150`} stroke={dk("#F2F2EE", 0.15)} strokeWidth={3} />)}
        {Box(-456, -262, 912, 16, lt(STONE, 0.3), { rx: 4, sw: 5 })}
        {Shape("M -250 -262 L -110 -262 L -126 -310 L -234 -310 Z", "#D23A3A")}<ellipse cx={-180} cy={-310} rx={56} ry={10} fill="#A82A2A" stroke={INK} strokeWidth={4} />
        {Box(240, -320, 40, 56, "#9ED0EC", { rx: 6, sw: 4 })}
        {rep([[250, RED], [264, "#2F7FD0"]] as const, ([x, c], i) => Rod(x, -318, x - 6 + i * 12, -360, c, 4))}
        {Box(310, -282, 56, 22, "#F2D7A6", { rx: 9, sw: 4 })}
      </g>
    ) },
};
