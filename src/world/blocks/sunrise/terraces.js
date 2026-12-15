import { panel,tile,fin,ink,iron,chalk,verdigris,gold,brass,granite,lamp } from './stone.js'

const tar={color:0x453a50,kind:'tar'}
const tin={color:0x837a84,kind:'zinc'}
const cedar={color:0xa1654e,kind:'wood'}
const rightAngle=Math.PI/2

// From above, narrow strips of flashing describe the real walkable edge.
// The compass inlays use two flat facets of different metals for each ray.
function star(b,x,z,r) {
  const point=(i,k)=>[x+r*k*Math.sin(Math.PI*i/8),.117,z+r*k*Math.cos(Math.PI*i/8)]
  for(let i=0;i<16;i+=2) {
    const c=point(i,0), tip=point(i,i%4?.7:1)
    b.tri(c,point(i-1,.22),tip,i%4 ? granite : brass)
    b.tri(c,tip,point(i+1,.22),i%4 ? iron : gold)
  }
}

function scope(t,x,y,z,a) {
  const {b,ctx}=t
  ctx.box(x,y+.73,z,.33,1.46,.33)
  b.push(x,y,z,a)
  b.rod([0,.045,0],[0,.13,0],.39,ink,8,.31)
  b.rod([0,.12,0],[0,1.36,0],.145,verdigris,8,.078)
  b.rod([0,1.06,0],[0,1.22,0],.116,brass,8)
  b.box(0,1.41,.04,.43,.26,.39,iron)
  b.rod([0,1.19,0],[0,1.65,0],.219,verdigris,8,.2)
  for(const s of [-1,1]) {
    b.rod([s*.118,1.5,-.27],[s*.118,1.5,.29],.073,tin,8,.129)
    b.rod([s*.118,1.5,.27],[s*.118,1.5,.316],.108,ink,8)
    b.rod([s*.118,1.5,.316],[s*.118,1.5,.33],.072,{kind:'glass',color:0x4f8296},8)
    b.box(s*.289,1.4,0,.053,.3,.069,brass)
  }
  panel(b,0,.81,.124,.085,.16,ink)
  b.pop()
}

export function gallery(t,x,y,z,w,d,grand) {
  const {b,ctx}=t
  b.push(x,y,z)
  for(let j=0;j<4;j++) {
    const length=(j%2 ? d : w)/2-.33
    const depth=(j%2 ? w : d)/2-.29
    b.push(0,0,0,j*rightAngle)
    tile(b,0,.068,depth-.38,length*2-.31,.81,granite)
    tile(b,0,.089,depth-.71,length*2-.97,.084,brass)
    const span=length-1.74
    const count=grand ? 7 : 4
    for(const s of [-1,1]) {
      const cx=s*(length-span*.5)
      const along=j%2===0, side=j<2 ? 1 : -1
      ctx.box(x+side*(along ? cx : depth+.39),y+.68,z+side*(along ? depth+.39 : -cx),
        along ? span : .1,.69,along ? .1 : span)
      // Rails are outside the running surface. Gaps along each axis
      // give a clear approach from the ledges below.
      b.box(cx,.99,depth+.39,span,.071,.13,brass)
      b.box(cx,.52,depth+.39,span,.045,.065,iron)
      for(let k=0;k<=count;k++) {
        const u=s*(length-span*k/count)
        b.box(u,.68,depth+.39,k===count?.14:.062,.67,.087,iron)
      }
    }
    b.pop()
  }
  b.pop()
  for(const s of [-1,1]) for(const q of [-1,1]) {
    const u=x+s*(w/2-.41), v=z+q*(d/2-.41)
    b.push(u,y,v)
    const h=grand?1.78:1.12
    b.box(0,h*.5,0,.8,h,.8,grand ? verdigris : granite)
    b.box(0,.31,0,.96,.24,.96,grand ? chalk : brass)
    b.box(0,h-.11,0,.88,.16,.88,gold)
    b.rod([0,h-.06,0],[0,h+.55,0],.237,lamp,6,.19)
    b.rod([0,h+.51,0],[0,h+.83,0],.31,brass,6,.064)
    if(grand) b.rod([0,h+.7,0],[0,h+3.45,0],.08,brass,6,.022)
    b.pop()
    ctx.box(u,y+(h+.54)/2,v,.73,h+.54,.73)
  }
  if(grand) {
    for(const s of [-1,1]) for(const q of [-1,1]) {
      b.push(x,y,z)
      star(b,s*6.16,q*6.16,1.95)
      b.pop()
    }
    scope(t,x-4.03,y,z-8.05,3.66)
    scope(t,x+7.84,y,z+3.61,1.2)
  } else scope(t,x+3.84,y,z-4.96,2.94)
}

// Garden promenade. Each bay has a low bench facing the river. Alternate
// clipped junipers with gaps so sightlines stay open between the two roofs.
function planter(t,x,y,z,tree,along=false) {
  const {b,ctx,rand}=t
  ctx.box(x,y+.36,z,along?1.35:4.1,.72,along?4.1:1.35)
  b.push(x,y,z,along?rightAngle:0)
  tile(b,0,.067,0,4.66,1.97,tar)
  b.box(0,.25,0,4.1,.43,1.35,granite)
  b.box(0,.54,0,4.32,.18,1.6,chalk)
  tile(b,0,.65,0,4.04,1.36,tar)
  for(let j=0;j<9;j++) {
    const px=(j-4)*.42, pz=(rand()-.5)*.68
    const h=.19+rand()*.34
    b.sphere(px,.71,pz,.52,h,.45,{kind:'leaf',color:[0x344353,0x5f6856,0x86584f][j%3]},5,3)
    for(let k=0;k<8;k++) {
      const a=rand()*6.28, l=.14+rand()*.41
      const u=px+l*Math.cos(a), v=pz+l*Math.sin(a), p=h+.68-l*.45
      b.tri([u-.09,p-.12,v],[u+.09,p-.12,v],[u+rand()*.3,p+rand()*.34,v+.14],k%3?0x79634f:0xc16a44)
    }
  }
  if(tree) {
    ctx.disc(x,y+1.74,z,.22,3.48)
    b.rod([0,.78,0],[0,3.23,0],.087,cedar,5,.04)
    for(let j=0;j<7;j++) {
      const k=1.95+j*.25, a=j*2.38, r=.76-.09*j
      const u=Math.sin(a)*r,v=Math.cos(a)*r
      b.rod([0,k-.64,0],[u,k,v],.052,cedar,5,.025)
      b.sphere(u,k,v,.68,.63,.66,{kind:'leaf',color:[0x773f48,0xa74d45,0xc46045][Math.floor(j*.4)]},6,4)
      for(let i=0;i<28;i++) {
        const a=rand()*6.28, h=rand()-.5, r=Math.sqrt(.38-h*h)
        const x=u+Math.cos(a)*r,z=v+Math.sin(a)*r,y=k+h
        b.tri([x-.137,y,z],[x+.15,y-.1,z+.082],[x+.34,y+.17,z+.15],i%3?0xc46b47:0xe79c50)
      }
    }
  }
  b.pop()
}

function seat(t,x,y,z) {
  const {b,ctx}=t
  ctx.box(x,y+.36,z,2.85,.72,.62)
  b.push(x,y,z)
  tile(b,0,.068,0,3.05,.88,tar)
  for(const s of [-.98,.98]) b.box(s,.24,0,.22,.43,.64,iron)
  for(let j=-1;j<=1;j++) b.box(0,.45,j*.19,2.93,.08,.17,cedar)
  for(const s of [-1.17,1.17]) b.box(s,.56,.27,.075,.63,.088,brass)
  b.box(0,.77,.23,2.92,.17,.075,cedar)
  b.pop()
}

function vent(t,x,y,z,count) {
  const {b,ctx}=t
  ctx.box(x,y+.51,z,1.72*count,1.02,1.91)
  b.push(x,y,z)
  tile(b,0,.072,0,count*1.72+.46,2.46,tar)
  b.box(0,.26,0,1.72*count,.36,1.84,iron)
  for(let j=0;j<count;j++) {
    b.push((j-(count-1)*.5)*1.72,0,0)
    b.box(0,.69,0,1.67,.69,1.91,tin)
    b.rod([0,1.03,0],[0,1.095,0],.62,ink,10)
    for(let k=0;k<5;k++) {
      b.push(0,0,0,k*Math.PI/5)
      b.box(0,1.102,0,.03,.026,1.24,iron)
      b.pop()
    }
    for(const sign of [1,-1]) {
      b.push(0,0,0,sign*rightAngle)
      if((j===0&&sign<0)||(j===count-1&&sign>0))
        for(let i=0;i<4;i++) panel(b,0,.47+.12*i,.879,1.56,.064,ink)
      b.pop()
    }
    b.pop()
  }
  b.pop()
}

function access(t,x,y,z,turn=false) {
  const {ctx,b}=t
  const angle=turn?rightAngle:0
  ctx.solid(x,y+1.32,z,3.26,2.64,4.34,{yaw:angle})
  b.push(x,y,z,angle)
  tile(b,0,.06,0,4.17,5.15,tar)
  b.box(0,1.32,0,3.26,2.64,4.34,{kind:'brick',color:turn?0x436572:0x824b4e})
  b.box(0,2.56,0,3.56,.17,4.63,iron)
  fin(b,.47,.07,2.28,1.25,2.14,.24,ink)
  fin(b,.47,.09,2.33,1.08,2.03,.14,verdigris)
  fin(b,.09,1.04,2.43,.18,.063,.16,brass)
  for(let i=0;i<5;i++) panel(b,.48,.4+.075*i,2.37,.67,.034,ink)
  fin(b,.47,2.28,2.38,.57,.115,.24,lamp)
  if(turn) {
    fin(b,.47,1.36,2.39,.73,.62,.14,brass)
    panel(b,.47,1.42,2.415,.61,.5,{kind:'glass',color:0xffb578,glow:.8})
    for(let i=0;i<3;i++) panel(b,.47,1.53+i*.14,2.448,.68,.031,iron)
    for(let i=0;i<5;i++) tile(b,.47+i*.48,.08,2.82+i*.66,1.67,.62,tin)
    b.box(-1.07,1.29,2.35,.48,.83,.34,iron)
    panel(b,-1.07,1.36,2.56,.33,.14,brass)
    b.box(-1.07,2.11,2.24,.091,.92,.136,brass)
    b.box(-1.14,.57,2.24,.086,1.12,.136,verdigris)
  }
  b.rod([-1.27,2.6,-1.29],[-1.27,3.32,-1.29],.137,iron,6)
  b.rod([-1.27,3.28,-1.29],[-1.27,3.43,-1.29],.23,tin,6,.13)
  b.pop()
}

function skyglass(t,x,y,z) {
  const {b,ctx}=t
  ctx.solid(x,y+.375,z,6.68,.75,2.37)
  b.push(x,y,z)
  tile(b,0,.064,0,7.27,2.92,tar)
  b.box(0,.24,0,6.8,.45,2.5,iron)
  for(const a of [0,Math.PI]) {
    b.push(0,0,0,a)
    b.quad([-3.3,.45,1.18],[3.3,.45,1.18],[3.3,1.11,0],[-3.3,1.11,0],{kind:'glass',color:0x4e6684,glow:.19})
    for(let k=-3;k<=3;k++) b.beam([k*1.11,.42,1.21],[k*1.11,1.11,0],.064,.074,tin)
    b.tri([3.3,.45,1.18],[3.3,.45,-1.18],[3.3,1.11,0],iron)
    b.pop()
  }
  b.box(0,1.12,0,6.79,.08,.13,iron)
  b.pop()
}

export function gardens(t,{park,access:landing}) {
  const {b}=t
  for(const side of [-1,1]) {
    for(const n of [9.63,21.86]) planter(t,94+side*n,park,198.13,n>20)
    seat(t,94+side*5.38,park,198)
    seat(t,94+side*15.48,park,198)
    for(const v of [199.1,215,230.2]) planter(t,94+side*24.75,park,v+3.35,v<200,true)
    vent(t,94+side*19.47,landing,236.72,2)
    if(side>0) vent(t,94+side*19.47,landing,209.35,2)
    access(t,94+side*19,landing,232.5)
  }
  b.push(94,park,197.95)
  star(b,0,0,3.4)
  b.pop()
  skyglass(t,82,park,244.18)
  skyglass(t,105.9,park,244.18)
}

export function lofts(t,{attic,loft,works,stage,patio}) {
  access(t,-9.17,attic,126.7)
  vent(t,8.19,loft,161.24,2)
  access(t,-6.55,works,161.42,true)
  vent(t,-9.33,works,164.12,2)
  skyglass(t,-8.15,works,157.53)
  access(t,20,stage,167.52)
  vent(t,32.4,stage,168.44,3)
  seat(t,30.12,patio,126.6)
  planter(t,21.23,patio,127.33,false)
  planter(t,35.2,patio,158.44,false)
}
