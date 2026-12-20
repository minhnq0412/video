import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { CaptionPage } from "../types";
import { colors, fonts, SNAP } from "../lib/theme";

type Props = { pages: CaptionPage[]; y: number; size: number; maxWidth: number };

function activePage(pages: CaptionPage[], t: number): CaptionPage | null {
  let lo = 0;
  let hi = pages.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const p = pages[mid]!;
    if (t < p.start) hi = mid - 1;
    else if (t >= p.end) lo = mid + 1;
    else return p;
  }
  return null;
}

/**
 * TikTok-style captions: uppercase, chunky white text with a thick dark outline,
 * the word currently being spoken turns cyan and pops slightly. Times come from
 * forced alignment, so highlighting tracks the real voice.
 */
export const KaraokeCaptions: React.FC<Props> = ({ pages, y, size, maxWidth }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const page = activePage(pages, t);
  if (!page) return null;

  const pageFrame = frame - Math.round(page.start * fps);
  const pIn = spring({ frame: pageFrame, fps, config: SNAP, durationInFrames: 8 });

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: y,
        transform: `translateY(-50%) scale(${interpolate(pIn, [0, 1], [0.9, 1])})`,
        opacity: pIn,
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          maxWidth,
          textAlign: "center",
          fontFamily: fonts.caption,
          fontSize: size,
          lineHeight: 1.18,
          textTransform: "uppercase",
          letterSpacing: "0.01em",
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.start && t < w.end;
          const spoken = t >= w.start;
          const wf = frame - Math.round(w.start * fps);
          const bump = active ? interpolate(wf, [0, 3, 7], [1, 1.12, 1.06], { extrapolateRight: "clamp" }) : 1;
          return (
            <React.Fragment key={i}>
              <span
                style={{
                  display: "inline-block",
                  color: active ? colors.highlight : colors.captionFill,
                  opacity: spoken ? 1 : 0.92,
                  WebkitTextStroke: `${Math.round(size * 0.16)}px ${colors.captionStroke}`,
                  paintOrder: "stroke fill",
                  transform: `scale(${bump})`,
                  textShadow: active ? `0 0 ${size * 0.35}px ${colors.highlight}99` : undefined,
                }}
              >
                {w.text}
              </span>{" "}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};
