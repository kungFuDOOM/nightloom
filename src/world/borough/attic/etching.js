import {rng} from '../../batch.js'

const tau=Math.PI*2
const ink='#3d3041', umber='#864231', milk='#e8c78b', paper='#d6af7d', amber='#f2ae3b'

// Four little plate illustrations share space with the plants. All marks
// are made at atlas resolution, including overprint, tears and screw heads.
export function etching(c,name,w,h) {
  const random=rng(w*76137+h)
  function box(fill,x,y,a,d) {
    c.fillStyle=fill
    c.fillRect(x,y,a,d)
  }
  function oval(fill,x,y,a,d,angle=0) {
    c.beginPath()
    c.ellipse(x,y,a,d,angle,0,tau)
    c.fillStyle=fill
    c.fill()
  }
  function shape(fill,points) {
    c.beginPath()
    c.moveTo(points[0],points[1])
    for(let i=2;i<points.length;i+=2) c.lineTo(points[i],points[i+1])
    c.closePath()
    c.fillStyle=fill
    c.fill()
  }
  if (name==='litter') {
    const colors=['#ca6939','#e49942','#b64e37','#80474a','#f3bc68','#775e43']
    for (let i=0;i<93;i++) {
      const angle=random()*tau, t=Math.sqrt(random())
      const x=74+Math.sin(angle)*t*72,y=59+Math.cos(angle)*t*43
      const size=.62+random()**2*2.15
      oval(i%3?'#52383e':'#b48968',x,y,1.47*size,size,angle)
    }
    for (let i=0;i<27;i++) {
      const t=random()*tau
      const x=74+Math.sin(t)*(25+random()*48),y=61+Math.cos(t)*(22+random()*32)
      const r=.31+random()**2*.77
      c.save()
      c.translate(x,y)
      c.rotate(random()*tau)
      c.scale(r,r)
      shape('#4b313b',[-9,2,-5,-1,-7,-10,-2,-10,1,-9,7,-6,6,-2,12,3,2,4,0,9])
      shape(colors[i%6],[-9,0,-6,-2,-7,-9,-1,-6,2,-13,4,-5,9,-6,6,-1,11,1,0,3,0,7])
      shape(i%3?'#f2b452':'#cf7140',[0,4,-7,-8,-1,-5,1,-12,2,-7,1,2])
      box(umber,-.41,-7,1.31,17)
      c.restore()
    }
    return
  }
  if (name==='patch') {
    const dry=['#4b343ee9','#74453ad9','#a1533ec1','#915340e6','#573937eb']
    for (let n=0;n<12;n++) {
      const x=9+n*12.8+random()*5, y=random()*8+1
      const tail=13+random()**3*93
      const reach=4+random()*7
      for (let i=0;i<98;i++) {
        const t=random()**2
        const a=x+(random()-.5)*reach*(2.3-t*1.91)-t*1.74
        const b=y+t*tail
        box(dry[(i+n)%5],a,b,.85+random()*1.71,.6+random()**2*4.71)
      }
      const l=tail*.35
      shape(dry[n%5],[x-1,y,x+2,y,x+1,y+l*.541,x-2,y+l,x,y+l*.328])
    }
    for(let i=0;i<97;i++) {
      const x=random()*w, y=random()**3*h
      box(i%3?dry[i%5]:'#bf774da2',x,y,random()*3+1,1.4)
    }
    return
  }
  if (name==='meter') {
    const metal='#84746c', steel='#475566'
    box(ink,0,0,w,h)
    box(metal,2,2,w-4,h-4)
    box('#af9990',4,4,w-8,h-9)
    box(steel,5,6,w-10,47)
    for (const [x,d] of [[23,.61],[59,-.72]]) {
      oval(ink,x,28,17.11,17)
      oval(paper,x,27,15,15)
      oval(milk,x,27,13.74,13.47)
      for (let i=-7;i<=7;i++) {
        c.save()
        c.translate(x,27)
        c.rotate(i*.293)
        box(i>4?umber:ink,-.711,-13,1.41,i%2?3:5)
        c.restore()
      }
      c.save()
      c.translate(x,27)
      c.rotate(d)
      shape(umber,[-1.94,4,.32,-14,1.61,3])
      c.restore()
      oval(ink,x,27,2.3,2.3)
      box(ink,x-7,34,14,2)
    }
    box(steel,8,61,63,17)
    box(milk,11,63,42,13)
    for (let i=0;i<5;i++) {
      box(ink,12+i*8,64,6,11)
      box(i===4?amber:milk,13+i*8,66,3,i%2?3.4:6)
    }
    oval(umber,62,69,5,5)
    oval(amber,61,68,2.5,2.5)
    box(ink,11,88,46,21)
    box(amber,13,90,42,17)
    for(let i=0;i<4;i++) box(ink,16,92+i*3.6,29+random()*8,2)
    box(umber,61,87,14,23)
    box(ink,62,89,11,15)
    box(milk,65,92,7,4)
    for (const a of [5,w-5]) for (const b of [5,h-6]) {
      oval(ink,a,b,2.41,2.4)
      box(milk,a-2,b-.44,4,1)
    }
  } else {
    // A late-summer block party poster, sun-bleached with an old pink
    // print left underneath. A hand-cut swallow crosses the ochre sun.
    shape('#b45050',[1,12,78,1,87,84,79,94,82,106,12,114,6,97])
    shape(paper,[8,5,90,9,85,88,78,103,67,98,53,114,6,108])
    shape('#294754',[13,17,84,20,78,78,10,84])
    oval('#bf4e3c',49,48,26,26)
    oval(amber,47,46,25,25)
    shape(ink,[12,61,36,45,31,23,43,34,51,47,68,44,78,47,68,50,61,57,43,66,35,75,35,61,21,73,31,56])
    shape(milk,[17,62,37,45,32,25,45,38,51,48,68,46,75,47,66,50,58,56,41,61,33,70,36,56,24,68,32,54])
    shape(ink,[40,58,61,47,56,54])
    oval(ink,65,48,1.39,1.51)
    for(let i=0;i<4;i++) {
      box(umber,17,87+i*4,31+random()*13,1.92)
      box(ink,64,86+i*3.28,9+random()*3,1.83)
    }
    box('#ccb38d',2,2,26,11)
    box('#ceb891',71,74,20,9)
    shape(milk,[8,106,24,98,25,111])
  }
  c.globalCompositeOperation='source-atop'
  for(let i=0;i<511;i++) {
    box(i%3?'#fae4b832':'#45232b51',random()*w,random()*h,.66+random()*2,.97)
  }
}
