/** Look test for the blocky 3D kit, cut like a film: a wide shot, a two-shot and close-ups on whoever speaks, each shot
 *  a slow camera move, the set going soft behind the cast as the camera closes in. Two canvases with the same camera:
 *  the set (blurred per shot) and the cast on top (sharp), the cast's own shadows laid on an invisible floor. */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { BgSet } from "../../story/VectorBg";
import { TimeGrade, atmoOf } from "../../story/Atmos";
import { kitPose } from "../../story/KitFigure";
import type { Spec } from "../../puppet/Character";
import { type Cam3, Set3D, SetLights, cameraOf } from "../Scene3D";
import { Blocky } from "./Blocky";

export type BlockyCast = { kit: Spec; pose: string; x: number; z?: number; item?: string; walk?: "walk" | "run" | "sneak"; from?: number };
export type BlockyShot = { to: number; kind: "wide" | "two" | "close"; on: number[]; talker?: number; line?: string; poses?: Record<number, string> };
export type BlockyDemoProps = { set: BgSet; cast: BlockyCast[]; shots?: BlockyShot[]; look?: "toy" | "pixel" };

const ease = (u: number) => u * u * (3 - 2 * u);

function shotCam(s: BlockyShot, u: number, xs: number[], vertical: boolean): Cam3 {
  const e = ease(u);
  const sel = s.on.map((i) => xs[i]!), mid = (Math.min(...sel) + Math.max(...sel)) / 2;
  const fov = vertical ? 46 : 30;
  if (s.kind === "wide") return { pos: [mid + 0.8 - e * 0.6, 2.0 - e * 0.35, 7.6 - e * 1.4], look: [mid, 0.55, -0.4], fov };
  if (s.kind === "two") return { pos: [mid + 0.25 + e * 0.25, 1.0, 3.7 - e * 0.35], look: [mid, 0.62, 0], fov };
  // close-up: over the shoulder side, the face a little off centre, a slow push in
  const x = sel[0]!;
  return { pos: [x + 0.55 - e * 0.12, 0.95, 2.05 - e * 0.3], look: [x + 0.12, 0.82, 0], fov: fov - 2 };
}

/** keeps the cast canvas's camera on the shot */
const CamSync: React.FC<{ cam: Cam3 }> = ({ cam }) => {
  const { camera, size } = useThree();
  const c = cameraOf(cam, size.width / size.height);
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = c.fov; pc.position.copy(c.position); pc.up.copy(c.up); pc.quaternion.copy(c.quaternion); pc.updateProjectionMatrix();
  return null;
};

export const BlockyDemo: React.FC<BlockyDemoProps> = ({ set, cast, shots, look }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const t = frame / fps, dur = durationInFrames / fps;
  const plan = shots ?? [{ to: dur, kind: "wide", on: cast.map((_, i) => i) } as BlockyShot];
  const si = Math.max(0, plan.findIndex((s) => t < s.to));
  const shot = plan[si] ?? plan[plan.length - 1]!;
  const from = si > 0 ? plan[si - 1]!.to : 0;
  const u = Math.min(1, (t - from) / Math.max(0.1, shot.to - from));
  const a = atmoOf(set);
  // where everyone stands now (a walker comes in from the side and stops on its mark)
  const pos = cast.map((c) => {
    if (!c.walk) return { x: c.x, walking: false };
    const t0 = c.from ?? 0, x0 = c.x + 3.2, walkDur = 2.2;
    const k = Math.min(1, Math.max(0, (t - t0) / walkDur));
    return { x: x0 + (c.x - x0) * k, walking: k > 0 && k < 1 };
  });
  const cam = shotCam(shot, u, pos.map((p) => p.x), H > W);
  const blur = { wide: 0, two: 2.2, close: 5 }[shot.kind] * (W / 1920);
  const people = cast.map((c, i) => {
    const seed = `demo${i}`;
    const talking = shot.talker === i;
    const poseName = shot.poses?.[i] ?? c.pose;
    const now = kitPose(poseName, t - from, talking, seed, { item: c.item });
    const prev = kitPose(poseName, Math.max(0, t - from - 0.1), talking, seed, { item: c.item });
    const p = pos[i]!;
    // face the one who talks (three-quarters to the camera); a walker faces the way it goes
    const tx = shot.talker !== undefined && shot.talker !== i ? pos[shot.talker]!.x : cam.pos[0];
    const yaw = p.walking ? -Math.PI / 2 : THREE.MathUtils.clamp((tx - p.x) * 0.35, -0.75, 0.75);
    return (
      <group key={i} position={[p.x, 0, c.z ?? 0]}>
        <Blocky spec={c.kit} pose={now.p} prev={prev.p} expr={now.m.expr} hands={now.hands} speaking={talking} t={t} seed={seed} look={look}
          move={{ gait: p.walking ? c.walk : null, yaw, look: talking ? 0 : Math.sin(t * 0.6 + i) * 0.12 }} />
      </group>
    );
  });
  const cut = interpolate(t - from, [0, 0.12], [0.35, 0], { extrapolateRight: "clamp" }); // a soft dip at every cut
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ filter: blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : undefined, transform: blur > 0.2 ? "scale(1.02)" : undefined }}>
        <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, preserveDrawingBuffer: true }}
          camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 400 }}>
          <Set3D set={set} a={a} cam={cam} t={t} pixel={look === "pixel"} />
        </ThreeCanvas>
      </AbsoluteFill>
      <AbsoluteFill>
        <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
          camera={{ fov: cam.fov, position: cam.pos, near: 0.05, far: 400 }}>
          <CamSync cam={cam} />
          <SetLights a={a} seed={set.seed ?? 1} flash={0} room={set.mode === "in"} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]} receiveShadow>
            <planeGeometry args={[40, 40]} />
            <shadowMaterial opacity={0.32} />
          </mesh>
          {people}
        </ThreeCanvas>
      </AbsoluteFill>
      <TimeGrade a={a} k={0.45} />
      {/* warm glow from the light side + a soft vignette: the film look */}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 78% 18%, rgba(255,200,140,0.28), rgba(255,200,140,0) 55%)", mixBlendMode: "screen" }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.42) 100%)" }} />
      {shot.line && (
        <div style={{ position: "absolute", left: 0, right: 0, bottom: H * 0.1, textAlign: "center", fontFamily: "Arial Rounded MT Bold, Arial, sans-serif", fontWeight: 900,
          fontSize: H * 0.058, color: "#FFFFFF", WebkitTextStroke: `${H * 0.006}px #1E1616`, paintOrder: "stroke", padding: "0 8%" }}>{shot.line}</div>
      )}
      <AbsoluteFill style={{ background: "#000", opacity: cut }} />
    </AbsoluteFill>
  );
};
