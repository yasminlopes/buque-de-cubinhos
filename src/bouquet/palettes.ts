export interface Palette {
  name: string;
  roses: [heart: number, edge: number][];
  tulips: number[];
  daisy: [petal: number, center: number];
  sprinkle: number;
  wrap: [outside: number, edge: number];
  ribbon: number;
}

export const PALETTES: Palette[] = [
  {
    name: 'Rosa',
    roses: [[0xb3123f, 0xee6a92], [0xdc7f95, 0xfbd3da], [0xd98a8a, 0xfdeae6]],
    tulips: [0xe23a63, 0xf6b6c4],
    daisy: [0xffffff, 0xf2cf3a],
    sprinkle: 0xffffff,
    wrap: [0xf3cfd4, 0xfff0f0],
    ribbon: 0xd92f5c,
  },
  {
    name: 'Vermelho',
    roses: [[0x6d0712, 0xd5182a], [0x8e0c1c, 0xe83a3f], [0x7a0a16, 0xc3152b]],
    tulips: [0xd2162a, 0xf1494c],
    daisy: [0xfff8ee, 0xe9b72c],
    sprinkle: 0xffffff,
    wrap: [0xe9ddc9, 0xfdf6e9],
    ribbon: 0xb01024,
  },
  {
    name: 'Lilás',
    roses: [[0x5b3496, 0xae86e0], [0x9574cc, 0xe3d3fa], [0x7d56b8, 0xcdb2f2]],
    tulips: [0x8a5cd0, 0xd9c2f7],
    daisy: [0xffffff, 0xf2cf3a],
    sprinkle: 0xe9dcff,
    wrap: [0xdccff0, 0xf6f0ff],
    ribbon: 0x6f45b5,
  },
  {
    name: 'Azul',
    roses: [[0x1f4fa8, 0x79aef0], [0x7fa6dc, 0xdcebff], [0xc3d4ea, 0xffffff]],
    tulips: [0x4d86dc, 0xc9e0ff],
    daisy: [0xffffff, 0xf2cf3a],
    sprinkle: 0xffffff,
    wrap: [0xcfdff2, 0xf4f9ff],
    ribbon: 0x2d63bf,
  },
];
