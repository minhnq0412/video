/** batch 16 (2026-12-13): the modern town — street furniture (ATM, glass bus shelter, countdown traffic signal, bike-share
 *  dock, mini-mart and pharmacy fronts that glow at night), the park (spiral slide, jet fountain, outdoor gym, spinner),
 *  school (wall blackboard, the school drum, bike shed), office (flip chart, video-call screen, printer, standing desk)
 *  and hospital (medical cart, waiting chairs, eye chart, queue ticket kiosk). Scale: a standing puppet ≈ 530 tall. */
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, LEAF_L, METAL, METAL_D, ORANGE, type PropDef, RED, STONE, WATER, WHITE, WOOD, WOOD_D, WOOD_L, YELLOW, rep, range, s } from "./kit";
import { Box, Glint, Glow, Rod, Shape, dk, lt, pick } from "./mat";

const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;
const GLASS = "#BFDDEA";
const PLAY = ["#E8463A", "#2F7FD0", "#F0B429", "#2FA36B", "#8C5BC4"] as const;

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
/** a simple city bicycle standing on the ground at x, facing right (k = scale) */
const Bike = (x: number, c: string, k = 1, basket = true) => (
  <g transform={`translate(${x} 0) scale(${k})`}>
    {rep([-95, 95], (wx) => <g><circle cx={wx} cy={-62} r={60} fill="none" stroke={INK} strokeWidth={13} /><circle cx={wx} cy={-62} r={60} fill="none" stroke={DARK} strokeWidth={6} />
      <circle cx={wx} cy={-62} r={8} fill={METAL_D} stroke={INK} strokeWidth={3} /></g>)}
    <path d="M -95 -62 L -20 -62 L 60 -150 L -45 -150 Z M -20 -62 L -45 -160 M 60 -150 L 95 -62" fill="none" stroke={INK} strokeWidth={16} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M -95 -62 L -20 -62 L 60 -150 L -45 -150 Z M -20 -62 L -45 -160 M 60 -150 L 95 -62" fill="none" stroke={c} strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
    <path d="M 60 -150 L 66 -190 L 40 -200" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    <path d="M -70 -170 L -20 -170" stroke={INK} strokeWidth={14} strokeLinecap="round" />
    {basket && <path d="M 70 -186 L 130 -186 L 122 -146 L 76 -146 Z" fill={lt(c, 0.5)} {...s} strokeWidth={4} />}
  </g>
);
/** a lamp lens: lit colour with a glow, or a dark unlit lens */
const Lamp = (x: number, y: number, r: number, c: string, on: boolean, night?: boolean) => (
  <g>
    {on && Glow(x, y, r * (night ? 4 : 2.4), c, night ? 1 : 0.7)}
    <circle cx={x} cy={y} r={r} fill={on ? c : dk(c, 0.62)} {...s} strokeWidth={5} />
    {on && <circle cx={x - r * 0.35} cy={y - r * 0.35} r={r * 0.28} fill="#FFFFFF" opacity={0.75} />}
  </g>
);
const label = (x: number, y: number, txt: string, size: number, fill: string, weight = 900) =>
  <text x={x} y={y} textAnchor="middle" fontFamily="sans-serif" fontWeight={weight} fontSize={size} fill={fill}>{txt}</text>;

export const EXTRA16: Record<string, PropDef> = {
  // ── street ────────────────────────────────────────────────────────────────────────────────────────────────────
  "atm-booth": { d: "free-standing bank ATM kiosk with a lit header and a glowing screen (cây ATM)", r: "",
    g: { w: 300, h: 590 },
    b: (t, v, night) => {
      const c = pick(v, ["#1F6FB2", "#C8352E", "#2E8B57", "#E08A1E"]);
      const fl = 0.85 + 0.15 * Math.sin(t * 9) * Math.sin(t * 2.3);
      return (
        <g>
          {night && Glow(0, -400, 230, "#9FE6FF", 0.7)}
          {Box(-130, -520, 260, 520, c, { rx: 14 })}
          {Box(-145, -585, 290, 72, dk(c, 0.35), { rx: 10 })}
          {night && Glow(0, -550, 150, "#FFF6C8", 0.6)}
          {label(0, -533, "ATM", 48, night ? "#FFF6C8" : WHITE)}
          {Box(-104, -480, 208, 300, "#D9DEE3", { rx: 10 })}
          <path d="M -112 -480 L -112 -500 L 112 -500 L 112 -480" fill={dk(c, 0.2)} {...s} strokeWidth={5} />
          <rect x={-80} y={-462} width={160} height={104} rx={6} fill={night ? "#9FE6FF" : "#6FC3E8"} opacity={fl} />
          <rect x={-80} y={-462} width={160} height={104} rx={6} fill="none" {...s} strokeWidth={5} />
          {rep([-440, -416, -392], (y, i) => <rect x={-62} y={y} width={i === 1 ? 90 : 124} height={10} rx={5} fill={WHITE} opacity={0.75} />)}
          {Glint(-70, -372, 0.6)}
          {rep(range(12), (i) => <rect x={-58 + (i % 3) * 30} y={-336 + Math.floor(i / 3) * 24} width={24} height={17} rx={4} fill={i === 9 ? RED : i === 11 ? "#2FA36B" : CREAM} {...s} strokeWidth={3} />)}
          <rect x={46} y={-330} width={40} height={10} rx={4} fill={INK} />
          <rect x={52} y={-312} width={28} height={6} rx={3} fill={(Math.floor(t * 2) % 2) && night ? "#7CFF8A" : "#2FA36B"} />
          <rect x={-70} y={-222} width={140} height={16} rx={6} fill={INK} />
          {Box(-120, -90, 240, 90, dk(c, 0.15), { rx: 8, sw: 6 })}
        </g>
      );
    } },
  "glass-bus-shelter": { d: "modern glass bus shelter with a curved roof, a lit advertising panel, a route timetable and a metal bench (nhà chờ xe buýt)", r: "seat seat_front blocking",
    g: { w: 760, h: 650, seat: 120 },
    b: (t, v, night) => {
      const c = pick(v, ["#2E7D6B", "#3D6B8F", "#C8352E", "#4A4F58"]);
      const ad = pick(v, ["#F0B429", "#E8463A", "#8C5BC4", "#2FA36B"], 3);
      return (
        <g>
          <rect x={-330} y={-560} width={560} height={420} fill={night ? "#2B3A48" : GLASS} opacity={night ? 0.5 : 0.45} stroke={INK} strokeWidth={5} />
          {rep([-190, -50, 90], (x) => <path d={`M ${x} -560 L ${x} -140`} stroke={INK} strokeWidth={4} opacity={0.5} />)}
          {Glint(-300, -500, 1)}{Glint(-160, -480, 0.8)}
          {rep([-345, 360], (x) => Rod(x, 0, x, -590, c, 18))}
          {Shape("M -380 -590 Q 0 -640 380 -590 L 380 -566 Q 0 -612 -380 -566 Z", c, { hi: "M -340 -590 Q 0 -630 340 -590" })}
          {night && Glow(295, -340, 240, "#FFF2C8", 0.9)}
          {Box(232, -520, 120, 360, night ? "#FFF6DC" : WHITE, { rx: 6, flat: true })}
          <rect x={246} y={-504} width={92} height={240} rx={4} fill={ad} {...s} strokeWidth={4} />
          <circle cx={292} cy={-420} r={34} fill={lt(ad, 0.5)} {...s} strokeWidth={4} />
          {rep([-240, -218], (y, i) => <rect x={256} y={y} width={i ? 50 : 72} height={10} rx={5} fill={dk(ad, 0.3)} />)}
          {Box(-300, -470, 120, 160, WHITE, { rx: 4, sw: 5 })}
          {Box(-300, -470, 120, 32, c, { rx: 4, sw: 5 })}
          {label(-240, -446, "BUS", 22, WHITE)}
          {rep(range(6), (i) => <path d={`M -286 ${-424 + i * 20} L ${-200 - (i % 3) * 14} ${-424 + i * 20}`} stroke={INK} strokeWidth={4} opacity={0.6} />)}
          {Box(-250, -136, 470, 24, METAL, { rx: 8, sw: 6 })}
          {rep([-200, 170], (x) => Rod(x, -114, x, 0, METAL_D, 12))}
          <g transform={`translate(-345 -640) rotate(${sway(t, 1.2)})`}>
            {Rod(0, 50, 0, 0, METAL_D, 8)}
            <circle cx={0} cy={-26} r={36} fill={YELLOW} {...s} strokeWidth={5} />
            {label(0, -14, "B", 34, INK)}
          </g>
        </g>
      );
    } },
  "traffic-signal-mast": { d: "city traffic signal on a pole with red-yellow-green lamps that cycle, a countdown timer and a walk / don't-walk light (đèn giao thông đếm ngược)", r: "",
    g: { w: 300, h: 830 },
    b: (t, _v, night) => {
      const p = ((t % 10) + 10) % 10, green = p < 4.5, amber = p >= 4.5 && p < 6, red = p >= 6;
      const left = Math.ceil(green ? 4.5 - p : amber ? 6 - p : 10 - p);
      const numC = green ? "#4CFF7A" : amber ? "#FFC83A" : "#FF4A3A";
      return (
        <g>
          {Rod(0, 0, 0, -560, "#4A4F58", 20)}
          {Box(-30, -40, 60, 40, "#3A3F47", { rx: 6, sw: 5 })}
          {rep([-1, 1], (d) => <path d={`M ${d * 6} -310 L ${d * 6} -270`} stroke={YELLOW} strokeWidth={4} opacity={0.6} />)}
          {/* pedestrian head */}
          {Box(-56, -470, 112, 150, "#2A2E35", { rx: 10, sw: 6 })}
          <rect x={-38} y={-452} width={76} height={50} rx={6} fill={red ? "#1A4A26" : "#3A0E0C"} {...s} strokeWidth={4} />
          <rect x={-38} y={-394} width={76} height={50} rx={6} fill={red ? "#1A4A26" : "#3A0E0C"} {...s} strokeWidth={4} />
          {red ? <g>{night && Glow(0, -370, 90, "#4CFF7A", 0.8)}<circle cx={0} cy={-385} r={6} fill="#4CFF7A" />
            <path d="M 0 -378 L -4 -362 L -12 -350 M -4 -362 L 8 -350 M 0 -374 L 10 -368 M 0 -374 L -10 -366" fill="none" stroke="#4CFF7A" strokeWidth={4} strokeLinecap="round" /></g>
            : <g>{night && Glow(0, -428, 90, "#FF4A3A", 0.8)}<circle cx={0} cy={-442} r={6} fill="#FF4A3A" />
            <path d="M 0 -436 L 0 -418 M -5 -418 L -5 -408 M 5 -418 L 5 -408 M 0 -432 L -10 -420 M 0 -432 L 10 -420" fill="none" stroke="#FF4A3A" strokeWidth={4} strokeLinecap="round" /></g>}
          {/* main head + countdown */}
          {Box(-62, -820, 124, 290, "#2A2E35", { rx: 16 })}
          {rep([[-770, "#FF4A3A", red], [-680, "#FFC83A", amber], [-590, "#4CFF7A", green]] as const, ([y, col, on]) => <g>
            {Lamp(0, y, 32, col, on, night)}
            <path d={`M -42 ${y - 30} Q 0 ${y - 66} 42 ${y - 30}`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
          </g>)}
          {Box(62, -700, 96, 74, "#1E2228", { rx: 8, sw: 6 })}
          {night && Glow(110, -663, 70, numC, 0.6)}
          <text x={110} y={-646} textAnchor="middle" fontFamily="monospace" fontWeight={800} fontSize={46} fill={numC}>{String(left).padStart(2, "0")}</text>
          {Rod(0, -560, 0, -530, "#4A4F58", 20)}
        </g>
      );
    } },
  "crosswalk-sign": { d: "blue pedestrian crossing sign (biển báo đường dành cho người đi bộ) on a pole with a strip of zebra crossing at its foot", r: "",
    g: { w: 340, h: 580 },
    b: () => (
      <g>
        {rep(range(4), (i) => <path d={`M ${-150 + i * 80} 0 L ${-110 + i * 80} 0 L ${-96 + i * 80} -22 L ${-136 + i * 80} -22 Z`} fill={WHITE} stroke={INK} strokeWidth={3} />)}
        {Rod(0, 0, 0, -400, METAL, 14)}
        {Box(-90, -580, 180, 180, "#1F5FB0", { rx: 16 })}
        <rect x={-74} y={-564} width={148} height={148} rx={10} fill="none" stroke={WHITE} strokeWidth={5} />
        <path d="M 0 -556 L 66 -436 L -66 -436 Z" fill={WHITE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={4} cy={-516} r={8} fill={INK} />
        <path d="M 2 -506 L -4 -478 L -18 -458 M -4 -478 L 12 -460 M 0 -500 L 16 -488 M 0 -500 L -14 -484" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <path d="M -48 -446 L 48 -446" stroke={INK} strokeWidth={4} strokeDasharray="12 8" />
        {Glint(-70, -540, 0.7)}
      </g>
    ) },
  "e-scooter": { d: "electric kick scooter parked on its stand, headlight on at night (xe scooter điện)", r: "",
    g: { w: 330, h: 330 },
    b: (_t, v, night) => {
      const c = pick(v, ["#2FA36B", "#E8463A", "#2A2E35", "#F0B429"]);
      return (
        <g>
          {night && Glow(132, -260, 90, "#FFF6C8", 0.8)}
          <path d="M -30 -20 L -60 0" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {Box(-140, -64, 240, 26, c, { rx: 12, sw: 6 })}
          <rect x={-110} y={-70} width={170} height={8} rx={4} fill={DARK} />
          {Rod(-140, -52, -126, -30, DARK, 10)}
          {Rod(98, -52, 124, -312, METAL_D, 14)}
          {Rod(96, -318, 154, -306, DARK, 12)}
          {Rod(124, -312, 104, -330, DARK, 10)}
          <rect x={116} y={-276} width={28} height={18} rx={6} fill={night ? "#FFF6C8" : "#DDE6EC"} {...s} strokeWidth={4} transform="rotate(8 130 -267)" />
          {rep([-120, 126], (x) => <g><circle cx={x} cy={-32} r={32} fill={DARK} {...s} strokeWidth={6} /><circle cx={x} cy={-32} r={11} fill={METAL} {...s} strokeWidth={3} /></g>)}
          <path d="M -150 -62 Q -150 -92 -116 -88" fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" />
          <circle cx={-150} cy={-48} r={6} fill="#FF4A3A" />
        </g>
      );
    } },
  "mini-mart-front": { d: "24/7 convenience store front: lit sign band, big windows with shelves inside and a sliding glass door (cửa hàng tiện lợi)", r: "blocking",
    g: { w: 900, h: 700 },
    b: (t, v, night) => {
      const c = pick(v, ["#2FA36B", "#E8463A", "#1F6FB2", "#F08A1E"]);
      const win = night ? "#FFF2CC" : GLASS;
      return (
        <g>
          {night && Glow(0, -300, 520, "#FFF2C8", 0.55)}
          {Box(-440, -620, 880, 620, "#E6E1D8", { rx: 4 })}
          {Box(-460, -700, 920, 110, c, { rx: 8 })}
          {rep(range(3), (i) => <rect x={-450} y={-618 + i * 9} width={900} height={5} fill={pick(i + (v ?? 0), [YELLOW, WHITE, RED])} opacity={0.9} />)}
          {night && Glow(0, -650, 260, lt(c, 0.5), 0.7)}
          {label(-40, -628, "MINI MART", 64, night ? "#FFFDF0" : WHITE)}
          <circle cx={330} cy={-646} r={40} fill={YELLOW} {...s} strokeWidth={5} />
          {label(330, -636, "24h", 30, INK)}
          {rep([-410, 150], (x) => <g>
            <rect x={x} y={-540} width={260} height={400} fill={win} {...s} strokeWidth={6} />
            {rep([-470, -380, -290, -200], (y) => <g>
              <path d={`M ${x + 12} ${y + 30} L ${x + 248} ${y + 30}`} stroke={METAL_D} strokeWidth={6} />
              {rep(range(7), (k) => <rect x={x + 18 + k * 33} y={y - 8 + ((k * 7) % 3) * 4} width={24} height={36 - ((k * 7) % 3) * 4} rx={3} fill={pick(k + y + x, ["#E8463A", "#F0B429", "#2F7FD0", "#2FA36B", "#F07A8C", WHITE])} stroke={INK} strokeWidth={2.5} />)}
            </g>)}
            {Glint(x + 20, x < 0 ? -480 : -470, 1)}
          </g>)}
          {/* sliding door, opening now and then */}
          {(() => {
            const o = Math.max(0, Math.sin(t * 0.7)) * 70;
            return <g>
              <rect x={-130} y={-560} width={260} height={560} fill={night ? "#FFF6DC" : "#9FB8C4"} {...s} strokeWidth={6} />
              {rep([-1, 1], (d) => <g transform={`translate(${d * o} 0)`}>
                <rect x={d < 0 ? -126 : 0} y={-556} width={126} height={552} fill={win} opacity={0.75} stroke={INK} strokeWidth={5} />
                <rect x={d < 0 ? -20 : 8} y={-320} width={12} height={70} rx={5} fill={METAL} stroke={INK} strokeWidth={3} />
              </g>)}
              {label(0, -470, "OPEN", 26, c)}
            </g>;
          })()}
          {Box(-460, -24, 920, 24, STONE, { rx: 4, sw: 5 })}
        </g>
      );
    } },
  "snack-vending-machine": { d: "glass-front snack vending machine with spiral rows of packets and a keypad, lit inside at night (máy bán hàng tự động)", r: "",
    g: { w: 240, h: 530 },
    b: (t, v, night) => {
      const c = pick(v, ["#2A2E35", "#C8352E", "#1F6FB2", "#E6E1D8"]);
      return (
        <g>
          {night && Glow(-20, -300, 240, "#E8F6FF", 0.7)}
          {Box(-115, -520, 230, 520, c, { rx: 12 })}
          <rect x={-96} y={-496} width={150} height={360} rx={6} fill={night ? "#F4FBFF" : "#D9EEF6"} {...s} strokeWidth={5} />
          {rep(range(5), (r) => <g>
            {rep(range(4), (k) => {
              const y = -480 + r * 70, x = -88 + k * 36;
              return <g>
                <rect x={x + 2} y={y + 8} width={30} height={44} rx={5} fill={pick(r * 4 + k, ["#E8463A", "#F0B429", "#2F7FD0", "#2FA36B", "#F07A8C", "#8C5BC4", ORANGE])} stroke={INK} strokeWidth={2.5} />
                <path d={`M ${x + 6} ${y + 22} L ${x + 28} ${y + 22}`} stroke={WHITE} strokeWidth={3} opacity={0.7} />
              </g>;
            })}
            <path d={`M -92 ${-422 + r * 70} L 50 ${-422 + r * 70}`} stroke={METAL_D} strokeWidth={5} />
            {rep(range(4), (k) => <path d={`M ${-80 + k * 36} ${-424 + r * 70} q 6 -6 12 0 q 6 6 12 0`} fill="none" stroke={METAL_D} strokeWidth={2.5} />)}
          </g>)}
          {Glint(-84, -460, 0.8)}
          {Box(62, -496, 40, 260, dk(c, 0.2), { rx: 4, sw: 4, flat: true })}
          <rect x={68} y={-486} width={28} height={30} rx={3} fill="#0F2A18" stroke={INK} strokeWidth={3} />
          <text x={82} y={-465} textAnchor="middle" fontFamily="monospace" fontSize={16} fill="#7CFF8A" opacity={0.6 + 0.4 * Math.abs(Math.sin(t * 2))}>15</text>
          {rep(range(9), (i) => <rect x={68 + (i % 3) * 10} y={-442 + Math.floor(i / 3) * 16} width={7} height={11} rx={2} fill={CREAM} stroke={INK} strokeWidth={1.5} />)}
          <rect x={72} y={-380} width={20} height={36} rx={3} fill={INK} />
          {Box(-96, -110, 150, 56, dk(c, 0.45), { rx: 6, sw: 5 })}
          <path d="M -86 -96 L 44 -96" stroke={METAL} strokeWidth={5} />
          {Box(-115, -30, 230, 30, dk(c, 0.3), { rx: 4, sw: 5, flat: true })}
        </g>
      );
    } },
  "recycling-bins": { d: "row of three sorting bins: blue paper, green recyclables, yellow general waste (thùng rác phân loại)", r: "",
    g: { w: 400, h: 250 },
    b: () => (
      <g>
        {rep([[-130, "#2F7FD0"], [0, "#2FA36B"], [130, "#F0B429"]] as const, ([x, c], i) => <g>
          {Shape(`M ${x - 56} -210 L ${x + 56} -210 L ${x + 48} 0 L ${x - 48} 0 Z`, c, { hi: `M ${x - 44} -196 L ${x - 40} -20` })}
          {Box(x - 62, -238, 124, 32, dk(c, 0.15), { rx: 8, sw: 6 })}
          <rect x={x - 26} y={-226} width={52} height={10} rx={5} fill={INK} />
          <circle cx={x} cy={-120} r={30} fill={WHITE} stroke={INK} strokeWidth={4} />
          {i === 1
            ? rep([0, 120, 240], (a) => <path d="M 0 -18 L 14 6 L -14 6 Z" fill={c} transform={`translate(${x} -120) rotate(${a})`} />)
            : i === 0 ? <path d={`M ${x - 14} -136 L ${x + 14} -136 L ${x + 14} -104 L ${x - 14} -104 Z M ${x - 8} -128 L ${x + 8} -128 M ${x - 8} -120 L ${x + 8} -120`} fill="none" stroke={c} strokeWidth={4} />
            : <path d={`M ${x - 12} -132 L ${x + 12} -132 L ${x + 9} -104 L ${x - 9} -104 Z M ${x - 16} -132 L ${x + 16} -132`} fill="none" stroke={dk(c, 0.3)} strokeWidth={5} strokeLinejoin="round" />}
        </g>)}
      </g>
    ) },
  "lamp-bench": { d: "city park bench with wooden slats beside an old-style street lamp that glows at night (ghế đá công viên và đèn)", r: "seat seat_front chair",
    g: { w: 620, h: 780, seat: 120 },
    b: (t, v, night) => {
      const c = pick(v, [WOOD, "#3E7A54", "#8E3A2E"]);
      return (
        <g>
          {night && <path d="M 250 -700 L 420 0 L 80 0 Z" fill="#FFE9A8" opacity={0.14} />}
          {night && Glow(250, -700, 180, "#FFE29A", 1.1 + 0.05 * Math.sin(t * 7))}
          {Rod(250, 0, 250, -640, "#2A2E35", 18)}
          {Box(222, -50, 56, 50, "#2A2E35", { rx: 8, sw: 5 })}
          <path d="M 250 -640 L 210 -660 L 290 -660 Z" fill="#2A2E35" {...s} strokeWidth={5} />
          <path d="M 214 -664 L 286 -664 L 296 -740 L 204 -740 Z" fill={night ? "#FFF2B0" : "#E8EEF2"} {...s} strokeWidth={6} />
          <path d="M 250 -664 L 250 -740" stroke={INK} strokeWidth={3} />
          <path d="M 194 -740 L 306 -740 L 250 -780 Z" fill="#2A2E35" {...s} strokeWidth={6} />
          {rep([-230, 130], (x) => <g>
            <path d={`M ${x - 20} 0 L ${x} -120 L ${x + 20} 0`} fill="none" stroke={INK} strokeWidth={22} strokeLinejoin="round" />
            <path d={`M ${x - 20} 0 L ${x} -120 L ${x + 20} 0`} fill="none" stroke="#2A2E35" strokeWidth={10} strokeLinejoin="round" />
            {Rod(x, -120, x - 14, -300, "#2A2E35", 10)}
          </g>)}
          {rep([-300, -255, -210], (y) => Box(-280, y, 460, 24, c, { rx: 6, grain: "h", sw: 5 }))}
          {rep([-136, -112], (y) => Box(-280, y, 460, 22, c, { rx: 6, sw: 5 }))}
        </g>
      );
    } },
  "blinker-barrier": { d: "red-and-white striped roadworks barrier on A-frame legs with a blinking amber warning lamp (rào chắn công trình)", r: "",
    g: { w: 400, h: 330 },
    b: (t, _v, night) => {
      const on = Math.sin(t * 6) > 0;
      return (
        <g>
          {rep([-150, 150], (x) => <g>
            {Rod(x - 34, 0, x, -250, "#E6E1D8", 12)}{Rod(x + 34, 0, x, -250, "#E6E1D8", 12)}
            {Box(x - 44, -14, 88, 14, DARK, { rx: 4, sw: 4, flat: true })}
          </g>)}
          {Stripes(-190, -250, 380, 64, WHITE, "#D8322A")}
          {Stripes(-160, -120, 320, 40, WHITE, "#D8322A", 34, 5)}
          {Rod(-150, -250, -150, -272, DARK, 10)}
          {on && Glow(-150, -296, night ? 160 : 80, "#FFB02E", night ? 1.1 : 0.8)}
          <path d="M -176 -276 L -124 -276 L -128 -312 Q -150 -326 -172 -312 Z" fill={on ? "#FFC23A" : "#9A6A1E"} {...s} strokeWidth={5} />
          {on && <path d="M -162 -306 L -158 -286" stroke={WHITE} strokeWidth={4} strokeLinecap="round" opacity={0.8} />}
        </g>
      );
    } },
  "parcel-stack": { d: "stack of cardboard delivery parcels with tape and shipping labels (thùng hàng giao)", r: "",
    g: { w: 320, h: 340 },
    b: (_t, v) => {
      const st = pick(v, [0, 1, 2]);
      const boxes: [number, number, number, number][] = st === 0
        ? [[-150, -130, 170, 130], [30, -110, 120, 110], [-120, -250, 140, 120], [-0, -200, 100, 90]]
        : st === 1 ? [[-140, -150, 280, 150], [-110, -270, 150, 120], [50, -230, 80, 80], [-80, -335, 90, 65]]
        : [[-150, -110, 140, 110], [10, -140, 140, 140], [-130, -230, 120, 120], [30, -250, 100, 110]];
      return (
        <g>
          {rep(boxes, ([x, y, w, h], i) => {
            const c = pick(i + (v ?? 0), ["#C9915A", "#B98450", "#D6A46A"]);
            return <g>
              {Box(x, y, w, h, c, { rx: 3, sw: 6 })}
              <rect x={x + w / 2 - 10} y={y} width={20} height={h} fill="#E8D29A" opacity={0.85} />
              <path d={`M ${x + w / 2 - 10} ${y + 2} L ${x + w / 2 - 10} ${y + h - 2} M ${x + w / 2 + 10} ${y + 2} L ${x + w / 2 + 10} ${y + h - 2}`} stroke={dk(c, 0.3)} strokeWidth={2.5} />
              {w > 110 && <g><rect x={x + 12} y={y + 14} width={Math.min(54, w / 2 - 28)} height={34} fill={WHITE} stroke={INK} strokeWidth={3} />
                {rep([22, 30, 38], (yy, k) => <path d={`M ${x + 16} ${y + yy} L ${x + 16 + Math.min(44, w / 2 - 36) - k * 8} ${y + yy}`} stroke={INK} strokeWidth={2.5} />)}</g>}
              {i === 1 && <path d={`M ${x + w - 30} ${y + h - 22} L ${x + w - 30} ${y + h - 48} M ${x + w - 38} ${y + h - 40} L ${x + w - 30} ${y + h - 50} L ${x + w - 22} ${y + h - 40}`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />}
            </g>;
          })}
        </g>
      );
    } },
  "bike-share-dock": { d: "public bike-share station: a docking rail with rental bikes and a pay terminal with a screen (trạm xe đạp công cộng)", r: "",
    g: { w: 760, h: 440 },
    b: (t, v, night) => {
      const c = pick(v, ["#E8463A", "#2FA36B", "#F08A1E", "#1F6FB2"]);
      return (
        <g>
          {Box(-370, -30, 640, 30, "#5A6270", { rx: 8, sw: 5 })}
          {rep([-280, -90, 100], (x) => <g>{Box(x + 60, -110, 26, 84, "#4A4F58", { rx: 6, sw: 5 })}
            <circle cx={x + 73} cy={-90} r={5} fill={(Math.floor(t * 1.5) + x) % 2 ? "#4CFF7A" : "#2FA36B"} /></g>)}
          {rep([-280, -90, 100], (x) => Bike(x, c, 0.84))}
          {night && Glow(320, -320, 130, "#9FE6FF", 0.7)}
          {Box(280, -430, 90, 430, c, { rx: 12 })}
          <rect x={292} y={-404} width={66} height={84} rx={5} fill={night ? "#9FE6FF" : "#6FC3E8"} {...s} strokeWidth={4} />
          {label(325, -350, "BIKE", 18, WHITE)}
          {rep(range(6), (i) => <rect x={298 + (i % 3) * 18} y={-296 + Math.floor(i / 3) * 18} width={14} height={12} rx={2} fill={CREAM} stroke={INK} strokeWidth={2} />)}
          <rect x={300} y={-240} width={50} height={8} rx={4} fill={INK} />
        </g>
      );
    } },
  "parking-meter": { d: "street parking pay station with a blue P sign, a small solar panel and a ticket slot (máy thu phí đỗ xe)", r: "",
    g: { w: 180, h: 520 },
    b: (t, _v, night) => (
      <g>
        {Rod(0, 0, 0, -220, METAL_D, 26)}
        {Box(-70, -440, 140, 230, "#3A3F47", { rx: 14 })}
        <path d="M -78 -446 L 78 -446 L 70 -480 L -70 -480 Z" fill="#26323E" {...s} strokeWidth={5} />
        {rep([-40, 0, 40], (x) => <path d={`M ${x} -448 L ${x} -478`} stroke={METAL} strokeWidth={2} opacity={0.6} />)}
        {Box(-46, -520, 92, 70, "#1F5FB0", { rx: 10, sw: 5 })}
        {label(0, -467, "P", 52, WHITE)}
        {night && Glow(0, -390, 80, "#9FE6FF", 0.6)}
        <rect x={-46} y={-420} width={92} height={56} rx={5} fill={night ? "#9FE6FF" : "#6FC3E8"} {...s} strokeWidth={4} />
        <text x={0} y={-385} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={22} fill="#123">{`${10 + (Math.floor(t) % 50)}:00`}</text>
        {rep(range(4), (i) => <rect x={-44 + i * 24} y={-350} width={18} height={14} rx={3} fill={i === 3 ? "#2FA36B" : CREAM} stroke={INK} strokeWidth={2.5} />)}
        <rect x={-30} y={-318} width={60} height={8} rx={4} fill={INK} />
        <rect x={-18} y={-268} width={36} height={22} rx={4} fill={INK} />
        <rect x={-12} y={-260} width={24} height={20} fill={WHITE} stroke={INK} strokeWidth={2} />
      </g>
    ) },
  "city-map-board": { d: "city / park information map board on two posts with a 'you are here' dot (bảng bản đồ khu phố)", r: "",
    g: { w: 380, h: 580 },
    b: (t, v, night) => {
      const c = pick(v, ["#2E7D6B", "#3D6B8F", "#4A4F58"]);
      return (
        <g>
          {rep([-150, 150], (x) => Rod(x, 0, x, -300, c, 18))}
          {night && Glow(0, -400, 240, "#FFF6DC", 0.6)}
          {Box(-180, -570, 360, 290, c, { rx: 12 })}
          {label(0, -538, "MAP", 26, WHITE)}
          <rect x={-160} y={-524} width={320} height={226} rx={6} fill={night ? "#FFFBEA" : "#F3EEDC"} {...s} strokeWidth={5} />
          <path d="M -140 -470 Q -60 -500 -30 -440 Q 0 -390 -90 -360 Q -140 -340 -140 -380 Z" fill="#9CCB7C" stroke={INK} strokeWidth={3} />
          <path d="M 40 -524 Q 20 -440 90 -400 Q 140 -370 160 -330" fill="none" stroke={WATER} strokeWidth={18} />
          <path d="M -160 -410 L 160 -410 M -20 -524 L -20 -298 M 60 -470 L 160 -470" stroke={WHITE} strokeWidth={10} />
          <path d="M -160 -410 L 160 -410 M -20 -524 L -20 -298 M 60 -470 L 160 -470" stroke={INK} strokeWidth={2} strokeDasharray="8 8" opacity={0.5} />
          {rep([[-120, -320], [100, -340], [80, -500]] as const, ([x, y], i) => <rect x={x} y={y} width={34} height={24} rx={3} fill={pick(i, ["#F0B429", "#E8A0A0", "#B9C2CB"])} stroke={INK} strokeWidth={3} />)}
          <circle cx={-20} cy={-410} r={16 + 4 * Math.sin(t * 4)} fill={RED} opacity={0.35} />
          <circle cx={-20} cy={-410} r={10} fill={RED} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "bollard-chain": { d: "row of short black street bollards linked by a sagging chain (cột chắn xe vỉa hè)", r: "noblock",
    g: { w: 560, h: 200 },
    b: (_t, v) => {
      const c = pick(v, [DARK, "#5A6270", "#2E5A44"]);
      return (
        <g>
          {rep([-240, -80, 80], (x) => <path d={`M ${x + 20} -140 Q ${x + 80} -70 ${x + 140} -140`} fill="none" stroke={INK} strokeWidth={8} strokeDasharray="14 6" strokeLinecap="round" />)}
          {rep([-240, -80, 80, 240], (x) => <g>
            {Box(x - 24, -170, 48, 170, c, { rx: 10 })}
            <rect x={x - 24} y={-150} width={48} height={14} fill={pick(v, [YELLOW, WHITE, YELLOW], 4)} stroke={INK} strokeWidth={3} />
            <ellipse cx={x} cy={-172} rx={30} ry={12} fill={lt(c, 0.2)} {...s} strokeWidth={5} />
          </g>)}
        </g>
      );
    } },
  "pharmacy-shopfront": { d: "small pharmacy front with a glowing green cross, shelves of medicine boxes behind glass and a counter (nhà thuốc)", r: "blocking",
    g: { w: 760, h: 720 },
    b: (t, _v, night) => {
      const pulse = 0.75 + 0.25 * Math.sin(t * 3);
      return (
        <g>
          {night && Glow(0, -300, 420, "#E8FFF0", 0.5)}
          {Box(-370, -600, 740, 600, "#F2F2EC", { rx: 4 })}
          {Box(-380, -660, 760, 80, "#1F8A4C", { rx: 8 })}
          {label(40, -604, "NHÀ THUỐC", 48, WHITE)}
          <g transform="translate(-300 -620)">
            {Glow(0, 0, night ? 110 : 60, "#4CFF7A", (night ? 1 : 0.5) * pulse)}
            <path d="M -14 -42 L 14 -42 L 14 -14 L 42 -14 L 42 14 L 14 14 L 14 42 L -14 42 L -14 14 L -42 14 L -42 -14 L -14 -14 Z" fill={night ? "#7CFF9A" : "#2FC46A"} {...s} strokeWidth={6} />
          </g>
          <rect x={-340} y={-560} width={680} height={400} fill={night ? "#FFFBEA" : "#E4F2F4"} {...s} strokeWidth={6} />
          {rep([-470, -380, -290], (y) => <g>
            <path d={`M -330 ${y + 36} L 330 ${y + 36}`} stroke={WOOD_D} strokeWidth={7} />
            {rep(range(16), (k) => { const h = 30 + ((k * 13 + y) % 3) * 8; return <rect x={-322 + k * 41} y={y + 36 - h} width={32} height={h} rx={3} fill={pick(k + y, [WHITE, "#F0B429", "#7FC0E0", "#F07A8C", "#9CCB7C", "#E8463A"])} stroke={INK} strokeWidth={2.5} />; })}
          </g>)}
          {Glint(-320, -520, 1)}{Glint(250, -520, 0.8)}
          {Box(-340, -160, 680, 160, "#2FA36B", { rx: 6 })}
          {Box(-350, -176, 700, 24, WHITE, { rx: 6, sw: 5 })}
          <path d="M -12 -120 L 12 -120 L 12 -96 L 36 -96 L 36 -72 L 12 -72 L 12 -48 L -12 -48 L -12 -72 L -36 -72 L -36 -96 L -12 -96 Z" fill={WHITE} stroke={INK} strokeWidth={4} />
        </g>
      );
    } },
  // ── park ──────────────────────────────────────────────────────────────────────────────────────────────────────
  "spiral-slide": { d: "playground tower with a roof, a ladder and a twisting slide (cầu trượt xoắn)", r: "blocking",
    g: { w: 620, h: 660, top: 380 },
    b: (_t, v) => {
      const c = pick(v, PLAY), sl = pick(v, PLAY, 5) === c ? YELLOW : pick(v, PLAY, 5);
      return (
        <g>
          {rep([-280, -120], (x) => Rod(x, 0, x, -560, c, 18))}
          <path d="M -310 -560 L -90 -560 L -200 -660 Z" fill={pick(v, ["#E8463A", "#2F7FD0", "#F0B429"], 2)} {...s} />
          <path d="M -250 -560 L -200 -660 M -150 -560 L -200 -660" stroke={INK} strokeWidth={3} opacity={0.5} />
          {Box(-300, -390, 200, 24, WOOD, { rx: 4, grain: "h", sw: 6 })}
          {rep([-380, -300, -230], (y) => <path d={`M -280 ${y - 120} L -120 ${y - 120}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />)}
          {rep([-380, -300, -230], (y) => <path d={`M -280 ${y - 120} L -120 ${y - 120}`} stroke={lt(c, 0.3)} strokeWidth={6} strokeLinecap="round" />)}
          {/* ladder on the left */}
          {Rod(-330, 0, -290, -380, METAL_D, 10)}{Rod(-250, 0, -260, -380, METAL_D, 10)}
          {rep(range(5), (i) => <path d={`M ${-326 + i * 7} ${-60 - i * 70} L ${-252 - i * 2} ${-60 - i * 70}`} stroke={INK} strokeWidth={9} strokeLinecap="round" />)}
          {/* slide */}
          {rep([[INK, 80], [sl, 62]] as const, ([col, w]) => <path d="M -110 -370 C 160 -400 250 -300 110 -250 C -20 -205 30 -110 170 -80 Q 250 -60 290 -24" fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" />)}
          <path d="M -100 -392 C 160 -420 270 -300 120 -270 C 0 -230 40 -130 176 -100 Q 250 -86 296 -46" fill="none" stroke={lt(sl, 0.45)} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
          {Rod(120, -250, 120, 0, METAL_D, 12)}
        </g>
      );
    } },
  "jet-fountain": { d: "round park fountain: a stone basin, a two-tier bowl and a jet of water splashing down, coloured lights at night (đài phun nước)", r: "blocking",
    g: { w: 660, h: 560 },
    b: (t, _v, night) => {
      const jet = 470 + 14 * Math.sin(t * 5);
      return (
        <g>
          {night && Glow(0, -200, 380, "#7FD3FF", 0.5)}
          {/* falling sheets from the upper bowl, animated dashes */}
          {rep([-1, 1], (d) => <path d={`M ${d * 120} -250 Q ${d * 190} -230 ${d * 210} -110`} fill="none" stroke={WATER} strokeWidth={14} strokeDasharray="30 16" strokeDashoffset={-t * 90} opacity={0.85} />)}
          {rep([-1, 1], (d) => <path d={`M ${d * 10} -${jet} Q ${d * 80} -${jet + 30} ${d * 110} -270`} fill="none" stroke={WATER} strokeWidth={10} strokeDasharray="24 14" strokeDashoffset={-t * 110} opacity={0.9} />)}
          <path d={`M -14 -270 L -8 -${jet} Q 0 -${jet + 16} 8 -${jet} L 14 -270 Z`} fill={lt(WATER, 0.35)} stroke={INK} strokeWidth={4} />
          {rep(range(8), (i) => { const p = (t * 0.9 + i / 8) % 1, d = i % 2 ? 1 : -1, x = d * (30 + i * 12) * p, y = -jet + 60 + p * 180 + 220 * p * p;
            return <circle cx={x} cy={Math.min(-260, y)} r={6} fill={lt(WATER, 0.3)} stroke={INK} strokeWidth={2} opacity={1 - p * 0.5} />; })}
          {/* basin */}
          <ellipse cx={0} cy={-96} rx={300} ry={42} fill={night ? "#3C7FA8" : WATER} {...s} />
          {rep(range(3), (i) => { const k = (t * 0.6 + i / 3) % 1; return <ellipse cx={0} cy={-96} rx={60 + k * 200} ry={9 + k * 26} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.7 * (1 - k)} />; })}
          {Shape("M -320 -100 L 320 -100 L 300 0 L -300 0 Z", "#C9C3B6", { shade: "M -310 -40 L 310 -40 L 300 0 L -300 0 Z", hi: "M -300 -84 L 300 -84" })}
          {rep([-220, -80, 60, 200], (x) => <path d={`M ${x} -100 L ${x - 4} 0`} stroke={INK} strokeWidth={3} opacity={0.5} />)}
          {night && rep([-200, 0, 200], (x, i) => Glow(x, -70, 60, pick(i, ["#FF6AD5", "#6AE0FF", "#FFE06A"]), 0.9))}
          {/* column + upper bowl */}
          {Shape("M -36 -110 L 36 -110 L 26 -240 L -26 -240 Z", "#B6B0A3")}
          {Shape("M -140 -262 Q 0 -232 140 -262 Q 120 -210 0 -206 Q -120 -210 -140 -262 Z", "#C9C3B6", { hi: "M -110 -250 Q 0 -230 110 -250" })}
          <ellipse cx={0} cy={-262} rx={140} ry={20} fill={night ? "#3C7FA8" : WATER} {...s} strokeWidth={6} />
        </g>
      );
    } },
  "planter-box": { d: "long concrete planter box full of flowers and leafy plants on a pavement (bồn hoa)", r: "",
    g: { w: 400, h: 260 },
    b: (t, v) => {
      const fc = pick(v, ["#E8463A", "#F0B429", "#F07A8C", "#8C5BC4"]);
      return (
        <g>
          {rep([-150, -90, -30, 30, 90, 150], (x, i) => <path d={`M ${x} -110 q ${sway(t, 4, i) - 30} -60 ${-20 + sway(t, 6, i)} -120`} fill="none" stroke={LEAF_D} strokeWidth={8} strokeLinecap="round" />)}
          {rep([-160, -100, -40, 20, 80, 140, 175], (x, i) => <ellipse cx={x} cy={-130 - (i % 2) * 20} rx={44} ry={34} fill={i % 2 ? LEAF : LEAF_D} {...s} strokeWidth={5} />)}
          {rep([-150, -95, -40, 15, 70, 125, 165], (x, i) => <g transform={`translate(${x + sway(t, 2, i)} ${-170 - (i % 3) * 22})`}>
            {rep(range(5), (k) => <circle cx={10 * Math.cos(k * 1.26)} cy={10 * Math.sin(k * 1.26)} r={10} fill={i % 3 === 2 ? WHITE : fc} stroke={INK} strokeWidth={3} />)}
            <circle cx={0} cy={0} r={6} fill={YELLOW} stroke={INK} strokeWidth={2.5} />
          </g>)}
          {Box(-200, -120, 400, 120, "#B6B0A3", { rx: 6 })}
          {Box(-210, -130, 420, 22, "#CFC9BC", { rx: 6, sw: 5 })}
        </g>
      );
    } },
  "park-gym": { d: "outdoor park exercise machine (air walker) with swinging foot pedals and hand grips (máy tập thể dục ngoài trời)", r: "beside",
    g: { w: 400, h: 560 },
    b: (t, v) => {
      const c = pick(v, ["#F0B429", "#2F7FD0", "#2FA36B", "#E8463A"]), c2 = pick(v, ["#2F7FD0", "#F0B429", "#E8463A", "#2FA36B"]);
      const a = 18 * Math.sin(t * 1.8);
      return (
        <g>
          {Box(-170, -16, 340, 16, "#8A8F96", { rx: 4, sw: 5, flat: true })}
          {Rod(-150, 0, 0, -470, c, 22)}{Rod(150, 0, 0, -470, c, 22)}
          {Rod(0, -470, 0, -540, c, 22)}
          {Rod(-80, -510, 80, -510, c2, 14)}
          {rep([-80, 80], (x) => <rect x={x - 12} y={-524} width={24} height={34} rx={8} fill={DARK} stroke={INK} strokeWidth={4} />)}
          {rep([1, -1], (d) => <g transform={`rotate(${a * d} 0 -440)`}>
            {Rod(d * 12, -440, d * 12, -90, c2, 14)}
            {Box(d * 12 - 50, -96, 100, 22, DARK, { rx: 8, sw: 5 })}
          </g>)}
          <circle cx={0} cy={-440} r={16} fill={METAL} {...s} strokeWidth={5} />
          {Box(-60, -380, 120, 40, WHITE, { rx: 6, sw: 4 })}
          <path d="M -40 -360 L 40 -360" stroke={c2} strokeWidth={6} strokeLinecap="round" />
        </g>
      );
    } },
  "playground-spinner": { d: "playground merry-go-round: a slowly turning disc with grab handles (đu quay tay)", r: "blocking",
    g: { w: 540, h: 230 },
    b: (t) => {
      const a0 = t * 0.9;
      const handles = range(6).map((i) => { const a = a0 + (i * Math.PI) / 3; return { x: 200 * Math.cos(a), z: Math.sin(a), i }; });
      const handle = (h: { x: number; z: number; i: number }) => <g>
        {Rod(h.x * 0.92, -120 + h.z * 40, h.x * 0.55, -210 + h.z * 26, pick(h.i, PLAY), 10)}
        {Rod(h.x * 0.55, -210 + h.z * 26, 0, -216, pick(h.i, PLAY), 10)}
      </g>;
      return (
        <g>
          <ellipse cx={0} cy={-30} rx={120} ry={22} fill={DARK} {...s} strokeWidth={6} />
          {rep(handles.filter((h) => h.z < 0), handle)}
          <path d="M -250 -120 L -250 -90 Q 0 -30 250 -90 L 250 -120 Z" fill="#B9C2CB" {...s} />
          <ellipse cx={0} cy={-120} rx={250} ry={56} fill="#E8463A" {...s} />
          {rep(range(6), (i) => { const a = a0 + (i * Math.PI) / 3 + Math.PI / 6, x = 250 * Math.cos(a), y = -120 + 56 * Math.sin(a); return <path d={`M 0 -120 L ${x} ${y}`} stroke={INK} strokeWidth={4} />; })}
          <ellipse cx={0} cy={-120} rx={150} ry={34} fill="none" stroke={YELLOW} strokeWidth={10} opacity={0.8} />
          <ellipse cx={0} cy={-120} rx={150} ry={34} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
          {rep(handles.filter((h) => h.z >= 0), handle)}
          {Rod(0, -216, 0, -150, METAL_D, 14)}
          <circle cx={0} cy={-220} r={16} fill={YELLOW} {...s} strokeWidth={5} />
        </g>
      );
    } },
  "drinking-fountain": { d: "public drinking water fountain on a pedestal with a little arc of water (vòi nước uống công cộng)", r: "",
    g: { w: 180, h: 380 },
    b: (t) => (
      <g>
        {Shape("M -44 0 L 44 0 L 34 -280 L -34 -280 Z", "#8A8F96", { shade: "M 10 0 L 44 0 L 34 -280 L 18 -280 Z", hi: "M -26 -270 L -32 -20" })}
        {Shape("M -78 -300 Q -78 -262 0 -258 Q 78 -262 78 -300 Z", METAL, { hi: "M -60 -294 Q 0 -280 60 -294" })}
        <ellipse cx={0} cy={-300} rx={78} ry={16} fill={lt(METAL, 0.2)} {...s} strokeWidth={5} />
        {Box(-20, -322, 26, 22, METAL_D, { rx: 4, sw: 4 })}
        <path d={`M 0 -320 Q 30 ${-366 - 4 * Math.sin(t * 6)} 56 -302`} fill="none" stroke={WATER} strokeWidth={8} strokeDasharray="14 6" strokeDashoffset={-t * 60} strokeLinecap="round" />
        <rect x={30} y={-200} width={20} height={30} rx={6} fill={METAL_D} {...s} strokeWidth={4} />
      </g>
    ) },
  "climbing-dome": { d: "playground climbing dome of colourful metal bars (khung leo mái vòm)", r: "blocking",
    g: { w: 560, h: 320, top: 290 },
    b: (_t, v) => {
      const c = pick(v, PLAY), c2 = pick(v, PLAY, 7) === c ? YELLOW : pick(v, PLAY, 7);
      const R = 260, H = 290;
      const bar = (d: string, col: string) => <g><path d={d} fill="none" stroke={INK} strokeWidth={20} strokeLinecap="round" /><path d={d} fill="none" stroke={col} strokeWidth={9} strokeLinecap="round" /></g>;
      return (
        <g>
          {rep([0.33, 0.66], (u, i) => { const ry = R * Math.sqrt(1 - u * u), y = -H * u; return bar(`M ${-ry} ${y} A ${ry} ${ry * 0.22} 0 0 1 ${ry} ${y}`, i ? c2 : c); })}
          {rep([-0.85, -0.5, 0, 0.5, 0.85], (k, i) => bar(`M ${k * R} 0 Q ${k * R * 1.08} ${-H * 1.02} 0 ${-H}`, i % 2 ? c2 : c))}
          {rep([-0.85, -0.5, 0.5, 0.85], (k, i) => bar(`M ${k * R} 0 Q ${k * R * 0.55} ${-H * 0.9} 0 ${-H}`, i % 2 ? c : c2))}
          {bar(`M ${-R} 0 Q ${-R} ${-H * 1.3} 0 ${-H} Q ${R} ${-H * 1.3} ${R} 0`, c)}
          {rep([0.33, 0.66], (u, i) => { const ry = R * Math.sqrt(1 - u * u), y = -H * u; return bar(`M ${-ry} ${y} A ${ry} ${ry * 0.22} 0 0 0 ${ry} ${y}`, i ? c2 : c); })}
          {bar(`M ${-R} 0 L ${R} 0`, c2)}
        </g>
      );
    } },
  "spring-rider": { d: "playground spring rider shaped like a duck, rocking on a big coil spring (thú nhún)", r: "seat seat_front",
    g: { w: 280, h: 330, seat: 170 },
    b: (t, v) => {
      const c = pick(v, [YELLOW, "#E8463A", "#2F7FD0", "#2FA36B"]);
      const a = 7 * Math.sin(t * 2.2);
      return (
        <g>
          {Box(-80, -14, 160, 14, "#8A8F96", { rx: 4, sw: 4, flat: true })}
          <g transform={`rotate(${a * 0.5} 0 -10)`}>
            {rep(range(6), (i) => <ellipse cx={0} cy={-26 - i * 18} rx={30} ry={9} fill="none" stroke={INK} strokeWidth={10} />)}
            {rep(range(6), (i) => <ellipse cx={0} cy={-26 - i * 18} rx={30} ry={9} fill="none" stroke={METAL} strokeWidth={5} />)}
          </g>
          <g transform={`rotate(${a} 0 -120)`}>
            {Shape("M -120 -150 Q -130 -200 -80 -200 L 60 -190 Q 100 -190 100 -150 Q 90 -118 0 -118 Q -110 -118 -120 -150 Z", c, { hi: "M -100 -186 L 40 -180" })}
            {Shape("M 60 -190 Q 50 -290 110 -290 Q 160 -288 150 -240 Q 140 -200 100 -180 Z", c)}
            <path d="M 146 -262 L 186 -254 L 146 -240 Z" fill={ORANGE} {...s} strokeWidth={5} />
            <circle cx={120} cy={-262} r={7} fill={INK} />
            {Rod(96, -230, 136, -230, DARK, 8)}
            <path d="M -40 -170 Q -10 -150 20 -170" fill="none" stroke={dk(c, 0.3)} strokeWidth={6} strokeLinecap="round" />
            {Rod(-30, -120, -60, -94, DARK, 8)}
          </g>
        </g>
      );
    } },
  // ── school ────────────────────────────────────────────────────────────────────────────────────────────────────
  "school-blackboard": { d: "big wall-mounted classroom blackboard with chalk writing, a chalk tray and a duster (bảng đen trên tường)", r: "noblock bg_furniture",
    g: { w: 760, h: 560 },
    b: (_t, v) => {
      const bd = pick(v, ["#24453A", "#2A2E35", "#1F4F48"]);
      const lines = pick(v, [["Thứ Hai", "Bài 5: Phép cộng", "12 + 7 = 19"], ["Tiếng Việt", "Chính tả", "con mèo — cái cây"], ["Lịch sử", "Bài 3", "năm 938"]], 2);
      return (
        <g>
          {Box(-370, -560, 740, 360, WOOD, { rx: 6, grain: "h" })}
          <rect x={-346} y={-538} width={692} height={316} rx={4} fill={bd} {...s} strokeWidth={5} />
          <path d="M -320 -510 L -200 -500 M 140 -260 L 300 -250" stroke={WHITE} strokeWidth={22} opacity={0.08} strokeLinecap="round" />
          {rep(lines, (ln, i) => <text x={i === 0 ? 0 : -300} y={-488 + i * 80} textAnchor={i === 0 ? "middle" : "start"} fontFamily="'Comic Sans MS', 'Chalkboard', cursive" fontSize={i === 0 ? 40 : 50} fill="#F4F1EA" opacity={0.9}>{ln}</text>)}
          <path d="M -300 -476 L 300 -476" stroke="#F4F1EA" strokeWidth={3} opacity={0.5} strokeDasharray="4 10" />
          <g transform="translate(240 -340)" opacity={0.85}>
            <circle cx={0} cy={0} r={34} fill="none" stroke={YELLOW} strokeWidth={5} />
            {rep(range(8), (k) => <path d={`M ${44 * Math.cos(k * 0.785)} ${44 * Math.sin(k * 0.785)} L ${60 * Math.cos(k * 0.785)} ${60 * Math.sin(k * 0.785)}`} stroke={YELLOW} strokeWidth={5} strokeLinecap="round" />)}
          </g>
          {Box(-360, -204, 720, 18, WOOD_D, { rx: 4, sw: 5 })}
          {rep([[-250, WHITE], [-220, "#F07A8C"], [-190, YELLOW]] as const, ([x, col]) => <rect x={x} y={-216} width={22} height={10} rx={4} fill={col} stroke={INK} strokeWidth={2.5} />)}
          {Box(160, -228, 80, 24, "#3A3F47", { rx: 4, sw: 4 })}
          <rect x={164} y={-212} width={72} height={8} fill={CREAM} opacity={0.8} />
        </g>
      );
    } },
  "school-drum": { d: "the big red school drum on a wooden stand, struck to start and end lessons (trống trường)", r: "beside",
    g: { w: 380, h: 470 },
    b: (t) => {
      const hit = Math.max(0, Math.sin(t * 3)) ** 8;
      return (
        <g>
          {Rod(-150, 0, -120, -340, WOOD_D, 18)}{Rod(150, 0, 120, -340, WOOD_D, 18)}
          {Rod(-150, -60, 150, -60, WOOD_D, 14)}
          <g transform={`translate(0 -250) scale(${1 + hit * 0.02})`}>
            <ellipse cx={-150} cy={0} rx={36} ry={150} fill={CREAM} {...s} />
            {Shape("M -150 -150 Q 0 -190 150 -150 L 150 150 Q 0 190 -150 150 Z", "#C8352E", { shade: "M -150 90 Q 0 130 150 90 L 150 150 Q 0 190 -150 150 Z", hi: "M -120 -150 Q 0 -178 120 -150" })}
            {rep([-110, 110], (y) => <path d={`M -150 ${y} Q 0 ${y + (y < 0 ? -30 : 30)} 150 ${y}`} fill="none" stroke={GOLD} strokeWidth={10} />)}
            {rep([-110, 110], (y) => rep(range(7), (k) => <circle cx={-120 + k * 40} cy={y + (y < 0 ? -1 : 1) * (26 - Math.abs(k - 3) * 3)} r={5} fill={GOLD} stroke={INK} strokeWidth={2} />))}
            <ellipse cx={150} cy={0} rx={36} ry={150} fill={CREAM} {...s} />
            <ellipse cx={150} cy={0} rx={20} ry={90} fill="none" stroke={dk(CREAM, 0.2)} strokeWidth={4} />
            {hit > 0.2 && rep([-1, 0, 1], (d) => <path d={`M ${200 + 10 * hit} ${d * 50} l ${30 * hit} ${d * 14}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />)}
          </g>
          <g transform={`rotate(${-20 + hit * 20} 150 -60)`}>{Rod(150, -60, 210, -250, WOOD_L, 12)}<circle cx={212} cy={-256} r={14} fill={RED} {...s} strokeWidth={4} /></g>
        </g>
      );
    } },
  "school-bike-shed": { d: "school bicycle shed: a corrugated roof on posts with a row of parked bikes underneath (nhà để xe học sinh)", r: "blocking",
    g: { w: 900, h: 560, cover: true },
    b: (_t, v) => {
      const roof = pick(v, ["#4F7A9A", "#2E7D6B", "#A9553E"]);
      return (
        <g>
          {rep([-410, 0, 410], (x) => Rod(x, 0, x, -470, METAL_D, 16))}
          {Shape("M -450 -560 L 450 -520 L 450 -478 L -450 -514 Z", roof)}
          {rep(range(18), (i) => <path d={`M ${-440 + i * 50} ${-556 + i * 2} L ${-440 + i * 50} ${-514 + i * 2}`} stroke={dk(roof, 0.3)} strokeWidth={5} />)}
          {rep([-300, -120, 60, 240], (x, i) => Bike(x, pick(i + (v ?? 0), ["#E8463A", "#2F7FD0", "#F07A8C", "#2FA36B", "#F0B429", DARK]), 0.9, i % 2 === 0))}
        </g>
      );
    } },
  // ── office ────────────────────────────────────────────────────────────────────────────────────────────────────
  "flip-chart": { d: "office flip chart on a tripod easel with a bar chart drawn on the pad and a marker on the tray", r: "",
    g: { w: 280, h: 580 },
    b: (_t, v) => {
      const c = pick(v, ["#2F7FD0", "#E8463A", "#2FA36B"]);
      return (
        <g>
          {Rod(-110, 0, -60, -540, METAL_D, 10)}{Rod(110, 0, 60, -540, METAL_D, 10)}{Rod(0, -20, 0, -300, METAL_D, 10)}
          {Box(-130, -570, 260, 26, "#3A3F47", { rx: 6, sw: 5 })}
          {Box(-120, -548, 240, 300, WHITE, { rx: 3, flat: true })}
          <path d="M -120 -260 L -116 -248 L 120 -248 L 116 -260" fill={CREAM} {...s} strokeWidth={4} />
          {label(0, -510, "Q4", 30, INK)}
          <path d="M -90 -280 L -90 -490 M -90 -280 L 96 -280" stroke={INK} strokeWidth={5} />
          {rep([60, 110, 90, 160], (h, i) => <rect x={-70 + i * 42} y={-282 - h} width={28} height={h} fill={pick(i, [c, YELLOW, "#2FA36B", "#E8463A"])} stroke={INK} strokeWidth={3} />)}
          <path d="M -60 -360 L -12 -400 L 30 -380 L 84 -460" fill="none" stroke={RED} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M 84 -460 L 66 -456 M 84 -460 L 82 -442" stroke={RED} strokeWidth={5} strokeLinecap="round" />
          {Box(-120, -246, 240, 14, "#3A3F47", { rx: 4, sw: 4 })}
          <rect x={20} y={-262} width={50} height={14} rx={5} fill={c} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "conference-tv-stand": { d: "big screen on a rolling stand showing a video call grid of faces, for meetings (màn hình họp trực tuyến)", r: "",
    g: { w: 440, h: 560 },
    b: (t, _v, night) => (
      <g>
        {Rod(0, -40, 0, -300, METAL_D, 22)}
        {Rod(-140, -30, 140, -30, DARK, 18)}
        {rep([-140, 140], (x) => <circle cx={x} cy={-12} r={12} fill={DARK} {...s} strokeWidth={4} />)}
        {Glow(0, -420, night ? 280 : 160, "#9FD0FF", night ? 0.8 : 0.4)}
        {Box(-210, -540, 420, 250, "#1E2228", { rx: 12 })}
        {rep(range(6), (i) => {
          const x = -190 + (i % 3) * 128, y = -522 + Math.floor(i / 3) * 106, talking = Math.floor(t / 2) % 6 === i;
          const skin = pick(i, ["#F1C9A5", "#D9A37A", "#A8714F", "#F5D6BA"]), bg = pick(i, ["#5A7A9A", "#7A9A6A", "#9A7A5A", "#6A5A8A"], 3);
          return <g>
            <rect x={x} y={y} width={120} height={98} rx={6} fill={bg} stroke={talking ? "#4CFF7A" : INK} strokeWidth={talking ? 5 : 3} />
            <path d={`M ${x + 26} ${y + 98} Q ${x + 60} ${y + 52} ${x + 94} ${y + 98} Z`} fill={pick(i, ["#E8463A", "#2F7FD0", WHITE, "#2FA36B", DARK, YELLOW], 1)} stroke={INK} strokeWidth={3} />
            <circle cx={x + 60} cy={y + 42} r={20} fill={skin} stroke={INK} strokeWidth={3} />
            <path d={`M ${x + 40} ${y + 36} Q ${x + 60} ${y + 12} ${x + 80} ${y + 36}`} fill={DARK} />
          </g>;
        })}
        <circle cx={0} cy={-532} r={4} fill="#4CFF7A" />
      </g>
    ) },
  "desk-printer": { d: "office laser printer on a small cabinet, a page sliding out and a blinking status light (máy in văn phòng)", r: "",
    g: { w: 320, h: 420 },
    b: (t) => {
      const p = (t * 0.5) % 1, out = Math.min(1, p * 1.6);
      return (
        <g>
          {Box(-130, -230, 260, 230, "#7A818C", { rx: 6 })}
          {rep([-160, -80], (y) => <g><path d={`M -120 ${y} L 120 ${y}`} stroke={INK} strokeWidth={5} /><rect x={-24} y={y - 34} width={48} height={10} rx={4} fill={INK} /></g>)}
          {Box(-140, -380, 280, 150, "#E6E6E0", { rx: 14 })}
          <rect x={-110} y={-380} width={200} height={22} rx={6} fill="#C9C9C2" {...s} strokeWidth={4} />
          <rect x={-100} y={-300} width={200} height={14} rx={6} fill={INK} />
          <path d={`M -86 -296 L 86 -296 L ${86 + out * 10} ${-296 + out * 50} L ${-86 + out * 10} ${-296 + out * 50} Z`} fill={WHITE} stroke={INK} strokeWidth={3} opacity={p < 0.95 ? 1 : 0} />
          {Box(60, -360, 64, 34, "#3A3F47", { rx: 5, sw: 4 })}
          <circle cx={76} cy={-343} r={6} fill={Math.sin(t * 5) > 0 ? "#4CFF7A" : "#1A4A26"} stroke={INK} strokeWidth={2} />
          <rect x={90} y={-350} width={26} height={14} rx={2} fill="#6FC3E8" stroke={INK} strokeWidth={2} />
          {Box(-120, -256, 240, 26, "#D2D2CA", { rx: 4, sw: 4 })}
        </g>
      );
    } },
  "snake-plant-pot": { d: "tall snake plant (lưỡi hổ) in a modern ceramic pot, office / lobby corner plant", r: "",
    g: { w: 220, h: 440 },
    b: (t, v) => {
      const pot = pick(v, [WHITE, "#2A2E35", "#C9915A", "#3E7A54"]);
      const leaves: [number, number, number][] = [[-60, -330, -14], [-30, -420, -5], [0, -380, 2], [30, -440, 6], [56, -340, 15], [-10, -300, -2]];
      return (
        <g>
          {rep(leaves, ([x, h, a], i) => <g transform={`rotate(${a + sway(t, 1, i)} ${x * 0.5} -150)`}>
            {Shape(`M ${x * 0.5 - 14} -150 Q ${x - 26} ${(h - 150) / 2 - 60} ${x} ${h} Q ${x + 26} ${(h - 150) / 2 - 60} ${x * 0.5 + 14} -150 Z`, i % 2 ? LEAF_D : "#3F7A3A", { sw: 5 })}
            <path d={`M ${x * 0.5 - 10} -160 Q ${x - 20} ${(h - 150) / 2 - 60} ${x} ${h + 6}`} fill="none" stroke="#D9C24A" strokeWidth={4} opacity={0.8} />
            {rep([0.3, 0.5, 0.7], (u) => <path d={`M ${x * (0.5 + u * 0.5) - 10} ${-150 + (h + 150) * u} q 10 -6 20 0`} fill="none" stroke={LEAF_L} strokeWidth={3} opacity={0.7} />)}
          </g>)}
          {Shape("M -90 -170 L 90 -170 L 70 -10 Q 0 6 -70 -10 Z", pot, { hi: "M -74 -150 L -62 -30", shade: "M 40 -170 L 90 -170 L 70 -10 L 36 -6 Z" })}
          {Box(-96, -184, 192, 22, lt(pot, 0.1), { rx: 6, sw: 5 })}
        </g>
      );
    } },
  "standing-desk": { d: "office standing desk with a monitor, keyboard and a coffee mug (stand behind it to work)", r: "counter table_set",
    g: { w: 420, h: 560, seat: 150, front: true },
    b: (t, _v, night) => (
      <g>
        {Rod(0, -320, 0, -380, METAL_D, 14)}
        {Glow(0, -460, night ? 200 : 100, "#9FD0FF", night ? 0.7 : 0.35)}
        {Box(-130, -550, 260, 170, "#1E2228", { rx: 8 })}
        <rect x={-116} y={-536} width={232} height={142} rx={4} fill={night ? "#9FD0FF" : "#6FA8D8"} />
        {rep(range(5), (i) => <rect x={-100} y={-520 + i * 24} width={60 + ((i * 53 + Math.floor(t * 2) * 17) % 120)} height={10} rx={5} fill={WHITE} opacity={0.7} />)}
        <rect x={-116} y={-536} width={232} height={142} rx={4} fill="none" stroke={INK} strokeWidth={4} />
        {Glint(-100, -420, 0.6)}
      </g>
    ),
    f: (t) => (
      <g>
        {rep([-160, 160], (x) => <g>{Rod(x, -300, x, -40, METAL_D, 22)}{Rod(x - 50, -12, x + 50, -12, DARK, 16)}</g>)}
        {Box(-200, -330, 400, 28, "#D9B488", { rx: 6, grain: "h" })}
        {Box(-80, -350, 160, 20, "#3A3F47", { rx: 5, sw: 4 })}
        {rep(range(8), (i) => <rect x={-72 + i * 18} y={-345} width={12} height={8} rx={2} fill="#7A818C" />)}
        {Box(110, -392, 46, 62, WHITE, { rx: 6, sw: 5 })}
        <path d="M 156 -380 Q 180 -370 156 -350" fill="none" stroke={INK} strokeWidth={6} />
        <g opacity={0.6}>{rep([-1, 1], (d) => <path d={`M ${133 + d * 8} -400 q ${6 * Math.sin(t * 2 + d)} -18 0 -36`} fill="none" stroke="#E4E4E4" strokeWidth={5} strokeLinecap="round" />)}</g>
      </g>
    ) },
  // ── hospital ──────────────────────────────────────────────────────────────────────────────────────────────────
  "medical-cart": { d: "hospital medical trolley with coloured drawers, bottles, a kidney tray and gauze on top (xe đẩy dụng cụ y tế)", r: "beside",
    g: { w: 300, h: 400 },
    b: (_t, v) => {
      const c = pick(v, ["#2F7FD0", "#E8463A", "#2FA36B"]);
      return (
        <g>
          {rep([-110, 110], (x) => <g>{Rod(x, -40, x, -300, METAL, 12)}<circle cx={x} cy={-18} r={18} fill={DARK} {...s} strokeWidth={5} /></g>)}
          {Box(-130, -300, 260, 22, METAL, { rx: 6, sw: 5 })}
          {rep(range(4), (i) => <g>
            {Box(-100, -270 + i * 52, 200, 46, i === 0 ? WHITE : pick(i + (v ?? 0), [c, "#F0B429", "#E8463A", "#2FA36B"]), { rx: 5, sw: 5 })}
            <rect x={-24} y={-254 + i * 52} width={48} height={10} rx={5} fill={METAL_D} stroke={INK} strokeWidth={2.5} />
          </g>)}
          {Box(-130, -66, 260, 18, METAL, { rx: 6, sw: 5 })}
          {rep([[-90, 70, "#F4F1EA"], [-55, 90, "#7FC0E0"], [-20, 60, "#E8A040"]] as const, ([x, h, col]) => <g>
            <rect x={x - 14} y={-300 - h} width={28} height={h} rx={6} fill={col} {...s} strokeWidth={4} />
            <rect x={x - 8} y={-300 - h - 12} width={16} height={14} rx={3} fill={DARK} stroke={INK} strokeWidth={3} />
          </g>)}
          <path d="M 20 -304 Q 20 -340 70 -336 Q 110 -334 110 -304 Q 80 -316 64 -310 Q 48 -304 20 -304 Z" fill={METAL} {...s} strokeWidth={4} />
          <rect x={60} y={-330} width={40} height={20} rx={4} fill={WHITE} stroke={INK} strokeWidth={3} />
          {Rod(130, -290, 150, -300, METAL_D, 8)}
        </g>
      );
    } },
  "waiting-chairs": { d: "row of three linked plastic waiting-room chairs on a metal beam (ghế chờ bệnh viện / sân bay)", r: "seat seat_front chair",
    g: { w: 520, h: 300, seat: 130 },
    b: (_t, v) => {
      const c = pick(v, ["#2F7FD0", "#2FA36B", "#E8463A", "#8A8F96"]);
      return (
        <g>
          {rep([-200, 200], (x) => <g>{Rod(x, -110, x - 30, -6, METAL_D, 12)}{Rod(x, -110, x + 30, -6, METAL_D, 12)}</g>)}
          {Rod(-240, -112, 240, -112, METAL_D, 14)}
          {rep([-160, 0, 160], (x) => <g>
            {Shape(`M ${x - 64} -290 Q ${x} -306 ${x + 64} -290 L ${x + 58} -168 Q ${x} -158 ${x - 58} -168 Z`, c, { hi: `M ${x - 50} -280 L ${x - 48} -180` })}
            {Shape(`M ${x - 70} -150 Q ${x} -168 ${x + 70} -150 L ${x + 66} -124 Q ${x} -118 ${x - 66} -124 Z`, dk(c, 0.1))}
            {Rod(x, -168, x, -150, METAL_D, 8)}
          </g>)}
          {rep([-80, 80], (x) => <g>{Rod(x, -128, x, -196, METAL_D, 8)}{Rod(x - 18, -196, x + 18, -196, DARK, 10)}</g>)}
        </g>
      );
    } },
  "eye-chart": { d: "eye test chart with rows of shrinking letters on the clinic wall, lit from behind (bảng đo thị lực)", r: "noblock",
    g: { w: 240, h: 560 },
    b: (_t, _v, night) => {
      const rows = ["E", "F P", "T O Z", "L P E D", "P E C F D", "E D F C Z P"];
      return (
        <g>
          {night && Glow(0, -400, 180, "#FFFFFF", 0.5)}
          {Box(-110, -560, 220, 330, WHITE, { rx: 6 })}
          {rep(rows, (r, i) => <text x={0} y={-492 + i * 42 + i * i * 1.2} textAnchor="middle" fontFamily="sans-serif" fontWeight={800} fontSize={62 - i * 9} fill={INK}>{r}</text>)}
          <path d="M -86 -268 L 86 -268" stroke={RED} strokeWidth={3} />
          <path d="M -86 -252 L 86 -252" stroke="#2FA36B" strokeWidth={3} />
        </g>
      );
    } },
  "queue-ticket-machine": { d: "take-a-number queue kiosk with a touch screen, a ticket slot and a 'now serving' number display (máy lấy số thứ tự)", r: "",
    g: { w: 220, h: 560 },
    b: (t, v, night) => {
      const c = pick(v, ["#1F6FB2", "#2FA36B", "#E6E1D8"]);
      const n = 21 + (Math.floor(t / 3) % 9);
      return (
        <g>
          {Box(-90, -40, 180, 40, dk(c, 0.3), { rx: 8, sw: 5 })}
          {Shape("M -70 -40 L 70 -40 L 80 -400 L -80 -400 Z", c, { hi: "M -64 -60 L -72 -380" })}
          {Box(-96, -550, 192, 70, "#1E2228", { rx: 10 })}
          {night && Glow(0, -515, 110, "#FF5A3A", 0.6)}
          <text x={0} y={-500} textAnchor="middle" fontFamily="monospace" fontWeight={800} fontSize={44} fill="#FF5A3A">{`A${String(n).padStart(3, "0")}`}</text>
          {Rod(0, -480, 0, -404, METAL_D, 10)}
          {night && Glow(0, -330, 110, "#9FE6FF", 0.6)}
          <rect x={-60} y={-380} width={120} height={100} rx={8} fill={night ? "#9FE6FF" : "#6FC3E8"} {...s} strokeWidth={5} />
          {rep([0, 1], (i) => <rect x={-44} y={-366 + i * 44} width={88} height={32} rx={6} fill={WHITE} stroke={INK} strokeWidth={3} opacity={0.9} />)}
          <rect x={-40} y={-240} width={80} height={10} rx={5} fill={INK} />
          <path d={`M -26 -232 L 26 -232 L 26 ${-232 + 30 + 10 * Math.sin(t)} L -26 ${-232 + 30 + 10 * Math.sin(t)} Z`} fill={WHITE} stroke={INK} strokeWidth={3} />
        </g>
      );
    } },
  "hand-sanitizer-stand": { d: "hand sanitizer dispenser on a floor stand with a drip tray and a small sign (cây nước rửa tay khô)", r: "",
    g: { w: 160, h: 440 },
    b: () => (
      <g>
        {Shape("M -70 0 L 70 0 L 60 -20 L -60 -20 Z", "#8A8F96")}
        {Rod(0, -20, 0, -380, METAL, 16)}
        {Box(-56, -440, 112, 130, WHITE, { rx: 14 })}
        <rect x={-36} y={-420} width={72} height={46} rx={6} fill="#B9E2F2" stroke={INK} strokeWidth={4} />
        <path d="M -8 -406 q 8 -14 16 0 q 0 10 -8 12 q -8 -2 -8 -12 Z" fill="#2F7FD0" stroke={INK} strokeWidth={2} />
        <rect x={-14} y={-318} width={28} height={16} rx={4} fill="#8A8F96" stroke={INK} strokeWidth={3} />
        {Box(-50, -230, 100, 14, METAL_D, { rx: 4, sw: 4 })}
        {Box(-46, -200, 92, 110, "#2F7FD0", { rx: 6, sw: 5 })}
        <path d="M -24 -160 q 0 -20 12 -20 l 0 20 q 0 -26 12 -26 l 0 26 q 0 -22 12 -22 l 0 30 q 0 26 -24 26 q -16 0 -24 -20 Z" fill={WHITE} stroke={INK} strokeWidth={3} />
      </g>
    ) },
  "fire-extinguisher": { d: "red fire extinguisher on a small floor stand under a fire-safety sign on the wall (bình chữa cháy)", r: "noblock",
    g: { w: 180, h: 460 },
    b: () => (
      <g>
        {Box(-60, -440, 120, 90, "#D8322A", { rx: 8 })}
        <path d="M -30 -362 Q -40 -400 -14 -420 Q -18 -396 0 -392 Q 2 -416 18 -430 Q 22 -398 34 -380 Q 40 -362 30 -362 Z" fill={WHITE} stroke={INK} strokeWidth={3} />
        {Box(-70, -26, 140, 26, "#D8322A", { rx: 6, sw: 5 })}
        {Shape("M -38 -26 L -38 -230 Q -38 -260 0 -260 Q 38 -260 38 -230 L 38 -26 Z", "#D8322A", { hi: "M -26 -232 L -26 -50", shade: "M 20 -250 Q 38 -246 38 -230 L 38 -26 L 20 -26 Z" })}
        <rect x={-30} y={-200} width={60} height={70} rx={4} fill={WHITE} stroke={INK} strokeWidth={3} />
        {rep([-186, -170, -154], (y) => <path d={`M -20 ${y} L 20 ${y}`} stroke={INK} strokeWidth={3} />)}
        {Box(-14, -284, 28, 26, DARK, { rx: 4, sw: 4 })}
        <path d="M -16 -290 L 34 -300 L 32 -284" fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 14 -276 Q 70 -250 54 -140 Q 48 -110 40 -100" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
        <path d="M 14 -276 Q 70 -250 54 -140 Q 48 -110 40 -100" fill="none" stroke={DARK} strokeWidth={5} strokeLinecap="round" />
        <circle cx={0} cy={-246} r={8} fill={GOLD} stroke={INK} strokeWidth={3} />
      </g>
    ) },
};

