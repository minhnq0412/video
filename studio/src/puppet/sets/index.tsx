/** Registry of the set pieces drawn in puppet/sets/*.tsx (the first 47 stay in puppet/Props.tsx).
 *  `node scripts/sync-props.mjs` writes descriptions + roles into puppet/vocab.json ("props", "prop_roles"), which
 *  Stage.ts and the Python side (bookvid/stories/schema.py, cli.py) read. Run it after adding a piece. */
import type { PropDef } from "./kit";
import { HOME } from "./home";
import { VIET } from "./viet";
import { NATURE } from "./nature";
import { TOWN } from "./town";
import { RIDES } from "./rides";
import { WORK } from "./work";
import { PALACE } from "./palace";
import { PLACES } from "./places";
import { MORE } from "./more";
import { EXTRA } from "./extra";
import { EXTRA2 } from "./extra2";
import { EXTRA3 } from "./extra3";
import { EXTRA4 } from "./extra4";
import { EXTRA5 } from "./extra5";
import { AIR } from "./air";
import { EXTRA6 } from "./extra6";
import { EXTRA7 } from "./extra7";
import { EXTRA8 } from "./extra8";
import { EXTRA9 } from "./extra9";
import { EXTRA10 } from "./extra10";
import { EXTRA11 } from "./extra11";
import { EXTRA12 } from "./extra12";
import { EXTRA13 } from "./extra13";
import { EXTRA14 } from "./extra14";
import { EXTRA15 } from "./extra15";
import { EXTRA16 } from "./extra16";
import { EXTRA17 } from "./extra17";
import { EXTRA18 } from "./extra18";
import { EXTRA19 } from "./extra19";
import { EXTRA20 } from "./extra20";
import { EXTRA21 } from "./extra21";
import { EXTRA22 } from "./extra22";
import { EXTRA23 } from "./extra23";
import { EXTRA24 } from "./extra24";
import { EXTRA25 } from "./extra25";
import { EXTRA26 } from "./extra26";
import { EXTRA27 } from "./extra27";
import { EXTRA28 } from "./extra28";
import { EXTRA29 } from "./extra29";
import { EXTRA30 } from "./extra30";
import { EXTRA31 } from "./extra31";
import { EXTRA32 } from "./extra32";
import { EXTRA33 } from "./extra33";
import { EXTRA34 } from "./extra34";
import { EXTRA35 } from "./extra35";
import { EXTRA36 } from "./extra36";
import { EXTRA37 } from "./extra37";
import { EXTRA38 } from "./extra38";
import { EXTRA39 } from "./extra39";
import { GEN, NEW_DEFS, genDraw } from "../gen";
import { CORE } from "./core";

/** A standing classic puppet measures ~530 prop units on screen (≈ 1.7 m → 1 m ≈ 310 units): pieces first drawn too big
 *  are scaled here (drawing and geometry together) instead of redrawn. */
const SCALE: Record<string, number> = {
  wardrobe: 0.76, bookshelf: 0.76, "grandfather-clock": 0.8, "vending-machine": 0.8, atm: 0.8, "floor-lamp": 0.8, "standing-mirror": 0.8,
  "coat-stand": 0.8, lectern: 0.66, "water-cooler": 0.85, "iv-stand": 0.85, "mosquito-net-bed": 0.88, "clothes-rack": 0.85, photocopier: 0.85,
};
const scaled = (d: PropDef, k: number): PropDef => {
  const g = Object.fromEntries(Object.entries(d.g).map(([n, v]) => [n, typeof v === "number" ? v * k : v])) as PropDef["g"];
  const wrap = (fn?: PropDef["b"]) => fn && ((t: number, v?: number, night?: boolean) => <g transform={`scale(${k})`}>{fn(t, v, night)}</g>);
  return { ...d, g, b: wrap(d.b)!, f: wrap(d.f) };
};
/** which file (theme) each piece comes from: the script side uses it to keep trees out of rooms, cars out of kitchens */
export const GROUP: Record<string, string> = Object.fromEntries(
  Object.entries({ home: HOME, viet: VIET, nature: NATURE, town: TOWN, rides: RIDES, work: WORK, palace: PALACE, places: PLACES, more: MORE, extra: EXTRA, extra2: EXTRA2, extra3: EXTRA3, extra4: EXTRA4, extra5: EXTRA5, extra6: EXTRA6, extra7: EXTRA7, extra8: EXTRA8, extra9: EXTRA9, extra10: EXTRA10, extra11: EXTRA11, extra12: EXTRA12, extra13: EXTRA13, extra14: EXTRA14, extra15: EXTRA15, extra16: EXTRA16, extra17: EXTRA17, extra18: EXTRA18, extra19: EXTRA19, extra20: EXTRA20, extra21: EXTRA21, extra22: EXTRA22, extra23: EXTRA23, extra24: EXTRA24, extra25: EXTRA25, extra26: EXTRA26, extra27: EXTRA27, extra28: EXTRA28, extra29: EXTRA29, extra30: EXTRA30, extra31: EXTRA31, extra32: EXTRA32, extra33: EXTRA33, extra34: EXTRA34, extra35: EXTRA35, extra36: EXTRA36, extra37: EXTRA37, extra38: EXTRA38, extra39: EXTRA39, air: AIR, gen: NEW_DEFS })
    .flatMap(([g, defs]) => Object.keys(defs).map((k) => [k, g])));
const HAND0: Record<string, PropDef> = { ...HOME, ...VIET, ...NATURE, ...TOWN, ...RIDES, ...WORK, ...PALACE, ...PLACES, ...MORE, ...EXTRA, ...EXTRA2, ...EXTRA3, ...EXTRA4, ...EXTRA5, ...EXTRA6, ...EXTRA7, ...EXTRA8, ...EXTRA9, ...EXTRA10, ...EXTRA11, ...EXTRA12, ...EXTRA13, ...EXTRA14, ...EXTRA15, ...EXTRA16, ...EXTRA17, ...EXTRA18, ...EXTRA19, ...EXTRA20, ...EXTRA21, ...EXTRA22, ...EXTRA23, ...EXTRA24, ...EXTRA25, ...EXTRA26, ...EXTRA27, ...EXTRA28, ...EXTRA29, ...EXTRA30, ...EXTRA31, ...EXTRA32, ...EXTRA33, ...EXTRA34, ...EXTRA35, ...EXTRA36, ...EXTRA37, ...EXTRA38, ...EXTRA39, ...AIR, ...NEW_DEFS };
/** pieces redrawn in core.tsx keep description, roles and geometry; only the drawing changes */
const HAND: Record<string, PropDef> = Object.fromEntries(Object.entries(HAND0).map(([k, d]) => [k, CORE[k] ? { ...d, b: CORE[k]!.b, f: CORE[k]!.f } : d]));
/** generated kinds keep their description, roles and geometry but draw a new variation per seed (puppet/gen) */
const ALL: Record<string, PropDef> = Object.fromEntries(Object.entries(HAND).map(([k, d]) => [k, GEN[k] ? { ...d, b: (_t: number, v?: number) => genDraw(k, v, d.g), f: undefined } : d]));
export const DEFS: Record<string, PropDef> = Object.fromEntries(Object.entries(ALL).map(([n, d]) => [n, SCALE[n] ? scaled(d, SCALE[n]!) : d]));

/** What each role means to the stage (Stage.ts postureTf) and the script side (cli.py). */
export const ROLE_DOC: Record<string, string> = {
  seat: "doing something \"on\" it (eating, reading…) while standing = seated on it",
  seat_front: "sat on from the front (the legs hang in front) even when the seat is high",
  chair: "a seat: a table in the same scene stays when someone sits on it (cli.py prune_props)",
  table: "sitting at it = on an unseen chair behind it, upper body above the top (fold 0.2); the top is drawn in front",
  lowtable: "sitting at it = cross-legged on the floor behind it (fold 0.8); the top is drawn in front",
  counter: "sitting / standing at it = standing behind it",
  table_set: "kept in the scene when someone sits on a chair there (cli.py prune_props)",
  inside: "sitting / lying / riding in it: the front part (hull, tub wall) hides the legs",
  beside: "used from next to it (a fire, a stove, a cradle…): the user stands / sits / kneels at its side facing it",
  pillow_left: "lying on it: head to the left",
  ride: "riding it (bicycle, cart…)",
  blocking: "big: someone not using it never stands on its slot (cli.py spread_slots)",
  bg_furniture: "AI backgrounds usually paint it already: a vector copy only when someone uses it (cli.py prune_props)",
};

/** Roles of the original 47 pieces (puppet/Props.tsx), as Stage.ts / cli.py had them hard-coded. */
export const OLD_ROLES: Record<string, string[]> = {
  seat: ["chair", "stool", "bench", "sofa", "throne", "bed", "desk", "computer", "table", "counter"],
  seat_front: ["chair", "throne", "sofa", "bench", "stool", "bicycle", "motorbike", "boat"],
  chair: ["chair", "stool", "bench", "sofa", "throne"],
  table: ["desk", "computer", "table"],
  counter: ["counter", "stall"],
  table_set: ["table", "desk", "counter", "computer"],
  inside: ["boat"],
  beside: ["campfire", "tv", "stove", "cradle", "fridge", "grave", "statue"],
  pillow_left: ["bed", "sofa"],
  ride: ["bicycle", "motorbike", "cart", "boat"],
  blocking: ["bed", "bench", "sofa", "cart", "boat", "mast", "well", "tree", "fence", "wall", "gate", "tent", "car", "haystack",
    "stove", "loom", "shelf", "altar", "rock", "bush", "stairs", "throne", "statue"],
  bg_furniture: ["table", "desk", "chair", "stool", "bench", "bed", "sofa", "shelf", "counter", "stall", "wall", "window", "door",
    "fence", "gate", "pillar", "stairs", "stove", "loom", "tree", "bush", "rock", "lamp-post", "statue", "sign",
    "fridge", "tv", "computer", "altar", "throne", "haystack"],
};
