"use client";
// The motion layer, cut down for the 2026-12-05 redesign: one restrained fade-up as blocks scroll into view.
// (The hero's before/after slider (Compare.tsx) is the page's one hands-on moment; nothing here competes with it.)
// Elements opt in with data-reveal. The hidden state only exists under html.js-motion, which the pre-paint
// script in layout.tsx adds unless the visitor asked for reduced motion, so content is visible by default.
// Mount it LAST in a page so its effect runs after hydration.
import { useEffect } from "react";

export default function Motion() {
  useEffect(() => {
    const html = document.documentElement;
    if (!html.classList.contains("js-motion")) return; // reduced motion, or the failsafe already gave up
    html.classList.add("motion-ok");                   // tells the failsafe in layout.tsx we're running

    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll("[data-reveal]").forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  return null;
}
