"use client";
// The digital-twin estimate on /pricing (2026-12-16, owner: "an estimated price calculator on each feature, from
// the sheet"). One line per module of the owner's sheet (estimate.ts): a tick to include it, a quantity where the
// module is counted (m², floors, levels), its unit price, and its price, worked out as the visitor types; m² lines
// show what the sheet's tiered discount saved. Beside the list: the one-time total, the tier savings and the monthly
// fee. Every figure is an estimate, and the page says so. It starts from the sheet's example project.
import { useState } from "react";
import { T } from "../lang";
import { GROUPS, MODULES, TIERS, linePrice, money } from "./estimate";

type Pick = { on: boolean; qty: number };

export default function Calculator() {
  const [pick, setPick] = useState<Record<string, Pick>>(
    () => Object.fromEntries(MODULES.map(m => [m.id, { on: true, qty: m.defaultQty }])));
  const set = (id: string, p: Partial<Pick>) => setPick(s => ({ ...s, [id]: { ...s[id], ...p } }));

  const rows = MODULES.map(m => {
    const p = pick[m.id], qty = m.qty ? p.qty : 1;
    const price = p.on ? linePrice(m.price, qty, !!m.tiered) : 0;
    const full = p.on ? m.price * Math.max(0, qty) : 0;
    return { m, p, price, saved: full - price };
  });
  const oneTime = rows.filter(r => !r.m.monthly).reduce((s, r) => s + r.price, 0);
  const saved = rows.reduce((s, r) => s + r.saved, 0);
  const monthly = rows.filter(r => r.m.monthly).reduce((s, r) => s + r.price, 0);

  return (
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
        <dl>
          <div><dt><T en="One-time development" mn="Нэг удаагийн хөгжүүлэлт" /></dt><dd>{money(oneTime)}</dd></div>
          {saved > 0 && <div className="calc__saved"><dt><T en="Saved by the m² tiers" mn="м²-ын шатлалын хэмнэлт" /></dt><dd>−{money(saved)}</dd></div>}
          <div><dt><T en="Monthly service" mn="Сарын үйлчилгээ" /></dt><dd>{money(monthly)}<T en=" / month" mn=" / сар" /></dd></div>
        </dl>
        <p className="calc__note"><T en="An estimate to plan with. The final price is set after a call about your project."
                                    mn="Төлөвлөхөд зориулсан ойролцоо дүн. Эцсийн үнийг төслийн талаар ярилцсаны дараа тогтооно." /></p>
        <a className="btn btn--primary" href="/?need=twin#contact"><T en="Get an exact quote" mn="Үнийн санал авах" /></a>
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
  );
}
