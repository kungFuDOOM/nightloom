import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { gutters } from '../../street/gutters.js'

const width=640, height=288
const tiles={
  front:[4,4,200,88], rear:[212,4,136,88], window:[356,4,118,88], coach:[482,4,150,88],
  bay0:[4,100,86,95], bay1:[98,100,86,95], bay2:[192,100,86,95],
  poster:[286,100,192,49,6], theatre:[286,157,192,49],
  seal:[486,100,56,54], cab:[550,100,82,54,8],
  plate:[486,162,69,31], type:[563,162,69,31],
  check:[4,203,270,80,8], blind:[282,214,190,31], scuff:[282,253,190,30],
  grille:[480,207,83,73], lamp:[571,205,61,38], diagram:[571,249,38,34]
}

export const decal = (name,mirror=false,code)=>{
  const [x,y,w,h,kind=2]=tiles[name]
  return (u,v)=>[(code??kind)+(x+1.4+(w-2.8)*(mirror?1-u:u))/width,
    1-(y+1.4+(h-2.8)*(1-v))/height]
}
export const hire=()=>[8.965,.068]
export const door=()=>[10.965,.068]
export const digit=n=>(u,v)=>[12+n+(564.45+7.1*u)/width,1-(163.45+13.1*(1-v))/height]

// Fold the two leaves of the coach's entrance as the brake is held.
// Motion.y carries a pulse at ±1 or a value in [0,1/8] for the doors.
// For a cab outside its shift the roof board and door transfer come off.
export const letteringBend=`
  vUv=vec2(.965,.068);
  float fleet=fract((movement.z+.61)*.381966);
  bool taxi=coat.r>.92 && coat.b<.42;
  if(uv.x< -3.5 && coat.w<.5) wp=instanceMatrix[3].xyz;
  if(uv.y< -3.5){
    if(coat.w<.5 || (uv.y< -8.5 && fleet<.4)) wp=instanceMatrix[3].xyz;
    if(color.r>.28) pigment*=vec3(.91+.33*fleet,1.08-.32*fleet,1.);
  }
  if(uv.x>1.5) {
    vUv=vec2(fract(uv.x),uv.y);
    if (uv.x>18.) {
      vUv=vec2(.965,.068);
    } else if (uv.x>11.5) {
      float digit=floor(uv.x)-12.;
      float number=movement.z*37.+21407.;
      float glyph=digit==0. ? 10.+mod(floor(number/10000.),6.) :
        digit==5. ? 10.+mod(floor(number/60000.),6.) :
        mod(floor(number/(digit==1.?1000.:digit==2.?100.:digit==3.?10.:1.)),10.);
      vUv+=vec2(mod(glyph,8.)*8./640.,-floor(glyph/8.)*14./288.);
    } else if (uv.x>9.5) {
      float fold=movement.y>.0 && movement.y<.2 ? movement.y*8. : 0.;
      float dz=position.z-4.11;
      float slide=sin(fold*1.42);
      float leaf=min(abs(dz),.52-abs(dz));
      wp+=mat3(instanceMatrix)*vec3(slide*leaf,0.,(.52*sign(dz)-dz)*(1.-cos(fold*1.42)));
    } else if(uv.x>7.5) {
      if(!taxi) wp=instanceMatrix[3].xyz;
      if(surface.x==15. && coat.g>=.72) pigment*=.76;
    } else if(uv.x>5.5) vUv.y-=step(.48,fleet)*57./288.;
  }
  // Spokes rotate first in the shared motor shader. Swing the whole
  // front wheel about the kingpin, with the inside wheel turning farther.
  if((uv.x>18. || (uv.x<0. && uv.x>-1.)) && uv.y>0. && abs(movement.y)>.2) {
    float curve=(movement.y-(abs(movement.y)>.5 ? sign(movement.y):.285))/.625;
    float pivot=sign(position.x)*(uv.y>2. ? 1.075 : .831);
    float angle=atan(2.*uv.y*curve,1.-pivot*curve);
    mat2 steer=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
    vec2 p=vec2(position.x-pivot,dot(instanceMatrix[2].xyz,wp-instanceMatrix[3].xyz)-uv.y);
    vec2 shift=steer*p-p;
    wp+=instanceMatrix[0].xyz*shift.x+instanceMatrix[2].xyz*shift.y;
    norm.xz=steer*norm.xz;
  }
  if(surface.x==3. || surface.x==8. || surface.x==5.){
    if(surface.x==3. && abs(surface.z-.997)<.0005 && !taxi)
      pigment=fleet<.36 ? coat.rgb : fleet<.59 ? vec3(.17,.195,.27) : pigment;
    vec3 ray=reflect(normalize(wp-cameraPosition),norm);
    float strip=max(0.,1.-abs(ray.y-.31)*3.28);
    float edge=strip*strip;
    vec3 sky=mix(vec3(.098,.156,.182),vec3(.428,.206,.129),max(0.,dot(ray,sun))*.89);
    pigment+=sky*edge*(surface.x==8. ? 1.31 : surface.x==5. ? 1.88 : .67);
    if(surface.x==3.) {
      pigment*=1.-(.16+.25*fleet)*max(0.,.85-position.y);
      if(all(greaterThan(color,vec3(.999))) && position.y<1.34 && abs(normal.x)>.88 && uv.x<=1.) {
        vUv=vec2((377.+17.5*position.z)/640.,(6.7+25.1*clamp((position.y-.12)*1.35,0.,1.))/288.);
      }
    }
  }
  if(surface.x==15. && abs(position.z)>2. && position.y<1.92) {
    float blink=step(.45,movement.y*position.x);
    if(coat.w<.5) pigment=color.g<.24 ? vec3(.19,.03,.049) :
      color.g<.67 ? vec3(.165,.085,.037) : vec3(.169,.172,.211);
    else if(color.g<.24) pigment*=.54+.86*movement.x;
    else if(color.g<.67) pigment*=.57+1.71*blink;
    if(blink>0.) pigment=mix(pigment,vec3(1.43,.47,.076),.35);
  }
`

function polygon(c,color,...xy) {
  c.fillStyle=color
  c.beginPath()
  for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
  c.fill()
}
function ellipse(c,fill,x,y,w,h=w) {
  c.fillStyle=fill
  c.beginPath(); c.ellipse(x,y,w,h,0,0,Math.PI*2); c.fill()
}
function rect(c,fill,x,y,w,h) {
  c.fillStyle=fill
  c.fillRect(x,y,w,h)
}
function words(c,text,x,y,w,h,color,style='900',family='sans-serif') {
  c.save()
  c.translate(x,y+h)
  c.font=style+' 48px '+family
  c.fillStyle=color
  c.textBaseline='alphabetic'
  c.scale(w/c.measureText(text).width,h/35)
  c.fillText(text,0,0)
  c.restore()
}
function wash(c,w,h,...rgb) {
  const g=c.createLinearGradient(0,0,0,h)
  rgb.forEach((s,j)=>g.addColorStop(j/(rgb.length-1),s))
  rect(c,g,0,0,w,h)
}

// Autumn sky, dark shopfronts and a second, broken line of masonry in
// reflection. The top-light panes catch the last of the sunset.
function glazing(c,r,key,w,h) {
  const bay=key.startsWith('bay'), warm=key==='bay1'||key==='rear'
  const wind=key==='front'||key==='coach'
  if(warm)wash(c,w,h,'#34314e','#916479','#604d6f','#202235')
  else wash(c,w,h,'#263955','#5a8195','#374862','#212138')
  c.save()
  const lean=wind?.32:warm?-.38:.12
  c.transform(1,0,lean,1,-.41*h*lean,0)
  for(let x=-48;x<w+48;){
    const width=6+27*r(), top=h*(.12+.54*r())
    rect(c,r()<.4?'#253256ac':'#28284cb8',x,top,width+1,h)
    rect(c,r()<.4?'#f0ab997b':'#adb7c551',x,top,width,1.6)
    if(width>16) {
      rect(c,'#2a2f4d8a',x+width-3,top+1,3,h)
      for(let y=top+5;y<h-6;y+=6) {
        if(r()<.18)continue
        rect(c,r()<.16?'#f4b58091':'#7fa3af74',x+2,y,width*.38,1+r())
        rect(c,'#4d627c99',x+3+width*.38,y,width*.29,1.2)
      }
    }
    x+=width
  }
  c.restore()
  rect(c,'#181b32bc',0,h*.81,w,h*.25)
  if(!bay) {
    for(const u of [.21,.766]) {
      c.fillStyle='#171e35be'
      c.beginPath()
      c.roundRect(u*w-.095*w,.558*h,w*.19,.45*h,6)
      c.fill()
    }
  } else {
    const night=key==='bay2', x=night?65:key==='bay1'?33:18
    rect(c,'#ffe3a489',6,8,w-18,3)
    rect(c,'#211c35c9',x,20,2.1,69)
    if(!night) {
      const shirt=warm?'#51293fc5':'#243354d3', shadow='#1d2238e7'
      const a=warm?56:33
      ellipse(c,shadow,a,61,7.7,10.2)
      ellipse(c,shadow,a+4,56,5.1)
      if(warm)ellipse(c,shadow,a+9,53,3.4)
      polygon(c,shirt,a-4,68,a+3,68,a+12,74,a+14,97,a-16,97,a-13,75)
      polygon(c,'#ff94656a',a-6,69,a+5,68,a+8,75,a-4,73)
      polygon(c,'#f3af8169',a-8,58,a-5,56,a-7,67,a-8,64)
    }
  }
  const p=(warm?.68:wind?.13:.33)*w
  polygon(c,'#c0cee02c',0,0,w*.36,0,w*.1,h*.34,0,h*.29)
  polygon(c,warm?'#faa7a943':'#84ced14c',p,2,p+.22*w,0,p-.02*w,h*.58,p-.2*w,h*.64)
  polygon(c,'#efd7e46b',p+.24*w,0,p+.27*w,0,p+.08*w,h*.44)
  polygon(c,'#13192f6b',0,0,w,0,w*.93,h*.24,.32*w,h*.15,0,h*.43)
  for(let j=0;j<19;j++){
    const x=r()*w,y=r()*h
    polygon(c,j%3?'#151c3c4a':'#fbd8ca4f',x,y,x+w*.117,y-1.2,x+w*.063,y+.9)
  }
  if(wind){
    c.lineWidth=1.45
    for(const x of [.275,.746]) {
      c.strokeStyle='#b9d0d34d';c.beginPath()
      c.ellipse(w*x,h*.98,.231*w,h*.71,-.05,Math.PI+.29,Math.PI*1.94)
      c.stroke()
    }
  }
  c.strokeStyle='#131b33'
  c.lineWidth=6
  c.beginPath()
  c.roundRect(1,1,w-2,h-2,bay?9:15)
  c.stroke()
  c.lineWidth=1
  c.strokeStyle='#9e9bb5'
  c.stroke()
}

function posters(c,key,w,h) {
  if(key==='poster') {
    wash(c,w,h,'#d3edcc','#55afae','#215870')
    ellipse(c,'#fff4b4',30,17,14)
    polygon(c,'#103750',-6,28,22,25,32,31,60,20,74,42,-6,47)
    polygon(c,'#ff674a',19,38,32,22,43,38)
    polygon(c,'#ffdd98',31,23,30,8,21,24)
    polygon(c,'#ffface',33,12,33,26,48,26)
    for(let i=0;i<6;i++) {
      const x=5+(i*37)%65,y=36+(i*7)%11
      polygon(c,'#3c9d9e',x,y,x+25,y-2,x+19,y+2)
    }
    words(c,'SALT AIR',63,6,120,22,'#13284a','italic 900','serif')
    words(c,'PERFORMING AT PIER 7',70,34,107,8,'#fff2bd')
  } else {
    wash(c,w,h,'#382744','#672745','#ce6043')
    for(let j=0;j<5;j++)polygon(c,'#f58b4559',12,41,36+j*9,-4,29+j*9,-5)
    ellipse(c,'#ffdd99',32,23,19)
    polygon(c,'#191936',11,15,18,13,38,22,51,17,60,35,39,29,17,19)
    ellipse(c,'#ed6741',51,24,4,10)
    for(const x of [25,29,33])rect(c,'#151935',x,13,2,21)
    words(c,'BRASS',68,6,115,23,'#ffe3ab','900','serif')
    words(c,'MIDNIGHT REVUE',69,34,112,8,'#ffdf9e','italic 900')
  }
}

function graphics(c,r,key,w,h) {
  const ink='#192036', shell='#ffe4ad'
  if(key==='poster'||key==='theatre')posters(c,key,w,h)
  else if(key==='seal') {
    wash(c,w,h,'#193b52','#243248')
    ellipse(c,'#ffc775',28,27,24)
    ellipse(c,'#246073',28,27,21)
    for(let i=0;i<3;i++)polygon(c,shell,10+i*2,16+i*7,45-i*2,11+i*7,31-i*3,20+i*7,16+i*2,21+i*7)
  } else if(key==='cab') {
    wash(c,w,h,'#f99845','#ffecc3','#fac56b')
    words(c,'TAXI',8,12,w-16,h-24,ink)
  } else if(key==='plate'){
    wash(c,w,h,'#ffc26c','#ffd89e','#ecac50')
    rect(c,ink,0,0,w,9)
    words(c,'NEW YORK',16,2,37,5,shell)
    ellipse(c,ink,34.5,19,1.5)
  } else if(key==='type') {
    rect(c,'#ffcb82',0,0,w,h)
    for(let i=0;i<16;i++)words(c,'0123456789EKMRVY'[i],2.1+8*(i%8),3+14*Math.floor(i/8),5.8,10,ink)
  } else if(key==='check') {
    // A checker stripe with a toll medallion in the middle.
    wash(c,w,h,'#eb9b30','#ffcd57','#cb7026')
    for(let j=0;j<2;j++)for(let i=0;i<17;i++)if((i+j)%2)rect(c,ink,i*16,6+j*14,16,14)
    rect(c,ink,0,38,w,3)
    words(c,'METERED',8,51,80,18,ink)
    words(c,'CITY CAB',182,51,81,18,ink)
    ellipse(c,ink,w*.5,40,38)
    ellipse(c,shell,w*.5,40,32)
    ellipse(c,ink,w*.5,40,29)
    polygon(c,shell,113,40,129,36,135,15,140,36,157,40,140,45,135,64,129,45)
    ellipse(c,ink,135,40,4)
  } else if(key==='blind') {
    rect(c,'#130f23',0,0,w,h)
    words(c,'M8',5,4,34,23,'#ffb747')
    words(c,'QUAY LOOP',48,6,w-53,19,'#ffca72')
    for(let y=2;y<h;y+=3)rect(c,'#2e182987',0,y,w,.91)
    for(let x=2;x<w;x+=3)rect(c,'#2316295d',x,0,.7,h)
  } else if(key==='scuff') {
    wash(c,w,h,'#fffbf6','#faf0e7','#e3ccca','#976b71')
    for(let j=0;j<117;j++) {
      const x=w*r(),y=h*(1-r()**3),l=.6+r()**2*17
      polygon(c,j%3?'#62465357':'#fffbb278',x,y,x+l,y-1,x+l*.48,y+1)
    }
  } else if(key==='grille'){
    wash(c,w,h,'#0d1525','#26263a')
    for(let y=3;y<h;y+=7) {
      rect(c,'#4f5062',0,y,w,3.9)
      rect(c,'#bfaba7',1,y,w,1.2)
      rect(c,'#212331',w*.485,y,3,5)
    }
  } else if(key==='lamp') {
    wash(c,w,h,'#6a7687','#fff4c2','#ffe8ad','#727584')
    for(const x of [13,30,47])ellipse(c,'#fffbe4',x,19,8,13)
    for(let x=3;x<w;x+=4)rect(c,'#76667b61',x,0,1,h)
    polygon(c,'#ffffe7',0,19,w,13,w,17,0,22)
  } else if(key==='diagram'){
    rect(c,'#ffe3be',0,0,w,h)
    rect(c,'#242045',0,0,w,10)
    words(c,'M8',2,2,11,6,'#ffbf73')
    for(let i=0;i<4;i++)rect(c,'#fad09a',16,2+i*2,8+i*3,1)
    rect(c,'#a24149',5,14,28,13)
    rect(c,'#ffe1b5',7,16,24,9)
    for(let i=0;i<5;i++)for(const y of [15,26]) {
      ellipse(c,'#853544',6+6.5*i,y,2.25)
      ellipse(c,'#ffddaa',6+6.5*i,y,1.23)
    }
    rect(c,'#296080',17,11,3,20)
  }
}

export function livery() {
  if(typeof document==='undefined')return null
  const canvas=document.createElement('canvas')
  canvas.width=width;canvas.height=height
  const c=canvas.getContext('2d',{willReadFrequently:true}), r=rng(23108)
  rect(c,'white',0,0,width,height)
  for(const [key,[x,y,w,h]] of Object.entries(tiles)){
    c.save()
    c.translate(x,y)
    c.beginPath();c.rect(0,0,w,h);c.clip()
    if(y===4 || key.startsWith('bay'))glazing(c,r,key,w,h)
    else graphics(c,r,key,w,h)
    c.restore()
  }
  gutters(c,Object.values(tiles),3)
  const texture=new CanvasTexture(canvas)
  texture.anisotropy=4
  return texture
}
