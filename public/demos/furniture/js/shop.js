// Product sheet, cart and order message, AR viewer, toasts.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.
import { t, tx, cm } from './i18n.js';
import { ic } from './icons.js';
import { byId, fmt, $, img, phone, track } from './data.js';
import { standaloneGLB, applyFinish, host } from './core.js';
import { paintHotspots, stopTour, show } from './showroom.js';
import { showProduct, buildRail, prod, currentGlb } from './product.js';
import { buildAddList } from './planner.js';
import { dockProduct, setMode, mode } from './main.js';

// ---------------------------------------------------------------- product sheet
export let sheetState = null;
export function openSheet(p, liveItem){
  closeCart();
  sheetState = { p, liveItem };
  const glbName = currentGlb(p);
  const save = p.old && p.price ? Math.round((1 - p.price / p.old) * 100) : 0;
  const f = p.finishes[p.fi];
  $('#sheetBody').innerHTML = `
    <div class="ph" style="background-image:url(${img(glbName)})"><div class="tags"><span class="tag">3D</span><span class="tag">AR</span>${save ? `<span class="tag acc">−${save}%</span>` : ''}</div></div>
    <div class="body">
      <div class="eyebrow">${tx(p.cat)} · ${t('code')} ${p.code}</div>
      <h2>${tx(p.name)}</h2>
      ${p.price ? `<div class="price">${fmt(p.price)}${p.old ? `<s>${fmt(p.old)}</s>` : ''}</div>` : `<div class="ask">${t('askPrice')}</div>`}
      <div class="opt"><div class="lb">${t('finish')}<span>${tx(f.n)}</span></div>
        <div class="sws">${p.finishes.map((s, i) => `<button class="sw ${i === p.fi ? 'on' : ''}" data-fi="${i}" title="${tx(s.n)}" aria-label="${tx(s.n)}"><i style="background:${s.c}"></i></button>`).join('')}</div></div>
      ${p.variants ? `<div class="opt"><div class="lb">${t('size')}</div><div class="seg">${p.variants.map(v => `<button data-w="${v.w}" class="${v.w === p.w ? 'on' : ''}">${cm(v.w)} · ${fmt(v.price)}</button>`).join('')}</div></div>` : ''}
      <div class="dims">
        <div><b>${p.w}</b><span>${p.bed ? t('mW') : t('wid')}</span></div>
        <div><b>${p.d}</b><span>${p.bed ? t('mL') : t('dep')}</span></div>
        <div><b>${p.bed ? p.mattress ?? p.h : p.h}</b><span>${p.bed ? t('mT') : t('hei')}</span></div>
      </div>
      <ul class="notes">${tx(p.notes).map(n => `<li>${ic('check')}<span>${n}</span></li>`).join('')}</ul>
      <div class="svc">
        <div>${ic('truck')}<span><b>${t('svc1')}</b>${t('svc1s')}</span></div>
        <div>${ic('card')}<span><b>${t('svc2')}</b>${t('svc2s')}</span></div>
      </div>
    </div>`;
  const live = liveItem || (mode === 'product' ? prod.it : null);
  $('#sheetActs').innerHTML = `
    <div class="row">
      ${live && live.movers.length ? `<button class="btn ghost sm grow" id="sOpen">${ic('door')}<span>${live.target ? t('closeDoors') : t('openDoors')}</span></button>` : ''}
      ${mode !== 'product' ? `<button class="btn ghost sm grow" id="s3d">${ic('cube')}<span>${t('view3dBtn')}</span></button>` : ''}
      <button class="btn ghost sm grow" id="sAR">${ic('ar')}<span>AR</span></button>
    </div>
    <button class="btn pri" id="sCart">${ic('bag')}<span>${t('addCart')}</span>${p.price ? `<span class="sep">·</span><span class="num">${fmt(p.price)}</span>` : ''}</button>`;
  $('#sheetBody').querySelectorAll('.sw').forEach(b => b.onclick = () => {
    p.fi = +b.dataset.fi;
    for (const it of show.items) if (it.pid === p.id) applyFinish(it, p);
    if (prod.it && prod.p === p) applyFinish(prod.it, p);
    keepScroll(() => openSheet(p, liveItem));
  });
  $('#sheetBody').querySelectorAll('.seg button').forEach(b => b.onclick = () => {
    const v = p.variants.find(v => v.w === +b.dataset.w); Object.assign(p, { w:v.w, price:v.price, code:v.code });
    if (mode === 'product') showProduct(p, v.glb, true);
    keepScroll(() => openSheet(p, mode === 'product' ? null : liveItem)); buildRail(); buildAddList();
  });
  if ($('#sOpen')) $('#sOpen').onclick = e => { live.target = live.target ? 0 : 1; e.currentTarget.querySelector('span').textContent = live.target ? t('closeDoors') : t('openDoors'); if (mode === 'product') dockProduct(); };
  if ($('#s3d')) $('#s3d').onclick = () => { prod.p = p; setMode('product'); openSheet(p, null); };
  $('#sAR').onclick = () => openAR(p);
  $('#sCart').onclick = () => addToCart(p);
  $('#sheet').classList.add('open');
}
export function keepScroll(fn){ const s = $('#sheet .scroll'), y = s.scrollTop; fn(); s.scrollTop = y; }
export function closeSheet(){ $('#sheet').classList.remove('open'); sheetState = null; if (show.sel){ show.sel = null; paintHotspots(); } }
$('#sheetX').onclick = () => { stopTour(); closeSheet(); };
$('#sheet').addEventListener('pointerdown', () => stopTour());
// ---------------------------------------------------------------- cart → Messenger
export let cart = [];
try { cart = JSON.parse(localStorage.getItem('tukhlagCart') || '[]'); } catch {}
export function saveCart(bump){
  try { localStorage.setItem('tukhlagCart', JSON.stringify(cart)); } catch {}
  $('#cartN').textContent = cart.reduce((s, c) => s + c.qty, 0) || '';
  if (bump){ const b = $('#cartBtn'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}
export const cartName = c => { const p = byId[c.id]; return tx(p.name) + (c.w && p.variants ? ' ' + cm(c.w) : ''); };
export const cartFinish = c => { const p = byId[c.id]; return c.fi ? tx(p.finishes[c.fi].n) : ''; };
export function addToCart(p, quiet){
  const key = p.id + ':' + (p.variants ? p.w : '') + ':' + p.fi;
  const c = cart.find(c => c.key === key);
  if (c) c.qty++; else cart.push({ key, id:p.id, glb:currentGlb(p), w:p.w, fi:p.fi, code:p.code, price:p.price, qty:1 });
  track('demo_cart_add', { id:p.id });
  saveCart(true); if (!quiet) toast(`${tx(p.name)} ${t('added')}`);
  if ($('#cart').classList.contains('open')) renderCart();
}
export function orderText(){
  const lines = cart.map(c => { const f = cartFinish(c); return `• ${cartName(c)}${f ? ', ' + f : ''}${c.code ? ' (' + c.code + ')' : ''} × ${c.qty}${c.price ? ' — ' + fmt(c.price * c.qty) : ' — ' + t('ask')}`; });
  const tot = cart.reduce((s, c) => s + (c.price || 0) * c.qty, 0);
  return `${t('orderHello')}\n${lines.join('\n')}\n${t('orderTotal')}: ${fmt(tot)}${cart.some(c => !c.price) ? ' ' + t('orderAsk') : ''}\n${t('orderTail')}`;
}
export function renderCart(){
  const tot = cart.reduce((s, c) => s + (c.price || 0) * c.qty, 0), n = cart.reduce((s, c) => s + c.qty, 0);
  const plus = cart.some(c => !c.price) ? ' +' : '';
  $('#cartBody').innerHTML = `<div class="eyebrow">${n ? n + ' ' + t('items') : ''}&nbsp;</div><h2>${t('yourCart')}</h2>` + (cart.length ? cart.map((c, i) => `
    <div class="ci"><img src="${img(c.glb)}" alt=""><div class="t"><b>${cartName(c)}</b><span>${[cartFinish(c), c.code].filter(Boolean).join(' · ')}</span><div class="pr">${c.price ? fmt(c.price * c.qty) : t('ask')}</div></div>
    <div class="qty"><button data-i="${i}" data-d="-1" aria-label="−">−</button><b class="num">${c.qty}</b><button data-i="${i}" data-d="1" aria-label="+">+</button></div></div>`).join('') +
    `<div class="sum"><div><span>${t('subtotal')}</span><span class="num">${fmt(tot)}${plus}</span></div><div><span>${t('delivery')}</span><span>${t('free')}</span></div>
     <div class="big"><span>${t('total')}</span><b>${fmt(tot)}${plus}</b></div></div>`
    : `<div class="empty">${ic('bag')}<div>${t('emptyCart')}</div></div>`);
  $('#cartBody').querySelectorAll('.qty button').forEach(b => b.onclick = () => {
    const c = cart[+b.dataset.i]; c.qty += +b.dataset.d; if (c.qty <= 0) cart.splice(+b.dataset.i, 1); saveCart(); renderCart();
  });
  $('#cartActs').innerHTML = cart.length ? `
    <div id="msgBox" hidden></div>
    <button class="btn acc" id="sendMsg">${ic('msg')}<span>${t('orderMsg')}</span></button>
    <a class="btn line sm" href="/#contact" target="_top" id="cartCta">${t('contactUs')}${ic('arrow')}</a>
    <div class="fine">${t('demoNote')}</div>` : '';
  // ProperTech showcase copy (2026-12-05): the original copied the order and opened the real store's Messenger
  // (and offered a call to its real number). On a public demo that let visitors send real orders to a real shop,
  // so it now only shows the message the customer would send. Restore window.open(...) on the client's own site.
  if ($('#cartCta')) $('#cartCta').onclick = () => track('demo_cta', { from:'cart' });
  if ($('#sendMsg')) $('#sendMsg').onclick = () => {
    const box = $('#msgBox'); box.hidden = false; box.className = 'msg';
    box.innerHTML = `<b>${t('msgPreview')}</b>` + orderText().replace(/&/g, '&amp;').replace(/</g, '&lt;');
    toast(t('notSent'), 'info'); track('demo_order_preview');
  };
}
export function openCart(){ stopTour(); closeSheet(); renderCart(); $('#cart').classList.add('open'); }
export function closeCart(){ $('#cart').classList.remove('open'); }
$('#cartBtn').onclick = () => $('#cart').classList.contains('open') ? closeCart() : openCart();
$('#cartX').onclick = closeCart;
export let toastT;
export function toast(msg, kind = 'check'){ const el = $('#toast'); el.style.top = mode === 'planner' && !phone() ? '146px' : ''; el.innerHTML = ic(kind) + `<span>${msg}</span>`; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }
// ---------------------------------------------------------------- the studio's own prompt
// The demo is here to show store owners what their own site could be. At a good moment (the tour ends, a plan fits)
// it says so, once per kind and never again in this visit after it has been closed. It leaves by itself after a while
// and when the visitor moves to another tab.
let nudgeT;
export function hideNudge(){ clearTimeout(nudgeT); $('#nudge').classList.remove('show'); }
export function nudge(kind){
  let seen = {}; try { seen = JSON.parse(sessionStorage.getItem('tukhlagNudge') || '{}'); } catch {}
  if (seen.off || seen[kind]) return;
  seen[kind] = 1; try { sessionStorage.setItem('tukhlagNudge', JSON.stringify(seen)); } catch {}
  const key = kind === 'tour' ? 'nudgeTour' : 'nudgePlan', p = $('#nudgeP');
  p.dataset.t = key; p.innerHTML = t(key);
  $('#nudgeGo').dataset.cta = 'nudge-' + kind;
  $('#nudge').classList.add('show'); track('demo_nudge', { kind });
  clearTimeout(nudgeT); nudgeT = setTimeout(hideNudge, 14000);
}
$('#nudgeX').onclick = () => {
  hideNudge();
  try { sessionStorage.setItem('tukhlagNudge', JSON.stringify({ off:1 })); } catch {}
};
// ---------------------------------------------------------------- AR (model-viewer, loaded on demand)
export async function openAR(p){
  track('demo_ar', { id:p.id });
  if (!customElements.get('model-viewer')){
    const s = document.createElement('script'); s.type = 'module';
    s.src = '../vendor/model-viewer/model-viewer.min.js';
    document.head.appendChild(s);
    await customElements.whenDefined('model-viewer');
  }
  const host = $('#ar'); host.querySelector('model-viewer')?.remove();
  const mv = document.createElement('model-viewer');
  mv.addEventListener('error', () => { $('#arTip').textContent = t('arErr'); });
  try { mv.setAttribute('src', URL.createObjectURL(await standaloneGLB(currentGlb(p)))); }
  catch { $('#arTip').textContent = t('arPrep'); }
  for (const [k, v] of Object.entries({ ar:'', 'ar-modes':'webxr scene-viewer quick-look', 'ar-scale':'fixed', 'camera-controls':'', 'auto-rotate':'', 'shadow-intensity':'1', exposure:'1', 'environment-image':'neutral', 'touch-action':'pan-y' })) mv.setAttribute(k, v);
  mv.innerHTML = `<button slot="ar-button" class="btn pri arb">${ic('ar')}<span>${t('arBtn')}</span></button>`;
  host.appendChild(mv); host.classList.add('show');
  $('#arTip').textContent = t('arTip', tx(p.name), p.w, p.d);
}
$('#arX').onclick = () => $('#ar').classList.remove('show');
