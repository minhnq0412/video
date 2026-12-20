/** Can the camera go round to the far side of the cast in this line (a reverse angle)? Shared by the renderer
 *  (StoryVideo.tsx) and the pre-render camera check (scripts/camcheck.ts), so the check sees exactly what the render does.
 *  Pure data — no React — so the check runs in plain node in seconds. */
import { VOXEL_KINDS } from "../three/blocky/voxkinds";
import { DEFS } from "../puppet/sets";

/** pieces with a part drawn in front of the cast (a table top, a boat's hull) stay with the cast layer, so that part can
 *  still hide the legs of whoever sits behind it; every other prop of the beat stands in the 3D set */
export const OLD_FRONT = new Set(["table", "desk", "stall", "counter", "computer", "boat", "cage"]);
export const hasFront = (k: string) => OLD_FRONT.has(k) || !!DEFS[k]?.f;
/** a bed / bench / hammock only needs its front part over the cast while someone sits or lies on it; empty, it stands in
 *  the 3D set like any prop — and then the camera may go round to the other side (it was a flat card in every line of
 *  a scene with an empty bamboo bed, so no reverse angle was ever taken there and every shot had the same house behind,
 *  2026-12-14). Boats, tables, counters, cages keep the front always (people stand in / behind them). */
const SEATED = new Set(["sitting", "sitting-ground", "lying", "sleeping", "kneeling", "squatting", "crouching", "lying-face-down", "unconscious", "dead"]);
export const frontIn = (beat: { cast: { pose?: string; poseAfter?: string; kitStyle?: string }[] }) => {
  const seated = beat.cast.some((c) => SEATED.has(String(c.pose ?? "")) || SEATED.has(String(c.poseAfter ?? "")));
  // with the blocky cast a modelled piece (a bed, a chõng) is a real block model in the set: people lie on its top, it is
  // never the flat card over the cast (that card read as a pane of glass in oblique shots, 2026-12-15)
  const blocky = beat.cast.some((c) => c.kitStyle === "blocky");
  return (k: string) => !(blocky && VOXEL_KINDS.has(k)) && (OLD_FRONT.has(k) || (seated && !!DEFS[k]?.f));
};
/** a cast member drawn as a real 3D block figure (not an animal, not the host) */
export const blockyable = (m: { kit?: unknown }) => {
  const k = m.kit as { animal?: string; host?: boolean } | null | undefined;
  return !!k && typeof k === "object" && !k.animal && !k.host;
};
/** reverse angles are possible: outdoors, every figure a 3D block figure, no prop that must stay drawn over the cast */
export const revOk = (b: { bgSet?: { mode?: string } | null; cast: { kit?: unknown; kitStyle?: string; pose?: string; poseAfter?: string }[]; props?: { kind: string }[] | null }) => {
  if (!b.bgSet || b.bgSet.mode === "in" || !b.cast.length) return false;
  if (!b.cast.some((c) => c.kitStyle === "blocky") || !b.cast.every((c) => blockyable(c))) return false;
  const front = frontIn(b);
  return !(b.props ?? []).some((pr) => front(pr.kind));
};
