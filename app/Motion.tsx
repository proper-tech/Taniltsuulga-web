"use client";
// The page's small behaviours that are not tied to one component. Mount it LAST in a page so its effect runs
// after hydration. Three things:
//  1. Where am I: the header link of the section crossing the middle of the screen gets aria-current (always on,
//     it is information, not motion).
//  2. Scroll reveals: elements marked data-reveal fade up as they enter; ones entering together follow each other
//     130ms apart. The hidden state only exists under html.js-motion, which the pre-paint script in layout.tsx adds
//     unless the visitor asked for reduced motion, so content is visible by default. Once an element has arrived
//     its data-reveal is removed, so the reveal's transition and transform never fight its own hover styles.
//  3. Card sheen: a package card knows where the mouse is over it (--mx/--my, used by .plan::before). Mouse only.
//  4. Counting: opening a demo is reported to Vercel Web Analytics as a "demo_open" event (no cookies, no personal
//     data; see the privacy page). The survey reports its own "survey_sent" (Survey.tsx).
import { useEffect } from "react";
import { track } from "@vercel/analytics";

export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    const cleanups: (() => void)[] = [];

    // 1 · current section in the header
    const links = [...document.querySelectorAll<HTMLAnchorElement>(".masthead__links a, .mnav .sheet a")];
    const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
    if (links.length && sections.length) {
      const spy = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          for (const a of links) {
            if (a.hash === `#${e.target.id}`) a.setAttribute("aria-current", "location");
            else a.removeAttribute("aria-current");
          }
        }
      }, { rootMargin: "-45% 0px -54% 0px" });
      sections.forEach(s => spy.observe(s));
      // above the first section (the hero) nothing is current
      const top = () => { if (scrollY < 200) links.forEach(a => a.removeAttribute("aria-current")); };
      addEventListener("scroll", top, { passive: true });
      cleanups.push(() => { spy.disconnect(); removeEventListener("scroll", top); });
    }

    // 2 · scroll reveals
    if (html.classList.contains("js-motion")) { // absent under reduced motion, or if the failsafe already gave up
      html.classList.add("motion-ok");          // tells the failsafe in layout.tsx we're running
      const timers: number[] = [];
      const io = new IntersectionObserver(entries => {
        let i = 0;
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement, delay = i++ * 130;
          el.style.transitionDelay = `${delay}ms`;
          el.classList.add("is-in");
          io.unobserve(el);
          timers.push(window.setTimeout(() => {
            el.removeAttribute("data-reveal"); el.classList.remove("is-in"); el.style.transitionDelay = "";
          }, 1800 + delay));
        }
      }, { rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));
      cleanups.push(() => { io.disconnect(); timers.forEach(clearTimeout); });
    }

    // 3 · card sheen follows the mouse
    if (matchMedia("(hover: hover)").matches) {
      const move = (e: PointerEvent) => {
        const card = (e.target as HTMLElement).closest?.<HTMLElement>(".plan");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
      };
      document.addEventListener("pointermove", move, { passive: true });
      cleanups.push(() => document.removeEventListener("pointermove", move));
    }

    // 4 · demo opens
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href*="/demos/"]');
      const demo = a?.pathname.split("/")[2];
      if (demo) track("demo_open", { demo });
    };
    document.addEventListener("click", click);
    cleanups.push(() => document.removeEventListener("click", click));

    return () => cleanups.forEach(f => f());
  }, []);

  return null;
}
