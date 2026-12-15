import { print, caption } from './prints.js'
import {
  pair, street, brass, gilt, green, blue, shadow, ivory, buff, amber,
  panel, floor, line, jewel, arc, door, lamp, hipRoof
} from './workshop.js'

// A savings hall turned picture gallery. The stone apron at the front
// of the block is deep enough to walk behind the full row of columns.
const base=3.2, drum=9.1
const pale={kind:'stone',color:0xd4b59d}
const ochre={kind:'stone',color:0xae7d66}
const lime={kind:'stone',color:0xf3dcc1}
const tile={kind:'ceramic',color:0x4b837e}
const patina={kind:'zinc',color:0x799e8c}
const oxide={kind:'iron',color:0x41656b}
const glazing={kind:'glass',color:0x946951,glow:-.74}
const lampglow={kind:'glass',color:0xce9156,glow:-1.16}
const bay=5.1

function dome(p) {
  const n=20, radius=13.92
  const profile=[[0,13.92],[1.9,13.8],[4.1,12.5],[6.35,10.1],[8.1,7.15],[9.25,3.1]]
  const x=28,z=31
  function point(j,i,d=0) {
    const [h,r]=profile[i], t=j*2*Math.PI/n
    return [(r+d)*Math.sin(t),h+d*.69,(r+d)*Math.cos(t)]
  }
  // Above the near-vertical drum the petals follow the four pitches
  // of the visible shell, all the way to the glazed lantern.
  const [foot,radiusAtFoot]=profile[1], rim=(radius+radiusAtFoot)*.498
  p.solid(x,drum+foot*.5,z,2*rim,foot,2*rim,{r:rim})
  for(let i=2;i<profile.length;i++) {
    const [h,r]=profile[i-1], [top,rt]=profile[i]
    hipRoof(p,x,drum+h,z,n,r,rt,top-h,h)
  }
  p.solid(x,drum+(14.13+foot)*.5,z,6.2,14.13-foot,6.2,{r:3.1})
  hipRoof(p,x,drum+14.13,z,12,3.31,.78,2.15)
  p.solid(x,drum+15.71,z,1.3,3.16,1.3,{r:.65})
  p.solid(x,drum+18.62,z,.57,4.78,.57)
  const draw=(range,fn)=>p.draw(range,b=>{
    b.push(x,drum,z)
    fn(b)
    b.pop()
  })
  draw(Infinity,b=>{
    for (let i=1;i<profile.length;i++) for(let j=0;j<n;j++) {
      b.quad(point(j,i-1),point(j+1,i-1),point(j+1,i),point(j,i),j%3 ? tile : green)
    }
    b.rod([0,9.24,0],[0,13.84,0],3.11,blue,10,3.11,false)
    b.rod([0,13.83,0],[0,14.13,0],3.43,brass,10)
    b.rod([0,14.13,0],[0,16.28,0],3.31,green,10,.78,false)
    b.rod([0,16.28,0],[0,21.03,0],.78,gilt,8,.06)
  })
  draw(240,b=>{
    for(let j=0;j<n;j++) for(let i=1;i<profile.length;i++) {
      const d=.025+i*.002
      b.quad(point(j-d,i-1,.15),point(j+d,i-1,.15),point(j+d,i,.15),point(j-d,i,.15),patina)
    }
    for(let j=0;j<10;j++) {
      b.push(0,0,0,(j+.5)*Math.PI*.2)
      panel(b,0,11.59,3.07,1.42,3.79,amber)
      panel(b,0,11.59,3.16,.16,3.79,brass)
      b.pop()
    }
    b.rod([0,9.28,0],[0,9.64,0],3.49,gilt,10)
  })
  draw(134,b=>{
    for(let j=0;j<n;j++) {
      b.push(0,0,0,(j+.5)*Math.PI*.1)
      const u=radius*Math.cos(Math.PI/n)
      for (const a of pair) panel(b,0,.74+a*.44,u+.21,4.25,.12,patina)
      jewel(b,0,.77,u+.25,1.21,1.08,brass,oxide)
      b.pop()
      for (let i=1;i<profile.length;i++) {
        const a=point(j,i-1,.17), c=point(j,i,.17)
        b.beam(a,c,.139,.16,j%4 ? patina : brass)
      }
    }
    b.rod([0,16.22,0],[0,16.55,0],1.04,brass,10)
    b.sphere(0,18,0,.52,.52,.52,gilt,8,4)
  })
}

// The tympanum is a closed triangular roof over the portico. Its
// two slopes meet at the ridge above the arcade.
function tympanum(p) {
  p.solid(28,2.26,4.96,50.7,1.88,6.93)
  // Thicken each successive span from the eave inward so no part of
  // the collision roof projects through the ceiling of the colonnade.
  const run=24.86/3, rise=4.84/3
  for(const a of pair) for(let i=0;i<3;i++)
    p.solid(28+a*(2.5-i)*run,base+i*rise*.5,4.965,6.87,(i+1)*rise,run,
      {yaw:Math.PI*.5,slope:-a*rise/run})
  p.draw(Infinity,b=>{
    b.push(28,0,8.4,Math.PI)
    b.box(0,2.26,3.44,50.7,1.88,6.93,pale)
    const h=base+4.84
    for(const t of [0,6.87]) b.tri([-24.86,base,t],[24.86,base,t],[0,h,t],t ? buff : pale)
    for (const a of pair) {
      const x=a*24.86
      b.quad([x,base,0],[x,base,6.87],[0,h,6.87],[0,h,0],tile)
      b.beam([x,base,6.98],[0,h,6.98],.51,.43,ivory)
    }
    b.pop()
  })
  p.draw(135,b=>{
    b.push(28,0,8.4,Math.PI)
    b.box(0,base-.05,3.48,51,.33,7.32,lime)
    b.box(0,1.47,3.46,50.96,.27,7.14,ochre)
    for(const a of pair) {
      line(b,0,base+4.33,a*22.3,base,7.01,.16,ochre)
      // Two laurel branches cradling the central sun.
      line(b,a*1.65,base+.57,a*15.24,base+1.01,6.998,.16,ivory)
      for(let i=0;i<9;i++) {
        const x=a*(1.55+1.46*i), y=base+.64+.043*i
        const r=1.94-i*.116
        b.tri([x,y,7.02],[x+a*(r+.67),y+.53,7.04],[x+a*.82,y+r,7.23],ivory)
        b.tri([x,y,7.02],[x+a*.82,y+r,7.23],[x+a*.33,y+r*.71,7.19],ochre)
      }
    }
    arc(b,0,base+2.1,7.18,1.72,1.72,.24,brass,0,Math.PI*2,22)
    for(let i=0;i<12;i++) {
      const t=Math.PI*i/6
      line(b,.52*Math.cos(t),base+2.1+.52*Math.sin(t),1.32*Math.cos(t),base+2.1+1.32*Math.sin(t),7.07,.13,lime)
    }
    jewel(b,0,base+2.1,7.14,.89,.89,gilt,amber)
    b.pop()
  })
  p.draw(65,b=>{
    b.push(28,0,8.4,Math.PI)
    for(let i=-34;i<=34;i++){
      const x=i*.723
      b.box(x,base-.47,6.94,.27,.25,.21,ivory)
    }
    for(let i=-4;i<=4;i++) {
      const x=i*bay
      for(const a of pair) {
        panel(b,x+a*1.85,2.14,6.93,.23,.74,ochre)
        panel(b,x+a*1.85,2.14,6.95,.1,.74,buff)
      }
      jewel(b,x,2.13,6.96,.96,.58,brass,ochre)
      // Painted coffers on the soffit between the columns and wall.
      for(let j=0;j<2;j++){
        floor(b,x,1.29,1.21+2.24*j,4.34,2.03,ochre)
        floor(b,x,1.268,1.21+2.24*j,4.17,1.84,ivory)
        floor(b,x,1.24,1.21+2.24*j,.65,.63,amber)
      }
    }
    b.pop()
  })
}

function columns(p) {
  const xs=Array.from({length:10},(_,i)=>(i-4.5)*bay)
  for (const u of xs) p.solid(28+u,-8.865,2.98,1.56,20.37,1.56,{r:.78})
  p.draw(Infinity,b=>{
    for (const u of xs) {
      b.push(28+u,street,2.98)
      b.rod([0,.94,0],[0,19.61,0],.845,ivory,8,.684,false)
      b.box(0,.61,0,1.96,1.22,1.96,ochre)
      b.box(0,19.82,0,2.05,1.11,2.05,pale)
      b.pop()
    }
  })
  p.draw(133,b=>{
    for (const u of xs) {
      b.push(28+u,street,2.98)
      b.rod([0,1.14,0],[0,1.61,0],1.076,pale,10,.88)
      b.rod([0,18.78,0],[0,19.28,0],.726,buff,10,1.12)
      b.rod([0,18.61,0],[0,18.8,0],.814,brass,10)
      b.box(0,20.07,0,2.32,.31,2.32,ivory)
      b.box(0,.24,0,2.17,.6,2.17,oxide)
      for(let j=0;j<8;j++) {
        b.push(0,0,0,Math.PI*(j+.5)/4)
        b.quad([-.076,1.62,.842],[.076,1.62,.842],[.058,18.61,.693],[-.058,18.61,.693],pale)
        b.pop()
      }
      b.pop()
    }
  })
}

function galleries(p,f) {
  f.face=false
  f.shop=false
  p.face(f,Infinity,b=>{
    for(let i=-4;i<=4;i++) {
      const x=i*bay
      panel(b,x,street+7.87,.092,3.86,15.74,shadow)
      for(let j=0;j<11;j++) {
        const a=Math.PI*j/11,t=Math.PI*(j+1)/11
        b.tri([x,street+15.74,.092],[x+1.93*Math.cos(a),street+15.74+1.93*Math.sin(a),.092],
          [x+1.93*Math.cos(t),street+15.74+1.93*Math.sin(t),.092],glazing)
      }
      for(const a of pair)
        panel(b,x+a*.73,street+9.74,.174,1.31,11.51,(i+(a<0 ? 1 : 0))%3 ? glazing : lampglow)
      if(Math.abs(i)>1) panel(b,x,street+1.89,.22,3.8,3.78,ochre)
    }
  })
  p.face(f,135,b=>{
    for(let i=-4;i<=4;i++) {
      const x=i*bay
      arc(b,x,street+15.74,.297,2.23,2.23,.33,ivory,0,Math.PI,14,.15)
      for(const a of pair) b.box(x+a*2.07,street+7.87,.122,.33,15.74,.32,ivory)
      b.box(x,street+3.93,.18,4.09,.33,.48,green)
      for(let j=0;j<6;j++) panel(b,x,street+5.12+j*1.94,.26,3.89,.115,oxide)
    }
  })
  p.face(f,69,b=>{
    for(let i=-4;i<=4;i++){
      const x=i*bay
      if(Math.abs(i)<=1) door(b,x,.15,3.71,3.84,green,amber)
      for(const a of pair){
        const u=x+a*bay*.5
        if (a>0 || i===-4) lamp(b,u,street+2.83,.29)
        panel(b,x+a*1.23,street+9.76,.29,.067,11.73,brass)
        line(b,x,street+15.74,x+a*1.34,street+17.08,.153,.07,oxide)
      }
      panel(b,x,street+16.63,.162,.08,1.92,oxide)
      for (let j=0;j<6;j++) {
        const y=street+5.12+j*1.94
        for (const a of pair) {
          const u=x+a*.73
          panel(b,u,y+.12,.212,1.27,.11,0x775751)
          if ((i+j)%3) line(b,u-.41,y+.34,u+.51,y+.96,.235,.16,glazing)
        }
      }
      arc(b,x,street+15.76,.197,1.72,1.72,.048,brass,0,Math.PI,14)
      b.box(x,street+15.76,.14,3.87,.18,.31,oxide)
      if(Math.abs(i)>1) {
        b.box(x,street+2.01,.287,2.67,2.97,.18,green)
        panel(b,x,street+2.01,.396,2.47,2.72,ivory)
        print(b,x,street+2.01,.428,1+Math.abs(i))
      }
    }
    for(const a of pair) {
      floor(b,0,street+.02,2.4+a*.061,14.5,.058,brass)
      floor(b,a*7.24,street+.02,1.18,.059,2.3,brass)
    }
  })
}

// Exhibition banners hang in the two outer intercolumniations. The boat
// and flower belong to the prints hung below, at the outdoor ticket desks.
function banners(p) {
  const saffron={kind:'cloth',color:0xdf904d}
  const wine={kind:'cloth',color:0xa53c4d}
  const dark={kind:'cloth',color:0x265764}
  const canvas={kind:'cloth',color:0xffd599}
  p.draw(143,b=>{
    for(const a of pair) {
      b.push(28+bay*3*a,-11.6,2.8,Math.PI)
      for(const s of pair) {
        b.box(s*1.92,12.43,0,.087,1.14,.11,oxide)
        b.box(s*1.83,12.06,0,.25,.38,.26,gilt)
      }
      b.pop()
    }
  })
  p.draw(Infinity,b=>{
    for(const a of pair) {
      const paint=a<0 ? dark : wine
      b.push(28+bay*3*a,-11.6,2.8,Math.PI)
      b.box(0,12.05,0,4.75,.118,.17,brass)
      panel(b,0,6,0,2.76,12,paint)
      for(const s of pair) {
        b.quad([s*1.38,0,0],[s*1.49,.16,.21],[s*1.5,12,.05],[s*1.38,12,0],paint)
        panel(b,s*1.28,6,.066,.041,11.8,canvas)
      }
      panel(b,0,.34,.061,2.51,.052,canvas)
      panel(b,0,11.64,.061,2.51,.052,canvas)
      jewel(b,0,1.35,.068,.58,1.22,canvas,saffron)
      arc(b,0,8.38,.05,1.08,1.08,.11,canvas,0,2*Math.PI,21)
      if (a<0) {
        for(let i=0;i<6;i++)
          line(b,-1.14,4.81-i*.37,1.14,4.44-i*.28,.083,.143,i%2 ? green : saffron)
        b.tri([.04,5.86,.122],[1.1,5.86,.122],[.04,9.95,.122],canvas)
        b.tri([-1.11,5.86,.122],[-.1,5.86,.122],[-.1,8.11,.122],saffron)
        b.quad([-.69,5.03,.118],[.74,5.03,.118],[1.17,5.66,.118],[-1.14,5.66,.118],wine)
      } else {
        line(b,0,3.13,0,7.14,.076,.13,canvas)
        for(const s of pair) {
          b.tri([0,4.69,.118],[s*.62,5.28,.119],[s*1.13,6.73,.118],saffron)
          b.tri([0,6.34,.137],[s*1.08,7.4,.137],[s*.89,9.05,.137],canvas)
          b.tri([0,6.34,.166],[s*.41,7.83,.166],[0,9.94,.166],saffron)
        }
      }
      b.pop()
    }
  })
  p.draw(69,b=>{
    for(const a of pair) {
      b.push(28+bay*3*a,-11.6,2.8,Math.PI)
      caption(b,a<0 ? 'UPRIVER' : 'BLOOM',0,10.71,.048,.318,canvas)
      for(let j=0;j<7;j++)
        panel(b,0,2.18+.071*j,.034,j===6 ? 1.48 : .96,.023,canvas)
      b.pop()
    }
  })
}

function seats(p) {
  const oak={kind:'wood',color:0x976046}
  for (const a of pair)
    p.solid(28+a*bay*4,street+.36,7.33,3.17,.72,.74,{tag:'prop',grip:false,roof:false})
  p.draw(119,b=>{
    for (const a of pair) {
      b.push(28+a*bay*4,street,7.33)
      b.box(0,.46,0,3.17,.11,.68,oak)
      b.box(0,.77,.25,3.17,.33,.093,oak)
      for(const x of [-1.29,1.29]) {
        b.box(x,.25,0,.17,.51,.63,oxide)
        b.box(x,.72,.27,.14,.52,.118,green)
      }
      b.pop()
    }
  })
  p.draw(44,b=>{
    for (const a of pair) {
      b.push(28+a*bay*4,street,7.33)
      for(let i=0;i<4;i++) floor(b,0,.524,.204-i*.135,3.15,.019,shadow)
      panel(b,0,.77,.191,3.12,.022,shadow)
      for (const x of [-1.47,0,1.47]) {
        b.box(x,.73,0,.072,.063,.52,brass)
        b.box(x,.614,-.23,.073,.24,.074,oxide)
      }
      // An abandoned folded programme on one of the seats.
      if(a===1) {
        b.push(.47,.53,-.07,.23)
        floor(b,0,.01,0,.22,.32,ivory)
        floor(b,0,.017,-.02,.16,.19,green)
        floor(b,0,.022,.104,.14,.019,oxide)
        b.pop()
      }
      b.pop()
    }
  })
}

// Narrow rooflights flank the rotunda.
function lights(p) {
  for(const a of pair) {
    const x=28+a*20.64
    p.solid(x,base+.52,31,5.71,1.04,28.27)
    for(const s of pair)
      p.solid(x+s*1.43,base+1.04,31,28.27,1.71,2.86,{yaw:Math.PI*.5,slope:-s*1.71/2.86})
    p.draw(Infinity,b=>{
      b.push(x,base,31)
      b.box(0,.52,0,5.71,1.04,28.27,green)
      for(const s of pair) {
        b.quad([s*2.86,1.04,14.14],[s*2.86,1.04,-14.14],[0,2.75,-14.14],[0,2.75,14.14],oxide)
        b.tri([-2.86,1.04,s*14.14],[2.86,1.04,s*14.14],[0,2.75,s*14.14],tile)
      }
      b.pop()
    })
    p.draw(129,b=>{
      b.push(x,base,31)
      for(let i=-6;i<=6;i++) {
        const z=i*2.15
        for(const s of pair) {
          b.quad([s*2.73,1.21,z+1],[s*2.73,1.21,z-1],[s*.12,2.77,z-1],[s*.12,2.77,z+1],i%4===1 ? amber : glazing)
          b.beam([s*2.86,1.07,z-1.08],[0,2.78,z-1.08],.099,.132,patina)
        }
      }
      b.box(0,2.76,0,.27,.23,28.42,patina)
      b.pop()
    })
  }
}

export function vault(p) {
  const settings={mural:false,roof:false,accent:0x537879}
  const hall=p.mass(1,8.4,55,54,base,'arc',0xc6a487,{...settings,cut:1.6})
  const front=hall.faces.find(f=>f.nz<-.99)
  galleries(p,front)
  p.mass(14,17,42,45,drum,'arc',0xb8947f,{...settings,round:14,base,trim:false})
  columns(p)
  banners(p)
  seats(p)
  tympanum(p)
  dome(p)
  lights(p)
}
