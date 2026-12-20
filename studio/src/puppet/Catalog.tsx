/** Preview sheets of the character kit (for review): every emotion, every shelf of parts, the cast, the gestures. */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../lib/theme";
import { EXPRS, EXPR_VI, REST, poseAt, type Expr, type Pose } from "./rig";
import { BUILDS, CAST, Character, HAIRS, HEADS, vary, NARRATOR, PROPS_LIST, TAM_CAM_CAST, TOPS, type Hands, type Spec } from "./Character";
import { PGESTURES, handsAt } from "./motions";
import { Chibi } from "./Chibi";

const BG = "linear-gradient(#F7EFE0, #EBDDC2)";
const label = (t: string, size = 22) => <div style={{ fontFamily: fonts.hand, fontSize: size, color: "#6B4A2A", textAlign: "center", lineHeight: 1.1 }}>{t}</div>;

/** A grid cell with one character. `vb` = SVG viewBox (crop: face only, or full body). */
const Cell: React.FC<{ spec: Spec; expr?: Expr; pose?: Partial<Pose>; hands?: Hands; vb: string; w: number; h: number; text: string }> = ({ spec, expr = "neutral", pose, hands, vb, w, h, text }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", width: w }}>
    <svg viewBox={vb} width={w} height={h}>
      <Character spec={spec} pose={{ ...REST, ...pose }} expr={expr} hands={hands} />
    </svg>
    {label(text)}
  </div>
);
const Grid: React.FC<{ cols: number; children: React.ReactNode; title: string }> = ({ cols, children, title }) => (
  <AbsoluteFill style={{ background: BG, padding: "18px 24px", display: "flex", flexDirection: "column", alignItems: "center" }}>
    {label(title, 34)}
    <div style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, auto)`, gap: "6px 10px", marginTop: 8 }}>{children}</div>
  </AbsoluteFill>
);

const FACE_VB = "-150 -120 300 330"; // head + shoulders
const BODY_VB = "-240 -200 480 820";

export const KitFaces: React.FC = () => (
  <Grid cols={10} title={`${EXPRS.length} cảm xúc`}>
    {EXPRS.map((e) => <Cell key={e} spec={NARRATOR} expr={e} vb={FACE_VB} w={176} h={194} text={EXPR_VI[e]} />)}
  </Grid>
);

const WOMAN: Spec = { build: "woman", hair: { style: "bun_f" }, top: { kind: "tu_than", main: "#8C6B4A", under: "#D9443A", trim: "#E7C46A" }, bottom: { kind: "skirt", color: "#2A2422" }, feet: "bare" };
const CHILD_FACE_VB = "-140 160 280 308";
export const KitFacesB: React.FC = () => (
  <Grid cols={10} title="cảm xúc trên nhân vật khác">
    {EXPRS.map((e, i) => <Cell key={e} spec={i % 3 === 0 ? WOMAN : i % 3 === 1 ? CAST["Vua Hùng"]! : CAST["Gióng"]!} expr={e} vb={i % 3 === 2 ? CHILD_FACE_VB : FACE_VB} w={176} h={194} text={EXPR_VI[e]} />)}
  </Grid>
);

const BUILD_VI: Record<string, string> = { adult: "người lớn", woman: "phụ nữ", big: "to khoẻ", thin: "gầy", fat: "mập", old: "ông già", oldwoman: "bà già", girl: "thiếu nữ", boy: "thiếu niên", child: "trẻ em" };
export const KitBuilds: React.FC = () => (
  <Grid cols={10} title="dáng người">
    {BUILDS.map((b) => (
      <Cell key={b} vb={BODY_VB} w={180} h={420} text={BUILD_VI[b]!}
        spec={{ build: b, hair: { style: b === "woman" || b === "girl" ? "long" : b === "oldwoman" ? "scarf" : b === "old" ? "bald" : "short", color: b === "old" || b === "oldwoman" ? "#B9B4AC" : undefined },
          top: { kind: b === "woman" || b === "girl" ? "ao_dai" : "short_shirt", main: ["#5A8FBF", "#D9667A", "#7A9A5A", "#C98A3B", "#8C6BB0"][BUILDS.indexOf(b) % 5]! },
          bottom: { kind: "pants", color: "#3E4A5C" }, feet: "sandals" }} />
    ))}
  </Grid>
);

const HAIR_VI: Record<string, string> = { narrator: "người dẫn", topknot: "búi tó", tuft: "chỏm", short: "ngắn", spiky: "dựng", curly: "xoăn", bob: "ngang vai", long: "dài thả", bun_f: "búi tóc nữ", braid: "tết", two_buns: "hai búi", ponytail: "đuôi ngựa", scarf: "khăn vấn", white_long: "bạc dài", bald: "hói", monk: "sư", afro: "afro", mohawk: "mohawk", side_part: "rẽ ngôi", wavy: "gợn sóng", long_wavy: "dài gợn", pigtails: "buộc hai bên", buzz: "đầu đinh", receding: "hói trán", man_bun: "búi nam", pixie: "tém", hime: "mái bằng", updo: "búi cao", tucked: "vén tai" };
export const KitHair: React.FC = () => (
  <Grid cols={8} title="tóc + râu">
    {HAIRS.map((h, i) => (
      <Cell key={h} vb="-160 -150 320 400" w={220} h={260} text={HAIR_VI[h]!}
        spec={{ build: ["long", "bob", "bun_f", "braid", "two_buns", "ponytail", "scarf", "long_wavy", "pigtails", "pixie", "hime", "updo", "tucked"].includes(h) ? "woman" : h === "tuft" ? "boy" : "adult",
          hair: { style: h, color: h === "white_long" ? "#EDEAE4" : h === "scarf" ? "#9A958F" : ["#221919", "#3A2418", "#5A3A22"][i % 3] },
          beard: h === "white_long" ? { style: "long", color: "#F2F0EB" } : h === "bald" ? { style: "goatee", color: "#3A2A22" } : h === "spiky" ? { style: "stubble", color: "#221919" } : h === "curly" ? { style: "moustache", color: "#221919" } : null,
          top: { kind: "tunic", main: "#8FA6C2" }, bottom: { kind: "pants", color: "#3E4A5C" }, feet: "bare" }} />
    ))}
  </Grid>
);

const HEAD_VI: Record<string, string> = { crown: "mũ miện vua", helmet_horn: "mũ sừng", helmet_point: "mũ nhọn", black_hat: "mũ quan", canh_chuon: "mũ cánh chuồn", non_la: "nón lá", mo_qua: "khăn mỏ quạ", tiara: "vương miện", turban: "khăn xếp", headband: "khăn quấn", flower: "hoa cài", space_helmet: "mũ phi hành", cap: "lưỡi trai", beanie: "mũ len", straw_hat: "mũ rơm", top_hat: "mũ chóp", beret: "mũ nồi", bandana: "khăn bandana", chef_hat: "mũ đầu bếp", cowboy_hat: "cao bồi", witch_hat: "mũ phù thuỷ", wreath: "vòng nguyệt quế", hood: "mũ trùm", veil: "khăn voan", kerchief: "khăn trùm", bowler: "mũ quả dưa", coif: "mũ ni",
  mu_coi: "mũ cối", khan_dong: "khăn đóng", khan_vanh: "khăn vành", police_cap: "mũ kê-pi", nurse_cap: "mũ y tá", grad_cap: "mũ tốt nghiệp", hard_hat: "mũ bảo hộ", fedora: "mũ phớt", sun_hat: "mũ vành", santa_hat: "mũ Noel", party_hat: "mũ sinh nhật" };
export const KitHeads: React.FC = () => (
  <Grid cols={7} title="mũ / khăn">
    {HEADS.map((h) => (
      <Cell key={h} vb="-170 -170 340 420" w={290} h={340} text={HEAD_VI[h]!}
        spec={{ build: ["tiara", "mo_qua", "flower", "non_la", "veil", "kerchief", "coif", "wreath", "khan_vanh", "sun_hat", "nurse_cap"].includes(h) ? "woman" : "adult", hair: { style: ["tiara", "flower"].includes(h) ? "long" : h === "non_la" ? "bun_f" : "short" }, head: h,
          top: { kind: "tunic", main: "#B89A72" }, bottom: { kind: "pants", color: "#3E4A5C" }, feet: "bare" }} />
    ))}
  </Grid>
);

const TOP_VI: Record<string, string> = { tee_jacket: "áo khoác", tunic: "áo giao lĩnh", yem: "yếm", robe: "áo bào", armour: "giáp", tu_than: "áo tứ thân", ao_dai: "áo dài", short_shirt: "áo cộc", monk: "áo cà sa", loincloth: "khố", dress: "váy công chúa", lab_coat: "áo blouse", apron: "tạp dề", kimono: "kimono", spacesuit: "đồ phi hành gia" };
const TOP_COL: Record<string, string> = { tee_jacket: "#2E8C80", tunic: "#9C7A55", yem: "#D23A2E", robe: "#7A3B8C", armour: "#4E5864", tu_than: "#8C6B4A", ao_dai: "#E07A8C", short_shirt: "#5A8FBF", monk: "#E59B2E", loincloth: "#8B5E34", dress: "#6FA8DC", lab_coat: "#F5F6F8", apron: "#5A8FBF", kimono: "#3E5A8A", spacesuit: "#F2F4F7" };
export const KitTops: React.FC = () => (
  <Grid cols={11} title="áo / trang phục">
    {TOPS.map((t) => (
      <Cell key={t} vb={BODY_VB} w={165} h={400} text={TOP_VI[t]!}
        spec={{ build: ["tu_than", "ao_dai", "dress"].includes(t) ? "woman" : t === "yem" ? "child" : "adult",
          hair: { style: t === "monk" ? "monk" : ["tu_than", "ao_dai", "dress"].includes(t) ? "long" : t === "yem" ? "tuft" : "topknot" },
          head: t === "dress" ? "tiara" : null, logo: t === "tee_jacket" ? "ant" : null,
          top: { kind: t, main: TOP_COL[t]!, trim: t === "robe" ? "#E7C46A" : undefined, under: t === "tee_jacket" ? "#FFC83D" : undefined },
          bottom: { kind: ["tu_than"].includes(t) ? "skirt" : t === "yem" ? "shorts" : t === "loincloth" ? "none" : ["robe", "monk", "dress"].includes(t) ? "none" : "pants", color: t === "tu_than" ? "#2A2422" : t === "ao_dai" ? "#FFFFFF" : "#3E4A5C" },
          feet: t === "armour" ? "boots" : t === "tee_jacket" ? "shoes" : t === "ao_dai" ? "clogs" : t === "short_shirt" ? "sandals" : "bare" }} />
    ))}
  </Grid>
);

const PROP_VI: Record<string, string> = { pointer: "thước", staff: "gậy", iron_staff: "gậy sắt", spear: "giáo", halberd: "kích", scroll: "chiếu chỉ", sword: "kiếm", bow: "cung", hoe: "cuốc", basket: "giỏ", fan: "quạt", axe: "rìu", book: "sách", lantern: "đèn lồng", rod: "cần câu" };
const VILLAGER: Spec = { build: "adult", hair: { style: "topknot" }, top: { kind: "short_shirt", main: "#8FA6C2" }, bottom: { kind: "rolled", color: "#4A3B2E" }, feet: "bare" };
export const KitProps: React.FC = () => (
  <Grid cols={8} title="đồ cầm tay">
    {PROPS_LIST.map((p) => {
      const upright = ["staff", "iron_staff", "spear", "halberd", "hoe", "rod"].includes(p);
      const pose: Partial<Pose> = upright ? { ru: 14, rf: -18 } : p === "pointer" ? { ru: 30, rf: -95 } : p === "bow" || p === "sword" || p === "axe" ? { ru: 30, rf: 60 } : { ru: 24, rf: -70 };
      return <Cell key={p} vb="-260 -260 520 880" w={225} h={380} text={PROP_VI[p]!} spec={VILLAGER} pose={pose} hands={{ r: "fist", l: "relaxed", rProp: p, rPropTilt: p === "pointer" ? -60 : 0 }} />;
    })}
  </Grid>
);

const CAST_ROW: { name: string; spec: Spec; expr: Expr; hands?: Hands; pose?: Partial<Pose> }[] = [
  { name: "Người dẫn", spec: NARRATOR, expr: "happy" },
  { name: "Gióng", spec: CAST["Gióng"]!, expr: "neutral" },
  { name: "Gióng lớn", spec: CAST["Gióng lớn"]!, expr: "determined", hands: { r: "fist", l: "fist", rProp: "iron_staff" }, pose: { ru: 14, rf: -20 } },
  { name: "Bà mẹ", spec: CAST["Bà mẹ"]!, expr: "worried" },
  { name: "Vua Hùng", spec: CAST["Vua Hùng"]!, expr: "neutral", hands: { r: "fist", l: "relaxed", rProp: "staff" }, pose: { ru: 14, rf: -16 } },
  { name: "Sứ giả", spec: CAST["Sứ giả"]!, expr: "neutral", hands: { r: "fist", l: "relaxed", rProp: "scroll" }, pose: { ru: 20, rf: -60 } },
  { name: "Tướng giặc Ân", spec: CAST["Tướng giặc Ân"]!, expr: "furious", hands: { r: "fist", l: "fist", rProp: "halberd" }, pose: { ru: 14, rf: -18 } },
  { name: "Quân giặc", spec: CAST["Quân giặc Ân"]!, expr: "angry", hands: { r: "fist", l: "relaxed", rProp: "spear" }, pose: { ru: 14, rf: -16 } },
  { name: "Dân làng", spec: CAST["Dân làng"]!, expr: "scared" },
];
export const KitCast: React.FC = () => (
  <Grid cols={9} title="dàn nhân vật Thánh Gióng">
    {CAST_ROW.map((c) => <Cell key={c.name} spec={c.spec} expr={c.expr} hands={c.hands} pose={c.pose} vb="-220 -260 440 880" w={205} h={410} text={c.name} />)}
  </Grid>
);

const TAM_CAM_ROW: { name: string; spec: Spec; expr: Expr; hands?: Hands; pose?: Partial<Pose> }[] = [
  { name: "Tấm (làng quê)", spec: TAM_CAM_CAST["Tấm"]!, expr: "happy", hands: { r: "fist", l: "relaxed", rProp: "basket" }, pose: { ru: 24, rf: -70 } },
  { name: "Tấm (hoàng hậu)", spec: TAM_CAM_CAST["Tấm (hoàng hậu)"]!, expr: "proud", hands: { r: "fist", l: "relaxed", rProp: "fan" }, pose: { ru: 24, rf: -70 } },
  { name: "Cám", spec: TAM_CAM_CAST["Cám"]!, expr: "sly" },
  { name: "Dì ghẻ", spec: TAM_CAM_CAST["Dì ghẻ"]!, expr: "angry" },
  { name: "Ông Bụt", spec: TAM_CAM_CAST["Ông Bụt"]!, expr: "happy", hands: { r: "fist", l: "relaxed", rProp: "staff" }, pose: { ru: 14, rf: -16 } },
  { name: "Nhà vua", spec: TAM_CAM_CAST["Nhà vua"]!, expr: "love" },
  { name: "Bà hàng nước", spec: TAM_CAM_CAST["Bà hàng nước"]!, expr: "happy" },
  { name: "Lính triều đình", spec: TAM_CAM_CAST["Lính triều đình"]!, expr: "determined", hands: { r: "fist", l: "relaxed", rProp: "spear" }, pose: { ru: 14, rf: -16 } },
];
export const KitTamCam: React.FC = () => (
  <Grid cols={8} title="dàn nhân vật Tấm Cám">
    {TAM_CAM_ROW.map((c) => <Cell key={c.name} spec={c.spec} expr={c.expr} hands={c.hands} pose={c.pose} vb="-220 -260 440 880" w={230} h={410} text={c.name} />)}
  </Grid>
);

const MOTION_ORDER: [string, string][] = [
  ["board", "chỉ bảng"], ["stick", "giải thích (thước)"], ["present", "giới thiệu"], ["wave", "vẫy chào"],
  ["shrug", "nhún vai"], ["cheer", "reo mừng"], ["cry", "ôm mặt khóc"], ["scared", "run sợ"],
];
export const KitMotion: React.FC<{ spec?: Spec }> = ({ spec = NARRATOR }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: BG, display: "grid", gridTemplateColumns: "repeat(4, 480px)", gridTemplateRows: "repeat(2, 540px)" }}>
      {MOTION_ORDER.map(([name, text]) => {
        const g = PGESTURES[name]!;
        const len = g.keys[g.keys.length - 1]![0] + 0.7;
        const tt = g.loop ? t : t % len;
        return (
          <div key={name} style={{ position: "relative", width: 480, height: 540, overflow: "hidden" }}>
            <svg viewBox="-380 -160 760 790" width={462} height={480} style={{ position: "absolute", left: 9, top: 10 }}>
              <Character spec={spec} pose={poseAt(g, tt)} expr={g.expr} hands={handsAt(g, tt)} />
            </svg>
            <div style={{ position: "absolute", bottom: 10, left: 0, right: 0 }}>{label(text, 30)}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Zoom on one character for detail checks. */
export const KitZoom: React.FC<{ who: string; expr: Expr; gesture?: string }> = ({ who, expr, gesture }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const spec = who === "narrator" ? NARRATOR : CAST[who]!;
  const g = gesture ? PGESTURES[gesture] : undefined;
  return (
    <AbsoluteFill style={{ background: "#F3E9D6" }}>
      <svg viewBox="-300 -200 600 820" width={1080} height={1476}>
        <Character spec={spec} pose={g ? poseAt(g, frame / fps) : REST} expr={g ? g.expr : expr} hands={g ? handsAt(g, frame / fps) : undefined} />
      </svg>
    </AbsoluteFill>
  );
};

/** The cast of one story (specs passed as props, e.g. from stories/<slug>/story.json). */
export const KitStoryCast: React.FC<{ cast: { name: string; spec: Spec }[] }> = ({ cast }) => (
  <Grid cols={Math.max(1, cast.length + 1)} title="dàn nhân vật của truyện">
    <Cell spec={NARRATOR} expr="happy" vb="-220 -260 440 880" w={250} h={500} text="Người dẫn" />
    {cast.map((c, i) => <Cell key={c.name} spec={c.spec} expr={(["smug", "neutral", "happy", "smug", "happy", "neutral"] as Expr[])[i % 6]} vb="-220 -260 440 880" w={250} h={500} text={c.name} />)}
  </Grid>
);

/** Chibi kit review sheet: every emotion (with its animated marks), glasses and held props on the clips hero. */
const CHIBI_HERO: Spec = { build: "adult", hair: { style: "spiky", color: "#221919" }, top: { kind: "tee_jacket", main: "#E8553D", shade: "#C2402C", under: "#F5F1E8" }, bottom: { kind: "pants", color: "#2B3550" }, feet: "shoes" };
export const ChibiSheet: React.FC = () => {
  const t = useCurrentFrame() / useVideoConfig().fps + 0.4;
  const extras: { spec: Spec; hands?: Hands; pose?: Partial<Pose>; text: string }[] = [
    { spec: { ...CHIBI_HERO, glasses: "round" }, text: "kính tròn" },
    { spec: { ...CHIBI_HERO, glasses: "square", hair: { style: "short", color: "#3A2A22" }, top: { kind: "shirt", main: "#4F9A6B" } }, text: "kính vuông" },
    { spec: CHIBI_HERO, hands: { r: "fist", l: "relaxed", rProp: "sword", rPropTilt: 20 }, pose: { ru: 40, rf: 90 }, text: "kiếm" },
    { spec: CHIBI_HERO, hands: { r: "fist", l: "relaxed", rProp: "book" }, pose: { ru: 30, rf: 100 }, text: "sách" },
    { spec: CHIBI_HERO, hands: { r: "fist", l: "relaxed", rProp: "lantern" }, pose: { ru: 40, rf: 60 }, text: "đèn lồng" },
    { spec: { ...CHIBI_HERO, top: { kind: "robe", main: "#6E5A9A" }, hair: { style: "topknot", color: "#221919" } }, hands: { r: "fist", l: "relaxed", rProp: "staff" }, pose: { ru: 20, rf: 40 }, text: "gậy, áo thụng" },
  ];
  const cell = (key: string, body: React.ReactNode, text: string, vb = "-240 -70 480 690", w = 146, h = 210) => (
    <div key={key} style={{ display: "flex", flexDirection: "column", alignItems: "center", width: w }}>
      <svg viewBox={vb} width={w} height={h} style={{ overflow: "visible" }}>{body}</svg>
      {label(text)}
    </div>
  );
  return (
    <Grid cols={12} title="chibi: cảm xúc, kính, đồ cầm tay">
      {EXPRS.map((e) => cell(e, <Chibi spec={CHIBI_HERO} pose={REST} expr={e} t={t} />, EXPR_VI[e]))}
      {extras.map((x, i) => cell(`x${i}`, <Chibi spec={x.spec} pose={{ ...REST, ...x.pose }} expr="happy" hands={x.hands} t={t} />, x.text))}
    </Grid>
  );
};

/** crowd variety check: one base person per era, 10 crowd members each (vary) */
const CROWD_BASES: { name: string; spec: Spec }[] = [
  { name: "dân Paris trung cổ", spec: { build: "adult", hair: { style: "short", color: "#3A2A20" }, top: { kind: "tunic", main: "#7B5E47", trim: "#4A382B" }, bottom: { kind: "pants", color: "#2E2825" }, feet: "bare" } },
  { name: "phụ nữ Paris", spec: { build: "woman", hair: { style: "bun_f", color: "#3A2A20" }, top: { kind: "tunic", main: "#8A6A4E" }, bottom: { kind: "skirt", color: "#2E2825" }, feet: "clogs" } },
  { name: "dân làng Việt", spec: { build: "adult", hair: { style: "topknot" }, top: { kind: "ba_ba", main: "#5A4A3A" }, bottom: { kind: "pants", color: "#2E2825" }, feet: "bare" } },
  { name: "người thành phố", spec: { build: "adult", hair: { style: "short" }, top: { kind: "tshirt", main: "#4A7298" }, bottom: { kind: "pants", color: "#353A42" }, feet: "shoes" } },
];
export const KitCrowd: React.FC = () => (
  <Grid cols={10} title="đám đông — mỗi người một khác">
    {CROWD_BASES.flatMap((b) => Array.from({ length: 10 }, (_, i) => (
      <Cell key={`${b.name}${i}`} spec={vary(b.spec, i * 7 + 3)} vb="-220 -260 440 880" w={180} h={250} text={i === 0 ? b.name : ""} />
    )))}
  </Grid>
);
