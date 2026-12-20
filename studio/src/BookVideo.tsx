import React, { useMemo } from "react";
import { AbsoluteFill, Html5Audio, Sequence, interpolate, staticFile, useVideoConfig } from "remotion";
import type { CaptionPage, VideoProps } from "./types";
import { colors, layouts, type Format } from "./lib/theme";
import { SectionTitle } from "./components/SectionTitle";
import { Illustration } from "./components/Illustration";
import { KaraokeCaptions } from "./components/KaraokeCaptions";
import { IntroBadge, OutroCTA, ProgressStrip } from "./components/Overlays";

export type BookVideoProps = VideoProps & { format: Format };

const toFrames = (s: number, fps: number) => Math.round(s * fps);
/** Previous drawing stays under the next one while it wipes in. */
const OVERLAP_FRAMES = 14;
const OUTRO_SECONDS = 4.5;

/** Merge caption pages into "someone is speaking" intervals (seconds). */
function speechIntervals(pages: CaptionPage[]): Array<[number, number]> {
  const out: Array<[number, number]> = [];
  for (const p of pages) {
    const last = out[out.length - 1];
    if (last && p.start - last[1] < 0.35) last[1] = Math.max(last[1], p.end);
    else out.push([p.start, p.end]);
  }
  return out;
}

/** Same props, two layouts: TikTok 9:16 (primary) and YouTube 16:9. */
export const BookVideo: React.FC<BookVideoProps> = ({ format, ...props }) => {
  const { fps } = useVideoConfig();
  // Always the FULL video length (a Short renders a window of it, offset by a negative Sequence).
  const durationInFrames = Math.ceil(props.meta.duration * fps);
  const short = props.short;
  const shortEndF = short ? Math.round(short.end * fps) : Infinity;
  const shortStartF = short ? Math.round(short.start * fps) : 0;
  // Remotion passes volume callbacks the frame counted from where the media STARTS PLAYING in this
  // render (it adds the negative Sequence offset). In a Short that is the short's own clock, so we
  // shift it back to the full-video clock before using any absolute timing.
  const absFrame = (f: number) => f + shortStartF;
  // In a Short, voice and music fade out right at the cut and stay silent under the end card.
  const cutGainAbs = (f: number) =>
    short
      ? interpolate(f, [shortEndF - 0.6 * fps, shortEndF], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) *
        interpolate(f, [shortStartF, shortStartF + 0.5 * fps], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
      : 1;
  const voiceVolume = (f: number) => cutGainAbs(absFrame(f));
  const L = layouts[format];
  const panel = L.panel;
  const s = panel.w / 1080; // overlay scale relative to the TikTok panel
  const speech = useMemo(() => speechIntervals(props.captions), [props.captions]);

  // Background music: low under the voice in body chapters, a touch more presence in the first
  // (intro) and last (outro) chapter, rising in longer pauses; fades out over the last 2 s.
  const vBody = props.musicVolume?.speech ?? 0.08;
  const vEdge = props.musicVolume?.introOutro ?? 0.13;
  const vGap = props.musicVolume?.gap ?? 0.22;
  const secs = props.sections;
  const introEnd = secs.length > 1 ? secs[0]!.end : Infinity;
  const outroStart = secs.length > 2 ? secs[secs.length - 1]!.start : Infinity;
  const speechLevel = (t: number) => {
    const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
    if (t < (introEnd + outroStart) / 2) return interpolate(t, [introEnd - 0.5, introEnd + 0.5], [vEdge, vBody], clamp);
    return interpolate(t, [outroStart - 0.5, outroStart + 0.5], [vBody, vEdge], clamp);
  };
  const musicVolume = (vf: number) => {
    const f = absFrame(vf);
    const t = f / fps;
    const base = speechLevel(t);
    const fadeOutEnd = interpolate(f, [durationInFrames - 2 * fps, durationInFrames - 1], [1, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    let dist = Infinity;
    for (const [a, b] of speech) {
      if (t >= a && t <= b) return base * fadeOutEnd * cutGainAbs(f);
      dist = Math.min(dist, Math.abs(t - a), Math.abs(t - b));
    }
    return interpolate(dist, [0, 0.25], [base, Math.max(base, vGap)], { extrapolateRight: "clamp" }) * fadeOutEnd * cutGainAbs(f);
  };

  const lastBeat = props.beats[props.beats.length - 1]!;
  const outroFrom = Math.max(toFrames(lastBeat.start, fps), durationInFrames - toFrames(OUTRO_SECONDS, fps));

  return (
    <AbsoluteFill style={{ background: colors.paper }}>
      {/* Illustration panel */}
      <div
        style={{
          position: "absolute",
          left: panel.x,
          top: panel.y,
          width: panel.w,
          height: panel.h,
          overflow: "hidden",
          background: colors.paperShade,
          borderRadius: format === "youtube" ? 24 : 0,
        }}
      >
        {props.beats.map((b, i) => {
          const from = toFrames(b.start, fps);
          const isLast = i === props.beats.length - 1;
          const dur = Math.max(1, toFrames(b.end, fps) - from + (isLast ? 0 : OVERLAP_FRAMES));
          return (
            <Sequence key={b.id} name={b.id} from={from} durationInFrames={dur}>
              <Illustration beat={b} labelSize={format === "tiktok" ? 46 : 38} />
            </Sequence>
          );
        })}
        {!short && (
          <Sequence name="intro-badge" from={0} durationInFrames={Math.min(durationInFrames, toFrames(6, fps))}>
            <IntroBadge book={props.meta.book} author={props.meta.author} scale={s} />
          </Sequence>
        )}
        {!short && (
          <Sequence name="outro" from={outroFrom}>
            <OutroCTA channel={props.meta.channel} scale={s} />
          </Sequence>
        )}
      </div>

      {format === "tiktok" && !short && <ProgressStrip durationInFrames={durationInFrames} y={panel.y + panel.h} height={8} />}

      {/* Chapter titles */}
      {props.sections.map((sec) => (
        <Sequence
          key={sec.id}
          name={`title-${sec.id}`}
          from={toFrames(sec.start, fps)}
          durationInFrames={Math.max(1, toFrames(sec.end, fps) - toFrames(sec.start, fps))}
        >
          <SectionTitle
            section={sec}
            top={L.title.top}
            size={L.title.size}
            subSize={L.title.subSize}
            maxWidth={L.width - 120}
          />
        </Sequence>
      ))}

      <KaraokeCaptions pages={props.captions} y={L.caption.y} size={L.caption.size} maxWidth={L.caption.maxWidth} />

      <Html5Audio src={staticFile(props.audio)} volume={short ? voiceVolume : undefined} />
      {props.music && <Html5Audio src={staticFile(props.music)} volume={musicVolume} />}
    </AbsoluteFill>
  );
};
