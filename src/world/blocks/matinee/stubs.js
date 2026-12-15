import {rng} from '../../batch.js'
import {brass,bronze,ink,panel} from './joinery.js'

const pulp={kind:'paper',color:0xd6c095,glow:.21}
const shell={kind:'paper',color:0xffe5ad,glow:.32}
const back={kind:'paper',color:0x897069,ao:.77}
const printed={kind:'paper',color:0xfff2e7,glow:.52}
const red={kind:'paint',color:0xc3283b}
const steel={kind:'iron',color:0x544354}
const tar={kind:'asphalt',color:0x442c40,ao:.62}
const stem={kind:'leaf',color:0x437461}
const blush=[0xdb2442,0xf73e4b,0xff7a6c,0x9c143b].map(color=>({kind:'leaf',color,glow:.37}))

// An old record bill, a new press run of the quartet and a small strip
// advertising the upstairs broadcast. All three inks recur up on the roof.
function paste(b,paper,uv){
  const x=-2.24,y=1.097
  b.quad([x-.568,y+.009,.124],[x+.507,y-.046,.127],[x+.59,y+1.307,.115],[x-.506,y+1.356,.105],pulp)
  paper.quad([x-.54,y+.043,.13],[x+.481,y-.01,.133],[x+.554,y+1.274,.12],
    [x-.477,y+1.33,.113],printed,uv.ruby)
  // A short peel at the upper right. Dull side of the paper catches the streetlamp.
  b.tri([x+.366,y+1.156,.239],[x+.581,y+1.106,.122],[x+.413,y+1.307,.119],shell)
  b.tri([x+.366,y+1.156,.239],[x+.413,y+1.307,.119],[x+.581,y+1.106,.122],back)
  for(const [u,h] of [[-.39,1.343],[.287,-.004]])b.quad(
    [x+u-.081,y+h-.08,.143],[x+u+.116,y+h+.052,.142],
    [x+u+.087,y+h+.087,.142],[x+u-.112,y+h-.046,.14],pulp)
  paper.quad([-3.42,1.003,.16],[-2.67,1.081,.161],[-2.706,1.456,.161],[-3.455,1.384,.16],printed,uv.schedule)
  const random=rng(6082)
  for(let i=0;i<12;i++){
    const u=-3.417+.062*i,v=1.008+.0065*i
    if(i===2||i===6||i===7||i===10)continue
    const l=v-.085-random()*.109,z=.185+random()*.062
    b.quad([u-.004,l+.006,z],[u+.05,l,z+.008],[u+.053,v,.16],[u,v-.005,.16],pulp)
    b.quad([u+.018,l+.033,z+.003],[u+.029,l+.029,z+.005],[u+.033,v-.021,.173],[u+.023,v-.024,.173],steel)
  }
  // Scraps of a blue handbill show through the paste below last month's bill.
  const sky={kind:'paper',color:0x6893af}
  for(let i=0;i<13;i++){
    const u=-1.561+i*.068, v=1.036+random()*.088,h=.063+random()*.188
    b.quad([u,v,.121],[u+.069,v-.033,.122],[u+.115,v+h-.017,.133],
      [u+.01,v+h+.026,.126],i%4?sky:pulp)
  }
  paper.quad([-1.162,.93,.155],[-.652,.897,.157],[-.678,1.41,.154],[-1.191,1.444,.15],
    printed,uv.single)
  // Cast elbows and rust runs in the slot beside the bills.
  const pipe=-.328
  panel(b,pipe,-.025,.222,4.41,.009,tar)
  b.rod([pipe,.287,.133],[pipe,4.387,.133],.067,steel,9,.067,false)
  b.rod([pipe,.278,.133],[pipe,.445,.133],.085,ink,9)
  b.rod([pipe,.321,.132],[pipe,.217,.03],.067,steel,9)
  b.rod([pipe,4.37,.133],[pipe,4.432,.01],.071,steel,9)
  for(const h of [.41,1.042,2.926,4.233]){
    b.box(pipe,h,.049,.241,.076,.086,ink)
    b.rod([pipe,h-.028,.133],[pipe,h+.028,.133],.081,bronze,9)
    for(const s of [-1,1])b.rod([pipe+s*.103,h,.084],[pipe+s*.103,h,.109],.013,brass,5)
  }
  const u=-.349
  b.rod([u,.759,.14],[u,.759,.219],.088,red,9)
  b.rod([u,.759,.214],[u,.759,.246],.068,bronze,9)
  b.rod([u,.759,.238],[u,.759,.264],.039,brass,5)
}

function flat(b,x,z,y,w,d,style,uv){
  const a=x-w/2,c=x+w/2,l=z+d/2,r=z-d/2
  b.quad([a,y,l],[c,y,l],[c,y,r],[a,y,r],style,uv)
}

// The souvenir flyers curl along a diagonal. Keep the sidewalk clear for feet.
function leaf(b,paper,uv,key,x,z,yaw,w){
  b.push(x,0,z,yaw)
  paper.push(x,0,z,yaw)
  const d=w*(key==='ruby'?1.28:.478)
  flat(b,-.007,.013,.005,w+.026,d+.012,tar)
  paper.quad([-w*.5,.012,d*.5],[w*.5,.015,d*.5],[w*.502,.025,-d*.5],
    [-w*.5,.012,-d*.5],printed,uv[key])
  b.tri([w*.105,.054,-d*.181],[w*.502,.027,-d*.21],[w*.227,.026,-d*.501],pulp)
  b.pop()
  paper.pop()
}

function scatter(b,paper,uv) {
  const random=rng(201415)
  for(const [key,x,z,turn,w] of [
    ['schedule',122.41,145.21,.61,.264],['ruby',122.53,145.059,1.05,.251],
    ['schedule',123.43,146.081,-.52,.216],['hours',125.031,144.934,-1.08,.179],
    ['ruby',125.649,147.487,-.66,.283],['hours',125.718,147.249,1.97,.181],
    ['schedule',125.404,151.608,.16,.253],['hours',122.72,138.7,-.13,.15],
    ['hours',124.543,136.77,.33,.14],['schedule',122.94,135.694,-2.02,.217],
    ['hours',125.64,141.018,2.91,.154],['schedule',125.51,133.51,.22,.241]
  ])leaf(b,paper,uv,key,x,z,turn,w)
  for(const [x,z,n,range] of [[122.616,138.265,11,.42],[123.163,136.825,8,.63],
    [125.563,140.81,10,.351],[125.72,145.62,19,.248],[122.508,144.619,8,.381],
    [125.623,149.772,9,.306],[123.849,152.631,4,.921]]){
    for(let i=0;i<n;i++){
      const a=x+(random()*2-1)*range,c=z+(random()*2-1)*range*2.62
      const r=.014+.021*random()
      b.push(a,.007+random()*.004,c,random()*6.28)
      flat(b,.006,.007,-.003,r*1.55,r*1.71,tar)
      b.quad([-r,0,r*.39],[r*.404,0,r],[r,r*.21,-r*.43],[-r*.65,r*.514,-r],
        i%9?blush[i%4]:stem)
      b.tri([-r,r*.05,r*.43],[r*.404,r*.05,r],[-r*.275,r*.61,r*.884],i%9?blush[(i+1)%4]:stem)
      b.pop()
    }
  }
}

export function stubs(b,paper,uv) {
  for(const batch of [b,paper])batch.push(122,-19.05,145)
  paste(b,paper,uv)
  for(const batch of [b,paper])batch.pop().push(0,-19.05,0)
  scatter(b,paper,uv)
  for(const batch of [b,paper])batch.pop()
}
