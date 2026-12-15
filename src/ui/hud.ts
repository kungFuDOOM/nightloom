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
      ? `<b>Left stick</b> move · <b>Right drag</b> look · hold <b>SWING</b> to swing, release to launch<br><b>ZIP</b> to reticle · <b>GLIDE</b> (vents lift) · hold <b>DIVE</b> in air · <b>GRIP</b> wall`
      : `<b>WASD</b> move · <b>Space</b> jump · <b>Mouse</b> look (click to capture)<br>
         hold <b>Left click / E</b> silk swing (release = launch) · <b>Right click / Shift / F</b> zip to reticle<br>
         <b>G / Ctrl</b> glide · hold <b>X / Z</b> dive · <b>C / Q</b> grab wall · run along a wall = wall-run`;
    el.innerHTML = `
      <div id="title"><h1>Nightloom</h1><h2>Brooklyn · Dusk</h2></div>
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
