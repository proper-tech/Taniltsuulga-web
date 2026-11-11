"use client";
// The site's motion layer (2026-11-11), modelled on how omnyalab.com moves; our own code and markup:
//   - smooth, inertial scrolling (Lenis);
//   - a crosshair cursor that trails the pointer, grows over links and becomes an "Open" disc over the demo pictures;
//   - a thin scroll rail on the right edge with a dot for the position (replaces the browser scrollbar; draggable);
//   - the header slides away while scrolling down and comes back on the way up;
//   - headings rise word by word out of a mask, pictures wipe up inside their crop marks, text fades up.
// Everything is skipped for visitors who ask for reduced motion: the pre-paint script in layout.tsx only adds
// html.js-motion when motion is fine, and every hidden-until-revealed style in globals.css hangs off that class.
// The cursor and the rail are desktop only (a fine pointer that can hover); phones keep native scrolling.
// Mount it LAST in a page (page.tsx, Legal.tsx), not in the layout: in the layout its effect ran before the
// page had hydrated, and rewriting headings that early caused a hydration mismatch.
import { useEffect, useRef } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { T } from "./lang";

// What the reveals hook onto. Headings get split into words; the rest gets a class that globals.css animates.
const SPLIT = ".hero h1, main h2";
const WIPE = ".demo__shot";
const RISE = ".head .lead, .demo__txt, .specimen, .lines > div, .contact .actions";

export default function Motion() {
  const cursor = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);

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

    // ---- reveals
    // Headings: wrap every word in a mask so it can rise into place (the stagger restarts in each language span)
    document.querySelectorAll<HTMLElement>(SPLIT).forEach(h => {
      if (h.classList.contains("is-split")) return; // already split (dev mode runs effects twice)
      (h.querySelectorAll("[lang]").length ? h.querySelectorAll<HTMLElement>("[lang]") : [h]).forEach(box => {
        let i = 0;
        const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
        const texts: Text[] = [];
        while (walk.nextNode()) texts.push(walk.currentNode as Text);
        texts.forEach(t => {
          const frag = document.createDocumentFragment();
          t.data.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(part); return; }
            const w = document.createElement("span"); w.className = "w";
            const inner = document.createElement("span"); inner.className = "w__in"; inner.textContent = part;
            inner.style.setProperty("--i", String(i++));
            w.append(inner); frag.append(w);
          });
          t.replaceWith(frag);
        });
      });
      h.classList.add("is-split");
    });
    // Pictures and text: only what's still below the fold waits for its turn (no flicker on a mid-page reload)
    const below = (el: Element) => el.getBoundingClientRect().top > innerHeight * 0.92;
    document.querySelectorAll(WIPE).forEach(el => { if (below(el)) el.classList.add("rv-wipe"); });
    document.querySelectorAll<HTMLElement>(RISE).forEach(el => {
      if (!below(el)) return;
      el.classList.add("rv-rise");
      el.style.setProperty("--i", String([...el.parentElement!.children].indexOf(el) % 4)); // siblings stagger
    });
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      io.unobserve(e.target);
    }), { rootMargin: "0px 0px -12% 0px" });
    const start = () => {
      lenis.start();
      document.querySelectorAll(`${SPLIT}, .rv-wipe, .rv-rise`).forEach(el => io.observe(el));
    };
    // While the opening logo animation plays (Intro.tsx), hold the page still and keep the headline back,
    // so its words rise only once the intro has cleared
    if (html.classList.contains("intro-on")) {
      lenis.stop();
      addEventListener("pt-intro-done", start, { once: true });
      off.push(() => removeEventListener("pt-intro-done", start));
    } else start();
    off.push(() => io.disconnect());

    // ---- desktop only from here: crosshair cursor and scroll rail
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return () => off.forEach(f => f());
    html.classList.add("has-xhair", "has-rail");
    off.push(() => html.classList.remove("has-xhair", "has-rail"));

    // Cursor: the crosshair trails the pointer a little (lerp), so it feels drawn rather than glued on
    // Position goes in the `translate` property, so CSS can still scale the parts around their own centre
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

    // Rail: the dot's height on the line = how far down the page you are. Click or drag the line to scroll.
    const r = rail.current!, dot = r.firstElementChild as HTMLElement;
    const place = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      dot.style.translate = `0 ${(max > 0 ? scrollY / max : 0) * (r.clientHeight - dot.offsetHeight)}px`;
    };
    place();
    on("scroll", place, { passive: true });
    on("resize", place);
    const seek = (e: PointerEvent, immediate: boolean) => {
      const b = r.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (e.clientY - b.top) / b.height));
      lenis.scrollTo(p * lenis.limit, { immediate });
    };
    const down = (e: PointerEvent) => {
      r.setPointerCapture(e.pointerId); r.classList.add("is-drag"); seek(e, false);
      const move = (m: PointerEvent) => seek(m, true);
      const up = () => { r.classList.remove("is-drag"); r.removeEventListener("pointermove", move); };
      r.addEventListener("pointermove", move);
      r.addEventListener("pointerup", up, { once: true });
    };
    r.addEventListener("pointerdown", down); off.push(() => r.removeEventListener("pointerdown", down));

    return () => off.forEach(f => f());
  }, []);

  return (
    <>
      {/* Decorative only: both are aria-hidden and ignore the pointer; keyboard scrolling is untouched.
          The mark and the disc are separate fixed elements: mix-blend-mode only blends with the page when it is
          on the fixed element itself, and only the mark should invert what's under it. */}
      <div ref={cursor} className="xhair is-out" aria-hidden="true">
        <span className="xhair__mark" />
        <span className="xhair__disc"><span><T en="Open" mn="Нээх" /></span></span>
      </div>
      <div ref={rail} className="rail" aria-hidden="true"><span className="rail__dot" /></div>
    </>
  );
}
