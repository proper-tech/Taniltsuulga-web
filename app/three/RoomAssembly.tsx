"use client";
// "Room assembles itself": an isometric room that follows the three how-it-works steps on one 0..1 timeline.
//   0.00-0.12  the floor plan is drawn as lines            (step 1: send us your drawings)
//   0.10-0.29  the floor fills in and the two walls rise   (step 2: we build it in 3D)
//   0.24-0.62  rug, sofa, table, lamp and plant drop in
//   0.62-0.80  the wall and floor take a finish, the lamp comes on (step 3: live, and customers choose finishes)
//   0.80-1.00  the finished room holds
// (Retimed 2026-12-08, owner: "the 3D room sometimes looks empty": the bare floor and walls used to stand alone
// from 0.42 to 0.48 and the furniture took until 0.86, so a reader resting mid-way saw an empty box.)
// Everything is built from boxes and cylinders here: no model files, nothing to download.
// mode "scroll": progress follows the page scroll across the .how__grid around the stage, and the current step
// is written to that grid as data-step (globals.css dims the other steps). "play": runs once when it comes into
// view (and again whenever `run` changes; `onDone` fires at the end). "static": the finished room, one frame.
// A horizontal drag swings the room up to about 30° either way and it eases back on release.
// The canvas draws only when something changes (frameloop demand).
// Materials (2026-12-07): a studio environment to reflect, cloth and paint with relief, and the finish as real
// boards and reeds (studio.tsx) faded in over the clay.
import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import * as THREE from "three";
import { clamp01, easeInOut, easeOut, seg } from "./hooks";
import { StudioEnv, drawGrain, drawPlanks, drawReeds, drawWeave, useCanvasTexture } from "./studio";

type Mode = "scroll" | "play" | "static";

// a mesh with softly rounded edges (three's own RoundedBoxGeometry); children are its material
function RoundedBox({ args, radius, children, ...mesh }: { args: [number, number, number]; radius: number; children: ReactNode } & Omit<ThreeElements["mesh"], "args">) {
  const [w, h, d] = args;
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, radius), [w, h, d, radius]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} {...mesh}>{children}</mesh>;
}

const W = 5, D = 4, H = 2.5, T = 0.12; // room: width (x), depth (z), wall height and thickness, metres
const CLAY = { wall: "#dedad3", floor: "#cbc5bb" };
const FINISH = { wall: "#9fae97", floor: "#c39a6b" }; // sage panel and natural oak, the interior demo's own finishes
const PLAY_SECONDS = 6;

// floor-plan lines on the ground: the room outline, the wall thickness, and the furniture footprints
function planGeometry() {
  const p: number[] = [];
  const line = (x1: number, z1: number, x2: number, z2: number) => p.push(x1, 0, z1, x2, 0, z2);
  const rect = (x: number, z: number, w: number, d: number) => {
    line(x - w / 2, z - d / 2, x + w / 2, z - d / 2); line(x + w / 2, z - d / 2, x + w / 2, z + d / 2);
    line(x + w / 2, z + d / 2, x - w / 2, z + d / 2); line(x - w / 2, z + d / 2, x - w / 2, z - d / 2);
  };
  const circle = (x: number, z: number, r: number, n = 28) => {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, b = ((i + 1) / n) * Math.PI * 2;
      line(x + Math.cos(a) * r, z + Math.sin(a) * r, x + Math.cos(b) * r, z + Math.sin(b) * r);
    }
  };
  rect(0, 0, W, D);
  line(-W / 2 + T, -D / 2 + T, W / 2, -D / 2 + T); line(-W / 2 + T, -D / 2 + T, -W / 2 + T, D / 2);
  rect(0.3, 0.45, 2.7, 1.8);      // rug
  rect(0.3, -1.38, 2.5, 0.95);    // sofa
  circle(0.3, 0.45, 0.5);         // table
  circle(-1.95, -1.4, 0.2);       // lamp
  circle(2.05, -1.45, 0.22);      // plant
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
  return g;
}

type Props = { host: RefObject<HTMLDivElement | null>; mode: Mode; small: boolean; run: number; onDone: () => void };

function Scene({ host, mode, small, run, onDone }: Props) {
  const gl = useThree(s => s.gl);
  const invalidate = useThree(s => s.invalidate);
  const camera = useThree(s => s.camera) as THREE.OrthographicCamera;
  const size = useThree(s => s.size);

  // fit the room to the box whatever its size
  useEffect(() => {
    camera.zoom = Math.min(size.width / 7.6, size.height / 5.7);
    camera.lookAt(0, 0.95, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);

  const plan = useMemo(planGeometry, []);
  useEffect(() => () => plan.dispose(), [plan]);
  const planCount = plan.getAttribute("position").count;

  const colors = useMemo(() => ({
    wallA: new THREE.Color(CLAY.wall), wallB: new THREE.Color(FINISH.wall),
    floorA: new THREE.Color(CLAY.floor), floorB: new THREE.Color(FINISH.floor),
  }), []);

  // the finish is real material, not a flat colour: boards on the floor, a reeded panel on the back wall; cloth
  // has its weave and paint its grain
  const planks = useCanvasTexture(1024, 512, drawPlanks, [1.6, 2.2], true);
  const reeds = useCanvasTexture(512, 64, drawReeds, [1.5, 1], true);
  const weave = useCanvasTexture(256, 256, drawWeave, [7, 4]);
  const grain = useCanvasTexture(256, 256, drawGrain, [4, 3]);
  const boards = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const panel = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const planMat = useRef<THREE.LineBasicMaterial>(null);
  const planLines = useRef<THREE.LineSegments>(null);
  const floor = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const wallL = useRef<THREE.Group>(null);
  const wallB = useRef<THREE.Group>(null);
  const backMat = useRef<THREE.MeshStandardMaterial>(null);
  const shade = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.PointLight>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const prog = useRef({ cur: mode === "static" ? 1 : 0, target: mode === "static" ? 1 : 0, playing: false, seen: false });
  const room = useRef<THREE.Group>(null);
  const turn = useRef({ yaw: 0, target: 0, drag: false, lastX: 0 });
  const done = useRef(onDone);
  useEffect(() => { done.current = onDone; });

  // "Replay": start the self-playing run again
  useEffect(() => {
    const s = prog.current;
    if (mode === "play" && run > 0) { s.cur = 0; s.playing = true; invalidate(); }
  }, [run, mode, invalidate]);

  // drag to look round the room
  useEffect(() => {
    const el = gl.domElement, t = turn.current;
    const down = (e: PointerEvent) => { t.drag = true; t.lastX = e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor = "grabbing"; };
    const move = (e: PointerEvent) => {
      if (!t.drag) { // the room leans toward a hovering mouse
        if (e.pointerType !== "mouse" || mode === "static") return;
        const r = el.getBoundingClientRect();
        t.target = (((e.clientX - r.left) / r.width) * 2 - 1) * 0.22; invalidate();
        return;
      }
      t.target = Math.max(-0.55, Math.min(0.55, t.target + (e.clientX - t.lastX) * 0.006));
      t.lastX = e.clientX; invalidate();
    };
    const up = () => { t.drag = false; t.target = 0; el.style.cursor = ""; invalidate(); };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("pointerleave", up);
    return () => {
      el.removeEventListener("pointerleave", up);
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
    };
  }, [gl, invalidate, mode]);

  // where the progress comes from
  useEffect(() => {
    const el = host.current, s = prog.current;
    if (!el || mode === "static") { s.cur = s.target = 1; invalidate(); return; }
    if (mode === "play") {
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting) { s.playing = true; invalidate(); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(el);
      return () => io.disconnect();
    }
    const grid = el.closest<HTMLElement>(".how__grid") ?? el;
    const read = () => {
      const r = grid.getBoundingClientRect(), vh = window.innerHeight;
      // 0 when the grid's top reaches 45% of the screen, 1 when its bottom reaches 90%
      s.target = clamp01((vh * 0.45 - r.top) / Math.max(1, r.height - vh * 0.45));
      grid.dataset.step = s.target < 0.12 ? "1" : s.target < 0.62 ? "2" : "3";
      grid.style.setProperty("--how-p", s.target.toFixed(3)); // fills the rail beside the steps
      invalidate();
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      delete grid.dataset.step; grid.style.removeProperty("--how-p");
    };
  }, [host, mode, invalidate]);

  useFrame((_, delta) => {
    const s = prog.current, dt = Math.min(delta, 0.05);
    if (mode === "play") {
      if (s.playing && s.cur < 1) {
        s.cur = Math.min(1, s.cur + dt / PLAY_SECONDS); invalidate();
        if (s.cur === 1) { s.playing = false; done.current(); }
      }
    } else if (Math.abs(s.target - s.cur) > 0.0005) {
      s.cur += (s.target - s.cur) * (1 - Math.exp(-9 * dt)); // a little glide behind the scroll
      invalidate();
    } else s.cur = s.target;
    const p = s.cur;

    const t = turn.current;
    if (Math.abs(t.target - t.yaw) > 0.001) { t.yaw += (t.target - t.yaw) * (1 - Math.exp(-(t.drag ? 18 : 5) * dt)); invalidate(); }
    else t.yaw = t.target;
    if (room.current) room.current.rotation.y = t.yaw;

    // 1 · the drawing
    const fill = seg(p, 0.1, 0.18);
    if (planLines.current && planMat.current) {
      planLines.current.geometry.setDrawRange(0, Math.floor((easeOut(seg(p, 0, 0.12)) * planCount) / 2) * 2);
      planMat.current.opacity = 0.75 * (1 - fill);
      planLines.current.visible = fill < 1;
    }
    // 2 · floor and walls
    if (floor.current) { floor.current.material.opacity = fill; floor.current.visible = fill > 0; }
    const rise = (g: THREE.Group | null, a: number, b: number) => {
      if (!g) return;
      const k = easeInOut(seg(p, a, b));
      g.visible = k > 0; g.scale.y = Math.max(0.001, k);
    };
    rise(wallL.current, 0.14, 0.26);
    rise(wallB.current, 0.17, 0.29);
    // furniture, one after another
    items.current.forEach((g, i) => {
      if (!g) return;
      const k = seg(p, 0.24 + i * 0.07, 0.34 + i * 0.07);
      g.visible = k > 0;
      g.position.y = (1 - easeOut(k)) * 1.5;
    });
    // 3 · the finish
    const fin = easeInOut(seg(p, 0.62, 0.8));
    backMat.current?.color.lerpColors(colors.wallA, colors.wallB, fin);
    floor.current?.material.color.lerpColors(colors.floorA, colors.floorB, fin);
    for (const m of [boards.current, panel.current]) if (m) { m.visible = fin > 0; m.material.opacity = fin; }
    if (shade.current) shade.current.emissiveIntensity = 1.1 * fin;
    if (glow.current) glow.current.intensity = 1.5 * fin;
  });

  const shadowSize = small ? 512 : 1024;
  const item = (i: number) => (g: THREE.Group | null) => { items.current[i] = g; };
  const soft = { roughness: 0.92, metalness: 0 };

  return (
    <>
      <StudioEnv intensity={0.18} small={small} />
      <hemisphereLight args={["#ffffff", "#b9b3aa", 0.8]} />
      <directionalLight position={[5, 9, 3.5]} intensity={1.6} castShadow
        shadow-mapSize={[shadowSize, shadowSize]} shadow-bias={-0.0004} shadow-normalBias={0.03} shadow-radius={5}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 1, 22]} />
      </directionalLight>

      <group ref={room}>
      <lineSegments ref={planLines} geometry={plan} position-y={0.012}>
        <lineBasicMaterial ref={planMat} color="#f3f4f6" transparent opacity={0.75} />
      </lineSegments>

      <mesh ref={floor} position-y={-0.06} receiveShadow visible={false}>
        <boxGeometry args={[W, 0.12, D]} />
        <meshStandardMaterial color={CLAY.floor} transparent opacity={0} bumpMap={grain} bumpScale={0.25} {...soft} />
      </mesh>
      <mesh ref={boards} rotation-x={-Math.PI / 2} position-y={0.002} receiveShadow visible={false}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={planks} transparent opacity={0} roughness={0.55} />
      </mesh>

      <group ref={wallL} visible={false}>
        <mesh position={[-W / 2 + T / 2, H / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[T, H, D]} />
          <meshStandardMaterial color={CLAY.wall} {...soft} />
        </mesh>
      </group>
      <group ref={wallB} visible={false}>
        <mesh position={[T / 2, H / 2, -D / 2 + T / 2]} receiveShadow castShadow>
          <boxGeometry args={[W - T, H, T]} />
          <meshStandardMaterial ref={backMat} color={CLAY.wall} {...soft} />
        </mesh>
        <mesh ref={panel} position={[T / 2, H / 2, -D / 2 + T + 0.004]} receiveShadow visible={false}>
          <planeGeometry args={[W - T, H]} />
          <meshStandardMaterial map={reeds} transparent opacity={0} roughness={0.7} />
        </mesh>
      </group>

      {/* rug */}
      <group ref={item(0)} visible={false}>
        <RoundedBox args={[2.7, 0.03, 1.8]} radius={0.012} position={[0.3, 0.016, 0.45]} receiveShadow>
          <meshStandardMaterial color="#d6d0c5" roughness={1} bumpMap={weave} bumpScale={0.9} />
        </RoundedBox>
      </group>

      {/* sofa */}
      <group ref={item(1)} visible={false}>
        <group position={[0.3, 0, -1.38]}>
          <RoundedBox args={[2.5, 0.34, 0.95]} radius={0.07} position={[0, 0.27, 0]} castShadow receiveShadow>
            <meshStandardMaterial color="#b9b2a5" bumpMap={weave} bumpScale={0.6} {...soft} />
          </RoundedBox>
          <RoundedBox args={[2.5, 0.62, 0.24]} radius={0.08} position={[0, 0.55, -0.355]} castShadow>
            <meshStandardMaterial color="#b9b2a5" bumpMap={weave} bumpScale={0.6} {...soft} />
          </RoundedBox>
          {[-1.14, 1.14].map(x => (
            <RoundedBox key={x} args={[0.22, 0.5, 0.95]} radius={0.08} position={[x, 0.42, 0]} castShadow>
              <meshStandardMaterial color="#b9b2a5" bumpMap={weave} bumpScale={0.6} {...soft} />
            </RoundedBox>
          ))}
          {[-0.56, 0.56].map(x => (
            <RoundedBox key={x} args={[1.02, 0.16, 0.66]} radius={0.06} position={[x, 0.5, 0.1]} castShadow receiveShadow>
              <meshStandardMaterial color="#c6bfb3" bumpMap={weave} bumpScale={0.6} {...soft} />
            </RoundedBox>
          ))}
          {[-1.1, 1.1].flatMap(x => [-0.36, 0.36].map(z => (
            <mesh key={`${x}${z}`} position={[x, 0.05, z]} castShadow>
              <cylinderGeometry args={[0.03, 0.025, 0.1, 12]} />
              <meshStandardMaterial color="#3a3530" roughness={0.6} />
            </mesh>
          )))}
        </group>
      </group>

      {/* coffee table */}
      <group ref={item(2)} visible={false}>
        <group position={[0.3, 0, 0.45]}>
          <mesh position-y={0.38} castShadow receiveShadow>
            <cylinderGeometry args={[0.5, 0.5, 0.045, 48]} />
            <meshStandardMaterial color="#a07c56" roughness={0.45} />
          </mesh>
          {[0, 1, 2].map(i => {
            const a = (i / 3) * Math.PI * 2 + 0.5;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.34, 0.18, Math.sin(a) * 0.34]} castShadow>
                <cylinderGeometry args={[0.022, 0.016, 0.36, 12]} />
                <meshStandardMaterial color="#8a6a49" roughness={0.6} />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* floor lamp */}
      <group ref={item(3)} visible={false}>
        <group position={[-1.95, 0, -1.4]}>
          <mesh position-y={0.015} castShadow>
            <cylinderGeometry args={[0.18, 0.2, 0.03, 32]} />
            <meshStandardMaterial color="#2d2c2e" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position-y={0.78} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 1.5, 12]} />
            <meshStandardMaterial color="#2d2c2e" roughness={0.5} metalness={0.4} />
          </mesh>
          <mesh position-y={1.62} castShadow>
            <cylinderGeometry args={[0.15, 0.24, 0.3, 32, 1, true]} />
            <meshStandardMaterial ref={shade} color="#efe6d6" emissive="#ffc98a" emissiveIntensity={0} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
          <pointLight ref={glow} position-y={1.5} color="#ffca8f" intensity={0} distance={4} decay={2} />
        </group>
      </group>

      {/* plant */}
      <group ref={item(4)} visible={false}>
        <group position={[2.05, 0, -1.45]}>
          <mesh position-y={0.2} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.15, 0.4, 28]} />
            <meshStandardMaterial color="#d8cfc2" {...soft} />
          </mesh>
          {([[0, 0.78, 0, 0.32], [0.16, 1.08, 0.06, 0.24], [-0.14, 1.12, -0.05, 0.22], [0.02, 1.36, 0, 0.18]] as const).map(([x, y, z, r]) => (
            <mesh key={y} position={[x, y, z]} castShadow>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial color="#73896a" roughness={0.95} flatShading />
            </mesh>
          ))}
        </group>
      </group>
      </group>
    </>
  );
}

export default function RoomAssembly(props: Props) {
  return (
    <Canvas
      orthographic flat frameloop="demand"
      shadows="percentage"
      dpr={[1, props.small ? 1.5 : 2]}
      gl={{ antialias: true, alpha: true }}
      camera={{ position: [8, 7.2, 8], near: 0.1, far: 60, zoom: 60 }}
    >
      <Scene {...props} />
    </Canvas>
  );
}
