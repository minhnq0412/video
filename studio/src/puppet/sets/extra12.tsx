/** Twelfth batch (2026-12-13): weather / time-of-day street life and the "stingy old man" comedy kit — pieces that move
 *  with the wind (clothesline, wind chime, weather vane, kite), glow at night (street light, coal stove) or drip in the
 *  rain (tin eave), plus Vietnamese pavement furniture (plastic table, bia hơi set, market scale). Drawn with mat.tsx. */
import React from "react";
import { CREAM, DARK, GOLD, INK, LEAF, LEAF_D, METAL, METAL_D, type PropDef, RED, Steam, WHITE, WOOD, WOOD_D, YELLOW, rep, range, s, thin } from "./kit";
import { Box, Glint, Glow, Rod, Shape, Stitch, Tuft, dk, lt, pick } from "./mat";

const PLASTIC = ["#2F7FD0", "#D23A3A", "#2FA36B", "#F0B429"] as const;
const SHIRTS = ["#E8893A", "#3D6B8F", "#F4F1EA", "#C8352E", "#7C9A6A", "#F07A8C", "#D9B45A"] as const;
const sway = (t: number, k = 1, ph = 0) => Math.sin(t * 1.7 + ph) * k + Math.sin(t * 3.1 + ph * 2) * k * 0.35;

export const EXTRA12: Record<string, PropDef> = {
  "piggy-bank": { d: "ceramic piggy bank with a coin slot (heo đất), sits on a table or the floor", r: "",
    g: { w: 200, h: 170 },
    b: (_t, v) => {
      const c = pick(v, ["#F07A8C", "#E8B04A", "#D8402F"]);
      return (
        <g>
          {rep([-50, 40], (x) => Box(x - 14, -40, 28, 40, dk(c, 0.15), { rx: 6, sw: 5 }))}
          {Shape("M -90 -80 Q -90 -150 0 -150 Q 90 -150 92 -80 Q 92 -30 0 -30 Q -90 -30 -90 -80 Z", c, { hi: lt(c, 0.4) })}
          <ellipse cx={100} cy={-92} rx={18} ry={22} fill={lt(c, 0.2)} {...s} strokeWidth={5} />
          <circle cx={96} cy={-96} r={4} fill={INK} /><circle cx={106} cy={-88} r={4} fill={INK} />
          <path d="M 40 -150 L 56 -176 L 66 -146" fill={c} {...s} strokeWidth={5} />
          <circle cx={58} cy={-112} r={7} fill={INK} />
          <rect x={-24} y={-154} width={48} height={10} rx={5} fill={INK} />
          <path d="M -92 -90 q -24 -6 -18 -26" fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
          {rep([-60, -20, 20], (x) => <path d={`M ${x} -130 q 16 -8 30 0`} {...thin} stroke={WHITE} strokeWidth={5} opacity={0.6} />)}
        </g>
      );
    } },
  "coin-jar": { d: "glass jar stuffed with coins and rolled banknotes, lid tied with string (hũ tiền tiết kiệm)", r: "",
    g: { w: 160, h: 230 },
    b: () => (
      <g>
        {Shape("M -64 -180 L 64 -180 Q 76 -150 70 -100 L 66 -10 Q 0 6 -66 -10 L -70 -100 Q -76 -150 -64 -180 Z", "#CFE6EE")}
        {rep(range(14), (i) => <ellipse cx={-48 + (i % 5) * 24 + (i > 9 ? 10 : 0)} cy={-26 - Math.floor(i / 5) * 22} rx={16} ry={7} fill={GOLD} {...s} strokeWidth={3} />)}
        {rep([-30, 14], (x, i) => <rect x={x} y={-130 + i * 10} width={20} height={56} rx={8} fill="#6FAE6A" {...s} strokeWidth={4} transform={`rotate(${i ? 18 : -14} ${x + 10} -100)`} />)}
        {Box(-70, -206, 140, 30, "#B5643C", { rx: 8, sw: 6 })}
        <path d="M -70 -186 Q 0 -170 70 -186" fill="none" stroke={CREAM} strokeWidth={6} />
        {Glint(-50, -150, 1)}
      </g>
    ) },
  "market-scale": { d: "spring dial market scale (cân đồng hồ) with a tray of produce", r: "",
    g: { w: 240, h: 280 },
    b: (_t, v) => (
      <g>
        {Box(-80, -150, 160, 150, pick(v, ["#C8352E", "#2F7FD0", "#2FA36B"]), { rx: 14 })}
        <circle cx={0} cy={-80} r={54} fill={WHITE} {...s} />
        {rep(range(12), (i) => { const a = (i / 12) * Math.PI * 2; return <path d={`M ${44 * Math.sin(a)} ${-80 - 44 * Math.cos(a)} L ${50 * Math.sin(a)} ${-80 - 50 * Math.cos(a)}`} stroke={INK} strokeWidth={4} />; })}
        <path d="M 0 -80 L 26 -112" stroke={RED} strokeWidth={6} strokeLinecap="round" /><circle cx={0} cy={-80} r={6} fill={INK} />
        {Rod(0, -150, 0, -176, METAL_D, 14)}
        <path d="M -110 -176 L 110 -176 Q 96 -206 0 -210 Q -96 -206 -110 -176 Z" fill={METAL} {...s} />
        {rep([-60, -20, 24, 64], (x, i) => <circle cx={x} cy={-210 - (i % 2) * 14} r={24} fill={pick(i, ["#E8893A", "#D8402F", "#9CC24A", "#F2C94C"])} {...s} strokeWidth={5} />)}
      </g>
    ) },
  "cash-register": { d: "old shop cash register with a pull-out money drawer", r: "",
    g: { w: 260, h: 230 },
    b: (t) => {
      const open = Math.max(0, Math.sin(t * 0.8)) * 40;
      return (
        <g>
          {Box(-120, -70, 240, 70, "#5A6270", { rx: 8 })}
          {Box(-110 + 0, -54 + 0, 220, 40, "#3A3F47", { rx: 4, sw: 5 })}
          <g transform={`translate(0 ${open * 0.25})`}>{Box(-100, -40 + open * 0.2, 200, 30, "#B9C2CB", { rx: 4, sw: 5 })}
            {rep([-60, 0, 60], (x) => <rect x={x - 22} y={-36 + open * 0.2} width={44} height={14} fill="#6FAE6A" {...s} strokeWidth={3} />)}</g>
          {Shape("M -110 -70 L -90 -180 L 110 -180 L 120 -70 Z", "#7A818C")}
          {rep(range(12), (i) => <rect x={-80 + (i % 4) * 44} y={-160 + Math.floor(i / 4) * 28} width={34} height={20} rx={5} fill={i === 11 ? RED : CREAM} {...s} strokeWidth={3} />)}
          {Box(-40, -228, 120, 48, DARK, { rx: 6, sw: 5 })}
          <text x={20} y={-196} textAnchor="middle" fontFamily="monospace" fontWeight={700} fontSize={26} fill="#7CFF8A">0.000</text>
        </g>
      );
    } },
  "plastic-table": { d: "low square plastic pavement table (bàn nhựa vỉa hè) with chopstick holder and iced tea glasses", r: "table table_set",
    g: { w: 380, h: 200, seat: 150, front: true },
    b: () => <g />,
    f: (_t, v) => {
      const c = pick(v, PLASTIC);
      return (
        <g>
          {rep([-150, 150], (x) => <path d={`M ${x} -170 L ${x * 1.04} 0`} stroke={INK} strokeWidth={26} strokeLinecap="round" />)}
          {rep([-150, 150], (x) => <path d={`M ${x} -170 L ${x * 1.04} 0`} stroke={c} strokeWidth={14} strokeLinecap="round" />)}
          {Box(-190, -190, 380, 30, c, { rx: 10 })}
          <path d="M -170 -176 L 170 -176" stroke={lt(c, 0.4)} strokeWidth={5} />
          {rep([-90, 60], (x) => <g>{Shape(`M ${x - 18} -260 L ${x + 18} -260 L ${x + 14} -190 L ${x - 14} -190 Z`, "#E9C27A")}
            <rect x={x - 14} y={-250} width={28} height={10} fill={WHITE} opacity={0.7} /></g>)}
          {Box(-20, -250, 30, 60, "#D9B45A", { rx: 4, sw: 5 })}
          {rep([-12, -4, 4], (x) => <path d={`M ${x} -250 L ${x} -290`} stroke={WOOD_D} strokeWidth={4} />)}
        </g>
      );
    } },
  "bia-hoi-set": { d: "bia hơi corner: low plastic table, beer glasses with foam, a tray of peanuts, keg on the side", r: "table table_set blocking",
    g: { w: 620, h: 300, seat: 150, front: true },
    b: () => (
      <g>
        {Box(160, -240, 130, 240, METAL, { rx: 20 })}
        {rep([-180, -110], (y) => <path d={`M 160 ${y} L 290 ${y}`} stroke={METAL_D} strokeWidth={8} />)}
        {Rod(230, -240, 230, -270, METAL_D, 12)}
      </g>
    ),
    f: (_t, v) => {
      const c = pick(v, PLASTIC, 2);
      return (
        <g>
          {rep([-240, 80], (x) => <path d={`M ${x} -170 L ${x} 0`} stroke={INK} strokeWidth={24} strokeLinecap="round" />)}
          {rep([-240, 80], (x) => <path d={`M ${x} -170 L ${x} 0`} stroke={c} strokeWidth={12} strokeLinecap="round" />)}
          {Box(-270, -190, 380, 28, c, { rx: 10 })}
          {rep([-220, -150, -20, 50], (x) => <g>{Shape(`M ${x - 22} -280 L ${x + 22} -280 L ${x + 18} -190 L ${x - 18} -190 Z`, "#F2B53A")}
            <path d={`M ${x - 24} -280 q 12 -16 24 -4 q 12 -14 24 4 Z`} fill={WHITE} {...s} strokeWidth={4} /></g>)}
          <ellipse cx={-85} cy={-200} rx={46} ry={12} fill={CREAM} {...s} strokeWidth={5} />
          {rep(range(7), (i) => <ellipse cx={-110 + i * 8} cy={-210 - (i % 2) * 6} rx={7} ry={5} fill="#C9874A" stroke={INK} strokeWidth={2} />)}
        </g>
      );
    } },
  "clothesline": { d: "washing line between two bamboo poles with shirts and trousers drying, swaying in the wind (dây phơi đồ)", r: "",
    g: { w: 760, h: 520 },
    b: (t, v) => (
      <g>
        {rep([-360, 360], (x) => Rod(x, 0, x, -470, "#C9B45A", 18))}
        <path d="M -360 -440 Q 0 -400 360 -440" fill="none" stroke={INK} strokeWidth={5} />
        {rep([-260, -130, 0, 130, 250], (x, i) => {
          const y = -440 + 40 * (1 - (x / 360) ** 2), a = sway(t, 6, i), c = pick((v ?? 0) + i, SHIRTS, i);
          return (
            <g transform={`translate(${x} ${y}) rotate(${a})`}>
              {i % 2 === 0
                ? Shape("M -56 0 L 56 0 L 84 30 L 66 50 L 50 38 L 48 150 L -48 150 L -50 38 L -66 50 L -84 30 Z", c)
                : Shape("M -40 0 L 40 0 L 46 180 L 10 180 L 0 60 L -10 180 L -46 180 Z", c)}
              {i % 2 === 0 && Stitch("M -40 40 L 40 40", lt(c, 0.5))}
              <rect x={-30} y={-10} width={10} height={20} fill={pick(i, ["#F0B429", "#2F7FD0", "#D23A3A"])} {...s} strokeWidth={3} />
              <rect x={20} y={-10} width={10} height={20} fill={pick(i, ["#2F7FD0", "#F0B429", "#D23A3A"])} {...s} strokeWidth={3} />
            </g>
          );
        })}
      </g>
    ) },
  "wind-chime": { d: "hanging glass wind chime (chuông gió / furin) with a paper strip, rings in the breeze", r: "",
    g: { w: 120, h: 300 },
    b: (t) => {
      const a = sway(t, 10);
      return (
        <g transform="translate(0 -300)">
          <path d="M 0 0 L 0 40" stroke={INK} strokeWidth={4} />
          <g transform={`translate(0 40) rotate(${a * 0.4})`}>
            {Shape("M -40 40 Q -40 0 0 0 Q 40 0 40 40 Z", "#BFE3F0")}
            {rep([-16, 0, 16], (x) => <circle cx={x} cy={18} r={6} fill={pick(x + 20, ["#F07A8C", "#5FA34A", "#3D6B8F"])} />)}
            <g transform={`rotate(${a})`}><path d="M 0 30 L 0 120" stroke={INK} strokeWidth={3} />
              <rect x={-18} y={120} width={36} height={110} fill={WHITE} {...s} strokeWidth={4} />
              <path d="M -8 140 L 8 140 M -8 160 L 6 160" {...thin} stroke="#C8352E" strokeWidth={3} /></g>
          </g>
        </g>
      );
    } },
  "weather-vane": { d: "rooster weather vane on a pole with N-S-E-W arms, turns with the wind", r: "",
    g: { w: 260, h: 760 },
    b: (t) => {
      const k = Math.cos(t * 0.6 + Math.sin(t * 1.3)) ;
      return (
        <g>
          {Rod(0, 0, 0, -640, METAL_D, 14)}
          <path d="M -110 -560 L 110 -560 M 0 -560 L 0 -560" stroke={INK} strokeWidth={8} />
          <text x={-128} y={-550} fontSize={34} fontWeight={800} fontFamily="sans-serif" fill={INK}>W</text>
          <text x={114} y={-550} fontSize={34} fontWeight={800} fontFamily="sans-serif" fill={INK}>E</text>
          <g transform={`translate(0 -660) scale(${k} 1)`}>
            {Shape("M -90 0 L 60 0 Q 90 -10 86 -46 Q 70 -80 40 -66 Q 30 -110 -10 -100 Q -30 -60 -20 -40 L -60 -40 Q -80 -70 -100 -40 Z", "#2A2E35", { hi: "#5A6270" })}
            <path d="M 60 -80 L 72 -96 L 80 -78" fill={RED} {...s} strokeWidth={4} />
            <path d="M -110 10 L 110 10" stroke={INK} strokeWidth={8} /><path d="M 110 10 L 90 -4 L 90 24 Z" fill={INK} />
          </g>
          <circle cx={0} cy={-650} r={10} fill={GOLD} {...s} strokeWidth={4} />
        </g>
      );
    } },
  "kite-flying": { d: "a diamond paper kite high on a long string from a stake in the ground, tail fluttering", r: "",
    g: { w: 600, h: 1100 },
    b: (t, v) => {
      const kx = 220 + sway(t, 30), ky = -1000 + sway(t, 20, 2), c = pick(v, ["#C8352E", "#F0B429", "#2F7FD0", "#2FA36B"]);
      return (
        <g>
          {Rod(-240, 0, -240, -60, WOOD_D, 12)}
          <path d={`M -240 -60 Q ${kx - 300} ${ky + 500} ${kx} ${ky + 60}`} fill="none" stroke={INK} strokeWidth={3} />
          <g transform={`translate(${kx} ${ky}) rotate(${sway(t, 8, 1)})`}>
            {Shape("M 0 -90 L 70 0 L 0 110 L -70 0 Z", c, { hi: lt(c, 0.4) })}
            <path d="M 0 -90 L 0 110 M -70 0 L 70 0" {...thin} />
            <path d={`M 0 110 q ${20 * Math.sin(t * 4)} 40 0 80 q ${-20 * Math.sin(t * 4 + 1)} 40 0 80 q ${16 * Math.sin(t * 4 + 2)} 40 0 80`} fill="none" stroke={INK} strokeWidth={4} />
            {rep([150, 230, 310], (y, i) => <path d={`M -16 ${y} L 0 ${y - 10} L 16 ${y} L 0 ${y + 10} Z`} fill={pick(i, [YELLOW, WHITE, "#F07A8C"])} {...s} strokeWidth={3} transform={`translate(${14 * Math.sin(t * 4 + i)} 0)`} />)}
          </g>
          {Tuft(-240, 1.2)}
        </g>
      );
    } },
  "street-light": { d: "modern curved street light on a tall pole, lit at night with a cone of light on the ground", r: "",
    g: { w: 360, h: 1150 },
    b: (_t, _v, night) => (
      <g>
        {night && <path d="M 160 -990 L 360 0 L -40 0 Z" fill="#FFE9A8" opacity={0.16} />}
        {night && Glow(160, -990, 220, "#FFE29A", 1.2)}
        {Rod(-60, 0, -60, -980, "#6A6F76", 26)}
        <path d="M -60 -980 Q -60 -1060 40 -1060 L 140 -1040" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d="M -60 -980 Q -60 -1060 40 -1060 L 140 -1040" fill="none" stroke="#6A6F76" strokeWidth={16} strokeLinecap="round" />
        {Shape("M 100 -1050 L 220 -1030 L 210 -1000 L 100 -1012 Z", "#5A6270")}
        <path d="M 110 -1004 L 206 -996" stroke={night ? "#FFF6C8" : "#DDE6EC"} strokeWidth={10} strokeLinecap="round" />
        {Box(-90, -60, 60, 60, "#5A6270", { rx: 6, sw: 5 })}
      </g>
    ) },
  "tin-eave": { d: "corrugated tin roof eave on wooden posts with a gutter; drips water when it rains (mái tôn hiên nhà)", r: "blocking",
    g: { w: 820, h: 600, cover: true },
    b: (t, v) => {
      const c = pick(v, ["#8AA1B1", "#A9553E", "#4F7A9A"]);
      return (
        <g>
          {rep([-360, 360], (x) => Rod(x, 0, x, -480, WOOD, 22))}
          {Shape("M -410 -540 L 410 -540 L 430 -460 L -430 -460 Z", c)}
          {rep(range(16), (i) => <path d={`M ${-400 + i * 53} -538 L ${-418 + i * 56} -462`} stroke={dk(c, 0.25)} strokeWidth={6} />)}
          {Box(-440, -470, 880, 22, METAL, { rx: 10, sw: 5 })}
          {rep(range(9), (i) => { const x = -400 + i * 100 + ((i * 37) % 30), p = ((t * 1.6 + i * 0.37) % 1);
            return <g opacity={0.8}><ellipse cx={x} cy={-440 + p * 440} rx={5} ry={12} fill="#BFE3F0" stroke={INK} strokeWidth={2} /></g>; })}
        </g>
      );
    } },
  "coal-stove": { d: "honeycomb coal briquette stove (bếp than tổ ong) glowing red, a kettle steaming on top", r: "beside",
    g: { w: 220, h: 330 },
    b: (t) => (
      <g>
        {Glow(0, -120, 130, "#FF7A3A", 0.7 + 0.15 * Math.sin(t * 5))}
        {Box(-80, -150, 160, 150, "#B9C2CB", { rx: 12 })}
        <rect x={-36} y={-84} width={72} height={50} rx={8} fill="#2A1A14" {...s} strokeWidth={5} />
        {rep(range(6), (i) => <circle cx={-22 + (i % 3) * 22} cy={-68 + Math.floor(i / 3) * 20} r={6} fill="#FF5A2A" opacity={0.6 + 0.4 * Math.sin(t * 6 + i)} />)}
        {Box(-94, -166, 188, 18, METAL_D, { rx: 6, sw: 5 })}
        {Shape("M -60 -166 Q -70 -250 0 -256 Q 70 -250 60 -166 Z", "#C9A06A", { hi: "#E9C98A" })}
        <path d="M 58 -210 L 104 -236" stroke={INK} strokeWidth={14} strokeLinecap="round" /><path d="M 58 -210 L 104 -236" stroke="#C9A06A" strokeWidth={6} strokeLinecap="round" />
        <path d="M -40 -250 Q 0 -300 40 -250" fill="none" stroke={INK} strokeWidth={7} />
        {Steam(t, 104, -250, 0.9)}
      </g>
    ) },
  "rice-drying-mat": { d: "big round bamboo winnowing trays of rice / chilli drying in the sun on the yard (nong nia phơi)", r: "",
    g: { w: 700, h: 110 },
    b: (_t, v) => (
      <g>
        {rep([-200, 190], (x, i) => <g>
          <ellipse cx={x} cy={-30} rx={170} ry={44} fill="#C9A86A" {...s} />
          <ellipse cx={x} cy={-34} rx={140} ry={32} fill={pick((v ?? 0) + i, ["#E8C547", "#D8402F", "#F2E2B0"], i)} {...s} strokeWidth={4} />
          {rep(range(5), (k) => <path d={`M ${x - 120 + k * 60} -48 q 10 8 20 0`} {...thin} strokeWidth={3} opacity={0.5} />)}
        </g>)}
      </g>
    ) },
  "flower-balcony": { d: "balcony railing with a row of flower pots and hanging plants", r: "",
    g: { w: 700, h: 420 },
    b: (t, v) => (
      <g>
        {Box(-350, -60, 700, 60, "#E6D3B0", { rx: 4 })}
        {rep(range(8), (i) => <g>{Shape(`M ${-310 + i * 88} -60 L ${-270 + i * 88} -60 L ${-266 + i * 88} -200 L ${-314 + i * 88} -200 Z`, "#7A818C", { sw: 5 })}</g>)}
        {Box(-360, -214, 720, 20, "#5A6270", { rx: 8, sw: 5 })}
        {rep([-260, -90, 80, 240], (x, i) => <g>
          {Shape(`M ${x - 44} -214 L ${x + 44} -214 L ${x + 34} -280 L ${x - 34} -280 Z`, pick(i, ["#B5643C", "#C9874A", "#8C6E9A"]), { sw: 5 })}
          {rep([-1, 0, 1], (d) => <circle cx={x + d * 30} cy={-300 - (d === 0 ? 30 : 0)} r={32} fill={d === 0 ? LEAF_D : LEAF} {...s} strokeWidth={5} />)}
          {rep([-1, 1], (d) => <circle cx={x + d * 20} cy={-318} r={11} fill={pick((v ?? 0) + i + d, ["#F07A8C", YELLOW, RED, WHITE])} {...s} strokeWidth={3} />)}
        </g>)}
        {rep([-180, 160], (x, i) => <path d={`M ${x} -200 q ${sway(t, 8, i)} 60 ${sway(t, 14, i)} 140`} fill="none" stroke={LEAF_D} strokeWidth={10} strokeLinecap="round" />)}
      </g>
    ) },
  "tv-antenna": { d: "rooftop fishbone TV antenna on a mast with a sagging cable", r: "",
    g: { w: 360, h: 760 },
    b: () => (
      <g>
        {Rod(0, 0, 0, -700, METAL_D, 12)}
        <path d="M -160 -680 L 160 -680" stroke={INK} strokeWidth={10} />
        {rep(range(7), (i) => <path d={`M ${-140 + i * 46} -700 L ${-140 + i * 46} ${-660 + (i % 2) * 8} M ${-140 + i * 46} -680 L ${-140 + i * 46} ${-640 - i * 6}`} stroke={INK} strokeWidth={6} />)}
        <path d="M 0 -560 Q 80 -300 200 -40" fill="none" stroke={INK} strokeWidth={4} />
        {rep([-1, 1], (d) => <path d={`M 0 -500 L ${d * 140} 0`} stroke={INK} strokeWidth={3} />)}
      </g>
    ) },
  "sun-lounger": { d: "folding beach deck chair with striped canvas (ghế xếp bãi biển)", r: "seat seat_front",
    g: { w: 520, h: 300, seat: 110, spot: 40 },
    b: (_t, v) => {
      const c = pick(v, ["#2F7FD0", "#D23A3A", "#F0B429"]);
      return (
        <g>
          {rep([[-220, 0, 120, -160], [200, 0, -40, -260], [-200, 0, 180, -120]] as const, ([x0, y0, x1, y1]) => Rod(x0, y0, x1, y1, WOOD, 16))}
          {Shape("M -230 -130 L 120 -120 L 210 -280 L 160 -300 L 90 -160 L -230 -160 Z", c)}
          {rep([0, 1, 2], (i) => <path d={`M ${-200 + i * 90} -150 L ${-200 + i * 90 + 40} -150`} stroke={WHITE} strokeWidth={14} />)}
          {rep([0, 1], (i) => <path d={`M ${130 + i * 26} -170 L ${170 + i * 26} -250`} stroke={WHITE} strokeWidth={12} />)}
        </g>
      );
    } },
  "cooler-box": { d: "picnic ice cooler box with a handle, drinks inside (thùng đá)", r: "seat",
    g: { w: 260, h: 190, seat: 180 },
    b: (_t, v) => {
      const c = pick(v, ["#2F7FD0", "#D23A3A", "#2FA36B"]);
      return (
        <g>
          {Box(-120, -150, 240, 150, c, { rx: 18 })}
          {Box(-130, -180, 260, 40, WHITE, { rx: 14 })}
          <path d="M -60 -180 Q 0 -220 60 -180" fill="none" stroke={INK} strokeWidth={10} />
          {Stitch("M -100 -100 L 100 -100", lt(c, 0.5))}
          {Glint(-90, -130, 0.8)}
        </g>
      );
    } },
  "ledger-desk": { d: "old shopkeeper's low desk with an abacus, a fat account ledger and an ink pot (bàn sổ sách)", r: "lowtable table_set",
    g: { w: 460, h: 240, seat: 140, front: true },
    b: () => <g />,
    f: () => (
      <g>
        {Box(-220, -150, 440, 40, WOOD, { rx: 6, grain: "h" })}
        {rep([-200, 200], (x) => Box(x - 16, -112, 32, 112, WOOD_D, { sw: 5 }))}
        {Box(-190, -200, 170, 50, "#6E8FB5", { rx: 4, sw: 5 })}
        <path d="M -190 -176 L -20 -176" stroke={WHITE} strokeWidth={4} opacity={0.6} />
        {Box(20, -200, 180, 50, WOOD_D, { rx: 4, sw: 5 })}
        {rep(range(5), (r) => <g>{rep(range(7), (c) => <circle cx={36 + c * 24} cy={-192 + r * 9} r={5} fill={c % 3 ? RED : CREAM} stroke={INK} strokeWidth={1.5} />)}</g>)}
        <ellipse cx={-90} cy={-210} rx={26} ry={10} fill={DARK} {...s} strokeWidth={4} />
        <path d="M -80 -214 L -50 -270" stroke={WOOD_D} strokeWidth={6} />
      </g>
    ) },
  "rain-barrel-gutter": { d: "downpipe from the roof pouring into a water tank (bể hứng nước mưa)", r: "",
    g: { w: 300, h: 640 },
    b: (t) => (
      <g>
        {Rod(-60, -600, -60, -260, METAL, 26)}
        <path d="M -60 -260 Q -60 -220 -20 -220" fill="none" stroke={INK} strokeWidth={40} />
        <path d="M -60 -260 Q -60 -220 -20 -220" fill="none" stroke={METAL} strokeWidth={26} />
        {rep(range(3), (i) => { const p = (t * 2 + i / 3) % 1; return <ellipse cx={-14 + p * 10} cy={-220 + p * 70} rx={8} ry={14} fill="#BFE3F0" stroke={INK} strokeWidth={2} />; })}
        {Box(-130, -150, 260, 150, "#9AA0A6", { rx: 10 })}
        <ellipse cx={0} cy={-150} rx={130} ry={20} fill="#6FA9C8" {...s} strokeWidth={5} />
        {rep([-60, 60], (x) => <ellipse cx={x} cy={-150} rx={20 + 10 * ((t * 1.3 + x) % 1)} ry={4} fill="none" stroke={WHITE} strokeWidth={3} opacity={0.6} />)}
      </g>
    ) },
  "lucky-cat": { d: "beckoning lucky cat figurine waving its paw (mèo thần tài), on a shop counter", r: "",
    g: { w: 140, h: 190 },
    b: (t) => (
      <g>
        {Shape("M -60 0 Q -70 -80 -40 -100 L 40 -100 Q 70 -80 60 0 Z", WHITE)}
        <circle cx={0} cy={-130} r={46} fill={WHITE} {...s} />
        {rep([-1, 1], (d) => <path d={`M ${d * 40} -150 L ${d * 34} -190 L ${d * 14} -168`} fill={WHITE} {...s} strokeWidth={5} />)}
        <path d="M -20 -134 q 6 -6 12 0 M 8 -134 q 6 -6 12 0" {...thin} />
        <path d="M -40 -96 Q 0 -80 40 -96" fill="none" stroke={RED} strokeWidth={10} /><circle cx={0} cy={-86} r={9} fill={GOLD} {...s} strokeWidth={3} />
        <ellipse cx={-20} cy={-40} rx={22} ry={28} fill={GOLD} {...s} strokeWidth={4} />
        <g transform={`rotate(${-20 + 25 * Math.sin(t * 5)} 40 -110)`}><ellipse cx={46} cy={-150} rx={16} ry={30} fill={WHITE} {...s} strokeWidth={5} /></g>
      </g>
    ) },
  "sale-sign": { d: "hand-written cardboard sign on a stand (bảng giá / GIẢM GIÁ)", r: "",
    g: { w: 260, h: 380 },
    b: (_t, v) => (
      <g>
        {rep([-1, 1], (d) => <path d={`M 0 -330 L ${d * 110} 0`} stroke={INK} strokeWidth={14} />)}
        {rep([-1, 1], (d) => <path d={`M 0 -330 L ${d * 110} 0`} stroke={WOOD} strokeWidth={6} />)}
        {Shape("M -120 -340 L 120 -330 L 114 -140 L -116 -150 Z", "#D9B98A")}
        <text x={0} y={-270} textAnchor="middle" fontFamily="sans-serif" fontWeight={900} fontSize={56} fill={RED}>{pick(v, ["SALE", "-50%", "RẺ!", "0Đ"])}</text>
        <path d="M -80 -200 Q 0 -230 80 -200" fill="none" stroke={INK} strokeWidth={6} />
      </g>
    ) },
  "snow-pine": { d: "small pine tree heavy with snow (cây thông phủ tuyết)", r: "",
    g: { w: 380, h: 640, cover: true },
    b: () => (
      <g>
        {Box(-24, -100, 48, 100, WOOD_D, { sw: 5 })}
        {rep([[0, -620, 120], [0, -470, 160], [0, -300, 190]] as const, ([x, y, w]) => <g>
          {Shape(`M ${x} ${y} L ${x + w} ${y + 220} L ${x - w} ${y + 220} Z`, "#2F6B48")}
          <path d={`M ${x - w * 0.7} ${y + 150} Q ${x - w * 0.3} ${y + 180} ${x} ${y + 140} Q ${x + w * 0.4} ${y + 180} ${x + w * 0.75} ${y + 160} L ${x + w * 0.4} ${y + 80} L ${x} ${y + 30} L ${x - w * 0.4} ${y + 80} Z`} fill={WHITE} {...s} strokeWidth={5} />
        </g>)}
      </g>
    ) },
  "storm-shutter-window": { d: "house window with wooden shutters banging in a storm", r: "bg_furniture",
    g: { w: 420, h: 520 },
    b: (t, _v, night) => {
      const a = 30 + 25 * Math.sin(t * 3.2) * Math.sin(t * 0.9);
      return (
        <g>
          {Box(-130, -460, 260, 340, night ? "#FFD98A" : "#BFE3F0", { flat: true })}
          <path d="M 0 -460 L 0 -120 M -130 -290 L 130 -290" stroke={WOOD_D} strokeWidth={14} />
          {Box(-150, -130, 300, 24, WOOD, { rx: 4 })}
          <g transform={`translate(-130 -460) skewY(${-a * 0.1}) scale(${Math.cos((a * Math.PI) / 180)} 1)`}>{Box(-140, 0, 140, 340, "#4F7A6A", { sw: 6 })}
            {rep(range(8), (i) => <path d={`M -130 ${30 + i * 38} L -10 ${30 + i * 38}`} stroke={dk("#4F7A6A")} strokeWidth={6} />)}</g>
          <g transform={`translate(130 -460) scale(${0.9} 1)`}>{Box(0, 0, 140, 340, "#4F7A6A", { sw: 6 })}
            {rep(range(8), (i) => <path d={`M 10 ${30 + i * 38} L 130 ${30 + i * 38}`} stroke={dk("#4F7A6A")} strokeWidth={6} />)}</g>
        </g>
      );
    } },
};
