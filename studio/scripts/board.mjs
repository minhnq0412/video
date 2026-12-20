// Storyboard stills: one picture per beat (its middle frame), rendered in ONE browser so a whole video takes minutes,
// not one Chrome start per still. Called by `bookvid story board`; the sheet itself (pictures + lines) is laid out in Python.
// node scripts/board.mjs <bundleDir> <compositionId> <props.json> <outDir> <frames.json> [scale]
import fs from "node:fs";
import path from "node:path";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

const [bundle, id, propsPath, outDir, framesPath, scaleArg] = process.argv.slice(2);
const inputProps = JSON.parse(fs.readFileSync(propsPath, "utf8"));
const frames = JSON.parse(fs.readFileSync(framesPath, "utf8"));
const scale = Number(scaleArg ?? 0.4);
fs.mkdirSync(outDir, { recursive: true });
const browser = await openBrowser("chrome", { chromiumOptions: { gl: "angle" } });
const composition = await selectComposition({ serveUrl: bundle, id, inputProps, puppeteerInstance: browser, chromiumOptions: { gl: "angle" }, logLevel: "error" });
let i = 0;
for (const f of frames) {
  const out = path.join(outDir, `f${String(i).padStart(3, "0")}.jpg`);
  await renderStill({ composition, serveUrl: bundle, inputProps, frame: Math.min(f, composition.durationInFrames - 1), output: out, imageFormat: "jpeg",
    jpegQuality: 82, scale, puppeteerInstance: browser, chromiumOptions: { gl: "angle" }, timeoutInMilliseconds: 120000, logLevel: "error", overwrite: true });
  i++;
  process.stdout.write(`\r${i}/${frames.length}`);
}
process.stdout.write("\n");
await browser.close({ silent: true });
