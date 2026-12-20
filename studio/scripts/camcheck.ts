/** Pre-render camera check (2026-12-14, user: "những lần sau thì lại sai à"): runs the real camera (three/cam3.ts) on
 *  the real set of every line (three/dress.ts pieces, the same reverse-angle rule as the renderer, story/revOk.ts) and
 *  reports, in seconds, what a 30-minute render would only show at the end:
 *    · aba  — a close cut that comes back to the same camera place as one of the 3 cuts before it (the same face in the
 *             same framing with the same thing behind it)
 *    · rev  — share of close cuts taken from the far side, in lines where that is possible (0 = every close-up has the
 *             same house behind it: the 2026-12-14 bug)
 *
 *    node camcheck.js props-long.json  →  one JSON line on stdout
 */
import { beatCam3, shotPlan } from "../src/three/cam3";
import { dress3d } from "../src/three/dress";
import { PROP_GEO } from "../src/puppet/Props";
import { UNIT } from "../src/three/extrude";
import { revOk } from "../src/story/revOk";

const props = require(require("path").resolve(process.argv[2]));
const beats: any[] = props.beats;
const short = props.meta?.format === "short";
const clip = props.meta?.camStyle === "clip";
const plan = shotPlan(beats, clip, (i: number) => i === 0, (b: any) => ({ rev: revOk(b), ots: true }), (b: any) => !!b.insert, !short, short);
const noise = () => [0, 0, 0] as [number, number, number];
type Cut = { id: string; t: number; pos: number[]; look: number[]; close: boolean; shot: string };
const cuts: Cut[] = [];
let closeRevOk = 0, closeRev = 0, revLines = 0, lines3d = 0;
for (const b of beats) {
  if (!b.bgSet || b.page) continue;
  lines3d++;
  const rev = revOk(b);
  if (rev) revLines++;
  const walls = dress3d(b.bgSet).pieces.filter((q: any) => q.z > -22).map((q: any) => ({ x: q.x, z: q.z, r: ((PROP_GEO[q.kind]?.w ?? 500) * UNIT * (q.s ?? 1)) / 2 * 0.6 }));
  const n = (b.cast ?? []).length;
  const subs3 = (b.cast ?? []).map((c: any, i: number) => ({ x: (i - (n - 1) / 2) * 2.4, z: 0, h: 1.3, talking: c.who === b.speaker, focused: !!c.focused, crowd: !!c.crowd }));
  const subs2 = subs3.map((s: any) => ({ x: 960 + s.x * 200, headY: 400, h: 500, talking: s.talking, focused: s.focused, crowd: s.crowd }));
  let last = "";
  for (let t = 0.05; t < b.end - b.start; t += 0.25) {
    // an insert where the renderer would have one (the thing in a hand or the set): at the first person, as there
    const ins = b.insert ? { x: subs3[0]?.x ?? 0, y: 0.75, z: 0.15, size: 1 } : null;
    const c = beatCam3(b, subs3, subs2 as any, t, short ? 9 / 16 : 16 / 9, short, false, clip, noise, 0, ins, 1, walls, rev, plan.get(b.id));
    const key = `${c.shot}|${c.cutAge > t - 0.05 ? 0 : Math.round((t - c.cutAge) * 4)}`;
    if (key === last) continue;
    last = key;
    const close = c.shot === "single" || c.shot === "react" || c.shot === "xcu";
    cuts.push({ id: b.id, t: b.start + t, pos: c.pos, look: c.look, close, shot: `${c.shot}${b.camera === "aerial" ? "/aerial" : ""}` });
    if (close && rev) { closeRevOk++; if (c.pos[2] < 0) closeRev++; }
  }
}
// the same picture = the lens in the same place AND looking at the same point (one spot turning from one face to the
// other is shot / reverse shot, not a repeat)
const close3 = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) < 0.45;
const near = (a: Cut, b: Cut) => close3(a.pos, b.pos) && close3(a.look, b.look);
const aba: number[] = [];
// every cut counts — wides too (the courtyard crowd from one spot again and again, 2026-12-14): a cut whose camera is
// back where one of the 3 before it stood (and the one just before was elsewhere)
for (let i = 1; i < cuts.length; i++) {
  for (let j = 2; j <= 3 && i - j >= 0; j++) {
    if (near(cuts[i]!, cuts[i - j]!) && !near(cuts[i]!, cuts[i - 1]!)) { aba.push(+cuts[i]!.t.toFixed(1)); if (process.env.CAMDEBUG) console.error(cuts[i - j]!.id, cuts[i - j]!.shot, "→", cuts[i - 1]!.id, cuts[i - 1]!.shot, "→", cuts[i]!.id, cuts[i]!.shot, cuts[i]!.pos.map((x) => x.toFixed(1)).join(",")); break; }
  }
}
const minutes = Math.max(0.1, (beats[beats.length - 1]?.end ?? 60) / 60);
console.log(JSON.stringify({ cuts: cuts.length, aba: aba.length, abaPerMin: +(aba.length / minutes).toFixed(2), abaAt: aba.slice(0, 12),
  revLines, lines3d, closeInRevLines: closeRevOk, revShare: closeRevOk ? +(closeRev / closeRevOk).toFixed(2) : null }));
