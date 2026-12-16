// The digital-twin price estimate, taken from the owner's sheet TusgalXP_Une_Tootsoolol.xlsx (2026-12-16), sheet
// "Тооцоолол" and its settings "Тохиргоо". The sheet calls its unit prices examples; the owner chose to publish them
// as estimates, so the page labels every figure that way. Prices exclude VAT (the owner: show no VAT).
// The m² discount is the sheet's "Шатлалт" (tiered) mode: each block of square metres gets its own tier's discount,
// e.g. 5,000 m² = the first 1,000 at full price, the next 2,000 at 30% off, the next 2,000 at 50% off.
// Hosting is shown per month, not as the sheet's 12-month line.
// Updated 2026-12-16 (owner) to the sheet as the owner last saved it: website ₮3,000,000, window views ₮100,000 × 16
// levels, the furniture fit-out row emptied (so it is gone here), and the three packages below (Basic / Plus /
// Premium), which the owner set from the sheet's "Багцууд" tab.
// estimate.check.mjs reproduces the sheet's own results from this file: run `node app/pricing/estimate.check.mjs`.

export type L = [string, string]; // [English, Mongolian]

/** The sheet's m² tiers: from this many m² upward, this discount. */
export const TIERS: { from: number; off: number }[] = [
  { from: 0, off: 0 }, { from: 1000, off: 0.3 }, { from: 3000, off: 0.5 }, { from: 6000, off: 0.6 },
];

/** The price of `qty` units at `unit` each; with `tiered`, every block of m² at its own tier's discount. */
export function linePrice(unit: number, qty: number, tiered: boolean): number {
  if (!(qty > 0)) return 0;
  if (!tiered) return unit * qty;
  let sum = 0;
  TIERS.forEach((t, i) => {
    const to = TIERS[i + 1]?.from ?? Infinity;
    const inTier = Math.max(0, Math.min(qty, to) - t.from); // the m² that fall in this tier
    sum += inTier * unit * (1 - t.off);
  });
  return Math.round(sum);
}

export type Module = {
  id: string; group: string; name: L; qty: L | null; // what the quantity counts; null: a fixed package
  unit: L; price: number; defaultQty: number; tiered?: boolean; monthly?: boolean;
};

export const GROUPS: { id: string; name: L }[] = [
  { id: "exterior", name: ["Exterior", "Гадна аялал"] },
  { id: "interior", name: ["Interior", "Дотор аялал"] },
  { id: "web", name: ["Website and system", "Вэб ба систем"] },
  { id: "monthly", name: ["Monthly service", "Сарын үйлчилгээ"] },
];

const M2: L = ["m²", "м²"], PKG: L = ["package", "багц"];
// rows 9-23 of the sheet, in its order, with its unit prices and example quantities
export const MODULES: Module[] = [
  { id: "ext-model", group: "exterior", name: ["Building exterior 3D model", "Барилгын гадна 3D загвар"], qty: ["Total floor area of the building", "Барилгын нийт талбай"], unit: M2, price: 1500, defaultQty: 5000, tiered: true },
  { id: "ext-site", group: "exterior", name: ["Surroundings and landscaping in 3D", "Гадна орчин, тохижилтын 3D"], qty: ["Site area", "Газрын талбай"], unit: M2, price: 800, defaultQty: 5000, tiered: true },
  { id: "flyover", group: "exterior", name: ["Exterior virtual tour (camera flight)", "Гадна виртуал аялал (камер нислэг)"], qty: null, unit: PKG, price: 2_500_000, defaultQty: 1 },
  { id: "daynight", group: "exterior", name: ["Day and night lighting", "Өдөр / шөнийн гэрэлтүүлэг"], qty: null, unit: PKG, price: 1_000_000, defaultQty: 1 },
  { id: "views", group: "exterior", name: ["Real window views", "Цонхны бодит үзэмж"], qty: ["Height levels", "Өндрийн түвшин"], unit: ["level", "түвшин"], price: 100_000, defaultQty: 16 },
  { id: "floors", group: "interior", name: ["Interactive floor selection", "Интерактив давхар сонголт"], qty: ["Number of floors", "Давхрын тоо"], unit: ["floor", "давхар"], price: 100_000, defaultQty: 40 },
  { id: "plans", group: "interior", name: ["Apartment 2D / 3D layouts", "Орон сууцны 2D / 3D төлөвлөлт"], qty: ["Total m² of the layout types", "Төлөвлөлтийн төрлүүдийн нийт м²"], unit: M2, price: 5000, defaultQty: 650, tiered: true },
  { id: "tour", group: "interior", name: ["Furnished interior 360° virtual tour", "Дотор 360°, тохижилттой виртуал аялал"], qty: ["m² of the layouts toured", "Аялал хийх төлөвлөлтийн нийт м²"], unit: M2, price: 20_000, defaultQty: 650, tiered: true },
  { id: "common", group: "interior", name: ["Common areas (lobby, corridors)", "Нийтийн талбай (лобби, коридор)"], qty: ["Area", "Талбай"], unit: M2, price: 12_000, defaultQty: 300, tiered: true },
  { id: "compare", group: "interior", name: ["Compare two apartments", "Хоёр орон сууц харьцуулах"], qty: null, unit: PKG, price: 800_000, defaultQty: 1 },
  { id: "website", group: "web", name: ["Interactive website development", "Интерактив вэбсайт хөгжүүлэлт"], qty: null, unit: PKG, price: 3_000_000, defaultQty: 1 },
  { id: "status", group: "web", name: ["Sales status (sold / available)", "Борлуулалтын статус (зарагдсан / сул)"], qty: null, unit: PKG, price: 1_500_000, defaultQty: 1 },
  { id: "mobile", group: "web", name: ["Mobile optimisation", "Мобайл оновчлол"], qty: null, unit: PKG, price: 1_000_000, defaultQty: 1 },
  { id: "hosting", group: "monthly", name: ["Hosting and maintenance", "Хостинг, техникийн үйлчилгээ"], qty: null, unit: ["month", "сар"], price: 500_000, defaultQty: 1, monthly: true },
];

/** ₮ with thousands separators: 5100000 -> "₮5,100,000". */
export const money = (n: number) => "₮" + Math.round(n).toLocaleString("en-US");

/** The packages (owner, 2026-12-16): which modules each includes, any quantity it fixes, and its monthly fee.
 *  Prices at the example project: Basic ₮16,350,000, Plus ₮28,170,000, Premium ₮43,070,000 (estimate.check.mjs). */
export type PackageId = "basic" | "plus" | "premium";
export type Package = {
  id: PackageId; name: string; tag: L; for: L; modules: string[];
  qty?: Record<string, number>; monthly: number; featured?: boolean;
};
export const PACKAGES: Package[] = [
  { id: "basic", name: "Basic", tag: ["Show the building, let buyers pick", "Барилгаа харуулж, айлаа сонгуул"],
    for: ["For smaller projects and early sales", "Жижиг, дунд төсөл, борлуулалтын эхний шатанд"],
    modules: ["ext-model", "floors", "plans", "website", "mobile", "hosting"], monthly: 300_000 },
  { id: "plus", name: "Plus", tag: ["Speed up sales", "Борлуулалтыг хурдасгах"], featured: true,
    for: ["360° tours of your three best-selling layouts", "Хамгийн их зарагддаг 3 төрөлд 360° аялал"],
    modules: ["ext-model", "ext-site", "daynight", "views", "floors", "plans", "tour", "website", "status", "mobile", "hosting"],
    qty: { tour: 250 }, monthly: 400_000 },
  { id: "premium", name: "Premium", tag: ["The full digital twin", "Бүрэн дижитал ихэр"],
    for: ["For large complexes and flagship projects", "Том цогцолбор, брэнд төсөлд"],
    modules: MODULES.map(m => m.id), qty: { tour: 650 }, monthly: 500_000 },
];

/** A package's one-time price, at the given quantities (its own fixed quantities win). */
export function packagePrice(p: Package, qty: Record<string, number>): number {
  return MODULES.filter(m => !m.monthly && p.modules.includes(m.id))
    .reduce((s, m) => s + linePrice(m.price, m.qty ? (p.qty?.[m.id] ?? qty[m.id]) : 1, !!m.tiered), 0);
}
