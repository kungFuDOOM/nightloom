import { strip, tube, lamp, brass, dusk, honey, pearl, pink, teal } from './signs.js'

const amber=lamp(0xff6624,1.52),violet=lamp(0x7963eb,1.21)

// South of the crossing the signs give way to the Meridian's metalwork.
// Its original sunrise inlay is repeated as a thin fan over the canopy.
function meridian(front) {
  const f=front(121.21,220,Math.PI/2)
  f.draw(230,b=>{
    strip(b,0,-14.034,51.94,.103,.514,amber)
    strip(b,0,-13.711,51.84,.054,.616,honey)
    strip(b,0,-15.62,6.32,.094,2.027,amber)
    for(const side of [-1,1]){
      const post=(52.42-1.25)/13
      strip(b,side*post*1.5,-12.72,.111,40.36,.587,amber)
      strip(b,side*post*6.5,-12.7,.124,40.29,.591,honey)
      for(let j=1;j<=5;j++){
        const a=j*.238,spoke=k=>[Math.sin(a)*side*k,-13.411+Math.cos(a)*k]
        tube(b,...spoke(1.02),...spoke(3.75),.079,.296,j%2?amber:pearl)
      }
    }
    const pitch=(52.42-1.2)/14
    for(let j=1;j<=6;j++){
      const x=(j*2-7)*pitch
      strip(b,x,-17.93,.073,3.58,.449,honey)
      strip(b,x-.093,-15.26,.048,.912,.459,pearl)
    }
  })
  front(116.8,222.12,Math.PI/2).draw(356,b=>{
    strip(b,0,31.3,38.57,.162,.373,amber)
    for(const side of [-1,1]){
      strip(b,side*19.045,30.78,.17,50.41,.592,amber)
      strip(b,side*5.194,30.78,.108,50.41,.592,honey)
    }
  })
}

function docks(front) {
  const left=front(148,201.82237,-Math.PI/2)
  left.draw(342,b=>{
    const bay=17.64474/6
    strip(b,0,61.19,17.92,.176,.438,dusk)
    strip(b,0,61.442,17.91,.054,.498,teal)
    strip(b,0,-14.792,17.86,.134,.339,pink)
    for(let j=-3;j<=3;j++) {
      const end=Math.abs(j)===3, x=bay*j-(end?Math.sign(j)*.24:0)
      strip(b,x,-14.3,end?.148:.08,end?74.67:21.13,.278,j%2?violet:dusk)
      strip(b,x,-14.28,.048,12.07,.29,j%2?pink:teal)
    }
    for(let j=0;j<6;j++){
      const x=bay*(j-2.5)
      for(let k=0;k<4;k++){
        const a=k*Math.PI/4,c=(k+1)*Math.PI/4
        tube(b,x+1.32*Math.cos(a),56.97+1.035*Math.sin(a),
          x+1.32*Math.cos(c),56.97+1.035*Math.sin(c),.113,.391,j%2?violet:pink)
      }
    }
  })
  const right=front(148,234.79832,-Math.PI/2)
  right.draw(205,b=>{
    for(const s of [-1,1]){
      strip(b,s*11.96,-14.25,.119,49.01,.279,teal)
      for(let j=0;j<3;j++){
        const x=s*(2.36+.323*j)
        strip(b,x,-14.47,.127,4.91-.72*j,.162,j%2?dusk:teal)
        tube(b,x,-9.56-j*.72,0,-7.91-j*.72,.092,.16,brass)
      }
    }
    strip(b,0,-14.776,24.29,.107,.325,teal)
    strip(b,0,-14.55,24.27,.065,.327,dusk)
  })
}

export function arcade(front,ctx){
  meridian(front)
  docks(front)
  for(const [x,y,z,r,c,p] of [
    [122,-12,219,19,0xff7632,1.02],[122,-13,198,15,0xf63632,.74],
    [121,28,200,22,0xff6a25,.53],[120,45,207,23,0xf43a28,.47],
    [148,-11,236,17,0x15dfff,.8],[148,-11,202,18,0xd018bc,.89],
    [147,6,194,16,0xd31fce,.77],[149,35,197,21,0x8132ce,.75],
    [148,59,201,24,0x8843f2,.82]
  ])ctx.glow?.(x,y,z,r,c,p)
  ctx.light?.(124,-14.8,220,10,0xff803a,.78)
}
