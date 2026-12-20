/** Every old set piece as a 3D object, straight from its 2D drawing (puppet/Props.tsx SceneProp → SVG → three.js):
 *  each filled shape is extruded into a slab (big shapes thick, small details thin) and the slabs are stacked in paint
 *  order, so the drawing becomes a little diorama with real volume, lit by the scene's sun and casting real shadows.
 *  The ink outlines stay ink: flat ribbons on the front face of their shape. Built once per kind / variant and cached.
 *  Units out: metres (1 m = 310 prop units), origin = middle of the base on the floor, +y up, front face toward +z. */
import React from "react";
import { continueRender, delayRender } from "remotion";
import { useThree } from "@react-three/fiber";
import { renderToStaticMarkup } from "react-dom/server";
import * as THREE from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { NightCtx } from "../puppet/sets/kit";
import { PROP_GEO, SceneProp } from "../puppet/Props";
import { pixelWorldMat } from "./blocky/pixel";
import { pixelProp } from "./blocky/pixprops";

export const UNIT = 1 / 310;
const INK = new THREE.Color("#141212");

type Decal = { svg: string; z: number; key: string };
type Built = { group: THREE.Group; w: number; h: number; depth: number; decals: Decal[]; bytes: number; used: number };
/** Built pieces, least recently used first (Map order: a hit moves the entry to the end). Bounded by the bytes of their
 *  geometry, not their count: one set holds ~250 pieces and the animated ones 24 poses each, so a count cap of 1500
 *  let a 5-minute video pile up 2+ GB and ~115k meshes until the render tab ran out of memory (2026-12-13 night run). */
const CACHE = new Map<string, Built>();
const CACHE_BUDGET = 700 * 1048576;
/** a piece used this recently is never evicted, even over budget: a scene whose pieces do not fit must not rebuild them
 *  every frame */
const KEEP_MS = 4000;
let cacheBytes = 0;

function geoBytes(g: THREE.BufferGeometry): number {
  let b = g.index ? g.index.array.byteLength : 0;
  for (const a of Object.values(g.attributes)) b += (a as THREE.BufferAttribute).array.byteLength;
  return b;
}
function builtBytes(o: THREE.Object3D): number {
  const seen = new Set<THREE.BufferGeometry>();
  let b = 0;
  o.traverse((n) => { const m = n as THREE.Mesh; if (m.isMesh && m.geometry && !seen.has(m.geometry)) { seen.add(m.geometry); b += geoBytes(m.geometry); } });
  return b;
}
/** frees the GPU buffers of an evicted piece. A clone still on stage shares them: three uploads them again if it is drawn. */
function disposeBuilt(o: THREE.Object3D): void {
  o.traverse((n) => { const m = n as THREE.Mesh; if (m.isMesh) m.geometry?.dispose(); });
}
function evict(): void {
  const now = performance.now();
  for (const [k, b] of CACHE) {
    if (cacheBytes <= CACHE_BUDGET) break;
    if (now - b.used < KEEP_MS) continue;
    CACHE.delete(k);
    cacheBytes -= b.bytes;
    disposeBuilt(b.group);
  }
}

/** every opaque mesh of a layer that shares material + shadow flags + draw order becomes ONE mesh: a piece is drawn
 *  from hundreds of shapes, and that many separate meshes cost far more memory (and draw calls) than their vertices.
 *  Opaque slabs are sorted by the depth buffer, so merging them changes no pixel; see-through ones stay apart. The uv
 *  channel goes too: the extruded pieces are plain colours, never textured. */
function mergeByMaterial(grp: THREE.Group): void {
  const buckets = new Map<string, THREE.Mesh[]>();
  for (const ch of grp.children) {
    const m = ch as THREE.Mesh;
    if (!m.isMesh || Array.isArray(m.material) || (m.material as THREE.Material).transparent) continue;
    if (!m.position.equals(ORIGIN) || !m.quaternion.equals(NO_TURN) || !m.scale.equals(ONE)) continue;
    const key = `${(m.material as THREE.Material).uuid}|${m.castShadow}|${m.receiveShadow}|${m.renderOrder}`;
    let b = buckets.get(key);
    if (!b) buckets.set(key, (b = []));
    b.push(m);
  }
  for (const ms of buckets.values()) {
    if (ms.length < 2) { ms[0]?.geometry.deleteAttribute("uv"); continue; }
    const geos = ms.map((m) => {
      const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
      for (const name of Object.keys(g.attributes)) if (name !== "position" && name !== "normal") g.deleteAttribute(name);
      g.morphAttributes = {};
      return g;
    });
    if (geos.some((g) => !g.attributes.normal)) continue;
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    const one = new THREE.Mesh(merged, ms[0]!.material);
    one.castShadow = ms[0]!.castShadow; one.receiveShadow = ms[0]!.receiveShadow; one.renderOrder = ms[0]!.renderOrder;
    if (ms[0]!.userData.inkLine) one.userData.inkLine = true;
    for (const [i, m] of ms.entries()) { grp.remove(m); m.geometry.dispose(); if (geos[i] !== m.geometry) geos[i]!.dispose(); }
    grp.add(one);
  }
}
const ORIGIN = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), NO_TURN = new THREE.Quaternion();
const MATS = new Map<string, THREE.Material>();

function mat(color: THREE.Color, opacity: number, ink = false): THREE.Material {
  const key = `${color.getHexString()}|${opacity.toFixed(2)}|${ink}`;
  let m = MATS.get(key);
  if (!m) {
    m = ink
      ? new THREE.MeshBasicMaterial({ color, transparent: opacity < 1, opacity, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, transparent: opacity < 1, opacity, depthWrite: opacity >= 0.95, side: THREE.DoubleSide });
    MATS.set(key, m);
  }
  return m;
}

const colorOf = (c: string | undefined): THREE.Color | null => {
  if (!c || c === "none" || c === "transparent" || c.startsWith("url(")) return null;
  try { return new THREE.Color(c.replace(/rgba\(([^,]+),([^,]+),([^,]+),[^)]+\)/, "rgb($1,$2,$3)")); } catch { return null; }
};
const alphaOf = (c: string | undefined) => { const m = /rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)\)/.exec(c ?? ""); return m ? Number(m[1]) : 1; };

/** the 2D drawing of a piece as SVG markup (prop units, y down) */
export function propSvg(kind: string, v?: number, night = false, part: "back" | "front" = "back", t = 0): string {
  const geo = PROP_GEO[kind] ?? { w: 600, h: 800 };
  const pad = 200;
  const vb = `${-geo.w / 2 - pad} ${-geo.h - pad} ${geo.w + pad * 2} ${geo.h + pad * 2}`;
  return renderToStaticMarkup(
    <NightCtx.Provider value={night}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox={vb}><SceneProp kind={kind} v={v} night={night} part={part} t={t} /></svg>
    </NightCtx.Provider>,
  );
}


const LEAVES = new Set(["path", "circle", "ellipse", "rect", "polygon", "polyline", "line"]);
/** SVGLoader paths of every shape, in paint order. Each shape is parsed on its own (inside its chain of <g> parents), so
 *  one path the loader cannot read (an arc after a close, say) drops only that shape, never the whole piece. */
function parseShapes(svg: string): ReturnType<SVGLoader["parse"]>["paths"] {
  const doc = new DOMParser().parseFromString(svg, "image/svg+xml");
  const root = doc.documentElement;
  const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${root.getAttribute("viewBox") ?? ""}">`;
  const open = (el: Element) => `<g ${Array.from(el.attributes).map((a) => `${a.name}="${a.value.replace(/"/g, "&quot;")}"`).join(" ")}>`;
  const out: ReturnType<SVGLoader["parse"]>["paths"] = [];
  const loader = new SVGLoader();
  const walk = (el: Element, chain: Element[]) => {
    for (const ch of Array.from(el.children)) {
      const tag = ch.tagName.toLowerCase();
      if (LEAVES.has(tag)) {
        const s = head + chain.map(open).join("") + new XMLSerializer().serializeToString(ch) + "</g>".repeat(chain.length) + "</svg>";
        try { out.push(...loader.parse(s).paths); } catch { /* unreadable shape: skipped */ }
      } else if (tag === "g" || tag === "svg") walk(ch, [...chain, ch]);
    }
  };
  walk(root, []);
  return out;
}

type Info = { main: THREE.Color | null; mainBox: THREE.Box2 | null; roof: THREE.Color | null; roofBox: THREE.Box2 | null; roofPeaked: boolean };

/** extrude an SVG drawing into stacked slabs. `thick` scales the depth of the whole piece. Also reports the biggest
 *  opaque shape (the body: its colour and box) and the highest big shape (the roof), for the volume behind a facade. */
export function extrudeSvg(svg: string, thick = 1): { group: THREE.Group; depth: number; info: Info; zFront: number } {
  const group = new THREE.Group();
  let z = 0, maxBack = 0;
  const STEP = 1.1;
  const info: Info = { main: null, mainBox: null, roof: null, roofBox: null, roofPeaked: false };
  let mainArea = 0;
  const big: { c: THREE.Color; bb: THREE.Box2; pts: THREE.Vector2[] }[] = [];
  for (const path of parseShapes(svg)) {
    const st = (path.userData?.style ?? {}) as Record<string, string | number | undefined>;
    const op = Number(st.opacity ?? 1);
    const fill = colorOf(st.fill as string), stroke = colorOf(st.stroke as string);
    const fop = op * Number(st.fillOpacity ?? 1) * alphaOf(st.fill as string);
    const sop = op * Number(st.strokeOpacity ?? 1);
    // see-through fills are the 2D drawing's painted shading / glows: the 3D light does that job now, so they go
    if (fill && fop >= 0.6) {
      const shapes = SVGLoader.createShapes(path);
      for (const shape of shapes) {
        const pts = shape.getPoints(8);
        const bb = new THREE.Box2().setFromPoints(pts);
        const size = bb.getSize(new THREE.Vector2());
        const minSide = Math.min(size.x, size.y), area = size.x * size.y;
        if (area > mainArea) { mainArea = area; info.main = fill; info.mainBox = bb; }
        if (size.x > 120 && size.y > 40) big.push({ c: fill, bb, pts });
        // big shapes become thick slabs, details stay thin decals on their face
        const depth = Math.max(3, Math.min(70, minSide * 0.22)) * thick;
        z += STEP;
        const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: depth > 10, bevelThickness: Math.min(6, depth * 0.15), bevelSize: Math.min(3, depth * 0.06), bevelSegments: 2, curveSegments: 8 });
        geo.translate(0, 0, z - depth);
        maxBack = Math.max(maxBack, depth - z);
        const mesh = new THREE.Mesh(geo, mat(fill, Math.min(1, fop)));
        mesh.castShadow = true; mesh.receiveShadow = true;
        group.add(mesh);
      }
    }
    if (stroke && sop > 0.05 && Number(st.strokeWidth ?? 0) > 0) {
      z += STEP * 0.4;
      for (const sub of path.subPaths) {
        const pts = sub.getPoints();
        if (pts.length < 2) continue;
        const g = SVGLoader.pointsToStroke(pts, st as never);
        if (!g) continue;
        g.translate(0, 0, z + 0.4);
        const ink = stroke.equals(INK) || stroke.getHex() < 0x303030;
        const m = new THREE.Mesh(g, ink ? mat(stroke, sop, true) : mat(stroke, sop));
        m.renderOrder = 1;
        // a drawn outline (dark stroke): the pixel look drops these (blocky/pixel.ts)
        const hsl = { h: 0, s: 0, l: 0 }; stroke.getHSL(hsl);
        if (ink || hsl.l < 0.22) m.userData.inkLine = true;
        if (!ink && sop > 0.9) m.castShadow = true;
        group.add(m);
      }
    }
  }
  // the roof: the big shape reaching highest (y down: smallest min.y) above the body's top
  const top = big.filter((b) => info.mainBox && b.bb.min.y < info.mainBox.min.y + 5 && b.c !== info.main).sort((p, q) => p.bb.min.y - q.bb.min.y)[0];
  if (top) {
    info.roof = top.c; info.roofBox = top.bb;
    const h = top.bb.max.y - top.bb.min.y, w = top.bb.max.x - top.bb.min.x;
    const near = top.pts.filter((p) => p.y < top.bb.min.y + h * 0.15);
    const wTop = near.length ? Math.max(...near.map((p) => p.x)) - Math.min(...near.map((p) => p.x)) : w;
    info.roofPeaked = wTop < w * 0.5;
  }
  return { group, depth: z + maxBack, info, zFront: z };
}

// ── what kind of thing a piece is (for its volume) ──────────────────────────
const HOUSE = /(?:^|-)(?:house|hut|shop-front|cottage|villa|cabin|temple|pagoda|church|store|building|inn|hanok|kiosk|machiya|tube-house|communal-house|lighthouse|greenhouse|station|castle-tower|clock-tower|watchtower)(?:$|-)/;
const NOT_HOUSE = /cabinet|window|dog-house|tree-house|mushroom|gingerbread|drum|bell|pew|altar|cart|table|gate/;
const TREE = /(?:^|-)(?:tree|palm|pine|willow|banyan|bush|shrub|bamboo-clump|bamboo-grove|hedge|flowering-bush|tall-grass|sunflowers|wildflowers|spiky-plant)(?:$|-)/;
const NOT_TREE = /tree-house|street|christmas|cat-tree|lantern-tree/;
export const isHouse = (k: string) => HOUSE.test(k) && !NOT_HOUSE.test(k);
export const isTree = (k: string) => TREE.test(k) && !NOT_TREE.test(k);

/** a facade gets a body behind it: walls the colour of its biggest shape, and a gabled roof when its roof peaks */
function houseVolume(info: Info, geoW: number, frontBack: number): THREE.Group {
  const g = new THREE.Group();
  if (!info.mainBox || !info.main) return g;
  const bb = info.mainBox;
  const D = Math.min(1100, geoW * 0.85);
  const w = bb.max.x - bb.min.x, h = bb.max.y - bb.min.y;
  const wall = mat(info.main.clone().multiplyScalar(0.92), 1);
  const body = new THREE.Mesh(new THREE.BoxGeometry(w * 0.98, h, D), wall);
  body.position.set((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, -frontBack - D / 2);
  body.castShadow = body.receiveShadow = true;
  g.add(body);
  if (info.roof && info.roofBox) {
    const rb = info.roofBox, rw = rb.max.x - rb.min.x, rh = rb.max.y - rb.min.y;
    const roofMat = mat(info.roof.clone().multiplyScalar(0.9), 1);
    let geo: THREE.BufferGeometry;
    if (info.roofPeaked) {
      const s = new THREE.Shape();
      s.moveTo(rb.min.x, rb.max.y); s.lineTo(rb.max.x, rb.max.y); s.lineTo((rb.min.x + rb.max.x) / 2, rb.min.y); s.closePath();
      geo = new THREE.ExtrudeGeometry(s, { depth: D * 1.04, bevelEnabled: false });
      geo.translate(0, 0, -frontBack - D * 1.04);
    } else {
      geo = new THREE.BoxGeometry(rw, Math.max(20, rh * 0.6), D * 1.04);
      geo.translate((rb.min.x + rb.max.x) / 2, rb.min.y + Math.max(20, rh * 0.6) / 2, -frontBack - D * 0.52);
    }
    const roof = new THREE.Mesh(geo, roofMat);
    roof.castShadow = roof.receiveShadow = true;
    g.add(roof);
  }
  return g;
}

/** does the drawing move with time (fire, swaying cloth…)? then it is rebuilt per frame (in steps) */
const ANIM = new Map<string, boolean>();
export function isAnimated(kind: string, v?: number): boolean {
  const k = `${kind}|${v ?? 0}`;
  let a = ANIM.get(k);
  if (a === undefined) {
    const s0 = propSvg(kind, v, false, "back", 0), s1 = propSvg(kind, v, false, "back", 0.37);
    a = s0 !== s1;
    ANIM.set(k, a);
  }
  return a;
}

/** the moment a moving piece is drawn at: 8 poses a second on a 3 s loop, so after the first loop every pose comes from the
 *  cache (rebuilding the extruded drawing 12 times a second was half the render time of a scene full of fire / water / lanterns) */
const POSE_FPS = 8, POSE_LOOP = 24;
function animPose(anim: boolean, t: number): number {
  return anim ? (Math.round(t * POSE_FPS) % POSE_LOOP) / POSE_FPS : 0;
}

/** a set piece as a cached 3D group (metres, base on the floor). `t` only matters for pieces that move. */
export function propObject(kind: string, v?: number, night = false, t = 0, opts: { volume?: boolean } = {}): Built {
  const anim = isAnimated(kind, v);
  const tq = animPose(anim, t);
  const key = `${kind}|${v ?? 0}|${night ? 1 : 0}|${tq}|${opts.volume === false ? 0 : 1}`;
  const hit = CACHE.get(key);
  if (hit) {
    hit.used = performance.now();
    CACHE.delete(key);
    CACHE.set(key, hit);
    return hit;
  }
  const geo = PROP_GEO[kind] ?? { w: 600, h: 800 };
  const outer = new THREE.Group();
  const tree = isTree(kind);
  const backSvg = propSvg(kind, v, night, "back", tq), frontSvg = propSvg(kind, v, night, "front", tq);
  const back = extrudeSvg(backSvg, tree ? 0.6 : 1);
  const front = extrudeSvg(frontSvg);
  front.group.position.z = back.depth * 0.2 + 2;
  const inner = new THREE.Group();
  inner.add(back.group, front.group);
  if (opts.volume !== false && isHouse(kind)) inner.add(houseVolume(back.info, geo.w, Math.max(0, back.depth - 40)));
  // a stray shape far bigger than the drawing (a mis-read path, a runaway stroke ribbon) would stand in the set as a giant
  // wall: drop any mesh that does not fit in a generous box around the piece
  const lim = Math.max(geo.w, geo.h) * 1.6;
  const doomed: THREE.Mesh[] = [];
  for (const grp of [back.group, front.group]) grp.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !m.geometry) return;
    m.geometry.computeBoundingBox();
    const bb = m.geometry.boundingBox!, sz = bb.getSize(new THREE.Vector3());
    if (sz.x > lim || sz.y > lim || sz.z > lim * 0.5 || Math.abs(bb.min.x) > lim * 1.5 || bb.min.y < -lim * 1.5 || bb.max.y > lim) doomed.push(m);
  });
  for (const m of doomed) { m.parent?.remove(m); m.geometry.dispose(); }
  mergeByMaterial(back.group);
  mergeByMaterial(front.group);
  if (doomed.length && typeof console !== "undefined") console.warn(`extrude: dropped ${doomed.length} oversize mesh(es) in ${kind}`);
  if (tree) {
    // a tree / bush seen from any side: its drawing twice, crossed at right angles
    const cross = back.group.clone();
    cross.rotation.y = Math.PI / 2;
    inner.add(cross);
  }
  inner.scale.set(UNIT, -UNIT, UNIT); // SVG y down → three y up
  outer.add(inner);
  // lettering (<text>) has no outline to extrude: it is drawn on a see-through card laid on the piece's face instead
  const decals: Decal[] = [];
  for (const [svg, z] of [[backSvg, back.zFront + 1.5], [frontSvg, front.group.position.z + front.zFront + 1.5]] as const)
    // keyed without the motion time: the lettering does not move, so one card serves every frame of a moving piece
    if (svg.includes("<text")) decals.push({ svg: textOnly(svg), z: z * UNIT, key: `${kind}|${v ?? 0}|${night ? 1 : 0}|${opts.volume === false ? 0 : 1}|${z}` });
  const built: Built = { group: outer, w: geo.w * UNIT, h: geo.h * UNIT, depth: (back.depth + front.depth) * UNIT, decals,
    bytes: builtBytes(outer), used: performance.now() };
  CACHE.set(key, built);
  cacheBytes += built.bytes;
  evict();
  return built;
}

/** the same drawing with everything but its lettering hidden */
function textOnly(svg: string): string {
  return svg.replace(/(<svg[^>]*>)/, '$1<style>*{visibility:hidden}text,text *{visibility:visible}</style>');
}
const DECAL_TEX = new Map<string, THREE.Texture>();
/** a lettering card: the text-only drawing as a texture (loaded once, the render waits for it) on a plane the size of
 *  the drawing's viewBox, at the face of the piece */
const DecalCard: React.FC<{ d: Decal; kind: string }> = ({ d, kind }) => {
  const [tex, setTex] = React.useState<THREE.Texture | null>(() => DECAL_TEX.get(d.key) ?? null);
  // ThreeCanvas draws only when the frame changes: a card that arrives later must ask for a redraw before the frame is taken
  const advance = useThree((st) => st.advance);
  const pending = React.useRef<number | null>(null);
  React.useEffect(() => {
    if (tex && pending.current !== null) {
      advance(performance.now());
      const h = pending.current;
      pending.current = null;
      requestAnimationFrame(() => continueRender(h));
    }
  }, [tex, advance]);
  React.useEffect(() => {
    if (tex) return;
    const h = delayRender(`decal ${kind}`);
    pending.current = h;
    const img = new Image();
    const done = () => { /* released once the redraw with the card has happened */ };
    img.onload = () => {
      const geo = PROP_GEO[kind] ?? { w: 600, h: 800 };
      const W = geo.w + 400, H = geo.h + 400, k = Math.min(2, 2048 / Math.max(W, H));
      const cv = document.createElement("canvas");
      cv.width = Math.round(W * k); cv.height = Math.round(H * k);
      cv.getContext("2d")!.drawImage(img, 0, 0, cv.width, cv.height);
      const t = new THREE.CanvasTexture(cv);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      DECAL_TEX.set(d.key, t);
      setTex(t);
      done();
    };
    img.onerror = () => { pending.current = null; continueRender(h); };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(d.svg);
  }, [d.key, d.svg, kind, tex]);
  const geo = PROP_GEO[kind] ?? { w: 600, h: 800 };
  if (!tex) return null;
  return (
    <mesh position={[0, (geo.h / 2) * UNIT, d.z]}>
      <planeGeometry args={[(geo.w + 400) * UNIT, (geo.h + 400) * UNIT]} />
      <meshStandardMaterial map={tex} transparent alphaTest={0.08} roughness={0.8} depthWrite={false} />
    </mesh>
  );
};

/** a piece placed in the scene (a fresh clone of the cached object, so it can be positioned / mirrored freely) */
export const Prop3D: React.FC<{ kind: string; v?: number; night?: boolean; position: [number, number, number]; flip?: boolean; scale?: number; rotY?: number; t?: number; glow?: boolean;
  /** the pixel look (blocky/pixel.ts): every slab gets the texel shading, the ink lines go (the reference has none) */
  pixel?: boolean }> = ({ kind, v, night, position, flip, scale = 1, rotY = 0, t = 0, glow, pixel }) => {
  const anim = React.useMemo(() => isAnimated(kind, v), [kind, v]);
  const tq = animPose(anim, t);
  // the pixel look: a piece modelled in blocks (blocky/pixprops.ts) stands in for its extruded drawing
  const vox = React.useMemo(() => { const m = pixel ? pixelProp(kind, PROP_GEO[kind], UNIT, v ?? 0, !!night) : null; return m ? m.clone() : null; }, [pixel, kind, v, night]);
  const built = React.useMemo(() => propObject(kind, v, night, tq), [kind, v, night, tq]);
  const obj = React.useMemo(() => {
    const o = built.group.clone();
    // a sky body (sun, planet, eclipse…) shines by itself: its own colours, whatever the light of the set
    if (glow) o.traverse((n) => {
      const m = n as THREE.Mesh;
      if (!m.isMesh) return;
      const src = m.material as THREE.Material;
      if (Array.isArray(src) || !(src as THREE.MeshStandardMaterial).isMeshStandardMaterial) return;  // basic / line materials have no emissive
      const mat = (src as THREE.MeshStandardMaterial).clone();
      mat.emissive = mat.color.clone();
      mat.emissiveIntensity = 0.85;
      m.material = mat;
    });
    if (pixel && !glow) o.traverse((n) => {
      const m = n as THREE.Mesh;
      if (!m.isMesh || Array.isArray(m.material)) return;
      const src = m.material as THREE.Material;
      if ((src as THREE.MeshBasicMaterial).isMeshBasicMaterial || m.userData.inkLine) { m.visible = false; return; }
      if ((src as THREE.MeshStandardMaterial).isMeshStandardMaterial) m.material = pixelWorldMat(src);
    });
    return o;
  }, [built, glow, pixel]);
  if (vox) return <primitive object={vox} position={position} scale={[flip ? -scale : scale, scale, scale]} rotation={[0, rotY, 0]} />;
  if (!built.decals.length) return <primitive object={obj} position={position} scale={[flip ? -scale : scale, scale, scale]} rotation={[0, rotY, 0]} />;
  // lettering must not read backwards: a piece with words on it is never mirrored
  return (
    <group position={position} rotation={[0, rotY, 0]} scale={[scale, scale, scale]}>
      <primitive object={obj} />
      {built.decals.map((d) => <DecalCard key={d.key} d={d} kind={kind} />)}
    </group>
  );
};


