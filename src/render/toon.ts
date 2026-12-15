import * as THREE from 'three';

/** Stepped light bands for the comic look. */
let gradient: THREE.DataTexture | null = null;
export function toonGradient(): THREE.DataTexture {
  if (gradient) return gradient;
  const steps = [38, 92, 168, 255];
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  gradient = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  gradient.minFilter = gradient.magFilter = THREE.NearestFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
}

export function toon(color: THREE.ColorRepresentation, opts: Partial<THREE.MeshToonMaterialParameters> = {}): THREE.MeshToonMaterial {
  return new THREE.MeshToonMaterial({ color, gradientMap: toonGradient(), ...opts });
}

/**
 * Height fog: replaces three's fog chunks globally (FogExp2 density + fogColor).
 * Fog thins out with altitude and warms toward the dusk horizon near the ground.
 */
export function installHeightFog() {
  const C = THREE.ShaderChunk as unknown as Record<string, string>;
  C.fog_pars_vertex = `#ifdef USE_FOG
  varying float vFogDepth;
  varying vec3 vFogWorld;
#endif`;
  C.fog_vertex = `#ifdef USE_FOG
  vFogDepth = - mvPosition.z;
  vFogWorld = transpose( mat3( viewMatrix ) ) * ( mvPosition.xyz - viewMatrix[ 3 ].xyz );
#endif`;
  C.fog_pars_fragment = `#ifdef USE_FOG
  uniform vec3 fogColor;
  varying float vFogDepth;
  varying vec3 vFogWorld;
  #ifdef FOG_EXP2
    uniform float fogDensity;
  #else
    uniform float fogNear;
    uniform float fogFar;
  #endif
#endif`;
  C.fog_fragment = `#ifdef USE_FOG
  #ifdef FOG_EXP2
    float fogH = max( 0.0, 0.5 * ( vFogWorld.y + cameraPosition.y ) );
    float fogHeightK = 0.25 + 0.75 * exp( - fogH * 0.022 );
    float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth * fogHeightK );
  #else
    float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
  #endif
  vec3 fogC = mix( fogColor, vec3( 0.95, 0.42, 0.36 ), 0.45 * exp( - max( vFogWorld.y, 0.0 ) / 28.0 ) );
  gl_FragColor.rgb = mix( gl_FragColor.rgb, fogC, clamp( fogFactor, 0.0, 1.0 ) );
#endif`;
}

/** Ink outline material for inverted-hull meshes (works with instancing and skinning). */
export function outlineMaterial(width: number, distScale = 0.012, maxK = 4): THREE.MeshBasicMaterial {
  const m = new THREE.MeshBasicMaterial({ color: 0x07060c, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uOutline = { value: width };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uOutline;')
      .replace('#include <begin_vertex>', `
        vec3 transformed = vec3( position );
        vec4 olW = modelMatrix * vec4( position, 1.0 );
        #ifdef USE_INSTANCING
          olW = modelMatrix * instanceMatrix * vec4( position, 1.0 );
        #endif
        float olK = clamp( distance( cameraPosition, olW.xyz ) * ${distScale.toFixed(4)}, 1.0, ${maxK.toFixed(1)} );
        transformed += normalize( normal ) * uOutline * olK;`);
  };
  m.customProgramCacheKey = () => `ol_${width}_${distScale}_${maxK}`;
  return m;
}

/** Hull geometry: positions only, welded, with smooth normals so the shell has no cracks at hard edges. */
export function hullGeometry(src: THREE.BufferGeometry, mergeVerts: (g: THREE.BufferGeometry, tol?: number) => THREE.BufferGeometry): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', src.getAttribute('position'));
  if (src.index) g.setIndex(src.index);
  const skinI = src.getAttribute('skinIndex'), skinW = src.getAttribute('skinWeight');
  if (skinI && skinW) {
    g.setAttribute('skinIndex', skinI); g.setAttribute('skinWeight', skinW);
    g.computeVertexNormals();
    return g;
  }
  const merged = mergeVerts(g, 1e-3);
  merged.computeVertexNormals();
  return merged;
}

/** Lit-window glass: per-cell hashed warm lights (works per instance because it uses world position). */
export function windowMaterial(): THREE.MeshToonMaterial {
  const m = toon(0x1a2238, { emissive: 0xffffff });
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWinW;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vWinW = ( modelMatrix * instanceMatrix * vec4( transformed, 1.0 ) ).xyz;
        #else
          vWinW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
        #endif`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWinW;
        float winHash( vec3 p ) { return fract( sin( dot( p, vec3( 12.9898, 78.233, 37.719 ) ) ) * 43758.5453 ); }`)
      .replace('#include <emissivemap_fragment>', `
        vec3 wc = floor( vWinW / vec3( 1.9, 3.3, 1.9 ) );
        float wh = winHash( wc );
        float lit = step( 0.58, wh );
        vec3 warm = mix( vec3( 1.0, 0.62, 0.28 ), vec3( 1.0, 0.85, 0.55 ), winHash( wc + 7.1 ) );
        warm = mix( warm, vec3( 0.55, 0.75, 1.0 ), step( 0.93, winHash( wc + 3.3 ) ) );
        totalEmissiveRadiance = warm * lit * ( 0.55 + 0.6 * winHash( wc + 1.7 ) );
        diffuseColor.rgb += vec3( 0.04, 0.06, 0.1 ) * step( 0.3, winHash( wc + 9.0 ) );`);
  };
  m.customProgramCacheKey = () => 'nl_window';
  return m;
}

/** Adds a crisp (stepped) fresnel rim so the hero reads against dark facades. */
export function addRim(m: THREE.MeshToonMaterial, color: THREE.Color) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uRim = { value: color };
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 uRim;')
      .replace('#include <opaque_fragment>', `
        float rimF = 1.0 - saturate( dot( normal, normalize( vViewPosition ) ) );
        outgoingLight += uRim * smoothstep( 0.55, 0.62, rimF );
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'rim_' + color.getHexString();
}
