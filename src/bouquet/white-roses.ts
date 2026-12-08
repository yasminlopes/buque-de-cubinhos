import { plantLeaf, plantWhiteRose, toSpot, type Vector } from './flowers.ts';
import { createGrid } from './grid.ts';
import { FRONT, getPeak, growStem, OPENING, wrapSheet, type Sheet } from './sheet.ts';
import { addStems, tieRibbon } from './wrapping.ts';

const ROSES: [center: Vector, normal: Vector, radius: number][] = [
  [[-21, 31, -4], [-0.25, 0.5, 0.83], 14.5],
  [[9, 32, -4], [0.12, 0.5, 0.86], 14.5],
  [[-5, 11, 12], [0.02, 0.36, 0.93], 14.5],
  [[19, 3, 15], [0.35, 0.1, 0.93], 10],
  [[32, 15, 0], [0.85, 0.25, 0.46], 13],
  [[-19, -9, 18], [-0.15, 0.02, 0.98], 14],
];

const LEAVES: [center: Vector, twist: number, length: number][] = [
  [[-27, 8, 2], -0.2, 20], [[-25, 2, 0], 0.35, 19], [[17, 20, -2], -2.2, 20], [[14, -8, 14], 2.6, 18],
  [[-8, 36, -14], -1.4, 19], [[24, 30, -12], -2.3, 18], [[4, -8, 16], 2.1, 15], [[-32, 22, -10], -0.6, 18],
];

const LEAF_COLORS: [number, number] = [0x234a30, 0x5d8a5c];
const RIBBON = 0xf1ece0;

const CELLOPHANE: Sheet = {
  colors: [0x8fa3c4, 0xffffff],
  inset: 0,
  waist: 0.35,
  isClear: true,
  getRim: (angle) =>
    OPENING - 12 +
    Math.max(
      58 * getPeak(angle, -FRONT - 0.5, 1.4),
      62 * getPeak(angle, -FRONT + 0.6, 1.3),
      34 * getPeak(angle, 0.1, 0.9),
      30 * getPeak(angle, Math.PI - 0.1, 0.8),
    ),
};

export function buildWhiteRoses() {
  const grid = createGrid();
  const roses = ROSES.map(([center, normal, radius], index) => ({ spot: toSpot(center, normal, index * 1.7), radius }));

  addStems(grid, 30);
  for (const { spot } of roses) growStem(grid, spot);
  for (const [center, twist, length] of LEAVES) {
    const spot = toSpot(center, [center[0] * 0.008, 0.2, 0.97], twist);
    growStem(grid, spot);
    plantLeaf(grid, spot, length, LEAF_COLORS);
  }
  for (const { spot, radius } of roses) plantWhiteRose(grid, spot, radius);
  wrapSheet(grid, CELLOPHANE);
  tieRibbon(grid, RIBBON, 0.5);
  return grid.getVisible();
}
