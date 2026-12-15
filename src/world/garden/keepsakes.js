import { CanvasTexture } from 'three'
import { Batch, rng } from '../batch.js'
import { brass, iron, seam, pot, milk, earth, tube } from './pots.js'

const labels = ['MINT','SAGE','CHARD','TOMATO','COSMOS','BASIL']
const cord = {color:0xd5af7d,kind:'cloth'}
const straw = {color:0xd9904d,kind:'wood'}
const tint = {color:0xfff6da,kind:'cloth'}

// Cedar grain, seed packets, plant names and a worn little sisal door mat.
function swatches() {
  const c = document.createElement('canvas')
  c.width=1024
  c.height=512
  const g = c.getContext('2d',{willReadFrequently:true}), r = rng(691)
  const rect = (x,y,w,h,tone) => { g.fillStyle=tone; g.fillRect(x,y,w,h) }
  const ellipse = (x,y,w,h,tone) => {
    g.fillStyle=tone
    g.beginPath()
    g.ellipse(x,y,w,h,0,0,Math.PI*2)
    g.fill()
  }
  rect(0,0,1024,512,'#dc9465')
  for (let i=0;i<6;i++) {
    const y = i*42
    rect(0,y,1024,42,r()>.52 ? '#d9bec4' : '#ead4c7')
    for (let j=0;j<124;j++) {
      const h = r()*2+.5
      rect(r()*1100-78,y+r()*(42-h),r()*r()*237,h,j%2 ? '#825d7244' : '#ffedba44')
    }
    for (let k=0;k<3;k++) {
      const x = r()*966+30, cy = y+11+r()*18
      ellipse(x,cy,29,6,'#854d5636')
      ellipse(x+4,cy-1,19,4,'#fff6d04b')
      ellipse(x+1,cy,8,3,'#8f515392')
    }
    rect(0,y,1024,2,'#421f3589')
    rect(0,y+39,1024,3,'#fff8d899')
  }
  for (let i=0;i<labels.length;i++) {
    const x = i*165+3, y = 254
    rect(x,y,164,66,'#dfd295')
    rect(x,y,160,59,'#ffebb4')
    rect(x+6,y+49,148,4,'#d1a179')
    g.save()
    g.translate(x+78,y+44)
    g.transform(1,.022,-.07,1,0,0)
    g.fillStyle='#3d4143'
    g.font='bold 37px cursive'
    g.textAlign='center'
    g.fillText(labels[i],0,0,136)
    g.restore()
  }
  rect(0,320,468,192,'#c78250')
  rect(11,329,446,172,'#6c3b42')
  rect(18,336,432,158,'#d99d5d')
  for (const angle of [-1,1]) {
    g.save()
    g.translate(234,353)
    g.scale(angle,1)
    for (let i=0;i<8;i++) {
      g.rotate(.189)
      rect(-3,61,6,47-i*2,'#8f4a3e')
    }
    g.restore()
  }
  ellipse(234,354,52,49,'#b9533f')
  rect(146,342,166,10,'#d99d5d')
  for (let i=0;i<41;i++) rect(0,322+i*4.6,468,1.6,'#54274069')
  for (let j=0;j<5;j++) {
    const x = 474+j*110
    rect(x,322,108,188,'#fff1cb')
    rect(x+8,332,92,161,j%2 ? '#465b63' : '#a74936')
    rect(x+11,340,86,81,'#f8d68e')
    g.save()
    g.translate(x+54,381)
    for (let i=0;i<12;i++){
      g.rotate(Math.PI/6)
      ellipse(0,19,7,17,j%2 ? '#cb4440' : '#f39226')
    }
    ellipse(0,0,18,18,'#723343')
    g.restore()
    rect(x+16,430,76,7,'#fff3be')
    rect(x+25,445,58,3,'#fff3be')
    rect(x+35,478,38,5,'#fff3be')
  }
  const map = new CanvasTexture(c)
  map.anisotropy = 4
  return map
}
const crop=(x,y,w,h)=>[[x/1024,1-(y+h)/512],[(x+w)/1024,1-(y+h)/512],[(x+w)/1024,1-y/512],[x/1024,1-y/512]]

export function keepsakes(ctx,b) {
  const r = rng(579), art = new Batch().push(0,-2.55,0)
  function casing(x,z,w,d,h) {
    const band = {kind:'iron',color:0x68737a}
    art.push(x,0,z)
    b.push(x,0,z)
    for (let j=0;j<4;j++) {
      const yaw = j*Math.PI/2, width = j%2 ? d : w, depth = j%2 ? w : d
      art.push(0,0,0,yaw)
      b.push(0,0,0,yaw)
      const front = depth*.5+.008
      const planks = h<.36 ? 2 : 3
      for (let k=0;k<planks;k++) {
        const a = .084+k/planks*(h-.134), top = .084+(k+1)/planks*(h-.134)
        const left = -width*.5+.01, right = width*.5-.01
        const style={color:k===0 ? 0x97594f : k===1 ? 0xae654d : 0xcc8658,kind:'wood'}
        art.quad([left,a,front],[right,a,front],[right,top,front],[left,top,front],style,
          crop(6+r()*116,Math.floor(r()*6)*42+1,Math.min(width*260,881),40))
      }
      for (const side of [-1,1]) {
        const edge = side*(width*.5-.095)
        b.box(edge,h*.51,front+.016,.082,h-.073,.037,band)
        for (const y of [.119,h-.095]) {
          b.rod([edge,y,front+.028],[edge,y,front+.045],.015,iron,6)
          b.rod([edge,y,front+.042],[edge,y,front+.048],.01,brass,6)
        }
        for (let k=0;k<4;k++) {
          const lx = side*width*(r()*.45), len=.06+r()*.17
          b.tri([lx,h+.003,front-.027],[lx+len,h+.003,front-.019],[lx+.048,h+.003,front-.014],k%2 ? 0xebaf83 : 0xb26450)
        }
      }
      b.pop()
      art.pop()
    }
    art.pop()
    b.pop()
  }
  function marker(x,y,z,angle,label) {
    b.push(x,y,z,angle)
    art.push(x,y,z,angle)
    const top = .32+r()*.101
    b.beam([0,-.08,0],[0,top,0],.022,.025,straw)
    b.box(0,top-.044,.021,.229,.088,.026,cord)
    art.quad([-.114,top-.088,.035],[.114,top-.088,.035],[.114,top,.035],[-.114,top,.035],
      {color:0xffebc1,kind:'paper',glow:.125},crop(5+165*label,256,158,56))
    b.pop()
    art.pop()
  }
  const x = 34.21, z = -.127
  art.quad([x-.568,.021,z+.267],[x+.572,.021,z+.261],[x+.568,.021,z-.27],[x-.57,.021,z-.263],tint,crop(1,322,463,186))
  b.box(x,.008,z,1.145,.016,.543,iron)
  for(let j=0;j<34;j++) {
    const t = x-.505+r()
    b.tri([t,.02,z+.264],[t+.024,.017,z+.317+r()*.03],[t+.016,.017,z+.261],cord)
  }

  // A half-filled basket, the last few seed packets and some tangled twine
  // on the potting bench. The same fruit is ripening on the vines.
  b.push(31.283,.907,-3.023)
  art.push(31.283,.907,-3.023)
  b.rod([.086,0,0],[.086,.117,0],.15,straw,16,.19)
  for(let j=0;j<5;j++) {
    const a = .013+j*.022
    b.rod([.086,a,0],[.086,a+.011,0],.162+j*.008,cord,14,.166+j*.008,false)
  }
  b.rod([.086,.117,0],[.086,.119,0],.18,0x632e35,13)
  tube(b,[[-.088,.09,0],[-.086,.231,0],[.074,.363,0],[.242,.257,0],[.254,.09,0]],.011,cord,14)
  for (let j=0;j<11;j++) {
    const p = .041*Math.sqrt(j), a = j*2.4
    tomato(b,.086+p*Math.sin(a),j<3 ? .182 : .139,p*Math.cos(a),.038+.011*r(),j)
  }
  for(let j=0;j<3;j++) {
    art.push(-.204,.004+j*.003,.014-j*.044,j*.67-1.7)
    art.quad([-.053,0,.084],[.053,0,.084],[.053,0,-.084],[-.053,0,-.084],tint,crop(477+j*110,324,101,183))
    art.pop()
  }
  const yarn = [-.292,.057,.131]
  b.sphere(...yarn,.059,.057,.056,cord,9,6)
  tube(b,[[-.283,.032,.157],[-.287,.005,.199],[-.258,.003,.243],[-.286,.004,.326],
    [-.36,.005,.236],[-.387,-.045,.233],[-.39,-.21,.252]],.003,cord)
  b.pop()
  art.pop()
  for (let j=0;j<3;j++) pot(b,31.269,.001+j*.083,-2.397,.191,j===2 ? milk : earth,false)
  ctx.contact(31.269,-2.55,-2.397,.41,.376,.64)

  return {casing,marker,finish:()=>art.pop().build(ctx,{map:swatches(),name:'Cedar, sisal and seeds'})}
}

export function tomato(b,x,y,z,size,id) {
  const fruit = {kind:'leaf',color:id%7===0 ? 0xef912d : id%4===0 ? 0xff7147 : 0xe74135,glow:.24}
  b.sphere(x,y,z,size,size*.886,size,fruit,8,5)
  for (let j=0;j<5;j++) {
    const a = j*Math.PI*.4
    b.tri([x,y+size*.96,z],[x+size*.68*Math.sin(a),y+size*.812,z+size*.68*Math.cos(a)],
      [x+size*.31*Math.sin(a+.56),y+size*.93,z+size*.31*Math.cos(a+.56)],0x748440)
  }
  b.sphere(x+size*.4,y+size*.66,z-size*.51,size*.112,size*.102,size*.145,seam,4,3)
}
