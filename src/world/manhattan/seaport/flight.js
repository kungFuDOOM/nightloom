import {rng} from '../../batch.js'
import {local} from './metal.js'

const navy={kind:'paint',color:0x302b46}
const nile={kind:'paint',color:0x33748a}
const lagoon={kind:'paint',color:0x70b8aa}
const pearl={kind:'paint',color:0xecc687}
const amber={kind:'paint',color:0xe38544}
const coral={kind:'paint',color:0xb84942}

// An old flying fish on the tar roof, pointing in from the river.
// Flat paint all the way across the landing. The rips in the big
// strokes follow the brush, then break up into flecks near the tail.
export function flight(p,m) {
  local(p,m.x,m.top,m.z+8.2,.39,129,b=>{
    const rand=rng(m.seed)
    const pt=(x,y,t=0)=>[x,.022+t*.006,-y]
    function fan(x,y,pts,t,ink){
      for(let i=0;i<pts.length;i+=2){
        const j=(i+2)%pts.length
        b.tri(pt(x,y,t),pt(pts[i],pts[i+1],t),pt(pts[j],pts[j+1],t),ink)
      }
    }
    function bubble(x,y,r,t,ink){
      const q=i=>pt(x+r*Math.cos(i*Math.PI/6),y+r*Math.sin(i*Math.PI/6),t)
      for(let i=0;i<12;i++)b.tri(pt(x,y,t),q(i),q(i+1),ink)
    }
    for(const s of [-1,1]){
      // A black keyline left between the notched silver rays.
      const y=s>0?0:-1.24
      const edge=(u,t=0)=>pt(-4.69+2.14*u,y+s*(1.96+2.9*u-.77*u*u),t)
      const root=pt(2,.21+s*.36)
      for(let i=0;i<5;i++){
        const k=i*.2
        b.tri(root,edge(k),edge(k+.2),navy)
        b.tri(pt(1.78,.17+s*.351,1),edge(k+.02,1),edge(k+.17,1),[amber,pearl,lagoon,nile,pearl][i])
      }
      b.tri(root,edge(1),pt(2.18,.28+s*1.12),navy)
      b.tri(pt(1.78,.17+s*.351,1),pt(-2.24,y+3.97*s,1),pt(2.07,.28+s*1.07,1),s>0?coral:nile)
      const end=pt(-6.76,-.41+2.18*s)
      b.tri(pt(-3.38,-.63+s*.41),end,pt(-5.46,-.491),navy)
      b.tri(pt(-3.92,-.63+s*.31,1),pt(-6.298,-.41+1.733*s,1),pt(-5.31,-.49,1),s>0?amber:lagoon)
    }
    fan(.64,.08,[5.71,.16,4.21,1.13,2.43,1.56,.12,1.36,-4.42,-.06,-4.44,-1.12,
      -2.31,-1.09,-.38,-1.49,1.56,-1.64,3.97,-1.01],2,navy)
    fan(1.11,.07,[5.3,.14,4,1.016,2.32,1.36,.12,1.16,-4.53,-.27,-4.59,-.57],3,nile)
    fan(1.25,-.72,[5.19,.08,-4.56,-.62,-4.13,-.938,-2.32,-.88,-.29,-1.291,1.63,-1.409,3.81,-.88],3,pearl)
    fan(1.38,.17,[-2.58,-.238,-.57,.763,2.21,1.11,3.427,.479,2.813,.09,.327,-.15],4,lagoon)
    fan(1.34,-.53,[-.21,-.59,2.059,-.206,3.426,-.241,2.226,-.96,.151,-1.009],4,coral)
    bubble(3.84,.365,.45,4,navy)
    bubble(3.84,.365,.288,5,pearl)
    bubble(3.93,.4,.147,6,navy)
    for(let i=0;i<4;i++){
      const x=2.82-i*.373
      b.tri(pt(x,.81,5),pt(x+.174,.775,5),pt(x+.415,-.093,5),navy)
    }
    for(const [x,y,r] of [[6.31,.918,.207],[7.13,1.53,.312],[6.44,2.32,.103]]){
      bubble(x,y,r,0,pearl)
      bubble(x+.061*r,y+.047*r,.653*r,1,nile)
    }
    const tar={kind:'tar',color:m.tar}
    for(let i=0;i<36;i++){
      const x=rand()*12-6,v=rand()*3-1.64,length=.16+rand()**2*1.56
      b.tri(pt(x,v,7),pt(x-length,v+.06,7),pt(x-.19,v+.04+rand()*.06,7),tar)
    }
    for(let i=0;i<23;i++){
      const x=-rand()*3.81-5.3,y=rand()*2.82-1.87
      b.tri(pt(x,y),pt(x+.057,y+.031+rand()*.089),pt(x+.071+rand()**2,y+.114),i%3?pearl:lagoon)
    }
  })
}
