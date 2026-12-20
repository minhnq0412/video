// Short clips (video ngắn) — separate pipeline, same look as the book pages.
// app.js passes its helpers in `ctx` so both share one job pill / toast / dialog.

const KINDS = { "what-if": "Tình huống giả định", story: "Kể chuyện / sự thật" };
const CAMERAS = { "zoom-in": "Zoom vào", "zoom-out": "Zoom ra", "pan-left": "Lia trái", "pan-right": "Lia phải", static: "Đứng yên", punch: "Giật zoom (punch)" };
const EFFECTS = { none: "Không hiệu ứng", shake: "Rung màn hình", flash: "Chớp trắng" };
const STAGES = [
  ["voice", "Đọc lời", "Giọng AI từng câu"],
  ["align", "Căn phụ đề", "Thời điểm từng chữ"],
  ["images", "Vẽ nền", "Khung dọc 9:16"],
  ["sprites", "Vẽ nhân vật", "Mỗi tư thế vẽ 1 lần"],
  ["cutouts", "Tách nền", "Cảnh kiểu cũ"],
  ["render", "Xuất video", "1080×1920"],
];
const POSE_VI = {
  standing: "đứng", happy: "vui", excited: "phấn khích", shocked: "sốc", scared: "sợ", sad: "buồn", angry: "tức giận",
  tired: "mệt", thinking: "suy nghĩ", pointing: "chỉ tay", confused: "bối rối", walking: "đi bộ", running: "chạy",
  sitting: "ngồi", lying: "nằm", "sleeping-standing": "ngủ gật",
};
const SLOT_VI = { "far-left": "Sát trái", left: "Trái", center: "Giữa", right: "Phải", "far-right": "Sát phải" };
const ACTION_VI = {
  idle: "Đứng thở", bounce: "Nhún nhảy", shake: "Run rẩy", "pop-in": "Bật vào", "enter-left": "Chạy vào từ trái",
  "enter-right": "Chạy vào từ phải", "exit-left": "Rời đi sang trái", "exit-right": "Rời đi sang phải",
  jump: "Nhảy bật lên", fall: "Rơi từ trên xuống", spin: "Xoay một vòng",
};
const SIZE_VI = { small: "Nhỏ", medium: "Vừa", large: "To" };
const TRANS_VI = { auto: "Chuyển cảnh: tự động", cut: "Cắt ngay", zoom: "Zoom xuyên", fade: "Mờ dần", whip: "Lia nhanh" };
const SLOT_X = { "far-left": 16, left: 30, center: 50, right: 70, "far-right": 84 };

const CSS = `
.clipgrid .book .cover { aspect-ratio: 9/16; max-height: 300px; }
.cbeat { display: grid; grid-template-columns: 132px minmax(0, 1fr); gap: 16px; padding: 14px; margin-bottom: 12px; }
@media (max-width: 760px) { .cbeat { grid-template-columns: 1fr; } }
.cbeat .thumb { aspect-ratio: 9/16; border: 2px solid var(--ink); border-radius: 10px; background: var(--paper-2); overflow: hidden; display: grid; place-items: center; color: var(--ink-3); font-size: 12px; text-align: center; position: relative; }
.cbeat .thumb img { width: 100%; height: 100%; object-fit: cover; display: block; position: absolute; inset: 0; }
.cbeat .thumb.cut { background: repeating-conic-gradient(#ddd 0 25%, #fff 0 50%) 50% / 16px 16px; }
.cbeat .tools { display: flex; gap: 6px; margin-top: 8px; flex-wrap: wrap; }
.cbeat textarea.narr { font-size: 15.5px; min-height: 52px; }
.cbeat textarea.prompt { font-size: 13px; min-height: 52px; background: var(--paper-2); }
.cbeat .line { display: flex; gap: 10px; align-items: center; margin-top: 8px; flex-wrap: wrap; }
.cbeat .line select { width: auto; padding: 5px 8px; font-size: 13px; }
.cbeat .line input { width: auto; flex: 1; min-width: 160px; padding: 5px 8px; font-size: 13px; }
.cbeat .thumb .spr { position: absolute; bottom: 20%; height: 30%; width: auto; transform: translateX(-50%); object-fit: contain; inset: auto; }
.castrow { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; margin-top: 6px; padding: 6px 8px; border: 1.5px dashed var(--ink-3); border-radius: 8px; }
.castrow select, .castrow input { width: auto; padding: 4px 6px; font-size: 12.5px; }
.castrow input { min-width: 120px; flex: 1; }
.pipeline.five { grid-template-columns: repeat(6, 1fr); }
@media (max-width: 900px) { .pipeline.five { grid-template-columns: 1fr 1fr; } }
.clipplayer { display: grid; grid-template-columns: minmax(0, 360px) minmax(0, 1fr); gap: 26px; align-items: start; }
@media (max-width: 800px) { .clipplayer { grid-template-columns: 1fr; } }
.clipplayer video { width: 100%; border: 2px solid var(--ink); border-radius: 12px; background: #000; display: block; }
`;

function injectCss() {
  if (document.getElementById("clips-css")) return;
  const s = document.createElement("style");
  s.id = "clips-css";
  s.textContent = CSS;
  document.head.appendChild(s);
}

const fmtSec = (s) => (s ? `${Math.round(s)} giây` : "—");

// ── library ────────────────────────────────────────────
export async function viewClips(app, ctx) {
  injectCss();
  const { api, esc, $, $$ } = ctx;
  const [clips, exp] = await Promise.all([api("/api/clips"), ctx.exportedMap("clip")]);
  const chips = (s) => {
    const c = [];
    c.push(s.hasScript ? `<span class="chip ok">${s.beats} cảnh · ~${s.estSeconds}s</span>` : `<span class="chip off">Kịch bản</span>`);
    if (s.hasScript) {
      c.push(`<span class="chip ${s.drawn === s.beats ? "ok" : s.drawn ? "warn" : "off"}">Hình ${s.drawn}/${s.beats}</span>`);
      c.push(s.video ? `<span class="chip ${s.videoStale ? "warn" : "ok"}">${s.videoStale ? "Video cũ" : "Video ✓"}</span>` : `<span class="chip off">Video</span>`);
    }
    return c.join("");
  };
  app.innerHTML = `
    <div class="row libhead"><h1>Video ngắn</h1><span class="spacer"></span><button class="btn small" id="tousb">💾 Chuyển sang USB</button><button class="btn small" id="topost">✓ Đánh dấu đã đăng</button></div>
    <p class="sub">Video dọc 30–90 giây: nhân vật người que trong bối cảnh có màu, phụ đề từng chữ, nhân vật cử động. Tách biệt hoàn toàn với video sách.</p>
    <div class="grid clipgrid">
      <div class="card newbook" id="newclip"><div><div class="plus">+</div>Video ngắn mới</div></div>
      ${clips
        .map(
          (c) => `
        <div class="card book ${exp[c.slug] ? "exported" : ""}" data-slug="${esc(c.slug)}">
          <div class="cover">${c.thumb ? `<img src="${esc(c.thumb)}" alt="">` : `<div class="ph">${esc(c.name.slice(0, 1))}</div>`}</div>
          <div class="meta">
            <div class="title">${esc(c.title || c.name)}</div>
            <div class="author">${esc(KINDS[c.kind] || c.kind)}</div>
            <div class="chips">${exp[c.slug] ? ctx.exportedChip(exp[c.slug]) : chips(c.status)}</div>
          </div>
        </div>`,
        )
        .join("")}
    </div>`;
  $("#newclip").onclick = () => newClipDialog(ctx);
  $("#tousb").onclick = () => ctx.exportDialog("clip", () => viewClips(app, ctx));
  $("#topost").onclick = () => ctx.postedDialog("clip", () => viewClips(app, ctx));
  $$(".clipgrid .book").forEach((el) => (el.onclick = () => (location.hash = `#/clip/${el.dataset.slug}`)));
}

function newClipDialog(ctx) {
  const { $, api, toast } = ctx;
  const d = $("#dialog");
  d.innerHTML = `
    <h2>Video ngắn mới</h2>
    <form method="dialog" id="ncf">
      <label class="field"><span>Tên / ý tưởng</span><input type="text" name="name" required placeholder="VD: Thức trắng 7 ngày"></label>
      <label class="field"><span>Thể loại</span><select name="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
      <div class="row"><span class="spacer"></span><button class="btn ghost" value="cancel" formnovalidate>Huỷ</button><button class="btn primary" value="ok">Tạo</button></div>
    </form>`;
  d.showModal();
  $("#ncf").onsubmit = async (e) => {
    if (e.submitter?.value !== "ok") return;
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const r = await api("/api/clips", { method: "POST", body: { name: f.get("name"), kind: f.get("kind") } });
      d.close();
      location.hash = `#/clip/${r.slug}/idea`;
    } catch (err) {
      toast(err.message);
    }
  };
}

// ── clip page ──────────────────────────────────────────
export async function viewClip(app, ctx, slug, tab) {
  injectCss();
  const { api, esc, $, confirmBox } = ctx;
  const clip = await api(`/api/clips/${slug}`);
  const s = clip.status;
  const tabs = [
    ["idea", "Ý tưởng & kịch bản AI", s.hasScript ? "Đã có kịch bản" : "Bắt đầu ở đây"],
    ["script", "Duyệt kịch bản", s.hasScript ? `${s.beats} cảnh · ~${s.estSeconds}s` : "Chưa có"],
    ["make", "Sản xuất", s.drawn ? `Hình ${s.drawn}/${s.beats}` : "Giọng · hình · video"],
    ["publish", "Đăng bài", s.video ? (s.videoStale ? "Có bản mới chưa xuất" : "Sẵn sàng") : "Chưa có video"],
  ];
  const done = { idea: s.hasScript, script: s.hasScript, make: !!s.video && !s.videoStale, publish: false };
  app.innerHTML = `
    <div class="bookhead">
      <div>
        <a class="back" href="#/clips">← Video ngắn</a>
        <h1>${esc((clip.script && clip.script.title) || clip.name)}</h1>
        <div class="hand muted">${esc(KINDS[clip.kind] || clip.kind)}</div>
      </div>
      <span class="spacer"></span>
      <button class="btn small ghost" id="archive">Lưu trữ</button>
    </div>
    <nav class="steps">
      ${tabs.map(([k, t, sub], i) => `<a href="#/clip/${slug}/${k}" class="${k === tab ? "active" : ""} ${done[k] ? "done" : ""}"><span class="n">${done[k] ? "✓" : i + 1}</span><span>${t}<small>${esc(sub)}</small></span></a>`).join("")}
    </nav>
    <section id="tab"></section>`;
  $("#archive").onclick = async () => {
    if (!(await confirmBox(`Chuyển "${clip.name}" vào lưu trữ? (khôi phục được trong clips/.trash)`))) return;
    await api(`/api/clips/${slug}`, { method: "DELETE" });
    location.hash = "#/clips";
  };
  const root = $("#tab");
  if (tab === "script") return tabScript(root, clip, ctx);
  if (tab === "make") return tabMake(root, clip, ctx);
  if (tab === "publish") return tabPublish(root, clip, ctx);
  return tabIdea(root, clip, ctx);
}

function tabIdea(root, clip, ctx) {
  const { api, esc, $, toast, copy, setCleanup } = ctx;
  root.innerHTML = `
    <div class="two">
      <div class="notes">
        <div class="row" style="margin-bottom:8px"><h2 style="margin:0">Ý tưởng</h2><span class="spacer"></span><span class="muted" id="saved"></span></div>
        <label class="field"><span>Ý tưởng chính <span class="hint">· AI dựng kịch bản từ câu này</span></span>
          <input type="text" id="idea" value="${esc(clip.name)}" placeholder="VD: Điều gì xảy ra nếu bạn thức trắng 7 ngày?" style="font-weight:600;font-size:16px"></label>
        <label class="field" style="max-width:320px"><span>Thể loại</span><select id="kind">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}" ${k === clip.kind ? "selected" : ""}>${v}</option>`).join("")}</select></label>
        <label class="field" style="margin-bottom:6px"><span>Ghi chú thêm <span class="hint">· không bắt buộc: sự thật, số liệu, chi tiết muốn có, cái kết mong muốn…</span></span></label>
        <textarea id="notes" spellcheck="false" style="min-height:36vh" placeholder="VD: Randy Gardner thức 11 ngày năm 1964. Kết bằng một cú twist hài hước.">${esc(clip.notes)}</textarea>
        <p class="hint">Độ dài mục tiêu: ${clip.length.min_seconds}–${clip.length.max_seconds} giây (đổi trong clips.toml).</p>
      </div>
      <div class="card howto">
        <h2>Nhờ AI viết kịch bản (miễn phí)</h2>
        <ol>
          <li><div><b>Tạo prompt</b> từ ý tưởng.<div class="row" style="margin-top:8px"><button class="btn primary" id="mkprompt">Tạo & copy prompt</button></div>
            <details id="pv" hidden style="margin-top:8px"><summary class="hint" style="cursor:pointer">Xem prompt đã copy</summary>
              <textarea id="pvtext" readonly style="min-height:200px;margin-top:6px;font:12px/1.5 ui-monospace,Menlo,monospace"></textarea></details></div></li>
          <li><div><b>Dán vào AI bất kỳ</b> rồi copy câu trả lời.<div class="row" style="margin-top:8px">
            <a class="btn small" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini ↗</a>
            <a class="btn small" href="https://chatgpt.com" target="_blank" rel="noopener">ChatGPT ↗</a>
            <a class="btn small" href="https://chat.deepseek.com" target="_blank" rel="noopener">DeepSeek ↗</a></div></div></li>
          <li><div><b>Dán câu trả lời</b> của AI vào đây:
            <textarea id="answer" placeholder="Dán nguyên câu trả lời (có \`\`\`json … \`\`\` cũng được)"></textarea>
            <label class="row" style="margin-top:10px;gap:8px;font-weight:600;cursor:pointer">
              <input type="checkbox" id="auto" style="width:18px;height:18px;accent-color:var(--red)">
              ⚡ Tự động: nhập xong làm video luôn</label>
            <div class="row" style="margin-top:8px"><button class="btn dark" id="import">Nhập kịch bản</button></div>
            <div id="importmsg" style="margin-top:10px"></div></div></li>
        </ol>
      </div>
    </div>`;
  const ta = $("#notes");
  const saveNotes = () => api(`/api/clips/${clip.slug}/notes`, { method: "PUT", body: { text: ta.value } });
  let t;
  ta.oninput = () => {
    $("#saved").textContent = "đang gõ…";
    clearTimeout(t);
    t = setTimeout(async () => (await saveNotes(), ($("#saved").textContent = "✓ đã lưu")), 700);
  };
  setCleanup(() => {
    if ($("#saved")?.textContent === "đang gõ…") saveNotes();
  });
  $("#kind").onchange = async (e) => {
    await api(`/api/clips/${clip.slug}/kind`, { method: "PUT", body: { kind: e.target.value } });
    clip.kind = e.target.value;
    toast(`✔ Thể loại: ${KINDS[clip.kind]}`);
  };
  const idea = $("#idea");
  const saveIdea = async () => {
    if (!idea.value.trim() || idea.value.trim() === clip.name) return;
    await api(`/api/clips/${clip.slug}/name`, { method: "PUT", body: { text: idea.value } });
    clip.name = idea.value.trim();
    $("#saved").textContent = "✓ đã lưu";
  };
  idea.onchange = saveIdea;
  $("#mkprompt").onclick = async () => {
    if (!idea.value.trim()) return (idea.focus(), toast("Điền ý tưởng chính trước đã"));
    try {
      await Promise.all([saveIdea(), saveNotes()]);
      const r = await api(`/api/clips/${clip.slug}/prompt`, { method: "POST" });
      $("#pv").hidden = false;
      $("#pvtext").value = r.prompt;
      copy(r.prompt, `✔ Đã copy prompt (${r.prompt.length.toLocaleString("vi")} ký tự) — giờ dán vào Gemini/ChatGPT`);
    } catch (e) {
      toast(e.message);
    }
  };
  const autoBox = $("#auto");
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  autoBox.checked = store.get("bookvid.clip.auto") === "1";
  const syncBtn = () => ($("#import").textContent = autoBox.checked ? "⚡ Nhập & làm video luôn" : "Nhập kịch bản");
  autoBox.onchange = () => (store.set("bookvid.clip.auto", autoBox.checked ? "1" : "0"), syncBtn());
  syncBtn();
  $("#import").onclick = async () => {
    const text = $("#answer").value;
    if (!text.trim()) return toast("Chưa dán câu trả lời");
    const r = await api(`/api/clips/${clip.slug}/import`, { method: "POST", body: { text, auto: autoBox.checked } });
    const box = $("#importmsg");
    const fixes = r.ok && r.fixes && r.fixes.length
      ? `<details style="margin-top:6px"><summary>Đã tự sửa ${r.fixes.length} chỗ</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px">${r.fixes.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></details>`
      : "";
    if (r.ok && r.job) {
      toast(`⚡ Đã nhập ${r.beats} cảnh — đang tự làm video…`, 4500);
      location.hash = `#/clip/${clip.slug}/make`;
    } else if (r.ok) {
      box.innerHTML = `<div class="okbox">✔ Đã nhập ${r.beats} cảnh, ${r.words} từ. <a href="#/clip/${clip.slug}/script">Duyệt kịch bản →</a>${fixes}
        ${r.busy ? `<br>⚠ Chưa tự làm video được: ${esc(r.busy)}.` : ""}</div>`;
    } else {
      box.innerHTML = `<div class="error"><b>AI trả lời chưa đúng:</b><br>${esc(r.error)}<div class="row" style="margin-top:8px"><button class="btn small" id="cpfix">Copy prompt sửa lỗi</button><span class="hint">→ dán lại cho AI</span></div></div>`;
      $("#cpfix").onclick = () => copy(r.fixPrompt);
    }
  };
}

function tabScript(root, clip, ctx) {
  const { api, esc, $, toast, setCleanup, getJob } = ctx;
  if (!clip.script) {
    root.innerHTML = `<div class="empty"><div class="big">Chưa có kịch bản</div><p>Viết ý tưởng rồi nhờ AI viết ở bước 1.</p><a class="btn primary" href="#/clip/${clip.slug}/idea">← Bước 1</a></div>`;
    return;
  }
  const script = structuredClone(clip.script);
  script.characters = script.characters || [];
  const audio = new Audio();
  let dirty = false;
  let autoT;
  const words = () => script.beats.reduce((n, b) => n + b.narration.trim().split(/\s+/).filter(Boolean).length, 0);
  const stats = () => {
    const w = words();
    $("#stats").innerHTML = `<span class="stat"><b>${script.beats.length}</b> cảnh</span> · <span class="stat"><b>${w}</b> từ</span> · <span class="stat">≈ <b>${Math.round((w / clip.wpm) * 60)}</b> giây</span> <span class="hint">(mục tiêu ${clip.length.min_seconds}–${clip.length.max_seconds})</span>`;
  };
  const save = async (quiet) => {
    clearTimeout(autoT);
    const r = await api(`/api/clips/${clip.slug}/script`, { method: "PUT", body: script });
    if (!r.ok) {
      $("#err").innerHTML = `<div class="error" style="margin-bottom:14px">${esc(r.error)}</div>`;
      return;
    }
    $("#err").innerHTML = "";
    dirty = false;
    $("#dirty").textContent = "✓ đã lưu";
    clip.status = r.status;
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
    <div class="card" style="margin-bottom:22px">
      <label class="field"><span>Tiêu đề video</span><input type="text" id="vt" value="${esc(script.title)}"></label>
      <label class="field" style="margin:0"><span>Caption <span class="hint">· hashtag cách nhau bằng dấu cách</span></span>
        <textarea id="desc" rows="2">${esc(script.description)}</textarea>
        <input type="text" id="tags" style="margin-top:8px" value="${esc((script.hashtags || []).map((h) => "#" + h.replace(/^#/, "")).join(" "))}"></label>
    </div>
    <div class="card" style="margin-bottom:22px">
      <h2>Nhân vật phụ</h2>
      <p class="hint" style="margin-top:-6px">Nhân vật chính luôn là <b>"the hero"</b> (tạo hình cố định trong clips.toml). Nhân vật phụ: tên tiếng Anh + MỘT ngoại hình cố định, tự gắn vào mọi hình có nhắc đúng tên.</p>
      <div id="cast"></div><button class="btn small" id="addchar" style="margin-top:8px">+ Thêm nhân vật</button>
    </div>
    <div id="body"></div>
    <button class="btn" id="addbeat">+ Thêm cảnh</button>`;
  stats();
  $("#save").onclick = () => save(false);
  $("#vt").oninput = (e) => ((script.title = e.target.value), markDirty());
  $("#desc").oninput = (e) => ((script.description = e.target.value), markDirty());
  $("#tags").oninput = (e) => ((script.hashtags = e.target.value.split(/\s+/).map((h) => h.replace(/^#/, "")).filter(Boolean)), markDirty());

  const renderCast = () => {
    $("#cast").innerHTML = script.characters.length
      ? script.characters
          .map(
            (c, ci) => `<div class="row" style="align-items:flex-start;margin-bottom:8px;flex-wrap:nowrap">
          <input type="text" data-ci="${ci}" data-ck="name" value="${esc(c.name)}" placeholder="the guard" style="max-width:200px;font-weight:600">
          <textarea data-ci="${ci}" data-ck="look" rows="2" placeholder="stick figure in a navy police uniform and cap">${esc(c.look)}</textarea>
          <button class="btn small ghost" data-delchar="${ci}">🗑</button></div>`,
          )
          .join("")
      : `<p class="muted" style="margin:0">Không có nhân vật phụ.</p>`;
  };
  $("#cast").oninput = (e) => {
    const { ci, ck } = e.target.dataset;
    if (ci === undefined) return;
    script.characters[ci][ck] = e.target.value;
    markDirty();
  };
  $("#cast").onclick = (e) => {
    const del = e.target.closest("[data-delchar]");
    if (!del) return;
    script.characters.splice(+del.dataset.delchar, 1);
    renderCast();
    markDirty();
  };
  $("#addchar").onclick = () => (script.characters.push({ name: "", look: "" }), renderCast());
  renderCast();

  const body = $("#body");
  let showCut = false;
  const beatCard = (b, i) => {
    const m = clip.media[b.id] || {};
    const img = showCut && m.cutout ? m.cutout : m.image;
    return `<div class="card cbeat" data-i="${i}">
      <div>
        <div class="thumb ${showCut && m.cutout ? "cut" : ""}">${img ? `<img src="${esc(img)}" alt="" loading="lazy">` : b.cast ? "chưa vẽ nền" : "chưa vẽ"}
          ${(b.cast || []).map((c, ci) => (m.sprites || [])[ci] ? `<img class="spr" src="${esc(m.sprites[ci])}" style="left:${SLOT_X[c.at] || 50}%;${c.flip ? "" : ""}" alt="">` : "").join("")}</div>
        <div class="tools">
          ${m.audio ? `<button class="btn small" data-act="play" data-src="${esc(m.audio)}">▶</button>` : `<span class="chip warn" title="Chưa đọc (hoặc lời đã sửa)">chưa đọc</span>`}
          ${m.image ? `<button class="btn small" data-act="redraw" data-id="${esc(b.id)}" title="Vẽ lại với seed khác">↻</button>` : ""}
          ${m.image && !b.cast ? (m.cutout ? `<span class="chip ok" title="Nhân vật được tách để cử động">🧍</span>` : `<span class="chip off" title="Không tách được nhân vật — chỉ có chuyển động camera">🧍✕</span>`) : ""}
        </div>
      </div>
      <div>
        <div class="row" style="margin-bottom:6px"><span class="hint" style="font-family:ui-monospace,Menlo,monospace">${esc(b.id || "mới")}</span><span class="spacer"></span>
          <button class="btn small ghost" data-act="up" ${i === 0 ? "disabled" : ""}>↑</button>
          <button class="btn small ghost" data-act="down" ${i === script.beats.length - 1 ? "disabled" : ""}>↓</button>
          <button class="btn small ghost" data-act="del">🗑</button></div>
        <textarea class="narr" data-k="narration" placeholder="Lời đọc — một câu ngắn">${esc(b.narration)}</textarea>
        <textarea class="prompt" data-k="scene" placeholder="${b.cast ? "Bối cảnh (tiếng Anh), KHÔNG có người: an office at night…" : "Mô tả hình (tiếng Anh): the hero …"}" style="margin-top:8px">${esc(b.scene)}</textarea>
        ${b.cast ? castEditor(b, i) : `<div class="hint" style="margin-top:6px">Cảnh kiểu cũ (người vẽ chung với nền). <button class="btn small ghost" data-act="tocast">Chuyển sang nền + nhân vật riêng</button></div>`}
        <div class="line">
          <select data-k="camera">${Object.entries(CAMERAS).map(([k, v]) => `<option value="${k}" ${k === b.camera ? "selected" : ""}>${v}</option>`).join("")}</select>
          <select data-k="effect">${Object.entries(EFFECTS).map(([k, v]) => `<option value="${k}" ${k === b.effect ? "selected" : ""}>${v}</option>`).join("")}</select>
          <select data-k="transition">${Object.entries(TRANS_VI).map(([k, v]) => `<option value="${k}" ${k === (b.transition || "auto") ? "selected" : ""}>${v}</option>`).join("")}</select>
          <input type="text" data-k="hit" value="${esc(b.hit)}" placeholder="khoảnh khắc: cụm từ trong lời đọc" title="Lúc đọc tới cụm từ này thì hành động / đổi tư thế / punch / hiệu ứng bật">
        </div>
      </div></div>`;
  };
  const whoOptions = () => ["the hero", ...script.characters.map((c) => c.name).filter(Boolean)];
  const opt = (map, cur) => Object.entries(map).map(([k, v]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${v}</option>`).join("");
  const castEditor = (b, i) =>
    `<div>${b.cast
      .map(
        (c, ci) => `<div class="castrow" data-ci="${ci}">
          <select data-ck="who">${whoOptions().map((w) => `<option ${w === c.who ? "selected" : ""}>${esc(w)}</option>`).join("")}</select>
          <input type="text" list="poses" data-ck="pose" value="${esc(c.pose)}" title="Tư thế (chọn hoặc tự viết tiếng Anh)">
          <span class="hint">→</span>
          <input type="text" list="poses" data-ck="pose_after" value="${esc(c.pose_after || "")}" placeholder="đổi tư thế lúc khoảnh khắc" title="Tư thế sau khoảnh khắc (để trống = giữ nguyên)">
          <select data-ck="at">${opt(SLOT_VI, c.at)}</select>
          <select data-ck="action">${opt(ACTION_VI, c.action)}</select>
          <select data-ck="size">${opt(SIZE_VI, c.size || "medium")}</select>
          <button class="btn small ghost" data-act="delcast" title="Bỏ nhân vật">✕</button></div>`,
      )
      .join("")}
      ${b.cast.length < 3 ? `<button class="btn small" data-act="addcast" style="margin-top:6px">+ Nhân vật</button>` : ""}</div>`;
  const render = () => {
    body.innerHTML =
      `<div class="row" style="margin-bottom:10px"><h2 style="margin:0">Các cảnh</h2><span class="spacer"></span>
        <label class="row" style="gap:6px;font-size:13px;cursor:pointer"><input type="checkbox" id="showcut" ${showCut ? "checked" : ""}> Xem lớp nhân vật đã tách</label></div>` +
      script.beats.map(beatCard).join("") +
      `<datalist id="poses">${Object.entries(POSE_VI).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</datalist>`;
    $("#showcut").onchange = (e) => ((showCut = e.target.checked), render());
  };
  body.oninput = (e) => {
    const card = e.target.closest("[data-i]");
    const row = e.target.closest("[data-ci]");
    if (card && row && e.target.dataset.ck) {
      script.beats[+card.dataset.i].cast[+row.dataset.ci][e.target.dataset.ck] = e.target.value;
      return markDirty();
    }
    const k = e.target.dataset.k;
    if (!card || !k) return;
    script.beats[+card.dataset.i][k] = e.target.value;
    markDirty();
  };
  body.onchange = body.oninput;
  body.onclick = async (e) => {
    const btn = e.target.closest("[data-act]");
    if (!btn) return;
    const card = btn.closest("[data-i]");
    const i = card ? +card.dataset.i : -1;
    const act = btn.dataset.act;
    if (act === "play") {
      audio.src = btn.dataset.src;
      audio.play();
    } else if (act === "redraw") {
      const j = getJob();
      if (j && j.state === "running") return toast("Đang bận một việc khác");
      if (dirty) await save(true);
      try {
        await api(`/api/clips/${clip.slug}/run`, { method: "POST", body: { step: "images", only: [btn.dataset.id] } });
        toast("↻ Đang vẽ lại — xem tiến độ ở góc trên. Xong thì bấm “Làm video” để cập nhật.", 4000);
      } catch (err) {
        toast(err.message);
      }
    } else if (act === "addcast") {
      script.beats[i].cast.push({ who: "the hero", pose: "standing", at: "center", action: "idle", pose_after: "", size: "medium" });
      render();
      markDirty();
    } else if (act === "delcast") {
      script.beats[i].cast.splice(+btn.closest("[data-ci]").dataset.ci, 1);
      render();
      markDirty();
    } else if (act === "tocast") {
      script.beats[i].cast = [{ who: "the hero", pose: "standing", at: "center", action: "idle", pose_after: "", size: "medium" }];
      render();
      markDirty();
    } else if (act === "del") {
      script.beats.splice(i, 1);
      render();
      markDirty();
    } else if (act === "up" || act === "down") {
      const j = act === "up" ? i - 1 : i + 1;
      [script.beats[i], script.beats[j]] = [script.beats[j], script.beats[i]];
      render();
      markDirty();
    }
  };
  $("#addbeat").onclick = () => {
    script.beats.push({ id: "", narration: "", scene: "", camera: "zoom-in", effect: "none", hit: "", transition: "auto",
      cast: [{ who: "the hero", pose: "standing", at: "center", action: "idle", pose_after: "", size: "medium" }] });
    render();
    body.querySelector(`[data-i="${script.beats.length - 1}"] textarea`).focus();
  };
  render();
}

async function tabMake(root, clip, ctx) {
  const { api, esc, $, $$, toast, getJob, onJob, pollNow, fmtDur } = ctx;
  const key = `clip:${clip.slug}`;
  // A run started outside this UI (terminal) — reconstruct a job-like view from work/run.log.
  const external = () => {
    const j = getJob();
    if (!clip.status.producing || (j && j.state === "running" && j.slug === key)) return null;
    let stage = "", n = 0, total = 0;
    for (const l of clip.runLog) {
      const m = l.match(/── (\w+)/);
      if (m) (stage = m[1]), (n = 0), (total = 0);
      const c = l.match(/\[(\d+)\/(\d+)\]/);
      if (c) (n = +c[1]), (total = +c[2]);
    }
    return { state: "running", slug: key, stage, n, total, log: clip.runLog, external: true };
  };
  let extTimer = null;
  const pollExternal = () => {
    clearTimeout(extTimer);
    extTimer = setTimeout(async () => {
      if (!document.contains(root)) return;
      const was = clip.status.producing;
      Object.assign(clip, await api(`/api/clips/${clip.slug}`));
      draw();
      if (clip.status.producing || was) pollExternal();
    }, 2000);
  };
  const draw = () => {
    const job = external() || getJob();
    const s = clip.status;
    const running = job && job.state === "running" && job.slug === key;
    const busyOther = job && job.state === "running" && job.slug !== key;
    const state = (k) => {
      if (running && job.stage === k) return "run";
      if (k === "voice" || k === "align") return s.beats && s.voiced === s.beats ? "ok" : "";
      if (k === "images") return s.beats && s.drawn === s.beats ? "ok" : "";
      if (k === "sprites") return s.sprites && s.spritesReady === s.sprites ? "ok" : "";
      if (k === "cutouts") return s.drawn && s.cut ? "ok" : "";
      if (k === "render") return s.video && !s.videoStale ? "ok" : "";
      return "";
    };
    const info = (k) => {
      if (running && job.stage === k) return job.total ? `${job.n}/${job.total}` : "đang chạy…";
      if (k === "voice") return `${s.voiced}/${s.beats} câu${s.duration ? ` · ${fmtDur(s.duration)}` : ""}`;
      if (k === "align") return s.voiced ? "tự động" : "—";
      if (k === "images") return `${s.drawn}/${s.beats} hình`;
      if (k === "sprites") return s.sprites ? `${s.spritesReady}/${s.sprites} tư thế` : "—";
      if (k === "cutouts") return s.cut ? `${s.cut} hình` : "không cần";
      if (k === "render") return s.video ? (s.videoStale ? "cần xuất lại" : "đã xuất") : "chưa xuất";
    };
    root.innerHTML = `
      ${!s.hasScript ? `<div class="error">Chưa có kịch bản — quay lại bước 1.</div>` : ""}
      <div class="row">
        <button class="btn primary big" id="go" ${running || busyOther || !s.hasScript ? "disabled" : ""}>🎬 ${s.video ? "Làm lại video (chỉ phần đã sửa)" : "Làm video"}</button>
        ${running && !job.external ? `<button class="btn" id="cancel">Dừng</button>` : ""}
        ${running && job.external ? `<span class="muted">⏳ Đang chạy từ cửa sổ dòng lệnh — tự cập nhật ở đây</span>` : ""}
        ${busyOther ? `<span class="muted">Đang bận việc khác (${esc(job.slug)})…</span>` : ""}
      </div>
      <div class="pipeline five">
        ${STAGES.map(([k, name, desc]) => {
          const st = state(k);
          const pct = running && job.stage === k && job.total ? (100 * job.n) / job.total : st === "ok" ? 100 : 0;
          return `<div class="stage ${st}"><div class="k">${st === "ok" ? "✓ " : ""}${name}</div><div class="v">${desc}</div><div class="v"><b>${esc(info(k))}</b></div>
            <div class="bar ${st === "run" && !job.total ? "indet" : ""}"><i style="width:${pct}%"></i></div></div>`;
        }).join("")}
      </div>
      ${job && job.slug === key && job.state === "failed" ? `<div class="error" style="margin-bottom:14px"><b>Lỗi:</b> ${esc(job.error)}</div>` : ""}
      <h3>Nhật ký</h3>
      <pre class="log" id="log">${esc(job && job.slug === key ? job.log.join("\n") : clip.runLog.length ? clip.runLog.join("\n") : "Chưa chạy.")}</pre>
      <p class="hint">Mọi bước đều có bộ nhớ đệm: chỉ phần đã sửa mới làm lại. Nhạc nền lấy từ thư viện nhạc chung (chọn cố định theo clip).</p>`;
    const log = $("#log");
    log.scrollTop = log.scrollHeight;
    $("#go") && ($("#go").onclick = async () => {
      try {
        await api(`/api/clips/${clip.slug}/run`, { method: "POST", body: { step: "make" } });
        await pollNow();
      } catch (e) {
        toast(e.message);
      }
    });
    $("#cancel") && ($("#cancel").onclick = () => api("/api/job/cancel", { method: "POST" }));
  };
  onJob(async (j, finished) => {
    if (finished && j && j.slug === key) Object.assign(clip, await api(`/api/clips/${clip.slug}`));
    draw();
  });
  draw();
  if (clip.status.producing) pollExternal();
}

function tabPublish(root, clip, ctx) {
  const { api, esc, $, copy } = ctx;
  if (!clip.video) {
    root.innerHTML = `<div class="empty"><div class="big">Chưa có video</div><p>Sang bước Sản xuất và bấm “Làm video”.</p><a class="btn primary" href="#/clip/${clip.slug}/make">Sản xuất →</a></div>`;
    return;
  }
  root.innerHTML = `
    ${clip.status.videoStale ? `<div class="error" style="margin-bottom:16px">Kịch bản đã sửa sau lần xuất cuối — <a href="#/clip/${clip.slug}/make">làm lại video</a> để cập nhật.</div>` : ""}
    <div class="clipplayer">
      <div>
        <video controls preload="metadata" src="${esc(clip.video)}"></video>
        <div class="row" style="margin-top:10px"><a class="btn small" href="${esc(clip.video)}" download="${esc(clip.slug)}.mp4">⬇ Tải video</a>
          <button class="btn small ghost" id="reveal">📂 Mở thư mục</button></div>
      </div>
      <div class="post"><h3>Caption (TikTok / Shorts / Reels)</h3><textarea readonly id="cap">${esc(clip.caption)}</textarea>
        <button class="btn small" id="cpcap" style="margin-top:8px">Copy</button></div>
    </div>`;
  $("#cpcap").onclick = () => copy($("#cap").value);
  $("#reveal").onclick = () => api(`/api/clips/${clip.slug}/reveal`, { method: "POST" });
}
