/** Fifth batch: travelling show, mining, canals, French countryside (first needed by "Không gia đình"). */
import React from "react";
import { Bar, C, CREAM, DARK, E, Flame, Foliage, GOLD, INK, L, LEAF, METAL, METAL_D, P, type PropDef, R, RED, RED_D, STONE, STONE_L, WATER, WHITE, WOOD, WOOD_D, WOOD_L,
  Wheel, YELLOW, range, rep, s } from "./kit";

export const EXTRA5: Record<string, PropDef> = {
  "circus-tent": { d: "striped circus big-top tent with flags", r: "bg_furniture", g: { w: 900, h: 860, cover: true },
    b: () => <g>
      <clipPath id="ctent"><path d="M -420 -300 L 0 -760 L 420 -300 L 420 0 L -420 0 Z" /></clipPath>
      <g clipPath="url(#ctent)">{rep(range(10), (i) => <rect x={-440 + i * 90} y={-780} width={45} height={800} fill={RED} />)}<rect x={-440} y={-780} width={880} height={800} fill="#F4EBDA" style={{ mixBlendMode: "multiply" }} />
        <rect x={60} y={-780} width={400} height={800} fill="#2A1A10" opacity={0.15} /></g>
      <path d="M -420 -300 Q -210 -260 0 -300 Q 210 -260 420 -300" fill="none" {...s} />
      {rep(range(9), (i) => <path d={`M ${-420 + i * 105} -300 q 52 46 105 0`} fill={i % 2 ? RED : CREAM} {...s} strokeWidth={5} />)}
      <path d="M -120 0 L -100 -200 Q 0 -260 100 -200 L 120 0 Z" fill="#3A1A10" {...s} />
      <path d="M -420 -300 L 0 -760 L 420 -300 L 420 0 L -420 0 Z" fill="none" {...s} />
      {Bar("M 0 -760 L 0 -860", WOOD_D, 8)}{P("M 4 -860 L 90 -840 L 4 -816 Z", YELLOW, 5)}</g> },
  "circus-wagon": { d: "travelling showman's painted caravan wagon with a little chimney", r: "blocking", g: { w: 760, h: 640, cover: true },
    b: () => <g>{P("M -340 -560 Q 0 -640 340 -560 L 340 -180 L -340 -180 Z", "#3D7A5A")}
      <path d="M -340 -560 Q 0 -640 340 -560" fill="none" stroke={GOLD} strokeWidth={12} />{rep([-200, 100], (x) => <g>{R(x, -470, 120, 130, "#F2D06A", 8, 5)}{L(`M ${x + 60} -470 L ${x + 60} -340 M ${x} -405 L ${x + 120} -405`, 5, WOOD_D)}</g>)}
      {R(-30, -480, 80, 300, "#5A3A22", 6)}{R(200, -680, 40, 100, DARK, 4)}{R(-360, -200, 720, 30, WOOD_D, 4)}
      <rect x={-340} y={-560} width={680} height={380} fill="#000" opacity={0} />{rep(range(6), (i) => L(`M ${-320 + i * 130} -200 l 20 -20`, 4, GOLD))}
      {Wheel(-220, -110, 110, "#C8402F", GOLD, 8)}{Wheel(220, -110, 110, "#C8402F", GOLD, 8)}{Bar("M 340 -190 L 470 -150", WOOD_D, 12)}</g> },
  "mine-entrance": { d: "coal mine entrance in a hillside with timber frame and rails", r: "bg_furniture", g: { w: 860, h: 640, cover: true },
    b: () => <g>{P("M -430 0 Q -420 -480 -100 -600 Q 200 -620 430 -420 L 430 0 Z", "#6A6056")}
      {P("M -180 0 L -180 -320 L 180 -320 L 180 0 Z", "#1A1410")}{Bar("M -180 0 L -180 -330 M 180 0 L 180 -330 M -210 -330 L 210 -330", WOOD, 30)}
      {Bar("M -120 0 L -80 -60 M 120 0 L 80 -60", METAL_D, 8)}{rep([-20, -40], (y) => L(`M -110 ${y} L 110 ${y}`, 6, WOOD_D))}{L("M -340 -200 L -260 -120 M 280 -300 L 360 -220", 5, "#4A4038")}
      {R(-60, -390, 120, 50, CREAM, 4, 5)}</g> },
  "mine-props": { d: "timber pit props holding up a mine tunnel ceiling, with a lamp", r: "noblock", g: { w: 760, h: 760 },
    b: (t) => <g>{rep([-320, 320], (x) => Bar(`M ${x} 0 L ${x} -660`, WOOD, 36))}{Bar("M -360 -660 L 360 -660", WOOD, 40)}{Bar("M -320 -560 L -220 -660 M 320 -560 L 220 -660", WOOD_D, 16)}
      {L("M 0 -640 L 0 -560", 4)}{R(-26, -560, 52, 70, "#FFD36A", 10, 5)}<Flame t={t} y={-500} k={0.12} /></g> },
  "mine-cart": { d: "mine cart (goòng) full of coal on rails", r: "beside", g: { w: 520, h: 300 },
    b: () => <g>{Bar("M -260 -10 L 260 -10", METAL_D, 10)}{P("M -200 -260 L 200 -260 L 170 -80 L -170 -80 Z", "#5A6066")}{rep(range(7), (i) => C(-150 + i * 50, -270 - (i % 2) * 20, 34, "#1E1E22", 4))}{L("M -190 -200 L 190 -200", 4)}{rep([-110, 110], (x) => <g>{C(x, -60, 50, DARK)}{C(x, -60, 16, METAL, 4)}</g>)}</g> },
  barge: { d: "long canal barge / houseboat with a cabin and flowers (sit / stand on it)", r: "inside ride seat blocking", g: { w: 1100, h: 520, seat: 120 },
    b: () => <g>{R(-200, -420, 460, 220, "#E8DCC2", 6)}{rep([-150, -20, 110], (x) => R(x, -380, 90, 80, "#9CC8E0", 6, 5))}{P("M -230 -420 L 290 -420 L 270 -460 L -210 -460 Z", "#2F6A5A")}
      {R(160, -520, 30, 100, DARK, 4)}{rep([-170, -60, 50, 160], (x) => <g>{R(x - 30, -300, 60, 30, "#B5643C", 4, 4)}{C(x - 10, -312, 12, RED, 3)}{C(x + 10, -316, 12, YELLOW, 3)}</g>)}</g>,
    f: () => <g>{P("M -540 -220 L 540 -220 Q 520 -60 460 0 L -460 0 Q -520 -60 -540 -220 Z", "#2F5A8A")}{L("M -520 -170 L 520 -170", 8, RED)}<path d="M -580 -30 Q -290 -60 0 -30 T 580 -30 L 580 10 L -580 10 Z" fill={WATER} opacity={0.65} /></g> },
  "poplar-tree": { d: "tall slender poplar tree (French countryside roadside)", r: "bg_furniture", g: { w: 300, h: 1250, cover: true },
    b: () => <g>{P("M -26 0 L -18 -340 L 18 -340 L 26 0 Z", "#6A5038")}<Foliage bs={[[0, -420, 90], [0, -560, 110], [0, -720, 105], [0, -880, 90], [0, -1020, 70], [0, -1130, 46]]} color="#6E9A4A" /></g> },
  milestone: { d: "stone milestone / kilometre marker by a country road", r: "seat seat_front", g: { w: 200, h: 260, seat: 200 },
    b: () => <g>{P("M -80 0 L -80 -180 Q 0 -260 80 -180 L 80 0 Z", STONE_L)}{P("M -80 -150 Q 0 -230 80 -150 L 80 -120 Q 0 -200 -80 -120 Z", RED, 4)}{L("M -40 -80 L 40 -80 M -30 -50 L 30 -50", 5, "#6A6A6A")}
      <path d="M -80 0 L -80 -180 Q 0 -260 80 -180 L 80 0 Z" fill="none" {...s} /></g> },
  "prison-window-cell": { d: "high barred window of a cell with a beam of moonlight", r: "noblock", g: { w: 300, h: 760 },
    b: () => <g><path d="M -60 -560 L 60 -560 L 260 0 L -120 0 Z" fill="#F4F1D8" opacity={0.18} />{R(-70, -660, 140, 110, "#2A3448", 4)}{rep([-35, 0, 35], (x) => Bar(`M ${x} -660 L ${x} -550`, METAL_D, 6))}</g> },
  "harp-stand": { d: "street musician's harp on a stand with an open hat for coins", r: "beside", g: { w: 340, h: 520 },
    b: () => <g><path d="M -80 0 L -40 -480 Q 60 -520 110 -420 Q 40 -340 -20 0 Z" fill="none" stroke={INK} strokeWidth={30} /><path d="M -80 0 L -40 -480 Q 60 -520 110 -420 Q 40 -340 -20 0 Z" fill="none" stroke={GOLD} strokeWidth={18} />
      {rep(range(6), (i) => L(`M ${-44 + i * 14} ${-460 + i * 20} L ${-70 + i * 8} -20`, 2))}{E(150, -20, 70, 18, DARK)}{E(150, -40, 44, 24, DARK)}{C(140, -24, 8, GOLD, 3)}</g> },
};
