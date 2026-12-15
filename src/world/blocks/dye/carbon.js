import {brass,brick,course,first,grade,ink,ledge,metal,pair,pier,plate,service,stone} from './architecture.js'
import {cafeChair,rail,windowbox} from './landings.js'

// Dark manganese brick, green metal spandrels, pale stone on the high
// faces of the pilasters. All three levels share one structural grid.
const bronze=metal(0x986456), dark=brick(0x4b3e51), body=brick(0x674a50)
const ash=stone(0xb6886f), light=stone(0xe4b582), green=metal(0x31535b)
const copper=metal(0x639087), amber={color:0xff934a,glow:-1.56}
const plaster={wall:body,roof:0x565164}
const high=48.76, terrace=60.58, neck=68.46

function lancet(b,x,y,z,h,w,mat) {
  const v=h-w*.63
  plate(b,x,y,z,w,v,mat)
  b.tri([x-w*.5,y+v,z],[x+w*.5,y+v,z],[x,y+h,z],mat)
}

function faceLevel(face,index,cols,rows) {
  const {b,width:w,top,bottom,near,pane,f,solid}=face
  const low=index?bottom:first
  const floor=(top-.62-low)/rows, step=(w-.96)/cols
  const entry=index&&f.nx
  if(!index&&!f.store) service(face,[-7.4,6.3],[-3.15,.17,3.41])
  if(!index) {
    course(face,first,[[-.187,0],[-.141,.52,dark],[-.015,.52,bronze],[.02,.57,brass],[.1,.57,light],[.144,0,ash]])
  }
  for(let j=0;j<=cols;j++) {
    const x=(j-cols*.5)*step
    const heavy=j%2===0 || cols===4
    const depth=heavy?.422:.267
    const span=heavy?.596:.366
    const tip=top+(heavy?.74:.33)
    const lighter=j===2||j===cols-2
    pier(b,x,low,depth,span,tip-low,heavy?ash:body,dark)
    if(heavy) {
      pier(b,x,low+.47,depth+.089,.302,tip-low-.49,lighter?bronze:body,bronze,depth)
      lancet(b,x,tip-3.37,depth+.122,2.95,.157,lighter?amber:brass)
      near(g=>{
        plate(g,x-.105,low+.567,depth+.115,.041,tip-low-4,light)
        for(let k=0;k<3;k++) {
          const v=tip-3.93+.16*k
          plate(g,x,v,depth+.138,.321+k*.083,.08,light)
        }
      })
      b.box(x,tip-.075,depth*.5,span+.11,.243,depth+.247,light)
      b.quad([x+span/2,top+.311,0],[x-span/2,top+.311,0],[x-span/2,tip,0],[x+span/2,tip,0],ash)
    }
  }
  for(let j=0;j<cols;j++) {
    const x=(j+.5-cols*.5)*step
    const key=j*rows
    const ww=step-.918
    const central=j===cols/2-1||j===cols/2
    plate(b,x,low,.049,ww+.216,top-low-.31,central?green:dark)
    for(let i=0;i<rows;i++) {
      const y=low+floor*i
      const lightFloor=i===rows-2 || i===5&&f.nx
      const entrance=entry&&i===0&&j===cols/2
      const type=entrance?'arch':'steel'
      pane(x,y+(entrance?.105:.7),ww,entrance?2.91:floor*.68,key+i,type,.105,
        lightFloor&&j<3&&index!==2 ? j===2?'bright':'soft' : null)
      if(!entrance) {
        const trim=index===0&&i%4===1 || i===rows-1
        const a=ww*.5+.112
        plate(b,x,y+.48,trim?.224:.132,2*a,.207,central?copper:bronze)
        if(trim) b.quad([x-a,y+.687,.224],[x+a,y+.687,.224],[x+a,y+.687,.05],[x-a,y+.687,.05],light)
      } else {
        ledge(b,x,y,.324,ww+.075,.108,ash)
        ledge(b,x,y+3.03,.716,ww+.139,.077,bronze,light)
        plate(b,x,y+2.98,.14,.7,.1,amber)
      }
    }
    if(central) {
      pier(b,x,low+.3,.19,.082,top-low-.62,bronze,dark)
      near(g=>{
        for(let i=1;i<rows;i++) {
          const v=low+i*floor
          const a=[x-.389,v+.196,.236], c=[x+.389,v+.196,.236]
          g.quad(a,[x,v-.071,.236],c,[x,v+.446,.236],brass)
          g.quad(a,[x,v+.065,.248],c,[x,v+.327,.248],green)
        }
      })
    }
  }
  course(face,top,[[-.65,0],[-.38,.235,dark],[-.205,.235,green],[-.126,.313,bronze],
    [.018,.313,ash],[.045,.225,brass],[.31,.225,green],[.32,.29,ash],
    [.431,.29,light],[.45,-.336,light],[.317,-.336,ash],[.282,-.254,dark],[0,-.254,dark]])
  solid(0,top+.21,-.058,w,.42,.35,{tag:'parapet',grip:false})
  if(index!==2) {
    rail(b,w-.494,top+.412,0,-.249,Math.floor(w/2.4),bronze)
    solid(0,top+.89,-.249,w-.494,.967,.1,{tag:'rail',grip:false})
    if(f.nx || index===1) near(g=>{
      for(const s of pair) {
        const x=s*(w*.362-.68)
        windowbox(g,x,top,-.87,1.983,f.seed+(s+1)*300,index===1)
      }
    })
    if(index===0 && f.dir==='+x') {
      // A smoking terrace shared by staff on the late shift.
      const x=-4.28,y=top,z=-1.34
      const seat={tag:'prop',grip:false}
      solid(x,y+.704,z,.85,.073,.716,seat)
      solid(x,y+.357,z,.128,.714,.126,seat)
      for(const i of pair) solid(x+i,y+.29,z,.512,.58,.489,seat)
      near(g=>{
        cafeChair(g,x-1,y,z,.769)
        cafeChair(g,x+1,y,z,-1.285)
        g.box(x,y+.357,z,.128,.714,.126,green)
        g.box(x,y+.704,z,.85,.073,.716,bronze)
        g.rod([x+.14,y+.735,z],[x+.14,y+.928,z],.064,light,6,.088)
        g.box(x-.16,y+.752,z+.077,.271,.026,.309,dark,.269)
      })
    }
  }
}

function polygon(b,y,lo,top,hi,mat) {
  const point=(i,r,h)=>[Math.sin(i*Math.PI/8)*r,h,Math.cos(i*Math.PI/8)*r]
  for(let j=0;j<16;j++) {
    const a=point(j,lo,y),c=point(j+1,lo,y),d=point(j+1,hi,top),e=point(j,hi,top)
    b.quad(a,c,d,e,mat)
  }
}

// The stair exhaust is screened by four copper hoods. From the elevated
// line the ribs line up with the central piers on each side of the tower.
function lantern({b,mass,near,patch}) {
  const base=neck+1.12
  b.box(0,neck+.56,0,7.83,1.12,7.83,dark)
  mass(0,neck+.6,0,7.84,1.2,7.84)
  patch(0,neck,0,5.75,5.75)
  b.box(0,base,0,8.156,.2,8.156,ash)
  polygon(b,base+.085,3.741,73.376,3.157,green)
  polygon(b,73.376,3.16,73.67,3.24,brass)
  polygon(b,73.67,3.24,75.95,1.06,copper)
  polygon(b,75.95,1.06,76.52,.718,green)
  polygon(b,76.52,.72,76.73,.74,brass)
  for(let j=0;j<16;j++) {
    b.push(0,0,0,j*Math.PI/8)
    b.beam([0,base,3.782],[0,73.71,3.24],.102,.12,bronze)
    b.beam([0,73.71,3.24],[0,75.99,1.06],.108,.14,j%2?green:brass)
    if(j%4===0) {
      const lo=base+.14
      ledge(b,0,lo,3.978,2.417,3.03,green,bronze,2.51)
      for(let k=-2;k<=2;k++) {
        const h=4.477-.728*Math.abs(k)
        const x=k*.433
        ledge(b,x,lo,4.037,.413,h,bronze,brass,2.8)
        lancet(b,x,lo+.143,4.073,h-.258,.24,amber)
        near(g=>{
          g.push(0,0,0,j*Math.PI/8)
          for(let n=1;n<6;n++) plate(g,x,lo+h*n/6,4.1,.312,.08,green)
          g.pop()
        })
      }
      // Air intake below the lantern. Brass shelves continue the vertical
      // rhythm of the brick bays around the base of the copper drum.
      for(const s of pair) {
        const x=s*2.547
        plate(b,x,neck+.18,3.963,1.942,.693,ink)
        for(let k=0;k<5;k++) plate(b,x,neck+.25+k*.122,4,1.829,.057,bronze)
      }
      plate(b,0,neck+.23,3.949,.701,.542,bronze)
      b.quad([-.275,neck+.503,3.996],[0,neck+.305,3.996],[.275,neck+.503,3.996],[0,neck+.697,3.996],brass)
    } else if(j%4===2) {
      const lit={kind:'glass',color:0xcb834c,glow:-1.356}
      // Slanted clasp over the corner rib and a pair of deep bronze fins.
      for(const s of pair) {
        const l=s*.675-.377,r=s*.675+.377
        b.quad([l,base+.407,3.678],[r,base+.407,3.678],[r*.877,73.13,3.202],[l*.877,73.13,3.202],ink)
        for(let k=0;k<7;k++){
          const y=base+.582+k*.39,z=3.702-k*.067
          b.quad([l*.842,y,z],[r*.842,y,z],[r*.842,y+.163,z-.026],[l*.842,y+.163,z-.026],k===1||k===5?lit:copper)
        }
      }
    }
    b.pop()
  }
  // Circular courses follow the taper of the copper roof. Only the four
  // louvre banks have square corners projecting beyond the drum.
  const round=(lo,hi,r)=>mass(0,(hi+lo)*.5,0,2*r,hi-lo,2*r,{r})
  round(base+.08,71.63,3.58)
  round(71.63,73.67,3.253)
  for(const side of pair) {
    mass(0,71.23,3.435*side,2.31,3.05,1.23)
    mass(3.435*side,71.23,0,1.23,3.05,2.31)
    mass(0,73.09,3.435*side,1.29,.77,1.23)
    mass(3.435*side,73.09,0,1.23,.77,1.29)
    mass(0,73.824,3.435*side,.424,.786,1.23)
    mass(3.435*side,73.824,0,1.23,.786,.424)
  }
  // A runner can step up at most .235 m. Keep each concentric course
  // below that rise and sample the radius halfway up its copper band.
  const taper=(lo,hi,wide,narrow,count)=>{
    const rise=(hi-lo)/count
    for(let i=0;i<count;i++) round(lo+rise*i,lo+rise*(i+1),wide+(narrow-wide)*(i+.5)/count)
  }
  taper(73.67,75.95,3.24,1.06,10)
  taper(75.95,76.52,1.06,.718,3)
  round(76.52,76.73,.729)
  round(76.73,77.756,.48)
  round(77.756,79,.212)
  b.rod([0,76.68,0],[0,78.86,0],.65,bronze,8,.081)
  b.rod([0,78.64,0],[0,79,0],.136,{color:0xff4732,glow:1.353},6)
}

export function carbon(house) {
  const {level,cut,r}=house
  level(grade,high,r.w,r.d,plaster,face=>{
    faceLevel(face,0,8,17)
    if(face.f.nx) cut()
  })
  level(high,terrace,18.99,18.24,plaster,face=>faceLevel(face,1,6,3))
  cut()
  level(terrace,neck,12.98,12.48,plaster,face=>faceLevel(face,2,4,2))
  lantern(house)
  cut()
}
