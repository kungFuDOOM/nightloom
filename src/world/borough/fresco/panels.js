import { rng } from '../../batch.js'
import { bays, trim } from '../fronts.js'
import { paste } from './atlas.js'

const iron={color:0x4b3e4a,kind:'iron'}
const pitch={color:0x292734,kind:'iron',ao:.69}
const brass={color:0xbd8048,kind:'iron'}
const flash={color:0xe7b577,kind:'zinc'}
const bulb={color:0xffcb79,kind:'light',glow:-1.74}

// Set aside complete bays so a sign can be off-centre or high up a
// narrow end wall without losing any of the floors or jambs next to it.
function field(f,request,level,bias,cinema,old) {
  const {cols,rows,w,h,y0}=bays(f)
  const foot=cinema?-14.48:y0
  const aspect=cinema?.86:old?120/152:200/244
  const width=Math.min(request,f.width-1.72,(f.top-foot-2.4)*aspect)
  if(width<6)return
  const height=width/aspect
  const nx=rows?Math.min(cols,Math.ceil((width+1.42)/w)):1
  const ny=rows?Math.min(rows,Math.ceil((height+1.8)/h)):1
  const col=rows?Math.round((cols-nx)*bias):0
  const row=rows?Math.min(level,rows-ny):0
  const span=rows?nx*w:f.width
  const x=rows?-.5*f.width+(col+nx*.5)*w:0
  const upper=f.top-row*h
  const lower=rows?upper-ny*h:foot
  const y=(lower+upper)*.5
  f.art=f.mural=true
  if(rows && (nx<cols||ny<rows))f.muralRect=[x-width*.5, y-height*.5, x+width*.5,y+height*.5]
  return {f,x,y,width,height,span,upper,lower,old,cinema,w,h,rows,cols,nx,ny,col,row,foot}
}

function theatre(b,s) {
  const {width:w,height:h,accent}=s
  const half=h*.5
  b.box(0,0,.115,w+.52,h+.6,.244,pitch)
  for (const side of [-1,1]) {
    b.box(0,side*(half+.183),.25,w+1.35,.34,.45,accent)
    b.box(side*(w*.5+.28),0,.196,.39,h+.51,.423,accent)
    b.box(side*(w*.5+1.703),0,.19,.36,h+.72,.43,accent)
  }
}

function proscenium(b,s) {
  const {width:w,height:h,accent,metal}=s
  for(const side of [-1,1]) {
    for(let j=0;j<4;j++) {
      const x=side*(w*.5+.52+j*.19)
      b.box(x,0,.158,.133,h+1.53-j*1.8,.32,j%2?metal:brass)
    }
    for(const end of [-1,1]) {
      const x=side*(w*.5+1.71),y=end*(h*.5-.34),dx=.53
      b.box(x,y,.46,1.13,.37,.33,accent)
      b.quad([x-dx,y,.646],[x,y-.66,.646],[x+dx,y,.646],[x,y+.66,.646],brass)
      b.quad([x-.26,y,.67],[x,y-.406,.67],[x+.26,y,.67],[x,y+.406,.67],flash)
      b.box(x,y,.708,.074,.42,.081,bulb)
    }
    b.box(0,side*(h*.5+.1),.484,w+.94,.063,.078,brass)
    b.box(0,side*(h*.5+.28),.484,w+.94,.049,.066,brass)
    const x=side*(w*.5+.264)
    b.box(x,0,.413,.08,h+.13,.086,brass)
    b.box(side*(w*.5+1.702),0,.432,.09,h-1.78,.053,brass)
    const n=Math.floor(h/.73)
    for(let j=1;j<n;j++) {
      const y=(j/n-.5)*h
      b.quad([x-.066,y-.068,.476],[x+.066,y-.068,.476],[x+.066,y+.068,.476],[x-.066,y+.068,.476],
        j%13?bulb:metal)
    }
    const m=Math.floor(w/.73)
    const y=side*(h*.5+.194)
    for(let j=1;j<m;j++) {
      const u=(j/m-.5)*w
      b.quad([u-.057,y-.055,.515],[u+.057,y-.055,.515],[u+.057,y+.055,.515],[u-.057,y+.055,.515],bulb)
    }
  }
}

function sconce(b,x,y,metal) {
  b.box(x,y,.071,.22,.35,.16,metal)
  b.beam([x,y,.11],[x,y+.19,.86],.058,.058,metal)
  b.beam([x,y-.087,.11],[x,y+.145,.68],.037,.037,iron)
  b.box(x,y+.193,.905,.54,.19,.245,metal)
  b.box(x,y+.272,.896,.55,.057,.38,iron)
  b.box(x,y+.077,.839,.425,.04,.129,bulb)
  b.quad([x-.21,y+.16,.748],[x-.21,y+.077,.959],[x+.21,y+.077,.959],[x+.21,y+.16,.748],bulb)
}

// Main downspouts, metal flashing along the ledges, and worn overlays
// on the columns. The sand-coloured caps turn with the host cornice.
function moulding(b,s) {
  const {f,x,width,height,span,upper,lower,stone,metal,brick,old}=s
  const h=upper-lower,w=span*.5
  const centre=(upper+lower)*.5
  if (old) {
    b.box(x,upper-.41,.12,span+.1,.23,.26,stone)
    b.box(x,upper-.27,.222,span+.155,.095,.44,metal)
    if (lower>s.foot+.75)b.box(x,lower+.14,.13,span+.09,.21,.26,stone)
  }
  for (const side of [-1,1]) {
    const gap=span-width
    const xx=x+side*(w-.221)
    if (old || gap>2.2) {
      b.box(xx,centre,.071,.39,h-.79,.21,brick)
      b.box(xx,upper-.655,.12,.54,.26,.305,stone)
      b.box(xx,lower+.266,.1,.56,.28,.255,stone)
    }
  }
  if(s.pipe) {
    const dx=s.pipe*(w-.235)
    b.box(x+dx,(f.top+s.foot)*.5,.274,.126,f.top-s.foot-.76,.138,metal)
  }
  if(!old) {
    const cap=height*.5
    for(const i of [-1,1]) {
      b.box(x+width*i*.33,s.y+cap+.16,.48,.083,.08,.88,metal)
      b.box(x+width*i*.33,s.y+cap+.16,.91,.53,.18,.24,iron)
    }
  }
}

function details(b,s) {
  const {f,width,height,x,y,upper,lower,old,pipe,span,stone,metal,brick}=s
  const random=rng(f.seed^0x77a511)
  const edge=span*.5
  if(pipe) {
    const at=x+pipe*(edge-.235)
    const lo=s.foot+.32,hi=f.top-.39
    b.box(at,hi-.127,.304,.264,.212,.25,metal)
    b.box(at,lo+.194,.304,.195,.316,.18,metal)
    const steps=Math.floor((hi-lo)/3.5)
    for(let j=0;j<steps;j++) {
      const v=hi-(j+.5)*(hi-lo)/steps
      b.box(at,v,.197,.29,.083,.33,iron)
      b.box(at,v+.053,.282,.183,.13,.178,metal)
    }
    b.box(at+.038,(hi+lo)*.5,.346,.032,hi-lo,.032,stone)
  }
  if(!old)sconce(b,x,y+height*.5+.02,metal)
  // Star anchors, square iron tie plates and a few slipped joints.
  for(const end of [-1,1]) {
    if(end===pipe)continue
    const at=x+end*(edge-.21)
    const z=old||span-width>2.2?.19:.052
    const n=Math.max(2,Math.round((upper-lower)/3.81))
    for(let j=0;j<n;j++) {
      const v=lower+(j+.5)*(upper-lower)/n
      const r=.14+random()*.036
      if(old||j%2) {
        b.quad([at-r,v,z],[at,v-r,z],[at+r,v,z],[at,v+r,z],metal)
        b.rod([at,v,z],[at,v,z+.067],.062,iron,6)
      }
      if(random()<.54) {
        b.quad([at-.13,v-.49,z],[at+.157,v-.474,z],[at+.145,v-.338,z],[at-.13,v-.346,z],stone)
      }
    }
  }
  // The jambs left by an old party wall are still visible around the
  // newer paint. Keep the pale exposed brick almost flush with the wall.
  for(let i=0;i<(old?32:14);i++) {
    const u=x+(random()-.5)*(width-.15)
    const v=y+(i%3?-.5:.5)*(height+random()*.7)
    const r=.085+random()*.33
    b.tri([u-r,v,.046],[u+r,v-.019,.046],[u+.04,v+.067,.046],random()<.64?brick:stone)
  }
}

// A thin frame around the remaining sash windows continues the relief
// across the wall, especially along the shop-side row just below the art.
function aisle(b,s) {
  const {f,nx,ny,col,row,w,h,rows,cols,foot,stone,metal,old,x,y,width,height}=s
  const random=rng(f.seed^0xc128)
  if (rows>0 && f.muralRect) {
    const grid=bays(f)
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++) {
      if(i>=col && i<col+nx && j>=row && j<row+ny) continue
      const u=(i+.5)*w-f.width*.5
      const v=f.top-(j+1)*h+grid.sill
      b.box(u,v-.074,.087,grid.ww+.29,.146,.223,stone)
      if(random()<.24 && f.m.type==='mill') {
        b.box(u,v+.226,.25,.78,.423,.515,metal)
        for(let a=0;a<4;a++)b.box(u-.277+a*.18,v+.227,.514,.053,.286,.033,pitch)
      }
    }
  }
  if (!old) {
    for(const i of [-1,1]) {
      const u=x+width*i*.33,v=y+height*.5+.16
      b.box(u,v,.112,.237,.272,.137,iron)
      b.box(u,v+.112,.885,.57,.051,.328,metal)
      b.box(u,v-.096,.837,.424,.032,.129,bulb)
    }
    return
  }
  const edge=x+(width*.5+.42)*(s.pipe===1?-1:1)
  b.box(edge,foot+.83,.177,.188,.92,.211,metal)
  b.box(edge,foot+.85,.292,.151,.364,.04,pitch)
  b.box(edge,foot+.88,.316,.074,.1,.019,brass)
}

export function piece(p,f,key,request,level,bias,old) {
  const cinema=key==='oriole'||key==='quartet'
  const s=field(f,request,level,bias,cinema,old)
  if(!s)return
  const {x,y,width,height}=s
  const {stone,metal}=trim(f.m)
  s.stone={color:stone,kind:'stone'}
  s.metal={color:metal,kind:'iron'}
  s.accent={color:key==='quartet'?0xa33150:0x366268,kind:'ceramic'}
  s.brick={color:f.m.color,kind:f.m.kind}
  s.pipe=old?(f.seed&1?1:-1):0
  const coat={kind:cinema?'paint':f.m.kind,glow:cinema?-.52:old?0:-.16}
  p.face(f,Infinity,b=>paste(b,key,x,y,cinema?.258:.021,width,height,coat),'fresco')
  if(cinema) {
    p.face(f,Infinity,b=>{b.push(x,y,0);theatre(b,s);b.pop()})
    p.face(f,185,b=>{b.push(x,y,0);proscenium(b,s);b.pop()})
  } else {
    p.face(f,240,b=>moulding(b,s))
    p.face(f,128,b=>details(b,s))
    p.face(f,65,b=>aisle(b,s))
  }
}

export function small(p,f,key,row) {
  const {w,h,y0,x0,shaft}=bays(f)
  if(shaft<0)return
  f.signature=true
  const width=Math.min(w*.69,h*.92)
  const x=x0+w*shaft,y=y0+h*(row+.5)
  p.face(f,122,b=>paste(b,key,x,y,.018,width,width*.60,{kind:'paint'}),'fresco')
}
