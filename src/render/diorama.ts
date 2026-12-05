// Builds one tile area as a lit 3D diorama (D-047, D-048): boxes for walls and furniture, a textured floor,
// lamps, and background/foreground layers at different depths so the perspective camera gives parallax.
// PLACEHOLDER geometry and colours (D-088). Map (x, y) tile centre -> world (x + 0.5, 0, -(y + 0.5)).
import {
  Color3, DynamicTexture, type Mesh, MeshBuilder, PointLight, Scene, ShadowGenerator, StandardMaterial, Texture, TransformNode, Vector3,
} from './babylon.ts';
import type { Grid } from '../systems/exploration.ts';
import { checker } from './placeholder-art.ts';

export const tileToWorld = (x: number, y: number, h = 0) => new Vector3(x + 0.5, h, -(y + 0.5));

export interface Diorama {
  root: TransformNode;
  portals: { x: number; y: number; glow: StandardMaterial; light: PointLight }[];
  dispose(): void;
}

const MAX_LIGHTS = 8;

export function buildDiorama(scene: Scene, grid: Grid, shadows: ShadowGenerator): Diorama {
  const root = new TransformNode('area:' + grid.id, scene);
  const mats = new Map<string, StandardMaterial>();
  const mat = (hex: string, emissive = false) => {
    const key = hex + (emissive ? '!' : '');
    let m = mats.get(key);
    if (!m) {
      m = new StandardMaterial('m' + key, scene);
      m.specularColor = Color3.Black(); m.maxSimultaneousLights = MAX_LIGHTS;
      if (emissive) { m.emissiveColor = Color3.FromHexString(hex); m.diffuseColor = Color3.Black(); m.disableLighting = true; }
      else m.diffuseColor = Color3.FromHexString(hex);
      mats.set(key, m);
    }
    return m;
  };
  const box = (w: number, h: number, d: number, hex: string, x: number, y: number, z: number, cast = true) => {
    const b = MeshBuilder.CreateBox('box', { width: w, height: h, depth: d }, scene);
    b.position.set(x, y, z); b.material = mat(hex); b.parent = root;
    if (cast) { shadows.addShadowCaster(b); b.receiveShadows = true; }
    return b;
  };
  const sphere = (r: number, hex: string, x: number, y: number, z: number) => {
    const s = MeshBuilder.CreateSphere('sph', { diameter: r * 2, segments: 8 }, scene);
    s.position.set(x, y, z); s.material = mat(hex); s.parent = root; shadows.addShadowCaster(s);
    return s;
  };
  const glow = (w: number, h: number, hex: string, x: number, y: number, z: number, own = false) => {
    const p = MeshBuilder.CreatePlane('glow', { width: w, height: h }, scene);
    p.position.set(x, y, z); p.parent = root;
    if (own) { const m = mat(hex, true).clone('glow-own'); p.material = m; } else p.material = mat(hex, true);
    return p;
  };
  const lamp = (x: number, y: number, z: number, hex: string, intensity: number, range: number) => {
    const l = new PointLight('lamp', new Vector3(x, y, z), scene);
    l.diffuse = Color3.FromHexString(hex); l.specular = Color3.Black(); l.intensity = intensity; l.range = range; l.parent = root;
    return l;
  };

  const { cols, rows } = grid, mood = grid.def.mood, portals: Diorama['portals'] = [];
  if (mood !== 'magical') {
    scene.clearColor.set(0.725, 0.784, 0.902, 1); scene.fogColor = new Color3(0.725, 0.784, 0.902); scene.fogStart = 24; scene.fogEnd = 62;
    const tex = new DynamicTexture('floorTex', checker('#d8c9a3', '#cfbf97'), scene, false, Texture.NEAREST_SAMPLINGMODE);
    tex.update(); tex.uScale = cols / 2; tex.vScale = rows / 2; tex.wrapU = tex.wrapV = Texture.WRAP_ADDRESSMODE;
    const floorMat = new StandardMaterial('floor', scene); floorMat.diffuseTexture = tex; floorMat.specularColor = Color3.Black(); floorMat.maxSimultaneousLights = MAX_LIGHTS;
    const floor = MeshBuilder.CreateGround('floor', { width: cols, height: rows }, scene);
    floor.position.set(cols / 2, 0, -rows / 2); floor.material = floorMat; floor.receiveShadows = true; floor.parent = root;

    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = grid.tiles[y][x], p = tileToWorld(x, y);
      // back and side walls only; the near wall is left open so the camera can see in (diorama cut-away)
      if ((c === '#' || c === 'w') && (y === 0 || x === 0 || x === cols - 1) && y < rows - 1) {
        const h = y === 0 ? 2.7 : 1.7;
        box(1, h, 1, '#5b6b7a', p.x, h / 2, p.z);
        if (c === 'w') glow(0.72, 0.95, '#bfe6ff', p.x, 1.55, p.z - 0.505);
      } else if (c === 'b') box(0.95, 0.55, 0.9, '#8a5a3a', p.x, 0.275, p.z);
      else if (c === 'P') {
        box(1.0, 2.2, 0.3, '#2b2240', p.x, 1.1, p.z - 0.35);
        const g = glow(0.72, 1.85, '#3a2d4a', p.x, 1.0, p.z - 0.52, true);
        const l = lamp(p.x, 1.4, p.z - 1.2, '#b48cff', 0, 9);
        portals.push({ x, y, glow: g.material as StandardMaterial, light: l });
      }
    }
    for (const [x, y, z] of [[5, 3.4, -4], [14, 3.4, -5], [9, 3.4, -9]]) {
      lamp(x, y, z, '#ffd9a0', 0.55, 10);
      const bulb = MeshBuilder.CreateSphere('bulb', { diameter: 0.26, segments: 6 }, scene); bulb.position.set(x, y, z); bulb.material = mat('#fff2c0', true); bulb.parent = root;
      box(0.03, 1.2, 0.03, '#333344', x, y + 0.6, z, false);
    }
    // background layer: grounds, trees, far buildings
    const ground = MeshBuilder.CreateGround('grounds', { width: 120, height: 60 }, scene);
    ground.position.set(10, -0.05, 18); ground.material = mat('#4a6b52'); ground.receiveShadows = true; ground.parent = root;
    for (let i = 0; i < 9; i++) {
      const tx = -6 + i * 4.1, tz = 4.5 + (i % 3) * 2.6, th = 1.8 + (i % 4) * 0.5;
      box(0.35, th, 0.35, '#5b4636', tx, th / 2, tz); sphere(1.5 + (i % 3) * 0.25, '#3f7a55', tx, th + 1.0, tz);
    }
    for (const [x, h, z] of [[-4, 9, 22], [8, 7, 24], [20, 11, 23], [31, 8, 22]]) box(6, h, 5, '#8a9ab4', x, h / 2, z, false);
    // foreground layer: pillars and plants at the near edge, closer to the camera than the room
    box(0.8, 4.2, 0.8, '#6b7a8c', -0.8, 2.1, -12.2); box(0.8, 4.2, 0.8, '#6b7a8c', cols + 0.8, 2.1, -12.2);
    for (const x of [3, 17]) { box(0.7, 0.55, 0.7, '#9a5a3c', x, 0.275, -12.6, false); sphere(0.62, '#3f8a55', x, 1.0, -12.6); }
  } else {
    scene.clearColor.set(0.05, 0.035, 0.14, 1); scene.fogColor = new Color3(0.05, 0.035, 0.14); scene.fogStart = 15; scene.fogEnd = 42;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const c = grid.tiles[y][x], p = tileToWorld(x, y);
      if (c === 'x') continue;
      box(1, 0.5, 1, (x + y) % 2 ? '#3b2f73' : '#43377f', p.x, -0.25, p.z);
      if (c === 'o') { const s = sphere(0.34, '#78e6ff', p.x, 0.9, p.z); s.material = mat('#78e6ff', true); lamp(p.x, 1.2, p.z, '#78e6ff', 0.9, 8); }
      else if (c === 'R') { const g = glow(1, 1, '#ffd98c', p.x, 0.02, p.z); g.rotation.x = Math.PI / 2; }
    }
  }
  return {
    root, portals,
    dispose() {
      for (const m of root.getChildMeshes()) shadows.removeShadowCaster(m as Mesh);
      root.dispose(false, true);
      for (const m of mats.values()) m.dispose(true, true);
    },
  };
}
