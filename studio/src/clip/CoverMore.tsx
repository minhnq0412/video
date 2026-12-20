/** Seven clip covers, each in its OWN visual language (type, colour, material), so a page of health clips never reads as
 *  one template (user 2026-12-10: "từ 1 motyp mà ra, phải đổi đi chứ mỗi cái 1 kiểu"):
 *    xray     — an X-ray film: the scene inverted to cyan, monospace hook, glowing outline on the hero
 *    quiz     — a quiz card on squared paper: rounded type, ĐÚNG / SAI buttons, the hero thinking
 *    neon     — a neon sign on a night brick wall: script lettering, glowing tube frame, coloured rim light
 *    label    — a medicine box: red-cross band, geometric sans, barcode, a rubber stamp
 *    notebook — a lined school page: handwriting, highlighter strokes, doodled arrow and tape
 *    chat     — a phone chat: the hook as a sent bubble, a typing reply, the hero reacting under it
 *    retro    — a 70s poster: sunburst stripes, chunky shadowed display type
 *  Everything that matters stays inside TikTok's 3:4 grid crop (y 240…1680). */
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont as loadMono } from "@remotion/google-fonts/SpaceMono";
import { loadFont as loadBaloo } from "@remotion/google-fonts/Baloo2";
import { loadFont as loadLobster } from "@remotion/google-fonts/Lobster";
import { loadFont as loadLexend } from "@remotion/google-fonts/Lexend";
import { loadFont as loadItim } from "@remotion/google-fonts/Itim";
import { loadFont as loadMont } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadBungee } from "@remotion/google-fonts/Bungee";
import { Figure, type ThumbSide } from "../story/thumbparts";
import { fit } from "../story/ThumbMore";
import { INK, RED, YELLOW } from "../lib/thumbkit";

const vi = { subsets: ["vietnamese" as const, "latin" as const] };
const MONO = loadMono("normal", { weights: ["700"], ...vi }).fontFamily;
const ROUND = loadBaloo("normal", { weights: ["800"], ...vi }).fontFamily;
const SCRIPT = loadLobster("normal", { weights: ["400"], ...vi }).fontFamily;
const GEO = loadLexend("normal", { weights: ["900", "600"], ...vi }).fontFamily;
const HAND = loadItim("normal", { weights: ["400"], ...vi }).fontFamily;
const UI = loadMont("normal", { weights: ["800", "600"], ...vi }).fontFamily;
const CHUNK = loadBungee("normal", { weights: ["400"], ...vi }).fontFamily;

const W = 1080;
const H = 1920;

export type CoverData = {
  big: string; accent: string; hero: ThumbSide; calm: string;
  /** the cover beat's drawn scene (vector set) or picture, already sized to the frame */
  scene: React.ReactNode | null;
};
type C = React.FC<{ d: CoverData }>;

/** "BẾP THAN PHÒNG KÍN" → "Bếp than phòng kín" (script and UI faces read wrong in capitals). */
const sentence = (s: string) => {
  const l = s.toLocaleLowerCase("vi");
  return l.charAt(0).toLocaleUpperCase("vi") + l.slice(1);
};

// ── 1. xray ──────────────────────────────────────────────────────────────────
const XRay: C = ({ d }) => {
  const t = fit(d.big.toUpperCase(), 3, 920, 470, 0.62, 1.22, 150);
  return (
    <AbsoluteFill style={{ background: "#03101A", overflow: "hidden" }}>
      {d.scene && <AbsoluteFill style={{ opacity: 0.6, filter: "grayscale(1) invert(1) contrast(1.4) brightness(0.75) sepia(1) hue-rotate(160deg) saturate(2.2) blur(2px)" }}>{d.scene}</AbsoluteFill>}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse 70% 55% at 50% 55%, rgba(3,16,26,0) 30%, rgba(3,16,26,0.92) 100%)" }} />
      <div style={{ position: "absolute", left: 44, right: 44, top: 210, bottom: 210, border: "6px solid rgba(150,225,255,0.55)", borderRadius: 30 }} />
      {[260, 1640].map((y) => <div key={y} style={{ position: "absolute", left: 80, right: 80, top: y, height: 4, background: "repeating-linear-gradient(90deg, rgba(150,225,255,0.6) 0 18px, transparent 18px 34px)" }} />)}
      <div style={{ position: "absolute", left: 90, top: 290, fontFamily: MONO, fontSize: 40, color: "#8FE9FF", letterSpacing: "0.2em" }}>PHIM CHỤP · 01</div>
      <div style={{ position: "absolute", right: 90, top: 280, fontFamily: MONO, fontSize: 110, color: "#8FE9FF", lineHeight: 1 }}>R</div>
      <div style={{ position: "absolute", left: 70, right: 70, top: 400, textAlign: "center" }}>
        {t.lines.map((l, i) => (
          <div key={i} style={{ fontFamily: MONO, fontWeight: 700, fontSize: t.size, lineHeight: 1.22, color: i % 2 ? d.accent : "#E6FBFF", whiteSpace: "nowrap",
            textShadow: "0 0 18px rgba(80,210,255,0.9), 0 0 50px rgba(80,210,255,0.5)" }}>{l}</div>
        ))}
      </div>
      <Figure side={d.hero} cx={W / 2} top={1010} head={420} line={9} color="#8FE9FF" glow="rgba(63,200,255,0.9)" />
      <div style={{ position: "absolute", left: 0, right: 0, top: 960, height: 8, background: "linear-gradient(90deg, transparent, rgba(143,233,255,0.9), transparent)", boxShadow: "0 0 30px rgba(143,233,255,0.9)" }} />
    </AbsoluteFill>
  );
};

// ── 2. quiz ──────────────────────────────────────────────────────────────────
const Button: React.FC<{ text: string; bg: string; x: number; tilt: number }> = ({ text, bg, x, tilt }) => (
  <div style={{ position: "absolute", left: x, top: 930, width: 420, height: 170, borderRadius: 85, background: bg, border: `10px solid ${INK}`, boxShadow: `0 16px 0 ${INK}`,
    display: "flex", alignItems: "center", justifyContent: "center", transform: `rotate(${tilt}deg)`, fontFamily: ROUND, fontWeight: 800, fontSize: 104, color: "#FFFFFF",
    WebkitTextStroke: `8px ${INK}`, paintOrder: "stroke fill", lineHeight: 1 }}>{text}</div>
);
const Quiz: C = ({ d }) => {
  const t = fit(d.big.toUpperCase(), 3, 820, 380, 0.6, 1.15, 170);
  return (
    <AbsoluteFill style={{ background: "#F4EEDC", overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(60,110,170,0.16) 3px, transparent 3px), linear-gradient(90deg, rgba(60,110,170,0.16) 3px, transparent 3px)", backgroundSize: "60px 60px" }} />
      <div style={{ position: "absolute", left: 70, right: 70, top: 260, height: 600, background: "#FFFFFF", borderRadius: 50, border: `10px solid ${INK}`, boxShadow: `14px 18px 0 ${d.accent}`,
        transform: "rotate(-2deg)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
        <div style={{ fontFamily: ROUND, fontWeight: 800, fontSize: 58, color: "#FFFFFF", background: INK, borderRadius: 40, padding: "4px 40px", letterSpacing: "0.06em" }}>ĐỐ BẠN BIẾT</div>
        {t.lines.map((l, i) => <div key={i} style={{ fontFamily: ROUND, fontWeight: 800, fontSize: t.size, lineHeight: 1.15, color: i % 2 ? RED : INK, whiteSpace: "nowrap" }}>{l}</div>)}
      </div>
      <Button text="ĐÚNG" bg="#2EB85C" x={70} tilt={-4} />
      <Button text="SAI" bg="#E5383B" x={590} tilt={4} />
      <div style={{ position: "absolute", left: 640, top: 1180, fontFamily: ROUND, fontWeight: 800, fontSize: 300, color: d.accent, WebkitTextStroke: `14px ${INK}`, paintOrder: "stroke fill", transform: "rotate(12deg)", lineHeight: 1 }}>?</div>
      <Figure side={d.hero} cx={330} top={1210} head={400} pose="thinking" line={12} color="#FFFFFF" />
    </AbsoluteFill>
  );
};

// ── 3. neon ──────────────────────────────────────────────────────────────────
const Neon: C = ({ d }) => {
  const t = fit(sentence(d.big), 3, 860, 520, 0.46, 1.25, 190);
  const glow = d.accent;
  return (
    <AbsoluteFill style={{ background: "#170E1C", overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.55) 6px, transparent 6px), linear-gradient(90deg, rgba(0,0,0,0.55) 6px, transparent 6px)",
        backgroundSize: "180px 90px", opacity: 0.8 }} />
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(90deg, rgba(0,0,0,0.55) 6px, transparent 6px)", backgroundSize: "180px 180px", backgroundPosition: "90px 90px", opacity: 0.8 }} />
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 65% 40% at 50% 36%, ${glow}55, transparent 70%), radial-gradient(ellipse 60% 25% at 50% 100%, ${glow}40, transparent 70%)` }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 250, height: 640, borderRadius: 60, border: `10px solid #FFFFFF`,
        boxShadow: `0 0 20px ${glow}, 0 0 60px ${glow}, inset 0 0 30px ${glow}` }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 250, height: 640, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", transform: "rotate(-4deg)" }}>
        {t.lines.map((l, i) => (
          <div key={i} style={{ fontFamily: SCRIPT, fontSize: t.size, lineHeight: 1.25, color: "#FFFFFF", whiteSpace: "nowrap",
            textShadow: `0 0 8px #fff, 0 0 22px ${i % 2 ? "#5CE1FF" : glow}, 0 0 50px ${i % 2 ? "#5CE1FF" : glow}, 0 0 90px ${i % 2 ? "#5CE1FF" : glow}` }}>{l}</div>
        ))}
      </div>
      <Figure side={d.hero} cx={W / 2} top={1000} head={640} line={8} color={glow} glow={glow} />
      <AbsoluteFill style={{ background: "linear-gradient(to top, rgba(10,4,14,0.75), transparent 18%)" }} />
    </AbsoluteFill>
  );
};

// ── 4. label (medicine box) ──────────────────────────────────────────────────
const Label: C = ({ d }) => {
  const t = fit(d.big.toUpperCase(), 3, 780, 400, 0.66, 1.18, 150);
  return (
    <AbsoluteFill style={{ background: d.accent, overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "repeating-linear-gradient(135deg, rgba(255,255,255,0.18) 0 30px, transparent 30px 60px)" }} />
      <div style={{ position: "absolute", left: 80, right: 80, top: 250, height: 860, background: "#FFFFFF", borderRadius: 24, border: `8px solid ${INK}`, transform: "rotate(2deg)",
        boxShadow: "0 30px 60px rgba(0,0,0,0.35)", overflow: "hidden" }}>
        <div style={{ height: 150, background: RED, display: "flex", alignItems: "center", gap: 28, padding: "0 40px", borderBottom: `8px solid ${INK}` }}>
          <svg width={90} height={90}><path d="M 32 4 H 58 V 32 H 86 V 58 H 58 V 86 H 32 V 58 H 4 V 32 H 32 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} /></svg>
          <div style={{ fontFamily: GEO, fontWeight: 900, fontSize: 44, color: "#FFFFFF", letterSpacing: "0.02em", whiteSpace: "nowrap" }}>ĐỌC KỸ TRƯỚC KHI DÙNG</div>
        </div>
        <div style={{ padding: "50px 46px 0", display: "flex", flexDirection: "column", gap: 4 }}>
          {t.lines.map((l, i) => <div key={i} style={{ fontFamily: GEO, fontWeight: 900, fontSize: t.size, lineHeight: 1.18, color: INK, whiteSpace: "nowrap", letterSpacing: "-0.01em" }}>{l}</div>)}
          <div style={{ marginTop: 26, height: 8, width: 300, background: RED }} />
          <div style={{ marginTop: 22, fontFamily: GEO, fontWeight: 600, fontSize: 40, color: "#5A5048" }}>Thành phần: sự thật khoa học</div>
        </div>
        <div style={{ position: "absolute", left: 46, bottom: 40, display: "flex", gap: 6, alignItems: "flex-end" }}>
          {Array.from({ length: 34 }, (_, i) => <div key={i} style={{ width: [4, 8, 3, 6, 10][(i * 7) % 5], height: 90, background: INK }} />)}
        </div>
      </div>
      <div style={{ position: "absolute", left: 650, top: 930, width: 300, height: 300, borderRadius: "50%", border: `12px solid ${RED}`, transform: "rotate(-16deg)", opacity: 0.88,
        display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: GEO, fontWeight: 900, fontSize: 62, lineHeight: 1.05, color: RED,
        boxShadow: `inset 0 0 0 8px #FFFFFF00` }}>SỰ<br />THẬT?</div>
      <Figure side={d.hero} cx={330} top={1200} head={460} line={12} color="#FFFFFF" />
    </AbsoluteFill>
  );
};

// ── 5. notebook ──────────────────────────────────────────────────────────────
const Notebook: C = ({ d }) => {
  const t = fit(sentence(d.big), 3, 820, 520, 0.5, 1.28, 180);
  return (
    <AbsoluteFill style={{ background: "#FFFDF4", overflow: "hidden" }}>
      <AbsoluteFill style={{ backgroundImage: "linear-gradient(transparent 70px, rgba(70,130,200,0.35) 70px, rgba(70,130,200,0.35) 74px)", backgroundSize: "100% 74px" }} />
      <div style={{ position: "absolute", left: 140, top: 0, bottom: 0, width: 5, background: "rgba(220,60,60,0.55)" }} />
      {Array.from({ length: 11 }, (_, i) => <div key={i} style={{ position: "absolute", left: 38, top: 140 + i * 160, width: 46, height: 46, borderRadius: "50%", background: "#E9E3D2", boxShadow: "inset 0 4px 6px rgba(0,0,0,0.25)" }} />)}
      <div style={{ position: "absolute", left: 420, top: 205, width: 260, height: 70, background: "rgba(255,240,170,0.75)", transform: "rotate(-5deg)", boxShadow: "0 3px 6px rgba(0,0,0,0.12)" }} />
      <div style={{ position: "absolute", left: 180, right: 60, top: 300, display: "flex", flexDirection: "column", alignItems: "flex-start", transform: "rotate(-2deg)" }}>
        {t.lines.map((l, i) => (
          <div key={i} style={{ position: "relative", fontFamily: HAND, fontSize: t.size, lineHeight: 1.28, color: i % 2 ? RED : "#1C2A6B", whiteSpace: "nowrap" }}>
            <div style={{ position: "absolute", left: -10, right: -14, top: "45%", height: "42%", background: d.accent, opacity: 0.55, borderRadius: 12, transform: `rotate(${i % 2 ? 1 : -1}deg)` }} />
            <span style={{ position: "relative" }}>{l}</span>
          </div>
        ))}
      </div>
      <svg style={{ position: "absolute", left: 0, top: 0 }} width={W} height={H}>
        <path d="M 760 900 C 820 1020, 760 1150, 600 1230" fill="none" stroke="#1C2A6B" strokeWidth={10} strokeLinecap="round" />
        <path d="M 600 1180 L 595 1235 L 650 1250" fill="none" stroke="#1C2A6B" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 210 1700 q 30 -20 60 0 t 60 0 t 60 0 t 60 0" fill="none" stroke={RED} strokeWidth={8} strokeLinecap="round" />
      </svg>
      <Figure side={d.hero} cx={380} top={1230} head={380} line={10} color="#FFFDF4" />
    </AbsoluteFill>
  );
};

// ── 6. chat ──────────────────────────────────────────────────────────────────
const Chat: C = ({ d }) => {
  const t = fit(sentence(d.big), 3, 700, 330, 0.56, 1.2, 120);
  return (
    <AbsoluteFill style={{ background: "#E6EBF1", overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, right: 0, top: 0, height: 360, background: "#FFFFFF", boxShadow: "0 6px 20px rgba(0,0,0,0.08)" }} />
      <div style={{ position: "absolute", left: 60, top: 230, display: "flex", alignItems: "center", gap: 26 }}>
        <div style={{ width: 96, height: 96, borderRadius: "50%", background: d.accent, border: `5px solid ${INK}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <svg width={50} height={50}><path d="M 18 2 H 32 V 18 H 48 V 32 H 32 V 48 H 18 V 32 H 2 V 18 H 18 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} /></svg>
        </div>
        <div>
          <div style={{ fontFamily: UI, fontWeight: 800, fontSize: 50, color: INK }}>Hỏi nhanh sức khoẻ</div>
          <div style={{ fontFamily: UI, fontWeight: 600, fontSize: 34, color: "#2EB85C" }}>● đang hoạt động</div>
        </div>
      </div>
      <div style={{ position: "absolute", right: 50, top: 430, maxWidth: 820, background: "#2F7BF0", borderRadius: "56px 56px 12px 56px", padding: "38px 50px",
        boxShadow: "0 12px 26px rgba(47,123,240,0.35)" }}>
        {t.lines.map((l, i) => <div key={i} style={{ fontFamily: UI, fontWeight: 800, fontSize: t.size, lineHeight: 1.2, color: "#FFFFFF", whiteSpace: "nowrap" }}>{l}</div>)}
      </div>
      <div style={{ position: "absolute", right: 60, top: 450 + t.lines.length * t.size * 1.2 + 90, fontFamily: UI, fontWeight: 600, fontSize: 32, color: "#7A8594" }}>Đã xem ✓✓</div>
      <div style={{ position: "absolute", left: 60, top: 500 + t.lines.length * t.size * 1.2 + 130, background: "#FFFFFF", borderRadius: "50px 50px 50px 12px", padding: "34px 44px",
        display: "flex", gap: 20, boxShadow: "0 8px 20px rgba(0,0,0,0.08)" }}>
        {[0, 1, 2].map((i) => <div key={i} style={{ width: 34, height: 34, borderRadius: "50%", background: ["#9AA5B4", "#7A8594", "#5A6574"][i] }} />)}
      </div>
      <Figure side={d.hero} cx={720} top={1120} head={540} line={12} color="#FFFFFF" />
    </AbsoluteFill>
  );
};

// ── 7. retro ─────────────────────────────────────────────────────────────────
const Retro: C = ({ d }) => {
  const t = fit(d.big.toUpperCase(), 3, 900, 480, 0.74, 1.2, 160);
  const stripes = ["#E8702A", "#F2A541", "#C8381E", "#7A3B1E"];
  const n = 28, cx = W / 2, cy = 1500;
  return (
    <AbsoluteFill style={{ background: "#F6E7C8", overflow: "hidden" }}>
      <svg style={{ position: "absolute", inset: 0 }} width={W} height={H}>
        {Array.from({ length: n }, (_, i) => {
          const a0 = (i * 2 * Math.PI) / n, a1 = a0 + Math.PI / n, R = 2600;
          return <path key={i} d={`M ${cx} ${cy} L ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)} L ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)} Z`} fill={stripes[i % 4]} opacity={0.85} />;
        })}
        <circle cx={cx} cy={cy} r={330} fill="#F6E7C8" />
        <circle cx={cx} cy={cy} r={330} fill="none" stroke="#7A3B1E" strokeWidth={14} />
      </svg>
      <AbsoluteFill style={{ background: "linear-gradient(to bottom, #F6E7C8 0%, #F6E7C8 36%, rgba(246,231,200,0) 50%)" }} />
      <div style={{ position: "absolute", left: 60, right: 60, top: 270, display: "flex", flexDirection: "column", alignItems: "center" }}>
        {t.lines.map((l, i) => (
          <div key={i} style={{ fontFamily: CHUNK, fontSize: t.size, lineHeight: 1.2, color: i % 2 ? "#C8381E" : "#3A1A0C", whiteSpace: "nowrap",
            textShadow: `${t.size * 0.04}px ${t.size * 0.04}px 0 #F2A541, ${t.size * 0.08}px ${t.size * 0.08}px 0 #E8702A, ${t.size * 0.12}px ${t.size * 0.12}px 0 #7A3B1E` }}>{l}</div>
        ))}
      </div>
      <Figure side={d.hero} cx={W / 2} top={1050} head={470} line={12} color="#F6E7C8" />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 130, background: "#3A1A0C" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 130, height: 20, background: YELLOW }} />
    </AbsoluteFill>
  );
};

export const CLIP_MORE: Record<string, C> = { xray: XRay, quiz: Quiz, neon: Neon, label: Label, notebook: Notebook, chat: Chat, retro: Retro };
