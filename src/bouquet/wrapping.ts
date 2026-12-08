import { mix } from './color.ts';
import { LEAF, LEAF_LIGHT } from './flowers.ts';
import type { Grid } from './grid.ts';
import type { Palette } from './palettes.ts';

export const BOTTOM = -76;
const RIM = -13;
const RIBBON = -58;

const coneRadius = (y: number) => 7.5 + 30.5 * ((y - BOTTOM) / (RIM - BOTTOM)) ** 0.92;

export function wrapBouquet(grid: Grid, { wrap: [outside, edge] }: Palette) {
  for (let y = BOTTOM; y < RIM + 10; y++) {
    const radius = coneRadius(y);
    const limit = Math.ceil(radius) + 14;
    for (let x = -limit; x <= limit; x++) {
      for (let z = -limit; z <= limit; z++) {
        const angle = Math.atan2(z, x);
        const rim = RIM + 3.5 * Math.sin(angle * 3 + 1) + 2 * Math.sin(angle * 7);
        const pleat = Math.sin(angle * 14 + y * 0.05);
        const surface = radius + pleat * 0.7;
        const distance = Math.hypot(x, z);
        if (y > rim || distance < surface - 2) continue;
        if (distance > surface) grid.clear(x, y, z);
        else grid.set(x, y, z, y > rim - 2 ? edge : mix(outside, edge, 0.25 + pleat * 0.25));
      }
    }
  }
}

export function tieRibbon(grid: Grid, ribbon: number, waist = 1) {
  const dark = mix(ribbon, 0x000000, 0.25);
  const light = mix(ribbon, 0xffffff, 0.16);
  for (let y = RIBBON - 3; y <= RIBBON + 3; y++) {
    const radius = coneRadius(y) * waist + 2.2;
    for (let x = -24; x <= 24; x++) {
      for (let z = -24; z <= 24; z++) {
        const distance = Math.hypot(x, z);
        if (distance <= radius && distance > radius - 3) grid.set(x, y, z, Math.abs(y - RIBBON) === 3 ? light : ribbon);
      }
    }
  }

  const front = Math.round(coneRadius(RIBBON) * waist + 3);
  for (let x = -18; x <= 18; x++) {
    for (let y = -26; y <= 10; y++) {
      const side = Math.abs(x);
      const loop = Math.hypot((side - 8.5) / 7.5, (y - side * 0.28) / 4.8);
      const tail = Math.abs(side - 2.5 - -y * 0.26) < 2 && y < 0 && y > -22 + side * 0.5;
      if (side < 2.6 && Math.abs(y) < 3) for (let z = 0; z < 5; z++) grid.set(x, RIBBON + y, front + z, light);
      else if (loop < 1) {
        const depth = loop < 0.5 ? 1 : 3;
        for (let z = 0; z < depth; z++) grid.set(x, RIBBON + y, front + z, loop < 0.5 ? dark : ribbon);
      } else if (tail) {
        const z = Math.round(front + y * 0.28);
        grid.set(x, RIBBON + y, z, ribbon);
        grid.set(x, RIBBON + y, z + 1, ribbon);
      }
    }
  }
}

export function addStems(grid: Grid, inside = 4) {
  for (let stem = 0; stem < 9; stem++) {
    const angle = stem * 2.4;
    const spread = 1.2 + Math.sqrt(stem) * 1.7;
    const length = 11 + ((stem * 5) % 6);
    for (let step = -inside; step < length; step++) {
      const reach = spread * (1 + step * 0.035);
      const [x, z] = [Math.round(Math.cos(angle) * reach), Math.round(Math.sin(angle) * reach)];
      for (const [dx, dz] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        grid.set(x + dx, BOTTOM - step, z + dz, stem % 2 ? LEAF : LEAF_LIGHT);
      }
    }
  }
}
