import {
  Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial
} from 'three'
import { rng } from '../batch.js'

// Little windborne flecks with a warm face and violet reverse. Each appears
// only briefly as it turns. The same world-space swarm tiles beyond sight.
export function motes(ctx) {
  const random = rng(275353)
  const points = []
  for (let i = 0; i < 480; i++) points.push(random(),random(),random(),random())

  const geo = new InstancedBufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute([
    -.81,-.28,0, .06,-.72,0, .87,.28,0, -.43,.51,0
  ],3))
  geo.setIndex([0,1,2, 2,3,0])
  geo.setAttribute('seed', new InstancedBufferAttribute(new Float32Array(points),4))
  geo.instanceCount = points.length/4
  const material = new ShaderMaterial({
    uniforms: ctx.u, transparent:true, depthWrite:false,
    vertexShader: /* glsl */`
      attribute vec4 seed;
      uniform vec3 sun;
      uniform float time, wind, night;
      varying vec4 glint;
      void main() {
        float t = time + seed.w*71.;
        vec3 drift = vec3(1.,0.,.35)*(t*(.43+.45*seed.z)+.55*wind);
        drift += vec3(.28*sin(t*1.47),.36*cos(t*1.7)+.3*sin(t*.58),.33*sin(t*2.1));
        vec3 offset = mod(seed.xyz*28. + drift - cameraPosition + 14.,28.) - 14.;
        vec3 center = cameraPosition + offset;
        float dist = length(offset);
        float tilt = .96*sin(2.1*t)+.69*cos(1.31*t);
        float face = smoothstep(-.44,1.,cos(2.43*t+.37*sin(t)));
        float glow = smoothstep(-.24,.93,dot(sun,offset)/max(dist,.001));
        float fade = smoothstep(.83,2.1,dist)*(1.-smoothstep(8.,14.,dist));
        fade *= 1.-smoothstep(7.,42.,center.y)*.92;
        vec2 xy = mat2(cos(tilt),sin(tilt),-sin(tilt),cos(tilt))*position.xy;
        vec4 v = viewMatrix*vec4(center,1.);
        v.xy += xy*(.0035+.007*seed.w+.00136*dist);
        vec3 gold = mix(vec3(1.64,1.12,.69),vec3(.81,.82,1.12),night);
        glint = vec4(mix(vec3(.73,.71,.97),gold,glow),face*fade*(.19+.61*glow));
        gl_Position = projectionMatrix*v;
      }
    `,
    fragmentShader: /* glsl */`
      varying vec4 glint;
      void main() { gl_FragColor = glint; }
    `
  })
  const flakes = new Mesh(geo,material)
  flakes.name = 'Light through dust'
  flakes.frustumCulled = false
  flakes.userData.dynamic = true
  ctx.scene.add(flakes)
}
