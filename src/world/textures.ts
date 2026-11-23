import * as THREE from 'three';

export interface WindowTextures {
  map: THREE.CanvasTexture;
  emissive: THREE.CanvasTexture;
}

/** Tiny procedural window-grid textures. One tile = 16m wide x 14m tall (4x4 windows). */
export function makeWindowTextures(): WindowTextures | null {
  if (typeof document === 'undefined') return null;
  const S = 128, N = 4, C = S / N;
  const a = document.createElement('canvas');
  const e = document.createElement('canvas');
  a.width = a.height = e.width = e.height = S;
  const ga = a.getContext('2d')!, ge = e.getContext('2d')!;
  ga.fillStyle = '#e4e4e8'; ga.fillRect(0, 0, S, S);
  ge.fillStyle = '#000'; ge.fillRect(0, 0, S, S);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const x = i * C + 7, y = j * C + 6, w = C - 14, h = C - 12;
      ga.fillStyle = '#9a9aa4'; ga.fillRect(x - 2, y - 2, w + 4, h + 4); // frame
      ga.fillStyle = '#1c2236'; ga.fillRect(x, y, w, h);
      if (rnd() < 0.38) {
        ge.fillStyle = rnd() < 0.25 ? '#9fd0ff' : '#ffffff';
        ge.fillRect(x, y, w, h);
      }
    }
  }
  const mk = (c: HTMLCanvasElement) => {
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 2;
    return t;
  };
  return { map: mk(a), emissive: mk(e) };
}
