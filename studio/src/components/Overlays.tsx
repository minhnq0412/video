import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { colors, fonts, POP, SNAP } from "../lib/theme";

/** "REVIEW SÁCH · <book> — <author>" stamp shown over the panel during the opening seconds. */
export const IntroBadge: React.FC<{ book: string; author: string; scale: number; holdSeconds?: number }> = ({
  book,
  author,
  scale,
  holdSeconds = 4,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pin = spring({ frame: frame - 6, fps, config: POP, durationInFrames: 20 });
  const pout = spring({ frame: frame - Math.round(holdSeconds * fps), fps, config: SNAP, durationInFrames: 14 });
  const p = pin - pout;
  if (p <= 0.001) return null;
  return (
    <div
      style={{
        position: "absolute",
        right: 24 * scale,
        bottom: 24 * scale,
        transform: `rotate(-3deg) scale(${p})`,
        transformOrigin: "100% 100%",
        background: colors.title,
        color: "#fff",
        border: `${4 * scale}px solid ${colors.ink}`,
        borderRadius: 14 * scale,
        boxShadow: `${5 * scale}px ${6 * scale}px 0 ${colors.ink}`,
        padding: `${10 * scale}px ${22 * scale}px`,
        textAlign: "left",
      }}
    >
      <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 22 * scale, letterSpacing: "0.12em", opacity: 0.9 }}>
        REVIEW SÁCH
      </div>
      <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 44 * scale, lineHeight: 1.05, textTransform: "uppercase" }}>
        {book}
      </div>
      <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: 26 * scale }}>{author}</div>
    </div>
  );
};

/** Follow call-to-action that pops over the panel near the end. */
export const OutroCTA: React.FC<{ channel?: string; scale: number }> = ({ channel, scale }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: POP, durationInFrames: 20 });
  const wiggle = Math.sin(frame / 5) * 2 * Math.min(1, frame / fps);
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        transform: `translate(-50%, -50%) rotate(${wiggle}deg) scale(${p})`,
        background: "#FFF6D6",
        border: `${5 * scale}px solid ${colors.ink}`,
        borderRadius: 20 * scale,
        boxShadow: `${6 * scale}px ${8 * scale}px 0 ${colors.ink}`,
        padding: `${18 * scale}px ${34 * scale}px`,
        textAlign: "center",
        maxWidth: "82%",
      }}
    >
      <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 52 * scale, color: colors.title, lineHeight: 1.1 }}>
        THEO DÕI ĐỂ XEM THÊM
      </div>
      <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: 34 * scale, color: colors.ink, marginTop: 6 * scale }}>
        {channel ? `${channel} · ` : ""}mỗi ngày 1 cuốn sách
      </div>
    </div>
  );
};

/** Thin progress strip — boosts completion rate on short-form platforms. */
export const ProgressStrip: React.FC<{ durationInFrames: number; y: number; height: number }> = ({
  durationInFrames,
  y,
  height,
}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [0, durationInFrames - 1], [0, 1], { extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: y, height, background: "#E8E8E4" }}>
      <div style={{ width: `${p * 100}%`, height: "100%", background: colors.title }} />
    </div>
  );
};
