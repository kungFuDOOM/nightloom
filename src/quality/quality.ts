export type Tier = 'low' | 'high';

export interface QualitySettings {
  tier: Tier;
  pixelRatioCap: number;
  antialias: boolean;
  shadows: boolean;
  shadowMapSize: number;
  standardMaterials: boolean;
  ventLights: boolean;
  fogNear: number;
  fogFar: number;
  particlesPerVent: number;
  bloom: boolean;
  outlinesWorld: boolean;
  lodDist: number;
  drawDist: number;
  fogDensity: number;
  props: boolean;
}

const params = () => new URLSearchParams(typeof location !== 'undefined' ? location.search : '');

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = /Android|iPhone|iPad|iPod|Mobile|Silk|Opera Mini/i.test(navigator.userAgent);
  const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  return ua || coarse;
}

export function detectQuality(): QualitySettings {
  const p = params().get('quality');
  let tier: Tier = isMobileDevice() ? 'low' : 'high';
  if (p === 'low' || p === 'high') tier = p;
  return tier === 'high'
    ? {
        tier, pixelRatioCap: 2, antialias: true, shadows: true, shadowMapSize: 2048,
        standardMaterials: true, ventLights: true, fogNear: 60, fogFar: 330, particlesPerVent: 40,
        bloom: true, outlinesWorld: true, lodDist: 110, drawDist: 420, fogDensity: 0.0068, props: true,
      }
    : {
        tier, pixelRatioCap: 1, antialias: false, shadows: false, shadowMapSize: 0,
        standardMaterials: false, ventLights: false, fogNear: 40, fogFar: 190, particlesPerVent: 14,
        bloom: false, outlinesWorld: false, lodDist: 60, drawDist: 230, fogDensity: 0.011, props: true,
      };
}
