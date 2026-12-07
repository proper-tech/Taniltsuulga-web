"use client";
// One tabbed showcase for the three kinds of business (replaces the three stacked solution blocks, 2026-12-05).
// ARIA tabs pattern: arrow keys / Home / End move between tabs, only the active tab is in the tab order. Every
// panel is in the server HTML (inactive ones hidden), so the content is there without JavaScript too.
// The picture is a mouse-only second link into the demo (hover pill in globals.css); the button is the real one.
// A pill slides under the tabs to the selected one (measured from the button, so it follows both languages and
// the stacked phone layout); until it has been measured the selected tab carries its own background.
// A solution marked `compare` shows the before/after slider (Compare.tsx) as its picture instead.
// Autoplay (2026-12-07, owner: "more cinematic"): while the showcase is on screen the tabs advance by themselves
// every AUTO ms, like scenes in a trailer, with a gold line filling under the current tab. It stops for good the
// moment the visitor touches, clicks, hovers or uses the keyboard anywhere in it, and never runs under reduced
// motion. The panel change itself is the CSS wipe in globals.css ("cinematic showcase").
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { T } from "./lang";
import Compare from "./Compare";

type L = [string, string];
export type Solution = {
  id: string; tab: L; head: L; lead: L; img: string; imgW: number; imgH: number; compare?: boolean; does: L[];
  demo?: { href: string; label: L }; // a working demo to open
  cta?: { href: string; label: L };  // where there is no public demo: a same-tab link (to the survey)
};

const AUTO = 9000;

export default function Showcase({ items }: { items: Solution[] }) {
  const [cur, setCur] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const [auto, setAuto] = useState(false);   // autoplay allowed (set after mount: motion on, not yet touched)
  const [seen, setSeen] = useState(false);   // showcase on screen
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !root.current) return;
    setAuto(true);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!auto || !seen) return;
    const t = window.setTimeout(() => setCur(c => (c + 1) % items.length), AUTO);
    return () => clearTimeout(t);
  }, [auto, seen, cur, items.length]);
  const stop = () => auto && setAuto(false);
  const playing = auto && seen;
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const list = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  useEffect(() => {
    const place = () => {
      const b = tabs.current[cur];
      if (b && b.offsetWidth) setPill({ x: b.offsetLeft, y: b.offsetTop, w: b.offsetWidth, h: b.offsetHeight });
    };
    place();
    // widths change with the language switch and with the window
    const ro = new ResizeObserver(place);
    if (list.current) ro.observe(list.current);
    tabs.current.forEach(b => b && ro.observe(b));
    return () => ro.disconnect();
  }, [cur]);
  const go = (i: number) => { const n = (i + items.length) % items.length; setCur(n); tabs.current[n]?.focus(); };

  return (
    <div ref={root} className={`show${playing ? " is-playing" : ""}`} style={{ "--auto": `${AUTO}ms` } as CSSProperties}
      onPointerDown={stop} onKeyDown={stop} onMouseEnter={stop}>
      <div ref={list} className={`show__tabs${pill ? " show__tabs--pill" : ""}`} role="tablist" aria-label="Solutions / Шийдлүүд"
        onKeyDown={e => {
          if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1); }
          else if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1); }
          else if (e.key === "Home") { e.preventDefault(); go(0); }
          else if (e.key === "End") { e.preventDefault(); go(items.length - 1); }
        }}>
        {pill && <span className="show__pill" aria-hidden="true" style={{ transform: `translate(${pill.x}px, ${pill.y}px)`, width: pill.w, height: pill.h }} />}
        {items.map((s, i) => (
          <button key={s.id} ref={el => { tabs.current[i] = el; }} type="button" role="tab" id={`tab-${s.id}`}
            aria-selected={cur === i} aria-controls={`panel-${s.id}`} tabIndex={cur === i ? 0 : -1}
            className="show__tab" onClick={() => setCur(i)}>
            <T en={s.tab[0]} mn={s.tab[1]} />
            {playing && cur === i && <span key={cur} className="show__prog" aria-hidden="true" />}
          </button>
        ))}
      </div>

      {items.map((s, i) => (
        <div key={s.id} id={`panel-${s.id}`} role="tabpanel" aria-labelledby={`tab-${s.id}`} hidden={cur !== i} className="show__panel">
          {s.compare ? <Compare /> : !s.demo ? (
            <div className="shot shot--still"><img src={s.img} alt="" width={s.imgW} height={s.imgH} loading="lazy" /></div>
          ) : <a className="shot" href={s.demo.href} target="_blank" rel="noopener" tabIndex={-1} aria-hidden="true">
            <img src={s.img} alt="" width={s.imgW} height={s.imgH} loading={i === 0 ? "eager" : "lazy"} />
            <span className="shot__cta">
              <T en="Open the demo" mn="Демо нээх" />
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M3 8h10M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
            </span>
          </a>}
          <div className="show__txt">
            <h3><T en={s.head[0]} mn={s.head[1]} /></h3>
            <p className="show__lead"><T en={s.lead[0]} mn={s.lead[1]} /></p>
            <ul className="checks">{s.does.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
            {s.demo && <a className="btn btn--primary" href={s.demo.href} target="_blank" rel="noopener"><T en={s.demo.label[0]} mn={s.demo.label[1]} /></a>}
            {s.cta && <a className="btn btn--primary" href={s.cta.href}><T en={s.cta.label[0]} mn={s.cta.label[1]} /></a>}
          </div>
        </div>
      ))}
    </div>
  );
}
