/** batch 33 (2026-12-13): wild animals as set pieces for folk tales and nature scenes — a tiger crouching in tall grass,
 *  an elephant carrying a howdah, deer at a stream, monkeys on a branch, a black bear at a tree, a rooting wild boar,
 *  a displaying peacock, sarus cranes in a marsh, egrets in a paddy, a fox by a log, a rabbit family at a burrow, a wolf
 *  howling on a rock, owls in a hollow tree, an eagle on a crag, a python on a branch, a crocodile on a riverbank,
 *  turtles sunning on a log, frogs on lily pads, a squirrel on a stump, a hornbill on a branch. Gentle idle motion only. */
import React from "react";
import { INK, LEAF, LEAF_D, LEAF_L, STONE, STONE_D, STONE_L, WATER, WHITE, CREAM, GOLD, RED, RED_D, WOOD, WOOD_D, WOOD_L, YELLOW, PINK, type PropDef, rep, range, s } from "./kit";
import { Box, Glint, Rod, Shape, Tuft, dk, lt, pick } from "./mat";

const BARK = "#6A5040", GRASS = "#6E9A44", MUD = "#8A6A48", POND = "#5FA8C8";
/** outlined stroke: ink underneath, colour on top */
const Ln = (d: string, c: string, w = 8, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
const El = (cx: number, cy: number, rx: number, ry: number, c: string, sw = 6, rot = 0) => (
  <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={c} {...s} strokeWidth={sw} transform={rot ? `rotate(${rot} ${cx} ${cy})` : undefined} />
);
const Eye = (x: number, y: number, r = 7, c = INK) => <g><circle cx={x} cy={y} r={r} fill={c} /><circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.35} fill="#FFFFFF" /></g>;
/** an eye that blinks now and then */
const BEye = (t: number, x: number, y: number, r: number, ph = 0, iris = "") => {
  const open = (t * 0.9 + ph) % 3.2 > 0.14;
  return open ? <g>{iris && <circle cx={x} cy={y} r={r * 1.5} fill={iris} stroke={INK} strokeWidth={3} />}{Eye(x, y, r)}</g>
    : <path d={`M ${x - r * 1.4} ${y} Q ${x} ${y + r} ${x + r * 1.4} ${y}`} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />;
};
/** a grass blade from (x, 0), height h, tip leaning by lean */
const Blade = (x: number, h: number, lean: number, c = GRASS, w = 9) =>
  <path d={`M ${x - w} 0 Q ${x + lean * 0.3} ${-h * 0.6} ${x + lean} ${-h} Q ${x + lean * 0.3 + w * 0.3} ${-h * 0.55} ${x + w} 0 Z`} fill={c} stroke={INK} strokeWidth={4} strokeLinejoin="round" />;
const Reed = (x: number, h: number, lean: number, c = "#8A9A4A") => (
  <g>{Ln(`M ${x} 0 Q ${x + lean * 0.4} ${-h * 0.5} ${x + lean} ${-h}`, c, 6, 5)}
    <ellipse cx={x + lean} cy={-h + 22} rx={9} ry={26} fill="#7A5232" stroke={INK} strokeWidth={4} transform={`rotate(${lean * 0.2} ${x + lean} ${-h + 22})`} /></g>
);
/** flat water strip from x0 to x1 on the ground, depth d, with moving ripples */
const Pool = (t: number, x0: number, x1: number, d: number, c = POND) => {
  const w = x1 - x0;
  return (
    <g>
      <path d={`M ${x0} 0 Q ${x0 + 10} ${-d} ${x0 + w * 0.2} ${-d} L ${x1 - w * 0.2} ${-d} Q ${x1 - 10} ${-d} ${x1} 0 Z`} fill={c} {...s} strokeWidth={5} />
      {rep(range(4), (i) => {
        const p = ((t * 0.25 + i * 0.25) % 1), x = x0 + w * (0.15 + 0.7 * ((i * 0.37 + p * 0.2) % 1));
        return <path d={`M ${x - 30} ${-d * (0.3 + 0.15 * (i % 3))} l 60 0`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.7} />;
      })}
    </g>
  );
};
/** a branch (tapered, bark coloured) from (x0, y0) to (x1, y1) */
const Branch = (x0: number, y0: number, x1: number, y1: number, w0: number, w1: number, c = BARK) => {
  const L = Math.hypot(x1 - x0, y1 - y0) || 1, nx = -(y1 - y0) / L, ny = (x1 - x0) / L;
  const d = `M ${x0 + nx * w0} ${y0 + ny * w0} L ${x1 + nx * w1} ${y1 + ny * w1} Q ${x1 + (x1 - x0) / L * w1 * 1.4} ${y1 + (y1 - y0) / L * w1 * 1.4} ${x1 - nx * w1} ${y1 - ny * w1} L ${x0 - nx * w0} ${y0 - ny * w0} Z`;
  return Shape(d, c, { sw: 6 });
};
const LeafClump = (x: number, y: number, r: number, c = LEAF) => (
  <g>{rep([[-0.6, 0.2, 0.7], [0.6, 0.15, 0.75], [0, -0.35, 0.85], [0, 0.25, 0.8]] as const, ([dx, dy, k]) => <circle cx={x + dx * r} cy={y + dy * r} r={r * k} fill={c} {...s} strokeWidth={6} />)}
    <circle cx={x - r * 0.3} cy={y - r * 0.45} r={r * 0.25} fill={lt(c, 0.35)} /></g>
);
const breath = (t: number, k = 0.015, ph = 0) => 1 + Math.sin(t * 2 + ph) * k;

export const EXTRA33: Record<string, PropDef> = {
  "tiger-crouching-in-grass": { d: "a tiger crouching low in tall grass, tail tip twitching, eyes blinking (hổ rình trong cỏ)", r: "",
    g: { w: 780, h: 320 },
    b: (t, v) => {
      const fur = pick(v, ["#E8862E", "#D9772A", "#F0E6D2"]), sw = Math.sin(t * 2.4) * 30;
      const ink = fur === "#F0E6D2" ? "#3A3434" : INK;
      return (
        <g>
          <ellipse cx={0} cy={-6} rx={330} ry={16} fill="#000" opacity={0.15} />
          {Ln(`M -250 -120 Q -340 -150 -350 -80 Q -360 ${-20 + sw * 0.3} ${-330 + sw} ${-40 + sw * 0.6}`, fur, 22, 7)}
          <circle cx={-330 + sw} cy={-40 + sw * 0.6} r={14} fill={ink} />
          <g transform={`scale(1 ${breath(t, 0.012)})`}>
            {El(-185, -105, 100, 95, dk(fur, 0.08))}
            {El(-115, -16, 64, 18, CREAM)}
            {Shape("M -265 -120 Q -255 -225 -120 -222 Q 40 -212 160 -196 Q 210 -150 186 -86 Q 40 -50 -120 -44 Q -270 -48 -265 -120 Z", fur, { hi: "M -230 -170 Q -150 -215 -20 -208" })}
            <path d="M -170 -50 Q -40 -36 150 -80 Q 120 -60 -20 -42 Z" fill={CREAM} />
            {rep(range(7), (i) => <path d={`M ${-210 + i * 52} -218 q 14 36 -6 74 q 10 -36 -10 -72 Z`} fill={ink} stroke={ink} strokeWidth={8} strokeLinejoin="round" />)}
            {rep([-230, -170], (x) => <path d={`M ${x} -150 q 30 10 40 50`} fill="none" stroke={ink} strokeWidth={9} strokeLinecap="round" />)}
            {Ln("M 140 -120 L 236 -22", fur, 46, 7)}{Ln("M 100 -110 L 180 -22", dk(fur, 0.06), 42, 7)}
            {El(258, -16, 48, 18, CREAM)}{El(196, -16, 44, 16, CREAM)}
          </g>
          <g transform={`translate(255 -190) rotate(${Math.sin(t * 0.8) * 3})`}>
            {rep([-1, 1], (d) => <g><circle cx={d * 46 + 4} cy={-62} r={24} fill={fur} {...s} strokeWidth={6} /><circle cx={d * 46 + 4} cy={-60} r={11} fill={CREAM} /></g>)}
            <path d="M -70 10 Q -90 60 -40 70 L 50 70 Q 100 60 82 6 Z" fill={CREAM} {...s} strokeWidth={6} />
            {El(0, 0, 80, 74, fur)}
            {rep([-1, 1], (d) => <path d={`M ${d * 74} -10 l ${-d * 26} 8 M ${d * 76} 10 l ${-d * 24} 2`} stroke={ink} strokeWidth={7} strokeLinecap="round" />)}
            <path d="M -14 -70 q 14 22 28 0 M -8 -50 q 8 10 16 0" fill="none" stroke={ink} strokeWidth={7} strokeLinecap="round" />
            {El(28, 30, 46, 30, CREAM, 5)}
            <path d="M 46 10 L 66 10 L 56 24 Z" fill="#C86A6A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            {BEye(t, 0, -8, 7, 0, "#C8D84A")}{BEye(t, 48, -8, 7, 0, "#C8D84A")}
            <path d="M 56 26 q -6 14 -18 12 M 56 26 q 6 14 18 12" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        </g>
      );
    },
    f: (t) => <g>{rep(range(16), (i) => { const x = -360 + i * 48, h = 120 + ((i * 53) % 90), sw = Math.sin(t * 1.6 + i * 0.7) * 12; return Blade(x, h, (i % 2 ? 18 : -14) + sw, i % 3 ? GRASS : "#8AAE54"); })}</g>,
  },
  "elephant-with-howdah": { d: "a big elephant with a red saddle cloth and a canopied howdah on its back, ear flapping, trunk swinging (voi mang bành)", r: "",
    g: { w: 1040, h: 1320 },
    b: (t, v) => {
      const G = "#9A9AA4", cloth = pick(v, [RED, "#2E6A8E", "#6A3A8A"]), ear = Math.sin(t * 1.3) * 0.08, tr = Math.sin(t * 1.1) * 24;
      return (
        <g>
          <ellipse cx={0} cy={-8} rx={470} ry={22} fill="#000" opacity={0.15} />
          {Ln(`M -420 -650 Q -450 -540 ${-440 + tr * 0.5} -440`, G, 12, 6)}
          {rep([-280, 160], (x) => Box(x - 60, -460, 120, 460, dk(G, 0.18), { rx: 40, flat: true }))}
          {El(-40, -640, 400, 250, G, 7)}
          <path d="M -380 -560 Q -200 -440 280 -520" fill="none" stroke={dk(G, 0.2)} strokeWidth={6} strokeLinecap="round" opacity={0.7} />
          {rep([-340, 220], (x) => <g>{Box(x - 64, -470, 128, 470, G, { rx: 40, flat: true })}{rep([-34, 0, 34], (d) => <ellipse cx={x + d} cy={-14} rx={14} ry={10} fill={CREAM} stroke={INK} strokeWidth={3} />)}</g>)}
          {Shape("M -330 -840 Q -60 -900 200 -830 L 220 -560 Q -50 -520 -310 -570 Z", cloth, { shade: "M -310 -620 Q -50 -580 215 -610 L 220 -560 Q -50 -520 -310 -570 Z" })}
          <path d="M -310 -570 Q -50 -520 220 -560" fill="none" stroke={GOLD} strokeWidth={12} strokeLinecap="round" />
          {rep(range(14), (i) => <path d={`M ${-300 + i * 37} ${-560 + Math.abs(i - 7) * -2} l 0 26`} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />)}
          {rep(range(3), (i) => <circle cx={-200 + i * 150} cy={-700} r={20} fill={GOLD} stroke={INK} strokeWidth={4} />)}
          {Box(-250, -1010, 400, 170, WOOD, { rx: 10, grain: "h" })}
          <path d="M -250 -930 L 150 -930" stroke={GOLD} strokeWidth={10} />
          {rep([-230, -50, 130], (x) => Rod(x, -1010, x, -1170, GOLD, 12))}
          {Shape("M -290 -1160 Q -50 -1340 190 -1160 Q -50 -1190 -290 -1160 Z", cloth, { hi: "M -210 -1190 Q -100 -1270 0 -1260" })}
          {rep(range(9), (i) => <path d={`M ${-280 + i * 58} -1162 l 0 22`} stroke={GOLD} strokeWidth={6} strokeLinecap="round" />)}
          <path d="M -50 -1262 l 0 -40" stroke={INK} strokeWidth={14} strokeLinecap="round" /><circle cx={-50} cy={-1305} r={14} fill={GOLD} stroke={INK} strokeWidth={4} />
          {El(340, -760, 150, 170, G, 7)}
          {Ln(`M 430 -700 Q 500 -480 ${460 + tr * 0.3} -280 Q ${440 + tr} -170 ${490 + tr} ${-150 + Math.abs(tr) * 0.3}`, G, 64, 8)}
          {rep(range(6), (i) => <path d={`M ${458 + i * 2} ${-620 + i * 70} l 28 -6`} stroke={dk(G, 0.3)} strokeWidth={4} strokeLinecap="round" />)}
          {Shape("M 400 -640 Q 460 -560 520 -580 Q 470 -600 430 -660 Z", CREAM, { sw: 5 })}
          <g transform={`translate(280 -760) scale(${1 - ear} 1)`}>{Shape("M 20 -110 Q -150 -150 -170 -10 Q -170 140 -30 170 Q 10 90 20 -110 Z", dk(G, 0.08), { hi: "M -130 -80 Q -150 0 -120 80" })}</g>
          {Eye(400, -790, 9)}
          <path d="M 380 -812 q 16 -10 30 0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
        </g>
      );
    },
  },
  "deer-pair-at-stream": { d: "a stag watching while a doe drinks from a little stream between pebbles and grass (đôi nai bên suối)", r: "",
    g: { w: 940, h: 620 },
    b: (t, v) => {
      const fur = pick(v, ["#B9783F", "#A8693A", "#C48A52"]), look = Math.sin(t * 0.7) * 6, sip = Math.sin(t * 1.6) * 6;
      const legs = (dx: number, c: string) => rep([-100, -66, 84, 116], (x, i) => Ln(`M ${x + dx} -280 L ${x + dx + (i % 2 ? 6 : -4)} 0`, i < 2 ? c : dk(c, 0.1), 16, 6));
      return (
        <g>
          {Pool(t, -140, 470, 46)}
          {rep([-120, 60, 300, 440], (x, i) => <ellipse cx={x} cy={-12} rx={26 + i * 4} ry={14} fill={STONE} stroke={INK} strokeWidth={4} />)}
          <g transform="translate(-230 0)">
            {legs(0, fur)}
            {El(0, -320, 160, 76, fur)}
            <path d="M -100 -270 Q 0 -250 110 -270" fill="none" stroke={lt(fur, 0.5)} strokeWidth={14} strokeLinecap="round" />
            {El(-158, -340, 16, 24, WHITE, 4)}
            <g transform={`rotate(${look} 110 -350)`}>
              {Shape("M 90 -360 Q 110 -440 140 -500 L 196 -480 Q 160 -420 150 -330 Z", fur, { sw: 6 })}
              <path d="M 150 -470 l 10 -60 l -24 -30 M 160 -530 l 30 -30 l 0 -40 M 190 -560 l 24 -14 M 180 -470 l 34 -60 l 40 -20 M 214 -530 l 0 -44 M 230 -540 l 30 6" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
              <path d="M 150 -470 l 10 -60 l -24 -30 M 160 -530 l 30 -30 l 0 -40 M 190 -560 l 24 -14 M 180 -470 l 34 -60 l 40 -20 M 214 -530 l 0 -44 M 230 -540 l 30 6" fill="none" stroke={CREAM} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              {El(132, -480, 30, 14, fur, 5, -30)}{El(212, -486, 30, 14, fur, 5, 20)}
              {El(196, -462, 58, 32, fur, 6, 20)}
              <circle cx={244} cy={-440} r={9} fill={INK} />
              {Eye(186, -470, 6)}
            </g>
          </g>
          <g transform="translate(170 30) scale(0.9)">
            {legs(0, lt(fur, 0.08))}
            {El(0, -320, 150, 72, lt(fur, 0.08))}
            {rep([[-60, -340], [-20, -355], [20, -345], [-40, -310], [10, -318], [55, -335]] as const, ([x, y]) => <circle cx={x} cy={y} r={7} fill={CREAM} />)}
            {El(-150, -338, 15, 22, WHITE, 4)}
            <g transform={`translate(0 ${sip})`}>
              {Shape("M 100 -350 Q 180 -250 210 -110 L 256 -120 Q 220 -260 140 -300 Z", lt(fur, 0.08), { sw: 6 })}
              {El(214, -126, 22, 12, lt(fur, 0.08), 5, 70)}{El(262, -132, 22, 12, lt(fur, 0.08), 5, 110)}
              {El(244, -86, 30, 52, lt(fur, 0.08), 6, -12)}
              <circle cx={254} cy={-40} r={8} fill={INK} />
              {Eye(236, -100, 6)}
            </g>
          </g>
          {rep([-440, -380, 420], (x) => Tuft(x, 1.4, GRASS))}
        </g>
      );
    },
  },
  "monkeys-on-a-branch": { d: "two monkeys sitting on a thick tree branch while a third hangs by its tail and swings (bầy khỉ trên cành)", r: "",
    g: { w: 760, h: 820 },
    b: (t, v) => {
      const fur = pick(v, ["#8A6A48", "#A88A5A", "#6A5A4A"]), face = "#E8C8A0", sw = Math.sin(t * 1.5) * 14;
      const Monk = (x: number, y: number, k: number, ph: number, flip = 1) => {
        const sc = Math.sin(t * 2 + ph) * 4;
        return (
          <g transform={`translate(${x} ${y}) scale(${flip * k} ${k})`}>
            {Ln(`M -20 -10 Q -40 60 ${-10 + sc * 3} 120 Q ${10 + sc * 3} 140 ${20 + sc * 3} 120`, fur, 10, 5)}
            {El(0, -50, 34, 48, fur)}
            {El(6, -38, 18, 26, face, 4)}
            {Ln("M 20 -60 Q 40 -40 30 -6", fur, 12, 5)}
            {Ln("M -10 -10 Q 10 10 30 0", fur, 14, 5)}
            <g transform={`rotate(${sc} 0 -96)`}>
              {rep([-1, 1], (d) => <g><circle cx={d * 30} cy={-110} r={11} fill={face} {...s} strokeWidth={4} /></g>)}
              {El(0, -112, 31, 30, fur)}
              {El(5, -104, 22, 20, face, 4)}
              {Eye(-3, -110, 4.5)}{Eye(14, -110, 4.5)}
              <path d="M 0 -94 q 6 5 12 0" fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" />
            </g>
          </g>
        );
      };
      return (
        <g>
          {Shape("M -330 0 Q -300 -300 -310 -560 Q -320 -700 -290 -820 L -200 -820 Q -230 -600 -220 -400 Q -210 -150 -180 0 Z", BARK, { hi: "M -295 -100 Q -280 -400 -290 -700" })}
          {Branch(-230, -520, 360, -560, 34, 14)}
          {Branch(100, -540, 240, -660, 14, 6)}
          {LeafClump(-250, -760, 70, LEAF_D)}{LeafClump(250, -660, 60, LEAF)}{LeafClump(350, -560, 44, LEAF_D)}
          {Monk(-90, -548, 1.4, 0)}{Monk(70, -552, 1.15, 1.7, -1)}
          <g transform={`rotate(${sw} 200 -548)`}>
            {Ln("M 200 -548 Q 230 -520 210 -490 Q 190 -470 210 -440", fur, 10, 5)}
            <g transform="translate(210 -440) rotate(180)">{Monk(0, -130, 1.1, 3)}</g>
          </g>
        </g>
      );
    },
  },
  "black-bear-scratching-tree": { d: "an Asian black bear standing up against a tree trunk, white chest crescent, rubbing and sniffing (gấu ngựa bên gốc cây)", r: "",
    g: { w: 700, h: 900 },
    b: (t) => {
      const B = "#2E2A2A", rub = Math.sin(t * 1.4) * 8;
      return (
        <g>
          {Shape("M 90 0 Q 110 -400 100 -900 L 260 -900 Q 250 -400 290 0 Z", BARK, { hi: "M 120 -80 Q 130 -400 122 -880" })}
          {rep([[150, -620], [200, -560], [170, -480]] as const, ([x, y]) => <path d={`M ${x} ${y} l 20 40 M ${x + 14} ${y - 4} l 20 40 M ${x + 28} ${y - 8} l 20 40`} stroke={dk(BARK, 0.4)} strokeWidth={4} strokeLinecap="round" />)}
          {Tuft(60, 1.4)}{Tuft(320, 1.2)}
          <g transform={`translate(${rub * 0.4} 0)`}>
            {El(-120, -24, 60, 22, B)}{El(10, -24, 60, 22, B)}
            {Ln("M -110 -150 L -120 -40", B, 60, 7)}{Ln("M 0 -150 L 10 -40", B, 60, 7)}
            <g transform={`scale(1 ${breath(t, 0.01)})`}>
              {El(-50, -300, 140, 210, B, 7)}
              <path d="M -110 -420 Q -50 -360 10 -420 Q -50 -380 -110 -420 Z" fill={WHITE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -150 -240 Q -100 -160 -40 -200" fill="none" stroke="#4A4444" strokeWidth={6} strokeLinecap="round" />
            </g>
            {Ln(`M 10 -440 Q 60 -520 ${100} ${-560 + rub}`, B, 50, 7)}
            {Ln(`M -10 -380 Q 50 -400 ${96} ${-430 - rub}`, B, 46, 7)}
            {rep([[100, -560 + rub], [96, -430 - rub]] as const, ([x, y]) => <path d={`M ${x - 10} ${y - 14} l 14 -6 M ${x - 6} ${y} l 16 0 M ${x - 10} ${y + 14} l 14 6`} stroke={CREAM} strokeWidth={4} strokeLinecap="round" />)}
            <g transform={`rotate(${Math.sin(t * 0.9) * 5} -40 -500)`}>
              {rep([-1, 1], (d) => <circle cx={-40 + d * 58} cy={-610} r={26} fill={B} {...s} strokeWidth={6} />)}
              {El(-40, -560, 78, 72, B)}
              {El(-10, -530, 42, 32, "#A8805A", 5)}
              <ellipse cx={4} cy={-548} rx={14} ry={10} fill={INK} />
              {Eye(-60, -575, 6)}{Eye(-14, -580, 6)}
            </g>
          </g>
        </g>
      );
    },
  },
  "wild-boar-rooting": { d: "a bristly wild boar with tusks rooting in the earth, striped piglets beside it (lợn rừng ủi đất)", r: "",
    g: { w: 720, h: 360 },
    b: (t, v) => {
      const F = "#5A4A40", root = Math.sin(t * 3) * 6, kids = pick(v, [2, 3, 1]);
      const Piglet = (x: number, ph: number) => (
        <g transform={`translate(${x} ${Math.abs(Math.sin(t * 4 + ph)) * -4})`}>
          {Ln("M -28 -70 L -30 0 M 26 -70 L 28 0", "#8A6A48", 8, 5)}
          {El(0, -76, 50, 30, "#A88458", 5)}
          {rep([-20, 0, 20], (d) => <path d={`M -40 ${-80 + d * 0.7} Q 0 ${-86 + d * 0.7} 40 ${-80 + d * 0.7}`} fill="none" stroke={CREAM} strokeWidth={5} strokeLinecap="round" />)}
          {El(52, -76, 20, 16, "#A88458", 5)}<ellipse cx={70} cy={-74} rx={6} ry={8} fill="#C88A7A" stroke={INK} strokeWidth={3} />
          {Eye(54, -82, 3.5)}
        </g>
      );
      return (
        <g>
          <ellipse cx={170} cy={-8} rx={110} ry={20} fill={MUD} {...s} strokeWidth={5} />
          {rep(range(4), (i) => <circle cx={110 + i * 40} cy={-24 - (i % 2) * 10 - Math.abs(root)} r={8} fill={dk(MUD, 0.1)} stroke={INK} strokeWidth={3} />)}
          {Ln("M -170 -100 Q -230 -120 -240 -80", F, 8, 5)}
          {rep([-130, -60, 60, 120], (x, i) => Ln(`M ${x} -120 L ${x + (i % 2 ? 6 : -4)} 0`, i % 2 ? dk(F, 0.1) : F, 22, 6))}
          {Shape("M -190 -150 Q -180 -260 -20 -270 Q 120 -270 170 -190 Q 180 -110 120 -90 Q -40 -80 -170 -100 Q -200 -120 -190 -150 Z", F, { hi: "M -150 -200 Q -60 -255 60 -255" })}
          {rep(range(10), (i) => <path d={`M ${-100 + i * 26} ${-262 + Math.abs(i - 5) * 3} l ${4} -26`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
          <g transform={`rotate(${root} 150 -190)`}>
            {Shape("M 120 -230 Q 200 -220 250 -110 L 270 -60 L 230 -50 Q 160 -100 110 -130 Z", F, { sw: 6 })}
            <ellipse cx={252} cy={-56} rx={20} ry={14} fill="#C89A8A" {...s} strokeWidth={5} />
            {Shape("M 226 -92 Q 262 -110 270 -140 Q 250 -110 222 -108 Z", CREAM, { sw: 4 })}
            <path d="M 140 -220 l -20 -40 l 30 20 Z" fill={F} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            {Eye(190, -170, 6)}
          </g>
          {rep(range(kids), (i) => Piglet(-300 + i * 120 + (i === 2 ? 480 : 0), i))}
        </g>
      );
    },
  },
  "peacock-displaying-tail": { d: "a peacock with its great tail fan spread, eye feathers shimmering as it turns (công xòe đuôi)", r: "",
    g: { w: 760, h: 700 },
    b: (t, v) => {
      const fan = 1 + Math.sin(t * 0.9) * 0.03, sh = Math.sin(t * 2.2) * 2, body = pick(v, ["#2A5AA8", "#2A8A9A", "#E8E8E8"]);
      const n = 15;
      return (
        <g>
          {Ln("M -16 -150 L -24 0 M 16 -150 L 22 0", "#9A8A7A", 8, 5)}
          <g transform={`translate(0 -260) scale(${fan}) rotate(${sh})`}>
            {rep(range(n), (i) => {
              const a = (-170 + (160 / (n - 1)) * i) * Math.PI / 180, x = Math.cos(a) * 340, y = Math.sin(a) * 340 * 0.95;
              return <path d={`M 0 0 L ${x * 0.4 - Math.sin(a) * 34} ${y * 0.4 + Math.cos(a) * 34} Q ${x * 1.08} ${y * 1.08} ${x * 0.4 + Math.sin(a) * 34} ${y * 0.4 - Math.cos(a) * 34} Z`} fill={body === "#E8E8E8" ? "#E8ECE4" : "#3E8A4A"} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
            })}
            {rep(range(n), (i) => {
              const a = (-170 + (160 / (n - 1)) * i) * Math.PI / 180, r = 290;
              const x = Math.cos(a) * r, y = Math.sin(a) * r * 0.95, x2 = Math.cos(a) * 190, y2 = Math.sin(a) * 190 * 0.95;
              return <g>
                {body !== "#E8E8E8" && <g><ellipse cx={x} cy={y} rx={26} ry={32} fill={GOLD} stroke={INK} strokeWidth={4} transform={`rotate(${a * 180 / Math.PI + 90} ${x} ${y})`} />
                  <ellipse cx={x} cy={y} rx={15} ry={19} fill="#2A8A9A" transform={`rotate(${a * 180 / Math.PI + 90} ${x} ${y})`} />
                  <circle cx={x} cy={y + 2} r={8} fill="#1A2A6A" /></g>}
                {i % 2 === 0 && body !== "#E8E8E8" && <g><ellipse cx={x2} cy={y2} rx={16} ry={20} fill={GOLD} stroke={INK} strokeWidth={3} /><circle cx={x2} cy={y2} r={8} fill="#1A2A6A" /></g>}
              </g>;
            })}
          </g>
          {El(0, -200, 70, 90, body)}
          {Shape(`M -20 -260 Q -30 -340 -6 -400 L 30 -400 Q 30 -330 30 -250 Z`, body, { sw: 6 })}
          {El(14, -410, 30, 28, body)}
          <path d="M 30 -410 L 66 -400 L 32 -392 Z" fill="#C8B89A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M 10 -440 q 0 -24 -10 -40 M 16 -440 q 2 -26 4 -44 M 22 -440 q 6 -24 16 -38" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          {rep([[0, -482], [20, -486], [38, -480]] as const, ([x, y]) => <circle cx={x} cy={y} r={7} fill={body} stroke={INK} strokeWidth={3} />)}
          <path d="M 14 -418 l 22 0" stroke={WHITE} strokeWidth={5} strokeLinecap="round" />
          {Eye(22, -414, 4.5)}
          {rep([-1, 1], (d) => Shape(`M ${d * 30} -240 Q ${d * 90} -200 ${d * 70} -140 Q ${d * 40} -170 ${d * 20} -220 Z`, "#C89A5A", { sw: 5 }))}
        </g>
      );
    },
  },
  "sarus-crane-pair-in-marsh": { d: "a pair of tall grey sarus cranes with red heads among marsh reeds, one bowing in a courtship dance (đôi sếu đầu đỏ ở đầm)", r: "",
    g: { w: 780, h: 640 },
    b: (t) => {
      const Crane = (x: number, flip: number, bow: number, ph: number) => (
        <g transform={`translate(${x} 0) scale(${flip} 1)`}>
          {Ln(`M -14 -260 L -20 0 M 14 -260 L ${24 + Math.sin(t + ph) * 4} 0`, "#C89A9A", 8, 5)}
          {El(0, -300, 100, 52, "#A8B0B8", 6, -8)}
          {Shape("M -90 -300 Q -150 -280 -170 -230 Q -120 -260 -60 -270 Z", "#6A7078", { sw: 5 })}
          <path d="M -60 -320 Q 0 -350 60 -320" fill="none" stroke="#D0D6DC" strokeWidth={6} strokeLinecap="round" />
          <g transform={`rotate(${bow} 80 -320)`}>
            {Ln("M 80 -320 Q 100 -420 96 -520", "#B0B8C0", 18, 6)}
            {El(104, -540, 26, 22, "#D84A4A", 5)}
            <circle cx={96} cy={-556} r={10} fill="#C8CCD0" stroke={INK} strokeWidth={3} />
            <path d="M 124 -546 L 184 -536 L 124 -530 Z" fill="#5A5A5A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            {Eye(112, -544, 4)}
          </g>
        </g>
      );
      return (
        <g>
          {Pool(t, -390, 390, 40, "#6AA0B0")}
          {rep(range(7), (i) => Reed(-380 + i * 22 + (i % 2) * 8, 300 + (i * 37) % 120, Math.sin(t * 1.2 + i) * 10 - 10))}
          {Crane(-120, 1, 0, 0)}
          {Crane(150, -1, 25 + Math.sin(t * 1.4) * 25, 2)}
          {rep(range(6), (i) => Reed(260 + i * 22, 220 + (i * 41) % 140, Math.sin(t * 1.2 + i * 2) * 10 + 8))}
        </g>
      );
    },
  },
  "egret-flock-in-paddy": { d: "white egrets wading in a flooded rice paddy among young rice tufts, heads dipping to feed (đàn cò trắng trên ruộng lúa)", r: "",
    g: { w: 960, h: 360 },
    b: (t, v) => {
      const Egret = (x: number, k: number, flip: number, ph: number) => {
        const dip = Math.max(0, Math.sin(t * 0.9 + ph)) * 70;
        return (
          <g transform={`translate(${x} 0) scale(${flip * k} ${k})`}>
            {Ln("M -6 -150 L -10 0 M 8 -150 L 14 0", "#3A3A3A", 6, 4)}
            {El(0, -180, 54, 32, WHITE, 5, -12)}
            <path d="M -50 -176 L -80 -160 L -44 -164 Z" fill={WHITE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <g transform={`rotate(${dip} 40 -196)`}>
              {Ln("M 40 -196 Q 30 -240 60 -280", WHITE, 12, 5)}
              {El(66, -288, 16, 13, WHITE, 4)}
              <path d="M 78 -292 L 130 -286 L 78 -280 Z" fill={YELLOW} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
              {Eye(70, -292, 3.5)}
            </g>
          </g>
        );
      };
      const n = pick(v, [5, 4, 6]);
      return (
        <g>
          {Pool(t, -480, 480, 40, "#8ABCC8")}
          {rep(range(n), (i) => Egret(-380 + i * (760 / (n - 1)), 0.8 + ((i * 7) % 3) * 0.12, i % 2 ? -1 : 1, i * 1.7))}
          {rep(range(12), (i) => <g>{rep([-1, 0, 1], (d) => Blade(-440 + i * 80 + d * 10, 70 + (i % 3) * 12, d * 22 + Math.sin(t * 1.3 + i) * 5, LEAF_L, 5))}</g>)}
        </g>
      );
    },
  },
  "red-fox-by-a-log": { d: "a red fox sitting beside a fallen mossy log, bushy tail curled, ears twitching (cáo bên khúc gỗ)", r: "",
    g: { w: 640, h: 360 },
    b: (t) => {
      const F = "#D8702A", tw = Math.sin(t * 3) > 0.85 ? -12 : 0;
      return (
        <g>
          {Shape("M -320 -10 Q -320 -110 -280 -120 L 60 -120 Q 90 -60 60 0 L -290 0 Q -320 0 -320 -10 Z", BARK, { hi: "M -270 -100 L 40 -104" })}
          <ellipse cx={62} cy={-60} rx={36} ry={60} fill={WOOD_L} {...s} strokeWidth={6} />
          <ellipse cx={62} cy={-60} rx={18} ry={32} fill="none" stroke={WOOD_D} strokeWidth={4} />
          {rep([-240, -120], (x) => <path d={`M ${x} -120 q 30 -24 70 0 Z`} fill="#6E8A4A" stroke={INK} strokeWidth={4} />)}
          <g transform="translate(200 0)">
            {Shape(`M -40 -20 Q -150 -10 -150 -80 Q -${140 + Math.sin(t) * 6} -140 -90 -120 Q -110 -70 -40 -60 Z`, F, { sw: 6 })}
            <path d="M -150 -80 Q -150 -110 -125 -128 Q -120 -96 -140 -70 Z" fill={WHITE} />
            {El(0, -110, 60, 100, F)}
            <path d="M 10 -190 Q 40 -120 20 -40 Q 0 -60 -10 -190 Z" fill={WHITE} />
            {Ln("M 26 -100 L 30 -10", F, 18, 6)}{Ln("M -16 -100 L -14 -10", dk(F, 0.08), 18, 6)}
            {El(32, -8, 20, 10, "#2A2020", 4)}{El(-12, -8, 20, 10, "#2A2020", 4)}
            <g transform={`rotate(${Math.sin(t * 0.7) * 5} 10 -200)`}>
              <path d={`M -36 -240 L -40 ${-310 + tw} L -4 -264 Z M 26 -250 L 44 -314 L 52 -252 Z`} fill={F} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              {El(10, -230, 48, 40, F)}
              <path d="M 30 -228 L 100 -210 Q 80 -190 40 -190 Q 10 -200 30 -228 Z" fill={WHITE} {...s} strokeWidth={5} />
              <circle cx={100} cy={-212} r={8} fill={INK} />
              {Eye(-2, -240, 5)}{Eye(36, -242, 5)}
            </g>
          </g>
        </g>
      );
    },
  },
  "rabbit-family-at-burrow": { d: "a mother rabbit and two kits by the round entrance of their burrow in a grassy mound, noses and ears twitching (gia đình thỏ bên hang)", r: "",
    g: { w: 640, h: 300 },
    b: (t, v) => {
      const F = pick(v, ["#B89A7A", "#9A8A7A", "#E8E2D8"]);
      const Rab = (x: number, k: number, flip: number, ph: number) => {
        const ear = Math.sin(t * 2 + ph) * 6, hop = Math.max(0, Math.sin(t * 1.6 + ph) - 0.8) * 60;
        return (
          <g transform={`translate(${x} ${-hop}) scale(${flip * k} ${k})`}>
            {El(-10, -60, 60, 56, F)}
            <circle cx={-68} cy={-70} r={16} fill={WHITE} {...s} strokeWidth={5} />
            {El(-20, -12, 40, 13, F, 5)}{El(40, -12, 20, 11, F, 5)}
            <g transform={`rotate(${ear} 40 -120)`}>{El(20, -176, 15, 44, F, 5, -14)}<ellipse cx={20} cy={-172} rx={6} ry={30} fill={PINK} opacity={0.8} transform="rotate(-14 20 -172)" /></g>
            <g transform={`rotate(${-ear} 50 -120)`}>{El(56, -170, 15, 44, F, 5, 12)}</g>
            {El(48, -110, 40, 36, F)}
            <circle cx={84} cy={-108} r={6} fill={PINK} stroke={INK} strokeWidth={3} />
            {Eye(58, -118, 5)}
          </g>
        );
      };
      return (
        <g>
          {Shape("M -320 0 Q -280 -200 -60 -210 Q 160 -200 200 0 Z", "#7AA04A", { hi: "M -240 -110 Q -170 -190 -60 -196" })}
          <path d="M -150 0 Q -150 -110 -70 -112 Q 10 -110 10 0 Z" fill="#3A2A20" {...s} strokeWidth={6} />
          {rep([-300, -200, 120, 190], (x) => Tuft(x, 1.2, LEAF_D))}
          {Rab(260, 1, -1, 0)}{Rab(-30, 0.55, 1, 1.3)}{Rab(110, 0.6, -1, 2.6)}
        </g>
      );
    },
  },
  "wolf-howling-on-rock": { d: "a grey wolf sitting on top of a big boulder with its head thrown back, howling (sói tru trên đá)", r: "",
    g: { w: 600, h: 820 },
    b: (t, v, night) => {
      const W = pick(v, ["#8A8E98", "#6A6E78", "#B8B4AA"]), how = Math.sin(t * 0.8) * 4;
      return (
        <g>
          {Shape("M -280 0 Q -300 -200 -200 -320 Q -60 -400 120 -370 Q 270 -310 280 -120 Q 280 -30 260 0 Z", STONE, { hi: "M -240 -160 Q -200 -300 -60 -370", shade: "M -270 -80 Q 0 -40 275 -90 L 260 0 L -280 0 Z" })}
          <path d="M -60 -240 l 40 60 l -10 60 M 120 -300 l -20 70" fill="none" stroke={STONE_D} strokeWidth={5} strokeLinecap="round" />
          <g transform="translate(0 -360)">
            {Ln("M -80 -20 Q -180 -30 -200 30", W, 26, 7)}
            {El(-20, -110, 80, 120, W)}
            {Ln("M 40 -120 L 50 -10", W, 26, 6)}{Ln("M 0 -120 L 10 -10", dk(W, 0.1), 26, 6)}
            {El(56, -6, 22, 10, W, 4)}{El(16, -6, 22, 10, W, 4)}
            <path d="M 30 -200 Q 60 -140 40 -60 Q 10 -100 10 -200 Z" fill={lt(W, 0.5)} />
            <g transform={`rotate(${how} 30 -220)`}>
              <path d="M -10 -270 L -20 -330 L 20 -290 Z" fill={W} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              {Shape("M -10 -200 Q -30 -280 20 -290 L 110 -380 Q 130 -360 120 -340 L 70 -260 Q 60 -200 20 -180 Z", W, { sw: 6 })}
              <path d="M 70 -300 L 124 -344 L 100 -296 Z" fill="#5A2A2A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <circle cx={118} cy={-372} r={8} fill={INK} />
              <path d="M 22 -276 q 12 -8 24 -2" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            </g>
            {night && rep(range(3), (i) => <path d={`M ${150 + i * 26} ${-420 - i * 30 - ((t * 30) % 30)} q 20 -10 40 0`} fill="none" stroke="#DDE4F4" strokeWidth={5} strokeLinecap="round" opacity={0.75} />)}
          </g>
        </g>
      );
    },
  },
  "owl-pair-in-hollow-tree": { d: "two owls peeping out of hollows in an old tree trunk, blinking and turning their heads (đôi cú trong hốc cây)", r: "",
    g: { w: 460, h: 960 },
    b: (t, v, night) => {
      const O = pick(v, ["#9A7A5A", "#B8A890", "#7A6A5A"]);
      const Owl = (x: number, y: number, k: number, ph: number) => (
        <g transform={`translate(${x} ${y}) scale(${k}) rotate(${Math.sin(t * 0.6 + ph) * 10})`}>
          <path d="M -40 -50 L -46 -84 L -18 -60 Z M 40 -50 L 46 -84 L 18 -60 Z" fill={O} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {El(0, -20, 52, 56, O)}
          {rep([-1, 1], (d) => <g><circle cx={d * 22} cy={-28} r={20} fill={CREAM} stroke={INK} strokeWidth={4} />
            {BEye(t, d * 22, -28, 8, ph, night ? "#FFC83A" : "#F0B030")}</g>)}
          <path d="M -6 -10 L 6 -10 L 0 6 Z" fill="#C89A3A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        </g>
      );
      return (
        <g>
          {Shape("M -190 0 Q -140 -60 -140 -300 Q -150 -700 -130 -960 L 150 -960 Q 140 -600 140 -300 Q 140 -60 200 0 Z", BARK, { hi: "M -120 -80 Q -110 -500 -110 -940" })}
          {Branch(120, -800, 230, -900, 22, 8)}
          {rep([[-90, -260], [60, -420], [-40, -840]] as const, ([x, y]) => <path d={`M ${x} ${y} q 20 -30 40 0 q -20 20 -40 0 Z`} fill="none" stroke={dk(BARK, 0.4)} strokeWidth={4} />)}
          {El(-10, -640, 70, 90, "#2A1E18", 6)}{El(30, -330, 56, 70, "#2A1E18", 6)}
          {Owl(-10, -600, 1, 0)}{Owl(30, -300, 0.8, 1.9)}
        </g>
      );
    },
  },
  "eagle-on-a-crag": { d: "an eagle perched on a jagged rock spire, wings half lifting as it watches over the valley (đại bàng trên vách đá)", r: "",
    g: { w: 560, h: 880 },
    b: (t) => {
      const E = "#5A4030", lift = Math.max(0, Math.sin(t * 0.8)) * 22;
      return (
        <g>
          {Shape("M -260 0 L -200 -200 L -150 -260 L -120 -420 L -60 -480 L -10 -600 L 60 -560 L 90 -420 L 150 -330 L 190 -180 L 260 0 Z", STONE_D, { hi: "M -170 -230 L -110 -430 L -20 -580", shade: "M 60 -560 L 90 -420 L 150 -330 L 190 -180 L 260 0 L 120 0 Z" })}
          <path d="M -90 -380 l 50 40 M 20 -300 l -30 80 M -150 -120 l 60 20" fill="none" stroke={dk(STONE_D, 0.3)} strokeWidth={5} strokeLinecap="round" />
          {rep([-200, 200], (x) => Tuft(x, 1.1, "#6A8A4A"))}
          <g transform="translate(20 -590)">
            <g transform={`rotate(${-lift} -30 -120)`}>{Shape("M -30 -150 Q -150 -170 -180 -60 Q -120 -90 -50 -60 Z", dk(E, 0.1), { sw: 6 })}</g>
            <g transform={`rotate(${lift} 30 -120)`}>{Shape("M 30 -150 Q 150 -170 180 -60 Q 120 -90 50 -60 Z", dk(E, 0.1), { sw: 6 })}</g>
            {Shape("M -30 -40 L -50 40 L 0 20 L 50 40 L 30 -40 Z", E, { sw: 5 })}
            {El(0, -100, 58, 86, E)}
            {Ln("M -20 -20 L -24 10 M 20 -20 L 24 10", YELLOW, 10, 5)}
            <g transform={`rotate(${Math.sin(t * 0.5) * 12} 0 -170)`}>
              {El(0, -200, 40, 40, WHITE)}
              <path d="M 30 -210 Q 64 -206 60 -180 L 44 -188 L 30 -186 Z" fill={YELLOW} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M 10 -216 l 26 -4" stroke={INK} strokeWidth={5} strokeLinecap="round" />
              {Eye(20, -206, 5)}
            </g>
          </g>
        </g>
      );
    },
  },
  "python-coiled-on-branch": { d: "a big patterned python coiled around a low tree branch, head raised and tongue flicking (trăn quấn cành cây)", r: "",
    g: { w: 760, h: 640 },
    b: (t, v) => {
      const P = pick(v, ["#A8A04A", "#8A7A4A", "#C8B87A"]), tg = (t * 1.3) % 2 < 0.3, hd = Math.sin(t * 0.9) * 10;
      return (
        <g>
          {Shape("M -340 0 Q -300 -250 -320 -640 L -200 -640 Q -200 -260 -180 0 Z", BARK, { hi: "M -300 -60 Q -280 -300 -300 -620" })}
          {Branch(-220, -420, 380, -470, 28, 12)}
          {LeafClump(-260, -600, 60, LEAF_D)}{LeafClump(360, -500, 40, LEAF)}
          {rep(range(4), (i) => {
            const x = -120 + i * 80;
            return <g>
              <ellipse cx={x} cy={-436} rx={44} ry={52} fill={P} {...s} strokeWidth={6} />
              {rep([-24, 0, 24], (d) => <circle cx={x - 6} cy={-436 + d} r={8} fill={dk(P, 0.4)} />)}
            </g>;
          })}
          {Ln("M -170 -420 Q -200 -340 -170 -300 Q -150 -280 -160 -250", P, 26, 7)}
          <g transform={`rotate(${hd} 180 -440)`}>
            {Ln("M 160 -440 Q 220 -470 240 -540 Q 250 -580 290 -580", P, 34, 7)}
            {El(310, -580, 40, 24, P, 6)}
            {tg && <path d="M 348 -578 l 28 0 l 10 -8 M 376 -578 l 10 8" fill="none" stroke={RED} strokeWidth={4} strokeLinecap="round" />}
            {Eye(316, -590, 5, "#3A2A10")}
          </g>
        </g>
      );
    },
  },
  "crocodile-on-riverbank": { d: "a long crocodile basking on a muddy riverbank with its jaws slowly opening (cá sấu phơi nắng bên bờ sông)", r: "",
    g: { w: 1060, h: 240 },
    b: (t) => {
      const C = "#5E7A3E", jaw = Math.max(0, Math.sin(t * 0.5)) * 20;
      return (
        <g>
          {Pool(t, 220, 530, 30, "#6A9AA0")}
          {Shape("M -530 0 Q -500 -50 -300 -54 L 280 -60 Q 330 -40 340 0 Z", MUD, { sw: 5 })}
          {Ln("M -470 -60 Q -400 -100 -300 -90", C, 30, 7)}
          {rep([-200, -50, 70, 200], (x, i) => Ln(`M ${x} -80 L ${x + (i < 2 ? -40 : 40)} -50`, dk(C, 0.08), 26, 6))}
          {Shape("M -320 -80 Q -300 -140 -100 -150 Q 120 -150 230 -110 Q 250 -80 230 -70 L -300 -70 Z", C, { hi: "M -260 -126 Q -100 -144 120 -138" })}
          {rep(range(10), (i) => <path d={`M ${-260 + i * 46} -146 l 10 -16 l 10 16`} fill={dk(C, 0.2)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
          <g transform={`rotate(${-jaw} 230 -100)`}>
            {Shape("M 210 -130 Q 280 -140 440 -110 Q 460 -100 440 -92 L 220 -96 Z", C, { sw: 6 })}
            {rep(range(6), (i) => <path d={`M ${260 + i * 30} -96 l 6 12 l 6 -12`} fill={WHITE} stroke={INK} strokeWidth={3} strokeLinejoin="round" />)}
            <circle cx={250} cy={-140} r={16} fill={C} {...s} strokeWidth={5} />
            {Eye(252, -142, 6, "#5A4A10")}
          </g>
          {Shape("M 220 -96 L 440 -90 Q 450 -80 430 -74 L 220 -70 Z", lt(C, 0.15), { sw: 6 })}
        </g>
      );
    },
  },
  "turtles-sunning-on-log": { d: "three pond turtles in a row sunning themselves on a half-sunk log, one stretching its neck (rùa phơi nắng trên khúc gỗ)", r: "",
    g: { w: 680, h: 260 },
    b: (t) => {
      const Tu = (x: number, y: number, k: number, ph: number, c: string) => {
        const nk = Math.max(0, Math.sin(t * 0.8 + ph)) * 14;
        return (
          <g transform={`translate(${x} ${y}) scale(${k})`}>
            {El(-30, -6, 16, 9, "#8A9A5A", 4)}{El(30, -6, 16, 9, "#8A9A5A", 4)}
            <g transform={`translate(${nk} ${-nk * 0.4})`}>{Ln("M 50 -24 L 70 -34", "#8A9A5A", 16, 6)}{El(80, -38, 18, 13, "#8A9A5A", 5)}{Eye(86, -42, 3.5)}</g>
            {Shape("M -64 -6 Q -60 -70 0 -72 Q 60 -70 64 -6 Z", c, { hi: "M -44 -36 Q -20 -60 10 -62" })}
            <path d="M -30 -10 L -20 -50 L 20 -50 L 30 -10 M -20 -50 L 0 -70 M 20 -50 L 0 -70" fill="none" stroke={dk(c, 0.35)} strokeWidth={4} />
            <path d="M -64 -6 L 64 -6" stroke={YELLOW} strokeWidth={5} strokeLinecap="round" />
          </g>
        );
      };
      return (
        <g>
          {Pool(t, -340, 340, 50)}
          {Shape("M -300 -30 Q -310 -100 -260 -110 L 220 -130 Q 260 -110 250 -60 L -280 -20 Z", BARK, { hi: "M -260 -96 L 200 -118" })}
          <ellipse cx={240} cy={-96} rx={22} ry={34} fill={WOOD_L} {...s} strokeWidth={5} transform="rotate(-6 240 -96)" />
          {Branch(-120, -112, -160, -200, 10, 4)}
          {Tu(-200, -110, 1, 0, "#4A5A3A")}{Tu(-40, -118, 0.85, 2, "#5A6A3A")}{Tu(110, -124, 0.7, 4, "#4A5A3A")}
        </g>
      );
    },
  },
  "frogs-on-lily-pads": { d: "frogs sitting on round lily pads in a pond with a pink lotus flower, throats puffing (ếch trên lá súng)", r: "noblock",
    g: { w: 640, h: 220 },
    b: (t, v) => {
      const Fr = (x: number, y: number, k: number, ph: number) => {
        const puff = Math.max(0, Math.sin(t * 3 + ph)) * 8;
        return (
          <g transform={`translate(${x} ${y}) scale(${k})`}>
            {El(-30, -10, 26, 12, "#5A9A3A", 4)}{El(30, -10, 26, 12, "#5A9A3A", 4)}
            <circle cx={0} cy={-36 + puff * 0.2} r={14 + puff} fill="#E8E0A0" stroke={INK} strokeWidth={4} />
            {El(0, -46, 44, 36, "#6AAA44")}
            {rep([-1, 1], (d) => <g><circle cx={d * 22} cy={-80} r={15} fill="#6AAA44" {...s} strokeWidth={5} />{BEye(t, d * 22, -82, 6, ph)}</g>)}
            <path d="M -20 -56 Q 0 -46 20 -56" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
          </g>
        );
      };
      const Pad = (x: number, y: number, r: number) => <path d={`M ${x} ${y} L ${x + r * 0.9} ${y - r * 0.2} A ${r} ${r * 0.4} 0 1 1 ${x + r * 0.9} ${y + r * 0.15} Z`} fill={pick(v, ["#5A9A3A", "#4A8A44", "#6AA040"])} {...s} strokeWidth={5} />;
      return (
        <g>
          {Pool(t, -320, 320, 70)}
          {Pad(-170, -40, 90)}{Pad(60, -36, 80)}{Pad(220, -22, 50)}
          <g transform={`translate(230 -40) rotate(${Math.sin(t) * 3})`}>
            {rep([-50, -20, 20, 50], (a) => <path d={`M 0 0 Q ${a * 0.8 - 12} -40 ${a * 0.9} -80 Q ${a * 0.8 + 12} -40 0 0 Z`} fill={PINK} stroke={INK} strokeWidth={4} strokeLinejoin="round" />)}
            <path d="M 0 0 Q -12 -50 0 -90 Q 12 -50 0 0 Z" fill={lt(PINK, 0.4)} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
          {Fr(-170, -40, 1, 0)}{Fr(60, -36, 0.8, 1.7)}
        </g>
      );
    },
  },
  "squirrel-on-tree-stump": { d: "a red squirrel sitting on a cut tree stump nibbling a nut, bushy tail flicking (sóc trên gốc cây)", r: "",
    g: { w: 420, h: 400 },
    b: (t, v) => {
      const S = pick(v, ["#C8702A", "#8A6A5A", "#A85A2A"]), nib = Math.sin(t * 8) * 2, fl = Math.sin(t * 1.5) * 8;
      return (
        <g>
          {Shape("M -170 0 Q -140 -40 -140 -190 L 140 -190 Q 140 -40 180 0 Z", BARK, { hi: "M -120 -30 L -120 -176" })}
          <ellipse cx={0} cy={-190} rx={140} ry={30} fill={WOOD_L} {...s} strokeWidth={6} />
          <ellipse cx={0} cy={-190} rx={80} ry={16} fill="none" stroke={WOOD_D} strokeWidth={3} /><ellipse cx={0} cy={-190} rx={30} ry={6} fill="none" stroke={WOOD_D} strokeWidth={3} />
          {Tuft(-180, 1)}{Tuft(190, 1.1)}
          <g transform="translate(10 -196)">
            <g transform={`rotate(${fl} -40 -20)`}>{Shape("M -30 -10 Q -130 -10 -110 -110 Q -100 -190 -30 -180 Q -80 -140 -60 -100 Q -40 -60 -10 -40 Z", S, { hi: "M -100 -100 Q -100 -160 -60 -174" })}</g>
            {El(10, -50, 40, 52, S)}
            <path d="M 26 -90 Q 44 -50 30 -14 Q 14 -50 14 -90 Z" fill={CREAM} />
            {El(30, -8, 20, 9, S, 4)}
            <g transform={`translate(0 ${nib})`}>
              <path d="M 6 -120 L 4 -150 L 22 -128 Z" fill={S} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              {El(26, -112, 30, 26, S)}
              {Eye(36, -118, 4.5)}<circle cx={54} cy={-106} r={4} fill={INK} />
            </g>
            {El(52, -84, 12, 14, WOOD, 4)}
            {Ln("M 26 -76 Q 40 -78 46 -86", S, 8, 4)}
          </g>
        </g>
      );
    },
  },
  "hornbill-on-a-branch": { d: "a great hornbill with a big yellow casque perched on a jungle branch, head bobbing (chim hồng hoàng trên cành)", r: "",
    g: { w: 640, h: 740 },
    b: (t) => {
      const bob = Math.sin(t * 1.2) * 6;
      return (
        <g>
          {Shape("M 220 0 Q 250 -300 230 -740 L 320 -740 Q 300 -300 320 0 Z", BARK, { hi: "M 240 -40 Q 255 -300 245 -720" })}
          {Branch(260, -430, -300, -470, 26, 10)}
          {LeafClump(-280, -500, 54, LEAF)}{LeafClump(270, -680, 60, LEAF_D)}
          <g transform="translate(-10 -450)">
            {Shape("M 40 -40 L 140 120 L 100 130 L 10 -20 Z", WHITE, { sw: 5 })}
            <path d="M 70 40 L 116 116" stroke={INK} strokeWidth={12} />
            {Ln("M -14 -10 L -16 16 M 14 -10 L 16 16", "#5A5A5A", 8, 4)}
            {El(0, -90, 66, 90, "#2A2A2A", 6, 15)}
            <path d="M -30 -40 Q 10 -20 50 -60" fill="none" stroke={WHITE} strokeWidth={14} strokeLinecap="round" />
            <g transform={`rotate(${bob} -20 -160)`}>
              {El(-30, -200, 44, 40, WHITE)}
              {Shape("M -60 -230 Q -100 -250 -160 -220 L -230 -170 Q -160 -190 -70 -190 Z", YELLOW, { sw: 5 })}
              {Shape("M -60 -232 Q -120 -270 -180 -236 Q -120 -240 -64 -220 Z", "#E8A02A", { sw: 5 })}
              <path d="M -66 -200 L -200 -180" stroke={INK} strokeWidth={4} strokeLinecap="round" />
              <circle cx={-40} cy={-210} r={10} fill="#C83A3A" stroke={INK} strokeWidth={3} />
              {Eye(-40, -210, 4)}
            </g>
          </g>
        </g>
      );
    },
  },
};
