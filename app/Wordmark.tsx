"use client";
// The name before the footer, as liquid metal (2026-12-08, owner: "the name animation at the bottom of crz.studio,
// on ours"). The same idea, written here from scratch: when the name comes into view, molten silver pours into the
// outlined letters from the bottom with a wavy surface and a bright lip; once full, the surface keeps drifting
// slowly, and moving the mouse sends a bump and a ring of ripples through it that bend the letters' edges and
// catch a faint blue sheen (the site's accent). One WebGL quad, no library (PRODUCT.md: no new dependencies).
// The letters are drawn into a mask from the real text's positions (one Range per character), so the canvas lies
// exactly on the outlined name underneath. Under reduced motion, without WebGL, or if the context is lost, the
// plain CSS version stays (globals.css, "wordmark"). Drawing runs only while the name is on screen.
import { useEffect, useRef } from "react";
import { T } from "./lang";

const VERT = `attribute vec2 position; varying vec2 vUv;
void main() { vUv = position * 0.5 + 0.5; gl_Position = vec4(position, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 vUv;
uniform sampler2D uMask;   // the letters, white on black
uniform sampler2D uSoft;   // the same, blurred: gives the letters a rounded bevel
uniform vec2 uRes;
uniform vec2 uBand;        // bottom and top of the letters, in uv
uniform float uBase;       // the line the letters stand on, in uv: the reflection's mirror
uniform vec2 uPointer;     // canvas pixels, y up
uniform float uTime, uFill, uPush, uRing;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
// a slowly folding surface: noise looked up through noise
float liquid(vec2 p) {
  vec2 q = vec2(noise(p + vec2(0.0, uTime * 0.3)), noise(p + vec2(5.2, 1.3) - uTime * 0.2));
  return noise(p * 1.7 + q * 2.0 + uTime * 0.15) * 0.6 + noise(p * 3.9 - q + uTime * 0.1) * 0.4;
}
float ripple(vec2 px) {
  float r = length((px - uPointer) / uRes.y);
  return exp(-r * r * 20.0) * uPush + sin(r * 32.0 - uRing * 9.0) * exp(-r * 4.0) * uPush * 0.5;
}
float bevel(vec2 uv) { float s = texture2D(uSoft, uv).r; return s * s * (3.0 - 2.0 * s); }
// a studio around the letters: dark floor, soft sky, one bright band, a cool light from the left
vec3 env(vec3 r) {
  vec3 c = mix(vec3(0.04, 0.045, 0.055), vec3(0.55, 0.58, 0.63), smoothstep(-0.6, 0.5, r.y));
  c += vec3(1.0) * exp(-pow((r.y - 0.35) * 7.0, 2.0)) * 0.9;
  c += vec3(0.62, 0.75, 1.0) * exp(-pow((r.x + 0.4) * 6.0, 2.0)) * 0.35;
  return c;
}

void main() {
  vec2 px = vUv * uRes, tx = vec2(2.0) / uRes;
  // the reflection (the name: tusgal): below the letters the picture is mirrored about the line under them, as on
  // dark water, wavering a little more the further down it goes. The ripples use the real position (px), so the
  // mouse rings the reflection where it actually is.
  float bandH = uBand.y - uBand.x;
  // under the line, a tail of a letter (g, у) is still the letter; everywhere else it is the reflection
  float below = vUv.y < uBase && texture2D(uMask, vUv).r < 0.04 ? uBase - vUv.y : 0.0;
  vec2 uv = vUv;
  if (below > 0.0) {
    uv.y = uBase + below;
    uv.x += (sin(vUv.y * 140.0 + uTime * 9.0) * 0.6 + sin(vUv.y * 61.0 - uTime * 6.0)) * 0.0016 * (0.4 + below / bandH * 3.0);
  }
  vec2 p = (uv - 0.5) * vec2(uRes.x / uRes.y, 1.0) * 2.0;

  float bx = bevel(uv + vec2(tx.x, 0.0)) - bevel(uv - vec2(tx.x, 0.0));
  float by = bevel(uv + vec2(0.0, tx.y)) - bevel(uv - vec2(0.0, tx.y));
  float rx = ripple(px + vec2(2.0, 0.0)) - ripple(px - vec2(2.0, 0.0));
  float ry = ripple(px + vec2(0.0, 2.0)) - ripple(px - vec2(0.0, 2.0));
  float h = liquid(p);
  float nx = liquid(p + vec2(0.01, 0.0)) - h, ny = liquid(p + vec2(0.0, 0.01)) - h;

  vec2 slope = vec2(nx, ny) / 0.01 * 0.25 + vec2(bx, by) * 3.0 + vec2(rx, ry) * 1.5;
  vec3 n = normalize(vec3(-slope, 1.0));
  float mask = texture2D(uMask, uv + n.xy * 0.008 + vec2(rx, ry) * 0.02).r;

  // the pour: a level rising through the letters, its surface wavy until it is full
  float local = (uv.y - uBand.x) / bandH;
  float wave = sin(uv.x * 24.0 + uTime * 14.0) * 0.035 + sin(uv.x * 8.0 - uTime * 9.0) * 0.025;
  float calm = 1.0 - smoothstep(0.85, 1.0, uFill);
  float level = uFill * 1.25 - 0.1 + wave * calm;
  float alpha = mask * (1.0 - smoothstep(level - 0.012, level + 0.012, local));

  vec3 v = vec3(0.0, 0.0, -1.0);
  vec2 split = vec2(rx, ry) * 0.6 + vec2(bx, by) * 0.4;   // a little colour separation at edges and ripples
  vec3 col = vec3(env(reflect(v, normalize(n + vec3(split, 0.0)))).r,
                  env(reflect(v, n)).g,
                  env(reflect(v, normalize(n - vec3(split, 0.0)))).b);
  col = col * 1.45 + 0.06;
  float film = clamp(length(vec2(rx, ry)) * 6.0, 0.0, 0.7);
  vec3 sheen = 0.55 + 0.45 * cos(6.2832 * (h * 1.5 + uTime * 0.05 + vec3(0.55, 0.65, 0.8)));
  col = mix(col, col * sheen * 1.5, film);
  col += pow(1.0 - clamp(n.z, 0.0, 1.0), 2.0) * 0.5;
  col += smoothstep(level - 0.06, level, local) * calm * 0.6;   // the bright lip on the rising surface

  // the reflection is darker and cooler than the letters, and fades out over about half their height
  if (below > 0.0) {
    alpha *= 0.32 * (1.0 - smoothstep(0.0, bandH * 0.55, below));
    col *= vec3(0.78, 0.84, 1.0);
  }
  gl_FragColor = vec4(col * alpha, alpha);
}`;

export default function Wordmark() {
  const box = useRef<HTMLParagraphElement>(null);
  const cvs = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current, canvas = cvs.current;
    if (!el || !canvas || !document.documentElement.classList.contains("js-motion")) return;
    const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src); gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = shader(gl.VERTEX_SHADER, VERT), fs = shader(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(prog, "position");
    gl.enableVertexAttribArray(pos); gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = { base: U("uBase"), res: U("uRes"), band: U("uBand"), ptr: U("uPointer"), time: U("uTime"), fill: U("uFill"), push: U("uPush"), ring: U("uRing") };
    gl.uniform1i(U("uMask"), 0); gl.uniform1i(U("uSoft"), 1);
    const tex = (unit: number) => {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };
    const maskTex = tex(0), softTex = tex(1);
    const upload = (unit: number, t: WebGLTexture, src: HTMLCanvasElement) => {
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    };

    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    // draw the letters where the page put them, into the mask and (blurred) the bevel texture
    // where the letters sit, as one string: when it changes (padding, font, width, language) the mask is redrawn
    let drawnFor = "";
    const where = () => {
      const span = [...el.querySelectorAll<HTMLElement>("span[lang]")].find(s => s.getClientRects().length);
      return `${el.offsetWidth}x${el.offsetHeight}:${span?.offsetLeft},${span?.offsetTop},${span?.offsetWidth}:${span?.textContent}`;
    };
    const layout = () => {
      const r = el.getBoundingClientRect();
      if (!r.width) return;
      drawnFor = where();
      canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
      const span = [...el.querySelectorAll<HTMLElement>("span[lang]")].find(s => s.getClientRects().length);
      const node = span?.firstChild;
      if (!node || node.nodeType !== Node.TEXT_NODE) return;
      const cs = getComputedStyle(el);
      const m = document.createElement("canvas");
      m.width = canvas.width; m.height = canvas.height;
      const c = m.getContext("2d")!;
      c.fillStyle = "#000"; c.fillRect(0, 0, m.width, m.height);
      c.font = `${cs.fontWeight} ${parseFloat(cs.fontSize) * dpr}px ${cs.fontFamily}`;
      c.fillStyle = "#fff"; c.textBaseline = "alphabetic";
      const text = node.textContent ?? "", fm = c.measureText(text);
      const range = document.createRange();
      let baseline = 0;
      for (let i = 0; i < text.length; i++) {
        range.setStart(node, i); range.setEnd(node, i + 1);
        const g = range.getBoundingClientRect();
        baseline = (g.top - r.top) * dpr + fm.fontBoundingBoxAscent;
        if (text[i] !== " ") c.fillText(text[i], (g.left - r.left) * dpr, baseline);
      }
      upload(0, maskTex, m);
      // the bevel: a quarter-size copy, box-blurred three times (cheap, and works where canvas filters don't)
      const s = document.createElement("canvas");
      s.width = Math.max(1, Math.round(m.width / 4)); s.height = Math.max(1, Math.round(m.height / 4));
      const sc = s.getContext("2d", { willReadFrequently: true })!;
      sc.drawImage(m, 0, 0, s.width, s.height);
      const img = sc.getImageData(0, 0, s.width, s.height), d = img.data, w = s.width, h = s.height;
      const rad = Math.max(1, Math.round(parseFloat(cs.fontSize) * dpr * 0.035 / 4));
      const a = new Float32Array(w * h), b = new Float32Array(w * h);
      for (let k = 0; k < w * h; k++) a[k] = d[k * 4];
      for (let pass = 0; pass < 3; pass++) {
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          let sum = 0, n = 0;
          for (let o = -rad; o <= rad; o++) { const xx = x + o; if (xx >= 0 && xx < w) { sum += a[y * w + xx]; n++; } }
          b[y * w + x] = sum / n;
        }
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
          let sum = 0, n = 0;
          for (let o = -rad; o <= rad; o++) { const yy = y + o; if (yy >= 0 && yy < h) { sum += b[yy * w + x]; n++; } }
          a[y * w + x] = sum / n;
        }
      }
      for (let k = 0; k < w * h; k++) { d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = a[k]; d[k * 4 + 3] = 255; }
      sc.putImageData(img, 0, 0);
      upload(1, softTex, s);
      const top = baseline - fm.actualBoundingBoxAscent, bottom = baseline + fm.actualBoundingBoxDescent;
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform2f(u.band, 1 - bottom / canvas.height, 1 - top / canvas.height);
      gl.uniform1f(u.base, 1 - baseline / canvas.height);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw();
    };

    const st = { fill: 0, push: 0, ring: 0, time: 0, x: -1e4, y: -1e4, lx: 0, ly: 0 };
    let raf = 0, on = false, last = performance.now(), pour = -1, dead = false;
    const draw = () => {
      gl.uniform1f(u.time, st.time); gl.uniform1f(u.fill, st.fill);
      gl.uniform2f(u.ptr, st.x, st.y); gl.uniform1f(u.push, st.push); gl.uniform1f(u.ring, st.ring);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const tick = (now: number) => {
      raf = 0;
      if (!on || dead) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (where() !== drawnFor) layout();
      st.time += 0.35 * dt;
      st.push *= Math.exp(-1.6 * dt); st.ring += dt;
      if (pour >= 0) {                            // 2.2 s, eased in and out
        const k = Math.min(1, (now - pour) / 2200);
        st.fill = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
        if (k >= 1) pour = -1;
      }
      draw();
      raf = requestAnimationFrame(tick);
    };
    const start = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };

    const move = (e: PointerEvent) => {
      const dist = Math.hypot(e.clientX - st.lx, e.clientY - st.ly);
      st.lx = e.clientX; st.ly = e.clientY;
      if (!on || st.fill < 0.6) return;
      const r = canvas.getBoundingClientRect();
      const x = (e.clientX - r.left) * dpr, y = (r.bottom - e.clientY) * dpr;
      if (x < 0 || y < 0 || x > canvas.width || y > canvas.height) return;
      if (Math.hypot(x - st.x, y - st.y) > 140 * dpr) st.ring = 0;
      st.x = x; st.y = y; st.push = Math.min(1, st.push + 0.012 * dist);
    };
    const seen = new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) start(); });
    const full = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { pour = performance.now(); full.disconnect(); }
    }, { threshold: 0.6 });
    const lost = (e: Event) => { e.preventDefault(); dead = true; el.classList.remove("is-gl"); };
    const resized = new ResizeObserver(() => layout());
    const relang = new MutationObserver(() => layout());

    let cancelled = false;
    document.fonts.ready.then(() => {
      if (cancelled) return;
      el.classList.add("is-gl");
      layout();
      seen.observe(el); full.observe(el); resized.observe(el, { box: "border-box" });
      relang.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
      canvas.addEventListener("webglcontextlost", lost);
      addEventListener("pointermove", move, { passive: true });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      seen.disconnect(); full.disconnect(); resized.disconnect(); relang.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      removeEventListener("pointermove", move);
      el.classList.remove("is-gl");
      gl.deleteTexture(maskTex); gl.deleteTexture(softTex); gl.deleteBuffer(buf);
      gl.deleteProgram(prog); gl.deleteShader(vs); gl.deleteShader(fs);
    };
  }, []);

  return (
    <p ref={box} className="wordmark" aria-hidden="true">
      <T en="Tusgal XP" mn="Тусгал XP" />
      <canvas ref={cvs} className="wordmark__gl" />
    </p>
  );
}
