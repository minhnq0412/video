/** Test sheet for generated pieces: one frame per page, a grid of (kind, seed) cells on a muted ground, with a grey
 *  puppet silhouette for scale. npx remotion still src/index.ts GenSheet out.png --frame=N */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { SceneProp, PROP_GEO } from "../Props";

const PAGES: { kinds: string[]; cols: number; rows: number }[] = [
  { kinds: ["big-tree", "tree", "tree", "big-tree", "big-tree", "tree", "tamarind-tree", "bodhi-tree", "mango-tree", "orange-tree", "apple-tree", "kapok-tree"], cols: 6, rows: 2 },
  { kinds: ["peach-blossom", "apricot-blossom", "cherry-blossom", "flame-tree", "lilac-tree", "maple-tree", "pine-tree", "pine-tree", "vn-pine", "cypress-tree", "willow-tree", "birch-tree"], cols: 6, rows: 2 },
  { kinds: ["wooden-house", "wooden-house", "village-house", "village-house", "village-house", "straw-hut", "straw-hut", "stilt-house", "tube-house", "tube-house", "tube-house", "colonial-house"], cols: 6, rows: 2 },
  { kinds: ["stone-house", "stone-house", "timber-house", "cottage", "white-house", "japanese-house", "brick-building", "log-cabin", "arab-house", "euro-house", "town-house", "colonial-house"], cols: 6, rows: 2 },
  { kinds: ["bush", "bush", "shrub", "flowering-bush", "flowering-bush", "hedge", "fern", "spiky-plant", "tall-grass", "grass-tuft", "wildflowers", "sunflowers"], cols: 6, rows: 2 },
  { kinds: ["flower-bed", "flower-bed", "flower-bed", "rock", "rocks", "boulder", "fence", "fence", "bamboo-fence", "picket-fence", "stone-fence", "wall", "iron-fence", "wooden-fence", "bamboo-fence"], cols: 5, rows: 3 },
  { kinds: ["coconut-tree", "palm-tree", "areca-palm", "banana-tree", "bamboo-clump", "banyan-tree", "dead-tree", "sapling", "coconut-tree", "banana-tree", "bamboo-clump", "longan-tree"], cols: 6, rows: 2 },
];
export const GEN_PAGES = 40;

export const GenSheet: React.FC<{ kinds?: string[]; cols?: number; rows?: number; seed?: number }> = (p) => {
  const f = useCurrentFrame();
  const pg = PAGES[f % PAGES.length]!;
  const kinds = p.kinds ?? pg.kinds, cols = p.cols ?? pg.cols, rows = p.rows ?? pg.rows;
  const cw = 1920 / cols, ch = 1080 / rows;
  return (
    <AbsoluteFill style={{ background: "#D9D2BE" }}>
      <svg width={1920} height={1080}>
        {kinds.slice(0, cols * rows).map((k, i) => {
          const g = PROP_GEO[k] ?? { w: 600, h: 600 };
          const c = i % cols, r = Math.floor(i / cols);
          const sc = Math.min((cw - 20) / Math.max(g.w, 300), (ch - 40) / Math.max(g.h, 560)) * 0.95;
          const v = (p.seed ?? 0) * 1000 + Math.floor(f / PAGES.length) * 97 + i * 13 + 1;
          return (
            <g key={i}>
              <rect x={c * cw + 3} y={r * ch + 3} width={cw - 6} height={ch - 6} fill="#E9E2CF" rx={8} />
              <g transform={`translate(${c * cw + cw / 2} ${r * ch + ch - 34}) scale(${sc})`}>
                <ellipse cx={0} cy={0} rx={g.w * 0.45} ry={18} fill="rgba(40,30,10,0.15)" />
                <g opacity={0.25} transform={`translate(${-g.w / 2 - 60} 0)`}><circle cx={0} cy={-400} r={130} fill="#555" /><path d="M -100 0 L -90 -280 Q 0 -330 90 -280 L 100 0 Z" fill="#555" /></g>
                <SceneProp kind={k} v={v} part="back" /><SceneProp kind={k} v={v} part="front" />
              </g>
              <text x={c * cw + 12} y={r * ch + 26} fontSize={20} fontFamily="Helvetica" fill="#4A4030">{k} #{v}</text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/** whole backdrops composed by bookvid/stories/vectorbg.py (dev-bgsets.json), one per frame, with grey cast silhouettes */
import { VectorBg, VectorFg } from "../../story/VectorBg";
import bgsets from "../../story/dev-bgsets.json";
export const BG_TEST_N = (bgsets as { sets: unknown[] }).sets.length;
export const BgTest: React.FC = () => {
  const f = useCurrentFrame();
  const set = (bgsets as unknown as { sets: import("../../story/VectorBg").BgSet[] }).sets[f % BG_TEST_N]!;
  const look = (bgsets as { looks: string[] }).looks[f % BG_TEST_N];
  const H = 1080, W = 1920, ph = 0.34 * H;
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <VectorBg set={set} W={W} H={H} t={0} />
      <svg width={W} height={H} style={{ position: "absolute", inset: 0 }}>
        {[0.3, 0.5, 0.7].map((x, i) => <g key={i} transform={`translate(${x * W} ${0.9 * H})`} opacity={0.55}>
          <ellipse cx={0} cy={0} rx={ph * 0.25} ry={ph * 0.04} fill="rgba(0,0,0,0.25)" />
          <circle cx={0} cy={-ph * 0.72} r={ph * 0.24} fill="#5A5048" /><path d={`M ${-ph * 0.19} 0 L ${-ph * 0.17} ${-ph * 0.48} Q 0 ${-ph * 0.56} ${ph * 0.17} ${-ph * 0.48} L ${ph * 0.19} 0 Z`} fill="#5A5048" /></g>)}
      </svg>
      <VectorFg set={set} W={W} H={H} t={0} />
      <div style={{ position: "absolute", left: 16, top: 12, color: "#fff", fontSize: 22, fontFamily: "Helvetica", textShadow: "0 0 4px #000" }}>{look}</div>
    </AbsoluteFill>
  );
};
