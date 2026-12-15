import { name } from './playbills.js'

const verdigris={color:0x488985,kind:'zinc'}, bronze={color:0xae6c53,kind:'iron'}
const gild={color:0xf6bf79,kind:'zinc'}, gunmetal={color:0x514657,kind:'iron'}
const shadow={color:0x332a46,kind:'iron',ao:.6}, cove={color:0xffba69,kind:'glass',glow:-1.34}
const aqua={color:0x87eee6,kind:'glass',glow:-1.21}, coral={color:0xff6642,glow:1.35}
const sides=[-1,1]

// On the roof, the same cross-section controls the sheet metal, the
// flashing, and the ground beneath the player's feet, one chord at a time.
// Local +X climbs the pitch. Bury the low end inside the floor below.
function foldedRoof(p,m,outline,depth,metal,light) {
  m.roof=false
  const z=depth*.5, c=Math.cos(m.yaw), s=Math.sin(m.yaw)
  for(let i=1;i<outline.length;i++) {
    const [a,l]=outline[i-1], [x,h]=outline[i]
    const width=x-a, d=(x+a)*.5, high=Math.max(h,l)
    p.solid(m.x+c*d,m.top+(h+l-high)*.5,m.z-s*d,depth,high,width,
      {slope:(h-l)/width,yaw:m.yaw+Math.PI*.5})
  }
  p.draw(Infinity,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(let i=1;i<outline.length;i++) {
      const [a,l]=outline[i-1], [x,h]=outline[i]
      b.quad([a,0,z],[x,0,z],[x,h,z],[a,l,z],i%2?gunmetal:metal)
      b.quad([x,0,-z],[a,0,-z],[a,l,-z],[x,h,-z],i%2?gunmetal:metal)
      b.quad([a,l,z],[x,h,z],[x,h,-z],[a,l,-z],metal)
    }
    for(const k of sides) {
      const [x,h]=outline[k<0?0:outline.length-1]
      b.quad([x,0,k*z],[x,0,-k*z],[x,h,-k*z],[x,h,k*z],bronze)
    }
    b.pop()
  })
  p.draw(330,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(let i=1;i<outline.length;i++) {
      const [a,l]=outline[i-1], [x,h]=outline[i]
      const count=Math.max(1,Math.ceil((x-a)/1.47))
      for(const k of sides) {
        const v=k*(z+.12)
        b.beam([a,l-.29,v],[x,h-.29,v],.38,.37,gild)
        for(let j=0;j<count;j++) {
          const t=(j+.5)/count, u=a+(x-a)*t, height=l+(h-l)*t
          const w=(x-a)/count*.67
          b.quad([u-w*.5,.48,v],[u+w*.5,.48,v],[u+w*.5,height-1.3,v],[u-w*.5,height-1.3,v],shadow)
          b.quad([u-.112,.79,k*(z+.23)],[u+.112,.79,k*(z+.23)],
            [u+.112,height-1.58,k*(z+.23)],[u-.112,height-1.58,k*(z+.23)],light)
        }
        b.box(x,h*.5,v,.18,h,.19,bronze)
      }
    }
    b.pop()
  })
  p.draw(107,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(let i=1;i<outline.length;i++) {
      const [a,l]=outline[i-1], [x,h]=outline[i]
      const count=Math.ceil(depth/1.48)
      for(let j=0;j<=count;j++) {
        const v=depth*(j/count-.5)
        b.quad([a,l,v+.065],[x,h,v+.065],[x,h+.096,v],[a,l+.096,v],bronze)
        b.quad([a,l+.096,v],[x,h+.096,v],[x,h,v-.065],[a,l,v-.065],bronze)
      }
      for(const k of sides) b.beam([a,l-.67,k*(z+.17)],[x,h-.67,k*(z+.17)],.092,.125,light)
    }
    for(const k of sides) {
      const [x,h]=outline[k<0?0:outline.length-1]
      for(let i=0;i<7;i++) b.box(x+k*.14,h*.54,(i-3)*depth*.112,.281,h*.72,.49,gunmetal)
      for(const v of [.15,.21,.78]) b.box(x+k*.27,h*v,0,.14,.113,depth,gild)
    }
    b.pop()
  })
}

function aerial(p,m,x,base,high) {
  const h=high-base, u=x*Math.cos(m.yaw)+m.x,v=m.z-x*Math.sin(m.yaw)
  p.solid(u,m.top+base+h*.5,v,.38,h,.38,{r:.19})
  p.draw(Infinity,b=>{
    const y=m.top+base
    b.rod([u,y,v],[u,y+h,v],.322,gunmetal,5,.112,false)
    b.box(u,y+h-.14,v,.339,.28,.339,coral)
  })
  p.draw(184,b=>{
    const y=m.top+base
    b.rod([u,y,v],[u,y+.78,v],.52,verdigris,8,.391)
    for(const s of sides) {
      b.box(u,y+h*(.491+s*.147),v,.61,.097,.58,gild,m.yaw)
      b.box(u,y+h*(.491+s*.147)+.087,v,.531,.074,.48,cove,m.yaw)
    }
  })
}

// Signal house at the end of the avenue. The two planes lean away from
// one another. One is a roof; the other folds down into a copper valley.
export function wings(p,m,high) {
  const h=high-m.top
  foldedRoof(p,m,[[-14,h-10],[-10,h-7.1],[-8,h-7],[-1,h-11],[2,h-10.93],[9,h-6],[11,h-6.1],[14,h-8]],14.4,verdigris,cove)
  aerial(p,m,-9,h-7.05,h-2)
  aerial(p,m,10,h-6.05,h)
}

export function sailback(p,m,high) {
  const h=high-m.top
  foldedRoof(p,m,[[-13,4],[-10,5.4],[-4,8.8],[8,h],[10,h-.133],[13,h-2]],21.56,gunmetal,aqua)
}

// Lighted ribs wrap the barrel-vaulted winter ballroom facing the park.
export function vault(p,m,high) {
  const y=high-m.top-5.2
  const curve=[]
  for(let i=-6;i<=6;i++) {
    curve.push([i*2,y-4.65*(i/6)**2])
  }
  foldedRoof(p,m,curve,13.55,verdigris,cove)
  aerial(p,m,0,y,y+5.2)
}

// Lumen's stepped roof plant. A bank of fluted rectangular shafts stands
// proud of the penthouse, each with its own metal cap and intake louvres.
export function organ(p,m,high) {
  m.roof=false
  const shafts=[]
  for(let i=-4;i<=4;i++) {
    const x=i*2.46, h=high-m.top-2-3.6*Math.abs(i), depth=11-1.08*Math.abs(i)
    shafts.push({x,h,depth})
    p.solid(m.x+x*Math.cos(m.yaw),m.top+h*.5,m.z-x*Math.sin(m.yaw),2.46,h,depth,{yaw:m.yaw})
  }
  p.draw(Infinity,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(const {x,h,depth} of shafts) b.box(x,h*.5,0,2.46,h,depth,h>14?gunmetal:verdigris)
    b.pop()
  })
  p.draw(262,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(const {x,h,depth} of shafts) {
      b.box(x,h-.35,0,2.43,.53,depth+.37,gild)
      for(const s of sides) {
        const z=s*depth*.5
        b.box(x,h*.46,z,1.584,h*.797,.261,shadow)
        b.box(x,h*.46,z+s*.158,.359,h*.774,.125,aqua)
      }
    }
    b.pop()
  })
  p.draw(109,b=>{
    b.push(m.x,m.top,m.z,m.yaw)
    for(const {x,h,depth} of shafts) for(const s of sides) {
      const z=s*(depth*.5+.185)
      for(const j of sides) b.box(x+j*.596,h*.46,z,.144,h*.77,.162,bronze)
      for(let j=0;j<3;j++) b.box(x,h-1.241-j*.243,z+s*.079,1.82,.127,.181,gild)
    }
    b.pop()
  })
}

// Lettering mounted around the upper cornice on the river side. Continue
// the baseline around the return instead of stretching the end letters.
export function drumLettering(p,m) {
  const i=m.faces.findIndex(f=>Math.abs(f.yaw-m.yaw)<.00001)
  if(i<0)return
  const {faces,top}=m
  const y=top-1.82
  for(let j=-2;j<=2;j++) {
    const f=faces[(i+j+faces.length)%faces.length], w=f.width
    f.art=true
    p.face(f,285,b=>{
      b.box(0,y,.167,w+.018,3.20,.461,gunmetal)
      for(const s of sides) b.box(0,y+1.505*s,.371,w+.051,.122,.254,bronze)
    })
    p.face(f,270,b=>name(b,'LUMEN'[j+2],0,y,.487,2.91,aqua),'orchestra')
  }
}
