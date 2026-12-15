import { CanvasTexture, Vector3 } from 'three'
import { Batch, rng } from '../batch.js'
import { crossingAir } from './wires.js'

// A pair of tessellated wayfinding pictures. Both arrows point right
// when standing on the walk and facing the wall they belong to.
function mosaic(g,city,random) {
  const sky=city?'#428795':'#5ca1a5'
  const cream='#fce2ac', gold='#ffbf59', ochre='#cd7645', rust='#ad5445'
  const dark='#23243c', sea='#274759', light='#7bc4b8'
  const rect=(c,x,y,w,h)=>{
    g.fillStyle=c
    g.fillRect(x,y,w,h)
  }
  const polygon=(c,...pts)=>{
    g.fillStyle=c
    g.beginPath()
    for (let j=0;j<pts.length;j+=2) g.lineTo(pts[j],pts[j+1])
    g.fill()
  }
  rect(dark,0,0,1024,256)
  rect(gold,10,11,1004,234)
  rect(sea,14,15,996,226)
  g.save()
  g.beginPath()
  g.rect(21,21,982,213)
  g.clip()
  rect(sky,0,0,1024,256)
  const sun=city?331:668
  for (let j=-5;j<=5;j++) {
    const a=j*.275
    const X=d=>sun+Math.sin(a+d)*800, Y=d=>175-Math.cos(a+d)*800
    polygon(light,sun,175,X(-.065),Y(-.065),X(.065),Y(.065))
  }
  g.fillStyle=gold
  g.beginPath()
  g.arc(sun,171,101,0,Math.PI*2)
  g.fill()
  for (const x of [54,188,361,661,711,895]) {
    const y=36+random()*82
    polygon(cream,x,y,x+75,y-6,x+108,y-15,x+143,y-2,x+196,y)
  }
  for (let j=0;j<56;j++) {
    const x=j*19, y=142+random()*44
    rect('#3d5667',x,y,23,202-y)
    if (j%4===2) rect(sea,x+7,y-12,13,18)
  }
  if (city) {
    // Pencils, monoliths and an ivory radio crown.
    for (const [x,y,w] of [[27,101,52],[84,59,47],[140,123,35],[186,85,37],
        [820,84,49],[872,116,84],[962,42,56]]) {
      const c=x+w/2
      polygon(dark,x,y+38,x+6,y+38,x+6,y+20,x+14,y+20,c,y,
        x+w-12,y+20,x+w-6,y+20,x+w-6,y+36,x+w,y+36,x+w,203,x,203)
      rect(dark,c-1.5,y-28,3,42)
      rect(gold,c-1,y-29,2,16)
      for (let j=0;j<3;j++)
        rect(j===1?ochre:gold,c-8+6*j,y+24+7*Math.abs(j-1),2.8,140-y)
    }
  } else {
    for (const x of [162,745,956]) {
      rect(ochre,x,87,31,96)
      rect(rust,x+18,87,13,96)
      rect(dark,x-3,81,37,10)
      rect(cream,x+1,102,29,4)
    }
    for (let x=0;x<980;x+=208) {
      polygon(dark,x,142,x+63,117,x+63,142,x+128,117,x+128,142,
        x+201,118,x+201,198,x,198)
      for (let j=0;j<14;j++) rect(j%4===1?rust:gold,x+6+14*j,155,9,21)
    }
    const x=48
    polygon(dark,x-26,97,x-30,58,x,38,x+30,58,x+26,97)
    rect(dark,x-20,92,6,49)
    rect(dark,x+14,92,6,49)
    rect(gold,x-13,63,4,27)
  }
  rect(sea,0,184,1024,88)
  rect(dark,0,183,1024,9)
  for (let j=0;j<55;j++) {
    const x=random()*1010,y=195+random()*40
    polygon(Math.abs(x-sun)<80?gold:light,x,y,x+30+random()*51,y-2,x-8,y+4)
  }

  // Packet boat and its wake.
  g.save()
  g.translate(city?271:619,194)
  g.scale(city?1:-1,1)
  polygon(cream,-86,8,66,7,152,15,20,12)
  polygon(rust,-29,-5,-12,-54,1,-54,-9,-9)
  polygon(dark,-19,-47,-15,-57,3,-57,-1,-47)
  polygon(cream,-65,-29,25,-29,45,-16,61,-10,68,-4,-66,-4)
  rect(ochre,-48,-39,63,13)
  for (let j=0;j<7;j++) rect(sea,-59+j*13,-24,9,8)
  polygon(dark,-78,-15,45,-10,93,-19,61,9,-56,9)
  polygon(gold,-71,-11,74,-11,53,-6,-56,-8)
  g.restore()

  // Enamel strip with a winged arrowhead at each destination.
  polygon(gold,164,57,800,57,885,103,801,150,221,150,197,129)
  polygon(dark,177,62,799,62,872,103,799,144,222,144)
  polygon(cream,222,85,273,85,314,100,257,99)
  polygon(gold,232,105,306,105,248,118)
  polygon(gold,726,97,794,97,779,78,836,103,779,128,794,109,726,109)
  g.textAlign='center'
  g.font='bold 57px Georgia, serif'
  g.fillStyle=cream
  g.fillText(city?'MANHATTAN':'BROOKLYN',517,123,378)

  // Tile seams and the little irregular glints along the bevels.
  for (let j=0;j<64;j++) for (let k=1;k<15;k++) {
    const x=j*16, y=k*16
    const c=random()
    rect(c>.5?'#09213314':'#fff0b916',x,y,15,15)
    if (c<.16) polygon('#ffe0a940',x+1,y+2,x+13,y+2,x+1,y+6)
  }
  for (let j=1;j<64;j++) rect('#11253e80',16*j,0,1.25,256)
  for (let k=1;k<16;k++) rect('#11253e80',0,16*k,1024,1.25)
  g.restore()
}

function pictures(low) {
  if (typeof document==='undefined') return null
  const canvas=document.createElement('canvas')
  canvas.width=low?512:1024
  canvas.height=canvas.width/2
  const g=canvas.getContext('2d',{willReadFrequently:true})
  g.scale(canvas.width/1024,canvas.width/1024)
  for (let j=0;j<2;j++) {
    mosaic(g,j===0,rng(479+j))
    g.translate(0,256)
  }
  const map=new CanvasTexture(canvas)
  map.anisotropy=4
  return map
}

export function passage(ctx,d,frame,s,y) {
  const art=new Batch().push(frame)
  const brown={kind:'iron',color:0x553345}
  const trim={kind:'zinc',color:0xcca369}
  for (const side of [-1,1]) {
    for (const batch of [art,d]) batch.push(side*2.2,y+3.83,-s,-side*Math.PI/2)
    const v=side<0 ? .505 : .005
    art.quad([-5.72,-1.43,.057],[5.72,-1.43,.057],[5.72,1.43,.057],[-5.72,1.43,.057],
      {kind:'paint',color:0xfff6f0,glow:.246},[[0,v],[1,v],[1,v+.49],[0,v+.49]])
    d.box(0,0,.018,11.66,3,.053,brown)
    for (const sign of [-1,1]) {
      d.box(0,sign*1.49,.051,11.84,.092,.086,trim)
      d.box(sign*5.78,0,.05,.076,2.95,.091,trim)
      d.box(sign*5.93,0,.031,.15,3.64,.096,brown)
      d.box(0,sign*1.82,.042,12.12,.167,.167,brown)
      d.box(0,sign*1.82,.125,12.07,.076,.059,trim)
    }
    d.pop()
    art.pop()
  }
  const mesh=art.pop().build(ctx,{name:'East River · tiled passage',map:pictures(ctx.low),shadow:false})
  const center=new Vector3(0,y+4,-s).applyMatrix4(frame)
  ctx.tick((t,dt,camera)=>{mesh.visible=center.distanceToSquared(camera.position)<103*103})
}
