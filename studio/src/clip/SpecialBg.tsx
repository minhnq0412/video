/** Clip backdrops the prop library has no pieces for (bookvid/clips/scenes.py): inside the body (one look per organ), outer
 *  space, under the sea, and a plain explainer studio. Same drawing language as story/VectorBg.tsx: near-black ink of one
 *  weight, flat fills, a little wobble, slow life (drifting cells, twinkling stars, rising bubbles) so a held shot breathes.
 *  The cast stands on the floor line (~0.8 H), so every backdrop has a floor there. */
import React from "react";
import { PROP_GEO, SceneProp } from "../puppet/Props";

export type SpecialSet = {
  mode: "body" | "space" | "sea" | "studio";
  organ?: string;
  seed?: number;
  pal?: number;
  glow?: number;
  earth?: boolean;
  night?: boolean;
};

export const isSpecial = (s: { mode?: string } | null | undefined): s is SpecialSet =>
  !!s && (s.mode === "body" || s.mode === "space" || s.mode === "sea" || s.mode === "studio");

const INK = "#141212";
const rnd = (seed: number) => {
  let s = seed % 2147483647 || 7;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
};
const mix = (a: string, b: string, u: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `#${x.map((v, i) => Math.round(v + (y[i]! - v) * u).toString(16).padStart(2, "0")).join("")}`;
};
const dk = (h: string, u: number) => mix(h, "#000000", u);
const lt = (h: string, u: number) => mix(h, "#FFFFFF", u);

type P = { W: number; H: number; t: number; r: () => number; sw: number; set: SpecialSet };
const inkOf = (sw: number) => ({ stroke: INK, strokeWidth: sw, strokeLinejoin: "round" as const, strokeLinecap: "round" as const });

// ── inside the body ─────────────────────────────────────────────────────────────────────────────────────────────────────
// organ → [wall, deep (far end of the tunnel), floor, accent]; pal shifts them a little so two clips' stomachs differ
const ORGAN_COLS: Record<string, [string, string, string, string]> = {
  blood: ["#C2464A", "#6E1E2A", "#D86A62", "#E23A3A"],
  heart: ["#C9505A", "#6A1C2C", "#E0847C", "#D7263D"],
  kidney: ["#D27A78", "#7A2E3A", "#E8A098", "#8E2A34"],
  liver: ["#CF7C70", "#6E2A2A", "#E6A090", "#8A3A2A"],
  brain: ["#C98AB0", "#4E2A5E", "#E2B0C8", "#FFD95A"],
  lung: ["#E39AA0", "#8A3E52", "#F2C0BE", "#C25A6A"],
  stomach: ["#D9787A", "#7A2C3A", "#EBA294", "#B8C84A"],
  intestine: ["#E0897E", "#86363E", "#F0AE9C", "#F0A060"],
  throat: ["#D4707A", "#6A2032", "#E8968E", "#B83A4A"],
  muscle: ["#C2484E", "#6A1A26", "#DC7A70", "#E9A2A0"],
  nerve: ["#D98A86", "#6E3040", "#ECB0A2", "#F4E07A"],
  cells: ["#E8A6A6", "#A05A6A", "#F4CACA", "#F6E6E0"],
  joint: ["#D88A86", "#7A3442", "#ECAEA2", "#F6F0E2"],
  skin: ["#E8B494", "#A0604A", "#F2CEB0", "#C07A5A"],
};

const Body: React.FC<P> = ({ W, H, t, r, sw, set }) => {
  const organ = set.organ ?? "blood";
  const base = ORGAN_COLS[organ] ?? ORGAN_COLS.blood!;
  const tint = ["#000000", "#3A1020", "#402810"][set.pal ?? 0]!;
  const [wall, deep, floor, acc] = base.map((c, i) => (i === 3 ? c : mix(c, tint, 0.08))) as [string, string, string, string];
  const ink = inkOf(sw);
  const vx = W * (0.5 + 0.08 * (set.glow ?? 1)), vy = 0.4 * H;  // vanishing point of the tunnel
  const fl = 0.7 * H;  // where the tissue floor starts
  const narrow = organ === "throat" ? 0.62 : organ === "stomach" ? 0.92 : 0.8;
  const rings = Array.from({ length: 6 }, (_, i) => {
    const u = i / 6, s = narrow ** (i * 1.4);
    return { cx: vx + (W / 2 - vx) * s, cy: vy + (0.45 * H - vy) * s, rx: 0.78 * W * s + 0.02 * W, ry: 0.5 * H * s + 0.01 * H, c: mix(wall, deep, u * 0.9) };
  });
  const veins = Array.from({ length: 5 }, (_, i) => {
    const side = i % 2 ? 1 : -1, x0 = W / 2 + side * (0.3 + 0.15 * r()) * W, y0 = (0.08 + 0.5 * r()) * H;
    return `M ${x0} ${y0} q ${-side * 0.08 * W} ${0.05 * H} ${-side * 0.12 * W} ${0.16 * H} m ${side * 0.06 * W} ${-0.09 * H} q ${-side * 0.05 * W} ${0.02 * H} ${-side * 0.1 * W} ${-0.02 * H}`;
  });
  const bump = Array.from({ length: 9 }, (_, i) => ({ x: (i / 8) * W, y: fl + (r() - 0.5) * 0.02 * H }));
  const floorPath = `M -20 ${H + 20} L -20 ${fl} ` + bump.map((b, i) => (i ? `Q ${b.x - W / 16} ${b.y - 0.025 * H} ${b.x} ${b.y}` : `L ${b.x} ${b.y}`)).join(" ") + ` L ${W + 20} ${fl} L ${W + 20} ${H + 20} Z`;
  const pulse = 1 + 0.025 * Math.sin(t * 2 * Math.PI * 1.1);
  const breathe = 1 + 0.04 * Math.sin(t * 2 * Math.PI * 0.25);
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill={wall} />
      {rings.map((g, i) => (
        <ellipse key={i} cx={g.cx} cy={g.cy} rx={g.rx} ry={g.ry} fill={g.c} {...ink} strokeWidth={sw * (i ? 0.9 : 1)} opacity={i ? 1 : 0.9} />
      ))}
      {/* soft folds: short arcs along each ring */}
      {rings.slice(0, 5).map((g, i) => Array.from({ length: 6 }, (_, k) => {
        const a = (k / 6) * Math.PI * 2 + i * 0.4, x = g.cx + g.rx * 0.92 * Math.cos(a), y = g.cy + g.ry * 0.92 * Math.sin(a);
        return <path key={`${i}-${k}`} d={`M ${x} ${y} q ${0.03 * W * Math.cos(a + 1.6)} ${0.02 * H * Math.sin(a + 1.6)} ${0.06 * W * Math.cos(a + 1.6)} ${0.01 * H * Math.sin(a + 1.6)}`} fill="none" stroke={dk(g.c, 0.25)} strokeWidth={sw * 0.7} />;
      }))}
      <ellipse cx={rings[5]!.cx} cy={rings[5]!.cy} rx={rings[5]!.rx * 0.55} ry={rings[5]!.ry * 0.55} fill={dk(deep, 0.35)} />
      {veins.map((d, i) => <path key={i} d={d} fill="none" stroke={organ === "brain" ? "#9A6AE0" : "#6E9AE0"} strokeWidth={sw * 1.4} opacity={0.55} />)}

      {organ === "heart" && (
        <g transform={`translate(${W / 2} ${0.27 * H}) scale(${0.85 * pulse})`}>
          <path d={`M 0 ${0.17 * H} C ${-0.5 * W} ${-0.02 * H} ${-0.3 * W} ${-0.2 * H} 0 ${-0.08 * H} C ${0.3 * W} ${-0.2 * H} ${0.5 * W} ${-0.02 * H} 0 ${0.17 * H} Z`} fill={acc} {...ink} />
          <path d={`M ${-0.07 * W} ${-0.13 * H} L ${-0.06 * W} ${-0.22 * H} M ${0.05 * W} ${-0.13 * H} Q ${0.08 * W} ${-0.24 * H} ${0.2 * W} ${-0.22 * H}`} fill="none" stroke={dk(acc, 0.2)} strokeWidth={0.04 * W} strokeLinecap="round" />
          <ellipse cx={-0.15 * W} cy={-0.06 * H} rx={0.06 * W} ry={0.02 * H} fill="#FFFFFF" opacity={0.5} transform={`rotate(-30 ${-0.15 * W} ${-0.06 * H})`} />
        </g>
      )}
      {organ === "kidney" && [-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${W / 2 + sd * 0.27 * W} ${0.38 * H}) scale(${sd} 1)`}>
          <path d={`M 0 ${-0.13 * H} C ${-0.22 * W} ${-0.15 * H} ${-0.24 * W} ${0.15 * H} 0 ${0.13 * H} C ${0.08 * W} ${0.12 * H} ${0.03 * W} ${0.03 * H} ${0.06 * W} 0 C ${0.03 * W} ${-0.03 * H} ${0.08 * W} ${-0.12 * H} 0 ${-0.13 * H} Z`} fill={acc} {...ink} />
          <path d={`M ${0.05 * W} ${0.01 * H} Q ${0.12 * W} ${0.1 * H} ${0.1 * W} ${0.3 * H}`} fill="none" stroke={lt(acc, 0.3)} strokeWidth={0.018 * W} />
          <ellipse cx={-0.08 * W} cy={-0.06 * H} rx={0.03 * W} ry={0.03 * H} fill="#FFFFFF" opacity={0.35} />
        </g>
      ))}
      {organ === "liver" && (
        <g>
          <path d={`M ${0.06 * W} ${0.3 * H} C ${0.1 * W} ${0.12 * H} ${0.6 * W} ${0.1 * H} ${0.94 * W} ${0.2 * H} C ${0.98 * W} ${0.3 * H} ${0.8 * W} ${0.42 * H} ${0.5 * W} ${0.5 * H} C ${0.3 * W} ${0.54 * H} ${0.04 * W} ${0.45 * H} ${0.06 * W} ${0.3 * H} Z`} fill={acc} {...ink} />
          <path d={`M ${0.55 * W} ${0.16 * H} Q ${0.5 * W} ${0.3 * H} ${0.46 * W} ${0.5 * H}`} fill="none" stroke={dk(acc, 0.3)} strokeWidth={sw} />
          <ellipse cx={0.3 * W} cy={0.24 * H} rx={0.1 * W} ry={0.025 * H} fill="#FFFFFF" opacity={0.3} />
        </g>
      )}
      {organ === "lung" && [-1, 1].map((sd) => (
        <g key={sd} transform={`translate(${W / 2 + sd * 0.22 * W} ${0.36 * H}) scale(${sd * breathe} ${breathe})`}>
          <path d={`M ${0.04 * W} ${-0.2 * H} C ${-0.2 * W} ${-0.2 * H} ${-0.26 * W} ${0.2 * H} ${-0.05 * W} ${0.2 * H} C ${0.06 * W} ${0.2 * H} ${0.08 * W} ${0.05 * H} ${0.04 * W} ${-0.2 * H} Z`} fill={acc} {...ink} />
          {[0, 1, 2].map((k) => <path key={k} d={`M ${0.05 * W} ${-0.22 * H} Q ${-0.02 * W} ${(-0.1 + k * 0.08) * H} ${-0.12 * W} ${(-0.06 + k * 0.1) * H}`} fill="none" stroke={lt(acc, 0.45)} strokeWidth={sw * 1.4} />)}
        </g>
      ))}
      {organ === "muscle" && Array.from({ length: 7 }, (_, i) => {
        const y = (0.06 + i * 0.085) * H, h = 0.07 * H;
        return <g key={i}><rect x={-20} y={y} width={W + 40} height={h} rx={h / 2} fill={i % 2 ? acc : dk(acc, 0.1)} {...ink} />
          {Array.from({ length: 14 }, (_, k) => <line key={k} x1={((k + (i % 2) * 0.5) / 13) * W} y1={y + 0.15 * h} x2={((k + (i % 2) * 0.5) / 13) * W + 0.01 * W} y2={y + 0.85 * h} stroke={dk(acc, 0.25)} strokeWidth={sw * 0.6} />)}</g>;
      })}
      {organ === "nerve" && Array.from({ length: 4 }, (_, i) => {
        const x = (0.15 + i * 0.24) * W, path = `M ${x} ${H} C ${x - 0.12 * W} ${0.7 * H} ${x + 0.14 * W} ${0.4 * H} ${x - 0.02 * W} 0`;
        return <g key={i}><path d={path} fill="none" stroke={INK} strokeWidth={0.05 * W + 2 * sw} /><path d={path} fill="none" stroke={lt(acc, 0.2)} strokeWidth={0.05 * W} />
          {[0.25, 0.5, 0.75].map((u, k) => <circle key={k} cx={x + Math.sin(u * 6 + i) * 0.04 * W} cy={(1 - u) * H} r={0.022 * W * (1 + 0.15 * Math.sin(t * 3 + k + i))} fill="#FFF6B0" {...ink} />)}</g>;
      })}
      {organ === "joint" && (
        <g>
          {/* two bone ends meeting above the cast's heads, a thin cartilage gap between them */}
          <path d={`M -20 ${0.2 * H} L ${0.3 * W} ${0.2 * H} C ${0.48 * W} ${0.16 * H} ${0.48 * W} ${0.42 * H} ${0.3 * W} ${0.38 * H} L -20 ${0.38 * H} Z`} fill={acc} {...ink} />
          <path d={`M ${W + 20} ${0.22 * H} L ${0.7 * W} ${0.22 * H} C ${0.52 * W} ${0.18 * H} ${0.52 * W} ${0.44 * H} ${0.7 * W} ${0.4 * H} L ${W + 20} ${0.4 * H} Z`} fill={acc} {...ink} />
          <path d={`M ${0.44 * W} ${0.2 * H} Q ${0.5 * W} ${0.3 * H} ${0.44 * W} ${0.4 * H} M ${0.56 * W} ${0.2 * H} Q ${0.5 * W} ${0.3 * H} ${0.56 * W} ${0.4 * H}`} fill="none" stroke="#A8D8E8" strokeWidth={0.012 * W} opacity={0.8} />
        </g>
      )}
      {organ === "brain" && Array.from({ length: 14 }, (_, i) => {
        const x = r() * W, y = r() * 0.62 * H, s = 0.05 * W;
        return <path key={i} d={`M ${x} ${y} q ${s * 0.5} ${-s} ${s} 0 t ${s} 0 t ${s} 0`} fill="none" stroke={dk(wall, 0.3)} strokeWidth={sw * 1.2} />;
      })}
      {organ === "skin" && [0, 1, 2].map((i) => (
        <rect key={i} x={-20} y={(0.1 + i * 0.18) * H} width={W + 40} height={0.16 * H} fill={mix(acc, wall, i * 0.4)} {...ink} />
      ))}

      <path d={floorPath} fill={floor} {...ink} />
      {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cx={r() * W} cy={fl + (0.05 + 0.25 * r()) * H} rx={0.03 * W} ry={0.006 * H} fill={dk(floor, 0.12)} />)}
      {organ === "intestine" && Array.from({ length: 22 }, (_, i) => {
        const x = (i / 21) * W, y = fl + 0.004 * H * Math.sin(i), h = (0.03 + 0.02 * r()) * H;
        return <path key={i} d={`M ${x - 0.015 * W} ${y + 4} L ${x - 0.012 * W} ${y - h} Q ${x} ${y - h - 0.012 * W} ${x + 0.012 * W} ${y - h} L ${x + 0.015 * W} ${y + 4}`} fill={lt(floor, 0.15)} {...ink} strokeWidth={sw * 0.8} />;
      })}
      {organ === "stomach" && (
        <g>
          <ellipse cx={W / 2} cy={fl + 0.08 * H} rx={0.38 * W} ry={0.045 * H} fill={acc} {...ink} />
          {Array.from({ length: 6 }, (_, i) => { const u = ((t * 0.3 + i / 6) % 1); return <circle key={i} cx={(0.25 + 0.5 * ((i * 0.37) % 1)) * W} cy={fl + 0.08 * H - u * 0.05 * H} r={0.008 * W * (1 - u * 0.4)} fill={lt(acc, 0.4)} stroke={INK} strokeWidth={sw * 0.5} opacity={1 - u} />; })}
        </g>
      )}

      {/* floating life: blood cells, sparks, bubbles, round cells */}
      {(organ === "blood" || organ === "heart" || organ === "kidney" || organ === "liver") && Array.from({ length: organ === "blood" ? 14 : 6 }, (_, i) => {
        const sp = 0.03 + 0.04 * r(), x = ((r() + t * sp) % 1.15) * W - 0.07 * W, y = (0.05 + 0.6 * r()) * H, s = (0.035 + 0.03 * r()) * W, rot = (r() - 0.5) * 80 + t * 20 * (i % 2 ? 1 : -1);
        return <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}><ellipse rx={s} ry={s * 0.62} fill="#D7263D" {...ink} strokeWidth={sw * 0.8} /><ellipse rx={s * 0.5} ry={s * 0.28} fill="#A81830" /></g>;
      })}
      {(organ === "brain" || organ === "nerve") && Array.from({ length: 16 }, (_, i) => {
        const x = r() * W, y = (0.05 + 0.6 * r()) * H + Math.sin(t + i) * 0.01 * H, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
        return <circle key={i} cx={x} cy={y} r={0.008 * W} fill={acc} opacity={a} />;
      })}
      {organ === "joint" && Array.from({ length: 8 }, (_, i) => (
        <circle key={i} cx={(0.46 + 0.08 * r()) * W} cy={(0.22 + 0.16 * r()) * H + Math.sin(t * 1.5 + i) * 6} r={(0.01 + 0.012 * r()) * W} fill="#E8F6FF" {...ink} strokeWidth={sw * 0.6} />
      ))}
      {organ === "cells" && Array.from({ length: 7 }, (_, i) => {
        const x = (0.1 + 0.8 * r()) * W, y = (0.08 + 0.5 * r()) * H + Math.sin(t * 0.8 + i) * 0.01 * H, s = (0.06 + 0.05 * r()) * W, shrunk = i % 3 === 2;
        return <g key={i} transform={`translate(${x} ${y})`}>
          <path d={shrunk ? `M ${-s * 0.7} 0 Q ${-s * 0.5} ${-s * 0.9} 0 ${-s * 0.6} Q ${s * 0.6} ${-s * 0.85} ${s * 0.7} 0 Q ${s * 0.5} ${s * 0.8} 0 ${s * 0.55} Q ${-s * 0.6} ${s * 0.85} ${-s * 0.7} 0 Z` : `M ${-s} 0 A ${s} ${s} 0 1 0 ${s} 0 A ${s} ${s} 0 1 0 ${-s} 0 Z`} fill={acc} fillOpacity={0.75} {...ink} />
          <circle cx={s * 0.15} cy={-s * 0.1} r={s * 0.28} fill={mix(acc, "#B04A7A", 0.6)} {...ink} strokeWidth={sw * 0.7} />
        </g>;
      })}
      {organ === "throat" && Array.from({ length: 5 }, (_, i) => (
        <path key={i} d={`M ${0.05 * W} ${(0.12 + i * 0.12) * H} Q ${0.5 * W} ${(0.16 + i * 0.12) * H} ${0.95 * W} ${(0.12 + i * 0.12) * H}`} fill="none" stroke={dk(wall, 0.25)} strokeWidth={sw * 1.2} opacity={0.6} />
      ))}
      {/* a soft glow from one side */}
      <ellipse cx={W * (0.5 + 0.4 * (set.glow ?? 1))} cy={0.25 * H} rx={0.5 * W} ry={0.3 * H} fill="#FFE8C8" opacity={0.12} />
    </g>
  );
};

// ── outer space ─────────────────────────────────────────────────────────────────────────────────────────────────────────
const Space: React.FC<P> = ({ W, H, t, r, sw, set }) => {
  const ink = inkOf(sw);
  const top = ["#070A1E", "#0B0620", "#05101C"][set.pal ?? 0]!, bot = ["#1A2456", "#2A1650", "#0E2E46"][set.pal ?? 0]!;
  const R = 1.1 * W;
  return (
    <g>
      <defs><linearGradient id="sp-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#sp-sky)" />
      {Array.from({ length: 90 }, (_, i) => {
        const x = r() * W, y = r() * 0.8 * H, s = 1.2 + 2.8 * r() ** 2, a = 0.5 + 0.5 * Math.abs(Math.sin(t * (0.6 + r()) + i));
        return i % 9 ? <circle key={i} cx={x} cy={y} r={s} fill="#FFF8E0" opacity={a} /> :
          <path key={i} d={`M ${x} ${y - 4 * s} L ${x + s} ${y - s} L ${x + 4 * s} ${y} L ${x + s} ${y + s} L ${x} ${y + 4 * s} L ${x - s} ${y + s} L ${x - 4 * s} ${y} L ${x - s} ${y - s} Z`} fill="#FFF3C0" opacity={a} />;
      })}
      {set.earth !== false ? (
        <g>
          <circle cx={W / 2} cy={0.9 * H + R} r={R + 0.03 * W} fill="#7EC8FF" opacity={0.35} />
          <circle cx={W / 2} cy={0.9 * H + R} r={R} fill="#2F74C8" {...ink} />
          {Array.from({ length: 6 }, (_, i) => {
            const x = ((r() + t * 0.004) % 1) * W * 1.2 - 0.1 * W, y = 0.93 * H + r() * 0.06 * H, s = (0.08 + 0.1 * r()) * W;
            return <path key={i} d={`M ${x} ${y} q ${s * 0.4} ${-s * 0.3} ${s} ${-s * 0.1} q ${s * 0.3} ${s * 0.3} ${-s * 0.1} ${s * 0.4} q ${-s * 0.5} ${s * 0.1} ${-s * 0.9} ${-s * 0.3} Z`} fill="#5FA84E" {...ink} strokeWidth={sw * 0.8} />;
          })}
          {Array.from({ length: 5 }, (_, i) => <ellipse key={`c${i}`} cx={((r() + t * 0.006) % 1) * W} cy={0.93 * H + r() * 0.05 * H} rx={0.08 * W} ry={0.012 * H} fill="#FFFFFF" opacity={0.75} />)}
        </g>
      ) : (
        <g>
          <circle cx={0.78 * W} cy={0.2 * H} r={0.12 * W} fill="#D9A066" {...ink} />
          <ellipse cx={0.78 * W} cy={0.2 * H} rx={0.2 * W} ry={0.03 * W} fill="none" stroke="#F0D8A8" strokeWidth={sw * 2} transform={`rotate(-18 ${0.78 * W} ${0.2 * H})`} />
        </g>
      )}
    </g>
  );
};

// ── under the sea ───────────────────────────────────────────────────────────────────────────────────────────────────────
const Sea: React.FC<P> = ({ W, H, t, r, sw, set }) => {
  const ink = inkOf(sw);
  const top = ["#5FC4D6", "#4EB0C8", "#6CCAC0"][set.pal ?? 0]!, bot = ["#1B5C8A", "#1A4A7A", "#1E6A7A"][set.pal ?? 0]!;
  const fl = 0.72 * H;
  const S = (0.3 * H) / (760 * 0.85);
  const pieces = (["coral-reef", "seaweed", "giant-clam", "seaweed", "coral-reef"] as const).filter((k) => PROP_GEO[k]);
  return (
    <g>
      <defs><linearGradient id="sea-w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={top} /><stop offset="1" stopColor={bot} /></linearGradient></defs>
      <rect x={0} y={0} width={W} height={H} fill="url(#sea-w)" />
      {Array.from({ length: 5 }, (_, i) => {
        const x = (0.1 + i * 0.22) * W + Math.sin(t * 0.3 + i) * 0.02 * W;
        return <path key={i} d={`M ${x} 0 L ${x + 0.06 * W} 0 L ${x + 0.22 * W} ${0.7 * H} L ${x + 0.1 * W} ${0.7 * H} Z`} fill="#FFFFFF" opacity={0.07 + 0.03 * Math.sin(t + i)} />;
      })}
      <path d={`M -20 ${H + 20} L -20 ${fl} Q ${0.25 * W} ${fl - 0.03 * H} ${0.5 * W} ${fl} T ${W + 20} ${fl} L ${W + 20} ${H + 20} Z`} fill="#E8D49A" {...ink} />
      {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${r() * W} ${fl + (0.03 + 0.2 * r()) * H} q ${0.02 * W} ${-0.006 * H} ${0.04 * W} 0`} fill="none" stroke="#C8B070" strokeWidth={sw * 0.7} />)}
      {pieces.map((k, i) => {
        const x = [0.08, 0.92, 0.3, 0.7, 0.5][i]! * W, s = S * (0.8 + 0.3 * r());
        return <g key={i} transform={`translate(${x} ${fl + 0.01 * H}) scale(${(i % 2 ? -1 : 1) * s} ${s})`}>
          <SceneProp kind={k} t={t} part="back" v={(set.seed ?? 1) * 31 + i} /><SceneProp kind={k} t={t} part="front" v={(set.seed ?? 1) * 31 + i} /></g>;
      })}
      {Array.from({ length: 18 }, (_, i) => {
        const sp = 0.05 + 0.06 * r(), u = (r() + t * sp) % 1, x = r() * W + Math.sin(t * 2 + i) * 8, y = H * (0.75 - u * 0.75), s = (0.006 + 0.01 * r()) * W;
        return <circle key={i} cx={x} cy={y} r={s} fill="#E8FAFF" fillOpacity={0.5} stroke={INK} strokeWidth={sw * 0.5} />;
      })}
    </g>
  );
};

// ── explainer studio ────────────────────────────────────────────────────────────────────────────────────────────────────
const STUDIO: [string, string][] = [["#F4E6C8", "#E2C99A"], ["#D8ECEA", "#A8CFCB"], ["#F3D9D6", "#DDB0AA"], ["#DDE3F3", "#AEB9DC"], ["#E6EFD2", "#BFD39A"], ["#F1E0EE", "#D3B2CF"]];
const Studio: React.FC<P> = ({ W, H, t, r, sw, set }) => {
  const ink = inkOf(sw);
  const [back, fl] = set.night ? ["#2A3456", "#1C2440"] : STUDIO[(set.pal ?? 0) % STUDIO.length]!;
  const y0 = 0.7 * H;
  return (
    <g>
      <rect x={0} y={0} width={W} height={H} fill={back} />
      <circle cx={W / 2} cy={0.42 * H} r={0.42 * W} fill={lt(back, 0.25)} />
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 + t * 0.03;
        return <path key={i} d={`M ${W / 2} ${0.42 * H} L ${W / 2 + Math.cos(a) * 1.2 * H} ${0.42 * H + Math.sin(a) * 1.2 * H} L ${W / 2 + Math.cos(a + 0.12) * 1.2 * H} ${0.42 * H + Math.sin(a + 0.12) * 1.2 * H} Z`} fill={lt(back, 0.12)} opacity={0.5} />;
      })}
      {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={r() * W} cy={r() * 0.62 * H} r={0.006 * W} fill={dk(back, 0.15)} opacity={0.4 + 0.3 * Math.sin(t + i)} />)}
      <rect x={-20} y={y0} width={W + 40} height={H - y0 + 20} fill={fl} {...ink} />
      <rect x={-20} y={y0 + sw} width={W + 40} height={0.02 * H} fill={dk(fl, 0.08)} />
      <ellipse cx={W / 2} cy={0.8 * H} rx={0.4 * W} ry={0.03 * H} fill={dk(fl, 0.12)} />
    </g>
  );
};

export const SpecialBg: React.FC<{ set: SpecialSet; W: number; H: number; t: number }> = ({ set, W, H, t }) => {
  const r = rnd((set.seed ?? 1) * 9301 + 49297);
  const sw = Math.max(3, H / 280);
  const p: P = { W, H, t, r, sw, set };
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", inset: 0 }}>
      <defs>
        <filter id="sbg-wob" x="-2%" y="-2%" width="104%" height="104%">
          <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves={2} seed={set.seed ?? 3} />
          <feDisplacementMap in="SourceGraphic" scale={sw * 1.4} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g filter="url(#sbg-wob)">
        {set.mode === "body" ? <Body {...p} /> : set.mode === "space" ? <Space {...p} /> : set.mode === "sea" ? <Sea {...p} /> : <Studio {...p} />}
      </g>
    </svg>
  );
};
