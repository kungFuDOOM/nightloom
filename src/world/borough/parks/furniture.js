import { rng } from '../../batch.js'
import { pi, tau, coal, iron, patina, chalk, brass, steel, stone, timber, warm,
  arc, oval, pole, flat, wall } from './site.js'

// Back slats are raked out from the seat. An occupied bench has one empty end.
export function bench(s,x,z,yaw=0,sit=false,color=0x9d6744) {
  s.block(x,.47,z,2.45,.92,.68,yaw)
  s.contact(x,z,2.057,.882,yaw)
  if (sit) s.person(x+.29*Math.cos(yaw),z-.29*Math.sin(yaw),yaw,'sit',.04,{seatHeight:.465})
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    flat(b,0,.433,.018,2.452,.492,timber(color))
    wall(b,0,.694,-.279,2.452,.284,timber(color))
    b.pop()
  })
  s.view(70,b=>{
    b.push(x,0,z,yaw)
    for (const side of [-.94,.94]) {
      b.box(side,.25,0,.105,.42,.51,steel(iron))
      b.beam([side,.27,-.14],[side,.94,-.365],.07,.069,steel(iron))
    }
    for (let i=0;i<4;i++) b.box(0,.462,-.19+i*.135,2.48,.075,.12,timber(i===2?0xa47855:color))
    for (let i=0;i<3;i++) b.box(0,.608+i*.131,-.213-i*.044,2.48,.11,.065,timber(i===1?0x945e48:color))
    b.pop()
  })
  s.view(42,b=>{
    b.push(x,0,z,yaw)
    for (const side of [-.94,.94]) {
      b.rod([side,.46,.2],[side,.69,.17],.031,steel(iron),5)
      b.rod([side,.69,.17],[side,.68,-.24],.031,steel(iron),5)
      for (let j=0;j<3;j++) wall(b,side,.61+j*.131,-.17-j*.044,.028,.027,steel(0xceab80))
      b.box(side,.082,0,.21,.072,.65,steel(coal))
    }
    b.box(-.38,.743,-.212,.33,.078,.013,steel(brass))
    for (let i=0;i<2;i++) wall(b,-.38,.73+i*.028,-.201,.22-i*.05,.009,0x503937)
    if (sit) {
      // A coffee shares the bench with its owner.
      pole(b,-.76,.04,.505,.142,.037,0xb8593c,7,.05)
      pole(b,-.76,.04,.645,.021,.055,0xe5c9a9,7)
    }
    b.pop()
  })
}

export function lamp(s,x,z,style='bell') {
  const high=style==='court', deco=style==='deco'
  const h=high?8.1:deco?5.3:4.8
  const color = steel(deco?0x435853:0x333b4a)
  s.disc(x,z,.18,h+.4)
  s.view(240,b=>pole(b,x,z,.03,h,.09,color,4,.065,false))
  s.view(125,b=>{
    if (high) return
    pole(b,x,z,h+.021,.412,.112,warm,4,.127,false)
  })
  s.view(high?125:70,b=>{
    pole(b,x,z,.055,.18,.25,color,8,.2)
    pole(b,x,z,.23,.58,.187,color,6,.11)
    pole(b,x,z,h-.18,.16,.095,color,6,.21)
    if(high) {
      b.box(x,h,z,1.52,.18,.54,color)
      for (const u of [-.39,.39]) b.box(x+u,h-.11,z,.56,.055,.37,warm)
    } else {
      const n=deco?4:8, top=deco?.19:.31
      pole(b,x,z,h,.5,.18,warm,n,top)
      pole(b,x,z,h+.495,.19,top+.13,color,n,.082)
      pole(b,x,z,h+.67,.16,.071,color,5,.01)
      pole(b,x,z,h-.052,.06,.224,steel(brass),n)
    }
  })
  if (!high) s.view(70,b=>{
    for (let i=0;i<4;i++) {
      const a=tau*i/4, top=deco?.204:.322
      b.rod([x+.194*Math.sin(a),h,z+.194*Math.cos(a)],[x+top*Math.sin(a),h+.5,z+top*Math.cos(a)],.023,color,4,.023,false)
    }
    pole(b,x,z,.75,.06,.139,steel(brass),7)
  })
}

export function bin(s,x,z) {
  s.disc(x,z,.33,1.02)
  s.contact(x,z,.672,.637)
  s.view(70,b=>{
    pole(b,x,z,.05,.91,.275,steel(0x385356),9,.335)
    pole(b,x,z,.94,.08,.36,steel(coal),9,.347)
    oval(b,x,1.033,z,.25,.25,0x201f29,10)
    pole(b,x,z,.115,.054,.302,steel(coal),10)
  })
  s.view(42,b=>{
    for(let i=0;i<9;i++) {
      const a=tau*(i+.5)/9
      b.push(x,0,z,a)
      wall(b,0,.524,.307,.033,.702,coal)
      b.pop()
    }
    b.box(x-.1,1.034,z,.16,.066,.087,0xccab89,.48)
  })
}

// The endpoints, including end posts, are also the endpoints of the collision.
export function fence(s,x1,z1,x2,z2,h=1.05,color=0x35444a,mesh=false,y=0) {
  const dx=x2-x1, dz=z2-z1, w=Math.hypot(dx,dz), yaw=-Math.atan2(dz,dx)
  const x=(x1+x2)*.5,z=(z1+z2)*.5, n=Math.ceil(w/(mesh?3.1:3.35))
  s.block(x,y+h*.5,z,w,h,.11,yaw)
  s.view(125,b=>{
    b.push(x,y,z,yaw)
    for(let i=0;i<=n;i++) {
      const u=-w*.5+i*w/n
      b.box(u,h*.5+.056,0,.104,h+.088,.106,steel(color))
      if (!mesh) b.box(u,h+.13,0,.149,.07,.147,steel(0x695852))
    }
    b.box(0,h,0,w,.078,.079,steel(color))
    b.box(0,.134,0,w,.072,.081,steel(color))
    b.pop()
  })
  s.paint(mesh?70:95,b=>{
    b.push(x,y,z,yaw)
    const cols=mesh?Math.ceil(w/1.75):Math.ceil(w/1.57)
    const rows=mesh?Math.ceil(h/1.74):1
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) {
      wall(b,-w*.5+(i+.5)*w/cols,.12+(j+.5)*(h-.12)/rows,0,w/cols,(h-.12)/rows,
        steel(mesh?0x626371:color),mesh?'fence':'iron')
    }
    b.pop()
  })
}

export function sign(s,x,y,z,yaw,w,h,name,lit=false) {
  s.view(125,b=>b.box(x,y,z,w+.124,h+.125,.139,steel(iron),yaw))
  s.paint(125,b=>{
    b.push(x,y,z,yaw)
    wall(b,0,0,.083,w,h,{kind:'paint',color:0xffffff,glow:lit?-.97:.07},name)
    b.pop()
  })
}

export function board(s,x,z,yaw,name='plaque') {
  const w = name==='plaque'?1.29:2.15
  s.block(x,1.12,z,w+.18,2.14,.22,yaw)
  s.view(125,b=>{
    b.push(x,0,z,yaw)
    for (const m of [-w*.47,w*.47]) {
      b.box(m,1.175,0,.11,2.22,.11,steel(0x3d5553))
      b.box(m,2.28,0,.129,.082,.14,steel(brass))
    }
    b.box(0,2.189,0,w+.35,.112,.38,steel(patina))
    b.pop()
  })
  sign(s,x,1.507,z,yaw,w,1.18,name)
}

export function bunting(s,[x,y,z],[u,v,w],flags=false) {
  const length=Math.hypot(u-x,w-z), n=Math.ceil(length/(flags?.92:1.28))
  const color=[0xd46644,0xf5bf68,0x489390,0xf1dfb2,0xa9434c]
  const at=t=>[x+(u-x)*t,y+(v-y)*t-.17*length*t*(1-t),z+(w-z)*t]
  s.view(125,b=>{
    for(let i=0;i<n;i++) {
      const a=at(i/n), q=at((i+1)/n), mid=at((i+.5)/n)
      b.quad(a,q,[q[0],q[1]-.031,q[2]],[a[0],a[1]-.031,a[2]],coal)
      if (flags) {
        const c=at((i+.66)/n)
        b.tri(a,c,[mid[0]+.11,mid[1]-.56,mid[2]+.084],{kind:'cloth',color:color[i%5]})
      } else b.sphere(a[0],a[1]-.138,a[2],.076,.09,.076,warm,4,2)
    }
  })
  if(!flags) s.view(70,b=>{
    for(let i=0;i<n;i++) {
      const q=at(i/n)
      pole(b,q[0],q[2],q[1]-.115,.112,.041,coal,4,.03,false)
    }
  })
}

// Some paper mementos and a worn enamel public water fountain.
export function bubbler(s,x,z,yaw=0) {
  s.disc(x,z,.29,1.03)
  s.view(125,b=>{
    pole(b,x,z,.04,.184,.323,stone(0x807a77),8,.281)
    pole(b,x,z,.22,.669,.24,steel(patina),8,.17)
    pole(b,x,z,.88,.092,.188,steel(0x94a099),8,.356)
    oval(b,x,.985,z,.283,.28,0x384a55,10)
    b.push(x,0,z,yaw)
    b.box(0,1.008,-.24,.099,.13,.087,steel(0xd9c4a1))
    b.box(0,.73,.183,.079,.08,.038,steel(brass))
    b.pop()
  })
}

export function picnic(s,x,z,yaw,cloth) {
  s.view(70,b=>{
    b.push(x,0,z,yaw)
    flat(b,0,.132,0,2.42,1.77,{kind:'cloth',color:cloth})
    for(const u of [-1.12,-.996,.996,1.12]) flat(b,u,.141,0,.046,1.77,0xdca46e)
    b.box(-.707,.31,-.33,.46,.33,.328,timber(0x906040))
    b.box(-.707,.49,-.33,.49,.05,.354,timber(0xd1975b))
    oval(b,.47,.15,.16,.164,.164,chalk,9)
    for(let i=0;i<3;i++) b.sphere(.39+i*.068,.205,.16+.051*(i%2),.055,.06,.055,i===1?0xd65741:0xf9a356,5,3)
    pole(b,-.11,.31,.143,.174,.055,0xb74852,6,.072)
    b.pop()
  })
}

export function chalkArt(s,x,z,yaw=0) {
  s.paint(70,b=>{
    b.push(x,0,z,yaw)
    flat(b,0,.088,0,1.76,3.61,0xf3cfad,'hop')
    b.pop()
  })
  s.view(70,b=>{
    const r=rng(477)
    b.push(x,0,z,yaw)
    for(let j=0;j<8;j++) {
      const a=r()*pi-.4
      const u=Math.sin(a)*2.9,v=Math.cos(a)*2.9
      arc(b,u,.079,v,.22+r()*.31,.039,[0xebaf76,0x91b4ae,0xe792a7][j%3],13,0,tau-.18)
      if (j%2===0) b.box(u,.111,v,.11,.026,.024,j===2?0xda91a4:0xd4daa6,a)
    }
    b.pop()
  })
}
