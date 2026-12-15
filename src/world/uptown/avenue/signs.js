import { murals } from './press.js'
import {registerPanel} from '../../../player/signs.js'

const name='The Exchange and Rose Room'
export const metal={kind:'iron',color:0x282239}
export const brass={kind:'zinc',color:0xb1754d}
export const jade={kind:'iron',color:0x256071}
export const ox={kind:'iron',color:0x771f42}
export const lamp=(color,n)=>({kind:'glass',color,glow:-n})
export const cherry=lamp(0xff1235,1.91),rose=lamp(0xff2468,1.65)
export const pink=lamp(0xff4a85,1.3),honey=lamp(0xffad45,1.5)
export const teal=lamp(0x00f5ee,1.55),azur=lamp(0x0987ff,1.6)
export const pearl=lamp(0xffdfa1,1.52),dusk=lamp(0x9370ff,1.51)

// A traveling reflection moves across the enamel. A coarser pitch in
// the red cabinet follows the six letters from bottom to top in turn.
const finish=`
  float stepTime=floor(12.*time)/12.;
  vec2 screen=vCard*vec2(768.,1024.);
  float ripple=sin(p.y*.73+.87*stepTime+screen.x*.022);
  float roll=sin(p.y*.185-stepTime*1.79+.9*ripple);
  float bank=smoothstep(.2,.93,roll)*smoothstep(.03,.54,base.g);
  float wet=1.-smoothstep(251.,256.,screen.x);
  lit*=1.+wet*(.32*bank+.08*ripple);
  float phase=mod(floor(stepTime*3.),9.);
  float chase=1.-smoothstep(.18,.89,abs(screen.y/134.-1.25-phase));
  if(screen.x>256. && screen.x<384.) lit*=1.+chase*.39;
  float wires=p.y*19.;
  float grain=1.-smoothstep(.4,2.6,fwidth(wires));
  lit*=1.-.125*grain*smoothstep(.51,.91,cos(wires));
  // At arm's length the bulbs resolve into the little raised lenses,
  // with a dark horizontal seam under each row of removable panels.
  vec2 sheet=vec2(p.z+p.x,p.y)*29.6;
  float detail=1.-smoothstep(.12,.48,max(fwidth(sheet.x),fwidth(sheet.y)));
  vec2 tile=fract(sheet)-.5;
  float lamp=1.-smoothstep(.055,.194,dot(tile,tile));
  float louvre=smoothstep(.39,.475,abs(tile.y));
  vec2 gap=abs(fract(sheet*.03125)-.5);
  float seam=smoothstep(.489,.498,max(gap.x,gap.y));
  lit*=1.+detail*(.237*lamp-.169*louvre-.384*seam-.075);
`

export function signs(kit) {
  const {ctx}=kit
  kit.layer(name,{map:murals(ctx.low),shadow:false,finish})
  // Sign coordinates follow each face from left to right. The light
  // boxes end at the wall, all open routes and landings stay intact.
  return function front(x,z,yaw=0) {
    function draw(range,paint,layer) {
      kit.draw(range,b=>{
        b.push(x,0,z,yaw)
        paint(b)
        b.pop()
      },layer)
    }
    function art(center,y,w,h,d,rect,strength=1.38,range=436) {
      const cast=rect[0]<256?[.02,.63,1]:[1,.057,.144]
      registerPanel(ctx,x,z,yaw,center,y-.25,w+.84,h+.55,d,cast)
      const [u,v,r,s]=rect
      const uv=[[u/768,1-s/1024],[r/768,1-s/1024],[r/768,1-v/1024],[u/768,1-v/1024]]
      draw(range,b=>strip(b,center,y,w,h,d,lamp(0xffffff,strength),uv),name)
    }
    return {draw,art}
  }
}

export function strip(b,x,y,w,h,z,p,uv) {
  const l=x-w/2,r=x+w/2
  b.quad([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],p,uv)
}

export function tube(b,u,v,x,y,w,d,p) {
  const dx=x-u,dy=y-v,s=w*.5/Math.hypot(dx,dy)
  const l=dy*s,h=-dx*s
  b.quad([u+l,v+h,d],[x+l,y+h,d],[x-l,y-h,d],[u-l,v-h,d],p)
}

export function fascia(b,x,y,w,h,d,frame,light) {
  b.box(x,y+h*.5,d*.5,w,h,d,frame)
  for(const s of [-1,1]){
    strip(b,x+s*(w*.5-.082),y,.079,h,d+.018,light)
    strip(b,x,y+(s<0?.044:h-.119),w-.081,.075,d+.027,light)
  }
}
