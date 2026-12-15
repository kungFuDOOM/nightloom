import { CanvasTexture } from 'three'
import { rng } from '../../batch.js'
import { waterfront } from '../../trees/profiles.js'

const pi = Math.PI, tau = 2 * pi
const plates = {
  tree:[0,0,192,192], spray:[192,0,128,128], flowers:[192,128,128,64], meadow:[320,0,192,192],
  show:[0,288,84,128], dial:[84,288,128,128], rail:[212,288,172,64], fern:[212,352,172,64],
  estuary:[384,288,128,128], gate:[0,416,128,96], flags:[128,416,160,96],
  hotel:[288,416,128,48], tickets:[288,464,128,48], water:[416,416,96,96]
}
const titles = [
  ['folio','TIDE ROOM','MARITIME READING LIBRARY','#244751','#f7d7a1'],
  ['orpheum','LUMINA','GRAND  THEATRE    •    1928','#722840','#ffcc83'],
  ['music','CANTABILE','COMMUNITY  MUSIC  SCHOOL','#613845','#ffe2b2'],
  ['pier','SHOAL','KITCHEN   *   OYSTERS','#29555c','#fff1b8'],
  ['clock','EAST CHIMES','R I V E R   C O U R T','#2d3854','#f3c36f'],
  ['herb','THE  GROVE','FIELD STATION   •   HERBARIUM','#254539','#ebcc75'],
  ['cafe','LOTUS','MORNING  TO  MIDNIGHT','#864446','#ffd6bb'],
  ['band','BLUEBIRD','CONCERTS  ON  THE  GREEN','#35455d','#f6bd72'],
  ['hotel','AURELIA','HOTEL    •    TEA ROOM','#234752','#ffcc7c'],
  ['tickets','TICKETS','EVENING   •   7 PM','#fff1c7','#892d35']
]
for (let i=0; i<8; i++) plates[titles[i][0]]=[(i%4)*128,192+48*(i>>2),128,48]
export const uv={}
for (const [tag,[x,y,w,h]] of Object.entries(plates)) {
  const a=(x+2)/512, b=(x+w-2)/512, c=1-(y+2)/512, d=1-(y+h-2)/512
  uv[tag]=[[a,d],[b,d],[b,c],[a,c]]
}

// Transparent pieces occupy the same plate as the opaque park lettering.
// Only the upper register of the print moves with the wind.
export function gardensMaterial(ctx) {
  const map = new CanvasTexture(sheet())
  map.name='River Court • autumn'
  return ctx.material({map,alphaTest:.4,name:'Elms, tiles and playbills',
    bend:`
      if(surface.x>7.5 && surface.x<8.5 && surface.y<-.1 && uv.x>.812 && uv.y<.188){
        float t=surface.z*47.+wp.x*.61+wp.z*.53;
        float rate=1.87+.93*(surface.z-.74);
        float age=fract(rate*time+t);
        wp.y+=4.905*age*(1.-age)/(rate*rate);
        wp.xz+=vec2(cos(t),sin(t))*(.57*age);
      } else if(surface.x>9.5 && surface.x<10.5 && surface.y>.26){
        // The four vertices share the fall phase and starting elevation.
        // A crease along the midrib tips the paper-thin leaf as it falls.
        float seed=surface.z*29.;
        float age=fract(time*(.118+.043*surface.z)+seed);
        float gust=(.33+.67*wind);
        float roll=6.283*age+seed;
        wp.y=mix(wp.y,-18.943,age)+.09*sin(roll*4.)*(uv.x-.803)*10.;
        wp.x+=gust*age*(2.96+.86*sin(roll*2.));
        wp.z+=gust*age*(.92+.61*cos(roll*3.));
      } else if(uv.y>.625 && uv.x<.625 && surface.x>9.5 && surface.x<10.5){
        float gust=(.34+.66*wind)*smoothstep(-19.,-6.,wp.y);
        float a=gust*(.19*sin(.8*time+.28*wp.x+.17*wp.z)+.094*sin(2.3*time+.81*wp.y));
        wp.xz+=vec2(a,.42*a);
        wp.y+=gust*.058*cos(.7*wp.x+time*1.57);
      }
    `,
    finish:`
      if(k==10 && vCard.y>.625 && vCard.x<.625){
        float sunward=.5+.5*sin(vPoint.x*.52+vPoint.z*.39);
        float veil=clamp((mark.r-.54)*1.23,0.,.38)*(.5+.5*sunward);
        lit+=veil*vTint*vec3(.65,.28,.08)*(1.-night)*paint;
        ${waterfront}
      } else if(k==8 && vCard.x>.812 && vCard.y<.188){
        vec2 current=p.xz*vec2(.7,5.3)+vec2(time*.33,time*.48);
        float arc=sin(current.y+.3*current.x)+cos(current.x+1.2*sin(current.y*.49));
        float wave=smoothstep(1.38,1.98,arc+.51*(b.g-.5));
        if(vSurface.y>.1){
          // 92 texels from the spout to the pool. Follow a thread of
          // silver as it speeds up along the falling half of the jet.
          float age=(512.*vCard.y-2.)/92.*vSurface.y/.22-time+vSurface.z;
          wave=smoothstep(.29,.94,sin(31.*age+1.67*cos(9.*age)+7.*vCard.x));
        }
        lit+=wave*(vec3(.24,.29,.42)+.29*bright)*paint*(1.-smoothstep(30.,115.,dist));
      }
    `})
}

function sheet() {
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=512
  const c=canvas.getContext('2d',{willReadFrequently:true}), r=rng(73188)
  function print(tag,fn) {
    const [x,y,w,h]=plates[tag]
    c.save()
    c.translate(x,y)
    c.beginPath()
    c.rect(0,0,w,h)
    c.clip()
    fn(w,h)
    c.restore()
  }
  function path(pts,ink,width=0) {
    c.beginPath()
    c.moveTo(pts[0],pts[1])
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
    if(width) { c.lineWidth=width; c.strokeStyle=ink; c.stroke() }
    else { c.fillStyle=ink; c.fill() }
  }
  function box(x,y,w,h,ink) {
    c.fillStyle=ink
    c.fillRect(x,y,w,h)
  }
  function ring(x,y,s,ink,width=0) {
    c.beginPath()
    c.arc(x,y,s,0,tau)
    if(width){c.lineWidth=width;c.strokeStyle=ink;c.stroke()}
    else{c.fillStyle=ink;c.fill()}
  }
  function words(str,ink,font,x,y,w) {
    c.font=font
    c.fillStyle=ink
    c.textAlign='center'
    c.fillText(str,x,y,w)
  }
  function wheel(n,x,y,fn) {
    c.save()
    c.translate(x,y)
    for (let i=0;i<n;i++) {fn(i); c.rotate(tau/n)}
    c.restore()
  }
  function leaf(x,y,a,w,ink) {
    const u=w*Math.cos(a),v=w*Math.sin(a)
    path([x-u,y-v,x+.33*v,y-.35*u,x+u,y+v,x-.51*v,y+.41*u],ink)
  }
  // Sprays of leaves pick up a second, dry edge of light. Keep the space
  // between the fan branches, especially the lower, wind-scoured ones.
  function crown(w,h) {
    const large=w>150, scale=w/192
    c.scale(scale,scale)
    const shade=['#7f7280','#a69184','#afa3a0','#cab4a5','#dfcab1','#f3d89f','#fff1c5','#ffffdf']
    for (let i=0;i<(large?84:56);i++) {
      const a=r()*tau, m=.3+Math.sqrt(r())*.68
      const x=96+72*Math.sin(a)*m, y=94+65*Math.cos(a)*m+9*Math.sin(a*5)
      const t=Math.floor(Math.max(0,Math.min(4,4*(1-y/184)+r()*2-1)))
      if (large || i%3===0) {
        c.globalAlpha=large?.73:.43
        path([x-15,y-5,x-3,y-14,x+7,y-8,x+17,y-12,x+9,y+6,x-11,y+12],shade[t])
      }
      c.globalAlpha=1
      for (let j=0;j<(large?18:13);j++){
        const px=x+r()*37-17, py=y+r()*32-18
        if (px<7||px>185||py<7||py>181) continue
        const l=2+r()*(large?4:5)
        leaf(px,py,-1.29+r()*1.87,l,shade[Math.min(7,t+Math.floor(r()*4))])
      }
    }
    c.globalAlpha=.33
    for (let i=0;i<90;i++) {
      const x=36+r()*116, y=54+r()*63
      path([x,y,x-4,y+6],'#634f57',1.25)
    }
  }
  print('tree',crown)
  print('spray',crown)
  function border(w,h,bloom) {
    for (let i=0;i<120;i++) {
      const x=r()*w,y=7+r()*(h-10), u=x+(r()-.5)*28
      const ink=['#79776c','#9a9a85','#dbddae','#d8cc83','#f4ebbb'][i%5]
      path([x,h,u,y,u+2,y+4,x+6,h],ink)
      leaf(u,y+5,r()*pi,4+r()*9,ink)
      if (bloom && i%3===1){
        ring(u,y,2.8+r()*1.8,'#ff7961')
        ring(u+.8,y-1,2.1,'#ffe191')
      }
    }
  }
  print('flowers',(w,h)=>border(w,h,true))
  print('fern',border)
  print('meadow',(w,h)=>{
    box(0,0,w,h,'#d5cfae')
    for(let i=0;i<500;i++) {
      const x=r()*w,y=r()*h
      path([x-19,y,x+2,y-6,x+13,y+5,x,y+8],i%3?'#706f6427':'#fffad655')
    }
    for(let i=0;i<900;i++)
      leaf(r()*w,r()*h,-.15-r()*.88,1+r()*4,i%2?'#fffbae83':'#71636762')
  })
  for(const [tag,name,caption,bg,ink] of titles) print(tag,(w,h)=>{
    box(0,0,w,h,bg)
    for(const y of [5,42])box(8,y,112,1,ink)
    const font=tag==='orpheum'||tag==='hotel'?'bold 22px serif':
      tag==='cafe'||tag==='music'?'italic bold 23px serif':tag==='tickets'?'bold 20px sans-serif':'bold 19px serif'
    words(name,ink,font,64,26,110)
    words(caption,tag==='tickets'?'#142036':'#ffead0','bold 7.5px sans-serif',64,36,105)
    for(const x of [6,122]) for(const y of [6,42])ring(x,y,1.35,ink)
    for(let i=0;i<25;i++) box(r()*w,r()*h,1+r()*8,.7,'#ead9d21e')
  })
  print('show',()=>{
    box(0,0,84,128,'#17334f')
    ring(37,50,29,'#dc5345')
    for(let i=0;i<5;i++)path([72,22+8*i,38,50+3*i,7,50+5*i,40,56+2*i],'#ffda81')
    path([32,82,42,57,42,34,59,42,47,42,46,58,63,80,46,71,24,75],'#fff5da')
    words('RIVER','#ffd387','bold 21px serif',42,97,72)
    words('SUITE','#ffd387','bold 20px serif',42,113,71)
    words('TONIGHT   •   7 PM','#ffffff','bold 7px sans-serif',42,122,66)
  })
  print('dial',()=>{
    ring(64,64,62,'#654944')
    ring(64,64,59,'#f5d497')
    ring(64,64,53,'#704740',1)
    ring(64,64,32,'#704740',1)
    wheel(60,64,64,i=>box(i%5?-.65:-1.9,35,i%5?1.3:3.8,i%5?3:16,'#34233c'))
    wheel(12,64,64,()=>path([-2,54,2,54,0,58],'#392d3a'))
    wheel(8,64,64,()=>path([-3,9,0,26,3,9],'#c59469'))
    path([59,64,29,42,65,59,67,66],'#2f3149')
    path([64,60,99,98,60,65,60,59],'#2f3149')
    ring(64,64,6,'#8f5339')
  })
  print('rail',()=>{
    for(const y of [3,10,53,59])box(0,y,172,2.2,'white')
    for(let i=2;i<=170;i+=28) {
      box(i,1,2.7,62,'white')
      if(i>161)break
      path([i+1,33,i+14,9,i+28,33,i+14,55,i+1,33],'white',2.3)
      ring(i+14,32,6,'white',2)
    }
  })
  print('gate',()=>{
    for (const x of [4,9,114,119])box(x,0,3,96,'white')
    for(let x=22;x<=108;x+=7)box(x,41,2.3,55,'white')
    for(let y=0;y<2;y++)ring(64,58,48-y*6,'white',2.4)
    wheel(20,64,58,()=>box(0,9,2,34,'white'))
    ring(64,58,10,'white')
    box(0,4,128,4,'white')
  })
  print('flags',(w,h)=>{
    box(0,0,w,h,'#aa8d7e')
    for(let i=0;i<6;i++)for(let j=-1;j<5;j++) {
      const x=j*40+(i%2)*20, y=16*i, v=216+Math.floor(r()*38)
      box(x,y,39,15.1,'rgb('+v+','+(v-10)+','+(v-8)+')')
      box(x,y,39,.8,'#fef5e9')
      for(let t=0;t<5;t++)box(x+r()*27,y+r()*14,r()*10,1,'#765f641c')
    }
  })
  print('estuary',()=>{
    ring(64,64,62,'#313947')
    ring(64,64,60,'#b98251')
    ring(64,64,57,'#29626e')
    wheel(24,64,64,()=>path([-5,55,0,44,5,55],'#d3b778'))
    ring(64,64,43,'#95494e')
    ring(64,64,41,'#e49a57')
    ring(64,64,38,'#eeca95')
    ring(63,51,17,'#d35f48')
    for(let j=0;j<3;j++)path([31+j*3,73+j*5,47,69+j*5,65,74+j*5,83,68+j*5,98-j*3,73+j*5],'#2e6375',3)
    path([29,45,61,60,97,38,73,62,76,70,61,64,55,69,47,64,33,63,46,58],'#242f47')
    path([38,53,60,61,85,51,68,65,72,67,55,65,41,60],'#fff2d4')
    for(let i=0;i<450;i++) box(r()*113+8,r()*113+8,2,1,'#513d3e4f')
  })
  print('water',(w,h)=>{
    box(0,0,w,h,'#b2c6ee')
    for(let i=0;i<260;i++){
      const x=r()*w, y=r()*h
      path([x-12,y,x+12,y-1,x+6,y+1],i%5?'#5536743a':'#fff2ddc8')
    }
  })
  return canvas
}
