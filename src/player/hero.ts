import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { toon, outlineMaterial, hullGeometry, addRim } from '../render/toon';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type Clip = 'idle' | 'run' | 'wallrun' | 'jump' | 'fall' | 'swing' | 'climb' | 'glide' | 'dive' | 'zip' | 'land';

const ONCE: Clip[] = ['jump', 'land'];
const POSE_STEP = 1 / 12;   // "on twos": pose updates at ~12 fps

const hdr = (r: number, g: number, b: number) => new THREE.Color().setRGB(r, g, b, THREE.LinearSRGBColorSpace);

/** Skinned Nightloom model: toon materials, ink hull, crossfaded clips stepped on twos. */
export class HeroModel {
  readonly root = new THREE.Group();
  private mixer: THREE.AnimationMixer;
  private actions = new Map<Clip, THREE.AnimationAction>();
  private current: Clip | null = null;
  private acc = 0;
  private handR: THREE.Object3D | null = null;
  private threadMats: THREE.MeshToonMaterial[] = [];
  clipNames: string[] = [];

  static async load(url: string, outlines: boolean, shadows: boolean): Promise<HeroModel> {
    const gltf = await new GLTFLoader().loadAsync(url);
    return new HeroModel(gltf.scene, gltf.animations, outlines, shadows);
  }

  private constructor(scene: THREE.Object3D, clips: THREE.AnimationClip[], outlines: boolean, shadows: boolean) {
    this.root.add(scene);
    const mats: Record<string, THREE.Material> = {
      suit: toon(0x3a3c4a),
      indigo: toon(0x3a2f9a),
      scarf: toon(0x3d2a8a),
      glove: toon(0x16161c),
      skin: toon(0xb07a58),
      thread: toon(0x000000, { emissive: hdr(1.6, 0.72, 0.15) }),
      lens: toon(0x000000, { emissive: hdr(2.4, 1.2, 0.3) }),
    };
    this.threadMats.push(mats.thread as THREE.MeshToonMaterial);
    for (const k of ['suit', 'indigo', 'scarf', 'glove', 'skin']) addRim(mats[k] as THREE.MeshToonMaterial, hdr(0.55, 0.22, 0.42));
    const skinned: THREE.SkinnedMesh[] = [];
    scene.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh) skinned.push(m);
      if (o.name === 'hand.R' || o.name === 'handR') this.handR = o;
    });
    for (const m of skinned) {
      const name = (m.material as THREE.Material).name;
      m.material = mats[name] ?? mats.suit;
      m.castShadow = shadows;
      m.frustumCulled = false;
      if (outlines && name !== 'thread' && name !== 'lens') {
        const hull = new THREE.SkinnedMesh(hullGeometry(m.geometry, mergeVertices), outlineMaterial(0.018, 0.04, 3.5));
        hull.bind(m.skeleton, m.bindMatrix);
        hull.frustumCulled = false;
        m.parent!.add(hull);
      }
    }
    this.mixer = new THREE.AnimationMixer(scene);
    for (const c of clips) {
      const a = this.mixer.clipAction(c);
      if (ONCE.includes(c.name as Clip)) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; }
      this.actions.set(c.name as Clip, a);
      this.clipNames.push(c.name);
    }
    this.play('idle', 0);
  }

  play(name: Clip, fade = 0.15, timeScale = 1, force = false) {
    const next = this.actions.get(name);
    if (!next) return;
    next.timeScale = timeScale;
    if (this.current === name && !force) return;
    if (this.current === name) { next.reset().play(); return; }
    const prev = this.current ? this.actions.get(this.current)! : null;
    next.reset();
    next.enabled = true;
    next.setEffectiveWeight(1);
    next.play();
    if (prev && fade > 0) prev.crossFadeTo(next, fade, false);
    else if (prev) prev.stop();
    this.current = name;
  }

  get clip() { return this.current; }

  setTimeScale(s: number) { if (this.current) this.actions.get(this.current)!.timeScale = s; }

  /** Advances animation; poses are only re-evaluated on twos. Returns true when a new pose was applied. */
  update(dt: number, glow: number): boolean {
    this.acc += dt;
    for (const m of this.threadMats) m.emissiveIntensity = glow;
    if (this.acc < POSE_STEP) return false;
    this.mixer.update(this.acc);
    this.acc = 0;
    return true;
  }

  handWorld(out: THREE.Vector3): THREE.Vector3 {
    if (this.handR) { this.handR.getWorldPosition(out); return out; }
    return this.root.getWorldPosition(out).add(new THREE.Vector3(0, 1.6, 0));
  }
}
