import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

const dark='#171827',ivory='#fff3d6',gold='#ffb834',jade='#18b7a2'

export function stationPaint() {
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=512
  const g=canvas.getContext('2d',{willReadFrequently:true}), random=rng(8117)
  function tile(x,y,w,h,run) {
    g.save()
    g.translate(x,y)
    g.beginPath()
    g.rect(0,0,w,h)
    g.clip()
    run(w,h)
    g.restore()
    const a=(x+2)/1024,b=(x+w-2)/1024,c=1-(y+2)/512,d=1-(y+h-2)/512
    return [[a,d],[b,d],[b,c],[a,c]]
  }
  function path(data,color,weight=0) {
    const p=new Path2D(data)
    if(weight) {
      g.lineWidth=weight
      g.strokeStyle=color
      g.stroke(p)
    } else {
      g.fillStyle=color
      g.fill(p)
    }
  }
  function rect(x,y,w,h,color) {
    g.fillStyle=color
    g.fillRect(x,y,w,h)
  }
  function circle(x,y,r,color) {
    g.beginPath()
    g.arc(x,y,r,0,Math.PI*2)
    g.fillStyle=color
    g.fill()
  }
  function text(t,x,y,px,w,color,align='left',face='sans-serif') {
    g.font='bold '+px+'px '+face
    g.textAlign=align
    g.fillStyle=color
    g.fillText(t,x,y,w)
  }
  const grain=(w,h,n)=>{
    for(let i=0;i<n;i++) rect(random()*w,random()*h,random()*5+.7,.5+random()*1.6,
      random()>.55?'#fff4cc2b':'#160d2830')
  }
  function roundel(x,y,r,v) {
    circle(x,y,r,v?gold:jade)
    text(v?'V':'K',x,y+.52*r,1.39*r,1.35*r,v?dark:ivory,'center')
  }
  // Two tile workers left different borders on this line. A ship's bell
  // hangs in the ironwork, and a lily grows out of the green mosaic.
  const name=['Bell Slip','Kiln Gardens'].map((legend,i)=>tile(0,i*96,512,96,(w,h)=>{
    const band=i?'#d35841':'#275861',pale=i?'#faf4d0':'#f1d59f'
    rect(0,0,w,h,band)
    rect(9,8,w-18,h-16,pale)
    rect(12,12,w-24,h-24,band)
    rect(15,15,w-30,h-30,pale)
    for(const d of [1,-1]) {
      g.save()
      if(d<0){g.translate(w,0);g.scale(-1,1)}
      path('M10 48L48 10L86 48L48 86Z',band)
      if(i) {
        path('M48 68C44 49 26 56 27 38Q39 38 43 49Q39 34 48 24Q57 34 53 49Q57 38 69 38C69 56 52 49 48 68',pale)
        path('M48 49L51 39L48 32L45 39Z',gold)
      } else {
        circle(48,64,5,gold)
        path('M29 60Q36 54 36 43Q37 32 48 32Q59 32 60 43Q60 54 67 60Z',pale)
        circle(48,32,4,gold)
        rect(39,42,3,10,gold)
      }
      g.restore()
    }
    text(legend,256,68,56,326,dark,'center',i?'sans-serif':'serif')
    for(let j=0;j<12;j++)rect(0,j*8,w,.85,'#21152235')
    for(let j=0;j<64;j++)rect(j*8,1,.84,h,'#361e3426')
    grain(w,h,530)
  }))
  const direction=['East 15 St','River Av'].map((line,i)=>tile(512,i*96,352,96,(w,h)=>{
    rect(0,0,w,h,dark)
    rect(7,6,w-14,4,ivory)
    roundel(49,53,33,i)
    text(line,93,69,44,242,ivory)
    grain(w,h,230)
  }))
  const exit=tile(864,0,160,72,(w,h)=>{
    rect(0,0,w,h,'#c9322b')
    text('Exit',15,56,51,83,ivory)
    path('M116 16H130V36L141 26L149 35L123 61L97 35L105 26L116 36Z',ivory)
    grain(w,h,77)
  })
  const mesh=tile(864,72,160,74,(w,h)=>{
    for(let i=-5;i<=12;i++){
      path('M'+(i*20)+' -1l80 123M'+(i*20)+' -1l-80 123','#3e5361',1.08)
    }
    rect(0,8,w,2,'#bb915b')
    rect(0,67,w,3,'#2e3d4c')
  })
  const stair=tile(864,146,160,46,(w,h)=>{
    rect(0,0,w,h,dark)
    rect(8,5,w-16,4,ivory)
    text('Subway',80,36,30,135,ivory,'center')
    grain(w,h,100)
  })
  const pavement=tile(0,192,256,64,(w,h)=>{
    rect(0,0,w,h,'#ebae49')
    rect(0,6,w,4,'#f0c564')
    rect(w-6,0,4,h,'#9c5a39')
    for(let x=9;x<w-4;x+=16)for(let y=15;y<h-3;y+=15) {
      circle(x,y,4.2,'#985132')
      circle(x,y-1.9,3.9,'#fcd777')
    }
    grain(w,h,940)
  })
  const screen=tile(0,256,256,120,(w,h)=>{
    for(let x=0;x<=w;x+=12) {
      rect(x-3,0,4,h,'#203446')
      rect(x-3,0,1,h,'#9caa9b')
    }
    for(const y of [11,33,101])rect(0,y,w,5,'#365055')
    for(let x=0;x<w;x+=24) {
      circle(x,22,8,'#2c383e')
      circle(x,21,5,'#ae7e47')
    }
  })
  const art=tile(0,376,256,136,(w,h)=>{
    rect(0,0,w,h,'#347273')
    circle(173,61,52,'#f6aa60')
    path('M-6 103L52 53L80 71L113 25L188 114L215 67L270 103L268 153L-4 150Z','#303f55')
    path('M75 110L113 25L188 114L143 82L110 45Z','#ce5540')
    path('M0 97Q41 85 89 116Q102 91 198 106L260 87V140H0','#e5cd9e')
    for(let i=0;i<24;i++) rect(random()*w,110+random()*27,8+random()*51,3,'#3c4755')
    text('GO WEST',10,31,28,101,ivory)
    grain(w,h,816)
  })
  const route=tile(256,192,224,320,(w,h)=>{
    rect(0,0,w,h,'#ebdbc0')
    rect(0,0,w,45,dark)
    text('Subway',13,33,29,117,ivory)
    roundel(163,24,14,0);roundel(198,24,14,1)
    path('M167 45L143 83L145 122L92 164L76 181L70 224L39 253L22 320H58L76 261L105 231L115 181L176 124L173 81L192 45','#7bbcc1')
    for(let i=0;i<18;i++)rect(0,54+i*16,w,1,'#53404455')
    for(let i=0;i<16;i++)rect(10+i*14,45,1,h,'#53404433')
    path('M9 54L54 90V161L132 235H182L207 285','#d86d53',6)
    path('M169 296L149 278V186L80 117V48','#377db8',7)
    path('M19 185L66 138H114L159 94H212',jade,7)
    path('M19 194L68 146H117L162 102H212','#e08a2e',7)
    path('M23 235L82 178H206','#8f5e87',6)
    for(const [x,y] of [[54,90],[54,155],[67,142],[77,142],[102,142],[131,128],[159,98],[185,98],[81,177],[148,202],[146,233],[182,235],[39,171],[79,87]]) {
      circle(x,y,5,dark)
      circle(x,y,3,ivory)
      rect(x+6,y-7,14+15*random(),3,dark)
    }
    rect(113,266,106,50,ivory)
    for(let i=0;i<6;i++)rect(120,271+i*7,48+42*random(),3,'#6c5860')
    grain(w,h,500)
  })
  const playbill=tile(480,192,224,320,(w,h)=>{
    rect(0,0,w,h,'#c73b37')
    circle(112,150,98,'#f6b34e')
    for(let j=-1;j<10;j++)rect(0,j*36+4,w,6,'#ce5745')
    path('M49 279L64 190L135 70L168 57L132 116L117 162L149 183L202 144L161 200L111 203L101 285',dark)
    path('M115 170L102 113L59 130L33 57L32 146L83 136L88 212',dark)
    circle(95,87,20,dark)
    path('M94 62L158 75L129 91L83 94L52 91Z',dark)
    path('M85 102L112 161L118 102L107 120',ivory)
    text('J A Z Z',112,50,52,195,ivory,'center')
    rect(0,235,w,85,dark)
    text('BELT HALL',112,277,39,194,ivory,'center')
    text('FRI   •   SAT   •   8 PM',112,305,21,186,'#f6c256','center')
    grain(w,h,1060)
  })
  const night=tile(704,192,224,320,(w,h)=>{
    rect(0,0,w,h,'#132642')
    const stars=['#2f83a5','#568cb3','#ecd7a7']
    for(let i=0;i<200;i++) circle(w*random(),h*random(),random()*2,stars[i%3])
    circle(119,141,81,'#efcf92')
    path('M14 236L29 168L55 157L50 128L70 127L75 100L80 126L87 126L86 174L129 166L143 134L155 139L165 100L178 100L192 170L229 109L231 280L-9 250Z','#304165')
    for(let i=0;i<16;i++) for(let j=0;j<8;j++)
      if(random()<.5) rect(i*14,173+j*8,6,4,stars[(i+2*j)%3])
    path('M0 206Q44 240 125 194L227 157V327H0','#0f697b')
    for(let i=0;i<50;i++)rect(random()*w,229+random()*25,5+random()*42,1.6,'#e5bd84')
    text('Moonlight',112,52,47,203,'#f8dcb4','center','serif')
    text('NIGHT FERRY',112,298,33,190,ivory,'center')
    grain(w,h,920)
  })
  const lamps=tile(928,192,96,320,(w,h)=>{
    rect(0,0,w,h,'#3c414f')
    for(let i=0;i<22;i++) {
      rect(0,19*i,w,3,'#5c616a')
      rect(0,19*i+3,w,2,'#1a202e')
    }
    rect(0,12,w,6,gold)
    rect(0,18,w,4,'#ba5b36')
    rect(31,0,6,h,'#22142a')
    rect(40,0,18,h,'#b66435')
    rect(58,0,7,h,gold)
    grain(w,h,562)
  })
  const map=new CanvasTexture(canvas)
  map.name='El • tiled names, timetables and playbills'
  map.anisotropy=4
  return {map,name,direction,exit,stair,mesh,pavement,screen,art,route,playbill,night,lamps}
}
