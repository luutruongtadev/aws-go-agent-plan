"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, Line, MapControls, OrthographicCamera, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BY_ID } from "@/lib/city/catalog";
import { GRID, useCity, type CityEdge, type CityNode } from "@/lib/city/store";
import { Rock, ServiceModel, TOP, Tree } from "./models";

const OFF = GRID / 2 - 0.5;
const wx = (x: number) => x - OFF;
const wz = (z: number) => z - OFF;
const ISLAND = GRID + 3.2;

/* deterministic pseudo-random */
const rand = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function CameraRig() {
  const rot = useCity((s) => s.rot);
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as { target: THREE.Vector3; update: () => void } | null;
  const goal = useRef(new THREE.Vector3(16, 17, 16));
  useEffect(() => {
    const a = Math.PI / 4 + (rot * Math.PI) / 2;
    const t = controls?.target ?? new THREE.Vector3();
    goal.current.set(t.x + Math.cos(a) * 22, 18, t.z + Math.sin(a) * 22);
  }, [rot, controls]);
  useFrame(() => {
    if (camera.position.distanceTo(goal.current) < 0.01) return;
    // orbit smoothly around target
    const t = controls?.target ?? new THREE.Vector3();
    const cur = new THREE.Vector2(camera.position.x - t.x, camera.position.z - t.z);
    const dst = new THREE.Vector2(goal.current.x - t.x, goal.current.z - t.z);
    let da = Math.atan2(dst.y, dst.x) - Math.atan2(cur.y, cur.x);
    da = Math.atan2(Math.sin(da), Math.cos(da));
    const ang = Math.atan2(cur.y, cur.x) + da * 0.15;
    camera.position.set(t.x + Math.cos(ang) * 22, 18, t.z + Math.sin(ang) * 22);
    if (Math.abs(da) < 0.002) camera.position.copy(goal.current);
    camera.lookAt(t);
    controls?.update();
  });
  return null;
}

function Water() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = -0.62 + Math.sin(clock.elapsedTime * 0.8) * 0.03;
  });
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.7, 0]} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color="#7cc8e8" roughness={0.3} />
      </mesh>
      <mesh ref={ref} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.62, 0]}>
        <planeGeometry args={[ISLAND + 1.4, ISLAND + 1.4]} />
        <meshStandardMaterial color="#b6ecf7" transparent opacity={0.75} />
      </mesh>
    </group>
  );
}

function Island() {
  const deco = useMemo(() => {
    const items: { kind: "tree" | "rock"; p: [number, number, number]; s: number; t: number }[] = [];
    const half = ISLAND / 2 - 0.45;
    const inner = GRID / 2 + 0.15;
    let i = 0;
    for (let k = 0; k < 70; k++) {
      const side = k % 4;
      const along = (rand(k) * 2 - 1) * half;
      const depth = inner + rand(k + 99) * (half - inner);
      const [x, z] =
        side === 0 ? [along, depth] : side === 1 ? [along, -depth] : side === 2 ? [depth, along] : [-depth, along];
      const kind = rand(k + 7) > 0.22 ? "tree" : "rock";
      items.push({ kind, p: [x, 0.08, z], s: 0.7 + rand(k + 3) * 0.6, t: i++ });
    }
    return items;
  }, []);

  const gridLines = useMemo(() => {
    const pts: number[] = [];
    const h = GRID / 2;
    for (let i = 0; i <= GRID; i++) {
      const v = i - h;
      pts.push(-h, 0, v, h, 0, v, v, 0, -h, v, 0, h);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    return g;
  }, []);

  return (
    <group>
      {/* layered cliff */}
      <RoundedBox args={[ISLAND - 0.5, 0.9, ISLAND - 0.5]} radius={0.25} position={[0, -0.62, 0]} receiveShadow>
        <meshStandardMaterial color="#a8988f" flatShading />
      </RoundedBox>
      <RoundedBox args={[ISLAND - 0.15, 0.45, ISLAND - 0.15]} radius={0.2} position={[0, -0.22, 0]} receiveShadow castShadow>
        <meshStandardMaterial color="#c79a6b" />
      </RoundedBox>
      <RoundedBox args={[ISLAND, 0.18, ISLAND]} radius={0.08} position={[0, -0.02, 0]} receiveShadow>
        <meshStandardMaterial color="#9ad485" />
      </RoundedBox>
      {/* buildable plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]} receiveShadow>
        <planeGeometry args={[GRID + 0.2, GRID + 0.2]} />
        <meshStandardMaterial color="#b7e3a0" />
      </mesh>
      <lineSegments geometry={gridLines} position={[0, 0.08, 0]}>
        <lineBasicMaterial color="#ffffff" transparent opacity={0.35} />
      </lineSegments>
      {deco.map((d, i) =>
        d.kind === "tree" ? <Tree key={i} position={d.p} scale={d.s} tint={d.t} /> : <Rock key={i} position={d.p} scale={d.s} />,
      )}
    </group>
  );
}

function Cursor() {
  const place = useCity((s) => s.place);
  const tool = useCity((s) => s.tool);
  const placing = useCity((s) => s.placing);
  const nodes = useCity((s) => s.nodes);
  const [hover, setHover] = useState<{ x: number; z: number } | null>(null);
  const ghost = useRef<THREE.Group>(null);
  const toCell = (p: THREE.Vector3) => ({ x: Math.round(p.x + OFF), z: Math.round(p.z + OFF) });
  const inside = !!hover && hover.x >= 0 && hover.z >= 0 && hover.x < GRID && hover.z < GRID;
  const taken = inside && nodes.some((n) => n.x === hover!.x && n.z === hover!.z);

  useFrame(({ clock }) => {
    if (ghost.current) ghost.current.position.y = 0.12 + Math.sin(clock.elapsedTime * 4) * 0.04;
  });

  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.09, 0]}
        onPointerMove={(e) => setHover(toCell(e.point))}
        onPointerOut={() => setHover(null)}
        onClick={(e) => {
          if (e.delta > 4) return; // was a drag
          const c = toCell(e.point);
          place(c.x, c.z);
        }}
      >
        <planeGeometry args={[GRID, GRID]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {inside && tool === "place" && placing && (
        <group position={[wx(hover!.x), 0, wz(hover!.z)]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.09, 0]}>
            <planeGeometry args={[0.96, 0.96]} />
            <meshBasicMaterial color={taken ? "#ff4d4d" : "#ffffff"} transparent opacity={0.55} />
          </mesh>
          {!taken && (
            <group ref={ghost} scale={0.9}>
              <mesh position={[0, 0.3, 0]}>
                <boxGeometry args={[0.7, 0.6, 0.7]} />
                <meshStandardMaterial color={BY_ID[placing].color} transparent opacity={0.35} />
              </mesh>
            </group>
          )}
        </group>
      )}
    </group>
  );
}

function Building({ node }: { node: CityNode }) {
  const svc = BY_ID[node.type];
  const clickNode = useCity((s) => s.clickNode);
  const connectFrom = useCity((s) => s.connectFrom);
  const selected = useCity((s) => s.selected);
  const tool = useCity((s) => s.tool);
  const [hot, setHot] = useState(false);
  const g = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const born = useRef<number | null>(null);
  const active = connectFrom === node.id || selected === node.id;

  useFrame(({ clock }) => {
    if (born.current === null) born.current = clock.elapsedTime;
    const t = Math.min(1, (clock.elapsedTime - born.current) / 0.45);
    // spring pop-in
    const s = t >= 1 ? 1 : 1 - Math.cos(t * Math.PI * 2.5) * Math.exp(-t * 6) * (1 - t);
    const lift = hot ? 0.06 : 0;
    if (g.current) {
      g.current.scale.setScalar(Math.max(0.01, s));
      g.current.position.y += (lift - g.current.position.y) * 0.2;
    }
    if (ring.current) {
      const k = 1 + Math.sin(clock.elapsedTime * 5) * 0.06;
      ring.current.scale.set(k, k, 1);
    }
  });

  const ringColor = tool === "delete" ? "#ff4d4d" : "#ff3d9a";

  return (
    <group position={[wx(node.x), 0.08, wz(node.z)]}>
      <group
        ref={g}
        onClick={(e) => {
          e.stopPropagation();
          if (e.delta > 4) return;
          clickNode(node.id);
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHot(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHot(false);
          document.body.style.cursor = "";
        }}
      >
        <ServiceModel type={node.type} accent={svc.color} />
      </group>
      {(active || (hot && tool !== "place")) && (
        <mesh ref={ring} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <ringGeometry args={[0.52, 0.6, 40]} />
          <meshBasicMaterial color={ringColor} toneMapped={false} />
        </mesh>
      )}
      {(hot || active) && (
        <Html position={[0, TOP[node.type] + 0.35, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: "none" }}>
          <div className={`city-tag ${active ? "city-tag--on" : ""}`}>
            <i style={{ background: svc.color }} />
            {svc.name}
          </div>
        </Html>
      )}
    </group>
  );
}

function Wire({ edge, nodes }: { edge: CityEdge; nodes: CityNode[] }) {
  const removeEdge = useCity((s) => s.removeEdge);
  const tool = useCity((s) => s.tool);
  const A = nodes.find((n) => n.id === edge.from);
  const B = nodes.find((n) => n.id === edge.to);
  const color = A ? BY_ID[A.type].color : "#ff3d9a";
  const curve = useMemo(() => {
    if (!A || !B) return null;
    const a = new THREE.Vector3(wx(A.x), 0.45, wz(A.z));
    const b = new THREE.Vector3(wx(B.x), 0.45, wz(B.z));
    const mid = a.clone().lerp(b, 0.5);
    mid.y += 0.5 + a.distanceTo(b) * 0.18;
    return new THREE.QuadraticBezierCurve3(a, mid, b);
  }, [A, B]);
  const pts = useMemo(() => curve?.getPoints(40) ?? [], [curve]);
  const dash = useRef<{ material: { dashOffset: number } } | null>(null);
  const packets = useRef<THREE.Group>(null);
  useFrame(({ clock }, d) => {
    if (dash.current) dash.current.material.dashOffset -= d * 0.8;
    if (!curve || !packets.current) return;
    packets.current.children.forEach((c, i) => {
      const t = (clock.elapsedTime * 0.35 + i / 3) % 1;
      c.position.copy(curve.getPoint(t));
      const s = 0.6 + Math.sin(t * Math.PI) * 0.6;
      c.scale.setScalar(s);
    });
  });
  if (!curve) return null;
  return (
    <group>
      <Line
        points={pts}
        color={tool === "delete" ? "#ff4d4d" : "#3b1030"}
        lineWidth={7}
        transparent
        opacity={tool === "delete" ? 0.6 : 0.85}
        onClick={(e) => {
          e.stopPropagation();
          removeEdge(edge.id);
        }}
      />
      <Line
        ref={dash as never}
        points={pts}
        color={color}
        lineWidth={3.5}
        dashed
        dashSize={0.22}
        gapSize={0.12}
      />
      <group ref={packets}>
        {[0, 1, 2].map((i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#fff" emissive={color} emissiveIntensity={2} toneMapped={false} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function PendingWire() {
  const from = useCity((s) => s.connectFrom);
  const nodes = useCity((s) => s.nodes);
  const pointer = useThree((s) => s.pointer);
  const camera = useThree((s) => s.camera);
  const line = useRef<{ geometry: { setPositions: (a: number[]) => void } } | null>(null);
  const ray = useMemo(() => new THREE.Raycaster(), []);
  const plane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.45), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const A = nodes.find((n) => n.id === from);
  useFrame(() => {
    if (!A || !line.current) return;
    ray.setFromCamera(pointer, camera);
    if (!ray.ray.intersectPlane(plane, hit)) return;
    line.current.geometry.setPositions([wx(A.x), 0.45, wz(A.z), hit.x, 0.45, hit.z]);
  });
  if (!A) return null;
  return (
    <Line
      ref={line as never}
      points={[
        [wx(A.x), 0.45, wz(A.z)],
        [wx(A.x), 0.45, wz(A.z)],
      ]}
      color="#ff3d9a"
      lineWidth={2.5}
      dashed
      dashSize={0.12}
      gapSize={0.08}
    />
  );
}

function World() {
  const nodes = useCity((s) => s.nodes);
  const edges = useCity((s) => s.edges);
  return (
    <>
      <hemisphereLight args={["#fff3fa", "#6f9a5c", 0.75]} />
      <directionalLight
        position={[9, 16, 6]}
        intensity={1.7}
        color="#fff1dc"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-camera-left={-12}
        shadow-camera-right={12}
        shadow-camera-top={12}
        shadow-camera-bottom={-12}
        shadow-camera-near={1}
        shadow-camera-far={40}
      />
      <Water />
      <Island />
      <Cursor />
      {nodes.map((n) => (
        <Building key={n.id} node={n} />
      ))}
      {edges.map((e) => (
        <Wire key={e.id} edge={e} nodes={nodes} />
      ))}
      <PendingWire />
    </>
  );
}

export default function Scene() {
  return (
    <Canvas shadows dpr={[1, 2]} gl={{ antialias: true, alpha: true }}>
      <OrthographicCamera makeDefault zoom={56} near={-50} far={120} position={[15.5, 18, 15.5]} />
      <MapControls
        makeDefault
        enableRotate={false}
        screenSpacePanning={false}
        minZoom={30}
        maxZoom={140}
        mouseButtons={{ LEFT: undefined as never, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN }}
      />
      <CameraRig />
      <World />
    </Canvas>
  );
}
