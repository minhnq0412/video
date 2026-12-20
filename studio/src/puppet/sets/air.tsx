/** Aviation set pieces: a 1960s–70s three-engine jet airliner (aft airstair down), a fuel truck, a control tower, a boarding stair. */
import React from "react";
import { C, DARK, E, INK, L, METAL, METAL_D, P, R, RED, WHITE, rep, range } from "./kit";
import type { PropDef } from "./kit";

const Tyre = (x: number, y: number, r: number) => <g>{C(x, y, r, "#2A2A2E")}{C(x, y, r * 0.42, METAL, 4)}</g>;

/** side view, nose to the right: T-tail with three rear engines, a row of small windows, the rear stairs let down under the tail */
const airliner = (t: number, v = 1) => {
  const tail = ["#B8322A", "#2E5E8C", "#C8962E", "#3E7A5A"][v % 4]!, belly = "#C9CED4", top = WHITE;
  const cy = -430, r = 150;
  const fus = `M -1120 ${cy - r + 30} L 900 ${cy - r} Q 1130 ${cy - r + 10} 1190 ${cy - 10} Q 1170 ${cy + r - 20} 980 ${cy + r} L -980 ${cy + r} Q -1100 ${cy + r - 10} -1160 ${cy + 40} Z`;
  return (
    <g>
      {/* far wing (behind the body) */}
      {P(`M 120 ${cy + 60} L -420 ${cy - 10} L -470 ${cy + 20} L -40 ${cy + 120} Z`, "#9AA2AA", 6)}
      {/* fin + T stabiliser, tail engine intake */}
      {P(`M -760 ${cy - r + 34} L -1010 -1020 L -880 -1020 L -560 ${cy - r + 20} Z`, tail)}
      {P(`M -1120 -1010 L -760 -1000 L -760 -975 L -1150 -985 Z`, tail, 6)}
      {P(`M -780 ${cy - r + 30} Q -720 ${cy - r - 50} -600 ${cy - r - 46} L -560 ${cy - r + 22} Z`, METAL, 6)}
      {/* body: white top, metal belly, cheat line */}
      {P(fus, top)}
      <clipPath id={`air-cl-${v}`}><path d={fus} /></clipPath>
      <g clipPath={`url(#air-cl-${v})`}>
        <rect x={-1200} y={cy + 20} width={2450} height={r + 20} fill={belly} />
        <rect x={-1200} y={cy + 4} width={2450} height={24} fill={tail} />
        <rect x={-1200} y={cy + r - 40} width={2450} height={40} fill="#1A1218" opacity={0.18} />
      </g>
      {P(fus, "none")}
      {/* windows, passenger doors, cockpit */}
      {rep(range(26), (i) => <rect x={-640 + i * 58} y={cy - 70} width={28} height={36} rx={12} fill="#2E3A48" stroke={INK} strokeWidth={4} />)}
      {R(760, cy - 110, 70, 170, "none", 10, 5)}{R(-700, cy - 100, 60, 150, "none", 10, 5)}
      {P(`M 1040 ${cy - 90} L 1130 ${cy - 80} L 1150 ${cy - 40} L 1040 ${cy - 46} Z`, "#2E3A48", 5)}
      {/* side engines on the rear body */}
      {P(`M -880 ${cy - 120} L -560 ${cy - 128} Q -520 ${cy - 80} -560 ${cy - 34} L -880 ${cy - 40} Q -910 ${cy - 80} -880 ${cy - 120} Z`, METAL)}
      {E(-552, cy - 81, 16, 44, DARK, 5)}{L(`M -860 ${cy - 80} L -600 ${cy - 82}`, 4, METAL_D)}
      {/* near wing, flaps down */}
      {P(`M 200 ${cy + 70} L -300 ${cy + 180} L -380 ${cy + 186} L -330 ${cy + 150} L -40 ${cy + 80} Z`, "#B9C0C8")}
      {/* landing gear */}
      {L(`M 900 ${cy + r} L 900 -70`, 14, METAL_D)}{Tyre(900, -50, 50)}
      {L(`M -120 ${cy + 150} L -120 -80`, 18, METAL_D)}{Tyre(-160, -60, 62)}{Tyre(-60, -60, 62)}
      {/* the rear airstair, let down from the belly under the tail */}
      {P(`M -900 ${cy + r - 6} L -830 ${cy + r - 6} L -1080 -14 L -1170 -14 Z`, "#9AA2AA", 6)}
      {rep(range(7), (i) => { const u = (i + 1) / 8, y = cy + r - 6 + u * (-14 - (cy + r - 6)); return L(`M ${-900 - u * 270} ${y} L ${-830 - u * 250} ${y}`, 5); })}
      {L(`M -830 ${cy + r - 40} L -1080 -60`, 4)}
      {/* beacon */}
      <circle cx={-420} cy={cy - r - 4} r={12} fill={(t * 2) % 1 < 0.5 ? "#E8402E" : "#7A2A22"} stroke={INK} strokeWidth={3} />
    </g>
  );
};

export const AIR: Record<string, PropDef> = {
  "jet-airliner": { d: "1970s three-engine jet airliner parked on the tarmac, rear airstair down under the tail", r: "bg_furniture blocking", g: { w: 2400, h: 1040, cover: true },
    b: (t, v) => airliner(t, v ?? 1) },
  "fuel-truck": { d: "airport fuel tanker truck", r: "blocking", g: { w: 1000, h: 520, cover: true },
    b: () => <g>{R(-480, -420, 640, 300, "#D8D2C2", 120)}{R(-470, -330, 620, 40, RED, 0, 5)}{P("M 170 -400 L 340 -400 L 450 -300 L 450 -110 L 170 -110 Z", "#C8962E")}
      {P("M 205 -375 L 320 -375 L 405 -300 L 205 -300 Z", "#BFDCEB", 5)}<path d="M -480 -120 L 450 -120 L 450 -40 L -480 -40 Z" fill="#3A3E45" stroke={INK} strokeWidth={7} />
      {L("M -380 -420 L -380 -470 L -200 -470 L -200 -420", 6)}{C(-90, -250, 34, METAL_D, 5)}{L("M -90 -216 Q -60 -120 40 -110", 8, "#2A2A2E")}{rep([-340, -200, 340], (x) => Tyre(x, -50, 56))}</g> },
  "control-tower": { d: "airport control tower with a glass cab on top", r: "bg_furniture", g: { w: 420, h: 1300, cover: true },
    b: () => <g>{P("M -110 0 L -80 -980 L 80 -980 L 110 0 Z", "#D8D0BE")}{rep(range(8), (i) => R(-30, -900 + i * 110, 60, 40, "#2E3A48", 4, 4))}
      {P("M -200 -1000 L 200 -1000 L 170 -1120 L -170 -1120 Z", "#C9CED4")}{P("M -180 -1110 L 180 -1110 L 210 -1210 L -210 -1210 Z", "#7FB4D0")}
      {rep(range(6), (i) => L(`M ${-180 + i * 72} -1110 L ${-210 + i * 84} -1210`, 5))}{P("M -230 -1210 L 230 -1210 L 200 -1250 L -200 -1250 Z", DARK)}{L("M 0 -1250 L 0 -1300", 6)}{C(0, -1300, 10, RED, 3)}</g> },
  "boarding-stairs": { d: "mobile boarding stairs for a plane", r: "blocking", g: { w: 640, h: 620 },
    b: () => <g>{P("M -300 -40 L 160 -40 L 300 -560 L 220 -560 Z", "#E2DCCC")}{rep(range(9), (i) => L(`M ${-260 + i * 55} ${-80 - i * 55} L ${150 + i * 15} ${-80 - i * 55}`, 5))}
      {L("M -300 -240 L 220 -760", 7, METAL_D)}{R(-320, -60, 420, 40, "#3A3E45", 4)}{Tyre(-240, -20, 34)}{Tyre(40, -20, 34)}</g> },
};
