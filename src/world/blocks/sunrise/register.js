import { room, panel, fin, ink, chalk, brass, gold, ember } from './stone.js'
import { transom } from './bevel.js'

const lacquer={kind:'ceramic',color:0x7c293e}
const clay={kind:'ceramic',color:0xc75843}
const redGold={kind:'zinc',color:0xdd7e45}
const onyx={kind:'stone',color:0x512f45}

// A folded chevron. Each half reflects a different part of the sky, so the
// brass lines flash in sequence on a fly-by.
function fold(b,x,y,z,w,h,d) {
  b.quad([x-w,y+h,z],[x,y,z+.11],[x,y+d,z+.19],[x-w,y+h+d,z+.08],redGold)
  b.quad([x,y,z+.11],[x+w,y+h,z],[x+w,y+h+d,z+.08],[x,y+d,z+.19],gold)
  b.quad([x-w,y+h+d,z+.08],[x,y+d,z+.19],[x,y+d,z-.06],[x-w,y+h+d,z-.06],brass)
  b.quad([x,y+d,z+.19],[x+w,y+h+d,z+.08],[x+w,y+h+d,z-.06],[x,y+d,z-.06],redGold)
}

// On the upper shaft the window strips flank an organ screen. The broad
// central pipe is picked out in the same dark red enamel as the marquee.
function pipes(t,height) {
  const {b,rand}=t
  const count=Math.round(height/3.6), step=height/count
  b.box(0,height*.5,.38,7.49,height,.95,onyx)
  for(let j=-2;j<=2;j++) {
    const x=j*1.34, u=Math.abs(j), h=height+4.6-1.53*u
    const z=1.65-.23*u
    b.box(x,h*.5,.5,1.34,h,.99,u===0?lacquer:clay)
    fin(b,x,.33,z,1.19,h-.86,z-.82,u===0?lacquer:onyx)
    for(const sign of [-1,1]) {
      fin(b,x+sign*.57,.14,z+.089,.142,h-.63,z-.84,u===0?gold:redGold)
      fin(b,x+sign*.51,h-3.3,z+.16,.088,2.72,.29,gold)
    }
    for(let i=0;i<count;i++) {
      const y=i*step
      if(u===0) {
        panel(b,x,y+.17,z+.09,.34,step-.41,onyx)
        fold(b,x,y+.37,z+.12,.56,.5,.23)
        fold(b,x,y+1.02,z+.13,.54,.45,.1)
      } else {
        const bright=(i===1||i===6||i===7)&&rand()<.55
        room(t,x,y+.63,z+.055,.97,step-.96,bright?'bright':rand()<.3?'soft':'dark')
        fin(b,x,y+.49,z+.14,1.14,.16,.29,redGold,false)
      }
    }
    fin(b,x,height-.06,z+.06,.88,h-height-.32,.44,redGold)
    panel(b,x,height+.32,z+.13,.33,h-height-1.01,ink)
    panel(b,x,height+.41,z+.19,.12,h-height-1.18,{kind:'light',color:0xff8961,glow:-1.49})
    fin(b,x,h-.43,z+.27,1.12,.18,.58,gold)
    fin(b,x,h-.19,z+.02,.83,.36,.74,redGold)
  }
  for(const s of [-1,1]) {
    fin(b,s*3.62,0,1.04,.49,height+.19,1.08,clay)
    fin(b,s*3.62,.45,1.21,.16,height-.71,.36,chalk)
    for(const k of [0,1,2]) fin(b,s*3.62,height-.44-k*.32,1.27,.54,.19,.36,redGold)
  }
}

// The radio galleries project slightly beyond the stone. A ziggurat
// counterweight holds the array of bronze pipes above the terrace.
export function register(t,{patio,shaft,club},x,z,depth) {
  const {ctx,b,g}=t, h=shaft-patio
  for(const s of [-1,1]) {
    const cz=z+depth*.5*s
    ctx.solid(x,patio+h*.5,cz+s*.7,7.44,h,1.51)
    for(let j=-2;j<=2;j++) {
      const lift=4.63-1.53*Math.abs(j)
      ctx.solid(x+j*1.34,shaft+lift*.5,cz+s*.69,1.31,lift,1.37)
    }
    b.push(x,patio,cz,s===1?0:Math.PI)
    g.push(x,patio,cz,s===1?0:Math.PI)
    pipes(t,h)
    b.pop()
    g.pop()
    // Narrow returns on the long facades. The paired columns rise just
    // above the ledge and break up the straight edge of the penthouse.
    b.push(x+s*8.4,patio,z,s*Math.PI*.5)
    for(const mark of [-1,1]) {
      const u=mark*5.32
      const cx=x+s*8.4, cz=z-s*u
      ctx.solid(cx+s*.42,patio+(h+.82)/2,cz,.84,h+.82,.81)
      fin(b,u,0,.76,.81,h+.65,.83,lacquer)
      fin(b,u,.39,.89,.37,h+.55,.95,clay)
      fin(b,u,h-4.05,.95,.28,4.62,.29,redGold)
      for(const k of [1,2,3,4,5]) fold(b,u,h-k*.59,.99,.4,.22,.15)
    }
    b.pop()
    b.push(x+s*7.08,shaft,z,s*Math.PI*.5)
    const high=club-shaft
    for(let j=-3;j<=3;j++) {
      const u=Math.abs(j)
      fin(b,j*2.1,high-1.13,.86,.57,1.91-u*.24,.95,ember)
      panel(b,j*2.1,high-1.01,.94,.24,1.61-u*.24,gold)
    }
    b.pop()
  }
}

// The backstage stairs rise through the two lower terraces and end in
// an exposed aerie. Angled enamel fins step out over the theatre lane.
export function aerie(t,{stage,patio}) {
  const {b,ctx,g}=t, x=14.43, z=142.73, reach=7.29, depth=7.8
  const cap=patio+18.7
  const relief=.46
  ctx.solid(x+(3.22-relief)/2,(stage+patio)*.5,z,3.22+relief,patio-stage,depth)
  ctx.solid(x+(reach-relief)/2,(patio+cap)*.5,z,reach+relief,cap-patio,depth)
  b.push(x,0,z,-Math.PI*.5)
  g.push(x,0,z,-Math.PI*.5)
  t.matte?.push(x,0,z,-Math.PI*.5)
  b.box(0,(stage+patio)*.5,-1.61,depth,patio-stage,3.22,lacquer)
  b.box(0,(patio+cap)*.5,-reach/2,depth,cap-patio,reach,clay)
  fin(b,0,stage+.26,.12,7.23,cap-stage-.53,.26,onyx)
  for(let k=-3;k<=3;k++) {
    const u=k*.97, high=cap-stage-1.42*Math.abs(k)
    fin(b,u,stage+.17,.46,.83,high,.59,k%2?lacquer:redGold)
    panel(b,u,stage+.59,.52,.51,high-.99,ink)
    for(let j=0;j<12;j++) {
      const y=stage+1+j*3.59
      if(y>stage+high-3) break
      transom(t,u,y,k,j)
    }
    fin(b,u,stage+high-1.28,.67,.78,.94,.72,clay)
    fin(b,u,stage+high-.41,.735,.84,.21,.96,gold)
  }
  t.matte?.pop()
  for(const s of [-1,1]) {
    for(const q of [b,g]) q.push(s*depth/2,0,0,s*Math.PI*.5)
    for(let j=0;j<13;j++) {
      const y=stage+.43+j*3.61
      for(let k=0;k<3;k++) {
        if(k>0&&j<8)continue
        const u=s*(1.62+k*2.05)
        room(t,u,y,.09,1.46,2.77,j%5===1?'bright':'soft')
        panel(b,u,y-.17,.24,1.84,.17,redGold)
      }
    }
    fin(b,s*.59,stage,.36,.39,cap-stage,.43,redGold)
    b.pop()
    g.pop()
    b.box(s*3.58,cap-.47,-3.53,.46,.94,7.61,brass)
  }
  b.box(0,cap-.1,-3.39,8.27,.26,8.1,onyx)
  // Pitched lantern, turned so the ridge is visible on approach.
  for(const s of [-1,1]) {
    b.push(0,cap,-3.64,s<0?Math.PI:0)
    b.quad([-2.42,0,2.32],[2.42,0,2.32],[1.53,4,.05],[-1.53,4,.05],lacquer)
    b.quad([2.42,0,2.32],[2.42,0,-2.32],[1.53,4,-.05],[1.53,4,.05],redGold)
    for(let j=-2;j<=2;j++) b.beam([j*1.2,0,2.34],[j*.78,4,.085],.084,.105,gold)
    b.pop()
  }
  b.box(0,cap+4,-3.64,3.41,.32,.44,gold)
  b.pop()
  g.pop()
  ctx.solid(x+3.64,cap+1,z,3.77,2,4.38)
  ctx.solid(x+3.64,cap+3,z,1.26,2,3.57)
}
