/** Depth on stage: besides the five front slots (far-left … far-right, all on the front floor line) a puppet can stand
 *  further into the picture and walk there along the ground of the backdrop:
 *    back-left / back-center / back-right  mid-ground, about half way to the horizon (smaller, higher up)
 *    distance                               far away, on the path if the backdrop has one
 *    door                                   at the door of the nearest house of the backdrop (or the room's door)
 *    away   (only as `to`)                  walks off along the path to the horizon and is gone
 *  `at: "door"` + `to` = comes out of the house; `to: "door"` = goes in (fades through the doorway); `to: "away"` = leaves.
 *  The backdrop (VectorBg.tsx) is fixed in frame units, so the spots come from the same numbers it is drawn with:
 *  horizon / wall foot, pieces at depth d, the winding path's centre line (Ground.tsx pathCentre), the doors the house
 *  generator draws (gen/houses.tsx houseDoor). */
import { bgDoor } from "./doors";
import { pathCentre } from "./Ground";
import type { BgSet } from "./VectorBg";

export const DEPTH_SLOTS = ["back-left", "back-center", "back-right", "distance", "door", "away"] as const;
const DEEP = new Set<string>(DEPTH_SLOTS);
export const isDeep = (slot?: string | null) => !!slot && DEEP.has(slot);
/** spots a puppet disappears into / appears from */
export const isPortal = (slot?: string | null) => slot === "door" || slot === "away";

/** x, floor line (px) and size (share of a front-row figure) of a place on the ground; u = depth 0 (front) … 1 (horizon) */
export type Spot = { x: number; floor: number; s: number; u: number };

export type DepthLayout = {
  spot: (slot: string) => Spot;
  /** x (px) of the path's centre at floor line y, if the backdrop has a winding path */
  pathX: ((y: number) => number) | null;
  /** floor line at depth u */
  floorAt: (u: number) => number;
  /** the path ends at a door (so "away" leaves across the grass instead) */
  pathToDoor: boolean;
};

export function depthLayout(set: BgSet | null | undefined, front: { floor: number; target: number }, frontX: (slot: string) => number,
  W: number, H: number): DepthLayout {
  const out = !set || set.mode !== "in";
  const hz = out ? 0.6 * H : 0.64 * H;  // horizon / wall foot (VectorBg)
  const far = hz + (out ? 0.03 : 0.02) * H;  // the deepest floor line someone can stand on
  // vanishing line: outdoors the eye is at the horizon; a room is shallow (people at the back wall are barely smaller)
  const vy = out ? hz - 0.02 * H : -0.2 * H;
  const floorAt = (u: number) => front.floor + (far - front.floor) * u;
  const sAt = (y: number) => Math.max(0.16, Math.min(1, (y - vy) / (front.floor - vy)));
  const at = (x: number, u: number): Spot => { const y = floorAt(u); return { x, floor: y, s: sAt(y), u }; };

  // the winding path (not a paved band: there the whole ground is the street)
  let pathX: DepthLayout["pathX"] = null;
  if (set && out && set.path && set.pathShape !== "band") {
    const C = pathCentre(set.seed ?? 1, W, H, hz, bgDoor(set, W, H));  // bottom → horizon (or the door), y decreasing
    pathX = (y: number) => {
      if (y >= C[0]![1]) return C[0]![0];
      for (let i = 1; i < C.length; i++) {
        const a = C[i - 1]!, b = C[i]!;
        if (y >= b[1]) return a[0] + (b[0] - a[0]) * ((a[1] - y) / Math.max(1e-6, a[1] - b[1]));
      }
      return C[C.length - 1]![0];
    };
  }

  // the door: the room's door, or the nearest house of the backdrop that is in the picture
  let door: Spot | null = null;
  const bd = bgDoor(set, W, H);
  if (bd) {
    const floor = Math.min(bd.y, front.floor - 0.03 * H);
    const s = Math.max(0.16, Math.min(0.9, (0.8 * bd.h) / front.target, out ? sAt(floor) * 1.6 : 1));
    door = { x: bd.x, floor, s, u: Math.max(0, Math.min(1, (front.floor - floor) / (front.floor - far))) };
  }

  const side = (x: number) => (pathX ? pathX(floorAt(0.88)) : x);
  const spot = (slot: string): Spot => {
    switch (slot) {
      case "back-left": return at(0.32 * W, 0.5);
      case "back-center": return at(pathX ? pathX(floorAt(0.5)) : 0.5 * W, 0.5);
      case "back-right": return at(0.68 * W, 0.5);
      case "distance": return at(side(0.5 * W), 0.88);
      // off to the horizon: along the path, unless the path ends at the house — then out past the side of it
      case "away": return { ...at(pathX && !bd ? pathX(far) : bd && out ? (bd.x > 0.5 * W ? 0.2 : 0.8) * W : 0.5 * W, 1), s: sAt(far) * 0.7 };
      case "door": return door ?? at(side(0.5 * W), 0.92);
      default: return { x: frontX(slot), floor: front.floor, s: 1, u: 0 };
    }
  };
  return { spot, pathX, floorAt, pathToDoor: !!(pathX && bd) };
}
