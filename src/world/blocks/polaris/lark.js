import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'

// Inserted above the three doors of the old Exchange. The side jambs
// repeat the five ridges seen on the copper screen high above.
export function lobby({b,signs},{x,z,yaw},pitch,n){
  const center=n%2?0:pitch*.5
  const gilt={color:0xd4955f,kind:'zinc'}
  const jade={color:0x355464,kind:'iron'}
  const bulb={color:0xffcb8d,glow:1.54}
  for(const side of [-1,1]){
    const a=center+side*pitch/2
    b.box(a,-17.39,.24,.42,3.33,.32,jade)
    b.box(a,-18.71,.31,.51,.66,.41,gilt)
    b.box(a,-16.13,.31,.53,.53,.39,gilt)
    for(const j of [-1,0,1])
      b.box(a+j*.116,-17.23,.41,.061,2.23,.09,j?gilt:bulb)
    b.box(center+side*.13,-17.6,.34,.055,.63,.07,gilt)
  }
  const y=-15.28
  b.box(center,y,.89,5.89,.8,.97,jade)
  for(const s of [-1,1]){
    b.box(center,y+s*.38,.93,6.1,.089,1.04,gilt)
    b.box(center+s*2.59,y,1.38,.58,.078,.059,bulb)
  }
  for(let j=-2;j<=2;j++){
    const h=.57-.16*Math.abs(j)
    b.box(center+j*.47,y+.41+h/2,.68,.45,h,.63,gilt)
  }
  const a=964/1024,u=1014/1024,t=1-164/512,v=1-492/512
  signs.push(x,0,z,yaw)
  signs.quad([center-2.19,y-.326,1.41],[center+2.19,y-.326,1.41],
    [center+2.19,y+.326,1.41],[center-2.19,y+.326,1.41],{glow:1.06},[[a,t],[a,v],[u,v],[u,t]])
  signs.pop()
}

// Two layers of the old linen works paint, and the surviving signs of the
// little repertory cinema across the service alley.
export function lark(ctx,b,art){
  const sheet=document.createElement('canvas')
  const scale=ctx.low?.5:1
  sheet.width=1024*scale
  sheet.height=512*scale
  const c=sheet.getContext('2d',{willReadFrequently:true}), random=rng(8534)
  c.scale(scale,scale)
  function panel(x,y,z,width,height,sx,sy,w,h,glow,kind='paint'){
    const l=x-width/2,r=x+width/2
    const a=sx/1024,u=(sx+w)/1024,t=1-sy/512,v=1-(sy+h)/512
    art.quad([l,y,z],[r,y,z],[r,y+height,z],[l,y+height,z],{kind,glow},[[a,v],[u,v],[u,t],[a,t]])
  }
  function rect(color,x,y,w,h){
    c.fillStyle=color
    c.fillRect(x,y,w,h)
  }
  function type(text,x,y,w,h,color,face='sans-serif'){
    c.save()
    c.font='900 120px '+face
    const m=c.measureText(text)
    c.translate(x,y+h)
    c.scale(w/m.width,h/m.actualBoundingBoxAscent)
    c.fillStyle=color
    c.fillText(text,0,0)
    c.restore()
  }
  const cream='#e9b78d', teal='#304654', ox='#833d45'
  c.save()
  c.translate(1014,164)
  c.rotate(Math.PI/2)
  rect('#1f263e',-3,-3,334,56)
  type('E X C H A N G E',11,9,306,31,'#ffde97','serif')
  c.restore()
  rect(teal,7,7,724,351)
  rect(cream,17,17,704,331)
  rect(ox,23,23,692,223)
  type('FULTON',40,43,666,188,teal,'serif')
  type('FULTON',35,37,666,188,cream,'serif')
  type('STEAM    LAUNDRY',37,263,659,71,teal)
  for(let i=0;i<2800;i++){
    const x=7+random()*707,y=7+random()*339
    c.clearRect(x,y,random()*27,random()**4*11+1)
    if(i<450)rect('#411b3477',x,y,random()*16,3)
  }
  art.push(185.12,-2.46,53.5,-Math.PI/2)
  panel(0,0,0,15.65,9.89,8,8,722,349,0,'brick')
  art.pop()

  const blush='#f6927a'
  rect(teal,747,6,112,498)
  for(const x of [752,849])rect(blush,x,11,5,487)
  for(let i=0;i<4;i++){
    type('LARK'[i],769,109+i*98,70,77,ox)
    type('LARK'[i],766,105+i*98,70,77,cream)
    type('LARK'[i],770,109+i*98,62,69,'#fff7d5')
  }
  rect(cream,6,367,725,137)
  rect('#ffebc0',10,378,716,114)
  for(const y of [400,426,452,478])rect('#93605269',10,y,716,2)
  type('C O A L    &    C L O U D',59,388,618,49,'#332138')
  type('FINAL NIGHT    •    7   AND   9',152,453,433,29,ox)

  // Folded wings, echoed on both sides of the projecting sign.
  function bird(x,y,s,col){
    c.save()
    c.translate(x,y)
    c.scale(s,s)
    c.fillStyle=col
    c.fill(new Path2D('M4 66Q33 53 64 76Q86 28 144 13L109 50L132 43L85 87L37 135L54 90Z'))
    c.restore()
  }
  bird(763,12,.54,'#80decc')
  bird(864,4,1,ox)
  bird(869,7,1,cream)
  art.push(155.2,0,72.32,Math.PI)
  panel(0,.04,0,6.5,5.5,867,6,150,145,.05,'brick')
  art.pop()

  const iron={color:0x49425a,kind:'iron'}, face={color:0x315265,kind:'paint'}
  const neon={color:0xff765e,glow:1.77}, bulb={color:0xffdb8d,glow:1.58}
  // South-facing sidewalk. A short run of dead bulbs over the ticket door.
  b.push(148.27,0,78,-Math.PI/2)
  art.push(148.27,0,78,-Math.PI/2)
  b.box(0,-15.69,.8,7.8,1.03,1.72,face)
  for(const h of [-15.22,-16.2]){
    b.box(0,h,.8,7.91,.11,1.87,iron)
    b.box(0,h,1.77,7.86,.05,.05,neon)
  }
  for(let j=-21;j<=21;j++){
    const x=j*.18
    b.quad([x-.044,-16.29,1.52],[x+.044,-16.29,1.52],[x+.044,-16.23,1.63],[x-.044,-16.23,1.63],j<3||j>6?bulb:iron)
  }
  panel(0,-16.09,1.7,7.54,.78,7,368,722,135,1.11)
  for(const h of [-13,-8.39]){
    b.box(-4.67,h,.53,.12,.21,1,iron)
    b.beam([-4.67,h+.8,.09],[-4.67,h,.89],.1,.1,iron)
  }
  b.box(-4.67,-10.42,1.11,.32,7.47,1.42,face)
  b.box(-4.67,-10.42,1.88,.21,7.45,.09,neon)
  for(const s of [-1,1]){
    art.push(-4.67+s*.19,0,1.11,s*Math.PI/2)
    panel(0,-14,0,1.39,7.23,748,7,109,496,1.38)
    art.pop()
  }
  b.pop()
  art.pop()
  ctx.solid(147.47,-15.69,78,1.73,1.04,7.85,{grip:false,tag:'platform'})
  ctx.box(147.16,-10.42,73.33,1.42,7.47,.32)
  const map=new CanvasTexture(sheet)
  map.anisotropy=4
  return map
}
