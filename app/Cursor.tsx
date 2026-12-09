"use client";
// A ring that follows the mouse (2026-12-08; the habit of the awwwards sites the owner pointed at, agrobex and
// crz among them). It trails the pointer slightly, grows over anything clickable, and on the 3D drum says what a
// click does: "Open" on a card of the drum (Reel.tsx), "Drag" on the drum between cards. It squeezes
// while the button is held. The system cursor stays: the ring is an addition, never a replacement, so nothing is
// harder to aim. Mouse only (no ring on touch screens) and only with motion allowed (html.js-motion).
import { useEffect, useRef } from "react";

const LABEL = { open: ["Open", "Нээх"], drag: ["Drag", "Чирэх"] } as const;

export default function Cursor() {
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ring.current;
    if (!el || !document.documentElement.classList.contains("js-motion")) return;
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const text = el.querySelector("span")!;
    let x = -100, y = -100, cx = -100, cy = -100, raf = 0, mode = "";
    const frame = () => {
      cx += (x - cx) * 0.22; cy += (y - cy) * 0.22;
      el.style.transform = `translate3d(${cx.toFixed(1)}px, ${cy.toFixed(1)}px, 0)`;
      raf = Math.abs(x - cx) + Math.abs(y - cy) > 0.2 ? requestAnimationFrame(frame) : 0;
    };
    const set = (m: string) => {
      // the label is set every time, so it follows a language switch
      if (m === "open" || m === "drag") text.textContent = LABEL[m][document.documentElement.lang === "mn" ? 1 : 0];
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
      // the blue "Open" circle belongs to the 3D drum only (owner, 2026-12-09); demo links elsewhere get the plain ring
      else if (t.closest?.(".cf__card")) set("open");
      else if (t.closest?.(".cf__stage")) set("drag");
      else if (t.closest?.("a, button, label, [role='button'], summary")) set("link");
      else set("");
    };
    const leave = () => el.classList.remove("is-on");
    const down = () => el.classList.add("is-down"), up = () => el.classList.remove("is-down");
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    addEventListener("pointerdown", down); addEventListener("pointerup", up);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      removeEventListener("pointerdown", down); removeEventListener("pointerup", up);
    };
  }, []);

  return <div className="cursor" ref={ring} aria-hidden="true"><span /></div>;
}
