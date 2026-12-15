// The old cargo piers along the Brooklyn shore below the Heights, now a
// park facing the island: broad lawns on the first, courts under the
// bare steel frame of an old shed on the second, lawns and trees on the
// third and sixth, playing fields under light masts on the fifth. Every
// deck is solid to land and run on, and the shed frame takes a swing.
import {Batch,Solids,Strokes,STREET,WATER,warm} from './kit.js'

const lawn = {color:0x3d5a2c,kind:'leaf'}, turf = {color:0x3f6a3a,kind:'leaf'}
const paving = {color:0x6e6470,kind:'stone'}, quay = {color:0x5c5260,kind:'stone',ao:.8}
const piling = {color:0x4a3a40,kind:'wood',ao:.8}, timber = {color:0x6b4847,kind:'wood'}
const court = {color:0x3a5c7a,kind:'paint'}, frame = {color:0x5c4c58,kind:'iron'}
const bark = {color:0x4a3832,kind:'wood'}
const leaves = [{color:0x34512e,kind:'leaf'},{color:0x46602f,kind:'leaf'},{color:0x5a6a34,kind:'leaf'}]

// [shore end x, z, tip x, z, width, use], in the island's frame (the
// piers' ends projected from the map).
export const PARK_PIERS = [
  [-4895,1762,-5057,1562,150,'lawns'],
  [-5189,1828,-5382,1616,75,'courts'],
  [-5414,1856,-5616,1629,70,'trees'],
  [-5718,1927,-5927,1685,85,'fields'],
  [-5953,1960,-6145,1728,70,'trees']
]

function rand(seed) {
  return () => { seed = (Math.imul(seed,1664525)+1013904223) >>> 0; return seed/4294967296 }
}

export function parkPiers(list = PARK_PIERS) {
  const near = new Batch(), solids = new Solids(), strokes = new Strokes()
  let cx = 0, cz = 0
  list.forEach(([sx,sz,tx,tz,width,use],i) => {
    const r = rand(31+i*7)
    // Reach 30 m back under the shore so the deck meets the land.
    const len = Math.hypot(tx-sx,tz-sz), ux = (tx-sx)/len, uz = (tz-sz)/len
    const length = len+30, x = (sx+tx)/2-ux*15, z = (sz+tz)/2-uz*15
    cx += x/list.length; cz += z/list.length
    // Local u across, v along from the shore (v = -L) to the tip (v = L).
    const yaw = Math.atan2(ux,uz), c = Math.cos(yaw), s = Math.sin(yaw)
    const W = (u,y,v) => [x+u*c+v*s,y,z-u*s+v*c]
    const L = length/2, H = width/2, top = STREET+.06
    // The deck: a solid slab on piles, its edge a stone quay.
    const [dx,,dz] = W(0,0,0)
    solids.plain(dx,(top+WATER-1)/2,dz,width,top-WATER+1,length,{yaw,tag:'pier'})
    near.push(x,0,z,yaw)
    near.box(0,top-.4,0,width,.8,length,quay)
    near.box(0,top+.02,0,width-.6,.04,length-.6,paving)
    for (let v = -L+40; v <= L; v += 14) for (const u of [-H+.8,H-.8]) near.rod([u,WATER-1.5,v],[u,top-.8,v],.4,piling,4)
    for (let u = -H+5; u < H-2; u += 10) near.rod([u,WATER-1.5,L-.8],[u,top-.8,L-.8],.4,piling,4)
    for (const u of [-H-.15,H+.15]) near.box(u,top-1.1,8,.35,.8,length-16,timber)
    near.box(0,top-1.1,L+.15,width,.8,.35,timber)
    // Lawns either side of a promenade path down the middle, or the use.
    const green = use === 'fields' ? turf : lawn
    if (use === 'lawns') {
      near.box(-H/2+2,top+.1,0,H-8,.16,length-50,green)
      near.box(H/2-2,top+.1,0,H-8,.16,length-50,green)
      // A low knoll at the tip.
      near.sphere(0,top,L-40,40,6,24,green,10,4)
      solids.list.push({x:W(0,0,L-48)[0],y:top+2,z:W(0,0,L-48)[2],w:width*.45,h:4,d:28,yaw,r:0,slope:0,tag:'pier',grip:false,roof:true,camera:true})
    } else if (use === 'courts') {
      for (let v = -L+50; v < L-20; v += 40) near.box(0,top+.1,v,width-20,.1,34,court)
    } else if (use === 'fields') {
      near.box(0,top+.1,10,width-12,.16,length-60,green)
    } else {
      for (const u of [-H/2,H/2]) near.box(u,top+.1,5,H-10,.16,length-60,green)
    }
    near.pop()
    // The courts' shed frame: bare steel trusses on columns, the old
    // roof gone, solid to run along and swing from.
    if (use === 'courts') {
      const h = 11, d = length-60, v0 = 5
      near.push(x,0,z,yaw)
      for (let v = v0-d/2; v <= v0+d/2+.1; v += 15) {
        for (const u of [-H+6,H-6]) near.box(u,top+h/2,v,.7,h,.7,frame)
        near.box(0,top+h,v,width-11,.9,.5,frame)
        near.beam([-H+6,top+h,v],[0,top+h+4,v],.4,.4,frame)
        near.beam([H-6,top+h,v],[0,top+h+4,v],.4,.4,frame)
      }
      for (const u of [-H+6,H-6,0]) near.box(u,top+h+(u === 0 ? 4 : 0)+.45,v0,.5,.5,d,frame)
      near.pop()
      for (const u of [-H+6,H-6]) {
        const [fx,,fz] = W(u,0,v0)
        solids.plain(fx,top+h/2+.4,fz,1.2,h+.8,d,{yaw,tag:'pier'})
      }
      for (let v = v0-d/2; v <= v0+d/2+.1; v += 30) {
        const [fx,,fz] = W(0,0,v)
        solids.plain(fx,top+h+.45,fz,width-11,.9,.6,{yaw,tag:'pier'})
      }
    }
    // Light masts over the fields.
    if (use === 'fields') for (const v of [-L+50,0,L-25]) for (const u of [-H+3,H-3]) {
      strokes.line(W(u,top,v),W(u,top+18,v),.3,0x302d41)
      for (const k of [-1.2,0,1.2]) strokes.bulb(W(u+(u < 0 ? .8 : -.8),top+18.6,v+k),.55,0xfff1d8,1.2)
    }
    // Trees in rows on the lawns.
    if (use !== 'courts') {
      const rows = use === 'trees' ? [-H+4,-8,8,H-4] : [-H+4,H-4]
      for (const u of rows) for (let v = -L+45; v < L-20; v += use === 'trees' ? 16 : 22) {
        if (r() < .25) continue
        const ht = 6+r()*4, [px,,pz] = W(u+(r()-.5)*3,0,v+(r()-.5)*4)
        near.rod([px,top,pz],[px,top+ht*.55,pz],.3,bark,4)
        near.sphere(px,top+ht*.7,pz,2.6+r(),ht*.38,2.6+r(),leaves[Math.floor(r()*3)],6,4)
      }
    }
    // Rails and lamps along the edges and round the tip; benches facing
    // the island.
    for (const u of [-H+.4,H-.4]) {
      strokes.line(W(u,top+1.1,-L+30),W(u,top+1.1,L-.4),.06,0xb7a39c,.8)
      for (let v = -L+40; v < L; v += 24) {
        strokes.line(W(u,top,v),W(u,top+4.4,v),.12,0x302d41)
        strokes.bulb(W(u,top+4.6,v),.28,warm,.85)
      }
    }
    strokes.line(W(-H+.4,top+1.1,L-.4),W(H-.4,top+1.1,L-.4),.06,0xb7a39c,.8)
    near.push(x,0,z,yaw)
    for (let u = -H+5; u < H-4; u += 6) near.box(u,top+.3,L-4,2.2,.6,.6,timber)
    near.pop()
  })
  return {name:'Park piers',near,far:new Batch(),solids:solids.list,strokes:strokes.list,centre:[cx,0,cz],reach:1e6}
}

// Whether a point stands on one of these piers' decks (the far shores
// leave their footprints to them).
export function onParkPier(x,z,margin = 8) {
  return PARK_PIERS.some(([sx,sz,tx,tz,width]) => {
    const len = Math.hypot(tx-sx,tz-sz), ux = (tx-sx)/len, uz = (tz-sz)/len
    const v = (x-sx)*ux+(z-sz)*uz, u = Math.abs((x-sx)*uz-(z-sz)*ux)
    return v > -10 && v < len+margin && u < width/2+margin
  })
}
