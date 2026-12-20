import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { colors, fonts } from "./lib/theme";

export type BrandingProps = {
  name: string;
  tagline: string;
  avatarImage: string; // relative to --public-dir
  bannerImage: string;
  withName?: boolean;
};

/** Channel avatar (1024²). Everything important sits inside the central circle platforms crop to. */
export const ChannelAvatar: React.FC<BrandingProps> = ({ name, avatarImage, withName }) => (
  <AbsoluteFill style={{ background: colors.labelBg, alignItems: "center", justifyContent: "center" }}>
    <div
      style={{
        width: 940,
        height: 940,
        borderRadius: "50%",
        overflow: "hidden",
        background: "#fff",
        border: `14px solid ${colors.title}`,
        position: "relative",
      }}
    >
      <Img
        src={staticFile(avatarImage)}
        style={{
          position: "absolute",
          width: "150%",
          left: "-28%",
          top: withName ? "-12%" : "-8%",
          mixBlendMode: "multiply",
          filter: "brightness(1.06) contrast(1.08)",
        }}
      />
      {withName && (
        <div
          style={{
            position: "absolute",
            left: "50%",
            bottom: 70,
            transform: "translateX(-50%) rotate(-3deg)",
            background: colors.title,
            color: "#fff",
            border: `6px solid ${colors.ink}`,
            borderRadius: 18,
            boxShadow: `7px 8px 0 ${colors.ink}`,
            padding: "6px 34px 10px",
            fontFamily: fonts.title,
            fontWeight: 700,
            fontSize: 112,
            lineHeight: 1,
            whiteSpace: "nowrap",
          }}
        >
          {name.toUpperCase()}
        </div>
      )}
    </div>
  </AbsoluteFill>
);

/**
 * YouTube channel banner (2560×1440). Only the central 1546×423 "safe area" shows on every
 * device, so the name, tagline and character all live inside it; the rest is quiet paper.
 */
export const ChannelBanner: React.FC<BrandingProps> = ({ name, tagline, bannerImage }) => {
  const safe = { x: 507, y: 508, w: 1546, h: 423 };
  return (
    <AbsoluteFill style={{ background: "#fff" }}>
      <div style={{ position: "absolute", left: safe.x, top: safe.y, width: safe.w, height: safe.h }}>
        <div style={{ position: "absolute", left: 30, top: 60, width: 1000 }}>
          <div
            style={{
              fontFamily: fonts.title,
              fontWeight: 700,
              fontSize: 176,
              lineHeight: 0.95,
              color: colors.title,
              letterSpacing: "0.01em",
            }}
          >
            {name.toUpperCase()}
          </div>
          <div style={{ fontFamily: fonts.hand, fontWeight: 600, fontSize: 64, color: colors.ink, marginTop: 18, whiteSpace: "nowrap" }}>
            {tagline}
          </div>
        </div>
        <Img
          src={staticFile(bannerImage)}
          style={{
            position: "absolute",
            right: -40,
            bottom: -6,
            height: safe.h + 40,
            mixBlendMode: "multiply",
            filter: "brightness(1.06) contrast(1.08)",
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
