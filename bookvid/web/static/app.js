// bookvid web UI — vanilla ES module, no build step.
import { viewClips, viewClip } from "./clips.js?v=usb3"; // short clips (separate pipeline)
import { viewStories, viewStory, viewFacts, viewFact, viewReads, viewRead, viewTrack, viewTrackItem } from "./stories.js?v=d12b"; // folk tales, facts & books (separate pipelines)
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const app = $("#app");

const CAMERAS = { "zoom-in": "Zoom vào", "zoom-out": "Zoom ra", "pan-left": "Lia trái", "pan-right": "Lia phải", static: "Đứng yên" };
const SLOTS = { "top-left": "Trên trái", "top-right": "Trên phải", "center-left": "Giữa trái", "center-right": "Giữa phải", "bottom-left": "Dưới trái", "bottom-right": "Dưới phải", center: "Chính giữa" };
const STAGES = [
  ["voice", "Đọc lời", "Giọng AI đọc từng câu"],
  ["align", "Căn phụ đề", "Thời điểm từng chữ"],
  ["images", "Vẽ tranh", "Stickman cho từng câu"],
  ["render", "Xuất video", "TikTok + YouTube"],
];

// ── api ────────────────────────────────────────────────
async function api(path, opts = {}) {
  const res = await fetch(path, {
    headers: opts.body && !(opts.body instanceof FormData) ? { "Content-Type": "application/json" } : {},
    ...opts,
    body: opts.body && !(opts.body instanceof FormData) ? JSON.stringify(opts.body) : opts.body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok && res.status !== 422) throw new Error(data.detail || `Lỗi ${res.status}`);
  return data;
}

function toast(msg, ms = 2600) {
  const t = $("#toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => (t.hidden = true), ms);
}

async function copy(text, msg = "Đã copy vào clipboard") {
  try {
    await navigator.clipboard.writeText(text);
    toast(msg);
  } catch {
    toast("Không copy được — hãy bôi đen và Cmd+C");
  }
}

const fmtDur = (s) => (s ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : "—");

// ── job polling (global) ───────────────────────────────
let job = null;
const jobListeners = new Set();
async function pollJob() {
  try {
    const j = await api("/api/job");
    const changed = JSON.stringify(j) !== JSON.stringify(job);
    const finished = job && job.state === "running" && j && j.state !== "running";
    job = j;
    if (changed) {
      renderJobPill();
      jobListeners.forEach((fn) => fn(job, finished));
    }
    if (finished) toast(j.state === "done" ? `✔ Xong: ${j.label}` : `✖ ${j.label}: ${j.error || j.state}`, 5000);
  } catch {}
  setTimeout(pollJob, job && job.state === "running" ? 1000 : 2500);
}

function jobProgressText(j) {
  const stage = STAGES.find((s) => s[0] === j.stage);
  const name = stage ? stage[1] : j.label;
  return j.total ? `${name} ${j.n}/${j.total}` : `${name}…`;
}

function renderJobPill() {
  const p = $("#jobpill");
  if (!job || (job.state !== "running" && Date.now() / 1000 - (job.ended || 0) > 20)) return (p.hidden = true);
  p.hidden = false;
  p.className = `jobpill ${job.state === "running" ? "" : job.state === "done" ? "done" : "failed"}`;
  p.innerHTML =
    job.state === "running"
      ? `<span class="spinner"></span> ${esc(job.slug || "")} · ${esc(jobProgressText(job))}`
      : job.state === "done"
        ? `✔ ${esc(job.label)} xong`
        : `✖ ${esc(job.label)}: ${esc(job.error || job.state)}`;
  p.onclick = () =>
    job.slug && (location.hash = job.slug.startsWith("clip:") ? `#/clip/${job.slug.slice(5)}/make` : job.slug.startsWith("story:") ? `#/story/${job.slug.slice(6)}/make` : job.slug.startsWith("fact:") ? `#/fact/${job.slug.slice(5)}/make` : job.slug.startsWith("read:") ? `#/read/${job.slug.slice(5)}/make` : /^(us|jp|kr):/.test(job.slug) ? `#/${job.slug.slice(0, 2)}-story/${job.slug.slice(3)}/make` : `#/book/${job.slug}/make`);
}

// ── router ─────────────────────────────────────────────
let cleanup = () => {};
async function route() {
  cleanup();
  cleanup = () => {};
  const [, view, slug, tab] = location.hash.replace(/^#\/?/, "#/").split("/");
  const track = /^(us|jp|kr)(-story)?$/.test(view || "") ? view.slice(0, 2) : "";
  const nav = track || (view === "settings" ? "settings" : view === "clips" || view === "clip" ? "clips" : view === "stories" || view === "story" ? "stories" : view === "facts" || view === "fact" ? "facts" : "reads");
  $$(".topbar nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === nav));
  try {
    if (view === "settings") await viewSettings();
    else if (view === "clips") await viewClips(app, clipCtx());
    else if (view === "clip" && slug) await viewClip(app, clipCtx(), slug, tab || "idea");
    else if (view === "stories") await viewStories(app, clipCtx());
    else if (view === "story" && slug) await viewStory(app, clipCtx(), slug, tab || "idea");
    else if (view === "reads") await viewReads(app, clipCtx());
    else if (view === "read" && slug) await viewRead(app, clipCtx(), slug, tab || "idea");
    else if (view === "facts") await viewFacts(app, clipCtx());
    else if (view === "fact" && slug) await viewFact(app, clipCtx(), slug, tab || "idea");
    else if (track && view === track) await viewTrack(app, clipCtx(), track);
    else if (track && slug) await viewTrackItem(app, clipCtx(), track, slug, tab || "idea");
    else if (view === "book" && slug) await viewBook(slug, tab || "notes");
    else if (view === "library") await viewLibrary(); // old whiteboard books: no tab any more, still reachable
    else await viewReads(app, clipCtx());
  } catch (e) {
    app.innerHTML = `<div class="error">${esc(e.message)}</div>`;
  }
}
window.addEventListener("hashchange", route);

/** Helpers handed to clips.js so short clips share the job pill, toast and dialog. */
function clipCtx() {
  return {
    $, $$, esc, api, toast, copy, confirmBox, fmtDur, exportDialog, postedDialog, exportedMap, exportedChip,
    getJob: () => job,
    setCleanup: (fn) => (cleanup = fn),
    onJob: (fn) => (jobListeners.add(fn), (cleanup = () => jobListeners.delete(fn))),
    pollNow: async () => {
      job = await api("/api/job");
      renderJobPill();
      jobListeners.forEach((fn) => fn(job, false));
    },
  };
}

// ── library ────────────────────────────────────────────
function statusChips(s) {
  const c = [];
  c.push(s.notesWords > 30 ? `<span class="chip ok">Ghi chú</span>` : `<span class="chip off">Ghi chú</span>`);
  c.push(s.hasScript ? `<span class="chip ok">Kịch bản · ${s.beats} cảnh</span>` : `<span class="chip off">Kịch bản</span>`);
  if (s.hasScript) {
    c.push(`<span class="chip ${s.drawn === s.beats ? "ok" : s.drawn ? "warn" : "off"}">Tranh ${s.drawn}/${s.beats}</span>`);
    const v = Object.keys(s.videos).length;
    c.push(v ? `<span class="chip ${s.videoStale ? "warn" : "ok"}">${s.videoStale ? "Video cũ" : "Video ✓"}</span>` : `<span class="chip off">Video</span>`);
  }
  return c.join("");
}

async function viewLibrary() {
  const [books, exp] = await Promise.all([api("/api/books"), exportedMap("book")]);
  app.innerHTML = `
    <div class="row libhead"><h1>Thư viện sách</h1><span class="spacer"></span><button class="btn small" id="tousb">💾 Chuyển sang USB</button><button class="btn small" id="topost">✓ Đánh dấu đã đăng</button></div>
    <p class="sub">Mỗi cuốn sách → một video TikTok (9:16) và một video YouTube (16:9).</p>
    <div class="grid">
      <div class="card newbook" id="newbook"><div><div class="plus">+</div>Thêm sách mới</div></div>
      ${books
        .map(
          (b) => `
        <div class="card book ${exp[b.slug] ? "exported" : ""}" data-slug="${esc(b.slug)}">
          <div class="cover">${b.thumb ? `<img src="${esc(b.thumb)}?t=${b.status.videos.tiktok || 0}" alt="">` : `<div class="ph">${esc(b.title.slice(0, 1))}</div>`}</div>
          <div class="meta">
            <div class="title">${esc(b.title)}</div>
            <div class="author">${esc(b.author)}</div>
            <div class="chips">${exp[b.slug] ? exportedChip(exp[b.slug]) : statusChips(b.status)}</div>
          </div>
        </div>`,
        )
        .join("")}
    </div>`;
  $("#newbook").onclick = newBookDialog;
  $("#tousb").onclick = () => exportDialog("book", viewLibrary);
  $("#topost").onclick = () => postedDialog("book", viewLibrary);
  $$(".book").forEach((el) => (el.onclick = () => (location.hash = `#/book/${el.dataset.slug}`)));
}

function newBookDialog() {
  const d = $("#dialog");
  d.innerHTML = `
    <h2>Sách mới</h2>
    <form method="dialog" id="nbf">
      <label class="field"><span>Tên sách</span><input type="text" name="title" required placeholder="VD: Atomic Habits"></label>
      <label class="field"><span>Tác giả</span><input type="text" name="author" placeholder="VD: James Clear"></label>
      <div class="row"><span class="spacer"></span><button class="btn ghost" value="cancel" formnovalidate>Huỷ</button><button class="btn primary" value="ok">Tạo</button></div>
    </form>`;
  d.showModal();
  $("#nbf").onsubmit = async (e) => {
    if (e.submitter?.value !== "ok") return;
    e.preventDefault();
    const f = new FormData(e.target);
    try {
      const r = await api("/api/books", { method: "POST", body: { title: f.get("title"), author: f.get("author") } });
      d.close();
      location.hash = `#/book/${r.slug}/notes`;
    } catch (err) {
      toast(err.message);
    }
  };
}

// ── book page ──────────────────────────────────────────
async function viewBook(slug, tab) {
  const book = await api(`/api/books/${slug}`);
  const s = book.status;
  const tabs = [
    ["notes", "Ghi chú & kịch bản AI", s.hasScript ? "Đã có kịch bản" : s.notesWords ? `${s.notesWords} từ ghi chú` : "Bắt đầu ở đây"],
    ["script", "Duyệt kịch bản", s.hasScript ? `${s.beats} cảnh · ${s.words} từ` : "Chưa có"],
    ["make", "Sản xuất", s.drawn ? `Tranh ${s.drawn}/${s.beats}` : "Giọng · tranh · video"],
    ["publish", "Đăng bài", Object.keys(s.videos).length ? (s.videoStale ? "Có bản mới hơn chưa xuất" : "Sẵn sàng") : "Chưa có video"],
  ];
  const done = { notes: s.hasScript, script: s.hasScript, make: Object.keys(s.videos).length > 0 && !s.videoStale, publish: false };
  app.innerHTML = `
    <div class="bookhead">
      <div>
        <a class="back" href="#/">← Thư viện</a>
        <h1>${esc(book.title)}</h1>
        <div class="hand muted">${esc(book.author)}</div>
      </div>
      <span class="spacer"></span>
      <button class="btn small ghost" id="archive">Lưu trữ sách</button>
    </div>
    <nav class="steps">
      ${tabs.map(([k, t, sub], i) => `<a href="#/book/${slug}/${k}" class="${k === tab ? "active" : ""} ${done[k] ? "done" : ""}"><span class="n">${done[k] ? "✓" : i + 1}</span><span>${t}<small>${esc(sub)}</small></span></a>`).join("")}
    </nav>
    <section id="tab"></section>`;
  $("#archive").onclick = async () => {
    if (!(await confirmBox(`Chuyển "${book.title}" vào lưu trữ? (khôi phục được trong thư mục books/.trash)`))) return;
    await api(`/api/books/${slug}`, { method: "DELETE" });
    location.hash = "#/";
  };
  const root = $("#tab");
  if (tab === "script") return tabScript(root, book);
  if (tab === "make") return tabMake(root, book);
  if (tab === "publish") return tabPublish(root, book);
  return tabNotes(root, book);
}

// ── move finished videos to a USB drive ────────────────
async function exportedMap(kind) {
  try {
    const all = await api("/api/export/candidates");
    return Object.fromEntries(all.filter((c) => c.kind === kind && c.exported).map((c) => [c.slug, c.exported]));
  } catch {
    return {};
  }
}

const exportedChip = (e) => e.action === "posted"
  ? `<span class="chip ok" title="File sản xuất đã được dọn khỏi máy">✓ Đã đăng · ${esc(e.at.slice(0, 10))}</span>`
  : `<span class="chip ok" title="${esc(e.dest)}">💾 Đã chuyển USB · ${esc(e.drive)} · ${esc(e.at.slice(0, 10))}</span>`;
const fmtMB = (b) => (b >= 1024 ** 3 ? `${(b / 1024 ** 3).toFixed(1)} GB` : `${Math.round(b / 1024 ** 2)} MB`);

async function exportDialog(kind, onDone) {
  const d = $("#dialog");
  const label = exportLabel(kind);
  const LAST = "bookvid.usbFolder";
  let folder = null; // chosen folder on the USB drive (absolute path)
  const remember = (p) => {
    try {
      localStorage.setItem(LAST, p);
    } catch {}
  };
  const render = async () => {
    const [drives, cands] = await Promise.all([api("/api/drives"), api("/api/export/candidates")]);
    const ready = cands.filter((c) => c.kind === kind && c.ready);
    const done = cands.filter((c) => c.kind === kind && c.exported).length;
    let last = null;
    try {
      last = localStorage.getItem(LAST);
    } catch {}
    const lastDrive = drives.find((v) => last && (last === v.path || last.startsWith(v.path + "/")));
    d.innerHTML = `
      <h2>Chuyển ${label} sang USB</h2>
      <label class="field"><span>Ổ đích</span>
        <div class="row" style="gap:8px">
          <select id="xdrive" style="flex:1">${drives.length ? drives.map((v) => `<option value="${esc(v.path)}" ${lastDrive === v ? "selected" : ""}>${esc(v.name)} — trống ${fmtMB(v.free)} / ${fmtMB(v.total)}</option>`).join("") : `<option value="">Chưa thấy USB — cắm vào rồi bấm ↻</option>`}</select>
          <button class="btn small" id="xre" title="Tải lại danh sách ổ">↻</button>
        </div></label>
      <div class="field"><span>Thư mục lưu trong USB</span><div id="xfold" class="xfold"></div></div>
      <div class="row" style="margin:6px 0"><b>Đã có video, chưa chuyển (${ready.length})</b><span class="spacer"></span>${ready.length ? `<label class="muted"><input type="checkbox" id="xall"> Chọn tất cả</label>` : ""}</div>
      <div class="xlist">${ready.length ? ready.map((c) => `<label class="xitem"><input type="checkbox" value="${esc(c.slug)}" data-b="${c.bytes}"> <span>${esc(c.title)}</span><span class="spacer"></span><span class="muted">${fmtMB(c.bytes)}</span></label>`).join("") : `<p class="muted">Không có ${label} nào cần chuyển.</p>`}</div>
      ${done ? `<p class="muted">${done} ${label} đã xử lý trước đó.</p>` : ""}
      <p class="hint">Mỗi mục được chép thành thư mục <b>&lt;thư mục đã chọn&gt;/&lt;tên ${label}&gt;</b>, kiểm tra đủ dung lượng từng file, rồi mới <b>xoá video, tranh, âm thanh, cache trong máy</b>. Kịch bản &amp; ghi chú được giữ lại, mục được đánh dấu “Đã chuyển USB”.</p>
      <div class="row"><span class="spacer"></span><button class="btn ghost" id="xcancel">Đóng</button><button class="btn primary" id="xgo" disabled>Chuyển</button></div>`;
    const boxes = $$(".xitem input", d);
    const upd = () => {
      const sel = boxes.filter((b) => b.checked);
      const mb = sel.reduce((a, b) => a + +b.dataset.b, 0);
      $("#xgo").disabled = !sel.length || !folder;
      $("#xgo").textContent = sel.length ? `Chuyển ${sel.length} mục · ${fmtMB(mb)}` : "Chuyển";
    };
    // Folder picker: browse inside the chosen drive, enter/leave folders, create a new one.
    const openFolder = async (path) => {
      const box = $("#xfold");
      if (!path) {
        folder = null;
        box.innerHTML = `<p class="muted">Chưa có USB.</p>`;
        return upd();
      }
      let f;
      try {
        f = await api(`/api/folders?path=${encodeURIComponent(path)}`);
      } catch (err) {
        if (path !== $("#xdrive").value) return openFolder($("#xdrive").value); // remembered folder is gone
        box.innerHTML = `<p class="error">${esc(err.message)}</p>`;
        return upd();
      }
      folder = f.path;
      remember(folder);
      const crumbs = [f.drive, ...(f.rel ? f.rel.split("/") : [])];
      box.innerHTML = `
        <div class="xpath">📁 ${crumbs.map(esc).join(" / ")}</div>
        <div class="xfolders">
          ${f.parent ? `<button class="xf up" data-p="${esc(f.parent)}">⬆ Lên trên</button>` : ""}
          ${f.folders.map((n) => `<button class="xf" data-p="${esc(f.path + "/" + n)}">📁 ${esc(n)}</button>`).join("") || `<span class="muted">(không có thư mục con)</span>`}
        </div>
        <div class="row" style="gap:8px;margin-top:6px">
          <input type="text" id="xnew" placeholder="Tên thư mục mới" style="flex:1">
          <button class="btn small" id="xmk">+ Tạo thư mục</button>
        </div>`;
      $$(".xf", box).forEach((b) => (b.onclick = (e) => (e.preventDefault(), openFolder(b.dataset.p))));
      $("#xmk").onclick = async (e) => {
        e.preventDefault();
        const name = $("#xnew").value.trim();
        if (!name) return toast("Nhập tên thư mục trước");
        try {
          const r = await api("/api/folders", { method: "POST", body: { path: folder, name } });
          openFolder(r.path);
        } catch (err) {
          toast(err.message);
        }
      };
      upd();
    };
    boxes.forEach((b) => (b.onchange = upd));
    if ($("#xall")) $("#xall").onchange = (e) => (boxes.forEach((b) => (b.checked = e.target.checked)), upd());
    $("#xre").onclick = (e) => (e.preventDefault(), render());
    $("#xdrive").onchange = () => openFolder($("#xdrive").value);
    $("#xcancel").onclick = () => d.close();
    openFolder(lastDrive ? last : $("#xdrive").value);
    $("#xgo").onclick = async () => {
      const items = boxes.filter((b) => b.checked).map((b) => ({ kind, slug: b.value }));
      try {
        await api("/api/export", { method: "POST", body: { dest: folder, items } });
      } catch (err) {
        return toast(err.message);
      }
      exportProgress(d, onDone);
    };
    upd();
  };
  d.showModal();
  const st = await api("/api/export/status");
  st.running ? exportProgress(d, onDone) : render();
}

function exportLabel(kind) {
  return ({
    book: "sách", clip: "video ngắn", story: "truyện", read: "sách",
    fact: "fact", "track-us": "video kênh Mỹ", "track-jp": "video kênh Nhật", "track-kr": "video kênh Hàn",
  })[kind] || "video";
}

async function exportProgress(d, onDone) {
  const progress = async () => {
    const st = await api("/api/export/status");
    const posted = st.action === "posted";
    d.innerHTML = `
      <h2>${st.running ? (posted ? "Đang dọn file và đánh dấu đã đăng…" : "Đang chuyển sang USB…") : "Đã xử lý"}</h2>
      <p>${st.done}/${st.total} mục${st.current ? ` · đang xử lý <b>${esc(st.current)}</b>` : ""}</p>
      <pre class="xlog">${esc(st.log.join("\n"))}</pre>
      ${!st.running && st.errors.length ? `<p class="error">${st.errors.length} mục lỗi — xem nhật ký để biết chi tiết.</p>` : ""}
      <div class="row"><span class="spacer"></span><button class="btn ${st.running ? "ghost" : "primary"}" id="xclose" ${st.running ? "disabled" : ""}>${st.running ? "Đang chạy…" : "Xong"}</button></div>`;
    if (st.running) return setTimeout(progress, 800);
    $("#xclose").onclick = () => (d.close(), onDone && onDone());
  };
  await progress();
}

async function postedDialog(kind, onDone) {
  const d = $("#dialog");
  const label = exportLabel(kind);
  const render = async (keep = []) => {
    const cands = await api("/api/export/candidates");
    const ready = cands.filter((c) => c.kind === kind && c.ready);
    const done = cands.filter((c) => c.kind === kind && c.exported).length;
    d.innerHTML = `
      <h2>Đánh dấu ${label} đã đăng</h2>
      <p class="hint">Chọn video đã đăng thật sự. Xác nhận sẽ xoá video, tranh, âm thanh và cache trên máy, giữ kịch bản/ghi chú; không chép sang USB.</p>
      <div class="row" style="margin:6px 0"><b>Video đã xuất, chưa xử lý (${ready.length})</b><span class="spacer"></span>${ready.length ? `<label class="muted"><input type="checkbox" id="pall"> Chọn tất cả</label>` : ""}</div>
      <div class="xlist">${ready.length ? ready.map((c) => `<label class="xitem"><input type="checkbox" value="${esc(c.slug)}" ${keep.includes(c.slug) ? "checked" : ""}> <span>${esc(c.title)}</span><span class="spacer"></span><span class="muted">${fmtMB(c.bytes)}</span></label>`).join("") : `<p class="muted">Không có ${label} nào cần xử lý.</p>`}</div>
      ${done ? `<p class="muted">${done} ${label} đã xử lý trước đó.</p>` : ""}
      <div class="row"><span class="spacer"></span><button class="btn ghost" id="pcancel">Đóng</button><button class="btn primary" id="pnext" disabled>Tiếp tục</button></div>`;
    const boxes = $$(".xitem input", d);
    const upd = () => { $("#pnext").disabled = !boxes.some((b) => b.checked); };
    boxes.forEach((b) => (b.onchange = upd));
    if ($("#pall")) $("#pall").onchange = (e) => (boxes.forEach((b) => (b.checked = e.target.checked)), upd());
    $("#pcancel").onclick = () => d.close();
    $("#pnext").onclick = () => confirmPosted(boxes.filter((b) => b.checked).map((b) => ({
      kind, slug: b.value, title: ready.find((c) => c.slug === b.value)?.title || b.value,
    })));
    upd();
  };
  const confirmPosted = (items) => {
    d.innerHTML = `
      <h2>Xác nhận đã đăng</h2>
      <p><b>${items.length} mục</b> sẽ được đánh dấu đã đăng:</p>
      <div class="xlist">${items.map((it) => `<div class="xitem">${esc(it.title)}</div>`).join("")}</div>
      <p class="hint">File trong out/, cache/, work/ và public/ sẽ bị xoá khỏi máy. Kịch bản và ghi chú được giữ lại. Thao tác này không sao lưu và không thể hoàn tác.</p>
      <label class="field"><span><input type="checkbox" id="pack"> Tôi xác nhận các video trên đã đăng và đồng ý xoá file trên máy.</span></label>
      <div class="row"><span class="spacer"></span><button class="btn ghost" id="pback">Quay lại</button><button class="btn primary" id="pgo" disabled>Xóa file và đánh dấu</button></div>`;
    $("#pack").onchange = (e) => ($("#pgo").disabled = !e.target.checked);
    $("#pback").onclick = () => render(items.map((it) => it.slug));
    $("#pgo").onclick = async () => {
      try {
        await api("/api/export/posted", { method: "POST", body: { items: items.map(({ kind, slug }) => ({ kind, slug })) } });
      } catch (err) {
        return toast(err.message);
      }
      exportProgress(d, onDone);
    };
  };
  d.showModal();
  const st = await api("/api/export/status");
  st.running ? exportProgress(d, onDone) : render();
}

function confirmBox(msg) {
  return new Promise((resolve) => {
    const d = $("#dialog");
    d.innerHTML = `<p>${esc(msg)}</p><div class="row"><span class="spacer"></span><button class="btn ghost" id="cn">Huỷ</button><button class="btn primary" id="cy">Đồng ý</button></div>`;
    d.showModal();
    $("#cn").onclick = () => (d.close(), resolve(false));
    $("#cy").onclick = () => (d.close(), resolve(true));
  });
}

// ── tab 1: notes + any-AI script ───────────────────────
function tabNotes(root, book) {
  root.innerHTML = `
    <div class="two">
      <div class="notes">
        <div class="row" style="margin-bottom:8px"><h2 style="margin:0">Ghi chú đọc sách</h2><span class="spacer"></span><span class="muted" id="saved"></span></div>
        <textarea id="notes" spellcheck="false" placeholder="Ý chính, câu trích, ví dụ, quan điểm của bạn…">${esc(book.notes)}</textarea>
        <p class="hint">Tự đọc / tự search rồi ghi lại. Ghi chú càng cụ thể, AI càng ít bịa.</p>
      </div>
      <div class="card howto">
        <h2>Nhờ AI viết kịch bản (miễn phí)</h2>
        <ol>
          <li><div><b>Tạo prompt</b> từ ghi chú của bạn.<div class="row" style="margin-top:8px"><button class="btn primary" id="mkprompt">Tạo & copy prompt</button></div></div></li>
          <li><div><b>Dán vào AI bất kỳ</b> rồi copy câu trả lời.<div class="row" style="margin-top:8px">
            <a class="btn small" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini ↗</a>
            <a class="btn small" href="https://chatgpt.com" target="_blank" rel="noopener">ChatGPT ↗</a>
            <a class="btn small" href="https://chat.deepseek.com" target="_blank" rel="noopener">DeepSeek ↗</a></div>
            <p class="hint" style="margin:8px 0 0">💡 Chính xác nhất: <b>đính kèm file sách (PDF/EPUB)</b> vào Gemini cùng prompt — AI sẽ lấy nội dung trực tiếp từ sách.</p></div></li>
          <li><div><b>Dán câu trả lời</b> của AI vào đây:
            <textarea id="answer" placeholder="Dán nguyên câu trả lời (có cả \`\`\`json … \`\`\` cũng được)"></textarea>
            <label class="row" style="margin-top:10px;gap:8px;font-weight:600;cursor:pointer">
              <input type="checkbox" id="auto" style="width:18px;height:18px;accent-color:var(--red)">
              ⚡ Tự động: nhập xong làm video luôn <span class="hint">(bỏ qua bước duyệt)</span></label>
            <div class="row" style="margin-top:8px"><button class="btn dark" id="import">Nhập kịch bản</button></div>
            <div id="importmsg" style="margin-top:10px"></div></div></li>
        </ol>
      </div>
    </div>`;
  const ta = $("#notes");
  let t;
  ta.oninput = () => {
    $("#saved").textContent = "đang gõ…";
    clearTimeout(t);
    t = setTimeout(async () => {
      await api(`/api/books/${book.slug}/notes`, { method: "PUT", body: { text: ta.value } });
      $("#saved").textContent = "✓ đã lưu";
    }, 700);
  };
  cleanup = () => {
    if ($("#saved")?.textContent === "đang gõ…") api(`/api/books/${book.slug}/notes`, { method: "PUT", body: { text: ta.value } });
  };
  $("#mkprompt").onclick = async () => {
    await api(`/api/books/${book.slug}/notes`, { method: "PUT", body: { text: ta.value } });
    if (ta.value.trim().split(/\s+/).length < 60) toast("Ghi chú còn ngắn — AI sẽ dễ bịa. Vẫn tạo prompt.", 3500);
    const r = await api(`/api/books/${book.slug}/prompt`, { method: "POST" });
    copy(r.prompt, "✔ Đã copy prompt — giờ dán vào Gemini/ChatGPT");
  };
  const autoBox = $("#auto");
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  autoBox.checked = store.get("bookvid.auto") === "1";
  const syncBtn = () => ($("#import").textContent = autoBox.checked ? "⚡ Nhập & làm video luôn" : "Nhập kịch bản");
  autoBox.onchange = () => (store.set("bookvid.auto", autoBox.checked ? "1" : "0"), syncBtn());
  syncBtn();
  $("#import").onclick = async () => {
    const text = $("#answer").value;
    if (!text.trim()) return toast("Chưa dán câu trả lời");
    const auto = autoBox.checked;
    const r = await api(`/api/books/${book.slug}/import`, { method: "POST", body: { text, auto } });
    const box = $("#importmsg");
    const fixes = r.ok && r.fixes && r.fixes.length
      ? `<details style="margin-top:6px"><summary>Đã tự sửa ${r.fixes.length} nhãn chữ (cụm từ kích hoạt không khớp lời đọc)</summary><ul style="margin:6px 0 0;padding-left:18px;font-size:12.5px">${r.fixes.map((f) => `<li>${esc(f)}</li>`).join("")}</ul></details>`
      : "";
    if (r.ok && auto && r.job) {
      toast(`⚡ Đã nhập ${r.beats} cảnh${r.fixes && r.fixes.length ? ` (tự sửa ${r.fixes.length} nhãn)` : ""} — đang tự làm video…`, 4500);
      location.hash = `#/book/${book.slug}/make`;
    } else if (r.ok) {
      box.innerHTML = `<div class="okbox">✔ Đã nhập ${r.beats} cảnh, ${r.words} từ. <a href="#/book/${book.slug}/script">Duyệt kịch bản →</a>${fixes}
        ${r.busy ? `<br>⚠ Chưa tự làm video được: ${esc(r.busy)}. Bấm “Làm video” ở bước Sản xuất khi máy rảnh.` : ""}</div>`;
    } else {
      box.innerHTML = `<div class="error"><b>AI trả lời chưa đúng định dạng:</b><br>${esc(r.error)}<div class="row" style="margin-top:8px"><button class="btn small" id="cpfix">Copy prompt sửa lỗi</button><span class="hint">→ dán lại cho AI, rồi nhập câu trả lời mới</span></div></div>`;
      $("#cpfix").onclick = () => copy(r.fixPrompt);
    }
  };
}

// ── tab 2: script editor ───────────────────────────────
function tabScript(root, book) {
  if (!book.script) {
    root.innerHTML = `<div class="empty"><div class="big">Chưa có kịch bản</div><p>Viết ghi chú rồi nhờ AI viết ở bước 1.</p><a class="btn primary" href="#/book/${book.slug}/notes">← Bước 1</a></div>`;
    return;
  }
  const script = structuredClone(book.script);
  let dirty = false;
  let mode = "cards";
  const audio = new Audio();

  let autoT;
  const markDirty = () => {
    dirty = true;
    $("#dirty").textContent = "● đang chờ lưu…";
    refreshStats();
    clearTimeout(autoT);
    if (mode === "cards") autoT = setTimeout(() => save(true), 1500);
  };
  const words = () => script.sections.flatMap((s) => s.beats).reduce((n, b) => n + b.narration.trim().split(/\s+/).filter(Boolean).length, 0);
  const refreshStats = async () => {
    const st = await (refreshStats.s ??= api("/api/settings"));
    const w = words();
    const beats = script.sections.reduce((n, s) => n + s.beats.length, 0);
    $("#stats").innerHTML = `<span class="stat"><b>${script.sections.length}</b> chương</span> · <span class="stat"><b>${beats}</b> cảnh</span> · <span class="stat"><b>${w}</b> từ</span> · <span class="stat">≈ <b>${(w / st.words_per_minute).toFixed(1)}</b> phút</span>`;
  };

  root.innerHTML = `
    <div class="scriptbar">
      <div id="stats"></div><span class="spacer"></span>
      <span id="dirty" class="dirty"></span>
      <button class="btn small ghost" id="mode">Sửa dạng văn bản</button>
      <button class="btn primary" id="save">Lưu kịch bản</button>
    </div>
    <div id="voicebar"></div>
    <div id="err"></div>
    <div class="card" style="margin-bottom:22px">
      <label class="field"><span>Tiêu đề video</span><input type="text" id="vt" value="${esc(script.video_title)}"></label>
      <label class="field" style="margin:0"><span>Mô tả bài đăng <span class="hint">· hashtag cách nhau bằng dấu cách</span></span>
        <textarea id="desc" rows="2">${esc(script.description)}</textarea>
        <input type="text" id="tags" style="margin-top:8px" value="${esc((script.hashtags || []).map((h) => "#" + h.replace(/^#/, "")).join(" "))}"></label>
    </div>
    <div class="card" style="margin-bottom:22px">
      <h2>Nhân vật trong tranh</h2>
      <p class="hint" style="margin-top:-6px">Mỗi nhân vật có MỘT ngoại hình cố định (tiếng Anh), tự gắn vào mọi tranh có nhắc đúng <b>tên</b> nhân vật trong mô tả tranh → nhân vật giống hệt nhau ở mọi khung hình. Sửa ngoại hình → chỉ các tranh có nhân vật đó được vẽ lại. Người kể chuyện (“the narrator”) đã cố định, không cần khai báo.</p>
      <div id="cast"></div>
      <button class="btn small" id="addchar" style="margin-top:8px">+ Thêm nhân vật</button>
    </div>
    <div id="body"></div>`;
  $("#vt").oninput = (e) => ((script.video_title = e.target.value), markDirty());
  $("#desc").oninput = (e) => ((script.description = e.target.value), markDirty());
  $("#tags").oninput = (e) => ((script.hashtags = e.target.value.split(/\s+/).map((h) => h.replace(/^#/, "")).filter(Boolean)), markDirty());

  script.characters = script.characters || [];
  const renderCast = () => {
    $("#cast").innerHTML = script.characters.length
      ? script.characters
          .map(
            (c, ci) => `<div class="row" style="align-items:flex-start;margin-bottom:8px;flex-wrap:nowrap">
              <input type="text" data-ci="${ci}" data-ck="name" value="${esc(c.name)}" placeholder="the little prince" style="max-width:220px;font-weight:600">
              <textarea data-ci="${ci}" data-ck="look" rows="2" placeholder="a small boy with spiky golden hair and a long yellow scarf">${esc(c.look)}</textarea>
              <button class="btn small ghost" data-delchar="${ci}" title="Xoá nhân vật">🗑</button></div>`,
          )
          .join("")
      : `<p class="muted" style="margin:0">Chưa có nhân vật nào (sách kỹ năng/khoa học có thể để trống).</p>`;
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
  $("#addchar").onclick = () => {
    script.characters.push({ name: "", look: "" });
    renderCast();
    $(`#cast [data-ci="${script.characters.length - 1}"][data-ck="name"]`).focus();
  };
  renderCast();
  const body = $("#body");
  const renderCards = () => {
    setTimeout(refreshVoiceUI, 0);
    body.innerHTML = script.sections
      .map(
        (sec, si) => `
      <div class="section">
        <div class="sechead">
          <input class="t" type="text" data-si="${si}" data-k="title" value="${esc(sec.title)}" placeholder="TIÊU ĐỀ CHƯƠNG">
          <input class="s" type="text" data-si="${si}" data-k="subtitle" value="${esc(sec.subtitle)}" placeholder="câu phụ viết tay">
          <button class="btn small ghost" data-act="delsec" data-si="${si}" title="Xoá chương">🗑</button>
        </div>
        ${sec.beats.map((b, bi) => beatCard(sec, si, b, bi)).join("")}
        <button class="btn small" data-act="addbeat" data-si="${si}">+ Thêm cảnh</button>
      </div>`,
      )
      .join("") + `<button class="btn" data-act="addsec">+ Thêm chương</button>`;
  };
  const toolsHtml = (b) => {
    const m = (b.id && book.media[b.id]) || {};
    const voice = m.audio
      ? `<button class="btn small" data-act="play" data-src="${esc(m.audio)}">▶ Nghe</button>`
      : `<span class="chip warn" title="Lời đã sửa — bấm “Đọc lại” ở thanh trên">chưa đọc lại</span>`;
    const redraw = m.image ? `<button class="btn small" data-act="redraw" data-id="${esc(b.id)}" title="Vẽ lại với seed khác">↻ Vẽ lại</button>` : "";
    return voice + redraw;
  };
  const refreshVoiceUI = () => {
    script.sections.forEach((s, si) =>
      s.beats.forEach((b, bi) => {
        const el = body.querySelector(`[data-tools="${si}-${bi}"]`);
        if (el) el.innerHTML = toolsHtml(b);
      }),
    );
    const n = (book.status.unvoiced || []).length;
    const busy = job && job.state === "running";
    const mine = busy && job.slug === book.slug;
    $("#voicebar").innerHTML =
      (mine ? `<div class="error" style="margin-bottom:12px">⏳ Đang làm video cho sách này (${esc(jobProgressText(job))}). Câu bạn sửa bây giờ sẽ được áp dụng ở lần “Làm video” tiếp theo.</div>` : "") +
      (n
        ? `<div class="row okbox" style="margin-bottom:14px;background:var(--amber-soft);border-color:var(--amber)">🔊 <b>${n} câu</b> đã sửa nhưng chưa được đọc lại.<span class="spacer"></span>
           <button class="btn small dark" id="revoice" ${busy ? "disabled title='Đang bận một việc khác'" : ""}>Đọc lại ngay (~${Math.max(15, n * 3)} giây)</button></div>`
        : "");
    const rv = $("#revoice");
    if (rv)
      rv.onclick = async () => {
        try {
          await api(`/api/books/${book.slug}/run`, { method: "POST", body: { step: "voice" } });
          toast("Đang đọc lại các câu đã sửa…");
        } catch (e) {
          toast(e.message);
        }
      };
  };
  const beatCard = (sec, si, b, bi) => {
    const m = book.media[b.id] || {};
    return `
    <div class="card beat">
      <div>
        <div class="thumb">${m.image ? `<img src="${esc(m.image)}" loading="lazy" alt="">` : "chưa vẽ"}</div>
        <div class="tools" data-tools="${si}-${bi}">${toolsHtml(b)}</div>
      </div>
      <div>
        <div class="row" style="margin-bottom:6px"><span class="id">${esc(b.id)}</span><span class="spacer"></span>
          <button class="btn small ghost" data-act="up" data-si="${si}" data-bi="${bi}" title="Lên">↑</button>
          <button class="btn small ghost" data-act="down" data-si="${si}" data-bi="${bi}" title="Xuống">↓</button>
          <button class="btn small ghost" data-act="delbeat" data-si="${si}" data-bi="${bi}" title="Xoá cảnh">🗑</button></div>
        <textarea class="narr" data-si="${si}" data-bi="${bi}" data-k="narration" placeholder="Lời đọc (1–2 câu)">${esc(b.narration)}</textarea>
        <textarea class="prompt" data-si="${si}" data-bi="${bi}" data-k="image_prompt" placeholder="Mô tả tranh (tiếng Anh) — gọi nhân vật bằng đúng tên đã khai báo, VD: the narrator sits at a desk…">${esc(b.image_prompt)}</textarea>
        <div class="line">
          <select data-si="${si}" data-bi="${bi}" data-k="camera">${Object.entries(CAMERAS).map(([k, v]) => `<option value="${k}" ${k === b.camera ? "selected" : ""}>🎥 ${v}</option>`).join("")}</select>
          <div class="labels">${(b.labels || [])
            .map((l, li) => `<span class="label" title="Hiện khi đọc tới: “${esc(l.anchor)}” · ${esc(SLOTS[l.slot] || l.slot)}">🏷 ${esc(l.text)}<button data-act="dellabel" data-si="${si}" data-bi="${bi}" data-li="${li}">✕</button></span>`)
            .join("")}<button class="btn small ghost" data-act="addlabel" data-si="${si}" data-bi="${bi}">+ nhãn chữ</button></div>
        </div>
      </div>
    </div>`;
  };

  body.oninput = (e) => {
    const el = e.target;
    const { si, bi, k } = el.dataset;
    if (k === undefined) return;
    if (bi !== undefined) script.sections[si].beats[bi][k] = el.value;
    else script.sections[si][k] = el.value;
    markDirty();
  };
  body.onchange = body.oninput;
  body.onclick = async (e) => {
    const el = e.target.closest("[data-act]");
    if (!el) return;
    const { act, si, bi, li } = el.dataset;
    const sec = script.sections[si];
    if (act === "play") {
      audio.src = el.dataset.src;
      return audio.play();
    }
    if (act === "redraw") {
      try {
        await api(`/api/books/${book.slug}/run`, { method: "POST", body: { step: "images", only: [el.dataset.id] } });
        toast("Đang vẽ lại… (xem tiến trình ở góc trên)");
      } catch (err) {
        toast(err.message);
      }
      return;
    }
    if (act === "addlabel") return labelDialog(sec.beats[bi], () => (markDirty(), renderCards()));
    if (act === "dellabel") sec.beats[bi].labels.splice(li, 1);
    if (act === "delbeat") {
      if (sec.beats.length === 1) return toast("Mỗi chương cần ít nhất 1 cảnh");
      sec.beats.splice(bi, 1);
    }
    if (act === "up" && bi > 0) [sec.beats[bi - 1], sec.beats[bi]] = [sec.beats[bi], sec.beats[bi - 1]];
    if (act === "down" && bi < sec.beats.length - 1) [sec.beats[+bi + 1], sec.beats[bi]] = [sec.beats[bi], sec.beats[+bi + 1]];
    if (act === "addbeat") sec.beats.push({ id: "", narration: "", image_prompt: "", camera: "zoom-in", labels: [] });
    if (act === "delsec") {
      if (script.sections.length === 1) return toast("Cần ít nhất 1 chương");
      if (!(await confirmBox(`Xoá chương "${sec.title}" và ${sec.beats.length} cảnh?`))) return;
      script.sections.splice(si, 1);
    }
    if (act === "addsec") script.sections.push({ id: "", title: "CHƯƠNG MỚI", subtitle: "", beats: [{ id: "", narration: "", image_prompt: "", camera: "zoom-in", labels: [] }] });
    markDirty();
    renderCards();
  };

  const renderMd = () => {
    body.innerHTML = `<p class="hint">Định dạng: <code>## TIÊU ĐỀ | câu phụ</code> = chương · <code>### camera</code> = cảnh · dòng thường = lời đọc · <code>🎨</code> mô tả tranh · <code>🏷 chữ @ cụm từ @ vị trí</code></p><textarea class="mdedit" id="md" spellcheck="false">${esc(book.scriptMd)}</textarea>`;
    $("#md").oninput = () => ((dirty = true), ($("#dirty").textContent = "● chưa lưu"));
  };

  $("#mode").onclick = async () => {
    if (dirty && !(await confirmBox("Có thay đổi chưa lưu. Lưu trước khi chuyển chế độ?"))) return;
    if (dirty) await save();
    mode = mode === "cards" ? "md" : "cards";
    $("#mode").textContent = mode === "cards" ? "Sửa dạng văn bản" : "Sửa dạng thẻ";
    mode === "cards" ? renderCards() : renderMd();
  };

  let saving = false;
  const ui = (sel) => $(sel) || {}; // page may be gone (autosave on leave)
  async function save(silent = false) {
    if (saving) return (clearTimeout(autoT), (autoT = setTimeout(() => save(true), 800)));
    saving = true;
    try {
      const r =
        mode === "md"
          ? await api(`/api/books/${book.slug}/script-md`, { method: "PUT", body: { text: (ui("#md").value ?? "") } })
          : await api(`/api/books/${book.slug}/script`, {
              method: "PUT",
              // half-typed characters (name or look still empty) wait until complete
              body: { ...script, characters: (script.characters || []).filter((c) => c.name.trim() && c.look.trim()) },
            });
      if (!r.ok) {
        ui("#err").innerHTML = `<div class="error" style="margin-bottom:16px"><b>Chưa lưu được:</b> ${esc(r.error)}</div>`;
        ui("#dirty").textContent = "● chưa lưu (có lỗi)";
        toast("✖ Chưa lưu được kịch bản — xem lỗi ở đầu trang", 4500);
        return false;
      }
      ui("#err").innerHTML = "";
      dirty = false;
      ui("#dirty").textContent = "✓ đã lưu";
      const fresh = await api(`/api/books/${book.slug}`);
      Object.assign(book, fresh);
      if (silent && mode === "cards") {
        // keep the user's caret: only adopt server-assigned ids, then refresh badges in place
        fresh.script.sections.forEach((s, i) => {
          const local = script.sections[i];
          if (!local) return;
          local.id = s.id;
          s.beats.forEach((b, j) => local.beats[j] && (local.beats[j].id = b.id));
        });
        if ($("#voicebar")) refreshVoiceUI();
      } else if ($("#body")) {
        toast("✔ Đã lưu kịch bản");
        Object.assign(script, structuredClone(fresh.script));
        script.characters = script.characters || [];
        if ($("#cast")) renderCast();
        mode === "cards" ? renderCards() : renderMd();
      }
      return true;
    } finally {
      saving = false;
    }
  }
  $("#save").onclick = () => save(false);
  const onKey = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "s") {
      e.preventDefault();
      save();
    }
  };
  const onLeave = (e) => {
    if (dirty) e.preventDefault();
  };
  window.addEventListener("keydown", onKey);
  window.addEventListener("beforeunload", onLeave);
  cleanup = () => {
    audio.pause();
    window.removeEventListener("keydown", onKey);
    window.removeEventListener("beforeunload", onLeave);
    if (dirty && mode === "cards") save(true);
  };
  // Refresh thumbnails when a redraw finishes.
  const onJob = async (j, finished) => {
    if (finished && j.slug === book.slug) Object.assign(book, await api(`/api/books/${book.slug}`));
    if (mode === "cards") refreshVoiceUI();
    if (finished && j.slug === book.slug && j.step === "images" && !dirty) renderCards();
  };
  jobListeners.add(onJob);
  const prev = cleanup;
  cleanup = () => (prev(), jobListeners.delete(onJob));

  renderCards();
  refreshStats();
}

function labelDialog(beat, done) {
  const d = $("#dialog");
  d.innerHTML = `
    <h2>Thêm nhãn chữ</h2>
    <form method="dialog" id="lf">
      <label class="field"><span>Chữ hiện trên tranh <span class="hint">(≤ 4 từ)</span></span><input type="text" name="text" required></label>
      <label class="field"><span>Hiện ra khi giọng đọc tới cụm từ <span class="hint">(phải có trong lời đọc)</span></span><input type="text" name="anchor" required></label>
      <label class="field"><span>Vị trí</span><select name="slot">${Object.entries(SLOTS).map(([k, v]) => `<option value="${k}">${v}</option>`).join("")}</select></label>
      <p class="hint" style="margin-top:-6px">Lời đọc: “${esc(beat.narration)}”</p>
      <div class="row"><span class="spacer"></span><button class="btn ghost" value="cancel" formnovalidate>Huỷ</button><button class="btn primary" value="ok">Thêm</button></div>
    </form>`;
  d.showModal();
  const f = $("#lf");
  f.text.oninput = () => {
    if (!f.anchor.dataset.touched && beat.narration.toLowerCase().includes(f.text.value.toLowerCase())) f.anchor.value = f.text.value;
  };
  f.anchor.oninput = () => (f.anchor.dataset.touched = "1");
  f.onsubmit = (e) => {
    if (e.submitter?.value !== "ok") return;
    if (!beat.narration.toLowerCase().includes(f.anchor.value.toLowerCase())) {
      e.preventDefault();
      return toast("Cụm từ kích hoạt phải nằm trong lời đọc của cảnh này");
    }
    beat.labels = beat.labels || [];
    beat.labels.push({ text: f.text.value, anchor: f.anchor.value, slot: f.slot.value });
    done();
  };
}

function musicCard(m, library) {
  if (!library.length)
    return `<p class="hint" style="margin:0">Thư viện nhạc đang trống — tải nhạc lên ở <a href="#/settings">Cài đặt → Thư viện nhạc nền</a>.</p>`;
  const radio = (v, label) =>
    `<label class="row" style="gap:8px;cursor:pointer;margin:4px 0"><input type="radio" name="musicmode" value="${v}" ${m.mode === v ? "checked" : ""} style="width:16px;height:16px;accent-color:var(--red)">${label}</label>`;
  const picked = m.mode === "pick" ? m.tracks.filter((id) => library.some((tr) => tr.id === id)) : [];
  const rows = library
    .map((tr) => {
      const pos = picked.indexOf(tr.id);
      return `<label class="row" style="gap:8px;cursor:pointer;margin:3px 0;flex-wrap:nowrap">
        <input type="checkbox" data-pick="${esc(tr.id)}" ${pos >= 0 ? "checked" : ""} style="width:16px;height:16px;accent-color:var(--red)">
        <span class="chip ${pos >= 0 ? "ok" : "off"}" style="min-width:26px;justify-content:center">${pos >= 0 ? pos + 1 : "–"}</span>
        <span>${esc(tr.name)}</span><span class="muted" style="font-size:12px">${fmtDur(tr.duration)}</span></label>`;
    })
    .join("");
  const list =
    m.mode === "pick"
      ? `<div style="margin:6px 0 0 24px">${rows}${picked.length ? "" : `<p class="hint">Tick các bài muốn dùng — số thứ tự = thứ tự phát (đổi bài ở chỗ chuyển chương).</p>`}</div>`
      : "";
  const used = m.used && m.used.length ? `<p class="hint" style="margin:8px 0 0">Lần xuất gần nhất: ${m.used.map(esc).join(" → ")}</p>` : "";
  return `${radio("random", `🎲 Ngẫu nhiên từ thư viện <span class="hint">(mặc định)</span>`)}
    ${m.mode === "random" ? `<div style="margin-left:24px"><button class="btn small" id="reshuffle">Xáo bài khác</button></div>` : ""}
    ${radio("pick", "🎵 Chọn bài")}${list}
    ${radio("none", "🔇 Không dùng nhạc")}${used}`;
}

// ── tab 3: production ──────────────────────────────────
async function tabMake(root, book) {
  const [settings, library] = await Promise.all([api("/api/settings"), api("/api/music")]);
  const draw = () => {
    const s = book.status;
    const running = job && job.state === "running" && job.slug === book.slug;
    const runningOther = job && job.state === "running" && job.slug !== book.slug;
    const stageState = (k) => {
      if (running && (job.stage === k || (job.step === k && job.stage === k))) return "run";
      if (k === "voice") return s.voiced === s.beats && s.beats ? "ok" : "";
      if (k === "align") return s.voiced === s.beats && s.beats ? "ok" : "";
      if (k === "images") return s.drawn === s.beats && s.beats ? "ok" : "";
      if (k === "render") return Object.keys(s.videos).length && !s.videoStale ? "ok" : "";
      return "";
    };
    const stageInfo = (k) => {
      if (running && job.stage === k) return job.total ? `${job.n}/${job.total}` : "đang chạy…";
      if (k === "voice") return `${s.voiced}/${s.beats} câu${s.duration ? ` · ${fmtDur(s.duration)}` : ""}`;
      if (k === "align") return s.voiced ? "tự động" : "—";
      if (k === "images") return `${s.drawn}/${s.beats} tranh`;
      if (k === "render") return Object.keys(s.videos).length ? (s.videoStale ? "cần xuất lại" : "đã xuất") : "chưa xuất";
    };
    root.innerHTML = `
      ${!book.status.hasScript ? `<div class="error">Chưa có kịch bản — quay lại bước 1.</div>` : ""}
      ${!settings.imageModelReady ? `<div class="error" style="margin-bottom:14px">⚠ Model vẽ tranh chưa sẵn sàng: ${esc(settings.imageModelProblem)}</div>` : ""}
      <div class="row">
        <button class="btn primary big" id="go" ${running || runningOther || !s.hasScript ? "disabled" : ""}>🎬 ${Object.keys(s.videos).length ? "Làm lại video (chỉ phần đã sửa)" : "Làm video"}</button>
        ${running ? `<button class="btn" id="cancel">Dừng</button>` : ""}
        ${runningOther ? `<span class="muted">Đang bận làm sách khác (${esc(job.slug)})…</span>` : ""}
        <span class="spacer"></span>
        <span class="muted">Giọng: <b>${esc(settings.voice)}</b> · <a href="#/settings">đổi</a></span>
      </div>
      <div class="pipeline">
        ${STAGES.map(([k, name, desc]) => {
          const st = stageState(k);
          const pct = running && job.stage === k && job.total ? (100 * job.n) / job.total : st === "ok" ? 100 : 0;
          return `<div class="stage ${st}"><div class="k">${st === "ok" ? "✓ " : ""}${name}</div><div class="v">${desc}</div><div class="v"><b>${esc(stageInfo(k))}</b></div>
            <div class="bar ${st === "run" && !job.total ? "indet" : ""}"><i style="width:${pct}%"></i></div></div>`;
        }).join("")}
      </div>
      ${job && job.slug === book.slug && job.state === "failed" ? `<div class="error" style="margin-bottom:14px"><b>Lỗi:</b> ${esc(job.error)}</div>` : ""}
      <div class="two">
        <div>
          <h3>Nhật ký</h3>
          <pre class="log" id="log">${esc(job && job.slug === book.slug ? job.log.join("\n") : "Chưa chạy.")}</pre>
        </div>
        <div class="card">
          <h3>Nhạc nền <span class="hint">(tự nhỏ lại khi có giọng đọc)</span></h3>
          ${musicCard(book.music, library)}
          <hr style="border:0;border-top:2px dashed var(--ink-3);margin:18px 0">
          <h3>Chỉ làm từng bước</h3>
          <div class="row">${[["voice", "Đọc lời"], ["images", "Vẽ tranh"], ["render", "Xuất video"]].map(([k, v]) => `<button class="btn small" data-step="${k}" ${running || runningOther ? "disabled" : ""}>${v}</button>`).join("")}</div>
          <p class="hint">Mọi bước đều có bộ nhớ đệm: chỉ phần bạn đã sửa mới được làm lại.</p>
        </div>
      </div>`;
    const log = $("#log");
    log.scrollTop = log.scrollHeight;
    $("#go") && ($("#go").onclick = () => start("make"));
    $("#cancel") && ($("#cancel").onclick = () => api("/api/job/cancel", { method: "POST" }));
    $$("[data-step]").forEach((b) => (b.onclick = () => start(b.dataset.step)));
    const saveMusic = async (body, msg) => {
      try {
        book.music = await api(`/api/books/${book.slug}/music`, { method: "PUT", body });
        toast(`${msg}${Object.keys(book.status.videos).length ? " — bấm “Xuất video” để áp dụng" : ""}`, 3500);
        draw();
      } catch (err) {
        toast(err.message);
      }
    };
    const modeMsg = { random: "✔ Nhạc ngẫu nhiên", pick: "✔ Chọn bài thủ công", none: "✔ Không dùng nhạc" };
    $$("[name=musicmode]").forEach((r) => (r.onchange = () => saveMusic({ mode: r.value, tracks: book.music.tracks }, modeMsg[r.value])));
    $$("[data-pick]").forEach(
      (c) =>
        (c.onchange = () => {
          const id = c.dataset.pick;
          const tracks = book.music.tracks.filter((x) => x !== id);
          if (c.checked) tracks.push(id); // play order = the order you tick them
          saveMusic({ mode: "pick", tracks }, "✔ Đã cập nhật danh sách bài");
        }),
    );
    if ($("#reshuffle")) $("#reshuffle").onclick = () => saveMusic({ mode: "random", tracks: book.music.tracks, reshuffle: true }, "🎲 Đã xáo lại nhạc");
  };
  const start = async (step) => {
    try {
      await api(`/api/books/${book.slug}/run`, { method: "POST", body: { step } });
      await pollNow();
    } catch (e) {
      toast(e.message);
    }
  };
  const pollNow = async () => {
    job = await api("/api/job");
    renderJobPill();
    draw();
  };
  const onJob = async (j, finished) => {
    if (finished) Object.assign(book, await api(`/api/books/${book.slug}`));
    draw();
  };
  jobListeners.add(onJob);
  cleanup = () => jobListeners.delete(onJob);
  draw();
}

// ── tab 4: publish ─────────────────────────────────────
function tabPublish(root, book) {
  const v = book.status.videos;
  if (!Object.keys(v).length) {
    root.innerHTML = `<div class="empty"><div class="big">Chưa có video</div><p>Sang bước Sản xuất và bấm “Làm video”.</p><a class="btn primary" href="#/book/${book.slug}/make">Sản xuất →</a></div>`;
    return;
  }
  const src = (f) => `/media/${book.slug}/out/${f}?t=${v.tiktok || v.youtube}`;
  root.innerHTML = `
    ${book.status.videoStale ? `<div class="error" style="margin-bottom:16px">Kịch bản đã sửa sau lần xuất cuối — <a href="#/book/${book.slug}/make">xuất lại</a> để cập nhật.</div>` : ""}
    <div class="players">
      <div>
        <h2>TikTok 9:16</h2>
        ${v.tiktok ? `<video controls preload="metadata" poster="${src("tiktok-thumbnail.jpg")}" src="${src("tiktok.mp4")}"></video>` : "<p class='muted'>Chưa xuất</p>"}
        <div class="row" style="margin-top:10px">${v.tiktok ? `<a class="btn small" href="${src("tiktok.mp4")}" download="${esc(book.slug)}-tiktok.mp4">⬇ Video</a><a class="btn small" href="${src("tiktok-thumbnail.jpg")}" download>⬇ Ảnh bìa</a>` : ""}</div>
        <div class="post" style="margin-top:16px"><h3>Caption TikTok</h3><textarea readonly id="ttcap">${esc(book.post.tiktok)}</textarea><button class="btn small" data-copy="ttcap" style="margin-top:8px">Copy</button></div>
      </div>
      <div>
        <h2>YouTube 16:9</h2>
        ${v.youtube ? `<video controls preload="metadata" poster="${src("youtube-thumbnail.jpg")}" src="${src("youtube.mp4")}"></video>` : "<p class='muted'>Chưa xuất</p>"}
        <div class="row" style="margin-top:10px">${v.youtube ? `<a class="btn small" href="${src("youtube.mp4")}" download="${esc(book.slug)}-youtube.mp4">⬇ Video</a><a class="btn small" href="${src("youtube-thumbnail.jpg")}" download>⬇ Ảnh bìa</a>` : ""}
          <button class="btn small ghost" id="reveal">📂 Mở thư mục</button></div>
        <div class="post" style="margin-top:16px"><h3>Tiêu đề & mô tả YouTube <span class="hint">(có mốc chương)</span></h3><textarea readonly id="ytcap">${esc(book.post.youtube)}</textarea><button class="btn small" data-copy="ytcap" style="margin-top:8px">Copy</button></div>
      </div>
    </div>`;
  if (book.shorts && book.shorts.length) {
    const cards = book.shorts
      .map(
        (s, i) => `<div style="width:220px"><video controls preload="metadata" src="${esc(s.url)}" style="width:100%;border:2px solid var(--ink);border-radius:12px;background:#000"></video>
          <div class="row" style="margin-top:6px"><b>#${i + 1}</b><span class="muted" style="font-size:12px">${esc(s.title)} · ${Math.round(s.end - s.start + 2.6)}s</span></div>
          <a class="btn small" href="${esc(s.url)}" download="${esc(book.slug)}-${esc(s.file)}" style="margin-top:6px">⬇ Tải</a></div>`,
      )
      .join("");
    root.insertAdjacentHTML(
      "beforeend",
      `<div style="margin-top:34px"><h2>YouTube Shorts <span class="hint">(${book.shorts.length} clip · cắt từ đoạn mở đầu và các chương)</span></h2>
        <div class="row" style="align-items:flex-start;gap:18px">${cards}</div>
        <div class="post" style="margin-top:16px;max-width:760px"><h3>Tiêu đề & mô tả Shorts</h3><textarea readonly id="shcap">${esc(book.post.shorts || "")}</textarea><button class="btn small" data-copy="shcap" style="margin-top:8px">Copy</button></div></div>`,
    );
  }
  $$("[data-copy]").forEach((b) => (b.onclick = () => copy($("#" + b.dataset.copy).value)));
  $("#reveal").onclick = () => api(`/api/books/${book.slug}/reveal`, { method: "POST" });
}

// ── settings ───────────────────────────────────────────
async function viewSettings() {
  const [s, voices, library] = await Promise.all([api("/api/settings"), api("/api/voices"), api("/api/music")]);
  const audio = new Audio();
  cleanup = () => audio.pause();
  app.innerHTML = `
    <h1>Cài đặt</h1>
    <p class="sub">Giọng đọc mặc định cho Sách, Truyện và Video ngắn (Fact và các kênh nước ngoài dùng giọng riêng), thư viện nhạc nền cho Sách.</p>
    <div class="card" style="margin-bottom:22px">
      <div class="row" style="margin-bottom:12px"><h2 style="margin:0">Giọng đọc</h2><span class="spacer"></span>
        <button class="btn small" id="mkprev">Tạo giọng mẫu còn thiếu</button></div>
      <p class="hint" style="margin-top:-4px">Bấm ▶ để nghe thử, bấm vào thẻ để chọn. Đổi giọng thì lần làm video sau sẽ đọc lại toàn bộ.</p>
      <div class="voices">${voices
        .map(
          (v) => `<div class="card voice ${v.name === s.voice ? "sel" : ""}" data-name="${esc(v.name)}">
          <div><div class="nm">${esc(v.name)}</div><div class="ds">${v.gender} · ${v.region} · ${v.style}</div></div>
          ${v.preview ? `<button class="btn small play" data-src="${v.preview}" title="Nghe thử">▶</button>` : `<span class="hint play">chưa có mẫu</span>`}</div>`,
        )
        .join("")}</div>
    </div>
    <div class="card" style="margin-bottom:22px">
      <div class="row" style="margin-bottom:6px"><h2 style="margin:0">Thư viện nhạc nền</h2><span class="spacer"></span>
        <label class="btn small primary">⬆ Tải nhạc lên (chọn nhiều bài)<input type="file" id="libup" accept="audio/*" multiple hidden></label></div>
      <p class="hint" style="margin-top:0">Mỗi video tự chọn ngẫu nhiên từ thư viện (hoặc bạn chọn bài ở bước Sản xuất), đổi bài ở chỗ chuyển chương. Âm lượng tự cân: nhỏ dưới giọng đọc ở các chương giữa, nhỉnh hơn ở đoạn mở đầu và kết. Nên dùng 5–10 bài không lời, cùng tâm trạng, dài từ 2 phút, không bản quyền.</p>
      <div id="lib">${library.length ? library.map((tr) => `<div class="row" style="flex-wrap:nowrap;margin:6px 0;gap:10px">
          <span style="min-width:0;flex:1;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(tr.name)}</span>
          <span class="muted" style="font-size:12px">${fmtDur(tr.duration)}</span>
          <audio controls preload="none" src="${esc(tr.url)}" style="height:32px;width:260px"></audio>
          <button class="btn small ghost" data-deltrack="${esc(tr.id)}" title="Xoá khỏi thư viện">🗑</button></div>`).join("") : `<p class="muted">Chưa có bài nào.</p>`}</div>
    </div>
    <p class="hint">Độ dài video, tốc độ đọc, phong cách hình của từng loại (Sách, Truyện, Fact, Video ngắn, Mỹ / Nhật / Hàn) nằm trong file cấu hình riêng: reads.toml, stories.toml, facts.toml, clips.toml, markets/&lt;kênh&gt;/stories.toml.</p>`;
  $("#libup").onchange = async (e) => {
    const files = [...e.target.files];
    if (!files.length) return;
    const fd = new FormData();
    files.forEach((f) => fd.append("files", f));
    toast(`Đang xử lý ${files.length} bài (chuẩn hoá âm lượng)…`, 8000);
    try {
      const r = await api("/api/music", { method: "POST", body: fd });
      toast(`✔ Đã thêm ${r.added.length} bài${r.errors.length ? ` · ✖ ${r.errors.length} lỗi: ${r.errors[0]}` : ""}`, 5000);
      route();
    } catch (err) {
      toast(err.message);
    }
  };
  $("#lib").onclick = async (e) => {
    const del = e.target.closest("[data-deltrack]");
    if (!del) return;
    if (!(await confirmBox("Xoá bài này khỏi thư viện? Video đã xuất không bị ảnh hưởng."))) return;
    await api(`/api/music/${del.dataset.deltrack}`, { method: "DELETE" });
    route();
  };
  $(".voices").onclick = async (e) => {
    const play = e.target.closest(".play[data-src]");
    if (play) {
      e.stopPropagation();
      audio.src = play.dataset.src;
      return audio.play();
    }
    const card = e.target.closest(".voice");
    if (!card) return;
    await api("/api/settings", { method: "PUT", body: { voice: card.dataset.name } });
    $$(".voice").forEach((c) => c.classList.toggle("sel", c === card));
    toast(`✔ Giọng mặc định: ${card.dataset.name}`);
  };
  $("#mkprev").onclick = async () => {
    const missing = voices.filter((v) => !v.preview).map((v) => v.name);
    if (!missing.length) return toast("Đã có đủ giọng mẫu");
    try {
      await api("/api/voices/preview", { method: "POST", body: { names: missing } });
      toast(`Đang tạo ${missing.length} giọng mẫu…`);
    } catch (err) {
      toast(err.message);
    }
  };
  const onJob = (j, finished) => finished && j.step === "voice-preview" && route();
  jobListeners.add(onJob);
  const prev = cleanup;
  cleanup = () => (prev(), jobListeners.delete(onJob));
}

route();
pollJob();
