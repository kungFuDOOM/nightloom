import { MILL,PIER,LOUVRE } from './panes.js'

function landing(sign){
  const offset=sign<0?-1370:1430, slope=sign<0?-.25:.2
  const yaw=-Math.atan(slope), c=Math.cos(yaw), u=Math.sin(yaw)
  const x=z=>offset-slope*(z+398)
  return {x,yaw,point:(t,y,z)=>[x(z)+t*c,y,z-t*u]}
}

// Clip the industrial blocks back from the two distant approaches,
// including the strip from the foot of each ramp to the next junction.
export function abutments(site,k,n){
  if(n>1 || Math.abs(k)<15 || Math.abs(k)>17)return false
  const approach=landing(k)
  const x=k*82+12,z=n===-1?-82.5:74*n-2
  const a=approach.x(z-28)-x, b=approach.x(z+28)-x
  const left=Math.min(a,b)-26, right=Math.max(a,b)+26
  if(left>28 || right< -28)return false
  const {pick,block,step,brickStack}=site
  for(const [u,v] of [[-28,left],[right,28]]){
    const w=v-u,center=(u+v)*.5
    if(w<9)continue
    const color=pick([0xb67053,0x96565a,0xb0705f,0x785568,0x5e666b])
    const h=step(8,n===-1?22:49)
    block(center,7,-19.65,h,w,39,color,MILL)
    block(center,7,h,h+.7,w+.42,40,0x935f59)
    block(center,8,h+.7,h+4,w*.71,17,0x5e586c,LOUVRE)
    block(center,-20,-19.65,6,w,12,color,PIER)
    if(w>17)brickStack(center,-5,h+.7,12.6)
  }
  return true
}

export function slipways(b,sign){
  const {point,yaw}=landing(sign)
  function deck(front,back,y1,y2,u,v,c){
    b.quad(point(u,y2,back),point(v,y2,back),point(v,y1,front),point(u,y1,front),c)
  }
  const asphalt=0x454155,paint={color:0xd59070,kind:-1,ao:.81}
  const grade=z=>-8-Math.min(1,(z-15)/55)*11.03
  b.quad(point(15.5,-19.71,15),point(-15.5,-19.71,15),
    point(-15.5,-11.94,15),point(15.5,-11.94,15),0x865b61)
  // Broad crosshead where the elevated deck meets the earth ramp.
  deck(15,17.2,-7.94,grade(17.2)+.06,-15.5,15.5,0x504554)
  b.box(...point(0,-12.4,16),33,1.04,4.6,0xab8972,yaw)
  for(const [a,e] of [[15,70],[70,100]]){
    const start=grade(a),end=grade(e)
    deck(a,e,start,end,-15.5,15.5,asphalt)
    for(const s of [-1,1]){
      const q=s*15.42
      const foot=z=>point(q,-19.71,z), curb=z=>point(q,grade(z)+.7,z)
      if(s>0)b.quad(foot(e),foot(a),curb(a),curb(e),0x865b61)
      else b.quad(foot(a),foot(e),curb(e),curb(a),0x865b61)
      deck(a,e,start+.7,end+.7,q-.69,q+.69,paint)
      const r=s*2.31
      deck(a,e,start+.1,end+.1,r-.14,r+.14,paint)
    }
    deck(a,e,start+.41,end+.41,-1.88,1.88,0x493a54)
  }
  for(let i=0;i<11;i++){
    const a=15+i*7.8,e=a+4.1
    for(const q of [-9,9])deck(a,e,grade(a)+.13,grade(e)+.13,q-.15,q+.15,0xb8ac98)
    if(i%3)continue
    for(const u of [-15.4,15.4]){
      const h=grade(a)+7.4
      b.beam(point(u,grade(a),a),point(u,h,a),.16,.16,0x443956)
      b.box(...point(u,h,a),1.62,.37,.44,{color:0xffc381,kind:-1,ao:1.63})
    }
  }
}
