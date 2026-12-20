/** Six more thumbnail looks, each with its OWN visual language (type, colour, material), so a channel page never reads as
 *  one template repeated (user 2026-12-07):
 *    comic      — a comic-book page: inked panels, halftone, the title in a yellow explosion, a speech balloon
 *    callout    — flat loud colour, the scene as a tilted photo card, a red circle + arrow on the detail, title on slabs
 *    chalkboard — a classroom board: the title in chalk, doodled underline and arrows, the channel host pointing
 *    cinema     — a film poster: letterbox, teal/orange grade, a lit character, an elegant spaced serif title
 *    peek       — one flat colour, the title giant and flat (no outline), a character peeking up from the corner
 *    newspaper  — a front page: masthead, serif headline, halftone photo, pull quote and columns
 *  Same data as Thumb.tsx (props.meta.thumb); vertical covers keep what matters inside TikTok's y 240…1680. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadBangers } from "@remotion/google-fonts/Bangers";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { loadFont as loadPangolin } from "@remotion/google-fonts/Pangolin";
import { loadFont as loadPlayfair } from "@remotion/google-fonts/PlayfairDisplay";
import { Figure, Scene, Vignette, type L, type ThumbSide } from "./thumbparts";
import { INK, RED, SANS, YELLOW } from "../lib/thumbkit";

const vi = { subsets: ["vietnamese" as const, "latin" as const] };
const COMIC = loadBangers("normal", { weights: ["400"], ...vi }).fontFamily;
const IMPACT = loadAnton("normal", { weights: ["400"], ...vi }).fontFamily;
const CHALK = loadPangolin("normal", { weights: ["400"], ...vi }).fontFamily;
const SERIF = loadPlayfair("normal", { weights: ["900"], ...vi }).fontFamily;
const SERIF_I = loadPlayfair("italic", { weights: ["400"], ...vi }).fontFamily;

/** Break `text` into ≤ maxLines balanced lines and size it to a width × height box. `em` = average glyph width / font size. */
export function fit(text: string, maxLines: number, width: number, height: number, em: number, line: number, max = 400, minLines = 1): { lines: string[]; size: number } {
  const w = text.trim().split(/\s+/);
  let best = { lines: [w.join(" ")], size: 0 };
  const cut = (start: number, left: number): string[][] => {
    if (left === 1) return [[w.slice(start).join(" ")]];
    const out: string[][] = [];
    for (let i = start + 1; i <= w.length - left + 1; i++) for (const rest of cut(i, left - 1)) out.push([w.slice(start, i).join(" "), ...rest]);
    return out;
  };
  for (let n = Math.min(minLines, w.length); n <= Math.min(maxLines, w.length); n++) {
    for (const lines of cut(0, n)) {
      const lens = lines.map((l) => l.length);
      if (n > 1 && Math.min(...lens) < 3) continue;
      const size = Math.min(max, width / (Math.max(...lens) * em), height / (n * line));
      const score = size * (0.7 + 0.3 * (Math.min(...lens) / Math.max(...lens)));
      if (score > best.size * 1.04) best = { lines, size: score };
    }
  }
  const longest = Math.max(...best.lines.map((l) => l.length));
  return { lines: best.lines, size: Math.min(max, width / (longest * em), height / (best.lines.length * line)) };
}

const light = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};
const narrator = (d: { villain: ThumbSide }, pose: string): ThumbSide => ({ kit: "narrator", pose, label: "", kitStyle: d.villain.kitStyle });
const halftone = (color: string, dot = 4, gap = 16) => ({ backgroundImage: `radial-gradient(${color} ${dot}px, transparent ${dot + 0.6}px)`, backgroundSize: `${gap}px ${gap}px` });

// ── comic ────────────────────────────────────────────────────────────────────
const burst = (cx: number, cy: number, rx: number, ry: number, n = 16) =>
  Array.from({ length: 2 * n }, (_, i) => {
    const a = (i * Math.PI) / n, k = i % 2 ? 0.74 + ((i * 37) % 7) / 100 : 1;
    return `${cx + Math.cos(a) * rx * k},${cy + Math.sin(a) * ry * k}`;
  }).join(" ");

const Comic: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? YELLOW;
  const other = d.hero ?? narrator(d, "shocked");
  const g = 22; // gutter
  const A = v ? `polygon(${g}px ${g}px, ${W - g}px ${g}px, ${W - g}px 900px, ${g}px 1000px)` : `polygon(${g}px ${g}px, 1040px ${g}px, 960px ${H - g}px, ${g}px ${H - g}px)`;
  const B = v ? `polygon(${g}px ${1000 + g}px, ${W - g}px ${900 + g}px, ${W - g}px ${H - g}px, ${g}px ${H - g}px)` : `polygon(${1040 + g}px ${g}px, ${W - g}px ${g}px, ${W - g}px ${H - g}px, ${960 + g}px ${H - g}px)`;
  const head = fit(d.big.toUpperCase(), 3, v ? 760 : 820, v ? 300 : 260, 0.46, 1.0, 190);
  const bx = v ? W / 2 : W / 2, by = v ? 960 : 860, brx = v ? 520 : 520, bry = v ? 270 : 230;
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      {/* panel A: the main character on halftone + speed lines */}
      <AbsoluteFill style={{ clipPath: A, background: acc }}>
        <AbsoluteFill style={halftone("rgba(0,0,0,0.18)", 5, 20)} />
        <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i / 36) * Math.PI * 2, cx = v ? W / 2 : 500, cy = v ? 520 : 480;
            return <path key={i} d={`M ${cx + Math.cos(a) * 260} ${cy + Math.sin(a) * 260} L ${cx + Math.cos(a + 0.03) * 1600} ${cy + Math.sin(a + 0.03) * 1600} L ${cx + Math.cos(a - 0.03) * 1600} ${cy + Math.sin(a - 0.03) * 1600} Z`} fill="rgba(255,255,255,0.45)" />;
          })}
        </svg>
        <Figure side={d.villain} cx={v ? W / 2 : 500} top={v ? 270 : 150} head={v ? 470 : 560} line={0} />
      </AbsoluteFill>
      {/* panel B: the other one reacting, in the scene */}
      <AbsoluteFill style={{ clipPath: B }}>
        <Scene node={d.bgNode} src={v ? d.bgTall ?? d.bg : d.bg} filter="saturate(1.2)" blur={3} />
        <AbsoluteFill style={halftone("rgba(0,0,0,0.12)", 3, 12)} />
        <Figure side={other} pose="shocked" cx={v ? 730 : 1500} top={v ? 1250 : 300} head={v ? 400 : 470} line={0} mirror />
      </AbsoluteFill>
      {/* caption box */}
      {d.top && <div style={{ position: "absolute", left: v ? 60 : 50, top: v ? 250 : 46, background: "#FFF6C8", border: `6px solid ${INK}`, padding: "6px 22px",
        fontFamily: COMIC, fontSize: v ? 54 : 50, letterSpacing: "0.04em", color: INK, boxShadow: `8px 8px 0 ${INK}` }}>{d.top}</div>}
      {/* speech balloon */}
      {d.quote && (
        <div style={{ position: "absolute", ...(v ? { left: 40, top: 1270, maxWidth: 400 } : { left: 1120, top: 60, maxWidth: 560 }), background: "#FFFFFF", border: `6px solid ${INK}`,
          borderRadius: "50%", padding: v ? "34px 46px" : "30px 50px", fontFamily: COMIC, fontSize: v ? 56 : 54, lineHeight: 1.05, color: INK, textAlign: "center" }}>
          {d.quote}
          <svg style={{ position: "absolute", left: v ? 60 : 90, bottom: -58, overflow: "visible" }} width={70} height={60}>
            <path d="M 0 0 L 60 0 L 6 58 Z" fill="#FFFFFF" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
            <rect x={4} y={-8} width={52} height={12} fill="#FFFFFF" />
          </svg>
        </div>
      )}
      {/* the title in an explosion */}
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        <polygon points={burst(bx + 14, by + 16, brx, bry)} fill={INK} transform={`rotate(-5 ${bx} ${by})`} />
        <polygon points={burst(bx, by, brx, bry)} fill={YELLOW} stroke={INK} strokeWidth={8} strokeLinejoin="round" transform={`rotate(-5 ${bx} ${by})`} />
      </svg>
      <div style={{ position: "absolute", left: bx - 450, width: 900, top: by - bry, height: 2 * bry, display: "flex", flexDirection: "column", alignItems: "center",
        justifyContent: "center", transform: "rotate(-5deg)" }}>
        {head.lines.map((l, i) => (
          <div key={i} style={{ fontFamily: COMIC, fontSize: head.size, lineHeight: 1.0, color: i % 2 ? RED : INK, letterSpacing: "0.02em", whiteSpace: "nowrap",
            textShadow: "4px 4px 0 #FFFFFF" }}>{l}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ── callout ──────────────────────────────────────────────────────────────────
const Slabs: React.FC<{ text: string; width: number; height: number; align?: "left" | "right"; colors: [string, string][] }> = ({ text, width, height, align = "left", colors }) => {
  const { lines, size } = fit(text.toUpperCase(), 3, width - 60, height * 0.86, 0.47, 1.22, 200, text.trim().split(/\s+/).length >= 3 ? 2 : 1);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: align === "left" ? "flex-start" : "flex-end", gap: size * 0.08 }}>
      {lines.map((l, i) => {
        const [bg, fg] = colors[i % colors.length]!;
        return <div key={i} style={{ fontFamily: IMPACT, fontSize: size, lineHeight: 1.12, color: fg, background: bg, padding: `0 ${size * 0.22}px`, whiteSpace: "nowrap",
          transform: `rotate(${i % 2 ? 1.5 : -1.5}deg)`, boxShadow: "0 10px 0 rgba(0,0,0,0.25)" }}>{l}</div>;
      })}
    </div>
  );
};

const Callout: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? "#3567C9";
  const card = v ? { x: 70, y: 250, w: 940, h: 720 } : { x: 800, y: 110, w: 1050, h: 760 };
  const shown = d.hero ?? null; // what the red circle points at inside the card
  const ring = shown ? { cx: card.w * 0.56, cy: card.h * 0.42, rx: card.w * 0.22, ry: card.h * 0.3 } : { cx: card.w * 0.5, cy: card.h * 0.5, rx: card.w * 0.2, ry: card.h * 0.2 };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(135deg, ${acc}, ${INK} 160%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(-45deg, rgba(255,255,255,0.06) 0 40px, transparent 40px 80px)" }} />
      <div style={{ position: "absolute", left: card.x, top: card.y, width: card.w, height: card.h, border: "14px solid #FFFFFF", borderRadius: 26, overflow: "hidden",
        transform: `rotate(${v ? -2 : 2}deg)`, boxShadow: "0 30px 60px rgba(0,0,0,0.45)", background: "#333" }}>
        <Scene node={d.bgNode} src={v ? d.bgTall ?? d.bg : d.bg} filter="saturate(1.2) contrast(1.05)" blur={0} />
        {d.object ? (
          <Img src={staticFile(d.object.src)} style={{ position: "absolute", left: ring.cx - ring.rx * 0.8, top: ring.cy - ring.ry * 0.8, width: ring.rx * 1.6, height: ring.ry * 1.6, objectFit: "contain" }} />
        ) : shown ? (
          <Figure side={shown} cx={ring.cx} top={ring.cy - ring.ry * 0.62} head={ring.ry * 1.1} line={6} />
        ) : null}
        <svg style={{ position: "absolute", inset: 0, overflow: "visible" }} width={card.w} height={card.h}>
          <ellipse cx={ring.cx} cy={ring.cy} rx={ring.rx} ry={ring.ry} fill="none" stroke={RED} strokeWidth={16} transform={`rotate(-8 ${ring.cx} ${ring.cy})`} />
          <ellipse cx={ring.cx + 6} cy={ring.cy - 4} rx={ring.rx * 1.04} ry={ring.ry * 0.97} fill="none" stroke={RED} strokeWidth={8} opacity={0.8} transform={`rotate(-4 ${ring.cx} ${ring.cy})`} />
        </svg>
      </div>
      {/* the arrow from the main character to the circle */}
      <svg style={{ position: "absolute", inset: 0, overflow: "visible", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.3))" }} width={W} height={H}>
        {v ? (
          <path d="M 300 1080 Q 380 860 560 740" fill="none" stroke={RED} strokeWidth={26} strokeLinecap="round" />
        ) : (
          <path d="M 640 300 Q 820 160 1150 330" fill="none" stroke={RED} strokeWidth={26} strokeLinecap="round" />
        )}
        {v ? <path d="M 600 700 L 520 708 L 586 790 Z" fill={RED} stroke={RED} strokeWidth={14} strokeLinejoin="round" />
          : <path d="M 1200 360 L 1118 380 L 1150 280 Z" fill={RED} stroke={RED} strokeWidth={14} strokeLinejoin="round" />}
      </svg>
      <Figure side={d.villain} cx={v ? 290 : 380} top={v ? 1170 : 250} head={v ? 400 : 540} line={12} />
      <div style={{ position: "absolute", ...(v ? { left: 470, right: 40, top: 1180 } : { left: 50, right: 740, top: 600 }) }}>
        <Slabs text={d.big} width={v ? 570 : 1060} height={v ? 470 : 460} colors={[["#FFFFFF", INK], [RED, "#FFFFFF"], [YELLOW, INK]]} />
      </div>
      {d.top && <div style={{ position: "absolute", ...(v ? { left: 70, top: 1010 } : { left: 60, top: 60 }), fontFamily: SANS, fontWeight: 800, fontSize: v ? 44 : 44, color: "#FFFFFF",
        letterSpacing: "0.06em", textShadow: "0 4px 0 rgba(0,0,0,0.4)" }}>{d.top.toUpperCase()}</div>}
    </AbsoluteFill>
  );
};

// ── chalkboard ───────────────────────────────────────────────────────────────
const chalk: React.CSSProperties = { fontFamily: CHALK, color: "#F6F4EC", textShadow: "0 0 2px rgba(255,255,255,0.7), 1px 1px 0 rgba(255,255,255,0.25)", opacity: 0.95 };
const Chalkboard: L = ({ d, W, H }) => {
  const v = H > W;
  const head = fit(d.big, v ? 4 : 3, v ? 920 : 1100, v ? 560 : 560, 0.52, 1.12, 220);
  const host = d.villain.kit === "narrator" ? d.villain : narrator(d, "presenting");
  const textW = v ? 920 : 1100;
  return (
    <AbsoluteFill style={{ background: "#6B4423", overflow: "hidden" }}>
      <div style={{ position: "absolute", inset: v ? 26 : 30, borderRadius: 10, overflow: "hidden", boxShadow: "inset 0 0 0 8px #4A2E17, inset 0 0 80px rgba(0,0,0,0.6)",
        background: "radial-gradient(ellipse at 30% 30%, #3F5E4A, #2A4033 70%)" }}>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse 30% 14% at 62% 24%, rgba(255,255,255,0.07), transparent), radial-gradient(ellipse 26% 12% at 24% 74%, rgba(255,255,255,0.06), transparent), radial-gradient(ellipse 40% 10% at 70% 82%, rgba(255,255,255,0.05), transparent)" }} />
        {/* chalk tray */}
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 26, background: "#5A3A1E" }} />
      </div>
      <Figure side={host} cx={v ? 560 : 1540} top={v ? 1080 : 250} head={v ? 420 : 400} line={8} color="#F6F4EC" />
      <div style={{ position: "absolute", ...(v ? { left: 80, top: 260, width: textW } : { left: 110, top: 110, width: textW }), display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
        <div style={{ ...chalk, color: "#FFE58A", fontSize: v ? 58 : 56, transform: "rotate(-2deg)" }}>{d.top}:</div>
        <div style={{ marginTop: 10 }}>
          {head.lines.map((l, i) => (
            <div key={i} style={{ ...chalk, fontSize: head.size, lineHeight: 1.12, whiteSpace: "nowrap", color: i === head.lines.length - 1 ? "#FFE58A" : chalk.color,
              transform: `rotate(${i % 2 ? 1 : -1.5}deg)` }}>{l}</div>
          ))}
        </div>
        <svg width={textW} height={60} style={{ overflow: "visible" }}>
          <path d={`M 10 20 Q ${textW * 0.25} 4 ${textW * 0.5} 22 T ${textW * 0.86} 18`} fill="none" stroke="#FFE58A" strokeWidth={9} strokeLinecap="round" opacity={0.9} />
          <path d={`M 30 44 Q ${textW * 0.3} 30 ${textW * 0.62} 46`} fill="none" stroke="#FFE58A" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
        </svg>
        {d.quote && <div style={{ ...chalk, fontSize: v ? 50 : 50, marginTop: 10, maxWidth: textW }}>“{d.quote}”</div>}
      </div>
      {/* doodles: an arrow to the host, stars */}
      <svg style={{ position: "absolute", inset: 0, overflow: "visible", opacity: 0.9 }} width={W} height={H}>
        {v ? <path d="M 200 1000 Q 260 1160 420 1220 M 420 1220 L 370 1180 M 420 1220 L 362 1240" fill="none" stroke="#F6F4EC" strokeWidth={8} strokeLinecap="round" />
          : <path d="M 1190 820 Q 1300 900 1380 800 M 1380 800 L 1330 812 M 1380 800 L 1372 852" fill="none" stroke="#F6F4EC" strokeWidth={8} strokeLinecap="round" />}
        {((v ? [[900, 230], [960, 1000]] : [[1250, 130], [1840, 140]]) as [number, number][]).map(([x, y], i) => (
          <path key={i} d={`M ${x} ${y - 30} L ${x + 9} ${y - 9} L ${x + 30} ${y} L ${x + 9} ${y + 9} L ${x} ${y + 30} L ${x - 9} ${y + 9} L ${x - 30} ${y} L ${x - 9} ${y - 9} Z`} fill="none" stroke="#FFE58A" strokeWidth={5} strokeLinejoin="round" />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

// ── cinema ───────────────────────────────────────────────────────────────────
const Cinema: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? "#F2A541";
  const title = fit(d.big.toUpperCase(), 3, v ? 960 : 860, v ? 400 : 520, 0.74, 1.08, 170);
  const bar = v ? 0 : 92;
  return (
    <AbsoluteFill style={{ background: "#000", overflow: "hidden" }}>
      <Scene node={d.bgNode} src={v ? d.bgTall ?? d.bg : d.bg} filter="saturate(0.85) contrast(1.25) brightness(0.5) sepia(0.15)" blur={2} />
      <AbsoluteFill style={{ background: "linear-gradient(100deg, rgba(0,70,90,0.65), rgba(0,40,60,0.2) 50%, rgba(255,120,40,0.3))", mixBlendMode: "overlay" }} />
      <AbsoluteFill style={{ background: v ? "linear-gradient(to top, rgba(0,0,0,0.95) 8%, rgba(0,0,0,0.2) 48%, rgba(0,0,0,0) 60%)" : "linear-gradient(to right, rgba(0,0,0,0.92), rgba(0,0,0,0.55) 42%, rgba(0,0,0,0) 62%)" }} />
      <Figure side={d.villain} cx={v ? W / 2 : 1360} top={v ? 330 : 170} head={v ? 560 : 580} line={3} color={acc} glow={acc}
        style={{ filter: `drop-shadow(0 0 3px ${acc}) drop-shadow(0 0 40px ${acc}88) drop-shadow(0 30px 40px rgba(0,0,0,0.8)) contrast(1.05)` }} />
      {bar > 0 && <><div style={{ position: "absolute", left: 0, right: 0, top: 0, height: bar, background: "#000" }} /><div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: bar, background: "#000" }} /></>}
      <div style={{ position: "absolute", ...(v ? { left: 60, right: 60, top: 1080, alignItems: "center", textAlign: "center" } : { left: 110, width: 900, top: bar, bottom: bar, justifyContent: "center", alignItems: "flex-start" }),
        display: "flex", flexDirection: "column", gap: 18 }}>
        {d.top && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: v ? 34 : 32, letterSpacing: d.top.length > 18 ? "0.2em" : "0.5em", color: acc, whiteSpace: "nowrap" }}>{d.top.toUpperCase()}</div>}
        <div>
          {title.lines.map((l, i) => (
            <div key={i} style={{ fontFamily: SERIF, fontWeight: 900, fontVariantNumeric: "lining-nums", fontSize: title.size, lineHeight: 1.08, letterSpacing: "0.05em", whiteSpace: "nowrap",
              color: "#F7F1E6", textShadow: `0 0 24px rgba(0,0,0,0.9), 0 0 2px ${acc}` }}>{l}</div>
          ))}
        </div>
        <div style={{ width: v ? 420 : 380, height: 3, background: `linear-gradient(to right, ${acc}, transparent)`, alignSelf: v ? "center" : "flex-start" }} />
        {d.quote && <div style={{ fontFamily: SERIF_I, fontStyle: "italic", fontVariantNumeric: "lining-nums", fontSize: v ? 48 : 44, color: "#E9E1D2", maxWidth: v ? 960 : 820 }}>“{d.quote}”</div>}
      </div>
      <Vignette k={0.6} />
    </AbsoluteFill>
  );
};

// ── peek ─────────────────────────────────────────────────────────────────────
const Peek: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? YELLOW;
  const dark = light(acc) < 0.5;
  const ink = dark ? "#FFFFFF" : INK, alt = dark ? YELLOW : "#FFFFFF";
  const big = fit(d.big.toUpperCase(), v ? 4 : 3, v ? 960 : 1430, v ? 900 : 960, 0.47, 1.0, 420);
  return (
    <AbsoluteFill style={{ background: acc, overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 30% 20%, rgba(255,255,255,0.22), transparent 60%)" }} />
      <div style={{ position: "absolute", ...(v ? { left: 60, right: 60, top: 250 } : { left: 70, right: 420, top: 50 }) }}>
        {big.lines.map((l, i) => (
          <div key={i} style={{ fontFamily: IMPACT, fontSize: big.size, lineHeight: 1.0, color: i % 2 ? alt : ink, whiteSpace: "nowrap", letterSpacing: "0.005em",
            textShadow: `0 ${big.size * 0.04}px 0 rgba(0,0,0,0.22)` }}>{l}</div>
        ))}
      </div>
      {/* peeking up from the bottom corner, tilted, with surprise marks */}
      <div style={{ position: "absolute", inset: 0, transform: `rotate(${v ? -10 : -12}deg)`, transformOrigin: v ? "80% 100%" : "86% 100%" }}>
        <Figure side={d.villain} pose="shocked" cx={v ? 790 : 1640} top={v ? 1220 : 520} head={v ? 460 : 520} line={10} color={INK} />
      </div>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {([[-60, -40], [0, -70], [60, -40]] as [number, number][]).map(([dx, dy], i) => {
          const x = (v ? 640 : 1460) + dx * 1.6, y = (v ? 1190 : 520) + dy * 1.6;
          return <path key={i} d={`M ${x} ${y} L ${x + dx * 0.9} ${y + dy * 0.9}`} stroke={INK} strokeWidth={14} strokeLinecap="round" />;
        })}
      </svg>
      {d.top && <div style={{ position: "absolute", ...(v ? { left: 60, top: 1600 } : { left: 70, bottom: 50 }), background: INK, color: "#FFFFFF", fontFamily: SANS, fontWeight: 800,
        fontSize: v ? 44 : 44, padding: "6px 26px 10px", borderRadius: 40, letterSpacing: "0.04em" }}>{d.top}</div>}
    </AbsoluteFill>
  );
};

// ── newspaper ────────────────────────────────────────────────────────────────
const PAPER: Record<string, string> = { "TIN NÓNG": "NHẬT BÁO KỂ CHUYỆN", BREAKING: "THE DAILY TALE", "速報": "日刊 物語新聞", "속보": "일간 이야기 신문" };
const Newspaper: L = ({ d, W, H }) => {
  const v = H > W;
  const head = fit(d.big.toUpperCase(), v ? 3 : 2, v ? 960 : 1800, v ? 420 : 290, 0.72, 1.05, 230);
  const photo = v ? { x: 60, y: 820, w: 960, h: 620 } : { x: 60, y: 520, w: 1040, h: 500 };
  const masthead = PAPER[d.flash ?? "TIN NÓNG"] ?? "NHẬT BÁO KỂ CHUYỆN";
  const rule = (y: number, w = 6) => <div style={{ position: "absolute", left: 60, right: 60, top: y, height: w, background: INK }} />;
  return (
    <AbsoluteFill style={{ background: "#ECE5D3", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.35), rgba(120,90,40,0.18) 80%)" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: v ? 250 : 26, textAlign: "center", fontFamily: SERIF, fontWeight: 900, fontVariantNumeric: "lining-nums", fontSize: v ? 64 : 78, color: INK, letterSpacing: "0.04em" }}>{masthead}</div>
      {rule(v ? 340 : 124, 8)}
      <div style={{ position: "absolute", left: 60, right: 60, top: v ? 352 : 136, display: "flex", justifyContent: "space-between", fontFamily: SANS, fontWeight: 800,
        fontSize: v ? 26 : 26, color: "#3A332A", letterSpacing: "0.08em" }}><span>SỐ ĐẶC BIỆT</span><span>{d.top.toUpperCase()}</span></div>
      {rule(v ? 392 : 172, 3)}
      <div style={{ position: "absolute", left: 60, right: 60, top: v ? 410 : 190, textAlign: v ? "center" : "left" }}>
        {head.lines.map((l, i) => (
          <div key={i} style={{ fontFamily: SERIF, fontWeight: 900, fontVariantNumeric: "lining-nums", fontSize: head.size, lineHeight: 1.05, color: i === 0 ? INK : RED, whiteSpace: "nowrap", letterSpacing: "-0.005em" }}>{l}</div>
        ))}
      </div>
      {/* halftone photo */}
      <div style={{ position: "absolute", left: photo.x, top: photo.y, width: photo.w, height: photo.h, overflow: "hidden", border: `4px solid ${INK}`, background: "#999" }}>
        <Scene node={d.bgNode} src={v ? d.bgTall ?? d.bg : d.bg} filter="grayscale(1) contrast(1.3) brightness(1.05)" blur={1} />
        <div style={{ position: "absolute", inset: 0, filter: "grayscale(1) contrast(1.2)" }}>
          <Figure side={d.villain} cx={photo.w * (v ? 0.5 : 0.62)} top={photo.h * 0.12} head={photo.h * 0.62} line={0} />
        </div>
        <AbsoluteFill style={{ ...halftone("rgba(20,10,5,0.35)", 2.2, 7), mixBlendMode: "multiply" }} />
        <AbsoluteFill style={{ background: "#E8DCC0", mixBlendMode: "multiply", opacity: 0.55 }} />
      </div>
      {/* pull quote + columns */}
      <div style={{ position: "absolute", ...(v ? { left: 60, right: 60, top: photo.y + photo.h + 24 } : { left: photo.x + photo.w + 40, right: 60, top: photo.y }) }}>
        {d.quote && <div style={{ fontFamily: SERIF_I, fontStyle: "italic", fontVariantNumeric: "lining-nums", fontSize: v ? 52 : 60, lineHeight: 1.1, color: INK, borderLeft: `10px solid ${RED}`, paddingLeft: 24, marginBottom: 26 }}>“{d.quote}”</div>}
        {!v && (
          <div style={{ display: "flex", gap: 30 }}>
            {[0, 1].map((c) => (
              <div key={c} style={{ flex: 1, display: "flex", flexDirection: "column", gap: 16 }}>
                {Array.from({ length: d.quote ? 9 : 14 }, (_, i) => <div key={i} style={{ height: 12, background: "rgba(40,30,20,0.35)", width: `${82 + ((i * 7 + c * 13) % 18)}%` }} />)}
              </div>
            ))}
          </div>
        )}
      </div>
      <Vignette k={0.25} />
    </AbsoluteFill>
  );
};

export const MORE_LAYOUTS = { comic: Comic, callout: Callout, chalkboard: Chalkboard, cinema: Cinema, peek: Peek, newspaper: Newspaper };
