import { doors, sheet, sideUV, whiteUV } from './paint.js'

// Only the platform side needs moving leaves. Their inner edge travels
// with the panel. At the outer jamb the panel slides behind the car skin,
// so advance the texture while keeping that pair of vertices fixed.
export function platformSide(b,image) {
  const uv=sideUV(image)
  const unit=sheet.scale/sheet.w
  const pixel=(x,y,code=0)=>[uv[0][0]+(x+9)*unit+code,uv[0][1]+(y-.8)*sheet.scale/sheet.h]
  function panel(a,c,y=.8,h=3.3,left=0,right=0) {
    const z=1.515
    b.quad([a,y,z],[c,y,z],[c,h,z],[a,h,z],{kind:'zinc',color:0xffffff},
      [pixel(a,y,left),pixel(c,y,right),pixel(c,h,right),pixel(a,h,left)])
  }
  let start=-9
  const lamp=Array.from({length:4},()=>[whiteUV[0]+5,whiteUV[1]])
  for(const x of doors) {
    const l=x-.815, r=x+.815
    panel(start,l)
    panel(l,r,.8,.854)
    panel(l,r,3.144,3.3)
    panel(l,x,.854,3.144,2,1)
    panel(x,r,.854,3.144,3,4)
    b.quad([x-.11,3.155,1.612],[x+.11,3.155,1.612],[x+.11,3.207,1.612],[x-.11,3.207,1.612],
      {kind:'light',color:0xff8540,glow:1.73},lamp)
    start=r
  }
  panel(start,9)
}

// Just inside each platform door is the folded steel return of the
// vestibule. Keep the other panes flush with the carriage. Only the four
// panels behind these returns recede while the leaves separate.
export function vestibules(glass,frame,image,direction) {
  const finish={kind:'iron',color:0x51616a}
  const light={kind:'light',color:0xffeca1,glow:1.14}
  function pane(a,b,opening) {
    const y=.833,h=3.17,z=1.484
    glass.quad([a,y,z],[b,y,z],[b,h,z],[a,h,z],[image,direction,opening],
      [[a,y],[b,y],[b,h],[a,h]])
  }
  let start=-8.84
  for(const x of doors) {
    const l=x-.793,r=x+.793
    pane(start,l,0)
    pane(l,r,1)
    for(const edge of [l,r]) {
      frame.quad([edge,.852,1.17],[edge,3.14,1.17],[edge,3.14,1.49],[edge,.852,1.49],finish)
      const lip=edge+Math.sign(x-edge)*.007
      frame.quad([lip,.852,1.386],[lip,3.14,1.386],[lip,3.14,1.418],[lip,.852,1.418],light)
    }
    frame.quad([l,1.052,1.49],[r,1.052,1.49],[r,1.052,1.17],[l,1.052,1.17],finish)
    frame.quad([l,3.108,1.49],[r,3.108,1.49],[r,3.108,1.17],[l,3.108,1.17],finish)
    frame.quad([l,3.089,1.428],[r,3.089,1.428],[r,3.089,1.33],[l,3.089,1.33],light)
    start=r
  }
  pane(start,8.84,0)
}

export const doorShader={
  bendDecl:'uniform float doorTravel, doorLamp;',
  bend:/*glsl*/`
    if(uv.x>1.) {
      float tag=floor(uv.x);
      vUv.x=fract(uv.x);
      float side=tag<3. ? -1. : 1.;
      if(tag==5.)pigment*=.061+doorLamp;
      else if(tag==1. || tag==3.)wp.x+=sign(position.z)*side*doorTravel;
      else vUv.x-=side*doorTravel*${sheet.scale/sheet.w};
    }
  `
}

const smooth=x=>x<=0 ? 0 : x>=1 ? 1 : x*x*(3-2*x)
export function cycleDoors(uniforms,t) {
  const open=t==null ? 0 : smooth((t-.62)/.97)*smooth((16.92-t)/1.32)
  let lamp=open*.137
  for (const signal of [.44,14.46,14.91,15.6])
    if(t>=signal && t<signal+.319)lamp+=1-smooth((t-signal)/.319)
  uniforms.doorTravel.value=.735*open
  uniforms.doorLamp.value=lamp
}
