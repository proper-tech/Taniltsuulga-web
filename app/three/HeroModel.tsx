"use client";
// "Wireframe to reality": the furniture demo's own bed (public/models/bed.glb, our model) is first drawn as
// thin edge lines from the floor up, then a horizontal plane rises through it: below the plane the lit,
// textured model, above it the lines. After that it turns slowly, leans a little toward the mouse and can be
// dragged round (horizontal drags only: vertical swipes still scroll the page, see touch-action in globals.css).
// Under reduced motion it is one still frame of the finished model, drawn on demand; dragging still works.
// Loaded only through HeroStage (dynamic import), so three.js stays out of the page's first load.
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clamp01, easeInOut, easeOut } from "./hooks";

const DRAW = 1.5;   // seconds: the lines draw in
const RISE = 2.4;   // seconds: the solid model rises through them
const SPIN = 0.3;   // rad/s at rest
const LINE = 0xf3f4f6; // Paper White (DESIGN.md); no blue: blue is for actions only

// soft, neutral pool of light on the bench under the model (radial fade to nothing)
function useBenchTexture() {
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
    return new THREE.CanvasTexture(c);
  }, []);
}

function Bed({ reduced }: { reduced: boolean }) {
  const gltf = useLoader(GLTFLoader, "/models/bed.glb");
  const gl = useThree(s => s.gl);
  const invalidate = useThree(s => s.invalidate);
  const bench = useBenchTexture();

  // The two clip planes live in state, apart from `built`: the memo below writes them onto the loaded model's
  // own materials, and React may run a memo twice and keep only the first result (StrictMode), which would
  // leave the materials holding planes nobody moves.
  const [planes] = useState(() => ({
    solid: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0), // keeps what is below the rising height
    line: new THREE.Plane(new THREE.Vector3(0, 1, 0), 0),   // keeps what is above it
  }));

  const built = useMemo(() => {
    const root = gltf.scene;
    root.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(root);
    const segs: { y: number; p: number[] }[] = [];
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    root.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) m.clippingPlanes = [planes.solid];
      const edges = new THREE.EdgesGeometry(mesh.geometry, 24);
      const pos = edges.getAttribute("position");
      for (let i = 0; i < pos.count; i += 2) {
        a.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
        b.fromBufferAttribute(pos, i + 1).applyMatrix4(mesh.matrixWorld);
        segs.push({ y: Math.min(a.y, b.y), p: [a.x, a.y, a.z, b.x, b.y, b.z] });
      }
      edges.dispose();
      // Upholstered parts are all soft bevels with no hard edge to find, so every sizeable part also gets its
      // bounding box drawn, like the block-out of a technical drawing.
      const bb = mesh.geometry.boundingBox ?? (mesh.geometry.computeBoundingBox(), mesh.geometry.boundingBox!);
      if (bb.getSize(a).length() > 0.3) {
        const { min, max } = bb, c = (i: number) => new THREE.Vector3(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).applyMatrix4(mesh.matrixWorld);
        for (const [i, j] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) {
          const u = c(i), v = c(j);
          segs.push({ y: Math.min(u.y, v.y), p: [u.x, u.y, u.z, v.x, v.y, v.z] });
        }
      }
    });
    segs.sort((s, t) => s.y - t.y); // so the draw range grows from the floor up
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(segs.flatMap(s => s.p), 3));
    const mat = new THREE.LineBasicMaterial({ color: LINE, transparent: true, opacity: 0.6, clippingPlanes: [planes.line] });
    const lines = new THREE.LineSegments(geo, mat);
    const c = box.getCenter(new THREE.Vector3());
    return { root, lines, count: segs.length, height: box.max.y - box.min.y,
      offset: new THREE.Vector3(-c.x, -box.min.y, -c.z) };
  }, [gltf, planes]);
  useEffect(() => () => { built.lines.geometry.dispose(); built.lines.material.dispose(); }, [built]);

  const spin = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const st = useRef({ t: 0, yaw: -0.65, vel: 0, drag: false, lastX: 0, tx: 0, ty: 0, px: 0, py: 0 });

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

  useFrame((_, delta) => {
    const s = st.current, dt = Math.min(delta, 0.05);
    s.t = reduced ? 99 : s.t + dt;

    const drawn = easeOut(clamp01(s.t / DRAW));
    const rise = easeInOut(clamp01((s.t - DRAW) / RISE));
    const h = -0.02 + (built.height + 0.04) * rise;
    built.lines.geometry.setDrawRange(0, Math.floor(drawn * built.count) * 2);
    built.lines.visible = rise < 1;
    planes.solid.constant = h;
    planes.line.constant = -h;

    if (!reduced && !s.drag) {
      s.yaw += (SPIN + s.vel) * dt;
      s.vel *= Math.exp(-3 * dt);
    }
    const k = 1 - Math.exp(-5 * dt);
    s.px += (s.tx - s.px) * k;
    s.py += (s.ty - s.py) * k;
    if (spin.current) spin.current.rotation.y = s.yaw + s.px * 0.4;
    if (tilt.current) tilt.current.rotation.x = s.py * 0.14;
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.004}>
        <circleGeometry args={[3.4, 64]} />
        <meshBasicMaterial map={bench} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <group ref={tilt}>
        <group ref={spin}>
          <group position={built.offset}>
            <primitive object={built.root} />
            <primitive object={built.lines} />
          </group>
        </group>
      </group>
    </>
  );
}

// Three plain lights, no environment map and no shadow pass: generating an environment and blurring a contact
// shadow cost several hundred ms of start-up on a phone, for a result that barely reads on the black bench.
function Lighting() {
  return (
    <>
      <hemisphereLight args={["#ffffff", "#5d626c", 1.1]} />
      <directionalLight position={[-4, 6, 3]} intensity={1.7} color="#fff1df" />
      <directionalLight position={[5, 3, -4]} intensity={0.55} color="#dfe8ff" />
    </>
  );
}

export default function HeroModel({ active, reduced, small }: { active: boolean; reduced: boolean; small: boolean }) {
  return (
    <Canvas
      dpr={[1, small ? 1.5 : 2]}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.1, far: 50, position: [3.15, 2.05, 4.3] }}
      onCreated={({ camera, gl }) => { camera.lookAt(0, 0.42, 0); gl.localClippingEnabled = true; /* the rising plane clips per material */ }}
    >
      <Lighting />
      <Suspense fallback={null}>
        <Bed reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}
