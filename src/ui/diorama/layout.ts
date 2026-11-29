// The diorama's geometry, kept apart from three.js so it can be tested: where the board's
// 0–100 % rects lie on the paper ground, and the CSS transform that lays the flat board's
// overlays (zones, markers, sweeps) onto that ground as the camera sees it.

/** The ground's size in world units: the board is 4 wide to 5 deep, like the flat scene. */
export const BOARD_W = 10;
export const BOARD_D = 12.5;

/** A point on the board, in percent (x left→right, y far→near), on the ground. */
export function toWorld(xPct: number, yPct: number): { x: number; z: number } {
  return { x: (xPct / 100 - 0.5) * BOARD_W, z: (yPct / 100 - 0.5) * BOARD_D };
}

/** A zone's rect (left, top, width, height in %) as a ground tile: centre and size in world units. */
export function tile(rect: readonly [number, number, number, number]): { x: number; z: number; w: number; d: number } {
  const [x, y, w, h] = rect;
  const c = toWorld(x + w / 2, y + h / 2);
  return { x: c.x, z: c.z, w: (w / 100) * BOARD_W, d: (h / 100) * BOARD_D };
}

type Mat3 = [number, number, number, number, number, number, number, number, number];

const adj = (m: Mat3): Mat3 => [
  m[4] * m[8] - m[5] * m[7], m[2] * m[7] - m[1] * m[8], m[1] * m[5] - m[2] * m[4],
  m[5] * m[6] - m[3] * m[8], m[0] * m[8] - m[2] * m[6], m[2] * m[3] - m[0] * m[5],
  m[3] * m[7] - m[4] * m[6], m[1] * m[6] - m[0] * m[7], m[0] * m[4] - m[1] * m[3],
];
const mulMM = (a: Mat3, b: Mat3): Mat3 => {
  const c = Array(9).fill(0) as Mat3;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) for (let k = 0; k < 3; k++) c[3 * i + j] += a[3 * i + k] * b[3 * k + j];
  return c;
};
const mulMV = (m: Mat3, v: [number, number, number]): [number, number, number] => [
  m[0] * v[0] + m[1] * v[1] + m[2] * v[2],
  m[3] * v[0] + m[4] * v[1] + m[5] * v[2],
  m[6] * v[0] + m[7] * v[1] + m[8] * v[2],
];
function basisToPoints(p: [number, number][]): Mat3 {
  const m: Mat3 = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1];
  const v = mulMV(adj(m), [p[3][0], p[3][1], 1]);
  return mulMM(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]);
}

export type Quad = [[number, number], [number, number], [number, number], [number, number]];

/**
 * The homography that takes the rectangle (0,0)–(w,h) to a quad on screen, corners in the
 * order top-left, top-right, bottom-left, bottom-right.
 */
export function homography(w: number, h: number, to: Quad): Mat3 {
  const s = basisToPoints([[0, 0], [w, 0], [0, h], [w, h]]);
  const d = basisToPoints(to);
  const t = mulMM(d, adj(s));
  return t.map((x) => x / t[8]) as Mat3;
}

/** Where the homography sends a point. */
export function project(m: Mat3, x: number, y: number): [number, number] {
  const [a, b, c] = mulMV(m, [x, y, 1]);
  return [a / c, b / c];
}

/** The homography as a CSS transform (with transform-origin 0 0). */
export function matrix3d(m: Mat3): string {
  const t = [m[0], m[3], 0, m[6], m[1], m[4], 0, m[7], 0, 0, 1, 0, m[2], m[5], 0, m[8]];
  return `matrix3d(${t.map((x) => +x.toFixed(9)).join(',')})`;
}
