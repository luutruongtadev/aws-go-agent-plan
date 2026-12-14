"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import type { ServiceId } from "@/lib/city/catalog";

const CREAM = "#fbf6ee";
const GLASS = "#2d3b5c";
const STEEL = "#cfd6e4";

type P = { accent: string };

function Mat({ color, emissive, glow = 0, rough = 0.55, opacity }: { color: string; emissive?: string; glow?: number; rough?: number; opacity?: number }) {
  return (
    <meshStandardMaterial
      color={color}
      emissive={emissive ?? "#000"}
      emissiveIntensity={glow}
      roughness={rough}
      metalness={0.05}
      transparent={opacity !== undefined}
      opacity={opacity ?? 1}
    />
  );
}

function Blink({ position, color, speed = 2, phase = 0 }: { position: [number, number, number]; color: string; speed?: number; phase?: number }) {
  const ref = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.emissiveIntensity = 0.6 + 1.6 * Math.max(0, Math.sin(clock.elapsedTime * speed + phase));
  });
  return (
    <mesh position={position}>
      <sphereGeometry args={[0.03, 8, 8]} />
      <meshStandardMaterial ref={ref} color={color} emissive={color} toneMapped={false} />
    </mesh>
  );
}

/* ---------- EC2: server tower ---------- */
function EC2({ accent }: P) {
  return (
    <group>
      <RoundedBox args={[0.58, 1.0, 0.58]} radius={0.05} position={[0, 0.58, 0]} castShadow receiveShadow>
        <Mat color={CREAM} />
      </RoundedBox>
      {[0.3, 0.55, 0.8].map((y) => (
        <group key={y}>
          <mesh position={[0, y, 0.292]}>
            <boxGeometry args={[0.46, 0.12, 0.01]} />
            <Mat color={GLASS} rough={0.2} />
          </mesh>
          <mesh position={[0.292, y, 0]}>
            <boxGeometry args={[0.01, 0.12, 0.46]} />
            <Mat color={GLASS} rough={0.2} />
          </mesh>
        </group>
      ))}
      <RoundedBox args={[0.64, 0.1, 0.64]} radius={0.03} position={[0, 1.12, 0]} castShadow>
        <Mat color={accent} />
      </RoundedBox>
      <Blink position={[0.15, 0.3, 0.3]} color="#5dff9b" phase={0} />
      <Blink position={[0.15, 0.55, 0.3]} color="#5dff9b" phase={1.3} />
      <Blink position={[0.15, 0.8, 0.3]} color={accent} phase={2.1} />
    </group>
  );
}

/* ---------- S3: bucket ---------- */
function S3({ accent }: P) {
  return (
    <group>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.38, 0.28, 0.6, 28]} />
        <Mat color={accent} />
      </mesh>
      <mesh position={[0, 0.68, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.37, 0.035, 10, 32]} />
        <Mat color={CREAM} />
      </mesh>
      <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.35, 28]} />
        <Mat color="#1f6e4a" />
      </mesh>
      {[0.25, 0.45].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.31 + (y - 0.25) * 0.25, 0.012, 6, 32]} />
          <Mat color={CREAM} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- RDS: stacked database ---------- */
function RDS({ accent }: P) {
  return (
    <group>
      {[0, 1, 2].map((i) => (
        <group key={i} position={[0, 0.2 + i * 0.28, 0]}>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.32, 0.32, 0.22, 28]} />
            <Mat color={accent} />
          </mesh>
          <mesh position={[0, 0.125, 0]}>
            <cylinderGeometry args={[0.33, 0.33, 0.03, 28]} />
            <Mat color={CREAM} />
          </mesh>
          <Blink position={[0.2, 0, 0.25]} color="#9fe8ff" phase={i} speed={3} />
        </group>
      ))}
    </group>
  );
}

/* ---------- Lambda: hex pillar + floating orb ---------- */
function Lambda({ accent }: P) {
  const orb = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (orb.current) {
      orb.current.position.y = 1.0 + Math.sin(clock.elapsedTime * 2) * 0.06;
      orb.current.rotation.y = clock.elapsedTime * 1.5;
    }
  });
  return (
    <group>
      <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.26, 0.32, 0.66, 6]} />
        <Mat color={CREAM} />
      </mesh>
      <mesh position={[0, 0.74, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.26, 0.08, 6]} />
        <Mat color={accent} />
      </mesh>
      <group ref={orb}>
        <mesh castShadow>
          <octahedronGeometry args={[0.15, 0]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.9} toneMapped={false} flatShading />
        </mesh>
      </group>
      <mesh position={[0, 0.4, 0.29]} rotation={[0, 0, 0.35]}>
        <boxGeometry args={[0.05, 0.32, 0.01]} />
        <Mat color={accent} />
      </mesh>
    </group>
  );
}

/* ---------- CloudFront: globe tower ---------- */
function CloudFront({ accent }: P) {
  const ring = useRef<THREE.Mesh>(null);
  const globe = useRef<THREE.Mesh>(null);
  useFrame((_, d) => {
    if (ring.current) ring.current.rotation.z += d * 0.8;
    if (globe.current) globe.current.rotation.y += d * 0.4;
  });
  return (
    <group>
      <mesh position={[0, 0.12, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.36, 0.16, 24]} />
        <Mat color={CREAM} />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 0.5, 10]} />
        <Mat color={STEEL} />
      </mesh>
      <mesh ref={globe} position={[0, 0.88, 0]} castShadow>
        <icosahedronGeometry args={[0.27, 1]} />
        <meshStandardMaterial color={accent} flatShading roughness={0.4} />
      </mesh>
      <mesh ref={ring} position={[0, 0.88, 0]} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[0.38, 0.02, 8, 40]} />
        <meshStandardMaterial color={CREAM} emissive={accent} emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

/* ---------- Route 53: dispatch post with spinning dish ---------- */
function Route53({ accent }: P) {
  const dish = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (dish.current) dish.current.rotation.y += d * 1.2;
  });
  return (
    <group>
      <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.34, 0.36, 0.34, 8]} />
        <Mat color={accent} />
      </mesh>
      <mesh position={[0, 0.39, 0]}>
        <cylinderGeometry args={[0.36, 0.36, 0.04, 8]} />
        <Mat color={CREAM} />
      </mesh>
      <mesh position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.3, 8]} />
        <Mat color={STEEL} />
      </mesh>
      <group ref={dish} position={[0, 0.72, 0]}>
        <mesh rotation={[-0.9, 0, 0]} castShadow>
          <sphereGeometry args={[0.2, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
          <meshStandardMaterial color={CREAM} side={THREE.DoubleSide} />
        </mesh>
        <Blink position={[0, 0.05, 0.12]} color={accent} speed={4} />
      </group>
    </group>
  );
}

/* ---------- ALB: gate splitting traffic ---------- */
function ALB({ accent }: P) {
  return (
    <group>
      {[-0.28, 0.28].map((x) => (
        <RoundedBox key={x} args={[0.16, 0.7, 0.5]} radius={0.03} position={[x, 0.39, 0]} castShadow receiveShadow>
          <Mat color={CREAM} />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.78, 0.14, 0.56]} radius={0.04} position={[0, 0.8, 0]} castShadow>
        <Mat color={accent} />
      </RoundedBox>
      {[-0.12, 0, 0.12].map((x, i) => (
        <mesh key={x} position={[x, 0.07, 0]}>
          <boxGeometry args={[0.07, 0.02, 0.6]} />
          <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.6 + i * 0.2} />
        </mesh>
      ))}
    </group>
  );
}

/* ---------- API Gateway: arch ---------- */
function APIGW({ accent }: P) {
  return (
    <group>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <boxGeometry args={[0.76, 0.06, 0.5]} />
        <Mat color={CREAM} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <torusGeometry args={[0.3, 0.08, 12, 32, Math.PI]} />
        <Mat color={accent} />
      </mesh>
      <mesh position={[0, 0.1, 0]} castShadow>
        <torusGeometry args={[0.3, 0.085, 4, 32, Math.PI]} />
        <meshStandardMaterial color={CREAM} wireframe />
      </mesh>
      <Blink position={[0, 0.48, 0]} color={accent} speed={3} />
    </group>
  );
}

/* ---------- DynamoDB: twisted hex stack ---------- */
function DynamoDB({ accent }: P) {
  const g = useRef<THREE.Group>(null);
  useFrame((_, d) => {
    if (g.current) g.current.rotation.y += d * 0.3;
  });
  return (
    <group>
      <mesh position={[0, 0.06, 0]} receiveShadow>
        <cylinderGeometry args={[0.36, 0.38, 0.08, 6]} />
        <Mat color={CREAM} />
      </mesh>
      <group ref={g}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, 0.2 + i * 0.17, 0]} rotation={[0, (i * Math.PI) / 12, 0]} castShadow>
            <cylinderGeometry args={[0.3 - i * 0.03, 0.3 - i * 0.03, 0.13, 6]} />
            <Mat color={i % 2 ? CREAM : accent} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ---------- SQS: conveyor with crates ---------- */
function SQS({ accent }: P) {
  const crates = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    crates.current?.children.forEach((c, i) => {
      c.position.x = ((((clock.elapsedTime * 0.25 + i / 3) % 1) + 1) % 1) * 0.66 - 0.33;
    });
  });
  return (
    <group>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, 0.15, 0]} castShadow>
          <boxGeometry args={[0.06, 0.3, 0.42]} />
          <Mat color={STEEL} />
        </mesh>
      ))}
      <RoundedBox args={[0.78, 0.07, 0.42]} radius={0.02} position={[0, 0.32, 0]} castShadow receiveShadow>
        <Mat color="#4a4458" />
      </RoundedBox>
      <group ref={crates}>
        {[0, 1, 2].map((i) => (
          <RoundedBox key={i} args={[0.16, 0.16, 0.16]} radius={0.02} position={[0, 0.44, 0]} castShadow>
            <Mat color={i === 1 ? CREAM : accent} />
          </RoundedBox>
        ))}
      </group>
    </group>
  );
}

const MODELS: Record<ServiceId, (p: P) => React.JSX.Element> = {
  ec2: EC2,
  s3: S3,
  rds: RDS,
  lambda: Lambda,
  cloudfront: CloudFront,
  route53: Route53,
  alb: ALB,
  apigw: APIGW,
  dynamodb: DynamoDB,
  sqs: SQS,
};

/** Visual top (for labels) per model. */
export const TOP: Record<ServiceId, number> = {
  ec2: 1.2, s3: 0.75, rds: 0.85, lambda: 1.2, cloudfront: 1.2,
  route53: 0.95, alb: 0.9, apigw: 0.5, dynamodb: 0.8, sqs: 0.55,
};

export function ServiceModel({ type, accent }: { type: ServiceId; accent: string }) {
  const M = MODELS[type];
  return (
    <group>
      <RoundedBox args={[0.92, 0.06, 0.92]} radius={0.025} position={[0, 0.03, 0]} receiveShadow>
        <Mat color="#e7e1d6" />
      </RoundedBox>
      <M accent={accent} />
    </group>
  );
}

/* ---------- decorations ---------- */
export function Tree({ position, scale = 1, tint = 0 }: { position: [number, number, number]; scale?: number; tint?: number }) {
  const greens = ["#5fbf6a", "#4fae63", "#76c973"];
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.07, 0.3, 6]} />
        <Mat color="#8a5a3c" />
      </mesh>
      <mesh position={[0, 0.45, 0]} castShadow>
        <coneGeometry args={[0.28, 0.5, 7]} />
        <meshStandardMaterial color={greens[tint % 3]} flatShading />
      </mesh>
      <mesh position={[0, 0.7, 0]} castShadow>
        <coneGeometry args={[0.2, 0.38, 7]} />
        <meshStandardMaterial color={greens[(tint + 1) % 3]} flatShading />
      </mesh>
    </group>
  );
}

export function Rock({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <dodecahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial color="#b9b1ac" flatShading />
    </mesh>
  );
}
