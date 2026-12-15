import { imprint } from '../fresco/spandrels.js'
import { rng } from '../../batch.js'
import { Y, pi, turn, point, place, plate, prop, trunk, guest, walk, pair, pave, lawn, path,
  flowers, flat, panel, metal, stone, lamp, glow, lead, ink, gold } from './ground.js'
import { grove } from './grove.js'
import { bench, beacon, entry, table } from './street.js'

const stonework=stone(0xc5a692), granite=stone(0x9a776c), verdigris=metal(0x467370)
const diagonal=pi/4

function portico(p) {
  const x=22,z=41,pitch=6.15
  p.solid(x,Y+8.39,37.31,33.2,.88,8.62,{})
  place(p,Infinity,x,z,0,b=>{
    b.box(0,8.39,-3.69,33.2,.88,8.62,stonework)
    for(let i=0;i<=5;i++){
      const u=(i-2.5)*pitch
      b.rod([u,.04,0],[u,8.01,0],.52,stonework,6,.371,false)
    }
  })
  for(let i=0;i<=5;i++)trunk(p,x+(i-2.5)*pitch,z,.498,7.95)
  // Pale voussoirs pick out the intrados, over a line of lamps inside
  // the public loggia. Moulding on both faces for the view looking out.
  place(p,180,x,z,0,b=>{
    b.box(0,8.88,-3.69,33.67,.165,9.042,granite)
    b.box(0,8.52,.72,33.19,.102,.167,metal(gold))
    for(let i=0;i<=5;i++){
      const u=(i-2.5)*pitch
      b.box(u,.416,0,1.17,.791,1.172,granite)
      b.box(u,.874,0,1.225,.132,1.21,stonework)
      b.box(u,5.11,0,1.104,.43,1.109,stonework)
      b.box(u,5.364,0,1.275,.103,1.16,granite)
      if(i===5)continue
      const mid=u+pitch*.5
      const arc=(t,r,z)=>[mid-r*Math.cos(t),5.369+r*Math.sin(t),z]
      for (let j=0;j<10;j++) {
        const t=pi*j/10,a=pi*(j+1)/10
        for(const side of [-.38,.38]){
          const m=arc(t,2.51,side), n=arc(a,2.51,side)
          const q=arc(t,2.932,side), e=arc(a,2.932,side)
          b.quad(m,n,e,q,j%2?stonework:stone(0xe0bea1))
          b.quad(q,e,[e[0],8.15,side],[q[0],8.15,side],granite)
        }
        b.quad(arc(t,2.51,-.38),arc(a,2.51,-.38),arc(a,2.51,.38),arc(t,2.51,.38),stone(0x826263))
      }
      b.rod([mid,6.14,-3.61],[mid,8,-3.61],.041,metal(lead),5,.041,false)
      b.rod([mid,5.43,-3.61],[mid,6.25,-3.61],.316,glow,6,.448)
      b.rod([mid,6.25,-3.61],[mid,6.61,-3.61],.49,verdigris,6,.051,false)
      b.box(mid,7.696,.447,.569,.78,.148,stone(0xdcb487))
    }
  })
  plate(p,136,x,z,0,b=>{
    for(let j=-2;j<=2;j++){
      panel(b,j*pitch,8.24,.637,pitch,.502,metal(0x855c46),'rail')
      for(let k=0;k<2;k++)flat(b,j*pitch,8.988,-2-k*3.44,5.8,3.11,stone(0xb79483),'flags')
    }
  })
  for(const u of [x-11.4,x+11.4])p.light(u,Y+5.51,z-3.42,8,0xfeb578,1.1)
}

function bookstall(p,x,z,a) {
  prop(p,x,z,3.31,1.867,.718,a)
  place(p,104,x,z,a,b=>{
    b.box(0,.948,0,3.31,1.871,.717,{color:0x744b41,kind:'wood'})
    for(const s of [-1,1]) {
      panel(b,0,1.124,s*.371,3.08,1.339,ink)
      b.rod([s*1.28,0,.13],[s*1.28,.129,.13],.128,metal(lead),5)
    }
    b.box(0,1.925,0,3.42,.126,.81,metal(0x3c5a5b))
  })
  place(p,54,x,z,a,b=>{
    const rand=rng(3844+x*431)
    const jackets=[0xac5241,0xc89f7c,0x4e7679,0xf48e52,0x633849,0x906147,0xc6a181]
    for (const s of [-1,1]) for(let j=0;j<3;j++) {
      const y=.419+j*.465
      b.box(0,y,s*.363,3.15,.049,.15,granite)
      let u=-1.47
      for(let i=0;i<23 && u<1.38;i++) {
        if(rand()>.89)u+=.115
        const w=.061+.068*rand(),h=.22+.191*rand()
        const paper={kind:'paper',color:jackets[Math.floor(rand()*jackets.length)]}
        panel(b,u,y+h*.5+.02,s*(.396+.024*rand()),w,h,paper)
        if(i%3===1)panel(b,u,y+h*.75,s*.423,w*.868,.024,0xeec885)
        u+=w+.011
      }
    }
  })
}

export function library(p) {
  pave(p,0xaf948c)
  const main=p.mass(1,1,43,33,1.83,'arc',0xbf9882,{mural:false,shop:false,accent:0x4f7874,cut:3})
  p.mass(3.8,3.6,30.4,27.1,16.16,'arc',0xb18b74,{base:1.83,cut:3,accent:0x557575})
  p.mass(6,6,26.6,25.1,22.03,'deco',0xc69d83,{base:16.16,cut:5.7})
  p.mass(47,1,84,19,2.42,'mill',0x90554a,{accent:0xa1694b,cut:1.8})
  const bindery=p.mass(50,1.9,66,18,12.08,'mill',0x925b52,{base:2.42})
  imprint(p,bindery.faces[0],1,0,['gull','book','press'])
  entry(p,main,22,33,0,'folio')
  portico(p)
  bookstall(p,10,35.83,0)
  bookstall(p,34.71,35.83,0)
  path(p,22,56.3,30.8,5.9,turn)
  for(const [x,z,a] of [[13,49,.1],[13,55,-.12],[31,50,-.2],[37,50,.3]])
    table(p,x,z,a,0x376365,x===31)
  lawn(p,5.41,56.18,6.9,22.6)
  lawn(p,36,63.92,17.11,7.67)
  lawn(p,52.3,35.67,10.74,17.35)
  lawn(p,73.6,24.9,14.12,6.74)
  grove(p,[
    [4.69,48.21,14.3,4],[5.78,55.4,13.11,0],[5.28,64.76,15.21,1],
    [30.21,63.39,12.51,4],[41.25,63.92,13.13,1],
    [50.73,29.57,16.45,2],[53.33,39.14,14,1],
    [69.27,24.47,11.8,3],[77.49,25.06,10.1,4]
  ])
  flowers(p,35.89,59.4,17.32)
  flowers(p,46.17,36.28,14.51,1.18,turn)
  flowers(p,14.51,65.45,8)
  bench(p,13.83,64.12,pi,1)
  bench(p,39.17,58.01,pi)
  bench(p,31.68,58.01,pi,1)
  bench(p,44.85,34.29,-turn)
  beacon(p,17,44.31)
  beacon(p,26.89,44.31,0,false,true)
  beacon(p,44.75,43.21)
  beacon(p,16.93,64)
  beacon(p,61.28,24.34)
  pair(p,19.45,48.31,2.6)
  guest(p,9.25,36.98,pi)
  guest(p,34.49,37.11,pi)
  walk(p,[[8.84,39],[37.95,39],[42.15,45.15],[42.15,54.41],[18.39,54.41],[17.94,46.33],[8.87,43.36]],3)
  walk(p,[[60.12,37],[60.12,21.53],[46,21.53],[46,24.52],[54,24.52],[58.35,37]],2)
}

function marquee(p,x,z,a) {
  const [u,v]=point(x,z,a,0,2.8)
  p.solid(u,Y+5.38,v,14.11,.827,5.6,{yaw:a})
  const [tx,tz]=point(x,z,a,0,5.47)
  p.solid(tx,Y+6.491,tz,8.98,1.541,.43,{yaw:a})
  place(p,Infinity,x,z,a,b=>{
    b.box(0,5.38,2.8,14.11,.827,5.6,metal(0x6c3448))
    b.box(0,6.491,5.47,8.98,1.541,.43,metal(0x733847))
  })
  place(p,177,x,z,a,b=>{
    for (const side of [-1,1]) {
      b.rod([side*5.6,5.678,5.26],[side*5.6,9.68,.12],.065,metal(ink),5,.065,false)
      b.box(side*5.6,9.68,.107,.43,.473,.241,metal(gold))
      for(const y of [5.12,5.612])panel(b,0,y,5.61,14.14,.047,lamp)
      b.push(side*7.064,0,2.8,side*turn)
      panel(b,0,5.158,.013,5.6,.054,lamp)
      panel(b,0,5.63,.013,5.6,.054,lamp)
      b.pop()
    }
    for(let j=0;j<23;j++) {
      const x=(j-11)*.584
      panel(b,x,5.345,5.619,.087,.132,lamp)
      flat(b,x,4.945,2.81,.068,4.68,j%2?metal(gold):glow)
    }
  })
  plate(p,210,x,z,a,b=>{
    panel(b,0,6.491,5.711,8.8,1.39,{color:0xffefd3,kind:'glass',glow:-1.95},'orpheum')
    for(const s of [-1,1]){
      panel(b,s*9.51,5.034,.108,4.293,7.23,{color:0xfff4ed,kind:'cloth',glow:-.7},'show')
      panel(b,s*9.51,10.27,.108,4.293,3.174,metal(0xe7b981),'gate')
    }
  })
  p.light(u,Y+4.55,v,9.5,0xff9367,1.61)
}

function trellis(p,x,z,a) {
  const w=31.96
  const [cx,cz]=point(x,z,a,0,.8)
  p.solid(cx,Y+4.86,cz,w,.346,4.026,{yaw:a})
  for(let j=0;j<=5;j++) {
    const [u,v]=point(x,z,a,(j-2.5)*6.1,0)
    trunk(p,u,v,.134,4.83)
  }
  place(p,Infinity,x,z,a,b=>{
    b.box(0,4.86,.8,w,.346,4.026,metal(0x41666a))
    for(let j=0;j<=5;j++) b.box((j-2.5)*6.1,2.36,0,.243,4.72,.24,metal(0x3d485d))
  })
  place(p,165,x,z,a,b=>{
    b.box(0,4.97,-1.264,w+.19,.116,.16,metal(gold))
    b.box(0,4.97,2.86,w+.19,.116,.16,metal(gold))
    for(let j=0;j<=5;j++){
      const u=(j-2.5)*6.1
      b.box(u,.44,0,.43,.88,.422,verdigris)
      b.box(u,4.639,.86,.228,.22,3.9,metal(lead))
      for(const s of [-1,1]) b.beam([u,3.336,0],[u,4.622,.68+1.63*s],.139,.136,verdigris)
    }
    for(let i=0;i<5;i++) {
      const u=(i-2)*6.1
      flat(b,u,4.67,1.4,4.651,.07,glow)
      flat(b,u,5.064,.88,4.98,2.33,{color:0x70888d,kind:'glass'})
      for(let k=-2;k<=2;k++)flat(b,u+k*.9,5.089,.88,.064,2.35,metal(lead))
    }
  })
  plate(p,124,x,z,a,b=>{
    for(let i=-2;i<=2;i++)panel(b,i*6.1,4.31,-1.193,6.114,.78,verdigris,'rail')
  })
}

export function theatre(p) {
  pave(p,0x9d8682)
  const hall=p.mass(48,23,94,72,3.06,'arc',0x995e57,{cut:3,accent:0x447375,mural:false,shop:false})
  p.mass(51,25,71.5,70,11.62,'arc',0xa46f5d,{base:3.06,cut:3.7})
  p.mass(72.5,26,92,66,24.04,'deco',0xcf9f83,{base:3.06,cut:3})
  p.mass(74,31.5,90.6,57,35.31,'deco',0xd4a98a,{base:24.04,cut:3.8})
  p.mass(65,1,94,23,-2.84,'stack',0x7c4e48,{mural:false})
  entry(p,hall,48,47.5,-turn,'tickets')
  marquee(p,48,47.5,-turn)
  trellis(p,26.9,50.62,diagonal)
  path(p,27.6,45.8,53.7,5.1,diagonal)
  lawn(p,32.86,65,22.71,8.14)
  lawn(p,55.54,17.94,11.23,6.31)
  grove(p,[
    [24,64.5,12.7,4],[31.78,65.21,11.5,4],[39.94,65.58,16.11,1],
    [53.02,17.34,12.29,0],[59.63,17.78,10.94,1]
  ])
  flowers(p,34,59.78,19.32,1.21)
  flowers(p,52.39,12.86,6.52,1.28,diagonal)
  for(const i of [-2,-1,1,2]){
    const [x,z]=point(26.9,50.62,diagonal,6.1*i,.93)
    bench(p,x,z,diagonal,i===2?2:i===-2?1:0)
  }
  for(const i of [-2,-1,1,2]) {
    const [x,z]=point(27.6,45.8,diagonal,10.6*i,-3.32)
    beacon(p,x,z,diagonal,true,i===1)
  }
  for(let j=0;j<4;j++)guest(p,45.62-j*.916,47.21+(j%2)*.162,turn)
  pair(p,42.29,53.85,-1.25)
  pair(p,36.74,31.89,-1.99)
  walk(p,[[13.71,57.81],[44.31,27.19],[45.45,29.35],[15.26,59.54]],3)
}

function pipes(p,x,z,a) {
  const h=[4.61,6.3,9.15,12.77,10.31,7.79,5.84,4.59,3.44]
  prop(p,x,z,10.84,.2,3.46,a)
  prop(p,x,z,9.49,.41,2.5,a)
  for(let i=0;i<h.length;i++){
    const [u,v]=point(x,z,a,i-4,.38*Math.sin(i))
    trunk(p,u,v,.385,h[i]-.39,.39,true)
  }
  place(p,Infinity,x,z,a,b=>{
    for(let j=0;j<h.length;j++)
      b.rod([j-4,.38,.38*Math.sin(j)],[j-4,h[j],.38*Math.sin(j)],.38,metal(0xba8454),5,.38,false)
  })
  place(p,175,x,z,a,b=>{
    b.box(0,.088,0,10.84,.224,3.46,stonework)
    b.box(0,.298,0,9.49,.22,2.5,granite)
    for(let i=0;i<h.length;i++){
      const u=i-4,v=.38*Math.sin(i)
      b.rod([u,h[i]-.22,v],[u,h[i]+.041,v],.369,metal(0x3f4655),5)
      b.rod([u,.44,v],[u,.846,v],.478,metal(0x70474a),5,.428)
      b.rod([u,h[i]-.292,v],[u,h[i],v],.405,verdigris,5,.401,false)
      panel(b,u,h[i]*.36,v+.38,.289,.412,metal(ink))
      panel(b,u,h[i]*.36-.24,v+.391,.314,.071,glow)
      for(const side of [-1,1])flat(b,u,.427,side*.986,.554,.111,lamp)
    }
  })
  p.light(x,Y+2.4,z,9,0xffce8b,1.33)
}

export function school(p) {
  pave(p,0xaa8880)
  const academy=p.mass(0,0,42,31,-.15,'deco',0xc29885,{mural:false,shop:false,cut:2})
  p.mass(2,2,26,29,12.57,'deco',0xc79880,{base:-.15,cut:2})
  p.mass(5,3,22,27,35.46,'deco',0xcc9e8a,{base:12.57,cut:3.4})
  p.mass(42,0,61,22,-2.12,'glass',0x667685,{round:4.4,mural:false,shop:false})
  entry(p,academy,22,31,0,'music',true)
  path(p,22.31,50,39,6.54,turn)
  pipes(p,36.47,41.46,diagonal)
  lawn(p,9.06,53,13.44,27.63)
  lawn(p,29.02,54.09,7.85,6.2,diagonal)
  lawn(p,53.15,27.13,12.1,5.23)
  lawn(p,69.5,8.43,11.54,10.39)
  grove(p,[
    [5.73,42.6,13.42,4],[12.29,46.6,11.79,0],[6.83,55.5,15.66,1],
    [12.19,61.45,14.69,3],[28.2,56.07,12.22,2],[51.38,28.1,11.2,1],
    [57.43,27.89,10.6,1],[68.85,5.9,11.33,2]
  ])
  flowers(p,16.94,51.65,24.42,1.04,turn)
  flowers(p,34.42,32.06,12.86,1.36)
  flowers(p,51.37,30.56,9.6,1.18)
  bench(p,18.27,41.9,turn,1)
  bench(p,18.27,51.64,turn,2)
  bench(p,27.71,43.4,diagonal)
  bench(p,34.41,36.55,diagonal,1)
  bench(p,45.24,29,-turn)
  for(const [x,z] of [[18.14,37.73],[27,37.05],[41.57,33.78],[16.86,65.29],[64.66,18.34]])
    beacon(p,x,z,-turn,true,x===27)
  pair(p,28.7,47.21,-1.03)
  pair(p,44.4,26.43,1.39)
  walk(p,[[20.27,34.18],[24,34.18],[24,56],[20.26,61.5]],3)
  walk(p,[[2.74,34.21],[14.16,34.21],[14.16,37.43],[2.74,37.43]],2)
}
