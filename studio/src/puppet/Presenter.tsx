/** The channel narrator ("presenter"), redrawn 2026-12-05 after the user's reference: an angular face with a pointed chin,
 *  a side-swept quiff, thick round glasses, heavy expressive brows, an open talking mouth with a tongue, an open blazer over
 *  a plain tee. He acts in HELD poses (finger up to make a point, hand on the hip, palms out to explain…): each line snaps
 *  into its pose in a quarter second and then stays still — only the mouth talks and the eyes blink. No swaying, no looping
 *  gestures. Colours come from the narrator wardrobe (bookvid/wardrobe.py): top.main = blazer, top.under = tee, hair, glasses.
 *  Same frame as every kit: viewBox "-260 -160 520 760", feet at y ≈ 600. */
import React from "react";
import type { Spec } from "./Character";

const INK = "#161212";
const SW = 8;
const ln = { stroke: INK, strokeWidth: SW, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

type HandShape = "open" | "point" | "fist" | "palm-up";
type Arm = { el: [number, number]; hand: [number, number]; shape: HandShape; front?: boolean };
type ArmPose = { l: Arm; r: Arm; lift?: number; dy?: number };
// l = the arm on the viewer's left, r = on the viewer's right; shoulders at (∓100, 215)
const DOWN_L: Arm = { el: [-122, 318], hand: [-116, 412], shape: "open" };
const DOWN_R: Arm = { el: [122, 318], hand: [116, 412], shape: "open" };
const HIP_L: Arm = { el: [-196, 316], hand: [-136, 404], shape: "fist" };
const HIP_R: Arm = { el: [196, 316], hand: [136, 404], shape: "fist" };
const POSES: Record<string, ArmPose> = {
  rest: { l: DOWN_L, r: DOWN_R },
  pointUp: { l: { el: [-178, 330], hand: [-190, 196], shape: "point" }, r: HIP_R },
  explain: { l: { el: [-176, 326], hand: [-222, 250], shape: "open" }, r: HIP_R },
  hips: { l: HIP_L, r: HIP_R },
  present: { l: { el: [-192, 300], hand: [-268, 292], shape: "palm-up" }, r: DOWN_R },
  wave: { l: { el: [-188, 250], hand: [-214, 110], shape: "open" }, r: DOWN_R },
  open: { l: { el: [-182, 300], hand: [-258, 236], shape: "open" }, r: { el: [182, 300], hand: [258, 236], shape: "open" } },
  shrug: { l: { el: [-150, 322], hand: [-226, 292], shape: "palm-up" }, r: { el: [150, 322], hand: [226, 292], shape: "palm-up" }, lift: 10 },
  cross: { l: { el: [-142, 328], hand: [58, 296], shape: "fist", front: true }, r: { el: [142, 336], hand: [-54, 300], shape: "fist", front: true } },
  think: { l: { el: [-118, 344], hand: [24, 352], shape: "fist", front: true }, r: { el: [150, 300], hand: [48, 196], shape: "fist", front: true } },
  count: { l: { el: [-176, 316], hand: [-202, 196], shape: "open" }, r: HIP_R },
  sad: { l: DOWN_L, r: DOWN_R, dy: 8 },
};
/** narrator beat pose name → held arm pose (several plain talking poses rotate by line, so lines differ without moving) */
const POSE_OF: Record<string, string> = {
  explaining: "explain", pointing: "pointUp", presenting: "present", waving: "wave", thinking: "think", counting: "count",
  "open-arms": "open", sad: "sad", shrugging: "shrug", confused: "shrug", "arms-crossed": "cross", deadpan: "cross", smug: "cross",
  "hands-on-hips": "hips", proud: "hips", angry: "hips", sly: "pointUp", scheming: "think", laughing: "open", joyful: "open",
  surprised: "open", shocked: "open", "pointing-self": "explain", nodding: "explain", listening: "think", worried: "think",
};
const TALK_POSES = ["explain", "pointUp", "hips", "present", "count"];

type Face = { brows: "flat" | "serious" | "up" | "sad" | "angry" | "high"; lids: "open" | "half" | "wide" | "smile"; mouth: "smile" | "flat" | "frown" | "smirk" | "o" | "grin" };
const FACE: Record<string, Face> = {
  neutral: { brows: "flat", lids: "open", mouth: "flat" }, happy: { brows: "up", lids: "smile", mouth: "smile" }, joy: { brows: "high", lids: "smile", mouth: "grin" },
  thinking: { brows: "serious", lids: "half", mouth: "smirk" }, sad: { brows: "sad", lids: "half", mouth: "frown" }, angry: { brows: "angry", lids: "open", mouth: "frown" },
  furious: { brows: "angry", lids: "wide", mouth: "o" }, surprised: { brows: "high", lids: "wide", mouth: "o" }, scared: { brows: "sad", lids: "wide", mouth: "o" },
  smug: { brows: "serious", lids: "half", mouth: "smirk" }, sly: { brows: "serious", lids: "half", mouth: "smirk" }, deadpan: { brows: "flat", lids: "half", mouth: "flat" },
  worried: { brows: "sad", lids: "open", mouth: "frown" }, proud: { brows: "up", lids: "half", mouth: "smile" }, determined: { brows: "angry", lids: "open", mouth: "flat" },
  confused: { brows: "serious", lids: "open", mouth: "smirk" },
  // strong faces (thumbnails ask for these): before 2026-12-07 they fell back to neutral
  shocked: { brows: "high", lids: "wide", mouth: "o" }, grin: { brows: "high", lids: "smile", mouth: "grin" },
  excited: { brows: "high", lids: "wide", mouth: "grin" }, laughing: { brows: "high", lids: "smile", mouth: "grin" },
  scheming: { brows: "angry", lids: "half", mouth: "smirk" }, crying: { brows: "sad", lids: "half", mouth: "o" },
  panic: { brows: "sad", lids: "wide", mouth: "o" },
};

const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const ease = (u: number) => { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) ** 3; };
const shade = (hex: string, f: number) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  if (Number.isNaN(n)) return hex;
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v * f)));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

/** a hand at the wrist (0,0), fingers toward −y; `mirror` for the viewer-right hand */
const Hand: React.FC<{ shape: HandShape; skin: string; mirror?: boolean }> = ({ shape, skin, mirror }) => {
  const m = mirror ? -1 : 1;
  const st = { fill: skin, ...ln, strokeWidth: 6.5 };
  if (shape === "point") return (
    <g transform={`scale(${m} 1)`}>
      <rect x={-12} y={-104} width={22} height={66} rx={11} {...st} />
      <path d="M -26 -18 Q -32 -46 -10 -48 L 22 -46 Q 34 -40 30 -16 Q 26 6 0 8 Q -22 6 -26 -18 Z" {...st} />
      <path d="M -24 -30 Q -4 -40 6 -26 Q -2 -16 -16 -18" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
  if (shape === "fist") return (
    <g transform={`scale(${m} 1)`}><path d="M -26 -14 Q -30 -44 -2 -46 Q 28 -44 28 -16 Q 26 8 0 10 Q -24 8 -26 -14 Z" {...st} />
      <path d="M -12 -40 L -12 -26 M 4 -42 L 4 -26" stroke={INK} strokeWidth={4.5} strokeLinecap="round" /></g>
  );
  if (shape === "palm-up") return (
    <g transform={`scale(${m} 1)`}><path d="M -28 -4 Q -34 -40 -6 -52 Q 18 -62 34 -46 Q 44 -30 30 -10 Q 14 10 -10 8 Q -26 6 -28 -4 Z" {...st} />
      <path d="M 30 -44 Q 44 -60 52 -48" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" /></g>
  );
  return (
    <g transform={`scale(${m} 1)`}>
      <path d="M -26 -10 Q -34 -58 -18 -84 Q -4 -96 8 -84 Q 22 -98 30 -80 Q 38 -50 28 -12 Q 18 10 -2 10 Q -22 8 -26 -10 Z" {...st} />
      <path d="M -26 -30 Q -46 -44 -42 -60 Q -36 -66 -24 -52" {...st} strokeWidth={6} />
      <path d="M -4 -84 L -2 -56 M 14 -84 L 12 -58" stroke={INK} strokeWidth={4} strokeLinecap="round" />
    </g>
  );
};

const ArmDraw: React.FC<{ sh: [number, number]; a: Arm; sleeve: string; skin: string; mirror?: boolean }> = ({ sh, a, sleeve, skin, mirror }) => {
  const d = `M ${sh[0]} ${sh[1]} L ${a.el[0]} ${a.el[1]} L ${a.hand[0]} ${a.hand[1]}`;
  // fingers continue the forearm; a hand above the elbow points up, one below hangs down
  const ang = (Math.atan2(a.hand[1] - a.el[1], a.hand[0] - a.el[0]) * 180) / Math.PI + 90;
  return (
    <g>
      <path d={d} fill="none" stroke={INK} strokeWidth={60} strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} fill="none" stroke={sleeve} strokeWidth={46} strokeLinecap="round" strokeLinejoin="round" />
      <g transform={`translate(${a.hand[0]} ${a.hand[1]}) rotate(${a.shape === "palm-up" ? (mirror ? -10 : 10) : ang})`}><Hand shape={a.shape} skin={skin} mirror={mirror} /></g>
    </g>
  );
};

export const Presenter: React.FC<{ spec: Spec; pose: string; expr: string; speaking?: boolean; t?: number; seed?: string; afterHit?: boolean }> = ({
  spec, pose, expr, speaking = false, t = 0, seed = "",
}) => {
  const skin = spec.skin ?? "#FBE6DA";
  const blazer = spec.top.main, blazerD = shade(blazer, 0.8), tee = spec.top.under ?? "#FFFFFF";
  const pants = spec.bottom.kind === "none" ? blazer : spec.bottom.color;
  const hair = spec.hair.color ?? "#6E5048";
  const hs = hash(seed || pose);
  const key = POSE_OF[pose] ?? TALK_POSES[hs % TALK_POSES.length]!;
  const target = POSES[key]!;
  // snap into the pose at the start of the line, then hold it
  const u = ease(t / 0.25);
  const lerpArm = (from: Arm, to: Arm): Arm => ({ ...to, el: [mix(from.el[0], to.el[0], u), mix(from.el[1], to.el[1], u)], hand: [mix(from.hand[0], to.hand[0], u), mix(from.hand[1], to.hand[1], u)] });
  const L = lerpArm(DOWN_L, target.l), Rr = lerpArm(DOWN_R, target.r);
  const lift = (target.lift ?? 0) * u, dy = (target.dy ?? 0) * u;
  const face = FACE[expr] ?? FACE[pose] ?? FACE.neutral!;
  // blink: deterministic, ~every 3.6 s, 0.12 s long
  const blink = ((t + (hs % 37) / 10) % 3.6) < 0.12;
  // talking mouth: open / half / closed in syllable-like steps (not a smooth wobble)
  const syl = Math.floor(t * 11 + (hs % 7));
  const open = speaking ? [0.2, 1, 0.65, 0.95, 0.35, 0.8][syl % 6]! : 0;
  const shL: [number, number] = [-100, 215 - lift], shR: [number, number] = [100, 215 - lift];

  const brows = (() => {
    const b = face.brows;
    const yb = b === "high" ? -26 : b === "up" ? -16 : -6;
    const side = (s: number) => {
      const x0 = s * 94, x1 = s * 22;
      if (b === "serious") return `M ${x0} ${yb - 8} Q ${s * 60} ${yb - 12} ${x1} ${yb + 8}`;
      if (b === "angry") return `M ${x0} ${yb - 12} L ${x1} ${yb + 14}`;
      if (b === "sad") return `M ${x0} ${yb + 8} L ${x1} ${yb - 12}`;
      return `M ${x0} ${yb} Q ${s * 58} ${yb - 16} ${x1} ${yb - 2}`;
    };
    return <g>{[-1, 1].map((s) => <path key={s} d={side(s)} fill="none" stroke={INK} strokeWidth={15} strokeLinecap="round" />)}</g>;
  })();
  const eyes = [-1, 1].map((s) => {
    const cx = s * 52, cy = 50;
    if (blink || face.lids === "smile") return <path key={s} d={face.lids === "smile" && !blink ? `M ${cx - 16} ${cy + 4} Q ${cx} ${cy - 12} ${cx + 16} ${cy + 4}` : `M ${cx - 16} ${cy} L ${cx + 16} ${cy}`} fill="none" stroke={INK} strokeWidth={7} strokeLinecap="round" />;
    const r = face.lids === "wide" ? 11 : 9;
    return (
      <g key={s}>
        <ellipse cx={cx} cy={cy + 2} rx={r + 2} ry={r} fill={INK} />
        <circle cx={cx + 4} cy={cy - 2} r={3} fill="#FFFFFF" />
        {face.lids === "half" && <path d={`M ${cx - 22} ${cy - 6} L ${cx + 22} ${cy - 2}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />}
      </g>
    );
  });
  const mouth = (() => {
    const cx = 0, cy = 124;
    if (open > 0.1) {
      const ry = 8 + 16 * open, rx = 15 + 5 * open;
      return (
        <g>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="#3A1214" stroke={INK} strokeWidth={6} />
          <clipPath id={`mth${hs}`}><ellipse cx={cx} cy={cy} rx={rx} ry={ry} /></clipPath>
          <g clipPath={`url(#mth${hs})`}><ellipse cx={cx + 3} cy={cy + ry * 0.7} rx={rx * 0.8} ry={ry * 0.55} fill="#C8352E" /><rect x={-rx} y={cy - ry} width={2 * rx} height={ry * 0.35} fill="#FFFFFF" /></g>
          <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={6} />
        </g>
      );
    }
    const m = face.mouth;
    const d = m === "smile" ? "M -24 118 Q 0 136 24 118" : m === "grin" ? "M -28 114 Q 0 146 28 114 Z" : m === "frown" ? "M -22 130 Q 0 114 22 130"
      : m === "smirk" ? "M -20 126 Q 6 130 24 112" : m === "o" ? "" : "M -18 124 L 18 124";
    if (m === "o") return <ellipse cx={0} cy={124} rx={12} ry={15} fill="#3A1214" stroke={INK} strokeWidth={6} />;
    return <path d={d} fill={m === "grin" ? "#3A1214" : "none"} stroke={INK} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />;
  })();
  const arms = (front: boolean) => (
    <>
      {!!L.front === front && <ArmDraw sh={shL} a={L} sleeve={blazer} skin={skin} />}
      {!!Rr.front === front && <ArmDraw sh={shR} a={Rr} sleeve={blazer} skin={skin} mirror />}
    </>
  );

  return (
    <g transform={`translate(0 ${dy})`}>
      {/* legs + shoes */}
      <path d="M -82 430 L -84 582 L -12 582 L -6 440 Z M 82 430 L 84 582 L 12 582 L 6 440 Z" fill={pants} {...ln} />
      <path d="M -6 452 L -8 580" stroke={shade(pants, 0.8)} strokeWidth={4} />
      {[-1, 1].map((s) => <path key={s} d={`M ${s * 10} 582 L ${s * 92} 582 Q ${s * 100} 604 ${s * 80} 606 L ${s * 10} 606 Z`} fill="#3A2E2A" {...ln} />)}
      {/* arms behind the body */}
      {arms(false)}
      {/* torso: tee, open blazer with lapels */}
      <g transform={`translate(0 ${-lift * 0.5})`}>
        <path d="M -102 200 Q -126 210 -124 260 L -112 446 L 112 446 L 124 260 Q 126 210 102 200 Z" fill={blazer} {...ln} />
        <path d="M -36 204 L 36 204 L 40 446 L -40 446 Z" fill={tee} {...ln} />
        <path d="M -36 204 L -66 214 Q -60 270 -54 300 L -40 360 Z" fill={blazerD} {...ln} />
        <path d="M 36 204 L 66 214 Q 60 270 54 300 L 40 360 Z" fill={blazerD} {...ln} />
        <path d="M -110 446 L 110 446" stroke={INK} strokeWidth={SW} />
        <path d="M -96 300 Q -90 360 -100 430 M 96 300 Q 90 360 100 430" fill="none" stroke={shade(blazer, 0.75)} strokeWidth={5} />
      </g>
      {/* head */}
      {/* a big head on a smaller body, like the reference: scaled up around the chin */}
      <g transform={`translate(0 ${-lift * 0.6}) translate(0 166) scale(1.12) translate(0 -166)`}>
        <path d="M -108 -12 Q -110 -92 0 -98 Q 110 -92 108 -12 L 104 74 Q 96 156 0 162 Q -96 156 -104 74 Z" fill={skin} {...ln} />
        {/* quiff: volume on top, side part, swept to the viewer's right */}
        {/* side-swept quiff: volume on top, a wave falling to the viewer's right, short sides, the forehead shows */}
        <path d="M -114 22 Q -128 -58 -94 -112 Q -36 -172 44 -158 Q 124 -144 130 -66 Q 134 -14 120 24 L 110 10 Q 112 -26 100 -44 Q 84 -62 52 -60 Q 82 -40 74 -8 Q 46 -46 2 -50 Q -54 -54 -88 -20 Q -102 -4 -108 22 Z" fill={hair} {...ln} />
        <path d="M -74 -94 Q -6 -152 84 -112 M -40 -66 Q 30 -128 112 -82 M 52 -60 Q 84 -86 116 -60" fill="none" stroke={shade(hair, 0.66)} strokeWidth={6} strokeLinecap="round" />
        {brows}
        {eyes}
        {spec.glasses && (
          <g>
            {[-1, 1].map((s) => (spec.glasses === "square"
              ? <rect key={s} x={s * 52 - 40} y={14} width={80} height={70} rx={14} fill="#FFFFFF" fillOpacity={0.12} stroke={INK} strokeWidth={9} />
              : <circle key={s} cx={s * 52} cy={50} r={40} fill="#FFFFFF" fillOpacity={0.12} stroke={INK} strokeWidth={9} />))}
            <path d="M -12 46 Q 0 38 12 46 M -92 44 L -110 38 M 92 44 L 110 38" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          </g>
        )}
        {mouth}
      </g>
      {/* arms in front (crossed, hand at the chin) */}
      {arms(true)}
    </g>
  );
};
