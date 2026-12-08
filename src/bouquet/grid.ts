const WIDTH = 124;
const HEIGHT = 176;
const FLOOR = -100;
const HALF = WIDTH / 2;

const NEIGHBORS = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const OCCLUSION_REACH = 3;
const CLEAR = 1 << 24;

export const toClear = (color: number) => color | CLEAR;

export interface Voxel {
  x: number;
  y: number;
  z: number;
  color: number;
  light: number;
  isClear: boolean;
}

export function createGrid() {
  const cells = new Int32Array(WIDTH * WIDTH * HEIGHT).fill(-1);

  function indexOf(x: number, y: number, z: number) {
    const [i, j, k] = [x + HALF, y - FLOOR, z + HALF];
    const inside = i >= 0 && i < WIDTH && j >= 0 && j < HEIGHT && k >= 0 && k < WIDTH;
    return inside ? i + WIDTH * (k + WIDTH * j) : -1;
  }

  const isFilled = (x: number, y: number, z: number) => {
    const index = indexOf(x, y, z);
    return index >= 0 && cells[index] >= 0 && cells[index] < CLEAR;
  };

  function getLight(x: number, y: number, z: number) {
    let blocked = 0;
    let total = 0;
    const length = Math.hypot(x, y * 0.6, z) || 1;
    const [outX, outY, outZ] = [x / length, (y * 0.6) / length + 0.35, z / length];
    for (let dx = -OCCLUSION_REACH; dx <= OCCLUSION_REACH; dx++) {
      for (let dy = -OCCLUSION_REACH; dy <= OCCLUSION_REACH; dy++) {
        for (let dz = -OCCLUSION_REACH; dz <= OCCLUSION_REACH; dz++) {
          const distance = Math.hypot(dx, dy, dz);
          if (!distance || distance > OCCLUSION_REACH) continue;
          const facing = (dx * outX + dy * outY + dz * outZ) / distance;
          if (facing < 0.25) continue;
          total += facing;
          if (isFilled(x + dx, y + dy, z + dz)) blocked += facing;
        }
      }
    }
    return 1 - 0.68 * (blocked / total) ** 0.8;
  }

  return {
    set(x: number, y: number, z: number, color: number) {
      const index = indexOf(x, y, z);
      if (index >= 0) cells[index] = color;
    },
    clear(x: number, y: number, z: number) {
      const index = indexOf(x, y, z);
      if (index >= 0) cells[index] = -1;
    },
    isFilled,
    getVisible(): Voxel[] {
      const voxels: Voxel[] = [];
      cells.forEach((color, index) => {
        if (color < 0) return;
        const x = (index % WIDTH) - HALF;
        const z = (Math.floor(index / WIDTH) % WIDTH) - HALF;
        const y = Math.floor(index / (WIDTH * WIDTH)) + FLOOR;
        if (NEIGHBORS.every(([dx, dy, dz]) => isFilled(x + dx, y + dy, z + dz))) return;
        const isClear = color >= CLEAR;
        voxels.push({ x, y, z, color: color & 0xffffff, light: isClear ? 1 : getLight(x, y, z), isClear });
      });
      return voxels;
    },
  };
}

export type Grid = ReturnType<typeof createGrid>;
