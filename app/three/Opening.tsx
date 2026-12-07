"use client";
// The opening (2026-12-07, owner: "we need a hook like that site's black hole"). A full-screen black stage that
// stays put while the page scrolls down the tall track round it (globals.css, "opening"). On it, a real complex
// (ComplexModel):
//   on arrival   a disc of dust turning in the dark falls together into the complex, drawn in points of light
//   0.22-0.62    the solid, lit model rises through the light
//   0.30-1.00    the camera comes in and round
// The headline lies over the lower left until the building starts to rise; then three short lines take its place
// at the bottom, one at a time (data-line on .opening, read by globals.css).
// Progress goes to the 3D scene through a ref, so scrolling never re-renders React. Rendering stops when the
// stage is off screen. Under reduced motion the track is one screen tall and the finished building simply
// stands there. Without WebGL the complex's aerial render fills the stage.
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { CanvasBoundary, clamp01, useEnv, useInView } from "./hooks";
import { T } from "../lang";

const ComplexModel = dynamic(() => import("./ComplexModel"), { ssr: false });

const LINES = [0.26, 0.5, 0.74]; // where the three lines begin
const Poster = () => <img className="stage3d__poster stage3d__poster--fill" src="/img/complex-aerial.webp" alt="" width={1920} height={1080} />;

export default function Opening() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useEnv();
  const inView = useInView(ref);
  const progress = useRef(0);

  useEffect(() => {
    const section = ref.current?.closest<HTMLElement>(".opening"), track = section?.querySelector<HTMLElement>(".opening__track");
    if (!section || !track) return;
    const read = () => {
      const r = track.getBoundingClientRect();
      const p = clamp01(-r.top / Math.max(1, r.height - innerHeight));
      progress.current = p;
      section.dataset.line = String(LINES.filter(l => p >= l).length);
      section.toggleAttribute("data-moved", p > 0.02);
    };
    read();
    addEventListener("scroll", read, { passive: true });
    addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, []);

  return (
    <div ref={ref} className="opening__scene" aria-hidden="true">
      {env && (env.webgl ? (
        <CanvasBoundary fallback={<Poster />}>
          <ComplexModel active={inView} reduced={env.reduced} small={env.small} story={progress} />
        </CanvasBoundary>
      ) : <Poster />)}
      <span className="opening__hint"><T en="Scroll" mn="Доош гүйлгэ" /></span>
    </div>
  );
}
