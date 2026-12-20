import React from "react";
import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import type { Beat, CameraMove, Label, LabelSlot } from "../types";
import { colors, fonts, POP } from "../lib/theme";

/** Slow "Ken Burns" motion keeps static illustrations alive. */
function cameraTransform(move: CameraMove, t: number): string {
  const e = t; // linear reads as calm, deliberate camera motion
  switch (move) {
    case "zoom-in":
      return `scale(${interpolate(e, [0, 1], [1.0, 1.1])})`;
    case "zoom-out":
      return `scale(${interpolate(e, [0, 1], [1.1, 1.0])})`;
    case "pan-left":
      return `scale(1.1) translateX(${interpolate(e, [0, 1], [2.8, -2.8])}%)`;
    case "pan-right":
      return `scale(1.1) translateX(${interpolate(e, [0, 1], [-2.8, 2.8])}%)`;
    case "static":
      return `scale(${interpolate(e, [0, 1], [1.0, 1.03])})`;
  }
}

const SLOT_POS: Record<LabelSlot, React.CSSProperties> = {
  "top-left": { left: "6%", top: "8%" },
  "top-right": { right: "6%", top: "8%" },
  "center-left": { left: "5%", top: "45%" },
  "center-right": { right: "5%", top: "45%" },
  "bottom-left": { left: "7%", bottom: "8%" },
  "bottom-right": { right: "7%", bottom: "8%" },
  center: { left: "50%", top: "50%" },
};

/** Deterministic small tilt so labels look hand-placed but never jitter between renders. */
const tiltFor = (text: string) => ((text.length * 37) % 7) - 3;

const LabelTag: React.FC<{ label: Label; beatStart: number; fontSize: number }> = ({ label, beatStart, fontSize }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({ frame: frame - Math.round((label.at - beatStart) * fps), fps, config: POP, durationInFrames: 18 });
  const centred = label.slot === "center";
  return (
    <div
      style={{
        position: "absolute",
        ...SLOT_POS[label.slot],
        transform: `${centred ? "translate(-50%, -50%) " : ""}rotate(${tiltFor(label.text)}deg) scale(${p})`,
        opacity: Math.min(1, p * 1.5),
        padding: "0.18em 0.55em 0.22em",
        background: colors.labelBg,
        border: `4px solid ${colors.ink}`,
        borderRadius: "0.45em",
        boxShadow: `4px 5px 0 ${colors.ink}`,
        fontFamily: fonts.label,
        fontSize,
        lineHeight: 1.15,
        color: colors.ink,
        maxWidth: "48%",
        textAlign: "center",
      }}
    >
      {label.text}
    </div>
  );
};

type Props = { beat: Beat; labelSize: number };

/** One beat: the AI illustration (cover-fit) + camera move + timed Vietnamese labels. */
export const Illustration: React.FC<Props> = ({ beat, labelSize }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const durFrames = Math.max(1, Math.round((beat.end - beat.start) * fps));
  const t = Math.min(1, frame / durFrames);
  // "Page turn": the new drawing wipes in left→right over the previous one (which stays
  // underneath until this beat's Sequence covers it), with a soft shadow on the moving edge.
  const wipe = spring({ frame, fps, config: { damping: 200, stiffness: 140, mass: 0.7 }, durationInFrames: 12 });
  const edge = wipe * 100;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        overflow: "hidden",
        clipPath: wipe < 0.999 ? `inset(0 ${100 - edge}% 0 0)` : undefined,
        boxShadow: wipe < 0.999 ? "12px 0 24px rgba(0,0,0,0.18)" : undefined,
      }}
    >
      <Img
        src={staticFile(beat.image)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: cameraTransform(beat.camera, t),
          transformOrigin: "50% 50%",
        }}
      />
      {beat.labels.map((l, i) => (
        <LabelTag key={i} label={l} beatStart={beat.start} fontSize={labelSize} />
      ))}
    </div>
  );
};
