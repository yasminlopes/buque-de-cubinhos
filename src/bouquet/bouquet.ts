import { createRandom, mix, type Random } from './color.ts';
import { LEAF, LEAF_DARK, plantDaisy, plantLeaf, plantRose, plantSprig, plantTulip, type Spot } from './flowers.ts';
import { createGrid, type Grid } from './grid.ts';
import type { Palette } from './palettes.ts';
import { addStems, tieRibbon, wrapBouquet } from './wrapping.ts';

const RADIUS = 33;
const FLOWERS = 60;
const LOWEST = -0.36;
const SPRIG_GAP = 6.6;
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function createSpot(height: number, angle: number, radius: number, twist: number): Spot {
  const ring = Math.sqrt(1 - height ** 2);
  const normal: Spot['normal'] = [ring * Math.cos(angle), height, ring * Math.sin(angle)];
  return { normal, center: normal.map((value) => value * radius) as Spot['center'], twist };
}

function fillLeaves(grid: Grid, random: Random) {
  for (let x = -RADIUS; x <= RADIUS; x++) {
    for (let y = -RADIUS; y <= RADIUS; y++) {
      for (let z = -RADIUS; z <= RADIUS; z++) {
        const distance = Math.hypot(x, y, z);
        if (distance > RADIUS - 2 + random() * 2.5 || distance < RADIUS - 6) continue;
        grid.set(x, y, z, mix(LEAF_DARK, LEAF, random() * 0.8));
      }
    }
  }
}

export function buildBouquet(palette: Palette, seed: number) {
  const random = createRandom(seed);
  const grid = createGrid();
  const start = random() * Math.PI * 2;
  const spin = () => random() * Math.PI * 2;
  const pick = <Item>(items: Item[]) => items[Math.floor(random() * items.length)];

  addStems(grid);
  fillLeaves(grid, random);

  for (let leaf = 0; leaf < 60; leaf++) {
    plantLeaf(grid, createSpot(LOWEST + random() * (0.98 - LOWEST), spin(), RADIUS, spin()), 9 + random() * 4);
  }

  const flowers: Spot[] = [];
  const offset = Math.floor(random() * 5);
  for (let flower = 0; flower < FLOWERS; flower++) {
    const height = 0.985 - ((flower + 0.5) / FLOWERS) * (0.985 - LOWEST);
    const spot = createSpot(height, start + flower * GOLDEN_ANGLE + (random() - 0.5) * 0.12, RADIUS, spin());
    flowers.push(spot);
    if ((flower * 2 + offset) % 5 < 2) plantDaisy(grid, spot, 7.2 + random() * 1.2, palette.daisy, 7 + Math.floor(random() * 3));
    else plantRose(grid, spot, 6.9 + random() * 1.9, pick(palette.roses));
  }

  for (let sprig = 0; sprig < 260; sprig++) {
    const spot = createSpot(LOWEST + random() * (0.98 - LOWEST), spin(), RADIUS, 0);
    const isBetweenFlowers = flowers.every(({ center }) => Math.hypot(...center.map((value, axis) => value - spot.center[axis])) > SPRIG_GAP);
    if (isBetweenFlowers) plantSprig(grid, spot, 6 + Math.floor(random() * 4), palette.sprinkle);
  }

  for (let tulip = 0; tulip < 7; tulip++) {
    plantTulip(grid, createSpot(0.97 - random() * 0.3, start + tulip * GOLDEN_ANGLE, RADIUS, spin()), pick(palette.tulips));
  }

  wrapBouquet(grid, palette);
  tieRibbon(grid, palette.ribbon);
  return grid.getVisible();
}
