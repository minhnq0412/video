// Checks whether Remotion's Chrome draws 3D on the GPU or falls back to the CPU (SwiftShader).
// Run in studio/:  node scripts/check-gpu.mjs
import { openBrowser } from "@remotion/renderer";

const html = `<canvas id=c></canvas><script>
const g = document.getElementById('c').getContext('webgl2') || document.getElementById('c').getContext('webgl');
const e = g && g.getExtension('WEBGL_debug_renderer_info');
document.title = g ? (e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) : 'NO WEBGL';
</script>`;
console.log("node:", process.arch, process.version, "| máy:", process.platform);
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const page = await browser.newPage({ context: () => null, logLevel: "error", indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {} });
await page.goto({ url: "data:text/html," + encodeURIComponent(html), timeout: 30000 });
await new Promise((r) => setTimeout(r, 500));
const title = String(await page.evaluateHandle(() => document.title));  // a primitive handle prints its value
console.log("WebGL renderer:", title);
console.log(/swiftshader|software|llvmpipe|no webgl/i.test(title)
  ? "=> ĐANG VẼ BẰNG CPU: đây là lý do render chậm"
  : "=> Đang dùng GPU: tốt");
await browser.close({ silent: true });
