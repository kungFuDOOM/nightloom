import {rng} from '../../batch.js'
import {flat,grade,ink,near,pick,sides,slate} from './materials.js'

const iron={kind:'iron',color:0x635465}
const curb={kind:'zinc',color:0x947f74}
const yellow={kind:'paint',color:0xd69b5d}

// Against the masonry a discontinuous strip of patched concrete meets
// the straight metal edge of the cellar slab. Keep the crossing clear.
function drip(b,w,base,random) {
  const a=-w/2, c=w/2
  const stone={kind:'stone',color:base,ao:.63}
  const z=.15+random()*.145
  const y=.009
  b.quad([a,y,.139],[c,y,z-.05],[c,y,.012],[a,y,.012],stone)
  const l=a+random()*w*.6
  b.tri([l,y,.116],[l+.093,y,z+.071],[a+w*.94,y,z-.041],stone)
  b.tri([a+.017,.012,.167],[a+w*.121,.012,z*.97],[a+w*.412,.012,.19],iron)
}

// A few leaves have collected at the lowest point of the run. Lift the
// tips off the ground and lay a different colour on the crumpled side.
function gust(b,x,z,r) {
  const count=4+Math.floor(10*r())
  for (let i=0;i<count;i++) {
    const u=x+(r()-.5)*1.83, v=z+.68*r()**2
    const c=pick(r,[0x955643,0xc88348,0x986344,0xa4543e,0xe09b52])
    const p=[u,.038+r()*.031,v], q=[u-.107,.011,v+.026]
    b.tri(q,p,[u-.046,.026,v-.049],c)
    b.tri(q,[u-.017,.016,v+.054],p,{color:c,ao:.74})
  }
}

function cover(b,x,z,random) {
  const r=.327+random()*.11
  const at=(i,radius,y)=>[x+Math.sin(i*Math.PI/6)*radius,y,z+Math.cos(i*Math.PI/6)*radius]
  for (let i=0;i<12;i++) {
    b.tri([x,.016,z],at(i,r,.016),at(i+1,r,.016),iron)
    b.quad(at(i,r,.016),at(i,r+.042,.016),at(i+1,r+.042,.016),at(i+1,r,.016),i<6?curb:ink)
  }
  for (let i=-3;i<=3;i++) {
    const w=Math.sqrt(r*r-(i*.086)**2)
    flat(b,x,.022,z+i*.086,w*1.741,.031,ink)
  }
  flat(b,x,.024,z,.086,1.8*r,slate)
  for (const s of sides) flat(b,x+s*r*.624,.024,z,.062,.054,curb)
}

function loading(b,w,r) {
  const right=w*.5
  // Paired truck guides run into the back door sill. Paint along the tyre
  // path has worn away except for islands of ochre in the old slab.
  for (const s of sides) {
    const x=right*s
    flat(b,x,.014,1.236,.071,1.918,yellow)
    flat(b,x-s*.29,.014,2.236,.65,.08,yellow)
    for (let i=0;i<4;i++) {
      const z=.611+.355*i
      b.quad([x-s*.064,.014,z],[x-s*.153,.014,z],[x-s*.362,.014,z+.219],[x-s*.267,.014,z+.219],yellow)
    }
    for (let i=0;i<3;i++) {
      const shift=x-s*(.46+r()*.473), d=.17+r()*.339, end=2.329+r()*.524
      b.tri([shift,.013,d],[shift+.051,.013,d+.15],[shift+.116,.013,end],0x675565)
    }
  }
  flat(b,0,.012,.271,w-.132,.19,iron)
  for (let i=0;i<13;i++) flat(b,(i-6)*(w-.314)/13,.021,.273,.077,.142,ink)
}

function run(b,pass,item) {
  const {x,z,yaw,w,seed,base,freight}=item
  const random=rng(seed)
  b.push(x,grade,z,yaw)
  if (pass===near) {
    if (freight) loading(b,w,random)
    else {
      if (item.cover) cover(b,0,1.937,random)
      if (item.leaves) gust(b,.411,.224,random)
    }
  } else if (!freight) drip(b,w,base,random)
  b.pop()
}

export function paving(p,walls,lots,used) {
  const runs=[], random=rng(p.seed^0x927c5)
  let leafGroups=0, grates=0, bays=0
  function line(f,t,w,freight) {
    const seed=Math.floor(random()*0x40000000)
    const x=f.x+t*f.nz, z=f.z-t*f.nx
    const open=used.every(s=>Math.hypot(s.x-x,s.z-z)>s.radius+2.67)
    const cover=open && !freight && w>6 && grates<2 && random()<.253
    const leaves=open && !freight && leafGroups<4 && random()<.549
    if (leaves) leafGroups++
    if (cover) grates++
    runs.push({x,z,yaw:f.yaw,w,seed,base:p.paving,freight,cover,leaves})
  }
  for (const {f,l,r} of lots) {
    if (r-l<4.85 || runs.length>=17) continue
    line(f,(l+r)*.5,r-l-.11,false)
  }
  // Only paint aprons on service doors, well back from the cross-streets.
  for (const f of walls) {
    if (!f.doors || f.m.type!=='mill' && f.m.type!=='blank') continue
    for (const [l,r] of f.doors) {
      const t=(r+l)*.5,x=f.x+t*f.nz,z=f.z-t*f.nx
      if (r-l<3.8 || x<7 || z<7 || x>p.width-7 || z>p.depth-7 || bays>=2) continue
      line(f,t,r-l-.147,true)
      bays++
    }
  }
  if (!runs.length) return
  for (const pass of [62,near]) p.draw(pass,b=>{
    for (const item of runs) run(b,pass,item)
  })
}
