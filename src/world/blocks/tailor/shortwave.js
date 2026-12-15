import {brick,stone,metal,tube,both,iron,brass,panel,pier,exit,condenser,bed} from './shop.js'

const honey=brick(0xe5ac6e),butter=stone(0xf0ca91),red=brick(0xb95436)
const green=metal(0x347875),teal=metal(0x274d56),shadow=brick(0xb57c53)
const chord=Math.PI/8
const r=3.21

// A single quarter round on the bright corner of the old radio works.
// At each set-back the rear bays fall away. The same front bays and
// plaster bands wrap round the curve from the first floor to the last.
function tier(t,u,v,base,top,rows,level) {
  const {w,d,plane,solid,b}=t
  const f=-d/2,l=w/2,c=l-r,a=f+r
  const step=(top-base)/rows
  const outline=[[u,v],[l,v]]
  for(let i=0;i<=4;i++)outline.push([c+r*Math.cos(chord*i),a-r*Math.sin(chord*i)])
  outline.push([u,f])
  if(!level)t.mass(w,d,-19.05,base)
  function block(x1,x2,z1,z2) {
    solid((x1+x2)/2,(base+top)/2,(z1+z2)/2,x2-x1,top-base,z2-z1)
  }
  block(u,l,a,v)
  block(u,c,f,a)
  for(let j=0;j<4;j++) {
    const [x,z]=outline[j+2],[next,y]=outline[j+3]
    block(c,(x+next)/2,y,z)
  }
  const center=[(u+l)/2,top,(f+v)/2]
  for(let i=0;i<outline.length;i++) {
    const [x,z]=outline[i], [end,last]=outline[(i+1)%outline.length]
    const span=Math.hypot(end-x,last-z)
    const yaw=Math.atan2(z-last,end-x)
    const round=i>=2&&i<=5, rear=i===7||i===0
    b.tri(center,[x,top,z],[end,top,last],{color:0x6c6571,kind:'tar'})
    const m=i>=2&&i<=6?Math.tan(chord/((i===2||i===6)?4:2)):1
    const n=i>=1&&i<=5?Math.tan(chord/((i===1||i===5)?4:2)):1
    plane((x+end)/2,(z+last)/2,yaw,span,face=>{
      const {room,near,wall,ledge,dice}=face
      function wrap(h,steps) {
        for(let k=1;k<steps.length;k++) {
          const [b0,s]=steps[k-1],[b1,t,style]=steps[k]
          b.quad([-span/2-s*m,h+b0,s],[span/2+s*n,h+b0,s],
            [span/2+t*n,h+b1,t],[-span/2-t*m,h+b1,t],style)
        }
      }
      wall(base,top,rear?shadow:honey,3)
      const stair=i===6||i===1
      const count=round?1:i===0||i===6?5-level:i===1?[6,4,3][level]:6-level
      const spacing=round?span:(span-.59)/count
      const turn=i===1?-1:1
      const col=turn*(6.24-span/2)
      const start=i===7&&!level?9:0
      if(!level)wrap(base+.13,[[0,0],[0,.387,iron],[.16,.39,red],[.23,.34,butter],[.31,0,butter]])
      for(let j=start;j<rows;j++) {
        const y=base+step*j
        const lintel=y+step-.66
        const lit=(!level&&j===9)||(level===2&&j===rows-1)
        const evening=(j+12*level)%7===4
        const left=round?0:i===6?.028:.345,right=round?0:i===1?.028:.345
        const extent=span-left-right
        const offset=(left-right)/2
        panel(b,offset,y+.784,.054,extent,step-1.33,teal)
        const door=level&&j===0&&i===0
        for(let k=0;k<count;k++) {
          // Dimension the glass from the fixed stair and the corner
          // nose. Only the last bay on each terrace changes width.
          const bay=stair?(k<2?2.813:(span-7.157)/(count-2)):spacing
          const center=stair?turn*((k<2?.025+bay*(k+.5):6.84+bay*(k-1.5))-span/2):
            (k-(count-1)/2)*spacing
          if(door&&k===0) {
            exit(face,center,y,green)
            continue
          }
          const highlight=lit&&dice()<.79?'bright':evening&&dice()<.87?'soft':undefined
          room(center,y+.89,bay-.071,step-1.58,round?'home':'steel',highlight,.098)
          if(!round && j!==0 && !lit && dice()<(rear?.082:.029))near(b=>condenser(b,center+.55,y+.91))
        }
        if(!door)wrap(y,[[.622,.028],[.675,.246,green],[.822,.246,butter],[.861,0,butter]])
        if(!round)panel(b,offset,lintel+.026,.089,extent,.107,iron)
        if(lit)wrap(y,[[.12,.036],[.12,.266,iron],[.386,.266,green],[.395,0,teal]])
      }
      // A vertical band of fluted terra cotta at the fire stair. Inset
      // narrow landing lights are staggered by half a floor.
      if(stair) {
        const low=level?base:base+.44
        const stop=level===2?top+.674:top
        pier(b,col,low,stop,1.19,.277,red)
        for(const u of both)panel(b,col+u*.496,low,.301,.113,stop-low,butter)
        for(let j=0;j<rows-(level===2?1:0);j++) {
          const y=base+j*step+step*.723
          panel(b,col,y,.309,.553,2.19,iron)
          room(col,y+.08,.512,2.027,'home',j%4===0?'bright':'soft',.34)
        }
        if(level===2)b.box(col,top+.714,.163,1.209,.164,.712,butter)
        else {
          const depth=i===6?3.18:level?3.81:6.42
          const center=turn*(span-depth)*.5
          b.box(center,top+.211,0,depth,.421,.374,green)
          b.box(center,top+.483,0,depth,.12,.49,butter)
          ledge(center,top+.27,0,depth,.54,.37,{tag:'parapet',grip:false})
        }
        if(level===2)for(let j=-1;j<=1;j++) {
          const h=1.98-.84*Math.abs(j)
          b.box(col+j*.34,top+.78+h/2,.18,.263,h,.41,red)
          b.box(col+j*.34,top+.78+h/2,.398,.068,h-.188,.044,tube(0xffb559))
        }
      }
      if(rear||level===2) {
        wrap(top,[[-.335,.013],[-.238,.418,teal],[-.087,.418,butter],[.032,.194,green],
          [.478,.194,green],[.541,.273,brass],[.631,.273,butter],[.631,-.178,butter],[0,-.178,teal]])
        ledge(0,top+.315,.01,span,.63,.364,{grip:false,tag:'parapet'})
      } else wrap(top,[[-.335,0],[-.29,.249,iron],[-.101,.249,green],[0,0,butter]])
    })
  }
  t.cut()
}

function station(t,y) {
  const {w,d,mass,sides,b,solid,detail}=t
  const x=w/2-5.41,z=-d/2+4.67
  mass(6.12,5.32,y,y+3.35,x,z)
  sides(6.12,5.32,f=>{
    const {side,width,wall,room}=f
    wall(y,y+3.35,honey,4)
    const plus=side==='+z'
    for(let i=-1;i<=1;i++) {
      if(!i&&plus)exit(f,0,y,teal)
      else room(i*(width-.351)/3,y+.689,(width-.823)/3,1.98,'home',side==='-z'?'bright':'soft')
    }
  },x,z)
  b.box(x,y+3.25,z,6.41,.201,5.55,green)
  b.box(x,y+3.39,z,6.5,.08,5.68,butter)
  b.box(x,y+3.94,z,2.4,1.057,2.4,iron)
  solid(x,y+3.945,z,2.4,1.19,2.4)
  // Bond the mast to the low roof, leaving a lane along the parapet.
  for(const p of both) {
    b.box(x+p*1.788,y+3.49,z,1.235,.126,.198,teal)
    b.box(x+p*2.392,y+3.545,z,.234,.22,.274,iron)
    b.rod([x+p*2.4,y+3.625,z],[x+p*.514,y+9.5,z],.029,iron,4,.029,false)
  }
  function point(i,h) {
    const a=i*2*Math.PI/3,r=1.113-.115*h
    return [x+r*Math.sin(a),y+4.46+h,z+r*Math.cos(a)]
  }
  for(let i=0;i<3;i++) {
    b.beam(point(i,0),point(i,7.01),.13,.137,red)
    for(let h=0;h<7;h++) {
      b.beam(point(i,h),point(i+1,h),.077,.074,iron)
      b.beam(point(i,h),point(i+1,h+1),.069,.064,green)
    }
  }
  solid(x,y+6.94,z,1.33,5.1,1.33)
  solid(x,y+10.42,z,.773,1.86,.773)
  b.rod([x,y+10.87,z],[x,91.61,z],.146,brass,6,.064)
  b.rod([x,91.5,z],[x,92,z],.178,tube(0xff341b,1.57),6)
  solid(x,(y+11.35+92)/2,z,.212,92-y-11.35,.212)
  detail(b=>{
    // Conduit, aluminum grounding strap and an old set-top Yagi.
    b.box(x+3.211,y+1.712,z-2.251,.138,3.556,.122,iron)
    b.box(x+3.262,y+1.697,z-2.251,.068,3.58,.065,brass)
    b.box(x+2.925,y+3.538,z-2.249,.641,.114,.122,iron)
    b.box(x+2.598,y+3.517,z-1.177,.095,.101,2.237,teal)
    b.box(x+3.258,y+.611,z-2.224,.369,.72,.615,green)
    b.box(x+3.45,y+.611,z-2.224,.061,.608,.535,iron)
    b.box(x+3.24,y+1.022,z-2.224,.524,.102,.707,teal)
    for(let i=0;i<5;i++)b.box(x+3.488,y+.399+i*.09,z-2.231,.029,.045,.44,butter)
    for(let i=0;i<3;i++) {
      const a=i*Math.PI*2/3
      b.box(x+.522*Math.sin(a),y+10.48,z+.522*Math.cos(a),.204,2.08,.214,butter,a)
    }
    b.box(x-1.967,y+4.396,z+1.557,.091,2.062,.09,iron)
    b.beam([x-2.87,y+5.36,z+.91],[x-1.09,y+5.36,z+2.18],.054,.046,iron)
    for(let i=-2;i<=2;i++) {
      const cx=x-1.97+i*.33,cz=z+1.55+i*.231
      b.beam([cx-.4,y+5.36,cz+.51],[cx+.4,y+5.36,cz-.51],.034,.034,brass)
    }
  })
}

// The radio workers' lunch bench faces the avenue.
function lunch(t) {
  const {b,detail,solid}=t
  const x=3.42,y=44.55,z=5.08
  const plank={kind:'wood',color:0xb26a40}
  for(let j=0;j<11;j++) {
    const l=x-2.585+j*.47,r=l+.47
    const cloth={kind:'cloth',color:j%2?0xf2bb73:0xbf4a36}
    b.quad([l,y+2.231,z+2.373],[r,y+2.231,z+2.373],[r,y+2.985,z],[l,y+2.985,z],cloth)
    b.quad([l,y+2.985,z],[r,y+2.985,z],[r,y+2.231,z+2.373],[l,y+2.231,z+2.373],cloth)
    panel(b,(l+r)/2,y+2.052,z+2.373,.47,.18,cloth)
  }
  b.box(x,y+3.014,z+.095,5.34,.194,.243,teal)
  b.box(x,y+2.212,z+2.358,5.28,.075,.076,iron)
  for(const p of both) {
    const u=x+2.511*p
    b.box(u,y+3.39,z+.08,.168,.443,.184,teal)
    b.beam([u,y+3.518,z+.14],[u,y+2.22,z+2.349],.047,.049,teal)
    b.beam([u,y+2.971,z+.151],[u,y+2.22,z+2.349],.082,.077,iron)
  }
  solid(x,y+(2.985+2.231)/2-.035,z+2.373/2,5.17,.07,2.373,
    {tag:'awning',grip:false,slope:(2.231-2.985)/2.373})
  b.box(x,y+.836,z+1.655,3.19,.115,.88,plank)
  for(const s of both)b.box(x+1.087*s,y+.409,z+1.655,.125,.836,.757,teal)
  solid(x,y+.44,z+1.655,3.19,.88,.88,{tag:'table',grip:false})
  b.box(x,y+.443,z+.496,3.325,.113,.445,plank)
  solid(x,y+.243,z+.496,3.325,.486,.445,{tag:'bench',grip:false})
  detail(b=>{
    for(const s of both)b.box(x+1.241*s,y+.204,z+.496,.125,.406,.392,iron)
    b.box(x-.9,y+.968,z+1.675,.514,.163,.327,iron)
    b.box(x-.9,y+1.065,z+1.675,.535,.071,.347,red)
    b.box(x-.9,y+1.138,z+1.675,.179,.064,.067,iron)
    b.box(x-.9,y+1.038,z+1.861,.076,.064,.059,brass)
    const sheet={kind:'paper',color:0xf4dbbc}
    b.push(x-.186,y+.901,z+1.708,.193)
    b.box(0,0,0,.548,.022,.345,sheet)
    for(let i=0;i<6;i++) {
      const v=i*.041-.106,u=i%3===2?-.084:.017
      b.quad([-.218,.013,v],[u,.013,v],[u,.013,v-.009],[-.218,.013,v-.009],iron)
    }
    b.pop()
    for(let j=0;j<2;j++) {
      const u=x+.621+j*.375
      b.rod([u,y+.891,z+1.816],[u,y+1.103,z+1.816],.064,j?red:green,6,.093)
      b.rod([u,y+1.095,z+1.816],[u,y+1.131,z+1.816],.109,butter,6)
    }
  })
  bed(t,7.754,y,7.905,Math.PI/2,3.48)
  bed(t,-4.511,y,9.838,0,4.96,true)
  bed(t,2.68,63.05,4.171,0,3.46)
}

export function shortwave(t) {
  tier(t,-t.w/2,t.d/2,-14.65,44.55,16,0)
  tier(t,-t.w/2+3.18,t.d/2-6.42,44.55,63.05,5,1)
  tier(t,-t.w/2+6.36,t.d/2-10.23,63.05,77.85,4,2)
  station(t,77.85)
  lunch(t)
}
