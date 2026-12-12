import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { Box, Compass, Pause, Play, RotateCcw, Sparkles, Waypoints, Layers } from "lucide-react";

export type LabMode = "rag" | "moim" | "pca";
type CameraPreset = "iso" | "top" | "side";

interface EngineeringLab3DProps {
  activeMode: LabMode;
  onModeChange: (mode: LabMode) => void;
}

const LAB_METADATA: Record<
  LabMode,
  {
    badge: string;
    title: string;
    projectRef: string;
    description: string;
    telemetry: { key: string; val: string }[];
    legend: { label: string; color: string }[];
  }
> = {
  rag: {
    badge: "RENDER 01 // DOCPILOT & DATA MINE",
    title: "Hybrid RAG Vector Lattice",
    projectRef: "Inspired by DocPilot & Purdue Patent RAG",
    description:
      "3D visualization of hybrid retrieval: dense FAISS vector clusters intersect sparse BM25 lexical pillars while a query probe raycasts top-K verified document chunks.",
    telemetry: [
      { key: "RETRIEVAL", val: "FAISS + BM25 (RRF)" },
      { key: "LATENCY", val: "<30s vs 2–3 hrs manual" },
      { key: "GUARDRAIL", val: "Version Conflict + Abstain" },
    ],
    legend: [
      { label: "Query Vector", color: "#F1F5F9" },
      { label: "PDF / OCR Chunks", color: "#38BDF8" },
      { label: "DOCX Tables", color: "#D4B475" },
      { label: "CSV Rate Matrix", color: "#34D399" },
    ],
  },
  moim: {
    badge: "RENDER 02 // MOIM 3D CARPOOL",
    title: "Koenigsegg Agera · 3D Cabin & Route",
    projectRef: "Inspired by MOIM (Three.js + Maps)",
    description:
      "Sculpted Koenigsegg Agera hypercar with a wraparound fighter-jet glass canopy, dual bucket seat state telemetry, swan-neck rear wing, and a parabolic campus pickup-to-dropoff route arc.",
    telemetry: [
      { key: "CHASSIS", val: "Koenigsegg Agera (WebGL)" },
      { key: "CABIN STATE", val: "Driver + Open Passenger Seat" },
      { key: "ROUTING", val: "Geodesic Campus Polyline" },
    ],
    legend: [
      { label: "Agera Canopy", color: "#38BDF8" },
      { label: "Open Passenger Seat", color: "#34D399" },
      { label: "Carbon Aero & Gold Trim", color: "#D4B475" },
      { label: "Route Arc", color: "#A78BFA" },
    ],
  },
  pca: {
    badge: "RENDER 03 // ML & LINEAR ALGEBRA",
    title: "3D PCA Eigen-Manifold",
    projectRef: "Inspired by Principal Component Analysis & ML Research",
    description:
      "Anisotropic 240-point feature cloud wrapped in a covariance ellipsoid with orthogonal Principal Component eigenvectors (PC1, PC2, PC3) highlighting variance capture.",
    telemetry: [
      { key: "PC1 VARIANCE", val: "68.4% Explained" },
      { key: "PC2 VARIANCE", val: "22.1% Explained" },
      { key: "PC3 RESIDUAL", val: "9.5% Orthogonal" },
    ],
    legend: [
      { label: "PC1 Primary Axis", color: "#D4B475" },
      { label: "PC2 Secondary Axis", color: "#38BDF8" },
      { label: "PC3 Residual Axis", color: "#94A3B8" },
      { label: "Covariance Hull", color: "#38BDF8" },
    ],
  },
};

function buildRagScene(root: THREE.Group): {
  update: (t: number) => void;
  setWireframe: (wire: boolean) => void;
} {
  const grid = new THREE.GridHelper(7, 14, 0x1e3a5f, 0x0f172a);
  grid.position.y = -1.6;
  root.add(grid);

  const wireBox = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(5.2, 3.2, 5.2)),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.22 })
  );
  root.add(wireBox);

  // Query Probe in center
  const queryGeo = new THREE.OctahedronGeometry(0.28, 0);
  const queryMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.9,
    flatShading: true,
  });
  const queryProbe = new THREE.Mesh(queryGeo, queryMat);
  queryProbe.position.set(0, 0.2, 0);
  root.add(queryProbe);

  // Document chunk nodes across 3 format clusters
  const chunkMaterials: THREE.MeshStandardMaterial[] = [];
  const colors = [0x38bdf8, 0xd4b475, 0x34d399];
  const clusterCenters = [
    new THREE.Vector3(-1.5, 0.65, 1.1),
    new THREE.Vector3(1.55, 0.35, -1.0),
    new THREE.Vector3(0.2, -0.55, 1.65),
  ];

  const chunkGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  const selectedTargets: THREE.Vector3[] = [];
  const nodes: THREE.Mesh[] = [];

  clusterCenters.forEach((center, cIdx) => {
    const mat = new THREE.MeshStandardMaterial({
      color: colors[cIdx],
      emissive: colors[cIdx],
      emissiveIntensity: 0.35,
      metalness: 0.3,
      roughness: 0.4,
    });
    chunkMaterials.push(mat);

    for (let i = 0; i < 14; i++) {
      const phi = (i * 2.39996) % (Math.PI * 2);
      const r = 0.32 + (i % 4) * 0.24;
      const node = new THREE.Mesh(chunkGeo, mat);
      node.position.set(
        center.x + Math.cos(phi) * r,
        center.y + Math.sin(i * 1.1) * 0.55,
        center.z + Math.sin(phi) * r
      );
      nodes.push(node);
      root.add(node);
      if (i < 2) selectedTargets.push(node.position.clone());
    }
  });

  // BM25 sparse score pillars on floor
  const pillarGeo = new THREE.BoxGeometry(0.11, 1, 0.11);
  const pillarMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.45,
  });
  chunkMaterials.push(pillarMat);
  for (let i = 0; i < 12; i++) {
    const h = 0.4 + ((i * 7) % 10) * 0.12;
    const p = new THREE.Mesh(pillarGeo, pillarMat);
    p.scale.y = h;
    p.position.set(-2.2 + i * 0.4, -1.6 + h / 2, -2.0 + (i % 3) * 0.45);
    root.add(p);
  }

  // Citation raycast lines from queryProbe to top-K nodes
  const rayVerts: number[] = [];
  selectedTargets.forEach((t) => {
    rayVerts.push(queryProbe.position.x, queryProbe.position.y, queryProbe.position.z, t.x, t.y, t.z);
  });
  const rayGeo = new THREE.BufferGeometry();
  rayGeo.setAttribute("position", new THREE.Float32BufferAttribute(rayVerts, 3));
  const rayMat = new THREE.LineBasicMaterial({ color: 0xd4b475, transparent: true, opacity: 0.85 });
  root.add(new THREE.LineSegments(rayGeo, rayMat));

  return {
    update: (t: number) => {
      queryProbe.rotation.y = t * 1.1;
      queryProbe.position.y = 0.2 + Math.sin(t * 2) * 0.08;
      nodes.forEach((n, i) => {
        n.rotation.x = t * 0.4 + i;
        n.rotation.y = t * 0.5;
      });
    },
    setWireframe: (wire: boolean) => {
      queryMat.wireframe = wire;
      chunkMaterials.forEach((m) => {
        m.wireframe = wire;
      });
    },
  };
}

function buildMoimScene(root: THREE.Group): {
  update: (t: number) => void;
  setWireframe: (wire: boolean) => void;
} {
  const grid = new THREE.GridHelper(8.5, 17, 0x1e3a5f, 0x0f172a);
  grid.position.y = -0.95;
  root.add(grid);

  const carGroup = new THREE.Group();
  const materials: THREE.MeshStandardMaterial[] = [];

  // Gunmetal obsidian metallic paint vs dark matte carbon aero
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    metalness: 0.78,
    roughness: 0.22,
  });
  const carbonMat = new THREE.MeshStandardMaterial({
    color: 0x0b1120,
    metalness: 0.45,
    roughness: 0.52,
  });
  const goldTrimMat = new THREE.MeshStandardMaterial({
    color: 0xd4b475,
    emissive: 0x78350f,
    emissiveIntensity: 0.3,
    metalness: 0.85,
    roughness: 0.2,
  });
  const canopyMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0369a1,
    emissiveIntensity: 0.28,
    transparent: true,
    opacity: 0.3,
    roughness: 0.08,
    metalness: 0.25,
  });
  const drlMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    emissive: 0x38bdf8,
    emissiveIntensity: 1.8,
  });
  const tailMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 1.5,
  });
  materials.push(bodyMat, carbonMat, goldTrimMat, canopyMat, drlMat, tailMat);

  // 1. Curved Koenigsegg Agera side silhouette extruded along X (+Z = front nose)
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.18, -0.66); // rear diffuser base
  bodyShape.lineTo(2.16, -0.7);   // front splitter base
  bodyShape.quadraticCurveTo(2.38, -0.64, 2.28, -0.5); // curved wedge nose tip
  bodyShape.quadraticCurveTo(1.85, -0.34, 1.15, -0.22); // sweeping front hood
  bodyShape.lineTo(0.42, -0.15);  // cockpit beltline
  bodyShape.lineTo(-0.82, -0.11); // rear intake shoulder
  bodyShape.quadraticCurveTo(-1.62, -0.14, -2.14, -0.24); // sweeping fastback tail
  bodyShape.lineTo(-2.22, -0.5);  // rear fascia
  bodyShape.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 1.78,
    bevelEnabled: true,
    bevelThickness: 0.11,
    bevelSize: 0.08,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.translate(0, 0, -0.89);
  bodyGeo.rotateY(-Math.PI / 2);
  const mainBody = new THREE.Mesh(bodyGeo, bodyMat);
  carGroup.add(mainBody);

  const bodyLines = new THREE.LineSegments(
    new THREE.EdgesGeometry(bodyGeo, 28),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.26 })
  );
  carGroup.add(bodyLines);

  // Sculpted tapered front & rear wheel-arch haunches (smoothly curved cylinders/capsules)
  const fenderGeo = new THREE.CylinderGeometry(0.42, 0.45, 0.36, 18, 1, false, 0, Math.PI);
  fenderGeo.rotateZ(Math.PI / 2);
  fenderGeo.scale(1.0, 0.58, 1.35);
  [-0.86, 0.86].forEach((x) => {
    const frontArch = new THREE.Mesh(fenderGeo, bodyMat);
    frontArch.position.set(x, -0.45, 1.32);
    carGroup.add(frontArch);

    const rearArch = new THREE.Mesh(fenderGeo, bodyMat);
    rearArch.scale.set(1.12, 1.18, 1.12);
    rearArch.position.set(x * 1.04, -0.42, -1.26);
    carGroup.add(rearArch);
  });

  // Tapered lower carbon splitter + contoured side skirts
  const splitterGeo = new THREE.CylinderGeometry(1.06, 1.14, 0.05, 8);
  splitterGeo.scale(1.0, 1.0, 2.22);
  const splitter = new THREE.Mesh(splitterGeo, carbonMat);
  splitter.position.set(0, -0.73, 0.04);
  carGroup.add(splitter);

  const frontLipAccent = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.024, 0.06), goldTrimMat);
  frontLipAccent.position.set(0, -0.7, 2.34);
  carGroup.add(frontLipAccent);

  // Side dihedral intakes & gold skirt blades
  [-1.02, 1.02].forEach((x) => {
    const intake = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.9), carbonMat);
    intake.position.set(x, -0.41, -0.52);
    carGroup.add(intake);

    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.028, 1.75), goldTrimMat);
    blade.position.set(x * 1.02, -0.68, 0.02);
    carGroup.add(blade);
  });

  // 2. Signature Koenigsegg Agera Raised Hood Spine & V-Vent Carbon Deck
  const hoodChannel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.024, 1.12), goldTrimMat);
  hoodChannel.position.set(0, -0.15, 1.56);
  hoodChannel.rotation.x = 0.27;
  carGroup.add(hoodChannel);

  const engineCover = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.09, 1.32), carbonMat);
  engineCover.position.set(0, -0.07, -1.32);
  engineCover.rotation.x = -0.07;
  carGroup.add(engineCover);

  // 3. Wraparound Fighter-Jet Glass Canopy (Agera helmet-visor greenhouse)
  const canopyGeo = new THREE.SphereGeometry(0.79, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.56);
  canopyGeo.scale(1.08, 0.72, 1.62);
  const canopy = new THREE.Mesh(canopyGeo, canopyMat);
  canopy.position.set(0, -0.22, 0.06);
  carGroup.add(canopy);

  const canopyWire = new THREE.LineSegments(
    new THREE.EdgesGeometry(canopyGeo, 24),
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.78 })
  );
  canopyWire.position.copy(canopy.position);
  carGroup.add(canopyWire);

  // Sleek tapered dorsal intake fairing flowing cleanly from canopy roof into engine deck
  const spineShape = new THREE.Shape();
  spineShape.moveTo(0.25, 0.29);
  spineShape.quadraticCurveTo(-0.35, 0.25, -1.08, 0.02);
  spineShape.lineTo(-1.08, -0.08);
  spineShape.lineTo(0.25, 0.14);
  spineShape.closePath();
  const spineGeo = new THREE.ExtrudeGeometry(spineShape, { depth: 0.24, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03 });
  spineGeo.translate(0, 0, -0.12);
  spineGeo.rotateY(-Math.PI / 2);
  const roofSpine = new THREE.Mesh(spineGeo, carbonMat);
  carGroup.add(roofSpine);

  // 4. Dual Hypercar Carbon Bucket Seats visible inside the Agera cockpit
  const seatBaseGeo = new THREE.BoxGeometry(0.36, 0.12, 0.42);
  const seatBackGeo = new THREE.BoxGeometry(0.34, 0.38, 0.1);
  [
    { x: -0.34, color: 0x94a3b8 }, // Driver seat
    { x: 0.34, color: 0x34d399 },  // Open passenger seat
  ].forEach((s) => {
    const sm = new THREE.MeshStandardMaterial({
      color: s.color,
      emissive: s.color,
      emissiveIntensity: 0.35,
    });
    materials.push(sm);
    const base = new THREE.Mesh(seatBaseGeo, sm);
    base.position.set(s.x, -0.22, 0.08);
    carGroup.add(base);

    const back = new THREE.Mesh(seatBackGeo, sm);
    back.position.set(s.x, -0.03, -0.1);
    back.rotation.x = -0.32;
    carGroup.add(back);
  });

  // 5. Top-Mounted Swan-Neck Carbon Rear Wing + Endplates
  const wingGeo = new THREE.BoxGeometry(2.08, 0.045, 0.42);
  const rearWing = new THREE.Mesh(wingGeo, carbonMat);
  rearWing.position.set(0, 0.26, -2.02);
  rearWing.rotation.x = -0.12;
  carGroup.add(rearWing);

  const wingEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(wingGeo),
    new THREE.LineBasicMaterial({ color: 0xd4b475, transparent: true, opacity: 0.88 })
  );
  wingEdge.position.copy(rearWing.position);
  wingEdge.rotation.copy(rearWing.rotation);
  carGroup.add(wingEdge);

  [-1.04, 1.04].forEach((x) => {
    const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.24, 0.54), carbonMat);
    endplate.position.set(x, 0.2, -2.02);
    carGroup.add(endplate);
  });

  [-0.36, 0.36].forEach((x) => {
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.44, 0.14), goldTrimMat);
    pylon.position.set(x, 0.05, -1.86);
    pylon.rotation.x = 0.25;
    carGroup.add(pylon);
  });

  // 6. Signature Front Swept DRLs, Rear Tail Blades, Diffuser Fins & Center Hex Exhaust
  [-0.72, 0.72].forEach((x) => {
    const drl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.34), drlMat);
    drl.position.set(x, -0.27, 1.94);
    drl.rotation.y = x > 0 ? -0.38 : 0.38;
    drl.rotation.x = 0.27;
    carGroup.add(drl);

    const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.06), tailMat);
    tailLight.position.set(x, -0.31, -2.25);
    tailLight.rotation.z = x > 0 ? 0.12 : -0.12;
    carGroup.add(tailLight);
  });

  const exhaustGeo = new THREE.CylinderGeometry(0.14, 0.16, 0.12, 6);
  exhaustGeo.rotateX(Math.PI / 2);
  const exhaust = new THREE.Mesh(exhaustGeo, goldTrimMat);
  exhaust.position.set(0, -0.54, -2.26);
  carGroup.add(exhaust);

  [-0.68, -0.34, 0.34, 0.68].forEach((x) => {
    const strake = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.28), carbonMat);
    strake.position.set(x, -0.65, -2.2);
    carGroup.add(strake);
  });

  // 7. Forged Aircore 5-Spoke Performance Wheels (staggered front/rear)
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x0b1220, metalness: 0.4, roughness: 0.7 });
  const rimMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.85, roughness: 0.2 });
  materials.push(wheelMat, rimMat);

  [
    { x: -1.03, y: -0.58, z: 1.32, r: 0.36 },
    { x: 1.03, y: -0.58, z: 1.32, r: 0.36 },
    { x: -1.08, y: -0.56, z: -1.26, r: 0.38 },
    { x: 1.08, y: -0.56, z: -1.26, r: 0.38 },
  ].forEach(({ x, y, z, r }) => {
    const wheelAssembly = new THREE.Group();
    wheelAssembly.position.set(x, y, z);

    const tireGeo = new THREE.CylinderGeometry(r, r, 0.26, 26);
    tireGeo.rotateZ(Math.PI / 2);
    wheelAssembly.add(new THREE.Mesh(tireGeo, wheelMat));

    const hubGeo = new THREE.CylinderGeometry(r * 0.62, r * 0.62, 0.27, 16);
    hubGeo.rotateZ(Math.PI / 2);
    wheelAssembly.add(new THREE.Mesh(hubGeo, carbonMat));

    for (let s = 0; s < 5; s++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, r * 1.15), rimMat);
      spoke.rotation.x = (s * Math.PI) / 5;
      wheelAssembly.add(spoke);
    }

    const centerLock = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.29, 8), goldTrimMat);
    centerLock.rotateZ(Math.PI / 2);
    wheelAssembly.add(centerLock);

    carGroup.add(wheelAssembly);
  });

  root.add(carGroup);

  // Elevated 3D Route Arc + Waypoints
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.3, -0.82, 2.3),
    new THREE.Vector3(-1.5, 1.55, 0.9),
    new THREE.Vector3(1.3, 1.75, -0.8),
    new THREE.Vector3(3.3, -0.82, -2.2),
  ]);
  const tubeGeo = new THREE.TubeGeometry(curve, 48, 0.035, 8, false);
  const tubeMat = new THREE.MeshBasicMaterial({ color: 0xa78bfa, transparent: true, opacity: 0.85 });
  root.add(new THREE.Mesh(tubeGeo, tubeMat));

  const beaconGeo = new THREE.ConeGeometry(0.18, 0.42, 6);
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xd4b475,
    emissive: 0xd4b475,
    emissiveIntensity: 0.4,
  });
  materials.push(beaconMat);
  [
    new THREE.Vector3(-3.3, -0.68, 2.3),
    new THREE.Vector3(3.3, -0.68, -2.2),
  ].forEach((pos) => {
    const b = new THREE.Mesh(beaconGeo, beaconMat);
    b.position.copy(pos);
    b.rotation.x = Math.PI;
    root.add(b);
  });

  const traveler = new THREE.Mesh(
    new THREE.SphereGeometry(0.11, 14, 14),
    new THREE.MeshBasicMaterial({ color: 0xf8fafc })
  );
  root.add(traveler);

  return {
    update: (t: number) => {
      const raw = (((t * 0.28) % 1) + 1) % 1;
      const progress = Math.min(0.9999, Math.max(0, raw));
      traveler.position.copy(curve.getPointAt(progress));
      carGroup.position.y = Math.sin(t * 1.4) * 0.03;
    },
    setWireframe: (wire: boolean) => {
      materials.forEach((m) => {
        m.wireframe = wire;
      });
    },
  };
}

function buildPcaScene(root: THREE.Group): {
  update: (t: number) => void;
  setWireframe: (wire: boolean) => void;
} {
  const grid = new THREE.GridHelper(7, 14, 0x1e3a5f, 0x0f172a);
  grid.position.y = -1.75;
  root.add(grid);

  const manifold = new THREE.Group();
  manifold.rotation.set(0.28, 0.42, -0.32);

  // Deterministic pseudo-random anisotropic 3D point cloud
  const count = 240;
  const pointPositions = new Float32Array(count * 3);
  const pointColors = new Float32Array(count * 3);
  const cCyan = new THREE.Color(0x38bdf8);
  const cGold = new THREE.Color(0xd4b475);

  for (let i = 0; i < count; i++) {
    const u1 = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    const u2 = ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1;
    const u3 = ((Math.sin(i * 39.425) * 65123.789) % 1 + 1) % 1;

    const x = (u1 - 0.5) * 4.4;
    const y = (u2 - 0.5) * 1.9;
    const z = (u3 - 0.5) * 1.05;
    pointPositions[i * 3] = x;
    pointPositions[i * 3 + 1] = y;
    pointPositions[i * 3 + 2] = z;

    const mix = cCyan.clone().lerp(cGold, u1);
    pointColors[i * 3] = mix.r;
    pointColors[i * 3 + 1] = mix.g;
    pointColors[i * 3 + 2] = mix.b;
  }

  const ptsGeo = new THREE.BufferGeometry();
  ptsGeo.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));
  ptsGeo.setAttribute("color", new THREE.BufferAttribute(pointColors, 3));
  const ptsMat = new THREE.PointsMaterial({ size: 0.085, vertexColors: true });
  manifold.add(new THREE.Points(ptsGeo, ptsMat));

  // Covariance wireframe ellipsoid
  const ellipsoidGeo = new THREE.SphereGeometry(1, 22, 16);
  ellipsoidGeo.scale(2.4, 1.1, 0.65);
  const ellipsoidMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.16,
  });
  manifold.add(new THREE.Mesh(ellipsoidGeo, ellipsoidMat));

  // Principal Component Axes (PC1, PC2, PC3)
  const addAxis = (dir: THREE.Vector3, length: number, color: number) => {
    const arrow = new THREE.ArrowHelper(dir.clone().normalize(), new THREE.Vector3(0, 0, 0), length, color, 0.24, 0.12);
    manifold.add(arrow);
    const back = new THREE.ArrowHelper(
      dir.clone().negate().normalize(),
      new THREE.Vector3(0, 0, 0),
      length,
      color,
      0.16,
      0.09
    );
    manifold.add(back);
  };

  addAxis(new THREE.Vector3(1, 0, 0), 2.8, 0xd4b475);
  addAxis(new THREE.Vector3(0, 1, 0), 1.45, 0x38bdf8);
  addAxis(new THREE.Vector3(0, 0, 1), 0.95, 0x94a3b8);

  // PC1-PC2 Projection Plane
  const planeMat = new THREE.MeshBasicMaterial({
    color: 0xd4b475,
    transparent: true,
    opacity: 0.07,
    side: THREE.DoubleSide,
  });
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 2.3), planeMat);
  manifold.add(plane);

  root.add(manifold);

  return {
    update: (t: number) => {
      manifold.rotation.y = 0.42 + Math.sin(t * 0.45) * 0.25;
    },
    setWireframe: (wire: boolean) => {
      ellipsoidMat.opacity = wire ? 0.42 : 0.16;
      planeMat.opacity = wire ? 0.02 : 0.07;
    },
  };
}

export function EngineeringLab3D({ activeMode, onModeChange }: EngineeringLab3DProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pausedRef = useRef(false);
  const wireRef = useRef(false);
  const setPresetRef = useRef<((preset: CameraPreset) => void) | null>(null);
  const setWireFnRef = useRef<((wire: boolean) => void) | null>(null);

  const [paused, setPaused] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [webglError, setWebglError] = useState(false);

  const meta = LAB_METADATA[activeMode];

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

    const w = container.clientWidth || 640;
    const h = container.clientHeight || 420;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
    camera.position.set(4.8, 3.2, 5.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 3.2;
    controls.maxDistance = 12;

    setPresetRef.current = (preset: CameraPreset) => {
      if (preset === "iso") camera.position.set(4.8, 3.2, 5.4);
      if (preset === "top") camera.position.set(0.01, 6.8, 0.01);
      if (preset === "side") camera.position.set(6.5, 0.8, 0.01);
      controls.target.set(0, 0, 0);
      controls.update();
    };

    scene.add(new THREE.AmbientLight(0xcbd5e1, 0.75));
    const dir = new THREE.DirectionalLight(0x38bdf8, 1.8);
    dir.position.set(4, 6, 4);
    scene.add(dir);
    const warm = new THREE.DirectionalLight(0xd4b475, 1.1);
    warm.position.set(-4, 3, -4);
    scene.add(warm);

    const root = new THREE.Group();
    scene.add(root);

    const controller =
      activeMode === "rag"
        ? buildRagScene(root)
        : activeMode === "moim"
        ? buildMoimScene(root)
        : buildPcaScene(root);

    setWireFnRef.current = controller.setWireframe;
    controller.setWireframe(wireRef.current);

    let rafId = 0;
    let simTime = 0;
    let last = performance.now();

    const loop = (now: number) => {
      rafId = requestAnimationFrame(loop);
      const dt = Math.max(0, Math.min((now - last) / 1000, 0.05));
      last = now;
      if (!pausedRef.current) {
        simTime += dt;
        root.rotation.y = simTime * 0.14;
        controller.update(simTime);
      }
      controls.update();
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(loop);

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nw = entry.contentRect.width;
        const nh = entry.contentRect.height;
        if (nw > 0 && nh > 0) {
          camera.aspect = nw / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(nw, nh);
        }
      }
    });
    observer.observe(container);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      controls.dispose();
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.LineSegments || obj instanceof THREE.Points) {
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
  }, [activeMode]);

  const togglePause = () => {
    const next = !paused;
    pausedRef.current = next;
    setPaused(next);
  };

  const toggleWire = () => {
    const next = !wireframe;
    wireRef.current = next;
    setWireframe(next);
    setWireFnRef.current?.(next);
  };

  return (
    <section id="lab" className="scroll-mt-24 py-20">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#38BDF8]">
            01 // Interactive 3D Engineering Lab
          </p>
          <h2 className="mt-2 text-3xl font-bold text-[#F1F5F9] sm:text-4xl">
            Three Systems, Rendered Live
          </h2>
        </div>

        {/* Mode Switcher Tabs */}
        <div role="tablist" aria-label="3D Render Mode" className="flex flex-wrap gap-2">
          {(
            [
              { id: "rag", label: "RAG Vector Lattice", icon: Waypoints },
              { id: "moim", label: "MOIM 3D Cabin", icon: Box },
              { id: "pca", label: "PCA Eigen-Manifold", icon: Sparkles },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = activeMode === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => onModeChange(id)}
                className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 font-mono text-xs transition ${
                  active
                    ? "border-[#38BDF8] bg-[#38BDF8]/15 text-[#38BDF8]"
                    : "border-slate-800 bg-[#0D1526]/70 text-slate-300 hover:border-slate-700 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Interactive Three.js Stage */}
        <div className="glass-panel relative overflow-hidden rounded-2xl lg:col-span-7">
          {webglError ? (
            <div className="flex h-[360px] flex-col items-center justify-center p-6 text-center sm:h-[430px]">
              <p className="font-mono text-xs uppercase tracking-widest text-[#38BDF8]">
                WebGL Unavailable
              </p>
              <p className="mt-2 max-w-md text-sm text-slate-400">
                Your browser context disabled WebGL. The architecture telemetry for {meta.title} remains available in the inspector panel.
              </p>
            </div>
          ) : (
            <div ref={containerRef} className="h-[360px] w-full cursor-grab active:cursor-grabbing sm:h-[430px]" />
          )}

          {/* Stage Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 bg-[#070B14]/85 px-4 py-2.5">
            <div className="flex items-center gap-1.5">
              <Compass className="h-3.5 w-3.5 text-[#D4B475]" />
              <span className="font-mono text-[11px] text-slate-400">
                Drag to rotate · Scroll to zoom
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {(["iso", "top", "side"] as const).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPresetRef.current?.(preset)}
                  className="rounded border border-slate-800 bg-[#0D1526] px-2 py-1 font-mono text-[10px] uppercase text-slate-300 transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
                >
                  {preset}
                </button>
              ))}
              <button
                type="button"
                onClick={toggleWire}
                className={`inline-flex items-center gap-1 rounded border px-2 py-1 font-mono text-[10px] uppercase transition ${
                  wireframe
                    ? "border-[#38BDF8]/60 bg-[#38BDF8]/15 text-[#38BDF8]"
                    : "border-slate-800 bg-[#0D1526] text-slate-300 hover:border-[#38BDF8]/50"
                }`}
              >
                <Layers className="h-3 w-3" />
                <span>Wire</span>
              </button>
              <button
                type="button"
                onClick={togglePause}
                className="inline-flex items-center gap-1 rounded border border-slate-800 bg-[#0D1526] px-2 py-1 font-mono text-[10px] uppercase text-slate-300 transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
              >
                {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
                <span>{paused ? "Play" : "Pause"}</span>
              </button>
              <button
                type="button"
                onClick={() => setPresetRef.current?.("iso")}
                aria-label="Reset 3D Lab camera"
                className="rounded border border-slate-800 bg-[#0D1526] p-1 text-slate-300 transition hover:border-[#38BDF8]/50 hover:text-[#38BDF8]"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Telemetry Inspector Panel */}
        <div className="glass-panel flex flex-col justify-between rounded-2xl p-6 lg:col-span-5">
          <div>
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#D4B475]">
              {meta.badge}
            </span>
            <h3 className="mt-2 text-2xl font-bold text-[#F1F5F9]">{meta.title}</h3>
            <p className="mt-1 font-mono text-xs text-[#38BDF8]">{meta.projectRef}</p>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">{meta.description}</p>

            {/* Telemetry Specs */}
            <div className="mt-6 space-y-2.5 border-t border-slate-800/80 pt-5">
              {meta.telemetry.map((item) => (
                <div
                  key={item.key}
                  className="flex items-center justify-between rounded-lg border border-slate-800/70 bg-[#070B14]/70 px-3.5 py-2.5"
                >
                  <span className="font-mono text-[11px] uppercase tracking-wider text-slate-400">
                    {item.key}
                  </span>
                  <span className="font-mono text-xs font-medium text-[#F1F5F9]">{item.val}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Color Legend */}
          <div className="mt-6 border-t border-slate-800/80 pt-4">
            <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
              Scene Geometry Legend
            </span>
            <div className="mt-2.5 grid grid-cols-2 gap-2">
              {meta.legend.map((item) => (
                <div key={item.label} className="flex items-center gap-2 text-xs text-slate-300">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
