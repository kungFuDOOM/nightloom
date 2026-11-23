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
      }
    : {
        tier, pixelRatioCap: 1, antialias: false, shadows: false, shadowMapSize: 0,
        standardMaterials: false, ventLights: false, fogNear: 40, fogFar: 190, particlesPerVent: 14,
      };
}
