'use client';

import { useEffect, useRef } from 'react';

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

varying vec2 v_uv;

uniform vec2 u_resolution;
uniform float u_time;

// 2D Simplex Noise (Ashima / Ian McEwan)
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,  // (3.0 - sqrt(3.0)) / 6.0
    0.366025403784439,  // 0.5 * (sqrt(3.0) - 1.0)
   -0.577350269189626,  // -1.0 + 2.0 * C.x
    0.024390243902439   // 1.0 / 41.0
  );
  vec2 i  = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x  = a0.x  * x0.x  + h.x  * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_resolution.x / max(u_resolution.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Slow organic drift
  float t = u_time * 0.065;

  float n1 = snoise(p * 1.15 + vec2(t * 0.55, -t * 0.4));
  float n2 = snoise(p * 1.65 + vec2(-t * 0.45, t * 0.5) + n1 * 0.35);
  float n3 = snoise(p * 2.25 + vec2(t * 0.3, t * 0.35) - n2 * 0.25);

  // Palette:
  // #020403 pure dark obsidian
  // #042416 deep forest green
  // #188a52 soft luminous emerald midtone
  // #22c55e vibrant emerald highlight accent
  vec3 obsidian = vec3(0.008, 0.016, 0.012);
  vec3 forest   = vec3(0.016, 0.141, 0.086);
  vec3 emerald  = vec3(0.094, 0.541, 0.322);
  vec3 glow     = vec3(0.133, 0.773, 0.369);

  float fieldA = smoothstep(-0.35, 0.65, n1);
  float fieldB = smoothstep(-0.20, 0.75, n2);
  float fieldC = smoothstep(0.15, 0.90, n1 * 0.5 + n3 * 0.5);

  vec3 col = obsidian;
  col = mix(col, forest, fieldA * 0.95);
  col = mix(col, emerald, fieldB * 0.55);
  col += glow * (fieldC * 0.22);

  // Breathing radial vignette that darkens outer corners
  float dist = length((uv - 0.5) * vec2(aspect * 0.85, 1.05));
  float breath = 0.92 + 0.08 * sin(u_time * 0.35);
  float vignette = 1.0 - smoothstep(0.28, 1.15, dist / breath);
  col = mix(obsidian, col, 0.25 + 0.75 * vignette);

  // Subtle ambient center glow
  float centerGlow = smoothstep(0.95, 0.0, dist) * 0.10;
  col += emerald * centerGlow * (0.6 + 0.4 * n2);

  // Subtle cinematic film grain
  float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233)) + u_time * 7.3) * 43758.5453);
  col += (grain - 0.5) * 0.028;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

export function LivingGradientBg() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    });
    if (!gl) return;

    const compileShader = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    const program = gl.createProgram();
    if (!vs || !fs || !program) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      if (program) gl.deleteProgram(program);
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, 'u_resolution');
    const timeLoc = gl.getUniformLocation(program, 'u_time');

    const resize = () => {
      // Cap DPR at 1.5 to keep shader cost light alongside the 3D Spline scene
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const draw = (seconds: number) => {
      gl.uniform2f(resLoc, canvas.width, canvas.height);
      gl.uniform1f(timeLoc, seconds);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const motionQuery =
      typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;

    let rafId = 0;
    let startTime = performance.now();

    const tick = (now: number) => {
      draw((now - startTime) * 0.001);
      rafId = requestAnimationFrame(tick);
    };

    const updateMotionMode = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (motionQuery?.matches) {
        draw(2.5);
      } else {
        startTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    updateMotionMode();
    motionQuery?.addEventListener('change', updateMotionMode);

    return () => {
      window.removeEventListener('resize', resize);
      motionQuery?.removeEventListener('change', updateMotionMode);
      if (rafId) cancelAnimationFrame(rafId);
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full bg-[#020403]"
    />
  );
}
