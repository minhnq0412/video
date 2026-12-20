/** Staging: turns a beat's cast fields (to, act + with, on, holding, postures, uses) into what each puppet does on every
 *  frame — walking somewhere, turning to face someone, lying on a bed, hanging from a mast, hiding behind a bush, riding a
 *  horse, giving / snatching / throwing an item, hugging, pushing, carrying, tying up… Vocabulary: puppet/vocab.json (the
 *  catalog sheet puppet/StageCatalog.tsx shows every entry). Python (bookvid/stories/cli.py keep_stage + resolve_acts)
 *  keeps the state between beats: positions after `to`, who holds what, who lies / sits / hides where.
 *
 *  Geometry: a puppet is drawn in a box w × h px whose bottom-centre sits at (x, floor); the visible body is ~45% of w wide
 *  and the head starts ~22% below the top of the box. Arm angles (puppet/rig.ts): 0 = hanging, 90 = straight out to the
 *  side, 180 = up, negative forearm = across the body. The puppet is drawn facing FACE (+1 = screen right) when not
 *  mirrored; its front hand (toward who it faces) is FRONT. */
import type { Hands } from "../puppet/Character";
import type { Pose } from "../puppet/rig";
import { PROP_GEO, type PropGeo } from "../puppet/Props";
import vocab from "../puppet/vocab.json";
import type { StoryBeat, StoryCast, StoryProp } from "./types";

export const FACE = 1;
const FRONT: "l" | "r" = FACE === 1 ? "l" : "r";
const BACK: "l" | "r" = FRONT === "l" ? "r" : "l";

/** deep: walks into / out of the picture this beat (story/depth.ts), so it moves even when its x stays the same */
export type StagePlaced = { m: StoryCast; x: number; floor: number; k: number; mirror?: boolean; deep?: boolean };
export type StageOut = {
  dx: number; dy: number; rot: number; sx: number; sy: number;
  /** classic figures: share of the legs folded away when seated / crouched (instead of squashing the figure, sy) */
  fold: number;
  /** screen direction the puppet faces (+1 right, −1 left); null = leave as it is */
  face: number | null;
  /** transform origin inside the box ("50% 100%" = feet) */
  origin: string;
  arms: Partial<Pose>;
  hands: Partial<Hands>;
  /** pose name to play instead (walking while moving…) */
  pose: string | null;
  z: number;
  /** object in hand and which hand (null side = the pose decides) */
  item: string | null;
  itemSide: "l" | "r" | null;
  /** hanging: the point (px, frame coordinates) the rope goes up to */
  rope: { x: number; y: number } | null;
  /** tied up: rope bands around the body */
  bound: boolean;
  /** animal drawn on all fours (someone rides it) */
  quad: boolean;
  /** swimming: y (frame px) of the water surface drawn over the body */
  water: number | null;
  /** an object flying through the air (thrown / shot), frame px */
  fly: { item: string; x: number; y: number; rot: number } | null;
  /** how far along its walk the puppet is (0 … 1): the renderer moves it in depth by the same amount */
  prog: number;
};

const clamp01 = (u: number) => Math.max(0, Math.min(1, u));
const ease = (u: number) => { u = clamp01(u); return u * u * (3 - 2 * u); };

export type Posture = "stand" | "lie" | "prone" | "sit" | "sitground" | "squat" | "kneel" | "prostrate" | "crawl" | "hang" | "climb"
  | "standon" | "hide" | "lean" | "tied" | "trapped" | "ride" | "swim";
const POSTURE: Record<string, Posture> = {
  lying: "lie", sleeping: "lie", dead: "lie", unconscious: "lie", "lying-face-down": "prone", sitting: "sit", "sitting-ground": "sitground",
  squatting: "squat", kneeling: "kneel", praying: "kneel", crouching: "squat", prostrating: "prostrate", crawling: "crawl", hanging: "hang",
  climbing: "climb", "standing-on": "standon", hiding: "hide", leaning: "lean", "tied-up": "tied", trapped: "trapped", riding: "ride", swimming: "swim",
  planting: "stand", washing: "squat",
};
export const posture = (pose?: string | null): Posture => POSTURE[(pose ?? "").toLowerCase()] ?? "stand";
/** staging roles of the set pieces (vocab.json "prop_roles", written by studio/scripts/sync-props.mjs) */
const ROLES = (vocab as unknown as { prop_roles?: Record<string, string[]> }).prop_roles ?? {};
const role = (r: string) => new Set(ROLES[r] ?? []);
const SEATS = role("seat"), SEAT_FRONT = role("seat_front"), TABLE = role("table"), LOWTABLE = role("lowtable"), COUNTER = role("counter");
const INSIDE = role("inside"), BESIDE = role("beside"), PILLOW_LEFT = role("pillow_left");

/** Interactions. gap = how close the actor walks to "with" (figure widths; undefined = stays put);
 *  arm = what the actor's arms do around the hit; got = what happens to "with" at the hit. */
type ArmKind = "reach" | "reachHigh" | "reachLow" | "both" | "push" | "strike" | "kick" | "hug" | "point" | "wave" | "call" | "raise"
  | "carry" | "pull" | "spread" | "toast" | "lift" | "none";
type ActDef = { gap?: number; arm: ArmKind; hand?: "open" | "fist" | "point"; pose?: string; got?: "recoil" | "knock" | "shake" | "lift" | "none";
  partnerArm?: ArmKind; partnerPose?: string; meet?: boolean; run?: boolean; both?: boolean };
const ACTS: Record<string, ActDef> = {
  give: { gap: 0.66, arm: "reach", hand: "open", partnerArm: "reach" },
  take: { gap: 0.66, arm: "reach", hand: "open", partnerArm: "reach" },
  pay: { gap: 0.66, arm: "reach", hand: "open", partnerArm: "reach" },
  trade: { gap: 0.66, arm: "reach", hand: "open", partnerArm: "reach" },
  snatch: { gap: 0.62, arm: "reach", hand: "fist", got: "recoil", partnerPose: "shocked", run: true },
  "steal-from": { gap: 0.6, arm: "reachLow", hand: "open", pose: "sneaking" },
  feed: { gap: 0.55, arm: "reachHigh", hand: "fist", partnerPose: "eating" },
  "throw-at": { arm: "strike", hand: "open", got: "recoil" },
  shoot: { arm: "none", pose: "shooting", got: "shake" },
  hug: { gap: 0.36, arm: "hug", hand: "open", partnerArm: "hug", meet: true },
  "pat-head": { gap: 0.45, arm: "reachHigh", hand: "open" },
  comfort: { gap: 0.5, arm: "reachHigh", hand: "open" },
  "shake-hands": { gap: 0.6, arm: "reach", hand: "open", partnerArm: "reach" },
  toast: { gap: 0.62, arm: "toast", partnerArm: "toast" },
  pull: { gap: 0.62, arm: "pull", hand: "fist" },
  lead: { gap: 0.55, arm: "pull", hand: "open" },
  follow: { arm: "none" },
  chase: { arm: "reach", hand: "open", run: true },
  "flee-from": { arm: "none", pose: "running", run: true },
  "hide-from": { arm: "none", pose: "crouching" },
  "spy-on": { arm: "none", pose: "hiding" },
  push: { gap: 0.55, arm: "push", hand: "open", got: "knock" },
  hit: { gap: 0.58, arm: "strike", hand: "fist", got: "recoil", partnerPose: "in-pain" },
  kick: { gap: 0.6, arm: "kick", hand: "fist", got: "knock", partnerPose: "in-pain" },
  fight: { gap: 0.62, arm: "strike", hand: "fist", got: "shake", partnerArm: "strike" },
  threaten: { gap: 0.72, arm: "raise", hand: "fist", partnerPose: "scared" },
  arrest: { gap: 0.42, arm: "reach", hand: "fist", partnerPose: "scared" },
  "tie-up": { gap: 0.48, arm: "both", hand: "fist" },
  untie: { gap: 0.48, arm: "both", hand: "open" },
  carry: { gap: 0, arm: "carry", hand: "fist" },
  lift: { gap: 0.2, arm: "lift", hand: "open", got: "lift" },
  drag: { arm: "pull", hand: "fist" },
  "help-up": { gap: 0.55, arm: "reach", hand: "open" },
  rescue: { gap: 0.5, arm: "reachLow", hand: "fist" },
  catch: { gap: 0.3, arm: "both", hand: "open" },
  protect: { arm: "spread", hand: "open", pose: "determined" },
  argue: { gap: 0.8, arm: "point", hand: "point", pose: "shouting", partnerPose: "angry" },
  scold: { arm: "point", hand: "point", pose: "scolding" },
  beg: { gap: 0.6, arm: "none", pose: "praying" },
  "bow-to": { arm: "none", pose: "bowing" },
  "kneel-before": { gap: 0.7, arm: "none", pose: "kneeling" },
  "prostrate-before": { gap: 0.7, arm: "none", pose: "prostrating" },
  "whisper-to": { gap: 0.42, arm: "none", pose: "whispering" },
  "point-at": { arm: "point", hand: "point" },
  "laugh-at": { arm: "point", hand: "point", pose: "laughing" },
  "wave-to": { arm: "none", pose: "waving" },
  "call-to": { arm: "call", pose: "shouting" },
  "look-at": { arm: "none" },
  "dance-with": { gap: 0.75, arm: "none", pose: "dancing", partnerPose: "dancing" },
  "play-with": { gap: 0.75, arm: "none", pose: "jumping", partnerPose: "joyful" },
  pet: { gap: 0.45, arm: "reachLow", hand: "open" },
  ride: { arm: "none" },
  attack: { gap: 0.45, arm: "strike", hand: "open", got: "knock", partnerPose: "scared" },
};

/** interactions where the actor walks up to "with" (and so also to the depth where they stand) */
export const ACT_GAP = new Set(Object.entries(ACTS).filter(([, d]) => d.gap !== undefined).map(([k]) => k));

type Ctx = {
  beat: StoryBeat; placed: StagePlaced[]; t: number; hitT: number; ev: number; s0: number; s1: number;
  slotX: (slot: string) => number; W: number; H: number;
  /** slots that lie deeper in the picture (story/depth.ts): no "stop before a bystander" on the way there */
  deep?: (slot: string) => boolean;
};
type Move = { x0: number; x1: number; t0: number; t1: number; run?: boolean };

function propOf(c: Ctx, id?: string | null): (StoryProp & { x: number; geo: PropGeo }) | null {
  if (!id) return null;
  const p = (c.beat.props ?? []).find((q) => q.id === id || q.kind === id);
  if (!p) return null;
  return { ...p, x: c.slotX(p.at), geo: PROP_GEO[p.kind] ?? { w: 300, h: 300 } };
}
const idx = (c: Ctx, who?: string | null) => (who ? c.placed.findIndex((q) => q.m.who === who) : -1);
/** Several people on ONE seat (two on a bench, a family on a sofa): each gets a place along it, in their left-to-right
 *  order, instead of all sitting on its centre (the front one hid the others). 0 for a lone sitter. */
function seatShift(c: Ctx, p: StagePlaced, prop: { id: string; kind: string; geo: { w: number } }): number {
  const on = (q: StagePlaced) => !!q.m.on && (q.m.on === prop.id || q.m.on === prop.kind);
  const mates = c.placed.filter(on).sort((a, b) => a.x - b.x);
  if (mates.length < 2) return 0;
  const step = Math.max(0.75 * wOf(p), (0.8 * prop.geo.w * p.k) / mates.length);
  return (mates.indexOf(p) - (mates.length - 1) / 2) * step;
}
const wOf = (p: StagePlaced) => p.m.sprite.w * p.k;
const hOf = (p: StagePlaced) => p.m.sprite.h * p.k;
const destX = (c: Ctx, p: StagePlaced) => (p.m.to ? c.slotX(p.m.to) : p.x);

/** Where each puppet goes over the beat: x0 → x1 between t0 and t1. */
function travel(c: Ctx, i: number): Move {
  const p = c.placed[i]!;
  const x0 = p.x;
  let x1 = destX(c, p);
  let t0 = c.s0, t1 = Math.max(c.s0 + 0.8, c.s1 - 0.2);
  const act = p.m.act ?? "";
  const def = ACTS[act];
  const j = idx(c, p.m.with);
  const q = j >= 0 ? c.placed[j]! : null;
  const w = wOf(p);
  if (q && def) {
    const qx = destX(c, q);
    const side = Math.sign(x0 - qx) || (i < j ? -1 : 1);
    if (act === "follow") x1 = qx + side * 0.8 * w;
    else if (act === "flee-from") x1 = side > 0 ? c.W * 1.15 : -c.W * 0.15;
    else if (act === "protect") x1 = q.x - side * 0.55 * w;  // steps in front of them, toward the danger side
    else if (act === "lead" || act === "chase") x1 = p.m.to ? x1 : act === "chase" ? qx + side * 0.6 * w : x1;
    else if (def.gap !== undefined && !p.m.to) {
      // a long four-legged animal needs more room than a person
      const animal = (q.m.kit as { animal?: string } | null)?.animal;
      const extra = animal && ["horse", "buffalo", "elephant", "deer", "tiger", "bear"].includes(animal) ? 0.55 * wOf(q) : 0;
      x1 = act === "carry" ? qx : qx + side * (def.gap * w + extra);
      if (def.meet) x1 = (x0 + q.x) / 2 + side * 0.18 * w;
      t0 = Math.max(0, c.ev - Math.max(0.7, Math.min(2.0, (Math.abs(x1 - x0) / (0.35 * c.W)) * 1.6)) - 0.15);
      t1 = Math.max(t0 + 0.4, c.ev - 0.12);
    }
  }
  // never end on top of a bystander (someone who is not the partner): stop just before them
  if (act !== "chase" && act !== "flee-from" && act !== "protect" && Math.abs(x1 - x0) > 2 && !(p.m.to && c.deep?.(p.m.to))) {
    for (const [k, b] of c.placed.entries()) {
      if (k === i || b.m.crowd || b.m.who === p.m.with || b.m.with === p.m.who) continue;
      const between = (b.x - x0) * (x1 - b.x) > 0 || Math.abs(x1 - b.x) < 0.55 * w;
      if (between) x1 = b.x - Math.sign(x1 - x0) * 0.7 * w;
    }
  }
  return { x0, x1, t0, t1, run: def?.run || p.m.act === "snatch" };
}

/** The other side moves too: meets halfway for a hug, runs off when chased, walks along when led / followed. */
function passive(c: Ctx, i: number): Move | null {
  const me = c.placed[i]!;
  for (const p of c.placed) {
    if (p.m.with !== me.m.who || !p.m.act) continue;
    const w = wOf(me);
    if (ACTS[p.m.act]?.meet) return { x0: me.x, x1: (p.x + me.x) / 2 + Math.sign(me.x - p.x || 1) * 0.18 * w, t0: Math.max(0, c.ev - 1.1), t1: c.ev - 0.1 };
    if (p.m.act === "chase" && !me.m.to) {
      const away = Math.sign(me.x - p.x) || 1;
      return { x0: me.x, x1: away > 0 ? c.W * 1.15 : -c.W * 0.15, t0: c.s0, t1: c.s1 + 0.4, run: true };
    }
    if (p.m.act === "lead" && p.m.to) {
      const tx = c.slotX(p.m.to) - Math.sign(c.slotX(p.m.to) - me.x || 1) * 0.85 * w;
      return { x0: me.x, x1: tx, t0: c.s0 + 0.3, t1: Math.max(c.s0 + 1.1, c.s1 - 0.1) };
    }
  }
  return null;
}

export function stage(c0: Omit<Ctx, "ev">): StageOut[] {
  const c: Ctx = { ...c0, ev: c0.hitT > 0.05 ? c0.hitT : c0.s0 + 0.55 * (c0.s1 - c0.s0) };
  const { t, ev, placed } = c;
  const after = t >= ev;
  const dt = t - ev;
  const out: StageOut[] = placed.map(() => ({ dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, fold: 0, face: null, origin: "50% 100%", arms: {}, hands: {}, pose: null, z: 2,
    rope: null, item: null, itemSide: null, bound: false, fly: null, quad: false, water: null, prog: 0 }));
  const xNow: number[] = placed.map((p) => p.x);

  // 1) travel
  placed.forEach((p, i) => {
    const mv = passive(c, i) ?? travel(c, i);
    if (Math.abs(mv.x1 - mv.x0) < 2 && !p.deep) return;
    const u = ease((t - mv.t0) / Math.max(0.1, mv.t1 - mv.t0));
    const x = mv.x0 + (mv.x1 - mv.x0) * u;
    xNow[i] = x;
    out[i]!.dx = x - p.x;
    out[i]!.prog = u;
    if (u > 0 && u < 1) {
      const run = mv.run || placed.some((q) => q.m.act === "chase" && q.m.with === p.m.who);
      const crawl = posture(p.m.pose) === "crawl";
      if (!crawl && !p.m.crowd) out[i]!.pose = p.m.act === "steal-from" ? "sneaking" : run ? "running" : "walking";
      if (Math.abs(mv.x1 - mv.x0) > 0.02 * c.W) out[i]!.face = Math.sign(mv.x1 - mv.x0);  // straight into the picture: keeps its side
      out[i]!.dy = crawl ? 0 : -Math.abs(Math.sin(t * (run ? 9.5 : 5.6))) * 0.03 * hOf(p);
    }
  });

  // 2) facing: toward the partner, else toward whoever the line is about, else toward the middle of the group
  const focusedIdx = placed.findIndex((p) => p.m.focused && !p.m.crowd);
  const focusIdx = focusedIdx >= 0 ? focusedIdx : placed.findIndex((p) => p.m.talking && !p.m.crowd);
  placed.forEach((p, i) => {
    if (out[i]!.face !== null || p.m.crowd) return;
    const act = p.m.act ?? "";
    const j = p.m.with ? idx(c, p.m.with) : placed.findIndex((q) => q.m.with === p.m.who);
    let target: number | null = j >= 0 ? xNow[j]! : null;
    if (target === null && focusIdx >= 0 && focusIdx !== i) target = xNow[focusIdx]!;
    if (target === null) {
      const others = placed.filter((q, k) => k !== i && !q.m.crowd);
      if (others.length) target = others.reduce((s, q) => s + q.x, 0) / others.length;
    }
    if (target !== null && Math.abs(target - xNow[i]!) > 4) out[i]!.face = Math.sign(target - xNow[i]!) * (act === "hide-from" || act === "protect" ? -1 : 1);
  });

  // 3) items in hand (before / after the hit); thrown things leave the hand
  placed.forEach((p, i) => {
    const item = after && p.m.holdingAfter !== undefined ? p.m.holdingAfter : p.m.holding;
    if (item) {
      out[i]!.item = item;
      if (p.m.act || placed.some((q) => q.m.with === p.m.who)) out[i]!.itemSide = FRONT;
    }
  });

  // 4) interactions
  const A = (o: StageOut, side: "l" | "r", u: number, f: number) => { o.arms[`${side}u` as "lu"] = u; o.arms[`${side}f` as "lf"] = f; };
  const reachK = (from: number, to: number) => ease((t - from) / Math.max(0.05, to - from));
  const hold = reachK(ev - 0.55, ev - 0.1) * (1 - ease((t - ev - 0.8) / 0.5));
  const arms = (o: StageOut, kind: ArmKind, k: number, phase: number) => {
    const lerp = (a: number, b: number) => a + (b - a) * k;
    switch (kind) {
      case "reach": A(o, FRONT, lerp(8, 84), lerp(6, 90)); break;
      case "reachHigh": A(o, FRONT, lerp(8, 122), lerp(6, 112)); break;
      case "reachLow": A(o, FRONT, lerp(8, 56), lerp(6, 40)); break;
      case "both": A(o, FRONT, lerp(8, 78), lerp(6, 84)); A(o, BACK, lerp(8, 30), lerp(6, -96)); break;
      case "push": A(o, FRONT, lerp(8, 86), lerp(6, 88)); A(o, BACK, lerp(8, 32), lerp(6, -96)); break;
      case "hug": A(o, FRONT, lerp(8, 100), lerp(6, 110)); A(o, BACK, lerp(8, 30), lerp(6, -100)); break;
      case "point": A(o, FRONT, lerp(8, 92), lerp(6, 92)); break;
      case "raise": A(o, FRONT, lerp(8, 158), lerp(6, 170)); break;
      case "carry": A(o, FRONT, 46, 86); A(o, BACK, 46, 86); break;
      case "pull": A(o, FRONT, lerp(8, 80), lerp(6, 80)); o.rot += -2 * k; break;
      case "spread": A(o, FRONT, lerp(8, 90), lerp(6, 95)); A(o, BACK, lerp(8, 90), lerp(6, 95)); break;
      case "toast": A(o, FRONT, lerp(8, 110), lerp(6, 120)); break;
      case "lift": A(o, FRONT, lerp(8, 165), lerp(6, 175)); A(o, BACK, lerp(8, 165), lerp(6, 175)); break;
      case "call": A(o, FRONT, lerp(8, 128), lerp(6, -100)); break;
      case "strike": { const s = Math.sin(Math.PI * clamp01(phase)); A(o, FRONT, 40 + 50 * s, 150 - 60 * s); break; }
      case "kick": { const s = Math.sin(Math.PI * clamp01(phase)); o.arms.lt = 10 + 70 * s; o.arms.ls = -10 * s; A(o, FRONT, 30, 40); break; }
      default: break;
    }
  };
  placed.forEach((p, i) => {
    const act = p.m.act ?? "";
    const def = ACTS[act];
    if (!def) return;
    const o = out[i]!;
    const j = idx(c, p.m.with);
    const q = j >= 0 ? out[j]! : null;
    const qp = j >= 0 ? placed[j]! : null;
    const w = wOf(p);
    const dir = j >= 0 ? Math.sign(xNow[j]! - xNow[i]!) || 1 : 1;
    if (def.pose) o.pose = o.pose ?? def.pose;
    const strikePhase = act === "fight" ? (((t - ev + 0.3) % 0.45) + 0.45) % 0.45 / 0.45 : (t - ev + 0.3) / 0.45;
    const k = act === "fight" || act === "argue" || act === "toast" || act === "protect" || act === "carry" || act === "lead" || act === "pull" || act === "drag" || act === "point-at" || act === "laugh-at" || act === "call-to"
      ? reachK(ev - 0.6, ev - 0.1) : act === "snatch" || act === "push" ? reachK(ev - 0.25, ev) * (1 - ease((t - ev - 0.35) / 0.4)) : hold;
    arms(o, def.arm, k, strikePhase);
    if (def.hand) o.hands[FRONT] = def.hand;
    if (def.arm === "push" || def.arm === "both" || def.arm === "spread" || def.arm === "carry" || def.arm === "lift" || def.arm === "hug") o.hands[BACK] = def.hand ?? "open";
    if (act === "snatch" || act === "push" || act === "attack") o.dx += dir * 0.08 * w * Math.sin(Math.PI * clamp01((t - ev + 0.25) / 0.5));
    if (act === "attack" && dt > -0.3 && dt < 0.4) o.dy -= Math.sin(Math.PI * clamp01((dt + 0.3) / 0.7)) * 0.3 * hOf(p);
    if (act === "whisper-to") o.rot += dir * 5;
    if (act === "fight" || act === "argue") o.dx += dir * 0.04 * w * Math.sin(Math.PI * clamp01(strikePhase));
    if (!q || !qp) return;
    if (def.partnerPose && !q.pose && (act !== "feed" || after)) q.pose = def.partnerPose;
    if (def.partnerArm) {
      const kq = act === "fight" ? 1 : reachK(ev - 0.35, ev) * (1 - ease((t - ev - 0.8) / 0.5));
      arms(q, def.partnerArm, act === "toast" || act === "hug" ? k : kq, ((strikePhase + 0.5) % 1));
      q.hands[FRONT] = def.partnerArm === "strike" ? "fist" : "open";
      if (def.partnerArm === "hug") q.hands[BACK] = "open";
    }
    if (act === "shake-hands" && dt > 0 && dt < 1.2) { const b = 8 * Math.sin(dt * 16); o.arms.lf = (o.arms.lf ?? 80) + b; q.arms.lf = (q.arms.lf ?? 80) - b; }
    if (act === "toast" && dt > 0 && dt < 0.25) { o.dx += dir * 6; q.dx -= dir * 6; }
    if (act === "hug" && dt > 0) { const sq = 1 + 0.025 * Math.sin(dt * 3); o.sx *= sq; q.sx *= sq; }
    if (act === "pat-head" || act === "pet") o.arms.lf = (o.arms.lf ?? 0) + 10 * Math.sin(t * 9);
    if (act === "threaten" || act === "arrest") q.face = -dir;
    if (act === "arrest" && after) { q.dx += -dir * 0.0; q.rot += -dir * 3; }
    if (act === "pull" && dt > 0) { q.dx -= dir * 0.12 * w * ease(dt / 0.5); q.rot -= dir * 6 * Math.exp(-dt * 2); o.rot -= dir * 4; }
    // hit reactions
    const land = act === "throw-at" || act === "shoot" ? ev + 0.35 : ev;
    const since = t - land;
    if (since > 0) {
      if (def.got === "recoil") { q.dx += dir * 0.1 * w * ease(since / 0.3); q.rot += dir * 6 * Math.exp(-since * 3); }
      if (def.got === "knock") { q.dx += dir * 0.32 * w * ease(since / 0.35); q.rot += dir * 10 * Math.exp(-since * 2.5); }
      if (def.got === "shake" && (act !== "fight" || since % 0.45 < 0.2)) { q.dx += dir * 0.05 * w * Math.exp(-((since % 0.45) * 6)); q.rot += dir * 4 * Math.exp(-((since % 0.45) * 5)); }
    }
    // flying objects: from the actor's hand to the partner
    if ((act === "throw-at" || act === "shoot") && t > ev - 0.05 && t < land) {
      const u = clamp01((t - ev) / 0.35);
      const hx = xNow[i]! + dir * 0.25 * w, hy = p.floor - 0.55 * hOf(p);
      const tx = xNow[j]!, ty = qp.floor - 0.55 * hOf(qp);
      o.fly = { item: act === "shoot" ? "arrow" : p.m.holding || "apple", x: hx + (tx - hx) * u, y: hy + (ty - hy) * u - Math.sin(Math.PI * u) * (act === "shoot" ? 0.02 : 0.2) * c.H,
        rot: act === "shoot" ? (dir > 0 ? 80 : -100) : u * 540 * dir };
      if (act === "throw-at") o.item = null;
    }
    if (act === "throw-at" && t >= land) o.item = null;
    // carrying / lifting / dragging: the partner goes with the actor
    if (act === "carry") {
      const inArms = posture(qp.m.pose) === "lie" || ["child", "girl", "boy"].includes(String((qp.m.kit as { build?: string } | null)?.build ?? ""));
      const hp = hOf(p);
      q.dx = xNow[i]! + (inArms ? dir * 0.1 * w : -dir * 0.16 * w) - qp.x;
      if (inArms) { q.rot = dir > 0 ? -82 : 82; q.dy = (p.floor - 0.34 * hp) - qp.floor; q.dx += (dir > 0 ? 0.38 : -0.38) * hOf(qp); q.z = 3; }
      else { q.dy = (p.floor - 0.4 * hp) - qp.floor; q.sx *= 0.9; q.sy *= 0.9; q.z = 1; A(q, FRONT, 70, 100); A(q, BACK, 70, 100); }
      q.face = dir;
      q.pose = q.pose ?? (inArms ? "sleeping" : "riding");
      xNow[j] = qp.x + q.dx;
    }
    if (act === "lift") {
      const up = reachK(ev - 0.2, ev + 0.3);
      q.dx = (xNow[i]! + dir * 0.05 * w - qp.x) * up + q.dx * (1 - up);
      q.dy -= up * 0.55 * hOf(p);
      q.z = 3; q.pose = q.pose ?? "excited";
    }
    if (act === "drag") {
      const moveDir = out[i]!.face ?? dir;
      q.dx = xNow[i]! - moveDir * 0.55 * w - qp.x;
      xNow[j] = qp.x + q.dx;
      A(o, BACK, 60, 70); o.hands[BACK] = "fist";
    }
  });

  // 5) postures, blended at the hit when the pose changes (falls down, gets up, gets tied…)
  placed.forEach((p, i) => {
    const o = out[i]!;
    if (placed.some((q) => (q.m.act === "carry" || q.m.act === "lift") && q.m.with === p.m.who)) return;
    const pb = o.pose && posture(o.pose) !== "stand" ? o.pose : p.m.sitAs && posture(p.m.pose) === "stand" ? p.m.sitAs : p.m.pose;
    // doing something (eating, reading, typing…) "on" a seat = doing it seated
    const seated = (ps: Posture) => {
      const pr = ps === "stand" ? propOf(c, p.m.on) : null;
      return pr && SEATS.has(pr.kind) ? "sit" : ps;
    };
    const before = seated(posture(pb)), afterP = seated(posture(p.m.poseAfter || pb));
    if (p.m.crowd && (before === "hang" || before === "climb" || before === "ride")) return;
    const blend = before === afterP ? 0 : ease((t - ev) / 0.45);
    const a = postureTf(c, p, o, before, i), b = before === afterP ? a : postureTf(c, p, o, afterP, i);
    const mix = (x: number, y: number) => x + (y - x) * blend;
    o.dx += mix(a.dx, b.dx); o.dy += mix(a.dy, b.dy); o.rot += mix(a.rot, b.rot); o.sx *= mix(a.sx, b.sx); o.sy *= mix(a.sy, b.sy);
    o.fold = Math.max(o.fold, mix(a.fold ?? 0, b.fold ?? 0));
    const cur = blend < 0.5 ? a : b;
    if (cur.origin) o.origin = cur.origin;
    if (cur.arms) Object.assign(o.arms, cur.arms);
    if (cur.hands) Object.assign(o.hands, cur.hands);
    if (cur.z !== undefined) o.z = cur.z;
    if (cur.rope) o.rope = cur.rope;
    if (cur.bound) o.bound = true;
    if (cur.face !== undefined) o.face = cur.face;
    if (cur.water !== undefined) o.water = cur.water;
    if (before === "ride") { const mi = idx(c, p.m.on); if (mi >= 0) out[mi]!.quad = true; }
  });
  return out;
}

type Tf = { dx: number; dy: number; rot: number; sx: number; sy: number; fold?: number; origin?: string; arms?: Partial<Pose>; hands?: Partial<Hands>; z?: number;
  rope?: { x: number; y: number }; bound?: boolean; face?: number; water?: number };

/** height of the animal's back above the ground, as a share of its box (four-legged view, puppet/Animal.tsx Quadruped) */
const MOUNT_H: Record<string, number> = { horse: 0.414, deer: 0.414, tiger: 0.414, buffalo: 0.447, bear: 0.447, elephant: 0.556,
  goat: 0.3, pig: 0.3, dog: 0.3, fox: 0.3, cat: 0.3, monkey: 0.3, dragon: 0.45, phoenix: 0.45 };

/** Classic figures fold their legs (Character fold) instead of being squashed: waist 112 units above the soles; seated
 *  = 30% folded → hips 78 above the soles, so a seat lifts the sitter by (seat − 78) and the feet hang a little. */
const SIT_FOLD = 0.3;
/** hips above the soles in kit units: the classic pawn 112, the standee kit (Standee.tsx) its real legs */
const legsOf = (p: StagePlaced) => (p.m.kitStyle === "standee" ? 182 : 112)  // 182 = Standee.tsx STANDEE_LEGS (adult);
const foldable = (p: StagePlaced) => {
  const k = p.m.kit as { host?: boolean; animal?: string } | string | null | undefined;
  const style = p.m.kitStyle ?? "classic";
  // the standee narrator is drawn by the standee body too, so it can sit
  if (style === "standee") return !!k && (k === "narrator" || (typeof k === "object" && !k.animal));
  return !!k && typeof k === "object" && !k.host && !k.animal && style === "classic";
};

function postureTf(c: Ctx, p: StagePlaced, o: StageOut, ps: Posture, i: number): Tf {
  const w = wOf(p), h = hOf(p);
  const prop = propOf(c, p.m.on);
  const pdx = prop ? prop.x - p.x - o.dx + seatShift(c, p, prop) : 0;
  const seat = prop?.geo.seat ? prop.geo.seat * p.k : 0;
  const face = o.face ?? (p.mirror ? -FACE : FACE);
  const id: Tf = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1 };
  const spot = prop?.geo.spot ? prop.geo.spot * p.k : 0;
  // used from its side (a fire, a stove, a cradle, a TV): next to it on the side they already are, facing it
  const bside = prop ? (p.x + o.dx < prop.x - 2 ? -1 : p.x + o.dx > prop.x + 2 ? 1 : -1) : 0;
  const beside = !!prop && BESIDE.has(prop.kind);
  const bdx = prop ? prop.x - p.x - o.dx + bside * (0.5 * prop.geo.w * p.k + 0.3 * w) : 0;
  const bface = { face: -bside };
  const fold = foldable(p);
  switch (ps) {
    case "stand": return beside ? { ...id, dx: bdx, ...bface } : id;
    case "lie": case "prone": {
      // on a bed the pillow is on the left: head left; on the floor: head toward where they face
      const headLeft = prop ? PILLOW_LEFT.has(prop.kind) || prop.x > p.x : face < 0;
      const k = headLeft ? 1 : -1;
      if (prop && INSIDE.has(prop.kind)) return { dx: pdx + spot + k * 0.46 * h, dy: -seat - 0.17 * w, rot: -90 * k, sx: 1, sy: 1, arms: { ru: 6, rf: 4, lu: 6, lf: 4 }, z: 2 };  // in a tub / coffin: the wall hides the body
      if (beside) return { dx: bdx + bside * 0.46 * h, dy: -0.2 * w, rot: 90 * bside, sx: 1, sy: 1, arms: { ru: 6, rf: 4, lu: 6, lf: 4 }, z: 2 };
      return { dx: pdx + spot + k * 0.46 * h, dy: -seat - 0.2 * w, rot: -90 * k, sx: 1, sy: 1, arms: ps === "prone" ? { ru: 170, rf: 175, lu: 170, lf: 175 } : { ru: 6, rf: 4, lu: 6, lf: 4 }, z: 2 };
    }
    // seated on furniture: hips on the seat, legs hang in front — the feet stay on the floor and the body is shorter
    case "sit": {
      // behind a desk / table / counter: on a chair behind it, so the head and hands stay above the top
      if (prop && COUNTER.has(prop.kind)) return { dx: pdx + spot, dy: 0, rot: 0, sx: 1, sy: 1, z: 2 };  // shopkeepers stand behind
      // cross-legged on the floor behind a low table (mâm cơm, bàn trà)
      if (prop && LOWTABLE.has(prop.kind)) return fold ? { dx: pdx + spot, dy: 0, rot: 0, sx: 1, sy: 1, fold: 0.8, z: 2 } : { dx: pdx + spot, dy: 0, rot: 0, sx: 1.08, sy: 0.62, z: 2 };
      // in a boat / tub / cart: hips on its floor, its front part hides the legs
      if (prop && INSIDE.has(prop.kind)) return fold ? { dx: pdx + spot, dy: -Math.max(0, seat - legsOf(p) * (1 - SIT_FOLD) * p.k), rot: 0, sx: 1, sy: 1, fold: SIT_FOLD, z: 2 }
        : { dx: pdx + spot, dy: -Math.max(0, seat - 85 * p.k), rot: 0, sx: 1.03, sy: 0.76, z: 2 };
      // at a fire / by a cradle: on the ground next to it
      if (beside) return fold ? { dx: bdx, dy: 0, rot: 0, sx: 1, sy: 1, fold: 0.8, ...bface } : { dx: bdx, dy: 0, rot: 0, sx: 1.08, sy: 0.62, ...bface };
      if (prop && TABLE.has(prop.kind)) return foldable(p) ? { dx: pdx + spot, dy: -Math.max(0, seat - 190 * p.k), rot: 0, sx: 1, sy: 1, fold: 0.2, z: 2 } : { dx: pdx + spot, dy: -0.07 * h, rot: 0, sx: 1.02, sy: 0.93, z: 2 };
      // hips ON the seat: a seated puppet's hips are ~85 units above its feet, so anything higher (a rock, a barrel, a
      // haystack) lifts the sitter and the legs hang — never standing on the floor behind it
      // a seat with its own spot (piano bench, swing): sit there, facing the piece
      const sface = spot ? { face: -Math.sign(spot) } : {};
      if (foldable(p)) {
        // a seat almost on the floor (mat, rug, low plank): cross-legged on it
        if (prop && seat > 0 && seat < 0.5 * legsOf(p) * p.k) return { dx: pdx + spot, dy: -seat, rot: 0, sx: 1, sy: 1, fold: 0.8, z: 2, ...sface };
        // a low stool (plastic stool, wooden stool): knees up, hips on it
        if (prop && seat > 0 && seat < 0.85 * legsOf(p) * p.k) return { dx: pdx + spot, dy: -Math.max(0, seat - 0.5 * legsOf(p) * p.k), rot: 0, sx: 1, sy: 1, fold: 0.5, z: 2, ...sface };
        // a seat higher than the legs (well, barrel, haystack, rock, wall, cart): sit on its far edge — the legs go behind
        // it and only the upper body shows above. Chairs, benches, sofas and thrones are sat on from the front.
        const tall = !!prop && seat > 1.3 * legsOf(p) * p.k && !SEAT_FRONT.has(prop.kind);
        if (tall) return { dx: pdx + spot, dy: -(seat - 0.6 * legsOf(p) * p.k), rot: 0, sx: 1, sy: 1, fold: SIT_FOLD, z: 0, ...sface };
        return { dx: pdx + spot, dy: -Math.max(0, seat - legsOf(p) * (1 - SIT_FOLD) * p.k), rot: 0, sx: 1, sy: 1, fold: seat ? SIT_FOLD : 0.8, z: 2, ...sface };  // no seat: on the ground
      }
      return { dx: pdx + spot, dy: -Math.max(0, seat - 85 * p.k), rot: 0, sx: 1.03, sy: seat ? 0.76 : 0.7, z: 2 };
    }
    case "sitground": case "squat": case "kneel": {
      // on a mat / rug (low seat): on top of it; by a fire / altar / grave (beside): next to it, facing it
      const x = beside ? bdx : pdx + spot, f = beside ? -bside : face, lift = prop && !beside && (prop.geo.seat ?? 0) < 0.5 * legsOf(p) ? -seat : 0;
      const more = beside ? bface : {};
      if (ps === "sitground") return fold ? { dx: x, dy: lift, rot: 0, sx: 1, sy: 1, fold: 0.8, ...more } : { dx: x, dy: lift, rot: 0, sx: 1.08, sy: 0.62, ...more };
      if (ps === "squat") return fold ? { dx: x, dy: lift, rot: 3 * f, sx: 1, sy: 1, fold: 0.65, ...more } : { dx: x, dy: lift, rot: 4 * f, sx: 1.04, sy: 0.7, ...more };
      return fold ? { dx: x, dy: lift, rot: 3 * f, sx: 1, sy: 1, fold: 0.45, ...more } : { dx: x, dy: lift, rot: 3 * f, sx: 1, sy: 0.84, ...more };
    }
    case "prostrate": return { dx: (beside ? bdx : pdx) + face * 0.18 * h, dy: 0, rot: 62 * face, sx: 1, sy: foldable(p) ? 1 : 0.72, fold: foldable(p) ? 0.55 : 0, arms: { ru: 150, rf: 170, lu: 150, lf: 170 }, hands: { r: "open", l: "open" } };
    case "crawl": {
      const k = face < 0 ? 1 : -1;
      return { dx: pdx + k * 0.34 * h, dy: -0.06 * h, rot: -64 * k, sx: 1, sy: 1, arms: { ru: 10, rf: 10, lu: 10, lf: 10 } };
    }
    case "hang": {
      const ax = prop ? prop.x + (prop.kind === "mast" ? 0.4 * prop.geo.w * p.k * (face || 1) : prop.kind === "tree" ? -0.3 * prop.geo.w * p.k : 0) : p.x + o.dx;
      const ay = prop ? p.floor - (prop.geo.top ?? prop.geo.h) * p.k : c.H * 0.12;
      const swing = 5 * Math.sin(c.t * 2.1 + i);
      // dangles on a short rope under the anchor (classic puppets' hands can't reach above the big head)
      return { dx: ax - p.x - o.dx, dy: ay - 0.12 * h - (p.floor - h), rot: swing, sx: 1, sy: 1, origin: "50% 0%", rope: { x: ax, y: ay },
        arms: { ru: 172, rf: 178, lu: 172, lf: 178 }, hands: { r: "fist", l: "fist" }, z: 3 };
    }
    case "climb": {
      const top = prop ? (prop.geo.top ?? prop.geo.h) * p.k : 0.6 * h;
      const u = ease((c.t - c.s0) / Math.max(0.5, c.s1 - c.s0));
      const swing = Math.sin(c.t * 6);
      return { dx: pdx, dy: -u * Math.max(0, top - 0.85 * h), rot: 0, sx: 1, sy: 1,
        arms: { ru: 150 + 25 * swing, rf: 165 + 15 * swing, lu: 150 - 25 * swing, lf: 165 - 15 * swing }, hands: { r: "fist", l: "fist" }, z: 3 };
    }
    case "standon": {
      const surf = prop ? (prop.geo.seat ?? prop.geo.top ?? prop.geo.h) * p.k : 0.3 * h;
      return { dx: pdx + spot, dy: -surf, rot: 0, sx: 1, sy: 1, z: 3 };
    }
    case "hide": {
      // crouched behind the piece (drawn under it), peeking toward the scene
      const off = prop ? -face * 0.18 * prop.geo.w * p.k : 0;
      return foldable(p) ? { dx: pdx + off, dy: 0, rot: 5 * face, sx: 1, sy: 1, fold: 0.6, z: 0 } : { dx: pdx + off, dy: 0, rot: 5 * face, sx: 1, sy: 0.74, z: 0 };
    }
    case "lean": {
      const off = prop ? (prop.x > p.x + o.dx ? -1 : 1) * (0.5 * prop.geo.w * p.k + 0.2 * w) : 0;
      return { dx: pdx + off, dy: 0, rot: prop ? (prop.x > p.x + o.dx ? 8 : -8) : 6, sx: 1, sy: 1, arms: { ru: 30, rf: -95, lu: 30, lf: -95 } };
    }
    case "tied": return { dx: pdx, dy: 0, rot: 2 * Math.sin(c.t * 3), sx: 1, sy: 1, arms: { ru: 2, rf: 2, lu: 2, lf: 2 }, hands: { r: "fist", l: "fist" }, bound: true };
    case "trapped": return { dx: pdx, dy: 0, rot: 0, sx: 1, sy: 1, z: 2 };
    case "ride": {
      // on an animal character ("on" = its name) or on a seat prop (bicycle, motorbike, cart, boat)
      const mi = idx(c, p.m.on);
      if (mi >= 0 && mi !== i) {
        const mount = c.placed[mi]!;
        const species = String((mount.m.kit as { animal?: string } | null)?.animal ?? "horse");
        const mh = hOf(mount) * (MOUNT_H[species] ?? 0.42);
        return { dx: mount.x - p.x - o.dx - 0.04 * w, dy: -mh + 0.1 * h, rot: 0, sx: 0.9, sy: 0.82, z: 3, face: mount.mirror ? -FACE : FACE,
          arms: { ru: 40, rf: 60, lu: 40, lf: 60 }, hands: { r: "fist", l: "fist" } };
      }
      const grip = { arms: { ru: 60, rf: 60, lu: 60, lf: 60 }, hands: { r: "fist" as const, l: "fist" as const } };
      if (prop && INSIDE.has(prop.kind)) return { ...postureTf(c, p, o, "sit", i), ...grip };
      // classic figures fold the legs on the saddle instead of being squashed
      if (fold && prop) return { dx: pdx + spot, dy: -Math.max(0, seat - legsOf(p) * (1 - SIT_FOLD) * p.k), rot: 0, sx: 1, sy: 1, fold: SIT_FOLD, z: 3, ...grip };
      return { dx: pdx, dy: -Math.max(0, seat - 0.18 * h), rot: 0, sx: 1, sy: 0.78, z: 3, ...grip };
    }
    case "swim": {
      const k = face < 0 ? 1 : -1;
      return { dx: pdx + k * 0.3 * h, dy: -0.02 * h + 6 * Math.sin(c.t * 3 + i), rot: -72 * k, sx: 1, sy: 1, water: p.floor - 0.2 * w,
        arms: { ru: 150 + 30 * Math.sin(c.t * 5), rf: 160, lu: 150 - 30 * Math.sin(c.t * 5), lf: 160 } };
    }
    default: return id;
  }
}
