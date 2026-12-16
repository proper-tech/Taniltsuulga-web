// Checks the estimate against the owner's sheet (TusgalXP_Une_Tootsoolol.xlsx, sheet "Тооцоолол", as saved
// 2026-12-16). Run: node app/pricing/estimate.check.mjs  (prints "ok", or throws on the first mismatch). Plain JS,
// so the site's TypeScript build leaves it alone; Node reads the .ts file it imports.
import assert from "node:assert/strict";
import { linePrice, MODULES, PACKAGES, packagePrice } from "./estimate.ts";

// the tier rule, on the sheet's own rows
assert.equal(linePrice(1500, 5000, true), 5_100_000);  // L9, building exterior: 32% saved
assert.equal(linePrice(800, 5000, true), 2_720_000);   // L10, surroundings
assert.equal(linePrice(5000, 650, true), 3_250_000);   // L15: under 1,000 m², no discount
// tier edges: exactly 1,000 m² is all full price; 1,001 m² has one m² at 30% off
assert.equal(linePrice(100, 1000, true), 100_000);
assert.equal(linePrice(100, 1001, true), 100_070);
assert.equal(linePrice(100, 0, true), 0);
assert.equal(linePrice(100, -5, false), 0);

// the sheet's totals with every module chosen at its example quantity
const oneTime = MODULES.filter(m => !m.monthly).reduce((s, m) => s + linePrice(m.price, m.defaultQty, !!m.tiered), 0);
assert.equal(oneTime, 43_070_000); // L31, one-time development
const full = MODULES.filter(m => !m.monthly).reduce((s, m) => s + m.price * m.defaultQty, 0);
assert.equal(full - oneTime, 3_680_000); // L36, total saved by the tiers
assert.equal(MODULES.find(m => m.monthly).price * 12, 6_000_000); // L32, twelve months of hosting

// the packages (sheet "Багцууд", row 21), at the example quantities
const qty = Object.fromEntries(MODULES.map(m => [m.id, m.defaultQty]));
const pkg = id => packagePrice(PACKAGES.find(p => p.id === id), qty);
assert.equal(pkg("basic"), 16_350_000);
assert.equal(pkg("plus"), 28_170_000);
assert.equal(pkg("premium"), 43_070_000);

console.log("ok");
