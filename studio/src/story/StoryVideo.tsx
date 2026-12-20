/** Story videos: long (16:9, chapters + title cards) and Short (9:16). Cartoon-style editing:
 *  hard cuts, shot sizes (wide / medium / close-up / insert), still characters, gentle camera. */
import { BlockyFire, VOXEL_KINDS, VoxelProp } from "../three/blocky/BlockyProps";
import { PIXEL_PROP_KINDS } from "../three/blocky/pixprops";
import { hashStr } from "../puppet/gen/core";
import React from "react";
import { AbsoluteFill, Html5Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../lib/theme";
import { loadFont as loadLora } from "@remotion/google-fonts/Lora";

const quoteFont = loadLora("italic", { weights: ["500"], subsets: ["vietnamese", "latin"] }).fontFamily;
import { VectorBg, VectorFg } from "./VectorBg";
import { FinishOverlay, FlashbackOverlay, MoodBg, PaperOverlay } from "./Mood";
import { HeldItem, PROP_GEO, SceneProp, grounded } from "../puppet/Props";
import { InkFilter, NightCtx } from "../puppet/sets/kit";
import { ACT_GAP, FACE, stage } from "./Stage";
import { type DepthLayout, type Spot, depthLayout, isDeep, isPortal } from "./depth";
import { KitFigure, NarratorKit } from "./KitFigure";
import type { Spec } from "../puppet/Character";
import { FRAME, type Sprite, type StoryBeat, type StoryCaption, type StoryCast, type StoryChapter, type StoryFormat, type StoryProp, type StoryProps } from "./types";
import { DepthBg, type DepthCam } from "./DepthBg";
import { NameTag, ShowCard } from "./ShowCard";
import { LIGHT_OFF, type Light, LightCtx, LightPass, PLANE, plane } from "./look25";
import { clipRig, coverClamp, handNoise, lensStyle, moveOf, rig, type Rig } from "./rig";
import { type Atmo, Bolt, FogBank, GodRays, GroundWeather, Precip, TimeGrade, atmoOf, lightFromAtmo, lightningAt } from "./Atmos";
import { ThreeCanvas } from "@remotion/three";
import * as THREE from "three";
import { inWay, looms, Set3D, spots } from "../three/Scene3D";
import { Prop3D, UNIT } from "../three/extrude";
import { beatCam3, castCard2d, type InsertTarget, setCamClose, shotPlan, type Sub3 } from "../three/cam3";
import { dress3d } from "../three/dress";
import { Fire3D, fireSize } from "../three/Fire3D";
import { BlockyCast, LYING, type Stir, blockyScale, blockyTall, blockyable } from "./BlockyCast";
import { DEFS } from "../puppet/sets";
import { frontIn, hasFront, revOk } from "./revOk";

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FILL = 0.85; // full-body sprites fill ~85% of their canvas height
const FADE = 0.35; // seconds a fade overlaps the previous beat

// ── layout ───────────────────────────────────────────────────────────────────
const SLOT_X = { "far-left": 0.14, left: 0.3, center: 0.5, right: 0.7, "far-right": 0.86 } as const;
const CLOSE_X = { "far-left": 0.28, left: 0.36, center: 0.5, right: 0.64, "far-right": 0.72 } as const;

/** delay = frames before an entering figure starts moving (a crowd marches in staggered); dim = depth haze.
 *  walk: this beat it walks into / out of the picture (story/depth.ts) — from its own spot to `to`, scaled by `rel`
 *  (size there ÷ size here); `fadeIn` = it steps out of a door, `fadeOut` = it goes in / away; `path` = it follows the
 *  backdrop's path once it is a little way in. */
type Walk = { to: Spot; rel: number; fadeIn: boolean; fadeOut: boolean; path: ((y: number) => number) | null; front: number; far: number };
type Placed = { m: StoryCast; x: number; floor: number; k: number; delay?: number; dim?: number; mirror?: boolean; vi?: number; deep?: boolean; walk?: Walk };

/** Figure height (px) and floor line (px) per shot and format. Medium shots crop the legs on 16:9. */
function shotGeometry(shot: StoryBeat["shot"], fmt: StoryFormat, H: number) {
  // People stay SMALL and stand in the scene — even a close-up is a full body at ~60% of the frame, never a giant face.
  if (fmt === "long") {
    if (shot === "wide") return { target: 0.34 * H, floor: 0.88 * H };
    if (shot === "closeup") return { target: 0.62 * H, floor: 0.92 * H };
    return { target: 0.48 * H, floor: 0.9 * H };
  }
  if (shot === "wide") return { target: 0.27 * H, floor: 0.78 * H };
  if (shot === "closeup") return { target: 0.44 * H, floor: 0.85 * H };
  return { target: 0.36 * H, floor: 0.82 * H };
}

const hash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
};

/** Composition, decided from the context of the beat:
 *  - a group character (villagers, an army…) becomes a crowd: rows of figures receding into the scene;
 *  - a leader stands in front of his crowd; one lone figure never stands dead centre (thirds). */
const fmtOf = (H: number, W: number): StoryFormat => (W > H ? "long" : "short");
/** where the slots of this beat are, front row and deeper in the picture */
const layoutOf = (beat: StoryBeat, fmt: StoryFormat, W: number, H: number): DepthLayout =>
  depthLayout(beat.bgSet, shotGeometry(beat.shot, fmt, H), slotXOf(beat, W), W, H);

function place(beat: StoryBeat, fmt: StoryFormat, W: number, H: number): Placed[] {
  const g = shotGeometry(beat.shot, fmt, H);
  const xs = beat.shot === "closeup" ? CLOSE_X : SLOT_X;
  const L = layoutOf(beat, fmt, W, H);
  const solo = beat.cast.filter((m) => !m.crowd);
  const crowds = beat.cast.filter((m) => m.crowd);
  // the focused member of a group steps out in front of it (the rest stay behind)
  for (const m of crowds) if ((m.focused || m.talking) && !solo.some((q) => q.focused || q.talking)) solo.push({ ...m, crowd: false });
  const side = hash(beat.id) % 2 ? 1 : -1; // which third a lone figure takes
  const out: Placed[] = [];
  const kOf = (m: StoryCast) => g.target / (Math.max(m.sprite.canvasW, m.sprite.canvasH) * FILL);
  // crowds first (they are behind)
  crowds.forEach((m, ci) => {
    const k0 = kOf(m);
    const centre = solo.length ? 0.5 : L.spot(m.at).x / W;
    const big = beat.shot !== "closeup";
    const rows = fmt === "long" ? (big ? [7, 6, 5] : [4, 3]) : big ? [4, 3, 3] : [3, 2];
    const spread = (fmt === "long" ? (big ? 0.62 : 0.5) : 0.8) * W;
    const back = solo.length ? 1 : 0; // with a leader / speaker in front, the whole crowd stands one row further back
    rows.forEach((n, r) => {
      const depth = rows.length - 1 - r + back; // 0 = front row
      const sc = 1 - 0.18 * depth;
      for (let i = 0; i < n; i++) {
        const u = n === 1 ? 0.5 : i / (n - 1);
        const j = hash(`${beat.id}${ci}${r}${i}`);
        const x = centre * W + (u - 0.5) * spread * (1 - 0.12 * depth) + ((j % 40) - 20) * 0.002 * W + (r % 2 ? 0.03 * W : 0);
        out.push({
          m: { ...m, talking: false },
          mirror: !m.action.includes("-") && j % 3 === 0,
          x, floor: g.floor - depth * 0.045 * H - ((j >> 3) % 10) * 0.002 * H, k: k0 * sc * (0.94 + ((j >> 5) % 12) * 0.01),
          delay: m.action.startsWith("enter") ? (depth * 3 + i * 2 + (j % 3)) : 0, dim: depth * 0.1, vi: ci * 100 + r * 10 + i,
        });
      }
    });
  });
  // main characters in front; a single one takes a third, not the centre
  // two people never share a slot: the later one takes the nearest free slot (old renders stacked them on each other)
  const order = ["far-left", "left", "center", "right", "far-right"] as const;
  const used = new Set<string>();
  const slotOf = (want: StoryCast["at"]) => {
    if (!used.has(want) || isDeep(want)) return want;
    const i0 = order.indexOf(want as (typeof order)[number]);
    const free = order.filter((s) => !used.has(s)).sort((a, b) => Math.abs(order.indexOf(a) - i0) - Math.abs(order.indexOf(b) - i0));
    return free[0] ?? want;
  };
  const lift = crowds.length ? 0.03 * H : 0, grow = crowds.length ? 1.12 : 1;  // in front of a crowd
  solo.forEach((m) => {
    const at = slotOf(m.at);
    used.add(at);
    if (at !== m.at) m = { ...m, at };
    if (isDeep(m.at)) {
      // further into the picture: higher up, smaller, a little hazier
      const sp = L.spot(m.at);
      out.push({ m, x: sp.x, floor: sp.floor, k: kOf(m) * sp.s, dim: 0.12 * sp.u });
      return;
    }
    let x = (xs as Record<string, number>)[m.at]! * W;
    if (solo.length === 1 && m.at === "center") x = (0.5 + (crowds.length ? 0.17 : 0.16) * side) * W;
    out.push({ m, x, floor: g.floor + lift, k: kOf(m) * grow });
  });
  // walks in depth: to a deeper / shallower slot, or up to a partner who stands at another depth
  const far = L.floorAt(1);
  for (const p of out) {
    if (p.m.crowd) continue;
    const here = isDeep(p.m.at) ? L.spot(p.m.at) : { x: p.x, floor: p.floor, s: grow, u: 0 };
    let to: Spot | null = null;
    if (p.m.to && (isDeep(p.m.to) || isDeep(p.m.at))) {
      to = isDeep(p.m.to) ? L.spot(p.m.to) : { x: L.spot(p.m.to).x, floor: g.floor + lift, s: grow, u: 0 };
    } else if (!p.m.to && p.m.act && p.m.with && ACT_GAP.has(p.m.act)) {
      const q = out.find((o) => o.m.who === p.m.with && !o.m.crowd);
      if (q && Math.abs(q.floor - p.floor) > 0.01 * H) to = { x: q.x, floor: q.floor, s: (q.k / kOf(q.m)) || 1, u: 0 };
    }
    if (!to) continue;
    p.deep = true;
    p.walk = { to, rel: to.s / here.s, fadeIn: p.m.at === "door" && !!p.m.to, fadeOut: isPortal(p.m.to), front: g.floor,
      far, path: L.pathX && !(p.m.to === "away" && L.pathToDoor) && ([p.m.at, p.m.to].some((s) => s === "distance" || s === "door" || s === "away" || s === "back-center")) ? L.pathX : null };
  }
  // back-to-front drawing order
  return out.sort((a, b) => a.floor - b.floor);
}

const HOST_LAYOUTS = ["shelf", "desk", "board", "note", "compare", "library", "news", "corkboard", "podium", "scroll", "laptop"] as const;
type HostLayout = (typeof HOST_LAYOUTS)[number];

function pageLayout(beat: StoryBeat): HostLayout {
  const nCast = beat.photoScene?.cast?.length ?? 0;
  const h = hash(beat.id);
  // the bookshelf studio (the user's reference frame, 2026-12-05) is the narrator's home; the other studios come now and then
  const pool: HostLayout[] = nCast > 0 ? ["shelf", "desk", "desk"] : ["shelf"];  // bookshelf, or the TV showing the last scene
  return pool[h % pool.length]!;
}

/** Narrator page: large crisp Host across 10 studio layouts (plus unlimited AI-drawn custom host rooms). */
function pagePlace(beat: StoryBeat, fmt: StoryFormat, W: number, H: number): Placed[] {
  const layout = pageLayout(beat);
  return beat.cast.slice(0, 1).map((m) => {
    const s = m.sprite;
    const isLong = fmt === "long";
    if (layout === "shelf") {
      // waist-up, big and centred, in front of the shelves
      const target = (isLong ? 1.02 : 0.62) * H;
      return { m, x: 0.5 * W, floor: (isLong ? 1.32 : 0.98) * H, k: target / (Math.max(s.canvasW, s.canvasH) * FILL) };
    }
    const centered = layout === "compare" || layout === "library" || layout === "podium";
    const target = (isLong ? (centered ? 0.68 : 0.76) : 0.42) * H;
    const k = target / (Math.max(s.canvasW, s.canvasH) * FILL);
    const x = isLong ? (centered ? (layout === "podium" ? 0.72 : 0.5) : 0.77) * W : 0.5 * W;
    const floor = (isLong ? 1.04 : 0.98) * H;
    return { m, x, floor, k };
  });
}

function focus(beat: StoryBeat, placed: Placed[], W: number, H: number): [number, number] {
  // the camera pushes in on whoever acts in this line, not on whoever happens to stand first
  const p = placed.find((q) => !q.m.crowd && q.m.focused) ?? placed.find((q) => !q.m.crowd && q.m.talking)
    ?? placed.find((q) => !q.m.crowd) ?? placed[Math.floor(placed.length / 2)];
  if (!p || beat.shot === "insert" || beat.page) return [50, 50];
  const h = p.m.sprite.h * p.k;
  const headY = p.floor - h * 0.82;
  return [(p.x / W) * 100, Math.max(5, Math.min(95, (headY / H) * 100))];
}

/** How much the far layer (sky, far band) moves with the camera, relative to the ground and cast. */
const PARALLAX_FAR = 0.45;

/** Where the camera is: zoom, sideways shift (% of the frame) and the point it zooms about (% of the frame). */
export type CamState = Rig;

const smoothstep = (u: number) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

/** One continuous camera per scene: a beat that cuts to the same set at the same shot size starts exactly where the last one
 *  stopped (`from`), so the frame never snaps back to 1.0 or jumps to a new centre between two lines. It re-frames on the new
 *  speaker with a short glide instead, and every move eases in and out. A new set / shot starts fresh (from = null). */
/** the 2D look (and painted 2.5D backgrounds) know only zoom / pan: the rig's moves (story/rig.ts) mapped onto them */
const LEGACY_CAM: Record<string, StoryBeat["camera"]> = { "dolly-in": "zoom-in", "dolly-out": "zoom-out", "truck-left": "pan-left", "truck-right": "pan-right",
  "orbit-left": "pan-left", "orbit-right": "pan-right", "crane-up": "zoom-out", "crane-down": "zoom-out", "dolly-zoom": "punch", "snap-zoom": "punch",
  "rack-focus": "zoom-in", handheld: "static" };
const legacy = (b: StoryBeat): StoryBeat => (b.camera in LEGACY_CAM ? { ...b, camera: LEGACY_CAM[b.camera]! } : b);

function camera(beat0: StoryBeat, u: number, f: number, hitF: number, fps: number, fmt: StoryFormat, from: CamState | null, target: [number, number], drift = 0): CamState {
  const beat = legacy(beat0);
  const isShort = fmt === "short";
  const zoomMax = isShort ? 1.13 : 1.08;
  const cap = isShort ? 1.2 : 1.13;
  const panScale = isShort ? 1.12 : 1.08;
  const panX = isShort ? 3.2 : 2.5;
  const creep = isShort ? 0.045 : 0.025;
  const s0 = from?.scale ?? (beat.camera === "zoom-out" ? zoomMax : beat.camera === "pan-left" || beat.camera === "pan-right" ? panScale : 1.0);
  const x0 = from?.x ?? (beat.camera === "pan-left" ? panX : beat.camera === "pan-right" ? -panX : 0);
  let s1 = s0, x1 = x0 * 0.5 + drift;
  switch (beat.camera) {
    case "zoom-in": s1 = Math.min(cap, s0 + (zoomMax - 1)); break;
    case "zoom-out": s1 = 1.0; break;
    case "pan-left": s1 = Math.max(s0, panScale); x1 = -panX; break;
    case "pan-right": s1 = Math.max(s0, panScale); x1 = panX; break;
    default: s1 = s0 > 1.06 ? s0 - 0.03 : s0 + creep;  // a slow breath: creep in, and ease back out once in close
  }
  const e = smoothstep(u);
  let scale = s0 + (s1 - s0) * e;
  const x = x0 + (x1 - x0) * e;
  if (beat.camera === "punch") {
    const sp = f < hitF ? 0 : spring({ frame: f - hitF, fps, config: { damping: 14, stiffness: 320, mass: 0.5 } });
    scale += (isShort ? 0.16 : 0.06) * sp * (from ? 0.6 : 1);
  }
  scale = Math.max(scale, 1 + (2 * Math.abs(x)) / 100 + 0.004);  // a shift never shows the frame edge
  const g = from ? smoothstep(f / (0.9 * fps)) : 1;  // glide to the new speaker in under a second
  const fx = from ? from.fx + (target[0] - from.fx) * g : target[0];
  const fy = from ? from.fy + (target[1] - from.fy) * g : target[1];
  return { scale, x, fx, fy };
}

const sceneKey = (b: StoryBeat) => (b.page ? null : b.bgSet ? JSON.stringify(b.bgSet) : b.bg ?? null);

/** 2.5D: a small sideways truck on beats that would otherwise hold still or only zoom, so the planes slide past each other
 *  (alternating direction per beat; pans already move). % of the frame width. */
function driftOf(beat: StoryBeat, fmt: StoryFormat, on: boolean): number {
  if (!on || beat.page || beat.shot === "insert" || beat.shot === "quote" || beat.camera === "pan-left" || beat.camera === "pan-right") return 0;
  return (hashStr(beat.id) % 2 ? 1 : -1) * (fmt === "short" ? 0.9 : 0.7);
}

/** camIn[i]: the camera beat i inherits from beat i-1 (null when it is a new scene, shot size or a dissolve). */
function cameraChain(beats: StoryBeat[], fmt: StoryFormat, fps: number, look25 = false): (CamState | null)[] {
  const { w: W, h: H } = FRAME[fmt];
  const out: (CamState | null)[] = [];
  let prevEnd: CamState | null = null;
  let prevKey: string | null = null;
  beats.forEach((b, i) => {
    const key = sceneKey(b);
    const prev = beats[i - 1];
    const cont = !!prev && key !== null && key === prevKey && prev.shot === b.shot && b.transition === "cut" && b.shot !== "insert" && b.shot !== "quote";
    const from = cont ? prevEnd : null;
    out.push(from);
    const placed = b.page ? [] : place(b, fmt, W, H);
    const dur = Math.max(0.1, b.end - b.start), frames = Math.round(dur * fps);
    const hitF = Math.round((b.hit - b.start) * fps);
    prevEnd = look25 && !b.page && b.shot !== "insert" && b.shot !== "quote"
      ? coverClamp(rig(b, moveOf(b, !from), 1, frames, hitF, fps, fmt === "short", from, focus(b, placed, W, H), handNoise(b.id)))
      : camera(b, 1, frames, hitF, fps, fmt, from, focus(b, placed, W, H), driftOf(b, fmt, look25));
    prevKey = key;
  });
  return out;
}

/** The real camera move under the 2D one (2.5D backgrounds, beat.bgDepth): dolly in / out, truck for pans. dx, dz are
 *  shares of the distance to where the focused figure stands — that plane holds still, the rest gets parallax. */
function depthCam(beat0: StoryBeat, u: number, placed: Placed[], W: number, H: number): DepthCam {
  const p = placed.find((q) => !q.m.crowd && q.m.focused) ?? placed.find((q) => !q.m.crowd && q.m.talking)
    ?? placed.find((q) => !q.m.crowd) ?? placed[0];
  const focus: [number, number] = p ? [p.x / W, Math.min(0.98, p.floor / H)] : [0.5, 0.85];
  const e = u * u * (3 - 2 * u);
  const beat = legacy(beat0);
  switch (beat.camera) {
    case "zoom-in": return { dx: 0, dz: 0.06 * e, focus };
    case "zoom-out": return { dx: 0, dz: 0.06 * (1 - e), focus };
    case "pan-left": return { dx: -0.05 + 0.1 * e, dz: 0.01, focus };
    case "pan-right": return { dx: 0.05 - 0.1 * e, dz: 0.01, focus };
    default: return { dx: 0, dz: 0.02 * e, focus };
  }
}

// ── characters ───────────────────────────────────────────────────────────────
type Motion = { dx: number; dy: number; rot: number; sx: number; sy: number; rotY: number; blur: number; hidden: boolean };

function motion(p: Placed, beat: StoryBeat, f0: number, hitF: number, fps: number, W: number, H: number): Motion {
  const { m } = p;
  const f = Math.max(0, f0 - (p.delay ?? 0));
  const t = f / fps;
  const dt = (f - hitF) / fps;
  const h = m.sprite.h * p.k;
  const w = m.sprite.w * p.k;
  const o: Motion = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, rotY: 0, blur: 0, hidden: false };
  const poseName = (m.pose ?? "standing").toLowerCase();
  const isWalking = ["walking", "running", "sneaking", "tiptoeing"].includes(poseName);
  const isFlying = poseName === "flying";
  if (isFlying) {
    o.dy = -0.22 * H + Math.sin(t * 3.6) * 18;
    o.dx = Math.sin(t * 1.1) * 0.035 * W;
    o.rot = 4 * Math.sin(t * 2.4);
  } else if (poseName === "climbing") {
    o.dy = -0.06 * H - Math.abs(Math.sin(t * 5.2)) * 16;
  } else if (poseName === "swimming") {
    o.dy = 0.04 * H + Math.sin(t * 4.5) * 10;
    o.rot = Math.sin(t * 4.5) * 5;
  } else if (isWalking) {
    const dir = p.mirror ? -1 : 1;
    const speed = poseName === "running" ? 9.5 : 5.6;
    o.dx = dir * (Math.min(1, t / 2.2) * 0.16 * W - 0.08 * W);
    o.dy = -Math.abs(Math.sin(t * speed)) * 0.032 * h;
  }
  switch (m.action) {
    case "bounce": {
      const u = Math.abs(Math.sin(Math.PI * t * 1.4));
      o.dy = -u * 0.03 * h;
      break;
    }
    case "shake":
      o.dx = 0.006 * w * Math.sin(f * 2.3) * 8;
      o.rot = 2 * Math.sin(f * 1.7);
      break;
    case "pop-in": {
      const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
      o.sx *= s;
      o.sy *= s;
      break;
    }
    case "enter-left":
    case "enter-right": {
      const u = spring({ frame: f, fps, config: { damping: 18, stiffness: 90, mass: 0.8 } });
      const from = m.action === "enter-left" ? -(p.x + w) : W - p.x + w;
      o.dx = (1 - u) * from;
      o.dy = -Math.abs(Math.sin(f * 0.38)) * 0.035 * h * (1 - u);
      o.blur = (1 - u) * 10;

      break;
    }
    case "exit-left":
    case "exit-right": {
      if (dt > 0) {
        const u = Math.min(1, dt / 0.5);
        const to = m.action === "exit-left" ? -(p.x + w) : W - p.x + w;
        o.dx = u * u * to;
        o.blur = u * 10;
      }
      break;
    }
    case "jump": {
      const D = 0.7;
      if (dt >= 0 && dt <= D) {
        const u = dt / D;
        o.dy = -4 * u * (1 - u) * 0.45 * h;
        if (u < 0.12) (o.sy *= 0.9), (o.sx *= 1.08);
      } else if (dt > D && dt < D + 0.15) (o.sy *= 0.9), (o.sx *= 1.08);
      break;
    }
    case "fall": {
      const D = 0.35;
      if (dt < 0) o.hidden = true;
      else if (dt < D) {
        const u = dt / D;
        o.dy = -(1 - u * u) * H * 1.2;
        o.blur = (1 - u) * 10;
      } else if (dt < D + 0.15) (o.sy *= 0.85), (o.sx *= 1.1);
      break;
    }
    case "spin":
      if (dt >= 0) o.rotY = interpolate(dt, [0, 0.5], [0, 360], clamp);
      break;
  }
  return o;
}

/** Acting of a standing cut-out (2026-12-13): the whole figure leans toward the one it talks to and rocks with the
 *  words, listeners sway, everyone breathes, and the hit lands as a recoil / pop by mood. Pivot: the feet. */
function acting(p: Placed, beat: StoryBeat, t: number, face: number, h: number, i: number): { rot: number; dy: number; sx: number; sy: number } {
  const m = p.m, ph = (hashStr(`${beat.id}|${i}`) % 628) / 100;
  const s0 = beat.speech[0] - beat.start, s1 = beat.speech[1] - beat.start, hitT = beat.hit - beat.start;
  let rot = 0, dy = 0, sx = 1, sy = 1;
  // breathing
  sy *= 1 + 0.007 * Math.sin(t * 2.4 + ph);
  if (m.crowd) return { rot: 0.8 * Math.sin(t * 1.1 + ph), dy, sx, sy };
  const talk = !!m.talking ? smoothstep((t - s0) / 0.25) * (1 - smoothstep((t - s1) / 0.3)) : 0;
  if (talk > 0) {
    // lean in toward the listener, rocking a little with the phrase; a bob per "syllable group"
    rot += face * (3.2 + 1.6 * Math.sin(t * 2.2 + ph)) * talk;
    const syl = Math.abs(Math.sin(t * Math.PI * 3 + ph));
    dy -= syl * 0.014 * h * talk;
    sy *= 1 + 0.018 * syl * talk;
    sx *= 1 - 0.009 * syl * talk;
  } else {
    // listening: a slow sway, a nod now and then
    rot += 1.3 * Math.sin(t * 1.25 + ph);
    dy -= Math.max(0, Math.sin(t * 2.6 + ph)) ** 6 * 0.008 * h;
  }
  const mood = beat.mood;
  if (mood === "sad") { rot += face * 2.5; sy *= 0.985; }
  if (mood === "joy") dy -= Math.abs(Math.sin(t * 5 + ph)) * 0.02 * h;
  const dh = t - hitT;
  if (hitT > 0.05 && dh >= 0 && dh < 0.9) {
    const k = Math.exp(-dh * 4.5);
    if (mood === "shock" || mood === "dread" || (!m.talking && m.focused)) {
      // recoil: thrown back from the one it faces, a squash then a stretch
      rot -= face * 9 * k;
      const pop = Math.sin(Math.min(1, dh / 0.35) * Math.PI);
      sy *= 1 - 0.06 * k + 0.05 * pop * k;
      sx *= 1 + 0.04 * k;
    } else if (m.talking) {
      // the line's punch: a forward jab of the whole body
      rot += face * 5 * Math.sin(Math.min(1, dh / 0.3) * Math.PI) * k;
      sy *= 1 + 0.03 * k;
    } else if (mood === "joy" || mood === "warm") {
      dy -= Math.sin(Math.min(1, dh / 0.4) * Math.PI) * 0.06 * h * k;
    }
  }
  return { rot, dy, sx, sy };
}

/** Slot → x (px) for this beat's shot (the same grid the cast is placed on). */
export type Perch = { x: number; y: number; z: number } | null;
/** how a line feels to the people standing around in it: a fire or a shock alarms them, a laugh makes them laugh, a
 *  beating or anger makes them tense; else calm chatter */
/** fires meant to burn (cooking, warming): a lit campfire is no alarm — two boys roasting potatoes are happy */
const TAME_FIRE = new Set(["campfire", "stove", "brazier", "clay-stove", "kitchen-stove", "oil-lamp", "candle", "torch", "incense"]);
function stirOf(beat: StoryBeat): Stir {
  const cast = beat.cast ?? [];
  if ((beat.props ?? []).some((q) => !!q.burning && !TAME_FIRE.has(q.kind)) || ["shock", "dread", "tense", "scared", "fear", "panic"].includes(String(beat.mood))) return "alarm";
  if (cast.some((c) => ["hit", "chase", "pull", "scold", "fight", "attack"].includes(String(c.act ?? "")) || ["angry", "crying", "shouting"].includes(String(c.pose ?? "")))) return "tense";
  if (beat.mood === "joy" || cast.some((c) => ["laughing", "grinning"].includes(String(c.pose ?? "")))) return "fun";
  return "calm";
}
const LIE_POSES = new Set(["lying", "sleeping", "dead", "unconscious", "lying-face-down"]);
/** where a lying / seated figure rests: on a seat-type prop of the beat (bed, chõng, bench, chair…), else null (the floor) */
function perchOf(beat: StoryBeat, placed: { x: number; m: StoryCast }[], toX: (x: number) => number, sx: (slot: string) => number): Perch[] {
  // a bed / bench someone lies or sits on is drawn as a flat card on the plane z = 0 (its front over the cast, frontIn);
  // an empty one stands in the 3D set at z −0.7. The figure rests where the piece is really drawn, or an oblique lens
  // shows it floating off the bed (long 0:36 / 0:45, 2026-12-15)
  const card = frontIn(beat as never);
  const seats = (beat.props ?? []).map((pr) => ({ pr, g: PROP_GEO[pr.kind] })).filter(({ g }) => g && (g.seat ?? 0) > 0 && (g.seat ?? 0) <= 260 && !g.front && !g.cover)
    .map(({ pr, g }) => ({ x: toX(sx(pr.at)), w: g!.w * UNIT, y: g!.seat! * UNIT, lie: 0, sit: 0, card: card(pr.kind) }));
  const out: Perch[] = placed.map(() => null);
  const poseOf = (p: { m: StoryCast }) => String((p.m.sitAs && !LIE_POSES.has(String(p.m.pose ?? "").toLowerCase()) ? p.m.sitAs : p.m.pose) ?? "").toLowerCase();
  // the ones lying first (they need the length of the bed), then whoever sits: at its far end, behind them, never on top
  const order = placed.map((p, i) => i).filter((i) => !placed[i]!.m.crowd).sort((a, c) => +LIE_POSES.has(poseOf(placed[c]!)) - +LIE_POSES.has(poseOf(placed[a]!)));
  for (const i of order) {
    const p = placed[i]!, pose = poseOf(p), lie = LIE_POSES.has(pose);
    if (!(lie || pose === "sitting")) continue;
    const x0 = toX(p.x), long = (q: { w: number }) => q.w >= 1.4;
    // lying: the real bed first (the highest, then the biggest: a mosquito-net bed before the mat on the floor), two side by
    // side on it; sitting: the nearest seat with room (a bed: one at its foot while someone lies there, two when empty)
    const fit = seats.filter((q) => lie ? long(q) && q.lie < 2 && q.sit === 0 : q.sit < (long(q) ? (q.lie ? 1 : 2) : 1) && q.lie < 2)
      .sort((a, c) => lie ? (c.y >= 0.3 ? 1 : 0) - (a.y >= 0.3 ? 1 : 0) || c.w - a.w : Math.abs(a.x - x0) - Math.abs(c.x - x0))[0];
    if (!fit) continue;
    if (lie) out[i] = { x: fit.x + (fit.lie === 0 ? -0.08 : 0.06) * fit.w, y: fit.y + (fit.card && fit.lie ? 0.1 : 0), z: fit.card ? (fit.lie === 0 ? -0.04 : -0.24) : fit.lie === 0 ? -0.62 : -0.84 };
    else out[i] = { x: fit.x + (fit.lie ? 0.36 : long(fit) ? (fit.sit === 0 ? -0.22 : 0.22) : 0) * fit.w, y: fit.y, z: fit.card ? (fit.lie ? -0.32 : -0.06) : fit.lie ? -1.05 : -0.7 };
    if (lie) fit.lie++; else fit.sit++;
  }
  return out;
}
// `back`: a story piece in the row behind the cast (a scene's 4th prop on, plainscript 2026-12-16) — fills the yard
const pzOf = (pr: StoryProp) => (pr.back ? -3.6 : -0.7);
const slotXOf = (beat: StoryBeat, W: number) => (slot: string) => ((beat.shot === "closeup" ? CLOSE_X : SLOT_X) as Record<string, number>)[slot]! * W;

/** The look shared by everything in the frame (see FinishOverlay for the grain). */
const GRADE = "saturate(0.9) sepia(0.06) contrast(0.98)";
const GRADE_TOY = "saturate(1.28) contrast(1.07) brightness(1.02)";
const seedOf = (s: string) => [...s].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 997, 7);

/** Set pieces (bed, chair, mast…) standing in the scene; "front" draws the parts that go in front of the cast (table tops). */
const ScenePropsLayer: React.FC<{ beat: StoryBeat; fmt: StoryFormat; W: number; H: number; t: number; part: "back" | "front"; only?: (kind: string) => boolean }> = ({ beat, fmt, W, H, t, part, only }) => {
  if (!beat.props?.length || beat.page || beat.shot === "insert" || beat.shot === "quote") return null;
  const g = shotGeometry(beat.shot, fmt, H);
  const k = g.target / (760 * FILL);
  const sx = slotXOf(beat, W);
  const night = !!beat.bgSet?.night || (!beat.bgSet && beat.mood === "night");
  return (
    <NightCtx.Provider value={night}>
      {beat.props.filter((pr) => !pr.back && (!only || only(pr.kind))).map((pr) => {
        const geo = PROP_GEO[pr.kind] ?? { w: 300, h: 300 };
        const pad = 60;
        const vbW = geo.w + 2 * pad, vbH = Math.max(geo.h, pr.kind === "rope" ? 3000 : geo.h) + pad;
        return (
          <svg key={`${pr.id}-${part}`} viewBox={`${-vbW / 2} ${-vbH + pad / 2} ${vbW} ${vbH}`} width={vbW * k} height={vbH * k}
            style={{ position: "absolute", left: sx(pr.at) - (vbW * k) / 2, top: g.floor - (vbH - pad / 2) * k, overflow: "visible", zIndex: part === "front" ? 4 : 1,
              // muted to sit inside the painted background (and dimmed at night) instead of popping out of it
              filter: night ? "saturate(0.78) brightness(0.72)" : "saturate(0.84) brightness(0.97)" }}>
            <defs>
              {/* hand-drawn line + cel shading (puppet/sets/kit.tsx InkFilter) */}
              <InkFilter id={`wob-${pr.id}-${part}`} seed={seedOf(pr.id)} />
            </defs>
            {part === "back" && grounded(pr.kind) && <ellipse cx={0} cy={-4} rx={geo.w * 0.46} ry={Math.max(14, geo.w * 0.05)} fill="rgba(40,25,10,0.16)" />}
            <g filter={`url(#wob-${pr.id}-${part})`}><SceneProp kind={pr.kind} t={t} part={part} v={hashStr(`${beat.bgSet?.seed ?? beat.bg ?? ""}|${pr.id}`)} night={night} /></g>
          </svg>
        );
      })}
    </NightCtx.Provider>
  );
};

const Cast: React.FC<{ beat: StoryBeat; placed: Placed[]; f: number; hitF: number; fps: number; W: number; H: number }> = ({
  beat, placed, f, hitF, fps, W, H,
}) => {
  const L = beat.page ? null : layoutOf(beat, fmtOf(H, W), W, H);
  const st = beat.page || !L ? null : stage({ beat, placed, t: f / fps, hitT: hitF > 0 ? hitF / fps : 0,
    s0: Math.max(0, beat.speech[0] - beat.start), s1: Math.max(0.5, beat.speech[1] - beat.start), slotX: (s) => L.spot(s).x, deep: isDeep, W, H });
  const mountIdx = placed.findIndex((pl) => (pl.m.pose ?? "").toLowerCase() === "flying" && !!(pl.m.kit as { animal?: string } | undefined)?.animal);
  const mountO = mountIdx >= 0 ? motion(placed[mountIdx]!, beat, f, hitF, fps, W, H) : null;
  const mountH = mountIdx >= 0 ? placed[mountIdx]!.m.sprite.h * placed[mountIdx]!.k : 0;
  const night = !beat.page && (!!beat.bgSet?.night || (!beat.bgSet && beat.mood === "night"));
  const light = React.useContext(LightCtx);

  return (
    <>
      {placed.map((p, i) => {
        const isRider = mountIdx >= 0 && i !== mountIdx && !(p.m.kit as { host?: boolean } | undefined)?.host
          && (beat.weather === "sky" || beat.weather === "storm" || (p.m.pose ?? "").toLowerCase() === "riding");
        const o = motion(p, beat, f, hitF, fps, W, H);
        if (o.hidden) return null;
        const so = st?.[i];
        if (so) {
          o.dx += so.dx; o.dy += so.dy; o.rot += so.rot; o.sx *= so.sx; o.sy *= so.sy;
          // acting only on a figure standing on its own feet: not walking, seated, lying, carried, or in an action
          const moving = so.prog > 0 && so.prog < 1;
          const standing = !moving && !so.fold && Math.abs(so.rot) < 0.5 && !p.m.action && !so.bound && !so.quad && so.water === null
            && !["flying", "climbing", "swimming", "riding", "lying", "sleeping", "sitting", "kneeling"].includes((p.m.pose ?? "standing").toLowerCase());
          if (standing && !beat.page) {
            const ac = acting(p, beat, Math.max(0, f - (p.delay ?? 0)) / fps, so.face ?? 0, p.m.sprite.h * p.k, i);
            o.rot += ac.rot; o.dy += ac.dy; o.sx *= ac.sx; o.sy *= ac.sy;
          }
        }
        const useAfter = p.m.after && f >= hitF && hitF > 0;
        const img: Sprite = useAfter ? p.m.after! : p.m.sprite;
        const pop = isRider ? 0.72 : 1;
        // walking in depth: the floor line rises / falls, the figure shrinks / grows, it keeps to the path, fades at a door
        let floor = p.floor, sc = 1, alpha = 1, xNow = p.x + o.dx, zUp = 0;
        if (p.walk && so) {
          const u = so.prog, wk = p.walk;
          floor = p.floor + (wk.to.floor - p.floor) * u;
          sc = 1 + (wk.rel - 1) * u;
          if (wk.path) {
            const inward = Math.max(0, Math.min(1, ((wk.front - floor) / Math.max(1, wk.front - wk.far) - 0.12) / 0.3));
            xNow += (wk.path(floor) - xNow) * inward;
          }
          if (wk.fadeOut) alpha *= 1 - Math.max(0, Math.min(1, (u - 0.8) / 0.18));
          if (wk.fadeIn) alpha *= Math.max(0, Math.min(1, u / 0.12));
          if (u > 0.5) zUp = wk.to.floor > p.floor ? 1 : -1;  // passes in front of / behind the others on the way
        }
        if (alpha <= 0.01) return null;
        const w = img.w * p.k * sc;
        const h = img.h * p.k * sc;
        const flip = so && so.face !== null ? so.face !== FACE : (p.m.action === "enter-right" || p.m.action === "exit-left") !== !!p.mirror;
        const isAirborne = (p.m.pose ?? "").toLowerCase() === "flying";
        const shadow = beat.shot !== "insert" && !isRider;
        const t = Math.max(0, f - (p.delay ?? 0)) / fps;
        const left = isRider && mountO ? placed[mountIdx]!.x + mountO.dx - w * 0.62 : xNow - w / 2;
        const top = isRider && mountO ? placed[mountIdx]!.floor + mountO.dy - mountH * 0.68 - h * 0.72 : floor - h + o.dy * sc;
        const rot = isRider && mountO ? mountO.rot * 0.8 + Math.sin(t * 5) * 3 : o.rot;

        return (
          <React.Fragment key={i}>
            {so?.rope && (
              <svg style={{ position: "absolute", left: 0, top: 0, width: W, height: H, overflow: "visible", zIndex: 1, pointerEvents: "none" }}>
                <line x1={so.rope.x} y1={so.rope.y} x2={left + w / 2} y2={top + h * 0.26} stroke="#141212" strokeWidth={Math.max(6, w * 0.035)} strokeLinecap="round" />
                <line x1={so.rope.x} y1={so.rope.y} x2={left + w / 2} y2={top + h * 0.26} stroke="#C79A5A" strokeWidth={Math.max(3, w * 0.018)} strokeLinecap="round" />
              </svg>
            )}
            {so?.fly && (
              <svg style={{ position: "absolute", left: so.fly.x - w * 0.25, top: so.fly.y - w * 0.25, width: w * 0.5, height: w * 0.5, overflow: "visible", zIndex: 5 }}
                viewBox="-200 -200 400 400">
                <g transform={`rotate(${so.fly.rot})`}><HeldItem kind={so.fly.item} /></g>
              </svg>
            )}
            {so?.water !== null && so?.water !== undefined && (
              <svg style={{ position: "absolute", left: left - w * 0.4, top: so.water, width: w * 1.8, height: w * 0.5, zIndex: 4, overflow: "visible" }} viewBox="0 0 180 50" preserveAspectRatio="none">
                <path d={`M 0 ${10 + 4 * Math.sin(f / 6)} Q 22 0 45 10 T 90 10 T 135 10 T 180 10 L 180 50 L 0 50 Z`} fill="rgba(90,160,210,0.75)" stroke="#141212" strokeWidth={2} />
              </svg>
            )}
            {shadow && !so?.rope && light.on && !!p.m.kit && !isAirborne && (
              // 2.5D cast shadow: the puppet's own silhouette laid on the ground, falling away from the light
              <div style={{ position: "absolute", left: xNow - w / 2, top: floor - h, width: w, height: h, zIndex: 1, opacity: alpha * (night ? 0.16 : light.indoor ? 0.2 : 0.26) * (1 - 0.7 * (light.soft ?? 0)),
                transformOrigin: "50% 100%", transform: `skewX(${light.side * (light.indoor ? 52 : 60)}deg) scale(${flip ? -1 : 1}, ${(light.len ?? (light.indoor ? 0.24 : 0.3)).toFixed(3)})`,
                filter: `brightness(0) blur(${(Math.max(1.5, w / 160) * (1 + 3 * (light.soft ?? 0))).toFixed(1)}px)`, pointerEvents: "none" }}>
                <KitFigure kit={p.m.kit as Spec | "narrator"} pose={so?.pose ?? p.m.pose ?? "standing"} poseAfter={so?.pose ? undefined : p.m.poseAfter} afterHit={hitF > 0 && f >= hitF}
                  arms={p.m.crowd ? undefined : so?.arms} handsOver={p.m.crowd ? undefined : so?.hands} quad={so?.quad} fold={so?.fold}
                  t={t} variant={p.vi} seed={`${beat.id}|${p.m.who}`} kitStyle={p.m.kitStyle} speaking={false} flat />
              </div>
            )}
            {shadow && !so?.rope && (
              <div
                style={{
                  position: "absolute", left: xNow - w * (isAirborne ? 0.24 : 0.38), top: floor - w * 0.05,
                  width: w * (isAirborne ? 0.48 : light.on ? 0.62 : 0.76), height: w * (light.on ? 0.1 : 0.12), opacity: alpha,
                  marginLeft: light.on && !isAirborne ? w * 0.07 : 0,
                  borderRadius: "50%", background: isAirborne ? "rgba(0,0,0,0.1)" : light.on ? "rgba(20,14,30,0.3)" : "rgba(0,0,0,0.22)", filter: light.on ? "blur(3px)" : "blur(5px)",
                }}
              />
            )}
            <div
              style={{
                position: "absolute",
                left,
                top,
                width: w,
                height: h,
                zIndex: isRider ? 1 : (so?.z ?? 2) + zUp,
                opacity: alpha,
                transformOrigin: so?.origin ?? "50% 100%",
                transform: `perspective(1400px) rotateY(${o.rotY}deg) rotate(${rot}deg) scale(${o.sx * pop * (flip ? -1 : 1)}, ${o.sy * pop})`,
                filter: `drop-shadow(0 2px 2px rgba(0,0,0,0.12))${night ? " brightness(0.78) saturate(0.86)" : ""}${p.dim ? ` brightness(${1 - p.dim}) saturate(${1 - p.dim})` : ""}${o.blur > 0.5 ? ` blur(${o.blur.toFixed(1)}px)` : ""}`,
              }}
            >
              {so?.bound && (
                <svg viewBox="-260 -160 520 760" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", zIndex: 3 }}>
                  {[380, 440, 500].map((y) => <g key={y}><path d={`M -120 ${y} Q 0 ${y + 18} 120 ${y}`} fill="none" stroke="#141212" strokeWidth={16} /><path d={`M -120 ${y} Q 0 ${y + 18} 120 ${y}`} fill="none" stroke="#C79A5A" strokeWidth={8} /></g>)}
                </svg>
              )}
              {p.m.kit ? (
                // a mirrored puppet is lit from the other side of its own drawing
                <LightCtx.Provider value={flip && light.on ? { ...light, side: light.side === 1 ? -1 : 1 } : light}>
                <KitFigure kit={p.m.kit as Spec | "narrator"} pose={so?.pose ?? p.m.pose ?? "standing"} poseAfter={so?.pose ? undefined : p.m.poseAfter} afterHit={hitF > 0 && f >= hitF}
                  arms={p.m.crowd ? undefined : so?.arms} handsOver={p.m.crowd ? undefined : so?.hands}
                  item={p.m.crowd ? undefined : so?.item} itemSide={so?.itemSide} quad={so?.quad} fold={so?.fold}
                  t={t} variant={p.vi} seed={`${beat.id}|${p.m.who}`} kitStyle={p.m.kitStyle}
                  speaking={p.m.talking && beat.start + f / fps >= beat.speech[0] && beat.start + f / fps <= beat.speech[1]} />
                </LightCtx.Provider>
              ) : (
                <Img src={staticFile(img.src)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />
              )}
            </div>
            {p.m.nameTag && !p.m.crowd && alpha > 0.5 && <NameTag text={p.m.nameTag} x={xNow} y={top + h * 0.34} scale={Math.max(0.7, Math.min(1.3, H / 1080))} />}
          </React.Fragment>
        );
      })}
    </>
  );
};

const Insert: React.FC<{ obj: Sprite; f: number; fps: number; fmt: StoryFormat; W: number; H: number }> = ({ obj, f, fps, fmt, W, H }) => {
  const target = (fmt === "long" ? 0.5 : 0.32) * H;
  const k = target / Math.max(obj.canvasW, obj.canvasH);
  const w = obj.w * k;
  const h = obj.h * k;
  const t = f / fps;
  const pop = spring({ frame: f, fps, config: { damping: 11, stiffness: 200, mass: 0.6 } });
  return (
    <Img
      src={staticFile(obj.src)}
      style={{
        position: "absolute",
        left: W / 2 - w / 2,
        top: H * 0.48 - h / 2 + 10 * Math.sin(t * 2),
        width: w,
        height: h,
        transform: `scale(${0.85 + 0.15 * pop}) rotate(${2 * Math.sin(t * 1.3)}deg)`,
        filter: "drop-shadow(0 14px 18px rgba(0,0,0,0.3))",
      }}
    />
  );
};

/** An original line from the text, typed onto old paper as it is read (literature channels live on these). */
const Quote: React.FC<{ beat: StoryBeat; f: number; fps: number; fmt: StoryFormat; W: number }> = ({ beat, f, fps, fmt, W }) => {
  const text = beat.text || "";
  const speak = Math.max(0.3, beat.speech[1] - beat.speech[0]);
  const t = beat.start + f / fps;
  const shown = Math.round(text.length * interpolate(t, [beat.speech[0], beat.speech[0] + speak * 0.92], [0, 1], clamp));
  const size = Math.max(fmt === "long" ? 44 : 54, Math.min(fmt === "long" ? 68 : 76, (W * 1.35) / Math.sqrt(Math.max(1, text.length)) / 2.2));
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", padding: fmt === "long" ? "0 220px" : "0 90px" }}>
      <div style={{ fontFamily: quoteFont, fontStyle: "italic", fontSize: size, lineHeight: 1.45, color: "#3B2814", textAlign: "center", position: "relative" }}>
        <span style={{ position: "absolute", left: -size * 0.9, top: -size * 0.55, fontSize: size * 2.4, color: "rgba(59,40,20,0.25)" }}>“</span>
        <span>{text.slice(0, shown)}</span>
        <span style={{ opacity: 0 }}>{text.slice(shown)}</span>
      </div>
    </AbsoluteFill>
  );
};

// ── narrator page ────────────────────────────────────────────────────────────
/** Helper: renders the last story scene cleanly inside a monitor/frame/pinboard window. */
const SceneWindow: React.FC<{ beat: StoryBeat; scene: StoryBeat | null; fmt: StoryFormat; fps: number; W: number; H: number; winW: number }> = ({
  beat, scene, fmt, fps, W, H, winW,
}) => (
  <>
    {beat.photoSet ? (
      <div style={{ position: "absolute", inset: 0, transform: `scale(${winW / W})`, transformOrigin: "0 0", width: W, height: H }}>
        <VectorBg set={{ ...beat.photoSet, fg: false }} W={W} H={H} t={0} />
      </div>
    ) : beat.photo ? (
      <Img src={staticFile(beat.photo)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
    ) : (
      <MoodBg mood="warm" t={0} />
    )}
    {scene && (
      <div style={{ position: "absolute", inset: 0, transform: `scale(${winW / W})`, transformOrigin: "0 0", width: W, height: H }}>
        <Cast beat={scene} placed={place(scene, fmt, W, H)} f={0} hitF={-1} fps={fps} W={W} H={H} />
      </div>
    )}
  </>
);

/** Narrator studio page: 10 distinct studio layouts matching reference style. */
const PagePaper: React.FC<{ beat: StoryBeat; f: number; fps: number; fmt: StoryFormat; W: number; H: number }> = ({ beat, f, fps, fmt, W, H }) => {
  const long = fmt === "long";
  const layout = pageLayout(beat);
  const head = spring({ frame: f - 4, fps, config: { damping: 14, stiffness: 160, mass: 0.6 } });
  const scene: StoryBeat | null = beat.photoScene && beat.photoScene.cast.length > 0
    ? { ...beat, shot: beat.photoScene.shot, cast: beat.photoScene.cast.map((c) => ({ ...c, talking: false, action: "idle" })), page: false }
    : null;

  if (layout === "shelf") {
    // a whole wall of bookshelves in soft muted colours, thin grey outlines (the reference frame)
    const rows = long ? 3 : 5, rowH = H / rows;
    const pal = ["#8E9AB8", "#9AA6C4", "#C8A0B8", "#B88480", "#E0CFA0", "#A9B4CC", "#D4B0C4", "#8F97B0"];
    const books = (row: number) => {
      const out: React.ReactNode[] = [];
      let x = 18 + ((row * 53) % 40);
      let i = 0;
      while (x < W - 30) {
        const r = Math.abs(Math.sin((row + 1) * 12.9898 + i * 78.233) * 43758.5453) % 1;
        const w = 56 + r * 46, h = rowH * (0.6 + 0.3 * ((r * 7) % 1));
        const lean = r > 0.93 && i % 5 === 0;
        const y = (row + 1) * rowH - 22 - h;
        if (r < 0.05) { x += 50; i++; continue; }  // a gap on the shelf
        out.push(<g key={i} transform={lean ? `rotate(${-8} ${x} ${(row + 1) * rowH - 22})` : undefined}>
          <path d={`M ${x} ${y + w * 0.3} Q ${x} ${y} ${x + w * 0.5} ${y} Q ${x + w} ${y} ${x + w} ${y + w * 0.3} L ${x + w} ${(row + 1) * rowH - 22} L ${x} ${(row + 1) * rowH - 22} Z`}
            fill={pal[Math.floor(r * 997) % pal.length]} stroke="#6E6A72" strokeWidth={4} />
          {r > 0.6 && <path d={`M ${x + 8} ${y + 26} L ${x + w - 8} ${y + 26}`} stroke="#FFFFFF" strokeOpacity={0.35} strokeWidth={4} />}
        </g>);
        x += w + 2;
        i++;
      }
      return out;
    };
    return (
      <>
        <AbsoluteFill style={{ background: "#A39083" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {Array.from({ length: rows }, (_, row) => <g key={row}>{books(row)}
            <rect x={-10} y={(row + 1) * rowH - 24} width={W + 20} height={30} fill="#D4B49C" stroke="#8E7A6A" strokeWidth={3} />
            <rect x={-10} y={(row + 1) * rowH + 6} width={W + 20} height={10} fill="#000" opacity={0.08} /></g>)}
          <rect x={0} y={0} width={26} height={H} fill="#C9A88E" stroke="#8E7A6A" strokeWidth={3} /><rect x={W - 26} y={0} width={26} height={H} fill="#C9A88E" stroke="#8E7A6A" strokeWidth={3} />
        </svg>
        {beat.headline && (
          <div style={{ position: "absolute", left: long ? 0.06 * W : 0.08 * W, top: long ? 0.1 * H : 0.08 * H, maxWidth: long ? 0.3 * W : 0.84 * W, transform: "rotate(-3deg)",
            background: "#FBF6E8", border: "5px solid #141212", borderRadius: 10, padding: "18px 26px", boxShadow: "0 8px 0 rgba(0,0,0,0.18)" }}>
            <span style={{ fontFamily: fonts.title, fontWeight: 900, fontSize: long ? 84 : 64, color: "#141212", lineHeight: 1.1 }}>{beat.headline}</span>
          </div>
        )}
      </>
    );
  }

  if (layout === "desk") {
    const monW = long ? 0.48 * W : 0.86 * W;
    const monH = monW * 0.58;
    const monX = long ? 0.10 * W : 0.07 * W;
    const monY = long ? 0.14 * H : 0.10 * H;
    return (
      <>
        <AbsoluteFill style={{ background: "#E2D7E5" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <rect x={monX - 60} y={monY + monH + 88} width={monW + 180} height={H - (monY + monH + 88)} fill="#A46657" stroke="#141212" strokeWidth={5} />
          <rect x={monX - 80} y={monY + monH + 72} width={monW + 220} height={24} rx={4} fill="#BD7968" stroke="#141212" strokeWidth={5} />
          <polygon points={`${monX + monW * 0.25},${monY + monH + 68} ${monX + monW * 0.68},${monY + monH + 68} ${monX + monW * 0.71},${monY + monH + 78} ${monX + monW * 0.22},${monY + monH + 78}`} fill="#F4F5F7" stroke="#141212" strokeWidth={3.5} />
          <ellipse cx={monX + monW * 0.79} cy={monY + monH + 72} rx={26} ry={9} fill="#F4F5F7" stroke="#141212" strokeWidth={3.5} />
          <polygon points={`${monX + monW * 0.42},${monY + monH + 68} ${monX + monW * 0.58},${monY + monH + 68} ${monX + monW * 0.54},${monY + monH} ${monX + monW * 0.46},${monY + monH}`} fill="#CBD2DA" stroke="#141212" strokeWidth={4.5} />
          <rect x={monX - 16} y={monY - 16} width={monW + 32} height={monH + 64} rx={18} fill="#E4E9F0" stroke="#141212" strokeWidth={5} />
          <rect x={monX - 6} y={monY - 6} width={monW + 12} height={monH + 12} rx={6} fill="#141212" />
        </svg>
        <div style={{ position: "absolute", left: monX, top: monY, width: monW, height: monH, overflow: "hidden", borderRadius: 4 }}>
          <SceneWindow beat={beat} scene={scene} fmt={fmt} fps={fps} W={W} H={H} winW={monW} />
          {beat.headline && (
            <div style={{ position: "absolute", left: 20, right: 20, top: 18, textAlign: "center" }}>
              <span style={{ fontFamily: fonts.title, fontWeight: 900, fontSize: long ? 44 : 40, color: "#FFE14D",
                WebkitTextStroke: "2px #141212", textShadow: "0 4px 0 #141212" }}>{beat.headline}</span>
            </div>
          )}
        </div>
      </>
    );
  }

  if (layout === "library") {
    const bookColors = ["#8E4A3E", "#4A6B82", "#C9A14A", "#5A7D5C", "#7A5B7A", "#B56A45"];
    return (
      <>
        <AbsoluteFill style={{ background: "#D8C5AD" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          {[0.12, 0.40, 0.68].map((yf, si) => (
            <g key={si}>
              <rect x={0} y={yf * H} width={W} height={22} fill="#8C6245" stroke="#141212" strokeWidth={4} />
              {Array.from({ length: 24 }, (_, bi) => {
                const bx = (bi * 84 + si * 23) % (W - 60);
                const bh = 130 + ((bi * 37 + si * 19) % 70);
                const bw = 44 + ((bi * 13) % 24);
                return <rect key={bi} x={bx} y={yf * H - bh} width={bw} height={bh} rx={4} fill={bookColors[(bi + si) % bookColors.length]} stroke="#141212" strokeWidth={3.5} opacity={0.85} />;
              })}
            </g>
          ))}
          {/* Foreground desk + book stacks */}
          <rect x={0} y={0.82 * H} width={W} height={0.18 * H} fill="#D9A87E" stroke="#141212" strokeWidth={5} />
          <rect x={40} y={0.74 * H} width={210} height={44} rx={4} fill="#5C3A2E" stroke="#141212" strokeWidth={4} />
          <rect x={55} y={0.69 * H} width={190} height={42} rx={4} fill="#3F5B73" stroke="#141212" strokeWidth={4} />
          <rect x={W - 260} y={0.74 * H} width={220} height={44} rx={4} fill="#3E5C49" stroke="#141212" strokeWidth={4} />
          <rect x={W - 245} y={0.69 * H} width={195} height={42} rx={4} fill="#A64B3E" stroke="#141212" strokeWidth={4} />
        </svg>
        {beat.headline && (
          <div style={{ position: "absolute", left: 60, right: 60, top: 36, textAlign: "center", opacity: head }}>
            <span style={{ background: "#FAF0DC", border: "4px solid #141212", borderRadius: 12, padding: "8px 26px",
              fontFamily: fonts.title, fontWeight: 900, fontSize: long ? 42 : 40, color: "#141212" }}>{beat.headline}</span>
          </div>
        )}
      </>
    );
  }

  if (layout === "news") {
    const winW = long ? 0.46 * W : 0.84 * W;
    const winH = winW * 0.56;
    const winX = long ? 0.08 * W : 0.08 * W;
    const winY = long ? 0.16 * H : 0.12 * H;
    return (
      <>
        <AbsoluteFill style={{ background: "#23364D" }} />
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 74, background: "#B8322E", borderBottom: "5px solid #141212",
          display: "flex", alignItems: "center", paddingLeft: 48, fontFamily: fonts.title, fontWeight: 900, fontSize: 34, color: "#FFFFFF", letterSpacing: 2 }}>
          TIN TỨC CỔ TÍCH • {beat.headline || "PHÂN TÍCH"}
        </div>
        <div style={{ position: "absolute", left: winX, top: winY, width: winW, height: winH, border: "6px solid #E8EEF5", borderRadius: 10, overflow: "hidden", boxShadow: "0 12px 24px rgba(0,0,0,0.4)" }}>
          <SceneWindow beat={beat} scene={scene} fmt={fmt} fps={fps} W={W} H={H} winW={winW} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 0.16 * H, background: "#3B526B", borderTop: "5px solid #141212" }} />
      </>
    );
  }

  if (layout === "corkboard") {
    const winW = long ? 0.44 * W : 0.80 * W;
    const winH = winW * 0.56;
    const winX = long ? 0.09 * W : 0.10 * W;
    const winY = long ? 0.22 * H : 0.14 * H;
    return (
      <>
        <AbsoluteFill style={{ background: "#C79663" }} />
        <div style={{ position: "absolute", inset: 24, border: "16px solid #6E472B", borderRadius: 10 }} />
        <div style={{ position: "absolute", left: winX, top: winY, width: winW, height: winH, transform: "rotate(-2deg)",
          background: "#FFFFFF", padding: 14, border: "4px solid #141212", boxShadow: "0 12px 20px rgba(0,0,0,0.25)" }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
            <SceneWindow beat={beat} scene={scene} fmt={fmt} fps={fps} W={W} H={H} winW={winW} />
          </div>
          <div style={{ position: "absolute", top: -12, left: "48%", width: 24, height: 24, borderRadius: "50%", background: "#D93829", border: "3px solid #141212" }} />
        </div>
        {beat.headline && (
          <div style={{ position: "absolute", left: winX + 20, top: winY + winH + 28, background: "#FFF199", border: "4px solid #141212",
            padding: "10px 24px", transform: "rotate(1.5deg)", fontFamily: fonts.hand, fontSize: long ? 44 : 42, color: "#141212" }}>
            {beat.headline}
          </div>
        )}
      </>
    );
  }

  if (layout === "podium") {
    const winW = long ? 0.50 * W : 0.84 * W;
    const winH = winW * 0.56;
    const winX = long ? 0.07 * W : 0.08 * W;
    const winY = long ? 0.14 * H : 0.10 * H;
    return (
      <>
        <AbsoluteFill style={{ background: "radial-gradient(circle at 65% 45%, #3B4254 0%, #1C202B 100%)" }} />
        <div style={{ position: "absolute", left: winX, top: winY, width: winW, height: winH, border: "8px solid #D4D8E0", borderRadius: 8, overflow: "hidden", boxShadow: "0 0 40px rgba(255,255,255,0.12)" }}>
          <SceneWindow beat={beat} scene={scene} fmt={fmt} fps={fps} W={W} H={H} winW={winW} />
        </div>
        {beat.headline && (
          <div style={{ position: "absolute", left: winX, width: winW, top: winY + winH + 24, textAlign: "center" }}>
            <span style={{ fontFamily: fonts.title, fontWeight: 900, fontSize: long ? 42 : 40, color: "#FFE14D" }}>{beat.headline}</span>
          </div>
        )}
      </>
    );
  }

  if (layout === "scroll") {
    const winW = long ? 0.42 * W : 0.80 * W;
    const winH = winW * 0.56;
    const winX = long ? 0.10 * W : 0.10 * W;
    const winY = long ? 0.22 * H : 0.14 * H;
    return (
      <>
        <AbsoluteFill style={{ background: "#EBDCC5" }} />
        <div style={{ position: "absolute", left: winX - 24, top: winY - 30, width: winW + 48, height: winH + 60,
          background: "#FAF0DC", border: "5px solid #4A3222", borderRadius: 6, boxShadow: "0 14px 26px rgba(0,0,0,0.22)" }} />
        <div style={{ position: "absolute", left: winX - 42, top: winY - 40, width: winW + 84, height: 20, borderRadius: 10, background: "#7A4B2E", border: "4px solid #141212" }} />
        <div style={{ position: "absolute", left: winX - 42, top: winY + winH + 20, width: winW + 84, height: 20, borderRadius: 10, background: "#7A4B2E", border: "4px solid #141212" }} />
        <div style={{ position: "absolute", left: winX, top: winY, width: winW, height: winH, overflow: "hidden", border: "3px solid #4A3222" }}>
          <SceneWindow beat={beat} scene={scene} fmt={fmt} fps={fps} W={W} H={H} winW={winW} />
        </div>
        {beat.headline && (
          <div style={{ position: "absolute", left: winX, width: winW, top: winY - 96, textAlign: "center", fontFamily: fonts.hand, fontSize: long ? 50 : 46, color: "#5C2A1A" }}>
            {beat.headline}
          </div>
        )}
      </>
    );
  }

  if (layout === "laptop") {
    const winW = long ? 0.44 * W : 0.80 * W;
    const winH = winW * 0.58;
    const winX = long ? 0.10 * W : 0.10 * W;
    const winY = long ? 0.18 * H : 0.12 * H;
    return (
      <>
        <AbsoluteFill style={{ background: "#DCE8E4" }} />
        <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
          <rect x={0} y={winY + winH + 34} width={W} height={H - (winY + winH + 34)} fill="#C28D63" stroke="#141212" strokeWidth={5} />
          <rect x={winX - 18} y={winY - 18} width={winW + 36} height={winH + 36} rx={16} fill="#343A46" stroke="#141212" strokeWidth={5} />
          <polygon points={`${winX - 46},${winY + winH + 38} ${winX + winW + 46},${winY + winH + 38} ${winX + winW + 18},${winY + winH + 18} ${winX - 18},${winY + winH + 18}`} fill="#D3D8E0" stroke="#141212" strokeWidth={4.5} />
          {/* Coffee mug */}
          <rect x={winX + winW + 65} y={winY + winH - 18} width={52} height={52} rx={8} fill="#FFFFFF" stroke="#141212" strokeWidth={4} />
        </svg>
        <div style={{ position: "absolute", left: winX, top: winY, width: winW, height: winH, overflow: "hidden", borderRadius: 4 }}>
          <SceneWindow beat={beat} scene={scene} fmt={fmt} fps={fps} W={W} H={H} winW={winW} />
        </div>
      </>
    );
  }

  if (layout === "board") {
    const picW = long ? 0.44 * W : 0.80 * W;
    const picH = picW * 0.56;
    const picX = long ? 0.09 * W : 0.10 * W;
    const picY = long ? 0.22 * H : 0.14 * H;
    return (
      <>
        <AbsoluteFill style={{ background: "#2A4438" }} />
        <div style={{ position: "absolute", inset: 26, border: "14px solid #7A5236", borderRadius: 12, boxShadow: "inset 0 0 40px rgba(0,0,0,0.35)" }} />
        <div style={{ position: "absolute", left: picX, top: picY, width: picW, height: picH, transform: "rotate(-1.5deg)",
          background: "#FAF5E8", padding: 14, boxShadow: "0 14px 28px rgba(0,0,0,0.35)", borderRadius: 4 }}>
          <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
            <SceneWindow beat={beat} scene={scene} fmt={fmt} fps={fps} W={W} H={H} winW={picW} />
          </div>
        </div>
        {beat.headline && (
          <div style={{ position: "absolute", left: picX, right: long ? 0.42 * W : 60, top: long ? 0.08 * H : 0.05 * H,
            textAlign: long ? "left" : "center", opacity: head }}>
            <span style={{ fontFamily: fonts.hand, fontSize: long ? 54 : 52, color: "#FFF6D6" }}>{beat.headline}</span>
          </div>
        )}
      </>
    );
  }

  if (layout === "compare" && scene) {
    const compareBeat: StoryBeat = { ...scene, cast: scene.cast.slice(0, 2) };
    const leftC = compareBeat.cast[0];
    const rightC = compareBeat.cast[1];
    const makePlaced = (c: StoryCast, xFrac: number): Placed => {
      const target = (long ? 0.44 : 0.28) * H;
      const k = target / (Math.max(c.sprite.canvasW, c.sprite.canvasH) * FILL);
      return { m: c, x: xFrac * W, floor: (long ? 0.68 : 0.48) * H, k };
    };
    const compPlaced = [
      ...(leftC ? [makePlaced(leftC, long ? 0.20 : 0.24)] : []),
      ...(rightC ? [makePlaced(rightC, long ? 0.80 : 0.76)] : []),
    ];
    return (
      <>
        <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #F8ECD0 0%, #E7D2A4 100%)" }} />
        <Cast beat={compareBeat} placed={compPlaced} f={f} hitF={-1} fps={fps} W={W} H={H} />
      </>
    );
  }

  // Layout "note": warm parchment paper + bold typewriter text on left/top
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, #F8ECD0 0%, #E7D2A4 100%)" }} />
      {beat.headline && (
        <div style={{
          position: "absolute", left: long ? 0.08 * W : 60, right: long ? 0.40 * W : 60, top: long ? 0.22 * H : 0.12 * H,
          textAlign: long ? "left" : "center", opacity: head, transform: `translateY(${(1 - head) * 20}px)`,
        }}>
          <div style={{ fontFamily: "'Courier New', Courier, monospace", fontWeight: 700, fontSize: long ? 54 : 52, lineHeight: 1.35, color: "#1A1410" }}>
            {beat.headline}
          </div>
        </div>
      )}
    </>
  );
};

// ── one beat ─────────────────────────────────────────────────────────────────
/** the scene's light (story/look25.tsx): from the backdrop's light side, else a side fixed per set */
function lightOf(beat: StoryBeat, on: boolean): Light {
  if (!on || beat.page || beat.shot === "insert" || beat.shot === "quote") return LIGHT_OFF;
  const set = beat.bgSet;
  const a = atmoOf(set, beat.weather, beat.mood);
  const al = lightFromAtmo(a, set?.seed ?? 1);
  // outdoors the sun decides the side; indoors the window (lightSide)
  const side: -1 | 1 = set?.mode === "in" ? set?.lightSide ?? (hashStr(String(set.seed ?? 1)) % 2 ? 1 : -1) : set ? al.side : (hashStr(beat.bg ?? beat.id) % 2 ? 1 : -1);
  return { on: true, side, night: a.time === "night" || (!set && beat.mood === "night"), indoor: set?.mode === "in",
    len: set?.mode === "in" ? 0.24 : al.len, soft: set?.mode === "in" ? 0.2 : al.soft, rim: al.rim };
}

// ── 3D look (three/*): the set in 3D, the 2D staging laid on the plane of the cast ───────────────────────────────────
/** the cast layer is laid out on a stage of the long format's geometry, narrower than 16:9 so that the slots stand
 *  ~2.5 m (vertical) / ~3.4 m (horizontal) apart in the set */
const cardOf = (fmt: StoryFormat) => ({ W: fmt === "short" ? 1100 : 1500, H: 1080, fmt: "long" as StoryFormat });

const ShotPlanCtx = React.createContext<Map<string, number[][]> | null>(null);
export const Beat3DView: React.FC<{ beat: StoryBeat; lead: number; fmt: StoryFormat; opening: boolean; clip: boolean; thumb?: boolean | "tt" | "bare" | "tt-bare"; thumbCam?: { side: number; up: number; push: number } }> = ({ beat, lead, fmt, opening, clip, thumb = false, thumbCam }) => {
  const plan = React.useContext(ShotPlanCtx);
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { w: W, h: H } = FRAME[fmt];
  const CARD = cardOf(fmt);
  const f = Math.max(0, frame - lead), t = f / fps;
  const hitF = Math.round((beat.hit - beat.start) * fps);
  const sinceHit = (f - hitF) / fps;
  const set = beat.bgSet!;
  const b = React.useMemo(() => ({ ...beat, shot: "wide" as const }), [beat]);
  const placed = React.useMemo(() => place(b, CARD.fmt, CARD.W, CARD.H), [b, CARD.W, CARD.H, CARD.fmt]);
  const g = shotGeometry("wide", CARD.fmt, CARD.H);
  const k = g.target / (760 * FILL), pxm = k / UNIT;
  const toX = (x: number) => (x - CARD.W / 2) / pxm;
  const subs2 = placed.map((p) => { const h = p.m.sprite.h * p.k; return { x: p.x, headY: p.floor - h * 0.82, h, talking: !!p.m.talking, focused: !!p.m.focused, crowd: !!p.m.crowd }; });
  // where each one stands right now (walks, approaches for a give / hug…): the camera follows the staging
  const L3 = layoutOf(b, CARD.fmt, CARD.W, CARD.H);
  const st3 = stage({ beat: b, placed, t, hitT: hitF > 0 ? hitF / fps : 0, s0: Math.max(0, beat.speech[0] - beat.start), s1: Math.max(0.5, beat.speech[1] - beat.start),
    slotX: (s) => L3.spot(s).x, deep: isDeep, W: CARD.W, H: CARD.H });
  // a child puppet stands ~3/4 as tall inside the same kit box: frame its real height, or a close-up cuts at its chin
  const POSTURE_K: Record<string, number> = { sitting: 0.6, "sitting-ground": 0.5, squatting: 0.6, crouching: 0.6, kneeling: 0.72, crawling: 0.7, lying: 0.55, sleeping: 0.55, dead: 0.55, unconscious: 0.55, "lying-face-down": 0.55, prostrating: 0.4 };
  const tallK = (m: StoryCast) => (m.kit as { animal?: string } | null | undefined)?.animal ? 0.6 : (["boy", "girl", "child"].includes(String((m.kit as { build?: string } | null | undefined)?.build ?? "")) ? 0.74 : 1) * (POSTURE_K[String(m.pose ?? "")] ?? 1);
  const blocky3 = placed.some((p) => p.m.kitStyle === "blocky");
  const bS = blocky3 ? blockyScale(Math.max(1e-6, ...placed.map((p) => p.k)), pxm, placed.some((p) => p.m.kitLook === "pixel") ? "pixel" : "toy") : 0;
  const POSE_ONLY = (m: StoryCast) => tallK(m) / ((["boy", "girl", "child"].includes(String((m.kit as { build?: string } | null | undefined)?.build ?? "")) ? 0.74 : 1));
  // lying / sitting on the furniture of the scene (2026-12-14: Tí lay on the tiles beside the chõng, Mẹ sat on air):
  // each one goes onto the nearest bed / daybed / bench / chair the beat has — lying wants a long one, two share it
  const perch = React.useMemo(() => perchOf(beat, placed, toX, slotXOf(b, CARD.W)), [beat, placed, pxm]);
  const subs3: Sub3[] = placed.map((p, i) => {
    const x = perch[i]?.x ?? toX(p.x + (st3?.[i]?.dx ?? 0));
    const sub = { x, z: perch[i]?.z ?? 0, h: blocky3 && blockyable(p.m) ? blockyTall(p.m, p.vi, bS) * POSE_ONLY(p.m) : (p.m.sprite.h * p.k * 0.86 * tallK(p.m)) / pxm, talking: !!p.m.talking, focused: !!p.m.focused, crowd: !!p.m.crowd };
    // a blocky figure lying down lies across the picture, head to one side (BlockyCast: odd index head left): the camera
    // frames the head end, low — a close-up of the middle of the body showed a headless torso (3:57, 2026-12-14)
    const pose0 = String(st3?.[i]?.pose ?? p.m.pose ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
    const pose = p.m.sitAs && LYING.has(String(p.m.sitAs)) && !LYING.has(pose0) ? String(p.m.sitAs) : pose0;
    if (blocky3 && blockyable(p.m) && LYING.has(pose)) {
      const full = blockyTall(p.m, p.vi, bS);
      // the head end, the same side BlockyCast lays the head: on a bed / chõng the pillow end (left), else by index
      // (2026-12-15: aimed at the feet end of the bed — the close-up showed an empty bed)
      return { ...sub, x: x + (perch[i] ? -0.12 : i % 2 ? -0.62 : 0.62) * full, h: full * 0.75, lying: true };
    }
    return sub;
  });
  // `> cận <đồ>`: the camera goes to the thing where it is — in the hand of whoever holds it, or the set piece in the
  // scene. A thing that is in neither is not shown at all (never a picture pasted over the scene)
  const insKind = beat.insert?.kind;
  const pieces3 = React.useMemo(() => dress3d(set).pieces, [set]);
  // what stands in the set near the cast, for the camera to keep a clear line of sight past it
  const walls = React.useMemo(() => pieces3.filter((q) => q.z > -22).map((q) => ({ x: q.x, z: q.z, r: ((PROP_GEO[q.kind]?.w ?? 500) * UNIT * (q.s ?? 1)) / 2 * 0.6 })), [pieces3]);
  const insT: InsertTarget | null = (() => {
    if (!insKind) return null;
    const i = placed.findIndex((p, j) => (st3?.[j]?.item ?? p.m.holding) === insKind);
    if (i >= 0) { const s3 = subs3[i]!; return { x: s3.x, y: s3.h * 0.58, z: 0.15, size: Math.max(0.5, s3.h * 0.78) }; /* the hand and the face looking at it */ }
    const pc = pieces3.filter((q) => q.kind === insKind).sort((a, b) => b.z - a.z)[0];
    const pr = (beat.props ?? []).find((q) => q.kind === insKind);
    const geo = PROP_GEO[insKind];
    if (pc) { const hh = (geo?.h ?? 600) * UNIT * (pc.s ?? 1); return { x: pc.x, y: hh * 0.55, z: pc.z, size: Math.max(0.6, hh * 0.9) }; }
    if (pr) { const hh = (geo?.h ?? 600) * UNIT; return { x: toX(slotXOf(b, CARD.W)(pr.at)), y: hh * 0.55, z: pzOf(pr), size: Math.max(0.6, hh * 0.9) }; }
    return null;
  })();
  const front = frontIn(beat);
  const camFor = (tt: number, ff: number) => beatCam3(beat, subs3, subs2, tt, W / H, fmt === "short", opening, clip, handNoise(beat.id), ff, insT, blocky3 ? 1 : 0.35, walls,
    blocky3 && set.mode !== "in" && placed.every((p) => blockyable(p.m)) && !(beat.props ?? []).some((pr) => front(pr.kind)), plan?.get(beat.id),
    // a burning thing is what the line is about: the framing keeps it (and its flames, ~1.6× its height) in the picture
    // so is the thing a cover is about (Thumb3D marks it `key`)
    (beat.props ?? []).filter((pr) => pr.burning || pr.key).map((pr) => { const g = PROP_GEO[pr.kind] ?? { w: 400, h: 400 };
      return { x: toX(slotXOf(b, CARD.W)(pr.at)), z: pzOf(pr), h: g.h * UNIT * (pr.burning ? 1.6 : 1), w: g.w * UNIT, talking: false, focused: false, crowd: false }; }));
  // what the set hides (a piece in front of the lens) is decided ONCE for the whole line, from where the lens goes over
  // it: judged frame by frame, a pan made tables, beds and trees blink out and back in mid-shot (user 2026-12-18 "cảnh lia
  // nó bị biến mất đạo cụ"). Sampled before the shot's own camera: cam3 keeps a little state from its last call
  const durB = Math.max(0.5, beat.end - beat.start);
  const hideCams = thumb ? [] : [0.04, 0.3, 0.55, 0.8, 0.98].map((q) => { const tt = q * durB; const c = camFor(tt, Math.round(tt * fps)); return { pos: c.pos, look: c.look, fov: c.fov }; });
  let cam = camFor(t, f);
  if (thumb) {
    // the thumbnail shot (story/Thumb3D.tsx): the main people big, seen from the thighs up, the lens a little low so the
    // place rises behind them. 16:9: they stand in the right half (the title takes the left); 9:16: they fill the width
    // in the lower part (the title takes the top)
    // the thing the cover is about (Thumb3D marks it `key`) is framed with the people, never cut off (2026-12-19)
    const keyThings = (beat.props ?? []).filter((pr) => pr.key).map((pr) => ({ x: toX(slotXOf(b, CARD.W)(pr.at)), h: (PROP_GEO[pr.kind]?.h ?? 400) * UNIT, crowd: false }));
    const ppl = [...subs3.filter((q) => !q.crowd), ...keyThings], all = ppl.length ? ppl : subs3;
    const xs = all.map((q) => q.x), mid = (Math.min(...xs) + Math.max(...xs)) / 2, span = Math.max(...xs) - Math.min(...xs);
    const hm = Math.max(...all.map((q) => q.h)), aspect = W / H, short = fmt === "short";
    const fov = short ? 44 : 30, tanV = Math.tan((fov * Math.PI) / 360);
    let d: number, lx: number, ly: number;
    if (!short) {
      // whole people, a strip of ground under their feet (user 2026-12-15 "cho nhỏ hơn chút": thighs-up was too big)
      const V = hm * 1.3;
      d = Math.max(V / (2 * tanV), (span + 0.75) / (2 * tanV * aspect * (thumb === "bare" ? 0.6 : 0.36)));  // no title: the people may take the width
      const visW = 2 * d * tanV * aspect, visH = 2 * d * tanV;
      // "bare" (no words on the cover): the people in the middle, not pushed right for a title
      lx = thumb === "bare" ? mid : mid - visW * 0.22; ly = Math.max(hm * 0.56, hm * 0.3 + visH / 2 - Math.max(0, visH - hm * 1.25) * 0.85);
    } else {
      // TikTok ("tt"): the people inside the 3:4 grid tile and left of the feed's button column — a little smaller,
      // nudged left and up
      const tt = thumb === "tt" || thumb === "tt-bare", bare = thumb === "bare" || thumb === "tt-bare";
      // smaller (user 2026-12-15): whole bodies, feet above the 3:4 tile's bottom crop (12.5%) on TikTok
      // a cover about one thing and one person (Thumb3D `key`): nearer, the pair fills the width (2026-12-19)
      d = keyThings.length ? (span + 0.5) / (2 * tanV * aspect * (tt ? 0.78 : 0.9)) : (span + 0.9) / (2 * tanV * aspect * (tt ? 0.62 : 0.74));
      const visH = 2 * d * tanV, visW = visH * aspect;
      // no words on top: the lens tips down — more village and ground, not an empty sky where the title used to be
      lx = tt ? mid + visW * 0.05 : mid; ly = visH / 2 - visH * (bare ? (tt ? 0.3 : 0.26) : tt ? 0.2 : 0.1);
    }
    // each story's own lens (Thumb3D camOf): from the left or the right, higher or lower, nearer or further — the same
    // straight-on two-shot on every cover read as one picture with the place swapped (user 2026-12-18)
    const tc = thumbCam ?? { side: 0.3, up: 0, push: 1 };
    const dd = d * tc.push;
    cam = { ...cam, pos: [lx + tc.side * Math.min(1, dd / 6), ly - 0.18 + tc.up, dd], look: [lx, ly, 0], fov, roll: 0, shot: "two" };
  }
  // the point of the cast layer the flat transform is exact at: the cast member the camera looks at
  const focusX = Math.max(0, Math.min(CARD.W, cam.look[0] * pxm + CARD.W / 2));
  if (beat.effect === "shake" && sinceHit >= 0 && sinceHit < 0.5) {
    const amp = 0.09 * Math.exp(-sinceHit * 7);
    cam.pos = [cam.pos[0] + amp * Math.sin(f * 2.7), cam.pos[1] + amp * Math.cos(f * 3.3), cam.pos[2]];
  }
  const a = atmoOf(set, beat.weather, beat.mood);
  const aseed = set.seed ?? 1;
  const bolt = a.weather === "storm" && a.outdoor ? lightningAt(t, beat.id) : 0;
  const light = lightOf(beat, true);
  const sx = slotXOf(b, CARD.W);
  const night = a.time === "night";
  const tp = lead > 0 ? Math.min(1, frame / lead) : 1;
  const ease = 1 - (1 - tp) ** 3;
  const enter: React.CSSProperties = tp < 1 && beat.transition !== "cut" ? { opacity: ease } : {};
  const flash = beat.effect === "flash" ? interpolate(sinceHit, [0, 0.05, 0.35], [0, 0.85, 0], clamp) : 0;
  const blockyOn = placed.some((p) => p.m.kitStyle === "blocky");
  // the pixel look (three/blocky/pixel.ts): pixel set, pieces in pixel blocks
  const pixelOn = blockyOn && placed.some((p) => p.m.kitLook === "pixel");
  const seatedNow = (beat.cast ?? []).some((c) => /lying|sleeping|sitting|nằm|ngồi/.test(`${c.pose ?? ""} ${c.poseAfter ?? ""}`));
  const seatIn = (k: string) => seatedNow && (PROP_GEO[k]?.seat ?? 0) > 0;
  const cutBlur = clip && cam.cutAge > 0 && cam.cutAge < 0.08 ? (1 - cam.cutAge / 0.08) * 4 : 0;
  const sceneBlur = cutBlur;
  return (
    <LightCtx.Provider value={light}>
    <AbsoluteFill style={{ overflow: "hidden", ...enter }}>
      <AbsoluteFill style={{ filter: sceneBlur > 0.2 ? `blur(${sceneBlur.toFixed(1)}px)` : undefined }}>
        {/* depth of field: the set goes soft behind the cast in tighter shots (the cast layer above stays sharp) */}
        <div style={{ position: "absolute", inset: 0, filter: (() => { const b = ({ wide: 0, two: 0.5, single: 0.9, react: 0.9, xcu: 1.3, insert: 0.9 } as Record<string, number>)[cam.shot] ?? 0; return b > 0 ? `blur(${(b * (fmt === "short" ? 1 : 0.8)).toFixed(1)}px)` : undefined;  /* a hint of depth only: 2.6 px read as a muddy, cheap picture (user 2026-12-18) */ })() }}>
        <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, preserveDrawingBuffer: true }} camera={{ fov: cam.fov, position: cam.pos, near: 0.1, far: 400 }}>
          <Set3D set={set} a={a} cam={cam} hideCams={hideCams} t={t} flash={bolt} pixel={pixelOn}
            extra={(beat.props ?? []).filter((pr) => !front(pr.kind))
              // a story piece between a reverse lens and the cast (it stands just behind them, so a camera round the other
              // side looks through it: a fence filled half the Short at 0:37, 2026-12-15) is out of that shot, as in Set3D
              // Only a lens behind the piece can be blocked by it: from the front the camera looks over it at the cast, and a
              // bed the cast lies on was dropped from its own shot (long 0:36, 2026-12-15)
              // A piece well short of what the camera looks at is in the way too (a banana bush beside the lens filled half
              // the Short at 1:49 while the chase ran behind it); a burning piece is what the line is about, never taken out
              // a bed / chõng someone lies or sits on stays too: taking it out left the sleeper floating in the air (night
              // chõng, 2026-12-15)
              // the script's own things (the tea table, the bed, the kumquat tree) stay in EVERY shot of the scene: cut together,
              // a table there in one shot and gone in the next read as a mistake (user 2026-12-18 "khi ghép lại lúc thì mất
              // vật dụng"). Only one the lens would be inside of (looms) is left out of that shot
              .filter((pr) => pr.burning || seatIn(pr.kind) || !(hideCams.length ? hideCams : [cam]).some((hc) => looms({ kind: pr.kind, x: toX(sx(pr.at)), z: pzOf(pr) }, hc))).map((pr) => (
              <React.Fragment key={pr.id}>
                {/* blocky cast: the piece in the same blocks as the people (three/blocky/BlockyProps), else its drawing */}
                {blockyOn && VOXEL_KINDS.has(pr.kind) && PROP_GEO[pr.kind] && !(pixelOn && PIXEL_PROP_KINDS.has(pr.kind))
                  ? <VoxelProp kind={pr.kind} geo={PROP_GEO[pr.kind]!} unit={UNIT} seed={hashStr(`${set.seed ?? ""}|${pr.id}`) % 997} t={t} position={[toX(sx(pr.at)), 0, pzOf(pr)]} pixel={pixelOn} />
                  : <Prop3D kind={pr.kind} night={night} t={t} v={hashStr(`${set.seed ?? ""}|${pr.id}`)} position={[toX(sx(pr.at)), 0, pzOf(pr)]} pixel={pixelOn} />}
                {/* `- đạo cụ: cây rơm đang cháy`: the piece burns (three/Fire3D; fire in blocks with the blocky cast) */}
                {pr.burning && (blockyOn
                  ? <BlockyFire position={[toX(sx(pr.at)), 0, pzOf(pr)]} {...fireSize(PROP_GEO[pr.kind], UNIT)} t={t} seed={hashStr(pr.id) % 97} />
                  : <Fire3D position={[toX(sx(pr.at)), 0, pzOf(pr)]} {...fireSize(PROP_GEO[pr.kind], UNIT)} t={t} seed={hashStr(pr.id) % 97} />)}
              </React.Fragment>
            ))} />
        </ThreeCanvas>
        </div>
        {/* the cast layer: the whole 2D staging (poses, items, acts, walks, name plates), laid onto the plane z = 0 */}
        <div style={{ position: "absolute", left: 0, top: 0, width: CARD.W, height: CARD.H, transformOrigin: "0 0", transform: castCard2d(cam, W, H, g.floor, pxm, CARD.W, focusX) }}>
          <ScenePropsLayer beat={b} fmt={CARD.fmt} W={CARD.W} H={CARD.H} t={t} part="back" only={front} />
          <Cast beat={b} placed={blockyOn ? placed.filter((p) => !blockyable(p.m)) : placed} f={f} hitF={hitF} fps={fps} W={CARD.W} H={CARD.H} />
          <ScenePropsLayer beat={b} fmt={CARD.fmt} W={CARD.W} H={CARD.H} t={t} part="front" only={front} />
        </div>
        {/* the blocky pixel cast: real 3D figures standing in the set, sharp over the (maybe softened) set */}
        {blockyOn && (
          <AbsoluteFill>
            <BlockyCast placed={placed} st={st3} perch={perch} toX={toX} pxm={pxm} floorPx={g.floor} cam={cam} W={W} H={H} a={a} seed={aseed} room={set.mode === "in"}
              beatId={beat.id} t={t} afterHit={hitF > 0 && f >= hitF} hitT={hitF > 0 ? hitF / fps : 0}
              shock={beat.mood === "shock" || beat.effect === "shake" || beat.effect === "flash"} stir={stirOf(beat)} burning={(beat.props ?? []).some((q) => !!q.burning && !TAME_FIRE.has(q.kind))} speakingNow={beat.start + f / fps >= beat.speech[0] && beat.start + f / fps <= beat.speech[1]} />
          </AbsoluteFill>
        )}
        <Precip a={a} W={W} H={H} t={t} depth={0.4} seed={aseed + 1} />
        <Precip a={a} W={W} H={H} t={t} depth={1} seed={aseed + 2} />
      </AbsoluteFill>
      {/* indoors the lamps set the colour: the afternoon orange over every room turned all of them brown (2026-12-18) */}
      <TimeGrade a={a} k={set.mode === "in" ? 0.2 : 0.55} />
      {bolt > 0 && <AbsoluteFill style={{ background: "#EEF4FF", opacity: 0.55 * bolt, pointerEvents: "none" }} />}
      {beat.show && (() => {
        const xs = placed.filter((pl) => !pl.m.crowd).map((pl) => pl.x);
        const mid = xs.length ? xs.reduce((p, q) => p + q, 0) / xs.length : CARD.W / 2;
        return <ShowCard show={beat.show} W={W} H={H} side={!xs.length ? "center" : mid < CARD.W * 0.5 ? "right" : "left"} big={!xs.length} />;
      })()}
      {beat.mood === "flashback" && <FlashbackOverlay />}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
    </AbsoluteFill>
    </LightCtx.Provider>
  );
};

const BeatView: React.FC<{ beat: StoryBeat; lead: number; fmt: StoryFormat; camIn?: CamState | null; look25?: boolean; clip?: boolean; look3d?: boolean }> = (props) => {
  const { beat } = props;
  if (props.look3d && beat.bgSet && !beat.page && beat.shot !== "insert" && beat.shot !== "quote")
    return <Beat3DView beat={beat} lead={props.lead} fmt={props.fmt} opening={!props.camIn} clip={!!props.clip} />;
  return <BeatView2 {...props} />;
};

const BeatView2: React.FC<{ beat: StoryBeat; lead: number; fmt: StoryFormat; camIn?: CamState | null; look25?: boolean; clip?: boolean; look3d?: boolean }> = ({ beat, lead, fmt, camIn = null, look25 = false, clip = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { w: W, h: H } = FRAME[fmt];
  const f = Math.max(0, frame - lead);
  const dur = Math.max(0.1, beat.end - beat.start);
  const hitF = Math.round((beat.hit - beat.start) * fps);
  const sinceHit = (f - hitF) / fps;
  const placed = beat.page ? pagePlace(beat, fmt, W, H) : place(beat, fmt, W, H);
  const light = lightOf(beat, look25);
  // 2.5D: the camera rig moves through the depth planes (story/rig.ts); 2D: the old zoom / pan
  const subs = placed.map((p) => { const h = p.m.sprite.h * p.k; return { x: p.x, headY: p.floor - h * 0.82, h, talking: !!p.m.talking, focused: !!p.m.focused, crowd: !!p.m.crowd }; });
  const clipCam = light.on && clip && placed.length ? clipRig(beat, subs, f, fps, W, H, fmt === "short", !camIn, handNoise(beat.id)) : null;
  const cam: CamState = clipCam ? coverClamp(clipCam) : light.on
    ? coverClamp(rig(beat, moveOf(beat, !camIn), f / fps / dur, f, hitF, fps, fmt === "short", camIn, focus(beat, placed, W, H), handNoise(beat.id)))
    : camera(beat, f / fps / dur, f, hitF, fps, fmt, camIn, focus(beat, placed, W, H), driftOf(beat, fmt, look25));
  const cutIn = fmt === "short" && beat.transition === "cut" && !camIn ? interpolate(f, [0, 5], [1.055, 1], clamp) : 1;
  let sx = 0;
  let sy = 0;
  if (beat.effect === "shake" && sinceHit >= 0 && sinceHit < 0.5) {
    const amp = 26 * Math.exp(-sinceHit * 7);
    sx = amp * Math.sin(f * 2.7);
    sy = amp * Math.cos(f * 3.3);
  }
  const fx = cam.fx, fy = cam.fy;
  const split = !beat.page && beat.bgSet?.mode === "out";
  // 2.5D: mid-ground pieces get their own plane, foreground plants another; far planes go soft in medium / close shots
  const split3 = split && light.on;
  const S = cam.scale * cutIn;
  const camY = cam.y ?? 0;
  // depth of field: soft far planes in medium / close shots, softer the further the camera has pushed in; rack focus blurs
  // the cast instead while focus sits on the background
  const dof = !light.on ? 0 : ((beat.shot === "closeup" ? 1 : beat.shot === "medium" ? 0.6 : 0.15) + Math.max(0, S - 1) * 2.4) * (fmt === "short" ? 1.3 : 1) * (1 - (cam.focus ?? 0));
  const castBlur = light.on ? (cam.focus ?? 0) * 3 : 0;
  // time of day + weather (story/Atmos.tsx), only with the 2.5D look
  const atmo: Atmo | null = light.on && beat.bgSet ? atmoOf(beat.bgSet, beat.weather, beat.mood) : null;
  const aseed = beat.bgSet?.seed ?? 1;
  const bolt = atmo?.weather === "storm" && atmo.outdoor ? lightningAt(f / fps, beat.id) : 0;
  const tp = lead > 0 ? Math.min(1, frame / lead) : 1;
  const ease = 1 - (1 - tp) ** 3;
  let enter: React.CSSProperties = {};
  if (tp < 1) {
    if (beat.transition === "fade") enter = { opacity: ease };
    else if (beat.transition === "zoom") enter = { opacity: ease, transform: `scale(${1.3 - 0.3 * ease})`, filter: `blur(${(1 - ease) * 12}px)` };
    else if (beat.transition === "whip") enter = { transform: `translateX(${(1 - ease) * 100}%)`, filter: `blur(${(1 - ease) * 20}px)` };
  }
  const flash = beat.effect === "flash" ? interpolate(sinceHit, [0, 0.05, 0.35], [0, 0.85, 0], clamp) : 0;
  const t = f / fps;
  return (
    <LightCtx.Provider value={light}>
    <AbsoluteFill style={{ overflow: "hidden", ...enter }}>
      {/* the lens: zoom and roll of the whole picture (no parallax); the planes inside carry the dolly / truck / crane */}
      <AbsoluteFill style={light.on ? { ...lensStyle(cam, W, H), filter: clipCam && clipCam.cutAge < 0.1 && clipCam.cutAge > 0 ? `blur(${((1 - clipCam.cutAge / 0.1) * 5).toFixed(1)}px)` : undefined } : undefined}>
      {split3 && beat.bgSet && (
        <>
          <AbsoluteFill style={{ ...plane(PLANE.far, S, cam.x, fx, fy, sx, sy, W, H, 0.6, camY), filter: dof > 0.05 ? `blur(${(1.8 * dof).toFixed(2)}px)` : undefined }}>
            <VectorBg set={beat.bgSet} W={W} H={H} t={t} layer="far" atmo={atmo} />
            {atmo && <Bolt W={W} H={H} t={t} seed={beat.id} flash={bolt} />}
            {atmo && <Precip a={atmo} W={W} H={H} t={t} depth={0} seed={aseed} />}
          </AbsoluteFill>
          {atmo && <AbsoluteFill style={plane(0.45, S, cam.x, fx, fy, sx, sy, W, H, 0.6, camY)}><FogBank a={atmo} W={W} H={H} t={t} seed={aseed} /></AbsoluteFill>}
          <AbsoluteFill style={{ ...plane(PLANE.mid, S, cam.x, fx, fy, sx, sy, W, H, 0.6, camY), filter: dof > 0.05 ? `blur(${(0.9 * dof).toFixed(2)}px)` : undefined }}>
            <VectorBg set={beat.bgSet} W={W} H={H} t={t} layer="mid" atmo={atmo} />
          </AbsoluteFill>
          {atmo && <AbsoluteFill style={plane(0.8, S, cam.x, fx, fy, sx, sy, W, H, 0.6, camY)}><FogBank a={atmo} W={W} H={H} t={t + 7} seed={aseed + 5} strength={0.5} /></AbsoluteFill>}
          {atmo && <GodRays a={atmo} W={W} H={H} seed={aseed} t={t} />}
        </>
      )}
      {split && !split3 && beat.bgSet && (() => {
        // the sky and the far band sit far away: they move PARALLAX_FAR as much as the ground and cast do, pinned to the same
        // horizon line (so the two layers never part), and the scene gains depth whenever the camera moves
        const S = cam.scale * cutIn, Sf = 1 + (S - 1) * PARALLAX_FAR, hzP = 0.6;
        const ty = (S - 1) * (hzP - fy / 100) * H + sy, tx = PARALLAX_FAR * ((cam.x / 100) * W + sx);
        return <AbsoluteFill style={{ transform: `translate(${tx}px, ${ty}px) scale(${Sf})`, transformOrigin: `${fx}% ${hzP * 100}%` }}>
          <VectorBg set={beat.bgSet} W={W} H={H} t={t} layer="far" />
        </AbsoluteFill>;
      })()}
      <AbsoluteFill style={light.on
        ? { ...plane(1, S, cam.x, fx, fy, sx, sy, W, H, 0.6, camY), filter: castBlur > 0.1 ? `blur(${castBlur.toFixed(2)}px)` : undefined }
        : { transform: `translate(${sx}px, ${sy}px) translateX(${cam.x}%) scale(${cam.scale * cutIn})`, transformOrigin: `${fx}% ${fy}%` }}>
        {beat.page ? (
          <PagePaper beat={beat} f={f} fps={fps} fmt={fmt} W={W} H={H} />
        ) : beat.bgSet ? (
          <>
            <VectorBg set={beat.bgSet} W={W} H={H} t={t} layer={split3 ? "ground" : split ? "near" : undefined} atmo={atmo} />
            {atmo && <GroundWeather a={atmo} W={W} H={H} t={t} seed={aseed} />}
          </>
        ) : beat.bg && beat.bgDepth ? (
          <DepthBg bg={beat.bg} depth={beat.bgDepth} W={W} H={H} cam={depthCam(beat, f / fps / dur, placed, W, H)} />
        ) : beat.bg ? (
          <Img src={staticFile(beat.bg)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <MoodBg mood={beat.mood} t={t} />
        )}
        <ScenePropsLayer beat={beat} fmt={fmt} W={W} H={H} t={t} part="back" />
        <Cast beat={beat} placed={placed} f={f} hitF={hitF} fps={fps} W={W} H={H} />
        <ScenePropsLayer beat={beat} fmt={fmt} W={W} H={H} t={t} part="front" />
        {!split3 && beat.bgSet && !beat.page && beat.shot !== "insert" && beat.shot !== "quote" && <VectorFg set={beat.bgSet} W={W} H={H} t={t} />}
        {atmo && <Precip a={atmo} W={W} H={H} t={t} depth={0.5} seed={aseed + 1} />}
        {!light.on && (beat.weather === "storm" || beat.weather === "rain") && beat.bgSet?.mode !== "in" ? (
          <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden" }}>
            {beat.weather === "storm" && <AbsoluteFill style={{ background: "rgba(12, 22, 34, 0.24)" }} />}
            <svg width={W} height={H} style={{ position: "absolute", inset: 0, opacity: 0.52 }}>
              {Array.from({ length: 34 }, (_, i) => {
                const px = ((i * 173 + t * 900) % (W + 200)) - 100;
                const py = ((i * 97 + t * 1850) % (H + 200)) - 150;
                return <line key={i} x1={px} y1={py} x2={px - 22} y2={py + 78} stroke="#DCEBF7" strokeWidth={2.5} strokeLinecap="round" />;
              })}
            </svg>
            {beat.weather === "storm" && Math.sin(t * 7.3) > 0.92 && (
              <AbsoluteFill style={{ background: "rgba(255, 255, 255, 0.35)" }} />
            )}
          </AbsoluteFill>
        ) : !light.on && beat.weather === "sky" ? (
          <AbsoluteFill style={{ pointerEvents: "none", overflow: "hidden", opacity: 0.28 }}>
            <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
              {Array.from({ length: 10 }, (_, i) => {
                const wx = W - ((i * 230 + t * 720) % (W + 300));
                const wy = 90 + (i * 113) % (H - 180);
                return <line key={i} x1={wx} y1={wy} x2={wx + 140} y2={wy} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" />;
              })}
            </svg>
          </AbsoluteFill>
        ) : null}
        {beat.mood === "flashback" && <FlashbackOverlay />}
      </AbsoluteFill>
      {split3 && beat.bgSet && beat.shot !== "insert" && beat.shot !== "quote" && (
        // foreground plants: nearer than the cast, so they slide past faster
        <AbsoluteFill style={{ ...plane(PLANE.fg, S, cam.x, fx, fy, sx, sy, W, H, 0.6, camY), pointerEvents: "none", filter: `blur(${(0.6 + 0.6 * dof).toFixed(2)}px)`,
          // in a tight shot the foreground plants would swell over the subject: they slip out of frame
          opacity: Math.max(0, Math.min(1, 1 - (S - 1.35) / 0.25)) }}>
          <VectorFg set={beat.bgSet} W={W} H={H} t={t} />
        </AbsoluteFill>
      )}
      {atmo && (
        // the nearest rain / snow / leaves: big, fast, out of focus, nearer than everything
        <AbsoluteFill style={plane(PLANE.fg, S, cam.x, fx, fy, sx, sy, W, H, 0.6, camY)}><Precip a={atmo} W={W} H={H} t={t} depth={1} seed={aseed + 2} /></AbsoluteFill>
      )}
      </AbsoluteFill>
      {atmo && <TimeGrade a={atmo} />}
      {bolt > 0 && <AbsoluteFill style={{ background: "#EEF4FF", opacity: 0.55 * bolt, pointerEvents: "none" }} />}
      <LightPass light={light} W={W} H={H} />
      {beat.show && !beat.page && (() => {
        // the card goes where the characters are not
        const xs = placed.filter((pl) => !pl.m.crowd).map((pl) => pl.x);
        const mid = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : W / 2;
        const side = !xs.length ? "center" : mid < W * 0.5 ? "right" : "left";
        return <ShowCard show={beat.show} W={W} H={H} side={side} big={!xs.length} />;
      })()}
      {flash > 0 && <AbsoluteFill style={{ background: "#fff", opacity: flash }} />}
    </AbsoluteFill>
    </LightCtx.Provider>
  );
};

// ── chapter title card ───────────────────────────────────────────────────────
const TitleCard: React.FC<{ chapter: StoryChapter; index: number; fmt: StoryFormat }> = ({ chapter, index, fmt }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { w: W } = FRAME[fmt];
  const p = spring({ frame, fps, config: { damping: 10, stiffness: 160, mass: 0.7 } });
  const out = interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], clamp);
  const size = Math.min(170, (W * 1.5) / Math.max(6, chapter.title.length));
  return (
    <AbsoluteFill style={{ opacity: out }}>
      <MoodBg mood="warm" t={frame / fps} />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: 18 }}>
        <div style={{ fontFamily: fonts.hand, fontSize: 46, color: "#7A4A1E", opacity: interpolate(frame, [4, 12], [0, 1], clamp) }}>
          Phần {index + 1}
        </div>
        <div
          style={{
            fontFamily: fonts.caption,
            fontSize: size,
            lineHeight: 1.05,
            color: "#E0893A",
            WebkitTextStroke: `${Math.round(size * 0.09)}px #3A2412`,
            paintOrder: "stroke fill",
            textAlign: "center",
            padding: "0 80px",
            transform: `scale(${interpolate(p, [0, 1], [0.6, 1])}) rotate(${interpolate(p, [0, 1], [-6, -2])}deg)`,
            textShadow: "0 10px 0 rgba(58,36,18,0.25)",
          }}
        >
          {chapter.title}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ── captions ─────────────────────────────────────────────────────────────────
function activePage(pages: StoryCaption[], t: number): StoryCaption | null {
  for (const p of pages) if (t >= p.start && t < p.end + 0.15) return p;
  return null;
}

const Captions: React.FC<{ pages: StoryCaption[]; fmt: StoryFormat; style?: "karaoke" | "punch" }> = ({ pages, fmt, style = "karaoke" }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const page = activePage(pages, t);
  if (!page) return null;
  if (fmt === "short" && style === "punch") {
    // Roblox-story trend (2026-12-19): one or two words in the middle of the frame, upper case, white in a thick black
    // outline, the line's key words red; each page pops in
    const p = spring({ frame: frame - Math.round(page.start * fps), fps, config: { damping: 11, stiffness: 340, mass: 0.45 }, durationInFrames: 7 });
    const size = 84;
    return (
      <div style={{ position: "absolute", left: 40, right: 40, top: 1240, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
        <div style={{ transform: `translateY(-50%) scale(${interpolate(p, [0, 1], [0.7, 1])})`, fontFamily: fonts.punch, fontWeight: 800, fontSize: size, lineHeight: 1.1,
          textAlign: "center", display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: 20, textTransform: "uppercase", letterSpacing: 1 }}>
          {page.words.map((w, i) => (
            <span key={i} style={{ display: "inline-block", color: w.key ? "#FF3B30" : "#FFFFFF", WebkitTextStroke: `${Math.round(size * 0.2)}px #0B0B0B`,
              paintOrder: "stroke fill", textShadow: "0 6px 0 rgba(0,0,0,0.55)" }}>{w.text.replace(/^["“”'‘’(]+/u, "").replace(/[.,!?…:;"“”'‘’)]+$/u, "")}</span>
          ))}
        </div>
      </div>
    );
  }
  if (fmt === "long") {
    const size = 56;
    return (
      <div style={{ position: "absolute", left: 120, right: 120, bottom: 56, display: "flex", justifyContent: "center" }}>
        <div style={{ fontFamily: fonts.caption, fontSize: size, lineHeight: 1.2, textAlign: "center", color: page.color,
          WebkitTextStroke: `${Math.round(size * 0.18)}px #141414`, paintOrder: "stroke fill", textShadow: "0 6px 10px rgba(0,0,0,0.35)" }}>
          {page.words.map((w, i) => (
            <span key={i} style={{ opacity: t >= w.start - 0.05 ? 1 : 0.55 }}>{w.text}{i < page.words.length - 1 ? " " : ""}</span>
          ))}
        </div>
      </div>
    );
  }
  const p = spring({ frame: frame - Math.round(page.start * fps), fps, config: { damping: 12, stiffness: 300, mass: 0.5 }, durationInFrames: 8 });
  const size = 76;
  return (
    <div style={{ position: "absolute", left: 50, right: 50, top: 470, display: "flex", justifyContent: "center", pointerEvents: "none" }}>
      <div
        style={{
          maxWidth: 960,
          transform: `translateY(-50%) scale(${interpolate(p, [0, 1], [0.82, 1])})`,
          fontFamily: fonts.caption,
          fontSize: size,
          lineHeight: 1.16,
          textAlign: "center",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          columnGap: 18,
          rowGap: 4,
          filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.48))",
        }}
      >
        {page.words.map((w, i) => {
          const active = t >= w.start && t < w.end;
          const spoken = t >= w.start;
          const wf = frame - Math.round(w.start * fps);
          const bump = active ? interpolate(wf, [0, 3, 7], [1, 1.13, 1.06], clamp) : 1;
          return (
            <span
              key={i}
              style={{
                display: "inline-block",
                color: active ? "#FFE14D" : page.color,
                opacity: spoken ? 1 : 0.86,
                WebkitTextStroke: `${Math.round(size * 0.17)}px #111111`,
                paintOrder: "stroke fill",
                transform: `scale(${bump})`,
                textShadow: active ? "0 0 22px rgba(255,225,77,0.55)" : undefined,
              }}
            >
              {w.text}
            </span>
          );
        })}
      </div>
    </div>
  );
};

/** 9:16 Short hook banner (first ~3.8s) + compact source pill + bottom progress strip. */
const ShortOverlay: React.FC<{ title: string; source: string; hook?: string; durationInFrames: number }> = ({ title, source, hook, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const progress = interpolate(frame, [0, Math.max(1, durationInFrames - 1)], [0, 1], clamp);

  return (
    <>
      {/* Top/bottom subtle readability scrim so captions & hook pop on bright backgrounds */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          background:
            "linear-gradient(180deg, rgba(12,10,8,0.44) 0%, rgba(12,10,8,0.14) 24%, transparent 42%, transparent 78%, rgba(12,10,8,0.34) 100%)",
        }}
      />
      {/* no title card over the opening (user 2026-12-15: the red title banner looked cheap) — the line itself is the hook */}
      {/* the opening headline (A/B 2026-12-18): bare words, white with a black outline, no banner; pops in, gone by ~2.6 s */}
      {hook ? (
        <div style={{ position: "absolute", left: 50, right: 50, top: 110, textAlign: "center", pointerEvents: "none",
          opacity: interpolate(t, [0, 0.12, 2.2, 2.6], [0, 1, 1, 0], clamp),
          transform: `scale(${interpolate(t, [0, 0.18], [0.86, 1], clamp)})` }}>
          {/* outline from a ring of hard shadows: the headless Chrome renderer drops -webkit-text-stroke + paint-order */}
          <span style={{ fontFamily: fonts.title, fontWeight: 900, fontSize: hook.length > 22 ? 96 : 116, lineHeight: 1.05, color: "#FFE14D",
            textShadow: [...Array(16)].map((_, k) => `${(7 * Math.cos((k * Math.PI) / 8)).toFixed(1)}px ${(7 * Math.sin((k * Math.PI) / 8)).toFixed(1)}px 0 #141212`)
              .concat("0 12px 0 rgba(0,0,0,0.45)").join(", ") }}>{hook}</span>
        </div>
      ) : null}
      {/* Bottom completion progress bar */}
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 10, background: "rgba(255,255,255,0.22)", pointerEvents: "none" }}>
        <div style={{ width: `${progress * 100}%`, height: "100%", background: "#FFE14D" }} />
      </div>
    </>
  );
};

// ── the video ────────────────────────────────────────────────────────────────
export const StoryVideo: React.FC<StoryProps> = (props) => {
  const { fps, durationInFrames } = useVideoConfig();
  const fmt = props.meta.format;
  setCamClose(fmt === "short" && props.captionStyle === "punch");
  const look25 = props.meta.look !== "2d";
  const camIn = React.useMemo(() => cameraChain(props.beats, fmt, fps, look25), [props.beats, fmt, fps, look25]);
  // story-wide shot plan (three/cam3.ts shotPlan): who was framed how, line after line, so no framing comes back soon
  const plan = React.useMemo(() => shotPlan(props.beats, props.meta.camStyle === "clip", (i) => !camIn[i],
    (b) => ({ rev: revOk(b), ots: true }), (b) => !!b.insert, fmt !== "short", fmt === "short"),
  [props.beats, camIn, props.meta.camStyle, fmt]);
  return (
    <ShotPlanCtx.Provider value={plan}>
    <NarratorKit.Provider value={(props.meta.narrator as Spec | undefined) ?? null}>
    <AbsoluteFill style={{ background: "#1a1410" }}>
      {/* one colour grade over the whole picture (set, puppets, props alike) */}
      {/* the blocky toy look gets a bright grade (kids watch on TV, user 2026-12-15: "hình ảnh vẫn chưa được"); the muted
          sepia grade is for the drawn puppet looks */}
      <AbsoluteFill style={{ filter: props.beats.some((b) => b.cast.some((c) => c.kitStyle === "blocky")) ? GRADE_TOY : GRADE }}>
      {props.beats.map((b, i) => {
        const start = Math.round(b.start * fps);
        const lead = i > 0 && b.transition !== "cut" ? Math.round(FADE * fps) : 0;
        const next = props.beats[i + 1];
        const nextLead = next && next.transition !== "cut" ? Math.round(FADE * fps) : 0;
        const to = Math.round(b.end * fps);
        const from = Math.max(0, start - lead);
        const end = next && Math.abs(next.start - b.end) < 0.01 ? to + (nextLead ? 1 : 0) : to;
        return (
          <Sequence key={b.id} from={from} durationInFrames={Math.max(1, (i === props.beats.length - 1 ? durationInFrames : end) - from)} name={b.id}>
            <BeatView beat={b} lead={start - from} fmt={fmt} camIn={camIn[i]} look25={look25} clip={props.meta.camStyle === "clip"} look3d={props.meta.look === "3d"} />
          </Sequence>
        );
      })}
      </AbsoluteFill>
      <FinishOverlay />
      {fmt === "short" && <ShortOverlay title={props.meta.title} source={props.meta.source} hook={props.meta.hook} durationInFrames={durationInFrames} />}
      {props.captions.length > 0 && <Captions pages={props.captions} fmt={fmt} style={props.captionStyle} />}
      <Html5Audio src={staticFile(props.audio)} />
      {props.music && (
        <Html5Audio src={staticFile(props.music)} volume={props.musicVolume} />
      )}
      {props.sfxAmbient && (
        <Html5Audio src={staticFile(props.sfxAmbient)} volume={props.sfxAmbientVolume ?? 0.08} />
      )}
      {props.sfx && props.beats.flatMap((b) => {
        const all: [string, number][] = [];
        if (b.sfx) all.push([b.sfx, typeof b.sfxAt === "number" ? b.sfxAt : b.hit]);
        for (const m of b.sfxMore ?? []) all.push(m);
        return all.map(([key, at], i) => {
          const src = props.sfx?.[key];
          if (!src) return null;
          const from = Math.max(0, Math.round(at * fps));
          const left = durationInFrames - from;
          if (left <= 0) return null;
          return (
            <Sequence key={`sfx-${b.id}-${i}`} from={from} durationInFrames={Math.min(left, Math.ceil(5 * fps))} name={`sfx-${b.id}-${key}`}>
              <Html5Audio src={staticFile(src)} volume={props.sfxVolume ?? 0.35} />
            </Sequence>
          );
        });
      })}
    </AbsoluteFill>
    </NarratorKit.Provider>
    </ShotPlanCtx.Provider>
  );
};
