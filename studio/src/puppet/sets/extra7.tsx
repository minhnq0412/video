/** Seventh batch (2026-12-10): modern home / office / city pieces that the JP / KR drama tracks and everyday stories keep
 *  needing (elevator, apartment door, genkan, kitchen island, dining set, boss desk, reception, stroller, shopping cart,
 *  moving boxes, suitcases, wall TV, blinds…), drawn with sets/mat.tsx materials. */
import React from "react";
import { C, CREAM, GOLD, INK, L, METAL, METAL_D, P, type PropDef, WHITE, range, rep, s, thin } from "./kit";
import { Box, Glint, Glow, Rivet, Rod, Shape, Stitch, Tuft, dk, lt, pick } from "./mat";

const MODERN = ["#C9B49A", "#E9E1D0", "#8A6A4A", "#5A5F66", "#B08A60"] as const;
const STEEL = "#B9C2CB", GLASS = "#BFE3F0", DARK = "#2F3640";

export const EXTRA7: Record<string, PropDef> = {
  elevator: { d: "elevator with brushed-steel sliding doors, floor display and call buttons (office / apartment lobby)", r: "bg_furniture",
    g: { w: 520, h: 860 },
    b: (t, v) => {
      const wall = pick(v, ["#D9D2C4", "#C9C3B6", "#E5DED0"]);
      return (
        <g>
          {Box(-260, -860, 520, 860, wall, { flat: true })}
          {Box(-200, -780, 400, 780, dk(STEEL, 0.2))}
          {rep([-1, 1], (k) => <g>{Box(k < 0 ? -186 : 2, -766, 184, 766, STEEL, { grain: "v" })}<path d={`M ${k * 120} -740 L ${k * 150} -540`} stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={0.5} /></g>)}
          {Box(-80, -846, 160, 50, DARK, { rx: 8, sw: 5 })}
          <text x={0} y={-808} textAnchor="middle" fontFamily="Helvetica" fontWeight={700} fontSize={36} fill="#FF7A3A">{1 + Math.floor((t * 0.5) % 9)}</text>
          {Box(220, -470, 30, 110, METAL_D, { rx: 6, sw: 4 })}{C(235, -440, 9, "#FFE28A", 3)}{C(235, -390, 9, lt(METAL, 0.3), 3)}
        </g>
      );
    } },
  "apartment-door": { d: "modern apartment front door with a digital keypad lock, number plate and a doormat", r: "bg_furniture",
    g: { w: 380, h: 840 },
    b: (_t, v) => {
      const c = pick(v, ["#3A3F47", "#6E4524", "#E9E1D0", "#2F4A5A", "#8E2B22"]);
      return (
        <g>
          {Box(-190, -840, 380, 840, "#D9D2C4", { flat: true })}
          {Box(-150, -810, 300, 810, c, { grain: "v" })}
          <rect x={-120} y={-770} width={240} height={340} rx={6} fill="none" stroke={dk(c, 0.3)} strokeWidth={5} />
          {Box(70, -480, 50, 120, DARK, { rx: 10, sw: 5 })}
          {rep(range(6), (i) => <rect x={80 + (i % 2) * 16} y={-466 + Math.floor(i / 2) * 22} width={12} height={14} rx={3} fill="#7FC8F0" />)}
          {Rod(70, -330, 110, -330, STEEL, 10)}
          {Box(-50, -780, 100, 34, GOLD, { rx: 4, sw: 4 })}
          <text x={0} y={-754} textAnchor="middle" fontFamily="Helvetica" fontWeight={700} fontSize={26} fill={INK}>{pick(v, ["302", "1205", "807", "501"], 1)}</text>
          <circle cx={0} cy={-620} r={10} fill={DARK} {...s} strokeWidth={3} />
          {Shape("M -160 0 L -140 -26 L 140 -26 L 160 0 Z", pick(v, ["#8A6A4A", "#5E7A5A", "#7A4E5A"], 2))}
        </g>
      );
    } },
  genkan: { d: "Japanese genkan entrance: a low step up with shoes lined up and a shoe cabinet", r: "seat",
    g: { w: 760, h: 420, seat: 110 },
    b: (_t, v) => {
      const w = pick(v, ["#C9A06A", "#B08A60", "#D8B88A"]);
      return (
        <g>
          {Box(-380, -110, 760, 110, dk(w, 0.15), { grain: "h" })}
          {Box(-390, -126, 780, 22, lt(w, 0.1), { rx: 4 })}
          {Box(160, -420, 210, 296, w, { grain: "v" })}{rep([-380, -250], (y) => <rect x={176} y={y} width={178} height={110} rx={4} fill="none" stroke={dk(w, 0.35)} strokeWidth={4} />)}
          {rep([-250, -180, -90], (x, i) => <g>{Shape(`M ${x} 0 L ${x} -22 Q ${x + 10} -36 ${x + 30} -32 L ${x + 56} -20 L ${x + 58} 0 Z`, pick((v ?? 0) + i, ["#2F3640", "#C8352E", "#E9E1D0", "#6E4524"], 3))}<path d={`M ${x + 4} -6 L ${x + 56} -6`} stroke={WHITE} strokeWidth={5} /></g>)}
          {P("M 220 -440 Q 250 -500 290 -470 Q 310 -520 330 -440 Z", "#5FA34A", 5)}
        </g>
      );
    } },
  "kitchen-island": { d: "modern kitchen island with a stone top, a fruit bowl and stools (stand behind it to cook / talk)", r: "counter seat table_set blocking",
    g: { w: 760, h: 240, seat: 150, front: true },
    b: () => (
      <g>
        <ellipse cx={-160} cy={-232} rx={70} ry={20} fill="#E9E1D0" {...s} strokeWidth={5} />
        {rep([-190, -160, -130], (x, i) => C(x, -252 - (i % 2) * 10, 20, ["#C8352E", "#FFD43B", "#7FB069"][i]!, 4))}
        {Shape("M 120 -230 L 180 -230 L 176 -300 Q 150 -330 124 -300 Z", "#E4F1F4", { hi: "M 132 -240 L 130 -290" })}
        {rep([140, 158], (x) => <path d={`M ${x} -300 q 10 -60 30 -80`} fill="none" stroke="#4F8F45" strokeWidth={6} />)}
      </g>
    ),
    f: (_t, v) => {
      const body = pick(v, ["#E9E1D0", "#3A4A5A", "#5E7A6A", "#8A6A4A"]), top = pick(v, ["#F4F1EA", "#3A3F47", "#D9D2C4"], 1);
      return (
        <g>
          {Box(-360, -210, 720, 210, body, { grain: body === "#8A6A4A" ? "h" : undefined })}
          {rep([-240, 0, 240], (x) => <g><rect x={x - 100} y={-180} width={200} height={150} rx={6} fill="none" stroke={dk(body, 0.25)} strokeWidth={4} />{Rod(x - 40, -160, x + 40, -160, STEEL, 6)}</g>)}
          {Box(-384, -238, 768, 30, top, { rx: 6 })}
        </g>
      );
    } },
  "dining-set": { d: "dining table set for a family meal with plates and two chairs (sit at it)", r: "table seat table_set blocking",
    g: { w: 760, h: 420, seat: 190, front: true },
    b: (_t, v) => {
      const w = pick(v, MODERN);
      return (
        <g>
          {rep([-1, 1], (k) => { const x = k * 300, back = x + k * 64, cs = pick(v, ["#C9874A", "#6E8FB5", "#7C9A6A", "#E9E1D0"], 6);
            return <g>{Rod(x - 54, -120, x - 58, 0, dk(w, 0.2), 12)}{Rod(x + 54, -120, x + 58, 0, dk(w, 0.2), 12)}
              {Rod(back, -120, back + k * 10, -400, dk(w, 0.1), 16)}{Box(Math.min(back, back + k * 10) - 14, -380, 40, 170, w, { rx: 8 })}
              {Box(x - 72, -146, 144, 28, w, { rx: 6, sw: 5 })}<path d={`M ${x - 64} -150 Q ${x} -166 ${x + 64} -150`} fill={cs} {...s} strokeWidth={4} /></g>; })}
          {rep([-180, 0, 180], (x) => <g><ellipse cx={x} cy={-214} rx={56} ry={13} fill={WHITE} {...s} strokeWidth={4} /><ellipse cx={x} cy={-218} rx={30} ry={7} fill={pick((v ?? 0) + x, ["#E8893A", "#7FB069", "#C8352E"], 4)} /></g>)}
          {Shape("M -20 -214 L 20 -214 L 16 -280 L -16 -280 Z", "#E4F1F4")}
        </g>
      );
    },
    f: (_t, v) => {
      const w = pick(v, MODERN), cl = pick(v, ["", "#F4F1EA", "#E7C46A", "#9BC08A"], 5);
      return (
        <g>
          {rep([-300, 300], (x) => Rod(x, -190, x, 0, dk(w, 0.1), 18))}
          {Box(-340, -212, 680, 32, w, { rx: 8, grain: "h" })}
          {cl && Shape("M -140 -214 L 140 -214 L 150 -150 L -150 -150 Z", cl)}
        </g>
      );
    } },
  "boss-desk": { d: "big executive desk with a name plate, a laptop and a leather chair behind it (director's office)", r: "table seat table_set blocking",
    g: { w: 760, h: 520, seat: 190, front: true },
    b: () => (
      <g>
        {Shape("M -110 -520 Q 0 -560 110 -520 L 120 -200 L -120 -200 Z", "#2F3640", { hi: "M -94 -500 Q 0 -530 94 -500" })}
        {rep([-80, 0, 80], (x) => L(`M ${x} -500 L ${x} -230`, 3, "#1E232A"))}
        {Shape("M 120 -212 L 280 -212 L 268 -320 L 132 -320 Z", "#5A5F66")}<rect x={144} y={-312} width={112} height={86} fill="#7FC8F0" />{Glint(170, -260, 0.6)}
        {Box(-280, -244, 170, 34, GOLD, { rx: 4, sw: 5 })}<path d="M -260 -228 L -130 -228" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.75} />
        {Shape("M -60 -214 L 40 -214 L 30 -230 L -50 -230 Z", CREAM)}
      </g>
    ),
    f: (_t, v) => {
      const w = pick(v, ["#5A3A22", "#3A2A22", "#8A6A4A"]);
      return <g>{Box(-360, -190, 720, 190, w, { grain: "h" })}<rect x={-330} y={-170} width={660} height={140} rx={6} fill="none" stroke={lt(w, 0.25)} strokeWidth={4} />{Box(-384, -216, 768, 30, dk(w, 0.15), { rx: 6 })}</g>;
    } },
  "reception-desk": { d: "hotel / office reception counter with a bell and a logo panel (stand behind it)", r: "counter seat table_set blocking",
    g: { w: 760, h: 300, seat: 150, front: true },
    b: () => <g><ellipse cx={240} cy={-246} rx={28} ry={8} fill={METAL_D} {...s} strokeWidth={4} /><path d="M 216 -248 Q 240 -290 264 -248 Z" fill={GOLD} {...s} strokeWidth={4} /><circle cx={240} cy={-284} r={6} fill={GOLD} /></g>,
    f: (_t, v) => {
      const c = pick(v, ["#E9E1D0", "#3A4A5A", "#8A6A4A"]), acc = pick(v, ["#C8352E", "#2E7D6B", "#D9A93B"], 1);
      return (
        <g>
          {Box(-370, -240, 740, 240, c, { grain: c === "#8A6A4A" ? "h" : undefined })}
          <rect x={-370} y={-120} width={740} height={26} fill={acc} {...s} strokeWidth={5} />
          <circle cx={0} cy={-170} r={34} fill={acc} {...s} strokeWidth={5} /><path d="M -16 -170 L 0 -190 L 16 -170 L 0 -150 Z" fill={WHITE} />
          {Box(-390, -262, 780, 28, lt(c, 0.1), { rx: 6 })}
        </g>
      );
    } },
  "baby-stroller": { d: "baby stroller / pram with a hood (push it, a baby inside)", r: "inside",
    g: { w: 380, h: 460, seat: 200 },
    b: (_t, v) => {
      const c = pick(v, ["#3D6B8F", "#C9874A", "#7C9A6A", "#B5574B", "#2F3640"]);
      return (
        <g>
          {rep([-110, 110], (x) => <g><circle cx={x} cy={-46} r={46} fill={DARK} {...s} /><circle cx={x} cy={-46} r={16} fill={STEEL} {...s} strokeWidth={4} /></g>)}
          {Rod(-110, -46, -40, -200, STEEL, 8)}{Rod(110, -46, 40, -200, STEEL, 8)}
          {Rod(140, -220, 220, -400, STEEL, 9)}{Rod(200, -400, 240, -400, DARK, 14)}
          {Shape("M -160 -330 Q -170 -200 -100 -180 L 140 -180 Q 160 -230 150 -260 L -60 -260 Q -80 -320 -160 -330 Z", c, { hi: "M -146 -310 Q -150 -230 -104 -196" })}
          {Shape("M -170 -330 Q -160 -420 -60 -420 Q -10 -410 0 -260 L -60 -260 Q -80 -320 -170 -330 Z", dk(c, 0.15))}
          {rep([-130, -90, -50], (x) => L(`M ${x} -410 Q ${x + 10} -330 ${x + 20} -270`, 3, dk(c, 0.4)))}
          {Stitch("M -96 -200 L 136 -200")}
        </g>
      );
    } },
  "shopping-cart": { d: "supermarket shopping cart full of groceries", r: "",
    g: { w: 420, h: 440 },
    b: () => (
      <g>
        {rep([-120, 140], (x) => <g><circle cx={x} cy={-24} r={24} fill={DARK} {...s} strokeWidth={5} /><circle cx={x} cy={-24} r={8} fill={STEEL} /></g>)}
        {Rod(-130, -40, 150, -40, METAL_D, 8)}
        {rep([[-150, -400, "#7FB069"], [-60, -420, "#E8893A"], [40, -400, "#C8352E"]] as const, ([x, y, c]) => <g>{Box(x, y, 90, 110, c, { rx: 6, sw: 5 })}</g>)}
        {P("M -110 -400 Q -90 -470 -60 -420", "#5FA34A", 5)}
        {Shape("M 0 -440 L 20 -470 L 40 -440 Z", "#FFD43B")}
        <path d="M -180 -300 L 170 -300 L 140 -100 L -150 -100 Z" fill="none" stroke={INK} strokeWidth={14} strokeLinejoin="round" />
        <path d="M -180 -300 L 170 -300 L 140 -100 L -150 -100 Z" fill="none" stroke={STEEL} strokeWidth={7} strokeLinejoin="round" />
        {rep(range(7), (i) => <path d={`M ${-160 + i * 50} -300 L ${-136 + i * 44} -100`} stroke={STEEL} strokeWidth={4} />)}
        {rep([-240, -180], (y) => <path d={`M -172 ${y} L 160 ${y}`} stroke={STEEL} strokeWidth={4} />)}
        {Rod(170, -300, 220, -340, METAL_D, 8)}{Rod(200, -340, 250, -340, "#C8352E", 14)}
        {Rod(-150, -100, -120, -40, METAL_D, 7)}{Rod(140, -100, 140, -40, METAL_D, 7)}
      </g>
    ) },
  "moving-boxes": { d: "stack of taped cardboard moving boxes (moving house, a new start, a storeroom)", r: "seat",
    g: { w: 520, h: 420, seat: 160 },
    b: (_t, v) => {
      const c = "#C9A06A";
      const box = (x: number, y: number, w: number, h: number, k: number) => (
        <g>{Box(x, y, w, h, k % 2 ? c : lt(c, 0.08))}<rect x={x + w / 2 - 14} y={y} width={28} height={h} fill="#E9DCB8" opacity={0.85} />
          <path d={`M ${x + 20} ${y + h - 40} l 30 0 m -30 14 l 50 0`} stroke={INK} strokeWidth={4} opacity={0.6} />
          {k === (v ?? 0) % 3 && <path d={`M ${x + w - 70} ${y + 30} l 20 -14 l 20 14 l -20 0 l 0 24`} fill="none" stroke="#C8352E" strokeWidth={5} />}</g>);
      return <g>{box(-250, -160, 260, 160, 0)}{box(20, -190, 230, 190, 1)}{box(-180, -320, 220, 160, 2)}{box(60, -330, 150, 140, 3)}</g>;
    } },
  suitcases: { d: "suitcases and a travel bag stacked by the door (travel, leaving home, arriving)", r: "",
    g: { w: 360, h: 380 },
    b: (_t, v) => {
      const a = pick(v, ["#C8352E", "#3D6B8F", "#2F3640", "#E7C46A"]), b = pick(v, ["#7C9A6A", "#B08A60", "#8E6FA0"], 1);
      return (
        <g>
          {rep([-100, 40], (x) => <circle cx={x} cy={-12} r={12} fill={DARK} />)}
          {Box(-130, -280, 200, 268, a, { rx: 22 })}{rep([-80, -30, 20], (x) => L(`M ${x} -270 L ${x} -22`, 3, dk(a, 0.25)))}
          {Rod(-60, -280, -60, -360, METAL_D, 7)}{Rod(0, -280, 0, -360, METAL_D, 7)}{Rod(-66, -360, 6, -360, DARK, 12)}
          {Box(70, -160, 120, 160, b, { rx: 14 })}<path d="M 90 -160 Q 130 -210 170 -160" fill="none" stroke={INK} strokeWidth={10} />
          <rect x={-100} y={-200} width={60} height={40} rx={6} fill={WHITE} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "wall-tv": { d: "flat TV mounted on the living-room wall above a low cabinet", r: "beside",
    g: { w: 620, h: 720 },
    b: (t, v) => {
      const w = pick(v, ["#8A6A4A", "#E9E1D0", "#3A3F47"]), scr = pick(v, ["#5E8FB8", "#7FA07A", "#D98E6A"], 1);
      return (
        <g>
          {Box(-300, -150, 600, 150, w, { grain: w === "#8A6A4A" ? "h" : undefined })}
          {rep([-150, 0, 150], (x) => <rect x={x - 66} y={-126} width={132} height={100} rx={6} fill="none" stroke={dk(w, 0.3)} strokeWidth={4} />)}
          {Box(-250, -640, 500, 290, "#1E232A", { rx: 10 })}
          <rect x={-232} y={-622} width={464} height={254} fill={scr} />
          <path d={`M -232 -460 Q ${-120 + 40 * Math.sin(t)} -520 0 -480 T 232 -500 L 232 -368 L -232 -368 Z`} fill={dk(scr, 0.2)} />
          {Glint(-200, -580, 0.8)}
          {P("M 220 -150 Q 210 -220 240 -260 Q 270 -220 260 -150 Z", "#5FA34A", 5)}
        </g>
      );
    } },
  "window-blinds": { d: "office window with half-open horizontal blinds and city light behind", r: "noblock",
    g: { w: 460, h: 860 },
    b: (_t, v, night) => {
      const sky = night ? "#182244" : pick(v, ["#BFE3F0", "#F2C9A0", "#2E3A5A"]);
      return (
        <g>
          {Box(-230, -860, 460, 520, "#E9E1D0", { flat: true })}
          <rect x={-200} y={-830} width={400} height={460} fill={sky} {...s} strokeWidth={5} />
          {rep([-160, -60, 60, 150], (x, i) => <rect x={x} y={-370 - 90 - i * 40} width={70} height={90 + i * 40} fill={night ? "#10162E" : dk(sky, 0.35)} />)}
          {rep(range(13), (i) => <rect x={-200} y={-830 + i * 22} width={400} height={14} fill="#F4F1EA" stroke={INK} strokeWidth={2.5} />)}
          {L("M 170 -830 L 170 -500", 3)}
          {Box(-240, -370, 480, 24, "#F4F1EA", { flat: true, sw: 5 })}
        </g>
      );
    } },
  "coffee-corner": { d: "office pantry corner: coffee machine and paper cups on a small counter", r: "counter",
    g: { w: 420, h: 520, seat: 150 },
    b: (t) => (
      <g>
        {Box(-200, -260, 400, 260, "#E9E1D0")}{rep([-100, 100], (x) => <rect x={x - 80} y={-230} width={160} height={200} rx={6} fill="none" stroke={dk("#E9E1D0", 0.25)} strokeWidth={4} />)}
        {Box(-210, -280, 420, 24, "#5A5F66", { rx: 4 })}
        {Box(-150, -480, 160, 200, DARK, { rx: 12 })}<rect x={-120} y={-450} width={100} height={40} rx={6} fill="#7FC8F0" />
        {Rod(-70, -380, -70, -350, STEEL, 8)}{Shape("M -96 -310 L -44 -310 L -48 -280 L -92 -280 Z", WHITE)}
        <path d={`M -70 -320 q ${6 * Math.sin(t * 3)} -20 0 -40`} stroke="#E4E4E4" strokeWidth={5} fill="none" opacity={0.7} />
        {rep(range(4), (i) => Shape(`M ${70 + (i % 2) * 6} ${-280 - i * 24} L ${110 - (i % 2) * 6} ${-280 - i * 24} L ${106} ${-304 - i * 24} L ${74} ${-304 - i * 24} Z`, WHITE, { sw: 4 }))}
      </g>
    ) },
  "bus-shelter-bench": { d: "city bus shelter with a glass back, a bench and a route map (wait / sit there)", r: "seat seat_front blocking",
    g: { w: 820, h: 760, seat: 120 },
    b: (_t, v) => {
      const acc = pick(v, ["#2E7D6B", "#C8352E", "#3D6B8F", "#D9A93B"]);
      return (
        <g>
          {rep([-380, 380], (x) => Rod(x, 0, x, -700, METAL_D, 16))}
          {Box(-370, -680, 740, 520, GLASS, { flat: true, sw: 5 })}
          <path d="M -300 -660 L -200 -200 M -120 -660 L -60 -360" stroke="#FFFFFF" strokeWidth={10} opacity={0.5} strokeLinecap="round" />
          {Box(160, -620, 180, 260, WHITE, { rx: 6, sw: 5 })}{rep(range(4), (i) => <circle cx={190 + i * 40} cy={-500 + (i % 2) * 30} r={9} fill={acc} />)}<path d="M 190 -500 L 230 -470 L 270 -500 L 310 -470" stroke={acc} strokeWidth={5} fill="none" />
          {Shape("M -420 -720 L 420 -720 L 400 -680 L -400 -680 Z", acc)}
          {Box(-300, -134, 440, 26, "#8A6A4A", { rx: 6, grain: "h" })}{rep([-260, 100], (x) => Rod(x, -110, x, 0, METAL_D, 10))}
          {Tuft(-420)}{Tuft(410, 0.9)}
        </g>
      );
    } },
  "delivery-scooter": { d: "delivery scooter with a big food box on the back, parked", r: "seat seat_front ride",
    g: { w: 560, h: 520, seat: 260 },
    b: (_t, v) => {
      const c = pick(v, ["#2E9A5A", "#E8893A", "#C8352E", "#3D6B8F"]);
      return (
        <g>
          {rep([-190, 190], (x) => <g><circle cx={x} cy={-70} r={70} fill={DARK} {...s} /><circle cx={x} cy={-70} r={26} fill={STEEL} {...s} strokeWidth={4} /></g>)}
          {Shape("M -230 -130 Q -240 -220 -150 -240 L 40 -240 L 120 -110 L 190 -110 L 200 -80 L -200 -80 Z", lt(c, 0.05), { hi: "M -216 -150 Q -220 -206 -150 -224" })}
          {Shape("M -170 -270 L 20 -270 L 14 -240 L -164 -240 Z", DARK)}
          {Rod(120, -110, 190, -370, METAL_D, 12)}{Rod(160, -380, 240, -380, DARK, 14)}{C(222, -330, 16, "#FFE28A", 4)}
          {Box(-290, -500, 230, 210, c, { rx: 14 })}<rect x={-260} y={-460} width={170} height={60} rx={8} fill={WHITE} opacity={0.9} {...s} strokeWidth={4} />
          <path d="M -230 -430 L -120 -430" stroke={c} strokeWidth={10} strokeLinecap="round" />
        </g>
      );
    } },
  "hospital-bench": { d: "row of joined waiting-room chairs (hospital, airport, police station)", r: "seat seat_front chair blocking",
    g: { w: 700, h: 300, seat: 125 },
    b: (_t, v) => {
      const c = pick(v, ["#3D6B8F", "#5E7A6A", "#C8352E", "#8A9AA8"]);
      return (
        <g>
          {Rod(-320, -60, 320, -60, METAL_D, 14)}{rep([-260, 260], (x) => <g>{Rod(x, -60, x - 30, 0, METAL_D, 10)}{Rod(x, -60, x + 30, 0, METAL_D, 10)}</g>)}
          {rep([-230, 0, 230], (x) => <g>
            {Shape(`M ${x - 100} -280 Q ${x} -300 ${x + 100} -280 L ${x + 96} -150 L ${x - 96} -150 Z`, c, { hi: `M ${x - 84} -270 Q ${x} -286 ${x + 84} -270` })}
            {Box(x - 104, -150, 208, 34, lt(c, 0.06), { rx: 12 })}{Rod(x, -116, x, -66, METAL_D, 10)}</g>)}
        </g>
      );
    } },
  "rice-shop-front": { d: "small family shop front with a rolled-up shutter, sacks of rice and a hand-written sign (Vietnamese street)", r: "bg_furniture blocking",
    g: { w: 820, h: 820 },
    b: (_t, v) => {
      const wall = pick(v, ["#E6C77A", "#D9A3A0", "#A8C9B8", "#E9E1D0"]);
      return (
        <g>
          {Box(-410, -820, 820, 820, wall, { flat: true })}
          {Box(-370, -620, 740, 620, "#3A2E28", { flat: true })}
          <rect x={-370} y={-680} width={740} height={60} fill={METAL_D} {...s} />{rep(range(5), (i) => L(`M -370 ${-670 + i * 12} L 370 ${-670 + i * 12}`, 2, "#4A4F57"))}
          {Box(-300, -800, 600, 110, "#C8352E", { rx: 6 })}<path d="M -240 -760 q 40 -20 80 0 t 80 0 m 40 0 q 40 -20 80 0 t 80 0" fill="none" stroke="#FFD43B" strokeWidth={12} strokeLinecap="round" />
          {rep([-280, -160, -40], (x, i) => <g>{Shape(`M ${x - 54} 0 Q ${x - 64} -110 ${x - 40} -150 L ${x + 40} -150 Q ${x + 64} -110 ${x + 54} 0 Z`, "#EFE6D2", { hi: `M ${x - 44} -20 Q ${x - 50} -100 ${x - 30} -136` })}<ellipse cx={x} cy={-150} rx={40} ry={12} fill="#F8F4EA" {...s} strokeWidth={4} />{rep(range(6), (k) => <circle cx={x - 20 + k * 8} cy={-152 + (k % 2) * 4} r={3} fill="#D9CDB4" />)}<path d={`M ${x - 30} -80 L ${x + 30} -80`} stroke={["#C8352E", "#2E7D6B", "#3D6B8F"][i]!} strokeWidth={8} /></g>)}
          {Box(80, -300, 240, 300, "#8A6A4A", { grain: "h" })}{rep([-260, -180, -100], (y) => <rect x={96} y={y} width={208} height={56} rx={4} fill={lt("#8A6A4A", 0.2)} {...s} strokeWidth={3} />)}
          {Box(130, -470, 160, 110, CREAM, { sw: 5, flat: true })}<path d="M 150 -430 q 30 -14 60 0 t 60 0 M 150 -400 q 30 -14 60 0" fill="none" stroke={INK} strokeWidth={5} />
        </g>
      );
    } },
};
void Glow; void Rivet; void thin; void Tuft;
