"use client";
// Scroll-scrubbed hero. A pre-rendered frame sequence (public/seq/<name>/0001.jpg …, made by
// blender-demo/frames_from_clip.py) is drawn on a <canvas>. The hero section is taller than the screen and its
// inner frame is sticky (globals.css), so while it is pinned the scroll position picks the frame:
// scrolling down plays the clip forward, scrolling up plays it back.
// Footage (public/seq/skyline): Pexels 10191124 by Joerg Schlagheck, first 18 s: a drone pulls back from a tower's
// glass facade to the downtown skyline at dusk (Edmonton). Pexels licence: free commercial use, editing allowed.
// Frame 1 is also a plain <img> under the canvas. It shows before any script runs, and it is all that shows
// for visitors who ask for reduced motion (CSS drops the extra scroll length for them too).
import { useEffect, useRef } from "react";

export default function HeroScrub({ base, count }: {
  base: string;   // e.g. "/seq/skyline"
  count: number;  // number of frames in the folder
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return; // the still frame stays
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const hero = cv.closest("section")!;
    // ponytail: phones and data-saver load every 2nd frame (~7 MB instead of ~14 MB). Export a smaller
    // frame set if the hero ever needs to be lighter than that.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const step = innerWidth < 820 || conn?.saveData ? 2 : 1;
    const n = Math.ceil(count / step);
    const imgs: (HTMLImageElement | undefined)[] = new Array(n);
    let raf = 0;

    // Nearest frame that has finished loading, so scrubbing never waits on the network
    const near = (i: number) => {
      for (let d = 0; d < n; d++) { const im = imgs[i + d] ?? imgs[i - d]; if (im) return im; }
    };
    // Draw one frame scaled to cover the canvas (like object-fit: cover)
    const paint = (im: HTMLImageElement | undefined) => {
      if (!im) return;
      const s = Math.max(cv.width / im.width, cv.height / im.height);
      const w = im.width * s, h = im.height * s;
      ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    };
    const draw = () => {
      raf = 0;
      const r = hero.getBoundingClientRect();
      if (r.bottom <= 0) return; // scrolled past the hero: nothing to repaint
      // 0 while the hero's top is at the top of the screen, 1 when its pinned frame starts to scroll away
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      // Nearest frame, no cross-fade: the frames are 6-8 video frames apart, and blending two of them
      // ghosted the facades. Lenis (Motion.tsx) smooths the scroll, so the frames still step evenly.
      paint(near(Math.round(p * (n - 1))));
    };
    const queue = () => { if (!raf) raf = requestAnimationFrame(draw); };

    // Coarse to fine: every 16th frame first, then every 8th, 4th… so scrubbing works after a few downloads
    const seen = new Set<number>();
    for (let s = 16; s >= 1; s >>= 1) for (let i = 0; i < n; i += s) {
      if (seen.has(i)) continue;
      seen.add(i);
      const im = new Image();
      im.onload = () => { imgs[i] = im; queue(); };
      im.src = `${base}/${String(i * step + 1).padStart(4, "0")}.jpg`;
    }

    // Canvas pixels follow its box, but never more than the 1280x720 frames can fill: a bigger canvas
    // costs CPU on every scroll and looks no sharper
    const ro = new ResizeObserver(() => {
      const k = Math.min(devicePixelRatio, 1280 / cv.clientWidth, 720 / cv.clientHeight);
      cv.width = Math.round(cv.clientWidth * k); cv.height = Math.round(cv.clientHeight * k);
      draw();
    });
    ro.observe(cv);
    addEventListener("scroll", queue, { passive: true });

    return () => { ro.disconnect(); removeEventListener("scroll", queue); cancelAnimationFrame(raf); };
  }, [base, count]);

  return (
    <>
      <img className="hero__still" src={`${base}/0001.jpg`} alt="" fetchPriority="high" />
      <canvas ref={ref} className="hero__frames" aria-hidden="true" />
    </>
  );
}
