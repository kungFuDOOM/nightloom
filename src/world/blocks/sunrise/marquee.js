import { ink, lamp, gold, brass, verdigris, ember, panel, fin, rays } from './stone.js'

const tube={kind:'light',color:0xff8278,glow:1.54}
const lettering=[
  [[-.67,1],[-.67,-1],[.67,-1]],
  [[-.75,1],[0,.04],[.75,1],null,[0,.04],[0,-1]],
  [[-.63,-1],[-.63,1],[.34,1],[.68,.68],[.68,.32],[.34,.04],[-.63,.04],null,[.03,.04],[.76,-1]],
  [[-.81,-1],[0,1.03],[.81,-1],null,[-.5,-.28],[.5,-.28]]
]

// The stepped glass letters and fluting are picked up by the upper pipes
// of the broadcast tower on the other side of the service alley.
export function marquee(t) {
  const {b,detail:q,ctx}=t
  b.push(-2.91,0,119.65,Math.PI)
  q.push(-2.91,0,119.65,Math.PI)
  ctx.solid(-2.91,-5.65,118.98,4.46,14.87,1.3)
  fin(b,0,-13.14,.78,4.77,13.74,.81,verdigris)
  fin(b,0,-13.16,1.15,3.19,14.62,1.21,ink)
  fin(b,0,-13.27,1.23,2.63,14.39,.16,ember)
  panel(b,0,-13.12,1.28,2.42,14.09,0x5b203d)
  for(const s of [-1,1]) {
    for(let j=0;j<4;j++) {
      const x=s*(1.47+j*.245), y=-13.19+.39*j
      fin(b,x,y,1.24-j*.097,.15,14.6-.85*j,.48,gold)
      if(j!==2) panel(q,x,y+.14,1.291-j*.097,.062,14.36-.85*j,lamp)
    }
    for(let i=0;i<23;i++) q.box(s*1.11,-12.45+i*.56,1.324,.073,.073,.07,i===15 ? brass : lamp)
  }
  for(let i=0;i<4;i++) {
    const glyph=lettering[i], y=-2.25-i*2.86
    for(let j=1;j<glyph.length;j++) {
      const a=glyph[j-1], c=glyph[j]
      if(!a||!c) continue
      b.beam([a[0],a[1]+y,1.37],[c[0],c[1]+y,1.37],.29,.17,brass,[0,0,1])
      b.beam([a[0],a[1]+y,1.49],[c[0],c[1]+y,1.49],.146,.1,tube,[0,0,1])
    }
  }
  rays(b,0,-.67,1.33,2.02,1.41)
  b.box(0,-15.29,1.87,7.1,.47,.36,ink)
  for(const s of [-1,1]) {
    b.box(0,-15.29+s*.19,2.064,7.19,.065,.12,brass)
    b.box(s*3.42,-15.47,1.35,.21,.58,1.47,ember)
  }
  for(let j=-15;j<=15;j++) q.box(.215*j,-15.29,2.094,.098,.093,.082,j===11 ? brass : lamp)
  b.pop()
  q.pop()
}

// Three fluted piers frame each run of original theatre windows. Above
// them a raised copper parapet screens the skylights from the street.
export function playhouse(t,{hall,attic}) {
  const {b,ctx}=t
  b.push(-2.91,0,119.65,Math.PI)
  for(const s of [-1,1]) {
    for(const x of [s*2.91,s*8.94,s*11.91]) {
      fin(b,x,-13.51,.36,.63,hall+13.32,.47,ember)
      panel(b,x,-13.47,.43,.17,hall+10.93,brass)
      fin(b,x,hall-2.14,.68,1.03,1.69,.78,verdigris)
      fin(b,x,hall-.68,.74,1.21,.24,.84,gold)
      for(const j of [-1,0,1]) panel(b,x+j*.26,hall-1.93,.75,.114,1.15-.29*Math.abs(j),brass)
    }
    for(let i=0;i<3;i++) {
      const x=s*(3.74+i*.47)
      fin(b,x,-13.37,.81-i*.13,.37,18.61-i*1.72,.96,verdigris)
      panel(b,x,-12.74,.87-i*.13,.144,17.57-i*1.72,gold)
      fin(b,x,3.94-i*1.72,.97-i*.13,.41,.82,.44,brass)
    }
  }
  for(const k of [hall-1.42,hall-1.11,hall-.59]) fin(b,0,k,.84,25.52,.17,.89,brass)
  b.pop()
  b.push(-3.51,attic,123.73,Math.PI)
  for(let i=-7;i<=7;i++) {
    const x=i*1.02,h=4.32-.51*Math.abs(i)
    b.box(x,h*.5-.39,.22,.97,h,.91,verdigris)
    panel(b,x,-.19,.74,.61,h-.31,ink)
    panel(b,x,.13,.8,.254,h-.65,brass)
    b.box(x,h-.28,.22,1.05,.21,1.06,gold)
  }
  ctx.solid(-3.51,attic+.68,123.6,12.11,1.51,.93)
  ctx.solid(-3.51,attic+2.07,123.6,5.78,2.21,.93)
  b.pop()
}
