/** Story thumbnails: YouTube 16:9 (StoryThumb) and a native 9:16 TikTok cover (StoryCover).
 *  Rules every layout follows (they must read at 168×94 px on a phone):
 *    - the story / book name is the primary, largest headline, auto-broken into balanced lines and sized to its box;
 *      a 2–4 word hook is secondary and smaller;
 *    - characters are shown from the head down to the thighs, big and expressive, with a thin clean outline;
 *    - the scene stays sharp and colourful; only the area behind the text is darkened.
 *  Five looks so a channel page never shows the same thumbnail twice in a row:
 *    split     — hero and villain face each other, warm side against a red side
 *    spotlight — one character lit by a coloured light in a dark scene, headline stacked beside them
 *    poster    — both characters in a bright scene under a sunburst, headline across the top
 *    reaction  — the channel host in the corner reacting to the story's main character in the scene
 *    wanted    — old paper file: the villain's portrait pinned, a red stamp, a handwritten headline
 *    bigface   — comic rays in the accent colour, the main character's face filling half the frame
 *    breaking  — a TV news frame: the scene, a "TIN NÓNG" lower third carrying the headline, the character beside it
 *    circle    — a flat halftone poster, the main character in a round portrait, the headline under it
 *  Data: props.meta.thumb (bookvid/stories/cli.py → thumb_meta). Vertical covers keep what matters inside TikTok's 3:4
 *  profile-grid crop (y 240…1680). */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { loadFont as loadItim } from "@remotion/google-fonts/Itim";
import { KitFigure, NarratorKit } from "./KitFigure";
import { Figure, Scene, Shade, Vignette, type L, type Layout, type ThumbData, type ThumbSide } from "./thumbparts";
import { MORE_LAYOUTS } from "./ThumbMore";
export type { Layout, ThumbData, ThumbSide } from "./thumbparts";
import { Thumb3D, type Scene3DThumb } from "./Thumb3D";
import type { Spec } from "../puppet/Character";
import type { StoryProps } from "./types";
import { Headline, INK, RED, SANS, Tag, YELLOW } from "../lib/thumbkit";

const vi = { subsets: ["vietnamese" as const, "latin" as const] };
const HAND = loadItim("normal", { weights: ["400"], ...vi }).fontFamily;



// ── 1. split ─────────────────────────────────────────────────────────────────
const Split: L = ({ d, W, H }) => {
  const v = H > W;
  const src = v ? d.bgTall ?? d.bg : d.bg;
  const red = "linear-gradient(160deg, rgba(150,10,5,0.55), rgba(40,0,0,0.85))";
  // a clean diagonal seam (vertical: horizontal seam)
  const seam = v ? "polygon(58% 0, 100% 0, 100% 100%, 42% 100%)" : "polygon(54% 0, 100% 0, 100% 100%, 46% 100%)";
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Scene src={src} filter="saturate(1.25) brightness(1.08)" />
      <AbsoluteFill style={{ clipPath: seam }}>
        <Scene src={src} filter="grayscale(0.5) brightness(0.6) contrast(1.15)" />
        <AbsoluteFill style={{ background: red }} />
      </AbsoluteFill>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {v ? <line x1={W * 0.58} y1={0} x2={W * 0.42} y2={H} stroke="#FFFFFF" strokeWidth={14} /> : <line x1={W * 0.54} y1={0} x2={W * 0.46} y2={H} stroke="#FFFFFF" strokeWidth={14} />}
      </svg>
      {v ? (
        <>
          {d.hero && <Figure side={d.hero} cx={290} top={930} head={400} />}
          <Figure side={d.villain} cx={770} top={1000} head={480} mirror glow="rgba(255,40,20,0.8)" />
          <Shade from="top" k={0.7} reach={30} />
          <div style={{ position: "absolute", top: 250, left: 50, right: 50 }}><Headline text={d.big} width={980} height={560} maxLines={3} /></div>
          <div style={{ position: "absolute", top: 180, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={44} bg={RED} /></div>
        </>
      ) : (
        <>
          {d.hero && <Figure side={d.hero} cx={470} top={400} head={500} />}
          <Figure side={d.villain} cx={1450} top={370} head={560} mirror glow="rgba(255,40,20,0.8)" />
          <Shade from="top" k={0.75} reach={42} />
          <div style={{ position: "absolute", top: 26, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={46} bg={RED} /></div>
          <div style={{ position: "absolute", top: 90, left: 60, right: 60 }}><Headline text={d.big} width={1800} height={280} maxLines={2} /></div>
        </>
      )}
      <Vignette />
    </AbsoluteFill>
  );
};

// ── 2. spotlight ─────────────────────────────────────────────────────────────
const Spotlight: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? "#3FE0C8";
  const src = v ? d.bgTall ?? d.bg : d.bg;
  const who = d.villain;
  const sx = v ? "50%" : "70%";
  return (
    <AbsoluteFill style={{ background: "#05080c", overflow: "hidden" }}>
      <Scene src={src} filter="saturate(0.8) brightness(0.5) contrast(1.15)" />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 38% 70% at ${sx} ${v ? "62%" : "45%"}, ${acc}99, ${acc}22 55%, transparent 75%)`, mixBlendMode: "screen" }} />
      {v ? (
        <>
          <Figure side={who} cx={540} top={880} head={620} color={acc} line={12} glow={acc} />
          <Shade from="top" k={0.8} reach={40} />
          <div style={{ position: "absolute", top: 250, left: 50, right: 50 }}><Headline text={d.big} width={980} height={560} maxLines={3} second={acc} /></div>
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={44} bg={acc} color={INK} /></div>
        </>
      ) : (
        <>
          <Figure side={who} cx={1420} top={170} head={640} color={acc} line={12} glow={acc} />
          <Shade from="left" k={0.85} reach={62} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 70, width: 960, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: 18 }}>
            <Tag text={d.top} size={50} bg={acc} color={INK} />
            <Headline text={d.big} width={940} height={720} maxLines={3} align="left" second={acc} />
          </div>
        </>
      )}
      <Vignette k={0.7} />
    </AbsoluteFill>
  );
};

// ── 3. poster ────────────────────────────────────────────────────────────────
/** Perceived lightness 0…1 of a #RRGGBB colour. */
const light = (hex: string) => {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
};

const Poster: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent && light(d.accent) < 0.55 ? d.accent : RED; // the text outline: must stay dark against white type
  const src = v ? d.bgTall ?? d.bg : d.bg;
  const cy = v ? "62%" : "70%";
  return (
    <AbsoluteFill style={{ background: "#f3e2b5", overflow: "hidden" }}>
      <Scene src={src} filter="saturate(1.3) brightness(1.06)" pos="50% 70%" />
      <AbsoluteFill style={{ opacity: 0.5, WebkitMaskImage: `radial-gradient(circle at 50% ${cy}, black, transparent 60%)`,
        background: `repeating-conic-gradient(from 0deg at 50% ${cy}, rgba(255,255,255,0.75) 0deg 10deg, rgba(255,255,255,0) 10deg 20deg)` }} />
      {v ? (
        <>
          {d.hero && <Figure side={d.hero} cx={290} top={950} head={400} />}
          <Figure side={d.villain} cx={780} top={920} head={440} mirror />
          <Shade from="top" k={0.65} reach={36} />
          <div style={{ position: "absolute", top: 240, left: 50, right: 50 }}><Headline text={d.big} width={980} height={560} maxLines={3} color="#FFFFFF" second={YELLOW} stroke={acc} /></div>
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={44} /></div>
        </>
      ) : (
        <>
          {d.hero && <Figure side={d.hero} cx={520} top={420} head={500} />}
          <Figure side={d.villain} cx={1400} top={400} head={520} mirror />
          <Shade from="top" k={0.6} reach={45} />
          <div style={{ position: "absolute", top: 26, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={46} /></div>
          <div style={{ position: "absolute", top: 90, left: 60, right: 60 }}><Headline text={d.big} width={1800} height={300} maxLines={2} color="#FFFFFF" second={YELLOW} stroke={acc} /></div>
        </>
      )}
      <Vignette k={0.35} />
    </AbsoluteFill>
  );
};

// ── 4. reaction ──────────────────────────────────────────────────────────────
const NARRATOR_SIDE: ThumbSide = { kit: "narrator", pose: "shocked", label: "" };
const Reaction: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? YELLOW;
  const src = v ? d.bgTall ?? d.bg : d.bg;
  const star = d.villain.kit === "narrator" ? d.hero ?? d.villain : d.villain;
  const host = { ...NARRATOR_SIDE, kitStyle: d.villain.kitStyle };
  return (
    <AbsoluteFill style={{ background: acc, overflow: "hidden" }}>
      <Scene src={src} filter="saturate(1.2) brightness(1.02)" />
      {v ? (
        <>
          <Figure side={star} cx={730} top={880} head={460} mirror />
          <Figure side={host} cx={280} top={1290} head={380} color={acc} line={12} />
          <svg viewBox="0 0 400 200" style={{ position: "absolute", left: 360, top: 1180, width: 300, height: 150, transform: "rotate(-35deg)", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))" }}>
            <path d="M10 120 Q 150 60 300 90 L 290 40 L 392 110 L 280 175 L 292 130 Q 160 110 20 160 Z" fill={RED} stroke="#fff" strokeWidth="10" strokeLinejoin="round" paintOrder="stroke" />
          </svg>
          <Shade from="top" k={0.75} reach={36} />
          <div style={{ position: "absolute", top: 250, left: 50, right: 50 }}><Headline text={d.big} width={980} height={560} maxLines={3} /></div>
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={44} bg={RED} /></div>
        </>
      ) : (
        <>
          <Figure side={star} cx={1450} top={330} head={560} mirror />
          <Figure side={host} cx={380} top={340} head={420} color={acc} line={12} />
          <svg viewBox="0 0 400 200" style={{ position: "absolute", left: 640, top: 560, width: 420, height: 210, transform: "rotate(-14deg)", filter: "drop-shadow(0 8px 0 rgba(0,0,0,0.35))" }}>
            <path d="M10 120 Q 150 60 300 90 L 290 40 L 392 110 L 280 175 L 292 130 Q 160 110 20 160 Z" fill={RED} stroke="#fff" strokeWidth="10" strokeLinejoin="round" paintOrder="stroke" />
          </svg>
          <Shade from="top" k={0.75} reach={42} />
          <div style={{ position: "absolute", top: 26, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={46} bg={RED} /></div>
          <div style={{ position: "absolute", top: 90, left: 60, right: 60 }}><Headline text={d.big} width={1800} height={250} maxLines={2} /></div>
        </>
      )}
      <Vignette k={0.4} />
    </AbsoluteFill>
  );
};

// ── 5. wanted / confession file ──────────────────────────────────────────────
const Wanted: L = ({ d, W, H }) => {
  const v = H > W;
  const frame = v ? { x: 190, y: 1010, w: 700, h: 690 } : { x: 110, y: 120, w: 760, h: 860 };
  return (
    <AbsoluteFill style={{ background: "#e9d7ad", overflow: "hidden" }}>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 40%, #f6e8c4, #d9be86 70%, #a9844a)" }} />
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(120,80,30,0.08) 0 2px, transparent 2px 64px)" }} />
      <div style={{ position: "absolute", left: frame.x, top: frame.y, width: frame.w, height: frame.h, background: "#fffaf0", padding: 22,
        transform: "rotate(-3deg)", boxShadow: "0 24px 40px rgba(60,30,0,0.45)" }}>
        <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden", background: "#555" }}>
          <Scene src={d.bg} filter="sepia(0.5) brightness(0.85) contrast(1.1)" />
          <Figure side={d.villain} cx={(frame.w - 44) / 2} top={frame.h * 0.14} head={frame.w * 0.62} line={0} />
        </div>
        <div style={{ position: "absolute", left: "50%", top: -22, width: 44, height: 44, marginLeft: -22, borderRadius: "50%", background: RED, boxShadow: "0 6px 8px rgba(0,0,0,0.4)" }} />
      </div>
      <div style={{ position: "absolute", left: frame.x + frame.w / 2, top: frame.y + frame.h * 0.86, transform: "translate(-50%, -50%) rotate(-10deg)", border: `10px solid ${RED}`,
        borderRadius: 16, padding: "2px 28px 8px", fontFamily: SANS, fontWeight: 800, color: RED, opacity: 0.92, letterSpacing: "0.06em",
        // the stamp stays on the photo: its type shrinks with long labels instead of running into the headline
        fontSize: Math.min(v ? 70 : 78, (frame.w * 0.95) / Math.max(4, d.villain.label.length * 0.72 + 1.2)),
        background: "rgba(255,240,220,0.55)", whiteSpace: "nowrap" }}>
        {d.villain.label}
      </div>
      <div style={{ position: "absolute", ...(v ? { top: 220, left: 50, right: 50, alignItems: "center" } : { top: 0, bottom: 0, left: 930, right: 60, justifyContent: "center", alignItems: "flex-start" }),
        display: "flex", flexDirection: "column", gap: 20 }}>
        <Tag text={d.top} size={v ? 46 : 54} />
        <Headline text={d.big} width={v ? 980 : 930} height={v ? 470 : 640} maxLines={3} align={v ? "center" : "left"} color={RED} second={INK} stroke="#FFF6E2" tilt={-3} />
        {d.quote && <div style={{ fontFamily: HAND, fontSize: v ? 52 : 66, color: "#1b3a8a", transform: "rotate(-2deg)", maxWidth: v ? 980 : 930 }}>“{d.quote}”</div>}
      </div>
      <Vignette k={0.3} />
    </AbsoluteFill>
  );
};

// ── 6. bigface ───────────────────────────────────────────────────────────────
const Rays: React.FC<{ W: number; H: number; cx: number; cy: number; color: string }> = ({ W, H, cx, cy, color }) => (
  <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
    {Array.from({ length: 20 }, (_, i) => {
      const a0 = (i * Math.PI) / 10, a1 = a0 + Math.PI / 20, R = 3000;
      return <path key={i} d={`M ${cx} ${cy} L ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} L ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`} fill={color} />;
    })}
  </svg>
);
const BigFace: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? YELLOW;
  return (
    <AbsoluteFill style={{ background: acc, overflow: "hidden" }}>
      <Rays W={W} H={H} cx={v ? W / 2 : W * 0.72} cy={v ? H * 0.62 : H * 0.55} color="rgba(255,255,255,0.32)" />
      {v ? (
        <>
          <Figure side={d.villain} cx={W / 2} top={760} head={860} line={12} color={INK} />
          <Shade from="top" k={0.6} reach={34} />
          <div style={{ position: "absolute", top: 170, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={44} /></div>
          <div style={{ position: "absolute", top: 250, left: 50, right: 50 }}><Headline text={d.big} width={980} height={440} maxLines={3} color="#FFFFFF" second={YELLOW} /></div>
        </>
      ) : (
        <>
          <Figure side={d.villain} cx={1400} top={110} head={780} line={12} color={INK} />
          <Shade from="left" k={0.7} reach={55} />
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 70, width: 880, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: 18 }}>
            <Tag text={d.top} size={50} />
            <Headline text={d.big} width={860} height={720} maxLines={3} align="left" color="#FFFFFF" second={YELLOW} />
          </div>
        </>
      )}
    </AbsoluteFill>
  );
};

// ── 7. breaking news ─────────────────────────────────────────────────────────
const Breaking: L = ({ d, W, H }) => {
  const v = H > W;
  const src = v ? d.bgTall ?? d.bg : d.bg;
  const bar = v ? { top: 1180, h: 430 } : { top: 640, h: 330 };
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Scene src={src} filter="saturate(1.15) contrast(1.08)" />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(10,5,2,0.75), rgba(10,5,2,0) 55%)" }} />
      <Figure side={d.villain} cx={v ? W * 0.5 : W * 0.76} top={v ? 560 : 110} head={v ? 520 : 480} />
      <div style={{ position: "absolute", left: 0, right: 0, top: bar.top, height: bar.h, background: "#FFFFFF", borderTop: `16px solid ${RED}`,
        display: "flex", alignItems: "center", padding: v ? "0 40px" : "0 60px" }}>
        <Headline text={d.big} width={v ? 1000 : 1240} height={bar.h - 70} maxLines={v ? 3 : 2} align="left" color={INK} second={RED} stroke="#FFFFFF" />
      </div>
      <div style={{ position: "absolute", left: v ? 40 : 60, top: bar.top - (v ? 96 : 92) }}><Tag text={d.flash ?? "TIN NÓNG"} size={v ? 64 : 60} bg={RED} tilt={0} /></div>
      <div style={{ position: "absolute", left: 0, right: 0, top: bar.top + bar.h, bottom: 0, background: INK, color: YELLOW, fontFamily: SANS, fontWeight: 800,
        fontSize: v ? 40 : 36, display: "flex", alignItems: "flex-start", paddingTop: v ? 14 : 12, paddingLeft: 40, paddingRight: 40, whiteSpace: "nowrap", overflow: "hidden" }}>{d.top}</div>
      <Vignette k={0.3} />
    </AbsoluteFill>
  );
};

// ── 8. circle portrait ───────────────────────────────────────────────────────
const Circle: L = ({ d, W, H }) => {
  const v = H > W;
  const acc = d.accent ?? "#E8553D";
  const r = v ? 400 : 430;
  const c = v ? { x: W / 2, y: 660 } : { x: W * 0.28, y: H / 2 };
  return (
    <AbsoluteFill style={{ background: `linear-gradient(160deg, ${acc}, ${INK} 150%)`, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.16) 5px, transparent 6px)", backgroundSize: "34px 34px" }} />
      <div style={{ position: "absolute", left: c.x - r, top: c.y - r, width: 2 * r, height: 2 * r, borderRadius: "50%", overflow: "hidden", border: `14px solid ${INK}`,
        background: "#FFF8EC", boxShadow: "0 30px 60px rgba(0,0,0,0.35)" }}>
        <Scene src={d.bg} filter="saturate(1.1) brightness(1.05)" />
        <Figure side={d.villain} cx={r} top={r * 0.36} head={r * 1.1} />
      </div>
      {v ? (
        <>
          <div style={{ position: "absolute", top: 1120, left: 0, right: 0, textAlign: "center" }}><Tag text={d.top} size={44} /></div>
          <div style={{ position: "absolute", top: 1200, left: 50, right: 50 }}><Headline text={d.big} width={980} height={460} maxLines={3} color="#FFFFFF" second={YELLOW} /></div>
        </>
      ) : (
        <div style={{ position: "absolute", top: 0, bottom: 0, left: 1000, right: 60, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "flex-start", gap: 18 }}>
          <Tag text={d.top} size={50} />
          <Headline text={d.big} width={860} height={720} maxLines={3} align="left" color="#FFFFFF" second={YELLOW} />
        </div>
      )}
    </AbsoluteFill>
  );
};

const LAYOUTS: Record<Layout, L> = { split: Split, spotlight: Spotlight, poster: Poster, reaction: Reaction, wanted: Wanted, bigface: BigFace, breaking: Breaking, circle: Circle,
  ...MORE_LAYOUTS };

function data(props: StoryProps): ThumbData {
  const t = (props.meta as unknown as { thumb?: ThumbData }).thumb;
  if (!t) throw new Error("props.meta.thumb missing");
  return t;
}

export const StoryThumb: React.FC<StoryProps> = (props) => {
  const d = data(props);
  const s3 = (d as unknown as { scene3d?: Scene3DThumb }).scene3d;
  if (s3) return <Thumb3D props={props} s={s3} W={1920} H={1080} />;
  const C = LAYOUTS[d.layout] ?? Split;
  return <NarratorKit.Provider value={(props.meta.narrator as Spec | undefined) ?? null}><C d={d} W={1920} H={1080} /></NarratorKit.Provider>;
};

/** TikTok cover: same picture as StoryCover, words and faces inside the 3:4 profile-grid tile (Thumb3D tt) */
export const StoryCoverTT: React.FC<StoryProps> = (props) => {
  const d = data(props);
  const s3 = (d as unknown as { scene3d?: Scene3DThumb }).scene3d;
  if (s3) return <Thumb3D props={props} s={s3} W={1080} H={1920} tt />;
  return <StoryCover {...props} />;
};

export const StoryCover: React.FC<StoryProps> = (props) => {
  const d = data(props);
  const s3 = (d as unknown as { scene3d?: Scene3DThumb }).scene3d;
  if (s3) return <Thumb3D props={props} s={s3} W={1080} H={1920} />;
  const C = LAYOUTS[d.layout] ?? Split;
  return <NarratorKit.Provider value={(props.meta.narrator as Spec | undefined) ?? null}><C d={d} W={1080} H={1920} /></NarratorKit.Provider>;
};
