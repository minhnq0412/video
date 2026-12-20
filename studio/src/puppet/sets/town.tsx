/** Streets, towns and cities (European, Middle-Eastern and modern), public places. */
import React from "react";
import { BLUE, Bar, Blobs, Bricks, C, CLOTH, CREAM, DARK, E, Flame, GOLD, GREEN, INK, L, LEAF, LEAF_D, Legs, METAL, METAL_D, NAVY, ORANGE, P, PAPER, Planks,
  type PropDef, R, RED, RED_D, Roof, STONE, STONE_D, STONE_L, TERRA, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, range, rep } from "./kit";
import { Glow } from "./mat";

const win = (x: number, y: number, w = 90, h = 120, c = "#7FB2D0", shutter?: string) => (
  <g>{shutter && <>{R(x - w * 0.42, y, w * 0.4, h, shutter, 2, 4)}{R(x + w * 1.02, y, w * 0.4, h, shutter, 2, 4)}</>}{R(x, y, w, h, c, 4, 5)}{L(`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h / 2} L ${x + w} ${y + h / 2}`, 4)}</g>
);
const tiles = (x0: number, x1: number, y: number, h: number, c = TERRA) => (
  <g>{P(`M ${x0 - 30} ${y} L ${x1 + 30} ${y} L ${x1 - 20} ${y - h} L ${x0 + 20} ${y - h} Z`, c)}{rep(range(Math.floor(h / 30)), (i) => L(`M ${x0 - 20 + i * 8} ${y - (i + 1) * 30} L ${x1 + 20 - i * 8} ${y - (i + 1) * 30}`, 3))}</g>
);


// ── house kit: the pieces every house is built from, at the same finish as the Vietnamese wooden house ─────────────
const Window = ({ x, y, w = 100, h = 130, glass = "#9CC3DA", frame = "#F4F1EA", shutter }: { x: number; y: number; w?: number; h?: number; glass?: string; frame?: string; shutter?: string }) => (
  <g>
    {shutter && [-1, 1].map((s) => { const sx = s < 0 ? x - w * 0.46 : x + w + 4; return <g key={s}><rect x={sx} y={y - 4} width={w * 0.42} height={h + 8} fill={shutter} stroke={INK} strokeWidth={5} rx={3} />
      {Array.from({ length: Math.floor(h / 18) }, (_, i) => <path key={i} d={`M ${sx + 6} ${y + 10 + i * 18} L ${sx + w * 0.42 - 6} ${y + 10 + i * 18}`} stroke={INK} strokeWidth={2.5} opacity={0.5} />)}</g>; })}
    <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} fill={frame} stroke={INK} strokeWidth={6} rx={3} />
    <rect x={x} y={y} width={w} height={h} fill={glass} stroke={INK} strokeWidth={4} />
    <path d={`M ${x + w * 0.15} ${y + h * 0.75} L ${x + w * 0.55} ${y + h * 0.1} L ${x + w * 0.75} ${y + h * 0.1} L ${x + w * 0.35} ${y + h * 0.75} Z`} fill="#FFFFFF" opacity={0.35} />
    <path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h * 0.48} L ${x + w} ${y + h * 0.48}`} stroke={frame} strokeWidth={7} />
    <path d={`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h} M ${x} ${y + h * 0.48} L ${x + w} ${y + h * 0.48}`} stroke={INK} strokeWidth={2.5} opacity={0.6} />
    <rect x={x - 16} y={y + h + 6} width={w + 32} height={14} fill={frame} stroke={INK} strokeWidth={5} rx={2} />
    <rect x={x - 12} y={y + h + 20} width={w + 24} height={8} fill="#000" opacity={0.12} />
  </g>
);
const Door = ({ x, w = 130, h = 230, color = "#6E4524", arch = false, base = 0 }: { x: number; w?: number; h?: number; color?: string; arch?: boolean; base?: number }) => {
  const y = base - h, top = arch ? `M ${x} ${base} L ${x} ${y + w / 2} Q ${x} ${y} ${x + w / 2} ${y} Q ${x + w} ${y} ${x + w} ${y + w / 2} L ${x + w} ${base} Z` : `M ${x} ${base} L ${x} ${y} L ${x + w} ${y} L ${x + w} ${base} Z`;
  return (
    <g>
      <path d={top} fill="#3A2A20" stroke={INK} strokeWidth={10} transform={`translate(0 0)`} />
      <path d={top} fill={color} stroke={INK} strokeWidth={6} />
      <rect x={x + w * 0.14} y={y + (arch ? w * 0.45 : h * 0.1)} width={w * 0.72} height={h * 0.32} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} rx={4} />
      <rect x={x + w * 0.14} y={y + h * 0.56} width={w * 0.72} height={h * 0.34} fill="none" stroke={INK} strokeWidth={4} opacity={0.6} rx={4} />
      <rect x={x + w * 0.55} y={y} width={w * 0.45} height={h} fill="#000" opacity={0.12} />
      <circle cx={x + w * 0.8} cy={y + h * 0.52} r={8} fill={GOLD} stroke={INK} strokeWidth={3} />
      <rect x={x - 20} y={base - 4} width={w + 40} height={20} fill="#B9B3A6" stroke={INK} strokeWidth={5} rx={3} />
    </g>
  );
};
/** pitched roof with thickness: tiles ("tile") or slates ("slate"), the far half in shade, optional chimney */
const PitchRoof = ({ x0, x1, y, h, color, kind = "tile", chimney }: { x0: number; x1: number; y: number; h: number; color: string; kind?: "tile" | "slate"; chimney?: number }) => {
  const mid = (x0 + x1) / 2, ov = 34;
  const outline = `M ${x0 - ov} ${y} L ${mid} ${y - h} L ${x1 + ov} ${y} Z`;
  const rows = Math.floor(h / 30);
  return (
    <g>
      {chimney !== undefined && <g><rect x={chimney - 26} y={y - h * 0.9} width={52} height={h * 0.7} fill="#9A6A56" stroke={INK} strokeWidth={6} /><rect x={chimney - 32} y={y - h * 0.9 - 14} width={64} height={16} fill="#7A5244" stroke={INK} strokeWidth={5} /></g>}
      <path d={outline} fill={color} />
      <clipPath id={`rf${x0}${y}${h}`}><path d={outline} /></clipPath>
      <g clipPath={`url(#rf${x0}${y}${h})`}>
        {Array.from({ length: rows }, (_, i) => { const yy = y - (i + 0.6) * 30; return kind === "tile"
          ? <path key={i} d={Array.from({ length: Math.ceil((x1 - x0 + 2 * ov) / 44) + 1 }, (_, k) => `M ${x0 - ov + k * 44 - (i % 2) * 22} ${yy} q 22 14 44 0`).join(" ")} fill="none" stroke={INK} strokeWidth={3} opacity={0.45} />
          : <g key={i}><path d={`M ${x0 - ov} ${yy} L ${x1 + ov} ${yy}`} stroke={INK} strokeWidth={3} opacity={0.4} />{Array.from({ length: Math.ceil((x1 - x0) / 50) + 2 }, (_, k) => <path key={k} d={`M ${x0 - ov + k * 50 + (i % 2) * 25} ${yy} l 0 30`} stroke={INK} strokeWidth={2.5} opacity={0.35} />)}</g>; })}
        <path d={`M ${mid} ${y - h} L ${x1 + ov} ${y} L ${mid} ${y} Z`} fill="#1A0E08" opacity={0.18} />
      </g>
      <path d={outline} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M ${x0 - ov} ${y} L ${x1 + ov} ${y}`} stroke={shadeHex(color, 0.6)} strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${x0 - ov} ${y} L ${x1 + ov} ${y}`} stroke={INK} strokeWidth={4} transform="translate(0 8)" />
    </g>
  );
};
const shadeHex = (hex: string, f: number) => { const n = parseInt(hex.slice(1), 16); const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f))); return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`; };
/** wall texture: a few worn patches, shade under the eaves, a stone plinth */
const WallFinish = ({ x0, x1, y0, y1, color }: { x0: number; x1: number; y0: number; y1: number; color: string }) => (
  <g>
    {([[0.2, 0.3, 60], [0.75, 0.55, 80], [0.4, 0.8, 50]] as const).map(([u, v, r], i) => <ellipse key={i} cx={x0 + (x1 - x0) * u} cy={y0 + (y1 - y0) * v} rx={r} ry={r * 0.55} fill={shadeHex(color, i % 2 ? 0.92 : 1.05)} opacity={0.7} />)}
    <rect x={x0} y={y0} width={x1 - x0} height={50} fill="#1A0E08" opacity={0.2} />
    <rect x={x0 - 8} y={y1 - 46} width={x1 - x0 + 16} height={46} fill="#A9A396" stroke={INK} strokeWidth={6} />
    {Array.from({ length: Math.floor((x1 - x0) / 90) }, (_, i) => <path key={i} d={`M ${x0 + 60 + i * 90} ${y1 - 46} l 0 46`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
  </g>
);

export const TOWN: Record<string, PropDef> = {
  "white-house": { d: "whitewashed Mediterranean house with a terracotta roof and blue shutters", r: "bg_furniture", g: { w: 720, h: 840, cover: true },
    b: () => <g>
      <path d="M -320 0 L -320 -640 L 320 -640 L 320 0 Z" fill="#F6F1E6" stroke={INK} strokeWidth={7} />
      <WallFinish x0={-320} x1={320} y0={-640} y1={0} color="#F6F1E6" />
      <Window x={-230} y={-540} w={100} h={130} glass="#6F9AC8" frame="#F6F1E6" shutter="#2F6FA6" /><Window x={130} y={-540} w={100} h={130} glass="#6F9AC8" frame="#F6F1E6" shutter="#2F6FA6" />
      <Window x={130} y={-280} w={100} h={120} glass="#6F9AC8" frame="#F6F1E6" shutter="#2F6FA6" />
      <Door x={-80} w={150} h={250} color="#2F6FA6" arch base={-40} />
      {[-200, -150].map((x) => <g key={x}><path d={`M ${x - 30} -40 L ${x + 30} -40 L ${x + 24} -100 L ${x - 24} -100 Z`} fill={TERRA} stroke={INK} strokeWidth={5} /><circle cx={x} cy={-130} r={34} fill="#5E9E4A" stroke={INK} strokeWidth={5} />{[0, 1, 2].map((k) => <circle key={k} cx={x - 16 + k * 16} cy={-140 + (k % 2) * 14} r={8} fill={k === 1 ? "#E8509A" : RED} stroke={INK} strokeWidth={3} />)}</g>)}
      <PitchRoof x0={-320} x1={320} y={-640} h={150} color="#C26A42" kind="tile" chimney={200} />
    </g> },
  "stone-house": { d: "old European stone town house with a slate roof", r: "bg_furniture", g: { w: 660, h: 940, cover: true },
    b: () => <g>
      <path d="M -290 0 L -290 -760 L 290 -760 L 290 0 Z" fill="#C9BEAA" stroke={INK} strokeWidth={7} />
      {rep(range(11), (i) => rep(range(5), (j) => <rect x={-284 + j * 116 + (i % 2) * 52 - 26} y={-752 + i * 68} width={108} height={60} rx={8} fill={["#C9BEAA", "#BFB49F", "#D2C8B4"][(i + j) % 3]} stroke="#9C907A" strokeWidth={3} />))}
      <WallFinish x0={-290} x1={290} y0={-760} y1={0} color="#C9BEAA" />
      <Window x={-200} y={-650} w={100} h={150} glass="#8FB0C8" frame="#E8E0CE" /><Window x={100} y={-650} w={100} h={150} glass="#8FB0C8" frame="#E8E0CE" />
      <Window x={-200} y={-400} w={100} h={150} glass="#8FB0C8" frame="#E8E0CE" shutter="#5E7A5A" /><Window x={100} y={-400} w={100} h={150} glass="#8FB0C8" frame="#E8E0CE" shutter="#5E7A5A" />
      <Door x={-65} w={130} h={220} color="#6E4524" base={-46} />
      <PitchRoof x0={-290} x1={290} y={-760} h={190} color="#5A6270" kind="slate" chimney={-180} />
    </g> },
  "timber-house": { d: "half-timbered medieval house", r: "bg_furniture", g: { w: 680, h: 940, cover: true },
    b: () => <g>
      <path d="M -280 0 L -280 -400 L 280 -400 L 280 0 Z" fill="#E8DCC2" stroke={INK} strokeWidth={7} />
      <path d="M -310 -400 L -310 -730 L 310 -730 L 310 -400 Z" fill="#F0E6CE" stroke={INK} strokeWidth={7} />
      <WallFinish x0={-280} x1={280} y0={-400} y1={0} color="#E8DCC2" />
      {Bar("M -310 -730 L 310 -730 M -310 -400 L 310 -400 M -310 -730 L -310 -400 M 310 -730 L 310 -400 M -100 -730 L -100 -400 M 100 -730 L 100 -400 M -310 -730 L -100 -400 M 310 -730 L 100 -400 M -100 -560 L 100 -560", "#5A3A22", 16)}
      {Bar("M -280 -400 L -280 -46 M 280 -400 L 280 -46", "#5A3A22", 16)}
      <rect x={-310} y={-410} width={620} height={24} fill="#1A0E08" opacity={0.25} />
      <Window x={-55} y={-690} w={110} h={110} glass="#C9D8A0" frame="#5A3A22" />
      <Window x={-230} y={-320} w={100} h={120} glass="#C9D8A0" frame="#5A3A22" shutter="#8E3A2A" /><Window x={130} y={-320} w={100} h={120} glass="#C9D8A0" frame="#5A3A22" shutter="#8E3A2A" />
      <Door x={-60} w={120} h={210} color="#7A4A2A" arch base={-46} />
      <PitchRoof x0={-310} x1={310} y={-730} h={210} color="#9A4E34" kind="tile" chimney={170} />
    </g> },
  "arab-house": { d: "sandstone Middle-Eastern house with an arched door and flat roof", r: "bg_furniture", g: { w: 640, h: 760, cover: true },
    b: () => <g>{R(-300, -700, 600, 700, "#E2C28E", 4)}{rep(range(6), (i) => R(-300 + i * 100, -730, 70, 40, "#E2C28E", 0, 5))}{P("M -80 0 L -80 -260 Q 0 -360 80 -260 L 80 0 Z", "#6A4A2E")}
      {rep([-210, 150], (x) => P(`M ${x} -440 L ${x} -540 Q ${x + 30} -580 ${x + 60} -540 L ${x + 60} -440 Z`, "#3A2E2A", 5))}{L("M -300 -620 L 300 -620", 4, "#B8986A")}</g> },
  "brick-building": { d: "red brick city building", r: "bg_furniture", g: { w: 660, h: 1020, cover: true },
    b: () => <g>
      <path d="M -300 0 L -300 -960 L 300 -960 L 300 0 Z" fill="#B5643C" stroke={INK} strokeWidth={7} />
      {rep(range(24), (r) => <path d={`M -300 ${-960 + (r + 1) * 40} L 300 ${-960 + (r + 1) * 40}`} stroke="#8A4628" strokeWidth={2.5} />)}
      {rep(range(24), (r) => rep(range(9), (i) => <path d={`M ${-300 + i * 75 + (r % 2) * 37} ${-960 + r * 40} l 0 40`} stroke="#8A4628" strokeWidth={2.5} />))}
      <WallFinish x0={-300} x1={300} y0={-960} y1={0} color="#B5643C" />
      {rep([-860, -650, -440], (y) => rep([-230, -45, 140], (x) => <Window x={x} y={y} w={90} h={140} glass="#9CC3DA" frame="#F0E6D6" />))}
      <Door x={-70} w={140} h={230} color="#2F3A4A" arch base={-46} />
      <rect x={-320} y={-990} width={640} height={36} fill="#8A4628" stroke={INK} strokeWidth={6} />
      {rep(range(8), (i) => <rect x={-310 + i * 80} y={-1000} width={40} height={12} fill="#8A4628" stroke={INK} strokeWidth={4} />)}
    </g> },
  "apartment-block": { d: "modern apartment block with balconies", r: "bg_furniture", g: { w: 640, h: 1100, cover: true },
    b: () => <g>{R(-300, -1100, 600, 1100, "#E0DCD2", 4)}{rep(range(6), (i) => <g>{rep([-240, -40, 160], (x) => R(x, -1050 + i * 170, 90, 100, "#8FB8D0", 2, 4))}{R(-280, -940 + i * 170, 560, 14, "#B9B3A6", 2, 4)}</g>)}{R(-70, -150, 140, 150, "#5A6470", 4)}</g> },
  skyscraper: { d: "tall glass office tower (city)", r: "bg_furniture", g: { w: 520, h: 1400, cover: true },
    b: () => <g>{R(-240, -1400, 480, 1400, "#7FA0B8", 4)}{rep(range(18), (i) => L(`M -240 ${-1340 + i * 74} L 240 ${-1340 + i * 74}`, 3, "#5A7A90"))}{rep(range(5), (i) => L(`M ${-160 + i * 80} -1400 L ${-160 + i * 80} 0`, 3, "#5A7A90"))}<path d="M -200 -1300 L -40 -1300 L -200 -1000 Z" fill="#FFFFFF" opacity={0.3} /></g> },
  "shop-front": { d: "small shop front with a striped awning and a sign", r: "bg_furniture", g: { w: 640, h: 760, cover: true },
    b: () => <g>{R(-300, -760, 600, 760, "#E8D8B8", 4)}{R(-260, -720, 520, 90, "#2F6A5A", 6)}{L("M -180 -675 L 180 -675", 8, CREAM)}{rep(range(6), (i) => P(`M ${-300 + i * 100} -600 L ${-200 + i * 100} -600 L ${-210 + i * 100} -500 L ${-290 + i * 100} -500 Z`, i % 2 ? WHITE : RED, 5))}
      {R(-250, -460, 260, 300, "#BFDCEB", 4, 5)}{R(60, -460, 160, 460, WOOD, 4)}{C(190, -230, 10, GOLD, 3)}{R(-250, -160, 260, 160, WOOD_D, 4)}</g> },
  fountain: { d: "stone town fountain with water", r: "beside", g: { w: 520, h: 520 },
    b: (t) => <g>{P("M -250 0 L -240 -110 L 240 -110 L 250 0 Z", STONE_L)}{E(0, -110, 240, 30, "#C9C3B6")}{E(0, -114, 200, 20, WATER, 5)}{R(-30, -330, 60, 220, STONE_L, 6)}{E(0, -330, 110, 24, "#C9C3B6")}
      {rep([-1, 1], (d) => <path d={`M 0 -400 Q ${d * 90} ${-440 + 6 * Math.sin(t * 5)} ${d * 110} -340`} fill="none" stroke="#9ED0EC" strokeWidth={10} strokeLinecap="round" />)}{C(0, -410, 26, STONE_L, 5)}</g> },
  "park-bench": { d: "park bench with a backrest", r: "seat seat_front chair", g: { w: 560, h: 300, seat: 120 },
    b: () => <g>{Bar("M -220 0 L -220 -120 M 220 0 L 220 -120", DARK, 10)}{R(-270, -135, 540, 28, "#5E8A4A", 6)}{R(-270, -290, 540, 40, "#5E8A4A", 6)}{R(-270, -230, 540, 40, "#5E8A4A", 6)}{Bar("M -230 -130 L -240 -290 M 230 -130 L 240 -290", DARK, 10)}</g> },
  "bus-stop": { d: "bus stop shelter with a bench", r: "seat seat_front", g: { w: 640, h: 640, seat: 120 },
    b: () => <g>{Bar("M -290 0 L -290 -600 M 290 0 L 290 -600", METAL_D, 10)}{R(-320, -640, 640, 40, "#3D6B8F", 4)}<rect x={-280} y={-590} width={560} height={420} fill="#CFE8F0" opacity={0.4} stroke={INK} strokeWidth={5} />{R(-240, -135, 480, 26, METAL, 6)}{Legs([-200, 200], -110, METAL_D, 8)}{R(200, -560, 70, 70, YELLOW, 8, 5)}</g> },
  "traffic-light": { d: "traffic light on a pole", r: "", g: { w: 160, h: 760 },
    b: (t) => <g>{Bar("M 0 0 L 0 -520", DARK, 12)}{R(-50, -760, 100, 250, DARK, 14)}{C(0, -715, 30, Math.floor(t / 2) % 3 === 0 ? RED : "#5A2A2A", 4)}{C(0, -635, 30, Math.floor(t / 2) % 3 === 1 ? YELLOW : "#5A5A2A", 4)}{C(0, -555, 30, Math.floor(t / 2) % 3 === 2 ? "#4CC26A" : "#2A5A3A", 4)}</g> },
  "street-sign": { d: "street name sign on a pole", r: "", g: { w: 300, h: 700 },
    b: () => <g>{Bar("M 0 0 L 0 -680", METAL_D, 10)}{R(-140, -680, 280, 80, "#2F6FA6", 8)}{L("M -100 -640 L 100 -640", 8, WHITE)}</g> },
  mailbox: { d: "mailbox / post box", r: "", g: { w: 180, h: 420 },
    b: () => <g>{R(-70, -420, 140, 300, RED, 30)}{R(-50, -340, 100, 14, DARK, 4, 4)}{Bar("M 0 -120 L 0 0", DARK, 12)}</g> },
  "fire-hydrant": { d: "red fire hydrant", r: "", g: { w: 140, h: 220 },
    b: () => <g>{R(-40, -170, 80, 170, RED, 10)}{P("M -46 -170 Q 0 -230 46 -170 Z", RED)}{R(-64, -120, 128, 30, RED, 8, 5)}</g> },
  "trash-can": { d: "street trash bin", r: "", g: { w: 180, h: 260 },
    b: () => <g>{P("M -70 -230 L 70 -230 L 56 0 L -56 0 Z", "#5E7A5A")}{R(-80, -250, 160, 26, "#4E6A4A", 8)}{Planks(-60, -220, 120, 210, 4, true)}</g> },
  "phone-booth": { d: "red telephone booth", r: "", g: { w: 260, h: 760 },
    b: () => <g>{R(-120, -720, 240, 720, RED, 10)}{P("M -130 -720 Q 0 -780 130 -720 Z", RED)}{R(-90, -620, 180, 520, "#CFE8F0", 4, 5)}{L("M -90 -450 L 90 -450 M -90 -280 L 90 -280 M 0 -620 L 0 -100", 6, RED)}{R(-70, -700, 140, 40, WHITE, 4, 4)}</g> },
  "newspaper-kiosk": { d: "newspaper / magazine kiosk", r: "counter seat", g: { w: 520, h: 620, seat: 190, front: true },
    b: () => <g>{R(-240, -600, 480, 600, "#3E6A5A", 6)}{P("M -270 -600 L 270 -600 L 240 -660 L -240 -660 Z", "#2F5A4A")}{rep([-200, -110, -20, 70, 160], (x, i) => R(x, -560, 70, 100, [PAPER, YELLOW, PAPER, "#F2B8B8", PAPER][i]!, 2, 4))}</g>,
    f: () => <g>{R(-250, -205, 500, 26, WOOD, 6)}{R(-240, -180, 480, 180, "#3E6A5A", 4)}{rep([-180, -60, 60], (x) => R(x, -170, 100, 60, PAPER, 2, 4))}</g> },
  "cafe-table": { d: "small round café table with two chairs, outdoors", r: "table seat table_set", g: { w: 520, h: 300, seat: 190, front: true },
    b: () => <g>{rep([-210, 210], (x) => <g>{Bar(`M ${x} 0 L ${x} -280`, METAL_D, 8)}{R(x - 60, -130, 120, 20, METAL_D, 6, 5)}</g>)}{R(-20, -250, 40, 50, WHITE, 6, 4)}</g>,
    f: () => <g>{E(0, -200, 150, 24, WHITE)}{Bar("M 0 -190 L 0 -10 M -60 -6 L 60 -6", METAL_D, 10)}</g> },
  "market-umbrella": { d: "big market umbrella", r: "", g: { w: 600, h: 620 },
    b: () => <g>{Bar("M 0 0 L 0 -560", WOOD_D, 10)}<clipPath id="mkumb"><path d="M -290 -500 Q 0 -660 290 -500 Z" /></clipPath>
      <g clipPath="url(#mkumb)"><rect x={-300} y={-700} width={600} height={220} fill={RED} />{rep([-230, -90, 50, 190], (x) => <rect x={x} y={-700} width={70} height={220} fill={WHITE} />)}</g>{P("M -290 -500 Q 0 -660 290 -500 Z", "none")}</g> },
  "beach-umbrella": { d: "striped beach umbrella with a deck chair", r: "seat seat_front", g: { w: 640, h: 620, seat: 110, spot: 160 },
    b: () => <g><ellipse cx={-40} cy={-6} rx={260} ry={26} fill="#2A1A10" opacity={0.12} />{Bar("M -60 0 L -40 -560", WOOD_L, 8)}
      <clipPath id="bumb"><path d="M -330 -480 Q -40 -660 250 -480 Q 180 -500 110 -480 Q 40 -505 -40 -480 Q -120 -505 -190 -480 Q -260 -500 -330 -480 Z" /></clipPath>
      <g clipPath="url(#bumb)"><rect x={-340} y={-680} width={600} height={220} fill="#F2A93A" />{rep([-300, -160, -20, 120], (x) => <path d={`M ${x} -460 L ${x + 70} -460 L -40 -580 Z`} fill={WHITE} />)}<rect x={-340} y={-560} width={600} height={100} fill="#000" opacity={0.08} /></g>
      {P("M -330 -480 Q -40 -660 250 -480 Q 180 -500 110 -480 Q 40 -505 -40 -480 Q -120 -505 -190 -480 Q -260 -500 -330 -480 Z", "none")}
      {Bar("M 60 -10 L 260 -110 L 280 -300", "#6FA8D8", 10)}{P("M 70 -110 L 250 -110 L 270 -290 L 240 -300 L 220 -140 L 90 -140 Z", "#6FA8D8", 5)}{rep([0, 1, 2], (i) => L(`M ${95 + i * 50} -136 L ${100 + i * 50} -114`, 4, WHITE))}</g> },
  "lamp-post-old": { d: "old cast-iron street lantern", r: "", g: { w: 200, h: 880, top: 760 },
    b: (t, _v, night) => <g>{night && Glow(0, -780, 260, "#FFE28A", 1.35 + 0.1 * Math.sin(t * 5))}{Bar("M 0 0 L 0 -720", "#2F3A38", 14)}{R(-50, -40, 100, 40, "#2F3A38", 4)}{P("M -60 -720 L 60 -720 L 40 -840 L -40 -840 Z", "#FFE9A0")}{P("M -70 -840 L 70 -840 L 0 -880 Z", "#2F3A38")}<Flame t={t} y={-740} k={0.22} /></g> },
  "wall-lantern": { d: "lantern on a wall bracket", r: "noblock", g: { w: 160, h: 620 },
    b: (t, _v, night) => <g>{night && Glow(30, -545, 190, "#FFE08A", 1.2 + 0.08 * Math.sin(t * 4))}{Bar("M -60 -560 L 20 -560", DARK, 8)}{R(-10, -600, 80, 110, "#FFE08A", 8)}{P("M -16 -600 L 76 -600 L 30 -640 Z", DARK, 5)}</g> },
  "street-vendor-cart": { d: "wooden hand-cart of a fruit seller in an old town", r: "beside", g: { w: 600, h: 380 },
    b: () => <g>{P("M -260 -300 L 220 -300 L 200 -160 L -240 -160 Z", WOOD)}{rep(range(8), (i) => C(-200 + i * 56, -320 - (i % 2) * 20, 34, [ORANGE, RED, YELLOW, LEAF][i % 4]!, 5))}{C(-150, -110, 100, WOOD_L)}{C(-150, -110, 20, WOOD_D, 5)}{Bar("M 220 -240 L 330 -180", WOOD_D, 10)}{Bar("M 160 -160 L 170 0", WOOD_D, 10)}</g> },
  "stone-arch": { d: "stone archway / town gate", r: "bg_furniture", g: { w: 760, h: 860 },
    b: () => <g>{P("M -360 0 L -360 -860 L 360 -860 L 360 0 L 200 0 L 200 -440 Q 0 -680 -200 -440 L -200 0 Z", "#D8C7A4")}{rep(range(9), (i) => L(`M -360 ${-100 * (i + 1)} L -200 ${-100 * (i + 1)} M 200 ${-100 * (i + 1)} L 360 ${-100 * (i + 1)}`, 3, "#A8987A"))}{R(-380, -880, 760, 40, "#C8B794", 4)}</g> },
  "city-wall": { d: "old city / castle wall with battlements", r: "bg_furniture", g: { w: 900, h: 600, cover: true, seat: 520, top: 520 },
    b: () => <g>{R(-450, -520, 900, 520, "#B9AE98", 4)}{rep(range(8), (i) => R(-450 + i * 120, -600, 80, 80, "#B9AE98", 0, 5))}{rep(range(6), (i) => rep(range(7), (j) => <rect x={-440 + j * 130 + (i % 2) * 60} y={-500 + i * 85} width={110} height={70} fill="none" stroke="#968A74" strokeWidth={3} />))}</g> },
  "bridge": { d: "arched wooden footbridge (stand on it, walk across)", r: "seat", g: { w: 900, h: 420, seat: 260, top: 260 },
    b: () => <g>{P("M -450 0 Q 0 -320 450 0 L 420 0 Q 0 -270 -420 0 Z", WOOD)}{Bar("M -420 -60 Q 0 -420 420 -60", WOOD_D, 10)}{rep([-300, -150, 0, 150, 300], (x) => Bar(`M ${x} ${-260 + (x / 450) ** 2 * 240} L ${x} ${-360 + (x / 450) ** 2 * 240}`, WOOD_D, 8))}</g> },
  "stone-bridge": { d: "stone arch bridge over water", r: "seat", g: { w: 960, h: 360, seat: 260, top: 260 },
    b: () => <g>{P("M -480 0 L -480 -260 L 480 -260 L 480 0 L 260 0 Q 0 -260 -260 0 Z", STONE_L)}{R(-490, -300, 980, 40, "#B9B3A6", 4)}{rep([-400, -320, 320, 400], (x) => L(`M ${x} -250 L ${x} -10`, 3))}<path d="M -250 0 Q 0 -220 250 0 Z" fill={WATER} opacity={0.6} /></g> },
  pier: { d: "wooden pier / jetty over water", r: "seat", g: { w: 900, h: 260, seat: 140, top: 140 },
    b: () => <g><path d="M -460 -10 Q -230 -30 0 -10 T 460 -10 L 460 10 L -460 10 Z" fill={WATER} opacity={0.7} />{R(-450, -150, 900, 34, WOOD_L, 4)}{Planks(-450, -150, 900, 34, 12, true)}{rep([-400, -200, 0, 200, 400], (x) => Bar(`M ${x} -116 L ${x} 10`, WOOD_D, 16))}</g> },
  "lighthouse": { d: "lighthouse", r: "bg_furniture", g: { w: 360, h: 1200, cover: true },
    b: (t) => <g>{P("M -140 0 L -90 -900 L 90 -900 L 140 0 Z", WHITE)}{rep([-200, -500, -800], (y) => P(`M ${-140 + (-y / 900) * 50} ${y} L ${140 - (-y / 900) * 50} ${y} L ${136 - (-(y - 100) / 900) * 50} ${y - 100} L ${-136 + (-(y - 100) / 900) * 50} ${y - 100} Z`, RED, 5))}
      {R(-80, -1040, 160, 140, "#FFE08A", 6)}{P("M -100 -1040 L 0 -1140 L 100 -1040 Z", RED)}<path d={`M 0 -970 L ${600 * Math.cos(t)} ${-1000 - 80 * Math.sin(t)} L ${600 * Math.cos(t)} ${-940 - 80 * Math.sin(t)} Z`} fill="#FFF3B0" opacity={0.35} /></g> },
  windmill: { d: "old windmill", r: "bg_furniture", g: { w: 700, h: 1000, cover: true },
    b: (t) => <g>{P("M -170 0 L -110 -620 L 110 -620 L 170 0 Z", "#E8DCC2")}{P("M -140 -620 Q 0 -760 140 -620 Z", "#8E4A2E")}{R(-50, -180, 100, 180, WOOD_D, 6)}
      <g transform={`rotate(${(t * 40) % 360} 0 -620)`}>{rep([0, 90, 180, 270], (a) => <g transform={`rotate(${a} 0 -620)`}>{Bar("M 0 -620 L 0 -960", WOOD_D, 10)}{R(10, -940, 90, 290, CLOTH, 2, 5)}</g>)}</g>{C(0, -620, 24, WOOD_D, 5)}</g> },
  "clock-tower": { d: "town clock tower", r: "bg_furniture", g: { w: 400, h: 1300, cover: true },
    b: () => <g>{R(-160, -1050, 320, 1050, "#C9B894", 4)}{P("M -190 -1050 L 0 -1300 L 190 -1050 Z", "#5A6270")}{C(0, -900, 110, WHITE)}{L("M 0 -900 L 0 -970 M 0 -900 L 50 -880", 8)}{rep([-500, -250], (y) => win(-45, y, 90, 140))}{R(-70, -180, 140, 180, WOOD_D, 6)}</g> },
  church: { d: "small village church with a bell tower and a cross", r: "bg_furniture", g: { w: 760, h: 1100, cover: true },
    b: () => <g>{R(-340, -560, 500, 560, "#EDE6D6", 4)}{P("M -380 -560 L -90 -760 L 200 -560 Z", "#7A4A3A")}{R(160, -900, 200, 900, "#EDE6D6", 4)}{P("M 140 -900 L 260 -1060 L 380 -900 Z", "#7A4A3A")}{Bar("M 260 -1060 L 260 -1140 M 225 -1110 L 295 -1110", GOLD, 8)}
      {P("M -150 0 L -150 -240 Q -90 -320 -30 -240 L -30 0 Z", WOOD_D)}{P("M -280 -420 L -280 -500 Q -250 -540 -220 -500 L -220 -420 Z", "#6FA8D8", 5)}{P("M 40 -420 L 40 -500 Q 70 -540 100 -500 L 100 -420 Z", "#6FA8D8", 5)}{C(260, -760, 50, "#6FA8D8", 5)}</g> },
  "stall-awning": { d: "market stall with a striped cloth awning and goods (Middle-Eastern bazaar)", r: "counter seat table_set blocking", g: { w: 720, h: 640, seat: 190, front: true },
    b: () => <g>{Bar("M -330 0 L -330 -620 M 330 0 L 330 -620", WOOD_D, 12)}{rep(range(7), (i) => P(`M ${-360 + i * 103} -620 L ${-257 + i * 103} -620 L ${-257 + i * 103} -520 Q ${-308 + i * 103} -490 ${-360 + i * 103} -520 Z`, i % 2 ? CREAM : "#3D7A8F", 5))}
      {rep([-260, -170, 160, 250], (x, i) => R(x - 30, -470, 60, 80, [ORANGE, RED, GOLD, LEAF][i]!, 10, 4))}</g>,
    f: () => <g>{R(-340, -205, 680, 26, WOOD, 6)}{R(-320, -180, 640, 180, "#8A5A3A", 4)}{rep([-220, -40, 140], (x, i) => <g>{E(x + 40, -215, 70, 26, ["#D8402F", "#E8C24A", "#9A6A3A"][i]!, 5)}</g>)}</g> },
  "carpet-pile": { d: "pile of rolled and folded carpets", r: "seat", g: { w: 460, h: 260, seat: 200, cover: true },
    b: () => <g>{rep([[0, 0, "#A23B3B"], [0, -70, "#3D6B8F"], [0, -140, "#C9A86A"]] as const, ([x, y, c]) => <g>{R(x - 210, y - 70, 420, 70, c, 10)}{L(`M ${x - 200} ${y - 35} L ${x + 200} ${y - 35}`, 4, GOLD)}</g>)}{rep([0, 1], (i) => <g>{E(-140 + i * 130, -230, 44, 44, ["#5E8A4A", "#8E4A6A"][i]!)}{E(-140 + i * 130, -230, 18, 18, "none", 4)}</g>)}</g> },
  "brass-lanterns": { d: "hanging brass lanterns (bazaar)", r: "noblock", g: { w: 500, h: 900 },
    b: (t) => <g>{L("M -240 -880 L 240 -880", 6)}{rep([-160, 0, 160], (x, i) => <g transform={`rotate(${3 * Math.sin(t * 2 + i)} ${x} -880)`}>{L(`M ${x} -880 L ${x} ${-760 + i * 40}`, 3)}{P(`M ${x - 40} ${-760 + i * 40} L ${x + 40} ${-760 + i * 40} L ${x + 30} ${-660 + i * 40} L ${x - 30} ${-660 + i * 40} Z`, GOLD, 5)}{P(`M ${x - 30} ${-660 + i * 40} L ${x} ${-620 + i * 40} L ${x + 30} ${-660 + i * 40} Z`, GOLD, 5)}</g>)}</g> },
  "spice-baskets": { d: "baskets of colourful spices (market)", r: "beside", g: { w: 520, h: 200 },
    b: () => <g>{rep([-180, -60, 60, 180], (x, i) => <g>{P(`M ${x - 56} -120 L ${x + 56} -120 L ${x + 44} 0 L ${x - 44} 0 Z`, "#C49A5A", 5)}{P(`M ${x - 52} -120 Q ${x} -190 ${x + 52} -120 Z`, ["#D8402F", "#E8A93A", "#8A5A2E", "#D8C24A"][i]!, 5)}</g>)}</g> },
  "hospital-sign": { d: "clinic / pharmacy sign with a green cross", r: "", g: { w: 220, h: 700 },
    b: () => <g>{Bar("M 0 0 L 0 -540", METAL_D, 10)}{R(-100, -700, 200, 200, WHITE, 20)}{P("M -26 -680 L 26 -680 L 26 -626 L 80 -626 L 80 -574 L 26 -574 L 26 -520 L -26 -520 L -26 -574 L -80 -574 L -80 -626 L -26 -626 Z", "#3EA05A", 5)}</g> },
  "school-gate": { d: "school gate with a name board", r: "bg_furniture", g: { w: 820, h: 760 },
    b: () => <g>{R(-400, -620, 100, 620, "#E8D8B0", 4)}{R(300, -620, 100, 620, "#E8D8B0", 4)}{R(-300, -760, 600, 130, "#2F6FA6", 6)}{L("M -220 -695 L 220 -695", 10, YELLOW)}{rep(range(9), (i) => Bar(`M ${-270 + i * 68} 0 L ${-270 + i * 68} -420`, METAL_D, 6))}{Bar("M -300 -420 L 300 -420 M -300 -40 L 300 -40", METAL_D, 8)}</g> },
  // a plain pennant, never a national flag: anything tied to sovereignty stays out of the pictures (user 2026-12-11)
  "flag-pole": { d: "flagpole with a plain pennant (no national flag)", r: "", g: { w: 360, h: 1100 },
    b: (t) => <g>{Bar("M 0 0 L 0 -1080", METAL, 10)}{R(-60, -40, 120, 40, STONE_L, 4)}<path d={`M 6 -1060 Q ${70} ${-1040 + 12 * Math.sin(t * 4)} 190 -1010 Q 70 ${-990 + 12 * Math.sin(t * 4 + 1)} 6 -950 Z`} fill="#4E8C88" stroke={INK} strokeWidth={6} /><path d={`M 6 -1028 Q 70 ${-1022 + 8 * Math.sin(t * 4 + 0.5)} 150 -1010 Q 70 ${-1000 + 8 * Math.sin(t * 4 + 1)} 6 -986 Z`} fill="#EFE6D0" stroke="none" /></g> },
  statue2: { d: "bronze statue of a man on a plinth (town square)", r: "beside", g: { w: 360, h: 1000 },
    b: () => <g>{R(-150, -300, 300, 300, STONE_L, 4)}{R(-170, -320, 340, 30, STONE_L, 4)}{P("M -60 -320 L -50 -700 L 50 -700 L 60 -320 Z", "#6A8A7A")}{C(0, -770, 70, "#6A8A7A")}{Bar("M 50 -660 L 130 -820", "#6A8A7A", 22)}</g> },
};
