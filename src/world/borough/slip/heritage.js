import {bays} from '../fronts.js'
import {rng} from '../../batch.js'
import {brass,cream,iron,lamp,ochre,panel,patina,strip,teal,zinc} from './iron.js'
import {facing} from './town.js'

const cobalt={color:0x395769,kind:'iron'}
const rose={color:0xc45536,kind:'cloth'}

// Foliage is made of paired, folded leaves. Darker strokes fill the
// underside, the small last flowers catch the sun above the mass.
export function sprigs(b,x,y,z,width,height,count,seed){
  const random=rng(seed)
  const green=[0x627046,0x955f38,0x566138,0x51664e,0x9b8335,0x536339]
  const old=[0xa8a342,0xf2ad39,0x748847,0xaa3e34,0xb98732,0xa94029]
  for(let i=0;i<count;i++){
    const u=x+width*(random()-.5), v=z+(random()-.5)*height*.47, t=y+(.27+.62*random())*height
    const top=[u+height*(random()-.5)*.27,t,v], hue=Math.floor(6*random())
    for(let k=0;k<4;k++){
      const angle=Math.PI*.5*k+random()
      const r=(.12+random()*.27)*height
      const offset=r*(.25+random()*.18)
      const side=Math.sin(angle), co=Math.cos(angle)
      const base=[u,t-(.16+.061*k)*height,v]
      const tip=[u+co*r,t+.058*height,v+side*r]
      const shade={kind:'leaf',color:green[hue]}, sunny={kind:'leaf',color:old[hue]}
      const a=[u+co*r*.53+side*offset,t,v+side*r*.53-co*offset]
      const c=[u+co*r*.54-side*offset,t+.04*height,v+side*r*.54+co*offset]
      b.tri(base,a,tip,shade)
      b.tri(base,tip,c,k<2?sunny:shade)
    }
    if(i%3===0){
      const w=height*.13, a=top[0]
      b.quad([a-w,t,v],[a+.1*w,t-.62*w,v],[a+w,t+w,v],[a-.27*w,t+1.24*w,v],i%2?0xef7f33:0xeab856)
    }
  }
}

// Copper beltcourses return around the clipped corners. Deeper plates
// over the pier lines carry the projecting masonry. Each fabricator had
// its own profile, one for the offices, another for the converted steam hall.
export function courses(p,m,levels,metal=teal,trim=cream){
  m.trim=m.mural=false
  const rows=(b,fn)=>{
    for(const f of m.faces){
      if(f.hidden||f.arcWidth||f.width<3)continue
      b.push(f.x,0,f.z,f.yaw)
      const g=bays(f)
      for(const index of levels){
        const y=g.y0+g.h*index
        if(y>m.top-1.7||y<g.y0+1)continue
        fn(f,g,y)
      }
      b.pop()
    }
  }
  p.draw(240,b=>rows(b,(f,g,y)=>{
    const e=f.width*.5+.21
    panel(b,-e,y-.5,e,y+.32,.525,metal)
    panel(b,-e,y+.095,e,y+.259,.61,trim)
  }))
  p.draw(125,b=>rows(b,(f,g,y)=>{
    b.box(0,y-.19,.36,f.width+.46,.63,.495,metal)
    b.box(0,y+.23,.39,f.width+.6,.22,.6,trim)
    b.box(0,y-.64,.233,f.width+.29,.16,.426,metal)
    for(let i=0;i<g.cols;i++){
      const u=g.x0+g.w*i
      const r=Math.min(.89,.36*g.w)
      b.tri([u-r,y-.03,.64],[u,y-.43,.64],[u+r,y-.03,.64],trim)
      if(i){
        const x=u-g.w*.5
        b.box(x,y-.63,.372,.43,.87,.63,metal)
        b.box(x,y-.438,.667,.24,.51,.14,trim)
      }
    }
    if(f.width<10){
      b.box(0,y-.34,.52,1.73,1.05,.534,metal)
      b.box(0,y-.08,.67,1.97,.13,.42,trim)
      for(const s of [-1,1]){
        strip(b,0,y-.78,.829,s*.55,y-.17,.126,brass)
        strip(b,s*.35,y-.78,.829,s*.75,y-.31,.116,brass)
      }
    }
  }))
  p.draw(70,b=>rows(b,(f,g,y)=>{
    for(let i=0;i<g.cols;i++){
      const u=g.x0+g.w*i
      const d=.237*g.w
      for(const side of [-1,1]) strip(b,u,y-.05,.692,u+side*d,y-.38,.045,brass)
      if(i){
        const x=u-g.w*.5
        panel(b,x-.065,y-.5,x+.065,y-.38,.784,brass)
      }
    }
  }))
}

// Deep shoulders at the parapet, leaving a through route over the roof.
export function steps(p,m,side,metal=teal){
  const f=facing(m,side), w=Math.min(14,f.width*.63), y=m.top
  const miter={kind:m.kind,color:m.color}
  const x=f.x-f.nx*.55,z=f.z-f.nz*.55
  const piers=[[-.5*w,.5*w,.84],[-.31*w,.31*w,1.63],[-.17*w,.17*w,2.45]]
  for(const [l,r,h] of piers) p.solid(x,y+h*.5,z,r-l,h,1.39,{yaw:f.yaw})
  m.keepClear ??= []
  m.keepClear.push([x,z,Math.abs(f.nx)>.5?2.6:w+1,Math.abs(f.nx)>.5?w+1:2.6])
  p.face(f,Infinity,b=>{
    let floor=y-.12
    for(const [l,r,h] of piers){
      b.box(0,(floor+y+h)*.5,-.55,r-l,y+h-floor,1.39,miter)
      floor=y+h
    }
  })
  p.face(f,240,b=>{
    for(const [l,r,h] of piers)b.box(0,y+h,-.53,r-l+.28,.19,1.58,metal)
  })
  p.face(f,125,b=>{
    for(let j=0;j<3;j++){
      const [l,r,h]=piers[j]
      const q=(r-l)*.5-.23
      for(const s of [-1,1]){
        b.box(q*s,y+h-.54,.11,.35,1.04,.42,metal)
        b.box(q*s,y+h-.6,.335,.141,.5,.096,brass)
      }
    }
    b.box(0,y+.82,.076,w*.155,2.61,.59,metal)
    for(let j=-2;j<=2;j++){
      const u=j*w*.026
      b.box(u,y+1.29,.39,.13,1.8-.46*Math.abs(j),.166,brass)
    }
  })
}

// Old engineering offices made into apartments. A few rooms on the
// returns still have canvas shades, window boxes and blue enamel screens.
export function loggias(p,m,side,levels,far=true){
  const f=facing(m,side), g=bays(f)
  const width=2*g.w+.32
  const x0=(far?g.x0+(g.cols-1.5)*g.w:g.x0+.5*g.w)+(far?-.22:.22)
  const floors=levels.map(i=>g.y0+i*g.h)
  const xs=f.x+x0*f.nz+.73*f.nx, zs=f.z-x0*f.nx+.73*f.nz
  for(const y of floors)p.solid(xs,y-.066,zs,width,.232,1.13,{yaw:f.yaw,tag:'balcony'})
  const e=width*.5
  p.face(f,Infinity,b=>{
    for(const y of floors){
      b.box(x0,y-.066,.692,width,.232,1.163,cobalt)
    }
  })
  p.face(f,240,b=>{
    for(const y of floors){
      panel(b,x0-e,y+.893,x0+e,y+1.018,1.24,iron)
      panel(b,x0-e,y+.07,x0+e,y+.28,1.24,teal)
    }
  })
  p.face(f,125,b=>{
    for(let i=0;i<floors.length;i++){
      b.push(x0,floors[i],0)
      b.box(0,-.08,1.241,width,.19,.11,brass)
      for(const s of [-1,1]){
        const u=s*(e-.13)
        b.box(u,.946,.657,.069,.087,1.13,cobalt)
        b.box(u,.48,1.207,.082,1.01,.096,cobalt)
        b.beam([u,-.96,.19],[u,-.21,1.13],.153,.151,cobalt)
        b.box(u,-.72,.203,.242,.75,.34,iron)
        b.box(u,1.032,1.205,.117,.143,.121,brass)
      }
      for(let j=-8;j<=8;j++){
        const u=j*(width-.22)/16
        panel(b,u-.031,.02,u+.031,.98,1.233,iron)
      }
      if(i%3!==1){
        const coat=i%3===0?rose:cobalt
        const u=i%2?e*.43:-e*.43
        b.quad([u-1.35,2.28,1.18],[u+1.35,2.28,1.18],[u+1.35,3.02,.16],[u-1.35,3.02,.16],coat)
        panel(b,u-1.35,2.087,u+1.35,2.28,1.18,coat)
        for(let j=0;j<9;j++){
          const t=u-1.35+j*.3
          b.tri([t,2.09,1.183],[t+.17,2.026,1.19],[t+.308,2.09,1.183],coat)
        }
        for(const side of [-1,1]) b.beam([u+side*1.29,1.64,.175],[u+side*1.29,2.28,1.18],.051,.056,iron)
        for(let k=0;k<2;k++){
          const v=u+(k?.74:-.82)
          b.quad([v,2.305,1.19],[v+.093,2.305,1.19],[v+.093,3.046,.17],[v,3.046,.17],cream)
        }
      }
      if(i%3!==2){
        const mat=i%2?patina:ochre
        b.box(.37,.65,1.038,1.784,.36,.454,mat)
        for(let j=0;j<9;j++){
          const u=j*.18-.32, y=.95+.17*Math.sin(2.31*j)
          b.tri([u-.16,.72,1.06],[u+.17,.71,1.09],[u-.11,y+.34,1.12],j%3?0x9d913c:0x547358)
          b.tri([u-.09,y,1.12],[u+.11,y+.07,1.09],[u,y+.23,1.14],j%2?0xdb704b:0xf1b94d)
        }
      }else{
        const linen={color:i%2?0xdf995d:0xb9c7b3,kind:'cloth'}
        for(let j=0;j<4;j++){
          const l=-1.18+j*.273, r=l+.273
          const y=j%2?.17:.115, v=j%2?1.291:1.284
          b.quad([l,y,v],[r,.285-y,2.575-v],[r+.03,1.027,1.28],[l+.03,1.027,1.28],linen)
          b.quad([l,y+.09,v+.008],[r,.375-y,2.583-v],[r,.429-y,2.583-v],[l,y+.141,v+.008],rose)
        }
        const s=i%2?1:-1
        b.box(s*1.77,.427,.93,.68,.72,.41,teal)
        for(let j=0;j<9;j++){
          const u=s*1.77+.28*Math.sin(5.87*j)
          const y=.92+.18*Math.sin(j*1.74)
          b.tri([s*1.77,.67,.93],[u-.16,y+.22,.76],[u+.16,y+.48,.99],j%2?0x537848:0x95ab54)
        }
      }
      b.pop()
    }
  })
  p.face(f,70,b=>{
    for(let i=0;i<floors.length;i++){
      b.push(x0,floors[i],0)
      for(const s of [-1,1]){
        const u=s*(e-.13)
        for(let k=0;k<3;k++) b.box(u,.53,.41+k*.28,.046,.96,.042,iron)
        b.box(u,-.75,.39,.14,.119,.095,zinc)
      }
      for(let j=-4;j<4;j++){
        const u=(j+.5)*(width-.22)/8
        strip(b,u-.19,.64,1.269,u,.34,.032,patina)
        strip(b,u,.34,1.269,u+.19,.64,.032,patina)
      }
      if(i%3===1){
        b.box(-1.61,.59,.86,1.24,.074,.72,teal)
        for(const s of [-1,1]) b.box(-1.61+.44*s,.31,.86,.071,.61,.091,iron)
        b.rod([-1.83,.63,.87],[-1.83,.82,.87],.095,cream,7)
        b.box(-1.32,.66,.79,.31,.061,.25,rose,-.22)
      }else if(i%3===2){
        b.box(-.62,.962,1.153,1.21,.062,.16,brass)
        for(const u of [-1.04,-.197]) b.box(u,1.037,1.227,.044,.16,.085,cream)
        sprigs(b,i%2?1.77:-1.77,.85,.899,.58,.71,16,i*433)
      }
      if(i%3!==2) sprigs(b,.37,.837,1.013,1.48,.54,19,i*357)
      if(i%3!==1){
        const u=i%2?e*.43:-e*.43
        b.box(u,2.257,1.21,2.74,.041,.057,cobalt)
        b.box(u,2.139,1.198,2.66,.02,.034,cream)
        b.box(u,3.039,.17,2.82,.13,.151,iron)
        for(const t of [-1,1]){
          b.box(u+t*1.29,1.61,.203,.121,.193,.17,brass)
          b.box(u+t*1.29,2.28,1.161,.147,.084,.09,zinc)
        }
      }
      b.box(0,-.19,.83,.72,.068,.112,i%3===0?lamp:cream)
      b.pop()
    }
  })
}
