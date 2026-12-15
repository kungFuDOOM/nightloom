import { BufferAttribute, FrontSide } from 'three'
import { figures } from './life.js'
import { panes } from './panes.js'
import { glazing, declarations, membrane } from './glazing.js'

// Width, storey height and the fraction occupied by a window. The same
// pitch is used by the glazing and the projecting masonry around it.
const openings = {
  home:   [0, 2.87,3.21,.49,.614,'brick'],
  mill:   [1, 4.38,4.02,.71,.615,'brick'],
  deco:   [2, 2.83,3.65,.57,.673,'stone'],
  glass:  [3, 2.33,3.94,.954,.853,'zinc'],
  office: [4, 4.36,3.89,.91,.588,'stone'],
  suite:  [5, 3.62,3.38,.672,.663,'sand']
}

export function bays({width,top,base,type,seed}) {
  const [,w,h,xf,yf]=openings[type]
  const pace=1+((seed%11)-5)*.023
  const cols=Math.max(1,Math.round(width/(w*pace)))
  const rows=Math.max(1,Math.round((top-base)/h))
  return {cols,rows, xFill:Math.min(.956,xf*(1+.019*(seed%7-3))), yFill:yf*(1+.023*(seed%5-2))}
}

// Attributes stay constant across a whole facade. Hundreds of rooms,
// sills and strips of reflecting sky can share a single quad.
export function cladding(ctx,layer,draw) {
  const walls=ctx.material({
    name:'Painted light in the windows',side:FrontSide,
    bendDecl:'attribute vec4 bay, house, coat; attribute vec2 family; flat out vec4 vBay, vHouse, vCoat; flat out vec2 vFamily;',
    bend:'vBay=bay; vHouse=house; vCoat=coat; vFamily=family;',
    uniforms:{rooms:{value:panes()},figures:{value:figures()}},
    finish:glazing
  })
  walls.fragmentShader=declarations+walls.fragmentShader
  layer('facades',{material:walls})
  layer('decks',{finish:membrane})
  const grid=[], ink=[], family=[], coats=[]
  function wall(f) {
    const {x,z,yaw,width,base,top,type,color,blank=false,seed=11}=f
    const [atlas,,,,,kind]=openings[type]
    const {cols,rows,xFill,yFill}={...bays(f),...f}
    const w=width*.5
    draw(Infinity,b=>{
      b.push(x,0,z,yaw)
      b.quad([-w,base,0],[w,base,0],[w,top,0],[-w,top,0],{color,kind:f.kind??kind})
      b.pop()
    },'facades',{x,z,nx:Math.sin(yaw),nz:Math.cos(yaw)})
    for(let i=0;i<4;i++){
      coats.push(...(f.coat??[1,1,1,0]))
      grid.push(cols,rows,xFill,yFill)
      ink.push(blank?-1:atlas,seed%2371,width,top-base)
      family.push((f.key??seed)%17,(f.key??seed)%31)
    }
  }
  function finish(name,mesh) {
    if(name!=='facades') return
    mesh.geometry.setAttribute('coat',new BufferAttribute(new Float32Array(coats),4))
    mesh.geometry.setAttribute('family',new BufferAttribute(new Float32Array(family),2))
    mesh.geometry.setAttribute('bay',new BufferAttribute(new Float32Array(grid),4))
    mesh.geometry.setAttribute('house',new BufferAttribute(new Float32Array(ink),4))
  }
  return {wall,finish}
}
