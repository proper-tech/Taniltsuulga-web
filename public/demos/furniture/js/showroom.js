// The walk-through showroom: hotspots, selecting a piece, the guided tour.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { t, tx } from './i18n.js';
import { byId, SHOWROOM_KEYS, TOUR, fmt, phone, S, track } from './data.js';
import { loadGLB, instance, flyTo, fitDistance, camera, controls, groups, texLoader } from './core.js';
import { openSheet, closeSheet, nudge } from './shop.js';
import { dockShowroom, mode } from './main.js';

// ---------------------------------------------------------------- SHOWROOM
export const show = { items:[], hotspots:[], ready:false, sel:null };
export async function buildShowroom(){
  const g = groups.showroom;
  const [room, decor, lm] = await Promise.all([
    loadGLB('room'), loadGLB('decor'),
    new Promise(r => texLoader.load('img/lightmap.webp', r)),
  ]);
  lm.colorSpace = THREE.SRGBColorSpace; lm.flipY = false; lm.channel = 1;
  // The room shell carries Cycles-baked light (sun patch, soft shadows, bounce), so it is drawn unlit with its lightmap.
  room.traverse(n => {
    if (!n.isMesh) return;
    const src = n.material;
    n.material = new THREE.MeshBasicMaterial({ map:src.map || null, color:src.color, lightMap:lm, lightMapIntensity:S.SCENE.lightmapScale * Math.PI });
  });
  g.add(room, decor);
  decor.traverse(n => { if (n.isMesh){ n.castShadow = true; n.receiveShadow = true; } });
  for (const [key, [x, z, r]] of Object.entries(S.SCENE.layout)){
    const it = await instance(key);
    it.root.position.set(x, 0, z); it.root.rotation.y = r;
    it.key = key; it.pid = SHOWROOM_KEYS[key]; it.root.userData.item = it;
    g.add(it.root); show.items.push(it);
    // A hotspot floats above each piece with its name and price.
    const el = document.createElement('div'); el.className = 'hs';
    el.onclick = e => { e.stopPropagation(); stopTour(); selectShowroom(it); };
    const box = new THREE.Box3().setFromObject(it.root);
    const lab = new CSS2DObject(el); lab.position.set((box.min.x + box.max.x) / 2, box.max.y + 0.18, (box.min.z + box.max.z) / 2);
    g.add(lab); show.hotspots.push({ lab, el, it });
  }
  paintHotspots();
  show.ready = true;
}
export function paintHotspots(){
  for (const { el, it } of show.hotspots){
    const p = byId[it.pid];
    // A piece that is one size of a product shows that size's price.
    const price = p.variants?.find(v => v.glb === it.key)?.price ?? p.price;
    el.innerHTML = `<i></i>${tx(p.name)}<span>${price ? fmt(price) : t('ask')}</span>`;
    el.classList.toggle('sel', show.sel === it);
  }
}
export function heroFov(){
  if (mode === 'showroom' && camera.aspect < 1 && !S.fovAnim) return 86;
  // The intro picture is 16:9 and covers the screen; match its crop so the photo and the live room line up.
  const h = S.SCENE.hero, a = camera.aspect, A = 16 / 9;
  return a > A ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(h.fov / 2)) * A / a)) : h.fov;
}
export function heroView(){
  const h = S.SCENE.hero;
  camera.fov = heroFov(); camera.updateProjectionMatrix();
  camera.position.set(...h.pos); controls.target.set(...h.target); controls.update();
}
export function selectShowroom(it){
  show.sel = it; paintHotspots();
  const box = new THREE.Box3().setFromObject(it.root), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const r = Math.max(s.x, s.y, s.z) * 0.62 + 0.25;
  const [rw, rd] = S.SCENE.room;
  // Stand in front of the piece, inside the room.
  const front = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0,1,0), it.root.rotation.y);
  const side = !phone() ? new THREE.Vector3(front.z, 0, -front.x).multiplyScalar(-r * 0.35) : new THREE.Vector3();
  const pos = c.clone().addScaledVector(front, fitDistance(r) * 0.95).add(side); pos.y = Math.max(1.25, c.y + 0.35);
  pos.x = THREE.MathUtils.clamp(pos.x, -rw/2 + 0.35, rw/2 - 0.35); pos.z = THREE.MathUtils.clamp(pos.z, 0.4, rd - 0.25);
  flyTo(pos, c);
  openSheet(byId[it.pid], it);
}
export function clampRoom(){
  if (mode !== 'showroom' || !S.SCENE) return;
  const [rw, rd, rh] = S.SCENE.room, p = camera.position, t = controls.target;
  p.x = THREE.MathUtils.clamp(p.x, -rw/2 + 0.25, rw/2 - 0.25); p.z = THREE.MathUtils.clamp(p.z, 0.25, rd - 0.2); p.y = THREE.MathUtils.clamp(p.y, 0.5, rh - 0.25);
  t.x = THREE.MathUtils.clamp(t.x, -rw/2 + 0.1, rw/2 - 0.1); t.z = THREE.MathUtils.clamp(t.z, 0.1, rd - 0.1); t.y = THREE.MathUtils.clamp(t.y, 0.3, rh - 0.4);
}
// Guided tour: visit each piece in turn, opening its doors.
export let tour = null;
export function startTour(){
  stopTour(); tour = { i:0, timers:[] }; dockShowroom(); track('demo_tour');
  const step = () => {
    if (!tour) return;
    if (tour.i >= TOUR.length){ stopTour(); closeSheet(); flyHome(); track('demo_tour_done'); nudge('tour'); return; }
    const it = show.items.find(x => x.key === TOUR[tour.i]);
    show.items.forEach(x => x.target = 0);
    selectShowroom(it);
    tour.timers.push(setTimeout(() => { if (tour) it.target = 1; }, 1300));
    tour.started = performance.now(); tour.i++;
    tour.timers.push(setTimeout(step, 5200));
  };
  step();
}
export function stopTour(){
  if (!tour) return;
  tour.timers.forEach(clearTimeout); tour = null;
  if (mode === 'showroom') dockShowroom();
}
export function flyHome(){ const h = S.SCENE.hero; flyTo(new THREE.Vector3(...h.pos), new THREE.Vector3(...h.target)); show.sel = null; paintHotspots(); }
