import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";
import { loadFont as loadMali } from "@remotion/google-fonts/Mali";
import { loadFont as loadCoiny } from "@remotion/google-fonts/Coiny";
import { loadFont as loadItim } from "@remotion/google-fonts/Itim";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";

const vi = { subsets: ["vietnamese" as const, "latin" as const] };

export const fonts = {
  /** Condensed bold — red chapter title. */
  title: loadOswald("normal", { weights: ["700"], ...vi }).fontFamily,
  /** Handwritten — subtitle under the title. */
  hand: loadMali("normal", { weights: ["600"], ...vi }).fontFamily,
  /** Chunky rounded — karaoke captions. */
  caption: loadCoiny("normal", { weights: ["400"], ...vi }).fontFamily,
  /** Casual — labels overlaid on illustrations. */
  label: loadItim("normal", { weights: ["400"], ...vi }).fontFamily,
  /** Rounded heavy — "punch" Short captions (Coiny's V reads as U: "VÌ" came out "UÌ", 2026-12-19). */
  punch: loadBaloo("normal", { weights: ["800"], ...vi }).fontFamily,
};

export const colors = {
  paper: "#FFFFFF",
  paperShade: "#F4F4F2",
  ink: "#151515",
  title: "#C8312B",
  highlight: "#7FE6F5",
  captionFill: "#FFFFFF",
  captionStroke: "#141414",
  labelBg: "#FFFDF5",
};

export type Format = "tiktok" | "youtube";

/** Layout boxes per format, in px. The illustration panel is a square-ish box. */
export const layouts: Record<
  Format,
  {
    width: number;
    height: number;
    title: { top: number; size: number; subSize: number };
    panel: { x: number; y: number; w: number; h: number };
    caption: { y: number; size: number; maxWidth: number };
  }
> = {
  // Both panels are 4:3 so one AI image (generated at 1280x960) serves both formats uncropped.
  tiktok: {
    width: 1080,
    height: 1920,
    title: { top: 250, size: 88, subSize: 52 },
    panel: { x: 0, y: 560, w: 1080, h: 810 },
    caption: { y: 1580, size: 72, maxWidth: 980 },
  },
  youtube: {
    width: 1920,
    height: 1080,
    title: { top: 34, size: 66, subSize: 36 },
    panel: { x: 480, y: 200, w: 960, h: 720 },
    caption: { y: 1000, size: 52, maxWidth: 1700 },
  },
};

export const SNAP = { damping: 200, stiffness: 260, mass: 0.6 } as const;
export const POP = { damping: 11, stiffness: 190, mass: 0.6 } as const;
