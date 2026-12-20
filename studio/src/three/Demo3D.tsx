/** Test composition for the 3D set (three/Scene3D.tsx): a BgSet rebuilt in 3D, the kit puppets standing in it as sticker
 *  cut-outs (white outline, like paper figures on a model set), a real camera moving through the set. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import type { BgSet } from "../story/VectorBg";
import { Precip, TimeGrade, atmoOf, lightFromAtmo } from "../story/Atmos";
import { KitFigure, KIT_VIEWBOX } from "../story/KitFigure";
import { LightCtx } from "../story/look25";
import type { Spec } from "../puppet/Character";
import { type Cam3, Set3D, cameraOf, project, sunDir } from "./Scene3D";
import { UNIT } from "./extrude";

export type Cast3 = { kit: Spec; pose: string; x: number; z?: number; talking?: boolean };
export type Demo3DProps = { set: BgSet; cast: Cast3[]; shots?: { from: number; to: number; kind: "crane" | "orbit" | "single" | "two" | "low" }[] };

const ease = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const FIG_H = 760 * UNIT; // the kit box (520 × 760 units, feet on its bottom edge)

/** the camera for a shot at progress u (0–1) */
function shotCam(kind: string, u: number, cast: Cast3[], vertical: boolean): Cam3 {
  const e = ease(u);
  const xs = cast.map((c) => c.x), mid = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0;
  const sp = cast.find((c) => c.talking) ?? cast[0];
  const fov = vertical ? 46 : 34;
  switch (kind) {
    case "crane": return { pos: [mid, lerp(5.2, 2.0, e), lerp(14, 10, e)], look: [mid, lerp(0.6, 1.25, e), -1], fov };
    case "orbit": { const a = lerp(-0.36, 0.16, e), r = 8.8; return { pos: [mid + Math.sin(a) * r, 1.55, Math.cos(a) * r], look: [mid, 1.3, 0], fov, roll: lerp(-1, 1, e) }; }
    case "low": return { pos: [mid + lerp(-1.2, 1.2, e), 0.55, 6.4], look: [mid, 1.6, 0], fov: fov + 4 };
    case "two": return { pos: [mid + lerp(-0.5, 0.5, e), 1.5, lerp(7.4, 6.8, e)], look: [mid, 1.25, 0], fov };
    default: { const x = sp?.x ?? 0; return { pos: [x + 0.55, 1.5, lerp(4.6, 4.0, e)], look: [x, 1.45, 0], fov }; }
  }
}

/** white sticker rim + soft drop shadow around a cut-out, sized to the figure on screen (px) */
const stickerFilter = (id: string, px: number) => (
  <filter key={id} id={id} x="-25%" y="-25%" width="150%" height="150%" colorInterpolationFilters="sRGB">
    <feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(1.5, px * 0.011)} result="fat" />
    <feFlood floodColor="#FFFFFF" result="white" />
    <feComposite in="white" in2="fat" operator="in" result="rim" />
    <feGaussianBlur in="fat" stdDeviation={Math.max(1, px * 0.008)} result="blur" />
    <feOffset in="blur" dx={px * 0.006} dy={px * 0.009} result="off" />
    <feComponentTransfer in="off" result="drop"><feFuncA type="linear" slope="0.3" /></feComponentTransfer>
    <feMerge><feMergeNode in="drop" /><feMergeNode in="rim" /><feMergeNode in="SourceGraphic" /></feMerge>
  </filter>
);

export const Demo3D: React.FC<Demo3DProps> = ({ set, cast, shots }) => {
  const frame = useCurrentFrame();
  const { fps, width: W, height: H, durationInFrames } = useVideoConfig();
  const t = frame / fps, dur = durationInFrames / fps;
  const plan = shots ?? [{ from: 0, to: dur * 0.36, kind: "crane" }, { from: dur * 0.36, to: dur * 0.68, kind: "orbit" }, { from: dur * 0.68, to: dur, kind: "single" }];
  const shot = plan.find((s) => t >= s.from && t < s.to) ?? plan[plan.length - 1]!;
  const cam = shotCam(shot.kind, (t - shot.from) / Math.max(0.1, shot.to - shot.from), cast, H > W);
  const a = atmoOf(set);
  const seed = set.seed ?? 1;
  const lf = lightFromAtmo(a, seed);
  const pc = cameraOf(cam, W / H);
  // shadow direction on the ground: away from the sun
  const sd = sunDir(a, seed), slen = Math.min(3.2, 1 / Math.tan(Math.max(0.12, Math.asin(sd.y))) * 0.7);
  const sAng = Math.atan2(-sd.x, -sd.z);
  const people = cast.map((c, i) => {
    const z = c.z ?? 0;
    const [fx, fy, depth] = project(pc, [c.x, 0, z], W, H);
    const [, hy] = project(pc, [c.x, FIG_H, z], W, H);
    const h = fy - hy;
    const other = cast.find((o) => o !== c);
    return { c, i, fx, fy, h, depth, face: other ? (other.x > c.x ? 1 : -1) : 1 };
  }).sort((p, q) => q.depth - p.depth);
  const shadowTex = React.useMemo(() => {
    const cv = document.createElement("canvas"); cv.width = cv.height = 128;
    const g = cv.getContext("2d")!, gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, "rgba(0,0,0,0.55)"); gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(cv);
  }, []);
  const soft = lf.soft;
  const shadows = (
    <>
      {cast.map((c, i) => (
        <group key={i} position={[c.x, 0.01, c.z ?? 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[1.1, 0.55]} /><meshBasicMaterial map={shadowTex} transparent depthWrite={false} /></mesh>
          {/* the long sun shadow of the figure, laid on the ground away from the sun */}
          <group rotation={[0, sAng, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, slen * 0.5]}>
              <planeGeometry args={[0.9, slen + 0.4]} />
              <meshBasicMaterial map={shadowTex} transparent opacity={(1 - soft * 0.8) * (a.time === "night" ? 0.4 : 0.85)} depthWrite={false} />
            </mesh>
          </group>
        </group>
      ))}
    </>
  );
  return (
    <AbsoluteFill>
      <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, preserveDrawingBuffer: true }}
        camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 400 }}>
        <Set3D set={set} a={a} cam={cam} t={t} extra={shadows} />
      </ThreeCanvas>
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <svg width={0} height={0} style={{ position: "absolute" }}><defs>{people.map(({ i, h }) => stickerFilter(`stk${i}`, h))}</defs></svg>
        <LightCtx.Provider value={{ on: true, side: lf.side, night: a.time === "night", indoor: set.mode === "in", len: lf.len, soft: lf.soft, rim: lf.rim }}>
          {people.map(({ c, i, fx, fy, h, face }) => {
            const w = (h * 520) / 760;
            return (
              <div key={i} style={{ position: "absolute", left: fx - w / 2, top: fy - h, width: w, height: h, transform: face < 0 ? "scaleX(-1)" : undefined, filter: `url(#stk${i})` }}>
                <KitFigure kit={c.kit} pose={c.pose} afterHit={false} t={t} speaking={!!c.talking} seed={`p${i}`} />
              </div>
            );
          })}
        </LightCtx.Provider>
      </AbsoluteFill>
      <Precip a={a} W={W} H={H} t={t} depth={0.6} seed={seed} />
      <TimeGrade a={a} k={0.55} />
    </AbsoluteFill>
  );
};
