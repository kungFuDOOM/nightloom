import { both, east, ink, iron, light, north, panel, paper, top } from '../yard/surfaces.js'

const tread=iron(0x917e71), shadow=iron(0x3b4149)
const handrail=iron(0xbc9059), brass=iron(0xf6bd62)
const white=light(0xfff3cd,-1.15)
const ground=-14.62, dz=10.03, dx=.245, steps=26, h=-ground/(3*steps)
const start=-11.9, landingWidth=1.34
export const rise={start,ground,dz,dx,steps,h,landingWidth}

// Sloped strings enclose the sides. Leave the space below the steps open
// to the street. Both surfaces of every tread can be touched.
function flight({base,trim,solid,paint,atlas,frame,d:side},x,y) {
  const length=steps*dx, rise=h*steps
  const lo=dz-.826, hi=dz+.826
  base.quad([x,y-.225,lo],[x+length,y+rise-.225,lo],[x+length,y+rise-.225,hi],[x,y-.225,hi],shadow)
  const ramp={yaw:east*side,grip:false,roof:false,tag:'step',slope:rise/length}
  solid(x+length*.5,y+rise*.5-.078,dz,hi-lo,.343,length,ramp)
  for(let i=0;i<steps;i++) {
    const a=x+i*dx,b=y+i*h
    top(trim,a+dx*.5,b+h,dz,dx,hi-lo,i%3===0?tread:iron(0x918779))
    panel(trim,a,b+h*.5,dz,hi-lo,h,shadow,undefined,-east)
    top(trim,a+.016,b+h+.003,dz,.031,hi-lo,i%13===0?brass:iron(0xd0bb9c))
  }
  for(const d of both) {
    const z=dz+d*.827
    const string=(offset,w,d,style,b)=>
      b.beam([x,y+offset,z],[x+length,y+rise+offset,z],w,d,style)
    string(-.016,.106,.425,frame,base)
    string(.14,.122,.05,handrail,trim)
    string(.55,.047,.051,frame,trim)
    string(1.102,.076,.068,handrail,base)
    for(let j=0;j<7;j++) {
      const f=j/6
      trim.box(x+f*length,y+f*rise+.58,z,.065,1.074,.065,frame)
    }
    solid(x+length*.5,y+rise*.5+.435,z,.109,1.41,length,ramp)
    const board=(a,b)=>[x+length*a,y+rise*a+b,z+d*.004]
    for(let j=0;j<3;j++) {
      const a=j/3,b=a+1/3
      paint.quad(board(a,.141),board(b,.141),board(b,1.082),board(a,1.082),paper,atlas.screen)
    }
  }
}

function pier({base,trim,solid,frame},x,y) {
  for(const d of both) {
    const z=dz+d*.682
    const top=y-.29
    base.box(x,(top+ground)*.5,z,.193,top-ground,.202,frame)
    solid(x,(top+ground)*.5,z,.193,top-ground,.202,{tag:'column'})
    trim.box(x,ground+.155,z,.29,.329,.292,shadow)
    trim.box(x,top-.155,z,.267,.324,.237,ink)
    trim.box(x,top-.068,z,.316,.085,.32,handrail)
  }
}

function landing(site,x,y) {
  const {base,trim,edge,frame}=site
  base.box(x,y-.151,dz,1.34,.302,1.76,frame)
  edge(x,y-.151,dz,1.34,.302,1.76)
  top(trim,x,y+.003,dz,1.339,1.66,tread)
  for(const sign of both) {
    const z=dz+sign*.827
    base.box(x,y+1.102,z,1.36,.076,.068,handrail)
    trim.box(x,y+.55,z,1.36,.052,.052,frame)
    edge(x,y+.55,z,1.35,1.13,.087)
  }
  pier(site,x,y)
}

export function stairs(site) {
  const {base,trim,paint,atlas,line,edge,frame,solid}=site
  let x=start
  for(let i=0;i<3;i++) {
    const y=ground+i*h*steps
    flight(site,x,y)
    x+=steps*dx
    if(i<2) {
      landing(site,x+landingWidth*.5,y+steps*h)
      x+=landingWidth
    }
  }
  const middle=x+1.01
  base.box(middle,-.172,9.235,2.02,.344,3.35,frame)
  solid(middle,-.172,9.235,2.02,.344,3.35,{tag:'platform'})
  top(trim,middle,.005,9.235,2.017,3.34,tread)
  pier(site,middle,0)
  for(const [a,b,w,c] of [[middle,10.857,2.02,false],[x+1.97,9.18,3.41,true],[x+.025,8.38,1.69,true]]) {
    if(c)edge(a,.556,b,.08,1.13,w)
    else edge(a,.556,b,w,1.13,.08)
    trim.push(a,0,b,c?east:0)
    trim.box(0,1.102,0,w+.06,.076,.068,handrail)
    trim.box(0,.55,0,w,.052,.052,frame)
    for(const sign of both)trim.box(w*sign*.5,.55,0,.06,1.15,.06,frame)
    trim.pop()
  }
  for(const d of both) {
    const a=middle+d*.967
    base.box(a,1.591,7.534,.094,3.171,.094,frame)
    edge(a,1.591,7.534,.094,3.171,.094)
  }
  base.box(middle,2.84,7.534,1.96,.705,.146,ink)
  edge(middle,2.84,7.534,1.96,.705,.146)
  panel(paint,middle,2.84,7.455,1.565,.677,white,atlas.exit,north)
  panel(paint,middle,2.84,7.613,1.838,.553,white,atlas.direction[line])

  // Street entrance. The platform above can be reached without jumping.
  const first=-11.887
  for(const d of both) {
    const z=dz+d*.83
    base.box(first,ground+1.57,z,.114,3.14,.119,frame)
    trim.box(first,ground+.19,z,.151,.327,.155,ink)
    edge(first,ground+1.57,z,.12,3.14,.123)
    trim.box(first,ground+3.107,z,.161,.162,.163,handrail)
    const green=light(0x46edbd,-1.54)
    trim.sphere(first,ground+3.295,z,.122,.129,.122,green,6,4)
  }
  base.box(first,ground+2.861,dz,.168,.519,1.625,ink)
  edge(first,ground+2.861,dz,.168,.519,1.625)
  panel(paint,first-.088,ground+2.861,dz,1.554,.474,white,atlas.direction[line],-east)
  panel(paint,first+.088,ground+2.861,dz,1.243,.483,white,atlas.exit,east)
  base.box(first+1.484,ground+.844,dz+.859,1.608,.475,.097,ink)
  edge(first+1.484,ground+.844,dz+.859,1.608,.475,.097)
  panel(paint,first+1.484,ground+.844,dz+.914,1.574,.447,white,atlas.stair)
}
