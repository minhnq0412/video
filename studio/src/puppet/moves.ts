/** Everyday body language for the puppets (shared by the classic and the chibi kit). Arm angles were solved with
 *  inverse kinematics on the adult rig (shoulder (∓60, 170), upper 100, forearm+hand 110) so hands land on the face,
 *  head, chest, belly or hips. Three kinds:
 *  - HOLD: moves in and STAYS (hands on hips, arms crossed…) — the last key is the held pose;
 *  - LOOP: repeats for the whole line (clapping, nodding, dancing…);
 *  - ONCE: plays and returns to rest (yawn, sigh…). */
import type { Pose } from "./rig";
import type { Hands } from "./Character";
import type { PGesture } from "./motions";

type P = Partial<Pose>;
type Key = [number, P];
const R = (r: Hands["r"], l: Hands["l"] = "relaxed"): Hands => ({ r, l });
const both = (u: number, f: number): P => ({ ru: u, rf: f, lu: u, lf: f });

/** Ease into `p` and keep it. Optional `life` keys (after the entrance) add small motion while holding. */
function hold(p: P, hands: Hands, enter = 0.35, life: Key[] = []): PGesture {
  return { expr: "neutral", hands: [[0, R("relaxed")], [enter * 0.6, hands]], keys: [[0, {}], [enter, p], ...life.map(([t, q]): Key => [enter + t, { ...p, ...q }])] };
}
/** Repeat `frames` (evenly spaced, `step` s apart) for the whole line. */
function loop(frames: P[], hands: Hands, step: number): PGesture {
  const keys = [...frames, frames[0]!].map((p, i): Key => [i * step, p]);
  return { expr: "neutral", loop: true, hands: [[0, hands]], keys };
}
/** Two poses alternating every `step` s. */
const alt = (a: P, b: P, hands: Hands, step: number) => loop([a, b], hands, step);

const FACE = (k: "r" | "l") => (k === "r" ? { ru: 145, rf: -104 } : { lu: 145, lf: -104 });
const HEADTOP = { ru: 152, rf: -143, lu: 152, lf: -143 };
const HIPS = both(43, -37);
const CROSSED = { ru: 26, rf: -110, lu: 30, lf: -104 };

export const MOVES: Record<string, PGesture> = {
  // ── talking / listening ──
  nod: loop([{ head: 0 }, { head: 7, bob: -1 }], R("relaxed"), 0.32),
  headshake: loop([{ head: -6, lean: -0.8 }, { head: 6, lean: 0.8 }], R("relaxed"), 0.22),
  explain: alt({ ru: 40, rf: 60, lu: 18, lf: 30, head: -2 }, { ru: 46, rf: 80, lu: 22, lf: 40, head: 1 }, R("open", "relaxed"), 0.45),
  count: alt({ ru: 34, rf: -90, lu: 34, lf: -70, head: 3 }, { ru: 34, rf: -96, lu: 36, lf: -64, head: 4 }, R("point", "open"), 0.4),
  listen: hold({ ru: 113, rf: -128, head: 8, lean: -1 }, R("open")),
  phone: hold({ ru: 113, rf: -128, head: 5 }, R("fist"), 0.35, [[0.6, { head: 7 }], [1.2, { head: 4 }], [1.8, { head: 6 }]]),
  whisper: hold({ ru: 130, rf: -93, head: 9, lean: 2 }, R("open")),
  shout: hold({ ...both(130, -93), head: -5, lean: -2, bob: 2 }, R("open", "open")),
  scold: alt({ ru: 60, rf: 150, head: -3, lean: 1 }, { ru: 60, rf: 170, head: -1, lean: 1 }, R("point"), 0.18),
  pointSelf: hold({ ru: 15, rf: -104, head: -3 }, R("point")),
  beckon: alt({ ru: 60, rf: 40 }, { ru: 60, rf: 100 }, R("open"), 0.3),
  stop: hold({ ru: 82, rf: 96, lean: -1.5, head: -2 }, R("present")),
  presentBoth: hold({ ...both(55, 80), head: -3 }, R("present", "present")),
  openArms: hold({ ...both(80, 84), head: -4, bob: 2 }, R("open", "open")),

  // ── emotions with the whole body ──
  clap: alt(both(45, -69), both(27, -79), R("open", "open"), 0.14),
  facepalm: hold({ ...FACE("r"), head: 9, lean: 1 }, R("open"), 0.3, [[0.8, { head: 10 }], [1.6, { head: 8 }]]),
  holdHead: loop([{ ...HEADTOP, head: -2, bob: 0 }, { ...HEADTOP, ru: 148, lu: 156, head: 2, bob: -2 }], R("open", "open"), 0.12),
  coverMouth: hold({ ru: 146, rf: -84, head: 4, lean: -1 }, R("open")),
  coverFace: hold({ ...FACE("r"), ...FACE("l"), head: 6 }, R("open", "open")),
  wipeTears: alt({ ...FACE("r"), head: 6 }, { ru: 140, rf: -96, head: 7 }, R("fist"), 0.35),
  bellyLaugh: alt({ ...both(23, -60), head: -4, bob: 0 }, { ...both(25, -56), head: -8, bob: 6, lean: -1 }, R("open", "open"), 0.16),
  fistPump: alt({ ru: 150, rf: 165, bob: 6 }, { ru: 128, rf: 112, bob: 0 }, R("fist"), 0.28),
  victory: hold({ ...both(150, 150), bob: 6, head: -4 }, R("open", "open"), 0.3, [[0.3, { bob: 0 }], [0.6, { bob: 6 }]]),
  handsUp: hold({ ...both(110, 172), head: 3, lean: -1 }, R("open", "open")),
  nervous: alt({ ...both(30, -94), head: 6 }, { ru: 33, rf: -88, lu: 28, lf: -98, head: 7 }, R("open", "fist"), 0.22),
  scheming: alt(both(27, -79), { ru: 29, rf: -85, lu: 25, lf: -73 }, R("open", "open"), 0.12),
  shiver: alt({ ...CROSSED, bob: -2, lean: -1 }, { ...CROSSED, ru: 29, lu: 27, bob: -3, lean: 1 }, R("fist", "fist"), 0.06),
  panic: loop([{ ...HEADTOP, bob: 0, lean: -2 }, { ...HEADTOP, bob: 4, lean: 2 }], R("open", "open"), 0.1),
  sigh: { expr: "tired", hands: [[0, R("relaxed")]], keys: [[0, {}], [0.6, { bob: 4, head: -4 }], [1.4, { bob: -6, head: 10, lean: 2, ru: 4, lu: 4 }]] },
  slump: hold({ bob: -8, head: 11, lean: 4, ru: 2, rf: 0, lu: 2, lf: 0 }, R("relaxed", "relaxed"), 0.6),
  proud: hold({ ...HIPS, head: -6, bob: 3 }, R("fist", "fist")),

  // ── stances ──
  handsHips: hold({ ...HIPS, head: -2 }, R("fist", "fist")),
  armsCrossed: hold({ ...CROSSED, head: -2 }, R("relaxed", "relaxed")),
  scratchHead: hold({ ru: 125, rf: -139, head: 5 }, R("relaxed"), 0.3, [0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1.05, 1.2].map((t, i): Key => [t, { rf: i % 2 ? -139 : -128 }])),
  salute: hold({ ru: 136, rf: -124, head: -3 }, R("open")),
  pray: hold({ ...both(26, -107), head: 7 }, R("open", "open"), 0.4),
  deepBow: hold({ head: 15, lean: 9, bob: -6, ...both(-4, -4) }, R("relaxed", "relaxed"), 0.5),
  crouch: hold({ bob: -70, rt: 42, rs: -40, lt: 42, ls: -40, ...both(30, -60), head: 4 }, R("fist", "fist")),
  tiptoe: alt({ bob: 6, ...both(40, -70), head: 4 }, { bob: 9, ...both(42, -66), head: 5 }, R("open", "open"), 0.4),
  lookAround: loop([{ head: -7, lean: -2 }, { head: -7, lean: -2 }, { head: 7, lean: 2 }, { head: 7, lean: 2 }], R("relaxed"), 0.6),
  thinkDeep: hold({ ru: 30, rf: -150, lu: 26, lf: -110, head: 6 }, { r: "point", l: "relaxed" }, 0.4, [[1, { head: 8 }], [2, { head: 5 }]]),

  // ── action ──
  hop: loop([{ bob: 0, ...both(40, 70) }, { bob: 30, ...both(60, 100) }], R("open", "open"), 0.28),
  dance: loop([
    { ru: 150, rf: 165, lu: 25, lf: 50, lean: -3, bob: 8, rt: 12, rs: -6 },
    { ru: 60, rf: 100, lu: 60, lf: 100, lean: 0, bob: 0 },
    { ru: 25, rf: 50, lu: 150, lf: 165, lean: 3, bob: 8, lt: 12, ls: -6 },
    { ru: 60, rf: 100, lu: 60, lf: 100, lean: 0, bob: 0 },
  ], R("open", "open"), 0.3),
  stomp: alt({ rt: 32, rs: -6, bob: 4, ru: 14, rf: 8, lu: 14, lf: 8 }, { rt: 2, rs: 0, bob: -3, ru: 12, rf: 6, lu: 12, lf: 6 }, R("fist", "fist"), 0.22),
  punch: alt({ ru: 92, rf: 90, lu: 30, lf: -80, lean: -2 }, { ru: 40, rf: -70, lu: 30, lf: -80, lean: 1 }, R("fist", "fist"), 0.2),
  stretch: { expr: "neutral", hands: [[0, R("relaxed")], [0.3, R("open", "open")], [2.0, R("relaxed")]], keys: [[0, {}], [0.6, { ...both(165, 170), bob: 8, head: -4 }], [1.4, { ...both(168, 172), bob: 10, lean: 3 }], [2.2, {}]] },
  yawn: { expr: "sleepy", hands: [[0, R("relaxed")], [0.3, R("open", "fist")], [2.2, R("relaxed")]], keys: [[0, {}], [0.6, { ru: 165, rf: 170, lu: 146, lf: -84, bob: 6, head: -5 }], [1.6, { ru: 168, rf: 172, lu: 146, lf: -84, bob: 7, head: -6 }], [2.4, {}]] },
  run: {
    expr: "determined",
    loop: true,
    hands: [[0, R("fist", "fist")]],
    keys: Array.from({ length: 9 }, (_, i): Key => {
      const s = i % 2 === 0 ? 0 : i % 4 === 1 ? 1 : -1;
      return [i * 0.16, {
        rt: 4 + 20 * Math.max(0, s), rs: 4 - 34 * Math.max(0, s), lt: 4 + 20 * Math.max(0, -s), ls: 4 - 34 * Math.max(0, -s),
        ru: 20 + 30 * s, rf: -60 + 20 * s, lu: 20 - 30 * s, lf: -60 - 20 * s, bob: s === 0 ? 0 : 9, lean: 5, head: -2 + s,
      }];
    }),
  },
  sneak: {
    expr: "sly",
    loop: true,
    hands: [[0, R("open", "open")]],
    keys: Array.from({ length: 5 }, (_, i): Key => {
      const s = i % 2 === 0 ? 0 : i % 4 === 1 ? 1 : -1;
      return [i * 0.45, { rt: 2 + 8 * Math.max(0, s), rs: 2 - 12 * Math.max(0, s), lt: 2 + 8 * Math.max(0, -s), ls: 2 - 12 * Math.max(0, -s), ...both(40, -70), lean: 5, bob: s === 0 ? 2 : 5, head: 5 }];
    }),
  },
};
