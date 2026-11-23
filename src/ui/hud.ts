import type { QualitySettings } from '../quality/quality';

export class Hud {
  private state: HTMLDivElement;
  private reticle: HTMLDivElement;
  private lastState = '';
  private lastRet = '';

  constructor(parent: HTMLElement, q: QualitySettings, touch: boolean) {
    const el = document.createElement('div');
    el.id = 'hud';
    const legend = touch
      ? `<b>Left stick</b> move · <b>Right side drag</b> look<br><b>JUMP</b> (into a wall = climb) · <b>ZIP</b> to reticle · <b>GLIDE</b> (over vents = lift) · <b>GRIP</b> grab/release wall`
      : `<b>WASD</b> move · <b>Space</b> jump · <b>Mouse</b> look (click to capture)<br>
         <b>Shift / F / Click</b> silk zip to reticle · <b>Ctrl / G</b> glide toggle<br>
         <b>C / Q</b> grab / release wall · walk or jump into a wall to crawl · <b>Space</b> on wall = jump off`;
    el.innerHTML = `
      <div id="title"><h1>Nightloom</h1><h2>Movement Prototype</h2></div>
      <div id="state">Grounded</div>
      <div id="quality-label" title="Click to switch quality tier">Quality: ${q.tier === 'high' ? 'High' : 'Low'}</div>
      <div id="reticle"></div>
      <div id="legend" class="${touch ? 'touch' : ''}">${legend}</div>`;
    parent.appendChild(el);
    this.state = el.querySelector('#state') as HTMLDivElement;
    this.reticle = el.querySelector('#reticle') as HTMLDivElement;
    (el.querySelector('#quality-label') as HTMLElement).addEventListener('click', () => {
      const u = new URL(location.href);
      u.searchParams.set('quality', q.tier === 'high' ? 'low' : 'high');
      location.href = u.toString();
    });
  }

  setState(s: string) {
    if (s !== this.lastState) { this.lastState = s; this.state.textContent = s; this.state.dataset.s = s.toLowerCase().replace(/\s/g, '-'); }
  }

  setReticle(kind: 'valid' | 'range' | 'none') {
    if (kind !== this.lastRet) { this.lastRet = kind; this.reticle.className = kind; }
  }
}
