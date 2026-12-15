import {airbox,brick,bulb,course,door,first,grade,ink,ledge,metal,pair,pier,plate,rim,service,steel,stone} from './architecture.js'
import {landing,towel,windowbox} from './landings.js'

const red=brick(0xa55544), cinder=brick(0x693849), courseStone=stone(0xc48367)
const coping=stone(0xdbab87), lintel=stone(0x814443)
const tin=metal(0x517674), worn=metal(0x80a195)
const height=4.05, roof=first+height*14+.68

// Segmental brick heads over the top workshop. The keystone continues the
// narrow centre mullion up as far as the dentil course.
function arch(b,x,y,w) {
  const p=(i,v,z)=>[x+w*i/10,y-.016*i*i+v,z]
  for(let i=-5;i<5;i++) {
    b.quad(p(i,0,.18),p(i+1,0,.18),p(i+1,.273,.18),p(i,.273,.18),i%2?red:lintel)
    b.quad(p(i,0,0),p(i+1,0,0),p(i+1,0,.18),p(i,0,.18),cinder)
  }
  b.quad(p(-.32,-.055,.224),p(.32,-.055,.224),p(.47,.32,.224),p(-.47,.32,.224),courseStone)
}

function windows(face) {
  const {b,width:w,f,dir,pane,near}=face
  const cols=w>20 ? 5 : 4
  const step=(w-1.23)/cols
  const start=f.letter ? 5 : f.shared ? 2 : 0
  const low=first+height*start
  if(!f.store&&!f.shared) service(face,[-6.03,2.18],[-1.82,6.47])
  if(f.letter) {
    // Preserve the old sign. Only the quoin and rainwater pipe run down
    // either edge of the faded paint, all the way to the loading doors.
    for(const i of pair) pier(b,i*(w*.5-.33),first,.195,.55,height*5,red)
    near(g=>{
      for(const i of pair) {
        const x=i*(w*.5-.54)
        g.box(x,first+10.2,.27,.109,20.4,.11,tin)
        for(let j=0;j<6;j++) g.box(x,first+1+j*3.55,.28,.205,.116,.173,worn)
      }
    })
  }
  for(let j=0;j<=cols;j++) {
    const x=step*(j-cols/2)
    pier(b,x,low,.24,.694,roof-low-.46,red,lintel)
    plate(b,x-.24,low,.263,.081,roof-low-.67,brick(0xc97551))
    ledge(b,x,roof-1.18,.358,.862,.29,courseStone)
    ledge(b,x,roof-.926,.42,.949,.12,coping)
  }
  for(let i=start;i<14;i++) {
    const y=first+i*height
    const lit=i===11 || (i===4&&dir==='-z')
    for(let j=0;j<cols;j++) {
      const x=(j+.5-cols*.5)*step, width=step-.86, key=i*cols+j
      const upper=i===13
      const studio=lit && j<cols-1
      const sill=y+.81, h=upper?2.61:2.67
      pane(x,sill,width,h,key,'steel',.06,studio ? (j===1?'bright':'soft') : null)
      if(upper) arch(b,x,sill+h+.12,width+.19)
      if((key+f.seed)%29===7) near(g=>airbox(g,x+.74,sill+.047))
      if((key+f.seed)%19===9) near(g=>{
        // A steel hopper window propped open with two stays.
        const l=x-width*.22,r=x+width*.22,v=sill+1.19
        const glass=metal(0x59727c)
        plate(g,x,sill+.956,.098,r-l,.79,ink)
        g.quad([l,v,.403],[r,v,.403],[r,v+.61,.097],[l,v+.61,.097],glass)
        g.quad([l,v+.61,.097],[r,v+.61,.097],[r,v,.403],[l,v,.403],steel)
        g.box(x,v,.408,r-l+.064,.055,.045,worn)
        for(const u of [l,r]) g.beam([u,v,.415],[u,v-.204,.063],.041,.044,steel)
      })
    }
    // The horizontal sill is continuous behind the brick buttresses.
    const edge=w*.5-.5
    plate(b,0,y+.659,.178,edge*2,.155,courseStone)
    b.quad([-edge,y+.814,.178],[edge,y+.814,.178],[edge,y+.814,0],[-edge,y+.814,0],coping)
    near(g=>{
      plate(g,0,y+.568,.083,w-1,.096,cinder)
      if(i!==13) plate(g,0,y+3.507,.078,w-1,.179,lintel)
    })
  }
  if(!f.shared) course(face,first,[[0,0],[0,.3,cinder],[.19,.3,courseStone],[.22,0,coping]])
  for(const y of [first+height*5,first+height*12]) {
    course(face,y,[[-.33,0],[-.21,.347,cinder],[-.035,.347,courseStone],
      [.05,.396,coping],[.13,.396,coping],[.15,0,courseStone]])
  }
  rim(face,red,courseStone,coping)
  if(dir==='+z') {
    landing(face,0,first+4*height+.21,11.6,1.43,tin)
    near(g=>{
      windowbox(g,3.44,first+4*height+.855,1.57,1.42,417,true)
      towel(g,-4,first+4*height+1.16,1.468,.76,1.3,0xdb8954)
    })
  }
  if(dir==='+x') {
    // The old freight hoist has become a drying rack for sample lengths.
    const y=first+5*height+.19
    landing(face,-.87,y,13.81,1.39,tin)
    for(const i of pair) {
      b.box(-.87+i*6.46,y+1.52,1.22,.091,3.04,.089,tin)
      b.beam([-.87+i*6.46,y+3.04,1.22],[-.87+i*6.46,y+3.47,.14],.072,.092,ink)
    }
    const dyes=[0x28686a,0x879888,0xd9844c,0xbe4850,0xe6c19d,0x714669]
    const line=t=>[-7.33+12.92*t,y+2.97-1.24*t*(1-t),1.22]
    for(let j=0;j<6;j++) b.beam(line(j/6),line((j+1)/6),.024,.032,ink)
    for(let j=0;j<6;j++) {
      const [x,v,z]=line(.095+j*.089+(j>2?.045:0))
      towel(b,x,v,z,j===1?.39:.91,1.85-.29*(j%3),dyes[j])
    }
    near(g=>{
      for(let j=0;j<4;j++) {
        const [x,v,z]=line(.65+.08*j)
        g.box(x,v-.117,z,.034,.235,.035,ink)
        g.box(x,v-.24,z,.112,.124,.118,bulb)
      }
    })
  }
}

// A north-light factory roof. Each sloped length of standing-seam metal
// backs up against the raised glass of the next workroom.
function rooflights({b,mass,near,glass,atlas,r:lot}) {
  const l=-8.82, r=4.24, y=roof+.23
  for(let i=0;i<3;i++) {
    const z=6.15-i*3.99, back=z-3.89, ridge=y+2.49
    const top=z-.57
    b.quad([l,y,z],[r,y,z],[r,ridge,top],[l,ridge,top],metal(0x42576b))
    b.quad([l,ridge,top],[r,ridge,top],[r,y,back],[l,y,back],i===2?worn:tin)
    for(const s of pair) {
      const x=s>0?r:l
      const a=[x,y,back], c=[x,y,z]
      b.tri(s>0?c:a,s>0?a:c,[x,ridge,top],steel)
    }
    b.box((r+l)/2,roof+.11,(z+back)/2,r-l,.26,z-back,ink)
    b.box((r+l)/2,ridge,top,r-l+.16,.135,.226,worn)
    for(let j=0;j<8;j++) {
      const a=l+(r-l)*j/8, c=a+(r-l)/8
      const state=i===1&&j<4?'bright':(j+2*i)%5===0?'soft':'dark'
      const {uv,style}=atlas.pane('steel',state,lot.seed+i*8+j,false)
      glass.quad([a+.049,y,z+.076],[c-.048,y,z+.076],[c-.048,ridge-.06,top+.1],[a+.049,ridge-.06,top+.1],style,uv)
      near(g=>g.quad([a-.033,ridge+.062,top],[a+.033,ridge+.062,top],
        [a+.033,y+.062,back],[a-.033,y+.062,back],steel))
    }
    b.box((l+r)*.5,y+1.11,z-.135,r-l,.086,.09,ink)
    const skylight={tag:'skylight'}
    mass((l+r)*.5,roof+.69,z-.034,r-l,1.38,.233,skylight)
    for(let j=0;j<7;j++) {
      const d=j===0?.538:.508, h=2.727-j*.38
      const v=j===0?z-.576:z-.845-d*(j-.5)
      mass((l+r)*.5,roof+h/2,v,r-l,h,d,skylight)
    }
  }
}

function flue({b,mass,patch,near}) {
  const x=7.69,z=-4.96
  b.push(x,0,z)
  b.box(0,roof+1.96,0,4.29,3.92,5.05,red)
  mass(x,roof+1.96,z,4.29,3.92,5.05)
  patch(x,roof,z,3.21,3.83)
  door(b,-.6,roof,2.525,1.24,tin)
  b.box(0,roof+3.94,0,4.62,.23,5.31,coping)
  // A louvred intake and a ladder round the corner from the service door.
  b.push(2.145,roof,0,Math.PI/2)
  ledge(b,-.795,1.701,.183,2.012,1.386,ink,worn)
  for(let k=0;k<9;k++) plate(b,-.795,1.783+k*.141,.219,1.917,.071,tin)
  ledge(b,1.007,.769,.25,.68,.83,tin)
  plate(b,1.007,.831,.294,.562,.698,steel)
  plate(b,1.007,1.151,.314,.307,.174,courseStone)
  b.pop()
  const base=roof+4.05
  b.box(0,base+.285,0,3.05,.57,3.05,cinder)
  function section(lo,hi,r,t,style) {
    b.rod([0,lo,0],[0,hi,0],r,style,16,t,false)
  }
  section(base+.57,53.96,1.42,1.008,red)
  section(53.96,54.59,1.008,1.163,lintel)
  section(54.59,55,1.18,1.18,courseStone)
  b.rod([0,54.94,0],[0,54.992,0],1.16,ink,16)
  for(let j=0;j<4;j++) {
    const y=base+.81+j*1.885,r=1.453-j*.119
    section(y,y+.129,r,r,ink)
  }
  mass(x,base+.27,z,3.04,.55,3.04)
  mass(x,(base+50.83)*.5,z,2.628,50.83-base,2.628,{r:1.314})
  mass(x,52.915,z,2.24,4.17,2.24,{r:1.12})
  near(g=>{
    g.push(x,0,z)
    for(const u of [-.32,.32]) g.beam([u,base+.5,1.553],[u,54.846,1.19],.053,.089,ink)
    for(let j=0;j<21;j++) g.box(0,base+.71+j*.36,1.542-j*.0169,.64,.048,.059,steel)
    for(const i of pair) {
      g.box(1.124+i*.09,roof+1.927,2.613,.086,3.84,.084,tin)
      g.box(2.24,roof+2.71,-1.017+i*.162,.082,2.41,.093,worn)
    }
    for(const k of [1.339,2.64,3.428]) g.box(1.117,roof+k,2.635,.448,.07,.103,steel)
    g.push(0,roof,-2.525,Math.PI)
    for(const i of pair) g.box(.589+i*.361,2.477,.241,.087,4.057,.117,ink)
    for(let j=0;j<11;j++) g.box(.589,.634+j*.329,.201,.78,.061,.068,steel)
    for(const i of pair) for(const k of [.57,2.329,3.824]) g.box(.589+i*.355,k,.136,.086,.069,.273,tin)
    g.pop()
    g.pop()
  })
  b.pop()
}

export function mill(house) {
  const {level,r,cut}=house
  level(grade,roof,r.w,r.d,{wall:brick(0x99514d),roof:0x645767},face=>{
    windows(face)
    if(face.f.nx) cut()
  })
  rooflights(house)
  flue(house)
  cut()
}
