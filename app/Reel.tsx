"use client";
// The demos as a reel that travels sideways (2026-12-07; the move is common to the studio and developer sites
// the owner pointed at on awwwards: a pinned chapter where scrolling down carries a row of large pictures
// across the screen). On wide screens with motion on, the chapter is a tall track with a screen-high stage
// stuck in it; the row's position follows the scroll (one style write per frame, no React re-render) and each
// picture drifts a little inside its frame as it crosses. Each card is a link that opens its demo in a new tab.
// On phones and under reduced motion there is no pinning: the row is an ordinary sideways-scrolling strip with
// snap points, which is what a thumb expects.
import { useEffect, useRef } from "react";
import type { Solution } from "./Showcase";
import { T } from "./lang";

export default function Reel({ items }: { items: Solution[] }) {
  const track = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = track.current, r = row.current;
    if (!t || !r) return;
    const wide = matchMedia("(min-width: 60.01rem)"), calm = matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0, on = false;
    const place = () => {
      raf = 0;
      if (!on) return;
      const b = t.getBoundingClientRect(), travel = Math.max(0, r.scrollWidth - innerWidth);
      const p = Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight)));
      r.style.transform = `translate3d(${-p * travel}px, 0, 0)`;
      r.style.setProperty("--p", p.toFixed(4));
    };
    const tick = () => { if (!raf) raf = requestAnimationFrame(place); };
    const set = () => {
      on = wide.matches && !calm.matches;
      t.toggleAttribute("data-pinned", on);
      // the track is as tall as the row is long, so a screen of scrolling moves the row about a screen
      t.style.height = on ? `${innerHeight + Math.max(0, r.scrollWidth - innerWidth)}px` : "";
      if (!on) { r.style.transform = ""; r.style.removeProperty("--p"); }
      tick();
    };
    set();
    const ro = new ResizeObserver(set);
    ro.observe(r);
    addEventListener("scroll", tick, { passive: true });
    addEventListener("resize", set);
    wide.addEventListener("change", set); calm.addEventListener("change", set);
    return () => {
      ro.disconnect(); cancelAnimationFrame(raf);
      removeEventListener("scroll", tick); removeEventListener("resize", set);
      wide.removeEventListener("change", set); calm.removeEventListener("change", set);
    };
  }, []);

  return (
    <div ref={track} className="reel__track">
      <div className="reel__stage">
        <div ref={row} className="reel__row">
          <div className="reel__lead">
            <h2><T en="Three demos. All three are working sites." mn="Гурван демо. Гурвуулаа ажиллаж буй сайт." /></h2>
            <p><T en="Open them in your browser. There is nothing to install." mn="Хөтөч дээрээ нээгээд үзээрэй. Юу ч суулгах шаардлагагүй." /></p>
          </div>
          {items.filter(s => s.demo).map((s, i) => (
            <a key={s.id} className="reel__card" href={s.demo!.href} target="_blank" rel="noopener" style={{ "--i": i } as React.CSSProperties}>
              <span className="reel__pic"><img src={s.img} alt="" width={s.imgW} height={s.imgH} loading="lazy" /></span>
              <span className="reel__meta">
                <b><T en={s.tab[0]} mn={s.tab[1]} /></b>
                <span><T en={s.demo!.label[0]} mn={s.demo!.label[1]} /></span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
