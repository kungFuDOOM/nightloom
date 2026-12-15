import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import type { QualitySettings } from '../quality/quality';

/** Comic-film finishing pass (display-referred): CMYK misregistration, Ben-Day halftone in shadows,
 *  split-tone grading, speed lines, vignette, paper grain. */
const ComicShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uRes: { value: new THREE.Vector2(1, 1) },
    uSpeed: { value: 0 },
    uMis: { value: 1.0 },
    uTime: { value: 0 },
    uDot: { value: 5.0 },
  },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 ); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uSpeed, uMis, uTime, uDot;
    varying vec2 vUv;
    float h11( float x ) { return fract( sin( x * 127.1 ) * 43758.5453 ); }
    float h21( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
    void main() {
      vec2 px = 1.0 / uRes;
      vec2 c = vUv - 0.5;
      // CMYK-style plate misregistration (grows with speed, slightly radial)
      vec2 off = ( vec2( 0.8, 0.5 ) * uMis + c * uMis * 2.5 ) * px;
      vec3 col;
      col.r = texture2D( tDiffuse, vUv + off ).r;
      col.g = texture2D( tDiffuse, vUv ).g;
      col.b = texture2D( tDiffuse, vUv - off ).b;
      float L = dot( col, vec3( 0.299, 0.587, 0.114 ) );
      // Ben-Day dots in the shadows (rotated screen grid)
      vec2 fc = gl_FragCoord.xy;
      mat2 rot = mat2( 0.7071, -0.7071, 0.7071, 0.7071 );
      vec2 g = rot * fc / uDot;
      vec2 cell = fract( g ) - 0.5;
      float shadow = 1.0 - smoothstep( 0.06, 0.32, L );
      float r = sqrt( shadow ) * 0.62;
      float dotm = 1.0 - smoothstep( r - 0.08, r + 0.08, length( cell ) );
      col = mix( col, col * 0.28 + vec3( 0.015, 0.0, 0.04 ), dotm * shadow * 0.85 );
      // magenta half-tone in the mid-tones for print feel
      vec2 g2 = rot * ( fc + 2.0 ) / ( uDot * 0.8 );
      float mid = smoothstep( 0.25, 0.45, L ) * ( 1.0 - smoothstep( 0.55, 0.8, L ) );
      float d2 = 1.0 - smoothstep( 0.18, 0.26, length( fract( g2 ) - 0.5 ) );
      col += vec3( 0.05, -0.01, 0.03 ) * d2 * mid;
      // grading: teal/indigo shadows, warm highlights, extra saturation
      vec3 sh = vec3( 0.02, 0.05, 0.10 ), hi = vec3( 1.06, 0.98, 0.9 );
      col = mix( col + sh * ( 1.0 - L ), col * hi, smoothstep( 0.35, 0.9, L ) );
      float l2 = dot( col, vec3( 0.299, 0.587, 0.114 ) );
      col = mix( vec3( l2 ), col, 1.18 );
      col = ( col - 0.5 ) * 1.06 + 0.5;
      // speed lines
      float ang = atan( c.y, c.x * uRes.x / uRes.y );
      float rad = length( c * vec2( uRes.x / uRes.y, 1.0 ) );
      float id = floor( ang * 38.0 );
      float lane = h11( id + floor( uTime * 14.0 ) * 0.37 );
      float line = step( 0.72, lane ) * smoothstep( 0.32, 0.75, rad ) * smoothstep( 0.2, 0.9, uSpeed );
      float thin = 1.0 - smoothstep( 0.0, 0.32, abs( fract( ang * 38.0 ) - 0.5 ) * 2.0 - 0.5 );
      col = mix( col, vec3( 1.0, 0.96, 0.9 ), line * thin * 0.55 );
      // vignette + paper grain
      col *= 1.0 - 0.38 * smoothstep( 0.45, 0.95, rad );
      col += ( h21( fc + fract( uTime ) * 91.0 ) - 0.5 ) * 0.025;
      gl_FragColor = vec4( clamp( col, 0.0, 1.0 ), 1.0 );
    }`,
};

export class Post {
  composer: EffectComposer;
  comic: ShaderPass;
  bloom: UnrealBloomPass | null = null;

  constructor(private renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera, q: QualitySettings) {
    const size = renderer.getDrawingBufferSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, {
      type: THREE.HalfFloatType, samples: q.tier === 'high' ? 4 : 0,
    });
    this.composer = new EffectComposer(renderer, rt);
    this.composer.addPass(new RenderPass(scene, camera));
    if (q.bloom) {
      this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x / 2, size.y / 2), 0.42, 0.4, 1.05);
      this.composer.addPass(this.bloom);
    }
    this.composer.addPass(new OutputPass());
    this.comic = new ShaderPass(ComicShader);
    this.composer.addPass(this.comic);
    this.resize();
  }

  resize() {
    const s = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    const pr = this.renderer.getPixelRatio();
    this.composer.setPixelRatio(pr);
    this.composer.setSize(window.innerWidth, window.innerHeight);
    this.comic.uniforms.uRes.value.set(s.x, s.y);
    this.comic.uniforms.uDot.value = 4.2 * pr;
  }

  render(dt: number, speed01: number, time: number) {
    const u = this.comic.uniforms;
    u.uSpeed.value += (speed01 - u.uSpeed.value) * Math.min(1, dt * 6);
    u.uMis.value = (0.7 + u.uSpeed.value * 3.2) * this.renderer.getPixelRatio();
    u.uTime.value = time;
    this.composer.render(dt);
  }
}
