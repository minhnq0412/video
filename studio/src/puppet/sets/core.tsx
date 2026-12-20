/** Redrawn set pieces: the 47 original pieces of puppet/Props.tsx (and a few weak ones from sets/) drawn again with
 *  materials (sets/mat.tsx): lit edges, shaded sides, grain, stone courses, glows, and colour variants per seed v.
 *  Geometry (PROP_GEO), roles and the back / front split stay exactly as before, so staging does not change:
 *  only the drawing is replaced (Props.tsx SceneProp and sets/index.tsx look here first). */
import React from "react";
import { C, CLOTH, CREAM, E, Flame, GOLD, INK, L, METAL, METAL_D, P, R, Steam, WOOD, WOOD_D, WOOD_L, range, rep, s, thin } from "./kit";
import { Box, Candle, Glint, Glow, Rivet, Rod, Shape, Stitch, Stones, Tuft, Turned, dk, hash, lt, mix, pick } from "./mat";

export type Draw = (t: number, v?: number, night?: boolean) => React.ReactNode;
export type CoreDef = { b: Draw; f?: Draw };

const WOODS = ["#9A6A3C", "#8A5A32", "#A97B4A", "#7E5A3E", "#B08453"] as const;
const wood = (v?: number, salt = 0) => pick(v, WOODS, salt);
const FABRIC = ["#6E8FB5", "#C9874A", "#7C9A6A", "#B5574B", "#8E6FA0", "#D2B05A"] as const;

// ── beds & seats ─────────────────────────────────────────────────────────────
const bed: CoreDef = {
  b: (_t, v) => {
    const w = wood(v), quilt = pick(v, ["#8FB4D9", "#D98E6A", "#9BC08A", "#C9A3D1", "#E3C46A"], 1), q2 = dk(quilt, 0.18);
    return (
      <g>
        {Shape("M -380 0 L -380 -300 Q -380 -335 -345 -335 Q -330 -335 -322 -320 L -312 -300 L -312 0 Z", w, { hi: "M -368 -20 L -368 -296" })}
        <circle cx={-346} cy={-342} r={16} fill={lt(w, 0.15)} {...s} strokeWidth={5} />
        {Box(-372, -280, 52, 110, dk(w, 0.12), { rx: 6, sw: 4, flat: true })}
        {Box(312, -240, 68, 240, w, { rx: 8, grain: "v" })}
        <circle cx={346} cy={-250} r={15} fill={lt(w, 0.15)} {...s} strokeWidth={5} />
        {Box(-318, -122, 634, 50, dk(w, 0.1), { grain: "h" })}
        {Box(-320, -206, 640, 86, "#F1EADB", { rx: 16 })}
        {rep(range(5), (i) => L(`M ${-150 + i * 110} -196 L ${-150 + i * 110} -128`, 2.5, "#D9CDB4"))}
        <path d="M -312 -262 Q -306 -290 -240 -288 Q -170 -290 -160 -258 Q -156 -210 -170 -200 Q -240 -194 -306 -204 Q -320 -230 -312 -262 Z" fill="#FFFFFF" {...s} />
        <path d="M -270 -244 Q -240 -232 -210 -246" {...thin} strokeWidth={3} opacity={0.5} />
        <path d="M -150 -214 Q 80 -224 326 -212 L 330 -112 Q 100 -100 -140 -116 Q -160 -164 -150 -214 Z" fill={quilt} />
        {rep(range(4), (i) => <rect x={-110 + i * 110} y={-206 + (i % 2) * 44} width={110} height={44} fill={q2} opacity={0.45} />)}
        {Stitch("M -140 -168 Q 90 -176 328 -166")}
        <path d="M -150 -214 Q -80 -232 -40 -214 Q -90 -196 -150 -190 Z" fill={lt(quilt, 0.3)} {...s} strokeWidth={5} />
        <path d="M -150 -214 Q 80 -224 326 -212 L 330 -112 Q 100 -100 -140 -116 Q -160 -164 -150 -214 Z" fill="none" {...s} />
      </g>
    );
  },
};
const chair: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 2), cush = pick(v, FABRIC, 3);
    return (
      <g>
        {Rod(-96, -400, -92, 0, dk(w, 0.08), 22)}{Rod(96, -400, 92, 0, dk(w, 0.08), 22)}
        {Shape("M -112 -408 Q 0 -440 112 -408 L 112 -370 Q 0 -398 -112 -370 Z", w, { hi: "M -96 -396 Q 0 -424 96 -396" })}
        {rep([-56, 0, 56], (x) => Rod(x, -372, x, -150, lt(w, 0.05), 12))}
        {Rod(-92, -40, 92, -40, dk(w, 0.15), 10)}
        {Box(-128, -140, 256, 34, w, { rx: 8, grain: "h" })}
        <path d="M -116 -142 Q 0 -166 116 -142 Q 110 -126 0 -128 Q -110 -126 -116 -142 Z" fill={cush} {...s} strokeWidth={5} />
        {Turned(-104, -106, 0, w, 16)}{Turned(104, -106, 0, w, 16)}
      </g>
    );
  },
};
const stool: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 4);
    return (
      <g>
        {Rod(0, -110, 0, -6, dk(w, 0.25), 14)}
        {Rod(-70, -108, -96, 0, w, 16)}{Rod(70, -108, 96, 0, w, 16)}
        {Rod(-82, -48, 82, -48, dk(w, 0.15), 9)}
        <ellipse cx={0} cy={-112} rx={108} ry={20} fill={dk(w, 0.15)} {...s} />
        <ellipse cx={0} cy={-124} rx={108} ry={20} fill={w} {...s} />
        <path d="M -60 -128 Q 0 -138 60 -128" fill="none" stroke={lt(w, 0.4)} strokeWidth={5} strokeLinecap="round" />
        <path d="M -30 -122 Q 10 -118 40 -124" fill="none" stroke={dk(w, 0.4)} strokeWidth={2.5} opacity={0.5} />
      </g>
    );
  },
};
const bench: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 5);
    const leg = (x: number) => Shape(`M ${x - 34} -100 L ${x + 34} -100 L ${x + 40} 0 L ${x + 12} 0 Q ${x} -26 ${x - 12} 0 L ${x - 40} 0 Z`, dk(w, 0.06), { hi: `M ${x - 26} -92 L ${x - 32} -10` });
    return (
      <g>
        {leg(-226)}{leg(226)}
        {Rod(-200, -52, 200, -52, dk(w, 0.15), 12)}
        {Box(-284, -132, 568, 36, w, { rx: 8, grain: "h" })}
        {rep([-284, 278], (x) => <g opacity={0.6}>{rep([8, 18], (r) => <ellipse cx={x + 3} cy={-114} rx={2.5} ry={r * 0.6} fill="none" stroke={INK} strokeWidth={2} />)}</g>)}
        {rep([-150, 60, 200], (x) => <circle cx={x} cy={-114} r={4} fill={METAL_D} />)}
      </g>
    );
  },
};
const sofa: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#6E8FB5", "#C98B4E", "#7FA07A", "#B5574B", "#8C7AA8", "#D8B25C"], 6), cd = dk(c, 0.16), cl = lt(c, 0.18);
    return (
      <g>
        {Box(-318, -304, 636, 196, c, { rx: 50 })}
        {rep([-150, 150], (x) => <path d={`M ${x} -296 Q ${x + 4} -200 ${x} -150`} {...thin} stroke={cd} strokeWidth={5} />)}
        {Box(-300, -170, 296, 74, cl, { rx: 26 })}{Box(4, -170, 296, 74, cl, { rx: 26 })}
        {rep([-344, 254], (x) => <g>{Box(x, -236, 90, 196, c, { rx: 40 })}<ellipse cx={x + 45} cy={-226} rx={42} ry={18} fill={cl} {...s} strokeWidth={5} /></g>)}
        {Shape("M 150 -250 Q 200 -280 250 -248 Q 262 -200 236 -170 Q 190 -160 150 -180 Q 136 -220 150 -250 Z", pick(v, ["#E7C46A", "#E58FA0", "#F4F1EA", "#9BC08A"], 7))}
        {rep([-270, 270], (x) => Rod(x, -40, x + (x < 0 ? -8 : 8), 0, WOOD_D, 12))}
      </g>
    );
  },
};
const throne: CoreDef = {
  b: (_t, v) => {
    const vel = pick(v, ["#8E1E1E", "#2E4A8C", "#2F6B4A", "#5A2A6E"], 8), g = GOLD, gd = dk(GOLD, 0.25);
    return (
      <g>
        {Shape("M -158 -250 L -158 -600 Q -158 -660 -100 -672 Q 0 -720 100 -672 Q 158 -660 158 -600 L 158 -250 Z", g, { hi: "M -142 -270 L -142 -596 Q -140 -640 -96 -654" })}
        <path d="M -124 -262 L -124 -590 Q -120 -630 -80 -640 Q 0 -680 80 -640 Q 120 -630 124 -590 L 124 -262 Z" fill={vel} {...s} strokeWidth={5} />
        {rep(range(12), (i) => { const cx = -80 + (i % 4) * 54, cy = -560 + Math.floor(i / 4) * 90; return <g><path d={`M ${cx} ${cy - 30} L ${cx + 27} ${cy} L ${cx} ${cy + 30} L ${cx - 27} ${cy}`} fill="none" stroke={dk(vel, 0.3)} strokeWidth={3} /><circle cx={cx} cy={cy} r={5} fill={g} /></g>; })}
        {P("M -40 -700 L -20 -750 L 0 -716 L 20 -750 L 40 -700 Q 0 -688 -40 -700 Z", g)}<circle cx={0} cy={-724} r={9} fill="#C8352E" {...s} strokeWidth={4} />
        {Box(-176, -286, 352, 58, lt(vel, 0.1), { rx: 22 })}
        {rep([-1, 1], (k) => <g>{Rod(k * 168, -340, k * 168, -230, g, 26)}<circle cx={k * 168} cy={-344} r={26} fill={g} {...s} /><circle cx={k * 168} cy={-344} r={10} fill={gd} /></g>)}
        {Box(-164, -228, 328, 200, dk(vel, 0.12))}
        <rect x={-120} y={-196} width={240} height={130} rx={14} fill="none" stroke={g} strokeWidth={8} />
        <path d="M -60 -130 Q 0 -170 60 -130 Q 0 -100 -60 -130 Z" fill={g} {...s} strokeWidth={4} />
        {Box(-176, -28, 352, 28, g, { rx: 6 })}
        {rep([-150, 150], (x) => <ellipse cx={x} cy={-4} rx={26} ry={14} fill={gd} {...s} strokeWidth={5} />)}
      </g>
    );
  },
};
const cradle: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 9), bl = pick(v, ["#F2C6D0", "#BFD8EE", "#F4E3B0", "#CDE6C5"], 10);
    return (
      <g>
        {Shape("M -190 -24 Q 0 -70 190 -24 Q 196 -8 186 -2 Q 0 -46 -186 -2 Q -196 -8 -190 -24 Z", dk(w, 0.1))}
        {rep([-120, 120], (x) => Rod(x, -110, x + (x < 0 ? -14 : 14), -36, dk(w, 0.12), 14))}
        {Shape("M -196 -236 L 196 -236 L 166 -98 Q 0 -70 -166 -98 Z", w, { shade: "M -170 -120 Q 0 -92 170 -120 L 166 -98 Q 0 -70 -166 -98 Z", hi: "M -180 -226 L 186 -226" })}
        {rep(range(7), (i) => L(`M ${-150 + i * 50} -226 L ${-136 + i * 46} -104`, 3, dk(w, 0.35)))}
        {Shape("M -196 -236 Q -210 -330 -110 -330 Q -60 -326 -40 -236 Z", lt(w, 0.08), { hi: "M -182 -250 Q -186 -312 -116 -314" })}
        {Shape("M -40 -236 Q 40 -268 120 -244 Q 170 -232 196 -236 Q 150 -220 60 -224 Q 0 -222 -40 -236 Z", bl)}
        {Stitch("M -30 -240 Q 60 -256 180 -238", "#FFFFFF")}
      </g>
    );
  },
};

// ── tables, desks, counters ──────────────────────────────────────────────────
const table: CoreDef = {
  b: (_t, v) => { const w = wood(v, 11); return <g>{Rod(-196, -186, -196, -8, dk(w, 0.3), 14)}{Rod(196, -186, 196, -8, dk(w, 0.3), 14)}{Box(-250, -192, 500, 14, dk(w, 0.2), { flat: true, sw: 5 })}</g>; },
  f: (_t, v) => {
    const w = wood(v, 11);
    return (
      <g>
        {Box(-236, -178, 472, 30, dk(w, 0.08), { grain: "h", sw: 6 })}
        {Turned(-222, -150, 0, w, 18)}{Turned(222, -150, 0, w, 18)}
        {Box(-264, -208, 528, 32, w, { rx: 8, grain: "h" })}
      </g>
    );
  },
};
const desk: CoreDef = {
  b: (t, v) => {
    const shade = pick(v, ["#2F6B4A", "#8E1E1E", "#C9A23A", "#2E4A8C"], 12);
    return (
      <g>
        {Glow(196, -300, 120, "#FFE08A", 0.8 + 0.05 * Math.sin(t))}
        <ellipse cx={170} cy={-206} rx={44} ry={12} fill={GOLD} {...s} strokeWidth={5} />
        {Rod(170, -210, 150, -300, GOLD, 8)}{Rod(150, -300, 196, -338, GOLD, 8)}
        {Shape("M 150 -360 L 250 -330 L 236 -300 L 150 -326 Z", shade, { hi: "M 162 -346 L 236 -326" })}
        {rep([[-200, 70, "#C8352E"], [-190, 52, "#3D6B8F"], [-196, 40, "#E6B24A"]] as const, ([x, h, c], i) => Box(x + i * 4, -206 - (i + 1) * 20, 120 - i * 8, 20, c, { sw: 4, flat: true }))}
        <path d="M -40 -208 L 60 -214 L 66 -206 L -36 -202 Z" fill={CREAM} {...s} strokeWidth={4} />
        <ellipse cx={90} cy={-214} rx={18} ry={8} fill={INK} />
        <path d="M 84 -216 Q 96 -260 128 -296 Q 112 -250 92 -214 Z" fill="#F4F1EA" {...s} strokeWidth={4} />
      </g>
    );
  },
  f: (_t, v) => {
    const w = wood(v, 13), wd = dk(w, 0.1);
    return (
      <g>
        {Box(-266, -174, 196, 174, wd, { grain: "v" })}
        {rep([-160, -82], (y) => <g>{Box(-252, y, 168, 64, w, { rx: 6, sw: 5 })}<rect x={-188} y={y + 26} width={40} height={12} rx={6} fill={GOLD} {...s} strokeWidth={4} /></g>)}
        {Rod(236, -176, 236, 0, wd, 18)}
        {Box(-284, -208, 568, 34, w, { rx: 8, grain: "h" })}
      </g>
    );
  },
};
const counter: CoreDef = {
  b: (_t, v) => { const w = wood(v, 14); return <g>{Box(-350, -180, 700, 16, dk(w, 0.25), { flat: true, sw: 5 })}</g>; },
  f: (_t, v) => {
    const w = wood(v, 14), front = pick(v, ["#B08A60", "#8A6A4A", "#6E8A6A", "#A65B45"], 15);
    return (
      <g>
        {Box(-352, -140, 704, 140, front, { grain: "v" })}
        {rep([-262, -88, 88, 262], (x) => <g><rect x={x - 66} y={-118} width={132} height={92} rx={8} fill={dk(front, 0.12)} {...s} strokeWidth={4} /><path d={`M ${x - 56} -108 L ${x + 54} -108`} stroke={lt(front, 0.35)} strokeWidth={4} strokeLinecap="round" /></g>)}
        {Box(-374, -168, 748, 30, w, { rx: 8, grain: "h" })}
        <rect x={-352} y={-12} width={704} height={12} fill={dk(front, 0.35)} {...s} strokeWidth={4} />
      </g>
    );
  },
};
const stall: CoreDef = {
  b: (t, v) => {
    const c = pick(v, ["#D8352F", "#2E7D6B", "#E08A2E", "#3D6B8F", "#8E3B6E"], 16), c2 = "#F4F1EA", w = wood(v, 17);
    const sway = 3 * Math.sin(t * 1.3);
    return (
      <g>
        {Rod(-340, -700, -340, 0, w, 18)}{Rod(340, -700, 340, 0, w, 18)}
        {Rod(-330, -560, 330, -560, dk(w, 0.15), 8)}
        {rep([-250, -170, -90, 90, 170, 250], (x, i) => <g transform={`rotate(${sway * (i % 2 ? 1 : -1)} ${x} -560)`}>{L(`M ${x} -560 L ${x} -520`, 3)}
          {i % 3 === 0 ? <g>{E(x, -480, 30, 42, "#E8893A", 5)}{L(`M ${x - 14} -508 Q ${x} -470 ${x - 12} -446`, 3, dk("#E8893A", 0.3))}</g>
            : i % 3 === 1 ? <g>{rep([-14, 0, 14], (dx, k) => C(x + dx, -496 + k * 18, 18, "#7A2E6E", 4))}</g>
            : P(`M ${x - 26} -520 L ${x + 26} -520 L ${x + 16} -440 L ${x - 16} -440 Z`, "#D9B45A", 5)}</g>)}
        <path d="M -392 -724 L 392 -724 L 372 -592 Q 0 -566 -372 -592 Z" fill={c} />
        {rep([-300, -140, 20, 180], (x) => <path d={`M ${x} -724 L ${x + 80} -724 L ${x + 76} -586 Q ${x + 40} -580 ${x + 4} -588 Z`} fill={c2} />)}
        <path d="M -392 -724 L 392 -724 L 384 -690 L -384 -690 Z" fill="#FFFFFF" opacity={0.22} />
        {rep(range(10), (i) => <path d={`M ${-370 + i * 82} -590 q 41 32 82 0`} fill={i % 2 ? c2 : c} {...s} strokeWidth={5} />)}
        <path d="M -392 -724 L 392 -724 L 372 -592 Q 0 -566 -372 -592 Z" fill="none" {...s} />
        <path d="M -330 -582 L 330 -582 L 330 -548 L -330 -548 Z" fill="#000" opacity={0.16} />
      </g>
    );
  },
  f: (_t, v) => {
    const w = wood(v, 17);
    return (
      <g>
        {Box(-352, -136, 704, 136, dk(w, 0.05), { grain: "h" })}
        {rep([-176, 0, 176], (x) => Rod(x, -128, x, -6, dk(w, 0.25), 6))}
        {rep([[-260, "#E8893A"], [-90, "#C8352E"], [90, "#7FB069"], [260, "#E6B24A"]] as const, ([x, c], i) => (
          <g>{Shape(`M ${x - 76} -164 L ${x + 76} -164 L ${x + 64} -134 L ${x - 64} -134 Z`, "#C9A56A")}
            {rep(range(5), (k) => C(x - 48 + k * 24, -176 - (k % 2) * 14, 20, i % 2 ? c : lt(c, 0.08), 4))}</g>))}
        {Box(-372, -140, 744, 22, w, { rx: 6 })}
      </g>
    );
  },
};
const shelf: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 18);
    const item = (x: number, y: number, k: number) => {
      const kind = Math.floor(hash(k, 1) * 5), c = pick(k, ["#C8352E", "#3D6B8F", "#E6B24A", "#5FA34A", "#7A4E8C", "#D9853B", "#EDE0C2"], 2);
      if (kind === 0) return <g>{Shape(`M ${x - 26} ${y} L ${x - 26} ${y - 70} Q ${x - 26} ${y - 92} ${x - 10} ${y - 96} L ${x + 10} ${y - 96} Q ${x + 26} ${y - 92} ${x + 26} ${y - 70} L ${x + 26} ${y} Z`, "#A8D0C8", { hi: `M ${x - 16} ${y - 10} L ${x - 16} ${y - 70}` })}<rect x={x - 16} y={y - 112} width={32} height={18} rx={4} fill={c} {...s} strokeWidth={4} /></g>;
      if (kind === 1) return <g>{rep(range(4), (i) => Box(x - 40 + i * 20, y - 110 + (i % 2) * 10, 18, 110 - (i % 2) * 10, pick(k + i, ["#C8352E", "#3D6B8F", "#E6B24A", "#5FA34A", "#7A4E8C"], 3), { sw: 4, flat: true }))}</g>;
      if (kind === 2) return Shape(`M ${x - 40} ${y} Q ${x - 46} ${y - 60} ${x - 20} ${y - 78} L ${x + 20} ${y - 78} Q ${x + 46} ${y - 60} ${x + 40} ${y} Z`, "#B5643C", { hi: `M ${x - 30} ${y - 12} Q ${x - 34} ${y - 50} ${x - 16} ${y - 66}` });
      if (kind === 3) return <g>{Shape(`M ${x - 44} ${y} L ${x - 50} ${y - 56} L ${x + 50} ${y - 56} L ${x + 44} ${y} Z`, "#C9A56A")}{rep(range(3), (i) => L(`M ${x - 46} ${y - 14 - i * 14} L ${x + 46} ${y - 14 - i * 14}`, 2.5, "#8A6A3A"))}</g>;
      return <g>{E(x, y - 40, 40, 40, "#F4F1EA")}{rep([-20, 0, 20], (d) => L(`M ${x + d} ${y - 76} L ${x + d} ${y - 4}`, 2.5, "#5E8FB8"))}</g>;
    };
    return (
      <g>
        {Box(-230, -760, 460, 760, w, { grain: "v" })}
        <rect x={-206} y={-736} width={412} height={712} fill={dk(w, 0.35)} {...s} strokeWidth={4} />
        {rep([-560, -360, -160], (y, r) => <g>{rep([-140, -30, 80, 160].slice(0, r === 2 ? 3 : 4), (x, i) => item(x + (r === 2 ? 30 : 0), y, (r * 7 + i) * 13 + (v ?? 0)))}{Box(-212, y, 424, 20, lt(w, 0.05), { sw: 5, flat: true })}</g>)}
        {rep([-720, -680], (y, i) => item(-140 + i * 150, y + 120, 91 + i + (v ?? 0)))}
        {Box(-212, -40, 424, 20, lt(w, 0.05), { sw: 5, flat: true })}
      </g>
    );
  },
};

// ── doors, windows, walls ───────────────────────────────────────────────────
const door: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#8B5E34", "#3F6B5A", "#5A6E8C", "#8E3B2E", "#6E4524"], 19), fr = pick(v, ["#5A3A22", "#E9E1D0", "#3A3530"], 20);
    const panel = (x: number, y: number, w: number, h: number) => (
      <g><rect x={x} y={y} width={w} height={h} rx={6} fill={dk(c, 0.1)} {...s} strokeWidth={5} />
        <path d={`M ${x + 8} ${y + h - 8} L ${x + 8} ${y + 8} L ${x + w - 8} ${y + 8}`} fill="none" stroke={dk(c, 0.35)} strokeWidth={6} strokeLinecap="round" />
        <path d={`M ${x + 8} ${y + h - 8} L ${x + w - 8} ${y + h - 8} L ${x + w - 8} ${y + 8}`} fill="none" stroke={lt(c, 0.35)} strokeWidth={6} strokeLinecap="round" /></g>);
    return (
      <g>
        {Box(-152, -824, 304, 824, fr, { rx: 4 })}
        {Box(-122, -794, 244, 794, c, { grain: "v" })}
        {panel(-96, -756, 84, 280)}{panel(12, -756, 84, 280)}{panel(-96, -432, 84, 360)}{panel(12, -432, 84, 360)}
        <rect x={60} y={-446} width={28} height={70} rx={10} fill={GOLD} {...s} strokeWidth={4} />
        <circle cx={74} cy={-430} r={12} fill={lt(GOLD, 0.2)} {...s} strokeWidth={4} /><rect x={71} y={-402} width={6} height={14} rx={3} fill={INK} />
        {Box(-170, -16, 340, 16, "#B9B3A6", { flat: true, sw: 5 })}
      </g>
    );
  },
};
const gate: CoreDef = {
  b: (_t, v) => {
    const red = pick(v, ["#8E2B22", "#7A2E1E", "#2F4A3A"], 21), leaf = pick(v, ["#A0522D", "#8E3B2E", "#6E4524"], 22), roof = "#3E3A36";
    return (
      <g>
        {rep([-280, 280], (x) => <g>{Box(x - 40, -760, 80, 740, red, { grain: "v" })}{Box(x - 56, -40, 112, 40, "#9AA0A6", { flat: true })}</g>)}
        {Box(-244, -560, 488, 560, leaf, { grain: "v" })}
        {L("M 0 -560 L 0 0", 9)}
        {rep(range(5), (r) => rep([-180, -120, -60, 60, 120, 180], (x) => <circle cx={x} cy={-500 + r * 110} r={8} fill={GOLD} stroke={INK} strokeWidth={3} />))}
        {rep([-50, 50], (x) => <g><circle cx={x} cy={-300} r={14} fill={GOLD} {...s} strokeWidth={4} /><circle cx={x} cy={-270} r={22} fill="none" stroke={INK} strokeWidth={10} /><circle cx={x} cy={-270} r={22} fill="none" stroke={GOLD} strokeWidth={5} /></g>)}
        {Box(-300, -600, 600, 40, dk(red, 0.1))}
        {Shape("M -390 -740 Q -330 -700 -300 -700 L 300 -700 Q 330 -700 390 -740 L 340 -800 Q 0 -850 -340 -800 Z", roof, { hi: "M -320 -790 Q 0 -834 320 -790" })}
        {rep(range(13), (i) => L(`M ${-300 + i * 50} -704 L ${-292 + i * 49} -800`, 3, "#6A6560"))}
        {rep([-390, 390], (x) => P(`M ${x} -740 q ${x < 0 ? -26 : 26} -10 ${x < 0 ? -20 : 20} -44`, roof, 6))}
      </g>
    );
  },
};
const windowP: CoreDef = {
  b: (_t, v, night) => {
    const fr = pick(v, ["#9A6A3C", "#E9E1D0", "#3F6B5A", "#5A6E8C"], 23), cur = pick(v, ["#C8352E", "#E7C46A", "#9BC08A", "#F2C6D0", ""], 24);
    return (
      <g transform="translate(0 -420)">
        {Box(-174, -364, 348, 368, fr)}
        <rect x={-150} y={-340} width={300} height={320} fill={night ? "#182244" : "#BFE3F0"} {...s} strokeWidth={5} />
        {night ? (
          <g>
            {[[ -95, -280, 4 ], [ -35, -240, 3 ], [ 30, -295, 3.5 ], [ 95, -210, 3 ], [ -65, -135, 3.5 ], [ 60, -110, 3 ]].map(([sx, sy, sr], idx) => (
              <circle key={idx} cx={sx} cy={sy} r={sr} fill="#FFF6D0" opacity={0.85} />
            ))}
            <circle cx={88} cy={-275} r={26} fill="#FFF3C8" opacity={0.9} />
            <circle cx={98} cy={-282} r={22} fill="#182244" />
          </g>
        ) : (
          <>
            <path d="M -150 -340 L 150 -340 L 150 -200 Q 0 -260 -150 -150 Z" fill="#E4F4FA" opacity={0.75} />
            {Glint(-110, -250, 1.2)}{Glint(40, -120, 0.8)}
          </>
        )}
        {Rod(0, -340, 0, -20, fr, 10)}{Rod(-150, -180, 150, -180, fr, 10)}
        {cur && <g>{Shape("M -150 -340 Q -100 -250 -126 -150 Q -90 -90 -120 -20 L -150 -20 Z", cur)}{Shape("M 150 -340 Q 100 -250 126 -150 Q 90 -90 120 -20 L 150 -20 Z", cur)}
          {rep([-140, 140], (x) => L(`M ${x} -320 L ${x} -60`, 3, dk(cur, 0.3)))}</g>}
        {Box(-196, -20, 392, 34, lt(fr, 0.05))}
        <g transform="translate(110 -20)">{Shape("M -40 0 L -32 -60 L 32 -60 L 40 0 Z", "#B5643C")}<path d="M -20 -60 Q -30 -110 -6 -120 M 0 -60 Q 6 -120 30 -116 M 14 -60 Q 40 -90 50 -80" fill="none" stroke="#4F8F45" strokeWidth={10} strokeLinecap="round" />{C(-6, -122, 14, "#F07A8C", 4)}{C(30, -118, 12, "#FFD43B", 4)}</g>
      </g>
    );
  },
};
const wall: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#B5643C", "#A85A3A", "#C47A50", "#9AA0A6"], 25), seed = Math.floor(hash(v ?? 1, 2) * 999);
    return (
      <g>
        <rect x={-410} y={-330} width={820} height={330} fill={dk(c, 0.45)} />
        {Stones(-410, -330, 820, 330, c, { row: 55, minW: 90, maxW: 120, seed, rx: 3 })}
        {rep([[-250, -200], [140, -90]] as const, ([x, y]) => <rect x={x} y={y} width={90} height={46} fill={dk(c, 0.55)} stroke={INK} strokeWidth={3} />)}
        {Box(-420, -362, 840, 36, "#C9C3B6", { rx: 6 })}
        {L("M 60 -326 L 80 -280 L 66 -240 L 92 -196", 4)}
        <path d="M -400 -326 Q -360 -310 -320 -326 Q -300 -300 -270 -326" fill="#6E9A4E" {...s} strokeWidth={4} />
        {Tuft(-380)}{Tuft(250, 1.2)}{Tuft(390, 0.8)}
        <rect x={-410} y={-330} width={820} height={330} fill="none" {...s} />
      </g>
    );
  },
};
const fence: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#B07A44", "#9A8A70", "#C9B49A", "#F1ECE2"], 26);
    return (
      <g>
        {Rod(-400, -200, 400, -200, dk(c, 0.1), 18)}{Rod(-400, -90, 400, -90, dk(c, 0.1), 18)}
        {rep([-360, -270, -180, -90, 0, 90, 180, 270, 360], (x, i) => {
          const pc = [c, dk(c, 0.07), lt(c, 0.07)][i % 3]!, top = -262 + (i % 3) * 8 + (hash(v ?? 0, i) - 0.5) * 12;
          return <g>{Shape(`M ${x - 22} 0 L ${x - 22} ${top} L ${x} ${top - 32} L ${x + 22} ${top} L ${x + 22} 0 Z`, pc, { hi: `M ${x - 12} -8 L ${x - 12} ${top - 2}`, shade: `M ${x + 8} 0 L ${x + 8} ${top - 10} L ${x + 22} ${top} L ${x + 22} 0 Z` })}
            {rep([-200, -90], (y) => <circle cx={x} cy={y} r={4} fill={METAL_D} />)}</g>;
        })}
        {Tuft(-400)}{Tuft(-110, 1.1)}{Tuft(230, 0.9)}{Tuft(330, 1.2)}
      </g>
    );
  },
};
const pillar: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#E6DFD0", "#D9CDB4", "#C9C3B6", "#EDE6D6"], 27);
    return (
      <g>
        {Shape("M -58 -1040 Q -66 -560 -62 -70 L 62 -70 Q 66 -560 58 -1040 Z", c, { shade: "M 24 -1040 Q 30 -560 26 -70 L 62 -70 Q 66 -560 58 -1040 Z", hi: "M -46 -1030 Q -52 -560 -48 -80" })}
        {rep([-30, -6, 18, 40], (x) => L(`M ${x} -1030 Q ${x * 1.08} -560 ${x} -80`, 3, dk(c, 0.3)))}
        {Box(-84, -70, 168, 36, lt(c, 0.05), { rx: 10 })}{Box(-96, -36, 192, 36, c)}
        {Box(-80, -1070, 160, 30, lt(c, 0.05), { rx: 12 })}
        {Shape("M -104 -1070 Q -120 -1090 -100 -1104 L 100 -1104 Q 120 -1090 104 -1070 Z", c)}
        {rep([-1, 1], (k) => <g>{C(k * 92, -1084, 18, lt(c, 0.1), 5)}{C(k * 92, -1084, 7, dk(c, 0.3), 3)}</g>)}
        {Box(-110, -1130, 220, 28, lt(c, 0.08))}
      </g>
    );
  },
};
const stairs: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#C9C3B6", "#B9B3A6", "#C4A57E", "#A9A49A"], 28);
    return (
      <g>
        {rep(range(6), (i) => <g>
          {Box(-300 + i * 100, -80 * (i + 1), 600 - i * 100, 80, i % 2 ? dk(c, 0.05) : c, { sw: 6 })}
          <path d={`M ${-292 + i * 100} ${-80 * (i + 1) + 6} L ${292} ${-80 * (i + 1) + 6}`} stroke={lt(c, 0.45)} strokeWidth={6} strokeLinecap="round" />
          {rep([0.33, 0.7], (u, k) => L(`M ${-300 + i * 100 + (600 - i * 100) * (u + (hash(i, k) - 0.5) * 0.15)} ${-80 * (i + 1) + 8} l 0 72`, 3, dk(c, 0.35)))}
        </g>)}
        {Tuft(-290, 0.9)}{Tuft(-180, 0.7)}
      </g>
    );
  },
};

// ── containers & vehicles ───────────────────────────────────────────────────
const barrel: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 29);
    return (
      <g>
        {Shape("M -100 -300 Q -132 -150 -100 0 L 100 0 Q 132 -150 100 -300 Z", w, { shade: "M 50 -300 Q 72 -150 50 0 L 100 0 Q 132 -150 100 -300 Z", hi: "M -78 -280 Q -104 -150 -78 -20" })}
        {rep([-56, -18, 20, 58], (x) => <path d={`M ${x} -296 Q ${x * 1.28} -150 ${x} -4`} {...thin} strokeWidth={3} stroke={dk(w, 0.4)} />)}
        <ellipse cx={0} cy={-300} rx={100} ry={22} fill={dk(w, 0.15)} {...s} />
        <ellipse cx={0} cy={-300} rx={78} ry={14} fill={dk(w, 0.3)} stroke={INK} strokeWidth={3} />
        {rep([-250, -60], (y) => <g><path d={`M ${-114 - (y === -250 ? -6 : 2)} ${y} Q 0 ${y + 22} ${114 + (y === -250 ? -6 : 2)} ${y}`} fill="none" stroke={INK} strokeWidth={22} />
          <path d={`M ${-112 - (y === -250 ? -6 : 2)} ${y} Q 0 ${y + 22} ${112 + (y === -250 ? -6 : 2)} ${y}`} fill="none" stroke={METAL_D} strokeWidth={10} />
          {rep([-70, 0, 70], (x) => <circle cx={x} cy={y + 9 - Math.abs(x) * 0.09} r={4} fill={METAL} />)}</g>)}
      </g>
    );
  },
};
const chest: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 30), band = pick(v, [METAL_D, GOLD, "#3A3F47"], 31);
    return (
      <g>
        {Box(-170, -160, 340, 160, w, { grain: "h" })}
        {Shape("M -176 -156 L -176 -180 Q -170 -250 0 -260 Q 170 -250 176 -180 L 176 -156 Z", lt(w, 0.06), { hi: "M -156 -178 Q -140 -236 0 -244" })}
        {rep([-110, 110], (x) => <g>{Shape(`M ${x - 16} -246 Q ${x} -250 ${x + 16} -244 L ${x + 16} 0 L ${x - 16} 0 Z`, band)}{rep([-220, -120, -40], (y) => Rivet(x, y, 5, lt(band, 0.2)))}</g>)}
        {Rod(-176, -158, 176, -158, dk(band, 0.1), 10)}
        {Box(-26, -186, 52, 60, GOLD, { rx: 8, sw: 5 })}<path d="M 0 -166 L 0 -146" stroke={INK} strokeWidth={8} strokeLinecap="round" /><circle cx={0} cy={-168} r={6} fill={INK} />
        {rep([-1, 1], (k) => <path d={`M ${k * 170} -110 q ${k * 26} 4 ${k * 24} 34`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
      </g>
    );
  },
};
const wheel = (x: number, y: number, r: number, w: string) => (
  <g>
    <circle cx={x} cy={y} r={r} fill="none" stroke={INK} strokeWidth={30} />
    <circle cx={x} cy={y} r={r} fill="none" stroke={METAL_D} strokeWidth={16} />
    <circle cx={x} cy={y} r={r - 16} fill="none" stroke={w} strokeWidth={14} />
    {rep(range(8), (i) => { const a = (i * Math.PI) / 4; return Rod(x + 24 * Math.cos(a), y + 24 * Math.sin(a), x + (r - 20) * Math.cos(a), y + (r - 20) * Math.sin(a), w, 8); })}
    <circle cx={x} cy={y} r={28} fill={dk(w, 0.2)} {...s} /><circle cx={x} cy={y} r={10} fill={METAL_D} stroke={INK} strokeWidth={3} />
  </g>
);
const cart: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 32);
    return (
      <g>
        {Rod(270, -262, 392, -196, dk(w, 0.15), 14)}{Rod(250, -236, 380, -176, dk(w, 0.25), 12)}
        {Box(-334, -336, 606, 136, w, { grain: "h" })}
        {rep([-250, -60, 120], (x) => Rod(x, -380, x, -206, dk(w, 0.12), 12))}
        {Rod(-330, -376, 268, -376, lt(w, 0.05), 10)}
        {Rod(-334, -268, 270, -268, dk(w, 0.2), 6)}
        {wheel(-200, -110, 110, lt(w, 0.05))}{wheel(140, -110, 110, lt(w, 0.05))}
      </g>
    );
  },
};
const ladder: CoreDef = {
  b: (_t, v) => {
    const w = pick(v, ["#9A6A3C", "#C9B45A", "#8A7A5A"], 33);
    return (
      <g>
        {Rod(-80, 0, -60, -1300, w, 18)}{Rod(80, 0, 60, -1300, w, 18)}
        {rep(range(11), (i) => <g>{Rod(-76 + i * 1.7, -60 - i * 115, 76 - i * 1.7, -60 - i * 115, lt(w, 0.06), 12)}
          {rep([-1, 1], (k) => <path d={`M ${k * (72 - i * 1.7) - 8} ${-74 - i * 115} l 16 28 M ${k * (72 - i * 1.7) - 8} ${-60 - i * 115} l 16 14`} stroke="#C9A56A" strokeWidth={4} opacity={0.9} />)}</g>)}
      </g>
    );
  },
};
/** Low hull: rim at -140 amidships, bow and stern swept up to -215, so a seated rider shows to the waist. */
const HULL = "M -470 -215 Q -330 -135 0 -132 Q 330 -135 470 -215 Q 420 -60 300 -18 Q 0 12 -300 -18 Q -420 -60 -470 -215 Z";
const hullFront = (w: string, trim: string) => (
  <g>
    <path d={HULL} fill={w} />
    <path d="M 120 -134 Q 330 -135 470 -215 Q 420 -60 300 -18 Q 160 0 80 -2 Q 200 -50 120 -134 Z" fill={dk(w, 0.2)} opacity={0.55} />
    {rep([-92, -54], (y) => <path d={`M ${-430 + (y + 140) * 0.9} ${y - 18} Q 0 ${y + 22} ${430 - (y + 140) * 0.9} ${y - 18}`} fill="none" stroke={dk(w, 0.4)} strokeWidth={3} />)}
    <path d="M -462 -205 Q -330 -128 0 -124 Q 330 -128 462 -205" fill="none" stroke={trim} strokeWidth={12} />
    <path d="M -380 -150 Q 0 -110 380 -150" fill="none" stroke={lt(w, 0.4)} strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    <path d={HULL} fill="none" {...s} />
    {rep([-300, -100, 100, 300], (x) => <circle cx={x} cy={-128 - Math.abs(x) * 0.06} r={5} fill={METAL_D} />)}
  </g>
);
const hullBack = (w: string) => (
  <g>
    <path d="M -470 -215 Q -330 -170 0 -166 Q 330 -170 470 -215 L 440 -170 Q 0 -150 -440 -170 Z" fill={dk(w, 0.3)} {...s} />
    {Box(-60, -160, 120, 18, lt(w, 0.15), { sw: 5, flat: true })}
  </g>
);
const boat: CoreDef = {
  b: (_t, v) => hullBack(pick(v, ["#5E3E22", "#3F5A6E", "#6E3A2A"], 34)),
  f: (_t, v) => hullFront(pick(v, ["#8B5E34", "#4F7A94", "#A0523A"], 34), pick(v, ["#E9E1D0", "#C8352E", "#E7C46A"], 35)),
};
const WATER = (
  <g>
    <path d="M -560 -40 Q -480 -58 -400 -40 T -240 -40 T -80 -40 T 80 -40 T 240 -40 T 400 -40 T 560 -40 L 560 10 L -560 10 Z" fill="#6FA7C9" opacity={0.75} />
    <path d="M -520 -30 Q -470 -42 -420 -30 M 300 -26 Q 350 -38 400 -26" fill="none" stroke="#E8F3F8" strokeWidth={5} strokeLinecap="round" />
  </g>
);
const rowboat: CoreDef = {
  b: (_t, v) => (
    <g>
      {hullBack(pick(v, ["#4A3A2A", "#3F5A6E", "#5A3A2A"], 36))}
      {/* oars rest in their locks and dip into the water behind the boat */}
      {rep([-1, 1], (k) => <g>{Rod(k * 190, -150, k * 400, -20, WOOD_L, 12)}<path d={`M ${k * 380} -40 L ${k * 450} -14 L ${k * 430} 8 L ${k * 360} -16 Z`} fill={WOOD_L} {...s} strokeWidth={5} /></g>)}
    </g>
  ),
  f: (_t, v) => <g>{hullFront(pick(v, ["#3D7AB8", "#8B5E34", "#C8553A", "#3E7A5A"], 36), pick(v, ["#E9E1D0", "#E7C46A", "#F4F0E6"], 37))}{rep([-1, 1], (k) => Rivet(k * 190, -146, 9, METAL_D))}{WATER}</g>,
};
const cage: CoreDef = {
  b: () => <g>{rep(range(9), (i) => <path d={`M ${-250 + i * 63} -790 L ${-250 + i * 63} -30`} stroke={dk(METAL_D, 0.3)} strokeWidth={7} opacity={0.7} />)}{Box(-284, -32, 568, 32, METAL_D, { flat: true })}</g>,
  f: () => (
    <g>
      {rep(range(9), (i) => Rod(-260 + i * 65, -800, -260 + i * 65, -30, METAL_D, 9))}
      {rep([-560, -280], (y) => Rod(-270, y, 270, y, dk(METAL_D, 0.1), 10))}
      {Box(-290, -830, 580, 34, dk(METAL_D, 0.1))}
      {rep(range(9), (i) => Rivet(-260 + i * 65, -813, 6, METAL))}
      <g transform="translate(150 -430)">{Box(-26, -30, 52, 60, "#3A3F47", { rx: 8, sw: 5 })}<path d="M -14 -30 Q -14 -60 0 -60 Q 14 -60 14 -30" fill="none" stroke={INK} strokeWidth={10} /><circle cx={0} cy={0} r={6} fill={GOLD} /></g>
    </g>
  ),
};

// ── fire, cooking, crafts ───────────────────────────────────────────────────
const campfire: CoreDef = {
  b: (t) => (
    <g>
      {Glow(0, -70, 230, "#FFB347", 0.9 + 0.1 * Math.sin(t * 5))}
      {rep(range(9), (i) => { const a = Math.PI * (0.05 + (i / 8) * 0.9), x = -150 * Math.cos(a), y = -8 - 26 * Math.sin(a) * 0.4; return <ellipse cx={x} cy={y} rx={34 - (i % 3) * 4} ry={22} fill={[ "#8E9298", "#A4A8AC", "#7A7E84"][i % 3]} {...s} strokeWidth={5} />; })}
      {rep([-22, 22], (r) => <g transform={`rotate(${r} 0 -28)`}>{Box(-126, -46, 252, 36, WOOD_D, { rx: 16, grain: "h", sw: 6 })}<ellipse cx={r < 0 ? -122 : 122} cy={-28} rx={12} ry={17} fill={WOOD_L} {...s} strokeWidth={4} /></g>)}
      <Flame t={t} y={-36} k={1.15} /><Flame t={t + 1.3} x={-46} y={-28} k={0.62} /><Flame t={t + 2.1} x={48} y={-28} k={0.58} />
      {rep(range(4), (i) => { const p = (t * 0.7 + i * 0.27) % 1; return <circle cx={Math.sin(i * 2.1 + t) * 40 + (i - 1.5) * 20} cy={-120 - p * 220} r={5 - p * 3} fill="#FFD25A" opacity={1 - p} />; })}
    </g>
  ),
};
const stove: CoreDef = {
  b: (t, v) => {
    const body = pick(v, ["#B5643C", "#9A9A9A", "#A8623A"], 36);
    return (
      <g>
        {Box(-180, -224, 360, 224, body, { rx: 18 })}
        {body !== "#9A9A9A" && rep([-170, -110, -50], (y) => L(`M -176 ${y} L 176 ${y}`, 2.5, dk(body, 0.35)))}
        {Glow(0, -80, 110, "#FFB347", 0.8)}
        <path d="M -84 -20 L -84 -100 Q -84 -144 0 -144 Q 84 -144 84 -100 L 84 -20 Z" fill="#2A1A14" {...s} />
        <Flame t={t} y={-30} k={0.48} /><Flame t={t + 1.1} x={-34} y={-28} k={0.3} />
        {Shape("M -126 -224 L 126 -224 Q 126 -320 0 -330 Q -126 -320 -126 -224 Z", "#3A3F47", { hi: "M -100 -236 Q -100 -300 -10 -312" })}
        <ellipse cx={0} cy={-330} rx={70} ry={12} fill="#4A4F57" {...s} strokeWidth={5} /><circle cx={0} cy={-344} r={12} fill="#4A4F57" {...s} strokeWidth={4} />
        {rep([-1, 1], (k) => <path d={`M ${k * 120} -284 q ${k * 30} 0 ${k * 30} 26`} fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />)}
        {Steam(t, 0, -360, 1)}
      </g>
    );
  },
};
const loom: CoreDef = {
  b: (t, v) => {
    const w = wood(v, 37), cloth = pick(v, ["#C8352E", "#3D6B8F", "#E6B24A", "#5A8A4A"], 38);
    return (
      <g>
        {Rod(-210, 0, -210, -500, w, 18)}{Rod(210, 0, 210, -500, w, 18)}
        {Box(-232, -524, 464, 34, dk(w, 0.1), { grain: "h" })}
        <rect x={-172} y={-484} width={344} height={150} fill="#EFE3C6" {...s} strokeWidth={5} />
        {rep(range(16), (i) => L(`M ${-162 + i * 21.5} -484 L ${-162 + i * 21.5} -334`, 2, "#B8A888"))}
        {Box(-172, -334, 344, 150, cloth, { sw: 5, flat: true })}
        {rep([-310, -260, -210], (y, i) => <path d={`M -172 ${y} ${Array.from({ length: 9 }, (_, k) => `L ${-172 + k * 43 + 21} ${y + (k % 2 ? -14 : 14)}`).join(" ")} L 172 ${y}`} fill="none" stroke={[GOLD, "#FFFFFF", dk(cloth, 0.35)][i]} strokeWidth={6} />)}
        {Rod(-190, -330, 190, -330, lt(w, 0.1), 12)}
        <g transform={`translate(${40 * Math.sin(t * 1.5)} 0)`}>{Shape("M -60 -350 L 60 -350 L 44 -336 L -44 -336 Z", WOOD_L, { sw: 5 })}</g>
        {Rod(-200, -150, 200, -150, dk(w, 0.15), 12)}
        {Box(-232, -180, 464, 24, w, { sw: 5 })}
      </g>
    );
  },
};
const altar: CoreDef = {
  b: (t, v) => {
    const cl = pick(v, ["#8E1E1E", "#F4F1EA", "#2E4A8C", "#C9A23A"], 39), trim = cl === "#C9A23A" ? "#8E1E1E" : GOLD;
    return (
      <g>
        {Box(-176, -320, 352, 320, "#D9CDB4", { grain: undefined })}
        {Shape("M -216 -366 L 216 -366 L 216 -320 L 180 -120 L -180 -120 L -216 -320 Z", cl, { hi: "M -200 -350 L 200 -350" })}
        <path d="M -180 -140 L 180 -140" stroke={trim} strokeWidth={10} />
        {rep(range(12), (i) => L(`M ${-176 + i * 32} -124 l 0 18`, 4, trim))}
        <g transform="translate(0 -250)"><circle r={46} fill="none" stroke={trim} strokeWidth={7} /><path d="M 0 -32 L 28 0 L 0 32 L -28 0 Z" fill={trim} {...s} strokeWidth={4} /><circle r={9} fill={lt(cl, 0.4)} /></g>
        {Box(-226, -378, 452, 16, "#EDE6D6", { flat: true, sw: 5 })}
        {Candle(-150, -378, t, 80)}{Candle(150, -378, t + 1, 80)}
        <g transform="translate(0 -378)">{Shape("M -30 0 L -22 -60 Q 0 -72 22 -60 L 30 0 Z", "#7FA0B8", { hi: "M -16 -10 L -12 -54" })}{rep([-24, 0, 22], (d, i) => <g>{L(`M ${d * 0.4} -60 Q ${d} -100 ${d * 1.2} -120`, 5, "#4F8F45")}{C(d * 1.2, -126, 14, ["#F07A8C", "#FFFFFF", "#FFD43B"][i]!, 4)}</g>)}</g>
      </g>
    );
  },
};
const statue: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#C9C3B6", "#B98A4A", "#E6DFD0", "#8A9A88"], 40), cd = dk(c, 0.18);
    return (
      <g>
        {Box(-140, -60, 280, 60, dk(c, 0.08))}{Box(-120, -220, 240, 160, c)}{Box(-150, -240, 300, 26, lt(c, 0.08), { rx: 6 })}
        <rect x={-80} y={-180} width={160} height={70} rx={6} fill="none" stroke={cd} strokeWidth={4} />
        {Shape("M -90 -240 Q -100 -460 -76 -620 Q -40 -680 0 -684 Q 40 -680 76 -620 Q 100 -460 90 -240 Z", c, { shade: "M 30 -680 Q 70 -640 76 -620 Q 100 -460 90 -240 L 40 -240 Q 56 -460 30 -680 Z", hi: "M -70 -260 Q -80 -460 -60 -606" })}
        {rep([-40, 0, 40], (x) => L(`M ${x} -660 Q ${x * 1.3} -450 ${x * 1.6} -250`, 3, cd))}
        <path d="M -60 -540 Q 0 -500 60 -540 Q 40 -470 0 -470 Q -40 -470 -60 -540 Z" fill={lt(c, 0.1)} {...s} strokeWidth={5} />
        {Shape("M -40 -684 L -44 -720 L 44 -720 L 40 -684 Z", c)}
        {C(0, -790, 78, c)}<path d="M -60 -830 Q 0 -880 64 -828 Q 40 -860 0 -862 Q -40 -862 -60 -830 Z" fill={cd} />
        <path d="M -46 -770 Q -30 -760 -16 -772 M 16 -772 Q 30 -760 46 -770" {...thin} strokeWidth={4} stroke={dk(c, 0.45)} />
      </g>
    );
  },
};
const grave: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#9AA0A6", "#B9B3A6", "#8A8E84"], 41);
    return (
      <g>
        {Shape("M -130 0 L -130 -250 Q 0 -364 130 -250 L 130 0 Z", c, { shade: "M 70 -300 Q 110 -276 130 -250 L 130 0 L 80 0 Q 92 -160 70 -300 Z", hi: "M -112 -20 L -112 -244 Q -60 -300 -10 -312" })}
        <path d="M -96 -250 Q 0 -330 96 -250 L 96 -60 L -96 -60 Z" fill="none" stroke={dk(c, 0.3)} strokeWidth={4} />
        {rep([-200, -160, -120], (y, i) => L(`M ${-60 + i * 10} ${y} L ${60 - i * 10} ${y}`, 4, dk(c, 0.45)))}
        {L("M 40 -300 L 54 -250 L 40 -210", 3)}
        <path d="M -130 -40 Q -110 -70 -80 -50 Q -60 -80 -40 -40" fill="#6E9A4E" {...s} strokeWidth={4} />
        {rep([-90, -60, 90], (x, i) => <g>{L(`M ${x} 0 L ${x + 4} -40`, 4, "#4F8F45")}{C(x + 4, -46, 10, ["#F4F1EA", "#F07A8C", "#FFD43B"][i]!, 3)}</g>)}
        {Tuft(120, 0.8)}
      </g>
    );
  },
};
const tent: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#D2B47A", "#C98B4E", "#7FA07A", "#C9C3B6", "#B5574B"], 42);
    return (
      <g>
        <path d="M 0 -620 L -440 0 M 0 -620 L 440 0" stroke={INK} strokeWidth={4} opacity={0.7} />
        {rep([-440, 440], (x) => <path d={`M ${x - 10} 4 L ${x + 10} -24`} stroke={WOOD_D} strokeWidth={12} strokeLinecap="round" />)}
        <path d="M -380 0 L 0 -620 L 380 0 Z" fill={c} />
        <path d="M 0 -620 L 380 0 L 120 0 Z" fill={dk(c, 0.25)} opacity={0.6} />
        {rep([-0.66, -0.33], (u) => <path d={`M ${-380 * (1 + u)} ${620 * u} L ${380 * (1 + u)} ${620 * u}`} stroke={dk(c, 0.25)} strokeWidth={5} strokeDasharray="14 10" />)}
        <path d="M -200 -330 L -150 -300 L -170 -250 L -220 -280 Z" fill={lt(c, 0.15)} {...s} strokeWidth={4} />
        <path d="M -120 0 Q -40 -220 0 -400 Q 40 -220 120 0 Z" fill="#2A1A10" />
        <path d="M 0 -400 Q -60 -200 -170 0 L -120 0 Q -40 -220 0 -400 Z" fill={lt(c, 0.2)} stroke={INK} strokeWidth={5} />
        <path d="M -380 0 L 0 -620 L 380 0 Z" fill="none" {...s} />
        {Rod(0, -620, 0, -700, WOOD_D, 8)}<path d="M 6 -700 L 70 -680 L 6 -660 Z" fill={pick(v, ["#C8352E", "#FFD43B", "#3D6B8F"], 43)} {...s} strokeWidth={4} />
      </g>
    );
  },
};
const lampPost: CoreDef = {
  b: (t, _v, night) => (
    <g>
      {Glow(0, -1080, night ? 300 : 210, "#FFE28A", (night ? 1.45 : 0.9) + 0.08 * Math.sin(t * 2))}
      {Box(-54, -60, 108, 60, "#3A3F47", { rx: 8 })}{Shape("M -36 -60 L -20 -140 L 20 -140 L 36 -60 Z", "#3A3F47")}
      {Rod(0, -140, 0, -990, "#3A3F47", 22)}
      {Rod(-40, -940, 40, -940, "#3A3F47", 10)}
      {Shape("M -64 -1000 L 64 -1000 L 50 -1010 L -50 -1010 Z", "#3A3F47")}
      <path d="M -54 -1000 L -66 -1130 L 66 -1130 L 54 -1000 Z" fill="#FFE9A0" {...s} />
      {Rod(0, -1130, 0, -1004, "#3A3F47", 6)}
      <path d="M -30 -1020 L -36 -1110" stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      {Shape("M -86 -1130 L 86 -1130 L 0 -1190 Z", "#3A3F47")}<circle cx={0} cy={-1196} r={12} fill="#3A3F47" {...s} strokeWidth={4} />
    </g>
  ),
};
const sign: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 44), b = lt(pick(v, ["#EDE0C2", "#C9A56A", "#B5643C"], 45), 0.05);
    return (
      <g>
        {Rod(0, -600, 0, 0, w, 26)}
        {Shape("M -140 -566 L 104 -566 L 140 -516 L 104 -466 L -140 -466 Z", b, { hi: "M -124 -552 L 98 -552" })}
        {Shape("M 130 -430 L -100 -430 L -136 -384 L -100 -338 L 130 -338 Z", dk(b, 0.08), { hi: "M -92 -418 L 120 -418" })}
        {rep([[-100, -516, 140], [-60, -384, 130]] as const, ([x, y, w2]) => <path d={`M ${x} ${y} q ${w2 * 0.25} -12 ${w2 * 0.5} 0 t ${w2 * 0.5} 0`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" opacity={0.7} />)}
        {rep([[-120, -516], [-110, -384], [110, -384]] as const, ([x, y]) => <circle cx={x} cy={y} r={5} fill={METAL_D} />)}
        {Tuft(-20)}{Tuft(24, 0.8)}
      </g>
    );
  },
};

// ── weak pieces from sets/ ──────────────────────────────────────────────────
const churchPew: CoreDef = {
  b: (_t, v) => {
    const w = wood(v, 46);
    return (
      <g>
        {Box(-300, -320, 600, 160, w, { rx: 10, grain: "h" })}
        <path d="M -300 -300 Q 0 -340 300 -300" fill="none" stroke={lt(w, 0.3)} strokeWidth={6} />
        {Box(-310, -140, 620, 30, lt(w, 0.04), { rx: 8, grain: "h" })}
        {rep([-1, 1], (k) => Shape(`M ${k * 300} -330 Q ${k * 330} -330 ${k * 330} -290 L ${k * 330} 0 L ${k * 290} 0 L ${k * 290} -290 Z`, dk(w, 0.08)))}
        {Rod(-260, -40, 260, -40, dk(w, 0.25), 10)}
        <rect x={140} y={-300} width={90} height={60} rx={4} fill="#6E2A2A" {...s} strokeWidth={4} />
      </g>
    );
  },
};
const witnessStand: CoreDef = {
  b: (_t, v) => { const w = wood(v, 47); return <g>{Rod(-160, -300, -160, -160, dk(w, 0.2), 14)}{Rod(160, -300, 160, -160, dk(w, 0.2), 14)}{Box(-176, -310, 352, 20, dk(w, 0.15), { flat: true, sw: 5 })}</g>; },
  f: (_t, v) => {
    const w = wood(v, 47);
    return (
      <g>
        {Box(-172, -170, 344, 170, w, { grain: "v" })}
        {rep([-90, 0, 90], (x) => <rect x={x - 36} y={-146} width={72} height={120} rx={6} fill={dk(w, 0.12)} {...s} strokeWidth={4} />)}
        {Box(-186, -194, 372, 28, lt(w, 0.05), { rx: 6, grain: "h" })}
        {rep([-140, -70, 0, 70, 140], (x) => Turned(x, -296, -194, lt(w, 0.05), 9))}
        {Box(-186, -312, 372, 22, lt(w, 0.05), { rx: 6 })}
      </g>
    );
  },
};
const podium: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#8E1E1E", "#2E4A8C", "#6E4524", "#2F6B4A"], 48);
    return (
      <g>
        {Box(-320, -150, 640, 150, dk(c, 0.05))}
        {Box(-334, -162, 668, 26, GOLD, { rx: 6, sw: 6 })}
        {rep(range(8), (i) => <path d={`M ${-300 + i * 80} -136 q 40 40 80 0`} fill={lt(c, 0.12)} {...s} strokeWidth={4} />)}
        {rep(range(9), (i) => Rod(-300 + i * 75, -96, -300 + i * 75, -10, dk(c, 0.25), 4))}
      </g>
    );
  },
};
const rug: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#9E2B2B", "#2E4A8C", "#6E4524", "#2F6B4A", "#7A4E8C"], 49), c2 = pick(v, ["#E7C46A", "#F4F1EA", "#D98E6A"], 50);
    return (
      <g>
        <path d="M -350 -6 L -320 -40 L 320 -40 L 350 -6 Z" fill={c} {...s} />
        <path d="M -300 -12 L -280 -34 L 280 -34 L 300 -12 Z" fill="none" stroke={c2} strokeWidth={5} />
        {rep(range(7), (i) => <path d={`M ${-180 + i * 60} -23 l 14 -8 l 14 8 l -14 8 Z`} fill={c2} stroke={INK} strokeWidth={2} />)}
        {rep(range(18), (i) => L(`M ${-350 + i * 41} -4 l -4 12`, 3, c2))}
      </g>
    );
  },
};
const vase: CoreDef = {
  b: (_t, v) => {
    const c = pick(v, ["#3D6B8F", "#2F6B5A", "#B5643C", "#E9E1D0", "#8E2B22"], 51), d = c === "#E9E1D0" ? "#3D6B8F" : lt(c, 0.55);
    return (
      <g>
        {Shape("M -34 -320 Q -44 -300 -28 -280 Q -80 -230 -76 -130 Q -70 -40 -40 0 L 40 0 Q 70 -40 76 -130 Q 80 -230 28 -280 Q 44 -300 34 -320 Z", c,
          { shade: "M 30 -270 Q 76 -230 76 -130 Q 70 -40 40 0 L 20 0 Q 50 -60 50 -140 Q 52 -220 30 -270 Z", hi: "M -50 -230 Q -64 -170 -56 -100" })}
        <ellipse cx={0} cy={-320} rx={36} ry={9} fill={dk(c, 0.35)} {...s} strokeWidth={5} />
        <path d="M -70 -170 Q 0 -150 70 -170" fill="none" stroke={d} strokeWidth={8} />
        <path d="M -66 -110 Q 0 -90 66 -110" fill="none" stroke={d} strokeWidth={5} />
        {rep([-30, 0, 30], (x) => <path d={`M ${x - 10} -150 q 10 -24 20 0 q -10 18 -20 0`} fill={d} stroke="none" />)}
      </g>
    );
  },
};
const lectern: CoreDef = {
  b: () => null,
  f: (_t, v) => {
    const w = wood(v, 52);
    return (
      <g>
        {Box(-80, -20, 160, 20, dk(w, 0.1))}
        {Shape("M -60 -20 L -46 -300 L 46 -300 L 60 -20 Z", w, { shade: "M 20 -300 L 46 -300 L 60 -20 L 30 -20 Z", hi: "M -48 -30 L -36 -290" })}
        <circle cx={0} cy={-180} r={26} fill={GOLD} {...s} strokeWidth={5} />
        {Shape("M -130 -300 L 130 -300 L 112 -380 L -112 -380 Z", lt(w, 0.05), { hi: "M -110 -312 L 110 -312" })}
        <path d="M -90 -380 Q -40 -400 0 -384 Q 40 -400 90 -380 L 86 -372 L -86 -372 Z" fill={CLOTH} {...s} strokeWidth={4} />
      </g>
    );
  },
};
const saltPile: CoreDef = {
  b: () => (
    <g>
      <path d="M -320 0 L 320 0 L 320 -8 L -320 -8 Z" fill="#9AB8C8" {...s} strokeWidth={4} />
      {rep([[-200, 120, 170], [10, 160, 230], [210, 110, 150]] as const, ([x, w, h]) => <g>
        {Shape(`M ${x - w} -6 Q ${x - w * 0.5} ${-h * 0.6} ${x - 10} ${-h} Q ${x + 10} ${-h - 6} ${x + 20} ${-h + 4} Q ${x + w * 0.6} ${-h * 0.5} ${x + w} -6 Z`, "#F6F4EE",
          { shade: `M ${x + 20} ${-h + 4} Q ${x + w * 0.6} ${-h * 0.5} ${x + w} -6 L ${x + 30} -6 Q ${x + 40} ${-h * 0.5} ${x + 20} ${-h + 4} Z`, hi: `M ${x - w * 0.7} -16 Q ${x - w * 0.4} ${-h * 0.6} ${x - 14} ${-h + 10}` })}
        {rep(range(5), (i) => <circle cx={x - w * 0.5 + i * w * 0.25} cy={-h * 0.3 - (i % 2) * 14} r={3} fill="#C9D6DE" />)}</g>)}
      {Rod(270, -6, 290, -200, WOOD, 8)}{Shape("M 240 -200 L 340 -200 L 330 -186 L 250 -186 Z", WOOD_D)}
    </g>
  ),
};
const buffaloShed: CoreDef = {
  b: (_t, v) => {
    const w = pick(v, ["#8E7E34", "#9A6A3C"], 53);
    return (
      <g>
        {rep([-330, 330], (x) => Rod(x, -440, x, 0, w, 18))}
        {Rod(-120, -500, -120, 0, dk(w, 0.15), 14)}{Rod(120, -500, 120, 0, dk(w, 0.15), 14)}
        {Rod(-330, -120, 330, -120, dk(w, 0.2), 8)}
        {Shape("M -400 -400 L 0 -600 L 400 -400 L 380 -370 Q 0 -390 -380 -370 Z", "#D9B45A", { shade: "M 0 -600 L 400 -400 L 380 -370 Q 200 -380 60 -384 Z", hi: "M -360 -404 L -10 -580" })}
        {rep(range(16), (i) => L(`M ${-360 + i * 48} ${-380 - (i < 8 ? i : 15 - i) * 2} L ${-180 + i * 24} ${-400 - (i < 8 ? i : 15 - i) * 24}`, 3, "#A8822E"))}
        {rep(range(13), (i) => L(`M ${-380 + i * 63} -372 l ${(i % 2 ? 6 : -6)} 26`, 4, "#B8922E"))}
        <path d="M -240 0 Q -230 -60 -160 -70 Q -60 -76 -40 -40 L -20 0 Z" fill="#E2B851" {...s} strokeWidth={5} />
        {rep(range(7), (i) => L(`M ${-220 + i * 26} -10 l ${i % 2 ? 8 : -8} -40`, 3, "#B88A2A"))}
        {Box(100, -110, 200, 110, "#8A8E84", { rx: 10 })}<path d="M 112 -96 L 288 -96" stroke="#7FC0E0" strokeWidth={10} />
        {Tuft(-380)}{Tuft(360, 1.1)}
      </g>
    );
  },
};

/** kind → redrawn piece */
export const CORE: Record<string, CoreDef> = {
  bed, chair, stool, bench, sofa, throne, cradle, table, desk, counter, stall, shelf,
  door, gate, window: windowP, wall, fence, pillar, stairs,
  barrel, chest, cart, ladder, boat, rowboat, cage,
  campfire, stove, loom, altar, statue, grave, tent, "lamp-post": lampPost, sign,
  "church-pew": churchPew, "witness-stand": witnessStand, podium, rug, vase, lectern, "salt-pile": saltPile, "buffalo-shed": buffaloShed,
};
void mix; void E; void R;
