import {frame,floor,patina,ink,blue,flash,brass,ox,material,signs} from './drawing.js'
import {canopy,greenery} from './gallery.js'

const maple=material(0xab7454,'wood'), pale=material(0xd9a570,'wood')
const kraft=material(0xbf8e67,'paper'), black=material(0x3f323b,'wood')
const aqua=material(0x327379,'paint'), red=material(0xad3a3c,'paint')
const paper=material(0xe5cbad,'paper'), yellow=material(0xde9449,'paper')
const porcelain=material(0xdcb19c,'ceramic'), teal=material(0x578389,'ceramic')

// The same small group of people put both roofs to work. A row of proofs
// dries in the wind, and across the yard a rack holds samples of mouth-blown
// sheet glass up to the light.
function drying(s,x,y,z,glass) {
  const {b}=s
  const beam=glass?patina:maple
  for(const k of signs){
    const u=x+2.26*k
    b.box(u,y+1.182,z,.093,2.364,.093,beam)
    b.box(u,y+.102,z,.339,.204,.364,ink)
    b.box(u,y+2.306,z,.128,.118,.128,brass)
    b.beam([u,y+1.123,z],[u,y+.044,z-.739],.064,.065,beam)
    b.box(u,y+.039,z-.381,.111,.078,.897,beam)
    s.contact(u,y,z-.253,.477,.804)
    s.box(u,y+1.18,z,.186,2.365,.237)
  }
  const sag=glass?0:.223
  function wire(t) {
    return [x+4.52*(t-.5),y+2.209-4*sag*t*(1-t),z]
  }
  if(glass) {
    b.beam(wire(0),wire(1),.084,.102,beam)
    b.box(x,y+1.024,z,4.51,.081,.082,beam)
  }else for(let i=0;i<7;i++)b.beam(wire(i/7),wire((i+1)/7),.026,.027,black)
  const samples=y>55?[0x67839b,0x59a196,0x91b6ac,0xf9bf79,0xec9e63,0xb55c46,0x642743]:
    [0x613442,0xaf5250,0xdb7656,0xe8b36f,0xf1cd87,0xde9961,0x8c4f54]
  for(let j=0;j<7;j++){
    if(j===1&&!glass)continue
    const [u,v]=wire((j+.5)/7),w=glass?.242:.218
    const base=glass?y+1:v-(j%3===1?.526:.624)
    const color=glass?material(samples[j],'glass'):paper
    if(glass) color.glow=.61
    const skew=glass?0:.019*(j-2)
    const reach=glass?.043:.139+.083*Math.cos(j*11.4)
    function at(a,c,lift=0) {
      return [u+w*a+skew*c,v+(base-v)*c,z+reach*c+lift]
    }
    const a=at(-1,1),c=at(1,1),d=at(1,0),e=at(-1,0)
    b.quad(a,c,d,e,color)
    b.quad(e,d,c,a,color)
    s.detail(g=>{
      if(glass){
        g.beam(a,d,.044,.041,brass)
        if(y>55)g.beam(e,c,.044,.045,brass)
        else g.beam(at(-1,.5),at(1,.5),.034,.046,patina)
        return
      }
      for(const k of signs) {
        const t=(j+.5+k*.241)/7
        const [x1,v1]=wire(t)
        g.box(x1,v1,z,.033,.129,.073,pale)
      }
      // Proofs of the same small sailing print in three colour separations.
      const pigment=[red,ox,aqua][j%3]
      const p=(a,c)=>at(a,c,.013)
      g.tri(p(-.81,.71),p(-.161,.65),p(-.161,.218),pigment)
      g.tri(p(-.089,.65),p(.677,.604),p(-.089,.119),j%2?aqua:ink)
      g.quad(p(-.48,.796),p(.45,.751),p(.85,.65),p(-.72,.739),ink)
      g.tri(p(-.882,.881),p(.938,.789),p(-.61,.823),teal)
      const sun=i=>p(.451+.267*Math.cos(i*Math.PI*.25),.216-.09*Math.sin(i*Math.PI*.25))
      for(let i=1;i<7;i++)g.tri(sun(0),sun(i),sun(i+1),j%2?yellow:red)
    })
  }
  if(glass)s.box(x,y+1.613,z,4.58,1.257,.146)
}

function worktop(s,x,y,z,glass=false) {
  const {b}=s
  const board=glass?blue:maple
  const top=y+.913
  b.box(x,top-.067,z,2.421,.134,.865,board)
  b.box(x,top-.103,z+.423,2.459,.059,.038,black)
  for(const k of signs) {
    const u=x+.917*k
    for(const j of signs)b.beam([u,y,z+.364*j],[u,top-.083,z-.278*j],.075,.101,black)
    b.box(u,y+.488,z,.063,.077,.63,pale)
  }
  b.box(x,y+.475,z,1.916,.081,.094,board)
  s.contact(x,y,z,1.91,.858)
  s.solid(x,y+.45,z,2.427,.904,.851)
  s.detail(b=>{
    if(glass) {
      // Three stacked sheets in wood separators, and a set of short-necked
      // vessels that have already come out of the annealing oven.
      for(let j=0;j<5;j++)b.box(x-.672,top+j*.059+.03,z,.777,.048,.522,j%2?teal:blue,.019*j)
      for(let j=0;j<3;j++) {
        const u=x+.19+j*.346, v=z+.177*Math.cos(2*j), h=j===1?.597:.441
        const m=j===0?porcelain:j===1?teal:brass
        const p=k=>[u,top+h*k,v]
        b.rod(p(0),p(.55),.096,m,7,.153,false)
        b.rod(p(.55),p(.817),.153,m,7,.062,false)
        b.rod(p(.815),p(1),.066,m,7,.081)
        b.rod(p(1),p(1.014),.049,ink,7)
      }
    } else {
      b.box(x-.121,top+.037,z,.635,.071,.57,paper,-.178)
      b.box(x-.393,top+.086,z-.078,.551,.026,.631,kraft,.213)
      b.box(x-.852,top+.025,z,.276,.059,.772,aqua,-.137)
      for(let j=0;j<3;j++) {
        const u=x+.624+j*.143,v=z-.149+.158*j
        const m=[red,porcelain,aqua][j]
        b.rod([u,top,v],[u,top+.246,v],.113,m,7)
        b.rod([u,top+.251,v],[u,top+.267,v],.096,ink,7)
        if(j===1)for(const k of signs)b.rod([u,top+.255,v],[u+k*.19,top+.617,v+.037],.014,pale,4)
      }
    }
  })
}

function seat(s,x,y,z) {
  const {b}=s
  for(const k of signs) {
    const u=x+k*.74
    b.box(u,y+.213,z,.088,.426,.553,black)
    b.box(u,y+.662,z-.241,.067,.503,.059,patina)
  }
  for(let i=-1;i<=1;i++)b.box(x,y+.456,z+i*.176,1.953,.072,.156,maple)
  b.box(x,y+.793,z-.228,1.931,.203,.062,pale)
  s.contact(x,y,z,1.52,.658,.57)
  s.solid(x,y+.231,z,1.95,.462,.556)
}

function herb(s,x,y,z,seed){
  s.detail(g=>greenery(g,x,y,z,1.437,seed,true))
  s.contact(x,y,z,1.387,.859,.61)
  s.box(x,y+.427,z,1.401,.854,.654)
}

function stack(s,x,y,z,large=false) {
  const {b}=s
  const h=large?2.611:1.426
  b.box(x,y+.173,z,1.803,.347,1.168,ink)
  b.box(x,y+.37,z,1.921,.091,1.261,flash)
  b.box(x,y+.719,z,1.682,.668,1.03,blue)
  b.box(x,y+1.076,z,1.729,.083,1.072,patina)
  s.contact(x,y,z,1.723,1.236,.67)
  s.solid(x,y+.558,z,1.844,1.116,1.181)
  for(const sign of signs) {
    const u=x+.429*sign,v=1.116+y,h1=h*(sign>0?1:.715)
    const p=n=>[u,v+n*h1,z]
    b.rod(p(0),p(.865),.216,blue,8,.216,false)
    b.rod(p(.79),p(.96),.231,ink,8,.231,false)
    b.rod(p(.95),p(1),.389,flash,8,.218)
    s.solid(u,v+h1*.5,z,.55,h1,.551)
    s.detail(g=>{
      g.rod(p(.046),p(.132),.321,flash,8,.247)
      g.rod(p(.79),p(.885),.266,patina,8,.286)
      for(const t of [.44,.689])g.rod(p(t),p(t+.021),.237,flash,7,.237,false)
    })
  }
}

function freight(s,x,y,z) {
  const {b}=s
  for(let j=0;j<3;j++) {
    const u=x+.95*(j===1?1:0),v=y+.69*(j===2?1:0)
    b.box(u,v+.334,z,.873,.67,.841,maple)
    s.detail(g=>{
      for(const k of signs)g.box(u+k*.316,v+.345,z,.068,.69,.874,black)
      g.box(u,v+.326,z+.426,.287,.26,.017,kraft)
      g.box(u,v+.373,z+.437,.119,.105,.023,paper)
    })
  }
  b.box(x+.374,y+.046,z,2.168,.091,1.04,black)
  s.contact(x+.416,y,z,1.967,.964,.66)
  s.solid(x,y+.677,z,.916,1.356,.875)
  s.solid(x+.95,y+.34,z,.927,.68,.875)
}

export function terraces(site) {
  const {r,X,Z,kit}=site
  if(site.print) {
    frame(site,0,Z(2),0,1,r.w,s=>{
      const y=floor(16)
      canopy(s,-2.313,y,3.974,1.462)
      worktop(s,-2.275,y,.979)
      drying(s,-2.275,y,4.047,false)
      herb(s,2.886,y,3.664,118)
    })
    frame(site,X(2),0,1,0,r.d,s=>{
      const y=floor(16)
      seat(s,2.412,y,.676)
      herb(s,8.19,y,3.265,901)
    })
    frame(site,X(3),0,1,0,r.d,s=>{
      const y=floor(14)
      freight(s,6.974,y,1.126)
      stack(s,-3.211,y,.932)
    })
    frame(site,0,Z(3),0,1,r.w,s=>{
      const y=floor(11)
      freight(s,-5.953,y,.938)
      herb(s,7.047,y,3.744,914)
      drying(s,2.37,y,4.21,false)
    })
  }else{
    frame(site,0,Z(1),0,-1,r.w,s=>{
      const y=floor(15)
      canopy(s,-4.865,y,4.121,1.732)
      seat(s,-4.9,y,.952)
      herb(s,-5.906,y,3.824,821)
      herb(s,3.413,y,3.936,79)
      drying(s,4.831,y,1.42,true)
    })
    frame(site,0,Z(4),0,1,r.w,s=>{
      const y=floor(19)
      stack(s,-5.517,y,.882,true)
      freight(s,-1.164,y,.94)
    })
    frame(site,0,Z(3),0,1,r.w,s=>{
      const y=floor(21)
      worktop(s,0,y,.937,true)
      seat(s,4.948,y,.731)
      herb(s,-5.579,y,3.832,90)
      drying(s,.46,y,4.308,true)
    })
  }
  kit.cut()
}
