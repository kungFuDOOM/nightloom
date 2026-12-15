import {rng} from '../../batch.js'
import {signs,ink,iron,pine,rim,yellow,paper,flat,face} from './shop.js'
import {uv} from './paint.js'

const tins=[0xb95644,0x487583,0x4d5371,0xda9b47,0x95a9a4,0x8c444b,0x308583,0xc86949]
const quarter=Math.PI*.5
const ivory={kind:'paint',color:0xd7c9ae}
const h=2.6,d=2.45

// x, z, angle, number of twenty-foot bays, tiers (bottom first).
// The short rows let the gaps between the two aisles stay open on foot.
const stacks=[
  [11.1,-3.5,quarter,2,[0,1]],
  [14.05,-3.5,quarter,2,[4]],
  [20.3,5.3,0,2,[1,5,3]],
  [29.9,8.6,.014,1,[6]],
  [29.3,11.6,0,1,[5,4]],
  [26.1,14.8,-.11,1,[7]],
  [20.9,22.3,.02,1,[1,0]],
  [13.75,29.86,-.15,1,[6]],
  [-10.7,-3.5,-quarter,2,[5,3]],
  [-13.8,-3.5,-quarter,2,[2,0]],
  [-16.8,1,-quarter,1,[6]],
  [-24.6,8.5,0,2,[7,1]],
  [-23.6,11.45,-.015,2,[5,4,2]],
  [-27.3,14.7,.05,1,[6]],
  [-21,20.8,.064,1,[2,3]],
  [-10,30.6,-.08,1,[5]],
  // Hoisted clear of the pavement by the travelling carriage.
  [-6.35,22.9,0,1,[6],11.7]
]

function closedTin(b,w,tone) {
  const paint={color:tins[tone],kind:'paint'}
  for(const s of signs) {
    b.push(0,0,0,s>0?0:Math.PI)
    const panels=w>7?2:1
    for(let i=0;i<panels;i++) {
      const x=panels===1?0:(i-.5)*6.08
      face(b,x,0,d/2,6.08,h,paint,uv.ribs)
      if(s>0) flat(b,x,h/2,0,6.08,d,paint,uv.ribs)
    }
    b.push(0,0,0,quarter)
    face(b,0,0,w/2,d,h,{...paint,ao:.87},uv.doors)
    b.pop().pop()
  }
  b.quad([-w/2,-h/2,-d/2],[w/2,-h/2,-d/2],[w/2,-h/2,d/2],[-w/2,-h/2,d/2],
    {color:0x593d50,kind:'iron',ao:.66},uv.plate)
}

function cans({draw,solid,shade},row,seed) {
  function each(b,fn) {
    row.forEach(([x,z,angle,n,tones,lift=0],i)=>{
      const w=n*6.08
      b.push(x,lift,z,angle)
      tones.forEach((tone,j)=>{
        b.push(0,h*(j+.5),0)
        fn(b,w,tone,j,i+seed)
        b.pop()
      })
      b.pop()
    })
  }
  for(const [x,z,angle,n,tones,lift=0] of row) {
    const w=n*6.08,high=tones.length*h
    solid(x,high/2+lift,z,w,high,d,angle)
    if(!lift)shade(x,z,.82*w,2.15,.72,angle)
  }
  draw(Infinity,b=>each(b,closedTin),true)
  draw(164,b=>each(b,(b,w,tone,j,i)=>{
    for(const s of signs) {
      b.push(0,0,0,s>0?0:Math.PI)
      if((i+j+s)%4)face(b,w/2-.53,.64,d/2+.027,.48,.39,paper,uv.lading)
      if((i+j)%3===1)face(b,-w/2+.44,.94,d/2+.026,.51,.28,paper,uv.stripe)
      if((i===11&&j===1)||(i===6&&j===0)||(i===16)) {
        face(b,-.26,.06,d/2+.031,w-1.8,(w-1.8)/6,paper,uv.ocean)
      }
      b.push(0,0,0,quarter)
      if((i+j)%3!==1)face(b,.599,.484,w/2+.027,.419,.339,paper,uv.lading)
      if((i+s+j)%2)face(b,-.539,-.602,w/2+.027,.37,.19,paper,uv.stripe)
      b.pop().pop()
    }
  }),true)
  draw(79,b=>each(b,(b,w,tone,j,i)=>{
    const style={kind:'iron',color:tins[tone]}
    for(const s of signs) {
      b.push(0,0,0,s>0?0:Math.PI)
      b.box(0,h/2-.062,d/2,w,.126,.095,style)
      for(const a of signs) {
        const x=a*(w/2-.092)
        face(b,x,0,d/2+.016,.158,h-.21,style)
        face(b,x,h/2-.074,d/2+.059,.167,.092,rim)
        face(b,x,-h/2+.094,d/2+.029,.167,.17,ink)
        face(b,x*.41,-h/2+.117,d/2+.027,.33,.144,ink)
      }
      if((i+j)%2===0) {
        face(b,-w*.27,.76,d/2+.021,w*.13,.069,rim)
        face(b,-w*.29,.62,d/2+.021,w*.093,.041,rim)
      }
      b.push(0,0,0,quarter)
      for(const a of signs) {
        face(b,a*.88,.03,w/2+.03,.057,2.28,iron)
        face(b,a*.918,.03,w/2+.03,.021,2.28,rim)
        face(b,a*.856,-.35,w/2+.041,.348,.078,ink)
      }
      face(b,-.42,.664,w/2+.035,.286,.063,ivory)
      face(b,-.46,.561,w/2+.035,.212,.038,ivory)
      b.pop().pop()
    }
  }))
}

// Cable bobbins standing on end, left on the apron between shifts.
function spools({draw,solid,shade},group) {
  for(const [x,z,r] of group) {
    solid(x,r*.68,z,r*1.72,r*1.36,r*1.72)
    shade(x,z,r*2,r*2,.7)
  }
  draw(175,b=>{
    for(const [x,z,r] of group) {
      b.rod([x,0,z],[x,.12,z],r,pine,9)
      b.rod([x,.1,z],[x,1.25*r,z],r*.79,ink,9,r*.79,false)
      b.rod([x,1.36*r-.12,z],[x,1.36*r,z],r,pine,9)
      b.rod([x,1.36*r,z],[x,1.36*r+.017,z],.2*r,ink,7)
    }
  })
  draw(68,b=>{
    for(const [x,z,r] of group) {
      for(let i=0;i<5;i++) {
        const y=(.22+i*.2)*r
        b.rod([x,y,z],[x,y+.044,z],r*.809,i===3?yellow:iron,9,r*.809,false)
      }
      for(const a of signs)flat(b,x+a*r*.55,r*1.36+.021,z,.5*r,.039,ink)
    }
  })
}

// Timber packs waiting beside the siding. Two slings cinch the tarpaulin
// against the square ends, leaving a softer fold between the buckles.
function landing({draw,solid,shade}) {
  const packs=[[22.6,-.67,-.12,0x497986],[-21.5,.4,1.51,0x7b485b],[-24.3,-.59,1.46,0x9b7358]]
  for(const [x,z,a] of packs) {
    solid(x,.52,z,2.91,1.04,1.25,a)
    shade(x,z,2.41,1.22,.72,a)
  }
  draw(169,b=>{
    for(const [x,z,a,color] of packs) {
      b.push(x,0,z,a)
      const cloth={kind:'cloth',color}
      b.box(0,.139,0,2.96,.16,1.29,pine)
      b.box(0,.481,0,2.78,.524,1.17,ivory)
      for(const k of signs) {
        b.push(0,0,0,k===1?0:Math.PI)
        face(b,0,.75,.606,2.849,.472,cloth)
        b.quad([-1.425,.986,.606],[1.425,.986,.606],[1.328,1.068,.55],[-1.328,1.068,.55],cloth)
        b.quad([1.425,.492,.606],[1.425,.492,-.606],[1.425,.986,-.606],[1.425,.986,.606],cloth)
        b.quad([1.425,.986,.606],[1.425,.986,-.606],[1.328,1.068,-.55],[1.328,1.068,.55],cloth)
        b.pop()
      }
      flat(b,0,1.068,0,2.656,1.1,cloth)
      b.pop()
    }
  })
  draw(79,b=>{
    for(const [x,z,a,color] of packs) {
      b.push(x,0,z,a)
      const cloth={kind:'cloth',color}
      for(const k of signs) {
        b.push(0,0,0,k===1?0:Math.PI)
        b.box(1.09,.051,0,.218,.102,1.22,ink)
        for(let j=0;j<3;j++)face(b,0,.263+j*.107,.594,2.745,.023,pine)
        for(const s of signs) {
          const u=s*.978
          face(b,u,.55,.626,.076,.92,ink)
          face(b,u,.39,.634,.117,.121,yellow)
          b.tri([u-.126,.515,.616],[u+.118,.922,.616],[u-.322,.452,.616],cloth)
          b.tri([u,.512,.617],[u+.398,.516,.617],[u,.867,.617],{...cloth,ao:.62})
        }
        b.box(.975,1.064,0,.081,.041,1.223,ink)
        b.box(.975,1.014,.594,.08,.113,.071,ink)
        b.box(-.975,1.014,.594,.08,.113,.071,ink)
        b.pop()
      }
      b.pop()
    }
  })
  draw(68,b=>{
    for(const [x,z,a] of packs) {
      b.push(x,0,z,a)
      face(b,-.273,.764,.633,.329,.267,paper,uv.lading)
      b.pop()
    }
  },true)
}

export function freight(yard) {
  const r=rng(7392)
  cans(yard,stacks.slice(0,8),0)
  cans(yard,stacks.slice(8),8)
  landing(yard)
  spools(yard,[[10.7,13.5,1.12],[13.1,11.7,.85],[-10.2,15.8,1.02],[-12.2,14.55,.84]])
  yard.draw(136,b=>{
    for(const side of signs) {
      b.push(18.4*side,0,12.8,side*quarter)
      for(const x of [-4.8,3.7])flat(b,x,.019,-.6,.166,18.6,{color:0xc5884b,kind:'paint'})
      for(let i=0;i<8;i++)flat(b,.44,.022,i*2.27-8.7,.11,1.34,rim)
      b.pop()
      for(let i=0;i<14;i++) {
        const z=20.99+i*.38
        const x=side*(9+r()*.41)
        flat(b,x,.019,z,3.2,.19,{kind:'paint',color:0x97654d})
      }
    }
  })
}
