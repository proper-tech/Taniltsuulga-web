// Renderer, scene, lights, model loading, opening parts, finishes, camera flights, dimension lines.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { t, tx, cm } from './i18n.js';
import { PRODUCTS, reduce, $, S, invalidate } from './data.js';
import { paintEnter } from './main.js';

// ---------------------------------------------------------------- renderer
export const host = $('#gl');
export const renderer = new THREE.WebGLRenderer({ antialias:true, powerPreference:'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.AgXToneMapping; renderer.toneMappingExposure = 1.0;
host.appendChild(renderer.domElement);
export const labelR = new CSS2DRenderer({ element: $('#labels') });

export const scene = new THREE.Scene();
export const STUDIO_BG = (() => {
  // A soft studio backdrop: warm paper, lighter at the centre.
  const c = document.createElement('canvas'); c.width = 32; c.height = 512; const g = c.getContext('2d');
  const grd = g.createLinearGradient(0, 0, 0, 512); grd.addColorStop(0, '#efebe5'); grd.addColorStop(0.62, '#f7f4ef'); grd.addColorStop(1, '#e9e3da');
  g.fillStyle = grd; g.fillRect(0, 0, 32, 512);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
})();
scene.background = STUDIO_BG;
export const pmrem = new THREE.PMREMGenerator(renderer);
export const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environment = envTex;

export const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 200);
export const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true; controls.dampingFactor = 0.08; controls.autoRotateSpeed = 0.7;

export const hemi = new THREE.HemisphereLight('#fff7ea', '#cdbba0', 0.5); scene.add(hemi);
export const sun = new THREE.DirectionalLight('#fff0dc', 1.4);
sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0003; sun.shadow.normalBias = 0.02;
export const fill = new THREE.DirectionalLight('#e8eeff', 0); scene.add(fill);
scene.add(sun, sun.target);

export const groups = { showroom:new THREE.Group(), product:new THREE.Group(), planner:new THREE.Group() };
for (const g of Object.values(groups)) { g.visible = false; scene.add(g); }
// ---------------------------------------------------------------- loading
export const manager = new THREE.LoadingManager();
export const loader = new GLTFLoader(manager);
export const texLoader = new THREE.TextureLoader(manager);
export let progress = 0;
manager.onProgress = (u, a, b) => { progress = Math.max(progress, Math.round(a / b * 100)); paintEnter(); };
export const cache = {}, packs = {};
// The models are stored as {gltf, bin}: glTF JSON plus base64 geometry, with textures as separate .jpg files.
// They are joined back into an in-memory GLB here, because the host serves neither .glb nor data: URLs.
export function b64(s){ const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
export function glb(json, bin){
  const enc = new TextEncoder().encode(JSON.stringify(json));
  const jl = Math.ceil(enc.length / 4) * 4, bl = Math.ceil(bin.length / 4) * 4;
  const out = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
  dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); out.set(enc, 20); out.fill(0x20, 20 + enc.length, 20 + jl);
  dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); out.set(bin, 28 + jl);
  return out.buffer;
}
export function loadPack(name){
  if (!packs[name]){ manager.itemStart(name); packs[name] = fetch(`glb/${name}.json`).then(r => r.json()).finally(() => manager.itemEnd(name)); }
  return packs[name];
}
export function loadGLB(name){
  if (!cache[name]) cache[name] = loadPack(name).then(pk => new Promise((res, rej) =>
    loader.parse(glb(pk.gltf, b64(pk.bin)), 'glb/', g => res(g.scene), rej)));
  return cache[name];
}
// For AR the viewer needs one self-contained file, so the textures are folded back into the binary.
export async function standaloneGLB(name){
  const pk = await loadPack(name), js = structuredClone(pk.gltf);
  for (const m of js.materials || []) if (m.name) m.name = m.name.replace(/^Silver /, '');
  let bin = b64(pk.bin); const parts = [bin]; let len = bin.length;
  for (const im of js.images || []){
    const data = new Uint8Array(await (await fetch('glb/' + im.uri)).arrayBuffer());
    const pad = (4 - len % 4) % 4; if (pad){ parts.push(new Uint8Array(pad)); len += pad; }
    js.bufferViews.push({ buffer:0, byteOffset:len, byteLength:data.length });
    im.bufferView = js.bufferViews.length - 1; im.mimeType = im.uri.endsWith('.png') ? 'image/png' : 'image/jpeg'; delete im.uri;
    parts.push(data); len += data.length;
  }
  const all = new Uint8Array(len); let o = 0; for (const p of parts){ all.set(p, o); o += p.length; }
  js.buffers = [{ byteLength:len }];
  return new Blob([glb(js, all)], { type:'model/gltf-binary' });
}
// A model instance: its own copy of the nodes, its own copy of the finish material, and a list of the parts that open.
export const OPEN_RE = /^OPEN_(ry|rx|tz|tx)_(-?\d+)(mm)?/;
export const FIN_MATS = new Set(PRODUCTS.map(p => p.mat));
export async function instance(name){
  const src = await loadGLB(name);
  const root = src.clone(true);
  const movers = [], fin = new Map();
  root.traverse(n => {
    if (n.isMesh){
      n.castShadow = true; n.receiveShadow = true;
      if (FIN_MATS.has(n.material.name)){
        if (!fin.has(n.material.name)){ const m = n.material.clone(); m.userData.orig = n.material.color.clone(); fin.set(n.material.name, m); }
        n.material = fin.get(n.material.name);
      }
    }
    const m = OPEN_RE.exec(n.name);
    if (m){
      const v = +m[2], amt = m[3] ? v / 1000 : THREE.MathUtils.degToRad(v);
      movers.push({ n, op:m[1], amt, base: m[1][0] === 'r' ? n.rotation[m[1][1]] : n.position[m[1][1] === 'z' ? 'z' : 'x'] });
    }
  });
  const it = { root, movers, fin, t:0, target:0, glb:name, tint:null };
  animated.add(it); invalidate();
  return it;
}
export const animated = new Set();
export function stepOpen(it, dt){
  if (it.tint){
    // Ease the finish colour rather than snapping it.
    it.tint.k = Math.min(1, it.tint.k + dt * 3.2);
    const e = 1 - (1 - it.tint.k) ** 3;
    it.tint.m.color.lerpColors(it.tint.a, it.tint.b, reduce ? 1 : e);
    if (it.tint.k >= 1) it.tint = null;
  }
  if (Math.abs(it.target - it.t) < 0.0005) return;
  it.t += (it.target - it.t) * (reduce ? 1 : Math.min(1, dt * 4.5));
  const k = it.t;
  for (const m of it.movers){
    if (m.op === 'ry') m.n.rotation.y = m.base + m.amt * k;
    else if (m.op === 'rx') m.n.rotation.x = m.base + m.amt * k;
    else if (m.op === 'tz') m.n.position.z = m.base + m.amt * k;
    else m.n.position.x = m.base + m.amt * k;
  }
}
export function applyFinish(it, p, fi = p.fi, instant = false){
  const m = it.fin.get(p.mat); if (!m) return;
  const f = p.finishes[fi];
  const goal = f.orig ? m.userData.orig.clone() : new THREE.Color(f.c);
  invalidate();
  if (instant){ m.color.copy(goal); it.tint = null; } else it.tint = { m, a:m.color.clone(), b:goal, k:0 };
}
export const finishName = p => p.fi ? tx(p.finishes[p.fi].n) : '';
// ---------------------------------------------------------------- camera moves
export function flyTo(pos, target, dur = 1.3){
  invalidate();
  if (reduce){ camera.position.copy(pos); controls.target.copy(target); controls.update(); return; }
  S.fly = { t:0, dur, p0:camera.position.clone(), p1:pos.clone(), t0:controls.target.clone(), t1:target.clone() };
}
export function fitDistance(radius){
  const vf = THREE.MathUtils.degToRad(camera.fov) / 2, hf = Math.atan(Math.tan(vf) * camera.aspect);
  return radius / Math.sin(Math.min(vf, hf));
}
// ---------------------------------------------------------------- dimension lines
export function dimLines(p, W, H, D, yOff = 0){
  const grp = new THREE.Group(); const mat = new THREE.LineBasicMaterial({ color:'#191816' });
  const seg = (a, b, text, tick) => {
    grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), mat));
    for (const e of [a, b]) grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([e.clone().addScaledVector(tick, -0.035), e.clone().addScaledVector(tick, 0.035)]), mat));
    const el = document.createElement('div'); el.className = 'dim'; el.textContent = text;
    const o = new CSS2DObject(el); o.position.copy(a).add(b).multiplyScalar(0.5); grp.add(o);
  };
  const o = 0.09, Y = new THREE.Vector3(0,1,0), X = new THREE.Vector3(1,0,0);
  const mt = p.bed ? t('mattress') + ' ' : '';
  seg(new THREE.Vector3(-W/2, H + o, D/2), new THREE.Vector3(W/2, H + o, D/2), mt + cm(p.w), Y);
  seg(new THREE.Vector3(W/2 + o, 0, D/2), new THREE.Vector3(W/2 + o, H, D/2), cm(p.h), X);
  seg(new THREE.Vector3(W/2 + o, 0.005, -D/2), new THREE.Vector3(W/2 + o, 0.005, D/2), mt + cm(p.d), Y);
  grp.position.y = yOff;
  return grp;
}
export const footprint = p => p.bed ? [p.foot[0] / 100, p.h / 100, p.foot[1] / 100] : [p.w / 100, p.h / 100, p.d / 100];
