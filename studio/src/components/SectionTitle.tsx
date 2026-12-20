import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import type { Section } from "../types";
import { colors, fonts, SNAP } from "../lib/theme";

type Props = { section: Section; top: number; size: number; subSize: number; maxWidth: number };

/** Red condensed title + handwritten subtitle. Rendered inside a Sequence spanning the section. */
export const SectionTitle: React.FC<Props> = ({ section, top, size, subSize, maxWidth }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pIn = spring({ frame, fps, config: SNAP, durationInFrames: 14 });
  const pSub = spring({ frame: frame - 8, fps, config: SNAP, durationInFrames: 14 });

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: 0,
        right: 0,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        textAlign: "center",
        padding: "0 40px",
      }}
    >
      <div
        style={{
          maxWidth,
          fontFamily: fonts.title,
          fontWeight: 700,
          fontSize: size,
          lineHeight: 1.2,
          color: colors.title,
          textTransform: "uppercase",
          letterSpacing: "0.01em",
          opacity: pIn,
          transform: `translateY(${interpolate(pIn, [0, 1], [-24, 0])}px)`,
        }}
      >
        {section.title}
      </div>
      {section.subtitle && (
        <div
          style={{
            marginTop: size * 0.22,
            maxWidth,
            fontFamily: fonts.hand,
            fontWeight: 600,
            fontSize: subSize,
            lineHeight: 1.2,
            color: colors.ink,
            opacity: pSub,
            transform: `scale(${interpolate(pSub, [0, 1], [0.92, 1])})`,
          }}
        >
          {section.subtitle}
        </div>
      )}
    </div>
  );
};
