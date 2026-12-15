import { rose, buff, chalk, plinth, slate, iron, blue, green, brass, amber,
  tile, milk, inset, slash, heron, both } from './relief.js'

// These two pairs of piers straddle the diagonal through the civic gardens.
// Their shafts occupy the lots. The ribs above clear all three streets.
function shafts({b,d,place,bulb},q,feet) {
  for (const x of feet) {
    place(x,-18.43,q,5.42,1.61,5.19,plinth)
    place(x,-17.61,q,5.51,.41,5.32,buff)
    place(x,-14.43,q,4.48,6.14,4.48,rose)
    place(x,-11.52,q,5.02,.47,5.02,plinth)
    place(x,-11.19,q,5.53,.29,5.12,chalk)
    place(x,-10.87,q,6.78,.42,5.49,green)
    for (let f=0;f<4;f++) {
      d.push(x,0,-q,f*Math.PI/2)
      for (let k=0;k<6;k++) {
        const y=-17.34+k*.923
        inset(d,0,y,2.252,4.41,.045,plinth)
        for (const side of both) inset(d,side*1.879,y+.46,2.287,.573,.864,k%3 ? buff : rose)
      }
      inset(d,0,-14.54,2.28,3.18,5.42,slate)
      inset(d,0,-14.54,2.31,2.84,5.14,green)
      inset(d,0,-14.54,2.33,2.47,4.81,tile)
      for (const side of both) {
        for (let k=0;k<3;k++) slash(d,side*.056,-16.73+k*.42,
          side*1.16,-16.15+k*.42,2.356,.12,green,.06)
        slash(d,side*1.073,-14.46,side*1.073,-12.265,2.36,.087,brass)
      }
      heron(d,0,-14.47,2.37,.828,f%2 ? 1 : -1)
      d.box(0,-12.405,2.43,1.115,.64,.45,blue)
      d.box(0,-12.44,2.656,.85,.363,.104,milk)
      d.box(0,-12.081,2.507,1.44,.12,.61,brass)
      d.pop()
    }
    for (const sign of both) bulb(x,-12.45,q+sign*2.73,.23,0xffa95f,.64)
  }
  place(0,-10.43,q,31.68,.56,5.3,plinth)
  place(0,-10.13,q,31.93,.22,5.48,buff)
  for (const side of both) {
    b.box(side*15.61,-10.311,-q,.982,.786,5.82,green)
    d.box(side*16.085,-10.282,-q,.147,.236,4.82,brass)
  }
}

function haunch({b,d,solid,grade,bulb},start,end,last) {
  const n=last?18:20
  const joint=i=>{
    const angle=i/n*Math.PI
    const q=start+(end-start)*(.5-.5*Math.cos(angle)), roof=grade(q)
    // The last arch gets shallower as the street rises to meet the span.
    const spring=last ? -10.69 : -10.23
    const crown=Math.min(-.6,roof-2.75)
    const y=Math.max(-10.944,Math.min(roof-1.958,spring+(crown-spring)*Math.sin(angle)**.85))
    return {q,y,roof,post:(x,h)=>[x,y+h,-q]}
  }
  // Close the skew return below the projecting anchor cornice. Both
  // sides of this springing are exposed to someone climbing the block.
  if (start===9.48) {
    const a=joint(0)
    b.quad(a.post(-15.69,0),a.post(15.69,0),[15.69,-5.49,-a.q],[-15.69,-5.49,-a.q],plinth)
    for (let i=-7;i<=7;i++) {
      d.box(i*2,-7.84,-a.q+.1,.327,4.76,.262,green)
      d.box(i*2,-9.923,-a.q+.14,.56,.51,.33,brass)
    }
  }
  for (let j=0; j<n; j++) {
    const a=joint(j), c=joint(j+1)
    const delta=c.q-a.q, dy=c.y-a.y, slope=-dy/delta
    // Keep even the steepest underside within a hand of its solid.
    const k=Math.abs(slope)>.35?Math.ceil(Math.abs(dy)/.24):1
    for (let i=0;i<k;i++) {
      const lo=a.y+(i+.5)*dy/k
      const h=Math.min(a.roof-a.y,c.roof-c.y)-.32
      solid(0,lo+h/2,a.q+delta*(i+.5)/k,31.32,h,delta/k+.002,true,
        Math.abs(slope)<=.35?slope:0)
    }
    b.quad(a.post(-15.69,0),a.post(15.69,0),c.post(15.69,0),c.post(-15.69,0),
      j%3===0?slate:iron)
    for (const side of both) {
      const x=side*15.69, edge=side*15.934
      b.quad(a.post(x,0),c.post(x,0),[x,c.roof-1.53,-c.q],[x,a.roof-1.53,-a.q],
        j%5===0?plinth:rose)
      b.quad(a.post(x,0),a.post(edge,0),c.post(edge,0),c.post(x,0),plinth)
      const h=Math.min(.96,c.roof-c.y-1.47,a.roof-a.y-1.47)
      b.quad(a.post(edge,0),c.post(edge,0),c.post(edge,h),a.post(edge,h),
        j%6===1?chalk:buff)
      d.quad(a.post(x,h),c.post(x,h),c.post(edge,h),a.post(edge,h),slate)
      d.quad(a.post(edge+side*.021,.083),c.post(edge+side*.021,.083),
        c.post(edge+side*.021,.17),a.post(edge+side*.021,.17),brass)
      if (a.roof-a.y>3.49) {
        d.box(x+side*.1,(a.y+a.roof-.6)/2,-a.q,.27,a.roof-a.y-2.44,.386,plinth)
        d.box(x+side*.179,a.roof-2.031,-a.q,.434,.664,.676,buff)
      }
      if (j<2 || j>=n-2 || c.y< -10.69) continue
      for (const u of [side*4.6,side*13.7]) {
        d.beam(a.post(u,.09),c.post(u,.09),.47,.417,green)
        d.beam(a.post(u,-.107),c.post(u,-.107),.71,.072,blue)
      }
    }
    if (j>1 && j<n-2 && a.y> -10.47) {
      d.box(0,a.y-.115,-a.q,31.32,.248,.275,iron)
      if (j%3===1) for (const side of both) {
        const x=side*8.64
        d.box(x,a.y-.21,-a.q,3.54,.262,.765,blue)
        d.box(x,a.y-.372,-a.q,3.195,.137,.494,amber)
        bulb(x,a.y-.48,a.q,.28,0xffba78,.53)
      }
    }
  }
}

export function viaduct(site,anchor,end) {
  const p=815.6-anchor, q=901-anchor
  shafts(site,p,[-7.8,12])
  shafts(site,q,[-12,12])
  haunch(site,9.48,p,false)
  haunch(site,p,q,false)
  haunch(site,q,end-anchor,true)
}
