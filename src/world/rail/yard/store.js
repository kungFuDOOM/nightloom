import { iron, brick, stone, light, paper, steel, ink, rust, teal, copper, warm, north, east, both, panel, top, railing } from './surfaces.js'

const limestone=stone(0xbf9072), shadow=brick(0x683a42)
const brickwork=brick(0x9e5143), trim=iron(0x967661)
const hot={kind:'glass',color:0xffead0,glow:-1.22}, cool={kind:'glass',color:0xd2c1c5,glow:-.56}

function sash({trim:b,paint:p,atlas},x,y,z,w,h,j,yaw) {
  const lit=j%13===5 || j%11===0, variant=lit?1:j%2?2:0
  p.push(x,y,z,yaw)
  panel(p,0,0,.045,w,h,lit?hot:cool,atlas.windows[variant])
  p.pop()
  b.push(x,y,z,yaw)
  for(const k of both)panel(b,k*w*.5,0,.094,.088,h,shadow)
  panel(b,0,h*.5,.092,w+.17,.152,shadow)
  b.box(0,-h*.5,.074,w+.22,.127,.229,limestone)
  panel(b,0,0,.112,w,.064,teal)
  b.pop()
}

// Brick shaft of the dispatch building. Denser masonry piers frame the
// upper clock storey, then give way to a cantilevered glass lookout.
export function dispatch(s) {
  const {base:b,trim:d,paint:p,atlas:a,solid,edge}=s
  const x=-19.84,z=-16.47,w=13.24
  for(const g of [b,d,p]) g.push(x,0,z)
  b.box(0,18.23,0,w,36.46,w,brickwork)
  solid(x,18.23,z,w,36.46,w)
  b.box(0,1.75,0,w+.26,3.5,w+.26,shadow)
  b.box(0,.39,0,w+.35,.78,w+.35,stone(0x68606a))
  for(const [h,r,c] of [[3.68,.41,limestone],[14.83,.25,shadow],[23.62,.33,limestone],[34.41,.36,shadow],[36.15,.55,teal]]) {
    b.box(0,h,0,w+r,.33,w+r,c)
    d.box(0,h-.23,0,w+r-.05,.12,w+r-.05,ink)
    d.box(0,h+.227,0,w+r+.04,.108,w+r+.04,trim)
  }
  for(const i of both)for(const j of both) {
    b.box(i*6.21,18.98,j*6.21,1.41,30.65,1.41,brick(0xa15743))
    for(let r=0;r<11;r++)d.box(i*6.24,4.2+r*2.935,j*6.24,1.47,.246,1.47,copper)
  }
  for(let side=0;side<4;side++) {
    const yaw=side*east
    for(const g of [b,d,p])g.push(0,0,0,yaw)
    for(const k of [-1,0,1]) {
      const u=k*3.52
      if(side===1&&k===0) {
        panel(p,u,1.81,6.785,2.24,3.13,paper,a.shutter)
        d.box(u,3.44,7.18,3.15,.15,1.4,teal)
        d.box(u,3.21,7.57,.88,.073,.08,warm)
        panel(p,1.93,1.55,6.787,.6,.89,paper,a.notice)
      } else {
        sash(s,u,2.11,6.758,1.69,1.85,k+side+1,0)
        for(let i=-2;i<=2;i++)d.box(u+i*.33,2.11,6.9,.045,1.91,.044,ink)
      }
      for(let level=0;level<5;level++) {
        const y=5.96+level*3.91
        if(side===3&&level===2) continue
        sash(s,u,y,6.631,2.04,2.73,level*4+k+side+1,0)
        if(level<4)panel(d,u,y+1.765,6.66,2.1,.26,shadow)
      }
    }
    if(side===3)panel(p,0,13.732,6.699,10.43,3.65,paper,a.ghost)
    for(const k of both) {
      const u=k*1.768
      panel(d,u,13.683,6.647,.226,18.93,shadow)
      panel(d,u-.068,13.683,6.668,.055,18.93,copper)
      for(const y of [8.38,12.06,16.24,20.18])panel(d,u,y,6.672,.35,.498,trim)
    }
    for(const k of both) {
      b.box(k*5.23,29.33,6.766,.696,10.64,.618,shadow)
      b.box(k*5.23,33.92,6.765,1.07,.44,.74,limestone)
      b.box(k*4.23,29.13,6.695,.362,9.42,.296,copper)
      d.box(k*3.88,29.263,6.771,.076,9.55,.063,limestone)
      for(let i=0;i<4;i++)d.box(k*4.63,25.98+i*1.88,6.815,.51,.55,.42,limestone)
    }
    if(side%2===0) {
      b.rod([0,29.12,6.51],[0,29.12,6.96],3.61,teal,24)
      d.rod([0,29.12,6.91],[0,29.12,7.08],3.38,copper,28,3.24,false)
      panel(p,0,29.12,7.104,6.51,6.51,light(0xffdfbd,-1.27),a.dial)
      panel(p,0,24.77,6.663,5.3,.91,paper,a.sign)
    } else {
      for(let j=-1;j<2;j++)sash(s,j*2.06,29.4,6.683,1.74,5.61,j+side+3,0)
      b.box(0,26.28,6.742,6.68,.39,.32,limestone)
    }
    for(let i=-6;i<=6;i++) {
      const u=i*.924
      panel(d,u,35.65,6.962,.474,.56,teal)
      top(d,u,35.37,6.74,.474,.435,steel)
    }
    panel(p,0,38.27,6.164,11.67,2.65,light(0xffba82,-1.29),a.glass)
    for(let i=-3;i<=3;i++)d.box(i*1.915,38.31,6.203,.109,2.69,.15,teal)
    b.pop();d.pop();p.pop()
  }
  b.box(0,38.16,0,12.23,3.45,12.23,teal)
  solid(x,38.16,z,12.23,3.45,12.23)
  b.box(0,40.06,0,14.01,.48,14.01,iron(0x567568))
  solid(x,40.06,z,14.01,.48,14.01)
  b.box(0,39.69,0,13.65,.26,13.65,ink)
  d.box(0,40.29,0,14.095,.08,14.095,iron(0xb2a176))
  top(b,0,40.323,0,13.69,13.69,{kind:'tar',color:0x696170})
  b.box(-3,41.61,2.37,4.23,2.59,3.57,shadow)
  solid(x-3,41.61,z+2.37,4.23,2.59,3.57)
  b.box(-3,42.95,2.37,4.54,.15,3.81,teal)
  panel(p,-3,41.52,.541,1.28,2.25,paper,a.shutter,north)
  d.box(-3,42.69,.367,.742,.058,.06,warm)
  d.box(2.75,40.74,-3.5,2.31,.875,2,steel)
  panel(p,2.75,40.76,-4.53,2.12,.65,paper,a.mesh,north)
  edge(x+2.75,40.74,z-3.5,2.31,.875,2)
  b.rod([-3,43,2.34],[-3,48.46,2.34],.136,steel,7,.074)
  b.rod([-3,48.46,2.34],[-3,48.74,2.34],.105,light(0xff4a37,1.63),7)
  edge(x-3,45.74,z+2.34,.21,5.48,.21)
  for(const sign of both){
    d.rod([-3,46.73,2.34],[-3+sign*1.94,43.06,2.34+sign],.021,ink,5)
    d.box(-2.994,47.57,2.34,.041,.056,3.146,copper)
  }
  for(const g of [b,d,p])g.pop()
}

// Neon is a pair of glass tubes carried on a painted metal channel.
// The letters face the railway and are legible in reverse from the roof.
function ice(s) {
  const {base:b,trim:d,edge}=s
  const icy=light(0x7de6db,-1.48)
  const strokes=[
    [[-5.6,4],[-3.28,4]], [[-4.44,4],[-4.44,0]], [[-5.6,0],[-3.28,0]],
    [[.57,3.42],[.06,4],[-1.39,4],[-2.07,3.29],[-2.07,.71],[-1.36,0],[.06,0],[.57,.58]],
    [[4.92,4],[2.09,4],[2.09,0],[4.92,0]], [[2.09,2.07],[4.34,2.07]]
  ]
  b.push(12.6,16.77,11.09,north)
  d.push(12.6,16.77,11.09,north)
  for(const stroke of strokes)for(let i=1;i<stroke.length;i++) {
    const [x,y]=stroke[i-1], [u,v]=stroke[i]
    b.beam([x,y,0],[u,v,0],.44,.418,rust)
    d.beam([x,y,.229],[u,v,.229],.306,.292,teal)
    d.beam([x,y,.403],[u,v,.403],.103,.122,icy)
    const n=x!==u&&y!==v ? 2 : 1
    for(let j=0;j<n;j++) {
      const t=(j+.5)/n
      edge(12.6-x-(u-x)*t,16.77+y+(v-y)*t,10.988,Math.abs(u-x)/n+.36,Math.abs(v-y)/n+.36,.594)
    }
  }
  for(const y of [0,2,4])b.box(0,y,-.29,12.24,.094,.116,ink)
  for(let i=-2;i<=2;i++) {
    const x=i*2.811
    b.box(x,-.07,-.39,.131,9.174,.103,ink)
    d.beam([x,3.62,-.39],[x,-4.52,-3.307],.103,.099,ink)
    if(i<2)d.beam([x,-4.52,-.39],[x+2.811,0,-.39],.092,.06,teal)
    edge(12.6-x,16.7,11.48,.13,9.174,.101)
  }
  for(const y of [0,2,4])edge(12.6,16.77+y,11.38,12.24,.094,.116)
  b.pop();d.pop()
}

export function coldStore(s) {
  const {base:b,trim:d,paint:p,atlas:a,solid,edge}=s
  b.box(0,6.11,17.5,52,12.22,17,brick(0x975147))
  solid(0,6.11,17.5,52,12.22,17)
  b.box(0,11.94,17.5,52.55,.63,17.52,shadow)
  b.box(0,12.24,17.5,52.69,.147,17.62,limestone)
  solid(0,12.03,17.5,52.69,.57,17.62)
  top(b,0,12.329,17.5,51.88,16.94,{kind:'tar',color:0x635b6a})
  b.box(0,.518,7.86,50,1.035,2.31,stone(0x81727a))
  solid(0,.518,7.86,50,1.035,2.31)
  d.box(0,.938,6.676,50.07,.18,.14,iron(0xb19563))
  for(let j=0;j<6;j++) {
    const h=.17*(j+1), x=-23.59,z=4.652+j*.372
    d.box(x,h*.5,z,2.79,h,.384,stone(0x987968))
    edge(x,h*.5,z,2.79,h,.384)
  }
  b.box(0,6.42,7.17,51.6,.25,4.08,teal)
  solid(0,6.42,7.17,51.6,.25,4.08)
  d.box(0,6.316,5.146,51.7,.22,.099,copper)
  for(const x of [-25,-15,-5,5,14,25]) {
    b.box(x,5.86,8.9,.783,11.72,.57,shadow)
    d.box(x,5.772,8.56,.189,1.136,.128,teal)
    d.beam([x,4.63,8.716],[x,6.28,5.64],.157,.167,steel)
    d.box(x,6.32,7.16,.152,.154,4.03,steel)
    d.rod([x,6.53,5.295],[x,9.286,8.742],.038,ink,5)
    for(const h of [1.24,3.53,8.33,10.98])d.box(x,h,8.603,.846,.21,.68,brickwork)
  }
  for(const [j,x] of [-19,-10,0,9.4,18].entries()) {
    const door=j===2?5.85:4.74
    b.box(x,3.243,8.914,door+.54,4.401,.317,ink)
    panel(p,x,3.248,8.735,door,4.088,paper,a.shutter,north)
    for(const k of both) {
      d.box(x+k*(door/2+.242),3.24,8.712,.196,4.401,.282,iron(0x995348))
      d.box(x+k*(door/2+.242),1.541,6.954,.19,.88,.19,iron(0xd69954))
    }
    d.box(x,3.319,8.675,1.47,.063,.09,steel)
    d.box(x,5.8,8.828,2.178,.802,.208,teal)
    panel(p,x,5.8,8.703,2.118,.727,paper,a.numbers[j],north)
    d.box(x,6.21,6.351,2.137,.11,.209,ink)
    d.box(x,6.148,6.354,1.919,.055,.137,warm)
    panel(p,x,9.06,8.963,7.88,3.285,j%3===1?hot:cool,a.glass,north)
    d.box(x,7.373,8.94,7.972,.236,.408,limestone)
    for(let i=-1;i<=1;i++)d.box(x+i*1.997,9.06,8.905,.126,3.39,.162,teal)
    d.box(x,10.894,8.905,8.086,.226,.242,shadow)
  }
  for(const k of both) {
    for(const z of [10,18.38,25.22])b.box(k*26.12,5.85,z,.501,11.69,.728,shadow)
    for(const z of [14.28,21.85]) {
      panel(p,k*26.055,8.44,z,5.827,3.909,cool,a.glass,east*k)
      panel(p,k*26.055,3.2,z,5.827,3.909,paper,a.mesh,east*k)
      d.box(k*26.22,6.324,z,.43,.203,6.26,limestone)
    }
    for(const y of [1.251,5.88,11.21])d.box(k*26.217,y,17.5,.392,.227,17.403,copper)
  }
  for(const x of [-25,-16.74,-8.42,0,8.42,16.74,25])b.box(x,5.839,26.07,.794,11.678,.533,shadow)
  panel(p,0,6.384,26.349,31.91,8.6,paper,a.mural)
  for(const sign of both) {
    for(const y of [3.05,8.33])panel(p,sign*20.951,y,26.086,6.21,3.95,paper,a.glass)
    d.box(sign*20.95,5.732,26.114,7.48,.205,.457,copper)
    d.box(sign*17.88,5.84,26.269,.147,11.74,.138,steel)
  }
  b.box(0,14.016,17.26,40.3,3.434,6.53,teal)
  solid(0,14.016,17.26,40.3,3.434,6.53)
  b.box(0,15.757,17.26,40.863,.197,6.99,iron(0x706776))
  solid(0,15.757,17.26,40.863,.197,6.99)
  for(const k of both) {
    for(let i=-2;i<=2;i++) {
      panel(p,i*7.917,14.143,17.26+k*3.282,7.64,2.721,cool,a.glass,k<0?north:0)
      for(const a of both)d.box(i*7.917+a*3.916,14.13,17.26+k*3.325,.166,3.03,.125,steel)
    }
    panel(p,k*20.19,14.123,17.25,5.711,2.712,paper,a.mesh,k*east)
  }
  for(let x=-19;x<20;x+=1.46)top(d,x,15.883,17.26,.077,6.847,steel)
  for(let j=-11;j<=11;j++) {
    const x=j*2.136
    top(d,x,12.355,22.961,.048,4.31,ink)
    top(d,x,12.355,11.627,.048,4.31,ink)
    if(j%3===0)top(d,x+.236,12.349,11.756,.395,2.167,iron(0x635365))
  }
  for(const z of [10.517,22.47]) {
    for(const x of [-21.498,-17.369]) {
      d.box(x,12.88,z,2.878,1.053,1.75,iron(0x7b757d))
      edge(x,12.88,z,2.878,1.053,1.75)
      panel(p,x,12.898,z-.915,2.572,.791,paper,a.mesh,north)
      d.rod([x,13.388,z],[x,13.514,z],.674,ink,12)
      for(const k of both)d.box(x+k*.188,13.529,z,.047,.023,1.228,steel)
    }
  }
  railing(s,-15.51,12.31,9.11,19.513)
  ice(s)
}
