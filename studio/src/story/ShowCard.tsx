/** What the line is ABOUT, drawn on screen (user 2026-12-10: "nội dung rời rạc… xem không hiểu gì"): when the narrator
 *  talks about a prism, a year, a rule, a cause or a comparison, a paper card pops in next to the characters and shows it.
 *  Script field `show` (bookvid/stories/schema.py SHOW_KINDS):
 *    item     {item, label}                    one object, big (an ITEM or a PROP of the library)
 *    number   {text, label}                    a year, an age, a count ("1666", "23 tuổi", "×3600")
 *    compare  {left, right, sign}              two sides (each {item?, text?, label?}), sign ∈ vs = ≠ > <
 *    cause    {from, to, label}                A → B
 *    timeline {points: [{text, label}], at}    up to 5 marks, `at` highlighted
 *    list     {title, items}                   up to 4 short lines (rules, laws, reasons)
 *    quote    {text, by}                       a real written / spoken sentence, verbatim
 *    diagram  {name, label}                    a drawn idea: DIAGRAMS below
 *  The card is drawn at 800×480 and scaled; it lives outside the camera move so it stays readable. */
import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../lib/theme";
import { HeldItem, ITEMS, PROP_GEO, SceneProp } from "../puppet/Props";

export type ShowElem = { item?: string; text?: string; label?: string };
export type Show = {
  kind: "item" | "number" | "compare" | "cause" | "timeline" | "list" | "quote" | "diagram";
  item?: string; text?: string; label?: string; title?: string; by?: string; name?: string; sign?: string;
  left?: ShowElem; right?: ShowElem; from?: ShowElem; to?: ShowElem;
  points?: { text: string; label?: string }[]; at?: number; items?: string[];
  /** set by the pipeline: true when the previous beat showed something else (the card pops in) */
  fresh?: boolean;
};

const INK = "#1D1712";
const PAPER = "#FBF4E2";
const RED = "#C8312B";
const CW = 800;
const CH = 480;
const ink = { stroke: INK, strokeWidth: 7, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };

// ── icons ────────────────────────────────────────────────────────────────────
const isItem = (k: string) => (ITEMS as string[]).includes(k);
export const showable = (k: string) => isItem(k) || !!PROP_GEO[k] || k in DIAGRAMS;

const Icon: React.FC<{ name: string; size: number; t: number }> = ({ name, size, t }) => {
  if (name in DIAGRAMS) {
    const D = DIAGRAMS[name]!;
    return <svg width={size} height={size} viewBox="-100 -100 200 200" style={{ overflow: "visible" }}><D t={t} /></svg>;
  }
  if (isItem(name)) {
    return <svg width={size} height={size} viewBox="-75 -85 150 150" style={{ overflow: "visible" }}><g transform="scale(1.05)"><HeldItem kind={name} /></g></svg>;
  }
  const g = PROP_GEO[name];
  if (g) {
    const m = Math.max(g.w, g.h) * 0.08;
    return (
      <svg width={size} height={size} viewBox={`${-g.w / 2 - m} ${-g.h - m} ${g.w + 2 * m} ${g.h + 2 * m}`} preserveAspectRatio="xMidYMid meet" style={{ overflow: "visible" }}>
        <SceneProp kind={name} t={t} part="back" /><SceneProp kind={name} t={t} part="front" />
      </svg>
    );
  }
  return null;
};

// ── diagrams (drawn in a 200×200 box centred on 0,0) ────────────────────────
type DProps = { t: number };
const Arrow: React.FC<{ d: string; color?: string; w?: number }> = ({ d, color = INK, w = 6 }) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" markerEnd="url(#ah)" />
);
const Defs = () => (
  <defs>
    <marker id="ah" viewBox="0 0 10 10" refX="6" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill={INK} /></marker>
  </defs>
);
export const DIAGRAMS: Record<string, React.FC<DProps>> = {
  /** a moon going round the Earth */
  orbit: ({ t }) => {
    const a = t * 0.9;
    return (<g><Defs /><ellipse cx={0} cy={0} rx={82} ry={54} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 10" />
      <circle cx={0} cy={0} r={32} fill="#4F8FCB" {...ink} /><path d="M -20 -10 Q -6 -22 8 -12 Q 2 4 -14 6 Z M 6 10 Q 18 6 22 16 Q 10 24 4 18 Z" fill="#6DAA5A" />
      <circle cx={82 * Math.cos(a)} cy={54 * Math.sin(a)} r={14} fill="#E9E4D2" {...ink} strokeWidth={5} /></g>);
  },
  /** white light into a prism, a rainbow out */
  prism: () => (<g><path d="M -95 -6 L -22 -6" stroke="#FFFFFF" strokeWidth={14} /><path d="M -95 -6 L -22 -6" stroke={INK} strokeWidth={3} strokeDasharray="2 0" opacity={0.4} />
    <path d="M -30 50 L 10 -60 L 50 50 Z" fill="#CFE8F2" opacity={0.85} {...ink} />
    {["#E0403A", "#F08C2E", "#F2CF3A", "#4CA65A", "#3D7CC9", "#6A4CB0"].map((c, i) => <path key={c} d={`M 30 ${0 + i * 3} L 98 ${-36 + i * 18}`} stroke={c} strokeWidth={9} strokeLinecap="round" />)}</g>),
  /** something falling, motion lines */
  fall: ({ t }) => {
    const y = -70 + ((t * 70) % 120);
    return (<g><path d="M -70 80 L 70 80" {...ink} /><g transform={`translate(0 ${y})`}><HeldItem kind="apple" /></g>
      {[-18, 0, 18].map((x) => <path key={x} d={`M ${x} ${y - 70} L ${x} ${y - 40}`} stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.5} />)}</g>);
  },
  /** two bodies pulling each other */
  attract: () => (<g><Defs /><circle cx={-55} cy={0} r={34} fill="#C9A86A" {...ink} /><circle cx={60} cy={0} r={22} fill="#9DB7CF" {...ink} />
    <Arrow d="M -14 -6 L 22 -6" /><Arrow d="M 30 10 L -8 10" /></g>),
  /** weaker with distance: rings fading out */
  fading: () => (<g><circle cx={-60} cy={0} r={20} fill={RED} {...ink} />{[45, 85, 125].map((r, i) => <circle key={r} cx={-60} cy={0} r={r} fill="none" stroke={RED} strokeWidth={8 - i * 2.5} opacity={0.8 - i * 0.25} />)}</g>),
  "chart-up": () => (<g><path d="M -80 70 L 80 70 M -80 70 L -80 -80" {...ink} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-62 + i * 36} y={60 - (i + 1) * 30} width={26} height={(i + 1) * 30} fill="#5AA05A" {...ink} strokeWidth={5} />)}<Defs /><Arrow d="M -60 10 L 60 -80" color={RED} /></g>),
  "chart-down": () => (<g><path d="M -80 70 L 80 70 M -80 70 L -80 -80" {...ink} />{[0, 1, 2, 3].map((i) => <rect key={i} x={-62 + i * 36} y={60 - (4 - i) * 30} width={26} height={(4 - i) * 30} fill="#D0574A" {...ink} strokeWidth={5} />)}</g>),
  /** time passing */
  clock: ({ t }) => (<g><circle cx={0} cy={0} r={78} fill="#FFFFFF" {...ink} />{Array.from({ length: 12 }, (_, i) => <path key={i} d={`M 0 -66 L 0 -56`} transform={`rotate(${i * 30})`} stroke={INK} strokeWidth={5} />)}
    <path d="M 0 0 L 0 -50" transform={`rotate(${t * 120})`} stroke={INK} strokeWidth={7} strokeLinecap="round" /><path d="M 0 0 L 0 -34" transform={`rotate(${t * 10})`} stroke={RED} strokeWidth={9} strokeLinecap="round" /><circle r={7} fill={INK} /></g>),
  /** an idea */
  idea: ({ t }) => (<g><path d="M -40 10 Q -60 -30 -30 -60 Q 0 -84 30 -60 Q 60 -30 40 10 Q 26 26 24 44 L -24 44 Q -26 26 -40 10 Z" fill="#FFE36B" {...ink} />
    <rect x={-22} y={44} width={44} height={22} rx={6} fill="#AAB2BA" {...ink} strokeWidth={5} />
    {[0, 1, 2, 3, 4].map((i) => <path key={i} d="M 0 -96 L 0 -112" transform={`rotate(${-60 + i * 30})`} stroke="#F2B630" strokeWidth={8} strokeLinecap="round" opacity={0.6 + 0.4 * Math.sin(t * 6 + i)} />)}</g>),
  /** weighing two things */
  scale: () => (<g><path d="M 0 -60 L 0 70 M -40 70 L 40 70" {...ink} /><path d="M -80 -50 L 80 -40" {...ink} /><path d="M -80 -50 L -100 0 L -60 0 Z M 80 -40 L 60 10 L 100 10 Z" fill="#E7C46A" {...ink} strokeWidth={5} /></g>),
  /** a journey from A to B */
  route: () => (<g><Defs /><circle cx={-70} cy={50} r={14} fill={RED} {...ink} strokeWidth={5} /><circle cx={70} cy={-50} r={14} fill="#3D7CC9" {...ink} strokeWidth={5} />
    <path d="M -56 44 Q 0 40 -10 0 Q -20 -40 54 -46" fill="none" stroke={INK} strokeWidth={5} strokeDasharray="12 10" /></g>),
  /** a common belief that is wrong */
  myth: () => (<g><path d="M -70 -70 L 70 70 M 70 -70 L -70 70" stroke={RED} strokeWidth={26} strokeLinecap="round" /></g>),
  /** checked, true */
  fact: () => (<g><path d="M -70 0 L -20 50 L 75 -60" fill="none" stroke="#3E9A4E" strokeWidth={28} strokeLinecap="round" strokeLinejoin="round" /></g>),
  /** an open question */
  question: () => (<g><text x={0} y={62} textAnchor="middle" fontFamily={fonts.title} fontSize={190} fill={RED} stroke={INK} strokeWidth={6} paintOrder="stroke">?</text></g>),
  /** a heart (love, grief, family) */
  heart: ({ t }) => (<g transform={`scale(${1 + 0.05 * Math.sin(t * 5)})`}><path d="M 0 70 Q -100 0 -60 -50 Q -26 -80 0 -40 Q 26 -80 60 -50 Q 100 0 0 70 Z" fill="#E0504A" {...ink} /></g>),
  /** money, cost, coins */
  money: () => (<g>{[0, 1, 2, 3].map((i) => <ellipse key={i} cx={-20 + (i % 2) * 8} cy={50 - i * 22} rx={56} ry={16} fill="#E2B33E" {...ink} strokeWidth={5} />)}<circle cx={52} cy={-30} r={34} fill="#E2B33E" {...ink} /></g>),
  /** a document, a law, a record */
  document: () => (<g><path d="M -60 -80 L 40 -80 L 64 -56 L 64 84 L -60 84 Z" fill="#FFFFFF" {...ink} />{[-46, -22, 2, 26, 50].map((y) => <path key={y} d={`M -40 ${y} L 44 ${y}`} stroke={INK} strokeWidth={4} opacity={0.6} />)}<circle cx={34} cy={62} r={16} fill={RED} opacity={0.85} /></g>),
};

// ── the card ─────────────────────────────────────────────────────────────────
const Label: React.FC<{ text?: string; size?: number; color?: string }> = ({ text, size = 40, color = INK }) =>
  text ? <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: size, lineHeight: 1.15, color, textAlign: "center", maxWidth: 740 }}>{text}</div> : null;

const fitSize = (s: string, width: number, max: number, em = 0.5) => Math.min(max, width / Math.max(1, s.length * em));

const Elem: React.FC<{ e?: ShowElem; t: number; w: number }> = ({ e, t, w }) => {
  if (!e) return null;
  return (
    <div style={{ width: w, display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
      {e.item && showable(e.item) ? <Icon name={e.item} size={190} t={t} />
        : e.text ? <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: fitSize(e.text, w - 20, 120, 0.52), color: INK, lineHeight: 1.05, textAlign: "center" }}>{e.text}</div> : null}
      <Label text={e.label} size={34} />
    </div>
  );
};

const Body: React.FC<{ s: Show; t: number }> = ({ s, t }) => {
  switch (s.kind) {
    case "item":
      return (<>{s.item && showable(s.item) && <Icon name={s.item} size={300} t={t} />}<Label text={s.label} /></>);
    case "diagram":
      return (<>{s.name && <Icon name={s.name} size={300} t={t} />}<Label text={s.label} /></>);
    case "number":
      return (<>
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: fitSize(s.text ?? "", 720, 230, 0.5), lineHeight: 1, color: RED, WebkitTextStroke: `4px ${INK}` }}>{s.text}</div>
        <Label text={s.label} size={48} />
      </>);
    case "compare":
    case "cause":
      return (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
          <Elem e={s.kind === "cause" ? s.from : s.left} t={t} w={330} />
          <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 96, color: RED, width: 110, textAlign: "center" }}>
            {s.kind === "cause" ? "→" : ({ vs: "VS", "=": "=", "≠": "≠", "≈": "≈", ">": ">", "<": "<" } as Record<string, string>)[s.sign ?? "vs"] ?? "VS"}
          </div>
          <Elem e={s.kind === "cause" ? s.to : s.right} t={t} w={330} />
        </div>
      );
    case "timeline": {
      const pts = (s.points ?? []).slice(0, 5);
      const n = Math.max(1, pts.length);
      return (
        <div style={{ position: "relative", width: 740, height: 300 }}>
          <div style={{ position: "absolute", left: 20, right: 20, top: 150, height: 8, background: INK, borderRadius: 4 }} />
          {pts.map((p, i) => {
            const x = 20 + (n === 1 ? 350 : (i * 700) / (n - 1));
            const hot = i === (s.at ?? n - 1);
            return (
              <div key={i} style={{ position: "absolute", left: x - 70, width: 140, top: 0, height: 300, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <div style={{ height: 120, display: "flex", alignItems: "flex-end", fontFamily: fonts.title, fontWeight: 700, fontSize: fitSize(p.text, 140, hot ? 56 : 44, 0.5), color: hot ? RED : INK }}>{p.text}</div>
                <div style={{ marginTop: 12, width: hot ? 40 : 28, height: hot ? 40 : 28, borderRadius: "50%", background: hot ? RED : PAPER, border: `6px solid ${INK}` }} />
                <div style={{ marginTop: 10, fontFamily: fonts.hand, fontWeight: 600, fontSize: 28, lineHeight: 1.1, textAlign: "center", color: INK }}>{p.label}</div>
              </div>
            );
          })}
        </div>
      );
    }
    case "list":
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 10, width: 700 }}>
          {s.title && <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 54, color: RED, textAlign: "center" }}>{s.title}</div>}
          {(s.items ?? []).slice(0, 4).map((x, i) => (
            <div key={i} style={{ display: "flex", gap: 18, alignItems: "baseline", fontFamily: fonts.hand, fontWeight: 600, fontSize: fitSize(x, 600, 42, 0.48), color: INK, lineHeight: 1.15 }}>
              <span style={{ fontFamily: fonts.title, color: RED, fontSize: 46 }}>{i + 1}.</span><span>{x}</span>
            </div>
          ))}
        </div>
      );
    case "quote":
      return (
        <div style={{ width: 700, display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: fitSize(s.text ?? "", 2600, 52, 0.9), lineHeight: 1.25, color: INK, fontStyle: "italic" }}>“{s.text}”</div>
          {s.by && <div style={{ fontFamily: fonts.title, fontSize: 36, color: RED, textAlign: "right" }}>— {s.by}</div>}
        </div>
      );
  }
  return null;
};

/** The card in the frame: `side` = which side is free of characters ("left" | "right" | "center"). */
export const ShowCard: React.FC<{ show: Show; W: number; H: number; side: "left" | "right" | "center"; big?: boolean }> = ({ show, W, H, side, big }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const tall = H > W;
  // box in px: landscape → upper side panel; portrait → band between the captions and the heads
  const bw = big ? W * (tall ? 0.86 : 0.56) : tall ? W * 0.82 : W * 0.4;
  const k = bw / CW;
  const bh = CH * k;
  const left = side === "center" || tall ? (W - bw) / 2 : side === "left" ? W * 0.05 : W * 0.95 - bw;
  const top = tall ? (big ? H * 0.3 : H * 0.29) : big ? (H - bh) / 2 - H * 0.04 : H * 0.07;
  const p = show.fresh ? spring({ frame, fps, config: { damping: 13, stiffness: 190, mass: 0.6 }, durationInFrames: 14 }) : 1;
  const tilt = side === "left" ? -1.6 : 1.6;
  return (
    <div style={{ position: "absolute", left, top, width: bw, height: bh, pointerEvents: "none",
      transform: `rotate(${tilt}deg) scale(${interpolate(p, [0, 1], [0.6, 1])})`, opacity: interpolate(p, [0, 0.4], [0, 1], { extrapolateRight: "clamp" }),
      transformOrigin: side === "left" ? "0% 0%" : side === "right" ? "100% 0%" : "50% 0%" }}>
      <div style={{ width: CW, height: CH, transform: `scale(${k})`, transformOrigin: "0 0", background: PAPER, border: `8px solid ${INK}`, borderRadius: 26,
        boxShadow: "0 18px 0 rgba(29,23,18,0.25), 0 26px 40px rgba(0,0,0,0.25)", display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", gap: 14, overflow: "hidden", padding: 24, boxSizing: "border-box",
        backgroundImage: "radial-gradient(rgba(120,90,50,0.07) 2px, transparent 2.5px)", backgroundSize: "22px 22px" }}>
        <Body s={show} t={t} />
      </div>
    </div>
  );
};

/** A small name plate over a character's head the first time they appear: "Niu Tơn · 23 tuổi". */
export const NameTag: React.FC<{ text: string; x: number; y: number; scale: number }> = ({ text, x, y, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - 6, fps, config: { damping: 12, stiffness: 200, mass: 0.6 }, durationInFrames: 12 });
  const out = interpolate(frame, [fps * 3.2, fps * 3.7], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  if (out <= 0) return null;
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -100%) scale(${scale * interpolate(p, [0, 1], [0.5, 1])})`, transformOrigin: "50% 100%",
      opacity: Math.min(p, out), pointerEvents: "none", zIndex: 20 }}>
      <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: 38, color: INK, background: PAPER, border: `5px solid ${INK}`, borderRadius: 14,
        padding: "4px 18px", whiteSpace: "nowrap", boxShadow: "0 6px 0 rgba(29,23,18,0.25)" }}>{text}</div>
      <div style={{ width: 0, height: 0, margin: "0 auto", borderLeft: "14px solid transparent", borderRight: "14px solid transparent", borderTop: `16px solid ${INK}` }} />
    </div>
  );
};
