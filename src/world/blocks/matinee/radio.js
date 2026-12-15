import {rng} from '../../batch.js'
import {backline,equipment} from './backline.js'
import {brass,bronze,ink,panel,sides,frame,pearl,teal,ruby} from './joinery.js'

// The reels advance at different rates. Reflections belong to the glass,
// separate from the spinning spools. Indicator diodes run on twos.
export const boothLight=`
  vec2 plate=vCard*vec2(960.,-384.)+vec2(-480.,384.);
  if(plate.x>0. && plate.y<154.){
    float now=floor(12.*time)/12.;
    vec2 hub=vec2(plate.x>426.?450.:404.,53.);
    vec2 delta=plate-hub;
    float spin=now*(plate.x>426.?2.87:2.39);
    vec2 uv=hub+mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*delta;
    if(dot(delta,delta)<273. && dist<26.){
      vec3 reel=texture2D(card,(uv+vec2(480.,-384.))/vec2(960.,-384.)).rgb;
      lit=mix(lit,reel,.916);
    }
    float streak=smoothstep(.988,1.,cos(dot(plate,vec2(.042,-.025))+eye.z*3.));
    lit+=vec3(.026,.059,.079)*streak;
    lit*=1.+.033*sin(now*1.336)-.045*chisel;
  }
  if(plate.x>0. && plate.x<135. && plate.y>372.){
    float band=(plate.x-3.)/5.61;
    float q=floor(band);
    float stepTime=floor(time*12.)/12.;
    float vu=sin(stepTime*6.1+q*.46)*.206+.136*sin(q*1.86-stepTime*8.7);
    float h=clamp(.53+vu+.1*sin(q*3.7+stepTime*2.),.13,1.);
    float level=(383.-plate.y)*.94;
    float stroke=smoothstep(.102,.185,fract(band))*(1.-smoothstep(.733,.886,fract(band)));
    vec3 diode=mix(vec3(1.66,.62,.22),vec3(1.74,.04,.19),smoothstep(5.,8.,level));
    float mask=step(0.,band)*step(band,23.)*(1.-smoothstep(9.4,9.61,level));
    lit+=diode*stroke*mask*(.17+.83*step(floor(level),floor(9.*h)))*(.79+.21*sin(level*6.28));
  }
`

const sx=99.41,sy=24.7,sz=134.8,turn=Math.PI/2
const black={kind:'iron',color:0x211c33}
const casework={kind:'paint',color:0x246677}
const blue={kind:'paint',color:0x346990,ao:.93}
const tile={kind:'paint',color:0xffc580,glow:.23}
const flashing={kind:'zinc',color:0x605469}
const pink={kind:'glass',color:0xff1f4f,glow:-1.5}
const tungsten={kind:'light',color:0xffb947,glow:-1.99}
const dial={kind:'glass',color:0x85fef3,glow:-1.32}
const wine={kind:'paint',color:0x912047}
const iron={kind:'iron',color:0x25273b}
const chalk={kind:'stone',color:0xd0b39d}
const cable={kind:'iron',color:0x322034,ao:.71}

// The station is an old lift room at the back of the flour mill. The
// parapet, the machine next door and the tank have independent footprints.
export function radioCabin(b,r,ctx) {
  b.push(sx-r.x,r.top,sz-r.z,turn)
  b.box(0,.125,0,7.71,.25,3.31,black)
  b.box(0,1.66,0,7.62,2.92,3.22,casework)
  b.box(0,3.11,0,7.85,.212,3.51,iron)
  b.box(0,3.244,0,7.91,.101,3.57,flashing)
  b.box(0,3.038,1.749,7.84,.089,.022,pink)
  for(const s of sides){
    b.box(3.777*s,1.615,0,.11,2.79,3.31,bronze)
    b.box(3.921*s,3.067,0,.033,.089,3.49,brass)
  }
  b.pop()
  ctx?.solid(sx,sy+1.6475,sz,3.25,3.295,7.65,{tag:'building'})
  ctx?.contact?.(sx,sy,sz,4.14,8.62,.75)
  ctx?.light?.(101.96,sy+1.76,134.82,6.89,0xff783c,1.45)
  ctx?.light?.(105.46,sy+2.51,141.04,5.9,0xff484a,.93)
  ctx?.light?.(110.68,sy+2.83,129.11,7.96,0xffb257,.78)
  ctx?.glow?.(103.72,26.17,135.18,10.6,0xff4451,1.03)
  backline(ctx,sy)
}

// Each end is tied off with a half hitch. The lamps hang plumb from
// the catenary, with a short length of flex above each socket.
function lamps(b,a,z,n,sag,tint) {
  const point=t=>a.map((x,i)=>x+(z[i]-x)*t-(i===1?4*t*(1-t)*sag:0))
  for(let i=0;i<n;i++){
    const [x,y,u]=point((i+.5)/n)
    b.rod(point(i/n),point((i+1)/n),.017,cable,4,.017,false)
    const d=.112+.043*Math.cos(i*2.23)
    b.rod([x,y+.008,u],[x,y-d,u],.022,ink,4,.036,false)
    b.rod([x,y-d,u],[x,y-d-.067,u],.051,bronze,5,.055,false)
    const lamp=i===5?black:i%5===1?tint:i%3===0?pearl:tungsten
    b.rod([x,y-d-.06,u],[x,y-d-.17,u],.048,lamp,6,.094,false)
    b.rod([x,y-d-.169,u],[x,y-d-.24,u],.094,lamp,6,.02,false)
  }
}

// Viewed from the dance floor the left-hand door still has its old room
// number. The lower sill carries a tiny stereo meter and two record bins.
function board(b,paper,label){
  const glass={kind:'glass',color:0x293353}
  b.push(0,0,1.61)
  paper.push(0,0,1.61)
  panel(b,-2.978,.246,1.274,2.35,.005,ruby)
  frame(b,-2.978,.164,1.406,2.497,[[0,.011],[.019,.102,black],[.072,.12,tile],[.088,.025,bronze]])
  label('channel',-2.979,1.152,.556,1.175,.028,.43)
  for(let i=0;i<4;i++)panel(b,-2.97,.47+i*.106,.82,.067,.022,black)
  b.box(-2.507,1.151,.079,.052,.27,.099,brass)
  for(const side of [-1,1])b.box(-3.574,1.274+.813*side,.064,.084,.129,.078,ink)
  label('onair',-2.994,2.704,1.01,.291,.06,1.57)
  const x=.777
  frame(b,x,.864,4.319,1.678,[[0,.012],[.035,.117,ink],[.064,.133,brass],[.082,.067,ruby],[.109,.043,bronze]])
  label('radio',x,.97,4.154,1.474,.039,.89)
  for(const u of [-.303,1.977])b.box(u,1.736,.07,.047,1.487,.077,ink)
  panel(b,x,2.353,4.14,.04,.095,ink)
  b.box(x,.821,.079,4.417,.113,.276,bronze)
  b.box(x,.868,.088,4.42,.048,.284,tile)
  label('callsign',.816,2.552,2.13,.439,.051,1.47)
  for(const s of sides){
    const m=x+2.523*s
    frame(b,m,1.07,.619,1.158,[[0,.013],[.011,.128,black],[.036,.13,bronze]])
    label('monitor',m,1.105,.565,1.095,.115,.17)
    for(const y of [.686,2.483]){
      b.box(m,y,.049,.481,.162,.12,iron)
      panel(b,m,y-.043,.284,.078,.112,s===1?dial:pink)
    }
  }
  // Tape strips, playlist and two old bills under one new bill.
  label('schedule',-1.929,.284,.496,.245,.033,.27)
  label('ruby',2.671,.268,.39,.511,.032,.45)
  label('bin',-.395,.321,1.607,.379,.065,.41)
  panel(b,.977,.278,.913,.448,.055,glass)
  label('levels',.977,.324,.83,.351,.071,.13)
  for(const x of [-2.252,-1.371,1.751,3.67])panel(b,x,.282,.037,2.629,.049,blue)
  for(const y of [.314,2.929])panel(b,.841,y,5.698,.021,.032,tile)
  for(const s of sides) {
    b.box(.746+s*1.56,2.566,.148,.091,.166,.282,black)
    b.box(.746+s*1.56,2.576,.266,.19,.082,.14,pearl)
  }
  paper.pop()
  b.pop()
}

function service(b,paper,label) {
  for (const s of sides){
    b.push(3.833*s,0,0,turn*s)
    paper.push(3.833*s,0,0,turn*s)
    panel(b,0,.276,3.181,2.683,.009,blue)
    for(let j=-9;j<=9;j++)panel(b,.16*j,.28,.037,2.674,.024,teal)
    panel(b,0,.395,3.217,.412,.04,tile)
    panel(b,0,.445,3.223,.297,.052,wine)
    b.box(0,2.823,.066,2.703,.087,.157,ink)
    panel(b,0,2.781,1.731,.05,.155,tungsten)
    if(s===-1){
      for(const k of [-1,0,1]){
        const z=k*.045
        label(k?'ruby':'channel',.752*k,1.299-z,.665,.96+z,.071,.44)
        panel(b,.752*k-.218,2.197,.124,.042,.09,chalk)
      }
    }else{
      panel(b,0,.952,2.661,1.421,.042,iron)
      for(let i=0;i<11;i++)
        panel(b,0,1.018+i*.122,2.487,.051,.073,flashing)
    }
    b.pop()
    paper.pop()
  }
  // Rear plumbing and the seams of the folded zinc roof.
  b.push(0,0,-1.619,Math.PI)
  for(let j=-8;j<=8;j++)panel(b,.41*j,.257,.047,2.744,.013,blue)
  for(const x of [-2.31,-2.14,2.69]){
    b.rod([x,.073,.083],[x,3.156,.083],.046,bronze,6,.046,false)
    for(const y of [.62,2.11,2.89])b.box(x,y,.055,.16,.077,.188,iron)
  }
  b.pop()
  for(let j=-7;j<=7;j++)b.box(j*.51,3.301,0,.024,.022,3.436,iron)
  b.box(2.033,3.299,.52,2.3,.012,1.217,black)
  for(let i=0;i<11;i++)b.box(2.034+.18*(i-5),3.326,.526,.053,.041,1.145,flashing)
}

function record(b,paper,bounds) {
  const dye=(color,lit=0)=>({kind:'paint',color,glow:lit})
  const dark=dye(0x271d40),shell=dye(0xac3554,.085),smoke=dye(0x4c475d)
  b.push(110.31,sy+.012,134.62,1.26)
  paper.push(110.31,sy+.012,134.62,1.26)
  const n=56,point=(i,r,y)=>[Math.sin(6.283185*i/n)*r,y,Math.cos(6.283185*i/n)*r]
  const random=rng(38711)
  for(let i=0;i<n;i++) {
    const {sin,cos}=Math
    const band=(r,high,y,m)=>b.quad(point(i,r,y),point(i,high,y),point(i+1,high,y),point(i+1,r,y),m)
    band(1.28,4.97,0,dark)
    band(4.52,4.65,.006,shell)
    if(i%9)band(4.74,4.776,.006,tile)
    for(let k=0;k<6;k++) {
      const r=1.53+k*.486
      if(random()>.084)band(r,r+.021+random()*.034,.006,(i+8*k)%43>36?tile:smoke)
    }
    const wedge=i>=11&&i<15||i>=36&&i<39
    if(wedge)band(1.58,4.41,.003,dye(0x654d65))
    const [l,d]=bounds[0],[r,t]=bounds[2]
    const tex=j=>[(l+r+(r-l)*.968*sin(6.283185*j/n))*.5,(t+d-(t-d)*.968*cos(6.283185*j/n))*.5]
    paper.tri([0,.002,0],point(i,1.296,.002),point(i+1,1.296,.002),dye(0xffffff,.19),[[(l+r)*.5,(t+d)*.5],tex(i),tex(i+1)])
  }
  paper.pop()
  b.pop()
}

export function radio(b,paper,label,uv) {
  for(const mesh of [b,paper])mesh.push(sx,sy,sz,turn)
  board(b,paper,label)
  service(b,paper,label)
  for(const mesh of [b,paper])mesh.pop()
  const a=[100.91,sy+3.145,137.4],d=[100.91,sy+3.145,131.18],v=[109.36,sy+3.72,127.59]
  b.rod([v[0],sy+3.14,v[2]],v,.062,bronze,6)
  b.box(v[0],v[1],v[2],.16,.127,.14,black)
  lamps(b,a,v,15,.512,pink)
  lamps(b,d,v,12,.407,dial)
  // Armoured power line to the pair of rooftop compressors.
  b.rod([sx+1.512,sy+.08,sz+2.455],[sx+1.562,sy+.078,sz+3.574],.032,cable,5)
  b.rod([sx+1.562,sy+.078,sz+3.574],[105.46,sy+.05,140.61],.028,cable,5)
  record(b,paper,uv.single)
  equipment(b,paper,label,sy)
}
