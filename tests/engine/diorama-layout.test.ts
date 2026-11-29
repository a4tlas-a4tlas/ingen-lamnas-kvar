import { describe, expect, it } from 'vitest';
import { ROAD } from '../../src/engine/encounters/road';
import { BOARD_D, BOARD_W, homography, matrix3d, project, tile, toWorld, type Quad } from '../../src/ui/diorama/layout';
import { slotIn } from '../../src/ui/scene';

describe('the diorama’s layout', () => {
  it('lays the board’s corners at the ground’s corners, far at the back', () => {
    expect(toWorld(0, 0)).toEqual({ x: -BOARD_W / 2, z: -BOARD_D / 2 });
    expect(toWorld(100, 100)).toEqual({ x: BOARD_W / 2, z: BOARD_D / 2 });
    expect(toWorld(50, 50)).toEqual({ x: 0, z: 0 });
  });

  it('every zone of the road is a tile on the ground, and every token slot lies on its tile', () => {
    for (const z of ROAD.zones) {
      const t = tile(z.rect);
      expect(Math.abs(t.x) + t.w / 2).toBeLessThanOrEqual(BOARD_W / 2 + 1e-9);
      expect(Math.abs(t.z) + t.d / 2).toBeLessThanOrEqual(BOARD_D / 2 + 1e-9);
      for (let n = 1; n <= 6; n++) for (let i = 0; i < n; i++) {
        const s = slotIn(z, i, n);
        const p = toWorld(s.x, s.y);
        expect(Math.abs(p.x - t.x)).toBeLessThanOrEqual(t.w / 2 + 1e-9);
        expect(Math.abs(p.z - t.z)).toBeLessThanOrEqual(t.d / 2 + 1e-9);
      }
    }
  });

  it('the overlay’s transform takes the flat board’s corners to the ground’s corners on screen', () => {
    const quad: Quad = [[120, 80], [380, 80], [-20, 470], [520, 470]];
    const m = homography(400, 500, quad);
    const corners: [number, number][] = [[0, 0], [400, 0], [0, 500], [400, 500]];
    corners.forEach(([x, y], i) => {
      const [px, py] = project(m, x, y);
      expect(px).toBeCloseTo(quad[i][0], 6);
      expect(py).toBeCloseTo(quad[i][1], 6);
    });
    expect(matrix3d(m)).toMatch(/^matrix3d\((-?[\d.e-]+,){15}-?[\d.e-]+\)$/);
  });
});
