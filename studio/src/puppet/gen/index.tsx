/** Registry of generated set pieces. GEN[kind](v, size) draws one instance; v = the variation seed (VectorBg passes one per
 *  piece, the stage one per prop), so a kind never repeats the same picture. NEW_DEFS = kinds that exist only here. */
import React from "react";
import type { PropDef } from "../sets/kit";
import { cached, hashStr } from "./core";
import { TREE_KINDS, drawTree } from "./trees";
import { HOUSE_KINDS, drawHouse } from "./houses";
import { FLORA_KINDS, drawFlora } from "./flora";

type Size = { w: number; h: number };
type Draw = (v: number, S: Size, night?: boolean) => React.ReactNode;
export const GEN: Record<string, Draw> = {};
for (const k of Object.keys(TREE_KINDS)) GEN[k] = (v, S) => drawTree(k, v, S);
for (const k of Object.keys(HOUSE_KINDS)) GEN[k] = (v, S, night) => drawHouse(k, v, S, night);
for (const k of Object.keys(FLORA_KINDS)) GEN[k] = (v, S) => drawFlora(k, v, S);

/** default seed when a caller gives none: stable per kind */
export const defaultV = (kind: string) => hashStr(kind) % 100000;
export function genDraw(kind: string, v: number | undefined, S: Size, night = false): React.ReactNode {
  const vv = v ?? defaultV(kind);
  return cached(`${kind}|${vv}|${Math.round(S.w)}|${Math.round(S.h)}${night ? "|n" : ""}`, () => GEN[kind]!(vv, S, night));
}

const tree = (d: string, g: PropDef["g"]): PropDef => ({ d, r: "bg_furniture", g: { cover: true, ...g }, b: () => null });
/** kinds that exist only as generated pieces (description + geometry; the drawing comes from GEN) */
export const NEW_DEFS: Record<string, PropDef> = {
  "flame-tree": tree("flame tree / royal poinciana (cây phượng) with red flowers on a wide umbrella crown", { w: 1000, h: 1050, top: 700 }),
  "lilac-tree": tree("crape myrtle (cây bằng lăng) with purple flower clusters", { w: 900, h: 1000, top: 680 }),
  "birch-tree": tree("slender white birch tree", { w: 560, h: 1150, top: 760 }),
  sapling: tree("young tree tied to a stake", { w: 360, h: 640, top: 420 }),
  "cypress-tree": tree("tall narrow cypress tree", { w: 360, h: 1200, top: 800 }),
  "maple-tree": tree("maple tree in autumn colours", { w: 880, h: 1100, top: 720 }),
  "vn-pine": tree("crooked pine with flat pads of needles (thông)", { w: 880, h: 1050, top: 700 }),
  "longan-tree": tree("longan / lychee fruit tree (cây nhãn, vải)", { w: 860, h: 1000, top: 680 }),
  "village-house": tree("Vietnamese village house: tiled three-bay house or thatched cottage, different every time", { w: 960, h: 820 }),
  "colonial-house": tree("French colonial villa, yellow walls, green shutters, arched windows", { w: 900, h: 900 }),
  cottage: tree("small European cottage (stone, plaster or timber), chimney, flower boxes", { w: 720, h: 780 }),
  "town-house": tree("town house on a street: narrow shop house or colonial front", { w: 560, h: 1000 }),
  hedge: { d: "trimmed green hedge", r: "", g: { w: 760, h: 300, cover: true }, b: () => null },
  fern: { d: "leafy fern", r: "noblock", g: { w: 380, h: 300 }, b: () => null },
  "spiky-plant": { d: "spiky plant (agave / snake plant)", r: "noblock", g: { w: 360, h: 340 }, b: () => null },
  wildflowers: { d: "wild flowers in the grass", r: "noblock", g: { w: 420, h: 160 }, b: () => null },
  "iron-fence": { d: "iron railing on a low stone base", r: "", g: { w: 820, h: 340, cover: true }, b: () => null },
  "wooden-fence": { d: "rustic wooden rail / plank fence", r: "", g: { w: 820, h: 300, cover: true }, b: () => null },
  "euro-house": tree("old European town house (stone, plaster, brick or half-timbered)", { w: 700, h: 960 }),
};
