import { rng } from '../../batch.js'
import { Site,coat,black,ink,iron,steel,brass,stone,granite,tar,pine,shade,flat,pane,stripe,arc,
  oval } from './kit.js'
import { piers,stairs,wharfTrees } from './layout.js'
import { seawall,stairsAt,guard,ringBuoy,bollard } from './quay.js'
import { seat,lantern,bed,basket,grate,routeMap } from './furniture.js'
import { plate } from './press.js'

const curb=coat(0x9c8b85,'stone')
const gravel=coat(0x857379,'stone')
const pavers=coat(0x967d73,'stone')
const bay=coat(0x557070,'asphalt')
const channel=coat(0x735760,'brick')
const inlay=coat(0xbb8e69,'zinc')
const leaf=coat(0xd79352,'leaf')

function gate(p){
  const blue=coat(0x414767,'iron')
  p.solid(0,.605,0,16,1.21,.6,{grip:false})
  p.draw(Infinity,b=>{
    b.box(0,.294,0,16,.588,.6,curb)
    b.box(0,1.16,0,16,.098,.093,blue)
  })
  p.draw(124,b=>{
    b.box(0,.531,0,16,.11,.649,stone)
    for(let i=0;i<9;i++)b.box(-7.91+i*1.979,.889,0,.096,.612,.097,blue)
    b.box(0,1.198,0,16,.04,.124,inlay)
    for(let i=0;i<48;i++)pane(b,-7.89+i*.333,.858,0,.047,.581,blue)
  })
}

// The long inlay is set out from one datum so that waves, slab cuts and
// the drainage run meet cleanly even where the stream changes detail.
function pave(p,x){
  const i=Math.round((x+908)/80)
  const freight=x>=-108&&x<=52
  p.solid(0,-3.975,-8,80,7.95,16)
  p.draw(Infinity,b=>{
    flat(b,0,0,-8,80,16,x< -508?curb:x< -108?pavers:freight?gravel:curb)
    flat(b,0,.035,-12.71,80,2.22,freight?tar:bay)
  })
  seawall(p,80,i*319+130)
  p.draw(295,b=>{
    flat(b,0,.028,-.46,80,.92,stone)
    flat(b,0,.021,-15.73,80,.54,granite)
    flat(b,0,.028,-15.44,80,.065,inlay)
    flat(b,0,.048,-11.54,80,.116,inlay)
    flat(b,0,.048,-13.876,80,.116,inlay)
    // Bronze line undulates along the river side of the walking path.
    const path=(u,k)=>-5.9+k+.39*Math.sin((x+u)*Math.PI/20)
    for(let j=-40;j<40;j+=2.5){
      const a=path(j,0),z=path(j+2.5,0)
      b.quad([j,.027,a+.155],[j+2.5,.027,z+.155],[j+2.5,.027,z-.155],[j,.027,a-.155],freight?granite:channel)
      b.quad([j,.033,a+.041],[j+2.5,.033,z+.041],[j+2.5,.033,z-.041],[j,.033,a-.041],inlay)
    }
    for(let k=-40;k<40;k+=5){
      flat(b,k+.63,.048,-12.716,1.26,.075,stone)
      flat(b,k,.022,-7.96,.039,7.12,granite)
    }
  })
  p.draw(63,b=>{
    const r=rng(i+1108)
    for(const z of [-1,-1.37,-3.19,-5.09,-7.18,-9.34,-11.39,-14.16]){
      flat(b,0,.015,z,80,.041,granite)
    }
    for(let j=-40;j<40;j+=2.5){
      flat(b,j,.046,-.5,.036,.98,iron)
      flat(b,j+1.45,.018,-2.23,.024,1.85,granite)
      flat(b,j+.73,.019,-4.11,.029,1.79,granite)
      if(r()<.24)flat(b,j+.804,.012,-2.22,1.28,1.79,pavers)
    }
    for(let k=0;k<34;k++){
      const u=(r()-.5)*78,z=-1-r()*10
      const length=.09+.66*r()
      b.tri([u,.031,z],[u+length,.031,z+.17],[u+length*.86,.031,z+.09],k%2?granite:stone)
      if(k%5)continue
      for(let j=0;j<8;j++){
        const a=u+r()*1.48,v=z+r()*.88
        b.tri([a,.047,v],[a+.06,.06,v+.08],[a+.09,.049,v-.055],j%2?leaf:channel)
      }
    }
    for(let k=0;k<3;k++){
      const u=26.667*(k-1)
      flat(b,u,.032,-10.743,1.27,.64,black)
      for(let j=-6;j<=6;j++)flat(b,u+j*.088,.042,-10.74,.059,.56,iron)
    }
  })
}

function interval(p,mid,width,world,x){
  const area=p.at(mid-x,0,-.46),key=Math.round(world*713+width)
  const r=rng(key),s=mid< -509?1:mid< -227?2:mid<60?0:mid<340?1:mid<634?0:2
  if(width>1.1)guard(area,width,s)
  if(width<4.5||Math.abs(mid-420)<49)return
  const cells=Math.ceil(width/28)
  for(let i=0;i<cells;i++){
    const span=width/cells, u=mid-x+span*((i+.5)-cells*.5)
    const v=r(),flag=span>22&&r()<.31
    if(span>11)lantern(p.at(u-span*.363,0,-1.55,Math.PI),s===2?1:s,i===0&&width>18,flag)
    if(span<9)continue
    if(v<.28){
      const l=Math.min(6.1,span*.37)
      bed(p.at(u-.41,0,-2.04),l,1.57,key+i)
      if(span>16)seat(p.at(u+span*.275,0,-3.29,-.057),2.35)
    }else if(v<.74){
      const width=2.41+r()*.83
      seat(p.at(u-.95,0,-3.65),width,s?pine:ink)
      if(v<.5&&span>17)seat(p.at(u+2.68,0,-3.65),width,s?pine:ink)
      if(span>14)basket(p.at(u+span*.359,0,-2.39))
    }else if(v<.87){
      ringBuoy(p.at(u+.5,0,-.87,Math.PI))
      if(span>15)bollard(p.at(u+span*.31,0,-1.39),true)
    }else{
      routeMap(p.at(u+1.5,0,-2.36,Math.PI-.22),key)
      if(span>14)basket(p.at(u-1.07,0,-2.71))
    }
  }
}

function entrance(p,n,lit){
  p.prop(0,1.7,0,1.06,3.4,.47)
  p.draw(301,b=>{
    flat(b,0,.018,0,1.61,.773,shade)
    b.box(0,.23,0,1.26,.46,.64,granite)
    b.box(0,1.83,0,.79,2.98,.32,pine)
    b.box(0,2.81,0,1.19,1.03,.443,ink)
    b.box(0,3.365,0,1.35,.089,.586,brass)
    pane(b,0,2.241,.182,.73,.085,{color:lit,glow:-1.31})
  })
  p.draw(109,b=>{
    for(const yaw of [0,Math.PI]){
      b.push(0,0,0,yaw)
      plate(b,n,0,2.805,.241,1.064,.876)
      b.pop()
    }
  },'wharf')
}

// The packet companies each paid for a little of the original footway.
// The swept brass points sit flush with the stone, beneath passing feet.
function compass(p,n){
  const enamel=n%2?pine:channel
  p.draw(127,b=>{
    oval(b,0,.049,0,3.39,3.39,enamel,24)
    arc(b,0,.055,0,1.641,.152,0,Math.PI*2,inlay,24)
    for(let k=0;k<8;k++){
      const end=k%2?1.051:1.424
      b.push(0,0,0,k*Math.PI/4)
      b.tri([0,.061,end],[.193,.061,.23],[0,.061,.126],brass)
      b.tri([0,.061,end],[0,.061,.126],[-.193,.061,.23],steel)
      b.pop()
    }
  })
  p.draw(56,b=>{
    for(let k=0;k<24;k++){
      b.push(0,0,0,k*Math.PI/12)
      flat(b,0,.069,1.527,.051,k%6?.102:.161,brass)
      b.pop()
    }
    oval(b,0,.067,0,.512,.51,ink)
    oval(b,0,.077,0,.31,.31,inlay)
    for(const s of [-1,1]){
      stripe(b,s*1.877,0,s*3.42,0,.056,.053,inlay)
      flat(b,s*2.347,.064,0,.144,.153,brass)
    }
  })
}

export function promenade(make){
  const trees=wharfTrees().filter(a=>a[1]<-662)
  const spaces=[
    ...piers.map(([x,w])=>[x-w/2-.76,x+w/2+.76]),
    ...stairs.map(x=>[x-3.8,x+3.8]),[367,467]
  ].sort((a,b)=>a[0]-b[0])
  for(let x=-908;x<972;x+=80){
    const p=new Site(make(x-40,-678,80,16),40,-19.05,16)
    pave(p,x)
    const owns=u=>u>=x-40&&u<x+40
    for(const [u,z] of trees)if(owns(u))grate(p.at(u-x,0,z+662),Math.trunc(u*73))
    let from=x-40
    for(const [left,right] of spaces){
      if(right<=from||left>=x+40)continue
      if(left>from)interval(p,(from+left)/2,left-from,left,x)
      from=right
    }
    if(from<x+40)interval(p,(from+x+40)/2,x+40-from,from,x)
    for(const u of stairs)if(owns(u)){
      stairsAt(p.at(u-x,0,0))
      const s=u%2?1:-1
      ringBuoy(p.at(u-x+3.91*s,0,-1.31,Math.PI))
      bollard(p.at(u-x-3.1*s,0,-.6))
    }
    for(const [u,w,,n,,c] of piers)if(owns(u)){
      entrance(p.at(u-x-w*.5+1.19,0,-1.67,Math.PI),n,c)
      if([4,11,19,25,33,40].includes(n))compass(p.at(u-x,0,-8.464),n)
    }
    for(const u of [-929.65,953.65])if(owns(u))gate(p.at(u-x,0,-8,Math.PI/2))
  }
}
