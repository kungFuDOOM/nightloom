import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { caps, dot, path, rect, wash } from '../marks/ink.js'

const ink='#221f36', oxide='#9a5343', green='#456864', buff='#d9aa73', cream='#f2d4a1'

// Old ice works, visible before the ship reaches the quay. Squared slab
// serifs, indigo drop shadow and the raised company abbreviation.
function ice(c,rand) {
  path(c,'#41616a','M7 32H499V248H5L10 138Z')
  path(c,'#2f4854','M441 42L457 66L487 63L492 170L452 209H8V88L33 43Z')
  rect(c,buff,13,39,477,4)
  rect(c,buff,13,234,477,4)
  for(const x of [30,384])rect(c,cream,x,264,91,3)
  caps(c,'COLD STORAGE',135,254,233,24,cream,15,23)
  const letters=[
    'M50 65H153V89H131V188H153V212H50V188H72V89H50Z',
    'M305 64H324V125H288Q283 83 254 84Q224 85 224 140Q222 191 253 191Q278 191 288 151H325Q317 217 249 217Q167 217 167 140Q167 60 249 60Q276 60 296 74Z',
    'M336 64L458 64V115H428L418 90H398V126H422V150H398V185H424L432 157H463V211H337V187H350V89H336Z'
  ]
  for(const [dx,dy,tone] of [[9,10,ink],[5,5,'#c16a50'],[0,0,cream]]) {
    c.save()
    c.translate(dx-5,dy)
    c.scale(.779,1)
    for(const letter of letters)path(c,tone,letter)
    c.restore()
    c.save()
    c.translate(361+dx,80+dy)
    path(c,tone,'M57 3H68V36H52Q50 17 40 17Q28 18 28 48Q28 76 38 76Q49 76 53 58H69Q65 91 35 91Q2 92 2 48Q2 4 33 3Q47 3 54 10Z')
    path(c,tone,'M72 62Q72 34 95 34Q117 34 117 62Q117 91 95 91Q72 91 72 62M90 62Q90 79 95 79Q100 79 100 62Q100 45 95 45Q90 45 90 62')
    rect(c,tone,6,103,107,12)
    c.restore()
  }
  for(let i=0;i<36;i++) {
    const x=rand()*408+50,y=rand()*142+61
    rect(c,i%2?'#8154544f':'#fff3c851',x,y,rand()*31,1+rand()*4)
  }
  c.save()
  c.translate(245,38)
  dot(c,'#365262',0,0,38)
  for(let i=0;i<6;i++) {
    c.rotate(Math.PI/3)
    path(c,cream,'M0 0V-31M-8-24L0-16L8-24',3.8)
  }
  c.restore()
  // Rain cuts through in long irregular runs. Leave enough underneath
  // for the old brick and the raking light to show through together.
  c.globalCompositeOperation='destination-out'
  for(let i=0;i<21;i++){
    const x=rand()*512,y=rand()*290,r=rand()*29+12
    const leak=c.createRadialGradient(x,y,0,x,y,r)
    leak.addColorStop(0,'#0008')
    leak.addColorStop(1,'#0000')
    rect(c,leak,x-r,y-r,2*r,2*r)
  }
  for(let i=0;i<900;i++){
    const x=rand()*512, y=rand()*280
    rect(c,i%4?'#0004':'#000b',x,y,.9+rand()**3*15,1.1+rand()**3*7)
    if(i%11===0)rect(c,'#0008',x,y,1.8,rand()*71)
  }
}

function clock(c) {
  c.translate(128,128)
  for(const [r,paint] of [[125,ink],[119,'#61817a'],[115,'#293340'],[109,buff],[105,'#704651'],
                           [102,wash(c,0,-100,0,200,'#b57460','#ffdb94','#ebc080')]])dot(c,paint,0,0,r)
  for(let i=0;i<60;i++) {
    const hour=i%5===0, quarter=i%15===0
    const w=hour?9:2
    rect(c,ink,-w/2,-95,w,quarter?31:hour?21:9)
    if(hour)dot(c,buff,0,-114,2)
    c.rotate(Math.PI/30)
  }
  for(const [dx,dy,tint] of [[2,5,'#662e415f'],[0,0,ink]]) {
    c.save()
    c.translate(dx,dy)
    path(c,tint,'M-82-26L-62-26L18 2L16 9L-66-14ZM-19 60L-23 39L-4-13L6-9L-7 44Z')
    dot(c,tint,0,0,12)
    c.restore()
  }
  dot(c,oxide,0,0,7)
  path(c,oxide,'M-9-17L43 78',3)
  path(c,'#ffffca8c','M-80-49A90 90 0 0 1 44-84L13-66L-94 7Z')
}

function extractor(c) {
  c.translate(128,128)
  for(const [r,p] of [[124,ink],[119,'#7c7671'],[111,'#3d4352'],[102,ink]])dot(c,p,0,0,r)
  for(let j=0;j<7;j++) {
    path(c,'#6f6968','M-15 0Q-27-36 17-92Q36-96 55-77Q13-41 6-1')
    path(c,'#434353','M-15 0Q-27-36 17-92Q14-41 6-1')
    path(c,buff,'M-12-23Q-12-55 17-92L22-92Q-7-51-12-23')
    c.rotate(Math.PI*2/7)
  }
  for(let j=0;j<4;j++) {
    rect(c,ink,-4,-111,8,101)
    rect(c,'#a37763',-4,-111,2,101)
    c.rotate(Math.PI/2)
  }
  for(let i=0;i<3;i++){
    c.beginPath()
    c.arc(0,0,39+i*24,0,Math.PI*2)
    c.lineWidth=2.7
    c.strokeStyle=ink
    c.stroke()
  }
  dot(c,ink,0,0,24)
  dot(c,'#9b6e59',0,0,17)
  dot(c,'#525364',0,0,13)
}

// Segmental arch. The clear width is 256, the top of the sash is at 42.
// The full brick ring spans into the pier at either side of the opening.
function arch(c,rand,glazed=false) {
  const colors=['#975246','#a9543b','#874345','#a7624b','#82434a','#af6451']
  const sand=['#ab7758','#945c4d','#bc8963','#ad7851','#ab8464','#c0936b']
  path(c,glazed?'#aa7658':'#82403a','M12 66L19 65L19 37H57V31L250 32V37H301V56H308V118H283Q160-18 37 118H12Z')
  path(c,'#774048','M8 110Q160-84 312 110L312 128H283Q160-14 37 128H8Z')
  path(c,'#281e30','M19 111Q160-60 301 111V132H282Q160-10 38 132H19Z')
  path(c,'#b77555','M21 111Q160-64 299 111L296 119Q160-49 24 119Z')
  const point=(t,r)=>[160+(t*2-1)*(126+r*28),116-4*t*(1-t)*(70+32*r)-10*r]
  for(let j=0;j<19;j++){
    const a=j/19,b=(j+.88)/19
    const p=[point(a,0),point(a,1),point(b,1),point(b,0)]
    path(c,(glazed?sand:colors)[Math.floor(rand()*colors.length)],'M'+p.join('L')+'Z')
    path(c,'#f4be8266','M'+p[1]+'L'+p[2],2)
  }
  path(c,'#482837','M143 11H181L172 57H150Z')
  path(c,glazed?buff:'#ba7953','M143 8H178L169 51H151Z')
  path(c,'#ebb887','M143 8H178L175 14H146Z')
  for(const x of [4,277]) {
    rect(c,'#623443',x,104,39,30)
    rect(c,glazed?'#ca8861':'#ad6954',x+2,105,35,17)
    rect(c,'#edb980',x+2,105,35,3)
  }
}

// A pair of sliding fire doors, cut from the same metal as the shutter
// beside it. Light catches the handholds, diagonal stays and wheel shoes.
function doors(c,rand) {
  rect(c,ink,0,0,252,302)
  for(let side=0;side<2;side++) {
    c.save()
    if(side){c.translate(252,0);c.scale(-1,1)}
    rect(c,wash(c,0,0,30,300,'#252941',green,'#487c77','#834940'),6,6,116,289)
    for(let j=1;j<8;j++)rect(c,'#21233770',j*14+7,14,2,274)
    for(let j=0;j<110;j++){
      rect(c,j%4?'#5db5a622':'#b05a433b',5+rand()*111,35+rand()*242,rand()*7,rand()*31)
    }
    for(const x of [9,109]){
      rect(c,'#242639',x,13,9,280)
      rect(c,'#85a595',x,13,2,272)
    }
    for(const y of [16,95,272]){
      rect(c,'#262539',10,y,107,15)
      rect(c,'#648674',10,y,107,8)
      rect(c,'#d8ae7a',10,y,107,2)
      for(const x of [14,103])dot(c,ink,x,y+8,3)
    }
    rect(c,ink,27,37,74,47)
    for(let j=0;j<3;j++){
      const x=32+j*22
      rect(c,j===side?'#997257':'#707b89',x,44,18,34)
      rect(c,'#342a44',x,58,18,4)
      path(c,'#fff2ab50','M'+x+' 45l15 0l-15 19Z')
    }
    path(c,'#2c2b3e','M17 108L109 246V272H103L17 143Z')
    path(c,'#58776f','M17 108L109 240V266L17 133Z')
    path(c,'#c3966f','M17 108L109 240L109 246L17 112Z')
    rect(c,ink,96,172,18,39)
    rect(c,buff,98,175,6,24)
    for(let j=0;j<8;j++)rect(c,j%3?ink:'#ce8c52',8+14*j,290,14,5)
    c.restore()
  }
}

function shutter(c,rand) {
  rect(c,ink,0,0,112,270)
  rect(c,wash(c,8,0,72,210,'#38263c','#485666','#744449'),5,4,101,258)
  for(let j=0;j<5;j++){
    const x=12+19*j
    rect(c,'#12152c70',x,7,2,251)
    for(let k=0;k<8;k++)rect(c,k%3?'#d6855f36':'#97a69851',x+rand()*14,rand()*229,2+rand()*5,rand()*42)
  }
  for(const y of [27,211]){
    path(c,ink,'M4 '+y+'l90 6l-19 8l-71 10Z')
    rect(c,'#c08d6e',4,y,74,2)
    for(let i=0;i<3;i++)dot(c,'#8f746a',19+24*i,y+10,3)
  }
}

function tie(c){
  c.translate(32,32)
  for(let i=0;i<5;i++){
    c.rotate(2*Math.PI/5)
    path(c,ink,'M-9 0L0-32L9 0Z')
    path(c,'#8a726f','M-9 0L0-32V0Z')
  }
  dot(c,ink,0,0,8)
  dot(c,buff,-2,-2,5)
}

export function castings(low) {
  const page=document.createElement('canvas')
  const k=low?.5:1,w=1024,h=608
  page.width=w*k
  page.height=h*k
  const c=page.getContext('2d'),rand=rng(23004)
  c.scale(k,k)
  function slot(x,y,dx,dy,draw){
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,dx,dy)
    c.clip()
    draw(c,rand)
    c.restore()
    const l=(x+1)/w,r=(x+dx-1)/w,b=1-(y+dy-1)/h,t=1-(y+1)/h
    return [[l,b],[r,b],[r,t],[l,t]]
  }
  const parts={
    ice:slot(0,0,512,285,ice),clock:slot(512,0,256,256,clock),fan:slot(768,0,256,256,extractor),
    doors:slot(6,297,252,302,doors),shutter:slot(271,304,112,270,shutter),
    arch:slot(395,290,320,142,arch),tie:slot(736,290,64,64,tie),
    stoneArch:slot(395,457,320,142,(c,r)=>arch(c,r,true))
  }
  const map=new CanvasTexture(page)
  map.anisotropy=low?2:4
  return {map,...parts}
}
