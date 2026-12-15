import { CanvasTexture,FrontSide } from 'three'
import { Batch,rng } from './batch.js'

const roofsPlan=[
  [-16,2,16,25,0],
  [-16,-29,16,-9,0],
  [22,-29,40,25,-2.55]
]

// Tuck the sides of the stair flights into the hipped copings. Keep the
// platforms and handrails separate so the player can land on either.
export function roofBounds(ctx) {
  const wall={tag:'parapet',grip:false},rail={tag:'rail',grip:false}
  function parapet(x,z,X,Z,y) {
    ctx.solid((x+X)/2,y+.18,(z+Z)/2,X-x||.34,.36,Z-z||.34,wall)
  }
  for(const [x,z,X,Z,y] of roofsPlan){
    for(const v of [z,Z]){
      const t=v+(v===z?.17:-.17)
      if(x<0&&(v===-9||v===2)){
        parapet(x,t,-3.3,t,y)
        parapet(.3,t,X,t,y)
      } else parapet(x,t,X,t,y)
    }
    for(const u of [x,X]){
      const t=u+(u===x?.17:-.17)
      let from=z
      if(u===16||u===22){
        for(const a of [-18,12])if(a>z&&a<Z){
          parapet(t,from,t,a-1.5,y)
          from=a+1.5
        }
      }
      parapet(t,from,t,Z,y)
    }
  }
  ctx.solid(-1.5,-.24,-3.5,3.6,.48,11,{tag:'crossing'})
  for(const x of [-3.19,.19])ctx.solid(x,.515,-3.5,.13,1.03,11,rail)
  for(const z of [12,-18]){
    ctx.solid(19,-1.375,z,6,2.75,3,{tag:'stairs',grip:false})
    for(const side of [-1,1]){
      // Short steps closely approximate the rake of the rail, while keeping
      // the open path under the landing clear of an invisible hanging wall.
      for(let i=0;i<17;i++){
        const x=i===0?16.375:i===16?21.625:16.6+.3*i
        const h=(i-.5)*-.17
        ctx.solid(x,Math.min(0,Math.max(-2.55,h))+.46,z+side*1.41,i%16===0?.75:.3,1.16,.115,rail)
      }
    }
  }
  ctx.solid(12,-19.7,552.5,1920,1,1375,{tag:'ground',grip:false})
}

// Local height field of yesterday's rain, packed together with the wrinkles
// of the felt and a few bits of spray paint. The map covers all three roofs,
// not a repeating tile. Drawn in plan, with z pointing down the page.
function weather(low){
  const n=low?768:1536,r=rng(154)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=n
  const g=canvas.getContext('2d',{willReadFrequently:true}),m=n/60
  g.setTransform(m,0,0,m,18*m,31*m)
  g.fillStyle='#000';g.fillRect(-18,-31,60,60)

  // Patches wick along splices. Several small lobes around a larger basin,
  // sparse on the studio apron to leave the main action readable.
  const pools=[
    [-5.45,11.68,2.3,.86],[-4.1,12.04,1.64,.49],[-5.3,12.44,1.55,.68],
    [.5,8.9,1.59,.63],[1.59,9.45,1.03,.43],[1.3,10.34,.72,.38],
    [-4.85,5.34,1.52,.83],[2.75,2.95,1.23,.43],[-10.14,9.6,2.57,.97],
    [10.4,15.46,2.11,1.24],[9.03,17.1,1.,1.43],[-3.48,20.17,1.36,1.2],
    [2.27,-15.41,3.17,1.13],[1.23,-16.49,1.6,.75],[-4.51,-21.96,2.9,1.13],
    [-6.03,-22.96,1.01,.87],[5.3,-24.54,1.88,.75],[9.4,-26.41,1.24,.79],
    [30.5,-14.87,1.74,1.15],[28.15,-16.17,1.63,.57],[24,14.94,1.7,1.06],
    [31.95,10.78,3.19,1.61],[35.84,9.97,2.26,.47],[35.5,-26.06,2.63,.94]
  ]
  for(const [x,z,w,d] of pools){
    for(let i=0;i<22;i++){
      g.save()
      const angle=r()*6.28,h=.43+r()*.73
      g.translate(x+Math.cos(angle)*w*h,z+Math.sin(angle)*d*h)
      g.rotate((r()-.5)*.7)
      g.scale(w*(.09+.59*r()),d*(.11+.73*r()))
      const tint=g.createRadialGradient(0,0,0,0,0,1)
      tint.addColorStop(0,'#ff0000');tint.addColorStop(.24,'#ed0000')
      tint.addColorStop(1,'rgba(166,0,0,0)')
      g.fillStyle=tint
      g.fillRect(-1,-1,2,2)
      g.restore()
    }
    g.save()
    g.translate(x,z);g.scale(w,d)
    const a=g.createRadialGradient(0,0,.1,0,0,1.17)
    a.addColorStop(0,'#ff0000');a.addColorStop(.64,'#ed0000');a.addColorStop(1,'rgba(232,0,0,0)')
    g.fillStyle=a;g.fillRect(-2,-2,4,4);g.restore()
  }
  g.globalCompositeOperation='lighter'
  for(const [x,z,X,Z] of roofsPlan){
    for(let i=0;i<140;i++){
      const a=x+.58+r()*(X-x-1.16),b=z+.58+r()*(Z-z-1.16)
      g.save();g.translate(a,b)
      g.rotate((r()-.5)*.23+(i%5===0?1.57:0));g.scale(.35+r()*.89,.38+r()*.78)
      const len=.3+r()**2*4,wide=.015+r()**3*.24
      for(let j=0;j<11;j++){
        g.fillStyle='rgba(0,94,0,'+(.18+r()*.43)+')'
        g.fillRect(wide*(r()-.5),r()*.5*len,.014+r()*wide*.53,r()*.63*len)
      }
      g.restore()
    }
    // Melt marks at the scuppers and old dark patches over repaired leaks.
    for(let i=0;i<12;i++){
      const a=x+1+r()*(X-x-2),b=z+1+r()*(Z-z-2)
      g.fillStyle='#00b000';g.fillRect(a,b,r()*.78+.25,r()*.94+.26)
    }
  }
  for(const [x,z,w] of [[4.66,8.38,1.2],[11.1,7.94,.83],[3.72,-27.92,.56],[-6.32,3.16,.38]]){
    g.save();g.translate(x,z);g.rotate(-1.25+r())
    for(let i=0;i<100;i++){
      g.fillStyle='rgb(0,0,'+(58+Math.round(148*r()))+')'
      g.beginPath()
      g.ellipse((r()-.5)*w,(r()-.5)*w,.009+r()**5*.048,.012+r()**6*.102,r()*.3,0,Math.PI*2)
      g.fill()
    }
    g.restore()
  }
  const map=new CanvasTexture(canvas)
  map.flipY=false
  map.anisotropy=low?2:6
  return map
}

function seams(b,r,x,z,X,Z,y){
  const dark={color:0x292438,kind:'tar',ao:.69}
  const pitch={color:0x2e2a3b,kind:'tar',ao:.82}
  const cord={color:0x53444e,kind:'iron',ao:.84}
  const count=Math.round((X-x)/1.15),roll=(X-x)/count
  for(let i=0; i<count; i++){
    const a=x+i*roll, c=x+(i+1)*roll, v=r()*.045-.026
    const warm=r()-.5
    const felt={kind:'tar',color:[.191+v+warm*.026,.183+v,.222+v-warm*.03]}
    for(let from=z;from<Z;){
      let end=Math.min(Z,from+(from===z?.71+r()*9.4:8.9+r()*2.8))
      if(end>Z-.43)end=Z
      const shade=.93+r()*.167
      const style={kind:'tar',color:felt.color.map(o=>o*shade)}
      const e=from===z?0:.042,d=from===z?0:.019
      b.quad([a,y-.008,end],[c-.055,y-.008,end],[c-.055,y-.008,from+e],[a,y-.008,from+e],style)
      // Rolled edges are part of the surface mesh, not z-fighting strips.
      b.quad([c-.055,y-.008,end],[c-.023,y+.001,end],[c-.023,y+.001,from],[c-.055,y-.008,from],pitch)
      b.quad([c-.023,y+.001,end],[c,y-.008,end],[c,y-.008,from],[c-.023,y+.001,from],dark)
      if(e>0){
        b.quad([a,y-.008,from+d],[c-.055,y-.008,from+d],[c-.055,y-.008,from],[a,y-.008,from],dark)
        b.quad([a,y-.008,from+e],[c-.055,y-.008,from+e],[c-.055,y-.008,from+d],[a,y-.008,from+d],pitch)
      }
      from=end
    }
    if(i===count-1)continue
    for(let j=0;j<3;j++){
      const start=z+.54+r()*(Z-z-2.85)
      const end=start+.09+r()**2*2.04
      b.tri([c-.047,y-.001,start],[c-.023,y+.004,start+.077],[c-.03,y+.003,end],r()<.57?cord:dark)
    }
  }
}

function drains(b,ctx,x,z,y){
  const oxide={color:0x8b4b38,kind:'iron'},black={color:0x181723,kind:'iron',ao:.54}
  const shell={color:0x645566,kind:'zinc',ao:.78}
  b.rod([x,y-.014,z],[x,y+.002,z],.282,oxide,14,.267)
  b.rod([x,y+.002,z],[x,y+.01,z],.24,shell,20,.215)
  b.rod([x,y+.01,z],[x,y+.014,z],.186,black,18)
  for(let i=-4;i<=4;i++){
    const l=Math.sqrt(.034-i*i*.00153)*2+.016
    b.box(x+i*.039,y+.019,z,.013,.02,l,shell)
  }
  for(let i=0;i<6;i++){
    const a=x+.236*Math.cos(i*1.047),c=z+.236*Math.sin(i*1.047)
    b.rod([a,y+.006,c],[a,y+.015,c],.015,black,6)
  }
  ctx.contact(x,y+.004,z,.58,.57,.53)
}

export function roofs(ctx){
  roofBounds(ctx)
  const b=new Batch(),metal=new Batch(),r=rng(3709)
  for(const [x,z,X,Z,y] of roofsPlan){
    seams(b,r,x,z,X,Z,y)
    for(const a of [x+.84,X-.84]){
      drains(metal,ctx,a,z+.96,y)
      drains(metal,ctx,a,Z-.96,y)
    }
  }
  const rain=ctx.rain??{}
  rain.value=weather(ctx.low)
  const mat=ctx.material({side:FrontSide,uniforms:{feltWeather:rain}})
  mat.defines.MEMBRANE=1
  b.build(ctx,{name:'Rolled felt',material:mat,shadow:false})
  metal.build(ctx,{name:'Rainwater leaders',shadow:false})
}
