import { createRandom, mix } from './color.ts';
import { LEAF, LEAF_DARK, plantLeaf, plantPompon, plantSunflower, toSpot, type Vector } from './flowers.ts';
import { createGrid } from './grid.ts';
import { FRONT, getPeak, growStem, OPENING, wrapSheet, type Sheet } from './sheet.ts';
import { addStems, tieRibbon } from './wrapping.ts';

const NAVY = [0x273657, 0x50648f] as const;
const KRAFT = [0xb98a5c, 0xdcb488] as const;
const GOLD = 0xdcbf72;

const SUNFLOWERS: [center: Vector, normal: Vector, radius: number][] = [
  [[9, 23, 2], [0.12, 0.42, 0.9], 15.5],
  [[-15, 13, 13], [-0.22, 0.34, 0.91], 15.5],
  [[12, 1, 24], [0.16, 0.4, 0.9], 11.5],
];

const POMPONS: Vector[] = [
  [-29, 27, -2], [-21, 33, -5], [-33, 18, 3], [-13, 34, -8], [-25, 35, -10],
  [27, 14, 14], [35, 9, 11], [29, 5, 20], [37, 1, 15], [33, 18, 6], [24, -2, 26],
  [27, 34, -8], [33, 28, -6], [-5, 3, 30], [-31, 8, 17], [-26, 2, 24], [2, 34, -10], [-3, 10, 22], [30, 22, 0],
];

const LEAVES: [center: Vector, twist: number, length: number][] = [
  [[-30, 8, 6], -0.75, 19], [[-24, 18, -6], -1.2, 21], [[-34, 2, 10], -0.35, 13],
  [[25, 20, 0], -2.1, 22], [[34, 4, 6], -2.5, 18], [[18, 26, -8], -1.7, 20], [[-4, 28, -10], -1.5, 20],
];

const getNavyRim = (angle: number) =>
  OPENING - 5 +
  Math.max(
    70 * getPeak(angle, -FRONT - 0.4, 1.35),
    74 * getPeak(angle, -FRONT + 0.45, 1.25),
    40 * getPeak(angle, -0.2, 0.8),
    32 * getPeak(angle, Math.PI + 0.1, 0.75),
  );

const getKraftRim = (angle: number) =>
  OPENING - 8 +
  Math.max(
    25 * getPeak(angle, FRONT + 0.75, 0.8),
    22 * getPeak(angle, FRONT - 0.35, 0.8),
    66 * getPeak(angle, -FRONT - 0.75, 0.7),
  );

const SHEETS: Sheet[] = [
  { colors: KRAFT, inset: 3, getRim: getKraftRim },
  { colors: NAVY, inset: 0, getRim: getNavyRim },
];

export function buildSunflowers() {
  const random = createRandom(17);
  const grid = createGrid();

  addStems(grid);
  for (let x = -40; x <= 40; x++) {
    for (let z = -40; z <= 40; z++) {
      const ratio = Math.hypot(x, z) / 37;
      if (ratio > 1) continue;
      const top = Math.round(-17 + 24 * (1 - ratio ** 2) - z * 0.16 + random() * 3);
      for (let y = top - 5; y <= top; y++) grid.set(x, y, z, mix(LEAF_DARK, LEAF, random() * 0.8));
    }
  }

  for (const [center, twist, length] of LEAVES) plantLeaf(grid, toSpot(center, [center[0] * 0.008, 0.3, 0.95], twist), length);
  for (const center of POMPONS) {
    const spot = toSpot(center, [center[0] * 0.012, 0.5, 0.8], random() * 6);
    growStem(grid, spot);
    plantPompon(grid, spot, 5 + random() * 1.2);
  }
  const sunflowers = SUNFLOWERS.map(([center, normal, radius]) => ({ spot: toSpot(center, normal, random() * 6), radius }));
  for (const { spot } of sunflowers) growStem(grid, spot);
  for (const { spot, radius } of sunflowers.reverse()) plantSunflower(grid, spot, radius);

  for (const sheet of SHEETS) wrapSheet(grid, sheet);
  tieRibbon(grid, GOLD);
  return grid.getVisible();
}
