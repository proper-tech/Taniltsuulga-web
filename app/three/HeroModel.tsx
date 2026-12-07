"use client";
// "Wireframe to reality": the furniture demo's own bed (public/models/bed.glb, our model) is first drawn as
// thin edge lines from the floor up, then a horizontal plane rises through it: below the plane the lit,
// textured model, above it the lines. After that it stands on the shared turntable (turntable.ts).
// Lit by the shared studio (studio.tsx): an environment to reflect, a key light with soft shadows.
// Under reduced motion it is one still frame of the finished model, drawn on demand; dragging still works.
// Loaded only through HeroStage (dynamic import), so three.js stays out of the page's first load.
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clamp01, easeInOut, easeOut } from "./hooks";
import { usePoolTexture, useTurntable } from "./turntable";
import { ShadowFloor, StudioEnv, StudioLights, canvasTexture, drawGrain, drawWeave } from "./studio";

const DRAW = 1.5;   // seconds: the lines draw in
const RISE = 2.4;   // seconds: the solid model rises through them
// relief by the model's material name: which height map, how many repeats, how deep
const RELIEF: Record<string, ["weave" | "grain", number, number]> = {
  "Silver Mattress": ["weave", 10, 0.5], "Silver Linen": ["weave", 14, 0.6], "Silver Cream Leather": ["grain", 5, 0.35],
};
const LINE = 0xf3f4f6; // Paper White (DESIGN.md); no blue: blue is for actions only

function Bed({ reduced }: { reduced: boolean }) {
  const gltf = useLoader(GLTFLoader, "/models/bed.glb");
  const bench = usePoolTexture();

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
    const textures: Record<string, THREE.Texture> = {};
    const a = new THREE.Vector3(), b = new THREE.Vector3();
    root.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = true;
      for (const m of Array.isArray(mesh.material) ? mesh.material : [mesh.material]) {
        m.clippingPlanes = [planes.solid];
        m.clipShadows = true; // the part not built yet casts no shadow
        // the upholstery is modelled smooth: give cloth its weave and leather its grain
        const std = m as THREE.MeshStandardMaterial, relief = RELIEF[m.name];
        if (relief && !std.bumpMap) {
          const t = textures[relief[0]] ??= canvasTexture(256, 256, relief[0] === "weave" ? drawWeave : drawGrain);
          std.bumpMap = t.clone(); std.bumpMap.repeat.set(relief[1], relief[1]); std.bumpScale = relief[2];
        }
      }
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

  const { spin, tilt, step } = useTurntable(reduced, -0.65);
  const st = useRef({ t: 0 });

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

    step(dt);
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.004}>
        <circleGeometry args={[3.4, 64]} />
        <meshBasicMaterial map={bench} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <ShadowFloor y={-0.002} radius={3.4} opacity={0.4} />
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

export default function HeroModel({ active, reduced, small }: { active: boolean; reduced: boolean; small: boolean }) {
  return (
    <Canvas
      dpr={[1, small ? 1.5 : 2]}
      shadows="percentage"
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 0.1, far: 50, position: [3.15, 2.05, 4.3] }}
      onCreated={({ camera, gl }) => { camera.lookAt(0, 0.42, 0); gl.localClippingEnabled = true; /* the rising plane clips per material */ }}
    >
      <StudioEnv intensity={0.32} small={small} />
      <StudioLights reach={2.6} size={small ? 1024 : 2048} position={[-4, 6, 3]} power={0.68} />
      <Suspense fallback={null}>
        <Bed reduced={reduced} />
      </Suspense>
    </Canvas>
  );
}
