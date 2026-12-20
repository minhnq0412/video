// 2.5D background: the painted place as a WebGL depth mesh (Depth Anything grid from bookvid/workers/depth_worker.py).
// The beat's 2D camera (CSS zoom / pan of the whole layer) stays exactly as before; on top of it the mesh adds what a real
// camera move would show: the plane where the focused figure stands holds still, nearer ground slides more, far hills and
// sky less. Small moves only — a painting has no back side.
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { continueRender, delayRender, staticFile } from "remotion";

type Grid = { gx: number; gy: number; tx: number; ty: number; D: number[] };
type Loaded = { grid: Grid; img: HTMLImageElement };

const cache = new Map<string, Promise<Loaded>>();
function load(bg: string, depth: string): Promise<Loaded> {
  const key = `${bg}|${depth}`;
  if (!cache.has(key)) {
    cache.set(key, (async () => {
      const grid: Grid = await (await fetch(staticFile(depth))).json();
      const img = new Image();
      img.src = staticFile(bg);
      await img.decode();
      return { grid, img };
    })());
  }
  return cache.get(key)!;
}

/** distance (m) of the painted point at (u, v) ∈ [0,1]² */
export function depthAt(g: Grid, u: number, v: number): number {
  const i = Math.round(Math.min(1, Math.max(0, u)) * g.gx), j = Math.round(Math.min(1, Math.max(0, v)) * g.gy);
  return g.D[j * (g.gx + 1) + i] ?? 10;
}

const OV = 1.04; // the painting is drawn 4% larger than the frame: margin for the parallax at the edges
const VS = `#version 300 es
in vec3 a; uniform float tx, ty, dx, dz, df, ov; out vec2 uv;
void main() {
  uv = a.xy;
  float D = a.z, X = (a.x - 0.5) * 2.0 * tx * D, Y = (0.5 - a.y) * 2.0 * ty * D;
  float k = (df - dz) / df / max(0.5, D - dz);
  float x = ((X - dx) * k + dx / df) / tx, y = (Y * k) / ty;
  // nearer points win the depth test (z in [-1, 1], 1 = farthest painted distance 100 m)
  gl_Position = vec4(x * ov, y * ov, clamp(D / 100.0, 0.0, 1.0) * 2.0 - 1.0, 1.0);
}`;
const FS = `#version 300 es
precision highp float; in vec2 uv; uniform sampler2D img; out vec4 o; void main() { o = texture(img, uv); }`;

export type DepthCam = { dx: number; dz: number; focus: [number, number] }; // dx, dz as a share of the focus distance

export const DepthBg: React.FC<{ bg: string; depth: string; W: number; H: number; cam: DepthCam }> = ({ bg, depth, W, H, cam }) => {
  const [data, setData] = useState<Loaded | null>(null);
  const [handle] = useState(() => delayRender(`depth ${depth}`));
  useEffect(() => {
    let live = true;
    load(bg, depth).then((d) => { if (live) setData(d); continueRender(handle); }, () => continueRender(handle));
    return () => { live = false; };
  }, [bg, depth, handle]);
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{ g: WebGL2RenderingContext; prog: WebGLProgram; n: number } | null>(null);
  useEffect(() => () => { gl.current?.g.getExtension("WEBGL_lose_context")?.loseContext(); gl.current = null; }, []);
  useLayoutEffect(() => {
    if (!data || !ref.current) return;
    const { grid, img } = data;
    if (!gl.current) {
      const g = ref.current.getContext("webgl2", { preserveDrawingBuffer: true, antialias: true });
      if (!g) return;
      const sh = (t: number, src: string) => { const s = g.createShader(t)!; g.shaderSource(s, src); g.compileShader(s); return s; };
      const prog = g.createProgram()!;
      g.attachShader(prog, sh(g.VERTEX_SHADER, VS)); g.attachShader(prog, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(prog);
      const { gx, gy, D } = grid;
      const v = new Float32Array((gx + 1) * (gy + 1) * 3);
      for (let j = 0; j <= gy; j++) for (let i = 0; i <= gx; i++) { const k = j * (gx + 1) + i; v.set([i / gx, j / gy, D[k]!], k * 3); }
      const idx = new Uint32Array(gx * gy * 6);
      let q = 0;
      for (let j = 0; j < gy; j++) for (let i = 0; i < gx; i++) { const a = j * (gx + 1) + i; idx.set([a, a + 1, a + gx + 1, a + 1, a + gx + 2, a + gx + 1], q); q += 6; }
      g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, v, g.STATIC_DRAW);
      g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, idx, g.STATIC_DRAW);
      const loc = g.getAttribLocation(prog, "a"); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 3, g.FLOAT, false, 0, 0);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img); g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
      g.enable(g.DEPTH_TEST);
      gl.current = { g, prog, n: idx.length };
    }
    const { g, prog, n } = gl.current;
    const df = depthAt(grid, cam.focus[0], cam.focus[1]);
    g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    g.useProgram(prog);
    const u = (k: string) => g.getUniformLocation(prog, k);
    g.uniform1f(u("tx"), grid.tx); g.uniform1f(u("ty"), grid.ty); g.uniform1f(u("ov"), OV);
    g.uniform1f(u("df"), df); g.uniform1f(u("dx"), cam.dx * df); g.uniform1f(u("dz"), cam.dz * df);
    g.drawElements(g.TRIANGLES, n, g.UNSIGNED_INT, 0);
  });
  return <canvas ref={ref} width={W} height={H} style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} />;
};
