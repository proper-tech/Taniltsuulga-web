"use client";
// The site's motion layer. Redesigned 2026-11-14 around ProperTech's own world (drawings, surveys, buildings
// going up) so nothing is modelled on another studio's site any more:
//   - smooth, inertial scrolling (Lenis, MIT licence);
//   - a VIEWFINDER cursor: four corner brackets round the pointer that close in on links and open wide over the
//     demo pictures, where a teal label tag ("Нээх / Open") appears under them;
//   - a FLOOR GAUGE on the left edge: a column of floor slabs that fills from the ground up as you read down the
//     page, with the floor number under it (an indicator only; the browser's own scrollbar stays);
//   - the header slides away while scrolling down and comes back on the way up;
//   - headings are PLOTTED: revealed left to right while a teal pen line draws under them, then fades;
//   - demo pictures DEVELOP: they start as faded blueprint-cyan prints and come up to full colour while their
//     teal backing block slides out; text fades up.
// Everything is skipped for visitors who ask for reduced motion: the pre-paint script in layout.tsx only adds
// html.js-motion when motion is fine, and every hidden-until-revealed style in globals.css hangs off that class.
// The cursor and the gauge are desktop only (a fine pointer that can hover).
// Mount it LAST in a page (page.tsx, Legal.tsx), not in the layout, so its effect runs after hydration.
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { T } from "./lang";

// What the reveals hook onto
const HEADS = ".hero h1, main h2";
const PRINTS = ".demo__shot";
const RISE = ".head .lead, .demo__txt, .specimen, .lines > div, .contact .actions";
const FLOORS = 24; // slabs in the floor gauge

export default function Motion() {
  const cursor = useRef<HTMLDivElement>(null);
  const gauge = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("js-motion")) return; // reduced motion (or the failsafe already gave up)
    html.classList.add("motion-ok");                   // tells the failsafe in layout.tsx that we're running
    const off: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(t: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => {
      addEventListener(t, f, o); off.push(() => removeEventListener(t, f));
    };

    // ---- smooth scroll. anchors: in-page links (#work …) glide instead of jumping
    const lenis = new Lenis({ autoRaf: true, anchors: true });
    off.push(() => lenis.destroy());

    // ---- header: hidden while scrolling down, back on any scroll up; data-scrolled gives it a background
    let lastY = scrollY;
    const header = () => {
      const y = scrollY;
      html.toggleAttribute("data-scrolled", y > 40);
      if (Math.abs(y - lastY) > 4) html.toggleAttribute("data-hdr-hide", y > lastY && y > 160);
      lastY = y;
    };
    header();
    on("scroll", header, { passive: true });

    // ---- reveals. Headings are plotted by CSS once they get .is-in. Pictures and text: only what is still below
    // the fold waits for its turn (no flicker on a mid-page reload).
    const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.92;
    document.querySelectorAll(PRINTS).forEach(el => { if (below(el)) el.classList.add("rv-dev"); });
    document.querySelectorAll<HTMLElement>(RISE).forEach(el => {
      if (!below(el)) return;
      el.classList.add("rv-rise");
      el.style.setProperty("--i", String([...el.parentElement!.children].indexOf(el) % 4)); // siblings stagger
    });
    // A plotted heading is clipped to nothing until it reveals, and the browser's visibility check honours that
    // clip, so it would never count as "in view". For headings, watch the parent and reveal the heading.
    const target = new Map<Element, Element>();
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      (target.get(e.target) ?? e.target).classList.add("is-in");
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -12% 0px" });
    const start = () => {
      lenis.start();
      document.querySelectorAll(`${HEADS}, .rv-dev, .rv-rise`).forEach(el => {
        const watch = el.matches(HEADS) ? el.parentElement! : el;
        target.set(watch, el);
        io.observe(watch);
      });
    };
    // While the opening logo animation plays (Intro.tsx), hold the page still and keep the headline back
    if (html.classList.contains("intro-on")) {
      lenis.stop();
      addEventListener("pt-intro-done", start, { once: true });
      off.push(() => removeEventListener("pt-intro-done", start));
    } else start();
    off.push(() => io.disconnect());

    // ---- desktop only from here: viewfinder cursor and floor gauge
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return () => off.forEach(f => f());
    html.classList.add("has-vf", "has-gauge");
    off.push(() => html.classList.remove("has-vf", "has-gauge"));

    // Cursor: trails the pointer a little (lerp), so it feels drawn rather than glued on. Each part is its own
    // fixed element positioned with `translate` (so mix-blend-mode blends with the page); CSS opens and closes
    // the brackets with `transform`, which composes with it.
    const c = cursor.current!, parts = [...c.children] as HTMLElement[];
    let mx = -100, my = -100, cx = -100, cy = -100, raf = 0;
    const follow = () => {
      cx += (mx - cx) * 0.3; cy += (my - cy) * 0.3;
      parts.forEach(p => { p.style.translate = `${cx}px ${cy}px`; });
      raf = Math.hypot(mx - cx, my - cy) > 0.2 ? requestAnimationFrame(follow) : 0; // rest when caught up
    };
    on("pointermove", e => {
      if (e.pointerType !== "mouse") return;
      if (cx < -50) { cx = e.clientX; cy = e.clientY; } // first move: appear where the pointer is
      mx = e.clientX; my = e.clientY;
      c.classList.remove("is-out");
      if (!raf) raf = requestAnimationFrame(follow);
    }, { passive: true });
    on("pointerover", e => {
      const t = e.target as Element;
      const view = !!t.closest(".demo__shot");
      c.classList.toggle("is-view", view);
      c.classList.toggle("is-link", !view && !!t.closest("a, button, summary, label, [role='button']"));
    });
    const out = (e: MouseEvent) => { if (!e.relatedTarget) c.classList.add("is-out"); };
    document.addEventListener("mouseout", out); off.push(() => document.removeEventListener("mouseout", out));
    off.push(() => cancelAnimationFrame(raf));

    // Floor gauge: how far down the page you are, in whole floors, filled from the ground up
    const g = gauge.current!;
    const fill = g.querySelector<HTMLElement>(".gauge__fill")!, num = g.querySelector<HTMLElement>(".gauge__n")!;
    let shown = -1;
    const place = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const f = Math.round((max > 0 ? Math.min(1, scrollY / max) : 0) * FLOORS);
      if (f === shown) return;
      shown = f;
      fill.style.clipPath = `inset(${((FLOORS - f) / FLOORS) * 100}% 0 0 0)`;
      num.textContent = String(f).padStart(2, "0");
    };
    place();
    on("scroll", place, { passive: true });
    on("resize", place);

    return () => off.forEach(f => f());
  }, []);

  return (
    <>
      {/* Decorative only: aria-hidden, ignore the pointer, keyboard and scrolling untouched */}
      <div ref={cursor} className="vf is-out" aria-hidden="true">
        <span className="vf__c vf__c--tl" /><span className="vf__c vf__c--tr" />
        <span className="vf__c vf__c--bl" /><span className="vf__c vf__c--br" />
        <span className="vf__dot" />
        <span className="vf__tag"><T en="Open" mn="Нээх" /></span>
      </div>
      <div ref={gauge} className="gauge" aria-hidden="true">
        <span className="gauge__col"><span className="gauge__fill" /></span>
        <span className="gauge__n">00</span>
      </div>
    </>
  );
}
