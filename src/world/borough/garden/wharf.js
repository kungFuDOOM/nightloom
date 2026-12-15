import { rng } from '../../batch.js'
import { bone, brass, bronze, deep, glaze, lamp, mix, panel, parcel, row, sides, terraces } from './parcel.js'
import { frieze, marquee, ribs } from './relief.js'
import { lane } from './yards.js'
import { hip } from './works.js'

const emerald = {kind:'iron',color:0x245857}
const jade = {kind:'zinc',color:0x66a094}
const pottery = {kind:'ceramic',color:0xd8a577}
const amber = {kind:'glass',color:0xffb567,glow:-.96}
const shadow = {kind:'iron',color:0x3b3442}
const blue = {kind:'glass',color:0x528396,glow:-.17}

const spring=6.5, rise=11.3, radius=17.58, steps=24

function arch(t, offset=0) {
  return [(radius+offset)*Math.sin(Math.PI*(t-.5)),spring+(rise+offset)*Math.cos(Math.PI*(t-.5))]
}
function arcPoint(t,scale,z) {
  const [x,y]=arch(t)
  return [x*scale,spring+(y-spring)*scale,z]
}

function rose(b) {
  // Each petal is built from two differently coloured panes separated
  // by the dark lead cames of the window.
  const pt=(t,r,z)=>[r*Math.sin(t),spring+r*Math.cos(t),z]
  for(let j=0;j<16;j++){
    const a=j*Math.PI/8,m=a+Math.PI/16,c=a+Math.PI/8
    b.quad(pt(a,3.5,.43),pt(a,3.8,.43),pt(c,3.8,.43),pt(c,3.5,.43),pottery)
    b.tri(pt(a,3.53,.46),pt(c,3.53,.46),pt(m,0,.46),emerald)
    const base=pt(m,.74,.51), tip=pt(m,3.33,.51)
    b.tri(base,pt(a+.019,1.84,.51),tip,j%2?brass:amber)
    b.tri(base,pt(c-.019,1.84,.51),tip,j%2?pottery:jade)
    b.tri(pt(a,.88,.55),pt(c,.88,.55),pt(a,0,.55),lamp)
  }
}

// Silhouettes behind the glass of the forcing house. Tall banana leaves
// rise from floor pots. Shorter herb trays sit on the potting tables.
function foliage(b,x,y,scale,rand,lit) {
  const shade={kind:'leaf',color:lit?0x6d5548:0x293d46,glow:lit?-.28:-.073}
  const sun={kind:'leaf',color:lit?0xa47846:0x355452,glow:lit?-.39:-.12}
  const base=[x,y,.205]
  const lean=(rand()-.5)*.33
  for(let j=0;j<7;j++){
    const d=(j-3)/3, a=(1.14-.55*d*d+.42*rand())*scale
    const tx=x+(d*.63+lean)*scale
    const tip=[tx,y+a,.205]
    const elbow=[(x+tx)*.5,y+a*.46,.19]
    const broad=(.054+.077*rand())*scale
    b.tri(base,[elbow[0]+.022,elbow[1],elbow[2]],[elbow[0]-.021,elbow[1],elbow[2]],shade)
    b.tri(elbow,[tx-broad,y+a*.87,.214],tip,j%3?shade:sun)
    b.tri(elbow,[tx+broad,y+a*.74,.202],tip,j%2?sun:shade)
  }
}

function nursery(b,x,y,index,lit,rand) {
  b.push(x,y,0)
  const iron={kind:'iron',color:lit?0x493a42:0x273744,glow:lit?-.22:-.048}
  const clay={kind:'ceramic',color:lit?0xa56342:0x534651,glow:lit?-.37:-.069}
  if(index%3===0) {
    const lean=(rand()-.5)*.42
    b.quad([lean-.226,.09,.203],[lean+.226,.09,.203],
      [lean+.33,.73,.203],[lean-.33,.73,.203],clay)
    panel(b,lean,.743,.21,.713,.108,iron)
    foliage(b,lean,.74,1.12+.22*rand(),rand,lit)
  }else{
    const level=.74+rand()*.19
    panel(b,0,level,.188,2.52,.128,iron)
    for(const s of sides)panel(b,s*.93,level/2,.189,.088,level,iron)
    for(let j=0;j<3;j++){
      const a=(j-1)*.79+(rand()-.5)*.16
      const h=.17+rand()*.18
      b.quad([a-.125,level,.207],[a+.125,level,.207],
        [a+.19,level+h,.207],[a-.19,level+h,.207],j%2?iron:clay)
      panel(b,a,level+h,.214,.427,.076,iron)
      if(rand()>.19)foliage(b,a,level+h,.28+.31*rand(),rand,lit)
    }
  }
  if(index%4===0&&lit){
    const a=index%8===0?.6:-.6, h=3.48+rand()*.33
    panel(b,a,(4.93+h)/2,.208,.036,4.93-h,iron)
    b.quad([a-.374,h-.26,.212],[a+.374,h-.26,.212],[a+.109,h,.212],[a-.109,h,.212],iron)
    panel(b,a,h-.308,.212,.432,.094,lamp)
  }
  b.pop()
}

function entrance(p,f) {
  f.face=false
  const bottom=-13.24, top=spring, h=top-bottom
  const n=12,w=radius*1.8/n
  p.face(f,240,b=>{
    const rand=rng(f.seed)
    for(let i=0;i<n;i++) {
      const x=w*(i-(n-1)*.5)
      const pane={kind:'glass',color:mix(0x304459,0x7396a1,rand()*.81),glow:-.17}
      panel(b,x,top-.5*h,.08,w,h,pane)
      if(i>0)panel(b,x-w*.5,top-h*.5,.346,.136,h,emerald)
    }
    for(let j=0;j<=4;j++) panel(b,0,bottom+j*h/4,.346,1.84*radius,.207,emerald)
    rose(b)
  })
  p.face(f,125,b=>{
    const rand=rng(f.seed), colour=rng(f.seed^78356)
    for(let i=0;i<n;i++) {
      const x=w*(i-(n-1)*.5)
      const pane=mix(0x304459,0x7396a1,colour()*.81)
      for(let j=0;j<4;j++) {
        const y=bottom+j*h/4, lit=rand()<.27, r=rand()
        const color=lit ? mix(0xd38253,0xf3c384,r) : mix(pane,0x27384f,r*.56)
        const tint={kind:'glass',color,glow:lit?-.66-r*.28:-.12}
        panel(b,x,y+h/8,.143,w-.18,h/4-.31,tint)
        if(lit||rand()<.47){
          nursery(b,x,y,i+j*n,lit,rand)
        }else{
          const shine={kind:'glass',color:mix(color,0x81a7a6,.26),glow:-.18}
          b.quad([x-w*.41,y+.16,.203],[x-w*.21,y+.16,.203],
            [x+w*.37,y+h/4-.16,.203],[x+w*.17,y+h/4-.16,.203],shine)
        }
      }
      if(i>0)b.box(x-w*.5,top-h*.5,.199,.149,h,.251,emerald)
    }
    for(let j=0;j<=4;j++){
      const y=bottom+j*h/4
      b.box(0,y,.28,1.84*radius,.23,.27,emerald)
      b.box(0,y+.11,.355,1.84*radius,.074,.18,bronze)
    }
    for(const s of sides) {
      b.box(s*15.98,top-h*.5,.126,.6,h,.408,pottery)
      b.box(s*16.74,top-h*.5,.141,.94,h,.42,emerald)
      b.box(s*16.74,top-h*.5,.352,.16,h,.092,brass)
      b.box(s*16.55,top-.42,.169,1.68,.87,.569,bone)
      b.box(s*7.91,top-h*.5,.253,.289,h,.239,emerald)
      panel(b,s*7.91,top-h*.5,.452,.065,h,brass)
    }
    for(let j=0;j<steps;j++) {
      const a=j/steps,c=(j+1)/steps
      b.quad(arcPoint(a,.934,.142),arcPoint(c,.934,.142),arcPoint(c,1,.142),arcPoint(a,1,.142),emerald)
      b.quad(arcPoint(a,.943,.243),arcPoint(c,.943,.243),arcPoint(c,.958,.243),arcPoint(a,.958,.243),brass)
      b.quad(arcPoint(a,.59,.25),arcPoint(c,.59,.25),arcPoint(c,.616,.25),arcPoint(a,.616,.25),deep)
      b.beam(arcPoint(a,.16,.27),arcPoint(a,.94,.27),.112,.162,emerald)
    }
  })
  p.face(f,70,b=>{
    for(let i=0;i<n;i++) {
      const x=w*(i-5.5)
      for(const s of sides)panel(b,x+s*w*.167,top-h*.5,.253,.061,h,deep)
      for(let j=0;j<4;j++) {
        const y=bottom+(j+.66)*h/4, u=w*.465, arch=y+h*.32/4
        panel(b,x,y,.293,w,.104,deep)
        for(const s of sides){
          b.beam([x+s*u,y,.314],[x+s*u*.55,arch-.211,.314],.08,.068,emerald)
          b.tri([x+s*u,arch,.323],[x+s*u,y+.46,.323],[x+s*u*.53,arch,.323],deep)
        }
        b.beam([x-u*.55,arch-.21,.319],[x+u*.55,arch-.21,.319],.092,.068,emerald)
        const mid=arch-.87
        b.quad([x-.237,mid,.32],[x,mid+.4,.32],[x+.237,mid,.32],[x,mid-.4,.32],bronze)
        b.quad([x-.145,mid,.347],[x,mid+.267,.347],[x+.145,mid,.347],[x,mid-.267,.347],jade)
        panel(b,x,y-h*.59/4,.32,w-.104,.144,emerald)
      }
    }
    for(let j=0;j<steps;j++) {
      const a=j/steps,c=(j+1)/steps
      b.quad(arcPoint(a,.812,.27),arcPoint(c,.812,.27),arcPoint(c,.823,.27),arcPoint(a,.823,.27),bronze)
      b.beam(arcPoint(a,.94,.291),arcPoint(c,.82,.291),.04,.065,deep)
      b.beam(arcPoint(a,.834,.292),arcPoint(c,.921,.292),.042,.065,glaze)
    }
  })
}

function trainShed(p) {
  const first=3,last=52, length=last-first
  // Follow the chord of each glass pane right across the barrel vault.
  for(let j=0;j<steps;j++) {
    const [l,h]=arch(j/steps),[r,k]=arch((j+1)/steps)
    const top=(h+k)*.5+.11, thickness=Math.max(h,k)+.11-spring
    p.solid(28+(l+r)*.5,top-thickness*.5,27.5,length,thickness,r-l,
      {yaw:Math.PI*.5,slope:(k-h)/(r-l)})
  }
  p.solid(28,spring+rise+.68,27.5,4.42,1.68,42)
  p.draw(Infinity,b=>{
    b.push(28)
    for(let j=0;j<steps;j++) {
      const [l,h]=arch(j/steps),[r,k]=arch((j+1)/steps)
      const tint={kind:'glass',color:mix(0x31465b,0x77a39b,.2+Math.sin(j/7)*.7),glow:-.19}
      b.quad([l,h,last],[r,k,last],[r,k,first],[l,h,first],tint)
      for(const edge of [first,last])b.tri([l,h,edge],[r,k,edge],[0,spring,edge],j%3===0?blue:tint)
    }
    b.box(0,spring+rise+.68,27.5,4.42,1.68,42,emerald)
    b.pop()
  })
  p.draw(240,b=>{
    b.box(28,spring+rise+1.57,27.5,5.6,.29,42.8,jade)
    for(const s of sides) {
      b.box(28+s*2.21,spring+rise+.94,27.5,.19,.57,41.75,amber)
      b.box(28+radius*s,spring,27.5,.58,.83,length+.61,emerald)
    }
    b.push(28)
    for(let j=0;j<steps;j++) {
      const [l,h]=arch(j/steps,.16),[r,k]=arch((j+1)/steps,.16)
      for(const z of [first,last]){
        b.quad([l,h,z-.55],[l,h,z+.55],[r,k,z+.55],[r,k,z-.55],jade)
      }
    }
    b.pop()
  })
  p.draw(125,b=>{
    const rand=rng(4530)
    b.push(28)
    for(let j=0;j<steps;j++) {
      const [l,h]=arch(j/steps,.13),[r,k]=arch((j+1)/steps,.13)
      b.box(l,h,27.5,.102,.112,length,emerald)
      for(let i=0;i<10;i++) {
        const z=first+length*i/10
        if(i)b.quad([l,h,z-.167],[l,h,z+.167],[r,k,z+.167],[r,k,z-.167],emerald)
        if(rand()>.73) {
          const [u,y]=arch(j/steps,.071),[v,t]=arch((j+1)/steps,.071)
          b.quad([u,y,z+.22],[u,y,z+2.36],[v,t,z+2.36],[v,t,z+.22],rand()>.7?amber:blue)
        }
      }
    }
    for(const s of sides){
      for(let j=0;j<=21;j++)b.box(s*2.24,spring+rise+.91,6.5+j*2,.24,1,.107,deep)
      b.box(s*2.52,19.57,27.5,.184,.128,42.7,emerald)
      b.box(s*1.79,19.55,27.5,.064,.097,42.45,brass)
      for(let j=0;j<7;j++){
        const a=10.21+j*5.76
        b.box(s*.816,19.58,a,1.42,.154,4.91,emerald)
        b.box(s*.816,19.68,a,1.17,.127,4.68,deep)
      }
    }
    b.pop()
  })
  p.draw(70,b=>{
    b.push(28)
    for(let j=0;j<steps;j++){
      const [l,h]=arch(j/steps,.073),[r,k]=arch((j+1)/steps,.073)
      for(let i=0;i<10;i++) {
        const z=first+length*(i+.5)/10
        b.quad([l,h,z-.066],[l,h,z+.066],[r,k,z+.066],[r,k,z-.066],bronze)
      }
    }
    for(const z of [7.5,47.5]){
      for(let j=-3;j<=3;j++){
        b.rod([j*.63,19.57,z],[j*.63,19.57+1.07-.16*Math.abs(j),z],.092,bronze,5,.016)
      }
    }
    // Ventilator panes open in pairs from the narrow lantern ridge.
    for(const s of sides)for(let j=0;j<7;j++){
      const a=10.21+j*5.76
      for(let i=0;i<12;i++) {
        const z=a+(i-5.5)*.383
        b.quad([s*.223,19.76,z-.132],[s*1.41,19.76,z-.132],
          [s*1.41,19.88,z+.141],[s*.223,19.88,z+.141],i%4===0?jade:glaze)
      }
    }
    b.pop()
  })
}

// The old exchange still sells flowers. Its iron and glass span rests
// on masonry ends bookended by a pair of copper-capped stair towers.
export function exchange(p) {
  const hall=parcel(p,'malt',10,3,46,52,spring,{trim:false,roof:false,mural:false,ledge:false})
  for(const f of hall.faces)if(Math.abs(f.nz)>.9)entrance(p,f)
  marquee(p,hall,0,-1,14.8,3.72,0x246963,'florist')
  marquee(p,hall,0,1,9,2.84,0x6c3b46,'cafe')
  trainShed(p)
  for(const s of sides){
    const x=s<0?0:46
    const stair=parcel(p,'ginger',x,0,x+10,18,16,{roof:false})
    hip(p,stair,6.5)
    frieze(p,stair,0,-1,'iris')
    parcel(p,'tobacco',x,25,x+10,55,12)
  }
}

// The former dry goods silos retain their barrel walls, hoop iron and
// inspection gallery. The first-floor packing room faces the water.
export function silos(p) {
  const pier=parcel(p,'slip',0,0,36,25,7,{roof:false})
  frieze(p,pier,0,-1,'wave')
  parcel(p,'iron',0,31,36,55,32)
  parcel(p,'cork',42,0,56,25,33)
  parcel(p,'tobacco',42,31,56,55,24)
  lane(p,0,28,34,6,'freight',true)
  const drums=[]
  for(const x of [6.5,18,29.5]){
    const m=parcel(p,'shell',x-5.75,6.25,x+5.75,17.75,53,{base:7,round:5.75,
      ledge:false,mural:false,roof:false,trim:false,kind:'stone',familySeed:pier.familySeed})
    // Each iron hoop falls on every third floor of the conversion.
    // Six vertical stanchions frame pairs of windows on all three drums.
    m.rows=12
    for(const f of m.faces)f.cols=12
    drums.push(m)
  }
  const head=parcel(p,'bottle',2.2,9.2,33.8,14.8,58.7,{base:53,trim:false,mural:false,roof:false})
  p.draw(Infinity,b=>{
    for(const m of drums) {
      b.rod([m.x,51.56,12],[m.x,53,12],6.06,emerald,18,6.06,false)
      for(let j=0;j<4;j++) {
        const y=7.13+j*11.5
        b.rod([m.x,y,12],[m.x,y+.28,12],5.97,bronze,18,5.97,false)
      }
    }
  })
  p.draw(125,b=>{
    for(const {x} of drums){
      for(let j=0;j<4;j++){
        const y=7.13+j*11.5
        b.rod([x,y+.4,12],[x,y+.52,12],5.94,shadow,18,5.94,false)
      }
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3
        b.push(x,0,12,a)
        b.box(0,29.6,5.79,.31,44.7,.39,bone)
        b.box(0,51.79,5.95,.51,1.15,.42,brass)
        b.pop()
      }
    }
    b.box(18,53.18,12,33,.51,7.3,deep)
    b.box(18,head.top,12,32.1,.22,6.3,emerald)
  })
  p.draw(70,b=>{
    for(const s of sides){
      const z=12+s*3.59
      b.box(18,54.41,z,33,.078,.078,bronze)
      b.box(18,53.93,z,33,.054,.054,emerald)
      for(let j=0;j<=22;j++)b.box(1.5+j*1.5,53.89,z,.064,1.02,.064,deep)
      for (let j=0;j<3;j++){
        const x=2.6+j*11.64
        b.box(x,52.62,z,.211,.13,.24,lamp)
      }
    }
    // Closed metal wind scoops on the roof of the gallery.
    for(let j=0;j<5;j++){
      const x=9+j*4.3
      b.box(x,head.top+.36,12,1.59,.77,1.31,deep)
      b.box(x,head.top+.78,12,1.81,.13,1.58,jade)
      for(let i=0;i<4;i++)panel(b,x,head.top+.146+i*.113,12.71,1.41,.048,bronze)
    }
  })
}

function pennant(p,x,z,y) {
  p.solid(x,y+5.3,z,1.2,10.6,1.2,{r:.6})
  p.solid(x,y+14.3,z,.44,7.4,.44,{r:.22})
  p.draw(Infinity,b=>{
    b.rod([x,y,z],[x,y+10.6,z],1.13,emerald,8,.38)
    b.rod([x,y+10.6,z],[x,y+18,z],.288,brass,6,.107)
    b.rod([x,y+17.82,z],[x,y+18.33,z],.26,lamp,6,.12)
  })
  p.draw(125,b=>{
    b.push(x,y,z)
    for (const h of [1.4,2.9,7.8,9.2]) {
      const r=1.45-h*.07
      b.rod([0,h,0],[0,h+.27,0],r,brass,10,r*.96)
    }
    for(const s of sides) {
      for(let j=0;j<3;j++){
        const h=6.1-j*1.15
        b.tri([s*.58,h,.09],[s*(4.6-j*.74),h+1.24,.09],[s*.58,h-1.29,.09],brass)
        b.beam([s*.58,h+.03,.114],[s*(4.6-j*.74),h+1.26,.114],.143,.112,glaze)
      }
    }
    b.pop()
  })
}

// The porcelain sign faces the elevated trains. Five individual lengths
// of warm tubing sit in brass channels on the central pier.
function hotelSign(b) {
  const red={kind:'paint',color:0x672937}
  const tube={kind:'light',color:0xffda91,glow:-1.42}
  const letter=(x,y,w,h)=>panel(b,x,y,.418,w,h,tube)
  const top=12.31
  panel(b,0,8.23,.351,2.18,10.55,red)
  for(const s of sides) {
    panel(b,s*1.079,8.23,.39,.089,10.55,brass)
    panel(b,s*1.196,8.23,.39,.044,9.97,brass)
    panel(b,0,8.23+s*5.25,.39,2.26,.086,brass)
  }
  const t=.149,w=1.04,h=1.42
  for(const s of sides)letter(s*w*.5,top,t,h)
  letter(0,top,w,t)
  const arc=(i,offset)=>{
    const a=i*Math.PI/6
    return [(.55+offset)*Math.sin(a),top-2.04+(.674+offset)*Math.cos(a),.418]
  }
  for(let j=0;j<12;j++) b.quad(arc(j,-.068),arc(j+1,-.068),arc(j+1,.068),arc(j,.068),tube)
  letter(0,top-4.08,t,h)
  letter(0,top-4.08+h*.46,1.24,t)
  for(const i of [3,4]){
    const y=top-2.04*i
    letter(-w*.5,y,t,h)
    letter(0,y-h*.46,w,t)
    if(i===3){
      letter(0,y+h*.46,w,t)
      letter(-.068,y,w-.136,t)
    }
  }
}

// Streamlined corner suites look over the El toward the reflecting pool.
export function hotel(p) {
  const tower=terraces(p,
    ['ivory',0,4,56,30,17,{round:5}],
    ['ivory',1.3,5,54.7,29,47,{round:7}],
    ['ivory',8,6,48,28,76,{round:8.6}],
    ['jade',16,7,40,27,99,{round:7,roof:false}])
  ribs(p,tower,'rail')
  marquee(p,tower[0],0,-1,16,4.4,0x802d3d)
  pennant(p,28,13,99)
  p.solid(28,-5.58,3.817,2.18,10.55,.366)
  for(let j=0;j<tower.length;j++){
    const m=tower[j]
    const y=m.ground?-13.81:m.base, top=m.top, width=4.61-j*.56, z=m.z-.5*m.d
    p.draw(240,b=>{
      b.push(28,y,z,Math.PI)
      const h=top-y
      panel(b,0,h*.5,.132,width,h,emerald)
      for(const s of sides)panel(b,s*width*.33,h*.5,.253,.16,h,brass)
      panel(b,0,h*.5,.281,.19,h,bronze)
      b.pop()
    })
    p.draw(125,b=>{
      b.push(28,y,z,Math.PI)
      const h=top-y
      for(const s of sides) {
        b.box(s*width*.47,h*.5,.127,.34,h,.341,pottery)
        b.box(s*width*.33,h*.5,.132,.14,h,.195,brass)
        b.box(s*width*.21,h*.5,.163,.09,h,.21,jade)
      }
      b.box(0,h*.5,.125,.19,h,.258,bronze)
      for(let i=0;i<3;i++){
        const u=h-1.7-i*.93
        for (const s of sides)b.beam([0,u-.41,.326],[s*width*.44,u+.37,.326],.126,.068,brass)
      }
      if(j===0)for(const s of sides) {
        for(let i=0;i<3;i++){
          const a=.165+(.19+i*.083)*width
          b.quad([0,.21,.319],[s*.22,.21,.319],[s*a,2.31-i*.55,.319],
            [s*a*.65,2.48-i*.55,.319],i===1?bronze:brass)
        }
      }
      if(j===0)hotelSign(b)
      b.pop()
    })
  }
  row(p,0,36,54,['red',17,33],['biscuit',30,19],['malt',56,26])
  lane(p,1,33,34,6,'tables',true)
}
