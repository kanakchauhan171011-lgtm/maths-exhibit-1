import * as THREE from "three";

const glow = (hex: string, k: number) => new THREE.Color(hex).multiplyScalar(k);

export const mats = {
  steel: new THREE.MeshStandardMaterial({ color: "#93a6bf", metalness: 0.6, roughness: 0.35 }),
  brace: new THREE.MeshStandardMaterial({ color: "#66788f", metalness: 0.55, roughness: 0.45 }),
  rail: new THREE.MeshStandardMaterial({ color: "#cfd8e6", metalness: 0.7, roughness: 0.3 }),
  deck: new THREE.MeshStandardMaterial({ color: "#2a2f3a", metalness: 0.1, roughness: 0.85 }),
  curb: new THREE.MeshStandardMaterial({ color: "#8d95a1", roughness: 0.9 }),
  dash: new THREE.MeshStandardMaterial({ color: "#efe9cf", roughness: 0.7 }),
  concrete: new THREE.MeshStandardMaterial({ color: "#a0a8b3", roughness: 0.92, metalness: 0.02 }),
  concreteDark: new THREE.MeshStandardMaterial({ color: "#6f7885", roughness: 0.95 }),
  land: new THREE.MeshStandardMaterial({ color: "#222c40", roughness: 0.96 }),
  road: new THREE.MeshStandardMaterial({ color: "#343b4a", roughness: 0.85, metalness: 0.1 }),
  skyline: new THREE.MeshStandardMaterial({ color: "#10172b", roughness: 0.9, metalness: 0.1 }),
  hinge: new THREE.MeshStandardMaterial({ color: "#b9c4d5", metalness: 0.85, roughness: 0.25 }),
  coil: new THREE.MeshStandardMaterial({ color: "#2b2f3a", metalness: 0.8, roughness: 0.35 }),
  led: new THREE.MeshBasicMaterial({ color: glow("#5ee7ff", 2.2), toneMapped: false }),
  lamp: new THREE.MeshBasicMaterial({ color: glow("#ffd9a0", 2.4), toneMapped: false }),
  ring: new THREE.MeshStandardMaterial({
    color: "#2a0626",
    emissive: "#ff2bd6",
    emissiveIntensity: 3.5,
    metalness: 0.3,
    roughness: 0.35,
    toneMapped: false,
  }),
  ringCore: new THREE.MeshBasicMaterial({ color: glow("#ffc4f3", 2.2), toneMapped: false }),
  lock: new THREE.MeshStandardMaterial({
    color: "#2a0626",
    emissive: "#ff2bd6",
    emissiveIntensity: 4,
    metalness: 0.3,
    roughness: 0.35,
    toneMapped: false,
  }),
  triUp: new THREE.MeshBasicMaterial({
    color: "#38bdf8",
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
  triDown: new THREE.MeshBasicMaterial({
    color: "#fbbf24",
    transparent: true,
    opacity: 0.2,
    side: THREE.DoubleSide,
    depthWrite: false,
  }),
};
