/** Inside an airliner (BgSet style "cabin" / "cockpit"): a 1970s jet cabin seen side-on (seat rows along a curved wall,
 *  small windows, overhead bins, patterned carpet), or a flight deck seen from behind the pilots (windshield, dials). */
import React from "react";
import { INK, dark, light, mix, rng } from "../puppet/gen/core";

type P = { W: number; H: number; hz: number; sw: number; seed: number; night?: boolean; style: "cabin" | "cockpit" };

const Sky: React.FC<{ x: number; y: number; w: number; h: number; night?: boolean; id: string; seed: number }> = ({ x, y, w, h, night, id, seed }) => {
  const r = rng(seed);
  return <g>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor={night ? "#141C34" : "#7FB2D8"} /><stop offset="1" stopColor={night ? "#2C3858" : "#CFE4EE"} /></linearGradient></defs>
    <rect x={x} y={y} width={w} height={h} fill={`url(#${id})`} />
    {night
      ? <path d={Array.from({ length: 3 }, () => { const a = x + r() * w, b = y + r() * h; return `M ${a} ${b} l ${-w * 0.08} ${h * 0.25}`; }).join(" ")} stroke="#8A9AB8" strokeWidth={2} opacity={0.6} />
      : <ellipse cx={x + w * r.range(0.3, 0.7)} cy={y + h * 0.7} rx={w * 0.35} ry={h * 0.1} fill="#F6F2EA" opacity={0.9} />}
  </g>;
};

export const AirInterior: React.FC<P> = ({ W, H, hz, sw, seed, night, style }) => {
  const r = rng(seed * 31 + 7);
  const ink = { stroke: INK, strokeWidth: sw, strokeLinejoin: "round" as const };
  if (style === "cockpit") {
    const panel = r.pick(["#3E4A52", "#4A4640", "#384450"]), frame = "#D8D2C4";
    const wy = 0.12 * H, wh = 0.3 * H;
    const panes = [[0.06, 0.3], [0.32, 0.49], [0.51, 0.68], [0.7, 0.94]] as const;
    return <g>
      <rect x={0} y={0} width={W} height={H} fill={frame} />
      {/* overhead panel */}
      <path d={`M 0 0 L ${W} 0 L ${W} ${0.06 * H} Q ${W / 2} ${0.12 * H} 0 ${0.06 * H} Z`} fill={panel} {...ink} />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={(0.2 + (i % 15) * 0.04) * W} y={(0.015 + Math.floor(i / 15) * 0.025) * H} width={0.008 * W} height={0.014 * H} fill={i % 7 === 0 ? "#E8C25A" : "#C9CED4"} />)}
      {/* windshield */}
      {panes.map(([a, b], i) => { const x0 = a * W, x1 = b * W, sl = i === 0 ? 0.04 * W : i === 3 ? -0.04 * W : 0;
        const d = `M ${x0 + (sl > 0 ? sl : 0)} ${wy} L ${x1 + (sl < 0 ? sl : 0)} ${wy} L ${x1} ${wy + wh} L ${x0} ${wy + wh} Z`;
        return <g key={i}><clipPath id={`ck-${seed}-${i}`}><path d={d} /></clipPath>
          <g clipPath={`url(#ck-${seed}-${i})`}><Sky x={x0 - 10} y={wy} w={x1 - x0 + 20} h={wh} night={night} id={`cks-${seed}-${i}`} seed={seed + i} />
            {night && <path d={`M ${x0} ${wy + wh * 0.9} Q ${(x0 + x1) / 2} ${wy + wh * 0.8} ${x1} ${wy + wh * 0.88}`} stroke="#E8C25A" strokeWidth={sw * 0.6} strokeDasharray={`${sw} ${sw * 3}`} fill="none" />}</g>
          <path d={d} fill="none" {...ink} strokeWidth={sw * 1.4} /></g>; })}
      {/* glare shield + instrument panel with round dials */}
      <path d={`M -10 ${wy + wh} L ${W + 10} ${wy + wh} L ${W + 10} ${wy + wh + 0.05 * H} Q ${W / 2} ${wy + wh + 0.07 * H} -10 ${wy + wh + 0.05 * H} Z`} fill={dark(panel, 0.3)} {...ink} />
      <rect x={-10} y={wy + wh + 0.05 * H} width={W + 20} height={hz - (wy + wh + 0.05 * H) + 0.05 * H} fill={panel} {...ink} />
      {Array.from({ length: 22 }, (_, i) => { const col = i % 11, row = Math.floor(i / 11), cx = (0.1 + col * 0.08 + (col > 4 ? 0.04 : 0)) * W, cy = wy + wh + (0.1 + row * 0.08) * H, rr = 0.022 * H;
        const a = r.range(-2.4, 0.6);
        return <g key={i}><circle cx={cx} cy={cy} r={rr} fill="#1A1E22" stroke="#9AA2AA" strokeWidth={sw * 0.6} />
          <path d={`M ${cx} ${cy} l ${Math.cos(a) * rr * 0.8} ${Math.sin(a) * rr * 0.8}`} stroke={i % 5 === 0 ? "#E8C25A" : "#F2F2EE"} strokeWidth={sw * 0.5} strokeLinecap="round" /></g>; })}
      {/* centre pedestal with the throttles */}
      <path d={`M ${0.44 * W} ${hz + 0.05 * H} L ${0.56 * W} ${hz + 0.05 * H} L ${0.6 * W} ${H} L ${0.4 * W} ${H} Z`} fill={dark(panel, 0.15)} {...ink} />
      {[0.47, 0.5, 0.53].map((u, i) => <g key={i}><path d={`M ${u * W} ${hz + 0.12 * H} L ${u * W} ${hz + 0.04 * H}`} stroke="#C9CED4" strokeWidth={sw * 1.2} /><rect x={u * W - 0.008 * W} y={hz + 0.025 * H} width={0.016 * W} height={0.02 * H} fill="#E8E2D2" {...ink} strokeWidth={sw * 0.5} /></g>)}
      <rect x={-10} y={hz + 0.05 * H} width={0.44 * W + 10} height={H} fill="#3A3640" />
      <rect x={0.56 * W} y={hz + 0.05 * H} width={0.44 * W + 10} height={H} fill="#3A3640" />
      {night && <rect x={0} y={0} width={W} height={H} fill="#10142A" opacity={0.25} />}
    </g>;
  }
  // cabin
  const wall = r.pick(["#E8DCC4", "#E2DAC8", "#EAE0CC"]), seatC = r.pick(["#C8762E", "#2E7A7A", "#B8962E", "#8E3A2E", "#4E6A9A"]);
  const carpet = r.pick(["#6A3E2E", "#3E4E6A", "#5E4A2E", "#7A2E3A"]);
  const binY = 0.05 * H, binH = 0.13 * H, winY = 0.27 * H, winH = 0.14 * H, pitch = W / 6.5;
  const off = r.range(0, pitch);
  return <g>
    <rect x={0} y={0} width={W} height={hz} fill={wall} />
    {/* curved ceiling and the overhead bins */}
    <path d={`M -10 0 L ${W + 10} 0 L ${W + 10} ${binY} L -10 ${binY} Z`} fill={light(wall, 0.25)} />
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={(i + 0.5) * (W / 12)} cy={binY * 0.55} r={0.008 * H} fill="#FFF2C8" stroke={INK} strokeWidth={sw * 0.4} />)}
    <path d={`M -10 ${binY} L ${W + 10} ${binY} L ${W + 10} ${binY + binH} Q ${W / 2} ${binY + binH * 1.25} -10 ${binY + binH} Z`} fill={mix(wall, "#B8B0A0", 0.4)} {...ink} />
    {Array.from({ length: 7 }, (_, i) => { const x = off + (i - 0.5) * pitch; return <g key={i}><path d={`M ${x} ${binY} L ${x} ${binY + binH * 1.1}`} stroke={dark(wall, 0.3)} strokeWidth={sw * 0.6} />
      <rect x={x + pitch * 0.42} y={binY + binH * 0.6} width={pitch * 0.16} height={0.012 * H} rx={4} fill="#9AA2AA" stroke={INK} strokeWidth={sw * 0.4} /></g>; })}
    {/* windows: each a rounded port with its own sky, some shades half down */}
    {Array.from({ length: 7 }, (_, i) => { const cx = off + (i - 0.5) * pitch + pitch * 0.5, w = 0.055 * W, x = cx - w / 2, id = `cab-${seed}-${i}`, shade = r.chance(0.35) ? r.range(0.2, 0.6) : 0;
      return <g key={`w${i}`}>
        <rect x={x - 0.012 * W} y={winY - 0.015 * H} width={w + 0.024 * W} height={winH + 0.03 * H} rx={0.03 * W} fill={dark(wall, 0.1)} stroke={dark(wall, 0.35)} strokeWidth={sw * 0.5} />
        <clipPath id={id}><rect x={x} y={winY} width={w} height={winH} rx={0.022 * W} /></clipPath>
        <g clipPath={`url(#${id})`}><Sky x={x} y={winY} w={w} h={winH} night={night} id={`${id}s`} seed={seed + i * 3} />
          {shade > 0 && <rect x={x} y={winY} width={w} height={winH * shade} fill={light(wall, 0.15)} stroke={INK} strokeWidth={sw * 0.4} />}</g>
        <rect x={x} y={winY} width={w} height={winH} rx={0.022 * W} fill="none" {...ink} strokeWidth={sw * 0.8} />
      </g>; })}
    {/* seat rows along the wall: tall backs with a white headrest cloth, armrests, cushions */}
    {Array.from({ length: 7 }, (_, i) => { const x = off + (i - 0.5) * pitch, top = hz - 0.33 * H, c = i % 2 ? seatC : dark(seatC, 0.06);
      const back = `M ${x + pitch * 0.1} ${hz - 0.02 * H} L ${x + pitch * 0.04} ${top + 0.03 * H} Q ${x + pitch * 0.06} ${top} ${x + pitch * 0.2} ${top} L ${x + pitch * 0.3} ${top + 0.01 * H} L ${x + pitch * 0.34} ${hz - 0.12 * H} Z`;
      return <g key={`s${i}`}>
        <path d={`M ${x + pitch * 0.2} ${hz - 0.13 * H} L ${x + pitch * 0.82} ${hz - 0.13 * H} Q ${x + pitch * 0.88} ${hz - 0.1 * H} ${x + pitch * 0.82} ${hz - 0.07 * H} L ${x + pitch * 0.2} ${hz - 0.07 * H} Z`} fill={dark(c, 0.12)} {...ink} />
        <path d={back} fill={c} {...ink} />
        <path d={`M ${x + pitch * 0.05} ${top + 0.025 * H} Q ${x + pitch * 0.07} ${top} ${x + pitch * 0.2} ${top} L ${x + pitch * 0.29} ${top + 0.01 * H} L ${x + pitch * 0.3} ${top + 0.07 * H} L ${x + pitch * 0.07} ${top + 0.08 * H} Z`} fill="#F4F0E6" {...ink} strokeWidth={sw * 0.6} />
        <rect x={x + pitch * 0.3} y={hz - 0.17 * H} width={pitch * 0.4} height={0.018 * H} rx={6} fill={dark(c, 0.3)} {...ink} strokeWidth={sw * 0.6} />
        <path d={`M ${x + pitch * 0.4} ${hz - 0.07 * H} L ${x + pitch * 0.38} ${hz} M ${x + pitch * 0.74} ${hz - 0.07 * H} L ${x + pitch * 0.76} ${hz}`} stroke="#6A6F76" strokeWidth={sw * 1.1} />
      </g>; })}
    {/* carpet: aisle runner with a small repeating pattern */}
    <rect x={-10} y={hz} width={W + 20} height={H - hz + 10} fill={carpet} {...ink} />
    {Array.from({ length: 5 }, (_, row) => Array.from({ length: 18 }, (_, i) => { const y = hz + (row + 0.6) * (H - hz) / 5.2, s = 0.006 * H * (1 + row * 0.3), x = (i + (row % 2) * 0.5) * (W / 17);
      return <path key={`${row}.${i}`} d={`M ${x} ${y - s} L ${x + s} ${y} L ${x} ${y + s} L ${x - s} ${y} Z`} fill={light(carpet, 0.2)} />; }))}
    <rect x={-10} y={hz} width={W + 20} height={0.03 * H} fill="#1A0E08" opacity={0.25} />
    {night && <rect x={0} y={0} width={W} height={H} fill="#1A1430" opacity={0.18} />}
  </g>;
};
