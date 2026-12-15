import { rng } from '../../batch.js'
import { uv } from './atlas.js'
import { tau, place, plate, trunk, disc } from './ground.js'

// Bark, shaded boughs, middle plane, illuminated tips.
const palettes=[
  [0x735348,0x8c3842,0xd35a39,0xff9844],
  [0x6b5552,0xa75d3d,0xe5923f,0xffcd5a],
  [0x574552,0x7e2c48,0xab3e4a,0xf76857],
  [0x5e5251,0x776242,0xafad42,0xe4cc59],
  [0x715249,0x56654a,0x818750,0xc6be69],
  [0x664955,0x803f50,0xb57063,0xf29877]
]

function spray(b,x,y,z,a,w,h,slope,color,tag='spray',ao=1) {
  const sh={color,kind:'leaf',ao,glow:.044}
  const dx=Math.cos(a)*w/2,dz=-Math.sin(a)*w/2
  const sx=Math.sin(a)*slope/2,sz=Math.cos(a)*slope/2
  b.quad([x-dx-sx,y-h/2,z-dz-sz],[x+dx-sx,y-h/2,z+dz-sz],
    [x+dx+sx,y+h/2,z+dz+sz],[x-dx+sx,y+h/2,z-dz+sz],sh,uv[tag])
}

function cluster(b,x,z,h,i,seed) {
  const r=rng(seed), [,deep,leaf,hot]=palettes[i]
  const radius=.342*h, spin=tau*r()
  // The outermost sprays lean away from the stem. Break the crown into
  // overlapping tufts so it has a rounded silhouette from above as well.
  for(let j=0;j<7;j++){
    const a=spin+j*2.399, d=radius*(.47+r()*.33)
    const u=x+d*Math.sin(a),v=z+d*Math.cos(a), y=(.59+.25*r())*h
    const color = j===3||j===5||y>.8*h?hot:j===1?deep:leaf
    spray(b,u,y,v,a,h*(.38+.22*r()),h*(.34+.11*r()),.18*h,color)
  }
  for(let j=0;j<6;j++) {
    const a=spin+j*tau/6, d=h*(.097+.074*r())
    spray(b,x+d*Math.sin(a),h*(.82+.109*r()),z+d*Math.cos(a),a,.363*h,.188*h,-.286*h,j%2?leaf:hot)
  }
}

function branches(b,x,z,h,i,seed){
  const r=rng(seed), [bark]=palettes[i]
  const wood={color:bark,kind:'wood'}
  const a0=r()*tau
  for(let j=0;j<5;j++) {
    const a=a0+j*2.399
    const y=h*(.26+j*.044), t=h*(.51+r()*.15)
    const d=h*(.107+.07*r()), f=h*(.231+r()*.056)
    const joint=[x+d*Math.sin(a),t,z+d*Math.cos(a)]
    const tip=[x+f*Math.sin(a+.16),h*(.63+.153*r()),z+f*Math.cos(a+.16)]
    const u=h*.174
    const side=[joint[0]+u*Math.cos(a),t+.135*h,joint[2]-u*Math.sin(a)]
    b.rod([x,y,z],joint,h*.0086,wood,4,h*.005,false)
    b.rod(joint,tip,h*.0054,wood,3,.014,false)
    b.rod(joint,side,h*.0041,wood,3,.009,false)
  }
  // A few long checks and pale streaks of flaked bark.
  for(let k=0;k<7;k++) {
    const a=a0+tau*k/7,w=h*.0187, u=Math.sin(a),v=Math.cos(a)
    const f=h*(.08+.22*r())
    b.tri([x+u*w-v*.042,.19,z+v*w+u*.042],[x+u*w+v*.061,.06,z+v*w-u*.061],
      [x+.7*w*u,f,z+.7*w*v],{color:k%2?0x3f3143:0x946756,kind:'wood'})
  }
}
function litter(b,x,z,h,i,seed) {
  const r=rng(seed),colors=palettes[i]
  for(let j=0;j<24;j++){
    const a=tau*r(), d=.54+r()*Math.min(h*.245,3)
    const u=x+d*Math.sin(a)+.37,v=z+d*Math.cos(a)
    const s=.055+r()*.102,k=tau*r(), dx=s*Math.cos(k),dz=s*Math.sin(k)
    const color={kind:'leaf',color:colors[1+j%3],ao:.67+r()*.35}
    b.quad([u-dx,.078,v-dz],[u+dz*.55,.091,v-dx*.53],[u+dx,.077+r()*.046,v+dz],[u-dz*.47,.072,v+dx*.62],color)
  }
}

export function grove(p,sites) {
  for(const [x,z,h] of sites) trunk(p,x,z,Math.max(.14,.0158*h),.54*h)
  place(p,Infinity,0,0,0,b=>{
    for(const [x,z,h,i] of sites) b.rod([x,0,z],[x,.63*h,z],.019*h,
      {color:palettes[i][0],kind:'wood'},4,.005*h,false)
  })
  plate(p,Infinity,0,0,0,b=>{
    for(const [x,z,h,i] of sites){
      const a=(x+z)*2.11
      spray(b,x,.7*h,z,a,.902*h,.754*h,h*.14,palettes[i][2],'tree')
      spray(b,x,.723*h,z,a+1.591,.888*h,.743*h,-h*.17,palettes[i][2],'tree')
    }
  })
  plate(p,214,0,0,0,b=>{
    sites.forEach(([x,z,h,i],j)=>cluster(b,x,z,h,i,p.seed+j*1163))
  })
  plate(p,125,0,0,0,b=>{
    const r=rng(p.seed+919)
    for(const [x,z] of sites){
      for(let j=0;j<6;j++){
        const a=j*2.399,d=.46+r()*.77
        spray(b,x+d*Math.sin(a),.32,z+d*Math.cos(a),a,1.53,.43+.24*r(),.4,
          j%4?0x88934c:0xcba654,j%4?'fern':'flowers')
      }
    }
  })
  place(p,110,0,0,0,b=>{
    sites.forEach(([x,z,h,i],j)=>{
      const seed=p.seed+j*1163
      branches(b,x,z,h,i,seed)
      disc(b,x,.071,z,h*.079,0x5e433e,9)
    })
  })
  place(p,47,0,0,0,b=>{
    sites.forEach(([x,z,h,i],j)=>litter(b,x,z,h,i,p.seed+j*1613))
  })
  plate(p,78,0,0,0,b=>{
    const random=rng(p.seed+9934)
    for(const [x,z,h,i] of sites)for(let j=0;j<3;j++){
      const t=tau*random(), d=h*(.105+random()*.16), r=.056+random()*.047
      const y=h*(.58+.271*random())
      b.push(x+Math.sin(t)*d,0,z+Math.cos(t)*d,t)
      b.quad([-r,y,0],[0,y,.608*r],[r,y,0],[.016,y,-.62*r],
        {kind:'leaf',color:palettes[i][j%2?2:3],glow:.285,ao:.76+.39*random()},uv.meadow)
      b.pop()
    }
  })
}
