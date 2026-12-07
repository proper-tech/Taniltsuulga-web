"use client";
// "Room assembles itself": an isometric room that follows the three how-it-works steps on one 0..1 timeline.
//   0.00-0.20  the floor plan is drawn as lines            (step 1: send us your drawings)
//   0.18-0.42  the floor fills in and the two walls rise   (step 2: we build it in 3D)
//   0.40-0.86  rug, sofa, table, lamp and plant drop in
//   0.86-1.00  the wall and floor take a finish, the lamp comes on (step 3: live, and customers choose finishes)
// Everything is built from boxes and cylinders here: no model files, nothing to download. For realism (owner,
// 2026-12-07) the surfaces carry textures drawn on the fly on small canvases (oak planks, plaster, wool, fabric,
// walnut, a painting), the light is tone-mapped with a soft studio reflection (three's own RoomEnvironment), and the
// room has a window, skirting, a picture, cushions, books and a leafy plant.
// mode "scroll": progress follows the page scroll across the .how__grid around the stage, and the current step
// is written to that grid as data-step (globals.css dims the other steps). "play": runs once when it comes into
// view (and again whenever `run` changes; `onDone` fires at the end). "static": the finished room, one frame.
// A horizontal drag swings the room up to about 30° either way and it eases back on release.
// The canvas draws only when something changes (frameloop demand).
import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { Canvas, useFrame, useThree, type ThreeElements } from "@react-three/fiber";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RectAreaLightUniformsLib } from "three/addons/lights/RectAreaLightUniformsLib.js";
import * as THREE from "three";
import { clamp01, easeInOut, easeOut, seg } from "./hooks";

type Mode = "scroll" | "play" | "static";

// a mesh with softly rounded edges (three's own RoundedBoxGeometry); children are its material
function RoundedBox({ args, radius, children, ...mesh }: { args: [number, number, number]; radius: number; children: ReactNode } & Omit<ThreeElements["mesh"], "args">) {
  const [w, h, d] = args;
  const geo = useMemo(() => new RoundedBoxGeometry(w, h, d, 3, radius), [w, h, d, radius]);
  useEffect(() => () => geo.dispose(), [geo]);
  return <mesh geometry={geo} {...mesh}>{children}</mesh>;
}

const W = 5, D = 4, H = 2.5, T = 0.12; // room: width (x), depth (z), wall height and thickness, metres
const CLAY = { wall: "#e4e0d8", floor: "#cbc5bb" };
const FINISH = { wall: "#a3b29b", floor: "#8a6a4a" }; // sage panel and natural oak, the interior demo's own finishes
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

// ---- textures, drawn once on small canvases (deterministic, so every visit looks the same) ----
function rng(seed: number) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, r: () => number) => void, seed: number, color = true) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d")!, rng(seed));
  const t = new THREE.CanvasTexture(c);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  return t;
}

// grain strokes along a board
function grain(g: CanvasRenderingContext2D, r: () => number, x: number, y: number, w: number, h: number, dark: string, n: number) {
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
  for (let i = 0; i < n; i++) {
    const yy = y + r() * h, amp = 0.6 + r() * 2.2, f = 0.004 + r() * 0.012, ph = r() * 9;
    g.strokeStyle = dark; g.globalAlpha = 0.05 + r() * 0.14; g.lineWidth = 0.5 + r() * 1.4;
    g.beginPath();
    for (let xx = x; xx <= x + w; xx += 6) { const v = yy + Math.sin(xx * f + ph) * amp; xx === x ? g.moveTo(xx, v) : g.lineTo(xx, v); }
    g.stroke();
  }
  g.restore(); g.globalAlpha = 1;
}

// oak planks for a 5 m x 4 m floor: colour and a matching bump map (dark seams)
function planks(bump: boolean) {
  const PX = 256; // px per metre
  return canvasTex(W * PX, D * PX, (g, r) => {
    const rowH = 0.19 * PX;
    g.fillStyle = bump ? "#fff" : "#a47a52"; g.fillRect(0, 0, W * PX, D * PX);
    for (let y = 0, row = 0; y < D * PX; y += rowH, row++) {
      let x = -r() * 1.2 * PX;
      while (x < W * PX) {
        const len = (1.1 + r() * 1.1) * PX;
        if (!bump) {
          const l = 31 + r() * 11, s = 34 + r() * 12, hh = 25 + r() * 6;
          g.fillStyle = `hsl(${hh} ${s}% ${l}%)`; g.fillRect(x, y, len, rowH);
          grain(g, r, x, y, len, rowH, "#4a2f1a", 26);
          if (r() < 0.25) { g.fillStyle = "rgba(60,35,18,.35)"; g.beginPath(); g.ellipse(x + r() * len, y + r() * rowH, 4 + r() * 6, 2 + r() * 2, 0, 0, 7); g.fill(); }
        }
        g.fillStyle = bump ? "#555" : "rgba(40,24,12,.55)";
        g.fillRect(x, y, 2, rowH); g.fillRect(x, y, len, 1.5);
        x += len;
      }
    }
  }, 11, !bump);
}

// plaster: near white with soft mottling, so the wall colour tints it
function plaster() {
  return canvasTex(512, 512, (g, r) => {
    g.fillStyle = "#f3f1ec"; g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 2600; i++) {
      const v = 225 + Math.floor(r() * 30);
      g.fillStyle = `rgba(${v},${v - 2},${v - 6},${0.05 + r() * 0.08})`;
      g.beginPath(); g.arc(r() * 512, r() * 512, 2 + r() * 14, 0, 7); g.fill();
    }
  }, 23);
}

// woven fabric for the sofa (white-ish so the sofa colour shows through)
function weave() {
  return canvasTex(256, 256, (g, r) => {
    g.fillStyle = "#f0ece6"; g.fillRect(0, 0, 256, 256);
    for (let y = 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) {
      const v = 205 + Math.floor(r() * 50) - ((x + y) % 4 === 0 ? 18 : 0);
      g.fillStyle = `rgb(${v},${v - 3},${v - 8})`; g.fillRect(x, y, 2, 2);
    }
  }, 37);
}

// wool rug with a border
function rug() {
  return canvasTex(540, 360, (g, r) => {
    g.fillStyle = "#ebe4d6"; g.fillRect(0, 0, 540, 360);
    for (let i = 0; i < 9000; i++) {
      const v = 200 + Math.floor(r() * 50);
      g.fillStyle = `rgba(${v},${v - 6},${v - 18},.35)`; g.fillRect(r() * 540, r() * 360, 1.5, 1.5 + r() * 2);
    }
    g.strokeStyle = "rgba(120,92,58,.55)"; g.lineWidth = 6; g.strokeRect(22, 22, 496, 316);
    g.strokeStyle = "rgba(120,92,58,.3)"; g.lineWidth = 2; g.strokeRect(36, 36, 468, 288);
  }, 41);
}

// walnut for the coffee table
function walnut() {
  return canvasTex(512, 512, (g, r) => {
    g.fillStyle = "#6e4a2f"; g.fillRect(0, 0, 512, 512);
    grain(g, r, 0, 0, 512, 512, "#2c1a0e", 160);
  }, 53);
}

// a small abstract painting in the site's gold and sage
function painting() {
  return canvasTex(440, 280, (g, r) => {
    const sky = g.createLinearGradient(0, 0, 0, 280); sky.addColorStop(0, "#efe5cf"); sky.addColorStop(1, "#d9c49a");
    g.fillStyle = sky; g.fillRect(0, 0, 440, 280);
    g.fillStyle = "rgba(184,146,76,.85)"; g.beginPath(); g.arc(300, 110, 52, 0, 7); g.fill();
    g.fillStyle = "#7d8b73"; g.beginPath(); g.moveTo(0, 280); g.bezierCurveTo(120, 150, 220, 230, 440, 170); g.lineTo(440, 280); g.fill();
    g.fillStyle = "#5c6b55"; g.beginPath(); g.moveTo(0, 280); g.bezierCurveTo(140, 210, 300, 260, 440, 230); g.lineTo(440, 280); g.fill();
    for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.05})`; g.fillRect(r() * 440, r() * 280, 2, 2); }
  }, 67);
}

type Props = { host: RefObject<HTMLDivElement | null>; mode: Mode; small: boolean; run: number; onDone: () => void };

function Scene({ host, mode, small, run, onDone }: Props) {
  const gl = useThree(s => s.gl);
  const scene = useThree(s => s.scene);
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

  // soft studio reflections on every surface
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl);
    const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env; scene.environmentIntensity = 0.45;
    invalidate();
    return () => { scene.environment = null; env.dispose(); pm.dispose(); };
  }, [gl, scene, invalidate]);

  const tex = useMemo(() => {
    const t = { floor: planks(false), floorBump: planks(true), plaster: plaster(), weave: weave(), rug: rug(), walnut: walnut(), art: painting() };
    t.plaster.repeat.set(2, 1.2); t.weave.repeat.set(3, 3);
    return t;
  }, []);
  useEffect(() => () => Object.values(tex).forEach(t => t.dispose()), [tex]);

  const plan = useMemo(planGeometry, []);
  useEffect(() => () => plan.dispose(), [plan]);
  const planCount = plan.getAttribute("position").count;

  const colors = useMemo(() => ({
    wallA: new THREE.Color(CLAY.wall), wallB: new THREE.Color(FINISH.wall),
    floorA: new THREE.Color(CLAY.floor), floorB: new THREE.Color(FINISH.floor),
  }), []);

  // a plant: leaves fanned out round a stem, fixed by seed
  const leaves = useMemo(() => {
    const r = rng(7), out: { p: [number, number, number]; rot: [number, number, number]; s: number; c: string }[] = [];
    for (let i = 0; i < 26; i++) {
      const a = r() * Math.PI * 2, h = 0.55 + r() * 0.95, lean = 0.5 + r() * 0.7, s = 0.7 + r() * 0.5;
      const rad = 0.1 + (h - 0.55) * 0.18 + r() * 0.12;
      out.push({ p: [Math.cos(a) * rad, h, Math.sin(a) * rad], rot: [0, -a, lean], s, c: ["#4f6b45", "#5d7a50", "#46603d", "#6a8758"][i % 4] });
    }
    return out;
  }, []);

  const planMat = useRef<THREE.LineBasicMaterial>(null);
  const planLines = useRef<THREE.LineSegments>(null);
  const floor = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
  const wood = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>>(null);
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
      grid.dataset.step = s.target < 0.2 ? "1" : s.target < 0.86 ? "2" : "3";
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
    const fill = seg(p, 0.18, 0.3);
    if (planLines.current && planMat.current) {
      planLines.current.geometry.setDrawRange(0, Math.floor((easeOut(seg(p, 0, 0.18)) * planCount) / 2) * 2);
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
    rise(wallL.current, 0.24, 0.38);
    rise(wallB.current, 0.28, 0.42);
    // furniture, one after another
    const n = items.current.length;
    items.current.forEach((g, i) => {
      if (!g) return;
      const a = 0.4 + (i / n) * 0.42, k = seg(p, a, a + 0.12);
      g.visible = k > 0;
      g.position.y = (1 - easeOut(k)) * 1.5;
    });
    // 3 · the finish: oak boards fade in over the clay floor, the back wall turns sage, the lamp comes on
    const fin = easeInOut(seg(p, 0.86, 1));
    backMat.current?.color.lerpColors(colors.wallA, colors.wallB, fin);
    floor.current?.material.color.lerpColors(colors.floorA, colors.floorB, fin);
    if (wood.current) { wood.current.material.opacity = fin; wood.current.visible = fin > 0; }
    if (shade.current) shade.current.emissiveIntensity = 1.4 * fin;
    if (glow.current) glow.current.intensity = 3 * fin;
  });

  const shadowSize = small ? 1024 : 2048;
  const item = (i: number) => (g: THREE.Group | null) => { items.current[i] = g; };
  const fabric = { map: tex.weave, bumpMap: tex.weave, bumpScale: 0.6, roughness: 0.95, metalness: 0 };
  const SOFA = "#cdbfab", BRASS = { color: "#b8924c", metalness: 1, roughness: 0.32 };
  const wx = -W / 2 + T; // inner face of the left wall
  const bz = -D / 2 + T; // inner face of the back wall

  return (
    <>
      <hemisphereLight args={["#fff8ee", "#8f8577", 0.55]} />
      <directionalLight position={[5, 9, 3.5]} intensity={2.6} color="#fff1dc" castShadow
        shadow-mapSize={[shadowSize, shadowSize]} shadow-bias={-0.0003} shadow-normalBias={0.025} shadow-radius={6}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 1, 22]} />
      </directionalLight>
      {/* daylight from the window */}
      <rectAreaLight position={[wx + 0.05, 1.45, 0.3]} rotation-y={Math.PI / 2} width={1.6} height={1.3} intensity={3} color="#e9f1fb" />

      <group ref={room}>
      <lineSegments ref={planLines} geometry={plan} position-y={0.012}>
        <lineBasicMaterial ref={planMat} color="#f3f4f6" transparent opacity={0.75} />
      </lineSegments>

      <mesh ref={floor} position-y={-0.06} receiveShadow visible={false}>
        <boxGeometry args={[W, 0.12, D]} />
        <meshStandardMaterial color={CLAY.floor} transparent opacity={0} roughness={0.9} />
      </mesh>
      <mesh ref={wood} position-y={0.0015} rotation-x={-Math.PI / 2} receiveShadow visible={false}>
        <planeGeometry args={[W, D]} />
        <meshStandardMaterial map={tex.floor} bumpMap={tex.floorBump} bumpScale={1.2} roughness={0.5} transparent opacity={0} />
      </mesh>

      <group ref={wallL} visible={false}>
        <mesh position={[-W / 2 + T / 2, H / 2, 0]} receiveShadow castShadow>
          <boxGeometry args={[T, H, D]} />
          <meshStandardMaterial color={CLAY.wall} map={tex.plaster} bumpMap={tex.plaster} bumpScale={0.4} roughness={0.95} />
        </mesh>
        {/* window: glass, frame, cross bar and sill */}
        <group position={[wx, 1.45, 0.3]}>
          <mesh position-x={0.004} rotation-y={Math.PI / 2}>
            <planeGeometry args={[1.6, 1.3]} />
            <meshStandardMaterial color="#cfe0ef" emissive="#dbe9f7" emissiveIntensity={0.9} roughness={0.08} metalness={0.2} />
          </mesh>
          {[0.68, -0.68].map(y => (
            <mesh key={y} position={[0.03, y, 0]} castShadow><boxGeometry args={[0.06, 0.07, 1.72]} /><meshStandardMaterial color="#f4f1ea" roughness={0.5} /></mesh>
          ))}
          {[-0.83, 0.83, 0].map(z => (
            <mesh key={z} position={[0.03, 0, z]} castShadow><boxGeometry args={[0.06, 1.3, z === 0 ? 0.035 : 0.07]} /><meshStandardMaterial color="#f4f1ea" roughness={0.5} /></mesh>
          ))}
          <mesh position={[0.03, 0, 0]}><boxGeometry args={[0.05, 0.035, 1.6]} /><meshStandardMaterial color="#f4f1ea" roughness={0.5} /></mesh>
          <mesh position={[0.08, -0.72, 0]} castShadow receiveShadow><boxGeometry args={[0.16, 0.04, 1.84]} /><meshStandardMaterial color="#ece7dd" roughness={0.4} /></mesh>
        </group>
        <mesh position={[wx + 0.008, 0.05, 0]} receiveShadow><boxGeometry args={[0.016, 0.1, D]} /><meshStandardMaterial color="#f2efe8" roughness={0.45} /></mesh>
      </group>
      <group ref={wallB} visible={false}>
        <mesh position={[T / 2, H / 2, -D / 2 + T / 2]} receiveShadow castShadow>
          <boxGeometry args={[W - T, H, T]} />
          <meshStandardMaterial ref={backMat} color={CLAY.wall} map={tex.plaster} bumpMap={tex.plaster} bumpScale={0.4} roughness={0.95} />
        </mesh>
        <mesh position={[T / 2, 0.05, bz + 0.008]} receiveShadow><boxGeometry args={[W - T, 0.1, 0.016]} /><meshStandardMaterial color="#f2efe8" roughness={0.45} /></mesh>
        {/* a framed picture above the sofa */}
        <group position={[0.3, 1.62, bz]}>
          <mesh position-z={0.02} castShadow><boxGeometry args={[1.2, 0.8, 0.04]} /><meshStandardMaterial color="#2a2622" roughness={0.5} /></mesh>
          <mesh position-z={0.041}><planeGeometry args={[1.1, 0.7]} /><meshStandardMaterial color="#f7f3ea" roughness={0.9} /></mesh>
          <mesh position-z={0.042}><planeGeometry args={[0.94, 0.56]} /><meshStandardMaterial map={tex.art} roughness={0.75} /></mesh>
        </group>
      </group>

      {/* rug */}
      <group ref={item(0)} visible={false}>
        <RoundedBox args={[2.7, 0.03, 1.8]} radius={0.012} position={[0.3, 0.018, 0.45]} receiveShadow>
          <meshStandardMaterial map={tex.rug} bumpMap={tex.rug} bumpScale={1.5} roughness={1} />
        </RoundedBox>
      </group>

      {/* sofa with cushions */}
      <group ref={item(1)} visible={false}>
        <group position={[0.3, 0, -1.38]}>
          <RoundedBox args={[2.5, 0.34, 0.95]} radius={0.07} position={[0, 0.27, 0]} castShadow receiveShadow>
            <meshStandardMaterial color={SOFA} {...fabric} />
          </RoundedBox>
          <RoundedBox args={[2.5, 0.62, 0.24]} radius={0.08} position={[0, 0.55, -0.355]} castShadow receiveShadow>
            <meshStandardMaterial color={SOFA} {...fabric} />
          </RoundedBox>
          {[-1.14, 1.14].map(x => (
            <RoundedBox key={x} args={[0.22, 0.5, 0.95]} radius={0.08} position={[x, 0.42, 0]} castShadow receiveShadow>
              <meshStandardMaterial color={SOFA} {...fabric} />
            </RoundedBox>
          ))}
          {[-0.56, 0.56].map(x => (
            <RoundedBox key={x} args={[1.02, 0.16, 0.66]} radius={0.06} position={[x, 0.5, 0.1]} castShadow receiveShadow>
              <meshStandardMaterial color="#d6c9b6" {...fabric} />
            </RoundedBox>
          ))}
          {([[-0.78, "#a98749", 0.12], [0.8, "#6f7d68", -0.1], [-0.42, "#e9e1d2", 0.05]] as const).map(([x, c, rz]) => (
            <RoundedBox key={x} args={[0.46, 0.42, 0.14]} radius={0.06} position={[x, 0.78, -0.17]} rotation={[-0.28, 0, rz]} castShadow receiveShadow>
              <meshStandardMaterial color={c} {...fabric} />
            </RoundedBox>
          ))}
          {[-1.1, 1.1].flatMap(x => [-0.36, 0.36].map(z => (
            <mesh key={`${x}${z}`} position={[x, 0.05, z]} castShadow>
              <cylinderGeometry args={[0.03, 0.022, 0.1, 12]} />
              <meshStandardMaterial map={tex.walnut} roughness={0.5} />
            </mesh>
          )))}
        </group>
      </group>

      {/* coffee table with books and a vase */}
      <group ref={item(2)} visible={false}>
        <group position={[0.3, 0, 0.45]}>
          <mesh position-y={0.38} castShadow receiveShadow>
            <cylinderGeometry args={[0.5, 0.5, 0.045, 64]} />
            <meshStandardMaterial map={tex.walnut} roughness={0.35} metalness={0} />
          </mesh>
          {[0, 1, 2].map(i => {
            const a = (i / 3) * Math.PI * 2 + 0.5;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.34, 0.18, Math.sin(a) * 0.34]} castShadow>
                <cylinderGeometry args={[0.022, 0.016, 0.36, 12]} />
                <meshStandardMaterial {...BRASS} />
              </mesh>
            );
          })}
          <mesh position={[-0.12, 0.425, 0.06]} rotation-y={0.3} castShadow receiveShadow><boxGeometry args={[0.34, 0.045, 0.24]} /><meshStandardMaterial color="#2f3a33" roughness={0.7} /></mesh>
          <mesh position={[-0.1, 0.465, 0.05]} rotation-y={0.15} castShadow receiveShadow><boxGeometry args={[0.28, 0.035, 0.2]} /><meshStandardMaterial color="#d9cdb7" roughness={0.7} /></mesh>
          <mesh position={[0.2, 0.49, -0.12]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 0.18, 24]} />
            <meshStandardMaterial color="#efe9de" roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* floor lamp, brass */}
      <group ref={item(3)} visible={false}>
        <group position={[-1.95, 0, -1.4]}>
          <mesh position-y={0.015} castShadow>
            <cylinderGeometry args={[0.18, 0.2, 0.03, 32]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          <mesh position-y={0.78} castShadow>
            <cylinderGeometry args={[0.014, 0.014, 1.5, 12]} />
            <meshStandardMaterial {...BRASS} />
          </mesh>
          <mesh position-y={1.62} castShadow>
            <cylinderGeometry args={[0.15, 0.24, 0.3, 40, 1, true]} />
            <meshStandardMaterial ref={shade} color="#f1e8d8" map={tex.weave} emissive="#ffc98a" emissiveIntensity={0} side={THREE.DoubleSide} roughness={0.9} />
          </mesh>
          <pointLight ref={glow} position-y={1.5} color="#ffca8f" intensity={0} distance={4.5} decay={2} />
        </group>
      </group>

      {/* plant in a ceramic pot */}
      <group ref={item(4)} visible={false}>
        <group position={[2.05, 0, -1.45]}>
          <mesh position-y={0.2} castShadow receiveShadow>
            <cylinderGeometry args={[0.2, 0.15, 0.4, 40]} />
            <meshStandardMaterial color="#e6ddd0" roughness={0.35} />
          </mesh>
          <mesh position-y={0.39}><cylinderGeometry args={[0.185, 0.185, 0.01, 32]} /><meshStandardMaterial color="#3b2c20" roughness={1} /></mesh>
          <mesh position-y={0.8} castShadow><cylinderGeometry args={[0.012, 0.016, 0.85, 8]} /><meshStandardMaterial color="#5b4a32" roughness={0.9} /></mesh>
          {leaves.map((l, i) => (
            <group key={i} position={l.p} rotation={l.rot}>
              <mesh position-x={0.13 * l.s} scale={[0.17 * l.s, 0.012, 0.065 * l.s]} castShadow>
                <sphereGeometry args={[1, 16, 8]} />
                <meshStandardMaterial color={l.c} roughness={0.55} side={THREE.DoubleSide} />
              </mesh>
            </group>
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
      orthographic frameloop="demand"
      shadows="percentage"
      dpr={[1, props.small ? 1.5 : 2]}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.95 }}
      camera={{ position: [8, 7.2, 8], near: 0.1, far: 60, zoom: 60 }}
      onCreated={() => RectAreaLightUniformsLib.init()}
    >
      <Scene {...props} />
    </Canvas>
  );
}
