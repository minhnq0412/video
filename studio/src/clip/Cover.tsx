/** TikTok cover for a short clip (9:16). Seven layouts, picked per clip so neighbouring videos never look alike
 *  (bookvid/clips/wardrobe.py → props.meta.cover.layout / accent). Every layout keeps what matters inside TikTok's 3:4
 *  profile-grid crop (y 240…1680) and reads at thumbnail size: one huge hook, one big figure. */
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { KitFigure } from "../story/KitFigure";
import type { Spec } from "../puppet/Character";
import { HEAVY, Headline, INK, RED, Tag, YELLOW } from "../lib/thumbkit";
import type { CastMember, ClipBeat, ClipProps } from "./types";
import { ClipBackdrop } from "./Backdrop";
import { MORE_LAYOUTS } from "../story/ThumbMore";
import type { ThumbData } from "../story/thumbparts";
import { CLIP_MORE } from "./CoverMore";

const W = 1080;
const H = 1920;
type Cover = { big: string; beat: string; layout?: string; accent?: string; calm?: string };
type D = { big: string; image: string; bgSet?: ClipBeat["bgSet"]; hero: CastMember | undefined; pose: string; calm: string; accent: string };

/** The hero placed by the face: the top of the hair at y = `top`, `head` px from hair top to chin (measured share of the
 *  760-unit kit box: chibi 0.28…0.66, classic 0.38…0.70). The body runs on below and is cropped by the frame. */
const Hero: React.FC<{ d: D; cx: number; top: number; head: number; pose?: string; flip?: boolean; ring?: string }> = ({ d, cx, top, head, pose, flip, ring = "#fff" }) => {
  if (!d.hero?.kit) return null;
  const m = d.hero.kitStyle === "chibi" ? { t: 0.28, c: 0.66 } : { t: 0.38, c: 0.7 };
  const boxH = head / (m.c - m.t);
  const boxW = (boxH * 520) / 760;
  const o = Math.max(8, Math.round(head / 60));
  return (
    <div style={{ position: "absolute", left: cx - boxW / 2, top: top - m.t * boxH, width: boxW, height: boxH, transform: flip ? "scaleX(-1)" : undefined,
      filter: `drop-shadow(${o}px 0 0 ${ring}) drop-shadow(-${o}px 0 0 ${ring}) drop-shadow(0 ${o}px 0 ${ring}) drop-shadow(0 -${o}px 0 ${ring}) drop-shadow(0 24px 30px rgba(0,0,0,0.5))` }}>
      <KitFigure kit={d.hero.kit as unknown as Spec} pose={pose ?? d.pose} afterHit={false} t={0.75} speaking={false} kitStyle={d.hero.kitStyle} />
    </div>
  );
};
const Scene: React.FC<{ d: D; filter?: string; style?: React.CSSProperties }> = ({ d, filter, style }) => (
  d.bgSet ? (
    <div style={{ position: "absolute", inset: 0, width: W, height: H, filter, ...style }}><ClipBackdrop beat={{ image: d.image, bgSet: d.bgSet }} t={0.5} /></div>
  ) : <Img src={staticFile(d.image)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", filter, ...style }} />
);
const Vignette: React.FC<{ k?: number }> = ({ k = 0.4 }) => <AbsoluteFill style={{ boxShadow: `inset 0 0 200px rgba(0,0,0,${k})` }} />;
const Rays: React.FC<{ color: string; cx: number; cy: number; n?: number }> = ({ color, cx, cy, n = 18 }) => (
  <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
    {Array.from({ length: n }, (_, i) => {
      const a0 = (i * 2 * Math.PI) / n, a1 = a0 + Math.PI / n, R = 2400;
      return <path key={i} d={`M ${cx} ${cy} L ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} L ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`} fill={color} />;
    })}
  </svg>
);

// 1. hero: the scene, the hero big from the head down, the hook on top
const HeroLayout: React.FC<{ d: D }> = ({ d }) => (
  <AbsoluteFill style={{ background: "#222", overflow: "hidden" }}>
    <Scene d={d} filter="saturate(1.25) contrast(1.05) blur(4px)" style={{ inset: -12, width: W + 24, height: H + 24 }} />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(10,5,2,0.8), rgba(10,5,2,0.45) 28%, rgba(10,5,2,0) 46%)" }} />
    <Hero d={d} cx={W / 2} top={860} head={640} />
    <div style={{ position: "absolute", top: 250, left: 50, right: 50 }}><Headline text={d.big} width={980} height={560} maxLines={3} second={d.accent} /></div>
    <Vignette />
  </AbsoluteFill>
);

// 2. split: a solid accent block with the hook, the scene below with the hero reacting
const SplitLayout: React.FC<{ d: D }> = ({ d }) => (
  <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
    <Scene d={d} filter="saturate(1.15)" style={{ top: 760, height: H - 760 }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 900, background: d.accent, clipPath: "polygon(0 0, 100% 0, 100% 78%, 0 100%)" }} />
    <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 900, clipPath: "polygon(0 0, 100% 0, 100% 78%, 0 100%)",
      backgroundImage: "radial-gradient(rgba(0,0,0,0.12) 3px, transparent 4px)", backgroundSize: "26px 26px" }} />
    <div style={{ position: "absolute", top: 260, left: 50, right: 50 }}><Headline text={d.big} width={980} height={470} maxLines={3} color="#FFFFFF" second="#FFFFFF" stroke={INK} /></div>
    <Hero d={d} cx={640} top={900} head={540} />
    <Vignette k={0.3} />
  </AbsoluteFill>
);

// 3. bigface: comic rays in the accent colour, the hero's face filling the lower frame
const BigFaceLayout: React.FC<{ d: D }> = ({ d }) => (
  <AbsoluteFill style={{ background: d.accent, overflow: "hidden" }}>
    <Rays color="rgba(255,255,255,0.35)" cx={W / 2} cy={1150} />
    <Hero d={d} cx={W / 2} top={720} head={900} />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(10,5,2,0.55), rgba(10,5,2,0) 34%)" }} />
    <div style={{ position: "absolute", top: 250, left: 50, right: 50 }}><Headline text={d.big} width={980} height={420} maxLines={3} color="#FFFFFF" second={YELLOW} /></div>
  </AbsoluteFill>
);

// 4. versus: the same hero before (calm) and after (the strongest reaction), an arrow between them
const VersusLayout: React.FC<{ d: D }> = ({ d }) => (
  <AbsoluteFill style={{ background: "#111", overflow: "hidden" }}>
    <Scene d={d} filter="saturate(0.4) brightness(0.55)" style={{ clipPath: "inset(0 50% 0 0)" }} />
    <Scene d={d} filter="saturate(1.3) brightness(0.95)" style={{ clipPath: "inset(0 0 0 50%)" }} />
    <div style={{ position: "absolute", left: W / 2 - 7, top: 0, bottom: 0, width: 14, background: "#fff" }} />
    <AbsoluteFill style={{ background: "linear-gradient(to bottom, rgba(10,5,2,0.85), rgba(10,5,2,0.4) 30%, rgba(10,5,2,0) 44%)" }} />
    <Hero d={d} cx={290} top={1150} head={330} pose={d.calm} />
    <Hero d={d} cx={790} top={1080} head={400} />
    <svg style={{ position: "absolute", left: W / 2 - 110, top: 1200, overflow: "visible" }} width={220} height={160}>
      <path d="M 10 50 L 130 50 L 130 10 L 210 80 L 130 150 L 130 110 L 10 110 Z" fill={d.accent} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
    </svg>
    <div style={{ position: "absolute", top: 250, left: 50, right: 50 }}><Headline text={d.big} width={980} height={440} maxLines={3} second={d.accent} /></div>
  </AbsoluteFill>
);

// 5. warning: hazard stripes, a red "CẢNH BÁO" tag, the hero in the middle
const Stripes: React.FC<{ top: number }> = ({ top }) => (
  <div style={{ position: "absolute", left: -40, right: -40, top, height: 70, transform: "rotate(-3deg)", border: `6px solid ${INK}`,
    background: `repeating-linear-gradient(45deg, ${YELLOW} 0 50px, ${INK} 50px 100px)` }} />
);
const WarningLayout: React.FC<{ d: D }> = ({ d }) => (
  <AbsoluteFill style={{ background: "#1a1410", overflow: "hidden" }}>
    <Scene d={d} filter="saturate(0.9) brightness(0.6) contrast(1.1) blur(4px)" style={{ inset: -12, width: W + 24, height: H + 24 }} />
    <AbsoluteFill style={{ background: "radial-gradient(ellipse 60% 40% at 50% 70%, rgba(224,35,28,0.35), transparent 70%)" }} />
    <Stripes top={235} />
    <div style={{ position: "absolute", top: 350, left: 0, right: 0, textAlign: "center" }}><Tag text="CẢNH BÁO" size={70} bg={RED} tilt={-3} /></div>
    <div style={{ position: "absolute", top: 490, left: 50, right: 50 }}><Headline text={d.big} width={980} height={430} maxLines={3} color={YELLOW} second="#FFFFFF" /></div>
    <Hero d={d} cx={W / 2} top={980} head={400} />
    <Stripes top={1610} />
  </AbsoluteFill>
);

// 6. number: the number from the hook, giant, the rest of the hook under it, the hero at the side
const NumberLayout: React.FC<{ d: D }> = ({ d }) => {
  const m = d.big.match(/(\d+[.,]?\d*\s*(%|giờ|phút|giây|ngày|lít|ly|lần|tiếng|kg|g|h)?)/i);
  if (!m) return <HeroLayout d={d} />;
  const num = m[0].trim().toUpperCase();
  const rest = d.big.replace(m[0], " ").replace(/\s+/g, " ").trim();
  const size = Math.min(520, 1500 / Math.max(2, num.length * 0.62));
  return (
    <AbsoluteFill style={{ background: INK, overflow: "hidden" }}>
      <Scene d={d} filter="saturate(0.7) brightness(0.4) blur(6px)" style={{ transform: "scale(1.08)" }} />
      <div style={{ position: "absolute", top: 230, left: 0, right: 0, textAlign: "center", fontFamily: HEAVY, fontWeight: 900, fontSize: size, lineHeight: 1.05,
        color: d.accent, WebkitTextStroke: `${Math.round(size * 0.06)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${size * 0.05}px 0 ${INK}, 0 20px 40px rgba(0,0,0,0.6)`,
        transform: "rotate(-4deg)" }}>{num}</div>
      {rest && <div style={{ position: "absolute", top: 260 + size * 1.05, left: 50, right: 50 }}><Headline text={rest} width={980} height={330} maxLines={2} color="#FFFFFF" second={d.accent} /></div>}
      <Hero d={d} cx={W / 2} top={1180} head={400} />
    </AbsoluteFill>
  );
};

// 7. poster: no scene, a flat accent poster with halftone dots, the hero in a white circle, the hook at the bottom
const PosterLayout: React.FC<{ d: D }> = ({ d }) => (
  <AbsoluteFill style={{ background: `linear-gradient(160deg, ${d.accent}, ${INK} 140%)`, overflow: "hidden" }}>
    <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.16) 5px, transparent 6px)", backgroundSize: "34px 34px" }} />
    <div style={{ position: "absolute", left: W / 2 - 400, top: 260, width: 800, height: 800, borderRadius: "50%", background: "#FFF8EC", border: `14px solid ${INK}`,
      boxShadow: "0 30px 60px rgba(0,0,0,0.35)", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: -140, top: 0, width: 1080, height: 1080 }}><Hero d={d} cx={540} top={150} head={440} ring="#FFF8EC" /></div>
    </div>
    <div style={{ position: "absolute", top: 1120, left: 50, right: 50 }}><Headline text={d.big} width={980} height={520} maxLines={3} color="#FFFFFF" second={YELLOW} /></div>
  </AbsoluteFill>
);

const LAYOUTS: Record<string, React.FC<{ d: D }>> = {
  hero: HeroLayout, split: SplitLayout, bigface: BigFaceLayout, versus: VersusLayout, warning: WarningLayout, number: NumberLayout, poster: PosterLayout,
};

export const ClipCover: React.FC<ClipProps> = (props) => {
  const cover = (props.meta as unknown as { cover?: Cover }).cover;
  const beat = props.beats.find((b) => b.id === cover?.beat) ?? props.beats[0]!;
  const hero = beat.cast.find((m) => m.who === "the hero") ?? beat.cast[0];
  const d: D = {
    big: cover?.big ?? props.meta.title, image: beat.image, bgSet: beat.bgSet, hero,
    pose: hero?.poseAfter || hero?.pose || "shocked", calm: cover?.calm || "happy", accent: cover?.accent ?? YELLOW,
  };
  const mine = CLIP_MORE[cover?.layout ?? ""];
  if (mine && hero?.kit) {
    const M = mine;
    return <M d={{ big: d.big, accent: d.accent, calm: d.calm, hero: { kit: hero.kit, pose: d.pose, label: "", kitStyle: hero.kitStyle },
      scene: d.bgSet || d.image ? <Scene d={d} /> : null }} />;
  }
  const more = MORE_LAYOUTS[(cover?.layout ?? "") as keyof typeof MORE_LAYOUTS];
  if (more && hero?.kit) {
    // a story-thumbnail look: the hero plays both sides (calm before, the strong reaction after)
    const side = (pose: string) => ({ kit: hero.kit, pose, label: "", kitStyle: hero.kitStyle });
    const t: ThumbData = {
      layout: cover!.layout as ThumbData["layout"], accent: d.accent, flash: "TIN NÓNG", top: "", big: d.big, quote: "", // a clip has no story name: the tag would only repeat the hook big: d.big, quote: "",
      bg: d.image || null, bgTall: d.image || null, object: null,
      bgNode: d.bgSet ? <ClipBackdrop beat={{ image: d.image, bgSet: d.bgSet }} t={0.5} /> : undefined, villain: side(d.pose), hero: side(d.calm),
    };
    const M = more;
    return <M d={t} W={W} H={H} />;
  }
  const L = LAYOUTS[cover?.layout ?? "hero"] ?? HeroLayout;
  return <L d={d} />;
};
