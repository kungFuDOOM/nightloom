import {frontage,marketArt} from '../market.js'
import {metal,ink,iron,alloy,pewter,brass,copper,shell,lamp,sides,floor,flat,sill,coping,fold} from './metal.js'

const granite = {color:0xa09189,kind:'stone'}
const satin = metal(0x665460)
const cloud = metal(0xffc197,-.95)

function base(kit,f,index) {
  const l=-f.width/2, r=-l, shop=index!==0
  const cols=Math.round(f.width/2)
  kit.wall({...f,top:2.95,base:-13.05,type:'glass',cols,rows:4,
    xFill:.84,yFill:.73,color:0x96a0a4})
  kit.face(f,Infinity,b=>{
    flat(b,l,r,-19.28,-13.05,0,ink)
    flat(b,l,r,-14.47,-13.04,.065,iron)
    coping(b,r,2.95,1.04,.47,granite,pewter)
    flat(b,l,r,1.47,1.91,.135,ink)
    for(const x of [l+.72,r-.72]) {
      flat(b,x-.73,x+.73,-14.44,1.82,.135,granite)
      fold(b,x,-14.4,x,1.93,.94,.41,pewter,alloy)
    }
  })
  kit.face(f,258,b=>{
    sill(b,l,r,-14.01,.42,.38,brass,copper)
    flat(b,l,r,-13.36,-13.14,.195,pewter)
    flat(b,l,r,1.56,1.75,.237,cloud)
    if(shop) coping(b,r,3.133,.183,.191,pewter,alloy,-.24)
    else for(const [a,c] of [[l-.191,-10.87],[12.87,r+.191]]) {
      sill(b,a,c,3.133,.183,.191,pewter,alloy,-.24)
      flat(b,c,a,2.95,3.133,-.24,iron)
    }
    for(let j=2;j<cols;j+=2) {
      const x=l+2*j
      fold(b,x,-13.94,x,1.92,.62,.31,j%4?pewter:brass,j%4?alloy:copper)
    }
    if(!shop) for(const x of [-8,9]) {
      fold(b,x,-19.04,x,2.95,.92,.5,brass,copper)
      const u=x+Math.sign(x)*.76
      fold(b,u,-19.04,u,2.95,.36,.32,pewter,alloy)
    }
  })
  kit.face(f,103,b=>{
    for (let j=1;j<cols;j+=2) {
      const x=l+j*2
      fold(b,x,-13.2,x,1.92,.194,.124,iron,pewter)
    }
    sill(b,l,r,-13.89,.092,.316,alloy)
    for (const y of [-9.05,-5.05,-1.05]) {
      flat(b,l,r,y-.146,y+.08,.086,iron)
      flat(b,l,r,y+.063,y+.111,.104,alloy)
    }
    if(!shop) {
      for(let j=0;j<=cols;j++) {
        const x=l+2*j
        if (x<-8||x>9) fold(b,x,-19.06,x,-14.4,.31,.24,iron,brass)
      }
      sill(b,l,r,-18.59,.46,.278,iron,pewter)
    }
  })
}

// Raised numerals on the bronze transom above the two pairs of doors.
function address(b) {
  const strokes=[
    [[0,.52],[.035,.63],[.13,.69],[.3,.69],[.39,.62],[.39,.46],[.015,.024],[.428,.024]],
    [[.391,.69],[.05,.69],[.04,.411],[.31,.411],[.4,.312],[.4,.123],[.31,.025],[.094,.025],[.012,.09]],
    [[0,.625],[0,.69],[.413,.69],[.096,.012]]
  ]
  for(const [i,digit] of strokes.entries()) {
    const x=(i-1)*.77-.204, y=-14.934
    for(let j=1;j<digit.length;j++) {
      const [x0,y0]=digit[j-1], [x1,y1]=digit[j]
      fold(b,x+x0,y+y0,x+x1,y+y1,.069,.502,lamp,shell,.417)
    }
  }
}

// At street level each picture window spans several sheets of glass.
// Keep the room scale continuous behind the projecting bronze mullions.
function showcase(kit,f) {
  const {glass}=marketArt(kit)
  const glazing=[
    [-28.47,-20.52,19,0xb8d2da,.41],
    [-20.48,-14.52,6,0xffdcc3,.65],
    [-14.48,-8.54,19,0x9ea0bc,.29],
    [-8.31,-3.54,18,0xf5e4d4,.82],
    [-2.93,2.93,12,0xd4cce0,.62],
    [3.54,8.31,14,0xf1d2c1,.73],
    [8.61,13.45,19,0xadc4d1,.41],
    [13.54,21.48,13,0xc4d5d3,.68],
    [21.55,27.43,7,0xe6c8d1,.56]
  ]
  kit.face(f,Infinity,b=>{
    for(const [l,r,tile,color,glow] of glazing) {
      const doors=tile===12, y=doors?-18.77:-18.613
      const h=doors?-15.393:-14.543, z=doors?.368:.069
      b.quad([l,y,z],[r,y,z],[r,h,z],[l,h,z],{kind:'glass',color,glow},glass[tile])
    }
  },'market')
}

function lobby(kit,canopy) {
  // Coordinates in the entrance plane. The front of the canopy picks up
  // the line of the plaza inlay below it.
  const [x0,x1,z0,z1,y0,y1]=canopy
  const w=x1-x0,d=z1-z0
  const entrance={x:(x0+x1)*.5,z:z1,yaw:Math.PI}
  showcase(kit,entrance)
  kit.ctx.light(entrance.x,-15.44,349,5.75,0xff995e,.97)
  kit.face(entrance,Infinity,b=>{
    b.box(0,(y0+y1)*.5,d*.5,w,y1-y0,d,satin)
    flat(b,-w/2,w/2,y0+.21,y1,d+.075,copper)
    flat(b,-3.38,3.38,-19.06,y0,.32,ink)
    flat(b,-3.55,3.55,-15.32,-14,.42,satin)
  })
  kit.face(entrance,225,b=>{
    for (const s of [-1,1]) {
      const x=6.91*s
      b.box(x,-8.146,.156,.39,1.11,.299,iron)
      b.box(x,y1+.087,5.46,.41,.174,.58,brass)
      b.beam([x,y1,5.46],[x,-7.8,.13],.118,.118,pewter)
      b.beam([x,y1,5.46],[x,-8.4,.13],.084,.084,copper)
    }
    flat(b,-8,8,y0+.13,y0+.2,d+.11,lamp)
    floor(b,-7.8,7.8,5.84,.065,y0-.04,brass)
    for (const x of [-6,-3,0,3,6]) floor(b,x-.083,x+.083,5.41,.08,y0-.083,lamp)
    for(const x of [-3.36,3.36]) fold(b,x,-19.035,x,y0,.58,.71,copper,brass,.32)
    flat(b,-2.94,2.94,-15.36,-15.16,.47,lamp)
  })
  kit.face(entrance,76,b=>{
    for(let i=-15;i<=15;i++) {
      const x=i*.5
      floor(b,x-.049,x+.049,5.67,.35,y0-.062,satin)
    }
    address(b)
    for(let j=0;j<4;j++) {
      const l=-2.9+j*1.45,r=l+1.45
      flat(b,l+.04,r-.036,-18.98,-18.74,.39,brass)
      flat(b,l+.04,r-.036,-17.44,-17.367,.399,alloy)
      const x=j%2===0?r-.22:l+.22
      b.box(x,-17.484,.45,.048,1.39,.096,copper)
      flat(b,l+.04,r-.04,-16.121,-16.045,.406,pewter)
      for(let k=0;k<6;k++){
        const u=l+.18+k*.21
        flat(b,u-.017,u+.017,-17.24,-17.213,.408,alloy)
      }
    }
    for(let i=-2;i<=2;i++) {
      const x=i*1.45
      b.box(x,-17.21,.4,.076,3.69,.085,pewter)
    }
  })
}

export function arcade(kit,podium,canopy) {
  for(const [i,f] of sides(podium).entries()) {
    f.seed=2267+i*1357
    base(kit,f,i)
    if(i) frontage(kit,f,'exchange',i===2?'lobby':'shop')
  }
  kit.draw(Infinity,b=>floor(b,230,286,351,395,podium[5],{color:0x7f838b,kind:'stone'}),'decks')
  lobby(kit,canopy)
}
