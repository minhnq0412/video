/** Review video: every pose of the kit, six at a time, acted by a mixed cast (classic or chibi). */
import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { fonts } from "../lib/theme";
import { CAST, MODERN_CAST, TAM_CAM_CAST, type Spec } from "./Character";
import { KitFigure, POSE_MAP, type KitStyle } from "../story/KitFigure";
import { EXPRS, EXPR_VI } from "./rig";
import { Chibi } from "./Chibi";
import { Character } from "./Character";
import { Host, HOST_CAST } from "./Host";
import { REST } from "./rig";

export const SHOW_PER_PAGE = 6;
export const SHOW_PAGE_S = 3;
export const SHOW_POSES = Object.keys(POSE_MAP).filter((p) => !["talking", "sleeping", "sleeping-standing"].includes(p));
export const SHOW_FACE_PAGES = 2;
export const showFrames = (fps: number) => Math.ceil(SHOW_POSES.length / SHOW_PER_PAGE + SHOW_FACE_PAGES) * SHOW_PAGE_S * fps;

const MODERN_W: Spec = { build: "woman", hair: { style: "ponytail", color: "#3A2A22" }, top: { kind: "tee_jacket", main: "#4F7FB0", under: "#F4F1EA" }, bottom: { kind: "pants", color: "#2B3550" }, feet: "shoes" };
const HERO: Spec = { build: "adult", hair: { style: "spiky", color: "#221919" }, top: { kind: "tee_jacket", main: "#E8553D", shade: "#C2402C", under: "#F5F1E8" }, bottom: { kind: "pants", color: "#2B3550" }, feet: "shoes" };
const PEOPLE: Spec[] = [MODERN_CAST["Học sinh nam"]!, TAM_CAM_CAST["Tấm"]!, HERO, CAST["Vua Hùng"]!, MODERN_W, TAM_CAM_CAST["Dì ghẻ"]!];

const label = (t: string, size = 30) => <div style={{ fontFamily: fonts.hand, fontSize: size, color: "#6B4A2A", textAlign: "center" }}>{t}</div>;

export const KitShowcase: React.FC<{ kitStyle: KitStyle }> = ({ kitStyle }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pageF = SHOW_PAGE_S * fps;
  const page = Math.floor(f / pageF);
  const t = (f % pageF) / fps;
  const posePages = Math.ceil(SHOW_POSES.length / SHOW_PER_PAGE);
  const title = kitStyle === "chibi" ? "Bộ ECOMIC (chibi)" : "Bộ CỔ ĐIỂN";
  if (page >= posePages) {
    // expression pages: faces only, big
    const fp = page - posePages;
    const list = EXPRS.slice(fp * 15, fp * 15 + 15);
    const Body = kitStyle === "chibi" ? Chibi : Character;
    const vb = kitStyle === "chibi" ? "-200 30 400 400" : "-185 -15 370 370";
    return (
      <AbsoluteFill style={{ background: "linear-gradient(#F7EFE0, #EBDDC2)", alignItems: "center", padding: 20 }}>
        {label(`${title} · biểu cảm ${fp + 1}/${SHOW_FACE_PAGES}`, 40)}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 360px)", gap: "4px 16px", marginTop: 6 }}>
          {list.map((e, i) => (
            <div key={e} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <svg viewBox={vb} width={300} height={kitStyle === "chibi" ? 260 : 270}>
                <Body spec={PEOPLE[i % PEOPLE.length]!} pose={{ ...REST, bob: 1.5 * Math.sin(t * 2.4) }} expr={e} />
              </svg>
              {label(EXPR_VI[e], 26)}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }
  const names = SHOW_POSES.slice(page * SHOW_PER_PAGE, page * SHOW_PER_PAGE + SHOW_PER_PAGE);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F7EFE0, #EBDDC2)", alignItems: "center", padding: 20 }}>
      {label(`${title} · tư thế ${page + 1}/${posePages}`, 40)}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 600px)", gap: "0 20px", marginTop: 0 }}>
        {names.map((p, i) => (
          <div key={p} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: 480 }}>
            <div style={{ position: "relative", width: 280, height: 410 }}>
              <KitFigure kit={PEOPLE[(page + i) % PEOPLE.length]!} pose={p} afterHit={false} t={t} speaking={i % 2 === 1} seed={`${page}${i}`} kitStyle={kitStyle} />
            </div>
            {label(`${p}${i % 2 === 1 ? " (đang nói)" : ""}`, 28)}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const HostShowcase: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pageF = SHOW_PAGE_S * fps;
  const page = Math.floor(f / pageF);
  const t = (f % pageF) / fps;
  const posePages = Math.ceil(SHOW_POSES.length / SHOW_PER_PAGE);
  const title = "Bộ HOST (người dẫn)";
  if (page >= posePages) {
    const fp = page - posePages;
    const list = EXPRS.slice(fp * 15, fp * 15 + 15);
    return (
      <AbsoluteFill style={{ background: "linear-gradient(#F7EFE0, #EBDDC2)", alignItems: "center", padding: 20 }}>
        {label(`${title} · biểu cảm ${fp + 1}/${SHOW_FACE_PAGES}`, 40)}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 360px)", gap: "4px 16px", marginTop: 6 }}>
          {list.map((e, i) => (
            <div key={e} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              <svg viewBox="-160 -20 320 320" width={300} height={270}>
                <Host spec={HOST_CAST[i % HOST_CAST.length]!} pose={{ ...REST, bob: 1.5 * Math.sin(t * 2.4) }} expr={e} speaking={i % 2 === 1} t={t} />
              </svg>
              {label(EXPR_VI[e], 26)}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }
  const names = SHOW_POSES.slice(page * SHOW_PER_PAGE, page * SHOW_PER_PAGE + SHOW_PER_PAGE);
  return (
    <AbsoluteFill style={{ background: "linear-gradient(#F7EFE0, #EBDDC2)", alignItems: "center", padding: 20 }}>
      {label(`${title} · tư thế ${page + 1}/${posePages}`, 40)}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 600px)", gap: "0 20px", marginTop: 0 }}>
        {names.map((p, i) => (
          <div key={p} style={{ display: "flex", flexDirection: "column", alignItems: "center", height: 480 }}>
            <div style={{ position: "relative", width: 280, height: 410 }}>
              <KitFigure kit={HOST_CAST[(page + i) % HOST_CAST.length]!} pose={p} afterHit={false} t={t} speaking={i % 2 === 1} seed={`h${page}${i}`} kitStyle="classic" />
            </div>
            {label(`${p}${i % 2 === 1 ? " (đang nói)" : ""}`, 28)}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
