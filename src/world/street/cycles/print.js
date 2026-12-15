import {CanvasTexture} from 'three'

const size=320
const cells={
  wheel:[2,2,204,204], wicker:[212,2,104,74],canvas:[212,80,104,76],
  label:[212,160,78,44],bowl:[212,210,104,104],lid:[4,212,176,48],
  wool:[4,265,176,48],blank:[184,214,22,22],creases:[184,240,22,74]
}

export function tile(name,u,v){
  const [x,y,w,h]=cells[name]
  if(name==='creases')return [(x+v*w)/size,1-(y+(1-u)*h)/size]
  return [(x+u*w)/size,1-(y+(1-v)*h)/size]
}

// Reflections, print and repair marks keep turning with their surfaces.
export function prints(){
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=size
  const g=canvas.getContext('2d',{willReadFrequently:true})
  const path=(color,d,width)=>{
    const p=new Path2D(d)
    if(width){g.lineWidth=width;g.strokeStyle=color;g.stroke(p)}
    else{g.fillStyle=color;g.fill(p)}
  }
  function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
  function disk(color,r,x=0,y=0){
    g.fillStyle=color
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill()
  }
  function panel(name){
    g.restore();g.save()
    const [x,y,w,h]=cells[name]
    g.translate(x,y)
    g.beginPath();g.rect(-1,-1,w+2,h+2);g.clip()
    if(name!=='wheel')rect('#fff',-1,-1,w+2,h+2)
  }
  panel('blank')
  panel('creases')
  g.translate(0,74);g.rotate(-Math.PI*.5)
  // Flattened folds and a broken double seam at the side of each panel.
  path('#a4a0ab','M-1 13L11 19L18 18L0 21Z M12 9L23 12L20 10Z M27 15L37 18L32 15Z M44 12L62 8L57 11Z M58 17L70 19L60 15Z')
  path('#dcd6db','M-1 8L20 4L14 8Z M25 1L60 6L47 7Z M53 1L68 4L53 3Z M38 15L48 19L53 20L41 15Z')
  path('#e5dad3','M1 20L38 19L71 21 M20 3L20 8L21 12L21 14 M52 6L52 19',.74)
  path('#9699a8','M0 21L11 21L13 20 M21 11L21 18 M51 2L51 11 M59 19L73 21',.53)
  panel('wheel')
  g.translate(102,102)
  for(let j=0;j<14;j++){
    path(j%3?'#787588':'#403a4a','M-5 6L0 93 M5 6L21 90',1.25)
    if(!(j%4))path('#e6c4ab','M0 71L0 92 M18 74L21 90',1.44)
    if(!j) {
      path('#492635','M-4 67L20 64L23 71L-4 75Z')
      path('#ffbd49','M-3 68L19 65L21 70L-2 73Z')
      path('#ffe9af','M1 69L17 67L14 69Z')
    }
    g.rotate(2*Math.PI/14)
  }
  disk('#332d3b',9);disk('#959397',5);disk('#ffe7c1',2)
  function ring(color,r,width){
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  ring('#2c2938',95,11);ring('#a8a9b3',91,3);ring('#dccfb1',97,1.4)
  path('#dec495','M-30 90L-21 92L-22 94L-31 92Z M57 -76L65 -69L64 -68L55 -74Z')
  panel('wicker')
  rect('#daa46c',0,0,104,74)
  for(let x=0;x<108;x+=13){
    path('#643f42','M'+x+' 0l4 74',4)
    path('#eabb76','M'+x+' 0l5 74',1.8)
  }
  for(let y=3;y<=75;y+=7){
    for(let x=-10+(y%2)*13;x<106;x+=26){
      path('#946044','M'+x+' '+y+'l7 2 19 -2',4)
      path('#edc489','M'+x+' '+(y-1)+'l8 1 11 -2',3)
    }
  }
  rect('#5e3c40',0,4,104,2);rect('#864d40',0,66,104,4)
  panel('canvas')
  path('#594450','M-2 2L37 0L59 6L105 2V15L51 23L-2 16Z')
  path('#e1d4d1','M-1 1H105V10L69 14L-2 9Z')
  path('#fae2bf','M0 11L44 15L64 16L87 14',1.1)
  path('#59434a','M10 2H18L19 74H9Z M88 0H96L94 76H87Z')
  path('#231c33','M16 29L39 36L20 34Z M-1 70L33 61L14 68Z M84 40L105 22V28Z')
  for(const x of [8,86]){
    rect('#e2c5a1',x,13,11,10);rect('#392d45',x+2,15,7,6)
    rect('#b59d83',x+4,14,2,4)
  }
  panel('label')
  rect('#f4e2c4',0,0,78,44);rect('#d0b6a5',2,2,73,6)
  for(const [x,y,w] of [[4,4,22],[53,4,18],[5,14,26],[5,18,15],[5,27,35],[5,32,18]])rect('#482f39',x,y,w,1.6)
  for(let x=45;x<73;x+=3)rect('#292438',x,11,(x%4+1)*.54,24)
  path('#d77253','M13 2L23 5L8 42L2 37Z')
  panel('bowl')
  rect('#712237',-1,-1,106,106)
  path('#b83937','M6 0H98L100 89L10 102Z')
  path('#ffdc97','M11 56Q50 68 93 50Q83 85 54 84Q25 86 11 56 M37 85L70 82L67 88L40 92Z')
  path('#ffecb7','M79 32Q51 38 38 44Q31 48 53 50Q91 51 95 43C98 38 82 38 65 41C111 37 94 57 43 55Q-25 52 79 32')
  path('#fff0ba','M42 42C60 27 14 32 48 9C26 29 66 23 42 42 M60 38C79 20 40 24 65 4C49 23 88 16 60 38')
  path('#8e2936','M24 65Q37 80 49 81Q34 82 24 65')
  panel('lid')
  path('#c5bac5','M0 24L51 33L109 34L176 23V48H0Z')
  path('#fff','M-1 32L76 41L115 39L177 30V37L110 43L81 44L-1 36Z')
  for(const x of [0,30,50,72,104,126,146,176]){
    const hand=x>90?-1:1
    path('#2c2537','M'+x+' 6l'+(-4*hand)+' 21l'+(10*hand)+' -5Z')
    path('#705561','M'+x+' 10l'+(-2*hand)+' 12l'+(3*hand)+' -4Z')
  }
  rect('#473748',0,45,176,3)
  panel('wool')
  for(let x=0;x<176;x+=22){
    rect('#ddd3d5',x,0,3,48)
    rect('#b9b1bf',x+5,0,1,48)
  }
  path('#685162','M-2 45L41 38L17 46Z M0 9L75 13L44 17Z M90 3L121 8L159 3Z M48 36L70 30L58 34Z M132 21L177 9L172 15Z')
  path('#ae9fb4','M0 24L54 29L91 21L50 32Z M97 42L150 27L105 43Z')
  g.restore()
  const map=new CanvasTexture(canvas)
  map.name='Wicker, spokes and stitchwork'
  return map
}
