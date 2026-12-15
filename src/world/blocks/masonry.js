import {CanvasTexture} from 'three'
import {rng} from '../batch.js'
import {timber} from './tanks/cedar.js'
import {opal} from './windows/opal.js'

// Large washes and small marks belong in surface space. The shader supplies
// the actual brick bond in metres, so cornices and neighbouring walls agree.
export function washes(low=false) {
  const sheet=document.createElement('canvas')
  const scale=low?.5:1
  sheet.width=2048*scale
  sheet.height=1024*scale
  const c=sheet.getContext('2d',{willReadFrequently:true})
  c.scale(scale,scale)
  const random=rng(218731)
  const rect=(x,y,w,h,paint) => {
    c.fillStyle=paint
    c.fillRect(x,y,w,h)
  }
  function stroke(x,y,w,h,paint) {
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+w*.37,y+random()*h*.1)
    c.lineTo(x+w,y-h*.07)
    c.lineTo(x+w*(.7+.33*random()),y+h*.75)
    c.lineTo(x+w*.89,y+h*.61)
    c.lineTo(x+w*.55,y+h)
    c.lineTo(x+w*.49,y+h*.32)
    c.lineTo(x+w*.19,y+h*.89)
    c.closePath()
    c.fillStyle=paint
    c.fill()
  }
  function field(i) {
    const grad=c.createLinearGradient(0,0,0,512)
    for (const [a,col] of [[0,'#888298'],[.043,'#f4f2fa'],[.24,'#fffcfb'],[.7,'#e4deee'],[.945,'#bfb8d0'],[1,'#827995']]) grad.addColorStop(a,col)
    rect(0,0,512,512,grad)
    for (let j=0;j<21;j++) {
      const x=random()*530-20,y=random()*510
      const w=18+random()*105
      stroke(x,y,w,21+120*random(),random()<.5?'#ffffff25':'#71596c12')
    }
    for (let j=0;j<125;j++) {
      const x=random()*520,y=random()*512
      const w=2+random()*35, h=5+random()*66
      const p=random()<.5?'#5135530c':'#fffff625'
      stroke(x,y,w,h,p)
      for(let n=0;n<4;n++) rect(x+random()*w,y+random()*h*.6,.2+random()*1.6,random()*h,p)
    }
    // Interrupted brush streaks just below the dark lip of the cornice.
    for(let j=0;j<37;j++) {
      const x=random()*504,h=13+84*random(),w=2+random()*12
      stroke(x,1,w,h,'#4040641b')
      rect(x,1,.92,h*.69,'#49374f23')
      if(random()<.3) rect(x+w,25,2,h*.8,'#fffef320')
    }
    if(i===5) {
      // Limestone in large, alternately laid courses.
      for (let row=0;row<21;row++) {
        const y=row*25
        rect(0,y,512,1,'#65516168')
        rect(0,y+1,512,1,'#ffffecd4')
        for (let x=25*(row%2);x<512;x+=50) rect(x,y,.96,25,'#73677562')
      }
    } else {
      // A few concentrated islands of hand retouched brick and mortar.
      for (let j=0;j<19;j++) {
        const x=random()*512,y=random()*512
        const patch=c.createRadialGradient(x,y,4,x,y,56)
        patch.addColorStop(0,'#51325819')
        patch.addColorStop(1,'#5a415b00')
        rect(x-56,y-56,112,112,patch)
        for(let n=0;n<33;n++) {
          const row=Math.floor(y*.5+(random()-.5)*14)
          const pos=5.75*Math.floor(x/5.75+(random()+random()-1)*5)+(row%2)*2.87
          rect(pos,row*2,5.33,1.82,random()<.48?'#fff8df4a':'#58405730')
        }
      }
    }
    const g=c.createLinearGradient(0,0,512,0)
    g.addColorStop(0,'#48395236')
    g.addColorStop(.06,'#5c475e00')
    g.addColorStop(.92,'#ffffff01')
    g.addColorStop(1,'#fff9df46')
    rect(0,0,512,512,g)
  }
  function roof() {
    rect(0,0,512,512,'#e5e0ed')
    for(let x=0;x<512;x+=26) {
      rect(x,0,26,512,random()<.5?'#72567e19':'#fff7ef27')
      rect(x+.15,0,1.2,512,'#463a5f77')
      rect(x+1.5,0,.83,512,'#fffcef9a')
      for(let y=32+random()*125;y<512;y+=163) rect(x,y,26,1,'#462e476b')
    }
    // Long tongues of bitumen squeeze through the laps. A few sheets were
    // lifted and re-torched, leaving a wider scar and dark gravel downwind.
    for(let i=0;i<20;i++) {
      const x=i*26-1.5
      const a=random()*396
      rect(x,a,2,78,'#65495c82')
      rect(x+2,a+1,.99,78,'#fff5dcb5')
      for(let j=0;j<8;j++) {
        const y=a+random()*80
        rect(x-.8,y,.9+random()*3,1.2+random()*7,'#5030519c')
      }
      const y=17+Math.floor(random()*6)*71
      if(i%3===1) {
        rect(x+2,y,25,43,'#67597493')
        rect(x+3,y+1,23,39,'#dfd9e7bb')
        rect(x+2,y+35,24,.7,'#fff7e2d8')
      }
    }
    for(let i=0;i<180;i++) {
      const x=random()*512,y=random()*512
      if(i<14) {
        const w=17+random()*24,h=11+random()*57
        rect(x,y,w,h,'#594d644a')
        rect(x+1,y+1,w-2,h-3,'#d7c7d292')
      }
      stroke(x,y,random()*44,random()*67,random()<.5?'#fffdf92b':'#80576c17')
    }
    for(let i=0;i<4;i++) {
      const g=c.createLinearGradient(0,0,0,47)
      g.addColorStop(0,'#261933db')
      g.addColorStop(.33,'#3623423a')
      g.addColorStop(1,'#40304a00')
      rect(0,0,512,48,g)
      for(let j=0;j<128;j++) {
        const x=random()*512,y=random()**3*33
        const w=random()**2*7,h=random()**2*4
        rect(x-w,y,w,h,'#38224877')
        rect(x-w*.6,y-h*.2,w*.41,h*.51,'#f8efe28e')
      }
      c.translate(512,0)
      c.rotate(Math.PI*.5)
    }
  }
  const tiles=[]
  for(let i=0;i<8;i++) {
    // Flip the two spare brick studies to make room for a cedar wrap on
    // the same sheet. The tall chimneys and their shadows stay upright.
    if(i===2||i===3) {
      const [a,b,c,d]=tiles[i-2]
      tiles.push([b,a,d,c])
      continue
    }
    const x=(i%4)*512,y=Math.floor(i/4)*512
    c.save()
    c.translate(x,y)
    if(i===1)c.scale(.5,1)
    c.beginPath()
    c.rect(0,0,512,512)
    c.clip()
    if (i<6) field(i)
    else roof()
    c.restore()
    const u=(x+3)/2048, v=1-(y+509)/1024, r=(x+(i===1?253:509))/2048, t=1-(y+3)/1024
    tiles.push([[u,v],[r,v],[r,t],[u,t]])
  }
  c.save()
  c.translate(1024,0)
  c.beginPath()
  c.rect(0,0,1024,512)
  c.clip()
  timber(c)
  c.restore()
  const glass=opal(c)
  const map=new CanvasTexture(sheet)
  map.anisotropy=4
  return {map,tiles,opal:glass}
}
