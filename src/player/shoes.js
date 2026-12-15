import { V, X, TAU, PI, sin, cos, abs, min, max, mix, signed, smooth, ribbon,
  CLOTH, LEATHER, RIB, INK, STROKE, METAL, JACKET } from './atelier.js'
import { dusk, SHOE, CUFF } from './wardrobe.js'

// The last is measured from the floor, with the ankle 96 mm above it.
// Half a circuit from back to front. Keep more stations at the toe break.
const footprint = [
  [0,-66], [18,-63], [34,-50], [43,-36], [47,-14], [46,12],
  [45,38], [46,63], [49,88], [54,113], [56,139], [56,161],
  [54,173], [45,194], [32,206], [18,214], [0,218],
]
const plum = 0x291933, black = 0x170e25, ink = 0x241f40, navy = 0x352f53
const scarlet = dusk.shoes, ember = 0xc92128, oxblood = 0x75152d, blush = 0xff8956
const shell = 0xffdfb6, chalk = 0xffefd7, sand = 0xba796a, sea = 0x3fe8d7, teal = 0x16838d

export function shoes(table) {
  for(const side of [-1,1]) sneaker(table, side)
}

function sneaker({joint,put,tri,panel,cord,ellipsoid,wear}, side) {
  wear(SHOE)
  const foot = side>0 ? 'foot_l' : 'foot_r'
  const toe = side>0 ? 'ball_l' : 'ball_r'
  const shin = side>0 ? 'lowerleg_twist_l' : 'lowerleg_twist_r'
  const ankle = joint(foot)
  const at = (x,h,z) => V(ankle.x+side*x,ankle.y+h-96,ankle.z+z)
  function weight(p) {
    const z = p.z-ankle.z, h = p.y-ankle.y
    if(z>92) return ribbon(foot,toe,smooth(92,163,z))
    return ribbon(foot,shin,smooth(-8,70,h))
  }
  const skin = (p,col,group=LEATHER,uv,normal) => put(p,weight(p),col,group,uv,undefined,normal)
  function loft(rows,point) {
    panel(32,rows,(u,v,i,j) => point(i-16,j,[u,v]),{closed:true,reverse:side>0})
  }
  function section(i) {
    const [w,z] = footprint[abs(i)]
    const medial = min(i,0)
    const x = Math.sign(i)*(w-5*smooth(-8,-5,medial)*smooth(-3,-6,medial))
    // Slightly longer big toe and a hollow inside the arch.
    return [x-7*smooth(48,200,z),z-3*smooth(11,14,i)*smooth(16,14,i)]
  }
  const rocker = z => 18*max(0,(z-173)/45)**2 + 11*max(0,(-49-z)/17)**2
  const rubber = [
    [0,.935,plum], [3,.995,oxblood], [6,1,ember],
    [7,.992,plum], [9,.986,plum], [10,1,sand],
    [13,1.005,shell], [23,1,shell], [25,.99,chalk],
    [26,.96,ink], [25,.84,ink],
  ]
  function rim(i,j) {
    const [x,z] = section(i), [h,k] = rubber[j]
    const bevel = h>0 ? 0 : smooth(16,12,abs(i))*1.5
    const arch = smooth(15,60,z)*smooth(108,60,z)
    // The contact faces roll about the same heel and toe as the stride.
    // Blend into a rounded edge as the rubber turns up the side wall.
    const slope = max(0,(z-173)*.4,(-50-z)*.69)
    const y = h+mix(slope,rocker(z)*(1-h*.009),smooth(0,12,h))+arch*(i<0?5:2.2)
    const edge = 70+(z-70)*(.75+.25*k)
    return at(x*k-Math.sign(i)*bevel,y,mix(z,edge,smooth(0,4,j)))
  }
  loft(rubber.length-1,(i,j,uv) => skin(rim(i,j),rubber[j][2],LEATHER,uv))
  panel(2,16,(u,v,i,j) => {
    const p = rim(-j,0).lerp(rim(j,0),u)
    p.y += i===1 ? 4 : 0
    return skin(p,plum,LEATHER,[u,v])
  },{reverse:side<0})

  // Herringbone pads taper at the toe and break around a dark flex groove.
  // The bright stripe is recessed in the arch, visible on the kick back.
  function tread(x,t,raise) {
    const j = Math.floor(t)
    const across = row => rim(-row,0).lerp(rim(row,0),.5+.5*x)
    const p = across(j).lerp(across(j+1),t-j)
    p.y += raise
    return p
  }
  for(const sign of [-1,1]) {
    const bars = [
      [1.35,.64,-.47], [2.14,.59,-.35], [2.97,.53,-.36],
      [3.68,.49,-.4], [4.34,.52,-.38], [5.02,.44,-.38],
      [5.67,.48,-.38], [6.34,.42,-.36], [7.2,.6,.37],
      [7.98,.52,.41], [8.72,.48,.43], [9.49,.49,.42],
      [10.17,.52,.43], [10.91,.55,.4], [11.7,.68,.4],
      [12.57,.72,.45], [13.48,.81,.5], [14.5,.9,.5],
    ]
    for(const [i,[start,span,sweep]] of bars.entries()) {
      const peak = (i>=8 ? .13 : -.13)+.08*sin(i*.66)
      const c = i===5||i===8?oxblood:i===6||i===7?teal:ember
      const rows = [[-.04,2.2],[0,.12],[span,0],[span+.04,2.2]]
      panel(3,3,(u,v,k,j)=>{
        const s = mix(peak+sign*.038,sign*.95,u)
        const [d,y] = rows[j]
        const t = start+sweep*u+d
        return skin(tread(s,t,y),j===0||j===3?plum:c,LEATHER,[u,v])
      },{reverse:side!==sign})
    }
  }

  // Use short tapered strokes over the seam allowance. Follow the grain of
  // the panels and the stitch curves rather than drawing in screen space.
  function trim(sample,count,width,col,dash=false,group=INK,bind=weight) {
    const line = Array.from({length:count+1},(_,j)=>sample(j/count))
    const mark = (u,j) => {
      const [p,n] = line[j]
      const w = typeof width==='function'?width(j/count):width
      const span = line[min(j+1,count)][0].clone().sub(line[max(j-1,0)][0])
      const q = p.clone().addScaledVector(span.cross(n).normalize(),(u-.5)*w)
      return put(q,typeof bind==='function'?bind(q):bind,col,group,[u,j/count],undefined,n)
    }
    if(dash) {
      for(let k=0;k<count;k+=2) panel(1,1,(u,v,i,j)=>mark(u,k+j))
    } else panel(1,count,(u,v,i,j)=>mark(u,j))
  }
  for(const sign of [-1,1]) {
    function welt(t,lift=.56) {
      const i = min(15,Math.floor(t))
      const a = rim(i*sign,7), b = rim((i+1)*sign,7)
      const n = b.clone().sub(a).cross(V(0,1,0)).normalize().multiplyScalar(-sign*side)
      const p = a.lerp(b,t-i).addScaledVector(n,lift)
      p.y -= 2.4
      return [p,n]
    }
    trim(u=>welt(16*u),64,1.65,0x9a5b57,true)
    trim(u=>welt(6+u*3,1.2),16,u=>1.9*(1-u),ink)
    trim(u=>welt(13+u*2.55,1.5),12,u=>2.6*sin(u*PI),plum)
  }

  // The first courses turn underneath the toe box. Subsequent rings close
  // in quickly over the instep and flare again at the padded collar.
  const courses = [
    [24,-61,212,44], [34,-60,210,45], [45,-60,206,46],
    [55,-60,192,45], [64,-59,161,44], [71,-58,125,43],
    [80,-57,102,44], [90,-56,84,45], [102,-55,71,46],
    [114,-55,63,47], [126,-57,60,48], [138,-59,62,50],
    [148,-60,64,51], [153,-58,63,50], [155,-55,59,47],
    [153,-50,54,43], [145,-46,49,39], [125,-43,43,36],
  ]
  function last(i,j) {
    const a = i*PI/16
    const [h,back,front,r] = courses[j]
    const [x0,z0] = section(i)
    const toeShape = smooth(24,63,h)
    const x = mix(x0*.918,r*signed(sin(a),.87)-3*smooth(11,16,abs(i)),toeShape)
    const z = mix(mix(back,front,(z0+66)/284),mix(back,front,.5-.5*signed(cos(a),.91)),toeShape)
    const ankleDip = smooth(94,155,h)*(-11*cos(a)-5*cos(2*a)+side*2*sin(a))
    const toeLift = rocker(z0)*.75*(1-toeShape)
    return at(x,h+ankleDip+toeLift,z)
  }
  const rows = courses.map((_,j)=>Array.from({length:33},(_,i)=>last(i-16,j)))
  const normal = rows.map((row,j)=>row.map((p,i)=>{
    const u = row[i===32?1:i+1].clone().sub(row[i===0?31:i-1])
    const v = rows[min(j+1,rows.length-1)][i].clone().sub(rows[max(j-1,0)][i])
    return v.cross(u).normalize().multiplyScalar(side)
  }))
  loft(1,(i,j,uv) => skin(j?rows[0][i+16]:rim(i,10),oxblood,LEATHER,uv))
  loft(courses.length-1,(i,j,uv) => skin(rows[j][i+16],
    j>14?black:j>10?ink:j>9?plum:j===0?oxblood:scarlet,LEATHER,uv,normal[j][i+16]))

  // Pattern coordinates run along the seam rings of the upper. Interpolate
  // on the actual triangles so inlaid lines stay flush over the flex zone.
  function cloth(s,t,lift,withNormal=false) {
    const i = min(31,Math.floor(s+16)), j = Math.floor(t)
    const u = s+16-i, v = t-j
    function sample(grid) {
      const a=grid[j], b=grid[j+1]
      if(u+v<=1) return a[i].clone().multiplyScalar(1-u-v).addScaledVector(a[i+1],u).addScaledVector(b[i],v)
      return b[i+1].clone().multiplyScalar(u+v-1).addScaledVector(a[i+1],1-v).addScaledVector(b[i],1-u)
    }
    const n = sample(normal).normalize()
    const p = sample(rows).addScaledVector(n,lift)
    return withNormal ? [p,n] : p
  }
  function seam(sign,points,lift,width,col,dash=false) {
    const m = points.length-1
    const n = 2*Math.ceil(points.slice(1).reduce((sum,[s,t],i)=>
      sum+Math.hypot((s-points[i][0])*1.8,t-points[i][1]),0))
    trim(u=>{
      const j = min(m-1,Math.floor(u*m)), v = u*m-j
      const [s,t] = points[j], [end,h] = points[j+1]
      return cloth(mix(s,end,v)*sign,mix(t,h,v),lift,true)
    },n,width,col,dash)
  }
  function inlay(sign,j0,cuts,cols,lift,col) {
    panel(cols,cuts.length-1,(u,v,i,j)=>{
      const [a,b] = cuts[j]
      const s = mix(a,b,u)*sign
      const p = cloth(s,j0+j,lift)
      return skin(p,col,LEATHER,[u,v])
    },{reverse:sign===side})
    if(lift>2) {
      for(const end of [0,1]) {
        if(cuts.every(pair=>pair[end]===16*end)) continue
        panel(1,cuts.length-1,(u,v,i,j)=>{
          const p = cloth(sign*cuts[j][end],j0+j,lift*u)
          return skin(p,col===scarlet?oxblood:ink,LEATHER,[u,v])
        },{reverse:(sign===side)===(end===0)})
      }
    }
  }
  function dab(s,t,height,r,c,long=1) {
    const [p,n] = cloth(s,t,height,true)
    const span = n.clone().cross(abs(n.x)<.8?X:V(0,1,0)).normalize()
    const across = n.clone().cross(span)
    let start,prev
    for(let k=0;k<7;k++) {
      const a = k*TAU/7
      const q = p.clone().addScaledVector(span,r*cos(a)).addScaledVector(across,long*r*sin(a))
      const id = skin(q,c,INK,undefined,n)
      if(k===0) start=id
      if(k>=2) tri(start,prev,id)
      prev=id
    }
  }
  for(const sign of [-1,1]) {
    // Heel counter and a dipping indigo quarter.
    inlay(sign,0,[[0,6],[0,6.1],[0,5.8],[0,5.1],[0,4.2],[0,3.6],[0,3]],8,1.2,ember)
    inlay(sign,1,[[5,7.2],[4.5,8.5],[3,9],[2.3,9.4],[1.7,9],[1.6,8.2],[2.2,7.1],[3,5.8]],13,2.2,ink)
    inlay(sign,2,[[5.1,6.7],[4.2,7.4],[3.6,6.7],[3,5.6],[2.5,4.2],[2.3,2.6]],6,3.35,shell)
    inlay(sign,3,[[8.1,8.5],[7.5,9],[6.6,8.9],[6.2,7.3],[5.4,5.6]],4,3.35,chalk)
    inlay(sign,4,[[2.8,3.3],[2.1,3],[1.7,2.1],[1.5,1.6]],3,3.6,sea)
    // Wrapped mudguard.
    inlay(sign,0,[[8.3,16],[9.3,16],[10.4,16],[11.2,16]],10,1.4,ember)
    inlay(sign,0,[[11,16],[12,16],[13.4,16]],6,2.3,scarlet)
    // Backstay bites over the collar.
    inlay(sign,6,[[0,1.9],[0,2.8],[0,4.1],[0,6.9],[0,8.7],[0,9.6],[0,10.7]],15,2.8,scarlet)
    inlay(sign,8,[[0,.9],[0,1.5],[0,2.3],[0,3.4],[0,4.1]],6,3.8,plum)
    // A second small pair of folded feathers meets at the heel seam.
    inlay(sign,1,[[0,.32],[0,1.35],[0,1.42],[0,1.1],[0,.76],[0,.58],[0,.84]],5,3.4,oxblood)
    inlay(sign,2,[[0,.12],[0,.57],[.41,1.1],[1.15,1.41]],4,4.2,shell)
    inlay(sign,4,[[0,.15],[0,.46],[.45,.56]],3,4.2,blush)
    seam(sign,[[0,7.9],[.9,7.9],[2.2,8.65],[5,9.95],[8.3,11.1]],4.1,1.3,0xffb175,true)
    seam(sign,[[0,6],[1.5,6],[1.7,6.36]],4,u=>2.3*(1-u),oxblood)
    seam(sign,[[1.1,5.3],[1.4,3.7],[1.6,2.6],[2,1.7],[3.1,.7]],2.12,1.2,blush,true)
    seam(sign,[[4,1.7],[5,1],[7.2,1],[8.5,2],[9,3],[9.35,4]],3.5,1.35,plum)
    seam(sign,[[6.2,.8],[8,.65],[10,1.7]],2.2,u=>1.2*sin(u*PI),blush)
    seam(sign,[[9,.7],[10.6,2.35],[11.2,3],[13,3],[15,3],[16,3]],2,1.5,oxblood)
    seam(sign,[[8.8,.25],[9.5,1],[10.6,2],[11.4,2.7],[13,2.7],[16,2.7]],2.1,1.35,0xffb77f,true)
    seam(sign,[[12.6,1.1],[13.5,1.65],[14.6,1.72]],3.15,u=>2.1*sin(u*PI),blush)
    seam(sign,[[11.2,3.4],[10,5.2],[9.6,7],[8,8.8]],2,u=>1.8*sin(u*PI),ember)
    seam(sign,[[9.8,3.4],[10.65,5.6],[10.3,7.6],[9.9,9.6],[9.6,11.1]],4.3,1.12,0xe47350,true)
    seam(sign,[[5.9,11.9],[9,12],[10.1,11.97]],3.5,u=>1.5*sin(PI*u),blush)
    // The ventilating punches sit low in the leather vamp.
    for(let row=0;row<3;row++) {
      for(let i=0;i<3+row%2;i++) {
        const s = sign*(15.62-i*.63-row%2*.22)
        const t = 3.21+.27*row+.022*i*i
        dab(s,t,.84,1.75,0x942637)
        dab(s,t+.018,1.06,1.22,plum)
      }
    }
  }
  // A small mess of dried paint, different on each shoe.
  if(side>0) {
    dab(11.9,1.47,3.2,3.8,sea,.82)
    dab(12.08,1.54,3.2,2.36,sea)
    dab(12.72,2.13,2.8,1.44,sea)
    dab(11.3,.96,2.95,1.3,chalk)
    dab(11.24,1.6,2.93,1.83,sea)
    dab(12.2,1.12,3.37,.87,shell)
    seam(1,[[11.92,1.5],[12.3,1.88],[12.48,2.05]],3.6,u=>2.4*(1-u),sea)
    seam(1,[[4.5,8.9],[5.2,9.36],[6.3,9.5]],3.93,u=>2*u,0xff9d64)
  } else {
    dab(2.2,2.6,3.22,2.9,shell,1.3)
    dab(2.46,2.28,3.72,1.91,shell)
    dab(2.89,2.53,3.74,1.18,sea)
    dab(2.48,1.72,3.3,1.33,shell)
    dab(3.5,1.7,3.3,.84,shell)
    seam(1,[[2.2,2.72],[2.26,2],[2.34,1.06]],3.93,u=>2*(1-u),shell)
    seam(1,[[11.5,.9],[12.6,1.45],[13.4,1.45]],3.68,u=>1.8*sin(PI*u),plum)
  }

  // Padded tongue peeks through the open facing. Arc across the instep
  // before the lace disappears inside each eyelet.
  function tongue(u,t,lift) {
    const w = 3.1+smooth(7,13,t)*.55
    const s = Math.sign(u||1)*(16-abs(u)*w)
    const p = cloth(s,min(t,12),lift)
    const k = max(0,t-12)
    p.y += k*8.5-4*u*u-3*abs(u)**8
    p.z += k*2.2
    return p
  }
  const fold = [
    [4,2,plum],[5,2,ink],[6,2,ink],[7,2,ink],[8,2,ink],[9,2,ink],
    [10,2,ink],[11,2,ink],[12,2,navy],[13.8,2,ink],[14,2,plum],
    [14.4,1,ember],[14.5,-1,scarlet],[14.4,-4,oxblood],
    [14,-5,ink],[12,-6,black],[10,-6,plum],
  ]
  panel(12,fold.length-1,(u,v,i,j) => {
    const [t,lift,c] = fold[j]
    const p = tongue(2*u-1,t,lift+1.6*sin(u*PI))
    return skin(p,c,CLOTH,[u,v])
  },{reverse:side<0})
  for(const sign of [-1,1]) {
    panel(1,6,(u,v,i,j) => {
      const p = tongue(sign,10+j*.7,mix(2,-6,u))
      return skin(p,ink,INK)
    },{reverse:sign!==side})
  }
  panel(6,4,(u,v,i,j) => {
    const p = tongue(1.15*(u-.5),11.8+2*v,4.9)
    return skin(p,j<1?oxblood:0xff9d32,CLOTH,[u,v])
  },{reverse:side<0})
  for(const sign of [-1,1]) {
    panel(4,1,(u,v)=>{
      const t = 12.27+.85*u+.47*v*(1-.47*u)
      return skin(tongue(sign*u*.356,t,5.94),ink,INK)
    },{reverse:side!==sign})
    const facing = [[9.3,13.6],[10.2,13.9],[10.9,13.6],[11.1,13.4],
      [10.9,13.6],[10.4,13.6],[10.2,13.3],[9.9,13],[9.7,12.8],[10.4,12.4]]
    inlay(sign,3,facing,5,3,ember)
    inlay(sign,3,facing.map(([a,b])=>[a+.17,b-.17]),5,3.8,scarlet)
  }
  const lacing = [4.51,5.23,6.27,7.5,8.77,10.02,11.2]
  const eye = {}
  for(const sign of [-1,1]) {
    eye[sign] = lacing.map((t,i)=>cloth(sign*(12.86-.74*smooth(1,6,i)),t,4.2,true))
  }
  for(const sign of [-1,1]) {
    for(let i=0; i<lacing.length; i++) {
      // Flared grommet with a recessed dark centre.
      const [p,n] = eye[sign][i]
      const across = n.clone().cross(X).normalize()
      const high = n.clone().cross(across)
      panel(8,3,(u,v,k,row)=>{
        const radius = [6,5.3,3.7,0][row]
        const edge = p.clone().addScaledVector(across,radius*cos(u*TAU))
          .addScaledVector(high,radius*sin(u*TAU)).addScaledVector(n,[0,1.2,1.7,1][row])
        const col = row>1 ? black : i===6 ? sea : row===0 ? plum : oxblood
        return skin(edge,col,METAL)
      },{closed:true})
      const j = i===0 ? 0 : i-1
      if(j===i && sign<0) continue
      const points = []
      for(let k=0;k<=10;k++) {
        const u=k/10, t=mix(lacing[j],lacing[i],u)
        const curve=tongue(sign*(2*u-1),t,6+(sign===1?1.2:4.7)+.8*sin(i*5))
        curve.y += 1.5*sin(5*u+i*4)*sin(PI*u)
        const straight=eye[-sign][j][0].clone().lerp(p,u)
        points.push(straight.lerp(curve,smooth(0,.2,u)*smooth(1,.8,u)))
      }
      const r = smooth(0,5,i)
      cord(points,[1.7,3.7,4.6,4.7,4.6,4.5,4.6,4.6,4.5,3.8,1.7],weight,sign===1?0xf2bea2:chalk,
        CLOTH,{n:6,flat:.47,axis:V(0,.2+.8*r,-1+r*.85)})
    }
  }
  // Off-centre bow, pulled tight on the outside. One shorter loose end
  // hangs forward. Give each aglet the same enamel as the heel pull.
  const knot = at(17,138,73)
  ellipsoid(knot,[9,7,7],weight(knot),shell,CLOTH,{n:8,m:5})
  for(const sign of [-1,1]) {
    const [p] = eye[sign][6]
    cord([p,p.clone().lerp(knot,.52).add(V(0,4,7)),knot],
      [2,4.3,3.6],weight,shell,CLOTH,{n:6,flat:.55,axis:V(0,1,0)})
    const path = sign>0 ? [
      [15,139,73],[35,148,68],[55,152,57],[66,149,56],
      [68,142,57],[61,137,61],[34,135,70],[18,135,72],
    ] : [
      [18,139,72],[0,144,80],[-16,145,84],[-24,142,84],
      [-23,138,83],[-16,135,83],[5,134,77],[17,136,75],
    ]
    const tail = sign>0 ?
      [[18,136,75],[34,132,76],[46,127,66],[51,113,58],[53,96,47],[55,81+side*5,41]] :
      [[18,136,75],[24,131,80],[31,118,82],[38,108,76],[40,96,73],[44,90+side*2,72]]
    const bow = path.map(p=>at(...p))
    const curve = [bow[0]]
    for(let j=1;j<bow.length-1;j++) {
      curve.push(bow[j].clone().lerp(bow[j-1],.18),bow[j].clone().lerp(bow[j+1],.18))
    }
    curve.push(bow.at(-1))
    cord(curve,3.3,weight,chalk,CLOTH,{n:6,flat:.65,axis:V(0,1,0)})
    const ends = tail.map(p=>at(...p))
    // Reuse the windbreaker motion for the free end, tapering to zero
    // at the knot. Match the displacement at the aglet to keep it attached.
    const drift = sign>0 ? 3.5 : 2.3, phase = sign*side*2
    cord(ends,3.4,weight,shell,JACKET,{n:6,flat:.62,extra:(p,v)=>[v*v*drift,phase]})
    const tip = ends.at(-1).clone().sub(ends.at(-2)).setLength(10).add(ends.at(-1))
    const edge = tip.clone().lerp(ends.at(-1),.045)
    cord([ends.at(-1),edge,tip],[3.2,3,0],weight,sea,JACKET,{n:6,extra:[drift,phase]})
  }
  const loop = [[103,-60],[133,-63],[149,-69],[155,-64],[155,-57],[149,-53],[132,-55]]
  cord(loop.map(([h,z])=>at(0,h,z)),[6,7,8,8,8,7,6],weight,sea,CLOTH,{n:8,flat:.25,axis:X})
  for(let i=0;i<2;i++) {
    trim(u=>[at(-4+8*u,119+5*i+2*u,-63.6-.57*i+.33*abs(2*u-1)),V(0,0,-1)],4,1.8,teal)
  }

  // Ribbed athletic sock, slouch and two turned rolls of the reverse denim.
  const socks = [
    [119,35,ink], [139,36,sand], [154,36,shell], [161,36,shell],
    [162,36,teal], [167,35,sea], [168,35,shell], [174,35,chalk],
    [175,35,ink], [179,35,ink], [180,35,shell], [197,36,sand], [218,38,ink],
  ]
  panel(48,socks.length-1,(u,v,i,j)=>{
    const [h,r,c] = socks[j], a = u*TAU
    const ridge = i%2*.66
    const p = at((r+ridge)*sin(a)+3,h+3*sin(a+.6*side),(r+ridge)*1.15*cos(a)-2)
    return skin(p,i%2||c===ink?c:c-0x141516,RIB,[u,v])
  },{closed:true,reverse:side<0})
  // The turned-up denim follows the trousers.
  wear(CUFF)
  const cuffs = [
    [208,37,ink], [184,36,plum], [179,38,plum], [178,43,ink],
    [180,46,navy], [183,47,0x55527a], [195,48,0x4e4971], [197,47,ink],
    [198,48,0x333358], [201,49,0x645e84], [222,48,0x4b476d], [225,47,0x757497],
    [226,44,0x38385e], [224,41,ink], [216,36,ink], [213,30,ink],
  ]
  function cuff(i,j) {
    const a = TAU*i/24
    const [h,r] = cuffs[j]
    const f = 1+.026*sin(3*a+.18*j)+.012*sin(7*a-j*.34)
    const slant = 4.5*sin(a+.54*side)+2*sin(3*a-.72)+side*3+smooth(4,12,j)*3*cos(a*2+.7)
    return at((side>0?7:9)+r*f*signed(sin(a),.92),h+slant,51*r/47*f*signed(cos(a),.9)-(side>0?1:4))
  }
  panel(24,cuffs.length-1,(u,v,i,j) => put(cuff(i,j),shin,cuffs[j][2],CLOTH,[u,v]),{closed:true,reverse:side<0})
  function foldLine(i,j,lift) {
    const a = TAU*i/24
    const n = V(side*sin(a),0,cos(a))
    const row = Math.floor(j)
    const p = cuff(i,row).lerp(cuff(i,row+1),j-row)
    return [p.addScaledVector(n,lift),n]
  }
  // Expose just the crossing of the outseam over each double turn.
  for(const [from,to,origin] of [[4.3,6.9,6.6],[8.5,11.5,7.1]]) {
    const edge = (u,i,lift)=>foldLine(origin+i+u*.2,mix(from,to,u),lift)
    trim(u=>edge(u,0,.86),12,16,ink,false,INK,shin)
    trim(u=>edge(u,0,1.6),12,10.7,0x937885,false,CLOTH,shin)
    trim(u=>edge(u,.04,2.4),10,2.7,ember,false,STROKE,shin)
    trim(u=>edge(u,-.27,2.6),8,1.5,shell,true,STROKE,shin)
  }
  trim(u=>foldLine(24*u,6.93,.9),48,1.55,ink,false,INK,shin)
  trim(u=>foldLine(24*u,9.88,.86),84,1.2,0x9c7892,true,INK,shin)
  trim(u=>foldLine(1+4*u,11.1,.87),12,u=>2.1*sin(u*PI),0x9b9ad1,false,STROKE,shin)
  trim(u=>foldLine(8+6*u,5.5+.5*u,.92),12,u=>3.5*sin(u*PI),navy,false,INK,shin)
  trim(u=>foldLine(9.2+1.8*u,10.2-u*.92,1.14),8,u=>4.3*sin(u*PI),0x373059,false,INK,shin)
  if(side<0) {
    const loose = cuff(6.1,3)
    cord([loose,loose.clone().add(V(-1,-5,2)),loose.clone().add(V(-5,-7,3)),
      loose.clone().add(V(-4,-11,1))],[.95,1,.76,.22],shin,0xba95a1,CLOTH,{n:4})
  }
}
