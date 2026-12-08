import { mix } from './color.ts';
import { LEAF, type Spot, type Vector } from './flowers.ts';
import { toClear, type Grid } from './grid.ts';
import { BOTTOM } from './wrapping.ts';

export const OPENING = -14;
export const FRONT = Math.PI / 2;
const STEMS_MEET: Vector = [0, -46, 0];

export interface Sheet {
  colors: readonly [paper: number, edge: number];
  inset: number;
  isClear?: boolean;
  waist?: number;
  getRim(angle: number): number;
}

const getRadius = (y: number) => {
  const opening = Math.min((y - BOTTOM) / (OPENING - BOTTOM), 1);
  return 7.5 + 36 * opening ** 1.2 + Math.max(y - OPENING, 0) * 0.14;
};

export const getPeak = (angle: number, at: number, width: number) => {
  const gap = Math.abs(Math.atan2(Math.sin(angle - at), Math.cos(angle - at)));
  return Math.max(1 - gap / width, 0);
};

export function wrapSheet(grid: Grid, { colors: [paper, edge], inset, getRim, isClear, waist = 1 }: Sheet) {
  for (let y = BOTTOM; y < 60; y++) {
    const opening = Math.min((y - BOTTOM) / (OPENING - BOTTOM), 1);
    const radius = Math.max(getRadius(y) * (waist + (1 - waist) * opening), 7.5);
    const limit = Math.ceil(radius) + 12;
    for (let x = -limit; x <= limit; x++) {
      for (let z = -limit; z <= limit; z++) {
        const angle = Math.atan2(z, x);
        const rim = getRim(angle);
        const crease = Math.sin(angle * 9 + y * 0.04);
        const surface = radius - inset + crease * 0.8;
        const distance = Math.hypot(x, z);
        if (y > rim || distance < surface - 2) continue;
        if (isClear) {
          const isFree = distance <= surface && distance > surface - 1.5 && !grid.isFilled(x, y, z);
          if (isFree) grid.set(x, y, z, toClear(y > rim - 1.5 ? 0xffffff : mix(paper, edge, crease ** 4)));
          continue;
        }
        if (distance > surface) grid.clear(x, y, z);
        else grid.set(x, y, z, y > rim - 2 ? edge : mix(paper, edge, 0.2 + crease * 0.2));
      }
    }
  }
}

export function growStem(grid: Grid, { center, normal }: Spot) {
  const start = center.map((value, axis) => value - normal[axis] * 3);
  const steps = 90;
  for (let step = 0; step <= steps; step++) {
    const [x, y, z] = start.map((value, axis) => Math.round(value + (STEMS_MEET[axis] - value) * (step / steps)));
    for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) grid.set(x + dx, y, z + dz, LEAF);
  }
}
