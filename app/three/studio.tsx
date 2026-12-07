"use client";
// What makes the 3D scenes read as photographed objects rather than drawings (2026-12-07, owner: "it looks like a
// cartoon"): light from all round with something to reflect (a studio environment), a key light that casts soft
// shadows, and a floor that catches them. Shared by HeroModel, BuildingModel and RoomAssembly.
// The environment is three's own RoomEnvironment (a small box room with soft lights), baked once per canvas:
// nothing is downloaded. It costs one short pause before the first frame; phones bake it at half the size.
// Only imported by the lazy scene chunks, so three.js stays out of the page's first load.
import { useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

export function StudioEnv({ intensity = 1, small = false }: { intensity?: number; small?: boolean }) {
  const gl = useThree(s => s.gl);
  const scene = useThree(s => s.scene);
  const invalidate = useThree(s => s.invalidate);
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04, 0.1, 100, { size: small ? 128 : 256 });
    scene.environment = target.texture;
    scene.environmentIntensity = intensity;
    invalidate();
    return () => { scene.environment = null; target.dispose(); pmrem.dispose(); room.dispose(); };
  }, [gl, scene, invalidate, intensity, small]);
  return null;
}

// The key light with its shadow, a weak fill from the other side and a little sky. `reach` is how far from the
// centre things stand (the shadow covers that square); `size` the shadow map's width in pixels; `normalBias`
// must shrink with the model (it is in scene units, and the building is drawn at 1:20).
export function StudioLights({ reach, size, position = [-4, 7, 5], normalBias = 0.02, power = 1 }: { reach: number; size: number; position?: [number, number, number]; normalBias?: number; power?: number }) {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#5d626c", 0.15]} />
      <directionalLight position={position} intensity={1.55 * power} color="#fff1df" castShadow
        shadow-mapSize={[size, size]} shadow-bias={-0.0004} shadow-normalBias={normalBias} shadow-radius={4}>
        <orthographicCamera attach="shadow-camera" args={[-reach, reach, reach, -reach, 0.5, 30]} />
      </directionalLight>
      <directionalLight position={[5, 3, -4]} intensity={0.25} color="#dfe8ff" />
    </>
  );
}

// An unseen floor that shows only the shadows falling on it.
export function ShadowFloor({ y = 0, radius = 6, opacity = 0.5 }: { y?: number; radius?: number; opacity?: number }) {
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={y} receiveShadow>
      <circleGeometry args={[radius, 48]} />
      <shadowMaterial transparent opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

// A picture drawn here and used as a texture.
export function canvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, color = false) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Height maps for cloth: a plain weave, and soft grain for leather and paint.
export const drawWeave = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < w; i += 2) {
    let v = (110 + Math.random() * 90) | 0;
    g.fillStyle = `rgba(${v},${v},${v},.55)`; g.fillRect(i, 0, 1, h);
    v = (110 + Math.random() * 90) | 0;
    g.fillStyle = `rgba(${v},${v},${v},.55)`; g.fillRect(0, i, w, 1);
  }
};
export const drawGrain = (g: CanvasRenderingContext2D, w: number, h: number) => {
  g.fillStyle = "#808080"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 5000; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 1 + Math.random() * 2.5, v = (70 + Math.random() * 140) | 0;
    g.fillStyle = `rgba(${v},${v},${v},.5)`;
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
};
export function useCanvasTexture(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat: [number, number] = [1, 1], color = false) {
  const tex = useMemo(() => { const t = canvasTexture(w, h, draw, color); t.repeat.set(repeat[0], repeat[1]); return t; },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [w, h, draw, repeat[0], repeat[1], color]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

// Colour pictures for the finished room: oak boards laid in rows with staggered joints, and a reeded wall panel.
export const drawPlanks = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const rows = 8, rh = h / rows;
  for (let r = 0; r < rows; r++) {
    let x = -Math.random() * w * 0.4;
    while (x < w) {
      const len = w * (0.3 + Math.random() * 0.3), l = 58 + Math.random() * 12;
      g.fillStyle = `hsl(${28 + Math.random() * 5} ${38 + Math.random() * 8}% ${l}%)`;
      g.fillRect(x, r * rh, len, rh);
      for (let i = 0; i < 26; i++) { // grain along the board
        g.fillStyle = `rgba(${Math.random() < 0.5 ? "70,45,20" : "255,235,200"},${0.04 + Math.random() * 0.08})`;
        g.fillRect(x, r * rh + Math.random() * rh, len, 0.6 + Math.random() * 1.6);
      }
      g.fillStyle = "rgba(40,25,10,.5)"; g.fillRect(x + len - 1, r * rh, 1.5, rh);
      x += len;
    }
    g.fillStyle = "rgba(40,25,10,.45)"; g.fillRect(0, r * rh, w, 1.2);
  }
};
export const drawReeds = (g: CanvasRenderingContext2D, w: number, h: number) => {
  const n = 32, rw = w / n;
  for (let i = 0; i < n; i++) {
    const grad = g.createLinearGradient(i * rw, 0, (i + 1) * rw, 0), l = 60 + Math.random() * 5;
    grad.addColorStop(0, "hsl(100 12% 30%)"); grad.addColorStop(0.3, `hsl(100 13% ${l}%)`);
    grad.addColorStop(0.55, `hsl(100 14% ${l + 6}%)`); grad.addColorStop(1, "hsl(100 12% 26%)");
    g.fillStyle = grad; g.fillRect(i * rw, 0, rw + 1, h);
  }
};
