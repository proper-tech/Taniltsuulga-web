"use client";
// Demo carousel (2026-12-07, owner). History, same day: drifting film strips -> coverflow -> inside of a cylinder
// -> this version, from the owner's sketch: a drum seen from outside and from above, laid low and wide, with
// landscape cards (owner). The renders stand round the outside of the drum; the near side is in front and bright,
// the far side shows behind and above it, dark (each card's back face is a dimmed, mirrored copy). The whole drum
// turns continuously. (An inside-view version was tried after this and undone at the owner's request.)
// Every picture is a real render from one of the demos (interior: public/demos/interior/ren, furniture:
// public/demos/furniture/img, complex: public/img/complex-aerial.webp).
// Built in-house (no Swiper library: no new dependencies without the owner's approval, PRODUCT.md).
// Smoothness: the endless turn is a CSS animation on one element (.cf__spin), so the browser runs it on the
// compositor with no JavaScript per frame. It runs only while the drum is on screen (.is-live) and pauses under
// the mouse or a dragging finger. The arrows turn the drum one card on top of that (--off, eased by a CSS
// transition); dragging sets --off directly. Under reduced motion the drum stands still (arrows and drag work).
// A click on a card on the near side opens its demo in a new tab.
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { T } from "./lang";

type L = [string, string];
type Tile = { src: string; tag: L; href: string; product?: boolean };

const INTERIOR = "/demos/interior/index.html";
const FURNITURE = "/demos/furniture/index.html";
const COMPLEX = "https://sebotse.vercel.app/";
const ren = (k: string, tag: L): Tile => ({ src: `/demos/interior/ren/${k}-m.webp`, tag, href: INTERIOR });
const T_INT: L = ["Interior decorator", "Интерьер чимэглэгч"];
const T_FUR: L = ["Furniture showroom", "Тавилгын шоурум"];
const T_CPX: L = ["Digital twin", "Дижитал ихэр"];

const TILES: Tile[] = [
  ren("sage_oakf_eve", T_INT),
  { src: "/demos/furniture/img/hero.webp", tag: T_FUR, href: FURNITURE },
  { src: "/img/complex-aerial.webp", tag: T_CPX, href: COMPLEX },
  ren("wal_smk_day", T_INT),
  { src: "/demos/furniture/img/studio_bed.webp", tag: T_FUR, href: `${FURNITURE}?product=bed`, product: true },
  ren("coal_stn_eve", T_INT),
  ren("oak_oakf_day", T_INT),
  { src: "/demos/furniture/img/studio_wardrobe.webp", tag: T_FUR, href: `${FURNITURE}?product=wardrobe`, product: true },
  ren("sage_smk_eve", T_INT),
  ren("wal_oakf_eve", T_INT),
  { src: "/demos/furniture/img/studio_side.webp", tag: T_FUR, href: `${FURNITURE}?product=side`, product: true },
  ren("oak_stn_day", T_INT),
];
const N = TILES.length;
const STEP = 360 / N;

export default function Reel() {
  const root = useRef<HTMLDivElement>(null);
  const [off, setOff] = useState(0);         // extra turn from arrows / drag, degrees
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; o: number; w: number; moved: boolean } | null>(null);
  const dragged = useRef(false);             // the click that ends a drag must not open a demo

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => el.classList.toggle("is-live", e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Hover eases the turn down to a slow drift (and back up on leave) instead of stopping it: the CSS
  // animation's playbackRate is tweened, which keeps its position, so there is no jump (owner).
  const spin = useRef<HTMLDivElement>(null);
  const rateRaf = useRef(0);
  const easeRate = (to: number) => {
    const a = spin.current?.getAnimations()[0];
    if (!a) return;
    cancelAnimationFrame(rateRaf.current);
    const from = a.playbackRate, t0 = performance.now(), dur = 700;
    const step = (now: number) => {
      const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      a.playbackRate = from + (to - from) * e;
      if (k < 1) rateRaf.current = requestAnimationFrame(step);
    };
    rateRaf.current = requestAnimationFrame(step);
  };
  useEffect(() => () => cancelAnimationFrame(rateRaf.current), []);

  const turn = (n: number) => setOff(o => Math.round(o / STEP) * STEP - n * STEP);

  const onDown = (e: PointerEvent) => { drag.current = { x: e.clientX, o: off, w: root.current?.offsetWidth ?? 1000, moved: false }; };
  const onMove = (e: PointerEvent) => {
    const g = drag.current;
    if (!g) return;
    const dx = e.clientX - g.x;
    if (Math.abs(dx) > 6 && !g.moved) { g.moved = true; setDragging(true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
    if (g.moved) setOff(g.o + (dx / g.w) * 180); // a full-width drag turns the drum half round
  };
  const onUp = () => {
    const g = drag.current;
    drag.current = null;
    dragged.current = !!g?.moved;
    if (g?.moved) { setDragging(false); setOff(o => Math.round(o / STEP) * STEP); }
  };

  return (
    <div className={`cf${dragging ? " is-dragging" : ""}`} ref={root} role="region" aria-roledescription="carousel" aria-label="Demo renders / Демоны рендерүүд"
      style={{ "--off": `${off}deg`, "--n": N } as CSSProperties}
      onKeyDown={e => {
        if (e.key === "ArrowRight") { e.preventDefault(); turn(1); }
        else if (e.key === "ArrowLeft") { e.preventDefault(); turn(-1); }
      }}>
      <div className="cf__stage"
        onPointerEnter={e => { if (e.pointerType === "mouse") easeRate(0.3); }}
        onPointerLeave={e => { if (e.pointerType === "mouse") easeRate(1); }}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        <div className="cf__tilt">
          <div className="cf__spin" ref={spin}>
            <div className="cf__off">
              {TILES.map((t, i) => (
                <a key={i} href={t.href} target="_blank" rel="noopener" draggable={false}
                  className={`cf__card${t.product ? " is-product" : ""}`} style={{ "--i": i } as CSSProperties}
                  onClick={e => { if (dragged.current) { e.preventDefault(); dragged.current = false; } }}>
                  <span className="cf__face">
                    <img src={t.src} alt="" width={960} height={540} loading="lazy" decoding="async" draggable={false} />
                    <span className="cf__tag"><T en={t.tag[0]} mn={t.tag[1]} /></span>
                  </span>
                  <span className="cf__face cf__face--back" aria-hidden="true">
                    <img src={t.src} alt="" width={960} height={540} loading="lazy" decoding="async" draggable={false} />
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
