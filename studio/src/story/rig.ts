/** 2.5D camera rig (props.meta.look = "2.5d"). The scene is a stack of planes at different depths (story/look25.tsx PLANE):
 *  sky / far band, mid-ground pieces, the ground with the cast, foreground plants. The camera moves through that stack the way
 *  a real one would, so every move shows depth:
 *    dolly-in / dolly-out   the camera travels forward / back: near planes grow faster than far ones
 *    truck-left / right     the camera slides sideways: near planes slide past faster than far ones
 *    crane-up / crane-down  the camera rises / sinks (crane-down from high = the establishing move into a new place)
 *    orbit-left / right     slides around the subject with a slight roll (a fake arc shot)
 *    dolly-zoom             the "vertigo" move: the cast holds its size while the background swells behind it
 *    handheld               a nervous hand-held frame (dread, chases)
 *    rack-focus             focus pulls from the far background to the cast
 *    punch                  a hard push in on the hit; snap-zoom = a comic crash zoom (lens, no parallax)
 *    static                 still alive: a slow breath and a small drift
 *  Old script values map onto these (zoom-in → dolly-in, pan-left → truck-left …). When a script asks for "static" or
 *  plain zooms over and over, the rig varies the move itself (scene openings get an establishing move).
 *  One continuous camera per scene: a beat on the same set and shot starts where the last one stopped. */

export type Move = "static" | "dolly-in" | "dolly-out" | "truck-left" | "truck-right" | "crane-up" | "crane-down"
  | "orbit-left" | "orbit-right" | "dolly-zoom" | "handheld" | "rack-focus" | "punch" | "snap-zoom";
export const MOVES: Move[] = ["static", "dolly-in", "dolly-out", "truck-left", "truck-right", "crane-up", "crane-down",
  "orbit-left", "orbit-right", "dolly-zoom", "handheld", "rack-focus", "punch", "snap-zoom"];

/** S: dolly (scale of the ground / cast plane; other planes scale 1 + (S-1)·k), x / y: camera offset in % of the frame
 *  (planes move k times it), fx / fy: the point it frames (%), rot: roll (deg), zoom: lens zoom (all planes alike),
 *  focus: 0 = cast sharp, 1 = background sharp. */
export type Rig = { scale: number; x: number; fx: number; fy: number; y?: number; rot?: number; zoom?: number; focus?: number };

type BeatLike = { id: string; camera: string; shot: string; mood: string; effect?: string; transition?: string };

const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
const smooth = (u: number) => { const c = clamp01(u); return c * c * (3 - 2 * c); };
const inOut = (u: number) => { const c = clamp01(u); return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2; };

/** The move this beat makes: the script's own (new names pass through), old names mapped, "static" / repeats varied. */
export function moveOf(beat: BeatLike, opening: boolean): Move {
  const c = (beat.camera || "static").toLowerCase();
  if ((MOVES as string[]).includes(c) && c !== "static") return c as Move;
  const h = hash(beat.id);
  if (c === "zoom-out") return "dolly-out";
  if (c === "pan-left") return "truck-left";
  if (c === "pan-right") return "truck-right";
  // a new place opens with an establishing move
  if (opening && beat.shot === "wide") return (["crane-down", "dolly-out", "truck-right", "crane-down", "truck-left"] as Move[])[h % 5]!;
  if (beat.mood === "dread" && h % 3 === 0) return "handheld";
  if (c === "zoom-in") return beat.shot === "closeup" ? "dolly-in" : (["dolly-in", "dolly-in", "orbit-left", "dolly-in", "orbit-right"] as Move[])[h % 5]!;
  if (beat.mood === "shock") return h % 2 ? "dolly-zoom" : "dolly-in";
  return (["static", "orbit-right", "static", "truck-left", "crane-up", "static", "orbit-left", "truck-right"] as Move[])[h % 8]!;
}

/** Where the camera is at progress u (0…1) of the beat. from = where the last beat on this set stopped (null = fresh). */
export function rig(beat: BeatLike, move: Move, u: number, f: number, hitF: number, fps: number, short: boolean, from: Rig | null,
  target: [number, number], noise: (f: number) => [number, number, number]): Rig {
  const A = short ? 1.2 : 1;  // the Short moves a little more
  const h = hash(beat.id), side = h % 2 ? 1 : -1;
  const S0f = from?.scale, X0 = from?.x ?? 0, Y0 = from?.y ?? 0, R0 = from?.rot ?? 0;
  let s0 = S0f ?? 1, s1 = s0, x0 = X0, x1 = X0 * 0.4, y0 = Y0, y1 = Y0 * 0.4, r0 = R0, r1 = R0 * 0.3;
  let zoom = 1, focus = 0, e = inOut(u);
  switch (move) {
    case "dolly-in": s1 = Math.min(1.5, s0 + 0.32 * A); break;
    case "dolly-out": s0 = Math.max(S0f ?? 0, 1.4 * A ** 0.5); s1 = 1; break;
    case "truck-left": case "truck-right": {
      const d = move === "truck-left" ? 1 : -1;
      x0 = from ? X0 : 6.5 * A * d; x1 = -6.5 * A * d; s0 = Math.max(s0, 1.2); s1 = s0 + 0.03; break;
    }
    case "crane-down": s0 = Math.max(S0f ?? 0, 1.28); s1 = 1.04; y0 = from ? Y0 : 7 * A; y1 = 0; break;
    case "crane-up": s0 = Math.max(s0, 1.1); s1 = s0 + 0.14; y0 = Y0; y1 = 6 * A; break;
    case "orbit-left": case "orbit-right": {
      const d = move === "orbit-left" ? 1 : -1;
      x0 = from ? X0 : 7 * A * d; x1 = -7 * A * d; r0 = from ? R0 : -2 * d; r1 = 2 * d; s0 = Math.max(s0, 1.22); s1 = s0 + 0.08; break;
    }
    case "dolly-zoom": {
      // before the hit: a slow push; from the hit: the dolly backs off while the lens zooms in, the cast holds its size
      const k = hitF > 0 ? clamp01((f - hitF) / (0.9 * fps)) : u;
      const pre = hitF > 0 ? smooth(f / Math.max(1, hitF)) : 0;
      const sA = 1.45;
      s0 = 1; s1 = 1; e = 0;
      const sNow = sA - (sA - 1) * inOut(k);
      return finish({ scale: sNow + 0.04 * pre, x: X0 * (1 - pre), y: Y0 * (1 - pre), rot: 0, zoom: sA / sNow, focus: 0, fx: target[0], fy: target[1] });
    }
    case "handheld": s0 = Math.max(s0, 1.12); s1 = s0 + 0.06; break;
    case "rack-focus": s1 = Math.min(1.5, s0 + 0.12 * A); focus = 1 - smooth(u / 0.55); break;
    case "punch": case "snap-zoom": s1 = s0 + 0.01; break;
    default: { // static: breathe + drift
      s1 = s0 > 1.25 ? s0 - 0.06 : s0 + 0.06 * A; x1 = X0 * 0.4 + 2.2 * A * side; e = smooth(u);
    }
  }
  let scale = s0 + (s1 - s0) * e;
  const x = x0 + (x1 - x0) * e, y = y0 + (y1 - y0) * e, rot = r0 + (r1 - r0) * e;
  if (move === "punch" && hitF > 0 && f >= hitF) {
    const k = (f - hitF) / fps, sp = 1 - Math.exp(-k * 14) * Math.cos(k * 18);
    scale += (short ? 0.2 : 0.12) * Math.min(1.15, sp) * (from ? 0.7 : 1);
  }
  if (move === "snap-zoom" && hitF > 0 && f >= hitF) zoom = 1 + (short ? 0.3 : 0.22) * (1 - Math.exp(-((f - hitF) / fps) * 22));
  return finish({ scale, x, y, rot, zoom, focus, fx: target[0], fy: target[1] });

  function finish(r: Rig): Rig {
    // hand-held wobble (always a trace of it while moving; strong for handheld)
    const amp = move === "handheld" ? 1 : beat.mood === "dread" || beat.mood === "shock" ? 0.35 : 0.12;
    const [nx, ny, nr] = noise(f);
    r.x += nx * 1.8 * amp; r.y = (r.y ?? 0) + ny * 1.4 * amp; r.rot = (r.rot ?? 0) + nr * 0.9 * amp;
    // glide onto the new speaker in under a second (the framing point), continuous within a scene
    const g = from ? smooth(f / (0.9 * fps)) : 1;
    r.fx = from ? from.fx + (target[0] - from.fx) * g : target[0];
    r.fy = from ? from.fy + (target[1] - from.fy) * g : target[1];
    return r;
  }
}

/** Smooth pseudo-random hand-held drift in [-1, 1]³ (sum of slow sines, deterministic per beat). */
export function handNoise(seed: string): (f: number) => [number, number, number] {
  const h = hash(seed), p = (k: number) => ((h >> (k * 3)) & 255) / 40.7;
  const n = (f: number, a: number, b: number, k: number) => 0.6 * Math.sin(f / a + p(k)) + 0.4 * Math.sin(f / b + p(k + 1));
  return (f) => [n(f, 17, 7.3, 0), n(f, 23, 9.1, 2), n(f, 29, 11.7, 4)];
}

/** Keep the ground plane covering the frame: clamp the camera offset (%) to what the dolly scale allows around the framing
 *  point (a shift past that would show the edge of the drawing). */
export function coverClamp(r: Rig): Rig {
  const S = r.scale, fx = r.fx / 100, fy = r.fy / 100;
  const cx = (v: number, o: number) => Math.max(-(1 - o) * (S - 1) * 100, Math.min(o * (S - 1) * 100, v));
  return { ...r, x: cx(r.x, fx), y: cx(r.y ?? 0, fy) };
}

/** Lens zoom + roll applied to the whole picture at once (no parallax): scaled enough that a roll never shows a corner. */
export function lensStyle(r: Rig, W: number, H: number): { transform: string; transformOrigin: string } {
  const rad = (Math.abs(r.rot ?? 0) * Math.PI) / 180;
  const margin = Math.cos(rad) + Math.sin(rad) * Math.max(W / H, H / W);
  return { transform: `rotate(${(r.rot ?? 0).toFixed(3)}deg) scale(${((r.zoom ?? 1) * margin).toFixed(4)})`, transformOrigin: `${r.fx}% ${r.fy}%` };
}

// ── clip style ("rickclips"-like short-form grammar) ────────────────────────────────────────────────────────────
/** Short-form story clips cut, they don't glide: a beat is split into hard-cut shots — an establishing two-shot, a single on
 *  whoever speaks, a cut on the hit to the listener's reaction or an extreme close-up of the speaker's face — each shot with a
 *  small push and a trace of hand-held, and a little impact (pop + blur) on every cut. Backgrounds go soft as the shot
 *  tightens (the depth planes keep their parallax). meta.camStyle = "clip" turns it on (default for Shorts). */
export type ClipShot = "wide" | "two" | "single" | "react" | "xcu";
export type Subject = { x: number; headY: number; h: number; talking: boolean; focused: boolean; crowd: boolean };

/** calm (the long video, user 2026-12-14: "sao máy quay quay liên tục vậy, còn ko theo dõi nổi nội dung"): a line is
 *  one shot; a second only when the line runs long, and no shot shorter than ~2 s — the short-form pace stays in Shorts */
export function clipPlan(beat: BeatLike & { start: number; end: number; hit: number }, subs: Subject[], opening: boolean, calm = false): { at: number; shot: ClipShot }[] {
  const dur = beat.end - beat.start, hitT = beat.hit - beat.start, h = hash(beat.id);
  const solo = subs.filter((s) => !s.crowd).length <= 1;
  const first: ClipShot = opening ? "wide" : solo ? (h % 3 ? "single" : "two") : (["single", "two", "single", "single"] as ClipShot[])[h % 4]!;
  const plan: { at: number; shot: ClipShot }[] = [{ at: 0, shot: first }];
  // a lone figure on a wide opening reads tiny on a phone: cut in early, keep the hit for the extreme close-up
  if (!calm && opening && solo && hitT > 1.3) plan.push({ at: Math.min(0.9, hitT * 0.45), shot: "single" });
  const cur = plan[plan.length - 1]!.shot;
  const strong = beat.camera === "punch" || beat.camera === "snap-zoom" || beat.camera === "dolly-zoom" || beat.mood === "shock" || beat.effect === "shake" || beat.effect === "flash";
  const gap = calm ? 2.2 : 0.55;
  if (calm && dur < 6) return plan;
  if (hitT > gap && dur - hitT > gap + 0.1) plan.push({ at: hitT, shot: strong ? (solo || h % 2 ? "xcu" : "react") : solo ? (cur === "single" ? "xcu" : "single") : first === "single" ? "react" : "single" });
  else if (dur > (calm ? 6 : 3.2)) plan.push({ at: dur * 0.55, shot: first === "single" ? (solo ? "two" : "react") : "single" });
  if (dur > (calm ? 11 : 5.5)) plan.push({ at: dur * 0.82, shot: plan[plan.length - 1]!.shot === "single" ? "two" : "single" });
  // short-form pace (2026-12-13): no shot holds past ~2.4 s; a long one is split, alternating the framing
  const ALT: Record<ClipShot, ClipShot> = { wide: "two", two: "single", single: solo ? "two" : "react", react: "single", xcu: "single" };
  for (let i = 0; i < plan.length; i++) {
    const end = plan[i + 1]?.at ?? dur, len = end - plan[i]!.at;
    if (len > (calm ? 6.5 : 2.4) && end - (plan[i]!.at + len / 2) > 0.8) plan.splice(i + 1, 0, { at: plan[i]!.at + len / 2, shot: ALT[plan[i]!.shot] });
  }
  return plan;
}

/** The clip camera at frame f of the beat (no continuity between beats: every beat opens on a cut). */
export function clipRig(beat: BeatLike & { start: number; end: number; hit: number }, subs: Subject[], f: number, fps: number, W: number, H: number,
  short: boolean, opening: boolean, noise: (f: number) => [number, number, number]): Rig & { cutAge: number } {
  const t = f / fps, plan = clipPlan(beat, subs, opening);
  let k = 0;
  for (let i = 0; i < plan.length; i++) if (t >= plan[i]!.at) k = i;
  const shot = plan[k]!.shot, t0 = plan[k]!.at, t1 = plan[k + 1]?.at ?? beat.end - beat.start;
  const u = clamp01((t - t0) / Math.max(0.3, t1 - t0));
  const people = subs.filter((s) => !s.crowd);
  const speaker = people.find((s) => s.talking) ?? people.find((s) => s.focused) ?? people[0] ?? subs[0];
  const listener = people.find((s) => s !== speaker && s.focused) ?? people.find((s) => s !== speaker) ?? speaker;
  const who = shot === "react" ? listener : speaker;
  let S = 1, tx = 50, ty = 45, fxp = 50, fyp = 50;
  if (who) {
    const hy = (who.headY / H) * 100, hx = (who.x / W) * 100, fill = who.h / H;
    // how much of the frame height the figure fills in each shot
    // framing by camera placement, never by cropping: the whole head stays inside, under a top margin kept for captions
    // (short) — the figure fills ~60 % of the frame on a single, ~90 % on a close shot (knees out, head never)
    const top = short ? 24 : 9, bottom = short ? 94 : 97;
    const want = { wide: 0, two: 0, single: short ? 0.56 : 0.6, react: short ? 0.56 : 0.6, xcu: short ? 0.74 : 0.8 }[shot];
    /** where the head point must land so the top of the figure (0.18 h above it) sits on the margin */
    const headAt = (screenFill: number) => top + 18 * screenFill;
    if (shot === "two" && people.length > 1) {
      const xs = people.map((p) => (p.x / W) * 100), mid = (Math.min(...xs) + Math.max(...xs)) / 2, span = Math.max(...xs) - Math.min(...xs);
      const tall = people.reduce((m, p) => (p.h > m.h ? p : m), people[0]!);
      const fT = tall.h / H, fit = (bottom - top) / 100 / (fT * 1.02);
      S = Math.max(1.05, Math.min(1.45, fit, 80 / Math.max(20, span + 30)));
      fxp = mid; fyp = (tall.headY / H) * 100; tx = 50; ty = headAt(fT * S);
    } else if (shot === "two") { S = Math.max(1.05, Math.min(1.35, (bottom - top) / 100 / fill)); fxp = hx; fyp = hy; tx = 50; ty = headAt(fill * S); }
    else if (shot === "wide") { S = 1.02; fxp = hx; fyp = hy; tx = hx; ty = hy; }
    else {
      S = Math.max(1.08, Math.min(shot === "xcu" ? 2.2 : 1.8, want / Math.max(0.05, fill)));
      fxp = hx; fyp = hy; tx = shot === "xcu" ? 50 : hx < 50 ? 45 : 55; ty = headAt(fill * S);
      // a single whose feet would fall off the frame bottom is pulled back until they fit (close shots may cut the knees)
      if (shot !== "xcu" && ty + 82 * fill * S > bottom) { S = Math.max(1.02, (bottom - top) / (100 * fill)); ty = headAt(fill * S); }
    }
  }
  // a small push through the shot (bigger on the extreme close-up), a pop on the cut
  const push = shot === "xcu" ? 0.035 : 0.025;
  const cutAge = t - t0;
  const pop = k > 0 || !opening ? Math.max(0, 1 - cutAge / 0.18) : 0;
  const scale = S * (1 + push * smooth(u)) * (1 + 0.02 * pop);
  const [nx, ny, nr] = noise(f);
  const hand = beat.mood === "dread" || beat.mood === "shock" ? 1 : 0.45;
  const r: Rig & { cutAge: number } = { scale, x: tx - fxp + nx * 0.6 * hand, y: ty - fyp + ny * 0.5 * hand, rot: nr * 0.5 * hand, zoom: 1, focus: 0, fx: fxp, fy: fyp, cutAge };
  if (beat.camera === "snap-zoom" && shot === "xcu") r.zoom = 1 + 0.12 * (1 - Math.exp(-cutAge * 18));
  return r;
}
