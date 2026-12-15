import { PAINT,GLOW,CAR,WAREHOUSE,VENT,CHECK,STONE,SLATS,RIBBON,dice } from './glass.js'
import { Lot,swatch } from './masonry.js'

// Opposite the promenade. The strongest lamps line up with the broken
// reflections in the river. The brighter piers are the ferry landings.
const landings=[
  [-1748,0xf69a98],[-1277,0xffcc99],[-810,0x86ecff],[-520,0xff739f],
  [-354,0xffe9c9],[-141,0xff7366,1],[-52,0xffc977],[18,0x6bdad6],
  [156,0xffd695,1],[299,0xffc882],[551,0xff944f,1],[925,0xff708f],
  [1140,0xffaf6d],[1478,0xffbd96],[1891,0x9de1ff]
]
const stone=swatch(0x372e4a,PAINT,.044,.23)
const iron=swatch(0x242643)
const trim=swatch(0x815774,PAINT,.082,.4)
const bank=swatch(0x2f3653)
const paving=swatch(0x513658,PAINT,.013,.4)
const scarlet=swatch(0xff745c,GLOW,0,0,.39,1.32)
const light=swatch(0xffdcaa,GLOW,0,0,.5,1.55)

function landing(g,x,colour,ferry,r){
  const a=new Lot(g,x,-650,0,r())
  const w=ferry?34:16+r()*9
  const lamp=swatch(colour,GLOW,0,0,.5,ferry?2.44:1.85)
  a.mass(w,32,-23,-20,bank,0,-1)
  a.mass(w+.8,31.4,-20,-19.3,trim,0,-1)
  for(let i=-1;i<=1;i+=2){
    for(let k=0;k<4;k++){
      const offset=w*(.49-.115*k)*i
      a.mass(1.2,1.2,-23,-17.9+r(),iron,offset,14.1)
    }
    a.stroke([i*w*.36,-19,7],[i*w*.36,-11,7],.48,iron)
    a.stroke([i*w*.36,-11.5,7],[i*w*.36,-10.6,7],.82,light)
  }
  if(ferry){
    a.mass(w-4,18,-19.3,-11.6,swatch(0x473453,WAREHOUSE,.04,.31,a.seed),0,-3)
    a.mass(w-2,20,-11.6,-10,stone,0,-3,.1,.91)
    a.mass(8,6,-10,-8.4,iron,3,-3)
    a.panel(0,-13,7,w*.89,.74,lamp)
    a.panel(0,-17,7,w*.69,.74,light)
    a.stroke([0,-11,4],[0,-6,4],1,iron)
    a.panel(0,-7,5,4,2,lamp)
  }else{
    a.mass(7,11,-19.3,-14.6,paving,0,-5)
    a.panel(0,-15,2,6,1,lamp)
    a.panel(0,-17,2,3,.91,lamp)
  }
  a.panel(0,-19.1,14.7,3.7,.68,lamp)
}

// Small planes of leaves silhouetted against the lamps and parapets.
function trees(a,x,z,r){
  const leaves=[swatch(0x302d51),swatch(0x372b4b),swatch(0x283049),swatch(0x43324f)]
  const n=2+Math.floor(r()*6)
  for(let k=0;k<n;k++){
    const u=x+r()*29,h=-19.2+4+r()*9,y=h-4
    if(Math.abs(u-412)<41)continue
    const colour=leaves[Math.floor(leaves.length*r())]
    const w=2.6+r()*3.1
    a.stroke([u,-19,z],[u+.43,h,z],1.04,stone,.42)
    a.g.face(a.p(u-w,y-2,z),a.p(u+w*.5,y-3,z),a.p(u+w,h-1,z),a.p(u-w*.6,h,z),colour)
    a.g.face(a.p(u-w*.7,y-1,z+1),a.p(u+w*.77,y+1,z+1),a.p(u+.46,h+2,z+1),a.p(u-w*.4,h+1,z+1),colour)
  }
}

export function shore(g){
  const random=dice(82240)
  const a=new Lot(g,0,-662,0,.5)
  if(g.island){
    // Leave a true socket for the granite promenades and the avenues.
    // The street bed continues inland behind the last terraced houses.
    a.mass(1362,2480,-27,-19.29,bank,-1629,-1240)
    a.mass(1338,2480,-27,-19.29,bank,1641,-1240)
    a.mass(1920,1859,-27,-19.29,bank,12,-1550.5)
    a.panel(-1629,-20.3,.5,1362,.76,trim)
    a.panel(1641,-20.3,.5,1338,.76,trim)
  }else{
    a.mass(4620,2480,-27,-19.2,bank,0,-1240)
    a.panel(0,-20.3,.5,4612,.76,trim)
  }
  for(const [x,c,f] of landings)if(!g.island||Math.abs(x)>1000)landing(g,x,c,f,random)

  // The island expressway narrows to one line at this distance.
  const lamp=swatch(0xffb679,GLOW,0,0,.88,1.16)
  const chain=swatch(0xdda19b,GLOW,0,0,.86,.83)
  for(const sign of [-1,1]){
    if(g.island)continue
    const speed=sign<0?-10.9:13.4
    for(let i=0;i<255;i++){
      const phase=(i+.71*random())/255
      const paint=swatch(random()<.21?0x633c63:0x393453,CAR,speed,speed,phase,sign<0?1:0)
      a.panel(0,-8.86,-9.9+sign*3.25,3.8+2*random(),random()<.19?2.31:1.59,paint)
    }
  }
  for(let i=-23;i<=22;i++){
    const x=i*100+50
    if(g.island&&Math.abs(x)<1100)continue
    const active=Math.abs(x)<1920
    a.mass(100,12,-11.6,-9.6,iron,x,-10)
    a.mass(100,12.6,-9.6,-8.8,paving,x,-10)
    a.panel(x,-9.7,-3,100,.45,random()<.29?chain:trim)
    for(let j=0;j<4;j++){
      const u=x+j*25-41
      if(Math.abs(u-418)<36)continue
      a.mass(3,6,-19.3,-11.6,stone,u,-10)
      a.stroke([u,-8.9,-5],[u-.09,-3.2,-5],.39,bank)
      a.stroke([u-.9,-3.8,-5],[u+.64,-3.34,-5],.68,lamp)
    }
    if(i!==4){
      for(let j=0;j<3;j++){
        if(random()<.28)continue
        const u=x+j*33-33
        const y=-10+random()*9
        a.mass(24,15,-19.3,y,swatch(0x433252,WAREHOUSE,.025,.33,random()),u,-27)
        a.mass(24,16,y,y+1.1,stone,u,-27)
        a.mass(6.7,6,y,y+2.3,swatch(0x45375a,VENT),u+3,-27)
      }
    }
    if(active){
      for(let j=0;j<11;j++){
        a.panel(x+j*9.1-45,-16.6,.6,random()*1.7+.5,.68,random()<.8?lamp:scarlet)
      }
      if(random()<.81)trees(a,x-35,-2,random)
      if(random()<.69)trees(a,x+3,-3,random)
    }
  }
}

// The skyline recedes along the river when looking north or south in flight.
export function fringe(g,side){
  const r=dice(7127+side*20)
  const base=new Lot(g,side*3045,-662,0,.5)
  base.mass(1470,1240,-28,-19.2,bank,0,-620)
  const screens=[CHECK,STONE,SLATS,RIBBON]
  for(let i=0;i<7;i++){
    const z=708+92*i+17*i*i
    for(let j=0;j<23;j++){
      const x=2285+j*67
      if(Math.hypot(x+220,z+250)>4380)continue
      const a=new Lot(g,side*(x+r()*11),-z-24*r(),.1*side,r())
      const w=34+r()*33,d=42+39*r()
      const h=(10+27*r()+(i>0?135*r()**2:0))*Math.min(1,(3910-x)/1040)
      const m=swatch(r()<.48?0x524669:0x4a456a,screens[Math.floor(r()*4)],r()*.15,r()*.36,r())
      a.mass(w,d,-20,h,m)
      if(r()<.49)a.mass(w*.72,d*.66,h,h+5+r()*19,m)
      if(r()<.48)a.mass(w*.14,d*.38,h,h+8,stone,w*.24,d*.11)
    }
  }
}

// The eye can follow the channel all the way to its bends from a high
// swing. Interrupt the waterline there with low, overlapping headlands.
export function headland(g,side){
  const r=dice(71039+side*69)
  const spit=new Lot(g,side*3350,-388,-Math.PI*.5*side,.5)
  spit.mass(918,380,-37,-13,paving)
  const bend=[[-345,1050],[-216,833],[-105,580],[50,408],
    [163,370],[325,254],[417,160],[421,113],[-345,113]]
  if(side<0)bend.reverse()
  spit.prism(bend.map(([u,v])=>[u*side,v]),-28,-16.9,bank)
  for(const [u,v] of bend.slice(1,7)){
    const ht=r()*31-4
    spit.mass(68,95,-17,ht,swatch(0x574763,STONE),side*u,v-102)
    spit.mass(42,43,ht,ht+11,swatch(0x393753,CHECK),side*u,v-111)
  }
  for(let j=-6;j<=6;j++){
    const position=j*72,offset=210+Math.cos(.51*j+1.9*side)*71+r()*36
    spit.mass(75,231,-28,-17,bank,position,offset-107)
    const cap=j===2*side?46:6+24*r()
    spit.mass(29+r()*21,62,-17,cap,swatch(0x454163,STONE),position+8,offset-55)
    if(j%4===0){
      spit.mass(11,17,cap,cap+28,stone,position+8,offset-55)
      spit.stroke([position+8,cap+23,offset-55],[position+8,cap+64,offset-55],3,stone,1)
    }
  }
  for(let row=0;row<3;row++){
    for(let j=0;j<17;j++){
      const x=(j-8)*49,z=131-96*row
      const h=(23+27*row)*(r()*.69+.47)+24*Math.sin(.57*j+.14*row+side*2)
      spit.mass(32+r()*22,46+r()*19,-16,h,swatch(0x554361,CHECK),x,z)
      if(r()<.55)spit.mass(19+r()*20,36,h,h+12,stone,x,z)
    }
  }
}
