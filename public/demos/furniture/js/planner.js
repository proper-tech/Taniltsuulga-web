// Room planner: room, pieces, fit checks, snapping, measurements, room size inputs.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { STR, LANG, t, tx, cm } from './i18n.js';
import { ic } from './icons.js';
import { PRODUCTS, PRESETS, byId, fmt, reduce, $, img, phone, invalidate, track } from './data.js';
import { instance, applyFinish, flyTo, host, renderer, camera, controls, sun, groups, footprint } from './core.js';
import { currentGlb } from './product.js';
import { rotateSel, deleteSel, readRoom } from './input.js';
import { toast } from './shop.js';
import { uiInsets, mode } from './main.js';

// ---------------------------------------------------------------- PLANNER
export const plan = { items:[], sel:null, room:{ w:3.6, d:4.2, h:2.6 }, grp:new THREE.Group(), drag:null, top:false,
  // The room's own door and window: which wall (b back, l left, r right, f front) and how far along it (0 to 1).
  door:{ wall:'f', pos:0.85 }, win:{ wall:'l', pos:0.5 }, live:false };
// Sizes in metres: a door leaf and the floor it sweeps, a window and the strip in front of it, its sill and top height.
export const OPEN = { door:{ w:0.9, depth:0.9, top:2.05 }, win:{ w:1.4, depth:0.3, sill:0.9, top:2.1 } };
// A point given along a wall (u) and in from it (v), as a point in the room.
export function onWall(wall, u, v, y = 0){
  const { w, d } = plan.room;
  return wall === 'b' ? new THREE.Vector3(u, y, -d/2 + v) : wall === 'f' ? new THREE.Vector3(u, y, d/2 - v)
       : wall === 'l' ? new THREE.Vector3(-w/2 + v, y, u) : new THREE.Vector3(w/2 - v, y, u);
}
// Where the door or window sits along its wall: [from, to].
export function openingSpan(kind){
  const o = plan[kind]; if (!o) return null;
  const L = o.wall === 'b' || o.wall === 'f' ? plan.room.w : plan.room.d, ow = Math.min(OPEN[kind].w, L), c = (o.pos - 0.5) * (L - ow);
  return [c - ow/2, c + ow/2];
}
// The floor a piece must leave free: the door's swing, or the strip under the window.
export function openingRect(kind){
  const s = openingSpan(kind); if (!s) return null;
  const a = onWall(plan[kind].wall, s[0], 0), b = onWall(plan[kind].wall, s[1], OPEN[kind].depth);
  return { x0:Math.min(a.x, b.x), x1:Math.max(a.x, b.x), z0:Math.min(a.z, b.z), z1:Math.max(a.z, b.z) };
}
export function drawOpenings(){
  for (const kind of ['door', 'win']){
    const o = plan[kind], s = openingSpan(kind); if (!s) continue;
    const R = openingRect(kind), O = OPEN[kind], ow = s[1] - s[0], mid = (s[0] + s[1]) / 2, door = kind === 'door';
    const alongX = o.wall === 'b' || o.wall === 'f', tall = o.wall === 'b' || o.wall === 'l';
    const zone = zoneMesh(door ? '#3d5a73' : '#5d8aa8', door ? 0.13 : 0.16); zone.rotation.x = -Math.PI/2;
    zone.position.set((R.x0 + R.x1) / 2, 0.002, (R.z0 + R.z1) / 2); zone.scale.set(R.x1 - R.x0, R.z1 - R.z0, 1); plan.grp.add(zone);
    if (door){
      // The leaf standing open and the arc it sweeps.
      const pts = []; for (let i = 0; i <= 24; i++){ const a = i / 24 * Math.PI / 2; pts.push(onWall(o.wall, s[0] + ow * Math.cos(a), ow * Math.sin(a), 0.006)); }
      pts.push(onWall(o.wall, s[0], 0, 0.006));
      plan.grp.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color:'#3d5a73' })));
    }
    if (tall){
      // On the two full-height walls: a door leaf or a window pane drawn on the wall (hidden in the top view with the walls).
      const y0 = door ? 0 : O.sill, hgt = O.top - y0;
      const frame = new THREE.Mesh(new THREE.PlaneGeometry(ow + 0.1, hgt + (door ? 0.05 : 0.1)), new THREE.MeshBasicMaterial({ color:'#bfb5a6' }));
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(ow, hgt), new THREE.MeshBasicMaterial({ color:door ? '#e6ddd0' : '#cfe3ee' }));
      frame.position.copy(onWall(o.wall, mid, 0.004, y0 + hgt / 2 + (door ? 0.025 : 0))); pane.position.copy(onWall(o.wall, mid, 0.008, y0 + hgt / 2));
      if (!alongX) frame.rotation.y = pane.rotation.y = Math.PI / 2;
      frame.visible = pane.visible = !plan.top; plan.grp.add(frame, pane); plan.walls.push(frame, pane);
    } else {
      // On the two low kerbs: a threshold or a strip of glass.
      const k = new THREE.Mesh(new THREE.BoxGeometry(alongX ? ow : 0.104, 0.124, alongX ? 0.104 : ow), new THREE.MeshStandardMaterial({ color:door ? '#7a5a40' : '#9cc3d8', roughness:0.8 }));
      k.position.copy(onWall(o.wall, mid, -0.05, 0.062)); plan.grp.add(k);
    }
    const el = document.createElement('div'); el.className = 'dim soft opn-l'; el.textContent = t(door ? 'doorL' : 'winL');
    const lab = new CSS2DObject(el); lab.position.copy(onWall(o.wall, mid, door ? O.depth * 0.45 : 0.15, 0.02)); plan.grp.add(lab);
  }
}
groups.planner.add(plan.grp);
export function gridTexture(){
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#f3efe8'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#d9d0c3'; g.lineWidth = 2; g.strokeRect(0, 0, 256, 256);
  g.strokeStyle = '#e8e1d6'; g.lineWidth = 1; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.moveTo(0, 128); g.lineTo(256, 128); g.stroke();
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
export const planTex = gridTexture();
export function buildPlanRoom(){
  const { w, d, h } = plan.room;
  plan.grp.traverse(n => n.isCSS2DObject && n.element.remove());
  plan.grp.clear();
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map:planTex, roughness:0.95 }));
  planTex.repeat.set(w / 1, d / 1);       // one square per metre, a line every 50 cm
  floor.rotation.x = -Math.PI/2; floor.receiveShadow = true; floor.name = 'planFloor'; plan.grp.add(floor);
  plan.floor = floor;
  const wm = new THREE.MeshStandardMaterial({ color:'#ffffff', roughness:1 });
  const back = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wm); back.position.set(0, h/2, -d/2); back.receiveShadow = true;
  const left = new THREE.Mesh(new THREE.PlaneGeometry(d, h), wm); left.rotation.y = Math.PI/2; left.position.set(-w/2, h/2, 0); left.receiveShadow = true;
  // A skirting line where the walls meet the floor.
  const sk = new THREE.MeshStandardMaterial({ color:'#e4ddd2', roughness:1 });
  const s1 = new THREE.Mesh(new THREE.BoxGeometry(w, 0.07, 0.012), sk); s1.position.set(0, 0.035, -d/2 + 0.006);
  const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.07, d), sk); s2.position.set(-w/2 + 0.006, 0.035, 0);
  plan.grp.add(back, left, s1, s2);
  plan.walls = [back, left];
  back.visible = left.visible = !plan.top;
  // The two near walls are drawn as low kerbs so the room can be seen into.
  const kerb = new THREE.MeshStandardMaterial({ color:'#d6cdc0', roughness:1 });
  const k1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.12, 0.1), kerb); k1.position.set(0, 0.06, d/2 + 0.05);
  const k2 = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, d), kerb); k2.position.set(w/2 + 0.05, 0.06, 0);
  plan.grp.add(k1, k2);
  const lab = (t, x, z) => { const el = document.createElement('div'); el.className = 'dim soft'; el.textContent = t; const o = new CSS2DObject(el); o.position.set(x, 0.02, z); plan.grp.add(o); };
  lab(cm(Math.round(w * 100)), 0, d/2 + 0.32); lab(cm(Math.round(d * 100)), w/2 + 0.38, 0);
  drawOpenings();
  plan.grp.traverse(n => { if (n.isCSS2DObject) n.visible = mode === 'planner'; });
  for (const it of plan.items) plan.grp.add(it.holder);
  sun.position.set(-w * 0.6, 6, d * 0.9); sun.target.position.set(0, 0, 0);
  const ext = Math.max(w, d) / 2 + 2.5;
  Object.assign(sun.shadow.camera, { left:-ext, right:ext, top:ext, bottom:-ext, near:0.5, far:ext * 4 }); sun.shadow.camera.updateProjectionMatrix();
  invalidate(); evaluatePlan();
}
// Frame the room in the part of the screen the panels leave free, whatever its size.
export function planCamera(animate = true){
  const { w, d } = plan.room;
  camera.fov = plan.top ? 30 : 40; camera.updateProjectionMatrix();
  const W = host.clientWidth, H = host.clientHeight, [l, r, t, b] = uiInsets();
  const aw = Math.max(160, W - l - r - (phone() ? 30 : 80)), ah = Math.max(160, H - t - b - (phone() ? 20 : 190));
  const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const tgt = new THREE.Vector3(0, plan.top ? 0 : 0.8, 0);
  let pos, dist;
  if (plan.top){
    // Straight down, high enough that the floor, its size labels and tall pieces all fit.
    const m = 1.1 + plan.room.h * 0.15;
    dist = Math.max((d + m) / ah, (w + m) / aw) * H / (2 * tan) + plan.room.h * 0.5;
    pos = new THREE.Vector3(0, dist, 0.001);
  } else {
    const rad = Math.hypot(w, d) / 2 + 0.5;
    dist = rad / tan * Math.max(H / ah, H / aw) * (phone() ? 0.47 : 0.95);
    pos = tgt.clone().addScaledVector(new THREE.Vector3(0.45, 1.25, 1).normalize(), dist);
  }
  setTopControls(plan.top);
  $('#labels').classList.toggle('in3d', !plan.top);   // name tags only in the top view, where pieces look alike
  for (const wl of plan.walls || []) wl.visible = !plan.top;
  controls.minDistance = 1.2; controls.maxDistance = Math.max(12, dist * 2.2);
  if (animate) flyTo(pos, tgt, 0.9); else { camera.position.copy(pos); controls.target.copy(tgt); }
}
// In the top view one finger or the left button pans; in 3D it orbits.
export function setTopControls(on){
  controls.enableRotate = !on;
  controls.maxPolarAngle = on ? 0.01 : mode === 'planner' ? Math.PI * 0.45 : controls.maxPolarAngle;
  controls.mouseButtons.LEFT = on ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
  controls.touches.ONE = on ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE;
  controls.screenSpacePanning = !on;
}
export function zoomBy(f){
  const v = camera.position.clone().sub(controls.target).multiplyScalar(f);
  const len = THREE.MathUtils.clamp(v.length(), controls.minDistance, controls.maxDistance);
  flyTo(controls.target.clone().add(v.setLength(len)), controls.target.clone(), 0.35);
}
export let fitT;
export function scheduleFit(){ clearTimeout(fitT); fitT = setTimeout(() => planCamera(), 380); }
export function zoneMesh(color, opacity){
  return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color, transparent:true, opacity, depthWrite:false }));
}
// 'at' puts the piece back where a saved plan had it; without it the piece goes to the first free spot.
export async function addPlanItem(p, quiet, at){
  const it = await instance(currentGlb(p));
  applyFinish(it, p, p.fi, true);
  const holder = new THREE.Group(); holder.add(it.root);
  const [W, , D] = footprint(p);
  const pad = zoneMesh('#2f7a4f', 0.22); pad.rotation.x = -Math.PI/2; pad.position.y = 0.004; pad.scale.set(W, D, 1); holder.add(pad);
  const clr = zoneMesh('#a2650f', 0.16); clr.rotation.x = -Math.PI/2; clr.position.set(0, 0.003, D/2 + p.clear/2);
  clr.scale.set(W, p.clear, 1);
  if (p.bed){ clr.position.set(W/2 + p.clear/2, 0.003, 0.2); clr.scale.set(p.clear, 1.2, 1); }
  holder.add(clr);
  // A name tag above the piece, so it can be told apart in the top view.
  const tagEl = document.createElement('div'); tagEl.className = 'ptag';
  const tag = new CSS2DObject(tagEl); tag.position.set(0, footprint(p)[1] + 0.06, 0); holder.add(tag);
  const item = { p:{ ...p }, it, holder, pad, clr, tag, rot:0, W, D, state:'ok' };
  holder.userData.planItem = item;
  // Drop the new piece against the back wall, in the first free spot.
  const { w, d } = plan.room;
  const DR = openingRect('door'), WR = p.h / 100 > OPEN.win.sill ? openingRect('win') : null;
  const free = () => !(DR && overlap(rectOf(item), DR)) && !(WR && overlap(rectOf(item), WR)) &&
    !plan.items.some(o => overlap(rectOf(item), rectOf(o)) || overlap(rectOf(item), rectOf(o, true)) || overlap(rectOf(item, true), rectOf(o)));
  let found = !!at;
  if (at){ item.rot = at.rot; holder.rotation.y = at.rot * Math.PI / 2; holder.position.set(at.x, 0, at.z); clampInside(item); }
  for (let z = -d/2 + D/2; z <= d/2 - D/2 + 0.001 && !found; z += 0.1)
    for (let x = -w/2 + W/2; x <= w/2 - W/2 + 0.001; x += 0.1){
      item.holder.position.set(x, 0, z);
      if (free()){ found = true; break; }
    }
  if (!found){ item.holder.position.set(0, 0, 0); clampInside(item); toast(t('noSpace'), 'warn'); }
  if (!quiet) track('demo_plan_add', { id:p.id });
  plan.items.push(item); plan.grp.add(holder);
  // Drop in from a little above.
  if (!reduce && !quiet){ item.drop = 1; }
  selectPlan(item); evaluatePlan();
}
export function rectOf(item, withClear = false){
  const r = item.rot % 2 === 1;
  const w = r ? item.D : item.W, d = r ? item.W : item.D;
  const { x, z } = item.holder.position;
  const R = { x0:x - w/2, x1:x + w/2, z0:z - d/2, z1:z + d/2 };
  if (!withClear) return R;
  const c = item.p.clear, rot = item.rot % 4;
  // The clearance strip lies in front of the piece (or beside a bed, where its drawers are).
  const front = item.p.bed ? [ [1,0], [0,-1], [-1,0], [0,1] ][rot] : [ [0,1], [1,0], [0,-1], [-1,0] ][rot];
  if (front[0] === 1) return { x0:R.x1, x1:R.x1 + c, z0:R.z0, z1:R.z1 };
  if (front[0] === -1) return { x0:R.x0 - c, x1:R.x0, z0:R.z0, z1:R.z1 };
  if (front[1] === 1) return { x0:R.x0, x1:R.x1, z0:R.z1, z1:R.z1 + c };
  return { x0:R.x0, x1:R.x1, z0:R.z0 - c, z1:R.z0 };
}
export const overlap = (a, b) => a.x0 < b.x1 - 0.005 && a.x1 > b.x0 + 0.005 && a.z0 < b.z1 - 0.005 && a.z1 > b.z0 + 0.005;
export function evaluatePlan(){
  const { w, d, h } = plan.room, issues = [], warns = [], DR = openingRect('door'), WR = openingRect('win');
  for (const it of plan.items){
    const R = rectOf(it), C = rectOf(it, true), nm = tx(it.p.name);
    let bad = false, warn = false;
    if (R.x0 < -w/2 - 0.005 || R.x1 > w/2 + 0.005 || R.z0 < -d/2 - 0.005 || R.z1 > d/2 + 0.005){ bad = true; issues.push(`${nm}: ${t('outOfRoom')}`); }
    if (it.p.h / 100 > h){ bad = true; issues.push(`${nm}: ${t('tooTall', Math.round(it.p.h - h * 100))}`); }
    for (const o of plan.items) if (o !== it && overlap(R, rectOf(o))){ bad = true; if (plan.items.indexOf(o) > plan.items.indexOf(it)) issues.push(`${nm} ${t('and')} ${tx(o.p.name)} ${t('overlaps')}`); }
    if (DR && overlap(R, DR)){ bad = true; issues.push(`${nm}: ${t('blocksDoor')}`); }
    const blocked = C.x0 < -w/2 - 0.005 || C.x1 > w/2 + 0.005 || C.z0 < -d/2 - 0.005 || C.z1 > d/2 + 0.005 || plan.items.some(o => o !== it && overlap(C, rectOf(o)));
    if (blocked && !bad){ warn = true; warns.push(`${nm}: ${t('noClear', it.p.bed ? STR.drawer : STR.door, Math.round(it.p.clear * 100))}`); }
    if (WR && !bad && it.p.h / 100 > OPEN.win.sill && overlap(R, WR)){ warn = true; warns.push(`${nm}: ${t('coversWin')}`); }
    it.state = bad ? 'bad' : warn ? 'warn' : 'ok';
    it.tag.element.textContent = nm;
    it.tag.element.className = 'ptag' + (it === plan.sel ? ' sel' : '') + (bad ? ' bad' : '');
    it.pad.material.color.set(bad ? '#b4372f' : warn ? '#a2650f' : '#2f7a4f');
    it.pad.material.opacity = bad ? 0.42 : it === plan.sel ? 0.4 : 0.22;
    it.clr.material.color.set(blocked ? '#b4372f' : '#a2650f');
  }
  const st = $('#pStatus');
  if (!plan.items.length){ st.className = 'status idle'; st.innerHTML = ic('info') + `<div>${t('planEmpty')}</div>`; }
  else if (issues.length){ st.className = 'status bad'; st.innerHTML = ic('warn') + `<div>${t('planBad')}<ul>${issues.map(i => `<li>${i}</li>`).join('')}</ul></div>`; }
  else if (warns.length){ st.className = 'status warn'; st.innerHTML = ic('info') + `<div>${t('planWarn')}<ul>${warns.map(i => `<li>${i}</li>`).join('')}</ul></div>`; }
  else { st.className = 'status ok'; st.innerHTML = ic('check') + `<div>${t('planOk', plan.items.length)}</div>`; }
  const tot = plan.items.reduce((s, i) => s + (i.p.price || 0), 0);
  $('#pTotal').textContent = fmt(tot) + (plan.items.some(i => !i.p.price) ? ' +' : '');
  plan.ok = plan.items.length > 1 && !issues.length && !warns.length;
  renderPlaced(); updateMeasure(); paintPresets(); paintOpenings(); invalidate();
  if (plan.live) try { localStorage.setItem('tukhlagPlan', planString()); } catch {}
}
// ---------------------------------------------------------------- saving and sharing a plan
// The whole plan as one short piece of text that fits in a link: room, door, window, then each piece.
export function planString(){
  const r = plan.room, n = v => Math.round(v * 100), op = o => o ? o.wall + n(o.pos) : 'x';
  return [[n(r.w), n(r.d), n(r.h)].join('.'), op(plan.door), op(plan.win),
    ...plan.items.map(i => [i.p.id, i.p.variants ? i.p.w : 0, i.p.fi, n(i.holder.position.x), n(i.holder.position.z), i.rot].join('.'))].join('_');
}
export async function loadPlan(str){
  const [room, door, win, ...items] = String(str).split('_');
  const [w, d, h] = room.split('.').map(Number);
  if (!(w >= 150 && w <= 1200 && d >= 150 && d <= 1200 && h >= 200 && h <= 400)) return false;
  $('#pw').value = w; $('#pd').value = d; $('#ph').value = h; plan.room = { w:w / 100, d:d / 100, h:h / 100 };
  const op = s => /^[blrf]\d{1,3}$/.test(s || '') ? { wall:s[0], pos:Math.min(1, +s.slice(1) / 100) } : null;
  plan.door = op(door); plan.win = op(win);
  for (const s of items.slice(0, 40)){
    const [id, vw, fi, x, z, rot] = s.split('.'), base = byId[id]; if (!base) continue;
    const p = { ...base, fi:base.finishes[+fi] ? +fi : 0 }, v = base.variants?.find(v => v.w === +vw);
    if (v) Object.assign(p, { w:v.w, price:v.price, code:v.code });
    await addPlanItem(p, true, { x:+x / 100 || 0, z:+z / 100 || 0, rot:((+rot || 0) % 4 + 4) % 4 });
  }
  return true;
}
export async function sharePlan(){
  const url = location.origin + location.pathname + '?plan=' + planString();
  track('demo_plan_share');
  try {
    if (phone() && navigator.share){ await navigator.share({ title:t('shareTitle'), url }); return; }
    await navigator.clipboard.writeText(url); toast(t('shareCopied'));
  } catch (e) { if (e?.name !== 'AbortError') toast(t('shareFail'), 'warn'); }
}
// The door and window rows in the panel: which wall, and a slider for the place along it.
export function paintOpenings(){
  const host = $('#openings'), key = LANG + (plan.door?.wall || '-') + (plan.win?.wall || '-');
  if (host.dataset.key === key) return;
  host.dataset.key = key;
  host.innerHTML = [['door', 'door', 'doorL'], ['win', 'win', 'winL']].map(([k, icon, lb]) => `<div class="or"><span>${ic(icon)}${t(lb)}</span>
    <select data-k="${k}" aria-label="${t(lb)}">${[['', 'wallNone'], ['b', 'wallB'], ['l', 'wallL'], ['r', 'wallR'], ['f', 'wallF']].map(([v, n]) => `<option value="${v}" ${(plan[k]?.wall || '') === v ? 'selected' : ''}>${t(n)}</option>`).join('')}</select>
    <input type="range" min="0" max="100" value="${Math.round((plan[k]?.pos ?? 0.5) * 100)}" data-k="${k}" aria-label="${t(lb)}: ${t('place')}" ${plan[k] ? '' : 'disabled'}></div>`).join('');
  host.querySelectorAll('select').forEach(s => s.onchange = () => { const k = s.dataset.k; plan[k] = s.value ? { wall:s.value, pos:plan[k]?.pos ?? 0.5 } : null; buildPlanRoom(); });
  host.querySelectorAll('input').forEach(r => r.oninput = () => { const k = r.dataset.k; if (plan[k]){ plan[k].pos = +r.value / 100; buildPlanRoom(); } });
}
export function renderPlaced(){
  $('#placedH').textContent = plan.items.length ? t('inRoom', plan.items.length) : '';
  $('#placed').innerHTML = plan.items.map((it, i) => `<div class="pi ${it === plan.sel ? 'on' : ''}" data-i="${i}">
    <img src="${img(it.it.glb)}" alt=""><div class="nm">${tx(it.p.name)}<span><i class="dot ${it.state}"></i>${cm(it.p.bed ? it.p.foot[0] + '×' + it.p.foot[1] : it.p.w + '×' + it.p.d)}</span></div>
    <button data-a="rot" aria-label="${t('rotate')}" title="${t('rotate')}">${ic('rotate')}</button><button class="del" data-a="del" aria-label="${t('remove')}" title="${t('remove')}">${ic('trash')}</button></div>`).join('');
  $('#placed').querySelectorAll('.pi').forEach(row => row.onclick = e => {
    const it = plan.items[+row.dataset.i], a = e.target.closest('button')?.dataset.a;
    selectPlan(it);
    if (a === 'rot') rotateSel(); else if (a === 'del') deleteSel();
  });
}
// Distances from the selected piece to each wall, drawn on the floor.
export const meas = new THREE.Group(); groups.planner.add(meas);
export const measMat = new THREE.LineDashedMaterial({ color:'#9a5b34', dashSize:0.06, gapSize:0.04 });
export function updateMeasure(){
  meas.traverse(n => n.isCSS2DObject && n.element.remove()); meas.clear();
  const it = plan.sel; if (!it || mode !== 'planner') return;
  const { w, d } = plan.room, R = rectOf(it), cx = (R.x0 + R.x1) / 2, cz = (R.z0 + R.z1) / 2, y = 0.015;
  const seg = (a, b) => {
    const len = a.distanceTo(b); if (len < 0.02) return;
    const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints([a, b]), measMat); ln.computeLineDistances(); meas.add(ln);
    const el = document.createElement('div'); el.className = 'dim meas'; el.textContent = cm(Math.round(len * 100));
    const o = new CSS2DObject(el); o.position.copy(a).add(b).multiplyScalar(0.5); meas.add(o);
  };
  if (R.x0 > -w/2) seg(new THREE.Vector3(-w/2, y, cz), new THREE.Vector3(R.x0, y, cz));
  if (R.x1 < w/2) seg(new THREE.Vector3(R.x1, y, cz), new THREE.Vector3(w/2, y, cz));
  if (R.z0 > -d/2) seg(new THREE.Vector3(cx, y, -d/2), new THREE.Vector3(cx, y, R.z0));
  if (R.z1 < d/2) seg(new THREE.Vector3(cx, y, R.z1), new THREE.Vector3(cx, y, d/2));
}
// Quick room sizes.
export function paintPresets(){
  const r = plan.room, host = $('#presets');
  if (!host.childElementCount || host.dataset.lang !== LANG){
    host.dataset.lang = LANG;
    host.innerHTML = PRESETS.map((p, i) => `<button data-i="${i}">${tx(p.name)}<span>${p.w / 100}×${p.d / 100}</span></button>`).join('');
    host.querySelectorAll('button').forEach(b => b.onclick = () => { const p = PRESETS[+b.dataset.i]; $('#pw').value = p.w; $('#pd').value = p.d; $('#ph').value = p.h; readRoom(); });
  }
  host.querySelectorAll('button').forEach(b => { const p = PRESETS[+b.dataset.i]; b.classList.toggle('on', Math.round(r.w * 100) === p.w && Math.round(r.d * 100) === p.d); });
}
export function selectPlan(item){
  plan.sel = item;
  $('#selTool').classList.toggle('show', !!item && mode === 'planner');
  document.body.classList.toggle('selp', !!item && mode === 'planner');   // on phones the tools replace the dock
  if (item){ $('#selName').textContent = tx(item.p.name); $('#openPlanLb').textContent = item.it.target ? t('closeDoors') : t('openDoors'); }
  evaluatePlan();
}
export function buildAddList(){
  $('#addList').innerHTML = PRODUCTS.map(p => `<button data-id="${p.id}"><img src="${img(currentGlb(p))}" alt=""><div>${tx(p.name)}<span>${cm(p.bed ? p.foot[0] + '×' + p.foot[1] : p.w + '×' + p.d)}</span></div></button>`).join('');
  $('#addList').querySelectorAll('button').forEach(b => b.onclick = () => addPlanItem(byId[b.dataset.id]));
}
export const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), floorPlane = new THREE.Plane(new THREE.Vector3(0,1,0), 0);
export function pointer(e){ const r = renderer.domElement.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); }
// Keep a piece's footprint inside the walls. A piece wider than the room is centred on that axis.
export function clampInside(item){
  const { w, d } = plan.room, R = rectOf(item), p = item.holder.position;
  const hw = (R.x1 - R.x0) / 2, hd = (R.z1 - R.z0) / 2;
  p.x = hw * 2 > w ? 0 : THREE.MathUtils.clamp(p.x, -w/2 + hw, w/2 - hw);
  p.z = hd * 2 > d ? 0 : THREE.MathUtils.clamp(p.z, -d/2 + hd, d/2 - hd);
}
export function snap(item){
  // Pieces within 12 cm of a wall or a neighbour snap flush against it.
  const { w, d } = plan.room, R = rectOf(item), p = item.holder.position, s = 0.12;
  if (Math.abs(R.x0 + w/2) < s) p.x += -w/2 - R.x0; else if (Math.abs(R.x1 - w/2) < s) p.x += w/2 - R.x1;
  if (Math.abs(R.z0 + d/2) < s) p.z += -d/2 - R.z0; else if (Math.abs(R.z1 - d/2) < s) p.z += d/2 - R.z1;
  for (const o of plan.items){
    if (o === item) continue; const Q = rectOf(o), A = rectOf(item);
    const zo = A.z0 < Q.z1 && A.z1 > Q.z0, xo = A.x0 < Q.x1 && A.x1 > Q.x0;
    if (zo && Math.abs(A.x0 - Q.x1) < s) p.x += Q.x1 - A.x0; else if (zo && Math.abs(A.x1 - Q.x0) < s) p.x += Q.x0 - A.x1;
    if (xo && Math.abs(A.z0 - Q.z1) < s) p.z += Q.z1 - A.z0; else if (xo && Math.abs(A.z1 - Q.z0) < s) p.z += Q.z0 - A.z1;
  }
}
