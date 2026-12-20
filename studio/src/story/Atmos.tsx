/** Time of day + weather for 2.5D story scenes (props.meta.look = "2.5d").
 *  A place's light (bookvid/stories/vectorbg.py → BgSet.time / BgSet.weather) decides:
 *    time     dawn · morning · noon · afternoon · sunset · dusk · night
 *    weather  clear · cloudy · rain · storm · snow · fog · wind
 *  and from those: the sky colours, where the sun / moon stands (and so the light side), how long and soft shadows are, the
 *  colour of the rim light, a grade over the whole frame, god rays at low sun, and weather drawn in depth: rain / snow in three
 *  planes (far fine, near big and blurred), splashes and a wet sheen on the ground, fog banks between the planes, lightning,
 *  blowing leaves. Everything is a pure function of the frame time, so renders are deterministic. */
import React from "react";
import { AbsoluteFill } from "remotion";

export type Time = "dawn" | "morning" | "noon" | "afternoon" | "sunset" | "dusk" | "night";
export type Weather = "clear" | "cloudy" | "rain" | "storm" | "snow" | "fog" | "wind";
export const TIMES: Time[] = ["dawn", "morning", "noon", "afternoon", "sunset", "dusk", "night"];
export const WEATHERS: Weather[] = ["clear", "cloudy", "rain", "storm", "snow", "fog", "wind"];
export type Atmo = { time: Time; weather: Weather; outdoor: boolean };

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
const fr = (n: number) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/** the scene's atmosphere: the backdrop's own time / weather, else the legacy flags (night, cloudy, beat weather) */
export function atmoOf(set: { time?: string; weather?: string; night?: boolean; cloudy?: boolean; mode?: string; seed?: number } | null | undefined,
  beatWeather?: string | null, mood?: string): Atmo {
  const outdoor = !!set && set.mode !== "in";
  const time: Time = (TIMES as string[]).includes(set?.time ?? "") ? set!.time as Time
    : set?.night || mood === "night" ? "night" : (["morning", "afternoon", "noon", "afternoon"] as Time[])[(set?.seed ?? 1) % 4]!;
  const weather: Weather = (WEATHERS as string[]).includes(set?.weather ?? "") ? set!.weather as Weather
    : beatWeather === "storm" ? "storm" : beatWeather === "rain" ? "rain" : set?.cloudy ? "cloudy" : "clear";
  return { time, weather, outdoor };
}

const wet = (w: Weather) => w === "rain" || w === "storm";
const overcast = (w: Weather) => w === "cloudy" || w === "rain" || w === "storm" || w === "snow" || w === "fog";

/** sun (or moon) position as shares of the frame, and whether it shows */
export function sunOf(a: Atmo, seed = 1): { x: number; y: number; show: boolean; r: number; color: string; glow: string } {
  const left = seed % 2 === 0;
  const X = (u: number) => (left ? u : 1 - u);
  switch (a.time) {
    case "dawn": return { x: X(0.2), y: 0.36, show: true, r: 0.065, color: "#FFE2B0", glow: "#FFB78A" };
    case "morning": return { x: X(0.22), y: 0.22, show: true, r: 0.05, color: "#FFF6DA", glow: "#FFE7A8" };
    case "noon": return { x: 0.55, y: 0.06, show: true, r: 0.045, color: "#FFFFF2", glow: "#FFF8D0" };
    case "afternoon": return { x: X(0.78), y: 0.2, show: true, r: 0.05, color: "#FFF0C0", glow: "#FFD27A" };
    case "sunset": return { x: X(0.7), y: 0.34, show: true, r: 0.09, color: "#FFB45A", glow: "#FF7A3A" };
    case "dusk": return { x: X(0.7), y: 0.5, show: false, r: 0.08, color: "#FF9A6A", glow: "#E0708A" };
    default: return { x: X(0.8), y: 0.14, show: false, r: 0.055, color: "#FFF3C8", glow: "#C8D8FF" };
  }
}

/** light side (-1 = from the left), shadow length (share of the figure height), softness and rim colour for the puppets */
export function lightFromAtmo(a: Atmo, seed = 1): { side: -1 | 1; len: number; soft: number; rim: string } {
  const s = sunOf(a, seed);
  const side: -1 | 1 = s.x < 0.5 ? -1 : 1;
  const len = { dawn: 0.7, morning: 0.42, noon: 0.14, afternoon: 0.38, sunset: 0.85, dusk: 0.5, night: 0.3 }[a.time];
  const soft = a.weather === "storm" || a.weather === "fog" ? 0.9 : overcast(a.weather) ? 0.7 : a.time === "dusk" ? 0.5 : 0;
  const rim = { dawn: "#FFD0B0", morning: "#FFF6DC", noon: "#FFFFFF", afternoon: "#FFE2A0", sunset: "#FFB060", dusk: "#E8B0D0", night: "#C9DCFF" }[a.time];
  return { side, len, soft, rim };
}

const SKY: Record<Time, [string, string]> = {
  dawn: ["#6A78B4", "#F7C6A6"], morning: ["#78B2E4", "#DDEFF6"], noon: ["#5AA4E6", "#CDE7F8"], afternoon: ["#72A9D8", "#F2E0B6"],
  sunset: ["#4A5698", "#F8A058"], dusk: ["#2C3264", "#B87A9E"], night: ["#121A38", "#253159"],
};
const OVER: Partial<Record<Weather, [string, string]>> = {
  cloudy: ["#8E9AAA", "#C8D0D8"], rain: ["#6E7886", "#A4ACB6"], storm: ["#3A4250", "#687080"], snow: ["#B4BFCA", "#E4E9EE"], fog: ["#C4CACF", "#E2E5E7"],
};
const mixHex = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return `#${A.map((v, i) => Math.round(v + (B[i]! - v) * u).toString(16).padStart(2, "0")).join("")}`;
};
/** sky gradient [top, horizon] for a time + weather, leaning a little toward the place's own sky colour */
export function skyOf(a: Atmo, own?: string): [string, string] {
  let [t, b] = SKY[a.time];
  const o = OVER[a.weather];
  if (o) { const k = a.time === "night" ? 0.35 : a.time === "dusk" || a.time === "sunset" ? 0.55 : 0.8; t = mixHex(t, o[0], k); b = mixHex(b, o[1], k); }
  if (own && /^#[0-9a-f]{6}$/i.test(own) && a.time !== "night") b = mixHex(b, own, 0.25);
  return [t, b];
}

/** Sun / moon with glow and, at a low clear sun, god rays — drawn in the sky, behind the far band (VectorBg Outdoor). */
export const SunDisc: React.FC<{ a: Atmo; W: number; H: number; seed: number; sw: number }> = ({ a, W, H, seed, sw }) => {
  const s = sunOf(a, seed);
  const cx = s.x * W, cy = s.y * H, R = s.r * H;
  const veiled = overcast(a.weather);
  if (a.time === "night") return null;  // the moon is drawn by VectorBg itself
  const id = `sun${seed}${a.time}`;
  return (
    <g>
      <defs>
        <radialGradient id={id}><stop offset="0" stopColor={s.glow} stopOpacity={veiled ? 0.35 : 0.75} /><stop offset="1" stopColor={s.glow} stopOpacity={0} /></radialGradient>
      </defs>
      <circle cx={cx} cy={cy} r={R * (a.time === "sunset" || a.time === "dawn" || a.time === "dusk" ? 7 : 5)} fill={`url(#${id})`} />
      {s.show && !veiled && <circle cx={cx} cy={cy} r={R} fill={s.color} stroke="#141212" strokeWidth={sw * 0.8} />}
      {s.show && veiled && a.weather !== "storm" && <circle cx={cx} cy={cy} r={R * 0.9} fill={s.color} opacity={0.35} />}
    </g>
  );
};

/** God rays from a low sun, over the far / mid planes (screen blend). */
export const GodRays: React.FC<{ a: Atmo; W: number; H: number; seed: number; t: number }> = ({ a, W, H, seed, t }) => {
  if (!a.outdoor || overcast(a.weather) || !["dawn", "morning", "sunset", "afternoon"].includes(a.time)) return null;
  const s = sunOf(a, seed), cx = s.x * W, cy = s.y * H;
  const n = 9, col = a.time === "sunset" ? "255,170,90" : a.time === "dawn" ? "255,200,170" : "255,240,200";
  const k = a.time === "sunset" || a.time === "dawn" ? 0.2 : 0.11;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, mixBlendMode: "screen", pointerEvents: "none", filter: "blur(10px)" }}>
      {Array.from({ length: n }, (_, i) => {
        const ang = (s.x < 0.5 ? 10 : 100) + (i / (n - 1)) * 70 + 3 * Math.sin(t * 0.3 + i);
        const a0 = ((ang - 1.4 - (i % 3)) * Math.PI) / 180, a1 = ((ang + 1.4 + (i % 3)) * Math.PI) / 180, L = 2.2 * Math.max(W, H);
        return <path key={i} d={`M ${cx} ${cy} L ${cx + Math.cos(a0) * L} ${cy + Math.sin(a0) * L} L ${cx + Math.cos(a1) * L} ${cy + Math.sin(a1) * L} Z`}
          fill={`rgba(${col},${(k * (0.5 + 0.5 * fr(seed + i)) * (0.8 + 0.2 * Math.sin(t * 0.7 + i))).toFixed(3)})`} />;
      })}
    </svg>
  );
};

/** Colour grade of the whole frame for the time and weather (set, props, cast alike). */
/** `k` < 1: lighter grade, for the 3D look, where the lights of the set already carry the time of day */
export const TimeGrade: React.FC<{ a: Atmo; k?: number }> = ({ a, k = 1 }) => {
  const L: { c: string; m: React.CSSProperties["mixBlendMode"]; o: number }[] = [];
  const add = (c: string, m: React.CSSProperties["mixBlendMode"], o: number) => L.push({ c, m, o });
  switch (a.time) {
    case "dawn": add("#FFB59A", "soft-light", 0.4); add("#C4BEE6", "multiply", 0.22); break;
    case "morning": add("#FFF1D0", "soft-light", 0.28); break;
    case "noon": add("#FFFFFF", "soft-light", 0.16); break;
    case "afternoon": add("#FFC470", "soft-light", 0.38); add("#FFE6BC", "multiply", 0.14); break;
    case "sunset": add("#FF8238", "soft-light", 0.55); add("#FFB07A", "multiply", 0.32); break;
    case "dusk": add("#6C68A8", "multiply", 0.45); add("#FF8AA0", "soft-light", 0.22); break;
    case "night": add("#5868A8", "multiply", 0.22); break;
  }
  switch (a.weather) {
    case "cloudy": add("#B4BCC6", "multiply", 0.22); break;
    case "rain": add("#8494A6", "multiply", 0.42); add("#B8C8D8", "soft-light", 0.2); break;
    case "storm": add("#4E5868", "multiply", 0.58); break;
    case "snow": add("#EAF2FF", "soft-light", 0.32); add("#DDE6F0", "multiply", 0.14); break;
    case "fog": add("#E8ECEE", "normal", 0.16); break;
  }
  return <AbsoluteFill style={{ pointerEvents: "none" }}>{L.map((l, i) => <AbsoluteFill key={i} style={{ background: l.c, mixBlendMode: l.m, opacity: l.o * k }} />)}</AbsoluteFill>;
};

/** Rain / snow / leaves in one depth plane: depth 0 = far (fine, slow, faint), 1 = near (big, fast, blurred). */
export const Precip: React.FC<{ a: Atmo; W: number; H: number; t: number; depth: number; seed: number }> = ({ a, W, H, t, depth, seed }) => {
  const w = a.weather;
  if (!a.outdoor || !(wet(w) || w === "snow" || w === "wind")) return null;
  const S = Math.min(W, H) / 1080;
  const storm = w === "storm";
  if (wet(w)) {
    const n = Math.round((storm ? 230 : 150) * (depth > 0.7 ? 0.4 : 1) * (W / 1920 + 0.4));
    const len = (18 + 60 * depth) * S, vy = (1700 + 1500 * depth) * S, slant = (storm ? 0.32 : 0.12) * (depth > 0.5 ? 1.2 : 1);
    const op = 0.38 + 0.42 * depth;
    return (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", filter: depth > 0.7 ? `blur(${(1.5 * S).toFixed(1)}px)` : undefined }}>
        {Array.from({ length: n }, (_, i) => {
          const r1 = fr(seed * 31 + i * 7 + depth * 99), r2 = fr(seed * 17 + i * 13 + depth * 57);
          const span = H + len * 2;
          const y = ((r2 * span + t * vy * (0.85 + 0.3 * r1)) % span) - len;
          const x = ((r1 * (W + 300) + y * slant) % (W + 300)) - 150;
          return <line key={i} x1={x} y1={y} x2={x - len * slant} y2={y - len} stroke="#E6F0FA" strokeOpacity={op * (0.6 + 0.4 * r1)} strokeWidth={(1.3 + 3 * depth) * S} strokeLinecap="round" />;
        })}
      </svg>
    );
  }
  if (w === "snow") {
    const n = Math.round(80 * (depth > 0.7 ? 0.4 : 1) * (W / 1920 + 0.4));
    return (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", filter: depth > 0.7 ? `blur(${(2 * S).toFixed(1)}px)` : undefined }}>
        {Array.from({ length: n }, (_, i) => {
          const r1 = fr(seed * 11 + i * 3 + depth * 77), r2 = fr(seed * 23 + i * 5 + depth * 41), sp = (60 + 120 * depth) * S;
          const y = ((r2 * (H + 40) + t * sp * (0.7 + 0.6 * r1)) % (H + 40)) - 20;
          const x = (r1 * W + Math.sin(t * (0.6 + r2) + i) * 30 * S * (0.5 + depth) + t * 20 * S) % W;
          return <circle key={i} cx={x} cy={y} r={(1.6 + 5.5 * depth * (0.6 + 0.4 * r2)) * S} fill="#FFFFFF" opacity={0.55 + 0.4 * depth} />;
        })}
      </svg>
    );
  }
  // wind: leaves tumbling across
  if (depth < 0.4) return null;
  const n = depth > 0.7 ? 7 : 12;
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", filter: depth > 0.7 ? "blur(2px)" : undefined }}>
      {Array.from({ length: n }, (_, i) => {
        const r1 = fr(seed * 5 + i * 9 + depth * 3), r2 = fr(seed * 7 + i * 11 + depth * 5), vx = (380 + 420 * depth) * S;
        const x = ((r1 * (W + 200) + t * vx) % (W + 200)) - 100, y = r2 * H * 0.85 + Math.sin(t * 2.2 + i) * 40 * S;
        const sz = (10 + 16 * depth) * S, rot = (t * (200 + 300 * r1) + i * 40) % 360;
        return <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <path d={`M 0 ${-sz} Q ${sz * 0.7} 0 0 ${sz} Q ${-sz * 0.7} 0 0 ${-sz} Z`} fill={["#C8A040", "#9AB04A", "#D07A3A"][i % 3]} stroke="#141212" strokeWidth={1.6 * S} />
        </g>;
      })}
    </svg>
  );
};

/** On the ground plane: wet sheen + splashes (rain), a snow cover, or a puddle shine; hz = horizon (share of H). */
export const GroundWeather: React.FC<{ a: Atmo; W: number; H: number; t: number; seed: number; hz?: number }> = ({ a, W, H, t, seed, hz = 0.6 }) => {
  if (!a.outdoor) return null;
  const S = Math.min(W, H) / 1080, top = hz * H;
  if (wet(a.weather)) {
    const n = a.weather === "storm" ? 46 : 30;
    return (
      <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <defs><linearGradient id="gw-wet" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A4658" stopOpacity={0.05} /><stop offset="1" stopColor="#2A3446" stopOpacity={0.3} /></linearGradient></defs>
        <rect x={-20} y={top} width={W + 40} height={H - top + 20} fill="url(#gw-wet)" />
        {/* puddles with a sky shine */}
        {Array.from({ length: 6 }, (_, i) => {
          const u = 0.25 + 0.75 * fr(seed + i * 3), x = fr(seed * 7 + i) * W, y = top + u * (H - top), rx = (40 + 110 * u) * S;
          return <ellipse key={`p${i}`} cx={x} cy={y} rx={rx} ry={rx * 0.16} fill="#C8D6E6" opacity={0.28} />;
        })}
        {Array.from({ length: n }, (_, i) => {
          const per = 0.55 + 0.5 * fr(i * 3.3 + seed), ph = ((t / per + fr(i * 1.7 + seed)) % 1);
          const k = Math.floor(t / per + fr(i * 1.7 + seed));
          const u = fr(i * 9.1 + k * 3.7 + seed), x = fr(i * 5.3 + k * 1.3 + seed) * W, y = top + (0.05 + 0.95 * u) * (H - top);
          const rr = (3 + 14 * u) * S * (0.3 + ph);
          return <ellipse key={i} cx={x} cy={y} rx={rr} ry={rr * 0.3} fill="none" stroke="#EEF4FA" strokeWidth={(1 + 1.5 * u) * S} opacity={(1 - ph) * 0.8} />;
        })}
      </svg>
    );
  }
  if (a.weather === "snow") return (
    <AbsoluteFill style={{ pointerEvents: "none", background: `linear-gradient(to bottom, rgba(255,255,255,0) ${top - 4}px, rgba(244,248,252,0.45) ${top + 0.05 * H}px, rgba(250,252,255,0.62) 100%)` }} />
  );
  return null;
};

/** A bank of fog / morning mist lying on the ground at the horizon, drifting (between the planes). */
export const FogBank: React.FC<{ a: Atmo; W: number; H: number; t: number; seed: number; strength?: number; hz?: number }> = ({ a, W, H, t, seed, strength = 1, hz = 0.6 }) => {
  const k = a.weather === "fog" ? 1 : a.time === "dawn" || (a.time === "morning" && a.weather !== "clear") ? 0.55 : a.weather === "rain" || a.weather === "storm" || a.weather === "snow" ? 0.35 : 0;
  if (!a.outdoor || k * strength <= 0.01) return null;
  const S = Math.min(W, H) / 1080, y = hz * H, col = a.time === "night" ? "200,210,235" : a.time === "sunset" || a.time === "dusk" ? "240,205,200" : "240,244,246";
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", filter: `blur(${(26 * S).toFixed(0)}px)` }}>
      {Array.from({ length: 9 }, (_, i) => {
        const x = ((fr(seed + i) * 1.4 - 0.2) * W + t * (12 + 10 * fr(i)) * S) % (W * 1.4) - 0.2 * W;
        return <ellipse key={i} cx={x} cy={y + (fr(i * 3 + seed) - 0.4) * 0.08 * H} rx={(0.18 + 0.12 * fr(i * 7)) * W} ry={(0.035 + 0.03 * fr(i * 5)) * H}
          fill={`rgba(${col},${(0.5 * k * strength).toFixed(3)})`} />;
      })}
      <rect x={-50} y={y - 0.05 * H} width={W + 100} height={0.12 * H} fill={`rgba(${col},${(0.35 * k * strength).toFixed(3)})`} />
    </svg>
  );
};

/** Storm lightning: when it strikes (a few times a beat, fixed per beat) a bolt in the sky and a flash over the frame. */
export function lightningAt(t: number, seed: string): number {
  const h = hash(seed);
  for (let i = 0; i < 4; i++) {
    const at = 0.6 + i * (2.2 + fr(h + i) * 1.6);
    const d = t - at;
    if (d >= 0 && d < 0.35) return d < 0.06 ? 1 : d < 0.12 ? 0.3 : d < 0.18 ? 0.8 : Math.max(0, 1 - (d - 0.18) / 0.17) * 0.5;
  }
  return 0;
}
export const Bolt: React.FC<{ W: number; H: number; t: number; seed: string; flash: number }> = ({ W, H, seed, flash }) => {
  if (flash <= 0.05) return null;
  const h = hash(seed), x0 = (0.2 + 0.6 * fr(h)) * W;
  const pts: [number, number][] = [[x0, -10]];
  for (let i = 1; i <= 8; i++) pts.push([pts[i - 1]![0] + (fr(h + i * 7) - 0.5) * 0.08 * W, (i / 8) * 0.55 * H]);
  const d = pts.map((p, i) => `${i ? "L" : "M"} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(" ");
  return (
    <svg width={W} height={H} style={{ position: "absolute", inset: 0, pointerEvents: "none", opacity: Math.min(1, flash * 1.4) }}>
      <path d={d} fill="none" stroke="#D8E6FF" strokeWidth={14} strokeOpacity={0.35} style={{ filter: "blur(6px)" }} />
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={4} strokeLinejoin="round" />
    </svg>
  );
};
