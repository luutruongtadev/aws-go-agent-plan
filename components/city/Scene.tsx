"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, MapControls, OrthographicCamera } from "@react-three/drei";
import * as THREE from "three";
import { BY_ID } from "@/lib/city/catalog";
import { GRID, useCity, type CityEdge, type CityNode } from "@/lib/city/store";

const OFF = GRID / 2 - 0.5; // center the grid on origin
const wx = (x: number) => x - OFF;
const wz = (z: number) => z - OFF;

function CameraRig() {
  const rot = useCity((s) => s.rot);
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as { update?: () => void; target?: THREE.Vector3 } | null;
  useEffect(() => {
    const a = Math.PI / 4 + (rot * Math.PI) / 2;
    const d = 22;
    const t = controls?.target ?? new THREE.Vector3();
    camera.position.set(t.x + Math.cos(a) * d, 17, t.z + Math.sin(a) * d);
    camera.lookAt(t);
    controls?.update?.();
  }, [rot, camera, controls]);
  return null;
}

function Ground() {
  const place = useCity((s) => s.place);
  const tool = useCity((s) => s.tool);
  const [hover, setHover] = useState<{ x: number; z: number } | null>(null);
  const toCell = (p: THREE.Vector3) => ({ x: Math.round(p.x + OFF), z: Math.round(p.z + OFF) });
  const inside = hover && hover.x >= 0 && hover.z >= 0 && hover.x < GRID && hover.z < GRID;

  const tiles = useMemo(() => {
    const out: { x: number; z: number; alt: boolean }[] = [];
    for (let x = 0; x < GRID; x++) for (let z = 0; z < GRID; z++) out.push({ x, z, alt: (x + z) % 2 === 0 });
    return out;
  }, []);

  return (
    <group>
      {/* island slab */}
      <mesh position={[0, -0.35, 0]}>
        <boxGeometry args={[GRID + 0.6, 0.5, GRID + 0.6]} />
        <meshStandardMaterial color="#c9a37a" />
      </mesh>
      {tiles.map((t) => (
        <mesh key={`${t.x}-${t.z}`} position={[wx(t.x), -0.08, wz(t.z)]}>
          <boxGeometry args={[0.98, 0.1, 0.98]} />
          <meshStandardMaterial color={t.alt ? "#9fe0a4" : "#8fd596"} />
        </mesh>
      ))}
      {/* pointer plane */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, 0]}
        onPointerMove={(e) => setHover(toCell(e.point))}
        onPointerOut={() => setHover(null)}
        onClick={(e) => {
          const c = toCell(e.point);
          place(c.x, c.z);
        }}
      >
        <planeGeometry args={[GRID, GRID]} />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>
      {inside && tool === "place" && (
        <mesh position={[wx(hover!.x), 0.02, wz(hover!.z)]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.95, 0.95]} />
          <meshBasicMaterial color="#ff3d9a" transparent opacity={0.5} />
        </mesh>
      )}
    </group>
  );
}

function Block({ node }: { node: CityNode }) {
  const svc = BY_ID[node.type];
  const clickNode = useCity((s) => s.clickNode);
  const connectFrom = useCity((s) => s.connectFrom);
  const selected = useCity((s) => s.selected);
  const [hot, setHot] = useState(false);
  const active = connectFrom === node.id || selected === node.id;
  const h = svc.height;
  return (
    <group
      position={[wx(node.x), 0, wz(node.z)]}
      onClick={(e) => {
        e.stopPropagation();
        clickNode(node.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHot(true);
      }}
      onPointerOut={() => setHot(false)}
    >
      <mesh position={[0, h / 2, 0]} castShadow>
        <boxGeometry args={[0.8, h, 0.8]} />
        <meshStandardMaterial color={svc.color} emissive={active || hot ? "#ffffff" : "#000000"} emissiveIntensity={active ? 0.45 : 0.22} />
      </mesh>
      <mesh position={[0, h + 0.07, 0]}>
        <boxGeometry args={[0.6, 0.14, 0.6]} />
        <meshStandardMaterial color="#fff4f9" />
      </mesh>
      <Html position={[0, h + 0.55, 0]} center style={{ pointerEvents: "none" }}>
        <div className={`city-tag ${active ? "city-tag--on" : ""}`}>{svc.short}</div>
      </Html>
    </group>
  );
}

function Packet({ a, b, offset }: { a: THREE.Vector3; b: THREE.Vector3; offset: number }) {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = (clock.elapsedTime * 0.4 + offset) % 1;
    ref.current?.position.lerpVectors(a, b, t);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.1, 10, 10]} />
      <meshBasicMaterial color="#ff3d9a" />
    </mesh>
  );
}

function Wire({ edge, nodes }: { edge: CityEdge; nodes: CityNode[] }) {
  const removeEdge = useCity((s) => s.removeEdge);
  const A = nodes.find((n) => n.id === edge.from);
  const B = nodes.find((n) => n.id === edge.to);
  const pts = useMemo(() => {
    if (!A || !B) return null;
    const y = 0.3;
    return [new THREE.Vector3(wx(A.x), y, wz(A.z)), new THREE.Vector3(wx(B.x), y, wz(B.z))] as const;
  }, [A, B]);
  if (!pts) return null;
  return (
    <group>
      <Line
        points={[pts[0], pts[1]]}
        color="#3b1030"
        lineWidth={3}
        onClick={(e) => {
          e.stopPropagation();
          removeEdge(edge.id);
        }}
      />
      <Packet a={pts[0]} b={pts[1]} offset={0} />
      <Packet a={pts[0]} b={pts[1]} offset={0.5} />
    </group>
  );
}

function World() {
  const nodes = useCity((s) => s.nodes);
  const edges = useCity((s) => s.edges);
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[8, 14, 6]} intensity={1.1} />
      <Ground />
      {nodes.map((n) => (
        <Block key={n.id} node={n} />
      ))}
      {edges.map((e) => (
        <Wire key={e.id} edge={e} nodes={nodes} />
      ))}
    </>
  );
}

export default function Scene() {
  return (
    <Canvas dpr={[1, 2]} gl={{ antialias: true }} style={{ background: "#ffe3f0" }}>
      <OrthographicCamera makeDefault zoom={48} near={-50} far={100} position={[16, 17, 16]} />
      <MapControls
        makeDefault
        enableRotate={false}
        screenSpacePanning={false}
        minZoom={24}
        maxZoom={110}
        mouseButtons={{ LEFT: undefined as never, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN }}
      />
      <CameraRig />
      <World />
    </Canvas>
  );
}
