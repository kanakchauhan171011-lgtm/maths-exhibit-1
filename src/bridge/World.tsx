import { useMemo } from "react";
import * as THREE from "three";
import { MeshReflectorMaterial } from "@react-three/drei";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { mats } from "./materials";
import { BANK_X, DECK_W } from "./sim";

const windowMat = new THREE.MeshBasicMaterial({
  color: new THREE.Color("#ffcf8a").multiplyScalar(1.1),
  toneMapped: false,
});

function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const LAND_TOP = 6.9;

/** Distant dark buildings with a few lit windows, built as two merged meshes. */
function Skyline({ side }: { side: 1 | -1 }) {
  const { blocks, windows } = useMemo(() => {
    const r = rng(side === 1 ? 7 : 19);
    const b: THREE.BufferGeometry[] = [];
    const w: THREE.BufferGeometry[] = [];
    for (let i = 0; i < 26; i++) {
      const sx = 4 + r() * 6;
      const sz = 4 + r() * 7;
      const h = 5 + r() * 20;
      const x = 48 + r() * 44;
      let z = (r() - 0.5) * 110;
      if (Math.abs(z) < sz / 2 + 7) z += z < 0 ? -14 : 14;
      const g = new THREE.BoxGeometry(sx, h, sz);
      g.translate(side * x, LAND_TOP + h / 2, z);
      b.push(g);
      // windows on the face looking at the river
      const faceX = side * (x - sx / 2) - side * 0.03;
      const cols = Math.floor(sz / 1.6);
      const rows = Math.floor(h / 2.2);
      for (let cI = 0; cI < cols; cI++) {
        for (let rI = 0; rI < rows; rI++) {
          if (r() < 0.72) continue;
          const wg = new THREE.BoxGeometry(0.06, 0.7, 0.8);
          wg.translate(faceX, LAND_TOP + 1.4 + rI * 2.2, z - sz / 2 + 0.9 + cI * 1.6);
          w.push(wg);
        }
      }
    }
    const blocks = mergeGeometries(b)!;
    const windows = mergeGeometries(w)!;
    return { blocks, windows };
  }, [side]);

  return (
    <group>
      <mesh geometry={blocks} material={mats.skyline} dispose={null} />
      <mesh geometry={windows} material={windowMat} dispose={null} />
    </group>
  );
}

function Lamp({ x, z }: { x: number; z: number }) {
  return (
    <group position={[x, 7.0, z]}>
      <mesh material={mats.coil} position={[0, 1.7, 0]} castShadow>
        <cylinderGeometry args={[0.06, 0.09, 3.4, 8]} />
      </mesh>
      <mesh material={mats.lamp} position={[0, 3.45, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
      </mesh>
    </group>
  );
}

function Bank({ side }: { side: 1 | -1 }) {
  const width = 100;
  const cx = side * (BANK_X + width / 2);
  return (
    <group>
      {/* land mass */}
      <mesh material={mats.land} position={[cx, LAND_TOP / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, LAND_TOP, 130]} />
      </mesh>
      {/* quay wall coping */}
      <mesh material={mats.concrete} position={[side * (BANK_X + 0.35), LAND_TOP + 0.08, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.7, 0.16, 130]} />
      </mesh>
      {/* road continuing from the deck */}
      <mesh material={mats.road} position={[side * (BANK_X + 18), LAND_TOP + 0.05, 0]} receiveShadow>
        <boxGeometry args={[36, 0.1, DECK_W]} />
      </mesh>
      {Array.from({ length: 18 }).map((_, k) => (
        <mesh
          key={k}
          material={mats.dash}
          position={[side * (BANK_X + 1 + k * 2), LAND_TOP + 0.103, 0]}
        >
          <boxGeometry args={[0.9, 0.012, 0.1]} />
        </mesh>
      ))}
      {/* lamps */}
      {[0, 1, 2, 3].flatMap((k) =>
        [-1, 1].map((s) => (
          <Lamp key={`${k}-${s}`} x={side * (BANK_X + 3 + k * 7)} z={s * 3.4} />
        ))
      )}
      <Skyline side={side} />
    </group>
  );
}

export function World() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 0]}>
        <planeGeometry args={[500, 500]} />
        <MeshReflectorMaterial
          blur={[400, 120]}
          resolution={768}
          mixBlur={1.1}
          mixStrength={30}
          mixContrast={1.1}
          roughness={1}
          depthScale={1.1}
          minDepthThreshold={0.5}
          maxDepthThreshold={1.4}
          color="#0a1830"
          metalness={0.6}
          mirror={0.85}
        />
      </mesh>
      <Bank side={-1} />
      <Bank side={1} />
    </group>
  );
}
