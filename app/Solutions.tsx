"use client";
// The three kinds of business, as one pinned chapter (2026-12-07): on wide screens with motion on, the section is
// a tall track with a screen-high stage stuck in it. On the left the three solutions as a list; the one
// the scroll has reached is open (its lead, what customers can do, the demo button). On the right one viewport
// that shows that solution live: the furniture demo's bed in 3D (drag to turn), the interior before/after slider,
// the complex render. Clicking a solution scrolls to it.
// On phones, under reduced motion, and before the page has hydrated, it is the tabbed Showcase instead, so the
// content is in the server HTML either way.
import { useEffect, useRef, useState } from "react";
import Showcase, { type Solution } from "./Showcase";
import Compare from "./Compare";
import HeroStage from "./three/HeroStage";
import { clamp01, useEnv } from "./three/hooks";
import { T } from "./lang";

export default function Solutions({ items }: { items: Solution[] }) {
  const env = useEnv();
  const track = useRef<HTMLDivElement>(null);
  const [cur, setCur] = useState(0);
  const pinned = !!env && !env.small && !env.reduced;

  useEffect(() => {
    const el = track.current;
    if (!pinned || !el) return;
    const read = () => {
      const r = el.getBoundingClientRect();
      const p = clamp01(-r.top / Math.max(1, r.height - innerHeight));
      setCur(Math.min(items.length - 1, Math.floor(p * items.length)));
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, [pinned, items.length]);

  if (!pinned) return <Showcase items={items} />;

  // scroll to the part of the track that belongs to solution i
  const go = (i: number) => {
    const el = track.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + ((i + 0.35) / items.length) * (el.offsetHeight - innerHeight), behavior: "smooth" });
  };

  return (
    <div ref={track} className="sol__track">
      <div className="sol__stage">
        <ol className="sol__list">
          {items.map((s, i) => (
            <li key={s.id} className="sol__item" aria-current={cur === i ? "true" : undefined}>
              <button type="button" className="sol__name" onClick={() => go(i)} aria-expanded={cur === i}>
                <T en={s.tab[0]} mn={s.tab[1]} />
              </button>
              <div className="sol__body" inert={cur !== i}>
                <div>
                  <p className="sol__head"><T en={s.head[0]} mn={s.head[1]} /></p>
                  <ul className="checks">{s.does.map(([en, mn]) => <li key={en}><T en={en} mn={mn} /></li>)}</ul>
                  {s.demo && <a className="btn btn--primary" href={s.demo.href} target="_blank" rel="noopener"><T en={s.demo.label[0]} mn={s.demo.label[1]} /></a>}
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div className="sol__view">
          {items.map((s, i) => (
            <div key={s.id} className="sol__media" data-on={cur === i ? "" : undefined} inert={cur !== i}>
              {s.id === "furniture" ? <HeroStage paused={cur !== i} />
                : s.compare ? <Compare />
                : <img src={s.img} alt="" width={s.imgW} height={s.imgH} loading="lazy" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
