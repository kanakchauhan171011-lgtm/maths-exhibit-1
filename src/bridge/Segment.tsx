import { memo, useMemo } from "react";
import type {} from "@react-three/fiber";
import { buildSegment } from "./geometry";
import { mats } from "./materials";

interface Props {
  L: number;
  n: number;
  railStart?: number;
  curbStart?: number;
}

/** A deck + isosceles-triangle (Warren) truss segment. */
export const Segment = memo(function Segment({ L, n, railStart = 0, curbStart = 0 }: Props) {
  const g = useMemo(() => buildSegment(L, n, railStart, curbStart), [L, n, railStart, curbStart]);
  return (
    <group>
      <mesh geometry={g.deck} material={mats.deck} castShadow receiveShadow dispose={null} />
      <mesh geometry={g.curb} material={mats.curb} castShadow receiveShadow dispose={null} />
      <mesh geometry={g.dash} material={mats.dash} receiveShadow dispose={null} />
      <mesh geometry={g.led} material={mats.led} dispose={null} />
      <mesh geometry={g.steel} material={mats.steel} castShadow receiveShadow dispose={null} />
      <mesh geometry={g.brace} material={mats.brace} castShadow receiveShadow dispose={null} />
      <mesh geometry={g.rail} material={mats.rail} castShadow dispose={null} />
      <mesh geometry={g.triUp} material={mats.triUp} renderOrder={5} dispose={null} />
      <mesh geometry={g.triDown} material={mats.triDown} renderOrder={5} dispose={null} />
    </group>
  );
});
