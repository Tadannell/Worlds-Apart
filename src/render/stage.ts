// Babylon.js renderer for exploration (P-010, D-047, D-048): engine, tilted perspective camera, sun with soft shadows,
// lit billboard sprites, bloom, depth of field for the tilt-shift miniature look, and vignette.
// Reads game state each frame; never changes it (D-070: logic is separate from rendering).
import {
  Color3, DefaultRenderingPipeline, DepthOfFieldEffectBlurLevel, DirectionalLight, DynamicTexture, Engine, FreeCamera, HemisphericLight,
  MeshBuilder, MotionBlurPostProcess, Scene, ShadowGenerator, StandardMaterial, Texture, TransformNode, Vector3, type Mesh,
} from './babylon.ts';
import type { Dir, ExploreTuning } from '../content/types.ts';
import type { Grid } from '../systems/exploration.ts';
import { ATLAS_ROWS, blobShadow, buildAtlas, CHAR_H, CHAR_W, drawCharacter, FRAMES, type Palette } from './placeholder-art.ts';
import { buildDiorama, tileToWorld, type Diorama } from './diorama.ts';

/** Optional private sprite frames (D-053, D-054): window.__EW_SPRITES = { player?: SpriteSet, npc?: SpriteSet, aspect?: number }. The repo ships none. */
export type SpriteSet = Record<Dir, CanvasImageSource[]>;
declare global { interface Window { __EW_SPRITES?: { player?: SpriteSet; npc?: SpriteSet; aspect?: number } } }

export interface Actor { root: TransformNode; setFrame(dir: Dir, frame: number): void; setTile(px: number, py: number): void; dispose(): void }

export class Stage {
  readonly engine: Engine;
  readonly scene: Scene;
  private readonly camera: FreeCamera;
  private readonly sun: DirectionalLight;
  private readonly shadows: ShadowGenerator;
  private readonly pipeline: DefaultRenderingPipeline;
  private readonly motion: MotionBlurPostProcess;
  private readonly tune: ExploreTuning;
  private area: Diorama | null = null;
  private target = new Vector3(10, 0, -6);
  private bounds = { minX: 0, maxX: 20, minZ: -12, maxZ: 0 };

  constructor(canvas: HTMLCanvasElement, tune: ExploreTuning) {
    this.tune = tune;
    this.engine = new Engine(canvas, false, { preserveDrawingBuffer: false, stencil: false, antialias: false }, true);
    this.engine.setHardwareScalingLevel(1 / Math.min(window.devicePixelRatio || 1, 1.5));
    const scene = (this.scene = new Scene(this.engine));
    scene.fogMode = Scene.FOGMODE_LINEAR;
    scene.ambientColor = new Color3(0.35, 0.35, 0.45);

    const amb = new HemisphericLight('ambient', new Vector3(0, 1, 0), scene);
    amb.diffuse = Color3.FromHexString('#9aa0d0'); amb.groundColor = Color3.FromHexString('#3a3450'); amb.specular = Color3.Black(); amb.intensity = 0.45;
    // the sun shines from up, left and the camera side, so sprites facing the camera are lit
    this.sun = new DirectionalLight('sun', new Vector3(0.45, -0.75, 0.5).normalize(), scene);
    this.sun.diffuse = Color3.FromHexString('#ffe6bf'); this.sun.specular = Color3.Black(); this.sun.intensity = 1.0;
    this.shadows = new ShadowGenerator(2048, this.sun);
    this.shadows.usePercentageCloserFiltering = true; this.shadows.filteringQuality = ShadowGenerator.QUALITY_MEDIUM; this.shadows.bias = 0.0008;

    const c = tune.camera;
    const camera = (this.camera = new FreeCamera('camera', new Vector3(10, c.height, -6 - c.back), scene));
    camera.fov = (c.fovDeg * Math.PI) / 180; camera.minZ = 0.1; camera.maxZ = 90; camera.inputs.clear();
    this.fitView();
    this.engine.onResizeObservable.add(() => this.fitView());

    const p = tune.post;
    const pp = (this.pipeline = new DefaultRenderingPipeline('post', true, scene, [camera]));
    pp.samples = 1; pp.fxaaEnabled = false;
    pp.bloomEnabled = true; pp.bloomThreshold = p.bloomThreshold; pp.bloomWeight = p.bloomWeight; pp.bloomKernel = p.bloomKernel; pp.bloomScale = 0.5;
    pp.depthOfFieldEnabled = true; pp.depthOfFieldBlurLevel = DepthOfFieldEffectBlurLevel.Medium;
    pp.depthOfField.fStop = p.dofFStop; pp.depthOfField.focalLength = p.dofFocalLength; pp.depthOfField.lensSize = 50;
    pp.imageProcessingEnabled = true; pp.imageProcessing.vignetteEnabled = true; pp.imageProcessing.vignetteWeight = p.vignette;
    pp.imageProcessing.vignetteColor.set(0.05, 0.03, 0.12, 0); pp.imageProcessing.toneMappingEnabled = false;
    // Object-based motion blur: the camera follows the player, so the background streaks while the player stays sharp.
    const mb = (this.motion = new MotionBlurPostProcess('motion', scene, 1.0, camera));
    mb.isObjectBased = true; mb.motionBlurSamples = p.motionBlurSamples; mb.motionStrength = 0;
  }

  /** Landscape keeps the vertical field of view; portrait (phones) keeps a horizontal one so the room is not cropped to a sliver. */
  private fitView(): void {
    const c = this.tune.camera, portrait = this.engine.getRenderWidth() < this.engine.getRenderHeight();
    this.camera.fovMode = portrait ? FreeCamera.FOVMODE_HORIZONTAL_FIXED : FreeCamera.FOVMODE_VERTICAL_FIXED;
    this.camera.fov = ((portrait ? c.fovPortraitDeg : c.fovDeg) * Math.PI) / 180;
  }

  get pitch(): number { return Math.atan2(this.tune.camera.height, this.tune.camera.back); }

  loadArea(grid: Grid): void {
    this.area?.dispose();
    this.area = buildDiorama(this.scene, grid, this.shadows);
    this.bounds = { minX: 0, maxX: grid.cols, minZ: -grid.rows, maxZ: 0 };
  }

  setPortalOpen(x: number, y: number, open: boolean, t: number): void {
    const p = this.area?.portals.find((q) => q.x === x && q.y === y);
    if (!p) return;
    const g = 0.65 + 0.35 * Math.sin(t * 4);
    p.glow.emissiveColor.set(open ? 0.7 * g + 0.1 : 0.23, open ? 0.5 * g + 0.1 : 0.18, open ? 1.0 : 0.29);
    p.light.intensity = open ? 0.9 + 0.4 * Math.sin(t * 4) : 0;
  }

  /** A lit, alpha-tested billboard leaning toward the camera, with a soft blob shadow at its feet. */
  makeActor(name: string, pal: Palette, privateSet?: SpriteSet): Actor {
    const scene = this.scene, ext = window.__EW_SPRITES;
    const atlasCanvas = privateSet
      ? buildAtlas((d, f) => privateSet[d][Math.min(f, privateSet[d].length - 1)])
      : buildAtlas((d, f) => drawCharacter(d, f, pal));
    const tex = new DynamicTexture(name + 'Atlas', atlasCanvas, scene, false, Texture.NEAREST_SAMPLINGMODE);
    tex.update(); tex.hasAlpha = true; tex.wrapU = tex.wrapV = Texture.CLAMP_ADDRESSMODE;
    tex.uScale = 1 / FRAMES; tex.vScale = 1 / ATLAS_ROWS.length;
    const m = new StandardMaterial(name + 'Mat', scene);
    m.diffuseTexture = tex; m.useAlphaFromDiffuseTexture = true; m.transparencyMode = StandardMaterial.MATERIAL_ALPHATEST; m.alphaCutOff = 0.5;
    m.specularColor = Color3.Black(); m.emissiveColor = new Color3(0.12, 0.12, 0.16); m.backFaceCulling = false; m.maxSimultaneousLights = 8;

    // heightTiles is the size seen from the camera. A sprite that leans back less is stretched taller so it looks the same,
    // and an upright one (tiltFactor 0) never pokes its head into the wall behind it.
    const lean = this.pitch * this.tune.sprite.tiltFactor;
    const base = this.tune.sprite.heightTiles, w = privateSet && ext?.aspect ? base * ext.aspect : base * (CHAR_W / CHAR_H);
    const h = (base * Math.cos(this.pitch * 0.2)) / Math.cos(this.pitch - lean);
    const root = new TransformNode(name, scene), pivot = new TransformNode(name + 'Pivot', scene);
    pivot.parent = root; pivot.rotation.x = lean;
    const plane = MeshBuilder.CreatePlane(name + 'Sprite', { width: w, height: h }, scene);
    plane.parent = pivot; plane.position.y = h / 2; plane.material = m;
    const blobTex = new DynamicTexture(name + 'Blob', blobShadow(), scene, false);
    blobTex.update(); blobTex.hasAlpha = true;
    const bm = new StandardMaterial(name + 'BlobMat', scene);
    bm.diffuseTexture = blobTex; bm.useAlphaFromDiffuseTexture = true; bm.disableLighting = true; bm.emissiveColor = Color3.White(); bm.disableDepthWrite = true;
    const blob: Mesh = MeshBuilder.CreateGround(name + 'Shadow', { width: 0.95, height: 0.95 }, scene);
    blob.parent = root; blob.position.y = 0.02; blob.material = bm;

    return {
      root,
      setFrame(dir, frame) {
        tex.uOffset = frame / FRAMES;
        tex.vOffset = 1 - (ATLAS_ROWS.indexOf(dir) + 1) / ATLAS_ROWS.length;
      },
      setTile(px, py) { root.position.copyFrom(tileToWorld(px, py)); },
      dispose() { root.dispose(false, true); m.dispose(false, true); bm.dispose(false, true); },
    };
  }

  /** Follows a tile position, clamped so the diorama edge stays in view; tilt-shift focus stays on the player. */
  follow(px: number, py: number, dt: number, snap = false): void {
    const c = this.tune.camera, b = this.bounds, want = tileToWorld(px, py);
    want.x = Math.min(b.maxX - c.clampMargin.x, Math.max(b.minX + c.clampMargin.x, want.x));
    want.z = Math.min(b.maxZ - c.clampMargin.zFar, Math.max(b.minZ + c.clampMargin.zNear, want.z));
    const k = snap ? 1 : 1 - Math.exp(-c.follow * dt);
    this.target = Vector3.Lerp(this.target, want, k);
    const cam = this.camera;
    cam.position.set(this.target.x, c.height, this.target.z - c.back);
    cam.setTarget(this.target);
    const player = tileToWorld(px, py, 0.7);
    this.pipeline.depthOfField.focusDistance = Vector3.Distance(cam.position, player) * 1000;
    // keep the shadow map centred on the view
    this.sun.position = this.target.subtract(this.sun.direction.scale(20));
  }

  /** 0 = standing, 1 = walking, 2 = running. Eased by the caller; scales the blur strengths from data. */
  setMotion(speed: number): void {
    const p = this.tune.post;
    this.motion.motionStrength = speed <= 1 ? speed * p.motionBlurWalk : p.motionBlurWalk + (speed - 1) * (p.motionBlurRun - p.motionBlurWalk);
  }

  render(): void { this.scene.render(); }
}
