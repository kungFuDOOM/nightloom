import {iron,bay,sage,gold,grade,local,red,shell,soot,wood,tin} from './metal.js'
import {pennants,stall} from './trade.js'

const base={kind:'stone',color:0xa3725a}
const halyard={kind:'cloth',color:0xbb9467}
const vermilion={kind:'cloth',color:0xd54832}
const yellow={kind:'cloth',color:0xe7aa45}
const chalk={kind:'cloth',color:0xffdda1}
const ultramarine={kind:'cloth',color:0x345875}

function signal(b,side,y,design) {
  // Each signal is sewn in a different pattern. The wind folds
  // the hoist into a narrow strip and lifts the loose corner to the right.
  const point=(u,v)=>{
    const y0=y-v*1.51,t=(y0-1.41)/(15.3-1.41)
    return [side*(.851+t*(5.224-.851))+u*1.27,y0+u*.203,
      .41-t*.123+u*.45+Math.sin(u*6.28)*.22]
  }
  const panel=(x0,y0,x1,y1,ink)=>b.quad(point(x0,y0),point(x1,y0),point(x1,y1),point(x0,y1),ink)
  if(design===0){
    for(let i=0;i<3;i++)panel(i/3,0,(i+1)/3,1,i===1?chalk:vermilion)
  }else if(design===1){
    for(let i=0;i<2;i++)for(let j=0;j<2;j++)panel(i/2,j/2,(i+1)/2,(j+1)/2,i===j?ultramarine:yellow)
  }else if(design===2){
    panel(0,0,.481,1,vermilion)
    b.tri(point(.48,0),point(1,0),point(.48,.5),yellow)
    b.tri(point(.48,1),point(1,1),point(.48,.5),yellow)
  }else{
    b.tri(point(0,0),point(.48,.5),point(1,0),ultramarine)
    b.tri(point(0,1),point(.48,.5),point(1,1),vermilion)
    b.tri(point(0,0),point(0,1),point(.48,.5),chalk)
    b.tri(point(1,0),point(1,1),point(.48,.5),chalk)
  }
}

function pedestal(b) {
  // The timber seat is made of separate radial planks with worn ends.
  const at=(i,r,y)=>[r*Math.sin(i*Math.PI/24),y,r*Math.cos(i*Math.PI/24)]
  const mark=(i,r)=>at(i,r,.017)
  for(let i=0;i<48;i++) {
    const a=at(i,2.34,.509),u=at(i,3.046,.509)
    const v=at(i+.953,3.046,.509),c=at(i+.953,2.34,.509)
    b.quad(a,u,v,c,i%5?wood:base)
    b.quad(u,[u[0],.424,u[2]],[v[0],.424,v[2]],v,i%3?wood:gold)
    // A compass scale set into the setts around the seat.
    b.quad(mark(i,4.06),mark(i,4.46),mark(i+.938,4.46),mark(i+.938,4.06),i%3?iron:base)
    b.quad(mark(i,4.51),mark(i,4.603),mark(i+1,4.603),mark(i+1,4.51),gold)
    if(i%3===0)b.tri(mark(i-.42,4.74),mark(i+.42,4.74),mark(i,i%6?5.03:5.81),i%6?base:shell)
  }
  for(let i=0;i<8;i++){
    b.push(0,0,0,i*Math.PI/4)
    b.box(0,.987,.96,.19,.877,.329,bay)
    b.beam([0,1.216,1.02],[0,.734,1.79],.126,.166,tin)
    b.box(0,.767,1.728,.323,.139,.256,iron)
    b.quad([-.081,.012,3.23],[.081,.012,3.23],[.326,.012,3.81],[-.326,.012,3.81],base)
    b.pop()
  }
  b.rod([0,1.341,0],[0,1.49,0],1.12,gold,12)
  b.rod([0,1.49,0],[0,1.817,0],.737,bay,12)
}

// Someone has chalked out a game in front of the stalls. In place
// of the last number, a little sailboat racing back to the harbour.
function hopscotch(b) {
  const lime={kind:'paint',color:0xe1cdb4}
  const peach={kind:'paint',color:0xe8997d}
  const foam={kind:'paint',color:0x91beb4}
  function write(x,y,k,ink,w,points) {
    for(let i=2;i<points.length;i+=2){
      const u=points[i-2],v=points[i-1],a=points[i],c=points[i+1]
      const m=w/Math.hypot(u-a,v-c),du=(c-v)*m,dv=(u-a)*m
      const pos=(s,t,d)=>[x+s*k+d*du,.016,-y-t*k-d*dv]
      b.quad(pos(u,v,-.52),pos(a,c,-.44),pos(a,c,.6),pos(u,v,.51),ink)
    }
  }
  const digits=[
    [-2,1,0,3,.1,-3],[-2,2,0,3,2,2,2,1,-2,-3,2,-3],[-2,3,2,3,0,0,2,-1,1,-3,-2,-3],
    [1,-3,1,3,-2,-1,2,-1],[2,3,-2,3,-2,0,1,0,2,-1,1,-3,-2,-3],[1,3,-2,0,-2,-2,0,-3,2,-2,1,0,-2,0],
    [-2,3,2,3,-1,-3],[2,2,2,1,-2,-1,-2,-2,0,-3,2,-2,2,-1,-2,1,-2,2,0,3,2,2],[-1,-3,2,1,1,3,-1,3,-2,1,0,0,2,1]
  ]
  let count=0
  for(let i=0;i<6;i++){
    const two=i%2,w=two?.893:.421,v=.837*i
    write(0,v,1,lime,.037,[-w,-.02,w,.018,w-.025,.822,-w,.857,-w,-.023])
    if(two)write(0,v,1,lime,.033,[.032,.01,-.019,.84])
    for(const x of two?[-.441,.458]:[-.01]) {
      write(x,v+.417,.068,[peach,lime,foam][count%3],.049,digits[count++])
    }
  }
  write(0,5.04,1,lime,.04,[-.89,0,-.76,.48,-.46,.831,.119,.94,.623,.73,.878,.23,.89,0])
  write(0,5.13,1,foam,.05,[-.534,.21,-.29,.011,.316,0,.52,.2,-.57,.21])
  write(0,5.13,1,peach,.046,[0,.23,.036,.718,-.333,.246,.31,.27,.07,.54])
}

function mast(p,x,z){
  const top=23.46,spar=15.3
  for(const [r,y0,y1] of [[3.058,0,.503],[2.335,.503,.731],[1.059,.731,1.475],[.267,1.475,top]]) {
    p.solid(x,grade+(y0+y1)*.5,z,2*r,y1-y0,2*r,{r,grip:y1>1.4})
  }
  p.solid(x,grade+spar,z+.284,10.8,.27,.288)
  local(p,x,grade,z,0,Infinity,b=>{
    b.rod([0,0,0],[0,.498,0],3.046,iron,18)
    b.rod([0,.498,0],[0,.729,0],2.34,base,16)
    b.rod([0,.729,0],[0,1.442,0],1.04,sage,10)
    b.rod([0,1.442,0],[0,top,0],.338,wood,8,.164)
    b.rod([-5.4,spar,.284],[5.4,spar,.284],.156,wood,6,.139)
  })
  local(p,x,grade,z,0,177,b=>{
    b.rod([0,top-.34,0],[0,top+.15,0],.315,gold,7)
    for(const y of [2.45,4.79,7.24,10.04,12.65,15.04,18.44,21.64]){
      b.rod([0,y,0],[0,y+.148,0],.403-.007*y,iron,8)
    }
    for(const s of [-1,1]){
      b.beam([s*5.224,spar,.287],[0,21.71,0],.079,.075,halyard)
      b.beam([s*5.224,spar,.287],[s*.851,1.41,.41],.044,.056,halyard)
      b.beam([s*2.66,spar,.287],[s*.713,1.42,.056],.048,.046,soot)
      b.box(s*5.227,spar-.123,.265,.175,.382,.416,bay)
      b.box(s*5.227,spar-.369,.265,.087,.141,.249,gold)
    }
    for(const [s,y,i] of [[-1,14.37,1],[-1,12.08,3],[1,11.51,2],[1,9.49,0],[1,7.24,1]])signal(b,s,y,i)
    // A long swallowtail on the truck.
    b.quad([0,23.32,0],[1.66,23.25,.61],[1.75,22.52,.69],[0,22.05,0],red)
    b.tri([1.66,23.25,.61],[1.72,22.79,.66],[3.47,23.12,1.06],shell)
    b.tri([1.72,22.79,.66],[1.75,22.52,.69],[3.15,22.63,1.14],shell)
  })
  local(p,x,grade,z,0,67,pedestal)
}

export function auction(p) {
  mast(p,43,45)
  local(p,44,grade,64,.18,43,hopscotch)
  for(const [x,z,a,t,count] of [[36,55,.78,2,2],[54,44,-1.1,0,0],[55,58,-1.68,1,1]]){
    stall(p,x,z,a,t)
    if(count)p.parkLife.push({role:'line',x:p.x+x+Math.sin(a)*1.21,z:p.z+z+Math.cos(a)*1.21,
      y:grade,yaw:a+Math.PI,count})
  }
  p.light(36.41,grade+2.316,55.35,5.22,0xffb34f,1.06)
  p.light(54.43,grade+2.281,57.94,5.22,0xff9261,1.15)
  for(const angle of [-.24,.146,1.92]){
    p.parkLife.push({role:'sit',x:p.x+43+2.819*Math.sin(angle),z:p.z+45+2.819*Math.cos(angle),
      y:grade,seatHeight:.509,yaw:angle})
  }
  p.parkLife.push({role:'walk',y:grade,count:3,loop:[
    [40,66],[40.3,53],[35,48],[35,39],[45,37],[51,43],[51,58],[51,66]
  ].map(([x,z])=>[p.x+x,p.z+z])})
  pennants(p,29,47,43,45,-11.81,1.18)
  pennants(p,43,45,62,42,-11.81,1.29)
  pennants(p,29,57,62,65,-10.53,1.81)
}
