/** Shared pieces of the story thumbnails (Thumb.tsx, ThumbMore.tsx): placing a kit figure by its face, the soft-focus scene,
 *  edge shades. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { KitFigure } from "./KitFigure";
import type { Spec } from "../puppet/Character";

export type ThumbSide = { kit: unknown; pose: string; label: string; kitStyle?: "classic" | "chibi" | "standee" | "blocky" };
export type Layout = "split" | "spotlight" | "poster" | "reaction" | "wanted" | "bigface" | "breaking" | "circle"
  | "comic" | "callout" | "chalkboard" | "cinema" | "peek" | "newspaper";
export type ThumbData = {
  layout: Layout; accent?: string; flash?: string; top: string; big: string; quote: string; bg: string | null; bgTall: string | null;
  /** a drawn backdrop (clip vector sets) used instead of the bg picture */
  bgNode?: React.ReactNode;
  object: { src: string; w: number; h: number } | null; hero: ThumbSide | null; villain: ThumbSide;
};
export type L = React.FC<{ d: ThumbData; W: number; H: number }>;

// ── figures ─────────────────────────────────────────────────────────────────
export const outline = (w: number, color = "#FFFFFF", glow?: string) =>
  [`drop-shadow(${w}px 0 0 ${color})`, `drop-shadow(-${w}px 0 0 ${color})`, `drop-shadow(0 ${w}px 0 ${color})`, `drop-shadow(0 -${w}px 0 ${color})`,
    glow ? `drop-shadow(0 0 40px ${glow})` : "", "drop-shadow(0 22px 28px rgba(0,0,0,0.5))"].join(" ");

/** Where the head sits in the 520×760 kit box (share of the box height, hair top → chin), measured per kit:
 *  the classic pawn has a small low head, the chibi a big one, the channel host (Presenter) fills the top of its box. */
export function headBox(side: ThumbSide): { top: number; chin: number } {
  const k = side.kit as { host?: boolean; animal?: string } | "narrator";
  // the standee kit (its narrator too): a head about a third of the figure, hair top ≈ y 40, chin ≈ y 250
  if ((side.kitStyle === "standee" || side.kitStyle === "blocky") && !(k && typeof k === "object" && k.animal)) return { top: 0.25, chin: 0.54 };
  if (k === "narrator" || (k && typeof k === "object" && k.host)) return { top: -0.01, chin: 0.42 };
  if (k && typeof k === "object" && k.animal) return { top: 0.3, chin: 0.7 };
  return side.kitStyle === "chibi" ? { top: 0.28, chin: 0.66 } : { top: 0.38, chin: 0.7 };
}

/** A kit figure placed by its FACE: centre x, the top of the hair at y = `top`, `head` px from hair top to chin.
 *  The body runs on below and is cropped by the frame, so the face is never pushed out of the picture. */
export const Figure: React.FC<{ side: ThumbSide; cx: number; top: number; head: number; mirror?: boolean; line?: number; color?: string; glow?: string;
  pose?: string; style?: React.CSSProperties }> = ({ side, cx, top, head, mirror, line = 10, color, glow, pose, style }) => {
  const m = headBox(side);
  const h = head / (m.chin - m.top);
  const w = (h * 520) / 760;
  return (
    <div style={{ position: "absolute", left: cx - w / 2, top: top - m.top * h, width: w, height: h, filter: outline(line, color, glow),
      transform: mirror ? "scaleX(-1)" : undefined, ...style }}>
      <KitFigure kit={side.kit as Spec | "narrator"} pose={pose ?? side.pose} afterHit={false} t={0.75} speaking={false} kitStyle={side.kitStyle} />
    </div>
  );
};

/** The story's place behind the figures: slightly out of focus (blur px) so the sharp outlined figures and the type pop. */
export const Scene: React.FC<{ src: string | null; filter?: string; pos?: string; fallback?: string; blur?: number; node?: React.ReactNode }> = ({ src, filter = "saturate(1.15) contrast(1.05)", pos = "50% 60%",
  fallback = "#3a2a1c", blur = 4, node }) => (
  <AbsoluteFill style={{ background: fallback, overflow: "hidden" }}>
    {node ? <AbsoluteFill style={{ filter: `${filter}${blur ? ` blur(${blur}px)` : ""}` }}>{node}</AbsoluteFill> : src ? <Img src={staticFile(src)} style={{ position: "absolute", inset: blur ? -3 * blur : 0, width: blur ? `calc(100% + ${6 * blur}px)` : "100%",
      height: blur ? `calc(100% + ${6 * blur}px)` : "100%", objectFit: "cover", objectPosition: pos, filter: `${filter}${blur ? ` blur(${blur}px)` : ""}` }} /> : null}
  </AbsoluteFill>
);

/** Darkens only where the text sits (a soft gradient from one edge). */
export const Shade: React.FC<{ from: "top" | "left" | "right" | "bottom"; k?: number; reach?: number }> = ({ from, k = 0.75, reach = 55 }) => (
  <AbsoluteFill style={{ background: `linear-gradient(to ${{ top: "bottom", left: "right", right: "left", bottom: "top" }[from]}, rgba(10,5,2,${k}), rgba(10,5,2,${k * 0.5}) ${reach * 0.55}%, rgba(10,5,2,0) ${reach}%)` }} />
);
export const Vignette: React.FC<{ k?: number }> = ({ k = 0.45 }) => <AbsoluteFill style={{ boxShadow: `inset 0 0 220px rgba(0,0,0,${k})` }} />;

