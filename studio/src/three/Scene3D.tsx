/** A vector backdrop (story/VectorBg.tsx BgSet) rebuilt as a real 3D set: a ground plane in true perspective with its own
 *  texture, a sky, the sun / moon as a real light with soft shadows (time of day + weather from story/Atmos.tsx), distance
 *  fog, and every piece of the set as its extruded 3D version (three/extrude.tsx) standing at its depth. The cast is not
 *  drawn here: Cast3D lays the puppets over the canvas at the screen spot their feet project to (see project()).
 *  World: metres, +y up, the cast line at z = 0, the camera looking toward −z. */
import React from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";
import type { BgSet } from "../story/VectorBg";
import { type Atmo, skyOf } from "../story/Atmos";
import { Prop3D, UNIT } from "./extrude";
import { PROP_GEO } from "../puppet/Props";
import { dress3d, placeOf, type Piece3 } from "./dress";

/** a piece (centre x,z, radius r) in front of a lens at p looking at q: the lens inside it, or it on the sight line
 *  short of the subject (same test as cam3.ts blocked) */
export const inWay = (w: { x: number; z: number; r: number }, p: readonly number[], q: readonly number[]) => {
  const dx = q[0]! - p[0]!, dz = q[2]! - p[2]!, L = dx * dx + dz * dz || 1;
  const u = Math.max(0, Math.min(1, ((w.x - p[0]!) * dx + (w.z - p[2]!) * dz) / L));
  const lx = p[0]! - w.x, lz = p[2]! - w.z;
  if (lx * lx + lz * lz < (w.r + 0.6) * (w.r + 0.6)) return true;
  // a piece right in front of the lens, off to one side of the sight line, still fills half the picture (a bush beside a
  // reverse lens covered half the Short at 1:50, the haystack at 1:18, 2026-12-15): anything ahead of the lens and nearer
  // than its own size plus ~1.3 m is out of the shot
  {
    const ahead = ((w.x - p[0]!) * dx + (w.z - p[2]!) * dz) / Math.sqrt(L);
    if (ahead > 0 && lx * lx + lz * lz < (w.r + 1.3) * (w.r + 1.3) && ahead < Math.sqrt(L) - w.r - 0.8) return true;
  }
  if (u > 0.85) return false;
  const cx = p[0]! + dx * u - w.x, cz = p[2]! + dz * u - w.z;
  return cx * cx + cz * cz < (w.r + 0.15) * (w.r + 0.15);
};

/** a piece well short of what the camera looks at that stands big in the picture: tall and near the lens, inside the
 *  frame's width. A khóm tre 4 m in front of a lens 11 m back from the cast covered half the Short at 1:49 (2026-12-15)
 *  without standing on the sight line, so inWay let it through */
export const looms = (p: { kind: string; x: number; z: number; s?: number }, c: { pos: readonly number[]; look: readonly number[]; fov: number }) => {
  const lx = c.look[0]! - c.pos[0]!, lz = c.look[2]! - c.pos[2]!, L = Math.hypot(lx, lz) || 1;
  const dx = p.x - c.pos[0]!, dz = p.z - c.pos[2]!;
  const ahead = (dx * lx + dz * lz) / L, side = Math.abs(dx * lz - dz * lx) / L;
  if (ahead <= 0.2 || ahead > L - 1.5) return false;
  const g = PROP_GEO[p.kind], k = UNIT * (p.s ?? 1);
  const h = (g?.h ?? 400) * k, w = (g?.w ?? 500) * k;
  const half = Math.tan(((c.fov || 35) * Math.PI) / 360);
  // more than ~45% of the frame's height, and some of it inside the frame's width (vertical or not, judged generously)
  return h / (2 * ahead * half) > 0.45 && side - w / 2 < ahead * half * 1.9;
};

/** where a piece stands, as circles for inWay: a long piece (a fence, a wall of bamboo) is a row of circles along its
 *  width, not one big circle at its centre — the end of a fence beside the lens filled a third of the frame (Short 0:37,
 *  2026-12-15) while its centre was far off to the side */
export const spots = (p: { kind: string; x: number; z: number; s?: number; rotY?: number }) => {
  const w = (PROP_GEO[p.kind]?.w ?? 500) * UNIT * (p.s ?? 1);
  if (w < 2.4) return [{ x: p.x, z: p.z, r: (w / 2) * 0.6 }];
  const n = Math.ceil(w / 1.2), c = Math.cos(p.rotY ?? 0), s = Math.sin(p.rotY ?? 0);
  return Array.from({ length: n + 1 }, (_, i) => { const o = -w / 2 + (w * i) / n; return { x: p.x + o * c, z: p.z - o * s, r: 0.45 }; });
};

export type Cam3 = { pos: [number, number, number]; look: [number, number, number]; fov: number; roll?: number };

/** a three.js camera matching a Cam3 (also used outside the canvas to project the cast) */
export function cameraOf(c: Cam3, aspect: number): THREE.PerspectiveCamera {
  const cam = new THREE.PerspectiveCamera(c.fov, aspect, 0.1, 400);
  cam.position.set(...c.pos);
  cam.up.set(Math.sin(((c.roll ?? 0) * Math.PI) / 180), Math.cos(((c.roll ?? 0) * Math.PI) / 180), 0);
  cam.lookAt(new THREE.Vector3(...c.look));
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  return cam;
}
/** world point → pixels */
export function project(cam: THREE.PerspectiveCamera, p: [number, number, number], W: number, H: number): [number, number, number] {
  const v = new THREE.Vector3(...p).project(cam);
  return [(v.x * 0.5 + 0.5) * W, (-v.y * 0.5 + 0.5) * H, v.z];
}

// ── where the set's pieces stand ─────────────────────────────────────────────
/** depth d (0 = horizon … 1 = just behind the cast) → z in metres; x (0–1) spreads wider with distance, like the frame */
export const zOfD = (d: number) => -2.2 - Math.pow(1 - d, 1.2) * 11;
export const xOf = (x: number, d: number) => (x - 0.5) * (10 + (1 - d) * 12);

// ── textures drawn on a canvas (deterministic) ──────────────────────────────
const rnd = (seed: number) => { let s = seed >>> 0 || 1; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const shade = (hex: string, k: number) => { const c = new THREE.Color(hex); const h = { h: 0, s: 0, l: 0 }; c.getHSL(h); c.setHSL(h.h, h.s, Math.max(0, Math.min(1, h.l + k))); return `#${c.getHexString()}`; };
const TEX = new Map<string, THREE.Texture>();
function groundTexture(kind: string, base: string, seed: number): THREE.Texture {
  const key = `${kind}|${base}|${seed}`;
  const hit = TEX.get(key);
  if (hit) return hit;
  const N = 1024, cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const g = cv.getContext("2d")!, r = rnd(seed);
  g.fillStyle = base; g.fillRect(0, 0, N, N);
  if (kind === "paved") {
    // cobbles: rounded stones in rows, ink seams
    const row = 64;
    for (let y = 0; y < N; y += row) {
      let x = -r() * 60;
      while (x < N) {
        const w = 70 + r() * 60;
        g.fillStyle = shade(base, (r() - 0.5) * 0.12);
        g.strokeStyle = shade(base, -0.28); g.lineWidth = 5;
        g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, row - 8, 18); g.fill(); g.stroke();
        g.fillStyle = "rgba(255,255,255,0.12)"; g.beginPath(); g.roundRect(x + 12, y + 9, w * 0.45, 8, 4); g.fill();
        x += w;
      }
    }
  } else if (kind === "boards" || kind === "planks") {
    const row = kind === "boards" ? 64 : 128;
    for (let y = 0; y < N; y += row) {
      g.fillStyle = shade(base, (r() - 0.5) * 0.1); g.fillRect(0, y, N, row);
      g.strokeStyle = shade(base, -0.3); g.lineWidth = 4; g.beginPath(); g.moveTo(0, y); g.lineTo(N, y); g.stroke();
      for (let i = 0; i < 2; i++) { const x = r() * N; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + row); g.stroke(); }
      for (let i = 0; i < 6; i++) { g.strokeStyle = shade(base, -0.1); g.lineWidth = 2; g.beginPath(); const yy = y + 10 + r() * (row - 20); g.moveTo(r() * N, yy); g.lineTo(r() * N, yy + (r() - 0.5) * 6); g.stroke(); }
    }
  } else if (kind === "tiles" || kind === "bricks") {
    const s = kind === "tiles" ? 128 : 64, w = kind === "tiles" ? 128 : 128;
    for (let y = 0; y < N; y += s) for (let x = (kind === "bricks" && (y / s) % 2 ? -w / 2 : 0); x < N; x += w) {
      g.fillStyle = shade(base, (r() - 0.5) * 0.1); g.fillRect(x + 3, y + 3, w - 6, s - 6);
    }
    g.strokeStyle = shade(base, -0.3); g.lineWidth = 6;
    for (let y = 0; y <= N; y += s) { g.beginPath(); g.moveTo(0, y); g.lineTo(N, y); g.stroke(); }
    if (kind === "tiles") for (let x = 0; x <= N; x += w) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, N); g.stroke(); }
  } else if (kind === "plain") {
    for (let i = 0; i < 400; i++) { g.fillStyle = shade(base, (r() - 0.5) * 0.05); g.beginPath(); g.arc(r() * N, r() * N, 20 + r() * 60, 0, 7); g.fill(); }
  } else if (kind === "grass") {
    for (let i = 0; i < 260; i++) { g.fillStyle = shade(base, (r() - 0.5) * 0.08); g.beginPath(); g.ellipse(r() * N, r() * N, 40 + r() * 90, 30 + r() * 60, r() * 3, 0, 7); g.fill(); }
    for (let i = 0; i < 2200; i++) {
      const x = r() * N, y = r() * N, l = 8 + r() * 12;
      g.strokeStyle = shade(base, (r() - 0.4) * 0.14); g.lineWidth = 3;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y - l); g.stroke();
    }
    for (let i = 0; i < 40; i++) { g.fillStyle = r() < 0.5 ? "#FFFFFF" : "#F6D34A"; g.beginPath(); g.arc(r() * N, r() * N, 5, 0, 7); g.fill(); }
  } else if (kind === "sand" || kind === "dirt" || kind === "snow") {
    for (let i = 0; i < 2600; i++) { g.fillStyle = shade(base, (r() - 0.5) * (kind === "snow" ? 0.06 : 0.16)); g.beginPath(); g.ellipse(r() * N, r() * N, 3 + r() * 10, 2 + r() * 5, 0, 0, 7); g.fill(); }
    if (kind === "dirt") for (let i = 0; i < 120; i++) { g.fillStyle = shade(base, -0.18); g.beginPath(); g.ellipse(r() * N, r() * N, 8 + r() * 14, 5 + r() * 8, r() * 3, 0, 7); g.fill(); }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  TEX.set(key, t);
  return t;
}
/** pixel look (2026-12-19): the floors, walls and rugs painted as pixel art on a small canvas with hard (nearest) texels,
 *  so the set has the same pixel grain as the blocky cast. One texel = TEXEL metres on the floor. */
export const TEXEL = 0.026;
const PIX = 64;
function pixelTexture(kind: string, base: string, seed: number): THREE.Texture {
  const key = `pix|${kind}|${base}|${seed}`;
  const hit = TEX.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = cv.height = PIX;
  const g = cv.getContext("2d")!, r = rnd(seed);
  const tone = (k: number) => shade(base, k);
  const px = (x: number, y: number, c: string, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  // a base of 3 tones in single texels
  for (let y = 0; y < PIX; y++) for (let x = 0; x < PIX; x++) px(x, y, tone((Math.floor(r() * 3) - 1) * 0.025));
  if (kind === "gach_bat") {
    // gạch bát: square terracotta tiles in a red-brown, each its own tone, a light grout line, worn corners
    for (let ty = 0; ty < PIX; ty += 16) for (let tx = 0; tx < PIX; tx += 16) {
      const k = (r() - 0.5) * 0.08;
      for (let y = 1; y < 16; y++) for (let x = 1; x < 16; x++) px(tx + x, ty + y, tone(k + (r() < 0.25 ? -0.03 : r() < 0.15 ? 0.03 : 0) + (y > 13 || x > 13 ? -0.04 : y < 3 || x < 3 ? 0.03 : 0)));
      px(tx, ty, tone(0.2), 16, 1); px(tx, ty, tone(0.2), 1, 16);
      if (r() < 0.4) px(tx + 2 + Math.floor(r() * 10), ty + 2 + Math.floor(r() * 10), tone(k - 0.1), 2, 1);
    }
  } else if (kind === "tiles") {
    // gạch bông: patterned cement tiles: a border, a four-petal flower in the middle in a second colour
    const acc = shade(base, -0.28), acc2 = "#B8553E";
    for (let ty = 0; ty < PIX; ty += 16) for (let tx = 0; tx < PIX; tx += 16) {
      px(tx, ty, tone(-0.16), 16, 1); px(tx, ty, tone(-0.16), 1, 16);
      px(tx + 2, ty + 2, acc, 12, 1); px(tx + 2, ty + 13, acc, 12, 1); px(tx + 2, ty + 2, acc, 1, 12); px(tx + 13, ty + 2, acc, 1, 12);
      px(tx + 7, ty + 4, acc2, 2, 3); px(tx + 7, ty + 9, acc2, 2, 3); px(tx + 4, ty + 7, acc2, 3, 2); px(tx + 9, ty + 7, acc2, 3, 2);
      px(tx + 7, ty + 7, "#E9D9A8", 2, 2);
    }
  } else if (kind === "boards" || kind === "planks") {
    for (let y = 0; y < PIX; y += 5) {
      let x = -Math.floor(r() * 16);
      while (x < PIX) {
        const len = 14 + Math.floor(r() * 16), k = (r() - 0.5) * 0.1;
        for (let yy = 1; yy < 5; yy++) for (let xx = 0; xx < len; xx++) px(x + xx, y + yy, tone(k + (r() < 0.2 ? -0.04 : 0) + (yy === 1 ? 0.03 : 0)));
        px(x + len - 1, y, tone(-0.13), 1, 5);
        x += len;
      }
      px(0, y, tone(-0.14), PIX, 1);
    }
  } else if (kind === "bricks") {
    px(0, 0, tone(0.16), PIX, PIX);  // mortar
    for (let y = 0; y < PIX; y += 6) for (let x = (y / 6) % 2 ? -6 : 0; x < PIX; x += 12) {
      const k = (r() - 0.5) * 0.12;
      for (let yy = 1; yy < 6; yy++) for (let xx = 1; xx < 12; xx++) px(x + xx, y + yy, tone(k + (r() < 0.2 ? -0.04 : 0)));
    }
  } else if (kind === "paved") {
    for (let y = 0; y < PIX; y += 8) for (let x = (y / 8) % 2 ? -5 : 0; x < PIX; x += 10) {
      const k = (r() - 0.5) * 0.12;
      for (let yy = 1; yy < 7; yy++) for (let xx = 1; xx < 9; xx++) if (!((xx === 1 || xx === 8) && (yy === 1 || yy === 6))) px(x + xx, y + yy, tone(k + (yy === 1 ? 0.05 : yy === 6 ? -0.05 : 0)));
    }
  } else if (kind === "grass") {
    // soft patches of lighter and darker turf first (the field read as one flat sheet, 2026-12-19), then blades
    for (let i = 0; i < 26; i++) {
      const cx = Math.floor(r() * PIX), cy = Math.floor(r() * PIX), rr = 2 + Math.floor(r() * 4), k = r() < 0.5 ? -0.045 : 0.04;
      for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y <= rr * rr && r() < 0.8) px((cx + x + PIX) % PIX, (cy + y + PIX) % PIX, tone(k + (Math.floor(r() * 3) - 1) * 0.015));
    }
    for (let i = 0; i < 90; i++) { const x = Math.floor(r() * PIX), y = Math.floor(r() * PIX); px(x, y, tone(0.1)); px(x, y + 1, tone(0.04)); px(x, y + 2, tone(-0.06)); }
    for (let i = 0; i < 500; i++) { const x = Math.floor(r() * PIX), y = Math.floor(r() * PIX); px(x, y, tone(0.07)); px(x, y + 1, tone(-0.05)); }
    for (let i = 0; i < 14; i++) px(Math.floor(r() * PIX), Math.floor(r() * PIX), r() < 0.5 ? "#F4F0E0" : "#F2CE4A");
  } else if (kind === "sand" || kind === "dirt" || kind === "snow" || kind === "plain") {
    for (let i = 0; i < 260; i++) px(Math.floor(r() * PIX), Math.floor(r() * PIX), tone(r() < 0.5 ? -0.06 : 0.05));
    if (kind === "dirt") for (let i = 0; i < 18; i++) { const x = Math.floor(r() * PIX), y = Math.floor(r() * PIX); px(x, y, tone(0.12)); px(x, y + 1, tone(-0.14)); }
  } else if (kind === "rug") {
    // a woven rug: a two-line border and a diamond row
    for (let y = 0; y < PIX; y++) for (let x = 0; x < PIX; x++) if ((x + y) % 8 === 0 || (x - y + 64) % 8 === 0) px(x, y, tone(-0.1));
    px(0, 0, "#E9D9A8", PIX, 2); px(0, PIX - 2, "#E9D9A8", PIX, 2);
  } else if (kind === "lime") {
    // lime-washed plaster: soft blotches of tone, a few hairline cracks
    for (let i = 0; i < 40; i++) { const x = Math.floor(r() * PIX), y = Math.floor(r() * PIX), w = 2 + Math.floor(r() * 5); px(x, y, tone(r() < 0.5 ? 0.04 : -0.04), w, 1 + Math.floor(r() * 3)); }
    for (let i = 0; i < 3; i++) { let x = Math.floor(r() * PIX), y = Math.floor(r() * PIX); for (let j = 0; j < 5; j++) { px(x, y, tone(-0.12)); x += r() < 0.5 ? 1 : 0; y += 1; } }
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  TEX.set(key, t);
  return t;
}
/** a whole rug in pixels, sized to the rug (a border all round, a field of diamonds, a medallion in the middle) */
function pixelRug(base: string, w: number, h: number, seed: number): THREE.Texture {
  const W = Math.round(w / TEXEL), H = Math.round(h / TEXEL);
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!, r = rnd(seed);
  const px = (x: number, y: number, c: string, ww = 1, hh = 1) => { g.fillStyle = c; g.fillRect(x, y, ww, hh); };
  const cream = "#EAD9B0", dark = shade(base, -0.2), red = "#B8483A";
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) px(x, y, shade(base, (Math.floor(r() * 3) - 1) * 0.02));
  // border bands
  px(0, 0, dark, W, H); px(3, 3, cream, W - 6, H - 6); px(5, 5, red, W - 10, H - 10); px(9, 9, cream, W - 18, H - 18);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const inBand = x >= 5 && x < W - 5 && y >= 5 && y < H - 5 && !(x >= 9 && x < W - 9 && y >= 9 && y < H - 9);
    if (inBand && (x + y) % 6 === 0) px(x, y, cream);
  }
  px(11, 11, base, W - 22, H - 22);
  for (let y = 11; y < H - 11; y++) for (let x = 11; x < W - 11; x++) {
    const u = (x - 11) % 12, v = (y - 11) % 12;
    if (Math.abs(u - 6) + Math.abs(v - 6) === 5) px(x, y, dark);
    else if (u === 6 && v === 6) px(x, y, cream);
    else if (r() < 0.06) px(x, y, shade(base, -0.06));
  }
  // the medallion
  const cx = Math.floor(W / 2), cy = Math.floor(H / 2), R = Math.floor(Math.min(W, H) * 0.22);
  for (let y = -R; y <= R; y++) for (let x = -R * 1.4; x <= R * 1.4; x++) {
    const d = Math.abs(x) / 1.4 + Math.abs(y);
    if (d <= R) px(cx + Math.round(x), cy + y, d > R - 2 ? cream : d > R - 4 ? red : d < 3 ? cream : shade(base, -0.12));
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestMipmapLinearFilter; t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
/** sun through a window, laid on the floor: four bright panes in a frame (additive, so it brightens what it falls on) */
let PANES: THREE.Texture | null = null;
function paneTexture(): THREE.Texture {
  if (PANES) return PANES;
  const cv = document.createElement("canvas");
  cv.width = 40; cv.height = 40;
  const g = cv.getContext("2d")!;
  g.fillStyle = "#000"; g.fillRect(0, 0, 40, 40);
  g.fillStyle = "#FFFFFF";
  for (const [x, y] of [[2, 2], [21, 2], [2, 21], [21, 21]]) g.fillRect(x!, y!, 17, 17);
  g.fillStyle = "#000"; for (let i = 0; i < 4; i++) { g.fillRect(2 + i * 5 + 2, 2, 1, 36); g.fillRect(21 + i * 5 - 1, 2, 1, 36); }  // the bars of a Northern window
  PANES = new THREE.CanvasTexture(cv);
  PANES.magFilter = THREE.NearestFilter;
  return PANES;
}
/** pixel look at night: the sky in a few hard colour bands (dithered where they meet), pixel stars that twinkle in two
 *  sizes, and a pixel moon with its craters and a ring of lighter sky round it. Square texels for the frame's own shape */
function pixelNightSky(top: string, bottom: string, w: number, h: number, seed: number, tall: boolean): THREE.Texture {
  const W = Math.max(40, Math.round(w / 10)), H = Math.max(40, Math.round(h / 10));
  const key = `pxsky|${top}|${bottom}|${W}|${H}|${seed}`;
  const hit = TEX.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = W; cv.height = H;
  const g = cv.getContext("2d")!, r = rnd(seed * 7 + 3);
  const a = new THREE.Color(top), b = new THREE.Color(bottom), BANDS = 7;
  for (let y = 0; y < H; y++) {
    const u = y / (H - 1), band = Math.min(BANDS - 1, Math.floor(u * BANDS)), frac = u * BANDS - band;
    for (let x = 0; x < W; x++) {
      // ordered dither between a band and the next across the last third of the band
      const next = frac > 0.66 && ((x + y) % 2 === 0) ? 1 : 0;
      const c = a.clone().lerp(b, Math.min(1, (band + next) / (BANDS - 1)));
      g.fillStyle = `#${c.getHexString()}`; g.fillRect(x, y, 1, 1);
    }
  }
  // stars: more near the top, none in the haze at the horizon
  for (let i = 0; i < W * H * 0.006; i++) {
    const x = Math.floor(r() * W), y = Math.floor(Math.pow(r(), 1.6) * H * 0.62);
    const big = r() < 0.08;
    g.fillStyle = r() < 0.2 ? "#FFF1C4" : "#E8EEFF";
    g.globalAlpha = 0.45 + r() * 0.55;
    g.fillRect(x, y, 1, 1);
    if (big) { g.globalAlpha *= 0.5; g.fillRect(x - 1, y, 1, 1); g.fillRect(x + 1, y, 1, 1); g.fillRect(x, y - 1, 1, 1); g.fillRect(x, y + 1, 1, 1); }
  }
  g.globalAlpha = 1;
  // the moon, clear of the captions (high in a wide frame, lower in a tall one)
  const mx = Math.round(W * (seed % 2 ? 0.8 : 0.2)), my = Math.round(H * (tall ? 0.34 : 0.2)), R = Math.max(3, Math.round(Math.min(W, H) * 0.07));
  for (let y = -R * 2; y <= R * 2; y++) for (let x = -R * 2; x <= R * 2; x++) {
    const d = Math.hypot(x, y);
    if (d > R && d <= R * 2 && ((x + y) % 2 === 0 || d < R * 1.4)) { g.fillStyle = `rgba(200,215,255,${(0.16 * (1 - (d - R) / R)).toFixed(3)})`; g.fillRect(mx + x, my + y, 1, 1); }
  }
  for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
    if (Math.hypot(x, y) > R + 0.2) continue;
    const edge = Math.hypot(x, y) > R - 1.2, lit = x - y > -R * 0.4;
    g.fillStyle = edge ? "#D9D4BE" : lit ? "#FBF6DC" : "#EAE3C4";
    g.fillRect(mx + x, my + y, 1, 1);
  }
  for (const [cx, cy, cr] of [[-0.35, -0.2, 0.22], [0.3, 0.25, 0.17], [0.05, -0.45, 0.12], [-0.1, 0.4, 0.1]] as const) {
    const rr = Math.max(1, Math.round(R * cr));
    for (let y = -rr; y < rr; y++) for (let x = -rr; x < rr; x++) if (x * x + y * y < rr * rr) { g.fillStyle = "#D6CFAE"; g.fillRect(mx + Math.round(cx * R) + x, my + Math.round(cy * R) + y, 1, 1); }
  }
  const t = new THREE.CanvasTexture(cv);
  t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  TEX.set(key, t);
  return t;
}
function skyTexture(top: string, bottom: string): THREE.Texture {
  const key = `sky|${top}|${bottom}`;
  const hit = TEX.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = 4; cv.height = 512;
  const g = cv.getContext("2d")!, gr = g.createLinearGradient(0, 0, 0, 512);
  gr.addColorStop(0, top); gr.addColorStop(1, bottom);
  g.fillStyle = gr; g.fillRect(0, 0, 4, 512);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  TEX.set(key, t);
  return t;
}

// ── light by time of day / weather ──────────────────────────────────────────
const SUN: Record<Atmo["time"], { elev: number; color: string; k: number; amb: string; ambK: number }> = {
  dawn: { elev: 9, color: "#FFC9A0", k: 1.6, amb: "#A8B0D8", ambK: 1.15 },
  morning: { elev: 34, color: "#FFF4DC", k: 2.6, amb: "#BFD8F0", ambK: 1.1 },
  noon: { elev: 68, color: "#FFFFF4", k: 3.0, amb: "#CFE4F8", ambK: 1.2 },
  afternoon: { elev: 38, color: "#FFE6B8", k: 2.6, amb: "#D8D0C0", ambK: 1.0 },
  sunset: { elev: 8, color: "#FFAA60", k: 2.2, amb: "#D8A8B8", ambK: 1.25 },
  dusk: { elev: 7, color: "#F0A0A8", k: 1.4, amb: "#8A84B8", ambK: 1.15 },
  night: { elev: 42, color: "#B0C4FF", k: 0.8, amb: "#55669A", ambK: 0.85 },
};
export function sunDir(a: Atmo, seed: number): THREE.Vector3 {
  const s = SUN[a.time], side = seed % 2 === 0 ? -1 : 1;
  const el = (s.elev * Math.PI) / 180, az = side * (a.time === "noon" ? 0.25 : 0.9);
  return new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el) * 0.6 - 0.4).normalize();
}

export const SetLights: React.FC<{ a: Atmo; seed: number; flash: number; room?: boolean }> = ({ a, seed, flash, room }) => {
  const s = SUN[a.time];
  const over = a.weather === "cloudy" || a.weather === "rain" || a.weather === "storm" || a.weather === "snow" || a.weather === "fog";
  const direct = room ? (a.time === "night" ? 0.9 : 1.6) : s.k * (a.weather === "storm" ? 0.18 : over ? 0.3 : 1);
  const amb = s.ambK * (over ? 1.25 : 1) + flash * 3;
  const dir = sunDir(a, seed).multiplyScalar(30);
  const light = React.useMemo(() => {
    const l = new THREE.DirectionalLight();
    l.castShadow = true;
    l.shadow.mapSize.set(2048, 2048);
    const c = l.shadow.camera as THREE.OrthographicCamera;
    c.left = -18; c.right = 18; c.top = 18; c.bottom = -18; c.near = 1; c.far = 90;
    l.shadow.bias = -0.0006; l.shadow.normalBias = 0.02;
    l.shadow.radius = 6;
    return l;
  }, []);
  light.color.set(s.color);
  light.intensity = direct;
  if (room) dir.set(seed % 2 ? 7 : -7, 12, 10);
  light.position.set(dir.x, dir.y, dir.z - 6);
  light.target.position.set(0, 0, -6);
  light.shadow.radius = over ? 14 : 5;
  return (
    <>
      <primitive object={light} />
      <primitive object={light.target} />
      <hemisphereLight args={[s.amb, "#6A5A48", amb]} />
      {/* fill from the camera side: a low or back-lit sun never leaves the faces of the set black */}
      <directionalLight position={[0, 8, 30]} color={s.amb} intensity={room ? 0.3 : a.time === "night" ? 0.35 : s.elev < 12 ? 0.9 : 0.45} />
    </>
  );
};

// ── lamps that light the set at night ───────────────────────────────────────
/** pieces that give light after dark, and where on them the light sits (share of their height) */
const LIT: [RegExp, number, string][] = [
  [/street-light|lamp-post|streetlamp|street-lamp|lamp/, 0.92, "#FFD38A"],
  [/lantern|den-long/, 0.6, "#FFB060"],
  [/neon|sign|kiosk|vending|atm|store-front|shop/, 0.7, "#FFE8C0"],
  [/stove|grill|campfire|bonfire|fire|torch|brazier/, 0.35, "#FF9A4A"],
  [/window/, 0.55, "#FFD9A0"],
];
export function lightOf(kind: string): { y: number; color: string } | null {
  for (const [re, y, color] of LIT) if (re.test(kind)) return { y, color };
  return null;
}
let HALO: THREE.Texture | null = null;
function haloTexture(): THREE.Texture {
  if (HALO) return HALO;
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const g = cv.getContext("2d")!, gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.18, "rgba(255,255,255,0.55)"); gr.addColorStop(0.5, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  HALO = new THREE.CanvasTexture(cv);
  return HALO;
}
/** after dark: each lamp of the set casts a warm pool of light (the nearest few as real point lights) and wears a halo */
const NightLamps: React.FC<{ pieces: { kind: string; x: number; z: number; s?: number }[]; cam: Cam3; k: number; t: number }> = ({ pieces, cam, k, t }) => {
  const lamps = pieces.map((p) => ({ p, l: lightOf(p.kind) })).filter((q) => q.l).map(({ p, l }) => {
    const h = (PROP_GEO[p.kind]?.h ?? 400) * UNIT * (p.s ?? 1);
    return { x: p.x, z: p.z, y: Math.max(0.3, h * l!.y), color: l!.color, fire: /stove|grill|fire|torch|brazier/.test(p.kind) };
  });
  const near = [...lamps].sort((a, b) => Math.hypot(a.x - cam.pos[0], a.z - cam.pos[2]) - Math.hypot(b.x - cam.pos[0], b.z - cam.pos[2])).slice(0, 6);
  const halo = haloTexture();
  return (
    <>
      {near.map((l, i) => {
        const fl = l.fire ? 0.85 + 0.15 * Math.sin(t * 13 + i * 2.1) * Math.sin(t * 7.3 + i) : 1;
        return <pointLight key={`l${i}`} position={[l.x, l.y, l.z + 0.15]} color={l.color} intensity={k * fl * (l.fire ? 6 : 14)} distance={l.fire ? 5 : 9} decay={1.6} />;
      })}
      {lamps.map((l, i) => (
        <sprite key={`h${i}`} position={[l.x, l.y, l.z + 0.2]} scale={[l.fire ? 1.4 : 1.9, l.fire ? 1.4 : 1.9, 1]}>
          <spriteMaterial map={halo} color={l.color} transparent opacity={0.55 * k} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
        </sprite>
      ))}
    </>
  );
};

/** rice paddies around a dyke path: flat squares of young rice (rows of tufts drawn in a canvas texture) cut by dykes */
const Paddies: React.FC<{ seed: number; water: boolean }> = ({ seed, water }) => {
  const tex = React.useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 256;
    const g = cv.getContext("2d")!;
    g.fillStyle = water ? "#7FA8A0" : "#8DB860"; g.fillRect(0, 0, 256, 256);
    for (let y = 8; y < 256; y += 16) for (let x = 6 + ((y / 16) % 2) * 8; x < 256; x += 16) {
      g.strokeStyle = "#4E8A3A"; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(x, y + 5); g.lineTo(x - 3, y - 4); g.moveTo(x, y + 5); g.lineTo(x + 3, y - 5); g.moveTo(x, y + 5); g.lineTo(x, y - 6); g.stroke();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 6);
    return t;
  }, [water]);
  React.useEffect(() => () => tex.dispose(), [tex]);
  const r = rnd(seed * 13 + 5);
  const cells: [number, number, number, number][] = [];
  for (let gx = -5; gx <= 5; gx++) for (let gz = 0; gz < 5; gz++) {
    const x = gx * 7 + (r() - 0.5) * 0.6, z = -3.5 - gz * 7, w = 6.4, d = 6.4;
    if (Math.abs(x) < 4.5 && z > -9) continue; // the dyke path the cast stands on
    cells.push([x, z - d / 2, w, d]);
  }
  return (
    <group>
      {cells.map(([x, z, w, d], i) => (
        <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.02, z]} receiveShadow>
          <planeGeometry args={[w, d]} /><meshStandardMaterial map={tex} roughness={water ? 0.3 : 0.95} />
        </mesh>
      ))}
    </group>
  );
};

/** the whole set: sky, fog, ground, far band, pieces */
export const Set3D: React.FC<{ set: BgSet; a: Atmo; cam: Cam3; t?: number; flash?: number; extra?: React.ReactNode; hideCams?: { pos: readonly number[]; look: readonly number[]; fov: number }[];
  /** the pixel look (blocky/pixel.ts): pixel-art floors / walls / rug and texel-shaded pieces without ink lines */
  pixel?: boolean }> = ({ set, a, cam, t = 0, flash = 0, extra, hideCams, pixel = false }) => {
  const { camera, scene, size } = useThree();
  const [top, bottom] = skyOf(a, set.skyTop ?? set.sky);
  const seed = set.seed ?? 1;
  // the canvas camera follows the shot
  const c = cameraOf(cam, size.width / size.height);
  // a reverse angle (the lens behind the cast, among the houses and trees of the set): what stands in front of the lens
  // is taken out of that shot, as a film crew would move it (cam3.ts takes reverse shots even where the set is dense)
  const clear = true;
  (camera as THREE.PerspectiveCamera).fov = c.fov;
  camera.position.copy(c.position);
  camera.up.copy(c.up);
  camera.quaternion.copy(c.quaternion);
  (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  const pxNight = pixel && set.mode !== "in" && a.time === "night" && !(set as { undersea?: boolean }).undersea && a.weather !== "rain" && a.weather !== "storm" && a.weather !== "fog";
  scene.background = set.mode === "in" ? new THREE.Color(set.wall ?? "#D8C8A8") : (set as { undersea?: boolean }).undersea ? skyTexture("#12456E", "#3F93BE")
    : pxNight ? pixelNightSky(top, bottom, size.width, size.height, seed, size.height > size.width) : skyTexture(top, bottom);
  const sea = (set as { undersea?: boolean }).undersea;
  const fogK = sea ? 0.3 : a.weather === "fog" ? 0.62 : a.weather === "rain" || a.weather === "storm" ? 0.75 : a.weather === "snow" ? 0.75 : 1;
  scene.fog = set.mode === "in" ? null : new THREE.Fog(new THREE.Color(sea ? "#2F7FAE" : bottom), 26 * fogK, 110 * fogK);
  const own3 = set.pieces.map((p) => p.kind).join(" ");
  const site = /crane-mast-base|rebar-bundles|bamboo-scaffold|brick-pallet|construction-hoarding|mortar-tray|site-worker-shack/.test(own3);
  const concrete = set.mode === "in" && /sewing-line-row|conveyor-belt|hydraulic-press|forklift|pallet-racking|car-wash|fire-station|firefighter/.test(own3);
  const tiled = set.mode === "in" && /checkin-counter|security-arch|hospital|iv-stand|office|filing-cabinet|convenience-shelf|drinks-fridge|supermarket|checkout|water-cooler|medical/.test(set.pieces.map((p) => p.kind).join(" "));
  const heaven = /heaven-court|but-apparition-cloud|moon-rabbit-pounding/.test(own3);
  const shore = set.mode !== "in" && set.groundKind !== "sand" && placeOf(set) === "beach";
  const gk = heaven ? "plain" : site ? "dirt" : concrete ? "plain" : shore ? "sand" : set.mode === "in" ? (tiled || set.floorKind === "tiles" || set.floorKind === "flags" ? "tiles" : set.floorKind === "tatami" ? "tiles" : set.floorKind === "carpet" || set.floorKind === "earth" ? "dirt" : "boards") : ["station", "harbour", "street", "market"].includes(placeOf(set)) && set.groundKind !== "sand" && set.groundKind !== "snow" ? "paved" : set.groundKind ?? "grass";
  const gBase = heaven ? "#F3EEF6" : site ? "#B39A72" : concrete ? "#A8A79F" : shore ? "#E2CFA0" : set.mode === "in" ? (tiled ? "#D6D2C8" : set.floor ?? "#B08A60") : ["station", "harbour", "street", "market"].includes(placeOf(set)) && set.groundKind !== "paved" && set.groundKind !== "sand" && set.groundKind !== "snow" ? "#BDB6A8" : set.ground ?? "#8DBA6A";
  // pixel look: an earth floor indoors becomes the red gạch bát of an old Northern house (the brown earth with dark
  // blotches read as a dirty floor / holes)
  // and a village yard paved outdoors is a red-brick courtyard (sân gạch), not the grey cobbles of a town street
  const yard = set.mode !== "in" && gk === "paved" && !["station", "harbour", "street", "market"].includes(placeOf(set));
  // (the yard is a brick square round the cast; the land beyond it is grass)
  const pk = set.mode === "in" && gk === "dirt" ? "gach_bat" : yard ? "grass" : gk;
  const pBase = pk === "gach_bat" ? "#B5603E" : yard ? "#7FA850" : gBase;
  const yardTex = React.useMemo(() => {
    if (!pixel || !yard) return null;
    const t = pixelTexture("bricks", "#B0583A", seed + 5).clone(); t.needsUpdate = true; t.repeat.set(16 / (PIX * TEXEL), 12 / (PIX * TEXEL)); return t;
  }, [pixel, yard, seed]);
  React.useEffect(() => () => yardTex?.dispose(), [yardTex]);
  const tex = React.useMemo(() => {
    if (pixel) { const t = pixelTexture(pk, pBase, seed).clone(); t.needsUpdate = true; const n = 220 / (PIX * TEXEL); t.repeat.set(n, n); return t; }
    const t = groundTexture(gk, gBase, seed).clone(); t.needsUpdate = true; const n = gk === "paved" ? 40 : gk === "boards" || gk === "tiles" ? 40 : 9; t.repeat.set(n, n); return t;
  }, [gk, gBase, seed, pixel, pk, pBase]);
  const night = a.time === "night";
  const lampK = night ? 1 : a.time === "dusk" ? 0.6 : a.weather === "storm" ? 0.45 : 0;
  const dressed = React.useMemo(() => dress3d(set), [set]);
  const hc = hideCams?.length ? hideCams : [cam];
  const blocks = (p: { kind: string; x: number; z: number; s?: number; rotY?: number }) => hc.some((c) => looms(p, c) || spots(p).some((w) => inWay(w, c.pos, c.look)));
  const room = dressed.place === "room";
  const wallTex = React.useMemo(() => {
    if (!room) return null;
    const k = set.wallKind === "planks" ? "planks" : set.wallKind === "bricks" ? "bricks" : set.wallKind === "stone" || set.wallKind === "rock" ? "paved" : "plain";
    if (pixel) { const w = pixelTexture(k === "plain" ? "lime" : k, set.wall ?? "#D8C8A8", seed + 3).clone(); w.needsUpdate = true; w.repeat.set(11 / (PIX * TEXEL), 5.2 / (PIX * TEXEL)); return w; }
    const w = groundTexture(k, set.wall ?? "#D8C8A8", seed + 3).clone(); w.needsUpdate = true; w.repeat.set(4, 1.6); return w;
  }, [room, set.wallKind, set.wall, seed, pixel]);
  const rugTex = React.useMemo(() => {
    if (!pixel || !room) return null;
    return pixelRug((set as { rug?: string }).rug ?? (set.style === "modern" ? "#C9B79A" : "#A8503A"), 4.9, 2.9, seed + 9);
  }, [pixel, room, set, seed]);
  React.useEffect(() => () => rugTex?.dispose(), [rugTex]);
  // the clones own their GPU copy (the canvas under them is shared): freed when the set changes or the beat ends
  React.useEffect(() => () => tex.dispose(), [tex]);
  React.useEffect(() => () => wallTex?.dispose(), [wallTex]);
  const far = React.useMemo(() => {
    // the far tree line / village on the horizon, behind the dressed set
    if (room || heaven) return [];
    const snowy = set.groundKind === "snow" || a.weather === "snow";
    const ft = (set.farTrees ?? []).filter((k) => !snowy || /pine|fir|spruce|birch|cypress|poplar|snow|bare|larch/.test(k));
    const kinds = [...(snowy && !ft.length ? ["snow-pine", "pine-tree"] : ft), ...(set.farHouses ?? [])];
    const r = rnd(seed * 31 + 7);
    return Array.from({ length: kinds.length ? 22 : 0 }, (_, i) => ({ kind: kinds[Math.floor(r() * kinds.length)]!, x: -60 + i * 5.6 + r() * 2, z: -34 - r() * 8, s: 1.4 + r() * 0.6, v: Math.floor(r() * 4) }));
  }, [room, heaven, set.farTrees, set.farHouses, set.groundKind, a.weather, seed]);
  // the other side of the place, for reverse angles (a camera that turns round to look back past the cast): the same
  // place's pieces laid out again far behind the usual camera (z >= 14, past any front camera), mirrored and turned, with
  // a far tree line of its own — so a reverse shot has a real background and never an empty field
  const backside = React.useMemo(() => {
    if (room || heaven || set.mode === "in") return [] as Piece3[];
    const near = dressed.pieces.filter((p) => p.z < -1.5 && p.z > -18 && !p.glow);
    const back = near.map((p, i) => ({ ...p, x: -p.x * 1.15 + ((i % 3) - 1) * 1.3, z: 14 + (-p.z - 1.5) * 1.1, rotY: (p.rotY ?? 0) + Math.PI, v: (p.v ?? 0) + 3, flip: !p.flip }));
    return [...back, ...far.map((p): Piece3 => ({ ...p, z: -p.z + 6, x: -p.x, rotY: Math.PI }))] as Piece3[];
  }, [room, heaven, set.mode, dressed, far]);
  return (
    <>
      <SetLights a={a} seed={seed} flash={flash} room={room} />
      {backside.map((p, i) => <Prop3D key={`bk${i}`} kind={p.kind} v={p.v} night={night} flip={p.flip} scale={p.s ?? 1} position={[p.x, p.y ?? 0, p.z]} rotY={p.rotY ?? 0} t={0} pixel={pixel} />)}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -30]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial map={tex} roughness={a.weather === "rain" || a.weather === "storm" ? 0.35 : 0.95} metalness={0} />
      </mesh>
      {yardTex && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, -2]} receiveShadow><planeGeometry args={[16, 12]} /><meshStandardMaterial map={yardTex} roughness={0.95} /></mesh>
          {/* a kerb of bricks set on edge round the yard */}
          {[[0, -8, 16.3, 0.25], [0, 4, 16.3, 0.25], [-8, -2, 0.25, 12.3], [8, -2, 0.25, 12.3]].map(([x, z, w, d], i) => (
            <mesh key={i} position={[x!, 0.04, z!]} receiveShadow castShadow><boxGeometry args={[w!, 0.08, d!]} /><meshStandardMaterial color="#8E4430" roughness={1} /></mesh>
          ))}
        </group>
      )}
      {dressed.place === "river" && (
        <group>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -15]} receiveShadow>
            <planeGeometry args={[300, 21]} />
            <meshStandardMaterial color={set.water ?? "#5F9FB0"} roughness={0.18} metalness={0.15} />
          </mesh>
          {/* the bank edge: a band of mud where the grass meets the water */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -4.3]}><planeGeometry args={[300, 0.8]} /><meshStandardMaterial color="#8A7454" roughness={1} /></mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[((i * 7.3 + t * 0.6) % 40) - 20, 0.035, -7 - i * 2.4]}>
              <planeGeometry args={[2.2 + (i % 3), 0.06]} /><meshBasicMaterial color="#DDEFF4" transparent opacity={0.6} />
            </mesh>
          ))}
        </group>
      )}
      {dressed.place === "harbour" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, -40]} receiveShadow>
          <planeGeometry args={[300, 71]} /><meshStandardMaterial color={set.water ?? "#3F7E96"} roughness={0.15} metalness={0.2} />
        </mesh>
      )}
      {dressed.place === "station" && (
        // the track: ballast, sleepers, two rails along x behind the platform
        <group position={[0, 0, -6.6]}>
          <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[200, 3.2]} /><meshStandardMaterial color="#8A847A" roughness={1} /></mesh>
          {Array.from({ length: 90 }, (_, i) => (
            <mesh key={i} position={[-90 + i * 2, 0.07, 0]} receiveShadow castShadow><boxGeometry args={[0.35, 0.08, 2.6]} /><meshStandardMaterial color="#5A4636" roughness={0.9} /></mesh>
          ))}
          {[-0.72, 0.72].map((z) => (
            <mesh key={z} position={[0, 0.16, z]} castShadow><boxGeometry args={[200, 0.12, 0.09]} /><meshStandardMaterial color="#9AA0A6" roughness={0.35} metalness={0.7} /></mesh>
          ))}
          {/* the platform edge the cast stands on */}
          <mesh position={[0, 0.03, 1.9]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[200, 0.3]} /><meshStandardMaterial color="#F2C94C" roughness={0.8} /></mesh>
        </group>
      )}
      {dressed.place === "field" && <Paddies seed={seed} water={a.weather === "rain" || a.weather === "storm"} />}
      {dressed.place === "beach" && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -60]}>
          <planeGeometry args={[400, 90]} />
          <meshStandardMaterial color={set.water ?? "#4FA8C8"} roughness={0.25} metalness={0.1} />
        </mesh>
      )}
      {room && wallTex && (
        <group>
          <mesh position={[0, 2.6, -4.8]} receiveShadow><planeGeometry args={[11, 5.2]} /><meshStandardMaterial map={wallTex} roughness={0.9} /></mesh>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * 5.5, 2.6, -0.8]} rotation={[0, -sx * Math.PI / 2, 0]} receiveShadow><planeGeometry args={[8, 5.2]} /><meshStandardMaterial map={wallTex} roughness={0.9} /></mesh>
          ))}
          <mesh position={[0, 0.12, -4.75]}><boxGeometry args={[11, 0.24, 0.06]} /><meshStandardMaterial color={set.trim ?? "#5A4030"} /></mesh>
          {/* the painted dado of a lime-washed room (a darker band up to ~1.1 m, a thin line on top): the wall reads in layers */}
          <mesh position={[0, 0.58, -4.77]}><planeGeometry args={[11, 1.16]} /><meshStandardMaterial color={new THREE.Color(set.wall ?? "#D8C8A8").multiplyScalar(0.72)} roughness={0.95} /></mesh>
          <mesh position={[0, 1.17, -4.765]}><boxGeometry args={[11, 0.05, 0.03]} /><meshStandardMaterial color={set.trim ?? "#7A5A3A"} /></mesh>
          {[-1, 1].map((sx) => <mesh key={`d${sx}`} position={[sx * 5.49, 0.58, -0.8]} rotation={[0, -sx * Math.PI / 2, 0]}><planeGeometry args={[8, 1.16]} /><meshStandardMaterial color={new THREE.Color(set.wall ?? "#D8C8A8").multiplyScalar(0.72)} roughness={0.95} /></mesh>)}
          {/* pixel look: the morning / afternoon sun through a barred window, lying on the floor beside the cast */}
          {pixel && a.time !== "night" && a.time !== "dusk" && (
            <mesh position={[(set.lightSide ?? 1) * 2.3, 0.012, 0.9]} rotation={[-Math.PI / 2, 0, (set.lightSide ?? 1) * 0.35]}>
              <planeGeometry args={[1.7, 1.7]} />
              <meshBasicMaterial map={paneTexture()} color={a.time === "sunset" || a.time === "afternoon" ? "#FFB070" : "#FFE2A8"} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
            </mesh>
          )}
          {/* a rug under the cast: anchors the people in the room */}
          <mesh position={[0, 0.006, -1.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[5.4, 3.4]} /><meshStandardMaterial color={set.trim ?? "#7A3A2E"} roughness={1} /></mesh>
          <mesh position={[0, 0.008, -1.3]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow><planeGeometry args={[4.9, 2.9]} />{rugTex ? <meshStandardMaterial map={rugTex} roughness={1} /> : <meshStandardMaterial color={(set as { rug?: string }).rug ?? (set.style === "modern" ? "#C9B79A" : "#A8503A")} roughness={1} />}</mesh>
        </group>
      )}
      {/* far pieces hold still: their motion is invisible at that distance and every moving step rebuilds the piece */}
      {/* hidden for the whole line or not at all (hideCams: the lens over the line, story/StoryVideo): never blinking mid-pan */}
      {far.filter((p) => !(clear && blocks(p))).map((p, i) => <Prop3D key={`f${i}`} kind={p.kind} v={p.v} night={night} position={[p.x, 0, p.z]} scale={p.s} t={0} pixel={pixel} />)}
      {dressed.pieces.filter((p) => !(clear && blocks(p))).map((p, i) => (
        <Prop3D key={i} kind={p.kind} v={p.v} night={night} flip={p.flip} scale={p.s ?? 1} position={[p.x, p.y ?? 0, p.z]} rotY={p.rotY ?? 0} t={t} glow={p.glow} pixel={pixel} />
      ))}
      {lampK > 0 && <NightLamps pieces={dressed.pieces} cam={cam} k={lampK} t={t} />}
      {extra}
    </>
  );
};
