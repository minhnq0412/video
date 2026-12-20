/** Shared thumbnail type: one huge headline that fits its box (balanced lines, no colliding Vietnamese marks) and a small
 *  tag. Used by the story, book and clip covers. */
import React from "react";
import { loadFont as loadPhudu } from "@remotion/google-fonts/Phudu";
import { loadFont as loadVN } from "@remotion/google-fonts/BeVietnamPro";

const vi = { subsets: ["vietnamese" as const, "latin" as const] };
export const HEAVY = loadPhudu("normal", { weights: ["900"], ...vi }).fontFamily;
export const SANS = loadVN("normal", { weights: ["800"], ...vi }).fontFamily;
export const INK = "#140A05";
export const RED = "#E0231C";
export const YELLOW = "#FFE14D";

// ── headline ────────────────────────────────────────────────────────────────
// Phudu 900 is condensed: an upper-case glyph (space included) averages ~0.5 em. Vietnamese stacked marks need room above the caps.
const EM = 0.5;
const LINE = 1.2;

/** Break `text` into at most `maxLines` lines so the type comes out as big as the box allows. */
export function balance(text: string, maxLines: number, width: number, height: number, max: number): { lines: string[]; size: number } {
  const w = text.trim().split(/\s+/);
  let best: string[] = [w.join(" ")];
  let bestSize = 0;
  const tryLines = (n: number) => {
    if (n > w.length) return;
    // every way of cutting w into n consecutive groups (headlines are short, this is tiny)
    const cut = (start: number, left: number): string[][] => {
      if (left === 1) return [[w.slice(start).join(" ")]];
      const out: string[][] = [];
      for (let i = start + 1; i <= w.length - left + 1; i++) for (const rest of cut(i, left - 1)) out.push([w.slice(start, i).join(" "), ...rest]);
      return out;
    };
    for (const lines of cut(0, n)) {
      const lens = lines.map((l) => l.length);
      const longest = Math.max(...lens);
      const size = Math.min(max, width / (longest * EM), height / (n * LINE));
      // an orphan word on its own line looks broken: lines should be of similar length
      const even = n === 1 ? 1 : Math.min(...lens) / longest;
      if (n > 1 && Math.min(...lens) < 4) continue;
      const score = size * (0.8 + 0.2 * even);
      if (score > bestSize * 1.04) (bestSize = score), (best = lines); // a new line only when it clearly pays
    }
  };
  for (let n = 1; n <= maxLines; n++) tryLines(n);
  const longest = Math.max(...best.map((l) => l.length));
  return { lines: best, size: Math.min(max, width / (longest * EM), height / (best.length * LINE)) };
}

/** The headline, filling a box of `width` × `height` px. */
export const Headline: React.FC<{ text: string; width: number; height: number; maxLines?: number; color?: string; stroke?: string; align?: "left" | "center" | "right";
  max?: number; tilt?: number; second?: string; style?: React.CSSProperties }> = ({ text, width, height, maxLines = 3, color = YELLOW, stroke = INK,
  align = "center", max = 260, tilt = 0, second = "#FFFFFF", style }) => {
  const { lines, size } = balance(text.toUpperCase(), maxLines, width, height, max);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "center" ? "center" : align === "left" ? "flex-start" : "flex-end",
      transform: tilt ? `rotate(${tilt}deg)` : undefined, ...style }}>
      {lines.map((l, i) => (
        <div key={i} style={{ fontFamily: HEAVY, fontWeight: 900, fontSize: size, lineHeight: LINE, letterSpacing: "0.01em", whiteSpace: "nowrap",
          color: i % 2 && lines.length > 1 ? second : color, WebkitTextStroke: `${Math.round(size * 0.11)}px ${stroke}`, paintOrder: "stroke fill",
          textShadow: `0 ${Math.round(size * 0.07)}px 0 ${stroke}, 0 ${Math.round(size * 0.1)}px ${Math.round(size * 0.2)}px rgba(0,0,0,0.45)`,
        }}>
          {l}
        </div>
      ))}
    </div>
  );
};

/** Small secondary label, such as a hook or author credit. */
export const Tag: React.FC<{ text: string; size: number; bg?: string; color?: string; tilt?: number; style?: React.CSSProperties }> = ({ text, size, bg = INK,
  color = "#FFFFFF", tilt = -2, style }) => (
  <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 800, fontSize: size, lineHeight: 1.25, color, background: bg, padding: `${size * 0.12}px ${size * 0.5}px ${size * 0.18}px`,
    borderRadius: size * 0.18, letterSpacing: "0.04em", transform: `rotate(${tilt}deg)`, boxShadow: "0 8px 18px rgba(0,0,0,0.35)", whiteSpace: "nowrap", ...style }}>
    {text}
  </div>
);

