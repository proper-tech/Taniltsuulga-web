"use client";
// The "how it works" stage, photo-real (owner, 2026-12-07: "make it look truly real"). Instead of a box-built
// WebGL room it walks one real Blender Cycles render of the interior demo's room through the three steps:
//   0.00-0.20  a line drawing of the room is drawn in            (step 1: send us your drawings)
//   0.20-0.45  the untextured "clay" model fades in over it      (step 2: we build it in 3D)
//   0.45-0.75  the finished, lit render wipes in
//   0.86-1.00  the finishes change: panel and floor variants     (step 3: live, customers choose finishes)
// lines.webp / clay.webp are made from that render (sage_oakf_eve); the four finishes are the demo's own renders
// with the same camera. Same modes and grid hooks as before: "scroll" follows the page and writes data-step and
// --how-p on .how__grid, "play" runs once in view (again on `run`), "static" is the finished room. Once finished
// (and motion is allowed) the finishes keep changing every few seconds. Writes go straight to the DOM, no re-render.
import { useEffect, useRef, type RefObject } from "react";
import { clamp01, easeInOut, easeOut, seg } from "./hooks";
import { T } from "../lang";

type Mode = "scroll" | "play" | "static";
type Props = { host: RefObject<HTMLDivElement | null>; mode: Mode; run: number; onDone: () => void };

const REN = "/demos/interior/ren/";
const FIN = [
  { k: "sage_oakf_eve", l: ["Sage panel · Oak floor", "Ногоон хавтан · Царс шал"] },
  { k: "wal_oakf_eve", l: ["Walnut panel · Oak floor", "Хушга хавтан · Царс шал"] },
  { k: "coal_stn_eve", l: ["Charcoal panel · Stone floor", "Хар саарал хавтан · Чулуун шал"] },
  { k: "sage_smk_eve", l: ["Sage panel · Smoked oak", "Ногоон хавтан · Утсан царс шал"] },
] as const;
const PHASE = [["Floor plan", "Зураг төсөл"], ["3D model", "3D загвар"], ["Photo-real render", "Бодит рендер"]] as const;
const PLAY_SECONDS = 7;
const CYCLE_MS = 3200;

const src = (base: string) => ({ src: `${base}-m.webp`, srcSet: `${base}-m.webp 960w, ${base}.webp 1920w`, sizes: "(max-width: 60rem) 100vw, 50vw" });

export default function RoomRender({ host, mode, run, onDone }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const st = useRef({ p: mode === "static" ? 1 : 0, cur: mode === "static" ? 1 : 0, raf: 0, playing: false, fin: 0, cyc: false, label: -1 });
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });

  // draw progress p (0..1) plus the finish index straight onto the layers
  const paint = () => {
    const el = box.current, s = st.current;
    if (!el) return;
    const p = s.cur;
    const L = el.querySelectorAll<HTMLElement>("[data-l]");
    const line = L[0], clay = L[1];
    line.style.clipPath = `inset(0 ${(100 - easeOut(seg(p, 0, 0.2)) * 100).toFixed(2)}% 0 0)`;
    clay.style.opacity = easeInOut(seg(p, 0.2, 0.45)).toFixed(3);
    const real = easeInOut(seg(p, 0.45, 0.75));
    // finishes, stacked: layer i (1..4) fades in as idx passes i-1 -> i; layer 4 repeats the first so the loop
    // can wrap without a jump. After 0.86 the scroll steps through them; once finished the timer takes over.
    if (s.cur < 0.999) s.cyc = false;
    const idx = s.cyc ? s.fin : p < 0.86 ? 0 : seg(p, 0.86, 1) * (FIN.length - 1);
    L[2].style.opacity = real.toFixed(3);
    for (let i = 1; i <= FIN.length; i++) L[2 + i].style.opacity = clamp01(idx - (i - 1)).toFixed(3);
    el.style.setProperty("--zoom", (1.07 - 0.07 * easeOut(p)).toFixed(4)); // the camera settles back as it comes together
    const ph = p < 0.2 ? 0 : p < 0.45 ? 1 : 2;
    const show = p >= 0.86 ? 3 + (Math.round(idx) % FIN.length) : ph;
    if (show !== s.label) {
      s.label = show;
      el.querySelectorAll<HTMLElement>("[data-c]").forEach(c => c.classList.toggle("is-on", Number(c.dataset.c) === show));
    }
  };

  // "Replay"
  useEffect(() => {
    const s = st.current;
    if (mode === "play" && run > 0) { s.cur = 0; s.fin = 0; s.cyc = false; s.playing = true; tick(); }
  }, [run, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  const tick = () => {
    const s = st.current;
    cancelAnimationFrame(s.raf);
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      let more = false;
      if (mode === "play" && s.playing) {
        s.cur = Math.min(1, s.cur + dt / PLAY_SECONDS); more = s.cur < 1;
        if (!more) { s.playing = false; done.current(); }
      } else if (mode === "scroll" && Math.abs(s.p - s.cur) > 0.0005) {
        s.cur += (s.p - s.cur) * (1 - Math.exp(-9 * dt)); more = true;
      } else if (mode === "scroll") s.cur = s.p;
      paint();
      if (more) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  };

  // where the progress comes from
  useEffect(() => {
    const el = host.current, s = st.current;
    paint();
    if (!el || mode === "static") { s.cur = s.p = 1; paint(); return; }
    if (mode === "play") {
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { s.playing = true; tick(); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(el);
      return () => { io.disconnect(); cancelAnimationFrame(s.raf); };
    }
    const grid = el.closest<HTMLElement>(".how__grid") ?? el;
    const read = () => {
      const r = grid.getBoundingClientRect(), vh = window.innerHeight;
      s.p = clamp01((vh * 0.45 - r.top) / Math.max(1, r.height - vh * 0.45));
      grid.dataset.step = s.p < 0.2 ? "1" : s.p < 0.86 ? "2" : "3";
      grid.style.setProperty("--how-p", s.p.toFixed(3));
      tick();
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      cancelAnimationFrame(s.raf);
      delete grid.dataset.step; grid.style.removeProperty("--how-p");
    };
  }, [host, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // finished: keep changing the finishes while it is on screen (not under reduced motion)
  useEffect(() => {
    if (mode === "static") return;
    const el = host.current, s = st.current;
    let on = false, anim = 0;
    const io = new IntersectionObserver(([e]) => { on = e.isIntersecting; }, { threshold: 0.2 });
    if (el) io.observe(el);
    const id = window.setInterval(() => {
      if (!on || s.cur < 0.999) return;
      if (!s.cyc) { s.cyc = true; s.fin = FIN.length - 1; } // the scroll left it on the last finish
      const from = Math.round(s.fin), to = from + 1, t0 = performance.now();
      cancelAnimationFrame(anim);
      const step = (now: number) => {
        const k = easeInOut(clamp01((now - t0) / 900));
        s.fin = from + k;
        if (k >= 1 && to === FIN.length) s.fin = 0; // the repeat of the first is showing: start over underneath
        paint();
        if (k < 1) anim = requestAnimationFrame(step);
      };
      anim = requestAnimationFrame(step);
    }, CYCLE_MS);
    return () => { clearInterval(id); io.disconnect(); cancelAnimationFrame(anim); };
  }, [host, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rr" ref={box}>
      <img data-l alt="" decoding="async" loading="lazy" draggable={false} {...src("/img/how/lines")} />
      <img data-l alt="" decoding="async" loading="lazy" draggable={false} {...src("/img/how/clay")} />
      {[...FIN, FIN[0]].map((f, i) => <img key={i} data-l alt="" decoding="async" loading="lazy" draggable={false} {...src(REN + f.k)} />)}
      <div className="rr__chips">
        {[...PHASE, ...FIN.map(f => f.l)].map((l, i) => (
          <span key={i} data-c={i} className="rr__chip"><T en={l[0]} mn={l[1]} /></span>
        ))}
      </div>
    </div>
  );
}
