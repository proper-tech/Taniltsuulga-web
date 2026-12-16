"use client";
// The opening: a full-screen black stage, one screen tall, with the headline over the lower left. On it, the
// real complex drawn in points of light (ComplexModel): on arrival a disc of dust falls together into it, once.
// Since 2026-12-14 (owner: scroll animations were too much) nothing here follows the scroll: no pinned track,
// no solid building rising, no lines taking turns. The "Scroll" hint fades once the page has moved.
// Rendering stops when the stage is off screen. Without WebGL the complex's aerial render fills the stage.
import dynamic from "next/dynamic";
import { useEffect, useRef } from "react";
import { CanvasBoundary, useEnv, useInView } from "./hooks";
import { T } from "../lang";

const ComplexModel = dynamic(() => import("./ComplexModel"), { ssr: false });

const Poster = () => <img className="stage3d__poster stage3d__poster--fill" src="/img/complex-aerial.webp" alt="" width={1920} height={1080} />;

export default function Opening() {
  const ref = useRef<HTMLDivElement>(null);
  const env = useEnv();
  const inView = useInView(ref);

  useEffect(() => {
    const section = ref.current?.closest<HTMLElement>(".opening");
    if (!section) return;
    const read = () => section.toggleAttribute("data-moved", scrollY > 40);
    read();
    addEventListener("scroll", read, { passive: true });
    return () => removeEventListener("scroll", read);
  }, []);

  return (
    <div ref={ref} className="opening__scene" aria-hidden="true">
      {env && (env.webgl ? (
        <CanvasBoundary fallback={<Poster />}>
          <ComplexModel active={inView} reduced={env.reduced} small={env.small} />
        </CanvasBoundary>
      ) : <Poster />)}
      <span className="opening__hint"><T en="Scroll" mn="Доош гүйлгэ" /></span>
    </div>
  );
}
