import { bays, trim } from '../fronts.js'
import { spell } from './atlas.js'
import { prepareLetters, raised } from './metal.js'
import { emblem } from './emblems.js'
import { setType } from './ink.js'

const cream=0xffe8be, white=0xf6efdb, blue=0x427286, charcoal=0x282335, navy=0x343c56
const gold=0xfab557, red=0xb44237, teal=0x24625d, mint=0x85d9bf
const steel={kind:'iron',color:0x4e4148}
const bolt={kind:'zinc',color:0xc39362}
const shade={kind:'iron',color:0x292631}

// Axis, location along the street and optional set-back plane. A small
// number of high blind ends are best seen across the roof next door.
const paint={
  '-8,3':['-z',8.5,19,'ANCHOR','COFFEE','FRESH ROAST',5,5,0,.5,navy,cream,gold],
  '-11,6':['+z',42.5,null,'FIVE CENT','WASH','LAUNDRY',3,4,0,.1,blue,white,mint],
  '7,4':['+x',16,null,'GLAZE','& FIRE','WAREHOUSE',5,5,1,.66,teal,cream,white],
  '-10,8':['+z',16.5,null,'FOLDING','BOX','FACTORY',4,6,0,.15,red,white,gold],
  '-4,8':['+x',12.5,null,'LESLIE BROS.','PRINT','& PLATE',4,7,2,1,navy,cream,white],
  '-7,12':['-x',19.5,null,'SHEET','MUSIC','MURPHY & CO.',5,6,0,.83,charcoal,cream,gold],
  '-5,14':['-z',12.5,null,'SHIRT','MAKERS','CUT TO FIT',4,6,0,.11,blue,white,cream],
  '-3,15':['-z',46.5,null,'MAP','ROOM','LIBRARY',3,5,1,.7,teal,gold,cream],
  '-2,13':['+x',13,null,'MINT','SAVINGS','DAILY INTEREST',5,5,2,.9,charcoal,white,gold],
  '4,12':['+x',41.5,null,'FOUNDRY','TYPE','SET HERE',4,7,1,.2,red,cream,white],
  '11,9':['-x',40.8,null,'LENS','WORKS','DEVELOPING',3,5,0,.55,navy,gold,white],
  '11,14':['-z',40.1,null,'HART & CO.','SIGN','PAINTERS',4,6,1,.7,teal,cream,gold]
}
const enamel={
  '5,14':['+x',12.6,36.5,'HOTEL','LARK',.5,1,0x215353,0xffbd52,0xffdea2],
  '9,11':['+z',12.3,null,'ART','SUPPLY',.8,1,0x8e363a,0xffdea0,0x7de1d0],
  '10,5':['-x',43,null,'BATHS','GROVE',.12,2,0x32384f,0x6eddd6,cream],
  '-6,7':['+x',18,null,'ROOMS','PARK',.8,1,0x632f4d,0xff856c,white],
  '-3,9':['+x',44.5,null,'RADIO','HORN',.18,3,0x363245,0xffc777,0x74e2d9],
  '0,11':['+x',12,null,'CLUB','VAULT',.5,2,0x343858,0xffdf93,0xdba159]
}
const roof={
  '9,13':['+z',28,22.8,'STUDIOS',8.7,26,4.66,0xf9cf8a],
  '4,14':['+x',39.5,null,'COBALT',0,24.2,5.4,0x75dfef],
  '-7,8':['+z',28,null,'ALTO',0,26.8,7.52,0xfb8a73],
  '5,-1':['-x',43,null,'HARBOR',0,19.7,4.16,0xffaf60]
}

// Reserve only the windows actually converted to a sign. Depth of
// each panel and its trims is small enough to stay inside the piers.
function opening(f,nx,ny,start,side) {
  const {rows,cols,w,h}=bays(f)
  if(rows<ny+start||cols<nx)return
  const x=(Math.round((cols-nx)*side)-(cols-nx)*.5)*w
  const y=f.top-(ny*.5+start)*h
  const width=w*nx, height=h*ny
  f.art=f.mural=true
  f.muralRect=[x-width*.5+.1,y-height*.5+.1,x+width*.5-.1,y+height*.5-.1]
  return {x,y,width,height}
}

const solid=[1268/1280,15/976],wash=[solid,solid,solid,solid]
const letter=color=>({kind:'brick',color})
const ground=color=>({kind:'stone',color})
function swath(b,x,y,w,h,style) {
  const l=x-w/2,r=x+w/2,t=y+h/2,f=y-h/2
  b.quad([l,f,.027],[r,f,.027],[r,t,.027],[l,t,.027],style,wash)
}

function crest(b,word,y,r,style) {
  b.push(0,y,0)
  const cut=(ax,ay,bx,by,t=.12)=>{
    const m=t*.5/Math.hypot(bx-ax,by-ay),dx=(by-ay)*m,dy=(ax-bx)*m
    const a=(x,y)=>[x*r,y*r,.068]
    b.quad(a(ax+dx,ay+dy),a(bx+dx,by+dy),a(bx-dx,by-dy),a(ax-dx,ay-dy),style,wash)
  }
  const ring=(x,y,rad,t)=>{
    for(let i=0;i<10;i++) {
      const a=i*.62832, e=a+.62832
      cut(x+Math.cos(a)*rad,y+Math.sin(a)*rad,x+Math.cos(e)*rad,y+Math.sin(e)*rad,t)
    }
  }
  if(word==='ANCHOR') {
    ring(0,.86,.18,.103)
    cut(0,.66,0,-.85,.18)
    cut(-.62,.46,.62,.46)
    for(const end of [-1,1]) {
      cut(0,-.854,end*.78,-.21,.155)
      cut(end*.78,-.28,end*.78,.1,.18)
      cut(end*.81,.047,end*.47,-.16,.16)
    }
  } else if(word==='SHIRT') {
    for(const end of [-1,1]) {
      cut(0,-1,end*1.26,.56,.16)
      cut(end*1.26,.56,end*.7,.86)
      cut(end*.7,.86,0,.16)
    }
  } else if(word==='LENS') {
    ring(0,0,.76,.22)
    ring(0,0,.34,.11)
    cut(-1.08,-1,-.66,-.49)
  } else if(word==='SHEET') {
    cut(-.65,-.26,-.65,.55,.17)
    cut(.61,.1,.61,.91,.17)
    cut(-.71,.56,.69,.87,.23)
    ring(-.84,-.51,.247,.24)
    ring(.41,-.14,.247,.24)
  } else if(word==='FOLDING') {
    for(const s of [-1,1]){
      cut(0,-.17,s*.95,.32)
      cut(s*.95,.32,s*.95,-.54)
      cut(s*.95,-.54,0,-1)
      cut(0,.83,s*.95,.32)
    }
    cut(0,-.17,0,-1)
  } else if(word==='MINT') {
    for (const side of [-1,1])for(let j=0;j<3;j++) {
      cut(side*.25,.62-j*.45,side*(2.32-.48*j),.88-j*.55,.21)
    }
    cut(0,-.89,0,.92,.24)
  } else if(word==='LESLIE BROS.') {
    // A letterpress roller and its bent handle.
    cut(-1.12,.59,1.12,.59,.61)
    cut(0,.03,0,-1.08,.28)
    cut(-1.22,.044,1.22,.044,.15)
    for(const s of [-1,1])cut(s*1.22,0,s*1.22,.61,.11)
  } else if(word==='GLAZE') {
    cut(-1.28,.26,1.28,.26,.21)
    cut(-.58,-.9,.58,-.9,.2)
    for(const s of [-1,1]) {
      cut(s*1.18,.16,s*.84,-.48,.19)
      cut(s*.84,-.48,s*.39,-.87,.17)
      cut(s*.23,.52,s*.43,1.06,.14)
    }
  } else if(word==='FIVE CENT') {
    // Soap bubbles escaping over the rim of a tub.
    cut(-1.1,-.18,1.1,-.18,.21)
    for(const s of [-1,1])cut(s*.91,-.23,s*.72,-.8)
    cut(-.78,-.8,.78,-.8,.15)
    ring(-.44,.25,.28,.12)
    ring(.34,.58,.4,.155)
  } else if(word==='HART & CO.') {
    cut(-.16,-.29,1.1,.97,.21)
    cut(-.18,-.53,-.54,-.17,.18)
    cut(-.57,-.13,-1.12,-1,.19)
    cut(-1.12,-1,-.14,-.52,.19)
    cut(-.45,-.4,-.81,-.75,.24)
  } else if(word==='FOUNDRY') {
    // Side view of a cast sort with its characteristic nick.
    cut(-.67,.6,.67,.6,.42)
    cut(-.44,.53,-.44,-.78,.29)
    cut(.44,.53,.44,-.115,.29)
    cut(.44,-.38,.44,-.78,.29)
    cut(-.68,-.81,.68,-.81,.18)
    cut(-.37,.91,.37,.91,.14)
  } else if(word==='MAP') {
    cut(-.84,-.81,.82,.82,.27)
    cut(-.28,.48,.91,.85,.15)
    cut(.83,.86,.42,-.36,.15)
    cut(-.63,-.52,-.56,.08)
  }
  cut(-3.64,0,-1.86,0,.091)
  cut(3.64,0,1.86,0,.091)
  b.pop()
}

function trade(p,f,entry) {
  const [,,,name,product,line,nx,ny,start,side,hue,ink,accent]=entry
  const s=opening(f,nx,ny,start,side)
  if(!s)return
  const {x,y}=s,w=s.width-1.38,h=s.height-1.48
  const reverse=name==='ANCHOR'||name==='MINT'||name==='FOUNDRY'||name==='FIVE CENT'
  const tilt=product==='MUSIC'||product==='SIGN'||product==='ROOM'
  const small=name.length>8
  p.face(f,Infinity,b=>{
    b.push(x,y,0)
    if(reverse)swath(b,0,0,w,h,ground(hue))
    else swath(b,0,-h*.109,w,h*.425,ground(hue))
    swath(b,0,-h*.326,w,.156,letter(accent))
    swath(b,0,-h*.474,w,.091,letter(accent))
    if(!reverse)swath(b,0,h*.26,w*.97,.099,letter(ink))
    crest(b,name,h*.373,Math.min(h*.094,w*.116),letter(accent))
    const nameH=h*(small?.116:.177)
    spell(b,name,0,h*.156,.068,w*.924,nameH,letter(small?accent:ink),small?.19:.124)
    const extra=h*.308
    if(tilt||product==='COFFEE') {
      spell(b,product,.115,-h*.108-.165,.048,w*.873,extra,letter(charcoal),.09,tilt?.126:0)
    }
    spell(b,product,0,-h*.108,.068,w*.88,extra,letter(reverse?ink:cream),.09,tilt?.126:0)
    spell(b,line,0,-h*.4,.068,w*.873,h*.087,letter(accent),.246)
    b.pop()
  },'fresco')
  const stone={color:trim(f.m).stone,kind:'stone'},cap={color:f.m.color,kind:f.m.kind}
  p.face(f,220,b=>{
    for(const side of [-1,1]) {
      b.box(x+side*(w*.5+.28),y,.072,.21,h+.54,.16,cap)
      b.box(x,y+side*(h*.5+.24),.082,w+.79,.148,.23,stone)
    }
  })
  p.face(f,123,b=>{
    for(const end of [-1,1]) {
      const u=x+end*(w*.5+.28)
      for(let j=0;j<ny;j++) {
        const v=y+h*((j+.5)/ny-.5)
        b.box(u,v,.155,.275,.207,.067,steel)
        b.rod([u,v,.18],[u,v,.23],.048,bolt,6)
      }
      if(end===1&&reverse) {
        b.box(u,y,.247,.138,h+.38,.15,steel)
        for(const dy of [-.42,-.06,.36])b.box(u,y+h*dy,.255,.181,.187,.194,bolt)
      }
    }
  })
}

// A projecting enamel spine. The short horizontal name over the longer
// vertical lettering shares its building's rhythm of arches and floors.
function blade(p,f,entry) {
  const [,,,cap,word,side,start,body,face,edge]=entry
  const rows=word.length+3
  const s=opening(f,1,rows,start,side)
  if(!s)return
  prepareLetters(word)
  const {x,y}=s,w=s.width-.26,h=s.height-.64
  const skin={kind:'iron',color:body}, lamp={kind:'light',color:face,glow:-1.51}
  const rim={kind:'zinc',color:edge,glow:-.82}
  const label=cap==='ART'||cap==='RADIO', cut=cap==='HOTEL'||cap==='ROOMS'
  const end=h*.5-1.61
  const crown=w*(label?1.28:.98)
  p.solid(f.x+f.nz*x+f.nx*.258,y,f.z-f.nx*x+f.nz*.258,w,h,.52,
    {yaw:f.yaw,tag:'sign',grip:false,roof:false})
  p.face(f,Infinity,b=>{
    b.box(x,y,.187,w,h,.42,skin)
    b.box(x,y+end,.233,crown,2.23,.54,skin)
    for(const side of [-1,1])b.box(x+side*(w*.5-.075),y,.427,.114,h,.089,rim)
  })
  const at=y+h*.5-3.35, stride=(h-4.73)/word.length
  p.face(f,Infinity,b=>{
    spell(b,cap,x,y+end,.553,crown*.89,Math.min(1.45,crown/cap.length*1.52),rim,.13)
    for(let i=0;i<word.length;i++) {
      const u=at-(i+.5)*stride
      spell(b,word[i],x+.055,u-.086,.414,w*.718,stride*.798,shade)
      spell(b,word[i],x,u,.444,w*.718,stride*.798,lamp)
    }
  },'fresco')
  p.face(f,240,b=>{
    for(const dy of [-1,1])b.box(x,y+end+dy*1.05,.529,crown+.08,.085,.072,rim)
    if(cut) {
      for(let j=0;j<3;j++)b.box(x,y-h*.5+.15+j*.27,.445,w*(.34+j*.18),.097,.077,rim)
    } else {
      for(const j of [-1,1])b.beam([x,y-h*.5+.15,.445],[x+j*w*.39,y-h*.5+1.2,.445],.112,.102,rim)
    }
  })
  p.face(f,115,b=>{
    emblem(b,word,x,y+h*.5,w,lamp,rim,skin)
    for(let i=0;i<word.length;i++) {
      const v=at-(i+.5)*stride
      raised(b,word[i],x,v,.568,w*.718,stride*.798,.176,lamp)
    }
    for(const side of [-1,1]) {
      const u=x+side*(w*.5-.06)
      for(let j=0;j<=rows;j++) {
        const v=y-h*.5+h*j/rows
        b.box(u,v,.437,.164,.22,.092,steel)
        b.box(u,v,.489,.073,.079,.061,rim)
      }
      for(let j=0;j<3;j++) {
        const v=y+end+(j-1)*.52
        b.box(x+side*(crown*.5+.15),v,.423,.49,.191,.096,bolt)
      }
    }
    for (let i=1;i<word.length;i++)b.box(x,at-i*stride,.401,w-.27,.036,.028,steel)
  })
}

function connections(b,word,w,base,z,h) {
  // Short insulated leads behind the stamped faces. Each emerges
  // from the lower stroke and hangs down to the lamp on the sill.
  let i=0
  setType(word,0,w,.148,(ch,u,step)=>{
    const v='IT'.includes(ch)?.5:'COSU'.includes(ch)?.34:.156
    const x=u+step*v,y=base+h*.117,back=z-.44
    const light=(i+.5-word.length*.5)*w/word.length
    b.box(x,y,z-.236,.218,.173,.269,shade)
    b.box(x,y,z-.361,.153,.128,.069,steel)
    b.rod([x,y,z-.387],[x,y,z-.473],.044,bolt,7)
    let p=[x,y,z-.465]
    const lift=y-base+.241
    for(let j=1;j<=7;j++) {
      const t=j/7,s=4*t*(1-t)
      const q=[x+(light-x)*t,y-t*lift-s*(i%2?.31:.55),back-.13*s+.117*t]
      b.rod(p,q,.022,shade,5,.022,false)
      p=q
    }
    i++
  })
  for(const side of [-1,0,1]) {
    const u=side*w*.424
    for(const v of [z-.22,-2.97]) {
      for(const dx of [-.24,.24])for(const dz of [-.21,.21]) {
        const at=v===-2.97?.18:.205
        b.rod([u+dx,at,v+dz],[u+dx,at+.034,v+dz],.041,bolt,6)
      }
    }
  }
}

function rooftop(p,f,entry) {
  const [,,,word,x,w,h,hue]=entry
  if(!f.m.roof || w+2*Math.abs(x)>f.width-.55)return
  prepareLetters(word)
  const base=2.31,rail=base+h*.5
  const z=-1.09, n=word.length, step=w/n
  f.m.billboard=[f]
  const at=(u,y,v,a,c,d,grip=false)=>p.solid(
    f.x+f.nz*(x+u)+f.nx*v,f.top+y,f.z-f.nx*(x+u)+f.nz*v,
    a,c,d,{yaw:f.yaw,tag:'sign',grip,roof:grip})
  // Only the continuous head rail takes a swing. The open steelwork
  // behind the face is too fine to catch a hook or pass through.
  at(0,base+h-.08,z-.18,w+.178,.16,.238,true)
  at(0,rail-.12,z-.045,w,h-.054,.39)
  for(const s of [-1,0,1]) {
    const u=s*w*.424
    at(u,base*.5,z-.22,.19,base,.24)
    const rise=base+h-.19,reach=2.97+z-.21
    for(let i=0;i<3;i++) {
      const t=(i+.5)/3
      at(u,t*rise,-2.97+t*reach,.142,rise/3,reach/3+.08)
    }
  }
  const front={kind:'paint',color:hue,glow:-1.34}
  p.face(f,Infinity,b=>{
    b.push(x,f.top,0)
    spell(b,word,0,rail,z+.091,w,h,front,.148)
    spell(b,word,0,rail,z-.061,w,h,steel,.148,0,true)
    b.pop()
  },'fresco')
  p.face(f,Infinity,b=>{
    b.push(x,f.top,0)
    b.box(0,base-.042,z-.24,w+.47,.18,.32,steel)
    b.box(0,base+h-.08,z-.18,w+.178,.16,.238,steel)
    for(const side of [-1,0,1])b.box(side*w*.424,(base+h)*.5,z-.22,.19,base+h,.24,shade)
    b.pop()
  })
  p.face(f,240,b=>{
    b.push(x,f.top,0)
    for(const side of [-1,0,1]) {
      const u=side*w*.424
      b.beam([u,.02,-2.97],[u,base+h-.19,z-.21],.126,.136,steel)
    }
    for(let i=0;i<n;i++){
      const u=(i+.5-n*.5)*step,v=z-.11
      b.quad([u-.036,base,v],[u+.036,base,v],[u+.036,base+h,v],[u-.036,base+h,v],steel)
    }
    b.pop()
  })
  p.face(f,126,b=>{
    b.push(x,f.top,0)
    raised(b,word,0,rail,z+.16,w,h,.274,front,steel,.148)
    // Slender laths across the frame carry the backs of the letters.
    const bars=Math.ceil(h/.62)
    for(let i=1;i<bars;i++)b.box(0,base+i*h/bars,z-.172,w,.036,.061,steel)
    const studs=Math.ceil(w/.93)
    for(let i=0;i<=studs;i++)b.box((i/studs-.5)*w,rail,z-.201,.029,h,.047,steel)
    const turn=step*.39
    for (let i=0;i<n;i++) {
      const u=(i+.5-n*.5)*step
      b.beam([u-turn,base,z-.32],[u+turn,base+h-.17,z-.32],.056,.068,steel)
      b.beam([u+turn,base,z-.32],[u-turn,base+h-.17,z-.32],.056,.068,steel)
      b.box(u,base-.24,z-.17,.53,.269,.32,shade)
      b.box(u,base-.24,z,.378,.08,.051,front)
    }
    for(const side of [-1,0,1]) {
      const u=side*w*.424
      b.box(u,.106,z-.22,.76,.21,.68,steel)
      b.box(u,.094,-2.97,.66,.184,.63,steel)
      b.box(u,base-.12,-1.736,.109,.124,1.43,steel)
    }
    b.pop()
  })
  p.face(f,66,b=>{
    b.push(x,f.top,0)
    connections(b,word,w,base,z,h)
    b.pop()
  })
}

export function headline(p,site,locate) {
  const entry=paint[site]||enamel[site]||roof[site]
  if (!entry)return
  const [dir,centre,depth]=entry
  const f=locate(p,dir,centre,depth)
  if(f)(paint[site]?trade:enamel[site]?blade:rooftop)(p,f,entry)
}
