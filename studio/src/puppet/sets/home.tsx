/** Furniture and things inside a home / office / classroom / hospital. */
import React from "react";
import { BLUE, Bar, Blobs, Bricks, C, CLOTH, CREAM, DARK, E, Flame, GOLD, GREEN, INK, L, LEAF, LEAF_D, Legs, METAL, METAL_D, NAVY, ORANGE, P, PAPER, PINK, Planks,
  type PropDef, PURPLE, R, RED, RED_D, STONE, STONE_L, Steam, TERRA, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, range, rep, s, thin } from "./kit";
import { Glow } from "./mat";

const books = (x: number, y: number, w: number, h: number) => {
  const cols = ["#C8352E", "#3D6B8F", "#E6B24A", "#5FA34A", "#7A4E8C", "#D9853B"];
  const n = Math.floor(w / 34);
  return <g>{rep(range(n), (i) => R(x + i * (w / n), y + (i % 3) * 8, w / n - 4, h - (i % 3) * 8, cols[Math.abs(i * 5 + Math.floor(x / 10)) % cols.length]!, 2, 4))}</g>;
};

export const HOME: Record<string, PropDef> = {
  armchair: { d: "armchair (cushioned, with arms)", r: "seat seat_front chair bg_furniture", g: { w: 320, h: 400, seat: 125 },
    b: () => <g>{R(-150, -400, 300, 280, "#A0554A", 60)}{R(-140, -170, 280, 70, "#B8695C", 26)}{R(-165, -250, 70, 190, "#A0554A", 30)}{R(95, -250, 70, 190, "#A0554A", 30)}
      {Legs([-120, 120], -60, WOOD_D, 14)}{L("M -100 -360 Q 0 -380 100 -360", 4)}</g> },
  "rocking-chair": { d: "wooden rocking chair", r: "seat seat_front chair", g: { w: 300, h: 440, seat: 125 },
    b: (t) => <g transform={`rotate(${3 * Math.sin(t * 1.5)} 0 0)`}>{Bar("M -140 -6 Q 0 30 140 -6", WOOD_D, 14)}{Bar("M -100 -10 L -100 -130 M 100 -10 L 100 -130", WOOD, 12)}
      {Bar("M -110 -130 L -130 -440 M -60 -132 L -76 -430", WOOD, 12)}{R(-130, -140, 260, 26, WOOD_D, 8)}{Bar("M -140 -230 L 110 -230", WOOD, 10)}{R(-146, -450, 90, 26, WOOD_D, 8)}</g> },
  "office-chair": { d: "office swivel chair", r: "seat seat_front chair", g: { w: 260, h: 430, seat: 125 },
    b: () => <g>{R(-90, -430, 180, 220, "#2F3640", 40)}{Bar("M 0 -100 L 0 -40", METAL_D, 14)}{Bar("M -100 -10 L 100 -10 M 0 -40 L 0 -10", METAL_D, 10)}
      {C(-100, -10, 14, DARK)}{C(100, -10, 14, DARK)}{R(-120, -140, 240, 44, "#3A424D", 18)}{Bar("M -110 -200 L -110 -150 M 110 -200 L 110 -150", "#3A424D", 10)}</g> },
  "plastic-stool": { d: "low red plastic stool (Vietnamese street stall)", r: "seat seat_front chair", g: { w: 170, h: 85, seat: 80 },
    b: () => <g>{P("M -80 -85 L 80 -85 L 70 0 L 40 0 L 46 -50 L -46 -50 L -40 0 L -70 0 Z", "#D8352F")}{R(-86, -92, 172, 20, "#E8473F", 8, 6)}{L("M -30 -66 L 30 -66", 4)}</g> },
  "wooden-stool": { d: "small low wooden stool", r: "seat seat_front chair", g: { w: 180, h: 70, seat: 66 },
    b: () => <g>{Bar("M -60 -56 L -70 0 M 60 -56 L 70 0", WOOD_D, 12)}{R(-84, -70, 168, 22, WOOD, 6)}</g> },
  wardrobe: { d: "tall wooden wardrobe", r: "bg_furniture", g: { w: 440, h: 820, cover: true },
    b: () => <g>{R(-220, -800, 440, 780, WOOD, 6)}{R(-236, -830, 472, 40, WOOD_D, 6)}{L("M 0 -790 L 0 -30", 6)}{R(-196, -770, 180, 700, WOOD_L, 4, 4)}{R(16, -770, 180, 700, WOOD_L, 4, 4)}
      {C(-30, -420, 12, GOLD, 4)}{C(30, -420, 12, GOLD, 4)}{Legs([-190, 190], -24, WOOD_D, 14)}</g> },
  bookshelf: { d: "tall bookshelf full of books", r: "bg_furniture", g: { w: 480, h: 820 },
    b: () => <g>{R(-240, -820, 480, 820, WOOD_D, 6)}{R(-216, -796, 432, 776, "#5A3A22", 0, 4)}
      {rep([-796, -606, -416, -226], (y) => <g>{books(-210, y + 40, 420, 140)}{R(-222, y + 178, 444, 16, WOOD, 0, 4)}</g>)}</g> },
  dresser: { d: "chest of drawers / dresser", r: "bg_furniture", g: { w: 460, h: 320, top: 320, seat: 320 },
    b: () => <g>{R(-230, -320, 460, 300, WOOD, 6)}{R(-244, -336, 488, 28, WOOD_D, 6)}{rep([-290, -200, -110], (y) => <g>{R(-200, y, 400, 74, WOOD_L, 4, 4)}{C(-60, y + 37, 9, GOLD, 4)}{C(60, y + 37, 9, GOLD, 4)}</g>)}
      {Legs([-200, 200], -22, WOOD_D, 12)}{R(-160, -400, 90, 64, "#C9D8E8", 4, 5)}{P("M 100 -336 L 120 -420 L 150 -420 L 170 -336 Z", "#E9E1D0", 5)}</g> },
  "grandfather-clock": { d: "tall pendulum clock", r: "bg_furniture", g: { w: 200, h: 820 },
    b: (t) => <g>{R(-90, -560, 180, 540, WOOD_D, 8)}{P("M -100 -800 L 100 -800 L 100 -560 L -100 -560 Z", WOOD)}{P("M -100 -800 Q 0 -860 100 -800 Z", WOOD_D)}
      {C(0, -680, 70, CREAM)}{L(`M 0 -680 L ${30 * Math.cos(t)} ${-680 - 40}`, 6)}{L("M 0 -680 L 40 -660", 6)}{R(-56, -520, 112, 420, "#4A2E18", 6, 5)}
      <g transform={`rotate(${14 * Math.sin(t * 3)} 0 -520)`}>{L("M 0 -520 L 0 -200", 5, GOLD)}{C(0, -190, 30, GOLD, 5)}</g>{R(-110, -30, 220, 30, WOOD_D, 4)}</g> },
  fireplace: { d: "brick fireplace with a fire", r: "beside bg_furniture", g: { w: 580, h: 540 },
    b: (t) => <g>{R(-270, -500, 540, 500, TERRA, 4)}{Bricks(-270, -500, 540, 500)}{R(-300, -540, 600, 48, STONE_L, 6)}{P("M -160 0 L -160 -260 Q 0 -360 160 -260 L 160 0 Z", "#2A1E18")}
      {Bar("M -110 -20 L 110 -40 M -110 -40 L 110 -20", WOOD_D, 18)}<Flame t={t} y={-40} k={1} /><Flame t={t + 1.4} x={-50} y={-34} k={0.6} /><Flame t={t + 2.2} x={56} y={-34} k={0.55} /></g> },
  "floor-lamp": { d: "standing floor lamp", r: "", g: { w: 220, h: 660 },
    b: (_t, _v, night) => <g>{night && Glow(0, -560, 240, "#FFD878", 1.25)}{E(0, -8, 90, 18, DARK)}{Bar("M 0 -16 L 0 -500", METAL_D, 10)}{P("M -100 -480 L 100 -480 L 66 -660 L -66 -660 Z", "#F2DFA6")}<path d="M -100 -480 L -180 -10 L 180 -10 L 100 -480 Z" fill="#FFE9A0" opacity={night ? 0.34 : 0.18} /></g> },
  "standing-mirror": { d: "tall standing mirror", r: "beside", g: { w: 260, h: 660 },
    b: () => <g>{Bar("M -90 0 L -40 -200 M 90 0 L 40 -200", WOOD_D, 12)}{E(0, -400, 110, 250, WOOD)}{E(0, -400, 86, 224, "#BFE3F0", 5)}{L("M -40 -520 L 20 -420 M -20 -560 L 40 -470", 7, "#FFFFFF")}</g> },
  "bunk-bed": { d: "bunk bed (two beds stacked)", r: "seat pillow_left blocking", g: { w: 760, h: 700, seat: 170, top: 520 },
    b: () => <g>{Bar("M -360 0 L -360 -700 M 360 0 L 360 -700", WOOD, 20)}{rep([-170, -520], (y) => <g>{R(-340, y - 10, 680, 60, "#F4F1EA", 14)}{R(-340, y + 50, 680, 40, WOOD_D, 4)}{R(-320, y - 60, 130, 52, WHITE, 24)}{P(`M -160 ${y - 10} L 340 ${y - 10} L 340 ${y + 40} Q 100 ${y + 52} -160 ${y + 40} Z`, y < -300 ? "#E6A15A" : "#8FB4D9")}</g>)}
      {Bar("M 270 -520 L 270 -170 M 330 -520 L 330 -170", WOOD_L, 8)}{rep([-240, -310, -380, -450], (y) => Bar(`M 270 ${y} L 330 ${y}`, WOOD_L, 6))}{Bar("M -360 -640 L 360 -640", WOOD, 14)}</g> },
  bathtub: { d: "bathtub with water (sit / lie in it)", r: "inside seat pillow_left", g: { w: 640, h: 260, seat: 70 },
    b: () => <g>{P("M -300 -250 Q 0 -280 300 -250 L 290 -230 Q 0 -255 -290 -230 Z", "#DDE6EC")}{rep([-120, 40, 160], (x) => C(x, -262, 22, WHITE, 4))}</g>,
    f: () => <g>{P("M -320 -240 L 320 -240 L 290 -40 Q 0 -10 -290 -40 Z", WHITE)}<path d="M -300 -226 Q 0 -216 300 -226" fill="none" stroke={WATER} strokeWidth={10} />{Bar("M -250 -36 L -260 0 M 250 -36 L 260 0", GOLD, 10)}</g> },
  "school-desk": { d: "school desk with an attached bench (sit at it)", r: "table seat table_set bg_furniture", g: { w: 440, h: 220, seat: 190, front: true },
    b: () => <g>{R(-200, -130, 400, 22, WOOD_D, 4, 5)}</g>,
    f: () => <g>{P("M -220 -220 L 220 -220 L 210 -190 L -210 -190 Z", "#7FA36A")}{R(-206, -190, 412, 100, "#6B8F58", 0, 6)}{Legs([-190, 190], -90, METAL_D, 12)}</g> },
  "teacher-desk": { d: "teacher's desk with books and an apple", r: "table seat table_set bg_furniture", g: { w: 520, h: 300, seat: 190, front: true },
    b: () => <g>{books(-200, -280, 140, 80)}{C(140, -224, 26, "#D8402F", 5)}</g>,
    f: () => <g>{R(-260, -205, 520, 28, WOOD, 6)}{R(-250, -177, 500, 177, WOOD_D, 4)}{Planks(-250, -177, 500, 177, 3)}</g> },
  blackboard: { d: "blackboard on a stand (teacher writes on it)", r: "beside bg_furniture", g: { w: 660, h: 600 },
    b: () => <g>{Bar("M -280 0 L -260 -600 M 280 0 L 260 -600", WOOD, 14)}{R(-320, -600, 640, 380, "#2F4F3A", 6)}{R(-300, -580, 600, 340, "#355C43", 0, 3)}
      {L("M -240 -520 Q -200 -540 -160 -520 T -80 -520 M -240 -460 L -40 -460 M 20 -520 L 120 -420 M 120 -520 L 20 -420 M -240 -400 L -100 -400", 5, "#F0F0E8")}{R(-300, -230, 600, 18, WOOD_D, 3, 4)}</g> },
  whiteboard: { d: "office whiteboard on a stand", r: "beside bg_furniture", g: { w: 640, h: 600 },
    b: () => <g>{Bar("M -260 0 L -250 -600 M 260 0 L 250 -600", METAL_D, 10)}{R(-310, -600, 620, 380, WHITE, 6)}{L("M -240 -520 L -60 -520 M -240 -470 L -120 -470", 5, BLUE)}
      {P("M 20 -300 L 80 -420 L 140 -360 L 220 -500", "none", 6)}{R(-300, -230, 600, 16, METAL, 3, 4)}</g> },
  lectern: { d: "lectern / speaker's podium (stand behind it)", r: "counter seat", g: { w: 260, h: 420, seat: 150, front: true },
    b: () => null, f: () => <g>{P("M -130 -420 L 130 -440 L 120 -380 L -120 -364 Z", WOOD_L)}{P("M -100 -380 L 100 -392 L 80 -30 L -80 -30 Z", WOOD)}{R(-130, -32, 260, 32, WOOD_D, 6)}{C(0, -250, 30, GOLD, 5)}</g> },
  podium: { d: "low stage / platform to stand on", r: "seat", g: { w: 640, h: 160, seat: 150 },
    b: () => <g>{R(-320, -150, 640, 150, "#8E1E1E", 4)}{R(-330, -164, 660, 26, WOOD, 6)}{L("M -320 -80 L 320 -80", 3)}</g> },
  piano: { d: "upright piano with a bench (sit on the bench to play)", r: "seat seat_front", g: { w: 640, h: 500, seat: 120, spot: 210 },
    b: () => <g>{R(-300, -500, 380, 480, "#2A2224", 10)}{R(-320, -250, 420, 50, "#2A2224", 8)}{R(-316, -248, 412, 26, WHITE, 2, 4)}{rep(range(14), (i) => <rect x={-300 + i * 28} y={-248} width={12} height={16} fill={INK} />)}
      {R(-260, -470, 300, 160, "#3A3032", 6, 4)}{rep([-220, -120, -20], (x) => L(`M ${x} -440 L ${x} -340`, 4, GOLD))}{R(-290, -20, 360, 20, "#2A2224", 4)}
      {R(140, -130, 160, 30, "#2A2224", 6)}{Bar("M 160 -100 L 160 0 M 280 -100 L 280 0", "#2A2224", 10)}</g> },
  "folding-screen": { d: "folding screen (bình phong) to hide behind", r: "bg_furniture", g: { w: 620, h: 560, cover: true },
    b: () => <g>{rep([-300, -150, 0, 150], (x, i) => <g>{P(`M ${x} -540 L ${x + 150} ${-540 + (i % 2 ? -14 : 14)} L ${x + 150} ${-20 + (i % 2 ? -14 : 14)} L ${x} -20 Z`, i % 2 ? "#C9A86A" : "#D8BE84", 6)}
      {L(`M ${x + 20} -480 Q ${x + 75} -520 ${x + 130} -480 M ${x + 30} -300 L ${x + 120} -300`, 3, RED_D)}{C(x + 75, -400, 24, "#E86A5A", 4)}</g>)}{Legs([-280, -10, 280], -24, WOOD_D, 10)}</g> },
  rug: { d: "rug / carpet on the floor (sit on it)", r: "seat", g: { w: 720, h: 40, seat: 14 },
    b: () => <g>{P("M -340 -30 L 340 -30 L 370 0 L -370 0 Z", "#A23B3B")}{P("M -300 -24 L 300 -24 L 320 -6 L -320 -6 Z", "none", 4)}{rep(range(9), (i) => L(`M ${-330 + i * 82} 0 L ${-336 + i * 82} 10`, 3))}</g> },
  "mosquito-net-bed": { d: "bed with a mosquito net (màn)", r: "seat pillow_left blocking bg_furniture", g: { w: 780, h: 700, seat: 190 },
    b: () => <g>{Bar("M -370 0 L -370 -680 M 370 0 L 370 -680", WOOD, 16)}{R(-330, -200, 660, 80, CLOTH, 14)}{R(-330, -120, 660, 50, WOOD_D, 4)}{R(-310, -250, 150, 60, WHITE, 26)}
      {P("M -120 -200 L 330 -200 L 330 -140 Q 100 -126 -120 -140 Z", "#E3A0A0")}{Legs([-330, 330], -70, WOOD_D, 14)}</g>,
    f: () => <g><path d="M -360 -680 L 360 -680 L 350 -110 L -350 -110 Z" fill="#FFFFFF" opacity={0.28} stroke="#9AA" strokeWidth={4} />{rep(range(9), (i) => <path d={`M ${-320 + i * 80} -680 L ${-316 + i * 80} -110`} stroke="#FFFFFF" strokeWidth={3} opacity={0.5} />)}</g> },
  "hospital-bed": { d: "hospital bed with an IV drip stand", r: "seat pillow_left blocking", g: { w: 800, h: 640, seat: 200 },
    b: () => <g>{Bar("M -380 0 L -380 -340 M 330 0 L 330 -260", METAL, 12)}{R(-350, -220, 680, 70, "#EAF2F6", 16)}{R(-350, -150, 680, 34, METAL_D, 4)}{R(-330, -270, 150, 56, WHITE, 24)}
      {P("M -140 -220 L 330 -220 L 330 -160 Q 100 -146 -140 -160 Z", "#9CC7D8")}{rep([-300, 280], (x) => C(x, -18, 18, DARK))}
      {Bar("M -430 0 L -430 -640 M -470 -620 L -390 -620", METAL, 8)}{R(-460, -620, 60, 90, "#DDF0F8", 10, 5)}{L("M -430 -530 Q -420 -400 -330 -240", 3)}</g> },
  "iv-stand": { d: "IV drip stand", r: "", g: { w: 140, h: 660 },
    b: () => <g>{Bar("M 0 0 L 0 -640 M -40 -620 L 40 -620 M -50 -10 L 50 -10", METAL, 8)}{R(-30, -620, 60, 100, "#DDF0F8", 10, 5)}{L("M 0 -520 Q 10 -400 40 -320", 3)}</g> },
  wheelchair: { d: "wheelchair (sit in it)", r: "seat seat_front ride chair", g: { w: 340, h: 400, seat: 130 },
    b: () => <g>{C(-30, -140, 140, "none", 10)}{C(-30, -140, 140, "none", 4)}{rep(range(4), (i) => L(`M -30 -140 L ${-30 + 136 * Math.cos(i * 0.8)} ${-140 + 136 * Math.sin(i * 0.8)}`, 3))}
      {Bar("M -120 -380 L -100 -150 L 120 -150 L 140 -40", METAL_D, 10)}{R(-110, -166, 220, 26, NAVY, 8)}{R(-130, -380, 40, 200, NAVY, 10)}{C(130, -20, 20, DARK)}</g> },
  "kitchen-counter": { d: "kitchen counter with a stove and pots (stand behind it cooking)", r: "counter seat table_set bg_furniture", g: { w: 720, h: 300, seat: 190, front: true },
    b: (t) => <g>{R(-140, -260, 140, 70, "#4A4F57", 10)}{Steam(t, -70, -270, 0.9)}{R(60, -250, 110, 60, METAL, 10)}{Bar("M 170 -230 L 230 -240", METAL_D, 8)}</g>,
    f: () => <g>{R(-370, -200, 740, 30, STONE_L, 6)}{R(-350, -170, 700, 170, WHITE, 4)}{rep([-350, -175, 0, 175], (x) => <g>{R(x + 12, -150, 150, 130, "#E8EEF2", 6, 4)}{L(`M ${x + 70} -120 L ${x + 104} -120`, 6)}</g>)}</g> },
  sink: { d: "kitchen sink with a tap", r: "counter seat", g: { w: 460, h: 320, seat: 190, front: true },
    b: () => <g>{Bar("M 0 -200 L 0 -300 L 70 -300", METAL, 10)}</g>, f: () => <g>{R(-230, -200, 460, 30, STONE_L, 6)}{R(-120, -196, 240, 20, METAL_D, 6, 4)}{R(-220, -170, 440, 170, "#D9E2E8", 4)}{L("M 0 -170 L 0 0", 4)}</g> },
  "dining-table": { d: "dining table set with food (sit at it)", r: "table seat table_set bg_furniture", g: { w: 640, h: 300, seat: 190, front: true },
    b: () => <g>{E(-150, -214, 70, 18, WHITE, 5)}{P("M -190 -220 Q -150 -270 -110 -220 Z", ORANGE, 5)}{E(140, -214, 70, 18, WHITE, 5)}{C(140, -232, 22, "#6FA04F", 5)}{R(-20, -290, 40, 80, "#E9E1D0", 6, 5)}</g>,
    f: () => <g>{R(-320, -205, 640, 30, WOOD, 8)}{P("M -300 -178 L 300 -178 L 290 -120 L -290 -120 Z", "#F4EBDA", 5)}{Legs([-280, 280], -120, WOOD_D, 18)}</g> },
  "low-table": { d: "low table / tray on the floor (mâm cơm): sit cross-legged behind it", r: "lowtable seat table_set", g: { w: 480, h: 150, seat: 110, front: true },
    b: () => <g>{E(-120, -118, 54, 14, WHITE, 5)}{C(-120, -132, 18, "#F4F1EA", 4)}{E(110, -118, 54, 14, WHITE, 5)}{P("M 80 -124 Q 110 -160 140 -124 Z", "#7FB069", 4)}{R(-14, -150, 28, 34, "#B5562E", 4, 4)}</g>,
    f: () => <g>{E(0, -104, 240, 26, WOOD_L)}{P("M -220 -100 L -200 0 L -160 0 L -170 -86 M 220 -100 L 200 0 L 160 0 L 170 -86", WOOD_D, 6)}{R(-200, -92, 400, 30, WOOD, 4, 5)}</g> },
  "tea-table": { d: "low wooden tea table with a teapot and cups", r: "lowtable seat table_set", g: { w: 420, h: 220, seat: 120, front: true },
    b: () => <g>{P("M -40 -170 Q -50 -130 -30 -124 L 30 -124 Q 50 -130 40 -170 Z", "#7FA6A0", 5)}{L("M 40 -160 Q 64 -170 66 -186", 7)}{rep([-120, 100, 150], (x) => R(x - 14, -148, 28, 26, WHITE, 4, 4))}</g>,
    f: () => <g>{R(-210, -125, 420, 28, WOOD_D, 6)}{R(-190, -97, 380, 40, WOOD, 3, 5)}{Bar("M -180 -60 L -180 0 M 180 -60 L 180 0", WOOD_D, 14)}</g> },
  "sewing-machine": { d: "foot-pedal sewing machine on its table", r: "table seat", g: { w: 440, h: 420, seat: 190, front: true },
    b: () => <g>{P("M -120 -220 L -120 -330 Q -110 -360 -60 -360 L 110 -360 L 110 -300 L -40 -300 L -40 -220 Z", DARK, 6)}{C(110, -320, 26, METAL, 5)}{L("M 90 -300 L 90 -230", 5)}</g>,
    f: () => <g>{R(-220, -210, 440, 26, WOOD, 6)}{P("M -200 -184 L -150 -184 L -100 0 L -150 0 Z M 200 -184 L 150 -184 L 100 0 L 150 0 Z", METAL_D, 5)}{R(-120, -30, 240, 22, METAL_D, 4, 5)}</g> },
  "ancestral-altar": { d: "family ancestor altar with incense, fruit and a framed photo", r: "beside", g: { w: 560, h: 640 },
    b: (t, _v, night) => <g>{R(-260, -420, 520, 420, RED_D, 6)}{R(-280, -440, 560, 30, GOLD, 6)}{R(-200, -380, 400, 300, "#A3282A", 4, 4)}{L("M -160 -230 L 160 -230", 4, GOLD)}
      {R(-60, -640, 120, 150, GOLD, 4)}{R(-44, -624, 88, 118, "#E9DDC4", 2, 4)}{C(0, -580, 22, "#C9B8A0", 3)}{P("M -140 -440 L -100 -500 L -60 -440 Z", "#7A7A7A", 5)}
      {night && Glow(-175, -515, 130, "#FFC75A", 1.1 + 0.1 * Math.sin(t * 7))}
      {rep([-130, -100, -70], (x) => <g>{L(`M ${x / 1.3 - 20} -500 L ${x / 1.3 - 24} -560`, 3, RED)}<path d={`M ${x / 1.3 - 24} -566 q ${8 * Math.sin(t * 2 + x)} -30 0 -60`} fill="none" stroke="#D0D0D0" strokeWidth={3} /></g>)}
      {P("M 60 -440 Q 120 -520 180 -440 Z", ORANGE, 5)}{rep([90, 120, 150], (x) => C(x, -470, 16, ["#E8893A", "#F2C94C", "#D8402F"][x % 3]!, 4))}</g> },
  "oil-lamp": { d: "traditional glass-chimney oil lamp on a low stand (đèn dầu)", r: "beside", g: { w: 180, h: 300 },
    b: (t, _v, night) => <g>{Glow(0, -210, night ? 180 : 90, "#FFC75A", (night ? 1.4 : 0.8) + 0.12 * Math.sin(t * 9))}
      {R(-70, -90, 140, 90, WOOD_D, 6)}{E(0, -100, 48, 16, GOLD, 5)}{P("M -44 -100 Q -54 -150 -24 -168 L 24 -168 Q 54 -150 44 -100 Z", "#8E4A2E", 5)}
      {P("M -22 -168 Q -34 -216 -16 -264 L 16 -264 Q 34 -216 22 -168 Z", "#FFF3C8", 4)}<Flame t={t} y={-172} k={0.22} /></g> },
  "water-cooler": { d: "office water cooler", r: "beside", g: { w: 180, h: 480 },
    b: () => <g>{R(-70, -320, 140, 320, WHITE, 10)}{P("M -60 -320 L -60 -400 Q -60 -480 0 -480 Q 60 -480 60 -400 L 60 -320 Z", "#9ED0EC")}{R(-30, -260, 20, 30, BLUE, 3, 4)}{R(10, -260, 20, 30, RED, 3, 4)}</g> },
  "washing-machine": { d: "washing machine", r: "", g: { w: 320, h: 360 },
    b: (t) => <g>{R(-150, -360, 300, 360, WHITE, 16)}{L("M -150 -300 L 150 -300", 4)}{C(0, -160, 100, METAL)}{C(0, -160, 72, "#9ED0EC", 5)}<path d={`M ${-50} -160 Q 0 ${-160 + 30 * Math.sin(t * 6)} 50 -160`} fill="none" stroke="#FFFFFF" strokeWidth={6} />{C(100, -330, 12, DARK, 4)}</g> },
  "table-fan": { d: "electric fan on a stand", r: "", g: { w: 220, h: 420 },
    b: (t) => <g>{E(0, -10, 80, 16, BLUE)}{Bar("M 0 -20 L 0 -250", METAL, 10)}{C(0, -320, 90, "#D6EAF2", 6)}
      <g transform={`rotate(${(t * 900) % 360} 0 -320)`}>{rep([0, 120, 240], (a) => <ellipse cx={0} cy={-370} rx={20} ry={44} fill={BLUE} opacity={0.7} transform={`rotate(${a} 0 -320)`} />)}</g>{C(0, -320, 18, BLUE, 5)}{C(0, -320, 90, "none", 5)}</g> },
  aquarium: { d: "fish tank on a stand", r: "beside", g: { w: 420, h: 520 },
    b: (t) => <g>{R(-190, -250, 380, 250, WOOD_D, 6)}{R(-200, -500, 400, 250, "#9ED0EC", 8)}{P("M -180 -270 Q -150 -340 -130 -270 M 120 -270 Q 150 -360 170 -270", "none", 6)}
      {rep([0, 1, 2], (i) => <g transform={`translate(${-80 + i * 70 + 30 * Math.sin(t + i * 2)} ${-420 + i * 40})`}>{P("M -24 0 Q 0 -18 24 0 Q 0 18 -24 0 Z M 24 0 L 40 -12 L 40 12 Z", [ORANGE, YELLOW, RED][i]!, 4)}</g>)}</g> },
  "potted-plant": { d: "big potted plant", r: "", g: { w: 260, h: 440, cover: true },
    b: () => <g>{rep([-60, -20, 20, 60], (x) => P(`M 0 -160 Q ${x * 3} -340 ${x * 2.2} -420 Q ${x * 1.2} -300 0 -160 Z`, LEAF, 5))}{P("M -90 -170 L 90 -170 L 70 0 L -70 0 Z", TERRA)}{R(-100, -190, 200, 30, "#C8754A", 6)}</g> },
  vase: { d: "tall decorative vase", r: "", g: { w: 160, h: 320 },
    b: () => <g>{P("M -30 -320 L 30 -320 L 26 -280 Q 90 -200 60 -60 Q 40 0 0 0 Q -40 0 -60 -60 Q -90 -200 -26 -280 Z", "#3D6B8F")}{L("M -60 -160 Q 0 -120 60 -160 M -50 -90 Q 0 -60 50 -90", 4, WHITE)}</g> },
  bonsai: { d: "bonsai tree on a stand", r: "beside", g: { w: 340, h: 380 },
    b: () => <g>{R(-110, -150, 220, 150, WOOD_D, 4)}{R(-120, -170, 240, 24, WOOD, 6)}{P("M -100 -200 L 100 -200 L 80 -170 L -80 -170 Z", "#3E6F7A", 5)}
      {Bar("M 0 -200 Q -30 -260 20 -300 Q 60 -330 30 -360", "#7A5232", 14)}{Blobs([[-60, -300, 46], [50, -350, 50], [90, -300, 36]], LEAF, LEAF_D)}</g> },
  "coat-stand": { d: "coat stand with a coat and hat", r: "", g: { w: 220, h: 640 },
    b: () => <g>{Bar("M 0 0 L 0 -620 M -80 0 L 80 0 M -50 -600 L 0 -560 L 50 -600", WOOD_D, 10)}{P("M -40 -560 L 40 -560 L 70 -260 L -70 -260 Z", "#7A5A3A", 6)}{P("M -60 -620 L 60 -620 L 40 -660 L -40 -660 Z", DARK, 5)}</g> },
  globe: { d: "globe on a stand", r: "", g: { w: 220, h: 340 },
    b: () => <g>{P("M -70 0 L 70 0 L 20 -30 L -20 -30 Z", WOOD_D)}{Bar("M 0 -30 L 0 -100", WOOD_D, 10)}{C(0, -210, 100, "#6FB2D8")}{P("M -60 -260 Q -20 -280 0 -240 Q -20 -200 -60 -210 Z M 20 -200 Q 60 -220 70 -170 Q 40 -140 20 -170 Z", LEAF, 4)}<path d="M -40 -120 A 110 110 0 0 1 60 -300" fill="none" stroke={GOLD} strokeWidth={10} /></g> },
  safe: { d: "iron safe", r: "", g: { w: 300, h: 340, seat: 340 },
    b: () => <g>{R(-150, -340, 300, 340, "#4A4F57", 12)}{R(-120, -310, 240, 280, "#5A6068", 6, 5)}{C(0, -170, 50, METAL)}{rep([0, 60, 120, 180, 240, 300], (a) => L(`M ${40 * Math.cos(a / 57.3)} ${-170 + 40 * Math.sin(a / 57.3)} L ${50 * Math.cos(a / 57.3)} ${-170 + 50 * Math.sin(a / 57.3)}`, 3))}{Bar("M 80 -200 L 80 -140", GOLD, 8)}</g> },
  "display-case": { d: "glass display counter (jewellery / shop) — stand behind it", r: "counter seat table_set bg_furniture", g: { w: 700, h: 300, seat: 190, front: true },
    b: () => null,
    f: () => <g>{R(-350, -200, 700, 170, "#CFE8F0", 6)}{rep([-240, -80, 80, 240], (x) => <g>{C(x, -120, 22, GOLD, 4)}{L(`M ${x - 40} -150 L ${x - 10} -190`, 5, "#FFFFFF")}</g>)}{R(-350, -34, 700, 34, WOOD_D, 4)}{R(-360, -214, 720, 20, METAL, 4, 5)}</g> },
  "cash-desk": { d: "shop cash desk with a register", r: "counter seat table_set bg_furniture", g: { w: 520, h: 320, seat: 190, front: true },
    b: () => <g>{P("M 40 -270 L 200 -270 L 220 -200 L 30 -200 Z", "#3A3F47", 6)}{R(70, -330, 110, 60, "#7FC8F0", 4, 5)}</g>,
    f: () => <g>{R(-260, -205, 520, 28, "#8A6A4A", 6)}{R(-245, -177, 490, 177, "#B08A60", 4)}{Planks(-245, -177, 490, 177, 3, true)}</g> },
  "vending-machine": { d: "drinks vending machine", r: "", g: { w: 360, h: 740 },
    b: () => <g>{R(-170, -740, 340, 740, RED, 14)}{R(-140, -700, 200, 420, "#D9EEF6", 6, 5)}{rep([-640, -540, -440, -340], (y) => rep([-120, -70, -20, 30], (x) => R(x, y, 34, 64, [ORANGE, BLUE, GREEN, YELLOW][(x + y) & 3]!, 6, 3)))}
      {R(80, -600, 60, 140, DARK, 6, 4)}{R(-120, -200, 240, 80, DARK, 8)}</g> },
  atm: { d: "ATM cash machine", r: "", g: { w: 300, h: 680 },
    b: () => <g>{R(-140, -680, 280, 680, "#3D6B8F", 14)}{R(-110, -560, 220, 150, "#7FC8F0", 6, 5)}{R(-80, -380, 160, 90, "#D8D8D8", 6, 5)}{R(-60, -250, 120, 16, DARK, 4, 4)}{R(-140, -680, 280, 70, "#2C5DA8", 14)}</g> },
  photocopier: { d: "office photocopier", r: "", g: { w: 420, h: 420 },
    b: () => <g>{R(-200, -360, 400, 360, "#D8D8D8", 10)}{R(-210, -400, 420, 50, "#ECECEC", 8)}{R(-190, -300, 300, 40, "#BFC4C8", 6, 4)}{R(120, -320, 60, 60, "#7FC8F0", 6, 4)}{Planks(-200, -250, 400, 250, 3)}</g> },
  "filing-cabinet": { d: "metal filing cabinet", r: "", g: { w: 240, h: 520, seat: 520 },
    b: () => <g>{R(-120, -520, 240, 520, "#8A939B", 6)}{rep([-500, -370, -240, -110], (y) => <g>{R(-100, y, 200, 110, "#A0A8B0", 4, 4)}{R(-40, y + 20, 80, 16, METAL_D, 4, 3)}</g>)}</g> },
  "baby-crib": { d: "baby crib with bars", r: "beside", g: { w: 460, h: 400, seat: 160 },
    b: () => <g>{R(-220, -180, 440, 40, "#F4E6F0", 10)}{R(-180, -210, 110, 40, WHITE, 18, 5)}</g>,
    f: () => <g>{Bar("M -220 0 L -220 -400 M 220 0 L 220 -400 M -220 -360 L 220 -360 M -220 -140 L 220 -140", "#F2D6A2", 10)}{rep(range(9), (i) => Bar(`M ${-180 + i * 45} -360 L ${-180 + i * 45} -140`, "#F2D6A2", 5))}</g> },
  "dressing-table": { d: "dressing table with a mirror (sit at it)", r: "table seat bg_furniture", g: { w: 460, h: 620, seat: 190, front: true },
    b: () => <g>{E(0, -440, 140, 170, WOOD)}{E(0, -440, 116, 146, "#BFE3F0", 5)}{L("M -50 -520 L 20 -420", 7, "#FFFFFF")}{rep([-120, -80, 120], (x) => R(x, -250, 24, 44, [PINK, PURPLE, GOLD][Math.abs(x) % 3]!, 6, 4))}</g>,
    f: () => <g>{R(-230, -205, 460, 28, WOOD, 6)}{R(-220, -177, 140, 177, WOOD_L, 4)}{R(80, -177, 140, 177, WOOD_L, 4)}{C(-150, -110, 9, GOLD, 4)}{C(150, -110, 9, GOLD, 4)}</g> },
  "clothes-rack": { d: "clothes on a hanging rack / drying rail", r: "", g: { w: 560, h: 600, cover: true },
    b: () => <g>{Bar("M -260 0 L -260 -560 M 260 0 L 260 -560 M -280 -560 L 280 -560", WOOD, 10)}{rep([-190, -60, 70, 190], (x, i) => P(`M ${x - 50} -540 L ${x + 50} -540 L ${x + 60} ${-300 + (i % 2) * 60} L ${x - 60} ${-300 + (i % 2) * 60} Z`, [RED, BLUE, "#E6B24A", "#5FA34A"][i]!, 6))}</g> },
  "bath-bucket": { d: "big water bucket and scoop for washing", r: "beside", g: { w: 260, h: 220 },
    b: () => <g>{P("M -110 -200 L 110 -200 L 90 0 L -90 0 Z", BLUE)}{E(0, -200, 110, 20, "#9ED0EC", 6)}{Bar("M 40 -220 L 110 -300", "#E8C24A", 8)}{E(30, -214, 26, 12, "#E8C24A", 5)}</g> },
  "shoe-rack": { d: "shoe rack by the door", r: "", g: { w: 380, h: 220 },
    b: () => <g>{R(-180, -200, 360, 200, WOOD, 6)}{L("M -180 -100 L 180 -100", 5)}{rep([-140, -40, 60], (x) => <g>{E(x + 30, -120, 40, 16, DARK, 4)}{E(x + 30, -20, 40, 16, ["#C8352E", "#3D6B8F", "#E6B24A"][(x + 140) / 100]!, 4)}</g>)}</g> },
  radio: { d: "old radio on a small table", r: "beside", g: { w: 280, h: 440 },
    b: () => <g>{Legs([-110, 110], -240, WOOD_D, 10)}{R(-130, -250, 260, 20, WOOD, 4, 5)}{R(-110, -440, 220, 190, "#8B5E34", 22)}{R(-90, -420, 110, 140, "#D9C29A", 10, 5)}{rep([-400, -370, -340, -310], (y) => L(`M -84 ${y} L 14 ${y}`, 3))}{C(60, -380, 22, GOLD, 5)}{C(60, -310, 16, GOLD, 4)}</g> },
  television: { d: "flat-screen TV on a low cabinet", r: "beside bg_furniture", g: { w: 560, h: 500 },
    b: () => <g>{R(-270, -170, 540, 170, WOOD_D, 6)}{Planks(-270, -170, 540, 170, 3, true)}{R(-240, -500, 480, 290, DARK, 10)}{R(-224, -484, 448, 258, "#5E8FB8", 0, 0)}{R(-30, -210, 60, 40, DARK, 4, 5)}</g> },
  sofa2: { d: "long modern sofa (three seats)", r: "seat seat_front chair pillow_left bg_furniture", g: { w: 760, h: 320, seat: 125 },
    b: () => <g>{R(-380, -320, 760, 220, "#B98A4E", 40)}{rep([-250, 0, 250], (x) => R(x - 118, -160, 236, 70, "#CFA166", 24))}{R(-400, -240, 90, 200, "#B98A4E", 36)}{R(310, -240, 90, 200, "#B98A4E", 36)}{Legs([-340, 340], -40, DARK, 10)}</g> },
  "hand-basin": { d: "wash basin on a stand with a mirror", r: "beside", g: { w: 300, h: 640 },
    b: () => <g>{R(-90, -640, 180, 220, "#BFE3F0", 12)}{P("M -130 -330 L 130 -330 Q 120 -250 0 -240 Q -120 -250 -130 -330 Z", WHITE)}{Bar("M 0 -250 L 0 0", WHITE, 30)}{Bar("M 0 -330 L 0 -370 L 40 -370", METAL, 8)}</g> },
  toilet: { d: "toilet", r: "seat seat_front", g: { w: 260, h: 400, seat: 120 },
    b: () => <g>{R(-110, -400, 120, 180, WHITE, 16)}{P("M -120 -140 L 120 -140 Q 110 -40 40 -30 L 40 0 L -60 0 L -60 -40 Q -120 -60 -120 -140 Z", WHITE)}{E(0, -140, 120, 20, "#F2F2F2", 6)}</g> },
};

/** things on the wall (drawn at their height on the wall; base = the floor below them) */
Object.assign(HOME, {
  "wall-picture": { d: "framed picture hanging on the wall", r: "noblock", g: { w: 300, h: 640 },
    b: () => <g>{R(-130, -640, 260, 190, WOOD_D, 6)}{R(-110, -620, 220, 150, "#BFDCEB", 2, 4)}{P("M -110 -470 L -40 -560 L 10 -510 L 60 -580 L 110 -470 Z", LEAF, 4)}{C(60, -590, 16, YELLOW, 3)}</g> },
  "wall-clock": { d: "round clock on the wall", r: "noblock", g: { w: 160, h: 640 },
    b: (t: number) => <g>{C(0, -560, 70, WHITE)}{C(0, -560, 70, "none", 9)}{L(`M 0 -560 L ${36 * Math.sin(t / 3)} ${-560 - 36 * Math.cos(t / 3)}`, 6)}{L("M 0 -560 L 0 -610", 5)}</g> },
  "wall-calendar": { d: "tear-off calendar on the wall (lịch treo tường)", r: "noblock", g: { w: 160, h: 620 },
    b: () => <g>{R(-60, -620, 120, 170, WHITE, 4)}{R(-60, -620, 120, 40, RED, 4)}{L("M -36 -540 L 36 -540 M -36 -510 L 36 -510 M -36 -480 L 10 -480", 5)}</g> },
  "wall-shelf": { d: "small shelf on the wall with jars and books", r: "noblock", g: { w: 360, h: 600 },
    b: () => <g>{R(-170, -470, 340, 20, WOOD, 4, 5)}{books(-150, -560, 130, 90)}{R(20, -540, 50, 70, "#C9A86A", 10, 5)}{R(90, -520, 50, 50, "#7FA6A0", 10, 5)}</g> },
  "hanging-lamp": { d: "lamp hanging from the ceiling", r: "noblock", g: { w: 220, h: 1000 },
    b: (_t, _v, night) => <g>{night && Glow(0, -700, 260, "#FFD878", 1.35)}{night && <path d="M -85 -720 L -220 -20 L 220 -20 L 85 -720 Z" fill="#FFE9A0" opacity={0.16} />}{L("M 0 -1000 L 0 -820", 5)}{P("M -90 -720 Q 0 -860 90 -720 Z", "#E8C24A")}<ellipse cx={0} cy={-720} rx={90} ry={14} fill="#FFF3B0" stroke={INK} strokeWidth={5} /></g> },
  "wall-scroll": { d: "hanging calligraphy scroll / Tết couplets", r: "noblock", g: { w: 200, h: 700 },
    b: () => <g>{R(-60, -680, 120, 300, RED, 2, 5)}{Bar("M -76 -680 L 76 -680 M -70 -380 L 70 -380", WOOD_D, 8)}{L("M -20 -640 L 20 -600 M -20 -560 L 20 -560 M 0 -520 L 0 -440", 6, GOLD)}</g> },
} satisfies Record<string, PropDef>);
