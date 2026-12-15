import { plates } from './plates.js'
import paving from './paving.js'

// Pigment goes on before the common wash, so moving lights, the print
// treatment and the sun shadow treat every marking as part of the road.
export function surface(ctx) {
  const material=ctx.material({
    name:'Island • Tar, curb and flagstone',
    uniforms:{plates:{value:plates(ctx.low)}},
    finish:`
    if(streetWet>.001) {
      float pool=streetWet*paint;
      vec3 sheen=mix(vec3(.077,.098,.18),vec3(.052,.049,.163),night);
      vec3 streak=mix(sheen,vec3(.236,.103,.119),peak*peak*(1.-night));
      lit+=streak*pool*(.27+rim);
      lit+=solar*pool*rim*.22*smoothstep(.71,.97,peak+chisel*.27);
    }`
  })
  material.fragmentShader=paving+material.fragmentShader.replace('float silk=',`
    float streetWet=0.;
    paintPaving(base,spec,streetWet,k,p,N,vCard,b,s,w,dist);
    float silk=`)
  return material
}
