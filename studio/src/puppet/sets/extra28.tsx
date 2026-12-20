/** batch 28 (2026-12-13): city exteriors and night life, Vietnamese cities first — building fronts that make a street read at
 *  a glance (karaoke house, hotel with a revolving door, hospital ER, bank with an ATM, mall, phở shop, flower shop, bubble
 *  tea, beer street, club, apartment lobby, metro entrance, Hội An lantern lane), the furniture between them (market arch,
 *  school gate, bridge / riverside / Thê Húc railings, LED billboard, overpass pillar, bus stop pole, parking attendant,
 *  walk signal, electric box, alley mouth with tangled wires, painted street tree, flag pole) and strong night glows (neon
 *  that flickers, bulb strings, gas lamp with moths, a steaming manhole). Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, type PropDef, RED, RED_D, STONE, STONE_L, Steam, TERRA, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, Blobs, Fronds, L, Roof, Tyre, rep, range, s } from "./kit";
import { Box, Glow, Rod, Shape, Stones, dk, hash, lt, mix, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
/** an outlined stroke (cord, wire, rope): ink underneath, colour on top */
const Stroke = (d: string, c: string, w = 6, o = 6) => (
  <g><path d={d} fill="none" stroke={INK} strokeWidth={w + o} strokeLinecap="round" strokeLinejoin="round" />
    <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
);
/** neon flicker: mostly on, now and then a short dip */
const flick = (t: number, ph = 0) => (Math.sin(t * 23 + ph * 5.1) + Math.sin(t * 9.7 + ph) > 1.82 ? 0.3 : 1);
/** neon / lit lettering: by day a coloured tube with an ink edge, by night a bright core with a soft halo */
const Neon = (x: number, y: number, str: string, size: number, c: string, night: boolean | undefined, t: number, ph = 0, anchor: "middle" | "start" | "end" = "middle") => {
  const k = night ? flick(t, ph) : 1, font = { x, y, textAnchor: anchor, fontSize: size, fontWeight: 900, fontFamily: "sans-serif" } as const;
  return (
    <g>
      {night && <text {...font} fill={c} stroke={c} strokeWidth={size * 0.3} strokeLinejoin="round" opacity={0.32 * k}>{str}</text>}
      <text {...font} fill={night ? (k < 1 ? dk(c, 0.35) : lt(c, 0.6)) : dk(c, 0.12)} stroke={night ? "none" : INK} strokeWidth={Math.max(2, size * 0.05)} strokeLinejoin="round">{str}</text>
    </g>
  );
};
/** plain painted lettering */
const Txt = (x: number, y: number, str: string, size: number, c: string, anchor: "middle" | "start" | "end" = "middle", w = 900) =>
  <text x={x} y={y} textAnchor={anchor} fontSize={size} fontWeight={w} fontFamily="sans-serif" fill={c}>{str}</text>;
const STRAW_C = "#E2B851";
/** stair tread colour by depth (0 = nearest): fades into the dark / lit underground */
const mix2 = (night: boolean | undefined, k: number) => night ? mix("#E8E0C8", "#B8A070", k) : mix("#C9C3B6", "#3A3E44", k);
const BULB = ["#FFE07A", "#FF8A6A", "#9AE6FF", "#B6FF8A", "#FFB3E6"] as const;
/** a sagging string of light bulbs from (x0, y0) to (x1, y1) */
const Bulbs = (x0: number, y0: number, x1: number, y1: number, sag: number, n: number, night: boolean | undefined, t: number, multi = false) => {
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2 + sag * 2;
  return (
    <g>
      <path d={`M ${x0} ${y0} Q ${cx} ${cy} ${x1} ${y1}`} fill="none" stroke={INK} strokeWidth={4} />
      {rep(range(n), (i) => {
        const u = (i + 0.5) / n, x = (1 - u) ** 2 * x0 + 2 * u * (1 - u) * cx + u * u * x1, y = (1 - u) ** 2 * y0 + 2 * u * (1 - u) * cy + u * u * y1;
        const c = multi ? BULB[i % BULB.length]! : BULB[0], tw = 0.75 + 0.25 * Math.sin(t * 3 + i * 1.7);
        return <g>{night && Glow(x, y + 14, 36, c, tw)}<path d={`M ${x} ${y} L ${x} ${y + 6}`} stroke={INK} strokeWidth={4} />
          <circle cx={x} cy={y + 14} r={9} fill={night ? lt(c, 0.5) : lt(c, 0.25)} stroke={INK} strokeWidth={3} /></g>;
      })}
    </g>
  );
};
/** a pane of glass: sky-blue with glints by day, a lit room colour by night */
const Pane = (x: number, y: number, w: number, h: number, night: boolean | undefined, lit = "#FFD98A", day = "#9FC6D6", sw = 5) => (
  <g>{Box(x, y, w, h, night ? lit : day, { sw, flat: true })}
    {!night && <path d={`M ${x + w * 0.25} ${y + h * 0.12} L ${x + w * 0.08} ${y + h * 0.36} M ${x + w * 0.45} ${y + h * 0.12} L ${x + w * 0.14} ${y + h * 0.55}`} stroke="#FFFFFF" strokeWidth={Math.min(8, w * 0.06)} strokeLinecap="round" opacity={0.55} />}</g>
);
/** a grid of windows, some lit at night */
const Windows = (x0: number, y0: number, cols: number, rows: number, w: number, h: number, gx: number, gy: number, night: boolean | undefined, seed: number, lit = "#FFD98A", day = "#8FB4C4") => (
  <g>{rep(range(cols * rows), (i) => {
    const c = i % cols, r = Math.floor(i / cols), x = x0 + c * (w + gx), y = y0 + r * (h + gy), on = hash(seed, i) > 0.35;
    return <g>{Box(x, y, w, h, night ? (on ? lit : "#2A3040") : day, { sw: 5, flat: true })}{L(`M ${x + w / 2} ${y} L ${x + w / 2} ${y + h}`, 3)}</g>;
  })}</g>
);
/** five-point star path */
const star = (cx: number, cy: number, r: number) => range(10).map((i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.42 : r; return `${i ? "L" : "M"} ${(cx + rr * Math.cos(a)).toFixed(1)} ${(cy + rr * Math.sin(a)).toFixed(1)}`; }).join(" ") + " Z";
/** a parked scooter seen from the side, centred on x, facing right */
const Scooter = (x: number, c: string) => (
  <g>
    {Tyre(x - 95, -36, 36)}{Tyre(x + 100, -36, 36)}
    {Shape(`M ${x - 140} -70 L ${x - 120} -112 L ${x - 10} -118 L ${x + 20} -86 L ${x + 70} -86 L ${x + 96} -170 L ${x + 122} -168 L ${x + 120} -70 Q ${x + 100} -50 ${x + 60} -56 L ${x - 60} -56 Q ${x - 120} -50 ${x - 140} -70 Z`, c, { sw: 6 })}
    {Box(x - 120, -140, 120, 26, DARK, { rx: 10, sw: 5 })}
    {Rod(x + 108, -168, x + 100, -206, METAL_D, 8)}{Rod(x + 80, -206, x + 126, -204, DARK, 8)}
    <circle cx={x + 128} cy={-150} r={10} fill="#FFF3B0" stroke={INK} strokeWidth={3} />
  </g>
);
/** a little red plastic stool */
const Stool = (x: number, c = "#D23A3A", h = 120) => (
  <g>{Shape(`M ${x - 40} 0 L ${x - 30} ${-h} L ${x + 30} ${-h} L ${x + 40} 0 L ${x + 26} 0 L ${x + 18} ${-h + 40} L ${x - 18} ${-h + 40} L ${x - 26} 0 Z`, c, { sw: 5 })}
    {Box(x - 44, -h - 14, 88, 16, c, { rx: 6, sw: 5 })}</g>
);
/** a potted shrub at x */
const Planter = (x: number, w = 120, c = "#6A6F76") => (
  <g>{Box(x - w / 2, -110, w, 110, c, { rx: 6, sw: 5 })}{Blobs([[x - w * 0.22, -150, w * 0.32], [x + w * 0.2, -160, w * 0.34], [x, -195, w * 0.3]], LEAF, LEAF_D, 5)}</g>
);
/** a hanging silk lantern centred at (x, y) */
const SilkLantern = (x: number, y: number, c: string, night: boolean | undefined, t: number, k = 1, ph = 0) => {
  const a = sway(t, 5, ph);
  return (
    <g transform={`rotate(${a} ${x} ${y - 50 * k})`}>
      {night && Glow(x, y, 80 * k, c, 0.9)}
      <path d={`M ${x} ${y - 60 * k} L ${x} ${y - 42 * k}`} stroke={INK} strokeWidth={3} />
      <ellipse cx={x} cy={y} rx={34 * k} ry={40 * k} fill={night ? lt(c, 0.4) : c} {...s} strokeWidth={4} />
      <path d={`M ${x - 14 * k} ${y - 36 * k} Q ${x - 22 * k} ${y} ${x - 14 * k} ${y + 36 * k} M ${x + 14 * k} ${y - 36 * k} Q ${x + 22 * k} ${y} ${x + 14 * k} ${y + 36 * k}`} fill="none" stroke={dk(c, 0.35)} strokeWidth={2.5} />
      {rep([-1, 1], (d) => <rect x={x - 16 * k} y={y + d * 40 * k - (d < 0 ? 8 * k : 0)} width={32 * k} height={8 * k} fill={GOLD} stroke={INK} strokeWidth={2.5} />)}
      <path d={`M ${x} ${y + 48 * k} L ${x} ${y + 76 * k}`} stroke={RED} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

export const EXTRA28: Record<string, PropDef> = {
  // ── night-life fronts ───────────────────────────────────────────────────────
  "karaoke-building-neon": { d: "narrow karaoke building at night: a vertical neon KARAOKE sign that flickers, a lit board over tinted glass doors, coloured light in the room windows (quán karaoke)", r: "blocking bg_furniture",
    g: { w: 760, h: 1300 },
    b: (t, v, night) => {
      const wall = pick(v, ["#3A3550", "#2E3A4A", "#4A2E3E"]), neon = pick(v, ["#FF4FD8", "#3FE0FF", "#FFD23F"], 1), neon2 = pick(v, ["#3FE0FF", "#FF5A5A", "#7CFF6A"], 2);
      const name = pick(v, ["NICE", "VIP", "ÁNH SAO"], 3), cyc = Math.floor(t * 3) % 7;
      return (
        <g>
          {Box(-380, -1300, 760, 1300, wall)}
          {rep([-1200, -940], (y, r) => rep([-340, -150], (x, i) => <g>
            {Box(x, y, 160, 190, night ? pick(r * 3 + i + (v ?? 0), ["#B04FD8", "#4F7FD8", "#D84F9A", "#4FD8B0"]) : "#2A3040", { sw: 6, flat: true })}
            {L(`M ${x + 80} ${y} L ${x + 80} ${y + 190}`, 4)}{Box(x - 10, y + 190, 180, 14, lt(wall, 0.2), { sw: 4, flat: true })}</g>))}
          {night && Glow(-80, -640, 340, neon, 0.6)}
          {Box(-340, -720, 520, 150, "#16121E", { rx: 10 })}
          <rect x={-326} y={-706} width={492} height={122} rx={8} fill="none" stroke={night ? lt(neon2, 0.4) : dk(neon2, 0.1)} strokeWidth={6} opacity={night ? flick(t, 4) : 1} />
          {Neon(-80, -644, "KARAOKE", 62, neon, night, t, 0)}
          {Neon(-80, -598, name, 36, neon2, night, t, 2)}
          {night && Glow(280, -940, 260, neon, 0.5)}
          {Box(222, -1250, 116, 610, "#16121E", { rx: 10 })}
          {rep("KARAOKE".split(""), (ch, i) => Neon(280, -1180 + i * 80, ch, 64, night && i === cyc ? neon2 : neon, night, t, i + 1))}
          {Rod(222, -1100, 160, -1100, METAL_D, 10)}{Rod(222, -780, 160, -780, METAL_D, 10)}
          {Box(-300, -560, 440, 560, "#22202A", { sw: 6 })}
          {rep([0, 1], (i) => Box(-284 + i * 208, -544, 200, 544, night ? "#6A3A8A" : "#3E4656", { sw: 5, flat: true }))}
          {rep([-1, 1], (d) => Rod(-80 + d * 20, -330, -80 + d * 20, -230, GOLD, 8))}
          {rep(range(9), (i) => { const on = night && (i + Math.floor(t * 4)) % 3 === 0; return <g>{on && Glow(-280 + i * 50, -575, 26, YELLOW, 1)}<circle cx={-280 + i * 50} cy={-575} r={8} fill={on ? "#FFF6B0" : "#C9B87A"} stroke={INK} strokeWidth={3} /></g>; })}
          {Box(-330, -26, 500, 26, STONE_L, { sw: 5 })}
          {Planter(270, 110, "#2A2A30")}
        </g>
      );
    } },
  "club-entrance-neon": { d: "night club entrance: black brick front, a huge pink neon name, a door spilling coloured light, spotlights and velvet-rope stanchions (hộp đêm / bar)", r: "blocking bg_furniture",
    g: { w: 1200, h: 1000 },
    b: (t, v, night) => {
      const c = pick(v, ["#FF4FD8", "#3FE0FF", "#FF8A3A"]), word = pick(v, ["CLUB", "BAR", "LOUNGE"], 1);
      const beat = night ? 0.7 + 0.3 * Math.abs(Math.sin(t * 4.2)) : 0, door = pick(Math.floor(t * 2.1), ["#A04FFF", "#FF4F9A", "#4FB8FF", "#FFD24F"]);
      return (
        <g>
          {Box(-600, -1000, 1200, 1000, "#1B1920")}
          {rep(range(14), (r) => L(`M -592 ${-60 - r * 66} L 592 ${-60 - r * 66}`, 2.5, "#2E2A36"))}
          {night && rep([-1, 1], (d) => <path d={`M ${d * 520} -980 L ${d * 60} -40 L ${d * 260} -40 Z`} fill={c} opacity={0.12 * beat} />)}
          {rep([-1, 1], (d) => <g>{Box(d * 520 - 30, -990, 60, 40, METAL_D, { rx: 8, sw: 5 })}<circle cx={d * 520} cy={-944} r={14} fill={night ? "#FFFFFF" : METAL} stroke={INK} strokeWidth={4} /></g>)}
          {night && Glow(0, -800, 460, c, 0.55 * beat + 0.2)}
          {Neon(0, -740, word, word.length > 4 ? 150 : 200, c, night, t, 1)}
          <path d="M -380 -690 L 380 -690" stroke={night ? lt(c, 0.5) : dk(c, 0.1)} strokeWidth={8} strokeLinecap="round" opacity={night ? flick(t, 7) : 1} />
          {Neon(0, -634, "★ LIVE DJ ★", 40, "#FFE24F", night, t, 3)}
          {night && Glow(0, -280, 300, door, 0.8)}
          {Box(-150, -580, 300, 580, "#0E0D12", { sw: 7 })}
          {Box(-130, -560, 260, 560, night ? door : "#3A3644", { sw: 5, flat: true })}
          {rep([-1, 1], (d) => Rod(d * 20, -330, d * 20, -230, METAL, 8))}
          {Box(-190, -620, 380, 40, METAL_D, { sw: 5 })}
          {rep([-440, -260, 260, 440], (x) => <g>{Rod(x, -10, x, -170, GOLD, 10)}<circle cx={x} cy={-180} r={14} fill={GOLD} stroke={INK} strokeWidth={4} />{Box(x - 34, -14, 68, 14, GOLD, { rx: 6, sw: 4, flat: true })}</g>)}
          {rep([[-440, -260], [260, 440]] as const, ([a, b]) => Stroke(`M ${a} -160 Q ${(a + b) / 2} -90 ${b} -160`, "#B0262A", 10, 6))}
          {night && <rect x={-590} y={-14} width={1180} height={10} fill={c} opacity={0.75} />}
        </g>
      );
    } },
  "beer-street-shopfront": { d: "beer-street bar front (phố bia): BIA TƯƠI neon, kegs stacked by the door, bottle shelves inside, low plastic tables and stools on the pavement under bulb strings", r: "blocking bg_furniture",
    g: { w: 1200, h: 920 },
    b: (t, v, night) => {
      const wall = pick(v, ["#5A3A2A", "#2F3A44", "#6A2E2E"]), plastic = pick(v, ["#2F7FD0", "#D23A3A", "#2FA36B"], 1);
      return (
        <g>
          {Box(-600, -920, 1200, 920, wall)}
          {Box(-540, -620, 1080, 620, night ? "#7A4A26" : "#3A2A22", { sw: 6 })}
          {rep([-540, -420, -300], (y) => <g>{Box(-500, y, 1000, 14, WOOD_D, { sw: 4, flat: true })}
            {rep(range(16), (i) => <rect x={-480 + i * 62} y={y - 56} width={22} height={56} rx={8} fill={pick(i + y, ["#3E8A3C", "#7A4A1E", "#D9A93B", "#2F5F8F"])} stroke={INK} strokeWidth={3} />)}</g>)}
          {night && Glow(-160, -760, 360, "#FFD23F", 0.6)}
          {Box(-560, -880, 800, 200, "#141218", { rx: 10 })}
          {Neon(-160, -784, "BIA TƯƠI", 92, "#FFD23F", night, t, 0)}
          {Neon(-160, -712, "BEER • 10K", 46, "#3FE0FF", night, t, 2)}
          {Box(300, -880, 240, 200, "#C8352E", { rx: 10 })}
          {Txt(420, -800, "OPEN", 54, WHITE)}{Txt(420, -730, "24/7", 40, YELLOW)}
          {rep([[-560, -120], [-470, -120], [-515, -240]] as const, ([x, y]) => <g>{Box(x - 44, y, 88, 120, METAL, { rx: 16, sw: 5 })}<path d={`M ${x - 44} ${y + 40} L ${x + 44} ${y + 40} M ${x - 44} ${y + 84} L ${x + 44} ${y + 84}`} stroke={METAL_D} strokeWidth={5} /></g>)}
          {Bulbs(-600, -640, 0, -640, 40, 7, night, t)}{Bulbs(0, -640, 600, -640, 40, 7, night, t)}
          {rep([-160, 300], (x) => <g>
            {rep([-1, 1], (d) => Stool(x + d * 150, plastic, 100))}
            {rep([-1, 1], (d) => Rod(x + d * 80, -150, x + d * 86, 0, plastic, 12))}
            {Box(x - 110, -170, 220, 24, plastic, { rx: 8, sw: 5 })}
            {rep([-50, 0, 50], (dx) => <g><rect x={x + dx - 14} y={-232} width={28} height={62} rx={4} fill="#F2B53A" stroke={INK} strokeWidth={4} /><path d={`M ${x + dx - 16} -232 q 8 -12 16 -2 q 8 -10 16 2 Z`} fill={WHITE} stroke={INK} strokeWidth={3} /></g>)}
          </g>)}
        </g>
      );
    } },
  "nha-nghi-vertical-sign": { d: "tall vertical lit sign of a guesthouse on a pole: NHÀ NGHỈ letters in a neon frame, a 24/24 · MÁY LẠNH box below (biển nhà nghỉ)", r: "",
    g: { w: 280, h: 1100 },
    b: (t, v, night) => {
      const bg = pick(v, ["#1F4F9A", "#B0262A", "#1E6B4A"]), c = pick(v, ["#FFE24F", "#FFFFFF", "#FF9AE0"], 1), name = pick(v, ["HOA HỒNG", "BÌNH AN", "SAO MAI"], 2);
      return (
        <g>
          {Rod(0, 0, 0, -1060, METAL_D, 20)}
          {Box(-50, -30, 100, 30, STONE, { sw: 5 })}
          {night && Glow(0, -760, 300, c, 0.45)}
          {Box(-120, -1080, 240, 660, night ? lt(bg, 0.15) : bg, { rx: 14 })}
          <rect x={-104} y={-1064} width={208} height={628} rx={10} fill="none" stroke={night ? lt("#FF4F9A", 0.4) : "#C8357A"} strokeWidth={7} opacity={night ? flick(t, 2) : 1} />
          {Txt(0, -1028, name, 26, c)}
          {rep(["N", "H", "À", "", "N", "G", "H", "Ỉ"], (ch, i) => Neon(0, -960 + i * 64, ch, 62, c, night, t, i === 6 ? 9 : 0))}
          {Box(-110, -400, 220, 110, "#F4F1EA", { rx: 10 })}
          {Txt(0, -356, "24/24", 40, RED)}{Txt(0, -314, "MÁY LẠNH", 28, "#1F4F9A")}
        </g>
      );
    } },
  "rooftop-neon-letters": { d: "giant lit letters on a steel frame on a rooftop parapet, glowing over the city at night (chữ đèn trên nóc nhà)", r: "",
    g: { w: 1300, h: 760 },
    b: (t, v, night) => {
      const word = pick(v, ["XIN CHÀO", "SÀI GÒN", "HÀ NỘI"]), c = pick(v, ["#FF3B3B", "#FFD23F", "#3FE0FF"], 1);
      return (
        <g>
          {rep([-560, -400, -240, -80, 80, 240, 400, 560], (x) => Rod(x, -120, x, -620, METAL_D, 12))}
          {rep([-620, -380], (y) => Rod(-600, y, 600, y, METAL_D, 12))}
          {rep(range(7), (i) => L(`M ${-560 + i * 160} -380 L ${-400 + i * 160} -620`, 5, METAL_D))}
          {night && Glow(0, -470, 600, c, 0.5)}
          <text x={0} y={-400} textAnchor="middle" fontSize={210} fontWeight={900} fontFamily="sans-serif" fill="none" stroke={INK} strokeWidth={26} strokeLinejoin="round">{word}</text>
          {Neon(0, -400, word, 210, c, night, t, 3)}
          {Box(-650, -130, 1300, 130, "#9AA0A6")}
          {rep(range(9), (i) => L(`M ${-650 + (i + 1) * 130} -130 L ${-650 + (i + 1) * 130} 0`, 3))}
          {rep([-1, 1], (d) => <g>{Box(d * 520 - 40, -170, 80, 40, DARK, { sw: 4 })}{night && Glow(d * 520, -190, 80, "#FFFFFF", 0.6)}</g>)}
        </g>
      );
    } },
  "bubble-tea-shop-front": { d: "bubble tea shop front: pastel wall, a pink neon TRÀ SỮA with a cup logo, a serving window with cups of milk tea, a MENU A-board (tiệm trà sữa)", r: "blocking bg_furniture",
    g: { w: 1000, h: 880 },
    b: (t, v, night) => {
      const wall = pick(v, ["#F6D6E0", "#D8EEE4", "#F3E3C2"]), c = pick(v, ["#FF4FA0", "#2FB8A0", "#B06A3A"], 1);
      return (
        <g>
          {Box(-500, -880, 1000, 880, wall)}
          {night && Glow(-80, -760, 340, c, 0.55)}
          <circle cx={-370} cy={-760} r={84} fill={WHITE} {...s} />
          {Shape("M -404 -810 L -336 -810 L -346 -700 L -394 -700 Z", "#E9C79A", { sw: 5 })}
          {rep(range(5), (i) => <circle cx={-386 + i * 8} cy={-716} r={6} fill="#3A2418" />)}
          {Rod(-360, -810, -342, -850, c, 6)}
          {Box(-240, -860, 540, 200, night ? "#2A2030" : lt(wall, 0.35), { rx: 18, sw: 6 })}
          {Neon(30, -750, "TRÀ SỮA", 104, c, night, t, 1)}
          {Neon(30, -690, "milk tea • topping", 34, dk(c, 0.1), night, t, 4)}
          {Box(-440, -600, 560, 330, night ? "#FFE6B0" : "#7A5A48", { sw: 6 })}
          {rep(range(3), (i) => Box(-410 + i * 172, -580, 150, 120, CREAM, { sw: 4 }))}
          {rep(range(3), (i) => rep(range(3), (k) => <rect x={-396 + i * 172} y={-566 + k * 34} width={122} height={12} rx={4} fill={dk(CREAM, 0.3)} />))}
          {Box(-460, -290, 600, 50, lt(c, 0.2), { sw: 6 })}
          {Box(-440, -240, 560, 240, dk(wall, 0.12), { sw: 6 })}
          {rep(range(5), (i) => <g>
            {Shape(`M ${-420 + i * 110} -380 L ${-360 + i * 110} -380 L ${-368 + i * 110} -290 L ${-412 + i * 110} -290 Z`, pick(i, ["#E9C79A", "#C98A5A", "#F2B6C6", "#B9E0A0"]), { sw: 4 })}
            <ellipse cx={-390 + i * 110} cy={-382} rx={32} ry={9} fill={WHITE} stroke={INK} strokeWidth={3} />
            {rep(range(3), (k) => <circle cx={-402 + i * 110 + k * 11} cy={-302} r={5} fill="#3A2418" />)}
            {Rod(-384 + i * 110, -382, -376 + i * 110, -420, pick(i, [c, YELLOW, "#2F7FD0"]), 5)}
          </g>)}
          {Pane(200, -600, 240, 600, night, "#FFE2A8")}
          <rect x={200} y={-600} width={240} height={600} fill="none" {...s} />
          {Rod(220, -330, 220, -250, METAL_D, 8)}
          {Shape("M 300 0 L 350 -230 L 420 -230 L 470 0 Z", DARK, { sw: 5 })}
          {Txt(385, -170, "MENU", 30, WHITE)}
          {rep(range(3), (i) => L(`M ${360} ${-140 + i * 32} L ${410} ${-140 + i * 32}`, 3, WHITE))}
        </g>
      );
    } },
  // ── big fronts ──────────────────────────────────────────────────────────────
  "hotel-revolving-entrance": { d: "hotel entrance: stone front, a brass revolving door that turns, a canopy with the hotel name and stars on brass posts, red carpet, topiary pots and a doorman's podium (sảnh khách sạn)", r: "blocking bg_furniture",
    g: { w: 1100, h: 1050 },
    b: (t, v, night) => {
      const stone = pick(v, ["#E6DCC8", "#D9D2C6", "#CFC4B0"]), name = pick(v, ["GRAND", "LOTUS", "RIVERSIDE"], 1), brass = "#C9A23A";
      const a = t * 0.9, wings = range(4).map((k) => a + (k * Math.PI) / 2);
      return (
        <g>
          {Box(-550, -1050, 1100, 1050, stone)}
          {rep(range(7), (r) => L(`M -544 ${-140 - r * 130} L 544 ${-140 - r * 130}`, 3, dk(stone, 0.25)))}
          {Windows(-520, -1010, 1, 1, 220, 170, 0, 0, night, 11 + (v ?? 0))}{Windows(300, -1010, 1, 1, 220, 170, 0, 0, night, 12 + (v ?? 0))}
          {rep([-500, 240], (x) => <g>{Pane(x, -680, 260, 640, night)}{L(`M ${x + 130} -680 L ${x + 130} -40`, 4)}</g>)}
          {Box(-170, -700, 340, 60, brass, { rx: 8 })}
          {Box(-150, -640, 300, 640, night ? "#F2D9A0" : "#BFD8E2", { sw: 6, flat: true })}
          {rep(wings.filter((w) => Math.cos(w) < 0), (w) => Rod(0, -320, 140 * Math.sin(w), -320, dk(brass, 0.2), 6))}
          {rep(wings.filter((w) => Math.cos(w) < 0), (w) => Rod(140 * Math.sin(w), -620, 140 * Math.sin(w), -20, dk(brass, 0.2), 8))}
          {Rod(0, -630, 0, -10, brass, 12)}
          {rep(wings.filter((w) => Math.cos(w) >= 0), (w) => { const x = 140 * Math.sin(w); return <g>
            <rect x={Math.min(0, x)} y={-620} width={Math.max(2, Math.abs(x))} height={600} fill="#D8ECF2" opacity={0.65} />
            {Rod(x, -620, x, -20, brass, 10)}{Rod(0, -320, x, -320, brass, 8)}</g>; })}
          <rect x={-150} y={-640} width={300} height={640} fill="none" {...s} />
          {night && rep([-280, 0, 280], (x) => Glow(x, -730, 150, "#FFD98A", 0.9))}
          {Shape("M -440 -760 L 440 -760 L 470 -700 L -470 -700 Z", "#3A2C2A")}
          {Box(-470, -720, 940, 34, brass, { sw: 5 })}
          <text x={0} y={-860} textAnchor="middle" fontSize={64} fontWeight={900} fontFamily="serif" fill={night ? "#FFE6A0" : GOLD} stroke={INK} strokeWidth={4} paintOrder="stroke">{`HOTEL ${name}`}</text>
          {rep(range(5), (i) => <path d={star(-120 + i * 60, -960, 20)} fill={GOLD} stroke={INK} strokeWidth={3} />)}
          {rep([-1, 1], (d) => <g>{Rod(d * 440, -700, d * 440, -10, brass, 14)}<circle cx={d * 440} cy={-10} r={18} fill={brass} stroke={INK} strokeWidth={4} /></g>)}
          {Shape("M -170 0 L 170 0 L 140 -16 L -140 -16 Z", RED, { sw: 5 })}
          {rep([-1, 1], (d) => <g>{Box(d * 330 - 50, -120, 100, 120, "#2A2E35", { rx: 8, sw: 5 })}{Blobs([[d * 330, -190, 54], [d * 330, -280, 40], [d * 330, -345, 26]], LEAF_D, LEAF, 5)}</g>)}
          {Shape("M 220 0 L 230 -190 L 300 -190 L 310 0 Z", WOOD, { sw: 5 })}
          {Box(214, -214, 102, 26, WOOD_D, { sw: 5 })}
          {night && Glow(265, -240, 50, "#FFE08A", 1)}
          <circle cx={265} cy={-228} r={10} fill={night ? "#FFF6C8" : CREAM} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "hospital-er-entrance": { d: "hospital front with the emergency entrance: a lit red-cross box, the hospital name band, a CẤP CỨU / EMERGENCY canopy over sliding glass doors that open and close, a red beacon (cổng cấp cứu bệnh viện)", r: "blocking bg_furniture",
    g: { w: 1200, h: 1150 },
    b: (t, v, night) => {
      const name = pick(v, ["ĐA KHOA", "NHI ĐỒNG", "QUẬN 5"]), open = (Math.sin(t * 0.7) + 1) / 2 * 150, pulse = 0.5 + 0.5 * Math.sin(t * 6);
      return (
        <g>
          {Box(-600, -1150, 1200, 1150, "#E9EEF0")}
          {rep([-1010, -890], (y) => <g>{Box(-560, y, 1120, 90, night ? "#F3E4B0" : "#8FB4C4", { sw: 5, flat: true })}{rep(range(9), (i) => L(`M ${-560 + (i + 1) * 112} ${y} L ${-560 + (i + 1) * 112} ${y + 90}`, 3))}</g>)}
          {night && Glow(-460, -1060, 200, "#FF4040", 0.7)}
          {Box(-540, -1130, 160, 140, WHITE, { rx: 10 })}
          <path d="M -484 -1116 L -436 -1116 L -436 -1084 L -404 -1084 L -404 -1036 L -436 -1036 L -436 -1004 L -484 -1004 L -484 -1036 L -516 -1036 L -516 -1084 L -484 -1084 Z" fill={night ? "#FF5050" : RED} stroke={INK} strokeWidth={4} />
          {Box(-340, -1130, 880, 100, "#1F5FA8", { rx: 8 })}
          {Txt(100, -1062, `BỆNH VIỆN ${name}`, 54, WHITE)}
          {Box(-280, -620, 560, 620, night ? "#FFF4D6" : "#CFE0E6", { sw: 6, flat: true })}
          {rep([0, 1, 2], (i) => <rect x={-240 + i * 170} y={-560} width={110} height={140} fill={night ? "#E8D9B0" : "#B9CCD4"} stroke={INK} strokeWidth={3} />)}
          {Pane(-270 - open, -600, 270, 600, night, "#FFEFC8")}{Pane(0 + open, -600, 270, 600, night, "#FFEFC8")}
          {rep([-1, 1], (d) => Rod(d * (10 + open + 20), -330, d * (10 + open + 20), -250, METAL_D, 8))}
          {Box(-300, -640, 600, 640, "none", { sw: 8, flat: true })}
          {rep([-1, 1], (d) => Box(d > 0 ? 300 : -600, -640, 300, 640, "#DDE3E6", { flat: true }))}
          {rep([-1, 1], (d) => Rod(d * 460, -700, d * 460, 0, METAL, 26))}
          {Box(-500, -780, 1000, 90, "#C8352E", { sw: 6 })}
          {Txt(-60, -720, "CẤP CỨU", 62, WHITE)}
          {Txt(300, -720, "EMERGENCY", 32, "#FFE0E0")}
          {night && Glow(0, -800, 120 + 40 * pulse, "#FF3030", 0.9)}
          {Shape("M -36 -780 L -30 -820 Q 0 -846 30 -820 L 36 -780 Z", night ? (pulse > 0.5 ? "#FF6060" : "#B02020") : "#D84040", { sw: 5 })}
          {rep([-540, -400, 400, 540], (x) => <g>{Rod(x, -10, x, -110, "#F0C02A", 18)}{rep([-80, -40], (y) => L(`M ${x - 9} ${y} L ${x + 9} ${y + 8}`, 5, INK))}</g>)}
          {Box(330, -500, 220, 120, "#2E8A4E", { rx: 8, sw: 5 })}
          {Txt(440, -452, "LỐI VÀO", 30, WHITE)}{Txt(440, -408, "➜", 34, WHITE)}
        </g>
      );
    } },
  "bank-front-atm": { d: "bank branch front: stone pilasters, a coloured NGÂN HÀNG sign band, glass doors (a rolling shutter comes down at night) and an ATM set into the wall with a lit screen (ngân hàng có cây ATM)", r: "blocking bg_furniture",
    g: { w: 1200, h: 1050 },
    b: (t, v, night) => {
      const brand = pick(v, ["#0F6B44", "#1F4F9A", "#B0262A"]), name = pick(v, ["NGÂN HÀNG Á ĐÔNG", "NGÂN HÀNG PHƯƠNG NAM", "NGÂN HÀNG SÔNG HỒNG"], 1);
      return (
        <g>
          {Box(-600, -1050, 1200, 1050, "#E2DDD2")}
          {Stones(-600, -300, 1200, 300, "#BFB8AA", { row: 75, minW: 150, maxW: 220, seed: 28, rx: 2 })}
          {Box(-570, -1020, 1140, 140, brand, { rx: 8 })}
          <circle cx={-470} cy={-950} r={46} fill={WHITE} stroke={INK} strokeWidth={5} />
          <path d={star(-470, -950, 30)} fill={brand} />
          {Txt(40, -930, name, 52, WHITE)}
          {night && Glow(0, -950, 420, brand, 0.35)}
          {rep([-560, -330, 210, 440], (x) => Box(x, -860, 120, 860, "#EFEAE0", { sw: 6 }))}
          {Box(-210, -720, 420, 720, "#3A3F47", { sw: 6 })}
          {night ? <g>{Box(-200, -700, 400, 700, "#8C949C", { sw: 5 })}{rep(range(16), (i) => L(`M -200 ${-660 + i * 42} L 200 ${-660 + i * 42}`, 3, "#5A6270"))}{Box(-40, -40, 80, 20, METAL_D, { sw: 3 })}</g>
            : <g>{Pane(-196, -700, 194, 700, night, "#FFE6A8", "#A9CCD8")}{Pane(2, -700, 194, 700, night, "#FFE6A8", "#A9CCD8")}{rep([-1, 1], (d) => Rod(d * 26, -400, d * 26, -300, METAL, 8))}</g>}
          {Box(-460, -700, 100, 200, night ? "#FFE2A0" : "#9FC6D6", { sw: 5, flat: true })}
          {Box(260, -650, 160, 70, "#1F5FA8", { rx: 8, sw: 5 })}
          {night && Glow(340, -615, 120, "#7FC8FF", 0.8)}
          {Txt(340, -598, "ATM", 44, WHITE)}
          {Box(250, -570, 180, 330, "#2A2E35", { sw: 6 })}
          {Box(268, -550, 144, 300, "#B9C2CB", { sw: 5 })}
          {Box(284, -530, 112, 80, night ? "#7FD8FF" : "#3A6B8A", { sw: 4, flat: true })}
          {Txt(340, -484, "XIN CHÀO", 18, night ? "#0A2A44" : "#CFE6F0")}
          {rep(range(9), (i) => <rect x={292 + (i % 3) * 28} y={-430 + Math.floor(i / 3) * 22} width={22} height={16} rx={3} fill={CREAM} stroke={INK} strokeWidth={2} />)}
          <rect x={380} y={-430} width={12} height={60} rx={3} fill={DARK} />
          {Box(284, -330, 112, 18, DARK, { sw: 3 })}
          {Box(-260, -30, 520, 30, STONE_L, { sw: 5 })}
          {Box(-500, -780, 40, 26, WHITE, { rx: 6, sw: 4 })}<circle cx={-492} cy={-760} r={6} fill={night ? "#FF3030" : DARK} />
        </g>
      );
    } },
  "mall-glass-entrance": { d: "shopping mall entrance: a glass curtain wall, a lit name band, automatic glass doors that slide apart, a glass canopy on steel rods, SALE banners and planters (lối vào trung tâm thương mại)", r: "blocking bg_furniture",
    g: { w: 1300, h: 1150 },
    b: (t, v, night) => {
      const name = pick(v, ["PLAZA", "CITY MALL", "SKY CENTER"]), c = pick(v, ["#FFD23F", "#FFFFFF", "#FF7A9A"], 1), open = 30 + 90 * Math.max(0, Math.sin(t * 0.8));
      return (
        <g>
          {Box(-650, -1150, 1300, 1150, "#D9DEE2")}
          {Box(-620, -1120, 1240, 360, night ? "#2C3E5A" : "#8FB8CC", { sw: 6, flat: true })}
          {rep(range(7), (i) => L(`M ${-620 + (i + 1) * 155} -1120 L ${-620 + (i + 1) * 155} -760`, 4))}
          {L("M -620 -940 L 620 -940", 4)}
          {night && rep(range(8), (i) => hash(5, i) > 0.4 ? <rect x={-610 + i * 155} y={-1110} width={135} height={160} fill="#FFD98A" opacity={0.75} /> : null)}
          {night && Glow(0, -700, 420, c, 0.45)}
          {Box(-420, -750, 840, 100, DARK, { rx: 8 })}
          {Neon(0, -676, name, 76, c, night, t, 1)}
          {Box(-340, -620, 680, 620, night ? "#FFEFC8" : "#BFD6E0", { sw: 6, flat: true })}
          {rep(range(3), (i) => <rect x={-300 + i * 220} y={-560} width={160} height={200} fill={night ? "#F2D9A0" : "#A9C2CC"} stroke={INK} strokeWidth={3} />)}
          {Pane(-300 - open, -560, 300, 560, night, "#FFF4DA")}{Pane(open, -560, 300, 560, night, "#FFF4DA")}
          {rep([-1, 1], (d) => <rect x={d > 0 ? open + 10 : -open - 30} y={-330} width={20} height={70} rx={4} fill={METAL_D} stroke={INK} strokeWidth={3} />)}
          {rep([-1, 1], (d) => Box(d > 0 ? 340 : -650, -620, 310, 620, "#C9CED2", { flat: true }))}
          {Box(-400, -660, 800, 26, "#CFE6EE", { sw: 5 })}
          {rep([-1, 1], (d) => L(`M ${d * 390} -660 L ${d * 560} -760`, 5, METAL_D))}
          {rep([[-600, "SALE", "50%", RED], [420, "NEW", "IN", "#2F7FD0"]] as const, ([x, a, b, col]) => <g>
            {Box(x, -600, 180, 400, col, { rx: 6 })}{Txt(x + 90, -480, a, 54, WHITE)}{Txt(x + 90, -400, b, 60, YELLOW)}
            {Rod(x + 20, -620, x + 160, -620, METAL_D, 6)}</g>)}
          {rep([-480, 480], (x) => Planter(x, 140))}
          {Box(-360, -24, 720, 24, STONE_L, { sw: 5 })}
        </g>
      );
    } },
  "apartment-lobby-entrance": { d: "apartment tower lobby entrance: granite base, a cantilever canopy with the block name lit (TOÀ A2), glass doors with mailboxes and a guard desk inside, intercom panel, planters (sảnh chung cư)", r: "blocking bg_furniture",
    g: { w: 1200, h: 1100 },
    b: (t, v, night) => {
      const block = pick(v, ["TOÀ A2", "TOÀ B1", "TOÀ S3"]), clad = pick(v, ["#5A5E66", "#8A7F72", "#3E4650"], 1);
      return (
        <g>
          {Box(-600, -1100, 1200, 1100, "#E6E2DA")}
          {rep([-1070, -900], (y) => <g>{Windows(-560, y, 5, 1, 180, 110, 50, 0, night, y + (v ?? 0))}{Box(-580, y + 118, 1160, 22, WHITE, { sw: 5 })}
            {rep(range(23), (i) => L(`M ${-570 + i * 50} ${y + 118} L ${-570 + i * 50} ${y + 80}`, 3))}</g>)}
          {Box(-600, -740, 1200, 740, clad)}
          {rep(range(6), (r) => L(`M -600 ${-120 * (r + 1)} L 600 ${-120 * (r + 1)}`, 2.5, lt(clad, 0.25)))}
          {Box(-360, -600, 720, 600, night ? "#FFEBC0" : "#B9D2DC", { sw: 6, flat: true })}
          {rep(range(12), (i) => <rect x={-340 + (i % 4) * 44} y={-520 + Math.floor(i / 4) * 40} width={36} height={30} rx={3} fill={METAL} stroke={INK} strokeWidth={2.5} />)}
          {Box(110, -230, 200, 110, WOOD, { sw: 4 })}
          {night && Glow(210, -260, 60, "#FFF2B0", 0.8)}
          {rep([-1, 0, 1], (k) => L(`M ${k * 180} -600 L ${k * 180} 0`, 6))}
          {rep([-1, 1], (d) => Rod(d * 22, -340, d * 22, -240, METAL, 8))}
          {Box(-360, -600, 720, 600, "none", { sw: 7, flat: true })}
          {night && rep([-240, 0, 240], (x) => Glow(x, -660, 130, "#FFE2A0", 0.9))}
          {Box(-460, -700, 920, 50, "#D9D6CF", { sw: 6 })}
          {Box(-200, -760, 400, 60, "#1A1C22", { rx: 6, sw: 5 })}
          {Neon(0, -714, block, 44, "#FFFFFF", night, t, 6)}
          {Box(400, -440, 70, 110, "#2A2E35", { rx: 6, sw: 4 })}
          {rep(range(6), (i) => <circle cx={420 + (i % 2) * 30} cy={-410 + Math.floor(i / 2) * 26} r={7} fill={night ? "#7FD8FF" : METAL} stroke={INK} strokeWidth={2} />)}
          {rep([-500, 500], (x) => Planter(x, 150, "#2A2E35"))}
          {Box(-400, -36, 800, 36, STONE_L, { sw: 5 })}
          {Box(-380, -20, 760, 20, lt(STONE_L, 0.2), { sw: 4 })}
        </g>
      );
    } },
  // ── street-level shops ──────────────────────────────────────────────────────
  "pho-shop-doorway": { d: "phở shop front: a big PHỞ BÒ signboard, the glass cabinet with hanging beef and noodles at the doorway, a huge broth pot steaming over the fire, low tables and stools inside (quán phở)", r: "blocking bg_furniture",
    g: { w: 1000, h: 960 },
    b: (t, v, night) => {
      const wall = pick(v, ["#E9D9B0", "#D8E2D0", "#F0D0B8"]), sign = pick(v, ["#F2C230", "#C8352E", "#2E6B4E"], 1), ink = sign === "#F2C230" ? RED : YELLOW;
      const name = pick(v, ["GIA TRUYỀN", "HÀ NỘI", "NAM ĐỊNH"], 2);
      return (
        <g>
          {Box(-500, -960, 1000, 960, wall)}
          {Box(-470, -940, 940, 190, sign, { rx: 10 })}
          {Txt(0, -824, "PHỞ BÒ", 118, ink)}
          {Txt(0, -772, `${name} • TÁI • NẠM • GẦU`, 30, sign === "#F2C230" ? INK : WHITE)}
          {Box(-430, -720, 860, 720, night ? "#8A5A2E" : "#5A3E2A", { sw: 6 })}
          {Box(160, -660, 220, 150, CREAM, { sw: 4 })}
          {rep(range(4), (i) => <rect x={180} y={-640 + i * 32} width={180} height={12} rx={4} fill={dk(CREAM, 0.3)} />)}
          {rep([140, 330], (x) => <g>{Box(x - 70, -200, 140, 18, "#D9B45A", { sw: 4 })}{rep([-1, 1], (d) => Rod(x + d * 55, -184, x + d * 58, -40, "#D9B45A", 8))}</g>)}
          {night && Glow(-280, -520, 220, "#FFE2A0", 0.6)}
          {Box(-460, -380, 330, 380, WOOD, { grain: "v" })}
          {Box(-460, -620, 330, 240, night ? "#FFF0C8" : "#D8ECF2", { sw: 6, flat: true })}
          {Rod(-450, -590, -140, -590, METAL_D, 6)}
          {rep(range(4), (i) => <path d={`M ${-420 + i * 72} -590 l 0 14 q 24 6 22 50 q -10 26 -32 20 q -16 -30 10 -70`} fill={pick(i, ["#8A3A2A", "#A0522D", "#7A3424", "#B0643C"])} stroke={INK} strokeWidth={4} />)}
          {rep(range(5), (i) => <path d={`M ${-440 + i * 56} -400 q 10 -40 26 0 q 10 -40 26 0`} fill="none" stroke={WHITE} strokeWidth={5} />)}
          {Box(-470, -400, 350, 22, WOOD_D, { sw: 5 })}
          {Txt(-295, -250, "PHỞ", 64, YELLOW)}
          {Box(-80, -250, 230, 250, DARK, { sw: 6 })}
          {night ? Glow(35, -260, 140, "#FF8A2B", 1) : Glow(35, -260, 80, "#FF8A2B", 0.6)}
          {rep(range(5), (i) => <path d={`M ${-30 + i * 22} -250 q 6 -${18 + 8 * Math.sin(t * 9 + i)} 0 -${26 + 10 * Math.sin(t * 7 + i)}`} fill="#FF9A2B" stroke={INK} strokeWidth={2.5} />)}
          {Box(-110, -490, 290, 240, METAL, { rx: 16 })}
          <ellipse cx={35} cy={-490} rx={146} ry={24} fill={lt(METAL, 0.2)} {...s} strokeWidth={6} />
          <ellipse cx={35} cy={-490} rx={120} ry={16} fill="#B5743A" stroke={INK} strokeWidth={4} />
          {rep([-1, 1], (d) => <path d={`M ${35 + d * 145} -440 q ${d * 30} 0 ${d * 30} 30`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
          {Steam(t, 0, -510, 1.6)}{Steam(t + 1.3, 70, -500, 1.3)}
          {rep([270, 400], (x, i) => Stool(x, pick(i, ["#2F7FD0", "#D23A3A"]), 110))}
        </g>
      );
    } },
  "flower-shop-front": { d: "flower shop front (shop hoa): a pink SHOP HOA sign, striped awning, a window of bouquets, a tiered stand of zinc buckets full of flowers on the pavement", r: "blocking bg_furniture",
    g: { w: 1000, h: 880 },
    b: (t, v, night) => {
      const wall = pick(v, [WHITE, "#F3E3C2", "#DDE8E0"]), aw = pick(v, ["#E86A8A", "#3E8A3C", "#7A4E8C"], 1);
      const FL = ["#F04A6A", "#FFD23F", "#FFFFFF", "#FF8AB8", "#E8893A", "#B06AE0"] as const;
      return (
        <g>
          {Box(-500, -880, 1000, 880, wall)}
          {Box(-420, -860, 840, 120, "#F7C6D4", { rx: 14 })}
          {Txt(0, -780, "SHOP HOA", 76, "#B0264A")}
          {rep([-380, 380], (x, i) => <g>{rep(range(5), (k) => <circle cx={x + 18 * Math.cos(k * 1.256)} cy={-800 + 18 * Math.sin(k * 1.256)} r={13} fill={FL[(i + k) % 6]!} stroke={INK} strokeWidth={3} />)}<circle cx={x} cy={-800} r={9} fill={YELLOW} stroke={INK} strokeWidth={3} /></g>)}
          {Pane(-440, -660, 560, 420, night, "#FFE4B8")}
          {rep(range(5), (i) => <g>{Box(-410 + i * 105, -330, 70, 80, pick(i, [METAL, "#C98A5A", WHITE]), { sw: 4 })}
            {rep(range(4), (k) => <circle cx={-390 + i * 105 + (k % 2) * 30} cy={-360 - Math.floor(k / 2) * 30} r={18} fill={FL[(i * 2 + k) % 6]!} stroke={INK} strokeWidth={3} />)}</g>)}
          <rect x={-440} y={-660} width={560} height={420} fill="none" {...s} />
          {Pane(200, -660, 240, 660, night, "#FFE4B8")}<rect x={200} y={-660} width={240} height={660} fill="none" {...s} />
          {Rod(224, -360, 224, -280, METAL_D, 8)}
          {rep(range(8), (i) => Shape(`M ${-500 + i * 125} -720 L ${-375 + i * 125} -720 L ${-375 + i * 125} -660 Q ${-437 + i * 125} -630 ${-500 + i * 125} -660 Z`, i % 2 ? WHITE : aw, { sw: 5 }))}
          {rep([2, 1, 0], (r) => Box(-470 + r * 40, -80 - r * 70, 600 - r * 80, 80 + r * 70, WOOD_L, { sw: 5 }))}
          {rep(range(14).reverse(), (i) => { const r = i < 6 ? 0 : i < 11 ? 1 : 2, k = i < 6 ? i : i < 11 ? i - 6 : i - 11, x = -430 + r * 40 + k * 100, y = -80 - r * 70;
            return <g>{Shape(`M ${x - 30} ${y} L ${x - 36} ${y - 60} L ${x + 36} ${y - 60} L ${x + 30} ${y} Z`, METAL, { sw: 4 })}
              {rep(range(5), (j) => <path d={`M ${x - 20 + j * 10} ${y - 60} L ${x - 30 + j * 15} ${y - 110 - (j % 2) * 16}`} stroke={LEAF_D} strokeWidth={5} />)}
              {rep(range(5), (j) => <circle cx={x - 30 + j * 15} cy={y - 116 - (j % 2) * 16 + Math.sin(t * 1.5 + i + j) * 2} r={14} fill={FL[(i + j) % 6]!} stroke={INK} strokeWidth={3} />)}</g>; })}
        </g>
      );
    } },
  "cafe-terrace-fairy-lights": { d: "pavement café terrace at dusk: CÀ PHÊ board, a canvas awning hung with curtains of fairy lights, two small rattan tables with chairs and cups, potted plants (quán cà phê sân hiên)", r: "blocking bg_furniture",
    g: { w: 1200, h: 860 },
    b: (t, v, night) => {
      const wall = pick(v, ["#E9DCC0", "#C9D8D0", "#3A3F47"]), aw = pick(v, ["#2E5A4A", "#8A3A2A", "#2C3E5A"], 1);
      return (
        <g>
          {Box(-600, -860, 1200, 860, wall)}
          {Box(-560, -620, 640, 440, night ? "#FFD98A" : "#8FB4C4", { sw: 6, flat: true })}
          {rep(range(3), (i) => L(`M ${-560 + (i + 1) * 160} -620 L ${-560 + (i + 1) * 160} -180`, 5))}
          {Box(170, -640, 300, 640, "#5A3A2A", { sw: 6 })}{Pane(190, -620, 260, 620, night, "#FFD98A")}
          {Box(-300, -840, 600, 110, WOOD_D, { rx: 10, grain: "h" })}
          {Txt(0, -768, "CÀ PHÊ", 72, CREAM)}
          {Shape("M -600 -720 L 600 -720 L 600 -660 L -600 -660 Z", aw, { sw: 6 })}
          {rep(range(12), (i) => <path d={`M ${-600 + i * 100} -660 Q ${-550 + i * 100} -628 ${-500 + i * 100} -660`} fill={aw} {...s} strokeWidth={5} />)}
          {rep(range(19), (i) => { const x = -570 + i * 63, len = 120 + 50 * Math.sin(i * 2.1);
            return <g><path d={`M ${x} -650 q ${4 * Math.sin(t + i)} ${len / 2} 0 ${len}`} fill="none" stroke={INK} strokeWidth={2} />
              {rep(range(4), (k) => { const y = -640 + (k + 1) * (len / 4.4), on = 0.6 + 0.4 * Math.sin(t * 4 + i * 1.3 + k * 2);
                return <g>{night && Glow(x, y, 18, "#FFE07A", on)}<circle cx={x} cy={y} r={5} fill={night ? "#FFF6C0" : "#E8DDB0"} stroke={INK} strokeWidth={1.5} /></g>; })}</g>; })}
          {rep([-330, 300], (x) => <g>
            {rep([-1, 1], (d) => <g>{Rod(x + d * 150, -150, x + d * 160, 0, "#B08A50", 10)}{Rod(x + d * 110, -150, x + d * 100, 0, "#B08A50", 10)}
              {Shape(`M ${x + d * 100} -150 L ${x + d * 168} -150 L ${x + d * 176} -300 Q ${x + d * 134} -320 ${x + d * 100} -300 Z`, "#C9A266", { sw: 5 })}
              {Box(x + d * 134 - 40, -168, 80, 22, "#C9A266", { rx: 8, sw: 4 })}</g>)}
            {Rod(x, -200, x, 0, "#8A6A3A", 12)}{Box(x - 50, -14, 100, 14, "#8A6A3A", { sw: 4, flat: true })}
            <ellipse cx={x} cy={-210} rx={80} ry={16} fill="#D9B880" {...s} strokeWidth={5} />
            {rep([-1, 1], (d) => <g><path d={`M ${x + d * 30 - 14} -252 L ${x + d * 30 + 14} -252 L ${x + d * 30 + 10} -220 L ${x + d * 30 - 10} -220 Z`} fill={d < 0 ? WHITE : "#6A3A1E"} stroke={INK} strokeWidth={3} /></g>)}
          </g>)}
          {rep([-560, 560], (x) => <g>{Box(x - 40, -100, 80, 100, TERRA, { sw: 5 })}{Fronds(x, -100, 140, [60, 80, 100, 120], LEAF, 34)}</g>)}
        </g>
      );
    } },
  "hoi-an-lantern-lane": { d: "Hội An old-town house front: ochre wall, tiled eave, wooden doors ajar, and strings of silk lanterns across the front that glow at night (phố cổ đèn lồng)", r: "blocking bg_furniture",
    g: { w: 1200, h: 940 },
    b: (t, v, night) => {
      const wall = pick(v, ["#E2B551", "#D9A64A", "#E8C26A"]), LC = ["#E83A3A", "#FFB23A", "#E86AB0", "#3AA0E8", "#7AD04A"] as const;
      return (
        <g>
          {Box(-600, -780, 1200, 780, wall)}
          {rep([[-520, -560, 160, 90], [300, -320, 200, 120], [-200, -200, 140, 70]] as const, ([x, y, w, h]) => <ellipse cx={x + w / 2} cy={y + h / 2} rx={w / 2} ry={h / 2} fill={dk(wall, 0.12)} />)}
          {Roof(-560, 560, -780, 150, TERRA, 40)}
          {Box(-580, -800, 1160, 30, dk(TERRA, 0.2), { sw: 5 })}
          {Box(-280, -580, 560, 580, WOOD_D, { sw: 6 })}
          {Box(-260, -560, 260, 560, WOOD, { grain: "v" })}
          {Box(0, -560, 120, 560, night ? "#FFD08A" : "#5A3418", { flat: true })}
          {Box(120, -560, 140, 560, WOOD, { grain: "v" })}
          {rep([-520, 340], (x) => <g>{Box(x, -520, 180, 220, WOOD_D, { sw: 6 })}{rep(range(5), (i) => Rod(x + 20 + i * 35, -510, x + 20 + i * 35, -310, WOOD_L, 8))}</g>)}
          {Box(-600, -40, 1200, 40, "#9A8A70", { sw: 5 })}
          {rep([0, 1], (r) => <g>
            <path d={`M -600 ${-720 + r * 80} Q 0 ${-640 + r * 80} 600 ${-720 + r * 80}`} fill="none" stroke={INK} strokeWidth={4} />
            {rep(range(7 - r), (i) => { const u = (i + 0.5 + r * 0.5) / 7, x = -600 + 1200 * u, y = -720 + r * 80 + 160 * u * (1 - u) * 1 + 60;
              return SilkLantern(x, y, LC[(i + r * 2 + (v ?? 0)) % 5]!, night, t, 0.9, i + r * 3); })}
          </g>)}
        </g>
      );
    } },
  "street-mural-wall": { d: "street wall with a big colourful painted mural (sun, waves, lotus, a flying bird and the city's name), paint drips and spray cans at the foot (tường bích hoạ)", r: "",
    g: { w: 1300, h: 740 },
    b: (_t, v) => {
      const city = pick(v, ["SÀI GÒN", "HÀ NỘI", "ĐÀ NẴNG"]), sky = pick(v, ["#7FC8E8", "#F2B6C6", "#B9E0A0"], 1);
      return (
        <g>
          {Box(-650, -700, 1300, 700, "#E9E2D2")}
          {Box(-610, -660, 1220, 580, sky, { sw: 5, flat: true })}
          <circle cx={-380} cy={-480} r={110} fill="#FFC23A" {...s} />
          {rep(range(10), (i) => { const a = (i / 10) * Math.PI * 2; return <path d={`M ${-380 + 130 * Math.cos(a)} ${-480 + 130 * Math.sin(a)} L ${-380 + 165 * Math.cos(a)} ${-480 + 165 * Math.sin(a)}`} stroke="#FF8A2B" strokeWidth={14} strokeLinecap="round" />; })}
          {Shape("M -610 -200 Q -500 -280 -380 -200 Q -260 -120 -140 -200 Q -20 -280 100 -200 Q 220 -120 340 -200 Q 460 -280 610 -200 L 610 -80 L -610 -80 Z", "#2F7FD0", { sw: 5 })}
          {Shape("M -610 -140 Q -480 -200 -360 -140 Q -240 -80 -120 -140 Q 0 -200 120 -140 Q 240 -80 360 -140 Q 480 -200 610 -140 L 610 -80 L -610 -80 Z", "#1F5FA8", { sw: 4 })}
          {rep([-50, -25, 0, 25, 50], (a) => Shape(`M 300 -260 Q ${300 + a * 2.2 - 40} ${-360 - (50 - Math.abs(a)) * 1.6} ${300 + a * 2.6} ${-420 - (50 - Math.abs(a)) * 1.2} Q ${300 + a * 2.2 + 40} ${-360 - (50 - Math.abs(a)) * 1.6} 300 -260 Z`, a === 0 ? "#FF8AB8" : "#F06A9A", { sw: 4 }))}
          {Shape("M 200 -260 Q 300 -230 400 -260 Q 300 -210 200 -260 Z", LEAF, { sw: 4 })}
          {Shape("M -60 -560 Q 0 -620 60 -580 Q 120 -640 180 -600 Q 120 -580 80 -540 Q 20 -520 -60 -560 Z", WHITE, { sw: 5 })}
          <text x={60} y={-380} textAnchor="middle" fontSize={120} fontWeight={900} fontFamily="sans-serif" fill="#FFFFFF" stroke={INK} strokeWidth={9} strokeLinejoin="round" paintOrder="stroke">{city}</text>
          {rep([-600, -200, 140, 480], (x, i) => <path d={`M ${x} -80 l 0 ${30 + i * 8}`} stroke={pick(i, ["#2F7FD0", "#FFC23A", "#F06A9A", LEAF])} strokeWidth={9} strokeLinecap="round" />)}
          {rep([480, 540, 600], (x, i) => <g transform={i === 2 ? `rotate(80 ${x} -20)` : undefined}>{Box(x - 18, -90, 36, 90, pick(i, [RED, "#2F7FD0", YELLOW]), { rx: 6, sw: 4 })}<rect x={x - 8} y={-104} width={16} height={14} fill={WHITE} stroke={INK} strokeWidth={3} /></g>)}
        </g>
      );
    } },
  "metro-station-entrance": { d: "metro station entrance on the pavement: a curved glass canopy over stairs going down into the lit underground, handrails, and a lit M sign pole with the station name (lối xuống ga tàu điện ngầm)", r: "blocking",
    g: { w: 1200, h: 900 },
    b: (t, v, night) => {
      const name = pick(v, ["BẾN THÀNH", "NHÀ HÁT LỚN", "CÁT LINH"]), c = pick(v, ["#C8352E", "#1F5FA8", "#2E8A4E"], 1);
      return (
        <g>
          {Box(-420, -560, 840, 560, "#6A6F76", { flat: true })}
          {rep(range(9), (i) => { const k = i / 9, w = 380 - 200 * k, y0 = -i * 52; return <g>
            {Box(-w, y0 - 52, 2 * w, 52, mix2(night, k), { sw: 4, flat: true })}
            <path d={`M ${-w + 4} ${y0 - 50} L ${w - 4} ${y0 - 50}`} stroke={lt(mix2(night, k), 0.4)} strokeWidth={4} /></g>; }).reverse()}
          {night && Glow(0, -470, 220, "#FFF2C0", 0.7)}
          {rep([-1, 1], (d) => <g>{Pane(d > 0 ? 380 : -460, -560, 80, 560, night, "#E8F0F4")}{Stroke(`M ${d * 360} -20 L ${d * 190} -440`, METAL, 10, 6)}{Rod(d * 360, -20, d * 360, -160, METAL, 8)}</g>)}
          {rep([-1, 1], (d) => Rod(d * 470, 0, d * 470, -640, METAL_D, 22))}
          {Shape("M -500 -630 Q 0 -790 500 -630 L 500 -600 Q 0 -750 -500 -600 Z", night ? "#BFD8E6" : "#9FC6D6", { sw: 6 })}
          {rep(range(7), (i) => { const x = -420 + i * 140, y = -630 - 160 * (1 - (x / 500) ** 2) * 0.95; return L(`M ${x} ${y + 4} L ${x} ${y + 34}`, 4); })}
          {Box(-220, -660, 440, 60, c, { rx: 8, sw: 5 })}
          {Txt(0, -616, `GA ${name}`, 38, WHITE)}
          {Rod(560, 0, 560, -760, METAL_D, 18)}
          {night && Glow(560, -820, 120, c, 0.8)}
          {Box(500, -880, 100, 110, night ? lt(c, 0.25) : c, { rx: 14 })}
          {Txt(550, -800, "M", 80, WHITE)}
        </g>
      );
    } },
  "alley-mouth-wires": { d: "mouth of a city alley (đầu hẻm): two house corners, the narrow lane running back between them, a blue HẺM number plate, a concrete power pole with a black tangle of wires looping across, a bulb in the alley at night", r: "blocking bg_furniture",
    g: { w: 1100, h: 1250 },
    b: (t, v, night) => {
      const w1 = pick(v, ["#E2C88A", "#C9D8D0", "#E8B8A0"]), w2 = pick(v, ["#B8C8D8", "#F0E0B0", "#D0C0E0"], 1), num = pick(v, ["42", "128/7", "15"], 2);
      return (
        <g>
          {Shape("M -260 0 L -260 -1000 L -90 -760 L -90 -220 Z", dk(w1, 0.3))}
          {Shape("M 260 0 L 260 -980 L 90 -750 L 90 -220 Z", dk(w2, 0.3))}
          {Box(-90, -760, 180, 540, night ? "#2A3048" : "#C8D8E0", { sw: 5 })}
          {Box(-70, -520, 140, 300, night ? "#4A4060" : lt(w2, 0.2), { sw: 4, flat: true })}
          {Shape("M -260 0 L 260 0 L 90 -220 L -90 -220 Z", "#9A9690", { sw: 5 })}
          {L("M 0 -10 L 0 -40 M 0 -70 L 0 -100 M 0 -130 L 0 -150", 4, "#C9C3B6")}
          {night && Glow(140, -560, 200, "#FFE08A", 0.9)}
          {Rod(170, -600, 140, -600, METAL_D, 6)}<circle cx={140} cy={-584} r={12} fill={night ? "#FFF6C0" : CREAM} stroke={INK} strokeWidth={3} />
          {rep([-1, 1], (d) => L(`M ${d * 200} -870 L ${d * 120} -770 M ${d * 220} -720 L ${d * 130} -650`, 3, dk(d < 0 ? w1 : w2, 0.5)))}
          {Box(-550, -1100, 290, 1100, w1)}
          {Box(260, -1060, 290, 1060, w2)}
          {Windows(-520, -1040, 2, 2, 100, 150, 30, 120, night, 3 + (v ?? 0))}
          {Windows(300, -1000, 2, 2, 100, 150, 30, 120, night, 9 + (v ?? 0))}
          {Box(-550, -620, 290, 30, dk(w1, 0.2), { sw: 5 })}{Box(260, -600, 290, 30, dk(w2, 0.2), { sw: 5 })}
          {Box(-540, -560, 200, 560, "#6A6F76", { sw: 5 })}
          {rep(range(14), (i) => L(`M -540 ${-540 + i * 40} L -340 ${-540 + i * 40}`, 3, "#4A4F56"))}
          {Box(-330, -560, 120, 70, "#1F5FA8", { rx: 6, sw: 5 })}
          {Txt(-270, -532, "HẺM", 24, WHITE)}{Txt(-270, -500, num, 24, WHITE)}
          {Rod(-200, 0, -200, -1200, "#A8A49C", 30)}
          {Rod(-280, -1120, -120, -1120, "#A8A49C", 12)}
          {Box(-190, -1000, 90, 120, "#7A8088", { rx: 8, sw: 5 })}
          {rep(range(9), (i) => { const y0 = -1110 + (i % 4) * 22, sag = 60 + hash(4, i) * 160, x1 = 550, y1 = -1150 + hash(6, i) * 200;
            return <path d={`M -200 ${y0} Q ${175 + (hash(7, i) - 0.5) * 200} ${y0 + sag} ${x1} ${y1}`} fill="none" stroke="#1A1A1A" strokeWidth={4 + (i % 3)} />; })}
          {rep(range(6), (i) => { const y0 = -1100 + (i % 3) * 30, sag = 80 + hash(8, i) * 140;
            return <path d={`M -200 ${y0} Q ${-380 + (hash(9, i) - 0.5) * 100} ${y0 + sag} -550 ${-1120 + hash(10, i) * 160}`} fill="none" stroke="#1A1A1A" strokeWidth={4 + (i % 2)} />; })}
          {rep([[-110, -880, 40], [-260, -900, 30], [0, -960, 26]] as const, ([x, y, r]) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.7} fill="none" stroke="#1A1A1A" strokeWidth={5} />)}
          <path d="M -200 -800 Q -150 -600 -170 -400" fill="none" stroke="#1A1A1A" strokeWidth={5} />
        </g>
      );
    } },
  // ── gates and railings ──────────────────────────────────────────────────────
  "market-arch-gate": { d: "market entrance arch (cổng chợ): two red pillars, a yellow name board CHỢ …, curved tiled roofs in two tiers, red lanterns and a bulb string along the eaves at night", r: "blocking bg_furniture",
    g: { w: 1200, h: 1100 },
    b: (t, v, night) => {
      const name = pick(v, ["CHỢ ĐÊM", "CHỢ ĐỒNG XUÂN", "CHỢ PHƯỜNG 7"]), tile = pick(v, ["#B5643C", "#3E6B4A", "#C9A23A"], 1);
      return (
        <g>
          {rep([-1, 1], (d) => <g>{Box(d * 460 - 55, -760, 110, 760, RED)}{Box(d * 460 - 75, -80, 150, 80, STONE_L, { sw: 6 })}{Box(d * 460 - 70, -790, 140, 40, GOLD, { sw: 5 })}</g>)}
          {Box(-540, -830, 1080, 60, RED_D)}
          {night && Glow(0, -660, 360, "#FFD23F", 0.4)}
          {Box(-320, -760, 640, 130, "#F2D35A", { rx: 8 })}
          <rect x={-306} y={-746} width={612} height={102} rx={6} fill="none" stroke={RED} strokeWidth={5} />
          {Txt(0, -670, name, name.length > 8 ? 62 : 80, RED)}
          {Roof(-560, 560, -830, 110, tile, 40)}
          {Box(-220, -1010, 440, 80, RED)}
          <circle cx={0} cy={-970} r={30} fill={GOLD} stroke={INK} strokeWidth={5} />
          {Roof(-280, 280, -1010, 70, tile, 34)}
          {Shape("M -16 -1080 L 0 -1100 L 16 -1080 L 0 -1060 Z", GOLD, { sw: 4 })}
          {Bulbs(-590, -856, 0, -856, 6, 9, night, t, true)}{Bulbs(0, -856, 590, -856, 6, 9, night, t, true)}
          {rep([-1, 1], (d) => SilkLantern(d * 365, -560, RED, night, t, 1.2, d))}
        </g>
      );
    } },
  "school-gate-guardhouse": { d: "primary school front gate: yellow pillars under a blue name board TRƯỜNG TIỂU HỌC …, a folding iron gate (open or shut), and the guard booth with BẢO VỆ on it (cổng trường + chốt bảo vệ)", r: "blocking bg_furniture",
    g: { w: 1300, h: 900 },
    b: (t, v, night) => {
      const name = pick(v, ["HOÀ BÌNH", "KIM ĐỒNG", "LÊ LỢI"]), open = pick(v, [true, false, true], 1), gate = "#2E6B4E", leaf = open ? 130 : 330;
      return (
        <g>
          {rep([-1, 1], (d) => { const x0 = d < 0 ? -330 : 330 - leaf, n = open ? 6 : 10; return <g>
            {Rod(x0, -460, x0 + leaf, -460, gate, 10)}{Rod(x0, -40, x0 + leaf, -40, gate, 10)}
            {rep(range(n), (i) => Rod(x0 + (i * leaf) / (n - 1), -500, x0 + (i * leaf) / (n - 1), -20, gate, 9))}
            {rep(range(n - 1), (i) => L(`M ${x0 + (i * leaf) / (n - 1)} -440 L ${x0 + ((i + 1) * leaf) / (n - 1)} -60 M ${x0 + ((i + 1) * leaf) / (n - 1)} -440 L ${x0 + (i * leaf) / (n - 1)} -60`, 4, gate))}</g>; })}
          {rep([-1, 1], (d) => <g>{Box(d * 380 - 50, -740, 100, 740, "#E8C35A")}{Box(d * 380 - 64, -770, 128, 36, lt("#E8C35A", 0.2), { sw: 5 })}</g>)}
          {Box(-460, -900, 920, 150, "#1F5FA8", { rx: 10 })}
          {Txt(0, -844, "TRƯỜNG TIỂU HỌC", 48, WHITE)}
          {Txt(0, -776, name, 58, YELLOW)}
          {night && Glow(560, -330, 160, "#FFE2A0", 0.8)}
          {Box(460, -470, 180, 470, CREAM)}
          {Shape("M 440 -470 L 660 -470 L 630 -530 L 470 -530 Z", RED)}
          {Pane(480, -400, 140, 120, night, "#FFE2A0")}
          {Box(490, -250, 120, 50, "#1F5FA8", { rx: 4, sw: 4 })}{Txt(550, -214, "BẢO VỆ", 26, WHITE)}
        </g>
      );
    } },
  "rooftop-bar-railing": { d: "rooftop bar edge: wooden deck, frameless glass railing with a steel top rail, poles strung with warm bulbs, a potted palm and a tall bar table (bar sân thượng)", r: "",
    g: { w: 1100, h: 760 },
    b: (t, v, night) => (
      <g>
        {rep([-1, 0, 1], (k) => Rod(k * 520, -30, k * 520, -730, DARK, 14))}
        {Bulbs(-520, -710, 0, -700, 60, 8, night, t, pick(v, [false, true]))}{Bulbs(0, -700, 520, -710, 60, 8, night, t, pick(v, [false, true]))}
        {rep(range(4), (i) => <g>{Box(-530 + i * 265, -380, 265, 350, night ? "#3A4A66" : "#BFE0EA", { sw: 4, flat: true })}
          <path d={`M ${-500 + i * 265} -350 L ${-460 + i * 265} -230`} stroke="#FFFFFF" strokeWidth={6} opacity={0.5} strokeLinecap="round" /></g>)}
        {Rod(-540, -385, 540, -385, METAL, 14)}
        {Box(-550, -34, 1100, 34, WOOD, { grain: "h" })}
        {Box(-400, -150, 110, 120, "#2A2E35", { sw: 5 })}{Fronds(-345, -150, 230, [40, 70, 95, 120, 150], LEAF, 46)}
        {Rod(300, -40, 300, -320, METAL_D, 12)}{Box(250, -40, 100, 14, METAL_D, { sw: 4, flat: true })}
        <ellipse cx={300} cy={-330} rx={70} ry={14} fill={DARK} {...s} strokeWidth={5} />
        {night && Glow(300, -380, 50, "#FFC75A", 0.9)}
        {Box(288, -372, 24, 32, "#F2B53A", { sw: 3 })}
        {rep([-1, 1], (d) => <path d={`M ${300 + d * 40} -344 L ${300 + d * 34} -386 L ${300 + d * 50} -386 Z`} fill="#F07A8C" stroke={INK} strokeWidth={3} />)}
      </g>
    ) },
  "night-market-tent-row": { d: "row of three night-market tents (chợ đêm): peaked striped canopies, bulbs hanging under each, tables of clothes, hats and trinkets", r: "blocking",
    g: { w: 1500, h: 760 },
    b: (t, v, night) => (
      <g>
        {rep([-500, 0, 500], (x, i) => { const c = pick((v ?? 0) + i, ["#C8352E", "#2F7FD0", "#2FA36B", "#E8893A", "#7A4E8C"]);
          return <g>
            {rep([-1, 1], (d) => Rod(x + d * 220, -560, x + d * 220, 0, METAL_D, 10))}
            {Shape(`M ${x - 240} -560 L ${x} -720 L ${x + 240} -560 Z`, c)}
            {rep([-1, 1], (d) => <path d={`M ${x + d * 80} -560 L ${x} -720 L ${x + d * 160} -560 Z`} fill={WHITE} stroke={INK} strokeWidth={3} />)}
            {rep(range(6), (k) => <path d={`M ${x - 240 + k * 80} -560 L ${x - 160 + k * 80} -560 Q ${x - 200 + k * 80} -510 ${x - 240 + k * 80} -560 Z`} fill={k % 2 ? WHITE : c} {...s} strokeWidth={4} />)}
            {Bulbs(x - 210, -548, x + 210, -548, 16, 4, night, t)}
            {Box(x - 210, -250, 420, 26, WOOD_L, { sw: 5 })}
            {Box(x - 210, -224, 420, 200, dk(c, 0.15), { sw: 5 })}
            {i === 0 && rep(range(5), (k) => <rect x={x - 190 + k * 78} y={-296 + (k % 2) * 8} width={64} height={46 - (k % 2) * 8} rx={4} fill={pick(k, ["#F4F1EA", "#3D6B8F", "#F07A8C", "#D9B45A", "#7C9A6A"])} stroke={INK} strokeWidth={3} />)}
            {i === 1 && rep(range(4), (k) => <g><ellipse cx={x - 150 + k * 100} cy={-256} rx={46} ry={10} fill={pick(k, [STRAW_C, "#E8D0A0"])} stroke={INK} strokeWidth={3} /><path d={`M ${x - 180 + k * 100} -258 Q ${x - 150 + k * 100} -310 ${x - 120 + k * 100} -258 Z`} fill={pick(k, [STRAW_C, "#E8D0A0"])} stroke={INK} strokeWidth={3} /></g>)}
            {i === 2 && rep(range(6), (k) => <circle cx={x - 175 + k * 70} cy={-268} r={16} fill={pick(k, ["#FFD23F", "#3FE0FF", "#FF4FD8", "#7CFF6A"])} stroke={INK} strokeWidth={3} />)}
            {i === 0 && <g>{Rod(x - 200, -500, x + 200, -500, METAL, 6)}{rep(range(4), (k) => Shape(`M ${x - 170 + k * 100} -500 L ${x - 120 + k * 100} -500 L ${x - 110 + k * 100} -470 L ${x - 116 + k * 100} -380 L ${x - 174 + k * 100} -380 L ${x - 180 + k * 100} -470 Z`, pick(k + 2, ["#F4F1EA", "#3D6B8F", "#F07A8C", "#D9B45A"]), { sw: 4 }))}</g>}
          </g>; })}
      </g>
    ) },
  "riverside-lamp-railing": { d: "riverside promenade railing: a stone balustrade between two piers, each carrying a tall dark-green lamp post with a white globe lamp lit at night (lan can bờ sông)", r: "",
    g: { w: 1300, h: 920 },
    b: (_t, v, night) => {
      const st = pick(v, [STONE_L, "#D8D2C4", "#B8B0A2"]), pole = pick(v, ["#2F4A3A", "#2A2E35", "#3D4A6A"], 1);
      return (
        <g>
          {Box(-650, -60, 1300, 60, st)}
          {rep(range(24), (i) => { const x = -600 + i * 52; return Math.abs(Math.abs(x) - 430) < 60 ? null :
            Shape(`M ${x - 14} -60 L ${x - 10} -110 Q ${x - 24} -170 ${x - 8} -230 L ${x - 12} -280 L ${x + 12} -280 L ${x + 8} -230 Q ${x + 24} -170 ${x + 10} -110 L ${x + 14} -60 Z`, st, { sw: 4 }); })}
          {Box(-650, -320, 1300, 44, lt(st, 0.1))}
          {rep([-1, 1], (d) => <g>
            {Box(d * 430 - 55, -360, 110, 360, dk(st, 0.08))}
            {Box(d * 430 - 66, -384, 132, 30, lt(st, 0.12), { sw: 5 })}
            {Shape(`M ${d * 430 - 30} -384 L ${d * 430 - 22} -440 L ${d * 430 + 22} -440 L ${d * 430 + 30} -384 Z`, pole, { sw: 5 })}
            {Rod(d * 430, -440, d * 430, -800, pole, 18)}
            {Rod(d * 430 - 30, -720, d * 430 + 30, -720, pole, 8)}
            {night && Glow(d * 430, -846, 220, "#FFF0B0", 1.1)}
            <circle cx={d * 430} cy={-846} r={44} fill={night ? "#FFF6D0" : WHITE} {...s} />
            {!night && <path d={`M ${d * 430 - 22} -866 q 8 -14 24 -16`} stroke={METAL} strokeWidth={6} fill="none" strokeLinecap="round" />}
            {Box(d * 430 - 18, -810, 36, 16, pole, { sw: 4, flat: true })}
          </g>)}
        </g>
      );
    } },
  "bridge-lamp-railing": { d: "section of a city bridge: concrete deck edge, painted steel truss railing, and tall lamp poles with double arms lit at night (lan can cầu có cột đèn)", r: "",
    g: { w: 1300, h: 1050 },
    b: (_t, v, night) => {
      const c = pick(v, ["#3D6B8F", "#C8352E", "#6A6F76"]);
      return (
        <g>
          {rep(range(11), (i) => { const x = -650 + i * 130; return <g>{i < 10 && L(`M ${x} -300 L ${x + 130} -80 M ${x + 130} -300 L ${x} -80`, 6, c)}</g>; })}
          {rep(range(11), (i) => Rod(-650 + i * 130, -300, -650 + i * 130, -70, c, 12))}
          {Rod(-650, -300, 650, -300, c, 16)}{Rod(-650, -190, 650, -190, c, 8)}
          {Box(-650, -80, 1300, 80, "#8A9098")}
          {rep(range(6), (i) => L(`M ${-650 + (i + 1) * 216} -80 L ${-650 + (i + 1) * 216} 0`, 3))}
          {rep([-1, 1], (d) => <g>
            {Box(d * 400 - 40, -110, 80, 30, METAL_D, { sw: 5 })}
            {Rod(d * 400, -110, d * 400, -940, METAL, 22)}
            {rep([-1, 1], (e) => <g>
              <path d={`M ${d * 400} -920 Q ${d * 400 + e * 20} -990 ${d * 400 + e * 110} -985`} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
              <path d={`M ${d * 400} -920 Q ${d * 400 + e * 20} -990 ${d * 400 + e * 110} -985`} fill="none" stroke={METAL} strokeWidth={8} strokeLinecap="round" />
              {night && Glow(d * 400 + e * 120, -960, 180, "#FFE2A0", 1)}
              {Shape(`M ${d * 400 + e * 90} -1000 L ${d * 400 + e * 150} -994 L ${d * 400 + e * 146} -970 L ${d * 400 + e * 94} -974 Z`, "#5A6270", { sw: 5 })}
              <path d={`M ${d * 400 + e * 98} -970 L ${d * 400 + e * 142} -966`} stroke={night ? "#FFF6C8" : "#DDE6EC"} strokeWidth={8} strokeLinecap="round" />
            </g>)}
            {Box(d * 400 - 50, -720, 100, 180, pick((v ?? 0) + (d > 0 ? 1 : 0), [RED, YELLOW, "#2F7FD0"]), { sw: 4 })}
            <path d={star(d * 400, -640, 26)} fill={YELLOW} stroke={INK} strokeWidth={2} opacity={pick(v, [1, 0, 0])} />
          </g>)}
        </g>
      );
    } },
  "huc-bridge-railing": { d: "section of a red arched wooden bridge like Thê Húc on Hồ Gươm: red posts with gold caps, lattice rails following the arch, little lamps on the posts at night (lan can cầu Thê Húc)", r: "",
    g: { w: 1300, h: 560 },
    b: (t, _v, night) => {
      const y = (x: number) => -40 - 80 * (1 - (x / 650) ** 2), red = "#C8282A", xs = range(11).map((i) => -600 + i * 120);
      return (
        <g>
          {Shape(`M -650 0 L -650 ${y(-650)} Q 0 ${y(0) * 2 + 40} 650 ${y(650)} L 650 0 Z`, "#8E1E1E", { sw: 6 })}
          {rep(range(12), (i) => L(`M ${-650 + i * 110} 0 L ${-650 + i * 110} ${y(-650 + i * 110) + 6}`, 3, "#5A1010"))}
          {rep(xs.slice(0, -1), (x, i) => { const x2 = xs[i + 1]!, m = (x + x2) / 2; return <g>
            {L(`M ${x + 14} ${y(x) - 140} L ${x2 - 14} ${y(x2) - 40} M ${x2 - 14} ${y(x2) - 140} L ${x + 14} ${y(x) - 40}`, 6, red)}
            <rect x={m - 16} y={y(m) - 106} width={32} height={32} fill={GOLD} stroke={INK} strokeWidth={3} transform={`rotate(45 ${m} ${y(m) - 90})`} /></g>; })}
          {Stroke(`M -650 ${y(-650) - 170} Q 0 ${(y(0) - 170) * 2 - (y(-650) - 170)} 650 ${y(650) - 170}`, red, 18, 8)}
          {Stroke(`M -650 ${y(-650) - 30} Q 0 ${(y(0) - 30) * 2 - (y(-650) - 30)} 650 ${y(650) - 30}`, red, 12, 7)}
          {rep(xs, (x, i) => <g>
            {Rod(x, y(x), x, y(x) - 210, red, 20)}
            {Box(x - 18, y(x) - 236, 36, 26, GOLD, { sw: 4 })}
            {night && Glow(x, y(x) - 256, 60, "#FFE08A", 0.8 + 0.2 * Math.sin(t * 2 + i))}
            <circle cx={x} cy={y(x) - 252} r={11} fill={night ? "#FFF4B0" : "#F2D9A0"} stroke={INK} strokeWidth={3} />
          </g>)}
        </g>
      );
    } },
  // ── street furniture ────────────────────────────────────────────────────────
  "led-billboard-pole": { d: "big LED advertising screen on one thick pole with a service catwalk; the ad changes every few seconds and blazes at night (biển quảng cáo LED)", r: "",
    g: { w: 960, h: 1450 },
    b: (t, v, night) => {
      const ad = (Math.floor(t / 2.5) + (v ?? 0)) % 3, k = night ? 1 : 0.8;
      const bg = pick(ad, ["#1F5FA8", "#C8352E", "#2E8A4E"]);
      return (
        <g>
          {Box(-120, -60, 240, 60, STONE, { sw: 6 })}
          {Rod(0, -60, 0, -930, METAL_D, 70)}
          {night && Glow(0, -1170, 560, lt(bg, 0.3), 0.55)}
          {Box(-470, -1430, 940, 520, DARK, { rx: 10 })}
          {Box(-440, -1400, 880, 460, night ? lt(bg, 0.15) : dk(bg, 0.1) , { sw: 5, flat: true })}
          {ad === 0 && <g>{Txt(-120, -1230, "SALE", 150, YELLOW)}{Txt(-120, -1080, "50%", 130, WHITE)}
            {Box(180, -1340, 180, 340, "#2A2E35", { rx: 26 })}{Box(196, -1318, 148, 280, night ? "#9AE6FF" : "#5A9ACA", { rx: 12, sw: 4, flat: true })}</g>}
          {ad === 1 && <g>{Box(-340, -1340, 170, 330, "#E8E8E8", { rx: 30 })}<rect x={-340} y={-1240} width={170} height={110} fill={RED} stroke={INK} strokeWidth={5} />
            {Txt(-255, -1170, "COLA", 38, WHITE)}{Txt(130, -1180, "MÁT LẠNH", 110, WHITE)}{Txt(130, -1060, "sảng khoái!", 56, YELLOW)}</g>}
          {ad === 2 && <g>{rep(range(5), (i) => <path d={star(-330 + i * 165, -1320, 34 + 8 * Math.sin(t * 5 + i))} fill={YELLOW} stroke={INK} strokeWidth={3} />)}
            {Txt(0, -1150, "CHÀO MỪNG", 120, WHITE)}{Txt(0, -1030, "NĂM MỚI 2027", 64, YELLOW)}</g>}
          {rep(range(22), (i) => <rect x={-430 + i * 40} y={-962} width={22} height={10} fill={(i + Math.floor(t * 8)) % 4 === 0 ? "#FFFFFF" : lt(bg, 0.3)} opacity={k} />)}
          {Box(-470, -920, 940, 22, METAL_D, { sw: 5 })}
          {rep(range(9), (i) => Rod(-450 + i * 112, -900, -450 + i * 112, -860, METAL, 5))}
          {Rod(-460, -860, 460, -860, METAL, 6)}
          {rep([-1, 1], (d) => <g>{Rod(d * 300, -1440, d * 340, -1490 + 70, METAL_D, 8)}</g>)}
        </g>
      );
    } },
  "overpass-pillar": { d: "concrete overpass pillar holding up a road deck with a guardrail, flyposters and a scribble of graffiti on the column, orange sodium lamps under the deck at night (trụ cầu vượt)", r: "blocking",
    g: { w: 1300, h: 1500 },
    b: (t, v, night) => {
      const conc = pick(v, ["#B8BCC0", "#A8A49C", "#C4C0B6"]);
      return (
        <g>
          {night && <path d="M -520 -1300 L -700 0 L -300 0 Z" fill="#FFB24A" opacity={0.12} />}
          {night && <path d="M 520 -1300 L 300 0 L 700 0 Z" fill="#FFB24A" opacity={0.12} />}
          {Box(-170, -1220, 340, 1220, conc)}
          {rep([-110, -40, 60, 120], (x, i) => <path d={`M ${x} -1200 q ${4 * (i % 2 ? 1 : -1)} 300 0 ${400 + i * 90}`} fill="none" stroke={dk(conc, 0.2)} strokeWidth={5} opacity={0.6} />)}
          {rep([[-140, -520, -4, "#F4F1EA"], [-40, -560, 3, "#FFD23F"], [40, -470, -2, "#F07A8C"], [-120, -380, 5, "#9AD0F0"]] as const, ([x, y, a, c]) => <g transform={`rotate(${a} ${x + 50} ${y + 60})`}>
            <rect x={x} y={y} width={100} height={130} fill={c} stroke={INK} strokeWidth={4} />
            {rep(range(4), (i) => <rect x={x + 12} y={y + 20 + i * 24} width={i ? 60 + (i % 2) * 16 : 76} height={i ? 8 : 14} fill={INK} opacity={0.75} />)}</g>)}
          <path d="M -130 -240 q 30 -60 60 0 t 60 0 t 60 0 M -110 -180 l 180 -20" fill="none" stroke={pick(v, ["#E83A8A", "#2FA36B", "#2F7FD0"], 1)} strokeWidth={10} strokeLinecap="round" />
          {Box(-210, -70, 420, 70, dk(conc, 0.1), { sw: 6 })}
          {Shape("M -330 -1340 L 330 -1340 L 190 -1220 L -190 -1220 Z", conc)}
          {Box(-650, -1460, 1300, 130, conc)}
          {rep(range(8), (i) => L(`M ${-650 + (i + 1) * 145} -1340 L ${-650 + (i + 1) * 145} -1330`, 3))}
          {Box(-650, -1500, 1300, 40, "#D8D8D0", { sw: 5 })}
          {rep(range(14), (i) => L(`M ${-640 + i * 98} -1500 L ${-640 + i * 98} -1460`, 3))}
          {rep([-1, 1], (d) => <g>{Rod(d * 520, -1330, d * 520, -1300, METAL_D, 8)}{night && Glow(d * 520, -1290, 160, "#FFA640", 1)}
            {Box(d * 520 - 40, -1310, 80, 26, night ? "#FFC870" : "#8A8070", { rx: 8, sw: 4 })}</g>)}
        </g>
      );
    } },
  "bus-stop-route-pole": { d: "Vietnamese bus stop pole: a blue ĐIỂM DỪNG XE BUÝT sign with a bus icon, a white plate of route numbers and a small timetable box (biển trạm xe buýt)", r: "",
    g: { w: 300, h: 880 },
    b: (_t, v) => {
      const routes = pick(v, ["08 • 34 • 49", "03 • 19 • 52", "01 • 22 • 86"]);
      return (
        <g>
          {Box(-50, -24, 100, 24, STONE, { sw: 5 })}
          {Rod(0, -24, 0, -830, METAL, 16)}
          {Box(-140, -870, 280, 190, "#1F5FA8", { rx: 12 })}
          {Box(-56, -850, 112, 64, WHITE, { rx: 10, sw: 4 })}
          <rect x={-46} y={-842} width={92} height={24} rx={4} fill="#1F5FA8" />
          {rep([-1, 1], (d) => <circle cx={d * 30} cy={-784} r={10} fill={INK} />)}
          {Txt(0, -746, "ĐIỂM DỪNG", 30, WHITE)}{Txt(0, -708, "XE BUÝT", 30, YELLOW)}
          {Box(-130, -670, 260, 100, WHITE, { rx: 8 })}
          {Txt(0, -634, "TUYẾN", 22, "#1F5FA8", "middle", 700)}{Txt(0, -592, routes, 34, INK)}
          {Box(-90, -550, 180, 210, "#E9EEF0", { rx: 6 })}
          {rep(range(7), (i) => <rect x={-70} y={-526 + i * 26} width={i % 3 ? 120 : 140} height={9} fill={METAL_D} />)}
        </g>
      );
    } },
  "moto-parking-attendant-stand": { d: "pavement motorbike parking spot (giữ xe): a beach umbrella over a tiny plastic table with a ticket book and stamp, a stool, a cardboard GIỮ XE sign and two parked scooters", r: "blocking",
    g: { w: 1400, h: 700 },
    b: (t, v) => {
      const um = pick(v, ["#C8352E", "#2F7FD0", "#2FA36B"]);
      return (
        <g>
          {Rod(-380, 0, -380, -600, METAL, 10)}
          {Shape("M -620 -560 Q -380 -720 -140 -560 Z", um)}
          {rep([-1, 1], (d) => <path d={`M -380 -680 Q ${-380 + d * 90} -650 ${-380 + d * 150} -566 L ${-380 + d * 70} -566 Q ${-380 + d * 40} -640 -380 -680 Z`} fill={WHITE} stroke={INK} strokeWidth={4} />)}
          {rep(range(6), (i) => <path d={`M ${-620 + i * 80} -560 Q ${-580 + i * 80} -530 ${-540 + i * 80} -560`} fill={i % 2 ? WHITE : um} {...s} strokeWidth={4} />)}
          {rep([-1, 1], (d) => Rod(-470 + d * 80, -200, -470 + d * 84, 0, "#2F7FD0", 10))}
          {Box(-570, -220, 200, 22, "#2F7FD0", { rx: 6, sw: 5 })}
          {Box(-540, -250, 70, 30, "#F4E6A8", { sw: 3 })}{rep(range(3), (i) => L(`M -534 ${-242 + i * 8} L -478 ${-242 + i * 8}`, 2, RED))}
          {Rod(-430, -224, -430, -262, WOOD_D, 10)}{Box(-446, -232, 32, 12, RED, { sw: 3 })}
          {Stool(-260, "#D23A3A", 110)}
          {Shape(`M -600 0 L -590 -150 L -470 -156 L -470 0 Z`, "#C9A06A", { sw: 5 })}
          <g transform={`rotate(-3 -530 -80)`}>{Txt(-532, -96, "GIỮ XE", 26, INK)}{Txt(-532, -50, "5K", 40, RED)}</g>
          <g transform="translate(440 0) scale(1.7)">{Scooter(0, pick(v, ["#3D6B8F", "#E8893A", "#B9C2CB"], 2))}</g>
          <g transform="translate(120 0) scale(1.7)">{Scooter(0, pick(v, ["#C8352E", WHITE, "#2A2E35"], 1))}
            <rect x={-60} y={-118} width={36} height={22} fill={WHITE} stroke={INK} strokeWidth={3} transform={`rotate(${sway(t, 6)} -42 -118)`} /></g>
        </g>
      );
    } },
  "pedestrian-signal-pole": { d: "pedestrian crossing signal on a pole: red standing man / green walking man that take turns, a countdown display and a yellow push-button box (đèn tín hiệu cho người đi bộ)", r: "",
    g: { w: 240, h: 820 },
    b: (t) => {
      const ph = t % 8, walk = ph < 4, n = Math.max(1, Math.ceil(4 - (ph % 4))), step = Math.sin(t * 8) * 10;
      return (
        <g>
          {Box(-40, -20, 80, 20, STONE, { sw: 5 })}
          {Rod(0, -20, 0, -780, METAL_D, 18)}
          {Box(-70, -790, 140, 280, DARK, { rx: 12 })}
          {Box(-56, -776, 112, 120, "#1A1A1A", { rx: 8, sw: 4 })}
          {Box(-56, -646, 112, 120, "#1A1A1A", { rx: 8, sw: 4 })}
          {!walk && Glow(0, -716, 100, "#FF3030", 0.8)}
          <g opacity={walk ? 0.3 : 1}>
            <circle cx={0} cy={-756} r={11} fill="#FF4040" />
            <path d="M -16 -740 L 16 -740 L 14 -706 L 8 -672 L -8 -672 L -14 -706 Z" fill="#FF4040" />
          </g>
          {walk && Glow(0, -586, 100, "#3AFF6A", 0.8)}
          <g opacity={walk ? 1 : 0.3} fill="none" stroke="#3AFF6A" strokeWidth={10} strokeLinecap="round">
            <circle cx={4} cy={-626} r={10} fill="#3AFF6A" stroke="none" />
            <path d="M 2 -610 L -2 -576" />
            <path d={`M -2 -576 L ${-10 - step} -544 M -2 -576 L ${8 + step} -544`} />
            <path d={`M 0 -604 L ${-16 + step * 0.6} -584 M 0 -604 L ${16 - step * 0.6} -590`} />
          </g>
          {Box(-56, -500, 112, 70, "#1A1A1A", { rx: 6 })}
          {Txt(0, -448, String(n).padStart(2, "0"), 48, walk ? "#3AFF6A" : "#FF4040", "middle", 700)}
          {Box(-40, -420, 80, 110, "#F2C230", { rx: 8, sw: 5 })}
          <circle cx={0} cy={-378} r={18} fill={DARK} stroke={INK} strokeWidth={4} />
          {Txt(0, -330, "ẤN", 18, INK)}
        </g>
      );
    } },
  "gaslight-moths-lamp": { d: "old-style gas street lamp: cast-iron post with a ladder bar, a glass lantern with a glowing mantle, moths fluttering round it at night (đèn đường kiểu cổ có thiêu thân)", r: "",
    g: { w: 320, h: 980 },
    b: (t, v, night) => {
      const iron = pick(v, ["#2F4A3A", "#2A2E35", "#4A3A2E"]), moths = night ? 6 : 1;
      return (
        <g>
          {Shape("M -70 0 L -50 -60 Q -30 -90 -24 -160 L 24 -160 Q 30 -90 50 -60 L 70 0 Z", iron)}
          {Rod(0, -160, 0, -780, iron, 22)}
          {rep([-300, -520], (y) => <ellipse cx={0} cy={y} rx={22} ry={10} fill={lt(iron, 0.2)} stroke={INK} strokeWidth={4} />)}
          {Rod(-80, -760, 80, -760, iron, 10)}
          {Box(-40, -800, 80, 30, iron, { sw: 5 })}
          {night && Glow(0, -870, 260, "#FFD27A", 1.2)}
          {Shape("M -50 -800 L -64 -920 L 64 -920 L 50 -800 Z", night ? "#FFE9A8" : "#E8EEF0", { sw: 6 })}
          {L("M -22 -800 L -28 -920 M 22 -800 L 28 -920", 4)}
          <ellipse cx={0} cy={-858} rx={16} ry={22} fill={night ? "#FFFFFF" : "#F2E2B0"} stroke={INK} strokeWidth={3} />
          {Shape("M -84 -920 L 84 -920 L 0 -968 Z", iron, { sw: 6 })}
          <circle cx={0} cy={-972} r={10} fill={iron} stroke={INK} strokeWidth={4} />
          {rep(range(moths), (i) => { const a = t * (1.6 + i * 0.3) + i * 1.05, r = 90 + 30 * Math.sin(t * 1.3 + i), x = r * Math.cos(a), y = -870 + r * 0.6 * Math.sin(a * 1.3), f = 0.3 + 0.7 * Math.abs(Math.sin(t * 22 + i));
            return <g transform={`translate(${x} ${y})`}>{rep([-1, 1], (d) => <ellipse cx={d * 10} cy={0} rx={11} ry={8 * f} fill="#D8CCB0" stroke={INK} strokeWidth={2} />)}<ellipse cx={0} cy={0} rx={4} ry={8} fill="#5A4A3A" /></g>; })}
        </g>
      );
    } },
  "manhole-steam-vent": { d: "manhole in the road with steam billowing out of it into the night air (nắp cống bốc hơi)", r: "noblock",
    g: { w: 400, h: 560 },
    b: (t, _v, night) => (
      <g>
        {rep(range(6), (i) => { const p = (t * 0.35 + i / 6) % 1, x = 34 * Math.sin(p * 6 + i), y = -40 - p * 380, r = 34 + p * 80;
          return <circle cx={x} cy={y} r={r} fill={night ? "#C8D4E4" : "#ECECEC"} opacity={0.5 * (1 - p)} />; })}
        <ellipse cx={0} cy={-20} rx={150} ry={22} fill="#4A4F56" {...s} strokeWidth={6} />
        <ellipse cx={0} cy={-22} rx={118} ry={15} fill="#5A6068" stroke={INK} strokeWidth={4} />
        {rep([-70, -35, 0, 35, 70], (x) => L(`M ${x - 10} -30 L ${x + 10} -14`, 3, "#2A2E35"))}
        {night && <ellipse cx={0} cy={-20} rx={170} ry={30} fill="#FFB24A" opacity={0.15} />}
      </g>
    ) },
  "electric-box-posters": { d: "grey-green street electric cabinet on a concrete plinth, plastered with flyers and phone-number stickers (KHOAN CẮT BÊ TÔNG…), a yellow danger sign (tủ điện dán quảng cáo)", r: "",
    g: { w: 340, h: 560 },
    b: (_t, v) => {
      const c = pick(v, ["#7D8C80", "#8A9098", "#6E7E8E"]);
      return (
        <g>
          {Box(-160, -60, 320, 60, STONE)}
          {Box(-130, -520, 260, 460, c)}
          {Box(-150, -546, 300, 30, dk(c, 0.1), { sw: 5 })}
          {L("M 0 -510 L 0 -70", 4)}
          {Rod(-20, -300, -20, -250, METAL, 6)}{Rod(20, -300, 20, -250, METAL, 6)}
          {Shape("M -90 -500 L -40 -500 L -65 -456 Z", YELLOW, { sw: 4 })}
          <path d="M -64 -492 L -72 -476 L -60 -476 L -66 -462" fill="none" stroke={INK} strokeWidth={3} />
          {rep([[-110, -420, -6, "#FFFFFF", "KHOAN CẮT"], [10, -470, 4, "#FFE24F", "HÚT HẦM CẦU"], [-100, -230, 3, "#FFB6D0", "CHO VAY"], [20, -200, -5, "#FFFFFF", "THÔNG CỐNG"], [-40, -330, 2, "#BFE8FF", "DẠY KÈM"]] as const, ([x, y, a, col, txt]) => <g transform={`rotate(${a} ${x + 46} ${y + 30})`}>
            <rect x={x} y={y} width={96} height={64} fill={col} stroke={INK} strokeWidth={3} />
            {Txt(x + 48, y + 26, txt, 13, RED)}{Txt(x + 48, y + 50, "09xx.xxx", 15, INK, "middle", 700)}</g>)}
        </g>
      );
    } },
  "stacked-shop-signboards": { d: "narrow Vietnamese shophouse face covered in stacked signboards floor after floor (SIM SỐ ĐẸP, MAY ĐO, CẦM ĐỒ…), a vertical blade sign sticking out and a half-raised shutter; signs light up at night (mặt tiền chi chít biển hiệu)", r: "blocking bg_furniture",
    g: { w: 760, h: 1350 },
    b: (t, v, night) => {
      const wall = pick(v, ["#D8D0C0", "#C9D4D8", "#E2CDB0"]);
      const SIGNS = [["SIM SỐ ĐẸP", "#C8352E", YELLOW], ["MAY ĐO • SỬA ĐỒ", "#1F5FA8", WHITE], ["PHỤ TÙNG XE MÁY", "#F2C230", RED], ["NHA KHOA", WHITE, "#1F8FA8"], ["ĐIỆN THOẠI", "#2E8A4E", WHITE], ["GỘI ĐẦU 40K", "#E86AB0", WHITE]] as const;
      return (
        <g>
          {Box(-380, -1350, 760, 1350, wall)}
          {rep([-1300, -1000], (y, r) => <g>{Box(-330, y, 520, 150, night ? (hash(r + (v ?? 0), 2) > 0.4 ? "#FFD98A" : "#2A3040") : "#8FB4C4", { sw: 5, flat: true })}{rep(range(5), (i) => L(`M ${-330 + (i + 1) * 104} ${y} L ${-330 + (i + 1) * 104} ${y + 150}`, 3))}</g>)}
          {rep([-1140, -840, -580], (y, i) => { const sg = SIGNS[(i * 2 + (v ?? 0)) % SIGNS.length]!, w = 600 - (i % 2) * 40, x = -360 + (i % 2) * 20;
            return <g>{night && Glow(x + w / 2, y + 60, 300, sg[1], 0.3)}{Box(x, y, w, 120, night ? lt(sg[1], 0.2) : sg[1], { rx: 6 })}{Txt(x + w / 2, y + 82, sg[0], sg[0].length > 12 ? 50 : 62, sg[2])}</g>; })}
          {night && Glow(300, -880, 200, "#FFE24F", 0.5)}
          {Rod(330, -1180, 260, -1180, METAL_D, 10)}{Rod(330, -620, 260, -620, METAL_D, 10)}
          {Box(250, -1200, 110, 600, "#B0262A", { rx: 8 })}
          {rep(["C", "Ầ", "M", "", "Đ", "Ồ"], (ch, i) => Neon(305, -1110 + i * 82, ch, 64, "#FFE24F", night, t, i))}
          {Box(-360, -440, 720, 440, "#3A2E28", { sw: 6 })}
          {Box(-340, -420, 680, 200, "#9AA0A6", { sw: 5 })}
          {rep(range(6), (i) => L(`M -340 ${-410 + i * 32} L 340 ${-410 + i * 32}`, 3, "#6A6F76"))}
          {Box(-340, -220, 680, 220, night ? "#B07A40" : "#4A3A30", { sw: 5, flat: true })}
          {rep(range(5), (i) => <rect x={-310 + i * 130} y={-170} width={90} height={150} rx={6} fill={pick(i, ["#2F7FD0", "#E8893A", "#3E8A3C", "#F4F1EA", "#C8352E"])} stroke={INK} strokeWidth={3} />)}
        </g>
      );
    } },
  "sidewalk-tree-painted-trunk": { d: "big city street tree on the pavement, its trunk painted white with lime and a red band, standing in a square tree pit among pavement tiles (cây xanh vỉa hè quét vôi)", r: "",
    g: { w: 760, h: 1300 },
    b: (t) => (
      <g>
        {Box(-380, -26, 760, 26, "#C9B8A0", { sw: 5 })}
        {rep(range(7), (i) => L(`M ${-380 + (i + 1) * 95} -26 L ${-380 + (i + 1) * 95} 0`, 3))}
        {Box(-130, -30, 260, 12, "#5A4030", { sw: 4, flat: true })}
        {Shape("M -86 -24 Q -60 -400 -50 -820 L 50 -820 Q 60 -400 86 -24 Z", "#7A5A40")}
        {Shape("M -86 -24 Q -78 -150 -74 -300 L 74 -300 Q 78 -150 86 -24 Z", WHITE)}
        {Shape("M -74 -300 Q -73 -320 -72 -350 L 72 -350 Q 73 -320 74 -300 Z", RED, { sw: 5 })}
        {rep([-500, -620, -700], (y, i) => L(`M ${-40 + i * 30} ${y} q 10 -20 6 -40`, 4, "#4A3020"))}
        {Rod(-30, -800, -200, -980, "#7A5A40", 28)}{Rod(30, -800, 200, -1000, "#7A5A40", 28)}{Rod(0, -820, 0, -1060, "#7A5A40", 26)}
        <g transform={`rotate(${sway(t, 0.8)} 0 -820)`}>{Blobs([[-220, -1010, 150], [200, -1030, 150], [0, -1130, 160], [-60, -950, 120], [100, -940, 110]], LEAF, LEAF_D, 7)}</g>
      </g>
    ) },
  "street-flag-banner-pole": { d: "city lamp post dressed for a holiday: the red flag with a yellow star waving from a bracket, a long vertical festival banner (cờ phướn) and the street light on top (cột đèn treo cờ, băng rôn)", r: "",
    g: { w: 360, h: 1100 },
    b: (t, v, night) => {
      const ban = pick(v, ["#C8352E", "#F2C230", "#1F5FA8"]), w1 = sway(t, 14), w2 = sway(t, 14, 1.4);
      return (
        <g>
          {Box(-40, -30, 80, 30, METAL_D, { sw: 5 })}
          {Rod(0, -30, 0, -1040, METAL, 20)}
          <path d="M 0 -1040 Q 20 -1080 90 -1070" fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />
          <path d="M 0 -1040 Q 20 -1080 90 -1070" fill="none" stroke={METAL} strokeWidth={8} strokeLinecap="round" />
          {night && Glow(120, -1050, 160, "#FFE2A0", 1)}
          {Shape("M 80 -1082 L 160 -1074 L 156 -1048 L 84 -1054 Z", "#5A6270", { sw: 5 })}
          {Rod(0, -960, -60, -1020, METAL_D, 6)}
          {Shape(`M -60 -1020 Q -110 ${-1030 + w1} -170 -1020 L -170 -900 Q -110 ${-910 + w1} -60 -900 Z`, RED, { sw: 5 })}
          <path d={star(-115, -960 + w1 * 0.5, 28)} fill={YELLOW} />
          {Rod(0, -820, 120, -820, METAL_D, 6)}{Rod(0, -420, 120, -420, METAL_D, 6)}
          {Shape(`M 20 -820 L 140 -820 L ${140 + w2 * 0.6} -460 L ${80 + w2 * 0.6} -420 L ${20 + w2 * 0.6} -460 Z`, ban, { sw: 5 })}
          <path d={`M 34 -790 L 126 -790 L ${126 + w2 * 0.5} -500 L ${34 + w2 * 0.5} -500 Z`} fill="none" stroke={ban === "#F2C230" ? RED : YELLOW} strokeWidth={5} />
          {rep(["2", "/", "9"], (ch, i) => Txt(80 + w2 * 0.15 * (i + 1), -700 + i * 70, ch, 60, ban === "#F2C230" ? RED : YELLOW))}
        </g>
      );
    } },
};
