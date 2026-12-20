/** The cast of a 3D beat as blocky pixel-faced figures (three/blocky), standing IN the set instead of on a flat card.
 *  Everything the 2D staging decided (story/Stage.ts: who walks where, arms, hands, items, folds, facing) drives the
 *  3D joints; only the placement is translated: the card's x → metres, its depth rows (smaller figures further up the
 *  card) → real depth behind the stage line. Drawn in its own alpha canvas with the set's camera, lights and a
 *  shadow-only floor, so the set behind can go soft in close shots while the cast stays sharp. */
import React from "react";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { vary, type Spec } from "../puppet/Character";
import { kitPose } from "./KitFigure";
import type { StageOut } from "./Stage";
import type { StoryCast } from "./types";
import { blockyable } from "./revOk";
import type { Atmo } from "./Atmos";
import { Blocky, blockyHeight } from "../three/blocky/Blocky";
import { type Cam3, SetLights, cameraOf } from "../three/Scene3D";

export type BlockyPlaced = { m: StoryCast; x: number; floor: number; k: number; vi?: number; delay?: number };

export const LYING = new Set(["lying", "sleeping", "dead", "unconscious", "lying-face-down"]);
const SEATED: Record<string, number> = { sitting: 1, "sitting-ground": 1, squatting: 0.8, crouching: 0.75, kneeling: 0.6 };
/** a figure the blocky kit draws: a person (not an animal, not the channel narrator, not a picture sprite) */
/** one scale for everyone: a blocky adult a little shorter than the puppet box (its big head reads as the same size) */
// (each look normalised by its own adult: a pixel figure has longer legs and a smaller head but stands as tall in the set)
export const blockyScale = (baseK: number, pxm: number, look: "toy" | "pixel" = "toy") => ((760 * baseK * 0.86) / pxm) * 0.72 / blockyHeight({ build: "adult" } as Spec, look);
/** the height a blocky figure really stands (m), for the camera's framing */
export const blockyTall = (m: StoryCast, vi: number | undefined, S: number) => {
  let spec = m.kit as Spec;
  if (vi !== undefined) spec = vary(spec, vi);
  return blockyHeight(spec, m.kitLook ?? "toy") * S;
};
export { blockyable };

/** The body's own action over a line (2026-12-14, user: "nó không làm được kiểu người đang đứng xong nằm, hay là tự nhiên
 *  ngã ra… mà phải lia máy quay mới được"): the figure acts, the camera does not have to.
 *    falling        — stumbles, then topples over sideways under gravity (from the hit, else ~0.6 s in), bounces, lies
 *    pose → after   — at the hit the body goes over / gets up / sits / stands in ~0.5–0.8 s instead of popping
 *    jumping        — real hops off the ground
 *    shock line     — a scared / startled figure jumps back a little at the hit
 *  lie: 0 upright … 1 on its side; fold: seated amount; y / dx: lift and sideways step (figure units); tilt: radians;
 *  name: the kit pose to draw instead (the panicking arms while falling, resting arms once down). */
export function bodyAct(a: string, b: string, t: number, hitT: number, shock: boolean, seed: string): { lie: number; fold: number; y: number; dx: number; tilt: number; name?: string } {
  const lieOf = (n: string) => (LYING.has(n) ? 1 : 0), foldOf = (n: string) => SEATED[n] ?? 0;
  const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  if (a === "falling" || b === "falling") {
    const t0 = hitT > 0.3 ? hitT : 0.6, u = (t - t0) / 0.5;
    if (u < 0) {
      // the stumble: arms flailing, the body rocking, a half step
      const w = Math.min(1, t / 0.3);
      return { lie: 0, fold: 0, y: 0, dx: 0, tilt: w * 0.16 * Math.sin(t * 11 + (h % 7)), name: "falling" };
    }
    if (u < 1) return { lie: u * u, fold: 0, y: 0, dx: 0, tilt: 0, name: "falling" };  // gravity: slow, then fast
    const v = t - t0 - 0.5;  // landed: one small bounce
    return { lie: 1, fold: 0, y: v < 0.32 ? 0.12 * Math.sin((v / 0.32) * Math.PI) * (1 - v / 0.32) : 0, dx: 0, tilt: 0, name: v < 0.6 ? "falling" : "unconscious" };
  }
  let lie = lieOf(a), fold = foldOf(a), y = 0, dx = 0, tilt = 0, name: string | undefined;
  if (b !== a && hitT > 0) {
    const goDown = lieOf(b) > lieOf(a), getUp = lieOf(b) < lieOf(a);
    const dur = getUp ? 0.8 : goDown ? 0.55 : 0.45, u = (t - hitT) / dur;
    const k = goDown ? Math.max(0, Math.min(1, u)) ** 2 : ease(u);
    lie = lieOf(a) + (lieOf(b) - lieOf(a)) * k;
    fold = foldOf(a) + (foldOf(b) - foldOf(a)) * k;
    // getting up from the ground passes through a crouch
    if (getUp && u > 0 && u < 1) fold = Math.max(fold, 0.8 * Math.sin(u * Math.PI));
    if (u > 0 && u < 1) name = goDown || getUp ? (getUp ? b : a) : undefined;
  }
  const n = b || a;
  if (n === "jumping") { const ph = ((t + (h % 10) / 10) % 0.62) / 0.62; y += 0.3 * Math.sin(ph * Math.PI); }
  // startle at a shock: a scared figure jumps back from what it saw
  if (shock && hitT > 0 && ["scared", "shocked", "terrified", "panicking", "hands-up", "covering-mouth", "nervous", "screaming"].includes(n)) {
    const v = (t - hitT) / 0.38;
    if (v > 0 && v < 1) y += 0.18 * Math.sin(v * Math.PI);
    if (v > 0) dx += (h % 2 ? 1 : -1) * 0.25 * Math.min(1, v);
    if (v > 0 && v < 1.5) tilt += (h % 2 ? -1 : 1) * 0.12 * Math.sin(Math.min(1, v / 1.5) * Math.PI);
  }
  return { lie, fold, y, dx, tilt, name };
}

/** what the scene is like, for the people who only stand there (StoryVideo stirOf) */
export type Stir = "alarm" | "fun" | "tense" | "calm";
const CROWD_POOL: Record<Stir, string[]> = {
  alarm: ["shouting", "pointing", "covering-mouth", "worried", "waving", "open-arms", "scared", "shouting", "pointing"],
  fun: ["laughing", "pointing", "covering-mouth", "grinning", "laughing", "shrugging", "talking"],
  tense: ["worried", "pointing", "covering-mouth", "arms-crossed", "hands-on-hips", "nervous", "talking"],
  calm: ["talking", "arms-crossed", "shrugging", "hands-on-hips", "grinning", "thinking", "pointing", "talking"],
};
const SIDE_POOL: Record<Stir, string[]> = {
  alarm: ["worried", "covering-mouth", "pointing", "scared"],
  fun: ["laughing", "grinning", "covering-mouth"],
  tense: ["worried", "nervous", "arms-crossed", "hands-on-hips"],
  calm: ["arms-crossed", "thinking", "hands-on-hips", "grinning"],
};

/** pixel look: the warm pool a torch throws on the ground round its bearer (the set is drawn in another canvas, so its
 *  ground never sees the torch's light). A plane with a soft round falloff, the colour of firelight */
const POOL_VS = "varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
const POOL_FS = "uniform float k; uniform vec3 c; varying vec2 vP; void main(){ float r = length(vP); float a = (1.0 - smoothstep(0.0, 1.0, r)); gl_FragColor = vec4(c, a * a * k); }";
const FirePool: React.FC<{ position: [number, number, number]; r: number; k: number }> = ({ position, r, k }) => {
  const mat = React.useMemo(() => new THREE.ShaderMaterial({ vertexShader: POOL_VS, fragmentShader: POOL_FS, uniforms: { k: { value: k }, c: { value: new THREE.Color("#FF9440") } }, transparent: true, depthWrite: false, toneMapped: false }), []);
  React.useEffect(() => () => mat.dispose(), [mat]);
  mat.uniforms.k!.value = k;
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} scale={[r, r, 1]} renderOrder={-1} material={mat}>
      <planeGeometry args={[2, 2]} />
    </mesh>
  );
};

const CamSync: React.FC<{ cam: Cam3 }> = ({ cam }) => {
  const { camera, size } = useThree();
  const c = cameraOf(cam, size.width / size.height);
  const pc = camera as THREE.PerspectiveCamera;
  pc.fov = c.fov; pc.position.copy(c.position); pc.up.copy(c.up); pc.quaternion.copy(c.quaternion); pc.updateProjectionMatrix();
  return null;
};

const gaitName = (n: string) => n === "walking" || n === "running" || n === "sneaking";

export const BlockyCast: React.FC<{
  placed: BlockyPlaced[]; st: (StageOut | undefined)[] | null; perch?: ({ x: number; y: number; z: number } | null)[]; toX: (x: number) => number; pxm: number; floorPx: number;
  cam: Cam3; W: number; H: number; a: Atmo; seed: number; room: boolean; beatId: string; t: number; afterHit: boolean; speakingNow: boolean;
  /** seconds into the line of its hit (0 = none): pose changes and falls play from here */
  hitT?: number; shock?: boolean;
  /** how the scene feels (the bystanders react to it) and whether something burns in it */
  stir?: Stir; burning?: boolean;
}> = ({ placed, st, perch, toX, pxm, floorPx, cam, W, H, a, seed, room, beatId, t, afterHit, speakingNow, hitT = 0, shock = false, stir = "calm", burning = false }) => {
  // the front row: the biggest figure scale on the stage line; rows further up the card stand further back
  const front = placed.filter((p) => Math.abs(p.floor - floorPx) < 30);
  const baseK = Math.max(1e-6, ...(front.length ? front : placed).map((p) => p.k));
  const look = placed.some((p) => p.m.kitLook === "pixel") ? "pixel" : "toy";
  const S = blockyScale(baseK, pxm, look);
  const D = 8;  // camera distance the card's depth rows were drawn for (a wide shot)
  const talker = placed.findIndex((p) => p.m.talking);
  const xs = placed.map((p, i) => {
    const rel = Math.min(1, p.k / baseK);
    return toX(p.x + (st?.[i]?.dx ?? 0)) / Math.max(0.35, rel);
  });
  const people = placed.map((p, i) => {
    if (!blockyable(p.m)) return null;
    const so = st?.[i];
    const rel = Math.min(1, p.k / baseK);
    const pc = perch?.[i] ?? null;
    const z = pc ? pc.z : -(D / Math.max(0.35, rel) - D);
    const x = pc ? pc.x : xs[i]!;
    // a figure the lens stands in or right behind (a deeper crowd row the camera, which sees everyone on one line,
    // walked into — the 2026-12-14 "beige wall" frame at 4:13): not drawn, as Set3D does with set pieces
    {
      const hgt = blockyTall(p.m, p.vi, S), r = hgt * 0.42;
      const dx = x - cam.pos[0], dz = z - cam.pos[2], dist = Math.hypot(dx, dz);
      const lx = cam.look[0] - cam.pos[0], lz = cam.look[2] - cam.pos[2], ll = Math.hypot(lx, lz) || 1;
      const ahead = (dx * lx + dz * lz) / ll, side = Math.abs(dx * lz - dz * lx) / ll;
      // never the one the camera looks at (a close-up stands near its subject on purpose)
      if (ahead < ll - 0.6 && (dist < r + 0.35 || (ahead > 0 && ahead < hgt * 1.1 && side < r + 0.1 && cam.pos[1] < hgt * 1.15))) return null;
      // a crowd member anywhere between the lens and the one being filmed, across the sight line: a reverse angle looks
      // back through the deeper crowd rows (4:16, 2026-12-14 — a straw hat filled the frame 2.3 m from the lens)
      if (p.m.crowd && ahead > 0 && ahead < ll - 0.6 && side < r + 0.3) return null;
      // anyone else (not the one talking) standing square in the sight line close to the lens: a back filled the whole
      // vertical frame (Short 0:06, 2026-12-15). Taken out of the shot the way a crew moves an extra
      if (!p.m.talking && !p.m.focused && ahead > 0 && ahead < Math.min(ll - 0.6, hgt * 2.6) && side < r * 0.8) return null;
      // a crowd extra much nearer the lens than the one filmed, wherever it stands across the frame: it comes out
      // giant and cut in half at the frame edge (long 5:15, 2026-12-15)
      if (p.m.crowd && !p.m.talking && !p.m.focused && ahead > 0 && ahead < Math.min(ll - 0.9, hgt * 3.2)) return null;
    }
    let spec = p.m.kit as Spec;
    if (p.vi !== undefined) spec = vary(spec, p.vi);
    const crowd = !!p.m.crowd;
    const norm = (x: string) => x.trim().toLowerCase().replace(/[\s_]+/g, "-");
    const tt0 = Math.max(0, t - (p.delay ?? 0));
    let nameA = norm(so?.pose ?? (p.m.pose || "standing")), nameB = norm(so?.pose ?? (p.m.poseAfter || p.m.pose || "standing"));
    // someone lying / asleep who is hit or shouted at reacts where they lie (the face shows it): the stage's reaction pose
    // stood Tí up off the bed while its −90° lying turn stayed, so he lay in the air in front of it (long 0:45, 2026-12-15)
    if (LYING.has(norm(p.m.pose ?? "")) && so?.pose && !LYING.has(nameA)) { nameA = norm(p.m.pose!); if (!p.m.poseAfter) nameB = nameA; }
    // nobody stands like a post (user 2026-12-15: "dân làng cũng chỉ đứng im, ko có biểu cảm hay hoạt động gì"): a crowd
    // member who only stands reacts to what goes on — shouts, points, covers the mouth at a fire, laughs at a joke — and
    // changes it every few seconds; someone in the scene the line is not about reacts too (once per line). Never over
    // what the script asked (an act, a walk, a pose other than standing)
    const plain = (n: string) => n === "standing" || n === "idle" || n === "talking" || n === "";
    let chatter = false, crowdItem: string | null = null;
    if (plain(nameA) && plain(nameB) && !p.m.act && !p.m.to && !(so && so.prog > 0 && so.prog < 1) && !p.m.talking) {
      let hh = 0;
      for (const ch of `${p.m.who}|${p.vi ?? i}`) hh = (hh * 31 + ch.charCodeAt(0)) >>> 0;
      if (crowd) {
        const pool = CROWD_POOL[stir] ?? CROWD_POOL.calm!;
        const k = Math.floor((t + (hh % 7) * 0.6) / (3.2 + (hh % 3) * 0.9)) + (hh >> 3);
        nameA = nameB = pool[k % pool.length]!;
        chatter = stir !== "calm" && hh % 3 === 0;
        if (stir === "alarm" && burning && hh % 4 === 1) { nameA = nameB = "carrying"; crowdItem = "bucket"; }
      } else if (!p.m.focused) {
        const pool = SIDE_POOL[stir] ?? SIDE_POOL.calm!;
        let hb = hh;
        for (const ch of beatId) hb = (hb * 31 + ch.charCodeAt(0)) >>> 0;
        nameA = nameB = pool[hb % pool.length]!;
      }
    }
    // the body rests (lying / sitting, kept from the line before) while the hands do this line's thing (sitAs)
    const rest = p.m.sitAs && !p.m.poseAfter ? norm(p.m.sitAs) : "";
    const act = bodyAct(rest || nameA, rest || nameB, tt0, hitT, shock && !crowd, `${beatId}|${p.m.who}`);
    const name = act.name ?? (afterHit ? nameB : nameA);
    const sd = `${beatId}|${p.m.who}|${p.vi ?? 0}`;
    const tt = Math.max(0, t - (p.delay ?? 0));
    const speaking = (!!p.m.talking && speakingNow) || chatter;
    const o = { arms: crowd ? undefined : so?.arms, handsOver: crowd ? undefined : so?.hands, item: crowd ? (crowdItem ?? p.m.holding ?? null) : so?.item ?? null, itemSide: so?.itemSide ?? null };
    const now = kitPose(name, tt, speaking, sd, o);
    const prev = kitPose(name, Math.max(0, tt - 0.1), speaking, sd, o);
    // no bouncing (user 2026-12-19: "người thì cứ nhún nhún"): looping gestures (belly laugh, tiptoe, shiver, panic…)
    // bob the body several times a second; the body's height is averaged over half a second, so a quick bob goes still
    // while sitting down, crouching or a slow rise still show
    if (!gaitName(name)) {
      const smooth = (at: number) => { let s = 0; for (let k = 0; k < 6; k++) s += kitPose(name, Math.max(0, at - k * 0.09), speaking, sd, o).p.bob; return s / 6; };
      now.p = { ...now.p, bob: smooth(tt) };
      prev.p = { ...prev.p, bob: smooth(Math.max(0, tt - 0.1)) };
    }
    const moving = !!so && so.prog > 0 && so.prog < 1;
    const gait = moving ? (name === "running" || so?.pose === "running" ? "run" : name === "sneaking" ? "sneak" : "walk") : null;
    // facing: a walker turns the way it goes; otherwise three-quarters toward the one talking (or the camera)
    let yaw: number;
    if (moving && so?.face) yaw = so.face * Math.PI * 0.45;
    else {
      // nobody talking (a narrator line): people in a scene turn to each other — the one the line is about, else the
      // nearest one — instead of all standing square to the lens like a line-up (user 2026-12-15 "đến nhưng không làm gì")
      const near = (j: number) => j >= 0 && j !== i && !placed[j]!.m.crowd && blockyable(placed[j]!.m);
      const focusI = placed.findIndex((q) => q.m.focused);
      let oi = talker >= 0 && talker !== i ? talker : near(focusI) ? focusI : -1;
      if (oi < 0 && !crowd) for (let j = 0; j < placed.length; j++) if (near(j) && (oi < 0 || Math.abs(xs[j]! - x) < Math.abs(xs[oi]! - x))) oi = j;
      const tx = oi >= 0 ? xs[oi]! : cam.pos[0];
      yaw = THREE.MathUtils.clamp((tx - x) * 0.3, -0.7, 0.7) + (so?.face ? so.face * 0.15 : 0);
    }
    // a reverse angle (camera beyond the stage line): the figure turns round to face it, still three-quarters
    if (cam.pos[2] < z) yaw = Math.PI - yaw;
    // nobody standing still shows the lens their back: turned toward someone, but never more than ~55° off the camera
    // (a reverse single put the lens on the far side of the listener, and Bà Tư said her line with her back to us,
    // Short 0:02, 2026-12-15). A walker still faces the way it goes
    // the one saying the line shows at least a profile even while walking (Bà Tư shouted "Đứa nào?" walking away from the
    // lens, her back filling the Short's opening, 2026-12-15)
    if (!moving || p.m.talking) {
      const camA = Math.atan2(cam.pos[0] - x, cam.pos[2] - z), lim = p.m.talking ? 0.5 : 0.95;  // a cube head at 55° shows mostly its side: the talker turns more
      let dA = yaw - camA;
      dA = Math.atan2(Math.sin(dA), Math.cos(dA));
      if (Math.abs(dA) > lim) yaw = camA + Math.sign(dA) * lim;
    }
    // how far over the body is (0 standing … 1 lying on its side) and how far it sits: tweened by bodyAct, never popped
    const lie = act.lie;
    const lying = lie > 0.5;
    // crawling / creeping: the blocky body crouches low and leans in (a block figure on all fours reads as a heap)
    const crawl = name === "crawling" || name === "sneaking";
    // seated while the hands act (sitAs: striking a match, eating, clapping on the ground)
    const sitK = p.m.sitAs && lie < 0.5 ? SEATED[norm(p.m.sitAs)] ?? 0 : 0;
    const fold = Math.max(so?.fold ?? 0, act.fold, crawl ? 0.85 : 0, sitK);
    const tilt = (so?.rot ?? 0) * (Math.PI / 180);
    // a torch in the hand (pixel look): firelight on the ground round the bearer, flickering with the flame
    const torch = look === "pixel" && (now.hands?.rItem === "torch" || now.hands?.lItem === "torch");
    const dark = a.time === "night" ? 1 : a.time === "dusk" || a.weather === "storm" ? 0.6 : a.time === "sunset" || a.time === "dawn" ? 0.35 : 0.12;
    const pool = torch ? <FirePool position={[x + act.dx * S, 0.008, z + 0.1]} r={blockyTall(p.m, p.vi, S) * 1.3} k={0.3 * dark * (0.9 + 0.1 * Math.sin(tt * 11 + i))} /> : null;
    return (
      <React.Fragment key={i}>
      {pool}
      {/* lying: on the side across the picture (head to one side), the face still toward the camera; on a bed / chõng the
         head goes to the pillow end (left), so two on one bed lie side by side, never head to feet (2026-12-15) */}
      <group position={[x + act.dx * S + (pc ? lie * blockyTall(p.m, p.vi, S) * 0.5 : 0), 0.16 * S * lie + act.y * S + (pc ? Math.max(0, pc.y - (lie > 0.5 ? 0 : 0.17 * S)) : (name === "sitting" || name === "sitting-ground" || sitK > 0) && lie < 0.5 ? -0.15 * S * fold : 0), z]} scale={[S, S, S]}
        rotation={lie > 0.001 ? [0, 0, (pc ? 1 : i % 2 ? 1 : -1) * (Math.PI / 2) * lie + act.tilt] : crawl ? [0.35, 0, 0] : [0, 0, -tilt + act.tilt]}>
        <Blocky spec={spec} pose={now.p} prev={prev.p} expr={now.m.expr} hands={now.hands} speaking={speaking} t={tt} seed={sd} look={look}
          move={{ gait, yaw: yaw * (1 - lie), look: speaking ? 0 : Math.sin(tt * 0.6 + i) * 0.12, fold }} />
      </group>
      </React.Fragment>
    );
  });
  return (
    <ThreeCanvas width={W} height={H} shadows={{ type: THREE.PCFSoftShadowMap }} gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
      camera={{ fov: cam.fov, position: cam.pos, near: 0.05, far: 400 }}>
      <CamSync cam={cam} />
      <SetLights a={a} seed={seed} flash={0} room={room} />
      {/* faces stay readable at night: a soft fill on the cast only */}
      <ambientLight intensity={a.time === "night" ? 0.55 : 0.2} color={a.time === "night" ? "#F0E4FF" : "#FFF4E6"} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -6]} receiveShadow>
        <planeGeometry args={[80, 60]} />
        <shadowMaterial opacity={a.time === "night" ? 0.22 : 0.32} />
      </mesh>
      {people}
    </ThreeCanvas>
  );
};
