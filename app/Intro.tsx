"use client";
// The homepage intro (2026-12-15, owner: "plays when the user enters the site and every time someone clicks the
// logo or the language switch"; style chosen: name only, quick). A black panel over the whole page: "Тусгал XP"
// with a faint reflection under it (the name means reflection) rises in, holds a moment, and the panel lifts away.
// About 1.8 seconds in all (was about one; owner, 2026-12-15: a little longer).
//   on entering   it is in the server HTML already playing (class "is-play"), so it covers the page from the very
//                 first frame and needs no JavaScript: the CSS animation runs and ends with the panel gone.
//   replays       a click on the logo (header or footer; it also goes back to the top) or on EN / MN restarts it. It starts fully black, so a
//                 language switch happens behind it and the name comes up in the new language. LangToggle
//                 announces a switch with the "tusgal:intro" event; only this page listens, so the legal pages
//                 switch language without an intro.
//   skipping      any click or key while it shows sends it away at once.
// Under reduced motion there is no intro at all (globals.css, "intro").
import { useEffect, useRef } from "react";
import { T } from "./lang";

export default function Intro() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Arriving here (from the logo on another page, or a reload) starts at the top of the landing page, under the
    // intro. Next keeps the old page's scroll position on a link between pages that share the layout. A link to a
    // section (/#contact) is left to go to its section.
    if (!location.hash) scrollTo({ top: 0, behavior: "instant" });
    const play = () => {
      el.classList.remove("is-play", "is-skip");
      void el.offsetWidth; // let the browser see it without the class, so the animation starts over
      el.classList.add("is-play");
    };
    const skip = () => { if (el.classList.contains("is-play")) el.classList.add("is-skip"); };
    // A logo click on this page: back to the top of the landing page, under the replaying intro. Listened for in
    // the capture phase, so it runs before the logo's own Link handler and can stop it (a Link to the page you are
    // on would do nothing useful). Ctrl/Cmd/Shift clicks are left alone, so "open in new tab" still works.
    const click = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (!(e.target as HTMLElement).closest?.("a.logo")) return;
      e.preventDefault();
      play();
      scrollTo({ top: 0, behavior: "instant" }); // instant: it happens behind the black panel
      if (location.hash) history.replaceState(null, "", "/"); // a leftover #section would pull the page back down on reload
    };
    // once the panel has lifted, it is not playing any more: a later key press must not run the skip again
    const done = (e: AnimationEvent) => { if (e.target === el && e.animationName === "intro-lift") el.classList.remove("is-play", "is-skip"); };
    el.addEventListener("animationend", done);
    el.addEventListener("click", skip);
    addEventListener("keydown", skip);
    addEventListener("tusgal:intro", play);
    document.addEventListener("click", click, true);
    return () => {
      el.removeEventListener("animationend", done);
      el.removeEventListener("click", skip);
      removeEventListener("keydown", skip);
      removeEventListener("tusgal:intro", play);
      document.removeEventListener("click", click, true);
    };
  }, []);

  return (
    <div ref={ref} className="intro is-play" aria-hidden="true">
      <div className="intro__name">
        <p><T en="Tusgal XP" mn="Тусгал XP" /></p>
        <p className="intro__mirror"><T en="Tusgal XP" mn="Тусгал XP" /></p>
      </div>
    </div>
  );
}
