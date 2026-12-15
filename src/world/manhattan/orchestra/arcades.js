import { grade, onFace } from './doors.js'
import { name, foyer, bill } from './playbills.js'

const sides=[-1,1], ebony={color:0x342337,kind:'wood'}
const iron={color:0x3d3b50,kind:'iron'}, brass={color:0xc08858,kind:'zinc'}
const inlay={color:0xffd594,kind:'zinc',glow:-.71}
const lamp={color:0xffcd90,glow:-1.74}, parchment={color:0xf2debd,kind:'paper'}
const lacquer={color:0xc45238,kind:'wood',glow:-.22}

function face(b,x,y,z,w,h,tint,uv) {
  const l=x-w*.5,r=x+w*.5,u=y+h*.5,d=y-h*.5
  b.quad([l,d,z],[r,d,z],[r,u,z],[l,u,z],tint,uv)
}

function disc(b,x,y,z,r,style,n=16) {
  for(let i=0;i<n;i++) {
    const pt=j=>[x+r*Math.cos(j*2*Math.PI/n),y+r*Math.sin(j*2*Math.PI/n),z]
    b.tri([x,y,z],pt(i),pt(i+1),style)
  }
}

// The cut of the bouts follows the grain on both halves of the soundboard.
// A short endpin on the cello meets the plinth. The violins hang on pegs.
const bout=[[.074,0],[.216,.043],[.291,.132],[.307,.265],[.253,.383],
  [.229,.414],[.241,.452],[.167,.465],[.153,.55],[.175,.596],[.214,.603],
  [.199,.646],[.233,.73],[.218,.828],[.16,.898],[.074,.932]]
function strings(b,at,base,s,paint,near) {
  b.push(at,base,.61)
  if(!near) {
    for(const k of sides) {
      for(let i=0;i<bout.length-1;i++) {
        const [x,y]=bout[i],[u,v]=bout[i+1]
        const a=[k*x*s,y*s,0], c=[k*u*s,v*s,0]
        const first=[0,y*s,.045*s], last=[0,v*s,.045*s]
        const p=[k*x*s,y*s,-.095*s], q=[k*u*s,v*s,-.095*s]
        if(k>0) {
          b.quad(first,a,c,last,paint)
          b.quad(a,p,q,c,ebony)
        }else {
          b.quad(a,first,last,c,paint)
          b.quad(p,a,c,q,ebony)
        }
      }
    }
    b.box(0,1.127*s,0,.087*s,.656*s,.089*s,ebony)
    b.box(0,.241*s,.061*s,.071*s,.321*s,.051*s,ebony)
    b.box(0,.432*s,.067*s,.169*s,.041*s,.068*s,parchment)
    b.box(0,1.424*s,.013*s,.137*s,.211*s,.123*s,paint)
    if(s<1) b.rod([0,s*1.438,-.426],[0,s*1.438,.071],.042,brass,5)
    else b.box(0,-.131,.018,.021,.269,.026,iron)
  } else {
    for(const k of sides) {
      for(const y of [1.374,1.467]) {
        b.box(k*.088*s,y*s,.032*s,.074*s,.038*s,.044*s,ebony)
      }
      const dx=k*.125*s
      b.quad([dx,.345*s,.051*s],[dx+.028,.351*s,.051*s],
        [dx-.026*k+.022,.539*s,.051*s],[dx-.026*k,.55*s,.051*s],ebony)
      b.box(k*.147*s,.382*s,.047*s,.034*s,.055*s,.022*s,ebony)
    }
    for(let i=-1;i<=1;i++) face(b,i*.016*s,.915*s,.099*s,.0068,.971*s,inlay)
    b.beam([-.412*s,.144*s,.038],[.236*s,1.424*s,.059],.017,.025,brass)
  }
  b.pop()
}

function luthier(b,mode) {
  const near=mode==='near'
  strings(b,1.36,1.018,1.286,lacquer,near)
  for(let i=0;i<4;i++) {
    const u=[-1.06,-.123,2.93,3.86][i]
    strings(b,u,1.35+(i%2)*.21,.672,i%2?lacquer:{color:0xcc7b41,kind:'wood'},near)
  }
  if(near) {
    for(const x of [-.66,1.36,3.45]) {
      b.box(x,.914,.931,.307,.149,.064,brass)
      face(b,x,.917,.967,.248,.086,parchment)
      face(b,x,.936,.977,.201,.023,ebony)
      face(b,x,.901,.977,.114,.012,ebony)
    }
  }
}

function tapeShop(b,mode) {
  if(mode==='mid') {
    for(const k of sides) {
      const x=1.32+k*1.08
      b.quad([x-.98,.86,.207],[x-.58,.86,.207],[x+1.09,3.24,.207],[x+.63,3.24,.207],k<0?brass:lacquer)
    }
    for(let j=0;j<3;j++) {
      const x=j*1.64-.22
      disc(b,x,2.119,.31,.701,ebony,24)
      disc(b,x,2.119,.317,.251,[inlay,lacquer,{color:0x418b81}][j])
      disc(b,x,2.119,.331,.042,ebony,8)
    }
    b.box(1.35,.973,.746,5.982,.411,.51,iron)
    b.box(1.35,.819,.992,6,.142,.086,brass)
    for(let i=0;i<11;i++) b.box(-1.256+i*.52,1.259,.729,.441,.514,.23,parchment)
  } else if(mode==='labels') {
    for(let i=0;i<11;i++) face(b,-1.256+i*.52,1.316,.876,.444,.56,
      {color:i%2?0xaed6e9:0xffd6bd,kind:'paper'},bill((i*3+(i>>2))%4))
  } else {
    for(let i=0;i<3;i++) {
      const x=i*1.64-.22
      for(const k of sides) {
        const point=(a,r)=>[x+k*Math.cos(a)*r,2.119+k*Math.sin(a)*r,.328]
        for(let j=0;j<3;j++) {
          const r=.391+j*.117
          b.quad(point(.89,r),point(1.41,r),point(1.41,r+.016),point(.89,r+.016),iron)
        }
      }
    }
    for(let i=0;i<11;i++) {
      const x=-1.256+i*.52
      b.box(x,1.038,.984,.521,.062,.125,brass)
      face(b,x,.926,1.048,.203,.091,parchment)
    }
  }
}

function drums(b,mode) {
  const skins={color:0xd6b499,kind:'ceramic'}
  if(mode==='labels') {
    name(b,'DRUMS',1.45,1.321,1.005,.149,ebony)
  } else if(mode==='mid') {
    for(const [x,y,r] of [[1.45,1.248,.477],[1.217,1.955,.211],[1.725,1.998,.226]]) {
      const z=y<1.8?.963:.719
      b.rod([x,y,.23],[x,y,z],r,lacquer,14)
      disc(b,x,y,z+.011,r,brass)
      disc(b,x,y,z+.018,r-.044,skins)
    }
    for(const k of sides) {
      const x=1.45+k*.978
      b.rod([x,.77,.547],[x,1.473,.547],.033,iron,6)
      b.rod([x,1.328,.547],[x,1.576,.547],.329,lacquer,10)
      b.rod([x,1.55,.547],[x,1.597,.547],.34,brass,10)
      const u=x+k*.314,y=k>0?2.313:2.521
      b.rod([u,.775,.47],[u,y+.138,.47],.021,brass,6)
      b.rod([u,y,.47],[u,y+.088,.47],.363,inlay,12,.051)
    }
  } else {
    for(let i=0;i<8;i++) {
      const a=i*Math.PI*.25
      disc(b,1.45+Math.cos(a)*.419,1.248+Math.sin(a)*.419,.995,.019,iron,6)
    }
    for(const k of sides) {
      const x=1.45+k*1.292
      for(const t of sides) b.beam([x,1.11,.47],[x+t*.223,.78,.636],.019,.028,iron)
      b.beam([1.45,1.639,.54],[1.45+k*.28,1.84,.524],.047,.048,brass)
      b.box(1.45+k*.978,1.326,.554,.613,.052,.617,iron)
      for(let i=0;i<4;i++) {
        const z=.824+i*.031
        b.box(1.45+k*.978-.224+i*.153,1.445,z,.023,.219,.032,brass)
      }
      b.beam([1.45+k*1.481,.893,.648],[1.45+k*2.387,1.433,.648],.034,.042,brass)
      b.beam([1.45+k*2.223,.872,.648],[1.45+k*1.763,1.469,.648],.034,.042,brass)
      b.box(1.45+k*1.985,.874,.653,.79,.101,.137,ebony)
    }
  }
}

const trades={
  LUTHIER:[luthier,0x216366,0x602c3f,0xffc577],
  'SIDE B':[tapeShop,0x873849,0x364666,0x97f4eb],
  DRUMS:[drums,0x495064,0x693740,0xff9071]
}

export function arcade(p,m,side,offset,trade) {
  const f=m.faces[side]
  f.shopBlocks=[[offset-4.72,offset+4.72]]
  const [place,paint,wall,glow]=trades[trade]
  const sign={color:paint,kind:'paint'}, glowInk={color:glow,glow:-1.35}
  onFace(p,f,offset+1.317,grade+1.676,.552,6.706,3.352,1.104,false)
  onFace(p,f,offset-3.37,grade+1.676,.142,2.664,3.352,.284,false)
  onFace(p,f,offset,grade+3.792,.592,9.472,.88,1.184)
  if(trade!=='SIDE B') {
    const x=f.x+(offset+.95)*f.nz,z=f.z-(offset+.95)*f.nx
    p.light(x+f.nx*.721,grade+2.787,z+f.nz*.721,3.84,0xffb75f,.72)
    p.parkLife?.push({role:'wait',x:p.x+x+f.nx*1.953,z:p.z+z+f.nz*1.953,y:grade,yaw:f.yaw+Math.PI})
  }
  p.face(f,155,b=>{
    b.push(offset,grade)
    b.box(0,3.79,.592,9.461,.875,1.182,sign)
    b.box(0,4.176,.614,9.557,.138,1.263,brass)
    b.box(1.32,.396,.553,6.729,.791,1.098,sign)
    b.box(1.32,.794,.578,6.757,.093,1.177,brass)
    b.box(1.32,2.047,.081,6.653,2.557,.154,{kind:'cloth',color:wall})
    b.box(-3.371,1.657,.096,2.608,3.329,.268,ebony)
    for(const s of sides) {
      b.box(1.32+s*3.257,2.058,.588,.209,2.524,.961,sign)
      b.box(-3.371+s*.827,1.634,.261,.232,3.21,.147,brass)
    }
    b.pop()
  })
  p.face(f,129,b=>{
    b.push(offset,grade)
    name(b,trade,.456,3.771,1.222,.831,glowInk)
    face(b,-3.371,1.64,.254,1.526,2.883,{color:0xb4b9ce,glow:-.34,kind:'glass'},foyer)
    b.pop()
  },'orchestra')
  p.face(f,93,b=>{
    b.push(offset,grade)
    place(b,'mid')
    for(const x of [-1.125,1.34,3.738]) b.box(x,3.202,.569,.659,.142,.376,lamp)
    b.box(-3.371,2.514,.287,1.63,.137,.107,brass)
    b.box(-3.371,.29,.288,1.63,.333,.107,iron)
    b.pop()
  })
  p.face(f,49,b=>{
    b.push(offset,grade)
    place(b,'near')
    for(let i=0;i<11;i++) {
      const x=-1.634+i*.589
      b.box(x,2.037,.167,.048,2.481,.084,trade==='LUTHIER'?ebony:iron)
    }
    for(const s of sides) {
      b.box(1.32+s*1.138,2.05,1.073,.063,2.521,.08,brass)
      b.box(1.32+s*3.245,2.05,1.073,.117,2.532,.125,brass)
      b.box(s*3.354,3.769,1.213,1.715,.041,.079,brass)
    }
    b.box(-2.851,1.171,.348,.082,.611,.109,brass)
    b.box(-3.346,1.657,.289,.497,.258,.056,sign)
    face(b,-3.346,1.683,.327,.281,.031,inlay)
    face(b,-3.346,1.611,.327,.183,.015,parchment)
    for(let j=0;j<14;j++) b.box(-1.644+j*.464,.42,1.117,.052,.464,.044,brass)
    b.pop()
  })
  if(trade!=='LUTHIER') p.face(f,57,b=>{
    b.push(offset,grade)
    place(b,'labels')
    b.pop()
  },'orchestra')
}
