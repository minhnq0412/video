/** The door of the backdrop a puppet can walk to: the nearest house in the picture (its generated front door,
 *  gen/houses.tsx houseDoor) outdoors, the room's door indoors. Frame px; shared by VectorBg (the winding path leads
 *  to it) and depth.ts (the "door" slot). */
import { PROP_GEO } from "../puppet/Props";
import { HOUSE_KINDS, houseDoor } from "../puppet/gen/houses";
import type { BgSet } from "./VectorBg";

/** buildings without a generated door: the foot of the middle of the piece */
const BUILDING = /house|hut|cabin|cottage|barn|church|temple|shrine|pagoda|igloo|tent|castle|palace|shop|inn|tavern|tower|building|pavilion|mill/;

/** x, ground line y and door height (px) */
export type BgDoor = { x: number; y: number; h: number };

export function bgDoor(set: BgSet | null | undefined, W: number, H: number): BgDoor | null {
  if (!set) return null;
  if (set.mode === "in") return set.door === undefined ? null : { x: set.door * W, y: 0.655 * H, h: 0.41 * H };
  if (set.mode !== "out") return null;
  const hz = 0.6 * H, k0 = (0.34 * H) / (760 * 0.85);
  const pieces = [...set.pieces].sort((a, b) => (a.d ?? 0) - (b.d ?? 0));  // VectorBg's drawing (and seeding) order
  let best: (BgDoor & { d: number; off: number }) | null = null;
  pieces.forEach((p, i) => {
    const geo = PROP_GEO[p.kind];
    const gen = !!HOUSE_KINDS[p.kind];
    if (!geo || (!gen && !BUILDING.test(p.kind))) return;
    const d = Math.max(0, Math.min(1, p.d ?? 0.3));
    const y = hz + 0.02 * H + d * 0.2 * H, k = k0 * (0.95 + 0.6 * d) * (p.s ?? 1);
    const dr = gen ? houseDoor(p.kind, p.v ?? (set.seed ?? 1) * 1009 + i * 7919, geo) : { cx: 0, base: 0, w: 0.2 * geo.w, h: 0.35 * geo.h };
    if (!dr) return;
    const x = p.x * W + (p.flip ? -1 : 1) * k * dr.cx;
    if (x < 0.08 * W || x > 0.92 * W) return;
    const c = { x, y, h: dr.h * k, d, off: Math.abs(x - 0.5 * W) };
    if (!best || d > best.d + 0.05 || (Math.abs(d - best.d) <= 0.05 && c.off < best.off)) best = c;
  });
  const b = best as (BgDoor & { d: number }) | null;
  return b ? { x: b.x, y: b.y, h: b.h } : null;
}
