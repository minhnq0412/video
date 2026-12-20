/** A story character drawn live from a character kit (vector puppet) instead of an AI picture: the script's pose
 *  name picks a face + a body gesture; the gesture plays while the beat runs (talk gestures only while speaking).
 *  Three kits read the same Spec: "classic" (Character.tsx), "chibi" (Chibi.tsx, the e-comic look) and "standee"
 *  (Standee.tsx, style B 2026-12-13: taller cut-outs with jointed arms and real legs; its narrator is N3). */
import React from "react";
import { Animal } from "../puppet/Animal";
import { Character, NARRATOR, vary, type Hands, type Spec } from "../puppet/Character";
import { Chibi } from "../puppet/Chibi";
import { Host } from "../puppet/Host";
import { Presenter } from "../puppet/Presenter";
import { Standee, narratorHold, narratorStandee } from "../puppet/Standee";
import { REST, poseAt, type Expr, type Pose } from "../puppet/rig";
import { PGESTURES, handsAt } from "../puppet/motions";
import { USES } from "../puppet/uses";
import { LightCtx, VolumeFilter } from "./look25";

export type KitStyle = "classic" | "chibi" | "standee" | "blocky";
/** This video's outfit for the channel narrator (props.meta.narrator); null = the default NARRATOR look. */
export const NarratorKit = React.createContext<Spec | null>(null);
type PoseDef = { expr: Expr; gesture?: string; hold?: Partial<Pose>; hands?: Hands };
const F: Hands = { r: "fist", l: "fist" };

/** Script pose name → face + body. Keep in sync with bookvid/stories/schema.py POSES and bookvid/clips/prompt.py KIT_POSES. */
export const POSE_MAP: Record<string, PoseDef> = {
  // plain faces (body at rest, talks with the hands while speaking)
  standing: { expr: "neutral" }, talking: { expr: "neutral" }, happy: { expr: "happy" }, joyful: { expr: "joy" }, giggling: { expr: "joy" },
  grinning: { expr: "grin" }, sly: { expr: "sly" }, shocked: { expr: "shocked" }, surprised: { expr: "surprised" }, deadpan: { expr: "deadpan" },
  worried: { expr: "worried" }, "in-love": { expr: "love" }, dizzy: { expr: "dizzy" }, disgusted: { expr: "disgusted" }, "in-pain": { expr: "pain" },
  sleepy: { expr: "sleepy", gesture: "yawn" }, determined: { expr: "determined", hands: F }, whispering: { expr: "whisper", gesture: "whisper" },
  // feelings acted with the body
  laughing: { expr: "laugh", gesture: "bellyLaugh" }, excited: { expr: "joy", gesture: "cheer" }, cheering: { expr: "joy", gesture: "victory" },
  smug: { expr: "smug", gesture: "armsCrossed" }, proud: { expr: "proud", gesture: "proud" }, scared: { expr: "scared", gesture: "scared" },
  crying: { expr: "cry", gesture: "wipeTears" }, sobbing: { expr: "wail", gesture: "coverFace" }, sad: { expr: "sad", gesture: "slump" },
  angry: { expr: "angry", gesture: "handsHips" }, furious: { expr: "furious", gesture: "stomp" }, embarrassed: { expr: "embarrassed", gesture: "scratchHead" },
  confused: { expr: "confused", gesture: "shrug" }, thinking: { expr: "thinking", gesture: "thinkDeep" }, tired: { expr: "tired", gesture: "sigh" },
  nervous: { expr: "worried", gesture: "nervous" }, panicking: { expr: "scared", gesture: "panic" }, facepalm: { expr: "deadpan", gesture: "facepalm" },
  "covering-mouth": { expr: "surprised", gesture: "coverMouth" }, "holding-head": { expr: "pain", gesture: "holdHead" }, shivering: { expr: "scared", gesture: "shiver" },
  scheming: { expr: "sly", gesture: "scheming" }, "fist-pump": { expr: "joy", gesture: "fistPump" }, "hands-up": { expr: "scared", gesture: "handsUp" },
  // talking with intent
  pointing: { expr: "neutral", gesture: "point" }, explaining: { expr: "happy", gesture: "explain" }, presenting: { expr: "happy", gesture: "present" },
  "pointing-self": { expr: "proud", gesture: "pointSelf" }, counting: { expr: "thinking", gesture: "count" }, scolding: { expr: "angry", gesture: "scold" },
  shouting: { expr: "furious", gesture: "shout" }, beckoning: { expr: "happy", gesture: "beckon" }, "stop-gesture": { expr: "determined", gesture: "stop" },
  waving: { expr: "happy", gesture: "wave" }, nodding: { expr: "happy", gesture: "nod" }, "shaking-head": { expr: "deadpan", gesture: "headshake" },
  shrugging: { expr: "confused", gesture: "shrug" }, listening: { expr: "thinking", gesture: "listen" }, "on-phone": { expr: "neutral", gesture: "phone" },
  "open-arms": { expr: "joy", gesture: "openArms" }, clapping: { expr: "joy", gesture: "clap" },
  // stances
  "hands-on-hips": { expr: "smug", gesture: "handsHips" }, "arms-crossed": { expr: "deadpan", gesture: "armsCrossed" }, saluting: { expr: "determined", gesture: "salute" },
  praying: { expr: "worried", gesture: "pray" }, bowing: { expr: "neutral", gesture: "deepBow" }, kneeling: { expr: "sad", gesture: "crouch" },
  crouching: { expr: "scared", gesture: "crouch" }, "looking-around": { expr: "worried", gesture: "lookAround" }, slumped: { expr: "tired", gesture: "slump" },
  sitting: { expr: "neutral" }, lying: { expr: "tired" },
  // action
  walking: { expr: "neutral", gesture: "walk" }, running: { expr: "determined", gesture: "run" }, sneaking: { expr: "sly", gesture: "sneak" },
  tiptoeing: { expr: "worried", gesture: "tiptoe" }, jumping: { expr: "joy", gesture: "hop" }, dancing: { expr: "joy", gesture: "dance" },
  stomping: { expr: "furious", gesture: "stomp" }, punching: { expr: "furious", gesture: "punch" }, stretching: { expr: "happy", gesture: "stretch" },
  yawning: { expr: "sleepy", gesture: "yawn" }, sighing: { expr: "tired", gesture: "sigh" }, victory: { expr: "joy", gesture: "victory" },
  fighting: { expr: "determined", hold: { ru: 60, rf: 150, lu: 20, lf: -60 }, hands: F },
  aiming: { expr: "determined", hold: { lu: 90, lf: 90, ru: 60, rf: -40 }, hands: F },
  flying: { expr: "determined", gesture: "cheer" },
  riding: { expr: "scared", gesture: "handsUp" },
  climbing: { expr: "determined" },
  eating: { expr: "happy", gesture: "talk" },
  carrying: { expr: "tired", hold: { lu: 40, lf: 80, ru: 40, rf: 80 }, hands: F },
  swimming: { expr: "determined", gesture: "wave" },
  falling: { expr: "scared", gesture: "panic" },
  crawling: { expr: "worried" },
  hugging: { expr: "happy", gesture: "openArms" },
};
POSE_MAP.sleeping = { expr: "sleepy" };
POSE_MAP.dead = { expr: "sleepy" };
POSE_MAP.unconscious = { expr: "dizzy" };
POSE_MAP.hanging = { expr: "scared" };
POSE_MAP["four-legs"] = { expr: "neutral" };
POSE_MAP.swimming = { expr: "determined", gesture: "wave" };
POSE_MAP["sleeping-standing"] = { expr: "sleepy", gesture: "slump" };

export const KIT_VIEWBOX = "-260 -160 520 760";

/** Talking styles for a neutral pose, picked per beat so no two lines look alike ("" = just nod, arms still). */
const TALKS = ["talk", "", "talk2", "explain", "talk3", "", "count", "talk"];

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Speaking without arm movement: the head nods and the body lifts a little with the words. */
function nod(p: Pose, t: number, ph: number, k = 1): Pose {
  return { ...p, head: p.head + k * (2.2 * Math.sin(2 * Math.PI * (t / 0.85 + ph)) + 1.2 * Math.sin(2 * Math.PI * (t / 1.9 + ph))),
    bob: p.bob + k * 1.4 * Math.abs(Math.sin(Math.PI * (t / 0.85 + ph))) };
}

/** The body of a script pose at time t: joint angles, hands and face (shared by the 2D kits and the blocky 3D kit). */
export function kitPose(name: string, t: number, speaking: boolean, seed: string,
  o: { arms?: Partial<Pose>; handsOver?: Partial<Hands>; item?: string | null; itemSide?: "l" | "r" | null } = {}): { p: Pose; hands: Hands | undefined; m: PoseDef; use: (typeof USES)[string] | undefined; gesture: string | undefined } {
  const use = USES[name];
  const m: PoseDef = use ? { expr: use.expr } : POSE_MAP[name] ?? POSE_MAP.standing!;
  const h = hash(seed);
  // A pose with its own body language keeps it while talking (with a small nod); a plain pose talks with the hands.
  const own = !!(m.gesture || m.hold || m.hands);
  const gname = m.gesture ?? (speaking && !own && !use ? TALKS[h % TALKS.length] || undefined : undefined);
  const g = use ? { expr: use.expr, keys: use.keys, loop: use.loop ?? true, hands: [[0, { r: "relaxed", l: "relaxed", ...use.hands }]] as [number, Hands][] }
    : gname ? PGESTURES[gname] : undefined;
  let p = g ? poseAt(g, t) : { ...REST, ...m.hold };
  if (speaking && !g?.loop && (!g || m.gesture)) p = nod(p, t, (h % 100) / 100, g ? 0.6 : 1);
  let hands = g ? handsAt(g, t) : m.hands;
  if (o.arms && Object.keys(o.arms).length) p = { ...p, ...o.arms };
  if (o.handsOver && Object.keys(o.handsOver).length) hands = { r: "relaxed", l: "relaxed", ...hands, ...o.handsOver };
  const held = o.item ?? use?.item ?? null;
  if (held) hands = { r: "relaxed", l: "relaxed", ...hands, [`${o.itemSide ?? use?.itemSide ?? "r"}Item`]: held };
  return { p, hands, m, use, gesture: use ? undefined : gname };
}

export const KitFigure: React.FC<{ kit: Spec | "narrator"; pose: string; poseAfter?: string; afterHit: boolean; t: number; speaking: boolean;
  variant?: number; seed?: string; kitStyle?: KitStyle;
  /** staging (story/Stage.ts): arm angles and hand shapes / items that win over the pose's own gesture */
  arms?: Partial<Pose>; handsOver?: Partial<Hands>;
  /** object in hand (vocab items); itemSide = which hand (default: the hand the pose uses, else the right) */
  item?: string | null; itemSide?: "l" | "r" | null;
  /** animals: draw the four-legged side view (ridden, or pose "four-legs") */
  quad?: boolean;
  /** seated / crouched classic figure: share of the legs folded away (Character fold) */
  fold?: number;
  /** no 2.5D volume shading (the copy drawn as a cast shadow) */
  flat?: boolean }> = ({ kit, pose, poseAfter, afterHit, t, speaking, variant, seed = "", kitStyle = "classic", arms, handsOver, item, itemSide, quad, fold, flat }) => {
  const narrator = React.useContext(NarratorKit);
  const light = React.useContext(LightCtx);
  const volId = `vol${React.useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const vol = light.on && !flat;
  let spec: Spec = kit === "narrator" ? narrator ?? NARRATOR : kit;
  if (variant !== undefined) spec = vary(spec, variant);
  const name = ((afterHit && poseAfter) || pose || "standing").trim().toLowerCase().replace(/[\s_]+/g, "-");
  const { p, hands, m, use } = kitPose(name, t, speaking, seed, { arms, handsOver, item, itemSide });
  // the channel narrator in the standee kit (N3): held poses drawn by the standee body
  if (spec.host && kitStyle === "standee") {
    const hold = narratorHold(name, t, speaking, seed);
    const nh = item || use?.item ? { ...hold.hands, [`${itemSide ?? use?.itemSide ?? "r"}Item`]: item ?? use?.item } : hold.hands;
    return (
      <svg viewBox={KIT_VIEWBOX} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
        {vol && <defs><VolumeFilter id={volId} light={light} /></defs>}
        <g filter={vol ? `url(#${volId})` : undefined}><Standee spec={narratorStandee(spec)} pose={hold.pose} expr={m.expr} hands={nh} speaking={speaking} t={t} fold={fold} /></g>
      </svg>
    );
  }
  // the channel narrator: held poses, no looping gestures (puppet/Presenter.tsx)
  if (spec.host) return (
    <svg viewBox={KIT_VIEWBOX} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      {vol && <defs><VolumeFilter id={volId} light={light} strength={0.8} /></defs>}
      <g filter={vol ? `url(#${volId})` : undefined}><Presenter spec={spec} pose={name} expr={m.expr} speaking={speaking} t={t} seed={seed} /></g>
    </svg>
  );
  // "blocky" is drawn in 3D (story/BlockyCast.tsx); anywhere flat (pages, 2D looks) it falls back to the standee
  const Body = spec.animal ? Animal : spec.host ? Host : kitStyle === "chibi" ? Chibi : kitStyle === "standee" || kitStyle === "blocky" ? Standee : Character;
  return (
    <svg viewBox={KIT_VIEWBOX} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", overflow: "visible" }}>
      {vol && <defs><VolumeFilter id={volId} light={light} /></defs>}
      <g filter={vol ? `url(#${volId})` : undefined}>
      {spec.animal
        ? <Animal spec={spec} pose={p} expr={m.expr} speaking={speaking} t={t} quad={quad || name === "four-legs" || name === "walking" && !!quad} />
        : Body === Character ? <Character spec={spec} pose={p} expr={m.expr} hands={hands} speaking={speaking} t={t} fold={fold} />
        : Body === Standee ? <Standee spec={spec} pose={p} expr={m.expr} hands={hands} speaking={speaking} t={t} fold={fold} />
        : <Body spec={spec} pose={p} expr={m.expr} hands={hands} speaking={speaking} t={t} />}
      </g>
    </svg>
  );
};

/** A strip of still portraits (UI previews): one cell per {kit, pose}, 240×360 px each. */
export const KitPortraits: React.FC<{ items: { kit: Spec | "narrator"; pose: string }[]; kitStyle?: KitStyle }> = ({ items, kitStyle }) => (
  <div style={{ display: "flex", flexDirection: "row", background: "transparent" }}>
    {items.map((it, i) => (
      <div key={i} style={{ position: "relative", width: 240, height: 360 }}>
        <KitFigure kit={it.kit} pose={it.pose} afterHit={false} t={0.9} speaking={false} kitStyle={kitStyle} />
      </div>
    ))}
  </div>
);
