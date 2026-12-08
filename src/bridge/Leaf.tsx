import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Segment } from "./Segment";
import { mats } from "./materials";
import {
  BOT_Y,
  DECK_W,
  DECK_Y,
  HINGE_X,
  LEN_A,
  LEN_B,
  LEN_C,
  TOP_Y,
  leafAngles,
  sim,
} from "./sim";

function HingePin() {
  return (
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh material={mats.hinge} castShadow>
        <cylinderGeometry args={[0.17, 0.17, DECK_W + 0.5, 20]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} material={mats.hinge} position={[0, s * (DECK_W / 2 + 0.16), 0]} castShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.12, 24]} />
        </mesh>
      ))}
    </group>
  );
}

/** Ring magnet latch at the tip: two facing rings pull the leaves together. */
function TipMagnet() {
  const y = (TOP_Y + BOT_Y) / 2;
  return (
    <group position={[LEN_C - 0.02, y, 0]} rotation={[0, Math.PI / 2, 0]}>
      <mesh material={mats.lock}>
        <torusGeometry args={[0.75, 0.12, 16, 56]} />
      </mesh>
      <mesh material={mats.ringCore}>
        <torusGeometry args={[0.75, 0.04, 8, 56]} />
      </mesh>
      <mesh material={mats.coil} position={[0, 0, -0.05]}>
        <cylinderGeometry args={[0.55, 0.55, 0.08, 32]} />
      </mesh>
    </group>
  );
}

/**
 * One half of the bridge.
 * Local +x points toward the centre of the span; the origin is the pier hinge.
 *   A: fixed span (bank -> pier), extends toward -x
 *   B: leaf that lifts about the pier hinge
 *   C: tip that curls up further about its own hinge
 */
export function Leaf({ side }: { side: 1 | -1 }) {
  const bRef = useRef<THREE.Group>(null);
  const cRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const { b, c } = leafAngles(sim.fold);
    if (bRef.current) bRef.current.rotation.z = b;
    if (cRef.current) cRef.current.rotation.z = c;
  });

  return (
    <group position={[side * HINGE_X, DECK_Y, 0]} rotation={[0, side === 1 ? Math.PI : 0, 0]}>
      <group rotation={[0, Math.PI, 0]}>
        <Segment L={LEN_A} n={6} />
      </group>
      <HingePin />
      <group ref={bRef}>
        <Segment L={LEN_B} n={2} railStart={1.2} curbStart={0.5} />
        <group ref={cRef} position={[LEN_B, 0, 0]}>
          <HingePin />
          <Segment L={LEN_C} n={1} railStart={1.0} curbStart={0.5} />
          <TipMagnet />
        </group>
      </group>
    </group>
  );
}
