import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import type { BookVideoProps } from "./BookVideo";
import { colors } from "./lib/theme";
import { Headline, INK, Tag } from "./lib/thumbkit";

/**
 * Cover image for TikTok (9:16) and YouTube (16:9): the strongest drawing (first beat by default, or `thumbnailBeat`)
 * large on paper, the hook title in huge red / ink type that fits its box, and a small book tag.
 */
export const Thumbnail: React.FC<BookVideoProps & { thumbnailBeat?: string }> = ({ format, thumbnailBeat, ...props }) => {
  const beat = props.beats.find((b) => b.id === thumbnailBeat) ?? props.beats[0]!;
  const tall = format === "tiktok";
  const tag = `${props.meta.book} · ${props.meta.author}`.toUpperCase();
  const paper = (
    <>
      <AbsoluteFill style={{ background: colors.paper }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(0,0,0,0.07) 1.5px, transparent 1.6px)", backgroundSize: "26px 26px" }} />
    </>
  );
  const title = (w: number, h: number, align: "left" | "center") => (
    <Headline text={props.meta.title} width={w} height={h} maxLines={4} align={align} color={colors.title} second={INK} stroke="#FFFFFF" />
  );

  if (tall) {
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        {paper}
        <Img src={staticFile(beat.image)} style={{ position: "absolute", left: -40, right: -40, bottom: 120, width: 1160, height: 1000, objectFit: "cover",
          WebkitMaskImage: "linear-gradient(to bottom, transparent, black 14%, black 90%, transparent)" }} />
        <div style={{ position: "absolute", top: 200, left: 0, right: 0, textAlign: "center" }}><Tag text={tag} size={40} bg={colors.title} /></div>
        <div style={{ position: "absolute", top: 280, left: 50, right: 50 }}>{title(980, 520, "center")}</div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {paper}
      <Img src={staticFile(beat.image)} style={{ position: "absolute", right: -20, top: 0, width: 1100, height: 1080, objectFit: "cover",
        WebkitMaskImage: "linear-gradient(to right, transparent, black 16%)" }} />
      <div style={{ position: "absolute", left: 60, top: 0, bottom: 0, width: 960, display: "flex", flexDirection: "column", justifyContent: "center", gap: 26 }}>
        <div><Tag text={tag} size={40} bg={colors.title} /></div>
        {title(940, 760, "left")}
      </div>
    </AbsoluteFill>
  );
};
