import {CanvasTexture} from 'three'
import {rng} from '../../../batch.js'
import {caps, ink, oval, rect} from '../../type/letter.js'

const milk='#fff1c5', blue='#193654', red='#ed4833', sun='#ffbc44', green='#49c5bb'

// A cutter making for the ropeshed, a tiled Turkish steam room and the
// two swallows from the wash house. Leave gaps for the mortar to show.
function cutter(c) {
  oval(c,red,92,81,74)
  ink(c,blue,'M2 144Q68 138 121 148L257 136L213 160L337 154L264 175L48 166Z')
  ink(c,milk,'M6 140Q58 111 84 31L62 130ZM80 38L145 14Q154 60 203 105L69 128Z')
  ink(c,sun,'M70 123L99 32L80 39Z M86 115L113 42Q136 77 183 102Z')
  ink(c,blue,'M87 5L66 134H61Z M15 142L210 112L161 145L57 151Z')
  ink(c,milk,'M83 8L32 12L73 18L84 16 M15 146L170 122L17 149 M100 161L217 150L184 158L205 159Z')
  caps(c,'TWINE',139,34,185,62,blue,6,.07,12)
  caps(c,'TWINE',136,31,185,62,milk,6,.07)
  caps(c,'SAIL REPAIR',198,110,124,16,milk,14)
  ink(c,milk,'M177 21Q193 8 208 20Q218 3 248 6Q219 10 210 31Q198 17 177 21')
}

function steam(c) {
  ink(c,blue,'M12 131L39 18L308 18L330 131L282 164L54 164Z')
  oval(c,green,168,83,84)
  for(const x of [5,40,75,110,145,180,215,250,285]) {
    ink(c,green,'M'+x+' 124q17 23 35 0v15q-18 21-35 0Z')
    ink(c,milk,'M'+x+' 145q17 22 35 0v6q-18 22-35 0Z')
  }
  oval(c,red,168,68,61)
  for(const x of [138,166,194]) {
    ink(c,milk,'M'+x+' 70c-21 -17 21 -32 0 -54c35 16 -8 36 6 54')
  }
  caps(c,'BATHS',49,66,237,58,blue,13,0,15)
  caps(c,'BATHS',49,63,237,58,milk,13)
  caps(c,'HOT',53,35,47,15,sun)
  caps(c,'COLD',237,35,42,15,sun)
}

function swallow(c) {
  oval(c,red,110,95,78)
  ink(c,green,'M117 109Q32 93 6 35Q68 60 138 53L223 16L169 91ZM152 119Q208 70 334 82Q261 103 244 138L135 162Z')
  function bird(x,y,k) {
    c.save()
    c.translate(x,y)
    c.scale(k,k)
    ink(c,blue,'M-87 -17L-2 2Q-10 -43 -58 -86Q8 -71 23 -9Q68 -69 128 -70Q81 -40 51 -3Q65 -15 78 -1L96 4L74 7Q37 46 -2 16L-103 30L-20 9Z')
    ink(c,milk,'M-103 30L-14 5Q31 18 55 6L69 11Q33 41 0 14Z M26 -6Q55 -50 128 -70Q45 -61 24 -11L-1 -49L-58 -86Q5 -76 26 -6')
    oval(c,sun,67,-1,3)
    c.restore()
  }
  bird(116,93,.97)
  bird(270,44,.47)
  caps(c,'LAUNDRY',145,118,181,38,blue,8,.11,17)
  caps(c,'LAUNDRY',142,115,181,38,milk,8,.11)
}

function tide(c,random) {
  for(let i=0;i<130;i++) {
    const x=random()*504,y=37+random()*69,h=114-y
    rect(c,i%4?'#180e2997':'#ced1ab3c',x,y,1+random()**3*34,h)
    for(let n=0;n<5;n++)rect(c,'#28112980',x+n*3,random()*37+y-32,random()*2,h+31)
  }
  for(let i=0;i<180;i++) {
    const x=random()*500,y=2+random()*80
    rect(c,i%2?'#d2bd9f84':'#1995933c',x,y,1+random()**2*17,random()*4.1)
  }
}

function puddle(c,random) {
  for(let i=0;i<82;i++) {
    const x=50+random()*410,y=17+random()**2*58
    oval(c,'#23173199',x,y,random()*44,random()*12,.1)
    rect(c,i%8?'#64839d52':'#ffbf7461',x,y,random()**2*64,random()*1.5)
  }
  for(let i=0;i<92;i++) {
    const x=random()*495,y=random()*108
    ink(c,i%2?'#ebad55c9':'#1b2139ce','M'+x+' '+y+'l8 -2 -2 4 -3 1Z')
  }
}

export function yardPaint(low) {
  const canvas=document.createElement('canvas'),scale=low?.5:1
  canvas.width=1024*scale
  canvas.height=512*scale
  const c=canvas.getContext('2d',{willReadFrequently:true}),random=rng(14698),uv={}
  c.scale(scale,scale)
  function tile(key,x,y,w,h,draw) {
    c.save()
    c.translate(x+3,y+3)
    c.beginPath()
    c.rect(0,0,w-6,h-6)
    c.clip()
    draw(c,random)
    c.globalCompositeOperation='destination-out'
    for(let j=0;j<w*3;j++) {
      c.globalAlpha=random()**3*.87
      const u=random()*w,v=random()*h
      rect(c,blue,u,v,1+random()**3*11,.4+random()*2)
      if(j%3===0)rect(c,blue,u,v,.4+random()*1.8,random()**3*96)
    }
    c.restore()
    const l=(x+3)/1024,r=(x+w-3)/1024,b=1-(y+h-3)/512,t=1-(y+3)/512
    uv[key]=[[l,b],[r,b],[r,t],[l,t]]
  }
  tile('sail',0,0,342,186,cutter)
  tile('steam',342,0,340,186,steam)
  tile('birds',682,0,342,186,swallow)
  const signs=[['CASKS','OAK STAVES',sun],['ICE','COLD STORAGE',green],['WIRE','CABLE WORKS',red]]
  signs.forEach(([word,sub,col],i)=>tile(word,i*340,186,340,130,c=>{
    rect(c,blue,1,11,324,96)
    oval(c,col,60,62,59)
    if(i===0){
      ink(c,blue,'M27 26H90Q103 62 90 95H27Q15 62 27 26')
      for(let x=30;x<=88;x+=10)ink(c,sun,'M'+x+' 29q'+(x-60)*.34+' 31 0 63',6)
      for(let y of [36,80])rect(c,blue,22,y,75,7)
    }else if(i===1){
      c.save()
      c.translate(60,62)
      for(let n=0;n<6;n++){
        c.rotate(Math.PI/3)
        ink(c,milk,'M-3 0V-24L-18 -36L-12 -40L-3 -32V-50H3V-32L12 -40L18 -36L3 -24V0Z')
      }
      c.restore()
    }else ink(c,milk,'M42 9H88L60 44L99 44L33 113L52 65L18 67Z')
    caps(c,word,128,22,184,54,milk,9,i===1?.15:0)
    caps(c,sub,129,82,181,15,col,25)
  }))
  tile('wash',0,316,512,120,tide)
  tile('pool',512,316,512,120,puddle)
  for(const [i,key] of ['07','12','03','04','PICK UP','STEAM','NO PARKING','CLOSED'].entries()) {
    tile(key,i*128,436,128,76,c=>{
      if(i<4) {
        caps(c,key,29,5,64,56,milk,4)
        ink(c,sun,'M3 4H22V10H9V60H22V66H3Z M119 4H100V10H113V60H100V66H119Z')
      }else{
        rect(c,milk,1,2,120,66)
        rect(c,i%2?blue:red,4,5,114,60)
        caps(c,key,8,13,106,25,milk)
        ink(c,milk,'M8 51L29 43V48H94V43L114 51L94 60V55H29V60Z')
      }
    })
  }
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return {map,uv}
}
