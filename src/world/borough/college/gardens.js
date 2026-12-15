import { rng } from '../../batch.js'
import { bronze, copper, gilt, iron, mix, pad, ribbon, shade, sill, stone } from './masonry.js'

const bark={kind:'wood',color:0x674044}
const slat={kind:'wood',color:0xa25d3d}
const cast={kind:'iron',color:0x29504e}
const loam={kind:'sand',color:0x493943}
const paper={kind:'paper',color:0xe3d9b0}
const crimson=[0x772735,0xbf4231,0xe05a39,0xf8903d]
const saffron=[0x916036,0xd18128,0xf5a72d,0xffd164]
const myrtle=[0x244443,0x3f6043,0x6c8142,0x9b9d4f]
const plum=[0x4e3643,0x773d49,0xb24c58,0xea774f]
const prop={tag:'prop',grip:false}
const ground=-19.06

export function leafCluster(b,x,y,z,r,h,scale,colors,seed,near) {
  const random=rng(seed)
  const phi=random()*Math.PI
  if (!near) {
    const core=mix(colors[0],colors[1],.66+random()*.28)
    b.sphere(x,y,z,r*.83,h*.88,r*scale*.83,{color:core,kind:'leaf'},7,3)
  } else {
    // Clusters of folded leaves grow out toward the light, their central
    // veins tilted at different angles. The shaded underside stays green.
    const count=Math.min(83,Math.ceil(26+r*38))
    for (let i=0;i<count;i++) {
      const a=i*2.4+phi,level=(i+random())*1.79/count-.79
      const u=Math.cos(a),v=Math.sin(a)
      const d=r*(.73+random()*.15)*Math.sqrt(1-level*level)
      const px=x+u*d,py=y+level*h*.91,pz=z+v*d*scale
      const size=Math.min(.29,r*(.087+random()*.16))
      const tip=size*(.48+level*.76+random()*.62)
      const curl=size*(random()-.5)
      const color=colors[level>.29||v<-.79?random()<.32?3:2:random()<.71?1:0]
      const base=[px-size*u*.44,py-size*.41,pz-size*v*.44]
      const end=[px+size*u*1.33,py+tip,pz+size*v*1.33]
      const left=[px+size*(u*.41-v*.73),py+curl,pz+size*(v*.41+u*.73)]
      const right=[px+size*(u*.48+v*.74),py-curl,pz+size*(v*.48-u*.74)]
      b.tri(left,base,end,{kind:'leaf',color})
      b.tri(right,end,base,{kind:'leaf',color:mix(color,colors[0],.34)})
    }
  }
}

// A small specimen tree or a clipped hedge in a cast-stone trough. The
// dense planting marks the edge of a sitting place, leaving the path open.
export function bed(p,x,z,length,across=false,tree=0,scheme=0,y=ground) {
  const yaw=across?Math.PI*.5:0, width=tree?1.95:1.34
  const seed=(p.seed+Math.round(x*5367+z*33144))|0
  const leaf=[crimson,saffron,myrtle,plum][scheme%4]
  const count=Math.ceil(length/.87)
  p.solid(x,y+.31,z,length,.62,width,{...prop,yaw})
  p.contact(x,y,z,length*.79,width*.92,.54,yaw)
  if (tree) p.solid(x,y+tree*.31,z,.47,tree*.62,.47,{...prop,r:.235,roof:false})
  const hedge=(b,near)=>{
    const random=rng(seed)
    for (let i=0;i<count;i++) {
      const u=length*((i+.5)/count-.5)
      const v=(random()-.5)*width*.43
      const h=random()*.37+.47
      leafCluster(b,u,.57+h*.48,v,.44+random()*.26,h,.86,
        i%4===0&&!tree?leaf:myrtle,seed+i*81,near)
    }
    if (tree) {
      const q=tree/6.1
      for (let i=0;i<10;i++) {
        const angle=2.37*i, dist=i===9?.35:q*(1.02+random()*.65)
        const u=Math.cos(angle)*dist, v=Math.sin(angle)*dist
        const a=tree*(i===9?.99:.53+i*.043)+random()*.37
        if (!near) b.rod([0,tree*(.28+.037*i),0],[u*.95,a,v*.92],q*.105,bark,5,.046,false)
        leafCluster(b,u,a,v,q*(1.12+random()*.72),q*(.84+random()*.61),1,leaf,seed+i*412,near)
        if (near) {
          const c=leaf[(i+1)%4]
          leafCluster(b,u*1.31,a-.56*q,v*1.28,.61*q,.47*q,1,[c,c,leaf[2],leaf[1]],seed+i*671,true)
        }
      }
    }
  }
  p.draw(118,b=>{
    b.push(x,y,z,yaw)
    b.box(0,.27,0,length,.53,width,stone)
    b.box(0,.57,0,length+.12,.15,width+.13,sill)
    pad(b,0,.663,0,length-.22,width-.22,loam)
    if (tree) b.rod([0,.53,0],[0,tree*.68,0],.21,bark,7,.102,false)
    hedge(b,false)
    b.pop()
  })
  p.draw(58,b=>{
    b.push(x,y,z,yaw)
    b.box(0,.117,0,length+.06,.18,width+.08,shade)
    b.box(0,.487,0,length+.036,.07,width+.053,bronze)
    const random=rng(seed^263464)
    for (let i=0;i<count;i++) {
      const u=length*((i+.5)/count-.5)
      for (const sign of [-1,1]) b.box(u,.356,width*.5*sign,.16,.16,.028,copper)
      // The late asters still in flower on the bank nearest the sun.
      for (let j=0;j<5;j++) {
        const a=u+(random()-.5)*.66,c=(random()-.5)*width
        const tip=random()*.42+1.12
        const flower={color:random()<.6?0xe58c4b:0xdd545b,kind:'leaf'}
        const joint=[a+.102,tip-.056,c-.042]
        b.tri([a,.76,c],[a+.036,.86,c-.02],joint,cast)
        b.tri(joint,[a,tip-.012,c],[a+.096,tip+.045,c+.071],flower)
        b.tri(joint,[a+.096,tip+.045,c+.071],[a+.209,tip+.032,c-.069],flower)
        b.tri(joint,[a+.209,tip+.032,c-.069],[a+.096,tip+.047,c-.144],{color:0xf2ac56,kind:'leaf'})
      }
    }
    hedge(b,true)
    for (let i=0;i<(tree?61:18);i++) {
      const u=(random()-.5)*(length+2.77),v=(random()-.5)*(width+3.04)
      const c=leaf[Math.floor(random()*4)], d=random()*.077+.053
      const h=.023+random()*.009,a=random()*Math.PI*2
      const dx=d*Math.cos(a),dz=d*Math.sin(a)
      const stem=[u-dx,h,v-dz],tip=[u+dx,h+.029,v+dz]
      b.tri(stem,[u+dz*.65,h+.006,v-dx*.65],tip,{color:c,kind:'leaf'})
      b.tri(tip,[u-dz*.58,h+.015,v+dx*.58],stem,{color:mix(c,0xf8ce6f,.32),kind:'leaf'})
    }
    b.pop()
  })
}

export function bench(p,x,z,turn=0,book=false,y=ground,lamp=false) {
  p.solid(x,y+.36,z,2.42,.72,.66,{...prop,yaw:turn})
  p.contact(x,y,z,1.94,.86,.58,turn)
  if (lamp) p.light(x+.91*Math.cos(turn)-.18*Math.sin(turn),y+2.16,
    z-.91*Math.sin(turn)-.18*Math.cos(turn),7.8,0xffb95d,1.08)
  p.draw(91,b=>{
    b.push(x,y,z,turn)
    for (const sign of [-1,1]) {
      const q=sign*.91
      b.beam([q,.075,.25],[q,.43,.13],.083,.112,cast)
      b.beam([q,.062,-.23],[q,.99,-.36],.082,.123,cast)
      b.box(q,.406,0,.106,.13,.61,cast)
    }
    b.box(0,.461,0,2.42,.081,.62,slat)
    b.box(0,.819,-.27,2.42,.234,.07,slat)
    if (lamp) {
      b.rod([.91,.097,-.345],[.91,1.96,-.345],.079,cast,7,.054)
      b.rod([.91,1.81,-.345],[.91,1.96,-.345],.112,bronze,7,.19)
      b.rod([.91,1.96,-.345],[.91,2.49,-.345],.171,ribbon,7,.236)
      b.rod([.91,2.49,-.345],[.91,2.71,-.345],.33,cast,7,.062)
      b.sphere(.91,2.74,-.345,.078,.124,.078,gilt,6,3)
    }
    b.pop()
  })
  p.draw(47,b=>{
    b.push(x,y,z,turn)
    for (let i=-2;i<=2;i++) pad(b,0,.515,i*.103,2.435,.011,iron)
    for (const sign of [-1,1]) {
      const q=sign*.91
      b.box(q,.07,.015,.141,.14,.66,cast)
      b.box(q,.695,.015,.1,.062,.57,cast)
      b.rod([q,.69,.278],[q,.34,.233],.046,cast,6)
      for (const v of [-.188,.188]) b.rod([q,.492,v],[q,.525,v],.029,bronze,6)
    }
    for (const u of [-1,0,1]) b.box(0,.812+.131*u,-.26,2.45,.095,.091,u===1?slat:{color:0x925139,kind:'wood'})
    if (lamp) {
      for (const v of [-1,1]) for (const u of [-1,1]) b.beam(
        [.91+.115*u,1.94,-.345+.115*v],[.91+.163*u,2.51,-.345+.163*v],.021,.028,iron)
      for (const h of [.52,1.61]) b.rod([.91,h,-.345],[.91,h+.06,-.345],.09,bronze,7)
      b.rod([.91,2.46,-.345],[.91,2.51,-.345],.31,bronze,7,.32)
    }
    if (book) {
      b.push(.53,.5,0,-.29)
      b.box(0,.031,0,.364,.057,.24,{color:0x274356,kind:'cloth'})
      b.box(.006,.07,0,.35,.026,.23,paper)
      pad(b,0,.088,0,.016,.23,shade)
      for (let i=0;i<7;i++) for (const q of [-.091,.091]) {
        pad(b,q,.093,-.081+i*.027,i===6?.075:.126,.006,iron)
      }
      b.rod([-.47,.018,.05],[-.47,.17,.05],.041,paper,8,.06)
      b.rod([-.47,.165,.05],[-.47,.19,.05],.065,iron,8)
      b.pop()
    }
    b.pop()
  })
}

// A circular compass rose laid into the floor of the covered walk.
export function rose(p,x,z,r,groundY=ground) {
  p.draw(110,b=>{
    b.push(x,groundY+.039,z)
    const point=(t,r,h=0)=>[Math.sin(t)*r,h,Math.cos(t)*r]
    for (let i=0;i<32;i++) {
      const t=i*Math.PI/16,q=t+Math.PI/16
      b.quad(point(t,r*.91),point(t,r),point(q,r),point(q,r*.91),i%2?stone:shade)
      b.quad(point(t,r*.88),point(t,r*.91),point(q,r*.91),point(q,r*.88),bronze)
      b.tri([0,0,0],point(t,r*.88),point(q,r*.88),i%2?iron:cast)
    }
    for (let i=0;i<16;i++) {
      const t=i*Math.PI/8
      const v=r*(i%4===0?.85:i%2?.43:.69)
      const l=point(t-Math.PI/12,r*.19,.045),c=point(t+Math.PI/12,r*.19,.045)
      const a=point(t,v,.044)
      b.tri([0,.047,0],l,a,gilt)
      b.tri([0,.047,0],a,c,bronze)
    }
    b.pop()
  })
  p.draw(54,b=>{
    b.push(x,groundY+.059,z)
    for (let i=0;i<64;i++) {
      b.push(0,0,0,i*Math.PI/32)
      pad(b,0,0,r*.811,.036,r*(i%4?.081:.14),gilt)
      if (!(i%2)) pad(b,0,.002,r*.63,.05,.061,sill)
      b.pop()
    }
    b.pop()
  })
}
