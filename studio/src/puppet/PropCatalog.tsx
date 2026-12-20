/** Catalogue sheet of every set piece (vocab.json "props"), one page per frame: the piece in its own colours, a grey
 *  puppet silhouette at the true scale (a standing classic puppet ≈ 530 units on screen), the name and the staging roles.
 *  Render: npx remotion render src/index.ts PropCatalog out.mp4 → one frame per page. */
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import vocab from "./vocab.json";
import { PROP_GEO, SceneProp } from "./Props";
import { InkFilter, seedOf } from "./sets/kit";

export const PER_PAGE = 30;
const KINDS = Object.keys(vocab.props);
export const CATALOG_PAGES = Math.ceil(KINDS.length / PER_PAGE);
const ROLES = (vocab as unknown as { prop_roles: Record<string, string[]> }).prop_roles;
const rolesOf = (k: string) => Object.entries(ROLES).filter(([r, ks]) => ks.includes(k) && r !== "blocking" && r !== "bg_furniture").map(([r]) => r);

const Cell: React.FC<{ kind: string; w: number; h: number; v?: number }> = ({ kind, w, h, v }) => {
  const g = PROP_GEO[kind] ?? { w: 300, h: 300 };
  const pawn = 530, pawnW = 200;
  const spanW = g.w + pawnW + 80, spanH = Math.max(g.h, pawn) + 40;
  const k = Math.min((w - 20) / spanW, (h - 70) / spanH);
  return (
    <div style={{ width: w, height: h, position: "relative", background: "#FBF7EE", border: "2px solid #E2D8C4", borderRadius: 10, overflow: "hidden" }}>
      <svg width={w} height={h - 50} viewBox={`${-spanW / 2} ${-spanH} ${spanW} ${spanH + 10}`}>
        <line x1={-spanW / 2} y1={0} x2={spanW / 2} y2={0} stroke="#C9BFA8" strokeWidth={4 / k} />
        {/* scale reference: a grey puppet silhouette */}
        <g transform={`translate(${-spanW / 2 + pawnW / 2 + 10} 0)`} opacity={0.35}>
          <circle cx={0} cy={-pawn + 130} r={130} fill="#9A9488" />
          <path d={`M -100 0 L -90 ${-pawn + 250} Q 0 ${-pawn + 200} 90 ${-pawn + 250} L 100 0 Z`} fill="#9A9488" />
        </g>
        {/* the same hand-drawn line + cel shade the video gives every piece (StoryVideo ScenePropsLayer) */}
        <defs><InkFilter id={`cat-${kind}`} seed={seedOf(kind)} /></defs>
        <g transform={`translate(${pawnW / 2 + 40} 0)`} filter={`url(#cat-${kind})`}>
          <SceneProp kind={kind} t={0.6} part="back" v={v} />
          <SceneProp kind={kind} t={0.6} part="front" v={v} />
        </g>
      </svg>
      <div style={{ position: "absolute", left: 10, right: 10, bottom: 6, fontFamily: "Helvetica, Arial, sans-serif", lineHeight: 1.15 }}>
        <div style={{ fontSize: 20, fontWeight: 700, color: "#2A2420" }}>{kind}</div>
        <div style={{ fontSize: 14, color: "#7A6A55", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{rolesOf(kind).join(" · ") || "—"}</div>
      </div>
    </div>
  );
};

/** kinds: only these pieces (e.g. a review sheet of new / redrawn ones), each repeated with the seeds in vs */
export const PropCatalog: React.FC<{ kinds?: string[]; vs?: number[]; cols?: number; rows?: number }> = ({ kinds: only, vs, cols = 6, rows = 5 }) => {
  const page = useCurrentFrame();
  const list = only?.length ? only.flatMap((k) => (vs?.length ? vs : [undefined]).map((v) => ({ k, v }))) : KINDS.map((k) => ({ k, v: undefined as number | undefined }));
  const per = only?.length ? cols * rows : PER_PAGE;
  const kinds = list.slice(page * per, (page + 1) * per);
  const cw = 1920 / cols - 8, ch = 1080 / rows - 8;
  return (
    <AbsoluteFill style={{ background: "#EFE6D2", padding: 4, display: "flex", flexWrap: "wrap", gap: 8, alignContent: "flex-start" }}>
      {kinds.map(({ k, v }, i) => <Cell key={`${k}-${i}`} kind={k} v={v} w={cw} h={ch} />)}
    </AbsoluteFill>
  );
};
