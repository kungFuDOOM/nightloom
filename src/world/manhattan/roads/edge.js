import { rng } from '../../batch.js'
import { WALK } from './pavement.js'

const iron={kind:'iron',color:0x414767}
const bronze={kind:'zinc',color:0xd5a46d}
const granite={kind:'stone',color:0x9c8b85}
const paint={kind:'paint',color:0xe6a54c}
const pale={kind:'stone',color:0xb4a497}
const basalt={kind:'stone',color:0x685968}
const top=-17.84,deck=-18.46

function band(b,length,a,c,style) {
  b.quad([0,a[0],a[1]],[length,a[0],a[1]],[length,c[0],c[1]],[0,c[0],c[1]],style)
}

// Stone parapets with a high brass thread. The inner side faces +Z,
// except on the returns down to the waterfront. Avoid a post seam there.
function wall(ctx,make,x,z,length,rotation,bays) {
  const cos=Math.round(Math.cos(rotation)),sin=Math.round(Math.sin(rotation))
  const horizontal=cos!==0
  const cx=x+cos*length/2,cz=z-sin*length/2
  const barrier=(mid,h,w)=>ctx.solid(cx,mid,cz,horizontal?length:w,h,horizontal?w:length,{tag:'rail',grip:false})
  barrier((deck-19.2)/2,deck+19.2,.6)
  barrier((deck+top)/2,top-deck,.14)
  const span=length/bays
  for(let i=0;i<bays;i++){
    const ax=x+cos*i*span,az=z-sin*i*span
    const w=horizontal?span:.6,d=horizontal?.6:span
    const p=make(ax+cos*span/2-w/2,az-sin*span/2-d/2,w,d)
    const start=b=>b.push(ax-p.x,0,az-p.z,rotation)
    p.draw(Infinity,b=>{
      start(b)
      band(b,span,[-19.21,.30],[deck-.09,.30],granite)
      band(b,span,[deck-.09,.30],[deck,.21],pale)
      band(b,span,[deck,.21],[deck,-.24],granite)
      band(b,span,[deck,-.24],[-19.21,-.24],basalt)
      band(b,span,[top-.11,.073],[top,.073],iron)
      band(b,span,[top,.073],[top,-.073],bronze)
      band(b,span,[top,-.073],[top-.11,-.073],iron)
      band(b,span,[top-.11,-.073],[top-.11,.073],iron)
      b.pop()
    })
    p.draw(190,b=>{
      start(b)
      b.box(span/2,deck+.115,0,span,.046,.078,iron)
      b.box(span/2,deck-.19,.311,span,.075,.027,basalt)
      for(let j=0;j<24;j++) {
        const u=(j+.5)*span/24
        b.box(u,deck+.26,0,.13,.52,.15,iron)
        b.box(u,deck+.04,0,.214,.08,.212,bronze)
        b.box(u,deck-.402,.305,.026,.49,.022,basalt)
      }
      b.pop()
    })
    p.draw(64,b=>{
      start(b)
      // Scalloped nickel guards between the taller cast uprights.
      for(let j=0;j<24;j++) {
        const u=(j+.5)*span/24
        b.box(u,deck+.47,0,.195,.097,.191,bronze)
        const end=i===bays-1 && j===23
        if(end)continue
        const mid=u+span/48
        for(const side of [-1,1]){
          b.beam([mid,deck+.156,0],[mid+side*.47,deck+.497,0],.039,.04,iron)
          b.box(mid+side*span/96,deck+.316,0,.045,.367,.055,iron)
        }
        b.box(mid,deck+.319,0,.041,.375,.05,iron)
      }
      b.pop()
    })
  }
}

export function edges(ctx,make) {
  // The curb of the coping is exactly one body radius beyond the soft
  // travel limit. At full stride the player reaches the visible parapet.
  wall(ctx,make,-929.65,-678,594.65,Math.PI/2,6)
  wall(ctx,make,953.65,-1272.65,594.65,-Math.PI/2,6)
  wall(ctx,make,-929.35,-1272.65,1882.7,0,20)
  for(const x of [-929.65,953.65])for(const z of [-678,-1272.65]){
    const p=make(x-.35,z-.35,.7,.7)
    const base=z===-678?WALK:-19.2
    p.solid(.35,base+.776,.35,.648,1.552,.648,{tag:'rail',grip:false})
    p.draw(Infinity,b=>{
      b.box(.35,base+.702,.35,.648,1.404,.648,granite)
      b.box(.35,base+1.475,.35,.698,.154,.698,bronze)
    })
  }
}

// A protected boarding island between the bus and the seaward cycleway.
// The two crossing gaps meet the low noses at either end of this platform.
export function boarding(ctx,make,x) {
  const z=-686.95,half=8.5,depth=.565
  const p=make(x-half,z-depth,half*2,depth*2)
  p.solid(half,WALK-.075,depth,16.42,.15,depth*2,{grip:false,tag:'sidewalk'})
  p.solid(half,WALK-.075,depth,17,.15,.48,{grip:false,tag:'sidewalk'})
  const outline=[[0,.31],[.31,0],[16.69,0],[17,.31],[17,.82],[16.69,1.13],[.31,1.13],[0,.82]]
  p.draw(Infinity,b=>{
    for(let i=0;i<8;i++) {
      const [a,c]=outline[i],[d,e]=outline[(i+1)%8]
      b.tri([half,WALK,depth],[d,WALK,e],[a,WALK,c],pale)
      b.quad([a,WALK,c],[d,WALK,e],[d,-19.2,e],[a,-19.2,c],i%4===1?granite:paint)
    }
  })
  p.draw(105,b=>{
    b.box(8.5,WALK+.004,.116,16.32,.01,.185,paint)
    b.box(8.5,WALK+.003,.997,16.32,.01,.067,basalt)
    for(let i=1;i<9;i++)b.box(.3+i*1.82,WALK+.009,depth,.02,.01,1.13,basalt)
    for(const s of [-1,1]) {
      const px=half+7.91*s
      b.rod([px,WALK,.55],[px,WALK+.023,.55],.198,iron,8)
      b.rod([px,WALK+.021,.55],[px,WALK+.03,.55],.143,bronze,8)
    }
  })
  p.draw(27,b=>{
    const random=rng(x+1014)
    for(let i=0;i<145;i++){
      const x=.32+16.32*random()
      b.quad([x,WALK+.011,.035],[x+.043,WALK+.011,.052],[x+.04,WALK+.011,.12],[x,WALK+.011,.13],random()<.5?bronze:pale)
    }
  })
}
