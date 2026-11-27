/* ==========================================================================
   BEL'ÂGE — Black Friday hero · motion engine
   Zero dependency: WebGL 1 (satin + gold dust + metal title) and the native
   Web Animations API for the opening choreography.
   mountBlackFridayHero(root, { deadline }) → destroy()
   ========================================================================== */

const DEFAULT_DEADLINE = "2026-12-01T00:00:00+01:00";

const EASE = {
  out: "cubic-bezier(0.16, 1, 0.3, 1)",
  outSoft: "cubic-bezier(0.22, 1, 0.36, 1)",
  outBack: "cubic-bezier(0.34, 1.5, 0.64, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
};
const ease = {
  linear: (t) => t,
  outCubic: (t) => 1 - (1 - t) ** 3,
  outQuart: (t) => 1 - (1 - t) ** 4,
  inOutCubic: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  inOutSine: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
};
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

function readEnv() {
  const mm = (q) => typeof window.matchMedia === "function" && window.matchMedia(q).matches;
  const nav = navigator;
  const cores = nav.hardwareConcurrency || 8;
  const mem = nav.deviceMemory || 8;
  const saveData = !!(nav.connection && nav.connection.saveData);
  return {
    reduced: mm("(prefers-reduced-motion: reduce)"),
    fine: mm("(hover: hover) and (pointer: fine)"),
    lowPower: saveData || mem <= 2 || (cores <= 4 && mem <= 4),
    dpr: Math.min(window.devicePixelRatio || 1, 2),
    mobile: () => mm("(max-width: 959.98px)"),
  };
}

/* ------------------------------------------------------------------ WebGL helpers */
const PRECISION = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

function getGL(canvas, opts) {
  try {
    return canvas.getContext("webgl", opts) || canvas.getContext("experimental-webgl", opts);
  } catch (e) {
    return null;
  }
}
function shader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`[bfh] shader: ${log}`);
  }
  return s;
}
function makeProgram(gl, vs, fs) {
  const p = gl.createProgram();
  gl.attachShader(p, shader(gl, gl.VERTEX_SHADER, vs));
  gl.attachShader(p, shader(gl, gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`[bfh] link: ${gl.getProgramInfoLog(p)}`);
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i += 1) {
    const info = gl.getActiveUniform(p, i);
    u[info.name] = gl.getUniformLocation(p, info.name);
  }
  return { p, u };
}
// Free GPU objects but keep the context alive: React (StrictMode, fast refresh) may
// mount again on the very same <canvas>, and a lost context cannot be reused.
function freeGL(gl, programs = [], buffers = [], textures = []) {
  if (!gl || gl.isContextLost()) return;
  programs.forEach((p) => p && gl.deleteProgram(p.p));
  buffers.forEach((b) => b && gl.deleteBuffer(b));
  textures.forEach((t) => t && gl.deleteTexture(t));
}

const TRI_VS = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/* ==================================================================
   1. Burgundy satin + gold dust (one opaque canvas behind everything)
   ================================================================== */
const SILK_FS = `${PRECISION}
uniform vec2 uRes;
uniform float uScale;
uniform float uTime;
uniform vec2 uPar;
uniform float uReveal;
uniform float uMobile;

float hash(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// satin height field: domain-warped crossing waves -> soft organic folds
float silk(vec2 p, float t) {
  vec2 q = vec2(noise(p * 0.7 + vec2(0.0, t * 0.06)), noise(p * 0.7 + vec2(4.3, -t * 0.05)));
  p += (q - 0.5) * 1.7;
  float h = sin(p.x * 1.25 + p.y * 0.55 + t * 0.40) * 0.62;
  h += sin(p.x * 0.52 - p.y * 1.18 - t * 0.29) * 0.45;
  h += sin(p.x * 2.30 + p.y * 1.55 + t * 0.21 + q.x * 2.4) * 0.17;
  return h;
}

void main() {
  vec2 px = gl_FragCoord.xy / uScale;   // css px, origin bottom-left
  vec2 uv = px / uRes;
  float t = uTime;

  // ---- satin: normal from the height field, anisotropic-looking sheen
  vec2 sp = (px + uPar * vec2(18.0, 12.0)) / mix(155.0, 120.0, uMobile);
  sp = mat2(0.866, -0.5, 0.5, 0.866) * sp;
  float e = 0.03;
  float h = silk(sp, t);
  float hx = silk(sp + vec2(e, 0.0), t);
  float hy = silk(sp + vec2(0.0, e), t);
  vec3 N = normalize(vec3(-(hx - h) / e, -(hy - h) / e, 0.95));
  vec3 L = normalize(vec3(-0.32, 0.6, 0.74));
  vec3 Hv = normalize(L + vec3(0.0, 0.0, 1.0));
  float ndl = clamp(dot(N, L), 0.0, 1.0);
  float ndh = clamp(dot(N, Hv), 0.0, 1.0);
  vec3 satin = mix(vec3(0.04, 0.004, 0.013), vec3(0.31, 0.03, 0.082), smoothstep(0.0, 0.85, ndl));
  float sheen = mix(1.0, 0.72, uMobile);   // narrower screens: calmer highlights
  satin = mix(satin, vec3(0.6, 0.085, 0.18), smoothstep(0.55, 1.0, ndh) * 0.78 * sheen);
  satin += pow(ndh, 26.0) * vec3(0.95, 0.52, 0.56) * 0.72 * sheen;
  satin *= 0.5 + 0.5 * smoothstep(-1.2, 0.9, h);

  // ---- velvet backdrop with vertical curtain folds
  float cx = px.x / 44.0 + noise(vec2(px.x / 320.0, px.y / 900.0 + t * 0.025)) * 2.4;
  float fold = 0.5 + 0.5 * sin(cx);
  vec3 back = mix(vec3(0.03, 0.006, 0.012), vec3(0.115, 0.021, 0.038), fold * fold);
  back *= 0.55 + 0.45 * smoothstep(0.0, uRes.y, px.y);

  // ---- where the satin shows: drapes in the top corners + floor (desktop), edges (mobile)
  float side = min(px.x, uRes.x - px.x);
  float top = uRes.y - px.y;
  float dDrape = 1.0 - smoothstep(uRes.x * 0.06, uRes.x * 0.36, side + top * 0.40);
  float dFloor = 1.0 - smoothstep(0.0, min(uRes.y * 0.3, 230.0), px.y + side * 0.1);
  float dMask = max(dDrape, dFloor * 0.85);
  float mSide = 1.0 - smoothstep(uRes.x * 0.03, uRes.x * 0.24, side);
  float mTop = 1.0 - smoothstep(60.0, 320.0, top);
  float mMask = max(mSide * 0.7, mTop * 0.85 * (1.0 - smoothstep(uRes.x * 0.18, uRes.x * 0.5, side)));
  mMask = max(mMask, (1.0 - smoothstep(0.0, 280.0, px.y)) * 0.85);
  vec3 col = mix(back, satin, mix(dMask, mMask, uMobile));

  // ---- cinematic key light behind the title
  vec2 sc = (px - vec2(uRes.x * 0.5, uRes.y - mix(150.0, 150.0, uMobile))) / vec2(min(uRes.x * 0.42, 620.0), 280.0);
  float spot = exp(-dot(sc, sc) * 1.5);
  col += spot * vec3(0.27, 0.035, 0.07) * 0.9;
  col += pow(spot, 4.0) * vec3(0.11, 0.045, 0.02);

  // ---- vignette
  vec2 vq = uv - vec2(0.5, 0.55);
  col *= 1.0 - dot(vq * vec2(0.95, 0.7), vq * vec2(0.95, 0.7)) * 0.7;

  // ---- opening: the light spreads from the top-centre
  vec2 rq = (px - vec2(uRes.x * 0.5, uRes.y + 40.0)) / vec2(uRes.x * 0.62, uRes.y * 0.95);
  col *= smoothstep(0.0, 0.32, uReveal * 1.75 - length(rq));

  col += (hash(gl_FragCoord.xy + fract(t * 7.0)) - 0.5) * (2.0 / 255.0); // dithering, no banding
  gl_FragColor = vec4(max(col, 0.0), 1.0);
}`;

const DUST_VS = `
attribute vec4 aData; // x, y, depth, random
uniform vec2 uRes;
uniform float uScale;
uniform float uTime;
uniform vec2 uPar;
uniform float uReveal;
varying float vA;
varying float vSoft;
varying float vTint;
void main() {
  float z = aData.z;
  float r = aData.w;
  float speed = mix(5.0, 22.0, z) * (0.6 + r * 0.8);   // css px / s, near = faster
  vec2 p = aData.xy * uRes;
  p.y = mod(p.y + uTime * speed, uRes.y + 40.0) - 20.0;
  p.x += sin(uTime * (0.18 + r * 0.35) + r * 31.0) * mix(6.0, 22.0, z);
  p += uPar * (z - 0.3) * vec2(-26.0, -16.0);         // depth parallax
  gl_Position = vec4(p / uRes * 2.0 - 1.0, 0.0, 1.0);
  float size = mix(1.4, 8.5, z * z) * (0.65 + r * 0.7);
  gl_PointSize = max(1.5, size * uScale);
  float twinkle = 0.55 + 0.45 * sin(uTime * (0.8 + r * 2.4) + r * 50.0);
  float edge = smoothstep(-20.0, 60.0, p.y) * (1.0 - smoothstep(uRes.y - 120.0, uRes.y + 20.0, p.y));
  vA = twinkle * edge * mix(0.35, 0.95, r) * uReveal * mix(0.8, 0.42, z);
  vSoft = mix(0.28, 0.95, smoothstep(0.5, 1.0, z));   // depth of field: near dust is blurred
  vTint = r;
}`;
const DUST_FS = `${PRECISION}
varying float vA;
varying float vSoft;
varying float vTint;
void main() {
  vec2 c = gl_PointCoord * 2.0 - 1.0;
  float d = length(c);
  float core = 1.0 - smoothstep(1.0 - vSoft, 1.0, d);
  float glow = exp(-d * d * 4.0) * 0.6;
  float a = (core * 0.75 + glow) * vA;
  vec3 col = mix(vec3(1.0, 0.74, 0.36), vec3(1.0, 0.93, 0.78), vTint * 0.7 + core * 0.3);
  gl_FragColor = vec4(col * a, a);
}`;

class SilkRenderer {
  constructor(canvas, env) {
    this.canvas = canvas;
    this.env = env;
    const gl = getGL(canvas, {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      preserveDrawingBuffer: false,
      powerPreference: "low-power",
    });
    if (!gl) throw new Error("[bfh] WebGL unavailable");
    this.gl = gl;
    this.silk = makeProgram(gl, TRI_VS, SILK_FS);
    this.dust = makeProgram(gl, DUST_VS, DUST_FS);
    this.aPos = gl.getAttribLocation(this.silk.p, "aPos");
    this.aData = gl.getAttribLocation(this.dust.p, "aData");
    this.tri = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.tri);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.dustBuf = gl.createBuffer();
    this.count = 0;
    this.quality = env.lowPower ? 0.55 : 0.8;
    this.dustFactor = env.lowPower ? 0.5 : 1;
    this.w = 1;
    this.h = 1;
  }

  resize(w, h, mobile) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.mobile = mobile;
    // satin is smooth: it never needs more than ~1.25 device px per css px
    const scale = clamp(this.env.dpr * this.quality * (mobile ? 0.7 : 1), 0.45, mobile ? 1.1 : 1.25);
    const cw = Math.max(1, Math.round(this.w * scale));
    const ch = Math.max(1, Math.round(this.h * scale));
    if (this.canvas.width !== cw || this.canvas.height !== ch) {
      this.canvas.width = cw;
      this.canvas.height = ch;
    }
    this.scale = cw / this.w;
    const density = mobile ? 9000 : 7000;
    const n = Math.round(clamp((this.w * this.h) / density, mobile ? 40 : 70, mobile ? 110 : 200) * this.dustFactor);
    if (n !== this.count) this.seed(n);
  }

  seed(n) {
    const data = new Float32Array(n * 4);
    for (let i = 0; i < n; i += 1) {
      data[i * 4] = Math.random();
      data[i * 4 + 1] = Math.random();
      data[i * 4 + 2] = Math.random() ** 1.6; // more far dust than near bokeh
      data[i * 4 + 3] = Math.random();
    }
    const { gl } = this;
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dustBuf);
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    this.count = n;
  }

  degrade() {
    this.quality *= 0.72;
    this.dustFactor *= 0.6;
    this.resize(this.w, this.h, this.mobile);
  }

  render(time, par, reveal) {
    const { gl, silk, dust } = this;
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.disable(gl.BLEND);
    gl.useProgram(silk.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.tri);
    gl.enableVertexAttribArray(this.aPos);
    gl.vertexAttribPointer(this.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(silk.u.uRes, this.w, this.h);
    gl.uniform1f(silk.u.uScale, this.scale);
    gl.uniform1f(silk.u.uTime, time);
    gl.uniform2f(silk.u.uPar, par.x, par.y);
    gl.uniform1f(silk.u.uReveal, reveal);
    gl.uniform1f(silk.u.uMobile, this.mobile ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    if (!this.count) return;
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.useProgram(dust.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.dustBuf);
    gl.enableVertexAttribArray(this.aData);
    gl.vertexAttribPointer(this.aData, 4, gl.FLOAT, false, 0, 0);
    gl.uniform2f(dust.u.uRes, this.w, this.h);
    gl.uniform1f(dust.u.uScale, this.scale);
    gl.uniform1f(dust.u.uTime, time);
    gl.uniform2f(dust.u.uPar, par.x, par.y);
    gl.uniform1f(dust.u.uReveal, reveal);
    gl.drawArrays(gl.POINTS, 0, this.count);
  }

  destroy() {
    freeGL(this.gl, [this.silk, this.dust], [this.tri, this.dustBuf]);
    this.gl = null;
  }
}

/* ==================================================================
   2. "BLACK FRIDAY" in polished gold — bevel from a blurred glyph
      height-field, moving point light, studio reflections, sweep.
   ================================================================== */
const TITLE_FS = `${PRECISION}
varying vec2 vUv;
uniform sampler2D uTex;   // r: coverage, g: small blur, b: large blur, a: vertical position in the cap height
uniform vec2 uTexel;
uniform vec2 uSize;       // css px
uniform float uTime;
uniform vec3 uLight;      // css px, y up, z = height above the letters
uniform float uSweep;
uniform float uReveal;
uniform float uBevel;
uniform float uShadowOff;

vec3 gold(float x) {
  x = clamp(x, 0.0, 1.0);
  vec3 c0 = vec3(0.20, 0.10, 0.03);
  vec3 c1 = vec3(0.50, 0.30, 0.09);
  vec3 c2 = vec3(0.80, 0.57, 0.22);
  vec3 c3 = vec3(0.97, 0.83, 0.50);
  vec3 c4 = vec3(1.00, 0.97, 0.86);
  if (x < 0.25) return mix(c0, c1, x / 0.25);
  if (x < 0.55) return mix(c1, c2, (x - 0.25) / 0.30);
  if (x < 0.82) return mix(c2, c3, (x - 0.55) / 0.27);
  return mix(c3, c4, (x - 0.82) / 0.18);
}
float hgt(vec2 tc) {
  vec4 s = texture2D(uTex, tc);
  return s.g * 0.68 + s.b * 0.32;
}

void main() {
  vec2 tc = vec2(vUv.x, 1.0 - vUv.y);
  float front = uReveal * 1.35 - 0.2;
  float m = smoothstep(front, front - 0.16, tc.x);   // revealed to the left of the light front
  tc.y += (1.0 - m) * 0.05;                         // letters rise into place
  vec4 s = texture2D(uTex, tc);
  float a = s.r;
  float vy = s.a;

  float hl = hgt(tc - vec2(uTexel.x, 0.0));
  float hr = hgt(tc + vec2(uTexel.x, 0.0));
  float hu = hgt(tc - vec2(0.0, uTexel.y));
  float hd = hgt(tc + vec2(0.0, uTexel.y));
  vec2 g = vec2(hr - hl, hd - hu) * uBevel;
  vec3 N = normalize(vec3(-g.x, g.y, 1.0));

  vec2 pos = vUv * uSize;
  vec3 Ld = uLight - vec3(pos, 0.0);
  vec3 L = normalize(Ld);
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float ndl = max(dot(N, L), 0.0);
  float ndh = max(dot(N, H), 0.0);
  float att = 1.0 / (1.0 + dot(Ld.xy, Ld.xy) / (uLight.z * uLight.z * 6.0));

  vec3 R = reflect(vec3(0.0, 0.0, -1.0), N);
  float env = 0.48 + 0.55 * smoothstep(0.12, 0.5, R.y) * (1.0 - smoothstep(0.6, 0.95, R.y))
            - 0.38 * smoothstep(-0.05, -0.55, R.y) + 0.2 * smoothstep(0.35, 0.85, abs(R.x));

  float base = mix(0.95, 0.6, smoothstep(0.0, 0.47, vy));
  base = mix(base, 0.98, smoothstep(0.47, 0.56, vy) * (1.0 - smoothstep(0.56, 0.78, vy)));
  base = mix(base, 0.46, smoothstep(0.72, 1.0, vy));

  float bev = clamp(length(g) * 1.4, 0.0, 1.0);
  float I = mix(base, env, 0.25 + 0.55 * bev);
  I += ndl * 0.16 * att;
  float spec = pow(ndh, 70.0) * 1.3 + pow(ndh, 14.0) * 0.28;
  I += spec * att;
  float sx = tc.x - (1.0 - tc.y) * 0.18;
  float sweep = exp(-pow((sx - uSweep) / 0.045, 2.0));
  I += sweep * (0.45 + 0.55 * ndh);
  I += 0.035 * sin(uTime * 0.9 + tc.x * 6.0);

  vec3 col = gold(I) + vec3(1.0, 0.95, 0.85) * (spec * att * 0.45 + sweep * 0.12);
  float frontGlow = exp(-pow((tc.x - front) / 0.03, 2.0)) * step(0.001, uReveal) * (1.0 - step(0.999, uReveal));

  float aText = a * m;
  float sh = texture2D(uTex, tc - vec2(0.0, uShadowOff * uTexel.y)).b;
  float aShadow = sh * 0.72 * m;
  float glow = s.b * 0.28 * m;

  vec3 outC = col * aText;
  float outA = aText;
  outC += vec3(0.02, 0.003, 0.008) * aShadow * (1.0 - outA);
  outA += aShadow * (1.0 - outA);
  outC += vec3(0.95, 0.62, 0.22) * (glow * 0.35 + frontGlow * a * 0.9) * (1.0 - aText * 0.5);
  outA = clamp(outA + glow * 0.12, 0.0, 1.0);
  gl_FragColor = vec4(outC, outA);
}`;

function blurPass(src, dst, w, h, r, horizontal) {
  const inv = 1 / (2 * r + 1);
  if (horizontal) {
    for (let y = 0; y < h; y += 1) {
      const row = y * w;
      let acc = 0;
      for (let k = -r; k <= r; k += 1) acc += src[row + clamp(k, 0, w - 1)];
      for (let x = 0; x < w; x += 1) {
        dst[row + x] = acc * inv;
        acc += src[row + Math.min(x + r + 1, w - 1)] - src[row + Math.max(x - r, 0)];
      }
    }
  } else {
    for (let x = 0; x < w; x += 1) {
      let acc = 0;
      for (let k = -r; k <= r; k += 1) acc += src[clamp(k, 0, h - 1) * w + x];
      for (let y = 0; y < h; y += 1) {
        dst[y * w + x] = acc * inv;
        acc += src[Math.min(y + r + 1, h - 1) * w + x] - src[Math.max(y - r, 0) * w + x];
      }
    }
  }
}
function softBlur(src, w, h, r) {
  const a = Float32Array.from(src);
  const b = new Float32Array(src.length);
  for (let i = 0; i < 3; i += 1) {
    blurPass(a, b, w, h, r, true);
    blurPass(b, a, w, h, r, false);
  }
  return a;
}
function drawSpaced(ctx, text, x, y, spacing) {
  if (!spacing) {
    ctx.fillText(text, x, y);
    return;
  }
  let cx = x;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1];
    ctx.fillText(ch, cx, y);
    const adv = next ? ctx.measureText(ch + next).width - ctx.measureText(next).width : ctx.measureText(ch).width;
    cx += adv + spacing;
  }
}

class GoldTitle {
  constructor(el, env) {
    this.el = el;
    this.env = env;
    this.canvas = el.querySelector(".bfh-title__gl");
    this.words = [...el.querySelectorAll(".bfh-title__w")];
    const gl = getGL(this.canvas, { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: false });
    if (!gl) throw new Error("[bfh] WebGL unavailable");
    this.gl = gl;
    this.prog = makeProgram(gl, TRI_VS, TITLE_FS);
    this.aPos = gl.getAttribLocation(this.prog.p, "aPos");
    this.tri = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.tri);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    this.tex = gl.createTexture();
    this.ready = false;
    this.light = { x: 0, y: 0, z: 100 };
    this.sweep = -1;
    this.reveal = 1;
    this.fps30 = false;
    this.frame = 0;
  }

  layout() {
    const { el, gl } = this;
    const box = el.getBoundingClientRect();
    if (box.width < 10 || box.height < 10) return false;
    const cs = getComputedStyle(el);
    const fontSize = parseFloat(cs.fontSize);
    const pad = Math.round(fontSize * 0.42);
    const cssW = box.width + pad * 2;
    const cssH = box.height + pad * 2;
    const s = this.env.dpr;
    const W = Math.max(2, Math.round(cssW * s));
    const H = Math.max(2, Math.round(cssH * s));

    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const ctx = c.getContext("2d", { willReadFrequently: true });
    const family = cs.fontFamily;
    ctx.font = `${cs.fontWeight} ${fontSize * s}px ${family}`;
    const spacing = (parseFloat(cs.letterSpacing) || 0) * s;
    const nativeSpacing = "letterSpacing" in ctx;
    if (nativeSpacing) ctx.letterSpacing = `${spacing}px`;
    ctx.textBaseline = "alphabetic";
    const capH = ctx.measureText("H").actualBoundingBoxAscent || fontSize * s * 0.7;

    const lines = this.words.map((w) => {
      const r = w.getBoundingClientRect();
      const text = (w.textContent || "").toUpperCase();
      const m = ctx.measureText(text);
      const asc = m.fontBoundingBoxAscent || fontSize * s * 0.9;
      const desc = m.fontBoundingBoxDescent || fontSize * s * 0.25;
      const cy = (r.top + r.height / 2 - box.top + pad) * s;
      return { text, x: (r.left - box.left + pad) * s, y: cy + (asc - desc) / 2 };
    });

    ctx.fillStyle = "#fff";
    lines.forEach((l) => drawSpaced(ctx, l.text, l.x, l.y, nativeSpacing ? 0 : spacing));
    const A = ctx.getImageData(0, 0, W, H).data;
    ctx.clearRect(0, 0, W, H);
    lines.forEach((l) => {
      const grad = ctx.createLinearGradient(0, l.y - capH, 0, l.y);
      grad.addColorStop(0, "#000");
      grad.addColorStop(1, "#fff");
      ctx.fillStyle = grad;
      drawSpaced(ctx, l.text, l.x, l.y, nativeSpacing ? 0 : spacing);
    });
    const G = ctx.getImageData(0, 0, W, H).data;

    const n = W * H;
    const alpha = new Float32Array(n);
    for (let i = 0; i < n; i += 1) alpha[i] = A[i * 4 + 3] / 255;
    const r1 = Math.max(1, Math.round(fontSize * s * 0.018));
    const r2 = Math.max(2, Math.round(fontSize * s * 0.05));
    const b1 = softBlur(alpha, W, H, r1);
    const b2 = softBlur(alpha, W, H, r2);
    const data = new Uint8Array(n * 4);
    for (let i = 0; i < n; i += 1) {
      const o = i * 4;
      data[o] = A[o + 3];
      data[o + 1] = Math.min(255, b1[i] * 255 + 0.5);
      data[o + 2] = Math.min(255, b2[i] * 255 + 0.5);
      data[o + 3] = G[o];
    }

    Object.assign(this.canvas.style, {
      left: `${-pad}px`,
      top: `${-pad}px`,
      width: `${cssW}px`,
      height: `${cssH}px`,
    });
    this.canvas.width = W;
    this.canvas.height = H;
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    this.W = W;
    this.H = H;
    this.cssW = cssW;
    this.cssH = cssH;
    this.fontSize = fontSize;
    this.bevel = 1.9 * r1;
    this.shadowOff = fontSize * s * 0.055;
    if (!this.ready) this.light = { x: cssW * 0.3, y: cssH * 0.8, z: fontSize * 1.9 };
    this.ready = true;
    this.el.classList.add("is-gl");
    this.measure();
    return true;
  }

  measure() {
    this.rect = this.canvas.getBoundingClientRect();
  }

  update(time, pointer) {
    if (!this.ready) return;
    const { cssW, cssH, fontSize } = this;
    let tx = cssW * (0.5 + 0.4 * Math.sin(time * 0.33));
    let ty = cssH * (0.7 + 0.14 * Math.sin(time * 0.51 + 1.3));
    let tz = fontSize * 1.9;
    if (pointer.active && this.rect) {
      const k = pointer.weight;
      tx = lerp(tx, pointer.clientX - this.rect.left, k);
      ty = lerp(ty, this.rect.bottom - pointer.clientY, k);
      tz = lerp(tz, fontSize * 1.55, k);
    }
    const L = this.light;
    L.x += (tx - L.x) * 0.07;
    L.y += (ty - L.y) * 0.07;
    L.z += (tz - L.z) * 0.07;
  }

  render(time) {
    if (!this.ready) return;
    this.frame += 1;
    if (this.fps30 && this.frame % 2) return;
    const { gl, prog } = this;
    gl.viewport(0, 0, this.W, this.H);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog.p);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.tri);
    gl.enableVertexAttribArray(this.aPos);
    gl.vertexAttribPointer(this.aPos, 2, gl.FLOAT, false, 0, 0);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.tex);
    gl.uniform1i(prog.u.uTex, 0);
    gl.uniform2f(prog.u.uTexel, 1 / this.W, 1 / this.H);
    gl.uniform2f(prog.u.uSize, this.cssW, this.cssH);
    gl.uniform1f(prog.u.uTime, time);
    gl.uniform3f(prog.u.uLight, this.light.x, this.light.y, this.light.z);
    gl.uniform1f(prog.u.uSweep, this.sweep);
    gl.uniform1f(prog.u.uReveal, this.reveal);
    gl.uniform1f(prog.u.uBevel, this.bevel);
    gl.uniform1f(prog.u.uShadowOff, this.shadowOff);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  destroy() {
    this.el.classList.remove("is-gl");
    freeGL(this.gl, [this.prog], [this.tri], [this.tex]);
    this.gl = null;
  }
}

/* ==================================================================
   3. Mechanical split-flap countdown (never resets: absolute deadline)
   ================================================================== */
class FlipCountdown {
  constructor(root, deadlineMs, env) {
    this.root = root;
    this.deadline = deadlineMs;
    this.animated = !env.reduced;
    this.visible = true;
    this.units = ["d", "h", "m", "s"].map((k) => {
      const el = root.querySelector(`.bfh-flip[data-unit="${k}"]`);
      const q = (sel) => el.querySelector(sel);
      return {
        k,
        el,
        top: q(".bfh-flip__half--top .bfh-flip__num"),
        bottom: q(".bfh-flip__half--bottom .bfh-flip__num"),
        front: q(".bfh-flip__leaf--front .bfh-flip__num"),
        back: q(".bfh-flip__leaf--back .bfh-flip__num"),
        leafFront: q(".bfh-flip__leaf--front"),
        leafBack: q(".bfh-flip__leaf--back"),
        shadeTop: q(".bfh-flip__half--top .bfh-flip__shade"),
        shadeBottom: q(".bfh-flip__half--bottom .bfh-flip__shade"),
        shadeFront: q(".bfh-flip__leaf--front .bfh-flip__shade"),
        shadeBack: q(".bfh-flip__leaf--back .bfh-flip__shade"),
        value: null,
        anims: [],
        token: 0,
      };
    });
    this.sr = root.querySelector("[data-bfh-sr]");
    this.label = root.querySelector("[data-bfh-cd-label]");
    this.timer = 0;
    this.srKey = "";
  }

  remaining() {
    return this.deadline - Date.now();
  }

  static split(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
  }

  write(u, str) {
    u.top.textContent = str;
    u.bottom.textContent = str;
    u.front.textContent = str;
    u.back.textContent = str;
  }

  set(u, n, animate) {
    const str = String(Math.min(n, 99)).padStart(2, "0");
    if (u.value === str) return;
    const from = u.value === null ? str : u.value;
    u.value = str;
    if (!animate || !this.animated || !this.visible || document.hidden) {
      this.stop(u);
      this.write(u, str);
      return;
    }
    this.flip(u, from, str);
  }

  stop(u) {
    u.token += 1;
    u.anims.forEach((a) => a.cancel());
    u.anims = [];
    u.el.classList.remove("is-flipping");
  }

  flip(u, from, to, delay = 0) {
    this.stop(u);
    const token = u.token;
    u.top.textContent = to;
    u.bottom.textContent = from;
    u.front.textContent = from;
    u.back.textContent = to;
    u.el.classList.add("is-flipping");
    const D1 = 280;
    const D2 = 520;
    const run = (el, kf, opts) => {
      const a = el.animate(kf, { fill: "both", ...opts, delay: (opts.delay || 0) + delay });
      u.anims.push(a);
      return a;
    };
    // upper leaf falls (gravity: ease-in) and darkens as it turns away from the light
    run(u.leafFront, [{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], { duration: D1, easing: "cubic-bezier(.55,.05,.85,.4)" });
    run(u.shadeFront, [{ opacity: 0 }, { opacity: 0.9 }], { duration: D1, easing: "ease-in" });
    // the new top half emerges from the falling leaf's shadow
    run(u.shadeTop, [{ opacity: 0.95 }, { opacity: 0 }], { duration: D1 + 120, easing: "ease-out" });
    // lower leaf lands, hits the stop, bounces once, settles
    const land = run(
      u.leafBack,
      [
        { transform: "rotateX(90deg)", easing: "cubic-bezier(.45,0,.9,.55)" },
        { transform: "rotateX(0deg)", offset: 0.5, easing: "cubic-bezier(.2,.7,.4,1)" },
        { transform: "rotateX(17deg)", offset: 0.72, easing: "cubic-bezier(.6,0,.5,1)" },
        { transform: "rotateX(0deg)" },
      ],
      { duration: D2, delay: D1 },
    );
    run(u.shadeBack, [{ opacity: 0.95 }, { opacity: 0, offset: 0.5 }, { opacity: 0.18, offset: 0.72 }, { opacity: 0 }], { duration: D2, delay: D1 });
    // the old lower half is covered: its shadow grows, then it is replaced
    run(u.shadeBottom, [{ opacity: 0 }, { opacity: 0.7, offset: 0.9 }, { opacity: 0.7 }], { duration: D2 * 0.5, delay: D1 });
    land.finished
      .then(() => {
        if (token !== u.token) return;
        this.write(u, to);
        this.stop(u);
      })
      .catch(() => {});
  }

  update(animate) {
    const ms = this.remaining();
    const p = FlipCountdown.split(ms);
    this.units.forEach((u) => this.set(u, p[u.k], animate));
    const key = `${p.d}:${p.h}:${p.m}`;
    if (this.sr && key !== this.srKey) {
      this.srKey = key;
      const pl = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
      this.sr.textContent =
        ms > 0 ? `Il reste ${pl(p.d, "jour")}, ${pl(p.h, "heure")} et ${pl(p.m, "minute")}.` : "L’offre Black Friday est terminée.";
    }
    if (ms <= 0 && !this.root.hasAttribute("data-expired")) {
      this.root.setAttribute("data-expired", "");
      if (this.label) this.label.textContent = "L’offre Black Friday est terminée";
    }
    return ms;
  }

  /** Intro: every unit spins up from 00 to the live value, staggered. */
  powerOn(instant) {
    const p = FlipCountdown.split(this.remaining());
    this.units.forEach((u, i) => {
      const str = String(Math.min(p[u.k], 99)).padStart(2, "0");
      u.value = str;
      if (instant || !this.animated) {
        this.stop(u);
        this.write(u, str);
      } else {
        this.flip(u, "00", str, i * 110);
      }
    });
    this.schedule();
  }

  zero() {
    this.units.forEach((u) => {
      this.stop(u);
      u.value = "00";
      this.write(u, "00");
    });
  }

  start() {
    this.update(false);
    this.schedule();
  }

  schedule() {
    clearTimeout(this.timer);
    const ms = this.remaining();
    if (ms <= 0) {
      this.update(false);
      return;
    }
    this.timer = setTimeout(() => {
      this.update(true);
      this.schedule();
    }, (ms % 1000) + 25);
  }

  resync() {
    this.update(false);
    this.schedule();
  }

  destroy() {
    clearTimeout(this.timer);
    this.units.forEach((u) => this.stop(u));
  }
}

/* ==================================================================
   4. Opening timeline (WAAPI + numeric tweens on one clock)
   ================================================================== */
class Timeline {
  constructor() {
    this.anims = [];
    this.tweens = [];
    this.calls = [];
    this.end = 0;
    this.t0 = null;
    this.done = false;
    this.onDone = null;
  }

  to(el, keyframes, { at = 0, dur = 0.8, easing = EASE.out } = {}) {
    if (!el || typeof el.animate !== "function") return null;
    const a = el.animate(keyframes, { duration: dur * 1000, delay: at * 1000, easing, fill: "backwards" });
    this.anims.push(a);
    this.end = Math.max(this.end, at + dur);
    return a;
  }

  tween(set, { at = 0, dur = 1, from = 0, to = 1, fn = ease.outCubic } = {}) {
    this.tweens.push({ set, at, dur, from, to, fn });
    set(from);
    this.end = Math.max(this.end, at + dur);
  }

  call(fn, at) {
    this.calls.push({ fn, at, fired: false });
    this.end = Math.max(this.end, at);
  }

  start(now) {
    this.t0 = now;
  }

  update(now) {
    if (this.done || this.t0 === null) return;
    const t = (now - this.t0) / 1000;
    this.tweens.forEach((tw) => tw.set(lerp(tw.from, tw.to, tw.fn(clamp((t - tw.at) / tw.dur, 0, 1)))));
    this.calls.forEach((c) => {
      if (!c.fired && t >= c.at) {
        c.fired = true;
        c.fn(false);
      }
    });
    if (t >= this.end + 0.05) this.complete();
  }

  finish() {
    if (this.done) return;
    this.anims.forEach((a) => {
      try {
        a.finish();
      } catch (e) {
        /* already finished */
      }
    });
    this.tweens.forEach((tw) => tw.set(tw.to));
    this.calls.forEach((c) => {
      if (!c.fired) {
        c.fired = true;
        c.fn(true);
      }
    });
    this.complete();
  }

  complete() {
    if (this.done) return;
    this.done = true;
    if (this.onDone) this.onDone();
  }

  cancel() {
    this.anims.forEach((a) => a.cancel());
    this.done = true;
  }
}

/* ==================================================================
   5. Mount
   ================================================================== */
export function mountBlackFridayHero(root, { deadline } = {}) {
  if (!root || root.__bfh) return () => {};
  root.__bfh = true;
  const env = readEnv();
  const deadlineMs = Date.parse(deadline || DEFAULT_DEADLINE);
  const $ = (s) => root.querySelector(s);
  const $$ = (s) => [...root.querySelectorAll(s)];
  const cleanups = [];
  const on = (target, type, fn, opts) => {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  };

  const state = {
    time: 0,
    reveal: env.reduced ? 1 : 0,
    visible: true,
    mobile: env.mobile(),
    rect: root.getBoundingClientRect(),
    rectDirty: false,
    fpsLevel: 0,
    perf: { n: 0, sum: 0 },
  };
  const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, weight: 0, clientX: 0, clientY: 0 };

  /* ---------- renderers (each one degrades gracefully) ---------- */
  let silk = null;
  try {
    silk = new SilkRenderer($(".bfh-bg__silk"), env);
  } catch (e) {
    silk = null;
  }
  let title = null;
  try {
    title = new GoldTitle($(".bfh-title"), env);
  } catch (e) {
    title = null;
  }
  const countdown = new FlipCountdown(root, deadlineMs, env);

  /* ---------- layers, cards, buttons ---------- */
  const layers = $$(".bfh-layer").map((el) => ({ el, depth: parseFloat(el.dataset.depth) || 0 }));
  const cards = $$(".bfh-card").map((el) => ({
    el,
    tilt: el.querySelector(".bfh-card__tilt"),
    glare: el.querySelector(".bfh-card__glare"),
    shadow: el.querySelector(".bfh-card__shadow"),
    rx: 0,
    ry: 0,
    trx: 0,
    try: 0,
    gx: 50,
    gy: 0,
    hover: 0,
    thover: 0,
    rect: null,
  }));
  const buttons = $$(".bfh-btn").map((el) => ({ el, mx: 0, my: 0, tmx: 0, tmy: 0, press: 1, tpress: 1, rect: null }));

  /* ---------- sizing ---------- */
  let layoutTimer = 0;
  let fontsOk = !document.fonts;
  const relayoutTitle = () => {
    if (!title || !fontsOk) return;
    clearTimeout(layoutTimer);
    layoutTimer = setTimeout(() => {
      try {
        title.layout();
        if (env.reduced) title.render(state.time);
      } catch (e) {
        title.destroy();
        title = null;
      }
    }, 60);
  };
  const resize = () => {
    state.mobile = env.mobile();
    state.rect = root.getBoundingClientRect();
    if (silk) {
      silk.resize(root.clientWidth, root.clientHeight, state.mobile);
      if (!raf) silk.render(state.time, pointer, state.reveal);
    }
    const track = $(".bfh-marquee__track");
    if (track) {
      const groupW = track.scrollWidth / 2;
      root.style.setProperty("--bfh-marquee-dur", `${Math.max(20, groupW / (state.mobile ? 46 : 58)).toFixed(1)}s`);
    }
    relayoutTitle();
  };
  const ro = typeof ResizeObserver === "function" ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(root);
  else on(window, "resize", resize);

  if (title) {
    // the metal is rasterised from the real glyphs: wait for Cinzel (max 2.5 s)
    const ready = () => {
      if (fontsOk && title && title.ready) return;
      fontsOk = true;
      relayoutTitle();
    };
    const loading = document.fonts && document.fonts.load ? document.fonts.load(`700 64px "BFH Cinzel"`) : Promise.resolve();
    loading.then(ready, ready);
    const fallbackTimer = setTimeout(ready, 2500);
    cleanups.push(() => clearTimeout(fallbackTimer));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => fontsOk && relayoutTitle());
  }

  /* ---------- pointer & scroll ---------- */
  if (env.fine && !env.reduced) {
    on(root, "pointermove", (e) => {
      if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      const r = state.rect;
      pointer.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
      pointer.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
      pointer.clientX = e.clientX;
      pointer.clientY = e.clientY;
      pointer.active = true;
    });
    on(root, "pointerleave", () => {
      pointer.tx = 0;
      pointer.ty = 0;
      pointer.active = false;
    });

    cards.forEach((c) => {
      on(c.el, "pointerenter", () => {
        c.rect = c.el.getBoundingClientRect();
        c.thover = 1;
        c.el.classList.add("is-hover");
      });
      on(c.el, "pointermove", (e) => {
        if (!c.rect) c.rect = c.el.getBoundingClientRect();
        const x = clamp((e.clientX - c.rect.left) / c.rect.width, 0, 1);
        const y = clamp((e.clientY - c.rect.top) / c.rect.height, 0, 1);
        c.try = (x - 0.5) * 2 * 6.5;
        c.trx = -(y - 0.5) * 2 * 5;
        c.gx = x * 100;
        c.gy = y * 100;
      });
      on(c.el, "pointerleave", () => {
        c.trx = 0;
        c.try = 0;
        c.thover = 0;
        c.rect = null;
        c.el.classList.remove("is-hover");
      });
    });

    buttons.forEach((b) => {
      b.el.classList.add("is-mag");
      b.el.style.transition = "none";
      on(b.el, "pointerenter", () => {
        b.rect = b.el.getBoundingClientRect();
      });
      on(b.el, "pointermove", (e) => {
        if (!b.rect) b.rect = b.el.getBoundingClientRect();
        const dx = e.clientX - (b.rect.left + b.rect.width / 2);
        const dy = e.clientY - (b.rect.top + b.rect.height / 2);
        b.tmx = clamp(dx * 0.22, -11, 11);
        b.tmy = clamp(dy * 0.34, -7, 7);
      });
      on(b.el, "pointerleave", () => {
        b.tmx = 0;
        b.tmy = 0;
        b.tpress = 1;
        b.rect = null;
      });
      on(b.el, "pointerdown", () => {
        b.tpress = 0.955;
      });
      on(b.el, "pointerup", () => {
        b.tpress = 1;
      });
    });
  }

  // click micro-interaction (all devices): golden ripple from the touch point
  buttons.forEach((b) => {
    on(b.el, "pointerdown", (e) => {
      if (env.reduced) return;
      const bg = b.el.querySelector(".bfh-btn__bg");
      const r = b.el.getBoundingClientRect();
      const dot = document.createElement("span");
      dot.className = "bfh-ripple";
      dot.style.left = `${e.clientX - r.left}px`;
      dot.style.top = `${e.clientY - r.top}px`;
      bg.appendChild(dot);
      const a = dot.animate(
        [
          { transform: "scale(0)", opacity: 0.95 },
          { transform: `scale(${(r.width / 16) * 1.4})`, opacity: 0 },
        ],
        { duration: 700, easing: EASE.out },
      );
      a.finished.then(() => dot.remove()).catch(() => dot.remove());
    });
  });

  on(window, "scroll", () => {
    state.rectDirty = true;
  }, { passive: true });

  /* ---------- per-frame updates ---------- */
  const updatePointer = (dt) => {
    if (!env.fine || env.reduced) {
      // autonomous drift for touch screens: slow Lissajous float
      const t = state.time;
      pointer.x = Math.sin(t * 0.23) * 0.55;
      pointer.y = Math.sin(t * 0.31 + 1.1) * 0.4;
      return;
    }
    const k = 1 - Math.exp(-dt * 5);
    pointer.weight += ((pointer.active ? 1 : 0) - pointer.weight) * (1 - Math.exp(-dt * 3));
    // the scene keeps breathing when the mouse rests outside the banner
    const idle = 1 - pointer.weight;
    const t = state.time;
    const ix = Math.sin(t * 0.23) * 0.35 * idle;
    const iy = Math.sin(t * 0.31 + 1.1) * 0.25 * idle;
    pointer.x += (pointer.tx + ix - pointer.x) * k;
    pointer.y += (pointer.ty + iy - pointer.y) * k;
  };

  const applyParallax = () => {
    const r = state.rect;
    const scrolled = clamp(-r.top, 0, r.height);
    const amp = state.mobile ? 0.55 : 1;
    layers.forEach(({ el, depth }) => {
      const x = -pointer.x * depth * 16 * amp;
      const y = -pointer.y * depth * 10 * amp + scrolled * (0.55 - depth) * 0.32;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    });
  };

  const applyCards = (dt) => {
    const k = 1 - Math.exp(-dt * 9);
    cards.forEach((c) => {
      const moving = Math.abs(c.trx - c.rx) + Math.abs(c.try - c.ry) + Math.abs(c.thover - c.hover) > 0.003;
      if (!moving) return;
      c.rx += (c.trx - c.rx) * k;
      c.ry += (c.try - c.ry) * k;
      c.hover += (c.thover - c.hover) * k;
      c.tilt.style.transform = `perspective(1100px) rotateX(${c.rx.toFixed(3)}deg) rotateY(${c.ry.toFixed(3)}deg) translateZ(${(c.hover * 10).toFixed(2)}px)`;
      c.glare.style.setProperty("--gx", `${c.gx.toFixed(1)}%`);
      c.glare.style.setProperty("--gy", `${c.gy.toFixed(1)}%`);
      c.shadow.style.transform = `translate3d(${(-c.ry * 1.8).toFixed(2)}px, ${(c.rx * 1.4 + c.hover * 10).toFixed(2)}px, 0) scale(${(1 + c.hover * 0.05).toFixed(3)})`;
      c.shadow.style.opacity = (0.85 + c.hover * 0.15).toFixed(3);
    });
  };

  const applyButtons = (dt) => {
    const k = 1 - Math.exp(-dt * 12);
    buttons.forEach((b) => {
      if (Math.abs(b.tmx - b.mx) + Math.abs(b.tmy - b.my) + Math.abs(b.tpress - b.press) < 0.01) return;
      b.mx += (b.tmx - b.mx) * k;
      b.my += (b.tmy - b.my) * k;
      b.press += (b.tpress - b.press) * k;
      b.el.style.setProperty("--mx", `${b.mx.toFixed(2)}px`);
      b.el.style.setProperty("--my", `${b.my.toFixed(2)}px`);
      b.el.style.setProperty("--press", b.press.toFixed(4));
    });
  };

  // title light sweeps: during the intro (driven by the timeline) then every ~7 s
  const sweep = { start: -1, next: 0, auto: false };
  const updateSweep = (t) => {
    if (!title || !sweep.auto) return;
    if (sweep.start < 0 && t >= sweep.next) sweep.start = t;
    if (sweep.start >= 0) {
      const k = (t - sweep.start) / 1.5;
      title.sweep = -0.35 + 1.75 * ease.inOutSine(clamp(k, 0, 1));
      if (k >= 1) {
        sweep.start = -1;
        sweep.next = t + 6.5 + Math.random() * 1.5;
        title.sweep = -1;
      }
    }
  };

  const monitor = (dt) => {
    if (!timeline.done || state.fpsLevel >= 2) return;
    const p = state.perf;
    p.n += 1;
    p.sum += dt;
    if (p.n < 120) return;
    const avg = p.sum / p.n;
    p.n = 0;
    p.sum = 0;
    if (avg > 0.024) {
      state.fpsLevel += 1;
      if (silk) silk.degrade();
      if (title) title.fps30 = true;
    }
  };

  /* ---------- loop ---------- */
  let raf = 0;
  let last = 0;
  const frame = (now) => {
    raf = requestAnimationFrame(frame);
    const t = now / 1000;
    const dt = last ? Math.min(0.05, t - last) : 1 / 60;
    last = t;
    state.time += dt;
    if (state.rectDirty) {
      state.rectDirty = false;
      state.rect = root.getBoundingClientRect();
      if (title) title.measure();
    }
    timeline.update(now);
    updatePointer(dt);
    applyParallax();
    applyCards(dt);
    applyButtons(dt);
    updateSweep(state.time);
    if (silk) silk.render(state.time, pointer, state.reveal);
    if (title) {
      title.update(state.time, pointer);
      title.render(state.time);
    }
    monitor(dt);
  };
  const start = () => {
    if (raf || env.reduced || !state.visible || document.hidden) return;
    last = 0;
    root.classList.remove("is-paused");
    raf = requestAnimationFrame(frame);
  };
  const stop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    root.classList.add("is-paused");
  };

  const io =
    typeof IntersectionObserver === "function"
      ? new IntersectionObserver(
          ([entry]) => {
            state.visible = entry.isIntersecting;
            countdown.visible = entry.isIntersecting;
            if (state.visible) start();
            else stop();
          },
          { rootMargin: "80px 0px" },
        )
      : null;
  if (io) io.observe(root);
  on(document, "visibilitychange", () => {
    if (document.hidden) stop();
    else {
      countdown.resync();
      start();
    }
  });

  /* ---------- opening choreography ---------- */
  const timeline = new Timeline();
  const intro = !env.reduced && typeof root.animate === "function";
  if (intro) {
    root.setAttribute("data-intro", "on");
    const tl = timeline;
    const up = (y = 14) => [
      { opacity: 0, transform: `translate3d(0, ${y}px, 0)` },
      { opacity: 1, transform: "none" },
    ];

    // 0.0 — environment: the light turns on and spreads
    tl.tween((v) => (state.reveal = v), { at: 0, dur: 2.3, fn: ease.inOutCubic });
    tl.to($(".bfh-marquee"), [{ opacity: 0 }, { opacity: 1 }], { at: 0.1, dur: 0.9, easing: "linear" });

    // 0.4 — satin & pastries emerge from the dark, one after the other
    const pastryOrder = [".bfh-pastry--cupcakes", ".bfh-pastry--wedding", ".bfh-pastry--cake", ".bfh-pastry--bow"];
    pastryOrder.forEach((sel, i) => {
      const img = $(sel);
      if (!img || getComputedStyle(img).display === "none") return;
      const baseFilter = getComputedStyle(img).filter;
      const f0 = `brightness(0.25) saturate(0.6) ${baseFilter === "none" ? "" : baseFilter}`.trim();
      const f1 = `brightness(1) saturate(1) ${baseFilter === "none" ? "" : baseFilter}`.trim();
      tl.to(
        img,
        [
          { opacity: 0, transform: `translate3d(0, ${sel.includes("bow") ? -18 : 26}px, 0) scale(1.06)`, filter: f0, "--bfh-reveal": "0%" },
          { opacity: 1, transform: "none", filter: f1, "--bfh-reveal": "170%" },
        ],
        { at: 0.4 + i * 0.15, dur: 1.7, easing: EASE.outSoft },
      );
    });

    // 0.65 — eyebrow
    tl.to($(".bfh-eyebrow"), up(8), { at: 0.6, dur: 0.9 });
    $$(".bfh-eyebrow__rule").forEach((el, i) =>
      tl.to(el, [{ transform: "scaleX(0)", transformOrigin: i ? "0 50%" : "100% 50%" }, { transform: "scaleX(1)", transformOrigin: i ? "0 50%" : "100% 50%" }], {
        at: 0.75,
        dur: 1.1,
      }),
    );

    // 0.8 — the title is revealed by a travelling light, 1.2 — gold sweep across the letters
    if (title) {
      tl.tween((v) => (title.reveal = v), { at: 0.8, dur: 1.15, fn: ease.outQuart });
      tl.tween((v) => (title.sweep = v), { at: 1.2, dur: 1.35, from: -0.35, to: 1.4, fn: ease.inOutSine });
    }
    $$(".bfh-title__w").forEach((w, i) =>
      tl.to(w, [{ opacity: 0, clipPath: "inset(0 100% 0 0)" }, { opacity: 1, clipPath: "inset(0 -10% 0 0)" }], { at: 0.8 + i * 0.18, dur: 1 }),
    );

    // 1.0 — ribbon unfurls from its centre, subtitle follows
    tl.to(
      $(".bfh-ribbon"),
      [
        { clipPath: "inset(-20% 50% -40% 50%)", transform: "scale(0.94)" },
        { clipPath: "inset(-20% -2% -40% -2%)", transform: "none" },
      ],
      { at: 1.0, dur: 0.85 },
    );
    tl.to($(".bfh-subtitle"), up(10), { at: 1.15, dur: 0.85 });

    // 1.5 — countdown panel, then every flap spins up to the live value
    tl.to(
      $(".bfh-countdown"),
      [
        { opacity: 0, transform: "translate3d(0, 16px, 0) scale(0.97)" },
        { opacity: 1, transform: "none" },
      ],
      { at: 1.5, dur: 0.75 },
    );
    countdown.zero();
    tl.call((instant) => countdown.powerOn(instant), 1.62);

    // 1.8 — offers rise in 3D, masked from the bottom
    $$(".bfh-card").forEach((card, i) => {
      tl.to(
        card,
        [
          { opacity: 0, transform: "perspective(1000px) translate3d(0, 46px, 0) rotateX(16deg)", clipPath: "inset(100% -80px -60px -80px)" },
          { opacity: 1, transform: "perspective(1000px) translate3d(0, 0, 0) rotateX(0deg)", clipPath: "inset(-80px -80px -60px -80px)" },
        ],
        { at: 1.8 + i * 0.15, dur: 1.05 },
      );
    });
    $$(".bfh-tab").forEach((el) =>
      tl.to(
        el,
        [
          { opacity: 0, transform: "translate(-50%, -10%)" },
          { opacity: 1, transform: "translate(-50%, -55%)" },
        ],
        { at: 2.1, dur: 0.6, easing: EASE.outBack },
      ),
    );
    $$(".bfh-polaroid").forEach((el, i) => {
      const rot = getComputedStyle(el).getPropertyValue("--r").trim() || "0deg";
      tl.to(
        el,
        [
          { opacity: 0, transform: `translate3d(0, -16px, 0) rotate(calc(${rot} - 8deg)) scale(1.12)` },
          { opacity: 1, transform: `rotate(${rot})` },
        ],
        { at: 2.0 + i * 0.07, dur: 0.7, easing: EASE.outBack },
      );
    });
    $$(".bfh-sparks").forEach((el) => tl.to(el, [{ opacity: 0, scale: "0.3" }, { opacity: 1, scale: "1" }], { at: 2.35, dur: 0.5, easing: EASE.outBack }));
    $$(".bfh-card__head, .bfh-card__sub, .bfh-pill").forEach((el, i) => tl.to(el, up(8), { at: 1.95 + (i % 3) * 0.06, dur: 0.7 }));

    // 2.2 — price transformation
    const trio = $('[data-price="trio"]');
    const duo = $('[data-price="duo"]');
    const priceIn = (wrap, at) => {
      if (!wrap) return;
      const box = wrap.querySelector(".bfh-price__box");
      tl.to(box, [{ opacity: 0, transform: "scale(0.82)" }, { opacity: 1, transform: "none" }], { at, dur: 0.65, easing: EASE.outBack });
      wrap.querySelectorAll(".bfh-d, .bfh-price__cur").forEach((d, i) =>
        tl.to(d, [{ transform: "translate3d(0, 105%, 0)", opacity: 0 }, { transform: "none", opacity: 1 }], { at: at + 0.12 + i * 0.07, dur: 0.6, easing: EASE.outBack }),
      );
      const halo = wrap.querySelector(".bfh-price__halo");
      tl.to(halo, [{ opacity: 0, transform: "scale(0.6)" }, { opacity: 1, transform: "scale(1.15)", offset: 0.45 }, { opacity: 0.55, transform: "none" }], { at: at + 0.25, dur: 1.1 });
    };
    if (trio) {
      const old = trio.querySelector(".bfh-price__old");
      const strike = trio.querySelector(".bfh-price__strike");
      tl.to(old, up(8), { at: 2.15, dur: 0.5 });
      tl.to(strike, [{ transform: "rotate(-11deg) scaleX(0)" }, { transform: "rotate(-11deg) scaleX(1)" }], { at: 2.4, dur: 0.45, easing: EASE.inOut });
      priceIn(trio, 2.6);
    }
    priceIn(duo, 2.25);
    $$(".bfh-brush").forEach((el, i) =>
      tl.to(el, [{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: "inset(-20% -4% -20% 0)" }], { at: 2.45 + i * 0.15, dur: 0.7, easing: EASE.inOut }),
    );
    $$(".bfh-seal").forEach((el) =>
      tl.to(
        el,
        [
          { opacity: 0, transform: "rotate(-24deg) scale(1.9)" },
          { opacity: 1, transform: "rotate(8deg) scale(1)" },
        ],
        { at: 2.75, dur: 0.55, easing: EASE.outBack },
      ),
    );

    // 2.6 — buttons come forward with a glint
    buttons.forEach((b, i) => {
      tl.to(b.el, [{ opacity: 0, transform: "translate3d(0, 12px, 0) scale(0.96)" }, { opacity: 1, transform: "none" }], { at: 2.6 + i * 0.1, dur: 0.6 });
      tl.call((instant) => {
        if (instant) return;
        b.el.classList.add("is-glint");
        setTimeout(() => b.el.classList.remove("is-glint"), 1100);
      }, 2.85 + i * 0.12);
    });
    tl.to($(".bfh-upsell"), up(10), { at: 2.7, dur: 0.7 });
    $$(".bfh-perks li").forEach((li, i) => tl.to(li, up(8), { at: 2.8 + i * 0.07, dur: 0.6 }));

    // 3.0 — stable: only ambient motion remains
    tl.onDone = () => {
      root.setAttribute("data-intro", "off");
      sweep.auto = true;
      sweep.next = state.time + 4.5;
    };

    // any intent to interact fast-forwards the film: offers are never held hostage
    const skip = () => timeline.finish();
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach((type) => on(window, type, skip, { passive: true, once: true }));
    on(root, "focusin", skip);
    on(window, "scroll", () => {
      if (window.scrollY > 40) skip();
    }, { passive: true });
  } else {
    countdown.start();
    if (title) title.reveal = 1;
    sweep.auto = !env.reduced;
  }

  /* ---------- go ---------- */
  resize();
  if (silk) {
    silk.render(state.time, pointer, state.reveal);
    $(".bfh-bg__silk").classList.add("is-ready");
  }
  timeline.start(performance.now());
  if (!intro) timeline.done = true;
  start();


  /* ---------- teardown ---------- */
  return () => {
    stop();
    timeline.cancel();
    clearTimeout(layoutTimer);
    countdown.destroy();
    if (ro) ro.disconnect();
    if (io) io.disconnect();
    cleanups.forEach((fn) => fn());
    if (silk) silk.destroy();
    if (title) title.destroy();
    layers.forEach(({ el }) => (el.style.transform = ""));
    cards.forEach((c) => {
      c.tilt.style.transform = "";
      c.shadow.style.transform = "";
      c.el.classList.remove("is-hover");
    });
    buttons.forEach((b) => {
      b.el.classList.remove("is-mag", "is-glint");
      b.el.style.removeProperty("transition");
      ["--mx", "--my", "--press"].forEach((p) => b.el.style.removeProperty(p));
    });
    $(".bfh-bg__silk")?.classList.remove("is-ready");
    root.classList.remove("is-paused");
    root.removeAttribute("data-expired");
    root.setAttribute("data-intro", "off");
    delete root.__bfh;
  };
}

export default mountBlackFridayHero;

// exposed for tests and custom layouts
export { FlipCountdown };
