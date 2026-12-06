"use client";
// Before/after slider: the same room in two finishes, both real Cycles renders from the interior demo
// (public/demos/interior/ren/). A native range input lies over the pictures, so drag, click, touch and the arrow
// keys all work and screen readers announce the position; the top picture is clipped to the slider's value.
// It is the picture of the showcase's "Interior materials" tab (Showcase.tsx); the hero frame it sat in on
// 2026-12-06 now holds the 3D model. 16:9 like the renders; they load lazily, the tab is not the first screen.
// The first time it is seen, the divider sways once to each side to show it moves; any touch cancels that, and
// it does not happen under reduced motion.
import { useEffect, useRef, useState } from "react";
import { T } from "./lang";

const A = { key: "wal_smk_day", label: ["Walnut wall · smoked oak floor", "Хушга хана · Утсан царс шал"] };
const B = { key: "oak_oakf_day", label: ["Light oak wall · natural oak floor", "Цайвар царс хана · Байгалийн царс шал"] };
const srcSet = (k: string) => `/demos/interior/ren/${k}-m.webp 960w, /demos/interior/ren/${k}.webp 1920w`;

export default function Compare() {
  const [pos, setPos] = useState(50);
  const fig = useRef<HTMLElement>(null);
  const used = useRef(false); // the visitor has moved it: never move it for them again

  useEffect(() => {
    const el = fig.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now() + 400, DUR = 2200;
      const tick = (now: number) => {
        if (used.current) return;
        const t = Math.min(1, Math.max(0, (now - t0) / DUR));
        setPos(50 + Math.sin(t * Math.PI * 2) * 24 * (1 - t * 0.3)); // right, back through the middle, left, home
        if (t < 1) raf = requestAnimationFrame(tick); else setPos(50);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  const img = (k: string, top: boolean) => (
    <img className={`cmp__img${top ? " cmp__img--top" : ""}`} src={`/demos/interior/ren/${k}.webp`} srcSet={srcSet(k)}
      sizes="(max-width: 60rem) 100vw, 700px" alt="" loading="lazy" />
  );
  return (
    <figure ref={fig} className="cmp" style={{ "--pos": `${pos}%` } as React.CSSProperties}>
      {img(B.key, false)}
      {img(A.key, true)}
      <span className="cmp__tag cmp__tag--a"><T en={A.label[0]} mn={A.label[1]} /></span>
      <span className="cmp__tag cmp__tag--b"><T en={B.label[0]} mn={B.label[1]} /></span>
      <span className="cmp__handle" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
      </span>
      <input className="cmp__range" type="range" min={0} max={100} value={Math.round(pos)}
        onPointerDown={() => { used.current = true; }} onKeyDown={() => { used.current = true; }}
        onChange={e => { used.current = true; setPos(+e.target.value); }}
        aria-label="Compare finishes / Материал харьцуулах" />
    </figure>
  );
}
