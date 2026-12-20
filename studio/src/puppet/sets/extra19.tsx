/** batch 19 (2026-12-13): transport and travel places — the harbour and river port (moored boat, containers, quay crane,
 *  bollard, buoy, harbour light, river ferry), the railway station (platform bench, level crossing, locomotive fronts,
 *  flip departure board, clock, signal, buffer stop, handcar, ticket window), the bus station, the airport (check-in,
 *  windsock, security arch, baggage tug, runway lights), the petrol station and garage (pump that counts, price pylon,
 *  tyres, car lift, roadside tyre repair, oil drums) and the road (toll booth, guardrail, sign gantry, speed sign, xe ôm
 *  corner, rice-basket bicycle, delivery van, taxi rank, parking entrance). Scale: a standing puppet ≈ 530 tall. */
import { CREAM, DARK, GOLD, INK, LEAF_D, METAL, METAL_D, ORANGE, type PropDef, RED, STONE, STONE_L, STRAW, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s, thin, Weave } from "./kit";
import { Box, Glint, Glow, Rivet, Rod, Shape, Tuft, dk, lt, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
const GLASS = "#BFDDEA";
const TINT = "#3E5566";
const HWY = "#1F5FA8";
const RED_DIM = "#6A2420";
const BAMBOO_BASKET = "#C9A45A";

const label = (x: number, y: number, txt: string, size: number, fill: string, weight = 900, font = "sans-serif") =>
  <text x={x} y={y} textAnchor="middle" fontFamily={font} fontWeight={weight} fontSize={size} fill={fill}>{txt}</text>;
/** a lamp lens: lit colour with a glow, or a dark unlit lens */
const Lamp = (x: number, y: number, r: number, c: string, on: boolean, night?: boolean) => (
  <g>
    {on && Glow(x, y, r * (night ? 4 : 2.4), c, night ? 1 : 0.7)}
    <circle cx={x} cy={y} r={r} fill={on ? c : dk(c, 0.62)} {...s} strokeWidth={5} />
    {on && <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#FFFFFF" opacity={0.75} />}
  </g>
);
/** diagonal hazard stripes clipped to a rect (a nested <svg> clips without needing ids) */
const Stripes = (x: number, y: number, w: number, h: number, c1: string, c2: string, step = 44, sw = 6) => (
  <g>
    <svg x={x} y={y} width={w} height={h} viewBox={`0 0 ${w} ${h}`} overflow="hidden">
      <rect x={0} y={0} width={w} height={h} fill={c1} />
      {rep(range(Math.ceil((w + h) / step) + 1), (i) => <path d={`M ${i * step * 2 - h} ${h} L ${i * step * 2} 0 L ${i * step * 2 + step} 0 L ${i * step * 2 + step - h} ${h} Z`} fill={c2} />)}
    </svg>
    <rect x={x} y={y} width={w} height={h} rx={4} fill="none" {...s} strokeWidth={sw} />
  </g>
);
/** a band of water across the foot of a piece (surface near y = top), ripples moving with t */
const Water = (w: number, t: number, top = -18) => {
  const n = Math.max(4, Math.round(w / 60));
  const pts = range(n + 1).map((i) => [-w / 2 + (w * i) / n, top + 7 * Math.sin(i * 0.9 + t * 2.2)] as const);
  const surf = pts.map(([x, y], i) => `${i ? "L" : "M"} ${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  return (
    <g>
      <path d={`${surf} L ${w / 2} 12 L ${-w / 2} 12 Z`} fill={WATER} opacity={0.8} />
      <path d={surf} fill="none" stroke={lt(WATER, 0.5)} strokeWidth={5} strokeLinecap="round" />
      {rep(range(Math.floor(w / 240)), (i) => <path d={`M ${-w / 2 + 80 + i * 240 + 20 * Math.sin(t + i)} -2 l 50 0`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}
    </g>
  );
};
/** a floating thing rocks on the water */
const bobTf = (t: number, k = 1) => `translate(0 ${(6 * Math.sin(t * 1.6)).toFixed(2)}) rotate(${(1.2 * k * Math.sin(t * 1.1 + 0.5)).toFixed(2)})`;
/** a tyre seen from the side */
const TyreS = (x: number, y: number, r: number, rim = METAL) => (
  <g>
    <circle cx={x} cy={y} r={r} fill={DARK} {...s} />
    <circle cx={x} cy={y} r={r * 0.78} fill="none" stroke="#454B55" strokeWidth={Math.max(3, r * 0.06)} />
    <circle cx={x} cy={y} r={r * 0.5} fill={rim} {...s} strokeWidth={4} />
    <circle cx={x} cy={y} r={r * 0.14} fill={METAL_D} stroke={INK} strokeWidth={3} />
  </g>
);
/** a motorbike (scooter) standing on the ground at x, facing right */
const Moto = (x: number, c: string, k = 1) => (
  <g transform={`translate(${x} 0) scale(${k})`}>
    {TyreS(-150, -56, 56)}{TyreS(150, -56, 56)}
    {Shape("M -200 -108 Q -206 -170 -136 -182 L 40 -182 L 120 -108 L 200 -108 L 196 -82 L -190 -82 Z", c, { hi: "M -186 -124 Q -188 -160 -136 -168" })}
    {Shape("M -170 -206 L 50 -206 L 44 -182 L -164 -182 Z", DARK)}
    {Rod(120, -108, 166, -300, METAL_D, 10)}{Rod(140, -300, 214, -300, DARK, 12)}
    {Shape("M 130 -250 L 190 -250 L 176 -200 L 138 -200 Z", c)}
    <circle cx={196} cy={-262} r={16} fill="#FFE28A" {...s} strokeWidth={4} />
  </g>
);
/** a small car (side view) centred on x = 0 with its wheels on y = 0, facing right */
const Car = (c: string, night?: boolean) => (
  <g>
    {Shape("M -500 -92 L -500 -228 Q -490 -262 -440 -266 L -300 -272 L -206 -386 Q -186 -404 -152 -404 L 156 -404 Q 196 -404 226 -380 L 340 -276 L 456 -262 Q 508 -252 508 -202 L 508 -92 Q 508 -72 488 -72 L -480 -72 Q -500 -72 -500 -92 Z", c, { hi: "M -480 -232 Q -474 -252 -440 -254 L -300 -258" })}
    <path d="M -270 -278 L -184 -372 L -30 -372 L -30 -278 Z" fill={GLASS} {...s} strokeWidth={5} />
    <path d="M 0 -372 L 150 -372 Q 176 -372 196 -354 L 278 -278 L 0 -278 Z" fill={GLASS} {...s} strokeWidth={5} />
    <path d="M -15 -278 L -15 -90 M -290 -200 L -240 -200 M 40 -200 L 90 -200" {...thin} strokeWidth={5} />
    <path d="M -160 -360 L -200 -300 M 60 -360 L 20 -300" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
    {night && Glow(500, -200, 90, "#FFF2B0", 0.9)}
    <rect x={480} y={-226} width={28} height={36} rx={8} fill={night ? "#FFF6C8" : "#FFE9A8"} {...s} strokeWidth={4} />
    <rect x={-500} y={-226} width={22} height={36} rx={6} fill={RED} {...s} strokeWidth={4} />
    {TyreS(-320, -72, 74)}{TyreS(320, -72, 74)}
  </g>
);
/** thousands separated with dots (Vietnamese style) */
const dots = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

export const EXTRA19: Record<string, PropDef> = {
  // ── harbour / river port ───────────────────────────────────────────────────────────────────────────────────────
  "moored-wooden-boat": { d: "small wooden boat tied to a mooring post by a rope, rocking on the water, with a bamboo awning at the stern (thuyền neo bến)", r: "inside ride seat blocking",
    g: { w: 1000, h: 560, seat: 90 },
    b: (t, v) => {
      const c = pick(v, ["#2F6E8E", "#3F7F4E", "#8A5A34"]);
      return (
        <g>
          {Rod(-470, 10, -470, -320, WOOD_D, 24)}
          <path d="M -470 -330 l 0 -14" stroke={INK} strokeWidth={30} strokeLinecap="round" />
          <g transform={bobTf(t)}>
            <path d={`M -470 -250 Q -440 ${-160 + 10 * Math.sin(t * 1.6)} -400 -200`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
            <path d={`M -470 -250 Q -440 ${-160 + 10 * Math.sin(t * 1.6)} -400 -200`} fill="none" stroke={STRAW} strokeWidth={7} strokeLinecap="round" />
            {Shape("M -400 -210 Q 0 -250 430 -240 L 420 -190 Q 0 -200 -390 -180 Z", dk(c, 0.45))}
            {rep([90, 380], (x) => Rod(x, -200, x, -400, "#C9B45A", 10))}
            {Shape("M 60 -390 Q 235 -480 410 -390 L 400 -370 Q 235 -450 70 -370 Z", "#8E7E44")}
            {Weave(110, -440, 260, 40, 34)}
          </g>
        </g>
      );
    },
    f: (t, v) => {
      const c = pick(v, ["#2F6E8E", "#3F7F4E", "#8A5A34"]);
      return (
        <g>
          <g transform={bobTf(t)}>
            {Shape("M -430 -240 Q -330 -180 0 -178 Q 330 -180 460 -260 Q 400 -30 0 -20 Q -390 -30 -430 -240 Z", c, { hi: "M -390 -200 Q -250 -168 0 -166" })}
            <path d="M -414 -206 Q 0 -150 446 -228" fill="none" stroke={RED} strokeWidth={14} />
            <path d="M -414 -206 Q 0 -150 446 -228" fill="none" stroke={INK} strokeWidth={3} strokeDasharray="2 30" />
            <ellipse cx={360} cy={-150} rx={34} ry={22} fill={WHITE} {...s} strokeWidth={5} />
            <circle cx={366} cy={-150} r={13} fill={INK} />
            <path d="M -300 -110 Q 0 -80 300 -110" {...thin} strokeWidth={4} opacity={0.5} />
          </g>
          {Water(1000, t)}
        </g>
      );
    } },
  "container-stack": { d: "stacked steel shipping containers seen from their door ends, with lock bars and painted codes (container ở cảng)", r: "blocking",
    g: { w: 1340, h: 1380 },
    b: (_t, v) => {
      const cs = pick(v, [["#C8352E", "#2F6FB0", "#2E8B57"], ["#E08A1E", "#7A4E8C", "#C8352E"], ["#2F6FB0", "#C8352E", "#8A8F96"]] as const);
      const Cont = (x: number, y: number, c: string, code: string) => (
        <g>
          {Box(x, y, 640, 680, c)}
          {rep(range(15), (i) => <path d={`M ${x + 30 + i * 40} ${y + 30} L ${x + 30 + i * 40} ${y + 650}`} stroke={dk(c, 0.3)} strokeWidth={5} opacity={0.6} />)}
          <path d={`M ${x + 320} ${y + 20} L ${x + 320} ${y + 660}`} stroke={INK} strokeWidth={6} />
          {rep([0.2, 0.42, 0.58, 0.8], (u) => <g>{Rod(x + 640 * u, y + 50, x + 640 * u, y + 630, METAL, 8)}
            <rect x={x + 640 * u - 16} y={y + 330} width={32} height={50} rx={6} fill={METAL_D} {...s} strokeWidth={4} /></g>)}
          {rep([[0, 0], [600, 0], [0, 640], [600, 640]] as const, ([dx, dy]) => <rect x={x + dx} y={y + dy} width={40} height={40} fill={dk(c, 0.5)} {...s} strokeWidth={4} />)}
          <rect x={x + 60} y={y + 70} width={190} height={46} fill={dk(c, 0.2)} opacity={0.8} />
          {label(x + 155, y + 104, code, 32, WHITE, 800, "monospace")}
        </g>
      );
      return (
        <g>
          {Cont(-670, -680, cs[0], "VNLU 2047")}
          {Cont(30, -680, cs[1], "HPGU 3381")}
          {Cont(-670, -1370, cs[2], "SGCU 1590")}
          <path d="M -670 -686 L -30 -686" stroke={INK} strokeWidth={8} />
        </g>
      );
    } },
  "quay-crane": { d: "tall ship-to-shore container crane on legs, a trolley running along the boom with a container swinging on cables (cẩu bờ ở cảng)", r: "blocking",
    g: { w: 1100, h: 1500 },
    b: (t, v) => {
      const c = pick(v, [ORANGE, "#2F6FB0", "#D9A93B"]);
      const tx = 180 * Math.sin(t * 0.35), cy = -560 + 70 * Math.sin(t * 0.5), sw = 2.5 * Math.sin(t * 1.3);
      return (
        <g>
          {rep([-420, 300], (x) => <g>{Rod(x, 0, x + 40, -1180, c, 34)}{Rod(x + 120, 0, x + 80, -1180, c, 34)}
            {rep([-300, -620, -940], (y) => Rod(x + 6 - y * 0.034, y, x + 114 + y * 0.034, y, dk(c, 0.15), 14))}
            {Box(x - 30, -40, 180, 40, DARK, { rx: 6, sw: 5 })}</g>)}
          {Box(-540, -1240, 1080, 70, c, { rx: 6 })}
          {rep(range(9), (i) => <path d={`M ${-500 + i * 120} -1235 L ${-440 + i * 120} -1176`} stroke={dk(c, 0.35)} strokeWidth={6} />)}
          {Box(-460, -1400, 260, 160, lt(c, 0.25), { rx: 8 })}
          {rep([-430, -360, -290], (x) => <rect x={x} y={-1370} width={50} height={40} fill={GLASS} {...s} strokeWidth={4} />)}
          {Rod(-60, -1240, 80, -1490, METAL_D, 12)}{Rod(80, -1490, 520, -1240, METAL_D, 8)}{Rod(80, -1490, -420, -1240, METAL_D, 8)}
          <g transform={`translate(${tx} 0)`}>
            {Box(-60, -1176, 120, 60, DARK, { rx: 6, sw: 5 })}
            {Box(-20, -1130, 60, 48, GLASS, { rx: 4, sw: 4 })}
            <g transform={`rotate(${sw} 0 -1116)`}>
              <path d={`M -30 -1116 L -60 ${cy - 30} M 30 -1116 L 60 ${cy - 30}`} stroke={INK} strokeWidth={5} />
              {Box(-200, cy - 40, 400, 30, YELLOW, { rx: 4, sw: 5 })}
              {Box(-190, cy - 10, 380, 200, pick(v, ["#2F6FB0", "#C8352E", "#2E8B57"], 3), { rx: 4 })}
              {rep(range(8), (i) => <path d={`M ${-160 + i * 46} ${cy + 6} L ${-160 + i * 46} ${cy + 174}`} stroke={INK} strokeWidth={4} opacity={0.35} />)}
            </g>
          </g>
        </g>
      );
    } },
  "mooring-bollard": { d: "cast-iron mooring bollard on the quay with a thick ship's rope looped round it (cọc buộc tàu), you can sit on it", r: "seat seat_front",
    g: { w: 260, h: 210, seat: 160 },
    b: () => (
      <g>
        {Box(-110, -24, 220, 24, STONE, { rx: 4, sw: 5 })}
        {Shape("M -60 -24 L -54 -140 Q -54 -150 -40 -150 L 40 -150 Q 54 -150 54 -140 L 60 -24 Z", "#3A3F47", { hi: "M -42 -40 L -40 -134" })}
        {Shape("M -84 -150 Q -84 -186 0 -188 Q 84 -186 84 -150 Q 84 -136 0 -134 Q -84 -136 -84 -150 Z", "#4A5058", { hi: "M -66 -160 Q -40 -178 0 -178" })}
        {rep([-1, 1], (k) => <g><path d={`M -60 ${-92 + k * 14} Q 0 ${-72 + k * 14} 62 ${-92 + k * 14}`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
          <path d={`M -60 ${-92 + k * 14} Q 0 ${-72 + k * 14} 62 ${-92 + k * 14}`} fill="none" stroke={STRAW} strokeWidth={14} strokeLinecap="round" /></g>)}
        <path d="M 60 -84 Q 100 -70 120 -30" fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
        <path d="M 60 -84 Q 100 -70 120 -30" fill="none" stroke={STRAW} strokeWidth={14} strokeLinecap="round" />
        {rep([-40, -10, 20], (x) => <path d={`M ${x} -110 l 12 14`} stroke={dk(STRAW, 0.4)} strokeWidth={4} />)}
      </g>
    ) },
  "channel-buoy": { d: "red channel-marker buoy floating and rocking on the water, its little lamp blinking (phao tiêu)", r: "",
    g: { w: 320, h: 480 },
    b: (t, v, night) => {
      const c = pick(v, [RED, "#2E8B57", YELLOW]), on = Math.floor(t * 1.5) % 2 === 0;
      return (
        <g>
          <g transform={`translate(0 ${(8 * Math.sin(t * 1.5)).toFixed(2)}) rotate(${(5 * Math.sin(t * 1.1)).toFixed(2)} 0 -40)`}>
            {Shape("M -130 -40 Q -130 -110 0 -110 Q 130 -110 130 -40 Q 130 10 0 10 Q -130 10 -130 -40 Z", dk(c, 0.15))}
            {Shape("M -90 -100 L -60 -290 L 60 -290 L 90 -100 Z", c, { hi: "M -72 -120 L -50 -270" })}
            <path d="M -76 -190 L 76 -190" stroke={WHITE} strokeWidth={22} />
            <path d="M -76 -201 L 76 -201 M -76 -179 L 76 -179" stroke={INK} strokeWidth={4} />
            {rep([-50, 0, 50], (x) => Rod(x * 0.9, -290, x * 0.5, -380, METAL_D, 8))}
            {Lamp(0, -400, 22, c === YELLOW ? "#FFE85A" : c === RED ? "#FF5A4A" : "#5AFF8A", on, night)}
            <rect x={-30} y={-428} width={60} height={10} rx={4} fill={DARK} {...s} strokeWidth={4} />
          </g>
          {Water(320, t, -30)}
        </g>
      );
    } },
  "harbour-beacon": { d: "small white harbour-entrance light tower on a concrete base, its green lantern flashing (đèn hiệu cửa cảng)", r: "",
    g: { w: 360, h: 960 },
    b: (t, v, night) => {
      const c = pick(v, ["#2E8B57", RED]), on = (t * 0.8) % 1 < 0.35;
      return (
        <g>
          {Box(-170, -110, 340, 110, STONE, { rx: 6 })}
          {Shape("M -110 -110 L -80 -720 L 80 -720 L 110 -110 Z", WHITE, { hi: "M -92 -140 L -66 -700" })}
          {rep([-300, -520], (y) => <path d={`M ${-104 + (y + 110) * -0.049} ${y} L ${104 + (y + 110) * 0.049} ${y} L ${100 + (y + 110) * 0.049 + 2} ${y - 60} L ${-100 - (y + 110) * 0.049 - 2} ${y - 60} Z`} fill={c} {...s} strokeWidth={5} />)}
          <rect x={-24} y={-260} width={48} height={70} rx={20} fill={DARK} {...s} strokeWidth={5} />
          {Box(-120, -750, 240, 34, DARK, { rx: 6, sw: 5 })}
          {rep([-110, -40, 40, 110], (x) => Rod(x, -750, x, -790, METAL_D, 6))}
          <path d="M -120 -790 L 120 -790" stroke={INK} strokeWidth={8} />
          {on && Glow(0, -830, night ? 200 : 140, lt(c, 0.4), night ? 1.2 : 0.7)}
          {Box(-56, -880, 112, 110, on ? lt(c, 0.55) : dk(c, 0.3), { rx: 10, sw: 6, flat: true })}
          <path d="M -20 -880 L -20 -770 M 20 -880 L 20 -770" stroke={INK} strokeWidth={4} />
          {Shape("M -70 -880 Q 0 -950 70 -880 Z", c)}
          {Rod(0, -930, 0, -955, DARK, 6)}
        </g>
      );
    } },
  "car-ferry": { d: "flat river car ferry with its loading ramp down, motorbikes parked on deck, a wheelhouse at one end, rocking on the river (phà)", r: "blocking",
    g: { w: 1400, h: 640 },
    b: (t, v) => {
      const c = pick(v, ["#2F6FB0", "#2E8B57", "#C8352E"]);
      return (
        <g>
          <g transform={bobTf(t, 0.6)}>
            {Shape("M -440 -170 L -690 -60 L -670 -30 L -430 -120 Z", METAL_D)}
            {rep(range(6), (i) => <path d={`M ${-470 - i * 36} ${-150 + i * 16} l 16 30`} stroke={INK} strokeWidth={4} />)}
            {rep([-260, 40], (x, i) => Moto(x, pick(i + (v ?? 0), ["#C8352E", "#2F6FB0", "#E8E2D6", "#2E2E2E"]), 0.9))}
            <g transform="translate(0 -160)">{Moto(-110, pick((v ?? 0) + 2, ["#2F6FB0", "#E8893A", "#2E2E2E"]), 0.55)}</g>
            {Box(390, -480, 260, 300, WHITE, { rx: 10 })}
            {rep([410, 530], (x) => <rect x={x} y={-450} width={100} height={90} rx={6} fill={GLASS} {...s} strokeWidth={5} />)}
            {Box(370, -510, 300, 40, c, { rx: 8 })}
            {Rod(600, -510, 600, -600, METAL_D, 8)}
            <path d="M 600 -600 L 660 -584 L 600 -566 Z" fill={RED} {...s} strokeWidth={4} />
          </g>
        </g>
      );
    },
    f: (t, v) => {
      const c = pick(v, ["#2F6FB0", "#2E8B57", "#C8352E"]);
      return (
        <g>
          <g transform={bobTf(t, 0.6)}>
            {Box(-450, -180, 1110, 150, c)}
            <path d="M -440 -150 L 650 -150" stroke={WHITE} strokeWidth={12} />
            {rep(range(12), (i) => <path d={`M ${-420 + i * 92} -180 L ${-420 + i * 92} -236`} stroke={INK} strokeWidth={6} />)}
            <path d="M -440 -236 L 380 -236" stroke={INK} strokeWidth={10} strokeLinecap="round" />
            <path d="M -440 -236 L 380 -236" stroke={METAL} strokeWidth={4} strokeLinecap="round" />
            {rep([-300, 200], (x) => <circle cx={x} cy={-104} r={22} fill={DARK} {...s} strokeWidth={4} />)}
            {label(110, -80, "PHÀ 05", 44, WHITE)}
          </g>
          {Water(1400, t, -40)}
        </g>
      );
    } },
  "fish-crate-stack": { d: "stack of plastic crates full of fresh fish on crushed ice at the fishing port, a wet puddle below (sọt cá ở cảng cá)", r: "",
    g: { w: 540, h: 380 },
    b: (_t, v) => {
      const cs = pick(v, [["#2F7FD0", "#D23A3A", "#2FA36B"], ["#D23A3A", "#F0B429", "#2F7FD0"]] as const);
      const Crate = (x: number, y: number, c: string, fish: boolean) => (
        <g>
          {fish && rep(range(5), (i) => <g transform={`translate(${x + 36 + i * 40} ${y - 6 - (i % 2) * 8}) rotate(${(i % 2 ? 14 : -10)})`}>
            <path d="M -30 0 Q 0 -18 26 0 Q 0 16 -30 0 Z M 26 0 L 40 -12 L 40 12 Z" fill={i % 2 ? "#A9B8C4" : "#C9D3DA"} {...s} strokeWidth={4} />
            <circle cx={-18} cy={-3} r={3} fill={INK} /></g>)}
          {fish && <path d={`M ${x + 10} ${y + 4} q 20 -16 40 0 q 30 -14 60 0 q 30 -16 60 0 q 30 -12 60 0`} fill={WHITE} {...s} strokeWidth={3} />}
          {Box(x, y, 230, 120, c, { rx: 8 })}
          {rep(range(5), (i) => <rect x={x + 18 + i * 42} y={y + 24} width={26} height={44} rx={8} fill={dk(c, 0.35)} {...s} strokeWidth={3} />)}
        </g>
      );
      return (
        <g>
          <ellipse cx={0} cy={0} rx={260} ry={14} fill={WATER} opacity={0.5} />
          {Crate(-250, -120, cs[0], true)}
          {Crate(20, -120, cs[1], true)}
          {Crate(-120, -250, cs[2], true)}
        </g>
      );
    } },
  // ── railway station ────────────────────────────────────────────────────────────────────────────────────────────
  "platform-bench-sign": { d: "railway platform bench between two posts under the hanging station-name board, yellow safety line at the edge (ghế chờ sân ga)", r: "seat chair seat_front",
    g: { w: 760, h: 780, seat: 125 },
    b: (_t, v) => {
      const name = pick(v, ["GA HUẾ", "GA HÀ NỘI", "GA ĐÀ NẴNG", "GA SÀI GÒN", "GA ĐỒNG HỚI"]);
      return (
        <g>
          <rect x={-380} y={-10} width={760} height={10} fill={YELLOW} stroke={INK} strokeWidth={3} />
          {rep([-330, 330], (x) => Rod(x, 0, x, -720, METAL_D, 18))}
          {Box(-360, -770, 720, 160, "#1F4E79", { rx: 10 })}
          <rect x={-340} y={-752} width={680} height={124} rx={6} fill="none" stroke={WHITE} strokeWidth={5} />
          {label(0, -668, name, 78, WHITE)}
          {Box(-280, -300, 560, 40, WOOD, { rx: 8, grain: "h" })}
          {Box(-290, -140, 580, 36, WOOD, { rx: 8, grain: "h" })}
          {Box(-280, -200, 560, 30, WOOD_L, { rx: 8, grain: "h" })}
          {rep([-240, 240], (x) => <g>{Rod(x, -300, x, -110, METAL_D, 12)}{Rod(x, -104, x - 20, 0, METAL_D, 12)}{Rod(x, -104, x + 20, 0, METAL_D, 12)}</g>)}
        </g>
      );
    } },
  "railway-crossing": { d: "railway level crossing: post with crossbuck sign and two red lights flashing in turn, striped barrier arm lowering and lifting (rào chắn tàu hỏa)", r: "",
    g: { w: 1000, h: 640 },
    b: (t, _v, night) => {
      const on = Math.floor(t * 2.4) % 2 === 0, ang = 12.5 + 12.5 * Math.sin(t * 0.6);
      return (
        <g>
          {Box(-460, -40, 160, 40, STONE, { rx: 4, sw: 5 })}
          {Rod(-420, -40, -420, -560, WHITE, 20)}
          {rep([30, -30], (a) => <g transform={`rotate(${a} -420 -560)`}>{Box(-540, -580, 240, 40, WHITE, { rx: 4, sw: 5 })}<rect x={-530} y={-572} width={220} height={24} fill="none" stroke={RED} strokeWidth={6} /></g>)}
          {Box(-500, -440, 160, 60, DARK, { rx: 10, sw: 5 })}
          {Lamp(-470, -410, 22, "#FF4A3A", on, night)}{Lamp(-370, -410, 22, "#FF4A3A", !on, night)}
          {Box(-460, -340, 80, 40, YELLOW, { rx: 4, sw: 4 })}
          <g transform={`rotate(${-ang} -360 -250)`}>
            {Box(-420, -270, 60, 40, DARK, { rx: 6, sw: 5 })}
            {Stripes(-360, -266, 760, 32, WHITE, RED, 50, 5)}
            {rep([0.3, 0.6, 0.9], (u) => <circle cx={-360 + 760 * u} cy={-250} r={8} fill={on ? "#FF6A5A" : RED_DIM} {...s} strokeWidth={3} />)}
          </g>
          {Box(-390, -280, 60, 280, METAL_D, { rx: 8 })}
          <circle cx={-360} cy={-250} r={14} fill={METAL} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "diesel-locomotive-front": { d: "front of a red-and-yellow diesel locomotive (đầu máy tàu hỏa), big windscreen, headlights that glow at night, number plate", r: "blocking",
    g: { w: 900, h: 1180 },
    b: (_t, v, night) => {
      const c = pick(v, ["#C8352E", "#2F6FB0", "#2E8B57"]);
      return (
        <g>
          {Box(-360, -150, 720, 150, DARK, { rx: 10 })}
          {rep([-230, 230], (x) => TyreS(x, -60, 60, METAL_D))}
          {Shape("M -330 -40 L 330 -40 L 270 -150 L -270 -150 Z", RED)}
          {rep(range(7), (i) => <path d={`M ${-240 + i * 80} -140 L ${-280 + i * 93} -46`} stroke={INK} strokeWidth={5} />)}
          {Shape("M -430 -150 L -430 -980 Q -430 -1080 -300 -1090 L 300 -1090 Q 430 -1080 430 -980 L 430 -150 Z", c, { hi: "M -410 -200 L -410 -980 Q -410 -1060 -300 -1070" })}
          <rect x={-430} y={-420} width={860} height={90} fill={YELLOW} {...s} strokeWidth={6} />
          {Shape("M -360 -920 L 360 -920 L 340 -680 L -340 -680 Z", TINT)}
          <path d="M 0 -920 L 0 -680" stroke={INK} strokeWidth={14} />
          <path d="M -300 -890 L -200 -710 M 60 -890 L 130 -760" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" opacity={0.4} />
          <path d="M -220 -700 L -120 -760 M 220 -700 L 120 -760" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          {Box(-120, -620, 240, 70, CREAM, { rx: 8, sw: 5 })}
          {label(0, -570, pick(v, ["D19E-950", "D13E-707", "D20E-012"], 1), 44, INK, 900, "monospace")}
          {rep([-300, 300], (x) => <g>{night && Glow(x, -500, 200, "#FFF2B0", 1)}<circle cx={x} cy={-500} r={42} fill={night ? "#FFF6C8" : "#FFE9A8"} {...s} />{!night && Glint(x - 20, -500, 0.7)}</g>)}
          {rep([-300, 300], (x) => <rect x={x - 30} y={-260} width={60} height={40} rx={8} fill={RED} {...s} strokeWidth={5} />)}
          <path d="M -100 -1090 L -100 -1140 L 100 -1140 L 100 -1090" fill={METAL_D} {...s} strokeWidth={6} />
          {rep([-60, 60], (x) => <path d={`M ${x} -1140 l 0 -30 l 40 0`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
          {Rivet(-380, -300)}{Rivet(380, -300)}
        </g>
      );
    } },
  "steam-loco-front": { d: "front view of an old black steam locomotive: round smokebox door, tall chimney puffing smoke, headlamp and red cowcatcher (đầu máy hơi nước)", r: "blocking",
    g: { w: 840, h: 1180 },
    b: (t, v, night) => {
      const c = pick(v, ["#2A2E35", "#2E5E3E", "#6E2A24"]);
      return (
        <g>
          {Shape("M -380 -1040 L 380 -1040 L 400 -1000 L 400 -560 L -400 -560 L -400 -1000 Z", dk(c, 0.1))}
          <path d="M -420 -1040 Q 0 -1110 420 -1040" fill={dk(c, 0.3)} {...s} />
          {rep([-300, 300], (x) => <rect x={x - 60} y={-980} width={120} height={140} rx={12} fill={night ? "#FFD98A" : GLASS} {...s} strokeWidth={5} />)}
          {Box(-400, -300, 800, 80, RED, { rx: 6 })}
          {rep([-320, 320], (x) => <g>{Rod(x, -260, x, -200, METAL_D, 20)}<circle cx={x} cy={-190} r={36} fill={METAL} {...s} /></g>)}
          {Shape("M -320 -170 L 320 -170 L 380 -20 L -380 -20 Z", RED)}
          {rep(range(9), (i) => <path d={`M ${-280 + i * 70} -170 L ${-340 + i * 85} -20`} stroke={INK} strokeWidth={6} />)}
          {rep([-250, 250], (x) => TyreS(x, -60, 58, METAL_D))}
          {Shape("M -300 -560 A 300 300 0 0 1 300 -560 L 300 -300 L -300 -300 Z", c)}
          <circle cx={0} cy={-560} r={300} fill={c} {...s} />
          <circle cx={0} cy={-560} r={250} fill={dk(c, 0.2)} {...s} strokeWidth={6} />
          <circle cx={0} cy={-560} r={240} fill="none" stroke={lt(c, 0.35)} strokeWidth={6} opacity={0.6} />
          {rep(range(12), (i) => { const a = (i / 12) * Math.PI * 2; return <circle cx={275 * Math.cos(a)} cy={-560 + 275 * Math.sin(a)} r={7} fill={METAL} stroke={INK} strokeWidth={3} />; })}
          {Rod(-150, -560, 150, -560, METAL, 14)}
          <circle cx={0} cy={-560} r={30} fill={METAL} {...s} strokeWidth={5} />
          {Box(-110, -480, 220, 60, GOLD, { rx: 8, sw: 5 })}
          {label(0, -436, pick(v, ["141-128", "131-401", "231-302"], 2), 40, INK, 900, "monospace")}
          {Box(-70, -1000, 140, 140, c, { rx: 6 })}
          <path d="M -100 -1000 L 100 -1000 L 90 -1030 L -90 -1030 Z" fill={dk(c, 0.3)} {...s} strokeWidth={6} />
          {night && Glow(0, -880, 220, "#FFF2B0", 1)}
          <g opacity={0.85}>{rep(range(3), (i) => { const k = ((t * 0.6 + i / 3) % 1); return <circle cx={-20 + 30 * Math.sin(t + i) + k * 30} cy={-1040 - k * 120} r={26 + k * 30} fill="#E4E4E4" {...s} strokeWidth={4} opacity={1 - k * 0.8} />; })}</g>
          <rect x={-60} y={-890} width={120} height={60} rx={20} fill={night ? "#FFF6C8" : "#FFE9A8"} {...s} strokeWidth={5} />
        </g>
      );
    } },
  "departure-board": { d: "flip-letter departures board on two posts (bảng giờ tàu / giờ bay): times, destinations, platform and a status column flipping between ĐÚNG GIỜ, LÊN TÀU and TRỄ", r: "",
    g: { w: 1000, h: 920 },
    b: (t, v, night) => {
      const air = (v ?? 0) % 2 === 1;
      const rows = air
        ? [["07:30", "HÀ NỘI", "VN 216"], ["08:15", "ĐÀ NẴNG", "VJ 622"], ["09:05", "PHÚ QUỐC", "QH 1121"], ["10:40", "BANGKOK", "VN 601"]]
        : [["07:30", "HÀ NỘI", "SE1"], ["08:15", "ĐÀ NẴNG", "SE3"], ["09:05", "NHA TRANG", "SNT2"], ["10:40", "SÀI GÒN", "TN1"]];
      const st = air ? ["ĐÚNG GIỜ", "LÊN MÁY BAY", "TRỄ 15'"] : ["ĐÚNG GIỜ", "LÊN TÀU", "TRỄ 15'"];
      return (
        <g>
          {rep([-380, 380], (x) => Rod(x, 0, x, -440, METAL_D, 22))}
          {night && Glow(0, -660, 520, "#FFD43B", 0.35)}
          {Box(-490, -900, 980, 470, "#1A1D22", { rx: 12 })}
          <rect x={-470} y={-880} width={940} height={70} rx={6} fill={air ? "#1F4E79" : "#8E1E1E"} {...s} strokeWidth={4} />
          {label(0, -830, air ? "GIỜ BAY - DEPARTURES" : "GIỜ TÀU CHẠY - DEPARTURES", 40, WHITE)}
          {rep(rows, (r, i) => {
            const y = -760 + i * 80, ph = t * 0.5 + i * 0.37, k = Math.floor(ph) % 3, flip = ph % 1 < 0.12;
            return (
              <g>
                <rect x={-470} y={y - 30} width={940} height={66} fill="#262A31" stroke="#0E1013" strokeWidth={3} />
                <text x={-455} y={y + 16} fontFamily="monospace" fontWeight={700} fontSize={36} fill="#FFD43B">{r[0]}</text>
                <text x={-320} y={y + 16} fontFamily="monospace" fontWeight={700} fontSize={36} fill={WHITE}>{r[1]}</text>
                <text x={-20} y={y + 16} fontFamily="monospace" fontWeight={700} fontSize={36} fill="#FFD43B">{r[2]}</text>
                <text x={180} y={y + 16} fontFamily="monospace" fontWeight={700} fontSize={30} fill={k === 2 ? "#FF7A6A" : k === 1 ? "#7CFF8A" : WHITE}>{st[k]}</text>
                {flip && <rect x={176} y={y - 26} width={290} height={30} fill="#3A3F47" stroke={INK} strokeWidth={2} />}
                <path d={`M -470 ${y + 3} L 470 ${y + 3}`} stroke="#0E1013" strokeWidth={2} />
              </g>
            );
          })}
        </g>
      );
    } },
  "station-clock-post": { d: "station clock on a cast-iron post, big white double face, the minute hand moving (đồng hồ sân ga)", r: "",
    g: { w: 280, h: 860 },
    b: (t, v) => {
      const m = (t * 6 + (v ?? 0) * 70) % 360, h = (t * 0.5 + 100 + (v ?? 0) * 50) % 360;
      return (
        <g>
          {Box(-60, -50, 120, 50, DARK, { rx: 8, sw: 5 })}
          {Rod(0, -50, 0, -600, "#2E3A4A", 26)}
          {rep([-200, -420], (y) => <rect x={-26} y={y} width={52} height={22} rx={6} fill={GOLD} {...s} strokeWidth={4} />)}
          {Box(-30, -640, 60, 40, "#2E3A4A", { rx: 6, sw: 5 })}
          <circle cx={0} cy={-740} r={124} fill="#2E3A4A" {...s} />
          <circle cx={0} cy={-740} r={104} fill={WHITE} {...s} strokeWidth={5} />
          {rep(range(12), (i) => { const a = (i / 12) * Math.PI * 2; return <path d={`M ${84 * Math.sin(a)} ${-740 - 84 * Math.cos(a)} L ${(i % 3 ? 94 : 98) * Math.sin(a) * (i % 3 ? 1 : 0.86)} ${-740 - (i % 3 ? 94 : 98) * Math.cos(a) * (i % 3 ? 1 : 0.86)}`} stroke={INK} strokeWidth={i % 3 ? 4 : 8} />; })}
          <path d="M 0 -740 L 0 -680" stroke={INK} strokeWidth={9} strokeLinecap="round" transform={`rotate(${h + 180} 0 -740)`} />
          <path d="M 0 -740 L 0 -654" stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${m + 180} 0 -740)`} />
          <circle cx={0} cy={-740} r={8} fill={RED} stroke={INK} strokeWidth={3} />
          <circle cx={0} cy={-866} r={14} fill={GOLD} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "rail-signal-post": { d: "railway colour-light signal on a mast with a little ladder, red / yellow / green lamps changing in turn (đèn tín hiệu đường sắt)", r: "",
    g: { w: 240, h: 880 },
    b: (t, _v, night) => {
      const ph = Math.floor(t / 1.5) % 3;
      return (
        <g>
          {Box(-70, -40, 140, 40, STONE, { rx: 4, sw: 5 })}
          {Rod(0, -40, 0, -560, METAL, 20)}
          {Rod(40, -40, 40, -520, METAL_D, 6)}
          {rep(range(9), (i) => <path d={`M 2 ${-80 - i * 50} L 40 ${-80 - i * 50}`} stroke={INK} strokeWidth={5} />)}
          {Box(-70, -860, 140, 320, DARK, { rx: 50 })}
          {rep([0, 1, 2], (i) => <g>
            <path d={`M -54 ${-790 + i * 90 - 34} Q 0 ${-790 + i * 90 - 58} 54 ${-790 + i * 90 - 34}`} fill={DARK} {...s} strokeWidth={4} />
            {Lamp(0, -790 + i * 90, 30, ["#FF4A3A", "#FFC23A", "#4AE07A"][i]!, ph === i, night)}</g>)}
          <path d="M -100 -540 L 100 -540" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </g>
      );
    } },
  "rail-buffer-stop": { d: "buffer stop at the end of the railway track: steel frame, two round buffers and a red-white striped beam (trụ chắn cuối đường ray)", r: "",
    g: { w: 640, h: 340 },
    b: () => (
      <g>
        {Box(-320, -24, 640, 24, "#8A6A4A", { rx: 4, sw: 5 })}
        {rep([-200, 200], (x) => <path d={`M ${x - 18} -24 L ${x + 18} -24 L ${x + 12} -44 L ${x - 12} -44 Z`} fill={METAL} {...s} strokeWidth={5} />)}
        {Shape("M -260 -40 L 260 -40 L 200 -300 L -200 -300 Z", "#4A5058", { hi: "M -240 -60 L -190 -280" })}
        {Stripes(-270, -300, 540, 90, RED, WHITE, 40, 6)}
        {rep([-180, 180], (x) => <g>{Box(x - 40, -260, 80, 40, METAL_D, { rx: 4, sw: 5 })}{Rod(x, -240, x, -200, METAL, 18)}
          <ellipse cx={x} cy={-196} rx={50} ry={22} fill={METAL} {...s} /></g>)}
        <circle cx={0} cy={-150} r={30} fill={YELLOW} {...s} strokeWidth={5} />
        <circle cx={0} cy={-150} r={12} fill={DARK} />
      </g>
    ) },
  "rail-handcar": { d: "railway pump handcar (xe goòng) on the rails, its see-saw pump handle rocking up and down", r: "",
    g: { w: 680, h: 480 },
    b: (t) => {
      const a = 14 * Math.sin(t * 2.4);
      return (
        <g>
          <rect x={-340} y={-16} width={680} height={16} fill={METAL_D} {...s} strokeWidth={4} />
          {rep([-220, 220], (x) => <g>{TyreS(x, -60, 48, METAL_D)}<path d={`M ${x} -60 L ${x + 40 * Math.cos(t * 3)} ${-60 + 40 * Math.sin(t * 3)}`} stroke={INK} strokeWidth={6} /></g>)}
          {Box(-300, -150, 600, 50, WOOD, { rx: 6, grain: "h" })}
          {Box(-290, -100, 580, 24, WOOD_D, { rx: 4, sw: 5 })}
          {Shape("M -60 -150 L -20 -330 L 20 -330 L 60 -150 Z", "#4A5058")}
          <circle cx={0} cy={-120} r={30} fill={METAL} {...s} strokeWidth={5} />
          <g transform={`rotate(${a} 0 -340)`}>
            {Rod(-240, -340, 240, -340, WOOD_L, 18)}
            {rep([-240, 240], (x) => Rod(x, -380, x, -300, DARK, 14))}
          </g>
          <circle cx={0} cy={-340} r={18} fill={GOLD} {...s} strokeWidth={5} />
        </g>
      );
    } },
  "station-ticket-window": { d: "station ticket window booth (quầy bán vé): the clerk stands behind a counter under a BÁN VÉ sign, a slot and a speaking grille", r: "counter blocking",
    g: { w: 780, h: 760, front: true },
    b: (_t, v) => {
      const c = pick(v, ["#2E6B5E", "#8E1E1E", "#1F4E79"]);
      return (
        <g>
          {Box(-390, -700, 780, 700, "#E8DCC0", { rx: 6 })}
          <rect x={-260} y={-560} width={520} height={300} fill="#5A4A3A" {...s} />
          <rect x={-230} y={-540} width={160} height={160} fill={CREAM} {...s} strokeWidth={4} />
          {rep(range(3), (i) => <path d={`M -210 ${-510 + i * 40} L -90 ${-510 + i * 40}`} stroke={dk(CREAM, 0.4)} strokeWidth={6} />)}
          {Box(-410, -760, 820, 80, c, { rx: 8 })}
          {label(0, -702, pick(v, ["BÁN VÉ", "BÁN VÉ TÀU", "QUẦY VÉ"], 1), 54, WHITE)}
        </g>
      );
    },
    f: (_t, v, night) => {
      const c = pick(v, ["#2E6B5E", "#8E1E1E", "#1F4E79"]);
      return (
        <g>
          {Box(-390, -260, 780, 260, dk("#E8DCC0", 0.05), { rx: 4 })}
          {Box(-300, -280, 600, 30, WOOD, { rx: 6, grain: "h" })}
          {rep([-390, 260], (x) => Box(x, -580, 130, 330, "#E8DCC0", { flat: true }))}
          <path d="M -260 -560 L 260 -560 L 260 -280 L -260 -280 Z" fill={GLASS} opacity={0.18} {...s} />
          <rect x={-90} y={-310} width={180} height={30} rx={6} fill={INK} />
          <circle cx={0} cy={-430} r={34} fill="none" stroke={METAL_D} strokeWidth={6} />
          {rep(range(3), (i) => <path d={`M -18 ${-444 + i * 14} L 18 ${-444 + i * 14}`} stroke={METAL_D} strokeWidth={4} />)}
          {Box(-120, -200, 240, 100, WHITE, { rx: 6, sw: 5 })}
          {label(0, -158, "GIÁ VÉ", 32, c)}
          <path d="M -90 -130 L 90 -130" stroke={c} strokeWidth={6} strokeDasharray="20 10" />
          {night && Glow(0, -500, 200, "#FFE9A8", 0.5)}
        </g>
      );
    } },
  // ── bus station ────────────────────────────────────────────────────────────────────────────────────────────────
  "coach-bus-door": { d: "front section of an intercity sleeper coach (xe khách giường nằm) seen from the side, the door open with steps, destination sign in the windscreen", r: "blocking",
    g: { w: 1360, h: 1060 },
    b: (_t, v, night) => {
      const c = pick(v, ["#F4F1EA", "#2F6FB0", "#E8893A"]), str = pick(v, ["#C8352E", "#F0B429", "#2E8B57"], 1);
      return (
        <g>
          {Shape("M -670 -120 L -670 -1000 Q -670 -1040 -630 -1040 L 560 -1040 Q 640 -1040 650 -960 L 676 -300 Q 680 -140 640 -120 Z", c, { hi: "M -650 -160 L -650 -1000 Q -650 -1020 -630 -1020 L 540 -1020" })}
          <rect x={-670} y={-470} width={1110} height={60} fill={str} />
          <path d="M -670 -470 L 440 -470 M -670 -410 L 440 -410" stroke={INK} strokeWidth={4} />
          {rep([-640, -390, -140, 110], (x) => <g><rect x={x} y={-960} width={220} height={150} rx={14} fill={TINT} {...s} strokeWidth={5} />
            <rect x={x} y={-760} width={220} height={150} rx={14} fill={TINT} {...s} strokeWidth={5} />
            <path d={`M ${x + 30} ${-940} l 60 0 M ${x + 30} ${-740} l 60 0`} stroke="#FFFFFF" strokeWidth={8} opacity={0.35} strokeLinecap="round" /></g>)}
          <rect x={350} y={-960} width={110} height={300} rx={14} fill={TINT} {...s} strokeWidth={5} />
          <rect x={460} y={-900} width={160} height={780} fill="#2A2E35" {...s} strokeWidth={6} />
          {rep(range(3), (i) => Box(470, -240 + i * 46, 140, 22, METAL_D, { sw: 4 }))}
          <rect x={470} y={-880} width={140} height={620} fill={night ? "#FFE9A8" : "#5A6270"} opacity={night ? 0.5 : 1} />
          {Rod(486, -700, 486, -240, METAL, 8)}
          {Shape("M 620 -1000 L 650 -960 L 670 -520 L 620 -520 Z", GLASS)}
          {Box(-600, -1020, 400, 46, DARK, { rx: 6, sw: 4 })}
          {label(-400, -984, pick(v, ["SÀI GÒN - ĐÀ LẠT", "HÀ NỘI - SA PA", "HUẾ - ĐÀ NẴNG"], 2), 32, "#FFB23A", 800, "monospace")}
          <path d="M -610 -120 A 130 130 0 0 1 -350 -120 Z M 160 -120 A 130 130 0 0 1 420 -120 Z" fill={DARK} {...s} />
          {TyreS(-480, -110, 110)}{TyreS(290, -110, 110)}
          {night && Glow(660, -220, 130, "#FFF2B0", 1)}
          <rect x={630} y={-250} width={40} height={50} rx={8} fill={night ? "#FFF6C8" : "#FFE9A8"} {...s} strokeWidth={4} />
          {label(-140, -310, pick(v, ["PHƯƠNG NAM", "HOÀNG LONG", "SAO VIỆT"], 4), 56, str)}
        </g>
      );
    } },
  "bus-station-gate": { d: "entrance gate of a provincial bus station: two pillars and a big sign beam reading BẾN XE … (cổng bến xe)", r: "blocking",
    g: { w: 1400, h: 940 },
    b: (_t, v, night) => {
      const c = pick(v, ["#1F5FA8", "#2E6B5E", "#8E1E1E"]);
      return (
        <g>
          {rep([-640, 520], (x) => <g>{Box(x, -760, 120, 760, STONE_L, { rx: 6 })}{rep(range(5), (i) => <path d={`M ${x + 6} ${-140 - i * 130} L ${x + 114} ${-140 - i * 130}`} stroke={STONE} strokeWidth={6} />)}</g>)}
          {night && Glow(0, -830, 600, "#BFE0FF", 0.4)}
          {Box(-700, -930, 1400, 190, c, { rx: 12 })}
          <rect x={-680} y={-912} width={1360} height={154} rx={8} fill="none" stroke={WHITE} strokeWidth={5} />
          {label(0, -810, pick(v, ["BẾN XE MIỀN ĐÔNG", "BẾN XE GIÁP BÁT", "BẾN XE TRUNG TÂM"], 1), 92, night ? "#FFF6C8" : WHITE)}
          {Box(-560, -740, 1120, 40, dk(c, 0.3), { rx: 6, sw: 5 })}
          {rep([-300, 0, 300], (x) => <g>{Rod(x, -700, x, -650, METAL_D, 6)}<path d={`M ${x - 40} -650 L ${x + 40} -650 L ${x + 26} -620 L ${x - 26} -620 Z`} fill={DARK} {...s} strokeWidth={4} />
            {night && Glow(x, -600, 120, "#FFE9A8", 0.8)}</g>)}
          {Tuft(-660)}{Tuft(650, 0.9)}
        </g>
      );
    } },
  // ── airport ────────────────────────────────────────────────────────────────────────────────────────────────────
  "checkin-counter": { d: "airport check-in counter (quầy làm thủ tục): staff stand behind it, a screen with the flight number, the bag scale with a suitcase on the belt", r: "counter blocking",
    g: { w: 800, h: 640, front: true },
    b: (_t, v, night) => {
      const c = pick(v, ["#1F4E79", "#C8352E", "#0E7C7B"]);
      return (
        <g>
          {Box(-400, -640, 520, 400, "#DCE3EA", { rx: 6 })}
          {Rod(-140, -480, -140, -560, METAL_D, 10)}
          {night && Glow(-140, -560, 200, "#9FE6FF", 0.5)}
          {Box(-300, -630, 320, 150, DARK, { rx: 8, sw: 6 })}
          <rect x={-284} y={-614} width={288} height={118} fill={c} />
          {label(-140, -568, pick(v, ["VN 216", "VJ 622", "QH 101"], 2), 40, WHITE)}
          {label(-140, -520, pick(v, ["HÀ NỘI", "ĐÀ NẴNG", "SÀI GÒN"], 3), 30, YELLOW, 800)}
          {Box(-390, -700, 100, 60, c, { rx: 6, sw: 5 })}
          {label(-340, -656, pick(v, ["12", "7", "21"], 5), 40, WHITE)}
        </g>
      );
    },
    f: (_t, v) => {
      const c = pick(v, ["#1F4E79", "#C8352E", "#0E7C7B"]), sc = pick(v, ["#2F3640", "#C8352E", "#E8893A", "#2F7FD0"], 6);
      return (
        <g>
          {Box(-400, -300, 520, 300, "#E9EDF1", { rx: 6 })}
          <rect x={-400} y={-120} width={520} height={34} fill={c} {...s} strokeWidth={4} />
          {Box(-420, -320, 560, 30, METAL, { rx: 6 })}
          {Box(140, -150, 260, 150, METAL_D, { rx: 6 })}
          {Box(130, -170, 280, 30, DARK, { rx: 8, sw: 5 })}
          {Box(180, -360, 180, 190, sc, { rx: 18 })}
          <path d="M 240 -360 L 240 -390 L 300 -390 L 300 -360" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          {rep([210, 270, 330], (x) => <path d={`M ${x} -350 L ${x} -180`} stroke={dk(sc, 0.3)} strokeWidth={5} />)}
          <rect x={160} y={-120} width={100} height={40} rx={4} fill="#1A1D22" {...s} strokeWidth={4} />
          {label(210, -88, "18.4", 28, "#7CFF8A", 700, "monospace")}
        </g>
      );
    } },
  windsock: { d: "orange-and-white windsock on a mast at the airfield, filling and drooping with the wind (ống gió sân bay)", r: "",
    g: { w: 560, h: 820 },
    b: (t) => {
      const droop = 12 + 14 * (0.5 + 0.5 * Math.sin(t * 0.8));
      return (
        <g>
          {Box(-240, -30, 120, 30, STONE, { rx: 4, sw: 5 })}
          {Rod(-180, -30, -180, -760, WHITE, 16)}
          {rep([-200, -420, -620], (y) => <path d={`M -194 ${y} L -166 ${y}`} stroke={RED} strokeWidth={14} />)}
          <g transform={`rotate(${droop} -180 -720)`}>
            <ellipse cx={-176} cy={-720} rx={12} ry={58} fill={METAL_D} {...s} strokeWidth={5} />
            {rep(range(5), (i) => {
              const x0 = -176 + i * 76, x1 = x0 + 76, r0 = 56 - i * 6.5, r1 = r0 - 6.5, w0 = 5 * Math.sin(t * 5 - i), w1 = 5 * Math.sin(t * 5 - i - 1);
              return <path d={`M ${x0} ${-720 - r0 + w0} L ${x1} ${-720 - r1 + w1} L ${x1} ${-720 + r1 + w1} L ${x0} ${-720 + r0 + w0} Z`} fill={i % 2 ? WHITE : ORANGE} {...s} strokeWidth={5} />;
            })}
          </g>
        </g>
      );
    } },
  "security-arch": { d: "airport security check: walk-through metal-detector arch with a green/red lamp, and the X-ray belt with a tray sliding through (cổng soi chiếu an ninh)", r: "",
    g: { w: 920, h: 700 },
    b: (t, _v, night) => {
      const k = (t * 0.25) % 1, bx = -80 + k * 460, alarm = Math.floor(t * 0.7) % 4 === 3;
      return (
        <g>
          {Box(-450, -640, 60, 640, "#C9D0D8", { rx: 8 })}{Box(-210, -640, 60, 640, "#C9D0D8", { rx: 8 })}
          {Box(-470, -690, 340, 60, "#8A939C", { rx: 10 })}
          {Lamp(-300, -660, 18, alarm ? "#FF4A3A" : "#4AE07A", true, night)}
          {rep(range(6), (i) => <rect x={-440} y={-600 + i * 90} width={40} height={30} rx={4} fill={dk("#C9D0D8", 0.15)} />)}
          {Box(-100, -230, 520, 40, DARK, { rx: 10, sw: 6 })}
          {rep([-60, 380], (x) => Rod(x, -190, x, 0, METAL_D, 12))}
          <g>{Box(bx, -300, 130, 70, "#5A6270", { rx: 8, sw: 5 })}{Box(bx + 14, -360, 100, 70, pick(Math.floor(t * 0.25), ["#C8352E", "#2F7FD0", "#2E8B57", "#7A4E8C"]), { rx: 10, sw: 5 })}</g>
          {Box(60, -460, 260, 240, "#DCE3EA", { rx: 20 })}
          <rect x={90} y={-400} width={200} height={170} rx={6} fill="#2A2E35" {...s} strokeWidth={5} />
          {rep(range(8), (i) => <rect x={96 + i * 24} y={-394} width={20} height={150} fill="#4A5058" opacity={0.9} />)}
          {Box(160, -520, 120, 60, DARK, { rx: 6, sw: 5 })}
          <rect x={170} y={-510} width={100} height={40} fill={night ? "#7FD4FF" : "#4E8FB0"} />
        </g>
      );
    } },
  "baggage-tug": { d: "little airport baggage tractor towing two carts piled with suitcases (xe kéo hành lý sân bay)", r: "blocking",
    g: { w: 1360, h: 520 },
    b: (_t, v) => {
      const Cart = (x: number, i: number) => (
        <g>
          {rep([x + 50, x + 370], (wx) => TyreS(wx, -40, 38))}
          {Box(x, -120, 420, 40, METAL_D, { rx: 6 })}
          {rep([x + 6, x + 414], (px) => Rod(px, -120, px, -300, METAL, 8))}
          {rep(range(4), (j) => Box(x + 20 + j * 98, -120 - 90 - (j % 2) * 30, 90, 90 + (j % 2) * 30, pick(i * 4 + j + (v ?? 0), ["#C8352E", "#2F7FD0", "#2F3640", "#E8893A", "#2E8B57", "#7A4E8C"]), { rx: 12, sw: 5 }))}
          {Box(x + 60, -300, 160, 70, pick(i + (v ?? 0), ["#F0B429", "#2F3640", "#F07A8C"]), { rx: 12, sw: 5 })}
          <path d={`M ${x + 420} -80 L ${x + 470} -80`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
        </g>
      );
      return (
        <g>
          {Cart(-670, 0)}{Cart(-200, 1)}
          {TyreS(340, -56, 56)}{TyreS(590, -56, 56)}
          {Shape("M 280 -90 L 280 -230 L 460 -230 L 470 -300 L 600 -300 Q 650 -300 660 -250 L 670 -90 Z", YELLOW, { hi: "M 296 -110 L 296 -216" })}
          {rep([480, 650], (x) => Rod(x, -300, x, -480, DARK, 10))}
          {Box(460, -500, 220, 30, DARK, { rx: 6, sw: 5 })}
          {Box(360, -290, 80, 70, DARK, { rx: 8, sw: 5 })}
          <circle cx={560} cy={-340} r={30} fill="none" stroke={INK} strokeWidth={8} />
          {Rod(560, -340, 580, -280, DARK, 6)}
          {Stripes(290, -150, 120, 40, YELLOW, INK, 20, 4)}
          <circle cx={566} cy={-520} r={18} fill={ORANGE} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "runway-edge-lights": { d: "row of small runway-edge lights in the grass at the airfield, blinking in sequence (đèn lề đường băng)", r: "",
    g: { w: 1000, h: 140 },
    b: (t, _v, night) => {
      const k = Math.floor(t * 4) % 5;
      return (
        <g>
          {rep(range(5), (i) => { const x = -400 + i * 200; return <g>
            {Rod(x, 0, x, -60, YELLOW, 12)}
            {Lamp(x, -84, 22, i === k ? "#FFFFFF" : "#FFD43B", i === k || !!night, night)}
            <path d={`M ${x - 26} -64 L ${x + 26} -64`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
            {Tuft(x + 60, 0.8)}</g>; })}
        </g>
      );
    } },
  // ── petrol station / garage ────────────────────────────────────────────────────────────────────────────────────
  "fuel-dispenser": { d: "petrol station pump (cây xăng) on its concrete island, the litres and money display counting up, nozzle and hose hanging on the side", r: "",
    g: { w: 380, h: 660 },
    b: (t, v, night) => {
      const c = pick(v, ["#C8352E", "#1F5FA8", "#2E8B57"]), lit = (t * 0.9) % 30, money = Math.round(lit * 24330 / 100) * 100;
      return (
        <g>
          {Stripes(-190, -40, 380, 40, YELLOW, INK, 30, 5)}
          {Box(-140, -560, 280, 520, WHITE, { rx: 14 })}
          {Box(-150, -640, 300, 90, c, { rx: 12 })}
          {label(0, -580, pick(v, ["XĂNG DẦU", "PETRO", "RON 95"], 2), 40, WHITE)}
          {night && Glow(0, -440, 200, "#9FE6FF", 0.5)}
          {Box(-110, -530, 220, 180, "#2A2E35", { rx: 8, sw: 6 })}
          <rect x={-96} y={-516} width={192} height={70} rx={4} fill="#1A2B1A" />
          <rect x={-96} y={-434} width={192} height={70} rx={4} fill="#1A2B1A" />
          <text x={88} y={-466} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={36} fill="#7CFF8A">{dots(money)}</text>
          <text x={88} y={-384} textAnchor="end" fontFamily="monospace" fontWeight={700} fontSize={36} fill="#FFD43B">{lit.toFixed(2)}</text>
          {label(126, -470, "đ", 24, INK, 800)}{label(126, -388, "L", 24, INK, 800)}
          {rep(range(3), (i) => <rect x={-110 + i * 76} y={-330} width={64} height={40} rx={6} fill={["#2E8B57", YELLOW, RED][i]!} {...s} strokeWidth={4} />)}
          {Box(-100, -270, 200, 200, lt(c, 0.85), { rx: 8, sw: 5 })}
          {label(0, -150, "95", 70, c)}
          {Box(140, -400, 40, 90, DARK, { rx: 8, sw: 5 })}
          <path d="M 160 -320 Q 200 -200 160 -80 Q 120 -30 70 -60" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
          <path d="M 160 -320 Q 200 -200 160 -80 Q 120 -30 70 -60" fill="none" stroke="#3A3F47" strokeWidth={8} strokeLinecap="round" />
          <path d="M 150 -400 L 150 -440 L 182 -450" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        </g>
      );
    } },
  "fuel-price-sign": { d: "tall petrol-station price pylon with the brand on top and lit LED fuel prices (bảng giá xăng dầu)", r: "",
    g: { w: 420, h: 1020 },
    b: (_t, v, night) => {
      const c = pick(v, ["#1F5FA8", "#C8352E", "#2E8B57"]);
      const rows = [["RON 95-V", "25.330"], ["RON 95-III", "24.330"], ["E5 RON 92", "23.120"], ["DO 0,05S", "20.540"]] as const;
      return (
        <g>
          {Box(-120, -60, 240, 60, STONE, { rx: 6 })}
          {night && Glow(0, -620, 380, "#FFE9A8", 0.5)}
          {Box(-200, -1010, 400, 950, WHITE, { rx: 16 })}
          {Box(-190, -1000, 380, 220, c, { rx: 12, sw: 5 })}
          <circle cx={0} cy={-890} r={70} fill={night ? "#FFF6C8" : YELLOW} {...s} strokeWidth={6} />
          {label(0, -870, "P", 70, c)}
          {rep(rows, (r, i) => <g>
            <rect x={-180} y={-760 + i * 150} width={360} height={130} rx={8} fill="#14161A" {...s} strokeWidth={4} />
            {label(0, -718 + i * 150, r[0], 30, WHITE, 800)}
            <text x={0} y={-656 + i * 150} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={56} fill={night ? "#FF6A5A" : "#E8463A"}>{r[1]}</text></g>)}
          {Glint(-170, -940, 0.8)}
        </g>
      );
    } },
  "tire-stack": { d: "stack of old car tyres lying flat with one tyre leaning against it, in front of a garage (chồng lốp xe)", r: "",
    g: { w: 440, h: 420 },
    b: () => (
      <g>
        {rep(range(4), (i) => <g>{Box(-200, -86 - i * 86, 260, 86, i % 2 ? "#33373E" : DARK, { rx: 34, sw: 6, flat: true })}
          {rep(range(6), (j) => <path d={`M ${-160 + j * 36} ${-76 - i * 86} l 10 66`} stroke="#4A5058" strokeWidth={6} />)}</g>)}
        <ellipse cx={-70} cy={-344} rx={126} ry={22} fill={DARK} {...s} strokeWidth={5} />
        <ellipse cx={-70} cy={-346} rx={66} ry={11} fill={INK} />
        <g transform="rotate(-8 140 0)">{TyreS(140, -120, 120, "#8A939C")}</g>
      </g>
    ) },
  "car-lift": { d: "garage two-post car lift with a small car raised up on its arms, slowly going up and down (cầu nâng ô tô)", r: "blocking",
    g: { w: 1260, h: 960 },
    b: (t, v, night) => {
      const up = 300 + 50 * Math.sin(t * 0.35), c = pick(v, ["#C8352E", "#F4F1EA", "#2F6FB0", "#2E8B57"]);
      return (
        <g>
          {rep([-610, 550], (x) => <g>{Box(x, -940, 60, 940, "#2F6FB0", { rx: 6 })}{Box(x - 20, -30, 100, 30, DARK, { rx: 4, sw: 5 })}</g>)}
          <path d="M -580 -940 L 580 -940" stroke={INK} strokeWidth={22} strokeLinecap="round" />
          <path d="M -580 -940 L 580 -940" stroke="#2F6FB0" strokeWidth={10} strokeLinecap="round" />
          <g transform={`translate(0 ${-up})`}>
            {rep([-550, 550], (x) => <path d={`M ${x} -10 L ${x * 0.55} -10`} stroke={INK} strokeWidth={22} strokeLinecap="round" />)}
            {rep([-550, 550], (x) => <path d={`M ${x} -10 L ${x * 0.55} -10`} stroke={YELLOW} strokeWidth={10} strokeLinecap="round" />)}
            <g transform="translate(0 -30) scale(0.92)">{Car(c, night)}</g>
          </g>
          {Box(-660, -380, 40, 120, DARK, { rx: 6, sw: 4 })}
          <circle cx={-640} cy={-350} r={10} fill="#4AE07A" stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "roadside-tire-repair": { d: "roadside motorbike tyre repair stand (tiệm vá xe): VÁ XE sign on an old tyre, red air compressor with hose, tool box, a basin of water and a low stool", r: "",
    g: { w: 780, h: 560 },
    b: () => (
      <g>
        <g transform="rotate(-6 -300 0)">{TyreS(-300, -120, 120, "#8A939C")}</g>
        {Box(-380, -460, 170, 120, WHITE, { rx: 4, sw: 5 })}
        {Rod(-300, -340, -300, -230, WOOD_D, 8)}
        {label(-295, -410, "VÁ XE", 40, RED)}
        {label(-295, -366, "BƠM XE", 30, INK, 800)}
        {TyreS(-80, -40, 40)}{TyreS(130, -40, 40)}
        {Box(-130, -270, 300, 180, RED, { rx: 60 })}
        {Box(-30, -360, 120, 90, "#4A5058", { rx: 10, sw: 5 })}
        <circle cx={-90} cy={-200} r={30} fill={WHITE} {...s} strokeWidth={5} />
        <path d="M -90 -200 L -74 -220" stroke={RED} strokeWidth={4} />
        <path d="M 170 -200 Q 280 -230 260 -120 Q 240 -40 320 -30" fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d="M 170 -200 Q 280 -230 260 -120 Q 240 -40 320 -30" fill="none" stroke="#E8C23A" strokeWidth={6} strokeLinecap="round" />
        {Shape("M 220 -90 L 380 -90 L 360 0 L 240 0 Z", "#2F7FD0")}
        <ellipse cx={300} cy={-90} rx={80} ry={14} fill={WATER} {...s} strokeWidth={5} />
        {Box(200, -170, 180, 70, WOOD, { rx: 4, grain: "h", sw: 5 })}
        {rep([230, 290, 340], (x, i) => <path d={`M ${x} -170 l ${i * 8 - 8} -50`} stroke={i === 1 ? RED : METAL_D} strokeWidth={10} strokeLinecap="round" />)}
        {Box(-210, -100, 90, 100, "#2F7FD0", { rx: 8, sw: 5 })}
      </g>
    ) },
  "oil-drums": { d: "two steel oil drums standing and one lying on its side, an oil stain on the ground (thùng phuy dầu)", r: "",
    g: { w: 440, h: 330 },
    b: (_t, v) => {
      const cs = pick(v, [["#1F5FA8", "#C8352E", "#2E8B57"], ["#C8352E", "#E8893A", "#3A3F47"]] as const);
      const Drum = (x: number, c: string) => (
        <g>
          {Box(x - 70, -300, 140, 300, c, { rx: 10 })}
          {rep([-200, -100], (y) => <path d={`M ${x - 70} ${y} L ${x + 70} ${y}`} stroke={INK} strokeWidth={6} />)}
          <ellipse cx={x} cy={-300} rx={70} ry={14} fill={lt(c, 0.2)} {...s} strokeWidth={5} />
          <circle cx={x + 30} cy={-302} r={7} fill={DARK} />
        </g>
      );
      return (
        <g>
          <ellipse cx={30} cy={0} rx={200} ry={12} fill="#2A2420" opacity={0.5} />
          {Drum(-140, cs[0])}{Drum(10, cs[1])}
          {Box(90, -130, 120, 130, cs[2], { rx: 10 })}
          <ellipse cx={210} cy={-65} rx={18} ry={65} fill={lt(cs[2], 0.2)} {...s} strokeWidth={5} />
          {rep([130, 170], (x) => <path d={`M ${x} -130 L ${x} 0`} stroke={INK} strokeWidth={5} />)}
        </g>
      );
    } },
  // ── road / highway ─────────────────────────────────────────────────────────────────────────────────────────────
  "toll-booth": { d: "highway toll booth (trạm thu phí) with the collector's window, a canopy, a red/green lane light and a striped barrier that lifts", r: "blocking",
    g: { w: 1200, h: 780 },
    b: (t, v, night) => {
      const ang = 30 + 30 * Math.sin(t * 0.7), open = ang > 30, c = pick(v, ["#1F5FA8", "#2E8B57", "#C8352E"]);
      return (
        <g>
          {Stripes(-600, -50, 380, 50, YELLOW, INK, 36, 5)}
          {Box(-560, -520, 300, 470, "#E6E9ED", { rx: 8 })}
          <rect x={-520} y={-460} width={220} height={180} rx={6} fill={night ? "#FFE9A8" : GLASS} {...s} strokeWidth={5} />
          <path d="M -500 -440 L -440 -300" stroke="#FFFFFF" strokeWidth={10} opacity={0.5} strokeLinecap="round" />
          {Box(-540, -280, 260, 24, METAL, { rx: 4, sw: 4 })}
          {Box(-600, -620, 380, 100, c, { rx: 10 })}
          {label(-410, -556, "THU PHÍ", 46, WHITE)}
          {Box(-250, -560, 70, 120, DARK, { rx: 10, sw: 5 })}
          {Lamp(-215, -530, 20, "#FF4A3A", !open, night)}{Lamp(-215, -470, 20, "#4AE07A", open, night)}
          {Box(-220, -260, 90, 210, "#F0B429", { rx: 8 })}
          <g transform={`rotate(${-ang} -170 -220)`}>
            {Stripes(-170, -236, 600, 32, WHITE, RED, 50, 5)}
          </g>
          <circle cx={-170} cy={-220} r={14} fill={METAL} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "highway-guardrail": { d: "section of steel W-beam highway guardrail on posts with orange reflectors, grass at its foot (lan can đường cao tốc)", r: "",
    g: { w: 1100, h: 260 },
    b: () => (
      <g>
        {rep(range(5), (i) => Box(-460 + i * 230 - 18, -200, 36, 200, METAL_D, { rx: 4, sw: 5 }))}
        {Shape("M -540 -220 L 540 -220 L 540 -110 L -540 -110 Z", METAL, { hi: "M -520 -206 L 520 -206" })}
        {rep([-190, -140], (y) => <path d={`M -540 ${y} L 540 ${y}`} stroke={METAL_D} strokeWidth={6} />)}
        {rep(range(5), (i) => <g><rect x={-460 + i * 230 - 14} y={-182} width={28} height={36} rx={4} fill={ORANGE} {...s} strokeWidth={3} /><circle cx={-460 + i * 230} cy={-130} r={6} fill={METAL_D} stroke={INK} strokeWidth={2} /></g>)}
        {rep([-500, -260, -30, 200, 430], (x, i) => Tuft(x, 0.8 + (i % 2) * 0.3, LEAF_D))}
      </g>
    ) },
  "sign-gantry": { d: "blue expressway direction-sign gantry over the road: lattice posts and two big signs with arrows and city names (biển chỉ dẫn cao tốc)", r: "blocking",
    g: { w: 1400, h: 1360 },
    b: (_t, v, night) => {
      const [a, b] = pick(v, [["HÀ NỘI", "HẢI PHÒNG"], ["CẦN THƠ", "VŨNG TÀU"], ["ĐÀ NẴNG", "HỘI AN"]] as const);
      return (
        <g>
          {rep([-660, 620], (x) => <g>{Box(x - 20, -40, 80, 40, STONE, { rx: 4, sw: 5 })}{Rod(x, -40, x, -1300, METAL, 14)}{Rod(x + 40, -40, x + 40, -1300, METAL, 14)}
            {rep(range(12), (i) => <path d={`M ${x} ${-80 - i * 100} L ${x + 40} ${-130 - i * 100}`} stroke={INK} strokeWidth={5} />)}</g>)}
          {rep([-1300, -1200], (y) => Rod(-660, y, 660, y, METAL, 14))}
          {rep(range(13), (i) => <path d={`M ${-620 + i * 100} -1300 L ${-570 + i * 100} -1200`} stroke={INK} strokeWidth={5} />)}
          {night && Glow(0, -1000, 500, "#BFE0FF", 0.25)}
          {rep([[-560, a, "M 0 30 L 0 -40 M -26 -14 L 0 -40 L 26 -14"], [40, b, "M -30 0 L 40 0 M 14 -26 L 40 0 L 14 26"]] as const, ([x, name, arrow]) => <g>
            {Box(x, -1180, 520, 340, HWY, { rx: 18 })}
            <rect x={x + 16} y={-1164} width={488} height={308} rx={12} fill="none" stroke={WHITE} strokeWidth={6} />
            {label(x + 260, -1060, name, 72, WHITE)}
            <g transform={`translate(${x + 260} -930) scale(1.6)`}><path d={arrow} fill="none" stroke={WHITE} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" /></g>
            {Box(x + 380, -1000, 110, 54, "#2E8B57", { rx: 6, sw: 4 })}
            {label(x + 435, -960, pick(v, ["CT.01", "CT.04", "QL1"], 2), 26, WHITE, 800)}</g>)}
        </g>
      );
    } },
  "speed-limit-sign": { d: "round red speed-limit road sign on a striped pole, with a small plate below (biển hạn chế tốc độ)", r: "",
    g: { w: 300, h: 740 },
    b: (_t, v) => (
      <g>
        {Rod(0, 0, 0, -560, METAL, 16)}
        {rep(range(4), (i) => <path d={`M -8 ${-60 - i * 60} L 8 ${-80 - i * 60}`} stroke={INK} strokeWidth={4} opacity={0.4} />)}
        <circle cx={0} cy={-600} r={130} fill={RED} {...s} />
        <circle cx={0} cy={-600} r={92} fill={WHITE} {...s} strokeWidth={5} />
        {label(0, -568, pick(v, ["60", "50", "80", "40"]), 96, INK)}
        {Box(-100, -460, 200, 70, WHITE, { rx: 6, sw: 5 })}
        {label(0, -412, pick(v, ["Ô TÔ", "XE MÁY", "6-22H"], 1), 36, INK, 800)}
      </g>
    ) },
  "xe-om-corner": { d: "xe ôm waiting spot on the pavement: a low plastic stool under a big umbrella, a hand-written XE ÔM cardboard sign and the driver's parked motorbike with a helmet (chỗ chờ xe ôm)", r: "seat chair seat_front",
    g: { w: 920, h: 800, seat: 110 },
    b: (t, v) => {
      const uc = pick(v, ["#C8352E", "#2F6FB0", "#2E8B57", "#F0B429"]), mc = pick(v, ["#2F6FB0", "#C8352E", "#2E2E2E"], 1);
      return (
        <g>
          {Moto(230, mc, 0.95)}
          <g transform="translate(110 -200)"><path d="M -40 0 Q -40 -50 0 -52 Q 40 -50 40 0 Z" fill={pick(v, [YELLOW, WHITE, ORANGE], 2)} {...s} strokeWidth={5} /></g>
          {Rod(-140, 0, -140, -700, WHITE, 12)}
          <g transform={`rotate(${sway(t, 1.2)} -140 -700)`}>
            {Shape("M -450 -640 Q -330 -790 -100 -770 Q 140 -740 180 -630 Q 120 -650 60 -640 Q 0 -660 -60 -646 Q -120 -666 -180 -646 Q -240 -664 -300 -644 Q -380 -660 -450 -640 Z", uc, { hi: "M -380 -680 Q -300 -760 -150 -756" })}
            {rep([-300, -180, -60, 60], (x) => <path d={`M -140 -750 L ${x} -650`} stroke={dk(uc, 0.4)} strokeWidth={4} />)}
          </g>
          {Shape("M -70 -110 L 70 -110 L 60 0 L -60 0 Z", pick(v, ["#2F7FD0", "#D23A3A", "#2FA36B"], 3))}
          <ellipse cx={0} cy={-110} rx={74} ry={14} fill={pick(v, ["#2F7FD0", "#D23A3A", "#2FA36B"], 3)} {...s} strokeWidth={5} />
          <circle cx={0} cy={-50} r={18} fill={INK} />
          {Rod(-420, 0, -420, -260, WOOD_D, 8)}
          {Shape("M -455 -380 L -245 -390 L -250 -250 L -450 -240 Z", "#C9A272")}
          {label(-350, -320, "XE ÔM", 44, INK)}
          <path d="M -420 -280 L -280 -286" stroke={INK} strokeWidth={4} opacity={0.6} />
        </g>
      );
    } },
  "rice-basket-bicycle": { d: "old bicycle carrying a big woven basket of rice sacks and greens on the rear rack, a little basket in front (xe đạp chở hàng)", r: "ride seat seat_front",
    g: { w: 720, h: 560, seat: 300 },
    b: (_t, v) => {
      const c = pick(v, ["#2E5E3E", "#2F3640", "#8E1E1E", "#3D6B8F"]);
      return (
        <g>
          {rep([-200, 210], (wx) => <g><circle cx={wx} cy={-108} r={108} fill="none" stroke={INK} strokeWidth={16} /><circle cx={wx} cy={-108} r={108} fill="none" stroke={DARK} strokeWidth={7} />
            {rep(range(6), (i) => { const a = (i / 6) * Math.PI; return <path d={`M ${wx + 100 * Math.cos(a)} ${-108 + 100 * Math.sin(a)} L ${wx - 100 * Math.cos(a)} ${-108 - 100 * Math.sin(a)}`} stroke={METAL_D} strokeWidth={2.5} />; })}
            <circle cx={wx} cy={-108} r={12} fill={METAL_D} stroke={INK} strokeWidth={3} /></g>)}
          <path d="M -200 -108 L -20 -108 L 130 -270 L -80 -270 Z M -20 -108 L -100 -300 M 130 -270 L 210 -108" fill="none" stroke={INK} strokeWidth={20} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M -200 -108 L -20 -108 L 130 -270 L -80 -270 Z M -20 -108 L -100 -300 M 130 -270 L 210 -108" fill="none" stroke={c} strokeWidth={10} strokeLinejoin="round" strokeLinecap="round" />
          <path d="M 130 -270 L 140 -330 L 100 -346" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          {Shape("M -150 -318 L -50 -312 L -60 -292 L -150 -298 Z", DARK)}
          <path d="M -80 -270 L -220 -250 L -200 -108" fill="none" stroke={INK} strokeWidth={8} />
          {Shape("M -350 -300 L -110 -300 L -130 -60 L -330 -60 Z", BAMBOO_BASKET)}
          {Weave(-340, -296, 220, 230, 34)}
          {rep([[-300, -330, CREAM], [-200, -340, "#E9DCB2"]] as const, ([x, y, col]) => Box(x, y, 90, 70, col, { rx: 16, sw: 5 }))}
          {rep([-320, -260, -150], (x, i) => <ellipse cx={x} cy={-322 - (i % 2) * 20} rx={34} ry={20} fill={i % 2 ? "#5FA34A" : "#8CC46A"} {...s} strokeWidth={4} />)}
          <path d="M -350 -300 L -110 -300" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          {Shape("M 150 -320 L 240 -320 L 230 -260 L 160 -260 Z", BAMBOO_BASKET)}
          {rep([170, 200, 225], (x, i) => <circle cx={x} cy={-330 - (i % 2) * 8} r={14} fill={pick(i + (v ?? 0), ["#F07A8C", YELLOW, WHITE, ORANGE])} {...s} strokeWidth={3} />)}
        </g>
      );
    } },
  "delivery-van": { d: "small white delivery van with its side door slid open on parcels, a coloured courier stripe (xe tải giao hàng)", r: "blocking",
    g: { w: 1160, h: 640 },
    b: (_t, v, night) => {
      const c = pick(v, ["#E8893A", "#C8352E", "#2E8B57", "#2F6FB0"]);
      return (
        <g>
          {Shape("M -570 -100 L -570 -600 Q -570 -620 -550 -620 L 260 -620 Q 330 -620 360 -560 L 450 -380 L 540 -350 Q 575 -340 575 -300 L 575 -110 Q 575 -90 555 -90 L -550 -90 Q -570 -90 -570 -100 Z", WHITE, { hi: "M -550 -120 L -550 -596 L 250 -600" })}
          <rect x={-570} y={-330} width={1100} height={50} fill={c} />
          <path d="M -570 -330 L 530 -330 M -570 -280 L 540 -280" stroke={INK} strokeWidth={4} />
          <path d="M 280 -600 Q 320 -600 340 -560 L 420 -400 L 280 -400 Z" fill={GLASS} {...s} strokeWidth={5} />
          <path d="M 300 -580 L 320 -440" stroke="#FFFFFF" strokeWidth={10} opacity={0.5} strokeLinecap="round" />
          <rect x={-240} y={-560} width={380} height={460} fill="#2A2E35" {...s} strokeWidth={6} />
          {rep([[-220, -220, 160, 120], [-50, -200, 170, 100], [-200, -340, 130, 110], [-40, -310, 120, 100], [-140, -440, 120, 90]] as const, ([x, y, w, h], i) => Box(x, y, w, h, i % 2 ? "#C9A272" : "#B88E5E", { rx: 4, sw: 4 }))}
          {Box(130, -570, 60, 480, WHITE, { rx: 4, sw: 6 })}
          {label(-400, -440, pick(v, ["GIAO HÀNG", "EXPRESS", "CHUYỂN PHÁT"], 1), 44, c)}
          {night && Glow(565, -250, 110, "#FFF2B0", 1)}
          <rect x={540} y={-280} width={34} height={40} rx={8} fill={night ? "#FFF6C8" : "#FFE9A8"} {...s} strokeWidth={4} />
          <rect x={-570} y={-280} width={24} height={60} rx={6} fill={RED} {...s} strokeWidth={4} />
          {TyreS(-380, -86, 84)}{TyreS(380, -86, 84)}
          <path d="M 250 -390 L 290 -390" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        </g>
      );
    } },
  "taxi-rank-sign": { d: "taxi stand sign on a pole: lit TAXI box with a checker strip and the plate ĐIỂM ĐÓN TAXI (điểm đón taxi)", r: "",
    g: { w: 300, h: 840 },
    b: (_t, _v, night) => (
      <g>
        {Box(-50, -30, 100, 30, STONE, { rx: 4, sw: 5 })}
        {Rod(0, -30, 0, -680, METAL_D, 16)}
        {night && Glow(0, -750, 260, "#FFE07A", 0.9)}
        {Box(-140, -830, 280, 150, night ? "#FFE680" : YELLOW, { rx: 14 })}
        {label(0, -740, "TAXI", 78, INK)}
        <g>{rep(range(14), (i) => <rect x={-140 + i * 20} y={-706 + (i % 2) * 10} width={20} height={10} fill={INK} />)}</g>
        {Box(-120, -620, 240, 110, HWY, { rx: 8, sw: 5 })}
        {label(0, -578, "ĐIỂM ĐÓN", 32, WHITE, 800)}
        {label(0, -536, "TAXI", 32, WHITE, 800)}
      </g>
    ) },
  "parking-entrance": { d: "entrance to an underground car park: concrete portal, blue P sign, a yellow-black height bar and the ramp going down into the lit dark (lối vào hầm gửi xe)", r: "blocking",
    g: { w: 1360, h: 920 },
    b: (_t, v, night) => (
      <g>
        {Box(-680, -800, 1360, 800, "#BFC3C6", { rx: 4 })}
        {rep(range(6), (i) => <path d={`M -670 ${-130 - i * 120} L -560 ${-130 - i * 120} M 560 ${-130 - i * 120} L 670 ${-130 - i * 120}`} stroke="#A2A7AB" strokeWidth={5} />)}
        <path d="M -520 0 L -520 -620 L 520 -620 L 520 0 Z" fill="#23262B" {...s} />
        <path d="M -520 0 L -200 -330 L 200 -330 L 520 0" fill="#3A3F47" stroke={INK} strokeWidth={5} />
        {rep(range(4), (i) => <path d={`M ${-440 + i * 40} ${-80 - i * 70} L ${440 - i * 40} ${-80 - i * 70}`} stroke={YELLOW} strokeWidth={5} opacity={0.5} />)}
        <path d="M -200 -330 L -200 -470 L 200 -470 L 200 -330" fill="none" stroke="#4A5058" strokeWidth={5} />
        {rep([-120, 0, 120], (x) => <g>{Glow(x, -470, 70, "#FFE9A8", night ? 1 : 0.5)}<rect x={x - 30} y={-478} width={60} height={14} rx={6} fill="#FFF6C8" stroke={INK} strokeWidth={3} /></g>)}
        {rep([-480, 480], (x) => <path d={`M ${x} -620 L ${x} -560`} stroke={INK} strokeWidth={6} />)}
        {Stripes(-480, -570, 960, 40, YELLOW, INK, 40, 5)}
        {Box(-90, -540, 180, 50, YELLOW, { rx: 6, sw: 4 })}
        {label(0, -503, pick(v, ["2.2 M", "2.1 M"]), 34, INK)}
        {Box(-640, -900, 200, 200, HWY, { rx: 20 })}
        {label(-540, -740, "P", 150, WHITE)}
        {Box(-400, -880, 760, 120, "#2E3A4A", { rx: 10 })}
        {label(-20, -800, pick(v, ["HẦM GỬI XE", "BÃI ĐỖ XE", "PARKING B1"], 1), 64, night ? "#FFF6C8" : WHITE)}
        {Glint(-600, -860, 0.7)}
      </g>
    ) },
};

