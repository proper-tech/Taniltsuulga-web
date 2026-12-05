"use client";
// Before/after slider: the same room in two finishes, both real Cycles renders from the interior demo
// (public/demos/interior/ren/). A native range input lies over the pictures, so drag, click, touch and the arrow
// keys all work and screen readers announce the position; the top picture is clipped to the slider's value.
// Since 2026-12-06 it is the hero's picture (owner request), inside the window frame in page.tsx: `hero` makes it
// 16:9, loads the renders eagerly (they are the first screen) and drops its own border (the frame has one).
import { useState } from "react";
import { T } from "./lang";

const A = { key: "wal_smk_day", label: ["Walnut wall · smoked oak floor", "Хушга хана · Утсан царс шал"] };
const B = { key: "oak_oakf_day", label: ["Light oak wall · natural oak floor", "Цайвар царс хана · Байгалийн царс шал"] };
const srcSet = (k: string) => `/demos/interior/ren/${k}-m.webp 960w, /demos/interior/ren/${k}.webp 1920w`;

export default function Compare({ hero = false }: { hero?: boolean }) {
  const [pos, setPos] = useState(50);
  const img = (k: string, top: boolean) => (
    <img className={`cmp__img${top ? " cmp__img--top" : ""}`} src={`/demos/interior/ren/${k}.webp`} srcSet={srcSet(k)}
      sizes={hero ? "(max-width: 75rem) 100vw, 1200px" : "(max-width: 60rem) 100vw, 600px"} alt=""
      loading={hero ? "eager" : "lazy"} fetchPriority={hero ? "high" : "auto"} />
  );
  return (
    <figure className={`cmp${hero ? " cmp--hero" : ""}`} style={{ "--pos": `${pos}%` } as React.CSSProperties}>
      {img(B.key, false)}
      {img(A.key, true)}
      <span className="cmp__tag cmp__tag--a"><T en={A.label[0]} mn={A.label[1]} /></span>
      <span className="cmp__tag cmp__tag--b"><T en={B.label[0]} mn={B.label[1]} /></span>
      <span className="cmp__handle" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
      </span>
      <input className="cmp__range" type="range" min={0} max={100} value={pos} onChange={e => setPos(+e.target.value)}
        aria-label="Compare finishes / Материал харьцуулах" />
    </figure>
  );
}
