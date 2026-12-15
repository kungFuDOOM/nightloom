import { BufferAttribute, Vector3 } from 'three'
import { Batch, rng } from './batch.js'
import { treePits, walkY } from './street/map.js'
import { barkPrint, branch } from './trees/bark.js'
import { scatter, finishCrown } from './trees/drift.js'
import { cullTrees } from './trees/cull.js'
import { fanUV, numberUV, sprays, sprayUV } from './trees/sprays.js'
import { avenues } from './trees/avenues.js'
import { coreRange, sightline, transition } from './trees/profiles.js'

// Wind passes across the block and then through the crown. Use the same
// displacement field for bark and foliage so the ends stay on the limbs.
export const bend = `
  float crown = max(0.,wp.y+18.) * .067;
  float phase = dot(wp.xz,vec2(-.31,-.105));
  float gust = sin(time*1.46 + phase + sin(time*.87 + phase*.45));
  float eddy = sin(time*3.39 + phase*2.8 - wp.z*.61 + wp.y*.37);
  float push = (.32 + wind) * crown*crown;
  wp += vec3(.98, -.16, .38) * ((.073*gust + .027*eddy)*push);
`

export const flutter = bend + `
  float tip = fract(vUv.y * 6. + .001);
  float tipMotion = tip * push;
  float turn = sin(time * 6.6 + wp.x * 3.1 + wp.z * 4.2 + wp.y * 1.7);
  wp += tipMotion * (vec3(.009,.023,.015) * turn + vec3(-.004,.014,-.008) * eddy);
  norm = normalize(norm + vec3(.08,.16,0.) * (tipMotion * turn) + vec3(eddy,gust,turn*.45)*(.12*min(1.,push)));
  pigment *= mix(vec3(.70,.54,.81),vec3(1.05,1.09,1.),tip);
`

// Keep the overbright pigments in a scaled byte range. Bark repeats in
// UV space, while every leaf uses a bounded part of the same print.
function pack(mesh,foliage) {
  const g = mesh.geometry, {color,uv} = g.attributes
  const scale = foliage ? 255/1.6 : 255
  const ink = new Uint8ClampedArray(color.array.length)
  for (let i=0;i<ink.length;i++) ink[i]=color.array[i]*scale
  g.setAttribute('color',new BufferAttribute(new Uint8Array(ink.buffer),3,true))
  if (foliage) {
    const coords = new Uint16Array(uv.array.length)
    for (let i=0;i<coords.length;i++) coords[i]=Math.round(uv.array[i]*65535)
    g.setAttribute('uv',new BufferAttribute(coords,2,true))
  }
}

export const hues = [
  [1.36,1.16,.47], // honey
  [1.37,.78,.42],  // persimmon
  [1.28,.44,.49],  // red maple
  [.75,.43,.82],   // damson
  [.93,1.09,.48],  // olive
  [.51,.97,.76],   // jade
  [1.34,.32,.53],  // scarlet
  [1.28,1.34,.57], // saffron
  [.67,1.16,.81],  // celadon
  [.88,.32,.59],   // mulberry
]
const companions = [1,0,1,2,0,4]

// A run of related colours along each avenue. Among the cool harbourside
// houses there are still trees which haven't turned all the way to gold.
function district(x,z) {
  if (x < -190) return [0,4,5,1,0]
  if (x > 214) return z < 256 ? [0,2,1,2,4] : [0,1,1,2,3]
  if (z > 256) return x < -100 ? [4,2,1,1,3] : [5,4,0,2,0]
  return [0,1,0,2,3,4,1]
}

// Height, outward spread as fraction of height, leaf cover, colour family.
// Tall limbs rise across the street, leaving the roof edges open.
const portraits = {
  '-39/17': [19.7,.285,3.56,1],
  '18/42':  [20.1,.28,3.65,0],
  '-7/28':  [15.4,.25,3.14,1],
  '29/28':  [11.3,.25,1.1,3],
  '43/15':  [15.4,.27,3.25,0],
  '-19/-21':[13.5,.23,2.56,2],
  '-19/16': [16.3,.29,3.21,0],
  '63/-21': [15.4,.23,2.3,3],
  '-7/42':  [13.2,.25,2.26,2],
  '-121/141':[19.3,.32,3.95,0],
  '-101/165':[9.32,.21,.63,3],
  '-7/190': [16.7,.34,3.31,2],
  '193/42': [17.3,.29,3.61,1],
  '158/28': [18.9,.28,3.85,0],
  '43/-63.5':[12.2,.24,2.51,2],
  '43/-85.5':[16.8,.29,3.86,0],
  '63/-82.5':[20.7,.28,4.23,1],
  '63/-64.5':[14.1,.25,2.88,4],
  '29/-113':[13.4,.26,2.33,1],
  '6/-113': [14.8,.3,3.39,2],
  '24/-129':[11.2,.23,1.37,3],
  '-248/-129':[11.6,.286,3.56,2],
  '-232/-129':[15.1,.284,3.91,1],
  '-217/-129':[12.4,.298,3.22,0],
  '-166/-129':[14.9,.25,3.08,4],
  '154/-129':[13.1,.26,2.76,3],
  '318/-129':[16.8,.28,3.65,1],
  '252/-129':[17.2,.27,3.51,0],
  '269/-129':[12.7,.26,3.22,1],
  '-183/300':[22.6,.31,4.34,4],
  '145/448':[21.8,.3,4.17,0],
  '309/-87.5':[20.4,.3,3.88,1],
}

// Work in kerb space, +X along the block, +Z out over the street.
export function grow(bark,leaves,x,z,detail,study,crossing) {
  const tips = [], limbs = [], laterals = [], singles = []
  const seed = 929143 + Math.round(x*7301+z*25919)
  const random = rng(seed), flecks = rng(seed+31), curl = rng(seed+47)
  const pick = (lo,hi) => lo+(hi-lo)*random()
  const palette = district(x,z)
  const outer = detail < 0
  const [height,spread,cover,hue] = study?.profile ?? portraits[x+'/'+z] ??
    [pick(11.8,20.5),pick(.23,.36),pick(2.48,4.48),palette[Math.floor(pick(0,palette.length))]]
  const open = study?.park, shape = study?.shape
  const fan = shape==='ginkgo', arch = shape==='elm', broad = shape==='maple'
  const wall = shape ? 1.81 : 1.28
  const colors = study ? [[1,1,1],[1.04,.79,.86]] : hues
  const radius = height*pick(.012,.016)*(shape ? .91 : 1), width = Math.min(6.3,spread*height)
  const sweep = pick(-.65,.65)+(shape==='oak' ? 1.63 : 0)
  const lean = height*(open ? pick(-.03,.03) : pick(.03,.084))
  const fork = Math.max(3.35,height*pick(.21,.33))
  const forks = detail===2 ? 10 : 7+detail
  const sides = Math.max(3,3+detail)
  const roll = pick(0,6.28)

  // Facades and fire escapes leave the crowns noticeably one-sided.
  function at(u,v,w) {
    return new Vector3(u,v,!open && w<0 ? Math.tanh(w)*(shape ? 1.55 : 1.08) : w)
  }

  function dryLeaf(p,axis,transverse,tint,ao) {
    const q = p.clone().add(axis)
    const edge = transverse.multiplyScalar(axis.length()*.41)
    const a = p.clone().sub(edge), b = p.clone().add(edge)
    const c = q.clone().add(edge), d = q.clone().sub(edge)
    const uv = fan ? fanUV(Math.floor(flecks()*4)) : sprayUV(5,flecks()<.5,Math.floor(flecks()*5))
    singles.push([a,b,c,d,{kind:'leaf',color:colors[tint],ao},uv])
  }

  function spray(p,q,tilt,fullness,tint,terminal) {
    const stem = q.clone().sub(p)
    const axis = stem.clone().normalize()
    const side = new Vector3(-stem.z,0,stem.x).normalize()
    side.applyAxisAngle(axis,tilt).multiplyScalar(stem.length()*pick(.42,.61))
    const flare = pick(.85,1.19)
    // The two wings of a spray turn away from each other, then curl
    // around the shoot. Leave room for a sliver of sky between clusters.
    const folded = side.clone().applyAxisAngle(axis,tilt<0 ? .91 : -.91)
    const a = p.clone().sub(side), b = p.clone().add(folded)
    const twist = (curl()<.5 ? -1 : 1)*(.36+.45*curl())
    const c = q.clone().addScaledVector(folded.clone().applyAxisAngle(axis,twist),flare)
    const d = q.clone().addScaledVector(side.clone().applyAxisAngle(axis,twist),-flare)
    // Against the wall the shoot flattens. Untwist before clipping so
    // neither side of the folded surface can turn inside out.
    if (!open && Math.min(a.z,b.z,c.z,d.z)<-wall) {
      c.copy(q).addScaledVector(folded,flare)
      d.copy(q).addScaledVector(side,-flare)
      for (const v of [a,b,c,d]) v.z=Math.max(v.z,-wall)
    }
    const row = Math.max(0,Math.min(4,Math.floor(fullness+pick(-.85,1.59))))
    const color = colors[tint].map(channel => channel*(.81+.29*p.y/height))
    if (shape) {
      const tip = q.y/height
      color[0] *= .79+.38*tip
      color[1] *= .57+.65*tip+(broad && tint ? .57 : 0)
      color[2] *= 1.22-.36*tip
    }
    const uv = sprayUV(row,random()<.5,Math.floor(pick(0,5)))
    const m = (uv[0][0]+uv[1][0])*.5
    const lo = [m,uv[0][1]], hi = [m,uv[2][1]]
    const style = {color,kind:'leaf',glow:.085}
    leaves.quad(a,p,q,d,style,[uv[0],lo,hi,uv[3]])
    leaves.quad(p,b,c,q,style,[lo,uv[1],uv[2],hi])

    // The island's wider crowns put another little spray across the
    // crease at the end of each main limb. It shows best from above.
    if (terminal && shape) {
      const from = p.clone().lerp(q,.22)
      const tip = p.clone().lerp(q,.93).addScaledVector(side,side.z<0 ? -.52 : .52)
      const edge = side.clone().applyAxisAngle(axis,tilt<0 ? -1.36 : 1.36).multiplyScalar(.73)
      const patch = [from.clone().sub(edge),from.clone().add(edge),tip.clone().add(edge),tip.clone().sub(edge)]
      for (const v of patch) v.z=Math.max(v.z,-wall)
      const accent = sprayUV(Math.max(2,row),flecks()<.5,Math.floor(flecks()*5))
      singles.push([...patch,style,accent])
    }

    // A few whole leaves turn edge-on separately from the painted ones.
    if (row>1 && p.y>height*.49) tips.push(p)
    if (!study && row>1 && flecks()<(outer ? .22 : .48)) {
      const h = flecks()*6.28, len = .12+.13*flecks()
      const v = new Vector3(Math.cos(h),flecks()-.36,Math.sin(h)).multiplyScalar(len)
      dryLeaf(p,v,new Vector3(-v.z,v.length()*(flecks()-.5),v.x).normalize(),tint,.93)
    }
  }

  function twig(origin,angle,length,fullness,tint,opening,terminal=false) {
    if (fan) opening = opening*.65+.51
    if (broad) opening *= .82
    const climb = Math.sin(opening)*length
    const reach = Math.cos(opening)*length
    const tip = at(origin.x+Math.cos(angle)*reach,origin.y+climb,origin.z+Math.sin(angle)*reach)
    if (study && !open && tip.z<-.42) {
      // Return towards the light, avoiding a curtain of flattened
      // foliage in the narrow strip beside the wall.
      tip.x += Math.sign(tip.x)*(.36+.53*curl())
      tip.z = -.46+curl()*1.28
    }
    spray(origin,tip,pick(-1.48,1.48),fullness,tint,terminal)
  }

  // The leader goes slightly past the last fork. Each subsequent fork
  // takes less wood out of it and grows through a different azimuth.
  const stock = [
    at(0,-.08,0), at(0,.48,0),
    at(pick(-.12,.14),fork*.64,pick(-.08,.16))
  ]
  const radii = [Math.min(.348,radius*1.51),radius*1.04,radius]
  for (let i=0;i<=forks;i++) {
    const t = i/forks, k = .45+i
    const y = fork + (height*.843-fork)*t
    stock.push(at(
      sweep*(t+.15)+Math.sin(k*1.31+roll)*(.13+.22*t)+pick(-.08,.09),
      y,lean*(t+.16)+Math.sin(k*.9)*(.18+.12*t)+pick(-.11,.11)
    ))
    radii.push(radius*(.93-.85*t)*pick(.93,1.06))
  }
  const tag = rng(seed+10)
  const plate = branch(bark,stock,radii,5+detail,roll,.92,study ? null : limbs,!!study,study || tag()<.14)
  if (study) study.branches.push([stock,radii])

  for (let i=0;i<=forks;i++) {
    const t = i/forks, base = stock[i+3]
    const angle = roll+2.4*i+pick(-.39,.41)
    const reach = width*pick(.75,1.23)*(1-.7*t*t)
    // Tall ginkgo spurs, the high vase and drooping ends of an elm, and
    // a broad low ceiling of maples over the theatre streets.
    const level = pick(.52,.73)+.23*t+(fan ? .084 : broad ? -.068 : 0)
    const y = Math.max(base.y+.71,Math.min(height*.86,height*level))
    const size = Math.max(.019,radii[i+3]*pick(.48,.68))
    const count = i===forks ? 0 : 4+detail
    const fullness = cover+pick(-.98,.78)
    const tint = random()<.79 ? hue : companions[hue]
    const path = [base], sizes = [size]
    const elbow = pick(-.35,.4), arch = pick(-.13,.38)
    for (let j=1;j<=count;j++) {
      const f = j/count, u = f+arch*Math.sin(f*3.14)*.43
      const run = reach*u, a = angle+elbow*f+pick(-.1,.1)
      const lift = (y-base.y)*(f+(arch ? .37 : -.12)*Math.sin(f*3.14))+pick(-.13,.13)
      path.push(at(base.x+Math.cos(a)*run,base.y+lift,base.z+Math.sin(a)*run))
      sizes.push(size*(1-f)+.013*f)
    }
    if (count) {
      branch(bark,path,sizes,sides,angle,.88,study ? null : limbs)
      if (study) study.branches.push([path,sizes])
    }
    const extension = height*pick(.151,.222)*(open || broad || arch ? 1.32 : outer ? 1.14 : 1)
    twig(path[count],angle,extension,fullness,tint,pick(.81,1.43),count>0)
    twig(path[count],angle+pick(1,2),extension*.73,fullness,tint,pick(.52,1.54))

    // The outer avenues use the silhouettes of long painted shoots for
    // the side branches, with solid wood up to the last major fork.
    if (outer && count) {
      for (let j=1;j<=3;j++) {
        const bearing = angle+(j%2===0?1:-1)*pick(.58,1.98)
        const run = extension*pick(.71,1.11)
        twig(path[j],bearing,run,fullness+pick(-.36,.65),tint,pick(.51,1.39))
      }
      continue
    }

    // Laterals break away at staggered points along a limb. Two angled
    // shoots leave each tip, with a third lower down on the inner trees.
    const n = i===forks ? 0 : 2+detail
    for (let j=1;j<=n;j++) {
      const index = j+1, p = path[index]
      const bearing = angle+(j%2===0 ? 1 : -1)*pick(.51,1.94)
      const run = width*pick(.21,.48)
      const rise = pick(.69,1.71)*Math.min(1.12,(height*.96-p.y)*.48)
      const steps = 2+detail, forked = [p], thickness = []
      const start = sizes[index]*.52+.01
      for (let k=1;k<=steps;k++) {
        const f = k/steps
        const a = bearing+pick(-.22,.22)
        forked.push(at(
          p.x+Math.cos(a)*run*f, p.y+rise*f*f*.4+rise*f*.6+pick(-.085,.085),
          p.z+Math.sin(a)*run*f
        ))
        thickness.push(start*(1-f)+.011*f)
      }
      laterals.push([forked,[start,...thickness],3,bearing,.91])
      const len = pick(1.43,2.39)*Math.min(1.26,height/14)*(detail===0?1.14:1)
      const between = fullness+pick(-.77,.71)
      twig(forked[steps],bearing,len,between,tint,pick(.71,1.45))
      twig(forked[steps-1],bearing+pick(-2.8,-.7),len*.89,between,tint,pick(.44,1.45))
      if (detail) twig(forked[1],bearing+pick(.6,2.72),len*.79,between,tint,pick(.24,1.46))
    }
  }

  // The park beds have their own fallen leaves. Use those strokes to
  // break up the outline of the higher branches on open ground.
  const tail = random()<.5 ? -1 : 1
  const count = shape ? 14-singles.length : outer ? 14 : 26
  for (let i=0;i<count;i++) {
    if (open) {
      const p = tips[Math.floor(random()*tips.length)]
      const a = pick(0,6.28)
      const stem = new Vector3(Math.cos(a),pick(-.62,.73),Math.sin(a)).multiplyScalar(pick(.15,.31))
      dryLeaf(p,stem,new Vector3(-Math.sin(a),pick(-.45,.43),Math.cos(a)),hue,.92)
      continue
    }
    // A windrow against the kerb and some isolated strays on the paving.
    const u = pick(-1.2,.8) + tail*random()**3*1.62
    const w = i<(shape ? 4 : outer ? 8 : 15) ? pick(.47,.79) : pick(-1.64,.52)
    const a = pick(0,6.28)
    const stem = new Vector3(Math.cos(a),pick(-.01,.054),Math.sin(a)).multiplyScalar(pick(.116,.231))
    dryLeaf(new Vector3(u,pick(.009,.015),w),stem,new Vector3(-Math.sin(a),pick(-.058,.06),Math.cos(a)),hue,pick(.49,.79))
  }
  // Group the smallest details at the end of each tree for range culling.
  const core = [bark.indexCount,leaves.indexCount]
  for (const stem of laterals) branch(bark,...stem)
  for (const leaf of singles) leaves.quad(...leaf)
  if (plate) leaves.quad(...plate,{kind:'iron',glow:.03},numberUV(Math.floor(tag()*9),crossing))
  return {radius,fork,tips,random,color:colors[hue],cover,core,limbs}
}

export function trees(ctx) {
  const crossing = ctx.crossing===true
  const map = sprays(crossing), grain = barkPrint()
  const bark = new Batch(), leaves = new Batch(), loose = [], ends = []
  const further = []
  for (const pit of treePits(ctx.borough===true)) {
    const [x,z,dx,dz] = pit
    if (x<-350 || x>374 || z>550) {
      further.push(pit)
      continue
    }
    const distance = Math.hypot(Math.max(0,Math.abs(x-12)-28),Math.max(0,Math.abs(z+2)-27))
    const angle = Math.atan2(dx,dz)
    bark.push(x,walkY,z,angle)
    leaves.push(x,walkY,z,angle)
    const outer = x<-190 || x>214 || z>256
    const source = grow(bark,leaves,x,z,distance<25 ? 2 : distance<55 ? 1 : outer ? -1 : 0,null,crossing)
    const {radius,fork} = source
    ctx.disc(x,walkY+fork/2,z,radius*1.22,fork)
    ctx.contact(x,walkY,z,.66,.61,.59)
    scatter(loose,source,x,z,dx,dz)
    leaves.pop()
    bark.pop()
    ends.push({pit,color:source.color,cover:source.cover,limbs:source.limbs,
      core:source.core,end:[bark.indexCount,leaves.indexCount]})
  }
  const finish = transition(coreRange)
  const wood = bark.build(ctx,{name:'Plane trees • bark',bend,map:grain,alphaTest:0,finish})
  const crown = finishCrown(ctx,leaves,loose,{
    name:'Plane trees • last leaves',map,bend:'pigment *= 1.6;'+flutter,alphaTest:.29,finish
  })
  const partCanopy = sightline(ctx)
  partCanopy(wood,crown)
  pack(wood,false)
  pack(crown,true)
  const boxes = cullTrees(ctx,[wood,crown],ends)
  avenues(ctx,further,{grow,map,grain,hues,bend,flutter,partCanopy},ends,boxes)
}
