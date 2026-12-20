/** A set piece on fire (2026-12-14, Short "Trốn ngủ trưa, tôi đốt luôn cây rơm nhà bà Tư": the haystack burning was told but
 *  never shown). Script: `- đạo cụ: cây rơm đang cháy` → prop.burning → this, over the piece: a ring of flame tongues
 *  (orange outside, yellow core) licking up and swaying, dark smoke rolling off the top, a flickering orange light on
 *  everything around. Flat colours, no textures, so it sits in the same flat-ink world as the set. Deterministic in t. */
import React from "react";
import * as THREE from "three";

const rnd = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const Fire3D: React.FC<{ position: [number, number, number]; w: number; h: number; t: number; seed?: number }> = ({ position, w, h, t, seed = 1 }) => {
  const N = 9, S = 7;
  const flames = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 + rnd(i, seed) * 0.6, r = w * 0.32 * (0.55 + 0.45 * rnd(i, seed + 1));
    const ph = rnd(i, seed + 2) * 10, base = h * (0.55 + 0.5 * rnd(i, seed + 3));
    const lick = 1 + 0.28 * Math.sin(t * 9 + ph) * Math.sin(t * 5.3 + ph * 1.7);
    return { x: Math.cos(a) * r, z: Math.sin(a) * r * 0.6, y: h * (0.25 + 0.35 * rnd(i, seed + 4)), hh: base * lick, rr: w * 0.13 * (0.8 + 0.4 * rnd(i, seed + 5)),
      sway: 0.18 * Math.sin(t * 3.1 + ph) };
  });
  const smoke = Array.from({ length: S }, (_, i) => {
    const u = ((t / 2.8 + i / S) % 1 + 1) % 1;
    return { x: (rnd(i, seed + 7) - 0.5) * w * 0.5 + Math.sin(u * 3 + i) * 0.25, y: h * 1.05 + u * h * 1.9, z: (rnd(i, seed + 8) - 0.5) * 0.4,
      r: w * (0.14 + 0.32 * u), o: 0.55 * Math.sin(Math.PI * Math.min(1, u * 1.4)) };
  });
  const flick = 0.8 + 0.2 * Math.sin(t * 13) * Math.sin(t * 7.7 + 1);
  return (
    <group position={position}>
      <pointLight position={[0, h * 0.9, 0.6]} color="#FF8A30" intensity={9 * flick} distance={w * 5 + 4} decay={1.5} />
      {flames.map((f, i) => (
        <group key={`f${i}`} position={[f.x, f.y, f.z]} rotation={[0, 0, f.sway]}>
          <mesh position={[0, f.hh / 2, 0]}>
            <coneGeometry args={[f.rr, f.hh, 7]} />
            <meshBasicMaterial color="#FF5A14" transparent opacity={0.92} toneMapped={false} depthWrite={false} />
          </mesh>
          <mesh position={[0, f.hh * 0.36, 0.02]}>
            <coneGeometry args={[f.rr * 0.55, f.hh * 0.66, 7]} />
            <meshBasicMaterial color="#FFD23A" transparent opacity={0.95} toneMapped={false} depthWrite={false} />
          </mesh>
        </group>
      ))}
      {smoke.map((s, i) => (
        <mesh key={`s${i}`} position={[s.x, s.y, s.z]}>
          <sphereGeometry args={[s.r, 10, 8]} />
          <meshBasicMaterial color={i % 2 ? "#5B5650" : "#77716A"} transparent opacity={s.o} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
};
export const fireSize = (geo: { w?: number; h?: number } | undefined, unit: number) => ({ w: Math.max(0.8, (geo?.w ?? 400) * unit), h: Math.max(0.6, (geo?.h ?? 300) * unit) });
