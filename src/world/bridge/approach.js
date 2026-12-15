import { Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { solid } from './promenade.js'
import { crossingAir } from './wires.js'
import { passage } from './mosaic.js'

const stone = {kind:'stone',color:0x977766}
const pale = {kind:'stone',color:0xb89270}
const block = {kind:'stone',color:0x755960}
const mortar = {kind:'stone',color:0x4c404d}
const iron = {kind:'iron',color:0x4a3647}
const green = {kind:'iron',color:0x416064}
const bronze = {kind:'zinc',color:0xb87454}
const linen = {kind:'paint',color:0xe8bd75}
const shade = {kind:'iron',color:0x29273a,ao:.8}
const glow = {kind:'light',color:0xffb36d,glow:1.52}
const both = [-1,1]

// In local facade space the chisel comes from +Z.
function panel(b,x,y,z,w,h,c) {
  b.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c)
}

// Each shutter has a glazed fan above it. Cut the voussoirs separately
// from their reveals so each catches a sliver of the setting sun.
function fanlight(b,d,random) {
  const y=-9.58, r=3.77, n=17
  const arc=(angle,radius,z)=>[radius*Math.cos(angle),y+radius*Math.sin(angle),z]
  const window={kind:'paint',color:0x465772,glow:.21}
  for (let j=0;j<n;j++) {
    const a=j*Math.PI/n, c=(j+1)*Math.PI/n
    const key=j===8, h=key ? .43 : .26, q=key ? 4.91 : 4.61
    b.tri([0,y,.06],arc(a,r,.06),arc(c,r,.06),j%4===1 ? window : shade)
    b.quad(arc(a,r,h),arc(a,q,h),arc(c,q,h),arc(c,r,h),
      key ? pale : j%4===0 ? block : stone)
    b.quad(arc(a,r,.02),arc(a,r,h),arc(c,r,h),arc(c,r,.02),mortar)
    d.quad(arc(a,q,0),arc(a,q,h),arc(c,q,h),arc(c,q,0),block)
    d.quad(arc(a,r,h+.016),arc(a,q,h+.016),arc(a+.01,q,h+.016),arc(a+.01,r,h+.016),mortar)
    d.quad(arc(a,2.33,.095),arc(a,2.47,.095),arc(c,2.47,.095),arc(c,2.33,.095),green)
    d.quad(arc(a,r-.15,.092),arc(a,r,.092),arc(c,r,.092),arc(c,r-.15,.092),bronze)
    if (j) d.quad(arc(a,.49,.12),arc(a,r,.12),arc(a+.028,r,.12),arc(a+.16,.49,.12),green)
  }
  b.box(0,y,.19,9.51,.48,.46,pale)
  b.box(0,y-.46,.21,9.13,.46,.47,block)
  b.box(0,y+.32,.14,1.26,.67,.25,green)
  panel(d,0,y+.39,.273,.94,.26,glow)
  b.box(0,y-4.51,.087,7.53,7.83,.17,shade)
  for (const side of both) {
    b.box(side*4.23,y-4.38,.13,.89,7.31,.29,stone)
    panel(d,side*1.84,y-4.03,.181,3.37,6.35,{kind:'paint',color:0x304c56,ao:.72})
    panel(d,side*1.84,y-2.14,.196,3.13,2.27,window)
    for (let j=0; j<8; j++) panel(d,side*(.47+j*.388),y-2.18,.203,.088,2.36,iron)
    for (let j=0; j<3; j++) panel(d,side*1.84,y-1.18-j*.91,.222,3.25,.122,iron)
    for (let j=0;j<16;j++) {
      const v=y-3.61-j*.224
      panel(d,side*1.84,v,.202,3.24,.068,iron)
      if (random()>.35) {
        const w=.23+random()*1.51
        panel(d,side*(1.45+random()),v+.05,.22,w,.036,bronze)
      }
    }
    d.box(side*.134,y-4.91,.262,.135,.88,.127,bronze)
    d.box(side*3.75,y-4.35,.208,.22,7.75,.18,iron)
  }
}

// A raised brass date set in a dark, stepped tablet over the footway.
function tablet(d) {
  d.box(0,7.41,.23,3.52,1.38,.33,bronze)
  d.box(0,7.41,.38,3.36,1.24,.12,green)
  const mark=(x,y,u,v)=>{
    const h=.045, l=Math.hypot(v-y,u-x)
    const a=h*(v-y)/l, c=h*(x-u)/l
    const at=(x,y)=>[x,7.41+y,.464]
    d.quad(at(x-a,y-c),at(x+a,y+c),at(u+a,v+c),at(u-a,v-c),linen)
  }
  mark(-1.27,.27,-1.04,.43)
  mark(-1.04,.45,-1.04,-.42)
  mark(-1.26,-.42,-.82,-.42)
  for (const x of [-.33,.36,1.05]) for (const side of both) {
    const path=[[-.2,.17],[-.075,.4],[.11,.4],[.24,.25],[.24,.125],[.079,0],[-.086,0],[-.2,.17]]
    for (let i=1;i<path.length;i++) {
      if (x>1 && (i===7 || i===1)) continue
      const [u,y]=path[i-1], [v,z]=path[i]
      mark(x+u,y*side,x+v,z*side)
    }
  }
  for (const side of both) {
    const p=(x,y)=>[side*x,y,.29]
    d.tri(p(1.62,7.18),p(3.64,7.62),p(1.62,7.62),bronze)
    d.tri(p(1.6,7.12),p(2.81,7.41),p(1.6,7.31),linen)
  }
}

function anchorage(b,d,wire,place,grade,s,random) {
  const deck=grade(s), y=deck-1.56
  place(0,(-19.4+y)/2,s,38.11,y+19.4,12.24,stone)
  place(0,-18.26,s,39.22,2.12,13.42,block)
  place(0,-17.29,s,39.5,.41,13.63,pale)
  place(0,y-.42,s,39.7,1.31,13.86,block)
  place(0,y-1.27,s,39.96,.42,13.97,pale)
  for (let i=0;i<4;i++) {
    const long=i%2===0, width=long?38:12
    const x=long?0:(i===1?1:-1)*19.055, z=long?(i===0?1:-1)*6.12:0
    for (const batch of [b,d]) batch.push(x,0,-s+z,i*Math.PI*.5)
    // Alternate projecting and chipped blocks between the pilasters.
    for (let row=0;row<17;row++) {
      const y=-16.66+row*1.025
      for (let left=-width/2;left<width/2;) {
        const w=Math.min(width/2-left,1.17+2.41*random())
        const r=random()
        if (w>.09) panel(d,left+w*.5,y,.022,w-.035,.99,
          {kind:'stone',color:[.51+.14*r,.38+.12*r,.34+.09*r]})
        left+=w
      }
    }
    for (const q of long ? [-12,0,12] : [0]) {
      b.push(q,0,0)
      d.push(q,0,0)
      fanlight(b,d,random)
      d.pop()
      b.pop()
    }
    for (const q of long ? [-18,-6,6,18] : [-5.31,5.31]) {
      b.box(q,-8.16,.16,1.34,17.91,.39,block)
      b.box(q,-3.43,.22,1.67,.72,.56,stone)
      b.box(q,-2.96,.26,2,.29,.68,pale)
      b.box(q,-16.32,.24,1.71,1.76,.52,stone)
      for (let j=0;j<11;j++)
        panel(d,q,-4.38-j*1.11,.37,1.25,1.007,j%3===1 ? stone : block)
      d.box(q,-7.16,.39,.77,1.6,.32,green)
      d.box(q,-7.11,.55,.58,1.09,.13,glow)
      d.box(q,-6.49,.44,.89,.24,.6,iron)
      d.box(q,-7.72,.42,.89,.16,.52,bronze)
      panel(d,q,-7.06,.622,.046,1.19,green)
    }
    b.box(0,-1.27,.23,width,.62,.55,stone)
    b.box(0,-1.65,.34,width+.21,.19,.71,pale)
    b.pop()
    d.pop()
  }

  // The four cable shoes leave a lane on either side of the elevated
  // walk. The bridge traffic and the walk stay open through both portals.
  const mass=(x,h,w,H,depth,style,offset=0)=>place(x,deck+h,s+offset,w,H,depth,style)
  for (const side of both) for (const outer of [true,false]) {
    const x=side*(outer?17.27:3.51), w=outer?5.12:2.62
    mass(x,2.86,w,9.18,12.37,stone)
    mass(x,.27,w+.22,1.29,13.24,block)
    mass(x,5.95,w+.45,.53,13.01,block)
    mass(x,6.29,w+.58,.25,13.24,pale)
    mass(x,7.25,w+.32,1.82,12.73,block)
    mass(x,8.25,w+.72,.35,13.07,pale)
    for (const end of both) {
      const p=-s+end*4.96
      mass(x,9.07,w+.03,1.54,2.76,stone,-end*4.96)
      mass(x,9.93,w+.51,.36,3.25,block,-end*4.96)
      mass(x,10.24,w+.4,.33,3.11,pale,-end*4.96)
      const z=-s+end*6.26
      b.box(x,deck+3.48,z,w-.47,4.23,.22,block)
      d.box(x,deck+3.49,z+end*.13,w-.72,3.89,.145,green)
      for (let j=-5;j<=5;j++)
        d.box(x,deck+3.49+j*.285,z+end*.2,w-.98,.127,.11,iron)
      d.box(x,deck+5.29,z+end*.22,w-.58,.188,.32,bronze)
      d.box(x,deck+1.63,z+end*.21,w-.56,.237,.33,pale)
      d.box(x,deck+3.42,z+end*.31,.66,1.22,.25,iron)
      d.box(x,deck+3.48,z+end*.46,.44,.91,.1,glow)
      d.box(x,deck+3.97,z+end*.43,.72,.17,.27,bronze)
      if (outer) {
        d.box(x,deck+10.61,p,.52,.51,.49,green)
        wire.bulb([x,deck+10.98,p],.29,0xff4331,.89,1.02*end)
      }
    }
  }
  mass(0,7.27,4.57,1.83,12.51,block)
  mass(0,8.24,4.67,.32,13.13,pale)
  for (const end of both) {
    d.push(0,deck,-s+end*6.25,end<0?Math.PI:0)
    tablet(d)
    d.pop()
    d.box(0,deck+6.302,-s+end*4.18,2.49,.143,.39,green)
    d.box(0,deck+6.19,-s+end*4.18,2.31,.098,.28,glow)
  }
}

// The park and two streets pass right under these arches. The piers bear
// in the lots at either side. Only their high caps project over a street.
function pier(d,place,s,columns,top) {
  for (const x of columns) {
    const blockAt=(y,w,h,depth,style)=>place(x,y,s,w,h,depth,style)
    blockAt(-18.21,4.8,2.17,4.35,block)
    blockAt(-17.14,4.68,.42,4.4,pale)
    blockAt(-13.54,4.13,7.03,3.93,stone)
    blockAt(-10.63,4.5,.76,4.07,block)
    blockAt(-10.18,4.74,.29,4.39,pale)
    for (let k=0;k<4;k++) {
      d.push(x,0,-s,k*Math.PI*.5)
      const z=k%2===0 ? 1.97 : 2.07
      panel(d,0,-13.94,z,3.19,5.92,block)
      panel(d,0,-13.88,z+.018,2.82,5.51,iron)
      panel(d,0,-14.02,z+.041,2.68,5.05,green)
      panel(d,0,-14.03,z+.05,2.2,4.65,shade)
      for (let j=-3;j<=3;j++) d.box(j*.29,-14,z+.075,.145,4.61,.127,green)
      d.box(0,-11.62,z+.097,2.58,.24,.177,bronze)
      for (const side of both) {
        d.box(side*1.8,-13.85,z+.04,.47,5.79,.24,block)
        for (let j=0;j<6;j++) panel(d,side*1.8,-16.31+j*.969,z+.175,.488,.9,stone)
        for (const c of [-1,1])
          panel(d,side*1.78,-17.76+c*.288,z+.326,.8,.159,linen)
      }
      d.box(0,-12.57,z+.127,.81,1.72,.33,iron)
      d.box(0,-12.58,z+.296,.58,1.25,.159,glow)
      d.box(0,-11.89,z+.245,.97,.22,.47,bronze)
      d.box(0,-13.29,z+.216,.86,.23,.41,iron)
      d.pop()
    }
  }
  place(0,(top-10.02)/2,s,31.74,top+10.02,4.57,block)
  place(0,-9.86,s,31.88,.32,4.94,pale)
  place(0,-9.44,s,31.79,.56,4.82,stone)
  place(0,-8.99,s,32.05,.38,5.13,green)
}

function vault(b,d,wire,place,grade,a,c,sa,sc) {
  const n=Math.round((a-c)/4)
  const underside=t=>{
    const s=a+(c-a)*t
    return grade(s)-2.56-(grade(a)-2.56-sa)*(1-t)**4-(grade(c)-2.56-sc)*t**4
  }
  for (let j=0;j<n;j++) {
    const s=a+(c-a)*j/n, t=a+(c-a)*(j+1)/n
    const low=underside(j/n), high=underside((j+1)/n)
    const u=(x,h)=>[x,low+h,-s], v=(x,h)=>[x,high+h,-t]
    b.quad(u(-15.79,0),u(15.79,0),v(15.79,0),v(-15.79,0),j%3===0?iron:shade)
    // Boxes stay just inside the curve on each successive slice.
    const k=Math.max(1,Math.ceil(Math.abs(high-low)/.23))
    for (let l=0;l<k;l++) {
      const start=s+(t-s)*l/k, end=s+(t-s)*(l+1)/k
      const y=low+(high-low)*(l+(high>low ? 1:0))/k
      const h=grade(start)-1.56-y
      place(0,y+h*.5,(start+end)*.5,31.58,h,start-end+.004)
    }
    for (const sign of both) {
      const x=15.79*sign
      b.quad(u(x,0),v(x,0),[x,grade(t)-1.63,-t],[x,grade(s)-1.63,-s],
        j%2===1 ? green : iron)
      b.beam(u(x,.21),v(x,.21),.54,.49,green)
      wire.line(u(x+sign*.319,.39),v(x+sign*.319,.39),.15,0xcb8060)
      d.beam(u(x+sign*.12,.15),[x+sign*.12,grade(s)-1.63,-s],.19,.32,iron)
      d.beam(u(x+sign*.21,.22),v(x+sign*.21,.22),.236,.158,bronze)
      for (const dx of [3.66,12.21]) {
        const q=sign*dx
        d.beam(u(q,-.06),v(q,-.06),.52,.26,green)
        d.beam(u(q,-.197),v(q,-.197),.79,.084,iron)
      }
    }
    d.box(0,low-.15,-s,31.11,.39,.24,iron)
    d.box(0,low-.329,-s,31.36,.114,.54,green)
    if (j%3===1) for (const side of both) {
      const x=side*10.16
      d.box(x,low-.443,-s,3.04,.27,.76,iron)
      d.box(x,low-.618,-s,2.86,.12,.57,glow)
      wire.bulb(u(x,-.72),.284,0xffbb7b,.65)
    }
  }
}

export function approach(ctx,b,wire,frame,grade,s,end,borough=ctx.borough===true) {
  const d=new Batch().push(frame)
  function place(x,y,q,w,h,depth,style) {
    if (style) b.box(x,y,-q,w,h,depth,style)
    solid(ctx,frame,x,y,q,w,h,depth)
  }
  anchorage(b,d,wire,place,grade,s,rng(1907))
  passage(ctx,d,frame,s,grade(s))
  for (const side of both) {
    const lamp=new Vector3(0,grade(s)+5.91,-s+side*4.18).applyMatrix4(frame)
    ctx.light?.(lamp.x,lamp.y,lamp.z,6.62,0xffb970,.88)
  }
  pier(d,place,-329,[-1.6,11.6],grade(-329)-1.64)
  pier(d,place,-361,[-13.4,0,13.4],grade(-361)-1.63)
  vault(b,d,wire,place,grade,s-6,-329,-1.78,-8.44)
  vault(b,d,wire,place,grade,-329,-361,-8.44,-8.72)
  vault(b,d,wire,place,grade,-361,borough?end:-445,-8.72,-9.91)

  // Beyond the yards the old retaining arcade descends to the boulevard.
  const row=borough?[]:[-445,-476,-507,-538,end]
  for (let i=0;i<row.length;i++) {
    const q=row[i], roof=grade(q)-1.67
    b.box(0,(roof-19.3)*.5,-q,31.59,roof+19.3,4.32,stone)
    if (!i) continue
    const a=row[i-1], u=grade(a)-1.62
    for (const sign of both) {
      const x=sign*15.79
      b.quad([x,u,-a],[x,roof,-q],[x,roof-1.31,-q],[x,u-1.31,-a],block)
    }
  }
  const mesh=d.pop().build(ctx,{name:'East River · anchorage shutters and vault ribs',aerial:crossingAir})
  const center=new Vector3(0,-4,296).applyMatrix4(frame)
  ctx.tick((t,dt,camera)=>{mesh.visible=center.distanceToSquared(camera.position)<221*221})
}
