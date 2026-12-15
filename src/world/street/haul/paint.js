import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { gutters } from '../gutters.js'
import { line, signs, type, wash } from './lettering.js'

// Stable livery per vehicle. Cool/warm chooses between the two rows of
// hand-painted signs and the green channel chooses the column in each.
export const haulColors = [
  0x30496d, 0x425574, 0x60748a,
  0x318b9c, 0x628e98, 0x86bfc1,
  0xad3941, 0x803446, 0xc64a40,
  0xedb45d, 0xeed8b5, 0xe4a26e
]
const width=576, height=456
const tiles={
  wrap:[6,6,276,116],
  shutter:[6,261,158,158], roof:[174,261,90,190],
  screen:[274,261,184,88], door:[467,261,104,88],
  wheel:[274,360,89,90], wear:[373,360,94,57],
  number:[373,425,18,24],
  plate:[478,359,78,29], lamp:[478,413,59,35],
  tape:[6,431,158,19], pair:[478,396,79,9]
}
export function tile(name) {
  // A round crop of just the illustration on the big sign.
  if(name==='seal') return (u,v)=>[8.5+(u-.5)*90/width,.5+(v-.5)*90/height]
  const [x,y,w,h]=tiles[name]
  const code=name==='wrap'?4:name==='number'?6:2
  return (u,v)=>[code+(x+1+(w-2)*u)/width,1-(y+1+(h-2)*(1-v))/height]
}

// Keep regular untextured surfaces on the white swatch. Signs on the cab,
// side and shutter all pull from the same 2 by 2 block of the atlas.
export const haulBend = `
  vUv=vec2(.972,.055);
  if (uv.x>3.5) {
    vec2 signIndex=vec2(step(.5,coat.g),step(coat.b,coat.r));
    if (uv.x>7.5) {
      vec2 motif=mix(vec2(215.,58.),vec2(220.,61.),signIndex.y);
      float x=mix(motif.x,motif.y+288.,signIndex.x);
      vUv=uv-vec2(8.5,.5)+vec2((6.+x)/576.,1.-(64.+128.*signIndex.y)/456.);
    } else if (uv.x>5.5) vUv=uv-vec2(6.-dot(signIndex,vec2(25.,50.))/576.,0.);
    else vUv=uv-vec2(4.,0.)+vec2(.5,-128./456.)*signIndex;
  } else if (uv.x>1.5) vUv=uv-vec2(2.,0.);
  else if (uv.x<0.) {
    // The common wheel transform already rotates these vertices. Recover
    // a radial UV in the still wheel so the embossed rim rotates with it.
    vec2 rim=vec2(sign(position.x)*(uv.y-position.z),position.y+uv.x);
    vUv=(vec2(318.5,51.)+rim*(43./.409))/vec2(576.,456.);
    float spin=travel/.409;
    norm=mat3(instanceMatrix)*vec3(normal.x,mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*normal.yz);
  } else if (uv.y< -3.5 && coat.w<.5) wp=instanceMatrix[3].xyz;
  else if (uv.y>1.5) {
    // The last LOD has one dark quad for the tyres and underbody. Project
    // the axle span and track width onto it, including in head-on views.
    vec3 across=cross(vec3(0.,1.,0.),cameraPosition-instanceMatrix[3].xyz);
    vec2 diagonal=vec2(dot(across,instanceMatrix[0].xyz),dot(across,instanceMatrix[2].xyz));
    vec2 span=clamp(diagonal*.08,-1.,1.)*(2.*uv.x-1.)*vec2(.957,abs(position.z));
    wp=(instanceMatrix*vec4(span.x,position.y,span.y,1.)).xyz;
  }
  if (surface.x==8.) {
    float strip=reflect(normalize(wp-cameraPosition),norm).y;
    float glare=max(0.,1.-abs(strip-.34)*3.9);
    pigment+=glare*glare*vec3(.07,.115,.14);
  }
  if (surface.x==15. && position.y<1.5 && abs(position.z)>1.42) {
    float turn=step(.44,movement.y*position.x);
    if (color.g<.26) pigment*=.58+.79*movement.x;
    else if (color.g<.72) pigment*=.64+1.33*turn;
    if (turn>0.) pigment=mix(pigment,vec3(1.52,.61,.083),.51);
  }
`

function scratches(c,w,h,r,count) {
  for(let i=0;i<count;i++) {
    const x=r()*w,y=h*(1-r()**2),l=r()**3*w*.14+1
    c.fillStyle=i%3?'#251d392f':'#fff3c14d'
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(x+l,y-r()*2)
    c.lineTo(x+.55*l,y+.6+r()*.8)
    c.fill()
  }
}

function rolled(c,w,h,r) {
  // The skin follows the rivet tracks very slightly, even across a logo.
  for(let i=0;i<6;i++) {
    const u=(i+.03)*w/5.06
    c.fillStyle=i%2?'#241c3414':'#f4ba8e14'
    c.fillRect(u,0,w/5,h)
    c.fillStyle='#30223750'
    c.fillRect(u,0,.68,h)
    c.fillStyle='#fff3d13c'
    c.fillRect(u+1,0,.6,h)
    for(let y=5;y<h;y+=7) {
      c.fillStyle='#211d3575'
      c.fillRect(u+.3,y,1.42,1.73)
      c.fillStyle='#ffffff9a'
      c.fillRect(u+.1,y-.2,1.16,.75)
    }
  }
  for(let i=0;i<46;i++) {
    const x=r()*w, y=i%3?0:h
    c.fillStyle=i%4?'#48253c16':'#241f340e'
    c.fillRect(x,y,.8+r()**4*4,(i%3?1:-1)*r()**2*41)
  }
  c.fillStyle=wash(c,h,'#331d3990','#efb0890e','#fff2d700','#26193714','#230d225c')
  c.fillRect(0,0,w,h)
  scratches(c,w,h,r,175)
}

function shutter(c,w,h,r) {
  c.fillStyle=wash(c,h,'#867a7a','#dfd1bb','#dfd2c1','#bbafac','#8e787b')
  c.fillRect(0,0,w,h)
  for(let y=4;y<h-3;y+=15) {
    c.fillStyle='#3a2b3b71'
    c.fillRect(0,y,w,1.5)
    c.fillStyle='#fff7d0a9'
    c.fillRect(0,y+1.5,w,1.1)
    for(const x of [4,w-10]) {
      c.fillStyle='#342d43b6'
      c.fillRect(x,y-3,7,8)
      c.fillStyle='#a8a2a2'
      c.fillRect(x,y-3,6,6)
      c.fillStyle='#534950'
      c.fillRect(x-1,y,7,1.5)
    }
  }
  for(const x of [0,w-12]) {
    c.fillStyle='#341f3641'
    c.fillRect(x,0,12,h)
  }
  for(let i=0;i<69;i++) {
    c.fillStyle='#4c232927'
    c.fillRect(w*r(),h*r()*r(),r()*5,r()**2*47)
  }
  c.fillStyle='#79545c90'
  c.fillRect(96,120,33,17)
  type(c,'KEEP BACK','#fff4bb',99,123,28,5)
  for(let x=99;x<125;x+=4) {
    c.fillStyle='#e59657'
    c.fillRect(x,131,2,2)
  }
  type(c,'N Y C','#482b3d',18,10,22,5)
  // Repainted square, old adhesive, dispatch pencil and four chalk strokes.
  line(c,'#af938f6d','M103 17H139V38H103Z M16 92L34 90L36 102L18 104Z')
  line(c,'#ccbfaf','M102 16L138 15L139 36L103 36Z M17 92L32 91L35 101L19 100Z')
  line(c,'#4939478c','M109 25L115 18L111 31L121 21L118 30L124 27M128 21L134 20L126 30L133 29',1.15)
  line(c,'#fceac380','M18 134L19 126 M22 134L23 126 M26 134L27 126 M30 134L31 126 M18 134L32 126',1.2)
  scratches(c,w,h,r,249)
}

function roof(c,w,h,r) {
  c.fillStyle=wash(c,h,'#a49ba2','#d0c7c0','#c2c0bf','#b9b1af','#857580')
  c.fillRect(0,0,w,h)
  for(let x=3;x<w;x+=12) {
    c.fillStyle='#47465d5b'
    c.fillRect(x,1,2,h-3)
    c.fillStyle='#ffe7c882'
    c.fillRect(x+.5,2,.85,h-7)
    for(let i=0;i<8;i++) {
      c.fillStyle=i%2?'#78434d41':'#fbe9cc3d'
      c.fillRect(x-2+r()*4,r()*h,1+r(),r()**3*29)
    }
  }
  for(const y of [4,85,171]) {
    c.fillStyle='#4739497a'
    c.fillRect(0,y,w,1.6)
    c.fillStyle='#ffe7c882'
    c.fillRect(0,y,w,.77)
    for(let x=4;x<w;x+=4) c.fillRect(x,y+1,.8,.7)
  }
  // One patch of silver tape alongside the last seam.
  line(c,'#8f7d80','M63 74l10-2 2 17 -10 1z')
  line(c,'#b3a3a2','M63 73l9-2 2 17 -10 1z')
  line(c,'#706574','M64 76h9v2h-9z M65 87l9-2v2h-9z')
  scratches(c,w,h,r,160)
}

// The bottom of the windshield still holds one paper cup, the last toll
// ticket and an inspection sticker. Street reflections pass behind them.
function sky(c,w,h,r,front) {
  c.fillStyle=wash(c,h,'#25334f','#6590a1','#af8c90','#454867','#1c213a')
  c.fillRect(0,0,w,h)
  c.save()
  c.transform(1,0,front?-.34:.39,1,front?16:-24,0)
  for(let x=-30;x<w+42;) {
    const y=14+37*r(),d=13+r()*30
    c.fillStyle=r()<.5?'#14223cb6':'#243851ca'
    c.fillRect(x,y,d,h)
    c.fillStyle='#392f46b7'
    c.fillRect(x+3,y-5,d*.31,5)
    c.fillRect(x+2,y-7,2,7)
    c.fillRect(x-1,y,d+2,1)
    for(let k=y+4;k<h-20;k+=6) {
      c.fillStyle=r()<.8?'#57709163':'#ffe3b576'
      c.fillRect(x+3,k,d*.45,2)
    }
    x+=d-.4
  }
  c.restore()
  line(c,'#15233b96','M0 0H185V18L100 13L0 29Z M0 83L6 69L176 73L185 66V90H0Z')
  if(front) {
    line(c,'#1c2338a7','M9 67L14 36H34L37 58L127 66L137 36H153L159 66L178 70V80H9Z')
    line(c,'#bacaea6b','M24 7L54 5L25 52L20 52L26 38L12 48L4 47Z M63 5L66 5L43 39Z M117 9L144 9L133 21L116 18L93 48Z')
    line(c,'#deb9ae','M37 66L69 67L66 70H31Z M18 59L28 58L27 69L20 69Z')
    line(c,'#2a3356','M16 57H29V60H16Z M19 62H28V65H19Z M38 68L59 67L54 69L29 70Z')
    line(c,'#9cc8c8','M158 57L175 58L174 70L157 69Z')
    type(c,'NY','#345773',159,59,10,6)
    line(c,'#eea949','M159 67H173V69H159Z')
  } else {
    line(c,'#8cd4f06d','M8 5L25 5L66 80L51 63L39 60Z M28 5H32L44 33Z')
    line(c,'#202437a3','M32 81L30 44L44 41L57 78Z')
  }
  line(c,'#1a2032','M0 1H14Q3 4 3 19H0Z M0 88L0 74Q5 86 16 88Z')
  c.beginPath()
  c.roundRect(1,1,w-2,h-2,10)
  c.strokeStyle='#10162a'
  c.lineWidth=9
  c.stroke()
  c.strokeStyle='#70829a'
  c.lineWidth=1
  c.stroke()
}

function wheel(c) {
  c.clearRect(0,0,89,90)
  c.translate(44.5,45)
  for(const [s,k] of [[46,'#1f1d2c'],[35,'#2b2938'],[33,'#1c1b2c'],[27,'#746878'],
    [25,'#cfc5b9'],[22,'#59535e'],[15,'#837d85'],[12,'#534e60'],[9,'#aaa3a5']]) {
    c.beginPath()
    c.arc(0,0,s,0,7)
    c.fillStyle=k
    c.fill()
  }
  for(let i=0;i<10;i++) {
    c.rotate(.2*Math.PI)
    line(c,'#1b1d33','M-5 19Q-4 14 0 15T5 20L2 21H-4Z M-1 10H2V13H-1Z')
    line(c,'#d9bea8','M-4 21L5 20L4 21L1 22Z M0 10L2 11V13L-1 12Z')
    line(c,'#555261','M-11 35L-4 36V37L-12 36Z M-1 36L3 37H-1Z')
    line(c,'#181823','M3 44L11 40L6 44Z')
  }
}

function details(c,w,h,r,name,i) {
  if(name==='tape') {
    c.fillStyle=wash(c,h,'#635769','#cac5be','#9b989f','#51495d')
    c.fillRect(0,0,w,h)
    for(let i=0;i<5;i++) {
      c.fillStyle=i%2?'#eae2d4':'#b92c40'
      c.fillRect(i*31.6,6,31,7)
    }
    scratches(c,w,h,r,74)
  } else if(name==='lamp') {
    c.fillStyle=wash(c,h,'#685463','#faf6ce','#fffef5','#bd9268')
    c.fillRect(0,0,w,h)
    for(let x=4;x<w;x+=4) {
      c.fillStyle='#cc815240'
      c.fillRect(x,0,2,h)
    }
    line(c,'#fff','M8 26L18 8H26L11 26ZM33 26L51 4L42 25Z')
  } else if(name==='plate') {
    c.scale(1,h/39)
    c.fillStyle=wash(c,h,'#e87a38','#ffe2a4','#ffb451')
    c.fillRect(0,0,w,h)
    c.fillStyle='#303354'
    c.fillRect(1,2,w-2,7)
    type(c,'NEW YORK','#ffe5ab',22,3,34,5)
    type(c,'K','#262b4b',5,12,10,16)
    type(c,'·MJ5','#262b4b',36,12,36,16)
    type(c,'COMMERCIAL','#262b4b',13,31,52,5)
  } else if(name==='number') {
    c.clearRect(0,0,w,h)
    type(c,['32','54','18','07'][i],'#534658',1,2,w-2,h-4)
  } else if(name==='pair') {
    c.fillStyle='#131326'
    c.fillRect(0,0,w,h)
    c.fillStyle='#ffd7ae'
    c.fillRect(0,0,12,h)
    c.fillRect(w-12,0,12,h)
  } else if(name==='wear') {
    c.fillStyle=wash(c,h,'#fff','#fff6ff','#f0e1df','#c7b9be','#85747c')
    c.fillRect(0,0,w,h)
    scratches(c,w,h,r,92)
  }
}

export function haulPaint() {
  if(typeof document==='undefined') return null
  const regions=[]
  const canvas=document.createElement('canvas')
  canvas.width=width
  canvas.height=height
  const c=canvas.getContext('2d',{willReadFrequently:true})
  const r=rng(25831)
  c.fillStyle='#fff'
  c.fillRect(0,0,width,height)
  for(const [name,[left,top,w,h]] of Object.entries(tiles)) {
    const badge=name==='number'
    const count=name==='wrap'||badge?4:1
    for(let i=0;i<count;i++) {
      const x=left+(badge?25*i:(i%2)*288),y=top+(!badge&&i>1?128:0)
      c.save()
      c.translate(x,y)
      c.beginPath()
      c.rect(0,0,w,h)
      c.clip()
      if(name==='wrap') {
        signs[i](c)
        rolled(c,w,h,r)
      } else if(name==='screen'||name==='door') sky(c,w,h,r,name==='screen')
      else if(name==='shutter') shutter(c,w,h,r)
      else if(name==='roof') roof(c,w,h,r)
      else if(name==='wheel') wheel(c)
      else details(c,w,h,r,name,i)
      c.restore()
      regions.push([x,y,w,h])
    }
  }
  gutters(c,regions,4)
  return new CanvasTexture(canvas)
}
