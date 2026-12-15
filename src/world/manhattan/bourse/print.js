import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

const width=512,height=384
const ink='#1f1c31',plum='#39273b',wool='#ffddaa',ocher='#b36a43',foil='#f2b861'
const sage='#5bb0a2',wine='#813649',cream='#fff2ca',teal='#28545e'
const names=[
  'TIDE HALL','THE WIRE','NINE BELLS','FACET','QUAY & QUILL',
  'ARGENT','LEDGER HALL','MUTUAL','GILDED PAGE','COPPER WORKS',
  'CAPITAL COURT','MAP LIBRARY','LAPIS','MASON GUILD','LEAF & FOIL',
  'CHARTER','BELVEDERE','FIRED EARTH','LEDGER WALK'
]

// One print tray holds the clock, the seal, six interiors, narrow strips
// of frieze and all the handbills above the doors.
function part(x,y,w,h,margin=1.6) {
  const left=(x+margin)/width,right=(x+w-margin)/width
  const top=1-(y+margin)/height,bottom=1-(y+h-margin)/height
  return [[left,bottom],[right,bottom],[right,top],[left,top]]
}
export const picture=i=>part(i%4*128,Math.floor(i/4)*128,128,128)
export const frieze=i=>part(i%4*128,256,128,28)
export const title=i=>part(i%4*128,284+20*Math.floor(i/4),128,20,1)

function box(c,color,x,y,w,h) {
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function disc(c,color,x,y,r) {
  c.fillStyle=color
  c.beginPath()
  c.arc(x,y,r,0,2*Math.PI)
  c.fill()
}
function path(c,color,fill,width,pts) {
  c.beginPath()
  for(let i=0;i<pts.length;i+=2) {
    if(!i)c.moveTo(pts[i],pts[i+1])
    else c.lineTo(pts[i],pts[i+1])
  }
  if(fill) {
    c.fillStyle=color
    c.fill()
  } else {
    c.strokeStyle=color
    c.lineWidth=width
    c.stroke()
  }
}
const poly=(c,t,...pts)=>path(c,t,true,0,pts)
const line=(c,t,w,...pts)=>path(c,t,false,w,pts)
function fade(c,start,end,y=0,z=128) {
  const bar=c.createLinearGradient(0,y,0,z)
  bar.addColorStop(0,start)
  bar.addColorStop(1,end)
  return bar
}

function radiate(c,x,y,n,paint) {
  c.save()
  c.translate(x,y)
  for(let i=0;i<n;i++) {
    paint(i)
    c.rotate(Math.PI*2/n)
  }
  c.restore()
}

function timepiece(c) {
  box(c,fade(c,teal,ink),0,0,128,128)
  radiate(c,64,64,4,()=>{
    poly(c,foil,34,58,58,34,58,58)
    poly(c,plum,39,57,57,39,57,57)
    disc(c,wool,51,51,3.2)
    line(c,sage,1.5,31,52,52,31)
  })
  for(const [r,t] of [[62,ink],[60,foil],[56,ocher],[54,ink],[51,fade(c,wool,'#e5945a')],[48,cream]])disc(c,t,64,64,r)
  radiate(c,64,64,60,i=>{
    if(i%5===0) {
      box(c,plum,-2.35,-48,4.7,12)
      box(c,'#c47d47',-.68,-47,1.36,10)
    } else box(c,i%2?ink:ocher,-.78,-47,1.55,4)
  })
  for(const [r,t] of [[30,foil],[29,wool]])disc(c,t,64,64,r)
  radiate(c,64,64,12,()=>disc(c,ocher,0,-31.5,1.09))
  poly(c,ink,73,71,63,67,42,51,39,45,46,46,66,61)
  poly(c,ink,57,72,62,61,92,35,67,66)
  line(c,wine,1,68,51,48.5,104)
  disc(c,ink,64,64,5.2)
  disc(c,foil,64,64,2.3)
  poly(c,'#fffcea27',1,74,62,0,87,0,25,91)
}

function lobby(c) {
  box(c,fade(c,'#884859',ocher),0,0,128,128)
  box(c,fade(c,'#e88b51',wool,18,94),21,18,86,83)
  for(let i=0;i<10;i++)box(c,i%3?ocher:wine,24+8.6*i,35,2,56)
  for(const h of [40,61,68,91])box(c,wine,14,h,100,3)
  box(c,plum,0,95,128,34)
  for(let i=0;i<11;i++)line(c,'#98585a',1.1,14*i-6,128,46+3.5*i,95)
  for(const h of [98,103,111,124])box(c,'#9e6750',0,h,128,.9)
  box(c,wine,26,84,76,13)
  box(c,ink,26,84,76,3.5)
  for(let i=0;i<7;i++)box(c,foil,29+i*10.6,87,1.2,9)
  for(const x of [34,84]) {
    box(c,ink,x,74,1.6,11)
    poly(c,teal,x-2,74,x+3,74,x+7,79,x-6,79)
    box(c,wool,x-6,79,13,1)
  }
  for(const x of [3,17,107,121]){
    box(c,x<10||x>120?ink:plum,x-4,0,9,122)
    box(c,foil,x-2,0,1.2,112)
    box(c,plum,x-5,12,12,6)
  }
  for(let i=-4;i<=4;i++) {
    const x=64+i*7.6,h=39-Math.abs(i)*3.25
    box(c,wine,x,0,1.8,h)
    box(c,cream,x-1,h-14,4,15)
    disc(c,'#ffe59765',x+1,h-6,7)
  }
  box(c,teal,47,81,10,3)
  box(c,ink,53,77,4,4)
}

function clockshop(c) {
  box(c,fade(c,ink,teal),0,0,128,128)
  for(const [x,y,r] of [[33,42,23],[85,36,15],[66,65,24],[107,56,10]]) {
    disc(c,ink,x,y+2,r+4)
    disc(c,ocher,x,y,r+2)
    disc(c,r>18?wool:sage,x,y,r)
    radiate(c,x,y,12,()=>box(c,ink,-1,-r+1,2,r*.19))
    const angle=(x*.062+y*.04)
    line(c,plum,2.1,x+r*.71*Math.sin(angle),y-r*.71*Math.cos(angle),x,y,x+r*.51,y-r*.24)
    disc(c,wine,x,y,2)
  }
  box(c,ink,7,89,114,40)
  for(const x of [18,42,70,93,116]) {
    box(c,ocher,x-7,82,14,8)
    disc(c,ocher,x,81,7)
    disc(c,cream,x,81,5)
    line(c,wine,1.3,x-3,81,x,81,x+1,78)
    box(c,foil,x-7,89,14,1.1)
  }
  for(let i=0;i<10;i++) {
    box(c,foil,7+i*12,96,8,2.5)
    box(c,plum,7+i*12,102,9,15)
    disc(c,ocher,12+i*12,109,2)
  }
}

function velvet(c) {
  box(c,fade(c,'#321b35','#b44a57'),0,0,128,128)
  for(let j=0;j<8;j++){
    const x=j*18+2
    poly(c,'#120f2439',x,4,x+9,4,x+4,88,x-4,88)
  }
  for(const x of [14,51,92,117]) {
    box(c,foil,x,0,.92,x<40?29:17)
    disc(c,wool,x,x<40?29:17,2)
  }
  box(c,ink,0,93,128,35)
  box(c,teal,38,86,52,8)
  poly(c,plum,55,42,55,32,73,32,73,42,94,48,82,71,78,87,50,87,46,71,34,48)
  poly(c,ink,55,42,58,33,71,33,73,42,80,45,72,83,55,86,43,47)
  for(let i=-8;i<=8;i++)disc(c,wool,64+i*2.62,60-i*i*.24,1.5)
  poly(c,sage,57,67,64,58,71,67,64,78)
  poly(c,cream,57,67,64,58,64,70)
  for(const x of [21,106]){
    box(c,plum,x-9,70,18,26)
    line(c,foil,1.4,x-8,70,x-8,58,x+8,58,x+8,70)
    for(const s of [-5,5]){
      disc(c,cream,x+s,66,2.2)
      box(c,foil,x+s,58,.8,6)
    }
  }
  for(let x=8;x<120;x+=19){
    box(c,wine,x,101,15,8)
    box(c,sage,x+3,102,7,3)
    box(c,wool,x+1,110,11,2)
  }
}

// A shell cast against a patinated sun. A cast shadow and a line of gold
// leaf alternate on the spokes, with verdigris collecting around the rim.
function shell(c){
  box(c,fade(c,ink,teal),0,0,128,128)
  for(const [r,t] of [[60,ocher],[58,foil],[56,ink],[51,teal]])disc(c,t,64,64,r)
  radiate(c,64,64,24,i=>{
    const y=i%2?-38:-50
    poly(c,'#15263b',-2,-17,1,y,5,-17)
    poly(c,i%2?ocher:foil,-4,-17,-1,y,1,-17)
    poly(c,wool,-1,y,1,-17,-.4,-18)
    disc(c,i%2?foil:sage,0,-53,1.33)
  })
  disc(c,ink,64,64,21)
  disc(c,foil,64,64,17)
  disc(c,wine,64,64,14)
  poly(c,wool,64,51,75,62,64,78,53,62)
  poly(c,ocher,64,56,72,62,64,78)
  poly(c,cream,64,56,56,62,64,65)
}

function books(c,r) {
  box(c,fade(c,ink,plum),0,0,128,128)
  const leather=[wine,teal,'#74383b',ocher,plum,'#6f5863']
  for(const y of [28,55,82,109]){
    for(let x=2;x<128;){
      const w=2+r()*6,h=10+r()*15
      box(c,leather[Math.floor(r()*leather.length)],x,y-h,w,h)
      box(c,r()<.6?wool:sage,x+.85,y-h+2,w-1.7,1.1)
      box(c,foil,x+.53,y-2,w-1,1)
      x+=w+.6
    }
    box(c,ocher,0,y,128,2.3)
  }
  poly(c,ink,0,107,64,91,128,97,128,128,0,128)
  for(let j=0;j<5;j++){
    box(c,leather[j],24+j*.8,103-j*6,37,6)
    box(c,wool,35,104-j*6,25,3)
  }
  box(c,foil,91,64,1.5,43)
  box(c,ocher,81,106,22,4)
  disc(c,'#febe585e',84,71,19)
  poly(c,sage,76,55,98,55,104,65,70,65)
  box(c,cream,70,65,34,2)
}

function globe(c) {
  box(c,fade(c,'#704b45',ink),0,0,128,128)
  for(let i=-2;i<=2;i++) {
    const x=64+i*25
    box(c,teal,x-10,25,20,62)
    box(c,ocher,x+11,18,1,78)
    for(let j=0;j<9;j++)box(c,'#e396515b',x-7,36+4.7*j,11+(j%3),1.2)
  }
  box(c,plum,0,95,128,33)
  box(c,foil,0,96,128,1.5)
  disc(c,ink,64,57,39)
  disc(c,foil,64,57,36)
  disc(c,'#2d6f71',64,57,34)
  c.save()
  c.translate(64,57)
  c.rotate(.36)
  poly(c,wool,-22,-18,-13,-27,0,-22,-8,-9,-2,-2,-7,3,-10,-2,-19,-4)
  poly(c,wool,-7,2,3,2,9,11,3,22,-1,29,-5,16,-13,9)
  poly(c,wool,3,-24,13,-28,22,-18,16,-14,26,-9,22,5,10,2,4,-3,-2,-9,8,-13)
  for(const r of [11,22,30]){
    c.beginPath()
    c.ellipse(0,0,r,33,0,0,2*Math.PI)
    c.strokeStyle='#d8a962ba'
    c.lineWidth=.92
    c.stroke()
  }
  for(const y of [-25,-13,0,13,25]){
    const x=Math.sqrt(33*33-y*y)
    line(c,'#f8c487ba',.87,-x,y,x,y)
  }
  line(c,ink,3.5,0,-42,0,42)
  line(c,foil,1,1,-42,1,42)
  c.restore()
  box(c,ocher,62,94,4,10)
  box(c,foil,50,103,28,3)
}

function gallery(c) {
  box(c,fade(c,'#442638','#da7955'),0,0,128,128)
  for(let i=0;i<5;i++) {
    const x=14+25*i
    box(c,'#4d254357',x-6,4,8,99)
    box(c,teal,x-10,94,19,19)
    poly(c,'#fbbe7650',x-4,8,x+5,8,x+19,87,x-16,86)
    box(c,cream,x-4,8,9,2)
    const h=32+(i%2)*19+(i===2?25:0)
    const t=i%2?sage:i===2?wool:wine
    poly(c,t,x-5,93,x-11,65,x-2,56,x-5,93-h,x+4,93-h,x+2,56,x+10,69,x+6,93)
    box(c,ocher,x-6,91-h,12,2)
    line(c,cream,1.47,x-3,60,x-7,67,x-3,88)
    for(let j=0;j<3;j++)line(c,ink,1.3,x-9+j*.6,70+j*3,x,72+j*3,x+8-j*.4,70+j*3)
  }
  box(c,ink,0,109,128,19)
  box(c,foil,0,108,128,2)
}

function moulding(c,id) {
  box(c,id%2?teal:plum,0,0,128,28)
  for(const y of [3,24])box(c,foil,0,y,128,.9)
  for(let x=0;x<134;x+=12) {
    if(id===0) {
      line(c,ocher,2,x-5,20,x,8,x+5,20)
      disc(c,foil,x,17,1.8)
    } else if(id===1) {
      poly(c,sage,x-4,14,x,6,x+4,14,x,22)
      line(c,ink,1.12,x,7,x,21)
    } else if(id===2) {
      line(c,foil,1.8,x-6,9,x-6,19,x+3,19,x+3,13,x,13,x,15)
      box(c,wine,x-3,7,8,3)
    } else {
      line(c,foil,1.18,x-6,15,x,10,x+6,15)
      line(c,sage,1.58,x-6,20,x,15,x+6,20)
    }
  }
}

function stamp(c,text,id) {
  const red=id%3===2
  box(c,red?wine:id%3===1?teal:plum,0,0,128,20)
  box(c,'#03031c39',0,14,128,5)
  c.textAlign='center'
  c.textBaseline='middle'
  c.font=id%3===0?'bold 14px serif':'bold 14px sans-serif'
  const w=107,space=Math.min(3,(w-c.measureText(text).width)/(text.length-1))
  const advance=[...text].map(s=>c.measureText(s).width)
  let x=64-(advance.reduce((a,b)=>a+b)+space*(text.length-1))/2
  for(let i=0;i<text.length;i++){
    c.fillStyle=ink
    c.fillText(text[i],x+advance[i]/2+.75,11.72)
    c.fillStyle=red?cream:wool
    c.fillText(text[i],x+advance[i]/2,10.66)
    x+=space+advance[i]
  }
  for(const u of [4,124])disc(c,foil,u,10,1.28)
}

// A few layers of street reflections tied to the plane of the glass.
function reflections(c) {
  poly(c,'#ffa98a23',0,56,79,0,112,0,0,106)
  poly(c,'#fbb68d1a',0,112,118,0,124,0,0,119)
  poly(c,'#ffa79614',71,97,128,53,128,77,56,112)
  line(c,'#ffd78336',1.5,25,87,109,6)
  for(const x of [2,124])box(c,ink,x,0,2,128)
}

export function bourseMaterial(ctx) {
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const r=rng(107981)
  const art=[timepiece,lobby,clockshop,velvet,shell,books,globe,gallery]
  for(let i=0;i<art.length;i++){
    c.save()
    c.translate(i%4*128,Math.floor(i/4)*128)
    c.beginPath()
    c.rect(0,0,128,128)
    c.clip()
    art[i](c,r)
    for(let j=0;j<68;j++){
      const x=r()*128,y=r()*128
      box(c,r()<.55?'#74545622':'#fdb46419',x,y,1+r()*2,2+r()*11)
    }
    if(i%4)reflections(c)
    c.restore()
  }
  for(let i=0;i<4;i++) {
    c.save()
    c.translate(i*128,256)
    moulding(c,i)
    c.restore()
  }
  names.forEach((name,i)=>{
    c.save()
    c.translate(i%4*128,284+20*Math.floor(i/4))
    stamp(c,name,i)
    c.restore()
  })
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return ctx.material({map,name:'Bronze and cut glass',finish})
}

// The painted interior sits behind the plane of the glass. A reflected
// facade moves across it, interrupted by brush breaks in the sky and
// scratches on the pane. Keep it inside its own cell in the print tray.
const finish=/* glsl */`
#ifdef CARD
if(k==8 && dist<65.) {
  vec2 tile=vec2(4.,3.);
  vec2 loc=fract(vCard*tile);
  vec2 edge=min(loc,1.-loc);
  float contact=smoothstep(.0,.135,min(edge.x,edge.y));
  float level=1.-smoothstep(28.,65.,dist);
  vec3 beam=reflect(-eye,N);
  vec2 ray=vec2(dot(beam,vec3(N.z,0.,-N.x)),beam.y);
  vec2 slip=clamp(.073*ray/max(.42,dot(beam,N)),vec2(-.114),vec2(.114));
  vec2 layer=clamp(loc+slip,vec2(.02),vec2(.98));
  vec3 shifted=texture2D(card,vCard+(layer-loc)/tile).rgb;
  vec2 across=vec2(dot(p,vec3(N.z,0.,-N.x)),p.y);
  vec2 street=(across+16.*ray/max(.24,dot(beam,N)))*vec2(.255,.243);
  vec2 d=min(fwidth(street),vec2(.8));
  vec2 light=1.-smoothstep(vec2(.285),vec2(.313)+d,abs(fract(street)-.5));
  float sash=light.x*light.y*(1.-smoothstep(.1,.46,max(d.x,d.y)));
  float fleck=fract(dot(floor(street),vec2(.121,.838)));
  float shadow=smoothstep(.1,.92,loc.y+.17*(s.b-.5));
  float pass=fract(.182*(street.x+.29*street.y)+.103*(b.g-.5));
  float streak=smoothstep(.715,.754,pass)*(1.-smoothstep(.834,.86,pass));
  vec3 deflection=mix(vec3(.137,.214,.34),vec3(.46,.326,.401),shadow);
  deflection+=vec3(.16,.125,.076)*streak*(.45+b.b);
  deflection+=vec3(.173,.085,.046)*sash*(.52+fleck);
  deflection*=.83+.42*shadow-.61*night;
  vec3 inside=lit+(shifted-mark.rgb)*(.55+glow*.37)*vTint;
  inside*=.81+.22*contact+.19*(b.g-.47);
  float fog=.105+.13*shadow+.42*rim+.143*streak;
  lit=mix(lit,mix(inside,deflection,fog)+.71*glints,paint*level);
} else if(k==14 && vCard.y<.26 && dist<39.) {
  float grade=smoothstep(.34,.63,mark.g);
  vec3 sharp=mix(mark.rgb*vec3(.72,.79,.96),vec3(1.025,.841,.587),grade);
  lit=mix(lit,lit+(sharp-mark.rgb)*.85,paint*(1.-smoothstep(10.,39.,dist)));
}
#endif
`
