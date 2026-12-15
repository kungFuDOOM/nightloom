import {panel,ink,brass,gold} from './stone.js'

const garnet={kind:'ceramic',color:0x843049}
const bronze={kind:'iron',color:0x754648}
const green={kind:'iron',color:0x355763}

// Opals sit among the masonry washes. Interiors have a low glow even
// in afternoon light, but the frames and the lead stay in shadow.
export function lancet(t,x,y,z,w,h,tile,light,flip=false,tint=0xffffff) {
  const uv=t.matte && t.washed?.opal?.(tile,flip)
  panel(uv?t.matte:t.b,x,y,z,w,h,{kind:'glass',color:uv?tint:0xb26b54,glow:light},uv)
}

export function transom(t,u,y,k,j) {
  const {b}=t
  const index=(7*j+k+13)%6
  const hot=k%2!==0,held=j%4===2
  const tile=k===3&&j===10 ? 6 : (hot?[2,3,7,2,4,3]:[0,1,4,0,5,1])[index]
  const light=tile===6?1.05:hot?(held?1.02:.86):held?.59:.47
  lancet(t,u,y,.547,.511,2.735,tile,light,(k+j)%2!==0)
  // Folded returns and the projecting toe of the cast stone sill.
  const left=u-.247,right=u+.247
  b.quad([left,y,.523],[left,y,.606],[left,y+2.73,.606],[left,y+2.73,.523],bronze)
  b.quad([right,y,.606],[right,y,.523],[right,y+2.73,.523],[right,y+2.73,.606],brass)
  b.quad([u-.31,y-.096,.649],[u+.31,y-.096,.649],
    [u+.31,y+.015,.644],[u-.31,y+.015,.644],hot?bronze:green)
  b.quad([u-.31,y+.015,.644],[u+.31,y+.015,.644],
    [u+.31,y+.077,.467],[u-.31,y+.077,.467],brass)
  panel(b,u,y+2.69,.593,.537,.079,bronze)
  panel(b,u,y+.71,.615,.553,.045,ink)
  panel(b,u,y+.75,.62,.526,.025,brass)
  // Two narrow enamel ornaments beneath the light. Each one catches
  // a different piece of sky when passing the lamp at the half landing.
  if(j>0) {
    b.tri([u-.251,y-.31,.571],[u,y-.622,.618],[u+.251,y-.31,.571],hot?garnet:green)
    b.tri([u-.129,y-.229,.584],[u,y-.458,.641],[u,y-.229,.611],brass)
    b.tri([u,y-.229,.611],[u,y-.458,.641],[u+.129,y-.229,.584],gold)
  }
}
