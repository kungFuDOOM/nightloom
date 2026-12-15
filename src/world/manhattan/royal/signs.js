import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { panel } from './metal.js'

// Three strips of original shop windows. Signs, lacquered doors, and
// transom glass are lit independently of the little rooms behind them.
const names=[
  ['THE EXCHANGE','OBSERVATORY','GALLERIES','ORE & IVORY','J. SILLS','GILT PRESS','CAMERAS'],
  ['RADIOGRAM','BROADCAST HALL','STAGE DOOR','78 RECORDS','CAFÉ BIRD','TICKETS','ECHO BAR'],
  ['THE SAIL','WINTER GARDEN','NORTH LOBBY','JIB COFFEE','LOOM','IRIS GLASS','POOLSIDE']
]
const ink=['#291e2e','#241831','#191c31']
const dark=['#193334','#501d34','#193543']
const paper=['#ffcf89','#ffb39d','#98eedf']
const plates=[
  [0,0,228,42],[228,0,128,21],[228,21,128,21],[356,0,78,21],[434,0,78,21],
  [356,21,78,21],[434,21,78,21],[0,42,100,86],[100,42,100,86],[200,42,100,86],
  [300,42,44,86],[344,42,58,86],[402,42,110,86]
]
const coordinates=names.map((_,row)=>plates.map(([x,y,w,h])=>{
  const a=(x+2)/512,c=(x+w-2)/512
  const v=1-(128*row+y+2)/384,u=v-(h-4)/384
  return [[a,u],[c,u],[c,v],[a,v]]
}))

export function tile(b,id,plate,x,y,z,w,h,glow=.5,flip=false) {
  const uv=coordinates[id][plate]
  const faces=flip?[uv[1],uv[0],uv[3],uv[2]]:uv
  panel(b,x,y,z,w,h,{kind:plate===11?'paper':plate>=7?'glass':'paint',color:0xffffff,glow},faces)
}

function letters(c,word,x,y,w,h,font,color,spread=0) {
  c.save()
  c.translate(x,y)
  c.font=h+'px '+font
  c.fillStyle=color
  c.textBaseline='middle'
  const total=c.measureText(word).width+(word.length-1)*spread
  c.scale(w/total,1)
  let u=0
  for(const letter of word){
    c.fillText(letter,u,1)
    u+=c.measureText(letter).width+spread
  }
  c.restore()
}

function rect(c,x,y,w,h,col) {
  c.fillStyle=col
  c.fillRect(x,y,w,h)
}

function paint(c,color,...xy) {
  c.fillStyle=color
  c.beginPath()
  for(let i=0;i<xy.length;i+=2) c.lineTo(xy[i],xy[i+1])
  c.fill()
}

function disc(c,x,y,r,color) {
  c.fillStyle=color
  c.beginPath()
  c.arc(x,y,r,0,Math.PI*2)
  c.fill()
}

function wash(c,w,h,top,light,bottom) {
  const g=c.createLinearGradient(0,0,9,h)
  g.addColorStop(0,top)
  g.addColorStop(.63,light)
  g.addColorStop(1,bottom)
  rect(c,0,0,w,h,g)
}

function label(c,id,plate,w,h) {
  const main=!plate
  const pale=plate===4||plate===6
  const p=pale?dark[id]:paper[id]
  const d=pale?paper[id]:dark[id]
  const font=id===0?'serif':'sans-serif'
  const height=main?28:13
  wash(c,w,h,d,d,pale?'#c49991':ink[id])
  for(const y of [3,h-4]) rect(c,4,y,w-8,.75,p)
  const space=main?(id===0?4:7):1.2
  if(main){
    for(const x of [12,w-12]){
      paint(c,p,x-3,h*.5,x,h*.16,x+3,h*.5,x,h*.84)
      rect(c,x-.47,h*.36,.95,h*.28,d)
    }
  }
  letters(c,names[id][plate],space+4+(main?10:0),h*.49,w-2*space-8-(main?20:0),height,font,p,space)
}

function silhouette(c,x,y,k,hair) {
  c.save()
  c.translate(x,y)
  c.scale(k,k)
  paint(c,hair,-5,0,-6,-14,-4,-20,3,-22,6,-15,5,0)
  disc(c,-.9,-24,4,hair)
  rect(c,-3,-22,5,5,hair)
  c.restore()
}

function shop(c,id,plate,w,h,random) {
  const amber=paper[id], navy=ink[id], deep=dark[id]
  const shadow=plate===9
  wash(c,w,h,navy,shadow?'#936275':['#e69866','#ef7967','#87b8bc'][id],deep)
  const bright=shadow?'#ac858e':amber
  paint(c,deep,0,0,100,0,81,14,20,15)
  for(let i=0;i<4;i++) rect(c,9+i*24,7,8+random()*8,1.9,bright)
  // Coloured merchandise and reflected street on three planes.
  if(plate===7){
    for(let j=0;j<3;j++){
      const y=22+j*15
      rect(c,4,y,w-8,2,navy)
      for(let x=9;x<94;x+=4) {
        const h=4+random()*8
        rect(c,x,y+15-h,3,h,['#883d34',deep,'#cb7d5e','#e8b688',navy][Math.floor(random()*5)])
        if(random()<.31) rect(c,x,y+15-h,2,1,amber)
      }
    }
  }else if(shadow){
    // A deeper view through the lobby, to a bank of elevators.
    for(let j=0;j<3;j++){
      const x=7+j*30
      rect(c,x,18,24,54,navy)
      rect(c,x+2,22,20,44,deep)
      rect(c,x+12,22,1,46,'#957380')
      rect(c,x+5,19,12,.83,amber)
      paint(c,'#c4926b4a',x+2,26,x+20,22,x+21,29,x+2,35)
      if(j===1)rect(c,x+2,24,1,42,amber)
    }
    for(const x of [4,96]){
      paint(c,navy,x-4,49,x+7,63,x+9,69,x-11,67)
      rect(c,x-5,66,13,7,deep)
    }
  }else{
    if(id===0){
      for(let i=0;i<7;i++){
        const x=9+i*12
        rect(c,x,14,3,42,navy)
        paint(c,amber,x+3,15,x+9,24,x+5,46)
      }
    }else if(id===1){
      for(let j=0;j<2;j++){
        const x=9+j*47
        rect(c,x,17,34,31,navy)
        rect(c,x+1,18,32,27,j?'#e3976c':'#87a2a3')
        paint(c,'#e15c55',x+1,18,x+23,18,x+10,45,x+1,45)
        disc(c,x+22,29,9,deep)
        disc(c,x+22,29,2.5,amber)
        rect(c,x+4,40,17,1,bright)
      }
    }else{
      rect(c,15,20,36,25,navy)
      for(let i=0;i<12;i++){
        rect(c,18,23+i*1.6,7+random()*12,.66,bright)
        rect(c,40,23+i*1.6,2+random()*5,.66,bright)
      }
      for(let i=0;i<16;i++){
        paint(c,i%2?deep:'#8f9775',78,56,54+random()*41,19+random()*27,58+random()*34,33)
      }
      rect(c,68,47,18,11,'#ab654e')
    }
    silhouette(c,58,63,1.15,navy)
    rect(c,9,58,80,17,deep)
    rect(c,8,57,82,2,bright)
  }
  if(!shadow) for(let j=0;j<3;j++){
    const x=5+36*j,y=64-random()*9
    rect(c,x,y,19,73-y,'#946056')
    rect(c,x,y,19,2,amber)
    if(id===0){
      disc(c,x+11,y-8,7,navy)
      disc(c,x+11,y-8,6,amber)
      rect(c,x+10,y-13,1.4,6,navy)
      rect(c,x+11,y-8,4,1,navy)
    }else if(id===1){
      rect(c,x,y-13,14,13,j===1?'#de553f':'#cb955e')
      disc(c,x+7,y-6,6,navy)
      disc(c,x+7,y-6,2,amber)
    }else{
      paint(c,deep,x,y,x+8,y-18,x+13,y-4,x+20,y)
      paint(c,bright,x+11,y-12,x+17,y-17,x+21,y-2,x+17,y)
    }
  }
  rect(c,0,71,100,15,navy)
  rect(c,0,73,100,1,bright)
  for(let i=0;i<2;i++){
    const x=18+61*i
    rect(c,x,2,.85,17,deep)
    paint(c,navy,x-4,17,x+4,17,x+7,23,x-7,23)
    rect(c,x-5,23,10,2,'#ffdda6')
  }
  paint(c,'#b3cfed19',68,0,91,0,45,53,38,53)
}

function leaf(c,id,w,h) {
  wash(c,w,h,ink[id],['#ae7061','#b86261','#54929d'][id],dark[id])
  rect(c,5,4,34,2,paper[id])
  rect(c,5,8,1,60,dark[id])
  rect(c,37,9,1,60,dark[id])
  rect(c,0,68,w,18,ink[id])
  for(let i=0;i<4;i++) rect(c,0,64+i*4,w,1,paper[id])
  rect(c,0,15,w,2,ink[id])
  rect(c,0,17,w,.82,paper[id])
  for(let i=0;i<3;i++) {
    rect(c,12+9*i,8,2,1,paper[id])
    rect(c,12+9*i,19,1,39,'#381e353a')
  }
  rect(c,0,59,w,2,ink[id])
  rect(c,0,57,w,.74,paper[id])
  paint(c,'#dce9fd21',0,16,43,10,42,23,0,39)
}

function poster(c,id,w,h) {
  const d=dark[id],p=paper[id]
  wash(c,w,h,p,p,'#c78875')
  const name=['OPEN LATE','LIVE','UPSTAIRS'][id]
  letters(c,name,6,12,w-12,13,'sans-serif',d)
  rect(c,5,20,48,42,ink[id])
  disc(c,29,41,18,['#cb5750','#4f8f9e','#ed8564'][id])
  for(let i=0;i<6;i++) {
    const x=8+i*7
    paint(c,p,x,58,x+5,58,41-i,22+i*4)
  }
  letters(c,['SKY DECK','8 PM','GARDENS'][id],7,70,w-14,8,'serif',d)
  rect(c,5,77,w-10,1,d)
}

function leaded(c,id,w,h) {
  const d=dark[id],p=paper[id]
  wash(c,w,h,d,['#c66b45','#a85f7d','#7caaa4'][id],ink[id])
  for(let i=0;i<7;i++) {
    const x=6+i*16
    rect(c,x-1,0,2,h,d)
    if(id===0){
      paint(c,p,x,74,x+6,37,x+8,7,x+10,37,x+16,74,x+8,51)
      paint(c,d,x+5,72,x+8,59,x+11,72,x+8,82)
    } else if(id===1){
      paint(c,p,55,84,x,5,x+7,5)
      paint(c,d,55,82,x+7,5,x+13,5)
    }else{
      paint(c,p,x,70,x+14,14,x+1,55)
      paint(c,d,x+2,80,x+13,32,x+11,65)
    }
  }
  for (const y of [6,10,h-14,h-11]) rect(c,0,y,w,1,p)
}

// Light across the street moves independently of the dark room inside.
// Sketch these reflections in metres so that adjoining panes share them.
const reflection=/* glsl */`
  if(k==8 && dist<55.) {
    vec3 ray=reflect(-eye,N);
    vec2 lean=vec2(dot(ray,vec3(N.z,0.,-N.x)),ray.y)/max(.3,dot(N,eye));
    vec2 q=vec2(dot(p,vec3(N.z,0.,-N.x)),p.y)+lean*7.;
    q+=.064*(b.rg-.5);
    float pass=q.x+.54*q.y;
    float streak=fract(pass*.083);
    float body=smoothstep(.37,.39,streak)*(1.-smoothstep(.59,.62,streak));
    float seam=smoothstep(.64,.644,streak)*(1.-smoothstep(.65,.657,streak));
    float sky=.36+.64*smoothstep(-19.,-11.,q.y);
    vec2 grid=fract(q*vec2(.37,.3));
    vec2 cell=smoothstep(vec2(.06),vec2(.09),grid)*(1.-smoothstep(vec2(.74),vec2(.775),grid));
    float reflection=sky*(.32+.52*cell.x*cell.y)+body*.48+seam*.84;
    float near=1.-smoothstep(26.,55.,dist);
    vec3 glaze=mix(vec3(.213,.266,.43),vec3(.609,.31,.19),smoothstep(.1,.9,dot(ray,sun)));
    lit=lit*(1.-.16*rim)+glaze*(.27+.47*rim)*reflection*near*(1.-night*.62);
  }
`

export function royalMaterial(ctx) {
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=384
  const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const random=rng(895213)
  for(let id=0;id<3;id++) {
    plates.forEach(([x,y,w,h],plate)=>{
      c.save()
      c.translate(x,id*128+y)
      c.beginPath()
      c.rect(0,0,w,h)
      c.clip()
      if(plate<7) label(c,id,plate,w,h)
      else if(plate<10) shop(c,id,plate,w,h,random)
      else if(plate===10) leaf(c,id,w,h)
      else if(plate===11) poster(c,id,w,h)
      else leaded(c,id,w,h)
      for(let i=0;i<60;i++) {
        rect(c,random()*w,random()*h,1+random()*6,.8,
          random()>.51?'#351c2734':'#ffeec02b')
      }
      c.restore()
    })
  }
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return ctx.material({name:'Shop windows of the three towers',map,finish:reflection})
}
