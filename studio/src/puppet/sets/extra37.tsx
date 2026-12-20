/** batch 37 (2026-12-13): science fiction and outer space — a spaceship bridge (control console, captain's chair,
 *  hologram table, round porthole on the stars, airlock door, wall panel, cryo sleep pod, reactor core, teleporter pad),
 *  out on the Moon / an alien world (lunar lander, rover, planted flag, crater, glowing crystals, alien plants, a landed
 *  starship, a big planet and a ringed planet hanging in the sky, a starfield backdrop) and a future city (glass tower,
 *  hover car, time machine, patrol robot). Same ink style as every set piece (kit.tsx / mat.tsx). */
import React from "react";
import { DARK, INK, METAL, METAL_D, type PropDef, RED, WHITE, YELLOW, rep, range, s, thin } from "./kit";
import { Glint, Glow, Rivet, dk, lt } from "./mat";

const HULL = "#C9D1DA", HULL_D = "#8E99A6", PANEL = "#2B3442", SCREEN = "#5FD4E8", SCREEN_D = "#2A7F96", NEON = "#7CF2D8";
const ALIEN = "#9B5FD0", ALIEN_L = "#C79BF0", CRYST = "#6FE3F0", MOONG = "#B8B8BC", MOON_D = "#8E8E94", MARS = "#C8643A";
const R = (x: number, y: number, w: number, h: number, c: string, rx = 0, sw = 7) => <rect x={x} y={y} width={w} height={h} rx={rx} fill={c} {...s} strokeWidth={sw} />;
const C = (x: number, y: number, r: number, c: string, sw = 7) => <circle cx={x} cy={y} r={r} fill={c} {...s} strokeWidth={sw} />;
const P = (d: string, c: string, sw = 7) => <path d={d} fill={c} {...s} strokeWidth={sw} />;
const Ln = (d: string, w = 4, c = INK) => <path d={d} {...thin} strokeWidth={w} stroke={c} />;
const blink = (t: number, i: number, a = YELLOW, b = "#6A5A20") => ((Math.floor(t * 3) + i * 7) % 3 ? a : b);
/** a glowing screen with a little readout that scrolls */
const Screen = (x: number, y: number, w: number, h: number, t: number, c = SCREEN) => (
  <g>{R(x, y, w, h, dk(c, 0.55), 10, 5)}
    {rep(range(Math.max(1, Math.floor(h / 26) - 1)), (i) => <rect x={x + 14} y={y + 14 + i * 24} width={(w - 28) * (0.35 + 0.6 * Math.abs(Math.sin(i * 1.7 + Math.floor(t * 2)))) } height={9} rx={4} fill={c} opacity={0.85} />)}
    <rect x={x + 6} y={y + 6} width={w - 12} height={h - 12} rx={8} fill="#FFFFFF" opacity={0.08} />
  </g>
);
/** a field of small stars in a rect */
const Stars = (x: number, y: number, w: number, h: number, n: number, t = 0, seed = 1) => (
  <g>{rep(range(n), (i) => {
    const u = Math.abs(Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453) % 1, v = Math.abs(Math.sin(i * 39.346 + seed * 11.135) * 24634.634) % 1;
    const r = 3 + ((i * 7) % 5), tw = 0.55 + 0.45 * Math.sin(t * 2 + i);
    return <circle cx={x + u * w} cy={y + v * h} r={r} fill="#FFFFFF" opacity={tw} />;
  })}</g>
);
/** a four-point sparkle */
const Spark = (x: number, y: number, k = 1, c = "#FFFFFF") => <path d={`M ${x} ${y - 22 * k} L ${x + 6 * k} ${y - 6 * k} L ${x + 22 * k} ${y} L ${x + 6 * k} ${y + 6 * k} L ${x} ${y + 22 * k} L ${x - 6 * k} ${y + 6 * k} L ${x - 22 * k} ${y} L ${x - 6 * k} ${y - 6 * k} Z`} fill={c} stroke={INK} strokeWidth={3} />;
/** a crystal shard from the base (x, 0) leaning by `lean`, height h */
const Shard = (x: number, h: number, w: number, lean: number, c: string) => (
  <g>{P(`M ${x - w / 2} 0 L ${x - w / 2 + lean} ${-h * 0.82} L ${x + lean} ${-h} L ${x + w / 2 + lean} ${-h * 0.82} L ${x + w / 2} 0 Z`, c, 6)}
    <path d={`M ${x + lean * 0.5} ${-h * 0.92} L ${x - w * 0.1} -10`} stroke={lt(c, 0.6)} strokeWidth={6} strokeLinecap="round" opacity={0.8} /></g>
);

export const EXTRA37: Record<string, PropDef> = {
  // ── the ship ──────────────────────────────────────────────────────────────────────────────────────────────────────
  "spaceship-control-console": { d: "spaceship bridge control console with glowing screens and blinking buttons", r: "counter", g: { w: 760, h: 560, front: true },
    b: (t) => <g>{Screen(-300, -560, 270, 170, t)}{Screen(30, -560, 270, 170, t + 1, NEON)}{Ln("M -165 -390 L -165 -340 M 165 -390 L 165 -340", 10, METAL_D)}</g>,
    f: (t) => <g>{P("M -380 -330 L 380 -330 L 340 -220 L -340 -220 Z", HULL)}{R(-340, -220, 680, 220, HULL_D, 8)}{Rivet(-300, -60)}{Rivet(300, -60)}
      {rep(range(9), (i) => C(-260 + i * 65, -285, 15, [RED, YELLOW, "#4CC26A", SCREEN][(i + Math.floor(t * 2)) % 4]!, 4))}
      {R(-90, -200, 180, 90, PANEL, 8, 5)}{rep(range(3), (i) => <rect x={-70 + i * 52} y={-180} width={34} height={50} rx={6} fill={blink(t, i, NEON, SCREEN_D)} stroke={INK} strokeWidth={3} />)}</g> },
  "scifi-captain-chair": { d: "captain's swivel chair on a spaceship bridge, armrests with buttons", r: "seat chair", g: { w: 360, h: 560, seat: 230 },
    b: () => <g>{R(-30, -230, 60, 200, METAL_D, 10)}{P("M -120 0 L 120 0 L 60 -40 L -60 -40 Z", DARK)}{R(-130, -560, 260, 330, "#3C4E6E", 60)}{R(-100, -520, 200, 250, lt("#3C4E6E", 0.2), 40, 4)}
      {R(-150, -270, 300, 60, "#3C4E6E", 24)}{R(-170, -330, 50, 100, HULL, 16)}{R(120, -330, 50, 100, HULL, 16)}{C(-145, -310, 10, RED, 3)}{C(145, -310, 10, "#4CC26A", 3)}</g> },
  "hologram-table": { d: "round hologram table projecting a glowing planet map", r: "beside table_set", g: { w: 620, h: 760 },
    b: (t) => <g><path d="M -200 -300 L -110 -690 L 110 -690 L 200 -300 Z" fill={NEON} opacity={0.14} />
      <g transform={`translate(0 -540) rotate(${(t * 25) % 360})`}><circle r={120} fill={NEON} opacity={0.22} stroke={NEON} strokeWidth={5} />
        <ellipse rx={120} ry={40} fill="none" stroke={NEON} strokeWidth={4} opacity={0.8} /><ellipse rx={40} ry={120} fill="none" stroke={NEON} strokeWidth={4} opacity={0.8} /></g>
      {Spark(-180, -620, 0.7, NEON)}{Spark(170, -480, 0.5, NEON)}
      {P("M -300 -300 L 300 -300 L 260 -250 L -260 -250 Z", HULL)}{R(-90, -250, 180, 250, HULL_D, 10)}{P("M -160 0 L 160 0 L 110 -50 L -110 -50 Z", DARK)}
      <ellipse cx={0} cy={-300} rx={230} ry={18} fill={NEON} opacity={0.6} stroke={INK} strokeWidth={4} /></g> },
  "spaceship-porthole": { d: "round porthole window on a spaceship wall looking out on stars and a planet", r: "noblock", g: { w: 520, h: 900 },
    b: (t) => <g>{R(-260, -900, 520, 900, HULL, 12)}{rep([-760, -140], (y) => Ln(`M -260 ${y} L 260 ${y}`, 4))}
      {C(0, -470, 210, DARK)}<clipPath id="porthole37"><circle cx={0} cy={-470} r={196} /></clipPath>
      <g clipPath="url(#porthole37)">{R(-200, -670, 400, 400, "#141C36", 0, 0)}{Stars(-200, -670, 400, 400, 26, t, 3)}{C(110, -380, 90, "#4F8FD0", 5)}<path d="M 60 -430 q 40 -20 70 10 q -20 40 -60 20 Z" fill="#5FA34A" /></g>
      <circle cx={0} cy={-470} r={210} fill="none" stroke={HULL_D} strokeWidth={30} /><circle cx={0} cy={-470} r={226} fill="none" stroke={INK} strokeWidth={6} />
      {rep(range(8), (i) => { const a = (i * Math.PI) / 4; return Rivet(Math.cos(a) * 210, -470 + Math.sin(a) * 210, 9, METAL); })}
      <path d="M -120 -600 Q -60 -650 0 -656" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={10} fill="none" strokeLinecap="round" /></g> },
  "airlock-door": { d: "heavy sliding airlock door on a spaceship with warning stripes and a keypad", r: "", g: { w: 620, h: 920 },
    b: (t) => <g>{R(-310, -920, 620, 920, HULL_D, 20)}{R(-240, -840, 480, 840, PANEL, 60)}
      {R(-230, -830, 228, 830, HULL, 8)}{R(2, -830, 228, 830, HULL, 8)}{Ln("M 0 -830 L 0 0", 6)}
      {rep(range(6), (i) => <path d={`M ${-230 + i * 80} -120 l 40 0 l -60 60 l -40 0 Z`} fill={YELLOW} stroke={INK} strokeWidth={3} />)}
      {rep(range(6), (i) => <path d={`M ${2 + i * 80} -120 l 40 0 l -60 60 l -40 0 Z`} fill={YELLOW} stroke={INK} strokeWidth={3} />)}
      {R(250, -520, 50, 110, DARK, 8, 4)}{C(275, -490, 12, blink(t, 1, RED, "#5A1A1A"), 3)}{C(275, -440, 12, "#4CC26A", 3)}
      {R(-150, -700, 300, 50, DARK, 10, 4)}<text x={0} y={-664} textAnchor="middle" fontFamily="Arial Black, Arial" fontWeight={900} fontSize={34} fill={YELLOW}>AIRLOCK</text></g> },
  "spaceship-wall-panel": { d: "spaceship corridor wall with pipes, vents and a glowing panel", r: "noblock", g: { w: 900, h: 900 },
    b: (t) => <g>{R(-450, -900, 900, 900, HULL, 8)}{rep([-300, 0, 300], (x) => Ln(`M ${x} -900 L ${x} 0`, 4))}
      {rep(range(2), (i) => <g>{Rod(-450, -820 + i * 60, 450, -820 + i * 60, METAL_D, 26)}</g>)}
      {Screen(-250, -600, 200, 150, t)}{R(60, -600, 200, 150, DARK, 10, 5)}{rep(range(5), (i) => Ln(`M 80 ${-575 + i * 25} L 240 ${-575 + i * 25}`, 6, HULL_D))}
      {rep(range(4), (i) => C(-370 + i * 30, -300, 10, blink(t, i, NEON, SCREEN_D), 3))}{R(-450, -80, 900, 80, HULL_D, 0)}</g> },
  "cryo-sleep-pod": { d: "cryo sleep pod: a standing glass capsule with frosty blue light (hypersleep)", r: "inside", g: { w: 380, h: 900, front: true },
    b: () => <g>{R(-170, -900, 340, 900, HULL_D, 150)}{R(-130, -840, 260, 760, "#9FE0F0", 120)}</g>,
    f: (t) => <g><rect x={-130} y={-840} width={260} height={760} rx={120} fill="#CFF3FA" opacity={0.35} stroke={INK} strokeWidth={6} />
      <path d="M -80 -760 Q -100 -500 -80 -300" stroke="#FFFFFF" strokeOpacity={0.7} strokeWidth={14} fill="none" strokeLinecap="round" />
      {rep(range(5), (i) => <circle cx={-60 + i * 30} cy={-160 - ((t * 60 + i * 70) % 500)} r={6} fill="#FFFFFF" opacity={0.6} />)}
      {R(-170, -80, 340, 80, HULL, 20)}{C(-80, -40, 12, SCREEN, 3)}{C(0, -40, 12, SCREEN, 3)}{C(80, -40, 12, blink(t, 2, "#4CC26A", "#1E4A2A"), 3)}</g> },
  "reactor-core": { d: "glowing energy reactor core column humming inside a spaceship engine room", r: "", g: { w: 460, h: 1000 },
    b: (t) => { const pulse = 0.5 + 0.5 * Math.sin(t * 4); return <g>{Glow(0, -500, 260, NEON, 0.6 + 0.4 * pulse)}
      {R(-200, -140, 400, 140, HULL_D, 10)}{R(-200, -1000, 400, 140, HULL_D, 10)}
      {R(-110, -860, 220, 720, "#3FC8D8", 80)}<rect x={-80} y={-840} width={160} height={680} rx={70} fill="#E8FFFC" opacity={0.35 + 0.35 * pulse} />
      {rep(range(5), (i) => <ellipse cx={0} cy={-760 + i * 140} rx={130} ry={24} fill="none" stroke={INK} strokeWidth={6} />)}
      {rep(range(5), (i) => <ellipse cx={0} cy={-760 + i * 140} rx={124} ry={18} fill="none" stroke={HULL} strokeWidth={8} />)}</g>; } },
  "teleporter-pad": { d: "teleporter pad: a round glowing platform beaming a column of light", r: "noblock", g: { w: 560, h: 900 },
    b: (t) => <g><path d="M -200 -60 L -200 -900 L 200 -900 L 200 -60 Z" fill={NEON} opacity={0.12 + 0.06 * Math.sin(t * 5)} />
      {rep(range(4), (i) => <ellipse cx={0} cy={-120 - ((t * 260 + i * 200) % 780)} rx={190} ry={26} fill="none" stroke={NEON} strokeWidth={5} opacity={0.7} />)}
      <ellipse cx={0} cy={-40} rx={270} ry={50} fill={HULL_D} stroke={INK} strokeWidth={7} /><ellipse cx={0} cy={-56} rx={210} ry={36} fill={NEON} stroke={INK} strokeWidth={5} opacity={0.9} /></g> },
  // ── out there ─────────────────────────────────────────────────────────────────────────────────────────────────────
  "lunar-lander": { d: "lunar landing module on four spindly legs, gold foil body", r: "blocking", g: { w: 860, h: 900 },
    b: () => <g>{rep([-1, 1], (k) => <g>{Rod(k * 160, -300, k * 380, -20, METAL_D, 16)}{P(`M ${k * 380 - 50} 0 L ${k * 380 + 50} 0 L ${k * 380 + 30} -24 L ${k * 380 - 30} -24 Z`, METAL)}</g>)}
      {P("M -260 -420 L 260 -420 L 230 -230 L -230 -230 Z", "#D9A93B")}{rep(range(5), (i) => Ln(`M ${-200 + i * 100} -410 L ${-190 + i * 95} -240`, 3, "#A07A20"))}
      {P("M -190 -420 L -150 -720 L 150 -720 L 190 -420 Z", HULL)}{C(-60, -600, 44, "#1E2A44", 6)}{C(70, -600, 44, "#1E2A44", 6)}{Glint(-74, -616)}
      {Rod(0, -720, 0, -840, METAL_D, 8)}<ellipse cx={0} cy={-850} rx={60} ry={20} fill={METAL} stroke={INK} strokeWidth={5} />
      {R(-60, -230, 120, 90, DARK, 6)}{Rod(-40, -140, 40, -60, METAL_D, 10)}</g> },
  "moon-rover": { d: "six-wheeled moon / Mars rover with a mast camera and solar panels", r: "ride", g: { w: 760, h: 520, seat: 230 },
    b: (t) => <g>{rep([-260, 0, 260], (x, i) => <g transform={`rotate(${(t * 60) % 360} ${x} -70)`}>{C(x, -70, 70, DARK)}{C(x, -70, 30, METAL, 5)}{Ln(`M ${x - 60} -70 L ${x + 60} -70 M ${x} -130 L ${x} -10`, 5, METAL_D)}</g>)}
      {R(-330, -260, 660, 120, HULL, 20)}{R(-380, -300, 260, 40, "#2E4E8E", 4, 5)}{rep(range(4), (i) => Ln(`M ${-370 + i * 62} -300 L ${-370 + i * 62} -260`, 3, "#8FB4F0"))}
      {Rod(220, -260, 220, -470, METAL_D, 12)}{R(180, -520, 100, 60, HULL_D, 10)}{C(250, -490, 18, "#1E2A44", 4)}{C(-100, -230, 10, blink(t, 1, RED, "#5A1A1A"), 3)}</g> },
  "planted-space-flag": { d: "a flag planted on the Moon / another planet, stiff as if in a vacuum, with boot prints", r: "noblock", g: { w: 420, h: 820 },
    b: () => <g>{rep(range(5), (i) => <ellipse cx={-160 + i * 70} cy={-6 - (i % 2) * 10} rx={20} ry={8} fill={MOON_D} />)}{Rod(-120, 0, -120, -800, METAL, 10)}
      {Rod(-120, -790, 200, -790, METAL, 6)}{R(-120, -790, 320, 200, "#2E5EAA", 0, 6)}{rep(range(3), (i) => R(-120, -790 + i * 66, 320, 33, i % 2 ? "#2E5EAA" : WHITE, 0, 3))}
      {R(-120, -790, 130, 100, "#C8352E", 0, 5)}{Spark(-55, -740, 0.9, YELLOW)}</g> },
  "impact-crater": { d: "big round impact crater dug into the grey ground, with scattered moon rocks", r: "noblock", g: { w: 1000, h: 220 },
    b: () => <g><ellipse cx={0} cy={-60} rx={480} ry={90} fill={MOONG} stroke={INK} strokeWidth={7} /><ellipse cx={0} cy={-50} rx={360} ry={60} fill={MOON_D} stroke={INK} strokeWidth={5} />
      <path d="M -360 -50 Q 0 -10 360 -50" fill="none" stroke={dk(MOON_D, 0.3)} strokeWidth={8} />{rep([[-440, -20, 40], [430, -30, 50], [-300, -150, 24], [260, -160, 30]] as const, ([x, y, r]) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.65} fill={MOONG} stroke={INK} strokeWidth={5} />)}</g> },
  "glowing-alien-crystals": { d: "cluster of tall glowing crystals growing out of the ground on an alien planet", r: "noblock", g: { w: 620, h: 760 },
    b: (t) => <g>{Glow(0, -300, 300, CRYST, 0.45 + 0.15 * Math.sin(t * 3))}{Shard(-170, 420, 110, -60, ALIEN_L)}{Shard(150, 500, 120, 50, ALIEN_L)}{Shard(0, 740, 150, 10, CRYST)}{Shard(-60, 300, 90, -20, CRYST)}{Shard(230, 260, 80, 30, CRYST)}
      {Spark(-200, -520, 0.8)}{Spark(200, -620, 0.6)}</g> },
  "alien-plant": { d: "strange alien plant: a curly purple stalk with glowing bulbs and tentacle leaves", r: "noblock", g: { w: 520, h: 820 },
    b: (t) => { const sw = 10 * Math.sin(t * 1.6); return <g>
      {rep([-1, 1], (k) => P(`M 0 -40 Q ${k * 200} -120 ${k * 230} -320 Q ${k * 170} -200 ${k * 30} -60 Z`, "#4FB89A", 6))}
      <path d={`M 0 0 Q ${-60 + sw} -300 ${30 + sw} -520 Q ${100 + sw} -680 ${sw} -760`} fill="none" stroke={INK} strokeWidth={46} strokeLinecap="round" />
      <path d={`M 0 0 Q ${-60 + sw} -300 ${30 + sw} -520 Q ${100 + sw} -680 ${sw} -760`} fill="none" stroke={ALIEN} strokeWidth={32} strokeLinecap="round" />
      {rep([[sw, -770, 50], [70 + sw, -540, 34], [-40 + sw, -360, 28]] as const, ([x, y, r], i) => <g>{Glow(x, y, r * 2.2, "#FFE36A", 0.5 + 0.3 * Math.sin(t * 3 + i))}{C(x, y, r, "#FFE36A", 6)}{C(x - r * 0.3, y - r * 0.3, r * 0.3, "#FFFFFF", 0)}</g>)}</g>; } },
  "alien-mushroom-tree": { d: "giant glowing alien mushroom tree with a spotted cap", r: "noblock", g: { w: 820, h: 1100 },
    b: (t) => <g>{P("M -70 0 Q -50 -500 -40 -700 L 40 -700 Q 50 -500 70 0 Z", "#E8D8F8")}{rep(range(4), (i) => Ln(`M ${-30 + i * 20} -100 Q ${-20 + i * 18} -400 ${-20 + i * 14} -690`, 3, ALIEN_L))}
      {Glow(0, -800, 420, ALIEN_L, 0.35 + 0.1 * Math.sin(t * 2))}{P("M -400 -700 Q -380 -1080 0 -1100 Q 380 -1080 400 -700 Q 0 -640 -400 -700 Z", ALIEN)}
      {rep([[-220, -830, 50], [60, -960, 64], [240, -800, 40], [-60, -770, 34]] as const, ([x, y, r]) => C(x, y, r, ALIEN_L, 5))}</g> },
  "landed-starship": { d: "sleek starship landed on its legs with a ramp down and glowing engines", r: "blocking", g: { w: 1300, h: 760 },
    b: (t) => <g>{rep([-420, 0, 420], (x) => <g>{Rod(x, -180, x + (x ? Math.sign(x) * 60 : 0), -10, METAL_D, 20)}{R(x + (x ? Math.sign(x) * 60 : 0) - 50, -24, 100, 24, METAL, 6, 5)}</g>)}
      {P("M -620 -280 Q -500 -520 -80 -560 Q 400 -560 640 -330 Q 520 -200 -500 -190 Z", HULL)}{P("M -80 -560 Q 200 -700 400 -470 Q 200 -440 -80 -480 Z", "#9ED0EC")}
      {Glint(120, -560)}{rep(range(5), (i) => C(-380 + i * 110, -320, 22, "#1E2A44", 5))}{P("M -640 -300 L -720 -360 L -720 -200 L -620 -230 Z", HULL_D)}
      {Glow(-730, -280, 90, "#7FD8FF", 0.6 + 0.3 * Math.sin(t * 8))}{P("M 80 -200 L 260 -200 L 380 0 L 200 0 Z", HULL_D)}{rep(range(4), (i) => Ln(`M ${120 + i * 50} -160 L ${160 + i * 55} -40`, 3))}</g> },
  "planet-in-sky": { d: "a huge planet hanging low in the sky (Earth seen from the Moon, or another world)", r: "noblock", g: { w: 1000, h: 1400 },
    b: (t, v) => { const red = v !== undefined && v % 5 === 4, c = red ? "#D88A4A" : "#4F8FD0", land = red ? "#B86A3A" : "#5FA34A"; /* mostly the Earth */ return <g transform="translate(0 -900)">
      {Glow(0, 0, 560, lt(c, 0.4), 0.35)}{C(0, 0, 420, c, 8)}<path d="M -260 -180 q 120 -80 200 20 q 80 40 30 140 q -120 60 -200 -40 Z" fill={land} stroke={INK} strokeWidth={5} />
      <path d="M 100 120 q 140 -40 200 60 q -60 100 -180 60 Z" fill={land} stroke={INK} strokeWidth={5} />
      <path d={`M -380 ${-60 + 4 * Math.sin(t)} Q 0 -120 380 -40`} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={22} strokeLinecap="round" />
      <path d="M 40 -400 A 420 420 0 0 1 400 120 A 380 380 0 0 0 40 -400 Z" fill="#000000" opacity={0.18} /></g>; } },
  "ringed-planet": { d: "ringed planet (like Saturn) with a tilted ring, floating in the sky", r: "noblock", g: { w: 1000, h: 1200 },
    b: () => <g transform="translate(0 -800) rotate(-14)"><ellipse rx={470} ry={110} fill="none" stroke={INK} strokeWidth={44} /><ellipse rx={470} ry={110} fill="none" stroke="#E8C98A" strokeWidth={30} />
      {C(0, 0, 260, "#E0A86A", 8)}{rep([-120, -40, 50, 130], (y, i) => <path d={`M ${-Math.sqrt(260 * 260 - y * y)} ${y} Q 0 ${y + 18} ${Math.sqrt(260 * 260 - y * y)} ${y}`} fill="none" stroke={i % 2 ? "#C8823A" : "#F0C890"} strokeWidth={22} />)}
      <path d="M -470 0 A 470 110 0 0 0 470 0" fill="none" stroke={INK} strokeWidth={44} /><path d="M -470 0 A 470 110 0 0 0 470 0" fill="none" stroke="#E8C98A" strokeWidth={30} /></g> },
  "starfield-backdrop": { d: "deep space backdrop: black-blue sky full of stars, a nebula and a shooting star", r: "noblock", g: { w: 1600, h: 1400 },
    b: (t) => <g>{R(-800, -1400, 1600, 1400, "#121A34", 0, 0)}<ellipse cx={-250} cy={-900} rx={500} ry={220} fill="#7A4E8C" opacity={0.35} transform="rotate(-20 -250 -900)" />
      <ellipse cx={300} cy={-600} rx={380} ry={160} fill="#3E7AB8" opacity={0.3} transform="rotate(15 300 -600)" />{Stars(-800, -1400, 1600, 1400, 90, t, 7)}
      {Spark(-500, -1150, 1)}{Spark(420, -1250, 0.8)}{Spark(560, -420, 0.7)}<path d={`M ${300 + ((t * 300) % 900) - 450} ${-1200 + ((t * 120) % 360)} l -160 -50`} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.8} /></g> },
  // ── the future city ───────────────────────────────────────────────────────────────────────────────────────────────
  "futuristic-glass-tower": { d: "futuristic glass skyscraper with neon stripes and a sky bridge (future city)", r: "noblock blocking", g: { w: 700, h: 1600 },
    b: (t) => <g>{P("M -260 0 L -200 -1500 L 0 -1600 L 200 -1500 L 260 0 Z", "#5FA8D0")}{rep(range(14), (i) => Ln(`M ${-250 + i * 2} ${-100 - i * 100} L ${250 - i * 2} ${-100 - i * 100}`, 3, "#2E6E96"))}
      {rep([-120, 0, 120], (x) => Ln(`M ${x} 0 L ${x * 0.8} -1540`, 3, "#2E6E96"))}{rep(range(5), (i) => <rect x={-240 + i * 4} y={-1300 + i * 260} width={480 - i * 8} height={14} fill={i % 2 ? "#FF5FA8" : NEON} opacity={0.6 + 0.4 * Math.sin(t * 3 + i)} />)}
      <path d="M -150 -1100 Q -100 -1400 -20 -1560" stroke="#FFFFFF" strokeOpacity={0.45} strokeWidth={16} fill="none" strokeLinecap="round" />{Rod(0, -1600, 0, -1760, METAL_D, 10)}{C(0, -1770, 14, blink(t, 0, RED, "#5A1A1A"), 4)}</g> },
  "hover-car": { d: "flying hover car floating above the street with glowing thrusters (future city)", r: "ride", g: { w: 800, h: 560, seat: 300 },
    b: (t) => { const y = 14 * Math.sin(t * 2.2); return <g transform={`translate(0 ${-120 + y})`}>{rep([-240, 240], (x) => <g>{Glow(x, -40, 90, "#7FD8FF", 0.6)}<ellipse cx={x} cy={-50} rx={90} ry={24} fill="#7FD8FF" stroke={INK} strokeWidth={5} /></g>)}
      {P("M -400 -90 Q -380 -230 -150 -250 L 200 -250 Q 380 -220 400 -100 Q 380 -60 -380 -60 Z", "#E8505A")}{P("M -150 -250 Q -60 -400 120 -390 Q 220 -350 230 -250 Z", "#9ED0EC")}
      {Glint(40, -360)}{Ln("M -380 -140 L 380 -140", 6, "#FFFFFF")}{C(360, -150, 18, YELLOW, 4)}</g>; } },
  "time-machine": { d: "steampunk time machine: a brass chair inside spinning rings with a glowing dial", r: "seat_front", g: { w: 760, h: 900, seat: 260 },
    b: (t) => <g>{P("M -260 0 L 260 0 L 200 -60 L -200 -60 Z", "#8A6A3A")}{R(-110, -260, 220, 200, "#B88A3A", 12)}{R(-120, -560, 240, 300, "#7A3A2E", 50)}
      <g transform={`rotate(${(t * 40) % 360} 0 -440)`}><ellipse cx={0} cy={-440} rx={340} ry={340} fill="none" stroke={INK} strokeWidth={26} /><ellipse cx={0} cy={-440} rx={340} ry={340} fill="none" stroke="#D9A93B" strokeWidth={14} />
        {rep(range(8), (i) => { const a = (i * Math.PI) / 4; return C(Math.cos(a) * 340, -440 + Math.sin(a) * 340, 14, "#F4D47A", 4); })}</g>
      <g transform={`rotate(${(-t * 60) % 360} 0 -440)`}><ellipse cx={0} cy={-440} rx={300} ry={120} fill="none" stroke="#D9A93B" strokeWidth={12} /></g>
      {C(230, -200, 60, "#F4E8C8")}<path d={`M 230 -200 L ${230 + 44 * Math.cos(t * 6)} ${-200 + 44 * Math.sin(t * 6)}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />{Glow(230, -200, 90, NEON, 0.35)}</g> },
  "patrol-robot": { d: "tall sleek patrol robot / android with a glowing visor (sci-fi)", r: "", g: { w: 340, h: 860 },
    b: (t) => <g>{R(-90, -360, 60, 360, HULL_D, 24)}{R(30, -360, 60, 360, HULL_D, 24)}{P("M -140 -660 L 140 -660 L 110 -360 L -110 -360 Z", WHITE)}{C(0, -540, 36, NEON, 5)}
      {Rod(-150, -640, -190, -380, HULL_D, 26)}{Rod(150, -640, 190, -380, HULL_D, 26)}{R(-100, -860, 200, 180, WHITE, 80)}
      <rect x={-80} y={-800} width={160} height={46} rx={23} fill={DARK} stroke={INK} strokeWidth={5} /><rect x={-60 + 40 * Math.sin(t * 2)} y={-790} width={60} height={26} rx={13} fill={RED} opacity={0.9} /></g> },
};

/** an outlined rod (mat.tsx Rod with this file's signature) */
function Rod(x0: number, y0: number, x1: number, y1: number, c: string, w = 16) {
  const d = `M ${x0} ${y0} L ${x1} ${y1}`;
  return <g><path d={d} stroke={INK} strokeWidth={w + 12} strokeLinecap="round" fill="none" /><path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" fill="none" /></g>;
}
