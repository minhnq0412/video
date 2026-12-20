import React from "react";
import { Composition, type CalculateMetadataFunction } from "remotion";
import { BookVideo, type BookVideoProps } from "./BookVideo";
import { Thumbnail } from "./Thumbnail";
import { ShortVideo, SHORT_END_CARD } from "./ShortVideo";
import { ChannelAvatar, ChannelBanner, type BrandingProps } from "./Branding";
import { validateProps } from "./types";
import { layouts, type Format } from "./lib/theme";
// Written by the pipeline for Studio preview; renders always pass --props explicitly.
import devProps from "./dev-props.json";
// Short clips (separate pipeline: bookvid/clips) — own component, own props contract.
import { ClipVideo } from "./clip/ClipVideo";
import { ClipCover } from "./clip/Cover";
import { validateClipProps, type ClipProps } from "./clip/types";
import clipDevProps from "./clip/dev-props.json";
// Story videos (separate pipeline: bookvid/stories) — long 16:9 + Short 9:16.
import { StoryVideo } from "./story/StoryVideo";
import { StoryCover, StoryCoverTT, StoryThumb } from "./story/Thumb";
import { FRAME, validateStoryProps, type StoryProps } from "./story/types";
import storyLongProps from "./story/dev-props-long.json";
import storyShortProps from "./story/dev-props-short.json";
import { KitFigure, KitPortraits } from "./story/KitFigure";
import { KitLightSheet, KitNewSheet } from "./story/look25";

/** the standee kit (style B) in the preview sheets */
const StandeeFigure: React.FC<React.ComponentProps<typeof KitFigure>> = (p) => <KitFigure {...p} kitStyle="standee" />;
const STANDEE_POSES = ["waving", "pointing", "explaining", "hands-on-hips", "thinking", "shocked", "laughing", "running", "sitting"];
const KitStandeePoses: React.FC = () => (
  <div style={{ width: 1920, height: 1080, background: "#F4EBDD", display: "flex", flexWrap: "wrap" }}>
    {(["narrator", MODERN_CAST["Thanh niên"]!, NEW_CAST["Bác sĩ"]!] as const).flatMap((kit, r) => STANDEE_POSES.map((pose, i) => (
      <div key={`${r}${i}`} style={{ position: "relative", width: 213, height: 360 }}>
        <KitFigure kit={kit as never} pose={pose} afterHit={false} t={1.2} speaking={i % 2 === 0} seed={`${r}${i}`} kitStyle="standee" fold={pose === "sitting" ? 0.3 : 0} />
        <div style={{ position: "absolute", bottom: 2, width: "100%", textAlign: "center", font: "600 18px sans-serif" }}>{pose}</div>
      </div>
    )))}
  </div>
);
import { Demo3D, type Demo3DProps } from "./three/Demo3D";
import { BlockyDemo, type BlockyDemoProps } from "./three/blocky/BlockyDemo";
import { CAST, MODERN_CAST, NEW_CAST, TAM_CAM_CAST } from "./puppet/Character";
import { HostShowcase, KitShowcase, showFrames } from "./puppet/Showcase";
import { CATALOG_PAGES, PropCatalog } from "./puppet/PropCatalog";
import { BG_TEST_N, BgTest, GEN_PAGES, GenSheet } from "./puppet/gen/Sheet";
// Character kit (stories): preview sheets of every emotion / part / the cast / gestures.
import { KitBuilds, KitCast, KitFaces, KitFacesB, KitHair, KitHeads, KitMotion, KitProps, KitTamCam, KitTops, KitZoom, KitStoryCast, ChibiSheet, KitCrowd } from "./puppet/Catalog";

const storyMeta =
  (still: boolean): CalculateMetadataFunction<StoryProps> =>
  ({ props }) => {
    const valid = validateStoryProps(props);
    const fr = FRAME[valid.meta.format];
    return { props: valid, fps: 30, durationInFrames: still ? 1 : Math.ceil(valid.meta.duration * 30), width: fr.w, height: fr.h };
  };

const metadataFor =
  (format: Format): CalculateMetadataFunction<BookVideoProps> =>
  ({ props }) => {
    const valid = validateProps(props);
    return {
      props: { ...valid, format },
      fps: valid.meta.fps,
      durationInFrames: Math.ceil(valid.meta.duration * valid.meta.fps),
      width: layouts[format].width,
      height: layouts[format].height,
    };
  };

const defaults = devProps as unknown as BookVideoProps;
const brandDefaults: BrandingProps = {
  name: "Gối Sách",
  tagline: "mỗi ngày 1 cuốn sách",
  avatarImage: "avatar_0.png",
  bannerImage: "banner_0.png",
};

export const RemotionRoot: React.FC = () => (
  <>
    <Composition
      id="TikTok"
      component={BookVideo}
      defaultProps={{ ...defaults, format: "tiktok" }}
      calculateMetadata={metadataFor("tiktok")}
      fps={30}
      durationInFrames={300}
      width={1080}
      height={1920}
    />
    <Composition
      id="YouTube"
      component={BookVideo}
      defaultProps={{ ...defaults, format: "youtube" }}
      calculateMetadata={metadataFor("youtube")}
      fps={30}
      durationInFrames={300}
      width={1920}
      height={1080}
    />
    <Composition
      id="Short"
      component={ShortVideo}
      defaultProps={{ ...defaults, format: "tiktok" }}
      calculateMetadata={({ props }) => {
        const valid = validateProps(props);
        if (!valid.short) throw new Error("Short composition needs props.short = {start, end, index, total}");
        return {
          props: { ...valid, format: "tiktok" as const },
          fps: valid.meta.fps,
          durationInFrames: Math.ceil((valid.short.end - valid.short.start + SHORT_END_CARD) * valid.meta.fps),
          width: 1080,
          height: 1920,
        };
      }}
      fps={30}
      durationInFrames={300}
      width={1080}
      height={1920}
    />
    <Composition
      id="ThumbTikTok"
      component={Thumbnail}
      defaultProps={{ ...defaults, format: "tiktok" }}
      calculateMetadata={async (o) => ({ ...(await metadataFor("tiktok")(o)), durationInFrames: 1 })}
      fps={30}
      durationInFrames={1}
      width={1080}
      height={1920}
    />
    <Composition
      id="ThumbYouTube"
      component={Thumbnail}
      defaultProps={{ ...defaults, format: "youtube" }}
      calculateMetadata={async (o) => ({ ...(await metadataFor("youtube")(o)), durationInFrames: 1 })}
      fps={30}
      durationInFrames={1}
      width={1920}
      height={1080}
    />
    <Composition
      id="Clip"
      component={ClipVideo}
      defaultProps={clipDevProps as unknown as ClipProps}
      calculateMetadata={({ props }) => {
        const valid = validateClipProps(props);
        return { props: valid, fps: 30, durationInFrames: Math.ceil(valid.meta.duration * 30), width: 1080, height: 1920 };
      }}
      fps={30}
      durationInFrames={90}
      width={1080}
      height={1920}
    />
    <Composition
      id="ClipCover"
      component={ClipCover}
      defaultProps={clipDevProps as unknown as ClipProps}
      fps={30}
      durationInFrames={1}
      width={1080}
      height={1920}
    />
    <Composition
      id="StoryLong"
      component={StoryVideo}
      defaultProps={storyLongProps as unknown as StoryProps}
      calculateMetadata={storyMeta(false)}
      fps={30}
      durationInFrames={90}
      width={1920}
      height={1080}
    />
    <Composition
      id="StoryShort"
      component={StoryVideo}
      defaultProps={storyShortProps as unknown as StoryProps}
      calculateMetadata={storyMeta(false)}
      fps={30}
      durationInFrames={90}
      width={1080}
      height={1920}
    />
    <Composition
      id="StoryThumb"
      component={StoryThumb}
      defaultProps={storyLongProps as unknown as StoryProps}
      calculateMetadata={({ props }) => ({ props: validateStoryProps(props), fps: 30, durationInFrames: 1, width: 1920, height: 1080 })}
      fps={30}
      durationInFrames={1}
      width={1920}
      height={1080}
    />
    <Composition
      id="StoryCover"
      component={StoryCover}
      defaultProps={storyLongProps as unknown as StoryProps}
      calculateMetadata={({ props }) => ({ props: validateStoryProps(props), fps: 30, durationInFrames: 1, width: 1080, height: 1920 })}
      fps={30}
      durationInFrames={1}
      width={1080}
      height={1920}
    />
    <Composition
      id="StoryCoverTT"
      component={StoryCoverTT}
      defaultProps={storyLongProps as unknown as StoryProps}
      calculateMetadata={({ props }) => ({ props: validateStoryProps(props), fps: 30, durationInFrames: 1, width: 1080, height: 1920 })}
      fps={30}
      durationInFrames={1}
      width={1080}
      height={1920}
    />
    <Composition
      id="ChannelAvatar"
      component={ChannelAvatar}
      defaultProps={brandDefaults}
      fps={30}
      durationInFrames={1}
      width={1024}
      height={1024}
    />
    <Composition
      id="ChannelBanner"
      component={ChannelBanner}
      defaultProps={brandDefaults}
      fps={30}
      durationInFrames={1}
      width={2560}
      height={1440}
    />
    <Composition id="KitPortraits" component={KitPortraits} defaultProps={{ items: [] as { kit: "narrator"; pose: string }[] }}
      calculateMetadata={({ props }) => ({ width: Math.max(1, props.items.length) * 240, height: 360 })} fps={30} durationInFrames={1} width={240} height={360} />
    <Composition id="KitShowcase" component={KitShowcase} defaultProps={{ kitStyle: "classic" as "classic" | "chibi" }} fps={30} durationInFrames={showFrames(30)} width={1920} height={1080} />
    <Composition id="HostShowcase" component={HostShowcase} fps={30} durationInFrames={showFrames(30)} width={1920} height={1080} />
    <Composition id="ChibiSheet" component={ChibiSheet} fps={30} durationInFrames={90} width={1920} height={1080} />
    <Composition id="KitFaces" component={KitFaces} fps={30} durationInFrames={1} width={1920} height={760} />
    <Composition id="KitFacesB" component={KitFacesB} fps={30} durationInFrames={1} width={1920} height={760} />
    <Composition id="KitBuilds" component={KitBuilds} fps={30} durationInFrames={1} width={1920} height={540} />
    <Composition id="KitCrowd" component={KitCrowd} fps={30} durationInFrames={1} width={1920} height={1080} />
    <Composition id="KitHair" component={KitHair} fps={30} durationInFrames={1} width={1920} height={1160} />
    <Composition id="KitHeads" component={KitHeads} fps={30} durationInFrames={1} width={2100} height={2350} />
    <Composition id="KitTops" component={KitTops} fps={30} durationInFrames={1} width={1920} height={520} />
    <Composition id="KitProps" component={KitProps} fps={30} durationInFrames={1} width={1920} height={900} />
    {/* every set piece with a puppet silhouette for scale, one page per frame */}
    <Composition id="BgTest" component={BgTest} fps={1} durationInFrames={BG_TEST_N} width={1920} height={1080} />
    <Composition id="GenSheet" component={GenSheet} fps={1} durationInFrames={GEN_PAGES} width={1920} height={1080} />
    <Composition id="PropCatalog" component={PropCatalog} fps={1} durationInFrames={CATALOG_PAGES} width={1920} height={1080} />
    <Composition id="KitCast" component={KitCast} fps={30} durationInFrames={1} width={1920} height={520} />
    <Composition id="KitTamCam" component={KitTamCam} fps={30} durationInFrames={1} width={1920} height={520} />
    <Composition id="KitMotion" component={KitMotion} fps={30} durationInFrames={360} width={1920} height={1080} />
    <Composition id="KitStoryCast" component={KitStoryCast} defaultProps={{ cast: [] }} fps={30} durationInFrames={1} width={1920} height={620} />
    {/* 2.5D shading check: the same puppets lit from the left / flat / indoor / night (story/look25.tsx) */}
    <Composition id="KitLight" component={() => <KitLightSheet Figure={KitFigure as never} specs={["narrator", ...Object.values(TAM_CAM_CAST).slice(0, 4), ...Object.values(MODERN_CAST).slice(0, 3), CAST["Gióng lớn"], { animal: "buffalo", color: "#5A5250" }]} />}
      fps={30} durationInFrames={1} width={1920} height={1440} />
    <Composition id="KitNew" component={() => <KitNewSheet Figure={KitFigure as never} cast={NEW_CAST} />} fps={30} durationInFrames={1} width={2240} height={1300} />
    <Composition id="StandeeNew" component={() => <KitNewSheet Figure={StandeeFigure as never} cast={NEW_CAST} />} fps={30} durationInFrames={1} width={2240} height={1300} />
    <Composition id="StandeeLight" component={() => <KitLightSheet Figure={StandeeFigure as never} specs={["narrator", ...Object.values(TAM_CAM_CAST).slice(0, 4), ...Object.values(MODERN_CAST).slice(0, 3), CAST["Gióng lớn"], { animal: "buffalo", color: "#5A5250" }]} />}
      fps={30} durationInFrames={1} width={1920} height={1440} />
    <Composition id="StandeePoses" component={KitStandeePoses} fps={30} durationInFrames={1} width={1920} height={1080} />
    <Composition id="BlockyDemo" component={BlockyDemo} defaultProps={{ set: { mode: "out", pieces: [] }, cast: [] } as unknown as BlockyDemoProps} fps={30} durationInFrames={240} width={1920} height={1080}
      calculateMetadata={({ props }) => ({ props, durationInFrames: Math.round(((props as BlockyDemoProps & { duration?: number }).duration ?? 8) * 30) })} />
    <Composition id="Demo3D" component={Demo3D} defaultProps={{ set: { mode: "out", pieces: [] }, cast: [] } as Demo3DProps} fps={30} durationInFrames={300} width={1080} height={1920}
      calculateMetadata={({ props }) => ({ props, durationInFrames: Math.round(((props as Demo3DProps & { duration?: number }).duration ?? 10) * 30),
        width: (props as Demo3DProps & { long?: boolean }).long ? 1920 : 1080, height: (props as Demo3DProps & { long?: boolean }).long ? 1080 : 1920 })} />
    <Composition id="KitZoom" component={KitZoom} defaultProps={{ who: "narrator", expr: "neutral" as const }} fps={30} durationInFrames={90} width={1080} height={1476} />
  </>
);
