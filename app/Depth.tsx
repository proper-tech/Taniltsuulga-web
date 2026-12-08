"use client";
// A fly-through of the demos' pictures (2026-12-08, owner: "go through awwwards, pick what would be good on ours";
// the move is from osborne-systems.com, "Energy moves the world"). On scroll the section pins a screen-high stage;
// the renders hang in depth around one sentence and come toward the reader as the page scrolls, passing either
// side and fading as they go by. The mouse tilts the whole space a few degrees, so it feels like a place, not a
// slideshow. Every picture is a real render from a demo (the same set as the drum, Reel.tsx).
// Behind it all is deep space (2026-12-08, owner: "not plain black: as if travelling through space"): a faint
// still nebula in the site's blue (CSS gradients, free) and a field of stars on one 2D canvas that streams toward
// the reader. It drifts on its own, speeds up with the scroll and stretches into streaks when the scroll is fast;
// the mouse tilt moves its vanishing point with the pictures.
// Smoothness: one transform and opacity write per picture per frame, only while the stage is on screen, nothing
// in React state. Under reduced motion (no html.js-motion) the section is a still: the sentence with a few
// pictures standing round it (globals.css, "depth").
import { useEffect, useRef } from "react";
import { T } from "./lang";

const PICS = [
  "/demos/interior/ren/sage_oakf_eve-m.webp", "/demos/furniture/img/studio_bed.webp", "/img/complex-aerial-m.webp",
  "/demos/interior/ren/wal_smk_day-m.webp", "/demos/furniture/img/hero-m.webp", "/demos/interior/ren/coal_stn_eve-m.webp",
  "/demos/furniture/img/studio_wardrobe.webp", "/demos/interior/ren/oak_oakf_day-m.webp", "/demos/interior/ren/sage_smk_eve-m.webp",
  "/demos/furniture/img/studio_side.webp", "/demos/interior/ren/wal_oakf_eve-m.webp", "/demos/interior/ren/oak_stn_day-m.webp",
];
// where each picture hangs, as a share of the stage (x, y from the centre) and its width in vw; chosen so they
// circle the sentence without covering it, alternating sides so the eye moves
const SPOTS: [number, number, number][] = [
  [-0.33, -0.2, 26], [0.34, 0.18, 22], [0.3, -0.27, 27], [-0.36, 0.25, 21], [-0.12, -0.36, 20], [0.15, 0.35, 24],
  [0.4, -0.03, 20], [-0.41, 0.0, 24], [0.06, -0.38, 22], [-0.2, 0.37, 20], [0.33, 0.32, 21], [-0.32, -0.33, 22],
];
const GAP = 460;                         // depth between one picture and the next, px
const NEAR = 700;                        // where a picture has passed the reader

export default function Depth() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const sec = root.current;
    if (!sec || !document.documentElement.classList.contains("js-motion")) return;
    const space = sec.querySelector<HTMLElement>(".depth__space")!, words = sec.querySelector<HTMLElement>(".depth__words")!;
    const items = [...sec.querySelectorAll<HTMLElement>(".depth__pic")];
    const travel = items.length * GAP + NEAR;
    // the stars: x, y spread round the centre, z from far (1) to the reader (0); each has a size, a colour and
    // a twinkle of its own. Drawn as soft round glows from one pre-made sprite (cheap: one drawImage each), not
    // as lines; only a fast scroll draws them out into short, fading tails.
    const sky = sec.querySelector<HTMLCanvasElement>(".depth__sky")!, g = sky.getContext("2d");
    const STARS = 340;
    const sx = new Float32Array(STARS), sy = new Float32Array(STARS), sz = new Float32Array(STARS);
    const size = new Float32Array(STARS), tw = new Float32Array(STARS), hue = new Uint8Array(STARS);
    const seed = (i: number, far: boolean) => {
      const a = Math.random() * Math.PI * 2, r = 0.05 + Math.random() ** 0.8 * 1.4;
      sx[i] = Math.cos(a) * r; sy[i] = Math.sin(a) * r; sz[i] = far ? 1 : 0.08 + Math.random() * 0.92;
      // most are fine dust; one in fourteen is a bright star with a halo
      size[i] = Math.random() < 0.07 ? 2.4 + Math.random() * 1.6 : 0.6 + Math.random() ** 2 * 1.2;
      tw[i] = Math.random() * Math.PI * 2;
      hue[i] = Math.random() < 0.18 ? 1 : Math.random() < 0.08 ? 2 : 0;   // 0 white, 1 blue, 2 warm
    };
    for (let i = 0; i < STARS; i++) seed(i, false);
    // one glow sprite per colour: a hard bright core in a soft halo
    const sprite = (c: string) => {
      const k = document.createElement("canvas"); k.width = k.height = 64;
      const x = k.getContext("2d")!, gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.08, c); gr.addColorStop(0.25, c.replace(/[\d.]+\)$/, "0.35)"));
      gr.addColorStop(1, c.replace(/[\d.]+\)$/, "0)"));
      x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
      return k;
    };
    const SPR = [sprite("rgba(236,240,255,1)"), sprite("rgba(140,180,255,1)"), sprite("rgba(255,214,170,1)")];
    const TAIL = ["rgba(236,240,255,", "rgba(140,180,255,", "rgba(255,214,170,"];
    let W = 0, Hh = 0, dpr = 1;
    const fit = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      W = sky.clientWidth; Hh = sky.clientHeight;
      sky.width = Math.round(W * dpr); sky.height = Math.round(Hh * dpr);
    };
    fit();
    addEventListener("resize", fit);
    let speed = 0, clock = 0;
    const stars = (dt: number, dp: number) => {
      if (!g) return;
      // drift on its own, faster with the scroll; eased so a flick of the wheel surges and settles
      const want = 0.035 + Math.min(1.1, Math.abs(dp) * 45);
      speed += (want - speed) * Math.min(1, dt * 3);
      const step = speed * dt;
      clock += dt;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, Hh);
      g.globalCompositeOperation = "lighter";
      const f = Math.max(W, Hh) * 0.42, cx = W / 2 + ry * 22, cy = Hh / 2 - rx * 22;
      const hurry = Math.min(1, Math.max(0, (speed - 0.12) / 0.6));      // 0 at rest, 1 when racing
      g.lineCap = "round";
      for (let i = 0; i < STARS; i++) {
        const z = sz[i] - step;
        if (z <= 0.03) { seed(i, true); continue; }
        sz[i] = z;
        const x = cx + (sx[i] / z) * f, y = cy + (sy[i] / z) * f;
        if (x < -60 || x > W + 60 || y < -60 || y > Hh + 60) { seed(i, true); continue; }
        const near = 1 - z;
        // fade in from the far dark, twinkle gently, brighter as it nears
        const a = Math.min(1, near * 3) * (0.35 + near * 0.65) * (0.75 + 0.25 * Math.sin(clock * 2.2 + tw[i]));
        const r = size[i] * (0.5 + near * 1.6);
        if (hurry > 0.02) {
          const zt = Math.min(1, z + step * 3.5);
          const x0 = cx + (sx[i] / zt) * f, y0 = cy + (sy[i] / zt) * f;
          const lg = g.createLinearGradient(x0, y0, x, y);
          lg.addColorStop(0, TAIL[hue[i]] + "0)"); lg.addColorStop(1, TAIL[hue[i]] + (a * hurry * 0.8).toFixed(3) + ")");
          g.strokeStyle = lg; g.lineWidth = Math.max(0.6, r * 0.7); g.globalAlpha = 1;
          g.beginPath(); g.moveTo(x0, y0); g.lineTo(x, y); g.stroke();
        }
        const d = r * 7;                                                  // the halo reaches well past the core
        g.globalAlpha = a;
        g.drawImage(SPR[hue[i]], x - d / 2, y - d / 2, d, d);
      }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    };

    let raf = 0, on = false, tx = 0, ty = 0, rx = 0, ry = 0, lastP = -1, prevT = performance.now(), prevP = 0;
    const shown = items.map(() => true);
    const frame = () => {
      raf = 0;
      if (!on) return;
      const b = sec.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -b.top / Math.max(1, b.height - innerHeight)));
      const now = performance.now(), dt = Math.min(0.05, (now - prevT) / 1000);
      prevT = now;
      stars(dt, (p - prevP) / Math.max(dt, 0.001) * 0.016);
      prevP = p;
      // smooth: work only when the scroll moved (Lenis eases it, so this runs while it glides) or the tilt is settling
      if (Math.abs(p - lastP) > 1e-5) {
        lastP = p;
        items.forEach((el, i) => {
          const z = -i * GAP - 600 + p * travel;
          // fades in out of the dark far away, fades out as it goes past
          const o = Math.min(1, Math.max(0, (z + 2600) / 1100)) * Math.min(1, Math.max(0, (NEAR - z) / 450));
          const vis = o > 0.002;
          // a picture that cannot be seen leaves the compositor altogether, so only a handful are ever drawn
          if (vis !== shown[i]) { shown[i] = vis; el.style.visibility = vis ? "" : "hidden"; }
          if (!vis) return;
          el.style.transform = `translate3d(-50%, -50%, ${Math.round(z)}px)`;
          el.style.opacity = o.toFixed(2);
        });
        // the sentence is there from the start and steps out of the way at the end (opacity only: never re-rasterised)
        words.style.opacity = (1 - Math.max(0, (p - 0.86) / 0.14)).toFixed(2);
      }
      // the tilt follows the mouse, eased
      const dx = tx - rx, dy = ty - ry;
      if (Math.abs(dx) + Math.abs(dy) > 0.01) {
        rx += dx * 0.08; ry += dy * 0.08;
        space.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      }
      raf = requestAnimationFrame(frame);
    };
    // decode every picture before the section arrives, so none is decoded mid-flight
    const warm = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      warm.disconnect();
      sec.querySelectorAll("img").forEach(img => { img.loading = "eager"; img.decode?.().catch(() => {}); });
    }, { rootMargin: "150% 0px" });
    warm.observe(sec);
    const io = new IntersectionObserver(([e]) => {
      on = e.isIntersecting;
      if (on && !raf) { prevT = performance.now(); raf = requestAnimationFrame(frame); }
    });
    io.observe(sec);
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      ty = (e.clientX / innerWidth - 0.5) * 7; tx = -(e.clientY / innerHeight - 0.5) * 5;
    };
    addEventListener("pointermove", move, { passive: true });
    return () => { io.disconnect(); warm.disconnect(); removeEventListener("resize", fit); cancelAnimationFrame(raf); removeEventListener("pointermove", move); };
  }, []);

  return (
    <section className="depth" ref={root}>
      <div className="depth__stage">
        <canvas className="depth__sky" aria-hidden="true" />
        <div className="depth__space">
          {PICS.map((src, i) => {
            const [x, y, w] = SPOTS[i % SPOTS.length];
            return (
              <div key={src} className="depth__pic" style={{ left: `${50 + x * 100}%`, top: `${50 + y * 100}%`, width: `${w}vw` }}>
                {/* the frame stays hidden until its picture is in, so no empty outline ever flies past */}
                <img src={src} alt="" loading="lazy" decoding="async"
                  onLoad={e => e.currentTarget.parentElement?.classList.add("is-ready")}
                  ref={img => { if (img?.complete && img.naturalWidth) img.parentElement?.classList.add("is-ready"); }} />
              </div>
            );
          })}
          <h2 className="depth__words">
            <T en="Every floor. Every room. Every finish." mn="Давхар бүр. Өрөө бүр. Материал бүр." />
            <span className="depth__sub"><T en="All of it in the browser." mn="Бүгд хөтөч дотроо." /></span>
          </h2>
        </div>
      </div>
    </section>
  );
}
