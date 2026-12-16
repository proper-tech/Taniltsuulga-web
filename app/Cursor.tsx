"use client";
// The pointer (2026-12-14, owner: "simple but modern"; replaces the trailing ring of 2026-12-08). One small dot
// that sits exactly on the mouse, no lag, in place of the system arrow. It is drawn in "difference" blending, so it
// shows white on the dark chapters and dark on the light ones. Over anything clickable it grows into a disc that
// inverts the label under it; on the 3D drum it turns into the blue "Open" / "Drag" badge (Reel.tsx), which says
// what a click does there. It shrinks a little while the button is held. Over text fields it steps aside and the
// system caret is back, so typing is never harder.
// The system arrow is hidden only by html.has-cursor, which this adds once it is running: without JavaScript,
// on touch screens, or under reduced motion (no html.js-motion) the normal cursor is simply there.
import { useEffect, useRef } from "react";

const LABEL = { open: ["Open", "Нээх"], drag: ["Drag", "Чирэх"] } as const;

export default function Cursor() {
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = dot.current, html = document.documentElement;
    if (!el || !html.classList.contains("js-motion")) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    html.classList.add("has-cursor");
    const text = el.querySelector("span")!;
    let x = 0, y = 0, raf = 0, mode = "";
    const frame = () => { raf = 0; el.style.transform = `translate3d(${x}px, ${y}px, 0)`; };
    const set = (m: string) => {
      // the label is set every time, so it follows a language switch
      if (m === "open" || m === "drag") text.textContent = LABEL[m][html.lang === "mn" ? 1 : 0];
      if (m === mode) return;
      mode = m;
      el.dataset.mode = m;
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX; y = e.clientY;
      if (!raf) raf = requestAnimationFrame(frame);
      el.classList.add("is-on");
      const t = e.target as HTMLElement;
      if (t.closest?.("input, textarea, select")) set("hide");
      // the blue badge belongs to the 3D drum only (owner, 2026-12-09); demo links elsewhere get the plain disc
      else if (t.closest?.(".cf__card")) set("open");
      else if (t.closest?.(".cf__stage")) set("drag");
      else if (t.closest?.("a, button, label, [role='button'], [role='tab'], summary")) set("link");
      else set("");
    };
    const leave = () => el.classList.remove("is-on");
    const down = () => el.classList.add("is-down"), up = () => el.classList.remove("is-down");
    addEventListener("pointermove", move, { passive: true });
    html.addEventListener("pointerleave", leave);
    addEventListener("pointerdown", down); addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      html.classList.remove("has-cursor");
      removeEventListener("pointermove", move);
      html.removeEventListener("pointerleave", leave);
      removeEventListener("pointerdown", down); removeEventListener("pointerup", up);
    };
  }, []);

  return <div className="cursor" ref={dot} aria-hidden="true"><span /></div>;
}
