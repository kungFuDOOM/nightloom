import type { Input } from './input';
import { isMobileDevice } from '../quality/quality';

export function isTouchUI(): boolean {
  const p = new URLSearchParams(location.search).get('touch');
  if (p === '1') return true;
  if (p === '0') return false;
  return isMobileDevice() || window.innerWidth < 760 || ('ontouchstart' in window && navigator.maxTouchPoints > 0 && window.innerWidth < 1100);
}

/** On-screen joystick (left), look-drag (right), and action buttons. */
export class TouchControls {
  private root: HTMLDivElement;
  private base: HTMLDivElement;
  private knob: HTMLDivElement;
  private stickId = -1;
  private lookId = -1;
  private ox = 0; private oy = 0;
  private lx = 0; private ly = 0;
  private readonly R = 56;

  constructor(private input: Input, parent: HTMLElement) {
    this.root = document.createElement('div');
    this.root.id = 'touch-ui';
    this.root.innerHTML = `
      <div class="stick-base"><div class="stick-knob"></div></div>
      <button class="tbtn t-jump" data-a="jump">JUMP</button>
      <button class="tbtn t-zip" data-a="zip">ZIP</button>
      <button class="tbtn t-glide" data-a="glide">GLIDE</button>
      <button class="tbtn t-crawl" data-a="crawl">GRIP</button>
      <button class="tbtn t-swing" data-a="swing">SWING</button>
      <button class="tbtn t-dive" data-a="dive">DIVE</button>`;
    parent.appendChild(this.root);
    this.base = this.root.querySelector('.stick-base') as HTMLDivElement;
    this.knob = this.root.querySelector('.stick-knob') as HTMLDivElement;

    this.root.querySelectorAll<HTMLButtonElement>('.tbtn').forEach((b) => {
      const a = b.dataset.a;
      b.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation();
        b.classList.add('down');
        if (a === 'jump') { input.jumpPressed = true; input.touchJumpHeld = true; }
        else if (a === 'zip') input.zipPressed = true;
        else if (a === 'glide') input.glidePressed = true;
        else if (a === 'crawl') input.crawlPressed = true;
        else if (a === 'swing') { input.swingPressed = true; input.touchSwing = true; }
        else if (a === 'dive') input.touchDive = true;
      });
      const up = (e: Event) => {
        e.preventDefault();
        b.classList.remove('down');
        if (a === 'jump') input.touchJumpHeld = false;
        if (a === 'swing') input.touchSwing = false;
        if (a === 'dive') input.touchDive = false;
      };
      b.addEventListener('pointerup', up);
      b.addEventListener('pointercancel', up);
      b.addEventListener('pointerleave', up);
    });

    const opts = { passive: false } as AddEventListenerOptions;
    window.addEventListener('pointerdown', (e) => this.down(e), opts);
    window.addEventListener('pointermove', (e) => this.move(e), opts);
    window.addEventListener('pointerup', (e) => this.up(e), opts);
    window.addEventListener('pointercancel', (e) => this.up(e), opts);
    for (const ev of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange']) {
      document.addEventListener(ev, (e) => e.preventDefault(), opts);
    }
    document.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  private down(e: PointerEvent) {
    if (e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('.tbtn, #quality-label')) return;
    e.preventDefault();
    if (e.clientX < window.innerWidth * 0.45 && this.stickId < 0) {
      this.stickId = e.pointerId;
      this.ox = e.clientX; this.oy = e.clientY;
      this.base.style.left = `${this.ox}px`;
      this.base.style.top = `${this.oy}px`;
      this.base.classList.add('active');
      this.knob.style.transform = 'translate(-50%,-50%)';
    } else if (this.lookId < 0 && e.clientX >= window.innerWidth * 0.45) {
      this.lookId = e.pointerId;
      this.lx = e.clientX; this.ly = e.clientY;
    }
  }

  private move(e: PointerEvent) {
    if (e.pointerId === this.stickId) {
      e.preventDefault();
      let dx = e.clientX - this.ox, dy = e.clientY - this.oy;
      const l = Math.hypot(dx, dy);
      if (l > this.R) { dx *= this.R / l; dy *= this.R / l; }
      this.knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      let nx = dx / this.R, ny = -dy / this.R;
      if (Math.hypot(nx, ny) < 0.12) { nx = 0; ny = 0; }
      this.input.touchMove.x = nx; this.input.touchMove.y = ny;
    } else if (e.pointerId === this.lookId) {
      e.preventDefault();
      this.input.lookDX += (e.clientX - this.lx) * 1.4;
      this.input.lookDY += (e.clientY - this.ly) * 1.4;
      this.lx = e.clientX; this.ly = e.clientY;
    }
  }

  private up(e: PointerEvent) {
    if (e.pointerId === this.stickId) {
      this.stickId = -1;
      this.input.touchMove.x = 0; this.input.touchMove.y = 0;
      this.base.classList.remove('active');
    } else if (e.pointerId === this.lookId) {
      this.lookId = -1;
    }
  }
}
