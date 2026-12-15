// One product on a studio turntable, with its catalogue rail.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.
import * as THREE from 'three';
import { t, tx, cm } from './i18n.js';
import { PRODUCTS, byId, fmt, reduce, $, img, track } from './data.js';
import { instance, applyFinish, flyTo, fitDistance, dimLines, controls, groups, animated, footprint } from './core.js';
import { openSheet } from './shop.js';
import { dockProduct, syncUrl, mode } from './main.js';

// ---------------------------------------------------------------- PRODUCT MODE
export const prod = { it:null, p:PRODUCTS[0], dims:null, showDims:true, spin:!reduce, ground:null, token:0 };
export function setupProductStage(){
  const g = groups.product;
  const ground = new THREE.Mesh(new THREE.CircleGeometry(6, 64), new THREE.ShadowMaterial({ opacity:0.18 }));
  ground.rotation.x = -Math.PI/2; ground.receiveShadow = true; g.add(ground);
  const c = document.createElement('canvas'); c.width = c.height = 256; const g2 = c.getContext('2d');
  const grd = g2.createRadialGradient(128, 128, 0, 128, 128, 128); grd.addColorStop(0, 'rgba(222,214,202,1)'); grd.addColorStop(0.55, 'rgba(230,224,214,.8)'); grd.addColorStop(1, 'rgba(244,241,236,0)');
  g2.fillStyle = grd; g2.fillRect(0, 0, 256, 256);
  const dt = new THREE.CanvasTexture(c); dt.colorSpace = THREE.SRGBColorSpace;
  const disc = new THREE.Mesh(new THREE.CircleGeometry(1.9, 96), new THREE.MeshStandardMaterial({ map:dt, transparent:true, roughness:0.95, depthWrite:false }));
  disc.rotation.x = -Math.PI/2; disc.position.y = -0.001; disc.receiveShadow = true; g.add(disc);
  prod.disc = disc;
}
export async function showProduct(p, glbName, keepCamera = false){
  prod.p = p;
  const tok = ++prod.token;
  const it = await instance(glbName || p.glb);
  if (tok !== prod.token){ animated.delete(it); return; }   // a newer pick arrived while this one loaded
  if (prod.it){ groups.product.remove(prod.it.root); animated.delete(prod.it); }
  clearDims();
  prod.it = it; it.pid = p.id; applyFinish(it, p, p.fi, true);
  groups.product.add(it.root);
  const [W, H, D] = footprint(p);
  prod.disc.scale.setScalar(Math.max(W, D) / 1.9 * 0.85 + 0.25);
  if (prod.showDims) addDims();
  if (!keepCamera){
    const r = Math.hypot(W, H, D) / 2 * 1.08;
    const dir = new THREE.Vector3(0.62, 0.36, 1).normalize();
    const tgt = new THREE.Vector3(0, H * 0.48, 0);
    flyTo(tgt.clone().addScaledVector(dir, fitDistance(r)), tgt, 1.0);
  }
  controls.minDistance = 0.8; controls.maxDistance = 10;
  document.querySelectorAll('.pc').forEach(e => e.classList.toggle('on', e.dataset.id === p.id));
  dockProduct(); syncUrl(); track('demo_product', { id:p.id });
}
export function clearDims(){ if (prod.dims){ groups.product.remove(prod.dims); prod.dims.traverse(n => n.isCSS2DObject && n.element.remove()); prod.dims = null; } }
export function addDims(){
  clearDims(); const p = prod.p, [W, H, D] = footprint(p);
  prod.dims = dimLines(p, W, H, D); groups.product.add(prod.dims);
  prod.dims.traverse(n => { if (n.isCSS2DObject) n.visible = mode === 'product'; });
}
export function buildRail(){
  $('#railN').textContent = `${PRODUCTS.length} ${t('items')}`;
  $('#railList').innerHTML = PRODUCTS.map(p => `<button class="pc ${prod.p === p && mode === 'product' ? 'on' : ''}" data-id="${p.id}"><img src="${img(currentGlb(p))}" alt=""><div class="t"><small>${tx(p.cat)}</small><b>${tx(p.name)}</b><span class="num">${p.bed ? t('mattress') + ' ' : ''}${cm(p.w + '×' + p.d + (p.bed ? '' : '×' + p.h))} · <em>${p.price ? fmt(p.price) : t('ask')}</em></span></div></button>`).join('');
  $('#railList').querySelectorAll('.pc').forEach(b => b.onclick = () => { const p = byId[b.dataset.id]; showProduct(p, currentGlb(p)); openSheet(p, null); });
}
export const currentGlb = p => p.variants ? p.variants.find(v => v.w === p.w).glb : p.glb;
