import { rng } from '../../batch.js'
import { tau, iron, steel, flat, oval, wall, pole } from './site.js'

const paper = {kind:'paper',color:0xd5b796}
const wash = [0x8e5d47,0xb77146,0xdb994f,0x8d783b,0x947b56,0x947364]
const kit = {kind:'cloth',color:0x4d6274}

// Slightly wet leaves pressed in the grate, with a few still curled up.
export function drain(s,x,z,yaw=0,y=.03) {
  s.view(70,b=>{
    b.push(x,y,z,yaw)
    flat(b,0,.013,0,1.129,.692,0x6a5b58)
    flat(b,0,.021,0,1.018,.616,steel(0x3d4045))
    for (let i=-6;i<=6;i++) flat(b,i*.073,.029,0,.041,.571,steel(0x191e2b))
    for(const u of [-.477,.477]) for(const v of [-.27,.27]) flat(b,u,.033,v,.041,.041,steel(0xa17c5c))
    const r=rng(15254+Math.floor(x*161+z*101))
    for(let j=0;j<18;j++) {
      const u=(r()-.3)*(j%4===0?2.134:.88),v=r()*.569-.22
      const size=.045+r()*.083,a=tau*r(),dx=Math.cos(a)*size,dz=Math.sin(a)*size
      const h=.043+r()*.032
      b.quad([u-dx,h,v-dz],[u+dz*.47,h-.011,v-dx*.47],[u+dx,h+.015,v+dz],[u-dz*.53,h-.004,v+dx*.53],{kind:'leaf',color:wash[j%wash.length]})
    }
    b.pop()
  })
}

export function circular(s,x,z,yaw=0,y=.035) {
  s.view(42,b=>{
    b.push(x,y,z,yaw)
    flat(b,0,.015,0,.253,.31,paper)
    flat(b,0,.019,-.101,.21,.057,0x923834)
    for(let j=0;j<4;j++) flat(b,-.014,.02,-.024+j*.031,.138+j%2*.045,.014,iron)
    b.quad([-.127,.018,.112],[.126,.018,.112],[.126,.048,.17],[-.127,.052,.17],paper)
    b.pop()
  })
}

export function bottle(b,x,y,z,c) {
  pole(b,x,z,y,.216,.052,c,6,.058)
  pole(b,x,z,y+.209,.049,.057,c,6,.027)
  pole(b,x,z,y+.254,.049,.029,steel(0x39394b),6)
  pole(b,x,z,y+.091,.046,.056,0xdbc196,6,.057,false)
}

// A battered canvas kit bag. The loose end of the striped towel drapes over
// one outer pocket. The paired handles make the silhouette from either side.
export function bag(s,x,z,yaw=0,y=.04,color=0x40556d) {
  s.view(70,b=>{
    b.push(x,y,z,yaw)
    oval(b,0,.014,0,.517,.282,0x453942,9)
    b.rod([-.384,.201,0],[.384,.201,0],.194,{kind:'cloth',color},8)
    b.box(0,.186,.169,.48,.215,.097,kit)
    for(const u of [-.247,.247]) {
      b.rod([u-.025,.201,0],[u+.025,.201,0],.202,0x2f3244,8,.202,false)
      b.box(u,.194,.221,.047,.173,.04,0x343446)
    }
    b.quad([-.361,.411,.014],[-.079,.4,.014],[-.062,.341,.183],[-.344,.325,.194],0xad4643)
    b.quad([-.344,.325,.194],[-.062,.341,.183],[-.063,.103,.277],[-.363,.091,.285],0xca573e)
    wall(b,-.212,.138,.276,.284,.022,0xf8c276)
    for(const side of [-1,1]) {
      b.rod([-.249,.312,side*.161],[-.131,.551,side*.102],.019,0x383342,4)
      b.rod([-.131,.551,side*.102],[.115,.549,side*.113],.019,0x383342,4)
      b.rod([.115,.549,side*.113],[.242,.311,side*.161],.019,0x383342,4)
    }
    bottle(b,.562,.02,.118,steel(0xcf8d49))
    b.pop()
  })
}

export function cones(s,x,z,yaw=0,y=.088) {
  s.view(70,b=>{
    b.push(x,y,z,yaw)
    for (let i=0;i<4;i++) {
      const u=i*.443, v=.13*Math.sin(i*2.33)
      b.box(u,.024,v,.226,.046,.225,0x443943,i*.2)
      pole(b,u,v,.049,.257,.112,0xe06e30,6,.023)
      pole(b,u,v,.176,.05,.071,0xf6d491,6,.054,false)
    }
    b.pop()
  })
}

export function chalkMarks(s,x,z,w,d,y,color,count) {
  s.view(70,b=>{
    const r=rng(40471+Math.round(x*63+z*111))
    for (let i=0;i<count;i++) {
      const u=x+(r()-.5)*w, v=z+(r()-.5)*d
      const a=(r()-.5)*1.92, len=.028+r()*.114
      b.tri([u,v>z?y:y+.002,v],[u+.048,y,v+.047],[u+len*Math.cos(a),y,v+len*Math.sin(a)],{kind:'asphalt',color,ao:.71+r()*.336})
    }
  })
}
