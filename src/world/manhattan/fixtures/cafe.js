import { rng } from '../../batch.js'
import { object, pi, metal, enamel, ink, bronze, cream, gold, cap, paving, disk, tubing } from './form.js'

const bentwood=[metal(0x7d453b),metal(0x324757),metal(0x42665f),metal(0x964c4a)]
const caning=[enamel(0xefaa5e),enamel(0xc15c50),enamel(0xffd294),enamel(0xd59369)]
const zinc={kind:'stone',color:0xe7ceaf}
const cup={kind:'ceramic',color:0xeccaa2}

function bistro(b,q) {
  const rail=bentwood[q.color], weave=caning[q.color]
  cap(b,.071,.047,.722,.036,bronze,5)
  cap(b,.014,.239,.094,.06,ink,7)
  b.rod([0,.706,0],[0,.755,0],.393,zinc,10)
  for(const side of [-1,1]) {
    const x=.663*side
    b.push(x,0,0,-side*pi*.5)
    b.rod([0,.405,0],[0,.461,0],.208,weave,8)
    for(const s of [-1,1]) {
      b.rod([s*.171,0,-.15],[s*.157,.443,-.108],.026,rail,3,.021,false)
      b.rod([s*.15,0,.161],[s*.124,.454,.119],.022,rail,3,.021,false)
    }
    tubing(b,[[-.172,.392,-.122],[-.169,.73,-.216],[-.117,.827,-.227],
      [.117,.827,-.227],[.169,.73,-.216],[.172,.392,-.122]],.027,rail,3)
    b.pop()
  }
}
function serve(b,q) {
  cap(b,.71,.396,.731,.397,gold,10)
  cap(b,.547,.042,.711,.174,ink,5)
  cap(b,.139,.055,.178,.046,gold,5)
  for(const s of [-1,1]) {
    b.push(s*.663,0,0,-s*pi*.5)
    tubing(b,[[-.127,.747,-.214],[0,.567,-.185],[.127,.747,-.214]],.017,bronze)
    b.rod([-.165,.681,-.193],[.165,.681,-.193],.02,bentwood[q.color],4,.02,false)
    cap(b,.422,.211,.465,.204,bentwood[q.color],8)
    b.pop()
  }
  // A half-finished coffee and a folded broadsheet; hands still have room
  // on either side of the marble top for the animated dining poses.
  b.push(.035,.757,.111,q.color*.68)
  b.rod([0,0,0],[0,.012,0],.107,cup,8,.114)
  cap(b,.011,.038,.102,.052,cup,8)
  disk(b,0,.097,0,.051,.051,0x623935,8,true)
  tubing(b,[[.04,.031,0],[.072,.042,0],[.076,.081,0],[.048,.087,0]],.009,cup)
  b.pop()
  if(!q.reading) {
    b.push(-.063,.756,-.129)
    b.rod([0,0,0],[0,.117,0],.046,bentwood[q.color],6,.039)
    for (let i=0;i<3;i++) {
      const x=(i-1)*.065, y=.213+.023*(i%2)
      b.rod([0,.11,0],[x,y,.022],.006,0x457654,3,.005,false)
      b.sphere(x,y,.022,.036,.042,.034,i===2?cream:caning[q.color],4,2)
    }
    b.pop()
  }
}
function read(b,q) {
  b.push(-.038,.761,-.153,.243)
  paving(b,0,0,0,.247,.216,{kind:'paper',color:0xffecd9},'paper'+q.color)
  b.pop()
}

function setting(p,q) {
  const o=object(p,q)
  o.solid(0,.3775,0,.786,.755,.786,{r:.393})
  o.shade(0,0,.57,.539,.63)
  for(const s of [-1,1]) {
    o.solid(.663*s,.23,0,.426,.461,.426,{r:.213})
    o.solid(.858*s,.634,0,.078,.397,.36)
    o.shade(.663*s,0,.385,.356,.62)
    o.seat(s*.663,0,-s*pi*.5,true)
  }
  o.draw(76,bistro)
  o.draw(33,serve)
  if (q.reading) o.draw(27,read,true)
}

// The shop plan provides the clear glass bays after doorways, risers and
// steps have been excluded. Prefer a wider terrace under one shared awning.
export function cafe(p) {
  const sites=p.cafeFronts
  if(!sites?.length) return
  const rand=rng(p.seed+257)
  const offset=Math.floor(rand()*sites.length)
  let served=0
  for(let i=0;i<sites.length && served<2;i++) {
    const {x,w,f}=sites[(i+offset)%sites.length]
    if (!f.street || w<2.72) continue
    const pair=w>5.21 && !served
    const color=Math.floor(rand()*4)
    // Leave a continuous path both behind the tables and between chairs.
    for(const u of pair?[x-1.31,x+1.31]:[x]) {
      const px=f.x+u*f.nz+1.16*f.nx, pz=f.z-u*f.nx+1.16*f.nz
      setting(p,{x:px,z:pz,yaw:f.yaw,color,reading:rand()>.41})
      served++
    }
    if(rand()<.27)break
  }
}
