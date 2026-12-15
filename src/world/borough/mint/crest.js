import {bays} from '../fronts.js'
import {
  pair, brass, gilt, green, verdigris, blue, steel, shadow, amber, ruby,
  panel, floor, line, jewel, faces, rectangle, frustum, reed
} from './workshop.js'
import {reserve} from './spire.js'

const coal={kind:'iron',color:0x393b50}
const dark={kind:'zinc',color:0x664557}
const copper={kind:'zinc',color:0xbd7355}
const zinc={kind:'zinc',color:0x93aaa1}
const clay={kind:'brick',color:0x95413d}
const chalk={kind:'stone',color:0xe7ba8d}
const pane={kind:'glass',color:0x53667e}

// The clearing house has a glazed winter floor in its sloping eaves. Down
// each side, a pair of inclined copper ribbons ties the floors together.
// The three returns along the slope double as service catwalks.
export function clearingHouse(p,lot,skin) {
  const start=p.masses.length
  const m=lot(skin,[0,0,29,54,63],[2,8,27,51,131],[5,14,26,44,179])
  const floors=p.masses.slice(start)
  const x=m.x, z=m.z, w=19.6, d=28
  const top=m.top
  const stations=[[-14,1.3],[6,18.9],[10,18.9],[14,4.2]]
  const pitch=(i,t)=>{
    const [z,h]=stations[i],[u,y]=stations[i+1]
    return [z+t*(u-z),h+t*(y-h)]
  }
  m.roof=false
  for(const q of floors) q.trim=q.mural=false
  // The long north pitch and its landing are walkable. The near-vertical
  // return is a wall with a changing setback for climbing and gripping.
  const [startZ,low]=stations[0], [ridge,high]=stations[1], endZ=stations[2][0]
  p.solid(x,top+low*.5,z+(startZ+ridge)*.5,w,high,ridge-startZ,{slope:(high-low)/(ridge-startZ)})
  // Recess the landing cap by a foot radius. A full-height vertical face
  // at the crest would catch the toe before the heel has finished climbing.
  const lip=.35
  p.solid(x,top+(high-lip)*.5,z+(ridge+endZ)*.5,w,high-lip,endZ-ridge)
  p.solid(x,top+high-lip*.5,z+(ridge+lip+endZ)*.5,w,lip,endZ-ridge-lip)
  for(let j=0;j<6;j++) {
    const [u,y]=pitch(2,(j+.5)/6)
    p.solid(x,top+y*.5,z+u,w,y,(stations[3][0]-endZ)/6)
  }
  p.solid(x+6.79,top+23.16,z+8,.41,8.52,.41)
  p.draw(Infinity,b=>{
    b.push(x,top,z)
    for(const a of pair) {
      b.box(a*w*.49,.46,0,.61,.92,d+.47,brass)
      const v=w*.5*a, end=stations[a<0 ? 0 : 3][1]
      panel(b,0,end*.5,a*d*.5,w,end,coal)
      for(let i=0;i<3;i++) {
        const [u,y]=stations[i],[r,h]=stations[i+1]
        b.quad([v,0,u],[v,0,r],[v,h,r],[v,y,u],pane)
        b.beam([v,y,u],[v,h,r],.61-i*.026,.73,gilt)
        if(a>0) b.quad([-v,y,u],[v,y,u],[v,h,r],[-v,h,r],dark)
      }
      b.box(v,9.33,7.95,.81,19.2,1.61,copper)
    }
    b.box(0,18.73,8,w+.72,.51,4.18,copper)
    b.rod([6.79,18.86,8],[6.79,27.42,8],.32,coal,5,.09)
    for(let j=0;j<7;j++){
      const [u,y]=pitch(0,.06+j*.13)
      b.box(0,y+.12,u,w-.21,.39,.57,j%3 ? copper : brass)
    }
    b.pop()
    for(const q of floors) faces(b,q,f=>{
      const lo=bays(f).y0
      const side=Math.abs(f.nx)>.99
      const primary=side ? copper : brass
      const w=f.width-1.53
      for(const a of pair) {
        b.box(a*w*.5,(lo+q.top)*.5,.182,1.19,q.top-lo,.55,primary)
      }
      if(side) panel(b,0,q.top-1.41,.21,f.width,1.81,dark)
    })
  })
  p.draw(240,b=>{
    b.push(x,top,z)
    b.box(6.79,27.43,8,.26,.41,.26,ruby)
    for(const a of pair) {
      b.push(a*w*.5,0,0,a*Math.PI*.5)
      for(let j=0;j<8;j++) {
        const [u,y]=pitch(0,.081+j*.12)
        panel(b,-a*u,(y-.56)*.5,.148,1.74,y-1.53,dark)
        panel(b,-a*u,y-.92,.19,1.74,.61,amber)
      }
      b.pop()
    }
    b.pop()
    for(const q of floors) faces(b,q,f=>{
      const {cols,w,y0,h}=bays(f), high=q.top-y0
      for(const a of pair)
        panel(b,a*(f.width*.5-.72),y0+high*.5,.535,.19,high,gilt)
      const along=Math.abs(f.nx)>.99
      for(let j=1;j<cols;j+=2) {
        const u=w*(j-cols*.5)
        panel(b,u,y0+high*.5,.26,.49,high,along ? copper : coal)
      }
      for(let j=4;y0+j*h<q.top-2;j+=5)
        panel(b,0,y0+j*h,.18,f.width-.28,.71,along ? brass : copper)
    })
  })
  p.draw(128,b=>{
    b.push(x,top,z)
    for(let j=-4;j<=4;j++) {
      const u=j*1.94
      for(let i=0;i<3;i+=2){
        const [z,h]=stations[i],[v,y]=stations[i+1]
        b.beam([u,h+.17,z],[u,y+.17,v],.17,.18,copper)
      }
    }
    for(const a of pair) {
      b.push(a*w*.5,0,0,a*Math.PI*.5)
      for(let j=0;j<8;j++) {
        const [u,y]=pitch(0,.081+j*.12)
        const count=Math.max(1,Math.round((y-1.36)/2.2))
        const h=(y-2.12)/count
        for(let k=0;k<count;k++)
          panel(b,-a*u,.42+(k+.5)*h,.238,1.44,h-.3, (k+3*j)%8===1 ? amber : pane)
        panel(b,-a*u+.96,(y-.56)*.5,.295,.15,y-.86,copper)
      }
      for (let j=0;j<17;j++)
        panel(b,-a*8,1.09+j,.49,1.17,.3,dark)
      b.pop()
    }
    b.pop()
    for(const q of floors) faces(b,q,f=>{
      const {cols,w,y0,h}=bays(f)
      for(let j=1;j<cols;j++) {
        const u=w*(j-cols*.5)
        const color=j%2===0 ? dark : copper
        reed(b,u,y0,q.top-.3,.72,.32,color,coal,brass)
        jewel(b,u,q.top-1.44,.455,.94,2.24,gilt,copper)
      }
      for(let j=2;y0+j*h<q.top-1;j+=3)
        panel(b,0,y0+j*h,.213,f.width-.16,.21,coal)
      for(const a of pair) {
        const u=a*(f.width*.5-.72)
        line(b,u,q.top-.4,u-a*2.4,q.top-3.4,.6,.27,brass)
      }
    })
  })
}

// A boiler room on a short brick plinth, with two or three uneven ducts.
// Alternating glazed courses and bands of soot show where the metalwork
// has been repaired. Some survive on former mills converted to studios.
export function flues(p,m,x,z,h,count=2,turn=false) {
  const y=m.top
  const width=count*2.3+.78, material=(m.seed>>8)&1 ? clay : {kind:'brick',color:m.color}
  const rotation=turn ? Math.PI*.5 : 0
  const header=h>8 ? green : chalk
  reserve(m,x,z,turn ? 3 : width+.5,turn ? width+.5 : 3)
  p.solid(x,y+1,z,width,2,2.22,{yaw:rotation})
  const pipes=[]
  for(let i=0;i<count;i++){
    const u=(i-(count-1)*.5)*2.3
    const top=h-(count-i-1)*.79
    const w=i===0 ? 1.3 : 1.01
    pipes.push({u,top,w})
    p.solid(x+(turn ? 0 : u),y+1+top*.5,z-(turn ? u : 0),w,top-2,w)
  }
  p.draw(Infinity,b=>{
    b.push(x,y,z,rotation)
    b.box(0,.986,0,width,2.028,2.22,material)
    for(const {u,top,w} of pipes) {
      b.box(u,top*.5+.83,0,w,top-2.1,w,material)
      b.box(u,top-.27,0,w+.43,.54,w+.41,header)
    }
    b.pop()
  })
  p.draw(240,b=>{
    b.push(x,y,z,rotation)
    b.box(0,1.88,0,width+.3,.26,2.49,header)
    for(const {u,top,w} of pipes) {
      b.box(u,top-1.19,0,w+.11,.25,w+.11,coal)
      floor(b,u,top+.07,0,w-.23,w-.23,shadow)
    }
    b.pop()
  })
  p.draw(135,b=>{
    b.push(x,y,z,rotation)
    floor(b,0,.07,0,width+.52,2.81,shadow)
    rectangle(b,width,2.22,w=>{
      const count=Math.ceil(w/1.5)
      for(let i=0;i<count;i++){
        const u=w*((i+.5)/count-.5)
        panel(b,u,1.01,.06,w/count-.31,1.28,coal)
        for(let j=0;j<5;j++) panel(b,u,.61+j*.2,.12,w/count-.41,.085,green)
      }
    })
    for(const {u,top,w} of pipes) {
      b.push(u,0,0)
      b.box(0,2.34,0,w+.23,.51,w+.25,coal)
      rectangle(b,w,w,()=>{
        for(let j=0;j<3;j++)
          panel(b,0,top-.59-j*.21,.066,w,.079,j===1 ? shadow : zinc)
      })
      b.box(0,top-.026,0,w+.13,.131,w+.13,coal)
      floor(b,0,top+.116,0,w-.25,w-.25,shadow)
      if (top>8) {
        const n=Math.floor((top-3)/2)
        for(let i=0;i<n;i++) b.box(0,3.18+i*1.71,0,w+.091,.13,w+.091,steel)
      }
      b.pop()
    }
    b.pop()
  })
}

// A little roof hoist over the winding room of the old paper works. Its
// open lattice rests on a turntable with the winch drum tucked behind it.
export function hoist(p,m,x,z,turn=0) {
  const y=m.top, a=turn*Math.PI*.5
  const pad=(u,v,h,w,t,d)=>p.solid(x+u*Math.cos(a)+v*Math.sin(a),y+h,z-u*Math.sin(a)+v*Math.cos(a),w,t,d,{yaw:a})
  const yellow={kind:'iron',color:0xd48745}
  const face=(range,fn)=>p.draw(range,b=>{
    b.push(x,y,z,a)
    fn(b)
    b.pop()
  })
  const centre=x+2.68*Math.cos(a), depth=z-2.68*Math.sin(a)
  reserve(m,centre,depth,turn%2 ? 5 : 16.7,turn%2 ? 16.7 : 5)
  pad(0,0,2.42,3.07,4.84,3.11)
  pad(0,0,8.08,1.44,6.52,1.38)
  pad(2.48,0,6.16,15.78,.65,1.56)
  pad(-3.79,0,5.64,2.41,2.11,1.69)
  face(Infinity,b=>{
    b.box(0,2.32,0,3.07,4.63,3.11,clay)
    b.box(0,4.61,0,3.53,.38,3.74,chalk)
    b.box(0,8.06,0,1.44,6.56,1.38,coal)
    b.box(-3.79,5.64,0,2.41,2.11,1.69,copper)
    b.box(2.48,6.16,0,15.78,.65,1.56,yellow)
    for(const s of pair) {
      b.beam([.15,11.33,.45*s],[9.86,6.39,.45*s],.16,.14,coal)
      b.beam([-.15,11.36,.45*s],[-5.23,6.38,.45*s],.16,.14,coal)
    }
  })
  face(240,b=>{
    b.box(0,11.14,0,1.76,.46,1.68,yellow)
    b.box(10.06,5.73,0,.19,1.08,1.82,coal)
    b.box(10.06,4.27,0,.092,2.45,.11,yellow)
    b.box(10.06,3.11,0,.38,.31,.29,coal)
    b.box(2.51,7.41,0,12.78,.21,1.07,yellow)
    for(const s of pair) {
      for(let j=0;j<14;j++) {
        const u=-3.81+j*.91
        line(b,u,6.44,u+.45,7.4,s*.57,.146,yellow)
        line(b,u+.45,7.4,u+.91,6.44,s*.57,.146,yellow)
      }
    }
  })
  face(126,b=>{
    rectangle(b,3.07,3.11,w=>{
      panel(b,0,2.7,.071,w-.36,2.15,coal)
      for(let j=-1;j<=1;j++) {
        panel(b,j*.81,2.78,.124,.67,1.59,j===1 ? amber : pane)
        panel(b,j*.81,3.04,.19,.72,.095,blue)
      }
      panel(b,0,1.66,.175,w-.18,.14,chalk)
      panel(b,0,1.01,.15,w-.61,.18,m.accent)
    })
    b.rod([-3.78,6,-1.01],[-3.78,6,1.01],.72,coal,10)
    for(const s of pair) {
      b.rod([-3.78,6,.96*s],[-3.78,6,1.14*s],.45,yellow,8)
      for(let j=0;j<11;j++)
        panel(b,0,7.81+.29*j,s*.74,1.23,.092,yellow)
    }
    b.box(.05,11.52,0,.24,.31,.23,ruby)
    for(let j=0;j<4;j++) {
      b.box(9.88-j*.48,6.21,0,.21,.72,1.64,coal)
      b.box(-5.03+j*.23,6.22,0,.09,.72,1.64,coal)
    }
    b.box(9.92,3,0,.19,.39,.2,coal)
    b.box(10.11,2.81,0,.37,.12,.09,yellow)
  })
}

// Lookouts on the tower hotels. A standing-seam copper roof, with a
// wicket for each side of the old observation floor. Small iron finials
// on the crest still mark the original positions of the flag lines.
export function lookout(p,m,x,z,h=9,verdant=false) {
  reserve(m,x,z,11.4,11.4)
  const y=m.top+7.7, material=verdant ? green : dark
  const trim=verdant ? chalk : copper
  const cap=p.mass(x-4.86,z-4.86,x+4.86,z+4.86,y,m.type,m.color,
    {base:m.top,roof:false,trim:false,mural:false,accent:m.accent,familySeed:m.familySeed})
  const count=6
  for(let j=0;j<count;j++) {
    const r=9.94-6.9*(j+.5)/count
    p.solid(x,y+h*(j+.5)/count,z,r,h/count,r)
  }
  p.solid(x,y+h+.38,z,3.28,.76,3.28)
  p.solid(x,y+h+2.3,z,.58,3.08,.58)
  p.draw(Infinity,b=>{
    b.push(x,y,z)
    b.box(0,-.31,0,10.62,.68,10.57,trim)
    frustum(b,0,h,9.94,9.94,3.04,3.04,material)
    b.box(0,h+.33,0,3.28,.86,3.28,brass)
    b.rod([0,h+.74,0],[0,h+3.82,0],.412,brass,5,.092)
    for (const a of pair) for (const c of pair) {
      b.box(a*4.57,-3.95,c*4.57,.98,7.69,.96,trim)
      b.beam([a*4.94,0,c*4.94],[a*1.58,h,c*1.58],.19,.21,brass)
    }
    b.pop()
  })
  p.draw(240,b=>{
    faces(b,cap,()=>{
      panel(b,0,y-4.18,.115,5.15,6.32,material)
      for(const s of pair)
        panel(b,1.22*s,y-4.2,.192,2.08,5.26,amber)
      panel(b,0,y-4.75,.23,5.31,.43,material)
      jewel(b,0,y-1.53,.281,2.39,1.47,gilt,trim)
    })
  })
  p.draw(138,b=>{
    b.push(x,y,z)
    rectangle(b,9.72,9.72,()=>{
      for (const s of pair) {
        reed(b,s*2.93,-7.69,-.52,.64,.29,trim,material)
        panel(b,1.22*s,-4.21,.27,.095,5.45,material)
        for(let j=0;j<4;j++) {
          const u=.39+j*.86
          b.beam([s*u,0,.21],[s*u*.32,h,-3.27],.072,.11,verdant ? verdigris : copper)
        }
        line(b,s*2.55,-3.95,s*.05,-1.41,.36,.13,material)
      }
      panel(b,0,-6.82,.28,5.78,.15,brass)
      panel(b,0,-3.17,.29,5.12,.135,brass)
      panel(b,0,-1.14,.15,6.66,.13,brass)
    })
    b.rod([0,h+1.24,0],[0,h+1.67,0],.59,material,7)
    b.rod([0,h+3.7,0],[0,h+4.03,0],.17,ruby,7)
    for(const s of pair) for(const c of pair) {
      b.box(s*4.58,-1.21,c*4.58,1.13,.34,1.17,material)
      b.box(s*4.57,-6.93,c*4.57,1.12,.41,1.28,material)
    }
    b.pop()
  })
}
