const enamel={kind:'iron',color:0x405660}
const coal={kind:'iron',color:0x302d3f}
const grey={kind:'zinc',color:0x887775}
const brass={kind:'iron',color:0xc98646}
const pale={kind:'stone',color:0xc9a689}
const warm={kind:'glass',color:0xffcd86,glow:-1.14}
const wood={kind:'wood',color:0xa86a50}
const white={kind:'cloth',color:0xe8d6b5}
const blue={kind:'cloth',color:0x477e8d}
const red={kind:'cloth',color:0xc43f3e}

function plate(b,u,y,w,h,z,paint) {
  const a=u-w*.5,c=u+w*.5
  b.quad([a,y,z],[c,y,z],[c,y+h,z],[a,y+h,z],paint)
}

function pots(b,y,z,u,n) {
  b.box(u,y+.124,z,n*.326,.249,.279,wood)
  for(let j=0;j<n;j++) {
    const x=u+(j-(n-1)*.5)*.307
    const h=y+.391+(j%3)*.094
    const color=[0x497365,0x638356,0x8f8d46][j%3]
    const twig={kind:'leaf',color}
    b.quad([x-.105,y+.2,z],[x+.092,y+.2,z],[x+.225,h,z+.188],[x+.034,h-.05,z+.106],twig)
    b.tri([x-.096,y+.215,z],[x+.07,y+.21,z-.106],[x-.211,h+.099,z-.01],twig)
    if(j%2===0) b.tri([x-.033,h,z+.23],[x+.171,h-.048,z+.22],[x+.081,h+.098,z+.196],red)
  }
}

function hood(b,y,x,w,cloth) {
  const n=Math.round(w/.295)
  for(let i=0;i<n;i++) {
    const a=x+w*(i/n-.5),r=a+w/n
    const A=[a,y-.39,.785],B=[r,y-.39,.785]
    const C=[r,y,.045],D=[a,y,.045]
    const c=i%3?cloth:white
    b.quad(A,B,C,D,c)
    b.quad(D,C,B,A,c)
    plate(b,(a+r)/2,y-.54,r-a,.15,.782,c)
    b.tri([a,y-.535,.784],[(a+r)/2,y-.602,.784],[r,y-.535,.784],c)
  }
  for(const s of [-1,1]) {
    const z=x+w*.5*s
    b.beam([z,y-1.091,.089],[z,y-.405,.757],.047,.047,coal)
  }
}

function cooler(b,x,y,w) {
  b.box(x,y+.23,.266,w,.468,.431,grey)
  b.box(x,y-.052,.26,w+.125,.12,.533,enamel)
  plate(b,x,y+.021,w-.085,.404,.487,coal)
  for(let i=0;i<4;i++)plate(b,x+.093,y+.07+i*.088,w-.298,.037,.492,grey)
  plate(b,x-w*.5+.136,y+.038,.093,.381,.492,pale)
}

function shelter(b,w,y,stage) {
  const d=1.31
  b.box(0,y-.109,d/2,w,.218,d,stage%3?enamel:wood)
  b.box(0,y-.031,d,w+.171,.09,.12,pale)
  b.box(0,y+.973,d,w,.072,.064,coal)
  b.box(0,y+.723,d,w,.043,.049,brass)
  for(let i=-9;i<=9;i++) {
    const x=w*(i/18)
    b.box(x,y+.462,d,.043,.946,.061,coal)
    if(i%3===1 || i%3===-2) {
      b.beam([x-.36,y+.088,d],[x+.097,y+.701,d],.033,.039,enamel)
      b.beam([x-.36,y+.701,d],[x+.097,y+.088,d],.033,.039,enamel)
    }
  }
  for(const s of [-1,1]) {
    const a=s*(w*.5-.229)
    b.beam([a,y-1.16,.086],[a,y-.149,d-.054],.117,.166,coal)
    b.box(s*w/2,y+.967,d/2,.065,.078,d,enamel)
    b.box(a,y-.273,.126,.27,.941,.137,enamel)
  }
}

// On the back of Copley, brass stays for the laundry canopies and the
// cantilevered balconies, visible across the old dye courtyard.
export function courtyard(ctx,b,f) {
  if(f.r.id!=='Copley'||f.dir!=='-z')return
  const {sills,wh,pitch,width,r}=f
  for(const s of [-1,1]) {
    const x=s*(width*.5-.375)
    b.box(x,(r.top-15)*.5,.076,.57,r.top+14.62,.16,pale)
    b.box(x,(r.top-15)*.5,.17,.202,r.top+14.69,.069,wood)
    for(const j of [3,7,12,13]) {
      b.box(x,sills[j]-.221,.136,.775,.47,.37,brass)
      b.box(x,sills[j]-.104,.16,.857,.144,.41,pale)
    }
  }
  for(const row of [3,6,8,10,12]) {
    const x=(row%3-1)*pitch
    const y=sills[row]-.237
    const w=2*pitch-.223
    b.push(x,0,0)
    shelter(b,w,y,row)
    if(row===12||row===8)hood(b,y+wh+.637,0,w+.22,row===12?blue:red)
    if(row===6||row===8)pots(b,y+.61,1.318,.924,6)
    if(row===12) {
      b.box(-1.218,y+.48,.77,.99,.067,.694,wood)
      for(const s of [-1,1])b.box(-1.218+.398*s,y+.216,.77,.12,.452,.61,coal)
      b.rod([-1.29,y+.505,.79],[-1.29,y+.77,.79],.097,warm,6,.078)
    }
    if(row===10 || row===3) {
      for(let i=0;i<5;i++) {
        const x=(i-2)*.704,d=.517+i%3*.16
        b.quad([x-.287,y+1.92-d,.95],[x+.273,y+1.93-d,.88],
          [x+.294,y+1.862,.624],[x-.305,y+1.841,.631],i%2?white:i===2?red:blue)
      }
      b.beam([-2.308,y+1.919,.62],[2.304,y+1.901,.62],.032,.032,coal)
      for(const s of [-1,1])b.box(s*2.277,y+.946,.627,.057,1.9,.07,grey)
    }
    b.pop()
    ctx.solid(f.x-x,y-.104,f.z-.652,w,.213,1.304,{tag:'platform'})
  }
  for(const j of [2,3,5,8,10,12,13]) {
    const x=pitch*(j%3===0?1.5:-1.5)
    const y=sills[j]
    if(j===13 || j===5)hood(b,y+wh+.28,x,1.741,blue)
    else if(j!==12)cooler(b,x,y,.956)
  }
}

// Air units and awnings occur in small groups, a broken repeat against
// the long rest of a window bay. The service stair has a continuous riser.
export function weather(q,face,base) {
  const {b,p,pitch,cols,rows,y,floor,seed,front,w,shared}=q
  if(shared || (base && face.letter==='wall'))return
  const apron=p.sort===6||p.sort===1||p.sort===5
  const shop=p.sort===2||p.sort===3
  const back=!front && face.dir!==['+z','+x','-z','-x'][p.side]
  const boxes=apron||shop
  const riser=back && (face.seed%3===0||p.model==='press')
  if(riser){
    const x=(seed%2?1:-1)*pitch*(cols/2-1)
    const coat=shop?enamel:p.shade
    b.box(x,y+floor*rows*.5,.25,.123,floor*rows-.17,.131,coat)
    b.box(x+.126,y+floor*rows*.5,.226,.062,floor*rows-.15,.066,p.glaze)
    for(let i=0;i<rows;i+=2) {
      const t=y+floor*i+.491
      b.box(x+.065,t,.207,.387,.108,.288,p.shade)
      plate(b,x-.113,t,.095,.572,.196,p.mass)
    }
  }
  if(!front && p.model==='truss' && !riser && face.street && rows>6) {
    const count=Math.max(1,Math.round(rows/6))
    const h=rows*floor/count
    const a=w*.453
    for(let j=0;j<count;j++) {
      const start=y+j*h+.1
      const x=j%2?a:-a
      b.beam([x,start,.22],[-x,start+h-.14,.22],.316,.49,p.shade,[0,0,1])
      b.beam([x,start,.473],[-x,start+h-.14,.473],.084,.053,p.glaze,[0,0,1])
    }
  }
  if(front && (p.model==='loggia'||p.model==='drum'||p.model==='truss'))return
  for(let i=1+(seed%2);i<rows;i+=3) {
    const j=(17*i+seed)%cols
    const x=pitch*(j+.5-cols/2), h=y+floor*i
    if(!base&&i===1&&x>0)continue
    if(boxes && (i+seed)%5===3) {
      cooler(b,x,h+floor*.24,.991)
    } else if(apron && (i*3+seed)%5<2 && p.model!=='reeds') {
      hood(b,h+floor*.903,x,pitch*.736,seed%3===0?blue:red)
    } else if(shop || !apron) {
      const d=pitch*.602
      const v=h+floor*.882
      b.quad([x-d/2,v-.528,.396],[x+d/2,v-.528,.396],
        [x+d/2,v,.033],[x-d/2,v,.033],(i+seed)%2?p.coping:enamel)
      b.quad([x-d/2,v,.033],[x+d/2,v,.033],
        [x+d/2,v-.528,.396],[x-d/2,v-.528,.396],p.shade)
      plate(b,x,v-.606,d,.086,.402,p.glaze)
      for(const sign of [-1,1]) {
        const a=x+sign*d*.428
        b.quad([a,v-.81,.044],[a+.049,v-.81,.044],[a+.084,v-.532,.372],
          [a-.039,v-.536,.372],p.coping)
      }
    } else if(!front)pots(b,h+floor*.193,.226,x,4)
  }
}
