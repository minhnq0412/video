/** 2.5D look for story videos (props.meta.look, default "2.5d"; "2d" = the old flat picture).
 *  The drawing logic stays the same (vector puppets, vector backdrops); 2.5D adds what a camera and a light would add:
 *    · one light per scene (bgSet.lightSide; -1 = from the left) that gives every puppet volume: a soft form shadow on the
 *      side away from the light, a thin rim light on the lit edge, a darker foot (ambient occlusion) — VolumeFilter
 *    · a cast shadow on the ground that falls away from the light (the puppet's own silhouette laid on the floor)
 *    · more planes moving at different speeds: sky / far band, mid-ground pieces, ground + cast, foreground plants — plane()
 *    · a small sideways drift of the camera on every beat, so the planes always slide past each other
 *    · depth of field (far planes slightly soft in medium / close shots) and a light wash over the whole frame — LightPass */
import React from "react";
import { AbsoluteFill } from "remotion";

export type Look = "2d" | "2.5d";
export type Light = { on: boolean; side: -1 | 1; night: boolean; indoor: boolean;
  /** cast shadow length (share of the figure height), softness 0 (sun) … 1 (overcast), rim light colour — story/Atmos.tsx */
  len?: number; soft?: number; rim?: string };
export const LIGHT_OFF: Light = { on: false, side: -1, night: false, indoor: false };
/** the light of the scene being drawn (StoryVideo BeatView provides it; KitFigure reads it) */
export const LightCtx = React.createContext<Light>(LIGHT_OFF);

/** plane speeds relative to the ground and cast (1) */
export const PLANE = { far: 0.3, mid: 0.62, fg: 1.5 } as const;
/** pieces nearer the horizon than this (BgPiece.d) move with the mid plane */
export const MID_D = 0.34;

/** CSS transform of a plane that moves `k` times as much as the ground under the camera rig (story/rig.ts): dolly scale
 *  S (the plane scales 1 + (S-1)·k), camera offset x / y in % of the frame (the plane moves k times it), framing point
 *  fx / fy %, shake sx / sy px. Every plane is pinned to the horizon line hzP (share of the frame height), so neighbouring
 *  planes never part there; k = 1 is exactly the ground's own transform (scale S about fx / fy, shifted x / y). */
export function plane(k: number, S: number, camX: number, fx: number, fy: number, sx: number, sy: number, W: number, H: number, hzP = 0.6, camY = 0): React.CSSProperties {
  const Sk = 1 + (S - 1) * k;
  const tx = k * ((camX / 100) * W) + sx;
  const ty = (S - 1) * (hzP - fy / 100) * H + k * (camY / 100) * H + sy;  // a point on the horizon lands where the ground puts it
  return { transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${Sk.toFixed(5)})`, transformOrigin: `${fx}% ${hzP * 100}%` };
}

const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** SVG filter that gives a flat puppet volume. Works on any kit (classic, chibi, animal, host) because it only reads the
 *  drawing's silhouette: units are the kit viewBox (a figure is ~520 wide, outline 6). */
export const VolumeFilter: React.FC<{ id: string; light: Light; strength?: number }> = ({ id, light, strength = 1 }) => {
  const L = light.side;
  const shadeCol = light.night ? "#101a3a" : light.indoor ? "#2a1a14" : "#1f2448";
  const rimCol = light.rim ?? (light.night ? "#c9dcff" : light.indoor ? "#ffe2b0" : "#fff3d1");
  const soft = light.soft ?? 0;
  const so = (light.night ? 0.4 : 0.34) * strength * (1 - 0.45 * soft), ro = (light.night ? 0.42 : 0.6) * strength * (1 - 0.75 * soft);
  return (
    <filter id={id} x="-25%" y="-15%" width="150%" height="130%" colorInterpolationFilters="sRGB">
      {/* form shadow: the band of the silhouette left uncovered when it slides toward the light */}
      <feOffset in="SourceAlpha" dx={L * 58} dy={-18} result="o1" />
      <feComposite in="SourceAlpha" in2="o1" operator="out" result="e1" />
      <feGaussianBlur in="e1" stdDeviation={16} result="b1" />
      <feComposite in="b1" in2="SourceAlpha" operator="in" result="m1" />
      <feFlood floodColor={shadeCol} floodOpacity={so} />
      <feComposite in2="m1" operator="in" result="shadow" />
      {/* ambient occlusion: darker toward the feet */}
      <feOffset in="SourceAlpha" dx={0} dy={-70} result="o2" />
      <feComposite in="SourceAlpha" in2="o2" operator="out" result="e2" />
      <feGaussianBlur in="e2" stdDeviation={22} result="b2" />
      <feComposite in="b2" in2="SourceAlpha" operator="in" result="m2" />
      <feFlood floodColor={shadeCol} floodOpacity={0.16 * strength} />
      <feComposite in2="m2" operator="in" result="ao" />
      {/* rim light: a thin lit edge on the light side, just inside the ink line */}
      <feOffset in="SourceAlpha" dx={-L * 18} dy={10} result="o3" />
      <feComposite in="SourceAlpha" in2="o3" operator="out" result="e3" />
      <feMorphology in="SourceAlpha" operator="erode" radius={9} result="inner" />
      <feComposite in="e3" in2="inner" operator="in" result="e3i" />
      <feGaussianBlur in="e3i" stdDeviation={1.6} result="b3" />
      <feFlood floodColor={rimCol} floodOpacity={ro} />
      <feComposite in2="b3" operator="in" result="rim" />
      <feMerge>
        <feMergeNode in="SourceGraphic" />
        <feMergeNode in="shadow" />
        <feMergeNode in="ao" />
        <feMergeNode in="rim" />
      </feMerge>
    </filter>
  );
};

/** One light wash over the whole frame (set, props and cast alike): warm key light from the light side, a cooler fall-off on
 *  the other side and a soft vignette, so everything reads as lit by the same sun / lamp / moon. */
export const LightPass: React.FC<{ light: Light; W: number; H: number }> = ({ light, W, H }) => {
  if (!light.on) return null;
  const L = light.side;
  const kx = L < 0 ? 8 : 92;
  const key = light.night ? "rgba(150,180,255,0.30)" : light.indoor ? "rgba(255,196,120,0.34)" : "rgba(255,226,160,0.42)";
  const fall = light.night ? "rgba(10,16,48,0.42)" : light.indoor ? "rgba(40,22,12,0.30)" : "rgba(40,48,96,0.22)";
  const vig = light.night ? 0.42 : 0.24;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ mixBlendMode: "soft-light", background: `radial-gradient(ellipse ${mix(90, 110, 0.5)}% 120% at ${kx}% ${light.indoor ? 18 : 4}%, ${key} 0%, rgba(0,0,0,0) 62%), linear-gradient(${L < 0 ? 90 : 270}deg, rgba(0,0,0,0) 45%, ${fall} 100%)` }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse ${W > H ? "78% 92%" : "100% 78%"} at 50% 46%, rgba(0,0,0,0) 58%, rgba(12,8,6,${vig}) 100%)` }} />
    </AbsoluteFill>
  );
};

/** Preview sheet (composition "KitLight"): the same puppets lit from the left, flat (2D) and lit from the right, on a
 *  daylight, an indoor and a night ground — to check the 2.5D shading of every kit at a glance. */
export const KitLightSheet: React.FC<{ specs: unknown[]; Figure: React.FC<{ kit: never; pose: string; afterHit: boolean; t: number; speaking: boolean }> }> = ({ specs, Figure }) => {
  const rows: { light: Light; bg: string; label: string }[] = [
    { light: { on: true, side: -1, night: false, indoor: false }, bg: "#B9D89A", label: "ngày · sáng từ trái" },
    { light: LIGHT_OFF, bg: "#B9D89A", label: "2D phẳng (cũ)" },
    { light: { on: true, side: 1, night: false, indoor: true }, bg: "#D8C4A4", label: "trong nhà · sáng từ phải" },
    { light: { on: true, side: -1, night: true, indoor: false }, bg: "#4A5878", label: "đêm · trăng trái" },
  ];
  return (
    <AbsoluteFill style={{ background: "#F4EFE6", flexDirection: "column" }}>
      {rows.map((r, j) => (
        <div key={j} style={{ flex: 1, display: "flex", flexDirection: "row", alignItems: "flex-end", background: r.bg, borderBottom: "4px solid #141212", position: "relative" }}>
          <div style={{ position: "absolute", left: 16, top: 10, font: "700 26px sans-serif", color: r.light.night ? "#fff" : "#141212" }}>{r.label}</div>
          <LightCtx.Provider value={r.light}>
            {specs.map((s, i) => (
              <div key={i} style={{ position: "relative", width: `${100 / specs.length}%`, height: "92%" }}>
                <Figure kit={s as never} pose={i % 3 === 0 ? "explaining" : i % 3 === 1 ? "happy" : "arms-crossed"} afterHit={false} t={0.9} speaking={false} />
              </div>
            ))}
          </LightCtx.Provider>
        </div>
      ))}
    </AbsoluteFill>
  );
};

/** Preview sheet (composition "KitNew"): the ready-made roles of the 2026-12-13 kit pass, lit 2.5D with a name under each. */
export const KitNewSheet: React.FC<{ cast: Record<string, unknown>; Figure: React.FC<{ kit: never; pose: string; afterHit: boolean; t: number; speaking: boolean }> }> = ({ cast, Figure }) => {
  const names = Object.keys(cast);
  const per = Math.ceil(names.length / 2);
  const POSES = ["proud", "explaining", "happy", "presenting", "arms-crossed", "waving", "joyful"];
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#CFE6F2 0%, #EAF3E2 62%, #B9D89A 62%, #A9CC88 100%)", flexDirection: "column" }}>
      <LightCtx.Provider value={{ on: true, side: -1, night: false, indoor: false }}>
        {[0, 1].map((row) => (
          <div key={row} style={{ flex: 1, display: "flex", flexDirection: "row", alignItems: "flex-end", position: "relative" }}>
            {names.slice(row * per, row * per + per).map((n, i) => (
              <div key={n} style={{ position: "relative", width: `${100 / per}%`, height: "90%" }}>
                <div style={{ position: "absolute", left: "18%", right: "18%", bottom: "9%", height: "4%", borderRadius: "50%", background: "rgba(20,14,30,0.25)", filter: "blur(3px)" }} />
                <div style={{ position: "absolute", inset: "0 0 8% 0" }}>
                  <Figure kit={cast[n] as never} pose={POSES[(row * per + i) % POSES.length]!} afterHit={false} t={0.9} speaking={false} />
                </div>
                <div style={{ position: "absolute", bottom: 4, width: "100%", textAlign: "center", font: "700 24px sans-serif", color: "#141212" }}>{n}</div>
              </div>
            ))}
          </div>
        ))}
      </LightCtx.Provider>
    </AbsoluteFill>
  );
};
