// Story videos (Truyện) — folk tales / literature as animated storytelling: long 16:9 video + a Short.
// Separate pipeline (bookvid/stories); app.js passes its helpers in `ctx` (job pill, toast, dialog).

const MODES = {
  stories: {
    api: "/api/stories", listHash: "#/stories", itemHash: "#/story", job: "story", label: "Truyện", newLabel: "Truyện mới",
    exportKind: "story",
    sub: "Truyện dân gian và tác phẩm văn học kể theo kiểu hoạt hình: một giọng kể Hải Đăng đọc toàn bộ, con rối classic diễn đúng từng hành động, không nhạc nền:",
    len: "dài theo nội dung truyện", short: "35–60 giây",
    kinds: { folk: "Truyện dân gian", literature: "Tác phẩm văn học", history: "Chuyện có thật / tiểu sử", ghost: "Truyện ma / Kinh dị" },
  },
  reads: {
    api: "/api/reads", listHash: "#/reads", itemHash: "#/read", job: "read", label: "Sách", newLabel: "Sách mới",
    exportKind: "read",
    sub: "Kể trọn một cuốn sách cho người trẻ (con rối classic, giọng Hải Đăng truyền cảm, có nhạc nền):",
    len: "7–10 phút", short: "35–60 giây",
    kinds: { novel: "Tiểu thuyết / truyện", ideas: "Sách tư tưởng / sống đẹp" },
  },
  facts: {
    api: "/api/facts", listHash: "#/facts", itemHash: "#/fact", job: "fact", label: "Fact", newLabel: "Chủ đề mới",
    exportKind: "fact",
    sub: "Chủ đề fact, hoài niệm & tấu hài kiểu Văn Vở (bộ nhân vật classic, giọng Hải Đăng, không nhạc nền):",
    len: "4–10 phút", short: "35–60 giây",
    kinds: { fact: "Fact / Kiến thức hài", nostalgia: "Tuổi thơ / Hoài niệm", review: "Bình luận kiểu Văn Vở" },
  },
  // Foreign-market tracks: each its own topics, data (markets/<track>/), prompt and page. Never mixed with the Vietnamese channels.
  us: {
    api: "/api/tracks/us", listHash: "#/us", itemHash: "#/us-story", job: "us", label: "Mỹ · Chuyện ma", newLabel: "Truyện ma mới",
    exportKind: "track-us",
    sub: "Kênh Mỹ: chuyện ma, truyền thuyết đô thị và bí ẩn rùng rợn kể bằng tiếng Anh, một giọng kể (Kokoro), con rối classic + nền vector giống Truyện:",
    len: "dài theo nội dung truyện", short: "40–70 giây",
    kinds: { ghost: "Chuyện ma / Kinh dị", legend: "Truyền thuyết đô thị / Ma ám", true: "Chuyện rùng rợn có thật" },
  },
  jp: {
    api: "/api/tracks/jp", listHash: "#/jp", itemHash: "#/jp-story", job: "jp", label: "Nhật · Truyện mâu thuẫn", newLabel: "Truyện mới",
    exportKind: "track-jp",
    sub: "Kênh Nhật: truyện hoạt hình hả dạ (スカッと) tự sáng tác, mâu thuẫn công sở / gia đình / hàng xóm, kể bằng tiếng Nhật (VOICEVOX):",
    len: "dài theo nội dung truyện", short: "40–70 giây",
    kinds: { drama: "Truyện hả dạ (スカッと)" },
  },
  kr: {
    api: "/api/tracks/kr", listHash: "#/kr", itemHash: "#/kr-story", job: "kr", label: "Hàn · Truyện mâu thuẫn", newLabel: "Truyện mới",
    exportKind: "track-kr",
    sub: "Kênh Hàn: truyện kể 사이다 썰 tự sáng tác, mâu thuẫn công sở / nhà chồng / hàng xóm, kể bằng tiếng Hàn:",
    len: "dài theo nội dung truyện", short: "40–70 giây",
    kinds: { drama: "Truyện kể 사이다 썰" },
  },
};
let M = MODES.stories;
let KINDS = M.kinds;
const SHOT_VI = { wide: "Toàn cảnh", medium: "Trung cảnh", closeup: "Cận mặt", insert: "Cận đồ vật" };
const MOOD_VI = {
  warm: "Ấm", calm: "Êm dịu", sad: "Buồn", dread: "Rợn / tối", shock: "Sốc (xoáy)", joy: "Vui rực rỡ",
  halftone: "Chấm truyện tranh", night: "Đêm", flashback: "Hồi tưởng",
};
const MOOD_COLOR = {
  warm: "#F0C48E", calm: "#BFDDE1", sad: "#94A5BB", dread: "#1D2A39", shock: "#35335A", joy: "#FFD36A",
  halftone: "#AAB8E6", night: "#18264A", flashback: "#DCC396",
};
const EMO_VI = {
  normal: "Bình thường", excited: "Hào hứng", angry: "Tức giận", scared: "Sợ hãi", sad: "Buồn",
  whisper: "Thì thầm", shout: "Hét", dramatic: "Chậm, kịch tính",
};
const CAMERAS = { static: "Đứng yên", "zoom-in": "Zoom vào", "zoom-out": "Zoom ra", "pan-left": "Lia trái", "pan-right": "Lia phải", punch: "Giật zoom" };
const EFFECTS = { none: "Không hiệu ứng", shake: "Rung", flash: "Chớp trắng" };
const TRANS_VI = { auto: "Chuyển: tự động", cut: "Cắt ngay", fade: "Mờ dần", zoom: "Zoom xuyên", whip: "Lia nhanh" };
const SLOT_VI = { "far-left": "Sát trái", left: "Trái", center: "Giữa", right: "Phải", "far-right": "Sát phải" };
const ACTION_VI = {
  idle: "Đứng", bounce: "Nhún nhảy", shake: "Run rẩy", "pop-in": "Bật vào", "enter-left": "Vào từ trái",
  "enter-right": "Vào từ phải", "exit-left": "Ra bên trái", "exit-right": "Ra bên phải", jump: "Nhảy", fall: "Rơi xuống", spin: "Xoay",
};
const POSE_VI = {
  standing: "đứng", talking: "đang nói", happy: "vui", laughing: "cười lớn", excited: "phấn khích", smug: "đắc ý", sly: "gian xảo",
  shocked: "sốc", scared: "sợ", crying: "khóc", sad: "buồn", angry: "tức", furious: "điên tiết", embarrassed: "ngượng",
  confused: "bối rối", thinking: "suy nghĩ", determined: "quyết tâm", tired: "mệt", pointing: "chỉ tay", deadpan: "mặt đơ",
  walking: "đi bộ", running: "chạy", sitting: "ngồi", kneeling: "quỳ", bowing: "cúi chào", lying: "nằm",
};
const GENDER_VI = { male: "Nam", female: "Nữ" };
const AGE_VI = { child: "Trẻ con", young: "Thanh niên", adult: "Người lớn", old: "Người già" };
const STAGES = [
  ["voice", "Đọc lời", "Mỗi nhân vật một giọng"],
  ["align", "Căn phụ đề", "Thời điểm từng chữ"],
  ["images", "Vẽ hình", "Nền + nhân vật + đồ vật"],
  ["render", "Xuất video", "Dài 16:9 + Short 9:16"],
];
const NARR = "narrator";

const CSS = `
.storygrid .book .cover { aspect-ratio: 16/9; }
.sbeat { display: grid; grid-template-columns: 150px minmax(0, 1fr); gap: 14px; padding: 12px; margin-bottom: 10px; }
@media (max-width: 760px) { .sbeat { grid-template-columns: 1fr; } }
.sbeat.narr { border-left: 5px solid var(--ink-3); }
.sbeat.dlg { border-left: 5px solid var(--red); }
.sbeat .thumb { aspect-ratio: 16/9; border: 2px solid var(--ink); border-radius: 8px; overflow: hidden; position: relative; display: grid; place-items: center; font-size: 11px; color: #fff; text-shadow: 0 1px 2px #000; }
.sbeat .thumb img.bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.sbeat .thumb img.sp { position: absolute; bottom: 4%; height: 80%; width: auto; object-fit: contain; transform: translateX(-50%); }
.sbeat .thumb .shot { position: absolute; left: 4px; top: 4px; background: rgba(0,0,0,.55); padding: 1px 5px; border-radius: 4px; font-size: 10.5px; }
.sbeat .tools { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
.sbeat textarea.line { font-size: 15.5px; min-height: 46px; }
.sbeat .line2 { display: flex; gap: 8px; align-items: center; margin-top: 6px; flex-wrap: wrap; }
.sbeat .line2 select, .sbeat .line2 input { width: auto; padding: 4px 7px; font-size: 12.5px; }
.sbeat .line2 input.grow { flex: 1; min-width: 160px; }
.sbeat .who { font-weight: 700; }
.scast { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 6px; padding: 5px 7px; border: 1.5px dashed var(--ink-3); border-radius: 8px; }
.scast select, .scast input { width: auto; padding: 3px 6px; font-size: 12px; }
.chapterhead { display: flex; gap: 10px; align-items: center; margin: 26px 0 10px; }
.chapterhead input { font-family: var(--font-title, inherit); font-size: 20px; font-weight: 700; max-width: 420px; }
.chartable { display: grid; grid-template-columns: 150px 80px 110px 150px 70px minmax(0,1fr) 36px; gap: 6px; align-items: start; margin-bottom: 6px; }
.chartable input, .chartable select, .chartable textarea { padding: 5px 7px; font-size: 13px; }
@media (max-width: 900px) { .chartable { grid-template-columns: 1fr 1fr; } }
.placerow { display: grid; grid-template-columns: 96px 160px minmax(0,1fr) 36px; gap: 8px; align-items: start; margin-bottom: 8px; }
.placerow .pthumb { aspect-ratio: 16/9; border: 2px solid var(--ink); border-radius: 6px; background: var(--paper-2); overflow: hidden; }
.placerow .pthumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.pipeline.four { grid-template-columns: repeat(4, 1fr); }
@media (max-width: 900px) { .pipeline.four { grid-template-columns: 1fr 1fr; } }
.storyplayer { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 300px); gap: 24px; align-items: start; }
@media (max-width: 900px) { .storyplayer { grid-template-columns: 1fr; } }
.storyplayer video { width: 100%; border: 2px solid var(--ink); border-radius: 12px; background: #000; display: block; }
.storynav { position: sticky; top: 8px; z-index: 5; display: flex; gap: 6px; flex-wrap: wrap; background: var(--paper); padding: 8px 0; }
`;

function injectCss() {
  if (document.getElementById("stories-css")) return;
  const s = document.createElement("style");
  s.id = "stories-css";
  s.textContent = CSS;
  document.head.appendChild(s);
}

const opts = (map, cur) => Object.entries(map).map(([k, v]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${v}</option>`).join("");

// ── list ───────────────────────────────────────────────
export async function viewStories(app, ctx) {
  if (location.hash.startsWith("#/story") || location.hash.startsWith("#/stories")) { M = MODES.stories; KINDS = M.kinds; }
  injectCss();
  const { api, esc, $, $$ } = ctx;
  const mode = M;
  const [list, handled] = await Promise.all([api(mode.api), ctx.exportedMap(mode.exportKind)]);
  const chips = (s) => {
    const c = [];
    c.push(s.hasScript ? `<span class="chip ok">${s.chapters} chương · ~${s.estMinutes} phút</span>` : `<span class="chip off">Kịch bản</span>`);
    if (s.hasScript) {
      c.push(`<span class="chip ${s.spritesReady === s.sprites && s.placesReady === s.places ? "ok" : s.spritesReady ? "warn" : "off"}">Hình ${s.spritesReady + s.placesReady}/${s.sprites + s.places}</span>`);
      const v = Object.keys(s.videos).length;
      c.push(v ? `<span class="chip ${s.videoStale ? "warn" : "ok"}">${s.videoStale ? "Video cũ" : `Video ✓ ${v}`}</span>` : `<span class="chip off">Video</span>`);
    }
    return c.join("");
  };
  app.innerHTML = `
    <div class="row libhead"><h1>${mode.label}</h1><span class="spacer"></span><button class="btn small" id="tousb">💾 Chuyển sang USB</button><button class="btn small" id="topost">✓ Đánh dấu đã đăng</button></div>
    <p class="sub">${mode.sub}
      cận mặt – trung cảnh – toàn cảnh đổi liên tục. Mỗi ${M === MODES.reads ? "cuốn" : M === MODES.facts ? "chủ đề" : "truyện"} ra <b>1 video dài 16:9</b> (${mode.len}, có chương) và <b>1 Short 9:16</b> (${mode.short}).</p>
    <div class="grid storygrid">
      <div class="card newbook" id="newstory"><div><div class="plus">+</div>${M.newLabel}</div></div>
      ${list
        .map(
          (c) => `
        <div class="card book ${handled[c.slug] ? "exported" : ""}" data-slug="${esc(c.slug)}">
          <div class="cover">${c.thumb ? `<img src="${esc(c.thumb)}" alt="">` : `<div class="ph">${esc(c.name.slice(0, 1))}</div>`}</div>
          <div class="meta">
            <div class="title">${esc(c.name)}</div>
            <div class="author">${esc(c.author || KINDS[c.kind] || "")}</div>
            <div class="chips">${handled[c.slug] ? ctx.exportedChip(handled[c.slug]) : chips(c.status)}</div>
          </div>
        </div>`,
        )
        .join("")}
    </div>`;
  $("#newstory").onclick = () => newDialog(ctx);
  $("#tousb").onclick = () => ctx.exportDialog(mode.exportKind, () => viewStories(app, ctx));
  $("#topost").onclick = () => ctx.postedDialog(mode.exportKind, () => viewStories(app, ctx));
  $$(".storygrid .book").forEach((el) => (el.onclick = () => (location.hash = `${mode.itemHash}/${el.dataset.slug}`)));
}

function newDialog(ctx) {
  const { $, api, toast } = ctx;
  const d = $("#dialog");
  const isUs = M === MODES.us;
  d.innerHTML = `
    <h2>${M.newLabel}</h2>
    <form method="dialog" id="nsf">
      <label class="field"><span>Tên truyện / tác phẩm</span><input type="text" name="title" required placeholder="${isUs ? "VD: The Night Shift at Room 404, The Whispering Pines" : "VD: Tấm Cám, Lão Hạc, Sự tích Hồ Gươm"}"></label>
      <label class="field"><span>Tác giả <span class="hint">· ${isUs ? "để trống nếu là chuyện tự sáng tác / truyền thuyết" : "để trống nếu là truyện dân gian"}</span></span><input type="text" name="author" placeholder="${isUs ? "VD: Original / Urban Legend" : "VD: Nam Cao"}"></label>
      <label class="field"><span>Loại</span><select name="kind">${opts(KINDS, Object.keys(KINDS)[0])}</select></label>
      <label class="field"><span>Kể theo góc nhìn của <span class="hint">· tuỳ chọn: tên nhân vật tự kể lại truyện</span></span><input type="text" name="pov" placeholder="${isUs ? "VD: Clara, The Night Guard" : "VD: Phú Ông, Dì ghẻ, Lý Thông"}"></label>
      <div class="row"><span class="spacer"></span><button class="btn ghost" value="cancel" formnovalidate>Huỷ</button><button class="btn primary" value="ok">Tạo</button></div>
    </form>`;
  d.showModal();
  $("#nsf").onsubmit = async (e) => {
    if (e.submitter?.value !== "ok") return;
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const r = await api(M.api, { method: "POST", body: { title: f.get("title"), author: f.get("author"), kind: f.get("kind"), pov: f.get("pov") } });
      d.close();
      location.hash = `${M.itemHash}/${r.slug}/idea`;
    } catch (err) {
      toast(err.message);
    }
  };
}

// ── story page ─────────────────────────────────────────
export async function viewStory(app, ctx, slug, tab) {
  if (location.hash.startsWith("#/story/")) { M = MODES.stories; KINDS = M.kinds; }
  injectCss();
  const { api, esc, $, confirmBox } = ctx;
  const story = await api(`${M.api}/${slug}`);
  const s = story.status;
  const nv = Object.keys(s.videos).length;
  const tabs = [
    ["idea", M.api === "/api/stories" ? "Kịch bản (tự viết / AI)" : `${M.label} & kịch bản AI`, s.hasScript ? "Đã có kịch bản" : "Bắt đầu ở đây"],
    ["script", "Duyệt kịch bản", s.hasScript ? `${s.chapters} chương · ~${s.estMinutes} phút` : "Chưa có"],
    ["make", "Sản xuất", s.hasScript ? `Hình ${s.spritesReady + s.placesReady}/${s.sprites + s.places}` : "Giọng · hình · video"],
    ["publish", "Đăng bài", nv ? (s.videoStale ? "Có bản mới chưa xuất" : "Sẵn sàng") : "Chưa có video"],
  ];
  const done = { idea: s.hasScript, script: s.hasScript, make: nv > 0 && !s.videoStale, publish: false };
  app.innerHTML = `
    <div class="bookhead">
      <div>
        <a class="back" href="${M.listHash}">← ${M.label}</a>
        <h1>${esc(story.name)}</h1>
        <div class="hand muted">${esc([story.author, KINDS[story.kind]].filter(Boolean).join(" · "))}</div>
      </div>
      <span class="spacer"></span>
      ${M.api === "/api/stories" ? `<button class="btn small ghost" id="dup" title="Sao chép kịch bản và cài đặt sang truyện mới (không chép video)">Nhân bản</button>` : ""}
      <button class="btn small ghost" id="archive">Lưu trữ</button>
    </div>
    <nav class="steps">
      ${tabs.map(([k, t, sub], i) => `<a href="${M.itemHash}/${slug}/${k}" class="${k === tab ? "active" : ""} ${done[k] ? "done" : ""}"><span class="n">${done[k] ? "✓" : i + 1}</span><span>${t}<small>${esc(sub)}</small></span></a>`).join("")}
    </nav>
    <section id="tab"></section>`;
  if ($("#dup")) $("#dup").onclick = async () => {
    const r = await api(`${M.api}/${slug}/duplicate`, { method: "POST" });
    ctx.toast && ctx.toast("Đã nhân bản — đang mở bản sao");
    location.hash = `${M.itemHash}/${r.slug}/idea`;
  };
  $("#archive").onclick = async () => {
    if (!(await confirmBox(`Chuyển "${story.name}" vào lưu trữ? (khôi phục được trong stories/.trash)`))) return;
    await api(`${M.api}/${slug}`, { method: "DELETE" });
    location.hash = M.listHash;
  };
  const root = $("#tab");
  if (tab === "script") return tabScript(root, story, ctx);
  if (tab === "make") return tabMake(root, story, ctx);
  if (tab === "publish") return tabPublish(root, story, ctx);
  return tabIdea(root, story, ctx);
}

function tabIdea(root, story, ctx) {
  const { api, esc, $, toast, copy, setCleanup } = ctx;
  root.innerHTML = `
    ${M.api === "/api/stories" ? `
    <div class="card" id="plaincard" style="margin-bottom:22px">
      <div class="row" style="gap:10px;flex-wrap:wrap"><h2 style="margin:0">✍ Tự viết kịch bản (không cần AI)</h2><span class="spacer"></span>
        <button class="btn small" id="plainai" title="Prompt ngắn: dán vào ChatGPT / Gemini / Claude, nó viết kịch bản đúng định dạng, rồi dán kết quả vào ô dưới">📋 Prompt cho AI</button>
        <button class="btn small" id="plainex">Chèn mẫu</button>
        <button class="btn small ghost" id="plainhelp">Cách viết</button></div>
      <p class="hint" style="margin:6px 0 10px">Viết thoại như kịch bản sân khấu: <code>Tên (cảm xúc, cầm đồ, đưa đồ cho ai): lời</code>. Nhân vật, bối cảnh (sáng/chiều/tối, nắng/mưa/bão/sương) khai báo ở đầu. Không giới hạn độ dài — 3 câu cũng được.</p>
      <pre id="plainguide" hidden class="log" style="white-space:pre-wrap;max-height:none"></pre>
      <details id="plainlib" style="margin:0 0 10px"><summary style="cursor:pointer;font-weight:600">📦 Thư viện đạo cụ & đồ cầm tay <span class="hint">· bấm để chèn vào kịch bản</span></summary>
        <div class="row" style="gap:8px;margin:8px 0;flex-wrap:wrap">
          <input id="libq" type="search" placeholder="Tìm: market, tree, lamp, phone…" style="max-width:320px">
          <select id="libkind" style="width:auto"><option value="props">Đạo cụ trong cảnh</option><option value="items">Đồ cầm tay</option></select>
          <span class="hint" id="libn"></span></div>
        <div id="libgrid" style="display:flex;flex-wrap:wrap;gap:6px;max-height:240px;overflow:auto;padding:4px;border:1.5px dashed var(--ink-3);border-radius:8px"></div>
      </details>
      <textarea id="plain" spellcheck="false" style="min-height:38vh;font:13.5px/1.55 ui-monospace,Menlo,monospace" placeholder="Bấm “Chèn mẫu” để xem ví dụ">${esc(story.plain || "")}</textarea>
      <label class="row" style="margin-top:10px;gap:8px;font-weight:600;cursor:pointer">
        <input type="checkbox" id="plainauto" style="width:18px;height:18px;accent-color:var(--red)"> ⚡ Nhập xong làm luôn bản nháp short 3D (không giọng, ~1 phút)</label>
      <div class="row" style="margin-top:8px;gap:8px"><button class="btn" id="plaincheck" title="Xem máy đọc từng câu thành gì — không lưu">🔍 Kiểm tra</button><button class="btn dark" id="plainimport">Nhập kịch bản</button><span class="muted" id="plainsaved"></span></div>
      <div id="plainmsg" style="margin-top:10px"></div>
    </div>` : ""}
    <div class="two">
      <div class="notes">
        <div class="row" style="margin-bottom:8px"><h2 style="margin:0">${M.label}</h2><span class="spacer"></span><span class="muted" id="saved"></span></div>
        <div class="row" style="gap:12px;flex-wrap:wrap">
          <label class="field" style="flex:2;min-width:220px"><span>Tên truyện / tác phẩm</span><input type="text" id="title" value="${esc(story.name)}" style="font-weight:600;font-size:16px"></label>
          <label class="field" style="flex:1;min-width:160px"><span>Tác giả</span><input type="text" id="author" value="${esc(story.author)}" placeholder="(dân gian)"></label>
          <label class="field" style="flex:1;min-width:160px"><span>Loại</span><select id="kind">${opts(KINDS, story.kind)}</select></label>
          <label class="field" style="flex:1;min-width:160px"><span>Góc nhìn <span class="hint">· tuỳ chọn</span></span><input type="text" id="pov" value="${esc(story.pov || "")}" placeholder="VD: Phú Ông" title="Nhân vật tự kể lại truyện (thường là phản diện). Để trống = người kể của kênh kể."></label>
        </div>
        <label class="field" style="margin-bottom:6px"><span>Ghi chú <span class="hint">· không bắt buộc: bản kể muốn theo, chi tiết phải có, góc nhìn riêng, bài học cuối video…</span></span></label>
        <textarea id="notes" spellcheck="false" style="min-height:40vh">${esc(story.notes)}</textarea>
        <p class="hint">Độ dài: video dài ${+story.length.max_minutes > 0 ? `${story.length.min_minutes}–${story.length.max_minutes} phút` : +story.length.min_minutes > 0 ? `không giới hạn (tối thiểu ${story.length.min_minutes} phút)` : "không giới hạn"}, dài theo nội dung; short ${story.length.short_min_seconds}–${story.length.short_max_seconds} giây (đổi trong stories.toml).</p>
      </div>
      <div class="card howto">
        <h2>Nhờ AI viết kịch bản (miễn phí)</h2>
        <ol>
          <li><div><b>Tạo prompt</b> (đã có sẵn cách kể chuyện hài, thoại nhân vật, cỡ cảnh…).<div class="row" style="margin-top:8px"><button class="btn primary" id="mkprompt">Tạo & copy prompt</button></div>
            <details id="pv" hidden style="margin-top:8px"><summary class="hint" style="cursor:pointer">Xem prompt đã copy</summary>
              <textarea id="pvtext" readonly style="min-height:200px;margin-top:6px;font:12px/1.5 ui-monospace,Menlo,monospace"></textarea></details></div></li>
          <li><div><b>Dán vào AI</b>. Kịch bản dài nhiều chương: nên dùng <b>Gemini 2.5 Pro trong AI Studio</b> (không bị cắt giữa chừng).<div class="row" style="margin-top:8px">
            <a class="btn small" href="https://aistudio.google.com/prompts/new_chat" target="_blank" rel="noopener">AI Studio ↗</a>
            <a class="btn small" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini ↗</a>
            <a class="btn small" href="https://chatgpt.com" target="_blank" rel="noopener">ChatGPT ↗</a></div></div></li>
          <li><div><b>Dán câu trả lời</b> của AI vào đây:
            <textarea id="answer" placeholder="Dán nguyên câu trả lời (có \`\`\`json … \`\`\` cũng được)"></textarea>
            <label class="row" style="margin-top:10px;gap:8px;font-weight:600;cursor:pointer">
              <input type="checkbox" id="auto" style="width:18px;height:18px;accent-color:var(--red)"> ⚡ Tự động: nhập xong làm video luôn</label>
            <div class="row" style="margin-top:8px"><button class="btn dark" id="import">Nhập kịch bản</button></div>
            <div id="importmsg" style="margin-top:10px"></div></div></li>
        </ol>
      </div>
    </div>
`;
  if ($("#plaincard")) wirePlain(story, ctx);
  const ta = $("#notes");
  const saveNotes = () => api(`${M.api}/${story.slug}/notes`, { method: "PUT", body: { text: ta.value } });
  const saveInfo = () => api(`${M.api}/${story.slug}/info`, { method: "PUT", body: { title: $("#title").value, author: $("#author").value, kind: $("#kind").value, pov: $("#pov").value } });
  let t;
  ta.oninput = () => {
    $("#saved").textContent = "đang gõ…";
    clearTimeout(t);
    t = setTimeout(async () => (await saveNotes(), ($("#saved").textContent = "✓ đã lưu")), 700);
  };
  setCleanup(() => {
    if ($("#saved")?.textContent === "đang gõ…") saveNotes();
  });
  for (const id of ["title", "author", "kind", "pov"])
    $(`#${id}`).onchange = async () => {
      if (!$("#title").value.trim()) return toast("Tên truyện không được để trống");
      await saveInfo();
      $("#saved").textContent = "✓ đã lưu";
    };
  $("#mkprompt").onclick = async () => {
    try {
      await Promise.all([saveInfo(), saveNotes()]);
      const r = await api(`${M.api}/${story.slug}/prompt`, { method: "POST" });
      $("#pv").hidden = false;
      $("#pvtext").value = r.prompt;
      copy(r.prompt, `✔ Đã copy prompt (${r.prompt.length.toLocaleString("vi")} ký tự) — giờ dán vào AI`);
    } catch (e) {
      toast(e.message);
    }
  };
  const autoBox = $("#auto");
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  autoBox.checked = store.get("bookvid.story.auto") === "1";
  const syncBtn = () => ($("#import").textContent = autoBox.checked ? "⚡ Nhập & làm video luôn" : "Nhập kịch bản");
  autoBox.onchange = () => (store.set("bookvid.story.auto", autoBox.checked ? "1" : "0"), syncBtn());
  syncBtn();
  $("#import").onclick = async () => {
    const text = $("#answer").value;
    if (!text.trim()) return toast("Chưa dán câu trả lời");
    const r = await api(`${M.api}/${story.slug}/import`, { method: "POST", body: { text, auto: autoBox.checked } });
    const box = $("#importmsg");
    const fixes = r.ok && r.fixes && r.fixes.length
      ? `<details style="margin-top:6px"><summary>Đã tự sửa ${r.fixes.length} chỗ</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px">${r.fixes.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></details>`
      : "";
    if (r.ok && r.job) {
      toast(`⚡ Đã nhập ${r.chapters} chương — đang tự làm video…${(r.warnings || []).length ? " (có cảnh báo: " + r.warnings.join("; ") + ")" : ""}`, 6000);
      location.hash = `${M.itemHash}/${story.slug}/make`;
    } else if (r.ok) {
      box.innerHTML = `<div class="okbox">✔ Đã nhập ${r.chapters} chương, ${r.beats} câu, ${r.words} từ + short ${r.shortBeats} câu.
        ${r.budget ? `<br>Cần vẽ <b>${r.budget.newSprites}</b> nhân vật/đồ vật mới + <b>${r.budget.backgrounds}</b> nền ≈ <b>${r.budget.minutes} phút</b>.` : ""} <a href="${M.itemHash}/${story.slug}/script">Duyệt kịch bản →</a>${fixes}
        ${r.busy ? `<br>⚠ Chưa tự làm video được: ${esc(r.busy)}.` : ""}
        ${(r.warnings || []).map((w) => `<br>⚠ ${esc(w)}`).join("")}
        ${r.deepenPrompt ? `<div class="row" style="margin-top:8px"><button class="btn small" id="cpdeep">Copy prompt đào sâu</button><span class="hint">→ dán cho AI để kịch bản dài và sâu hơn</span></div>` : ""}</div>`;
      $("#cpdeep") && ($("#cpdeep").onclick = () => copy(r.deepenPrompt));
    } else {
      box.innerHTML = `<div class="error"><b>AI trả lời chưa đúng:</b><br>${esc(r.error)}<div class="row" style="margin-top:8px"><button class="btn small" id="cpfix">Copy prompt sửa lỗi</button><span class="hint">→ dán lại cho AI</span></div></div>`;
      $("#cpfix").onclick = () => copy(r.fixPrompt);
    }
  };
}

function wirePlain(story, ctx) {
  const { api, esc, $, toast } = ctx;
  const ta = $("#plain");
  const key = `bookvid.plain.${story.slug}`;
  try { if (!ta.value && localStorage.getItem(key)) ta.value = localStorage.getItem(key); } catch {}
  let t;
  ta.oninput = () => {
    clearTimeout(t);
    $("#plainsaved").textContent = "đang gõ…";
    t = setTimeout(() => { try { localStorage.setItem(key, ta.value); } catch {} $("#plainsaved").textContent = "✓ nháp đã lưu trên trình duyệt"; }, 600);
  };
  ta.onkeydown = (e) => {
    if (e.key === "Tab") { e.preventDefault(); const p = ta.selectionStart; ta.setRangeText("    ", p, ta.selectionEnd, "end"); }
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") $("#plainimport").click();
  };
  let ex = null;
  const getEx = async () => (ex ||= await api("/api/plain-example"));
  $("#plainai").onclick = async () => {
    const topic = prompt("Đề tài truyện (bỏ trống để AI tự chọn):", "");
    if (topic === null) return;
    const minutes = Number(prompt("Truyện chính dài bao nhiêu phút?", "15")) || 15;
    const r = await api(`/api/plain-ai-prompt?topic=${encodeURIComponent(topic)}&minutes=${minutes}`);
    copy(r.prompt, "✔ Đã copy prompt — dán vào AI, rồi dán kịch bản nó trả về vào ô bên dưới");
  };
  $("#plainex").onclick = async () => {
    const r = await getEx();
    if (ta.value.trim() && !confirm("Thay nội dung đang viết bằng bản mẫu?")) return;
    ta.value = r.example;
    ta.oninput();
  };
  let lib = null;
  const drawLib = () => {
    if (!lib) return;
    const kind = $("#libkind").value, q = $("#libq").value.trim().toLowerCase();
    const all = Object.entries(lib[kind]);
    const fold = (x) => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").toLowerCase();
    const fq = fold(q), vi = lib.vi || {};
    const hits = all.filter(([k, d]) => !q || k.includes(q) || String(d).toLowerCase().includes(q) || (vi[k] || []).some((n) => fold(n).includes(fq))).slice(0, 400);
    $("#libn").textContent = `${hits.length}${hits.length === 400 ? "+" : ""} / ${all.length}`;
    $("#libgrid").innerHTML = hits.map(([k, d]) => `<button class="btn small ghost" data-k="${esc(k)}" title="${esc(d)}" style="font:12px ui-monospace,Menlo,monospace">${esc(k)}${vi[k] ? ` <span class="muted" style="font-family:inherit">· ${esc(vi[k][0])}</span>` : ""}</button>`).join("");
    for (const b of $("#libgrid").querySelectorAll("button"))
      b.onclick = () => {
        const k = kind === "props" && vi[b.dataset.k] ? vi[b.dataset.k][0] : b.dataset.k, p = ta.selectionStart;
        const before = ta.value.slice(0, p), lineStart = before.lastIndexOf("\n") + 1, line = before.slice(lineStart);
        let ins;
        if (kind === "items") ins = `cầm ${k}`;
        else if (/^-\s*đạo cụ:/i.test(line)) ins = `${line.trim().endsWith(":") ? " " : ", "}${k}`;
        else ins = `${p > 0 && before[p - 1] !== "\n" ? "\n" : ""}- đạo cụ: ${k}`;
        ta.setRangeText(ins, p, ta.selectionEnd, "end");
        ta.focus();
        ta.oninput();
      };
  };
  $("#plainlib").ontoggle = async () => {
    if ($("#plainlib").open && !lib) { lib = await api("/api/plain-vocab"); drawLib(); }
  };
  $("#libq").oninput = drawLib;
  $("#libkind").onchange = drawLib;
  $("#plainhelp").onclick = async () => {
    const g = $("#plainguide");
    g.textContent = (await getEx()).guide;
    g.hidden = !g.hidden;
  };
  const auto = $("#plainauto");
  try { auto.checked = localStorage.getItem("bookvid.plain.auto") !== "0"; } catch { auto.checked = true; }
  auto.onchange = () => { try { localStorage.setItem("bookvid.plain.auto", auto.checked ? "1" : "0"); } catch {} };
  $("#plaincheck").onclick = async () => {
    if (!ta.value.trim()) return toast("Chưa viết gì");
    const box = $("#plainmsg");
    box.innerHTML = `<span class="muted">Đang đọc thử…</span>`;
    let r;
    try { r = await api("/api/plain-check", { method: "POST", body: { text: ta.value } }); }
    catch (e) { box.innerHTML = `<div class="error">${esc(e.message)}</div>`; return; }
    if (!r.ok) { box.innerHTML = `<div class="error"><b>Chưa đọc được:</b> ${esc(r.error)}</div>`; return; }
    const SHOT = { wide: "rộng", medium: "vừa", close: "cận", closeup: "cận", extreme: "rất cận" };
    const VI = { aiming: "nhắm", angry: "giận", argue: "cãi nhau với", beg: "van xin", "bow-to": "cúi chào", "call-to": "gọi", carry: "bế/cõng", carrying: "đang khiêng", chase: "đuổi",
      climbing: "trèo", comfort: "an ủi", confused: "bối rối", "covering-mouth": "che miệng", crawling: "bò", crouching: "ngồi xổm", crying: "khóc", "dance-with": "nhảy với", eating: "ăn",
      excited: "phấn khích", falling: "ngã", fighting: "đánh nhau", "flee-from": "chạy khỏi", flying: "bay", follow: "đi theo", give: "đưa", grinning: "cười toe", "hands-on-hips": "chống nạnh",
      "help-up": "đỡ dậy", "hide-from": "trốn", hit: "đánh", hug: "ôm", hugging: "ôm", idle: "đứng yên", kick: "đá", "kneel-before": "quỳ trước", "laugh-at": "cười nhạo", laughing: "cười lớn",
      lead: "dắt", "look-at": "nhìn", nervous: "lo lắng", "open-arms": "dang tay", "pat-head": "xoa đầu", pay: "trả tiền", pet: "vuốt ve", "play-with": "chơi với", "point-at": "chỉ vào",
      pointing: "chỉ tay", "pointing-self": "chỉ mình", praying: "khấn vái", pull: "kéo", push: "đẩy", rescue: "cứu", riding: "cưỡi/lái", scheming: "tính kế", scold: "mắng", "shake-hands": "bắt tay",
      shouting: "hét", shrugging: "nhún vai", sitting: "ngồi", sleepy: "buồn ngủ", smug: "đắc ý", snatch: "giật", standing: "đứng", "steal-from": "lấy trộm", stomping: "dậm chân", swimming: "bơi",
      take: "lấy", talking: "nói", "throw-at": "ném", tiptoeing: "rón rén", toast: "cụng ly", walking: "đi", "wave-to": "vẫy", waving: "vẫy tay", "whisper-to": "thì thầm", worried: "lo âu", yawning: "ngáp" };
    const vi = (w) => w.split(" · ").map((p) => p.replace(/^(→)?([a-z-]+)/, (_, a, k) => (a || "") + (VI[k] || k))).join(" · ");
    const row = (b) => {
      let line = esc(b.line);
      if (b.hit && b.line.includes(b.hit)) line = line.replace(esc(b.hit), `<mark>${esc(b.hit)}</mark>`);
      const cast = b.cast.map((c) => `<span class="pill" title="${esc(c.at)}">${esc(c.who)}: ${esc(vi(c.what))}</span>`).join(" ");
      const props = b.props.length ? `<div class="hint">đạo cụ thêm: ${b.props.map(esc).join(", ")}</div>` : "";
      return `<tr><td class="muted" style="white-space:nowrap">${esc(b.place || "—")}<br>${esc(SHOT[b.shot] || b.shot)}${b.pause ? " · ⏸" : ""}${b.effect && b.effect !== "none" ? " · " + esc(b.effect) : ""}</td>
        <td><b>${esc(b.speaker)}</b> <span class="muted">(${esc(b.emotion)})</span><br>${line}<div style="margin-top:3px;display:flex;flex-wrap:wrap;gap:4px">${cast}</div>${props}</td></tr>`;
    };
    const warn = (r.warnings || []).map((w) => `<li>${esc(w)}</li>`).join("");
    box.innerHTML = `<div class="okbox"><b>${esc(r.title)}</b> — đọc thử, chưa lưu. Nhân vật: ${r.characters.map((c) => esc(c.name)).join(", ")}
      ${warn ? `<details open style="margin-top:6px"><summary>Lưu ý (${r.warnings.length})</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px">${warn}</ul></details>` : ""}
      ${r.sections.map((s) => `<details style="margin-top:8px" open><summary><b>${esc(s.title)}</b> · ${s.beats.length} câu</summary>
        <table style="width:100%;border-collapse:collapse;font-size:12.5px;margin-top:4px">${s.beats.map(row).join("")}</table></details>`).join("")}</div>`;
  };
  $("#plainimport").onclick = async () => {
    if (!ta.value.trim()) return toast("Chưa viết gì");
    const box = $("#plainmsg");
    box.innerHTML = `<span class="muted">Đang đọc…</span>`;
    let r;
    try {
      r = await api(`${M.api}/${story.slug}/plain`, { method: "POST", body: { text: ta.value, auto: auto.checked } });
    } catch (e) {
      box.innerHTML = `<div class="error">${esc(e.message)}</div>`;
      return;
    }
    if (!r.ok) {
      box.innerHTML = `<div class="error"><b>Chưa đọc được:</b> ${esc(r.error)}</div>`;
      return;
    }
    const warn = (r.warnings || []).map((w) => `<li>${esc(w)}</li>`).join("");
    box.innerHTML = `<div class="okbox">✔ ${r.chapters} chương · ${r.beats} câu · ${r.words} từ · short ${r.shortBeats} câu<br>
      Nhân vật: <b>${r.characters.map(esc).join(", ")}</b> · Bối cảnh: <b>${r.places.map(esc).join(", ")}</b>
      ${warn ? `<details open style="margin-top:6px"><summary>Lưu ý (${r.warnings.length})</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px">${warn}</ul></details>` : ""}
      ${r.busy ? `<br>⚠ Chưa làm nháp được: ${esc(r.busy)}` : ""}
      <div class="row" style="margin-top:8px;gap:8px"><a class="btn small" href="${M.itemHash}/${story.slug}/script">Duyệt / sửa chi tiết →</a><a class="btn small primary" href="${M.itemHash}/${story.slug}/make">Sản xuất →</a></div></div>`;
    if (r.job) {
      toast("⚡ Đã nhập — đang làm bản nháp short 3D…", 5000);
      location.hash = `${M.itemHash}/${story.slug}/make`;
    }
  };
}

// ── script editor ──────────────────────────────────────
function tabScript(root, story, ctx) {
  const { api, esc, $, toast, setCleanup, getJob } = ctx;
  if (!story.script) {
    root.innerHTML = `<div class="empty"><div class="big">Chưa có kịch bản</div><p>Nhờ AI viết ở bước 1.</p><a class="btn primary" href="${M.itemHash}/${story.slug}/idea">← Bước 1</a></div>`;
    return;
  }
  const S = structuredClone(story.script);
  S.characters = S.characters || [];
  S.places = S.places || [];
  const V = story.vocab;
  const audio = new Audio();
  let dirty = false;
  let autoT;
  const words = (bs) => bs.reduce((n, b) => n + b.line.trim().split(/\s+/).filter(Boolean).length, 0);
  const longBeats = () => S.chapters.flatMap((c) => c.beats);
  const stats = () => {
    const w = words(longBeats());
    const sw = S.short ? words(S.short.beats) : 0;
    const dlg = longBeats().filter((b) => b.speaker !== NARR).length;
    $("#stats").innerHTML = `<span class="stat"><b>${S.chapters.length}</b> chương</span> · <span class="stat"><b>${longBeats().length}</b> câu</span> ·
      <span class="stat">≈ <b>${(w / story.wpm).toFixed(1)}</b> phút</span> · <span class="stat">thoại <b>${Math.round((100 * dlg) / Math.max(1, longBeats().length))}%</b></span>
      · <span class="stat">short ≈ <b>${Math.round((sw / story.wpm) * 60)}</b>s</span>`;
  };
  const save = async (quiet) => {
    clearTimeout(autoT);
    const r = await api(`${M.api}/${story.slug}/script`, { method: "PUT", body: S });
    if (!r.ok) return ($("#err").innerHTML = `<div class="error" style="margin-bottom:14px">${esc(r.error)}</div>`);
    $("#err").innerHTML = "";
    dirty = false;
    $("#dirty").textContent = "✓ đã lưu";
    // ids are positional: take the server's copy so new beats get their ids
    const fresh = r.script;
    S.chapters.forEach((c, ci) => c.beats.forEach((b, bi) => (b.id = fresh.chapters[ci]?.beats[bi]?.id || b.id)));
    if (S.short && fresh.short) S.short.beats.forEach((b, bi) => (b.id = fresh.short.beats[bi]?.id || b.id));
    if (!quiet) toast("✔ Đã lưu kịch bản");
  };
  const markDirty = () => {
    dirty = true;
    $("#dirty").textContent = "● đang chờ lưu…";
    stats();
    clearTimeout(autoT);
    autoT = setTimeout(() => save(true), 1500);
  };
  setCleanup(() => {
    audio.pause();
    if (dirty) save(true);
  });

  root.innerHTML = `
    <div class="scriptbar"><div id="stats"></div><span class="spacer"></span><span id="dirty" class="dirty"></span>
      <button class="btn primary" id="save">Lưu kịch bản</button></div>
    <div id="err"></div>
    <div class="card" style="margin-bottom:18px">
      <label class="field"><span>Tiêu đề YouTube</span><input type="text" id="vt" value="${esc(S.title)}"></label>
      <label class="field"><span>Nguồn <span class="hint">· tên truyện — tác giả (hiện trên ảnh bìa và mô tả)</span></span><input type="text" id="src" value="${esc(S.source || "")}"></label>
      <label class="field" style="margin:0"><span>Mô tả + hashtag</span><textarea id="desc" rows="2">${esc(S.description)}</textarea>
        <input type="text" id="tags" style="margin-top:8px" value="${esc((S.hashtags || []).map((h) => "#" + h).join(" "))}"></label>
    </div>
    <div class="card" style="margin-bottom:18px">
      <h2>Nhân vật & giọng</h2>
      <p class="hint" style="margin-top:-6px">Người kể = linh vật áo con kiến, giọng ${story.voices[NARR]?.clone ? "<b>của bạn (clone)</b>" : `<b>${esc(story.voices[NARR]?.preset || "")}</b>`} (đổi ở Cài đặt).
        Nhân vật: tên tiếng Việt (dùng y nguyên trong lời thoại) + ngoại hình tiếng Anh CỐ ĐỊNH. Giọng để “tự chọn” thì máy chọn theo giới tính + tuổi.</p>
      <div id="chars"></div><button class="btn small" id="addchar" style="margin-top:6px">+ Nhân vật</button>
    </div>
    <div class="card" style="margin-bottom:18px">
      <h2>Bối cảnh</h2>
      <p class="hint" style="margin-top:-6px">Mỗi bối cảnh vẽ một lần rồi dùng lại cho mọi cảnh toàn cảnh / trung cảnh. Mô tả tiếng Anh, KHÔNG có người.</p>
      <div id="places"></div><button class="btn small" id="addplace" style="margin-top:6px">+ Bối cảnh</button>
    </div>
    <div class="storynav" id="jump"></div>
    <div id="body"></div>`;
  stats();
  $("#save").onclick = () => save(false);
  $("#vt").oninput = (e) => ((S.title = e.target.value), markDirty());
  $("#src").oninput = (e) => ((S.source = e.target.value), markDirty());
  $("#desc").oninput = (e) => ((S.description = e.target.value), markDirty());
  $("#tags").oninput = (e) => ((S.hashtags = e.target.value.split(/\s+/).map((h) => h.replace(/^#/, "")).filter(Boolean)), markDirty());

  // characters
  const presetOpts = (cur) => `<option value="">tự chọn</option>` + V.presets.map((p) => `<option ${p === cur ? "selected" : ""}>${esc(p)}</option>`).join("");
  const renderChars = () => {
    $("#chars").innerHTML =
      `<div class="chartable hint" style="font-size:12px"><span>Tên</span><span>Giới</span><span>Tuổi</span><span>Giọng</span><span>Cao độ</span><span>Ngoại hình (tiếng Anh)</span><span></span></div>` +
      (story.portraits && story.portraits.narrator
        ? `<div class="kitrow"><img src="${story.portraits.narrator}" alt=""><span><b>Người dẫn</b> · nhân vật vector của kênh</span></div>`
        : "") +
      S.characters
        .map((c, ci) => {
          const auto = story.voices[c.name];
          const pic = c.kit ? (story.portraits || {})[c.name] : null;
          const kitTag = c.kit
            ? `<div class="kitrow">${pic ? `<img src="${pic}" alt="">` : `<span class="hint">đang dựng ảnh… (tải lại trang sau ít giây)</span>`}<span><b>${esc(c.name)}</b> · nhân vật vector${c.crowd ? " · đám đông" : ""}</span></div>`
            : "";
          return kitTag + `<div class="chartable" data-ci="${ci}">
            <input type="text" data-ck="name" value="${esc(c.name)}" style="font-weight:600">
            <select data-ck="gender">${opts(GENDER_VI, c.gender)}</select>
            <select data-ck="age">${opts(AGE_VI, c.age)}</select>
            <select data-ck="voice" title="${auto && !c.voice ? `Đang tự chọn: ${esc(auto.preset)}` : ""}">${presetOpts(c.voice)}</select>
            <input type="number" step="0.01" min="0.8" max="1.3" data-ck="pitch" value="${c.pitch || ""}" placeholder="${auto ? auto.pitch : "auto"}" title="1.0 = giữ nguyên; >1 cao hơn (trẻ con), <1 trầm hơn">
            <textarea data-ck="look" rows="2">${esc(c.look)}</textarea>
            <button class="btn small ghost" data-delchar="${ci}">🗑</button></div>`;
        })
        .join("");
  };
  $("#chars").oninput = (e) => {
    const row = e.target.closest("[data-ci]");
    const k = e.target.dataset.ck;
    if (!row || !k) return;
    const c = S.characters[+row.dataset.ci];
    const old = c.name;
    c[k] = k === "pitch" ? parseFloat(e.target.value) || 0 : e.target.value;
    if (k === "name") renameSpeaker(old, c.name);
    markDirty();
  };
  $("#chars").onchange = $("#chars").oninput;
  $("#chars").onclick = (e) => {
    const del = e.target.closest("[data-delchar]");
    if (!del) return;
    S.characters.splice(+del.dataset.delchar, 1);
    renderChars();
    renderBody();
    markDirty();
  };
  $("#addchar").onclick = () => (S.characters.push({ name: "", look: "", gender: "female", age: "adult", voice: "", pitch: 0 }), renderChars());
  const renameSpeaker = (from, to) => {
    if (!from || from === to) return;
    for (const b of allBeats()) {
      if (b.speaker === from) b.speaker = to;
      for (const c of b.cast || []) if (c.who === from) c.who = to;
    }
  };

  // places
  const placeImg = (pid) => {
    for (const b of longBeats()) if (b.place === pid && story.media[b.id]?.bg) return story.media[b.id].bg;
    return null;
  };
  const renderPlaces = () => {
    $("#places").innerHTML = S.places
      .map((p, pi) => {
        const img = placeImg(p.id);
        return `<div class="placerow" data-pi="${pi}"><div class="pthumb">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : ""}</div>
          <input type="text" data-pk="id" value="${esc(p.id)}" style="font-family:ui-monospace,Menlo,monospace">
          <textarea data-pk="look" rows="2">${esc(p.look)}</textarea>
          <button class="btn small ghost" data-delplace="${pi}">🗑</button></div>`;
      })
      .join("");
  };
  $("#places").oninput = (e) => {
    const row = e.target.closest("[data-pi]");
    const k = e.target.dataset.pk;
    if (!row || !k) return;
    const p = S.places[+row.dataset.pi];
    const old = p.id;
    p[k] = e.target.value;
    if (k === "id") for (const b of allBeats()) if (b.place === old) b.place = p.id;
    markDirty();
  };
  $("#places").onclick = (e) => {
    const del = e.target.closest("[data-delplace]");
    if (!del) return;
    S.places.splice(+del.dataset.delplace, 1);
    renderPlaces();
    markDirty();
  };
  $("#addplace").onclick = () => (S.places.push({ id: "", look: "" }), renderPlaces());

  // beats
  const allBeats = () => [...longBeats(), ...(S.short ? S.short.beats : [])];
  const speakers = () => [NARR, ...S.characters.map((c) => c.name).filter(Boolean)];
  const whoLabel = (w) => (w === NARR ? "Người kể" : w);
  const thumb = (b) => {
    const m = story.media[b.id] || {};
    const bg = m.bg ? `<img class="bg" src="${esc(m.bg)}" alt="" loading="lazy">` : "";
    const xs = { "far-left": 14, left: 30, center: 50, right: 70, "far-right": 86 };
    const sps = (m.sprites || [])
      .map((src, i) => {
        if (!src) return "";
        const at = b.shot === "insert" ? "center" : (b.cast[i] || {}).at || "center";
        const h = b.shot === "insert" ? 70 : b.shot === "closeup" ? 62 : b.shot === "wide" ? 36 : 50; // same staging as the video: people stay small
        return `<img class="sp" src="${esc(src)}" style="left:${xs[at]}%;height:${h}%" alt="" loading="lazy">`;
      })
      .join("");
    return `<div class="thumb" style="background:${MOOD_COLOR[b.mood] || "#ccc"}">${bg}${sps}<span class="shot">${SHOT_VI[b.shot] || b.shot}</span>${!bg && !sps ? "chưa vẽ" : ""}</div>`;
  };
  const castEditor = (b) =>
    b.shot === "insert"
      ? `<div class="line2"><input type="text" class="grow" data-k="object" value="${esc(b.object || "")}" placeholder="Đồ vật (tiếng Anh): a small golden fish in a clay bowl"></div>`
      : `<div>${(b.cast || [])
          .map(
            (c, ci) => `<div class="scast" data-ci="${ci}">
            <select data-ck="who">${speakers().map((w) => `<option value="${esc(w)}" ${w === c.who ? "selected" : ""}>${esc(whoLabel(w))}</option>`).join("")}</select>
            <input type="text" list="sposes" data-ck="pose" value="${esc(c.pose)}" title="Biểu cảm / tư thế">
            <span class="hint">→</span>
            <input type="text" list="sposes" data-ck="pose_after" value="${esc(c.pose_after || "")}" placeholder="đổi lúc khoảnh khắc">
            ${b.shot === "closeup" ? "" : `<select data-ck="at">${opts(SLOT_VI, c.at)}</select><select data-ck="action">${opts(ACTION_VI, c.action)}</select>`}
            <button class="btn small ghost" data-act="delcast">✕</button></div>`,
          )
          .join("")}
        ${(b.cast || []).length < (b.shot === "closeup" ? 1 : 3) ? `<button class="btn small" data-act="addcast" style="margin-top:5px">+ Nhân vật trên hình</button>` : ""}</div>`;
  const beatCard = (b, loc) => {
    const m = story.media[b.id] || {};
    const placeOpts = `<option value="">— nền cảm xúc —</option>` + S.places.map((p) => `<option value="${esc(p.id)}" ${p.id === b.place ? "selected" : ""}>${esc(p.id)}</option>`).join("");
    const isGhost = M === MODES.stories && story.kind === "ghost";
    const sfxSel = isGhost
      ? `<select data-k="sfx" title="Hiệu ứng âm thanh ma mị (riêng truyện ma)">${opts({ "": "Âm thanh: tự động", none: "Không âm thanh", ...(V.sfx || {}) }, b.sfx || "")}</select>`
      : "";
    return `<div class="card sbeat ${b.speaker === NARR ? "narr" : "dlg"}" data-loc="${loc}">
      <div>${thumb(b)}
        <div class="tools">
          ${m.audio ? `<button class="btn small" data-act="play" data-src="${esc(m.audio)}">▶</button>` : `<span class="chip warn" title="Chưa đọc (hoặc lời đã sửa)">chưa đọc</span>`}
          ${b.id && (m.bg || (m.sprites || []).some(Boolean)) ? `<button class="btn small" data-act="redraw" data-id="${esc(b.id)}" title="Vẽ lại hình của câu này (seed khác)">↻</button>` : ""}
          <span class="hint" style="font-family:ui-monospace,Menlo,monospace">${esc(b.id || "mới")}</span>
        </div>
      </div>
      <div>
        <div class="line2" style="margin-top:0">
          <select data-k="speaker" class="who">${speakers().map((w) => `<option value="${esc(w)}" ${w === b.speaker ? "selected" : ""}>${esc(whoLabel(w))}</option>`).join("")}</select>
          <select data-k="emotion">${opts(EMO_VI, b.emotion)}</select>
          <label class="row" style="gap:4px;font-size:12.5px;cursor:pointer" title="Ngừng một nhịp trước câu này (punchline)"><input type="checkbox" data-k="pause" ${b.pause ? "checked" : ""}> ngừng trước</label>
          <span class="spacer"></span>
          <button class="btn small ghost" data-act="up">↑</button><button class="btn small ghost" data-act="down">↓</button>
          <button class="btn small ghost" data-act="ins" title="Chèn câu mới bên dưới">＋</button><button class="btn small ghost" data-act="del">🗑</button>
        </div>
        <textarea class="line" data-k="line" style="margin-top:6px">${esc(b.line)}</textarea>
        <div class="line2">
          <select data-k="shot">${opts(SHOT_VI, b.shot)}</select>
          <select data-k="place">${placeOpts}</select>
          <select data-k="mood">${opts(MOOD_VI, b.mood)}</select>
          <select data-k="camera">${opts(CAMERAS, b.camera)}</select>
          <select data-k="effect">${opts(EFFECTS, b.effect)}</select>
          ${sfxSel}
          <select data-k="transition">${opts(TRANS_VI, b.transition || "auto")}</select>
          <input type="text" class="grow" data-k="hit" value="${esc(b.hit || "")}" placeholder="khoảnh khắc: cụm từ trong câu" title="Lúc đọc tới cụm này: đổi biểu cảm / punch / hiệu ứng">
        </div>
        ${castEditor(b)}
      </div></div>`;
  };
  const locBeat = (loc) => {
    const [a, i] = loc.split(":");
    return a === "s" ? [S.short.beats, +i] : [S.chapters[+a].beats, +i];
  };
  const newBeat = () => ({ id: "", speaker: NARR, line: "", shot: "closeup", place: "", mood: "warm", cast: [{ who: NARR, pose: "talking", at: "center", action: "idle", pose_after: "" }],
    object: "", emotion: "normal", pause: false, camera: "static", effect: "none", hit: "", transition: "auto" });
  const renderBody = () => {
    $("#jump").innerHTML =
      S.chapters.map((c, ci) => `<a class="btn small ghost" href="javascript:void 0" data-jump="ch${ci}">${ci + 1}. ${esc(c.title)}</a>`).join("") +
      (S.short ? `<a class="btn small ghost" href="javascript:void 0" data-jump="short">📱 Short</a>` : "");
    $("#body").innerHTML =
      S.chapters
        .map(
          (c, ci) => `<div class="chapterhead" id="ch${ci}"><span class="hint">Phần ${ci + 1}</span><input type="text" data-chapter="${ci}" value="${esc(c.title)}"></div>
          ${c.beats.map((b, bi) => beatCard(b, `${ci}:${bi}`)).join("")}`,
        )
        .join("") +
      (S.short
        ? `<div class="chapterhead" id="short"><h2 style="margin:0">📱 Video Short (9:16)</h2></div>
           <div class="card" style="margin-bottom:10px"><label class="field"><span>Tiêu đề short</span><input type="text" id="stitle" value="${esc(S.short.title)}"></label>
           <label class="field" style="margin:0"><span>Caption</span><textarea id="sdesc" rows="2">${esc(S.short.description || "")}</textarea></label></div>
           ${S.short.beats.map((b, bi) => beatCard(b, `s:${bi}`)).join("")}`
        : "") +
      `<datalist id="sposes">${Object.entries(POSE_VI).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</datalist>`;
    if (S.short) {
      $("#stitle").oninput = (e) => ((S.short.title = e.target.value), markDirty());
      $("#sdesc").oninput = (e) => ((S.short.description = e.target.value), markDirty());
    }
  };
  $("#jump").onclick = (e) => {
    const a = e.target.closest("[data-jump]");
    if (a) document.getElementById(a.dataset.jump)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const body = $("#body");
  body.oninput = (e) => {
    if (e.target.dataset.chapter !== undefined) {
      S.chapters[+e.target.dataset.chapter].title = e.target.value;
      return markDirty();
    }
    const card = e.target.closest("[data-loc]");
    if (!card) return;
    const [arr, i] = locBeat(card.dataset.loc);
    const b = arr[i];
    const row = e.target.closest("[data-ci]");
    if (row && e.target.dataset.ck) {
      b.cast[+row.dataset.ci][e.target.dataset.ck] = e.target.value;
      return markDirty();
    }
    const k = e.target.dataset.k;
    if (!k) return;
    b[k] = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    if (k === "shot" || k === "speaker") {
      if (k === "shot" && b.shot === "closeup" && b.cast.length > 1) b.cast = b.cast.slice(0, 1);
      if (k === "shot" && b.shot === "closeup" && !b.cast.length) b.cast = [{ who: b.speaker, pose: "talking", at: "center", action: "idle", pose_after: "" }];
      card.outerHTML = beatCard(b, card.dataset.loc);
    }
    markDirty();
  };
  body.onchange = body.oninput;
  body.onclick = async (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const card = btn.closest("[data-loc]");
    const [arr, i] = locBeat(card.dataset.loc);
    const act = btn.dataset.act;
    if (act === "play") {
      audio.src = btn.dataset.src;
      return audio.play();
    }
    if (act === "redraw") {
      const j = getJob();
      if (j && j.state === "running") return toast("Đang bận một việc khác");
      if (dirty) await save(true);
      try {
        await api(`${M.api}/${story.slug}/run`, { method: "POST", body: { step: "images", only: [btn.dataset.id] } });
        toast("↻ Đang vẽ lại — xem tiến độ ở góc trên. Xong thì “Làm video” để cập nhật.", 4000);
      } catch (err) {
        toast(err.message);
      }
      return;
    }
    if (act === "addcast") arr[i].cast.push({ who: arr[i].speaker, pose: "standing", at: "center", action: "idle", pose_after: "" });
    else if (act === "delcast") arr[i].cast.splice(+btn.closest("[data-ci]").dataset.ci, 1);
    else if (act === "del") arr.splice(i, 1);
    else if (act === "ins") arr.splice(i + 1, 0, newBeat());
    else if (act === "up" && i > 0) [arr[i - 1], arr[i]] = [arr[i], arr[i - 1]];
    else if (act === "down" && i < arr.length - 1) [arr[i + 1], arr[i]] = [arr[i], arr[i + 1]];
    else return;
    renderBody();
    markDirty();
  };
  renderChars();
  renderPlaces();
  renderBody();
}

// ── production ─────────────────────────────────────────
async function tabMake(root, story, ctx) {
  const { api, esc, $, toast, getJob, onJob, pollNow, fmtDur } = ctx;
  const key = `${M.job}:${story.slug}`;
  const external = () => {
    const j = getJob();
    if (!story.status.producing || (j && j.state === "running" && j.slug === key)) return null;
    let stage = "", n = 0, total = 0, base = 0, part = 0;
    for (const l of story.runLog) {
      const m = l.match(/── (\w+)/);
      if (m) (stage = m[1]), (n = 0), (total = 0), (base = 0), (part = 0);
      const c = l.match(/\[(\d+)\/(\d+)\]/);
      if (!c) continue;
      // a new series inside the same stage (long voice → short voice) keeps counting on instead of restarting at 1
      if (total && (+c[2] !== part || +c[1] < n - base)) base = total;
      (part = +c[2]), (n = base + +c[1]), (total = base + +c[2]);
    }
    return { state: "running", slug: key, stage, n, total, log: story.runLog, external: true };
  };
  let extTimer = null;
  const pollExternal = () => {
    clearTimeout(extTimer);
    extTimer = setTimeout(async () => {
      if (!document.contains(root)) return;
      const was = story.status.producing;
      Object.assign(story, await api(`${M.api}/${story.slug}`));
      draw();
      if (story.status.producing || was) pollExternal();
    }, 2000);
  };
  const draw = () => {
    const job = external() || getJob();
    const s = story.status;
    const running = job && job.state === "running" && job.slug === key;
    const busyOther = job && job.state === "running" && job.slug !== key;
    const nv = Object.keys(s.videos).length;
    const state = (k) => {
      if (running && job.stage === k) return "run";
      if (k === "voice" || k === "align") return s.lines && s.voiced === s.lines ? "ok" : "";
      if (k === "images") return s.sprites + s.places && s.spritesReady === s.sprites && s.placesReady === s.places ? "ok" : "";
      if (k === "render") return nv && !s.videoStale ? "ok" : "";
      return "";
    };
    const info = (k) => {
      if (running && job.stage === k) return job.total ? `${job.n}/${job.total}` : "đang chạy…";
      if (k === "voice") return `${s.voiced}/${s.lines} câu${s.duration ? ` · ${fmtDur(s.duration)}` : ""}`;
      if (k === "align") return s.voiced ? "tự động" : "—";
      if (k === "images") return `nền ${s.placesReady}/${s.places} · nhân vật ${s.spritesReady}/${s.sprites}`;
      if (k === "render") return nv ? (s.videoStale ? "cần xuất lại" : `${nv} video`) : "chưa xuất";
    };
    root.innerHTML = `
      ${!s.hasScript ? `<div class="error">Chưa có kịch bản — quay lại bước 1.</div>` : ""}
      <div class="row">
        <button class="btn primary big" id="go" ${running || busyOther || !s.hasScript ? "disabled" : ""}>🎬 ${nv ? "Làm lại video (chỉ phần đã sửa)" : "Làm video"}</button>
        ${running && !job.external ? `<button class="btn" id="cancel">Dừng</button>` : ""}
        ${running && job.external ? `<span class="muted">⏳ Đang chạy từ cửa sổ dòng lệnh — tự cập nhật ở đây</span>` : ""}
        ${busyOther ? `<span class="muted">Đang bận việc khác (${esc(job.slug)})…</span>` : ""}
      </div>
      <div class="pipeline four">
        ${STAGES.map(([k, name, desc]) => {
          const st = state(k);
          const pct = running && job.stage === k && job.total ? (100 * job.n) / job.total : st === "ok" ? 100 : 0;
          return `<div class="stage ${st}"><div class="k">${st === "ok" ? "✓ " : ""}${name}</div><div class="v">${desc}</div><div class="v"><b>${esc(info(k))}</b></div>
            <div class="bar ${st === "run" && !job.total ? "indet" : ""}"><i style="width:${pct}%"></i></div></div>`;
        }).join("")}
      </div>
      ${job && job.slug === key && job.state === "failed" ? `<div class="error" style="margin-bottom:14px"><b>Lỗi:</b> ${esc(job.error)}</div>` : ""}
      ${M.api === "/api/stories" && s.hasScript ? draftPanel(story, esc, running || busyOther) : ""}
      <h3>Nhật ký</h3>
      <pre class="log" id="log">${esc(job && job.slug === key ? job.log.join("\n") : story.runLog.length ? story.runLog.join("\n") : "Chưa chạy.")}</pre>
      <p class="hint">Mọi bước có bộ nhớ đệm: chỉ phần đã sửa mới làm lại. Nhân vật và đồ vật được lưu trong thư viện chung (stories/_sprites) — truyện sau dùng lại người kể đã vẽ.</p>`;
    const log = $("#log");
    log.scrollTop = log.scrollHeight;
    $("#go") && ($("#go").onclick = async () => {
      try {
        await api(`${M.api}/${story.slug}/run`, { method: "POST", body: { step: "make" } });
        await pollNow();
      } catch (e) {
        toast(e.message);
      }
    });
    $("#cancel") && ($("#cancel").onclick = () => api("/api/job/cancel", { method: "POST" }));
    for (const b of root.querySelectorAll("[data-draft]"))
      b.onclick = async () => {
        try {
          const only = b.dataset.draft.startsWith("still") ? [String(Math.round(+($("#stillsec")?.value || 2) * 30))] : [];
          await api(`${M.api}/${story.slug}/run`, { method: "POST", body: { step: b.dataset.draft, only } });
          await pollNow();
        } catch (e) {
          toast(e.message);
        }
      };
    for (const id of ["rlook", "rcs", "rcl"])
      $(`#${id}`) && ($(`#${id}`).onchange = async () => {
        const body = { look: $("#rlook").value, camera_short: $("#rcs").value, camera_long: $("#rcl").value };
        await api(`${M.api}/${story.slug}/render`, { method: "PUT", body });
        story.render = body;
        toast("✓ Đã lưu kiểu hình cho truyện này");
      });
  };
  onJob(async (j, finished) => {
    if (finished && j && j.slug === key) Object.assign(story, await api(`${M.api}/${story.slug}`));
    draw();
  });
  draw();
  if (story.status.producing) pollExternal();
}

const LOOK_VI = { "3d": "3D — bối cảnh dựng khối, camera thật", "2.5d": "2.5D — vẽ phẳng có ánh sáng, chiều sâu", "2d": "2D phẳng (kiểu cũ)" };
const CAM_VI = { clip: "Kiểu clip ngắn (cắt cảnh theo câu)", cinema: "Kiểu điện ảnh (máy quay trôi)" };
function draftPanel(story, esc, busy) {
  const r = story.render || { look: "3d", camera_short: "clip", camera_long: "cinema" };
  const sel = (id, map, v) => `<select id="${id}" style="width:auto">${Object.entries(map).map(([k, t]) => `<option value="${k}" ${k === v ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  const d = story.drafts || {}, st = story.stills || {};
  const media = (w, ratio) => d[w] || st[w] ? `<div style="flex:1;min-width:${w === "short" ? 200 : 320}px;max-width:${w === "short" ? 300 : 640}px">
      <div class="hint">${w === "short" ? "Short 9:16" : "Video dài 16:9"}</div>
      ${d[w] ? `<video src="${d[w]}" controls playsinline style="width:100%;aspect-ratio:${ratio};border:2px solid var(--ink);border-radius:10px;background:#000"></video>` : ""}
      ${st[w] ? `<img src="${st[w]}" style="width:100%;margin-top:6px;border:2px solid var(--ink);border-radius:10px">` : ""}</div>` : "";
  return `<div class="card" style="margin:16px 0">
    <div class="row" style="gap:10px;flex-wrap:wrap"><h3 style="margin:0">🎥 Bản nháp nhanh (không giọng, không vẽ AI)</h3></div>
    <p class="hint" style="margin:6px 0 10px">Xem trước dàn cảnh, bối cảnh 3D, ánh sáng và máy quay trong ~1 phút trước khi làm video thật. Thời lượng mỗi câu ước từ số chữ.</p>
    <div class="row" style="gap:10px;flex-wrap:wrap;align-items:end">
      <label class="field" style="margin:0"><span>Kiểu hình</span>${sel("rlook", LOOK_VI, r.look)}</label>
      <label class="field" style="margin:0"><span>Máy quay short</span>${sel("rcs", CAM_VI, r.camera_short)}</label>
      <label class="field" style="margin:0"><span>Máy quay video dài</span>${sel("rcl", CAM_VI, r.camera_long)}</label>
    </div>
    <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:12px">
      <button class="btn primary" data-draft="draft-short" ${busy ? "disabled" : ""}>▶ Nháp short</button>
      <button class="btn" data-draft="draft-long" ${busy ? "disabled" : ""}>▶ Nháp video dài</button>
      <span class="hint">Ảnh tại giây</span><input id="stillsec" type="number" min="0" step="0.5" value="2" style="width:70px">
      <button class="btn small" data-draft="still-short" ${busy ? "disabled" : ""}>📷 Ảnh short</button>
      <button class="btn small" data-draft="still-long" ${busy ? "disabled" : ""}>📷 Ảnh video dài</button>
    </div>
    <div class="row" style="gap:16px;flex-wrap:wrap;margin-top:12px;align-items:start">${media("short", "9/16")}${media("long", "16/9")}</div>
  </div>`;
}

function tabPublish(root, story, ctx) {
  const { api, esc, $, copy } = ctx;
  const v = story.videos;
  if (!v.long && !v.short) {
    root.innerHTML = `<div class="empty"><div class="big">Chưa có video</div><p>Sang bước Sản xuất và bấm “Làm video”.</p><a class="btn primary" href="${M.itemHash}/${story.slug}/make">Sản xuất →</a></div>`;
    return;
  }
  root.innerHTML = `
    ${story.status.videoStale ? `<div class="error" style="margin-bottom:16px">Kịch bản đã sửa sau lần xuất cuối — <a href="${M.itemHash}/${story.slug}/make">làm lại video</a> để cập nhật.</div>` : ""}
    <h2>YouTube (16:9)</h2>
    <div class="storyplayer">
      <div>${v.long ? `<video controls preload="metadata" src="${esc(v.long)}"></video>
        <div class="row" style="margin-top:10px"><a class="btn small" href="${esc(v.long)}" download="${esc(story.slug)}.mp4">⬇ Tải video</a>
        ${story.thumb ? `<a class="btn small" href="${esc(story.thumb)}" download="${esc(story.slug)}-thumbnail.jpg">⬇ Ảnh bìa</a>` : ""}
        <button class="btn small ghost" id="rethumb" title="Vẽ lại ảnh bìa YouTube + TikTok theo mục thumb trong kịch bản (~10 giây)">🖼 Vẽ lại ảnh bìa</button>
        <button class="btn small ghost" id="reveal">📂 Mở thư mục</button></div>` : "<p class='muted'>Chưa có.</p>"}</div>
      <div class="post">${story.thumb ? `<img src="${esc(story.thumb)}" style="width:100%;border:2px solid var(--ink);border-radius:10px;margin-bottom:10px" alt="">` : ""}
        <h3>Tiêu đề + mô tả + chương</h3><textarea readonly id="yt" style="min-height:220px">${esc(story.youtube)}</textarea>
        <button class="btn small" id="cpyt" style="margin-top:8px">Copy</button></div>
    </div>
    <h2 style="margin-top:28px">Short (9:16)</h2>
    <div class="storyplayer" style="grid-template-columns:minmax(0,320px) minmax(0,1fr)">
      <div>${v.short ? `<video controls preload="metadata" src="${esc(v.short)}"></video>
        <div class="row" style="margin-top:10px"><a class="btn small" href="${esc(v.short)}" download="${esc(story.slug)}-short.mp4">⬇ Tải short</a>
        ${story.cover ? `<a class="btn small" href="${esc(story.cover)}" download="${esc(story.slug)}-cover-tiktok.jpg">⬇ Ảnh bìa TikTok</a>` : ""}${story.cover_short ? ` <a class="btn small" href="${esc(story.cover_short)}" download="${esc(story.slug)}-cover-shorts.jpg">⬇ Ảnh bìa YouTube Shorts</a>` : ""}</div>` : "<p class='muted'>Kịch bản chưa có phần short.</p>"}</div>
      <div class="post">${story.cover ? `<img src="${esc(story.cover)}" style="width:160px;border:2px solid var(--ink);border-radius:10px;margin-bottom:10px;float:right;margin-left:12px" alt="Ảnh bìa TikTok 9:16">` : ""}
        <h3>Caption (TikTok / Shorts / Reels)</h3><textarea readonly id="sc">${esc(story.shortCaption)}</textarea>
        <button class="btn small" id="cpsc" style="margin-top:8px">Copy</button></div>
    </div>`;
  $("#cpyt") && ($("#cpyt").onclick = () => copy($("#yt").value));
  $("#cpsc").onclick = () => copy($("#sc").value);
  $("#reveal") && ($("#reveal").onclick = () => api(`${M.api}/${story.slug}/reveal`, { method: "POST" }));
  $("#rethumb") && ($("#rethumb").onclick = async () => {
    const r = await api(`${M.api}/${story.slug}/run`, { method: "POST", body: { step: "thumb" } });
    if (r && !r.error) ctx.toast ? ctx.toast("Đang vẽ lại ảnh bìa… (~10 giây, tải lại trang để xem)", 4000) : null;
  });
}

/** A foreign-market track page (#/us, #/jp, #/kr) and its stories (#/us-story/<slug>/<tab>). */
export async function viewTrack(app, ctx, tk) {
  M = MODES[tk]; KINDS = M.kinds;
  return viewStories(app, ctx);
}
export async function viewTrackItem(app, ctx, tk, slug, tab = "idea") {
  M = MODES[tk]; KINDS = M.kinds;
  return viewStory(app, ctx, slug, tab);
}

export async function viewReads(app, ctx) {
  M = MODES.reads; KINDS = M.kinds;
  return viewStories(app, ctx);
}
export async function viewRead(app, ctx, slug, tab = "idea") {
  M = MODES.reads; KINDS = M.kinds;
  return viewStory(app, ctx, slug, tab);
}

export async function viewFacts(app, ctx) {
  M = MODES.facts; KINDS = M.kinds;
  return viewStories(app, ctx);
}
export async function viewFact(app, ctx, slug, tab = "idea") {
  M = MODES.facts; KINDS = M.kinds;
  return viewStory(app, ctx, slug, tab);
}
