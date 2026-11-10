"use client";
// Plays a pre-rendered frame sequence (public/seq/<name>/0001.jpg …) on a <canvas>. Same technique as the
// demos in blender-demo: plain JPG frames, loaded coarse-to-fine, no library.
//   mode="hero": the building turns slowly on its own and turns further as the page scrolls.
//   mode="card": plays while the surrounding .card is hovered (or, on touch screens, while it is in view).
// The canvas sits on top of a normal <img> poster, so the page looks right before any frame has loaded.
import { useEffect, useRef } from "react";

export default function Frames({ base, count, mode, fps = 12, hold = 0 }: {
  base: string;   // e.g. "/seq/orbit"
  count: number;  // number of frames in the folder
  mode: "hero" | "card";
  fps?: number;   // card playback speed
  hold?: number;  // card: seconds to rest on the last frame before looping (0 = seamless loop)
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // ponytail: phones and data-saver load every 2nd frame (half the download). Serve smaller frames
    // or a video if the hero ever needs to be lighter than that.
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const step = innerWidth < 820 || conn?.saveData ? 2 : 1;
    const n = Math.ceil(count / step);
    const imgs: (HTMLImageElement | undefined)[] = new Array(n);
    let loading = false, playing = false, raf = 0, pos = 0, last = 0;

    // Nearest frame that has finished loading (so playback never waits on the network)
    const near = (i: number) => {
      for (let d = 0; d < n; d++) {
        const a = imgs[(i + d) % n], b = imgs[(i - d + n) % n];
        if (a) return a;
        if (b) return b;
      }
    };
    // Draw one frame scaled to cover the canvas (like object-fit: cover)
    const paint = (im: HTMLImageElement | undefined, alpha = 1) => {
      if (!im) return;
      const s = Math.max(cv.width / im.width, cv.height / im.height);
      const w = im.width * s, h = im.height * s;
      ctx.globalAlpha = alpha;
      ctx.drawImage(im, (cv.width - w) / 2, (cv.height - h) / 2, w, h);
    };
    const draw = () => {
      if (mode === "hero") {
        // Scroll adds to the turn: one screen of scrolling is a third of a full rotation
        const p = (((pos + (scrollY / innerHeight) * (n / 3)) % n) + n) % n;
        const i = Math.floor(p);
        paint(near(i));
        paint(near((i + 1) % n), p - i); // cross-fade to the next frame, so slow turning isn't steppy
      } else {
        const p = pos % (n + hold * fps); // past the last frame = holding on it
        paint(near(Math.min(n - 1, Math.floor(p))));
      }
      // fade the canvas in over the poster once there is something to show (cards: only while playing)
      if ((playing || mode === "hero") && imgs.some(Boolean)) cv.classList.add("on");
    };
    const load = () => {
      if (loading) return;
      loading = true;
      // Coarse to fine: every 16th frame first, then 8th, 4th… so motion works after a few downloads
      const seen = new Set<number>();
      for (let s = 16; s >= 1; s >>= 1) for (let i = 0; i < n; i += s) {
        if (seen.has(i)) continue;
        seen.add(i);
        const im = new Image();
        im.onload = () => { imgs[i] = im; if (!playing) draw(); };
        im.src = `${base}/${String(i * step + 1).padStart(4, "0")}.jpg`;
      }
    };
    const tick = (t: number) => {
      const dt = Math.min(0.1, (t - last) / 1000); // clamp: a background tab must not jump ahead
      last = t;
      // hero: 2 frames a second (a full turn takes about 36 s); reduced motion: scroll only
      pos += dt * (mode === "hero" ? (still ? 0 : 2 / step) : fps / step);
      draw();
      raf = requestAnimationFrame(tick);
    };
    const play = () => { if (playing) return; load(); playing = true; last = performance.now(); raf = requestAnimationFrame(tick); };
    const stop = () => { playing = false; cancelAnimationFrame(raf); };

    // Canvas pixels follow its CSS box, but never exceed 1280 px wide: the frames are only 960-1280 px,
    // so a bigger canvas would cost CPU on every repaint and look no sharper
    const ro = new ResizeObserver(() => {
      const r = Math.min(devicePixelRatio, 1280 / cv.clientWidth);
      cv.width = cv.clientWidth * r; cv.height = cv.clientHeight * r;
      draw();
    });
    ro.observe(cv);

    // Run only while visible. Cards on hover-capable devices wait for the pointer instead.
    const card = mode === "card" ? cv.closest<HTMLElement>(".card") : null;
    const hover = card && matchMedia("(hover: hover)").matches;
    const io = new IntersectionObserver(([e]) => {
      if (hover) { if (!e.isIntersecting) stop(); return; }
      if (e.isIntersecting && !(still && mode === "card")) play(); else stop();
    }, { threshold: mode === "hero" ? 0 : 0.6 });
    io.observe(cv);
    const enter = () => { if (!still) play(); };
    const leave = () => { stop(); cv.classList.remove("on"); }; // back to the poster image
    if (hover) { card.addEventListener("pointerenter", enter); card.addEventListener("pointerleave", leave); }
    if (mode === "hero") load();

    return () => {
      stop(); ro.disconnect(); io.disconnect();
      card?.removeEventListener("pointerenter", enter); card?.removeEventListener("pointerleave", leave);
    };
  }, [base, count, mode, fps, hold]);

  return <canvas ref={ref} aria-hidden="true" />;
}
