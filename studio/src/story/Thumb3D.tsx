/** Thumbnail in the video's own look (2026-12-14, user: "thumbnail phải hấp dẫn thì người ta mới click vào"): a real 3D
 *  frame of the story's most dramatic scene — the main blocky people big in front, shocked, the place rising behind them
 *  under a low lens — with the title as a two-part headline: a short white lead-in and a huge yellow punch line.
 *  Reads at 168×94 px: two big faces, one bright word block, high contrast. Used for blocky-kit stories
 *  (meta.thumb.scene3d, filled in bookvid/stories/cli.py thumb_meta). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadAnton } from "@remotion/google-fonts/Anton";
import { Beat3DView } from "./StoryVideo";
import { fit } from "./ThumbMore";
import type { StoryBeat, StoryProps } from "./types";

const IMPACT = loadAnton("normal", { weights: ["400"], subsets: ["vietnamese", "latin"] }).fontFamily;

export type Scene3DThumb = { beat: string; who?: string[]; poses: Record<string, string>; lead: string; punch: string; accent?: string; seed?: number;
  /** the set piece the cover's line names (thùng gạo → rice-chest): the lens keeps it in the picture (user 2026-12-19: "cái bìa
   *  nó liên quan quái gì đến câu truyện") */
  thing?: string };

const norm = (x: unknown) => String(x ?? "").trim().toLowerCase().replace(/[\s_]+/g, "-");
const PLAIN = new Set(["", "standing", "idle", "talking", "neutral", "listening"]);
const BIG_BODY = new Set(["falling", "lying", "sleeping", "lying-face-down", "kneeling", "running", "jumping", "crying", "sobbing", "screaming",
  "pointing", "angry", "shouting", "laughing", "hiding", "crouching", "sitting", "sitting-ground", "squatting", "praying", "scared", "terrified"]);
/** what a cast member visibly does in the scene: an act with someone, a thing in hand, a body pose — 0 = stands like a post */
const doing = (c: StoryBeat["cast"][number]) => (c.act ? 3 : 0) + (c.holding || c.holdingAfter ? 1.5 : 0) + (c.to ? 1 : 0)
  + (BIG_BODY.has(norm(c.poseAfter ?? c.pose)) ? 2 : PLAIN.has(norm(c.poseAfter ?? c.pose)) ? 0 : 1);

/** the cover scene (user 2026-12-18: "lúc nào cũng chỉ có 2 người giống hệt nhau và chỉ đổi mỗi cảnh"): the moment where
 *  people DO something — grab, carry, fall, cry, a thing in hand, something burning — over two people just standing; the
 *  main pair a little preferred, the second half of the story (where it boils over) too */
function pickBeat(beats: StoryBeat[], who: string[]): StoryBeat | undefined {
  let best: StoryBeat | undefined, top = -1;
  beats.forEach((b, i) => {
    if (!b.bgSet || b.page) return;
    const ppl = b.cast.filter((c) => !c.crowd);
    if (!ppl.length) return;
    const acts = ppl.map(doing);
    let sc = Math.max(...acts) * 1.6 + acts.reduce((x, y) => x + y, 0) * 0.5;
    sc += ppl.length >= 2 && ppl.length <= 3 ? 1.5 : 0;
    sc += who.filter((w) => ppl.some((c) => c.who === w)).length * 0.8;
    if (b.cast.some((c) => c.crowd)) sc += 0.8;
    if (["shock", "dread", "tense", "scared", "funny", "comic"].includes(String(b.mood))) sc += 1;
    if (b.effect === "shake" || b.effect === "flash") sc += 1.5;
    if (i > beats.length * 0.4 && i < beats.length * 0.92) sc += 1.2;
    // something on fire is the picture that makes people click (2026-12-14, the burning haystack)
    const burning = (b.props ?? []).some((p) => p.burning);
    if (burning) sc += 5;
    // a night or dark scene is a black tile in the feed (tron-hoc cover, 2026-12-18), unless something burns in it
    const set = b.bgSet as { time?: string; night?: boolean } | null | undefined;
    if (!burning && (set?.night || set?.time === "night" || set?.time === "evening" || String(b.mood) === "night")) sc -= 6;
    if (sc > top) { top = sc; best = b; }
  });
  return best;
}

/** the cover's framing, different from one story to the next (seed = the story's slug): where the lens stands across,
 *  how high, how near — with the people from the scene itself, never re-stood in a row */
export type ThumbCam = { side: number; up: number; push: number };
const camOf = (seed: number): ThumbCam => {
  const r = (k: number) => ((seed >>> (k * 5)) % 1000) / 1000;
  return { side: [-1.4, -0.7, 0.3, 0.9, 1.5][Math.floor(r(1) * 5)]!, up: -0.25 + r(2) * 0.7, push: 0.8 + r(3) * 0.18 };
};

const Headline: React.FC<{ text: string; size: number; color: string; stroke: number; lineH?: number; align?: "left" | "center" }> = ({ text, size, color, stroke, lineH = 1.02, align = "left" }) => (
  <div style={{ fontFamily: IMPACT, fontSize: size, lineHeight: lineH, color, textAlign: align, textTransform: "uppercase", letterSpacing: "0.01em",
    WebkitTextStroke: `${stroke}px #0B0B10`, paintOrder: "stroke fill", filter: "drop-shadow(0 10px 0 rgba(0,0,0,0.55)) drop-shadow(0 0 30px rgba(0,0,0,0.45))" }}>
    {text}
  </div>
);

/** tt: TikTok cover. The profile grid crops 9:16 to a centred 3:4 tile (y 240–1680) and shows it ~1/3 of a phone width,
 *  the feed lays buttons down the right edge and the caption over the bottom — so the words sit in the middle band, bigger
 *  and fewer (punch line first), and the faces stay inside the tile, clear of the right-hand column. */
export const Thumb3D: React.FC<{ props: StoryProps; s: Scene3DThumb; W: number; H: number; tt?: boolean }> = ({ props, s, W, H, tt }) => {
  const v = H > W;
  const src = props.beats.find((b) => b.id === s.beat) ?? pickBeat(props.beats, s.who ?? []) ?? props.beats[0]!;
  const beat: StoryBeat = React.useMemo(() => ({
    ...src, props: (src.props ?? []).map((pr) => (s.thing && pr.kind === s.thing ? { ...pr, key: true } : pr)), start: 0, end: 4, hit: 0, speech: [0, 0.1] as [number, number], shot: "medium" as const, directed: true, insert: null, effect: "none" as const, transition: "cut" as const,
    // the people who ACT in that scene (up to 3, the busiest first), each where the scene put them and doing what it
    // made them do; one person alone when only one does anything. A pose is changed only when the script asked for one
    // ("hero/villain pose") or the person just stands there (a frozen post reads as nothing at phone size)
    cast: (() => {
      const ppl = src.cast.filter((c) => !c.crowd);
      const ranked = [...ppl].sort((x, y) => doing(y) + ((s.who ?? []).includes(y.who) ? 0.6 : 0) - doing(x) - ((s.who ?? []).includes(x.who) ? 0.6 : 0));
      // a tall cover holds two people big; a third across a 9:16 frame shrank everyone (2026-12-18)
      let keep = ranked.slice(0, v ? 2 : 3);
      // an act needs its partner in the picture (the one grabbed, carried, given to)
      for (const c of [...keep]) if (c.act && c.with && !keep.some((k) => k.who === c.with)) {
        const w = ppl.find((p) => p.who === c.with);
        if (w) keep = [...keep.slice(0, v ? 1 : 2), w];
      }
      if (keep.length > 1 && keep.filter((c) => doing(c) > 0).length === 1 && ((s.seed ?? 0) & 3) === 0) keep = keep.filter((c) => doing(c) > 0);
      // a seated / lying one goes onto the bench or bed where it stands in the set (StoryVideo perchOf), away from the
      // standing one: in a tall cover that pair came out as two specks at the frame edges — keep the busier one
      const SEAT = /sit|lying|sleep|squat|kneel|crouch/;
      if (v && keep.length === 2 && SEAT.test(norm(keep[0]!.poseAfter ?? keep[0]!.pose)) !== SEAT.test(norm(keep[1]!.poseAfter ?? keep[1]!.pose)))
        keep = [doing(keep[0]!) >= doing(keep[1]!) ? keep[0]! : keep[1]!];
      const crowd = v ? [] : src.cast.filter((c) => c.crowd).slice(0, 1);
      const REACT = ["shocked", "laughing", "angry", "pointing", "scared", "covering-mouth"];
      // close together in the order the scene had them (left to right): three people across the whole stage made the
      // lens back off until they were specks (2026-12-18)
      const ORDER = ["far-left", "back-left", "left", "center", "back-center", "right", "back-right", "far-right"];
      keep.sort((x, y) => ORDER.indexOf(String(x.to && !["door", "away"].includes(String(x.to)) ? x.to : x.at)) - ORDER.indexOf(String(y.to && !["door", "away"].includes(String(y.to)) ? y.to : y.at)));
      let SL = keep.length >= 3 ? ["left", "center", "right"] : keep.length === 2 ? ((s.seed ?? 0) & 1 ? ["left", "center"] : ["center", "right"]) : ["center"];
      // the thing the cover is about stands where nobody does: people go to either side of it, never in front of it
      const thingAt = s.thing ? (src.props ?? []).find((pr) => pr.kind === s.thing)?.at : undefined;
      // a tall cover holds the thing and ONE person big: three across a 9:16 frame were specks (2026-12-19)
      if (thingAt && v && keep.length > 1) keep = [ranked.find((c) => keep.includes(c))!];
      if (thingAt) {
        const free = ["far-left", "left", "center", "right", "far-right"].filter((x) => x !== thingAt);
        const ti = ["far-left", "left", "center", "right", "far-right"].indexOf(thingAt);
        const near = [...free].sort((a, b) => Math.abs(["far-left", "left", "center", "right", "far-right"].indexOf(a) - ti) - Math.abs(["far-left", "left", "center", "right", "far-right"].indexOf(b) - ti));
        SL = keep.length >= 2 ? [near[0]!, near[1]!, near[2]!].slice(0, keep.length).sort((a, b) => free.indexOf(a) - free.indexOf(b)) : [near[0]!];
      }
      return [...keep.map((c, i) => {
        const asked = s.poses[c.who];
        const own = norm(c.poseAfter ?? c.pose);
        const pose = asked || (PLAIN.has(own) && !c.act && !c.holding && !c.holdingAfter ? REACT[((s.seed ?? 0) + i * 3) % REACT.length]! : (c.poseAfter ?? c.pose));
        return { ...c, at: SL[i] as typeof c.at, to: undefined, pose, poseAfter: undefined, talking: false, holding: c.holdingAfter ?? c.holding, holdingAfter: undefined };
      }), ...crowd];
    })(),
  }), [src, s]);
  // a size smaller than before (user 2026-12-15 "cho nhỏ hơn chút")
  const hasText = !!(s.lead.trim() || s.punch.trim());
  const lead = fit(s.lead, 2, tt ? 760 : v ? 840 : 780, tt ? 120 : v ? 160 : 170, 0.48, 1.02, tt ? 78 : 88);
  const punch = fit(s.punch, 3, tt ? 760 : v ? 860 : 820, tt ? 440 : v ? 420 : 470, 0.5, 0.98, tt ? 200 : v ? 180 : 165);
  const yellow = "#FFE03A";
  return (
    <AbsoluteFill style={{ background: "#101018", overflow: "hidden" }}>
      <AbsoluteFill style={{ filter: "saturate(1.35) contrast(1.1) brightness(1.22)" }}>
        <Beat3DView beat={beat} lead={-45} thumbCam={camOf(s.seed ?? 0)} fmt={v ? "short" : "long"} opening={false} clip thumb={tt ? (hasText ? "tt" : "tt-bare") : hasText ? true : "bare"} />
      </AbsoluteFill>
      {/* dark bands where the words go, so they pop on any scene; a soft vignette pulls the eye to the faces */}
      {hasText && <AbsoluteFill style={{ background: tt
        ? "linear-gradient(180deg, rgba(5,5,12,0.75) 0%, rgba(5,5,12,0.85) 14%, rgba(5,5,12,0.7) 38%, rgba(5,5,12,0) 52%, rgba(5,5,12,0) 82%, rgba(5,5,12,0.55) 100%)"
        : v
        ? "linear-gradient(180deg, rgba(5,5,12,0.88) 0%, rgba(5,5,12,0.55) 26%, rgba(5,5,12,0) 42%, rgba(5,5,12,0) 78%, rgba(5,5,12,0.6) 100%)"
        : "linear-gradient(90deg, rgba(5,5,12,0.9) 0%, rgba(5,5,12,0.7) 38%, rgba(5,5,12,0) 58%)" }} />}
      {/* a coloured light from behind the people (the story's accent): faces lift off a dark place */}
      <AbsoluteFill style={{ mixBlendMode: "screen", background: `radial-gradient(ellipse at ${v || !hasText ? "50% 62%" : "70% 45%"}, ${s.accent ?? "#5CFFB0"}55 0%, ${s.accent ?? "#5CFFB0"}22 28%, rgba(0,0,0,0) 55%)` }} />
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 55%, rgba(0,0,0,0) 45%, rgba(0,0,0,0.45) 100%)" }} />
      {!hasText ? null : tt ? (
        <div style={{ position: "absolute", left: 60, right: 120, top: 270, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          {s.punch.trim() && punch.lines.map((l, i) => <Headline key={`p${i}`} text={l} size={punch.size} color={yellow} stroke={16} lineH={1.02} align="center" />)}
          <div style={{ height: 14 }} />
          {s.lead.trim() && lead.lines.map((l, i) => <Headline key={`l${i}`} text={l} size={lead.size} color="#FFFFFF" stroke={9} align="center" />)}
        </div>
      ) : v ? (
        <div style={{ position: "absolute", left: 40, right: 40, top: 70, display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
          {s.lead.trim() && lead.lines.map((l, i) => <Headline key={`l${i}`} text={l} size={lead.size} color="#FFFFFF" stroke={9} align="center" />)}
          <div style={{ height: 22 }} />
          {s.punch.trim() && punch.lines.map((l, i) => <Headline key={`p${i}`} text={l} size={punch.size} color={yellow} stroke={14} lineH={1.04} align="center" />)}
        </div>
      ) : (
        <div style={{ position: "absolute", left: 60, width: 980, top: 0, bottom: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 4 }}>
          {s.lead.trim() && lead.lines.map((l, i) => <Headline key={`l${i}`} text={l} size={lead.size} color="#FFFFFF" stroke={9} />)}
          <div style={{ height: 22 }} />
          {s.punch.trim() && punch.lines.map((l, i) => <Headline key={`p${i}`} text={l} size={punch.size} color={yellow} stroke={14} lineH={1.04} />)}
        </div>
      )}
    </AbsoluteFill>
  );
};
