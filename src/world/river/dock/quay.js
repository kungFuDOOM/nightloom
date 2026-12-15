import {rng} from '../../batch.js'
import {deck,edge,frame,gold,line,paint,salt,sides,soda,steel,stencil,tar,tide} from './shop.js'

const mortar = {kind:'stone',color:0x705554}
const coping = {kind:'stone',color:0x97807b}
const pavement = {kind:'stone',color:0x806f71}
const scour = {kind:'stone',color:0x4e404e}
const oak = {kind:'wood',color:0x755047}
const chips = [0x9b8070,0x926e68,0x8a726b,0xa5816e,0x825e5e,0x98796f]
const safety=paint(0xf0b45e)

export function stripe(b,x,z,w,d,color,y=deck+.027) {
  b.quad([x-w*.5,y,z+d*.5],[x+w*.5,y,z+d*.5],[x+w*.5,y,z-d*.5],[x-w*.5,y,z-d*.5],color)
}

// Rub rails let into the piles, with iron straps across the scarf.
// The painted board backs onto two rails on the eastern face.
function wales(b,n,x,span,board,print) {
  for(const y of [deck-.88,deck-1.67]) {
    n.box(x,y,-.164,span,.33,.29,oak)
    if(board)continue
    const a=x-span*.5+.3,c=x+span*.5-.3
    n.quad([c,y+.09,-.326],[a,y+.09,-.326],[a,y+.143,-.326],[c,y+.143,-.326],0xa77250)
    for(const s of sides) {
      const u=x+s*(span*.5-.72)
      n.box(u,y,-.32,.24,.36,.067,tar)
      n.quad([u+.059,y-.051,-.37],[u-.051,y-.059,-.37],
        [u-.059,y+.051,-.37],[u+.051,y+.059,-.37],edge)
    }
  }
  if(!board)return
  b.box(x,deck-1.27,-.203,10.71,1.49,.4,tar)
  const a=x-5.28,c=x+5.28
  b.quad([c,deck-1.97,-.425],[a,deck-1.97,-.425],[a,deck-.57,-.425],[c,deck-.57,-.425],
    {kind:'paint',color:0xfff1e8},print.berth)
}

// Open water is outboard, at local -Z. Hide the masonry below the
// lowest trough too; no narrow gap between wall and swimmer.
export function revetment(b,n,length,random,print,yaw) {
  const count=Math.max(3,Math.round(length/4.7)), step=length/count
  b.box(0,deck-.235,.37,length,.47,.74,coping)
  b.box(0,deck-.65,.19,length,.36,.41,mortar)
  if(print){
    const spans=Math.ceil(length/20)
    for(let i=0;i<spans;i++){
      const a=length*(i/spans-.5), c=a+length/spans
      b.quad([c,tide-.4,-.036],[a,tide-.4,-.036],[a,deck-.45,-.036],[c,deck-.45,-.036],
        {kind:'stone',color:0xffefef},print.wall)
    }
    stripe(b,0,.65,length,.19,safety,deck+.016)
  }
  let stain=tide+.37
  for (let j=0;j<count;++j) {
    const x=(j-(count-1)*.5)*step
    const color=chips[Math.floor(random()*chips.length)]
    n.quad([x-step/2,deck-.48,-.03],[x+step/2-.035,deck-.48,-.03],
      [x+step/2-.035,deck,-.03],[x-step/2,deck,-.03],color)
    stripe(n,x-step*.5+.024,.41,.048,.82,0x53434e)
    if (j%3===1) {
      n.box(x,deck-1.87,-.18,.59,3.84,.63,oak)
      if(print){
        // Intermittent repairs skip both stair mouths and the berth plate.
        if(j===4 || (yaw===0&&j===10) || (yaw<0&&j===7)) {
          wales(b,n,x+step*1.5,step*3,yaw<0&&j===4,print)
        }
        b.quad([x+.3,tide-.31,-.511],[x-.3,tide-.31,-.511],[x-.3,deck,-.511],[x+.3,deck,-.511],oak)
        n.box(x,deck-.13,-.18,.73,.48,.81,tar)
        stripe(b,x,-.18,.73,.81,safety,deck+.119)
        b.quad([x+.33,deck-.3,-.6],[x-.33,deck-.3,-.6],[x-.33,deck+.04,-.6],[x+.33,deck+.04,-.6],j%9===1?soda:safety)
      }
      n.box(x,deck-.4,-.16,.68,.23,.72,steel)
      n.box(x,deck-2.28,-.19,.68,.19,.69,tar)
      n.box(x,deck-2.96,-.2,.61,.93,.65,0x3b3139)
    }
    // Tide stains make a broken rather than a straight waterline.
    const top=tide+.25+random()*.46
    const left=top+random()*.28,z=print?-.057:-.014
    n.quad([x-step*.5,tide-.48,z],[x+step*.5,tide-.48,z],
      [x+step*.5,top,z],[x-step*.5,print?stain:left,z],print?0x30343f:0x463845)
    stain=top
  }
}

export function quay(ctx,b,n,left,right,water,berth,style=pavement,print) {
  const width=right-left,length=-135-water
  const x=(left+right)/2,z=(water-135)/2
  const rand=rng(5400+left)
  ctx.solid(x,(deck-25)*.5,z,width,deck+25,length,{tag:'pier'})
  b.box(x,(deck-25-2.3)*.5,z,width-.08,deck+25-2.3,length-.04,scour)
  b.box(x,deck-1.27,z,width-.04,2.36,length-.018,mortar)
  // Cast surface with a small reveal down each edge for the coping.
  if(print){
    b.quad([left+.74,deck,-135],[right-.74,deck,-135],
      [right-.74,deck,water+.74],[left+.74,deck,water+.74],{kind:'asphalt',color:0xffffff},print.apron)
  }else b.box(x,deck-.061,z+.37,width-1.48,.122,length-.74,style)
  for (const [u,v,yaw,l] of [[x,water,0,width],[left,z+.37,Math.PI/2,length-.74],
    [right,z+.37,-Math.PI/2,length-.74]]) {
    b.push(u,0,v,yaw)
    n.push(u,0,v,yaw)
    revetment(b,n,l,rand,print,yaw)
    n.pop()
    b.pop()
  }
  b.push(x,0,water,Math.PI)
  b.box(0,deck-1.23,.085,2.92,1.33,.25,tar)
  n.push(x,0,water,Math.PI)
  stencil(n,berth,0,deck-1.2,.252,.83,salt)
  n.box(0,deck-.52,.18,3,.09,.54,gold)
  n.box(0,deck-.63,.26,1.04,.085,.11,soda)
  n.pop()
  b.pop()
  return {x,z,width,length}
}

export function bitt(ctx,n,x,z) {
  ctx.contact(x,deck,z,.86,.63,.49)
  n.box(x,deck+.058,z,.71,.116,.46,tar)
  for (const s of sides) {
    const u=x+s*.185
    n.rod([u,deck+.1,z],[u,deck+.426,z],.11,steel,6,.13)
    n.rod([u,deck+.39,z],[u,deck+.461,z],.149,gold,6)
  }
}

// Short stone treads lead to a landing at the tide line.
// The landing stays above the playable water plane by a quarter metre.
export function slip(ctx,b,n,x,z,yaw=0,open=false) {
  const {solid}=frame(ctx,x,z,yaw,'pier')
  b.push(x,0,z,yaw)
  n.push(x,0,z,yaw)
  const step=.39,high=(deck+21.95)/12,w=3.2
  for (let i=0;i<12;++i) {
    const y=deck-(i+1)*high, d=i===11 ? 1.75 : step
    const at=-step*i-d*.5
    if(open) {
      // The tread below conceals all but one riser. Leave a continuous
      // cheek down each side and omit the buried box faces.
      const a=at-d*.5,c=at+d*.5,rise=i===11?-24:y-high
      stripe(b,0,at,w,d,i===11?mortar:pavement,y)
      b.quad([w*.5,rise,a],[-w*.5,rise,a],[-w*.5,y,a],[w*.5,y,a],mortar)
      for(const s of sides){
        const u=s*w*.5
        b.quad([u,-24,a],[u,-24,c],[u,y,c],[u,y,a],mortar)
      }
    }else b.box(0,(y-24)*.5,at,w,y+24,d,i===11 ? mortar : pavement)
    solid(0,(y-24)*.5,at,w,y+24,d)
    stripe(n,0,at-d*.5+.05,w-.04,.095,i===0 || i===11 ? safety : edge,y+.015)
  }
  for (const s of sides) {
    const u=(w*.5-.15)*s
    for (let i=0;i<4;++i) {
      const t=i/3,y=deck-high-t*high*11,v=-step*.5-t*step*11
      line(n,[u,y,v],[u,y+1.05,v],.057,steel)
    }
    line(n,[u,deck-high+1.05,-step*.5],[u,-20.9,-step*11.5],.065,gold)
    line(n,[u,-21.95,-5.71],[u,-20.9,-5.71],.055,steel)
    line(n,[u,-20.9,-5.71],[u,-20.9,-step*11.5],.065,gold)
  }
  n.pop()
  b.pop()
}
