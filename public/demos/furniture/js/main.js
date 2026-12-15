// Entry point: bottom tools, switching modes, language switch, render loop, start-up.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.
import * as THREE from 'three';
import { setLang, LANG, t, tx } from './i18n.js';
import { ic } from './icons.js';
import { PLANNER_START, byId, $, img, phone, S, invalidate, track, QUERY } from './data.js';
import { loadGLB, stepOpen, host, renderer, labelR, scene, STUDIO_BG, camera, controls, hemi, sun, fill, groups, progress, animated } from './core.js';
import { buildShowroom, paintHotspots, heroFov, heroView, clampRoom, startTour, stopTour, flyHome, show, tour } from './showroom.js';
import { setupProductStage, showProduct, clearDims, addDims, buildRail, prod, currentGlb } from './product.js';
import { buildPlanRoom, planCamera, setTopControls, zoomBy, addPlanItem, evaluatePlan, selectPlan, buildAddList, loadPlan, sharePlan, plan, meas } from './planner.js';
import { stepRipple, rip } from './input.js';
import { openSheet, keepScroll, closeSheet, saveCart, renderCart, closeCart, openAR, hideNudge, sheetState } from './shop.js';

// ---------------------------------------------------------------- dock (bottom tools)
export let mode = 'intro';
export function dock(html, hint, dark){
  $('#dock').innerHTML = html;
  const h = $('#hint'); h.hidden = !hint; h.innerHTML = hint || ''; h.classList.toggle('dark', !!dark);
}
export function dockShowroom(){
  const open = show.items.some(i => i.target);
  dock(`<button class="db" id="cTour">${tour ? `<span class="ring" id="tourRing"></span><span>${t('stopTour')}</span>` : `${ic('play')}<span>${t('tour')}</span>`}</button>
        <button class="db" id="cHome">${ic('home')}<span class="lbm">${t('startPos')}</span></button>
        <button class="db ${open ? 'on' : ''}" id="cAll">${ic('door')}<span class="lbm">${open ? t('allClose') : t('allOpen')}</span></button>`, t('hintShow'), true);
  $('#cTour').onclick = () => tour ? stopTour() : startTour();
  $('#cHome').onclick = () => { stopTour(); closeSheet(); flyHome(); };
  $('#cAll').onclick = () => { stopTour(); const o = !show.items.some(i => i.target); show.items.forEach(i => i.target = o ? 1 : 0); dockShowroom(); };
}
export function dockProduct(){
  const it = prod.it, o = it && it.target;
  dock(`${it && it.movers.length ? `<button class="db ${o ? 'on' : ''}" id="cOpen">${ic('door')}<span class="lbm">${o ? t('closeDoors') : t('openDoors')}</span></button>` : ''}
        <button class="db ${prod.showDims ? 'on' : ''}" id="cDims">${ic('ruler')}<span class="lbm">${t('dims')}</span></button>
        <button class="db ${prod.spin ? 'on' : ''}" id="cSpin">${ic('spin')}<span class="lbm">${t('spin')}</span></button>
        <span class="dsep"></span>
        <button class="db acc" id="cAR">${ic('ar')}<span>${t('ar')}</span></button>`);
  if ($('#cOpen')) $('#cOpen').onclick = () => { prod.it.target = prod.it.target ? 0 : 1; dockProduct(); if (sheetState) keepScroll(() => openSheet(sheetState.p, null)); };
  $('#cDims').onclick = () => { prod.showDims = !prod.showDims; prod.showDims ? addDims() : clearDims(); dockProduct(); };
  $('#cSpin').onclick = () => { prod.spin = !prod.spin; dockProduct(); };
  $('#cAR').onclick = () => openAR(prod.p);
}
export function dockPlanner(){
  dock(`<button class="db ${plan.top ? '' : 'on'}" id="v3">${ic('cube')}<span>${t('view3d')}</span></button>
        <button class="db ${plan.top ? 'on' : ''}" id="vT">${ic('top')}<span>${t('viewTop')}</span></button>
        <span class="dsep"></span>
        <button class="db" id="zOut" aria-label="${t('zoomOut')}" title="${t('zoomOut')}">${ic('minus')}</button>
        <button class="db" id="zFit" aria-label="${t('fit')}" title="${t('fit')}">${ic('fit')}<span class="lbm">${t('fit')}</span></button>
        <button class="db" id="zIn" aria-label="${t('zoomIn')}" title="${t('zoomIn')}">${ic('plus')}</button>`, t(plan.top ? 'hintTop' : 'hintPlan') + (plan.top ? ' · ' + t('hintPlan').split(' · ').slice(0, 1).join('') : ''));
  $('#zOut').onclick = () => zoomBy(1.25); $('#zIn').onclick = () => zoomBy(0.8); $('#zFit').onclick = () => planCamera();
  $('#v3').onclick = () => { plan.top = false; planCamera(); dockPlanner(); };
  $('#vT').onclick = () => { plan.top = true; planCamera(); dockPlanner(); };
}
// ---------------------------------------------------------------- modes
export function moveInd(){
  const b = document.querySelector('.tabs button.on'), ind = $('.tabs .ind');
  if (!b) return; ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px';
}
export function setMode(m){
  const from = mode; mode = m;
  document.body.dataset.mode = m; syncUrl(); track('demo_mode', { mode:m }); invalidate();
  stopTour();
  for (const [k, g] of Object.entries(groups)) g.visible = k === m;
  document.querySelectorAll('.tabs button').forEach(b => { b.classList.toggle('on', b.dataset.mode === m); b.setAttribute('aria-selected', b.dataset.mode === m); }); moveInd();
  $('#rail').hidden = m !== 'product'; $('#plan').hidden = m !== 'planner';
  $('#selTool').classList.toggle('show', m === 'planner' && !!plan.sel);
  document.body.classList.toggle('selp', m === 'planner' && !!plan.sel);
  for (const [k, g] of Object.entries(groups)) g.traverse(n => { if (n.isCSS2DObject) n.visible = k === m; });
  if (from === 'planner' || m === 'planner') resize();
  closeSheet(); closeCart(); hideNudge();
  S.fly = null; controls.autoRotate = false; setTopControls(false); $('#labels').classList.remove('in3d'); meas.traverse(n => n.isCSS2DObject && n.element.remove()); meas.clear();
  renderer.domElement.style.cursor = '';
  if (m === 'showroom'){
    scene.background = new THREE.Color('#2a2622');
    hemi.intensity = 0.22; scene.environmentIntensity = 0.38; fill.intensity = 0;
    const [rw] = S.SCENE.room;
    sun.position.set(rw/2 + 3, 3.6, 2.2); sun.target.position.set(0.5, 0, 2.6); sun.intensity = 0.9;
    Object.assign(sun.shadow.camera, { left:-5, right:5, top:4, bottom:-4, near:0.5, far:16 }); sun.shadow.camera.updateProjectionMatrix();
    camera.fov = heroFov(); camera.updateProjectionMatrix();
    controls.minDistance = 0.3; controls.maxDistance = 6; controls.maxPolarAngle = Math.PI * 0.62;
    dockShowroom();
    if (from === 'intro') heroView(); else flyHome();
  } else if (m === 'product'){
    scene.background = STUDIO_BG;
    hemi.intensity = 0.5; scene.environmentIntensity = 0.8;
    sun.position.set(-2.5, 5, 3.5); sun.target.position.set(0, 0.6, 0); sun.intensity = 1.6;
    fill.position.set(3, 2, 2); fill.intensity = 0.35;
    Object.assign(sun.shadow.camera, { left:-3, right:3, top:3, bottom:-3, near:0.5, far:15 }); sun.shadow.camera.updateProjectionMatrix();
    camera.fov = 35; camera.updateProjectionMatrix(); controls.maxPolarAngle = Math.PI * 0.49;
    buildRail();
    showProduct(prod.p, currentGlb(prod.p));
  } else if (m === 'planner'){
    scene.background = STUDIO_BG;
    hemi.intensity = 0.55; scene.environmentIntensity = 0.75; sun.intensity = 1.5; fill.intensity = 0.2;
    camera.fov = 40; camera.updateProjectionMatrix();
    resize(); buildPlanRoom(); planCamera(); dockPlanner();
  }
}
// Keep the address in step with what is on screen, so a copied link opens the same thing.
export function syncUrl(){
  const q = new URLSearchParams();
  if (mode === 'product') q.set('product', prod.p.id); else if (mode === 'planner') q.set('mode', 'planner');
  const s = q.toString();
  try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch {}
}
document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => { if (mode !== 'intro' && b.dataset.mode !== mode) setMode(b.dataset.mode); });
document.querySelectorAll('.brand').forEach(a => a.onclick = e => { e.preventDefault(); if (mode !== 'intro') setMode('showroom'); });
// ---------------------------------------------------------------- language switch
export function paintStatic(){
  document.documentElement.lang = LANG;
  document.querySelectorAll('[data-t]').forEach(el => { el.innerHTML = t(el.dataset.t); });
  document.querySelectorAll('[data-lang]').forEach(b => b.textContent = LANG === 'mn' ? 'EN' : 'MN');
  paintEnter();
}
document.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => {
  setLang(LANG === 'mn' ? 'en' : 'mn');
  paintStatic(); buildRail(); buildAddList(); paintHotspots(); evaluatePlan(); moveInd();
  if (plan.sel) selectPlan(plan.sel);
  if (mode === 'showroom') dockShowroom(); else if (mode === 'product'){ dockProduct(); if (prod.showDims) addDims(); } else if (mode === 'planner'){ dockPlanner(); buildPlanRoom(); }
  if (sheetState) keepScroll(() => openSheet(sheetState.p, sheetState.liveItem));
  if ($('#cart').classList.contains('open')) renderCart();
});
export let ready = false;
export function paintEnter(){
  $('#prog').style.width = (ready ? 100 : progress) + '%';
  $('#enterLb').innerHTML = ready ? `${t('enter')}${ic('arrow')}` : failed ? `${t('loadErr')} · ${t('retry')}` : `${t('loading')} <span class="num">${progress}%</span>`;
}
export let failed = false;
// ---------------------------------------------------------------- loop
// Panels cover part of the screen; shift the picture so the subject sits in the space that is left.
export function uiInsets(){
  const sheetOpen = $('#sheet').classList.contains('open') || $('#cart').classList.contains('open');
  if (phone()){
    let t = 0, b = 0;
    if (mode === 'product') t = 200;
    if (mode === 'planner'){ t = 112; b = 64; }
    if (sheetOpen) b = $('#sheet').offsetHeight * 0.92;
    return [0, 0, t, b];
  }
  let l = 0, r = 0;
  if (mode === 'product') l = $('#rail').offsetWidth + 14;
  if (mode === 'planner') l = $('#plan').offsetWidth + 14;
  if (sheetOpen) r = $('#sheet').offsetWidth + 14;
  return [l, r, 0, 0];
}
export const off = { x:0, y:0 };
export function applyOffset(dt){
  const [l, r, t, b] = uiInsets(), tx = (l - r) / 2, ty = (b - t) / 2;
  const k = dt ? Math.min(1, dt * 6) : 1;
  off.x += (tx - off.x) * k; off.y += (ty - off.y) * k;
  const w = host.clientWidth, h = host.clientHeight;
  if (Math.abs(off.x) < 0.5 && Math.abs(off.y) < 0.5 && !tx && !ty){ if (camera.view && camera.view.enabled) camera.clearViewOffset(); return false; }
  camera.setViewOffset(w, h, -off.x, off.y, w, h);
  return Math.abs(tx - off.x) > 0.5 || Math.abs(ty - off.y) > 0.5;   // still sliding into place
}
export function resize(){
  // On phones the planner panel takes the lower half, so the 3D view shrinks to the space above it.
  const shrink = phone() && mode === 'planner' ? $('#plan').offsetHeight : 0;
  host.style.bottom = shrink + 'px'; $('#labels').style.bottom = shrink + 'px';
  $('#dock').style.bottom = shrink ? shrink + 12 + 'px' : '';
  $('#selTool').style.bottom = shrink ? shrink + 12 + 'px' : '';
  const w = host.clientWidth, h = host.clientHeight;
  renderer.setSize(w, h); labelR.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
  if (mode === 'intro' && S.SCENE) heroView();
  moveInd(); invalidate();
}
addEventListener('resize', resize);
controls.addEventListener('start', () => { S.fly = null; if (mode === 'product' && prod.spin){ prod.spin = false; dockProduct(); } });
export let last = performance.now(); const _v = new THREE.Vector3();
// The picture is redrawn only while something moves: for a moment after any touch, click or key, and for as long
// as a camera flight, a door, a colour change, the turntable or the tour is running. A still scene costs no battery.
for (const ev of ['pointerdown', 'pointerup', 'wheel', 'keydown', 'click', 'input', 'change']) addEventListener(ev, () => invalidate(), { capture:true, passive:true });
addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') invalidate(); }, { capture:true, passive:true });
renderer.domElement.addEventListener('webglcontextlost', e => e.preventDefault());
renderer.domElement.addEventListener('webglcontextrestored', () => invalidate());
export function busy(){
  if (S.fly || S.fovAnim || tour || rip || (mode === 'product' && prod.spin)) return true;
  for (const it of animated) if (it.tint || Math.abs(it.target - it.t) >= 0.0005) return true;
  for (const it of plan.items) if (it.spinTo !== undefined || it.drop) return true;
  return false;
}
renderer.setAnimationLoop(now => {
  if ((now > S.wake && !busy()) || $('#ar').classList.contains('show')){ last = now; return; }
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  for (const it of animated) stepOpen(it, dt);
  for (const it of plan.items){
    if (it.spinTo !== undefined){ const r = it.holder.rotation; r.y += (it.spinTo - r.y) * Math.min(1, dt * 12); if (Math.abs(it.spinTo - r.y) < 0.001){ r.y = it.spinTo; it.spinTo = undefined; } }
    if (it.drop){ it.drop = Math.max(0, it.drop - dt * 2.6); const e = it.drop ** 3; it.holder.position.y = e * 0.6; }
  }
  stepRipple(dt);
  if (tour && $('#tourRing')) $('#tourRing').style.setProperty('--p', Math.min(100, (now - tour.started) / 52) + '%');
  if (S.fly){
    S.fly.t = Math.min(1, S.fly.t + dt / S.fly.dur); const k = S.fly.t < 0.5 ? 4 * S.fly.t ** 3 : 1 - (-2 * S.fly.t + 2) ** 3 / 2;
    camera.position.lerpVectors(S.fly.p0, S.fly.p1, k); controls.target.lerpVectors(S.fly.t0, S.fly.t1, k);
    if (S.fly.t >= 1) S.fly = null;
  }
  controls.autoRotate = mode === 'product' && prod.spin && !S.fly;
  if (S.fovAnim){
    S.fovAnim.t = Math.min(1, S.fovAnim.t + dt / 1.6);
    if (S.fovAnim.t > 0.45){ const k = (S.fovAnim.t - 0.45) / 0.55, e = k * k * (3 - 2 * k); camera.fov = S.fovAnim.a + (86 - S.fovAnim.a) * e; camera.updateProjectionMatrix(); }
    if (S.fovAnim.t >= 1) S.fovAnim = null;
  }
  const sliding = applyOffset(dt); if (controls.update() || sliding) invalidate(300);
  clampRoom();
  if (mode === 'showroom'){
    // Hide hotspots that slide under the top bar or off the edge of the picture.
    const top = phone() ? 118 : 100, W = host.clientWidth;
    for (const h of show.hotspots){
      const v = h.lab.getWorldPosition(_v).project(camera), x = (v.x + 1) / 2 * W, y = (1 - v.y) / 2 * host.clientHeight;
      h.el.classList.toggle('off', v.z > 1 || y < top || x < 60 || x > W - 60);
    }
  }
  renderer.render(scene, camera); labelR.render(scene, camera);
});
// ---------------------------------------------------------------- start
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = ic(el.dataset.icon); });
paintStatic();
document.fonts?.ready.then(moveInd);
$('#pShare').onclick = sharePlan;
document.querySelectorAll('[data-cta]').forEach(a => a.addEventListener('click', () => track('demo_cta', { from:a.dataset.cta })));
// A link can open a particular thing: ?product=bed, ?mode=planner or a shared ?plan=…
const want = QUERY.get('plan') ? 'planner' : byId[QUERY.get('product')] ? 'product' : ['product', 'planner'].includes(QUERY.get('mode')) ? QUERY.get('mode') : null;
if (want === 'product' && byId[QUERY.get('product')]) prod.p = byId[QUERY.get('product')];
// The planner opens with the shared plan, else the visitor's last plan, else two pieces so it is not empty on a first visit.
async function restorePlan(){
  let ok = false;
  if (QUERY.get('plan')) ok = await loadPlan(QUERY.get('plan')).catch(() => false);
  if (!ok){ let saved = null; try { saved = localStorage.getItem('tukhlagPlan'); } catch {} if (saved) ok = await loadPlan(saved).catch(() => false); }
  if (!ok) for (const id of PLANNER_START) if (byId[id]) await addPlanItem(byId[id], true);
  plan.live = true; selectPlan(null);
}
window.__demoBooted = true;   // from here on, failures are reported on the Enter button (see the guard in index.html)
(async () => {
  const enter = $('#enter');
  try {
    S.SCENE = await fetch('scene.json').then(r => r.json());
    $('#intro').style.backgroundImage = `url(img/hero.webp)`;
    resize();
    setupProductStage(); buildRail(); buildAddList(); saveCart();
    groups.showroom.visible = true; heroView();
    await buildShowroom();
    await Promise.all(['shoe100', 'side', 'hall'].map(loadGLB));
    if (want === 'planner') await restorePlan();
  } catch (e) { console.error(e); failed = true; paintEnter(); enter.disabled = false; enter.onclick = () => location.reload(); return; }
  ready = true; paintEnter(); invalidate();
  enter.disabled = false; enter.focus({ preventScroll:true });
  enter.onclick = () => {
    if (mode !== 'intro') return;
    $('#intro').classList.add('gone');
    const to = want || 'showroom';
    if (to === 'showroom' && camera.aspect < 1) S.fovAnim = { t:0, a:0 };
    setMode(to); if (S.fovAnim) S.fovAnim.a = camera.fov;
    track('demo_enter', { to });
  };
  if (want) enter.onclick(); else await restorePlan();
  if (want && want !== 'planner') await restorePlan();
})();
