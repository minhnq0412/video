/** Eighth batch (2026-12-10): home and daily-life pieces (living room, bedroom, kitchen, bathroom, kids, pets, Asian
 *  floor tables) drawn with sets/mat.tsx materials, so family stories and the JP / KR drama tracks get furnished rooms. */
import React from "react";
import { C, CREAM, DARK, GOLD, INK, L, LEAF, LEAF_D, METAL, METAL_D, type PropDef, RED, Steam, WHITE, YELLOW, range, rep, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, Turned, dk, lt, pick } from "./mat";

const WOODS = ["#8A5A32", "#A97B4A", "#6E4A30", "#C9A06A", "#5A3A22"] as const;
const FABRIC = ["#C9874A", "#6E8FB5", "#7C9A6A", "#B5574B", "#8C6E9A", "#D9B45A", "#4F6A7A"] as const;
const STEEL = "#B9C2CB", GLASS = "#BFE3F0";

/** a soft upholstered block: fabric fill, seam stitch, ink outline */
const Cushion = (x: number, y: number, w: number, h: number, c: string, rx = 24) => (
  <g>{Box(x, y, w, h, c, { rx })}{Stitch(`M ${x + 14} ${y + 12} L ${x + w - 14} ${y + 12}`, lt(c, 0.5))}</g>
);

export const EXTRA8: Record<string, PropDef> = {
  sideboard: { d: "low sideboard cabinet with glass doors showing plates and cups, a vase on top (tủ ly)", r: "bg_furniture",
    g: { w: 700, h: 520 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Box(-340, -400, 680, 400, w, { grain: "h" })}
          {rep([-1, 1], (k) => <g>{Box(k < 0 ? -310 : 10, -370, 300, 200, GLASS, { flat: true, sw: 5 })}
            {rep([-100, -40, 20], (dx, i) => <ellipse cx={(k < 0 ? -160 : 160) + dx + 40} cy={-300} rx={24} ry={30} fill={pick((v ?? 0) + i + k, [WHITE, "#E6C8A0", "#BFD8C8"], 2)} {...s} strokeWidth={4} />)}
            <path d={`M ${k < 0 ? -300 : 20} -210 L ${k < 0 ? -20 : 300} -210`} stroke={dk(w, 0.3)} strokeWidth={6} />
            {rep([-260, -230], (y) => <rect x={(k < 0 ? -160 : 160) - 70} y={y} width={30} height={22} rx={3} fill={WHITE} {...s} strokeWidth={3} />)}
            {Glint(k < 0 ? -270 : 50, -340, 0.8)}</g>)}
          {rep([-1, 1], (k) => <g>{Box(k < 0 ? -310 : 10, -150, 300, 120, lt(w, 0.08), { sw: 5 })}<circle cx={k < 0 ? -30 : 30} cy={-90} r={8} fill={GOLD} {...s} strokeWidth={3} /></g>)}
          {Box(-356, -420, 712, 26, dk(w, 0.15), { rx: 5 })}
          {Shape("M 200 -420 Q 180 -470 210 -500 L 230 -500 Q 260 -470 240 -420 Z", pick(v, ["#3D6B8F", "#C8352E", "#E9E1D0"], 3))}
          {rep([-30, 0, 30], (a) => <path d={`M 220 -500 q ${a} -30 ${a * 1.6} -60`} fill="none" stroke={LEAF_D} strokeWidth={5} />)}
        </g>
      );
    } },
  "tv-cabinet": { d: "low TV cabinet with a flat TV, speakers and a game console (living room)", r: "bg_furniture",
    g: { w: 760, h: 560 },
    b: (t, v) => {
      const w = pick(v, WOODS), scr = pick(v, ["#7FC8F0", "#9BD08A", "#F0B87F"], 1);
      return (
        <g>
          {Box(-370, -170, 740, 150, w, { grain: "h" })}{rep([-1, 1], (k) => Rod(k * 330, -20, k * 330, 0, DARK, 12))}
          {rep([-240, 0, 240], (x) => <rect x={x - 100} y={-150} width={200} height={110} rx={6} fill="none" stroke={dk(w, 0.35)} strokeWidth={4} />)}
          {Box(-50, -126, 100, 30, DARK, { rx: 6, sw: 4 })}<circle cx={30} cy={-111} r={5} fill="#5AD1FF" />
          {Box(-260, -540, 520, 320, DARK, { rx: 10 })}<rect x={-240} y={-520} width={480} height={280} rx={4} fill={scr} />
          <path d={`M -240 -300 Q -120 ${-360 + 20 * Math.sin(t)} 0 -320 T 240 -340 L 240 -240 L -240 -240 Z`} fill={dk(scr, 0.2)} opacity={0.6} />{Glint(-190, -480, 1)}
          {Rod(0, -220, 0, -176, DARK, 18)}
          {rep([-1, 1], (k) => <g>{Box(k * 320 - 34, -360, 68, 190, "#3A3F47", { rx: 8, sw: 5 })}<circle cx={k * 320} cy={-320} r={18} fill={DARK} {...s} strokeWidth={4} /><circle cx={k * 320} cy={-240} r={26} fill={DARK} {...s} strokeWidth={4} /></g>)}
        </g>
      );
    } },
  "bean-bag": { d: "big squashy bean bag seat (kids' room, dorm, chill corner)", r: "seat chair",
    g: { w: 380, h: 260, seat: 110 },
    b: (_t, v) => {
      const c = pick(v, FABRIC);
      return <g>{Shape("M -180 0 Q -200 -140 -120 -220 Q -20 -280 90 -230 Q 190 -170 180 0 Z", c, { shade: "M 60 -10 Q 170 -60 170 -10 Z", hi: "M -140 -170 Q -80 -240 10 -246" })}<path d="M -60 -240 Q -40 -170 -80 -110" fill="none" stroke={dk(c, 0.3)} strokeWidth={5} /><path d="M -180 -10 Q 0 30 180 -10" fill="none" stroke={dk(c, 0.3)} strokeWidth={5} /></g>;
    } },
  loveseat: { d: "small two-seat sofa with plump cushions and a throw pillow", r: "seat chair seat_front",
    g: { w: 560, h: 380, seat: 140 },
    b: (_t, v) => {
      const c = pick(v, FABRIC), w = pick(v, WOODS, 1);
      return (
        <g>
          {Cushion(-260, -380, 520, 230, c, 40)}
          {rep([-1, 1], (k) => <g>{Shape(`M ${k * 280 - 50} -250 Q ${k * 280} -290 ${k * 280 + 50} -250 L ${k * 280 + 50} -40 L ${k * 280 - 50} -40 Z`, dk(c, 0.08), { hi: `M ${k * 280 - 36} -246 Q ${k * 280} -274 ${k * 280 + 30} -250` })}{Rod(k * 270, -40, k * 276, 0, w, 12)}</g>)}
          {rep([-1, 1], (k) => Cushion(k < 0 ? -230 : 4, -160, 226, 120, lt(c, 0.08), 18))}
          {Shape("M 120 -300 Q 200 -330 220 -270 Q 230 -200 160 -190 Q 100 -200 120 -300 Z", pick(v, [YELLOW, "#F4F1EA", RED, "#9BC08A"], 2))}
        </g>
      );
    } },
  recliner: { d: "big padded recliner armchair with the footrest up (grandpa's chair, TV chair)", r: "seat chair seat_front",
    g: { w: 460, h: 420, seat: 150 },
    b: (_t, v) => {
      const c = pick(v, ["#6E4A30", "#4F6A7A", "#7A3A2A", "#8C6E5A"]);
      return (
        <g>
          {Shape("M -200 -150 Q -230 -400 -120 -420 Q 60 -430 80 -380 L 60 -150 Z", c, { hi: "M -190 -200 Q -210 -380 -120 -404" })}
          {Cushion(-200, -180, 380, 90, lt(c, 0.06), 20)}
          {Shape("M 140 -170 L 300 -140 Q 320 -110 290 -96 L 130 -110 Z", dk(c, 0.05))}
          {Shape("M -220 -260 Q -240 -300 -200 -300 L -150 -300 L -150 -90 L -220 -90 Z", dk(c, 0.1))}
          {Box(-210, -90, 400, 90, dk(c, 0.3), { rx: 10, sw: 5 })}
        </g>
      );
    } },
  ottoman: { d: "round padded footstool / ottoman with tufted top", r: "seat chair seat_front",
    g: { w: 280, h: 170, seat: 150 },
    b: (_t, v) => {
      const c = pick(v, FABRIC);
      return <g>{Box(-130, -150, 260, 130, c, { rx: 30 })}<ellipse cx={0} cy={-150} rx={130} ry={24} fill={lt(c, 0.15)} {...s} strokeWidth={6} />{rep([-60, 0, 60], (x) => <circle cx={x} cy={-150} r={5} fill={dk(c, 0.4)} />)}{rep([-100, 100], (x) => Rod(x, -24, x, 0, DARK, 10))}</g>;
    } },
  "bar-cart": { d: "brass bar cart on wheels with bottles, glasses and a shaker", r: "beside",
    g: { w: 360, h: 380 },
    b: (_t, v) => {
      const m = pick(v, [GOLD, STEEL, "#2F3640"]);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 150, -330, k * 150, -40, m, 12))}{Rod(150, -330, 200, -380, m, 10)}
          {rep([-300, -120], (y) => Box(-170, y, 340, 18, dk(m, 0.1), { rx: 4, sw: 5 }))}
          {rep([-130, -80, -30, 40], (x, i) => { const c = pick((v ?? 0) + i, ["#5A8A4A", "#8E2B22", "#D9A93B", "#BFE3F0"], 4); return <g>{Shape(`M ${x - 16} -300 L ${x - 16} -380 Q ${x - 16} -396 ${x - 6} -404 L ${x - 6} -440 L ${x + 6} -440 L ${x + 6} -404 Q ${x + 16} -396 ${x + 16} -380 L ${x + 16} -300 Z`, c, { hi: `M ${x - 8} -310 L ${x - 8} -380` })}<rect x={x - 14} y={-360} width={28} height={30} fill={CREAM} /></g>; })}
          {rep([90, 130], (x) => <path d={`M ${x - 18} -340 L ${x + 18} -340 L ${x + 10} -302 L ${x - 10} -302 Z`} fill={GLASS} {...s} strokeWidth={4} />)}
          {rep([-60, 40], (x) => <g>{Box(x - 40, -110, 80, 60, "#E9E1D0", { rx: 6, sw: 4 })}</g>)}
          {rep([-1, 1], (k) => C(k * 150, -24, 24, DARK, 5))}
        </g>
      );
    } },
  "birdcage-stand": { d: "domed birdcage hanging from a tall stand with a little songbird inside (grandpa's bird, chim cảnh)", r: "beside",
    g: { w: 300, h: 820 },
    b: (t, v) => {
      const bird = pick(v, [YELLOW, "#E8893A", "#5FA3D9", "#9BC08A"]);
      return (
        <g>
          {Rod(-80, 0, -80, -800, METAL_D, 14)}{Rod(-80, -800, 40, -800, METAL_D, 10)}{Rod(40, -800, 40, -740, METAL_D, 4)}
          {Shape("M -150 0 L -10 0 L -80 -40 Z", DARK)}
          <path d="M -60 -380 L -60 -620 Q -60 -740 40 -740 Q 140 -740 140 -620 L 140 -380 Z" fill={lt(GOLD, 0.6)} opacity={0.35} />
          {rep(range(7), (i) => <path d={`M ${-60 + i * 33} -380 L ${-60 + i * 33} ${-620 - Math.sin((i / 6) * Math.PI) * 110}`} stroke={GOLD} strokeWidth={5} />)}
          <path d="M -60 -380 L -60 -620 Q -60 -740 40 -740 Q 140 -740 140 -620 L 140 -380" fill="none" {...s} strokeWidth={6} />
          {Box(-74, -390, 228, 24, dk(GOLD, 0.2), { rx: 4, sw: 5 })}
          {Rod(-50, -490, 130, -490, "#8A5A32", 8)}
          <g transform={`translate(40 ${-520 + Math.abs(Math.sin(t * 3)) * -6})`}><ellipse cx={0} cy={0} rx={30} ry={22} fill={bird} {...s} strokeWidth={4} /><circle cx={22} cy={-20} r={15} fill={bird} {...s} strokeWidth={4} /><path d="M 35 -22 L 48 -18 L 35 -14 Z" fill="#E8893A" /><circle cx={26} cy={-23} r={3} fill={INK} /><path d="M -28 0 L -50 8 L -28 10 Z" fill={dk(bird, 0.2)} {...s} strokeWidth={3} /></g>
        </g>
      );
    } },
  "umbrella-stand": { d: "umbrella stand by the door with a few long umbrellas", r: "bg_furniture",
    g: { w: 180, h: 420 },
    b: (_t, v) => (
      <g>
        {rep([-30, 0, 30], (x, i) => { const c = pick((v ?? 0) + i, [RED, "#2F3640", "#3D6B8F", YELLOW, "#7C9A6A"], 1); return <g>{Rod(x * 1.4, -200, x * 1.8, -380, DARK, 6)}<path d={`M ${x * 1.8} -380 q 0 -24 ${x < 0 ? -22 : 22} -24`} fill="none" stroke={DARK} strokeWidth={8} strokeLinecap="round" />{Shape(`M ${x * 1.4 - 20} -160 L ${x * 1.4} -330 L ${x * 1.4 + 20} -160 Z`, c)}</g>; })}
        {Box(-80, -200, 160, 200, pick(v, ["#3A3F47", "#C9B49A", "#8E2B22"], 2), { rx: 10 })}
        <path d="M -80 -160 L 80 -160" stroke={GOLD} strokeWidth={6} />
      </g>
    ) },
  "laundry-basket": { d: "woven laundry basket piled with clothes", r: "beside",
    g: { w: 260, h: 240 },
    b: (_t, v) => (
      <g>
        {rep(range(4), (i) => <path d={`M ${-100 + i * 50} -170 q 20 -60 50 -20`} fill={pick((v ?? 0) + i, [WHITE, "#6E8FB5", "#F07A8C", YELLOW], 1)} {...s} strokeWidth={5} />)}
        {Shape("M -120 -170 L 120 -170 L 100 0 L -100 0 Z", "#D8B070", { shade: "M 60 -170 L 120 -170 L 100 0 L 50 0 Z" })}
        {rep([-130, -90, -50], (y) => <path d={`M ${-118 + (y + 170) * 0.1} ${y} L ${118 - (y + 170) * 0.1} ${y}`} stroke={dk("#D8B070", 0.35)} strokeWidth={4} />)}
        {rep(range(7), (i) => <path d={`M ${-90 + i * 30} -165 L ${-80 + i * 27} -5`} stroke={dk("#D8B070", 0.25)} strokeWidth={3} />)}
        {Box(-130, -186, 260, 22, lt("#D8B070", 0.1), { rx: 10, sw: 5 })}
      </g>
    ) },
  "ironing-board": { d: "ironing board on folding legs with an iron and a shirt", r: "beside",
    g: { w: 520, h: 300 },
    b: (_t, v) => (
      <g>
        {Rod(-160, -250, 140, 0, METAL_D, 10)}{Rod(140, -250, -160, 0, METAL_D, 10)}
        {Shape("M -260 -250 L 170 -250 Q 260 -250 260 -232 Q 260 -214 170 -214 L -260 -214 Z", pick(v, ["#6E8FB5", "#F07A8C", "#9BC08A"]))}
        {Shape("M -200 -256 L -60 -256 L -40 -276 L -210 -276 Z", WHITE)}
        {Shape("M 60 -256 L 160 -256 Q 170 -296 120 -300 L 80 -300 Q 50 -290 60 -256 Z", STEEL, { hi: "M 70 -270 L 140 -290" })}
        {Rod(90, -300, 130, -300, RED, 10)}
      </g>
    ) },
  "air-conditioner": { d: "wall-mounted air conditioner blowing cool air (noblock: hangs high on the wall)", r: "noblock bg_furniture",
    g: { w: 460, h: 900 },
    b: (t) => (
      <g transform="translate(0 -740)">
        {Box(-220, -70, 440, 150, "#F4F1EA", { rx: 24 })}
        {rep([30, 50], (y) => <path d={`M -190 ${y} L 190 ${y}`} stroke="#C9C3B6" strokeWidth={4} />)}
        <circle cx={160} cy={-30} r={6} fill="#5AD1FF" />
        {rep([-120, 0, 120], (x, i) => <path d={`M ${x} 100 q ${10 * Math.sin(t * 2 + i)} 40 0 80`} fill="none" stroke="#BFE3F0" strokeWidth={6} strokeLinecap="round" opacity={0.7} />)}
      </g>
    ) },
  "space-heater": { d: "electric space heater with glowing orange bars", r: "beside",
    g: { w: 240, h: 320 },
    b: (t) => (
      <g>
        {Box(-110, -300, 220, 280, "#E9E1D0", { rx: 20 })}
        {Glow(0, -170, 140, "#FF9A3A", 0.5 + 0.1 * Math.sin(t * 2))}
        {rep(range(5), (i) => <rect x={-80} y={-260 + i * 40} width={160} height={16} rx={8} fill="#FF7A3A" {...s} strokeWidth={4} />)}
        {Box(-120, -24, 240, 24, "#5A5F66", { rx: 10, sw: 5 })}
      </g>
    ) },
  "bath-mirror-cabinet": { d: "bathroom vanity: washbasin cabinet with a big mirror, toothbrush cup and soap", r: "counter",
    g: { w: 520, h: 760, front: true },
    b: () => (
      <g>
        {Box(-200, -740, 400, 380, GLASS, { rx: 20, flat: true })}<path d="M -150 -680 L -60 -580 M -120 -690 L -30 -590" stroke={WHITE} strokeWidth={10} strokeLinecap="round" opacity={0.6} />
        <rect x={-200} y={-740} width={400} height={380} rx={20} fill="none" {...s} strokeWidth={10} />
        {Rod(0, -310, 0, -330, STEEL, 16)}{Rod(0, -330, 40, -330, STEEL, 10)}
        <path d="M 120 -300 L 170 -300 L 164 -360 L 126 -360 Z" fill="#9BD0E0" {...s} strokeWidth={4} />{rep([136, 150], (x) => <path d={`M ${x} -360 L ${x + 4} -400`} stroke={pick(x, [RED, "#3D6B8F"])} strokeWidth={8} strokeLinecap="round" />)}
      </g>
    ),
    f: (_t, v) => {
      const c = pick(v, ["#F4F1EA", "#8A6A4A", "#3A4A5A"]);
      return <g>{Box(-240, -290, 480, 290, c, { grain: c === "#8A6A4A" ? "v" : undefined })}{rep([-1, 1], (k) => <rect x={k < 0 ? -220 : 10} y={-250} width={210} height={220} rx={6} fill="none" stroke={dk(c, 0.25)} strokeWidth={4} />)}<ellipse cx={0} cy={-300} rx={200} ry={26} fill={WHITE} {...s} strokeWidth={6} /><ellipse cx={0} cy={-300} rx={120} ry={12} fill="#D9E6EC" /></g>;
    } },
  "gaming-desk": { d: "gaming desk with two glowing monitors, RGB keyboard and a racing-style gaming chair", r: "table seat table_set blocking",
    g: { w: 720, h: 600, seat: 190, front: true },
    b: (t, v) => {
      const rgb = pick(v, ["#5AD1FF", "#FF5AD1", "#7CFF5A"]);
      return (
        <g>
          {Shape("M -90 -560 Q 0 -600 90 -560 L 100 -220 L -100 -220 Z", pick(v, ["#C8352E", "#2F3640", "#3D6B8F"], 1), { hi: "M -74 -540 Q 0 -570 74 -540" })}
          {Shape("M -40 -540 L 40 -540 L 36 -440 L -36 -440 Z", DARK)}
          {rep([-1, 1], (k) => <g>{Box(k * 190 - 140, -500, 280, 180, DARK, { rx: 8 })}<rect x={k * 190 - 126} y={-486} width={252} height={152} fill={k < 0 ? "#2A4A7A" : "#3A2A6A"} /><path d={`M ${k * 190 - 110} -380 L ${k * 190 - 40} -440 L ${k * 190 + 20} -400 L ${k * 190 + 100} -470`} stroke={rgb} strokeWidth={6} fill="none" />{Rod(k * 190, -320, k * 190, -214, DARK, 14)}</g>)}
          {Glow(0, -260, 260, rgb, 0.25 + 0.08 * Math.sin(t * 3))}
          {Shape("M -180 -214 L 160 -214 L 150 -236 L -170 -236 Z", DARK)}<path d="M -168 -226 L 150 -226" stroke={rgb} strokeWidth={4} />
        </g>
      );
    },
    f: () => <g>{rep([-320, 320], (x) => Rod(x, -190, x, 0, DARK, 18))}{Box(-350, -212, 700, 28, "#2F3640", { rx: 6 })}</g> },
  "guitar-stand": { d: "acoustic guitar resting on a stand next to an amp", r: "beside",
    g: { w: 360, h: 520 },
    b: (_t, v) => {
      const c = pick(v, ["#C9874A", "#8E2B22", "#2F3640", "#D9B45A"]);
      return (
        <g>
          {Rod(-110, 0, -60, -150, DARK, 8)}{Rod(-10, 0, -60, -150, DARK, 8)}
          <g transform="rotate(-8 -60 -260)">
            {Box(-74, -500, 28, 260, "#5A3A22", { rx: 4 })}{Box(-82, -540, 44, 60, "#3A2A22", { rx: 8, sw: 5 })}
            {Shape("M -60 -270 Q -150 -280 -140 -200 Q -170 -140 -140 -80 Q -100 -20 -60 -26 Q -20 -20 20 -80 Q 50 -140 20 -200 Q 30 -280 -60 -270 Z", c, { hi: "M -130 -190 Q -150 -140 -128 -90" })}
            <circle cx={-60} cy={-170} r={30} fill={DARK} {...s} strokeWidth={5} />{Box(-90, -100, 60, 14, "#3A2A22", { rx: 4, sw: 4 })}
          </g>
          {Box(60, -240, 150, 240, "#2F3640", { rx: 10 })}<rect x={76} y={-220} width={118} height={120} rx={6} fill="#5A5F66" />{rep([0, 1, 2], (i) => <circle cx={96 + i * 38} cy={-60} r={9} fill={GOLD} {...s} strokeWidth={3} />)}
        </g>
      );
    } },
  "toy-box": { d: "open wooden toy chest spilling toys: teddy bear, ball, blocks", r: "beside",
    g: { w: 440, h: 360 },
    b: (_t, v) => {
      const w = pick(v, ["#E8893A", "#6E8FB5", "#9BC08A", "#F07A8C"]);
      return (
        <g>
          {Shape("M -190 -210 L 190 -210 L 210 -340 L -170 -340 Z", lt(w, 0.15))}
          <g transform="translate(-60 -230)">{C(0, -40, 50, "#C9874A", 5)}{C(-40, -80, 20, "#C9874A", 5)}{C(40, -80, 20, "#C9874A", 5)}{rep([-18, 18], (x) => <circle cx={x} cy={-48} r={5} fill={INK} />)}<ellipse cx={0} cy={-28} rx={14} ry={10} fill={CREAM} /></g>
          {C(80, -240, 40, RED, 5)}<path d="M 44 -240 Q 80 -220 116 -240" fill="none" stroke={WHITE} strokeWidth={6} />
          {Box(-180, -220, 360, 220, w, { grain: "h" })}
          {Box(160, -60, 60, 60, YELLOW, { sw: 5 })}{Box(200, -50, 50, 50, "#5FA3D9", { sw: 5 })}<text x={190} y={-18} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={36} fill={INK}>A</text>
          {rep([-120, 0, 120], (x, i) => <text x={x} y={-80} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={60} fill={lt(w, 0.5)}>{"ABC"[i]}</text>)}
        </g>
      );
    } },
  "rocking-horse": { d: "wooden rocking horse with a red saddle (child rides it)", r: "ride seat",
    g: { w: 520, h: 440, seat: 230 },
    b: (_t, v) => {
      const c = pick(v, [WHITE, "#C9874A", "#D9B45A"]), w = pick(v, WOODS, 1);
      return (
        <g>
          <path d="M -250 -40 Q 0 30 250 -40" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" /><path d="M -250 -40 Q 0 30 250 -40" fill="none" stroke={w} strokeWidth={18} strokeLinecap="round" />
          {rep([-130, -60, 70, 140], (x) => Rod(x, -200, x * 1.2, -10, c, 22))}
          {Shape("M -170 -280 Q -180 -190 -100 -180 L 140 -180 Q 190 -200 180 -280 Q 150 -300 0 -296 Z", c)}
          {Shape("M 130 -280 L 170 -400 Q 200 -440 250 -420 L 280 -370 Q 270 -350 240 -360 L 200 -300 Z", c)}
          {Shape("M 170 -400 Q 150 -440 190 -450 Q 170 -380 140 -300 Z", pick(v, ["#8E2B22", "#5A3A22", "#2F3640"], 2))}
          <circle cx={232} cy={-406} r={6} fill={INK} />
          {Shape("M -60 -300 Q 0 -330 60 -300 L 50 -270 L -50 -270 Z", RED)}
          {Shape("M -180 -270 Q -230 -240 -210 -170 Q -190 -230 -160 -240 Z", pick(v, ["#8E2B22", "#5A3A22", "#2F3640"], 2))}
        </g>
      );
    } },
  "changing-table": { d: "baby changing table with a padded mat, diapers and baskets", r: "counter",
    g: { w: 460, h: 380, front: true },
    b: () => <g>{Shape("M -150 -320 Q -100 -350 -40 -330 L -40 -300 L -150 -300 Z", "#BFE3F0")}{rep([60, 110, 160], (x) => Box(x - 22, -340, 44, 40, WHITE, { rx: 8, sw: 4 }))}</g>,
    f: (_t, v) => {
      const w = pick(v, [WHITE, "#C9A06A", "#E9E1D0"]);
      return <g>{Box(-220, -300, 440, 300, w, { grain: w === "#C9A06A" ? "h" : undefined })}{rep([-200, -110], (y) => <path d={`M -200 ${y} L 200 ${y}`} stroke={dk(w, 0.3)} strokeWidth={5} />)}{rep([-120, 0, 120], (x, i) => Box(x - 50, -90, 100, 80, pick((v ?? 0) + i, ["#F07A8C", "#9BC08A", "#6E8FB5"], 3), { rx: 10, sw: 4 }))}</g>;
    } },
  "dog-bed": { d: "round pet bed with a sleeping puppy and a food bowl", r: "beside",
    g: { w: 360, h: 180 },
    b: (t, v) => {
      const c = pick(v, FABRIC), dog = pick(v, ["#C9874A", WHITE, "#5A3A22", "#E6C8A0"], 1);
      return (
        <g>
          <ellipse cx={-30} cy={-50} rx={150} ry={60} fill={c} {...s} />
          <g transform={`translate(-30 -80) scale(1 ${1 + 0.03 * Math.sin(t * 2)})`}><ellipse cx={0} cy={0} rx={80} ry={40} fill={dog} {...s} strokeWidth={5} /><circle cx={70} cy={-14} r={32} fill={dog} {...s} strokeWidth={5} /><path d="M 54 -40 Q 40 -10 60 0" fill={dk(dog, 0.2)} {...s} strokeWidth={4} /><path d="M 70 -16 q 8 6 16 0" fill="none" stroke={INK} strokeWidth={4} /></g>
          <ellipse cx={-30} cy={-30} rx={150} ry={34} fill={dk(c, 0.15)} {...s} />
          <path d="M 120 -10 L 130 -40 L 190 -40 L 200 -10 Z" fill={RED} {...s} strokeWidth={5} /><ellipse cx={160} cy={-40} rx={30} ry={6} fill="#8A5A32" />
        </g>
      );
    } },
  "cat-tree": { d: "carpeted cat tree with platforms, a hidey box and a cat on top", r: "beside",
    g: { w: 400, h: 760 },
    b: (t, v) => {
      const c = pick(v, ["#C9B49A", "#9AA0A6", "#E6C8A0"]), cat = pick(v, ["#E8893A", "#2F3640", WHITE, "#9AA0A6"], 1);
      return (
        <g>
          {Box(-180, -40, 360, 40, c, { rx: 8 })}
          {rep([[-80, -40, -420], [90, -40, -620]] as const, ([x, y0, y1]) => <g>{Box(x - 26, y1, 52, y0 - y1, "#D8B070", { rx: 6, flat: true })}{rep(range(Math.floor((y0 - y1) / 40)), (i) => <path d={`M ${x - 24} ${y1 + i * 40 + 20} L ${x + 24} ${y1 + i * 40 + 30}`} stroke={dk("#D8B070", 0.35)} strokeWidth={4} />)}<rect x={x - 26} y={y1} width={52} height={y0 - y1} rx={6} fill="none" {...s} strokeWidth={5} /></g>)}
          {Box(-180, -300, 200, 130, c, { rx: 20 })}<ellipse cx={-80} cy={-230} rx={44} ry={40} fill={dk(c, 0.5)} {...s} strokeWidth={5} />
          {Box(-160, -440, 160, 26, c, { rx: 10 })}{Box(10, -640, 170, 26, c, { rx: 10 })}
          <g transform={`translate(90 -640)`}><ellipse cx={0} cy={-30} rx={60} ry={32} fill={cat} {...s} strokeWidth={5} /><circle cx={-50} cy={-50} r={28} fill={cat} {...s} strokeWidth={5} />{rep([-70, -34], (x) => <path d={`M ${x - 10} -70 L ${x} -92 L ${x + 10} -70 Z`} fill={cat} {...s} strokeWidth={4} />)}<path d={`M 56 -30 Q ${90 + 10 * Math.sin(t * 2)} -10 80 30`} fill="none" stroke={INK} strokeWidth={16} strokeLinecap="round" /><path d={`M 56 -30 Q ${90 + 10 * Math.sin(t * 2)} -10 80 30`} fill="none" stroke={cat} strokeWidth={8} strokeLinecap="round" /><path d="M -62 -50 q 6 4 12 0 M -44 -50 q 6 4 12 0" fill="none" stroke={INK} strokeWidth={3} /></g>
        </g>
      );
    } },
  "plant-stand": { d: "tiered wooden plant stand full of potted plants (balcony / porch)", r: "bg_furniture",
    g: { w: 480, h: 640 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 220, 0, k * 120, -560, w, 16))}
          {rep([[-220, -180], [-180, -370], [-140, -560]] as const, ([x, y], j) => <g>{Box(x, y, -x * 2, 22, lt(w, 0.08), { rx: 4, sw: 5 })}
            {rep(range(Math.round(-x / 70)), (i) => { const px = x + 50 + i * 100, pc = pick((v ?? 0) + i * 3 + j, ["#B5643C", "#E9E1D0", "#6E8FB5", "#D9B45A"], 2), plant = pick((v ?? 0) + i + j * 5, [0, 1, 2], 1);
              return <g>{plant === 0 ? rep([-30, 0, 30], (a) => <path d={`M ${px} ${y - 50} q ${a} -60 ${a * 1.5} -110`} fill="none" stroke={LEAF_D} strokeWidth={10} strokeLinecap="round" />)
                : plant === 1 ? <g>{C(px, y - 90, 44, LEAF, 5)}{C(px - 30, y - 70, 30, LEAF_D, 5)}{C(px + 14, y - 120, 10, RED, 3)}</g>
                : <g>{rep([-50, 0, 50], (a) => <path d={`M ${px} ${y - 50} Q ${px + a} ${y - 90} ${px + a * 1.4} ${y - 40}`} fill="none" stroke={LEAF} strokeWidth={14} strokeLinecap="round" />)}</g>}
                <path d={`M ${px - 34} ${y} L ${px - 40} ${y - 56} L ${px + 40} ${y - 56} L ${px + 34} ${y} Z`} fill={pc} {...s} strokeWidth={5} /></g>; })}</g>)}
        </g>
      );
    } },
  chabudai: { d: "Japanese round low table (chabudai) with tea cups and a rice bowl; sit on the floor at it", r: "lowtable seat table_set",
    g: { w: 520, h: 200, seat: 40, front: true },
    b: () => <g>{rep([-120, 40], (x) => <g><path d={`M ${x - 26} -150 L ${x + 26} -150 L ${x + 20} -122 L ${x - 20} -122 Z`} fill={WHITE} {...s} strokeWidth={4} /><path d={`M ${x - 24} -146 L ${x + 24} -146`} stroke="#3D6B8F" strokeWidth={4} /></g>)}<path d="M 120 -150 Q 160 -110 200 -150 Z" fill="#E9E1D0" {...s} strokeWidth={4} /><ellipse cx={160} cy={-150} rx={40} ry={8} fill={WHITE} /></g>,
    f: (_t, v) => {
      const w = pick(v, WOODS);
      return <g>{rep([-180, 180], (x) => Rod(x, -110, x, 0, dk(w, 0.15), 18))}{Box(-240, -136, 480, 30, w, { rx: 14, grain: "h" })}<path d="M -230 -106 Q 0 -86 230 -106" fill="none" stroke={dk(w, 0.3)} strokeWidth={6} /></g>;
    } },
  soban: { d: "Korean low dining table (soban) with rice, soup and side dishes (banchan); sit on the floor at it", r: "lowtable seat table_set",
    g: { w: 560, h: 220, seat: 40, front: true },
    b: () => (
      <g>
        {rep([-180, -110, 110, 180], (x, i) => <g><ellipse cx={x} cy={-146} rx={28} ry={8} fill={WHITE} {...s} strokeWidth={4} /><ellipse cx={x} cy={-150} rx={18} ry={6} fill={["#C8352E", "#7FB069", "#E8893A", "#D9B45A"][i]} /></g>)}
        {rep([-40, 40], (x) => <g><path d={`M ${x - 34} -170 Q ${x} -130 ${x + 34} -170 Z`} fill={pick(x, ["#C9B49A", "#3A3F47"])} {...s} strokeWidth={4} /><ellipse cx={x} cy={-170} rx={34} ry={8} fill={x < 0 ? WHITE : "#E8893A"} {...s} strokeWidth={3} /></g>)}
        {Rod(-20, -176, 30, -230, METAL, 5)}{Rod(-10, -176, 40, -226, METAL, 5)}
      </g>
    ),
    f: (_t, v) => {
      const w = pick(v, ["#7A3A2A", "#5A3A22", "#8A5A32"]);
      return <g>{rep([-1, 1], (k) => <g>{Box(k * 230 - 22, -120, 44, 120, dk(w, 0.1), { flat: true })}<path d={`M ${k * 230} -90 Q ${k * 260} -40 ${k * 230} 0`} fill="none" stroke={GOLD} strokeWidth={4} /></g>)}{Box(-260, -146, 520, 32, w, { rx: 6, grain: "h" })}{Box(-250, -120, 500, 22, dk(w, 0.2), { flat: true, sw: 5 })}</g>;
    } },
  "rice-chest": { d: "wooden rice bin with a lift-up lid and a scoop (thùng gạo in the kitchen)", r: "beside",
    g: { w: 360, h: 320 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return <g>{Box(-160, -260, 320, 260, w, { grain: "h" })}{Shape("M -170 -260 L 170 -260 L 190 -320 L -150 -320 Z", lt(w, 0.1))}<rect x={-60} y={-180} width={120} height={60} rx={6} fill={CREAM} {...s} strokeWidth={4} /><text x={0} y={-136} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={34} fill={RED}>GẠO</text>{rep([-110, 110], (x) => Box(x - 16, -40, 32, 40, dk(w, 0.2), { flat: true, sw: 4 }))}</g>;
    } },
  "range-hood-stove": { d: "modern kitchen stove top with a stainless range hood, pots and a frying pan", r: "counter beside",
    g: { w: 600, h: 820, front: true },
    b: (t) => (
      <g>
        {Shape("M -140 -820 L 140 -820 L 140 -660 L 260 -560 L -260 -560 L -140 -660 Z", STEEL, { hi: "M -120 -800 L -120 -680", shade: "M 60 -820 L 140 -820 L 140 -660 L 260 -560 L 120 -560 Z" })}
        {Glow(0, -540, 120, "#FFF1C8", 0.4)}
        {Shape("M -200 -300 L -40 -300 L -50 -400 L -190 -400 Z", "#5A5F66", { hi: "M -180 -390 L -180 -310" })}{Rod(-200, -380, -250, -380, DARK, 12)}{Steam(t, -120, -420, 0.8)}
        {Shape("M 40 -300 Q 120 -270 200 -300 L 200 -310 L 40 -310 Z", DARK)}{Rod(200, -305, 320, -320, DARK, 12)}
      </g>
    ),
    f: (t, v) => {
      const c = pick(v, ["#F4F1EA", "#3A4A5A", "#8A6A4A"]);
      return <g>{Box(-300, -290, 600, 290, c, { grain: c === "#8A6A4A" ? "v" : undefined })}{Box(-300, -300, 600, 24, "#2F3640", { rx: 4 })}{rep([-120, 120], (x) => <ellipse cx={x} cy={-300} rx={60} ry={8} fill={`rgba(255,${120 + 40 * Math.sin(t * 6 + x)},60,0.9)`} />)}{Box(-220, -230, 440, 180, "#2F3640", { rx: 8 })}<rect x={-190} y={-200} width={380} height={110} rx={6} fill="#4A5260" />{Rod(-150, -250, 150, -250, STEEL, 10)}</g>;
    } },
  "pantry-shelf": { d: "kitchen pantry shelves with jars, cans, spice bottles and a sack of rice", r: "bg_furniture",
    g: { w: 520, h: 760 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Box(-250, -760, 500, 760, dk(w, 0.25), { flat: true })}
          {rep([-560, -360, -160], (y, j) => <g>{Box(-250, y, 500, 22, w, { sw: 5, grain: "h" })}
            {rep(range(5), (i) => { const x = -200 + i * 95, kind = pick((v ?? 0) + i + j * 7, [0, 1, 2], 3), c = pick((v ?? 0) + i * 2 + j, ["#E8893A", "#C8352E", "#7FB069", "#D9B45A", "#BFE3F0", "#F4F1EA"], 4);
              return kind === 0 ? <g>{Box(x - 34, y - 110, 68, 110, lt(GLASS, 0.3), { rx: 10, sw: 5 })}<rect x={x - 30} y={y - 70} width={60} height={66} rx={8} fill={c} />{Box(x - 38, y - 126, 76, 20, dk(c, 0.2), { rx: 6, sw: 4 })}</g>
                : kind === 1 ? <g>{Box(x - 30, y - 90, 60, 90, STEEL, { rx: 6, sw: 5 })}<rect x={x - 30} y={y - 70} width={60} height={44} fill={c} /></g>
                : <g>{rep([-16, 16], (dx) => <g>{Box(x + dx - 12, y - 70, 24, 70, c, { rx: 6, sw: 4 })}<rect x={x + dx - 12} y={y - 84} width={24} height={16} rx={4} fill={RED} {...s} strokeWidth={3} /></g>)}</g>; })}</g>)}
          {Shape("M -220 0 Q -240 -120 -170 -140 L -60 -140 Q 0 -120 -20 0 Z", "#E9DCC0")}<text x={-120} y={-50} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={34} fill={RED}>RICE</text>
          <rect x={-250} y={-760} width={500} height={760} fill="none" {...s} />
        </g>
      );
    } },
  "water-filter": { d: "water purifier machine with a glass of water (máy lọc nước)", r: "beside",
    g: { w: 240, h: 560 },
    b: (_t, v) => (
      <g>
        {Box(-100, -540, 200, 540, pick(v, [WHITE, "#2F3640", "#C9C3B6"]), { rx: 16 })}
        <rect x={-70} y={-490} width={140} height={80} rx={10} fill="#2F3640" />{rep([-36, 0, 36], (x, i) => <circle cx={x} cy={-450} r={10} fill={["#5AD1FF", "#FF5A5A", "#7CFF5A"][i]} />)}
        {Box(-50, -380, 100, 40, STEEL, { rx: 6, sw: 5 })}{Rod(0, -340, 0, -310, STEEL, 12)}
        <path d="M -30 -230 L 30 -230 L 26 -170 L -26 -170 Z" fill={GLASS} {...s} strokeWidth={4} /><rect x={-26} y={-210} width={52} height={36} fill="#9BD0E0" opacity={0.8} />
        {Box(-60, -170, 120, 16, STEEL, { rx: 4, sw: 4 })}
      </g>
    ) },
  "standing-fan": { d: "pedestal electric fan with spinning blades", r: "beside",
    g: { w: 260, h: 640 },
    b: (t, v) => {
      const c = pick(v, ["#5FA3D9", WHITE, "#F07A8C", "#9BC08A"]);
      return (
        <g>
          <ellipse cx={0} cy={-14} rx={110} ry={20} fill={c} {...s} />{Rod(0, -20, 0, -440, STEEL, 16)}
          <g transform="translate(0 -500)">
            {Glow(0, 0, 110, WHITE, 0.25)}
            <g transform={`rotate(${(t * 900) % 360})`}>{rep([0, 120, 240], (a) => <ellipse cx={0} cy={-56} rx={30} ry={56} fill={lt(c, 0.3)} opacity={0.85} transform={`rotate(${a})`} {...s} strokeWidth={4} />)}</g>
            <circle cx={0} cy={0} r={22} fill={c} {...s} strokeWidth={5} />
            <circle cx={0} cy={0} r={120} fill="none" stroke={STEEL} strokeWidth={8} />{rep(range(8), (i) => <path d={`M 0 0 L ${120 * Math.cos(i * Math.PI / 4)} ${120 * Math.sin(i * Math.PI / 4)}`} stroke={STEEL} strokeWidth={3} />)}<circle cx={0} cy={0} r={120} fill="none" {...s} strokeWidth={5} />
          </g>
        </g>
      );
    } },
  "folding-drying-rack": { d: "folding clothes-drying rack with shirts, socks and towels", r: "beside",
    g: { w: 520, h: 420 },
    b: (_t, v) => (
      <g>
        {Rod(-220, 0, 160, -380, STEEL, 10)}{Rod(220, 0, -160, -380, STEEL, 10)}
        {rep([-380, -300, -220], (y) => Rod(-180 + (y + 380) * 0.1, y, 180 - (y + 380) * 0.1, y, STEEL, 6))}
        {rep(range(5), (i) => { const x = -150 + i * 75, y = i % 2 ? -300 : -380, c = pick((v ?? 0) + i, [WHITE, "#6E8FB5", "#F07A8C", YELLOW, "#9BC08A"], 1);
          return i % 2 ? Shape(`M ${x - 30} ${y} L ${x + 30} ${y} L ${x + 26} ${y + 140} L ${x - 26} ${y + 140} Z`, c) : Shape(`M ${x - 40} ${y} L ${x + 40} ${y} L ${x + 50} ${y + 40} L ${x + 30} ${y + 46} L ${x + 30} ${y + 120} L ${x - 30} ${y + 120} L ${x - 30} ${y + 46} L ${x - 50} ${y + 40} Z`, c); })}
      </g>
    ) },
  "coat-hooks": { d: "row of wall hooks with a coat, a hat and a bag (hallway; noblock, on the wall)", r: "noblock bg_furniture",
    g: { w: 460, h: 760 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g transform="translate(0 -620)">
          {Box(-220, -20, 440, 40, w, { rx: 6, grain: "h" })}
          {rep([-150, 0, 150], (x) => <path d={`M ${x} 0 L ${x} 30 Q ${x} 46 ${x + 16} 40`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
          {Shape("M -190 30 L -110 30 L -80 250 L -220 250 Z", pick(v, ["#8E2B22", "#3A3F47", "#C9874A", "#4F6A7A"], 1), { hi: "M -180 50 L -196 230" })}
          {Shape("M -40 24 Q 0 -20 40 24 L 60 40 L -60 40 Z", pick(v, ["#3A3F47", "#D9B45A", "#8E2B22"], 2))}
          <path d="M 130 30 Q 120 80 120 120 M 170 30 Q 180 80 180 120" fill="none" stroke={INK} strokeWidth={6} />
          {Box(100, 110, 100, 90, pick(v, ["#C9874A", "#5A3A22", "#F07A8C"], 3), { rx: 14 })}
        </g>
      );
    } },
  "wingback-chair": { d: "tall wingback armchair with button-tufted back (library, fireside)", r: "seat chair seat_front",
    g: { w: 400, h: 560, seat: 150 },
    b: (_t, v) => {
      const c = pick(v, ["#2E5A4A", "#7A2A2A", "#3A4A6A", "#C9A06A"]), w = pick(v, WOODS, 1);
      return (
        <g>
          {Shape("M -150 -150 L -160 -480 Q -150 -560 0 -560 Q 150 -560 160 -480 L 150 -150 Z", c, { hi: "M -140 -200 L -146 -470" })}
          {rep([-80, 0, 80], (x) => rep([-470, -380, -290], (y) => <circle cx={x} cy={y} r={5} fill={dk(c, 0.4)} />))}
          {rep([-1, 1], (k) => Shape(`M ${k * 150} -460 Q ${k * 220} -440 ${k * 210} -340 L ${k * 200} -180 L ${k * 150} -150 Z`, dk(c, 0.1)))}
          {Cushion(-170, -190, 340, 80, lt(c, 0.06), 20)}
          {Box(-170, -110, 340, 70, dk(c, 0.15), { rx: 10, sw: 5 })}
          {rep([-1, 1], (k) => Turned(k * 140, -44, 0, w, 16))}
        </g>
      );
    } },
  "hanging-chair": { d: "rattan egg chair hanging from a stand, with a cushion (balcony, cafe)", r: "seat chair seat_front",
    g: { w: 440, h: 820, seat: 230 },
    b: (t) => {
      const sw = 3 * Math.sin(t * 1.3);
      return (
        <g>
          <path d="M -150 0 Q -200 -10 -160 -30 L 160 -30 Q 200 -10 150 0 Z" fill="#3A3F47" {...s} />
          <path d="M 120 -30 Q 200 -500 40 -800" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" /><path d="M 120 -30 Q 200 -500 40 -800" fill="none" stroke="#3A3F47" strokeWidth={14} strokeLinecap="round" />
          <g transform={`rotate(${sw} 0 -790)`}>
            {Rod(0, -790, 0, -690, METAL_D, 8)}
            {Shape("M 0 -690 Q -200 -640 -190 -380 Q -180 -190 0 -170 Q 180 -190 190 -380 Q 200 -640 0 -690 Z", "#D8B070", { shade: "M 90 -650 Q 200 -600 190 -380 Q 180 -190 60 -175 Q 160 -300 90 -650 Z" })}
            {rep(range(6), (i) => <path d={`M ${-170 + i * 66} -660 Q ${-150 + i * 60} -400 ${-120 + i * 48} -190`} fill="none" stroke={dk("#D8B070", 0.35)} strokeWidth={4} />)}
            <path d="M -140 -560 Q 0 -500 140 -560 Q 150 -400 120 -280 L -120 -280 Q -150 -400 -140 -560 Z" fill="#8A6A40" opacity={0.45} />
            {Shape("M -140 -300 Q 0 -250 140 -300 L 150 -230 Q 0 -200 -150 -230 Z", "#E9E1D0")}
          </g>
        </g>
      );
    } },
  "towel-rail": { d: "bathroom corner: towel rail with towels, a laundry hamper and a bath mat (noblock)", r: "noblock bg_furniture",
    g: { w: 420, h: 560 },
    b: (_t, v) => (
      <g>
        {Rod(-180, -480, 180, -480, STEEL, 10)}{rep([-1, 1], (k) => Rod(k * 180, -480, k * 180, -520, STEEL, 10))}
        {rep([-90, 90], (x, i) => Shape(`M ${x - 70} -486 L ${x + 70} -486 L ${x + 70} -260 L ${x - 70} -260 Z`, pick((v ?? 0) + i, [WHITE, "#6E8FB5", "#F07A8C", "#9BC08A", YELLOW], 1), { hi: `M ${x - 56} -470 L ${x - 56} -280` }))}
        {rep([-90, 90], (x) => <path d={`M ${x - 70} -300 L ${x + 70} -300`} stroke={WHITE} strokeWidth={6} opacity={0.6} />)}
        {Shape("M -140 0 L -150 -40 L 150 -40 L 140 0 Z", pick(v, ["#9BC08A", "#F07A8C", "#6E8FB5"], 2))}
      </g>
    ) },
  "kids-bed": { d: "child's single bed shaped like a little car / house frame, with a star quilt and a teddy (lie on it)", r: "seat pillow_left",
    g: { w: 760, h: 420, seat: 170 },
    b: (_t, v) => {
      const c = pick(v, ["#6E8FB5", "#F07A8C", "#9BC08A", "#D9B45A"]), w = pick(v, [WHITE, "#C9A06A"], 1);
      return (
        <g>
          {Shape("M -380 -170 L -380 -380 L -300 -440 L -220 -380 L -220 -170 Z", w, { hi: "M -364 -200 L -364 -370" })}
          {Shape("M 300 -170 L 300 -280 L 370 -280 L 370 -170 Z", w)}
          {Box(-370, -170, 740, 120, w, { rx: 10 })}{rep([-330, 330], (x) => Rod(x, -50, x, 0, dk(w, 0.2), 16))}
          {Box(-340, -210, 100, 50, WHITE, { rx: 20, sw: 5 })}
          {Shape("M -230 -170 L 290 -170 L 300 -60 L -230 -60 Z", c)}
          {rep([-120, 40, 200], (x) => <path d={`M ${x} -140 l 10 20 l 22 2 l -16 14 l 6 22 l -22 -12 l -22 12 l 6 -22 l -16 -14 l 22 -2 Z`} fill={YELLOW} {...s} strokeWidth={3} />)}
          <text x={-300} y={-390} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={44} fill={c}>★</text>
        </g>
      );
    } },
  "wall-shelf-books": { d: "floating wall shelves with books, a plant and photo frames (noblock, on the wall)", r: "noblock bg_furniture",
    g: { w: 480, h: 760 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g transform="translate(0 -560)">
          {rep([0, 160], (y, j) => <g>{Box(-220 + j * 40, y, 400, 22, w, { rx: 4, sw: 5, grain: "h" })}
            {rep(range(6), (i) => { const x = -200 + j * 40 + i * 30, h = 80 + ((i * 37 + j * 11) % 40), c = pick((v ?? 0) + i + j * 6, ["#C8352E", "#3D6B8F", "#D9B45A", "#7FB069", "#8C6E9A", "#E9E1D0"], 2); return Box(x, y - h, 26, h, c, { rx: 3, sw: 4, flat: true }); })}
            {j === 0 ? <g>{Box(40, -120, 100, 120, GOLD, { rx: 4, sw: 5 })}<rect x={54} y={-106} width={72} height={92} fill="#BFE3F0" /><circle cx={90} cy={-70} r={18} fill="#E6C8A0" /></g>
              : <g><path d="M 80 0 L 74 -60 L 146 -60 L 140 0 Z" fill="#B5643C" {...s} strokeWidth={5} />{rep([-40, 0, 40], (a) => <path d={`M 110 -60 q ${a} -50 ${a * 1.8} -40`} fill="none" stroke={LEAF} strokeWidth={10} strokeLinecap="round" />)}</g>}</g>)}
        </g>
      );
    } },
};
