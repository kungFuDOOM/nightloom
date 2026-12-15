import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

// Continuous painted reflection across every pane of an elevation, even
// where one stack of offices steps back from its neighbour.
const dusk = [
  ['#685992','#514e86','#343762','#272647'],
  ['#ac90b2','#897fa5','#725f82','#34395d'],
  ['#ffc693','#f38782','#c06077','#4d3657'],
  ['#8082ad','#686194','#444671','#27274b']
]
const apricot = [
  ['#a96073','#7c4880','#593764','#342442'],
  ['#fba388','#d97072','#834967','#412e57'],
  ['#ffde93','#fa9773','#d35d6c','#632f60'],
  ['#f9a399','#bb6787','#794d79','#43284e']
]
const rooms = [
  ['#8f4f6b','#f6a570','#fff0ba'],
  ['#784268','#db7071','#ffcc95'],
  ['#89415a','#fa936e','#fffacd'],
  ['#584273','#7597b2','#c8e8e7']
]
const layouts = [
  { n:18, floors:16, pitch:27, step:54, bottom:2028 },
  { n:22, floors:25, pitch:22, step:44, bottom:1118 }
]

export function glazing(low) {
  const sheet = document.createElement('canvas')
  const scale=low?.5:1
  sheet.width = sheet.height = 2048*scale
  const c = sheet.getContext('2d', {willReadFrequently:true})
  c.scale(scale,scale)
  const random = rng(6129)
  const rect = (color, x,y,w,h) => {
    c.fillStyle = color
    c.fillRect(x,y,w,h)
  }
  function slash(color,x,y,w,h,rise) {
    c.fillStyle = color
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+w,y-rise)
    c.lineTo(x+w,y-rise+h)
    c.lineTo(x,y+h+random()*2)
    c.fill()
  }
  const grad = (y,h,colors) => {
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s))
    return g
  }

  function skyline(w,h,dir,tall) {
    const sun = dir===2, near = dir===3
    const paint = (tall?dusk:apricot)[dir]
    rect(grad(0,h,paint),-12,-10,w+24,h+20)
    // Clouds, broken with the back of the brush. The brightest glint
    // runs roughly perpendicular to the horizontal cloud bands.
    let y=h*(.18+.14*random())
    for(let k=0;k<5;k++) {
      const tone = sun ? '#fff29938' : near ? '#ff9baf27' : '#dbb7cb20'
      const v=y+random()*45
      slash(tone,-5,v,w+10,11+random()*67,45)
      for(let i=0;i<28;i++) {
        const n = random()*130
        slash(tone,random()*w,v+random()*11,n,.5+random(),n*.10)
      }
      y+=random()*h*.25
    }
    for(let layer=0;layer<2;layer++) {
      let x=-12
      while(x<w+8) {
        const dx=22+random()*132
        const top=h*((tall?.59:.46)+random()*.27+layer*.15)
        const hue=layer?'#1215357b':sun?'#4c2f5372':'#17265065'
        const trim=sun?'#ff936ede':'#e794af66'
        rect(hue,x,top,dx,h+8-top)
        rect(hue,x+dx*.18,top-dx*.14,dx*.6,dx*.14)
        rect(trim,x,top,dx*.81,1)
        rect(trim,x,top,1+4*random(),h*.13)
        rect('#ef797966',x+dx*.48,top-dx*.41,1,dx*.29)
        for(let i=0;i<50;i++){
          const yy=top+Math.floor(random()*(h-top)/9)*9
          rect(i%4?'#0f143948':trim,x+random()*dx,yy,2+random()*13,1+random())
        }
        x+=dx+random()*46
      }
    }
    const flare = sun ? w*.58 : near ? w*.15 : w*.85
    for(let k=0;k<27;k++){
      const x=flare+(random()-.5)*92, y=h*(random()*.47-.15)
      slash(sun?'#ffd38439':near?'#ff91ad1a':'#8f9ad526',x,y,7+random()*16,h*random()*.7,20)
    }
  }

  function office(x,y,w,h,colors) {
    rect(grad(y,h,colors),x,y,w,h)
    // Painted ceiling line, furniture and figures seen behind the blinds.
    const ceiling = h*(.09+random()*.17)
    rect('#54234d8b',x,y,w,ceiling)
    rect(colors[2],x+2,y+ceiling,w*.78,2)
    if(random()<.55){
      const blind=h*(.28+random()*.45)
      rect('#4b2b5980',x,y,w,blind)
      for(let j=0;j<blind;j+=3.2) rect('#3427517a',x,y+j,w,.92)
    }
    rect('#381f4483',x,y+h*.83,w,h*.17)
    for(let k=0;k<4;k++){
      const px=x+random()*(w-9)
      const sz=3+random()*5
      rect('#271637b5',px,y+h-sz,3+random()*5,sz)
    }
    if(random()<.13) {
      const px=x+w*.47, py=y+h*.57
      c.fillStyle='#352044'
      c.beginPath()
      c.ellipse(px,py,2.45,3.1,-.5,0,Math.PI*2)
      c.fill()
      slash('#352044',px-3.7,py+3.5,7.8,h*.36,1.7)
    }
  }

  layouts.forEach(({n,floors,pitch:p,step:s,bottom},tall)=>{
    const w=n*p, h=floors*s
    for(let dir=0;dir<4;dir++){
      c.save()
      c.translate(14+dir*512,bottom-h)
      c.beginPath()
      c.rect(-10,-9,w+20,h+18)
      c.clip()
      skyline(w,h,dir,tall)
      for(let i=0;i<n;i++) {
        const color=random()<.5?'#41215532':'#ff92a615'
        rect(color,i*p,-6,p,h+12)
      }
      for(let j=0;j<floors;j++) {
        const y=j*s
        const copper=dir===2
        const spandrel=tall?9:13
        const sight=s-spandrel
        const level=random(), nightShift=level<.13
        let colors, lit=0
        rect(level<.5?'#af83ae12':'#060e3018',-6,y,w+12,s)
        for(let i=0;i<n;i++){
          const x=i*p
          if(!lit && random()<(nightShift?.28:.037)){
            lit=1+Math.floor(random()*(nightShift?6:3))
            colors=rooms[Math.floor(random()*rooms.length)]
          }
          if(lit) {
            office(x,y,p,sight,colors)
            lit--
          } else {
            const r=random()
            if(r<.32)rect(r<.135?'#150e3942':'#ffc4ae2e',x,y,p,sight)
            if(random()<.24){
              const blind=sight*(.18+random()*.69)
              rect(random()<.5?'#140d252e':'#dac8c630',x,y,p,blind)
              rect('#18173477',x,y+blind,p,1)
              for(let k=0;k<blind;k+=2.8)rect('#f8b4bb2e',x,y+k,p,.78)
            }
            if(random()<.13) {
              const r=.7+sight*random()*.4
              slash('#ffcece54',x,y+sight*.53,p,r,11)
              slash('#ffe2ba76',x,y+sight*.49,p,1.1,11)
            }
          }
          rect('#140e2780',x,y,2,sight)
          rect(copper?'#ffd2927f':'#a6bfd980',x+2,y,1,sight-.8)
          rect('#1c1e425f',x+1,y+sight-2,p-2,2)
          rect('#1911337a',x,y+sight,p,spandrel)
          rect('#15143180',x,y+s-2,p,2)
          rect(copper?'#ffd6ae92':'#dfa3bb52',x,y+sight,p,1.3)
          if(random()<.19) rect('#ffb09085',x,y+sight+1,p*random(),1)
        }
      }
      c.restore()
    }
  })
  const map=new CanvasTexture(sheet)
  map.anisotropy=low?2:4
  function pane(tall,dir,col,row,cols,rows){
    const {pitch,step,bottom}=layouts[+tall]
    const u=(14+dir*512+col*pitch)/2048, v=1-(bottom-row*step)/2048
    const r=u+cols*pitch/2048, t=v+rows*step/2048
    return [[u,v],[r,v],[r,t],[u,t]]
  }
  return { map,pane }
}
