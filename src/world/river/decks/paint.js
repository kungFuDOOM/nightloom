// The hulls are dynamic and cannot use the baked contact sheet. Lay in
// local shadows, rubbed edges and the marks of steel shoes in deck space.
import { stairs, seats } from './rig.js'

export const ink=0x17223c, blue=0x344464, steel=0x737891
export const ivory=0xffe7ba, brass=0xe69c55, rust=0xb14f3a, red=0xf44e32
export const bulb=(color=0xffbf74, glow=1.2)=>({color,glow,kind:'light'})
export const paint=color=>({color,kind:'paint'})
export const metal=color=>({color,kind:'iron'})

export function plate(b,x,y,z,w,h,c) {
  const l=x-w/2,r=x+w/2,u=y+h/2,d=y-h/2
  b.quad([l,d,z],[r,d,z],[r,u,z],[l,u,z],c)
}
export function strip(b,x,y,z,w,d,c) {
  const l=x-w/2,r=x+w/2,a=z-d/2,v=z+d/2
  b.quad([l,y,v],[r,y,v],[r,y,a],[l,y,a],c)
}
export function wire(b,a,c,r,color,n=5) { b.rod(a,c,r,color,n,r,false) }
export function stroke(b,x,y,u,v,z,w,c) {
  const r=w/(2*Math.hypot(u-x,v-y)),dx=(v-y)*r,dy=(x-u)*r
  b.quad([x+dx,y+dy,z],[u+dx,v+dy,z],[u-dx,v-dy,z],[x-dx,y-dy,z],c)
}

export function patch(b,x,y,z,rx,rz,c) {
  b.quad([x-rx,y,z+.35*rz],[x-.26*rx,y,z+rz],[x+.76*rx,y,z+.69*rz],[x+rx,y,z-.51*rz],c)
  b.quad([x-rx,y,z+.35*rz],[x+rx,y,z-.51*rz],[x+.2*rx,y,z-rz],[x-.81*rx,y,z-.73*rz],c)
}

// Condensed, slightly raked ship lettering. Each run is a single brush line.
const pen = {
  A:['004980','2363'], E:['89090080','0464'], I:['0989','4940','0080'],
  K:['0900','8904','3480'], L:['090080'], N:['00098089'], P:['00096988765404'],
  R:['00096988765404','4480'], T:['0989','4940'], W:['0910437089']
}
export function name(b,text,x,y,z,size,c,tracking=.16) {
  const unit=size/9, pitch=size*(.9+tracking)
  let left=x-(text.length-1)*pitch/2-4*unit
  for (const glyph of text) {
    for (const path of pen[glyph]) {
      for(let k=0;k<path.length-2;k+=2){
        const px=+path[k],py=+path[k+1],qx=+path[k+2],qy=+path[k+3]
        const ux=(qx-px)*.045,uy=(qy-py)*.045
        stroke(b,left+(px-ux+py*.048)*unit,y+(py-uy)*unit,
          left+(qx+ux+qy*.048)*unit,y+(qy+uy)*unit,z,unit*1.52,c)
      }
    }
    left+=pitch
  }
}

// Planks in the saloon, broad antiskid strips on steel. Leave a fresh
// safety line at the edge and let the middle wear away in broken strokes.
export function lanes(b,rand,a,c,y,z,d,wood=false) {
  const n=Math.max(3,Math.floor(d/(wood ? .235 : .91)))
  const tones=wood?[0xa6684a,0xb97e53,0xc98a5d,0xaa744e,0xb67f5f]:[0x697883,0x77828a,0x73818e,0x6c7e8b]
  const unit=d/n
  strip(b,(a+c)/2,y+.012,z,c-a,d,wood?0x73514b:0x47566c)
  for(let j=0;j<n;j++) {
    const zz=z-d/2+(j+.5)*unit, tone=tones[Math.floor(rand()*tones.length)]
    strip(b,(a+c)/2,y+.023,zz,c-a-.01,unit-.016,{color:tone,kind:wood?'wood':'paint'})
    let x=a+rand()*3
    while (x<c-.09) {
      strip(b,x,y+.032,zz,.021,unit,wood?0x765254:0x516379)
      const r=rand()*.35+.05
      b.tri([x-.03,y+.034,zz],[x+.035,y+.034,zz+.022],[Math.min(x+r,c),y+.034,zz+.025],wood?0xe8ac72:0xa1a4ae)
      x+=wood?3.91:5.84
    }
  }
  if (!wood) for(const s of [-1,1]){
    const edge=z+s*(d/2-.128)
    strip(b,(a+c)/2,y+.039,edge,c-a-.08,.069,0xe5b870)
    for(let i=0;i<4;i++){
      const x=a+.12+rand()*(c-a-.32)
      b.tri([x,y+.047,edge+.054],[Math.min(c-.015,x+rand()*.74),y+.047,edge+.03],[x+.083,y+.047,edge-.062],0x808791)
    }
  }
}

// Carry the signal colour around the edge and back to the handrail.
function lifebuoy(b,x,y,z) {
  for(const side of [-1,1]) {
    b.push(x,y,z*side,side>0?0:Math.PI)
    const p=(j,r,h=0)=>[side*r*Math.cos(j*Math.PI/8),r*Math.sin(j*Math.PI/8),h]
    for(let j=0;j<16;j++) {
      const rim=j%4?0xd44a2e:ivory
      b.quad(p(j,.61),p(j,.61,-.15),p(j+1,.61,-.15),p(j+1,.61),rim)
      b.quad(p(j,.35),p(j+1,.35),p(j+1,.35,-.15),p(j,.35,-.15),j%4?0xa7372a:0xc6af9c)
      b.quad(p(j,.61,-.15),p(j,.35,-.15),p(j+1,.35,-.15),p(j+1,.61,-.15),rim)
    }
    for(const s of [-1,1]) wire(b,[.33*s,.313,-.172],[.34*s,.359,-.084],.029,steel)
    b.pop()
  }
}

// A commuter has pinned the folded timetable under a last cup of coffee.
function table(b,x,y,z,yaw) {
  b.push(x,y,z,yaw+.097)
  strip(b,0,0,0,.465,.31,0x58404a)
  strip(b,0,.013,0,.422,.28,0xf7d59f)
  strip(b,-.049,.02,.091,.294,.041,0x326489)
  for(let i=0;i<4;i++){
    strip(b,-.139,.022,.037-i*.042,.061,.018,rust)
    strip(b,-.028,.022,.037-i*.042,.105,.012,blue)
  }
  b.tri([-.21,.014,-.136],[-.103,.013,-.136],[-.21,.073,-.068],ivory)
  b.rod([.114,.016,.032],[.114,.177,.032],.052,paint(0xcb4341),8,.07)
  b.rod([.114,.17,.032],[.114,.193,.032],.076,ivory,8)
  b.pop()
}

export function furniture(b,index) {
  const work=index>=2, rail=work?0x323c51:0x59627e
  if(!index)lifebuoy(b,-12.34,5.99,4.84)
  else if(!work)lifebuoy(b,-8.3,6.52,4.91)
  else lifebuoy(b,-4.49,5.84,3.36)
  if (!work) {
    const [x,y,z,yaw] = seats[index][index===0?1:0]
    const edge=index===0 ? .425:-.518
    table(b,x+Math.cos(yaw)*edge,y+.508,z-Math.sin(yaw)*edge,yaw)
  }
  for (const [a,y,c,t,z,w] of stairs[Math.min(index,2)]) {
    const n=Math.round((t-y)/.192), step=(c-a)/n, rise=(t-y)/n
    for(let i=0;i<n;i++){
      const x=a+step*i, h=y+rise*(i+1), f=z-w*.485, r=z+w*.485
      b.quad([x,h,f],[x,h,r],[x,h-rise,r],[x,h-rise,f],i%3?rail:0x4d5063)
      strip(b,x+step*.5,h,z,step,w*.97,work?0x787783:0x9c887e)
      strip(b,x+step*.09,h+.012,z,step*.14,w*.97,i===0||i===n-1?brass:ivory)
    }
    for (const s of [-1,1]) {
      const q=z+s*w*.5
      b.beam([a,y+.015,q],[c,t+.015,q],.09,.24,metal(rail))
      b.beam([a,y+.145,q],[c,t+.145,q],.097,.035,work?brass:ivory)
      wire(b,[a,y+.95,q],[a-.16,y+.76,q],.052,brass)
    }
  }
  for(const [x,y,z,yaw] of seats[index]??[]){
    b.push(x,y,z,yaw)
    strip(b,0,.044,0,2.29,.66,0x594654)
    b.tri([-1.14,.044,.33],[1.14,.044,.33],[-.79,.044,.74],0x70545a)
    for(const s of [-1,1]){
      const u=.78*s
      b.beam([u,0,.21],[u,.89,-.299],.097,.13,metal(ink))
      b.beam([u,0,-.187],[u,.41,.142],.106,.12,metal(blue))
      b.box(u,.055,0,.19,.096,.54,metal(ink))
      wire(b,[s,.416,.174],[s,.658,.093],.036,steel)
      wire(b,[s,.658,.093],[s,.692,-.27],.046,brass)
    }
    for(let i=0;i<3;i++){
      b.box(0,.481,-.16+.16*i,2.14,.034,.149,{kind:'wood',color:i===1?0xbb7751:0xc0895e})
      b.box(0,.57+.139*i,-.22-.03*i,2.2,.127,.069,{kind:'wood',color:i===2?0xd99b62:0xab6348})
    }
    b.pop()
  }
}
