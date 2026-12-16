"use client";
// The digital-twin estimate on /pricing (2026-12-16, owner: "an estimated price calculator on each feature, from
// the sheet"). One line per module of the owner's sheet (estimate.ts): a tick to include it, a quantity where the
// module is counted (m², floors, levels), its unit price, and its price, worked out as the visitor types; m² lines
// show what the sheet's tiered discount saved. Beside the list: the one-time total, the tier savings and the monthly
// fee. Every figure is an estimate, and the page says so. It starts from the sheet's example project.
// Packages (2026-12-16, owner): three cards above the list (Basic / Plus / Premium, a radio group). Each shows its
// price at the quantities entered below; choosing one ticks exactly its modules, sets any quantity it fixes (the
// 360° tour area) and its monthly fee. Changing a tick afterwards marks the choice "customised". "Get a quote" sends
// the estimate to the survey as ?note=, where it is written into the note for the visitor to check and send.
import { useState } from "react";
import { T } from "../lang";
import { GROUPS, MODULES, PACKAGES, TIERS, linePrice, money, packagePrice, type PackageId } from "./estimate";

const START: PackageId = "plus"; // the featured package is where a visitor starts
const startPick = () => {
  const p = PACKAGES.find(x => x.id === START)!;
  return Object.fromEntries(MODULES.map(m => [m.id, { on: p.modules.includes(m.id), qty: p.qty?.[m.id] ?? m.defaultQty }]));
};

type Pick = { on: boolean; qty: number };

export default function Calculator() {
  const [pick, setPick] = useState<Record<string, Pick>>(startPick);
  const [pkgId, setPkgId] = useState<PackageId>(START);
  const set = (id: string, p: Partial<Pick>) => setPick(s => ({ ...s, [id]: { ...s[id], ...p } }));
  const pkg = PACKAGES.find(p => p.id === pkgId)!;
  const custom = MODULES.some(m => pick[m.id].on !== pkg.modules.includes(m.id));
  const qtyNow = Object.fromEntries(MODULES.map(m => [m.id, pick[m.id].qty]));

  function choose(id: PackageId) {
    const p = PACKAGES.find(x => x.id === id)!;
    setPkgId(id);
    setPick(s => Object.fromEntries(MODULES.map(m => [m.id, { on: p.modules.includes(m.id), qty: p.qty?.[m.id] ?? s[m.id].qty }])));
  }

  const rows = MODULES.map(m => {
    const p = pick[m.id], qty = m.qty ? p.qty : 1;
    // hosting: the chosen package's monthly fee
    const price = p.on ? (m.monthly ? pkg.monthly : linePrice(m.price, qty, !!m.tiered)) : 0;
    const full = p.on ? (m.monthly ? pkg.monthly : m.price * Math.max(0, qty)) : 0;
    return { m, p, price, saved: full - price };
  });
  const oneTime = rows.filter(r => !r.m.monthly).reduce((s, r) => s + r.price, 0);
  const saved = rows.reduce((s, r) => s + r.saved, 0);
  const monthly = rows.filter(r => r.m.monthly).reduce((s, r) => s + r.price, 0);

  // the estimate as a few lines for the survey's note, in the visitor's language (rewritten on click; Mongolian as
  // prerendered)
  function quoteHref(mn = true) {
    const i = mn ? 1 : 0;
    const lines = [
      `${mn ? "Багц" : "Package"}: ${pkg.name}${custom ? (mn ? " (өөрчилсөн)" : " (customised)") : ""}`,
      ...rows.filter(r => r.p.on && !r.m.monthly).map(r => `• ${r.m.name[i]}${r.m.qty ? ` — ${r.p.qty} ${r.m.unit[i]}` : ""}`),
      `${mn ? "Нэг удаагийн хөгжүүлэлт" : "One-time development"}: ${money(oneTime)}`,
      `${mn ? "Сарын үйлчилгээ" : "Monthly service"}: ${money(monthly)}`,
    ];
    return `/?need=twin&note=${encodeURIComponent(lines.join("\n").slice(0, 1500))}#contact`;
  }

  return (
    <>
    <div className="calc-pkgs" role="radiogroup" aria-label="Багц / Package">
      {PACKAGES.map(p => (
        <label key={p.id} className={p.featured ? "calc-pkg calc-pkg--featured" : "calc-pkg"} data-on={p.id === pkgId || undefined}>
          <input type="radio" name="pkg" value={p.id} checked={p.id === pkgId} onChange={() => choose(p.id)} />
          {p.featured && <span className="calc-pkg__flag"><T en="Recommended" mn="Санал болгох" /></span>}
          <span className="calc-pkg__name">{p.name}</span>
          <span className="calc-pkg__tag"><T en={p.tag[0]} mn={p.tag[1]} /></span>
          <span className="calc-pkg__price">{money(packagePrice(p, qtyNow))}</span>
          <span className="calc-pkg__sub"><T en={`one-time · + ${money(p.monthly)} a month`} mn={`нэг удаа · + ${money(p.monthly)} / сар`} /></span>
          <span className="calc-pkg__for"><T en={p.for[0]} mn={p.for[1]} /></span>
          <span className="calc-pkg__count">
            <T en={`${p.modules.length - 1} of ${MODULES.length - 1} modules`} mn={`${MODULES.length - 1}-аас ${p.modules.length - 1} модуль`} />
          </span>
        </label>
      ))}
    </div>
    <div className="calc">
      <div className="calc__list">
        {GROUPS.map(g => (
          <fieldset key={g.id} className="calc__group">
            <legend><T en={g.name[0]} mn={g.name[1]} /></legend>
            {rows.filter(r => r.m.group === g.id).map(({ m, p, price, saved }) => (
              <div key={m.id} className={p.on ? "calc__row" : "calc__row is-off"}>
                <label className="calc__name">
                  <input type="checkbox" checked={p.on} onChange={e => set(m.id, { on: e.target.checked })} />
                  <span>
                    <strong><T en={m.name[0]} mn={m.name[1]} /></strong>
                    <small>{money(m.price)} / <T en={m.unit[0]} mn={m.unit[1]} /></small>
                  </span>
                </label>
                {m.qty ? (
                  <label className="calc__qty">
                    <span className="sr-only"><T en={m.qty[0]} mn={m.qty[1]} /></span>
                    <input type="number" inputMode="numeric" min={0} step={1} value={Number.isFinite(p.qty) ? p.qty : ""} disabled={!p.on}
                           onChange={e => set(m.id, { qty: Math.max(0, Math.floor(Number(e.target.value) || 0)) })} />
                    <span className="calc__unit"><T en={m.unit[0]} mn={m.unit[1]} /></span>
                    <small className="calc__hint"><T en={m.qty[0]} mn={m.qty[1]} /></small>
                  </label>
                ) : <span className="calc__qty calc__qty--fixed">{m.monthly ? <T en="per month" mn="сард" /> : <T en="package" mn="багц" />}</span>}
                <span className="calc__price">
                  {money(price)}{m.monthly && p.on ? <T en=" / mo" mn=" / сар" /> : null}
                  {saved > 0 && <small><T en={`−${money(saved)} m² discount`} mn={`−${money(saved)} м² хямдрал`} /></small>}
                </span>
              </div>
            ))}
          </fieldset>
        ))}
      </div>

      <aside className="calc__sum" aria-live="polite">
        <h3><T en="Estimated total" mn="Тооцоолсон дүн" /></h3>
        <p className="calc__pkg">{pkg.name}{custom && <span><T en="customised" mn="өөрчилсөн" /></span>}</p>
        <dl>
          <div><dt><T en="One-time development" mn="Нэг удаагийн хөгжүүлэлт" /></dt><dd>{money(oneTime)}</dd></div>
          {saved > 0 && <div className="calc__saved"><dt><T en="Saved by the m² tiers" mn="м²-ын шатлалын хэмнэлт" /></dt><dd>−{money(saved)}</dd></div>}
          <div><dt><T en="Monthly service" mn="Сарын үйлчилгээ" /></dt><dd>{money(monthly)}<T en=" / month" mn=" / сар" /></dd></div>
        </dl>
        <p className="calc__note"><T en="An estimate to plan with. The final price is set after a call about your project."
                                    mn="Төлөвлөхөд зориулсан ойролцоо дүн. Эцсийн үнийг төслийн талаар ярилцсаны дараа тогтооно." /></p>
        <a className="btn btn--primary" href={quoteHref()} onClick={e => { e.currentTarget.href = quoteHref(document.documentElement.lang !== "en"); }}>
          <T en="Get a quote for this" mn="Энэ тооцоогоор үнийн санал авах" />
        </a>
        <details className="calc__tiers">
          <summary><T en="How the m² discount works" mn="м²-ын хямдрал хэрхэн тооцогдох вэ" /></summary>
          <p><T en="Each block of square metres gets its own rate:" mn="Талбайн хэсэг бүр өөрийн шатны хувиар тооцогдоно:" /></p>
          <ul>
            {TIERS.map((t, i) => {
              const to = TIERS[i + 1]?.from;
              const range = to ? `${t.from.toLocaleString("en-US")}–${to.toLocaleString("en-US")} m²` : `${t.from.toLocaleString("en-US")}+ m²`;
              return <li key={t.from}><span>{range}</span><span>{t.off ? `−${Math.round(t.off * 100)}%` : <T en="full price" mn="бүтэн үнэ" />}</span></li>;
            })}
          </ul>
        </details>
      </aside>
    </div>
    </>
  );
}
