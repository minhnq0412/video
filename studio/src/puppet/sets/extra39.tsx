/** batch 39 (2026-12-14): stone age (cave painting wall, hide drying rack, bone pile, flint workbench, mammoth-bone hut,
 *  spit roast, lean-to, grinding stone) and the feudal court (rank stones, golden list board, ceremonial fans,
 *  throne hall columns). */
import React from "react";
import { C, E, GOLD, INK, RED, RED_D, type PropDef, range, rep, s } from "./kit";
import { Box, Glow, Rod, Shape, Stones, Tuft, dk, lt, pick } from "./mat";

const ROCK = ["#9A8F80", "#A89C88", "#8C8478"] as const;
const HIDE = ["#B07A48", "#9A6A3C", "#C49A64"] as const;
const BONE = "#EFE6D0", OCHRE = "#B5532E", CHAR = "#3A2A22", FLINT = "#6E6A66";
const POLE = "#7E5A3E";

/** a crooked branch pole, x0,y0 → x1,y1 */
const Branch = (x0: number, y0: number, x1: number, y1: number, w = 16) => Rod(x0, y0, x1, y1, POLE, w);
/** a dog-bone shape centred at x,y, length l, angle a (deg) */
const Bone = (x: number, y: number, l: number, a: number, k = 1) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${k})`}>
    <rect x={-l / 2} y={-9} width={l} height={18} fill={BONE} {...s} strokeWidth={5} />
    {rep([-1, 1], (sx) => <g>{C((sx * l) / 2, -11, 13, BONE, 5)}{C((sx * l) / 2, 11, 13, BONE, 5)}</g>)}
  </g>
);
const Flame = (x: number, y: number, t: number, k = 1) => {
  const f = 1 + 0.08 * Math.sin(t * 9 + x);
  return (
    <g transform={`translate(${x} ${y}) scale(${k} ${k * f})`}>
      <path d="M -50 0 Q -64 -70 -20 -120 Q -14 -70 0 -150 Q 30 -90 34 -110 Q 70 -50 50 0 Z" fill="#F08A2A" {...s} strokeWidth={5} />
      <path d="M -24 0 Q -30 -50 -4 -80 Q 6 -44 24 -60 Q 34 -24 24 0 Z" fill="#FFD43B" />
    </g>
  );
};

export const EXTRA39: Record<string, PropDef> = {
  "cave-painting-wall": { d: "stone-age cave wall with ochre paintings: hand prints, hunters with spears chasing a bison and a deer (tranh hang động)", r: "bg_furniture",
    g: { w: 900, h: 640 },
    b: (_t, v) => {
      const r = pick(v, ROCK);
      return (
        <g>
          {Shape("M -450 0 L -440 -420 Q -380 -620 -120 -630 Q 160 -650 380 -560 Q 460 -420 450 0 Z", r, { hi: "M -380 -460 Q -300 -580 -100 -590" })}
          {rep([[-330, -260], [180, -420], [300, -170]], ([x, y]) => <path d={`M ${x} ${y} q 40 -30 80 6`} fill="none" stroke={dk(r, 0.2)} strokeWidth={5} />)}
          {rep([[-340, -420], [-280, -460], [330, -380]], ([x, y]) => <g transform={`translate(${x} ${y})`} opacity={0.85}>
            <path d="M 0 0 l -6 -40 m 6 40 l 6 -46 m -6 46 l 18 -40 m -18 40 l 28 -26 m -28 26 l -22 -18" stroke={OCHRE} strokeWidth={10} strokeLinecap="round" />
            {C(0, 6, 18, OCHRE, 0)}</g>)}
          <g transform="translate(-40 -330)" opacity={0.9}>
            <path d="M -110 0 Q -100 -60 -20 -64 Q 60 -70 90 -30 L 112 -48 L 104 -14 Q 100 20 70 24 L 70 70 M 30 24 L 30 70 M -60 20 L -66 70 M -96 10 L -104 66" fill="none" stroke={CHAR} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
            <path d="M -110 0 Q -100 -60 -20 -64 Q 60 -70 90 -30 Q 100 20 -100 14 Z" fill={OCHRE} opacity={0.8} />
          </g>
          {rep([-250, -200], (x, i) => <g transform={`translate(${x} ${-290 + i * 10})`}>
            <path d="M 0 -50 L 0 10 M 0 10 L -14 50 M 0 10 L 14 50 M 0 -30 L 40 -50 M -30 -10 L 60 -80" stroke={CHAR} strokeWidth={8} strokeLinecap="round" fill="none" />{C(0, -64, 13, CHAR, 0)}</g>)}
          <g transform="translate(200 -260)"><path d="M -50 0 Q -40 -34 10 -36 Q 40 -40 50 -60 M 50 -60 l 10 -20 M 50 -60 l -6 -22 M -40 0 l -6 40 M 30 -4 l 4 40" fill="none" stroke={OCHRE} strokeWidth={9} strokeLinecap="round" /></g>
          {Stones(-450, -60, 900, 60, dk(r, 0.15), { row: 30, seed: v })}
        </g>
      );
    } },
  "hide-drying-rack": { d: "stone-age drying rack: crooked branch poles lashed with sinew, animal hides stretched on it to dry (giá phơi da thú)", r: "beside",
    g: { w: 560, h: 620 },
    b: (t, v) => {
      const h = pick(v, HIDE), sway = 3 * Math.sin(t * 1.1);
      return (
        <g>
          {Branch(-240, 0, -220, -600)}{Branch(240, 0, 226, -590)}{Branch(-260, -540, 262, -548, 14)}
          {rep([-1, 1], (k) => Shape(`M ${k * 30 - 130 * (k < 0 ? 1 : 0)} -530 L ${k * 30 + 130 * (k > 0 ? 1 : 0)} -530 Q ${k * 120} -300 ${k * 30 + (k > 0 ? 140 : -140) * 0.9} -180 Q ${k * 90 + sway} -150 ${k * 30} -200 Z`, k < 0 ? h : lt(h, 0.12)))}
          {rep([-180, -60, 60, 180], (x) => <path d={`M ${x} -548 l 0 24`} stroke="#5A3A22" strokeWidth={6} />)}
          {rep([-120, 110], (x) => <g opacity={0.6}>{E(x, -380, 16, 10, dk(h, 0.25), 0)}{E(x + 30, -300, 12, 8, dk(h, 0.25), 0)}</g>)}
          {Tuft(-240)}{Tuft(250, 0.8)}
        </g>
      );
    } },
  "bone-pile": { d: "a heap of big animal bones with a horned skull on top, left from the tribe's hunt (đống xương thú)", r: "noblock",
    g: { w: 420, h: 260 },
    b: (_t, v) => (
      <g>
        {Bone(-90, -30, 150, -8)}{Bone(80, -36, 170, 12)}{Bone(-10, -70, 160, 22)}{Bone(-110, -90, 110, -34)}{Bone(110, -100, 120, 40, 0.9)}
        <g transform={`translate(${pick(v, [-10, 20, 0])} -150)`}>
          {Shape("M -70 -10 Q -80 -80 0 -88 Q 80 -80 70 -10 L 40 40 L -40 40 Z", BONE)}
          {E(-30, -30, 18, 22, CHAR, 4)}{E(30, -30, 18, 22, CHAR, 4)}
          {rep([-1, 1], (k) => Shape(`M ${k * 60} -60 Q ${k * 150} -90 ${k * 130} -170 Q ${k * 110} -110 ${k * 54} -80 Z`, lt(BONE, 0.1)))}
        </g>
      </g>
    ) },
  "flint-workbench": { d: "a flat boulder used as a stone-age workbench, with flint cores, chipped stone blades, a half-made stone axe and a hammer stone (bàn ghè đá)", r: "table",
    g: { w: 520, h: 260, top: 210 },
    b: (_t, v) => {
      const r = pick(v, ROCK);
      return (
        <g>
          {Shape("M -250 0 Q -270 -160 -180 -200 Q 0 -230 190 -206 Q 270 -170 250 0 Z", r, { hi: "M -200 -180 Q 0 -212 170 -190" })}
          {rep([[-150, -214, 20], [-60, -222, -14], [60, -218, 30]], ([x, y, a]) => <path d="M -30 0 L 0 -16 L 34 -4 L 8 10 Z" transform={`translate(${x} ${y}) rotate(${a})`} fill={FLINT} {...s} strokeWidth={4} />)}
          {E(150, -236, 44, 30, dk(r, 0.2), 5)}
          <g transform="translate(-10 -250) rotate(-12)">{Rod(0, 0, 130, 0, "#8A5A32", 12)}{Shape("M -40 -34 L 10 -20 L 10 20 L -40 34 Q -60 0 -40 -34 Z", FLINT)}</g>
          {rep(range(6), (i) => <path d={`M ${-200 + i * 70} -6 l 8 -10 l 10 8 z`} fill={FLINT} />)}
        </g>
      );
    } },
  "mammoth-bone-hut": { d: "stone-age dome hut built of huge mammoth tusks and bones, covered with hides, a dark doorway and smoke (lều xương voi ma mút)", r: "bg_furniture",
    g: { w: 820, h: 640, cover: true },
    b: (t, v) => {
      const h = pick(v, HIDE);
      return (
        <g>
          <g opacity={0.5}>{rep(range(3), (i) => C(10 + 14 * Math.sin(t * 0.8 + i), -640 - i * 50 - ((t * 30) % 50), 26 + i * 8, "#C9C3BA", 0))}</g>
          {Shape("M -380 0 Q -400 -420 0 -560 Q 400 -420 380 0 Z", h, { hi: "M -300 -300 Q -240 -480 0 -520" })}
          {rep([-1, 1], (k) => <path d={`M ${k * 360} 0 Q ${k * 440} -360 ${k * 80} -600`} fill="none" stroke={INK} strokeWidth={42} strokeLinecap="round" />)}
          {rep([-1, 1], (k) => <path d={`M ${k * 360} 0 Q ${k * 440} -360 ${k * 80} -600`} fill="none" stroke={BONE} strokeWidth={28} strokeLinecap="round" />)}
          {rep(range(7), (i) => Bone(-300 + i * 100, -16, 90, i % 2 ? 6 : -6, 0.9))}
          {rep([-200, 0, 200], (x) => <path d={`M ${x} -100 Q ${x + 40} -300 ${x * 0.4} -470`} fill="none" stroke={dk(h, 0.3)} strokeWidth={6} strokeDasharray="20 14" />)}
          {Shape("M -90 0 L -90 -200 Q 0 -280 90 -200 L 90 0 Z", "#2A1E18")}
        </g>
      );
    } },
  "spit-roast-fire": { d: "a stone-age cooking fire: a hunk of meat roasting on a spit between two forked sticks over a ring of stones (nướng thịt trên lửa)", r: "beside",
    g: { w: 480, h: 420 },
    b: (t) => (
      <g>
        {Glow(0, -80, 240, "#FFB347", 0.6)}
        {Flame(0, -30, t, 1)}
        {Branch(-190, 0, -180, -300, 14)}{Branch(190, 0, 182, -300, 14)}
        {rep([-1, 1], (k) => <path d={`M ${k * 180} -300 l ${k * 26} -40 M ${k * 180} -300 l ${-k * 20} -40`} stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
        {Rod(-220, -312, 220, -312, "#6E4524", 10)}
        <g transform={`rotate(${(t * 40) % 360 > 180 ? 2 : -2} 0 -312)`}>{Shape("M -90 -312 Q -100 -380 -10 -384 Q 90 -380 92 -320 Q 80 -260 0 -262 Q -84 -262 -90 -312 Z", "#9A4A2A", { hi: "M -60 -360 Q 0 -376 50 -362" })}</g>
        {rep(range(9), (i) => { const a = (i / 9) * Math.PI; return E(Math.cos(a) * 150, -10 - Math.sin(a) * 14, 34, 22, pick(i, ROCK), 5); })}
      </g>
    ) },
  "lean-to-shelter": { d: "a stone-age lean-to: long branches propped against a fallen log, thatched with leaves and ferns (lều cành lá)", r: "bg_furniture",
    g: { w: 700, h: 420, cover: true },
    b: (_t, v) => (
      <g>
        {Box(-340, -90, 680, 90, "#7E5A3E", { rx: 40, grain: "h" })}
        {rep(range(9), (i) => Branch(-320 + i * 80, -10, -300 + i * 80 + 60, -400 + (i % 2) * 20, 12))}
        {rep(range(8), (i) => Shape(`M ${-330 + i * 84} -90 Q ${-290 + i * 84} -${330 + (i % 3) * 20} ${-230 + i * 84} -${300 + (i % 2) * 30} Q ${-250 + i * 84} -160 ${-250 + i * 84} -90 Z`, pick((v ?? 0) + i, ["#5FA34A", "#4F8F45", "#6EA850"])))}
        {Tuft(-360)}{Tuft(360, 0.9)}
      </g>
    ) },
  "grinding-stone": { d: "a stone-age grinding stone (quern): a hollowed slab with grain and a round hand stone to crush it (cối đá nghiền hạt)", r: "noblock",
    g: { w: 360, h: 160 },
    b: (_t, v) => {
      const r = pick(v, ROCK);
      return (
        <g>
          {Shape("M -170 0 Q -180 -100 -120 -120 L 120 -124 Q 180 -100 170 0 Z", r)}
          {E(0, -116, 110, 18, dk(r, 0.3), 5)}
          {rep(range(14), (i) => C(-80 + (i * 37) % 160, -118 + (i % 3) * 4, 5, "#E8C66A", 2))}
          {E(40, -146, 56, 30, lt(r, 0.15), 6)}
        </g>
      );
    } },
  "court-rank-stones": { d: "the palace courtyard rows of small stone rank markers (bia phẩm) where mandarins line up by rank before the throne hall", r: "noblock",
    g: { w: 900, h: 220 },
    b: () => (
      <g>
        {Box(-450, -30, 900, 30, "#C9C3B6", { flat: true })}
        {rep(range(5), (i) => <g>{rep([-1, 1], (k) => <g transform={`translate(${k * (90 + i * 80)} ${-30 - (4 - i) * 6})`}>
          {Shape("M -22 0 L -22 -110 Q 0 -134 22 -110 L 22 0 Z", "#B9B3A6", { hi: "M -14 -100 Q 0 -118 14 -100" })}
          {rep([-60, -80], (y) => <path d={`M -10 ${y} l 20 0`} stroke={dk("#B9B3A6", 0.4)} strokeWidth={4} />)}
        </g>)}</g>)}
      </g>
    ) },
  "golden-list-board": { d: "the golden exam-result board (bảng vàng) on a red lacquered frame with a tiled roof, names of successful candidates in rows", r: "beside",
    g: { w: 560, h: 760 },
    b: () => (
      <g>
        {rep([-1, 1], (k) => Rod(k * 240, 0, k * 240, -690, RED_D, 22))}
        {Box(-230, -620, 460, 440, "#F2C230", { rx: 6 })}
        <rect x={-210} y={-600} width={420} height={400} fill="none" stroke={RED} strokeWidth={8} />
        {rep(range(9), (i) => <g>{rep(range(6), (j) => <rect x={180 - i * 44} y={-570 + j * 56} width={16} height={36} rx={4} fill={CHAR} opacity={0.75} />)}</g>)}
        {Shape("M -300 -680 Q 0 -740 300 -680 L 270 -640 Q 0 -690 -270 -640 Z", "#3A4E5A")}
        {rep([-1, 1], (k) => Shape(`M ${k * 300} -680 q ${k * 30} -10 ${k * 40} -40 l ${-k * 6} 40 z`, "#3A4E5A"))}
        {C(0, -720, 16, GOLD, 5)}
      </g>
    ) },
  "ceremonial-fans": { d: "a pair of tall ceremonial court fans (quạt nghi trượng) on long red poles, standing either side of the throne", r: "noblock",
    g: { w: 520, h: 1000 },
    b: (t, v) => {
      const c = pick(v, ["#C8352E", "#F2C230"]);
      return (
        <g>
          {rep([-1, 1], (k) => <g transform={`rotate(${k * 1.5 * Math.sin(t * 0.7)} ${k * 200} 0)`}>
            {Rod(k * 200, 0, k * 200, -760, RED_D, 14)}
            {E(k * 200, -860, 110, 130, c, 7)}
            {E(k * 200, -860, 74, 92, k < 0 ? GOLD : lt(c, 0.3), 5)}
            {C(k * 200, -860, 26, RED, 5)}
            {rep(range(8), (i) => <path d={`M ${k * 200 - 90 + i * 26} -738 l 0 34`} stroke={GOLD} strokeWidth={8} strokeLinecap="round" />)}
          </g>)}
        </g>
      );
    } },
  "throne-hall-columns": { d: "the inside of a throne hall: rows of red lacquered columns with gold cloud bands, a gold-trimmed beam and hanging silk drapes", r: "bg_furniture",
    g: { w: 1100, h: 900, cover: true },
    b: () => (
      <g>
        {Box(-550, -880, 1100, 80, RED_D, { flat: true })}
        <rect x={-550} y={-820} width={1100} height={14} fill={GOLD} />
        {rep([-450, -150, 150, 450], (x) => <g>
          {Box(x - 40, -820, 80, 820, RED, { grain: "v" })}
          {rep([-700, -120], (y) => <g><rect x={x - 42} y={y} width={84} height={50} fill={GOLD} {...s} strokeWidth={5} />
            <path d={`M ${x - 26} ${y + 34} q 12 -24 26 -8 q 14 -18 26 8`} fill="none" stroke={RED_D} strokeWidth={5} /></g>)}
          {Box(x - 60, -40, 120, 40, "#B9B3A6", { rx: 6 })}
        </g>)}
        {rep([-300, 300], (x) => Shape(`M ${x - 100} -806 L ${x + 100} -806 Q ${x + 70} -700 ${x + 110} -560 Q ${x} -620 ${x - 110} -560 Q ${x - 70} -700 ${x - 100} -806 Z`, "#F2C230"))}
      </g>
    ) },
};
