"use client";
// The opening's scene (Opening.tsx): a real complex, the one our digital-twin demo is built on (the model is that
// project's public/models/complex.glb, copied here on 2026-12-07 at the owner's request; two towers on a podium
// with a roof court, and an annex).
// It is dressed as that demo dresses it (rooms behind the glass, the podium's cladding, the street, trees, cars and
// people round it), so it looks the same here as there.
//   on arrival   a slow disc of dust in the dark falls together into the complex, drawn in points of light. The
//                points come from a small file of their own (public/models/complex-points.bin, made by
//                blender/complex_points.py), so this starts at once, before the model has been downloaded.
//   scrolling    `story` (0..1, the page's progress down the opening's track) raises the solid, lit model through
//                the light (0.22-0.62) and brings the camera in and round (0.3-1). Back at the very top the
//                light scatters into the dust it came from (0-0.14), and gathers again on the way down.
// It stands on the shared turntable, front to the camera: it leans a little toward the mouse and can be dragged round.
// The model is lit here (a sun with soft shadows, and the sky over Ulaanbaatar to reflect); nothing is baked.
// Phones draw fewer points and no shadows. Under reduced motion it is the finished model, still.
// Loaded only through Opening (dynamic import), so three.js stays out of the page's first load.
import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { easeInOut, seg } from "./hooks";
import { useTurntable } from "./turntable";
import { interiorGlass, interiorTime } from "./complex/interiorGlass";
import { dressPodium } from "./complex/podiumDressing";
import { dressVegetation, useWind } from "./complex/vegetation";
import { fixPeople, shiftWalkers, usePeopleMotion } from "./complex/people";
import { dressStreet } from "./complex/streetPhotos";

const MODEL = "/models/complex.glb", POINTS = "/models/complex-points.bin", SKY = "/img/ub-sphere-1k.jpg";
const PODIUM_DETAIL = "/models/blocks/A-detail.glb", PODIUM_GLASS = "/models/blocks/A-glass.glb", ANNEX_DETAIL = "/models/blocks/D-detail.glb";
const SURROUNDINGS = "/models/blocks/environment.glb";
const S = 0.04;                        // model scale: 25 m to one scene unit
const CENTRE = [1.5, 0, 0];            // the middle of the towers and podium (metres), put on the turntable's axis; the annex stands off to one side
const TOP = 56;                        // metres: just over the towers' roofs
const GATHER = 3.8;                    // seconds the light takes to gather
const SCRUB = 0.14;                    // the part of the track, from its top, over which the scroll gathers or scatters the light
const YAW = 2.25;                      // the turn it stands at (owner's reference view): the podium's curved front toward the camera, a tower either side, the parking in front, the annex behind on the right
// the camera's stations: position x, y, z and the point looked at (x, y). On a wide screen both look to the left
// of the complex, which puts it right of centre and leaves the lower left for the headline.
const FAR = [0.6, 4.3, 10.2, -2.0, 0.95], CLOSE = [2.2, 3.4, 7.4, -1.5, 0.95];
const FAR_TALL = [0.5, 4.6, 14.5, 0, 0.3], CLOSE_TALL = [1.4, 4.0, 11.5, 0, 0.5];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

type Planes = { solid: THREE.Plane };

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
    uniforms: { uGather: { value: 0 }, uTime: { value: 0 }, uRise: { value: -10 }, uSize: { value: 1 }, uMouse: { value: new THREE.Vector3(9, 9, 1) } },
    vertexShader: `
      attribute vec3 aFrom; attribute float aSeed;
      uniform float uGather, uTime, uRise, uSize;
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
        // below uRise the light has become the building
        vA = (0.35 + 0.65 * k) * step(uRise, position.y) * (0.75 + 0.25 * sin(uTime * 1.7 + aSeed * 90.0));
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

// ---- the model itself, dressed as the digital-twin demo dresses it ----
// (the helpers in ./complex are that project's own, copied with the models: glass that shows rooms behind it,
// the podium's folded cladding and roof-court surfaces, leaves in the wind, the people's walk cycles, the
// photographed street surfaces). Left out on purpose: the media screen's slides and the name signs' logo, since
// this page does not name the complex.
const FRAME_METALS = new Set(["A Frame Metal", "Dark Metal PodiumAO"]);
const GLASS: Record<string, [string, number]> = { Glass: ["#0E2E5E", 0.12], "Glass Shopfront": ["#16222F", 0.06] };
const draco = (loader: GLTFLoader) => { const d = new DRACOLoader(); d.setDecoderPath("/draco/"); loader.setDRACOLoader(d); };
const aluminium = (m: THREE.MeshStandardMaterial) => { m.color.set("#3A3F44"); m.metalness = 0.85; m.roughness = 0.42; m.envMapIntensity = 1.2; };
const materials = (mesh: THREE.Mesh) => (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.MeshStandardMaterial[];
// what has not risen yet is not there, and casts nothing
const clip = (root: THREE.Object3D, planes: Planes) => root.traverse(o => {
  if ((o as THREE.Mesh).isMesh) for (const m of materials(o as THREE.Mesh)) { m.clippingPlanes = [planes.solid]; m.clipShadows = true; }
});

type Part = { planes: Planes; shadows: boolean };

function Shell({ planes, shadows, people, onReady }: Part & { people: boolean; onReady: () => void }) {
  const gltf = useLoader(GLTFLoader, MODEL, draco);
  const gl = useThree(x => x.gl), scene = useThree(x => x.scene), camera = useThree(x => x.camera);
  usePeopleMotion(people ? gltf.scene : null, gltf.animations);
  useMemo(() => {
    const root = gltf.scene;
    const cars = root.getObjectByName("Cars");
    if (cars) cars.visible = false; // the parked cars come with the surroundings
    root.traverse(o => {
      if (!people && o.name.startsWith("RG_Person")) o.visible = false; // unanimated they would stand frozen
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) o.frustumCulled = false;
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.castShadow = mesh.receiveShadow = shadows;
      for (const m of materials(mesh)) {
        // the podium's baked occlusion is black over most of its outer walls, so it is left off; its window
        // frames are dark anodised aluminium; its glass deep blue and glossy, so the sky shows in it
        if (m.name.endsWith("PodiumAO")) m.aoMap = null;
        if (FRAME_METALS.has(m.name)) aluminium(m);
        const g = GLASS[m.name];
        if (g) { m.color.set(g[0]); m.roughness = g[1]; m.metalness = 0; }
      }
    });
    dressPodium(root);
    dressVegetation(root);
    // glass that shows what is behind it: offices in the podium and the annex, homes in the towers
    const office = interiorGlass("office"), home = interiorGlass("home");
    const reglaze = (name: string, test: (material: string) => boolean, glass: THREE.Material) => root.getObjectByName(name)?.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh && !Array.isArray(mesh.material) && test(mesh.material.name)) mesh.material = glass;
    });
    reglaze("Podium", n => n === "Glass Shopfront" || n === "Glass", office);
    reglaze("Annex", n => n === "D Glass", office);
    for (const tower of ["Tower_B", "Tower_C", "Tower B", "Tower C"]) reglaze(tower, n => n.startsWith("TB Glass"), home);
    // the street corner's media screen shows the project's own slides in the demo; here it is a dark panel
    root.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (mesh.isMesh) for (const m of materials(mesh)) if (m.name === "Media Screen") { m.map = null; m.emissiveMap = null; m.color.set("#14181d"); m.emissive.set("#000000"); m.roughness = 0.15; }
    });
    fixPeople(root);
    clip(root, planes);
  }, [gltf, planes, shadows, people]);
  // Have every texture uploaded and every shader built before the building starts to rise, so none of that work
  // lands inside the animation.
  useEffect(() => {
    let live = true, id = 0;
    gl.compileAsync(scene, camera).catch(() => {}).then(() => { if (live) id = requestAnimationFrame(onReady); });
    return () => { live = false; cancelAnimationFrame(id); };
  }, [gltf, gl, scene, camera, onReady]);
  return <primitive object={gltf.scene} />;
}

// Facade detail kept in files of their own in the demo project: the podium's framed windows and canopies, the
// panes of its curtain walls, and the annex's plinth, bands, canopy and roof plant.
function Detail({ url, planes, shadows }: Part & { url: string }) {
  const gltf = useLoader(GLTFLoader, url, draco);
  useMemo(() => {
    const glass = url === PODIUM_GLASS ? interiorGlass("office") : null;
    gltf.scene.traverse(o => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      if (glass) { mesh.material = glass; return; }
      mesh.castShadow = mesh.receiveShadow = shadows;
      for (const m of materials(mesh)) if (FRAME_METALS.has(m.name)) aluminium(m);
    });
    clip(gltf.scene, planes);
  }, [gltf, url, planes, shadows]);
  return <primitive object={gltf.scene} />;
}

// Everything round the buildings (the demo's environment model): ground, streets, parking with cars, trees,
// hedges, street furniture and people. Same frame as the complex, so it needs no offset. About 6 MB: it is
// asked for only once the buildings are in, compiled off screen, then shown.
const GROUND: Record<string, string> = {
  "Env Asphalt": "#5A5E63", "Env Street Asphalt": "#4A4E53", "Env Pavers": "#D6D3CC", "Env Sidewalk": "#CFCDC8", "Env Concrete": "#D9D6D0", "Env Lawn": "#7FA35A",
};
// street trees whose crowns ran into a facade: moved clear along the street (x, z in metres) and scaled; 0 removes
const TREE_FIX: Record<string, [number, number, number]> = {
  Env_Tree_04: [-1.95, 0, 1], Env_Tree_04001: [0, -2.7, 1], Env_Tree_05: [0, -2.7, 0.72], Env_Tree_06: [0, -2.2, 1], Env_Tree_06001: [0, -0.45, 1],
  Env_Tree_07: [0, -1.2, 1], Env_Tree_09: [1.7, 0, 1], Env_Tree_14: [0.95, 0, 1], Env_Tree_15: [1.7, 0, 1], Env_Tree_17: [0, 0.45, 1],
  Env_Tree_20: [0.45, 0, 1], Env_Tree_21: [1.2, 0, 1], Env_Tree_22: [1.45, 0, 1], Env_Tree_23: [1.45, 0, 1], Env_Tree_24: [1.2, 0, 1], Env_Tree_08: [0, 0, 0],
};

function Surroundings({ planes, shadows }: Part) {
  const gltf = useLoader(GLTFLoader, SURROUNDINGS, draco);
  const gl = useThree(x => x.gl), world = useThree(x => x.scene), camera = useThree(x => x.camera), invalidate = useThree(x => x.invalidate);
  const [shown, setShown] = useState(false);
  usePeopleMotion(gltf.scene, gltf.animations);
  useWind();
  useMemo(() => {
    const root = gltf.scene, size = new THREE.Vector3();
    shiftWalkers(root);
    dressVegetation(root);
    for (const [name, [dx, dz, k]] of Object.entries(TREE_FIX)) {
      const tree = root.getObjectByName(name);
      if (!tree || tree.userData.cleared) continue;
      tree.userData.cleared = true;
      if (k === 0) tree.visible = false;
      tree.position.x += dx; tree.position.z += dz; tree.scale.multiplyScalar(k || 1);
    }
    fixPeople(root);
    root.traverse(o => {
      // no street benches (as in the demo), and not the big lawn laid under the whole site: on a black stage it reads as a field
      if (/^Env_Bench/.test(o.name) || o.name === "Env_Grass_Underlay") o.visible = false;
      if ((o as THREE.SkinnedMesh).isSkinnedMesh) o.frustumCulled = false;
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.receiveShadow = shadows;
      // people and small street furniture do not cast: their shadows are a few pixels and cost a pass each
      if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
      mesh.castShadow = shadows && !(o as THREE.SkinnedMesh).isSkinnedMesh && (mesh.geometry.boundingSphere?.radius ?? 0) * Math.max(...o.getWorldScale(size).toArray()) > 1.5;
      for (const m of materials(mesh)) {
        const base = m.name.replace(/\.\d{3}$/, "");
        dressStreet(m, base, gl.capabilities.getMaxAnisotropy());
        const colour = GROUND[base];
        if (colour && !m.map) m.color.set(colour);
      }
    });
    clip(root, planes);
  }, [gltf, gl, planes, shadows]);
  useEffect(() => {
    let live = true;
    gl.compileAsync(gltf.scene, camera, world).catch(() => {}).then(() => { if (live) { setShown(true); invalidate(); } });
    return () => { live = false; };
  }, [gltf, gl, camera, world, invalidate]);
  return <primitive object={gltf.scene} visible={shown} />;
}

// the sky over the city, to light the model softly and to show in its glass
function Sky({ intensity }: { intensity: number }) {
  const gl = useThree(x => x.gl), scene = useThree(x => x.scene), invalidate = useThree(x => x.invalidate);
  useEffect(() => {
    let target: THREE.WebGLRenderTarget | undefined, gone = false;
    const pmrem = new THREE.PMREMGenerator(gl);
    new THREE.TextureLoader().load(SKY, tex => {
      if (gone) { tex.dispose(); return; }
      tex.mapping = THREE.EquirectangularReflectionMapping; tex.colorSpace = THREE.SRGBColorSpace;
      target = pmrem.fromEquirectangular(tex);
      tex.dispose();
      scene.environment = target.texture; scene.environmentIntensity = intensity;
      invalidate();
    });
    return () => { gone = true; scene.environment = null; target?.dispose(); pmrem.dispose(); };
  }, [gl, scene, invalidate, intensity]);
  return null;
}

function Complex({ reduced, small, story }: Omit<Props, "active">) {
  const [planes] = useState<Planes>(() => ({ solid: new THREE.Plane(new THREE.Vector3(0, -1, 0), 0) })); // keeps what is below the rising height
  const [cloud, setCloud] = useState<ReturnType<typeof makeCloud> | null>(null);
  useEffect(() => {
    let made: ReturnType<typeof makeCloud> | undefined, gone = false;
    fetch(POINTS).then(r => r.arrayBuffer()).then(b => { if (!gone) { made = makeCloud(b, small); setCloud(made); } }).catch(() => {});
    return () => { gone = true; made?.dispose(); };
  }, [small]);

  const { spin, tilt, step } = useTurntable(reduced, YAW);
  const camera = useThree(x => x.camera), size = useThree(x => x.size), dpr = useThree(x => x.viewport.dpr), invalidate = useThree(x => x.invalidate);
  const st = useRef({ p: 0, gather: 0, loaded: false, scrubbed: false, mx: 9, my: 9, ux: 9, uy: 9 });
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
  const [inPlace, setInPlace] = useState(false);
  const ready = useCallback(() => { st.current.loaded = true; setInPlace(true); invalidate(); }, [invalidate]);

  useFrame((_, delta) => {
    const s = st.current, dt = Math.min(delta, 0.05);
    interiorTime.value += dt; // the rooms behind the glass keep their own time
    s.p = reduced ? 1 : s.p + (story.current - s.p) * (1 - Math.exp(-5 * dt));
    // The light gathers by itself on arrival, once its points are in. After the page has been scrolled into the
    // opening, the top of the track belongs to the dust: coming back up to it lets the building fall apart into
    // the turning disc again, and scrolling down gathers it once more.
    if (s.p > SCRUB) s.scrubbed = true;
    if (cloud) s.gather = reduced ? 1 : s.scrubbed ? s.gather + (seg(s.p, 0.01, SCRUB) - s.gather) * (1 - Math.exp(-3.2 * dt)) : Math.min(1, s.gather + dt / GATHER);
    const rise = s.loaded ? easeInOut(seg(s.p, 0.22, 0.62)) : 0, h = -1.5 + (TOP + 3) * rise;
    planes.solid.constant = h * S;
    if (cloud) {
      const u = cloud.mat.uniforms;
      u.uGather.value = s.gather; u.uTime.value += dt;
      u.uRise.value = rise >= 1 ? 1e4 : h;
      u.uSize.value = size.height * dpr * 0.019;
      // the parting follows the mouse a moment behind, and lets go when the mouse leaves the stage
      if (s.mx > 2 || s.ux > 2) { s.ux = s.mx; s.uy = s.my; } else { const e = 1 - Math.exp(-9 * dt); s.ux += (s.mx - s.ux) * e; s.uy += (s.my - s.uy) * e; }
      (u.uMouse.value as THREE.Vector3).set(s.ux, s.uy, size.width / size.height);
      cloud.points.visible = rise < 1;
    }
    const k = easeInOut(seg(s.p, 0.3, 1));
    const wide = size.width > size.height * 1.15; // on a tall screen the complex stands in the middle, further off
    const A = wide ? FAR : FAR_TALL, B = wide ? CLOSE : CLOSE_TALL;
    camera.position.set(mix(A[0], B[0], k), mix(A[1], B[1], k), mix(A[2], B[2], k));
    camera.lookAt(mix(A[3], B[3], k), mix(A[4], B[4], k), 0);
    step(dt, 0.04); // it barely turns by itself, so the front stays the front however long the page is left; a drag still turns it
  });

  return (
    <group ref={tilt}>
      <group ref={spin}>
        <group scale={S} position={[-CENTRE[0] * S, 0, -CENTRE[2] * S]}>
          <Suspense fallback={null}>
            <Shell planes={planes} shadows={!small} people={!small && !reduced} onReady={ready} />
            <Detail url={PODIUM_DETAIL} planes={planes} shadows={!small} />
            <Detail url={PODIUM_GLASS} planes={planes} shadows={!small} />
            <Detail url={ANNEX_DETAIL} planes={planes} shadows={!small} />
          </Suspense>
          {/* the streets, trees and cars round it: wide screens only (6 MB), and only once the buildings are in */}
          {inPlace && !small && <Suspense fallback={null}><Surroundings planes={planes} shadows /></Suspense>}
        </group>
        {cloud && <group scale={S}><primitive object={cloud.points} /></group>}
      </group>
    </group>
  );
}

type Props = {
  active: boolean; reduced: boolean; small: boolean;
  story: RefObject<number>; // the opening's scroll progress 0..1
};

export default function ComplexModel({ active, reduced, small, story }: Props) {
  return (
    <Canvas
      shadows={small ? false : "percentage"}
      dpr={[1, small ? 1.5 : 1.75]}
      frameloop={reduced ? "demand" : active ? "always" : "never"}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 30, near: 1.5, far: 40, position: [FAR[0], FAR[1], FAR[2]] }}
      onCreated={({ gl }) => { gl.localClippingEnabled = true; gl.toneMapping = THREE.NeutralToneMapping; /* the rising plane clips per material */ }}
    >
      <Sky intensity={1.15} />
      <hemisphereLight args={["#ffffff", "#59606b", 0.25]} />
      <directionalLight position={[-5, 7, 4]} intensity={3.3} color="#fff2e2" castShadow={!small}
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0003} shadow-normalBias={0.006} shadow-radius={3}>
        <orthographicCamera attach="shadow-camera" args={[-4.2, 4.2, 4.2, -4.2, 1, 26]} />
      </directionalLight>
      <Complex reduced={reduced} small={small} story={story} />
    </Canvas>
  );
}
