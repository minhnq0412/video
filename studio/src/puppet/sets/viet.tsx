/** Vietnamese village / street life. */
import React from "react";
import { BAMBOO, BAMBOO_D, Bar, Blobs, C, CLAY, INK, CLOTH, CREAM, DARK, E, Flame, GOLD, L, LEAF, LEAF_D, Legs, METAL, METAL_D, ORANGE, P, PAPER, Planks,
  type PropDef, R, RED, RED_D, Roof, STONE, STONE_D, STONE_L, STRAW, Steam, TERRA, WATER, WHITE, WOOD, WOOD_D, WOOD_L, Weave, YELLOW, range, rep } from "./kit";
import { Glow } from "./mat";

/** a woven bamboo dome (nơm, lồng gà) of radius rx, height h */
const Dome = (rx: number, h: number, fill = BAMBOO) => (
  <g><path d={`M ${-rx} 0 Q ${-rx} ${-h * 1.3} 0 ${-h} Q ${rx} ${-h * 1.3} ${rx} 0 Z`} fill={fill} opacity={0.35} />
    <clipPath id={`dome${rx}${h}`}><path d={`M ${-rx} 0 Q ${-rx} ${-h * 1.3} 0 ${-h} Q ${rx} ${-h * 1.3} ${rx} 0 Z`} /></clipPath>
    <g clipPath={`url(#dome${rx}${h})`}>{rep(range(Math.ceil((2 * rx) / 34)), (i) => L(`M ${-rx + i * 34} 0 L ${-rx + i * 34} ${-h * 1.2}`, 7, BAMBOO_D))}
      {rep(range(Math.ceil(h / 34)), (i) => L(`M ${-rx} ${-i * 34} L ${rx} ${-i * 34}`, 7, BAMBOO_D))}</g>
    {P(`M ${-rx} 0 Q ${-rx} ${-h * 1.3} 0 ${-h} Q ${rx} ${-h * 1.3} ${rx} 0 Z`, "none")}{Bar(`M ${-rx} -4 L ${rx} -4`, BAMBOO_D, 8)}</g>
);
const Post = (x: number, top: number, c = BAMBOO) => <g>{Bar(`M ${x} 0 L ${x} ${-top}`, c, 16)}{rep(range(Math.floor(top / 120)), (i) => L(`M ${x - 12} ${-(i + 1) * 120} L ${x + 12} ${-(i + 1) * 120}`, 4, BAMBOO_D))}</g>;

export const VIET: Record<string, PropDef> = {
  hammock: { d: "hammock (võng) strung between two posts (lie / sit on it)", r: "seat seat_front pillow_left", g: { w: 760, h: 460, seat: 210 },
    b: (t) => <g>{Post(-360, 440, WOOD)}{Post(360, 440, WOOD)}<g transform={`rotate(${1.5 * Math.sin(t * 1.3)} 0 -420)`}>
      {L("M -350 -400 L -260 -260 M 350 -400 L 260 -260", 4)}{P("M -270 -270 Q 0 -120 270 -270 Q 0 -200 -270 -270 Z", "#C8402F", 6)}{L("M -200 -230 Q 0 -150 200 -230", 3, "#F2D06A")}</g></g> },
  "bamboo-bed": { d: "bamboo bed / daybed (chõng tre) to sit or lie on", r: "seat seat_front chair pillow_left", g: { w: 660, h: 150, seat: 140 },
    b: () => <g>{Legs([-290, -100, 100, 290], -130, BAMBOO_D, 14)}{R(-320, -150, 640, 26, BAMBOO, 10)}{rep(range(15), (i) => L(`M ${-310 + i * 44} -148 L ${-310 + i * 44} -126`, 3, BAMBOO_D))}{Bar("M -300 -70 L 300 -70", BAMBOO, 8)}</g> },
  "plank-bed": { d: "wooden plank bed / platform (phản, sập gụ)", r: "seat seat_front chair pillow_left", g: { w: 720, h: 170, seat: 160 },
    b: () => <g>{R(-350, -170, 700, 40, WOOD_D, 6)}{R(-330, -130, 660, 110, "#5A3A22", 4)}{rep([-220, 0, 220], (x) => P(`M ${x - 60} -110 Q ${x} -60 ${x + 60} -110`, "none", 5))}{Legs([-320, 320], -20, "#4A2E18", 16)}</g> },
  mat: { d: "woven sleeping / sitting mat on the floor (chiếu)", r: "seat", g: { w: 640, h: 30, seat: 12 },
    b: () => <g>{P("M -300 -24 L 300 -24 L 330 0 L -330 0 Z", "#E8D28A", 5)}{rep(range(11), (i) => L(`M ${-290 + i * 58} -22 L ${-318 + i * 64} -2`, 2.5, "#B89A4A"))}{L("M -320 -6 L 320 -6", 3, RED)}</g> },
  "water-jar": { d: "big glazed water jar (chum, vại)", r: "", g: { w: 300, h: 340, cover: true },
    b: () => <g>{P("M -80 -330 L 80 -330 L 90 -300 Q 170 -220 140 -80 Q 110 0 0 0 Q -110 0 -140 -80 Q -170 -220 -90 -300 Z", "#7A4A2E")}{E(0, -330, 90, 18, "#5A3420")}{L("M -140 -180 Q 0 -150 140 -180", 4, "#A66A3E")}{E(0, -346, 96, 16, WOOD, 5)}</g> },
  "rice-mortar": { d: "wooden rice mortar with a pestle (cối giã gạo)", r: "beside", g: { w: 280, h: 420 },
    b: (t) => <g>{P("M -110 -200 L 110 -200 L 80 -20 L 100 0 L -100 0 L -80 -20 Z", WOOD)}{E(0, -200, 110, 20, "#5A3A22")}<g transform={`translate(0 ${-30 * Math.abs(Math.sin(t * 3))})`}>{Bar("M 0 -190 L 0 -420", WOOD_L, 22)}</g></g> },
  hearth: { d: "cooking pot on a three-stone hearth with fire (bếp kiềng)", r: "beside", g: { w: 320, h: 300 },
    b: (t) => <g><Flame t={t} y={-20} k={0.7} /><Flame t={t + 1} x={-50} y={-10} k={0.45} />{rep([-110, 0, 110], (x) => P(`M ${x - 30} 0 L ${x - 20} -90 L ${x + 20} -90 L ${x + 30} 0 Z`, STONE_D, 5))}
      {P("M -120 -100 L 120 -100 Q 116 -200 0 -210 Q -116 -200 -120 -100 Z", "#3A3A3E")}{Bar("M -130 -100 L 130 -100", DARK, 10)}{Steam(t, 0, -220, 0.8)}</g> },
  "clay-stove": { d: "small clay charcoal stove (bếp lò) with a kettle", r: "beside", g: { w: 220, h: 300 },
    b: (t) => <g>{P("M -80 -140 L 80 -140 L 66 0 L -66 0 Z", CLAY)}{R(-30, -90, 60, 50, "#3A2A22", 10, 5)}<Flame t={t} y={-44} k={0.25} />{P("M -60 -140 Q -64 -230 0 -236 Q 64 -230 60 -140 Z", METAL_D)}{L("M 60 -180 Q 96 -190 100 -220", 8)}{Steam(t, 0, -240, 0.6)}</g> },
  sacks: { d: "pile of grain sacks", r: "", g: { w: 440, h: 300, seat: 240, cover: true },
    b: () => <g>{rep([[-120, 0], [120, 0], [0, -140]] as const, ([x, y]) => <g transform={`translate(${x} ${y})`}>{P("M -120 0 Q -134 -60 -110 -130 L 110 -130 Q 134 -60 120 0 Z", "#C9A86A")}{L("M -100 -110 L -80 -90 M 100 -110 L 80 -90", 4)}</g>)}</g> },
  crates: { d: "stack of wooden crates", r: "", g: { w: 420, h: 360, seat: 360, cover: true },
    b: () => <g>{rep([[-105, 0], [105, 0], [0, -180]] as const, ([x, y]) => <g transform={`translate(${x} ${y})`}>{R(-100, -180, 200, 180, WOOD_L, 4)}{L("M -100 -180 L 100 0 M 100 -180 L -100 0", 5, WOOD_D)}{R(-100, -180, 200, 180, "none", 4)}</g>)}</g> },
  "bamboo-cage": { d: "woven bamboo cage / fish trap (nơm, lồng) that traps someone inside", r: "inside", g: { w: 600, h: 300, seat: 0 },
    b: () => <g><path d="M -280 0 Q -280 -360 0 -290 Q 280 -360 280 0 Z" fill="#7A6230" opacity={0.45} /></g>, f: () => <g>{Dome(290, 290)}</g> },
  "chicken-coop": { d: "woven bamboo chicken coop (lồng gà)", r: "", g: { w: 360, h: 260 },
    b: (t) => <g>{E(-20, -80, 50, 40, WHITE, 5)}{C(30, -120 + 4 * Math.sin(t * 4), 24, WHITE, 5)}{P("M 50 -124 L 70 -118 L 50 -110 Z", ORANGE, 3)}{P("M 20 -146 Q 30 -160 40 -144", RED, 4)}</g>, f: () => <g>{Dome(170, 230)}</g> },
  "basket-boat": { d: "round woven basket boat (thúng chai)", r: "inside ride seat", g: { w: 460, h: 220, seat: 50 },
    b: () => <g>{E(0, -150, 220, 34, "#4A3A20")}</g>, f: () => <g>{P("M -230 -150 Q -230 0 0 0 Q 230 0 230 -150 Q 0 -110 -230 -150 Z", "#6E5A2E")}{Weave(-200, -130, 400, 110, 36)}{Bar("M -230 -150 Q 0 -110 230 -150", BAMBOO_D, 8)}</g> },
  sampan: { d: "small wooden rowing boat with a roof (đò, ghe)", r: "inside ride seat blocking", g: { w: 920, h: 460, seat: 70 },
    b: () => <g>{P("M -300 -200 L -300 -400 Q 0 -470 300 -400 L 300 -200", "none", 6)}{P("M -320 -390 Q 0 -480 320 -390 Q 0 -440 -320 -390 Z", "#8E7E44", 6)}{Weave(-280, -440, 560, 40, 40)}{Bar("M -290 -390 L -290 -200 M 290 -390 L 290 -200", BAMBOO_D, 8)}{Bar("M 380 -380 L 200 40", WOOD_L, 10)}</g>,
    f: () => <g>{P("M -460 -240 Q -380 -200 0 -200 Q 380 -200 460 -240 Q 380 0 0 0 Q -380 0 -460 -240 Z", "#6E4A2A")}{L("M -420 -160 Q 0 -140 420 -160", 4)}<path d="M -480 -30 Q -240 -60 0 -30 T 480 -30 L 480 10 L -480 10 Z" fill={WATER} opacity={0.6} /></g> },
  raft: { d: "bamboo raft on the water", r: "seat ride", g: { w: 760, h: 110, seat: 70 },
    b: () => <g><path d="M -420 -20 Q -210 -50 0 -20 T 420 -20 L 420 20 L -420 20 Z" fill={WATER} opacity={0.6} />{rep(range(10), (i) => Bar(`M ${-360} ${-60 + (i % 2) * 6} L ${360} ${-60 + (i % 2) * 6}`, i % 2 ? BAMBOO : BAMBOO_D, 18))}{Bar("M -330 -76 L -330 -40 M 330 -76 L 330 -40", WOOD_D, 8)}</g> },
  "bamboo-fence": { d: "woven bamboo fence (hàng rào tre)", r: "bg_furniture", g: { w: 820, h: 340, cover: true },
    b: () => <g>{rep(range(14), (i) => Bar(`M ${-390 + i * 60} 0 L ${-390 + i * 60} ${-300 - (i % 3) * 20}`, i % 2 ? BAMBOO : "#B8A44E", 14))}{Bar("M -410 -230 L 410 -230 M -410 -110 L 410 -110", BAMBOO_D, 10)}</g> },
  "straw-hut": { d: "small thatched hut (túp lều tranh)", r: "bg_furniture", g: { w: 800, h: 720, cover: true },
    b: () => <g>
      {R(-300, -60, 600, 60, "#9A8A70", 4)}
      {/* woven bamboo-mat walls with a mud patch */}
      {R(-290, -380, 580, 320, "#C9A16A", 4)}{Weave(-280, -370, 560, 300, 34)}<path d="M -240 -200 q 40 -30 90 -10 q 30 40 -20 60 q -60 10 -70 -50 Z" fill="#A8845A" opacity={0.7} />
      {R(-70, -300, 140, 240, "#3A2818", 6)}{Bar("M -80 -305 L -80 -60 M 80 -305 L 80 -60", BAMBOO_D, 10)}
      {R(140, -300, 110, 90, "#2E2018", 4, 5)}{rep(range(4), (i) => Bar(`M ${158 + i * 25} -298 L ${158 + i * 25} -212`, BAMBOO, 6))}
      <rect x={-290} y={-380} width={580} height={60} fill="#2A1A10" opacity={0.3} />
      {/* thatch: layered fringes, darker underside, sunlit top-left */}
      <path d="M -400 -340 L -30 -700 L 30 -700 L 400 -340 Q 0 -300 -400 -340 Z" fill="#C9A240" />
      <path d="M 0 -700 L 30 -700 L 400 -340 Q 200 -318 0 -312 Z" fill="#2A1A10" opacity={0.14} />
      {rep(range(5), (row) => { const y = -360 - row * 70, half = 400 - row * 72;
        return <path d={Array.from({ length: Math.ceil((2 * half) / 36) }, (_, k) => { const x = -half + k * 36; return `M ${x} ${y - 24} L ${x + 8} ${y + 6 + ((k * 13) % 3) * 4}`; }).join(" ")} fill="none" stroke="#8E6E20" strokeWidth={4} strokeLinecap="round" />; })}
      <path d="M -400 -340 Q 0 -300 400 -340" fill="none" stroke="#7A5A1A" strokeWidth={10} strokeLinecap="round" />
      <path d="M -400 -340 L -30 -700 L 30 -700 L 400 -340 Q 0 -300 -400 -340 Z" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {Bar("M -50 -712 L 50 -712", BAMBOO_D, 12)}{Bar("M -60 -700 L -110 -760 M 60 -700 L 110 -760", BAMBOO_D, 8)}
    </g> },
  "village-gate": { d: "Vietnamese village gate (cổng làng) with a tiled roof", r: "bg_furniture", g: { w: 760, h: 820 },
    b: () => <g>{R(-360, -560, 120, 560, "#D8CBB0", 4)}{R(240, -560, 120, 560, "#D8CBB0", 4)}{R(-240, -560, 480, 140, "#D8CBB0", 4)}{R(-160, -540, 320, 90, CREAM, 4, 5)}{L("M -120 -510 L 120 -510 M -100 -480 L 100 -480", 5, RED_D)}
      {Roof(-380, 380, -560, 160, "#8E3A2A", 60)}{rep([-300, 300], (x) => R(x - 50, -40, 100, 40, STONE_D, 2, 5))}</g> },
  "bamboo-gate": { d: "simple bamboo farm gate", r: "bg_furniture", g: { w: 560, h: 480 },
    b: () => <g>{Post(-260, 460)}{Post(260, 460)}{rep(range(8), (i) => Bar(`M ${-200 + i * 57} -40 L ${-200 + i * 57} -380`, BAMBOO, 10))}{Bar("M -230 -330 L 230 -330 M -230 -110 L 230 -110 M -230 -110 L 230 -330", BAMBOO_D, 10)}</g> },
  "street-cart": { d: "street food push-cart with a glass case (xe bánh mì, xe đẩy)", r: "counter seat blocking", g: { w: 620, h: 620, seat: 190, front: true },
    b: () => <g>{Bar("M -260 -300 L -260 -560 M 260 -300 L 260 -560", METAL, 8)}{P("M -300 -560 L 300 -560 L 280 -620 L -280 -620 Z", "#D8352F")}{L("M -200 -600 L 200 -600", 3, WHITE)}</g>,
    f: () => <g>{R(-290, -340, 190, 140, "#CFE8F0", 6)}{rep([-240, -150], (x) => E(x, -240, 36, 14, "#D59A4E", 5))}{R(-300, -210, 600, 130, "#2F6FA6", 6)}{R(-200, -184, 400, 70, "#F2D06A", 4, 4)}{L("M -150 -150 L 150 -150", 5, RED)}{Wheels()}</g> },
  "pho-stall": { d: "street noodle soup stall with a big steaming pot (gánh phở)", r: "counter seat", g: { w: 560, h: 420, seat: 190, front: true },
    b: (t) => <g>{P("M -240 -190 L -60 -190 L -70 -330 L -230 -330 Z", "#4A4F57")}{E(-150, -330, 80, 16, "#3A3A3E", 5)}{Steam(t, -150, -350, 1)}{rep([30, 110], (x) => E(x, -204, 40, 12, WHITE, 4))}</g>,
    f: () => <g>{R(-280, -200, 560, 26, WOOD, 6)}{R(-260, -174, 520, 174, WOOD_D, 4)}{L("M -260 -90 L 260 -90", 4)}</g> },
  "tea-stall": { d: "sidewalk iced-tea stall: low table with a kettle and glasses (quán trà đá)", r: "lowtable seat table_set", g: { w: 440, h: 230, seat: 110, front: true },
    b: () => <g>{P("M -150 -120 L -70 -120 L -80 -230 L -140 -230 Z", "#D8D0BE", 5)}{rep([30, 90, 150], (x) => R(x - 18, -170, 36, 50, "#E8C87A", 4, 4))}</g>,
    f: () => <g>{R(-220, -125, 440, 24, "#4A7BA8", 6)}{Legs([-190, 190], -100, "#4A7BA8", 12)}</g> },
  "fruit-basket-stall": { d: "street vendor's baskets of fruit on the ground", r: "beside", g: { w: 520, h: 200 },
    b: () => <g>{rep([-140, 140], (x) => <g>{rep(range(6), (i) => C(x - 70 + (i % 3) * 70, -150 - Math.floor(i / 3) * 40, 32, ["#E8893A", "#F2C94C", "#D8402F", LEAF][i % 4]!, 5))}{P(`M ${x - 120} -130 L ${x + 120} -130 L ${x + 90} 0 L ${x - 90} 0 Z`, BAMBOO)}{Weave(x - 100, -120, 200, 110, 34)}</g>)}</g> },
  "carrying-baskets": { d: "pair of baskets on a shoulder pole set down on the ground (quang gánh)", r: "beside", g: { w: 520, h: 360 },
    b: () => <g>{Bar("M -240 -330 Q 0 -350 240 -330", WOOD, 10)}{rep([-200, 200], (x) => <g>{L(`M ${x - 60} -140 L ${x} -330 L ${x + 60} -140`, 3)}{P(`M ${x - 80} -140 L ${x + 80} -140 L ${x + 60} 0 L ${x - 60} 0 Z`, BAMBOO)}{Weave(x - 70, -130, 140, 120, 30)}{C(x, -160, 40, x < 0 ? "#7FB069" : "#E8893A", 5)}</g>)}</g> },
  "winnowing-basket": { d: "round flat winnowing basket with rice (nia, nong) on the ground", r: "beside", g: { w: 440, h: 80 },
    b: () => <g>{E(0, -30, 210, 40, BAMBOO)}{E(0, -36, 150, 24, "#F4EBD0", 5)}{Weave(-150, -60, 300, 50, 30)}</g> },
  "paper-lanterns": { d: "string of red paper lanterns on poles", r: "", g: { w: 800, h: 700 },
    b: (t, _v, night) => <g>{Bar("M -390 0 L -390 -680 M 390 0 L 390 -680", WOOD_D, 10)}{L("M -390 -660 Q 0 -560 390 -660", 4)}{rep([-260, -130, 0, 130, 260], (x) => {
      const y = -660 + 100 * (1 - (x / 390) ** 2) - 6; return <g transform={`rotate(${4 * Math.sin(t * 2 + x)} ${x} ${y})`}>{night && Glow(x, y + 80, 115, "#FFB85A", 1.1)}{L(`M ${x} ${y} L ${x} ${y + 20}`, 4)}{E(x, y + 80, 50, 62, night ? "#E8563A" : RED)}{L(`M ${x - 40} ${y + 80} L ${x + 40} ${y + 80}`, 3, GOLD)}{R(x - 24, y + 136, 48, 14, GOLD, 3, 4)}</g>; })}</g> },
  "incense-burner": { d: "big bronze incense burner in a temple yard", r: "beside", g: { w: 320, h: 420 },
    b: (t) => <g>{P("M -140 -260 L 140 -260 Q 150 -100 80 -80 L 100 0 L 60 0 L 40 -70 L -40 -70 L -60 0 L -100 0 L -80 -80 Q -150 -100 -140 -260 Z", "#8A6A2E")}{R(-160, -290, 320, 36, "#A07A34", 10)}{L("M -100 -180 Q 0 -150 100 -180", 4, GOLD)}
      {rep([-40, 0, 40], (x) => <g>{L(`M ${x} -290 L ${x * 1.2} -360`, 4, RED)}<path d={`M ${x * 1.2} -366 q ${10 * Math.sin(t * 2 + x)} -30 0 -60`} fill="none" stroke="#D0D0D0" strokeWidth={4} /></g>)}</g> },
  shrine: { d: "small roadside shrine on a pillar (miếu, am thờ)", r: "beside", g: { w: 300, h: 640 },
    b: (t, _v, night) => <g>{R(-40, -340, 80, 340, STONE_L, 4)}{R(-120, -520, 240, 190, "#E8DCC2", 4)}{R(-60, -490, 120, 140, RED_D, 4, 5)}{C(0, -420, 20, GOLD, 4)}{night && Glow(0, -410, 130, "#FFC75A", 1.15 + 0.1 * Math.sin(t * 7))}{night && <Flame t={t} y={-360} k={0.2} />}{Roof(-130, 130, -520, 110, "#8E3A2A", 30)}</g> },
  "stone-stele": { d: "stone stele with carved writing on a tortoise base", r: "beside", g: { w: 340, h: 600 },
    b: () => <g>{E(0, -60, 160, 60, STONE_D)}{C(150, -80, 34, STONE_D, 6)}{R(-100, -560, 200, 480, STONE_L, 30)}{rep(range(5), (i) => L(`M ${-60 + i * 30} -500 L ${-60 + i * 30} -160`, 3, STONE_D))}</g> },
  "bronze-drum": { d: "Đông Sơn bronze drum (trống đồng) with a star on its face", r: "beside", g: { w: 440, h: 380 },
    b: () => <g>{P("M -170 0 L -150 -90 Q -120 -140 -130 -190 Q -200 -230 -200 -300 L 200 -300 Q 200 -230 130 -190 Q 120 -140 150 -90 L 170 0 Z", "#7A6A3A")}
      {E(0, -300, 200, 40, "#9A8A4A")}{E(0, -300, 140, 26, "none", 4)}{E(0, -300, 80, 14, "none", 4)}
      {rep(range(12), (i) => { const a = (i * Math.PI) / 6; return L(`M 0 -300 L ${40 * Math.cos(a)} ${-300 + 7 * Math.sin(a)}`, 3, GOLD); })}{C(0, -300, 8, GOLD, 3)}
      {rep([-255, -215, -120, -60], (y) => L(`M ${y < -200 ? -195 : -140} ${y} Q 0 ${y + 14} ${y < -200 ? 195 : 140} ${y}`, 4, "#C9B26A"))}
      {rep([-140, -70, 0, 70, 140], (x) => P(`M ${x - 16} -168 q 16 -16 32 0`, "none", 4))}{rep([-130, 130], (x) => Bar(`M ${x} -280 q ${Math.sign(x) * 40} 20 ${Math.sign(x) * 30} 70`, "#6A5A2A", 8))}</g> },
  "temple-drum": { d: "big red temple drum on a wooden frame", r: "beside", g: { w: 440, h: 560 },
    b: () => <g>{Bar("M -200 0 L -180 -540 M 200 0 L 180 -540 M -200 -540 L 200 -540", WOOD_D, 14)}{E(0, -300, 160, 180, RED)}{E(-40, -300, 120, 170, "#E8D8B0", 6)}{rep([-420, -180], (y) => L(`M -120 ${y} L 120 ${y}`, 6, GOLD))}</g> },
  "temple-bell": { d: "big bronze temple bell hanging in a frame", r: "beside", g: { w: 460, h: 720 },
    b: (t) => <g>{Bar("M -200 0 L -200 -700 M 200 0 L 200 -700 M -230 -690 L 230 -690", WOOD_D, 16)}<g transform={`rotate(${2 * Math.sin(t * 1.4)} 0 -690)`}>{L("M 0 -690 L 0 -620", 8)}
      {P("M -50 -620 L 50 -620 Q 70 -560 80 -420 L 120 -330 L -120 -330 L -80 -420 Q -70 -560 -50 -620 Z", "#8A6A2E")}{L("M -90 -400 L 90 -400 M -100 -360 L 100 -360", 4, GOLD)}</g>{Bar("M 210 -470 L 340 -470", WOOD_L, 18)}</g> },
  "cooking-fire-pot": { d: "big pot over an open fire on a wooden tripod", r: "beside", g: { w: 380, h: 520 },
    b: (t) => <g>{Bar("M -170 0 L 0 -500 L 170 0 M 0 -500 L 0 -500", WOOD_D, 12)}{L("M 0 -500 L 0 -300", 4)}<Flame t={t} y={-20} k={0.8} />
      {P("M -110 -300 L 110 -300 Q 106 -170 0 -160 Q -106 -170 -110 -300 Z", "#3A3A3E")}{Steam(t, 0, -310, 0.9)}</g> },
  "rice-paddy": { d: "flooded rice paddy with young rice plants (lúa)", r: "noblock", g: { w: 800, h: 160 },
    b: () => <g><path d="M -400 -20 L 400 -20 L 420 0 L -420 0 Z" fill="#8FB8B0" {...{ stroke: "#141212", strokeWidth: 5 }} />{rep(range(14), (i) => { const x = -370 + i * 57; return <g>{rep([-24, -8, 8, 24], (d) => L(`M ${x} -14 Q ${x + d * 0.4} -80 ${x + d * 1.6} -150`, 5, "#5FA34A"))}</g>; })}</g> },
  "duck-pond": { d: "small pond with ducks and lotus leaves", r: "noblock", g: { w: 760, h: 120 },
    b: (t) => <g>{E(0, -30, 380, 50, WATER)}{rep([-220, 180], (x) => E(x, -36, 60, 14, LEAF, 5))}{C(260, -60, 16, "#F07A8C", 4)}{rep([-60, 60], (x, i) => <g transform={`translate(${x + 20 * Math.sin(t + i)} -46)`}>{E(0, 0, 36, 20, WHITE, 5)}{C(28, -24, 16, WHITE, 5)}{P("M 40 -26 L 58 -22 L 40 -18 Z", ORANGE, 3)}</g>)}</g> },
  "wooden-house": { d: "rural wooden house front with a tiled roof and a door", r: "bg_furniture", g: { w: 940, h: 840, cover: true },
    b: () => <g>
      {/* stone foundation */}
      {R(-400, -70, 800, 70, "#A89E90", 4)}{rep(range(7), (i) => L(`M ${-400 + i * 120 + (i % 2) * 30} -70 L ${-400 + i * 120 + (i % 2) * 30} 0`, 3, "#7E766A"))}{L("M -400 -36 L 400 -36", 3, "#7E766A")}
      {/* plank walls, each plank its own tone */}
      {rep(range(16), (i) => <rect x={-380 + i * 47.5} y={-520} width={47.5} height={450} fill={["#B88A58", "#C29462", "#AD8050", "#BC8E5C"][(i * 7) % 4]} />)}
      {rep(range(15), (i) => L(`M ${-332 + i * 47.5} -520 L ${-332 + i * 47.5} -70`, 3, "#7A5232"))}
      {L("M -380 -300 q 30 8 60 0 M 150 -200 q 20 6 40 0 M -120 -420 q 26 6 52 0", 3, "#7A5232")}
      {R(-380, -520, 760, 450, "none", 0)}
      {/* door: frame, two leaves with panels, threshold */}
      {R(-125, -400, 250, 330, "#5A3A22", 4)}{R(-108, -385, 106, 315, "#7A5232", 3, 5)}{R(2, -385, 106, 315, "#6E4A2C", 3, 5)}
      {rep([-90, 20], (x) => <g>{R(x, -360, 70, 110, "none", 4, 4)}{R(x, -220, 70, 110, "none", 4, 4)}</g>)}{C(-14, -230, 8, GOLD, 3)}{C(14, -230, 8, GOLD, 3)}
      {R(-150, -78, 300, 22, "#9A9284", 4, 5)}
      {/* windows: frame, bars, open shutters, sill */}
      {rep([-300, 160], (x) => <g>{R(x - 30, -400, 34, 150, "#6E4A2C", 3, 5)}{R(x + 136, -400, 34, 150, "#6E4A2C", 3, 5)}{R(x + 4, -400, 132, 150, "#2E2018", 4)}
        {rep(range(5), (i) => Bar(`M ${x + 22 + i * 24} -398 L ${x + 22 + i * 24} -252`, "#A87A48", 7))}{R(x - 6, -256, 152, 18, "#8A5E34", 3, 5)}</g>)}
      {/* shade under the eaves */}
      <rect x={-380} y={-520} width={760} height={70} fill="#2A1A10" opacity={0.28} />
      {/* roof: two-tone tiles with curled eaves, fascia board, ridge */}
      <path d="M -470 -500 Q -440 -500 -420 -520 L -300 -790 L 300 -790 L 420 -520 Q 440 -500 470 -500 Z" fill="#B85A3A" />
      <path d="M 0 -790 L 300 -790 L 420 -520 Q 440 -500 470 -500 L 0 -500 Z" fill="#2A1A10" opacity={0.14} />
      {rep(range(7), (i) => { const y = -520 - i * 40, x0 = -420 + i * 17.5, x1 = 420 - i * 17.5;
        return <path d={Array.from({ length: Math.floor((x1 - x0) / 50) }, (_, k) => `M ${x0 + k * 50} ${y} q 25 14 50 0`).join(" ")} fill="none" stroke="#7A3422" strokeWidth={4} />; })}
      {rep(range(13), (i) => L(`M ${-410 + i * 68} -505 L ${-292 + i * 49} -785`, 3, "#8E4A30"))}
      <path d="M -470 -500 Q -440 -500 -420 -520 L -300 -790 L 300 -790 L 420 -520 Q 440 -500 470 -500 Z" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      {R(-430, -520, 860, 22, "#6E3A24", 4, 6)}{R(-320, -810, 640, 28, "#8E3A2A", 10, 6)}{rep([-320, 320], (x) => P(`M ${x} -810 q ${Math.sign(x) * 30} -10 ${Math.sign(x) * 40} -40 l ${-Math.sign(x) * 10} 40 Z`, "#8E3A2A", 5))}
      {/* a lantern under the eave */}
      {L("M 250 -498 L 250 -470", 3)}{E(250, -440, 22, 30, RED, 5)}
    </g> },
  "tube-house": { d: "narrow Vietnamese tube-house shop front with a sign and awning", r: "bg_furniture", g: { w: 520, h: 1000, cover: true },
    b: () => <g>{R(-250, -1000, 500, 1000, "#F2D9A0", 4)}{R(-200, -940, 160, 200, "#7FB2D0", 4, 5)}{R(40, -940, 160, 200, "#7FB2D0", 4, 5)}{R(-230, -680, 460, 30, WHITE, 4, 5)}{rep([-200, -120, -40, 40, 120, 200], (x) => L(`M ${x} -680 L ${x} -600`, 4))}
      {R(-220, -560, 440, 90, RED, 6)}{L("M -150 -515 L 150 -515", 8, YELLOW)}{P("M -260 -470 L 260 -470 L 300 -390 L -300 -390 Z", "#2F8A6A")}{R(-200, -380, 400, 380, "#5A5A5E", 4)}{rep(range(9), (i) => L(`M -200 ${-340 + i * 40} L 200 ${-340 + i * 40}`, 3))}</g> },
};

function Wheels() {
  return <g>{rep([-200, 200], (x) => <g>{C(x, -60, 60, DARK)}{C(x, -60, 22, METAL, 5)}</g>)}</g>;
}
