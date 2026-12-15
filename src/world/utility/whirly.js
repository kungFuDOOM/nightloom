import { BufferGeometry, Float32BufferAttribute, Matrix4 } from 'three'
import { Batch } from '../batch.js'
import { boot, collar, ink, iron, ox, pipe, radial, rim, steel, tin, turn, zinc } from './sheet.js'

const profile = t=>.218 - .034*t + .206*(1-(2*t-1)**2)

// Air scoops rolled from strips of zinc. The leading edge curls forward and the
// trailing edge of its neighbour slips under it, leaving a dark crescent of air.
function impeller(b, blades, palette) {
  const step = turn / blades
  const rows = 18
  const point = (i, u, recess) => {
    const t = i / rows
    const r = profile(t) - recess * (.4 + .6 * Math.sin(Math.PI*t))
    const a = u * step - .51*t + .032 * Math.sin(turn*t)
    return radial(r,a,.015 + .538*t)
  }
  // Weld along a vane, leave the narrow folds sharp across it. This carries
  // a continuous sliver of light all the way around the crown as it turns.
  const folds = [[-.026,.041],[0,.009],[.078,0],[.157,.001],[.63,.007],[1,.039],[1.077,.066]]
  const strips = folds.slice(1).map(([u,r],j)=>{
    const positions=[], indices=[]
    for (let i=0; i<=rows; i++) {
      positions.push(...point(i,...folds[j]),...point(i,u,r))
      const a=i*2
      if(i<rows) indices.push(a,a+1,a+2,a+2,a+1,a+3)
    }
    const strip=new BufferGeometry()
    strip.setAttribute('position',new Float32BufferAttribute(positions,3))
    strip.setIndex(indices)
    strip.computeVertexNormals()
    return strip
  })
  for (let j=0; j<blades; j++) {
    b.push(0,0,0,j*step)
    const sheet = palette[j%palette.length]
    const paint = [ink,j%5===2 ? rim : tin,sheet,sheet,steel,ink]
    strips.forEach((strip,i)=>b.mesh(strip,paint[i]))
    if (j%3===0) {
      const i=2+((13*j)%9)
      b.tri(point(i,.061,-.002),point(i,.187,-.002),point(i+1,.194,-.003),ox)
      b.tri(point(i+1,.24,-.003),point(i+1,.33,-.003),point(i+2,.15,-.003),steel)
    }
    b.pop()
  }
  strips.forEach(strip=>strip.dispose())
  pipe(b,.004,.027,.237,steel,.233,true)
  pipe(b,.547,.564,.195,tin,.195,true)
  pipe(b,.562,.592,.195,palette[1],.103,true)
  pipe(b,.592,.614,.063,steel,.055,true,16)
  pipe(b,.614,.622,.041,rim,.035,true,12)
  for(let j=0;j<5;j++) {
    const a=j*turn/5
    b.rod(radial(.15,a,.575),radial(.15,a,.59),.011,steel,6)
  }
}

export function turbine(ctx, labels, b, x, y, z, scale, base, blades, speed) {
  const pivot = .623
  const baseTransform = new Matrix4().makeScale(scale,scale,scale).setPosition(x,y,z)
  b.push(baseTransform)
  labels.push(baseTransform)
  boot(b,.316,base,8)
  pipe(b,.121,.423,.316,base)
  pipe(b,.423,.564,.316,base,.232)
  pipe(b,.564,.595,.232,steel,.232,true)
  collar(b,.422,.316,.013,steel)
  collar(b,.171,.316,.036,base)
  collar(b,.584,.232,.022,tin)
  pipe(b,.595,.643,.196,ink,.196,true)
  // A stationary dark core also supplies the silhouette for the shadow bake.
  for (let i=0;i<8;i++){
    const t=i/8, v=(i+1)/8, bottom=pivot+.015
    pipe(b,bottom+.538*t,bottom+.538*v,profile(t)-.071,ink,profile(v)-.071)
  }
  labels.wrap('wings',.316,-1.35,.29,.185,.071)
  labels.wrap('nick',.316,-1.19,.233,.56,.082)
  labels.wrap('drip',.316,-.21,.325,.28,.183)
  labels.wrap('scrape',.316,1.31,.265,.51,.135)
  labels.wrap('nick',.316,2.4,.239,.27,.091)
  labels.wrap('chip',.316,2.99,.349,.28,.138)
  labels.pop()
  for (let j=0;j<6;j++) {
    const a = .2 + turn*j/6
    b.rod(radial(.31,a,.363),radial(.318,a,.363),.016,ox,8)
    b.rod(radial(.313,a,.363),radial(.329,a,.363),.009,j%2 ? steel : tin,6)
  }
  b.box(.002,.294,.318,.027,.242,.013,steel)
  b.box(.009,.294,.325,.006,.238,.006,tin)
  b.pop()

  const wheel = new Batch()
  impeller(wheel,blades,[iron(0x485970),iron(0x4d6071),zinc(0x495e6b),iron(0x445367),iron(0x465567)])
  const head = wheel.build(ctx,{dynamic:true,name:'Turbine • spinning vanes'})
  head.position.set(x,y+pivot*scale,z)
  head.scale.setScalar(scale)
  ctx.tick(time => {
    head.rotation.y = speed * (time + .31 * Math.sin(time*.73 + x) + .06 * Math.sin(1.7*time + z))
  })
  ctx.disc(x,y+.615*scale,z,.385*scale,1.23*scale)
  ctx.contact(x,y,z,.71*scale,.71*scale,.78)
}
