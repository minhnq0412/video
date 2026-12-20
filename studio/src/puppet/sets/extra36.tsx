/** batch 36 (2026-12-13): seasonal and weather-worn versions of everyday things, so a storm, flood, snow, drought or
 *  harvest scene reads at a glance — storm (bent palm, fallen tree, leaning power pole, tied-down roof, flying roof sheet,
 *  inside-out umbrella), flood (sunk motorbike, sandbagged doorway, tin boat in a lane, floating junk), rain (puddle with a
 *  paper boat, muddy ruts), snow (snowed-in car, bench and lamp, icicle porch, drifted fence, frosted window), autumn and
 *  harvest (rake and wheelbarrow, straw rick), drought (cracked field, dry well, dust devil, heat-haze road) and a
 *  burnt-out campfire. Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, type PropDef, RED, STRAW, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Tuft, dk, lt, pick } from "./mat";

const BARK = "#6B5442", FLOOD = "#9C8A62", FLOOD_L = "#B8A67A", MUD = "#7A5A3A", MUD_D = "#5A4028", SNOW = "#F4F8FC", SNOW_S = "#CFDCEA";
const ICE = "#BFE3F2", DUST = "#C9A46A", CRACK = "#B88A55", TIN = "#9AA5AE";
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke: ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** a lumpy snow cap from x0 to x1 sitting on y, height h */
const SnowCap = (x0: number, x1: number, y: number, h: number, sw = 5) => {
  const n = Math.max(2, Math.round((x1 - x0) / 60)), dx = (x1 - x0) / n;
  let d = `M ${x0 - 6} ${y + 4}`;
  for (let i = 0; i < n; i++) d += ` Q ${x0 + dx * (i + 0.5)} ${y - h * (i % 2 ? 0.8 : 1.15)} ${x0 + dx * (i + 1)} ${y - h * 0.3}`;
  d += ` L ${x1 + 6} ${y + 4} Q ${(x0 + x1) / 2} ${y + 10} ${x0 - 6} ${y + 4} Z`;
  return <path d={d} fill={SNOW} {...s} strokeWidth={sw} />;
};
/** a flat water band (ground-level flood surface) w wide, h deep, with ripples */
const Water = (w: number, h: number, t: number, c = FLOOD) => (
  <g>
    <path d={`M ${-w / 2} 0 L ${-w / 2} ${-h + 6} ${range(8).map((i) => `Q ${-w / 2 + (w / 8) * (i + 0.5)} ${-h - 6 + 6 * Math.sin(t * 2 + i)} ${-w / 2 + (w / 8) * (i + 1)} ${-h + 4}`).join(" ")} L ${w / 2} 0 Z`} fill={c} {...s} strokeWidth={5} />
    {rep(range(5), (i) => <path d={`M ${-w / 2 + 30 + i * (w - 60) / 5 + 10 * Math.sin(t + i)} ${-h * 0.45 + (i % 2) * h * 0.2} q 22 -8 44 0`} {...thin} stroke={lt(c, 0.4)} strokeWidth={5} />)}
  </g>
);
/** a sandbag lying at (x, y) bottom-centre */
const Sandbag = (x: number, y: number, w = 90, c = "#C9B48A") => (
  <g>
    <path d={`M ${x - w / 2} ${y} Q ${x - w / 2 - 8} ${y - 34} ${x - w / 2 + 6} ${y - 40} Q ${x} ${y - 48} ${x + w / 2 - 6} ${y - 40} Q ${x + w / 2 + 8} ${y - 34} ${x + w / 2} ${y} Q ${x} ${y + 6} ${x - w / 2} ${y} Z`} fill={c} {...s} strokeWidth={5} />
    <path d={`M ${x - w / 2 + 14} ${y - 34} q 6 12 0 26`} {...thin} strokeWidth={3} />
    <path d={`M ${x - w * 0.2} ${y - 36} q ${w * 0.3} 6 ${w * 0.5} 0`} {...thin} stroke={lt(c, 0.4)} strokeWidth={4} />
  </g>
);
/** a car tyre lying flat-ish (seen side on) at (x, y) centre */
const LyingTyre = (x: number, y: number, r = 46) => (
  <g><ellipse cx={x} cy={y} rx={r} ry={r * 0.42} fill={DARK} {...s} strokeWidth={5} />
    <ellipse cx={x} cy={y - 3} rx={r * 0.45} ry={r * 0.18} fill={dk(DARK, 0.3)} />
  </g>
);
/** a bare branchy tree trunk (dead / winter), base at (x, 0), height h */
const BareTree = (x: number, h: number, c = BARK) => (
  <g>
    {Shape(`M ${x - 26} 0 Q ${x - 18} ${-h * 0.4} ${x - 10} ${-h * 0.6} L ${x - 70} ${-h * 0.85} L ${x - 60} ${-h * 0.88} L ${x - 4} ${-h * 0.66} L ${x + 2} ${-h} L ${x + 14} ${-h} L ${x + 12} ${-h * 0.62} L ${x + 76} ${-h * 0.8} L ${x + 80} ${-h * 0.75} L ${x + 16} ${-h * 0.5} Q ${x + 22} ${-h * 0.3} ${x + 30} 0 Z`, c, { sw: 6 })}
    {Stroke(`M ${x - 48} ${-h * 0.76} l -20 -40`, c, 7, 6)}
    {Stroke(`M ${x + 50} ${-h * 0.71} l 16 -46`, c, 7, 6)}
  </g>
);

export const EXTRA36: Record<string, PropDef> = {
  "storm-bent-palm": { d: "coconut palm bent hard over in a typhoon, fronds streaming sideways, torn fronds flying off (dừa nghiêng trong bão)", r: "",
    g: { w: 760, h: 880 },
    b: (t) => {
      const k = sway(t, 4), lean = -8 + Math.sin(t * 2.2) * 3;
      return (
        <g transform="translate(-170 0)">
          {Shape("M -40 0 Q -30 -300 80 -520 Q 150 -640 230 -700 L 256 -680 Q 180 -620 116 -500 Q 20 -300 30 0 Z", "#8A6E50", { sw: 6, hi: "M 0 -60 Q 0 -280 100 -480" })}
          {rep(range(8), (i) => <path d={`M ${-10 + i * 0.5} ${-80 - i * 70} q ${30 + i * 3} -8 ${48 + i * 4} 0`} {...thin} strokeWidth={4} />)}
          <g transform={`rotate(${lean + k} 244 -690)`}>
            {rep([[-60, 250], [-30, 270], [0, 280], [25, 260], [50, 230], [80, 190]] as const, ([a, len], i) => (
              <g transform={`translate(244 -690) rotate(${a + 20})`}>
                <path d={`M 0 0 Q ${len * 0.5} ${-30 + i * 4} ${len} ${18 + i * 6} Q ${len * 0.5} ${8 + i * 4} 0 14 Z`} fill={i % 2 ? LEAF : LEAF_D} {...s} strokeWidth={5} />
                {rep(range(5), (j) => <path d={`M ${len * (0.2 + j * 0.15)} ${-8 + j * 3 + i * 2} l ${24} ${26}`} stroke={dk(LEAF_D, 0.2)} strokeWidth={4} strokeLinecap="round" />)}
              </g>
            ))}
            {rep([[230, -700], [262, -690]] as const, ([x, y]) => <circle cx={x} cy={y + 30} r={22} fill="#6E8A3A" {...s} strokeWidth={5} />)}
          </g>
          {rep([[30, -560, 0], [-40, -420, 1.3], [90, -760, 2.1]] as const, ([x, y, ph]) => {
            const dx = ((t * 120 + ph * 90) % 160) * -1;
            return (
              <g transform={`translate(${x + dx} ${y + Math.sin(t * 3 + ph) * 16}) rotate(${-20 + t * 90 + ph * 60})`}>
                <path d="M -50 0 Q 0 -22 50 0 Q 0 12 -50 0 Z" fill={LEAF} {...s} strokeWidth={4} />
              </g>
            );
          })}
          {rep([[-20, -640], [-10, -460], [-40, -300]] as const, ([x, y], i) => <path d={`M ${x + 120} ${y} q -60 -14 -120 0`} {...thin} stroke="#7F8FA0" strokeWidth={5} opacity={0.7 - i * 0.1} />)}
        </g>
      );
    } },
  "storm-fallen-tree-road": { d: "big tree blown down across a road after a storm, roots torn up, branches and leaves strewn (cây đổ chắn đường)", r: "",
    g: { w: 1100, h: 340 },
    b: (_t, v) => {
      const lf = pick(v, [LEAF, "#7AA84A", LEAF_D]);
      return (
        <g>
          <rect x={-550} y={-30} width={1100} height={30} fill="#5A5E66" />
          {rep([-440, -200, 40, 280], (x) => <rect x={x} y={-19} width={110} height={8} fill={WHITE} />)}
          <path d="M -550 -30 L 550 -30" {...thin} strokeWidth={5} />
          {Shape("M -520 -20 Q -560 -120 -470 -200 Q -420 -170 -400 -120 Q -380 -60 -420 -16 Z", MUD, { sw: 6 })}
          {rep([[-520, -150, -580, -120], [-500, -190, -540, -250], [-430, -200, -420, -260], [-460, -30, -540, -10]] as const, ([a, b2, c, d2]) => Stroke(`M ${a} ${b2} Q ${(a + c) / 2 + 10} ${(b2 + d2) / 2} ${c} ${d2}`, MUD_D, 7, 5))}
          {Shape("M -440 -170 Q 0 -150 300 -70 L 320 -30 Q 0 -60 -430 -50 Z", BARK, { sw: 6, hi: "M -400 -150 Q 0 -130 280 -66" })}
          {rep([-300, -150, 20, 160], (x) => <path d={`M ${x} ${-150 + (x + 300) * 0.15} q 20 10 40 4`} {...thin} strokeWidth={3} />)}
          {Stroke("M 100 -100 Q 180 -200 240 -230", BARK, 14, 6)}
          {Stroke("M 0 -120 Q 40 -220 10 -280", BARK, 12, 6)}
          {Stroke("M 220 -70 Q 340 -100 420 -160", BARK, 12, 6)}
          {rep([[260, -220, 70], [380, -170, 80], [20, -270, 60], [470, -90, 80], [330, -70, 70], [140, -230, 55], [80, -150, 40]] as const, ([x, y, r], i) => (
            <circle cx={x} cy={y} r={r} fill={i % 2 ? lf : dk(lf, 0.18)} {...s} strokeWidth={6} />
          ))}
          {rep([[-200, -12], [-80, -8], [520, -14], [-300, -6]] as const, ([x, y], i) => <path d={`M ${x - 18} ${y} Q ${x} ${y - 14} ${x + 18} ${y} Q ${x} ${y + 6} ${x - 18} ${y} Z`} fill={i % 2 ? lf : GOLD} {...s} strokeWidth={3} />)}
        </g>
      );
    } },
  "storm-leaning-power-pole": { d: "concrete power pole knocked crooked by a storm, wires sagging and a broken wire dangling, warning tape (cột điện nghiêng sau bão)", r: "",
    g: { w: 560, h: 820 },
    b: (t) => {
      const swg = Math.sin(t * 2.4) * 10;
      return (
        <g>
          {Shape("M -40 0 Q -30 -20 40 -10 L 60 0 Z", MUD, { sw: 5 })}
          <g transform="rotate(14 0 0)">
            {Shape("M -20 0 L -13 -780 L 13 -780 L 20 0 Z", "#B8B4AA", { sw: 6, hi: "M -8 -40 L -4 -740" })}
            {Box(-90, -720, 180, 16, METAL_D, { sw: 5 })}
            {rep([-74, 0, 74], (x) => <g><rect x={x - 7} y={-744} width={14} height={24} fill={WHITE} {...s} strokeWidth={3} /></g>)}
            {Box(-44, -560, 50, 70, "#7D8C94", { rx: 6, sw: 5 })}
          </g>
          <path d="M 98 -716 Q 200 -560 280 -640" {...thin} strokeWidth={5} />
          <path d="M 170 -700 Q 230 -540 280 -600" {...thin} strokeWidth={5} />
          <path d="M 24 -738 Q -100 -580 -270 -640" {...thin} strokeWidth={5} />
          <path d={`M -45 -706 Q -80 -500 ${-110 + swg} -280`} {...thin} strokeWidth={6} />
          {rep([0, 1], (i) => <path d={`M ${-110 + swg} -280 l ${-14 + i * 28} ${18}`} stroke={YELLOW} strokeWidth={4} strokeLinecap="round" />)}
          {Rod(-240, -90, -240, 0, "#D8402F", 10)}
          {Rod(240, -90, 240, 0, "#D8402F", 10)}
          <path d="M -240 -80 Q 0 -60 240 -80 L 240 -62 Q 0 -42 -240 -62 Z" fill={YELLOW} {...s} strokeWidth={4} />
          {rep(range(6), (i) => <path d={`M ${-200 + i * 80} ${-74 + Math.abs(i - 2.5) * -3} l 24 14`} stroke={INK} strokeWidth={6} />)}
        </g>
      );
    } },
  "storm-tied-down-roof": { d: "small tin-roof house braced for a typhoon: roof weighed down with old tyres and sandbags, ropes lashed to stakes, windows boarded (nhà chằng chống bão)", r: "",
    g: { w: 760, h: 560 },
    b: (t, v) => {
      const wall = pick(v, ["#E8D9A8", "#BFD4C4", "#E6C2A0"]);
      const flap = Math.sin(t * 6) * 6;
      return (
        <g>
          {Box(-280, -300, 560, 300, wall, { sw: 6 })}
          {Box(-60, -210, 120, 210, WOOD, { grain: "v", sw: 6 })}
          {rep([-200, 140], (x) => (
            <g>{Box(x, -230, 80, 90, "#3A4A5A", { sw: 5 })}
              {rep([-200, -170], (y, i) => <rect x={x - 10} y={y + i * 6} width={100} height={18} fill={WOOD_L} {...s} strokeWidth={4} transform={`rotate(${i ? 8 : -8} ${x + 40} ${y + 9})`} />)}
            </g>
          ))}
          {Shape("M -340 -300 L 340 -300 L 300 -420 L -300 -420 Z", TIN, { sw: 6 })}
          {rep(range(11), (i) => <path d={`M ${-300 + i * 60 - 4} -416 L ${-334 + i * 68} -304`} {...thin} stroke={dk(TIN, 0.25)} strokeWidth={4} />)}
          <path d={`M 300 -420 L 340 -300 L 352 ${-310 + flap}`} fill={TIN} {...s} strokeWidth={4} />
          {rep([-200, 0, 190], (x) => LyingTyre(x, -432, 50))}
          {rep([-110, 100], (x) => Sandbag(x, -416, 80))}
          {rep([[-250, -380], [250, -380]] as const, ([x, y], i) => (
            <g>
              <path d={`M ${x} ${y} L ${i ? 370 : -370} -4`} {...thin} stroke={STRAW} strokeWidth={5} />
              {Rod(i ? 370 : -370, -40, i ? 370 : -370, 0, WOOD_D, 12)}
            </g>
          ))}
          <path d="M -200 -430 Q 0 -400 200 -430" {...thin} stroke={STRAW} strokeWidth={5} />
          {rep([-130, 220], (x) => Sandbag(x, 0, 90))}
        </g>
      );
    } },
  "storm-flying-roof-sheet": { d: "loose corrugated tin roof sheet and a plastic chair tumbling through the air in a typhoon, with wind streaks (tôn bay trong bão)", r: "",
    g: { w: 520, h: 560 },
    b: (t) => {
      const y = -360 + Math.sin(t * 2) * 30, x = Math.sin(t * 1.3) * 40, a = -20 + Math.sin(t * 2.6) * 25;
      return (
        <g>
          <g transform={`translate(${x} ${y}) rotate(${a})`}>
            {Shape("M -170 -60 L 170 -90 Q 180 -10 160 40 L -160 70 Q -180 0 -170 -60 Z", TIN, { sw: 6 })}
            {rep(range(7), (i) => <path d={`M ${-130 + i * 44} ${-62 - i * 4} L ${-120 + i * 44} ${62 - i * 4}`} {...thin} stroke={dk(TIN, 0.25)} strokeWidth={4} />)}
            {Glint(-110, -30, 0.8)}
          </g>
          <g transform={`translate(${130 - x} ${-120 + Math.cos(t * 2.2) * 20}) rotate(${t * 120})`}>
            {Shape("M -40 -50 L 40 -50 L 44 0 L -44 0 Z", "#2F7FD0", { sw: 5 })}
            {rep([-36, 36], (u) => Rod(u, 0, u * 1.1, 50, "#2F7FD0", 9))}
          </g>
          {rep([[-240, -480], [-200, -300], [-250, -150], [180, -460]] as const, ([wx, wy], i) => <path d={`M ${wx + ((t * 200 + i * 70) % 80)} ${wy} q 80 -16 160 0`} {...thin} stroke="#7F8FA0" strokeWidth={5} />)}
        </g>
      );
    } },
  "wind-broken-umbrella": { d: "cheap umbrella blown inside-out in the wind, bent spokes and torn canopy, lying in the rain (ô gãy vì gió)", r: "",
    g: { w: 300, h: 300 },
    b: (t, v) => {
      const c = pick(v, ["#D8402F", "#2F7FD0", "#3A3A42", "#E8B04A"]), w = Math.sin(t * 4) * 5;
      return (
        <g transform={`rotate(${-30 + w} 0 -40)`}>
          {Rod(0, -10, 0, -200, METAL_D, 9)}
          {Stroke("M 0 -10 q 0 30 -24 30", "#5A3A2A", 9, 5)}
          {Shape("M 0 -200 L -120 -280 Q -90 -250 -84 -230 L -40 -250 L 0 -200 Z", c, { sw: 5 })}
          {Shape("M 0 -200 L 120 -270 Q 100 -244 96 -220 L 50 -232 L 0 -200 Z", dk(c, 0.15), { sw: 5 })}
          {Shape("M 0 -200 L -20 -300 L 30 -290 Z", lt(c, 0.15), { sw: 5 })}
          {rep([[-120, -280], [120, -270], [-20, -300], [60, -300], [-150, -230]] as const, ([x, y]) => <path d={`M 0 -200 L ${x} ${y}`} {...thin} stroke={METAL_D} strokeWidth={4} />)}
          <path d="M 60 -300 l 16 -10" stroke={METAL_D} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    } },
  "flood-street-sunk-motorbike": { d: "flooded street, brown water up to the seat of a stalled motorbike, ripples and floating leaves (xe máy chết máy giữa phố ngập)", r: "",
    g: { w: 620, h: 300 },
    b: (t, v) => {
      const c = pick(v, ["#C8352E", "#2F5FA0", "#3A3A42", "#E8E2D6"]);
      return (
        <g>
          {Shape("M -170 -190 Q -60 -230 70 -200 L 170 -170 L 150 -130 L -160 -140 Z", c, { sw: 6, hi: "M -120 -200 Q -40 -220 60 -196" })}
          {Box(-130, -236, 150, 34, DARK, { rx: 16, sw: 5 })}
          {Rod(150, -150, 190, -270, METAL_D, 12)}
          {Rod(160, -270, 230, -280, DARK, 12)}
          <circle cx={210} cy={-232} r={20} fill={YELLOW} {...s} strokeWidth={5} />
          {Shape("M 180 -260 L 230 -250 L 240 -200 L 190 -200 Z", c, { sw: 5 })}
          {Water(620, 140, t)}
          {rep([[-240, -150], [260, -146]] as const, ([x, y], i) => <path d={`M ${x - 16} ${y} Q ${x} ${y - 12} ${x + 16} ${y} Q ${x} ${y + 6} ${x - 16} ${y} Z`} fill={i ? GOLD : LEAF} {...s} strokeWidth={3} />)}
          {rep([-60, 120], (x, i) => <ellipse cx={x} cy={-138} rx={70 + 10 * Math.sin(t * 2 + i)} ry={8} fill="none" stroke={FLOOD_L} strokeWidth={4} />)}
        </g>
      );
    } },
  "flood-sandbag-doorway": { d: "shophouse doorway barricaded with a low wall of stacked sandbags and a board against flood water (bao cát chắn nước cửa nhà)", r: "",
    g: { w: 440, h: 620 },
    b: (_t, v) => {
      const c = pick(v, ["#C9B48A", "#E0D2A8", "#8FA0A8"]);
      return (
        <g>
          {Box(-210, -600, 420, 600, "#D9CDB0", { sw: 6 })}
          {Box(-150, -520, 300, 520, "#6A7580", { sw: 6 })}
          {rep(range(9), (i) => <path d={`M -150 ${-500 + i * 54} L 150 ${-500 + i * 54}`} {...thin} strokeWidth={3} stroke={dk("#6A7580", 0.3)} />)}
          {Box(-170, -200, 340, 26, WOOD, { grain: "h", sw: 5 })}
          {rep([-150, -60, 30, 120], (x) => Sandbag(x + 15, 0, 92, c))}
          {rep([-105, -15, 75, 150], (x) => Sandbag(x - 8, -42, 92, lt(c, 0.08)))}
          {rep([-60, 30, 110], (x) => Sandbag(x - 10, -84, 92, c))}
          {rep([-20, 70], (x) => Sandbag(x - 10, -126, 92, lt(c, 0.08)))}
        </g>
      );
    } },
  "flood-lane-tin-boat": { d: "small dented tin boat floating down a flooded alley with a paddle and a plastic basin of rescued things (thuyền tôn đi trong hẻm ngập)", r: "",
    g: { w: 600, h: 260 },
    b: (t, v) => {
      const bob = Math.sin(t * 1.8) * 5, c = pick(v, ["#5D8AA8", "#8A9A6A", "#B85A3A"]);
      return (
        <g>
          <g transform={`translate(0 ${bob}) rotate(${Math.sin(t * 1.4) * 2})`}>
            {Box(-40, -190, 80, 60, "#E05A8A", { rx: 10, sw: 5 })}
            {rep([[-30, -205, "#F4F1EA"], [10, -210, YELLOW]] as const, ([x, y, cc]) => <rect x={x} y={y} width={30} height={30} rx={5} fill={cc} {...s} strokeWidth={4} />)}
            {Rod(160, -250, 60, -60, WOOD_L, 10)}
            <path d="M 52 -66 L 70 -40 L 50 -20 L 36 -48 Z" fill={WOOD} {...s} strokeWidth={4} />
            {Shape("M -260 -170 L 260 -170 Q 230 -100 180 -90 L -180 -90 Q -240 -100 -260 -170 Z", c, { sw: 6, hi: "M -220 -150 L 220 -150" })}
            {rep([-120, 0, 120], (x) => <circle cx={x} cy={-130} r={4} fill={INK} />)}
          </g>
          {Water(600, 120, t)}
        </g>
      );
    } },
  "flood-floating-junk": { d: "flood water surface littered with floating debris: a plastic basin, flip-flops, a bottle and a styrofoam box (rác trôi nước lũ)", r: "",
    g: { w: 540, h: 120 },
    b: (t) => (
      <g>
        {Water(540, 50, t)}
        {rep([[-190, "#2F7FD0"], [60, "#E8E2D6"]] as const, ([x, c], i) => {
          const y = -54 + Math.sin(t * 2 + i) * 4;
          return i ? Box(x, y - 34, 90, 40, c, { sw: 5 }) : <path d={`M ${x - 60} ${y - 30} L ${x + 60} ${y - 30} L ${x + 44} ${y + 4} L ${x - 44} ${y + 4} Z`} fill={c} {...s} strokeWidth={5} />;
        })}
        {rep([[-60, "#D8402F"], [-20, YELLOW]] as const, ([x, c], i) => <ellipse cx={x} cy={-50 + Math.sin(t * 2.5 + i) * 3} rx={26} ry={9} fill={c} {...s} strokeWidth={4} />)}
        <g transform={`translate(210 ${-52 + Math.sin(t * 3) * 3}) rotate(-12)`}>{Box(-40, -12, 80, 24, "#9ED0C0", { rx: 10, sw: 4 })}{Box(40, -7, 16, 14, "#2F7FD0", { sw: 3 })}</g>
      </g>
    ) },
  "puddle-paper-boat": { d: "rain puddle with spreading ripple rings and a folded paper boat drifting on it (thuyền giấy trên vũng nước)", r: "",
    g: { w: 380, h: 120 },
    b: (t) => {
      const ph = (t * 0.8) % 1;
      return (
        <g>
          <path d="M -180 -8 Q -190 -40 -100 -44 Q 0 -54 120 -44 Q 196 -36 180 -10 Q 100 6 -40 4 Q -170 4 -180 -8 Z" fill="#7FA8C8" {...s} strokeWidth={5} />
          {rep([-90, 70], (x, i) => { const p = (ph + i * 0.5) % 1; return <ellipse cx={x} cy={-22} rx={14 + p * 50} ry={4 + p * 12} fill="none" stroke={lt("#7FA8C8", 0.5)} strokeWidth={4} opacity={1 - p} />; })}
          <g transform={`translate(${-10 + Math.sin(t * 0.9) * 20} ${-26 + Math.sin(t * 2) * 2})`}>
            {Shape("M -60 -20 L 60 -20 L 40 4 L -40 4 Z", WHITE, { sw: 4 })}
            {Shape("M -40 -20 L 0 -80 L 40 -20 Z", "#F3E8CC", { sw: 4 })}
            <path d="M 0 -80 L 0 -20" {...thin} strokeWidth={3} />
          </g>
        </g>
      );
    } },
  "muddy-road-ruts": { d: "muddy dirt road after rain, deep wheel ruts holding water and a trail of boot prints (đường lầy lội)", r: "",
    g: { w: 760, h: 70 },
    b: () => (
      <g>
        <path d="M -380 0 L -360 -50 Q 0 -66 360 -50 L 380 0 Z" fill={MUD} {...s} strokeWidth={5} />
        {rep([-36, -16], (y, i) => <path d={`M -350 ${y} Q 0 ${y - 8} 350 ${y}`} fill="none" stroke={MUD_D} strokeWidth={14} strokeLinecap="round" />)}
        {rep([-180, 120], (x) => <ellipse cx={x} cy={-26} rx={60} ry={6} fill="#8FB0C8" stroke={INK} strokeWidth={3} />)}
        {rep(range(7), (i) => <ellipse cx={-300 + i * 90} cy={-44 + (i % 2) * 10} rx={13} ry={5} fill={MUD_D} />)}
        {rep([-340, 300], (x) => Tuft(x, 0.6, "#7A8A44"))}
      </g>
    ) },
  "snow-covered-car": { d: "small car buried under a thick hump of snow after a snowfall, wheels and a scraped window peeking out (ô tô phủ tuyết)", r: "",
    g: { w: 600, h: 300 },
    b: (_t, v) => {
      const c = pick(v, ["#C8352E", "#2F5FA0", "#3A3A42"]);
      return (
        <g>
          {rep([-170, 170], (x) => <g><circle cx={x} cy={-44} r={44} fill={DARK} {...s} strokeWidth={6} /><circle cx={x} cy={-44} r={18} fill={METAL} {...s} strokeWidth={4} /></g>)}
          {Shape("M -270 -60 L -270 -130 Q -260 -150 -200 -156 L -130 -230 L 130 -230 L 200 -156 Q 260 -150 270 -130 L 270 -60 Z", c, { sw: 6 })}
          {Shape("M -110 -216 L 110 -216 L 160 -160 L -160 -160 Z", "#AFC8DA", { sw: 5 })}
          <path d="M -60 -180 q 60 -26 120 0" fill="#D4E4EE" stroke={INK} strokeWidth={3} />
          <path d="M -290 -110 Q -290 -170 -220 -170 Q -170 -250 -120 -270 Q 0 -300 120 -268 Q 180 -250 220 -170 Q 290 -170 290 -110 Q 300 -90 270 -96 L 250 -120 L 210 -140 L 150 -190 Q 140 -170 120 -200 L -120 -200 L -150 -170 L -210 -144 L -260 -120 Q -280 -90 -290 -110 Z" fill={SNOW} {...s} strokeWidth={5} />
          {SnowCap(-300, 300, -2, 26)}
          <rect x={250} y={-110} width={24} height={16} rx={4} fill={YELLOW} {...s} strokeWidth={3} />
        </g>
      );
    } },
  "snowy-bench-lamp": { d: "park bench capped with snow beside an old street lamp with a snowy top, snow piled at their feet; lamp glows at night (ghế đá và đèn phủ tuyết)", r: "",
    g: { w: 560, h: 780, seat: 110 },
    b: (_t, _v, night) => (
      <g>
        {night && Glow(160, -660, 160, "#FFD27A", 1)}
        {Rod(160, -620, 160, 0, "#2E3A34", 16)}
        {Shape("M 120 -700 L 200 -700 L 190 -620 L 130 -620 Z", night ? "#FFE08A" : "#F0E6C0", { sw: 5 })}
        {Shape("M 106 -700 L 160 -740 L 214 -700 Z", "#2E3A34", { sw: 5 })}
        {SnowCap(100, 220, -720, 24, 4)}
        {rep([-230, -30], (x) => Rod(x, -110, x, 0, "#2E3A34", 12))}
        {Box(-260, -122, 260, 22, WOOD, { grain: "h", sw: 5 })}
        {rep([-200, -170], (y) => Box(-260, y, 260, 20, WOOD, { sw: 5 }))}
        {SnowCap(-270, 10, -122, 20, 4)}
        {SnowCap(-270, 10, -200, 14, 4)}
        {SnowCap(-280, 280, 0, 30, 5)}
      </g>
    ) },
  "icicle-porch-eave": { d: "small wooden porch roof on two posts, thick snow on top and a row of long icicles hanging from the eave (mái hiên đóng băng)", r: "",
    g: { w: 560, h: 560 },
    b: (t) => (
      <g>
        {rep([-230, 230], (x) => Rod(x, -420, x, 0, WOOD_D, 18))}
        {Shape("M -280 -420 L 280 -420 L 240 -500 L -240 -500 Z", "#7A3E32", { sw: 6 })}
        {SnowCap(-250, 250, -500, 40, 5)}
        {Box(-280, -430, 560, 22, WOOD, { sw: 5 })}
        {rep(range(11), (i) => {
          const x = -250 + i * 50, L2 = 40 + ((i * 37) % 5) * 18;
          return <path key={i} d={`M ${x - 10} -408 L ${x + 10} -408 L ${x + 1} ${-408 + L2} L ${x - 1} ${-408 + L2} Z`} fill={ICE} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />;
        })}
        {rep([-150, 100], (x, i) => <circle cx={x} cy={-408 + 70 + ((t * 120 + i * 50) % 80)} r={5} fill={ICE} stroke={INK} strokeWidth={2} />)}
        {SnowCap(-280, 280, 0, 22, 5)}
      </g>
    ) },
  "snow-drift-fence": { d: "wooden picket fence half buried in deep wind-blown snow drifts, snow caps on each post (hàng rào vùi tuyết)", r: "",
    g: { w: 640, h: 260 },
    b: () => (
      <g>
        {rep(range(9), (i) => { const x = -280 + i * 70, h = 220 + (i % 2) * 14; return (
          <g>{Shape(`M ${x - 18} 0 L ${x - 18} ${-h + 20} L ${x} ${-h} L ${x + 18} ${-h + 20} L ${x + 18} 0 Z`, "#B89A70", { sw: 5 })}
            {SnowCap(x - 20, x + 20, -h + 8, 14, 3)}</g>); })}
        {rep([-150, -90], (y) => <rect x={-310} y={y} width={620} height={18} fill={dk("#B89A70", 0.12)} {...s} strokeWidth={4} />)}
        <path d="M -320 0 L -320 -60 Q -220 -150 -80 -100 Q 40 -60 140 -130 Q 260 -180 320 -80 L 320 0 Z" fill={SNOW} {...s} strokeWidth={5} />
        <path d="M -260 -70 Q -160 -120 -60 -84" {...thin} stroke={SNOW_S} strokeWidth={6} />
      </g>
    ) },
  "frosted-window-candle": { d: "small-paned window with frost creeping in from the corners and snow on the sill, a lit candle on the inside sill (cửa sổ đóng băng có nến)", r: "",
    g: { w: 340, h: 440 },
    b: (t, _v, night) => {
      const f = 1 + 0.1 * Math.sin(t * 11);
      return (
        <g>
          {Box(-160, -430, 320, 400, WOOD_D, { sw: 6 })}
          {Box(-130, -400, 260, 340, night ? "#2A3550" : "#9FC0D8", { sw: 5 })}
          {Glow(0, -150, 150, "#FFC75A", night ? 1.3 : 0.5)}
          {rep([[-130, -400, 1, 1], [130, -400, -1, 1], [-130, -60, 1, -1], [130, -60, -1, -1]] as const, ([x, y, a, b2]) => (
            <path d={`M ${x} ${y} L ${x + a * 90} ${y} Q ${x + a * 50} ${y + b2 * 20} ${x + a * 40} ${y + b2 * 50} Q ${x + a * 20} ${y + b2 * 60} ${x} ${y + b2 * 100} Z`} fill={lt(ICE, 0.4)} stroke={INK} strokeWidth={3} />
          ))}
          {Rod(0, -400, 0, -60, WOOD, 12)}
          {Rod(-130, -230, 130, -230, WOOD, 12)}
          {Box(-26, -150, 52, 90, CREAM, { rx: 4, sw: 4 })}
          <g transform={`translate(0 -150) scale(1 ${f})`}><path d="M 0 -50 Q 20 -20 12 -4 Q 0 4 -12 -4 Q -20 -20 0 -50 Z" fill="#FFB23A" stroke={INK} strokeWidth={3} /><path d="M 0 -30 Q 8 -14 0 -6 Q -8 -14 0 -30 Z" fill="#FFF0A0" /></g>
          {Box(-180, -40, 360, 40, WOOD, { sw: 6 })}
          {SnowCap(-178, 178, -40, 20, 4)}
        </g>
      );
    } },
  "autumn-rake-wheelbarrow": { d: "garden wheelbarrow heaped with fallen autumn leaves, a rake leaning on it and leaves blowing about (xe cút kít chở lá thu)", r: "",
    g: { w: 520, h: 300 },
    b: (t, v) => {
      const lc = (i: number) => pick(i + (v ?? 0), ["#D9822B", "#C8352E", "#E8B04A", "#A0522D"]);
      return (
        <g>
          {Rod(-200, -280, -130, 0, WOOD_L, 10)}
          {Shape("M -170 -20 L -110 -20 L -100 0 L -180 0 Z", METAL_D, { sw: 4 })}
          {rep([-60, 100], (x) => Rod(x, -110, x - 10, 0, METAL_D, 10))}
          <circle cx={190} cy={-44} r={44} fill={DARK} {...s} strokeWidth={6} /><circle cx={190} cy={-44} r={12} fill={METAL} {...s} strokeWidth={4} />
          {Rod(-200, -170, -90, -130, METAL_D, 10)}
          {rep(range(9), (i) => <ellipse cx={-120 + (i % 5) * 60} cy={-170 - Math.floor(i / 5) * 36} rx={46} ry={26} fill={lc(i)} {...s} strokeWidth={4} />)}
          {Shape("M -150 -170 L 210 -170 L 150 -90 L -90 -90 Z", "#3E7A4A", { sw: 6, hi: "M -120 -156 L 190 -156" })}
          {Rod(-150, -170, -240, -160, METAL_D, 10)}
          {rep([[-60, -10], [60, -6], [280, -20]] as const, ([x, y], i) => <g transform={`translate(${x + Math.sin(t + i) * 10} ${y}) rotate(${t * 40 + i * 60})`}><path d="M -16 0 Q 0 -12 16 0 Q 0 8 -16 0 Z" fill={lc(i + 2)} {...s} strokeWidth={3} /></g>)}
        </g>
      );
    } },
  "harvest-straw-rick": { d: "tall Vietnamese straw rick wound around a bamboo pole in the yard after the rice harvest, hens pecking at the foot (cây rơm sau mùa gặt)", r: "",
    g: { w: 360, h: 600 },
    b: () => (
      <g>
        {Rod(0, -600, 0, -380, BARK, 12)}
        {Shape("M -150 -30 Q -170 -260 -60 -400 Q 0 -440 60 -400 Q 170 -260 150 -30 Q 0 0 -150 -30 Z", STRAW, { sw: 6, hi: "M -100 -60 Q -120 -250 -40 -370" })}
        {rep(range(6), (i) => <path d={`M ${-130 + i * 10} ${-80 - i * 55} Q 0 ${-60 - i * 55} ${130 - i * 10} ${-80 - i * 55}`} {...thin} stroke={dk(STRAW, 0.3)} strokeWidth={4} />)}
        {Box(-70, -130, 60, 30, dk(STRAW, 0.15), { sw: 3 })}
        {rep([[-120, 1], [130, -1]] as const, ([x, d]) => (
          <g transform={`translate(${x} 0) scale(${d} 1)`}>
            <ellipse cx={0} cy={-34} rx={28} ry={20} fill="#B8682A" {...s} strokeWidth={4} />
            <circle cx={22} cy={-52} r={11} fill="#B8682A" {...s} strokeWidth={4} />
            <path d="M 30 -54 l 10 4 l -10 2 Z" fill={YELLOW} stroke={INK} strokeWidth={2} />
            <path d="M 18 -64 q 4 -8 8 0" fill={RED} stroke={INK} strokeWidth={2} />
            <path d="M -4 -14 l 0 14 M 6 -14 l 0 14" stroke={INK} strokeWidth={3} />
          </g>
        ))}
      </g>
    ) },
  "drought-cracked-field": { d: "dried-up paddy field in a drought, earth split into cracked plates, one withered tree and a cow skull (ruộng nứt nẻ vì hạn)", r: "",
    g: { w: 820, h: 560 },
    b: () => (
      <g>
        {BareTree(220, 520, "#7A6250")}
        <path d="M -410 0 L -400 -60 Q 0 -80 400 -60 L 410 0 Z" fill={CRACK} {...s} strokeWidth={5} />
        {rep(range(9), (i) => <path d={`M ${-370 + i * 92} -62 l ${10 - (i % 3) * 12} 24 l ${-14} 18 l 8 20`} {...thin} stroke={dk(CRACK, 0.5)} strokeWidth={4} />)}
        <path d="M -400 -34 Q 0 -44 400 -34" {...thin} stroke={dk(CRACK, 0.5)} strokeWidth={3} />
        {rep([-250, -60, 120], (x) => <g>{rep([-8, 0, 8], (u) => <path d={`M ${x + u} -64 l ${u * 1.5} -26`} stroke="#B8A050" strokeWidth={4} strokeLinecap="round" />)}</g>)}
        <g transform="translate(-160 -66)">
          <path d="M -30 0 Q -34 -30 0 -34 Q 34 -30 30 0 Q 0 8 -30 0 Z" fill={WHITE} {...s} strokeWidth={4} />
          <path d="M -28 -26 q -22 -10 -26 -30 M 28 -26 q 22 -10 26 -30" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <path d="M -28 -26 q -22 -10 -26 -30 M 28 -26 q 22 -10 26 -30" fill="none" stroke={CREAM} strokeWidth={5} strokeLinecap="round" />
          <circle cx={-10} cy={-16} r={5} fill={INK} /><circle cx={10} cy={-16} r={5} fill={INK} />
        </g>
      </g>
    ) },
  "drought-dry-well": { d: "old village well run dry in a drought, cracked rim, an empty bucket upside down and a dry rope (giếng cạn)", r: "",
    g: { w: 440, h: 300 },
    b: () => (
      <g>
        {Shape("M -120 0 L -120 -130 Q 0 -150 120 -130 L 120 0 Z", "#A89880", { sw: 6 })}
        <path d="M -100 -126 L -60 -136 L -40 -110 M 50 -130 l 20 30 l -10 30" {...thin} strokeWidth={4} />
        {rep(range(3), (r) => rep(range(4), (c) => <rect x={-110 + c * 56 + (r % 2) * 26} y={-110 + r * 34} width={44} height={26} rx={4} fill="none" stroke={dk("#A89880", 0.35)} strokeWidth={3} />))}
        <ellipse cx={0} cy={-138} rx={110} ry={22} fill="#3A3028" {...s} strokeWidth={5} />
        {rep([-110, 110], (x) => Rod(x, -290, x, -136, WOOD_D, 14))}
        {Rod(-130, -280, 130, -280, WOOD, 14)}
        <path d="M 0 -280 Q 10 -220 60 -200 Q 120 -170 150 -40" {...thin} stroke={STRAW} strokeWidth={5} />
        {Shape("M 130 0 L 140 -44 L 200 -44 L 210 0 Z", "#6A7580", { sw: 5 })}
      </g>
    ) },
  "dust-devil-swirl": { d: "spinning dust devil whirlwind over dry ground, a tapering funnel of sand with debris caught in it (lốc xoáy bụi)", r: "",
    g: { w: 340, h: 560 },
    b: (t) => {
      const sp = t * 3;
      return (
        <g>
          <path d="M -20 -10 L -150 -520 Q 0 -560 150 -520 L 20 -10 Z" fill={lt(DUST, 0.15)} {...s} strokeWidth={4} />
          {rep(range(7), (i) => {
            const y = -60 - i * 70, r = 40 + i * 18, x = Math.sin(sp * 0.5 + i * 0.6) * 12 * (i / 6);
            return <ellipse key={i} cx={x} cy={y} rx={r} ry={14 + i * 2} fill={i % 2 ? DUST : lt(DUST, 0.25)} {...s} strokeWidth={4} />;
          })}
          {rep(range(4), (i) => <path d={`M ${-40 - i * 20} ${-120 - i * 90} q ${60 + i * 20} -24 ${120 + i * 40} 0`} {...thin} stroke={dk(DUST, 0.35)} strokeWidth={4} />)}
          {rep([[0, -200], [2, -380], [4, -300]] as const, ([ph, y], i) => {
            const a = sp + ph, x = Math.cos(a) * (60 + i * 30);
            return <rect x={x - 10} y={y - 6 + Math.sin(a) * 8} width={20} height={12} fill={i ? LEAF_D : CREAM} {...s} strokeWidth={3} transform={`rotate(${a * 60} ${x} ${y})`} />;
          })}
          <ellipse cx={0} cy={-6} rx={130} ry={14} fill={dk(DUST, 0.1)} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "heat-haze-mirage-road": { d: "straight asphalt road on a scorching day with a shimmering mirage pool on the tarmac and wavy heat-haze lines (đường nắng nóng ảo ảnh)", r: "",
    g: { w: 900, h: 200 },
    b: (t) => (
      <g>
        <path d="M -450 0 L -60 -120 L 60 -120 L 450 0 Z" fill="#4E525A" {...s} strokeWidth={5} />
        {rep(range(4), (i) => { const y = -100 + i * 26, w = 4 + i * 5; return <rect x={-w / 2} y={y} width={w} height={10 + i * 4} fill={YELLOW} />; })}
        <ellipse cx={0} cy={-90} rx={110} ry={12} fill="#A8C8DE" stroke={INK} strokeWidth={3} />
        {rep(range(4), (i) => <path d={`M ${-150 + i * 90} ${-140 - (i % 2) * 20} q 10 ${-12 + 6 * Math.sin(t * 4 + i)} 20 0 t 20 0 t 20 0`} {...thin} stroke="#E8A050" strokeWidth={4} />)}
        <path d="M -450 0 L 450 0" {...thin} strokeWidth={5} />
      </g>
    ) },
  "burnt-out-campfire": { d: "burnt-out campfire: blackened logs in a stone ring, grey ash with a few dying embers and a thin wisp of smoke (đống lửa tàn)", r: "",
    g: { w: 280, h: 320 },
    b: (t, _v, night) => (
      <g>
        {rep(range(3), (i) => { const p = ((t * 0.4 + i / 3) % 1); return <circle key={i} cx={Math.sin(t + i * 2) * 14 + p * 20} cy={-80 - p * 220} r={14 + p * 20} fill="#B8B8B8" opacity={0.7 * (1 - p) + 0.1} />; })}
        <ellipse cx={0} cy={-18} rx={100} ry={20} fill="#8A8784" {...s} strokeWidth={4} />
        {Rod(-80, -20, 60, -60, "#2E2622", 20)}
        {Rod(80, -22, -50, -56, "#3A2E28", 20)}
        {rep([[-30, -40], [20, -36], [0, -50]] as const, ([x, y], i) => <circle cx={x} cy={y} r={6} fill="#FF7A2A" opacity={0.7 + 0.3 * Math.sin(t * 5 + i)} />)}
        {night && Glow(0, -36, 60, "#FF7A2A", 0.6)}
        {rep(range(8), (i) => { const a = (i / 8) * Math.PI * 2; return <ellipse key={i} cx={Math.cos(a) * 118} cy={-14 + Math.sin(a) * 18} rx={24} ry={16} fill={i % 2 ? "#9AA0A6" : "#C9C3B6"} {...s} strokeWidth={4} />; })}
      </g>
    ) },
};
