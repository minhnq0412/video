import React from "react";
import { AbsoluteFill, Sequence, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { BookVideo, type BookVideoProps } from "./BookVideo";
import { IntroBadge, ProgressStrip } from "./components/Overlays";
import { colors, fonts, layouts, POP, SNAP } from "./lib/theme";

/** Seconds of end card appended after the cut. */
export const SHORT_END_CARD = 2.0;

const EndCard: React.FC<{ book: string; author: string; channel: string; part: string }> = ({ book, author, channel, part }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const bg = interpolate(frame, [0, 6], [0, 1], { extrapolateRight: "clamp" });
  const p1 = spring({ frame: frame - 4, fps, config: POP, durationInFrames: 18 });
  const p2 = spring({ frame: frame - 12, fps, config: SNAP, durationInFrames: 14 });
  return (
    <AbsoluteFill
      style={{
        background: `rgba(255,255,255,${bg})`, // fully opaque — the next chapter must not show through
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "0 70px",
      }}
    >
      <div style={{ transform: `scale(${p1})` }}>
        <div style={{ fontFamily: fonts.title, fontWeight: 700, fontSize: 104, lineHeight: 1.22, color: colors.title }}>
          XEM TRỌN CÂU CHUYỆN
        </div>
        <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: 58, color: colors.ink, marginTop: 26 }}>
          📖 {book}
          <div style={{ fontSize: 40, opacity: 0.75, marginTop: 6 }}>{author}</div>
        </div>
      </div>
      <div
        style={{
          marginTop: 60,
          opacity: p2,
          transform: `translateY(${interpolate(p2, [0, 1], [30, 0])}px) rotate(-2deg)`,
          background: colors.title,
          color: "#fff",
          border: `5px solid ${colors.ink}`,
          borderRadius: 18,
          boxShadow: `7px 8px 0 ${colors.ink}`,
          padding: "14px 40px 18px",
          fontFamily: fonts.title,
          fontWeight: 700,
          fontSize: 62,
        }}
      >
        trên kênh {channel.toUpperCase()}
        <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: 34 }}>{part}</div>
      </div>
    </AbsoluteFill>
  );
};

const HookRibbon: React.FC<{ book: string; part: string }> = ({ book, part }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame, fps, config: SNAP, durationInFrames: 12 });
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        top: 86,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        opacity: p,
        transform: `translateY(${interpolate(p, [0, 1], [-16, 0])}px)`,
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          background: colors.ink,
          color: "#FFFDF5",
          borderRadius: 999,
          padding: "8px 22px",
          fontFamily: fonts.title,
          fontWeight: 700,
          fontSize: 30,
          letterSpacing: "0.03em",
          textTransform: "uppercase",
          maxWidth: "72%",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        📖 {book}
      </div>
      <div
        style={{
          background: colors.title,
          color: "#FFFFFF",
          border: `3px solid ${colors.ink}`,
          borderRadius: 999,
          padding: "6px 18px",
          fontFamily: fonts.title,
          fontWeight: 700,
          fontSize: 28,
        }}
      >
        {part}
      </div>
    </div>
  );
};

/**
 * YouTube Short (9:16): a window [short.start, short.end] of the TikTok layout + a top hook ribbon,
 * a book badge at the start, its own progress strip, and an end card pointing to the full video.
 */
export const ShortVideo: React.FC<BookVideoProps> = (props) => {
  const { fps } = useVideoConfig();
  const short = props.short!;
  const startF = Math.round(short.start * fps);
  const bodyF = Math.round((short.end - short.start) * fps);
  const L = layouts.tiktok;
  const channel = props.meta.channel || "Gối Sách";
  const partBadge = short.total > 1 ? `PHẦN ${short.index}/${short.total}` : "TÓM TẮT";
  return (
    <AbsoluteFill style={{ background: colors.paper }}>
      <Sequence from={-startF} name="window">
        <BookVideo {...props} format="tiktok" />
      </Sequence>
      <HookRibbon book={props.meta.book} part={partBadge} />
      <div style={{ position: "absolute", left: L.panel.x, top: L.panel.y, width: L.panel.w, height: L.panel.h, overflow: "hidden", pointerEvents: "none" }}>
        <Sequence durationInFrames={Math.min(bodyF, Math.round(3.6 * fps))} name="book-badge">
          <IntroBadge book={props.meta.book} author={props.meta.author} scale={1} holdSeconds={2.8} />
        </Sequence>
      </div>
      <Sequence durationInFrames={bodyF} name="progress">
        <ProgressStrip durationInFrames={bodyF} y={L.panel.y + L.panel.h} height={10} />
      </Sequence>
      <Sequence from={bodyF} name="end-card">
        <EndCard
          book={props.meta.book}
          author={props.meta.author}
          channel={channel}
          part={short.total > 1 ? `phần ${short.index}/${short.total} · bản đầy đủ trên kênh` : "bản đầy đủ trên kênh"}
        />
      </Sequence>
    </AbsoluteFill>
  );
};
