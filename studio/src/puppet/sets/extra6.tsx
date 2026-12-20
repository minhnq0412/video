/** Sixth batch (2026-12-10): medieval Europe / gothic city / Greek & Norse myth, drawn with sets/mat.tsx materials.
 *  First needed by "Thằng gù nhà thờ Đức Bà" (pillory, bell, gargoyle, stained glass, gothic door…) and the US myth track. */
import React from "react";
import { C, CREAM, E, Flame, GOLD, INK, L, METAL, METAL_D, P, type PropDef, Steam, WOOD_D, WOOD_L, range, rep, s, thin } from "./kit";
import { Box, Candle, Glint, Glow, Rivet, Rod, Shape, Stitch, Stones, Tuft, Turned, dk, hash, lt, pick } from "./mat";

const WOODS = ["#8A5A32", "#9A6A3C", "#7E5A3E", "#A97B4A"] as const;
const IRON = "#3A3F47";
const STONE_C = ["#B9B3A6", "#A9A49A", "#C4B9A2"] as const;

export const EXTRA6: Record<string, PropDef> = {
  pillory: { d: "pillory: a low wooden platform with a post and a hinged board with holes; the punished person kneels with neck and wrists locked in the board (đài bêu)", r: "seat blocking",
    g: { w: 820, h: 640, seat: 70, spot: 0 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Box(-380, -70, 760, 70, dk(w, 0.12), { grain: "h" })}
          {Box(-392, -84, 784, 20, w, { rx: 4 })}
          {rep([-1, 1], (k) => Rod(k * 250, -84, k * 250, -330, w, 30))}
          {Rod(-270, -330, 270, -330, dk(w, 0.1), 26)}
          {Rod(0, -340, 0, -600, w, 32)}
          {Shape("M -64 -600 L 64 -600 L 0 -648 Z", dk(w, 0.15))}
          {Rivet(0, -330, 9)}
          {Tuft(-380)}{Tuft(390, 1.1)}
        </g>
      );
    },
    /** Board at a kneeling puppet's neck (~-105): head shows above it, wrists sit in the side holes. */
    f: (_t, v) => {
      const w = lt(pick(v, WOODS), 0.05);
      return (
        <g>
          {rep([-1, 1], (k) => Rod(k * 250, -134, k * 250, -84, dk(w, 0.05), 30))}
          {Box(-260, -134, 520, 62, w, { rx: 8, grain: "h" })}
          <path d="M -258 -100 L 258 -100" stroke={INK} strokeWidth={4} />
          <path d="M -36 -100 A 36 26 0 0 1 36 -100" fill={dk(w, 0.5)} stroke={INK} strokeWidth={5} />
          {rep([-1, 1], (k) => <ellipse cx={k * 140} cy={-100} rx={22} ry={18} fill={dk(w, 0.5)} stroke={INK} strokeWidth={5} />)}
          {rep([-1, 1], (k) => Rivet(k * 215, -118, 6))}
          {Box(196, -111, 26, 22, METAL_D, { rx: 4, sw: 4, flat: true })}
        </g>
      );
    } },
  "church-bell": { d: "big bronze bell hanging in a heavy oak frame with its rope (bell tower; ring it by pulling the rope)", r: "beside blocking",
    g: { w: 640, h: 900 },
    b: (t, v) => {
      const w = pick(v, WOODS), br = pick(v, ["#B98A3A", "#8E7A3A", "#A8803E"], 1), sw = 4 * Math.sin(t * 1.2);
      return (
        <g>
          {Rod(-280, 0, -250, -880, w, 30)}{Rod(280, 0, 250, -880, w, 30)}
          {Rod(-300, -860, 300, -860, dk(w, 0.1), 34)}
          {Rod(-270, -120, 270, -120, dk(w, 0.15), 18)}
          {rep([-1, 1], (k) => Rod(k * 270, -700, k * 160, -860, dk(w, 0.15), 14))}
          <g transform={`rotate(${sw} 0 -830)`}>
            {Rod(0, -840, 0, -760, IRON, 18)}
            {Shape("M -60 -760 Q -70 -790 0 -796 Q 70 -790 60 -760 Q 120 -720 130 -560 Q 140 -430 200 -380 L -200 -380 Q -140 -430 -130 -560 Q -120 -720 -60 -760 Z", br,
              { shade: "M 40 -770 Q 120 -720 130 -560 Q 140 -430 200 -380 L 90 -380 Q 100 -540 40 -770 Z", hi: "M -96 -700 Q -110 -560 -120 -460" })}
            <path d="M -200 -380 Q 0 -350 200 -380" fill="none" stroke={dk(br, 0.4)} strokeWidth={10} />
            {rep([-640, -470], (y) => <path d={`M ${-118 - (y + 640) * 0.25} ${y} Q 0 ${y + 16} ${118 + (y + 640) * 0.25} ${y}`} fill="none" stroke={lt(br, 0.35)} strokeWidth={6} />)}
            {C(0, -348, 30, dk(br, 0.3))}
            {Glint(-80, -620, 1.2)}
          </g>
          <path d={`M 150 -400 Q ${160 + sw * 4} -200 ${150 + sw * 6} -10`} stroke={INK} strokeWidth={18} fill="none" strokeLinecap="round" />
          <path d={`M 150 -400 Q ${160 + sw * 4} -200 ${150 + sw * 6} -10`} stroke="#C79A5A" strokeWidth={9} fill="none" strokeLinecap="round" />
        </g>
      );
    } },
  gargoyle: { d: "stone gargoyle / chimera crouching on a cathedral ledge, looking down", r: "",
    g: { w: 360, h: 560, seat: 300 },
    b: (_t, v) => {
      const c = pick(v, STONE_C), cd = dk(c, 0.2);
      return (
        <g>
          {Box(-170, -300, 340, 300, c)}
          {Stones(-170, -300, 340, 300, c, { row: 75, minW: 100, maxW: 150, seed: 11 })}
          {Box(-190, -320, 380, 30, lt(c, 0.08), { rx: 6 })}
          {Shape("M -110 -320 Q -130 -420 -60 -460 Q -40 -530 30 -520 Q 100 -510 110 -440 Q 160 -420 150 -360 Q 120 -320 60 -320 Z", c,
            { shade: "M 60 -500 Q 110 -480 110 -440 Q 160 -420 150 -360 Q 120 -320 60 -320 Q 90 -400 60 -500 Z", hi: "M -96 -340 Q -110 -420 -50 -450" })}
          {Shape("M 60 -460 Q 120 -470 170 -430 Q 190 -400 160 -392 Q 120 -410 80 -400 Z", lt(c, 0.04))}
          <path d="M 150 -404 L 160 -392 L 140 -394 Z" fill="#FFFFFF" {...s} strokeWidth={3} />
          {C(70, -470, 16, "#FFFFFF", 4)}<circle cx={76} cy={-470} r={7} fill={INK} />
          <path d="M 40 -500 L 30 -560 L 70 -510 M 0 -510 L -30 -560 L 20 -516" fill={c} {...s} strokeWidth={5} />
          {Shape("M -80 -420 Q -200 -480 -220 -400 Q -170 -430 -150 -380 Q -120 -400 -80 -380 Z", cd)}
          {rep([-60, 40], (x) => P(`M ${x} -330 l -10 14 l 16 -4 l 4 14 l 10 -24 Z`, c, 4))}
        </g>
      );
    } },
  "stained-glass-window": { d: "tall gothic stained-glass window high on a stone wall (light comes through in colours)", r: "noblock",
    g: { w: 420, h: 1100 },
    b: (t, v) => {
      const set = pick(v, [["#3D6B8F", "#C8352E", "#E6B24A", "#5FA34A"], ["#7A4E8C", "#2E7D6B", "#E8893A", "#3D6B8F"]] as const);
      const arch = "M -150 -300 L -150 -820 Q -150 -1000 0 -1060 Q 150 -1000 150 -820 L 150 -300 Z";
      return (
        <g>
          <path d="M -150 -300 L -360 0 L 360 0 L 150 -300 Z" fill={set[2]} opacity={0.06 + 0.02 * Math.sin(t)} />
          {Shape("M -190 -270 L -190 -830 Q -190 -1040 0 -1100 Q 190 -1040 190 -830 L 190 -270 Z", pick(v, STONE_C))}
          <path d={arch} fill="#2A2E35" {...s} />
          {rep(range(5), (r) => rep(range(3), (c) => { const x = -140 + c * 94, y = -810 + r * 102;
            return <rect x={x + 4} y={y} width={86} height={96} fill={set[(r * 3 + c + Math.floor(hash(v ?? 0, r) * 3)) % 4]} stroke={INK} strokeWidth={5} opacity={0.92} />; }))}
          <circle cx={0} cy={-900} r={70} fill={set[2]} {...s} strokeWidth={6} />
          {rep(range(8), (i) => { const a = (i * Math.PI) / 4; return <path d={`M 0 -900 L ${70 * Math.cos(a)} ${-900 + 70 * Math.sin(a)}`} stroke={INK} strokeWidth={5} />; })}
          <circle cx={0} cy={-900} r={22} fill={set[1]} {...s} strokeWidth={5} />
          <path d={arch} fill="none" {...s} strokeWidth={10} />
          {Rod(0, -820, 0, -310, IRON, 6)}
          {Box(-200, -300, 400, 34, lt(pick(v, STONE_C), 0.08), { rx: 4 })}
        </g>
      );
    } },
  "gothic-door": { d: "heavy arched gothic church door of dark oak with iron hinges, set in carved stone", r: "bg_furniture",
    g: { w: 520, h: 960 },
    b: (_t, v) => {
      const c = pick(v, STONE_C), w = pick(v, ["#5A3A22", "#6E4524", "#4A3A30"], 2);
      return (
        <g>
          {Shape("M -260 0 L -260 -640 Q -260 -900 0 -960 Q 260 -900 260 -640 L 260 0 Z", c)}
          {rep([-220, -180], (x, i) => <path d={`M ${x} 0 L ${x} -630 Q ${x} ${-860 + i * 40} 0 ${-920 + i * 40} Q ${-x} ${-860 + i * 40} ${-x} -630 L ${-x} 0`} fill="none" stroke={dk(c, 0.25)} strokeWidth={6} />)}
          {Shape("M -150 0 L -150 -600 Q -150 -800 0 -840 Q 150 -800 150 -600 L 150 0 Z", w)}
          {rep(range(5), (i) => L(`M ${-120 + i * 60} -10 L ${-120 + i * 60} ${i === 2 ? -830 : -790 + Math.abs(i - 2) * 30}`, 3, dk(w, 0.4)))}
          {L("M 0 0 L 0 -836", 6)}
          {rep([-660, -360, -100], (y) => rep([-1, 1], (k) => <g>{Rod(k * 140, y, k * 30, y, IRON, 14)}<path d={`M ${k * 30} ${y} l ${-k * 30} -16 l 0 32 Z`} fill={IRON} {...s} strokeWidth={4} />{Rivet(k * 110, y, 5)}{Rivet(k * 70, y, 5)}</g>))}
          {rep([-1, 1], (k) => <g><circle cx={k * 40} cy={-420} r={26} fill="none" stroke={INK} strokeWidth={14} /><circle cx={k * 40} cy={-420} r={26} fill="none" stroke={IRON} strokeWidth={7} /></g>)}
          {Box(-280, -20, 560, 20, dk(c, 0.1), { flat: true, sw: 5 })}
        </g>
      );
    } },
  candelabra: { d: "tall standing iron candelabra with several lit candles", r: "",
    g: { w: 300, h: 760 },
    b: (t, v) => {
      const m = pick(v, [IRON, GOLD, "#8E7A5A"]);
      return (
        <g>
          {rep([-1, 0, 1], (k) => Rod(0, -60, k * 90, 0, m, 10))}
          {Rod(0, -60, 0, -560, m, 14)}
          {rep([-0.8, -0.4], (u) => <ellipse cx={0} cy={560 * u} rx={20} ry={12} fill={lt(m, 0.1)} {...s} strokeWidth={4} />)}
          <path d="M -120 -560 Q -120 -620 -60 -620 L 60 -620 Q 120 -620 120 -560" fill="none" stroke={INK} strokeWidth={22} />
          <path d="M -120 -560 Q -120 -620 -60 -620 L 60 -620 Q 120 -620 120 -560" fill="none" stroke={m} strokeWidth={10} />
          {Candle(-120, -560, t, 80)}{Candle(120, -560, t + 0.7, 80)}{Candle(0, -630, t + 1.4, 100)}
        </g>
      );
    } },
  "four-poster-bed": { d: "four-poster bed with a canopy and heavy curtains (noble bedroom)", r: "seat pillow_left blocking",
    g: { w: 800, h: 900, seat: 200 },
    b: (_t, v) => {
      const w = pick(v, WOODS), cl = pick(v, ["#8E1E1E", "#2E4A8C", "#2F6B4A", "#5A2A6E"], 3), sheet = "#F1EADB";
      return (
        <g>
          {rep([-370, 370], (x) => Turned(x, -880, 0, w, 22))}
          {Box(-390, -900, 780, 50, cl, { rx: 6 })}
          {rep(range(8), (i) => <path d={`M ${-390 + i * 97.5} -850 q 48 36 97 0`} fill={lt(cl, 0.1)} {...s} strokeWidth={4} />)}
          {rep([-1, 1], (k) => Shape(`M ${k * 390} -850 Q ${k * 330} -600 ${k * 360} -300 Q ${k * 340} -200 ${k * 380} -160 L ${k * 392} -160 L ${k * 392} -850 Z`, cl, { hi: `M ${k * 376} -830 Q ${k * 340} -600 ${k * 368} -300` }))}
          {Box(-350, -420, 90, 300, w, { rx: 10, grain: "v" })}
          {Box(-340, -130, 680, 50, dk(w, 0.1), { grain: "h" })}
          {Box(-340, -216, 680, 90, sheet, { rx: 14 })}
          <path d="M -330 -268 Q -320 -296 -250 -294 Q -180 -296 -170 -264 Q -166 -216 -180 -208 Q -250 -202 -320 -210 Q -336 -236 -330 -268 Z" fill="#FFFFFF" {...s} />
          {Shape("M -160 -226 Q 80 -236 348 -222 L 352 -116 Q 100 -104 -150 -120 Q -170 -170 -160 -226 Z", lt(cl, 0.15))}
          {Stitch("M -150 -176 Q 90 -184 348 -174", GOLD)}
        </g>
      );
    } },
  "tavern-table": { d: "long rough tavern table with tankards, bread and a candle (inn, mead hall)", r: "table seat table_set blocking",
    g: { w: 760, h: 220, seat: 190, front: true },
    b: (t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          {Rod(-320, -190, -320, -6, dk(w, 0.3), 16)}{Rod(320, -190, 320, -6, dk(w, 0.3), 16)}
          {rep([-200, 60, 230], (x, i) => <g>{Box(x - 26, -290, 52, 76, pick((v ?? 0) + i, ["#8A9AA8", "#B98A4A", "#6E5236"]), { rx: 8, sw: 5 })}<path d={`M ${x + 26} -276 q 26 0 26 28 q 0 24 -26 24`} fill="none" stroke={INK} strokeWidth={8} /><ellipse cx={x} cy={-290} rx={28} ry={8} fill="#F4EBD6" {...s} strokeWidth={4} /></g>)}
          {Shape("M -110 -214 Q -110 -260 -60 -262 Q -10 -260 -10 -214 Z", "#C98B4E", { hi: "M -96 -226 Q -94 -250 -62 -252" })}
          {rep([-90, -62, -34], (x) => L(`M ${x} -250 l 8 -6`, 3, dk("#C98B4E", 0.4)))}
          {Candle(150, -214, t, 60)}
        </g>
      );
    },
    f: (_t, v) => {
      const w = pick(v, WOODS);
      return <g>{rep([-330, 330], (x) => Shape(`M ${x - 30} -180 L ${x + 30} -180 L ${x + 44} 0 L ${x - 44} 0 Z`, dk(w, 0.08)))}{Rod(-300, -60, 300, -60, dk(w, 0.2), 12)}{Box(-384, -214, 768, 38, w, { rx: 6, grain: "h" })}</g>;
    } },
  "keg-rack": { d: "wooden rack with big wine / ale barrels lying on their sides, taps in front (cellar, tavern)", r: "bg_furniture blocking",
    g: { w: 700, h: 560 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      const keg = (x: number, y: number, r: number) => (
        <g>{C(x, y, r, w)}{C(x, y, r * 0.8, lt(w, 0.08), 5)}{rep(range(5), (i) => L(`M ${x - r * 0.8 + i * r * 0.4} ${y - r * 0.6} L ${x - r * 0.8 + i * r * 0.4} ${y + r * 0.6}`, 2.5, dk(w, 0.4)))}
          <circle cx={x} cy={y} r={r} fill="none" stroke={IRON} strokeWidth={10} /><circle cx={x} cy={y} r={r * 0.92} fill="none" stroke={INK} strokeWidth={3} />
          {Box(x - 10, y + r * 0.3, 20, 34, GOLD, { sw: 4, flat: true })}</g>);
      return (
        <g>
          {Rod(-320, 0, -320, -540, dk(w, 0.15), 20)}{Rod(320, 0, 320, -540, dk(w, 0.15), 20)}
          {Rod(-330, -290, 330, -290, dk(w, 0.15), 16)}{Rod(-330, -20, 330, -20, dk(w, 0.15), 16)}
          {keg(-170, -150, 120)}{keg(170, -150, 120)}{keg(-170, -420, 110)}{keg(170, -420, 110)}
        </g>
      );
    } },
  "alchemy-table": { d: "scholar's alchemy table: glass flasks, a bubbling retort on a burner, old books, a skull-free clutter of jars", r: "counter seat table_set",
    g: { w: 620, h: 460, seat: 160, front: true },
    b: (t) => (
      <g>
        {Glow(130, -270, 110, "#9BE39B", 0.7)}
        {rep([[-230, 80, "#9BC0E3"], [-160, 120, "#E3A39B"], [-90, 70, "#E6D27A"]] as const, ([x, h, c]) => <g>{Shape(`M ${x - 20} -200 L ${x - 20} ${-200 - h * 0.6} L ${x - 8} ${-200 - h * 0.6} L ${x - 8} ${-200 - h} L ${x + 8} ${-200 - h} L ${x + 8} ${-200 - h * 0.6} L ${x + 20} ${-200 - h * 0.6} L ${x + 20} -200 Z`, "#E4F1F4")}<rect x={x - 18} y={-200 - h * 0.45} width={36} height={h * 0.45 - 2} fill={c} opacity={0.85} /></g>)}
        <g transform="translate(130 -200)">
          {rep([-1, 1], (k) => Rod(k * 50, 0, k * 40, -70, IRON, 8))}
          <Flame t={t} y={-70} k={0.3} />
          {Shape("M -60 -130 Q -70 -200 0 -200 Q 60 -200 60 -150 L 160 -230 L 168 -220 L 70 -130 Q 60 -100 0 -96 Q -56 -100 -60 -130 Z", "#E4F1F4")}
          <path d="M -54 -130 Q -40 -104 0 -102 Q 50 -104 56 -136 Q 0 -150 -54 -130 Z" fill="#7ED67E" />
          {rep(range(3), (i) => { const p = (t * 0.8 + i * 0.33) % 1; return <circle cx={-20 + i * 20} cy={-130 - p * 60} r={6 - p * 3} fill="#BFF0BF" stroke={INK} strokeWidth={2} opacity={1 - p} />; })}
        </g>
        {rep([0, 1], (i) => Box(-20 - i * 6, -226 - i * 26, 110 + i * 10, 26, ["#6E2A2A", "#2E4A6E"][i]!, { sw: 4, flat: true }))}
        <path d="M 260 -206 L 300 -206 L 296 -260 Q 280 -280 264 -260 Z" fill="#B5643C" {...s} strokeWidth={4} />
      </g>
    ),
    f: (_t, v) => { const w = pick(v, WOODS); return <g>{Box(-290, -180, 580, 180, dk(w, 0.1), { grain: "v" })}{rep([-150, 0, 150], (x) => <rect x={x - 54} y={-150} width={108} height={60} rx={6} fill={dk(w, 0.2)} {...s} strokeWidth={4} />)}{Box(-310, -208, 620, 30, w, { rx: 6, grain: "h" })}</g>; } },
  "wall-torch": { d: "burning torch in an iron bracket on a stone wall (castle, dungeon, cathedral at night)", r: "noblock",
    g: { w: 200, h: 760 },
    b: (t) => (
      <g>
        {Glow(0, -660, 200, "#FFB347", 0.9 + 0.1 * Math.sin(t * 6))}
        {Box(-46, -560, 92, 70, IRON, { rx: 6 })}{Rivet(-24, -526, 5)}{Rivet(24, -526, 5)}
        {Rod(0, -530, 40, -600, IRON, 10)}
        <g transform="rotate(16 40 -600)">{Shape("M 24 -600 L 56 -600 L 48 -470 L 32 -470 Z", WOOD_D)}{Shape("M 18 -640 L 62 -640 L 56 -598 L 24 -598 Z", "#5A4030")}</g>
        <Flame t={t} x={42} y={-640} k={0.7} />
      </g>
    ) },
  brazier: { d: "iron fire basket on three legs with burning coals (warmth in a square, a guard post, a cold street)", r: "beside",
    g: { w: 260, h: 460 },
    b: (t) => (
      <g>
        {Glow(0, -330, 200, "#FFB347", 0.9 + 0.1 * Math.sin(t * 5))}
        {rep([-1, 0, 1], (k) => Rod(k * 30, -230, k * 110, 0, IRON, 12))}
        {Shape("M -120 -330 L 120 -330 L 80 -230 L -80 -230 Z", IRON, { hi: "M -100 -320 L -70 -240" })}
        {rep(range(5), (i) => L(`M ${-96 + i * 48} -330 L ${-64 + i * 32} -230`, 4, dk(IRON, 0.5)))}
        {rep(range(6), (i) => C(-80 + i * 32, -340 - (i % 2) * 12, 20, i % 2 ? "#E8562A" : "#3A2A22", 4))}
        <Flame t={t} y={-350} k={0.75} /><Flame t={t + 1.2} x={-50} y={-344} k={0.45} /><Flame t={t + 2} x={54} y={-344} k={0.4} />
      </g>
    ) },
  "straw-pallet": { d: "straw pallet on the floor with a rough blanket (bed of a prisoner, a servant, a poor family)", r: "seat pillow_left",
    g: { w: 640, h: 110, seat: 70 },
    b: (_t, v) => {
      const bl = pick(v, ["#8A7A5A", "#7A6A8A", "#6E7E5E"]);
      return (
        <g>
          {Shape("M -310 0 Q -320 -60 -280 -76 Q 0 -92 290 -76 Q 324 -50 310 0 Z", "#E2B851", { hi: "M -290 -20 Q -296 -60 -270 -66" })}
          {rep(range(16), (i) => L(`M ${-290 + i * 38} -6 l ${(i % 2 ? 1 : -1) * 18} ${-30 - (i % 3) * 14}`, 3.5, "#B88A2A"))}
          {rep(range(8), (i) => L(`M ${-320 + i * 90} 0 l ${(i % 2 ? 1 : -1) * 30} -8`, 4, "#C89A30"))}
          {Shape("M -80 -80 Q 100 -96 300 -78 Q 310 -40 296 -12 Q 120 -2 -60 -14 Q -94 -40 -80 -80 Z", bl)}
          {rep([[-30, -60], [150, -40], [220, -70]] as const, ([x, y]) => <rect x={x} y={y} width={40} height={28} fill={lt(bl, 0.2)} {...s} strokeWidth={3} />)}
        </g>
      );
    } },
  "wall-shackles": { d: "iron chains and cuffs fixed to a dungeon wall", r: "noblock",
    g: { w: 360, h: 640 },
    b: () => (
      <g>
        {rep([-1, 1], (k) => <g>{Box(k * 130 - 26, -620, 52, 52, IRON, { rx: 6 })}{Rivet(k * 130, -594, 7)}
          {rep(range(7), (i) => <ellipse cx={k * (130 - i * 6)} cy={-556 + i * 34} rx={i % 2 ? 7 : 14} ry={18} fill="none" stroke={INK} strokeWidth={9} />)}
          {rep(range(7), (i) => <ellipse cx={k * (130 - i * 6)} cy={-556 + i * 34} rx={i % 2 ? 7 : 14} ry={18} fill="none" stroke={METAL_D} strokeWidth={4} />)}
          <path d={`M ${k * 88 - 30} -326 a 30 22 0 1 0 60 0 a 30 22 0 1 0 -60 0`} fill="none" stroke={INK} strokeWidth={18} /><path d={`M ${k * 88 - 30} -326 a 30 22 0 1 0 60 0 a 30 22 0 1 0 -60 0`} fill="none" stroke={METAL} strokeWidth={8} /></g>)}
      </g>
    ) },
  tapestry: { d: "woven tapestry hanging on a castle wall from a rod (hunting scene, coat of arms)", r: "noblock",
    g: { w: 520, h: 900 },
    b: (_t, v) => {
      const c = pick(v, ["#8E1E1E", "#2E4A6E", "#3F5A3A", "#6E3A5A"]), g = "#D9B45A";
      return (
        <g>
          {Rod(-270, -880, 270, -880, WOOD_D, 14)}{rep([-1, 1], (k) => C(k * 280, -880, 16, GOLD, 4))}
          {Shape("M -230 -870 L 230 -870 L 230 -330 L 180 -300 L 130 -330 L 80 -300 L 30 -330 L -20 -300 L -70 -330 L -120 -300 L -170 -330 L -230 -300 Z", c, { hi: "M -214 -852 L -214 -340" })}
          <rect x={-200} y={-840} width={400} height={480} fill="none" stroke={g} strokeWidth={8} />
          {Shape("M -90 -760 L 90 -760 L 90 -560 Q 90 -470 0 -430 Q -90 -470 -90 -560 Z", lt(c, 0.25))}
          <path d="M -60 -700 L 0 -620 L 60 -700 M 0 -720 L 0 -500" stroke={g} strokeWidth={14} fill="none" strokeLinecap="round" />
          {rep(range(10), (i) => <circle cx={-180 + i * 40} cy={-400} r={7} fill={g} />)}
          {rep(range(9), (i) => L(`M ${-200 + i * 50} -316 l 0 40`, 4, g))}
        </g>
      );
    } },
  "wooden-bucket": { d: "wooden water bucket with iron hoops and a rope handle", r: "beside",
    g: { w: 180, h: 200 },
    b: (_t, v) => {
      const w = pick(v, WOODS);
      return (
        <g>
          <path d="M -70 -150 Q 0 -240 70 -150" fill="none" stroke={INK} strokeWidth={12} /><path d="M -70 -150 Q 0 -240 70 -150" fill="none" stroke="#C79A5A" strokeWidth={6} />
          {Shape("M -80 -150 L 80 -150 L 64 0 L -64 0 Z", w, { shade: "M 30 -150 L 80 -150 L 64 0 L 26 0 Z", hi: "M -66 -136 L -54 -12" })}
          {rep([-30, 0, 30], (x) => L(`M ${x} -146 L ${x * 0.8} -4`, 2.5, dk(w, 0.4)))}
          {rep([-120, -36], (y) => <path d={`M ${-78 + (y + 150) * 0.1} ${y} L ${78 - (y + 150) * 0.1} ${y}`} stroke={IRON} strokeWidth={12} />)}
          <ellipse cx={0} cy={-150} rx={80} ry={14} fill="#5E8FB8" {...s} strokeWidth={5} />
        </g>
      );
    } },
  "rope-coil": { d: "coil of thick rope on the ground (ship deck, bell tower, stable)", r: "",
    g: { w: 260, h: 110 },
    b: () => <g>{rep([0, 1, 2, 3], (i) => <ellipse cx={0} cy={-30 - i * 18} rx={120 - i * 14} ry={34 - i * 3} fill={i === 3 ? "#8A6A3A" : "#C79A5A"} {...s} strokeWidth={6} />)}
      {rep(range(10), (i) => L(`M ${-110 + i * 22} -36 l 8 -10`, 3, "#8A6A3A"))}<path d="M 100 -40 Q 140 -30 130 0" fill="none" stroke={INK} strokeWidth={20} /><path d="M 100 -40 Q 140 -30 130 0" fill="none" stroke="#C79A5A" strokeWidth={11} /></g> },
  "trojan-horse": { d: "giant wooden horse on a wheeled platform (Trojan horse)", r: "blocking",
    g: { w: 900, h: 1000 },
    b: (_t, v) => {
      const w = pick(v, ["#A97B4A", "#9A6A3C"]), wd = dk(w, 0.15);
      return (
        <g>
          {Box(-420, -110, 840, 70, wd, { grain: "h" })}
          {rep([-320, -100, 120, 320], (x) => <g><circle cx={x} cy={-40} r={40} fill={WOOD_L} {...s} /><circle cx={x} cy={-40} r={12} fill={WOOD_D} {...s} strokeWidth={4} /></g>)}
          {rep([-250, -120, 120, 250], (x, i) => Rod(x, -110, x + (i % 2 ? 10 : -10), -430, wd, 44))}
          {Shape("M -330 -620 Q -340 -420 -260 -400 L 300 -400 Q 360 -440 330 -620 Q 200 -660 -200 -660 Q -320 -650 -330 -620 Z", w, { shade: "M -300 -470 Q -200 -420 300 -430 Q 350 -440 340 -520 Q 200 -470 -310 -500 Z", hi: "M -310 -610 Q -300 -640 -200 -644" })}
          {rep(range(6), (i) => L(`M ${-320 + i * 4} ${-620 + i * 40} L ${330 - i * 2} ${-620 + i * 40}`, 3, dk(w, 0.4)))}
          {Shape("M 200 -630 L 300 -900 Q 320 -960 380 -950 L 460 -890 Q 470 -860 440 -850 L 370 -860 L 330 -620 Z", w, { hi: "M 222 -640 L 306 -880" })}
          {Shape("M 300 -900 L 290 -990 L 340 -940 Z", wd)}
          {C(375, -910, 12, INK, 3)}
          {Shape("M 230 -660 Q 200 -800 280 -920 Q 250 -800 300 -660 Z", "#7A5232")}
          {Shape("M -330 -600 Q -420 -560 -440 -440 Q -400 -500 -340 -520 Z", "#7A5232")}
          <rect x={-60} y={-560} width={110} height={90} fill={dk(w, 0.4)} {...s} strokeWidth={5} />
        </g>
      );
    } },
  "oracle-tripod": { d: "bronze tripod over a crack in the rock with rising vapours (oracle of Delphi)", r: "beside",
    g: { w: 360, h: 640, seat: 380 },
    b: (t) => (
      <g>
        <path d="M -170 0 Q -100 -20 -40 -6 L -20 -30 L 10 -4 Q 100 -24 170 0 Z" fill="#8E9298" {...s} />
        {rep([-1, 0, 1], (k) => Rod(k * 40, -380, k * 150, -6, "#B98A3A", 14))}
        {Shape("M -140 -390 L 140 -390 Q 120 -470 0 -476 Q -120 -470 -140 -390 Z", "#B98A3A", { hi: "M -118 -400 Q -100 -456 0 -462" })}
        {rep([-1, 1], (k) => <path d={`M ${k * 130} -420 q ${k * 40} -20 ${k * 30} -60`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
        <g opacity={0.7}>{rep(range(3), (i) => <path d={`M ${-30 + i * 30} -40 q ${30 * Math.sin(t * 1.5 + i)} -80 0 -160 q ${-30 * Math.sin(t + i)} -80 0 -160`} fill="none" stroke="#D8E8E0" strokeWidth={14} strokeLinecap="round" />)}</g>
        {Steam(t, 0, -480, 1.6)}
      </g>
    ) },
  amphora: { d: "tall Greek amphora with black-figure painting", r: "",
    g: { w: 200, h: 380 },
    b: (_t, v) => {
      const c = pick(v, ["#C9743A", "#B5643C", "#D08A4A"]);
      return (
        <g>
          {Shape("M -30 -370 L 30 -370 L 26 -320 Q 90 -290 96 -190 Q 96 -90 40 -30 L 34 0 L -34 0 L -40 -30 Q -96 -90 -96 -190 Q -90 -290 -26 -320 Z", c,
            { shade: "M 40 -300 Q 96 -260 96 -190 Q 96 -90 40 -30 L 20 -30 Q 66 -100 64 -190 Q 62 -260 40 -300 Z", hi: "M -70 -250 Q -84 -180 -64 -110" })}
          {rep([-1, 1], (k) => <path d={`M ${k * 28} -340 Q ${k * 90} -350 ${k * 70} -260`} fill="none" stroke={INK} strokeWidth={14} />)}
          <path d="M -88 -230 L 88 -230 M -86 -110 L 86 -110" stroke={INK} strokeWidth={8} />
          <path d="M -40 -130 L -30 -210 L -10 -150 L 20 -200 L 40 -130 Z" fill={INK} />
          <path d="M -80 -250 l 20 -10 l 20 10 l 20 -10 l 20 10 l 20 -10 l 20 10 l 20 -10" fill="none" stroke={INK} strokeWidth={4} />
        </g>
      );
    } },
  "labyrinth-wall": { d: "high stone walls of a labyrinth turning a corner, dark passage ahead", r: "bg_furniture blocking",
    g: { w: 900, h: 700, cover: true },
    b: (_t, v) => {
      const c = pick(v, STONE_C);
      return (
        <g>
          <path d="M -120 -640 L 120 -640 L 60 0 L -60 0 Z" fill="#2A2420" />
          {Box(-450, -680, 330, 680, c)}{Stones(-450, -680, 330, 680, c, { row: 70, seed: 21 })}
          {Box(120, -680, 330, 680, dk(c, 0.1))}{Stones(120, -680, 330, 680, dk(c, 0.1), { row: 70, seed: 22 })}
          {rep([-1, 1], (k) => Box(k < 0 ? -460 : 110, -700, 350, 30, lt(c, 0.1), { rx: 6 }))}
          <path d="M -450 -680 Q -400 -620 -380 -680 Q -360 -600 -330 -680" fill="#6E9A4E" {...s} strokeWidth={4} />
          {Tuft(-440)}{Tuft(-130, 0.8)}{Tuft(140, 0.9)}{Tuft(440, 1.1)}
        </g>
      );
    } },
  "ornate-box": { d: "small ornate jewelled box / casket on the floor (a secret, a gift, Pandora's box)", r: "",
    g: { w: 220, h: 180 },
    b: (_t, v) => {
      const c = pick(v, ["#6E2A2A", "#2E4A6E", "#3F5A3A", "#B98A3A"]);
      return (
        <g>
          {Box(-100, -110, 200, 110, c, { rx: 6 })}
          {Shape("M -108 -104 L -108 -126 Q -100 -176 0 -180 Q 100 -176 108 -126 L 108 -104 Z", lt(c, 0.08), { hi: "M -88 -126 Q -76 -160 0 -164" })}
          {rep([-104, -60, -16], (y) => <path d={`M -100 ${y} L 100 ${y}`} stroke={GOLD} strokeWidth={6} />)}
          {rep([-60, 60], (x) => <path d={`M ${x} -176 L ${x} 0`} stroke={GOLD} strokeWidth={8} />)}
          <circle cx={0} cy={-128} r={18} fill="#C8352E" {...s} strokeWidth={4} />{Glint(-8, -128, 0.5)}
          {rep([-30, 30], (x) => C(x, -60, 9, "#5FA3D9", 3))}
        </g>
      );
    } },
};
void CREAM; void E; void P; void thin; void Turned;
