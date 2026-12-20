/** batch 26 (2026-12-13): civic, emergency and work sites, Vietnamese setting first — a ward police station front and
 *  its front desk, a traffic-police checkpoint tent, a fire-station truck bay, fire-hose cabinet and turnout-gear rack,
 *  a hospital emergency entrance; a construction-site kit (crane mast base, rebar, bamboo scaffolding, brick pallet,
 *  sand pile, "CÔNG TRƯỜNG" hoarding, mortar tray, safety sign, workers' shack, road dig); a factory kit (sewing line,
 *  conveyor, press, forklift, time clock, pallet racks, canteen counter); civic offices (UBND front, one-stop counter,
 *  defendant's dock, ward loudspeaker pole, notice case); barracks bunks, sentry box, gatehouse barrier, prison visiting
 *  booth; a scrap depot heap, motorbike repair shop, car-wash bay, substation and water tower. Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF_D, METAL, METAL_D, type PropDef, PAPER, RED, RED_D, STONE, STONE_D, STONE_L, Steam, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, BAMBOO, BAMBOO_D, L, Tyre, Bricks, Planks, rep, range, s } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, Tuft, dk, lt, pick } from "./mat";

const GOVY = "#E9C35A", GLASS = "#8FB9D2", GLASS_D = "#3E5868", OLIVE = "#5E6B3A", RUST = "#8A4E2C", STEELB = "#2F5F9E", SAFETY = "#F2B705";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (wire, rope, hose): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const Txt = (x: number, y: number, size: number, str: string, fill = WHITE, weight = 900) =>
  <text x={x} y={y} textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight={weight} fontSize={size} fill={fill}>{str}</text>;
/** a five-point star path */
const starD = (x: number, y: number, r: number) => range(10).map((i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r;
  return `${i ? "L" : "M"} ${(x + rr * Math.cos(a)).toFixed(1)} ${(y + rr * Math.sin(a)).toFixed(1)}`;
}).join(" ") + " Z";
const Star = (x: number, y: number, r: number, c = YELLOW, sw = 3) => <path d={starD(x, y, r)} fill={c} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />;
/** round emblem: gold ring, red disc, yellow star */
const Emblem = (x: number, y: number, r: number) => (
  <g><circle cx={x} cy={y} r={r} fill={GOLD} {...s} strokeWidth={5} /><circle cx={x} cy={y} r={r * 0.78} fill={RED} stroke={INK} strokeWidth={3} />{Star(x, y, r * 0.6)}</g>
);
/** a red flag with a yellow star, top-left corner at (x, y), waving */
const Flag = (x: number, y: number, w: number, h: number, t: number) => {
  const a = 8 * Math.sin(t * 2.4), b = 8 * Math.sin(t * 2.4 + 1.6);
  return (
    <g>
      <path d={`M ${x} ${y} Q ${x + w * 0.5} ${y + a} ${x + w} ${y + b} L ${x + w} ${y + h + b} Q ${x + w * 0.5} ${y + h + a} ${x} ${y + h} Z`} fill={RED} {...s} strokeWidth={5} />
      {Star(x + w * 0.5, y + h * 0.5 + (a + b) * 0.3, h * 0.3, YELLOW, 2.5)}
    </g>
  );
};
/** a hard hat sitting at (x, y) (rim), half-width r */
const Hat = (x: number, y: number, r: number, c = SAFETY) => (
  <g>
    <path d={`M ${x - r * 0.8} ${y - 4} Q ${x - r * 0.8} ${y - r * 1.1} ${x} ${y - r * 1.12} Q ${x + r * 0.8} ${y - r * 1.1} ${x + r * 0.8} ${y - 4} Z`} fill={c} {...s} strokeWidth={5} />
    <path d={`M ${x - 6} ${y - r * 1.1} L ${x - 6} ${y - 6} M ${x + 6} ${y - r * 1.1} L ${x + 6} ${y - 6}`} stroke={dk(c, 0.3)} strokeWidth={3} />
    <rect x={x - r} y={y - 8} width={r * 2} height={12} rx={6} fill={c} {...s} strokeWidth={4} />
    <path d={`M ${x - r * 0.55} ${y - r * 0.7} Q ${x - r * 0.4} ${y - r * 0.95} ${x - r * 0.1} ${y - r}`} fill="none" stroke={lt(c, 0.5)} strokeWidth={4} strokeLinecap="round" />
  </g>
);
/** a cardboard carton (x, y = top-left) */
const Carton = (x: number, y: number, w: number, h: number, c = "#C89A5E") => (
  <g>{Box(x, y, w, h, c, { sw: 5 })}<path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h * 0.35}`} stroke={dk(c, 0.35)} strokeWidth={4} /><rect x={x + w * 0.15} y={y + h * 0.55} width={w * 0.3} height={h * 0.18} fill={WHITE} stroke={INK} strokeWidth={2} /></g>
);
/** alternating stripes along a horizontal bar (x, y, w, h) */
const Stripes = (x: number, y: number, w: number, h: number, a: string, b: string, n: number, sw = 5) => (
  <g>{rep(range(n), (i) => <rect x={x + (i * w) / n} y={y} width={w / n} height={h} fill={i % 2 ? b : a} />)}<rect x={x} y={y} width={w} height={h} fill="none" {...s} strokeWidth={sw} /></g>
);
/** a traffic cone standing at x, height h */
const Cone = (x: number, h = 150) => (
  <g>
    {Box(x - h * 0.36, -16, h * 0.72, 16, "#E2552A", { sw: 4, flat: true })}
    <path d={`M ${x - h * 0.26} -16 L ${x - 9} ${-h} L ${x + 9} ${-h} L ${x + h * 0.26} -16 Z`} fill="#F26A2E" {...s} strokeWidth={5} />
    <path d={`M ${x - h * 0.2} ${-h * 0.36} L ${x + h * 0.2} ${-h * 0.36} L ${x + h * 0.15} ${-h * 0.56} L ${x - h * 0.15} ${-h * 0.56} Z`} fill={WHITE} stroke={INK} strokeWidth={3} />
  </g>
);
/** a lattice column (crane mast / tower leg pair) between x0 and x1, from y0 (bottom) up to y1, n panels */
const Lattice = (x0: number, x1: number, y0: number, y1: number, n: number, c: string, w = 14) => {
  const step = (y0 - y1) / n;
  return (
    <g>
      {rep(range(n), (i) => { const a = y0 - i * step, b = a - step;
        return <g>{Stroke(`M ${x0} ${a} L ${x1} ${b}`, dk(c, 0.1), w * 0.45, 5)}{Stroke(`M ${x0} ${b} L ${x1} ${b}`, c, w * 0.5, 5)}</g>; })}
      {Rod(x0, y0, x0, y1, c, w)}{Rod(x1, y0, x1, y1, c, w)}
    </g>
  );
};
/** a hanging shirt on a line at (x, y), swaying */
const Shirt = (x: number, y: number, c: string, t: number, ph = 0) => (
  <g transform={`rotate(${sway(t, 4, ph)} ${x} ${y})`}>
    <path d={`M ${x - 34} ${y} L ${x - 50} ${y + 26} L ${x - 34} ${y + 34} L ${x - 30} ${y + 90} L ${x + 30} ${y + 90} L ${x + 34} ${y + 34} L ${x + 50} ${y + 26} L ${x + 34} ${y} Q ${x} ${y + 14} ${x - 34} ${y} Z`} fill={c} {...s} strokeWidth={4} />
  </g>
);
/** plastic stool at x */
const Stool = (x: number, c: string, h = 130) => (
  <g>
    <path d={`M ${x - 46} 0 L ${x - 36} ${-h + 16} L ${x + 36} ${-h + 16} L ${x + 46} 0 L ${x + 30} 0 L ${x} ${-h * 0.4} L ${x - 30} 0 Z`} fill={c} {...s} strokeWidth={5} />
    {Box(x - 48, -h, 96, 20, lt(c, 0.1), { rx: 6, sw: 5 })}
  </g>
);

export const EXTRA26: Record<string, PropDef> = {
  // ── police, fire, emergency ─────────────────────────────────────────────────
  "ward-police-station-front": { d: "front of a ward police station: yellow government building, red sign band \"CÔNG AN PHƯỜNG\", emblem, glass doors and barred windows (trụ sở công an phường)", r: "blocking",
    g: { w: 920, h: 780 },
    b: (t, v, night) => {
      const c = pick(v, [GOVY, "#E6B94E", "#EFCB6B"]), win = night ? "#FFD98A" : GLASS;
      return (
        <g>
          {Box(-440, -620, 880, 620, c)}
          {Box(-200, -760, 400, 150, c)}
          {Box(-220, -620, 440, 22, lt(c, 0.25), { sw: 5 })}
          {Emblem(0, -690, 50)}
          {Box(-460, -640, 920, 34, lt(c, 0.22), { sw: 6 })}
          {Box(-310, -590, 620, 86, RED)}
          {Txt(0, -530, 54, "CÔNG AN PHƯỜNG", YELLOW)}
          {night && Glow(0, -240, 260, "#FFD27A", 0.8)}
          {Box(-140, -450, 280, 410, GLASS_D)}
          {rep([-1, 1], (d) => <g>
            {Box(d > 0 ? 4 : -126, -436, 122, 396, win, { sw: 5 })}
            {L(`M ${d * 18} -260 L ${d * 18} -200`, 8, METAL)}
            {Glint(d * 65 - 30, -380, 0.9)}
          </g>)}
          {rep([-1, 1], (d) => <g>
            {Box(d > 0 ? 220 : -380, -460, 160, 230, win)}
            {rep(range(5), (i) => L(`M ${(d > 0 ? 220 : -380) + 27 + i * 27} -456 L ${(d > 0 ? 220 : -380) + 27 + i * 27} -234`, 5, DARK))}
            {Box(d > 0 ? 206 : -394, -236, 188, 18, lt(c, 0.2), { sw: 5 })}
          </g>)}
          {Box(160, -360, 46, 70, WHITE, { sw: 4, flat: true })}
          {Box(-180, -40, 360, 20, STONE_L, { sw: 5 })}
          {Box(-210, -20, 420, 20, STONE, { sw: 5 })}
          {Box(-460, -40, 280, 40, STONE_D, { sw: 5 })}{Box(180, -40, 280, 40, STONE_D, { sw: 5 })}
        </g>
      );
    } },
  "police-front-desk": { d: "police station front desk with an emblem plate and \"TIẾP DÂN\" sign, logbook, desk phone and pen cup (bàn tiếp dân công an)", r: "counter seat table_set",
    g: { w: 640, h: 400, seat: 160, front: true },
    b: () => <g />,
    f: (_t, v) => {
      const c = pick(v, ["#3D5E86", WOOD, "#556B7E"]);
      return (
        <g>
          {Box(-300, -300, 600, 300, c, { grain: c === WOOD ? "v" : undefined })}
          {Box(-320, -326, 640, 30, lt(c, 0.25), { sw: 6 })}
          {Emblem(-170, -170, 56)}
          {Box(-70, -210, 300, 80, CREAM, { sw: 5 })}
          {Txt(80, -156, 44, "TIẾP DÂN", RED_D)}
          {Box(-300, -26, 600, 26, dk(c, 0.3), { sw: 5, flat: true })}
          <path d="M -250 -326 L -244 -350 L -130 -354 L -130 -326 Z M -130 -326 L -130 -354 L -16 -350 L -10 -326 Z" fill={PAPER} {...s} strokeWidth={4} />
          {L("M -230 -340 L -150 -342 M -110 -342 L -30 -340", 3, "#7A7468")}
          {Box(40, -360, 110, 34, DARK, { rx: 8, sw: 5 })}
          <path d="M 36 -362 Q 40 -392 95 -392 Q 150 -392 154 -362 Q 140 -374 95 -374 Q 50 -374 36 -362 Z" fill={DARK} {...s} strokeWidth={4} />
          <path d="M 210 -326 L 214 -382 L 256 -382 L 260 -326 Z" fill={STEELB} {...s} strokeWidth={4} />
          {rep([222, 236, 248], (x, i) => L(`M ${x} -382 L ${x + (i - 1) * 6} -420`, 5, pick(i, [RED, INK, STEELB])))}
        </g>
      );
    } },
  "csgt-checkpoint-tent": { d: "traffic police roadside checkpoint: canopy tent with \"CSGT\" valance, folding table with papers and a speed gun, a red stop sign and cones (chốt kiểm tra CSGT)", r: "blocking",
    g: { w: 760, h: 640 },
    b: (t, v) => {
      const c = pick(v, ["#E2B33A", "#2C4E8A", "#2E7D4F"]), fl = 4 * Math.sin(t * 2.2);
      return (
        <g>
          {rep([-300, 300], (x) => Rod(x, 0, x, -470, METAL, 10))}
          {Shape("M -330 -470 L -230 -610 L 230 -610 L 330 -470 Z", c, { hi: "M -300 -478 L -222 -596" })}
          <path d={`M -330 -470 L 330 -470 L 330 ${-410 + fl} Q 0 ${-404 - fl} -330 ${-410 + fl} Z`} fill={dk(c, 0.15)} {...s} strokeWidth={5} />
          {Txt(0, -424, 50, "CSGT", c === "#E2B33A" ? "#1E3A7A" : YELLOW)}
          {Stool(-80, "#2F7FD0", 120)}
          {Box(-200, -240, 300, 22, "#D9D4C6", { sw: 5 })}
          {rep([-180, 80], (x) => Rod(x, -220, x, 0, METAL_D, 8))}
          {Box(-170, -262, 90, 22, PAPER, { sw: 3, flat: true })}
          <path d="M -40 -244 L -40 -270 L 20 -282 L 30 -262 L 0 -256 L 0 -244 Z" fill={DARK} {...s} strokeWidth={4} />
          <circle cx={26} cy={-272} r={8} fill="#FF4A3A" stroke={INK} strokeWidth={2} />
          {Rod(210, 0, 210, -330, METAL, 10)}
          <circle cx={210} cy={-370} r={56} fill={RED} {...s} strokeWidth={6} />
          <circle cx={210} cy={-370} r={44} fill="none" stroke={WHITE} strokeWidth={5} />
          {Txt(210, -360, 28, "DỪNG", WHITE)}
          {Box(160, -40, 100, 40, STONE_D, { sw: 5 })}
          {Cone(-270, 140)}{Cone(320, 130)}
        </g>
      );
    } },
  "fire-station-bay": { d: "fire station truck bay: roll-up door half open over the front of a red fire engine with a flashing light bar, \"PCCC 114\" sign (nhà xe đội cảnh sát PCCC)", r: "blocking",
    g: { w: 920, h: 840 },
    b: (t, v, night) => {
      const wall = pick(v, ["#E9E2D2", "#D9C9A8", "#C9B39A"]), door = 150 + 30 * Math.sin(t * 0.5), on = Math.sin(t * 8) > 0;
      return (
        <g>
          {Box(-450, -840, 900, 840, wall)}
          {Box(-410, -820, 820, 90, RED)}
          {Txt(-60, -760, 50, "CẢNH SÁT PCCC", WHITE)}
          <circle cx={320} cy={-775} r={36} fill={WHITE} {...s} strokeWidth={4} />
          {Txt(320, -762, 32, "114", RED)}
          {Box(-360, -650, 720, 650, "#2A2E35")}
          {night && Glow(0, -300, 340, "#FFE6A8", 0.5)}
          {Shape("M -250 -60 L -250 -420 Q -250 -450 -220 -450 L 220 -450 Q 250 -450 250 -420 L 250 -60 Z", RED, { hi: "M -232 -90 L -232 -420" })}
          {Box(-210, -430, 420, 130, night ? "#5E7A8A" : GLASS, { rx: 10, sw: 6 })}
          {Glint(-170, -340, 1.1)}
          {L("M 0 -430 L 0 -300", 6)}
          {Box(-200, -260, 400, 100, "#B8BEC6", { sw: 5 })}
          {rep(range(7), (i) => L(`M ${-180 + i * 60} -252 L ${-180 + i * 60} -168`, 4, METAL_D))}
          {rep([-1, 1], (d) => <g>{night && Glow(d * 200, -210, 80, "#FFF2B0", 1)}<circle cx={d * 200} cy={-210} r={30} fill={night ? "#FFF6C8" : "#F4EFD8"} {...s} strokeWidth={5} /></g>)}
          {Box(-270, -150, 540, 60, METAL, { rx: 8 })}
          {Txt(0, -108, 34, "114", WHITE)}
          {rep([-1, 1], (d) => <g>{Glow(d * 70, -470, 70, d < 0 ? "#FF3A2A" : "#3A7AFF", (on === d < 0 ? 1 : 0.15) * (night ? 1.4 : 0.8))}
            {Box(d < 0 ? -130 : 10, -486, 120, 34, (on === d < 0) ? (d < 0 ? "#FF5A4A" : "#5A9AFF") : (d < 0 ? RED_D : "#2A4A8A"), { rx: 10, sw: 5 })}</g>)}
          {Tyre(-180, -40, 46)}{Tyre(180, -40, 46)}
          {Box(-360, -650, 720, door, "#C9CDD3")}
          {rep(range(Math.floor(door / 30)), (i) => L(`M -356 ${-650 + 30 * (i + 1)} L 356 ${-650 + 30 * (i + 1)}`, 3, METAL_D))}
          {Box(-380, -660, 760, 24, dk(wall, 0.15), { sw: 5 })}
          {rep([-1, 1], (d) => Box(d > 0 ? 360 : -450, -660, 90, 660, lt(wall, 0.1), { sw: 6 }))}
          {Stripes(-360, -14, 720, 14, SAFETY, INK, 12, 4)}
        </g>
      );
    } },
  "fire-hose-cabinet": { d: "red fire-hose cabinet on a stand with a glass door, coiled hose and nozzle, two extinguishers below (tủ chữa cháy)", r: "",
    g: { w: 320, h: 640 },
    b: (_t, _v, night) => (
      <g>
        {rep([-100, 100], (x) => Rod(x, 0, x, -220, METAL_D, 12))}
        {Box(-135, -620, 270, 400, RED)}
        {Box(-110, -590, 220, 270, night ? "#6A2A2A" : "#E8D9D0", { sw: 5 })}
        {rep([46, 36, 26], (r, i) => <circle cx={0} cy={-470} r={r * 2} fill="none" stroke={INK} strokeWidth={i ? 22 : 26} />)}
        {rep([46, 36, 26], (r) => <circle cx={0} cy={-470} r={r * 2} fill="none" stroke={CREAM} strokeWidth={14} />)}
        <circle cx={0} cy={-470} r={22} fill={RED_D} {...s} strokeWidth={4} />
        <path d="M 60 -400 L 90 -360 L 82 -350 L 52 -392 Z" fill={GOLD} {...s} strokeWidth={4} />
        {Glint(-90, -360, 1)}
        {L("M -110 -320 L 110 -320", 5)}
        {Txt(0, -278, 30, "CHỮA CHÁY", WHITE)}
        {Txt(0, -238, 26, "114", YELLOW)}
        {rep([-56, 56], (x) => <g>
          <path d={`M ${x - 26} 0 L ${x - 26} -126 Q ${x - 26} -146 ${x} -148 Q ${x + 26} -146 ${x + 26} -126 L ${x + 26} 0 Z`} fill={RED} {...s} strokeWidth={5} />
          {Box(x - 14, -172, 28, 24, DARK, { sw: 4, flat: true })}
          {Stroke(`M ${x + 12} -164 Q ${x + 40} -150 ${x + 34} -96`, DARK, 5, 4)}
          <rect x={x - 18} y={-100} width={36} height={40} fill={WHITE} stroke={INK} strokeWidth={2.5} />
        </g>)}
      </g>
    ) },
  "firefighter-gear-rack": { d: "firefighters' turnout-gear rack: coats with reflective stripes on hooks, helmets on the shelf, boots with trousers ready to step into (giá quần áo lính cứu hỏa)", r: "",
    g: { w: 640, h: 660 },
    b: (t, v) => {
      const coat = pick(v, ["#C9A64A", "#3A4A5C", "#B8823A"]);
      return (
        <g>
          {rep([-300, 300], (x) => Rod(x, 0, x, -640, METAL_D, 14))}
          {Box(-310, -560, 620, 18, METAL, { sw: 5 })}
          {Box(-310, -190, 620, 16, METAL, { sw: 5 })}
          {rep([-190, 0, 190], (x, i) => <g>
            {Hat(x, -560, 62, pick(i + (v ?? 0), [YELLOW, RED, WHITE]))}
            <g transform={`rotate(${sway(t, 1.2, i)} ${x} -530)`}>
              <circle cx={x} cy={-530} r={8} fill={METAL_D} stroke={INK} strokeWidth={3} />
              {Shape(`M ${x - 40} -520 L ${x - 82} -490 L ${x - 84} -300 L ${x + 84} -300 L ${x + 82} -490 L ${x + 40} -520 Q ${x} -500 ${x - 40} -520 Z`, coat, { hi: `M ${x - 70} -480 L ${x - 70} -320` })}
              {rep([-420, -350], (y) => <rect x={x - 82} y={y} width={164} height={16} fill="#E8F04A" stroke={INK} strokeWidth={3} />)}
              {L(`M ${x} -508 L ${x} -302`, 4)}
            </g>
            {rep([-1, 1], (d) => <g>
              {Box(x + d * 30 - (d > 0 ? 0 : 52), -170, 52, 140, coat, { sw: 4 })}
              <path d={`M ${x + d * 30 - (d > 0 ? 0 : 52)} -30 L ${x + d * 30 - (d > 0 ? 0 : 52)} -2 L ${x + d * 30 + (d > 0 ? 70 : 18)} -2 Q ${x + d * 30 + (d > 0 ? 76 : 24)} -30 ${x + d * 30 + (d > 0 ? 52 : 0)} -40 L ${x + d * 30 + (d > 0 ? 52 : 0)} -30 Z`} fill={DARK} {...s} strokeWidth={4} />
            </g>)}
            {rep([-140, -110], (y) => <rect x={x - 82} y={y} width={164} height={12} fill="#E8F04A" stroke={INK} strokeWidth={2.5} />)}
          </g>)}
        </g>
      );
    } },
  "ambulance-bay-entrance": { d: "hospital emergency entrance: canopy with a red \"CẤP CỨU\" sign and cross, sliding glass doors, kerb ramp (lối vào khoa cấp cứu)", r: "blocking",
    g: { w: 940, h: 780 },
    b: (t, v, night) => {
      const wall = pick(v, ["#F1EEE6", "#E4EDF0", "#EFE6D6"]), open = 30 + 30 * Math.max(0, Math.sin(t * 0.8));
      return (
        <g>
          {Box(-400, -700, 800, 700, wall)}
          {rep([-1, 1], (d) => <g>{Box(d > 0 ? 300 : -380, -560, 80, 200, GLASS, { sw: 5 })}{Glint(d * 340 - 20, -500, 0.8)}</g>)}
          {night && Glow(0, -250, 260, "#E8F4FF", 0.7)}
          {Box(-200, -470, 400, 450, "#7A8A94")}
          {Box(-200 - open, -460, 200, 440, night ? "#BFE0F2" : GLASS, { sw: 5 })}
          {Box(open, -460, 200, 440, night ? "#BFE0F2" : GLASS, { sw: 5 })}
          {Glint(-160 - open, -400, 1)}{Glint(open + 40, -400, 1)}
          {rep([-440, 440], (x) => Rod(x, -20, x, -560, WHITE, 18))}
          {Box(-470, -620, 940, 70, lt(wall, 0.1))}
          {night && Glow(0, -660, 220, "#FF4A4A", 0.7)}
          {Box(-240, -700, 480, 90, night ? "#FFF6F0" : WHITE, { sw: 6 })}
          {Txt(40, -638, 58, "CẤP CỨU", RED)}
          <path d="M -210 -676 L -186 -676 L -186 -664 L -174 -664 L -174 -640 L -186 -640 L -186 -628 L -210 -628 L -210 -640 L -222 -640 L -222 -664 L -210 -664 Z" fill={RED} stroke={INK} strokeWidth={3} transform="translate(5 -2) scale(1.2) translate(33 107)" />
          {Box(-470, -20, 940, 20, STONE_L, { sw: 5 })}
          {Stripes(-120, -20, 240, 20, SAFETY, INK, 8, 4)}
        </g>
      );
    } },
  // ── construction site ───────────────────────────────────────────────────────
  "crane-mast-base": { d: "foot of a tower crane: yellow lattice mast with a ladder rising off the top, on stacked concrete ballast blocks inside a little fence (chân cần cẩu tháp)", r: "blocking",
    g: { w: 560, h: 960 },
    b: (_t, v) => {
      const c = pick(v, [SAFETY, "#E8C21A", "#D9534A"]);
      return (
        <g>
          {Lattice(-110, 110, -170, -960, 6, c, 22)}
          {rep(range(22), (i) => L(`M -30 ${-180 - i * 36} L 30 ${-180 - i * 36}`, 5, METAL_D))}
          {Rod(-30, -170, -30, -960, METAL_D, 7)}{Rod(30, -170, 30, -960, METAL_D, 7)}
          {Box(-240, -120, 480, 60, STONE, { sw: 6 })}{Box(-200, -170, 400, 50, STONE_L, { sw: 6 })}
          {Box(-270, -60, 540, 60, dk(STONE, 0.05), { sw: 6 })}
          {rep([-1, 1], (d) => <g>{Rod(d * 260, 0, d * 260, -200, METAL, 8)}{Stripes(d > 0 ? 160 : -260, -200, 100, 22, RED, WHITE, 4, 4)}</g>)}
          {Box(-80, -110, 160, 46, WHITE, { sw: 4, flat: true })}
          {Txt(0, -76, 30, "CẤM VÀO", RED)}
        </g>
      );
    } },
  "rebar-bundles": { d: "bundles of rusty steel rebar tied with wire, stacked on timber sleepers on a building site (bó sắt thép xây dựng)", r: "",
    g: { w: 680, h: 240 },
    b: (_t, v) => {
      const c = pick(v, [RUST, "#6E6A66", "#9A5A34"]);
      const bundle = (y: number, x0: number, x1: number) => (
        <g>
          {Box(x0, y, x1 - x0, 60, c, { rx: 28, sw: 5 })}
          {rep(range(4), (i) => L(`M ${x0 + 24} ${y + 12 + i * 12} L ${x1 - 24} ${y + 12 + i * 12}`, 2.5, dk(c, 0.4)))}
          {rep([x0 + 60, (x0 + x1) / 2, x1 - 60], (x) => <rect x={x - 5} y={y - 2} width={10} height={64} fill="#4A4642" stroke={INK} strokeWidth={2.5} />)}
          {rep(range(6), (i) => <circle cx={x0 + 12 + (i % 3) * 14} cy={y + 18 + Math.floor(i / 3) * 22} r={6} fill={lt(c, 0.25)} stroke={INK} strokeWidth={2} />)}
        </g>
      );
      return (
        <g>
          {rep([-240, 0, 240], (x) => Box(x - 30, -40, 60, 40, WOOD, { sw: 5 }))}
          {bundle(-100, -330, 20)}{bundle(-100, -10, 330)}
          {bundle(-160, -250, 250)}
          {bundle(-220, -150, 300)}
        </g>
      );
    } },
  "bamboo-scaffold-facade": { d: "unfinished brick house wall with bamboo scaffolding lashed with wire, plank walkways and a hanging bucket (giàn giáo tre)", r: "blocking",
    g: { w: 800, h: 940 },
    b: (t) => (
      <g>
        {Box(-300, -800, 600, 800, "#C2603E")}
        {Bricks(-300, -800, 600, 800, 40, 90)}
        {Box(-110, -620, 220, 250, "#3A2C26", { sw: 6 })}
        {Box(-300, -820, 600, 30, STONE_L, { sw: 5 })}
        {rep([-260, -520, -780], (y) => <g>
          {Rod(-380, y + 14, 380, y + 14, BAMBOO, 12)}
          {Box(-370, y - 12, 740, 22, WOOD_L, { sw: 5 })}
        </g>)}
        {rep([-360, -120, 120, 360], (x) => <g>
          {Rod(x, 0, x, -920, BAMBOO, 16)}
          {rep(range(6), (i) => L(`M ${x - 10} ${-80 - i * 150} L ${x + 10} ${-80 - i * 150}`, 4, BAMBOO_D))}
          {rep([-260, -520, -780], (y) => L(`M ${x - 12} ${y + 2} L ${x + 12} ${y + 26} M ${x + 12} ${y + 2} L ${x - 12} ${y + 26}`, 4, METAL_D))}
        </g>)}
        {Stroke("M -360 -900 L -120 -300", BAMBOO, 10, 6)}
        <g transform={`rotate(${sway(t, 3)} 240 -780)`}>
          {L("M 240 -780 L 240 -560", 3)}
          <path d="M 210 -560 L 270 -560 L 262 -500 L 218 -500 Z" fill="#3A3F47" {...s} strokeWidth={4} />
        </g>
      </g>
    ) },
  "brick-pallet-stack": { d: "stack of red clay bricks on a wooden pallet at a building site (pa-lét gạch)", r: "",
    g: { w: 380, h: 360 },
    b: (_t, v) => {
      const c = pick(v, ["#C2603E", "#B5532F", "#CF7048"]);
      return (
        <g>
          {Box(-180, -44, 360, 44, WOOD, { sw: 5 })}
          {rep([-110, 50], (x) => <rect x={x} y={-30} width={60} height={22} fill="#3A2C26" />)}
          {rep(range(7), (r) => rep(range(4), (i) => {
            const off = r % 2 ? 40 : 0, x = -170 + off + i * 80;
            return x + 76 > 175 ? null : <rect x={x} y={-84 - r * 40} width={80} height={40} fill={[c, dk(c, 0.1), lt(c, 0.1)][(r + i) % 3]} stroke={INK} strokeWidth={4} />;
          }))}
          <rect x={-170} y={-324} width={330} height={280} fill="none" {...s} strokeWidth={6} />
          {rep([-90, 70], (x) => <rect x={x} y={-326} width={10} height={284} fill="#E8E2D2" stroke={INK} strokeWidth={2} />)}
        </g>
      );
    } },
  "sand-pile-shovel": { d: "heap of yellow building sand with a shovel stuck in it, a grey gravel heap behind (đống cát, đá xây dựng)", r: "beside",
    g: { w: 560, h: 300 },
    b: (_t, v) => {
      const sand = pick(v, ["#E3C27A", "#D9B068", "#EACB8A"]);
      return (
        <g>
          {Shape("M 0 0 Q 80 -200 150 -210 Q 220 -200 275 0 Z", "#8E9196", { shade: "M 180 -150 Q 220 -100 275 0 L 200 0 Z" })}
          {rep(range(14), (i) => <circle cx={60 + (i * 37) % 190} cy={-20 - ((i * 53) % 150) * (1 - Math.abs(((60 + (i * 37) % 190) - 150) / 160))} r={7} fill={STONE_D} stroke={INK} strokeWidth={2} />)}
          {Shape("M -275 0 Q -200 -230 -60 -240 Q 60 -220 140 0 Z", sand, { shade: "M 40 -170 Q 100 -100 140 0 L 60 0 Z", hi: "M -230 -50 Q -180 -190 -80 -222" })}
          {rep(range(9), (i) => <circle cx={-220 + i * 40} cy={-40 - (i % 3) * 50 - (i > 2 && i < 7 ? 60 : 0)} r={3} fill={dk(sand, 0.3)} />)}
          {Rod(-120, -190, 30, -290, WOOD_L, 12)}
          <path d="M -150 -220 L -190 -150 Q -170 -110 -120 -130 L -96 -186 Z" fill={METAL} {...s} strokeWidth={5} />
          <path d="M 18 -300 L 52 -284 M 30 -296 L 44 -272" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    } },
  "construction-hoarding": { d: "blue corrugated-metal construction-site fence with a board \"CÔNG TRƯỜNG ĐANG THI CÔNG\" and warning signs (hàng rào tôn công trường)", r: "blocking",
    g: { w: 1040, h: 520 },
    b: (_t, v) => {
      const c = pick(v, [STEELB, "#2E7D4F", "#E9E4D8"]);
      return (
        <g>
          {Box(-500, -440, 1000, 440, c)}
          {rep(range(33), (i) => L(`M ${-485 + i * 30} -436 L ${-485 + i * 30} -4`, 3, dk(c, 0.35)))}
          {rep([-500, -250, 0, 250, 500], (x) => Rod(x, 0, x, -470, METAL_D, 12))}
          {Stripes(-500, -40, 1000, 40, RED, WHITE, 20, 5)}
          {Box(-280, -400, 560, 220, WHITE)}
          {Box(-280, -400, 560, 70, RED)}
          {Txt(0, -348, 48, "CÔNG TRƯỜNG", YELLOW)}
          {Txt(0, -268, 40, "ĐANG THI CÔNG", RED)}
          {Txt(0, -210, 24, "XIN LỖI VÌ SỰ BẤT TIỆN", DARK, 700)}
          {rep([-390, 390], (x) => <g>
            <path d={`M ${x} -380 L ${x + 62} -270 L ${x - 62} -270 Z`} fill={SAFETY} {...s} strokeWidth={5} />
            {Txt(x, -286, 66, "!", INK)}
          </g>)}
        </g>
      );
    } },
  "mortar-tray-hoe": { d: "wooden mortar-mixing tray full of grey mortar with a hoe, a bucket and a cement sack \"XI MĂNG\" (máng trộn vữa)", r: "beside",
    g: { w: 560, h: 280 },
    b: (_t, v) => (
      <g>
        {Rod(-40, -100, -180, -270, WOOD_L, 10)}
        <path d="M -16 -82 L -70 -60 L -62 -120 L -34 -128 Z" fill={METAL_D} {...s} strokeWidth={4} />
        {Shape("M -260 -100 L -230 0 L 70 0 L 100 -100 Z", WOOD, { hi: "M -248 -90 L 88 -90" })}
        <path d="M -250 -96 Q -80 -126 90 -96 Z" fill="#8A8C8E" {...s} strokeWidth={4} />
        {Shape("M 130 0 L 124 -150 Q 140 -170 200 -170 Q 260 -170 268 -150 L 262 0 Z", pick(v, ["#E8E2D2", "#D9CFB8", "#F1EDE0"]), { hi: "M 140 -140 L 140 -20" })}
        {Box(150, -120, 96, 60, "#3D6B8F", { sw: 3, flat: true })}
        {Txt(198, -82, 22, "XI MĂNG", WHITE)}
        {Stitch("M 128 -150 Q 196 -138 266 -150", INK, 3)}
        <path d="M 168 -6 L 160 -70 L 236 -70 L 228 -6 Z" fill="#3A3F47" transform="translate(40 0)" {...s} strokeWidth={4} />
        <path d="M 208 -70 Q 238 -106 268 -70" fill="none" stroke={INK} strokeWidth={4} />
      </g>
    ) },
  "site-safety-sign": { d: "green construction-site safety board \"AN TOÀN LÀ TRÊN HẾT\" on two posts, a rail of hard hats hung below (bảng an toàn lao động)", r: "",
    g: { w: 480, h: 640 },
    b: () => (
      <g>
        {rep([-190, 190], (x) => Rod(x, 0, x, -620, METAL_D, 14))}
        {Box(-220, -620, 440, 300, "#2E7D4F")}
        <rect x={-204} y={-604} width={408} height={268} fill="none" stroke={WHITE} strokeWidth={5} />
        <circle cx={0} cy={-545} r={36} fill={WHITE} {...s} strokeWidth={4} />
        <path d="M -8 -565 L 8 -565 L 8 -553 L 20 -553 L 20 -537 L 8 -537 L 8 -525 L -8 -525 L -8 -537 L -20 -537 L -20 -553 L -8 -553 Z" fill="#2E7D4F" />
        {Txt(0, -450, 46, "AN TOÀN", WHITE)}
        {Txt(0, -390, 40, "LÀ TRÊN HẾT", YELLOW)}
        {Box(-200, -210, 400, 16, WOOD, { sw: 4 })}
        {rep([-130, 0, 130], (x, i) => <g>{L(`M ${x} -200 L ${x} -150`, 4)}{Hat(x, -100, 54, pick(i, [SAFETY, WHITE, "#2F7FD0"]))}</g>)}
      </g>
    ) },
  "site-worker-shack": { d: "construction workers' shack (lán trại): plywood walls, corrugated tin roof weighed down with bricks, a door, laundry drying under the eave", r: "blocking",
    g: { w: 800, h: 640 },
    b: (t, v, night) => {
      const roof = pick(v, ["#5E86A8", "#8A6A54", "#9AA3A8"]);
      return (
        <g>
          {Box(-360, -470, 720, 470, "#C9A46A")}
          {Planks(-360, -470, 720, 470, 8, true)}
          {Box(-300, -390, 150, 390, "#8A6A44", { grain: "v" })}
          <circle cx={-170} cy={-200} r={8} fill={METAL_D} stroke={INK} strokeWidth={3} />
          {night && Glow(160, -300, 120, "#FFD27A", 1)}
          {Box(80, -380, 170, 130, night ? "#FFD98A" : "#3A3330", { sw: 6 })}
          {L("M 165 -380 L 165 -250", 4)}
          {Shape("M -400 -470 L -380 -580 L 380 -560 L 400 -470 Z", roof, { hi: "M -380 -488 L -364 -566" })}
          {rep(range(14), (i) => L(`M ${-370 + i * 55} -476 L ${-356 + i * 55} -574`, 3, dk(roof, 0.35)))}
          {rep([-240, 30, 260], (x) => <rect x={x} y={-600} width={56} height={28} fill="#C2603E" stroke={INK} strokeWidth={4} transform={`rotate(1.5 ${x} -586)`} />)}
          {L("M -360 -460 L 340 -450", 3)}
          {rep([[-40, "#3D6B8F"], [60, "#E8893A"], [300, "#F4F1EA"]] as const, ([x, c], i) => Shirt(x, -458, c, t, i))}
          {Box(280, -170, 90, 170, "#2F7FD0", { rx: 12, sw: 5 })}
          {Tuft(-380, 0.9)}{Tuft(390, 0.8)}
        </g>
      );
    } },
  "roadworks-trench": { d: "road works: a heap of dug-up soil, a stack of drainage pipes, red-white plastic barricades with a blinking warning lamp (công trình đào đường)", r: "",
    g: { w: 800, h: 300 },
    b: (t, v, night) => {
      const on = Math.sin(t * 6) > 0;
      return (
        <g>
          {Shape("M -390 0 Q -320 -170 -200 -180 Q -100 -160 -40 0 Z", "#8A6A44", { shade: "M -110 -110 Q -60 -60 -40 0 L -120 0 Z" })}
          {rep(range(6), (i) => <ellipse cx={-320 + i * 50} cy={-40 - (i % 3) * 30} rx={14} ry={9} fill="#6E5236" stroke={INK} strokeWidth={2.5} />)}
          {rep([[230, -50], [330, -50], [280, -138]] as const, ([x, y]) => <g>
            <circle cx={x} cy={y} r={48} fill={pick(v, ["#E8E2D2", "#3D6B8F", "#C9C3B6"])} {...s} strokeWidth={6} />
            <circle cx={x} cy={y} r={32} fill="#3A3330" stroke={INK} strokeWidth={3} />
          </g>)}
          {rep([-130, 90], (x) => <g>
            <path d={`M ${x - 110} 0 L ${x - 96} -170 L ${x + 96} -170 L ${x + 110} 0 L ${x + 70} 0 L ${x + 60} -60 L ${x - 60} -60 L ${x - 70} 0 Z`} fill="#E8E2D2" {...s} strokeWidth={5} />
            {Stripes(x - 96, -170, 192, 60, RED, WHITE, 6, 5)}
          </g>)}
          {Glow(-130, -205, 70, "#FFB23A", on ? (night ? 1.4 : 0.8) : 0.1)}
          {Box(-150, -226, 40, 40, on ? "#FFC23A" : "#B8862A", { rx: 18, sw: 5 })}
        </g>
      );
    } },
  // ── factory & warehouse ─────────────────────────────────────────────────────
  "sewing-line-row": { d: "garment-factory sewing line: a long table with three industrial sewing machines whose needles bob, task lamps and cut fabric bundles (chuyền may)", r: "table table_set",
    g: { w: 1000, h: 440, seat: 240, front: true },
    b: () => <g />,
    f: (t, v, night) => {
      const fab = pick(v, ["#3D6B8F", "#C8352E", "#7C9A6A"]);
      return (
        <g>
          {rep([-460, -10, 460], (x) => Rod(x, -230, x, 0, METAL_D, 12))}
          {Rod(-460, -60, 460, -60, METAL_D, 8)}
          {rep([-320, 0, 320], (x, i) => <g>
            {Box(x - 40, -170, 80, 110, "#2A2E35", { rx: 8, sw: 4 })}
            {Box(x - 120, -270, 220, 26, fab, { sw: 4 })}
            {Shape(`M ${x - 110} -260 L ${x - 110} -310 L ${x - 80} -310 L ${x - 80} -370 Q ${x - 80} -390 ${x - 60} -390 L ${x + 80} -390 Q ${x + 100} -390 ${x + 100} -370 L ${x + 100} -260 Z`, "#E9E6DC", { hi: `M ${x - 64} -376 L ${x + 80} -376` })}
            <path d={`M ${x - 80} -300 L ${x + 60} -300 L ${x + 60} -260 L ${x - 80} -260 Z`} fill="#3A3F47" />
            <circle cx={x + 102} cy={-340} r={20} fill={METAL} {...s} strokeWidth={4} />
            {Rod(x - 96, -310, x - 96, -282 + 8 * Math.abs(Math.sin(t * 18 + i)), METAL, 5)}
            {Rod(x + 70, -390, x + 70, -430, METAL_D, 5)}
            <path d={`M ${x + 70} -430 Q ${x + 20} -440 ${x - 10} -410`} fill="none" stroke={INK} strokeWidth={5} />
            {night && Glow(x - 14, -400, 50, "#FFF2C0", 1)}
            <path d={`M ${x - 34} -416 L ${x + 6} -416 L ${x - 2} -400 L ${x - 26} -400 Z`} fill={night ? "#FFF2C0" : METAL} {...s} strokeWidth={3} />
            <ellipse cx={x + 40} cy={-406} rx={12} ry={6} fill={pick(i, [RED, WHITE, YELLOW])} stroke={INK} strokeWidth={2.5} />
          </g>)}
          {Box(-490, -250, 980, 22, WOOD_L, { sw: 6 })}
          {rep([-440, 140], (x, i) => <g>{rep(range(3), (k) => <rect x={x + k * 6} y={-282 - k * 12} width={110} height={14} fill={pick(i + k, [fab, lt(fab, 0.3), CREAM])} stroke={INK} strokeWidth={3} />)}</g>)}
        </g>
      );
    } },
  "conveyor-belt-line": { d: "factory roller conveyor belt on steel legs with cardboard boxes gliding along, side guide rails and a motor box (băng chuyền)", r: "",
    g: { w: 960, h: 400 },
    b: (t, v) => {
      const c = pick(v, [STEELB, "#3E7A6A", "#7A818C"]), span = 760;
      return (
        <g>
          {rep([-400, -130, 130, 400], (x) => Rod(x, 0, x, -230, METAL_D, 14))}
          {Box(-60, -170, 140, 100, c, { sw: 5 })}
          <circle cx={10} cy={-120} r={26} fill={METAL} stroke={INK} strokeWidth={4} />
          {Box(-460, -270, 920, 44, c)}
          {Box(-450, -290, 900, 24, DARK, { rx: 12, sw: 5 })}
          {rep(range(16), (i) => <circle cx={-440 + i * 58} cy={-248} r={9} fill={METAL} stroke={INK} strokeWidth={3} transform={`rotate(${t * 200} ${-440 + i * 58} -248)`} />)}
          {rep(range(4), (i) => { const x = -440 + ((t * 70 + i * (span / 4)) % span), sz = pick(i, [100, 80, 120]);
            return Carton(x, -290 - sz * 0.8, sz, sz * 0.8); })}
          {Rod(-450, -330, 450, -330, SAFETY, 8)}
          {rep([-440, 0, 440], (x) => Rod(x, -290, x, -330, METAL_D, 6))}
        </g>
      );
    } },
  "hydraulic-press-machine": { d: "heavy hydraulic stamping press: steel frame, ram pumping down onto a die, yellow-black warning stripes and a control box with buttons (máy dập thủy lực)", r: "blocking",
    g: { w: 440, h: 860 },
    b: (t, v, night) => {
      const c = pick(v, ["#3E7A6A", STEELB, "#C8642A"]), p = 0.5 - 0.5 * Math.cos(t * 2.2), ram = -600 + 300 * p ** 3;
      return (
        <g>
          {rep([-1, 1], (d) => Box(d > 0 ? 120 : -200, -760, 80, 600, c))}
          {Box(-210, -860, 420, 130, c)}
          {Box(-60, -740, 120, 60, METAL, { sw: 5 })}
          {Rod(0, -690, 0, ram, METAL, 50)}
          {Box(-120, ram, 240, 60, dk(c, 0.15))}
          {Box(-110, -210, 220, 40, METAL_D, { sw: 5 })}
          <path d="M -100 -210 L -100 -222 L 100 -222 L 100 -210 Z" fill={METAL} stroke={INK} strokeWidth={3} />
          {Box(-210, -170, 420, 170, dk(c, 0.1))}
          {Stripes(-210, -60, 420, 30, SAFETY, INK, 10, 4)}
          {Box(160, -520, 70, 120, "#E9E6DC", { rx: 6, sw: 5 })}
          {night && Glow(195, -490, 40, "#7CFF8A", 0.9)}
          <circle cx={195} cy={-490} r={12} fill="#3FC25A" stroke={INK} strokeWidth={3} />
          <circle cx={195} cy={-440} r={14} fill={RED} stroke={INK} strokeWidth={3} />
          {Txt(0, -780, 34, "200T", WHITE)}
        </g>
      );
    } },
  "forklift-pallet": { d: "yellow warehouse forklift with an overhead guard and an orange beacon, raising and lowering a pallet of cartons on its forks (xe nâng hàng)", r: "",
    g: { w: 680, h: 660 },
    b: (t, v, night) => {
      const c = pick(v, [SAFETY, "#E8893A", "#D9534A"]), lift = 50 + 140 * (0.5 - 0.5 * Math.cos(t * 1.2)), on = Math.sin(t * 7) > 0;
      return (
        <g>
          {Rod(-200, -260, -200, -560, DARK, 12)}{Rod(40, -300, 40, -560, DARK, 12)}
          {Rod(-210, -560, 60, -560, DARK, 12)}
          {Glow(-120, -590, 50, "#FF9A2A", on ? (night ? 1.4 : 0.8) : 0.1)}
          {Box(-140, -600, 40, 34, on ? "#FFAA3A" : "#B8642A", { rx: 12, sw: 4 })}
          {Shape("M -110 -260 L -110 -380 Q -60 -400 -30 -370 L -40 -260 Z", "#2A2E35")}
          {Rod(0, -320, -30, -400, DARK, 6)}
          <ellipse cx={-30} cy={-404} rx={30} ry={10} fill={DARK} {...s} strokeWidth={4} />
          {Shape("M -330 -60 L -330 -250 Q -330 -290 -280 -290 L -150 -290 L -130 -260 L 140 -260 L 150 -60 Z", c, { hi: "M -316 -86 L -316 -250", shade: "M -330 -110 L 150 -110 L 150 -60 L -330 -60 Z" })}
          {Box(-340, -250, 90, 160, dk(c, 0.3), { rx: 10, sw: 5 })}
          {Rod(190, -20, 190, -620, METAL_D, 14)}{Rod(220, -20, 220, -620, METAL_D, 14)}
          {Rod(180, -260, 230, -260, METAL_D, 8)}
          {Rod(230, -lift, 330, -lift, METAL_D, 10)}
          {Rod(220, -lift, 220, -lift - 120, METAL_D, 10)}
          {Box(230, -lift - 30, 110, 26, WOOD, { sw: 4 })}
          {Carton(236, -lift - 120, 96, 90)}
          {Carton(248, -lift - 196, 76, 76, "#B88A4E")}
          {Tyre(-220, -70, 70)}{Tyre(100, -64, 64)}
        </g>
      );
    } },
  "shift-time-clock": { d: "factory punch clock for clocking in on a board between two racks of time cards, \"CHẤM CÔNG\" label (máy chấm công)", r: "beside",
    g: { w: 420, h: 640 },
    b: (t) => {
      const mn = t * 6, hr = t * 0.5;
      return (
        <g>
          {rep([-160, 160], (x) => Rod(x, 0, x, -260, METAL_D, 12))}
          {Box(-200, -620, 400, 370, "#8A6A44", { grain: "v" })}
          {rep([-1, 1], (d) => <g>
            {Box(d > 0 ? 90 : -180, -590, 90, 310, dk("#8A6A44", 0.2), { sw: 4 })}
            {rep(range(7), (i) => <g>
              <rect x={(d > 0 ? 98 : -172) + (i % 2) * 4} y={-610 + i * 44} width={66} height={56} fill={PAPER} stroke={INK} strokeWidth={3} />
              {L(`M ${(d > 0 ? 108 : -162)} ${-596 + i * 44} L ${(d > 0 ? 150 : -120)} ${-596 + i * 44}`, 2.5, "#7A7468")}
              <rect x={d > 0 ? 94 : -176} y={-570 + i * 44} width={82} height={10} fill={dk("#8A6A44", 0.35)} stroke={INK} strokeWidth={2} />
            </g>)}
          </g>)}
          {Box(-70, -580, 140, 280, "#E9E2D2", { rx: 10, sw: 6 })}
          <circle cx={0} cy={-500} r={52} fill={WHITE} {...s} strokeWidth={5} />
          {rep(range(12), (i) => { const a = (i / 12) * Math.PI * 2; return <path d={`M ${42 * Math.sin(a)} ${-500 - 42 * Math.cos(a)} L ${48 * Math.sin(a)} ${-500 - 48 * Math.cos(a)}`} stroke={INK} strokeWidth={3} />; })}
          <path d={`M 0 -500 L ${26 * Math.sin(hr)} ${-500 - 26 * Math.cos(hr)}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
          <path d={`M 0 -500 L ${40 * Math.sin(mn)} ${-500 - 40 * Math.cos(mn)}`} stroke={RED} strokeWidth={4} strokeLinecap="round" />
          {Box(-40, -420, 80, 20, DARK, { sw: 4, flat: true })}
          {Box(-56, -380, 112, 40, RED, { sw: 4 })}
          {Txt(0, -352, 22, "CHẤM CÔNG", WHITE)}
        </g>
      );
    } },
  "pallet-racking": { d: "warehouse pallet racking: blue steel uprights, orange beams, three levels of pallets with cartons, sacks and drums (kệ kho hàng)", r: "blocking",
    g: { w: 920, h: 920 },
    b: (_t, v) => {
      const up = pick(v, [STEELB, "#3E7A6A", "#5A6270"]);
      const load = (x: number, y: number, k: number) => {
        const kind = (k + (v ?? 0)) % 3;
        return (
          <g>
            {Box(x, y - 22, 380, 22, WOOD, { sw: 4 })}
            {kind === 0 && <g>{Carton(x + 10, y - 142, 120, 120)}{Carton(x + 130, y - 142, 120, 120, "#B88A4E")}{Carton(x + 250, y - 142, 120, 120)}{Carton(x + 70, y - 232, 110, 90, "#D4A86A")}</g>}
            {kind === 1 && <g>{rep(range(3), (i) => <path d={`M ${x + 14 + i * 120} ${y - 22} Q ${x + 6 + i * 120} ${y - 120} ${x + 30 + i * 120} ${y - 150} L ${x + 104 + i * 120} ${y - 150} Q ${x + 128 + i * 120} ${y - 120} ${x + 120 + i * 120} ${y - 22} Z`} fill={pick(i, [WHITE, CREAM, "#E8E2D2"])} {...s} strokeWidth={4} />)}
              {rep(range(3), (i) => Stitch(`M ${x + 30 + i * 120} ${y - 140} L ${x + 104 + i * 120} ${y - 140}`, INK, 2.5))}</g>}
            {kind === 2 && <g>{rep(range(3), (i) => <g>{Box(x + 14 + i * 122, y - 172, 110, 150, pick(i, [STEELB, RED, "#2E7D4F"]), { rx: 10, sw: 4 })}{L(`M ${x + 14 + i * 122} ${y - 120} L ${x + 124 + i * 122} ${y - 120} M ${x + 14 + i * 122} ${y - 70} L ${x + 124 + i * 122} ${y - 70}`, 3)}</g>)}</g>}
          </g>
        );
      };
      return (
        <g>
          {rep([[-430, 0], [10, 0], [-430, -300], [10, -300], [-430, -600], [10, -600]] as const, ([x, y], i) => load(x + 10, y - (y ? 18 : 0), i))}
          {rep([-300, -600, -880], (y) => <g>{Box(-450, y - 18, 440, 22, "#E8792A", { sw: 5 })}{Box(10, y - 18, 440, 22, "#E8792A", { sw: 5 })}</g>)}
          {rep([-450, -10, 430], (x) => Box(x - 10, -920, 30, 920, up, { sw: 5 }))}
          {rep([-450, -10, 430], (x) => rep(range(18), (i) => <rect x={x - 2} y={-900 + i * 50} width={14} height={8} fill={dk(up, 0.4)} />))}
        </g>
      );
    } },
  "canteen-serving-counter": { d: "workers' canteen serving counter: stainless steel with trays of rice, greens, braised pork, tofu and steaming soup, a stack of compartment trays (quầy cơm căng tin)", r: "counter seat table_set",
    g: { w: 800, h: 460, seat: 170, front: true },
    b: () => (
      <g>
        {Box(-200, -460, 400, 90, "#2E5E3A", { sw: 6 })}
        {Txt(0, -400, 44, "CƠM CA", WHITE)}
      </g>
    ),
    f: (t, v) => (
      <g>
        {Box(-380, -290, 760, 290, METAL)}
        {rep(range(5), (i) => L(`M ${-380 + (i + 1) * 127} -280 L ${-380 + (i + 1) * 127} -10`, 3, METAL_D))}
        {Box(-380, -30, 760, 30, METAL_D, { sw: 5, flat: true })}
        {Box(-395, -310, 790, 26, lt(METAL, 0.3), { sw: 6 })}
        {rep([["#F6F2E6", "cơm"], ["#4F8F45", "rau"], ["#8E4A26", "thịt"], ["#F2D27A", "đậu"]] as const, ([food], i) => {
          const x = -340 + i * 150;
          return <g>
            {Box(x, -332, 130, 26, METAL_D, { sw: 4 })}
            <path d={`M ${x + 6} -330 Q ${x + 65} ${-362 - (i === 0 ? 14 : 0)} ${x + 124} -330 Z`} fill={food} stroke={INK} strokeWidth={4} />
            {i === 2 && rep(range(4), (k) => <rect x={x + 18 + k * 26} y={-350 + (k % 2) * 6} width={20} height={16} rx={4} fill="#6E3A1E" stroke={INK} strokeWidth={2.5} />)}
            {i === 3 && rep(range(3), (k) => <rect x={x + 26 + k * 28} y={-350} width={22} height={18} fill="#E8B84A" stroke={INK} strokeWidth={2.5} />)}
            {i === 1 && rep(range(5), (k) => <path d={`M ${x + 20 + k * 20} -334 q 6 -20 16 -22`} fill="none" stroke={LEAF_D} strokeWidth={5} strokeLinecap="round" />)}
          </g>;
        })}
        {Box(260, -400, 110, 90, METAL, { rx: 10, sw: 5 })}
        <ellipse cx={315} cy={-400} rx={56} ry={10} fill={pick(v, ["#E8A84A", "#D9C27A", "#C86A3A"])} stroke={INK} strokeWidth={4} />
        {Steam(t, 315, -410, 0.6)}
        {rep(range(5), (i) => <rect x={-392} y={-346 - i * 12} width={56} height={12} fill={lt(METAL, 0.2)} stroke={INK} strokeWidth={2.5} transform={`translate(${-6} 0)`} />)}
        {rep([-80, 120], (x) => <path d={`M ${x - 40} -340 L ${x + 40} -340`} stroke={INK} strokeWidth={4} />)}
      </g>
    ) },
  // ── civic offices ───────────────────────────────────────────────────────────
  "ubnd-office-front": { d: "People's Committee office: two-storey yellow building with white columns, red sign \"ỦY BAN NHÂN DÂN\", the national emblem and a red flag on the roof (trụ sở UBND phường / xã)", r: "blocking",
    g: { w: 1000, h: 900 },
    b: (t, v, night) => {
      const c = pick(v, [GOVY, "#EFCB6B", "#E6B94E"]), win = night ? "#FFD98A" : GLASS;
      return (
        <g>
          {Box(-480, -760, 960, 760, c)}
          {rep([-380, -200, 120, 300], (x) => <g>{Box(x, -720, 80, 130, win, { sw: 5 })}{L(`M ${x + 40} -720 L ${x + 40} -590`, 4)}</g>)}
          {Shape("M -170 -760 L 0 -860 L 170 -760 Z", lt(c, 0.15), { hi: "M -130 -768 L 0 -846" })}
          {Emblem(0, -790, 36)}
          {Rod(380, -760, 380, -890, METAL, 7)}
          {Flag(386, -888, 90, 60, t)}
          {Box(-380, -570, 760, 80, RED)}
          {Txt(0, -515, 50, "ỦY BAN NHÂN DÂN", YELLOW)}
          {night && Glow(0, -220, 240, "#FFD27A", 0.7)}
          {Box(-120, -400, 240, 360, "#6E4524", { grain: "v" })}
          {L("M 0 -400 L 0 -40", 5)}
          {rep([-1, 1], (d) => Box(d > 0 ? 250 : -410, -360, 160, 200, win))}
          {Box(-430, -470, 860, 40, WHITE)}
          {rep([-360, -180, 180, 360], (x) => <g>{Box(x - 26, -430, 52, 390, WHITE, { sw: 6 })}{Box(x - 34, -60, 68, 24, lt(WHITE, 0.1), { sw: 4 })}</g>)}
          {Box(-460, -40, 920, 20, STONE_L, { sw: 5 })}
          {Box(-490, -20, 980, 20, STONE, { sw: 5 })}
        </g>
      );
    } },
  "one-stop-service-counter": { d: "public-service \"BỘ PHẬN MỘT CỬA\" counter in a ward office: numbered windows divided by glass, document trays, a queue-number display (quầy một cửa)", r: "counter seat table_set",
    g: { w: 820, h: 580, seat: 160, front: true },
    b: (t, _v, night) => (
      <g>
        {Box(-380, -580, 760, 70, "#1E3A7A", { sw: 6 })}
        {Txt(0, -530, 40, "BỘ PHẬN MỘT CỬA", YELLOW)}
        {Box(250, -500, 130, 60, DARK, { rx: 6, sw: 5 })}
        {night && Glow(315, -470, 50, "#FF4A3A", 0.8)}
        {Txt(315, -456, 36, String(1020 + (Math.floor(t / 4) % 9)), "#FF6A4A")}
      </g>
    ),
    f: (_t, v) => {
      const c = pick(v, [WOOD_L, "#D9CFB8", "#B9C2CB"]);
      return (
        <g>
          {Box(-400, -300, 800, 300, c, { grain: c === WOOD_L ? "h" : undefined })}
          {Box(-410, -324, 820, 28, dk(c, 0.15), { sw: 6 })}
          {rep([-270, 0, 270], (x, i) => <g>
            {Box(x - 40, -250, 80, 80, WHITE, { rx: 40, sw: 5 })}
            {Txt(x, -194, 50, String(i + 1), "#1E3A7A")}
            <path d={`M ${x - 80} -324 L ${x - 70} -350 L ${x + 10} -350 L ${x + 20} -324 Z`} fill={PAPER} {...s} strokeWidth={4} />
          </g>)}
          {rep([-135, 135], (x) => <g>{Rod(x, -324, x, -500, METAL, 8)}{Glint(x + 10, -440, 0.6)}</g>)}
          {Box(-400, -24, 800, 24, dk(c, 0.3), { sw: 5, flat: true })}
        </g>
      );
    } },
  "defendant-dock": { d: "Vietnamese courtroom defendant's dock: horseshoe-shaped wooden railing at waist height (vành móng ngựa), stand inside it", r: "counter",
    g: { w: 380, h: 380, seat: 150, front: true },
    b: () => <g>{Shape("M -170 0 Q -170 -50 0 -54 Q 170 -50 170 0 Z", dk(WOOD, 0.2))}</g>,
    f: (_t, v) => {
      const c = pick(v, [WOOD, "#7A4A2A", WOOD_L]);
      return (
        <g>
          {Box(-170, -40, 340, 40, dk(c, 0.1), { sw: 6 })}
          {rep(range(8), (i) => { const x = -140 + i * 40; return <g>{Rod(x, -40, x, -310 + Math.abs(x) * 0.12, c, 10)}</g>; })}
          {Shape("M -175 -300 L -175 -330 Q 0 -370 175 -330 L 175 -300 Q 0 -340 -175 -300 Z", lt(c, 0.1), { hi: "M -150 -328 Q 0 -360 150 -328" })}
          {rep([-1, 1], (d) => Box(d > 0 ? 160 : -190, -340, 30, 340, c, { sw: 6 }))}
        </g>
      );
    } },
  "loa-phuong-pole": { d: "ward loudspeaker pole (loa phường): a concrete pole with tin horn speakers pointing both ways, wires and a little junction box, announcements booming out", r: "",
    g: { w: 440, h: 1200 },
    b: (t) => {
      const horn = (d: number, y: number) => (
        <g>
          {Rod(0, y, d * 50, y - 10, METAL_D, 8)}
          <path d={`M ${d * 40} ${y - 30} L ${d * 170} ${y - 80} L ${d * 170} ${y + 40} L ${d * 40} ${y + 6} Z`} fill={pick(d + 2, ["#B9C2CB", "#A8B0A0", "#C9C3B6"])} {...s} strokeWidth={6} />
          <ellipse cx={d * 170} cy={y - 20} rx={14} ry={60} fill={dk(METAL, 0.3)} {...s} strokeWidth={5} />
          {Box(d > 0 ? 20 : -60, y - 34, 40, 44, METAL_D, { rx: 6, sw: 4 })}
          {rep([1, 2], (k) => { const p = (t * 1.4 + k * 0.5) % 1; return <path d={`M ${d * (190 + p * 30)} ${y - 70 - p * 20} Q ${d * (215 + p * 30)} ${y - 20} ${d * (190 + p * 30)} ${y + 30 + p * 20}`} fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={1 - p} />; })}
        </g>
      );
      return (
        <g>
          {Stroke("M -26 -1100 Q -140 -1060 -210 -1080 M 26 -1080 Q 140 -1050 210 -1060", DARK, 3, 3)}
          {Shape("M -34 0 L -20 -1180 L 20 -1180 L 34 0 Z", "#B8B4AA", { hi: "M -18 -40 L -10 -1160" })}
          {rep(range(5), (i) => <circle cx={0} cy={-200 - i * 50} r={5} fill={dk(STONE, 0.3)} />)}
          {horn(-1, -1040)}{horn(1, -900)}
          {Box(-40, -560, 80, 100, "#7A818C", { rx: 6, sw: 5 })}
          {Stroke("M 0 -460 L 0 -880", DARK, 4, 3)}
          {Box(-70, -300, 140, 70, WHITE, { sw: 4 })}
          {Txt(0, -254, 26, "TỔ 5", RED)}
        </g>
      );
    } },
  "neighbourhood-notice-case": { d: "glass-fronted neighbourhood notice case on legs with a red header \"BẢNG TIN\", pinned notices and a small tin roof (bảng tin khu phố)", r: "beside",
    g: { w: 580, h: 640 },
    b: (_t, v) => {
      const fr = pick(v, ["#2E5E3A", STEELB, "#6E4524"]);
      return (
        <g>
          {rep([-220, 220], (x) => Rod(x, 0, x, -260, fr, 14))}
          {Shape("M -290 -580 L -250 -640 L 250 -640 L 290 -580 Z", "#9AA3A8", { hi: "M -260 -590 L -236 -626" })}
          {Box(-260, -580, 520, 340, fr)}
          {Box(-240, -560, 480, 56, RED, { sw: 5 })}
          {Txt(0, -517, 40, "BẢNG TIN", YELLOW)}
          {Box(-240, -496, 480, 236, "#D9C9A0", { sw: 5 })}
          {rep([[-224, -486, 120, 150, 0], [-90, -484, 110, 120, 1], [36, -488, 90, 130, 2], [140, -480, 86, 100, 3], [-84, -356, 170, 86, 4]] as const, ([x, y, w, h, i]) => <g transform={`rotate(${(i % 2 ? 2 : -2)} ${x + w / 2} ${y})`}>
            <rect x={x} y={y} width={w} height={h} fill={i === 2 ? "#FFF1A8" : WHITE} stroke={INK} strokeWidth={3} />
            {rep(range(Math.floor(h / 24)), (k) => L(`M ${x + 10} ${y + 18 + k * 22} L ${x + w - 12} ${y + 18 + k * 22}`, 2.5, "#8A8478"))}
            <circle cx={x + w / 2} cy={y + 6} r={5} fill={RED} stroke={INK} strokeWidth={2} />
          </g>)}
          {Glint(-220, -300, 1.2)}{Glint(160, -330, 0.8)}
        </g>
      );
    } },
  // ── military, security, detention ───────────────────────────────────────────
  "barracks-bunk-row": { d: "military barracks: two green steel bunk beds with blankets folded into perfect squares, rolled mosquito nets and footlockers (giường tầng doanh trại)", r: "seat pillow_left blocking",
    g: { w: 1000, h: 640, seat: 170, top: 500 },
    b: (_t, v) => {
      const fr = pick(v, ["#4E6A3A", "#5A6270", OLIVE]);
      return (
        <g>
          {rep([-250, 250], (cx) => <g>
            {rep([-210, 210], (dx) => Rod(cx + dx, 0, cx + dx, -620, fr, 14))}
            {rep([-170, -490], (y) => <g>
              {Box(cx - 214, y, 428, 26, fr, { sw: 5 })}
              {Box(cx - 204, y - 34, 408, 36, "#DCD6C2", { rx: 8, sw: 5 })}
              {Box(cx - 196, y - 68, 80, 36, WHITE, { rx: 10, sw: 4 })}
              {Box(cx + 40, y - 84, 150, 52, OLIVE, { sw: 5, flat: true })}
              {L(`M ${cx + 46} ${y - 62} L ${cx + 184} ${y - 62}`, 3, dk(OLIVE, 0.4))}
            </g>)}
            {Rod(cx - 214, -620, cx + 214, -620, fr, 10)}
            {Box(cx - 200, -640, 400, 26, WHITE, { rx: 13, sw: 4 })}
            {rep(range(4), (i) => Rod(cx + 180, -200 - i * 70, cx + 230, -200 - i * 70, fr, 6))}
          </g>)}
          {rep([-250, 250], (cx) => Box(cx - 110, -100, 220, 100, OLIVE, { sw: 5 }))}
          {rep([-250, 250], (cx) => Star(cx, -50, 20, RED, 2.5))}
        </g>
      );
    } },
  "sentry-box": { d: "military sentry box (bốt gác): olive-green hut with a pitched roof and a red star, open front for a guard to stand in", r: "",
    g: { w: 340, h: 800 },
    b: (_t, v) => {
      const c = pick(v, [OLIVE, "#4E6A3A", "#6E7A4A"]);
      return (
        <g>
          {Box(-140, -700, 280, 680, c)}
          {Box(-100, -640, 200, 620, dk(c, 0.55), { sw: 5 })}
          {Shape("M -170 -690 L 0 -800 L 170 -690 Z", dk(c, 0.15), { hi: "M -130 -698 L 0 -784" })}
          {Star(0, -730, 32, RED, 3)}
          {rep([-1, 1], (d) => Stripes(d > 0 ? 100 : -140, -560, 40, 400, c, lt(c, 0.25), 1, 4))}
          {Box(-160, -30, 320, 30, STONE, { sw: 5 })}
        </g>
      );
    } },
  "gatehouse-boom-barrier": { d: "guard house with a window and \"BẢO VỆ\" sign beside a red-and-white boom barrier that lifts and lowers (chốt bảo vệ, barie)", r: "blocking",
    g: { w: 960, h: 680 },
    b: (t, v, night) => {
      const c = pick(v, [CREAM, "#E8E2D2", "#D9CFB8"]), a = 25 * (1 - Math.cos(t * 0.8));
      return (
        <g>
          {Box(-460, -500, 270, 500, c)}
          {night && Glow(-325, -320, 120, "#FFD27A", 1)}
          {Box(-430, -400, 210, 160, night ? "#FFD98A" : GLASS, { sw: 6 })}
          {Glint(-400, -350, 0.9)}
          {Box(-480, -560, 310, 60, "#3D6B8F")}
          {Box(-420, -230, 170, 50, "#1E3A7A", { sw: 4 })}
          {Txt(-335, -193, 32, "BẢO VỆ", WHITE)}
          {Box(-460, -40, 270, 40, STONE_D, { sw: 5 })}
          <g transform={`rotate(${-a} -130 -200)`}>
            {Stripes(-130, -216, 560, 32, RED, WHITE, 10, 5)}
          </g>
          {Box(-170, -250, 80, 250, SAFETY)}
          <circle cx={-130} cy={-200} r={14} fill={METAL_D} stroke={INK} strokeWidth={4} />
          {Rod(440, 0, 440, -190, METAL_D, 10)}
          <path d="M 420 -190 L 440 -210 L 460 -190" fill="none" stroke={INK} strokeWidth={8} />
        </g>
      );
    } },
  "prison-visiting-booth": { d: "prison visiting booth: a glass partition with speaking holes and the inmate side beyond, wall phones on both sides, a counter ledge to sit at (buồng thăm gặp phạm nhân)", r: "table table_set",
    g: { w: 760, h: 580, seat: 200, front: true },
    b: (_t, v) => {
      const wall = pick(v, ["#9AA89A", "#A8A49A", "#8E9AA6"]);
      return (
        <g>
          {Box(-370, -580, 740, 580, wall)}
          {Box(-170, -520, 340, 300, "#55606A", { sw: 6 })}
          <path d="M -60 -220 L -60 -330 Q -60 -380 0 -380 Q 60 -380 60 -330 L 60 -220 Z" fill="#3A4048" />
          <path d="M -120 -220 L -110 -280 L 110 -280 L 120 -220 Z" fill="#4A5058" />
          <rect x={-170} y={-520} width={340} height={300} fill={GLASS} opacity={0.35} />
          {Glint(-140, -470, 1.2)}
          {rep(range(9), (i) => <circle cx={-32 + (i % 3) * 32} cy={-290 + Math.floor(i / 3) * 18} r={4} fill={INK} />)}
          <rect x={-170} y={-520} width={340} height={300} fill="none" {...s} strokeWidth={8} />
          {rep([-1, 1], (d) => <g>
            {Box(d > 0 ? 220 : -280, -460, 60, 110, DARK, { rx: 8, sw: 5 })}
            <path d={`M ${d * 250 - 12} -460 L ${d * 250 - 12} -520 Q ${d * 250} -536 ${d * 250 + 12} -520 L ${d * 250 + 12} -460 Z`} fill={DARK} {...s} strokeWidth={4} transform={`translate(0 120)`} />
            {Stroke(`M ${d * 250} -350 Q ${d * 230} -300 ${d * 250} -270 Q ${d * 270} -250 ${d * 250} -230`, DARK, 3, 3)}
          </g>)}
          {rep([-1, 1], (d) => Box(d > 0 ? 330 : -370, -580, 40, 580, dk(wall, 0.15), { sw: 5 }))}
        </g>
      );
    },
    f: () => (
      <g>
        {Box(-370, -230, 740, 30, "#C9C3B6", { sw: 6 })}
        {Box(-350, -200, 700, 200, "#8E9196")}
        {Box(-60, -160, 120, 60, WHITE, { sw: 4 })}
        {Txt(0, -116, 40, "SỐ 3", DARK)}
      </g>
    ) },
  // ── trades & utilities ──────────────────────────────────────────────────────
  "ve-chai-scrap-heap": { d: "scrap-collector's depot heap (ve chai): tied bales of flattened cardboard, a woven sack of plastic bottles, cans, an old fan and a scale, a cardboard \"MUA VE CHAI\" sign", r: "blocking",
    g: { w: 780, h: 420 },
    b: (t, v) => (
      <g>
        {rep([0, 1, 2], (i) => <g>{Box(-370 + (i === 2 ? 40 : 0) + (i === 1 ? 10 : 0), -100 - i * 100 + (i ? 0 : 0), 240, 100, pick(i, ["#B88A4E", "#C89A5E", "#A87A44"]), { sw: 5 })}
          {rep(range(4), (k) => L(`M ${-360 + (i === 2 ? 40 : 0)} ${-82 - i * 100 + k * 20} L ${-140 + (i === 2 ? 40 : 0)} ${-82 - i * 100 + k * 20}`, 2.5, "#7A5A34"))}
          {rep([-300, -200], (x) => <rect x={x + (i === 2 ? 40 : 0)} y={-102 - i * 100} width={8} height={104} fill={WHITE} stroke={INK} strokeWidth={2} />)}</g>)}
        {Shape("M -110 0 Q -140 -150 -90 -250 Q -40 -290 60 -280 Q 140 -260 140 -150 Q 150 -60 120 0 Z", "#E8E2D2", { hi: "M -100 -60 Q -120 -160 -80 -230" })}
        {rep(range(6), (i) => <rect x={-80 + (i % 3) * 64} y={-240 + Math.floor(i / 3) * 70} width={30} height={60} rx={10} fill={pick(i, ["#9FD4E8", "#B8E0A8", "#E8F4F8"])} stroke={INK} strokeWidth={3} transform={`rotate(${(i % 2 ? 20 : -15)} ${-65 + (i % 3) * 64} ${-210 + Math.floor(i / 3) * 70})`} />)}
        {L("M -120 -40 L 130 -30 M -126 -140 L 140 -132", 2.5, "#7A7468")}
        {rep(range(7), (i) => <g>{Box(150 + (i % 4) * 52, -60 - Math.floor(i / 4) * 54, 44, 56, pick(i, [RED, METAL, "#2E7D4F", GOLD]), { rx: 8, sw: 4 })}</g>)}
        <g transform="translate(300 -260)">
          {Rod(0, 40, 0, 140, METAL, 8)}
          <circle cx={0} cy={0} r={60} fill="#7FB8D9" {...s} strokeWidth={6} />
          {rep(range(3), (i) => <ellipse cx={0} cy={-30} rx={14} ry={30} fill={WHITE} stroke={INK} strokeWidth={3} transform={`rotate(${i * 120 + t * 20} 0 0)`} />)}
          <circle cx={0} cy={0} r={12} fill={DARK} />
        </g>
        {Box(-380, -400, 220, 80, "#C89A5E", { sw: 4 })}
        {Txt(-270, -350, 30, "MUA VE CHAI", INK, 700)}
        {Rod(-270, -320, -270, -300, WOOD_D, 6)}
      </g>
    ) },
  "motorbike-repair-shopfront": { d: "open-front motorbike repair shop: \"SỬA XE\" sign, tool wall and hanging tyres inside, a red air compressor and a basin for finding punctures out front (tiệm sửa xe máy)", r: "blocking",
    g: { w: 940, h: 820 },
    b: (t, v, night) => {
      const sign = pick(v, ["#1E3A7A", RED, "#2E7D4F"]);
      return (
        <g>
          {Box(-450, -720, 900, 720, "#D9CFB8")}
          {Box(-360, -620, 720, 620, "#3A3F47")}
          {night && Glow(0, -480, 260, "#FFE6A8", 0.8)}
          {Box(-340, -560, 300, 220, "#8A7A5A", { sw: 5 })}
          {rep(range(5), (i) => <g>
            {Stroke(`M ${-320 + i * 56} -540 L ${-320 + i * 56} -${440 - (i % 2) * 30}`, METAL, 6, 4)}
            <circle cx={-320 + i * 56} cy={-540} r={10} fill="none" stroke={INK} strokeWidth={5} />
          </g>)}
          {rep([60, 200], (x) => <g>{Stroke(`M ${x} -610 L ${x} -560`, INK, 4, 0)}
            <circle cx={x} cy={-480} r={80} fill="none" stroke={INK} strokeWidth={34} /><circle cx={x} cy={-480} r={80} fill="none" stroke="#2A2E35" strokeWidth={24} /></g>)}
          {Box(-340, -300, 300, 20, WOOD, { sw: 4 })}
          {rep(range(6), (i) => Box(-330 + i * 48, -360, 36, 60, pick(i, [YELLOW, RED, "#2E7D4F", STEELB]), { rx: 6, sw: 3 }))}
          {Box(-360, -660, 720, 40, METAL_D, { sw: 5 })}
          {rep(range(3), (i) => L(`M -356 ${-650 + i * 10} L 356 ${-650 + i * 10}`, 2.5))}
          {Box(-400, -820, 800, 120, sign)}
          {Txt(0, -760, 64, "SỬA XE", YELLOW)}
          {Txt(0, -716, 28, "VÁ XE - THAY NHỚT", WHITE, 700)}
          <g>
            {Box(100, -200, 220, 110, RED, { rx: 50 })}
            {Box(160, -270, 90, 70, METAL_D, { rx: 8, sw: 5 })}
            <circle cx={280} cy={-240} r={20} fill={WHITE} stroke={INK} strokeWidth={4} />
            {Tyre(140, -40, 40)}{Tyre(290, -40, 40)}
            {Stroke("M 100 -150 Q 20 -150 30 -40 Q 40 0 -40 -20", DARK, 6, 5)}
          </g>
          {Shape("M -300 0 L -320 -70 L -80 -70 L -100 0 Z", STEELB, { hi: "M -306 -62 L -96 -62" })}
          <path d="M -310 -66 L -90 -66 Q -200 -54 -310 -66 Z" fill={GLASS} />
          {rep([0, 1, 2], (i) => <circle cx={-230 + i * 50} cy={-74 - ((t * 30 + i * 9) % 22)} r={6} fill={WHITE} stroke={INK} strokeWidth={2} />)}
          {Box(-450, -720, 90, 720, lt("#D9CFB8", 0.1), { sw: 6 })}{Box(360, -720, 90, 720, lt("#D9CFB8", 0.1), { sw: 6 })}
        </g>
      );
    } },
  "car-wash-bay": { d: "car / motorbike wash bay: tiled back wall, blue \"RỬA XE\" sign, hose reel and a foam gun spraying water, buckets of suds and a wet floor (tiệm rửa xe)", r: "blocking",
    g: { w: 860, h: 740 },
    b: (t, v) => {
      const tile = pick(v, ["#E4EDF0", "#F1EEE6", "#DDE8E0"]);
      return (
        <g>
          {Box(-410, -620, 820, 600, tile)}
          {rep(range(9), (i) => L(`M -406 ${-560 + i * 60} L 406 ${-560 + i * 60}`, 2.5, "#9AA8B0"))}
          {rep(range(13), (i) => L(`M ${-350 + i * 60} -616 L ${-350 + i * 60} -24`, 2.5, "#9AA8B0"))}
          {Box(-260, -740, 520, 110, "#2F7FD0")}
          {Txt(0, -664, 70, "RỬA XE", WHITE)}
          <circle cx={-300} cy={-400} r={70} fill={"#E8E2D2"} {...s} strokeWidth={6} />
          {rep([56, 44, 32], (r) => <circle cx={-300} cy={-400} r={r} fill="none" stroke={INK} strokeWidth={12} />)}
          {rep([56, 44, 32], (r) => <circle cx={-300} cy={-400} r={r} fill="none" stroke={YELLOW} strokeWidth={6} />)}
          {Stroke("M -300 -330 Q -280 -120 -60 -150 Q 40 -170 80 -230", YELLOW, 8, 6)}
          {Rod(80, -230, 150, -290, METAL_D, 12)}
          <path d="M 70 -240 L 92 -200 L 104 -210 L 84 -248 Z" fill={DARK} {...s} strokeWidth={4} />
          {rep(range(9), (i) => { const p = (t * 1.8 + i / 9) % 1; return <circle cx={160 + p * 220 + (i % 3) * 8} cy={-300 - p * 40 + p * p * 160 + (i % 3) * 10} r={7 + (i % 3) * 3} fill={WATER} stroke={dk(WATER, 0.4)} strokeWidth={2} />; })}
          {Box(-410, -24, 820, 24, STONE, { sw: 5 })}
          <ellipse cx={140} cy={-8} rx={180} ry={12} fill={WATER} stroke={dk(WATER, 0.4)} strokeWidth={3} />
          {Glint(100, -10, 0.6)}
          {rep([-170, 330], (x, i) => <g>
            {Shape(`M ${x - 50} 0 L ${x - 58} -100 L ${x + 58} -100 L ${x + 50} 0 Z`, pick(i, [RED, "#2F7FD0"]))}
            {rep(range(5), (k) => <circle cx={x - 40 + k * 20} cy={-106 - (k % 2) * 10} r={16} fill={WHITE} stroke={INK} strokeWidth={3} />)}
          </g>)}
        </g>
      );
    } },
  "electric-substation": { d: "fenced electric substation: a transformer with cooling fins and porcelain insulators wired to a steel gantry, a danger sign \"NGUY HIỂM\" on the fence (trạm biến áp)", r: "blocking",
    g: { w: 800, h: 680 },
    b: (t, v, night) => {
      const c = pick(v, ["#8E9A8A", "#9AA3A8", "#7A8A7A"]);
      return (
        <g>
          {Lattice(-300, -240, -20, -660, 5, METAL, 10)}{Lattice(240, 300, -20, -660, 5, METAL, 10)}
          {Rod(-300, -640, 300, -640, METAL, 12)}
          {Box(-200, -360, 400, 330, c)}
          {rep(range(9), (i) => Box(-196 + i * 44, -340, 18, 290, dk(c, 0.15), { sw: 3, flat: true }))}
          {rep([-120, 0, 120], (x) => <g>
            {rep(range(5), (k) => <ellipse cx={x} cy={-370 - k * 22} rx={24 - k * 2} ry={9} fill={pick(v, ["#A8623A", "#E8E2D2", "#6E4524"])} stroke={INK} strokeWidth={3} />)}
            {Stroke(`M ${x} -460 Q ${x * 1.6} -560 ${x * 2.2} -630`, DARK, 3, 3)}
          </g>)}
          {night && Math.sin(t * 9) > 0.7 && Glow(120, -470, 40, "#9FE8FF", 1.2)}
          {rep(range(9), (i) => Rod(-380 + i * 95, 0, -380 + i * 95, -290, METAL_D, 8))}
          {rep(range(17), (i) => L(`M ${-380 + i * 47.5} -6 L ${-380 + i * 47.5 + 130} -280`, 2.5, "#6A6F76"))}
          {rep(range(17), (i) => L(`M ${-380 + i * 47.5 + 130} -6 L ${-380 + i * 47.5} -280`, 2.5, "#6A6F76"))}
          {Rod(-390, -290, 390, -290, METAL_D, 6)}
          {Box(-120, -250, 240, 140, SAFETY, { sw: 5 })}
          <path d="M -6 -240 L -30 -190 L -2 -190 L -20 -150 L 26 -204 L -2 -204 L 16 -240 Z" fill={RED} stroke={INK} strokeWidth={3} transform="translate(-70 6)" />
          {Txt(26, -200, 30, "NGUY", RED_D)}{Txt(26, -164, 30, "HIỂM", RED_D)}
          {Txt(0, -122, 18, "CẤM LẠI GẦN", INK, 800)}
        </g>
      );
    } },
  "water-tower-tank": { d: "steel water tower: a riveted cylindrical tank with a cone roof on braced legs, with a ladder up the side (tháp nước)", r: "blocking",
    g: { w: 540, h: 1200 },
    b: (_t, v) => {
      const c = pick(v, ["#9AB8C8", "#C9C3B6", "#8EAA8A"]);
      return (
        <g>
          {rep([[-200, -110], [200, 110]] as const, ([b, tp]) => Rod(b, 0, tp, -840, METAL_D, 18))}
          {rep([[-60, -40], [60, 40]] as const, ([b, tp]) => Rod(b, 0, tp, -840, dk(METAL_D, 0.2), 12))}
          {rep([-200, -420, -640], (y) => { const k = -y / 840, x0 = -200 + 90 * k, x1 = -200 + 90 * (k + 0.26);
            return <g>{Rod(x0, y, -x0, y, METAL_D, 8)}{L(`M ${x0} ${y} L ${-x1} ${y - 220} M ${-x0} ${y} L ${x1} ${y - 220}`, 5, METAL_D)}</g>; })}
          {Box(-230, -1080, 460, 250, c, { rx: 20 })}
          {rep([-1040, -870], (y) => rep(range(11), (i) => <circle cx={-200 + i * 40} cy={y} r={5} fill={dk(c, 0.3)} stroke={INK} strokeWidth={1.5} />))}
          {Shape("M -240 -1076 L 0 -1190 L 240 -1076 Z", dk(c, 0.15), { hi: "M -190 -1086 L 0 -1172" })}
          {Rod(140, -830, 140, -1080, METAL, 5)}{Rod(180, -830, 180, -1080, METAL, 5)}
          {rep(range(8), (i) => L(`M 140 ${-860 - i * 30} L 180 ${-860 - i * 30}`, 4))}
          {Rod(0, 0, 0, -840, STEELB, 12)}
          {Glint(-200, -1000, 1.2)}
        </g>
      );
    } },
};
