/** The blocky 3D kit (2026-12-14): story characters as chunky toy figures in the 3D set — rounded blocks with a pixel
 *  face, ink outlines and toon light, so they belong to the same world as the extruded set pieces and the camera can
 *  move round them. Big head (≈ 3 heads tall, a little comic), jointed elbows and knees (a block figure with real
 *  bends), hair and hats stacked from voxels.
 *
 *  Driven by the SAME data as the 2D kits: Spec (puppet/Character.tsx) for the look, Pose (puppet/rig.ts) for the joint
 *  angles of every gesture in puppet/motions.ts + moves.ts, Expr for the face. On top of the 2D pose it adds what only
 *  a 3D body can do: turning (yaw), a real walk cycle along the direction of travel, breathing, weight shift, squash
 *  and stretch when it bobs, hair that lags behind the head, blinking and a mouth that moves with the words.
 *  Units: metres, origin = between the feet on the floor, facing +z. Everything is a pure function of t (Remotion). */
import React from "react";
import * as THREE from "three";
import type { Hands, Spec } from "../../puppet/Character";
import type { Expr, Pose } from "../../puppet/rig";
import { FACE_H, FACE_W, faceTextureHD as faceTexture, faceTexturePixel } from "./face";
import { type PixelKind, pglow, pixelMat } from "./pixel";

// ── materials ───────────────────────────────────────────────────────────────
let GRAD: THREE.DataTexture | null = null;
function gradient(): THREE.DataTexture {
  if (GRAD) return GRAD;
  // two soft light steps: a lit side and a gently shaded side (no hard black core)
  const d = new Uint8Array([178, 178, 178, 255, 255, 255, 255, 255]);
  GRAD = new THREE.DataTexture(d, 2, 1, THREE.RGBAFormat);
  GRAD.magFilter = GRAD.minFilter = THREE.NearestFilter;
  GRAD.needsUpdate = true;
  return GRAD;
}
/** colours a touch lighter and warmer than the spec: toy plastic, not cardboard */
const soften = (hex: string, k = 0.1) => { const c = new THREE.Color(hex); c.lerp(new THREE.Color("#FFF6EC"), k); return c; };
const MATS = new Map<string, THREE.Material>();
export function toon(color: string): THREE.Material {
  let m = MATS.get(color);
  if (!m) MATS.set(color, (m = new THREE.MeshToonMaterial({ color: soften(color), gradientMap: gradient() })));
  return m;
}
/** the ink line: the block's own surface pushed out along its (smooth) normals, back faces only, so the line keeps
 *  one even width round the rounded corners (a scaled copy left gaps and streaks where it cut through the surface) */
const OUTLINES = new Map<number, THREE.ShaderMaterial>();
function outline(w: number): THREE.ShaderMaterial {
  let m = OUTLINES.get(w);
  if (!m) OUTLINES.set(w, (m = new THREE.ShaderMaterial({
    uniforms: { w: { value: w }, c: { value: new THREE.Color("#3A2626") } },
    vertexShader: "uniform float w; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * w, 1.0); }",
    fragmentShader: "uniform vec3 c; void main() { gl_FragColor = vec4(c, 1.0); }",
    side: THREE.BackSide,
  })));
  return m;
}
const GLASS = new THREE.MeshToonMaterial({ color: "#BFE6F5", transparent: true, opacity: 0.32, gradientMap: null, depthWrite: false });

const GEOS = new Map<string, THREE.BufferGeometry>();
function rbox(w: number, h: number, d: number, round = 0.3): THREE.BufferGeometry {
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}|${round}`;
  let g = GEOS.get(key);
  if (!g) GEOS.set(key, (g = roundedBox(w, h, d, 3, Math.min(w, h, d) * round)));
  return g;
}
/** a box with rounded edges and smooth normals. (three's RoundedBoxGeometry works out its corner normals as if the box
 *  were 1 m wide: smaller blocks came out as lumpy bones; here the vertex is normalised to the unit box first.) */
function roundedBox(w: number, h: number, d: number, seg: number, r: number): THREE.BufferGeometry {
  const s = seg * 2 + 1;
  r = Math.min(w / 2, h / 2, d / 2, r);
  const g = new THREE.BoxGeometry(1, 1, 1, s, s, s).toNonIndexed();
  const pos = g.attributes.position!.array as Float32Array, nor = g.attributes.normal!.array as Float32Array;
  const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, half = 0.5 / s;
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i]!, y = pos[i + 1]!, z = pos[i + 2]!;
    n.set(x - Math.sign(x) * half, y - Math.sign(y) * half, z - Math.sign(z) * half).normalize();
    pos[i] = bx * Math.sign(x) + n.x * r; pos[i + 1] = by * Math.sign(y) + n.y * r; pos[i + 2] = bz * Math.sign(z) + n.z * r;
    nor[i] = n.x; nor[i + 1] = n.y; nor[i + 2] = n.z;
  }
  g.deleteAttribute("uv");
  // the box's half size on every vertex: the pixel look shades by position inside the box (pixel.ts)
  const hb = new Float32Array(pos.length);
  for (let i = 0; i < hb.length; i += 3) { hb[i] = w / 2; hb[i + 1] = h / 2; hb[i + 2] = d / 2; }
  g.setAttribute("bhalf", new THREE.BufferAttribute(hb, 3));
  g.computeBoundingSphere();
  return g;
}
const LINE = 0.011; // ink outline width (m)

/** the look being built: "toy" (soft rounded blocks, ink line, toon light) or "pixel" (sharp cubes covered in shaded
 *  texels, no line — pixel.ts). Set by <Blocky look> for the duration of its build / render (React renders synchronously). */
let PIXEL = false;
/** builds `f` with block() in the pixel look (set pieces made of the cast's blocks: BlockyProps.tsx) */
export function withPixel<T>(on: boolean, f: () => T): T { const was = PIXEL; PIXEL = on; try { return f(); } finally { PIXEL = was; } }
let SKIN_C = "";
/** a soft rounded block with its ink line, centre at (x, y, z) */
export function block(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, opts: { round?: number; line?: number; mat?: THREE.Material; kind?: PixelKind } = {}): THREE.Mesh {
  if (PIXEL && !opts.mat) {
    const m = new THREE.Mesh(rbox(w, h, d, 0.07), pixelMat(color, opts.kind ?? (color === SKIN_C ? "skin" : "cloth")));
    m.position.set(x, y, z);
    m.castShadow = true;
    return m;
  }
  const m = new THREE.Mesh(rbox(w, h, d, opts.round ?? 0.3), opts.mat ?? toon(color));
  m.position.set(x, y, z);
  // casts onto the set but takes no shadow itself (the toon steps do the shading)
  m.castShadow = true;
  const t = opts.line ?? LINE;
  if (t > 0) m.add(new THREE.Mesh(m.geometry, outline(t)));
  return m;
}

// ── body sizes (chibi: the head is ~40 % of the height) ─────────────────────
type Dims = { head: number; tw: number; th: number; td: number; armT: number; upper: number; fore: number; hand: number; legT: number; thigh: number; shin: number;
  footH: number; footL: number; hunch: number };
const ADULT: Dims = { head: 0.5, tw: 0.36, th: 0.34, td: 0.27, armT: 0.12, upper: 0.15, fore: 0.14, hand: 0.13, legT: 0.14, thigh: 0.13, shin: 0.11, footH: 0.07, footL: 0.19, hunch: 0 };
const KID: Dims = { head: 0.46, tw: 0.3, th: 0.27, td: 0.23, armT: 0.105, upper: 0.12, fore: 0.11, hand: 0.115, legT: 0.125, thigh: 0.1, shin: 0.085, footH: 0.06, footL: 0.16, hunch: 0 };
const DIMS: Record<string, Dims> = {
  adult: ADULT,
  woman: { ...ADULT, tw: 0.32, th: 0.33, td: 0.24, armT: 0.11, hand: 0.12, legT: 0.13 },
  big: { ...ADULT, head: 0.52, tw: 0.48, th: 0.4, td: 0.34, armT: 0.15, hand: 0.16, legT: 0.17, footL: 0.22 },
  fat: { ...ADULT, head: 0.52, tw: 0.47, th: 0.36, td: 0.4, armT: 0.14, hand: 0.15, legT: 0.16 },
  thin: { ...ADULT, head: 0.47, tw: 0.28, th: 0.38, td: 0.22, armT: 0.1, upper: 0.17, fore: 0.16, legT: 0.115, thigh: 0.16, shin: 0.14 },
  old: { ...ADULT, hunch: 8 },
  oldwoman: { ...ADULT, tw: 0.32, th: 0.32, td: 0.25, armT: 0.11, hand: 0.12, legT: 0.13, hunch: 11 },
  boy: KID,
  girl: { ...KID, tw: 0.28 },
  child: { ...KID, head: 0.44, tw: 0.27, th: 0.24, td: 0.21, armT: 0.1, upper: 0.1, fore: 0.1, hand: 0.11, legT: 0.115, thigh: 0.085, shin: 0.075, footH: 0.055, footL: 0.15 },
};
/** pixel look proportions (the reference: head ≈ a quarter of the height, the body as wide as the head and half as deep,
 *  arms half its width, two legs side by side as wide as the body) — the build's own differences scale along */
function pixelDims(b: Dims): Dims {
  const head = b.head * 0.74, tw = b.tw * 1.02;
  return { ...b, head, tw, th: b.th * 1.45, td: b.td * 0.78, armT: tw * 0.42, upper: b.upper * 1.45, fore: b.fore * 1.4, hand: tw * 0.4,
    legT: tw * 0.47, thigh: b.thigh * 1.6, shin: b.shin * 1.6, footH: b.footH * 1.1, footL: tw * 0.5 };
}
function dimsOf(spec: Spec, pixel: boolean): Dims {
  const d = DIMS[spec.build] ?? DIMS.adult!;
  return pixel ? pixelDims(d) : d;
}
export function blockyHeight(spec: Spec, look: "toy" | "pixel" = "toy"): number {
  const d = dimsOf(spec, look === "pixel");
  return d.footH + d.shin + d.thigh + 0.04 + d.th + 0.02 + d.head;
}

// ── clothes ─────────────────────────────────────────────────────────────────
const BARE_ARMS = new Set(["tank", "ao_may_o", "yem", "loincloth", "fur"]);
const SHORT_SLEEVE = new Set(["tshirt", "polo", "short_shirt", "ao_hoc_sinh", "ao_so_mi_hoa", "ao_the_thao", "ao_the_duc", "ba_ba", "apron", "overalls"]);
/** garments that hang below the waist: robe to the shins, coat / dress / tunic to the knees */
const GOWN: Record<string, number> = { long_bao: 0.98, quan_phuc: 0.95, fur: 0.42, robe: 0.85, monk: 0.9, ao_the: 0.8, tu_than: 0.8, kimono: 0.9, dress: 0.55, ao_dai: 0.85, lab_coat: 0.6, tunic: 0.4, noblesse: 0.6, ao_toi: 0.6, armour: 0.3, apron: 0 };
const OPEN_FRONT = new Set(["suit", "tee_jacket", "lab_coat", "hoodie", "ao_gile", "noblesse", "ao_toi"]);
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return `#${c.getHexString()}`; };

// ── hair & hats (voxels in head units: head = 1, centre of the head at 0) ─────
type V = [x: number, y: number, z: number, w: number, h: number, d: number, rx?: number, rz?: number];
/** the hair mass: a shell a little bigger than the head over its top, sides and back, its front set back behind the face
 *  (the face block shows through in front, the hair frames it) */
const SHELL: V = [0, 0.17, -0.06, 1.08, 0.76, 0.96];
const BACK: V = [0, 0.1, -0.47, 1.06, 0.86, 0.12];
/** a stepped pixel fringe over the forehead: blocks of uneven length */
// (2026-12-18) five tufts of different length, each tilted, thick enough to read as hair — the old four thin strips at one
// height read as a brown plank across the forehead ("nhân vật không đẹp")
const FRINGE: V[] = [[-0.39, 0.33, 0.45, 0.2, 0.27, 0.11, 0, 0.18], [-0.18, 0.36, 0.46, 0.22, 0.22, 0.11, 0, 0.06], [0.04, 0.31, 0.465, 0.24, 0.31, 0.11, 0, -0.06],
  [0.25, 0.36, 0.46, 0.21, 0.22, 0.11, 0, -0.12], [0.42, 0.31, 0.44, 0.16, 0.29, 0.11, 0, -0.22]];
const BASE: V[] = [SHELL, ...FRINGE];
const CURTAINS: V[] = [[-0.54, -0.05, 0.02, 0.09, 0.8, 0.92], [0.54, -0.05, 0.02, 0.09, 0.8, 0.92]];
/** a hanging strand (ponytail, pigtail, braid) — drawn as a chain that swings: [x, y, z, links, link size] */
type Tail = { x: number; y: number; z: number; n: number; s: number; dir: [number, number] };

function hairOf(style: string, seed: number): { v: V[]; tails: Tail[] } {
  const r = (i: number) => { const x = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
  switch (style) {
    case "bald": case "monk": return { v: [], tails: [] };
    // đầu trọc để chỏm: shaved, one tuft of hair left at the front-top, a little lock flicking up (a Northern village kid)
    case "chom": return { v: [[0, 0.56, 0.18, 0.36, 0.14, 0.38], [0.02, 0.68, 0.26, 0.24, 0.14, 0.22, -0.25, 0.2], [0.06, 0.8, 0.3, 0.12, 0.12, 0.12, -0.5, 0.45]], tails: [] };
    // a stone-age mane: a big shaggy mass, clumps sticking out at odd angles, long at the back and sides
    case "wild": return { v: [[0, 0.2, -0.08, 1.2, 0.86, 1.04], [0, -0.05, -0.5, 1.2, 1.1, 0.2], [-0.6, -0.15, -0.05, 0.16, 0.95, 0.9], [0.6, -0.15, -0.05, 0.16, 0.95, 0.9],
      ...Array.from({ length: 6 }, (_, i): V => [(r(i) - 0.5) * 1.1, 0.6 + r(i + 4) * 0.14, (r(i + 7) - 0.6) * 0.8, 0.26, 0.2, 0.26, (r(i + 2) - 0.5) * 0.8, (r(i + 5) - 0.5) * 0.9]),
      [-0.34, 0.42, 0.48, 0.16, 0.26, 0.07, 0, 0.3], [-0.06, 0.44, 0.49, 0.14, 0.2, 0.07, 0, -0.15], [0.26, 0.42, 0.48, 0.18, 0.28, 0.07, 0, -0.35]], tails: [] };
    case "receding": return { v: [BACK, [-0.55, 0.12, -0.2, 0.11, 0.4, 0.6], [0.55, 0.12, -0.2, 0.11, 0.4, 0.6]], tails: [] };
    case "buzz": case "tucked": return { v: [[0, 0.2, -0.06, 1.05, 0.66, 0.94]], tails: [] };
    case "spiky": return { v: [...BASE, ...[-0.32, -0.1, 0.12, 0.34, 0].map((x, i): V => [x, 0.62, i === 4 ? -0.25 : 0.0, 0.14, 0.2, 0.14, -0.35, -x * 1.2])], tails: [] };
    case "mohawk": return { v: [[0, 0.68, -0.05, 0.2, 0.36, 1.05], [0, 0.1, -0.53, 0.2, 0.7, 0.1]], tails: [] };
    case "afro": return { v: [[0, 0.48, -0.08, 1.55, 0.85, 1.45], [-0.62, 0.15, -0.1, 0.35, 0.6, 1.1], [0.62, 0.15, -0.1, 0.35, 0.6, 1.1], ...FRINGE], tails: [] };
    case "curly": case "fluffy": return { v: [...BASE, ...Array.from({ length: 7 }, (_, i): V => [(r(i) - 0.5) * 0.9, 0.62 + r(i + 9) * 0.08, (r(i + 3) - 0.5) * 0.9, 0.32, 0.24, 0.32])], tails: [] };
    case "messy": case "narrator": case "tuft": case "short": case "side_part":
      return { v: [SHELL, ...(style === "side_part" ? [[0.14, 0.33, 0.53, 0.8, 0.15, 0.1, 0, -0.12] as V] : FRINGE),
        ...(style === "tuft" ? [[0.05, 0.72, 0.2, 0.18, 0.26, 0.18, -0.4, 0.3] as V] : []),
        ...(style === "messy" || style === "narrator" ? Array.from({ length: 4 }, (_, i): V => [(r(i) - 0.5) * 0.8, 0.66, (r(i + 5) - 0.5) * 0.7, 0.26, 0.16, 0.26, 0, (r(i + 2) - 0.5) * 0.6]) : [])], tails: [] };
    case "bob": case "pixie": case "hime": case "wavy":
      return { v: [...BASE, ...CURTAINS.map((c): V => style === "pixie" ? [c[0], 0.12, c[2], c[3], 0.5, c[5]] : c), ...(style === "hime" ? [[0, -0.1, -0.56, 1.1, 1.2, 0.13] as V] : [])], tails: [] };
    case "long": case "long_wavy": case "white_long":
      return { v: [...BASE, ...CURTAINS, [0, -0.45, -0.57, 1.12, 1.95, 0.14]], tails: [] };
    case "ponytail": return { v: BASE, tails: [{ x: 0, y: 0.25, z: -0.66, n: 4, s: 0.24, dir: [0, -1] }] };
    case "braid": return { v: BASE, tails: [{ x: 0, y: 0.05, z: -0.64, n: 6, s: 0.2, dir: [0, -1] }] };
    case "pigtails": return { v: BASE, tails: [{ x: -0.66, y: 0.15, z: -0.2, n: 3, s: 0.24, dir: [-0.3, -1] }, { x: 0.66, y: 0.15, z: -0.2, n: 3, s: 0.24, dir: [0.3, -1] }] };
    case "two_buns": return { v: [...BASE, [-0.36, 0.72, -0.1, 0.32, 0.3, 0.32], [0.36, 0.72, -0.1, 0.32, 0.3, 0.32]], tails: [] };
    case "bun_f": case "updo": case "man_bun": return { v: [...BASE, [0, 0.7, -0.38, 0.4, 0.34, 0.4]], tails: [] };
    case "topknot": return { v: [...BASE, [0, 0.8, -0.05, 0.3, 0.3, 0.3], [0, 0.98, -0.05, 0.16, 0.12, 0.16]], tails: [] };
    case "scarf": return { v: [[0, 0.5, -0.05, 1.16, 0.3, 1.16], [0, 0.05, -0.58, 1.16, 1.0, 0.14], [-0.58, 0.1, 0, 0.14, 0.9, 1.0], [0.58, 0.1, 0, 0.14, 0.9, 1.0], [0, -0.42, -0.6, 0.3, 0.3, 0.2]], tails: [] };
    default: return { v: BASE, tails: [] };
  }
}

function hatOf(kind: string): { v: V[]; color: string; parts?: { v: V[]; color: string }[] } | null {
  switch (kind) {
    case "non_la": return { color: "#E6CD8E", v: [[0, 0.6, 0, 1.55, 0.07, 1.55], [0, 0.68, 0, 1.15, 0.09, 1.15], [0, 0.77, 0, 0.78, 0.1, 0.78], [0, 0.87, 0, 0.44, 0.1, 0.44], [0, 0.96, 0, 0.16, 0.08, 0.16]] };
    case "witch_hat": case "party_hat": case "santa_hat": return { color: kind === "santa_hat" ? "#C8352E" : kind === "party_hat" ? "#5B8FD9" : "#3A2E4A",
      v: [[0, 0.6, 0, kind === "witch_hat" ? 1.7 : 1.15, 0.08, kind === "witch_hat" ? 1.7 : 1.15], [0, 0.75, 0, 0.9, 0.22, 0.9], [0, 0.95, -0.03, 0.6, 0.2, 0.6], [0, 1.12, -0.08, 0.34, 0.18, 0.34], [0, 1.26, -0.14, 0.16, 0.14, 0.16]] };
    case "straw_hat": case "sun_hat": case "cowboy_hat": case "fedora": case "bowler": return { color: kind === "straw_hat" ? "#E3C27A" : kind === "cowboy_hat" ? "#8A5A34" : "#3B3534",
      v: [[0, 0.58, 0, kind === "bowler" || kind === "fedora" ? 1.4 : 1.85, 0.06, kind === "bowler" || kind === "fedora" ? 1.4 : 1.85], [0, 0.76, 0, 1.0, 0.32, 1.0]] };
    case "top_hat": return { color: "#25221F", v: [[0, 0.58, 0, 1.45, 0.06, 1.45], [0, 0.98, 0, 0.92, 0.8, 0.92]] };
    case "beanie": case "hood": case "coif": return { color: "#C8473E", v: [[0, 0.6, -0.02, 1.16, 0.36, 1.16], [0, 0.43, -0.02, 1.18, 0.1, 1.18]] };
    case "crown": case "tiara": return { color: "#E8B83A", v: [[0, 0.62, 0, 1.12, 0.14, 1.12], ...[-0.4, 0, 0.4].map((x): V => [x, 0.78, 0.5, 0.16, 0.2, 0.08]), ...[-0.4, 0, 0.4].map((x): V => [x, 0.78, -0.5, 0.16, 0.2, 0.08])] };
    case "helmet_horn": case "helmet_point": case "hard_hat": case "police_cap": case "mu_coi": return { color: kind === "hard_hat" ? "#F2C230" : kind === "mu_coi" ? "#6F7A45" : kind === "police_cap" ? "#2E4A6E" : "#8E959C",
      v: [[0, 0.56, 0, 1.2, 0.3, 1.2], [0, 0.42, 0.1, 1.32, 0.06, 1.4], ...(kind === "helmet_point" ? [[0, 0.82, 0, 0.2, 0.3, 0.2] as V] : []), ...(kind === "helmet_horn" ? [[-0.62, 0.72, 0, 0.14, 0.4, 0.14, 0, 0.5] as V, [0.62, 0.72, 0, 0.14, 0.4, 0.14, 0, -0.5] as V] : [])] };
    case "chef_hat": case "nurse_cap": return { color: "#F7F5F0", v: kind === "nurse_cap" ? [[0, 0.62, 0.1, 0.9, 0.18, 0.5]] : [[0, 0.58, 0, 1.06, 0.14, 1.06], [0, 0.9, 0, 1.2, 0.5, 1.2]] };
    case "grad_cap": return { color: "#24211F", v: [[0, 0.58, 0, 1.08, 0.2, 1.08], [0, 0.7, 0, 1.5, 0.05, 1.5]] };
    case "headband": case "bandana": case "kerchief": case "khan_dong": case "khan_vanh": case "turban": case "wreath": case "flower": case "veil": case "canh_chuon": case "black_hat":
      return { color: kind === "khan_dong" || kind === "black_hat" || kind === "canh_chuon" ? "#2A2626" : kind === "wreath" ? "#6E9A4C" : "#C8352E",
        v: kind === "turban" || kind === "khan_dong" ? [[0, 0.5, -0.02, 1.2, 0.34, 1.2]] : kind === "canh_chuon" || kind === "black_hat" ? [[0, 0.62, -0.05, 1.1, 0.36, 1.0], [-0.72, 0.6, -0.2, 0.5, 0.08, 0.12], [0.72, 0.6, -0.2, 0.5, 0.08, 0.12]] : [[0, 0.42, 0, 1.16, 0.12, 1.16]] };
    // the king's hat (mũ xung thiên): a black cap, a tall back, two gold wings standing up behind, a jewel in front
    case "xung_thien": return { color: "#24201E", v: [[0, 0.6, -0.02, 1.14, 0.3, 1.14], [0, 0.88, -0.22, 0.92, 0.42, 0.56]],
      parts: [{ color: "#E8B83A", v: [[-0.34, 1.16, -0.46, 0.14, 0.5, 0.08, 0, 0.35], [0.34, 1.16, -0.46, 0.14, 0.5, 0.08, 0, -0.35], [0, 0.66, 0.58, 0.44, 0.08, 0.04], [0, 0.98, 0.07, 0.6, 0.06, 0.04]] },
        { color: "#C8352E", v: [[0, 0.8, 0.6, 0.14, 0.14, 0.05]] }] };
    // a sergeant's / guard's red cone hat (nón chóp lính lệ) with a knob on top
    case "non_chop": return { color: "#B8352C", v: [[0, 0.58, 0, 1.3, 0.07, 1.3], [0, 0.68, 0, 0.98, 0.12, 0.98], [0, 0.8, 0, 0.64, 0.12, 0.64], [0, 0.92, 0, 0.34, 0.12, 0.34]],
      parts: [{ color: "#E8B83A", v: [[0, 1.03, 0, 0.14, 0.12, 0.14]] }] };
    // a primitive headband: a strip of hide with two feathers / a bone stuck in it
    case "feather_band": return { color: "#8A5A34", v: [[0, 0.36, 0, 1.16, 0.12, 1.16]],
      parts: [{ color: "#F2EEE2", v: [[0.36, 0.66, -0.3, 0.1, 0.5, 0.05, 0, -0.3], [0.5, 0.58, -0.22, 0.09, 0.4, 0.05, 0, -0.6]] }, { color: "#C8352E", v: [[0.36, 0.86, -0.3, 0.12, 0.14, 0.06, 0, -0.3]] }] };
    case "space_helmet": return null; // drawn as glass
    case "cap": default: return { color: "#3F6FB0", v: [[0, 0.6, -0.02, 1.14, 0.24, 1.14], [0, 0.5, 0.68, 1.0, 0.05, 0.42]] };
  }
}

// ── the rig ─────────────────────────────────────────────────────────────────
type Arm = { sh: THREE.Group; el: THREE.Group; hand: THREE.Group; fist: THREE.Object3D; open: THREE.Object3D; point: THREE.Object3D };
type Leg = { hip: THREE.Group; knee: THREE.Group };
type Rig = { root: THREE.Group; body: THREE.Group; hips: THREE.Group; spine: THREE.Group; neck: THREE.Group; head: THREE.Group;
  face: THREE.MeshBasicMaterial | THREE.MeshLambertMaterial; arms: { r: Arm; l: Arm }; legs: { r: Leg; l: Leg }; tails: THREE.Group[]; gown: THREE.Group | null; d: Dims; hipY: number };

function buildRig(spec: Spec, seed: number): Rig {
  const d = dimsOf(spec, PIXEL);
  const skin = spec.skin ?? "#F3C7A6";
  SKIN_C = skin;  // warm: the paler #FBD9C4 lit up nearly white, a marshmallow head (2026-12-15)
  const top = spec.top, main = top.main, trim = top.trim ?? shade(main, 0.7);
  const pants = spec.bottom.kind === "none" ? skin : spec.bottom.color;
  const sleeves = spec.sleeves ?? (BARE_ARMS.has(top.kind) ? "bare" : SHORT_SLEEVE.has(top.kind) ? "short" : "long");
  const root = new THREE.Group(), body = new THREE.Group();
  root.add(body);
  const hipY = d.footH + d.shin + d.thigh;
  const hips = new THREE.Group();
  hips.position.y = hipY;
  body.add(hips);
  // legs: short stubby blocks, the upper and lower part overlapping so a bent knee never opens a gap
  // (2026-12-18, user: "tay, chân, quần và phần thân dưới rất tệ") legs a size thicker and close together: one pair of
  // trousers, not two posts on stilts; thigh and shin the same width (no step at the knee)
  const LT = PIXEL ? d.legT : d.legT * (d.head < 0.48 ? 1.06 : 1.12);
  const hipX = PIXEL ? LT / 2 + 0.002 : LT / 2 + 0.013;  // a narrow gap between the two legs: two legs, not one column
  const shortLegs = ["shorts", "shorts_striped", "skirt", "none"].includes(spec.bottom.kind);
  const legs = {} as Rig["legs"];
  for (const side of ["r", "l"] as const) {
    const s = side === "r" ? -1 : 1;
    const hip = new THREE.Group();
    hip.position.set(s * hipX, 0, 0);
    hips.add(hip);
    hip.add(block(LT, d.thigh + LT * 0.6, LT, pants, 0, -d.thigh / 2 + LT * 0.12, 0, { round: 0.22 }));
    const knee = new THREE.Group();
    knee.position.y = -d.thigh;
    hip.add(knee);
    const shinC = shortLegs || spec.bottom.kind === "rolled" ? skin : pants;
    knee.add(block(LT * 0.98, d.shin + LT * 0.45, LT * 0.98, shinC, 0, -d.shin / 2 + LT * 0.05, 0, { round: 0.22 }));
    // the trouser hem: a slightly wider darker band (long trousers); shorts end above the knee with a turned-up hem
    if (!(shortLegs || spec.bottom.kind === "rolled")) knee.add(block(LT * 1.06, 0.03, LT * 1.06, shade(pants, 0.78), 0, -d.shin + 0.03, 0, { line: 0.004, round: 0.25 }));
    else if (spec.bottom.kind !== "none" && spec.bottom.kind !== "skirt") hip.add(block(LT * 1.08, 0.035, LT * 1.08, shade(pants, 0.8), 0, -d.thigh + 0.01, 0, { line: 0.004, round: 0.25 }));
    const bare = spec.feet === "bare" || spec.feet === "sandals";
    const footC = bare ? skin : spec.feet === "clogs" ? "#9B6B43" : spec.shoeColor ?? "#4A3A36";
    const fh = spec.feet === "boots" ? d.footH * 1.8 : d.footH;
    if (PIXEL) {
      // the shoe is the bottom of the leg, a little longer at the toe, a pale sole (the reference's sneakers)
      knee.add(block(LT * 1.02, fh * 1.15, LT * 1.22, footC, 0, -d.shin - d.footH / 2 + (fh - d.footH) / 2 + fh * 0.07, LT * 0.1));
      if (!bare && spec.feet !== "clogs") knee.add(block(LT * 1.04, 0.022, LT * 1.24, "#E8E0D2", 0, -d.shin - d.footH + 0.011, LT * 0.1));
      legs[side] = { hip, knee };
      continue;
    }
    knee.add(block(LT * 1.1, fh * 1.1, d.footL * 1.12, footC, 0, -d.shin - d.footH / 2 + (fh - d.footH) / 2 + fh * 0.05, d.footL * 0.24, { round: 0.48 }));  // a rounded shoe, toe forward
    if (!bare && spec.feet !== "clogs") knee.add(block(LT * 1.14, 0.026, d.footL * 1.16, "#E8E0D2", 0, -d.shin - d.footH + 0.013, d.footL * 0.24, { line: 0.004, round: 0.35 }));  // a pale sole
    if (spec.feet === "sandals") knee.add(block(d.legT * 1.16, 0.02, d.footL * 1.04, "#8A5E3C", 0, -d.shin - d.footH + 0.01, d.footL * 0.18, { line: 0.006, round: 0.3 }));
    legs[side] = { hip, knee };
  }
  // a gown hangs from the waist over the legs (it swings with the thighs)
  let gown: THREE.Group | null = null;
  const gl = GOWN[top.kind] ?? (spec.bottom.kind === "skirt" ? 0.6 : 0);
  if (gl > 0) {
    gown = new THREE.Group();
    const len = (d.thigh + d.shin + d.footH * 0.5) * Math.min(1, gl + 0.15);
    const gc = spec.bottom.kind === "skirt" && !(top.kind in GOWN) ? spec.bottom.color : main;
    if (top.kind === "ao_dai") {
      gown.add(block(d.tw * 0.8, len, 0.05, gc, 0, -len / 2, d.td * 0.42, { round: 0.4 }));
      gown.add(block(d.tw * 0.8, len, 0.05, gc, 0, -len / 2, -d.td * 0.42, { round: 0.4 }));
    } else gown.add(block(d.tw * 1.04, len, d.td * 1.04, gc, 0, -len / 2 + 0.02, 0, { round: 0.25 }));
    hips.add(gown);
  }
  // body: one soft block — the top over the waistband of the trousers
  const spine = new THREE.Group();
  hips.add(spine);
  // the seat of the trousers: down over the tops of the legs, so the pair reads as one garment (no gap at the crotch)
  spine.add(block(d.tw * 0.95, d.th * 0.44, d.td * 0.95, pants, 0, d.th * 0.04, 0, { round: 0.22 }));
  // tucked-in tops show the belt; jackets, sweaters, tees hang over the waistband
  const tucked = ["shirt", "ao_hoc_sinh", "polo", "short_shirt"].includes(top.kind);
  if (tucked && spec.bottom.kind !== "none" && !(top.kind in GOWN)) spine.add(block(d.tw * 0.98, 0.03, d.td * 0.98, "#3A2A22", 0, d.th * 0.2, 0, { line: 0.004, round: 0.2 }));  // a belt
  spine.add(tucked ? block(d.tw, d.th * 0.8, d.td, main, 0, d.th * 0.56, 0, { round: spec.build === "fat" ? 0.42 : 0.3 })
    : block(d.tw * 1.01, d.th * 0.96, d.td * 1.01, main, 0, d.th * 0.48, 0, { round: spec.build === "fat" ? 0.42 : 0.26 }));
  if (spec.build === "fat") spine.add(block(d.tw * 0.74, d.th * 0.46, 0.08, main, 0, d.th * 0.42, d.td / 2, { round: 0.45, line: 0.008 }));
  // collar, open front, straps, prints
  spine.add(block(d.tw * 0.5, 0.04, d.td * 0.62, trim, 0, d.th * 0.95, 0.01, { line: 0.007 }));
  // an open jacket: a narrow strip of the shirt under it and a zip / buttons line (the wide white strip read as a tie)
  if (OPEN_FRONT.has(top.kind)) {
    spine.add(block(d.tw * 0.13, d.th * 0.66, 0.02, top.under ?? "#F6F2EA", 0, d.th * 0.58, d.td / 2, { line: 0.005, round: 0.2 }));
    for (const s2 of [-1, 1]) spine.add(block(0.018, d.th * 0.66, 0.022, shade(main, 0.72), s2 * d.tw * 0.085, d.th * 0.58, d.td / 2 + 0.002, { line: 0 }));
    for (const s2 of [-1, 1]) spine.add(block(d.tw * 0.16, d.th * 0.14, 0.02, shade(main, 0.85), s2 * d.tw * 0.3, d.th * 0.36, d.td / 2, { line: 0.004, round: 0.2 }));  // pockets
  }
  // a shirt / polo: a pointed collar and a row of buttons; a pocket on the chest (the plain block read as a box)
  if (["shirt", "short_shirt", "polo", "ao_so_mi_hoa", "ao_hoc_sinh"].includes(top.kind)) {
    for (const s2 of [-1, 1]) { const c = block(d.tw * 0.2, 0.05, 0.03, top.kind === "ao_hoc_sinh" ? "#FFFFFF" : shade(main, 1.12), s2 * d.tw * 0.12, d.th * 0.9, d.td / 2, { line: 0.004, round: 0.2 }); c.rotation.z = s2 * -0.45; spine.add(c); }
    for (let i = 0; i < (top.kind === "polo" ? 2 : 4); i++) spine.add(block(0.028, 0.028, 0.012, shade(main, 0.6), 0, d.th * (0.8 - i * 0.14), d.td / 2 + 0.003, { line: 0 }));
    spine.add(block(d.tw * 0.18, d.th * 0.16, 0.016, shade(main, 0.88), d.tw * 0.24, d.th * 0.68, d.td / 2 + 0.002, { line: 0.004, round: 0.2 }));
  }
  // a sweater / hoodie: a ribbed hem and cuffs in a darker shade
  if (["sweater", "hoodie", "tshirt"].includes(top.kind)) spine.add(block(d.tw * 1.01, 0.035, d.td * 1.01, shade(main, 0.78), 0, d.th * 0.2, 0, { line: 0.004, round: 0.2 }));
  if (top.kind === "overalls" || top.kind === "apron") {
    const c = top.kind === "overalls" ? pants : trim;
    spine.add(block(d.tw * 0.58, d.th * 0.42, 0.022, c, 0, d.th * 0.38, d.td / 2, { line: 0.007, round: 0.2 }));
    for (const s of [-1, 1]) spine.add(block(0.035, d.th * 0.42, 0.02, c, s * d.tw * 0.21, d.th * 0.72, d.td / 2, { line: 0.006 }));
  }
  if (top.kind === "ao_so_mi_hoa" || top.kind === "tshirt" && seed % 3 === 0 && !PIXEL) for (let i = 0; i < 4; i++) spine.add(block(0.04, 0.04, 0.012, i % 2 ? "#FFFFFF" : trim, ((i * 37) % 5 - 2) * d.tw * 0.16, d.th * (0.3 + 0.15 * i), d.td / 2, { line: 0 }));
  // ── the old days: a hide tunic, the king's dragon robe, a mandarin's robe ──
  if (top.kind === "fur") {
    // one shoulder strap of hide, darker spots, a ragged stepped hem (the gown carries the long part)
    const strap = block(0.07, d.th * 0.9, d.td * 1.02, main, d.tw * 0.18, d.th * 0.88, 0, { line: 0.007 });
    strap.rotation.z = -0.55;
    spine.add(strap);
    for (let i = 0; i < 5; i++) spine.add(block(0.05, 0.04, 0.012, shade(main, 0.62), ((i * 53) % 7 - 3) * d.tw * 0.12, d.th * (0.28 + ((i * 29) % 5) * 0.1), d.td / 2, { line: 0 }));
    spine.add(block(0.18, 0.08, 0.012, skin, -d.tw * 0.26, d.th * 0.82, d.td / 2, { line: 0 }));  // the bare shoulder side
    if (gown) for (let i = 0; i < 4; i++) gown.add(block(d.tw * 0.24, 0.06, d.td * 1.06, main, (i - 1.5) * d.tw * 0.25, -(d.thigh + d.shin) * 0.42 - (i % 2) * 0.04, 0, { round: 0.2 }));
  }
  if (top.kind === "long_bao" || top.kind === "quan_phuc") {
    const gold = top.kind === "long_bao" ? "#E8B83A" : trim;
    // a wide jade belt (đai) round the waist, a crossed collar, wide sleeves at the wrists (on the arms below)
    spine.add(block(d.tw * 1.08, 0.07, d.td * 1.08, top.kind === "long_bao" ? "#C8352E" : "#2E4A3A", 0, d.th * 0.36, 0, { line: 0.007, round: 0.2 }));
    for (const s2 of [-1, 1]) spine.add(block(0.05, 0.05, 0.02, "#7FC6A4", s2 * d.tw * 0.3, d.th * 0.36, d.td * 0.55, { line: 0.005 }));
    const col = block(0.05, d.th * 0.5, 0.015, gold, -d.tw * 0.08, d.th * 0.74, d.td / 2 + 0.004, { line: 0.005 });
    col.rotation.z = -0.5;
    spine.add(col);
    if (top.kind === "long_bao") {
      // a pixel dragon on the chest: a coiled body of gold blocks, a red pearl
      const DR: [number, number][] = [[-0.18, 0.66], [-0.06, 0.72], [0.06, 0.68], [0.16, 0.6], [0.1, 0.5], [-0.02, 0.48], [-0.14, 0.52]];
      for (const [x, y] of DR) spine.add(block(0.055, 0.055, 0.012, gold, x * d.tw * 2, d.th * y, d.td / 2 + 0.004, { line: 0.004 }));
      spine.add(block(0.05, 0.05, 0.014, "#C8352E", d.tw * 0.36, d.th * 0.74, d.td / 2 + 0.006, { line: 0.004 }));
      if (gown) for (let i = 0; i < 3; i++) gown.add(block(d.tw * 1.07, 0.035, d.td * 1.07, i === 1 ? "#C8352E" : gold, 0, -(d.thigh + d.shin) * (0.55 + i * 0.12), 0, { line: 0.004 }));
    } else {
      // the mandarin's square badge (bổ tử): a bird / beast embroidered on a square on the chest
      spine.add(block(d.tw * 0.5, d.th * 0.36, 0.014, "#E9D9A8", 0, d.th * 0.62, d.td / 2 + 0.005, { line: 0.006 }));
      spine.add(block(d.tw * 0.24, d.th * 0.12, 0.016, "#3F6FB0", 0, d.th * 0.64, d.td / 2 + 0.008, { line: 0 }));
      spine.add(block(0.04, 0.04, 0.016, "#C8352E", d.tw * 0.1, d.th * 0.72, d.td / 2 + 0.008, { line: 0 }));
    }
  }
  if (top.kind === "ao_the_thao" || top.kind === "ba_ba") spine.add(block(d.tw * 1.01, 0.04, d.td * 1.01, trim, 0, d.th * 0.42, 0, { line: 0.006, round: 0.2 }));
  if (spec.neck === "tie" || spec.neck === "bowtie") spine.add(block(spec.neck === "tie" ? 0.05 : 0.12, spec.neck === "tie" ? 0.18 : 0.05, 0.02, spec.neckColor ?? "#C04040", 0, d.th * (spec.neck === "tie" ? 0.74 : 0.9), d.td / 2 + 0.008, { line: 0.006 }));
  if (spec.neck === "scarf") spine.add(block(d.tw * 0.7, 0.08, d.td * 1.08, spec.neckColor ?? "#D9534A", 0, d.th * 0.94, 0));
  if (spec.bag) {
    const c = spec.bagColor ?? "#A06A40";
    spine.add(block(0.16, 0.13, 0.06, c, d.tw * 0.56, d.th * 0.12, d.td * 0.2, { round: 0.25 }));
    const strap = block(0.03, d.th * 1.1, 0.016, c, 0, d.th * 0.55, d.td / 2 + 0.004, { line: 0.005 });
    strap.rotation.z = 0.7;
    spine.add(strap);
  }
  if (spec.cape) spine.add(block(d.tw * 1.05, d.th + d.thigh, 0.035, spec.cape, 0, d.th - (d.th + d.thigh) / 2, -d.td / 2 - 0.025, { round: 0.2 }));
  // arms: chunky, upper and fore overlapping (no gap at the elbow), a round mitten hand
  const arms = {} as Rig["arms"];
  for (const side of ["r", "l"] as const) {
    const s = side === "r" ? -1 : 1;
    const sh = new THREE.Group();
    sh.position.set(s * (d.tw / 2 + d.armT * (PIXEL ? 0.56 : 0.42)), d.th * 0.86, 0);
    spine.add(sh);
    const upC = sleeves === "bare" ? skin : main, foC = sleeves === "long" ? main : skin;
    sh.add(block(d.armT * 1.08, d.upper + d.armT * 0.7, d.armT * 1.08, upC, 0, -d.upper / 2 + d.armT * 0.15, 0, { round: 0.35 }));
    const el = new THREE.Group();
    el.position.y = -d.upper;
    sh.add(el);
    el.add(block(d.armT * 1.04, d.fore + d.armT * 0.6, d.armT * 1.04, foC, 0, -d.fore / 2 + d.armT * 0.05, 0, { round: 0.35 }));
    if (sleeves === "long") el.add(block(d.armT * 1.0, 0.03, d.armT * 1.0, trim, 0, -d.fore + 0.01, 0, { line: 0.005, round: 0.3 }));
    const hand = new THREE.Group();
    hand.position.y = -d.fore - d.hand * 0.32;
    el.add(hand);
    // a small round hand with a thumb (the full-size cube read as a bandaged stump)
    const HS = d.hand * 0.82;
    const fist = new THREE.Group();
    fist.add(block(HS, HS, HS * 0.92, skin, 0, 0, 0, { round: 0.5 }));
    fist.add(block(HS * 0.34, HS * 0.42, HS * 0.34, skin, s * -HS * 0.42, HS * 0.08, HS * 0.2, { round: 0.5, line: 0.006 }));
    const open = new THREE.Group();
    open.add(block(HS * 1.05, HS * 1.15, HS * 0.55, skin, 0, -HS * 0.08, 0, { round: 0.5 }));
    open.add(block(HS * 0.32, HS * 0.45, HS * 0.32, skin, s * -HS * 0.6, HS * 0.02, 0, { round: 0.5, line: 0.006 }));
    const point = new THREE.Group();
    point.add(block(HS, HS, HS * 0.92, skin, 0, 0, 0, { round: 0.5 }));
    point.add(block(HS * 0.32, HS * 0.75, HS * 0.32, skin, s * -HS * 0.2, -HS * 0.66, HS * 0.18, { round: 0.5, line: 0.006 }));
    hand.add(fist, open, point);
    arms[side] = { sh, el, hand, fist, open, point };
  }
  // head: a big soft cube sitting right on the body (no visible neck)
  const neck = new THREE.Group();
  neck.position.y = d.th * 0.94;
  spine.add(neck);
  const head = new THREE.Group();
  neck.add(head);
  const S = d.head;
  const hc = new THREE.Group(); // head centre: hair / hats / face are laid out round it in head units
  hc.position.y = S * 0.47;
  head.add(hc);
  const faceShape = spec.face ?? "round";
  const hw = faceShape === "long" ? 0.94 : faceShape === "chubby" ? 1.06 : 1, hh = faceShape === "long" ? 1.04 : faceShape === "chubby" ? 0.95 : 0.97;
  hc.add(block(S * hw, S * hh, S * 0.9, skin, 0, 0, 0, { round: faceShape === "square" ? 0.24 : 0.34, line: 0.013 }));
  // face card
  // (pixel look: lit like the head, hard pixel edges)
  const faceMat = PIXEL ? new THREE.MeshLambertMaterial({ transparent: true, depthWrite: false, alphaTest: 0.5 })
    : new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, alphaTest: 0.01 });  // soft HD face: blush fades out
  // pixel look: the face grid spans the whole front of the head, so its pixels match the body's texels (pixel.ts PX)
  const fw = S * hw * (PIXEL ? 0.995 : 0.8), fh = (fw * FACE_H) / FACE_W;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), faceMat);
  face.position.set(0, PIXEL ? S * hh / 2 - S * 0.17 - fh / 2 : -S * 0.08, S * 0.45 + 0.003);
  face.renderOrder = 2;
  hc.add(face);
  // hair: voxel masses, a lighter top block catches the light
  const hairC = spec.hair.color ?? "#3A2A24";
  const vox = (v: V, c: string, k = S, kind: PixelKind = "cloth") => {
    const m = block(v[3] * k, v[4] * k, v[5] * k, c, v[0] * k, v[1] * k, v[2] * k, { round: 0.3, line: 0.009, kind });
    // pixel look: a fringe tuft hangs straight (stepped pixel edge), only real tilts (spikes, wings) stay
    const tilt = (r: number | undefined) => (r && (!PIXEL || Math.abs(r) > 0.25) ? r : 0);
    if (tilt(v[6])) m.rotation.x = v[6]!;
    if (tilt(v[7])) m.rotation.z = v[7]!;
    return m;
  };
  const hat = spec.head ? hatOf(spec.head) : null;
  const hair = hairOf(spec.hair.style, seed);
  for (const v of hair.v) {
    // a hat covers the top of the hair: only what shows below the brim stays
    if (hat && v[1] > 0.45 && v[3] < 1.2 && v[5] < 1.2) continue;
    hc.add(vox(v, hairC, S, "hair"));
  }
  // pixel look: the hair covers the whole top of the head (the shell sat set back and the top front showed bare skin)
  if (PIXEL && !hat && hair.v.includes(SHELL)) hc.add(vox([0, 0.45, 0.005, 1.08, 0.2, 1.08], hairC, S, "hair"));
  const tails: THREE.Group[] = [];
  for (const tl of hair.tails) {
    let parent: THREE.Object3D = hc;
    const g0 = new THREE.Group();
    g0.position.set(tl.x * S, tl.y * S, tl.z * S);
    hc.add(g0);
    parent = g0;
    tails.push(g0);
    for (let i = 0; i < tl.n; i++) {
      const sz = tl.s * S * (1 - i * 0.1);
      parent.add(block(sz, sz, sz, hairC, 0, -sz / 2, 0, { round: 0.4, line: 0.008, kind: "hair" }));
      const nx = new THREE.Group();
      nx.position.set(tl.dir[0] * sz * 0.5, -sz * 0.9, 0);
      parent.add(nx);
      parent = nx;
      if (i > 0 && i < tl.n - 1) tails.push(nx);
    }
  }
  if (hat) for (const v of hat.v) hc.add(vox(v, spec.headColor ?? hat.color));
  if (hat?.parts) for (const pt of hat.parts) for (const v of pt.v) hc.add(vox(v, pt.color));
  if (spec.head === "space_helmet") hc.add(block(S * 1.36, S * 1.36, S * 1.36, "#BFE6F5", 0, 0.01, 0, { mat: GLASS, line: 0.01, round: 0.4 }));
  // beard: stepped pixel blocks on the chin
  if (spec.beard) {
    const c = spec.beard.color;
    const B: Record<string, V[]> = {
      moustache: [[-0.13, -0.27, 0.47, 0.22, 0.07, 0.07], [0.13, -0.27, 0.47, 0.22, 0.07, 0.07]],
      goatee: [[0, -0.27, 0.47, 0.34, 0.06, 0.06], [0, -0.44, 0.45, 0.2, 0.14, 0.08]],
      full: [[0, -0.43, 0.43, 0.8, 0.16, 0.1], [-0.37, -0.32, 0.42, 0.12, 0.2, 0.1], [0.37, -0.32, 0.42, 0.12, 0.2, 0.1]],
      long: [[0, -0.43, 0.43, 0.8, 0.16, 0.1], [-0.37, -0.32, 0.42, 0.12, 0.2, 0.1], [0.37, -0.32, 0.42, 0.12, 0.2, 0.1], [0, -0.58, 0.42, 0.46, 0.18, 0.1], [0, -0.72, 0.41, 0.24, 0.14, 0.09]],
      stubble: [],
    };
    for (const v of B[spec.beard.style] ?? []) hc.add(vox(v, c, S, "hair"));
  }
  // glasses: pixel frames over the eyes
  if (spec.glasses) {
    const ey = -0.08 + 0.8 * (0.5 - 5.5 / FACE_H) * (FACE_H / FACE_W);
    const fr = (x: number): V[] => { const y = ey, w = 0.26, h = 0.2, z = 0.47, t = 0.035; return [[x, y + h / 2, z, w, t, t], [x, y - h / 2, z, w, t, t], [x - w / 2, y, z, t, h, t], [x + w / 2, y, z, t, h, t]]; };
    const ex = 0.8 * (5 / FACE_W - 0.5) * hw;
    for (const v of [...fr(ex), ...fr(-ex), [0, ey + 0.02, 0.47, 0.1, 0.03, 0.03] as V]) {
      const m = new THREE.Mesh(rbox(v[3] * S, v[4] * S, v[5] * S, 0.1), toon("#2A2222"));
      m.position.set(v[0] * S, v[1] * S, v[2] * S);
      hc.add(m);
    }
  }
  return { root, body, hips, spine, neck, head, face: faceMat, arms, legs, tails, gown, d, hipY };
}


// ── things held in the hand (vocab items), built on demand as little block models ──
const ITEM_DEFS: Record<string, (b: typeof block) => THREE.Object3D[]> = {
  flashlight: (b) => [b(0.06, 0.2, 0.06, "#5C6B7A", 0, -0.02, 0.04, { round: 0.3, line: 0.006 }), b(0.09, 0.07, 0.09, "#C9D3DC", 0, -0.14, 0.04, { round: 0.3, line: 0.006 }),
    b(0.07, 0.02, 0.07, "#FFF3A0", 0, -0.18, 0.04, { round: 0.3, line: 0, mat: new THREE.MeshBasicMaterial({ color: "#FFF6B8" }) })],
  torch: (b) => [b(0.05, 0.42, 0.05, "#7A5232", 0, 0.1, 0.04, { round: 0.3, line: 0.006 }), b(0.12, 0.14, 0.12, "#FF9A3C", 0, 0.34, 0.04, { round: 0.45, line: 0, mat: new THREE.MeshBasicMaterial({ color: "#FFB347" }) }),
    b(0.07, 0.1, 0.07, "#FFE27A", 0, 0.42, 0.04, { round: 0.45, line: 0, mat: new THREE.MeshBasicMaterial({ color: "#FFF0A0" }) })],
  book: (b) => [b(0.16, 0.2, 0.04, "#C0473C", 0, -0.04, 0.06, { round: 0.15, line: 0.006 })],
  cup: (b) => [b(0.08, 0.09, 0.08, "#F2EEE6", 0, 0.03, 0.06, { round: 0.3, line: 0.006 })],
  bowl: (b) => [b(0.16, 0.06, 0.16, "#F2EEE6", 0, 0.05, 0.06, { round: 0.4, line: 0.006 })],
  phone: (b) => [b(0.07, 0.13, 0.02, "#2A2A30", 0, 0, 0.06, { round: 0.2, line: 0.005 })],
  lantern: (b) => [b(0.13, 0.17, 0.13, "#E84A3A", 0, -0.16, 0.04, { round: 0.45, line: 0.006 }), b(0.015, 0.1, 0.015, "#3A2A22", 0, -0.05, 0.04, { line: 0 })],
  rod: (b) => [b(0.035, 0.7, 0.035, "#9A7448", 0, 0.2, 0.05, { round: 0.3, line: 0.005 })],
  staff: (b) => [b(0.05, 0.9, 0.05, "#8A6440", 0, 0.1, 0.04, { round: 0.3, line: 0.006 })],
  loa: (b) => [b(0.09, 0.09, 0.2, "#E8E2D6", 0, 0, 0.12, { round: 0.3, line: 0.006 }), b(0.17, 0.17, 0.05, "#D8CFC0", 0, 0, 0.23, { round: 0.3, line: 0.006 })],
};
ITEM_DEFS.megaphone = ITEM_DEFS.loa!;
// the old days: stone-age tools and weapons, a king's and a mandarin's things
Object.assign(ITEM_DEFS, {
  club: (b) => [b(0.06, 0.4, 0.06, "#7A5232", 0, 0.08, 0.04, { round: 0.35, line: 0.006 }), b(0.15, 0.2, 0.15, "#6A4528", 0, 0.34, 0.04, { round: 0.5, line: 0.007 })],
  "stone-axe": (b) => [b(0.05, 0.42, 0.05, "#8A6440", 0, 0.1, 0.04, { round: 0.3, line: 0.006 }), b(0.2, 0.12, 0.07, "#8E8A84", 0.06, 0.3, 0.04, { round: 0.4, line: 0.007 }),
    b(0.07, 0.04, 0.075, "#C9A06A", 0, 0.24, 0.04, { line: 0.004 })],
  spear: (b) => [b(0.04, 1.0, 0.04, "#8A6440", 0, 0.2, 0.04, { round: 0.3, line: 0.005 }), b(0.08, 0.16, 0.04, "#9CA3AA", 0, 0.76, 0.04, { round: 0.2, line: 0.006 })],
  "stone-spear": (b) => [b(0.04, 1.0, 0.04, "#8A6440", 0, 0.2, 0.04, { round: 0.3, line: 0.005 }), b(0.09, 0.16, 0.05, "#7E7A74", 0, 0.76, 0.04, { round: 0.35, line: 0.006 })],
  bone: (b) => [b(0.05, 0.26, 0.05, "#F2EEE2", 0, 0.04, 0.05, { round: 0.4, line: 0.006 }), b(0.1, 0.06, 0.06, "#F2EEE2", 0, 0.18, 0.05, { round: 0.5, line: 0.006 }),
    b(0.1, 0.06, 0.06, "#F2EEE2", 0, -0.1, 0.05, { round: 0.5, line: 0.006 })],
  sword: (b) => [b(0.035, 0.5, 0.015, "#C9D3DC", 0, 0.32, 0.04, { round: 0.2, line: 0.005 }), b(0.16, 0.03, 0.05, "#E8B83A", 0, 0.06, 0.04, { line: 0.005 }), b(0.04, 0.12, 0.04, "#5A3A24", 0, -0.02, 0.04, { line: 0.005 })],
  axe: (b) => [b(0.05, 0.5, 0.05, "#8A6440", 0, 0.12, 0.04, { round: 0.3, line: 0.006 }), b(0.18, 0.13, 0.03, "#9CA3AA", 0.07, 0.34, 0.04, { round: 0.2, line: 0.006 })],
  shield: (b) => [b(0.3, 0.36, 0.04, "#B07A3A", 0, 0, 0.1, { round: 0.4, line: 0.007 }), b(0.1, 0.1, 0.02, "#E8B83A", 0, 0, 0.125, { round: 0.5, line: 0.005 })],
  scroll: (b) => [b(0.06, 0.26, 0.06, "#F3E8CC", 0, 0.02, 0.06, { round: 0.4, line: 0.006 }), b(0.08, 0.03, 0.08, "#8A5A34", 0, 0.16, 0.06, { line: 0.005 }), b(0.08, 0.03, 0.08, "#8A5A34", 0, -0.12, 0.06, { line: 0.005 })],
  "royal-decree": (b) => [b(0.07, 0.3, 0.07, "#E8B83A", 0, 0.02, 0.06, { round: 0.4, line: 0.006 }), b(0.09, 0.035, 0.09, "#C8352E", 0, 0.18, 0.06, { line: 0.005 }), b(0.09, 0.035, 0.09, "#C8352E", 0, -0.14, 0.06, { line: 0.005 })],
  fan: (b) => [b(0.26, 0.18, 0.015, "#F3E8CC", 0, 0.12, 0.06, { round: 0.3, line: 0.006 }), b(0.03, 0.1, 0.03, "#8A5A34", 0, -0.02, 0.06, { line: 0.005 })],
  hot: (b) => [b(0.07, 0.3, 0.02, "#F2EEDC", 0, 0.1, 0.08, { round: 0.3, line: 0.006 })],  // the ivory court tablet a mandarin holds before the king
  "royal-seal": (b) => [b(0.14, 0.09, 0.14, "#7FC6A4", 0, 0.02, 0.06, { round: 0.2, line: 0.006 }), b(0.07, 0.09, 0.07, "#E8B83A", 0, 0.1, 0.06, { round: 0.4, line: 0.006 })],
  bow: (b) => { const arc = new THREE.Group(); for (let i = 0; i < 5; i++) arc.add(b(0.035, 0.14, 0.035, "#8A5A34", Math.sin((i - 2) * 0.5) * 0.04 - 0.04, (i - 2) * 0.12, 0.05, { line: 0.004 })); return [arc, b(0.008, 0.56, 0.008, "#F2EEE2", 0.02, 0, 0.05, { line: 0 })]; },
  "raw-meat": (b) => [b(0.18, 0.12, 0.1, "#C8453A", 0, 0.02, 0.06, { round: 0.5, line: 0.006 }), b(0.04, 0.2, 0.04, "#F2EEE2", 0.1, 0.02, 0.06, { round: 0.4, line: 0.005 })],
} as Record<string, (b: typeof block) => THREE.Object3D[]>);
/** pixel look: a torch that burns — a wooden haft, a wrapped head, a flame of stacked glowing cubes that flickers
 *  (flickerTorch, every frame), a soft halo, and a warm light on whoever holds it and on those near (2026-12-19) */
let HALO: THREE.Texture | null = null;
function haloTex(): THREE.Texture {
  if (HALO) return HALO;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 64;
  const g = cv.getContext("2d")!, gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, "rgba(255,255,255,0.9)"); gr.addColorStop(0.25, "rgba(255,255,255,0.4)"); gr.addColorStop(0.6, "rgba(255,255,255,0.08)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  HALO = new THREE.CanvasTexture(cv);
  return HALO;
}
const FLAME: [number, number, number, number, string][] = [
  [0, 0.035, 0, 0.11, "#E04A1C"], [0.025, 0.06, 0.02, 0.07, "#F06A1E"], [-0.02, 0.09, -0.01, 0.08, "#FF9020"],
  [0.01, 0.135, 0.005, 0.06, "#FFC03A"], [-0.012, 0.175, 0, 0.04, "#FFE07A"], [0.006, 0.205, 0, 0.025, "#FFF6C8"],
];
function pixelTorch(): THREE.Object3D[] {
  const haft = block(0.05, 0.46, 0.05, "#6B4528", 0, 0.1, 0.04, { kind: "wood" });
  const wrap = block(0.085, 0.1, 0.085, "#3A2A1E", 0, 0.34, 0.04, { kind: "cloth" });
  const fl = new THREE.Group();
  fl.position.set(0, 0.39, 0.04);
  fl.userData.flame = true;
  for (const [x, y, z, w, c] of FLAME) { const m = pglow(w, w, w, c, x, y, z); m.userData.base = [x, y, z]; fl.add(m); }
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex(), color: "#FFB050", transparent: true, opacity: 0.42, depthWrite: false, toneMapped: false }));
  halo.scale.set(0.9, 0.9, 1); halo.position.set(0, 0.1, 0); halo.userData.halo = true;
  fl.add(halo);
  const light = new THREE.PointLight("#FF8A3A", 2.2, 4, 1.8);
  light.position.set(0, 0.12, 0.12); light.userData.lux = 2.2;
  fl.add(light);
  return [haft, wrap, fl];
}
/** the flame licks: cubes wobble and rise, the light breathes (a pure function of t, so every render of a frame agrees) */
function flickerTorch(item: THREE.Object3D, t: number, k: number) {
  for (const fl of item.children) {
    if (!fl.userData.flame) continue;
    fl.children.forEach((c, i) => {
      const b = c.userData.base as number[] | undefined;
      if (Array.isArray(b)) {
        const w = Math.sin(t * (9 + i * 2.3) + i * 1.7 + k) * 0.5 + Math.sin(t * (14.1 + i) + k * 2) * 0.5;
        c.position.set(b[0]! + w * 0.012 * (1 + i * 0.3), b[1]! + Math.abs(w) * 0.012 * i, b[2]!);
        const sc = 1 + 0.18 * Math.sin(t * (11 + i * 3.1) + i + k);
        c.scale.setScalar(sc);
        c.rotation.set(0, (w * 0.4 + i * 0.3), w * 0.25);
      }
      if (c.userData.halo) { const s = 0.85 + 0.1 * Math.sin(t * 7.3 + k); c.scale.set(s, s, 1); }
      if ((c as THREE.PointLight).isPointLight) (c as THREE.PointLight).intensity = c.userData.lux * (0.82 + 0.12 * Math.sin(t * 13 + k) + 0.06 * Math.sin(t * 23.7 + k * 3));
    });
  }
}
function itemModel(kind: string): THREE.Object3D {
  const g = new THREE.Group();
  if (PIXEL && kind === "torch") {
    for (const o of pixelTorch()) g.add(o);
    g.position.z = 0.1; g.position.y = -0.12;
    return g;
  }
  const def = ITEM_DEFS[kind] ?? ((b: typeof block) => [b(0.12, 0.12, 0.12, "#C8A36A", 0, -0.02, 0.06, { round: 0.3, line: 0.006 })]);
  for (const o of def(block)) g.add(o);
  // long things are held out in front of the fist, not along the forearm (where the arm would hide them): poles stand
  // upright just ahead of the hand, weapons and tools tip forward as if ready to swing
  if (POLES.has(kind)) { g.position.z = 0.1; g.position.y = -0.12; }
  else if (SWUNG.has(kind)) { g.position.z = 0.06; g.rotation.x = 0.95; }
  return g;
}
const POLES = new Set(["spear", "stone-spear", "staff", "torch", "rod"]);
const SWUNG = new Set(["club", "stone-axe", "axe", "sword", "bone"]);

// ── motion ──────────────────────────────────────────────────────────────────
const RAD = Math.PI / 180;

export type BlockyMove = {
  /** locomotion this frame: "walk" / "run" play a real stride along the facing direction (speed 0–1 scales it) */
  gait?: "walk" | "run" | "sneak" | null;
  /** turn of the whole body about the vertical (rad): 0 = facing the camera side (+z) */
  yaw?: number;
  /** extra turn of the head toward someone (rad) */
  look?: number;
  /** seated / crouched: share of the legs folded (0–1) — thighs forward, shins down */
  fold?: number;
};

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** arm angles of the 2D rig (frontal plane, degrees; puppet/rig.ts) → shoulder + elbow rotations. A raised arm goes out
 *  to the side as in the drawing, an arm swung "across" the body comes FORWARD (what the 2D drawing meant by it), and a
 *  bent elbow folds the forearm forward too, so hands reach the chest / mouth / belly instead of cutting into them. */
function setArm(a: Arm, side: "r" | "l", up: number, fore: number, hand: string) {
  const s = side === "r" ? -1 : 1;
  if (up >= 0) a.sh.rotation.set(-Math.min(up, 100) * 0.28 * RAD, 0, s * up * RAD, "ZXY");
  else a.sh.rotation.set(up * 1.05 * RAD, 0, s * up * 0.25 * RAD, "ZXY");
  const rel = fore - up;
  if (rel < 0) a.el.rotation.set(rel * 0.9 * RAD, 0, s * rel * 0.32 * RAD, "ZXY");
  else a.el.rotation.set(-rel * 0.25 * RAD, 0, s * rel * 0.85 * RAD, "ZXY");
  a.fist.visible = hand === "fist";
  a.point.visible = hand === "point";
  a.open.visible = !a.fist.visible && !a.point.visible;
  a.hand.rotation.set(0, hand === "present" || hand === "open" ? s * 0.5 : 0, 0);
}

/** thigh / shin of the 2D rig → hip + knee. A raised thigh goes forward (a step, a kick, sitting), a little outward; the
 *  shin bends back at the knee. */
function setLeg(l: Leg, side: "r" | "l", thigh: number, shin: number) {
  const s = side === "r" ? -1 : 1;
  l.hip.rotation.set(-thigh * 0.95 * RAD, 0, s * Math.max(0, thigh) * 0.18 * RAD);
  l.knee.rotation.set(Math.max(0, thigh - shin) * RAD, 0, 0);
}

export type BlockyProps = { spec: Spec; pose: Pose; expr: Expr; hands?: Hands; speaking?: boolean; t: number; seed?: string; move?: BlockyMove;
  /** pose of a moment ago (for secondary motion: hair lag, squash on landing). Default: the same pose. */
  prev?: Pose;
  /** "toy" (default): soft rounded blocks with an ink line; "pixel": sharp cubes with shaded pixel skins (pixel.ts) */
  look?: "toy" | "pixel" };

/** A blocky character. Rebuilt only when its look changes; every frame only the joints move. */
export const Blocky: React.FC<BlockyProps> = ({ spec, pose, expr, hands, speaking = false, t, seed = "", move = {}, prev, look = "toy" }) => {
  const h = hash(seed + JSON.stringify(spec));
  PIXEL = look === "pixel";
  const rig = React.useMemo(() => buildRig(spec, h % 997), [JSON.stringify(spec), h, look]); // eslint-disable-line react-hooks/exhaustive-deps
  const d = rig.d;
  const ph = (h % 1000) / 1000;
  const gait = move.gait ?? null;
  let p = { ...pose };
  // ── locomotion: a real stride (the 2D walk only shuffles the legs in the picture plane) ──
  let strideBob = 0, twist = 0, leanFwd = d.hunch;
  if (gait) {
    const run = gait === "run", sneak = gait === "sneak";
    const f = run ? 2.6 : sneak ? 1.1 : 1.75; // strides per second
    const a = 2 * Math.PI * (t * f + ph);
    const sw = run ? 46 : sneak ? 22 : 30;
    p = { ...p, rt: sw * Math.sin(a), lt: -sw * Math.sin(a), rs: sw * Math.sin(a) - (run ? 70 : 35) * Math.max(0, Math.cos(a)), ls: -sw * Math.sin(a) - (run ? 70 : 35) * Math.max(0, -Math.cos(a)) };
    if (!run || (pose.ru < 40 && pose.lu < 40)) {
      // arms swing against the legs (forward = the negative "across" angles of the 2D rig)
      p.ru = -(run ? 50 : 24) * Math.sin(a) * (Math.sin(a) > 0 ? 1 : 0.4); p.lu = (run ? 50 : 24) * Math.sin(a) * (Math.sin(a) < 0 ? 1 : 0.4);
      p.rf = p.ru - (run ? 80 : 20); p.lf = p.lu - (run ? 80 : 20);
    }
    strideBob = Math.abs(Math.cos(a)) * (run ? 0.06 : 0.025);
    twist = Math.sin(a) * (run ? 0.18 : 0.1);
    leanFwd += run ? 12 : sneak ? 18 : 3;
  }
  // ── folding (seated / crouched) ──
  const fold = move.fold ?? 0;
  if (fold > 0) {
    p.rt = Math.max(p.rt, 90 * fold); p.lt = Math.max(p.lt, 90 * fold);
    p.rs = Math.min(p.rs, p.rt - 90 * fold); p.ls = Math.min(p.ls, p.lt - 90 * fold);
  }
  for (const side of ["r", "l"] as const) {
    const a = rig.arms[side];
    setArm(a, side, side === "r" ? p.ru : p.lu, side === "r" ? p.rf : p.lf, (side === "r" ? hands?.r : hands?.l) ?? "relaxed");
    setLeg(rig.legs[side], side, side === "r" ? p.rt : p.lt, side === "r" ? p.rs : p.ls);
  }
  // keep the feet on the floor: a bent leg lowers the hips by how much shorter it got
  const legLen = (th: number, sh: number) => {
    const a1 = -th * 0.95 * RAD, a2 = a1 + Math.max(0, th - sh) * RAD;
    return d.thigh * Math.cos(a1) + (d.shin + d.footH) * Math.cos(a2);
  };
  const full = d.thigh + d.shin + d.footH;
  const drop = full - Math.max(legLen(p.rt, p.rs), legLen(p.lt, p.ls));
  // ── breathing, weight shift, squash & stretch ──
  const breath = Math.sin(2 * Math.PI * (t / 3.4 + ph));
  const shift = Math.sin(2 * Math.PI * (t / 5.3 + ph * 2));
  const vy = prev ? (p.bob - prev.bob) : 0;
  const squash = THREE.MathUtils.clamp(vy * 0.012, -0.07, 0.07);
  rig.hips.position.set(gait ? 0 : shift * 0.012, rig.hipY - drop + strideBob + p.bob * 0.0022, 0);
  rig.hips.rotation.set(0, twist * 0.6, gait ? 0 : -shift * 0.02);
  rig.spine.rotation.set(leanFwd * RAD + breath * 0.008, -twist, -p.lean * RAD + (gait ? 0 : shift * 0.025), "YXZ");
  rig.spine.scale.set(1 + breath * 0.012 - squash * 0.5, 1 + breath * 0.008 + squash, 1 + breath * 0.012 - squash * 0.5);
  rig.body.scale.set(1 - squash * 0.4, 1 + squash, 1 - squash * 0.4);
  // head: tilt from the pose, a slow drift so a listener is never frozen, a turn toward who they look at
  const drift = Math.sin(2 * Math.PI * (t / 4.1 + ph)) * 0.06;
  rig.head.rotation.set(-leanFwd * 0.6 * RAD + (speaking ? Math.sin(2 * Math.PI * t * 2.1) * 0.03 : 0), (move.look ?? 0) + drift, -p.head * RAD, "YXZ");
  if (rig.gown) rig.gown.rotation.x = ((p.rt + p.lt) / 2) * -0.5 * RAD;
  // hair lags behind the head (a spring seen as a pure function: the head's motion of a moment ago, reversed)
  const lag = prev ? (p.head - prev.head) * 0.04 + (p.bob - prev.bob) * 0.01 : 0;
  rig.tails.forEach((g, i) => {
    g.rotation.x = 0.12 + Math.sin(2 * Math.PI * (t * (gait ? 1.75 : 0.6) + i * 0.15 + ph)) * (gait ? 0.25 : 0.06) + lag;
    g.rotation.z = (p.head * RAD) * 0.6 + Math.sin(2 * Math.PI * (t * 0.5 + i * 0.2)) * 0.05;
  });
  // face: blink every few seconds, mouth on the syllables while speaking
  const bt = (t + ph * 3.7) % 3.7;
  const blink = bt < 0.12 || (h % 3 === 0 && Math.abs(bt - 0.35) < 0.06);
  const talk = speaking && Math.sin(2 * Math.PI * (t * 4.3 + ph)) + Math.sin(2 * Math.PI * (t * 6.1)) * 0.5 > 0.1;
  const tex = (PIXEL ? faceTexturePixel : faceTexture)(expr, { skin: spec.skin ?? "#F3C7A6",
    hair: !spec.head && !["bald", "monk", "chom", "receding"].includes(spec.hair.style) ? spec.hair.color ?? "#3A2A24" : undefined, eyes: spec.eyes, eyeColor: spec.eyeColor, blush: spec.blush, marks: spec.marks, brows: spec.brows, beard: !!spec.beard && ["full", "long"].includes(spec.beard.style) }, blink, talk);
  if (rig.face.map !== tex) { rig.face.map = tex; rig.face.needsUpdate = true; }
  for (const side of ["r", "l"] as const) {
    const kind = (side === "r" ? hands?.rItem : hands?.lItem) ?? null;
    const hand = rig.arms[side].hand;
    for (const ch of hand.children) if (ch.userData.item) ch.visible = ch.userData.item === kind;
    if (kind && !hand.children.some((c) => c.userData.item === kind)) {
      const m = itemModel(kind);
      m.userData.item = kind;
      hand.add(m);
    }
    if (kind === "torch") for (const ch of hand.children) if (ch.visible && ch.userData.item === "torch") flickerTorch(ch, t, (h % 97) * 0.37 + (side === "r" ? 0 : 1.3));
  }
  rig.root.rotation.y = move.yaw ?? 0;
  PIXEL = false;
  return <primitive object={rig.root} />;
};
