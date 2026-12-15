import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

const W=1024, H=512
const street=['WREN','SAIL','TIDAL','PEARL','BANK','GILT','TARIFF','LEDGER',
  'VIADUCT','KITE','BRASS','LUTE','BLUFF','LYRIC','ARCH']
const avenues=['QUAY','WHARF','CAST','ORCHARD','GRAND','ATLAS','TWELFTH']
const tiles={}
function tile(name,x,y,w,h) {
  // Inset art so that the gutters stay clear after downsampling.
  const l=(x+2.5)/W,r=(x+w-2.5)/W,b=1-(y+h-2.5)/H,t=1-(y+2.5)/H
  tiles[name]={x:x+2,y:y+2,w:w-4,h:h-4,uv:[[l,b],[r,b],[r,t],[l,t]]}
}
export const uv=name=>tiles[name].uv
for (let i=0;i<22;i++) tile(i,(i%4)*144,Math.floor(i/4)*36,144,36)
tile('walk',288,180,36,36)
tile('hand',324,180,36,36)
tile('price',360,180,72,36)
tile('loop',432,180,144,36)
for (let i=0;i<3;i++) {
  tile(['trio','ferry','map'][i],576+i*149,0,149,216)
  tile('title'+i,0,392+40*i,288,40)
}
tile('grate',0,216,176,176)
tile('cover',176,216,176,176)
for (let i=0;i<6;i++) tile('paper'+i,352+i*112,216,112,176)
tile('route',288,392,288,48)
tile('stack',288,440,144,72)
tile('books',432,440,144,72)
tile('clock',576,392,120,120)
tile('hub',696,392,120,120)
tile('litter',816,392,104,120)
tile('flyers',920,392,104,120)

// A compact hand-lettered alphabet for the enamel signs. The straight-sided
// bowls and the lowered crossbars carry through to the bus and kiosk lettering.
const cuts={
  A:'M0 14L4.1 0H5L9 14M2.2 9.8H7', B:'M0 14V0H5C10 0 10 6.5 5 6.5H0M5 6.5C10.6 6.5 10.6 14 5 14H0',
  C:'M8.6 3Q8 0 4.5 0Q0 0 0 5V9Q0 14 4.5 14Q8 14 8.7 11',
  D:'M0 14V0H3.5Q9 0 9 6V8Q9 14 3.5 14H0', E:'M8 0H0V14H8M0 6.7H6',
  F:'M0 14V0H8M0 6.6H6.3', G:'M8.5 3Q8 0 4.6 0Q0 0 0 5V9Q0 14 4.6 14Q9 14 9 10V7.5H5.8',
  H:'M0 0V14M9 0V14M0 7H9', I:'M0 0V14', J:'M7.5 0V10Q7.5 14 3.6 14Q0 14 0 10',
  K:'M0 0V14M.2 9L8.3 0M3.4 5.5L8.9 14', L:'M0 0V14H7.5', M:'M0 14V0L5.5 9L11 0V14',
  N:'M0 14V0L9 14V0', O:'M9 8.8Q9 14 4.5 14Q0 14 0 8.8V5.2Q0 0 4.5 0Q9 0 9 5.2Z',
  P:'M0 14V0H5C10 0 10 7.6 5 7.6H0', Q:'M9 8.8Q9 14 4.5 14Q0 14 0 8.8V5.2Q0 0 4.5 0Q9 0 9 5.2ZM6 10L10 15',
  R:'M0 14V0H5C10 0 10 7.4 5 7.4H0M4 7.5L9 14', S:'M8.1 2.4Q7 0 4 0C-1 0 -1.2 5.6 3.5 6.7L5.4 7.2C10.6 8.5 9.3 14 4.4 14Q1.2 14 0 11',
  T:'M-.2 0H9.2M4.5 .2V14', U:'M0 0V9.3Q0 14 4.5 14Q9 14 9 9.3V0', V:'M0 0L4.6 14L9 0',
  W:'M0 0L2.6 14L6 3L9.4 14L12 0', X:'M0 0L9 14M9 0L0 14', Y:'M0 0L4.5 7.8L9 0M4.5 8V14',
  Z:'M0 0H8.8L0 14H9', '8':'M4.5 6.6C-.8 6.6 -.8 0 4.5 0S9.8 6.6 4.5 6.6C-1.3 6.6 -1.3 14 4.5 14S10.3 6.6 4.5 6.6'
}

const cream='#ffedc5',ink='#242839',sea='#126a6f',straw='#ffcd72',red='#cd3c49'
const pi=Math.PI
function fill(c,color,x,y,w,h) {
  c.fillStyle=color
  c.fillRect(x,y,w,h)
}
function rect(c,color,x,y,w,h,l=1) {
  c.lineWidth=l
  c.strokeStyle=color
  c.strokeRect(x,y,w,h)
}
function disc(c,color,x,y,r) {
  c.beginPath()
  c.arc(x,y,r,0,2*pi)
  c.fillStyle=color
  c.fill()
}
function mark(c,color,path,l=0) {
  const p=new Path2D(path)
  if (l) {
    c.strokeStyle=color;c.lineWidth=l;c.stroke(p)
  } else {
    c.fillStyle=color;c.fill(p)
  }
}
function text(c,color,str,x,y,size,face='serif',weight='bold') {
  c.fillStyle=color
  c.font=weight+' '+size+'px '+face
  c.fillText(str,x,y)
}
function lettering(c,color,str,x,y,w,h,stroke=2.32) {
  const letter=char=>char===' '?6:char==='I'?5:char==='M'?16:char==='W'?17:14
  const units=[...str].reduce((sum,v)=>sum+letter(v),-2.7)
  c.save()
  c.translate(x,y)
  c.scale(w/units,h/16.3)
  c.lineJoin='bevel';c.lineCap='square'
  c.translate(1.15,1.15)
  for (const char of str) {
    if(cuts[char]) mark(c,color,cuts[char],stroke)
    c.translate(letter(char),0)
  }
  c.restore()
}
function enamel(c,i,w,h) {
  const road=i<15?street[i]:avenues[i-15]
  fill(c,'#146653',0,0,w,h)
  rect(c,'#d7f0cd',1,1,w-2,h-2,1.5)
  const span=Math.min(101,road.length*17.8)
  const off=Math.floor((w-span-24)*.5)
  lettering(c,'#f8fcdc',road,off,5,span,21.5)
  lettering(c,'#d9efcf',i<15?'ST':'AV',off+span+4,6,18,12)
  fill(c,'#d9efcf',off+span+3,21,19,2)
  for (const x of [4,w-4]) {
    disc(c,ink,x,17,1.28)
    disc(c,'#a2ae9f',x,16.4,.91)
  }
}
function ferry(c) {
  const sunset=c.createLinearGradient(0,0,0,170)
  sunset.addColorStop(0,'#dd6754')
  sunset.addColorStop(.6,'#f9a56d')
  sunset.addColorStop(1,'#e75551')
  fill(c,sunset,0,0,145,212)
  for (let i=0;i<26;i++) {
    c.save()
    c.translate(90,104)
    c.rotate(i*pi/13)
    mark(c,'#f8b76c','M-1 0L-4 143L4 143Z')
    c.restore()
  }
  disc(c,cream,90,104,43)
  for (let i=0;i<17;i++) {
    const x=i*9, h=17+11*Math.sin(i*22)
    fill(c,'#9c424d',x,126-h,10,h)
    if (i%3===0) fill(c,'#9c424d',x+3,117-h,4,11)
  }
  fill(c,sea,0,126,145,86)
  for(let i=0;i<12;i++) fill(c,i%2?cream:'#4aa6a6',62+Math.sin(i*34)*20,129+i*3,40-i*2,1.4)
  mark(c,ink,'M28 133L61 42L62 118L43 119L54 94ZM64 37L131 117L94 115Z')
  mark(c,cream,'M19 119L59 47L38 118ZM64 37Q74 91 51 114Q104 105 132 116ZM16 122Q52 129 123 119L97 133L38 137Z')
  mark(c,red,'M16 122Q54 126 123 119Q66 136 16 122Z')
  mark(c,cream,'M6 70Q14 67 20 73Q25 66 36 69M86 57Q96 55 103 60Q111 52 125 54',2.7)
  lettering(c,ink,'ISLAND LINE',11,12,123,21,2.6)
  lettering(c,cream,'DAY BOAT',10,162,127,26,2.65)
  text(c,straw,'RIVER   •   RETURN   25¢',16,202,9)
  rect(c,cream,4,4,137,204,2)
}
function concert(c) {
  fill(c,'#43284b',0,0,145,212)
  disc(c,'#ec514e',74,94,65)
  disc(c,'#fb8153',77,95,51)
  // A brass horn and the escaping notes, on two slightly offset print plates.
  for(const d of [1,0]) {
    c.save()
    c.translate(d*3,2*d)
    const gold=d?'#9e344a':straw
    mark(c,gold,'M19 84Q67 86 108 46Q93 93 135 108Q112 98 85 98Q60 98 30 95L36 89L18 91Z')
    mark(c,d?'#eb5351':ink,'M111 47Q146 62 132 104Q97 82 111 47')
    mark(c,gold,'M51 88L89 87Q108 87 106 104Q104 118 84 118L54 118Q33 118 35 104Q35 96 44 94',5)
    for (const x of [50,61,72]) {
      fill(c,gold,x,75,4,45)
      fill(c,gold,x-2,72,8,3)
    }
    c.restore()
  }
  mark(c,'#8b3d51','M0 157Q47 98 117 140T190 151L150 176L0 167Z')
  for(let j=0;j<4;j++) {
    c.save()
    c.translate(0,4*j)
    mark(c,'#ffae74','M-8 139Q40 114 83 135T160 114',1.5)
    c.restore()
  }
  for(const [x,y] of [[19,112],[25,61],[80,46],[120,139]]) {
    disc(c,cream,x,y,4.6);fill(c,cream,x+3,y-16,1.7,16)
  }
  lettering(c,cream,'THE LAST',11,11,117,18)
  lettering(c,straw,'TRIO',14,150,118,35,3.5)
  text(c,'#ffccb5','SAT NIGHT   •   LYRIC ST',11,202,10)
}
function circuit(c,w,h) {
  fill(c,cream,0,0,w,h)
  fill(c,'#226785',0,0,w,45)
  lettering(c,cream,'M8',8,7,34,26,3)
  lettering(c,cream,'QUAY LOOP',50,8,87,14)
  text(c,cream,'B O T H    W A Y S',52,34,8,'sans-serif')
  fill(c,'#e1cfab',0,143,w,35)
  mark(c,red,'M16 70H128V125H16Z',5.5)
  for(const x of [16,41,68,95,128]) for(const y of [70,125]) {
    disc(c,ink,x,y,5.3);disc(c,cream,x,y,3.3)
  }
  lettering(c,sea,'GRAND AV',16,51,91,11)
  lettering(c,sea,'QUAY AV',16,105,78,11)
  const names=['SAIL','BANK','LEDGER','KITE','LYRIC']
  for(let i=0;i<5;i++) {
    text(c,ink,names[i],[5,30,54,87,117][i],86,7.2,'sans-serif')
    text(c,ink,String([6,12,21,29,42][i])+'m',[9,35,57,87,121][i],138,6.5,'sans-serif')
  }
  lettering(c,ink,'LOCAL',7,149,53,11)
  text(c,ink,'TO THE FERRY',7,172,9,'sans-serif')
  text(c,ink,'15  •  35  •  55',66,160,10,'sans-serif')
  for(let i=0;i<3;i++) {
    fill(c,sea,9+i*43,186,39,2)
    for(let j=0;j<5;j++) fill(c,ink,9+i*43,190+j*3,35-j%2*3,1)
  }
}
function casting(c,grate) {
  c.translate(86,86)
  if (grate) {
    fill(c,'#322738',-86,-86,172,172)
    rect(c,'#928481',-83,-83,166,166,4)
    rect(c,'#4a4752',-79,-79,158,158,5)
    for(let j=0;j<4;j++) {
      c.rotate(.5*pi)
      for(let i=-6;i<=6;i++) {
        const x=i*11
        const h=76-Math.sqrt(Math.max(0,45**2-x**2))
        fill(c,'#78656a',x-2,-77,5,Math.min(74-Math.abs(x),h))
        fill(c,'#ac998c',x-2,-77,1,Math.min(74-Math.abs(x),h))
      }
      mark(c,'#837371','M31 31L80 80',6)
      mark(c,'#413c4d','M38 37L81 80',2)
      disc(c,'#897374',66,66,6);disc(c,ink,66,66,3.4)
      disc(c,'#bbb0a2',65,65,2.8)
    }
    disc(c,'#917664',0,0,47)
    disc(c,'#4d4250',0,0,44)
    disc(c,'#362839',0,0,39)
  } else {
    const iron=c.createLinearGradient(-55,-60,60,80)
    iron.addColorStop(0,'#826e67')
    iron.addColorStop(.62,'#574f58')
    iron.addColorStop(1,'#a99484')
    disc(c,ink,0,0,85)
    disc(c,iron,0,0,82)
    disc(c,ink,0,0,76)
    disc(c,iron,0,0,73)
    for (let j=0;j<32;j++) {
      c.rotate(pi/16)
      fill(c,ink,-3,51,7,17)
      fill(c,'#b49b87',-3,51,1.7,17)
    }
    disc(c,ink,0,0,49)
    disc(c,iron,0,0,46)
    disc(c,'#5c484b',0,-6,20)
    mark(c,'#cab49a','M-38 16Q-19 -6 0 9Q18 23 37 -1M-34 25Q-18 7 0 20Q18 32 32 13',4)
    lettering(c,'#b5a091','WP',-13,-14,26,15)
  }
}
function newspaper(c,id,r) {
  const tone=['#ffecc1','#c7e1e0','#f5d8c1','#fff8e0','#e6af7d','#ffd47f'][id]
  const accent=[ink,'#0d4965',red,'#5c3649','#134d4c',red][id]
  fill(c,tone,0,0,108,172)
  if (id===3) {
    c.save();c.scale(.75,.815);concert(c);c.restore()
    return
  }
  const title=['Dispatch','Tide','NIGHT','', 'MARKET','AM'][id]
  fill(c,accent,2,2,104,id===5?30:27)
  if (id===0 || id===1) text(c,tone,title,5,24,id===0?23:28)
  else lettering(c,tone,title,7,5,id===5?41:92,21,3)
  if (id===5) text(c,cream,'EDITION',54,21,10,'sans-serif')
  fill(c,accent,3,33,102,1.5)
  lettering(c,accent,['FERRY RUN','THE PIER','BRASS','', 'OPEN LATE','FIRST SNOW'][id],5,38,98,13,2.6)
  if (id===4) {
    for(let col=0;col<3;col++) {
      for (let i=0;i<16;i++)
        fill(c,accent,4+34*col,92+i*4,24+(i%3)*2,2)
    }
    mark(c,accent,'M4 75L22 86L35 68L54 77L86 60L99 58',3)
    return
  }
  const photo=61
  fill(c,accent,5,56,photo,47)
  if(id===1) {
    mark(c,tone,'M8 72L31 65L60 82L34 91ZM19 77V98H16V77M52 86V100H48V86Z')
    for(let j=0;j<4;j++) fill(c,tone,12+j*8,94+j,17-j*2,1.2)
  } else if(id===2) {
    disc(c,tone,22,69,8)
    mark(c,tone,'M14 99Q9 83 22 79Q30 78 38 85L58 70L61 91L42 89L33 98Z')
  } else {
    disc(c,tone,23,70,9)
    for(let j=0;j<8;j++) fill(c,tone,7+j*(photo-5)/8,82+r()*9,photo/9,22)
    if(id===5) for(let j=0;j<42;j++) disc(c,tone,6+r()*57,57+r()*39,1.3)
  }
  for(let i=0;i<3;i++) for(let j=0;j<27;j++) {
    if(j<13 && i<2) continue
    fill(c,accent,4+i*34,56+j*4,17+13*r(),1.6)
  }
  if (id===1 || id===5) fill(c,red,3,123,65,9)
}
function clock(c) {
  disc(c,'#b88757',58,58,57)
  disc(c,ink,58,58,54)
  disc(c,'#ffedc1',58,58,50)
  for(let i=0;i<60;i++) {
    c.save();c.translate(58,58);c.rotate(i*pi/30)
    fill(c,ink,-1,-48,i%5?1:3,i%5?4:9)
    c.restore()
  }
  mark(c,ink,'M66 85L58 58L96 53',4)
  mark(c,'#db5648','M28 51L66 61',1.5)
  disc(c,red,58,58,3.7)
}
function hub(c) {
  c.translate(58,58)
  disc(c,'#222533',0,0,56)
  disc(c,'#c9b6a8',0,0,51)
  c.globalCompositeOperation='destination-out'
  disc(c,ink,0,0,48)
  c.globalCompositeOperation='source-over'
  for(let i=0;i<12;i++) {
    c.rotate(pi/6)
    mark(c,i%3?'#796874':'#c9b6a8','M-6 2L0 -50',1.5)
  }
  disc(c,ink,0,0,7)
  disc(c,'#ba9d85',0,0,3)
}

export function fixturesMaterial(ctx) {
  const page=document.createElement('canvas')
  const scale=.75
  page.width=W*scale
  page.height=H*scale
  const c=page.getContext('2d',{willReadFrequently:true})
  c.scale(scale,scale)
  const r=rng(31641)
  function draw(key,paint) {
    const {x,y,w,h}=tiles[key]
    c.save()
    c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
    paint(c,w,h)
    c.restore()
  }
  for(let i=0;i<22;i++) draw(i,(g,w,h)=>enamel(g,i,w,h))
  draw('walk',(g,w,h)=>{
    fill(g,'#100e1b',0,0,w,h)
    disc(g,'#f6fcd9',19,6,3)
    mark(g,'#f6fcd9','M8 16L11 12L16 11L20 16L24 17M17 11L14 18L9 27M14 18L19 21L22 28',3.5)
  })
  draw('hand',(g,w,h)=>{
    fill(g,'#100e1b',0,0,w,h)
    const light='#ff6322'
    mark(g,light,'M9 14H25V21L21 27H13L7 20Z')
    g.lineCap='round'
    mark(g,light,'M13 19L5 14M11 16V8M15 16V5M19 16V6M23 17V9',3.4)
  })
  draw('price',(g,w,h)=>{
    fill(g,'#f8c34a',0,0,w,h)
    rect(g,'#b53d38',2,2,w-4,h-4,2)
    text(g,'#81363b','25¢',11,25,26)
  })
  draw('loop',(g,w,h)=>{
    fill(g,'#226785',0,0,w,h)
    lettering(g,cream,'M8',4,4,30,24,3.3)
    lettering(g,cream,'QUAY LOOP',41,8,94,14)
  })
  draw('trio',concert)
  draw('ferry',ferry)
  draw('map',circuit)
  draw('grate',g=>casting(g,true))
  draw('cover',g=>casting(g,false))
  for(let i=0;i<6;i++) draw('paper'+i,g=>newspaper(g,i,r))
  for(let i=0;i<3;i++) draw('title'+i,(g,w,h)=>{
    fill(g,[sea,'#522b3d','#ad4147'][i],0,0,w,h)
    rect(g,straw,3,3,w-6,h-6,1.5)
    lettering(g,cream,['NEWS AND COFFEE','EVENING EDITION','STAGE AND PRESS'][i],18,7,247,22)
  })
  draw('route',(g,w,h)=>{
    fill(g,'#235d75',0,0,w,h)
    lettering(g,cream,'M8',9,6,46,31,2.9)
    fill(g,straw,65,10,2,24)
    lettering(g,cream,'QUAY LOOP',82,9,168,25)
    mark(g,straw,'M273 9L260 21L273 34',4)
  })
  for(let i=0;i<2;i++) draw(i?'books':'stack',(g,w,h)=>{
    fill(g,ink,0,0,w,h)
    const colors=i?[sea,cream,red,straw,'#728fa3','#896794']:['#bbb1a5','#fce6c3','#92857a','#ffe9d2']
    for(let j=0;j<(i?23:13);j++) {
      const col=colors[Math.floor(r()*colors.length)]
      if (i) {
        const top=r()*15
        fill(g,col,j*6,top,5.2,h-top)
        fill(g,r()>.5?cream:ink,j*6,top+6,5,3)
      } else {
        fill(g,col,2+r()*5,5*j+1,125+6*r(),5)
        for(let k=0;k<6;k++) fill(g,'#665460',6+120*r(),j*5+1,3+8*r(),1.2)
      }
    }
  })
  draw('clock',clock)
  draw('hub',hub)
  draw('litter',(g,w,h)=>{
    fill(g,'#285759',0,0,w,h)
    rect(g,'#9fc1b3',4,4,w-8,h-8,2)
    disc(g,'#d3d4ac',50,47,29)
    mark(g,sea,'M49 76L47 47L27 35L43 41L40 21L53 47L69 33L53 56L56 76Z')
    lettering(g,cream,'LITTER',10,85,80,16)
  })
  draw('flyers',(g,w,h)=>{
    fill(g,'#deaa7c',0,0,w,h)
    rect(g,ink,4,4,w-8,h-8)
    lettering(g,ink,'LOST',10,11,78,20,3)
    mark(g,ink,'M22 35L40 48L60 48L78 35L76 64Q46 107 24 64Z')
    disc(g,cream,39,60,5);disc(g,cream,61,60,5)
    for(let j=0;j<10;j++) fill(g,ink,6+j*9,91,1,18)
  })
  // Lateral scratches soften the printed edges; preserve transparent cutouts.
  c.globalCompositeOperation='source-atop'
  for (let i=0;i<1560;i++) fill(c,i%3?'#fffadb28':'#350f3528',r()*W,r()*H,1+r()*8,.5+r()*.6)
  const map=new CanvasTexture(page)
  map.name='Quay paper and castings'
  // Only unlit pedestrian displays carry a phase instead of an occlusion
  // value. The two adjacent cutouts share the street signal clock.
  const bend=`
    if (surface.x == 9.) {
      // Both sleeves stay on their rails. The two printed faces billow
      // together and a shallow crease travels across the cloth.
      float f = clamp(((1. - vUv.y)*512. - 2.5)/211., 0., 1.);
      float wave = sin(dot(wp.xz, vec2(1.12,.86)) + 2.41*time + f*2.7);
      wp += abs(norm)*(.048 + .046*wind)*sin(f*3.14159)*wave;
    } else if (surface.z < 0.) {
      float clock = mod(time - surface.z, 30.);
      if (clock >= 10.7) vUv.x += 36. / 1024.;
    }
  `
  return ctx.material({map,name:'Island street print',bend})
}
