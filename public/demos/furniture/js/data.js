// The catalogue (products.json) and small shared helpers.
// Part of the furniture demo (public/demos/furniture); main.js is the entry point.

// ---------------------------------------------------------------- data
// The catalogue: products, their finishes, room presets and the showroom pieces. Edit products.json, not this file.
export const DB = await fetch('products.json').then(r => r.json());
export const finish = f => ({ n:f.name, c:f.color, orig:!!f.original });
export const PRODUCTS = DB.products.map(p => ({
  id:p.id, glb:p.model, name:p.name, cat:p.category, code:p.code, w:p.w, d:p.d, h:p.h, price:p.price ?? null, old:p.oldPrice ?? null,
  variants:p.variants?.map(v => ({ glb:v.model, w:v.w, price:v.price, code:v.code })), notes:p.notes, clear:p.clearance, mattress:p.mattress,
  bed:!!p.bed, foot:p.footprint, mat:p.material, finishes:(typeof p.finishes === 'string' ? DB.finishes[p.finishes] : p.finishes).map(finish), fi:0,
}));
export const PRESETS = DB.roomPresets;
export const PLANNER_START = DB.plannerStart || [];
export const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
export const SHOWROOM_KEYS = DB.showroom.pieces;
export const TOUR = DB.showroom.tour;
export const fmt = n => n.toLocaleString('en-US') + (DB.currency || '₮');
export const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const $ = s => document.querySelector(s);
export const img = id => `img/studio_${id}.webp`;
export const phone = () => innerWidth <= 860;
// State several modules write: the camera flight in progress, the phone field-of-view animation,
// and the room layout and hero camera written by the Blender build (scene.json).
export const S = { fly:null, fovAnim:null, SCENE:null, wake:0 };
// The picture is only redrawn while something moves. Call this after changing anything that shows in 3D.
export const invalidate = (ms = 600) => { S.wake = Math.max(S.wake, performance.now() + ms); };
// Visit counts for the demo (Vercel Web Analytics, cookieless). Does nothing where the script is not loaded.
export const track = (name, data) => { try { window.va && window.va('event', data ? { name, data } : { name }); } catch {} };
// What the link asked for: ?mode=planner, ?product=bed, ?plan=…, ?lang=en
export const QUERY = new URLSearchParams(location.search);
