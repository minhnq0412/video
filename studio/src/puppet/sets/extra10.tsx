/** Tenth batch (2026-12-10): history, East-Asian court, myth / fantasy and outdoor pieces (round table, catapult,
 *  portcullis, apothecary, scholar's scroll rack, exam booth, royal parasol, sarcophagus, stone circle, sword in the
 *  stone, potion shelf, greenhouse, picnic table, kayak, flower bicycle…) drawn with sets/mat.tsx materials. */
import React from "react";
import { C, CREAM, DARK, GOLD, INK, L, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, type PropDef, RED, Steam, WHITE, YELLOW, range, rep, s, thin } from "./kit";
import { Box, Candle, Glint, Glow, Rivet, Rod, Shape, Stitch, Stones, Tuft, Turned, dk, lt, pick } from "./mat";

const WOODS = ["#8A5A32", "#9A6A3C", "#7E5A3E", "#A97B4A"] as const;
const STONE_C = ["#B9B3A6", "#A9A49A", "#C4B9A2", "#9A9A92"] as const;
const LACQUER = ["#8E1E1E", "#2A2A2A", "#6E2A1E"] as const;
const IRON = "#3A3F47", SAND = "#D8C08A", GLASS = "#BFE3F0";

export const EXTRA10: Record<string, PropDef> = {
  "round-table": { d: "great round oak table of knights with goblets, a map and banners behind (council of knights; sit at it)", r: "table seat table_set blocking",
    g: { w: 860, h: 640, seat: 190, front: true },
    b: (_t, v) => (
      <g>
        {rep([-300, 0, 300], (x, i) => { const c = pick((v ?? 0) + i, [RED, "#2C3E5A", "#2E6A3A", GOLD], 1); return <g>{Rod(x, -640, x, -340, dk(GOLD, 0.2), 8)}{Shape(`M ${x - 60} -620 L ${x + 60} -620 L ${x + 60} -400 L ${x} -440 L ${x - 60} -400 Z`, c)}<circle cx={x} cy={-540} r={22} fill={GOLD} {...s} strokeWidth={4} /></g>; })}
        {rep([-200, 160], (x) => <g><path d={`M ${x - 20} -244 L ${x + 20} -244 L ${x + 12} -280 L ${x + 24} -300 L ${x - 24} -300 L ${x - 12} -280 Z`} fill={GOLD} {...s} strokeWidth={4} /></g>)}
        {Shape("M -80 -236 L 80 -236 L 90 -250 L -70 -252 Z", "#E8D7A8")}
      </g>
    ),
    f: (_t, v) => { const w = pick(v, WOODS); return <g>{rep([-260, 0, 260], (x) => Rod(x, -200, x, 0, dk(w, 0.15), 30))}<ellipse cx={0} cy={-214} rx={420} ry={50} fill={w} {...s} /><ellipse cx={0} cy={-222} rx={380} ry={34} fill={lt(w, 0.12)} /><ellipse cx={0} cy={-222} rx={90} ry={10} fill="none" stroke={dk(w, 0.35)} strokeWidth={4} /><path d="M -420 -214 Q 0 -150 420 -214" fill="none" stroke={dk(w, 0.3)} strokeWidth={6} /></g>; } },
  catapult: { d: "wooden siege catapult with a throwing arm and a stone in the bucket", r: "beside blocking",
    g: { w: 820, h: 640 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Box(-380, -120, 760, 50, w, { grain: "h" })}{rep([-280, 280], (x) => <g><circle cx={x} cy={-70} r={70} fill={dk(w, 0.1)} {...s} /><circle cx={x} cy={-70} r={18} fill={IRON} {...s} strokeWidth={4} />{rep([0, 60, 120], (a) => <path d={`M ${x - 64 * Math.cos(a * Math.PI / 180)} ${-70 - 64 * Math.sin(a * Math.PI / 180)} L ${x + 64 * Math.cos(a * Math.PI / 180)} ${-70 + 64 * Math.sin(a * Math.PI / 180)}`} stroke={INK} strokeWidth={6} />)}</g>)}
          {Rod(-100, -120, 0, -380, w, 26)}{Rod(100, -120, 0, -380, w, 26)}{Rod(-60, -260, 60, -260, dk(w, 0.15), 16)}
          {Rod(-320, -150, 280, -560, lt(w, 0.08), 28)}
          {Shape("M 250 -590 Q 270 -640 330 -620 Q 360 -560 300 -540 Z", dk(w, 0.2))}{C(300, -600, 34, "#9A9A92", 5)}
          {Rope(-300, -160, -200, -120)}
        </g>
      );
    } },
  portcullis: { d: "castle gatehouse with a half-raised iron portcullis and stone arch", r: "bg_furniture blocking",
    g: { w: 760, h: 900 },
    b: (t, v) => {
      const st = pick(v, STONE_C), up = -120 - 40 * (0.5 + 0.5 * Math.sin(t * 0.3));
      return (
        <g>
          {Stones(-380, -900, 760, 900, st, { row: 80, seed: 31 })}
          <path d="M -220 0 L -220 -520 Q -220 -700 0 -700 Q 220 -700 220 -520 L 220 0 Z" fill="#2A2420" {...s} />
          <g transform={`translate(0 ${up})`}>{rep(range(7), (i) => Rod(-180 + i * 60, -600, -180 + i * 60, 60, IRON, 14))}{rep([-500, -340, -180, -20], (y) => Rod(-200, y, 200, y, IRON, 12))}{rep(range(7), (i) => <path d={`M ${-190 + i * 60} 60 L ${-180 + i * 60} 90 L ${-170 + i * 60} 60 Z`} fill={IRON} {...s} strokeWidth={4} />)}</g>
          <path d="M -380 0 L -220 0 L -220 -520 Q -220 -700 0 -700 Q 220 -700 220 -520 L 220 0 L 380 0" fill="none" {...s} strokeWidth={10} />
          {rep(range(5), (i) => Box(-380 + i * 160, -960, 100, 70, st, { sw: 6 }))}
        </g>
      );
    } },
  grindstone: { d: "big round grindstone on a wooden frame with a foot pedal and sparks (sharpening blades)", r: "beside",
    g: { w: 520, h: 520 },
    b: (t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 160, 0, k * 60, -300, w, 22))}{Rod(-190, -60, 190, -60, dk(w, 0.15), 16)}
          <g transform={`rotate(${(t * 200) % 360} 0 -320)`}><circle cx={0} cy={-320} r={170} fill="#B9B3A6" {...s} /><circle cx={0} cy={-320} r={130} fill="none" stroke={dk("#B9B3A6", 0.2)} strokeWidth={6} /><path d="M 0 -480 L 0 -160" stroke={dk("#B9B3A6", 0.25)} strokeWidth={5} /></g>
          {C(0, -320, 26, IRON, 5)}{Rod(0, -320, 230, -320, IRON, 10)}{Rod(230, -320, 230, -380, IRON, 10)}
          {rep(range(5), (i) => <path d={`M -150 -430 l ${-30 - i * 12} ${-20 + i * 10}`} stroke={i % 2 ? "#FFD43B" : "#FF9A3A"} strokeWidth={5} strokeLinecap="round" opacity={0.5 + 0.5 * Math.sin(t * 10 + i)} />)}
        </g>
      );
    } },
  "wine-press": { d: "old wooden wine press with a big screw and a tub of grapes", r: "beside",
    g: { w: 520, h: 600 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 200, 0, k * 200, -560, w, 30))}{Box(-230, -600, 460, 60, dk(w, 0.1), { grain: "h" })}
          {Rod(0, -560, 0, -300, IRON, 30)}{rep(range(8), (i) => <path d={`M -15 ${-550 + i * 30} L 15 ${-540 + i * 30}`} stroke={INK} strokeWidth={5} />)}{Rod(-120, -420, 120, -440, w, 16)}
          {Box(-140, -300, 280, 40, w, { rx: 6 })}
          {Shape("M -180 -260 L 180 -260 L 160 0 L -160 0 Z", dk(w, 0.05), { shade: "M 100 -260 L 180 -260 L 160 0 L 90 0 Z" })}{rep([-200, -110], (y) => Rod(-176 + (y + 260) * 0.06, y, 176 - (y + 260) * 0.06, y, IRON, 10))}
          {rep(range(8), (i) => C(-120 + (i % 4) * 70, -270 - Math.floor(i / 4) * 30, 24, "#6E3A7A", 4))}
          <path d="M 160 -40 Q 220 -30 240 0" fill="none" stroke="#8E1E5E" strokeWidth={14} strokeLinecap="round" />
        </g>
      );
    } },
  "apothecary-shelf": { d: "apothecary / herbalist cabinet with many little drawers, glass jars and dried herbs (thầy lang, pharmacy of old)", r: "bg_furniture",
    g: { w: 640, h: 820 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Box(-310, -820, 620, 820, w, { grain: "v" })}
          {rep(range(5), (col) => rep(range(5), (row) => { const x = -290 + col * 116, y = -500 + row * 96; return <g>{Box(x, y, 108, 88, lt(w, 0.08), { sw: 4 })}<rect x={x + 30} y={y + 14} width={48} height={22} fill={CREAM} {...s} strokeWidth={2} /><circle cx={x + 54} cy={y + 58} r={8} fill={GOLD} {...s} strokeWidth={3} /></g>; }))}
          {Box(-310, -540, 620, 30, dk(w, 0.15), { rx: 4 })}
          {rep(range(5), (i) => { const x = -250 + i * 125, c = pick((v ?? 0) + i, ["#9BD08A", "#E8B070", "#C8352E", "#BFA0E0", "#F4E3B0"], 2); return <g>{Box(x - 40, -680, 80, 140, lt(GLASS, 0.3), { rx: 14, sw: 5 })}<rect x={x - 34} y={-640} width={68} height={94} rx={10} fill={c} opacity={0.85} />{Box(x - 44, -700, 88, 26, dk(w, 0.2), { rx: 8, sw: 4 })}</g>; })}
          {rep([-200, 0, 200], (x) => <g><path d={`M ${x} -820 L ${x} -760`} stroke={INK} strokeWidth={4} />{rep([-20, 0, 20], (a) => <path d={`M ${x} -760 q ${a} 30 ${a * 1.5} 70`} fill="none" stroke={LEAF_D} strokeWidth={8} strokeLinecap="round" />)}</g>)}
        </g>
      );
    } },
  "scroll-rack": { d: "scholar's lacquered rack of scrolls and bound books with a brush pot (old East-Asian study)", r: "bg_furniture",
    g: { w: 560, h: 760 },
    b: (_t, v) => {
      const w = pick(v, LACQUER);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 250, 0, k * 250, -740, w, 22))}
          {rep([-700, -480, -260, -40], (y) => Box(-270, y, 540, 24, w, { rx: 4, sw: 5 }))}
          {rep(range(6), (i) => <g><path d={`M ${-220 + i * 70} -480 L ${-220 + i * 70} -560`} stroke={INK} strokeWidth={36} strokeLinecap="round" /><path d={`M ${-220 + i * 70} -480 L ${-220 + i * 70} -560`} stroke={CREAM} strokeWidth={24} strokeLinecap="round" /><circle cx={-220 + i * 70} cy={-560} r={12} fill={pick(i, [RED, GOLD, "#3D6B8F"])} {...s} strokeWidth={3} /></g>)}
          {rep(range(4), (i) => Box(-230, -296 - i * 30, 200 - (i % 2) * 20, 28, pick((v ?? 0) + i, ["#3D6B8F", "#C9A06A", "#8E1E1E", "#E8D7A8"], 3), { rx: 3, sw: 4 }))}
          {Box(60, -380, 100, 120, "#E8D7A8", { rx: 10 })}{rep([80, 110, 140], (x) => Rod(x, -380, x + 10, -470, "#5A3A22", 8))}
          {Shape("M -200 -40 Q -160 -180 -80 -170 Q -60 -100 -100 -40 Z", "#3E6A4A")}
          {Shape("M 40 -40 L 240 -40 L 230 -120 L 50 -120 Z", "#E8D7A8")}<path d="M 70 -100 L 200 -100 M 70 -70 L 180 -70" stroke={INK} strokeWidth={5} />
        </g>
      );
    } },
  "calligraphy-table": { d: "low calligraphy table with paper, ink stone, brushes and a seal (write sitting on the floor; ông đồ)", r: "lowtable seat table_set",
    g: { w: 600, h: 260, seat: 40, front: true },
    b: () => (
      <g>
        {Shape("M -200 -150 L 120 -150 L 130 -160 L -190 -162 Z", "#F4EBD6")}
        <text x={-40} y={-152} textAnchor="middle" fontFamily="serif" fontSize={26} fill={INK} transform="scale(1 0.4) translate(0 -228)">福</text>
        {Box(160, -172, 90, 24, "#2A2A2A", { rx: 8, sw: 4 })}{Rod(200, -176, 260, -240, "#C9A06A", 8)}<path d="M 260 -240 l 8 -16" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        {Box(-260, -180, 40, 30, RED, { rx: 4, sw: 4 })}
      </g>
    ),
    f: (_t, v) => { const w = pick(v, LACQUER); return <g>{rep([-1, 1], (k) => <path d={`M ${k * 250} -120 Q ${k * 260} -60 ${k * 230} 0`} fill="none" stroke={INK} strokeWidth={30} />)}{rep([-1, 1], (k) => <path d={`M ${k * 250} -120 Q ${k * 260} -60 ${k * 230} 0`} fill="none" stroke={w} strokeWidth={18} />)}{Box(-290, -146, 580, 30, w, { rx: 6 })}<path d="M -280 -124 L 280 -124" stroke={GOLD} strokeWidth={4} /></g>; } },
  "exam-booth": { d: "imperial exam cell: a narrow open booth with a board desk, paper and brush (thi Hương / khoa cử; candidate sits inside)", r: "seat table blocking",
    g: { w: 480, h: 760, seat: 150, front: true },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Box(-220, -700, 440, 700, dk(w, 0.35), { flat: true })}{rep([-1, 1], (k) => Box(k < 0 ? -240 : 200, -720, 40, 720, w, { grain: "v" }))}
          {Shape("M -270 -700 L 270 -700 L 240 -760 L -240 -760 Z", "#7E5A3E")}
          {Box(-100, -680, 200, 60, CREAM, { rx: 4, sw: 4 })}<text x={0} y={-638} textAnchor="middle" fontFamily="serif" fontWeight={700} fontSize={40} fill={RED}>{pick(v, ["甲", "乙", "丙", "丁"], 1)}</text>
        </g>
      );
    },
    f: (_t, v) => { const w = pick(v, WOODS); return <g>{Box(-200, -220, 400, 26, lt(w, 0.08), { grain: "h" })}{rep([-1, 1], (k) => Rod(k * 180, -196, k * 180, 0, w, 12))}{Shape("M -80 -224 L 80 -224 L 90 -234 L -70 -236 Z", "#F4EBD6")}{Rod(110, -226, 150, -260, "#C9A06A", 6)}</g>; } },
  "royal-parasol": { d: "tall ceremonial royal parasol (lọng) with gold fringe on a long pole", r: "noblock",
    g: { w: 360, h: 1000 },
    b: (t, v) => {
      const c = pick(v, [YELLOW, RED, "#7A2A2A"]), sway = 2 * Math.sin(t * 0.8);
      return (
        <g transform={`rotate(${sway} 0 0)`}>
          {Rod(0, 0, 0, -920, "#8E1E1E", 16)}
          {Shape("M -170 -820 Q 0 -1000 170 -820 Z", c, { hi: "M -120 -850 Q 0 -960 120 -850" })}
          {rep([-120, -60, 0, 60, 120], (x) => <path d={`M 0 -960 L ${x} -820`} stroke={dk(c, 0.3)} strokeWidth={3} />)}
          <rect x={-170} y={-820} width={340} height={70} fill={c} {...s} strokeWidth={6} />
          {rep(range(12), (i) => <path d={`M ${-160 + i * 29} -750 l 0 30`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />)}
          {rep(range(6), (i) => <circle cx={-140 + i * 56} cy={-786} r={10} fill={GOLD} {...s} strokeWidth={3} />)}
          {C(0, -970, 16, GOLD, 5)}
        </g>
      );
    } },
  "samurai-armor": { d: "samurai armour displayed on a stand with helmet (kabuto) and crest", r: "bg_furniture",
    g: { w: 400, h: 820 },
    b: (_t, v) => {
      const c = pick(v, ["#8E1E1E", "#2A2A2A", "#2C3E5A"]);
      return (
        <g>
          {Box(-180, -60, 360, 60, "#2A2A2A", { rx: 6 })}{Rod(0, -60, 0, -300, "#5A3A22", 16)}
          {rep(range(5), (i) => Box(-140 + i * 4, -330 - i * 70, 280 - i * 8, 66, c, { rx: 10, sw: 5 }))}
          {rep(range(5), (i) => rep([-90, -30, 30, 90], (x) => <path d={`M ${x} ${-320 - i * 70} L ${x} ${-276 - i * 70}`} stroke={GOLD} strokeWidth={4} />))}
          {rep([-1, 1], (k) => Shape(`M ${k * 140} -660 L ${k * 220} -620 L ${k * 200} -460 L ${k * 130} -480 Z`, dk(c, 0.1)))}
          {Shape("M -110 -680 Q -110 -780 0 -780 Q 110 -780 110 -680 L 150 -660 L -150 -660 Z", "#2A2A2A", { hi: "M -80 -700 Q -80 -760 0 -764" })}
          <path d="M -70 -780 Q -120 -880 -160 -880 M 70 -780 Q 120 -880 160 -880" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d="M -70 -780 Q -120 -880 -160 -880 M 70 -780 Q 120 -880 160 -880" fill="none" stroke={GOLD} strokeWidth={10} strokeLinecap="round" />
          {Shape("M -60 -660 L 60 -660 L 50 -600 L -50 -600 Z", "#3A3F47")}
        </g>
      );
    } },
  "zen-garden": { d: "Japanese dry rock garden: raked gravel lines around mossy rocks with a low bamboo edge", r: "noblock",
    g: { w: 900, h: 300 },
    b: () => (
      <g>
        <path d="M -450 0 L -420 -120 L 420 -120 L 450 0 Z" fill="#E9E1D0" {...s} />
        {rep(range(5), (i) => <path d={`M ${-430 + i * 6} ${-100 + i * 22} L ${430 - i * 6} ${-100 + i * 22}`} stroke={dk("#E9E1D0", 0.25)} strokeWidth={4} />)}
        {rep([[-200, -70, 80], [160, -60, 60], [300, -90, 40]] as const, ([x, y, r]) => <g><ellipse cx={x} cy={y + 10} rx={r * 1.8} ry={r * 0.7} fill="none" stroke={dk("#E9E1D0", 0.3)} strokeWidth={4} /><ellipse cx={x} cy={y + 10} rx={r * 1.4} ry={r * 0.5} fill="none" stroke={dk("#E9E1D0", 0.3)} strokeWidth={4} />{Shape(`M ${x - r} ${y + 10} Q ${x - r * 0.8} ${y - r} ${x} ${y - r * 1.1} Q ${x + r} ${y - r * 0.8} ${x + r} ${y + 10} Z`, "#8A8A82", { hi: `M ${x - r * 0.6} ${y - r * 0.4} Q ${x - r * 0.3} ${y - r * 0.9} ${x} ${y - r * 0.95}` })}<path d={`M ${x - r * 0.6} ${y - r * 0.7} Q ${x} ${y - r * 1.2} ${x + r * 0.5} ${y - r * 0.8}`} fill="none" stroke={LEAF} strokeWidth={12} strokeLinecap="round" /></g>)}
        {rep(range(18), (i) => <rect x={-440 + i * 49} y={-20} width={42} height={24} rx={6} fill="#C9B45A" {...s} strokeWidth={3} />)}
      </g>
    ) },
  "ema-rack": { d: "Japanese shrine rack hung with wooden wish plaques (ema) with red strings", r: "bg_furniture",
    g: { w: 640, h: 620 },
    b: (_t, v) => (
      <g>
        {rep([-1, 1], (k) => Rod(k * 290, 0, k * 290, -600, "#7E5A3E", 22))}{Shape("M -340 -600 L 340 -600 L 320 -640 L -320 -640 Z", "#5A3A22")}
        {rep([-520, -380, -240], (y, j) => <g>{Rod(-290, y, 290, y, "#8A5A32", 10)}{rep(range(6), (i) => { const x = -240 + i * 96 + (j % 2) * 20; return <g transform={`rotate(${((i * 7 + j * 3) % 9) - 4} ${x} ${y})`}><path d={`M ${x} ${y} L ${x} ${y + 14}`} stroke={RED} strokeWidth={4} /><path d={`M ${x - 38} ${y + 40} L ${x - 20} ${y + 14} L ${x + 20} ${y + 14} L ${x + 38} ${y + 40} L ${x + 38} ${y + 100} L ${x - 38} ${y + 100} Z`} fill="#E8C890" {...s} strokeWidth={4} /><path d={`M ${x - 20} ${y + 60} L ${x + 20} ${y + 60} M ${x - 16} ${y + 78} L ${x + 10} ${y + 78}`} stroke={pick((v ?? 0) + i + j, [INK, RED], 1)} strokeWidth={4} /></g>; })}</g>)}
      </g>
    ) },
  sarcophagus: { d: "painted Egyptian sarcophagus standing upright with a gold mask face (tomb, museum)", r: "bg_furniture",
    g: { w: 340, h: 840 },
    b: (_t, v) => {
      const c = pick(v, [GOLD, "#2C5A8A", "#C9A06A"]);
      return (
        <g>
          {Shape("M -110 -800 Q -150 -760 -150 -640 L -130 -300 Q -160 -150 -110 0 L 110 0 Q 160 -150 130 -300 L 150 -640 Q 150 -760 110 -800 Q 0 -860 -110 -800 Z", c, { hi: "M -130 -660 L -114 -300" })}
          {Shape("M -120 -760 Q -130 -600 -110 -560 L 110 -560 Q 130 -600 120 -760 Q 0 -820 -120 -760 Z", "#2C5A8A")}{rep(range(5), (i) => <path d={`M ${-110 + i * 55} -760 L ${-100 + i * 50} -570`} stroke={GOLD} strokeWidth={8} />)}
          {Shape("M -64 -760 Q 0 -800 64 -760 L 60 -640 Q 0 -600 -60 -640 Z", "#E8C060")}{rep([-24, 24], (x) => <g><path d={`M ${x - 16} -700 L ${x + 16} -700`} stroke={INK} strokeWidth={6} strokeLinecap="round" /><path d={`M ${x + (x < 0 ? -16 : 16)} -700 l ${x < 0 ? -10 : 10} 10`} stroke={INK} strokeWidth={5} /></g>)}<path d="M -6 -620 L 6 -620 L 4 -560 L -4 -560 Z" fill="#2C5A8A" {...s} strokeWidth={4} />
          {rep(range(4), (i) => <path d={`M -120 ${-480 + i * 90} L 120 ${-480 + i * 90}`} stroke={dk(c, 0.3)} strokeWidth={6} />)}
          {rep(range(3), (i) => <g><circle cx={-60 + i * 60} cy={-430} r={14} fill={RED} {...s} strokeWidth={3} /><path d={`M ${-80 + i * 60} -350 l 20 -30 l 20 30 Z`} fill="#2C5A8A" {...s} strokeWidth={3} /></g>)}
        </g>
      );
    } },
  papyrus: { d: "clump of tall papyrus reeds by the Nile with tufted heads", r: "noblock",
    g: { w: 400, h: 760 },
    b: (t) => (
      <g>
        {rep([-140, -70, 0, 70, 140], (x, i) => { const h = 560 + ((i * 97) % 180), sw = 6 * Math.sin(t + i); return <g><path d={`M ${x * 0.5} 0 Q ${x} ${-h / 2} ${x + sw} ${-h}`} fill="none" stroke={INK} strokeWidth={16} /><path d={`M ${x * 0.5} 0 Q ${x} ${-h / 2} ${x + sw} ${-h}`} fill="none" stroke={LEAF} strokeWidth={8} />{rep(range(9), (j) => <path d={`M ${x + sw} ${-h} l ${(j - 4) * 16} ${-50 + Math.abs(j - 4) * 10}`} stroke={LEAF_L} strokeWidth={6} strokeLinecap="round" />)}</g>; })}
        {Tuft(-120)}{Tuft(100, 1.2)}
      </g>
    ) },
  "colosseum-arch": { d: "ruined Roman arena arches in warm stone (colosseum, amphitheatre)", r: "bg_furniture",
    g: { w: 960, h: 800 },
    b: (_t, v) => {
      const st = pick(v, ["#D8B88A", "#C9A878", "#E0C89A"]);
      return (
        <g>
          {Box(-480, -800, 960, 800, st, { flat: true })}
          {rep([-1, 0], (row) => rep(range(4), (i) => { const x = -360 + i * 240, y = row === -1 ? -720 : -340; return <g><path d={`M ${x - 80} ${y + 300} L ${x - 80} ${y + 90} Q ${x - 80} ${y} ${x} ${y} Q ${x + 80} ${y} ${x + 80} ${y + 90} L ${x + 80} ${y + 300} Z`} fill={dk(st, 0.55)} {...s} strokeWidth={6} />{Rod(x + 120, y + 300, x + 120, y + 10, lt(st, 0.1), 26)}</g>; }))}
          {rep([-760, -390, -40], (y) => Box(-480, y, 960, 36, lt(st, 0.12), { sw: 6 }))}
          <path d="M 180 -800 L 280 -800 L 300 -760 L 380 -770 L 420 -720 L 480 -740 L 480 -800" fill="#E8F3F8" />
          <rect x={-480} y={-800} width={960} height={800} fill="none" {...s} />
        </g>
      );
    } },
  "totem-pole": { d: "carved painted totem pole with stacked faces and outspread wings", r: "bg_furniture",
    g: { w: 460, h: 960 },
    b: () => (
      <g>
        {Box(-100, -280, 200, 280, "#8A5A32", { grain: "v" })}
        {rep([["#C8352E", -280], ["#2E7D6B", -500], [YELLOW, -720]] as const, ([c, y], i) => <g>{Box(-110, y, 220, 220, c, { rx: 20 })}{rep([-50, 50], (x) => <g><ellipse cx={x} cy={y + 80} rx={36} ry={26} fill={WHITE} {...s} strokeWidth={5} /><circle cx={x} cy={y + 80} r={14} fill={INK} /></g>)}<path d={`M -60 ${y + 170} Q 0 ${y + 150 + (i % 2) * 40} 60 ${y + 170}`} fill={i === 1 ? RED : WHITE} {...s} strokeWidth={5} /><path d={`M -10 ${y + 100} L 10 ${y + 100} L 0 ${y + 140} Z`} fill={INK} /></g>)}
        {rep([-1, 1], (k) => Shape(`M ${k * 110} -700 L ${k * 230} -760 L ${k * 220} -680 L ${k * 240} -640 L ${k * 110} -600 Z`, "#2C5A8A"))}
        {Shape("M -60 -720 L 0 -800 L 60 -720 Z", "#2C5A8A")}
      </g>
    ) },
  "spellbook-stand": { d: "wizard's spellbook open on a carved stand, glowing runes floating up", r: "beside",
    g: { w: 360, h: 560 },
    b: (t, v) => {
      const glow = pick(v, ["#9BE0FF", "#C8A0FF", "#A0FFB0"]);
      return (
        <g>
          {Turned(0, -360, 0, "#5A3A22", 30)}<path d="M -120 0 Q 0 -40 120 0 Z" fill="#3A2A22" {...s} />
          {Shape("M -170 -360 L 170 -360 L 150 -420 L -150 -420 Z", "#5A3A22")}
          {Glow(0, -450, 180, glow, 0.45 + 0.15 * Math.sin(t * 2))}
          {Shape("M 0 -420 Q -80 -450 -180 -430 L -170 -390 Q -80 -400 0 -380 Z", "#F4EBD6")}{Shape("M 0 -420 Q 80 -450 180 -430 L 170 -390 Q 80 -400 0 -380 Z", "#F4EBD6")}
          {rep(range(3), (i) => <path d={`M -150 ${-420 + i * 10} Q -80 ${-432 + i * 10} -20 ${-412 + i * 10} M 20 ${-412 + i * 10} Q 80 ${-432 + i * 10} 150 ${-420 + i * 10}`} fill="none" stroke="#9AA0A6" strokeWidth={3} />)}
          {rep(range(4), (i) => { const y = -480 - ((t * 60 + i * 50) % 200); return <text x={-60 + i * 40} y={y} textAnchor="middle" fontFamily="serif" fontSize={40} fill={glow} opacity={1 - (-480 - y) / 200}>{"ᚠᚱᛟᛉ"[i]}</text>; })}
        </g>
      );
    } },
  "potion-shelf": { d: "witch's shelf of bubbling coloured potion bottles, a skull-free jar of eyes, candles and cobwebs", r: "bg_furniture",
    g: { w: 560, h: 760 },
    b: (t, v) => {
      const w = pick(v, ["#5A3A22", "#3A2A22", "#4A3A4A"]);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 260, 0, k * 260, -760, w, 24))}
          {rep([-620, -400, -180], (y, j) => <g>{Box(-280, y, 560, 24, w, { rx: 4, sw: 5 })}
            {rep(range(4), (i) => { const x = -200 + i * 130, c = pick((v ?? 0) + i + j * 4, ["#7CFF5A", "#FF5AD1", "#5AD1FF", "#FFB03A", "#B07CFF"], 2), kind = (i + j) % 3;
              return <g>{kind === 0 ? Shape(`M ${x - 40} ${y} Q ${x - 50} ${y - 80} ${x - 10} ${y - 100} L ${x - 10} ${y - 140} L ${x + 10} ${y - 140} L ${x + 10} ${y - 100} Q ${x + 50} ${y - 80} ${x + 40} ${y} Z`, c, { hi: `M ${x - 30} ${y - 20} Q ${x - 36} ${y - 70} ${x - 14} ${y - 86}` })
                : kind === 1 ? Box(x - 34, y - 120, 68, 120, c, { rx: 12 }) : Shape(`M ${x - 24} ${y} L ${x - 24} ${y - 100} L ${x - 10} ${y - 130} L ${x + 10} ${y - 130} L ${x + 24} ${y - 100} L ${x + 24} ${y} Z`, c)}
                {rep([0, 1], (b) => <circle cx={x - 10 + b * 16} cy={y - 60 - ((t * 40 + b * 30 + i * 17) % 60)} r={5} fill={WHITE} opacity={0.7} />)}</g>; })}</g>)}
          {Candle(-180, -620, t, 80)}
          <path d="M 260 -760 L 160 -760 M 260 -760 L 260 -660 M 260 -760 L 190 -690 M 230 -760 Q 230 -730 260 -730 M 200 -760 Q 200 -700 260 -700" fill="none" stroke={WHITE} strokeWidth={3} opacity={0.7} />
        </g>
      );
    } },
  "crystal-cluster": { d: "cluster of big glowing crystals growing from the rock (cave, magic place)", r: "noblock",
    g: { w: 520, h: 560 },
    b: (t, v) => {
      const c = pick(v, ["#9BE0FF", "#C8A0FF", "#A0FFD0", "#FFB0D8"]);
      return (
        <g>
          {Glow(0, -240, 260, c, 0.35 + 0.1 * Math.sin(t * 1.5))}
          {rep([[-160, 260, -20], [-60, 420, -8], [60, 520, 4], [170, 320, 18], [-230, 160, -30], [240, 180, 30]] as const, ([x, h, a]) => <g transform={`rotate(${a} ${x} -20)`}>{Shape(`M ${x - 40} -20 L ${x - 40} ${-h + 60} L ${x} ${-h} L ${x + 40} ${-h + 60} L ${x + 40} -20 Z`, c, { shade: `M ${x} ${-h} L ${x + 40} ${-h + 60} L ${x + 40} -20 L ${x} -20 Z` })}<path d={`M ${x - 24} ${-h + 80} L ${x - 24} ${-h / 2}`} stroke={WHITE} strokeWidth={6} strokeLinecap="round" opacity={0.8} /></g>)}
          {Shape("M -280 0 Q -260 -60 -150 -50 Q -40 -80 60 -50 Q 200 -80 280 0 Z", "#6A6A72")}
        </g>
      );
    } },
  "glowing-mushrooms": { d: "clump of glowing fairy mushrooms on the forest floor", r: "noblock",
    g: { w: 440, h: 320 },
    b: (t, v) => {
      const c = pick(v, ["#9BE0FF", "#C8A0FF", "#FFB0D8", "#B0FF9B"]);
      return (
        <g>
          {Glow(0, -120, 200, c, 0.35 + 0.15 * Math.sin(t * 2))}
          {rep([[-140, 140, 60], [-30, 260, 90], [90, 180, 70], [180, 100, 44]] as const, ([x, h, r]) => <g>{Shape(`M ${x - r * 0.25} 0 L ${x - r * 0.2} ${-h} L ${x + r * 0.2} ${-h} L ${x + r * 0.25} 0 Z`, "#F4EBD6")}{Shape(`M ${x - r} ${-h + 10} Q ${x - r} ${-h - r * 0.9} ${x} ${-h - r * 0.9} Q ${x + r} ${-h - r * 0.9} ${x + r} ${-h + 10} Z`, c, { hi: `M ${x - r * 0.7} ${-h - 10} Q ${x - r * 0.5} ${-h - r * 0.7} ${x} ${-h - r * 0.75}` })}{rep([-0.4, 0.3], (k) => <circle cx={x + r * k} cy={-h - r * 0.4} r={r * 0.12} fill={WHITE} opacity={0.8} />)}</g>)}
          {Tuft(-200, 0.9, "#3E7A4A")}{Tuft(220, 0.9, "#3E7A4A")}
        </g>
      );
    } },
  "stone-circle": { d: "ancient circle of standing stones on a hill (druids, mystery)", r: "noblock",
    g: { w: 1000, h: 560 },
    b: (_t, v) => {
      const st = pick(v, STONE_C);
      return (
        <g>
          {rep([[-440, 300, 0.85], [-260, 420, 1], [-60, 360, 0.9], [140, 440, 1], [340, 380, 0.92], [460, 280, 0.8]] as const, ([x, h, k]) => Shape(`M ${x - 60 * k} 0 L ${x - 70 * k} ${-h * 0.8} Q ${x - 60 * k} ${-h} ${x} ${-h} Q ${x + 60 * k} ${-h} ${x + 66 * k} ${-h * 0.8} L ${x + 56 * k} 0 Z`, st, { shade: `M ${x + 20} ${-h * 0.9} Q ${x + 60 * k} ${-h} ${x + 66 * k} ${-h * 0.8} L ${x + 56 * k} 0 L ${x + 20} 0 Z`, hi: `M ${x - 50 * k} ${-h * 0.2} L ${x - 56 * k} ${-h * 0.76}` }))}
          {Shape("M -300 -440 L 180 -470 L 190 -420 L -300 -400 Z", dk(st, 0.05))}
          {rep([-380, 60, 400], (x) => <path d={`M ${x - 10} -120 q 20 -10 30 10`} fill="none" stroke="#6E8A54" strokeWidth={10} strokeLinecap="round" />)}
          {Tuft(-340)}{Tuft(0, 1.2)}{Tuft(300)}
        </g>
      );
    } },
  "sword-in-stone": { d: "legendary sword stuck in a mossy boulder, glinting (only the true king can pull it)", r: "beside",
    g: { w: 460, h: 620 },
    b: (t) => (
      <g>
        {Glow(0, -420, 120, "#FFF1C8", 0.3 + 0.15 * Math.sin(t * 2))}
        {Rod(0, -260, 0, -480, "#C9D2DA", 26)}{Rod(-70, -480, 70, -480, GOLD, 22)}{Rod(0, -480, 0, -570, "#5A3A22", 20)}{C(0, -580, 16, GOLD, 5)}{Glint(10, -400, 1.2)}
        {Shape("M -220 0 Q -240 -180 -120 -260 Q 0 -300 130 -250 Q 240 -170 220 0 Z", "#9A9A92", { shade: "M 80 -250 Q 240 -170 220 0 L 90 0 Q 140 -120 80 -250 Z", hi: "M -200 -60 Q -200 -190 -110 -240" })}
        <path d="M -180 -150 Q -120 -240 -40 -260 M 40 -262 Q 120 -250 170 -200" fill="none" stroke="#6E8A54" strokeWidth={16} strokeLinecap="round" />
        <path d="M -16 -262 L 16 -262" stroke={INK} strokeWidth={8} />
        {Tuft(-200)}{Tuft(210, 1.1)}
      </g>
    ) },
  "magic-lamp-pedestal": { d: "golden oil lamp (genie lamp) on a velvet cushion on a pedestal, wisp of magic smoke", r: "beside",
    g: { w: 300, h: 560 },
    b: (t) => (
      <g>
        {Box(-90, -380, 180, 380, "#E9E1D0", { grain: "v" })}{Box(-110, -400, 220, 30, lt("#E9E1D0", 0.1), { rx: 6 })}{Box(-110, -24, 220, 24, "#C9C3B6", { rx: 4 })}
        {Shape("M -100 -400 Q -110 -450 -60 -450 L 60 -450 Q 110 -450 100 -400 Z", "#7A2A6A")}{rep([-100, 100], (x) => <path d={`M ${x} -410 l ${x < 0 ? -14 : 14} 20`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />)}
        {Shape("M -80 -450 Q -60 -500 0 -500 Q 50 -500 70 -470 L 140 -510 L 120 -460 Q 80 -440 60 -450 Z", GOLD, { hi: "M -60 -470 Q -40 -490 0 -492" })}<path d="M -80 -470 Q -120 -490 -100 -520 Q -90 -480 -70 -480" fill="none" stroke={INK} strokeWidth={14} /><path d="M -80 -470 Q -120 -490 -100 -520 Q -90 -480 -70 -480" fill="none" stroke={GOLD} strokeWidth={7} />{C(0, -510, 12, GOLD, 4)}
        <path d={`M 140 -520 Q ${160 + 20 * Math.sin(t * 2)} -580 140 -620 Q ${120 - 20 * Math.sin(t * 2)} -660 150 -700`} fill="none" stroke="#C8A0FF" strokeWidth={16} strokeLinecap="round" opacity={0.6} />
      </g>
    ) },
  "seashell-throne": { d: "sea king's throne made of a giant scallop shell with pearls and coral (underwater palace)", r: "seat chair seat_front",
    g: { w: 520, h: 680, seat: 180 },
    b: (_t, v) => {
      const c = pick(v, ["#F7C8D8", "#F4E3D0", "#BFE3F0"]);
      return (
        <g>
          {rep([-1, 1], (k) => <path d={`M ${k * 230} 0 Q ${k * 260} -120 ${k * 220} -200 M ${k * 236} -100 Q ${k * 290} -130 ${k * 300} -180`} fill="none" stroke="#E8604A" strokeWidth={22} strokeLinecap="round" />)}
          {Shape("M 0 -160 L -230 -480 Q -120 -680 0 -680 Q 120 -680 230 -480 Z", c, { hi: "M -200 -490 Q -110 -650 0 -660" })}
          {rep([-160, -96, -32, 32, 96, 160], (x) => <path d={`M 0 -170 L ${x * 1.25} -${560 + (160 - Math.abs(x)) * 0.6}`} stroke={dk(c, 0.25)} strokeWidth={6} />)}
          {Box(-180, -190, 360, 60, lt(c, 0.1), { rx: 26 })}{Box(-150, -130, 300, 130, dk(c, 0.08), { rx: 20 })}
          {rep(range(7), (i) => C(-150 + i * 50, -196, 14, WHITE, 4))}
        </g>
      );
    } },
  "picnic-table": { d: "wooden park picnic table with attached benches, a checkered cloth and a basket (sit at it)", r: "table seat table_set blocking",
    g: { w: 820, h: 360, seat: 130, front: true },
    b: () => (
      <g>
        {Shape("M -200 -222 L 200 -222 L 220 -200 L -220 -200 Z", "#E8604A")}{rep(range(8), (i) => <rect x={-200 + i * 50} y={-222} width={25} height={22} fill={WHITE} opacity={0.8} />)}
        {Shape("M 80 -230 L 200 -230 L 190 -300 L 90 -300 Z", "#D8A050")}<path d="M 100 -300 Q 140 -360 180 -300" fill="none" stroke={INK} strokeWidth={10} />
        {rep([-140, -60], (x) => <g>{C(x, -240, 22, x < -100 ? RED : YELLOW, 4)}</g>)}
      </g>
    ),
    f: (_t, v) => { const w = pick(v, WOODS); return <g>{rep([-1, 1], (k) => <g>{Rod(k * 300 - 60, 0, k * 300 + 60, -200, dk(w, 0.1), 20)}{Rod(k * 300 + 60, 0, k * 300 - 60, -200, dk(w, 0.1), 20)}</g>)}{Box(-400, -214, 800, 30, w, { rx: 6, grain: "h" })}{Box(-420, -110, 840, 26, lt(w, 0.05), { rx: 6, grain: "h" })}</g>; } },
  signpost: { d: "wooden hiking signpost with arrow boards pointing different ways", r: "noblock",
    g: { w: 400, h: 720 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Rod(0, 0, 0, -700, dk(w, 0.1), 30)}{Shape("M -30 -700 L 30 -700 L 0 -740 Z", dk(w, 0.2))}
          {rep([[-640, 1, "TO VILLAGE"], [-540, -1, "TO RIVER"], [-440, 1, "FOREST"]] as const, ([y, k, txt]) => <g>{Shape(`M ${k > 0 ? -20 : 20} ${y} L ${k * 170} ${y} L ${k * 200} ${y + 34} L ${k * 170} ${y + 68} L ${k > 0 ? -20 : 20} ${y + 68} Z`, lt(w, 0.15))}<text x={k * 90} y={y + 46} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={26} fill={dk(w, 0.6)}>{txt}</text></g>)}
          {Tuft(-40)}{Tuft(50, 0.9)}
        </g>
      );
    } },
  "tire-swing": { d: "old tyre swing hanging by a rope from a sturdy branch (sit in it)", r: "seat ride seat_front",
    g: { w: 520, h: 900, seat: 220 },
    b: (t) => {
      const a = 6 * Math.sin(t * 1.5);
      return (
        <g>
          {Shape("M -260 -860 Q 0 -900 260 -840 L 260 -800 Q 0 -850 -260 -820 Z", "#6E4A30")}{rep([-160, 120], (x) => <path d={`M ${x} -860 q 30 -40 70 -40`} fill="none" stroke={LEAF_D} strokeWidth={30} strokeLinecap="round" />)}
          <g transform={`rotate(${a} 0 -840)`}>
            {Rod(0, -840, 0, -300, "#C9A06A", 10)}
            <ellipse cx={0} cy={-230} rx={130} ry={90} fill={DARK} {...s} /><ellipse cx={0} cy={-230} rx={60} ry={40} fill="none" stroke="#5A5F66" strokeWidth={10} />{rep([-80, 0, 80], (x) => <path d={`M ${x} -310 L ${x + 20} -150`} stroke="#5A5F66" strokeWidth={4} />)}
          </g>
        </g>
      );
    } },
  "rose-arbor": { d: "white garden arch covered with climbing roses and a little bench (wedding, garden)", r: "seat bg_furniture",
    g: { w: 640, h: 860, seat: 130 },
    b: (_t, v) => {
      const rose = pick(v, [RED, "#F07A8C", YELLOW, WHITE]);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 260, 0, k * 260, -560, WHITE, 26))}
          <path d="M -260 -560 Q -260 -840 0 -840 Q 260 -840 260 -560" fill="none" stroke={INK} strokeWidth={40} /><path d="M -260 -560 Q -260 -840 0 -840 Q 260 -840 260 -560" fill="none" stroke={WHITE} strokeWidth={26} />
          {rep(range(14), (i) => { const a = Math.PI * (i / 13), x = -260 * Math.cos(a), y = -560 - 280 * Math.sin(a); return <g>{C(x + 20, y + 10, 34, LEAF, 4)}{C(x - 10, y - 10, 22, rose, 4)}</g>; })}
          {rep([-1, 1], (k) => rep(range(4), (i) => <g>{C(k * 270, -480 + i * 110, 28, LEAF_D, 4)}{C(k * 260 + 10, -500 + i * 110, 16, rose, 3)}</g>))}
          {Box(-160, -150, 320, 26, WHITE, { rx: 6 })}{Box(-150, -260, 300, 90, WHITE, { rx: 6 })}{rep([-130, 130], (x) => Rod(x, -130, x, 0, WHITE, 14))}
        </g>
      );
    } },
  greenhouse: { d: "small glass greenhouse with seedlings, pots and a watering can inside", r: "bg_furniture",
    g: { w: 760, h: 760 },
    b: () => (
      <g>
        <path d="M -360 0 L -360 -460 L 0 -720 L 360 -460 L 360 0 Z" fill={GLASS} opacity={0.4} />
        {rep(range(3), (i) => <g>{Box(-300 + i * 220, -190, 160, 22, "#C9A06A", { sw: 4 })}{rep(range(3), (j) => <g><path d={`M ${-290 + i * 220 + j * 52} -190 L ${-286 + i * 220 + j * 52} -230 L ${-250 + i * 220 + j * 52} -230 L ${-246 + i * 220 + j * 52} -190 Z`} fill="#B5643C" {...s} strokeWidth={3} />{rep([-1, 1], (k) => <path d={`M ${-268 + i * 220 + j * 52} -230 q ${k * 12} -24 ${k * 22} -30`} fill="none" stroke={LEAF} strokeWidth={8} strokeLinecap="round" />)}</g>)}</g>)}
        {rep([-300, -40, 200], (x) => Rod(x + 10, -170, x + 10, 0, "#8A5A32", 8))}
        {Shape("M 180 0 L 180 -90 L 280 -90 L 280 0 Z", "#5FA3D9")}{Rod(280, -70, 340, -130, "#5FA3D9", 12)}
        <path d="M -360 0 L -360 -460 L 0 -720 L 360 -460 L 360 0" fill="none" stroke={WHITE} strokeWidth={16} />
        {rep([-240, -120, 0, 120, 240], (x) => <path d={`M ${x} 0 L ${x} ${-460 - (360 - Math.abs(x)) * 0.72 + 0}`} stroke={WHITE} strokeWidth={8} />)}<path d="M -360 -460 L 360 -460" stroke={WHITE} strokeWidth={8} />
        <path d="M -360 0 L -360 -460 L 0 -720 L 360 -460 L 360 0 Z" fill="none" {...s} />{Glint(-280, -420, 1.4)}{Glint(100, -580, 1)}
      </g>
    ) },
  "garden-shed": { d: "wooden garden shed with a door, a window and tools leaning against it", r: "bg_furniture blocking",
    g: { w: 680, h: 760 },
    b: (_t, v) => {
      const w = pick(v, ["#6E8A6A", "#8A5A32", "#B5574B", "#6E8FB5"]);
      return (
        <g>
          {Box(-280, -560, 560, 560, w, { grain: "v" })}{Shape("M -330 -540 L 0 -760 L 330 -540 Z", dk(w, 0.35))}{rep([-660, -600], (y) => <path d={`M ${-(y + 760) * 1.5} ${y} L ${(y + 760) * 1.5} ${y}`} stroke={dk(w, 0.5)} strokeWidth={4} />)}
          {Box(-220, -420, 160, 420, lt(w, 0.15), { grain: "v" })}<circle cx={-90} cy={-210} r={10} fill={GOLD} {...s} strokeWidth={3} />
          {Box(60, -440, 160, 140, GLASS, { sw: 6 })}<path d="M 140 -440 L 140 -300 M 60 -370 L 220 -370" stroke={WHITE} strokeWidth={10} />{Glint(80, -420, 0.6)}
          {Rod(300, 0, 260, -420, "#C9A06A", 10)}<path d="M 240 -420 L 280 -420 L 290 -480 L 230 -480 Z" fill={METAL} {...s} strokeWidth={4} />
          {Rod(330, 0, 300, -360, "#C9A06A", 10)}{rep(range(5), (i) => <path d={`M ${280 + i * 10} -360 l 0 -40`} stroke={METAL_D} strokeWidth={5} />)}
        </g>
      );
    } },
  "beach-cabana": { d: "striped beach cabana tent with a sun lounger and a towel (seaside holiday)", r: "seat bg_furniture",
    g: { w: 760, h: 720, seat: 120 },
    b: (t, v) => {
      const c = pick(v, ["#3D6B8F", RED, "#2E7D6B", "#F07A8C"]);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 300, 0, k * 300, -560, WHITE, 18))}
          {Shape("M -360 -540 L 360 -540 L 300 -700 L -300 -700 Z", c)}{rep(range(6), (i) => <path d={`M ${-300 + i * 120} -700 L ${-360 + i * 144} -540`} stroke={WHITE} strokeWidth={30} opacity={0.85} />)}<path d="M -360 -540 L 360 -540 L 300 -700 L -300 -700 Z" fill="none" {...s} />
          {rep(range(8), (i) => <path d={`M ${-360 + i * 90} -540 q 45 ${30 + 6 * Math.sin(t * 2 + i)} 90 0`} fill={c} {...s} strokeWidth={4} />)}
          <path d="M -290 -540 Q -250 -300 -290 -40" fill="none" stroke={WHITE} strokeWidth={40} opacity={0.75} />
          {Shape("M -220 -120 L 160 -120 L 260 -260 L 290 -240 L 190 -100 L -220 -100 Z", WHITE)}{rep([-180, 120], (x) => Rod(x, -110, x, 0, METAL_D, 10))}
          {Shape("M -100 -126 L 120 -126 L 180 -210 L 210 -196 L 150 -110 L -100 -110 Z", pick(v, [YELLOW, "#F07A8C", "#9BD08A"], 1))}
        </g>
      );
    } },
  kayak: { d: "bright kayak with a paddle on the water (paddle in it)", r: "inside ride seat blocking",
    g: { w: 960, h: 260, seat: 60 },
    b: () => <g>{Rod(-260, -40, 260, -300, "#2F3640", 12)}{rep([-1, 1], (k) => <ellipse cx={k * 270} cy={-40 - (k + 1) * 130} rx={30} ry={60} fill={YELLOW} {...s} strokeWidth={5} transform={`rotate(${-27} ${k * 270} ${-40 - (k + 1) * 130})`} />)}</g>,
    f: (t, v) => {
      const c = pick(v, [YELLOW, RED, "#E8893A", "#2E7D6B", "#5FA3D9"]);
      return (
        <g>
          {Shape("M -480 -110 Q -300 -150 0 -150 Q 300 -150 480 -110 Q 300 -40 0 -36 Q -300 -40 -480 -110 Z", c, { hi: "M -420 -118 Q -200 -146 160 -146" })}
          <ellipse cx={0} cy={-148} rx={110} ry={18} fill={DARK} {...s} strokeWidth={5} />
          <path d="M -470 -110 Q 0 -90 470 -110" fill="none" stroke={dk(c, 0.3)} strokeWidth={5} />
          <path d={`M -560 -40 Q -480 ${-56 + 4 * Math.sin(t * 2)} -400 -40 T -240 -40 T -80 -40 T 80 -40 T 240 -40 T 400 -40 T 560 -40 L 560 10 L -560 10 Z`} fill="#6FA7C9" opacity={0.8} />
        </g>
      );
    } },
  "watch-hut": { d: "Vietnamese field watch hut (chòi canh) on stilts with a thatched roof and a ladder", r: "bg_furniture blocking",
    g: { w: 640, h: 900 },
    b: (t, v) => {
      const w = pick(v, ["#8A6A40", "#9A7A4A", "#7E5A3E"]);
      return (
        <g>
          {rep([-220, 220], (x) => Rod(x, 0, x * 0.9, -460, w, 22))}{Rod(-220, -200, 220, -300, w, 10)}{Rod(220, -200, -220, -300, w, 10)}
          {Box(-260, -480, 520, 40, w, { grain: "h" })}{Box(-240, -640, 480, 160, "#D8B070", { flat: true })}{rep(range(10), (i) => <path d={`M ${-230 + i * 48} -640 L ${-230 + i * 48} -480`} stroke={dk("#D8B070", 0.3)} strokeWidth={4} />)}<rect x={-240} y={-640} width={480} height={160} fill="none" {...s} />
          {Shape("M -320 -620 L 0 -880 L 320 -620 Q 0 -600 -320 -620 Z", "#C9A04A", { shade: "M 0 -880 L 320 -620 Q 160 -610 60 -612 Z" })}{rep(range(9), (i) => <path d={`M ${-300 + i * 75} -616 l ${10 * Math.sin(t + i)} 30`} stroke="#A0803A" strokeWidth={8} strokeLinecap="round" />)}
          {rep([-1, 1], (k) => Rod(150 + k * 40, 0, 120 + k * 40, -460, "#C9A06A", 10))}{rep(range(6), (i) => Rod(110, -40 - i * 70, 190, -40 - i * 70, "#C9A06A", 8))}
        </g>
      );
    } },
  "flower-bicycle": { d: "Hanoi street vendor's bicycle loaded with baskets of flowers (xe đạp bán hoa)", r: "ride beside",
    g: { w: 760, h: 620, seat: 280 },
    b: (_t, v) => {
      const f1 = pick(v, ["#F07A8C", YELLOW, WHITE, "#C8352E"]), f2 = pick(v, ["#BFA0E0", "#FFB03A", "#F07A8C"], 1);
      return (
        <g>
          {rep([-1, 1], (k) => <g><circle cx={k * 230} cy={-110} r={110} fill="none" stroke={INK} strokeWidth={18} /><circle cx={k * 230} cy={-110} r={110} fill="none" stroke="#3A3F47" strokeWidth={10} />{rep(range(6), (i) => <path d={`M ${k * 230} -110 L ${k * 230 + 100 * Math.cos(i * Math.PI / 3)} ${-110 + 100 * Math.sin(i * Math.PI / 3)}`} stroke={METAL} strokeWidth={3} />)}</g>)}
          <path d="M -230 -110 L -60 -300 L 150 -300 L 230 -110 M -60 -300 L 0 -110 L 150 -300" fill="none" stroke="#2E6A5A" strokeWidth={16} strokeLinejoin="round" />{Rod(-90, -320, -30, -320, DARK, 16)}{Rod(150, -300, 170, -380, METAL_D, 10)}{Rod(140, -380, 210, -380, DARK, 12)}
          {Shape("M -330 -300 L -110 -300 L -130 -210 L -310 -210 Z", "#D8B070")}{rep(range(9), (i) => <g>{C(-320 + (i % 5) * 50, -330 - Math.floor(i / 5) * 50 - (i % 2) * 10, 26, i % 2 ? f1 : f2, 4)}<circle cx={-320 + (i % 5) * 50} cy={-330 - Math.floor(i / 5) * 50 - (i % 2) * 10} r={7} fill={YELLOW} /></g>)}
          {rep(range(5), (i) => <path d={`M ${-300 + i * 45} -400 q -10 -60 0 -120`} fill="none" stroke={LEAF_D} strokeWidth={8} strokeLinecap="round" />)}{rep(range(5), (i) => C(-300 + i * 45, -530, 20, f1, 4))}
          {Shape("M 160 -400 L 320 -400 L 300 -330 L 180 -330 Z", "#D8B070")}{rep(range(4), (i) => C(180 + i * 40, -420, 24, f2, 4))}
        </g>
      );
    } },
  "lantern-stall": { d: "Hội An silk lantern stall hung with glowing round lanterns of many colours", r: "counter bg_furniture blocking",
    g: { w: 760, h: 860 },
    b: (t, v) => (
      <g>
        {rep([-1, 1], (k) => Rod(k * 350, 0, k * 350, -820, "#5A3A22", 22))}{Rod(-370, -800, 370, -800, "#5A3A22", 20)}{Rod(-370, -560, 370, -560, "#5A3A22", 14)}
        {rep([[-800, 5], [-560, 6]] as const, ([y, n], j) => rep(range(n), (i) => { const x = -280 + i * (560 / (n - 1)), c = pick((v ?? 0) + i + j * 7, [RED, YELLOW, "#F07A8C", "#5FA3D9", "#9BD08A", "#E8893A", "#BFA0E0"], 2), sw = 3 * Math.sin(t * 1.5 + i + j); return <g transform={`rotate(${sw} ${x} ${y})`}>{Rod(x, y, x, y + 40, INK, 3)}{Glow(x, y + 110, 90, c, 0.3)}<ellipse cx={x} cy={y + 110} rx={52} ry={70} fill={c} {...s} strokeWidth={5} />{rep([-26, 0, 26], (dx) => <path d={`M ${x + dx} ${y + 44} Q ${x + dx * 1.8} ${y + 110} ${x + dx} ${y + 176}`} fill="none" stroke={dk(c, 0.3)} strokeWidth={3} />)}{Box(x - 26, y + 36, 52, 14, GOLD, { sw: 3, flat: true })}{Box(x - 26, y + 172, 52, 14, GOLD, { sw: 3, flat: true })}<path d={`M ${x} ${y + 186} l 0 40`} stroke={RED} strokeWidth={6} /></g>; }))}
        {Box(-340, -220, 680, 220, "#8A5A32", { grain: "h" })}{rep(range(6), (i) => C(-260 + i * 104, -250, 40, pick((v ?? 0) + i, [RED, YELLOW, "#5FA3D9", "#9BD08A"], 5), 5))}
      </g>
    ) },
};

/** a short rope tie between two points */
function Rope(x0: number, y0: number, x1: number, y1: number) {
  return <g><path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.max(y0, y1) + 20} ${x1} ${y1}`} fill="none" stroke={INK} strokeWidth={12} strokeLinecap="round" /><path d={`M ${x0} ${y0} Q ${(x0 + x1) / 2} ${Math.max(y0, y1) + 20} ${x1} ${y1}`} fill="none" stroke="#C9A06A" strokeWidth={6} strokeLinecap="round" strokeDasharray="8 6" /></g>;
}
