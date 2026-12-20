/** Shared rig types: the pose of a character (joint angles), the emotions a face can show, and smooth playback of
 *  keyframed gestures. Angles in degrees: limbs hang at 0, +90 = straight out to the character's own side,
 *  180 = straight up, negative = swung in across the body. */

export type Pose = {
  ru: number; rf: number; lu: number; lf: number; // right/left upper arm + forearm (absolute angles)
  rt: number; rs: number; lt: number; ls: number; // right/left thigh + shin
  lean: number; head: number; bob: number; // body lean (deg), head tilt (deg), body lift (px, up +)
};
export const REST: Pose = { ru: 8, rf: 6, lu: 8, lf: 6, rt: 2, rs: 0, lt: 2, ls: 0, lean: 0, head: 0, bob: 0 };

/** Every face the kit can make (see EXPR in Character.tsx for how each one is drawn). */
export const EXPRS = [
  "neutral", "happy", "joy", "laugh", "grin", "smug", "sly", "love", "proud", "surprised",
  "sad", "cry", "wail", "worried", "tired", "sleepy", "pain", "dizzy",
  "angry", "furious", "determined", "disgusted",
  "shocked", "scared", "confused", "thinking", "embarrassed", "deadpan", "whisper",
] as const;
export type Expr = (typeof EXPRS)[number];

/** Vietnamese names (for preview sheets / the script prompt). */
export const EXPR_VI: Record<Expr, string> = {
  neutral: "bình thường", happy: "vui", joy: "rất vui", laugh: "cười lớn", grin: "cười toe", smug: "tự mãn", sly: "ranh mãnh",
  love: "yêu thích", proud: "tự hào", surprised: "ngạc nhiên vui", sad: "buồn", cry: "khóc", wail: "gào khóc", worried: "lo lắng",
  tired: "mệt", sleepy: "buồn ngủ", pain: "đau", dizzy: "choáng", angry: "giận", furious: "điên tiết", determined: "quyết tâm",
  disgusted: "ghê tởm", shocked: "sốc", scared: "sợ", confused: "bối rối", thinking: "suy nghĩ", embarrassed: "ngượng",
  deadpan: "mặt lạnh", whisper: "thì thầm",
};

type Key = [number, Partial<Pose>];
export type Gesture = { keys: Key[]; expr: Expr; loop?: boolean };

const catmull = (p0: number, p1: number, p2: number, p3: number, u: number) =>
  0.5 * (2 * p1 + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);

/** Pose at time t (s) of a gesture: a smooth Catmull-Rom curve THROUGH the keys (no stop at every key), eased only at
 *  the start and the end; held at rest after the end (or looped). A slow breath keeps nobody frozen. */
export function poseAt(g: Gesture, t: number): Pose {
  const keys = g.keys.map(([tt, p]) => [tt, { ...REST, ...p }] as [number, Pose]);
  const end = keys[keys.length - 1]![0];
  if (g.loop && end > 0) t = t % end;
  t = Math.max(0, Math.min(t, end));
  let k1 = 0;
  for (let i = 0; i < keys.length; i++) if (keys[i]![0] <= t + 1e-9) k1 = i;
  const k2 = Math.min(k1 + 1, keys.length - 1);
  let u = k2 > k1 ? (t - keys[k1]![0]) / (keys[k2]![0] - keys[k1]![0]) : 0;
  if (!g.loop && (k1 === 0 || k2 === keys.length - 1)) u = u * u * (3 - 2 * u);
  const k0 = Math.max(k1 - 1, 0), k3 = Math.min(k2 + 1, keys.length - 1);
  const out = { ...REST };
  (Object.keys(REST) as (keyof Pose)[]).forEach((c) => {
    out[c] = catmull(keys[k0]![1][c], keys[k1]![1][c], keys[k2]![1][c], keys[k3]![1][c], u);
  });
  out.bob += 1.2 * Math.sin((2 * Math.PI * t) / 3.2);
  return out;
}
