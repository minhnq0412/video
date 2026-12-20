/** batch 38 (2026-12-13): cosmic events and the end of the world, for sci-fi stories — in the sky (twin suns, the Earth
 *  beside the Sun, the Moon close up, a crescent moon, a solar eclipse, a black hole, a comet, a meteor shower, a burning
 *  meteor coming down, an asteroid field, a planet breaking apart, a red giant sun, an alien mothership, a laser beam from
 *  the sky) and on the ground (an impact crater still burning, a city in ruins, a toppled skyscraper, a burnt-out car, a
 *  fireball explosion, a giant war robot, an earth crack with lava). Static drawings (no motion): big sky pieces that
 *  move would be rebuilt every few frames in 3D. Same ink style as every set piece (kit.tsx / mat.tsx). */
import React from "react";
import { DARK, INK, type PropDef, rep, range, s, thin } from "./kit";
import { Glow, dk, lt } from "./mat";

const SUN = "#FFC93C", SUN_D = "#F28C28", SUN_RED = "#E8502E", HOT = "#FF7A2B", FIRE = "#FFB13B", ASH = "#5A5250", RUIN = "#8C8478", RUIN_D = "#5E5850";
const ROCK = "#7A6A5E", ROCK_L = "#A8968A", LASER = "#FF3B5C";
const C = (x: number, y: number, r: number, c: string, sw = 7) => <circle cx={x} cy={y} r={r} fill={c} {...s} strokeWidth={sw} />;
const P = (d: string, c: string, sw = 7) => <path d={d} fill={c} {...s} strokeWidth={sw} />;
const R = (x: number, y: number, w: number, h: number, c: string, rx = 0, sw = 7) => <rect x={x} y={y} width={w} height={h} rx={rx} fill={c} {...s} strokeWidth={sw} />;
const Ln = (d: string, w = 4, c = INK) => <path d={d} {...thin} strokeWidth={w} stroke={c} />;
/** a sun with a soft halo and short rays */
const Sun = (x: number, y: number, r: number, c = SUN, c2 = SUN_D) => (
  <g>{Glow(x, y, r * 2.1, c, 0.55)}{rep(range(12), (i) => { const a = (i * Math.PI) / 6; return Ln(`M ${x + Math.cos(a) * r * 1.18} ${y + Math.sin(a) * r * 1.18} L ${x + Math.cos(a) * r * 1.45} ${y + Math.sin(a) * r * 1.45}`, 10, c2); })}
    {C(x, y, r, c)}<circle cx={x - r * 0.3} cy={y - r * 0.3} r={r * 0.35} fill="#FFFFFF" opacity={0.35} /></g>
);
/** a lumpy rock outline around (x, y), radius r */
const Lump = (x: number, y: number, r: number, c = ROCK, seed = 1, sw = 6) => {
  const n = 9, pts = range(n).map((i) => { const a = (i / n) * Math.PI * 2, rr = r * (0.78 + 0.22 * Math.abs(Math.sin(i * 2.7 + seed))); return [x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.85]; });
  return <g>{P(`M ${pts.map(([a, b]) => `${a} ${b}`).join(" L ")} Z`, c, sw)}{C(x - r * 0.25, y - r * 0.1, r * 0.18, dk(c, 0.2), 3)}{C(x + r * 0.3, y + r * 0.2, r * 0.12, dk(c, 0.2), 3)}</g>;
};
/** a fixed flame tongue (no flicker) */
const Tongue = (x: number, y: number, k = 1) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}><path d="M 0 -120 Q 60 -50 40 -6 Q 0 14 -40 -6 Q -60 -50 0 -120 Z" fill={HOT} {...s} />
    <path d="M 0 -76 Q 26 -36 16 -10 Q 0 -2 -16 -10 Q -26 -36 0 -76 Z" fill="#FFE05A" stroke="none" /></g>
);
/** a billow of smoke: overlapping grey circles */
const Smoke = (x: number, y: number, k = 1, c = ASH) => <g opacity={0.92}>{rep([[0, 0, 70], [-60, -50, 55], [55, -60, 60], [0, -120, 65], [-40, -180, 50], [40, -210, 45]] as const, ([dx, dy, r], i) => C(x + dx * k, y + dy * k, r * k, i % 2 ? lt(c, 0.15) : c, 5))}</g>;
/** a building shell with broken top and dark windows */
const Shell = (x: number, w: number, h: number, c: string, seed: number) => {
  const top = range(6).map((i) => `L ${x + (w * (i + 1)) / 6} ${-h + (Math.abs(Math.sin(seed + i * 1.9)) * h * 0.22)}`).join(" ");
  return <g>{P(`M ${x} 0 L ${x} ${-h + h * 0.1} ${top} L ${x + w} 0 Z`, c)}
    {rep(range(Math.floor(h / 120)), (r) => <g>{rep(range(Math.max(1, Math.floor(w / 70))), (cIdx) => <rect x={x + 18 + cIdx * 70} y={-h * 0.72 + r * 110} width={36} height={56} fill={(r + cIdx + seed) % 3 ? DARK : HOT} stroke={INK} strokeWidth={3} />)}</g>)}</g>;
};

export const EXTRA38: Record<string, PropDef> = {
  // ── in the sky ────────────────────────────────────────────────────────────────────────────────────────────────────
  "twin-suns": { d: "two suns side by side in the sky of an alien planet (one big yellow, one small orange)", r: "noblock", g: { w: 1200, h: 1400 },
    b: () => <g>{Sun(-220, -1000, 230)}{Sun(300, -880, 130, "#FFA04A", SUN_RED)}</g> },
  "earth-and-sun": { d: "the Earth seen from space next to a blazing Sun, on a starry black sky", r: "noblock", g: { w: 1600, h: 1400 },
    b: () => <g>{rep(range(40), (i) => <circle cx={-780 + ((i * 263) % 1560)} cy={-1380 + ((i * 397) % 900)} r={4 + (i % 4)} fill="#FFFFFF" opacity={0.8} />)}
      {Sun(-430, -820, 330)}{C(380, -640, 210, "#4F8FD0", 8)}<path d="M 260 -760 q 90 -60 150 20 q 60 30 20 110 q -90 40 -150 -30 Z" fill="#5FA34A" stroke={INK} strokeWidth={5} />
      <path d="M 430 -560 q 80 -20 120 40 q -40 70 -120 40 Z" fill="#5FA34A" stroke={INK} strokeWidth={5} /><path d="M 420 -850 A 210 210 0 0 1 590 -600 A 190 190 0 0 0 420 -850 Z" fill="#000" opacity={0.25} />
      <circle cx={380} cy={-640} r={226} fill="none" stroke="#8FD0FF" strokeWidth={10} opacity={0.5} /></g> },
  "moon-closeup": { d: "the Moon close up, a huge grey globe full of craters hanging in the sky", r: "noblock", g: { w: 1100, h: 1400 },
    b: () => <g>{Glow(0, -880, 560, "#E8ECF4", 0.4)}{C(0, -880, 460, "#C9CCD4", 8)}
      {rep([[-180, -1040, 90], [140, -1100, 60], [200, -820, 110], [-120, -720, 70], [-280, -880, 45], [40, -600, 50], [300, -1000, 35]] as const, ([x, y, r]) => <g>{C(x, y, r, "#A9ADB8", 5)}<path d={`M ${x - r * 0.7} ${y - r * 0.2} A ${r} ${r} 0 0 1 ${x + r * 0.6} ${y - r * 0.5}`} fill="none" stroke="#8A8E9A" strokeWidth={8} /></g>)}
      <path d="M 150 -1320 A 460 460 0 0 1 300 -530 A 420 420 0 0 0 150 -1320 Z" fill="#000" opacity={0.15} /></g> },
  "crescent-moon": { d: "thin crescent moon with a few stars in the night sky", r: "noblock", g: { w: 700, h: 1300 },
    b: () => <g>{Glow(0, -950, 300, "#FFF6C8", 0.35)}<path d="M 40 -1180 A 230 230 0 1 0 40 -720 A 250 250 0 0 1 40 -1180 Z" fill="#FFF0A8" stroke={INK} strokeWidth={7} />
      {rep([[-260, -1150], [240, -1050], [-200, -760], [280, -800]] as const, ([x, y]) => <path d={`M ${x} ${y - 18} L ${x + 5} ${y - 5} L ${x + 18} ${y} L ${x + 5} ${y + 5} L ${x} ${y + 18} L ${x - 5} ${y + 5} L ${x - 18} ${y} L ${x - 5} ${y - 5} Z`} fill="#FFFFFF" stroke={INK} strokeWidth={3} />)}</g> },
  "solar-eclipse": { d: "total solar eclipse: a black disc with a glowing ring of light (corona) in a darkened sky", r: "noblock", g: { w: 900, h: 1300 },
    b: () => <g>{Glow(0, -900, 420, "#FFE9A8", 0.7)}{rep(range(16), (i) => { const a = (i * Math.PI) / 8; return Ln(`M ${Math.cos(a) * 260} ${-900 + Math.sin(a) * 260} L ${Math.cos(a) * (330 + (i % 3) * 40)} ${-900 + Math.sin(a) * (330 + (i % 3) * 40)}`, 8, "#FFF4C8"); })}
      <circle cx={0} cy={-900} r={250} fill="#FFF4C8" stroke={INK} strokeWidth={6} />{C(0, -900, 232, "#0E1020", 6)}</g> },
  "black-hole": { d: "a black hole swallowing light: a black centre ringed by a glowing orange swirl (accretion disk)", r: "noblock", g: { w: 1300, h: 1300 },
    b: () => <g transform="translate(0 -850)">{Glow(0, 0, 600, "#FF9A4A", 0.35)}
      {rep([560, 470, 380], (rx, i) => <ellipse rx={rx} ry={rx * 0.32} fill="none" stroke={["#7A2A8C", SUN_RED, FIRE][i]} strokeWidth={46 - i * 8} opacity={0.9} transform="rotate(-12)" />)}
      <circle r={300} fill="none" stroke="#FFD08A" strokeWidth={26} opacity={0.85} />{C(0, 0, 250, "#05060C", 8)}
      <path d="M -560 -20 Q 0 140 560 20" transform="rotate(-12)" fill="none" stroke={FIRE} strokeWidth={30} opacity={0.9} /></g> },
  "comet-in-sky": { d: "a bright comet with a long glowing tail across the night sky", r: "noblock", g: { w: 1400, h: 1300 },
    b: () => <g><path d="M 400 -1100 Q -100 -1000 -660 -760 L -640 -720 Q -100 -930 410 -1050 Z" fill="#BFE8FF" opacity={0.55} />
      <path d="M 400 -1080 Q 0 -1030 -600 -880" fill="none" stroke="#FFFFFF" strokeWidth={10} opacity={0.6} strokeLinecap="round" />{Glow(420, -1080, 120, "#DFF4FF", 0.8)}{C(420, -1080, 50, "#F4FBFF", 6)}</g> },
  "meteor-shower": { d: "meteor shower: many shooting stars streaking down the night sky", r: "noblock", g: { w: 1500, h: 1400 },
    b: () => <g>{rep(range(9), (i) => { const x = -650 + ((i * 173) % 1300), y = -1350 + ((i * 271) % 700), l = 180 + (i % 3) * 90;
      return <g><path d={`M ${x} ${y} l ${-l} ${l * 0.55}`} stroke="#FFFFFF" strokeWidth={10 - (i % 3) * 2} strokeLinecap="round" opacity={0.85} /><path d={`M ${x} ${y} l ${-l * 0.6} ${l * 0.33}`} stroke="#FFE7A0" strokeWidth={4} strokeLinecap="round" />{C(x, y, 10, "#FFFFFF", 3)}</g>; })}</g> },
  "falling-meteor": { d: "a huge burning meteor / asteroid plunging toward the ground with a trail of fire and smoke", r: "noblock", g: { w: 1300, h: 1500 },
    b: () => <g><path d="M 560 -1480 Q 200 -1220 40 -860 L -60 -900 Q 130 -1280 500 -1500 Z" fill={ASH} opacity={0.55} />
      <path d="M 520 -1440 Q 220 -1210 60 -880 L -10 -905 Q 160 -1240 470 -1460 Z" fill={HOT} opacity={0.9} /><path d="M 400 -1300 Q 200 -1120 80 -900 L 30 -915 Q 160 -1130 360 -1310 Z" fill={FIRE} />
      {Glow(0, -840, 260, HOT, 0.6)}{Lump(0, -840, 150, ROCK, 3, 8)}<path d="M -60 -940 Q -120 -860 -90 -760" fill="none" stroke={FIRE} strokeWidth={16} strokeLinecap="round" /></g> },
  "asteroid-field": { d: "asteroid field: big and small rocks floating in space", r: "noblock", g: { w: 1500, h: 1300 },
    b: () => <g>{rep([[-520, -1050, 130, 1], [-120, -1180, 70, 2], [300, -1000, 170, 3], [600, -1200, 60, 4], [-380, -720, 90, 5], [120, -700, 50, 6], [520, -640, 100, 7]] as const, ([x, y, r, k]) => Lump(x, y, r, k % 2 ? ROCK : ROCK_L, k))}</g> },
  "exploding-planet": { d: "a planet breaking apart in a huge explosion, chunks flying out in all directions", r: "noblock", g: { w: 1400, h: 1400 },
    b: () => <g transform="translate(0 -850)">{Glow(0, 0, 640, HOT, 0.55)}
      {rep(range(14), (i) => { const a = (i * Math.PI) / 7; return <path d={`M ${Math.cos(a) * 120} ${Math.sin(a) * 120} L ${Math.cos(a + 0.12) * 560} ${Math.sin(a + 0.12) * 560} L ${Math.cos(a - 0.08) * 480} ${Math.sin(a - 0.08) * 480} Z`} fill={i % 2 ? FIRE : "#FFF0A0"} opacity={0.85} />; })}
      {P("M -300 -60 L -120 -260 L 40 -120 L -60 40 Z", "#4F8FD0")}{P("M 60 -200 L 280 -240 L 320 40 L 120 60 Z", "#5FA34A")}{P("M -260 120 L -40 80 L 40 300 L -200 280 Z", "#4F8FD0")}{P("M 100 120 L 300 160 L 220 320 L 80 260 Z", ROCK)}
      {rep([[-480, -320, 40], [460, -380, 50], [520, 300, 36], [-420, 380, 44], [0, -520, 30]] as const, ([x, y, r], i) => Lump(x, y, r, ROCK, i + 9, 5))}{C(0, 0, 90, "#FFFBE0", 6)}</g> },
  "red-giant-sun": { d: "a swollen red giant sun filling half the sky (a dying star)", r: "noblock", g: { w: 1600, h: 1400 },
    b: () => <g>{Glow(0, -700, 900, SUN_RED, 0.45)}{C(0, -700, 640, "#D8462E", 10)}{rep([[-260, -900, 140], [200, -600, 180], [-100, -420, 90], [300, -1000, 80]] as const, ([x, y, r]) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#B8321E" opacity={0.6} />)}
      <circle cx={-200} cy={-950} r={200} fill="#FF8A50" opacity={0.35} /></g> },
  "alien-mothership": { d: "gigantic alien mothership hovering over the land, a dark disc with lights and a tractor beam", r: "noblock", g: { w: 1600, h: 1500 },
    b: () => <g><path d="M -260 -1080 L -560 0 L 560 0 L 260 -1080 Z" fill="#A8FF8A" opacity={0.18} />
      <ellipse cx={0} cy={-1150} rx={780} ry={170} fill="#3A3F4A" stroke={INK} strokeWidth={9} /><ellipse cx={0} cy={-1190} rx={520} ry={110} fill="#4E5562" stroke={INK} strokeWidth={6} />
      <path d="M -300 -1260 Q 0 -1420 300 -1260 Z" fill="#7A8290" stroke={INK} strokeWidth={6} />{rep(range(11), (i) => C(-640 + i * 128, -1120, 18, i % 3 ? "#A8FF8A" : LASER, 4))}
      <ellipse cx={0} cy={-1060} rx={200} ry={40} fill="#D8FFC8" stroke={INK} strokeWidth={5} /></g> },
  "sky-laser-beam": { d: "a destructive laser beam striking down from the sky onto the ground, with a blast at the impact", r: "noblock", g: { w: 900, h: 1500 },
    b: () => <g><path d="M -80 -1500 L 80 -1500 L 60 0 L -60 0 Z" fill={LASER} opacity={0.85} /><path d="M -30 -1500 L 30 -1500 L 20 0 L -20 0 Z" fill="#FFE0E6" />
      {Glow(0, -40, 280, LASER, 0.6)}<ellipse cx={0} cy={-20} rx={330} ry={60} fill="#FF9AAE" opacity={0.6} stroke={INK} strokeWidth={5} />
      {rep(range(8), (i) => { const a = Math.PI + (i * Math.PI) / 7; return <path d={`M 0 -40 L ${Math.cos(a) * 380} ${-40 + Math.sin(a) * 220}`} stroke={FIRE} strokeWidth={10} strokeLinecap="round" />; })}</g> },
  // ── on the ground ─────────────────────────────────────────────────────────────────────────────────────────────────
  "burning-impact-crater": { d: "fresh meteor impact crater still burning and smoking, a glowing rock at its centre", r: "noblock", g: { w: 1100, h: 700 },
    b: () => <g><ellipse cx={0} cy={-50} rx={520} ry={100} fill="#6A4A36" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-40} rx={380} ry={62} fill="#2E211A" stroke={INK} strokeWidth={6} />
      {Glow(0, -80, 240, HOT, 0.6)}{Lump(0, -90, 90, "#3A2E28", 5, 7)}<path d="M -40 -120 L 10 -80 L -20 -50" fill="none" stroke={FIRE} strokeWidth={10} strokeLinecap="round" />
      {Tongue(-260, -40, 0.9)}{Tongue(250, -50, 1.1)}{Smoke(-120, -320, 1.1)}{Smoke(160, -380, 0.9)}</g> },
  "ruined-city-block": { d: "post-apocalyptic ruined city: broken burnt-out buildings, rubble and smoke (end of the world / destruction)", r: "noblock blocking", g: { w: 1500, h: 1300 },
    b: () => <g>{Shell(-720, 360, 1100, RUIN, 1)}{Shell(-330, 300, 780, RUIN_D, 2)}{Shell(0, 380, 1250, RUIN, 3)}{Shell(410, 300, 900, RUIN_D, 4)}
      {rep(range(9), (i) => Lump(-650 + i * 160, -30, 60 + (i % 3) * 20, i % 2 ? RUIN_D : "#7A7268", i))}{Smoke(-420, -1050, 1.3)}{Smoke(300, -1150, 1)}{Tongue(500, -880, 1)}</g> },
  "toppled-skyscraper": { d: "a skyscraper broken in half and toppled over, leaning on the ground in rubble", r: "noblock blocking", g: { w: 1500, h: 900 },
    b: () => <g>{R(-700, -560, 260, 560, RUIN, 4)}{rep(range(4), (r) => rep(range(3), (c) => <rect x={-680 + c * 80} y={-520 + r * 120} width={44} height={70} fill={DARK} stroke={INK} strokeWidth={3} />))}
      <g transform="translate(-450 -560) rotate(26)">{R(0, -250, 1180, 250, "#9AA4AE", 4)}{rep(range(11), (i) => <rect x={30 + i * 102} y={-215} width={56} height={150} fill="#5A7A96" stroke={INK} strokeWidth={3} />)}</g>
      {rep(range(7), (i) => Lump(-300 + i * 150, -30, 50 + (i % 3) * 25, RUIN_D, i + 2))}{Smoke(-520, -700, 0.9)}</g> },
  "burnt-out-car": { d: "a burnt-out wrecked car, blackened and rusty, windows smashed (after the disaster)", r: "", g: { w: 760, h: 380 },
    b: () => <g>{P("M -360 -80 Q -360 -170 -250 -180 L -150 -290 L 150 -290 L 240 -180 Q 360 -170 360 -80 L 360 -50 L -360 -50 Z", "#4A3A34")}
      {P("M -130 -270 L 130 -270 L 200 -185 L -200 -185 Z", "#1E1A1A")}<path d="M -60 -260 L -20 -200 L 30 -250 L 80 -195" fill="none" stroke="#7A7068" strokeWidth={5} />
      {rep([-230, 230], (x) => <g>{C(x, -50, 62, "#2A2422")}{C(x, -50, 26, "#6A5A50", 5)}</g>)}{rep([[-120, -140], [90, -120], [260, -110]] as const, ([x, y]) => <circle cx={x} cy={y} r={20} fill="#8A4A2A" opacity={0.7} />)}{Smoke(40, -360, 0.6)}</g> },
  "fireball-explosion": { d: "a big fireball explosion with flying debris and a rising cloud of smoke", r: "noblock", g: { w: 1100, h: 1200 },
    b: () => <g>{Smoke(0, -900, 1.6)}{Glow(0, -420, 460, HOT, 0.6)}
      {rep(range(12), (i) => { const a = (i * Math.PI) / 6, r1 = i % 2 ? 380 : 300; return <path d={`M ${Math.cos(a - 0.18) * 160} ${-420 + Math.sin(a - 0.18) * 160} L ${Math.cos(a) * r1} ${-420 + Math.sin(a) * r1} L ${Math.cos(a + 0.18) * 160} ${-420 + Math.sin(a + 0.18) * 160} Z`} fill={i % 2 ? HOT : FIRE} {...s} strokeWidth={5} />; })}
      {C(0, -420, 190, FIRE, 7)}{C(0, -420, 110, "#FFF0A0", 0)}{rep([[-420, -700], [440, -640], [-360, -220], [400, -200]] as const, ([x, y], i) => Lump(x, y, 34, DARK, i, 4))}</g> },
  "giant-war-robot": { d: "giant destroyer war robot / mech towering over the city with glowing red eyes", r: "noblock blocking", g: { w: 1000, h: 1500 },
    b: () => <g>{R(-260, -520, 160, 520, "#5A626E", 20)}{R(100, -520, 160, 520, "#5A626E", 20)}{R(-300, -60, 240, 60, DARK, 10)}{R(60, -60, 240, 60, DARK, 10)}
      {P("M -340 -1080 L 340 -1080 L 280 -520 L -280 -520 Z", "#6E7884")}{C(0, -820, 80, LASER)}{Glow(0, -820, 160, LASER, 0.5)}
      {R(-480, -1060, 140, 480, "#5A626E", 40)}{R(340, -1060, 140, 480, "#5A626E", 40)}{R(-500, -620, 180, 120, DARK, 20)}{R(320, -620, 180, 120, DARK, 20)}
      {R(-170, -1360, 340, 260, "#7A8490", 40)}<rect x={-130} y={-1270} width={260} height={56} rx={28} fill={DARK} stroke={INK} strokeWidth={5} />
      {rep([-70, 70], (x) => <g>{Glow(x, -1242, 50, LASER, 0.6)}<circle cx={x} cy={-1242} r={20} fill={LASER} stroke={INK} strokeWidth={3} /></g>)}</g> },
  "lava-earth-crack": { d: "the ground split open by an earthquake, a glowing crack of lava running across it", r: "noblock", g: { w: 1300, h: 300 },
    b: () => <g>{Glow(0, -40, 380, HOT, 0.45)}<path d="M -640 -20 L -420 -60 L -300 -10 L -120 -70 L 40 -20 L 200 -80 L 360 -30 L 520 -70 L 640 -30 L 640 10 L 520 -20 L 360 20 L 200 -30 L 40 30 L -120 -20 L -300 40 L -420 -10 L -640 30 Z" fill={HOT} {...s} />
      <path d="M -600 0 L -420 -35 L -300 15 L -120 -45 L 40 5 L 200 -55 L 360 -5 L 520 -45 L 620 -10" fill="none" stroke="#FFE05A" strokeWidth={10} strokeLinecap="round" />
      {rep([[-460, -90], [140, -110], [460, -100]] as const, ([x, y], i) => Lump(x, y, 40, ROCK, i + 4, 5))}</g> },
};
