/** The "pixel skin" look for the blocky kit (2026-12-19, user's reference: a low-poly block character with pixel-art
 *  textures): sharp cubes, no ink line, every face of every block covered in square texels shaded in a few tones — light
 *  on top, darker towards the bottom, a dark bottom row, specks of fold. Hair gets vertical strands. Drawn in the shader
 *  from the block's own coordinates (texel size fixed in metres), so any block size gets the same pixel density and no
 *  texture has to be painted per garment. Lit by the scene (Lambert), so the cubes turn light / shade like the reference. */
import * as THREE from "three";

/** texel size, metres: a head (~0.5 m) is ~14 texels across, a leg ~4 */
export const PX = 0.024;  // (2026-12-19) the same texel as the face grid: one pixel size over the whole figure

export type PixelKind = "cloth" | "skin" | "hair" | "wood" | "leaf" | "stone" | "plain";
const KIND_ID: Record<PixelKind, number> = { cloth: 0, skin: 1, hair: 2, wood: 3, leaf: 4, stone: 5, plain: 6 };

const MATS = new Map<string, THREE.Material>();
export function pixelMat(color: string, kind: PixelKind): THREE.Material {
  const key = `${color}|${kind}`;
  let m = MATS.get(key);
  if (m) return m;
  const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(color) });
  (mat as THREE.Material & { defines?: Record<string, unknown> }).defines = { PIXK: KIND_ID[kind], PXS: PX.toFixed(4) };
  mat.customProgramCacheKey = () => `pixel-${kind}`;
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 bhalf;\nvarying vec3 vPP;\nvarying vec3 vPN;\nvarying vec3 vPH;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvPP = position; vPN = normal; vPH = bhalf;");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vPP;
varying vec3 vPN;
varying vec3 vPH;
float pxh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
{
  // the texel this fragment is in: pushed half a texel inside the box so a face never sits on a texel border
  vec3 q = vPP - normalize(vPN) * (PXS * 0.5) + vPH;
  vec3 g = floor(q / PXS);
  float rows = max(1.0, floor(2.0 * vPH.y / PXS) - 1.0);
  float fy = clamp(g.y / rows, 0.0, 1.0);
  float k;
#if PIXK == 2
  // hair: strands two texels tall, strong contrast
  float n = pxh(vec3(g.x, floor(g.y / 2.0), g.z));
  k = 0.74 + 0.42 * n;
  diffuseColor.rgb += vec3(0.035, 0.028, 0.022) * n * n;  // so black hair still shows its strands
#elif PIXK == 1
  float n = pxh(g);
  k = 0.96 + 0.06 * n;
#elif PIXK == 3
  // wood: grain streaks along the longer side, a darker knot now and then
  bool alongX = vPH.x >= vPH.z;
  float along = alongX ? g.x : g.z;
  float n = pxh(vec3(floor(along / 5.0), g.y, alongX ? g.z : g.x));
  k = 0.86 + 0.2 * n;
  if (pxh(g + 7.0) > 0.97) k *= 0.8;
#elif PIXK == 4
  // leaves: clumps of light and dark green
  float n = pxh(floor(g / 2.0));
  k = 0.72 + 0.5 * n * pxh(g + 3.0);
#elif PIXK == 5
  float n = pxh(floor(g / vec3(2.0, 1.0, 2.0)));
  k = 0.84 + 0.22 * n;
  if (pxh(g + 11.0) > 0.92) k *= 0.85;
#elif PIXK == 6
  float n = pxh(g);
  k = 0.97 + 0.04 * n;
#else
  float n = pxh(g);
  k = 0.9 + 0.13 * n;
  if (pxh(g + 17.0) > 0.94) k *= 0.86;  // a fold / stitch
#endif
  k *= mix(0.84, 1.07, floor(fy * 3.0 + 0.5) / 3.0);
  // hand-shaded volume: the outer columns of every side darker, the top row of a side lit, the bottom row dark
  vec3 cnt = floor(2.0 * vPH / PXS);
  vec3 an = abs(normalize(vPN));
  bool edgeX = an.x < 0.5 && (g.x < 0.5 || g.x > cnt.x - 1.5);
  bool edgeZ = an.z < 0.5 && (g.z < 0.5 || g.z > cnt.z - 1.5);
  if (edgeX || edgeZ) k *= 0.88;
  if (an.y < 0.5 && g.y > cnt.y - 1.5) k *= 1.08;
  if (g.y < 0.5 && an.y < 0.5) k *= 0.8;  // the dark bottom row
  k = floor(k / 0.05 + 0.5) * 0.05;             // a few tones, like a hand-shaded skin
  diffuseColor.rgb *= k;
}`);
  };
  MATS.set(key, (m = mat));
  return m;
}

/** the same texel look for the set (extruded set pieces, walls, dado): the texel grid is laid in WORLD space (no box
 *  to measure from), each texel a slightly different tone, a few tones only. Built from the piece's own material. */
const WMATS = new Map<string, THREE.Material>();
export function pixelWorldMat(src: THREE.Material): THREE.Material {
  const s = src as THREE.MeshStandardMaterial;
  const key = `${s.color?.getHexString?.() ?? "x"}|${s.opacity}|${s.transparent}|${s.side}`;
  let m = WMATS.get(key);
  if (m) return m;
  const mat = new THREE.MeshLambertMaterial({ color: s.color?.clone() ?? new THREE.Color("#ffffff"), transparent: s.transparent, opacity: s.opacity,
    depthWrite: s.depthWrite, side: s.side });
  (mat as THREE.Material & { defines?: Record<string, unknown> }).defines = { PXW: (PX * 1.5).toFixed(4) };
  mat.customProgramCacheKey = () => "pixel-world";
  mat.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vWP;\nvarying vec3 vWN;")
      .replace("#include <worldpos_vertex>", "#include <worldpos_vertex>\nvWP = (modelMatrix * vec4(transformed, 1.0)).xyz; vWN = normalize(mat3(modelMatrix) * objectNormal);");
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>
varying vec3 vWP;
varying vec3 vWN;
float pxh(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`)
      .replace("#include <color_fragment>", `#include <color_fragment>
{
  vec3 g = floor((vWP - normalize(vWN) * (PXW * 0.5)) / PXW);
  float n = pxh(g);
  float k = 0.91 + 0.12 * n;
  if (pxh(g + 31.0) > 0.95) k *= 0.88;
  k = floor(k / 0.05 + 0.5) * 0.05;
  diffuseColor.rgb *= k;
}`);
  };
  WMATS.set(key, (m = mat));
  return m;
}

/** a sharp pixel-skinned box, centre (x, y, z), for the set pieces modelled in blocks (pixprops.ts) */
const BOXES = new Map<string, THREE.BufferGeometry>();
export function pbox(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0, kind: PixelKind = "cloth"): THREE.Mesh {
  const key = `${w.toFixed(3)}|${h.toFixed(3)}|${d.toFixed(3)}`;
  let g = BOXES.get(key);
  if (!g) {
    g = new THREE.BoxGeometry(w, h, d);
    const n = g.attributes.position!.count, hb = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { hb[i * 3] = w / 2; hb[i * 3 + 1] = h / 2; hb[i * 3 + 2] = d / 2; }
    g.setAttribute("bhalf", new THREE.BufferAttribute(hb, 3));
    BOXES.set(key, g);
  }
  const m = new THREE.Mesh(g, pixelMat(color, kind));
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
/** a lit pane (window glass by day / a lamp at night): flat colour that does not take the room's shade */
const GLOWS = new Map<string, THREE.Material>();
export function pglow(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0): THREE.Mesh {
  let m = GLOWS.get(color);
  if (!m) GLOWS.set(color, (m = new THREE.MeshBasicMaterial({ color, toneMapped: false })));
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.position.set(x, y, z);
  return mesh;
}
