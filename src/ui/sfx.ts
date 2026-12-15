import * as THREE from 'three';

interface Pop { el: HTMLDivElement; pos: THREE.Vector3; t: number; life: number; rot: number; on: boolean }

/** Original comic sound-effect words that pop up in world space. */
export class Sfx {
  private pool: Pop[] = [];
  private v = new THREE.Vector3();
  constructor(parent: HTMLElement) {
    for (let i = 0; i < 6; i++) {
      const el = document.createElement('div');
      el.className = 'sfx';
      el.style.opacity = '0';
      parent.appendChild(el);
      this.pool.push({ el, pos: new THREE.Vector3(), t: 0, life: 0.8, rot: 0, on: false });
    }
  }

  spawn(text: string, at: THREE.Vector3, color = '#ffd23a', size = 1) {
    const p = this.pool.find((x) => !x.on) ?? this.pool.reduce((a, b) => (a.t > b.t ? a : b));
    p.on = true; p.t = 0; p.life = 0.85;
    p.pos.copy(at).add(new THREE.Vector3((Math.random() - 0.5) * 1.2, 1.2 + Math.random() * 0.6, 0));
    p.rot = (Math.random() - 0.5) * 22;
    p.el.textContent = text;
    p.el.style.color = color;
    p.el.style.fontSize = `${Math.round(40 * size)}px`;
  }

  update(dt: number, camera: THREE.Camera) {
    const w = window.innerWidth, h = window.innerHeight;
    for (const p of this.pool) {
      if (!p.on) continue;
      p.t += dt;
      if (p.t >= p.life) { p.on = false; p.el.style.opacity = '0'; continue; }
      this.v.copy(p.pos).project(camera);
      if (this.v.z > 1) { p.el.style.opacity = '0'; continue; }
      const k = p.t / p.life;
      const pop = k < 0.15 ? 0.4 + (k / 0.15) * 0.9 : 1.3 - Math.min(0.3, (k - 0.15) * 0.6);
      const x = (this.v.x * 0.5 + 0.5) * w, y = (-this.v.y * 0.5 + 0.5) * h - k * 40;
      p.el.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${p.rot}deg) scale(${pop})`;
      p.el.style.opacity = String(k > 0.7 ? (1 - k) / 0.3 : 1);
    }
  }
}
