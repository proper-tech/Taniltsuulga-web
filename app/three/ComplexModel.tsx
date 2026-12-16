"use client";
// The opening's scene (Opening.tsx): the complex our digital-twin demo is built on, drawn only in points of light
// (2026-12-14, owner: "remove the rendered 3D model of the building, leave only the black-white dotted frame").
// On arrival a slow disc of dust in the dark falls together into the complex, once; then it stands. The points
// come from a small file of their own (public/models/complex-points.bin, made by blender/complex_points.py).
// It is not driven by the scroll any more (owner: scroll animations were too much). It stands on the shared
// turntable: it leans a little toward the mouse, can be dragged round, and the light parts round the mouse.
// Phones draw fewer points. Under reduced motion it is gathered from the start.
// The solid, dressed model that used to rise through the light (complex.glb, the facade blocks, the street) is
// in git history before this date, with its helpers (app/three/complex/).
// Loaded only through Opening (dynamic import), so three.js stays out of the page's first load.
import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useTurntable } from "./turntable";

const POINTS = "/models/complex-points.bin";
const S = 0.04;                        // model scale: 25 m to one scene unit
const CENTRE = [1.5, 0, 0];            // the middle of the towers and podium (metres), put on the turntable's axis; the annex stands off to one side
const GATHER = 3.8;                    // seconds the light takes to gather
const YAW = 2.25;                      // the turn it stands at (owner's reference view): the podium's curved front toward the camera, a tower either side, the annex behind on the right
// where the camera stands: position x, y, z and the point looked at (x, y). On a wide screen it looks to the left
// of the complex, which puts it right of centre and leaves the lower left for the headline.
const FAR = [0.6, 4.3, 10.2, -2.0, 0.95], FAR_TALL = [0.5, 4.6, 14.5, 0, 0.3];

// ---- the complex in points of light ----
function makeCloud(data: ArrayBuffer, small: boolean) {
  const [x0, y0, z0, step] = new Float32Array(data, 0, 4);
  const q = new Uint16Array(data, 16);
  const n = Math.min(q.length / 3, small ? 24000 : 60000); // the file is shuffled: its first part is an even thinning
  const pos = new Float32Array(n * 3), from = new Float32Array(n * 3), seed = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = x0 + q[i * 3] * step - CENTRE[0]; pos[i * 3 + 1] = y0 + q[i * 3 + 1] * step; pos[i * 3 + 2] = z0 + q[i * 3 + 2] * step - CENTRE[2];
    const a = Math.random() * Math.PI * 2, r = 45 + Math.pow(Math.random(), 0.6) * 190;
    from[i * 3] = Math.cos(a) * r; from[i * 3 + 1] = 10 + (Math.random() - 0.5) * 24 * (r / 190 + 0.15); from[i * 3 + 2] = Math.sin(a) * r;
    seed[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("aFrom", new THREE.BufferAttribute(from, 3));
  geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uGather: { value: 0 }, uTime: { value: 0 }, uSize: { value: 1 }, uMouse: { value: new THREE.Vector3(9, 9, 1) } },
    vertexShader: `
      attribute vec3 aFrom; attribute float aSeed;
      uniform float uGather, uTime, uSize;
      uniform vec3 uMouse; // where the mouse is on the stage (-1..1 each way), and the stage's width over its height
      varying float vA;
      void main() {
        float k = clamp((uGather * 1.45 - aSeed * 0.45), 0.0, 1.0);
        k = k * k * (3.0 - 2.0 * k);
        // the dust turns round the site, faster near the middle, and spirals in as it gathers
        float a = uTime * (0.05 + 4.0 / (14.0 + length(aFrom.xz))) + (1.0 - k) * 2.4;
        float c = cos(a), s = sin(a);
        vec3 far = vec3(aFrom.x * c - aFrom.z * s, aFrom.y, aFrom.x * s + aFrom.z * c);
        vec3 p = mix(far, position, k);
        p.y += sin(uTime * 0.9 + aSeed * 40.0) * 0.07 * k; // it never quite stands still
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        // the light parts round the mouse: points near it on screen are pushed outward, and close again behind it
        vec2 away = (gl_Position.xy / gl_Position.w - uMouse.xy) * vec2(uMouse.z, 1.0);
        float near = smoothstep(0.26, 0.0, length(away));
        gl_Position.xy += normalize(away + 1e-5) / vec2(uMouse.z, 1.0) * near * near * 0.11 * gl_Position.w;
        gl_PointSize = uSize * (0.7 + aSeed * 0.9) * (1.0 + (1.0 - k) * 1.2) * (1.0 + near * 0.8) / -mv.z;
        vA = (0.35 + 0.65 * k) * (0.75 + 0.25 * sin(uTime * 1.7 + aSeed * 90.0));
      }`,
    fragmentShader: `
      varying float vA;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vec3(0.96, 0.96, 0.98), smoothstep(0.5, 0.05, d) * vA);
      }`,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false; // its points are placed in the shader
  return { points, mat, dispose: () => { geo.dispose(); mat.dispose(); } };
}


function Complex({ reduced, small }: Omit<Props, "active">) {
  const [cloud, setCloud] = useState<ReturnType<typeof makeCloud> | null>(null);
  useEffect(() => {
    let made: ReturnType<typeof makeCloud> | undefined, gone = false;
    fetch(POINTS).then(r => r.arrayBuffer()).then(b => { if (!gone) { made = makeCloud(b, small); setCloud(made); } }).catch(() => {});
    return () => { gone = true; made?.dispose(); };
  }, [small]);

  const { spin, tilt, step } = useTurntable(reduced, YAW);
  const camera = useThree(x => x.camera), size = useThree(x => x.size), dpr = useThree(x => x.viewport.dpr);
  const st = useRef({ gather: 0, mx: 9, my: 9, ux: 9, uy: 9 });
  const gl = useThree(x => x.gl);
  useEffect(() => { // where the mouse is over the stage, for the light to part round it
    const el = gl.domElement, s = st.current;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      s.mx = ((e.clientX - r.left) / r.width) * 2 - 1; s.my = 1 - ((e.clientY - r.top) / r.height) * 2;
    };
    const leave = () => { s.mx = s.my = 9; };
    el.addEventListener("pointermove", move); el.addEventListener("pointerleave", leave);
    return () => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); };
  }, [gl]);

  useFrame((_, delta) => {
    const s = st.current, dt = Math.min(delta, 0.05);
    if (cloud) {
      s.gather = reduced ? 1 : Math.min(1, s.gather + dt / GATHER); // gathers once, on arrival
      const u = cloud.mat.uniforms;
      u.uGather.value = s.gather; u.uTime.value += dt;
      u.uSize.value = size.height * dpr * 0.019;
      // the parting follows the mouse a moment behind, and lets go when the mouse leaves the stage
      if (s.mx > 2 || s.ux > 2) { s.ux = s.mx; s.uy = s.my; } else { const e = 1 - Math.exp(-9 * dt); s.ux += (s.mx - s.ux) * e; s.uy += (s.my - s.uy) * e; }
      (u.uMouse.value as THREE.Vector3).set(s.ux, s.uy, size.width / size.height);
    }
    const A = size.width > size.height * 1.15 ? FAR : FAR_TALL; // on a tall screen the complex stands in the middle, further off
    camera.position.set(A[0], A[1], A[2]);
    camera.lookAt(A[3], A[4], 0);
    step(dt, 0.04); // it barely turns by itself, so the front stays the front; a drag still turns it
  });

  return (
    <group ref={tilt}>
      <group ref={spin}>
        {cloud && <group scale={S}><primitive object={cloud.points} /></group>}
      </group>
    </group>
  );
}

type Props = { active: boolean; reduced: boolean; small: boolean };

export default function ComplexModel({ active, reduced, small }: Props) {
  return (
    <Canvas
      dpr={[1, small ? 1.5 : 1.75]}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 1.5, far: 40, position: [FAR[0], FAR[1], FAR[2]] }}
    >
      <Complex reduced={reduced} small={small} />
    </Canvas>
  );
}
