/** The 3D camera of a story beat (look "3d"): a real camera placed in the set, framing by distance instead of by zooming
 *  a picture, so nothing is ever cropped off. Clip grammar (rig.ts clipPlan: wide → two / single / reaction / close on
 *  the hit, hard cuts) or one continuous move per beat (cinema). Also the perspective transform that lays the flat cast
 *  layer (the 2D staging, W×H px) onto the plane z = 0 of the set. */
import * as THREE from "three";
import { type ClipShot, clipPlan, type Subject } from "../story/rig";
import { type Cam3, cameraOf, project } from "./Scene3D";
import { UNIT } from "./extrude";

export const FIG_H = 760 * UNIT * 0.86; // a standing puppet, soles to the top of the head (m)
const ease = (u: number) => u * u * (3 - 2 * u);
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261);

export type Sub3 = { x: number; z: number; h: number; talking: boolean; focused: boolean; crowd: boolean; lying?: boolean; w?: number };

/** distance at which a height `hm` fills share `fill` of a frame with vertical fov `fov` */
const distFor = (hm: number, fill: number, fov: number) => hm / (fill * 2 * Math.tan((fov * Math.PI) / 360));
/** look-at height that puts the top of a figure at share `top` of the frame from its top edge */
const lookY = (hm: number, fill: number, top: number) => hm - (0.5 - top) * (hm / fill);

/** what a `> cận <đồ>` shot looks at, in the set: the hand that holds it, or the set piece itself (m) */
/** a set piece seen from above (centre, half width, m): the camera must not stand inside one or look through one */
export type Wall = { x: number; z: number; r: number };
/** does the sight line camera → subject (x/z plane) pass through a piece? */
/** a set piece in the way of a lens at p looking at q (the lens inside it, or it on the sight line short of the subject) */
export const inWay = (w: Wall, p: readonly number[], q: readonly number[]) => blocked([w], p, q);
const blocked = (walls: Wall[], p: readonly number[], q: readonly number[]) => walls.some((w) => {
  const dx = q[0]! - p[0]!, dz = q[2]! - p[2]!, L = dx * dx + dz * dz || 1;
  const u = Math.max(0, Math.min(1, ((w.x - p[0]!) * dx + (w.z - p[2]!) * dz) / L));
  const lx = p[0]! - w.x, lz = p[2]! - w.z;
  if (lx * lx + lz * lz < (w.r + 0.5) * (w.r + 0.5)) return true;  // the lens inside / against a piece
  if (u > 0.8) return false;  // near / behind the subject: background, not in the way
  const cx = p[0]! + dx * u - w.x, cz = p[2]! + dz * u - w.z;
  return cx * cx + cz * cz < w.r * w.r;
});

/** the kinds of wide shot and of two-shot the story-wide plan rotates through (shotPlan) */
const WIDE = ["crane", "truck", "orbit", "push", "low", "rev", "high"] as const;
const TWO: [number, number][] = [[0.35, 0.8], [Math.PI - 0.3, 0.85], [-0.5, 0.55], [0.6, 1.25], [Math.PI + 0.45, 0.6], [-0.2, 0.95]];

export type InsertTarget = { x: number; y: number; z: number; size: number };
/** how long the camera stays on an object before going back to the people (s): a look, never a held card */
export const INSERT_HOLD = 2.2;

type BeatO = { id: string; start: number; end: number; hit: number; camera: string; mood: string; effect: string; shot: string; directed?: boolean | null; cast?: { pose?: string | null; crowd?: boolean | null; act?: string | null; with?: string | null }[] | null };
/** a line where something happens fast — a shock, a fall, a chase, a shout: in the calm long video these keep the quick
 *  short-form cutting and full camera moves, so the high points hit harder than the talk around them (user 2026-12-14:
 *  "làm theo hướng tốt hơn nữa" — pace follows the feeling) */
const HOT_MOOD = new Set(["shock", "dread", "tense", "scared", "fear", "panic", "action", "chase", "angry-fight"]);
const HOT_POSE = new Set(["running", "falling", "fighting", "screaming", "shouting", "chasing", "jumping", "fleeing", "dodging", "terrified", "scared", "shocked", "punching", "struggling", "tripping"]);
/** two people doing something to each other (hit, hug, give, push…): both must be in the frame for the whole line */
export const actPair = (o: BeatO) => (o.cast ?? []).some((c) => !c.crowd && !!c.act && !!c.with);
/** poses where the body does nothing: standing, talking, a feeling on the face */
const STILL = new Set(["", "standing", "talking", "idle", "sitting", "sitting-ground", "lying", "sleeping", "worried", "nervous", "sad", "smug",
  "grinning", "angry", "confused", "embarrassed", "thinking", "arms-crossed", "hands-on-hips", "scheming", "sleepy", "crouching"]);
export function intense(o: BeatO): boolean {
  return HOT_MOOD.has(String(o.mood)) || o.effect === "shake" || o.effect === "flash" || ["punch", "snap-zoom", "dolly-zoom", "whip"].includes(String(o.camera))
    || (o.cast ?? []).some((c) => !c.crowd && HOT_POSE.has(String(c.pose ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-")));
}
/** the cuts of one line (time from the line's start, framing) — shared by the camera and the story-wide plan */
export function cutPlan(o: BeatO, nPeople: number, subs2: Subject[], opening: boolean, clip: boolean, hasIns: boolean, calm = false): { at: number; shot: ClipShot | "insert" }[] {
  const aerial = o.camera === "aerial";
  const own: ClipShot = aerial ? "wide" : o.shot === "closeup" ? "single" : o.shot === "medium" ? "two" : "wide";
  const dur = o.end - o.start;
  calm = calm && !intense(o);
  let plan: { at: number; shot: ClipShot | "insert" }[] = clip && !o.directed && !aerial ? clipPlan(o as never, subs2, opening, calm) : [{ at: 0, shot: own }];
  // an act between two people (the spanking, 2026-12-14: only the mother was seen) is a two-shot; a reaction on the one it
  // is done to may follow late in a long line
  if (actPair(o) && !aerial && !hasIns) {
    plan = [{ at: 0, shot: "two" }];
    if (dur > 4.2) plan.push({ at: dur * 0.7, shot: "react" });
    return plan;
  }
  if (o.directed && own === "single" && o.hit - o.start > (calm ? 2 : 0.6) && o.end - o.hit > (calm ? 2 : 0.8) && (o.effect !== "none" || o.mood === "shock")) plan.push({ at: o.hit - o.start, shot: "xcu" });
  // a wide of a place nobody is acting in (or a long one) is cut once more past ~4.5 s: never a frozen picture
  if (!o.directed && !aerial && plan.length === 1 && plan[0]!.shot === "wide" && dur > (calm ? 7.5 : 4.5)) plan.push({ at: dur * 0.5, shot: "wide" });
  if ((o.directed || aerial) && plan.length === 1 && dur > (calm ? 6 : 3.2)) {
    const second: ClipShot = aerial ? "wide" : own === "single" ? (nPeople > 1 ? "two" : "react") : own === "two" ? "single" : "two";
    plan.push({ at: Math.min(aerial ? 2.6 : 2.8, dur * 0.55), shot: second });
    if (dur > (calm ? 11 : 6.4)) plan.push({ at: dur * 0.78, shot: own });
  }
  if (hasIns) {
    const rest = clip ? clipPlan(o as never, subs2, false, calm) : [{ at: 0, shot: own === "single" ? "two" as ClipShot : own }];
    const hold = Math.min(INSERT_HOLD, dur);
    plan = [{ at: 0, shot: "insert" as const }, ...rest.filter((p) => p.at > hold + 0.6), ...(dur - hold > 0.8 ? [{ at: hold, shot: (rest.find((p) => p.at <= hold) ?? rest[0]!).shot as ClipShot }] : [])]
      .sort((a, b) => a.at - b.at);
  }
  return plan;
}

type CamArgs = [o: BeatO, subs3: Sub3[], subs2: Subject[], t: number, aspect: number, short: boolean, opening: boolean, clip: boolean,
  noise: (f: number) => [number, number, number], f: number, ins?: InsertTarget | null, turn?: number, walls?: Wall[], rev?: boolean, prefs?: number[][],
  keep?: Sub3[]];

/** share of a person's figure inside the picture (0–1): a grid of points over the standing body, projected */
function shown(c: Cam3, s: Sub3, aspect: number): number {
  const fx = c.look[0] - c.pos[0], fy = c.look[1] - c.pos[1], fz = c.look[2] - c.pos[2], fl = Math.hypot(fx, fy, fz) || 1;
  const F = [fx / fl, fy / fl, fz / fl];
  let rx = -F[2]!, rz = F[0]!; const rl = Math.hypot(rx, rz) || 1; rx /= rl; rz /= rl;
  const U = [-rz * F[1]!, rz * F[0]! - rx * F[2]!, rx * F[1]!];  // right × forward
  const tv = Math.tan((c.fov * Math.PI) / 360), th = tv * aspect;
  // arms out (pointing, waving) reach past the cube head
  const w = s.w ?? (s.lying ? Math.max(0.5, s.h * 1.7) : Math.max(0.45, s.h * 0.75)), hh = s.lying ? Math.max(0.25, s.h) : s.h;
  let n = 0, k = 0;
  for (let i = 0; i <= 10; i++) for (let j = 0; j <= 4; j++) {
    const px = s.x + (i / 10 - 0.5) * w - c.pos[0], py = (j / 4) * hh - c.pos[1], pz = s.z - c.pos[2];
    const z = px * F[0]! + py * F[1]! + pz * F[2]!;
    k++;
    if (z <= 0.05) continue;
    const x = (px * rx + pz * rz) / z / th, y = (px * U[0]! + py * U[1]! + pz * U[2]!) / z / tv;
    if (Math.abs(x) <= 1 && Math.abs(y) <= 1) n++;
  }
  return n / k;
}

/** half a person at the edge of the picture for a second or two after a cut (user 2026-12-15: "chuyển cảnh thì bị cắt
 *  mất hình, cắt mất nhân vật trong 1-2s"): framing went by the spread of the cast at z = 0 plus a fixed margin, and the
 *  truck / orbit / angle then carried the outermost person over the edge. Every framing is now checked at the start,
 *  now and the end of its cut: anyone cut part-way is brought fully in by drawing the lens back along its sight line —
 *  ONE factor for the whole cut, so the picture never breathes. A single (one person's shot) keeps its subject whole
 *  and only steps back a little for a bystander; over-the-shoulder shots keep their deliberate edge. */
export function beatCam3(...args: CamArgs): Cam3 & { cutAge: number; shot: ClipShot | "insert" } {
  const cam = camAt(...args);
  const [o, subs3, , t, aspect] = args;
  // things the line is about (a burning haystack) must be in the picture too, not an orange sliver at the edge (Short 0:00,
  // 2026-12-15): kept at least mostly in, like the subject of a single
  const things = args[15] ?? [];
  if (cam.shot === "insert" || lastOts) return cam;
  const people = subs3.filter((s) => !s.crowd);
  if (!people.length && !things.length) return cam;
  const t0 = t - cam.cutAge, dur = o.end - o.start;
  const poses = [cam];
  for (const tt of [t0, t0 + 1, t0 + 2.5, dur - 0.02]) {
    if (tt < 0 || tt > dur || Math.abs(tt - t) < 1e-3) continue;
    const a = [...args] as CamArgs; a[3] = tt;
    const c = camAt(...a);
    if (Math.abs(tt - c.cutAge - t0) < 1e-3 && !lastOts) poses.push(c);
  }
  const single = cam.shot === "single" || cam.shot === "react" || cam.shot === "xcu";
  if (CLOSE && single) return cam;  // close framing: the frame edges cut the body on purpose
  const main = single ? people.find((s) => s.talking) ?? people.find((s) => s.focused) ?? people[0] : undefined;
  const cap = single ? 1.3 : 1.9;
  // drawn back by k along the sight line, then slid sideways by p (m, along the picture's horizontal): a pan keeps the
  // size of a single and moves a bystander either wholly in or wholly out of it
  const at = (c: Cam3, k: number, p = 0): Cam3 => {
    const fx = c.look[0] - c.pos[0], fz = c.look[2] - c.pos[2], l = Math.hypot(fx, fz) || 1, rx = -fz / l, rz = fx / l;
    return { ...c, pos: [c.look[0] + (c.pos[0] - c.look[0]) * k + rx * p, c.look[1] + (c.pos[1] - c.look[1]) * k, c.look[2] + (c.pos[2] - c.look[2]) * k + rz * p],
      look: [c.look[0] + rx * p, c.look[1], c.look[2] + rz * p] };
  };
  const bad = (c: Cam3) => people.some((s) => {
    const v = shown(c, s, aspect);
    return s === main ? v < 0.95 : v > 0 && v < 0.95;  // even a sliver at the edge counts as cut
  }) || things.some((s) => shown(c, s, aspect) < 0.8);
  if (!poses.some(bad)) return cam;
  const P = [0];
  for (let i = 1; i <= 22; i++) P.push(i * 0.1, -i * 0.1);
  for (let k = 1; k <= cap + 1e-6; k += 0.05)
    for (const p of P) if (!poses.some((c) => bad(at(c, k, p)))) return { ...at(cam, k, p), cutAge: cam.cutAge, shot: cam.shot };
  // the move itself carries someone across the edge (a truck past a bystander): no one setting holds for the whole cut,
  // so the lens holds still at the middle of its path and is framed there — a still picture beats a half person sliding by
  const avg = (key: "pos" | "look") => [0, 1, 2].map((i) => poses.reduce((a, c) => a + c[key][i]!, 0) / poses.length) as [number, number, number];
  const hold: Cam3 = { ...cam, pos: avg("pos"), look: avg("look"), roll: 0 };
  for (let k = 1; k <= cap + 1e-6; k += 0.05)
    for (const p of P) if (!bad(at(hold, k, p))) return { ...at(hold, k, p), cutAge: cam.cutAge, shot: cam.shot };
  return { ...at(cam, cap), cutAge: cam.cutAge, shot: cam.shot };
}

let lastOts = false;
/** close framing (Roblox-story Shorts, user 2026-12-19 "cho quay gần"): singles are waist-up / face, cut by the frame
 *  edges like the reference; set by StoryVideo from props.captionStyle === "punch", short only */
let CLOSE = false;
export const setCamClose = (on: boolean) => { CLOSE = on; };
function camAt(o: BeatO,
  subs3: Sub3[], subs2: Subject[], t: number, aspect: number, short: boolean, opening: boolean, clip: boolean, noise: (f: number) => [number, number, number], f: number,
  ins?: InsertTarget | null, turn = 1, walls: Wall[] = [], rev = false, prefs?: number[][], _keep?: Sub3[]): Cam3 & { cutAge: number; shot: ClipShot | "insert" } {
  lastOts = false;
  const fov = short ? 50 : 32;
  const fovH = (2 * Math.atan(Math.tan((fov * Math.PI) / 360) * aspect) * 180) / Math.PI;
  const aerial = o.camera === "aerial";
  // a framing the script asked for (`> cận Tũn`, `> toàn cảnh`) holds the whole line: no automatic cutting around it
  const own: ClipShot = aerial ? "wide" : o.shot === "closeup" ? "single" : o.shot === "medium" ? "two" : "wide";
  const dur = o.end - o.start;
  const calm = !short && !intense(o);
  const plan = cutPlan(o, subs3.filter((x) => !x.crowd).length, subs2, opening, clip, !!ins, calm);
  let k = 0;
  for (let i = 0; i < plan.length; i++) if (t >= plan[i]!.at) k = i;
  // the plan counted an insert the camera could not take (the thing is in no hand and no set piece): drop its entry so
  // every later cut still gets its own planned framing (the shift made cut 3 reuse cut 1's framing, 2026-12-14)
  if (prefs && prefs.length > plan.length) prefs = prefs.slice(prefs.length - plan.length);
  let shot = plan[k]!.shot;
  const t0 = plan[k]!.at, t1 = plan[k + 1]?.at ?? dur;
  // calm (long video): every move travels a third of its path, centred on it — the camera drifts, it does not sweep
  // a Short keeps its quick cutting, but a line where nobody does anything is not swept across (user 2026-12-15: "hình
  // ảnh chỉ quơ qua nhân vật mà nhân vật không làm gì"): the lens drifts there as in the long video; full moves only
  // over people acting (walking, fighting, an act between two, a pose change) or a hot line
  const still = !(o.cast ?? []).some((c) => !c.crowd && (!!c.act || !STILL.has(String(c.pose ?? "standing").trim().toLowerCase().replace(/[\s_]+/g, "-"))));
  const drift = calm || (short && still && !intense(o));
  const u = Math.max(0, Math.min(1, (t - t0) / Math.max(0.3, t1 - t0))), e = drift ? 0.5 + (ease(u) - 0.5) * 0.35 : ease(u);
  const people = subs3.filter((s) => !s.crowd);
  const all = people.length ? people : subs3;
  const xs = all.map((s) => s.x), mid = xs.length ? (Math.min(...xs) + Math.max(...xs)) / 2 : 0, span = xs.length ? Math.max(...xs) - Math.min(...xs) : 0;
  const hm = Math.max(FIG_H * 0.62, ...all.map((s) => s.h));
  // vertical frame: two figures standing slots apart read tiny side by side, so a two-shot of a wide pair becomes a
  // single on the speaker (shot / reverse-shot), the way short-form cartoons cut a dialogue
  if (short && shot === "two" && span > 1.9 && !actPair(o)) shot = "single";
  // a beat that comes back to the same scene must not come back to the same picture: side, height and size of every
  // framing vary per beat (and per cut), never per scene
  const vary = hash(`${o.id}|${k}|v`);
  // the line's number in the story: consecutive lines step through the framings below, so two lines in a row never
  // share one (a hash can repeat; a stride of 5 over 6 cannot)
  // (cuts inside one line step by 1: k = 0, 1, 2… are all different framings; the next line starts 5 further on)
  // stride 4 per line, 2 per cut: with 5 or 6 framings to cycle, no two consecutive cuts (inside a line or across
  // into the next one) ever land on the same framing
  const seq = (Number(o.id.replace(/\D/g, "")) || (hash(o.id) % 97)) * 4 + k * 2;
  const speaker = (o.directed ? people.find((s) => s.focused) : undefined) ?? people.find((s) => s.talking) ?? people.find((s) => s.focused) ?? people[0];
  const listener = people.find((s) => s !== speaker && s.focused) ?? people.find((s) => s !== speaker) ?? speaker;
  // where the top of the head sits (share of the frame from its top), per shot: the feet land near the lower edge, so a
  // tall 9:16 frame is never half empty floor; the set (houses, trees, sky) fills the space above instead
  const TOP: Record<string, [number, number]> = { insert: [0.3, 0.3], wide: [0.44, 0.3], two: [0.3, 0.2], single: [0.23, 0.15], react: [0.23, 0.15], xcu: [0.17, 0.1] };
  const top = (TOP[shot] ?? TOP.single!)[short ? 0 : 1];
  const h = hash(`${o.id}${k}`);
  let pos: [number, number, number] = [0, 1, 6], look: [number, number, number] = [0, 1, 0], roll = 0;
  const fitW = (w: number) => (w / 2) / Math.tan((fovH * Math.PI) / 360);
  if (shot === "insert" && ins) {
    // on the object, with room round it: the thing is a third of the picture and its place shows, never a lens pressed
    // into it (a burning haystack filled the whole frame through the grass, user 2026-12-15: "zoom sát lửa trong đống rơm")
    const d = Math.max(1.8, distFor(ins.size, short ? 0.36 : 0.32, fov)), s = vary % 2 ? 1 : -1, a = s * (0.25 + (vary % 3) * 0.08);
    pos = [ins.x + Math.sin(a) * d * (1 - 0.1 * e), ins.y + ins.size * 0.15, ins.z + Math.cos(a) * d * (1 - 0.1 * e)];
    look = [ins.x, ins.y, ins.z];
  } else if (shot === "wide") {
    const fill = short ? 0.44 : 0.5;
    const d = Math.max(distFor(hm, fill, fov), fitW(span + 2.2));
    const ly = lookY(hm, fill, top);
    const move = clip ? (short ? ["truck", "push", "low"][seq % 3] : ["crane", "truck", "orbit", "push", "low"][seq % 5]) : ({ "crane-down": "crane", "crane-up": "crane", "truck-left": "truck", "truck-right": "truck", "orbit-left": "orbit", "orbit-right": "orbit", "dolly-in": "push", "zoom-in": "push", "dolly-out": "pull", "zoom-out": "pull" } as Record<string, string>)[o.camera] ?? ["push", "truck", "orbit", "crane"][h % 4];
    // the story-wide plan picks the kind of wide too (shotPlan): the same place is never shown twice running from the same
    // spot — the crowd in the courtyard was seen from one place for a minute (2026-12-14). "rev" looks back from behind
    // the cast at the far side of the place; "high" from high up and to one side
    const pw = !aerial || k > 0 ? prefs?.[k]?.map((i) => WIDE[i]!).filter((m) => m !== "rev" || rev)[0] : undefined;
    switch (aerial && k === 0 ? "aerial" : pw ?? (aerial ? "crane" : move)) {
      case "rev": { const s = h % 2 ? 1 : -1; pos = [mid + s * lerp(-1.0, 1.0, e), ly + 0.9, -lerp(d * 1.05, d * 0.92, e)]; look = [mid, ly, 0]; break; }
      case "high": { const s = vary % 2 ? 1 : -1; pos = [mid + s * lerp(d * 0.7, d * 0.6, e), ly + 2.6, d * 0.72]; look = [mid, ly * 0.7, 0]; break; }
      // high above the place, looking down over it (the whole village, the field…), sinking slowly through the line
      // which side it drifts from, how high and how far: from the plan, so two overviews in a row never match
      case "aerial": { const av = prefs?.[k]?.[0] ?? h, s = av % 2 ? 1 : -1, far = 1 + (av % 3) * 0.14;
        pos = [mid + s * lerp(-1.4, 1.0, e) + s * (av % 3) * 0.9, lerp(ly + 3.6, ly + 2.8, e) * (0.85 + (av % 3) * 0.12), lerp(d * 1.3, d * 1.12, e) * far]; look = [mid - s * 0.5, ly * 0.6, -1.5]; break; }
      case "crane": pos = [mid, lerp(ly + 3.4, ly + 0.4, e), lerp(d * 1.25, d, e)]; look = [mid, lerp(ly - 0.6, ly, e), 0]; break;
      case "truck": { const s = h % 2 ? 1 : -1; pos = [mid + s * lerp(-1.6, 1.6, e), ly + 0.3, d]; look = [mid + s * lerp(-0.6, 0.6, e), ly, 0]; break; }
      case "orbit": { const s = h % 2 ? 1 : -1, a = s * lerp(-0.32, 0.14, e); pos = [mid + Math.sin(a) * d, ly + 0.5, Math.cos(a) * d]; look = [mid, ly, 0]; roll = s * lerp(-0.8, 0.8, e); break; }
      case "low": pos = [mid + lerp(-0.8, 0.8, e), 0.5, d * 0.95]; look = [mid, ly + 0.35, 0]; break;
      case "pull": pos = [mid, ly + 0.4, lerp(d * 0.85, d * 1.08, e)]; look = [mid, ly, 0]; break;
      default: pos = [mid, ly + 0.4, lerp(d * 1.12, d * 0.97, e)]; look = [mid, ly, 0];
    }
  } else if (shot === "two" && people.length > 1) {
    const fill = short ? 0.58 : 0.54;
    const d = Math.max(distFor(Math.max(hm, FIG_H * 0.8), fill, fov), fitW(span + 1.6));
    const ly = lookY(hm, fill, top);
    // a two-shot from one of four places: front left / right, low, high — the set behind changes with it
    const TW: [number, number][] = prefs?.[k]?.length ? TWO.filter((x, i) => rev || ![1, 4].includes(i)) : rev ? [[0.35, 0.8], [Math.PI - 0.3, 0.85], [-0.5, 0.55], [0.6, 1.25], [Math.PI + 0.45, 0.6], [-0.2, 0.95]]
      : [[0.35, 0.8], [-0.5, 0.55], [0.6, 1.25], [-0.2, 0.95]];
    const dd = lerp(d * 1.08, d * 0.94, e);
    for (let i = 0; i < 5; i++) {
      const pick = prefs?.[k]?.length ? prefs[k]!.map((j) => TWO[j]!).filter((x) => TW.includes(x)) : null;
      const [a0, yk] = pick?.length ? pick[Math.min(i, pick.length - 1)]! : TW[(seq + (i < 4 ? i : 0)) % TW.length]!, a = Math.abs(a0) > 1.5 ? a0 : a0 * turn;
      pos = [mid + Math.sin(a) * dd + Math.sign(a) * lerp(0.4, 0, e), ly * yk, Math.cos(a) * dd]; look = [mid, ly, 0];
      if (pick?.length || !blocked(walls, pos, look)) break;  // planned: kept — Set3D clears what stands in the way
    }
  } else {
    const who = (shot === "react" ? listener : speaker) ?? all[0] ?? { x: 0, z: 0, h: FIG_H };
    const other = shot === "react" ? speaker : listener;
    // six kinds of single, taken in turn line after line: three-quarter waist shot, low angle from the other side,
    // tight face, high side view of the whole figure, over the other one's shoulder, eye level knees-up. Each puts a
    // different part of the set behind the face, so the same person said about twice never gives the same picture
    // six kinds of single, clearly apart (camera height in figure heights `cy`, look height `ly` from the fill):
    // three-quarter waist shot · low hero angle from the other side · tight face · high, the whole figure on the ground ·
    // over the listener's shoulder · side view eye level. Taken in turn line after line (cuts inside a line step on),
    // each puts a different part of the set behind the face
    // + (all-3D cast outdoors) two reverse angles: the camera round the other side, the far side of the place behind
    type Rec = { a: number; cy: number; f: number; ots?: boolean; rev?: boolean };
    const ALL: Rec[] = [{ a: 0.35, cy: 0.78, f: 1 }, { a: 0.3, cy: 0.8, f: 0.95, rev: true }, { a: -0.6, cy: 0.18, f: 0.85 }, { a: 0.08, cy: 0.86, f: 1.35 },
      { a: -0.4, cy: 0.4, f: 1.1, rev: true }, { a: 0.5, cy: 2.3, f: 0.6 }, { a: 0, cy: 0.8, f: 0.85, ots: true }, { a: -0.32, cy: 0.62, f: 0.75 }];
    // over-the-shoulder in Shorts too (2026-12-18): a foreground shoulder gives the vertical frame depth and a second person
    const canOts = !!(other && other !== who && !(other as Sub3).crowd && !(who as Sub3).crowd && turn > 0.5 && Math.abs(other.x - who.x) < 3.2 && Math.abs(other.x - who.x) > 0.9);
    const ok = (r: Rec) => (!r.ots || canOts) && (!r.rev || rev);
    const R = ALL.filter(ok);
    // the story-wide plan (shotPlan): for this cut, the framings this person has gone longest without, in order
    const planned = prefs?.[k]?.map((i) => ALL[i]!).filter(ok);
    const base = o.directed ? (shot === "xcu" ? 1.15 : short ? 0.74 : 0.82) : shot === "xcu" ? (short ? 0.84 : 0.9) : short ? 0.66 : 0.72;
    const s0 = other && other !== who ? (other.x > who.x ? 1 : -1) : h % 2 ? 1 : -1;
    const push = shot === "xcu" ? 0.1 : 0.12;
    // this line's framing, or — if a set piece would stand in the way — the next ones in turn
    // someone lying on the ground: seen from above and in front, the whole body and the face — a low or reverse lens looks
    // along the body from the feet and cuts the head (3:55, 2026-12-14). Side by the plan's pick, so it still varies
    const lyingWho = !!(who as Sub3).lying;
    const tries: Rec[] = lyingWho ? [{ a: (planned?.[0]?.a ?? 0.3) >= 0 ? 0.3 : -0.3, cy: 1.9, f: 0.75 }]
      : shot === "xcu" ? [{ a: 0.15, cy: 0.86, f: 1 }] : planned?.length ? planned : R.map((_, i) => R[(seq + i) % R.length]!);
    for (const r of [...tries, tries[0]!]) {
      // never a giant face: the blocky head is a third of the figure, so a fill near 1 was a screen of face (user
      // 2026-12-15 "zoom sát quá"). A single shows the person in the place — long: knees up at most, short: a little closer.
      // A seated / crouched figure is framed by a standing height, so sitting down does not pull the lens in
      // squeezed into a range (not clipped), so the kinds of single still differ in size and never read as one framing
      const raw = base * r.f, lo = CLOSE && short ? 0.85 : short ? 0.44 : 0.3, hi = CLOSE && short ? 1.4 : short ? 0.72 : 0.56;  // short: a little bigger (2026-12-18), still never a screen of face
      const fill = lo + (hi - lo) * Math.max(0, Math.min(1, (raw - 0.4) / (1.55 - 0.4)));
      const hh = lyingWho ? who.h : Math.max(who.h, FIG_H * 0.8);  // lying: its own framing (from above), as before
      // someone lying is framed by their short lying height: the head alone filled a vertical frame (Short 0:20,
      // 2026-12-15) — stand further back so the bed and the room show round them
      // vertical: the feet near the bottom edge whatever the size (head at 23% with a 40% figure left the lower 40% of
      // every single as empty blurred floor, user 2026-12-18 "bố cục trong 1 khung rất tệ"); the captions sit above the head
      const fillH = fill * who.h / hh;
      const topS = short && !lyingWho && shot !== "xcu" ? Math.max(0.2, Math.min(0.5, 0.9 - fillH)) : top;
      const d = distFor(hh, fill, fov) * (lyingWho ? (short ? 1.6 : 1.3) : 1), ly = lookY(who.h, fillH, topS), cy = who.h * r.cy;
      lastOts = !!(r.ots && other);
      if (r.ots && other) {
        // just behind and outside the listener: their shoulder and head fill one edge, the speaker's face across
        const dir = Math.sign(other.x - who.x) || 1;
        pos = [other.x + dir * lerp(0.75, 0.65, e), cy, other.z + lerp(1.7, 1.55, e)];
        look = [who.x + dir * 0.15, ly, who.z];
      } else {
        const a = s0 * r.a * turn, d0 = Math.hypot(d, cy - ly);
        const at = (dd: number): [number, number, number] => [who.x + Math.sin(a) * dd, cy, who.z + (r.rev ? -1 : 1) * Math.cos(a) * dd];
        look = [who.x + s0 * 0.1, r.cy > 1.5 ? ly * 0.7 : ly, who.z];
        // behind the cast stand the houses and trees of the set: a reverse angle that would put the lens in a house steps
        // in closer (a tighter shot, the far side of the place still behind) instead of being dropped for the front view
        // again — dropping it was why every close shot had the same house behind it (2026-12-14). One distance per cut,
        // checked at both ends of the push, so the camera never jumps mid-shot.
        let k = 1;
        // still in the way at every distance: the shot is taken anyway, a little closer — Set3D clears what stands in
        // front of a reverse lens, the way a film crew moves a prop out of a reverse shot
        // (2026-12-15: no longer — stepping in made a giant head out of a single, Short 0:02; the lens keeps its distance
        // and Set3D takes the piece out of the shot)
        pos = at(d0 * k * (1 - push * e));
      }
      // a planned framing is kept even when a set piece stands in the way: Set3D takes that piece out of the shot (as a
      // crew would), where falling back to the next framing handed the cut the one just used (A-B-A, 2026-12-14)
      if (r.rev || planned?.length || !blocked(walls, pos, look)) break;
    }
  }
  const [nx, ny, nr] = noise(f);
  const hand = o.mood === "dread" || o.mood === "shock" ? 0.03 : 0.012;
  pos = [pos[0] + nx * hand, pos[1] + ny * hand, pos[2]];
  return { pos, look, fov, roll: roll + nr * 0.25, cutAge: t - t0, shot };
}

/** solve the 3×3 homography taking (0,0) (w,0) (w,h) (0,h) to four screen points, as a CSS matrix3d */
export function cardMatrix(w: number, h: number, q: [number, number][]): string {
  const src: [number, number][] = [[0, 0], [w, 0], [w, h], [0, h]];
  const A: number[][] = [], B: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i]!, [X, Y] = q[i]!;
    A.push([x, y, 1, 0, 0, 0, -x * X, -y * X]); B.push(X);
    A.push([0, 0, 0, x, y, 1, -x * Y, -y * Y]); B.push(Y);
  }
  // Gaussian elimination
  for (let c = 0; c < 8; c++) {
    let p = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r]![c]!) > Math.abs(A[p]![c]!)) p = r;
    [A[c], A[p]] = [A[p]!, A[c]!]; [B[c], B[p]] = [B[p]!, B[c]!];
    for (let r = 0; r < 8; r++) {
      if (r === c) continue;
      const m = A[r]![c]! / A[c]![c]!;
      for (let k = c; k < 8; k++) A[r]![k]! -= m * A[c]![k]!;
      B[r]! -= m * B[c]!;
    }
  }
  const x = B.map((b, i) => b / A[i]![i]!);
  const [a, b, c, d, e, f, g, hh] = x as [number, number, number, number, number, number, number, number];
  return `matrix3d(${a},${d},0,${g},${b},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}

/** the CSS transform laying the cast layer (W×H px; floor line `floorPx`, `pxm` px per metre) onto z = 0 of the set */
export function castCard(cam: Cam3, W: number, H: number, floorPx: number, pxm: number, cw = W, ch = H): string {
  const pc = cameraOf(cam, W / H);
  const world = (x: number, y: number): [number, number, number] => [(x - cw / 2) / pxm, (floorPx - y) / pxm, 0];
  const q = ([[0, 0], [cw, 0], [cw, ch], [0, ch]] as [number, number][]).map(([x, y]) => { const p = project(pc, world(x, y), W, H); return [p[0], p[1]] as [number, number]; });
  return cardMatrix(cw, ch, q);
}

/** the same as a flat 2D matrix (exact at three points around `cx` on the floor line): Chrome re-draws a 2D-transformed
 *  layer at its final size, so the puppets stay sharp in a close shot, where a matrix3d layer would be blown up blurry */
export function castCard2d(cam: Cam3, W: number, H: number, floorPx: number, pxm: number, cw: number, cx: number): string {
  const pc = cameraOf(cam, W / H);
  const P = (x: number, y: number) => project(pc, [(x - cw / 2) / pxm, (floorPx - y) / pxm, 0], W, H);
  const span = pxm * 1.2;
  const [x0, y0] = P(cx - span, floorPx), [x1, y1] = P(cx + span, floorPx), [x2, y2] = P(cx, floorPx - pxm * 2);
  // solve the affine map: (cx−span, f) → p0, (cx+span, f) → p1, (cx, f−2pxm) → p2
  const a = (x1 - x0) / (2 * span), b = (y1 - y0) / (2 * span);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
  const c = (x2 - mx) / (-pxm * 2), d = (y2 - my) / (-pxm * 2);
  const e = mx - a * cx - c * floorPx, f = my - b * cx - d * floorPx;
  return `matrix(${a},${b},${c},${d},${e},${f})`;
}
export { THREE };


/** Story-wide shot plan: walks every line in order, cut by cut (the same cuts the camera makes), and for each close
 *  cut lists the single framings (indices into the eight kinds of beatCam3) that the person on screen has gone longest
 *  without — never the framing the cut before used. A per-frame camera cannot remember what it showed; this plan does,
 *  so the same face in the same framing cannot come back a line or two later (user 2026-12-14: "lặp đi lặp lại").
 *  `can(beat)` says which kinds the set allows there (reverse angles, over-the-shoulder), so the plan only counts
 *  framings the camera can really take. */
export function shotPlan<B extends Omit<BeatO, "cast"> & { speaker?: string | null; cast?: { who: string; focused?: boolean; crowd?: boolean; pose?: string | null }[] }>(
  beats: B[], clip: boolean, opening: (i: number) => boolean, can: (b: B) => { rev: boolean; ots: boolean }, ins: (b: B) => boolean, calm = false, short = false): Map<string, number[][]> {
  const KINDS = 8, REV = [1, 4], OTS = 6;
  const used = new Map<string, number[]>();
  const out = new Map<string, number[][]>();
  let n = 0, prev = -1, prevFam = -1;
  // wide kinds that give nearly the same picture of an empty place (all low and in front, a few metres out): two wides
  // in a row from one family read as one held frame (the 2026-12-14 scarecrow, truck then orbit) — crane/high, the
  // level front moves, low, reverse
  const FAM = [0, 1, 1, 1, 2, 3, 0];
  beats.forEach((b, bi) => {
    const people = (b.cast ?? []).filter((c) => !c.crowd);
    const subs2 = (b.cast ?? []).map((c) => ({ crowd: !!c.crowd })) as unknown as Subject[];
    const focus = people.find((c) => c.focused)?.who;
    const talk = b.speaker && b.speaker !== "narrator" && people.some((c) => c.who === b.speaker) ? b.speaker : undefined;
    const speaker = (b.directed ? focus : undefined) ?? talk ?? focus ?? people[0]?.who ?? "-";
    const listener = people.find((c) => c.who !== speaker && c.focused)?.who ?? people.find((c) => c.who !== speaker)?.who ?? speaker;
    const { rev, ots } = can(b);
    // over-the-shoulder is left out: whether it fits depends on where the two stand (known only at render), and a plan
    // that counts a framing the camera then cannot take hands the cut back to the one just used
    const okK = (i: number) => (rev || !REV.includes(i)) && (i !== OTS || (ots && false));
    const list: number[][] = [];
    for (const c0 of cutPlan(b, people.length, subs2, opening(bi), clip, ins(b), calm)) {
      // a vertical frame turns a two-shot of a pair standing apart into a single on the speaker (beatCam3): plan it as that
      // single, or it reuses the framing the speaker just had (2026-12-14, Short s03 → s04)
      const c = short && c0.shot === "two" && !actPair(b as unknown as BeatO) ? { ...c0, shot: "single" as ClipShot } : c0;
      if (c.shot === "wide" || c.shot === "two") {
        // wides / two-shots: per place, the kind least recently used there (reverse kinds only where possible)
        const scene = `${c.shot}|${JSON.stringify((b as { bgSet?: { seed?: unknown; kind?: unknown } | null }).bgSet?.seed ?? "")}|${(b as { place?: string }).place ?? ""}`;
        const N = c.shot === "wide" ? 7 : 6, R = c.shot === "wide" ? [5] : [1, 4];
        const u = used.get(scene) ?? Array.from({ length: N }, () => -1e9);
        const h = hash(`${b.id}|${list.length}|w`);
        const order = Array.from({ length: N }, (_, i) => i).filter((i) => rev || !R.includes(i))
          .sort((x, y) => (u[x]! - u[y]!) || (((x * 5 + h) % N) - ((y * 5 + h) % N)));
        // an aerial line opens high whatever the plan says
        const aerialOpen = (b as { camera?: string }).camera === "aerial" && list.length === 0;
        const fam = (i: number) => (c.shot === "wide" ? FAM[i]! : i);
        const pick = c.shot === "wide" && !aerialOpen ? [...order.filter((i) => fam(i) !== prevFam), ...order.filter((i) => fam(i) === prevFam)] : order;
        list.push(pick);
        u[pick[0]!] = n++;
        used.set(scene, u);
        prev = -1;
        prevFam = c.shot === "wide" ? (aerialOpen ? 0 : fam(pick[0]!)) : -1;
        continue;
      }
      prevFam = -1;
      if (c.shot !== "single" && c.shot !== "react") { list.push([]); prev = -1; continue; }
      const who = c.shot === "react" ? listener : speaker;
      const u = used.get(who) ?? Array.from({ length: KINDS }, () => -1e9);
      const h = hash(`${b.id}|${list.length}`);
      const order = Array.from({ length: KINDS }, (_, i) => i).filter(okK)
        .sort((x, y) => (u[x]! - u[y]!) || (((x * 5 + h) % KINDS) - ((y * 5 + h) % KINDS)));
      const pref = [...order.filter((i) => i !== prev), ...order.filter((i) => i === prev)];
      list.push(pref);
      u[pref[0]!] = n++;
      used.set(who, u);
      prev = pref[0]!;
    }
    out.set(b.id, list);
  });
  return out;
}
