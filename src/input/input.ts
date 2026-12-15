export class Input {
  keys = new Set<string>();
  touchMove = { x: 0, y: 0 };
  jumpPressed = false;
  zipPressed = false;
  glidePressed = false;
  crawlPressed = false;
  swingPressed = false;
  jumpHeld = false;
  touchJumpHeld = false;
  mouseSwing = false;
  touchSwing = false;
  touchDive = false;
  lookDX = 0;
  lookDY = 0;
  lastLook = 0;

  constructor(canvas: HTMLElement, enableMouse: boolean) {
    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    window.addEventListener('blur', () => { this.keys.clear(); this.jumpHeld = false; this.mouseSwing = false; });
    if (enableMouse) {
      canvas.addEventListener('mousedown', (e) => {
        if (document.pointerLockElement !== canvas) {
          canvas.requestPointerLock?.();
        } else if (e.button === 0) {
          this.mouseSwing = true; this.swingPressed = true;
        } else if (e.button === 2) {
          this.zipPressed = true;
        }
      });
      window.addEventListener('mouseup', (e) => { if (e.button === 0) this.mouseSwing = false; });
      window.addEventListener('mousemove', (e) => {
        if (document.pointerLockElement === canvas || (e.buttons & 1)) {
          this.lookDX += e.movementX;
          this.lookDY += e.movementY;
        }
      });
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }
  }

  private onKey(e: KeyboardEvent, down: boolean) {
    const c = e.code;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ShiftLeft', 'ShiftRight'].includes(c)) e.preventDefault();
    if (down) this.keys.add(c); else this.keys.delete(c);
    if (c === 'Space') this.jumpHeld = down;
    if (!down || e.repeat) return;
    if (c === 'Space') this.jumpPressed = true;
    else if (c === 'ShiftLeft' || c === 'ShiftRight' || c === 'KeyF') this.zipPressed = true;
    else if (c === 'ControlLeft' || c === 'ControlRight' || c === 'KeyG') this.glidePressed = true;
    else if (c === 'KeyC' || c === 'KeyQ') this.crawlPressed = true;
    else if (c === 'KeyE') this.swingPressed = true;
  }

  getMove(): { x: number; y: number } {
    const k = this.keys;
    let x = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
    let y = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0);
    x += this.touchMove.x; y += this.touchMove.y;
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }

  isJumpHeld() { return this.jumpHeld || this.touchJumpHeld; }
  isSwingHeld() { return this.mouseSwing || this.touchSwing || this.keys.has('KeyE'); }
  isDiveHeld() { return this.touchDive || this.keys.has('KeyX') || this.keys.has('KeyZ'); }

  clearEdges() {
    this.jumpPressed = this.zipPressed = this.glidePressed = this.crawlPressed = this.swingPressed = false;
  }

  takeLook(): { dx: number; dy: number } {
    const r = { dx: this.lookDX, dy: this.lookDY };
    if (r.dx || r.dy) this.lastLook = performance.now();
    this.lookDX = this.lookDY = 0;
    return r;
  }
}
