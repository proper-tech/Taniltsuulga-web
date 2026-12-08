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
//  2e. Rolling labels: the header links and the buttons have their letters split into spans; on hover each letter
//      rolls up and the same letter rolls in from below, one after another (the move on crz.studio's buttons).
//      Mouse only, and only where the letters are plain text.
//  2g. Staggered lists: items of a list marked data-stagger arrive one after another as it enters.
//  2f. The header slides away while the page is scrolled down and comes back as soon as it is scrolled up.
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

    // 2e · rolling labels
    if (html.classList.contains("js-motion") && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const split = (root: HTMLElement) => {
        if ("roll" in root.dataset) return;
        root.dataset.roll = "";
        const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        const nodes: Text[] = [];
        while (walk.nextNode()) if ((walk.currentNode.textContent ?? "").trim()) nodes.push(walk.currentNode as Text);
        for (const n of nodes) {
          const box = document.createElement("span");
          box.className = "roll";
          [...(n.textContent ?? "")].forEach((ch, i) => {
            const c = document.createElement("span");
            c.className = "roll__c"; c.textContent = ch; c.style.setProperty("--i", String(i));
            box.append(c);
          });
          n.replaceWith(box);
        }
      };
      document.querySelectorAll<HTMLElement>(".masthead__links a, .btn").forEach(el => {
        if (!el.querySelector("svg, img")) split(el);
      });
    }

    // 2g · lists marked data-stagger: their items arrive one after another (70ms apart) as the list enters; a
    //      package card's ticks draw themselves in. The class stays on, and the animations fill backwards only,
    //      so the resting state is the plain list (globals.css, "staggered lists").
    if (html.classList.contains("js-motion")) {
      const io = new IntersectionObserver(entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          [...el.children].forEach((c, i) => (c as HTMLElement).style.setProperty("--i", String(i)));
          el.classList.add("is-on");
          io.unobserve(el);
        }
      }, { rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll("[data-stagger]").forEach(el => io.observe(el));
      cleanups.push(() => io.disconnect());
    }

    // 2f · the header steps aside on the way down
    if (html.classList.contains("js-motion")) {
      const head = document.querySelector<HTMLElement>(".masthead");
      if (head) {
        let last = scrollY, raf = 0;
        const check = () => {
          raf = 0;
          const y = scrollY, d = y - last;
          if (Math.abs(d) < 6) return;
          // keep it while the phone menu is open or focus is inside it
          const busy = head.contains(document.activeElement) || !!document.querySelector(".mnav[open], .mnav.is-open");
          head.classList.toggle("is-away", d > 0 && y > 320 && !busy);
          last = y;
        };
        const on = () => { if (!raf) raf = requestAnimationFrame(check); };
        addEventListener("scroll", on, { passive: true });
        cleanups.push(() => { removeEventListener("scroll", on); cancelAnimationFrame(raf); head.classList.remove("is-away"); });
      }
    }

    // 3b · the graphite chapter's light follows the mouse, a moment behind
    if (html.classList.contains("js-motion") && matchMedia("(hover: hover) and (pointer: fine)").matches) {
      for (const sec of document.querySelectorAll<HTMLElement>(".chapter")) {
        const sky = sec.querySelector<HTMLElement>(".chapter__sky"), glow = sec.querySelector<HTMLElement>(".chapter__glow");
        if (!sky || !glow) continue;
        let tx = 0, ty = 0, x = 0, y = 0, raf = 0, mx = -1, my = -1;
        const aim = () => { if (mx < 0) return; const r = sky.getBoundingClientRect(); tx = mx - r.left; ty = my - r.top; };
        const tick = () => {
          x += (tx - x) * 0.12; y += (ty - y) * 0.12;
          glow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(tick) : 0;
        };
        const move = (e: PointerEvent) => {
          if (e.pointerType !== "mouse") return;
          const first = mx < 0;
          mx = e.clientX; my = e.clientY; aim();
          if (first) { x = tx; y = ty; }
          sec.classList.add("is-lit");
          if (!raf) raf = requestAnimationFrame(tick);
        };
        const leave = () => { sec.classList.remove("is-lit"); mx = my = -1; };
        const scrolled = () => { aim(); if (!raf && mx >= 0) raf = requestAnimationFrame(tick); };
        sec.addEventListener("pointermove", move, { passive: true });
        sec.addEventListener("pointerleave", leave);
        addEventListener("scroll", scrolled, { passive: true });
        cleanups.push(() => { sec.removeEventListener("pointermove", move); sec.removeEventListener("pointerleave", leave); removeEventListener("scroll", scrolled); cancelAnimationFrame(raf); });
      }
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
