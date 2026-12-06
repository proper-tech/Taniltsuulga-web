"use client";
// Small shared pieces for the two 3D stages (HeroStage, RoomStage): what the visitor's device and settings allow,
// whether a stage is on screen, and a boundary that swaps a failed canvas for a still picture.
import { Component, useEffect, useState, type ReactNode, type RefObject } from "react";

export type Env = { reduced: boolean; small: boolean; webgl: boolean };

// null until the page has hydrated, so the server HTML and the first client render match
export function useEnv(): Env | null {
  const [env, setEnv] = useState<Env | null>(null);
  useEffect(() => {
    let webgl = false;
    try { const c = document.createElement("canvas"); webgl = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch {}
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setEnv({ reduced: mq.matches, small: matchMedia("(max-width: 60rem)").matches, webgl });
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);
  return env;
}

// true while the element is within `margin` of the viewport
export function useInView(ref: RefObject<Element | null>, margin = "0px") {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return inView;
}

export class CanvasBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a)); // 0..1 across [a, b]
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
