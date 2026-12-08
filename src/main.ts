import '@fontsource-variable/figtree';
import { buildBouquet } from './bouquet/bouquet.ts';
import type { Voxel } from './bouquet/grid.ts';
import { PALETTES } from './bouquet/palettes.ts';
import { buildSunflowers } from './bouquet/sunflowers.ts';
import { buildWhiteRoses } from './bouquet/white-roses.ts';
import { createScene } from './scene.ts';

interface Arrangement {
  name: string;
  swatch: [main: number, second: number];
  build(seed: number): Voxel[];
}

const KEPT: Arrangement[] = [
  { name: 'Girassóis', swatch: [0xf5a81a, 0x50648f], build: buildSunflowers },
  { name: 'Rosas brancas', swatch: [0xfffdf2, 0x3f6b45], build: buildWhiteRoses },
];
const MIXED = PALETTES.map(
  (palette): Arrangement => ({
    name: palette.name,
    swatch: [palette.ribbon, palette.wrap[0]],
    build: (seed) => buildBouquet(palette, seed),
  }),
);
const ARRANGEMENTS = [...MIXED, ...KEPT];

const scene = createScene(document.querySelector<HTMLCanvasElement>('#bouquet')!);
const toHex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

let current = ARRANGEMENTS[0];
let seed = 7;

const buttons = ARRANGEMENTS.map((arrangement) => {
  const button = document.createElement('button');
  const [main, second] = arrangement.swatch;
  button.type = 'button';
  button.ariaLabel = arrangement.name;
  button.title = arrangement.name;
  button.style.setProperty('--main', toHex(main));
  button.style.setProperty('--second', toHex(second));
  button.addEventListener('click', () => {
    current = arrangement;
    arrange();
  });
  return button;
});

function arrange() {
  buttons.forEach((button, index) => (button.ariaPressed = String(ARRANGEMENTS[index] === current)));
  scene.show(current.build(seed));
}

document.querySelector('#palettes')!.append(...buttons);
document.querySelector('#shuffle')!.addEventListener('click', () => {
  seed = Math.floor(Math.random() * 1e9);
  if (KEPT.includes(current)) current = MIXED[seed % MIXED.length];
  arrange();
});

arrange();
