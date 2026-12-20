/** `> cận <đồ>` (look "3d"): the thing the line is about fills the frame, sharp, in front of the scene gone soft behind
 *  it. A hand item is drawn flat (the same drawing the puppets hold); a set piece stands as its 3D model on a turntable,
 *  lit by the scene's own light. */
import React from "react";
import { AbsoluteFill, continueRender, delayRender } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import vocab from "../puppet/vocab.json";
import { HeldItem, PROP_GEO } from "../puppet/Props";
import { Prop3D, UNIT, propObject } from "../three/extrude";
import { SetLights, cameraOf, type Cam3 } from "../three/Scene3D";
import type { Atmo } from "./Atmos";

const ease = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;

const CamTo: React.FC<{ cam: Cam3 }> = ({ cam }) => {
  const { camera, size } = useThree();
  const c = cameraOf(cam, size.width / size.height);
  (camera as THREE.PerspectiveCamera).fov = c.fov;
  camera.position.copy(c.position);
  camera.quaternion.copy(c.quaternion);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  return null;
};

export const isItem = (kind: string) => kind in (vocab.items as Record<string, unknown>);

export const InsertShot: React.FC<{ kind: string; t: number; dur: number; W: number; H: number; a: Atmo; seed: number; night: boolean }> = ({ kind, t, dur, W, H, a, seed, night }) => {
  const u = Math.max(0, Math.min(1, t / Math.max(1, dur))), e = ease(u);
  const glow = night ? "rgba(255,214,140,0.30)" : "rgba(255,246,226,0.42)";
  return (
    <AbsoluteFill>
      {/* a pool of light behind the object, the rest of the frame a little darker */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 46% 52% at 50% 50%, ${glow} 0%, rgba(0,0,0,0) 70%), radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 45%, rgba(20,12,6,0.38) 100%)` }} />
      {isItem(kind) ? <FlatItem kind={kind} e={e} t={t} W={W} H={H} /> : <PropModel kind={kind} e={e} t={t} W={W} H={H} a={a} seed={seed} night={night} />}
    </AbsoluteFill>
  );
};

const FlatItem: React.FC<{ kind: string; e: number; t: number; W: number; H: number }> = ({ kind, e, t, W, H }) => {
  // the drawings are made at hand size around the grip point: measure the drawing, then fit it to ~70 % of the frame
  const ref = React.useRef<SVGGElement>(null);
  const [box, setBox] = React.useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [handle] = React.useState(() => delayRender(`insert ${kind}`));
  React.useLayoutEffect(() => {
    const b = ref.current?.getBBox();
    setBox(b && b.width > 1 ? { x: b.x, y: b.y, w: b.width, h: b.height } : { x: -80, y: -80, w: 160, h: 160 });
    continueRender(handle);
  }, [kind, handle]);
  const b = box ?? { x: -80, y: -80, w: 160, h: 160 };
  const fit = Math.min((W * 0.62) / b.w, (H * 0.66) / b.h) * lerp(0.94, 1.06, e);  // and a slow push in
  const tilt = Math.sin(t * 0.9) * 3;
  const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
  return (
    <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0, overflow: "visible" }}>
      <g transform={`translate(${W / 2} ${H * 0.48}) rotate(${tilt}) scale(${fit}) translate(${-cx} ${-cy})`} style={{ filter: "drop-shadow(0 18px 14px rgba(30,18,8,0.35))", opacity: box ? 1 : 0 }}>
        <g ref={ref}><HeldItem kind={kind} /></g>
      </g>
    </svg>
  );
};

const PropModel: React.FC<{ kind: string; e: number; t: number; W: number; H: number; a: Atmo; seed: number; night: boolean }> = ({ kind, e, t, W, H, a, seed, night }) => {
  // the model's real extent (a kite on a long string is mostly air: frame what is there)
  const ext = React.useMemo(() => {
    const b = new THREE.Box3().setFromObject(propObject(kind, seed, night, 0).group);
    if (b.isEmpty()) { const g = PROP_GEO[kind] ?? { w: 300, h: 300 }; return { cx: 0, y0: 0, wm: g.w * UNIT, hm: g.h * UNIT }; }
    return { cx: (b.min.x + b.max.x) / 2, y0: Math.max(0, b.min.y), wm: Math.max(0.05, b.max.x - b.min.x), hm: Math.max(0.05, b.max.y - Math.max(0, b.min.y)) };
  }, [kind, seed, night]);
  const { wm, hm } = ext;
  const fov = 30, tan = Math.tan((fov * Math.PI) / 360);
  // the piece fills ~62 % of the height (or ~70 % of the width), pushing in slowly, seen a little from above
  const d = Math.max(hm / (0.62 * 2 * tan), wm / (0.7 * 2 * tan * (W / H))) * lerp(1.08, 0.94, e);
  const cam: Cam3 = { pos: [ext.cx + lerp(-0.25, 0.25, e) * wm, ext.y0 + hm * 0.62 + d * 0.12, d], look: [ext.cx, ext.y0 + hm * 0.48, 0], fov };
  const floor = React.useMemo(() => new THREE.ShadowMaterial({ opacity: 0.28 }), []);
  React.useEffect(() => () => floor.dispose(), [floor]);
  return (
    <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }} camera={{ fov, position: cam.pos, near: 0.05, far: 200 }}>
      <CamTo cam={cam} />
      <SetLights a={a} seed={seed} flash={0} room={a.time === "night"} />
      <group rotation={[0, lerp(-0.32, 0.22, e) + Math.sin(t * 0.7) * 0.03, 0]}>
        <Prop3D kind={kind} night={night} t={t} v={seed} position={[0, 0, 0]} />
      </group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow material={floor}>
        <planeGeometry args={[Math.max(wm, hm) * 4, Math.max(wm, hm) * 4]} />
      </mesh>
    </ThreeCanvas>
  );
};
