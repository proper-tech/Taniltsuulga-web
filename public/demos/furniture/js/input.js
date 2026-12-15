// Pointer and keyboard: select, drag, walk, nudge, rotate, delete.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.
import * as THREE from 'three';
import { t } from './i18n.js';
import { $ } from './data.js';
import { flyTo, renderer, camera, controls, groups, animated } from './core.js';
import { selectShowroom, stopTour, show } from './showroom.js';
import { buildPlanRoom, planCamera, scheduleFit, evaluatePlan, selectPlan, pointer, clampInside, snap, plan, ray, floorPlane } from './planner.js';
import { closeSheet, addToCart, closeCart, toast, nudge } from './shop.js';
import { mode } from './main.js';

// ---------------------------------------------------------------- pointer: select, drag, walk
export let downAt = null;
renderer.domElement.addEventListener('pointerdown', e => {
  downAt = [e.clientX, e.clientY];
  stopTour();
  if (mode !== 'planner') return;
  pointer(e);
  const hit = ray.intersectObjects(plan.items.map(i => i.holder), true)[0];
  if (hit){
    let n = hit.object; while (n && !n.userData.planItem) n = n.parent;
    const item = n.userData.planItem; selectPlan(item);
    const pt = new THREE.Vector3(); ray.ray.intersectPlane(floorPlane, pt);
    plan.drag = { item, off: item.holder.position.clone().sub(pt) };
    controls.enabled = false; renderer.domElement.setPointerCapture(e.pointerId);
    renderer.domElement.style.cursor = 'grabbing';
  }
});
renderer.domElement.addEventListener('pointermove', e => {
  if (!plan.drag){
    if (e.pointerType === 'mouse' && (mode === 'planner' || mode === 'showroom') && !downAt){
      pointer(e);
      const targets = mode === 'planner' ? plan.items.map(i => i.holder) : show.items.map(i => i.root);
      renderer.domElement.style.cursor = ray.intersectObjects(targets, true).length ? (mode === 'planner' ? 'grab' : 'pointer') : '';
    }
    return;
  }
  pointer(e); const pt = new THREE.Vector3();
  if (ray.ray.intersectPlane(floorPlane, pt)){
    const p = plan.drag.item.holder.position; p.x = pt.x + plan.drag.off.x; p.z = pt.z + plan.drag.off.z;
    snap(plan.drag.item); clampInside(plan.drag.item); evaluatePlan();
  }
});
renderer.domElement.addEventListener('pointerup', e => {
  const moved = downAt && Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6;
  downAt = null;
  if (plan.drag){ plan.drag = null; controls.enabled = true; renderer.domElement.style.cursor = 'grab'; if (moved && plan.ok) nudge('plan'); return; }
  if (moved) return;
  pointer(e);
  if (mode === 'planner'){
    const hit = ray.intersectObjects(plan.items.map(i => i.holder), true)[0];
    if (!hit) selectPlan(null);
  } else if (mode === 'showroom' && show.ready){
    const hit = ray.intersectObjects(groups.showroom.children, true)[0];
    if (!hit) return;
    let n = hit.object; while (n && !n.userData.item) n = n.parent;
    if (n) selectShowroom(n.userData.item);
    else if (hit.face && hit.face.normal.y > 0.9 && hit.point.y < 0.05){
      // Tap the floor to walk there, keeping the gaze direction.
      const dir = controls.target.clone().sub(camera.position); dir.y = 0; dir.normalize();
      const pos = hit.point.clone(); pos.y = 1.5; flyTo(pos, pos.clone().addScaledVector(dir, 1.6).setY(1.0), 1.1);
      ripple(hit.point);
    }
  }
});
// A ring on the floor where you tapped to walk.
export const rippleMesh = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.2, 48), new THREE.MeshBasicMaterial({ color:'#ffffff', transparent:true, opacity:0, depthWrite:false }));
rippleMesh.rotation.x = -Math.PI / 2; groups.showroom.add(rippleMesh);
export let rip = null;
export function ripple(p){ rippleMesh.position.set(p.x, 0.01, p.z); rip = { t:0 }; }
export function stepRipple(dt){
  if (rip){ rip.t += dt / 0.7; rippleMesh.scale.setScalar(1 + rip.t * 1.6); rippleMesh.material.opacity = 0.8 * (1 - rip.t); if (rip.t >= 1){ rip = null; rippleMesh.material.opacity = 0; } }
}

addEventListener('keydown', e => {
  if (document.activeElement.tagName === 'INPUT') return;
  if (e.key === 'Escape'){ closeSheet(); closeCart(); $('#ar').classList.remove('show'); }
  if (mode === 'planner' && plan.sel && (e.key === 'r' || e.key === 'R')) rotateSel();
  if (mode === 'planner' && plan.sel && (e.key === 'Delete' || e.key === 'Backspace')) deleteSel();
  const dir = { ArrowLeft:[-1, 0], ArrowRight:[1, 0], ArrowUp:[0, -1], ArrowDown:[0, 1] }[e.key];
  if (mode === 'planner' && plan.sel && dir){
    e.preventDefault(); const s = e.shiftKey ? 0.1 : 0.01, p = plan.sel.holder.position;
    p.x += dir[0] * s; p.z += dir[1] * s; clampInside(plan.sel); evaluatePlan();
  }
});
export function rotateSel(){ const it = plan.sel; if (!it) return; it.rot = (it.rot + 1) % 4; it.spinTo = it.rot * Math.PI / 2; if (it.spinTo === 0 && it.holder.rotation.y > Math.PI) it.holder.rotation.y -= Math.PI * 2; snap(it); clampInside(it); evaluatePlan(); }
export function deleteSel(){ const it = plan.sel; if (!it) return; it.tag.element.remove(); plan.grp.remove(it.holder); animated.delete(it.it); plan.items.splice(plan.items.indexOf(it), 1); selectPlan(null); }
$('#rotBtn').onclick = rotateSel; $('#delBtn').onclick = deleteSel;
$('#openPlanBtn').onclick = () => { const it = plan.sel; if (!it) return; it.it.target = it.it.target ? 0 : 1; selectPlan(it); };
$('#pClear').onclick = () => { for (const it of plan.items){ it.tag.element.remove(); plan.grp.remove(it.holder); animated.delete(it.it); } plan.items = []; selectPlan(null); };
export function readRoom(refit = true){
  const clamp = (id, a, b) => { const el = $('#' + id); el.value = Math.min(b, Math.max(a, Math.round(+el.value || a))); return +el.value / 100; };
  plan.room = { w:clamp('pw', 150, 1200), d:clamp('pd', 150, 1200), h:clamp('ph', 200, 400) };
  // Pull pieces back inside when the room shrinks.
  for (const it of plan.items) clampInside(it);
  buildPlanRoom();
  if (refit) planCamera(); else scheduleFit();
}
for (const id of ['pw', 'pd', 'ph']){
  const el = $('#' + id);
  el.addEventListener('change', () => readRoom());
  el.addEventListener('keydown', e => { if (e.key === 'Enter') el.blur(); });
  el.addEventListener('focus', () => el.select());
}
// Press and hold a ± button to keep stepping, faster the longer it is held.
document.querySelectorAll('[data-step]').forEach(b => {
  let timer = null, n = 0;
  const step = () => { const [id, s] = b.dataset.step.split(':'); const el = $('#' + id); el.value = +el.value + +s * (n > 12 ? 5 : 1); readRoom(false); n++; };
  const stop = () => { clearTimeout(timer); timer = null; };
  b.addEventListener('pointerdown', e => { e.preventDefault(); n = 0; step(); const rep = () => { step(); timer = setTimeout(rep, n > 6 ? 45 : 90); }; timer = setTimeout(rep, 380); });
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, stop);
  b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); n = 0; step(); } });
});
$('#pToCart').onclick = () => { if (!plan.items.length) return toast(t('addFirst'), 'warn'); for (const i of plan.items) addToCart(i.p, true); toast(t('nAdded', plan.items.length)); };
