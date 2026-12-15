import {
  patch, stripe, enamel, glass, ink, chrome, lamp, rubber, wheels, windowTint
} from '../../street/motors/sheet.js'
import { decal, hire, digit } from './livery.js'

export const body=enamel(0xffffff), shell=enamel(0xf4e2c2)
export const twoTone=enamel(0xf4e2c2,.997)
export const bright={color:0xe6ded1,kind:'zinc'}
export const pewter={color:0x697585,kind:'zinc'}
export const light=lamp(0xffe4ab,1.84), tail=lamp(0xff2337,1.57), turn=lamp(0xff812a,1.41)
export const glassBlue=glass(0x384264)
export const bronze={color:0xcb8155,kind:'zinc'}

export function registration(b,at,x,y,w,h,d) {
  stripe(b,at,ink,x-.008,y-.016,w+.016,h+.032,d-.006,3)
  stripe(b,at,windowTint,x,y,w,h,d,3,decal('plate'))
  for(let i=0;i<6;i++)stripe(b,at,windowTint,x+w*(.029+.143*i+(i>2?.09:0)),y+h*.046,
    w*.139,h*.63,d+.0035,1,digit(i))
}

export function headlight(b,dir,x,y,z,r,close) {
  const cx=x*dir
  if(!close) {
    b.rod([cx,y,z-.046],[cx,y,z+.042],r,light,6)
    return
  }
  b.rod([cx,y,z-.143],[cx,y,z],r*1.22,pewter,10,r*1.12)
  b.rod([cx,y,z],[cx,y,z+.028],r*1.095,bright,10,r)
  const point=(i,j)=>{
    const a=i*Math.PI/5
    return [cx+j*r*Math.cos(a),y+j*r*Math.sin(a),z+.035+.029*(1-j)]
  }
  const map=decal('lamp')
  const uv=(i,j)=>map(.5+.5*j*Math.cos(i*Math.PI/5),.5+.5*j*Math.sin(i*Math.PI/5))
  for(let i=0;i<10;i++)b.tri(point(i,1),point(i+1,1),point(0,0),light,
    [uv(i,1),uv(i+1,1),uv(0,0)])
}

export function mirrored(b,sign,x,y,z,scale) {
  const q=(dx,dy,dz)=>[sign*(x+dx*scale),y+dy*scale,z+dz*scale]
  b.beam(q(-.07,.058,-.034),q(.162,.16,.029),.037*scale,.032*scale,chrome)
  b.box(...q(.154,.098,.042),.12*scale,.172*scale,.084*scale,ink,.26*sign)
  b.box(...q(.166,.104,-.001),.107*scale,.15*scale,.017*scale,glass(0x999eba),.26*sign)
  b.box(...q(.162,.167,.032),.121*scale,.027*scale,.089*scale,chrome,.26*sign)
}

export function runningGear(b,width,axle,r,close,coach=false) {
  for(const z of [axle,-axle]){
    if(!close) {
      wheels(b,width,z,r,false,coach?'bus':'van')
      continue
    }
    // Axle tags carry the steering axis through the same draw as the
    // body. The narrow whitewalls sit behind the rolled steel trims.
    const fixed=()=>[19,z], spinning=()=>[-r,z]
    for(const d of [-1,1]) {
      const x=d*(width-.37), reach=d*(r+.082), crown=2*r+.094
      b.quad([x,.17,z+reach],[x,.17,z-reach],[x,crown,z-reach],[x,crown,z+reach],rubber)
      const pt=(a,size,out)=>[d*(width+out),r+size*r*Math.cos(a),z+d*size*r*Math.sin(a)]
      function band(loops,paint,n=16) {
        patch(b,(u,v)=>pt(u*2*Math.PI,...loops[Math.round(v*(loops.length-1))]),
          n,loops.length-1,paint,fixed)
      }
      function top(size,out,paint,n=12){
        const uv=Array(3).fill(fixed())
        for(let i=1;i<n-1;i++)
          b.tri(pt(0,size,out),pt(i*2*Math.PI/n,size,out),pt((i+1)*2*Math.PI/n,size,out),paint,uv)
      }
      band([[.98,-.219],[1,-.053],[.867,-.013],[.613,-.002]],rubber,20)
      top(.995,-.219,ink,9)
      if(!coach)band([[.802,-.005],[.677,.003]],shell,20)
      band([[.65,.001],[.604,.012],[.55,.001]],chrome)
      top(.568,.001,coach?ink:pewter,16)
      for(let i=0;i<8;i++){
        const a=i*Math.PI*.25
        const side=(angle,size)=>pt(a+angle,size,.009)
        if(coach) {
          b.quad(side(-.083,.566),side(.175,.566),side(.308,.214),side(-.19,.214),
            i%2?chrome:bright,Array(4).fill(spinning()))
        } else {
          b.quad(side(-.181,.498),side(.181,.498),side(.134,.366),side(-.134,.366),
            ink,Array(4).fill(spinning()))
        }
      }
      band([[.331,.004],[.239,.042],[.166,.047]],chrome,10)
      top(.17,.047,coach?bronze:body,10)
    }
  }
}

export function driver(b,surface,bus) {
  const p=(u,v,d=0)=>surface(u,v,d+.009)
  const x=.747,y=bus?.367:.49,w=bus?.11:.136,h=bus?.157:.248
  const mark=(color,a,g,u,v,j=.009)=>stripe(b,p,glass(color),x+a*w,y+g*h,u*w,v*h,j,1,()=>[1,-4])
  mark(0x182339,-1.05,-1.64,2.14,.78)
  mark(0x22233a,-.72,-.94,1.43,.58)
  mark(0x171c32,-.45,-.44,.93,.99)
  mark(0x191b2c,-.39,.45,.78,.23)
  mark(0x413244,-.56,.42,1.11,.19,.012)
  mark(0x644859,.29,-.45,.18,.6,.014)
  mark(0xdc8869,-.8,-1.07,1.32,.126,.017)
  patch(b,(u,v)=>{
    const a=(u-.5)*Math.PI*.91
    return p(x+w*(.66+.058*v)*Math.sin(a),y-h*1.36+h*(.77+.058*v)*Math.cos(a),.023)
  },6,1,glass(0x586682))
  if(!bus) {
    stripe(b,p,ink,.492,.791,.016,.179,.024)
    stripe(b,p,ink,.434,.742,.146,.089,.025)
    stripe(b,p,glass(0x625e67),.439,.781,.136,.029,.031)
    stripe(b,p,glass(0x749697),.069,.113,.089,.11,.017)
    stripe(b,p,0xe9c08b,.074,.124,.051,.026,.022)
  }
  for(const u of [.068,.559]) {
    stripe(b,p,ink,u,.062,.341,.019,.018,4,undefined,.043)
    stripe(b,p,ink,u+.253,.02,.019,.077,.019,2,undefined,-.17)
  }
}

// The roof board and its black plinth share a mask with the checkers.
export function roofBoard(b,lod) {
  const low=1.619,top=1.835
  const paper=lamp(0xfff3da,1.08),uv=decal('cab')
  for(const d of [-1,1]) {
    const edge=(w,v,z)=>[w*d,v,.32+d*z]
    const face=(u,v,r=0)=>edge((u-.5)*(.668-.121*v),low+(top-low)*v,.119-.04*v+r)
    stripe(b,face,ink,0,0,1,1,0,1,hire)
    stripe(b,face,paper,.058,.116,.884,.759,.011,1,uv)
    if(lod<2)stripe(b,face,bright,0,.902,1,.087,.012,1,hire)
    b.quad(edge(.334,low,.119),edge(.334,low,-.119),edge(.2735,top,-.079),
      edge(.2735,top,.079),ink,Array(4).fill(hire()))
  }
  b.quad([-.274,top,.399],[.274,top,.399],[.274,top,.241],[-.274,top,.241],
    bronze,Array(4).fill(hire()))
}

function band(b,low,high,paint,dark) {
  for(let i=0;i<low.length;i++) {
    const j=(i+1)%low.length
    b.quad(low[i],low[j],high[j],high[i],dark && i%2?dark:paint)
  }
}
function lid(b,a,paint){
  for(let i=1;i+2<a.length;i+=2)b.quad(a[0],a[i],a[i+1],a[i+2],paint)
}

// Simple rounded profile, stripes, paired lamps and wheel
// silhouettes on the middle horizon. Retain the two-tone shape overhead.
export function distant(b,coach,lod) {
  const far=lod===3, w=coach ? 1.2:.963, d=coach ? 5.1:2.5
  const belt=coach ? 1.307:.991, roof=coach ? 2.945:1.607
  const ring=(x,y,f,r=f)=>{
    if(far)return [[-x,y,f],[x,y,f],[x,y,-r],[-x,y,-r]]
    return [[.18-x,y,f],[x-.18,y,f],[x,y,f-.29],[x,y,.29-r],
      [x-.18,y,-r],[.18-x,y,-r],[-x,y,.29-r],[-x,y,f-.29]]
  }
  const foot=ring(w-.04,.137,d-.04),waist=ring(w,belt,d-.03)
  const ridge=coach ? ring(1.069,roof,4.94):ring(.723,roof,.584,1.284)
  const window=coach ? waist:ring(.831,belt,1.04,1.72)
  band(b,foot,waist,body)
  if(!coach)lid(b,waist,body)
  band(b,window,ridge,glassBlue,far?null:coach?shell:body)
  lid(b,ridge,coach?shell:twoTone)
  if(!far&&!coach)roofBoard(b,lod)
  for(const d1 of [-1,1]) {
    const z=(d+.047)*d1
    for(const s of [-1,1]) {
      const x=s*(coach?.874:.706), y=coach?.783:.712
      b.quad([x-.114,y-.124,z],[x+.114,y-.124,z],[x+.114,y+.124,z],[x-.114,y+.124,z],
        d1>0?light:tail)
    }
    if(far)continue
    for(const z of coach ? [-2.73,2.73]:[-1.58,1.58]){
      const r=coach ? .47:.37
      const side=Array.from({length:6},(_,i)=>[d1*(w+.021),r+r*Math.cos(i*Math.PI/3),z+d1*r*Math.sin(i*Math.PI/3)])
      lid(b,side,rubber)
    }
    if(coach) {
      const side=(u,v)=>[1.226*d1,.953+.68*v,d1*(4.826-u*9.652)]
      stripe(b,side,shell,0,0,1,1)
      for(let i=1;i<8;i++) {
        const x=1.217*d1, z=(i-4)*1.106
        b.quad([x,1.47,z],[x,1.47,z+.075],[1.195*d1,2.734,z+.075],[1.195*d1,2.734,z],shell)
      }
    } else {
      const x=.846*d1
      b.quad([x,1,-.252],[x,1,-.177],[x*.891,1.587,-.186],[x*.891,1.587,-.23],ink)
    }
  }
  if(!far&&coach) {
    b.quad([-.838,2.41,5.128],[.838,2.41,5.128],[.838,2.724,5.115],[-.838,2.724,5.115],
      lamp(0xfff1c6,1.29),uvQuad('blind'))
  }
}
export function uvQuad(name,code) {
  const uv=decal(name,false,code)
  return [uv(0,0),uv(1,0),uv(1,1),uv(0,1)]
}
