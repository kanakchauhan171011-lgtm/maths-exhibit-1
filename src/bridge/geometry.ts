import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { BOT_Y, DECK_W, SLAB_T, TOP_Y, TRUSS_Z } from "./sim";

type V3 = [number, number, number];
const UP = new THREE.Vector3(0, 1, 0);

/** Square-section beam running from point a to point b. */
export function beamGeo(a: V3, b: V3, t: number, t2: number = t) {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const g = new THREE.BoxGeometry(t, len, t2);
  const q = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
  const m = new THREE.Matrix4().compose(
    va.clone().add(vb).multiplyScalar(0.5),
    q,
    new THREE.Vector3(1, 1, 1)
  );
  g.applyMatrix4(m);
  return g;
}

export function boxGeo(c: V3, s: V3) {
  const g = new THREE.BoxGeometry(s[0], s[1], s[2]);
  g.translate(c[0], c[1], c[2]);
  return g;
}

function merge(list: THREE.BufferGeometry[]) {
  const m = mergeGeometries(list, false)!;
  list.forEach((g) => g.dispose());
  return m;
}

function triGeo(positions: number[]) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  return g;
}

export interface SegmentGeo {
  deck: THREE.BufferGeometry;
  steel: THREE.BufferGeometry;
  brace: THREE.BufferGeometry;
  rail: THREE.BufferGeometry;
  curb: THREE.BufferGeometry;
  led: THREE.BufferGeometry;
  dash: THREE.BufferGeometry;
  triUp: THREE.BufferGeometry;
  triDown: THREE.BufferGeometry;
}
const cache = new Map<string, SegmentGeo>();

/**
 * One truss segment: x runs 0 -> L, y = 0 is the slab centre-line.
 * Warren truss: every panel is an isosceles triangle
 * (base = panel length on a chord, apex on the opposite chord).
 */
export function buildSegment(L: number, n: number, railStart = 0, curbStart = 0): SegmentGeo {
  const key = `${L}|${n}|${railStart}|${curbStart}`;
  const hit = cache.get(key);
  if (hit) return hit;

  const p = L / n;
  const yt = TOP_Y;
  const yb = BOT_Y;
  const Z = TRUSS_Z;

  const steel: THREE.BufferGeometry[] = [];
  const brace: THREE.BufferGeometry[] = [];
  const rail: THREE.BufferGeometry[] = [];
  const curb: THREE.BufferGeometry[] = [];
  const led: THREE.BufferGeometry[] = [];
  const dash: THREE.BufferGeometry[] = [];
  const up: number[] = [];
  const down: number[] = [];

  for (const z of [-Z, Z]) {
    // chords + end posts
    steel.push(beamGeo([0, yt, z], [L, yt, z], 0.22));
    steel.push(beamGeo([0, yb, z], [L, yb, z], 0.22));
    steel.push(beamGeo([0.08, yb, z], [0.08, yt, z], 0.18));
    steel.push(beamGeo([L - 0.08, yb, z], [L - 0.08, yt, z], 0.18));

    for (let i = 0; i < n; i++) {
      const x0 = i * p;
      const xm = x0 + p / 2;
      const x1 = x0 + p;
      // diagonals
      steel.push(beamGeo([x0, yb, z], [xm, yt, z], 0.14));
      steel.push(beamGeo([xm, yt, z], [x1, yb, z], 0.14));
      // isosceles fills
      up.push(x0, yb, z, x1, yb, z, xm, yt, z);
      if (i < n - 1) down.push(xm, yt, z, xm + p, yt, z, x1, yb, z);
    }
  }

  // transverse beams (bottom nodes + floor beams at top nodes)
  for (let i = 0; i <= n; i++) {
    const x = Math.min(L - 0.08, Math.max(0.08, i * p));
    brace.push(beamGeo([x, yb, -Z], [x, yb, Z], 0.18));
  }
  for (let i = 0; i < n; i++) {
    const xm = i * p + p / 2;
    brace.push(beamGeo([xm, TOP_Y, -Z], [xm, TOP_Y, Z], 0.16));
    // lateral X-bracing in the bottom plane
    const flip = i % 2 === 0;
    brace.push(
      beamGeo(
        [i * p, yb, flip ? -Z : Z],
        [(i + 1) * p, yb, flip ? Z : -Z],
        0.1
      )
    );
  }
  brace.push(beamGeo([0.08, TOP_Y, -Z], [0.08, TOP_Y, Z], 0.16));
  brace.push(beamGeo([L - 0.08, TOP_Y, -Z], [L - 0.08, TOP_Y, Z], 0.16));

  // railings, curbs, LED strips
  const rLen = L - railStart;
  const m = Math.max(1, Math.round(rLen / 1));
  for (const s of [-1, 1]) {
    const z = s * (DECK_W / 2 - 0.12);
    if (rLen > 0.2) {
      rail.push(beamGeo([railStart, 1.05, z], [L, 1.05, z], 0.08));
      rail.push(beamGeo([railStart, 0.6, z], [L, 0.6, z], 0.05));
      for (let k = 0; k <= m; k++) {
        const x = Math.min(L - 0.05, Math.max(railStart + 0.05, railStart + (k * rLen) / m));
        rail.push(beamGeo([x, 0.12, z], [x, 1.05, z], 0.07));
      }
    }
    const cl = L - curbStart;
    curb.push(boxGeo([curbStart + cl / 2, SLAB_T / 2 + 0.07, s * (DECK_W / 2 - 0.14)], [cl, 0.14, 0.28]));
    led.push(boxGeo([curbStart + cl / 2, SLAB_T / 2 + 0.16, s * (DECK_W / 2 - 0.14)], [cl - 0.1, 0.03, 0.05]));
  }

  // centre line dashes
  const dn = Math.max(1, Math.floor(L / 1));
  for (let k = 0; k < dn; k++) {
    const x = ((k + 0.5) * L) / dn;
    dash.push(boxGeo([x, SLAB_T / 2 + 0.006, 0], [Math.min(0.5, L / dn - 0.3), 0.012, 0.1]));
  }

  const geo: SegmentGeo = {
    deck: boxGeo([L / 2, 0, 0], [L, SLAB_T, DECK_W]),
    steel: merge(steel),
    brace: merge(brace),
    rail: merge(rail.length ? rail : [boxGeo([0, -50, 0], [0.01, 0.01, 0.01])]),
    curb: merge(curb),
    led: merge(led),
    dash: merge(dash),
    triUp: triGeo(up),
    triDown: triGeo(down.length ? down : [0, 0, 0, 0, 0, 0, 0, 0, 0]),
  };
  cache.set(key, geo);
  return geo;
}
