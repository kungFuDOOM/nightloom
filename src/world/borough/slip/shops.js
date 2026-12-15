import {rng} from '../../batch.js'
import {bays} from '../fronts.js'
import {iron,brass,teal,zinc,patina,ochre,lamp,panel,strip,lettering,ties} from './iron.js'
import {facing} from './town.js'

const color={kind:'glass',color:0x526575}
const weathered={kind:'iron',color:0x80544b}
const rail={kind:'iron',color:0x424451}
const red={color:0xbc4231,kind:'paint'}

// Across the tracks from the garden, the roof sign still bears the name
// of the cordage mill. The upper loading bays share a single block and fall.
export function ropeMill(p,m){
  const f=facing(m,'river'), g=bays(f), top=m.top
  const gilded={color:0xffdb91,kind:'zinc',glow:-1.05}
  const sign={color:0x394856,kind:'iron'}
  const levels=[g.y0+g.h*5,g.y0+g.h*10]
  const end=g.w*1.5, beam=levels[1]+g.h*2
  const steps=[[28.75,1.07],[24.4,2.7],[21.2,4.34]]
  const support=(u,y,v,w,h,d,tag='building')=>p.solid(f.x+f.nz*u+f.nx*v,y,f.z-f.nx*u+f.nz*v,
    w,h,d,{yaw:f.yaw,tag})
  m.keepClear=[[m.x,1.1,m.w,3.47]]
  let base=0
  for(const [w,t] of steps){
    support(0,top+(base+t)*.5,-.35,w,t-base,1.45)
    base=t
  }
  for(const y of levels) support(g.w*.5,y-.11,.624,g.w*4.9,.26,1.23,'balcony')
  support(end,beam,.64,5.14,.48,1.201)
  p.face(f,Infinity,b=>{
    let height=0
    for(const [w,t] of steps){
      b.box(0,top+(height+t)*.5,-.35,w,t-height,1.45,weathered)
      height=t
    }
    b.box(0,top+2.12,.454,20.46,3.42,.176,sign)
    for(const y of levels) b.box(g.w*.5,y-.11,.624,g.w*4.9,.26,1.23,teal)
    b.box(end,beam,.64,5.14,.48,1.201,teal)
  })
  p.face(f,240,b=>{
    lettering(b,'BELL ROPE',top+1.12,.64,.224,2.16,gilded)
    for(const [w,t] of steps) b.box(0,top+t,-.38,w+.29,.176,1.73,patina)
    for(const s of [-1,1]){
      b.box(0,top+2.11+s*1.647,.565,20.52,.13,.13,brass)
      b.box(s*10.18,top+2.11,.557,.115,3.26,.131,brass)
    }
    for(const y of levels){
      panel(b,-g.w*1.94,y+.967,g.w*2.94,y+1.07,1.216,iron)
      panel(b,-g.w*1.94,y-.17,g.w*2.94,y-.066,1.27,brass)
      panel(b,end-1.69,y+.032,end+1.69,y+3.59,.141,teal)
    }
    for(const s of [-1,1]) b.box(end+s*.22,(levels[0]+beam+3)*.5,1.134,.073,beam-levels[0]-3,.076,iron)
  })
  p.face(f,125,b=>{
    for(let i=0;i<24;i++){
      const u=Math.PI*i/12,v=Math.PI*(i+1)/12
      strip(b,.64*Math.sin(u),top+2.1+.63*Math.cos(u),.611,.64*Math.sin(v),top+2.1+.63*Math.cos(v),.118,brass)
      if(i%3===0)strip(b,0,top+2.1,.62,.756*Math.sin(u),top+2.1+.756*Math.cos(u),.062,gilded)
    }
    for(const s of [-1,1]){
      b.box(s*10.643,top+1.4,.389,.29,2.63,.291,brass)
      for(let j=0;j<3;j++) b.box(s*(11+j*.34),top+1.52,.38,.15,1.68-j*.357,.31,teal)
      b.box(end+s*2.19,beam-.15,.24,.39,1.71,.421,iron)
      b.beam([end+s*2.19,beam-.945,.16],[end+s*2.19,beam-.1,1.098],.19,.191,teal)
    }
    b.box(end,beam,1.24,5.12,.164,.123,brass)
    b.box(end,beam-.4,1.035,1.13,.41,.425,iron)
    b.box(end,levels[0]+2.94,1.126,.593,.779,.267,red)
    b.rod([end,levels[0]+3.01,1.245],[end,levels[0]+3.01,1.296],.166,brass,8)
    for(const y of levels){
      ties(b,-g.w*1.93,end-1.53,y,1.175,iron,1.018)
      ties(b,end+1.53,g.w*2.93,y,1.175,iron,1.018)
      for(const s of [-1,1]){
        b.box(end+s*1.68,y+1.77,.195,.237,3.59,.361,iron)
        b.box(end+s*.045,y+1.78,.197,.058,3.57,.149,iron)
        const v=end+s*.82
        panel(b,v-.61,y+1.48,v+.61,y+3.13,.19,color)
        b.box(v,y+2.25,.215,.081,1.672,.08,iron)
        b.box(v,y+1.35,.215,1.32,.113,.08,brass)
        b.box(v,y+2.26,.215,1.32,.077,.08,iron)
      }
      for(let i=-2;i<=3;i++){
        const u=g.w*i*.979
        b.box(u,y-.78,.184,.391,1.54,.311,teal)
        b.beam([u,y-1.45,.178],[u,y-.23,1.086],.188,.193,teal)
        b.box(u,y-.26,1.161,.481,.29,.205,iron)
        if(i<3){
          b.box(u+g.w*.48,y-.376,.67,.87,.19,.71,iron)
          b.box(u+g.w*.48,y-.487,.67,.74,.079,.57,lamp)
        }
      }
    }
  })
}

// A pair of safety doors under the central window of a workshop. Dark
// wired glass, a panic bar and brass armouring right down to the sill.
export function serviceDoor(p,f,coat){
  f.cols=Math.max(3,2*Math.floor(f.width/6)+1)
  const g=bays(f), a=g.ww*.5+.19, y=f.base
  p.face(f,125,b=>{
    b.push(0,y,0)
    b.box(0,1.814,.097,2*a,3.632,.22,iron)
    for(const s of [-1,1]){
      const u=s*a*.5
      b.box(u,1.57,.184,a-.078,3.12,.125,coat)
      panel(b,u-a*.38,1.33,u+a*.38,2.76,.258,color)
      panel(b,u-a*.423,.127,u+a*.423,.414,.261,brass)
      b.box(u,1.021,.278,a*.821,.125,.087,brass)
      b.box(u,2.08,.266,.071,1.41,.059,iron)
      b.box(u,2.053,.268,a*.797,.068,.066,iron)
    }
    b.box(0,.062,.193,2*a+.16,.163,.46,zinc)
    b.box(0,3.341,.213,1.264,.293,.274,rail)
    b.box(0,3.331,.345,1.036,.162,.053,lamp)
    b.box(0,3.626,.204,2*a+.42,.15,.528,coat)
    b.pop()
  })
  p.face(f,70,b=>{
    b.push(0,y,0)
    for(const s of [-1,1]){
      const u=s*a*.5
      for(let i=0;i<=4;i++){
        const q=a*.76*(i/4-.5)
        strip(b,u+q,1.35,.273,u+q,2.735,.016,zinc)
        strip(b,u-a*.38,1.4+.289*i,.274,u+a*.38,1.4+.289*i,.014,zinc)
      }
      b.box(s*.145,1.05,.327,.067,.34,.131,iron)
      for(let i=0;i<3;i++) b.box(s*(a-.091),.71+i*1.03,.233,.101,.177,.129,iron)
    }
    panel(b,-.538,2.836,.538,3.089,.284,red)
    lettering(b,'STAFF',2.882,.301,.017,.193,0xffde9d)
    b.pop()
  })
}

// The old switch house shares a branch of the main between the stacks.
// Its pipe rises from a sleeved opening and stays high above the tar.
export function switchHouse(p,m,x,z,px,pz,coat=teal){
  const top=m.top, y=top+4.22
  const hut=p.mass(x-5.07,z-2.62,x+5.07,z+2.62,y,'mill',m.color,
    {base:top,roof:false,trim:false,mural:false,accent:coat.color})
  hut.rows=1
  serviceDoor(p,facing(hut,pz>z?'inland':'river'),coat)
  const ax=x+Math.sign(px-x)*2.38
  const yaw=Math.atan2(z-pz,px-ax), len=Math.hypot(px-ax,pz-z)
  const pipe=top+5, sx=(ax+px)*.5, sz=(z+pz)*.5
  p.solid(ax,y+.42,z,.78,.84,.78)
  p.solid(sx,pipe,sz,len,.61,.61,{yaw})
  p.solid(x,y+.464,z,1.73,.92,2.44)
  p.draw(Infinity,b=>{
    b.box(x,y+.403,z,1.66,.843,2.41,iron)
    b.push(ax,pipe,z,yaw)
    const bend=(i,j)=>{
      const t=i*Math.PI/8, u=j*Math.PI/4, r=.46+.294*Math.cos(u)
      return [.46-r*Math.cos(t),r*Math.sin(t)-.46,.294*Math.sin(u)]
    }
    for(let i=0;i<4;i++) for(let j=0;j<8;j++)
      b.quad(bend(i,j),bend(i,j+1),bend(i+1,j+1),bend(i+1,j),coat)
    b.rod([0,y-pipe,0],[0,-.46,0],.294,coat,8,.294,false)
    b.rod([.46,0,0],[len,0,0],.294,coat,8,.294,false)
    b.pop()
  })
  p.draw(125,b=>{
    b.box(x,y-.27,z,10.58,.19,5.48,coat)
    b.box(x,y+.78,z,1.91,.237,2.65,zinc)
    for(let k=0;k<6;k++) b.box(x,y+.93,z+(k-2.5)*.361,1.48,.083,.231,coat)
    b.box(ax,y+.135,z,1.146,.281,1.21,iron)
    b.rod([ax,y+.24,z],[ax,y+.363,z],.415,zinc,8)
    b.push(sx,pipe,sz,yaw)
    const n=Math.ceil(len/2.03)
    for(let k=0;k<n;k++){
      const u=(k/n-.5)*len+.61
      b.rod([u-.067,0,0],[u+.078,0,0],.35,k%2?iron:brass,7)
    }
    b.pop()
    for(const s of [-1,1]){
      b.box(x+4.73*s,top+2.1,z,1.01,4.23,1.22,coat)
      for(const q of [-1,1]){
        b.box(x+5.03*s,top+2.1,z+q*2.54,.425,4.2,.392,iron)
        b.box(x+5.03*s,top+.72,z+q*2.54,.457,.221,.44,brass)
      }
    }
  })
}

// A strip of the old machine floor kept in use as a glazed workroom.
// The outside rib and the glazing share the same elliptical section.
export function vault(p,m,x,z,w,d,h,metal=teal,turn=false){
  const y=m.top+4.26, yaw=turn?Math.PI/2:0
  const a=w*.5, l=d*.5
  const rim=p.mass(x-a,z-l,x+a,z+l,y,'arc',metal.color,{
    yaw,base:m.top,kind:'iron',roof:false,trim:false,ledge:false,mural:false,accent:brass.color
  })
  rim.rows=1
  const room=(m.x-x)*Math.sin(yaw)+(m.z-z)*Math.cos(yaw)
  serviceDoor(p,rim.faces[room>0?0:2],metal)
  const frames=10, bays=Math.ceil(d/3.11)
  const point=(i,v,t=0)=>{
    const theta=Math.PI*i/frames
    return [-(a+t)*Math.cos(theta),(h+t)*Math.sin(theta),v]
  }
  for(let i=0;i<frames;i++){
    const [u,t]=point(i,0), [v,s]=point(i+1,0)
    const q=(u+v)*.5, height=Math.max(t,s)
    p.solid(x+Math.cos(yaw)*q,y+(s+t-height)*.5,z-Math.sin(yaw)*q,d,height,v-u,
      {yaw:yaw+Math.PI*.5,slope:(s-t)/(v-u),tag:'skylight'})
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z,yaw)
    for(let i=0;i<frames;i++){
      for(let j=0;j<bays;j++){
        const u=d*j/bays-l, v=u+d/bays
        const hot=i===4||i===5||(i===2||i===7)&&j%2===0
        const tint=(j+(m.seed&7)+i)%4
        const glow={color:tint===1?0xffcf87:0xdd8f60,kind:'glass',glow:tint===1?-1.32:-.9}
        b.quad(point(i,v),point(i+1,v),point(i+1,u),point(i,u),
          hot&&tint?glow:i%3?color:0x687f85)
      }
      for(const side of [-l,l]) b.tri([0,0,side],point(i+1,side),point(i,side),metal)
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z,yaw)
    for(let i=0;i<frames;i++){
      for(const side of [-l,l]) b.quad(point(i,side,.12),point(i+1,side,.12),point(i+1,side,-.13),point(i,side,-.13),brass)
    }
    for(const s of [-1,1]) b.box(s*a,0,0,.31,.33,d+.43,metal)
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,y,z,yaw)
    const random=rng(m.seed)
    for(let i=0;i<frames;i++){
      for(let j=0;j<=bays;j++){
        const v=d*j/bays-l
        const t=point(i,v,.069), u=point(i+1,v,.069)
        b.beam(t,u,.124,.133,j===bays||!j?metal:iron,[0,0,1])
        if(j>0 && random()<.26){
          const r=v-.07,s=v-d/bays+.07
          const pane=random()<.4?{color:0xd08e5d,kind:'glass',glow:-1.21}:0x8a8290
          b.quad(point(i,r,.041),point(i+1,r,.041),point(i+1,s,.041),point(i,s,.041),pane)
        }
      }
      b.beam(point(i,l,.096),point(i,-l,.096),.119,.15,i===5?brass:metal)
    }
    for(const sign of [-1,1]){
      b.push(0,0,sign*l,sign===1?0:Math.PI)
      b.box(0,0,.093,w+.51,.259,.336,brass)
      for(let i=0;i<frames;i++){
        const q=point(i,.067,-.24),r=point(i+1,.067,-.24)
        b.tri([0,.17,.069],q,r,i%2?0x4a4451:0x6f6768)
        b.beam([0,.06,.145],point(i,.145),.085,.096,i%2?brass:iron)
      }
      b.box(0,.34,.185,1.132,.73,.234,metal)
      b.box(0,.35,.325,.827,.16,.121,lamp)
      b.pop()
    }
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,y,z,yaw)
    for(let i=1;i<frames;i+=2) for(let j=0;j<=bays;j++){
      const [u,k,v]=point(i,d*j/bays-l,.16)
      b.box(u,k,v,.186,.133,.26,brass)
    }
    for(const s of [-1,1]){
      b.box(s*a,.087,0,.49,.11,d+.56,zinc)
      for(const t of [-1,1]) b.box((a+.122)*s,-2.17,(l-.18)*t,.163,4.16,.223,metal)
    }
    b.pop()
  })
}

// A small roof davit above a former freight door. The dark rear end is
// the counterweight. The low rope terminates in a heavy iron fall block.
export function davit(p,m,x,z,yaw,paint=ochre){
  const top=m.top, co=Math.cos(yaw), si=Math.sin(yaw)
  m.keepClear ??= []
  m.keepClear.push([x+2.3*co,z-2.3*si,12*Math.abs(co)+3.8*Math.abs(si),12*Math.abs(si)+3.8*Math.abs(co)])
  const at=(u,y,v,w,h,d)=>p.solid(x+u*co+v*si,top+y,z-u*si+v*co,w,h,d,{yaw})
  at(0,.41,0,3.24,.82,2.78)
  at(0,4.95,0,.94,8.22,1.16)
  at(2.19,5.94,0,11.42,.69,.82)
  at(-2.47,5.36,0,1.75,1.2,1.73)
  p.draw(Infinity,b=>{
    b.push(x,top,z,yaw)
    b.box(0,.41,0,3.24,.82,2.78,rail)
    b.box(0,4.93,0,.93,8.23,1.16,paint)
    b.box(2.19,5.94,0,11.42,.69,.82,paint)
    b.box(-2.47,5.36,0,1.75,1.2,1.73,weathered)
    b.beam([.12,8.8,0],[7.76,6.26,0],.13,.12,iron)
    b.beam([.12,8.8,0],[-3.43,6.22,0],.13,.12,iron)
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,top,z,yaw)
    b.box(7.14,3.2,0,.09,5.23,.095,iron)
    b.box(7.14,1.17,0,.39,.66,.46,paint)
    b.box(0,9.23,0,.28,.32,.29,{color:0xff532b,glow:1.59})
    b.pop()
  })
  p.draw(125,b=>{
    b.push(x,top,z,yaw)
    b.box(0,.79,0,3.46,.19,2.92,paint)
    b.box(-2.45,5.42,0,.249,1.42,1.86,iron)
    b.box(0,6.14,0,1.27,.86,1.49,iron)
    b.box(0,3.75,0,1.09,.34,1.38,brass)
    b.box(7.13,5.76,0,.97,.61,1.23,rail)
    b.box(7.14,5.38,0,.82,.27,.62,brass)
    b.box(6.93,3.16,0,.052,5,.07,iron)
    b.rod([7.06,1.08,-.29],[7.06,1.08,.29],.178,rail,8)
    for(const s of [-1,1]){
      const v=.445*s
      b.box(2.19,5.62,v,11.55,.088,.1,iron)
      b.box(2.19,6.28,v,11.55,.084,.101,iron)
      b.beam([0,3.66,v],[2.26,5.7,v],.204,.214,paint)
      b.beam([0,1.84,v],[-1.4,.78,v],.19,.15,paint)
      b.beam([0,1.84,v],[1.4,.78,v],.19,.15,paint)
      b.box(.361,3.12,.616*s,.184,4.8,.19,rail)
      for(let j=0;j<14;j++){
        const u=j*.817-3.5
        strip(b,u,j%2?6.23:5.67,v,u+.81,j%2?5.67:6.23,.097,weathered)
      }
    }
    b.pop()
  })
  p.draw(70,b=>{
    b.push(x,top,z,yaw)
    for(const s of [-1,1]){
      const d=.637*s
      b.box(-.12,2.13,d,.76,1.12,.16,patina)
      panel(b,-.37,2.15,.16,2.46,d+s*.123,rail)
      for(let j=0;j<4;j++){
        const u=j*.128-.33
        panel(b,u,1.83,u+.072,1.97,d+s*.126,j%2?red:ochre)
      }
      for(let j=0;j<7;j++){
        const u=j*1.47-2.75
        b.box(u,6.08,.465*s,.19,.54,.085,paint)
        for(let k=0;k<2;k++)b.box(u,5.94+k*.24,.52*s,.078,.075,.044,zinc)
      }
    }
    for(let j=0;j<16;j++)b.box(-.548,1.02+.31*j,0,.112,.055,.86,iron)
    for(const s of [-1,1]) b.box(-.61,3.27,.4*s,.079,4.96,.074,brass)
    b.pop()
  })
}
