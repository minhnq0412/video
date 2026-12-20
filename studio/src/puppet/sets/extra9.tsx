/** Ninth batch (2026-12-10): city, work, shop, school, hospital, sport and transport pieces (bank counter, metro seats,
 *  check-in desk, checkout, dentist chair, auditorium seats, gym, construction, arcade, karaoke…) drawn with mat.tsx. */
import React from "react";
import { C, CREAM, DARK, GOLD, INK, L, LEAF, LEAF_D, METAL, METAL_D, type PropDef, RED, Steam, WHITE, YELLOW, range, rep, s, thin } from "./kit";
import { Box, Glint, Glow, Rivet, Rod, Shape, Stitch, dk, lt, pick } from "./mat";

const STEEL = "#B9C2CB", GLASS = "#BFE3F0", ORANGE = "#E8893A";
const BRAND = ["#C8352E", "#2E7D6B", "#3D6B8F", "#D9A93B", "#7A4E8C", "#E8893A"] as const;
const WOODS = ["#8A5A32", "#A97B4A", "#6E4A30", "#C9A06A"] as const;

/** a counter front + top the cast stands behind */
const CounterFront = (w: number, h: number, body: string, top: string, grain?: "h" | "v") => (
  <g>{Box(-w / 2, -h, w, h, body, { grain })}{Box(-w / 2 - 16, -h - 24, w + 32, 28, top, { rx: 6 })}</g>
);
/** an upholstered seat seen from the front: back, cushion, legs */
const SeatRow = (xs: readonly number[], c: string, frame: string, seatY = 150, backTop = 400) => (
  <g>{rep(xs, (x) => <g>{Box(x - 70, -backTop, 140, backTop - seatY, c, { rx: 22 })}{Box(x - 80, -seatY - 20, 160, 44, lt(c, 0.1), { rx: 16, sw: 6 })}</g>)}
    {Rod(xs[0]! - 90, -seatY + 24, xs[xs.length - 1]! + 90, -seatY + 24, frame, 14)}{rep([xs[0]! - 70, xs[xs.length - 1]! + 70], (x) => Rod(x, -seatY + 24, x, 0, frame, 14))}</g>
);

export const EXTRA9: Record<string, PropDef> = {
  "bank-counter": { d: "bank teller counter with a glass screen, a number display and a pen on a chain (stand behind it)", r: "counter seat table_set blocking",
    g: { w: 760, h: 620, seat: 150, front: true },
    b: (t, v) => {
      const c = pick(v, BRAND);
      return (
        <g>
          {Box(-360, -620, 720, 60, c, { rx: 6 })}<text x={0} y={-578} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={38} fill={WHITE}>BANK</text>
          {Box(180, -540, 150, 70, DARK, { rx: 8, sw: 5 })}<text x={255} y={-490} textAnchor="middle" fontFamily="Helvetica" fontWeight={700} fontSize={44} fill="#FF5A3A">{String(100 + Math.floor(t / 4) % 50).padStart(3, "0")}</text>
          <rect x={-340} y={-460} width={680} height={200} fill={GLASS} opacity={0.35} /><rect x={-340} y={-460} width={680} height={200} fill="none" {...s} strokeWidth={5} />{Glint(-280, -420, 1)}
        </g>
      );
    },
    f: (_t, v) => <g>{CounterFront(720, 250, pick(v, ["#E9E1D0", "#C9B49A", "#3A4A5A"]), pick(v, ["#5A5F66", "#8A6A4A"], 1))}<rect x={-80} y={-284} width={160} height={14} rx={4} fill={DARK} /><path d="M -60 -200 L 60 -200" stroke={GOLD} strokeWidth={6} /></g> },
  "parcel-lockers": { d: "bank of parcel lockers with a touch screen (apartment lobby, post office)", r: "bg_furniture",
    g: { w: 560, h: 760 },
    b: (_t, v) => {
      const c = pick(v, BRAND);
      return (
        <g>
          {Box(-270, -760, 540, 760, STEEL, { flat: true })}
          {rep(range(3), (col) => rep(range(5), (row) => { if (col === 1 && (row === 1 || row === 2)) return null; const x = -260 + col * 176, y = -740 + row * 146; return <g>{Box(x, y, 168, 138, lt(c, 0.25), { rx: 4, sw: 4 })}<circle cx={x + 140} cy={y + 70} r={6} fill={DARK} /></g>; }))}
          {Box(-80, -590, 160, 280, DARK, { rx: 8 })}<rect x={-66} y={-576} width={132} height={150} rx={4} fill="#7FC8F0" />{rep(range(6), (i) => <rect x={-56 + (i % 3) * 40} y={-410 + Math.floor(i / 3) * 40} width={30} height={30} rx={4} fill={STEEL} />)}
          <rect x={-270} y={-760} width={540} height={760} fill="none" {...s} />
        </g>
      );
    } },
  "ticket-booth": { d: "ticket booth / box office with a little window and a striped roof (cinema, fair, station)", r: "counter blocking",
    g: { w: 560, h: 820, front: true },
    b: (_t, v) => {
      const c = pick(v, BRAND);
      return (
        <g>
          {Box(-240, -680, 480, 680, lt(c, 0.6), { flat: true })}
          {Shape("M -280 -680 L 280 -680 L 240 -800 L -240 -800 Z", c)}{rep(range(5), (i) => <path d={`M ${-240 + i * 120} -800 L ${-280 + i * 140} -680`} stroke={WHITE} strokeWidth={22} opacity={0.8} />)}<path d="M -280 -680 L 280 -680 L 240 -800 L -240 -800 Z" fill="none" {...s} />
          {Box(-120, -740, 240, 50, CREAM, { rx: 6, sw: 5 })}<text x={0} y={-704} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={34} fill={c}>TICKETS</text>
          <rect x={-180} y={-560} width={360} height={240} rx={10} fill={GLASS} opacity={0.4} /><rect x={-180} y={-560} width={360} height={240} rx={10} fill="none" {...s} strokeWidth={6} />
        </g>
      );
    },
    f: (_t, v) => { const c = pick(v, BRAND); return <g>{Box(-260, -300, 520, 300, c)}<rect x={-60} y={-300} width={120} height={20} rx={4} fill={DARK} />{rep([-140, 140], (x) => <circle cx={x} cy={-160} r={40} fill={lt(c, 0.4)} {...s} strokeWidth={5} />)}{Box(-280, -320, 560, 26, dk(c, 0.2), { rx: 4 })}</g>; } },
  turnstile: { d: "metro / station ticket turnstile gates with glass flaps and a card reader", r: "blocking",
    g: { w: 640, h: 360 },
    b: (_t, v) => {
      const c = pick(v, [STEEL, "#5A5F66"]);
      return (
        <g>
          {rep([-240, 0, 240], (x) => <g>{Box(x - 50, -300, 100, 300, c, { rx: 10 })}<rect x={x - 34} y={-280} width={68} height={40} rx={6} fill={DARK} /><circle cx={x} cy={-260} r={10} fill={x === 0 ? "#7CFF5A" : "#FF5A5A"} />{Box(x - 30, -220, 60, 30, "#2F3640", { rx: 4, sw: 4 })}</g>)}
          {rep([-120, 120], (x) => <g><path d={`M ${x - 70} -220 L ${x + 70} -220 L ${x + 70} -120 L ${x - 70} -120 Z`} fill={GLASS} opacity={0.5} /><path d={`M ${x - 70} -220 L ${x + 70} -220 L ${x + 70} -120 L ${x - 70} -120 Z`} fill="none" {...s} strokeWidth={4} /></g>)}
        </g>
      );
    } },
  escalator: { d: "escalator going up with steel steps and black handrails (mall, metro)", r: "bg_furniture blocking",
    g: { w: 900, h: 760 },
    b: (t) => (
      <g>
        {Shape("M -450 0 L -250 0 L 250 -560 L 450 -560 L 450 -620 L 230 -620 L -270 -60 L -450 -60 Z", STEEL, { hi: "M -440 -50 L -270 -50 L 230 -610" })}
        {rep(range(10), (i) => { const k = ((i + (t * 1.2) % 1) / 10); const x = -250 + k * 500, y = -k * 560; return <path d={`M ${x - 30} ${y - 20} L ${x + 20} ${y - 20} L ${x + 20} ${y - 70}`} fill="none" stroke={dk(STEEL, 0.4)} strokeWidth={6} />; })}
        <path d="M -450 -200 L -260 -200 L 240 -760 L 450 -760" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" strokeLinejoin="round" /><path d="M -450 -200 L -260 -200 L 240 -760 L 450 -760" fill="none" stroke="#2F3640" strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M -450 -60 L -270 -60 L 230 -620 L 450 -620 L 450 -740 L 240 -740 L -260 -190 L -450 -190 Z" fill={GLASS} opacity={0.35} />
        <path d="M -450 -60 L -270 -60 L 230 -620 L 450 -620 L 450 -740 L 240 -740 L -260 -190 L -450 -190 Z" fill="none" {...s} strokeWidth={4} />
      </g>
    ) },
  "metro-seats": { d: "row of metro / train bench seats with grab poles and a hanging strap", r: "seat chair seat_front",
    g: { w: 720, h: 620, seat: 150 },
    b: (_t, v) => {
      const c = pick(v, ["#3D6B8F", "#C8352E", "#2E7D6B", "#7A4E8C"]);
      return (
        <g>
          {SeatRow([-230, 0, 230], c, METAL_D, 150, 380)}
          {rep([-360, 360], (x) => Rod(x, 0, x, -620, STEEL, 14))}{Rod(-360, -600, 360, -600, STEEL, 12)}
          {rep([-120, 120], (x) => <g>{Rod(x, -600, x, -500, DARK, 6)}<path d={`M ${x - 22} -500 L ${x + 22} -500 L ${x} -460 Z`} fill="none" stroke={INK} strokeWidth={10} strokeLinejoin="round" /></g>)}
        </g>
      );
    } },
  "airplane-seats": { d: "airplane seat row with a window, tray tables and overhead bin", r: "seat chair seat_front",
    g: { w: 720, h: 720, seat: 160 },
    b: (_t, v) => {
      const c = pick(v, ["#2C3E5A", "#5A5F66", "#7A2A2A", "#2E7D6B"]);
      return (
        <g>
          {Box(-360, -720, 720, 100, "#E9E1D0", { rx: 20 })}<path d="M -340 -640 L 340 -640" stroke={dk("#E9E1D0", 0.3)} strokeWidth={5} />
          <ellipse cx={-300} cy={-460} rx={46} ry={70} fill="#E9E1D0" {...s} strokeWidth={6} /><ellipse cx={-300} cy={-460} rx={30} ry={52} fill="#9BD0F0" />
          {SeatRow([-140, 60, 260], c, DARK, 160, 470)}
          {rep([-140, 60, 260], (x) => <g><rect x={x - 70} y={-470} width={140} height={60} rx={14} fill={WHITE} {...s} strokeWidth={5} /></g>)}
        </g>
      );
    } },
  "check-in-desk": { d: "airport check-in counter with a luggage scale belt and a flight screen (stand behind it)", r: "counter seat table_set blocking",
    g: { w: 820, h: 640, seat: 150, front: true },
    b: (_t, v) => (
      <g>
        {Box(-200, -640, 400, 130, DARK, { rx: 10 })}<text x={0} y={-590} textAnchor="middle" fontFamily="Helvetica" fontWeight={700} fontSize={34} fill={YELLOW}>{pick(v, ["VN 216", "JL 751", "KE 480", "UA 892"])}</text><text x={0} y={-540} textAnchor="middle" fontFamily="Helvetica" fontWeight={700} fontSize={28} fill={WHITE}>CHECK-IN</text>
        {Box(160, -330, 120, 90, "#2F3640", { rx: 6, sw: 5 })}<rect x={172} y={-320} width={96} height={64} fill="#7FC8F0" />
      </g>
    ),
    f: (_t, v) => (
      <g>
        {CounterFront(560, 250, pick(v, ["#E9E1D0", "#3A4A5A"]), "#5A5F66")}
        {Box(300, -100, 140, 100, DARK, { rx: 6 })}<rect x={300} y={-100} width={140} height={14} fill={STEEL} />{rep([330, 370, 410], (x) => <circle cx={x} cy={-60} r={10} fill={METAL_D} />)}
        <path d="M -200 -150 L 200 -150" stroke={pick(v, BRAND, 1)} strokeWidth={14} />
      </g>
    ) },
  "luggage-carousel": { d: "airport baggage carousel belt with suitcases going round", r: "blocking",
    g: { w: 900, h: 340 },
    b: (t) => {
      const off = (t * 60) % 220;
      return (
        <g>
          {Box(-450, -140, 900, 140, "#5A5F66", { rx: 20 })}
          <rect x={-430} y={-170} width={860} height={40} rx={16} fill={DARK} {...s} strokeWidth={6} />
          {rep(range(5), (i) => { const x = -400 + ((i * 220 + off) % 1000) - 50; if (x > 360) return null; const c = ["#C8352E", "#3D6B8F", YELLOW, "#2E7D6B", "#7A4E8C"][i]!; return <g>{Box(x, -310, 110 + (i % 2) * 30, 150, c, { rx: 16 })}<path d={`M ${x + 30} -310 L ${x + 30} -336 L ${x + 80} -336 L ${x + 80} -310`} fill="none" stroke={INK} strokeWidth={8} /></g>; })}
        </g>
      );
    } },
  "security-scanner": { d: "airport security walk-through metal detector arch with a tray belt", r: "blocking",
    g: { w: 720, h: 820 },
    b: (t) => (
      <g>
        {Box(-240, -800, 60, 800, "#C9C3B6", { rx: 8 })}{Box(40, -800, 60, 800, "#C9C3B6", { rx: 8 })}{Box(-250, -820, 360, 70, "#C9C3B6", { rx: 10 })}
        {rep([-210, 70], (x) => <circle cx={x} cy={-700} r={12} fill={Math.sin(t * 3) > 0.6 ? "#FF5A5A" : "#7CFF5A"} />)}
        {Box(160, -260, 200, 140, "#5A5F66", { rx: 10 })}<rect x={160} y={-200} width={200} height={70} fill={DARK} />{Box(130, -130, 260, 30, DARK, { rx: 4 })}
        {Box(180, -300, 140, 44, "#9AA0A6", { rx: 6, sw: 5 })}
      </g>
    ) },
  "luggage-trolley": { d: "hotel brass luggage trolley piled with suitcases", r: "beside",
    g: { w: 440, h: 620 },
    b: (_t, v) => (
      <g>
        {rep([-1, 1], (k) => Rod(k * 180, -600, k * 180, -60, GOLD, 14))}<path d="M -180 -600 Q 0 -700 180 -600" fill="none" stroke={INK} strokeWidth={26} /><path d="M -180 -600 Q 0 -700 180 -600" fill="none" stroke={GOLD} strokeWidth={14} />
        {Box(-200, -80, 400, 30, "#8E2B22", { rx: 6 })}{rep([-160, 160], (x) => C(x, -30, 30, DARK, 5))}
        {Box(-160, -300, 200, 220, pick(v, BRAND), { rx: 18 })}{Box(30, -260, 140, 180, pick(v, BRAND, 2), { rx: 16 })}{Box(-130, -400, 180, 100, pick(v, ["#5A3A22", "#2F3640"], 3), { rx: 14 })}
        {rep([-60, 100], (x) => <path d={`M ${x - 20} -300 Q ${x} -320 ${x + 20} -300`} fill="none" stroke={INK} strokeWidth={8} />)}
      </g>
    ) },
  "supermarket-checkout": { d: "supermarket checkout lane with a conveyor belt, scanner, register and groceries (cashier stands behind)", r: "counter seat table_set blocking",
    g: { w: 820, h: 460, seat: 150, front: true },
    b: () => (
      <g>
        {Box(160, -460, 140, 100, DARK, { rx: 8 })}<rect x={174} y={-448} width={112} height={60} fill="#7FC8F0" />{Rod(230, -360, 230, -280, DARK, 18)}
        {rep([[-300, RED], [-220, YELLOW], [-140, LEAF]] as const, ([x, c]) => Box(x, -330, 60, 60, c, { rx: 8, sw: 5 }))}
        <path d="M -60 -320 L -10 -320 L -20 -276 L -50 -276 Z" fill={ORANGE} {...s} strokeWidth={4} />
      </g>
    ),
    f: (t, v) => (
      <g>
        {Box(-400, -270, 800, 270, pick(v, ["#E9E1D0", "#3A4A5A", "#C9B49A"]))}
        <rect x={-400} y={-286} width={560} height={26} rx={10} fill={DARK} {...s} strokeWidth={5} />{rep(range(8), (i) => <path d={`M ${-390 + ((i * 70 + t * 40) % 560)} -284 l 0 22`} stroke="#5A5F66" strokeWidth={4} />)}
        {Box(180, -300, 220, 36, "#5A5F66", { rx: 4 })}<rect x={260} y={-296} width={60} height={20} fill={RED} opacity={0.7} />
        {Box(-380, -200, 160, 60, pick(v, BRAND, 1), { rx: 6, sw: 5 })}<text x={-300} y={-158} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={34} fill={WHITE}>3</text>
      </g>
    ) },
  "produce-stand": { d: "supermarket produce display: tilted crates of apples, oranges, greens and bananas with price tags", r: "counter blocking",
    g: { w: 760, h: 460 },
    b: () => {
      const fruit: [number, string][] = [[-270, RED], [-90, ORANGE], [90, LEAF], [270, YELLOW]];
      return (
        <g>
          {Box(-370, -220, 740, 220, "#C9A06A", { grain: "h" })}
          {rep(fruit, ([x, c], j) => <g>{Shape(`M ${x - 86} -220 L ${x + 86} -220 L ${x + 80} -360 L ${x - 80} -360 Z`, dk("#C9A06A", 0.1))}
            {j === 3 ? rep(range(3), (i) => <path d={`M ${x - 60 + i * 40} -340 Q ${x - 30 + i * 40} -230 ${x + 40 + i * 30} -300`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />) : null}
            {j === 3 ? rep(range(3), (i) => <path d={`M ${x - 60 + i * 40} -340 Q ${x - 30 + i * 40} -230 ${x + 40 + i * 30} -300`} fill="none" stroke={c} strokeWidth={20} strokeLinecap="round" />)
              : rep(range(7), (i) => C(x - 60 + (i % 4) * 40 + (Math.floor(i / 4) * 20), -250 - Math.floor(i / 4) * 40 - (i % 2) * 8, 22, c, 4))}
            {Box(x - 40, -200, 80, 40, WHITE, { rx: 4, sw: 4 })}<text x={x} y={-170} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={24} fill={RED}>{["2.99", "1.49", "0.99", "1.29"][j]}</text></g>)}
        </g>
      );
    } },
  "freezer-chest": { d: "shop chest freezer with a glass lid full of ice creams", r: "counter beside",
    g: { w: 560, h: 340, front: true },
    b: () => <g />,
    f: (_t, v) => (
      <g>
        {Box(-260, -260, 520, 260, WHITE, { rx: 14 })}<rect x={-240} y={-140} width={480} height={50} rx={6} fill={pick(v, BRAND)} />
        <text x={0} y={-102} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={34} fill={WHITE}>ICE CREAM</text>
        {rep(range(6), (i) => <rect x={-220 + i * 76} y={-300} width={60} height={40} rx={8} fill={["#F07A8C", "#FFE28A", "#9BD08A", "#BFA0E0", "#F4F1EA", "#8A5A32"][i]} {...s} strokeWidth={4} />)}
        <path d="M -250 -270 L 250 -270 L 240 -310 L -240 -310 Z" fill={GLASS} opacity={0.45} /><path d="M -250 -270 L 250 -270 L 240 -310 L -240 -310 Z" fill="none" {...s} strokeWidth={5} />
      </g>
    ) },
  "bakery-counter": { d: "bakery glass counter with cakes, croissants and baguettes in baskets (stand behind it)", r: "counter seat table_set blocking",
    g: { w: 760, h: 520, seat: 150, front: true },
    b: () => (
      <g>
        {rep([-280, -220, -160], (x) => <g><path d={`M ${x} -320 L ${x + 30} -520`} stroke={INK} strokeWidth={36} strokeLinecap="round" /><path d={`M ${x} -320 L ${x + 30} -520`} stroke="#D8A050" strokeWidth={24} strokeLinecap="round" /></g>)}
        {Shape("M -320 -320 L -120 -320 L -130 -380 L -310 -380 Z", "#C9A06A")}
      </g>
    ),
    f: (_t, v) => (
      <g>
        {Box(-370, -150, 740, 150, pick(v, ["#E9E1D0", "#8A6A4A", "#F4E3D0"]))}
        {Box(-370, -340, 740, 190, lt(GLASS, 0.3), { flat: true })}
        {rep([-260, -60, 140], (x, i) => i === 1 ? <g>{Box(x - 60, -280, 120, 90, "#F07A8C", { rx: 10, sw: 5 })}<rect x={x - 60} y={-280} width={120} height={20} fill={WHITE} />{C(x, -294, 12, RED, 3)}</g>
          : rep(range(3), (j) => <path d={`M ${x - 60 + j * 46} -200 q 22 -40 44 0 Z`} fill="#D8A050" {...s} strokeWidth={4} />))}
        {Box(250, -270, 90, 80, "#8A5A32", { rx: 10, sw: 5 })}
        <rect x={-370} y={-340} width={740} height={190} fill="none" {...s} />{Glint(-330, -310, 1)}
        {Box(-386, -360, 772, 24, pick(v, ["#5A3A22", "#C9B49A"], 1), { rx: 6 })}
      </g>
    ) },
  "bubble-tea-stall": { d: "bubble-tea kiosk counter with a menu board, cups with tapioca pearls and a sealing machine", r: "counter seat table_set blocking",
    g: { w: 720, h: 720, seat: 150, front: true },
    b: (_t, v) => {
      const c = pick(v, ["#F07A8C", "#8C6E9A", "#2E7D6B", ORANGE]);
      return (
        <g>
          {Box(-300, -720, 600, 220, c, { rx: 12 })}<text x={0} y={-640} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={54} fill={WHITE}>BUBBLE TEA</text>
          {rep(range(3), (i) => <g><circle cx={-200 + i * 200} cy={-560} r={26} fill={lt(c, 0.6)} /><path d={`M ${-170 + i * 200} -566 L ${-100 + i * 200} -566`} stroke={WHITE} strokeWidth={6} /></g>)}
          {Box(160, -400, 110, 130, "#E9E1D0", { rx: 10, sw: 5 })}<rect x={176} y={-370} width={78} height={40} fill={DARK} />
        </g>
      );
    },
    f: (_t, v) => {
      const c = pick(v, ["#F07A8C", "#8C6E9A", "#2E7D6B", ORANGE]);
      return (
        <g>
          {CounterFront(680, 250, WHITE, lt(c, 0.2))}
          {rep([-300, -230, -160], (x, i) => <g><path d={`M ${x - 30} -360 L ${x + 30} -360 L ${x + 24} -280 L ${x - 24} -280 Z`} fill={["#E6C8A0", "#F7C8D8", "#C8E6B0"][i]} {...s} strokeWidth={4} />{rep(range(4), (j) => <circle cx={x - 14 + j * 9} cy={-292} r={6} fill="#3A2A22" />)}{Rod(x + 8, -360, x + 16, -400, pick(i, [RED, "#3D6B8F", YELLOW]), 8)}</g>)}
          <circle cx={0} cy={-130} r={60} fill={c} {...s} strokeWidth={5} /><path d="M -20 -150 L 20 -150 L 16 -100 L -16 -100 Z" fill={WHITE} />
        </g>
      );
    } },
  "banh-mi-cart": { d: "Vietnamese bánh mì street cart with a glass case of baguettes and fillings (vendor stands behind)", r: "counter seat table_set blocking",
    g: { w: 680, h: 640, seat: 150, front: true },
    b: () => (
      <g>
        {Box(-260, -560, 520, 230, lt(GLASS, 0.3), { flat: true })}
        {rep(range(5), (i) => <g><path d={`M ${-220 + i * 90} -380 L ${-160 + i * 90} -520`} stroke={INK} strokeWidth={34} strokeLinecap="round" /><path d={`M ${-220 + i * 90} -380 L ${-160 + i * 90} -520`} stroke="#E0A85A" strokeWidth={22} strokeLinecap="round" /></g>)}
        <rect x={-260} y={-560} width={520} height={230} fill="none" {...s} />{Box(-280, -600, 560, 44, RED, { rx: 6 })}<text x={0} y={-566} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={34} fill={YELLOW}>BÁNH MÌ</text>
      </g>
    ),
    f: (_t, v) => (
      <g>
        {Box(-290, -320, 580, 220, pick(v, ["#3D6B8F", "#2E7D6B", "#C8352E"]), { grain: "h" })}
        {rep([-180, -60, 60, 180], (x, i) => <g>{Box(x - 50, -360, 100, 40, STEEL, { rx: 6, sw: 4 })}<ellipse cx={x} cy={-360} rx={40} ry={10} fill={["#E8893A", LEAF, "#C8352E", "#F4E3B0"][i]} /></g>)}
        {rep([-200, 200], (x) => <g><circle cx={x} cy={-60} r={56} fill={DARK} {...s} /><circle cx={x} cy={-60} r={18} fill={STEEL} {...s} strokeWidth={4} /></g>)}
        {Rod(-290, -100, 290, -100, METAL_D, 14)}
      </g>
    ) },
  "hairdresser-station": { d: "hair salon station: big mirror with bulbs, a pump barber chair and scissors, sprays, a hair dryer", r: "seat chair",
    g: { w: 620, h: 820, seat: 210 },
    b: (_t, v) => {
      const c = pick(v, ["#2F3640", "#C8352E", "#E9E1D0"]);
      return (
        <g>
          {Box(-220, -820, 440, 420, GOLD, { rx: 20 })}<rect x={-190} y={-790} width={380} height={360} rx={12} fill={GLASS} />{Glint(-150, -740, 1.3)}
          {rep(range(5), (i) => <circle cx={-160 + i * 80} cy={-806} r={12} fill="#FFF1C8" {...s} strokeWidth={3} />)}
          {Box(-260, -400, 520, 30, "#E9E1D0", { rx: 6 })}{rep([-200, -150, 160], (x, i) => Box(x - 16, -470, 32, 70, pick((v ?? 0) + i, [RED, "#3D6B8F", "#F07A8C", WHITE], 1), { rx: 8, sw: 4 }))}
          {Shape("M 30 -430 L 120 -430 Q 140 -460 110 -470 L 40 -470 Z", DARK)}
          {Shape("M -110 -560 Q 0 -600 110 -560 L 100 -240 L -100 -240 Z", c, { hi: "M -94 -540 Q 0 -570 94 -540" })}
          {Box(-140, -250, 280, 50, lt(c, 0.06), { rx: 16 })}{rep([-1, 1], (k) => Box(k * 150 - 20, -340, 40, 110, dk(c, 0.1), { rx: 10, sw: 5 }))}
          {Rod(0, -200, 0, -60, STEEL, 30)}<ellipse cx={0} cy={-30} rx={130} ry={30} fill={STEEL} {...s} />
        </g>
      );
    } },
  "massage-bed": { d: "spa massage table with a face hole, towels and oils (lie on it)", r: "seat pillow_left",
    g: { w: 760, h: 300, seat: 200 },
    b: (_t, v) => (
      <g>
        {rep([-280, 280], (x) => <g>{Rod(x - 60, -180, x + 60, 0, "#C9A06A", 14)}{Rod(x + 60, -180, x - 60, 0, "#C9A06A", 14)}</g>)}
        {Box(-360, -210, 720, 50, pick(v, ["#E9E1D0", "#8A6A4A", "#5A5F66"]), { rx: 20 })}
        {Shape("M -330 -212 L 330 -212 L 340 -230 L -340 -230 Z", WHITE)}{Shape("M 120 -230 L 340 -230 L 350 -180 L 120 -180 Z", pick(v, ["#9BC08A", "#F07A8C", "#BFE3F0"], 1))}
        {rep([400, 450], (x, i) => Shape(`M ${x - 16} 0 L ${x - 16} -80 L ${x - 6} -100 L ${x + 6} -100 L ${x + 16} -80 L ${x + 16} 0 Z`, i ? "#D9B45A" : "#9BC08A"))}
      </g>
    ) },
  "dentist-chair": { d: "dentist chair reclined under a big lamp with a tray of tools and a spit basin", r: "seat chair seat_front",
    g: { w: 740, h: 760, seat: 220 },
    b: (_t, v) => {
      const c = pick(v, ["#5FA3D9", "#2E7D6B", "#E9E1D0", "#F07A8C"]);
      return (
        <g>
          {Rod(-280, -20, -280, -720, STEEL, 16)}{Rod(-280, -720, 0, -660, STEEL, 12)}<ellipse cx={20} cy={-640} rx={70} ry={36} fill={WHITE} {...s} />{Glow(20, -610, 90, "#FFF6CC", 0.5)}
          {Shape("M -150 -230 L -180 -600 Q -180 -640 -130 -640 L -60 -640 Q -20 -640 -20 -600 L 0 -230 Z", c, { hi: "M -160 -260 L -164 -600" })}
          {Box(-120, -700, 80, 50, lt(c, 0.2), { rx: 20, sw: 5 })}
          {Box(-170, -250, 330, 50, c, { rx: 18 })}
          {Shape("M 150 -246 L 330 -120 Q 344 -100 320 -92 L 140 -204 Z", c)}
          {Rod(0, -200, 0, -60, STEEL, 40)}<ellipse cx={0} cy={-30} rx={160} ry={30} fill={STEEL} {...s} />
          {Rod(200, -420, 200, -300, STEEL, 10)}{Box(140, -450, 160, 30, STEEL, { rx: 6, sw: 5 })}{rep([170, 200, 230, 260], (x) => <path d={`M ${x} -450 L ${x} -500`} stroke={METAL_D} strokeWidth={6} strokeLinecap="round" />)}
        </g>
      );
    } },
  "baby-incubator": { d: "hospital baby incubator: clear plastic hood on a cart with a monitor", r: "beside",
    g: { w: 520, h: 520 },
    b: (t) => (
      <g>
        {Rod(-200, -260, -200, -40, STEEL, 14)}{Rod(200, -260, 200, -40, STEEL, 14)}{rep([-220, 220], (x) => C(x, -24, 22, DARK, 5))}
        {Box(-240, -300, 480, 60, WHITE, { rx: 10 })}
        <path d="M -230 -300 L -230 -460 Q -230 -500 -190 -500 L 190 -500 Q 230 -500 230 -460 L 230 -300 Z" fill={GLASS} opacity={0.45} /><path d="M -230 -300 L -230 -460 Q -230 -500 -190 -500 L 190 -500 Q 230 -500 230 -460 L 230 -300 Z" fill="none" {...s} strokeWidth={6} />
        {rep([-120, 120], (x) => <circle cx={x} cy={-400} r={30} fill="none" stroke={INK} strokeWidth={5} />)}
        <ellipse cx={0} cy={-322} rx={70} ry={20} fill="#F7C8D8" {...s} strokeWidth={4} /><circle cx={-60} cy={-336} r={22} fill="#F3D2B8" {...s} strokeWidth={4} />
        {Box(260, -440, 120, 90, DARK, { rx: 6, sw: 5 })}<path d={`M 270 -390 L 300 -390 L 310 ${-420 + 4 * Math.sin(t * 6)} L 320 -370 L 330 -390 L 370 -390`} fill="none" stroke="#7CFF5A" strokeWidth={4} />
      </g>
    ) },
  "patient-monitor": { d: "hospital heart monitor on a pole beeping with a green ECG line", r: "beside",
    g: { w: 260, h: 720 },
    b: (t) => {
      const ph = (t * 1.2) % 1;
      return (
        <g>
          {Rod(0, -40, 0, -480, STEEL, 14)}{rep([-1, 1], (k) => <g>{Rod(0, -30, k * 110, -10, STEEL, 10)}{C(k * 110, -10, 14, DARK, 4)}</g>)}
          {Box(-120, -700, 240, 220, "#E9E1D0", { rx: 14 })}<rect x={-100} y={-680} width={200} height={140} rx={6} fill={DARK} />
          <path d={`M -96 -610 L ${-96 + 60} -610 L ${-26} -650 L -14 -580 L -2 -620 L 10 -610 L 96 -610`} fill="none" stroke="#7CFF5A" strokeWidth={5} strokeDasharray="400" strokeDashoffset={400 - ph * 400} />
          <text x={60} y={-560} textAnchor="middle" fontFamily="Helvetica" fontWeight={700} fontSize={26} fill="#7CFF5A">72</text>
          {rep([-60, 0, 60], (x, i) => <circle cx={x} cy={-510} r={10} fill={["#FF5A5A", YELLOW, "#5AD1FF"][i]} />)}
        </g>
      );
    } },
  "school-bus": { d: "yellow school bus parked at the stop with its stop sign out", r: "bg_furniture blocking ride",
    g: { w: 1200, h: 620, seat: 260 },
    b: () => (
      <g>
        {Box(-600, -560, 1080, 460, "#F2B632", { rx: 30 })}{Shape("M 480 -400 L 600 -380 Q 620 -370 620 -330 L 620 -120 L 480 -100 Z", "#F2B632")}
        {rep(range(6), (i) => <g><rect x={-560 + i * 160} y={-500} width={130} height={140} rx={10} fill={GLASS} {...s} strokeWidth={6} />{Glint(-540 + i * 160, -480, 0.6)}</g>)}
        <rect x={400} y={-500} width={80} height={380} rx={6} fill={GLASS} {...s} strokeWidth={6} />
        <path d="M -600 -320 L 480 -320 M -600 -280 L 480 -280" stroke={INK} strokeWidth={8} />
        <text x={-80} y={-210} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={60} fill={INK}>SCHOOL BUS</text>
        {rep([-400, 380], (x) => <g><circle cx={x} cy={-90} r={80} fill={DARK} {...s} /><circle cx={x} cy={-90} r={30} fill={STEEL} {...s} strokeWidth={5} /></g>)}
        <g transform="translate(-640 -360)"><path d="M -40 -70 L 40 -70 L 70 -40 L 70 40 L 40 70 L -40 70 L -70 40 L -70 -40 Z" fill={RED} {...s} /><text x={0} y={14} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={40} fill={WHITE}>STOP</text></g>
        {Box(560, -200, 60, 30, "#FFF1C8", { rx: 8, sw: 5 })}
      </g>
    ) },
  "library-table": { d: "long library reading table with green banker's lamps and open books (sit at it)", r: "table seat table_set blocking",
    g: { w: 820, h: 420, seat: 190, front: true },
    b: () => (
      <g>
        {rep([-200, 200], (x) => <g>{Rod(x, -214, x, -290, GOLD, 8)}<path d={`M ${x - 70} -290 L ${x + 70} -290 Q ${x + 70} -340 ${x} -340 Q ${x - 70} -340 ${x - 70} -290 Z`} fill="#2E7D6B" {...s} strokeWidth={5} />{Glow(x, -260, 110, "#FFE7A0", 0.4)}<ellipse cx={x} cy={-216} rx={44} ry={10} fill={GOLD} {...s} strokeWidth={4} /></g>)}
        {rep([-60, 80], (x) => <g><path d={`M ${x - 60} -214 L ${x} -224 L ${x + 60} -214 L ${x + 60} -230 L ${x} -240 L ${x - 60} -230 Z`} fill={WHITE} {...s} strokeWidth={4} /></g>)}
      </g>
    ),
    f: (_t, v) => { const w = pick(v, WOODS); return <g>{rep([-370, 370], (x) => Rod(x, -190, x, 0, dk(w, 0.1), 22))}{Box(-400, -214, 800, 34, w, { rx: 6, grain: "h" })}{Rod(-370, -60, 370, -60, dk(w, 0.15), 12)}</g>; } },
  "auditorium-seats": { d: "rows of folding red auditorium / cinema seats (sit in the audience)", r: "seat chair seat_front",
    g: { w: 820, h: 460, seat: 150 },
    b: (_t, v) => {
      const c = pick(v, ["#8E2B22", "#2C3E5A", "#5A3A6A"]);
      return <g>{rep([-300, -100, 100, 300], (x) => <g>{Box(x - 80, -420, 160, 260, c, { rx: 26 })}<path d={`M ${x - 56} -400 L ${x - 56} -190`} stroke={lt(c, 0.3)} strokeWidth={6} strokeLinecap="round" />{Box(x - 86, -170, 172, 40, dk(c, 0.1), { rx: 14, sw: 6 })}</g>)}{rep([-400, -200, 0, 200, 400], (x) => Box(x - 16, -220, 32, 220, "#3A3F47", { rx: 6, sw: 5 }))}</g>;
    } },
  "bulletin-board": { d: "cork notice board covered in pinned flyers, notes and photos (noblock, on the wall)", r: "noblock bg_furniture",
    g: { w: 560, h: 800 },
    b: (_t, v) => (
      <g transform="translate(0 -560)">
        {Box(-260, -180, 520, 360, "#C9915A", { rx: 6, flat: true })}{rep(range(40), (i) => <circle cx={-240 + ((i * 97) % 480)} cy={-160 + ((i * 53) % 320)} r={3} fill={dk("#C9915A", 0.25)} />)}
        <rect x={-260} y={-180} width={520} height={360} rx={6} fill="none" stroke={INK} strokeWidth={20} /><rect x={-260} y={-180} width={520} height={360} rx={6} fill="none" stroke="#8A5A32" strokeWidth={10} />
        {rep([[-200, -140, -6, WHITE], [-40, -150, 5, YELLOW], [110, -130, -3, "#9BD0F0"], [-180, 10, 4, "#F7C8D8"], [0, 0, -5, WHITE], [140, 30, 6, "#C8E6B0"]] as const, ([x, y, a, c], i) => <g transform={`rotate(${a} ${x} ${y})`}>
          {Box(x - 10, y, 120, 140 - (i % 2) * 30, pick((v ?? 0) + i, [c, WHITE], 1), { sw: 4, flat: true })}{rep([0, 1, 2], (j) => <path d={`M ${x + 6} ${y + 40 + j * 24} L ${x + 96} ${y + 40 + j * 24}`} stroke="#9AA0A6" strokeWidth={4} />)}<circle cx={x + 50} cy={y + 10} r={8} fill={pick(i, [RED, "#3D6B8F", LEAF], 2)} {...s} strokeWidth={3} /></g>)}
      </g>
    ) },
  "canteen-table": { d: "school / factory canteen table with fixed benches and food trays (sit at it)", r: "table seat table_set blocking",
    g: { w: 820, h: 340, seat: 140, front: true },
    b: () => <g>{rep([-220, 0, 220], (x, i) => <g>{Box(x - 80, -226, 160, 22, STEEL, { rx: 6, sw: 4 })}{rep([-44, 0, 44], (dx, j) => <ellipse cx={x + dx} cy={-228} rx={18} ry={6} fill={[["#E8893A", LEAF, WHITE], [RED, YELLOW, LEAF], [WHITE, "#8A5A32", LEAF]][i]![j]} />)}</g>)}</g>,
    f: (_t, v) => { const c = pick(v, ["#E9E1D0", "#9BC08A", "#F2B632", "#5FA3D9"]); return <g>{Rod(-340, -200, -340, 0, STEEL, 18)}{Rod(340, -200, 340, 0, STEEL, 18)}{Box(-400, -214, 800, 30, c, { rx: 8 })}{Rod(-380, -60, 380, -60, STEEL, 12)}{Box(-400, -90, 800, 26, dk(c, 0.1), { rx: 8, sw: 5 })}</g>; } },
  treadmill: { d: "gym treadmill with a console screen and handrails (run on it)", r: "ride seat",
    g: { w: 640, h: 560, seat: 60, spot: -40 },
    b: (t) => (
      <g>
        {Shape("M -300 -20 L 240 -20 L 260 -70 L -300 -70 Z", "#2F3640")}
        <path d="M -290 -60 L 250 -60" stroke="#5A5F66" strokeWidth={10} strokeDasharray="30 20" strokeDashoffset={-t * 200} />
        {rep([-1, 1], (k) => <g>{Rod(200, -70, 230, -480, "#3A3F47", 18)}{Rod(230 + k * 0, -400, 60, -400, "#3A3F47", 14)}</g>)}
        {Box(160, -540, 160, 90, DARK, { rx: 10 })}<rect x={176} y={-526} width={128} height={50} fill="#5AD1FF" /><text x={240} y={-490} textAnchor="middle" fontFamily="Helvetica" fontWeight={700} fontSize={30} fill={DARK}>8.5</text>
        {rep([-280, 220], (x) => C(x, -30, 18, DARK, 4))}
      </g>
    ) },
  "exercise-bike": { d: "stationary exercise bike in a gym (pedal on it)", r: "ride seat",
    g: { w: 520, h: 560, seat: 300 },
    b: (_t, v) => {
      const c = pick(v, [RED, "#3D6B8F", "#2F3640", ORANGE]);
      return (
        <g>
          {Box(-240, -30, 480, 30, DARK, { rx: 10 })}
          {Rod(-140, -30, -60, -300, c, 26)}{Rod(160, -30, 120, -420, c, 26)}{Rod(-60, -200, 120, -200, c, 20)}
          <circle cx={40} cy={-150} r={90} fill="#5A5F66" {...s} /><circle cx={40} cy={-150} r={30} fill={STEEL} {...s} strokeWidth={5} />
          {Shape("M -130 -330 L 0 -330 Q 20 -300 -20 -294 L -120 -294 Q -150 -300 -130 -330 Z", DARK)}
          {Shape("M 80 -440 L 220 -460 L 230 -430 L 90 -410 Z", DARK)}{Box(90, -500, 90, 60, DARK, { rx: 6, sw: 5 })}<rect x={100} y={-490} width={70} height={30} fill="#7CFF5A" />
        </g>
      );
    } },
  "tennis-net": { d: "tennis court net between two posts with a ball and racket", r: "blocking",
    g: { w: 900, h: 300 },
    b: () => (
      <g>
        {rep([-440, 440], (x) => Rod(x, 0, x, -280, "#2F3640", 20))}
        <rect x={-440} y={-260} width={880} height={220} fill="none" />
        {rep(range(22), (i) => <path d={`M ${-440 + i * 40} -260 L ${-440 + i * 40} -40`} stroke={dk("#2F3640", 0.1)} strokeWidth={3} opacity={0.7} />)}
        {rep(range(6), (i) => <path d={`M -440 ${-260 + i * 40} L 440 ${-260 + i * 40}`} stroke={dk("#2F3640", 0.1)} strokeWidth={3} opacity={0.7} />)}
        {Box(-440, -276, 880, 24, WHITE, { rx: 4, sw: 5 })}
        {C(300, -20, 20, "#D7F23A", 4)}
      </g>
    ) },
  "swimming-pool": { d: "swimming pool edge with blue water, lane rope and a chrome ladder", r: "blocking inside",
    g: { w: 1000, h: 300, seat: 40 },
    b: (t) => (
      <g>
        {Box(-500, -120, 1000, 40, "#E9E1D0", { rx: 6 })}
        {rep([-1, 1], (k) => <path d={`M ${300 + k * 40} -80 L ${300 + k * 40} -260 Q ${300 + k * 40} -300 ${260 + k * 40} -300`} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" />)}
        {rep([-1, 1], (k) => <path d={`M ${300 + k * 40} -80 L ${300 + k * 40} -260 Q ${300 + k * 40} -300 ${260 + k * 40} -300`} fill="none" stroke={STEEL} strokeWidth={10} strokeLinecap="round" />)}
      </g>
    ),
    f: (t) => (
      <g>
        <rect x={-500} y={-90} width={1000} height={90} fill="#4FB0E0" {...s} />
        <path d={`M -500 -90 Q -375 ${-100 + 6 * Math.sin(t * 2)} -250 -90 T 0 -90 T 250 -90 T 500 -90`} fill="none" stroke={WHITE} strokeWidth={6} opacity={0.8} />
        {rep(range(20), (i) => <circle cx={-480 + i * 50} cy={-50} r={10} fill={i % 4 < 2 ? RED : WHITE} {...s} strokeWidth={3} />)}
      </g>
    ) },
  scaffolding: { d: "construction scaffolding with planks, a safety net and a hard hat (building site)", r: "bg_furniture blocking",
    g: { w: 760, h: 900 },
    b: (_t, v) => (
      <g>
        {rep([-340, 0, 340], (x) => Rod(x, 0, x, -880, STEEL, 16))}
        {rep([-300, -600, -880], (y) => <g>{Rod(-360, y, 360, y, STEEL, 12)}{Box(-360, y - 24, 720, 24, "#C9A06A", { sw: 5, grain: "h" })}</g>)}
        {rep([[-340, 0, 0, -300], [0, -300, 340, -600], [-340, -600, 0, -880]] as const, ([a, b, c, d]) => Rod(a, b, c, d, STEEL, 8))}
        <rect x={20} y={-860} width={300} height={240} fill="#5FBF4A" opacity={0.35} />{rep(range(8), (i) => <path d={`M ${20 + i * 40} -860 L ${20 + i * 40} -620`} stroke="#3E8A3C" strokeWidth={2} opacity={0.6} />)}
        <path d="M -200 -324 Q -200 -380 -150 -380 Q -100 -380 -100 -324 Z" fill={pick(v, [YELLOW, ORANGE, WHITE])} {...s} strokeWidth={5} />
        {Box(-360, -150, 220, 50, YELLOW, { sw: 5 })}{rep(range(4), (i) => <path d={`M ${-350 + i * 55} -100 L ${-320 + i * 55} -150`} stroke={INK} strokeWidth={12} />)}
      </g>
    ) },
  "cement-mixer": { d: "orange cement mixer drum on wheels at a building site", r: "beside",
    g: { w: 520, h: 480 },
    b: (t) => (
      <g>
        {Rod(-160, -20, -100, -200, METAL_D, 16)}{Rod(160, -20, 100, -200, METAL_D, 16)}{rep([-170, 170], (x) => C(x, -40, 40, DARK, 6))}
        <g transform={`rotate(-25 0 -290)`}>
          {Shape("M -140 -360 L 100 -400 Q 200 -300 100 -180 L -140 -220 Q -180 -290 -140 -360 Z", ORANGE, { hi: "M -130 -340 L 80 -380" })}
          <g transform={`translate(0 -290)`}>{rep([-60, 0, 60], (x) => <path d={`M ${x + 20 * Math.sin(t * 3 + x)} -90 L ${x - 20 * Math.sin(t * 3 + x)} 90`} stroke={dk(ORANGE, 0.3)} strokeWidth={6} />)}</g>
          <ellipse cx={-150} cy={-290} rx={30} ry={70} fill="#5A5F66" {...s} />
        </g>
        {Rod(-260, -120, -140, -180, METAL_D, 12)}
      </g>
    ) },
  excavator: { d: "yellow excavator digger with its arm and bucket (construction site)", r: "bg_furniture blocking ride",
    g: { w: 1000, h: 720, seat: 300 },
    b: (_t, v) => {
      const c = pick(v, ["#F2B632", ORANGE]);
      return (
        <g>
          {Box(-420, -130, 560, 130, DARK, { rx: 60 })}{rep(range(5), (i) => C(-360 + i * 110, -64, 36, "#5A5F66", 5))}
          {Box(-380, -330, 440, 200, c, { rx: 16 })}{Box(-80, -540, 180, 220, c, { rx: 16 })}<rect x={-60} y={-520} width={140} height={120} rx={10} fill={GLASS} {...s} strokeWidth={5} />{Glint(-40, -500, 0.7)}
          {Shape("M 60 -300 L 360 -620 L 400 -580 L 120 -260 Z", c)}{Shape("M 360 -620 L 500 -400 L 460 -380 L 330 -580 Z", c)}
          {Shape("M 460 -400 L 540 -380 L 520 -260 Q 460 -250 430 -300 Z", "#5A5F66")}
          {rep(range(4), (i) => <path d={`M ${448 + i * 22} -270 L ${452 + i * 22} -246`} stroke={INK} strokeWidth={8} strokeLinecap="round" />)}
          <path d="M -380 -240 L 60 -240" stroke={INK} strokeWidth={14} /><path d="M -380 -240 L 60 -240" stroke={YELLOW} strokeWidth={6} strokeDasharray="20 20" />
        </g>
      );
    } },
  "street-food-table": { d: "Vietnamese sidewalk food table: low plastic table with stools, bowls of noodles, chopsticks and chili (ngồi vỉa hè)", r: "lowtable seat table_set",
    g: { w: 600, h: 260, seat: 70, front: true },
    b: () => (
      <g>
        {rep([-140, 40], (x) => <g><path d={`M ${x - 46} -196 Q ${x} -150 ${x + 46} -196 Z`} fill={WHITE} {...s} strokeWidth={4} /><ellipse cx={x} cy={-196} rx={46} ry={10} fill="#E8C070" {...s} strokeWidth={3} />{Steam(0, x, -220, 0.5)}</g>)}
        {rep([150, 180], (x) => <path d={`M ${x} -170 L ${x - 10} -260`} stroke="#C9A06A" strokeWidth={6} strokeLinecap="round" />)}
        <path d="M 200 -170 L 210 -220 L 240 -220 L 250 -170 Z" fill={RED} {...s} strokeWidth={4} />
      </g>
    ),
    f: (_t, v) => {
      const c = pick(v, ["#3D6B8F", RED, "#2E7D6B", "#5FA3D9"]);
      return <g>{rep([-1, 1], (k) => <g>{Shape(`M ${k * 260 - 50} 0 L ${k * 260 - 40} -80 L ${k * 260 + 40} -80 L ${k * 260 + 50} 0 Z`, pick((v ?? 0) + k, [RED, "#3D6B8F", YELLOW], 2))}</g>)}{Shape("M -200 0 L -180 -160 L 180 -160 L 200 0 L 170 0 L 156 -120 L -156 -120 L -170 0 Z", c)}{Box(-210, -180, 420, 24, c, { rx: 4 })}</g>;
    } },
  "bike-rack": { d: "street bike rack with a couple of parked bicycles", r: "bg_furniture",
    g: { w: 720, h: 380 },
    b: (_t, v) => (
      <g>
        {rep([-200, 200], (x, i) => { const c = pick((v ?? 0) + i, [RED, "#3D6B8F", "#2E7D6B", YELLOW, "#2F3640"], 1); return <g>{rep([-1, 1], (k) => <g><circle cx={x + k * 120} cy={-90} r={90} fill="none" stroke={INK} strokeWidth={16} /><circle cx={x + k * 120} cy={-90} r={90} fill="none" stroke="#3A3F47" strokeWidth={8} /></g>)}<path d={`M ${x - 120} -90 L ${x - 30} -230 L ${x + 80} -230 L ${x + 120} -90 M ${x - 30} -230 L ${x} -90 L ${x + 80} -230`} fill="none" stroke={c} strokeWidth={14} strokeLinejoin="round" />{Rod(x - 50, -260, x - 10, -260, DARK, 14)}{Rod(x + 80, -230, x + 90, -290, METAL_D, 8)}{Rod(x + 70, -290, x + 120, -290, DARK, 10)}</g>; })}
        {rep([-300, -100, 100, 300], (x) => <path d={`M ${x - 60} 0 L ${x - 60} -140 Q ${x - 60} -180 ${x} -180 Q ${x + 60} -180 ${x + 60} -140 L ${x + 60} 0`} fill="none" stroke={INK} strokeWidth={22} />)}
        {rep([-300, -100, 100, 300], (x) => <path d={`M ${x - 60} 0 L ${x - 60} -140 Q ${x - 60} -180 ${x} -180 Q ${x + 60} -180 ${x + 60} -140 L ${x + 60} 0`} fill="none" stroke={STEEL} strokeWidth={12} />)}
      </g>
    ) },
  "police-booth": { d: "small police / guard booth with a window, a light on top and a sign", r: "counter bg_furniture blocking",
    g: { w: 460, h: 860 },
    b: (t, v) => {
      const c = pick(v, ["#2C3E5A", "#E9E1D0", "#3E6A4A"]);
      return (
        <g>
          {Box(-200, -720, 400, 720, c)}{Shape("M -230 -720 L 230 -720 L 200 -780 L -200 -780 Z", dk(c, 0.2))}
          {Box(-30, -840, 60, 60, "#5AD1FF", { rx: 20 })}{Glow(0, -810, 80, "#5AD1FF", 0.3 + 0.3 * Math.max(0, Math.sin(t * 6)))}
          <rect x={-150} y={-620} width={300} height={200} rx={8} fill={GLASS} {...s} strokeWidth={6} />{Glint(-120, -590, 0.8)}
          {Box(-120, -720, 240, 50, WHITE, { rx: 6, sw: 5 })}<text x={0} y={-683} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={34} fill={c === "#E9E1D0" ? "#2C3E5A" : c}>POLICE</text>
          {Box(-220, -420, 440, 30, dk(c, 0.2), { rx: 4 })}
        </g>
      );
    } },
  "photo-booth": { d: "instant photo booth with a curtain, a screen and a strip of photos", r: "bg_furniture inside",
    g: { w: 520, h: 820, seat: 160 },
    b: (_t, v) => {
      const c = pick(v, [RED, "#2C3E5A", "#F07A8C", "#2E7D6B"]);
      return (
        <g>
          {Box(-240, -820, 480, 820, c, { rx: 10 })}{Box(-200, -800, 400, 80, YELLOW, { rx: 8, sw: 5 })}<text x={0} y={-746} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={44} fill={c}>PHOTO</text>
          <rect x={-200} y={-700} width={240} height={700} fill={DARK} />
          {Shape("M -200 -700 L 40 -700 L 40 -120 Q -20 -100 -60 -140 Q -120 -100 -200 -130 Z", lt(c, 0.25))}
          {rep(range(5), (i) => <path d={`M ${-180 + i * 46} -690 L ${-180 + i * 46} -150`} stroke={dk(c, 0.1)} strokeWidth={6} />)}
          {Box(80, -440, 120, 320, WHITE, { sw: 5 })}{rep(range(4), (i) => <g><rect x={94} y={-428 + i * 76} width={92} height={64} fill="#BFE3F0" /><circle cx={140} cy={-398 + i * 76} r={16} fill="#F3D2B8" /></g>)}
          <rect x={-240} y={-820} width={480} height={820} rx={10} fill="none" {...s} />
        </g>
      );
    } },
  "claw-machine": { d: "arcade claw crane machine full of plush toys with a joystick", r: "counter beside",
    g: { w: 400, h: 820 },
    b: (t, v) => {
      const c = pick(v, ["#F07A8C", "#5FA3D9", "#8C6E9A", YELLOW]), cx = 40 * Math.sin(t * 0.8);
      return (
        <g>
          {Box(-180, -820, 360, 100, c, { rx: 20 })}<text x={0} y={-756} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={40} fill={WHITE}>PRIZES</text>
          <rect x={-170} y={-720} width={340} height={380} fill={lt(GLASS, 0.3)} />
          {rep(range(9), (i) => C(-130 + (i % 5) * 64, -380 - Math.floor(i / 5) * 50, 34, ["#F7C8D8", "#FFE28A", "#9BD08A", "#BFA0E0", "#9BD0F0", "#F0B87F", WHITE, "#F07A8C", "#5FA3D9"][i]!, 4))}
          {Rod(cx, -720, cx, -560, METAL_D, 6)}<path d={`M ${cx - 30} -520 L ${cx} -560 L ${cx + 30} -520`} fill="none" stroke={METAL_D} strokeWidth={10} strokeLinecap="round" />
          <rect x={-170} y={-720} width={340} height={380} fill="none" {...s} strokeWidth={8} />{Glint(-140, -690, 1)}
          {Box(-180, -340, 360, 340, c, { rx: 10 })}{Box(-160, -330, 320, 100, dk(c, 0.2), { rx: 8, sw: 5 })}{Rod(-60, -300, -60, -360, DARK, 10)}{C(-60, -366, 18, RED, 4)}{C(60, -290, 20, YELLOW, 4)}
          <rect x={-60} y={-160} width={120} height={80} rx={6} fill={DARK} {...s} strokeWidth={5} />
        </g>
      );
    } },
  "arcade-cabinet": { d: "retro arcade game cabinet with a glowing screen, joystick and buttons", r: "counter beside",
    g: { w: 340, h: 820 },
    b: (t, v) => {
      const c = pick(v, ["#2C3E5A", "#8E2B22", "#2F3640", "#5A3A6A"]);
      return (
        <g>
          {Shape("M -150 0 L -150 -460 L -170 -500 L -170 -820 L 150 -820 L 150 0 Z", c)}
          {Box(-140, -810, 280, 70, YELLOW, { rx: 6, sw: 5 })}<text x={0} y={-762} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={36} fill={RED}>ARCADE</text>
          {Box(-130, -720, 260, 210, DARK, { rx: 10 })}<rect x={-114} y={-704} width={228} height={178} fill="#1A2A4A" />
          {rep(range(4), (i) => <rect x={-90 + i * 50} y={-680 + ((t * 80 + i * 40) % 120)} width={26} height={20} fill={["#FF5AD1", "#5AD1FF", "#7CFF5A", YELLOW][i]} />)}<rect x={-20} y={-560} width={40} height={20} fill={WHITE} />
          {Shape("M -170 -500 L 170 -500 L 150 -440 L -150 -440 Z", dk(c, 0.2))}{Rod(-70, -480, -70, -530, DARK, 8)}{C(-70, -536, 14, RED, 4)}{rep([20, 70, 120], (x, i) => C(x, -476, 12, ["#5AD1FF", YELLOW, "#7CFF5A"][i]!, 3))}
          <rect x={-40} y={-300} width={80} height={60} rx={6} fill={DARK} /><rect x={-10} y={-290} width={20} height={36} fill="#FF7A3A" />
        </g>
      );
    } },
  "karaoke-set": { d: "karaoke corner: big TV with lyrics, speakers, a disco ball and two microphones (hát karaoke)", r: "bg_furniture",
    g: { w: 860, h: 820 },
    b: (t) => (
      <g>
        {Box(-280, -660, 560, 340, DARK, { rx: 12 })}<rect x={-260} y={-640} width={520} height={300} fill="#3A2A6A" />
        <text x={0} y={-500} textAnchor="middle" fontFamily="Helvetica" fontWeight={800} fontSize={36} fill={WHITE}>♪ la la la ♪</text><rect x={-180} y={-470} width={360 * ((t * 0.3) % 1)} height={10} fill={YELLOW} />
        {Box(-300, -320, 600, 120, "#5A3A22", { grain: "h" })}{rep([-1, 1], (k) => <g>{Box(k * 380 - 70, -560, 140, 560, "#2F3640", { rx: 10 })}<circle cx={k * 380} cy={-460} r={44} fill={DARK} {...s} strokeWidth={5} /><circle cx={k * 380} cy={-260} r={60} fill={DARK} {...s} strokeWidth={5} /><circle cx={k * 380} cy={-260} r={20} fill="#5A5F66" /></g>)}
        <g transform={`translate(0 -760) rotate(${(t * 40) % 360})`}><circle cx={0} cy={0} r={46} fill={STEEL} {...s} strokeWidth={5} />{rep(range(6), (i) => <path d={`M ${-46 + i * 16} -40 L ${-46 + i * 16} 40`} stroke={WHITE} strokeWidth={3} opacity={0.7} />)}</g>
        {rep([-80, 80], (x, i) => <g>{Rod(x, -220, x + 20, -280, DARK, 14)}<ellipse cx={x + 24} cy={-294} rx={18} ry={22} fill={i ? "#C8352E" : STEEL} {...s} strokeWidth={4} /></g>)}
      </g>
    ) },
};
