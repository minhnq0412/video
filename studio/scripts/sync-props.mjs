// Writes the set pieces registered in src/puppet/sets/ into src/puppet/vocab.json ("props" descriptions + "prop_roles").
// usage: cd studio && node scripts/sync-props.mjs        (checks too: every vocab prop has geometry and a drawing)
import { build } from "esbuild";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const vocabPath = join(root, "src/puppet/vocab.json");
const dir = mkdtempSync(join(tmpdir(), "props-"));
const out = join(dir, "reg.cjs");
await build({
  stdin: { contents: `export * from "./src/puppet/sets/index"; export { PROP_GEO } from "./src/puppet/Props";`, resolveDir: root, loader: "ts" },
  bundle: true, platform: "node", format: "cjs", outfile: out, jsx: "automatic", logLevel: "error",
});
const reg = createRequire(import.meta.url)(out);
rmSync(dir, { recursive: true, force: true });

const vocab = JSON.parse(readFileSync(vocabPath, "utf8"));
const DEFS = reg.DEFS;
const props = {};
for (const [k, v] of Object.entries(vocab.props)) if (!(k in DEFS)) props[k] = v; // the original pieces keep their order
for (const [k, def] of Object.entries(DEFS)) props[k] = def.d;
const roles = {};
for (const r of Object.keys(reg.ROLE_DOC)) roles[r] = [...(reg.OLD_ROLES[r] ?? [])];
const bad = [];
for (const [k, def] of Object.entries(DEFS)) {
  const rs = (def.r ?? "").split(/\s+/).filter(Boolean);
  for (const r of rs) {
    if (r === "noblock") continue;
    if (!roles[r]) bad.push(`${k}: unknown role ${r}`);
    else roles[r].push(k);
  }
  if (def.g.w >= 420 && !rs.includes("noblock") && !roles.blocking.includes(k)) roles.blocking.push(k);
}
for (const k of Object.keys(props)) if (!reg.PROP_GEO[k]) bad.push(`${k}: no PROP_GEO`);
const { _doc, prop_roles: _old, prop_role_doc: _oldDoc, prop_size: _oldSize, prop_group: _oldGroup, ...rest } = vocab;
// [w, h] in puppet units: the script side lays out vector backdrops with it (bookvid/stories/vectorbg.py)
const size = Object.fromEntries(Object.keys(props).filter((k) => reg.PROP_GEO[k]).map((k) => [k, [Math.round(reg.PROP_GEO[k].w), Math.round(reg.PROP_GEO[k].h)]]));
const next = { _doc, ...rest, props, prop_roles: roles, prop_role_doc: reg.ROLE_DOC, prop_size: size, prop_group: reg.GROUP };
writeFileSync(vocabPath, JSON.stringify(next, null, 1) + "\n");
console.log(`props: ${Object.keys(props).length} (${Object.keys(DEFS).length} in props/)`);
if (bad.length) { console.error(bad.join("\n")); process.exit(1); }
