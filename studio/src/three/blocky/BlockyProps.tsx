/** Set pieces built from the same soft ink-lined blocks as the blocky cast (2026-12-15, user: "cải tiến hết đạo cụ và nhân
 *  vật đi nhé, cho đẹp"). Next to the block figures the story props were flat drawings pressed into thin slabs — paper
 *  cut-outs beside toys, and a bed under its net read as a pane of glass. A piece listed here is modelled in blocks at
 *  the size of its drawing (PROP_GEO w × h, seat height kept so people still lie / sit on it), so cast and props are one
 *  toy world. Anything not listed keeps its extruded drawing. Deterministic: shape from the seed, motion from t. */
import React from "react";
import * as THREE from "three";
import { block, toon, withPixel } from "./Blocky";

export { VOXEL_KINDS } from "./voxkinds";

const rnd = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
const L = 0.012;  // ink line

type G = { w: number; h: number; seat?: number };

/** cây rơm: a Northern straw rick wound round a bamboo pole — a fat bell of straw bands, tufts sticking out, a straw cap
 *  and the pole poking out of the top, a pitchfork leaning on it */
function haystack(g: G, seed: number, burnt: boolean): THREE.Group {
  const o = new THREE.Group();
  const W = g.w * 0.86, H = g.h * 0.95;
  // a heap, not rings (stacked rings read as a beehive): a fat rounded base, a smaller middle, a dome, then clumps of
  // straw of three deep golden shades stuck all over it at odd angles
  const A = burnt ? ["#3A3028", "#4A3A2C", "#2E251E"] : ["#C98A12", "#B07410", "#DDA22A"];
  o.add(block(W, H * 0.5, W * 0.85, A[0]!, 0, H * 0.25, 0, { round: 0.9, line: L }));
  o.add(block(W * 0.8, H * 0.38, W * 0.7, A[2]!, 0, H * 0.58, 0, { round: 0.9, line: L }));
  o.add(block(W * 0.5, H * 0.26, W * 0.46, A[1]!, 0, H * 0.82, 0, { round: 0.95, line: L }));
  for (let i = 0; i < 16; i++) {
    const u = rnd(i, seed + 30), y = H * (0.08 + u * 0.82), half = (W / 2) * (u < 0.45 ? 1 : 1 - (u - 0.45) * 1.15);
    const a = rnd(i, seed + 31) * Math.PI * 2, s = W * (0.16 + 0.12 * rnd(i, seed + 32));
    const c = block(s * 1.3, s * 0.55, s, A[i % 3]!, Math.cos(a) * half * 0.88, y, Math.sin(a) * half * 0.75, { round: 0.85, line: L * 0.9 });
    c.rotation.set((rnd(i, seed + 33) - 0.5) * 0.6, -a, (rnd(i, seed + 34) - 0.5) * 0.7);
    o.add(c);
  }
  // loose straws poking out
  for (let i = 0; i < 10; i++) {
    const a = rnd(i, seed + 40) * Math.PI * 2, y = H * (0.15 + rnd(i, seed + 41) * 0.65), half = (W / 2) * (y < H * 0.45 ? 1 : 1.1 - y / H);
    const t = block(0.2, 0.025, 0.025, burnt ? "#221C18" : "#E8B83A", Math.cos(a) * half * 0.98, y, Math.sin(a) * half * 0.84, { round: 0.3, line: L * 0.5 });
    t.rotation.set(0, -a, (rnd(i, seed + 42) - 0.5) * 1.2);
    o.add(t);
  }
  // straw cap and the pole out of the top
  o.add(block(W * 0.3, H * 0.09, W * 0.28, burnt ? "#2A2420" : "#A86C10", 0, H * 0.97, 0, { round: 0.9, line: L }));
  o.add(block(0.05, H * 0.3, 0.05, "#7A5A34", 0, H * 1.1, 0, { round: 0.3, line: L }));
  if (!burnt) {
    // a pitchfork leaning on the stack (đinh ba)
    const f = new THREE.Group();
    f.add(block(0.035, H * 0.95, 0.035, "#8A6038", 0, H * 0.475, 0, { round: 0.3, line: L * 0.7 }));
    f.add(block(0.2, 0.035, 0.035, "#5A5A5E", 0, H * 0.95, 0, { round: 0.3, line: L * 0.7 }));
    for (const x of [-0.085, 0, 0.085]) f.add(block(0.025, 0.16, 0.025, "#5A5A5E", x, H * 0.95 + 0.08, 0, { round: 0.3, line: L * 0.7 }));
    f.position.set(W * 0.44, 0, W * 0.32); f.rotation.z = -0.32; f.rotation.y = -0.4;
    o.add(f);
  }
  return o;
}

/** a ring of stones, crossed logs and glowing embers; burnt out: black logs, grey ash */
function campfire(g: G, seed: number, out: boolean): THREE.Group {
  const o = new THREE.Group();
  const R = g.w * 0.36;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rnd(i, seed) * 0.3, s = 0.1 + rnd(i, seed + 1) * 0.06;
    o.add(block(s * 1.3, s * 0.8, s, ["#8C8A86", "#A3A09A", "#77746F"][i % 3]!, Math.cos(a) * R, s * 0.4, Math.sin(a) * R * 0.8, { round: 0.5, line: L }));
  }
  for (let i = 0; i < 3; i++) {
    const lg = block(R * 1.5, 0.08, 0.08, out ? "#2E2622" : "#7A5030", 0, 0.08 + i * 0.03, 0, { round: 0.5, line: L });
    lg.rotation.y = (i / 3) * Math.PI + 0.3; lg.rotation.z = 0.12;
    o.add(lg);
  }
  if (out) o.add(block(R * 1.1, 0.06, R * 0.9, "#9A9590", 0, 0.03, 0, { round: 0.6, line: L }));
  else o.add(new THREE.Mesh(new THREE.BoxGeometry(R * 0.7, 0.06, R * 0.6), new THREE.MeshBasicMaterial({ color: "#FF7A2A", toneMapped: false })));
  return o;
}

/** xô gỗ: a staved wooden bucket, two dark hoops, a rope handle, water inside */
function bucket(g: G): THREE.Group {
  const o = new THREE.Group();
  const W = g.w * 0.7, H = g.h * 0.72;
  for (let i = 0; i < 4; i++) o.add(block(W * (0.86 + i * 0.05), H / 4 * 1.04, W * (0.86 + i * 0.05), "#A0703F", 0, (i + 0.5) * H / 4, 0, { round: 0.35, line: L }));
  for (const y of [0.2, 0.8]) o.add(block(W * (0.92 + y * 0.12), 0.035, W * (0.92 + y * 0.12), "#4A3A30", 0, y * H, 0, { round: 0.3, line: L * 0.7 }));
  o.add(block(W * 0.92, 0.02, W * 0.92, "#6EB6E0", 0, H * 0.94, 0, { round: 0.2, line: 0 }));
  for (const s of [-1, 1]) o.add(block(0.025, H * 0.35, 0.025, "#C9A46A", s * W * 0.5, H * 1.12, 0, { round: 0.3, line: L * 0.6 }));
  o.add(block(W * 1.02, 0.025, 0.025, "#C9A46A", 0, H * 1.3, 0, { round: 0.3, line: L * 0.6 }));
  return o;
}

/** đèn dầu: a brass foot, a glass chimney, a small flame */
function lamp(g: G, t: number): THREE.Group {
  const o = new THREE.Group();
  const W = g.w * 0.5, H = g.h * 0.85;
  o.add(block(W, H * 0.12, W, "#C9963A", 0, H * 0.06, 0, { round: 0.4, line: L }));
  o.add(block(W * 0.7, H * 0.28, W * 0.7, "#D9A84A", 0, H * 0.26, 0, { round: 0.5, line: L }));
  const glass = new THREE.Mesh(new THREE.BoxGeometry(W * 0.5, H * 0.5, W * 0.5), new THREE.MeshStandardMaterial({ color: "#DDF0F5", transparent: true, opacity: 0.35, roughness: 0.1, depthWrite: false }));
  glass.position.y = H * 0.66; o.add(glass);
  const f = new THREE.Mesh(new THREE.BoxGeometry(W * 0.14, H * (0.16 + 0.02 * Math.sin(t * 11)), W * 0.14), new THREE.MeshBasicMaterial({ color: "#FFC93A", toneMapped: false }));
  f.position.y = H * 0.58; o.add(f);
  return o;
}

/** a flat bed / chõng / mat at the drawing's seat height: legs, a frame, the top people lie or sit on */
function bed(g: G, kind: string): THREE.Group {
  const o = new THREE.Group();
  const W = g.w * 0.94, top = (g.seat ?? 140) * (g.h > 0 ? 1 : 1), D = Math.min(W * 0.55, 1.1);
  const ty = top;
  if (kind === "mat") {
    // chiếu: a thin woven mat, red and yellow bands
    for (let i = 0; i < 7; i++) o.add(block(W, 0.02, D / 7 * 1.02, i % 2 ? "#D9443A" : "#E8C46A", 0, 0.012, -D / 2 + (i + 0.5) * D / 7, { round: 0.1, line: 0 }));
    o.add(block(W * 1.01, 0.016, D * 1.01, "#B8862E", 0, 0.004, 0, { round: 0.1, line: L * 0.6 }));
    return o;
  }
  const bamboo = kind === "bamboo-bed";
  const wood = bamboo ? "#B9A050" : "#8A5A34", dark = bamboo ? "#8E7A34" : "#6A4428";
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) o.add(block(0.08, ty, 0.08, dark, sx * (W / 2 - 0.06), ty / 2, sz * (D / 2 - 0.06), { round: 0.3, line: L }));
  o.add(block(W, 0.07, D, wood, 0, ty - 0.05, 0, { round: 0.3, line: L }));
  if (bamboo) {
    // the slats of a chõng tre, alternating shades, a gap between each
    const n = 9;
    for (let i = 0; i < n; i++) o.add(block(W * 0.98, 0.03, D / n * 0.8, i % 2 ? "#D8C26A" : "#C7AE55", 0, ty + 0.005, -D / 2 + (i + 0.5) * D / n, { round: 0.4, line: L * 0.6 }));
  } else {
    // a woven mat on the boards, a pillow at the left end
    for (let i = 0; i < 5; i++) o.add(block(W * 0.96, 0.02, D / 5 * 0.98, i % 2 ? "#D9443A" : "#E8C46A", 0, ty + 0.005, -D / 2 + (i + 0.5) * D / 5, { round: 0.1, line: 0 }));
    o.add(block(0.32, 0.1, D * 0.6, "#F2EDE4", -W / 2 + 0.24, ty + 0.06, 0, { round: 0.6, line: L }));
    // the mosquito net tied up for the day: posts, a top frame, the net gathered in white bundles at the corners — never a
    // pane of see-through cloth across the picture
    if (kind === "mosquito-net-bed") {
      const tall = Math.max(g.h - ty, 1.1);
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) o.add(block(0.045, tall, 0.045, dark, sx * (W / 2 - 0.06), ty + tall / 2, sz * (D / 2 - 0.06), { round: 0.3, line: L * 0.8 }));
      for (const sz of [-1, 1]) o.add(block(W, 0.04, 0.04, dark, 0, ty + tall, sz * (D / 2 - 0.06), { round: 0.3, line: L * 0.8 }));
      for (const sx of [-1, 1]) o.add(block(0.04, 0.04, D, dark, sx * (W / 2 - 0.06), ty + tall, 0, { round: 0.3, line: L * 0.8 }));
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) o.add(block(0.18, 0.34, 0.16, "#F4F2EC", sx * (W / 2 - 0.1), ty + tall - 0.22, sz * (D / 2 - 0.1), { round: 0.7, line: L * 0.8 }));
      o.add(block(W * 0.9, 0.12, 0.14, "#F4F2EC", 0, ty + tall - 0.06, -(D / 2 - 0.08), { round: 0.7, line: L * 0.8 }));
    }
  }
  return o;
}

/** the blocks for one story piece, sized to its drawing (scene units); null = not modelled, keep the drawing */
export function voxelProp(kind: string, g: G, seed: number, t: number): THREE.Group | null {
  switch (kind) {
    case "hay-mound-pitchfork": case "haystack": return haystack(g, seed, false);
    case "campfire": return campfire(g, seed, false);
    case "burnt-out-campfire": return campfire(g, seed, true);
    case "wooden-bucket": return bucket(g);
    case "oil-lamp": return lamp(g, t);
    case "bamboo-bed": case "mosquito-net-bed": case "mat": return bed(g, kind);
    default: return null;
  }
}

export const VoxelProp: React.FC<{ kind: string; geo: G; unit: number; seed: number; t: number; position: [number, number, number]; flip?: boolean; pixel?: boolean }> = ({ kind, geo, unit, seed, t, position, flip, pixel = false }) => {
  const g: G = { w: geo.w * unit, h: geo.h * unit, seat: geo.seat != null ? geo.seat * unit : undefined };
  const live = kind === "oil-lamp" ? Math.round(t * 12) : 0;
  const obj = React.useMemo(() => withPixel(pixel, () => voxelProp(kind, g, seed, live / 12)), [kind, g.w, g.h, g.seat, seed, live, pixel]);  // eslint-disable-line react-hooks/exhaustive-deps
  if (!obj) return null;
  return <primitive object={obj} position={position} scale={[flip ? -1 : 1, 1, 1]} />;
};

/** fire in blocks: a heap of flame cubes (red outside, orange, a yellow-white core) that rise, shrink and are reborn, sparks
 *  flying up, grey smoke cubes rolling off the top, and a flickering light. Same toy world as the cast. */
export const BlockyFire: React.FC<{ position: [number, number, number]; w: number; h: number; t: number; seed?: number }> = ({ position, w, h, t, seed = 1 }) => {
  const N = 44;
  const cubes = Array.from({ length: N }, (_, i) => {
    const life = 0.9 + rnd(i, seed) * 0.7, u = (((t + rnd(i, seed + 1) * life) / life) % 1 + 1) % 1;
    // born on the outside of what burns (a heap fills its own middle: flames placed inside it were never seen) and on its
    // top, licking up and inwards as they rise
    const a = rnd(i, seed + 2) * Math.PI * 2, y0 = h * (0.25 + 0.75 * rnd(i, seed + 3)), shell = (w * 0.45) * Math.max(0.25, 1 - (y0 / h) ** 2 * 0.75);
    const r = shell * (1.02 - u * 0.6), y = y0 + u * h * 0.75;
    const core = rnd(i, seed + 9) < 0.3;
    const s = w * (0.13 + 0.09 * rnd(i, seed + 4)) * (1 - u * 0.7);
    const c = u > 0.66 ? "#E8452A" : core && u < 0.4 ? "#FFF2A0" : u < 0.35 ? "#FFD23A" : "#FF8A20";
    return { x: Math.cos(a) * r + Math.sin(t * 3 + i) * 0.03, y, z: Math.sin(a) * r * 0.85, s, c, rot: u * 2 + i };
  });
  const sparks = Array.from({ length: 8 }, (_, i) => {
    const u = (((t * 0.7 + rnd(i, seed + 5)) % 1) + 1) % 1;
    return { x: (rnd(i, seed + 6) - 0.5) * w * 0.8 + Math.sin(u * 6 + i) * 0.1, y: h * 0.6 + u * h * 1.3, z: 0.1, s: 0.035 * (1 - u), o: 1 - u };
  });
  const smoke = Array.from({ length: 6 }, (_, i) => {
    const u = (((t / 3 + i / 6) % 1) + 1) % 1;
    return { x: (rnd(i, seed + 7) - 0.5) * w * 0.4 + u * 0.3, y: h * 1.15 + u * h * 1.6, s: w * (0.18 + 0.3 * u), o: 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.3)) };
  });
  const flick = 0.8 + 0.2 * Math.sin(t * 13) * Math.sin(t * 7.7 + 1);
  return (
    <group position={position}>
      <pointLight position={[0, h * 0.8, 0.6]} color="#FF8A30" intensity={2.5 * flick} distance={w * 4 + 3} decay={1.6} />
      {cubes.map((c, i) => (
        <mesh key={`c${i}`} position={[c.x, c.y, c.z]} rotation={[c.rot * 0.3, c.rot, c.rot * 0.2]}>
          <boxGeometry args={[c.s, c.s, c.s]} />
          <meshBasicMaterial color={c.c} toneMapped={false} />
        </mesh>
      ))}
      {sparks.map((p, i) => (
        <mesh key={`p${i}`} position={[p.x, p.y, p.z]}>
          <boxGeometry args={[p.s, p.s, p.s]} />
          <meshBasicMaterial color="#FFD86A" transparent opacity={p.o} toneMapped={false} />
        </mesh>
      ))}
      {smoke.map((m, i) => (
        <mesh key={`s${i}`} position={[m.x, m.y, -0.1]} rotation={[0.3, i, 0.2]}>
          <boxGeometry args={[m.s, m.s, m.s]} />
          <meshStandardMaterial color="#5E5A58" transparent opacity={m.o} depthWrite={false} roughness={1} />
        </mesh>
      ))}
    </group>
  );
};

export { toon };
