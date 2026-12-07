"use client";
// The turntable both hero models stand on (HeroModel's bed, BuildingModel's block): it turns slowly, leans a
// little toward the mouse and can be dragged round. Horizontal drags only: vertical swipes still scroll the
// page (touch-action in globals.css). Under reduced motion it stays still until dragged.
// It also holds the pool of light they stand in. (Kept out of hooks.ts: that file is in the page's first load,
// and this one imports three.)
// Call `step(dt)` from the scene's useFrame and put `tilt` and `spin` on two nested groups.
import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { CanvasTexture, type Group } from "three";

const SPIN = 0.3; // rad/s at rest

export function useTurntable(reduced: boolean, yaw0: number) {
  const gl = useThree(s => s.gl);
  const invalidate = useThree(s => s.invalidate);
  const spin = useRef<Group>(null);
  const tilt = useRef<Group>(null);
  const st = useRef({ yaw: yaw0, vel: 0, drag: false, lastX: 0, tx: 0, ty: 0, px: 0, py: 0 });

  useEffect(() => {
    const el = gl.domElement, s = st.current;
    const down = (e: PointerEvent) => { s.drag = true; s.lastX = e.clientX; s.vel = 0; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => {
      if (s.drag) {
        const d = (e.clientX - s.lastX) * 0.008;
        s.lastX = e.clientX; s.yaw += d; s.vel = d * 60;
      } else if (e.pointerType === "mouse" && !reduced) {
        const r = el.getBoundingClientRect();
        s.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
        s.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
      }
      invalidate();
    };
    const up = () => { s.drag = false; el.style.cursor = ""; };
    const leave = () => { s.tx = 0; s.ty = 0; };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      el.removeEventListener("pointerleave", leave);
    };
  }, [gl, invalidate, reduced]);

  // `keep`: how much of the idle turning to keep (1 all; the opening turns the block more slowly)
  const step = (dt: number, keep = 1) => {
    const s = st.current;
    if (!reduced && !s.drag) {
      s.yaw += (SPIN * keep + s.vel) * dt;
      s.vel *= Math.exp(-3 * dt);
    }
    const k = 1 - Math.exp(-5 * dt);
    s.px += (s.tx - s.px) * k;
    s.py += (s.ty - s.py) * k;
    if (spin.current) spin.current.rotation.y = s.yaw + s.px * 0.4;
    if (tilt.current) tilt.current.rotation.x = s.py * 0.14;
  };
  return { spin, tilt, step };
}

// soft, neutral pool of light on the bench under a hero model (radial fade to nothing)
export function usePoolTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    grad.addColorStop(0, "rgba(255,255,255,0.2)");
    grad.addColorStop(0.55, "rgba(255,255,255,0.06)");
    grad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 256, 256);
    return new CanvasTexture(c);
  }, []);
}
