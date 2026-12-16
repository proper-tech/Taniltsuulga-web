"use client";
// EN / MN switch. Flips <html lang> (CSS does the actual show/hide, see lang.tsx) and remembers the
// choice in localStorage under "pt-lang", which the inline script in layout.tsx reads on the next visit.
// It now lives only in the footer. The pressed state is synced from <html lang> via the DOM rather than React
// state, so a second copy anywhere on the page would stay in sync with no extra code.
import { useEffect } from "react";

const LANGS = ["en", "mn"] as const;

function sync() {
  const cur = document.documentElement.lang;
  document.querySelectorAll<HTMLButtonElement>(".lang button")
    .forEach(b => b.setAttribute("aria-pressed", String(b.dataset.l === cur)));
}

function pick(l: string) {
  // the homepage's intro (Intro.tsx) replays on a switch: it goes black first, so the swap happens behind it.
  // Dispatched before the change, in the same task, so no frame shows the page mid-switch. Other pages ignore it.
  dispatchEvent(new Event("tusgal:intro"));
  document.documentElement.lang = l;
  try { localStorage.setItem("pt-lang", l); } catch {} // private mode / blocked storage: still switches
  sync();
}

export default function LangToggle() {
  useEffect(sync, []); // pick up whatever the pre-paint script applied

  return (
    <div className="lang" role="group" aria-label="Language / Хэл">
      {LANGS.map(l => (
        <button key={l} type="button" data-l={l} onClick={() => pick(l)}>{l.toUpperCase()}</button>
      ))}
    </div>
  );
}
