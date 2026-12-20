import React from "react";
import { AbsoluteFill, Html5Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionPage } from "../types";
import { fonts } from "../lib/theme";
import { CastLayer, ClipSetPieces } from "./Cast";
import { ClipBackdrop, ClipForeground } from "./Backdrop";
import type { ClipBeat, ClipProps } from "./types";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
/** Seconds a non-cut transition overlaps the previous beat. */
const TRANSITION = 0.35;

/** Where the camera zooms towards: the main character's face if known, else frame centre. */
function focus(b: ClipBeat): [number, number] {
  if (b.cast.length) {
    const m = b.cast[0]!;
    return [(m.x / 1080) * 100, ((m.floor - m.sprite.h * 0.8) / 1920) * 100];
  }
  if (!b.bbox) return [50, 45];
  const [x0, y0, x1, y1] = b.bbox;
  return [((x0 + x1) / 2) * 100, (y0 + (y1 - y0) * 0.3) * 100];
}

function cameraScale(b: ClipBeat, p: number, sinceHit: number, fps: number, f: number, hitF: number): { scale: number; x: number } {
  switch (b.camera) {
    case "zoom-in":
      return { scale: interpolate(p, [0, 1], [1.0, 1.1]), x: 0 };
    case "zoom-out":
      return { scale: interpolate(p, [0, 1], [1.1, 1.0]), x: 0 };
    case "pan-left":
      return { scale: 1.1, x: interpolate(p, [0, 1], [3, -3]) };
    case "pan-right":
      return { scale: 1.1, x: interpolate(p, [0, 1], [-3, 3]) };
    case "static":
      return { scale: 1.03, x: 0 };
    case "punch": {
      // Drift slowly, then snap in hard on the hit word and hold.
      const s = sinceHit < 0 ? 0 : spring({ frame: f - hitF, fps, config: { damping: 14, stiffness: 320, mass: 0.5 } });
      return { scale: interpolate(p, [0, 1], [1.0, 1.04]) + 0.26 * s, x: 0 };
    }
  }
}

/** One beat. `lead` = frames this Sequence starts BEFORE the beat (its transition-in overlap). */
const BeatView: React.FC<{ beat: ClipBeat; lead: number }> = ({ beat, lead }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = Math.max(0, frame - lead); // beat-local frame (frozen at 0 during the transition-in)
  const dur = Math.max(0.1, beat.end - beat.start);
  const t = f / fps;
  const hitF = Math.round((beat.hit - beat.start) * fps);
  const sinceHit = t - (beat.hit - beat.start);

  // Camera (whole stage: background + characters)
  const cam = cameraScale(beat, t / dur, sinceHit, fps, f, hitF);
  const cutIn = beat.transition === "cut" ? interpolate(f, [0, 5], [1.06, 1], clamp) : 1; // energy on hard cuts
  let sx = 0;
  let sy = 0;
  if (beat.effect === "shake" && sinceHit >= 0 && sinceHit < 0.5) {
    const amp = 30 * Math.exp(-sinceHit * 7);
    sx = amp * Math.sin(f * 2.7);
    sy = amp * Math.cos(f * 3.3);
  }
  const [fx, fy] = focus(beat);

  // Legacy beats: character lifted from the picture, only ever scaled UP from its feet (no ghosting).
  let charScale = 1;
  let origin = "50% 100%";
  if (!beat.cast.length && beat.cutout && beat.bbox) {
    const [x0, , x1, y1] = beat.bbox;
    origin = `${((x0 + x1) / 2) * 100}% ${y1 * 100}%`;
    const breathe = 0.018 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 1.3));
    const pop = sinceHit >= 0 && sinceHit < 0.45 && hitF > 1 ? 0.07 * Math.sin((Math.PI * sinceHit) / 0.45) : 0;
    charScale = 1 + breathe + pop + interpolate(f, [0, 8], [0.08, 0], clamp);
  }

  // Transition-in over the previous beat.
  const tp = lead > 0 ? Math.min(1, frame / lead) : 1;
  const ease = 1 - (1 - tp) ** 3;
  let enter: React.CSSProperties = {};
  if (tp < 1) {
    if (beat.transition === "zoom") enter = { opacity: ease, transform: `scale(${1.35 - 0.35 * ease})`, filter: `blur(${(1 - ease) * 14}px)` };
    else if (beat.transition === "fade") enter = { opacity: ease };
    else if (beat.transition === "whip") enter = { transform: `translateX(${(1 - ease) * 100}%)`, filter: `blur(${(1 - ease) * 24}px)` };
  }

  const flash = beat.effect === "flash" ? interpolate(sinceHit, [0, 0.05, 0.35], [0, 0.85, 0], clamp) : 0;
  const imgStyle: React.CSSProperties = { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" };

  return (
    <AbsoluteFill style={{ overflow: "hidden", ...enter }}>
      <AbsoluteFill
        style={{
          transform: `translate(${sx}px, ${sy}px) translateX(${cam.x}%) scale(${cam.scale * cutIn})`,
          transformOrigin: `${fx}% ${fy}%`,
        }}
      >
        <ClipBackdrop beat={beat} t={t} style={imgStyle} />
        <ClipSetPieces beat={beat} t={f / fps} part="back" />
        {beat.cast.length > 0 && <CastLayer cast={beat.cast} f={f} hitF={hitF} fps={fps} beat={beat} />}
        <ClipSetPieces beat={beat} t={f / fps} part="front" />
        <ClipForeground beat={beat} t={t} />
        {!beat.cast.length && beat.cutout && (
          <Img
            src={staticFile(beat.cutout)}
            style={{ ...imgStyle, transform: `scale(${charScale})`, transformOrigin: origin, filter: "drop-shadow(0 8px 10px rgba(0,0,0,0.35))" }}
          />
        )}
      </AbsoluteFill>
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
    </AbsoluteFill>
  );
};

function activePage(pages: CaptionPage[], t: number): CaptionPage | null {
  for (const p of pages) if (t >= p.start && t < p.end) return p;
  return null;
}

/** One or two words at a time, big, popping in as they are spoken. Sits in the upper third: images are
 *  wide shots with the characters in the lower half, so this area is wall / sky and never a face. */
const CAPTION_Y = 620;

const WordCaptions: React.FC<{ pages: CaptionPage[] }> = ({ pages }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const page = activePage(pages, frame / fps);
  if (!page) return null;
  const p = spring({ frame: frame - Math.round(page.start * fps), fps, config: { damping: 12, stiffness: 300, mass: 0.5 }, durationInFrames: 8 });
  const size = 78; // 112 covered too much of the scene
  return (
    <div style={{ position: "absolute", left: 40, right: 40, top: CAPTION_Y, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          transform: `translateY(-50%) scale(${interpolate(p, [0, 1], [0.55, 1])})`,
          fontFamily: fonts.caption,
          fontSize: size,
          lineHeight: 1.1,
          color: "#fff",
          WebkitTextStroke: `${Math.round(size * 0.17)}px #111`,
          paintOrder: "stroke fill",
          textShadow: "0 10px 18px rgba(0,0,0,0.45)",
          textAlign: "center",
          whiteSpace: "nowrap",
        }}
      >
        {page.words.map((w) => w.text).join(" ").toLowerCase()}
      </div>
    </div>
  );
};

export const ClipVideo: React.FC<ClipProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      {props.beats.map((b, i) => {
        const start = Math.round(b.start * fps);
        const lead = i > 0 && b.transition !== "cut" ? Math.round(TRANSITION * fps) : 0;
        const next = props.beats[i + 1];
        // Stay on screen until the next beat has fully covered this one.
        const nextLead = next && next.transition !== "cut" ? Math.round(TRANSITION * fps) : 0;
        const to = next ? Math.round(next.start * fps) : durationInFrames;
        const from = Math.max(0, start - lead);
        return (
          <Sequence key={b.id} from={from} durationInFrames={Math.max(1, to - from + (nextLead ? 1 : 0))} name={b.id}>
            <BeatView beat={b} lead={start - from} />
          </Sequence>
        );
      })}
      <WordCaptions pages={props.captions} />
      <Html5Audio src={staticFile(props.audio)} />
      {props.music && <Html5Audio src={staticFile(props.music)} volume={props.musicVolume} />}
    </AbsoluteFill>
  );
};
