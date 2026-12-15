import * as THREE from 'three';
import './style.css';
import { detectQuality } from './quality/quality';
import { World } from './world/world';
import { buildCity, loadKit } from './world/city';
import { Input } from './input/input';
import { TouchControls, isTouchUI } from './input/touch';
import { Player } from './player/player';
import { Silk } from './player/silk';
import { VentFx } from './player/ventFx';
import { CameraRig } from './player/cameraRig';
import { HeroModel, Clip } from './player/hero';
import { computeLock, makeLock } from './player/zipAim';
import { Hud } from './ui/hud';
import { Sfx } from './ui/sfx';
import { installHeightFog } from './render/toon';
import { makeSky, FOG_COLOR, SUN_DIR } from './render/sky';
import { Post } from './render/post';

const BASE = import.meta.env.BASE_URL;

const SFX: Record<string, [string, string, number] | undefined> = {
  swing: ['SWISH!', '#ffe27a', 0.9],
  launch: ['FWOOSH!', '#ffb13a', 1.25],
  zip: ['ZZIP!', '#7cf2ff', 1.0],
  'land-hard': ['KRA-THOOM!', '#ff7a3a', 1.2],
  walljump: ['KIK!', '#ffd23a', 0.8],
  wallrun: ['SKRRT!', '#ff9ad8', 0.85],
  dive: ['VWOOM!', '#ff6ab8', 1.0],
  pullout: ['WHOOSH!', '#ffe27a', 1.1],
};

async function boot() {
  const q = detectQuality();
  const touch = isTouchUI();
  const app = document.getElementById('app')!;
  const loading = document.createElement('div');
  loading.id = 'loading';
  loading.textContent = 'Weaving the city…';
  document.body.appendChild(loading);

  installHeightFog();
  const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pixelRatioCap));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = q.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  app.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(FOG_COLOR.getHex(), q.fogDensity);
  scene.add(makeSky());
  const camera = new THREE.PerspectiveCamera(66, window.innerWidth / window.innerHeight, 0.15, 1200);

  // dusk lighting: teal sky fill, low warm sun, cool magenta rim
  scene.add(new THREE.HemisphereLight(0x8fa4ff, 0x4a2a3a, 1.35));
  const sun = new THREE.DirectionalLight(0xffa868, 2.6);
  const SUN_OFF = SUN_DIR.clone().multiplyScalar(120);
  sun.position.copy(SUN_OFF);
  if (q.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
    const c = sun.shadow.camera;
    c.left = -60; c.right = 60; c.top = 60; c.bottom = -60; c.near = 10; c.far = 320;
    sun.shadow.bias = -0.0006;
    sun.shadow.normalBias = 0.06;
  }
  scene.add(sun, sun.target);
  const rim = new THREE.DirectionalLight(0xb070ff, 0.9);
  rim.position.set(60, 50, 80);
  scene.add(rim);

  const [kit, hero] = await Promise.all([
    loadKit(BASE),
    HeroModel.load(BASE + 'models/nightloom.glb', true, q.shadows),
  ]);
  const world = new World();
  const city = buildCity(world, kit, q, scene);
  const ventFx = new VentFx(world, scene, q.particlesPerVent);
  const silk = new Silk(scene);
  const player = new Player(world, silk, scene);
  player.model.add(hero.root);
  player.setHand((out) => hero.handWorld(out));
  const rig = new CameraRig(camera);
  rig.yaw = player.yaw + Math.PI;
  const input = new Input(renderer.domElement, !touch);
  if (touch) new TouchControls(input, document.body);
  const hud = new Hud(document.body, q, touch);
  const sfx = new Sfx(document.body);
  const post = new Post(renderer, scene, camera, q);
  const lock = makeLock();
  const camDir = new THREE.Vector3();
  loading.remove();

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    post.resize();
  });

  const STEP = 1 / 90;
  let acc = 0, last = performance.now(), time = 0, landT = 0;
  const focus = new THREE.Vector3();
  const sfxPos = new THREE.Vector3();

  function pickAnim() {
    const p = player;
    const hs = p.hSpeed;
    let clip: Clip = 'idle', ts = 1;
    switch (p.state) {
      case 'ground':
        if (landT > 0 && hs < 11) clip = 'land';
        else if (hs < 0.6) clip = 'idle';
        else { clip = 'run'; ts = THREE.MathUtils.clamp(hs / 8.5, 0.55, 1.9); }
        break;
      case 'air': clip = p.vel.y > 1.5 ? 'jump' : 'fall'; break;
      case 'swing': clip = 'swing'; break;
      case 'zip': clip = 'zip'; break;
      case 'glide': clip = 'glide'; break;
      case 'dive': clip = 'dive'; break;
      case 'wallrun': clip = 'wallrun'; ts = THREE.MathUtils.clamp(hs / 10, 0.8, 1.8); break;
      case 'crawl': clip = 'climb'; ts = Math.min(1.6, p.crawlSpeed / 4.5); break;
      case 'mantle': clip = hero.clip === 'wallrun' ? 'wallrun' : hero.clip === 'climb' ? 'climb' : 'jump'; break;
    }
    if (clip === 'jump' && hero.clip === 'fall') clip = 'fall';
    hero.play(clip, clip === 'land' ? 0.06 : 0.14, ts);
    hero.setTimeScale(ts);
  }

  function frame(now: number) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    const look = input.takeLook();
    camera.getWorldDirection(camDir);
    computeLock(world, camera.position, camDir, player.center, lock);

    acc += dt;
    let guard = 0;
    while (acc >= STEP && guard++ < 8) {
      player.update(STEP, input, rig.yaw, lock, camDir);
      input.clearEdges();
      acc -= STEP;
    }
    if (guard >= 8) acc = 0;

    for (const e of player.events) {
      if (e === 'jump' || e === 'walljump') hero.play('jump', 0.08, 1, true);
      if (e === 'land') { landT = 0.16; }
      if (e === 'land-hard') { landT = 0.42; hero.play('land', 0.05, 1, true); rig.kick(Math.min(1, player.impact / 40)); }
      if (e === 'launch' || e === 'pullout') rig.kick(0.15);
      const s = SFX[e];
      if (s) sfx.spawn(s[0], sfxPos.copy(player.pos).add(new THREE.Vector3(0, 1.2, 0)), s[1], s[2]);
    }
    player.events.length = 0;
    landT = Math.max(0, landT - dt);
    pickAnim();

    const sp = player.state === 'zip' ? 40 : player.speed;
    const speed01 = THREE.MathUtils.clamp((sp - 15) / 22, 0, 1);
    hero.update(dt, 1.0 + speed01 * 1.2 + Math.sin(time * 3) * 0.15);

    focus.set(player.pos.x, player.pos.y + (player.state === 'crawl' ? 1.3 : 1.5), player.pos.z);
    rig.update(dt, focus, look, world, {
      speed: sp, swinging: player.state === 'swing', fast: player.state === 'zip' || player.state === 'dive',
      vel: player.vel, idleLook: performance.now() - input.lastLook > 900,
    });
    player.group.visible = rig.curDist > 0.9;

    if (q.shadows) {
      const sx = Math.round(player.pos.x / 4) * 4, sz = Math.round(player.pos.z / 4) * 4;
      sun.target.position.set(sx, 0, sz);
      sun.position.set(sx + SUN_OFF.x, SUN_OFF.y, sz + SUN_OFF.z);
    }
    city.update(camera);
    ventFx.update(time);
    sfx.update(dt, camera);
    hud.setState(player.stateLabel);
    hud.setReticle(lock.valid ? 'valid' : lock.hasHit && !lock.inRange ? 'range' : 'none');
    post.render(dt, speed01, time);
  }
  requestAnimationFrame(frame);

  (window as unknown as Record<string, unknown>).__nightloom = { player, world, rig, input, lock, hero, camera, renderer, city };
}

boot().catch((err) => {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#dfe6ff;font:16px system-ui';
  d.textContent = 'Nightloom could not start (WebGL unavailable?). ' + String(err);
  document.body.appendChild(d);
  console.error(err);
});
