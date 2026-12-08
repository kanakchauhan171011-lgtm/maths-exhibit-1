import { Suspense, useEffect, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls, Stars } from "@react-three/drei";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import * as THREE from "three";
import { Leaf } from "./Leaf";
import { Pillar } from "./Pillar";
import { World } from "./World";
import { mats } from "./materials";
import { HINGE_X, VIEWS, clamp01, sim, smooth, type ViewName } from "./sim";

/** Advances the fold animation and drives the shared glow materials. */
function SimDriver() {
  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05);

    if (sim.auto && Math.abs(sim.fold - sim.target) < 0.001) {
      sim.hold -= dt;
      if (sim.hold <= 0) {
        sim.target = sim.target > 0.5 ? 0 : 1;
        sim.hold = 2.2;
      }
    }

    const d = sim.target - sim.fold;
    const step = sim.speed * dt;
    const prev = sim.fold;
    sim.fold = Math.abs(d) <= step ? sim.target : sim.fold + Math.sign(d) * step;

    const moving = Math.abs(sim.fold - prev) > 1e-5 ? 1 : 0;
    sim.activity += (moving - sim.activity) * Math.min(1, dt * 3.5);

    const t = clock.elapsedTime;
    mats.ring.emissiveIntensity = 3.4 + 0.6 * Math.sin(t * 2.2) + 2.6 * sim.activity;
    const engaged = 1 - smooth(clamp01(sim.fold / 0.18));
    mats.lock.emissiveIntensity = 0.35 + 4.2 * engaged;
  });
  return null;
}

/** Smoothly flies the camera to a preset view. */
function CameraRig({ view }: { view: { name: ViewName; id: number } }) {
  const camera = useThree((s) => s.camera);
  const controls = useThree((s) => s.controls) as unknown as {
    target: THREE.Vector3;
    update: () => void;
  } | null;
  const tween = useRef<null | {
    t: number;
    fromPos: THREE.Vector3;
    fromTarget: THREE.Vector3;
    toPos: THREE.Vector3;
    toTarget: THREE.Vector3;
  }>(null);

  useEffect(() => {
    if (!controls || view.id === 0) return;
    const v = VIEWS[view.name];
    tween.current = {
      t: 0,
      fromPos: camera.position.clone(),
      fromTarget: controls.target.clone(),
      toPos: new THREE.Vector3(...v.pos),
      toTarget: new THREE.Vector3(...v.target),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.id]);

  useFrame((_, dt) => {
    const tw = tween.current;
    if (!tw || !controls) return;
    tw.t = Math.min(1, tw.t + dt / 1.3);
    const k = tw.t < 0.5 ? 4 * tw.t ** 3 : 1 - (-2 * tw.t + 2) ** 3 / 2;
    camera.position.lerpVectors(tw.fromPos, tw.toPos, k);
    controls.target.lerpVectors(tw.fromTarget, tw.toTarget, k);
    controls.update();
    if (tw.t >= 1) tween.current = null;
  });
  return null;
}

function Visibility({ showTri }: { showTri: boolean }) {
  useEffect(() => {
    mats.triUp.visible = showTri;
    mats.triDown.visible = showTri;
  }, [showTri]);
  return null;
}

interface Props {
  view: { name: ViewName; id: number };
  showTri: boolean;
  showField: boolean;
  autoOrbit: boolean;
}

export default function BridgeScene({ view, showTri, showField, autoOrbit }: Props) {
  const hero = VIEWS.hero;
  return (
    <Canvas
      shadows="percentage"
      dpr={[1, 1.75]}
      camera={{ position: hero.pos, fov: 40, near: 0.1, far: 500 }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#050914"]} />
      <fog attach="fog" args={["#050914", 60, 190]} />

      <SimDriver />
      <Visibility showTri={showTri} />

      {/* lighting */}
      <hemisphereLight args={["#7d8fd6", "#0b1226", 0.55]} />
      <directionalLight
        position={[-22, 34, 24]}
        intensity={2.4}
        color="#b9c6ff"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={32}
        shadow-camera-bottom={-32}
        shadow-camera-near={1}
        shadow-camera-far={120}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <directionalLight position={[26, 12, -22]} intensity={0.9} color="#ff8fdc" />

      <Suspense fallback={null}>
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={2.2} color="#8fa8ff" position={[-8, 12, 8]} scale={[26, 7, 1]} />
          <Lightformer form="rect" intensity={1.8} color="#ff59d8" position={[14, 4, -10]} scale={[20, 5, 1]} />
          <Lightformer form="rect" intensity={1.0} color="#5ee7ff" position={[0, 6, 20]} scale={[30, 4, 1]} />
        </Environment>
      </Suspense>

      <Stars radius={150} depth={50} count={3000} factor={4} fade speed={0.4} />

      {/* the bridge */}
      <World />
      <Leaf side={-1} />
      <Leaf side={1} />
      <Pillar x={-HINGE_X} showField={showField} />
      <Pillar x={HINGE_X} showField={showField} />

      <OrbitControls
        makeDefault
        target={hero.target}
        enableDamping
        dampingFactor={0.07}
        minDistance={6}
        maxDistance={90}
        maxPolarAngle={Math.PI / 2 - 0.02}
        autoRotate={autoOrbit}
        autoRotateSpeed={0.7}
      />
      <CameraRig view={view} />

      <EffectComposer multisampling={4}>
        <Bloom mipmapBlur intensity={1.0} luminanceThreshold={0.75} luminanceSmoothing={0.25} radius={0.75} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette eskil={false} offset={0.25} darkness={0.75} />
      </EffectComposer>
    </Canvas>
  );
}
