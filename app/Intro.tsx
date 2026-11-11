"use client";
// Opening sequence on the homepage (2026-11-11): the mark draws itself large in the middle of a felt screen,
// "ProperTech" slides in beside it, then the whole lockup flies up and shrinks onto the header logo while the
// felt fades away to reveal the page. About 3.5 s; a click, tap or key press skips it. Steps 1-2 are CSS
// keyframes in globals.css (they start at first paint); this component only does the flight and the clean-up.
//
// The overlay markup is server-rendered (page.tsx), so it covers the page from the very first paint. Whether it
// plays is decided before paint by the script in layout.tsx: homepage only, once per browser session
// (sessionStorage "pt-intro"), never with reduced motion. That script adds html.intro-on; this component runs the
// steps and removes it. Motion.tsx waits for the "pt-intro-done" event before starting scroll and reveals.
import { useEffect } from "react";

export default function Intro() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("intro-on")) return;
    const el = document.querySelector<HTMLElement>(".intro")!;
    const lock = el.querySelector<HTMLElement>(".intro__lockup")!;
    const word = el.querySelector<HTMLElement>(".intro__word > span")!;
    const target = document.querySelector<HTMLElement>(".masthead .logo")!;

    html.classList.add("intro-run");             // tells the failsafe in layout.tsx that the intro is running

    // Same type and mark size as the header logo, so at the end the lockup lands on it exactly
    const markW = getComputedStyle(target.querySelector("svg")!).width;
    lock.style.fontSize = getComputedStyle(target).fontSize;
    lock.querySelector("svg")!.style.width = markW;
    // Full lockup width once the word is in = the header logo's width. Start large, but on phones never wider
    // than ~86% of the screen.
    const full = parseFloat(markW) + word.scrollWidth;
    const big = Math.min(2.6, (innerWidth * 0.86) / full);
    lock.style.scale = String(big);

    const timers: number[] = [];
    const at = (ms: number, f: () => void) => timers.push(window.setTimeout(f, ms));
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      timers.forEach(clearTimeout);
      html.classList.remove("intro-on", "intro-run"); // overlay gone, header logo visible where the lockup landed
      try { sessionStorage.setItem("pt-intro", "1"); } catch { /* private mode: it just plays again */ }
      dispatchEvent(new Event("pt-intro-done"));
    };

    // Steps 1-2 (draw, word) are CSS animations that began at first paint. When they have finished (at once, if
    // the page was slow to load), pause a beat, then fly onto the header logo while the felt fades out.
    const fly = () => {
      if (finished) return;
      const a = lock.getBoundingClientRect(), b = target.getBoundingClientRect();
      lock.style.translate = `${b.left + b.width / 2 - (a.left + a.width / 2)}px ${b.top + b.height / 2 - (a.top + a.height / 2)}px`;
      lock.style.scale = String(b.width / lock.offsetWidth); // offsetWidth ignores the current scale
      el.classList.add("is-fly");
      at(1100, done);
    };
    Promise.all(el.getAnimations({ subtree: true }).map(a => a.finished)).then(() => at(350, fly), () => at(0, fly));
    at(6000, done); // never hold the page longer than this, whatever happens

    el.addEventListener("pointerdown", done);
    addEventListener("keydown", done);
    return () => {
      timers.forEach(clearTimeout);
      el.removeEventListener("pointerdown", done);
      removeEventListener("keydown", done);
    };
  }, []);

  return null;
}
