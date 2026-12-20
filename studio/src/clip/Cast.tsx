import { hashStr } from "../puppet/gen/core";
import React from "react";
import { Img, interpolate, spring, staticFile } from "remotion";
import type { CastMember, ClipBeat } from "./types";
import { KitFigure } from "../story/KitFigure";
import type { Spec } from "../puppet/Character";
import { HeldItem, PROP_GEO, SceneProp } from "../puppet/Props";
import { FACE, stage, type StagePlaced } from "../story/Stage";
import type { StoryBeat, StoryCast } from "../story/types";

const SLOT_X: Record<string, number> = { "far-left": 0.16, left: 0.3, center: 0.5, right: 0.7, "far-right": 0.84 };

/** Set pieces of a clip beat (same vector props as stories), behind or in front of the cast. */
export const ClipSetPieces: React.FC<{ beat: ClipBeat; t: number; part: "back" | "front" }> = ({ beat, t, part }) => {
  if (!beat.props?.length) return null;
  const k = beat.propK ?? 0.96, floor = beat.floor ?? 1536;
  return (
    <>
      {beat.props.map((pr) => {
        const geo = PROP_GEO[pr.kind] ?? { w: 300, h: 300 };
        const pad = 60, vbW = geo.w + 2 * pad, vbH = Math.max(geo.h, pr.kind === "rope" ? 3000 : geo.h) + pad;
        return (
          <svg key={`${pr.id}-${part}`} viewBox={`${-vbW / 2} ${-vbH + pad / 2} ${vbW} ${vbH}`} width={vbW * k} height={vbH * k}
            style={{ position: "absolute", left: (SLOT_X[pr.at] ?? 0.5) * 1080 - (vbW * k) / 2, top: floor - (vbH - pad / 2) * k, overflow: "visible",
              zIndex: part === "front" ? 4 : 1 }}>
            <SceneProp kind={pr.kind} t={t} part={part} v={hashStr(`${beat.image}|${pr.id}`)} />
          </svg>
        );
      })}
    </>
  );
};

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const easeIn = (u: number) => u * u;

type Pose = { dx: number; dy: number; rot: number; sx: number; sy: number; rotY: number; blur: number; hidden: boolean; air: number };

/** Where a character is and how it is deformed at local frame `f` (0 = beat start). */
function animate(m: CastMember, f: number, hitF: number, fps: number): Pose {
  const t = f / fps;
  const dt = (f - hitF) / fps; // seconds since the hit (negative before)
  const h = m.sprite.h;
  const p: Pose = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, rotY: 0, blur: 0, hidden: false, air: 0 };
  // Idle life for everyone: breathing (only ever grows from the feet) + slow sway.
  p.sy = 1 + 0.014 * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 1.6));
  p.rot = 1.1 * Math.sin((2 * Math.PI * t) / 2.6 + m.x);

  switch (m.action) {
    case "bounce": {
      const u = Math.abs(Math.sin(Math.PI * t * 2.2));
      p.dy = -u * 0.1 * h;
      p.air = u;
      if (u < 0.15) (p.sy *= 0.94), (p.sx *= 1.05); // squash on contact
      break;
    }
    case "shake":
      p.dx = 6 * Math.sin(f * 2.3);
      p.rot = 2 * Math.sin(f * 1.7);
      break;
    case "pop-in": {
      const s = spring({ frame: f, fps, config: { damping: 9, stiffness: 220, mass: 0.6 } });
      p.sx *= s;
      p.sy *= s;
      break;
    }
    case "enter-left":
    case "enter-right": {
      const u = spring({ frame: f, fps, config: { damping: 18, stiffness: 90, mass: 0.8 } });
      const from = m.action === "enter-left" ? -(m.x + m.sprite.w) : 1080 - m.x + m.sprite.w;
      p.dx = (1 - u) * from;
      p.blur = (1 - u) * 12;
      if (u < 0.97) p.dy = -Math.abs(Math.sin(t * Math.PI * 5)) * 0.05 * h; // running bob
      break;
    }
    case "exit-left":
    case "exit-right": {
      if (dt > 0) {
        const u = Math.min(1, dt / 0.5);
        const to = m.action === "exit-left" ? -(m.x + m.sprite.w) : 1080 - m.x + m.sprite.w;
        p.dx = easeIn(u) * to;
        p.blur = u * 12;
        p.dy = -Math.abs(Math.sin(dt * Math.PI * 5)) * 0.05 * h;
      }
      break;
    }
    case "jump": {
      const D = 0.7;
      if (dt >= 0 && dt <= D) {
        const u = dt / D;
        p.dy = -4 * u * (1 - u) * 0.55 * h;
        p.air = 4 * u * (1 - u);
        p.blur = Math.abs(1 - 2 * u) * 3;
        if (u < 0.12) (p.sy *= 0.9), (p.sx *= 1.08);
      } else if (dt > D && dt < D + 0.15) {
        (p.sy *= 0.9), (p.sx *= 1.08); // landing squash
      } else if (dt > -0.12 && dt < 0) {
        (p.sy *= 0.92), (p.sx *= 1.06); // wind-up
      }
      break;
    }
    case "fall": {
      const D = 0.35;
      if (dt < 0) p.hidden = true;
      else if (dt < D) {
        const u = dt / D;
        p.dy = -(1 - easeIn(u)) * 1600;
        p.air = 1 - u;
        p.blur = (1 - u) * 10;
      } else if (dt < D + 0.15) (p.sy *= 0.85), (p.sx *= 1.1);
      break;
    }
    case "spin": {
      if (dt >= 0) p.rotY = interpolate(dt, [0, 0.5], [0, 360], clamp);
      break;
    }
  }
  return p;
}

/** Puff of dust at the feet: a few soft circles drifting outwards and fading. */
const Dust: React.FC<{ x: number; y: number; age: number; size: number }> = ({ x, y, age, size }) => {
  if (age < 0 || age > 0.6) return null;
  const u = age / 0.6;
  return (
    <>
      {[-1, -0.55, -0.2, 0.2, 0.55, 1].map((d, i) => {
        const r = size * (0.12 + 0.1 * u) * (i % 2 ? 0.8 : 1);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + d * size * (0.25 + 0.5 * u) - r,
              top: y - r * 1.2 - u * size * 0.12 * (1 - Math.abs(d)),
              width: r * 2,
              height: r * 2,
              borderRadius: "50%",
              background: "rgba(245,245,240,0.9)",
              border: "3px solid rgba(40,40,40,0.55)",
              opacity: 1 - u,
            }}
          />
        );
      })}
    </>
  );
};

export const CastLayer: React.FC<{ cast: CastMember[]; f: number; hitF: number; fps: number; beat?: ClipBeat }> = ({ cast, f, hitF, fps, beat }) => {
  // the story staging engine works in puppet units: a 520×760 box scaled by k px per unit
  const placed: StagePlaced[] = cast.map((m) => ({
    m: { ...(m as unknown as StoryCast), at: (m.at ?? "center") as StoryCast["at"], sprite: { src: "", w: 520, h: 760, canvasW: 520, canvasH: 760 } },
    x: m.x, floor: m.floor, k: m.sprite.h / 760, mirror: m.flip,
  }));
  const dur = beat ? beat.end - beat.start : 3;
  const st = beat && cast.some((m) => m.kit)
    ? stage({ beat: { ...(beat as unknown as StoryBeat), props: beat.props ?? [] } as StoryBeat, placed, t: f / fps, hitT: hitF > 0 ? hitF / fps : 0,
        s0: 0, s1: Math.max(0.5, dur), slotX: (s) => (SLOT_X[s] ?? 0.5) * 1080, W: 1080, H: 1920 })
    : null;
  return (
  <>
    {cast.map((m, i) => {
      const p = animate(m, f, hitF, fps);
      if (p.hidden) return null;
      const so = st?.[i];
      if (so) { p.dx += so.dx; p.dy += so.dy; p.rot += so.rot; p.sx *= so.sx; p.sy *= so.sy; }
      const flip = so && so.face !== null ? so.face !== FACE : m.flip;
      const useAfter = (m.after || (m.kit && m.poseAfter)) && f >= hitF && hitF > 0;
      const img = useAfter && m.after ? m.after : m.sprite;
      const swapPop = useAfter ? interpolate(f - hitF, [0, 2, 6], [1, 1.07, 1], clamp) : 1;
      const left = m.x - img.w / 2 + p.dx;
      const top = m.floor - img.h + p.dy;
      const shadowW = m.sprite.w * 0.75 * (1 - 0.35 * p.air);
      // Dust on landing / arriving.
      const landAt = m.action === "jump" ? hitF + 0.7 * fps : m.action === "fall" ? hitF + 0.35 * fps : m.action.startsWith("enter") ? 12 : -1e9;
      return (
        <React.Fragment key={i}>
          <div
            style={{
              position: "absolute",
              left: m.x + p.dx - shadowW / 2,
              top: m.floor - shadowW * 0.07,
              width: shadowW,
              height: shadowW * 0.14,
              borderRadius: "50%",
              background: "rgba(0,0,0,0.28)",
              filter: "blur(6px)",
              opacity: 1 - 0.5 * p.air,
            }}
          />
          {so?.rope && (
            <svg style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, overflow: "visible", zIndex: 1, pointerEvents: "none" }}>
              <line x1={so.rope.x} y1={so.rope.y} x2={left + img.w / 2} y2={top + img.h * 0.26} stroke="#141212" strokeWidth={8} strokeLinecap="round" />
              <line x1={so.rope.x} y1={so.rope.y} x2={left + img.w / 2} y2={top + img.h * 0.26} stroke="#C79A5A" strokeWidth={4} strokeLinecap="round" />
            </svg>
          )}
          {so?.fly && (
            <svg style={{ position: "absolute", left: so.fly.x - 60, top: so.fly.y - 60, width: 120, height: 120, overflow: "visible", zIndex: 5 }} viewBox="-200 -200 400 400">
              <g transform={`rotate(${so.fly.rot})`}><HeldItem kind={so.fly.item} /></g>
            </svg>
          )}
          {m.kit ? (
            <div
              style={{
                position: "absolute",
                left,
                top,
                width: img.w,
                height: img.h,
                zIndex: so?.z ?? 2,
                transformOrigin: so?.origin ?? "50% 100%",
                transform: `perspective(1200px) rotateY(${p.rotY}deg) rotate(${p.rot}deg) scale(${p.sx * swapPop * (flip ? -1 : 1)}, ${p.sy * swapPop})`,
                filter: `drop-shadow(0 6px 6px rgba(0,0,0,0.25))${p.blur > 0.5 ? ` blur(${p.blur.toFixed(1)}px)` : ""}`,
              }}
            >
              {so?.bound && (
                <svg viewBox="-260 -160 520 760" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible", zIndex: 3 }}>
                  {[380, 440, 500].map((y) => <g key={y}><path d={`M -120 ${y} Q 0 ${y + 18} 120 ${y}`} fill="none" stroke="#141212" strokeWidth={16} /><path d={`M -120 ${y} Q 0 ${y + 18} 120 ${y}`} fill="none" stroke="#C79A5A" strokeWidth={8} /></g>)}
                </svg>
              )}
              <KitFigure kit={m.kit as unknown as Spec} pose={so?.pose ?? m.pose ?? "standing"} poseAfter={so?.pose ? undefined : m.poseAfter} afterHit={hitF > 0 && f >= hitF}
                t={f / fps} speaking={false} seed={m.seed} kitStyle={m.kitStyle}
                arms={so?.arms} handsOver={so?.hands} item={so?.item} itemSide={so?.itemSide} quad={so?.quad} />
            </div>
          ) : (
            <Img
              src={staticFile(img.src)}
              style={{
                position: "absolute",
                left,
                top,
                width: img.w,
                height: img.h,
                transformOrigin: "50% 100%",
                transform: `perspective(1200px) rotateY(${p.rotY}deg) rotate(${p.rot}deg) scale(${p.sx * swapPop * (m.flip ? -1 : 1)}, ${p.sy * swapPop})`,
                filter: `drop-shadow(0 6px 6px rgba(0,0,0,0.25))${p.blur > 0.5 ? ` blur(${p.blur.toFixed(1)}px)` : ""}`,
              }}
            />
          )}
          {so?.water !== null && so?.water !== undefined && (
            <svg style={{ position: "absolute", left: left - img.w * 0.4, top: so.water, width: img.w * 1.8, height: img.w * 0.5, zIndex: 4, overflow: "visible" }} viewBox="0 0 180 50" preserveAspectRatio="none">
              <path d={`M 0 ${10 + 4 * Math.sin(f / 6)} Q 22 0 45 10 T 90 10 T 135 10 T 180 10 L 180 50 L 0 50 Z`} fill="rgba(90,160,210,0.75)" stroke="#141212" strokeWidth={2} />
            </svg>
          )}
          <Dust x={m.x + p.dx} y={m.floor} age={(f - landAt) / fps} size={m.sprite.w} />
        </React.Fragment>
      );
    })}
  </>
  );
};
