import {
  BoxGeometry, Color, DirectionalLight, Group, HemisphereLight, InstancedBufferAttribute, InstancedMesh, Matrix4,
  MeshStandardMaterial, PerspectiveCamera, Scene, WebGLRenderer,
} from 'three';
import type { Voxel } from './bouquet/grid.ts';

const BOUQUET_HEIGHT = 146;
const BOUQUET_WIDTH = 106;
const CENTER_Y = -20;
const ASSEMBLY_SECONDS = 3.4;
const SPIN_SPEED = 0.35;
const MAX_TILT = 0.7;
const REST_TILT = 0.14;
const START_ANGLE = -1;

const growth = `
  float grown = clamp((assembly - arrival) / 0.22, 0.0, 1.0);
  float eased = 1.0 - pow(1.0 - grown, 3.0);
  transformed *= eased;
`;

export function createScene(canvas: HTMLCanvasElement) {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const renderer = new WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new Scene();
  const camera = new PerspectiveCamera(28, 1, 10, 1200);
  const bouquet = new Group();
  const assembly = { value: 1 };
  let meshes: InstancedMesh[] = [];

  scene.background = new Color(0x050506);
  scene.add(bouquet, new HemisphereLight(0xffffff, 0x8a7c88, 2.3));
  const key = new DirectionalLight(0xfff6ee, 2.9);
  key.position.set(-60, 90, 110);
  const rim = new DirectionalLight(0xdfe6ff, 1.3);
  rim.position.set(90, 30, -60);
  scene.add(key, rim);

  const material = new MeshStandardMaterial({ roughness: 0.82 });
  const clearDepth = new MeshStandardMaterial({ transparent: true, colorWrite: false });
  const clear = new MeshStandardMaterial({ transparent: true, opacity: 0.27, roughness: 0.2 });
  const assemble: MeshStandardMaterial['onBeforeCompile'] = (shader) => {
    shader.uniforms.assembly = assembly;
    shader.vertexShader = `attribute float arrival;\nuniform float assembly;\n${shader.vertexShader}`
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${growth}`);
  };
  for (const each of [material, clearDepth, clear]) each.onBeforeCompile = assemble;

  function createMesh(voxels: Voxel[], meshMaterial: MeshStandardMaterial, size: number, renderOrder: number) {
    const geometry = new BoxGeometry(size, size, size);
    const mesh = new InstancedMesh(geometry, meshMaterial, voxels.length);
    const arrivals = new Float32Array(voxels.length);
    const matrix = new Matrix4();
    const color = new Color();
    voxels.forEach(({ x, y, z, light, color: paint }, index) => {
      const noise = Math.abs(Math.sin(x * 12.9 + y * 78.2 + z * 37.7) * 43758.5) % 1;
      mesh.setMatrixAt(index, matrix.makeTranslation(x, y - CENTER_Y, z));
      mesh.setColorAt(index, color.set(paint).multiplyScalar(light * (0.94 + noise * 0.1)));
      arrivals[index] = ((y + 92) / 146) * 0.85 + noise * 0.14;
    });
    geometry.setAttribute('arrival', new InstancedBufferAttribute(arrivals, 1));
    mesh.frustumCulled = false;
    mesh.renderOrder = renderOrder;
    return mesh;
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    const usable = Math.max(height - 110, height * 0.7);
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const slope = 2 * Math.tan((camera.fov * Math.PI) / 360);
    const distance = Math.max((BOUQUET_HEIGHT * height) / usable / slope, BOUQUET_WIDTH / (slope * camera.aspect)) * 1.12;
    camera.position.set(0, 0, distance);
    camera.setViewOffset(width, height, 0, (height - usable) / 2 - height * 0.01, width, height);
    camera.updateProjectionMatrix();
  }

  let drag: { id: number; x: number; y: number } | null = null;
  let speed = SPIN_SPEED;
  let tilt = REST_TILT;

  canvas.addEventListener('pointerdown', ({ pointerId, clientX, clientY }) => {
    if (drag) return;
    drag = { id: pointerId, x: clientX, y: clientY };
    speed = 0;
    canvas.setPointerCapture(pointerId);
  });
  canvas.addEventListener('pointermove', ({ pointerId, clientX, clientY }) => {
    if (drag?.id !== pointerId) return;
    const turn = (clientX - drag.x) * 0.009;
    bouquet.rotation.y += turn;
    speed = turn * 40;
    tilt = Math.min(Math.max(tilt + (clientY - drag.y) * 0.006, -MAX_TILT), MAX_TILT);
    drag = { id: pointerId, x: clientX, y: clientY };
  });
  const release = ({ pointerId }: PointerEvent) => {
    if (drag?.id === pointerId) drag = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  let last = performance.now();
  renderer.setAnimationLoop((now) => {
    const elapsed = Math.min((now - last) / 1000, 0.1);
    last = now;
    assembly.value = Math.min(assembly.value + elapsed / ASSEMBLY_SECONDS, 1.25);
    if (drag) {
      speed *= Math.exp(-elapsed * 12);
    } else {
      const cruise = reducedMotion.matches ? 0 : SPIN_SPEED;
      speed += (cruise - speed) * (1 - Math.exp(-elapsed * 1.6));
      bouquet.rotation.y += speed * elapsed;
      tilt += (REST_TILT - tilt) * (1 - Math.exp(-elapsed * 0.8));
    }
    bouquet.rotation.x = tilt;
    renderer.render(scene, camera);
  });

  addEventListener('resize', resize);
  resize();

  return {
    show(voxels: Voxel[]) {
      for (const mesh of meshes) {
        bouquet.remove(mesh);
        mesh.geometry.dispose();
        mesh.dispose();
      }
      const film = voxels.filter(({ isClear }) => isClear);
      meshes = [createMesh(voxels.filter(({ isClear }) => !isClear), material, 0.97, 0)];
      if (film.length) meshes.push(createMesh(film, clearDepth, 1, 1), createMesh(film, clear, 1, 2));
      bouquet.add(...meshes);
      bouquet.rotation.y = reducedMotion.matches ? 0 : START_ANGLE;
      assembly.value = reducedMotion.matches ? 1.25 : 0;
    },
  };
}
