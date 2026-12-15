import { coat,lamp,iron,ink,brass,granite,sunlight,navy,copper,pine,stone,planks,ruby,wine,flat,
  pane,stroke,oval,arc } from './kit.js'
import { guard,ringBuoy,stairsAt,bollard } from './quay.js'
import { seat,lantern,grate,bed,grasses,routeMap,basket } from './furniture.js'
import { skiff } from './market.js'
import { stamp } from './press.js'
import { wharfTrees } from './layout.js'

const lilac=coat(0x945168,'paint')
const chalk=coat(0xe3c697,'stone')
const grass=coat(0x677752,'leaf')
const hedge=coat(0x675e48,'leaf')
const marble=coat(0xceada0,'stone')
const tile=coat(0x618989,'ceramic')
const gold=coat(0xdeaa65,'zinc')
const shell=coat(0xdd815c)
const celadon=coat(0x80b8ae,'zinc')
const rubyLight=lamp(0xf9696a,1.81)

function roundel(p,r,y,h,color,n=20){
  p.solid(0,y+h/2,0,r*2,h,r*2,{r})
  p.draw(Infinity,b=>b.rod([0,y,0],[0,y+h,0],r,color,n))
}

function rotunda(p){
  // The cast-iron pavilion opens to all directions. Its stepped drum and
  // copper cap can be climbed from the gallery. Ribs run out to each post.
  roundel(p,10.31,0,.274,marble)
  roundel(p,10.78,8.48,.671,pine)
  roundel(p,8.47,9.15,1.023,celadon)
  roundel(p,6.132,10.17,1.227,navy)
  roundel(p,3.63,11.38,1.178,copper,16)
  roundel(p,1.717,12.528,2.761,pine,12)
  roundel(p,2.092,15.275,.464,brass,12)
  p.solid(0,17.282,0,.212,3.11,.212)
  p.draw(Infinity,b=>{
    stroke(b,[0,15.628,0],[0,18.821,0],.233,iron)
    b.box(0,18.619,0,.428,.438,.421,rubyLight)
    b.rod([0,13.104,0],[0,14.991,0],1.771,sunlight,12,1.771,false)
    b.rod([0,8.566,0],[0,8.816,0],10.814,lamp(0xffcd90,-1.47),20,10.814,false)
  })
  for(let i=0;i<10;i++){
    const t=(i+.5)*Math.PI/5,a=p.at(0,0,0,t).at(0,0,9.097)
    a.solid(0,4.39,0,.516,8.34,.516,{r:.258})
    a.draw(Infinity,b=>{
      b.box(0,4.39,0,.516,8.34,.516,celadon)
      stroke(b,[0,5.531,0],[0,8.519,-2.645],.24,copper)
    })
    a.draw(177,b=>{
      b.rod([0,.274,0],[0,1.111,0],.471,marble,8,.426)
      for(const y of [1.113,6.098,8.241])b.rod([0,y,0],[0,y+.19,0],.398,gold,6)
      b.beam([0,5.531,0],[0,8.519,-2.645],.206,.239,pine)
      for(const side of [-1,1])stroke(b,[0,6.198,0],[side*2.176,8.383,-.643],.174,pine)
      stroke(b,[0,8.439,-8.978],[0,8.446,.736],.156,brass)
      b.box(0,7.233,-2.75,.076,2.613,.084,iron)
      b.rod([0,5.278,-2.75],[0,6.238,-2.75],.277,sunlight,5,.448)
      b.rod([0,6.237,-2.75],[0,6.566,-2.75],.516,copper,6,.198)
      b.box(0,11.83,-9.095,.101,7.642,.101,ink)
    })
    if(i%2===0)seat(a.at(-1.274,.274,-1.794,Math.PI-.222),2.289)
  }
  p.draw(181,b=>{
    for(let i=0;i<20;i++){
      b.push(0,0,0,i*Math.PI/10)
      stroke(b,[0,9.139,10.66],[0,10.136,8.78],.091,gold)
      stroke(b,[0,10.143,8.391],[0,11.367,6.226],.088,pine)
      stroke(b,[0,11.351,6.203],[0,12.544,3.772],.086,brass)
      b.tri([0,.307,7.822],[-.79,.307,2.38],[.79,.307,2.38],i%2?tile:lilac)
      b.pop()
    }
    for(let i=0;i<8;i++){
      b.push(0,0,0,i*Math.PI/4)
      b.box(0,14.035,1.766,.166,2.137,.123,ink)
      b.pop()
    }
    for(const r of [8.34,8.53,2.63,1.616])arc(b,0,.316,0,r,.113,0,Math.PI*2,brass,32)
    oval(b,0,.351,0,2.622,2.622,navy,21)
  })
  for(const s of [-1,1]){
    p.draw(168,b=>{
      b.push(0,0,0,s<0?Math.PI:0)
      b.box(0,7.145,8.632,5.493,2.013,.18,pine)
      b.pop()
    })
    p.draw(168,b=>{
      b.push(0,0,0,s<0?Math.PI:0)
      stamp(b,13,0,7.154,8.738,5.132,1.823,lamp(0xffebbc,-1.291))
      b.pop()
    },'wharf')
  }
  p.light(0,4.363,0,12.42,0xffc387,1.06)
}

// A sheltered corner of the promenade. The chess pieces stay under the
// low lamp and shaded by the canopy of a tree on the west side.
function chess(p,seed){
  p.solid(0,.433,0,1.044,.869,1.044,{grip:false})
  for(const u of [-1,1])p.prop(0,.217,u,.484,.437,.484,{r:.236,camera:false})
  p.draw(155,b=>{
    b.box(0,.814,0,1.047,.113,1.047,marble)
    b.rod([0,0,0],[0,.771,0],.239,granite,6,.178)
    for(const z of [-1,1]){
      b.rod([0,0,z],[0,.392,z],.168,pine,7)
      b.rod([0,.39,z],[0,.451,z],.262,planks,7)
    }
  })
  p.draw(49,b=>{
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      const x=(i-3.5)*.104,z=(j-3.5)*.104
      if((i+j)%2===1)flat(b,x,.881,z,.104,.104,ink)
      if((i*7+j*3+seed)%5===2)b.rod([x,.889,z],[x,.976,z],.035,j<4?pine:gold,4,.021)
    }
  })
}

// Garden of the migrating birds. The sculpture is a series of curved
// bronze sails over low bands of seating that face the open channel.
function amphitheatre(p){
  const count=10
  for(let j=0;j<3;j++){
    const r=6.1+1.176*j,h=.404*(j+1)
    for(let i=0;i<count;i++){
      const t=Math.PI+((i+.5)/count-.5)*2.37
      const a=p.at(r*Math.sin(t),0,r*Math.cos(t),t)
      const w=2*r*Math.tan(1.185/count)
      a.solid(0,h/2,0,w,h,1.17,{grip:false})
      a.draw(Infinity,b=>{
        const x0=(r-.583)*Math.tan(1.185/count),x1=(r+.598)*Math.tan(1.185/count)
        b.quad([-x1,h,.598],[x1,h,.598],[x0,h,-.583],[-x0,h,-.583],j%2?planks:marble)
        pane(b,0,h/2,.598,x1*2,h,granite)
        pane(b,0,h/2,-.583,x0*2,h,granite)
        if(i===0||i===count-1){
          const s=i===0?-1:1
          b.quad([s*x0,0,-.583],[s*x1,0,.598],[s*x1,h,.598],[s*x0,h,-.583],granite)
        }
      })
      a.draw(109,b=>flat(b,0,h+.016,-.479,w-.18,.107,brass))
    }
  }
  roundel(p,3.031,0,.281,stone)
  roundel(p,2.13,.281,.271,lilac)
  p.draw(159,b=>{
    arc(b,0,.296,0,2.831,.089,0,Math.PI*2,brass,20)
    arc(b,0,.565,0,1.904,.116,0,Math.PI*2,gold,20)
  })
  for(let i=0;i<3;i++){
    const t=i*Math.PI*2/3,q=p.at(0,.552,0,t).at(0,0,1.13)
    const h=5.21+i*1.333
    const point=(k,s)=>[.31*Math.sin(.774*k)+s*(.417+.418*(k/7)**3),k*h/7,k*k*.038+s*.251]
    const spine=k=>[.13*Math.sin(.774*k),k*h/7,-.275+k*.071]
    for(const [lo,hi] of [[0,3],[3,5],[5,7]]){
      const a=point((lo+hi)/2,0),z=spine(lo)[2],depth=a[2]+.253-z
      q.solid(a[0],a[1],z+depth*.5,point(hi,1)[0]-point(hi,-1)[0],(hi-lo)*h/7,depth)
    }
    q.draw(Infinity,b=>{
      for(let j=0;j<7;j++){
        b.quad(point(j,-1),point(j,1),point(j+1,1),point(j+1,-1),i===2?brass:copper)
        b.quad(point(j,1),spine(j),spine(j+1),point(j+1,1),i===2?shell:pine)
        b.quad(spine(j),point(j,-1),point(j+1,-1),spine(j+1),i===2?gold:celadon)
      }
      b.tri(point(7,-1),point(7,1),spine(7),brass)
    })
    q.draw(146,b=>{
      for(let j=0;j<7;j++){
        stroke(b,point(j,1),point(j+1,1),.079,gold)
        stroke(b,point(j,-1),point(j+1,-1),.068,brass)
        if(j>0)stroke(b,point(j,-1),point(j,1),.04,gold)
      }
      stroke(b,point(7,-1),point(7,1),.094,brass)
      stroke(b,spine(7),point(7,-1),.094,gold)
      stroke(b,spine(7),point(7,1),.094,gold)
      oval(b,0,.022,.553,.551,.403,pine)
      oval(b,0,.032,.553,.429,.259,sunlight)
    })
    q.light(0,.882,.652,3.61,0xffca89,.573)
  }
}

export function park(p,w,d,n,x){
  const grove=n===40
  for(const [u,z] of wharfTrees()){
    if(z<-662||Math.abs(u-x)>w/2)continue
    const a=p.at(u-x,0,z+662)
    grate(a,u)
    a.draw(Infinity,b=>oval(b,0,.014,0,5.931,5.57,grove?hedge:grass,9))
    a.draw(79,b=>{
      arc(b,0,.023,0,2.989,.136,0,Math.PI*2,granite)
      grasses(b,0,.05,-1.792,2.671,.773,u,29)
    })
    if((u+n)%2)seat(a.at(0,0,2.36),2.912)
  }
  if(n===4){
    rotunda(p.at(0,0,25.333))
    routeMap(p.at(-5,0,9.154,Math.PI),13)
    for(const s of [-1,1])bed(p.at(s*4,0,41.721),5.26,1.722,s*17)
  }else if(n===25){
    amphitheatre(p.at(0,0,22.612))
    for(const s of [-1,1]){
      bed(p.at(s*15.293,0,44.97),8.722,2.221,s*19)
      lantern(p.at(s*8.91,0,34,-s*Math.PI*.43),1,true,true)
      seat(p.at(2.574*s,0,9.591),3.121)
    }
    routeMap(p.at(-12.892,0,18.77,1.467),25)
    p.draw(134,b=>{
      const c=22.612
      for(let k=0;k<7;k++)arc(b,0,.027, c,10.026+1.017*k,.173,.087,Math.PI*.884,k%2?tile:lilac,24)
    })
  }else{
    for(const [u,z] of [[4,7.5],[7.4,7.5],[-8.2,19.411],[5.2,27.811],[7.7,27.811],[-4.351,39.413]]){
      chess(p.at(u,0,z),Math.round(z*51+u))
    }
    for(const s of [-1,1]){
      lantern(p.at(s*11.639,0,16.761,-s*Math.PI*.5),0,true)
      lantern(p.at(s*11.639,0,27.371,-s*Math.PI*.5),0,true)
      lantern(p.at(s*11.639,0,39.464,-s*Math.PI*.5),0,true)
    }
    for(let i=0;i<5;i++)bed(p.at(-5.551+i*2.91,0,45.615),2.588,1.434,191+i)
    p.draw(137,b=>{
      for(const [u,z] of [[5.71,7.51],[-8.2,19.411],[6.454,27.811],[-4.351,39.413]]){
        oval(b,u,.014,z,8.12,6.732,planks,14)
        arc(b,u,.031,z,3.838,.141,0,Math.PI*2,brass,21)
      }
    })
  }
  for(const s of [-1,1]){
    guard(p.at(s*(w*.5-.52),0,d*.5,s*Math.PI*.5),d-1.143,1)
    ringBuoy(p.at(s*(w*.5-1.132),0,d*.5,-s*Math.PI*.5))
    lantern(p.at(s*(w/2-2.747),0,d-6.837,-s*Math.PI*.5),1,n===4)
    basket(p.at(s*(w/2-2.552),0,5.761))
  }
  if(n===40)guard(p.at(0,0,d-.566),w-1.067,1)
  else {
    const left=n===4?-14.5:-6.5,right=n===4?2.5:14.5,side=w*.5-.532
    guard(p.at((left-side)/2,0,d-.566),side+left,1)
    guard(p.at((right+side)/2,0,d-.566),side-right,1)
  }
}

export function launch(p,w,d,n){
  const large=n===2
  stairsAt(p.at(0,0,d),large?8.2:6.6)
  for(const s of [-1,1]){
    guard(p.at(s*(w*.5-.619),0,d*.5,s*Math.PI*.5),d-2.92,2)
    bollard(p.at(s*4.255,0,d-.735))
    lantern(p.at(s*(w*.5-2.463),0,14.735,Math.PI),1,true)
  }
  ringBuoy(p.at(5.3,0,d-1.048,Math.PI))
  p.draw(163,b=>{
    for(let j=0;j<d/.827;j++)flat(b,0,.017,.12+j*.827,w-1.074,.044,iron)
    for(const x of [-3.074,3.074])flat(b,x,.024,d*.493,.114,d*.981,chalk)
  })
  if(large){
    for(let j=0;j<4;j++){
      const q=p.at(-6.74,0,j*2.42+4.77,Math.PI/2),color=j%2?ruby:copper
      q.solid(0,1.479,0,2.327,2.958,2.741)
      q.draw(Infinity,b=>{
        b.box(0,1.479,0,2.327,2.958,2.741,color)
        b.box(0,3,0,2.381,.181,3.21,chalk)
        pane(b,0,1.452,1.387,1.59,2.411,iron)
      })
      q.draw(115,b=>{
        pane(b,0,1.434,1.421,1.427,2.296,chalk)
        for(let i=-2;i<=2;i++)pane(b,i*.293,1.448,1.439,.143,2.27,color)
        pane(b,.519,1.094,1.46,.163,.078,ink)
      })
    }
    p.draw(118,b=>{
      b.push(-5.243,0,8.413,Math.PI/2)
      b.box(0,3.27,0,3.14,1.11,.145,iron)
      b.pop()
    })
    p.draw(113,b=>{
      b.push(-5.243,0,8.413,Math.PI/2)
      stamp(b,12,0,3.278,.081,2.951,.994)
      b.pop()
    },'wharf')
    seat(p.at(5.217,0,9.732,-Math.PI/2))
    seat(p.at(5.217,0,6.962,-Math.PI/2))
    skiff(p.at(-5.538,0,19.823,.19),wine)
  }else{
    skiff(p.at(-4.422,0,10.07,.072),ruby)
    skiff(p.at(4.55,0,9.593,-.057),copper)
    seat(p.at(-3.536,0,18.211))
    routeMap(p.at(5.71,0,20.151,-1.444),2)
  }
}
