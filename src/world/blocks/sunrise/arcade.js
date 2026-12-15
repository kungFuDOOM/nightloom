import { ink, iron, brass, gold, verdigris, lamp, fin, panel, tile } from './stone.js'
import { lancet } from './bevel.js'

// A former sheet-music printer opposite the broadcast building. Its covered
// passage carries the roof walk over the narrow loading lane.
export function arcade(t,{left,right,z,width,y}) {
  const {b,ctx}=t
  const span=right-left, x=(left+right)*.5
  ctx.solid(x,y-1.97,z,span,3.94,width)
  b.push(x,y,z)
  b.box(0,-1.97,0,span,3.94,width,ink)
  b.box(0,-.27,0,span,.31,width+.51,verdigris)
  b.box(0,-3.58,0,span,.52,width+.39,verdigris)
  b.box(0,-3.36,0,span,.123,width+.49,brass)
  tile(b,0,.03,0,span,width-.18,{color:0x74637a,kind:'tar'})
  for(let n=-6;n<=6;n++) {
    tile(b,span*n/14,.048,0,.042,width-.37,iron)
    for(const s of [-1,1]) tile(b,span*n/14,.058,s*(width*.5-.48),.08,.19,brass)
  }
  for(let i=0;i<8;i++) b.box((i-3.5)*span/8,-4.01,0,.16,.19,width+.18,iron)
  for(const a of [0,Math.PI]) {
    b.push(0,0,0,a)
    t.matte?.push(x,y,z,a)
    const d=width/2
    ctx.box(x,y+.666,z+(a?-d:d),span,.79,.093)
    b.box(0,.12,d,span,.25,.24,iron)
    b.box(0,.25,d,span,.076,.28,gold)
    b.box(0,1.015,d,span,.086,.139,verdigris)
    b.box(0,1.069,d,span,.044,.147,brass)
    b.box(0,.51,d,span,.045,.058,iron)
    tile(b,0,.057,d-.32,span,.14,brass)
    const bay=span/7
    for(let n=0;n<=14;n++) {
      const x=(n-7)*(span-.33)/14
      b.box(x,.65,d,.074,.82,.074,verdigris)
      if(n%4===1) {
        b.box(x,.65,d-.04,.22,.49,.17,iron)
        b.box(x,.65,d-.157,.108,.36,.116,lamp)
      }
    }
    for(let j=-3;j<=3;j++) {
      const x=bay*j
      // Ruby panes at the ends. The centre catches the light like amber.
      for(const s of [-1,1]) {
        const tile=[3,2,7,4][Math.abs(j)]
        lancet(t,x+s*(bay-.24)*.25,-3.25,d+.055,(bay-.24)*.5,2.71,tile,.88,s<0)
      }
      b.quad([x,-2.23,d+.141],[x+.26,-1.86,d+.141],[x,-1.52,d+.141],[x-.26,-1.86,d+.141],
        {kind:'glass',color:Math.abs(j)%2?0xff7a54:0xffdf78,glow:1.14})
      panel(b,x,-3.27,d+.17,.071,2.74,brass)
      for(const u of [-1,1]) {
        panel(b,x+u*.63,-3.26,d+.18,.071,2.74,ink)
        b.beam([x+u*.88,-1.84,d+.23],[x,-.54,d+.23],.077,.068,brass,[0,0,1])
        b.beam([x+u*.88,-1.84,d+.23],[x,-3.27,d+.23],.077,.068,iron,[0,0,1])
      }
    }
    for(let j=0;j<=7;j++) {
      const x=bay*(j-3.5)
      fin(b,x,-3.78,d+.28,.23,3.58,.36,verdigris)
      panel(b,x,-3.55,d+.33,.09,3.04,brass)
    }
    for(const s of [-1,1]) {
      const x=s*(span*.5-.31)
      fin(b,x,-4.23,d+.32,.52,4.89,.71,brass)
      panel(b,x,.21,d+.37,.32,.33,lamp)
      b.beam([x,-6.25,d-.36],[x-s*3.23,-3.93,d-.36],.35,.36,verdigris)
      b.beam([x,-5.12,d-.36],[x-s*1.57,-3.92,d-.36],.15,.17,brass)
    }
    t.matte?.pop()
    b.pop()
  }
  b.pop()
}

// The open frame of the old outside lift, beside the print loft.
export function hoist(t,x,y,z) {
  const {b,ctx}=t
  ctx.solid(x,y+3.07,z,3.96,6.14,4.25)
  b.push(x,y,z)
  b.box(0,3.07,0,3.96,6.14,4.25,{kind:'brick',color:0x42656b})
  for(const s of [-1,1]) {
    b.box(0,5.87,s*2.21,4.38,.28,.37,brass)
    for(const q of [-1,1]) b.box(q*1.85,3.24,s*2.12,.26,6.49,.27,ink)
  }
  for(let j=0;j<4;j++) {
    b.push(0,0,0,j*Math.PI*.5)
    const d=j%2?1.98:2.125
    panel(b,0,1.13,d+.06,2.8,3.84,ink)
    for(let k=-1;k<=1;k++) {
      panel(b,k*.89,1.33,d+.1,.78,3.51,verdigris)
      for(let i=0;i<11;i++) panel(b,k*.89,1.45+.3*i,d+.14,.8,.09,iron)
    }
    b.pop()
  }
  b.box(0,6.19,0,4.57,.24,4.71,verdigris)
  for(const s of [-1,1]) {
    b.beam([-2,6.31,s*1.69],[-.44,10.27,s*.62],.19,.19,iron)
    b.beam([2,6.31,s*1.69],[.44,10.27,s*.62],.19,.19,iron)
    b.beam([s*2,6.31,1.69],[-s*.44,10.27,.62],.107,.107,brass)
    b.beam([s*2,6.31,-1.69],[-s*.44,10.27,-.62],.107,.107,brass)
  }
  b.box(0,10.31,0,1.49,.21,1.66,iron)
  b.rod([0,10.4,0],[0,13.28,0],.07,iron,6,.034)
  b.box(0,13.26,0,.21,.32,.21,{kind:'light',color:0xfb4850,glow:1.69})
  b.pop()
}
