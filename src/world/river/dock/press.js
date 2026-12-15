import {CanvasTexture} from 'three'
import {rng} from '../../batch.js'

// The atlas is opaque. Ordinary Batch faces use the white corner. Only the
// long steel faces, concrete and container walls carry a printed rectangle.
const pages={
  apron:[0,0,576,448], wall:[0,448,576,82],
  boom:[0,530,576,80], leg:[0,610,576,60], mast:[0,670,576,48],
  works:[0,718,336,138], drum:[336,718,240,138],
  vent:[0,856,244,94], winch:[244,856,216,94], mark:[460,856,116,94],
  sole:[0,950,508,74], lid:[576,784,448,100],
  short:[576,884,248,100], end:[824,884,100,100]
}
for(let i=0;i<7;i++) pages['side'+i]=[576,96*i,448,96]
for(let i=0;i<4;i++) pages['door'+i]=[576+112*i,672,112,112]
pages.berth=[576,984,324,40]

function rect([x,y,w,h]){
  // Negative U marks the printed vertices until the piers are batched.
  const a=-(x+3)/1024,b=-(x+w-3)/1024,c=1-(y+h-3)/1024,d=1-(y+3)/1024
  return [[a,c],[b,c],[b,d],[a,d]]
}
export const ink=Object.fromEntries(Object.entries(pages).map(([k,p])=>[k,rect(p)]))

const cream='#ffe9ba',deep='#211f37',amber='#ffb658'
const colors=['#e85832','#16667b','#445575','#e9d5ab','#ad3533','#248e8f','#e4913d']

function tools(c,r) {
  function fill(col,x,y,w,h) {
    c.fillStyle=col
    c.fillRect(x,y,w,h)
  }
  function wash(h,...tones) {
    const g=c.createLinearGradient(0,0,0,h)
    tones.forEach((tone,i)=>g.addColorStop(i/(tones.length-1),tone))
    return g
  }
  function stroke(col,width,d) {
    c.strokeStyle=col
    c.lineWidth=width
    c.stroke(new Path2D(d))
  }
  function shape(col,d) {
    c.fillStyle=col
    c.fill(new Path2D(d))
  }
  function type(col,text,x,y,height,width,font='900',family='sans-serif') {
    c.fillStyle=col
    c.font=font+' '+height+'px '+family
    c.fillText(text,x,y,width)
  }
  function wear(w,h,count) {
    for(let i=0;i<count;i++) {
      const x=r()*w,y=i%4===0?r()**2*21:i%3?h-r()**2*19:r()*h
      const length=.65+9*r()**4
      fill(i%5===0?'#ffe2a37f':i%3?'#29152c57':'#8c331e71',x,y,length,.7+r()**4*3)
      if(i%10===0)fill('#42163248',x,y,1.4,r()**2*h*.48)
    }
  }
  function hatch(x,y,w,h,n){
    fill(deep,x,y,w,h)
    const step=w/n
    for(let i=0;i<n-1;i++){
      const u=x+i*step
      shape(amber,'M'+u+' '+(y+h)+'h'+step*.55+'l'+step+' -'+h+'h-'+step*.55+'Z')
    }
  }
  return {c,r,fill,wash,shape,stroke,type,wear,hatch}
}

// A second set of loading lines still shows under the new ones. The
// double tyre tracks turn from the cross aisle into the stacking lanes.
function pavement({c,r,fill,shape,stroke,type},w,h) {
  fill('#81757f',0,0,w,h)
  c.save()
  c.translate(3,3)
  c.scale((w-6)/92.52,(h-6)/73.26)
  c.translate(375-.74,209-.74)
  // Pours from different campaigns. Old rust runs in the gantry bed,
  // a green loading strip survives beneath the newer patches at the head.
  fill('#9f563e88',-359,-209,18,69)
  fill('#427075ac',-340.1,-209,30.3,28.5)
  fill('#d48e6195',-374,-167,66,30)
  fill('#3d495c9e',-374,-179.5,93,13.7)
  shape('#4d607c9a','M-308 -165H-282V-136H-291V-143H-308Z')
  for(const x of [-370,-343,-324,-307,-295]) {
    fill('#ead4b437',x,-200,.24,19)
    for(let j=0;j<8;j++)fill('#efd3ac4c',x+j*.84,-200,.52,.28)
  }
  for(let x=-379;x<-281;x+=7.8)for(let z=-211;z<-135;z+=6.6){
    fill(r()<.6?'#34304b20':'#edab7924',x,z,7.8,6.6)
    fill('#38283c99',x,z,7.8,.13)
    fill('#37263e99',x,z,.11,6.6)
    fill('#dac4aa65',x+.15,z+.15,.13,6.3)
    if(r()<.23) {
      const v=z+1.6*r(),u=x+r()*4
      fill('#3c324455',u,v,1.4+r()*3.9,.69+r()*3.52)
    }
  }
  // Uneven mastic at the corners of fresh slabs, spalled edges and
  // windblown salt. Keep the rest of the sheet's random sequence intact.
  const chipped=rng(443)
  for(const [x,z,a,d,tint] of [[-317,-153,7.9,10.2,'#45404d9a'],[-292,-196.6,10,7,'#bf8b659c'],
    [-340,-164.7,12,4,'#38374993'],[-367,-189,8,12,'#4c4963a1'],[-300,-165,9,5,'#558383ba']]) {
    c.save()
    c.translate(x,z)
    c.scale(a,d)
    shape(tint,'M0 .03L.56 0L.63 .04L.98 .02L1 .63L.95 .72V.99L.28 .97L.26 1L.01 .99Z')
    c.restore()
    for(let j=0;j<33;j++)fill(j%3?'#47304856':'#edd7b963',x+chipped()*a,z+(j%2?d:0)-.38+chipped()*.6,chipped()*1.14,.24)
  }
  for(const x of [-374,-282])for(let j=0;j<160;++j) {
    const u=x+(x===-374?1:-1)*chipped()**2*3.1
    fill(j%4?'#462e4560':'#f0c99084',u,-208+chipped()*71,.2+chipped()*.5,chipped()**2*4.5)
  }
  for(const z of [-207,-168,-139]) {
    fill('#3321415b',-374,z,92,.6)
    for(let x=-372;x<-282;x+=4.1)fill('#231e40ad',x,z,.22,.65)
  }
  for(const x of [-356.52,-343.48]) {
    fill('#2f203f9e',x-1.13,-208,2.25,69)
    fill('#332234',x-.26,-208,.52,69)
    fill('#ccb39a',x-.08,-208,.19,69)
    for(const s of [-1,1])fill('#ed9f56',x+s*1.19,-208,.135,69)
  }
  const paint='#fadb9dcc'
  for(const [x,z,w,d,n] of [[-369.3,-168.2,8.95,13.3,2],[-339.5,-157,9.6,13.9,1],
      [-317.2,-164.4,9.45,13.3,1],[-326.1,-197,9.3,13.8,1],[-302.4,-154.7,8.3,13.55,1]]) {
    fill('#39283c58',x,z,w,n*d)
    for(let j=0;j<n;j++)for(let k=0;k<3;k++){
      const u=x+k*w/3,v=z+j*d
      for(const a of [v,v+d-.16]) {
        fill(paint,u,a,1.06,.17)
        fill(paint,u+w/3-1,a,1,.17)
      }
      fill('#da936487',u,v,.14,d)
    }
  }
  for(const z of [-166.7,-178.75,-202.35]) {
    fill('#402a377d',-372,z+.12,89,.22)
    fill('#f5af65cd',-372,z,89,.23)
  }
  for(let x=-372;x<-285;x+=4.8)fill(paint,x,-173,2.36,.28)
  for(const x of [-371.4,-350,-329.1,-305.4,-286]) {
    for(let z=-204;z<-137;z+=4.75)fill('#ffeab0a9',x,z,.19,2.53)
  }
  // Keep-clear box at the pedestal and a striped walk to the water steps.
  for(let i=0;i<13;i++)fill(paint,-309+i*1.97,-156.92,.84,3.66)
  fill('#4b2c3ca1',-304.5,-192.2,13,13)
  for(let i=0;i<9;i++){
    const a=-304.5+i*1.44
    shape('#f3af59ca','M'+a+' -192.2h.56l-1.31 1.49h-.56Z')
    shape('#f3af59ca','M'+a+' -179.2h.56l-1.31 -1.49h-.56Z')
  }
  for(const x of [-304.5,-291.65])fill(amber,x,-192.2,.18,13)
  for(const x of [-331,-312,-292]) {
    shape(paint,'M'+x+' -170h2.5v-.57l1.62 1-1.62 1v-.57H'+x+'Z')
    shape(paint,'M'+x+' -175h-2.5v.57l-1.62 -1 1.62 -1v.57H'+x+'Z')
  }
  // Pull a rake of dark arcs through the new paint. At the crane the
  // scuffs accumulate on the two sides of the turning radius.
  for(const x of [-365,-337,-326,-313,-296]) {
    for(const q of [-1,1]){
      const z=-172+q*(1+r()*2.6)
      const turn=r()<.5?1:-1
      for(const d of [-.82,.82]){
        const u=x+turn*d
        const path='M-282 '+(z+d)+'H'+(x+6)+'Q'+u+' '+(z+d)+' '+u+' '+(z+turn*9)+'v'+(turn*12)
        stroke('#23172c53',.43,path)
        stroke('#33203729',1.12,path)
      }
    }
  }
  // Two absent stacks leave a locator, a stop bar and fork scrapes.
  for(const [x,z,id] of [[-368,-196,'03'],[-314,-197,'08']]) {
    fill('#32334671',x,z,5,12.5)
    fill('#ffb460ad',x,z,5,.31)
    type('#f2dcbaa8',id,x+.5,z+3.8,3.7,4)
    for(const u of [x+.27,x+4.51])fill('#ded2ac93',u,z+8,.22,4.5)
    for(let j=0;j<6;j++) {
      const u=x+.76+chipped()*3
      fill('#37223d67',u,z+4+chipped()*2,.21,2+chipped()*6)
    }
  }
  // Brush the two digits through a broken stencil on the old red oxide.
  fill('#a64232b5',-294,-150.6,8,7.3)
  shape('#ffe4b7e4','M-293.4 -148.6l1.46 -1.1h1.01v5.66h-1.33v-3.99l-1.14 .86Z M-290.24 -149l.76 -.7h2.1l.77 .76v1.47l-2.22 2.26h2.34V-144h-3.84v-1.41l2.46 -2.44v-.65h-1.11v.73h-1.26Z')
  fill('#8a544fdd',-294,-147.53,8,.22)
  type(paint,'SLOW',-306,-159,2.86,7.2)
  type(paint,'KEEP CLEAR',-321,-168,2.02,7.2)
  for(const s of [-1,1]){
    const path='M'+(-327.1+.84*s)+' -165Q'+(-327.1+.84*s)+' -155 -321 '+(-154-.84*s)+'L-317 '+(-153-.84*s)
    stroke('#2926386c',.38,path)
    c.setLineDash([.3,.33])
    stroke('#33203473',.55,path)
    c.setLineDash([])
  }
  for(let i=0;i<260;i++) {
    const x=-373+r()*90,z=-207+r()*70
    fill(i%4?'#45334445':'#aa784e7e',x,z,.25+r()**3*3.09,.15+r()**3*1.27)
  }
  for(let j=0;j<190;j++) {
    const u=chipped(),v=chipped(),x=j%3?-309+u*25:-294+u*8,z=j%3?-157+v*4:-150+v*6
    fill(j%3?'#54415199':'#ccaa8ba3',x,z,.11+chipped()**3*.93,.16+chipped()*.26)
  }
  c.restore()
}

function wall(p,w,h){
  const {r,fill,wash,wear}=p
  fill(wash(h,'#69413e','#a36a54','#7c5051','#45384d','#29243e'),0,0,w,h)
  for(let y=0;y<h;y+=16)for(let x=-44+(y%32?26:0);x<w;x+=52) {
    fill('#2c1a3199',x,y,52,1.7)
    fill('#311734ba',x,y,1.7,16)
    fill(r()<.5?'#ffc38721':'#2f215133',x+2,y+2,49,14)
  }
  for(let i=0;i<160;i++)fill('#2418314f',r()*w,r()*6,1+r()**4*11,3+r()**4*67)
  wear(w,h,335)
  // Efflorescence blooms out along the joints below a few old tie holes.
  const salt=rng(581)
  for(const x of [58,209,249,433,549]) {
    for(let j=0;j<24;j++){
      const v=salt()**2*28
      fill('#ffe3ae44',x+salt()*17,4+v,.64+salt()*3,2+salt()**2*21)
    }
    fill('#361d2d9b',x+6,6,5,4)
    fill('#9d4022ad',x+8,9,2,23)
  }
  for(let i=0;i<300;i++) {
    const x=salt()*w,y=44+6*Math.sin(.05*x)+salt()*16
    fill(i%3?'#38514eb3':'#e5b98e66',x,y,2+salt()*19,1+salt()*4)
  }
}

// From the water, a weathered company board between the fender piles.
function berth({fill,wash,shape,stroke,type,wear},w,h) {
  fill(wash(h,'#191e33','#255264','#2e636a','#1a3848'),0,0,w,h)
  for(const y of [5,33])fill('#cb955e',7,y,w-14,2)
  shape(cream,'M20 24Q31 11 43 16Q58 7 79 10Q60 13 44 26Q34 16 20 24Z')
  stroke(amber,2,'M25 28Q38 25 48 28T66 27')
  type('#f5d29f','T E R N',86,29,25,109,'italic 900')
  fill('#ab4332',209,4,108,31)
  type(cream,'PIER   12',218,29,24,89)
  for(const x of [14,82,203,312]) {
    fill('#201a2f',x,7,2,22)
    for(const y of [9,26])fill('#e89f66',x,y,3,2)
  }
  wear(w,h,312)
}

function corrugated(p,w,h,k) {
  const {c,r,fill,wash,shape,stroke,type,wear}=p
  const roof=k==='lid', short=k==='short', end=k==='end'
  const id=roof||short||end?-1:Number(k.slice(-1))
  const ribs=roof?23:short?12:end?6:25
  fill(id<0?'#fff8e9':colors[id],0,0,w,h)
  fill(wash(h,'#32193497','#fff4b731','#ffb7890f','#26133036','#261032b6'),0,0,w,h)
  // Hand-lettered liveries. Save open stretches of enamel on a few lines.
  if(id===0||id===6){
    const tone=id?deep:cream
    shape(tone,'M38 57L64 27H99L74 57ZM77 57L103 27H115L90 57Z')
    type(tone,id?'OAK & IRON':'COASTAL',121,59,43,207,'italic 900')
    fill(tone,33,63,283,2)
  }else if(id===1) {
    c.save()
    c.translate(96,9)
    const tint=cream
    shape(tint,'M0 44Q19 15 44 28Q67 6 101 10Q70 16 45 48Q27 25 0 44Z')
    stroke(tint,4,'M12 51Q28 45 44 50T77 49')
    type(tint,'TERN',95,52,47,140)
    c.restore()
  }else if(id===5) {
    shape('#fff0bd','M19 25H87L74 35H19ZM19 39H68L55 49H19ZM19 53H49L36 63H19Z')
    type('#ffe6b2','W A Y F A R E R',92,47,28,181,'italic 900')
  }else if(id===2) {
    fill(cream,22,18,99,41)
    type(deep,'E 7',31,53,39,85,'900','monospace')
    fill(amber,123,18,11,41)
  }else if(id===3) {
    shape('#15385c','M13 35H308L292 51H13ZM313 35H379L366 51H297Z')
    fill('#d25337',20,25,78,7)
    type('#15385c','FROST',99,32,20,108,'italic 900')
  }else if(id===4) {
    type(cream,'R E D   H O O K',24,37,24,119)
  }
  const step=(w-20)/ribs
  if(id===4||id===1||id===6) {
    const x=id===4?147:342
    fill(id===4?'#81323c':'#42314464',x,26,step*2.7,49)
    fill('#ffd7ae80',x+1,26,step*2.7,2)
    fill('#73332bc9',x+step*2.7,24,2,57)
  }
  for(let i=0;i<ribs;i++){
    const x=10+step*i
    fill('#25133261',x,8,step*.54,h-17)
    fill('#2617358e',x+.27,9,step*.14,h-19)
    fill('#fff4bb77',x+step*.53,9,step*.14,h-18)
    fill('#38172f94',x,7,step*.53,2.5)
    if(i%3===0)fill('#ffc471a6',x+1,h-10,step*.52,1.4)
  }
  for(const x of [3,w-9]){
    fill('#281735a6',x,2,6,h-5)
    fill('#ffca9d95',x+2,3,2,h-5)
    for(const y of [4,h-9])fill(deep,x,y,6,5)
  }
  for(const y of [2,h-7]){
    fill('#321a36af',0,y,w,5)
    fill('#ffe8b7a6',0,y,w,1.8)
  }
  if(!roof&&!end) {
    fill('#1b263c8c',w-55,14,39,17)
    type('#fff1ca','47'+(id+1),w-52,26,13,32,'900','monospace')
    fill('#513348d9',w-54,21,35,1.3)
    fill(amber,w-54,31,25,2)
    for(const x of [24,w-53])fill(deep,x,h-8,21,5)
    fill(amber,w-37,h-30,15,13)
    type(deep,'!',w-33,h-18,12,9)
  }
  for(let i=0;i<w/7;i++){
    const x=r()*w
    fill(i%3?'#42203152':'#9b391b98',x,r()*9,.82+r()*2,r()**3*32)
  }
  wear(w,h,w*.72)
}

function doors(p,w,h,k) {
  const {fill,wash,shape,type,wear}=p
  fill(wash(h,'#797284','#efe5d9','#c8b6aa','#645061'),0,0,w,h)
  fill('#201835',53,0,6,h)
  for(const x of [6,60]){
    fill('#20143163',x,6,46,101)
    for(let j=0;j<4;j++){
      const y=8+j*24
      fill('#2620388e',x+3,y,40,20)
      fill('#ebd7b8ba',x+3,y+3,40,16)
      fill('#fff3cf',x+3,y+18,40,2)
      fill('#422943',x<50?1:94,y+4,16,5)
    }
  }
  for(const x of [15,42,70,97]){
    fill('#25213e',x-3,6,6,101)
    fill('#ffefd6',x-2,6,2,101)
    fill(deep,x-8,71,16,7)
    fill(cream,x-8,72,14,2)
  }
  for(const y of [3,104])fill(deep,0,y,w,5)
  shape('#413449','M27 39l10 10-10 10-10 -10Z')
  fill('#fff',74,13,18,10)
  type(deep,'4'+k.at(-1),75,22,10,16)
  wear(w,h,164)
}

// The hooked end and the crane feet carry the same identification and
// warning colours. The beam plates run along the steel, including inclines.
function enamel(p,w,h,k){
  const {r,fill,wash,type,wear,hatch}=p
  const leg=k==='leg'||k==='mast', winch=k==='winch'
  const count=leg?7:k==='boom'?19:8
  fill(wash(h,'#803244','#ec582c','#cf3d29','#a9272b','#591e32'),0,0,w,h)
  if(k==='works'||k==='drum'||k==='vent') {
    const isHouse=k==='works'
    fill(wash(h,'#945041','#ffd598','#f4b462','#d34e29','#763335'),0,0,w,h)
    fill('#3c223a',0,5,w,7)
    fill('#ffdd99',0,13,w,3)
    fill(deep,0,h-24,w,20)
    if(isHouse) {
      fill('#153448',0,34,w,58)
      for(let x=12;x<w;x+=27){
        fill('#456476',x,39,21,42)
        fill('#1a253d',x,39,21,10)
      }
      type(deep,'T E R N   /   12',23,32,20,195)
      hatch(213,h-21,119,15,7)
    }else{
      fill('#352034',8,17,w-16,h-47)
      for(let i=20;i<h-33;i+=9) {
        fill('#c95330',12,i,w-24,4)
        fill('#ffba676f',12,i,w-24,1.6)
      }
      for(const x of [40,w*.61])fill('#771f2f',x,16,5,h-44)
      type(cream,'C  1 2',16,h-7,17,91)
      hatch(w-89,h-21,85,15,5)
    }
  }else if(k==='mark'||winch){
    fill(deep,0,0,w,h)
    hatch(3,h-22,w-6,17,winch?12:7)
    type(cream,winch?'BK  06':'12',13,h-30,68,w-26,'900','monospace')
    fill(amber,0,6,w,3)
  }else{
    for(let i=0;i<count;i++) {
      const x=i*w/count
      fill('#56162c8c',x,0,4,h)
      fill('#ffba71c6',x+3,0,2,h)
      fill('#381938bb',x+7,0,1,h)
      for(const y of [11,h-16]) {
        fill(deep,x+8,y,3,3)
        fill(cream,x+8,y,2,1.2)
      }
      for(let j=0;j<4;j++)fill('#7b1e2761',x+7+r()*22,5,1.3,r()**2*h*.6)
    }
    fill('#421b30',0,h-11,w,11)
    fill('#ff9961',0,h-12,w,2)
    fill('#ffb251',0,3,w,4)
    if(leg) {
      for(const x of [35,311,483]){
        fill('#782538',x,0,16,h)
        fill('#ff9a4e',x,0,3,h)
        fill('#44172c',x+15,0,4,h)
      }
      hatch(6,6,36,h-17,4)
    }else{
      hatch(w-78,7,74,h-18,5)
      hatch(5,7,54,h-18,4)
      fill('#37223a',118,6,110,h-16)
      type(cream,k==='sole'?'40 T':'PIER  12',124,h-24,h*.64,96)
    }
  }
  wear(w,h,w*.9)
}

export function dockPrint(low){
  if(typeof document==='undefined')return
  const sheet=document.createElement('canvas'), size=low?512:1024
  sheet.width=sheet.height=size
  const c=sheet.getContext('2d',{alpha:false})
  c.scale(size/1024,size/1024)
  const p=tools(c,rng(73124))
  p.fill('#fff',0,0,1024,1024)
  for(const [name,[x,y,w,h]] of Object.entries(pages)){
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    if(name==='apron')pavement(p,w,h)
    else if(name==='wall')wall(p,w,h)
    else if(name==='berth')berth(p,w,h)
    else if(name.startsWith('door'))doors(p,w,h,name)
    else if(name.startsWith('side')||['lid','short','end'].includes(name))corrugated(p,w,h,name)
    else enamel(p,w,h,name)
    c.restore()
  }
  const map=new CanvasTexture(sheet)
  map.name='Pier 12 • line markings, steelwork and livery'
  return map
}

export function setPrintUV(geometry){
  const uv=geometry.attributes.uv.array
  for(let i=0;i<uv.length;i+=2){
    if(uv[i]<0)uv[i]=-uv[i]
    else {uv[i]=.98;uv[i+1]=.016}
  }
}
