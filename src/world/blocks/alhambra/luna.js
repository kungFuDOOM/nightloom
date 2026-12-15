import {rng} from '../../batch.js'
import {pavement,pair,iron,brass,lamp,board,pier,string,sill,solid,around,section,coping,
  pane,windows,cooler,door} from './mason.js'
import {supper} from './terraces.js'

const tile={kind:'stone',color:0xd2a880,roof:0x74646a}
const soap={kind:'stone',color:0xefd0a3}
const cream={kind:'ceramic',color:0xffe2b6}
const amethyst={kind:'ceramic',color:0x743645}
const jade={kind:'ceramic',color:0x477a72}
const shadow={kind:'stone',color:0x8d6157}
const copper={kind:'iron',color:0x679184}
const enamel={kind:'ceramic',color:0x294a50}
const gold={kind:'zinc',color:0xe2aa58,glow:-.58}
const edge=[
  [-.41,0],[-.41,.22,shadow],[-.24,.22,copper],[-.18,.39,soap],[-.05,.39,cream],
  [0,.13,shadow],[.4,.13,jade],[.44,.205,brass],[.5,.205,soap],[.54,-.28,cream],[0,-.28,shadow]
]

// Fan ribs are picked out in gold leaf in the shadow of the cornice.
function fan(b,x,y,z,w,h,n) {
  const pt=(i,r,d)=>[x+w*Math.cos(i*Math.PI/n)*r,y+h*Math.sin(i*Math.PI/n)*r,z+d]
  for(let j=0;j<n;j++) {
    b.tri([x,y,z],pt(j,1,0),pt(j+1,1,0),enamel)
    b.quad(pt(j+.01,.12,.024),pt(j+.16,.95,.024),pt(j+.72,.95,.024),pt(j+.91,.12,.024),j%2?brass:soap)
  }
}

// Crescent from the blade, cut through a roundel of green glass.
function crescent(b,y,z,r) {
  const xy=(a,v,d)=>[Math.cos(a)*r*v,y+Math.sin(a)*r*v,z+d]
  for(let j=0;j<24;j++) {
    const a=Math.PI*j/12,t=a+Math.PI/12
    b.tri([0,y,z],xy(a,1,0),xy(t,1,0),enamel)
    b.quad(xy(a,1,0),xy(a,1.05,-.02),xy(t,1.05,-.02),xy(t,1,0),gold)
    b.quad(xy(a,1.05,-.02),xy(a,1.05,-.17),xy(t,1.05,-.17),xy(t,1.05,-.02),copper)
  }
  const arc=(a,outer)=>{
    const u=a/15
    const angle=Math.PI*(.44+1.485*u)
    const d=(.762-(outer?0:.318*Math.sin(Math.PI*u)))*r
    return [Math.cos(angle)*d,y+Math.sin(angle)*d,z+.044]
  }
  b.tri(arc(0,true),arc(1,true),arc(1,false),lamp)
  for(let j=1;j<14;j++)b.quad(arc(j,false),arc(j,true),arc(j+1,true),arc(j+1,false),lamp)
  b.tri(arc(14,false),arc(14,true),arc(15,true),lamp)
  const x=r*.339, h=y+.226*r
  const star=j=>[x+r*Math.cos(j*Math.PI/4)*(j%2?.109:.256),h+r*Math.sin(j*Math.PI/4)*(j%2?.109:.354),z+.041]
  for(let j=0;j<8;j++)b.tri([x,h,z+.123],star(j),star(j+1),j%2?gold:lamp)
}

function hall(side,pitch) {
  const {b,width,f}=side
  board(b,0,-14.97,-6.18,width,.026,jade)
  for(let j=-3;j<=3;j++) {
    const x=j*pitch
    const middle=Math.abs(j)<2
    const w=pitch-(middle?.56:.76)
    pane(side,x,-14.47,w,3.87,'arch',j+334,middle?'bright':'soft',.094)
    if(middle&&f.nx)continue
    pane(side,x,-9.86,w,2.83,'home',j+428,Math.abs(j)===2?'bright':'soft',.095)
    fan(b,x,-7.04,.11,w*.51,.55,5)
  }
  for(let j=-3.5;j<4;j++) {
    const x=j*pitch
    const prominent=Math.abs(j)===1.5||Math.abs(j)===3.5
    if(f.nx&&Math.abs(j)<1) {
      pier(b,x,-14.83,-10.39,.24,.235,brass)
      continue
    }
    pier(b,x,-14.84,-6.07,prominent?.61:.32,prominent?.294:.194,soap)
    if(prominent) {
      pier(b,x,-14.39,-6.09,.244,.349,amethyst)
      board(b,x,-14.09,-6.31,.074,.373,gold)
    }
  }
  if(f.nx) {
    board(b,0,-10.43,-6.25,pitch*3-.5,.12,enamel)
    for(const k of pair)for(let j=0;j<5;j++) {
      const x=k*(2.46+j*.136),h=-8.3-.29*j
      board(b,x,h-.05,h+.24,.104,.152,brass)
      board(b,k*2.34,h+.18,h+.256,1.51-j*.26,.156,gold)
    }
    crescent(b,-8.41,.343,1.736)
    for(const y of [-10.33,-6.42])sill(b,0,y,pitch*3,.386,soap,.184)
  }
  string(b,width,-6.18,[[-.12,0],[-.12,.418,iron],[.036,.418,brass],[.203,.323,soap],[.215,.131,cream],[.226,0,shadow]])
}

// Each terrace loses one outer bay on either side. The pilasters still
// line up over the seven bays above the ticket hall.
function facade(side,tier,rows,y,end) {
  const {b,f,width,detail}=side
  const random=rng(f.seed+321*tier)
  const half=3-tier,n=2*half+1
  const pitch=(width-1.14)/n
  const town=f.street
  const east=f.nx===1
  if(!tier&&town)hall(side,pitch)
  const low=!tier&&!town?(east?34.6:4.08):y
  if(low>=end)return
  const floor=(end-y)/rows
  for(let j=-half;j<=half;j++) {
    const x=j*pitch
    const broad=Math.abs(j)<=1
    if(broad)board(b,x,low,end-.18,pitch,.024,town?jade:shadow)
  }
  const vent=[],flowers=[]
  for(let i=0;i<rows;i++) {
    const light=windows(random,(tier===2&&town)||random()<.079)
    const a=y+i*floor
    if(a<low-.15)continue
    const first=i===0&&tier>0
    const entry=first&&((tier===1&&f.nx)||(!f.nx&&tier===2))
    const last=i===rows-1
    const head=last?.32:.16, h=floor-.998-head
    const sillY=a+.699
    for(let j=-half;j<=half;j++) {
      const x=j*pitch,inner=Math.abs(j)<2
      const w=inner?pitch-.665:pitch-.84
      if(entry&&j===0) {
        door(b,x,y,1.21,amethyst)
        continue
      }
      const state=light()
      pane(side,x,sillY,w,h,last?'arch':'home',tier*206+n*i+j,state,.078)
      const box=!tier&&f.nx<0&&(i===2&&j===-2||i===4&&j===0||i===7&&j===2)
      const equipment=!first&&!last&&random()<.075
      if(box)flowers.push([x,sillY])
      else if(equipment)vent.push([x,sillY,state])
      if(inner&&town&&!last) {
        const t=sillY+h
        board(b,x,t+.058,t+.88,w-.14,.062,enamel)
        board(b,x,t+.142,t+.769,w-.244,.085,jade)
      }
    }
    if(entry) {
      const span=(width-2.84)*.5
      for(const k of pair)sill(b,k*(.94+span*.5),sillY,span,.188,cream)
    } else sill(b,0,sillY,width-.96,.188,i===0||tier===2?cream:soap)
  }
  for(let j=-half-.5;j<=half+.5;j++) {
    const x=j*pitch
    const corner=Math.abs(j)>half, major=corner||Math.abs(j)===1.5
    const w=major?.617:.354,z=major?.328:.228
    pier(b,x,low,end-.107,w,z,major?soap:tile)
    if(major) {
      board(b,x,low+.264,end-.12,.236,z+.035,shadow)
      board(b,x,low+.366,end-.272,.162,z+.064,cream)
      if(town) {
        board(b,x,end-2.15,end-.166,.22,z+.102,brass)
        board(b,x,end-1.945,end-.32,.1,z+.124,gold)
      }
      b.box(x,end+.056,.126,w+.144,.931,.536,soap)
      b.box(x,end+.519,.1,w+.247,.123,.674,cream)
    } else if(town)board(b,x,low+.44,end-.45,.091,z+.04,soap)
  }
  detail(g=>{
    for(const [x,y] of flowers)windowBox(g,x,y)
    for(const [x,sillY,state] of vent) {
      if(state==='bright'||x>pitch*1.5)shade(g,x,sillY+1.93,pitch-.511)
      else cooler(g,x,sillY)
    }
    if(town)for(let i=1;i<rows;i++) {
      const a=y+i*floor
      for(let j=-1;j<=1;j++) {
        const x=j*pitch,w=pitch*.24
        g.quad([x-w,a+.113,.118],[x,a-.071,.118],[x+w,a+.113,.118],[x,a+.307,.118],brass)
      }
    }
  })
}

function windowBox(b,x,y) {
  b.box(x,y+.101,.257,1.293,.235,.373,amethyst)
  b.box(x,y+.204,.256,1.352,.053,.431,brass)
  for(const k of pair)b.box(x+.446*k,y-.042,.253,.031,.346,.404,enamel)
  const leaf={kind:'leaf',color:0x648657}
  for(let i=0;i<15;i++) {
    const u=x+(i-7)*.078
    const a=[u,y+.22,.287],h=y+.441+.167*Math.sin(4.98*i+y)
    const c=[u+.086,h,.383],d=[u-.079,h-.057,.461]
    b.tri(a,c,d,leaf).tri(d,c,a,jade)
    if(i%3===1)b.sphere(u+.071,h,.383,.084,.077,.065,i%2?0xff8557:0xffc55f,4,2)
  }
}

// Canvas hoods on the apartments above the old theatre.
function shade(b,x,y,w) {
  const l=x-w/2,r=x+w/2
  for(let i=0;i<9;i++) {
    const a=l+w*i/9,c=l+w*(i+1)/9
    const cloth={kind:'cloth',color:i%2?0xe7bb94:0x973549}
    b.quad([a,y,.71],[c,y,.71],[c,y+.464,.024],[a,y+.464,.024],cloth)
    board(b,(a+c)/2,y-.141,y,w/9,.71,cloth)
  }
  b.tri([l,y,0],[l,y,.71],[l,y+.464,0],amethyst)
  b.tri([r,y,.71],[r,y,0],[r,y+.464,0],amethyst)
  b.quad([l,y+.459,0],[r,y+.459,0],[r,y-.015,.702],[l,y-.015,.702],amethyst)
}

function crown(s,w,d,top) {
  const {b}=s
  around(s,0,0,w,d,side=>{
    const {width,f}=side
    const ridge=f.nx?1.7:2
    const h=width/2-.19
    const a=(v,t,u)=>[v*(h-(h-ridge/2)*t),top+u,-.19-(f.nx?w/2-1.19:d/2-1.04)*t]
    for(let j=0;j<12;j++) {
      const l=j/6-1,r=l+1/6
      b.quad(a(l,0,0),a(r,0,0),a(r,.67,2.035),a(l,.67,2.035),j%3?jade:copper)
      b.quad(a(l,.67,2.035),a(r,.67,2.035),a(r,1,3.755),a(l,1,3.755),j%2?jade:enamel)
      if(j%3===0)b.beam(a(l,0,.031),a(l,.67,2.078),.078,.079,brass).beam(a(l,.67,2.078),a(l,1,3.795),.074,.071,brass)
    }
    fan(b,0,top+.177,.148,1.739,.986,9)
    b.tri([-1.754,top+.161,.063],[1.754,top+.161,.063],[0,top+1.521,.063],soap)
    for(const k of pair) {
      b.beam([k*1.818,top+.185,.065],[0,top+1.57,.065],.134,.248,cream,[0,0,1])
      const base=[k*1.818,top+.184,.047],peak=[0,top+1.532,.047],back=[0,top+1.393,-1.969]
      const foot=[k*1.838,top+.182,-1.381]
      if(k>0)b.quad(peak,base,foot,back,copper)
      else b.quad(base,peak,back,foot,jade)
    }
  })
  // Each hip tapers in both axes. Inset its nested rectangles to allow
  // for the width of a foot reaching each step ahead of its centre.
  function hip(y,rise,x,z,endX,endZ) {
    const n=Math.ceil(rise/.234)
    for(let i=0;i<n;i++) {
      const t=(i+.5)/n
      solid(s,0,0,x+(endX-x)*t,z+(endZ-z)*t,y+rise*i/n,y+rise*(i+1)/n)
    }
  }
  const x=w-.38,z=d-.38
  const kinkX=x-(x-2)*.67,kinkZ=z-(z-1.7)*.67
  hip(top,2.035,x-.5,z-.5,kinkX-.5,kinkZ-.5)
  hip(top+2.035,1.72,kinkX-.5,kinkZ-.5,2,1.7)
  // A ribbed glass beacon above the copper hip.
  b.box(0,53.56,0,2.26,.209,2.01,brass)
  b.box(0,54.406,0,1.64,1.51,1.451,lamp)
  around(s,0,0,1.753,1.556,({width})=>{
    for(let i=-1;i<=1;i++)b.box(i*width*.491,54.39,0,.119,1.54,.138,enamel)
  })
  b.box(0,55.161,0,2.164,.124,1.886,copper)
  around(s,0,0,2.164,1.886,({width,f})=>{
    b.tri([-width*.5,55.223,0],[width*.5,55.223,0],[0,56.169,f.nx?-1.082:-.943],brass)
  })
  b.rod([0,55.894,0],[0,57,0],.11,brass,6,.028)
  solid(s,0,0,1.873,1.65,53.455,55.23)
  hip(55.23,.93,2.164-.7,1.886-.7,0,0)
}

export function luna(s) {
  const {r}=s
  const heights=[pavement,34.6,44.8,49.7]
  const px=(r.w-1.14)/7,pz=(r.d-1.14)/7
  for(let tier=0;tier<3;tier++) {
    const w=r.w-tier*2*px,d=r.d-tier*2*pz
    const y=heights[tier],top=heights[tier+1]
    section(s,{w,d},y,top,tile,side=>{
      facade(side,tier,[12,3,1][tier],tier?y:-6.2,top)
      coping(side,top,edge)
    })
    if(tier===2)crown(s,w,d,top)
  }
  supper(s)
  s.ctx.light(r.x-r.w/2-1.21,-16.64,r.z,6.9,0xff9f59,.52)
}
