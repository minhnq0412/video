/** Gesture library (shared by every character of the kit) (longer arms, bigger head than the first puppet). Angles solved so the hands
 *  land where they should (face, chest) — see the IK numbers in the comments. Hands change shape on cue. */
import type { Gesture, Pose } from "./rig";
import type { Hands } from "./Character";
import { MOVES } from "./moves";

type Key = [number, Partial<Pose>];
export type PGesture = Gesture & { hands: [number, Hands][] };
const R = (r: Hands["r"], l: Hands["l"] = "relaxed"): Hands => ({ r, l });
const STICK = (tilt = 0): Hands => ({ r: "fist", l: "relaxed", rProp: "pointer", rPropTilt: tilt });

export const PGESTURES: Record<string, PGesture> = {
  // teacher's pointer: raise it to the board at the side and tap three times
  board: {
    expr: "neutral",
    hands: [[0, STICK(0)]],
    keys: [[0, {}], [0.35, { ru: 20, rf: 40, head: -3 }], [0.75, { ru: 88, rf: 128, head: -8, lean: 1.5 }],
      [1.0, { ru: 86, rf: 120, head: -8, lean: 1.5 }], [1.2, { ru: 88, rf: 128, head: -8, lean: 1.5 }], [1.4, { ru: 86, rf: 120, head: -8, lean: 1.5 }],
      [1.6, { ru: 88, rf: 128, head: -8, lean: 1.5 }], [2.2, { ru: 84, rf: 124, head: -6, lean: 1 }], [2.8, {}]],
  },
  // explaining with the pointer held up in front, small sweeps
  stick: {
    expr: "happy",
    hands: [[0, STICK(-60)]],
    keys: [[0, { ru: 22, rf: -70 }], [0.5, { ru: 30, rf: -95, head: -3 }], [0.9, { ru: 34, rf: -80, head: -1 }], [1.3, { ru: 28, rf: -100, head: -3, lu: 16, lf: 40 }],
      [1.7, { ru: 33, rf: -84, lu: 20, lf: 50, head: 2 }], [2.1, { ru: 28, rf: -98 }], [2.6, { ru: 22, rf: -70 }]],
  },
  // explaining: right hand comes in front of the belly (IK: 35°, −91°), small beats, left hand opens once
  talk: {
    expr: "neutral",
    hands: [[0, R("relaxed")], [0.3, R("open")], [2.5, R("relaxed")]],
    keys: [[0, {}], [0.45, { ru: 30, rf: -88, head: -3 }], [0.8, { ru: 26, rf: -100, head: -1 }], [1.15, { ru: 33, rf: -84, head: -3 }],
      [1.5, { ru: 28, rf: -96, lu: 18, lf: 40, head: 1 }], [1.9, { ru: 31, rf: -88, lu: 22, lf: 52, head: 2 }], [2.3, { ru: 27, rf: -98 }], [2.8, {}]],
  },
  // talking with the LEFT hand: a small open-palm beat at the hip, then back down
  talk2: {
    expr: "neutral",
    hands: [[0, R("relaxed")], [0.35, R("relaxed", "open")], [2.0, R("relaxed")]],
    keys: [[0, {}], [0.4, { lu: 22, lf: 62, head: 2 }], [0.75, { lu: 26, lf: 74, head: 3 }], [1.1, { lu: 20, lf: 58, head: 1 }],
      [1.5, { lu: 24, lf: 70, head: 2 }], [2.1, {}]],
  },
  // both hands open low at the sides, one small shrug-like emphasis, no "presenting"
  talk3: {
    expr: "neutral",
    hands: [[0, R("relaxed")], [0.3, R("open", "open")], [1.7, R("relaxed")]],
    keys: [[0, {}], [0.35, { ru: 18, rf: 40, lu: 18, lf: 40, head: -2 }], [0.7, { ru: 22, rf: 52, lu: 22, lf: 52, head: 2, bob: 2 }],
      [1.1, { ru: 16, rf: 38, lu: 16, lf: 38, head: 0 }], [1.8, {}]],
  },
  point: {
    expr: "neutral",
    hands: [[0, R("relaxed")], [0.35, R("relaxed", "point")], [2.6, R("relaxed")]],
    keys: [[0, {}], [0.25, { lu: 4, lf: 30 }], [0.6, { lu: 95, lf: 97, head: 5, lean: -1.5 }], [0.8, { lu: 88, lf: 90, head: 5, lean: -1.5 }],
      [1.8, { lu: 90, lf: 92, head: 6, lean: -1.5 }], [2.4, { lu: 88, lf: 90 }], [3.0, {}]],
  },
  present: {
    expr: "happy",
    hands: [[0, R("relaxed")], [0.3, R("present")], [2.4, R("relaxed")]],
    keys: [[0, {}], [0.3, { ru: 10, rf: 40 }], [0.65, { ru: 40, rf: 96, head: -4, lean: 1 }], [0.85, { ru: 34, rf: 90, head: -4, lean: 1 }],
      [1.9, { ru: 36, rf: 92, head: -5, lean: 1 }], [2.5, { ru: 30, rf: 80 }], [3.0, {}]],
  },
  wave: {
    expr: "happy",
    hands: [[0, R("relaxed")], [0.3, R("open")], [2.7, R("relaxed")]],
    keys: [[0, {}], [0.4, { ru: 120, rf: 160, head: -3 }],
      ...[0, 1, 2, 3, 4, 5].map((i): Key => [0.65 + 0.28 * i, { ru: 122, rf: i % 2 ? 185 : 145, head: i % 2 ? -1 : -4 }]),
      [2.6, { ru: 90, rf: 110 }], [3.0, {}]],
  },
  shrug: {
    expr: "confused",
    hands: [[0, R("relaxed")], [0.2, R("present", "present")], [1.8, R("relaxed")]],
    keys: [[0, {}], [0.35, { ru: 32, rf: 112, lu: 32, lf: 112, head: 7, bob: 3 }], [0.55, { ru: 26, rf: 102, lu: 26, lf: 102, head: 6, bob: 2 }],
      [1.5, { ru: 28, rf: 106, lu: 28, lf: 106, head: 7, bob: 2 }], [2.0, {}]],
  },
  cheer: {
    expr: "joy",
    hands: [[0, R("relaxed")], [0.35, R("open", "open")], [2.0, R("relaxed")]],
    keys: [[0, {}], [0.3, { ru: 4, lu: 4, bob: -4, rs: -8, ls: -8, rt: 6, lt: 6 }], [0.6, { ru: 150, rf: 152, lu: 150, lf: 152, bob: 14 }],
      [0.9, { ru: 140, rf: 150, lu: 140, lf: 150, bob: 0 }], [1.25, { ru: 152, rf: 156, lu: 152, lf: 156, bob: 12 }], [1.6, { ru: 142, rf: 150, lu: 142, lf: 150 }], [2.2, {}]],
  },
  // hands over the face (IK: 144°, −104°), shoulders shaking
  cry: {
    expr: "cry",
    hands: [[0, R("relaxed")], [0.3, R("open", "open")], [2.8, R("relaxed")]],
    keys: [[0, {}], [0.5, { ru: 142, rf: -104, lu: 142, lf: -104, head: -4 }],
      ...[0, 1, 2, 3, 4, 5, 6].map((i): Key => [0.8 + 0.25 * i, { ru: 142 + (i % 2 ? 3 : -3), rf: -104, lu: 142 + (i % 2 ? -3 : 3), lf: -104, head: i % 2 ? -2 : -6, bob: i % 2 ? 0 : -2 }]),
      [3.0, {}]],
  },
  // fists to the chest (IK: 26°, −114°), trembling
  scared: {
    expr: "scared",
    hands: [[0, R("relaxed")], [0.15, R("fist", "fist")], [2.2, R("relaxed")]],
    keys: [[0, {}], [0.25, { ru: 26, rf: -114, lu: 26, lf: -114, lean: -2, bob: -3 }],
      ...Array.from({ length: 22 }, (_, i): Key => [0.35 + 0.07 * i, { ru: 26 + (i % 2 ? 3 : -3), rf: -114, lu: 26 + (i % 2 ? -3 : 3), lf: -114, lean: i % 2 ? -1 : -3, head: i % 2 ? 2 : -2, bob: -3 }]),
      [2.3, {}]],
  },
  walk: {
    expr: "neutral",
    loop: true,
    hands: [[0, R("relaxed")]],
    keys: Array.from({ length: 9 }, (_, i): Key => {
      const s = i % 2 === 0 ? 0 : i % 4 === 1 ? 1 : -1;
      return [i * 0.3, {
        rt: 2 + 9 * Math.max(0, s), rs: 2 - 16 * Math.max(0, s), lt: 2 + 9 * Math.max(0, -s), ls: 2 - 16 * Math.max(0, -s),
        ru: 8 + 9 * s, rf: 12 + 12 * s, lu: 8 - 9 * s, lf: 12 - 12 * s, bob: s === 0 ? 0 : 5, head: s * 1.5,
      }];
    }),
  },
};

Object.assign(PGESTURES, MOVES);

export function handsAt(g: PGesture, t: number): Hands {
  let h = g.hands[0]![1];
  for (const [tt, hh] of g.hands) if (tt <= t) h = hh;
  return h;
}
