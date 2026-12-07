"use client";
// The page's small behaviours that are not tied to one component. Mount it LAST in a page so its effect runs
// after hydration. Three things:
//  1. Where am I: the header link of the section crossing the middle of the screen gets aria-current (always on,
//     it is information, not motion).
//  2. Scroll reveals: elements marked data-reveal fade up as they enter; ones entering together follow each other
//     130ms apart. The hidden state only exists under html.js-motion, which the pre-paint script in layout.tsx adds
//     unless the visitor asked for reduced motion, so content is visible by default. Once an element has arrived
//     its data-reveal is removed, so the reveal's transition and transform never fight its own hover styles.
//  2b. Lines: headings marked data-lines (their words come from lang.tsx's TL) rise line by line as they enter.
//      Which line a word is on is measured here, when the heading arrives, so it is right at any width.
//  2c. Smooth scrolling: on mouse devices the wheel is smoothed (Lenis, loaded on its own so it never delays the
//      page), which is what lets the pinned chapters glide. Touch screens keep their own native scrolling.
//  2d. Pull: a primary button leans a few pixels toward the mouse while it is near (--bx/--by). Mouse only.
//  3. Card sheen: a package card knows where the mouse is over it (--mx/--my, used by .plan::before) and leans a
//     few degrees toward it (--rx/--ry). Mouse only.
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
          }, 1100 + delay));
        }
      }, { rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));
      cleanups.push(() => { io.disconnect(); timers.forEach(clearTimeout); });
    }

    // 2b · headings rise line by line
    if (html.classList.contains("js-motion")) {
      const io = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          let line = -1, top = -1;
          for (const w of el.querySelectorAll<HTMLElement>(".w")) {
            if (!w.offsetParent) continue; // the other language
            if (w.offsetTop !== top) { top = w.offsetTop; line++; }
            w.style.setProperty("--l", String(line));
          }
          el.classList.add("is-in");
          io.unobserve(el);
        }
      }, { rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll("[data-lines]").forEach(el => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    // 2c · smooth wheel scrolling on mouse devices
    if (html.classList.contains("js-motion") && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      let lenis: { destroy(): void } | undefined, gone = false;
      import("lenis").then(({ default: Lenis }) => {
        if (!gone) lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.11 });
      }).catch(() => {}); // the page scrolls natively without it
      cleanups.push(() => { gone = true; lenis?.destroy(); });
    }

    // 2d · primary buttons lean toward the mouse
    if (html.classList.contains("js-motion") && matchMedia("(hover: hover)").matches) {
      let held: HTMLElement | null = null;
      const pull = (e: PointerEvent) => {
        const b = (e.target as HTMLElement).closest?.<HTMLElement>(".btn--primary");
        if (held && held !== b) { held.style.removeProperty("--bx"); held.style.removeProperty("--by"); }
        held = b ?? null;
        if (!b) return;
        const r = b.getBoundingClientRect();
        b.style.setProperty("--bx", `${((e.clientX - r.left) / r.width - 0.5) * 10}px`);
        b.style.setProperty("--by", `${((e.clientY - r.top) / r.height - 0.5) * 8}px`);
      };
      document.addEventListener("pointermove", pull, { passive: true });
      cleanups.push(() => document.removeEventListener("pointermove", pull));
    }

    // 3 · card sheen follows the mouse
    if (matchMedia("(hover: hover)").matches) {
      const move = (e: PointerEvent) => {
        const card = (e.target as HTMLElement).closest?.<HTMLElement>(".plan");
        if (!card) return;
        const r = card.getBoundingClientRect();
        card.style.setProperty("--mx", `${e.clientX - r.left}px`);
        card.style.setProperty("--my", `${e.clientY - r.top}px`);
        // ...and the card leans a few degrees toward it (globals.css uses --rx/--ry while it is hovered)
        card.style.setProperty("--ry", `${(((e.clientX - r.left) / r.width) - 0.5) * 7}deg`);
        card.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 6}deg`);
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
