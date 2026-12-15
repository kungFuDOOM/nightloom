import {rng} from '../../batch.js'
import {bands} from './cedar.js'

const ink={kind:'iron',color:0x24243a}
const steel={kind:'iron',color:0x364559}
const pewter={kind:'iron',color:0x797584}
const lip={kind:'zinc',color:0xbc9b84}
const brass={kind:'iron',color:0xd79958}
const oxide={kind:'iron',color:0x803f39}
const boot={kind:'tar',color:0x27283a}
const sage={kind:'paint',color:0x426661}
const pale={kind:'paint',color:0xe7cea1}
const tau=Math.PI*2
const rim=(a,y,r)=>[Math.sin(a)*r,y,Math.cos(a)*r]
const sides=[-1,1]

function head(b,x,y,z,s,style) {
  const r=s*.77,a=s*.56
  b.quad([x-s,y,z],[x-a,y-r,z],[x+a,y-r,z],[x+s,y,z],style)
  b.quad([x-s,y,z],[x+s,y,z],[x+a,y+r,z],[x-a,y+r,z],lip)
}

function tie(b,x,y,r,paint) {
  b.push(0,0,0,x).push(0,y,r-.009)
  b.box(0,0,0,.223,.089,.032,paint)
  for(const j of sides) {
    b.box(j*.052,-.004,.029,.035,.102,.05,paint)
    b.rod([j*.073,0,.04],[j*.095,0,.04],.029,ink,6,.03,false)
    head(b,j*.054,-.009,.057,.017,steel)
  }
  b.rod([-.146,0,.041],[.139,0,.041],.014,pewter,5,.014,false)
  b.pop().pop()
}

// Thin rolled channels, close at the heel where the water runs deepest.
// The two service joints alternate so a wrench clears the next ring.
function binding(b,r,y,h) {
  const roll=rng(24739),n=48
  for(let j=0;j<bands.length;j++) {
    const t=y+bands[j]*h, w=j===0?.068:.036
    const style=[steel,oxide,steel,ink,steel,pewter,steel,oxide][j]
    const radius=r+.047
    for(let i=0;i<n;i++) {
      const a=i*tau/n,z=(i+1)*tau/n
      b.quad(rim(a,t,radius),rim(z,t,radius),rim(z,t+w,radius),rim(a,t+w,radius),style)
      b.quad(rim(a,t+w,radius),rim(z,t+w,radius),rim(z,t+w,r-.006),rim(a,t+w,r-.006),
        roll()<.17?lip:pewter)
      if(roll()<.28) {
        const off=a+roll()*.062
        b.tri(rim(off,t+.001,radius+.008),rim(off+.065,t+w*.53,radius+.008),
          rim(off+.043,t+w+.002,radius+.008),roll()<.7?oxide:lip)
      }
    }
    const theta=[.91,-.81,.517,-.266,.73,-.69,.517,-1.02][j]
    tie(b,theta,t+w*.5,radius+.008,j%2?oxide:steel)
    tie(b,theta+Math.PI,t+w*.5,radius+.008,j%2?steel:oxide)
  }
}

// The four corners share a plated shoe and a folded edge. The legs lean
// in towards the tank, so sample the same slope for every bolt and splice.
function platform(b,r,h,a,d) {
  const run=z=>a+(d-a)*(z-.035)/(h-.255)
  const w=r+.15
  for(let i=0;i<4;i++) {
    b.push(0,0,0,i*Math.PI*.5)
    b.box(0,h-.205,w+.007,w*2,.076,.075,steel)
    b.box(0,h-.102,w+.013,w*2,.15,.023,ink)
    b.box(0,h+.019,w+.004,w*2+.044,.048,.083,pewter)
    b.box(0,h-.35,w-.197,w*2-.41,.058,.126,ink)
    for(let j=-3;j<=3;j++) {
      b.box(.49*j,h-.101,w+.022,.036,.146,.043,pewter)
      head(b,.49*j,h-.194,w+.051,.025,pewter)
    }
    for(let j=-5;j<=5;j++) {
      const x=j*w/6
      b.quad([x,h+.045,w],[x+.015,h+.045,w],[x+.015,h+.045,0],[x,h+.045,0],ink)
    }
    b.push(-a,0,a)
    b.box(0,.027,0,.626,.055,.624,boot)
    b.box(0,.083,0,.531,.099,.514,steel)
    b.box(0,.178,0,.481,.066,.474,oxide)
    for(const x of [-.179,.179])for(const z of [-.176,.176])
      b.rod([x,.192,z],[x,.267,z],.039,pewter,6,.033)
    b.pop()
    for(const s of sides) {
      const leg=(y,z)=>[-run(y)+s*.102,y,run(y)+z]
      b.beam(leg(.27,0),leg(h-.31,0),.038,.216,steel,[0,0,1])
      for(const y of [.34,2.045,h-.526]) {
        const x=s*run(y)
        b.box(x,y,run(y)+.102,.22,.147,.039,oxide)
        for(const off of [-.068,.068])head(b,x+off,y,run(y)+.131,.027,ink)
      }
    }
    const y=(h-.34+2.01)/2
    b.box(0,y,run(y)+.027,.203,.196,.209,ink)
    head(b,0,y,run(y)+.137,.049,pewter)
    b.box(-d,h-.303,d+.137,.337,.2,.189,steel)
    b.pop()
  }
}

function fittings(b,r,h) {
  b.push(.45,0,-.36)
  b.rod([0,.033,0],[0,.167,0],.307,boot,9)
  for(const y of [.63,1.09,h-.821]) {
    b.rod([0,y,0],[0,y+.129,0],.179,sage,9)
    b.rod([0,y+.118,0],[0,y+.156,0],.181,brass,9)
  }
  b.rod([0,.9,.121],[0,.9,.20],.044,pewter,8)
  b.rod([0,.9,.183],[0,.9,.241],.103,ink,14)
  b.rod([0,.9,.23],[0,.9,.249],.087,pale,14)
  b.beam([-.02,.884,.26],[.04,.946,.26],.015,.016,oxide)
  b.pop()
  const deck=h-.25
  // The free edge of each grip is wrapped in athletic tape.
  b.push(0,0,0,-Math.PI*.5)
  for(const x of [-r*.43-.25,-r*.43+.25]) {
    b.box(x,h+.49,r+.294,.08,.61,.054,brass)
    b.box(x,h+.26,r+.298,.082,.047,.055,pale)
    b.box(x,deck+.09,r+.814,.113,.089,.133,oxide)
  }
  for(let i=-5;i<=5;i++){
    const x=i*.319
    b.quad([x,deck+.088,r+.679],[x+.111,deck+.088,r+.679],
      [x+.037,deck+.221,r+.679],[x-.074,deck+.221,r+.679],i%2?brass:ink)
  }
  // Perforated walk along the tank, dry brush on the handrail.
  for(let j=-7;j<=7;j++) {
    const x=.234*j
    b.quad([x,h+.012,r+.62],[x+.143,h+.012,r+.62],[x+.143,h+.012,r+.257],[x,h+.012,r+.257],ink)
    b.quad([x+.012,h+.014,r+.394],[x+.141,h+.014,r+.394],[x+.141,h+.014,r+.386],[x+.012,h+.014,r+.386],pewter)
  }
  b.pop()
}

function seam(b,r,y,t) {
  const h=y+.085,d=r+.19
  const height=z=>h+(1-z/d)*(t-h)
  for(let j=0;j<24;j++) {
    const a=tau*j/24
    const ridge=(v,k)=>rim(a,height(v)+k,v)
    b.beam(ridge(.209,.02),ridge(d,.018),.042,.033,j%3?steel:sage)
    const end=a+.031
    b.tri(ridge(d,.049),rim(end,h+.046,d),ridge(.84,.046),j%5?pewter:lip)
    const z=tau*(j+1)/24
    b.quad(rim(a,h-.104,d+.018),rim(z,h-.104,d+.018),rim(z,h-.048,d+.018),rim(a,h-.048,d+.018),ink)
    b.quad(rim(a,h-.051,d+.022),rim(z,h-.051,d+.022),rim(z,h+.015,d+.022),rim(a,h+.015,d+.022),j%4?steel:pewter)
    b.push(0,0,0,a)
    head(b,0,h-.022,d+.032,.021,brass)
    b.pop()
  }
  b.rod([0,t-.112,0],[0,t-.039,0],.274,ink,20)
  b.rod([0,t+.025,0],[0,t+.059,0],.307,steel,20)
  for(let i=0;i<14;i++) {
    const a=tau*i/14
    b.push(0,0,0,a)
    b.box(0,t-.013,.21,.061,.069,.02,ink)
    b.pop()
  }
  // Access hatch flush with the roof, hinge towards the wind.
  b.push(0,0,0,-Math.PI*.63)
  for(const [z,v,w,x,style] of [[.692,1.517,.692,.024,ink],[.734,1.481,.648,.046,sage],[.843,1.39,.516,.051,pewter]]) {
    b.beam([0,height(z)+x,z],[0,height(v)+x,v],w,.031,style)
  }
  for(const s of sides)b.box(s*.208,height(.772)+.084,.772,.092,.048,.117,ink)
  b.pop()
}

// These reinforce the original frame, keeping the passage open under
// the cross-braces. Never widen the runner's approach to the barrel.
export function supports(solid,r,h,height,span,inset) {
  const post={tag:'tank',grip:false}
  const y=(h-.34+2.01)*.5
  const tie=span+(inset-span)*(y-.035)/(h-.255)+.027
  for(const i of sides) {
    for(const j of sides)solid(.531,.531,.241,.046,span*i,span*j,post)
    solid(.203,.209,y+.098,y-.098,0,tie*i,post)
    solid(.209,.203,y+.098,y-.098,tie*i,0,post)
  }
  solid(.598,.598,.165,0,.45,-.36,{...post,r:.299})
  solid(.196,.095,.999,.801,.45,-.159,post)
  solid(.091,.574,h+height*1.035,h,-r-.277,-r*.43,post)
}

export function hardware(b,r,h,wall,tip,span,inset) {
  binding(b,r,h,wall)
  platform(b,r,h,span,inset)
  fittings(b,r,h)
  seam(b,r,h+wall,tip-.07)
}
