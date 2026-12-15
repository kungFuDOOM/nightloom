import {rng} from '../../batch.js'
import {deck,frame,iron,line,paint,rail,sides,soda} from './shop.js'
import {quay,slip,stripe} from './quay.js'
import {bench} from './taxi.js'
import {dockTrees} from './grove.js'

const brick={kind:'brick',color:0x904e48}
const cherry={kind:'wood',color:0x9a634e}
const boards={kind:'wood',color:0xc18358}
const bronze=iron(0x54404b), pine=iron(0x306161), mint=paint(0x84a392)
const cap=iron(0x537f77), brass=iron(0xe4aa61)
const paving={kind:'stone',color:0xad826f}

function floorRose(n) {
  const at=(i,r)=>[r*Math.sin(i*Math.PI/8),1.01,r*Math.cos(i*Math.PI/8)]
  for(let i=0;i<16;++i) {
    const a=at(i,5.87),c=at(i+1,5.87)
    n.quad(a,c,at(i+1,6.08),at(i,6.08),i%2===1?bronze:boards)
    const end=at(i,i%4===0?5.6:i%2===0?3.72:2.72)
    n.tri([0,1.01,0],end,at(i-.5,1.97),bronze)
    n.tri([0,1.01,0],end,at(i+.5,1.97),i%2===0?brass:mint)
  }
}

// An open bandstand on the old freight apron. Exposed ribs echo the
// elevated, shallow copper roof above the salvaged oak dance floor.
function bandstand(ctx,b,n) {
  const x=516,z=-157.84
  const {solid,contact}=frame(ctx,x,z,0,'pier')
  b.push(x,deck,z)
  n.push(x,deck,z)
  function ring(lo,hi,r,material,rTop=r,slices=1) {
    b.rod([0,lo,0],[0,hi,0],r,material,24,rTop)
    for(let i=0;i<slices;++i) {
      const height=(hi-lo)/slices, radius=r+(rTop-r)*(i+.5)/slices
      solid(0,deck+lo+(i+.5)*height,0,radius*2,height,radius*2,{r:radius})
    }
  }
  ring(0,.32,9.58,brick)
  ring(.32,.64,8.98,cherry)
  ring(.64,.98,8.41,boards)
  floorRose(n)
  contact(0,deck,0,13.6,13.6,.46)
  ring(6.47,6.88,9.36,pine)
  ring(6.88,7.19,9.61,bronze)
  ring(7.19,7.66,9.66,cap,8.16,4)
  ring(7.66,9.01,8.16,cap,4.06,9)
  ring(9.01,9.82,4.06,cap,1.4,6)
  ring(9.82,10.97,1.44,bronze,1.44)
  ring(10.97,11.28,1.83,mint,1.82)
  ring(11.28,12.41,1.84,pine,.14,4)
  b.rod([0,12.41,0],[0,13.48,0],.119,brass,7,.068)
  const point=(i,h,r)=>[Math.sin(i*Math.PI/6)*r,h,Math.cos(i*Math.PI/6)*r]
  for(let i=0;i<12;++i) {
    const [u,,v]=point(i,.98,7.7)
    b.rod([u,.98,v],[u,6.49,v],.185,pine,6,.15)
    solid(u,deck+3.73,v,.345,5.5,.345,{r:.18})
    n.rod([u,.98,v],[u,1.82,v],.266,bronze,6,.25)
    n.rod([u,1.77,v],[u,1.89,v],.266,brass,6)
    n.rod([u,5.91,v],[u,6.51,v],.18,brass,6,.43)
    for(const s of sides) {
      n.beam([u,5.11,v],point(i+s*.47,6.47,7.42),.111,.16,mint)
      line(n,[u,5.61,v],point(i+s*.48,6.47,7.42),.047,brass)
    }
    b.beam([u,6.31,v],point(i+1,6.31,7.7),.25,.34,pine)
    n.beam(point(i,6.47,8.87),[0,6.47,0],.117,.21,cherry)
    line(n,point(i,7.11,9.68),point(i+1,7.11,9.68),.071,brass)
    line(n,point(i,7.2,9.63),point(i,9.84,1.43),.062,mint)
    line(n,point(i,11.27,1.84),[0,12.46,0],.053,brass)
    const glow=point(i+.5,5.29,7.41)
    line(n,[u,6.02,v],glow,.027,bronze)
    line(n,glow,point(i+1,6.02,7.7),.027,bronze)
    n.rod(glow,[glow[0],4.82,glow[2]],.154,soda,6,.114)
    n.rod(glow,[glow[0],5.17,glow[2]],.118,bronze,6,.236)
    n.beam(point(i,9.94,1.45),point(i,10.87,1.45),.61,.074,soda)
  }
  n.rod([0,6.21,0],[0,6.49,0],.63,bronze,11)
  n.rod([0,6.23,0],[0,5.82,0],.49,soda,10,.36)
  n.pop()
  b.pop()
  ctx.light(x,deck+4.68,z,8.7,0xffac63,.85)
}

function baskets(ctx,b,n) {
  const trees=dockTrees(),random=rng(554201)
  const leaf=[0xc98941,0xae553d,0x753e39,0xd9ac52,0x986346]
  for(let j=0;j<trees.length;j+=2) {
    const [u,v]=trees[j],[a,c]=trees[j+1]
    const x=(u+a)*.5,z=(v+c)*.5
    const length=Math.hypot(a-u,c-v)+4.14
    const yaw=u===a ? Math.PI/2 : 0
    const {solid,contact}=frame(ctx,x,z,yaw,'pier')
    b.push(x,deck,z,yaw)
    n.push(x,deck,z,yaw)
    b.box(0,.23,0,length,.46,4.18,brick)
    b.box(0,.477,0,length-.35,.046,3.88,0x60453f)
    solid(0,deck+.25,0,length,.5,4.18)
    contact(0,deck,0,length*.74,3.77,.38)
    for(const s of sides) {
      n.box(0,.485,s*1.98,length+.08,.089,.42,cherry)
      n.box(s*(length*.5-.16),.475,0,.44,.098,3.65,cherry)
      n.box(0,.502,s*2.13,length+.09,.043,.042,brass)
    }
    // Low grasses along the edges of the beds catch stray ochre light.
    for(let i=0;i<64;++i) {
      const at=(random()-.5)*(length-.74),v=(random()-.5)*3.42
      const h=random()*.48+.14
      const hue=random()<.5?0x7a813f:0xa19652
      n.tri([at-.084,.51,v],[at+.084,.52,v],[at+.19,.49+h,v+.09],hue)
      n.tri([at,.51,v-.07],[at,.51,v+.09],[at-.13,.5+h*.69,v],0x9a7b42)
    }
    for(let i=0;i<43;++i) {
      const u=(random()-.5)*(length+.71),v=(i%2===0?1:-1)*(2.23+random()*1.51)
      n.tri([u-.05,.02,v-.04],[u+.13,.02,v-.06],[u+.06,.03,v+.067],leaf[i%5])
    }
    n.pop()
    b.pop()
  }
}

function promenade(ctx,b,n) {
  for(const [x,z,yaw] of [[540.1,-146.36,Math.PI],[548.42,-146.36,Math.PI],
    [546.68,-156.94,-Math.PI/2],[546.68,-165.59,-Math.PI/2],
    [510,-181.83,Math.PI],[517.35,-181.83,Math.PI]]) bench(ctx,n,x,z,yaw)
  for(const x of [503.14,556.86]) {
    rail(n,x,-186.82,x,-136.39,deck,pine,21)
    ctx.solid(x,deck+.52,-161.605,.095,1.04,50.43,{tag:'pier',grip:false})
    for(const v of [-138.41,-153.71,-179.13]) {
      b.box(x,deck+1.96,v,.18,3.92,.18,bronze)
      n.rod([x,deck+3.93,v],[x,deck+4.67,v],.21,soda,6,.32)
      n.rod([x,deck+4.67,v],[x,deck+4.94,v],.39,pine,6,.08)
      n.box(x,deck+.5,v,.42,1,.43,pine)
      ctx.solid(x,deck+2,v,.23,4,.23,{tag:'pier',grip:false})
    }
  }
  for(const [a,c] of [[503.2,541.56],[546.51,556.8]]) {
    rail(n,a,-186.82,c,-186.82,deck,pine,Math.ceil((c-a)/2.45))
    ctx.solid((a+c)*.5,deck+.52,-186.82,c-a,1.04,.09,{tag:'pier',grip:false})
  }
  for(let i=0;i<16;++i) stripe(n,530,-137-i*3.19,53.91,.037,0x765958)
  for(let i=-8;i<=8;++i) stripe(n,530+i*3.19,-161,.039,49.35,0x8b675a)
  for(const s of sides) stripe(n,530+s*2.71,-161,.39,50.45,0xd8b489)
}

export function park(ctx,b,n,edge=quay) {
  edge(ctx,b,n,502,558,-188,'02',paving)
  slip(ctx,b,n,544,-188)
  bandstand(ctx,b,n)
  baskets(ctx,b,n)
  promenade(ctx,b,n)
}
