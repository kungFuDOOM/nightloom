import { Block } from '../../borough/plan.js'
import { west, north, width, depth, deck, cuts } from './plan.js'

const low = {tag:'park',grip:false,roof:false}

// The terrace is streamed as twelve rooms, split along the road cuttings
// below. A feature is drawn in plan coordinates and filed with the room
// that holds its centre, so only the nearby rooms are ever prepared.
export function rooms(ctx, k0, n0) {
  const xs = [0,...cuts.x.map(([a,b]) => (a+b)*.5),width]
  const zs = [0,...cuts.z.map(([a,b]) => (a+b)*.5),depth]
  const list = []
  for (let j = 0; j < zs.length-1; j++) for (let i = 0; i < xs.length-1; i++) {
    const p = new Block(ctx,k0+i,n0+j,'parks',{
      x:west+xs[i], z:north+zs[j], width:xs[i+1]-xs[i], depth:zs[j+1]-zs[j],
      pave:false, seed:0x7a31c5+i*7717+j*104729
    })
    list.push({p,x:xs[i],z:zs[j],right:xs[i+1],far:zs[j+1],groups:new Map(),section:''})
  }
  const find = (x, z) => list.find(r => x < r.right && z < r.far) ?? list[list.length-1]

  function at(x, z, section = '') {
    const room = find(x,z), {p} = room
    function add(layer, range, draw) {
      const key = layer+range+(range < 150 ? '/'+section : '')
      if (!room.groups.has(key)) room.groups.set(key,{layer,range,parts:[]})
      room.groups.get(key).parts.push(draw)
    }
    // The same interface as the furniture of the old squares expects.
    return {
      p,
      view:(range, draw) => add('solid',range,draw),
      paint:(range, draw) => add('park',range,draw),
      block(x, y, z, w, h, d, yaw = 0) { p.solid(x-room.x,y+deck,z-room.z,w,h,d,{...low,yaw}) },
      solid(x, y, z, w, h, d, yaw = 0, options) { p.solid(x-room.x,y+deck,z-room.z,w,h,d,{yaw,...options}) },
      disc(x, z, r, h, options = low) { p.solid(x-room.x,deck+h*.5,z-room.z,2*r,h,2*r,{...options,r}) },
      court(x, z, w, d, h = .117) { p.solid(x-room.x,deck+h*.5,z-room.z,w,h,d,{tag:'paving',grip:false}) },
      contact(x, z, rx, rz, yaw = 0, y = .03, strength = .57) { p.contact(x-room.x,deck+y,z-room.z,rx,rz,strength,yaw) },
      light(x, y, z, radius, color, intensity) { p.light(x-room.x,deck+y,z-room.z,radius,color,intensity) },
      person(x, z, yaw, role = 'wait', y = .045, extra) {
        p.parkLife.push({x:west+x,z:north+z,y:deck+y,yaw,role,...extra})
      },
      walk(loop, count = 2, role = 'stroll', y = .045) {
        p.parkLife.push({role,y:deck+y,count,loop:loop.map(([x,z]) => [west+x,north+z])})
      },
      talk(x, z, yaw = 0, y = .045) {
        const u = Math.sin(yaw)*.69, v = Math.cos(yaw)*.69
        this.person(x-u,z-v,yaw,'talk',y)
        this.person(x+u,z+v,yaw+Math.PI,'talk',y)
      }
    }
  }

  function finish() {
    for (const room of list) {
      for (const {layer,range,parts} of room.groups.values()) room.p.draw(range,b => {
        b.push(-room.x,deck,-room.z)
        for (const draw of parts) draw(b)
        b.pop()
      },layer)
    }
    return list.map(room => room.p)
  }
  return {at,finish,list}
}
