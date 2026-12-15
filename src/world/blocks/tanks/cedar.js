import {rng} from '../../batch.js'

// The team on the basketball roof painted their old cooper's tank. The grain
// runs through the letters, with gaps where the newer boards came in.
function colors(c,u) {
  const dark='#152238',cream='#ffe1a2',blue='#067775',pink='#eb4951',gold='#ffb62f'
  const shape=(d,fill,line,w=2)=>{
    const p=new Path2D(d)
    if(line){
      c.lineWidth=w
      c.strokeStyle=line
      c.stroke(p)
    }
    if(fill){
      c.fillStyle=fill
      c.fill(p)
    }
  }
  function ellipse(x,y,w,h,t,p,s,width) {
    c.beginPath()
    c.ellipse(x,y,w,h,t,0,Math.PI*2)
    if (s) {
      c.strokeStyle=s
      c.lineWidth=width
      c.stroke()
    }
    if (p) {
      c.fillStyle=p
      c.fill()
    }
  }
  const star=(x,y,L,p)=>{
    c.save()
    c.translate(x,y)
    c.scale(L,L)
    shape('M0 -1.28 L.18 -.18 1 0 .15 .12 0 1.24 -.17 .21 -1 0 -.19 -.12 Z',p)
    c.restore()
  }
  const stroke=(x,y,L,w,d,p)=>{
    c.save()
    c.translate(x,y)
    c.rotate(d)
    c.scale(L/110,w/10)
    shape('M0 0 L38 3 44 1 116 0 99 4 104 7 17 11 21 8 1 7Z',p)
    c.restore()
  }
  c.save()
  c.translate(512,203)
  c.lineJoin='round'
  c.lineCap='round'

  // Broad roller strokes, drips from the last coat and two imperfect passes
  // of gold on the dark silhouette, around a stepped pair of pinions.
  for (const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    for(let j=0;j<33;j++) {
      const x=u()*178,y=u()*199-91
      stroke(x,y,110+u()*121,u()*21+4,-u()*.44,u()<.5?'#0c465596':'#151d32a8')
    }
    for(let i=0;i<72;i++) {
      const x=59+u()*268,y=u()*211-149
      const color=i%4?dark:'#e2424d'
      ellipse(x,y,1+u()**2*5,.5+u()**2*5,u(),color)
      if(i%8===0) {
        c.fillStyle=color
        c.fillRect(x,y,1.5,28+u()*65)
      }
    }
    shape('M53 -30 Q149 -55 248 -94 L310 -104 Q297 -64 269 -44 L282 -44 237 3 242 5 Q175 63 91 87 L35 45 Z',pink,pink,9)
    shape('M50 -35 Q143 -64 248 -99 L308 -117 Q298 -69 257 -40 L273 -43 234 -3 242 -4 Q170 60 96 78 L27 32 Z',dark,dark,8)
    shape('M87 -39 Q191 -70 297 -108 Q284 -65 240 -47 L263 -51 Q226 -10 181 -3 L228 -10 Q177 41 86 67 Z',blue)
    shape('M69 -36 Q191 -74 291 -104 Q274 -75 244 -68 L115 -18 208 -43 263 -53 239 -32 116 8 216 -13 196 2 90 36 Z',cream)
    shape('M99 46 Q144 34 201 13 Q169 47 81 63 Z','#338e87')
    shape('M161 -40 L260 -85 250 -76 Z M103 19 L199 -9 179 2 Z',gold)
    shape('M44 -21 L232 -94 62 -47 81 19 Z',dark)
    stroke(263,-6,68,5,-.35,cream)
    stroke(230,28,65,4,-.43,pink)
    stroke(92,104,93,7,-.21,dark)
    for(let i=0;i<3;i++)star(230-i*41,29+i*19,9+i*2,i%2?gold:cream)
    c.restore()
  }
  ellipse(0,-1,191,43,-.294,null,dark,14)
  ellipse(0,-1,191,43,-.294,null,gold,6)

  // Rear edge shifts downward a little on the second print.
  c.save()
  c.rotate(-.22)
  ellipse(2,7,112,112,0,dark,pink,6)
  ellipse(-1,-1,104,104,0,dark,cream,5)
  ellipse(0,-1,93,93,0,'#ff6822')
  c.save()
  c.beginPath()
  c.arc(0,-1,93,0,Math.PI*2)
  c.clip()
  shape('M-100 0 Q-56 95 60 29 L85 -67 114 -63 103 99 -97 99 Z','#d53536')
  for(let i=0;i<16;i++) {
    const x=u()*148-103,h=u()*79-74
    stroke(x,h,u()*55,1+u()*3,-.08,'#ffc452a5')
  }
  for(let j=-6;j<=7;j++) for(let i=-7;i<=5;i++) {
    const x=i*11+(j%2)*4,y=j*11
    const r=Math.max(.21,2.69-(y+x+81)*.018)
    ellipse(x,y,r,r,0,'#ffd578a9')
  }
  shape('M-87 -74 Q-26 -122 62 -83 L16 -77 Q-32 -86 -87 -41 L-72 -62 Z',gold)
  shape('M-11 -101 Q17 -31 13 106 M-110 -30 Q-5 -12 102 -11 M-52 -88 Q-4 -42 -71 75 M37 -89 Q36 -20 96 26',null,dark,6)
  shape('M-85 -47 Q-73 -74 -17 -87 M-84 -43 L-80 -48 M-45 32 Q-29 -6 -40 -35 M35 -86 Q33 -61 45 -41',null,cream,3)
  c.restore()
  c.restore()
  shape('M-3 -82 Q29 -150 111 -148 Q79 -88 26 -94 L10 -87 Z','#5ab34f',dark,9)
  shape('M2 -82 Q42 -135 95 -139 Q51 -124 1 -70 Z','#cdd744')
  shape('M19 -101 Q48 -114 99 -143 Q43 -98 22 -97 Z',dark)
  shape('M-1 -96 L-20 -123 -42 -133 -24 -138 -10 -127 6 -98 Z',dark)
  shape('M-180 71 Q-134 95 91 -3 L193 -64 Q182 -37 112 -4 L115 -2 Q-86 90 -180 76 Z',dark,dark,5)
  shape('M-183 65 Q-116 97 99 -8 L188 -62 Q178 -38 98 0 Q-107 93 -183 71 Z',gold)
  shape('M-141 67 Q-67 67 31 24 L-9 45 -53 57 Z M116 -12 L166 -47 157 -36 Z',cream)
  star(-108,-92,25,cream)
  star(-144,-76,11,gold)
  star(91,39,19,cream)
  for(let j=0;j<17;j++)stroke(u()*147-75,91+u()*24,23+u()*61,3,-.16,j%3?dark:pink)

  // Cut-paper lettering. Each glyph has its own nicks and baseline.
  c.translate(-188,119)
  c.transform(1,-.048,-.155,1,0,0)
  const letters=[
    'M55 7 L51 34 35 32 36 21 26 21 21 64 33 64 35 53 52 53 48 73 36 84 11 85 1 76 5 20 18 6 Z',
    'M4 6 L46 4 43 20 34 21 29 65 39 66 37 81 0 83 2 67 10 66 15 20 4 19 Z',
    'M0 6 L62 4 58 29 45 30 45 21 38 21 34 80 13 83 20 22 12 23 11 33 0 33 Z',
    'M5 3 L49 3 60 13 57 42 46 50 56 83 35 82 28 54 22 53 20 82 0 83 Z M25 20 L23 37 36 36 39 19 Z',
    'M7 3 L28 2 21 63 34 65 41 6 60 5 54 69 42 81 13 82 1 73 Z',
    'M10 6 L56 5 55 28 37 29 37 20 24 20 23 33 52 42 49 72 35 84 0 81 0 57 19 56 18 67 31 66 32 54 6 46 Z'
  ]
  for(const [off,down,paint,strokePaint,width] of [[-3,7,pink,pink,13],[1,0,dark,dark,12],[0,0,cream,null,0]]){
    c.save()
    c.translate(off,down)
    for(const [i,glyph] of letters.entries()) {
      shape(glyph,paint,strokePaint,width)
      c.translate([62,55,67,68,68,66][i],i%2?2:-2)
    }
    c.restore()
  }
  c.restore()
}

export const bands=[.033,.085,.146,.19,.41,.575,.785,.948]

export function timber(c) {
  const roll=rng(28552)
  const rect=(x,y,w,h,color)=>{
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  const boards=['#705048','#745558','#8f5947','#705453','#805550','#6c504e','#92614a','#5d4143','#65474b','#945f48']
  for(let i=0;i<48;i++) {
    const x=i*(1024/48)
    rect(x,0,23,512,boards[Math.floor(roll()*boards.length)])
    for(let j=0;j<78;j++) {
      const dx=x+roll()*21
      const y=roll()*512
      const width=roll()*.91+.33,h=roll()**2*117+17
      c.beginPath()
      c.moveTo(dx,y)
      c.quadraticCurveTo(dx+roll()*6-3,y+h*.22,dx-.27,y+h)
      c.lineTo(dx+width,y+h*.28)
      c.closePath()
      c.fillStyle=roll()>.55?'#ffc0864f':'#29153159'
      c.fill()
    }
    if(roll()>.46) {
      const y=roll()*512
      for(let j=0;j<3;j++) {
        c.strokeStyle=j===2?'#ffd7b357':'#220f2b88'
        c.lineWidth=1.5
        c.beginPath()
        c.ellipse(x+10,y,1.8+1.38*j,3.76+5.8*j,.029,0,Math.PI*2)
        c.stroke()
      }
    }
  }
  c.save()
  c.globalAlpha=.935
  colors(c,roll)
  c.restore()
  for(let i=0;i<48;i++) {
    const x=i*(1024/48)
    rect(x,0,2,512,'#22132bbe')
    rect(x+2,0,.9,501,'#ffddb691')
    rect(x+18,0,4,502,'#1f1d3038')
    for(let j=0;j<13;j++) {
      const width=.48+roll()**2*2.14
      const dx=x+roll()*21,y=roll()*512
      rect(dx,y,width,roll()**2*71+1,roll()>.52?'#e4ad8579':'#311f338c')
      rect(dx-1,y+5,width*.43,roll()**2*28,'#ffcd994a')
    }
  }
  for(let i=0;i<4100;i++) {
    const x=roll()*1024,y=roll()*512
    rect(x,y,roll()**3*2.8+.44,roll()**3*4+.67,roll()>.53?'#2f1d298b':'#fee8ae81')
  }
  // Weathering follows the actual hoops, down to the last service bolt.
  for(const h of bands) {
    const y=508-h*504
    const shade=c.createLinearGradient(0,y,0,y+14)
    shade.addColorStop(0,'#211831c9')
    shade.addColorStop(1,'#22172d00')
    rect(0,y-3,1024,20,shade)
    for(let i=0;i<13;i++) {
      const x=roll()*1024
      rect(x,y,1+roll()*3,7+roll()*24,'#852b2e73')
    }
  }
  const shade=c.createLinearGradient(0,0,0,512)
  for(const [y,color] of [[0,'#1c1530da'],[.08,'#28192e82'],[.18,'#24203200'],[.72,'#241b3300'],[1,'#291930be']])shade.addColorStop(y,color)
  rect(0,0,1024,512,shade)
}

// Front third of the barrel for the crest. The unstencilled end boards
// wrap around the blind side and the ordinary water tanks.
export function staves(matte,r,y,h,hero,tone) {
  const point=(a,h,r)=>[Math.sin(a)*r,h,Math.cos(a)*r]
  const n=hero?72:24
  for(let i=0;i<n;i++) {
    const start=i-n/2
    const bare=(i%12<6?0:42)+(i%6)
    const u=hero ? (start< -24||start>=24?bare:start+24):
      i%4<2?i%2*3:42+i%2*3
    const dx=hero?1:3
    const left=.5+(4+1016*u/48)/2048,right=.5+(4+1016*(u+dx)/48)/2048
    const a=start*Math.PI*2/n,t=(start+1)*Math.PI*2/n
    const v=hero?{kind:'wood',color:0xfffefa,ao:.93}:tone
    matte.quad(point(a,y,r),point(t,y,r),point(t,y+h,r),point(a,y+h,r),v,
      [[left,.5039],[right,.5039],[right,.9961],[left,.9961]])
  }
}
