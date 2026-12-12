import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Pause, Play, RotateCcw, Layers } from "lucide-react";

interface HeroScene3DProps {
  onJumpToLab: () => void;
}

function ridgeElevation(x: number, z: number): number {
  const peak1 = 1.65 * Math.exp(-((x + 1.4) ** 2 * 0.28 + (z + 0.6) ** 2 * 0.32));
  const peak2 = 2.05 * Math.exp(-((x - 0.8) ** 2 * 0.24 + (z + 0.9) ** 2 * 0.28));
  const peak3 = 1.35 * Math.exp(-((x - 2.3) ** 2 * 0.35 + (z - 0.5) ** 2 * 0.35));
  const ridges =
    0.34 * Math.sin(x * 1.3 + z * 0.6) * Math.cos(z * 1.15 - x * 0.4) +
    0.18 * Math.sin(x * 2.7 - z * 2.1);
  return Math.max(-0.25, peak1 + peak2 + peak3 + ridges - 0.65);
}

function buildCyberKoi(): {
  group: THREE.Group;
  segments: THREE.Mesh[];
  tail: THREE.Group;
  fins: THREE.Mesh[];
} {
  const group = new THREE.Group();
  const segments: THREE.Mesh[] = [];
  const fins: THREE.Mesh[] = [];

  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    emissive: 0x0c4a6e,
    emissiveIntensity: 0.45,
    metalness: 0.55,
    roughness: 0.25,
    flatShading: true,
  });

  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4b475,
    emissive: 0x854d0e,
    emissiveIntensity: 0.35,
    metalness: 0.7,
    roughness: 0.25,
    flatShading: true,
  });

  const finMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });

  const radii = [0.16, 0.21, 0.22, 0.18, 0.13, 0.085, 0.05];
  radii.forEach((r, idx) => {
    const segGeo = new THREE.OctahedronGeometry(r, 1);
    segGeo.scale(1.15, 0.82, 1.35);
    const mesh = new THREE.Mesh(segGeo, idx === 1 || idx === 3 ? goldTrimMat : bodyMat);
    mesh.position.z = -idx * 0.21;
    segments.push(mesh);
    group.add(mesh);
  });

  // Pectoral fins
  const finGeo = new THREE.BufferGeometry();
  const finVerts = new Float32Array([
    0, 0, 0.1,
    0.45, -0.05, -0.22,
    0.18, -0.02, -0.35,
  ]);
  finGeo.setAttribute("position", new THREE.BufferAttribute(finVerts, 3));
  finGeo.computeVertexNormals();

  const rightFin = new THREE.Mesh(finGeo, finMat);
  rightFin.position.set(0.14, -0.03, -0.25);
  fins.push(rightFin);
  group.add(rightFin);

  const leftFin = new THREE.Mesh(finGeo, finMat);
  leftFin.scale.x = -1;
  leftFin.position.set(-0.14, -0.03, -0.25);
  fins.push(leftFin);
  group.add(leftFin);

  // Dorsal crest
  const dorsalGeo = new THREE.BufferGeometry();
  const dorsalVerts = new Float32Array([
    0, 0.14, -0.2,
    0, 0.34, -0.52,
    0, 0.1, -0.85,
  ]);
  dorsalGeo.setAttribute("position", new THREE.BufferAttribute(dorsalVerts, 3));
  dorsalGeo.computeVertexNormals();
  const dorsal = new THREE.Mesh(dorsalGeo, finMat);
  group.add(dorsal);

  // Tail fin
  const tail = new THREE.Group();
  tail.position.z = -1.32;
  const tailGeo = new THREE.BufferGeometry();
  const tailVerts = new Float32Array([
    0, 0, 0,
    0.04, 0.32, -0.45,
    0, 0.04, -0.24,
    0, 0, 0,
    0, -0.04, -0.24,
    -0.04, -0.3, -0.45,
  ]);
  tailGeo.setAttribute("position", new THREE.BufferAttribute(tailVerts, 3));
  tailGeo.computeVertexNormals();
  const tailMesh = new THREE.Mesh(tailGeo, finMat);
  tail.add(tailMesh);
  group.add(tail);

  return { group, segments, tail, fins };
}

export function HeroScene3D({ onJumpToLab }: HeroScene3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const wireframeRef = useRef(false);
  const resetCamRef = useRef<(() => void) | null>(null);
  const toggleWireframeRef = useRef<(() => void) | null>(null);

  const [paused, setPaused] = useState(false);
  const [wireframeOnly, setWireframeOnly] = useState(false);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      pausedRef.current = true;
      setPaused(true);
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 460;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b14, 0.065);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    const defaultPos = new THREE.Vector3(4.9, 3.1, 6.2);
    camera.position.copy(defaultPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.42;
    controls.target.set(0, 0.55, 0);

    resetCamRef.current = () => {
      camera.position.copy(defaultPos);
      controls.target.set(0, 0.55, 0);
      controls.update();
    };

    // Lighting
    scene.add(new THREE.AmbientLight(0x94a3b8, 0.65));
    const keyLight = new THREE.DirectionalLight(0x38bdf8, 2.2);
    keyLight.position.set(5, 7, 4);
    scene.add(keyLight);

    const goldLight = new THREE.PointLight(0xd4b475, 4.5, 16);
    goldLight.position.set(-3.2, 3.4, 2.5);
    scene.add(goldLight);

    const rimLight = new THREE.DirectionalLight(0x6366f1, 1.1);
    rimLight.position.set(-6, 3, -5);
    scene.add(rimLight);

    // 1. Procedural Front Range Terrain (Denver homage)
    const terrainGeo = new THREE.PlaneGeometry(9.5, 7.5, 52, 42);
    terrainGeo.rotateX(-Math.PI / 2);
    const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, ridgeElevation(x, z));
    }
    terrainGeo.computeVertexNormals();

    const terrainSolidMat = new THREE.MeshStandardMaterial({
      color: 0x0d1526,
      metalness: 0.45,
      roughness: 0.72,
      flatShading: true,
      polygonOffset: true,
      polygonOffsetFactor: 1,
      polygonOffsetUnits: 1,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainSolidMat);
    scene.add(terrainMesh);

    const terrainWireMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const terrainWire = new THREE.Mesh(terrainGeo, terrainWireMat);
    scene.add(terrainWire);

    toggleWireframeRef.current = () => {
      const next = !wireframeRef.current;
      wireframeRef.current = next;
      terrainMesh.visible = !next;
      terrainWireMat.opacity = next ? 0.55 : 0.24;
      setWireframeOnly(next);
    };

    // 2. Neural / Latent Constellation hovering above the ridge
    const constellationGroup = new THREE.Group();
    const nodePositions: THREE.Vector3[] = [];
    const nodeCount = 24;
    for (let i = 0; i < nodeCount; i++) {
      const angle = (i / nodeCount) * Math.PI * 2;
      const radius = 1.65 + (i % 3) * 0.78;
      const y = 1.75 + Math.sin(i * 1.4) * 0.55;
      nodePositions.push(new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius * 0.85));
    }

    const nodeGeo = new THREE.SphereGeometry(0.055, 12, 12);
    const cyanNodeMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const goldNodeMat = new THREE.MeshBasicMaterial({ color: 0xd4b475 });

    const nodeMeshes: THREE.Mesh[] = [];
    nodePositions.forEach((p, idx) => {
      const m = new THREE.Mesh(nodeGeo, idx % 4 === 0 ? goldNodeMat : cyanNodeMat);
      m.position.copy(p);
      nodeMeshes.push(m);
      constellationGroup.add(m);
    });

    const linePositions: number[] = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 2.25) {
          linePositions.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }
    const edgeGeo = new THREE.BufferGeometry();
    edgeGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePositions, 3));
    const edgeMat = new THREE.LineBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.22,
    });
    constellationGroup.add(new THREE.LineSegments(edgeGeo, edgeMat));
    scene.add(constellationGroup);

    // 3. Orbiting Cyber-Koi (GitHub koi homage in 3D)
    const koi = buildCyberKoi();
    koi.group.scale.setScalar(0.95);
    scene.add(koi.group);

    // Subtle atmospheric star/telemetry particles
    const starCount = 160;
    const starPositions = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 16;
      starPositions[i * 3 + 1] = Math.random() * 6.5 - 0.5;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 14;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xbae6fd,
      size: 0.045,
      transparent: true,
      opacity: 0.55,
    });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    let rafId = 0;
    let simTime = 0;
    let lastTimestamp = performance.now();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.max(0, Math.min((now - lastTimestamp) / 1000, 0.05));
      lastTimestamp = now;

      if (!pausedRef.current) {
        simTime += dt;

        // Orbit the 3D Koi on a smooth figure-8 / elliptical trajectory above the ridge
        const t = simTime * 0.65;
        const nextT = t + 0.03;
        const pos = new THREE.Vector3(
          Math.sin(t) * 2.55,
          2.05 + Math.sin(t * 2) * 0.26,
          Math.cos(t) * 1.75
        );
        const look = new THREE.Vector3(
          Math.sin(nextT) * 2.55,
          2.05 + Math.sin(nextT * 2) * 0.26,
          Math.cos(nextT) * 1.75
        );
        koi.group.position.copy(pos);
        koi.group.lookAt(look);

        // Undulate koi body segments & tail
        koi.segments.forEach((seg, idx) => {
          seg.position.x = Math.sin(simTime * 5.2 - idx * 0.55) * (0.015 * idx);
        });
        koi.tail.rotation.y = Math.sin(simTime * 5.2 - 3.2) * 0.38;
        koi.fins.forEach((fin, idx) => {
          fin.rotation.z = Math.sin(simTime * 3.8 + idx * Math.PI) * 0.14;
        });

        constellationGroup.rotation.y = simTime * 0.06;
        stars.rotation.y = -simTime * 0.02;
      }

      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = entry.contentRect.width;
        const h = entry.contentRect.height;
        if (w > 0 && h > 0) {
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      controls.dispose();
      terrainGeo.dispose();
      terrainSolidMat.dispose();
      terrainWireMat.dispose();
      nodeGeo.dispose();
      cyanNodeMat.dispose();
      goldNodeMat.dispose();
      edgeGeo.dispose();
      edgeMat.dispose();
      starGeo.dispose();
      starMat.dispose();
      koi.group.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleTogglePause = () => {
    const next = !paused;
    pausedRef.current = next;
    setPaused(next);
  };

  if (webglError) {
    return (
      <div className="glass-panel flex h-[380px] w-full flex-col items-center justify-center rounded-2xl p-6 text-center sm:h-[460px]">
        <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
          3D Viewport // Fallback Mode
        </p>
        <p className="mt-2 max-w-sm text-sm text-[#94A3B8]">
          WebGL rendering is unavailable in this environment. Explore the interactive system summaries and architecture details below.
        </p>
        <button
          type="button"
          onClick={onJumpToLab}
          className="mt-4 rounded-lg border border-[#38BDF8]/40 bg-[#38BDF8]/10 px-4 py-2 font-mono text-xs text-[#38BDF8] hover:bg-[#38BDF8]/20"
        >
          Jump to 3D Lab Specs
        </button>
      </div>
    );
  }

  return (
    <div className="glass-panel relative h-[380px] w-full overflow-hidden rounded-2xl sm:h-[460px]">
      {/* Top Telemetry Overlay */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2 rounded-full border border-slate-700/60 bg-[#070B14]/80 px-3 py-1 backdrop-blur-md">
          <span className="h-2 w-2 rounded-full bg-[#38BDF8]" />
          <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">
            FRONT_RANGE_MESH + CYBER_KOI.3D
          </span>
        </div>
        <span className="hidden rounded-full border border-slate-700/60 bg-[#070B14]/80 px-2.5 py-1 font-mono text-[10px] text-[#D4B475] backdrop-blur-md sm:inline-block">
          DRAG TO ORBIT
        </span>
      </div>

      {/* Three.js Canvas Mount */}
      <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

      {/* Bottom Controls HUD */}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#070B14]/80 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-1.5 font-mono text-[11px] text-slate-400">
          <span className="text-[#D4B475]">DENVER</span>
          <span>→</span>
          <span className="text-[#38BDF8]">LATENT SPACE</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleTogglePause}
            aria-label={paused ? "Resume 3D animation" : "Pause 3D animation"}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700/80 bg-[#0D1526] px-2.5 py-1 font-mono text-[11px] text-slate-200 transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
          >
            {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
            <span>{paused ? "Play" : "Pause"}</span>
          </button>
          <button
            type="button"
            onClick={() => toggleWireframeRef.current?.()}
            aria-label="Toggle terrain wireframe"
            className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] transition ${
              wireframeOnly
                ? "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#38BDF8]"
                : "border-slate-700/80 bg-[#0D1526] text-slate-200 hover:border-[#38BDF8]/50"
            }`}
          >
            <Layers className="h-3 w-3" />
            <span>Wire</span>
          </button>
          <button
            type="button"
            onClick={() => resetCamRef.current?.()}
            aria-label="Reset camera view"
            className="inline-flex items-center gap-1 rounded-md border border-slate-700/80 bg-[#0D1526] px-2 py-1 font-mono text-[11px] text-slate-200 transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
}
