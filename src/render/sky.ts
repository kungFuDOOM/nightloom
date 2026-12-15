import * as THREE from 'three';

export const SUN_DIR = new THREE.Vector3(-0.78, 0.16, -0.6).normalize();
export const FOG_COLOR = new THREE.Color(0x7a3c6e);

/** Painterly dusk dome: teal zenith -> magenta -> orange horizon, brushy cloud bands, low sun glow. */
export function makeSky(): THREE.Mesh {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false,
    uniforms: { uSun: { value: SUN_DIR }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vDir;
      void main() {
        vDir = normalize( position );
        vec4 p = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        gl_Position = p.xyww;
      }`,
    fragmentShader: `varying vec3 vDir; uniform vec3 uSun; uniform float uTime;
      float h21( vec2 p ) { return fract( sin( dot( p, vec2( 41.3, 289.1 ) ) ) * 45758.5453 ); }
      float n2( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
        return mix( mix( h21( i ), h21( i + vec2( 1, 0 ) ), f.x ), mix( h21( i + vec2( 0, 1 ) ), h21( i + vec2( 1, 1 ) ), f.x ), f.y ); }
      float fbm( vec2 p ) { float a = 0.5, s = 0.0; for ( int i = 0; i < 5; i++ ) { s += a * n2( p ); p = p * 2.03 + 3.1; a *= 0.5; } return s; }
      void main() {
        vec3 d = normalize( vDir );
        float h = d.y;
        vec3 zen = vec3( 0.05, 0.16, 0.24 );
        vec3 teal = vec3( 0.10, 0.36, 0.42 );
        vec3 mag = vec3( 0.62, 0.20, 0.46 );
        vec3 org = vec3( 1.0, 0.50, 0.24 );
        vec3 col = mix( org, mag, smoothstep( -0.02, 0.16, h ) );
        col = mix( col, teal, smoothstep( 0.14, 0.42, h ) );
        col = mix( col, zen, smoothstep( 0.42, 0.95, h ) );
        col = mix( col, vec3( 0.48, 0.24, 0.43 ), smoothstep( 0.0, -0.25, h ) );
        // brushy horizontal cloud bands
        float az = atan( d.z, d.x );
        vec2 cp = vec2( az * 3.0, h * 14.0 );
        float br = fbm( cp * vec2( 1.0, 2.6 ) + vec2( uTime * 0.004, 0.0 ) );
        float band = smoothstep( 0.52, 0.78, br ) * smoothstep( 0.02, 0.1, h ) * ( 1.0 - smoothstep( 0.32, 0.55, h ) );
        float sunAmt = pow( max( dot( d, uSun ), 0.0 ), 3.0 );
        vec3 cloud = mix( vec3( 0.42, 0.12, 0.36 ), vec3( 1.0, 0.62, 0.32 ), sunAmt * 0.9 + 0.1 );
        col = mix( col, cloud, band * 0.85 );
        // stepped (posterised) painterly look
        col = floor( col * 14.0 + br * 0.9 ) / 14.0;
        float sd = max( dot( d, uSun ), 0.0 );
        col += vec3( 1.0, 0.55, 0.25 ) * pow( sd, 24.0 ) * 0.9 + vec3( 1.0, 0.85, 0.6 ) * smoothstep( 0.9985, 0.9993, sd ) * 1.6;
        // stars near the zenith
        vec2 sp = floor( d.xz / ( d.y + 0.25 ) * 180.0 );
        col += vec3( 0.9 ) * step( 0.9975, h21( sp ) ) * smoothstep( 0.45, 0.8, h );
        gl_FragColor = vec4( col, 1.0 );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), mat);
  m.frustumCulled = false;
  m.renderOrder = -10;
  return m;
}
