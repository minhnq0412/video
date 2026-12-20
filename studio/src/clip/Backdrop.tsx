/** A clip beat's backdrop: the vector set (story VectorBg, or SpecialBg for the body / space / sea / studio) when the beat has
 *  a bgSet, else its AI picture. Frame 1080×1920. */
import React from "react";
import { Img, staticFile } from "remotion";
import { VectorBg, VectorFg, type BgSet } from "../story/VectorBg";
import { SpecialBg, isSpecial } from "./SpecialBg";
import type { ClipBeat } from "./types";

const W = 1080, H = 1920;

export const ClipBackdrop: React.FC<{ beat: Pick<ClipBeat, "image" | "bgSet">; t: number; style?: React.CSSProperties }> = ({ beat, t, style }) => {
  const set = beat.bgSet;
  if (set && isSpecial(set as { mode?: string })) return <SpecialBg set={set as never} W={W} H={H} t={t} />;
  if (set) return <VectorBg set={set as unknown as BgSet} W={W} H={H} t={t} />;
  return <Img src={staticFile(beat.image)} style={style ?? { position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />;
};

/** Near plants framing an outdoor shot, over the cast (story VectorFg). */
export const ClipForeground: React.FC<{ beat: Pick<ClipBeat, "bgSet">; t: number }> = ({ beat, t }) => {
  const set = beat.bgSet;
  if (!set || isSpecial(set as { mode?: string })) return null;
  return <VectorFg set={set as unknown as BgSet} W={W} H={H} t={t} />;
};
