import * as THREE from 'three';
import './style.css';
import { detectQuality } from './quality/quality';
import { buildWorld } from './world/world';
import { Input } from './input/input';
import { TouchControls, isTouchUI } from './input/touch';
import { Player } from './player/player';
import { Silk } from './player/silk';
import { VentFx } from './player/ventFx';
import { CameraRig } from './player/cameraRig';
import { computeLock, makeLock } from './player/zipAim';
import { Hud } from './ui/hud';

const FOG = 0x0d1430;

function boot() {
  const q = detectQuality();
  const touch = isTouchUI();
  const app = document.getElementById('app')!;

  const renderer = new THREE.WebGLRenderer({ antialias: q.antialias, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, q.pixelRatioCap));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = q.shadows;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  app.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(FOG);
  scene.fog = new THREE.Fog(FOG, q.fogNear, q.fogFar);
  const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.15, q.fogFar + 60);

  scene.add(new THREE.HemisphereLight(0x7c8cff, 0x241a30, q.standardMaterials ? 1.0 : 1.5));
  const sun = new THREE.DirectionalLight(0xaab8ff, q.standardMaterials ? 1.6 : 1.0);
  sun.position.set(-50, 90, 35);
  if (q.shadows) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(q.shadowMapSize, q.shadowMapSize);
    const c = sun.shadow.camera;
    c.left = -70; c.right = 70; c.top = 70; c.bottom = -70; c.near = 10; c.far = 260;
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.05;
  }
  scene.add(sun, sun.target);

  const world = buildWorld(q);
  scene.add(world.group);
  const ventFx = new VentFx(world, scene, q.particlesPerVent);
  const silk = new Silk(scene);
  const player = new Player(world, silk, scene);
  const rig = new CameraRig(camera);
  const input = new Input(renderer.domElement, !touch);
  if (touch) new TouchControls(input, document.body);
  const hud = new Hud(document.body, q, touch);
  const lock = makeLock();
  const camDir = new THREE.Vector3();

  window.addEventListener('resize', () => {
    renderer.setSize(window.innerWidth, window.innerHeight);
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
  });

  const STEP = 1 / 90;
  let acc = 0, last = performance.now(), time = 0;
  const focus = new THREE.Vector3();

  function frame(now: number) {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;

    const look = input.takeLook();
    // aim lock uses the camera from the previous update (one frame of lag is fine)
    camera.getWorldDirection(camDir);
    computeLock(world, camera.position, camDir, player.center, lock);

    acc += dt;
    let guard = 0;
    while (acc >= STEP && guard++ < 6) {
      player.update(STEP, input, rig.yaw, lock);
      input.clearEdges();
      acc -= STEP;
    }
    if (guard >= 6) acc = 0;

    focus.set(player.pos.x, player.pos.y + (player.state === 'crawl' ? 1.2 : 1.5), player.pos.z);
    rig.update(dt, focus, look, world, player.state === 'zip');
    player.group.visible = rig.curDist > 0.9;

    if (q.shadows) {
      const sx = Math.round(player.pos.x / 2) * 2, sz = Math.round(player.pos.z / 2) * 2;
      sun.target.position.set(sx, 0, sz);
      sun.position.set(sx - 50, 90, sz + 35);
    }
    ventFx.update(time);
    hud.setState(player.stateLabel);
    hud.setReticle(lock.valid ? 'valid' : lock.hasHit && !lock.inRange ? 'range' : 'none');
    renderer.render(scene, camera);
  }
  requestAnimationFrame(frame);

  (window as unknown as Record<string, unknown>).__nightloom = { player, world, rig, input, lock };
}

try {
  boot();
} catch (err) {
  const d = document.createElement('div');
  d.style.cssText = 'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;color:#dfe6ff;font:16px system-ui';
  d.textContent = 'Nightloom could not start (WebGL unavailable?). ' + String(err);
  document.body.appendChild(d);
  console.error(err);
}
