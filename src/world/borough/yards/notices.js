import {rng} from '../../batch.js'
import {cutOut} from '../plan.js'
import {footprint} from './lanes.js'
import {near,grade} from './ink.js'
import {paneWidth,posterWall} from '../shop/lights.js'
import {face,ends,course,stroke,card,paint,iron,brass,shadow} from '../shop/joinery.js'
import {prints,enamel,figures,counters,backrooms,shopfront} from '../letter.js'

// Look all the way across a narrow passage and into wider back courts.
// A blank lease still has a run of bills in its centre, and cellar vents
// up to 62 cm. In a glazed lease use only the pier between complete panes.
function spaces(p,meter,r) {
  const solids=p.obstacles.map(footprint)
  const options=[]
  for(const m of p.masses) if(m.ground && m.face) for(const f of m.faces) {
    if(!f.quiet?.length || f.pressYard || f.arcWidth || f.art || f.mural || f.face===false) continue
    const free=[[-f.width/2,f.width/2]]
    for(const points of solids) cutOut(f,points,2.1,free)
    for(const [l,h,q] of f.quiet) {
      if(q.g.ground<3.7) continue
      const blank=posterWall(q)
      function place(t,w) {
        if(w<.46) return
        const half=w/2+.32
        if(t-half<l || t+half>h || !free.some(([a,b])=>a<=t-half && t+half<=b)) return
        const x=f.x+t*f.nz,z=f.z-t*f.nx
        const edge=Math.min(x,z,p.width-x,p.depth-z)
        if(edge<3 || meter && (meter.x-x)**2+(meter.z-z)**2<(half+.43)**2) return
        options.push({f,x,z,w,blank,score:r()+Math.min(1,q.w/45)*.47+Math.min(1,edge/19)*.64-Math.abs(t-q.x)/q.w})
      }
      if(blank) {
        for(let d=3.71;d<q.w/2-1.86;d+=4.61) {
          place(q.x+d,3.04)
          place(q.x-d,3.04)
        }
      } else {
        const w=Math.min(1.24,q.pitch-paneWidth(q)-.285)
        for(let i=1;i<q.n;i++) place(q.x+q.x0+(i-.5)*q.pitch,w)
      }
    }
  }
  return options.sort((a,b)=>b.score-a.score)
}

// One home for each print. Copies of its programme circulate well beyond
// the block. The enamel nameplate only appears above the actual counter.
const clubs={'-11,-1':0,'-8,0':1,'-8,8':2,'-11,16':3,'10,0':4,
  '6,-1':5,'11,12':6,'10,8':7,'3,9':8,'0,8':9}
const first={slip:0,press:2,garden:4,college:6,mint:8}
const finishes=[0x315368,0x2e6867,0x71374b,0x81463f,0x2d695d,0xbb7836,0x484162,0x3c6177,0x81374c,0x346465]
const milk=paint(0xffedc0,'paint',1,.16)
const lit=paint(0xffc375,'light',1,1.32)

function choose(p,meter) {
  const r=rng(p.seed^0xbf6add), options=spaces(p,meter,r)
  const club=clubs[p.k+','+p.n]
  const group=[]
  function add(draw,id,test=()=>true) {
    const s=options.find(s=>test(s) && group.every(q=>(q.x-s.x)**2+(q.z-s.z)**2>9**2))
    if(!s) return
    s.id=id
    s.club=club!=null
    s.coat=paint(finishes[id],'paint')
    s.number=s.f.m.address??(10+Math.floor(r()*989))
    s.draw=draw
    s.seed=Math.floor(r()*1e9)
    group.push(s)
    return s
  }
  const id=club ?? first[p.district]+Math.floor(r()*2)
  // Sky Watch faces the open courtyard. The watchmaker takes the
  // western bay by the service door. Their flags hang down the lane.
  const large=club!=null ? hatch : r()<.54 ? bulletin : shutter
  const blank=add(large,id,s=>s.blank && (club!==6 || s.f.nz>.9) && (club!==9 || s.x<15))
  if(club!=null || !blank && r()<.62) add(flag,id)
  if(!blank || r()<.59) add(post,id,s=>s.w>.67)
  const second=blank && add(paste,id^1,s=>s.blank)
  if(!second) add(paste,id^1)
  add(lamp,id^1)
  if(!blank || r()<.53) add(paste,id)
  return group
}

// Each piece gets its own 40 m visibility bounds in the shared batches.
export function notices(p,meter) {
  if(!p.letterAtlas) return
  for(const s of choose(p,meter)) for(const paper of [false,true]) {
    p.draw(near,b=>{
      b.push(s.x,grade,s.z,s.f.yaw)
      s.draw(b,s,paper)
      b.pop()
    },paper?'letter':'solid')
  }
}

// A counter glimpsed through the last open shutter. Keep the shelf shallow
// enough to clear a shoulder. The sloped cloth is above head height.
function hatch(b,{id,coat,seed},paper) {
  const sign=id%2 ? 1 : -1
  if(paper) {
    face(b,0,1.05,.141,2.14,1.47,card(.81,0xfff4e1,'glass'),counters[id])
    face(b,0,2.563,.222,1.63,.394,card(.57),enamel[id])
    face(b,sign*.84,1.438,.195,.371,.45,card(.28),prints[id])
    return
  }
  face(b,0,.861,.023,2.49,2.242,shadow)
  ends(b,0,.903,.119,2.39,2.14,0,iron)
  face(b,0,.903,.119,2.39,2.14,coat)
  face(b,0,2.533,.169,2.25,.448,iron)
  for(const d of [-1,1]) {
    face(b,d*1.109,1.023,.171,.045,1.504,brass)
    face(b,d*.618,1.049,.17,.056,1.503,iron)
    stroke(b,d*.615,1.803,d*1.064,1.79,.181,.039,brass)
  }
  course(b,0,.946,.294,2.49,.098,coat)
  ends(b,0,.946,.294,2.49,.098,.002,iron)
  face(b,0,1.014,.304,2.49,.02,brass)
  face(b,0,2.144,.167,2.134,.067,iron)
  face(b,0,2.451,.158,1.767,.047,lit)
  display(b,id)
  // The canvas stripes continue over the folded edge of the valance.
  const n=(seed&1)?9:7
  for(let i=0;i<n;i++) {
    const a=2.74*(i/n-.5),c=a+2.74/n
    const fabric=i%2 ? milk : coat
    b.quad([a,3.031,.76],[c,3.031,.76],[c,3.31,.008],[a,3.31,.008],fabric)
    face(b,(a+c)/2,2.923,.76,c-a,.108,fabric)
    b.tri([a,2.923,.76],[(a+c)/2,2.868,.76],[c,2.923,.76],fabric)
  }
  for(const d of [-1,1]) {
    b.tri([d*1.37,3.31,.008],[d*1.37,3.031,.008],[d*1.37,3.031,.76],coat)
    b.quad([d*1.203,2.66,.009],[d*1.203,2.717,.009],
      [d*1.203,3.044,.746],[d*1.203,2.985,.746],iron)
  }
}

// Two-sided signs, hung high so their pictures read from either end of
// the passage. The narrow enamel rim catches the last sliver of sun.
function flag(b,{id,coat,seed,f,club},paper) {
  const broad=!club && seed%3===0
  const width=broad?1.36:.86, h=broad?.312:.978
  const z=.187+width/2, y=3.121-h
  if(paper) {
    const other=shopfront(f,0,seed,f.m.type==='mill' ? 'mill' : 'home')
    const art=broad ? other.sign : !club && seed%4===1 ? other.poster : prints[id]
    for(const s of [-1,1]) {
      b.push(s*.053,y,z,s*Math.PI/2)
      face(b,0,0,0,width,h,card(.6),art)
      b.pop()
    }
    return
  }
  b.box(0,3.129,.054,.142,.489,.11,iron)
  b.box(0,3.317,z-.033,.068,.057,width+.35,brass)
  b.box(0,y+h/2,z,.091,h+.087,width+.083,coat)
  for(const s of [-1,1]) {
    b.box(0,3.212,z+s*width*.357,.036,.181,.043,iron)
    b.push(s*.064,y,z,s*Math.PI/2)
    face(b,0,-.041,0,width+.082,.031,brass)
    face(b,0,h+.007,0,width+.082,.021,milk)
    b.pop()
  }
  b.box(0,3.324,z+width*.5+.137,.109,.121,.088,coat)
  face(b,0,y+.093,width+.238,.059,h-.186,lit)
}

// A day's collection still waiting, one cream envelope poking out.
function post(b,{number,coat,seed},paper) {
  const n=2+seed%2
  const top=1.043+n*.269
  if(paper) {
    address(b,number,top+.067)
    for(let i=0;i<n;i++) {
      const x=10*(1+seed%9)+n-i
      for(let j=0;j<2;j++) face(b,-.214+.079*j,1.038+i*.269,.278,.079,.122,
        card(.31),figures[j?x%10:Math.floor(x/10)])
    }
    return
  }
  face(b,0,top+.043,.049,number>=100?.391:.277,.23,brass)
  face(b,0,.917,.022,.655,top-.91,shadow)
  b.box(0,top-.269*n*.5-.062,.129,.579,n*.269+.021,.248,iron)
  for(let i=0;i<n;i++) {
    const y=.972+i*.269
    face(b,0,y,.264,.549,.244,coat)
    face(b,.094,y+.122,.276,.263,.057,shadow)
    face(b,.094,y+.172,.283,.282,.018,brass)
    face(b,.201,y+.052,.278,.038,.038,brass)
  }
  const y=1.11+((seed>>5)%n)*.269
  b.quad([-.023,y,.28],[.171,y,.28],[.194,y+.086,.331],[.008,y+.114,.337],milk)
  b.tri([.009,y+.118,.342],[.097,y+.041,.318],[.195,y+.091,.338],0xe6b58a)
  face(b,0,top-.079,.265,.608,.046,brass)
}

function paste(b,{f,w,id,seed},paper) {
  const r=rng(seed)
  const width=Math.min(1.205,w*.774), y=1.581+r()*.196+width*.28
  // The edges of the older sheets show where the paste has pulled away.
  function sheet(x,y,z,u,v,tilt,uv,stock) {
    const a=(dx,dy)=>[x+dx*u-dy*tilt,y+dy*v+dx*tilt,z]
    b.quad(a(-.5,-.5),a(.5,-.5),a(.5,.5),a(-.5,.5),stock,uv)
  }
  const s=(seed&1)?1:-1
  if(paper) {
    const news=shopfront(f,0,seed,'mill')
    sheet(.099*s*width,y-width*.32,.029,width,.97*width,-s*.074,news.news,card(.067,0xe7cfbe))
    sheet(-.096*s*width,y+width*.186,.044,width,1.22*width,.024*s,prints[id],card(.214))
    sheet(-.108*s*width,y-width*.624,.059,.433*width,.584*width,.057*s,news.poster,card(.127))
  } else {
    sheet(0,y,.016,width*1.08,1.51*width,-.06,undefined,paint(0xae7d5f,'paper',.7))
    for(const side of [-1,1]) {
      const x=width*(side*.399-.091*s)
      stroke(b,x-.067,y+width*.824,x+.056,y+width*.751,.067,.048,milk)
    }
  }
}

function address(b,number,y) {
  const text=String(number)
  for(let i=0;i<text.length;i++) face(b,(i-(text.length-1)*.5)*.114,y,.065,.114,.182,
    card(.43),figures[+text[i]])
}

function lamp(b,{id,coat,number},paper) {
  const y=2.448
  if(paper) {
    address(b,number,1.77)
    return
  }
  face(b,0,1.746,.049,number>=100?.391:.277,.23,brass)
  b.box(0,y+.188,.057,.158,.33,.114,iron)
  b.box(0,y+.298,.236,.069,.062,.419,brass)
  b.rod([0,y+.039,.384],[0,y+.304,.384],.159,coat,6,.044,false)
  b.rod([0,y-.258,.384],[0,y+.044,.384],.078,id%2?lit:paint(0xffdfae,'light',1,1.22),6,.129)
  b.rod([0,y-.312,.384],[0,y-.251,.384],.039,iron,6,.103,false)
}

// Older works let through a little light above the stone sill. Some of
// the rooms belong to artists, others hold nothing but stock or fans.
function shutter(b,{coat,seed,id},paper) {
  const y=1.126+(seed%4)*.27
  if(paper) {
    face(b,0,1.014,.117,2.373,1.541,card(.56,0xe8e1cc,'glass'),backrooms[(seed>>6)%8])
    face(b,-.692,y+.095,.212,.417,.51,card(.18),prints[id])
    return
  }
  face(b,0,.876,.036,2.635,2.172,shadow)
  face(b,0,.911,.097,2.551,2.074,iron)
  ends(b,0,.911,.097,2.551,2.074,.004,iron)
  course(b,0,.883,.224,2.698,.131,coat)
  ends(b,0,.883,.224,2.698,.131,.007,iron)
  for(const d of [-1,1]) face(b,d*.417,.979,.152,.062,y-.947,iron)
  face(b,0,y,.166,2.403,2.854-y,coat)
  for(let i=1;i<=12;i++) {
    if(y+i*.146>=2.848) break
    face(b,0,y+i*.146,.18,2.397,.022,iron)
  }
  face(b,0,y,.182,2.426,.06,iron)
  face(b,0,y+.042,.188,2.339,.012,brass)
  b.box(0,2.88,.148,2.622,.216,.282,iron)
  face(b,0,2.814,.307,2.407,.12,coat)
  face(b,.834,2.829,.321,.45,.051,lit)
}

// Protected by a shallow zinc hood, a local notice case gathers old
// clippings and the latest coloured broadside. Each pin casts a dash.
function bulletin(b,{f,coat,id,seed},paper) {
  const r=rng(seed)
  const edge=seed%2?1:-1
  if(paper) {
    const a=shopfront(f,1,seed,'mill')
    const c=shopfront(f,3,seed+1949,'office')
    face(b,-edge*.806,1.55,.108,.565,.794,card(.24),a.poster)
    face(b,-edge*.866,1.121,.131,.448,.512,card(.28),c.news)
    face(b,edge*.032,1.173,.116,.774,1.034,card(.33),prints[id])
    face(b,edge*.742,1.833,.109,.457,.521,card(.26),a.news)
    face(b,edge*.865,1.117,.129,.503,.676,card(.36),c.poster)
    return
  }
  face(b,0,.828,.017,2.785,1.772,shadow)
  face(b,0,.901,.071,2.678,1.622,coat)
  face(b,0,.981,.093,2.501,1.457,paint(0x795047,'wood'))
  ends(b,0,.901,.071,2.678,1.622,.002,iron)
  for(const d of [-1,1]) {
    face(b,d*1.273,.942,.125,.048,1.569,brass)
    face(b,d*1.06,2.312,.14,.155,.091,milk)
  }
  for(const [x,y] of [[-.806,2.32],[-.866,1.606],[.032,2.179],[.742,2.331],[.865,1.774]]) {
    const u=edge*(x+r()*.06)
    face(b,u-.022,y-.02,.151,.059,.019,iron)
    face(b,u,y,.163,.032,.03,r()<.43?lit:brass)
  }
  course(b,0,2.506,.323,2.813,.131,coat)
  ends(b,0,2.506,.323,2.813,.131,.005,iron)
  face(b,0,2.562,.331,2.782,.02,brass)
  face(b,0,2.46,.245,1.61,.047,lit)
}

// Signs of work behind the shared glass. The stock fits between the painted
// interior and the sash bars, so it stays inside when viewed obliquely.
function display(b,id) {
  const gold=paint(0xe88938,'paint',1,.57)
  if(id===0) {
    for(const s of [-1,1]) {
      stroke(b,-s*.42,1.06,s*.39,2.038,.151,.037,brass)
      stroke(b,s*.194,1.823,s*.397,2.064,.157,.122,milk)
      stroke(b,s*.318,1.972,s*.358,2.017,.163,.126,gold)
    }
  } else if(id===1) {
    face(b,0,1.053,.147,2.112,.442,paint(0x446074,'iron',1,.4))
    face(b,0,1.122,.151,2.109,.341,paint(0x96bfc6,'glass',1,.59))
    for(let i=0;i<5;i++) {
      const x=i*.392-.78
      b.quad([x-.15,1.24,.156],[x-.009,1.204,.156],[x+.131,1.336,.156],[x-.012,1.349,.156],iron)
      b.tri([x+.068,1.301,.161],[x+.172,1.407,.161],[x+.199,1.275,.161],iron)
      b.tri([x-.138,1.241,.162],[x-.01,1.215,.162],[x+.082,1.303,.162],milk)
      face(b,x-.065,1.273,.166,.023,.024,brass)
    }
  } else if(id===5) {
    face(b,0,1.057,.148,2.106,.437,iron)
    for(let i=0;i<5;i++) {
      const x=i*.208-.405
      face(b,x,1.085,.156,.174,.259,gold)
      face(b,x,1.132,.161,.152,.11,milk)
      face(b,x,1.326,.159,.161,.056,brass)
    }
  } else if(id===6) {
    for(const s of [-1,1]) stroke(b,0,1.71,s*.294,1.045,.153,.048,iron)
    stroke(b,0,1.724,.053,1.045,.155,.052,brass)
    stroke(b,-.418,1.587,.388,1.966,.157,.093,iron)
    stroke(b,-.187,1.69,.394,1.965,.16,.134,gold)
    stroke(b,.357,1.953,.428,1.984,.164,.171,iron)
    stroke(b,-.179,1.729,.373,1.99,.165,.016,milk)
  } else if(id===9) {
    for(let i=0;i<12;i++) {
      const t=i*Math.PI/6
      const pt=a=>[Math.cos(a)*.263,1.74+Math.sin(a)*.263,.154]
      b.tri([0,1.74,.154],pt(t),pt(t+Math.PI/6),milk)
      face(b,.221*Math.cos(t),1.726+.221*Math.sin(t),.16,.026,.026,iron)
    }
    stroke(b,-.127,1.834,0,1.74,.165,.033,iron)
    stroke(b,0,1.74,.166,1.835,.166,.022,iron)
  }
}
