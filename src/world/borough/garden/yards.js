import { rng } from '../../batch.js'
import { shopfront } from '../letter.js'
import { bone, brass, bronze, curb, deep, glaze, lamp, mix, panel, paving, sides } from './parcel.js'

const brick = {kind:'brick',color:0x914e46}
const oak = {kind:'wood',color:0xad7755}
const pine = {kind:'wood',color:0xc39164}
const ink = {kind:'iron',color:0x393646}
const black = {kind:'tar',color:0x30293a}
const leaf = [0x687e46,0xb17434,0xc94f2b,0xe09031,0x896838,0x485e48,0x647854]
const cloth = [0xe5ac6c,0xe1d3b7,0x3b5578,0xfcdbb2,0x9f494d,0x7594a0,0xbd5f43]

// Local +Z is along the lane. Keep the collider and drawing frames
// together so a table remains in the same place on either street axis.
function place(p,x,z,yaw) {
  const sin=Math.sin(yaw), cos=Math.cos(yaw)
  return {
    solid(u,y,v,w,h,d,extra) {
      p.solid(x+u*cos+v*sin,curb+y,z+v*cos-u*sin,w,h,d,
        {grip:false,roof:false,yaw,...extra})
    },
    shade(u,v,w,d) {
      p.contact(x+u*cos+v*sin,curb+.077,z+v*cos-u*sin,w,d,.58,yaw)
    },
    light(u,y,v,r) {
      p.light(x+u*cos+v*sin,curb+y,z+v*cos-u*sin,r,0xffae59,.97)
    },
    wall(u,v,y) {
      const a=x+u*cos+v*sin,c=z+v*cos-u*sin
      for(const m of p.masses)if(m.ground&&m.top>curb+y){
        for(const f of m.faces){
          const dx=a-f.x,dz=c-f.z
          if((f.nx*cos-f.nz*sin)*Math.sign(u)>-.96)continue
          if(Math.abs(dx*f.nx+dz*f.nz)<.16&&Math.abs(dx*f.nz-dz*f.nx)<f.width*.5-.21)return true
        }
      }
      return false
    },
    draw(range,fn,layer) {
      p.draw(range,b=>{
        b.push(x,curb,z,yaw)
        fn(b)
        b.pop()
      },layer)
    }
  }
}

// Small enclosed overhead passages between buildings of the same works.
// The glass is set behind the truss to carry the shadows of its diagonals.
export function link(p,left,z,w,d,y,h) {
  const x=left+w/2, top=y+h, n=Math.max(3,Math.round(w/2.4))
  p.solid(x,y+h*.5,z,w,h,d)
  p.draw(Infinity,b=>{
    b.box(x,y+h*.5,z,w,h,d,{kind:'glass',color:0x486471,glow:-.17})
  })
  p.draw(125,b=>{
    b.box(x,y+.13,z,w,.53,d+.52,deep)
    b.box(x,y+.62,z,w,.47,d+.12,brick)
    b.box(x,top-.14,z,w,.34,d+.37,glaze)
    for(const s of sides) {
      b.push(x,y,z+s*d*.5,s<0?Math.PI:0)
      const pitch=w/n
      for(let i=0;i<n;i++){
        const a=i*pitch-w*.5, v=a+pitch
        panel(b,a+pitch*.5,h-.85,.067,pitch-.083,.81,
          {kind:'glass',color:i%3===2?0xe4ad6e:0x87a3aa,glow:i%3===2?-.91:-.26})
        b.box(a+.091,h*.52,.097,.16,h-.4,.28,deep)
        b.beam([a+.12,i%2?h-.29:.49,.18],[v-.08,i%2?.49:h-.29,.18],.161,.248,glaze)
      }
      b.box(0,.85,.14,w,.18,.32,bronze)
      b.box(0,h-1.3,.136,w,.092,.28,deep)
      b.pop()
    }
  })
  // The warehouse links still hold packing stock. The two wider passages
  // have glass-enclosed waiting rooms and a warm reflection in the ceiling.
  if(p.letterAtlas) {
    const lobby=w>8, seed=p.seed
    const art=Array.from({length:n},(_,i)=>shopfront({seed},i,seed+1581*i,
      lobby?'office':'mill','garden').quiet)
    p.draw(70,b=>{
      for(const s of sides) {
        b.push(x,y,z+s*d*.5,s<0?Math.PI:0)
        for(let i=0;i<n;i++){
          const u=i*w/n-w*.5, a=u+.157,c=u+w/n-.035
          const tint={kind:'paper',color:lobby?0xd9e5ea:0xb1c2cd,glow:lobby?.43:.21}
          b.quad([a,.88,.058],[c,.88,.058],[c,h-1.31,.058],[a,h-1.31,.058],
            tint,art[s<0?i:n-i-1])
        }
        b.pop()
      }
    },'letter')
  }
  p.draw(70,b=>{
    b.push(x,y,z)
    for(let i=0;i<n;i++){
      const a=(i+.5)*w/n-w/2
      b.box(a,-.17,0,.16,.19,d+.32,ink)
      b.box(a,h+.035,0,.08,.13,d,bronze)
      if(i%2) b.box(a,-.282,0,.21,.07,1.29,lamp)
    }
    for(const s of sides) {
      b.push(0,0,s*d*.5,s<0?Math.PI:0)
      for(let i=0;i<n;i++){
        const a=i*w/n-w*.5+.091
        b.box(a,h*.5,.27,.055,h-.99,.1,brass)
        for(const v of [.85,h-1.3]) b.box(a,v,.335,.26,.25,.056,bronze)
      }
      b.pop()
    }
    b.pop()
  })
}

function cord(b,tension,w,n,hook) {
  const pt=t=>[(t-.5)*w,-4*t*(1-t)*tension,.037*Math.sin(3*t)]
  for(let i=0;i<n;i++){
    const a=pt(i/n), d=pt((i+1)/n)
    b.quad(a,d,[d[0],d[1]-.025,d[2]],[a[0],a[1]-.025,a[2]],ink)
    hook(pt,(i+.5)/n)
  }
}

// Laundry follows the curve of the clothesline. Different parts of
// the same shirt catch different light where the wind lifts a corner.
function washing(b,w,seed) {
  const rand=rng(seed)
  cord(b,.38+rand()*.55,w,Math.max(5,Math.floor(w/.97)),(pt,t)=>{
    if(rand()<.23)return
    const breadth=.29+rand()*.16, style=Math.floor(4*rand())
    const tint=cloth[Math.floor(rand()*cloth.length)]
    const garment={kind:'cloth',color:tint}, hem={kind:'cloth',color:mix(tint,0xffdcaf,.47)}
    const l=pt(t-breadth/w),r=pt(t+breadth/w)
    const h=style===1?1.16:style===2?.72:.61+rand()*.54
    const roll=.17+rand()*.44
    const point=u=>[l[0]+(r[0]-l[0])*u+.15,l[1]*(1-u)+r[1]*u-h+.047*Math.sin(13*u),roll+Math.sin(9*u)*.088]
    if(style===1) {
      const k=pt(t)
      b.quad(l,k,point(.42),point(.035),garment)
      b.quad(k,r,point(.95),point(.65),garment)
    }else{
      const k=pt(t)
      b.quad(l,k,point(.5),point(0),garment)
      b.quad(k,r,point(1),point(.5),garment)
      if(style===2){
        for(const [edge,u,s] of [[l,0,-1],[r,1,1]]) {
          const v=point(u)
          b.quad(edge,[edge[0]+s*.29,edge[1]-.082,edge[2]+.056],
            [edge[0]+s*.22,edge[1]-.34,edge[2]+.15],
            [(edge[0]+v[0])/2,(edge[1]+v[1])/2,(edge[2]+v[2])/2],garment)
        }
      }else if(style===0){
        const u=point(0), v=point(1)
        b.quad([u[0],u[1]+.04,u[2]+.051],[v[0],v[1]+.04,v[2]+.051],
          [v[0],v[1]+.11,v[2]+.028],[u[0],u[1]+.11,u[2]+.028],hem)
      }
    }
    for(const q of [l,r])panel(b,q[0],q[1],q[2]+.02,.044,.11,pine)
  })
}

function festoon(b,w,seed) {
  const rand=rng(seed)
  cord(b,.38+rand()*.54,w,Math.floor(w/.73),(pt,t)=>{
    const [x,y,z]=pt(t)
    b.box(x,y-.085,z,.067,.168,.062,ink)
    const bulb=rand()<.1?glaze:lamp
    b.rod([x,y-.16,z],[x,y-.33,z],.052,bulb,5,.107)
  })
}

function streaks(b,width,length,seed,works) {
  const rand=rng(seed)
  const bed={kind:works?'asphalt':'stone',color:works?0x625664:0x927e78}
  paving(b,0,.021,length/2,width-.06,length,bed)
  for (const s of sides) {
    paving(b,s*(width*.5-.32),.052,length*.5,.56,length-.18,{kind:'stone',color:0x665360})
    paving(b,s*(width*.5-.61),.058,length*.5,.087,length-.18,black)
    if(works) {
      paving(b,s*.74,.061,length*.5,.17,length,ink)
      paving(b,s*.74,.09,length*.5,.073,length,{kind:'zinc',color:0x939094})
    }
  }
  for(let j=0; j<length/3; j++) {
    const z=1.3+rand()*(length-2.8), x=(rand()-.5)*(width-2.3), d=rand()*.63+.17
    const wet={kind:'asphalt',color:mix(0x615667,bed.color,rand()*.4)}
    b.quad([x-.38,.047,z],[x+.65,.047,z-.24],[x+.29,.047,z+d],[x-.56,.047,z+d*.97],wet)
  }
  const seam={kind:'tar',color:works?0x423642:0x63505b}
  const n=Math.ceil(length/(works?3.74:2.19)),pitch=length/n
  for(let i=1;i<n;i++){
    const z=i*pitch
    paving(b,0,.042,z,width-.41,.036,seam)
    if(!works)paving(b,-.44,.041,z-pitch*.5,.035,pitch,seam)
    else for(const s of sides) {
      paving(b,s*.74,.073,z,.34,.285,black)
      for(const k of sides)paving(b,s*.74+k*.127,.084,z,.047,.093,bronze)
    }
  }
  if(works) {
    // The old rail tracks are flush with the road. At the mouths,
    // broad plates and a broken yellow line mark the unload zones.
    const yellow={kind:'paint',color:0xd19859}
    for(const z of [.49,length-.49]){
      paving(b,0,.052,z,2.093,.737,ink)
      for(let j=0;j<8;j++){
        const a=(j-3.5)*.231
        b.quad([a-.107,.067,z-.234],[a-.033,.067,z-.234],
          [a+.103,.067,z+.234],[a+.028,.067,z+.234],yellow)
      }
    }
    for(let j=0;j<length/1.38-1;j++){
      const u=1.13+(j%4)*.006
      for(const s of sides)paving(b,s*u,.058,1.21+1.38*j,.068,.87*rand()+.231,yellow)
    }
  }
}

// Enamel lamps use the same colour as the old freight sheds. Their
// short angle brackets clamp to the brick above the service doors.
function serviceLamp(b,x,z,side,works) {
  b.push(x,works?3.48:3.07,z,-side*Math.PI/2)
  b.box(0,0,.108,.19,.55,.247,ink)
  b.box(0,.18,.478,.083,.09,.785,deep)
  b.beam([0,-.211,.18],[0,.17,.69],.059,.06,deep)
  b.rod([0,-.194,.824],[0,.213,.824],.068,bronze,5)
  if(works){
    b.rod([0,-.307,.824],[0,-.132,.824],.352,glaze,8,.125)
    b.rod([0,-.332,.824],[0,-.311,.824],.346,brass,8)
    b.rod([0,-.48,.824],[0,-.331,.824],.079,lamp,6,.146)
  }else{
    b.box(0,-.29,.824,.262,.399,.265,lamp)
    b.box(0,-.051,.824,.37,.12,.363,glaze)
    b.box(0,-.521,.824,.293,.081,.3,ink)
    for(const s of sides)for(const t of sides)b.box(s*.127,-.296,.824+t*.13,.036,.422,.036,deep)
  }
  b.pop()
}

function seedlings(b,x,z,side,seed) {
  const rand=rng(seed)
  b.push(x,.069,z,-side*Math.PI/2)
  for(let j=-1;j<=1;j++){
    const a=j*.438,h=.15+rand()*.127
    const tint=j===0?glaze:brick
    b.rod([a,0,.025],[a,h,.025],.134,tint,7,.172)
    b.rod([a,h-.04,.025],[a,h+.016,.025],.189,tint,7)
    b.rod([a,h+.017,.025],[a,h+.021,.025],.15,black,7)
    for(let i=0;i<11;i++){
      const t=i*2.41, d=.063+rand()*.135,r=h+.12+rand()*.21
      const u=a+Math.sin(t)*d,v=.025+Math.cos(t)*d
      b.tri([a,h,.025],[u-.031,r,v-.06],[u+.057,r-.058,v+.052],
        {kind:'leaf',color:i%3?0x4b7156:0x979448})
    }
  }
  b.pop()
}

function grate(b,x,z) {
  b.push(x,.088,z)
  paving(b,0,0,0,.36,.75,black)
  for(let j=-5;j<=5;j++) paving(b,0,.017,j*.063,.34,.022,deep)
  b.pop()
}

// A pallet of recently fired bowls. Waxed-paper cartons and narrow
// softwood crates are banded for the trip down to the freight sheds.
function pallet(b,x,z,seed,fine) {
  const rand=rng(seed)
  b.push(x,.083,z)
  if (!fine) {
    b.box(0,.094,0,1.23,.212,1.8,oak)
    paving(b,0,.018,0,1.56,2.11,black)
  }else{
    for(const s of sides)for(const k of sides)panel(b,k*.267,.088,s*.913,.277,.106,ink)
  }
  for(let i=0;i<4;i++){
    const u=(i%2-.5)*.57, v=(Math.floor(i/2)-.5)*.86, h=.47+rand()*.32
    b.push(u,.204,v,rand()*.084-.042)
    const tone=rand()>.5?pine:oak
    if(!fine){
      b.box(0,h*.5,0,.528,h,.81,tone)
      if(i!==3){
        for(const s of sides)b.box(0,h*.5,s*.24,.548,h+.022,.052,deep)
        for(const s of sides)panel(b,.041,h*.59,s*.427,.231,.154,bone)
      }else{
        const tint=rand()>.5?glaze:brick
        for(let j=0;j<4;j++) {
          b.rod([0,h+j*.067,0],[0,h+j*.067+.116,0],.133,tint,9,.219)
        }
        b.rod([0,h+.314,0],[0,h+.327,0],.183,deep,9)
      }
    }else{
      for(const s of sides){
        b.box(s*.247,h-.043,0,.08,.087,.844,pine)
        for(const k of sides){
          b.box(k*.225,h*.5,s*.423,.063,h,.046,pine)
          if(i!==3)panel(b,.041,h*.59+.028*k,s*.453,.146,.015,ink)
        }
        for(let j=0;j<3;j++){
          panel(b,0,(j+1)*h/4,s*.416,.51,.013,bronze)
          b.quad([s*.27,(j+1)*h/4,-.38],[s*.27,(j+1)*h/4,.38],
            [s*.27,(j+1)*h/4+.012,.38],[s*.27,(j+1)*h/4+.012,-.38],bronze)
        }
      }
    }
    b.pop()
  }
  b.pop()
}

function umbrella(b,x,z,colour,shade) {
  b.push(x,.064,z)
  const paint={kind:'cloth',color:colour}
  if(shade){
    const radius=1.33
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,c=(i+1)*Math.PI/5
      const u=[Math.sin(a)*radius,2.26,Math.cos(a)*radius]
      const v=[Math.sin(c)*radius,2.26,Math.cos(c)*radius]
      const tone=i%2 ? paint : {kind:'cloth',color:mix(colour,0xf1d9a8,.47)}
      b.tri([0,2.83,0],u,v,tone)
      b.quad(u,v,[v[0],2.11,v[2]],[u[0],2.11,u[2]],tone)
      b.tri([u[0],2.11,u[2]],[v[0],2.11,v[2]],
        [(u[0]+v[0])*.5,2.02,(u[2]+v[2])*.5],tone)
    }
    b.rod([0,.08,0],[0,2.93,0],.04,bronze,6)
  }
  b.rod([0,.013,0],[0,.71,0],.087,deep,5)
  b.rod([0,.705,0],[0,.779,0],.512,bone,9)
  for(const s of sides) {
    b.push(0,0,s*.796,s===1?.02:-.18)
    b.box(0,.433,0,.46,.088,.385,glaze)
    b.box(0,.749,s*.187,.46,.284,.067,glaze)
    for(const k of sides) {
      const leg=k*.17
      b.beam([leg,.025,-.155],[leg,.47,.167],.044,.043,deep)
      b.beam([leg,.025,.156],[leg,.47,-.167],.044,.043,deep)
      b.box(leg,.567,s*.189,.041,.352,.047,deep)
    }
    b.pop()
  }
  b.pop()
}

function lunch(b,x,z,seed,shade,paper) {
  const tint=rng(seed)()>.5?glaze:brick
  b.push(x,.85,z)
  for(const s of sides) {
    const a=.084*s,c=.286*s
    b.rod([a,0,c],[a,.028,c],.131,bone,8)
    b.rod([a,.022,c],[a,.154,c],.067,tint,8,.082)
    b.rod([a,.154,c],[a,.159,c],.069,black,8)
    b.box(a+.084,.083,c,.067,.061,.03,tint)
  }
  b.box(-.248,.019,.035,.206,.041,.157,0xdcc7ac,-.21)
  b.box(-.26,.057,.058,.157,.016,.127,0x876257,-.21)
  // A pair of cooling coffees with either a half-read paper or split
  // rolls left on the side plate.
  if(!paper){
    b.rod([.247,0,.021],[.247,.024,.021],.182,bone,8)
    for(const s of sides) {
      b.sphere(.247,.073,.021+s*.073,.113,.051,.063,oak,6,4)
      b.sphere(.254,.084,.021+s*.073,.106,.045,.047,pine,5,3)
    }
  }
  b.rod([0,-.74,0],[0,-.69,0],.327,deep,9)
  b.rod([0,-.067,0],[0,-.023,0],.526,bronze,9,.521,false)
  if(shade) {
    for(let j=0;j<10;j++){
      const a=j*Math.PI/5
      const x=Math.sin(a),z=Math.cos(a)
      b.beam([0,2.013,0],[x*1.327,1.436,z*1.327],.023,.023,bronze)
      b.beam([0,1.219,0],[x*.77,1.665,z*.77],.022,.022,deep)
    }
    b.rod([0,2.026,0],[0,2.138,0],.103,brass,7,.067)
  }
  b.pop()
}

function news(b,x,y,z,angle,seed) {
  const uv=shopfront({seed},0,seed,'cafe','garden').news
  b.push(x,y,z,angle)
  b.quad([-.116,0,.129],[.116,0,.129],[.116,.012,-.129],[-.116,.012,-.129],
    {kind:'paper',color:0xf7e3ca},uv)
  b.pop()
}

export function lane(p,x,z,len,w,style,horizontal=false) {
  const g=place(p,x,z,horizontal?Math.PI/2:0)
  p.obstacles.push({x:x+(horizontal?len*.5:0),y:curb+2,z:z+(horizontal?0:len*.5),
    w:horizontal?len:w,h:4,d:horizontal?w:len,yaw:0,r:0})
  const seed=p.seed, rand=rng(seed^73189)
  const sign=rand()>.5?1:-1, works=style==='freight', tea=style==='tables'
  const span=Math.max(1,Math.round(len/(works?21:16)))
  const posts=[]
  for(let j=0;j<span;j++){
    const side=(j%2?-sign:sign)
    const u=side*(w/2-(tea?1.46:1.01)), v=(j+.35+.25*rand())*len/span
    const k=seed+j*3761
    const fabric=cloth[Math.floor(rand()*cloth.length)]
    const shade=tea&&(j===0||rand()>.4)
    const shelf=works||(!tea&&j===0&&rand()>.45)
    const ht=tea?4.18+rand()*1.9:6.6+rand()*9.8
    const rail=side*w*.5
    const mounted=g.wall(rail,v,3.71)
    const opposite=g.wall(-rail,v,ht)
    const wire=opposite&&g.wall(rail,v,ht)
    const paper=tea&&p.letterAtlas&&(k&1)
    posts.push({u,v,k,fabric,shade,shelf,ht,mounted,rail,side,wire,paper})
    if(tea) {
      g.solid(u,.501,v,1,1,2.1)
      g.shade(u,v,.9,1.56)
    }else if(shelf){
      g.solid(u,.52,v,1.25,1.04,1.81)
      g.shade(u,v,.98,1.49)
    }
    if(j===0 && mounted && ((p.k===5&&p.n===-1)||(p.k===6&&p.n===0))){
      g.light(rail-side*1.37,2.82,v,6)
    }
  }
  g.draw(125,b=>{
    for(const q of posts) {
      const {u,v,k,shade,shelf,fabric}=q
      if(tea)umbrella(b,u,v,fabric,shade)
      else if(shelf)pallet(b,u,v,k,false)
    }
  })
  g.draw(70,b=>{
    streaks(b,w,len,seed,works)
    for(const {v,k,ht,mounted,rail,side,wire} of posts) {
      if(!works&&wire){
        b.push(0,ht,v)
        if(tea)festoon(b,w,k)
        else washing(b,w,k)
        b.pop()
      }
      if(mounted&&!tea)serviceLamp(b,rail,v,side,works)
      for(const s of sides) grate(b,s*(w*.5-.27),v+2.48)
    }
  })
  g.draw(42,b=>{
    for(const {u,v,k,shelf,mounted,rail,side,shade,paper} of posts) {
      if(tea)lunch(b,u,v,k,shade,paper)
      else if(shelf)pallet(b,u,v,k,true)
      if(mounted&&!works&&!shelf&&!shade)seedlings(b,rail-side*.303,v+1.93,side,k)
    }
    // Flakes and windblown leaves settle along the drainage channels.
    const rand=rng(seed+11)
    for(let j=0;j<len*1.4;j++) {
      const a=(rand()>.5?-1:1)*(w*.5-.25-rand()*.61),c=rand()*len
      b.tri([a,.073,c],[a+.103,.086,c-.077],[a+.148,.075,c+.063],
        {kind:'leaf',color:leaf[Math.floor(rand()*leaf.length)]})
    }
  })
  if(posts.some(q=>q.paper))g.draw(42,b=>{
    for(const {u,v,k,paper} of posts)if(paper) news(b,u+.261,.858,v-.03,-.199,k)
  },'letter')
}

// Tiles fired in two colours interlock across the court. Low seats and
// planted boxes collect along its long edges, away from the running path.
function rosette(b,x,z,r,bright) {
  b.push(x,.063,z)
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8, c=(i+1)*Math.PI/8, g=(a+c)/2
    const pt=(l,t,y=0)=>[Math.cos(t)*r*l,y,Math.sin(t)*r*l]
    b.quad(pt(.11,g),pt(.56,a),pt(.89,g),pt(.56,c),i%2===0?bright:glaze)
    b.quad(pt(.94,a),pt(1,a),pt(1,c),pt(.94,c),bronze)
  }
  b.pop()
}

function arbor(b,x,z,h,span) {
  b.push(x,0,z)
  for(const s of sides) {
    for(const k of sides) {
      b.box(.66*k,h/2,s*(span/2-.39),.112,h,.112,glaze)
      b.box(.66*k,.26,s*(span/2-.39),.178,.52,.183,bronze)
    }
    b.box(.66*s,h-.092,0,.12,.18,span,deep)
  }
  const n=Math.ceil(span/.38)
  for(let i=0;i<n;i++)b.box(0,h+.065,(i-(n-1)*.5)*span/n,1.89,.134,.121,oak)
  b.pop()
}

function bench(b,x,z,sign) {
  b.push(x,0,z)
  for(const s of sides)b.box(0,.266,.74*s,.61,.49,.142,deep)
  for(let j=0;j<4;j++) b.box(j*.139-.204,.501,0,.116,.07,2.08,oak)
  for(let j=0;j<3;j++) b.box(sign*.286,.657+.135*j,0,.076,.114,2.08,pine)
  for(const s of sides)b.box(sign*.346,.678,.74*s,.084,.64,.081,deep)
  b.pop()
}

function planter(b,x,z,seed,span,detail) {
  const rand=rng(seed)
  const tint=leaf[Math.floor(rand()*leaf.length)]
  b.push(x,0,z)
  if(!detail){
    b.box(0,.31,0,.83,.586,span,{kind:'ceramic',color:mix(tint,0x813f35,.74)})
    b.box(0,.631,0,.94,.14,span+.11,bone)
    b.box(0,.703,0,.81,.054,span-.08,black)
    const n=Math.round(span/.4)
    for(let i=0;i<n;i++){
      const a=(rand()-.5)*.25,c=(i+.5-n*.5)*(span-.23)/n
      const colour=mix(tint,0x304d42,.57+rand()*.42)
      b.sphere(a,.758+rand()*.13,c,.339,.129+rand()*.13,.306,{kind:'leaf',color:colour},5,3)
    }
  }else{
    for(let i=0; i<span*3.31; i++){
      const a=(rand()-.5)*.44,c=(rand()-.5)*(span-.47)
      const base=[a,.747,c]
      const height=.273+.431*rand()
      const autumn=(i+seed)%4===2
      const hue=autumn?leaf[(seed+i)%leaf.length]:mix(0x376350,tint,rand()*.52)
      const lit={kind:'leaf',color:mix(hue,0xe3aa55,autumn?.47:.16)}
      const body={kind:'leaf',color:hue}
      for(let j=0;j<11;j++){
        const u=Math.sin(j*2.4),v=Math.cos(j*2.4),r=.107+rand()*.264
        const k=.74+(1.36-r*2.04)*height
        const tip=[a+u*r,k,c+v*r]
        const x=a+u*r*.83,z=c+v*r*.83,y=.757+(k-.74)*.73
        b.tri(base,[x+v*.089,y,z-u*.09],tip,body)
        b.tri(base,[x-v*.064,y+.044,z+u*.062],tip,j%2===0?lit:body)
      }
      if(i%3===2){
        // Small curled heads of a late chrysanthemum.
        const u=a+.072,v=c+.034,y=.87+height
        b.rod(base,[u,y,v],.009,body,4)
        for(let j=0;j<9;j++){
          const t=j*.698
          const pt=t=>[u+.075*Math.sin(t),y+.057+rand()*.03,v+.075*Math.cos(t)]
          b.tri([u,y,v],pt(t-.39),pt(t+.39),j%3?brass:brick)
        }
      }
    }
  }
  b.pop()
}

export function court(p,x,z,yaw,w,d) {
  const g=place(p,x,z,yaw), sign=p.seed%2?1:-1
  p.obstacles.push({x,y:curb+2,z,w,h:4,d,yaw,r:0})
  const side=sign*(w*.5-1.26), seed=p.seed
  const span=Math.min(d*.44,8), h=3.12
  const bright=seed%4===1?brick:bone
  const bed=span*.39
  g.solid(side,.542,-d*.19,.94,1.083,bed)
  g.solid(-side,.546,d*.19,.94,1.092,bed)
  g.solid(side,.472,d*.19,.71,.94,2.08)
  g.shade(side,-d*.19,.93,bed*.79)
  g.shade(-side,d*.19,.93,bed*.79)
  g.shade(side,d*.19,.82,1.53)
  const reading=p.k===9&&p.n===-1
  if(reading)g.light(-side,2.13,d*.19,6.43)
  if(w>=8.5) {
    for(const k of sides)for(const t of sides) {
      g.solid(side+.66*k,h/2,d*.19+t*(span/2-.39),.13,h,.13)
    }
    g.solid(side,h,d*.19,1.86,.23,span,{grip:true,roof:true})
  }
  g.draw(125,b=>{
    planter(b,side,-d*.19,seed,bed,false)
    planter(b,-side,d*.19,seed+16,bed,false)
    bench(b,side,d*.19,sign)
    if(w>=8.5)arbor(b,side,d*.19,h,span)
  })
  g.draw(70,b=>{
    paving(b,0,.038,0,w-.27,d,{kind:'stone',color:0xaf8c76})
    const r=Math.min(w*.218,d*.157)
    rosette(b,0,0,r,bright)
    for(const t of sides) {
      paving(b,(w/2-.43)*t,.057,0,.14,d-.43,glaze)
      paving(b,0,.063,(d/2-.39)*t,w-.88,.138,glaze)
      rosette(b,0,t*(d*.34),r*.42,bright)
    }
    planter(b,side,-d*.19,seed,bed,true)
    planter(b,-side,d*.19,seed+16,bed,true)
    if(reading) {
      const a=-side, c=d*.19-.81
      b.rod([a,.57,c],[a,2.76,c],.069,deep,7)
      b.rod([a,2.27,c],[a,2.67,c],.164,lamp,7,.239)
      b.rod([a,2.653,c],[a,2.87,c],.325,glaze,7,.128)
    }
  })
  g.draw(42,b=>{
    // The last person on the bench left an open sketchbook.
    b.push(side,.559,d*.19+.45,.33)
    b.box(0,0,0,.252,.036,.341,0x483449)
    for(const s of sides) {
      b.box(0,.021,s*.083,.232,.032,.154,bone)
      for(let j=0;j<5;j++)paving(b,.072-j*.022,.042,s*.082,.005,.12-j*.008,bronze)
    }
    b.pop()
  })
}
