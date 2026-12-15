import { coat,lamp,black,ink,iron,edge,steel,brass,navy,ruby,sunlight,lens,pane,flat,stroke } from './kit.js'
import { stamp,mark } from './press.js'

// Derrick nos. 5 and 6 still run on the inlaid rails. The west crane
// reaches out across the yard to the cargo waiting on the apron. Keep
// the middle lane open right up to the drums, in both directions.
export function cranes(p){
  crane(p.at(-20,0,43),56.05,30,18,0xb84c36,0xec834a)
  crane(p.at(15,0,14),41.05,-9,-12,0x316875,0x679e9e)
}

function crane(p,height,dx,dz,paint,trim){
  const length=Math.hypot(dx,dz), rear=length>20?13:10
  const h=height, top=h+8, turn=Math.atan2(dx,dz)
  const j=p.at(0,0,0,turn)
  const enamel=coat(paint), sun=coat(trim), worn=coat(0xf2cf93)
  const base=8.45, foot=3.12, mast=h-4.5
  const load=length-1.45, drop=length>20?18:10
  for(const x of [-foot,foot]){
    for(const z of [-foot,foot]){
      p.solid(x,.66,z,1.85,1.32,3.1)
      p.solid(x,base/2,z,1.14,base,1.48)
    }
  }
  p.solid(0,base,0,8.55,1.1,8.55)
  p.solid(0,base+1,0,6.4,1.2,6.4,{r:3.2})
  p.solid(0,(base+1.6+mast)/2,0,3.26,mast-base-1.6,3.26)
  for(let y=base+11;y<mast-3;y+=12)for(const s of [-1,1])p.solid(s*2.09,y,0,1.32,.31,3.1)
  // On the turntable the forward +Z axis follows the boom. Real faces
  // on the machine house, counterweight and travelling tip accept grips.
  j.solid(0,mast,0,7.1,.76,8.1)
  j.solid(-.68,mast+1.1,-.38,4.32,2.5,5.9)
  j.solid(2.18,mast+1.47,1,2.06,2.34,3.6)
  j.solid(0,h-1.19,(length-rear)*.5,3.45,2.38,length+rear)
  j.solid(0,h-1.76,-rear+1.55,4.95,4.16,3.1)
  j.solid(0,h-.7,length,5,1.4,5)
  j.solid(0,h+3.99,0,1.6,7.98,1.6)
  j.solid(0,top,0,3.34,.41,2.95)
  j.solid(0,h-2.62,load,3.77,.49,1.83)
  j.solid(0,h-drop-.4,load,3.5,1.24,1.45)
  p.light(0,6.5,1.4,10,0xffab63,1.1)
  j.light(2.7,mast+1.6,3.35,5,0xff985d,.91)

  p.draw(Infinity,b=>{
    for(const x of [-foot,foot]){
      for(const z of [-foot,foot]){
        b.box(x,.66,z,1.85,1.32,3.1,ink)
        b.box(x,4.55,z,1.14,7.98,1.48,enamel)
      }
    }
    b.box(0,base,0,8.55,1.1,8.55,iron)
    b.rod([0,base+.5,0],[0,base+1.6,0],3.2,sun,8)
    // An enclosed lift, with a gap behind the main angles for conduit.
    b.box(0,(base+1.6+mast)/2,0,2.48,mast-base-1.6,2.48,iron)
    for(let k=0;k<4;k++){
      b.push(0,0,0,k*Math.PI/2)
      b.box(1.43,(base+1.6+mast)/2,1.43,.4,mast-base-1.6,.4,enamel)
      const n=Math.round((mast-base-1.6)/3.5)
      for(let i=0;i<n;i++){
        const a=i%2?-1.35:1.35,y=base+1.6+(mast-base-1.6)*i/n
        const end=y+(mast-base-1.6)/n
        b.quad([a,y-.18,1.53],[a,y+.18,1.53],[-a,end+.18,1.53],[-a,end-.18,1.53],sun)
      }
      b.pop()
    }
    for(let y=base+11;y<mast-3;y+=12)for(const s of [-1,1])b.box(s*2.09,y,0,1.32,.31,3.1,enamel)
  })
  j.draw(Infinity,b=>{
    b.box(0,mast,0,7.1,.76,8.1,iron)
    b.box(-.68,mast+1.28,-.38,4.32,2.32,5.9,enamel)
    b.box(2.18,mast+1.45,1,2.06,2.34,3.6,navy)
    pane(b,2.18,mast+1.55,2.855,1.83,1.35,cabinLight)
    b.box(0,h-.19,(length-rear)*.5,3.45,.38,length+rear,sun)
    b.box(0,h-2.18,(length-rear)*.5,3.42,.4,length+rear,enamel)
    const n=Math.ceil((length+rear)/2.3)
    for(const x of [-1.46,1.46]){
      for(let i=0;i<n;i++){
        const a=i%2?-.2:-2.17,z=(length+rear)*i/n-rear
        const end=z+(length+rear)/n
        b.quad([x,h+a-.18,z],[x,h+a+.18,z],[x,h-2.37-a+.18,end],[x,h-2.37-a-.18,end],sun)
      }
      stroke(b,[x,h,-rear+2],[x*.41,top-.1,0],.18,ink)
      stroke(b,[x,h,length-1],[x*.41,top-.1,0],.16,iron)
      stroke(b,[x,h,length*.46],[x*.41,top-.1,0],.11,iron)
    }
    b.box(0,h-1.76,-rear+1.55,4.95,4.16,3.1,iron)
    b.box(0,h-.7,length,5,1.4,5,sun)
    pane(b,0,h-.82,length+2.56,2.1,.26,sunlight)
    b.box(0,h+3.99,0,1.6,7.98,1.6,enamel)
    b.box(0,top,0,3.34,.41,2.95,worn)
    b.box(.32,top+.42,0,.53,.5,.53,lens)
    pane(b,.32,top+.56,0,.53,.72,{...lens,ao:.375})
    pane(b,0,h-.75,length+2.617,.53,.72,{...sunlight,ao:.375})
    b.box(0,h-2.62,load,3.77,.49,1.83,ink)
    for(const x of [-1.33,1.33])stroke(b,[x,h-2.5,load],[x,h-drop,load],.093,ink)
    b.box(0,h-drop-.4,load,3.5,1.24,1.45,worn)
  })
  details(p,j,{height,mast,length,rear,load,drop,top,base,foot,enamel,worn,sun})
}

const cabinLight=lamp(0xffc282,-1.39)

function details(p,j,{height:h,mast,length,rear,load,drop,top,base,foot,enamel,worn,sun}){
  const span=length+rear
  p.draw(190,b=>{
    for(let k=0;k<4;k++){
      b.push(0,0,0,k*Math.PI/2)
      for(const side of [-1,1]){
        b.beam([side*foot,4.7,foot],[side*.64,base-.35,foot],.39,.45,enamel)
      }
      pane(b,0,base,4.29,7.26,.65,sun)
      pane(b,0,base-.31,4.33,2.65,.21,sunlight)
      if(k%2)for(let y=base+11;y<mast-3;y+=12){
        stroke(b,[-1.49,y+1,2.67],[1.49,y+1,2.67],.079,brass)
        for(const s of [-1,1]){
          stroke(b,[s*1.49,y,2.67],[s*1.49,y+1,2.67],.096,iron)
          stroke(b,[s*1.49,y+1,2.67],[s*1.49,y+1,1.57],.079,brass)
          stroke(b,[s*1.49,y-1.21,1.52],[s*1.49,y,2.67],.143,enamel)
        }
      }
      b.pop()
    }
    b.box(0,base-.58,.04,2.13,.29,2.13,ink)
    flat(b,0,base-.74,.04,1.79,1.79,sunlight)
  })
  p.draw(82,b=>{
    for(const x of [-foot,foot]){
      for(const z of [-foot,foot]){
        b.push(x,0,z)
        flat(b,0,.018,0,2.4,3.84,black)
        b.box(0,1.29,0,1.96,.16,3.2,sun)
        for(const sign of [-1,1]){
          b.push(0,0,0,sign*Math.PI/2)
          // Keeper plate, greased wheel faces and axle bosses.
          for(const d of [-.83,.83]){
            b.rod([d,.65,.925],[d,.65,.98],.52,black,9)
            b.rod([d,.65,.986],[d,.65,1.07],.185,steel,6)
          }
          pane(b,0,4.57,.583,1.45,5.62,iron)
          pane(b,.48,4.4,.599,.098,6.03,steel)
          for(let i=0;i<4;i++)pane(b,-.2,1.53+i*.27,.6,.95,.11,worn)
          b.pop()
        }
        b.pop()
      }
    }
    // The service ladder changes side at the inspection collars.
    for(let y0=base+1.6,k=0;y0<mast;k++){
      const high=Math.min(y0+(k?12:9.4),mast),u=k%2?-.81:.81
      b.push(0,0,0,Math.PI*.5)
      for(const x of [u-.3,u+.3])stroke(b,[x,y0,1.91],[x,high,1.91],.061,steel)
      for(let y=y0+.2;y<high;y+=.39)pane(b,u,y,1.91,.66,.066,worn)
      b.pop()
      y0=high
    }
    for(const x of [-1,1])stroke(b,[x*1.28,base+.54,-1.67],[x*1.28,mast,-1.67],.16,steel)
  })
  p.draw(82,b=>{
    for(const x of [-foot,foot])for(const z of [-foot,foot]){
      b.push(x,0,z,z>0?0:Math.PI)
      stamp(b,5,0,.66,1.562,1.67,.71)
      stamp(b,2,.02,1.94,.754,.66,.33)
      b.pop()
    }
    for(let k=0;k<4;k++){
      b.push(0,0,0,k*Math.PI*.5)
      stamp(b,length>20?3:4,0,base,4.385,2.8,1.01)
      b.pop()
    }
  },'wharf')
  j.draw(190,b=>{
    // Counterweights in their cradle and the catwalk over the jib.
    for(const s of [-1,1]){
      b.box(s*2.26,h-1.66,-rear+1.55,.26,4.37,3.31,sun)
      b.box(s*1.73,h-.26,(length-rear)*.5,.114,.19,span,enamel)
      b.box(s*1.69,h-2.18,(length-rear)*.5,.15,.15,span,sun)
      stroke(b,[s*1.51,h+.72,-rear+3],[s*1.51,h+.72,length-2.5],.064,worn)
      for(let z=3;z<span-2.3;z+=3)stroke(b,[s*1.51,h,z-rear],[s*1.51,h+.72,z-rear],.07,iron)
      b.box(s*2.15,h+.04,length,.31,.31,4.82,iron)
      pane(b,s*2.12,h-.31,length+2.55,.47,.43,lens)
      b.beam([s*2.03,h-.36,0],[s*.68,top,0],.37,.38,sun)
      b.rod([s*.51,top-.68,.03],[s*1.27,top-.68,.03],.59,iron,8)
    }
    b.box(0,mast-.38,0,3.9,.28,4.25,enamel)
    // Sloping rain visor and warm light in the cab.
    b.box(2.2,mast+2.53,1.1,2.4,.19,4,sun)
    b.box(2.2,mast+.7,1.1,2.21,.66,3.55,worn)
    for(const dx of [1.32,2.27,3.04])b.box(dx,mast+1.68,2.91,.092,1.61,.16,ink)
    b.push(2.18,mast+1.63,1,Math.PI/2)
    pane(b,-.68,0,1.06,2.01,1.29,coat(0xef9874,'glass',.79))
    pane(b,.94,0,1.06,.71,1.29,coat(0x97779a,'glass'))
    pane(b,-1.15,-.18,1.08,.9,.34,cabinLight)
    b.pop()
    for(const x of [-1.34,1.34]){
      b.rod([x-.26,h-2.28,load],[x+.26,h-2.28,load],.65,iron,8)
      b.rod([x-.29,h-drop,load],[x+.29,h-drop,load],.6,iron,8)
      stroke(b,[x,h-2.6,load+.42],[x,h-drop,load+.42],.055,steel)
    }
    for(const y of [-.5,.5])pane(b,0,h-drop-.4+y,load+.75,3.25,.13,ink)
  })
  j.draw(73,b=>{
    flat(b,0,h+.029,(length-rear)*.5,1.95,span-.54,ink)
    for(let i=0;i<span-1;i+=1.24){
      const z=i-rear+.45
      flat(b,0,h+.047,z,1.93,.068,steel)
      flat(b,1.07,h+.034,z,.09,1.06,i%3<1?ruby:worn)
    }
    flat(b,0,h+.057,length,3.79,4.87,enamel)
    for(const x of [-1.34,1.34]){
      flat(b,x,h+.07,length,.16,4.06,worn)
      b.box(x,h+.08,length+2.28,.73,.22,.36,ink)
    }
    flat(b,0,h+.07,length+1.99,2.7,.13,worn)
    for(let i=0;i<5;i++)pane(b,0,h+.14-i*.78,-rear-.027,4.4,.082,black)
    for(const x of [-1,1])for(const z of [-1.23,1.23]){
      b.box(x*1.29,top+.225,z,.14,.24,.14,ink)
    }
    // A small wind sock high over the control house.
    b.rod([-2.87,mast,2.61],[-2.87,h+.28,2.61],.055,steel,5)
    for(let i=0;i<4;i++){
      const a=[-2.87+i*.23,h-.12-i*.12,2.61+i*.31]
      const end=[a[0]+.23,a[1]-.12,a[2]+.31]
      b.rod(a,end,.235-i*.033,i%2?worn:ruby,6,.202-i*.033,false)
    }
    for(let i=0;i<6;i++)pane(b,-.64,mast+.68+i*.193,2.59,3.29,.12,ink)
    stroke(b,[1.49,mast+1.08,2.953],[2.15,mast+1.93,2.99],.06,black)
    b.box(2.74,mast+1.4,3.03,.13,.2,.19,edge)
  })
  j.draw(112,b=>{
    stamp(b,5,0,h-drop-.4,load+.77,3.44,.85)
    stamp(b,5,0,h-.36,length+2.58,2.9,.26)
    mark(b,length>20?3:4,0,h+.084,length,2.43,.99)
    b.push(0,0,0,Math.PI)
    stamp(b,length>20?3:4,0,h-1.54,rear+.07,4.1,1.8)
    b.pop()
    b.push(0,0,0,-Math.PI/2)
    stamp(b,0,-.27,mast+1.39,2.896,4.82,1.79)
    b.pop()
  },'wharf')
}
