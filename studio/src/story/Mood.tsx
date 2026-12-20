/** Mood backgrounds, paper grain and vignette — drawn in code, no image generation needed. */
import React from "react";
import { AbsoluteFill } from "remotion";
import type { Mood } from "./types";

type Palette = { a: string; b: string; ink: string };
export const PALETTE: Record<Mood, Palette> = {
  warm: { a: "#F8DDB0", b: "#E7AE72", ink: "rgba(120,60,20,0.10)" },
  calm: { a: "#DDEFEF", b: "#9CCBD3", ink: "rgba(30,90,110,0.10)" },
  sad: { a: "#B9C6D6", b: "#6F829C", ink: "rgba(20,30,60,0.14)" },
  dread: { a: "#2B3A4C", b: "#0B131D", ink: "rgba(0,0,0,0.35)" },
  shock: { a: "#4A4870", b: "#1E1C35", ink: "rgba(255,255,255,0.07)" },
  joy: { a: "#FFE88A", b: "#FFB547", ink: "rgba(255,255,255,0.35)" },
  halftone: { a: "#C9D8F2", b: "#8B9BD9", ink: "rgba(30,30,90,0.22)" },
  night: { a: "#243B6B", b: "#0D1530", ink: "rgba(255,255,255,0.08)" },
  flashback: { a: "#EEDDB8", b: "#C9A874", ink: "rgba(90,60,20,0.18)" },
};

/** Feathered fractal noise as an SVG data URI: reads as paper fibre when multiplied over the frame. */
const GRAIN = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.3  0 0 0 0.55 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
)}")`;

/** Deterministic star field for the night mood. */
const STARS = Array.from({ length: 40 }, (_, i) => {
  const r = (k: number) => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1 + 1) % 1;
  return { x: r(1) * 100, y: r(2) * 70, s: 2 + r(3) * 4, p: r(4) * 6 };
});

export const MoodBg: React.FC<{ mood: Mood; t: number }> = ({ mood, t }) => {
  const p = PALETTE[mood];
  const base: React.CSSProperties = { background: `radial-gradient(ellipse at 50% 42%, ${p.a} 0%, ${p.b} 100%)` };
  return (
    <AbsoluteFill style={base}>
      {mood === "shock" && (
        <AbsoluteFill
          style={{
            background: `repeating-conic-gradient(from ${t * 40}deg at 50% 45%, ${p.ink} 0deg 10deg, transparent 10deg 20deg)`,
            maskImage: "radial-gradient(circle at 50% 45%, transparent 8%, black 60%)",
          }}
        />
      )}
      {mood === "joy" && (
        <AbsoluteFill
          style={{ background: `repeating-conic-gradient(from ${t * 12}deg at 50% 60%, ${p.ink} 0deg 9deg, transparent 9deg 18deg)` }}
        />
      )}
      {mood === "halftone" && (
        <AbsoluteFill
          style={{
            backgroundImage: `radial-gradient(circle, ${p.ink} 28%, transparent 30%)`,
            backgroundSize: "26px 26px",
            maskImage: "radial-gradient(ellipse at 50% 45%, transparent 18%, black 75%)",
          }}
        />
      )}
      {mood === "sad" && (
        <AbsoluteFill
          style={{
            background: `repeating-linear-gradient(100deg, ${p.ink} 0 2px, transparent 2px 46px)`,
            transform: `translateY(${((t * 260) % 400) - 400}px)`,
            height: "200%",
            opacity: 0.6,
          }}
        />
      )}
      {mood === "night" &&
        STARS.map((s, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              borderRadius: "50%",
              background: "#FFF6C8",
              opacity: 0.45 + 0.45 * Math.sin(t * 2 + s.p),
            }}
          />
        ))}
      {(mood === "dread" || mood === "night" || mood === "shock") && (
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 35%, rgba(0,0,0,0.55) 100%)" }} />
      )}
    </AbsoluteFill>
  );
};

/** Warm paper fibre + soft vignette over the whole frame: the hand-made look. */
/** Fine film grain (grey, symmetric): soft-light over the whole frame it gives set, puppets and props one shared surface,
 *  like the hand-coloured webcomic look (the user's reference frame, 2026-12-05). */
const FILM = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.6' numOctaves='2' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/><feComponentTransfer><feFuncA type='linear' slope='0' intercept='1'/></feComponentTransfer></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`,
)}")`;

/** The finishing layer over every story frame: paper fibre + film grain + a faint warm edge. */
export const FinishOverlay: React.FC<{ grain?: number }> = ({ grain = 1 }) => (
  <>
    <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundSize: "400px 400px", mixBlendMode: "multiply", opacity: 0.2 * grain, pointerEvents: "none" }} />
    <AbsoluteFill style={{ backgroundImage: FILM, backgroundSize: "300px 300px", mixBlendMode: "soft-light", opacity: 0.55 * grain, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 65%, rgba(60,35,10,0.12) 100%)", pointerEvents: "none" }} />
  </>
);

export const PaperOverlay: React.FC<{ strength?: number }> = ({ strength = 1 }) => (
  <>
    <AbsoluteFill style={{ backgroundImage: GRAIN, backgroundSize: "400px 400px", mixBlendMode: "multiply", opacity: 0.22 * strength, pointerEvents: "none" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(60,35,10,0.18) 100%)", pointerEvents: "none" }} />
  </>
);

/** Old-paper look for flashbacks, applied over a place background. */
export const FlashbackOverlay: React.FC = () => (
  <>
    <AbsoluteFill style={{ background: "rgba(214,182,130,0.35)", mixBlendMode: "multiply" }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, transparent 45%, rgba(40,25,10,0.75) 100%)" }} />
  </>
);
