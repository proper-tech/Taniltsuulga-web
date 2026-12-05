"use client";
// One tabbed showcase for the three kinds of business (replaces the three stacked solution blocks, 2026-12-05).
// ARIA tabs pattern: arrow keys / Home / End move between tabs, only the active tab is in the tab order. Every
// panel is in the server HTML (inactive ones hidden), so the content is there without JavaScript too.
// The picture is a mouse-only second link into the demo (hover pill in globals.css); the button is the real one.
import { useRef, useState } from "react";
import { T } from "./lang";

type L = [string, string];
export type Solution = {
  id: string; tab: L; head: L; lead: L; img: string; imgW: number; imgH: number; does: L[]; demo: { href: string; label: L };
};

export default function Showcase({ items }: { items: Solution[] }) {
  const [cur, setCur] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const go = (i: number) => { const n = (i + items.length) % items.length; setCur(n); tabs.current[n]?.focus(); };

  return (
    <div className="show">
      <div className="show__tabs" role="tablist" aria-label="Solutions / Шийдлүүд"
        onKeyDown={e => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
          else if (e.key === "Home") { e.preventDefault(); go(0); }
          else if (e.key === "End") { e.preventDefault(); go(items.length - 1); }
        }}>
        {items.map((s, i) => (
          <button key={s.id} ref={el => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${s.id}`}
            aria-selected={cur === i} aria-controls={`panel-${s.id}`} tabIndex={cur === i ? 0 : -1}
            className="show__tab" onClick={() => setCur(i)}>
            <T en={s.tab[0]} mn={s.tab[1]} />
          </button>
        ))}
      </div>

      {items.map((s, i) => (
        <div key={s.id} id={`panel-${s.id}`} role="tabpanel" aria-labelledby={`tab-${s.id}`} hidden={cur !== i} className="show__panel">
          <a className="shot" href={s.demo.href} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
            <img src={s.img} alt="" width={s.imgW} height={s.imgH} loading={i === 0 ? "eager" : "lazy"} />
            <span className="shot__cta">
              <T en="Open the demo" mn="Демо нээх" />
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            </span>
          </a>
          <div className="show__txt">
            <h3><T en={s.head[0]} mn={s.head[1]} /></h3>
            <p className="show__lead"><T en={s.lead[0]} mn={s.lead[1]} /></p>
            <ul className="checks">{s.does.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
            <a className="btn btn--primary" href={s.demo.href} target="_blank" rel="noopener"><T en={s.demo.label[0]} mn={s.demo.label[1]} /></a>
          </div>
        </div>
      ))}
    </div>
  );
}
