/** "Use" gestures: one person doing something with an object (vocab.json "uses"). Each loops while the line plays and
 *  names the hand that holds the object (`itemSide`) and a default object when the script names none.
 *  Arm angles (rig.ts): 0 = hanging, 90 = out to the side, 180 = up; negative forearm = across the body.
 *  The puppet faces screen-right in 3/4 view, so "l" is the front hand. Known IK targets (motions.ts): hand in front of
 *  the belly ≈ (35, −91); hand on the face ≈ (142, −104). */
import type { Hands } from "./Character";
import type { Expr, Pose } from "./rig";

type Key = [number, Partial<Pose>];
export type UseDef = { expr: Expr; keys: Key[]; loop?: boolean; hands: Partial<Hands>; itemSide: "l" | "r"; item?: string; lean?: number };

const loop = (period: number, a: Partial<Pose>, b: Partial<Pose>, n = 4): Key[] =>
  Array.from({ length: n * 2 + 1 }, (_, i) => [(i * period) / 2, i % 2 ? b : a]);

export const USES: Record<string, UseDef> = {
  eating: { expr: "happy", itemSide: "r", item: "bowl", hands: { l: "fist" },
    keys: loop(1.1, { ru: 35, rf: -91, lu: 35, lf: -90, head: -3 }, { ru: 35, rf: -91, lu: 128, lf: -104, head: 2 }) },
  drinking: { expr: "happy", itemSide: "l", item: "cup", hands: {}, keys: loop(1.6, { lu: 120, lf: -100, head: 6 }, { lu: 132, lf: -104, head: 9 }) },
  reading: { expr: "thinking", itemSide: "l", item: "book", hands: { r: "open" }, keys: loop(2.4, { lu: 40, lf: -80, ru: 30, rf: -95, head: -7 }, { lu: 42, lf: -84, ru: 32, rf: -98, head: -5 }) },
  writing: { expr: "thinking", itemSide: "l", item: "pen", hands: {}, keys: loop(0.5, { lu: 30, lf: -60, head: -9 }, { lu: 34, lf: -50, head: -9 }, 8) },
  sweeping: { expr: "neutral", itemSide: "l", item: "broom", hands: { r: "fist" }, keys: loop(1.0, { lu: 20, lf: -20, ru: 30, rf: -70, lean: 4 }, { lu: 34, lf: 10, ru: 34, rf: -60, lean: -4 }) },
  cooking: { expr: "happy", itemSide: "l", item: "spoon", hands: {}, keys: loop(0.8, { lu: 45, lf: -50, head: -6 }, { lu: 55, lf: -70, head: -6 }, 6) },
  digging: { expr: "determined", itemSide: "l", item: "hoe", hands: { r: "fist" }, keys: loop(1.0, { lu: 150, lf: 170, ru: 120, rf: 150, lean: -3 }, { lu: 40, lf: 30, ru: 40, rf: 20, lean: 8 }) },
  chopping: { expr: "determined", itemSide: "l", item: "axe", hands: { r: "fist" }, keys: loop(0.9, { lu: 170, lf: 180, ru: 160, rf: 175, lean: -4 }, { lu: 60, lf: 50, ru: 60, rf: 50, lean: 7 }) },
  fishing: { expr: "neutral", itemSide: "l", item: "rod", hands: {}, keys: loop(2.2, { lu: 55, lf: 30 }, { lu: 60, lf: 36 }) },
  sewing: { expr: "thinking", itemSide: "l", item: "needle", hands: { r: "open" }, keys: loop(0.7, { lu: 40, lf: -70, ru: 34, rf: -92, head: -8 }, { lu: 70, lf: -30, ru: 34, rf: -92, head: -8 }, 6) },
  pouring: { expr: "neutral", itemSide: "l", item: "teapot", hands: {}, keys: loop(2.0, { lu: 70, lf: 50, lean: 3 }, { lu: 80, lf: 70, lean: 4 }) },
  phoning: { expr: "neutral", itemSide: "l", item: "phone", hands: {}, keys: loop(2.0, { lu: 140, lf: -110, head: 4 }, { lu: 142, lf: -108, head: 6 }) },
  typing: { expr: "thinking", itemSide: "l", hands: { l: "open", r: "open" }, keys: loop(0.3, { lu: 40, lf: -60, ru: 40, rf: -66, head: -6 }, { lu: 42, lf: -66, ru: 42, rf: -60, head: -6 }, 10) },
  "counting-money": { expr: "sly", itemSide: "r", item: "money", hands: { l: "open" }, keys: loop(0.5, { ru: 35, rf: -91, lu: 30, lf: -80, head: -5 }, { ru: 35, rf: -91, lu: 40, lf: -100, head: -5 }, 8) },
  lighting: { expr: "neutral", itemSide: "l", item: "candle", hands: {}, keys: loop(2.0, { lu: 70, lf: 70, lean: 3 }, { lu: 74, lf: 76, lean: 4 }) },
  showing: { expr: "proud", itemSide: "l", item: "box", hands: {}, keys: [[0, {}], [0.45, { lu: 150, lf: 165, head: 4 }], [3.0, { lu: 152, lf: 168, head: 5 }]] },
  throwing: { expr: "determined", itemSide: "l", item: "apple", hands: {}, keys: [[0, {}], [0.6, { lu: 160, lf: 200, lean: -5 }], [0.9, { lu: 70, lf: 60, lean: 6 }], [1.6, {}]] },
  dropping: { expr: "shocked", itemSide: "l", hands: { l: "open" }, keys: [[0, { lu: 60, lf: 40 }], [0.6, { lu: 62, lf: 44 }], [0.8, { lu: 30, lf: 10 }], [1.5, {}]] },
  washing: { expr: "neutral", itemSide: "l", hands: { l: "open", r: "open" }, keys: loop(0.6, { lu: 25, lf: 10, ru: 25, rf: 10, lean: 10 }, { lu: 32, lf: 24, ru: 20, rf: 4, lean: 10 }, 6) },
  planting: { expr: "neutral", itemSide: "l", item: "seedling", hands: {}, keys: loop(1.2, { lu: 30, lf: 20, lean: 16, head: -6 }, { lu: 14, lf: 6, lean: 20, head: -8 }) },
  "carrying-pole": { expr: "tired", itemSide: "l", item: "carrying-pole", hands: { r: "fist" }, keys: loop(0.9, { lu: 152, lf: 172, ru: 30, rf: -40, bob: 0 }, { lu: 150, lf: 170, ru: 30, rf: -40, bob: 3 }) },
  "playing-flute": { expr: "happy", itemSide: "l", item: "flute", hands: { r: "open" }, keys: loop(1.2, { lu: 112, lf: -60, ru: 100, rf: -84, head: 4 }, { lu: 114, lf: -64, ru: 102, rf: -88, head: 7 }) },
  shooting: { expr: "determined", itemSide: "l", item: "bow", hands: { r: "fist" }, keys: [[0, { lu: 90, lf: 90, ru: 60, rf: -40 }], [1.0, { lu: 90, lf: 90, ru: 70, rf: -70 }], [3.0, { lu: 90, lf: 90, ru: 72, rf: -74 }]] },
  fanning: { expr: "happy", itemSide: "l", item: "fan", hands: {}, keys: loop(0.5, { lu: 120, lf: -60 }, { lu: 128, lf: -80 }, 8) },
};
