"use client";
// The hero's 3D stage: reserves the picture's space (16:9, 4:3 on phones; see .stage3d--hero) and loads the
// three.js scene (HeroModel) as its own chunk once the browser is idle, so it never delays the first paint.
// Rendering stops while the stage is off screen. Without WebGL, or if the scene fails, the demo's own studio
// render of the same bed is shown instead. Decorative: the canvas is hidden from assistive tech.
// A small "drag to turn" hint fades in once the model has been built and leaves at the first touch.
import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { CanvasBoundary, useEnv, useInView } from "./hooks";
import { T } from "../lang";

const HeroModel = dynamic(() => import("./HeroModel"), { ssr: false });

const Poster = () => (
  <img className="stage3d__poster" src="/demos/furniture/img/studio_bed.webp" alt="" width={1100} height={1100} />
);

export default function HeroStage() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useEnv();
  const inView = useInView(ref);
  const [idle, setIdle] = useState(false);
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (typeof requestIdleCallback === "function") {
      const id = requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      return () => cancelIdleCallback(id);
    }
    const id = setTimeout(() => setIdle(true), 300); // Safari before 26 has no requestIdleCallback
    return () => clearTimeout(id);
  }, []);

  return (
    <div ref={ref} className="stage3d stage3d--hero" aria-hidden="true" onPointerDown={() => setTouched(true)}>
      {env && !env.webgl ? <Poster /> : env && idle && (
        <CanvasBoundary fallback={<Poster />}>
          <HeroModel active={inView} reduced={env.reduced} small={env.small} />
        </CanvasBoundary>
      )}
      {env?.webgl && idle && (
        <span className={`stage3d__hint${touched ? " is-gone" : ""}${env.reduced ? " is-still" : ""}`}>
          <svg viewBox="0 0 24 24" width="16" height="16"><path d="M8 7 3 12l5 5M16 7l5 5-5 5M3 12h18" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          <T en="Drag to turn" mn="Чирж эргүүлэх" />
        </span>
      )}
    </div>
  );
}
