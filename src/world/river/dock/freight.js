import {deck,edge,flare,frame,gold,hatch,iron,line,paint,rail,salt,sides,soda,steel,stencil,tar} from './shop.js'
import {bitt,quay,slip,stripe} from './quay.js'
import {rope} from './working.js'
import {ink} from './press.js'

const poppy=paint(0xc44a35), red=paint(0x9b423c), rediron=iron(0x6c383e)
const chalk=paint(0xe3cdaa), rust=iron(0x895341)
const glass={kind:'glass',color:0x4c8193}
const crate=[0xeb5834,0x25788e,0x55678a,0xeaceab,0xb93d39,0x30a09b,0xf69941]
const paper=paint(0xfffaff), sun=paint(0xff9a45), shade=iron(0x3d2236)
const hot={kind:'light',color:0xffbd62,glow:1.43}
const blue={kind:'light',color:0x92d6ea,glow:-1.36}

// Lettering faces out on both cheeks. Local +Z points inland.
function cheek(b,x,y,z,w,h,style,uv) {
  const d=Math.sign(x)*w/2
  b.quad([x,y-h/2,z+d],[x,y-h/2,z-d],[x,y+h/2,z-d],[x,y+h/2,z+d],style,uv)
}

// Inclined box girder. Wrap the plating around the outside and strike a
// narrow tangerine line along the seaward flange. The ends sit in saddles.
function column(b,a,c,w,d,uv){
  const span=Math.hypot(c[2]-a[2],c[1]-a[1])
  const perpendicular=(c[1]-a[1])/span,rise=(a[2]-c[2])/span
  const s=Math.sign(a[0])
  const point=(origin,face,z)=>[
    origin[0]+face*w*s/2,origin[1]+rise*z*d/2,origin[2]+perpendicular*z*d/2
  ]
  for(const q of sides){
    b.quad(point(a,1,q),point(c,1,q),point(c,-1,q),point(a,-1,q),q<0?poppy:shade)
  }
  b.quad(point(a,-1,-1),point(c,-1,-1),point(c,-1,1),point(a,-1,1),rediron)
  b.quad(point(a,1,-1),point(c,1,-1),point(c,1,1),point(a,1,1),paper,uv)
  b.quad(point(a,1.03,-1.04),point(c,1.03,-1.04),point(c,1.03,-.83),point(a,1.03,-.83),sun)
}

function tie(b,a,c,h,style){
  const p=(pt,y)=>[pt[0],pt[1]+y,pt[2]]
  b.quad(p(a,-h*.5),p(c,-h*.5),p(c,h*.5),p(a,h*.5),style)
}

// A bulb within a hood only needs the faces visible from the apron.
function lamp(b,x,y,z,w,d,style) {
  stripe(b,x,z,w,d,style,y-.15)
  for(const s of sides)cheek(b,x+s*w*.5,y,z,d,.33,style)
  b.quad([x-w*.5,y-.15,z+d*.5],[x+w*.5,y-.15,z+d*.5],
    [x+w*.5,y+.15,z+d*.5],[x-w*.5,y+.15,z+d*.5],style)
}

// A vertical maintenance route up the eastern leg. Rungs are flat treads.
// Leave the rail and cage in the close model and a line of gold in the sun.
function ladder(b,n,a,c){
  const point=(t,z,x=0)=>[a[0]+(c[0]-a[0])*t+x,a[1]+(c[1]-a[1])*t,a[2]+(c[2]-a[2])*t+z]
  const rungs=Math.floor((c[1]-a[1])/.36)
  for(const s of sides)line(b,point(0,s*.37),point(1,s*.37),.052,gold)
  for(let i=0;i<rungs;i++){
    const t=i/rungs
    tie(n,point(t,-.37),point(t,.37),.065,edge)
    if(i%9===0){
      for(const s of sides)line(n,point(t,s*.37),point(t,s*.37,-.42),.062,steel)
    }
    if(i%5===0&&i>6) {
      const hoop=[point(t,-.46,-.18),point(t,-.46,.39),point(t,-.25,.66),
        point(t,.25,.66),point(t,.46,.39),point(t,.46,-.18)]
      for(let j=1;j<hoop.length;j++)tie(n,hoop[j-1],hoop[j],.09,rediron)
    }
  }
  for(const s of sides)line(n,point(10/rungs,s*.25,.66),point(1,s*.25,.66),.039,steel)
}

// The corrugation, chipped paint and door hardware stay legible through
// the approach. Save the actual projecting rods and fittings for on foot.
function boxcar(ctx,b,n,x,z,colors,base=deck,long=false,neighbors=[]) {
  const w=2.5,h=2.58,d=long?12.16:6.08
  const top=base+colors.length*h
  ctx.solid(x,(base+top)*.5,z,w,top-base,d,{tag:'pier'})
  ctx.contact(x,base,z,w*1.1,d*.71,.56)
  const back=z-d*.5,front=z+d*.5,left=x-1.25,right=x+1.25
  for(let j=0;j<colors.length;++j) {
    const y=base+j*h,t=y+h,id=colors[j],color=paint(crate[id])
    const q=Math.abs((x*31+j*17+z)|0)
    for(const s of sides) {
      const u=x+s*1.25,a=z+s*d*.5,c=z-s*d*.5
      const enclosed=neighbors.some(([p,v,stack])=>v===z && Math.abs(x+s*2.67-p)<.2 && stack.length>j)
      const panel={...(long?paper:color),ao:enclosed ? .47 : j<colors.length-1 ? .86 : 1.08}
      b.quad([u,y,a],[u,y,c],[u,t,c],[u,t,a],panel,long?ink['side'+id]:ink.short)
      if(enclosed) continue
      if(j===colors.length-1)n.box(x+s*1.216,t-.039,z,.093,.113,d+.035,{...color,ao:.71})
      for(const e of sides){
        const v=z+e*(d*.5-.09)
        n.quad([u+s*.014,t-.2,v-.11],[u+s*.014,t-.2,v+.11],
          [u+s*.014,t,v+.11],[u+s*.014,t,v-.11],q%3?steel:gold)
      }
    }
    b.quad([left,y,front],[right,y,front],[right,t,front],[left,t,front],color,ink['door'+q%4])
    b.quad([right,y,back],[left,y,back],[left,t,back],[right,t,back],color,ink.end)
    if(j===colors.length-1) {
      b.quad([left,t,front],[right,t,front],[right,t,back],[left,t,back],{...color,ao:1.16},ink.lid)
    }
    if(base!==deck&&j===0){
      b.quad([left,y,back],[right,y,back],[right,y,front],[left,y,front],{...color,ao:.47},ink.lid)
    }
    for(const shift of [-.96,-.33,.33,.96]) {
      const u=x+shift
      n.quad([u-.022,y+.09,front+.06],[u+.022,y+.09,front+.06],
        [u+.022,t-.12,front+.06],[u-.022,t-.12,front+.06],edge)
    }
    n.quad([x-.99,y+.63,front+.077],[x+.99,y+.63,front+.077],[x+.99,y+.69,front+.077],[x-.99,y+.69,front+.077],steel)
    n.quad([x+.44,t-.65,front+.056],[x+.79,t-.65,front+.056],[x+.79,t-.33,front+.056],[x+.44,t-.33,front+.056],q%3===0?gold:salt)
    // The paper clearance stamp tears where the corner catches under tape.
    for(let i=0;i<3;i++){
      const u=x+.48,v=t-.408-i*.064,w=i===1?.16:.25
      n.quad([u,v,front+.066],[u+w,v,front+.066],[u+w,v-.026,front+.066],[u,v-.026,front+.066],tar)
    }
    if(q%3)n.tri([x+.68,t-.63,front+.074],[x+.78,t-.51,front+.074],[x+.768,t-.63,front+.118],poppy)
    if(q%2===1) stencil(n,String(q%90+10),x-.66,t-.46,front+.08,.35,salt)
  }
}

function gantry(ctx,b,n) {
  const x=-350,z=-174
  const {solid,shaft}=frame(ctx,x,z)
  b.push(x,0,z)
  n.push(x,0,z)
  ladder(b,n,[7.55,deck+.6,14.91],[5.82,12.22,8.23])
  ladder(b,n,[5.64,13.31,-8.18],[5.64,38.59,-5.65])
  for(const s of sides) {
    const u=6.52*s,v=s*4.83
    // Bogies and undercarriages straddling the freight lane.
    n.box(u,deck+.018,0,.41,.035,68,tar)
    n.box(u,deck+.055,0,.149,.09,68,edge)
    b.box(u,deck+2,0,1.51,1.61,35,rediron)
    cheek(b,u+s*.79,deck+2,0,34.97,1.58,paper,ink.sole)
    solid(u,deck+2,0,1.51,1.61,35)
    n.box(u,deck+2.62,0,1.67,.14,35.22,poppy)
    for(const q of sides) {
      const p=q*14.4
      const a=[u,deck+2.42,p],c=[v,11.46,q*8.41]
      b.box(u,deck+.79,p,1.78,1.09,6.86,rediron)
      solid(u,deck+.69,p,1.78,1.38,6.86)
      for(let j=-2;j<=2;++j) {
        const at=p+j*1.27
        n.rod([u-.91,deck+.6,at],[u+.91,deck+.6,at],.596,tar,8)
        n.rod([u-.96,deck+.6,at],[u+.96,deck+.6,at],.34,steel,7)
      }
      column(b,a,c,1.4,2.16,ink.leg)
      shaft(a,c,1.39,2.12,.42)
      for(const f of sides) {
        n.beam([u+s*.68,a[1],p+f*1.06],[v+s*.68,c[1],c[2]+f*1.06],.19,.29,poppy,[0,0,1])
      }
      b.beam([u,-15.81,p],[v,11.19,q*1.44],.56,.87,poppy)
      b.beam([u,-15.81,p],[v,11.19,q*16.64],.47,.52,rediron)
      b.box(u,deck+2.88,p,1.78,.83,2.66,gold)
      n.box((u+v)*.5,-5,p*.83,1.92,.36,2.62,poppy)
      n.box(u,deck+1.92,p+q*3.11,1.24,.94,.046,tar)
      n.push(u,deck+1.92,p+q*3.19,q<0?Math.PI:0)
      hatch(n,0,0,0,1.16,.91,3)
      n.pop()
    }
    // Corner beams under the catwalks, and twin kingposts staying the jib.
    b.box(v,12.25,0,1.64,2.82,68.4,rediron)
    solid(v,12.25,0,1.64,2.82,68.4)
    cheek(b,v+s*.84,12.33,0,68.38,2.58,paper,ink.boom)
    b.box(v,11.03,0,1.76,.32,68.75,shade)
    b.box(v,13.59,0,1.87,.21,68.71,sun)
    n.box(v,13.67,0,.25,.15,68.6,steel)
    b.box(v+1.21*s,12.16,0,.85,.19,68,shade)
    rail(n,v+1.59*s,-33.9,v+1.59*s,33.9,12.26,chalk,24)
    for(let j=-32;j<=32;j+=3.2) {
      n.box(v+s*.846,12.2,j,.15,2.51,.22,poppy)
      n.beam([v+s*.73,11.14,j],[v+s*1.62,12.11,j],.134,.15,rediron)
    }
    // Bunched festoon cable returning power to the travelling carriage.
    for(let i=0;i<7;i++) {
      const p=17.5+i*2.08
      rope(n,[v+s*.42,10.98,p],[v+s*.42,10.98,p+2.08],1.04+.29*Math.sin(i*.78),.059,tar,4)
    }
    const head=[v,39.15,-5.65]
    column(b,[v,13.31,-8.18],head,.96,1.65,ink.mast)
    shaft([v,13.31,-8.18],head,.96,1.65)
    b.beam([v,13.51,7.09],head,.72,.89,rediron)
    shaft([v,13.51,7.09],head,.72,.89,.38)
    b.beam([v,31.98,-6.36],head,1.09,1.79,chalk,[0,0,1])
    // Two work platforms and the knee brace of the kingpost.
    for(const t of [.34,.71]) {
      const y=13.31+25.84*t,p=-8.18+2.53*t,q=7.09-12.74*t
      b.box(v,y,p,2.13,.41,3.16,shade)
      cheek(b,v+s*1.08,y+.12,p,3.16,.22,sun)
      tie(b,[v,y,p],[v,y,q],.31,red)
      tie(b,[v,y,p],[v,y+3.73,q-1.83],.39,poppy)
      rail(n,v+s*1.04,p-1.48,v+s*1.04,p+1.48,y+.21,gold,2)
    }
    for(const q of sides) {
      for(const p of [21,33]) line(b,head,[v,13.56,q*p],.112,p===33?tar:steel)
      b.box(v,13.07,33.42*q,1.91,2.84,1.91,chalk)
      b.box(v,14.67,33.42*q,.45,.42,.49,flare)
      b.box(v,11.1,33.42*q,1.91,.66,1.95,shade)
      lamp(b,v,10.67,33.42*q,1.26,1.33,hot)
      ctx.glow?.(x+v,10.64,z+33.42*q,8,0xffac66,.96)
    }
    b.box(v,39.28,-5.68,1.69,1.84,2.46,poppy)
    b.box(v,40.48,-5.67,.54,.55,.52,flare)
    b.box(v,38.63,-5.67,2.46,.56,3.13,shade)
    cheek(b,v+s*.86,39.5,-5.68,2.34,1.19,salt,ink.mark)
  }
  b.box(0,39.54,-5.71,11.42,1.61,1.28,red)
  solid(0,39.54,-5.71,11.42,1.61,1.28)
  n.box(0,40.22,-5.72,11.91,.24,1.41,chalk)
  rail(n,-5.8,-5.15,5.8,-5.15,40.35,gold,6)
  for(const s of sides) {
    b.box(0,12,s*33.61,10.91,1.59,1.05,red)
    solid(0,12,s*33.61,10.91,1.59,1.05)
    b.box(0,9.38,s*8.51,10.4,2.97,1.74,red)
    solid(0,9.38,s*8.51,10.4,2.97,1.74)
    n.box(0,8.07,s*8.51,10.62,.46,2,rediron)
    n.box(0,10.83,s*8.51,11.81,.35,2.39,poppy)
    for(const q of sides) {
      b.beam([q*5.21,4.13,s*9.73],[q*1.12,8.83,s*8.8],.65,.61,poppy)
      n.box(q*4.69,7.69,s*8.51,1.42,.52,2.18,steel)
      lamp(b,q*4.69,7.38,s*8.51,1.28,1.61,hot)
    }
    n.push(0,9.37,s*9.47,s<0?Math.PI:0)
    stencil(n,'12',0,.06,0,1.73,salt)
    n.pop()
  }

  // Machinery house at the back, high operator's cab and travelling spreader.
  b.box(0,16.08,23.32,10.02,4.83,11.7,sun)
  solid(0,16.08,23.32,10.02,4.83,11.7)
  b.box(0,18.49,23.32,10.6,.48,12,shade)
  b.box(0,16.3,23.34,10.04,1.43,11.8,0x193048)
  for(let j=-3;j<=3;++j) b.quad([j*1.18-.49,15.73,29.27],[j*1.18+.49,15.73,29.27],
    [j*1.18+.49,16.77,29.27],[j*1.18-.49,16.77,29.27],j%3===0?hot:glass)
  for(const s of sides){
    cheek(b,5.063*s,15.98,23.32,11.69,4.57,paper,ink.works)
    for(let j=0;j<12;j++){
      const p=23.32+s*(5.19-j*.956)
      const pane=[glass,blue,hot,hot,steel,glass,glass,hot,blue,hot,steel,glass][j]
      cheek(b,5.09*s,16.19,p,.72,1.41,pane)
      cheek(n,5.11*s,j%3===2?16.51:16.38,p,.73,.09,shade)
      if(j%4===2)cheek(n,5.12*s,15.59,p+.09,.44,.27,shade)
    }
    rail(n,5.21*s,17.35,5.21*s,29.23,18.73,chalk,5)
    b.box(s*4.91,19.05,17.73,.44,.76,.45,tar)
    b.box(s*4.91,19.54,17.73,.4,.33,.38,flare)
  }
  b.box(2.7,19.29,24.64,3.21,1.32,4.2,steel)
  cheek(b,4.328,19.29,24.64,4.18,1.29,chalk,ink.vent)
  b.box(2.69,20.51,25.73,1.15,1.17,1.32,shade)
  b.box(2.69,21.17,25.73,1.42,.22,1.59,rust)
  line(b,[-4.39,18.64,25.77],[-4.39,22.11,25.77],.08,steel)
  line(n,[-4.97,21.78,25.77],[-3.81,21.78,25.77],.05,steel)
  ctx.glow?.(x+5.5,16.1,z+23,11,0xffbc70,1.12)
  ctx.glow?.(x+3.37,9.1,z-18,8,0xffba6b,1.4)
  solid(2.7,19.29,24.64,3.21,1.32,4.2)
  rail(n,-5.1,29.13,5.1,29.13,18.72,chalk,6)
  b.box(0,14.43,-18.24,10.21,1.52,6.55,poppy)
  solid(0,14.43,-18.24,10.21,1.52,6.55)
  b.box(3.28,9.26,-18.07,2.82,3.74,3.68,chalk)
  solid(3.28,9.26,-18.07,2.82,3.74,3.68)
  b.box(3.28,9.31,-18.07,2.91,1.93,3.75,0x192541)
  for(let i=-1;i<=1;i++)cheek(b,4.77,9.19,-18.07+i*1.17,1.03,1.38,i===0?hot:glass)
  b.box(3.31,10.11,-18.1,3.12,.39,3.92,rediron)
  b.box(0,14.33,-18.13,10.46,.33,6.82,chalk)
  b.box(0,15.84,-18.2,6.14,1.43,4.08,shade)
  b.box(0,16.59,-18.2,6.41,.23,4.36,sun)
  for(const s of sides){
    cheek(b,s*3.11,15.88,-18.2,4.04,1.15,paper,ink.vent)
    b.box(s*4.41,14.98,-18.2,.74,.67,1.27,steel)
  }
  for(const u of [-1.28,1.28]) {
    for(const q of sides) {
      line(b,[u,14,-18.24+q*2.96],[u,-8.18,-18.24+q*2.82],.078,tar)
      line(b,[u,14,-18.24-q*2.78],[u,-8.18,-18.24+q*2.82],.069,steel)
    }
    n.box(u,-8.04,-18.24,.33,.36,6.46,tar)
  }
  b.box(0,-8.35,-18.24,2.88,.57,6.51,gold)
  solid(0,-8.35,-18.24,2.88,.57,6.51)
  n.pop()
  b.pop()
  boxcar(ctx,b,n,x,z-18.24,[5],-11.22)
}

function derrick(ctx,b,n) {
  const x=-298,z=-185.7,yaw=-.45
  const {solid,shaft}=frame(ctx,x,z,yaw)
  b.push(x,0,z,yaw)
  n.push(x,0,z,yaw)
  b.box(0,deck+.88,0,8.5,1.76,8.5,steel)
  solid(0,deck+.88,0,8.5,1.76,8.5)
  for(let i=0;i<6;++i) {
    const h=1.76*(6-i)/7,v=4.44+i*.38
    n.box(0,deck+h*.5,v,1.72,h,.38,rediron)
    solid(0,deck+h*.5,v,1.72,h,.38)
    stripe(n,0,v+.13,1.69,.111,chalk,deck+h+.018)
  }
  for(const s of sides) {
    line(n,[s*.79,deck+1.5,4.43],[s*.79,deck+2.52,4.43],.042,steel)
    line(n,[s*.79,deck+.21,6.34],[s*.79,deck+1.23,6.34],.042,steel)
    line(n,[s*.79,deck+2.52,4.43],[s*.79,deck+1.23,6.34],.054,gold)
  }
  b.rod([0,deck+1.73,0],[0,-8.82,0],3.41,poppy,14,2.87,false)
  solid(0,-13.1,0,6.14,8.56,6.14,{r:3.09})
  b.rod([0,-9.43,0],[0,-9.07,0],3.56,tar,14)
  for(const y of [-16.98,-15.6,-10.4]) {
    const r=3.15-(y+12)*.061
    const band=y===-15.6?b:n
    band.rod([0,y,0],[0,y+.31,0],r+.11,y===-15.6?gold:rediron,14,r+.12,false)
  }
  n.box(0,-15.87,3.39,1.39,2.83,.39,rediron)
  n.box(0,-15.91,3.65,1.17,2.73,.14,steel)
  n.box(-.41,-15.93,3.75,.17,.39,.081,tar)
  n.box(0,-14.29,3.45,1.22,.3,.61,rediron)
  b.box(0,-14.38,3.8,.95,.24,.23,hot)
  ctx.light?.(x-1.84,-14.42,z+3.77,5.1,0xffad52,.91)
  ctx.glow?.(x+1.03,-5.43,z+6.67,8,0xffa748,1.13)
  solid(0,-15.85,3.46,1.34,2.83,.46,{grip:false})
  b.box(0,-8.37,1.46,7.13,1.28,12.51,shade)
  for(const s of sides)cheek(b,s*3.596,-8.01,1.46,12.48,.39,sun)
  solid(0,-8.37,1.46,7.13,1.28,12.51)
  b.box(0,-5.31,2.97,6.1,4.85,8.36,red)
  solid(0,-5.31,2.97,6.1,4.85,8.36)
  b.box(-2.31,-5.46,-2.57,2.17,4.17,3.25,chalk)
  solid(-2.31,-5.46,-2.57,2.17,4.17,3.25)
  b.box(-2.31,-4.81,-2.59,2.34,1.98,3.43,glass)
  b.box(0,-3.14,2.92,6.61,.55,8.91,chalk)
  b.box(-2.31,-3.45,-2.64,2.56,.31,3.61,shade)
  cheek(b,-3.51,-4.83,-2.5,.99,1.52,hot)
  b.quad([-1.44,-5.37,-4.34],[-3.15,-5.37,-4.34],[-3.15,-4.15,-4.34],[-1.44,-4.15,-4.34],blue)
  n.box(0,-5.43,7.18,5.8,3.41,.28,rediron)
  for(let i=0;i<5;++i) n.box(0,i*.51-6.4,7.39,5.21,.15,.19,red)
  b.quad([-2.81,-6.81,7.516],[2.81,-6.81,7.516],[2.81,-3.76,7.516],[-2.81,-3.76,7.516],paper,ink.drum)
  rail(n,-3.52,-.39,-3.52,7.63,-7.73,gold,5)
  rail(n,3.52,-4.74,3.52,7.63,-7.73,gold,6)
  // Short service ladder from the hatch to the slewing ring.
  for(const u of [-.54,.54])line(n,[u,-14.05,3.15],[u,-9.71,2.95],.057,steel)
  for(let j=0;j<12;j++) {
    const p=3.15-j*.016,y=-13.96+j*.366
    n.quad([-.55,y,p],[.55,y,p],[.55,y+.081,p],[-.55,y+.081,p],j%5?edge:gold)
  }
  // The heel pin sits in a saddle in front of the machinery house.
  b.box(0,-6.43,-3.02,2.31,2.61,1.93,rediron)
  solid(0,-6.43,-3.02,2.31,2.61,1.93)
  b.rod([-1.24,-5.42,-3.02],[1.24,-5.42,-3.02],1.03,red,10)
  n.rod([-1.29,-5.42,-3.02],[1.29,-5.42,-3.02],.59,gold,10)
  const end=[0,23.87,-24.08]
  // Continuous runners inside the flanges support the return cable.
  for(const q of sides) {
    b.beam([0,-5.42+q*.61,-3.02+q*.841],[0,23.86+q*.61,-23.96+q*.841],.24,.19,rediron,[0,0,1])
  }
  for(const s of sides) {
    column(b,[s*2.51,-2.95,.01],[s*1.79,15.6,4.53],.56,.92,ink.leg)
    shaft([s*2.51,-2.95,.01],[s*1.79,15.6,4.53],.56,.92,.31)
    b.beam([s*2.61,-2.97,6.54],[s*1.79,15.61,4.5],.54,.93,rediron,[0,0,1])
    shaft([s*2.61,-2.97,6.54],[s*1.79,15.61,4.5],.54,.93)
    line(b,[s*1.79,15.61,4.5],[s*.78,23.98,-23.84],.119,tar)
    line(b,[s*1.79,15.61,4.5],[s*.77,13.47,-15.22],.09,steel)
    for(let i=0;i<5;i++){
      const p=j=>{
        const t=j/6
        return [s*(2.56-.77*t),-2.95+18.56*t,j%2?6.54-2.04*t:.01+4.52*t]
      }
      tie(b,p(i),p(i+1),.46,i%2?sun:red)
    }
    n.box(s*3.094,-5.41,2.48,.14,2.67,5.62,rediron)
    cheek(b,s*3.185,-5.41,2.47,5.67,2.77,paper,ink.winch)
    cheek(b,s*3.13,-5.21,5.99,1.53,1.99,shade)
    cheek(b,s*3.158,-5.21,5.99,1.27,1.56,s===1?hot:glass)
    cheek(b,s*3.172,-4.88,5.99,1.28,.14,tar)
    const knot=(i,q)=>[s*(1.03-i*.019),-5.42+i*2.44+q*.61,-3.02-i*1.745+q*.841]
    // The straight flanges run through the lattice without internal caps.
    for(const f of sides) {
      b.beam(knot(0,f),knot(10,f),.29,.34,f===1?sun:shade,[0,0,1])
      b.beam(knot(10,f),knot(12,f),.29,.34,chalk,[0,0,1])
    }
    for(let j=0;j<12;++j) {
      const d=j%2 ? 1 : -1
      b.beam(knot(j,d),knot(j+1,-d),.23,.24,j>9?chalk:poppy)
      n.beam(knot(j,1),knot(j,-1),.134,.139,j>9 ? chalk : red)
      if(s===1) {
        const [u,y,v]=knot(j,d)
        n.beam([u,y,v],[-u,y,v],.23,.26,red)
      }
    }
  }
  shaft([0,-5.42,-3.02],end,1.85,1.84,.31)
  b.box(0,15.61,4.5,4.79,1.48,2.25,sun)
  b.box(0,14.97,4.5,4.96,.37,2.41,shade)
  solid(0,15.61,4.5,4.79,1.48,2.25)
  b.box(0,end[1],end[2],2.45,2.21,2.76,poppy)
  solid(0,end[1],end[2],2.45,2.21,2.76)
  for(const s of sides) {
    b.box(s*.94,25.1,end[2],.38,.59,.4,flare)
    b.box(s*1.85,16.54,4.48,.31,.42,.35,flare)
    b.rod([s*1.21,23.73,end[2]],[s*1.39,23.73,end[2]],.91,tar,7)
    n.rod([s*1.37,23.73,end[2]],[s*1.46,23.73,end[2]],.56,gold,9)
    line(b,[s*.46,23,end[2]-.77],[s*.18,3,end[2]-.77],.078,tar)
  }
  b.box(0,25.01,end[2],2.83,.33,3.16,sun)
  b.box(0,3,end[2]-.77,.91,1.05,.91,gold)
  b.box(0,2.67,end[2]-.77,.95,.26,.96,shade)
  n.line([[0,2.57,end[2]-.77],[0,2.24,end[2]-.77],[0,2.15,end[2]-1.09],[0,2.37,end[2]-1.21]],.089,tar,4)
  n.pop()
  b.pop()
}

function tractor(ctx,b,n) {
  const x=-327.1,z=-164.29
  b.push(x,deck,z)
  n.push(x,deck,z)
  b.box(0,.73,0,1.68,1.12,2.79,gold)
  b.box(0,1.98,.11,1.52,1.58,1.61,tar)
  n.box(0,2.18,.1,1.56,.85,1.69,glass)
  n.box(0,2.78,.1,1.72,.24,1.87,gold)
  n.box(.56,2.97,.8,.17,.23,.19,flare)
  n.box(0,.41,1.46,1.75,.29,.18,tar)
  n.box(0,.72,1.43,1.51,.28,.11,rediron)
  hatch(n,0,.72,1.53,1.46,.28,5,1,gold)
  n.box(0,1.07,1.44,.62,.26,.095,steel)
  n.box(0,1.07,1.5,.55,.16,.068,tar)
  n.box(0,1.29,1.17,1.65,.16,.66,red)
  n.box(0,1.81,1.01,1.49,.12,.16,tar)
  n.quad([-.61,1.91,.97],[-.28,1.91,.97],[.13,2.52,.97],[-.18,2.52,.97],0x80a4aa)
  n.beam([-.36,1.77,1.07],[.17,2.43,1.07],.026,.034,tar)
  n.rod([-.67,1.27,1.18],[-.67,2.7,1.18],.066,tar,6)
  n.rod([-.67,2.69,1.18],[-.67,2.82,1.29],.067,tar,6)
  ctx.solid(x,deck+1.42,z,1.68,2.84,2.79,{tag:'pier'})
  ctx.contact(x,deck,z,2.36,2.85,.49)
  for(const s of sides) {
    for(const q of sides) {
      n.rod([s*.61,.43,q*.92],[s*1.03,.43,q*.92],.43,tar,10)
      n.rod([s*.9,.43,q*.92],[s*1.08,.43,q*.92],.23,rust,9)
      n.box(s*.88,.98,q*.92,.39,.1,.87,gold)
      n.box(s*.71,2,q*.71+.1,.13,1.41,.11,tar)
    }
    b.box(s*.46,1.73,-1.5,.18,3.21,.22,steel)
    n.box(s*.46,.14,-2.24,.15,.09,1.49,tar)
    n.box(s*.54,1.09,1.4,.27,.19,.12,soda)
    n.box(s*.77,1.59,.13,.12,.29,1.74,gold)
    n.box(s*.85,1.57,.58,.091,.063,.22,tar)
    n.box(s*.91,.42,.04,.39,.12,.68,steel)
    line(n,[s*.29,.33,-1.61],[s*.29,3.28,-1.61],.053,edge)
    line(n,[s*.62,.36,-1.34],[s*.62,1.67,-1.49],.067,rediron)
  }
  n.box(0,3.27,-1.5,1.08,.2,.21,tar)
  ctx.solid(x,deck+1.74,z-1.5,1.09,3.28,.26,{tag:'pier'})
  for(const i of [-1,0,1]) {
    n.box(i*.53,.286,-2.42,.16,.19,1.08,rust)
    n.box(0,.407,-2.42+i*.379,1.22,.055,.32,0xb99269)
  }
  ctx.solid(x,deck+.25,z-2.42,1.22,.399,1.12,{tag:'pier',grip:false})
  n.pop()
  b.pop()
}

// A spent tyre on a double sling. Each fall takes a turn around a
// bitt before running over the coping; the tyre rests against the wall.
function sling(n,x,drop) {
  const cord={kind:'cloth',color:0xd19c69}
  n.push(x,deck,-207.73)
  // A bevel catches the light along the worn outer shoulder.
  const profile=[[.68,-1.29],[.68,-1.52],[.585,-1.61],[.375,-1.61],[.375,-1.29]]
  function point(i,j) {
    const [r,z]=profile[j],a=i*Math.PI/6
    return [r*Math.cos(a),r*Math.sin(a)-drop,z]
  }
  for(let i=0;i<12;i++)for(let j=0;j<4;j++){
    n.quad(point(i,j),point(i,j+1),point(i+1,j+1),point(i+1,j),j===1?0x484050:tar)
  }
  for(const s of sides) {
    const wrap=(i,j)=>{
      const a=i*Math.PI/4,t=j*2*Math.PI/3,r=.14+.056*Math.cos(t)
      return [s*(.185+r*Math.sin(a)),.136+i*.016+.056*Math.sin(t),-r*Math.cos(a)]
    }
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      n.quad(wrap(i,j),wrap(i+1,j),wrap(i+1,j+1),wrap(i,j+1),cord)
    }
    n.tri(wrap(0,0),wrap(0,1),wrap(0,2),cord)
    const lip=[s*.255,.037,-1.304]
    line(n,[s*.185,.264,-.114],lip,.046,cord)
    n.line([lip,[s*.26,.009,-1.36],[s*.23,-drop+.59,-1.64],
      [s*.18,-drop+.29,-1.643],[s*.18,-drop+.29,-1.44],[s*.23,-drop+.43,-1.44]],.046,cord,3)
  }
  n.pop()
}

function bays(ctx,b,n) {
  const stacks=[
    [-367.3,-148.3,[1,3,4]],[-364.62,-148.3,[4,2]],[-361.97,-148.3,[3]],
    [-367.3,-161.6,[6]],[-364.62,-161.6,[3,5]],[-361.97,-161.6,[2,0]],
    [-337.24,-149.92,[0,1]],[-334.53,-149.92,[6]],[-331.87,-149.92,[3,4]],
    [-315.3,-157.84,[3,1]],[-312.65,-157.84,[4]],
    [-323.91,-190.11,[2,1,5]],[-321.23,-190.11,[3,4]],[-318.55,-190.11,[4,2]],
    [-300.05,-147.9,[3,6]],[-297.44,-147.9,[1]]
  ]
  for (const [x,z,colors] of stacks) boxcar(ctx,b,n,x,z,colors,deck,true,stacks)
  for(const [x,z,colors] of [
    [-350,-158.2,[4]],[-350,-192.24,[1,0]],[-334.53,-192.26,[0]],[-327.09,-171.67,[3]],[-290.54,-199.85,[3,0]]
  ]) boxcar(ctx,b,n,x,z,colors)
  for (const x of [-365,-330,-308,-288]) bitt(ctx,n,x,-207.73)
  sling(n,-365,1.52)
  sling(n,-308,1.81)
  tractor(ctx,b,n)
  // Crossing lamps. Slack feeders run down to a terminal at each post.
  for(const x of [-339.3,-306.1]) {
    const z=-170.3
    b.box(x,-9.6,z,.26,18.91,.26,steel)
    ctx.solid(x,-9.6,z,.26,18.91,.26,{tag:'pier'})
    n.box(x,deck+.87,z,1.28,1.74,1.21,rust)
    ctx.solid(x,deck+.87,z,1.28,1.74,1.21,{tag:'pier'})
    b.box(x,-.18,z,4.15,.47,.65,tar)
    const tungsten=x<-320
    const tint=tungsten?0xffad63:0xa1defc
    ctx.light?.(x,-2.3,z,24,tint,1.97)
    ctx.glow?.(x,-.6,z,12,tint,1.82)
    ctx.glow?.(x,-17,z,13,tint,.86)
    for(const s of [-1,0,1]) {
      n.box(x+1.49*s,-.43,z,1.25,.58,.83,steel)
      lamp(b,x+1.49*s,-.61,z,1.14,.96,tungsten?hot:blue)
      n.quad([x+1.49*s-.55,-.41,z-.49],[x+1.49*s+.55,-.41,z-.49],
        [x+1.49*s+.55,-.71,z-.49],[x+1.49*s-.55,-.71,z-.49],tungsten?hot:blue)
    }
  }
  rope(b,[-339.3,-.26,-170.3],[-306.1,-.26,-170.3],2.74,.062,tar,6)
}

export function freight(ctx,b,n,edge=quay) {
  edge(ctx,b,n,-375,-281,-209,'12',undefined,ink)
  slip(ctx,b,n,-375,-181,Math.PI/2,true)
  slip(ctx,b,n,-281,-155,-Math.PI/2,true)
  gantry(ctx,b,n)
  derrick(ctx,b,n)
  bays(ctx,b,n)
}
