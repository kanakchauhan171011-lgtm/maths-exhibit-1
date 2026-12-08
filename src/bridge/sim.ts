import { MathUtils } from "three";

/* ------------------------------------------------------------------ */
/*  Bridge dimensions (metres, world units)                            */
/* ------------------------------------------------------------------ */
export const DECK_W = 5; // deck width (z)
export const SLAB_T = 0.25; // deck slab thickness
export const TRUSS_Z = 2.2; // z-offset of each side truss
export const TRUSS_H = 2.2; // distance between chord centre-lines
export const TOP_Y = -0.24; // top chord y (relative to slab centre-line)
export const BOT_Y = TOP_Y - TRUSS_H; // bottom chord y
export const DECK_Y = 6.875; // slab centre-line height above water
export const HINGE_X = 6.05; // pier / hinge position from centre
export const LEN_A = 12; // fixed span (bank -> pier)
export const LEN_B = 4; // lifting leaf
export const LEN_C = 2; // folding tip
export const PILLAR_TOP = DECK_Y + BOT_Y - 0.11;
export const BANK_X = HINGE_X + LEN_A; // quay edge

/* Isosceles triangle used by every truss panel */
const PANEL = 2;
const baseAngle = MathUtils.radToDeg(Math.atan2(TRUSS_H, PANEL / 2));
export const TRI = {
  base: PANEL,
  height: TRUSS_H,
  leg: Math.hypot(PANEL / 2, TRUSS_H),
  baseAngle,
  apex: 180 - 2 * baseAngle,
};

/* ------------------------------------------------------------------ */
/*  Fold animation                                                     */
/* ------------------------------------------------------------------ */
export const B_MAX = MathUtils.degToRad(62); // leaf lifts about the pier hinge
export const C_MAX = MathUtils.degToRad(50); // tip curls further (relative)

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const smooth = (x: number) => x * x * (3 - 2 * x);

/** Staged motion: leaf lifts first, tip curls a little later. */
export function leafAngles(fold: number) {
  const b = smooth(clamp01(fold / 0.65)) * B_MAX;
  const c = smooth(clamp01((fold - 0.3) / 0.7)) * C_MAX;
  return { b, c };
}

/** Shared mutable simulation state (read every frame by the 3D scene). */
export const sim = {
  fold: 0, // 0 = closed, 1 = fully folded open
  target: 0,
  auto: true,
  hold: 1.4,
  speed: 0.2, // fold units per second
  activity: 0, // 0..1 smoothed "bridge is moving" signal
};

export type ViewName = "hero" | "side" | "top" | "pillar";

export const VIEWS: Record<
  ViewName,
  { pos: [number, number, number]; target: [number, number, number]; label: string }
> = {
  hero: { pos: [17, 12.5, 43], target: [0, 5.5, 0], label: "Hero" },
  side: { pos: [0, 7.5, 50], target: [0, 5, 0], label: "Side" },
  top: { pos: [0, 56, 8], target: [0, 0, 0], label: "Top" },
  pillar: { pos: [12.5, 4.8, 9.5], target: [6, 3, 0], label: "Pillar" },
};
