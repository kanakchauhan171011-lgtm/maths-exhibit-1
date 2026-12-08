import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import { mats } from "./materials";
import { DECK_W, PILLAR_TOP, sim } from "./sim";

const RING_Y = [1.4, 2.4, 3.3];
const RING_R = [1.42, 1.6, 1.42];
const FIELD_Y = 2.4;
const COILS = 10;

/** A glowing ring magnet: emissive torus + hot core + dark coil clamps. */
function RingMagnet({ radius }: { radius: number }) {
  return (
    <group>
      <mesh material={mats.ring} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <torusGeometry args={[radius, 0.14, 20, 96]} />
      </mesh>
      <mesh material={mats.ringCore} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius, 0.05, 10, 96]} />
      </mesh>
      {Array.from({ length: COILS }).map((_, k) => {
        const a = (k / COILS) * Math.PI * 2;
        return (
          <mesh
            key={k}
            material={mats.coil}
            position={[Math.cos(a) * radius, 0, Math.sin(a) * radius]}
            rotation={[0, -a, 0]}
            castShadow
          >
            <boxGeometry args={[0.36, 0.3, 0.22]} />
          </mesh>
        );
      })}
    </group>
  );
}

/** Dipole-style magnetic field loops around the pillar (r = L sin²θ). */
function FieldLines({ groupRef }: { groupRef: React.RefObject<THREE.Group | null> }) {
  const lines = useMemo(() => {
    const out: [number, number, number][][] = [];
    [2.0, 2.9, 3.8].forEach((L, si) => {
      const count = 8;
      for (let k = 0; k < count; k++) {
        const phi = (k / count) * Math.PI * 2 + si * 0.25;
        const pts: [number, number, number][] = [];
        const N = 64;
        for (let j = 0; j <= N; j++) {
          const th = 0.16 + ((Math.PI - 0.32) * j) / N;
          const r = L * Math.sin(th) ** 2;
          pts.push([
            r * Math.sin(th) * Math.cos(phi),
            r * Math.cos(th),
            r * Math.sin(th) * Math.sin(phi),
          ]);
        }
        out.push(pts);
      }
    });
    return out;
  }, []);

  return (
    <group ref={groupRef} position={[0, FIELD_Y, 0]}>
      {lines.map((pts, i) => (
        <Line
          key={i}
          points={pts}
          color="#ff4fe0"
          lineWidth={1.1}
          transparent
          opacity={0.55}
          dashed
          dashSize={0.28}
          gapSize={0.2}
        />
      ))}
    </group>
  );
}

export function Pillar({ x, showField }: { x: number; showField: boolean }) {
  const ringRefs = useRef<(THREE.Group | null)[]>([]);
  const light = useRef<THREE.PointLight>(null);
  const field = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const act = sim.activity;
    ringRefs.current.forEach((g, i) => {
      if (!g) return;
      g.position.y = RING_Y[i] + Math.sin(t * 1.5 + i * 1.4) * (0.04 + 0.05 * act);
      g.rotation.y = t * (0.3 + 1.6 * act) * (i % 2 ? -1 : 1);
    });
    if (light.current) light.current.intensity = 16 + 5 * Math.sin(t * 2 + x) + 30 * act;
    if (field.current) {
      field.current.children.forEach((c, i) => {
        const mat = (c as THREE.Mesh).material as unknown as { dashOffset?: number } | undefined;
        if (mat) mat.dashOffset = -t * (0.8 + act) - i * 0.17;
      });
    }
  });

  const shaftTop = PILLAR_TOP - 0.5;
  const shaftBottom = 1.35;

  return (
    <group position={[x, 0, 0]}>
      {/* footing + flared base */}
      <mesh material={mats.concreteDark} position={[0, 0.17, 0]} rotation={[0, Math.PI / 8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.15, 2.25, 0.36, 8]} />
      </mesh>
      <mesh material={mats.concrete} position={[0, 0.86, 0]} rotation={[0, Math.PI / 8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.02, 1.85, 1.02, 8]} />
      </mesh>
      {/* shaft */}
      <mesh
        material={mats.concrete}
        position={[0, (shaftTop + shaftBottom) / 2, 0]}
        rotation={[0, Math.PI / 8, 0]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[1.0, 1.02, shaftTop - shaftBottom, 8]} />
      </mesh>
      {/* collars */}
      {[1.38, shaftTop - 0.08].map((y) => (
        <mesh key={y} material={mats.concreteDark} position={[0, y, 0]} rotation={[0, Math.PI / 8, 0]} castShadow>
          <cylinderGeometry args={[1.1, 1.1, 0.14, 8]} />
        </mesh>
      ))}
      {/* pier cap that carries the truss */}
      <mesh material={mats.concrete} position={[0, PILLAR_TOP - 0.25, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.6, 0.5, DECK_W + 0.3]} />
      </mesh>

      {/* levitating ring magnets */}
      {RING_Y.map((y, i) => (
        <group
          key={i}
          position={[0, y, 0]}
          ref={(el) => {
            ringRefs.current[i] = el;
          }}
        >
          <RingMagnet radius={RING_R[i]} />
        </group>
      ))}

      <group visible={showField}>
        <FieldLines groupRef={field} />
      </group>

      <pointLight ref={light} position={[0, 2.4, 0]} color="#ff35da" intensity={18} distance={15} decay={2} />
    </group>
  );
}
