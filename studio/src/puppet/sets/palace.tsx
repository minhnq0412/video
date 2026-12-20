/** Palaces, temples, castles, myth and fairy-tale pieces. */
import React from "react";
import { Bar, Blobs, C, CREAM, DARK, E, Flame, GOLD, GREEN, INK, L, LEAF, LEAF_D, METAL, METAL_D, ORANGE, P, PURPLE, type PropDef, R, RED, RED_D, Roof,
  STONE, STONE_D, STONE_L, Steam, TERRA, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, range, rep } from "./kit";

const LACQ = "#A8342A", LACQ_D = "#7A221C";

export const PALACE: Record<string, PropDef> = {
  "red-pillar": { d: "red lacquered palace / temple pillar with a stone base", r: "bg_furniture", g: { w: 180, h: 1100, cover: true },
    b: () => <g>{R(-60, -1060, 120, 1000, LACQ, 4)}{L("M -30 -1040 L -30 -80", 4, LACQ_D)}{R(-80, -80, 160, 80, STONE_L, 10)}{R(-76, -1100, 152, 50, GOLD, 6)}{L("M -60 -900 Q 0 -860 60 -900 M -60 -870 Q 0 -830 60 -870", 5, GOLD)}</g> },
  "dragon-pillar": { d: "pillar with a golden dragon coiled around it", r: "bg_furniture", g: { w: 220, h: 1100, cover: true },
    b: () => <g>{R(-60, -1060, 120, 1000, LACQ, 4)}<path d="M -70 -160 Q 80 -260 -70 -400 Q 80 -540 -70 -680 Q 80 -820 0 -960" fill="none" stroke={INK} strokeWidth={44} strokeLinecap="round" />
      <path d="M -70 -160 Q 80 -260 -70 -400 Q 80 -540 -70 -680 Q 80 -820 0 -960" fill="none" stroke={GOLD} strokeWidth={30} strokeLinecap="round" />{C(0, -980, 40, GOLD)}{C(14, -990, 7, INK, 0)}{R(-80, -80, 160, 80, STONE_L, 10)}</g> },
  banner: { d: "tall hanging banner / flag (golden or red)", r: "noblock", g: { w: 200, h: 1000 },
    b: (t) => <g>{Bar("M -90 -960 L 90 -960", WOOD_D, 10)}<path d={`M -70 -960 L 70 -960 L 70 -420 L 0 ${-360 + 10 * Math.sin(t * 2)} L -70 -420 Z`} fill="#D9A93B" stroke={INK} strokeWidth={6} />{C(0, -760, 40, RED, 5)}{L("M -50 -560 L 50 -560 M -50 -520 L 50 -520", 4, RED_D)}</g> },
  "war-banner": { d: "army war banner on a pole", r: "", g: { w: 300, h: 1000 },
    b: (t) => <g>{Bar("M 0 0 L 0 -980", WOOD_D, 12)}<path d={`M 6 -960 L 230 ${-940 + 10 * Math.sin(t * 3)} L 200 -800 L 230 ${-660 + 10 * Math.sin(t * 3 + 1)} L 6 -680 Z`} fill={RED} stroke={INK} strokeWidth={6} />{C(100, -820, 40, YELLOW, 5)}{P("M -16 -980 L 0 -1030 L 16 -980 Z", METAL, 5)}</g> },
  "royal-throne": { d: "golden royal throne on a dais with a dragon back", r: "seat seat_front chair", g: { w: 520, h: 760, seat: 230 },
    b: () => <g>{R(-260, -110, 520, 110, LACQ_D, 4)}{R(-240, -170, 480, 60, LACQ, 4)}{P("M -170 -720 Q 0 -800 170 -720 L 170 -330 L -170 -330 Z", GOLD)}{P("M -120 -680 Q 0 -730 120 -680 L 120 -380 L -120 -380 Z", LACQ)}
      {C(0, -560, 50, GOLD, 5)}{R(-200, -340, 400, 110, GOLD, 10)}{R(-220, -260, 60, 100, GOLD, 10)}{R(160, -260, 60, 100, GOLD, 10)}</g> },
  "throne-dais": { d: "raised stone dais with steps in a throne hall (stand on it)", r: "seat", g: { w: 760, h: 200, seat: 180, top: 180 },
    b: () => <g>{rep(range(3), (i) => R(-380 + i * 60, -60 * (i + 1), 760 - i * 120, 60, i % 2 ? "#C9B894" : "#D8C7A4", 2))}{L("M -380 -2 L 380 -2", 4, LACQ)}</g> },
  "bronze-urn": { d: "big bronze ritual urn / cauldron (đỉnh)", r: "beside", g: { w: 340, h: 420 },
    b: (t) => <g>{P("M -150 -300 Q -170 -80 -80 -60 L 80 -60 Q 170 -80 150 -300 Z", "#8A6A2E")}{rep([-100, 0, 100], (x) => Bar(`M ${x} -60 L ${x * 1.1} 0`, "#6A4E1E", 14))}{Bar("M -150 -300 L -170 -370 M 150 -300 L 170 -370", "#8A6A2E", 12)}{L("M -150 -200 L 150 -200", 5, GOLD)}{Steam(t, 0, -320, 1)}</g> },
  "temple-gate": { d: "temple / pagoda gate (tam quan) with curved roofs", r: "bg_furniture", g: { w: 900, h: 900 },
    b: () => <g>{R(-420, -520, 140, 520, CREAM, 4)}{R(280, -520, 140, 520, CREAM, 4)}{R(-280, -620, 560, 620, CREAM, 4)}{P("M -160 0 L -160 -380 Q 0 -480 160 -380 L 160 0 Z", "#3A2A20")}
      {Roof(-320, 320, -620, 170, "#6A4A3A", 60)}{Roof(-460, -260, -520, 90, "#6A4A3A", 30)}{Roof(260, 460, -520, 90, "#6A4A3A", 30)}{R(-80, -600, 160, 60, LACQ, 4, 5)}</g> },
  pagoda: { d: "multi-tiered pagoda tower", r: "bg_furniture", g: { w: 520, h: 1200, cover: true },
    b: () => <g>{rep(range(5), (i) => { const w = 220 - i * 28, y = -i * 210; return <g>{R(-w * 0.7, y - 200, w * 1.4, 200, i % 2 ? CREAM : "#E8DCC2", 4)}{R(-26, y - 140, 52, 80, LACQ_D, 6, 4)}{Roof(-w * 1.15, w * 1.15, y - 170, 70, "#6A4A3A", 70)}</g>; })}{Bar("M 0 -1060 L 0 -1200", GOLD, 10)}</g> },
  "buddha-statue": { d: "seated Buddha statue", r: "beside", g: { w: 460, h: 700 },
    b: () => <g>{R(-210, -140, 420, 140, STONE_L, 6)}{P("M -200 -140 Q -220 -280 -120 -300 Q 0 -340 120 -300 Q 220 -280 200 -140 Z", GOLD)}{P("M -110 -300 L -90 -480 L 90 -480 L 110 -300 Z", GOLD)}{C(0, -560, 90, GOLD)}{C(0, -660, 36, GOLD, 5)}{L("M -40 -560 Q -24 -548 -10 -560 M 10 -560 Q 24 -548 40 -560 M -20 -520 Q 0 -510 20 -520", 4)}<ellipse cx={0} cy={-560} rx={180} ry={180} fill="none" stroke={GOLD} strokeWidth={6} opacity={0.6} /></g> },
  "lotus-lamp": { d: "lotus-shaped oil lamp on a stand (temple)", r: "", g: { w: 180, h: 480 },
    b: (t) => <g>{Bar("M 0 0 L 0 -340 M -60 0 L 60 0", GOLD, 10)}{rep([-1, 0, 1], (k) => P(`M 0 -340 Q ${k * 60 - 20} -380 ${k * 40} -420 Q ${k * 60 + 20} -380 0 -340 Z`, k ? "#F4A6B8" : "#F07A9C", 4))}<Flame t={t} y={-420} k={0.22} /></g> },
  "stone-lantern": { d: "Japanese stone lantern (tōrō)", r: "", g: { w: 260, h: 560 },
    b: () => <g>{R(-90, -60, 180, 60, STONE, 6)}{R(-30, -280, 60, 220, STONE, 4)}{R(-100, -340, 200, 60, STONE, 6)}{R(-70, -450, 140, 110, "#FFE9A0", 4)}{L("M 0 -450 L 0 -340", 5)}{P("M -130 -450 L 130 -450 L 60 -520 L -60 -520 Z", STONE)}{C(0, -540, 20, STONE, 5)}</g> },
  torii: { d: "Japanese red torii gate", r: "bg_furniture", g: { w: 760, h: 820 },
    b: () => <g>{Bar("M -260 0 L -240 -700 M 260 0 L 240 -700", "#C8402F", 36)}{P("M -380 -720 Q 0 -790 380 -720 L 380 -680 Q 0 -740 -380 -680 Z", "#C8402F")}{R(-380, -800, 760, 40, DARK, 10)}{R(-300, -600, 600, 40, "#C8402F", 4)}{R(-40, -680, 80, 80, DARK, 4, 5)}</g> },
  "castle-tower": { d: "round castle tower with battlements", r: "bg_furniture", g: { w: 440, h: 1100, cover: true },
    b: () => <g>{R(-180, -900, 360, 900, "#B9AE98", 4)}{rep(range(4), (i) => R(-200 + i * 115, -980, 70, 90, "#B9AE98", 0, 5))}{R(-200, -910, 400, 30, "#A89C84", 4)}{P("M -40 -620 L -40 -720 Q 0 -770 40 -720 L 40 -620 Z", DARK, 5)}{P("M -70 0 L -70 -240 Q 0 -320 70 -240 L 70 0 Z", WOOD_D)}
      {rep(range(9), (i) => rep(range(3), (j) => <rect x={-170 + j * 120 + (i % 2) * 50} y={-880 + i * 95} width={100} height={80} fill="none" stroke="#968A74" strokeWidth={3} />))}</g> },
  drawbridge: { d: "castle gate with a lowered drawbridge and chains", r: "bg_furniture", g: { w: 760, h: 900 },
    b: () => <g>{R(-380, -900, 760, 900, "#B9AE98", 4)}{P("M -200 0 L -200 -480 Q 0 -640 200 -480 L 200 0 Z", "#2A2220")}{rep(range(5), (i) => L(`M ${-160 + i * 80} -520 L ${-160 + i * 80} -300`, 8, METAL_D))}{L("M -200 -480 L -320 -60 M 200 -480 L 320 -60", 6)}{R(-220, -60, 440, 60, WOOD, 4)}</g> },
  "knight-armor": { d: "suit of armour on a stand", r: "", g: { w: 260, h: 640 },
    b: () => <g>{R(-60, -40, 120, 40, WOOD_D, 4)}{Bar("M -30 -40 L -30 -260 M 30 -40 L 30 -260", METAL, 26)}{P("M -90 -260 L 90 -260 L 80 -480 L -80 -480 Z", METAL)}{C(0, -560, 70, METAL)}{R(-50, -580, 100, 20, DARK, 4, 4)}{Bar("M -110 -470 L -130 -280 M 110 -470 L 130 -280", METAL, 22)}{Bar("M 160 -600 L 160 -40", METAL_D, 6)}</g> },
  "weapon-rack": { d: "rack of spears and swords", r: "", g: { w: 460, h: 640 },
    b: () => <g>{Bar("M -200 0 L -200 -480 M 200 0 L 200 -480 M -220 -440 L 220 -440 M -220 -120 L 220 -120", WOOD_D, 12)}{rep([-140, -70, 0, 70, 140], (x, i) => i % 2 ? <g>{Bar(`M ${x} -60 L ${x} -540`, METAL, 6)}{P(`M ${x - 12} -540 L ${x} -600 L ${x + 12} -540 Z`, METAL, 4)}</g> : <g>{Bar(`M ${x} -100 L ${x} -620`, WOOD, 8)}{P(`M ${x - 14} -620 L ${x} -680 L ${x + 14} -620 Z`, METAL, 4)}</g>)}</g> },
  "treasure-pile": { d: "pile of gold coins, jewels and treasure", r: "beside", g: { w: 520, h: 260 },
    b: () => <g>{P("M -250 0 Q -200 -200 0 -240 Q 200 -200 250 0 Z", GOLD)}{rep(range(14), (i) => C(-200 + (i * 37) % 400, -30 - ((i * 53) % 180), 18, i % 4 ? "#E8C24A" : "#F2D86A", 4))}{rep([[-80, -150, RED], [60, -120, "#3EA0D8"], [140, -60, "#5FC46A"]] as const, ([x, y, c]) => P(`M ${x} ${y - 20} L ${x + 18} ${y} L ${x} ${y + 20} L ${x - 18} ${y} Z`, c, 4))}</g> },
  "magic-mirror": { d: "ornate magic mirror on the wall / stand", r: "beside", g: { w: 320, h: 760 },
    b: (t) => <g>{Bar("M 0 0 L 0 -200 M -80 0 L 80 0", GOLD, 12)}{E(0, -470, 140, 230, GOLD)}{E(0, -470, 110, 200, "#9AC8E0", 5)}<ellipse cx={0} cy={-470} rx={110} ry={200} fill="#FFFFFF" opacity={0.15 + 0.1 * Math.sin(t * 2)} />{C(0, -710, 26, PURPLE, 5)}</g> },
  "cauldron": { d: "witch's bubbling cauldron over a fire", r: "beside", g: { w: 380, h: 420 },
    b: (t) => <g><Flame t={t} y={-10} k={0.6} />{P("M -170 -260 Q -190 -40 0 -40 Q 190 -40 170 -260 Z", "#2F3A38")}{E(0, -260, 170, 30, "#5FC46A")}{rep([0, 1, 2], (i) => C(-60 + i * 60, -270 - ((t * 60 + i * 30) % 80), 14 - ((t * 10 + i * 5) % 10), "#8FE08A", 3))}{Bar("M -170 -250 L -200 -270 M 170 -250 L 200 -270", "#2F3A38", 10)}</g> },
  "crystal-ball": { d: "fortune teller's crystal ball on a small round table", r: "table seat", g: { w: 400, h: 400, seat: 190, front: true },
    b: () => null,
    f: (t) => <g>{E(0, -180, 190, 30, PURPLE)}{P("M -190 -180 Q -200 -60 -150 0 L 150 0 Q 200 -60 190 -180 Z", "#5A3A6A")}{C(-120, -240, 50, "#B8D8F0")}<circle cx={-120} cy={-240} r={34} fill="#E0C8F8" opacity={0.4 + 0.3 * Math.sin(t * 2)} />{R(-156, -200, 72, 18, GOLD, 6, 5)}</g> },
  "magic-portal": { d: "glowing magic portal / gateway", r: "", g: { w: 600, h: 860 },
    b: (t) => <g>{E(0, -430, 260, 400, "#2A1A4A")}{rep([0, 1, 2], (i) => <ellipse cx={0} cy={-430} rx={240 - i * 60 + 10 * Math.sin(t * 3 + i)} ry={380 - i * 90} fill="none" stroke={["#8A5AE0", "#5AC8F0", "#E0B8F8"][i]} strokeWidth={14} />)}{E(0, -430, 260, 400, "none")}</g> },
  "giant-egg": { d: "giant magic egg / dragon egg", r: "", g: { w: 300, h: 420 },
    b: () => <g>{P("M 0 -420 Q 150 -400 140 -150 Q 120 0 0 0 Q -120 0 -140 -150 Q -150 -400 0 -420 Z", "#E8DCC2")}{rep([[-60, -300], [40, -200], [-30, -110], [70, -340]] as const, ([x, y]) => E(x, y, 26, 18, "#7FA858", 4))}</g> },
  "fairy-mushroom-house": { d: "tiny fairy-tale mushroom house", r: "", g: { w: 420, h: 520 },
    b: () => <g>{R(-110, -280, 220, 280, CREAM, 30)}{P("M -210 -260 Q 0 -560 210 -260 Z", RED)}{rep([[-110, -340], [20, -420], [120, -330]] as const, ([x, y]) => C(x, y, 22, WHITE, 4))}{P("M -40 0 L -40 -120 Q 0 -160 40 -120 L 40 0 Z", WOOD_D)}{C(60, -190, 24, "#9AC8E0", 5)}</g> },
  "gingerbread-house": { d: "candy / gingerbread house (fairy tale)", r: "bg_furniture", g: { w: 640, h: 700, cover: true },
    b: () => <g>{R(-260, -420, 520, 420, "#B8763A", 4)}{P("M -320 -400 L 0 -680 L 320 -400 Z", "#F4E6E0")}{rep(range(8), (i) => C(-260 + i * 75, -410, 22, [RED, "#5FC46A", YELLOW, PINKISH][i % 4]!, 4))}{P("M -60 0 L -60 -200 Q 0 -260 60 -200 L 60 0 Z", "#F07A8C")}{R(-210, -330, 110, 110, "#F2D86A", 6, 5)}{R(100, -330, 110, 110, "#F2D86A", 6, 5)}</g> },
  "wishing-well": { d: "fairy-tale wishing well with a little roof", r: "beside", g: { w: 400, h: 620 },
    b: () => <g>{R(-170, -200, 340, 200, STONE_L, 4)}{rep(range(3), (i) => L(`M -170 ${-60 - i * 50} L 170 ${-60 - i * 50}`, 3))}{Bar("M -150 -200 L -150 -480 M 150 -200 L 150 -480", WOOD, 12)}{P("M -210 -460 L 0 -620 L 210 -460 Z", "#8E4A2E")}{Bar("M -150 -390 L 150 -390", WOOD_D, 10)}{L("M 0 -390 L 0 -260", 4)}{R(-26, -270, 52, 50, WOOD, 6, 4)}</g> },
  "dragon-statue": { d: "stone dragon statue coiling on a pedestal (guardian)", r: "beside", g: { w: 560, h: 640 },
    b: () => <g>{R(-240, -110, 480, 110, STONE, 6)}{R(-260, -130, 520, 26, STONE_L, 4)}
      <path d="M -200 -140 Q -260 -260 -140 -300 Q 0 -340 60 -250 Q 120 -170 200 -230 Q 260 -280 200 -380 Q 160 -440 200 -500" fill="none" stroke={INK} strokeWidth={74} strokeLinecap="round" />
      <path d="M -200 -140 Q -260 -260 -140 -300 Q 0 -340 60 -250 Q 120 -170 200 -230 Q 260 -280 200 -380 Q 160 -440 200 -500" fill="none" stroke="#8FA09A" strokeWidth={58} strokeLinecap="round" />
      {rep([[-180, -300], [-60, -330], [60, -260], [180, -210], [230, -320]] as const, ([x, y]) => P(`M ${x - 14} ${y - 26} L ${x} ${y - 60} L ${x + 14} ${y - 26} Z`, "#7A8A84", 4))}
      {P("M 170 -510 Q 200 -600 280 -580 L 330 -540 L 280 -520 Q 300 -480 250 -470 Q 200 -460 170 -510 Z", "#8FA09A")}{C(262, -548, 8, INK, 0)}
      {L("M 210 -580 Q 180 -650 140 -660 M 230 -590 Q 230 -660 200 -690", 5)}{L("M 300 -526 Q 350 -500 370 -520", 4)}{rep([-140, 0, 120], (x) => L(`M ${x - 16} -300 q 16 14 32 0`, 3))}</g> },
  "stone-lion": { d: "stone guardian lion on a pedestal", r: "beside", g: { w: 320, h: 520 },
    b: () => <g>{R(-140, -180, 280, 180, STONE_L, 6)}{P("M -100 -180 L -100 -340 Q -100 -440 0 -460 Q 100 -440 100 -340 L 100 -180 Z", STONE)}{Blobs([[-60, -420, 50], [0, -450, 52], [60, -420, 50]], STONE_D, STONE_D, 5)}{C(0, -380, 54, STONE)}{C(-20, -390, 8, INK, 0)}{C(20, -390, 8, INK, 0)}</g> },
  "gong": { d: "big gong on a wooden frame", r: "beside", g: { w: 460, h: 640 },
    b: (t) => <g>{Bar("M -200 0 L -200 -620 M 200 0 L 200 -620 M -230 -600 L 230 -600", WOOD_D, 16)}<g transform={`rotate(${2 * Math.sin(t * 3)} 0 -600)`}>{L("M -60 -600 L -60 -520 M 60 -600 L 60 -520", 4)}{C(0, -360, 170, GOLD)}{C(0, -360, 60, "#E8C24A", 5)}</g></g> },
  "coffin": { d: "wooden coffin (someone can lie in it)", r: "inside pillow_left", g: { w: 640, h: 200, seat: 60 },
    b: () => <g>{P("M -310 -170 L 300 -170 L 320 -150 L -320 -150 Z", "#4A2E18", 5)}</g>,
    f: () => <g>{P("M -320 -150 L 320 -150 L 300 0 L -300 0 Z", "#6E4524")}{L("M -280 -76 L 280 -76", 4)}{rep([-220, 220], (x) => R(x - 20, -110, 40, 60, GOLD, 4, 4))}</g> },
  "tombstone-cross": { d: "gravestone with a cross", r: "beside", g: { w: 240, h: 460 },
    b: () => <g>{R(-90, -60, 180, 60, STONE_D, 4)}{P("M -30 -60 L -30 -300 L -100 -300 L -100 -360 L -30 -360 L -30 -440 L 30 -440 L 30 -360 L 100 -360 L 100 -300 L 30 -300 L 30 -60 Z", STONE)}</g> },
  "pyramid": { d: "Egyptian pyramid (far background)", r: "bg_furniture noblock", g: { w: 1200, h: 700 },
    b: () => <g>{P("M -600 0 L 0 -700 L 600 0 Z", "#E2C285")}{P("M 0 -700 L 600 0 L 140 0 Z", "#C9A86A")}{rep(range(9), (i) => L(`M ${-600 + i * 66} ${-i * 77} L ${600 - i * 66} ${-i * 77}`, 3, "#B8975A"))}</g> },
  sphinx: { d: "sphinx statue (lion body, pharaoh head)", r: "bg_furniture", g: { w: 940, h: 580 },
    b: () => <g>{R(-460, -60, 920, 60, "#C9A86A", 4)}{P("M -420 -60 L -420 -180 Q -400 -260 -260 -270 L 160 -270 Q 220 -260 240 -200 L 240 -60 Z", "#D8B878")}
      {P("M 120 -60 L 120 -140 L 440 -140 Q 470 -120 440 -100 L 440 -60 Z", "#D8B878")}{L("M 300 -100 L 420 -100 M 300 -120 L 420 -120", 3, "#B8975A")}
      {P("M 90 -260 L 70 -460 Q 160 -560 250 -460 L 230 -260 L 270 -140 L 50 -140 Z", "#E2C285")}{rep(range(6), (i) => L(`M ${80 + i * 4} ${-440 + i * 50} L ${60 - i * 2} ${-420 + i * 50}`, 6, "#3D6B8F"))}{rep(range(6), (i) => L(`M ${240 - i * 4} ${-440 + i * 50} L ${262 + i * 2} ${-420 + i * 50}`, 6, "#3D6B8F"))}
      {P("M 110 -440 Q 160 -470 210 -440 L 200 -320 Q 160 -290 120 -320 Z", "#D8B878")}{L("M 132 -400 L 150 -400 M 172 -400 L 190 -400 M 150 -340 L 170 -340", 5)}{L("M -400 -180 Q -340 -150 -360 -100", 5, "#B8975A")}</g> },
  "obelisk": { d: "stone obelisk with carvings", r: "", g: { w: 200, h: 1000 },
    b: () => <g>{P("M -70 0 L -50 -880 L 0 -980 L 50 -880 L 70 0 Z", "#D8C7A4")}{rep(range(6), (i) => L(`M -20 ${-160 - i * 120} L 20 ${-160 - i * 120} M 0 ${-200 - i * 120} L 0 ${-120 - i * 120}`, 4, "#A8987A"))}</g> },
  "roman-column": { d: "broken ancient column ruin", r: "", g: { w: 260, h: 600 },
    b: () => <g>{R(-110, -60, 220, 60, STONE_L, 6)}{P("M -80 -60 L -80 -540 L -30 -580 L 20 -520 L 80 -560 L 80 -60 Z", "#E6DFD0")}{rep([-40, 0, 40], (x) => L(`M ${x} -500 L ${x} -80`, 3))}</g> },
  "ruined-wall": { d: "crumbling ruined stone wall (church / temple ruins)", r: "bg_furniture", g: { w: 900, h: 700, cover: true, seat: 320, top: 320 },
    b: () => <g>{P("M -440 0 L -440 -640 L -300 -680 L -260 -520 L -120 -560 L -60 -320 L 80 -360 L 140 -560 L 300 -600 L 440 -460 L 440 0 Z", "#C2B8A4")}{P("M -300 -120 L -300 -400 Q -220 -480 -140 -400 L -140 -120 Z", "#5A524A")}{rep(range(6), (i) => L(`M -440 ${-100 * (i + 1)} L 440 ${-100 * (i + 1)}`, 3, "#9A907E"))}{Blobs([[300, -600, 50], [380, -560, 40]], LEAF, LEAF_D, 5)}</g> },
};
const PINKISH = "#F4A6B8";
