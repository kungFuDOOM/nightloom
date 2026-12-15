// The city's own facade generators (the uptown shells, masonry, residents,
// market) drawn onto island buildings. Those generators work on
// lots: axis-aligned blocks with four faces, drawn through a kit. Here each
// island building becomes one or more lots in its own turned frame (see
// lots.js), and this kit sends what they draw into the tile's layers, in the
// island frame: the walls with the lit-window shader, the trim, and extra
// layers by how near the player must be to see them.
import {Matrix3,Matrix4,Vector3} from 'three'
import {Batch} from '../../world/batch.js'
import {kinds,Layer} from '../build.js'
import {clad} from './curtain.js'

// How far each of the generators' draw ranges is drawn from, in metres
// from the tile. The coarse architecture is always there; ornament and
// fittings arrive with the player.
// The walls' own lines (parapets, the base) are always there; piers,
// cornices and the storeys' string courses as far as they are more than
// a pixel; ornament and fittings arrive with the player.
export const REACH = {coarse:Infinity,wide:700,signs:600,mid:300,near:160,close:90}
// The lighter graphics tier draws the near ring (200 m round the player)
// as the full one does, and is lighter only past it: the mid tier ends at
// 200 m, the wide tier and the signs at 320 m.
export const LOW = {coarse:Infinity,wide:320,signs:320,mid:200,near:160,close:90}
export const tier = range => range >= 1000 ? 'coarse' : range >= 380 ? 'wide' : range >= 160 ? 'mid' : range >= 100 ? 'near' : 'close'

// A point of the building's frame in the island's: x, y, z.
function turn(kit,x,z,y) {
  const f = kit.frame, c = Math.cos(f.yaw), s = Math.sin(f.yaw)
  return [f.x+x*c+z*s,y+kit.lift,f.z-x*s+z*c]
}

// The generators' calls on the stage: collision boxes, lights and contact
// shadows, materials and attachments. Boxes are kept (turned into the island
// frame); the rest is not needed off the page.
function stage(kit,low) {
  return {
    low,expanded:true,borough:true,crossing:true,
    scene:{add() {},remove() {}},
    u:{},
    material:() => ({}),
    // Lights and the glow round them go to the page (look/lights.js), in
    // the island frame; contact shade has no use off the city's own stage.
    light(x,y,z,radius,color,intensity = 1) { kit.lights.push(0,...turn(kit,x,z,y),radius,color,intensity) },
    glow(x,y,z,radius,color,intensity = 1) { kit.lights.push(1,...turn(kit,x,z,y),radius,color,intensity) },
    contact() {},disc() {},box() {},
    tick() {},
    solid(x,y,z,w,h,d,o = {}) {
      if (o.player === false || o.grip === false && o.tag !== 'awning') return
      if (!(w > .05 && h > .05 && d > .05)) return
      const f = kit.frame, c = Math.cos(f.yaw), s = Math.sin(f.yaw)
      const solid = [f.x+x*c+z*s,y+kit.lift,f.z-x*s+z*c,w,h,d,(o.yaw ?? 0)+f.yaw,o.r ?? 0]
      // One the tile squares to its building's own collision box (build.js).
      if (o.square) solid.push(1)
      kit.solids.push(solid)
    },
    // Window hardware arrives as instanced copies; bake them into the layer
    // for their distance.
    attach(name,sets) {
      if (name !== 'uptown hardware') return
      for (const {mesh,distance,list} of sets) {
        // Window awnings are the street dressing's.
        if (mesh.name.endsWith('Window hoods')) continue
        if (list.length && kit.tiers.has(tier(distance))) stamp(kit.direct(tier(distance)),mesh.geometry,list,kit.frame)
      }
    }
  }
}

// Copies of a small model straight into an island layer, each turned by
// the building's frame and its own matrix, its colours multiplied by the
// copy's colour.
const M = new Matrix4(), F = new Matrix4(), N = new Matrix3(), V = new Vector3()
function stamp(layer,geometry,list,frame) {
  const pos = geometry.attributes.position.array, nrm = geometry.attributes.normal
  const col = geometry.attributes.color.array, srf = geometry.attributes.surface.array
  const uv = geometry.attributes.uv?.array, index = geometry.index.array, n = pos.length/3
  F.makeRotationY(frame.yaw).setPosition(frame.x,0,frame.z)
  for (const q of list) {
    M.multiplyMatrices(F,q.m)
    N.getNormalMatrix(M)
    const e = M.elements, base = layer.n
    layer.grow(n,index.length)
    for (let i = 0; i < n; i++) {
      const x = pos[3*i], y = pos[3*i+1], z = pos[3*i+2], k = 3*(base+i)
      layer.pos[k] = e[0]*x+e[4]*y+e[8]*z+e[12]
      layer.pos[k+1] = e[1]*x+e[5]*y+e[9]*z+e[13]
      layer.pos[k+2] = e[2]*x+e[6]*y+e[10]*z+e[14]
      V.fromBufferAttribute(nrm,i).applyMatrix3(N).normalize()
      layer.nrm[k] = Math.round(V.x*127); layer.nrm[k+1] = Math.round(V.y*127); layer.nrm[k+2] = Math.round(V.z*127)
      layer.col[k] = Math.round(Math.min(1,col[3*i]*q.r)*255)
      layer.col[k+1] = Math.round(Math.min(1,col[3*i+1]*q.g)*255)
      layer.col[k+2] = Math.round(Math.min(1,col[3*i+2]*q.b)*255)
      layer.srf[k] = srf[3*i]; layer.srf[k+1] = srf[3*i+1]; layer.srf[k+2] = srf[3*i+2]
      if (uv) { layer.uv[2*(base+i)] = uv[2*i]; layer.uv[2*(base+i)+1] = uv[2*i+1] }
    }
    for (let i = 0; i < index.length; i++) layer.idx[layer.ni+i] = index[i]+base
    layer.ni += index.length
    layer.n += n
  }
}

// kit.frame: {x,z,yaw} of the building being drawn; lots are in it.
// tiers: which of coarse, wide, mid, near and close to build.
export function islandKit({low = false,walls,tiers = ['coarse','wide','mid','near','close']}) {
  const batches = new Map(), layers = new Map()
  let scratch = null
  const kit = {
    lots:[],frame:{x:0,z:0,yaw:0},solids:[],markers:[],lights:[],low,walls,tiers:new Set(tiers),
    // Metres the drawing is lowered by (see crowns.js).
    lift:0,
    batch(name) {
      if (!batches.has(name)) batches.set(name,new Batch())
      return batches.get(name)
    },
    // An island layer for a tier, written to directly.
    direct(name) {
      if (!layers.has(name)) layers.set(name,new Layer())
      return layers.get(name)
    },
    layer() {},
    // How much farther than the generator asks a drawing is seen from
    // (a crown reads on the skyline from much farther than a roof's kit).
    far:1,
    draw(range,fn,name = 'solid') {
      range = typeof kit.far === 'function' ? kit.far(range) : range*kit.far
      // The roofs are the island's own (the true footprint); the walls go
      // through wall().
      if (name === 'decks' || name === 'facades') return
      if (name === 'solid' && !kit.tiers.has(tier(range))) {
        // A pass of the finer tiers alone still runs the coarser drawings,
        // into a sheet thrown away: some leave window hardware for the near
        // tiers or draw from random numbers the finer ones go on with, and
        // the finer layers must come out as they do in a whole build.
        if (!kit.tiers.has('coarse')) {
          const b = scratch ??= new Batch()
          b.push(kit.frame.x,kit.lift,kit.frame.z,kit.frame.yaw)
          fn(b)
          b.pop()
          if (b.indexCount > 1e6) scratch = null
        }
        return
      }
      const b = kit.batch(name === 'solid' ? tier(range) : name)
      b.push(kit.frame.x,kit.lift,kit.frame.z,kit.frame.yaw)
      fn(b)
      b.pop()
    },
    face(f,range,fn,name) {
      kit.draw(range,b => {
        b.push(f.x,0,f.z,f.yaw)
        fn(b)
        b.pop()
      },name)
    },
    // A facade with the lit-window shader, as the city's cladding draws it.
    wall(f) {
      const {x,z,yaw,width,base,top,type,blank = false,seed = 11} = f
      let [atlas,,,,,kind] = openings[type]
      let {cols,rows,xFill,yFill,color} = f
      // A curtain wall's own skin (curtain.js): its bays, glass and
      // spandrels; the face's grid follows, for the trim drawn on it.
      // A lot-line wall: common brick (style.js).
      const lotLine = blank && f.r?.party
      const skin = f.r?.skin
      if (skin) {
        ({cols,xFill,yFill} = clad(f,skin))
        if (skin.atlas !== undefined) atlas = skin.atlas
        if (skin.spandrel != null) color = skin.spandrel
        const q = f.r.faces.find(q => q.x === x && q.z === z && q.yaw === yaw)
        if (q?.grid) Object.assign(q.grid,{cols,xFill,yFill,pitch:width/cols})
      }
      const g = kit.frame, c = Math.cos(g.yaw), s = Math.sin(g.yaw)
      const fc = Math.cos(yaw), fs = Math.sin(yaw), w = width/2
      // Face-local (u, y) to the island frame.
      const at = (u,y) => {
        const lx = x+u*fc, lz = z-u*fs
        return [g.x+lx*c+lz*s,y,g.z-lx*s+lz*c]
      }
      const ny = yaw+g.yaw
      const rgb = lotLine ? lotLine.color : [(color >> 16 & 255)/255,(color >> 8 & 255)/255,(color & 255)/255]
      const key = f.key ?? seed
      const extra = {bay:[cols,rows,xFill,yFill],house:[blank ? -1 : atlas,seed%2371,width,top-base],
        coat:f.coat ?? [1,1,1,0],family:[key%17,key%31]}
      // The island's wall layer winds its quads the other way round.
      kit.walls.quad(at(w,base),at(-w,base),at(-w,top),at(w,top),[Math.sin(ny),0,Math.cos(ny)],
        {color:rgb,kind:kinds[lotLine ? lotLine.kind : f.kind ?? kind]},extra,[1,0,0,0,0,1,1,1])
    },
    // What the generators drew, by layer name.
    batches,layers
  }
  kit.ctx = stage(kit,low)
  return kit
}

export const openings = {
  home:   [0,2.87,3.21,.49,.614,'brick'],
  mill:   [1,4.38,4.02,.71,.615,'brick'],
  deco:   [2,2.83,3.65,.57,.673,'stone'],
  glass:  [3,2.33,3.94,.954,.853,'zinc'],
  office: [4,4.36,3.89,.91,.588,'stone'],
  suite:  [5,3.62,3.38,.672,.663,'sand']
}
